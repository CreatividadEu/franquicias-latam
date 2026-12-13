// Builds the Beiked 40 m² store as built (photos, Dec 2026) on the Sona plan geometry.
// Returns { scene, groups, lights, occluders, floors, glass, mirror, ... } for engine.js.
import * as THREE from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { PLAN as P } from './plan.js';
import { buildTextures, textCanvas, texFromCanvas, mulberry32, makeValueNoise } from './textures.js';
import { box, boxAt, cyl, skin, cap, prism, rect, offsetPoly, fillet, lathe, polyTube, boxUV } from './geom.js';
import neonData from './data/neon_paths.json';
import logoData from './data/facade_logo.json';

const LOGO_RED = 0xe0162b, BOX_PINK = 0xf2b3c0, BRASS = 0xe2b65a, YELLOW = 0xf1bb22;

export function buildScene(renderer, { quality = 'high' } = {}) {
  const T = buildTextures(renderer, quality);
  const lo = quality === 'low';
  const scene = new THREE.Scene();
  const interior = new THREE.Group(); interior.name = 'interior';
  const exterior = new THREE.Group(); exterior.name = 'exterior';
  const upper = new THREE.Group(); upper.name = 'upper';
  const caps = new THREE.Group(); caps.name = 'caps'; caps.visible = false;
  scene.add(interior, exterior, upper, caps);
  const occluders = [], floors = [], glass = [];

  // ---------------- materials ----------------
  const std = (o) => new THREE.MeshStandardMaterial(o);
  const phys = (o) => new THREE.MeshPhysicalMaterial(o);
  const tex = (set, extra = {}) => ({ map: set.map, normalMap: set.normalMap, roughnessMap: set.roughnessMap, roughness: 1, ...extra });
  const glaze = (set, color = 0xffffff) => phys({ ...tex(set), color, clearcoat: 1, clearcoatRoughness: 0.025, clearcoatNormalMap: set.normalMap, clearcoatNormalScale: new THREE.Vector2(0.55, 0.55), normalScale: new THREE.Vector2(0.35, 0.35), envMapIntensity: 2.6 });
  const M = {
    stucco: std({ ...tex(T.stucco), color: 0xffffff, normalScale: new THREE.Vector2(1.15, 1.15) }),
    plaster: std({ ...tex(T.plaster), color: 0xffffff }),
    ceiling: std({ ...tex(T.ceiling), color: 0xffffff }),
    yellowPaint: std({ color: YELLOW, roughness: 0.6 }),
    redPipe: std({ color: 0xc62a2a, roughness: 0.5 }),
    floor: phys({ ...tex(T.floor), color: 0xffffff, clearcoat: 0.6, clearcoatRoughness: 0.14, normalScale: new THREE.Vector2(0.3, 0.3) }),
    pinkTile: glaze(T.pinkTile),
    pinkTop: glaze(T.pinkTop),
    whiteGloss: glaze(T.whiteGloss),
    oak: phys({ ...tex(T.oak), color: 0xffffff, clearcoat: 0.2, clearcoatRoughness: 0.4 }),
    oakV: null,
    fluted: std({ ...tex(T.fluted), color: 0xffffff }),
    white: std({ color: 0xf6f3ee, roughness: 0.5 }),
    whiteMatte: std({ color: 0xf2efea, roughness: 0.85 }),
    steel: std({ ...tex(T.brushed), color: 0xffffff, metalness: 1, roughness: 1, envMapIntensity: 1.3 }),
    satin: std({ color: 0xc4c6c8, metalness: 1, roughness: 0.45, envMapIntensity: 0.9 }),
    chrome: std({ color: 0xe8e8e8, metalness: 1, roughness: 0.08 }),
    brass: phys({ color: BRASS, metalness: 1, roughness: 0.1, clearcoat: 0.6, clearcoatRoughness: 0.08, envMapIntensity: 1.6 }),
    yellowMetal: phys({ color: YELLOW, metalness: 0.2, roughness: 0.38, clearcoat: 0.5, clearcoatRoughness: 0.25 }),
    black: std({ color: 0x1b1a19, roughness: 0.45 }),
    blackGloss: phys({ color: 0x0e0e0f, roughness: 0.08, clearcoat: 1, envMapIntensity: 1.4 }),
    darkToe: std({ color: 0x3a302c, roughness: 0.8 }),
    door: std({ color: 0xeadcd5, roughness: 0.55 }),
    glass: phys({ color: 0xf2faf6, metalness: 0, roughness: 0.015, transmission: lo ? 0 : 1, thickness: 0.008, ior: 1.52, transparent: lo, opacity: lo ? 0.16 : 1, envMapIntensity: 3.2 }),
    glassTint: phys({ color: 0xf2f7f4, metalness: 0, roughness: 0.03, envMapIntensity: 2.5, transmission: lo ? 0 : 1, thickness: 0.012, ior: 1.5, transparent: lo, opacity: lo ? 0.22 : 1 }),
    acrylic: phys({ color: 0xffffff, metalness: 0, roughness: 0.02, transmission: lo ? 0 : 1, thickness: 0.006, ior: 1.49, transparent: lo, opacity: lo ? 0.1 : 1, envMapIntensity: 2.2 }),
    frosted: phys({ color: 0xffffff, roughness: 0.5, transmission: lo ? 0 : 1, thickness: 0.01, transparent: lo, opacity: 0.6 }),
    bin: phys({ color: 0xf3f2ee, roughness: 0.35, transmission: lo ? 0 : 0.6, thickness: 0.01, transparent: lo, opacity: lo ? 0.8 : 1 }),
    terrazzo: phys({ ...tex(T.terrazzo), color: 0xffffff, clearcoat: 0.7, clearcoatRoughness: 0.06 }),
    terrazzoBand: phys({ ...tex(T.terrazzoBand), color: 0xffffff, clearcoat: 0.7, clearcoatRoughness: 0.06 }),
    mallWall: std({ color: 0xebe8e2, roughness: 0.7 }),
    stone: std({ color: 0xd8cdbd, roughness: 0.6 }),
    bohBlock: std({ color: 0xd9d1c6, roughness: 0.9 }),
    curtain: std({ map: T.curtain.map, roughness: 0.95, side: THREE.DoubleSide }),
    linen: std({ map: T.linen.map, normalMap: T.linen.normalMap, emissiveMap: T.linen.map, emissive: 0xffd49a, emissiveIntensity: 1.35, roughness: 0.95, color: 0xfff3e0 }),
    poche: new THREE.MeshBasicMaterial({ color: 0x2b2522 }),
    emisWarm: std({ color: 0xffffff, emissive: 0xffe2b8, emissiveIntensity: 7 }),
    emisCool: std({ color: 0xffffff, emissive: 0xf2f4ff, emissiveIntensity: 4 }),
    emisAmber: std({ color: 0xffc27a, emissive: 0xffa040, emissiveIntensity: 2.7 }),
    emisLed: std({ color: 0xffffff, emissive: 0xffbf55, emissiveIntensity: 16 }),
  };
  M.oakV = M.oak.clone();
  for (const k of ['map', 'normalMap', 'roughnessMap']) { M.oakV[k] = T.oak[k].clone(); M.oakV[k].rotation = Math.PI / 2; M.oakV[k].repeat.set(1 / 0.3, 1 / 1.2); }
  for (const k of ['glass', 'glassTint', 'frosted', 'acrylic', 'bin']) glass.push(M[k]);

  const add = (parent, o, occ = false) => { parent.add(o); if (occ) occluders.push(o); return o; };
  const H = P.ceiling, F = P.facade, N = P.niche, PT = P.partition, BB = P.backBar, K = P.counter, bf = P.boh.floor;
  const wall = (x0, z0, x1, z1, y0 = 0, y1 = H, mat = M.stucco) => add(interior, boxAt(x0, y0, z0, x1, y1, z1, mat), true);
  const shiftUV = (mesh, du, dv) => { const uv = mesh.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) + du, uv.getY(i) + dv); uv.needsUpdate = true; return mesh; };

  // ---------------- shell ----------------
  const salesFloor = boxAt(PT.x1, -0.1, P.northIn - 0.25, F.x + F.t, 0, P.southIn, M.floor);
  salesFloor.castShadow = false; add(interior, salesFloor); floors.push(salesFloor);
  // back-of-house: closed volume (not part of the walkthrough; shows as massing in plan view)
  add(interior, boxAt(P.rearIn, -0.1, P.northIn, PT.x0, bf, P.southIn, M.bohBlock));
  add(interior, boxAt(P.rearIn, bf, P.northIn, PT.x0, 2.3, P.southIn, M.bohBlock));
  wall(0, 0, P.rearIn, P.outer.z1);
  wall(P.rearIn, 0, PT.x1, P.northIn);
  wall(PT.x1, 0, N.x0, P.northIn);
  wall(N.x1, 0, F.x, P.northIn);
  wall(N.x0, 0, N.x1, N.zBack);
  wall(N.x0, N.zBack, N.x1, P.northIn, N.y1, H);
  wall(P.rearIn, P.southIn, F.x, P.outer.z1);
  // partition: staff door · menu lightbox · large oak-gridded mirror
  wall(PT.x0, P.northIn, PT.x1, PT.doorZ0);
  wall(PT.x0, PT.doorZ0, PT.x1, PT.doorZ1, 2.15, H);
  wall(PT.x0, PT.doorZ1, PT.x1, PT.mirrorZ0);
  wall(PT.x0, PT.mirrorZ0, PT.x1, PT.mirrorZ1, 0, PT.mirrorY0);
  wall(PT.x0, PT.mirrorZ0, PT.x1, PT.mirrorZ1, PT.mirrorY1, H);
  wall(PT.x0, PT.mirrorZ1, PT.x1, P.southIn);
  const door = new THREE.Group();
  const dw = PT.doorZ1 - PT.doorZ0 - 0.04, dh = 2.12;
  const leaf = box(0.045, dh, dw, M.door, { r: 0.006, uv: false }); leaf.position.set(0, dh / 2, -dw / 2); door.add(leaf);
  const port = lathe([[0.13, 0], [0.155, 0], [0.155, 0.025], [0.13, 0.025], [0.13, 0]], M.chrome, 48); port.rotation.z = Math.PI / 2; port.position.set(0.024, 1.5, -dw / 2); door.add(port);
  const portGlass = new THREE.Mesh(new THREE.CircleGeometry(0.132, 40), M.frosted); portGlass.rotation.y = Math.PI / 2; portGlass.position.set(0.0235, 1.5, -dw / 2); door.add(portGlass);
  door.position.set((PT.x0 + PT.x1) / 2, 0, PT.doorZ1 - 0.02); add(interior, door);
  add(interior, boxAt(PT.x1, 0, PT.doorZ0 - 0.05, PT.x1 + 0.015, 2.19, PT.doorZ0, M.white));
  add(interior, boxAt(PT.x1, 0, PT.doorZ1, PT.x1 + 0.015, 2.19, PT.doorZ1 + 0.05, M.white));
  add(interior, boxAt(PT.x1, 2.14, PT.doorZ0 - 0.05, PT.x1 + 0.015, 2.19, PT.doorZ1 + 0.05, M.white));

  // Mirror (real planar reflection) behind an oak lattice
  const mw = PT.mirrorZ1 - PT.mirrorZ0, mh = PT.mirrorY1 - PT.mirrorY0;
  let mirror;
  if (!lo) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    mirror = new Reflector(new THREE.PlaneGeometry(mw, mh), { clipBias: 0.003, textureWidth: Math.round(mw * 260 * dpr * (quality === 'high' ? 1 : 0.7)), textureHeight: Math.round(mh * 260 * dpr * (quality === 'high' ? 1 : 0.7)), color: 0x8f8f8f });
  } else {
    mirror = new THREE.Mesh(new THREE.PlaneGeometry(mw, mh), std({ color: 0xd6d6d6, metalness: 1, roughness: 0.02 }));
  }
  mirror.rotation.y = Math.PI / 2; mirror.position.set(PT.x1 + 0.004, PT.mirrorY0 + mh / 2, PT.mirrorZ0 + mw / 2); mirror.name = 'mirror';
  add(interior, mirror);
  {
    const cols = 10, rows = 9, d = 0.06, w = 0.038;
    for (let i = 0; i <= cols; i++) { const z = PT.mirrorZ0 + (mw * i) / cols; const ww = i === 0 || i === cols ? w * 1.6 : w; add(interior, boxAt(PT.x1, PT.mirrorY0, z - ww / 2, PT.x1 + d, PT.mirrorY1, z + ww / 2, M.oakV)); }
    for (let j = 0; j <= rows; j++) { const y = PT.mirrorY0 + (mh * j) / rows; const ww = j === 0 || j === rows ? w * 1.6 : w; add(interior, boxAt(PT.x1, y - ww / 2, PT.mirrorZ0, PT.x1 + d + 0.002, y + ww / 2, PT.mirrorZ1, M.oak)); } // rails sit 2 mm proud of the stiles: no coplanar overlap
  }
  // Menu lightbox (categories as in the store: Galletas · Helados · Brownies · Café · Toppings)
  {
    const c = document.createElement('canvas'); c.width = 400; c.height = 1000; const g = c.getContext('2d');
    g.fillStyle = '#fbfaf7'; g.fillRect(0, 0, 400, 1000);
    const head = (t, x, y, s = 44) => { g.fillStyle = '#141414'; g.font = `800 ${s}px "Lexend Deca", system-ui, sans-serif`; g.fillText(t, x, y); };
    const lines = (x, y, n, w = 250) => { g.fillStyle = 'rgba(20,20,20,.5)'; for (let k = 0; k < n; k++) { g.fillRect(x, y + k * 26, w - ((k * 37) % 80), 8); g.fillRect(x + w + 30, y + k * 26, 40, 8); } };
    head('Galletas', 36, 80); lines(36, 110, 7);
    head('Helados', 36, 340); lines(36, 370, 5);
    head('Brownies', 36, 560); lines(36, 590, 4);
    head('Café', 36, 760, 36); lines(36, 785, 6, 120); head('Toppings', 210, 760, 36); lines(210, 785, 6, 120);
    const t = texFromCanvas(c, true, 8);
    const mz = (PT.menuZ0 + PT.menuZ1) / 2;
    add(interior, boxAt(PT.x1, 1.33, PT.menuZ0 - 0.02, PT.x1 + 0.06, 2.37, PT.menuZ1 + 0.02, M.black));
    const face = new THREE.Mesh(new THREE.PlaneGeometry(PT.menuZ1 - PT.menuZ0, 1.0), std({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: 1.1, roughness: 0.4 }));
    face.rotation.y = Math.PI / 2; face.position.set(PT.x1 + 0.062, 1.85, mz); add(interior, face);
  }

  // ---------------- yellow exposed ceiling ----------------
  const slab = boxAt(P.rearIn, H, P.northIn - 0.25, F.x, H + 0.1, P.southIn + 0.05, M.ceiling); slab.castShadow = false; add(upper, slab);
  for (const x of [3.35, 5.2, 7.05]) add(upper, boxAt(x - 0.1, H - 0.34, P.northIn, x + 0.1, H, P.southIn, M.yellowPaint));
  for (const z of [0.95, 1.75, 2.55, 3.35, 4.1]) add(upper, boxAt(PT.x1, H - 0.15, z - 0.035, F.x - 0.55, H, z + 0.035, M.yellowPaint));
  const pipe = (z, y, r, mat) => { const c = cyl(r, r, F.x - 0.6 - PT.x1, mat, 16); c.rotation.z = Math.PI / 2; c.position.set((F.x - 0.6 + PT.x1) / 2, y, z); c.castShadow = false; add(upper, c); return c; };
  pipe(1.3, H - 0.42, 0.045, M.yellowPaint); pipe(0.62, H - 0.22, 0.016, M.yellowPaint); pipe(3.85, H - 0.26, 0.02, M.yellowPaint);
  pipe(2.85, H - 0.46, 0.03, M.redPipe);
  for (const x of [3.9, 6.1, 8.0]) { const d = cyl(0.012, 0.012, 0.16, M.redPipe, 8); d.position.set(x, H - 0.55, 2.85); add(upper, d); const hd = cyl(0.025, 0.01, 0.02, M.chrome, 12); hd.position.set(x, H - 0.64, 2.85); add(upper, hd); }
  // track rails (yellow) with white spot heads
  const trackSpots = [];
  const track = (z, x0, x1, heads) => {
    const y = H - 0.5;
    add(upper, boxAt(x0, y, z - 0.016, x1, y + 0.03, z + 0.016, M.yellowPaint));
    for (const x of [x0 + 0.2, x1 - 0.2]) { const r = cyl(0.005, 0.005, H - y - 0.03, M.yellowPaint, 6); r.position.set(x, (H + y + 0.03) / 2, z); add(upper, r); }
    for (const [x, tx, ty, tz] of heads) {
      const h = new THREE.Group();
      const can = cyl(0.033, 0.033, 0.13, M.white, 24); can.rotation.x = Math.PI / 2; h.add(can);
      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.026, 20), M.emisWarm); lens.position.z = 0.066; h.add(lens);
      h.position.set(x, y - 0.07, z); h.lookAt(tx, ty, tz); add(upper, h);
      const stem = cyl(0.006, 0.006, 0.05, M.white, 6); stem.position.set(x, y - 0.02, z); add(upper, stem);
      trackSpots.push({ pos: [x, y - 0.07, z], tgt: [tx, ty, tz] });
    }
  };
  track(0.98, 3.7, 7.7, [[4.15, 4.15, 2.6, 0.35], [5.15, 5.15, 2.6, 0.35], [6.15, 6.15, 2.6, 0.35], [7.15, 7.15, 2.6, 0.35]]);
  track(2.2, 4.6, 8.3, [[5.9, 5.9, 0.9, 2.35], [7.4, 7.4, 1.05, 2.3], [8.1, 8.2, 1.05, 1.4]]);
  track(3.75, 3.6, 7.6, [[4.3, 4.3, 1.0, 4.28], [6.6, 6.6, 1.0, 4.28]]);
  // cylindrical linen pendants (two runs along the store)
  const pendantRuns = [{ z: 2.32, x0: 3.75, y: 2.58 }, { z: 3.48, x0: 3.45, y: 2.66 }];
  for (const run of pendantRuns) {
    const segL = 1.34, r = 0.12;
    for (let s = 0; s < 3; s++) {
      const x0 = run.x0 + s * (segL + 0.05);
      const shade = new THREE.Mesh(new THREE.CylinderGeometry(r, r, segL, 40, 1, true), M.linen);
      shade.rotation.z = Math.PI / 2; shade.position.set(x0 + segL / 2, run.y, run.z); shade.castShadow = false; add(upper, shade);
      for (const ex of [x0, x0 + segL]) { const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.006, 8, 48), M.satin); ring.rotation.y = Math.PI / 2; ring.position.set(ex, run.y, run.z); add(upper, ring); const capd = new THREE.Mesh(new THREE.CircleGeometry(r, 40), M.linen); capd.rotation.y = ex === x0 ? -Math.PI / 2 : Math.PI / 2; capd.position.set(ex, run.y, run.z); add(upper, capd); }
      for (const cx of [x0 + 0.25, x0 + segL - 0.25]) { const c = cyl(0.0015, 0.0015, H - run.y - r, M.black, 4); c.position.set(cx, (H + run.y + r) / 2, run.z); c.castShadow = false; add(upper, c); }
    }
  }

  // ---------------- niche: oak frame, glossy white tile, oak shelf, boxes, neon ----------------
  const nzF = P.northIn;
  add(interior, boxAt(N.x0, N.y0, N.zBack, N.x1, N.y1, N.zBack + 0.01, M.whiteGloss));
  add(interior, boxAt(N.x0, N.y0, N.zBack, N.x0 + 0.03, N.y1, nzF, M.oakV));
  add(interior, boxAt(N.x1 - 0.03, N.y0, N.zBack, N.x1, N.y1, nzF, M.oakV));
  add(interior, boxAt(N.x0, N.y1 - 0.03, N.zBack, N.x1, N.y1, nzF, M.oak));
  const fr = N.frame, fd = 0.05;
  add(interior, boxAt(N.x0 - fr, N.y0, nzF, N.x0, N.y1 + fr, nzF + fd, M.oakV));
  add(interior, boxAt(N.x1, N.y0, nzF, N.x1 + fr, N.y1 + fr, nzF + fd, M.oakV));
  add(interior, boxAt(N.x0 - fr, N.y1, nzF, N.x1 + fr, N.y1 + fr, nzF + fd, M.oak));
  // oak shelf + LED strip under it + oak uprights between equipment
  const sY = N.shelfY;
  add(interior, boxAt(N.x0 + 0.03, sY, N.zBack + 0.01, N.x1 - 0.03, sY + 0.035, N.zBack + 0.31, M.oak), true);
  const led = add(interior, boxAt(N.x0 + 0.05, sY - 0.008, N.zBack + 0.24, N.x1 - 0.05, sY, N.zBack + 0.27, M.emisWarm)); led.castShadow = false;
  for (const x of [4.75, 5.58, 7.18]) add(interior, boxAt(x - 0.025, BB.h, N.zBack + 0.22, x + 0.025, sY, N.zBack + 0.3, M.oakV));
  // stacks of Beiked boxes on the shelf
  buildBoxStacks(interior, sY + 0.035, N.zBack + 0.03);
  // neon "beiked" on clear acrylic (traced from the store photos), printed "BY ESTEFANIA LATTANZIO"
  const neon = buildNeon(M);
  neon.position.set(P.neon.x, P.neon.y, N.zBack + 0.012); add(interior, neon);

  // ---------------- back bar: pink glossy tile, tiled piers, curtains/bins in the bays ----------------
  const bbPoly = [[BB.x0, P.northIn], [N.x0, P.northIn], [N.x0, N.zBack + 0.01], [N.x1, N.zBack + 0.01], [N.x1, P.northIn], [BB.x1, P.northIn], [BB.x1, BB.zFront], [BB.x0, BB.zFront]];
  add(interior, skin(offsetPoly(bbPoly, -0.012), BB.h - 0.065, BB.h, M.pinkTile));
  add(interior, cap(offsetPoly(bbPoly, -0.012), BB.h, M.pinkTop));
  add(interior, cap(offsetPoly(bbPoly, -0.012), BB.h - 0.065, M.pinkTile, { down: true }));
  const piers = [2.68, 3.68, 4.62, 5.58, 6.52, 7.48, 8.46];
  for (const x of piers) add(interior, boxAt(x, 0, N.zBack + 0.01, x + 0.11, BB.h - 0.065, BB.zFront, M.pinkTile), true);
  add(interior, boxAt(BB.x0, 0, N.zBack + 0.01, BB.x1, 0.06, BB.zFront - 0.02, M.pinkTile));
  const curtainGeo = (w, h) => { const g = new THREE.PlaneGeometry(w, h, 48, 1); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 70) * 0.012); g.computeVertexNormals(); return g; };
  piers.slice(0, -1).forEach((x, i) => {
    const x0 = x + 0.11, x1 = piers[i + 1], w = x1 - x0;
    if (i % 3 !== 2) { const c = new THREE.Mesh(curtainGeo(w, BB.h - 0.14), M.curtain); c.position.set((x0 + x1) / 2, 0.06 + (BB.h - 0.14) / 2, BB.zFront - 0.03); c.castShadow = true; c.receiveShadow = true; add(interior, c); }
    else for (const [dx, dy] of [[0.04, 0.06], [0.46, 0.06], [0.04, 0.33]]) add(interior, box(0.4, 0.24, 0.42, M.bin, { r: 0.01, uv: false })).position.set(x0 + dx + 0.2, dy + 0.12, BB.zFront - 0.23);
  });
  // espresso machine (stainless, 2 groups) + grinder + cups
  const E = P.espresso;
  const em = buildEspresso(M, E.x1 - E.x0, E.z1 - E.z0);
  em.position.set((E.x0 + E.x1) / 2, BB.h, (E.z0 + E.z1) / 2 + 0.02); add(interior, em, true);
  const gr = new THREE.Group();
  const grb = box(0.16, 0.36, 0.26, M.steel, { r: 0.02 }); grb.position.y = 0.18; gr.add(grb);
  const hop = lathe([[0, 0], [0.05, 0], [0.09, 0.18], [0.085, 0.19], [0, 0.19]], M.glassTint, 32); hop.position.y = 0.36; gr.add(hop);
  gr.position.set(2.82, BB.h, 0.55); add(interior, gr);
  // two countertop convection ovens
  for (const ox of P.ovens) { const o = buildOven(M); o.position.set(ox, BB.h, 0.46); add(interior, o, true); }
  // napkin stacks + cups
  for (const [x, z] of [[4.3, 0.62], [4.42, 0.62], [7.6, 0.6]]) add(interior, boxAt(x - 0.06, BB.h, z - 0.06, x + 0.06, BB.h + 0.06, z + 0.06, M.white));

  // ---------------- front L counter: pink glossy tile (face + top), amber toe-kick light ----------------
  const G0 = P.gelato;
  const leftPoly = fillet(rect(K.x0, K.z0, G0.x0, K.z1), [0, 0, 0, 0.02], 2);
  const rightPolyRaw = [[G0.x1, K.z0], [K.shortX0, K.z0], [K.shortX0, K.shortZ0], [K.x1, K.shortZ0], [K.x1, K.z1], [G0.x1, K.z1]];
  const rightPoly = fillet(rightPolyRaw, [0, 0, 0, 0.02, 0.02, 0], 2);
  const toeH = 0.07;
  for (const poly of [leftPoly, rightPoly]) {
    add(interior, prism(offsetPoly(poly, 0.06), 0, toeH, M.darkToe));
    add(interior, skin(poly, toeH, K.h - 0.035, M.pinkTile), true);
    const top = offsetPoly(poly, -0.02);
    add(interior, skin(top, K.h - 0.035, K.h, M.pinkTile));
    add(interior, cap(top, K.h, M.pinkTop));
    add(interior, cap(top, K.h - 0.035, M.pinkTile, { down: true }));
    const strip = skin(offsetPoly(poly, 0.055), toeH - 0.012, toeH - 0.003, M.emisLed); strip.castShadow = false; add(interior, strip);
  }

  // Ice-cream display (stainless + glass), 2 rows of pans with spades
  add(interior, buildGelato(M), true);
  // POS terminal (black, faces staff)
  const pos = new THREE.Group();
  const pst = box(0.2, 0.012, 0.18, M.black, { r: 0.005, uv: false }); pst.position.y = 0.006; pos.add(pst);
  const pnk = box(0.06, 0.2, 0.03, M.black, { r: 0.006, uv: false }); pnk.position.set(0, 0.1, 0.04); pos.add(pnk);
  const pscr = box(0.4, 0.29, 0.05, M.black, { r: 0.01, uv: false }); pscr.position.set(0, 0.3, 0.02); pscr.rotation.x = 0.12; pos.add(pscr);
  const pdisp = new THREE.Mesh(new THREE.PlaneGeometry(0.37, 0.25), std({ color: 0x101010, emissive: 0xe6eefc, emissiveIntensity: 0.55, roughness: 0.1 }));
  pdisp.position.set(0, 0.3, -0.0055); pdisp.rotation.set(-0.12, Math.PI, 0); pos.add(pdisp);
  pos.position.set(4.35, K.h, 2.28); add(interior, pos);

  // Cookie case: tall glass on an oak stepped tray, black labels, brass gantry with heat lamps always on
  buildCookieCase(interior, M, K, add);

  // ---------------- wall bench (oak) on yellow steel + yellow stools ----------------
  const BN = P.bench;
  add(interior, boxAt(BN.x0, BN.h - 0.045, BN.z0, BN.x1, BN.h, P.southIn, M.oak), true);
  for (let x = BN.x0 + 0.35; x < BN.x1; x += 1.35) {
    add(interior, boxAt(x - 0.02, 0, BN.z0 + 0.03, x + 0.02, BN.h - 0.045, BN.z0 + 0.07, M.yellowMetal));
    add(interior, boxAt(x - 0.02, BN.h - 0.085, BN.z0 + 0.07, x + 0.02, BN.h - 0.045, P.southIn, M.yellowMetal));
  }
  const rail = cyl(0.016, 0.016, BN.x1 - BN.x0 - 0.3, M.yellowMetal, 12); rail.rotation.z = Math.PI / 2; rail.position.set((BN.x0 + BN.x1) / 2, 0.27, BN.z0 + 0.05); add(interior, rail);
  for (const x of P.stools) { const s = makeStool(M); s.position.set(x, 0, 3.86); add(interior, s); }

  // ---------------- facade: fluted white cladding, red backlit logo, soffit, digital menu ----------------
  const fx0 = F.x, fx1 = F.x + F.t;
  add(interior, boxAt(fx0, 0, 0, fx1, F.top, F.openZ0, M.fluted), true);
  add(interior, boxAt(fx0, 0, F.openZ1, fx1, F.top, P.outer.z1, M.fluted), true);
  add(interior, boxAt(fx0, F.openH, F.openZ0, fx1, F.fasciaTop, F.openZ1, M.fluted), true);
  add(interior, boxAt(fx0, F.fasciaTop, 0, fx1 + 0.03, F.top, P.outer.z1, M.plaster), true);
  // flat white frame around the fascia
  add(interior, boxAt(fx1, F.openH - 0.02, F.openZ0 - 0.02, fx1 + 0.03, F.openH + 0.07, F.openZ1 + 0.02, M.white));
  add(interior, boxAt(fx1, F.fasciaTop - 0.08, F.openZ0 - 0.02, fx1 + 0.03, F.fasciaTop, F.openZ1 + 0.02, M.white));
  // uprights stop at the rails: overlapping coplanar faces render black in a path tracer
  add(interior, boxAt(fx1, F.openH + 0.07, F.openZ0 - 0.02, fx1 + 0.03, F.fasciaTop - 0.08, F.openZ0 + 0.07, M.white));
  add(interior, boxAt(fx1, F.openH + 0.07, F.openZ1 - 0.07, fx1 + 0.03, F.fasciaTop - 0.08, F.openZ1 + 0.02, M.white));
  for (const [za, zb] of [[0, F.openZ0 - 0.02], [F.openZ1 + 0.02, P.outer.z1]]) { add(interior, boxAt(fx1, 0, za, fx1 + 0.03, 0.08, zb, M.white)); }
  // soffit inside the opening with a recessed downlight
  add(upper, boxAt(fx0 - 0.55, F.openH, P.northIn, fx0, H, P.southIn, M.plaster));
  { const d = new THREE.Mesh(new THREE.CircleGeometry(0.05, 24), M.emisWarm); d.rotation.x = Math.PI / 2; d.position.set(fx0 - 0.27, F.openH - 0.002, 2.4); add(upper, d); }
  const logo = buildFacadeLogo(M);
  logo.position.set(fx1 + 0.031, P.logo.y, P.logo.z); logo.rotation.y = Math.PI / 2; add(interior, logo);
  // digital menu screen (portrait) hung inside the opening, facing the corridor
  {
    const c = document.createElement('canvas'); c.width = 540; c.height = 960; const g = c.getContext('2d');
    const grd = g.createLinearGradient(0, 0, 0, 960); grd.addColorStop(0, '#3f86ea'); grd.addColorStop(1, '#2f6fd6'); g.fillStyle = grd; g.fillRect(0, 0, 540, 960);
    g.fillStyle = '#0d1b3d'; g.textAlign = 'center';
    const h = (t, y) => { g.font = '800 64px "Lexend Deca", system-ui, sans-serif'; g.fillText(t, 270, y); };
    const ln = (y, n) => { g.fillStyle = 'rgba(255,255,255,.85)'; for (let k = 0; k < n; k++) { g.fillRect(60, y + k * 34, 300 - ((k * 41) % 90), 10); g.fillRect(400, y + k * 34, 80, 10); } g.fillStyle = '#0d1b3d'; };
    h('Helados', 110); ln(150, 6); h('Galletas', 430); ln(470, 6); h('Nuestros', 740); h('favoritos', 805); ln(840, 3);
    const t = texFromCanvas(c, true, 8);
    const scr = new THREE.Group();
    scr.add(box(0.04, 1.02, 0.6, M.black, { r: 0.008, uv: false }));
    const face = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.98), std({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: 1.2, roughness: 0.12 }));
    face.rotation.y = Math.PI / 2; face.position.x = 0.021; scr.add(face);
    for (const dz of [-0.2, 0.2]) { const rl = F.openH - 2.47; const r = cyl(0.006, 0.006, rl, M.black, 6); r.position.set(0, rl / 2 + 0.51, dz); scr.add(r); }
    scr.position.set(fx0 - 0.42, 1.96, 0.82); add(interior, scr);
  }
  // promo TV on the north wall near the entrance
  {
    const c = document.createElement('canvas'); c.width = 360; c.height = 640; const g = c.getContext('2d');
    const bg = g.createLinearGradient(0, 0, 0, 640); bg.addColorStop(0, '#2b1d16'); bg.addColorStop(1, '#4a3022'); g.fillStyle = bg; g.fillRect(0, 0, 360, 640);
    const ck = g.createRadialGradient(180, 330, 20, 180, 330, 150); ck.addColorStop(0, '#e2b071'); ck.addColorStop(0.75, '#c98c48'); ck.addColorStop(1, '#8f5a2a'); g.fillStyle = ck; g.beginPath(); g.ellipse(180, 330, 150, 140, 0.2, 0, 7); g.fill();
    const rr = mulberry32(9); g.fillStyle = '#2a170e'; for (let k = 0; k < 16; k++) { const a = rr() * 7, d = Math.sqrt(rr()) * 120; g.beginPath(); g.ellipse(180 + Math.cos(a) * d, 330 + Math.sin(a) * d * 0.9, 12 + rr() * 10, 8 + rr() * 7, rr() * 3, 0, 7); g.fill(); }
    const t = texFromCanvas(c, true, 8);
    const tv = new THREE.Group(); tv.add(box(0.46, 0.8, 0.04, M.black, { r: 0.008, uv: false }));
    const f = new THREE.Mesh(new THREE.PlaneGeometry(0.43, 0.77), std({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: 0.9, roughness: 0.1 })); f.position.z = 0.021; tv.add(f);
    tv.position.set(8.18, 1.95, P.northIn + 0.03); add(interior, tv);
  }

  // ---------------- mall corridor ----------------
  { const band = boxAt(fx1, -0.1, -9, fx1 + 2.4, 0, 14, M.terrazzoBand); shiftUV(band, -fx1, 0); band.castShadow = false; add(exterior, band); floors.push(band); }
  { const rest = boxAt(fx1 + 2.4, -0.1, -9, 17.5, 0, 14, M.terrazzo); rest.castShadow = false; add(exterior, rest); floors.push(rest); }
  const mallCeil = boxAt(fx1, F.top, -9, 17.5, F.top + 0.1, 14, M.whiteMatte); mallCeil.castShadow = false; add(exterior, mallCeil);
  for (let x = 10.2; x < 17; x += 2.4) for (let z = -7; z < 13; z += 2.6) for (const dz of [-0.07, 0.07]) { const d = new THREE.Mesh(new THREE.CircleGeometry(0.045, 16), M.emisCool); d.rotation.x = Math.PI / 2; d.position.set(x, F.top - 0.002, z + dz); add(exterior, d); }
  const neighbour = (za, zb, sa, sb, tint) => {
    add(exterior, boxAt(fx0, 0, za, fx1, F.top, sa, M.mallWall), true); add(exterior, boxAt(fx0, 0, sb, fx1, F.top, zb, M.mallWall), true);
    add(exterior, boxAt(fx0, 2.95, sa, fx1, F.top, sb, M.mallWall), true);
    const gp = add(exterior, boxAt(fx1 - 0.03, 0, sa, fx1 - 0.02, 2.95, sb, M.glassTint)); gp.castShadow = false;
    add(exterior, boxAt(fx0 - 2.2, -0.05, sa, fx0, 0, sb, M.stone));
    add(exterior, boxAt(fx0 - 2.3, 0, sa, fx0 - 2.2, 3, sb, std({ color: tint, emissive: tint, emissiveIntensity: 0.35, roughness: 0.9 })));
    add(exterior, boxAt(fx0 - 2.2, 3, sa, fx0, 3.1, sb, M.whiteMatte));
  };
  neighbour(-9, 0, -3.7, -0.5, 0xf2ece2);
  neighbour(P.outer.z1, 14, 5.3, 8.6, 0xeee6dc);
  add(exterior, boxAt(17.5, 0, -9, 17.7, F.top, 14, M.mallWall));
  for (const [z0, z1, c] of [[-6.5, -2.5, 0xf6efe2], [-1.8, 3.2, 0xf1f2f4], [4, 9, 0xf5ece4]]) add(exterior, boxAt(17.3, 0.3, z0, 17.5, 3.2, z1, std({ color: c, emissive: c, emissiveIntensity: 0.45 })));
  add(exterior, boxAt(13.2, 0, 0.6, 13.6, 0.45, 3.4, M.oak), true);
  const planter = cyl(0.32, 0.28, 0.55, std({ color: 0xd6cfc4, roughness: 0.8 }), 32); planter.position.set(13.4, 0.275, 4.4); add(exterior, planter);
  const bush = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 2), std({ color: 0x5f7a4f, roughness: 0.9, flatShading: true })); bush.position.set(13.4, 0.85, 4.4); bush.scale.y = 1.3; add(exterior, bush);

  // ---------------- plan-view section caps, perimeter walls that drop nearest the camera, slab ----------------
  const capY = 2.35, OUT = P.outer;
  const sideOf = (bb) => {
    if (bb.max.z >= OUT.z1 - 0.13 && bb.min.z >= P.southIn - 0.02) return 'S';
    if (bb.min.z <= 0.001 && bb.max.z <= P.northIn + 0.04) return 'N';
    if (bb.min.z >= N.zBack - 0.001 && bb.max.z <= P.northIn + 0.07 && bb.max.y - bb.min.y > 1) return 'N';
    if (bb.min.x <= 0.001 && bb.max.x <= P.rearIn + 0.02) return 'W';
    if (bb.min.x >= F.x - 0.05 && bb.max.x <= F.x + F.t + 0.04) return 'E';
    return null;
  };
  const perimeter = [];
  interior.updateMatrixWorld(true);
  for (const o of [...interior.children]) {
    if (o === mirror) continue;
    const bb = new THREE.Box3().setFromObject(o);
    if (bb.isEmpty()) continue;
    const side = sideOf(bb);
    const tall = bb.max.y - bb.min.y > 0.9 || bb.min.y > 0.9;
    const isWall = occluders.includes(o) && o.geometry && (bb.max.x - bb.min.x < 0.6 || bb.max.z - bb.min.z < 0.6);
    let capm = null;
    if (isWall && bb.max.y > capY + 0.05 && bb.min.y < capY) {
      capm = new THREE.Mesh(new THREE.PlaneGeometry(bb.max.x - bb.min.x, bb.max.z - bb.min.z), M.poche);
      capm.rotation.x = -Math.PI / 2; capm.position.set((bb.min.x + bb.max.x) / 2, capY - 0.001, (bb.min.z + bb.max.z) / 2); caps.add(capm);
    }
    if (side && (tall || o.userData.isLogo)) perimeter.push({ o, side, y0: bb.min.y, y1: bb.max.y, cy: o.position.y, sy: o.scale.y, cap: capm, centred: !!o.geometry && Math.abs((o.geometry.boundingBox || (o.geometry.computeBoundingBox(), o.geometry.boundingBox)).getCenter(new THREE.Vector3()).y) < 1e-4 });
  }
  const slabB = boxAt(-0.02, -0.32, -0.02, OUT.x1 + 0.02, -0.1, OUT.z1 + 0.02, std({ color: 0xe6dfd5, roughness: 0.9 }));
  slabB.visible = false; slabB.name = 'slab'; scene.add(slabB);
  const shC = document.createElement('canvas'); shC.width = shC.height = 256; const sg2 = shC.getContext('2d');
  const grd = sg2.createRadialGradient(128, 128, 20, 128, 128, 128); grd.addColorStop(0, 'rgba(255,255,255,1)'); grd.addColorStop(0.55, 'rgba(255,255,255,.55)'); grd.addColorStop(1, 'rgba(255,255,255,0)');
  sg2.fillStyle = grd; sg2.fillRect(0, 0, 256, 256);
  const shadowPlane = new THREE.Mesh(new THREE.PlaneGeometry(14, 9), new THREE.MeshBasicMaterial({ color: 0x6b5a4e, alphaMap: texFromCanvas(shC, false, 1), transparent: true, opacity: 0.28, depthWrite: false }));
  shadowPlane.rotation.x = -Math.PI / 2; shadowPlane.position.set(0, -0.12, 0); shadowPlane.visible = false; slabB.add(shadowPlane);

  // ---------------- lights ----------------
  const L = buildLights(scene, { H, trackSpots, pendantRuns, quality });
  scene.traverse((o) => { if (o.isMesh && o.material && glass.includes(o.material)) o.castShadow = false; });
  return { scene, interior, exterior, upper, caps, slab: slabB, shadowPlane, perimeter, occluders, floors, glass, mirror, lights: L, materials: M, capY, door };
}

