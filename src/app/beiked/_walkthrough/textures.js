// Procedural PBR texture library — every surface is generated at load (no image downloads).
// Each generator returns { map, normalMap, roughnessMap, size:[metresU, metresV] } so materials
// can be authored with world-space UVs (1 UV unit = 1 metre).
import * as THREE from 'three';

// ---------- deterministic noise ----------
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const PERM_SIZE = 256;
function makeValueNoise(seed) {
  const rnd = mulberry32(seed);
  const v = new Float32Array(PERM_SIZE * PERM_SIZE);
  for (let i = 0; i < v.length; i++) v[i] = rnd();
  // periodic value noise on a 256 lattice, wraps with period p (so textures tile)
  return function (x, y, p) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf), w = yf * yf * (3 - 2 * yf);
    const x0 = ((xi % p) + p) % p, x1 = (x0 + 1) % p, y0 = ((yi % p) + p) % p, y1 = (y0 + 1) % p;
    const a = v[y0 * PERM_SIZE + x0], b = v[y0 * PERM_SIZE + x1], c = v[y1 * PERM_SIZE + x0], d = v[y1 * PERM_SIZE + x1];
    return a + (b - a) * u + (c - a) * w + (a - b - c + d) * u * w;
  };
}
// fractal noise, tileable: (x,y) in [0,1), base period `p` lattice cells
function fbm(noise, x, y, p, oct = 4, gain = 0.5) {
  let s = 0, amp = 0.5, f = 1, norm = 0;
  for (let o = 0; o < oct; o++) {
    s += amp * noise(x * p * f, y * p * f, p * f);
    norm += amp; amp *= gain; f *= 2;
  }
  return s / norm;
}

