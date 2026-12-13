// Geometry helpers — all in metres, world-space UVs (1 UV = 1 m) so tile textures keep real module sizes.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

// Box-projected world UVs on any geometry (per-vertex dominant normal axis).
export function boxUV(geo, { swap = false, offset = [0, 0, 0] } = {}) {
  const p = geo.attributes.position, n = geo.attributes.normal;
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) + offset[0], y = p.getY(i) + offset[1], z = p.getZ(i) + offset[2];
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
    let u, v;
    if (ax >= ay && ax >= az) { u = z; v = y; } else if (ay >= az) { u = x; v = z; } else { u = x; v = y; }
    if (swap) [u, v] = [v, u];
    uv[i * 2] = u; uv[i * 2 + 1] = v;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return geo;
}

export function box(w, h, d, mat, { r = 0, seg = 2, uv = true, swap = false } = {}) {
  const geo = r > 0 ? new RoundedBoxGeometry(w, h, d, seg, r) : new THREE.BoxGeometry(w, h, d);
  if (uv) boxUV(geo, { swap });
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}

// Axis-aligned box from min/max corners (world placement baked into position, UVs use world coords).
export function boxAt(x0, y0, z0, x1, y1, z1, mat, opts = {}) {
  const w = x1 - x0, h = y1 - y0, d = z1 - z0;
  const m = box(w, h, d, mat, opts);
  if (opts.uv !== false && !opts.r) boxUV(m.geometry, { swap: opts.swap, offset: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2] });
  m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  return m;
}

export function cyl(rt, rb, h, mat, seg = 24, open = false) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg, 1, open), mat);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}

// --- rectilinear polygon tools (plan polygons given as [[x,z],...], any orientation) ---
function signedArea(pts) {
  let a = 0;
  for (let i = 0; i < pts.length; i++) { const [x1, z1] = pts[i], [x2, z2] = pts[(i + 1) % pts.length]; a += x1 * z2 - x2 * z1; }
  return a / 2;
}
// Offset a rectilinear polygon inward by d (negative = outward).
export function offsetPoly(pts, d) {
  const s = Math.sign(signedArea(pts)) || 1;
  const n = pts.length, out = [];
  for (let i = 0; i < n; i++) {
    const p = pts[i], a = pts[(i - 1 + n) % n], b = pts[(i + 1) % n];
    const e1 = norm([p[0] - a[0], p[1] - a[1]]), e2 = norm([b[0] - p[0], b[1] - p[1]]);
    // inward normal of edge e: rotate by +90° for CCW (s>0) in x-z math sense
    const n1 = [-e1[1] * s, e1[0] * s], n2 = [-e2[1] * s, e2[0] * s];
    out.push([p[0] + (n1[0] + n2[0]) * d, p[1] + (n1[1] + n2[1]) * d]);
  }
  return out;
}
function norm(v) { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; }

// Fillet corners with radius radii[i] (0 = sharp). Works for 90° convex/concave corners.
export function fillet(pts, radii, seg = 10) {
  const n = pts.length, out = [];
  for (let i = 0; i < n; i++) {
    const r = Array.isArray(radii) ? radii[i] || 0 : radii;
    const p = pts[i];
    if (r <= 0) { out.push(p); continue; }
    const a = pts[(i - 1 + n) % n], b = pts[(i + 1) % n];
    const dA = norm([a[0] - p[0], a[1] - p[1]]), dB = norm([b[0] - p[0], b[1] - p[1]]);
    const t1 = [p[0] + dA[0] * r, p[1] + dA[1] * r], t2 = [p[0] + dB[0] * r, p[1] + dB[1] * r];
    const c = [p[0] + (dA[0] + dB[0]) * r, p[1] + (dA[1] + dB[1]) * r];
    let a1 = Math.atan2(t1[1] - c[1], t1[0] - c[0]), a2 = Math.atan2(t2[1] - c[1], t2[0] - c[0]);
    let da = a2 - a1; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
    for (let k = 0; k <= seg; k++) { const t = a1 + (da * k) / seg; out.push([c[0] + Math.cos(t) * r, c[1] + Math.sin(t) * r]); }
  }
  return out;
}

function pointInPoly(x, z, pts) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, zi] = pts[i], [xj, zj] = pts[j];
    if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
}