// ======================================================================================
function buildLights(scene, { H, trackSpots, pendantRuns, quality }) {
  const hi = quality === 'high', lo = quality === 'low';
  const shadowSize = hi ? 2048 : lo ? 512 : 1024;
  const L = [];
  const warm = 0xffd6a0, warm2 = 0xffe3bf, neutral = 0xfff1e0, cool = 0xf1f4ff;
  const spot = (pos, tgt, { color = warm, intensity = 14, angle = 0.5, pen = 0.8, shadow = false } = {}) => {
    const s = new THREE.SpotLight(color, intensity, 0, angle, pen, 2);
    s.position.set(...pos); s.target.position.set(...tgt);
    if (shadow) { s.castShadow = true; s.shadow.mapSize.set(shadowSize, shadowSize); s.shadow.bias = -0.0002; s.shadow.normalBias = 0.02; s.shadow.radius = 6; s.shadow.camera.near = 0.2; s.shadow.camera.far = 6; }
    scene.add(s, s.target); L.push(s); return s;
  };
  // wall-washers grazing the stucco above the oak frame (scallops as in the photos)
  trackSpots.slice(0, 4).forEach((t) => spot(t.pos, t.tgt, { intensity: 9, angle: 0.42, pen: 0.55 }));
  // display spots on the ice cream / cookie case and the bench
  trackSpots.slice(4, 7).forEach((t, i) => spot(t.pos, t.tgt, { intensity: 11, angle: 0.5, pen: 0.85, shadow: !lo && i < 2 }));
  trackSpots.slice(7).forEach((t, i) => spot(t.pos, t.tgt, { intensity: 10, angle: 0.62, pen: 0.9, shadow: !lo && i === 0 }));
  // linen pendants: down-light + up-glow on the yellow ceiling
  for (const r of pendantRuns) {
    const dn = new THREE.RectAreaLight(warm2, 5.5, 4.1, 0.22); dn.position.set(r.x0 + 2.07, r.y - 0.125, r.z); dn.lookAt(r.x0 + 2.07, 0, r.z); scene.add(dn); L.push(dn);
    const up = new THREE.RectAreaLight(warm2, 2.2, 4.1, 0.22); up.position.set(r.x0 + 2.07, r.y + 0.125, r.z); up.lookAt(r.x0 + 2.07, 10, r.z); scene.add(up); L.push(up);
  }
  // heat lamps (always on) over the cookies
  for (const [x, z, k] of [[8.2, 1.45, 1.3], [7.55, 2.2, 1.1]]) { const p = new THREE.PointLight(0xffa64a, k, 1.9, 2); p.position.set(x, 1.3, z); scene.add(p); L.push(p); }
  // neon throw + under-shelf LED + amber toe-kick
  const neonRA = new THREE.RectAreaLight(0xfff2e0, 4.5, 1.3, 0.5); neonRA.position.set(P.neon.x, P.neon.y, P.niche.zBack + 0.08); neonRA.lookAt(P.neon.x, P.neon.y, 5); scene.add(neonRA); L.push(neonRA);
  const shelfRA = new THREE.RectAreaLight(warm2, 9, 4.2, 0.05); shelfRA.position.set((P.niche.x0 + P.niche.x1) / 2, P.niche.shelfY - 0.012, P.niche.zBack + 0.25); shelfRA.lookAt((P.niche.x0 + P.niche.x1) / 2, 0, P.niche.zBack + 0.25); scene.add(shelfRA); L.push(shelfRA);
  for (const [cx, cz, w, rot] of [[5.85, 2.75, 5.6, 0], [8.67, 1.74, 1.95, -Math.PI / 2]]) {
    const t = new THREE.RectAreaLight(0xffb44e, 13, w, 0.05); t.position.set(cx, 0.055, cz); t.lookAt(cx + (rot ? 1 : 0), 0, cz + (rot ? 0 : 0.6)); scene.add(t); L.push(t);
  }
  // facade logo halo on the fluted fascia
  const halo = new THREE.RectAreaLight(0xffd59a, 0.7, 1.45, 0.55); halo.position.set(P.facade.x + P.facade.t + 0.1, P.logo.y, P.logo.z); halo.lookAt(0, P.logo.y, P.logo.z); scene.add(halo); L.push(halo);
  // soffit downlight at the entrance
  spot([P.facade.x - 0.27, P.facade.openH - 0.02, 2.4], [P.facade.x - 0.4, 0, 2.4], { color: neutral, intensity: 7, angle: 0.7, pen: 1 });
  // yellow-ceiling bounce (stands in for GI)
  const bounce = new THREE.RectAreaLight(0xffd27a, 0.55, 5.8, 3.8); bounce.position.set(5.8, H - 0.4, 2.4); bounce.lookAt(5.8, 0, 2.4); scene.add(bounce); L.push(bounce);
  // mall corridor
  const mall = new THREE.RectAreaLight(cool, 1.6, 8, 12); mall.position.set(13, P.facade.top - 0.05, 2.3); mall.lookAt(13, 0, 2.3); scene.add(mall); L.push(mall);
  const mallIn = new THREE.RectAreaLight(neutral, 0.6, 3.8, 2.6); mallIn.position.set(9.6, 1.6, 2.38); mallIn.lookAt(0, 1.6, 2.38); scene.add(mallIn); L.push(mallIn);
  const hemi = new THREE.HemisphereLight(0xffe7b0, 0xe9c6b6, 0.2); scene.add(hemi); L.push(hemi);
  return L;
}

