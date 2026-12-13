// Beiked store walkthrough engine — UI-less. Host page renders its own chrome and listens to events.
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import { buildScene } from './scene.js';
import { PLAN, NODES, EDGES, HOTSPOTS, TOUR, FACTS, PHOTO } from './plan.js';
import { PhotoLayer, pickVariant } from './pano.js';
import { createLiteWalkthrough } from './lite.js';
import { detectQuality, pickRender } from './device.js';
import { textCanvas, texFromCanvas } from './textures.js';

const D2R = Math.PI / 180;
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const smooth = (a, b, t) => { const x = Math.min(1, Math.max(0, (t - a) / (b - a))); return x * x * (3 - 2 * x); };
const damp = (dt, k) => 1 - Math.exp(-dt * k);

const FinishShader = {
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uVignette: { value: 0.2 }, uGrain: { value: 0.018 }, uRes: { value: new THREE.Vector2(1, 1) } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uTime, uVignette, uGrain; uniform vec2 uRes; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
    void main(){
      vec4 c = texture2D(tDiffuse, vUv);
      vec2 q = vUv - .5; q.x *= uRes.x / uRes.y;
      float v = smoothstep(1.05, .25, length(q) * 1.1);
      c.rgb *= mix(1. - uVignette, 1., v);
      // gentle S-curve + warm highlight roll (camera-like)
      c.rgb = mix(c.rgb, c.rgb * c.rgb * (3. - 2. * c.rgb), .18);
      c.rgb += (h(vUv * uRes + fract(uTime) * 91.) - .5) * uGrain;
      gl_FragColor = vec4(c.rgb, 1.);
    }`,
};
const CopyShader = {
  uniforms: { tDiffuse: { value: null } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`,
  fragmentShader: `uniform sampler2D tDiffuse; varying vec2 vUv; void main(){ gl_FragColor = texture2D(tDiffuse, vUv); }`,
};

export { detectQuality, pickRender };

export async function createWalkthrough(canvas, opts = {}) {
  const render = pickRender(opts);
  if (render === 'lite') return createLiteWalkthrough(canvas, opts);
  try { return await createRealtime(canvas, opts, render); }
  catch (err) {
    if (render !== 'hybrid') throw err;
    console.warn('[walkthrough] real-time failed, using photo mode', err);
    try { lastRenderer && lastRenderer.dispose(); } catch (e) { /* ignore */ }
    return createLiteWalkthrough(canvas, opts);
  }
}
let lastRenderer = null;

