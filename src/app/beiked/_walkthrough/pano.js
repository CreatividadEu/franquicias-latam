// Photoreal layer: Cycles-rendered cube panoramas (3×2 WebP atlas per node) and the plan still.
// Atlas layout (image rows top→bottom): [+X −X +Y] / [−Y +Z −Z], each face N×N, three.js world axes.
import * as THREE from 'three';

const VERT = `varying vec2 vNdc; void main(){ vNdc = position.xy; gl_Position = vec4(position.xy, 0., 1.); }`;

// shared "camera finish": vignette, gentle S-curve, grain (same as the real-time FinishShader)
const FINISH = `
  float h21(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
  vec3 finish(vec3 c, vec2 ndc){
    vec2 q = ndc * .5; q.x *= uAspect;
    float v = smoothstep(1.05, .25, length(q) * 1.1);
    c *= mix(1. - uVignette, 1., v);
    c = mix(c, c * c * (3. - 2. * c), .18);
    c += (h21(gl_FragCoord.xy + fract(uTime) * 91.) - .5) * uGrain;
    return c;
  }`;

const PANO_FRAG = `precision highp float;
  uniform sampler2D tAtlas; uniform mat3 uRot; uniform vec2 uTan; uniform float uFace, uAlpha, uAspect, uVignette, uGrain, uTime;
  varying vec2 vNdc;
  ${FINISH}
  vec2 atlasUv(vec3 d){
    vec3 a = abs(d); float f; vec2 st;
    if (a.x >= a.y && a.x >= a.z) { if (d.x > 0.) { f = 0.; st = vec2(d.z, d.y) / a.x; } else { f = 1.; st = vec2(-d.z, d.y) / a.x; } }
    else if (a.y >= a.z) { if (d.y > 0.) { f = 2.; st = vec2(d.x, d.z) / a.y; } else { f = 3.; st = vec2(d.x, -d.z) / a.y; } }
    else { if (d.z > 0.) { f = 4.; st = vec2(-d.x, d.y) / a.z; } else { f = 5.; st = vec2(d.x, d.y) / a.z; } }
    vec2 l = clamp(st * .5 + .5, vec2(.5 / uFace), vec2(1. - .5 / uFace));
    float col = mod(f, 3.), row = floor(f / 3.);
    return vec2((col + l.x) / 3., (row + 1. - l.y) / 2.);   // flipY=false: v=0 is the image top
  }
  void main(){
    vec3 d = normalize(uRot * vec3(vNdc * uTan, -1.));
    vec3 c = texture2D(tAtlas, atlasUv(d)).rgb;
    gl_FragColor = vec4(finish(c, vNdc), uAlpha);
  }`;

const STILL_FRAG = `precision highp float;
  uniform sampler2D tStill; uniform vec2 uScale; uniform vec3 uBg; uniform float uAlpha, uAspect, uVignette, uGrain, uTime;
  varying vec2 vNdc;
  ${FINISH}
  void main(){
    vec2 uv = vNdc * uScale * .5 + .5;
    // outside the still: extend its own edge (the backdrop is a soft, even floor) so letterboxing never shows a seam
    vec3 c = texture2D(tStill, clamp(vec2(uv.x, 1. - uv.y), vec2(.002), vec2(.998))).rgb;
    gl_FragColor = vec4(finish(c, vNdc), uAlpha);
  }`;

export async function loadImageTexture(url, { signal } = {}) {
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error('HTTP ' + res.status + ' ' + url);
  const blob = await res.blob();
  let img;
  if (typeof createImageBitmap === 'function') {
    try { img = await createImageBitmap(blob); } catch (e) { img = null; }
  }
  if (!img) {
    img = new Image(); img.decoding = 'async';
    const u = URL.createObjectURL(blob); img.src = u;
    await img.decode(); URL.revokeObjectURL(u);
  }
  const tex = new THREE.Texture(img);
  tex.flipY = false; tex.generateMipmaps = false;
  tex.minFilter = THREE.LinearFilter; tex.magFilter = THREE.LinearFilter;
  tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.colorSpace = THREE.NoColorSpace; // already display-referred sRGB: drawn as-is
  tex.needsUpdate = true;
  return tex;
}

// pick the variant this device should load
export function pickVariant(renderer, lite, meta) {
  const max = renderer.capabilities.maxTextureSize || 4096;
  const saveData = typeof navigator !== 'undefined' && navigator.connection && navigator.connection.saveData;
  if (!lite && !saveData && max >= meta.hi * 3) return 'hi';
  return 'lo';
}