// ---------- fixtures ----------
function buildEspresso(M, ew, ed) {
  const em = new THREE.Group();
  for (const [x, z] of [[-ew / 2 + 0.05, -ed / 2 + 0.06], [ew / 2 - 0.05, -ed / 2 + 0.06], [-ew / 2 + 0.05, ed / 2 - 0.06], [ew / 2 - 0.05, ed / 2 - 0.06]]) { const l = cyl(0.018, 0.022, 0.05, M.chrome, 16); l.position.set(x, 0.025, z); em.add(l); }
  const shell = box(ew, 0.36, ed * 0.66, M.steel, { r: 0.03, seg: 3 }); shell.position.set(0, 0.05 + 0.18, -ed * 0.17); em.add(shell);
  const panel = box(ew - 0.06, 0.12, 0.01, M.black, { r: 0.004, uv: false }); panel.position.set(0, 0.38, ed * 0.165); em.add(panel);
  const deck = box(ew, 0.06, ed, M.steel, { r: 0.012 }); deck.position.set(0, 0.08, 0); em.add(deck);
  const tray = box(ew - 0.08, 0.012, ed * 0.36, M.chrome, { r: 0.003 }); tray.position.set(0, 0.116, ed * 0.3); em.add(tray);
  for (const gx of [-0.15, 0.15]) {
    const gh = cyl(0.048, 0.052, 0.06, M.chrome, 32); gh.position.set(gx, 0.27, ed * 0.2); em.add(gh);
    const pf = cyl(0.035, 0.035, 0.03, M.chrome, 24); pf.position.set(gx, 0.23, ed * 0.2); em.add(pf);
    const hd = box(0.028, 0.026, 0.14, M.black, { r: 0.012, uv: false }); hd.position.set(gx, 0.23, ed * 0.2 + 0.095); hd.rotation.x = -0.1; em.add(hd);
  }
  for (const gx of [-0.27, 0.27]) { const w = polyTube([[0, 0.34, ed * 0.1], [0, 0.34, ed * 0.24], [0, 0.17, ed * 0.3]], 0.006, M.chrome); w.position.x = gx; em.add(w); }
  const cupProfile = [[0, 0], [0.028, 0], [0.032, 0.005], [0.04, 0.06], [0.037, 0.06], [0.03, 0.008], [0, 0.008]];
  for (let i = 0; i < 6; i++) { const c = lathe(cupProfile, M.black, 24); c.position.set(-0.22 + i * 0.088, 0.47, -ed * 0.17); c.rotation.x = Math.PI; c.position.y += 0.06; em.add(c); }
  return em;
}
function buildOven(M) {
  const g = new THREE.Group(), w = 0.62, h = 0.44, d = 0.52;
  const body = box(w, h, d, M.steel, { r: 0.012 }); body.position.y = h / 2 + 0.03; g.add(body);
  for (const [x, z] of [[-w / 2 + 0.05, -d / 2 + 0.05], [w / 2 - 0.05, -d / 2 + 0.05], [-w / 2 + 0.05, d / 2 - 0.05], [w / 2 - 0.05, d / 2 - 0.05]]) { const f = cyl(0.015, 0.015, 0.03, M.black, 12); f.position.set(x, 0.015, z); g.add(f); }
  const doorG = box(w * 0.74, h * 0.8, 0.02, M.blackGloss, { r: 0.006, uv: false }); doorG.position.set(-w * 0.1, h / 2 + 0.03, d / 2 + 0.005); g.add(doorG);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.6, h * 0.5), std2({ color: 0x1a120c, emissive: 0xff9a4a, emissiveIntensity: 0.18, roughness: 0.05 })); win.position.set(-w * 0.1, h / 2 + 0.03, d / 2 + 0.016); g.add(win);
  const handle = polyTube([[-w * 0.42, h * 0.86, d / 2 + 0.01], [-w * 0.42, h * 0.86, d / 2 + 0.05], [w * 0.22, h * 0.86, d / 2 + 0.05], [w * 0.22, h * 0.86, d / 2 + 0.01]], 0.008, M.chrome); g.add(handle);
  const panel = box(w * 0.2, h * 0.8, 0.012, M.steel, { r: 0.004 }); panel.position.set(w * 0.37, h / 2 + 0.03, d / 2 + 0.002); g.add(panel);
  for (const y of [0.17, 0.32]) { const k = cyl(0.022, 0.022, 0.025, M.black, 20); k.rotation.x = Math.PI / 2; k.position.set(w * 0.37, y, d / 2 + 0.018); g.add(k); }
  return g;
}
function std2(o) { return new THREE.MeshStandardMaterial(o); }