// ---------- canvas helpers ----------
function canvasFrom(size, fill) {
  const c = document.createElement('canvas');
  c.width = size[0]; c.height = size[1];
  const g = c.getContext('2d');
  if (fill) { g.fillStyle = fill; g.fillRect(0, 0, c.width, c.height); }
  return [c, g];
}
function texFromCanvas(c, srgb, aniso) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = aniso;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.needsUpdate = true;
  return t;
}
// Height (Float32, 0..1) → tangent-space normal map canvas
function normalFromHeight(h, W, H, strength) {
  const [c, g] = canvasFrom([W, H]);
  const img = g.createImageData(W, H);
  const d = img.data;
  for (let y = 0; y < H; y++) {
    const ym = ((y - 1 + H) % H) * W, yp = ((y + 1) % H) * W, yc = y * W;
    for (let x = 0; x < W; x++) {
      const xm = (x - 1 + W) % W, xp = (x + 1) % W;
      const dx = (h[yc + xp] - h[yc + xm]) * strength;
      const dy = (h[yp + x] - h[ym + x]) * strength;
      let nx = -dx, ny = dy, nz = 1; // canvas y down → flip for GL
      const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
      const i = (yc + x) * 4;
      d[i] = (nx * 0.5 + 0.5) * 255; d[i + 1] = (ny * 0.5 + 0.5) * 255; d[i + 2] = (nz * 0.5 + 0.5) * 255; d[i + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  return c;
}
function grayCanvas(arr, W, H) {
  const [c, g] = canvasFrom([W, H]);
  const img = g.createImageData(W, H);
  for (let i = 0; i < arr.length; i++) {
    const v = Math.max(0, Math.min(255, arr[i] * 255));
    img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v; img.data[i * 4 + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  return c;
}
function rgbCanvas(rgb, W, H) {
  const [c, g] = canvasFrom([W, H]);
  const img = g.createImageData(W, H);
  for (let i = 0, n = W * H; i < n; i++) {
    img.data[i * 4] = rgb[i * 3]; img.data[i * 4 + 1] = rgb[i * 3 + 1]; img.data[i * 4 + 2] = rgb[i * 3 + 2]; img.data[i * 4 + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  return c;
}
const hex = (h) => [(h >> 16) & 255, (h >> 8) & 255, h & 255];
const clamp255 = (v) => (v < 0 ? 0 : v > 255 ? 255 : v);

// ---------- generic tile generator ----------
// cols×rows tiles of tw×th mm with grout gw mm. Produces colour, height, roughness.
function tileTexture({ res, cols, rows, tw, th, gw, base, grout, vary = 0.05, hueVary = 0.02, glossy = [0.18, 0.3],
  pillow = 0.5, wave = 0, seed = 1, normalStrength = 2.5, chip = 0, stagger = false }) {
  const Wmm = cols * (tw + gw), Hmm = rows * (th + gw);
  const W = res, H = Math.round(res * (Hmm / Wmm));
  const pxmm = W / Wmm;
  const rnd = mulberry32(seed);
  const noise = makeValueNoise(seed + 7);
  const tileInfo = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++)
    tileInfo.push({ l: (rnd() * 2 - 1) * vary, h: (rnd() * 2 - 1) * hueVary, r: glossy[0] + rnd() * (glossy[1] - glossy[0]), tilt: [rnd() - 0.5, rnd() - 0.5], s: rnd() * 1000 });
  const rgb = new Uint8ClampedArray(W * H * 3), height = new Float32Array(W * H), rough = new Float32Array(W * H);
  const B = hex(base), G = hex(grout);
  for (let y = 0; y < H; y++) {
    const ymm = y / pxmm;
    const row = Math.floor(ymm / (th + gw)) % rows;
    const ly = ymm - row * (th + gw);
    for (let x = 0; x < W; x++) {
      let xmm = x / pxmm;
      if (stagger && row % 2) xmm = (xmm + (tw + gw) / 2) % Wmm;
      const col = Math.floor(xmm / (tw + gw)) % cols;
      const lx = xmm - col * (tw + gw);
      const i = y * W + x;
      const inTile = lx < tw && ly < th;
      const n1 = fbm(noise, x / W, y / H, 8, 3);
      if (inTile) {
        const t = tileInfo[row * cols + col];
        // distance to tile edge (mm) → pillowed bevel
        const e = Math.min(lx, tw - lx, ly, th - ly);
        const bevel = Math.min(1, e / (pillow + 0.001));
        const u = lx / tw - 0.5, v = ly / th - 0.5;
        let hgt = 0.55 + 0.45 * Math.sqrt(bevel) + (t.tilt[0] * u + t.tilt[1] * v) * 0.15;
        if (wave) hgt += wave * (fbm(noise, (x / W) + t.s, (y / H) + t.s * 0.3, 16, 3) - 0.5);
        if (chip && e < 1.4 && noise(x * 0.9, y * 0.9, 256) > 1 - chip) hgt -= 0.35;
        height[i] = hgt;
        const glaze = 1 + t.l + (n1 - 0.5) * 0.06 + (0.5 - v) * 0.02;
        rgb[i * 3] = clamp255(B[0] * glaze * (1 + t.h));
        rgb[i * 3 + 1] = clamp255(B[1] * glaze);
        rgb[i * 3 + 2] = clamp255(B[2] * glaze * (1 - t.h));
        rough[i] = t.r + (n1 - 0.5) * 0.08;
      } else {
        height[i] = 0.12 + n1 * 0.08;
        const gv = 0.96 + n1 * 0.08;
        rgb[i * 3] = clamp255(G[0] * gv); rgb[i * 3 + 1] = clamp255(G[1] * gv); rgb[i * 3 + 2] = clamp255(G[2] * gv);
        rough[i] = 0.9;
      }
    }
  }
  return { W, H, rgb, height, rough, size: [Wmm / 1000, Hmm / 1000], normalStrength };
}

function surfaceTexture({ res, metres, base, seed, colorVar = 0.05, roughBase = 0.85, roughVar = 0.1, bump = 1.2, scale = 6, oct = 5, streak = null, cloud = 0 }) {
  const W = res, H = res;
  const noise = makeValueNoise(seed), noise2 = makeValueNoise(seed + 11);
  const rgb = new Uint8ClampedArray(W * H * 3), height = new Float32Array(W * H), rough = new Float32Array(W * H);
  const B = hex(base);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const u = x / W, v = y / H, i = y * W + x;
    let n = fbm(noise, u, v, scale, oct, 0.55);
    if (streak) n = n * (1 - streak.mix) + streak.mix * fbm(noise2, u * streak.sx, v * streak.sy, streak.p, 3);
    const c = cloud ? fbm(noise2, u, v, 3, 4) : 0.5;
    const k = 1 + (n - 0.5) * colorVar * 2 + (c - 0.5) * cloud;
    rgb[i * 3] = clamp255(B[0] * k); rgb[i * 3 + 1] = clamp255(B[1] * k); rgb[i * 3 + 2] = clamp255(B[2] * k);
    height[i] = n;
    rough[i] = roughBase + (c - 0.5) * roughVar * 2 + (n - 0.5) * roughVar;
  }
  return { W, H, rgb, height, rough, size: [metres, metres], normalStrength: bump };
}

function walnutTexture({ res, seed }) {
  // long-grain walnut: grain along U. 1.2 m × 0.3 m patch.
  const W = res, H = Math.round(res / 4);
  const noise = makeValueNoise(seed), n2 = makeValueNoise(seed + 3);
  const rgb = new Uint8ClampedArray(W * H * 3), height = new Float32Array(W * H), rough = new Float32Array(W * H);
  const dark = [58, 38, 27], mid = [92, 62, 44], light = [118, 82, 58];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const u = x / W, v = y / H, i = y * W + x;
    const warp = fbm(noise, u, v, 4, 3) * 2.2;
    const rings = Math.sin((v * 90 + warp * 5) * Math.PI);
    const fine = fbm(n2, u * 0.12, v * 6, 96, 2);
    const figure = fbm(noise, u * 0.5, v, 6, 4);
    let t = 0.5 + 0.12 * rings + 0.42 * (figure - 0.5) + 0.32 * (fine - 0.5);
    t = Math.max(0, Math.min(1, t));
    const a = t < 0.5 ? dark : mid, b = t < 0.5 ? mid : light, k = t < 0.5 ? t * 2 : (t - 0.5) * 2;
    rgb[i * 3] = a[0] + (b[0] - a[0]) * k; rgb[i * 3 + 1] = a[1] + (b[1] - a[1]) * k; rgb[i * 3 + 2] = a[2] + (b[2] - a[2]) * k;
    height[i] = fine * 0.6 + (rings * 0.5 + 0.5) * 0.4;
    rough[i] = 0.42 + (fine - 0.5) * 0.18 + (1 - t) * 0.08;
  }
  return { W, H, rgb, height, rough, size: [1.2, 0.3], normalStrength: 1.6 };
}

function brushedTexture({ res, seed }) {
  const W = res, H = res;
  const noise = makeValueNoise(seed);
  const rgb = new Uint8ClampedArray(W * H * 3), height = new Float32Array(W * H), rough = new Float32Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const u = x / W, v = y / H, i = y * W + x;
    const s = fbm(noise, u * 0.01, v, 256, 2) * 0.8 + fbm(noise, u, v, 4, 2) * 0.2;
    const c = 196 + (s - 0.5) * 28;
    rgb[i * 3] = c; rgb[i * 3 + 1] = c + 2; rgb[i * 3 + 2] = c + 5;
    height[i] = s;
    rough[i] = 0.4 + (s - 0.5) * 0.12;
  }
  return { W, H, rgb, height, rough, size: [0.6, 0.6], normalStrength: 0.6 };
}

function brickTexture({ res, seed }) {
  return tileTexture({ res, cols: 4, rows: 12, tw: 230, th: 65, gw: 12, base: 0x9c5a44, grout: 0xb3a596, vary: 0.12, hueVary: 0.05, glossy: [0.8, 0.95], pillow: 3, seed, stagger: true, normalStrength: 2 });
}


// Heavy hand-applied stucco ("palette knife" / skip-trowel) — the dominant wall finish in the store photos.
function stuccoTexture({ res, seed, metres = 1.6 }) {
  const W = res, H = res, rnd = mulberry32(seed), noise = makeValueNoise(seed + 5);
  const h = new Float32Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) h[y * W + x] = fbm(noise, x / W, y / H, 12, 4) * 0.25;
  const pxPerM = W / metres;
  const strokes = Math.round(1400 * (metres / 1.6) * (metres / 1.6));
  for (let s = 0; s < strokes; s++) {
    const cx = rnd() * W, cy = rnd() * H, ang = rnd() * Math.PI, len = (0.04 + rnd() * 0.09) * pxPerM, wid = (0.018 + rnd() * 0.035) * pxPerM;
    const lift = 0.35 + rnd() * 0.65, ca = Math.cos(ang), sa = Math.sin(ang), R = Math.ceil(Math.max(len, wid)) + 2;
    for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
      const u = (dx * ca + dy * sa) / len, v = (-dx * sa + dy * ca) / wid;
      const r2 = u * u + v * v; if (r2 > 1) continue;
      const xx = ((Math.round(cx) + dx) % W + W) % W, yy = ((Math.round(cy) + dy) % H + H) % H;
      // plateau with a sharp raised lip on the trailing edge (where the knife lifted off)
      const plate = Math.pow(1 - r2, 0.25) * 0.55;
      const lip = Math.exp(-Math.pow((u - 0.82) / 0.09, 2)) * Math.max(0, 1 - v * v) * 0.9;
      const i = yy * W + xx; h[i] = Math.max(h[i], (plate + lip) * lift + h[i] * 0.3);
    }
  }
  const rgb = new Uint8ClampedArray(W * H * 3), rough = new Float32Array(W * H);
  const B = [242, 235, 224];
  for (let i = 0; i < W * H; i++) { const k = 0.955 + h[i] * 0.06; rgb[i * 3] = B[0] * k; rgb[i * 3 + 1] = B[1] * k; rgb[i * 3 + 2] = B[2] * k; rough[i] = 0.78 - h[i] * 0.1; }
  return { W, H, rgb, height: h, rough, size: [metres, metres], normalStrength: 4.2 };
}
// Light natural oak (niche frame, shelf, wall bench, cookie trays, mirror grid).
function oakTexture({ res, seed }) {
  const W = res, H = Math.round(res / 4), noise = makeValueNoise(seed), n2 = makeValueNoise(seed + 3);
  const rgb = new Uint8ClampedArray(W * H * 3), height = new Float32Array(W * H), rough = new Float32Array(W * H);
  const a0 = [176, 132, 88], a1 = [200, 156, 108], a2 = [222, 182, 132];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const u = x / W, v = y / H, i = y * W + x;
    const warp = fbm(noise, u, v, 3, 3) * 2.6;
    const rings = Math.sin((v * 70 + warp * 7) * Math.PI);
    const fine = fbm(n2, u * 0.1, v * 6, 128, 2);
    const ray = Math.max(0, fbm(noise, u * 4, v * 0.6, 24, 2) - 0.62) * 2.5; // medullary rays (oak fleck)
    let t = 0.55 + 0.2 * rings + 0.3 * (fine - 0.5) + ray * 0.25;
    t = Math.max(0, Math.min(1, t));
    const a = t < 0.5 ? a0 : a1, b = t < 0.5 ? a1 : a2, k = t < 0.5 ? t * 2 : (t - 0.5) * 2;
    rgb[i * 3] = a[0] + (b[0] - a[0]) * k; rgb[i * 3 + 1] = a[1] + (b[1] - a[1]) * k; rgb[i * 3 + 2] = a[2] + (b[2] - a[2]) * k;
    height[i] = fine * 0.5 + (rings * 0.5 + 0.5) * 0.5;
    rough[i] = 0.5 + (fine - 0.5) * 0.15;
  }
  return { W, H, rgb, height, rough, size: [1.2, 0.3], normalStrength: 1.2 };
}
// White fluted (ribbed) facade cladding, 40 mm pitch.
function flutedTexture({ res }) {
  const W = res, H = 8, rgb = new Uint8ClampedArray(W * H * 3), height = new Float32Array(W * H), rough = new Float32Array(W * H);
  const pitch = W / 10; // 10 ribs per 0.4 m
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const ph = (x % pitch) / pitch, i = y * W + x;
    const groove = ph < 0.1 ? Math.sin((ph / 0.1) * Math.PI) : 0;
    height[i] = 1 - groove * 0.9;
    const c = 246 - groove * 55; rgb[i * 3] = c; rgb[i * 3 + 1] = c - 1; rgb[i * 3 + 2] = c - 4; rough[i] = 0.55;
  }
  return { W, H, rgb, height, rough, size: [0.4, 0.4], normalStrength: 4.5 };
}
// Linen weave for the cylindrical pendant shades.
function linenTexture({ res, seed }) {
  const W = res, H = res, noise = makeValueNoise(seed), rgb = new Uint8ClampedArray(W * H * 3), height = new Float32Array(W * H), rough = new Float32Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, wx = Math.sin(x * 0.9) * 0.5 + 0.5, wy = Math.sin(y * 0.9) * 0.5 + 0.5;
    const slub = fbm(noise, x / W * 0.2, y / H * 6, 64, 2);
    const k = 0.9 + 0.08 * (wx * wy) + 0.08 * (slub - 0.5);
    rgb[i * 3] = 246 * k; rgb[i * 3 + 1] = 232 * k; rgb[i * 3 + 2] = 206 * k; height[i] = wx * wy * 0.6 + slub * 0.4; rough[i] = 0.95;
  }
  return { W, H, rgb, height, rough, size: [0.2, 0.2], normalStrength: 1 };
}
// Mall terrazzo: white field + terracotta stepped band along the storefront (photo of unit front).
function terrazzoTexture({ res, seed, band = false }) {
  const W = res, H = res, rnd = mulberry32(seed), noise = makeValueNoise(seed);
  const rgb = new Uint8ClampedArray(W * H * 3), height = new Float32Array(W * H), rough = new Float32Array(W * H);
  // texture spans 2.4 m (u = across, away from the facade) × 2.4 m (v = along the storefront)
  const red = (u, v) => {
    if (!band) return false;
    if (u > 0.14 && u < 0.23) return true; // continuous band
    if (u >= 0.23 && u < 0.33 && ((v * 2) % 1) < 0.5) return true; // stepped teeth
    return false;
  };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const u = x / W, v = y / H, i = y * W + x, isR = red(u, v);
    const base = isR ? [158, 78, 64] : [238, 234, 227];
    const n = fbm(noise, u, v, 16, 3);
    let c = base.map((b) => b * (0.97 + (n - 0.5) * 0.06));
    if (rnd() < 0.018) { const k = rnd(); c = isR ? [120 + k * 60, 60 + k * 30, 50 + k * 20] : [180 + k * 60, 160 + k * 60, 150 + k * 60]; }
    rgb[i * 3] = c[0]; rgb[i * 3 + 1] = c[1]; rgb[i * 3 + 2] = c[2]; height[i] = n * 0.2; rough[i] = 0.16 + n * 0.08;
  }
  return { W, H, rgb, height, rough, size: [2.4, 2.4], normalStrength: 0.4 };
}
// Striped linen curtains under the back-bar bays (cream / mustard / white).
function curtainTexture({ res }) {
  const W = 16, H = res, rgb = new Uint8ClampedArray(W * H * 3), height = new Float32Array(W * H), rough = new Float32Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const v = y / H, i = y * W + x;
    const c = v < 0.12 ? [214, 160, 64] : v < 0.2 ? [238, 226, 204] : v < 0.26 ? [214, 160, 64] : [240, 232, 216];
    rgb[i * 3] = c[0]; rgb[i * 3 + 1] = c[1]; rgb[i * 3 + 2] = c[2]; height[i] = 0.5; rough[i] = 0.95;
  }
  return { W, H, rgb, height, rough, size: [1, 0.8], normalStrength: 0 };
}