export class PhotoLayer {
  constructor(renderer, { src, meta, variant, maxCached = 4, onError }) {
    this.renderer = renderer; this.src = src; this.meta = meta; this.variant = variant; this.maxCached = maxCached;
    this.onError = onError || (() => {});
    this.cache = new Map(); // key → { tex, promise, used }
    this.scene = new THREE.Scene(); this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const common = { uAlpha: { value: 1 }, uAspect: { value: 1 }, uVignette: { value: 0.2 }, uGrain: { value: 0.018 }, uTime: { value: 0 } };
    this.panoMat = new THREE.ShaderMaterial({
      vertexShader: VERT, fragmentShader: PANO_FRAG, transparent: true, depthTest: false, depthWrite: false, toneMapped: false,
      uniforms: { tAtlas: { value: null }, uRot: { value: new THREE.Matrix3() }, uTan: { value: new THREE.Vector2(1, 1) }, uFace: { value: meta[variant] }, ...THREE.UniformsUtils.clone(common) },
    });
    this.stillMat = new THREE.ShaderMaterial({
      vertexShader: VERT, fragmentShader: STILL_FRAG, transparent: true, depthTest: false, depthWrite: false, toneMapped: false,
      uniforms: { tStill: { value: null }, uScale: { value: new THREE.Vector2(1, 1) }, uBg: { value: new THREE.Color(0.93, 0.92, 0.9) }, ...THREE.UniformsUtils.clone(common) },
    });
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.panoMat); this.quad.frustumCulled = false;
    this.scene.add(this.quad);
  }
  key(id) { return id + '@' + this.variant; }
  has(id) { const e = this.cache.get(this.key(id)); return !!(e && e.tex); }
  get(id) { const e = this.cache.get(this.key(id)); if (e) e.used = performance.now(); return e && e.tex; }
  load(id) {
    const k = this.key(id);
    let e = this.cache.get(k);
    if (e) { e.used = performance.now(); return e.promise; }
    const url = this.src(k);
    if (!url) return Promise.resolve(null);
    e = { tex: null, used: performance.now() };
    e.promise = loadImageTexture(url).then((tex) => {
      e.tex = tex;
      if (id === 'plan') { // letterbox colour = the still's own backdrop
        try { const c = document.createElement('canvas'); c.width = c.height = 1; const g = c.getContext('2d'); g.drawImage(tex.image, 2, 2, 1, 1, 0, 0, 1, 1); const p = g.getImageData(0, 0, 1, 1).data; e.bg = [p[0] / 255, p[1] / 255, p[2] / 255]; } catch (err) { /* keep default */ }
      }
      this.renderer.initTexture(tex); // upload now, not on the first visible frame
      this.trim(); return tex;
    }).catch((err) => { this.cache.delete(k); this.onError(err); return null; });
    this.cache.set(k, e);
    return e.promise;
  }
  trim() {
    const loaded = [...this.cache.entries()].filter(([, e]) => e.tex && !e.pinned).sort((a, b) => a[1].used - b[1].used);
    while (loaded.length > this.maxCached) { const [k, e] = loaded.shift(); e.tex.dispose(); if (e.tex.image && e.tex.image.close) e.tex.image.close(); this.cache.delete(k); }
  }
  pin(id) { const e = this.cache.get(this.key(id)); if (e) e.pinned = true; }
  setFinish(time, aspect) { for (const m of [this.panoMat, this.stillMat]) { m.uniforms.uTime.value = time; m.uniforms.uAspect.value = aspect; } }
  // draw a panorama for a camera orientation (quaternion) and vertical fov (deg)
  drawPano(id, quat, fovDeg, aspect, alpha, blend = true) {
    const tex = this.get(id); if (!tex || alpha <= 0.001) return false;
    const u = this.panoMat.uniforms;
    u.tAtlas.value = tex; u.uAlpha.value = alpha; u.uFace.value = this.meta[this.variant];
    const t = Math.tan((fovDeg * Math.PI) / 360); u.uTan.value.set(t * aspect, t);
    u.uRot.value.setFromMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(quat));
    this.panoMat.blending = blend ? THREE.NormalBlending : THREE.NoBlending;
    this.quad.material = this.panoMat;
    this.renderer.render(this.scene, this.cam);
    return true;
  }
  // the plan still: contain-fit for the viewer aspect; returns the camera fov that matches it
  stillFov(aspect) {
    const s = this.meta.still, tv = Math.tan((s.fov * Math.PI) / 360);
    return aspect >= s.aspect ? s.fov : (2 * Math.atan((tv * s.aspect) / aspect) * 180) / Math.PI;
  }
  drawStill(fovDeg, aspect, alpha) {
    const e = this.cache.get(this.key('plan')); if (!e || !e.tex || alpha <= 0.001) return false;
    const s = this.meta.still, u = this.stillMat.uniforms;
    const tv = Math.tan((fovDeg * Math.PI) / 360), ts = Math.tan((s.fov * Math.PI) / 360);
    u.tStill.value = e.tex; u.uAlpha.value = alpha;
    u.uScale.value.set((tv * aspect) / (ts * s.aspect), tv / ts);
    if (e.bg) u.uBg.value.setRGB(e.bg[0], e.bg[1], e.bg[2], THREE.NoColorSpace);
    this.quad.material = this.stillMat;
    this.renderer.render(this.scene, this.cam);
    return true;
  }
  bgColor() { const e = this.cache.get(this.key('plan')); return e && e.bg; }
  dispose() { for (const e of this.cache.values()) if (e.tex) e.tex.dispose(); this.cache.clear(); this.panoMat.dispose(); this.stillMat.dispose(); this.quad.geometry.dispose(); }
}