function buildGelato(M) {
  const G = P.gelato, jg = new THREE.Group();
  const jw = G.x1 - G.x0, jd = G.z1 - G.z0;
  const base = box(jw - 0.1, 0.46, jd - 0.14, M.steel, { r: 0.01 }); base.position.set(0, 0.23, -0.03); jg.add(base);
  const body = box(jw, 0.42, jd, M.white, { r: 0.02, uv: false }); body.position.set(0, 0.46 + 0.21, 0); jg.add(body);
  const rimY = 0.89;
  for (const [x, z, w, d] of [[0, -jd / 2 + 0.05, jw, 0.1], [0, jd / 2 - 0.03, jw, 0.06], [-jw / 2 + 0.03, 0, 0.06, jd], [jw / 2 - 0.03, 0, 0.06, jd]]) { const r = box(w, 0.014, d, M.steel, { r: 0.004 }); r.position.set(x, rimY, z); jg.add(r); }
  const glassH = 0.5, tilt = 0.32;
  const front = new THREE.Mesh(new THREE.BoxGeometry(jw - 0.05, glassH, 0.008), M.glass);
  front.position.set(0, rimY + Math.cos(tilt) * glassH / 2, jd / 2 - 0.03 - Math.sin(tilt) * glassH / 2); front.rotation.x = -tilt; jg.add(front);
  const topZ = jd / 2 - 0.03 - Math.sin(tilt) * glassH;
  const topG = new THREE.Mesh(new THREE.BoxGeometry(jw - 0.05, 0.01, 0.36), M.glass); topG.position.set(0, G.h, topZ - 0.18); jg.add(topG);
  const topRail = box(jw - 0.04, 0.02, 0.02, M.steel, { r: 0.004 }); topRail.position.set(0, G.h - 0.012, topZ); jg.add(topRail);
  for (const sx of [-1, 1]) {
    const shp = new THREE.Shape([new THREE.Vector2(jd / 2 - 0.03, 0), new THREE.Vector2(-jd / 2 + 0.1, 0), new THREE.Vector2(-jd / 2 + 0.1, G.h - rimY), new THREE.Vector2(topZ, G.h - rimY)]);
    const cg = new THREE.Mesh(new THREE.ExtrudeGeometry(shp, { depth: 0.008, bevelEnabled: false }), M.glass);
    cg.rotation.y = -Math.PI / 2; cg.position.set(sx * (jw / 2 - 0.025) - 0.004, rimY, 0); jg.add(cg);
  }
  const flav = [[0x4a2c20, 0x2a1810], [0xe2556b, 0xf6d6dc], [0xb8c27c, 0xa3b06a], [0xd9a66a, 0xf4e6c9], [0xf2ede4, 0x7b2b4a], [0xf2c94c, 0xf7e2a0], [0xf4ead1, 0xd8c7a0],
    [0xe9e4dc, 0x2a2420], [0xc59563, 0xf2e8d8], [0xf08fa0, 0xf9d9df], [0xa9774f, 0x6b4430], [0xf4a93c, 0xf8d9a0], [0xd8d3cb, 0x8e8a84], [0xf6efe0, 0xe9c46a]];
  const gn = makeValueNoise(77), cols = 7, pw = (jw - 0.12) / cols, depthRow = 0.3;
  for (let row = 0; row < 2; row++) for (let i = 0; i < cols; i++) {
    const k = row * cols + i, px = -jw / 2 + 0.06 + pw * (i + 0.5), pz = row === 0 ? 0.17 : -0.15, py = rimY - (row === 0 ? 0.03 : 0.0);
    const pan = box(pw - 0.012, 0.05, depthRow, M.steel, { r: 0.004 }); pan.position.set(px, py - 0.02, pz); jg.add(pan);
    const geo = new THREE.PlaneGeometry(pw - 0.028, depthRow - 0.03, 22, 26); geo.rotateX(-Math.PI / 2);
    const p = geo.attributes.position, cols3 = new Float32Array(p.count * 3), c1 = new THREE.Color(flav[k][0]), c2 = new THREE.Color(flav[k][1]), cc = new THREE.Color();
    for (let v = 0; v < p.count; v++) {
      const x = p.getX(v), z = p.getZ(v);
      const edge = Math.min(1, Math.min((pw / 2 - 0.014 - Math.abs(x)) / 0.03, (depthRow / 2 - 0.015 - Math.abs(z)) / 0.03));
      const mound = 0.045 * Math.pow(Math.max(0, Math.cos(x / (pw / 2) * 1.25) * Math.cos(z / (depthRow / 2) * 1.15)), 0.7);
      const ripple = 0.012 * Math.sin(z * 55 + Math.sin(x * 40 + k * 2.1) * 2.6) * (gn(x * 30 + k * 9, z * 30, 256) + 0.35);
      p.setY(v, Math.max(0, edge) * (mound + ripple) + 0.004);
      const swirl = Math.sin((x * 30 + z * 18) + Math.sin(z * 40 + k) * 2.2) > 0.55 ? 1 : 0;
      cc.copy(c1).lerp(c2, swirl * 0.85); cols3[v * 3] = cc.r; cols3[v * 3 + 1] = cc.g; cols3[v * 3 + 2] = cc.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(cols3, 3)); geo.computeVertexNormals();
    const gm = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.6, sheen: 0.5, sheenColor: 0xffffff, sheenRoughness: 0.6 }));
    gm.position.set(px, py, pz); gm.receiveShadow = gm.castShadow = true; jg.add(gm);
    if (k % 2 === 0) { const sp = polyTube([[0, 0.02, 0], [0, 0.16, -0.05]], 0.006, M.steel); sp.position.set(px, py, pz); jg.add(sp); const bl = box(0.045, 0.003, 0.06, M.steel, { uv: false }); bl.position.set(px, py + 0.02, pz + 0.02); jg.add(bl); }
  }
  jg.position.set((G.x0 + G.x1) / 2, 0, (G.z0 + G.z1) / 2);
  return jg;
}

