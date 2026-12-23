// Ritverktyget för omritningen (Opus 5.6, dec 2026): pixelbuffert, färgramper och former. En bildpunkt är alltid en
// bildpunkt – inget förstoras. Ljuset kommer uppifrån vänster, ytorna är platta och konturen är en mörkare ton av ytan.
export const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mixC = new Map();
export function mix(a, b, f) {
  const k = a + b + f; let v = mixC.get(k); if (v) return v;
  const A = rgb(a), B = rgb(b);
  v = '#' + A.map((n, i) => Math.max(0, Math.min(255, Math.round(n + (B[i] - n) * f))).toString(16).padStart(2, '0')).join('');
  if (mixC.size > 4000) mixC.clear();
  mixC.set(k, v); return v;
}
// ramp: [högdager, ljus, bas, skugga, djup skugga, kontur] – ljuset drar åt varmgult, skuggan åt blågrönt
const rampC = new Map();
export function ramp(base, hi = 0.3) {
  const k = base + hi; let r = rampC.get(k);
  if (!r) { r = [mix(base, '#ffe9b4', hi), mix(base, '#ffe0a8', hi * 0.5), base, mix(base, '#16222c', 0.27), mix(base, '#141c28', 0.48), mix(base, '#0e1318', 0.72)]; rampC.set(k, r); }
  return r;
}
export class Pix {
  constructor(w, h) { this.w = w; this.h = h; this.a = new Array(w * h).fill(null); }
  set(x, y, c) { x = Math.floor(x); y = Math.floor(y); if (c && x >= 0 && y >= 0 && x < this.w && y < this.h) this.a[y * this.w + x] = c; }
  get(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.a[y * this.w + x] : null; }
  box(x, y, w, h, c) { const x0 = Math.round(x), x1 = Math.round(x + w), y1 = Math.round(y + h); for (let yy = Math.round(y); yy < y1; yy++) for (let xx = x0; xx < x1; xx++) this.set(xx, yy, c); }
  // fn(x, y) → färg eller null, för varje bildpunkts mitt
  fill(x0, y0, x1, y1, fn) { for (let y = Math.floor(y0); y < y1; y++) for (let x = Math.floor(x0); x < x1; x++) { const c = fn(x + 0.5, y + 0.5); if (c) this.set(x, y, c); } }
  // klot/ellips med platta skuggband ur rampen
  ball(cx, cy, rx, ry, R, lift = 0) {
    this.fill(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny; if (d > 1) return null;
      const v = -nx * 0.55 - ny * 0.7 + lift; return v > 0.62 ? R[0] : v > 0.28 ? R[1] : v > -0.25 ? R[2] : v > -0.62 ? R[3] : R[4];
    });
  }
  line(x0, y0, x1, y1, c, w = 1) { const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let i = 0; i <= n; i++) this.box(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), w, 1, c); }
  rows(list, map, ox = 0, oy = 0) { list.forEach((r, y) => { for (let x = 0; x < r.length; x++) { const c = map[r[x]]; if (c) this.set(ox + x, oy + y, c); } }); return this; }
  // sel-out: kanten mot det genomskinliga blir en mörkare ton av sin egen färg
  selout(f = 0.6, to = '#0e1318') {
    const { w, h, a } = this, out = a.slice();
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = a[y * w + x]; if (!c) continue;
      const t = (xx, yy) => xx >= 0 && yy >= 0 && xx < w && yy < h && !a[yy * w + xx];
      if (t(x - 1, y) || t(x + 1, y) || t(x, y - 1) || t(x, y + 1)) out[y * w + x] = mix(c, to, f); }
    this.a = out; return this;
  }
  // ytterkontur: en bildpunkt utanför formen
  outline(col) {
    const { w, h, a } = this, out = a.slice();
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (a[y * w + x]) continue;
      const n = [this.get(x - 1, y), this.get(x + 1, y), this.get(x, y - 1), this.get(x, y + 1)].find(Boolean);
      if (n) out[y * w + x] = col || mix(n, '#0e1318', 0.75); }
    this.a = out; return this;
  }
  draw(k, ox = 0, oy = 0) { const { w, h, a } = this; for (let y = 0; y < h; y++) for (let x = 0; x < w;) { const c = a[y * w + x]; if (!c) { x++; continue; } let n = 1; while (x + n < w && a[y * w + x + n] === c) n++; k.fillStyle = c; k.fillRect(ox + x, oy + y, n, 1); x += n; } }
}
// halva storleken: varje 2×2-ruta blir den vanligaste färgen (inga blandade toner)
export function half(src) {
  const w = src.width >> 1, h = src.height >> 1, d = src.getContext('2d').getImageData(0, 0, src.width, src.height).data;
  const s = document.createElement('canvas'); s.width = w; s.height = h; const k = s.getContext('2d'), out = k.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const n = new Map();
    for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const i = ((y * 2 + b) * src.width + x * 2 + a) * 4; if (d[i + 3] < 128) continue; const c = (d[i] << 16) | (d[i + 1] << 8) | d[i + 2]; n.set(c, (n.get(c) || 0) + 1); }
    let tot = 0, best = -1, bn = 0; for (const [c, m] of n) { tot += m; if (m > bn) { bn = m; best = c; } }
    if (tot < 2) continue;
    const o = (y * w + x) * 4; out.data[o] = best >> 16; out.data[o + 1] = (best >> 8) & 255; out.data[o + 2] = best & 255; out.data[o + 3] = 255;
  }
  k.putImageData(out, 0, 0); return s;
}