function finalize(raw, aniso, opts = {}) {
  const map = texFromCanvas(rgbCanvas(raw.rgb, raw.W, raw.H), true, aniso);
  const normalMap = texFromCanvas(normalFromHeight(raw.height, raw.W, raw.H, raw.normalStrength * (raw.W / 512)), false, aniso);
  const roughnessMap = texFromCanvas(grayCanvas(raw.rough, raw.W, raw.H), false, aniso);
  const set = { map, normalMap, roughnessMap, size: raw.size };
  if (opts.repeat) for (const t of [map, normalMap, roughnessMap]) t.repeat.set(1 / raw.size[0], 1 / raw.size[1]);
  return set;
}

// ---------- public ----------
export function buildTextures(renderer, quality) {
  const R = quality === 'low' ? 512 : 1024;
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const T = {};
  // Glossy pink handmade tile — counters (face: 65 × 200 mm vertical stack; tops: 100 × 200 mm).
  T.pinkTile = finalize(tileTexture({ res: R, cols: 12, rows: 4, tw: 63, th: 198, gw: 2.5, base: 0xe7a5a6, grout: 0xe9c4c0, vary: 0.05, hueVary: 0.02, glossy: [0.05, 0.12], pillow: 4, wave: 1.4, seed: 11, normalStrength: 3.4 }), aniso, { repeat: true });
  T.pinkTop = finalize(tileTexture({ res: R, cols: 6, rows: 4, tw: 198, th: 98, gw: 2.5, base: 0xe7a5a6, grout: 0xe9c4c0, vary: 0.05, hueVary: 0.02, glossy: [0.05, 0.12], pillow: 4, wave: 1.6, seed: 12, normalStrength: 3.4 }), aniso, { repeat: true });
  // Glossy white handmade tile inside the niche — 65 × 260 mm vertical stack.
  T.whiteGloss = finalize(tileTexture({ res: R, cols: 12, rows: 3, tw: 63, th: 258, gw: 2, base: 0xf4f1ea, grout: 0xe4ded3, vary: 0.025, hueVary: 0.008, glossy: [0.04, 0.1], pillow: 5, wave: 1.8, seed: 23, normalStrength: 3.8 }), aniso, { repeat: true });
  T.stucco = finalize(stuccoTexture({ res: R, seed: 5 }), aniso, { repeat: true });
  T.oak = finalize(oakTexture({ res: R, seed: 17 }), aniso, { repeat: true });
  T.fluted = finalize(flutedTexture({ res: 256 }), aniso, { repeat: true });
  T.linen = finalize(linenTexture({ res: 256, seed: 7 }), aniso, { repeat: true });
  T.terrazzo = finalize(terrazzoTexture({ res: R, seed: 41 }), aniso, { repeat: true });
  T.terrazzoBand = finalize(terrazzoTexture({ res: R, seed: 43, band: true }), aniso, { repeat: true });
  T.curtain = finalize(curtainTexture({ res: 256 }), aniso, { repeat: true });
  T.floor = finalize(surfaceTexture({ res: R, metres: 3, base: 0xefe8dd, seed: 13, colorVar: 0.018, roughBase: 0.3, roughVar: 0.1, bump: 0.3, scale: 5, oct: 5, cloud: 0.05 }), aniso, { repeat: true });
  T.brushed = finalize(brushedTexture({ res: R / 2, seed: 19 }), aniso, { repeat: true });
  T.plaster = finalize(surfaceTexture({ res: R / 2, metres: 2, base: 0xf3efe8, seed: 6, colorVar: 0.02, roughBase: 0.85, roughVar: 0.05, bump: 1.0, scale: 10, oct: 4 }), aniso, { repeat: true });
  T.ceiling = finalize(surfaceTexture({ res: R / 2, metres: 2.5, base: 0xf0b928, seed: 9, colorVar: 0.04, roughBase: 0.75, roughVar: 0.06, bump: 1.2, scale: 10, oct: 4 }), aniso, { repeat: true });
  return T;
}

// Text → canvas texture (signage, menu, labels). Used for the logo channel letters (alpha) and menu lightbox.
export function textCanvas(lines, { w = 1024, h = 256, bg = null, color = '#fff', font = '700 160px sans-serif', align = 'center', lineH = 1.15, pad = 0, shadow = null } = {}) {
  const [c, g] = canvasFrom([w, h], bg);
  g.textAlign = align; g.textBaseline = 'middle'; g.fillStyle = color;
  if (shadow) { g.shadowColor = shadow.color; g.shadowBlur = shadow.blur; }
  const arr = Array.isArray(lines) ? lines : [lines];
  arr.forEach((ln, i) => {
    const f = typeof ln === 'object' ? ln : { t: ln };
    g.font = f.font || font; g.fillStyle = f.color || color; g.textAlign = f.align || align;
    const x = f.x ?? (g.textAlign === 'center' ? w / 2 : pad);
    const y = f.y ?? (h / 2 + (i - (arr.length - 1) / 2) * (parseInt(g.font.match(/(\d+)px/)[1]) * lineH));
    g.fillText(f.t, x, y);
  });
  return c;
}
export { texFromCanvas, mulberry32, makeValueNoise, fbm };