function buildCookieCase(interior, M, K, add) {
  const caseH = 0.36, y0 = K.h;
  const long = { x0: 6.82, x1: 8.52, z0: 1.9, z1: 2.62 };
  const short = { x0: 7.96, x1: 8.52, z0: 0.88, z1: 1.9 };
  // oak stepped tray: low front tier, raised back tier
  add(interior, boxAt(long.x0, y0, long.z0, long.x1, y0 + 0.02, long.z1, M.oak));
  add(interior, boxAt(long.x0, y0 + 0.02, long.z0, long.x1, y0 + 0.075, long.z0 + 0.34, M.oak));
  add(interior, boxAt(short.x0, y0, short.z0, short.x1, y0 + 0.02, short.z1, M.oak));
  add(interior, boxAt(short.x0, y0 + 0.02, short.z0, short.x0 + 0.26, y0 + 0.075, short.z1, M.oak));
  // glass box (front, end, left end, top), steel-free like the store: silicone-glued edges
  const sg = (x0, yA, z0, x1, yB, z1) => { const g = add(interior, boxAt(x0, yA, z0, x1, yB, z1, M.glass)); g.castShadow = false; return g; };
  sg(long.x0, y0, long.z1 - 0.008, long.x1, y0 + caseH, long.z1);
  sg(long.x1 - 0.008, y0, short.z0, long.x1, y0 + caseH, long.z1);
  sg(long.x0, y0, long.z0, long.x0 + 0.008, y0 + caseH, long.z1);
  sg(long.x0, y0 + caseH, long.z0, long.x1, y0 + caseH + 0.01, long.z1);
  sg(short.x0, y0 + caseH, short.z0, short.x1, y0 + caseH + 0.01, short.z1 - 0.001);
  sg(short.x0, y0, short.z0, short.x1, y0 + caseH, short.z0 + 0.008);

  // cookies (NYC style) in labelled groups — names visible on the store's black tent labels
  const variants = [
    { key: 'nutella', label: 'Nutella' }, { key: 'choc', label: 'Chocolate Chip' }, { key: 'truffle', label: 'Choco Truffle' },
    { key: 'pecan', label: 'Salted Caramel & Pecans' }, { key: 'keylime', label: 'Key Lime Pie' }, { key: 'macadamia', label: 'Macadamia & White Chocolate' },
    { key: 'birthday', label: 'Birthday Cake' }, { key: 'cinnamon', label: 'Cinnamon Roll' }, { key: 'special', label: 'Monthly Special' }, { key: 'cheese', label: 'Monthly Special' },
  ];
  const spots = {}; variants.forEach((v) => (spots[v.key] = []));
  const labels = [];
  const step = 0.122;
  // long section: 2 tiers × columns; each variant takes a 2-column block across both tiers
  const xs = []; for (let x = long.x0 + 0.07; x < long.x1 - 0.06; x += step) xs.push(x);
  xs.forEach((x, ci) => {
    const v = variants[Math.floor(ci / 2) % 7];
    for (const [z, y] of [[long.z0 + 0.1, y0 + 0.075], [long.z0 + 0.22, y0 + 0.075], [long.z1 - 0.2, y0 + 0.02], [long.z1 - 0.08, y0 + 0.02]]) spots[v.key].push([x, y, z]);
    if (ci % 2 === 0) labels.push({ text: v.label, x: x + step / 2, y: y0 + 0.02, z: long.z1 - 0.025, rotY: 0 });
  });
  // short section (faces the corridor)
  const zs = []; for (let z = short.z0 + 0.08; z < short.z1 - 0.02; z += step) zs.push(z);
  zs.forEach((z, ri) => {
    const v = variants[7 + (Math.floor(ri / 3) % 3)];
    for (const [x, y] of [[short.x0 + 0.08, y0 + 0.075], [short.x0 + 0.19, y0 + 0.075], [short.x1 - 0.2, y0 + 0.02], [short.x1 - 0.08, y0 + 0.02]]) spots[v.key].push([x, y, z]);
    if (ri % 3 === 1) labels.push({ text: v.label, x: short.x1 - 0.025, y: y0 + 0.02, z, rotY: Math.PI / 2 });
  });
  const rnd = mulberry32(42);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s3 = new THREE.Vector3(), p3 = new THREE.Vector3(), col = new THREE.Color();
  const chunkGeo = new THREE.IcosahedronGeometry(0.009, 1);
  { const p = chunkGeo.attributes.position; const r = mulberry32(3); for (let i = 0; i < p.count; i++) { const k = 0.75 + r() * 0.5; p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); } chunkGeo.computeVertexNormals(); }
  const chunkSpec = {
    choc: { n: 7, c: [0x2e1a12, 0x40251a], s: [1.1, 0.6] }, truffle: { n: 10, c: [0x9db35a, 0x7d9a46], s: [0.45, 0.35] }, nutella: { n: 0 },
    pecan: { n: 4, c: [0x7a4426, 0x8c5230], s: [1.5, 0.45] }, keylime: { n: 8, c: [0xa9c96a, 0xf4f2e6], s: [0.4, 0.3] }, macadamia: { n: 7, c: [0xf6efe0, 0xe9dcc3], s: [1.0, 0.55] },
    birthday: { n: 22, c: [0xe84a6a, 0x4aa3e8, 0xf2c94c, 0x7bd389, 0xffffff], s: [0.35, 0.14] }, cinnamon: { n: 0 }, special: { n: 0 }, cheese: { n: 0 },
  };
  const chunkList = [];
  for (const v of variants) {
    const pts = spots[v.key]; if (!pts.length) continue;
    const geo = makeCookieGeometry(v.key);
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82 });
    const inst = new THREE.InstancedMesh(geo, mat, pts.length);
    pts.forEach((p, i) => {
      const sc = 0.92 + rnd() * 0.16, sy = sc * (0.9 + rnd() * 0.2);
      q.setFromEuler(new THREE.Euler((rnd() - 0.5) * 0.05, rnd() * Math.PI * 2, (rnd() - 0.5) * 0.05));
      m4.compose(p3.set(p[0] + (rnd() - 0.5) * 0.012, p[1], p[2] + (rnd() - 0.5) * 0.012), q, s3.set(sc, sy, sc)); inst.setMatrixAt(i, m4);
      inst.setColorAt(i, col.setScalar(0.93 + rnd() * 0.12));
      const cs = chunkSpec[v.key];
      for (let k = 0; k < (cs.n || 0); k++) {
        const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd()) * 0.04 * sc;
        const h = (0.03 * Math.pow(Math.max(0, 1 - Math.pow(rr / (0.056 * sc), 4)), 0.5) + 0.002) * sy;
        chunkList.push({ pos: [p[0] + Math.cos(a) * rr, p[1] + h - 0.002, p[2] + Math.sin(a) * rr], s: cs.s[0] * (0.7 + rnd() * 0.6), sy: cs.s[1], c: cs.c[k % cs.c.length], rot: [rnd() * 3, rnd() * 3, rnd() * 3] });
      }
    });
    inst.castShadow = inst.receiveShadow = true; add(interior, inst);
  }
  const chunks = new THREE.InstancedMesh(chunkGeo, new THREE.MeshPhysicalMaterial({ roughness: 0.4, clearcoat: 0.4 }), chunkList.length);
  chunkList.forEach((c, i) => { q.setFromEuler(new THREE.Euler(...c.rot)); m4.compose(p3.set(...c.pos), q, s3.set(c.s, c.s * c.sy, c.s * 0.8)); chunks.setMatrixAt(i, m4); chunks.setColorAt(i, col.setHex(c.c)); });
  chunks.castShadow = true; add(interior, chunks);
  // black tent labels ("habladores")
  for (const lb of labels) {
    const c = textCanvas([{ t: lb.text.toUpperCase().length > 18 ? lb.text : lb.text, font: '600 34px "Lexend Deca", system-ui, sans-serif', color: '#ffffff' }], { w: 512, h: 128, bg: '#121212' });
    const t = texFromCanvas(c, true, 4);
    const card = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.034, 0.002), [M.black, M.black, M.black, M.black, new THREE.MeshStandardMaterial({ map: t, roughness: 0.5 }), M.black]);
    card.position.set(lb.x, lb.y + 0.017, lb.z); card.rotation.set(-0.35, lb.rotY, 0, 'YXZ'); add(interior, card);
  }
  // brass gantry + polished brass bell heat lamps (lit)
  const G = P.gantry;
  add(interior, polyTube([[G.x, y0, G.z0], [G.x, G.y, G.z0], [G.x, G.y, G.z1], [G.xL, G.y, G.z1], [G.xL, y0, G.z1]], 0.014, M.brass));
  add(interior, polyTube([[G.x, y0, G.z1 + 0.02], [G.x, G.y, G.z1 + 0.02]], 0.014, M.brass));
  const bell = [[0.0, 0.25], [0.022, 0.25], [0.026, 0.235], [0.034, 0.215], [0.042, 0.19], [0.05, 0.14], [0.06, 0.08], [0.072, 0.025], [0.078, 0.0], [0.074, 0.0], [0.068, 0.024], [0.056, 0.08], [0.046, 0.14], [0.038, 0.19], [0.0, 0.2]];
  const dotGeo = new THREE.SphereGeometry(0.0042, 8, 6);
  const lampXZ = [[G.x, 1.06], [G.x, 1.42], [G.x, 1.78], [7.88, G.z1], [7.5, G.z1], [7.12, G.z1]];
  const dots = new THREE.InstancedMesh(dotGeo, new THREE.MeshStandardMaterial({ color: 0x3a2a12, emissive: 0xffb060, emissiveIntensity: 1.2, roughness: 0.6 }), lampXZ.length * 18);
  let di = 0;
  for (const [lx, lz] of lampXZ) {
    const by = G.y - 0.3;
    const b = lathe(bell, M.brass, 48); b.position.set(lx, by, lz); add(interior, b);
    const stem = cyl(0.007, 0.007, 0.06, M.brass, 8); stem.position.set(lx, by + 0.28, lz); add(interior, stem);
    const bulb = new THREE.Mesh(new THREE.CircleGeometry(0.062, 32), M.emisAmber); bulb.rotation.x = Math.PI / 2; bulb.position.set(lx, by + 0.012, lz); add(interior, bulb);
    for (let k = 0; k < 18; k++) { const a = (k / 18) * Math.PI * 2; m4.makeTranslation(lx + Math.cos(a) * 0.0425, by + 0.18, lz + Math.sin(a) * 0.0425); dots.setMatrixAt(di++, m4); }
  }
  add(interior, dots);
}