// Vertical skin around a closed plan polygon, outward-facing, UV u = arc length, v = height (metres).
export function skin(pts, y0, y1, mat, { inward = false, uOffset = 0 } = {}) {
  const pos = [], nor = [], uv = [], idx = [];
  let u = uOffset;
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const a = pts[i], b = pts[(i + 1) % n];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (len < 1e-6) continue;
    const t = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
    let nx = t[1], nz = -t[0];
    const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2;
    const isIn = pointInPoly(mx + nx * 0.002, mz + nz * 0.002, pts);
    if (isIn !== inward) { nx = -nx; nz = -nz; }
    const base = pos.length / 3;
    pos.push(a[0], y0, a[1], b[0], y0, b[1], b[0], y1, b[1], a[0], y1, a[1]);
    for (let k = 0; k < 4; k++) nor.push(nx, 0, nz);
    uv.push(u, y0, u + len, y0, u + len, y1, u, y1);
    // winding: compute face normal of (a0,b0,b1) = (b-a) × up
    const cx = (b[1] - a[1]) * 1, cz = -(b[0] - a[0]) * 1; // (dx,0,dz)×(0,1,0) = (-dz,0,dx) → we use sign test
    const fwd = (-(b[1] - a[1])) * nx + (b[0] - a[0]) * nz;
    if (fwd > 0) idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
    else idx.push(base, base + 2, base + 1, base, base + 3, base + 2);
    void cx; void cz;
    u += len;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  // smooth normals across fillet segments
  smoothSkinNormals(geo);
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}
function smoothSkinNormals(geo) {
  const p = geo.attributes.position, n = geo.attributes.normal;
  const map = new Map();
  for (let i = 0; i < p.count; i++) {
    const k = p.getX(i).toFixed(4) + ',' + p.getZ(i).toFixed(4) + ',' + p.getY(i).toFixed(3);
    if (!map.has(k)) map.set(k, []);
    map.get(k).push(i);
  }
  for (const ids of map.values()) {
    if (ids.length < 2) continue;
    let x = 0, z = 0;
    for (const i of ids) { x += n.getX(i); z += n.getZ(i); }
    const l = Math.hypot(x, z);
    // only smooth if normals are within ~35° (curves), keep hard 90° corners
    let ok = true;
    for (const i of ids) if (n.getX(i) * (x / l) + n.getZ(i) * (z / l) < 0.82) ok = false;
    if (!ok || l < 1e-6) continue;
    for (const i of ids) n.setXYZ(i, x / l, 0, z / l);
  }
}

// Horizontal cap (top: facing +y, bottom: facing -y).
export function cap(pts, y, mat, { down = false } = {}) {
  const shape = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, down ? z : -z)));
  const geo = new THREE.ShapeGeometry(shape, 2);
  geo.rotateX(down ? Math.PI / 2 : -Math.PI / 2);
  geo.translate(0, y, 0);
  const m = new THREE.Mesh(geo, mat);
  m.receiveShadow = true; m.castShadow = true;
  return m;
}

// Solid prism (skin + caps) from plan polygon.
export function prism(pts, y0, y1, sideMat, topMat, bottom = false) {
  const g = new THREE.Group();
  g.add(skin(pts, y0, y1, sideMat));
  g.add(cap(pts, y1, topMat || sideMat));
  if (bottom) g.add(cap(pts, y0, topMat || sideMat, { down: true }));
  return g;
}

export function rect(x0, z0, x1, z1) { return [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]; }

// Lathe helper for shades, jars, cups (profile in [r, y]).
export function lathe(profile, mat, seg = 40) {
  const m = new THREE.Mesh(new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), seg), mat);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}

// Thin tube along points.
export function tube(points, r, mat, seg = 64) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), false, 'catmullrom', 0.05);
  const m = new THREE.Mesh(new THREE.TubeGeometry(curve, seg, r, 12, false), mat);
  m.castShadow = true;
  return m;
}
export function polyTube(points, r, mat) {
  // straight segments with tiny-radius corners (rails)
  const path = new THREE.CurvePath();
  for (let i = 0; i < points.length - 1; i++) path.add(new THREE.LineCurve3(new THREE.Vector3(...points[i]), new THREE.Vector3(...points[i + 1])));
  const m = new THREE.Mesh(new THREE.TubeGeometry(path, 32 * (points.length - 1), r, 12, false), mat);
  m.castShadow = true;
  return m;
}
