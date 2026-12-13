// Device routing, kept tiny so phones can decide without downloading the real-time engine.
export function detectQuality() {
  const ua = navigator.userAgent || '';
  const mobile = /Mobi|Android|iPhone|iPad/.test(ua) || (navigator.maxTouchPoints > 1 && window.innerWidth < 1100);
  const cores = navigator.hardwareConcurrency || 4;
  if (mobile) return cores >= 6 ? 'medium' : 'low';
  return cores >= 4 ? 'high' : 'medium';
}

// Phones and low-end devices get the photo-only viewer when photo assets are configured.
export function pickRender(opts = {}) {
  const hasPhoto = !!(opts.photo && opts.photo.src);
  if (!hasPhoto) return 'realtime';
  if (opts.render === 'lite' || opts.render === 'hybrid') return opts.render;
  const q = !opts.quality || opts.quality === 'auto' ? detectQuality() : opts.quality;
  const coarse = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
  const small = Math.min(screen.width || 9999, screen.height || 9999) < 700;
  const saveData = typeof navigator !== 'undefined' && navigator.connection && navigator.connection.saveData;
  return q === 'low' || (coarse && small) || saveData ? 'lite' : 'hybrid';
}