function makeCookieGeometry(kind) {
  const geo = new THREE.SphereGeometry(1, 72, 28);
  const p = geo.attributes.position, colors = new Float32Array(p.count * 3);
  const n = makeValueNoise(91 + kind.length * 7);
  const R = 0.056, Hh = 0.03;
  const C = (h) => new THREE.Color(h);
  const dough = { choc: C(0xd6a062), truffle: C(0x4a2c20), nutella: C(0xd9a566), pecan: C(0xcf9858), keylime: C(0xe8d9a8), macadamia: C(0xe0b878), birthday: C(0xead7a6), cinnamon: C(0xd59c5c), special: C(0xe6a2b0), cheese: C(0xd7a060) }[kind];
  const dark = C(0x3a2216), white = C(0xf6f0e4), green = C(0xa8c46a), pink = C(0xd9577e), purple = C(0x8e4a8e), yellow = C(0xf2cf5a), cc = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const ang = Math.atan2(z, x), rho = Math.hypot(x, z);
    const edge = 1 + 0.05 * (n(ang * 3 + 10, 3.3, 256) - 0.5) * 2 + 0.025 * (n(ang * 11, 7.1, 256) - 0.5);
    let r = rho * R * edge, h;
    const t = Math.min(1, rho);
    if (y <= 0) { h = 0.002 * Math.max(0, 1 + y); r *= 0.97; }
    else {
      h = Hh * Math.pow(Math.max(0, 1 - t * t * t * t), 0.5) + 0.002;
      const bump = (n(x * 5 + 3, z * 5 + 5, 256) - 0.5) * 0.014 + (n(x * 13, z * 13, 256) - 0.5) * 0.005 + (n(x * 36, z * 36, 256) - 0.5) * 0.0014;
      const crack = Math.max(0, 0.05 - Math.abs(n(x * 4 + 9, z * 4 + 1, 256) - 0.5)) * 0.12;
      h += bump * (1 - t * 0.2) - crack;
      if (kind === 'cheese' && t < 0.38) h += 0.004 * (1 - t / 0.38);
    }
    p.setXYZ(i, Math.cos(ang) * r, h, Math.sin(ang) * r);
    // base dough with toasted rim and cracks
    const spot = n(x * 7 + 21, z * 7 + 4, 256);
    let k = 1.04 - 0.34 * Math.pow(t, 2.4) - (y > 0 ? 0.18 * Math.max(0, spot - 0.5) : 0.38);
    cc.copy(dough).multiplyScalar(Math.max(0.35, k));
    if (y > 0.25) {
      const u = x * 0.8 + z * 0.6, w = -x * 0.6 + z * 0.8;
      if (kind === 'nutella' && Math.abs(Math.sin(u * 9.5 + Math.sin(w * 3) * 0.6)) < 0.2) cc.copy(dark);
      if (kind === 'keylime' && Math.abs(Math.sin(u * 8 + w * 4)) < 0.16) cc.copy(white);
      if (kind === 'macadamia' && Math.abs(Math.sin(w * 7 + Math.sin(u * 4))) < 0.12) cc.copy(white);
      if (kind === 'cinnamon') { const sp = Math.sin(t * 22 - ang * 1.0); if (Math.abs(sp) < 0.22 && t > 0.1) cc.copy(white); }
      if (kind === 'special') { const m = Math.sin(u * 6 + n(x * 3, z * 3, 256) * 6); cc.copy(m > 0.35 ? purple : m < -0.35 ? pink : yellow).lerp(dough, 0.25).multiplyScalar(Math.max(0.6, k)); }
      if (kind === 'cheese' && t < 0.36) cc.copy(yellow);
      if (kind === 'truffle' && n(x * 16, z * 16, 256) > 0.72) cc.copy(green);
    }
    colors[i * 3] = cc.r; colors[i * 3 + 1] = cc.g; colors[i * 3 + 2] = cc.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

function makeStool(M) {
  const g = new THREE.Group(), seatH = 0.74;
  const seat = cyl(0.17, 0.17, 0.03, M.yellowMetal, 40); seat.position.y = seatH; g.add(seat);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.008, 8, 48), M.yellowMetal); rim.rotation.x = Math.PI / 2; rim.position.y = seatH - 0.015; g.add(rim);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const leg = polyTube([[Math.cos(a) * 0.12, seatH - 0.02, Math.sin(a) * 0.12], [Math.cos(a) * 0.2, 0, Math.sin(a) * 0.2]], 0.012, M.yellowMetal);
    g.add(leg);
  }
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.175, 0.01, 8, 48), M.yellowMetal); ring.rotation.x = Math.PI / 2; ring.position.y = 0.28; g.add(ring);
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}