async function createRealtime(canvas, opts, render) {
  const emit = (type, data) => { try { opts.onEvent && opts.onEvent(type, data); } catch (e) { console.error(e); } };
  const quality = !opts.quality || opts.quality === 'auto' ? detectQuality() : opts.quality;
  const RM = opts.reducedMotion ?? (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const SPEED = RM ? 0.45 : 1;
  emit('progress', { p: 0.05, label: 'Preparando materiales' });
  try { await Promise.race([Promise.all([document.fonts.load('700 40px "Lexend Deca"'), document.fonts.load('800 40px "Lexend Deca"')]), new Promise((r) => setTimeout(r, 2500))]); } catch (e) { /* fallback font */ }

  // ---------- renderer ----------
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', alpha: false, stencil: false });
  lastRenderer = renderer;
  const dprCap = quality === 'high' ? 2 : quality === 'medium' ? 1.5 : 1;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = opts.exposure ?? 0.95;
  renderer.shadowMap.enabled = quality !== 'low';
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.localClippingEnabled = false;
  RectAreaLightUniformsLib.init();

  await new Promise((r) => setTimeout(r, 0));
  const S = buildScene(renderer, { quality });
  const { scene } = S;
  scene.background = new THREE.Color(0xeee9e2);
  emit('progress', { p: 0.55, label: 'Construyendo el local' });

  const camera = new THREE.PerspectiveCamera(60, 1, 0.03, 80);
  camera.rotation.order = 'YXZ';

  // ---------- environment capture: the room lights itself (one extra bounce) ----------
  await new Promise((r) => setTimeout(r, 0));
  const pmrem = new THREE.PMREMGenerator(renderer);
  const cubeRT = new THREE.WebGLCubeRenderTarget(quality === 'low' ? 128 : 256, { type: THREE.HalfFloatType });
  const cubeCam = new THREE.CubeCamera(0.05, 60, cubeRT);
  cubeCam.position.set(5.6, 1.5, 2.9);
  scene.add(cubeCam);
  let envRT = null;
  if (S.mirror) S.mirror.visible = false;
  for (let pass = 0; pass < 2; pass++) {
    cubeCam.update(renderer, scene);
    const next = pmrem.fromCubemap(cubeRT.texture);
    if (envRT) envRT.dispose();
    envRT = next;
    scene.environment = envRT.texture;
    scene.environmentIntensity = opts.envIntensity ?? 0.35;
  }
  if (S.mirror) S.mirror.visible = true;
  emit('progress', { p: 0.8, label: 'Iluminando' });

  // ---------- post ----------
  const size = new THREE.Vector2();
  const rt = new THREE.WebGLRenderTarget(2, 2, { type: THREE.HalfFloatType, samples: quality === 'low' ? 2 : 4 });
  const composer = new EffectComposer(renderer, rt);
  composer.addPass(new RenderPass(scene, camera));
  let gtao = null;
  if (quality !== 'low') {
    gtao = new GTAOPass(scene, camera, 2, 2);
    gtao.updateGtaoMaterial({ radius: 0.32, distanceExponent: 1.6, thickness: 1.2, scale: 1.15, samples: quality === 'high' ? 16 : 8, distanceFallOff: 1, screenSpaceRadius: false });
    gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: quality === 'high' ? 16 : 8 });
    gtao.blendIntensity = 0.95;
    // keep glass + overlay out of the AO depth/normal pass
    const hideList = [];
    scene.traverse((o) => { if (o.isMesh && (S.glass.includes(o.material) || (o.material && (o.material.transparent || o.material.alphaTest > 0)))) hideList.push(o); });
    if (S.mirror) hideList.push(S.mirror);
    const orig = gtao.render.bind(gtao);
    gtao.render = (...a) => { hideList.forEach((o) => (o.visible = false)); const r = orig(...a); hideList.forEach((o) => (o.visible = true)); return r; };
    composer.addPass(gtao);
  }
  const bloom = new UnrealBloomPass(new THREE.Vector2(2, 2), 0.3, 0.32, 2.4);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  const finish = new ShaderPass(FinishShader);
  composer.addPass(finish);
  finish.renderToScreen = false;
  composer.renderToScreen = false;

  // photoreal layer (desktop hybrid): Cycles panoramas cross-faded in at rest
  const photo = render === 'hybrid' ? new PhotoLayer(renderer, { src: opts.photo.src, meta: PHOTO, variant: opts.photo.variant || pickVariant(renderer, false, PHOTO), maxCached: 4, onError: (e) => emit('warning', { message: String(e && e.message || e) }) }) : null;
  let photoOn = !!photo, rtStale = true;

  // blit + overlay
  const blitScene = new THREE.Scene();
  const blitCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const blitMat = new THREE.ShaderMaterial({ ...CopyShader, uniforms: THREE.UniformsUtils.clone(CopyShader.uniforms), depthTest: false, depthWrite: false });
  blitScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), blitMat));
  const overlay = new THREE.Scene();

  // ---------- overlay: hotspots, floor pucks, cursor, dimensions ----------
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
    s.userData = { kind: 'hotspot', id: h.id, h, vis: 0, occ: 0 }; s.renderOrder = 10; overlay.add(s); return s;
  });
  const floorY = (x) => (x < PLAN.partition.x0 ? PLAN.boh.floor : 0) + 0.012;
  const puckObjs = NODES.map((n) => {
    const m = new THREE.MeshBasicMaterial({ map: puckTex, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, opacity: 0 });
    const p = new THREE.Mesh(new THREE.CircleGeometry(0.26, 48), m); p.rotation.x = -Math.PI / 2;
    p.position.set(n.pos[0], floorY(n.pos[0]), n.pos[2]); p.userData = { kind: 'node', id: n.id, vis: 0, occ: 0 }; overlay.add(p); return p;
  });
  const cursor = new THREE.Mesh(new THREE.RingGeometry(0.15, 0.19, 48), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthTest: false, toneMapped: false }));
  cursor.rotation.x = -Math.PI / 2; overlay.add(cursor);
  // plan-view dimensions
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
      s.position.set(...pos); s.scale.set(w, w / 4, 1); dims.add(s); return s;
    };
    label(`${String(FACTS.outerL).replace('.', ',')} m`, [(o.x0 + o.x1) / 2, 0.05, o.z1 + off + 0.42]);
    label(`${String(FACTS.outerW).replace('.', ',')} m`, [o.x1 + off + 1.6, 0.05, (o.z0 + o.z1) / 2]);
  }

  // ---------- camera state ----------
  const nodeById = Object.fromEntries(NODES.map((n, i) => [n.id, { ...n, index: i }]));
  const adj = {}; for (const n of NODES) adj[n.id] = [];
  for (const [a, b, via] of EDGES) { adj[a].push({ to: b, via }); adj[b].push({ to: a, via: [...via].reverse() }); }
  const st = {
    mode: 'walk', node: opts.startNode || 'fachada', yaw: 0, pitch: 0, fov: 60, yawT: 0, pitchT: 0, fovT: 60,
    vy: 0, vp: 0, pos: new THREE.Vector3(), anim: null, clipY: 9, orbit: { az: 0.62, pol: 0.92, r: 13.2, target: new THREE.Vector3(4.9, 0.1, 2.5) },
    low: { S: 0, N: 0, E: 0, W: 0 }, photoA: 0, dirty: true, lastInput: performance.now(), tour: null, hot: null, hover: null, visible: true, dragging: false,
  };
  const setFromNode = (n) => { st.pos.set(...n.pos); st.yaw = st.yawT = n.yaw * D2R; st.pitch = st.pitchT = n.pitch * D2R; st.fov = st.fovT = n.fov; };
  setFromNode(nodeById[st.node]);
  const clipPlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 9);
  const qFromYP = (yaw, pitch) => new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch, yaw, 0, 'YXZ'));
  const ypFromQ = (q) => { const e = new THREE.Euler().setFromQuaternion(q, 'YXZ'); return [e.y, e.x]; };
  const lookQ = (from, to) => { const m = new THREE.Matrix4().lookAt(from, to, new THREE.Vector3(0, 1, 0)); return new THREE.Quaternion().setFromRotationMatrix(m); };
  const orbitPos = (o = st.orbit) => new THREE.Vector3(o.target.x + o.r * Math.sin(o.pol) * Math.sin(o.az), o.target.y + o.r * Math.cos(o.pol), o.target.z + o.r * Math.sin(o.pol) * Math.cos(o.az));

  function route(from, to) {
    if (from === to) return [];
    const prev = { [from]: null }, q = [from];
    while (q.length) { const c = q.shift(); if (c === to) break; for (const e of adj[c]) if (!(e.to in prev)) { prev[e.to] = { from: c, via: e.via }; q.push(e.to); } }
    if (!(to in prev)) return null;
    const hops = []; let c = to; while (prev[c]) { hops.unshift({ from: prev[c].from, to: c, via: prev[c].via }); c = prev[c].from; }
    const out = [];
    for (const h of hops) { out.push(...h.via, nodeById[h.to].pos); }
    return { pts: out, hops: hops.map((h) => h.to) };
  }

  function goTo(id, { keepHeading = false, fromUser = true } = {}) {
    if (fromUser) stopTour();
    if (id === '@plan') return setMode('plan', { fromUser });
    const target = nodeById[id]; if (!target) return;
    if (st.mode === 'plan' || (st.anim && st.anim.kind === 'toPlan')) return flyFromPlan(id);
    if (st.anim) { finishAnim(); }
    if (id === st.node) { // re-centre on the node's composed view
      st.anim = { kind: 'look', t: 0, dur: 0.9, q0: qFromYP(st.yaw, st.pitch), q1: qFromYP(target.yaw * D2R, target.pitch * D2R), f0: st.fov, f1: target.fov };
      return;
    }
    const r = route(st.node, id); if (!r) return;
    const pts = [st.pos.clone(), ...r.pts.map((p) => new THREE.Vector3(...p))];
    const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
    const len = curve.getLength();
    const dur = Math.min(4.2, Math.max(1.15, 0.85 + len * 0.42)) * SPEED;
    const endDir = curve.getTangentAt(1).setY(0).normalize();
    const q1 = keepHeading ? lookQ(new THREE.Vector3(), new THREE.Vector3(endDir.x, -0.07, endDir.z)) : qFromYP(target.yaw * D2R, target.pitch * D2R);
    st.anim = { kind: 'move', t: 0, dur, curve, q0: qFromYP(st.yaw, st.pitch), q1, f0: st.fov, f1: keepHeading ? st.fov : target.fov, to: id, from: st.node };
    if (photo) photo.load(id);
    selectHotspot(null, false);
    emit('transition', { from: st.node, to: id, active: true });
  }

  function setMode(mode, { fromUser = true } = {}) {
    if (fromUser) stopTour();
    if (mode === st.mode && !st.anim) return;
    if (mode === 'plan') {
      if (st.anim) finishAnim();
      selectHotspot(null, false);
      const p1 = orbitPos();
      st.anim = { kind: 'toPlan', t: 0, dur: 2.1 * SPEED, p0: st.pos.clone(), p1, q0: qFromYP(st.yaw, st.pitch), q1: lookQ(p1, st.orbit.target), f0: st.fov, f1: 38 };
      st.mode = 'plan'; emit('mode', { mode: 'plan' });
    } else {
      flyFromPlan(st.node);
    }
  }
  function flyFromPlan(id) {
    const n = nodeById[id];
    const p0 = camera.position.clone();
    st.anim = { kind: 'fromPlan', t: 0, dur: 2.0 * SPEED, p0, p1: new THREE.Vector3(...n.pos), q0: camera.quaternion.clone(), q1: qFromYP(n.yaw * D2R, n.pitch * D2R), f0: camera.fov, f1: n.fov, to: id };
    if (photo) photo.load(id);
    st.mode = 'walk'; emit('mode', { mode: 'walk' });
  }
  function finishAnim() { if (!st.anim) return; st.anim.t = st.anim.dur; stepAnim(0); }

  function stepAnim(dt) {
    const a = st.anim; if (!a) return;
    a.t = Math.min(a.dur, a.t + dt);
    const t = a.t / a.dur, e = ease(t);
    if (a.kind === 'look') {
      const q = a.q0.clone().slerp(a.q1, e); [st.yaw, st.pitch] = ypFromQ(q); st.yawT = st.yaw; st.pitchT = st.pitch; st.fov = st.fovT = a.f0 + (a.f1 - a.f0) * e;
    } else if (a.kind === 'move') {
      st.pos.copy(a.curve.getPointAt(e));
      const tan = a.curve.getTangentAt(Math.min(0.999, Math.max(0.001, e)));
      const qTravel = lookQ(new THREE.Vector3(), new THREE.Vector3(tan.x, Math.min(0, tan.y) - 0.06, tan.z));
      const q = a.q0.clone().slerp(qTravel, smooth(0, 0.32, t)).slerp(a.q1, smooth(0.58, 1, t));
      [st.yaw, st.pitch] = ypFromQ(q); st.yawT = st.yaw; st.pitchT = st.pitch;
      st.fov = st.fovT = a.f0 + (a.f1 - a.f0) * e - (RM ? 0 : 5) * Math.sin(Math.PI * e);
      if (t >= 1) { st.node = a.to; emitNode(); emit('transition', { from: a.from, to: a.to, active: false }); }
    } else if (a.kind === 'toPlan') {
      const lift = new THREE.Vector3().lerpVectors(a.p0, a.p1, e); lift.y += Math.sin(Math.PI * e) * 1.2;
      st.pos.copy(lift);
      const q = a.q0.clone().slerp(a.q1, smooth(0.05, 0.85, t)); camera.quaternion.copy(q);
      st.fov = a.f0 + (a.f1 - a.f0) * e;
      st.clipY = 3.7 - (3.7 - S.capY) * smooth(0.12, 0.7, t);
    } else if (a.kind === 'fromPlan') {
      const p = new THREE.Vector3().lerpVectors(a.p0, a.p1, e); p.y += Math.sin(Math.PI * e) * 0.8;
      st.pos.copy(p);
      const q = a.q0.clone().slerp(a.q1, smooth(0.25, 1, t)); camera.quaternion.copy(q);
      st.fov = a.f0 + (a.f1 - a.f0) * e;
      st.clipY = S.capY + (3.7 - S.capY) * smooth(0.45, 0.95, t);
      if (t >= 1) { [st.yaw, st.pitch] = ypFromQ(q); st.yawT = st.yaw; st.pitchT = st.pitch; st.fovT = st.fov; st.node = a.to; st.clipY = 9; emitNode(); }
    }
    if (a.t >= a.dur) { st.anim = null; if (a.kind === 'toPlan') { st.clipY = S.capY; st.fovT = st.fov; } }
    st.dirty = true;
  }

  function emitNode() {
    const n = nodeById[st.node]; emit('node', { id: n.id, label: n.label, sub: n.sub, index: n.index, total: NODES.length });
    if (photo) { photo.load(n.id); setTimeout(() => { for (const e of adj[n.id]) photo.load(e.to); }, 600); }
  }

  // ---------- hotspots ----------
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

  // ---------- tour ----------
  function startTour() {
    stopTour();
    let i = Math.max(0, TOUR.indexOf(st.mode === 'plan' ? '@plan' : st.node));
    st.tour = { i, t: 0, dwell: 5.2 };
    const next = () => { if (!st.tour) return; st.tour.i = (st.tour.i + 1) % TOUR.length; st.tour.t = 0; const id = TOUR[st.tour.i]; if (id === '@plan') setMode('plan', { fromUser: false }); else goTo(id, { fromUser: false }); };
    st.tour.next = next; next();
    emit('tour', { playing: true });
  }
  function stopTour() { if (st.tour) { st.tour = null; emit('tour', { playing: false }); } }

  // ---------- input ----------
  const ray = new THREE.Raycaster(); const ndc = new THREE.Vector2();
  const el = canvas;
  el.style.touchAction = 'none'; el.style.cursor = 'grab'; el.tabIndex = el.tabIndex >= 0 ? el.tabIndex : 0;
  const pointers = new Map(); let down = null, pinch0 = null;
  const toNdc = (e) => { const r = el.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); return r; };
  const degPerPx = () => { const r = el.getBoundingClientRect(); return (camera.fov * D2R) / Math.max(1, r.height); };
  function pickOverlay() {
    ray.setFromCamera(ndc, camera);
    const cand = [...hsObjs, ...puckObjs].filter((o) => o.material.opacity > 0.25);
    const hits = ray.intersectObjects(cand, false);
    return hits.length ? hits[0].object : null;
  }
  function pickFloor() { ray.setFromCamera(ndc, camera); const h = ray.intersectObjects([...S.floors, ...S.occluders], true); return h.length && S.floors.includes(h[0].object) ? h[0].point : null; }
  const onDown = (e) => {
    el.setPointerCapture?.(e.pointerId); pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    st.lastInput = performance.now(); stopTour();
    if (pointers.size === 2) { const [a, b] = [...pointers.values()]; pinch0 = { d: Math.hypot(a.x - b.x, a.y - b.y), fov: st.fovT, r: st.orbit.r }; down = null; return; }
    down = { x: e.clientX, y: e.clientY, t: performance.now(), moved: false, lx: e.clientX, ly: e.clientY };
    st.vy = st.vp = 0; st.dragging = true; el.style.cursor = 'grabbing';
  };
  const onMove = (e) => {
    if (pointers.has(e.pointerId)) pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    toNdc(e);
    if (pinch0 && pointers.size === 2) {
      const [a, b] = [...pointers.values()]; const k = pinch0.d / Math.max(10, Math.hypot(a.x - b.x, a.y - b.y));
      if (st.mode === 'plan') st.orbit.r = Math.min(20, Math.max(6.5, pinch0.r * k)); else st.fovT = Math.min(78, Math.max(34, pinch0.fov * k));
      st.dirty = true; return;
    }
    if (down) {
      const dx = e.clientX - down.lx, dy = e.clientY - down.ly; down.lx = e.clientX; down.ly = e.clientY;
      if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 4) down.moved = true;
      if (!down.moved) return;
      st.lastInput = performance.now();
      if (st.mode === 'plan' && !st.anim) { st.orbit.az -= dx * 0.006; st.orbit.pol = Math.min(1.3, Math.max(0.18, st.orbit.pol - dy * 0.005)); st.dirty = true; return; }
      if (st.anim && st.anim.kind !== 'look') return;
      if (st.anim) st.anim = null;
      const k = degPerPx();
      st.yawT += dx * k; st.pitchT = Math.min(0.9, Math.max(-0.9, st.pitchT + dy * k));
      st.vy = dx * k * 60; st.vp = dy * k * 60; st.dirty = true; cursor.material.opacity = 0;
      return;
    }
    // hover
    const o = pickOverlay();
    st.hover = o ? o.userData : null;
    el.style.cursor = o ? 'pointer' : 'grab';
    if (!o && st.mode === 'walk' && !st.anim) { const p = pickFloor(); if (p) { cursor.position.set(p.x, p.y + 0.013, p.z); cursor.material.opacity = 0.75; } else cursor.material.opacity = 0; }
    else cursor.material.opacity = 0;
    st.dirty = true;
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
  const onWheel = (e) => {
    e.preventDefault(); stopTour(); st.lastInput = performance.now();
    const k = Math.exp(e.deltaY * 0.0012);
    if (st.mode === 'plan') st.orbit.r = Math.min(20, Math.max(6.5, st.orbit.r * k)); else st.fovT = Math.min(78, Math.max(34, st.fovT * k));
    st.dirty = true;
  };
  const onKey = (e) => {
    const k = { ArrowLeft: [1, 0], ArrowRight: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
    if (k) { e.preventDefault(); stopTour(); st.yawT += k[0] * 0.12; st.pitchT = Math.min(0.9, Math.max(-0.9, st.pitchT + k[1] * 0.08)); st.dirty = true; }
    if (e.key === 'Escape') selectHotspot(null, false);
  };
  el.addEventListener('pointerdown', onDown); el.addEventListener('pointermove', onMove); el.addEventListener('pointerup', onUp); el.addEventListener('pointercancel', onUp);
  el.addEventListener('pointerleave', () => { cursor.material.opacity = 0; st.dirty = true; });
  el.addEventListener('wheel', onWheel, { passive: false }); el.addEventListener('keydown', onKey);

  const tmpV = new THREE.Vector3();
  // ---------- sizing & visibility ----------
  function resize() {
    const w = Math.max(2, el.clientWidth), h = Math.max(2, el.clientHeight);
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    renderer.getDrawingBufferSize(size);
    composer.setSize(w, h);
    finish.uniforms.uRes.value.set(size.x, size.y);
    st.dirty = true;
  }
  const ro = new ResizeObserver(resize); ro.observe(el); resize();
  const io = new IntersectionObserver((ents) => { st.visible = ents[0].isIntersecting; if (st.visible) st.dirty = true; }, { threshold: 0.01 });
  io.observe(el);

  const isGlassHit = (h) => { const m = h.object.material; return S.glass.includes(m) || (m && (m.transparent || m.alphaTest > 0)); };
  function blocked(from, to, pad) {
    tmpV.copy(to).sub(from); const dist = tmpV.length(); tmpV.normalize();
    ray.set(from, tmpV); ray.far = Math.max(0.01, dist - pad);
    const hits = ray.intersectObjects(S.occluders, true); ray.far = Infinity;
    return hits.some((h) => !isGlassHit(h));
  }
  // ---------- frame ----------
  let last = performance.now(), raf = 0, frame = 0, headingSent = -999, lastHeadingT = 0;
  function updateOverlay(dt) {
    const walk = st.mode === 'walk' && !st.anim;
    const occCheck = frame % 6 === 0;
    for (const s of hsObjs) {
      const h = s.userData.h;
      let want = walk && h.node.includes(st.node) ? 1 : 0;
      if (want && occCheck) {
        const hp = new THREE.Vector3(...h.pos);
        s.userData.occ = blocked(camera.position, hp, 0.12) ? 1 : 0;
        const fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
        if (fwd.dot(hp.sub(camera.position).normalize()) < 0.2) s.userData.occ = 1;
      }
      if (s.userData.occ) want = 0;
      s.userData.vis += (want - s.userData.vis) * damp(dt, 8);
      const pulse = RM ? 1 : 1 + 0.08 * Math.sin(performance.now() / 420 + s.position.x * 3);
      const hov = st.hover && st.hover.id === h.id ? 1.18 : 1;
      const sel = st.hot === h.id ? 1.25 : 1;
      s.material.opacity = s.userData.vis;
      const sc = 0.052 * pulse * hov * sel; s.scale.set(sc, sc, 1);
      s.visible = s.userData.vis > 0.01;
    }
    for (const p of puckObjs) {
      const id = p.userData.id;
      let want = 0;
      if (st.mode === 'plan' && !st.anim) want = 1;
      else if (walk && id !== st.node) {
        const d = Math.hypot(p.position.x - st.pos.x, p.position.z - st.pos.z);
        want = d < 7.5 ? 1 : 0;
        if (want && occCheck) {
          p.userData.occ = blocked(camera.position, p.position.clone().setY(p.position.y + 0.06), 0.05) ? 1 : 0;
        }
        if (p.userData.occ) want = 0;
      }
      p.userData.vis += (want - p.userData.vis) * damp(dt, 7);
      const hov = st.hover && st.hover.id === id ? 1.15 : 1;
      p.material.opacity = p.userData.vis * (st.mode === 'plan' ? 0.95 : 0.8);
      p.scale.setScalar((st.mode === 'plan' ? 1.25 : 1) * hov);
      p.visible = p.userData.vis > 0.01;
    }
    dims.visible = st.mode === 'plan' && st.clipY < 2.6;
  }

  function tick() {
    raf = requestAnimationFrame(tick);
    const now = performance.now(); const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!st.visible || document.hidden) return;
    frame++;
    // tour
    if (st.tour && !st.anim) { st.tour.t += dt; if (!RM) st.yawT += dt * 0.035; if (st.tour.t > st.tour.dwell) st.tour.next(); }
    // animation
    if (st.anim) stepAnim(dt);
    // look damping + inertia
    let moving = !!st.anim;
    if (st.mode === 'walk') {
      if (!st.anim) {
        if (!st.dragging && (Math.abs(st.vy) > 1e-4 || Math.abs(st.vp) > 1e-4)) {
          st.yawT += st.vy * dt; st.pitchT = Math.min(0.9, Math.max(-0.9, st.pitchT + st.vp * dt));
          const f = Math.exp(-dt * 5); st.vy *= f; st.vp *= f; moving = true;
        }
        const k = damp(dt, 14);
        const dyaw = st.yawT - st.yaw, dp = st.pitchT - st.pitch, df = st.fovT - st.fov;
        if (Math.abs(dyaw) + Math.abs(dp) + Math.abs(df) > 1e-5) { st.yaw += dyaw * k; st.pitch += dp * k; st.fov += df * k; moving = true; }
      }
      camera.position.copy(st.pos);
      if (!(st.anim && st.anim.kind === 'fromPlan')) camera.rotation.set(st.pitch, st.yaw, 0, 'YXZ');
    } else {
      if (!st.anim) {
        if (!RM && now - st.lastInput > 3500) { st.orbit.az += dt * 0.05; moving = true; }
        camera.position.copy(orbitPos()); camera.lookAt(st.orbit.target);
        const df = 38 - st.fov; if (Math.abs(df) > 1e-3) { st.fov += df * damp(dt, 6); moving = true; }
      } else camera.position.copy(st.pos);
    }
    camera.fov = st.fov; camera.updateProjectionMatrix();
    // clipping / plan-view scenery
    const clipping = st.clipY < 3.6;
    renderer.clippingPlanes = clipping ? [clipPlane] : [];
    clipPlane.constant = st.clipY;
    S.upper.visible = st.clipY > 3.0;
    S.exterior.visible = st.clipY > 3.3;
    S.caps.visible = clipping; S.slab.visible = clipping; S.shadowPlane.visible = clipping;
    if (S.mirror) S.mirror.visible = !clipping;
    // perimeter walls nearest the camera drop to a low curb in plan view (dollhouse cutaway)
    {
      const c = camera.position, O = PLAN.outer, inPlan = st.mode === 'plan' || st.clipY < 3.5;
      const near = { S: inPlan && c.z > O.z1 + 0.4, N: inPlan && c.z < O.z0 - 0.4, E: inPlan && c.x > O.x1 + 0.4, W: inPlan && c.x < O.x0 - 0.4 };
      let changed = false;
      for (const k of ['S', 'N', 'E', 'W']) { const tgt = near[k] ? 1 : 0; const cur = st.low[k]; const nv = cur + (tgt - cur) * damp(dt, 5); if (Math.abs(nv - cur) > 1e-4) { st.low[k] = Math.abs(tgt - nv) < 1e-3 ? tgt : nv; changed = true; } }
      if (changed) {
        for (const w of S.perimeter) {
          const k = st.low[w.side];
          if (w.o.userData.isLogo) { w.o.visible = k < 0.5; continue; }
          const curb = 0.42, top = w.y1 + (curb - w.y1) * k;
          if (top <= w.y0 + 0.01) { w.o.visible = false; if (w.cap) w.cap.visible = false; continue; }
          w.o.visible = true;
          if (w.centred) { const s = (top - w.y0) / (w.y1 - w.y0); w.o.scale.y = w.sy * s; w.o.position.y = w.y0 + (top - w.y0) / 2; }
          if (w.cap) { w.cap.visible = true; w.cap.position.y = Math.min(S.capY, top) - 0.001; }
        }
        moving = true;
      }
    }
    if (moving) st.dirty = true;

    updateOverlay(dt);
    // heading for minimap (throttled)
    const hd = Math.round(-((st.mode === 'walk' ? camera.rotation.y : 0) / D2R));
    if ((hd !== headingSent || moving) && now - lastHeadingT > 90) { headingSent = hd; lastHeadingT = now; emit('heading', { deg: hd, x: +camera.position.x.toFixed(2), z: +camera.position.z.toFixed(2), mode: st.mode }); }

    // photo: shown at rest on a node (and while re-framing a look), faded out as soon as the camera travels
    let pa = 0;
    if (photo) {
      const n = nodeById[st.node];
      const atNode = st.mode === 'walk' && (!st.anim || st.anim.kind === 'look') && Math.abs(st.pos.x - n.pos[0]) + Math.abs(st.pos.y - n.pos[1]) + Math.abs(st.pos.z - n.pos[2]) < 0.02;
      const want = photoOn && atNode && photo.has(st.node) ? 1 : 0;
      const nv = st.photoA + (want - st.photoA) * damp(dt, want ? 4.5 : 16);
      st.photoA = Math.abs(want - nv) < 0.002 ? want : nv;
      pa = st.photoA;
    }
    if (pa < 0.999) {
      if (st.dirty || rtStale) { finish.uniforms.uTime.value = now / 1000; composer.render(dt); rtStale = false; }
    } else if (st.dirty) rtStale = true;
    st.dirty = false;
    renderer.setRenderTarget(null);
    const cp = renderer.clippingPlanes; renderer.clippingPlanes = [];
    if (pa < 0.999) { blitMat.uniforms.tDiffuse.value = composer.readBuffer.texture; renderer.autoClear = true; renderer.render(blitScene, blitCam); }
    renderer.autoClear = false;
    if (pa > 0.001) { photo.setFinish(0, camera.aspect); photo.drawPano(st.node, camera.quaternion, camera.fov, camera.aspect, pa, pa < 0.999); }
    renderer.render(overlay, camera); renderer.autoClear = true;
    renderer.clippingPlanes = cp;
  }

  // first frame + intro
  if (photo) {
    emit('progress', { p: 0.9, label: 'Cargando fotografía' });
    await Promise.race([photo.load(st.node), new Promise((r) => setTimeout(r, 4000))]);
    if (photo.has(st.node)) st.photoA = 1;
  }
  emit('progress', { p: 1, label: 'Listo' });
  emitNode();
  tick();
  if (opts.autoTour) setTimeout(() => startTour(), 1200);
  emit('ready', { quality, render, photo: photo ? photo.variant : null, orbit: true, nodes: NODES.map((n) => ({ id: n.id, label: n.label, sub: n.sub, x: n.pos[0], z: n.pos[2] })), plan: PLAN.outer, facts: FACTS });

  const api = {
    goTo: (id) => goTo(id), setMode, startTour, stopTour: () => stopTour(true), selectHotspot: (id) => selectHotspot(id),
    get state() { return { node: st.mode === 'plan' ? '@plan' : st.node, mode: st.mode, touring: !!st.tour }; },
    nodes: NODES, hotspots: HOTSPOTS, facts: FACTS, quality, reducedMotion: RM, render,
    renderFrame() { st.dirty = true; },
    setPhotoreal(on) { photoOn = !!on && !!photo; st.dirty = true; },
    setOverlay(visible) { overlay.visible = !!visible; st.dirty = true; },
    // debug / capture helpers
    _debug: { scene, camera, renderer, composer, S, st, photo, setView(pos, yaw, pitch, fov) { st.anim = null; st.mode = 'walk'; st.pos.set(...pos); st.yaw = st.yawT = yaw * D2R; st.pitch = st.pitchT = pitch * D2R; st.fov = st.fovT = fov; st.clipY = 9; st.dirty = true; } },
    dispose() {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      el.removeEventListener('pointerdown', onDown); el.removeEventListener('pointermove', onMove); el.removeEventListener('pointerup', onUp); el.removeEventListener('pointercancel', onUp); el.removeEventListener('wheel', onWheel); el.removeEventListener('keydown', onKey);
      scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) { const ms = Array.isArray(o.material) ? o.material : [o.material]; ms.forEach((m) => { for (const k in m) if (m[k] && m[k].isTexture) m[k].dispose(); m.dispose(); }); } });
      if (photo) photo.dispose();
      envRT && envRT.dispose(); cubeRT.dispose(); pmrem.dispose(); composer.dispose?.(); rt.dispose(); renderer.dispose();
    },
  };
  return api;
}
