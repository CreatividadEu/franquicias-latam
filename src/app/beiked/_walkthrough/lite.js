// Lite walkthrough: photoreal panoramas only (no real-time scene). Same API and events as the full engine.
// Used on phones / low-end devices, or as the fallback when the real-time engine can't start.
import * as THREE from 'three';
import { PLAN, NODES, EDGES, HOTSPOTS, TOUR, FACTS, PHOTO } from './plan.js';
import { PhotoLayer, pickVariant } from './pano.js';
import { textCanvas, texFromCanvas } from './textures.js';

const D2R = Math.PI / 180;
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const smooth = (a, b, t) => { const x = Math.min(1, Math.max(0, (t - a) / (b - a))); return x * x * (3 - 2 * x); };
const damp = (dt, k) => 1 - Math.exp(-dt * k);

export async function createLiteWalkthrough(canvas, opts = {}) {
  const emit = (type, data) => { try { opts.onEvent && opts.onEvent(type, data); } catch (e) { console.error(e); } };
  if (!opts.photo || !opts.photo.src) throw new Error('lite mode needs opts.photo.src');
  const quality = opts.quality && opts.quality !== 'auto' ? opts.quality : 'low';
  const RM = opts.reducedMotion ?? (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const SPEED = RM ? 0.45 : 1;
  emit('progress', { p: 0.1, label: 'Cargando fotografía' });

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, stencil: false, depth: true, powerPreference: 'default' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0xeee9e2, 1);
  const variant = opts.photo.variant || pickVariant(renderer, true, PHOTO);
  const photo = new PhotoLayer(renderer, { src: opts.photo.src, meta: PHOTO, variant, maxCached: 3, onError: (e) => emit('warning', { message: String(e && e.message || e) }) });

  const camera = new THREE.PerspectiveCamera(60, 1, 0.03, 80); camera.rotation.order = 'YXZ';
  const overlay = new THREE.Scene();
  const nodeById = Object.fromEntries(NODES.map((n, i) => [n.id, { ...n, index: i }]));
  const adj = {}; for (const n of NODES) adj[n.id] = [];
  for (const [a, b, via] of EDGES) { adj[a].push({ to: b, via }); adj[b].push({ to: a, via: [...via].reverse() }); }
  const adjIds = Object.fromEntries(NODES.map((n) => [n.id, new Set(adj[n.id].map((e) => e.to))]));
  const st = {
    mode: 'walk', node: opts.startNode && nodeById[opts.startNode] ? opts.startNode : 'fachada', yaw: 0, pitch: 0, fov: 60, yawT: 0, pitchT: 0, fovT: 60,
    vy: 0, vp: 0, pos: new THREE.Vector3(), anim: null, planA: 0, dirty: true, lastInput: performance.now(), tour: null, hot: null, hover: null, visible: true, dragging: false,
  };
  const setFromNode = (n) => { st.pos.set(...n.pos); st.yaw = st.yawT = n.yaw * D2R; st.pitch = st.pitchT = n.pitch * D2R; st.fov = st.fovT = n.fov; };
  setFromNode(nodeById[st.node]);
  const qFromYP = (yaw, pitch) => new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch, yaw, 0, 'YXZ'));
  const ypFromQ = (q) => { const e = new THREE.Euler().setFromQuaternion(q, 'YXZ'); return [e.y, e.x]; };
  const lookQ = (from, to) => { const m = new THREE.Matrix4().lookAt(from, to, new THREE.Vector3(0, 1, 0)); return new THREE.Quaternion().setFromRotationMatrix(m); };
  const S = PHOTO.still;
  const stillPos = new THREE.Vector3(...S.pos), stillQ = lookQ(stillPos, new THREE.Vector3(...S.target));

  // ---------- overlay (hotspots, pucks, floor cursor, plan dimensions) ----------
  const dotTex = texFromCanvas((() => {
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 10;
    g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.arc(64, 64, 40, 0, 7); g.fill();
    g.shadowBlur = 6; g.fillStyle = '#fff'; g.beginPath(); g.arc(64, 64, 17, 0, 7); g.fill();
    g.shadowBlur = 0; g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 3; g.beginPath(); g.arc(64, 64, 40, 0, 7); g.stroke();
    return c;
  })(), true, 4);
  const puckTex = texFromCanvas((() => {
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
    const gr = g.createRadialGradient(128, 128, 60, 128, 128, 128); gr.addColorStop(0, 'rgba(255,255,255,0.55)'); gr.addColorStop(0.8, 'rgba(255,255,255,0.25)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(128, 128, 128, 0, 7); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 7; g.beginPath(); g.arc(128, 128, 92, 0, 7); g.stroke();
    return c;
  })(), true, 4);
  const hsObjs = HOTSPOTS.map((h) => {
    const m = new THREE.SpriteMaterial({ map: dotTex, depthTest: false, depthWrite: false, transparent: true, toneMapped: false, opacity: 0 });
    const s = new THREE.Sprite(m); s.position.set(...h.pos); s.scale.set(0.05, 0.05, 1); s.material.sizeAttenuation = false;
    s.userData = { kind: 'hotspot', id: h.id, h, vis: 0 }; s.renderOrder = 10; overlay.add(s); return s;
  });
  const puckObjs = NODES.map((n) => {
    const m = new THREE.MeshBasicMaterial({ map: puckTex, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, opacity: 0 });
    const p = new THREE.Mesh(new THREE.CircleGeometry(0.26, 48), m); p.rotation.x = -Math.PI / 2;
    p.position.set(n.pos[0], 0.012, n.pos[2]); p.userData = { kind: 'node', id: n.id, vis: 0 }; overlay.add(p); return p;
  });
  const cursor = new THREE.Mesh(new THREE.RingGeometry(0.15, 0.19, 48), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthTest: false, toneMapped: false }));
  cursor.rotation.x = -Math.PI / 2; overlay.add(cursor);
  const dims = new THREE.Group(); dims.visible = false; overlay.add(dims);
  {
    const lm = new THREE.LineBasicMaterial({ color: 0x2b2522, transparent: true, depthTest: false, toneMapped: false });
    const seg = (a, b) => dims.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(...a), new THREE.Vector3(...b)]), lm));
    const o = PLAN.outer, y = 0.02, off = 0.55;
    seg([o.x0, y, o.z1 + off], [o.x1, y, o.z1 + off]); seg([o.x0, y, o.z1 + off - 0.15], [o.x0, y, o.z1 + off + 0.15]); seg([o.x1, y, o.z1 + off - 0.15], [o.x1, y, o.z1 + off + 0.15]);
    seg([o.x1 + off + 0.9, y, o.z0], [o.x1 + off + 0.9, y, o.z1]); seg([o.x1 + off + 0.75, y, o.z0], [o.x1 + off + 1.05, y, o.z0]); seg([o.x1 + off + 0.75, y, o.z1], [o.x1 + off + 1.05, y, o.z1]);
    const label = (txt, pos, w = 1.6) => {
      const c = textCanvas([{ t: txt, font: '500 88px "Lexend Deca", system-ui, sans-serif', color: '#2b2522' }], { w: 640, h: 160 });
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: texFromCanvas(c, true, 4), depthTest: false, transparent: true, toneMapped: false }));
      s.position.set(...pos); s.scale.set(w, w / 4, 1); dims.add(s);
    };
    label(`${String(FACTS.outerL).replace('.', ',')} m`, [(o.x0 + o.x1) / 2, 0.05, o.z1 + off + 0.42]);
    label(`${String(FACTS.outerW).replace('.', ',')} m`, [o.x1 + off + 1.6, 0.05, (o.z0 + o.z1) / 2]);
  }

  // ---------- navigation ----------
  function route(from, to) {
    if (from === to) return [];
    const prev = { [from]: null }, q = [from];
    while (q.length) { const c = q.shift(); if (c === to) break; for (const e of adj[c]) if (!(e.to in prev)) { prev[e.to] = { from: c, via: e.via }; q.push(e.to); } }
    if (!(to in prev)) return null;
    const hops = []; let c = to; while (prev[c]) { hops.unshift({ from: prev[c].from, to: c, via: prev[c].via }); c = prev[c].from; }
    const out = []; for (const h of hops) out.push(...h.via, nodeById[h.to].pos);
    return out;
  }
  const preload = (id) => { photo.load(id); for (const e of adj[id] || []) photo.load(e.to); };

  function goTo(id, { keepHeading = false, fromUser = true } = {}) {
    if (fromUser) stopTour();
    if (id === '@plan') return setMode('plan', { fromUser });
    const target = nodeById[id]; if (!target) return;
    if (st.anim) finishAnim();
    if (st.mode === 'plan') return flyFromPlan(id);
    if (id === st.node) { st.anim = { kind: 'look', t: 0, dur: 0.9, q0: qFromYP(st.yaw, st.pitch), q1: qFromYP(target.yaw * D2R, target.pitch * D2R), f0: st.fov, f1: target.fov }; return; }
    const pts = route(st.node, id); if (!pts) return;
    const curve = new THREE.CatmullRomCurve3([st.pos.clone(), ...pts.map((p) => new THREE.Vector3(...p))], false, 'centripetal');
    const len = curve.getLength();
    const dur = Math.min(1.9, Math.max(1.0, 0.75 + len * 0.16)) * SPEED;
    const endDir = curve.getTangentAt(1).setY(0).normalize();
    const q1 = keepHeading ? lookQ(new THREE.Vector3(), new THREE.Vector3(endDir.x, -0.07, endDir.z)) : qFromYP(target.yaw * D2R, target.pitch * D2R);
    st.anim = { kind: 'move', t: 0, dur, curve, q0: qFromYP(st.yaw, st.pitch), q1, f0: st.fov, f1: keepHeading ? st.fov : target.fov, from: st.node, to: id, ready: false };
    photo.load(id).then(() => { if (st.anim && st.anim.to === id) st.anim.ready = true; });
    selectHotspot(null, false);
    emit('transition', { from: st.node, to: id, active: true });
  }
  function setMode(mode, { fromUser = true } = {}) {
    if (fromUser) stopTour();
    if (mode === st.mode && !st.anim) return;
    if (mode === 'plan') {
      if (st.anim) finishAnim();
      selectHotspot(null, false);
      st.anim = { kind: 'toPlan', t: 0, dur: 0.9 * SPEED, ready: false, from: st.node };
      photo.load('plan').then(() => { if (st.anim && st.anim.kind === 'toPlan') st.anim.ready = true; });
      st.mode = 'plan'; emit('mode', { mode: 'plan' });
    } else flyFromPlan(st.node);
  }
  function flyFromPlan(id) {
    if (st.anim) finishAnim();
    st.anim = { kind: 'fromPlan', t: 0, dur: 1.0 * SPEED, to: id, ready: photo.has(id) };
    photo.load(id).then(() => { if (st.anim && st.anim.kind === 'fromPlan') st.anim.ready = true; });
    st.mode = 'walk'; emit('mode', { mode: 'walk' });
  }
  function finishAnim() { if (!st.anim) return; st.anim.ready = true; st.anim.t = st.anim.dur; stepAnim(0); }
  function stepAnim(dt) {
    const a = st.anim; if (!a) return;
    // hold at the cross-fade point until the next photo is decoded (max ~6 s, then continue anyway)
    const hold = a.kind !== 'look' && !a.ready && a.t / a.dur > 0.32;
    if (hold) { a.wait = (a.wait || 0) + dt; if (a.wait < 6) { st.dirty = true; return; } }
    a.t = Math.min(a.dur, a.t + dt);
    const t = a.t / a.dur, e = ease(t);
    if (a.kind === 'look') {
      const q = a.q0.clone().slerp(a.q1, e); [st.yaw, st.pitch] = ypFromQ(q); st.yawT = st.yaw; st.pitchT = st.pitch; st.fov = st.fovT = a.f0 + (a.f1 - a.f0) * e;
    } else if (a.kind === 'move') {
      st.pos.copy(a.curve.getPointAt(e));
      const tan = a.curve.getTangentAt(Math.min(0.999, Math.max(0.001, e)));
      const qTravel = lookQ(new THREE.Vector3(), new THREE.Vector3(tan.x, Math.min(0, tan.y) - 0.06, tan.z));
      const q = a.q0.clone().slerp(qTravel, smooth(0, 0.3, t)).slerp(a.q1, smooth(0.55, 1, t));
      [st.yaw, st.pitch] = ypFromQ(q); st.yawT = st.yaw; st.pitchT = st.pitch;
      st.fov = st.fovT = a.f0 + (a.f1 - a.f0) * e;
      if (t >= 1) { st.node = a.to; setFromNode({ ...nodeById[a.to], yaw: st.yaw / D2R, pitch: st.pitch / D2R, fov: st.fov }); emitNode(); emit('transition', { from: a.from, to: a.to, active: false }); preload(a.to); }
    } else if (a.kind === 'toPlan') {
      st.planA = smooth(0.15, 0.85, t);
    } else if (a.kind === 'fromPlan') {
      st.planA = 1 - smooth(0.15, 0.85, t);
      if (t >= 1) { st.node = a.to; setFromNode(nodeById[a.to]); emitNode(); preload(a.to); }
    }
    if (a.t >= a.dur) { st.anim = null; if (a.kind === 'toPlan') st.planA = 1; if (a.kind === 'fromPlan') st.planA = 0; }
    st.dirty = true;
  }
  function emitNode() { const n = nodeById[st.node]; emit('node', { id: n.id, label: n.label, sub: n.sub, index: n.index, total: NODES.length }); }
  function selectHotspot(id, focus = true) {
    if (id) stopTour();
    const h = HOTSPOTS.find((x) => x.id === id) || null;
    st.hot = h ? h.id : null;
    emit('hotspot', h ? { id: h.id, title: h.title, spec: h.spec, body: h.body } : null);
    if (h && focus && st.mode === 'walk' && !st.anim) {
      const dir = new THREE.Vector3(...h.pos).sub(st.pos);
      const yaw = Math.atan2(-dir.x, -dir.z), pitch = Math.atan2(dir.y, Math.hypot(dir.x, dir.z));
      let dy = yaw - st.yaw; while (dy > Math.PI) dy -= 2 * Math.PI; while (dy < -Math.PI) dy += 2 * Math.PI;
      st.anim = { kind: 'look', t: 0, dur: 0.9, q0: qFromYP(st.yaw, st.pitch), q1: qFromYP(st.yaw + dy - 0.12, pitch * 0.8), f0: st.fov, f1: Math.max(44, st.fov - 10) };
    }
    st.dirty = true;
  }
  function startTour() {
    stopTour();
    st.tour = { i: Math.max(0, TOUR.indexOf(st.mode === 'plan' ? '@plan' : st.node)), t: 0, dwell: 5.2 };
    const next = () => { if (!st.tour) return; st.tour.i = (st.tour.i + 1) % TOUR.length; st.tour.t = 0; const id = TOUR[st.tour.i]; if (id === '@plan') setMode('plan', { fromUser: false }); else goTo(id, { fromUser: false }); };
    st.tour.next = next; next(); emit('tour', { playing: true });
  }
  function stopTour() { if (st.tour) { st.tour = null; emit('tour', { playing: false }); } }

  // ---------- input ----------
  const ray = new THREE.Raycaster(); const ndc = new THREE.Vector2(); const el = canvas;
  el.style.touchAction = 'none'; el.style.cursor = 'grab'; el.tabIndex = el.tabIndex >= 0 ? el.tabIndex : 0;
  const pointers = new Map(); let down = null, pinch0 = null;
  const toNdc = (e) => { const r = el.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); };
  const degPerPx = () => (camera.fov * D2R) / Math.max(1, el.getBoundingClientRect().height);
  const pickOverlay = () => { ray.setFromCamera(ndc, camera); const hits = ray.intersectObjects([...hsObjs, ...puckObjs].filter((o) => o.material.opacity > 0.25), false); return hits.length ? hits[0].object : null; };
  const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), fp = new THREE.Vector3();
  const pickFloor = () => { ray.setFromCamera(ndc, camera); return ray.ray.intersectPlane(floorPlane, fp) && fp.distanceTo(camera.position) < 12 ? fp : null; };
  const onDown = (e) => {
    el.setPointerCapture?.(e.pointerId); pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    st.lastInput = performance.now(); stopTour();
    if (pointers.size === 2) { const [a, b] = [...pointers.values()]; pinch0 = { d: Math.hypot(a.x - b.x, a.y - b.y), fov: st.fovT }; down = null; return; }
    down = { x: e.clientX, y: e.clientY, t: performance.now(), moved: false, lx: e.clientX, ly: e.clientY };
    st.vy = st.vp = 0; st.dragging = true; el.style.cursor = 'grabbing';
  };
  const onMove = (e) => {
    if (pointers.has(e.pointerId)) pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    toNdc(e);
    if (pinch0 && pointers.size === 2) {
      const [a, b] = [...pointers.values()]; const k = pinch0.d / Math.max(10, Math.hypot(a.x - b.x, a.y - b.y));
      if (st.mode === 'walk') st.fovT = Math.min(78, Math.max(34, pinch0.fov * k)); st.dirty = true; return;
    }
    if (down) {
      const dx = e.clientX - down.lx, dy = e.clientY - down.ly; down.lx = e.clientX; down.ly = e.clientY;
      if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) down.moved = true;
      if (!down.moved || st.mode !== 'walk') return;
      st.lastInput = performance.now();
      if (st.anim && st.anim.kind !== 'look') return;
      if (st.anim) st.anim = null;
      const k = degPerPx();
      st.yawT += dx * k; st.pitchT = Math.min(0.9, Math.max(-0.9, st.pitchT + dy * k));
      st.vy = dx * k * 60; st.vp = dy * k * 60; st.dirty = true; cursor.material.opacity = 0; return;
    }
    if (e.pointerType === 'mouse') {
      const o = pickOverlay(); st.hover = o ? o.userData : null; el.style.cursor = o ? 'pointer' : 'grab';
      if (!o && st.mode === 'walk' && !st.anim) { const p = pickFloor(); if (p) { cursor.position.set(p.x, 0.013, p.z); cursor.material.opacity = 0.75; } else cursor.material.opacity = 0; } else cursor.material.opacity = 0;
      st.dirty = true;
    }
  };
  const onUp = (e) => {
    pointers.delete(e.pointerId); if (pointers.size < 2) pinch0 = null;
    st.dragging = false; el.style.cursor = 'grab';
    if (!down) return;
    const click = !down.moved && performance.now() - down.t < 600; down = null;
    if (!click) return;
    toNdc(e);
    const o = pickOverlay();
    if (o && o.userData.kind === 'hotspot') return selectHotspot(o.userData.id);
    if (o && o.userData.kind === 'node') return goTo(o.userData.id, { keepHeading: st.mode === 'walk' });
    if (st.mode !== 'walk' || st.anim) return;
    if (st.hot) selectHotspot(null, false);
    const p = pickFloor(); if (!p) return;
    let best = null, bd = 1e9;
    for (const n of NODES) { if (n.id === st.node) continue; const d = Math.hypot(n.pos[0] - p.x, n.pos[2] - p.z); if (d < bd) { bd = d; best = n; } }
    if (best && bd < 2.6) goTo(best.id, { keepHeading: true });
  };
  const onWheel = (e) => { e.preventDefault(); stopTour(); st.lastInput = performance.now(); if (st.mode === 'walk') st.fovT = Math.min(78, Math.max(34, st.fovT * Math.exp(e.deltaY * 0.0012))); st.dirty = true; };
  const onKey = (e) => {
    const k = { ArrowLeft: [1, 0], ArrowRight: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
    if (k && st.mode === 'walk') { e.preventDefault(); stopTour(); st.yawT += k[0] * 0.12; st.pitchT = Math.min(0.9, Math.max(-0.9, st.pitchT + k[1] * 0.08)); st.dirty = true; }
    if (e.key === 'Escape') selectHotspot(null, false);
  };
  const onLost = (e) => { e.preventDefault(); emit('warning', { message: 'webgl-context-lost' }); };
  el.addEventListener('pointerdown', onDown); el.addEventListener('pointermove', onMove); el.addEventListener('pointerup', onUp); el.addEventListener('pointercancel', onUp);
  el.addEventListener('pointerleave', () => { cursor.material.opacity = 0; st.dirty = true; });
  el.addEventListener('wheel', onWheel, { passive: false }); el.addEventListener('keydown', onKey);
  el.addEventListener('webglcontextlost', onLost);

  let aspect = 1;
  const fx = (f) => (aspect < 1 ? Math.min(84, (2 * Math.atan(Math.tan((f * D2R) / 2) / Math.sqrt(aspect))) / D2R) : f);
  function resize() {
    const w = Math.max(2, el.clientWidth), h = Math.max(2, el.clientHeight);
    renderer.setSize(w, h, false); aspect = w / h; camera.aspect = aspect; camera.updateProjectionMatrix(); st.dirty = true;
  }
  const ro = new ResizeObserver(resize); ro.observe(el); resize();
  const io = new IntersectionObserver((ents) => { st.visible = ents[0].isIntersecting; if (st.visible) st.dirty = true; }, { threshold: 0.01 });
  io.observe(el);

  // ---------- frame ----------
  let last = performance.now(), raf = 0, headingSent = -999, lastHeadingT = 0;
  const qCam = new THREE.Quaternion();
  function updateOverlay(dt) {
    const walk = st.mode === 'walk' && !st.anim;
    const fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
    for (const s of hsObjs) {
      const h = s.userData.h;
      let want = walk && h.node.includes(st.node) ? 1 : 0;
      if (want && fwd.dot(new THREE.Vector3(...h.pos).sub(camera.position).normalize()) < 0.2) want = 0;
      s.userData.vis += (want - s.userData.vis) * damp(dt, 8);
      const pulse = RM ? 1 : 1 + 0.08 * Math.sin(performance.now() / 420 + s.position.x * 3);
      const sc = 0.06 * pulse * (st.hot === h.id ? 1.25 : 1); s.scale.set(sc, sc, 1);
      s.material.opacity = s.userData.vis; s.visible = s.userData.vis > 0.01;
    }
    for (const p of puckObjs) {
      const id = p.userData.id; let want = 0;
      if (st.mode === 'plan' && !st.anim) want = 1;
      else if (walk && id !== st.node) want = adjIds[st.node].has(id) ? 1 : 0;
      p.userData.vis += (want - p.userData.vis) * damp(dt, 7);
      p.material.opacity = p.userData.vis * (st.mode === 'plan' ? 0.95 : 0.8);
      p.scale.setScalar((st.mode === 'plan' ? 1.25 : 1) * (st.hover && st.hover.id === id ? 1.15 : 1));
      p.visible = p.userData.vis > 0.01;
    }
    dims.visible = st.planA > 0.98;
  }
  function tick() {
    raf = requestAnimationFrame(tick);
    const now = performance.now(); const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!st.visible || document.hidden) return;
    if (st.tour && !st.anim) { st.tour.t += dt; if (!RM && st.mode === 'walk') st.yawT += dt * 0.035; if (st.tour.t > st.tour.dwell) st.tour.next(); }
    if (st.anim) stepAnim(dt);
    if (st.mode === 'walk' && !st.anim) {
      if (!st.dragging && (Math.abs(st.vy) > 1e-4 || Math.abs(st.vp) > 1e-4)) { st.yawT += st.vy * dt; st.pitchT = Math.min(0.9, Math.max(-0.9, st.pitchT + st.vp * dt)); const f = Math.exp(-dt * 5); st.vy *= f; st.vp *= f; st.dirty = true; }
      const k = damp(dt, 14); const dy = st.yawT - st.yaw, dp = st.pitchT - st.pitch, df = st.fovT - st.fov;
      if (Math.abs(dy) + Math.abs(dp) + Math.abs(df) > 1e-5) { st.yaw += dy * k; st.pitch += dp * k; st.fov += df * k; st.dirty = true; }
    }
    // camera for this frame (walk) / the still's camera (plan)
    qCam.setFromEuler(new THREE.Euler(st.pitch, st.yaw, 0, 'YXZ'));
    const planFov = photo.stillFov(aspect);
    updateOverlay(dt);
    if (st.mode === 'plan' && !st.anim) { camera.position.copy(stillPos); camera.quaternion.copy(stillQ); camera.fov = planFov; }
    else { camera.position.copy(st.pos); camera.quaternion.copy(qCam); camera.fov = fx(st.fov); }
    camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    const hd = Math.round(-((st.mode === 'walk' ? st.yaw : 0) / D2R));
    if ((hd !== headingSent || st.anim) && now - lastHeadingT > 90) { headingSent = hd; lastHeadingT = now; emit('heading', { deg: hd, x: +st.pos.x.toFixed(2), z: +st.pos.z.toFixed(2), mode: st.mode }); }

    renderer.setRenderTarget(null); renderer.autoClear = false; renderer.clear();
    photo.setFinish(st.anim ? now / 1000 : 0, aspect);
    const a = st.anim;
    if (a && a.kind === 'move') {
      const t = a.t / a.dur, x = smooth(0.3, 0.72, t);
      // street-view style: push into the current photo, then settle into the next one
      photo.drawPano(a.from, qCam, fx(st.fov) * (1 - 0.2 * smooth(0, 0.72, t)), aspect, 1, false);
      if (photo.has(a.to)) photo.drawPano(a.to, qCam, fx(st.fov) * (1 + 0.14 * (1 - smooth(0.3, 1, t))), aspect, x, true);
    } else if (st.planA > 0) {
      const id = a && a.kind === 'fromPlan' ? a.to : st.node;
      if (st.planA < 1) photo.drawPano(id, qCam, fx(st.fov) * (1 - 0.15 * st.planA), aspect, 1, false);
      photo.drawStill(planFov, aspect, st.planA, st.planA < 1);
    } else {
      photo.drawPano(st.node, qCam, fx(st.fov), aspect, 1, false);
    }
    renderer.render(overlay, camera);
    st.dirty = false;
  }

  // first photo before "ready" (keeps the loader up until there's something to show)
  emit('progress', { p: 0.35, label: 'Cargando fotografía' });
  const first = await photo.load(st.node);
  if (!first) throw new Error('could not load the first photo');
  emit('progress', { p: 1, label: 'Listo' });
  emitNode(); tick();
  setTimeout(() => { preload(st.node); photo.load('plan'); }, 400);
  if (opts.autoTour) setTimeout(() => startTour(), 1200);
  emit('ready', { quality, render: 'lite', photo: variant, orbit: false, nodes: NODES.map((n) => ({ id: n.id, label: n.label, sub: n.sub, x: n.pos[0], z: n.pos[2] })), plan: PLAN.outer, facts: FACTS });

  return {
    goTo: (id) => goTo(id), setMode, startTour, stopTour: () => stopTour(), selectHotspot: (id) => selectHotspot(id),
    get state() { return { node: st.mode === 'plan' ? '@plan' : st.node, mode: st.mode, touring: !!st.tour }; },
    nodes: NODES, hotspots: HOTSPOTS, facts: FACTS, quality, reducedMotion: RM, render: 'lite',
    renderFrame() { st.dirty = true; },
    setOverlay(visible) { overlay.visible = !!visible; st.dirty = true; },
    _debug: { camera, renderer, st, photo, setView(pos, yaw, pitch, fov) { st.anim = null; st.mode = 'walk'; st.planA = 0; st.pos.set(...pos); st.yaw = st.yawT = yaw * D2R; st.pitch = st.pitchT = pitch * D2R; st.fov = st.fovT = fov; st.dirty = true; } },
    dispose() {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      el.removeEventListener('pointerdown', onDown); el.removeEventListener('pointermove', onMove); el.removeEventListener('pointerup', onUp); el.removeEventListener('pointercancel', onUp); el.removeEventListener('wheel', onWheel); el.removeEventListener('keydown', onKey); el.removeEventListener('webglcontextlost', onLost);
      overlay.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } });
      photo.dispose(); renderer.dispose();
    },
  };
}