// ---------- boxes (packaging) ----------
function logoCanvas(fill, bg, w = 512, h = 160, pad = 0.08) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  const [W, Hh] = logoData.size;
  const fb = faceBox();
  const s = Math.min((w * (1 - pad * 2)) / (fb[2] - fb[0]), (h * (1 - pad * 2)) / (fb[3] - fb[1]));
  g.translate(w / 2 - ((fb[0] + fb[2]) / 2) * s, h / 2 - ((fb[1] + fb[3]) / 2) * s); g.scale(s, s);
  g.fillStyle = fill;
  for (const sh of logoData.face) { g.beginPath(); for (const ring of [sh.outer, ...sh.holes]) { ring.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); } g.fill('evenodd'); }
  void W; void Hh;
  return c;
}
function faceBox() {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const sh of logoData.face) for (const [x, y] of sh.outer) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  return [x0, y0, x1, y1];
}
function buildBoxStacks(parent, y0, z0) {
  const mk = (logoFill, bg, top) => {
    const side = new THREE.MeshStandardMaterial({ map: texFromCanvas(logoCanvas(logoFill, bg), true, 8), roughness: 0.55 });
    const plain = new THREE.MeshStandardMaterial({ color: top, roughness: 0.6 });
    return [plain, plain, plain, plain, side, plain];
  };
  const types = {
    pinkLong: { size: [0.25, 0.05, 0.2], mats: mk('#e0162b', '#f5bccb', 0xf3b9c7) },
    redLong: { size: [0.25, 0.05, 0.2], mats: mk('#f6b8c6', '#d9152a', 0xd41a2c) },
    blue: { size: [0.25, 0.05, 0.2], mats: mk('#ffffff', '#3d5fc4', 0x3b5cc0) },
    pinkSmall: { size: [0.115, 0.085, 0.115], mats: mk('#e0162b', '#f5bccb', 0xf3b9c7) },
  };
  const layout = [
    ['pinkSmall', 3.66, 4.58, [3, 4, 4, 3, 4, 3, 4, 3]],
    ['redLong', 4.64, 5.7, [4, 4, 3, 4]],
    ['pinkSmall', 5.75, 6.48, [3, 3, 2, 3, 3, 2]],
    ['blue', 6.5, 6.76, [3]],
    ['pinkLong', 6.8, 7.8, [6, 7, 6, 7]],
  ];
  const rnd = mulberry32(12), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(1, 1, 1), p = new THREE.Vector3();
  for (const [type, xa, xb, stacks] of layout) {
    const T = types[type], [w, h, d] = T.size;
    const count = stacks.reduce((a, b) => a + b, 0);
    const inst = new THREE.InstancedMesh(new THREE.BoxGeometry(w, h, d), T.mats, count);
    let i = 0;
    const gap = (xb - xa - stacks.length * w) / Math.max(1, stacks.length - 1);
    stacks.forEach((n, si) => {
      const x = xa + w / 2 + si * (w + Math.max(0.004, gap));
      for (let k = 0; k < n; k++) {
        q.setFromEuler(new THREE.Euler(0, (rnd() - 0.5) * 0.04, 0));
        m4.compose(p.set(x + (rnd() - 0.5) * 0.008, y0 + h / 2 + k * h, z0 + d / 2 + 0.02 + (rnd() - 0.5) * 0.01), q, s); inst.setMatrixAt(i++, m4);
      }
    });
    inst.castShadow = inst.receiveShadow = true; parent.add(inst);
  }
}

// ---------- neon sign (traced from the store photos) ----------
function buildNeon(M) {
  const g = new THREE.Group();
  const [bx0, by0, bx1, by1] = neonData.box;
  const s = P.neon.w / (bx1 - bx0), cx = (bx0 + bx1) / 2, cy = (by0 + by1) / 2;
  const toM = ([x, y]) => new THREE.Vector3((x - cx) * s, -(y - cy) * s, 0);
  const hNeon = (by1 - by0) * s;
  const tubeMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff6ea, emissiveIntensity: 17, roughness: 0.3 });
  for (const pth of neonData.paths) {
    const pts = pth.pts.map(toM);
    if (pts.length < 2) continue;
    const curve = new THREE.CatmullRomCurve3(pts, pth.closed, 'centripetal');
    const m = new THREE.Mesh(new THREE.TubeGeometry(curve, Math.max(8, pts.length * 4), 0.0048, 8, pth.closed), tubeMat);
    m.position.z = 0.05; g.add(m);
  }
  // soft glow on the tiles behind (drawn from the same paths)
  const W = 1400, Hc = Math.round(W * hNeon / P.neon.w * 1.0) + 260;
  const c = document.createElement('canvas'); c.width = W + 300; c.height = Hc; const gx = c.getContext('2d');
  const k = W / (bx1 - bx0);
  gx.translate(150 - bx0 * k, 130 - by0 * k); gx.scale(k, k);
  gx.strokeStyle = '#ffffff'; gx.lineCap = 'round'; gx.lineJoin = 'round';
  for (const [lw, blur, a] of [[26, 70, 0.32], [12, 26, 0.6]]) {
    gx.lineWidth = lw; gx.shadowColor = `rgba(255,255,255,${a})`; gx.shadowBlur = blur; gx.globalAlpha = a;
    for (const pth of neonData.paths) { gx.beginPath(); pth.pts.forEach(([x, y], i) => (i ? gx.lineTo(x, y) : gx.moveTo(x, y))); if (pth.closed) gx.closePath(); gx.stroke(); }
  }
  const glowT = texFromCanvas(c, false, 4);
  const gw = (c.width / k) * s, gh = (c.height / k) * s;
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(gw, gh), new THREE.MeshBasicMaterial({ color: 0xfff1df, alphaMap: glowT, transparent: true, opacity: 0.4, depthWrite: false, blending: THREE.AdditiveBlending }));
  glow.position.set(((c.width / 2 - 150) / k + bx0 - cx) * s, -((c.height / 2 - 130) / k + by0 - cy) * s, 0.004); g.add(glow);
  // clear acrylic plate on chrome standoffs
  const pw = P.neon.w + 0.16, ph = hNeon + 0.22;
  const plate = new THREE.Mesh(new THREE.BoxGeometry(pw, ph, 0.006), M.acrylic); plate.position.set(0.02, -0.04, 0.042); plate.castShadow = false; g.add(plate);
  for (const [x, y] of [[-pw / 2 + 0.04, ph / 2 - 0.08], [pw / 2 - 0.04, ph / 2 - 0.08], [-pw / 2 + 0.04, -ph / 2], [pw / 2 - 0.04, -ph / 2]]) { const so = cyl(0.009, 0.009, 0.045, M.chrome, 16); so.rotation.x = Math.PI / 2; so.position.set(x + 0.02, y, 0.03); g.add(so); }
  // printed line + ®
  const tc = textCanvas([{ t: 'BY ESTEFANIA LATTANZIO', font: '700 44px "Lexend Deca", system-ui, sans-serif', color: '#ffffff' }], { w: 1024, h: 80 });
  const tl = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.031), new THREE.MeshBasicMaterial({ map: texFromCanvas(tc, true, 4), transparent: true, color: 0xf4efe8 }));
  tl.position.set(0.02, -hNeon / 2 - 0.035, 0.046); g.add(tl);
  const rc = textCanvas([{ t: '®', font: '700 110px system-ui, sans-serif', color: '#ffffff' }], { w: 128, h: 128 });
  const rm = new THREE.Mesh(new THREE.PlaneGeometry(0.03, 0.03), new THREE.MeshBasicMaterial({ map: texFromCanvas(rc, true, 4), transparent: true, color: 0xe8e2da }));
  rm.position.set(P.neon.w / 2 + 0.03, -hNeon * 0.18, 0.046); g.add(rm);
  return g;
}

// ---------- facade logo: red channel letters on a white contour backer, backlit ----------
function buildFacadeLogo(M) {
  const g = new THREE.Group();
  const fb = faceBox();
  const s = P.logo.w / (fb[2] - fb[0]), cx = (fb[0] + fb[2]) / 2, cy = (fb[1] + fb[3]) / 2;
  const toShapes = (list) => list.map((sh) => {
    const shape = new THREE.Shape(sh.outer.map(([x, y]) => new THREE.Vector2((x - cx) * s, -(y - cy) * s)));
    for (const hole of sh.holes) shape.holes.push(new THREE.Path(hole.map(([x, y]) => new THREE.Vector2((x - cx) * s, -(y - cy) * s))));
    return shape;
  });
  const faceMat = new THREE.MeshPhysicalMaterial({ color: LOGO_RED, emissive: 0xc00018, emissiveIntensity: 0.22, roughness: 0.34, clearcoat: 0.6, clearcoatRoughness: 0.15 });
  const backMat = new THREE.MeshStandardMaterial({ color: 0xfffaf2, emissive: 0xfff1dc, emissiveIntensity: 0.12, roughness: 0.5 });
  const back = new THREE.Mesh(new THREE.ExtrudeGeometry(toShapes(logoData.backer), { depth: 0.045, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 2, curveSegments: 4 }), backMat);
  back.castShadow = true; g.add(back);
  const face = new THREE.Mesh(new THREE.ExtrudeGeometry(toShapes(logoData.face), { depth: 0.03, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.003, bevelSegments: 2, curveSegments: 4 }), faceMat);
  face.position.z = 0.048; face.castShadow = true; g.add(face);
  // warm halo on the fluted fascia
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const gx = c.getContext('2d');
  const [W, Hh] = logoData.size; const k = 760 / (fb[2] - fb[0]);
  gx.translate(512 - cx * k, 256 - cy * k); gx.scale(k, k);
  gx.filter = 'blur(22px)'; gx.fillStyle = '#ffffff';
  for (const sh of logoData.backer) { gx.beginPath(); sh.outer.forEach(([x, y], i) => (i ? gx.lineTo(x, y) : gx.moveTo(x, y))); gx.closePath(); gx.fill(); }
  void W; void Hh;
  const haloT = texFromCanvas(c, false, 4);
  const hw = (1024 / k) * s, hh = (512 / k) * s;
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(hw, hh), new THREE.MeshBasicMaterial({ color: 0xffcf86, alphaMap: haloT, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending }));
  halo.position.set(0, -0.02, -0.025); g.add(halo);
  // "BY ESTEFANIA LATTANZIO"
  const tc = textCanvas([{ t: 'BY ESTEFANIA LATTANZIO', font: '700 44px "Lexend Deca", system-ui, sans-serif', color: '#2a2725' }], { w: 1024, h: 80 });
  const tl = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.028), new THREE.MeshBasicMaterial({ map: texFromCanvas(tc, true, 4), transparent: true }));
  tl.position.set(0.08, -(fb[3] - fb[1]) * s / 2 - 0.12, -0.02); g.add(tl);
  g.userData.isLogo = true;
  return g;
}
export { boxUV };
