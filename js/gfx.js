// Ritytan och grafiken för Hollowmere. Canvas i heltalsskala (×5–×6 på en telefon), logisk bredd 216–264 px, stående.
// All grafik ritas i koden med spelets låga palett (konceptets fem färger + mellantoner), så att varje gäst kan
// byggas av delar. Små bilder (gäster, ikoner, dokument) ritas en gång till en egen canvas och cachas.
import { text } from './font.js';
import { mix } from './kit.js';
import { ritaIkon, finns } from './ikoner.js';

export const PAL = {
  ink: '#0f1416', d1: '#151d1c', d2: '#1d2826', d3: '#26332f',
  moss: '#3d4f4a', moss2: '#4f6359', sage: '#71877a', sage2: '#94a893',
  pale2: '#b7c6ad', pale: '#d9e3c9', white: '#eef3e2',
  brass0: '#efe0a0', brass: '#c8b45a', brass2: '#937f34', brass3: '#5e5124',
  red0: '#d6634f', red: '#9e2a2b', red2: '#5e1a1b',
  crt0: '#cfe8c8', crt1: '#8fb58a', crt2: '#4c6e4d', crt3: '#22352a',
  lake: '#3a6a63', lake2: '#5f9a8c', weed: '#4f7a3a',
};
// gästernas färger (dämpade, så att de smälter in i den gröna natten)
export const SKIN = ['#d6b79c', '#b8917a', '#8c6a55', '#e4ccb3', '#a07e6c'];
export const HAIR = ['#3a302c', '#74502f', '#c4a55e', '#8e9390', '#96402a', '#dcd6c6'];
export const EYES = ['#3b7cc0', '#74451f', '#4a9a52', '#8a8f96'];
export const COAT = ['#47605a', '#5a4a3c', '#384a6a', '#6e3032', '#7a7258', '#3a4242', '#54425c', '#80552e'];

export const cv = document.getElementById('game');
export const ctx = cv.getContext('2d');
// V: logisk storlek, skala, säkra marginaler (notch/hemindikator) och innehållskolumnen (högst 264 bred)
export const V = { W: 216, H: 400, S: 5, top: 0, bot: 0, cx: 0, cw: 216 };

let probe = null;
function insets() {
  if (!probe) {
    probe = document.createElement('div');
    probe.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)';
    document.body.appendChild(probe);
  }
  const cs = getComputedStyle(probe);
  return { top: parseFloat(cs.paddingTop) || 0, bot: parseFloat(cs.paddingBottom) || 0 };
}
export function resize() {
  const dpr = window.devicePixelRatio || 1, iw = window.innerWidth, ih = window.innerHeight;
  const dw = Math.round(iw * dpr), dh = Math.round(ih * dpr);
  const S = Math.max(1, Math.min(Math.floor(dw / 216), Math.floor(dh / 400)));
  V.S = S; V.W = Math.ceil(dw / S); V.H = Math.ceil(dh / S);
  cv.width = V.W; cv.height = V.H;
  cv.style.width = (V.W * S / dpr) + 'px'; cv.style.height = (V.H * S / dpr) + 'px';
  ctx.imageSmoothingEnabled = false;
  const ins = insets();
  let top = ins.top, bot = ins.bot;
  const native = !!window.Capacitor?.isNativePlatform?.();
  if (native && top === 0 && ih / iw > 2) { top = 50; bot = 30; }
  const q = new URLSearchParams(location.search);
  if (q.has('notch')) { top = 59; bot = 34; }
  V.top = Math.ceil(top * dpr / S); V.bot = Math.ceil(bot * dpr / S);
  V.cw = Math.min(V.W, 264); V.cx = Math.floor((V.W - V.cw) / 2);
}

// ---------- små hjälpare ----------
export function rect(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
export const hashStr = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
// en liten bild ritad en gång: key → canvas
const sprites = new Map();
export function sprite(key, w, h, draw) {
  let s = sprites.get(key);
  if (!s) { s = document.createElement('canvas'); s.width = w; s.height = h; const k = s.getContext('2d'); k.imageSmoothingEnabled = false; draw(k); sprites.set(key, s); }
  return s;
}
export function blit(c, s, x, y, scale = 1, flip = false) {
  if (!s) return;
  if (flip) { c.save(); c.translate(Math.round(x) + s.width * scale, Math.round(y)); c.scale(-1, 1); c.drawImage(s, 0, 0, s.width * scale, s.height * scale); c.restore(); } else c.drawImage(s, Math.round(x), Math.round(y), s.width * scale, s.height * scale);
}
// sprite ur textrader: varje tecken är en färg i map ('.' = genomskinligt)
export function rows(k, list, map, ox = 0, oy = 0) {
  list.forEach((r, y) => { for (let x = 0; x < r.length; x++) { const col = map[r[x]]; if (col) { k.fillStyle = col; k.fillRect(ox + x, oy + y, 1, 1); } } });
}

// ljussken i fyra platta ringar (ingen gradient och inget raster): cachas per radie och färg
const glows = new Map();
const BAND = [[0.3, 1], [0.55, 0.62], [0.78, 0.36], [1, 0.16]];
export function glow(c, x, y, r, color = '#d9e3c9', strength = 1) {
  r = Math.max(2, Math.round(r));
  const key = r + color;
  let g = glows.get(key);
  if (!g) {
    g = document.createElement('canvas'); g.width = g.height = r * 2;
    const k = g.getContext('2d'); k.fillStyle = color;
    for (let py = 0; py < r * 2; py++) for (let px = 0; px < r * 2; px++) {
      const d = Math.hypot(px - r + 0.5, py - r + 0.5) / r; if (d >= 1) continue;
      k.globalAlpha = BAND.find(([m]) => d < m)[1]; k.fillRect(px, py, 1, 1);
    }
    glows.set(key, g);
  }
  c.save(); c.globalAlpha *= Math.min(1, 0.2 * strength); c.globalCompositeOperation = 'lighter';
  c.drawImage(g, Math.round(x - r), Math.round(y - r)); c.restore();
}
// ljuskägla nedåt (lysröret): tre platta trapetser i varandra
const cones = new Map();
export function cone(c, x, y, wTop, wBot, h, color, alpha = 0.18) {
  const key = [wTop, wBot, h, color].join();
  let g = cones.get(key);
  if (!g) {
    g = document.createElement('canvas'); g.width = Math.max(wTop, wBot); g.height = h;
    const k = g.getContext('2d'); k.fillStyle = color; k.globalAlpha = 0.34;
    for (const s of [1, 0.74, 0.46]) for (let py = 0; py < h; py++) { const w = Math.round((wTop + (wBot - wTop) * py / h) * s / 2) * 2; k.fillRect((g.width - w) / 2, py, w, 1); }
    cones.set(key, g);
  }
  c.save(); c.globalAlpha = alpha; c.globalCompositeOperation = 'lighter';
  c.drawImage(g, Math.round(x - g.width / 2), Math.round(y)); c.restore();
}

// drivande dimma: låga molnbankar i tre platta toner som glider åt var sitt håll
let fogTex = null;
function makeFog() {
  const w = 256, h = 48, g = document.createElement('canvas'); g.width = w; g.height = h;
  const k = g.getContext('2d'); k.fillStyle = '#cfdccb';
  const blobs = [];
  for (let i = 0; i < 15; i++) { const hh = hashStr('dimma' + i), by = 12 + (hh >> 8) % (h - 22); blobs.push([hh % w, by, 20 + (hh >> 14) % 34, 4 + (hh >> 20) % 6]); }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let v = 0;
    for (const [bx, by, rx, ry] of blobs) { let dx = Math.abs(x - bx); dx = Math.min(dx, w - dx); const d = (dx / rx) ** 2 + ((y - by) / (y < by ? ry : ry * 0.55)) ** 2; if (d < 1) v = Math.max(v, 1 - d); }
    if (v > 0) { k.globalAlpha = v > 0.55 ? 0.85 : v > 0.24 ? 0.55 : 0.28; k.fillRect(x, y, 1, 1); }
  }
  return g;
}
export function fog(c, x, y, w, h, t, alpha = 0.22) {
  if (!fogTex) fogTex = makeFog();
  c.save(); c.beginPath(); c.rect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); c.clip();
  c.globalAlpha = alpha;
  for (const [fy, sp, off] of [[0.1, 4, 0], [0.5, -6, 97], [0.85, 2.5, 180]]) {
    const ox = ((t * sp + off) % 256 + 256) % 256, yy = Math.round(y + h * fy - 24);
    for (let xx = Math.round(x) - ox; xx < x + w; xx += 256) c.drawImage(fogTex, Math.round(xx), yy);
  }
  c.restore();
}
// regn på en ruta (fönstret)
export function rain(c, x, y, w, h, t, col = PAL.sage2) {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = col; c.globalAlpha = 0.5;
  for (let i = 0; i < 26; i++) {
    const hh = hashStr('regn' + i), sp = 90 + (hh % 60), px = x + (hh >> 5) % w, py = y + ((t * sp + (hh >> 9) % 200) % (h + 10)) - 6;
    c.fillRect(Math.round(px - (py - y) * 0.15), Math.round(py), 1, 3);
  }
  c.restore();
}

// CRT-känslan över hela skärmen: svaga linjer + brus som byter bild
let scan = null; const noise = [];
export function crt(c, t, strength = 1) {
  if (!scan || scan.width !== V.W || scan.height !== V.H) {
    scan = document.createElement('canvas'); scan.width = V.W; scan.height = V.H;
    const k = scan.getContext('2d'); k.fillStyle = '#04100c';
    for (let y = 0; y < V.H; y += 2) k.fillRect(0, y, V.W, 1);
    noise.length = 0;
    for (let f = 0; f < 4; f++) {
      const n = document.createElement('canvas'); n.width = 128; n.height = 128;
      const nk = n.getContext('2d');
      for (let i = 0; i < 260; i++) { const h = hashStr('brus' + f + '-' + i); nk.fillStyle = h & 1 ? '#fff' : '#000'; nk.fillRect(h % 128, (h >> 8) % 128, 1, 1); }
      noise.push(n);
    }
  }
  c.save();
  c.globalAlpha = 0.055 * strength; c.drawImage(scan, 0, 0);
  c.globalAlpha = 0.035 * strength;
  const n = noise[((Math.floor(t * 12) % 4) + 4) % 4];
  for (let y = 0; y < V.H; y += 128) for (let x = 0; x < V.W; x += 128) c.drawImage(n, x, y);
  c.restore();
}

// ---------- ramar ----------
// 'paper' (gästbok/dokument), 'metal' (receptionens emaljerade plåt), 'crt' (skärmen), 'red' (varning), 'brass'
const RAM = {
  paper: { fill: '#dfe5cb', edge: '#2a2a20', hi: '#f7f6e2', lo: '#b4bf9f', lo2: '#93a083' },
  metal: { fill: '#22302c', edge: '#0b1011', hi: '#4c6259', lo: '#172220', lo2: '#101817' },
  crt: { fill: '#1e3327', edge: '#0a1210', hi: '#3a5a44', lo: '#13231b', lo2: '#0e1a14' },
  red: { fill: '#6b2022', edge: '#1a0b0c', hi: '#b8453f', lo: '#4a1416', lo2: '#380e10' },
  brass: { fill: '#b69a48', edge: '#231a0c', hi: '#f0dc92', lo: '#8a7030', lo2: '#6a5322' },
};
const ramC = new Map();
export function panel(c, x, y, w, h, kind = 'metal') {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  if (w < 4 || h < 4) return;
  const key = kind + w + 'x' + h; let s = ramC.get(key);
  if (!s) {
    s = document.createElement('canvas'); s.width = w; s.height = h; const k = s.getContext('2d'), K = RAM[kind], R = (a, b, ww, hh, col) => { k.fillStyle = col; k.fillRect(a, b, ww, hh); };
    R(2, 0, w - 4, h, K.edge); R(1, 1, w - 2, h - 2, K.edge); R(0, 2, w, h - 4, K.edge);
    R(2, 1, w - 4, h - 2, K.fill); R(1, 2, w - 2, h - 4, K.fill);
    if (kind === 'brass' || kind === 'red') { R(2, 2, w - 4, Math.max(2, Math.floor(h * 0.3)), mix(K.fill, K.hi, 0.28)); R(2, h - Math.max(3, Math.floor(h * 0.22)), w - 4, Math.max(2, Math.floor(h * 0.22)) - 1, mix(K.fill, K.lo, 0.5)); }
    if (kind === 'metal') { R(2, 2, w - 4, Math.min(12, h >> 2), mix(K.fill, K.hi, 0.16)); if (h > 60) R(2, h - 14, w - 4, 12, mix(K.fill, K.lo, 0.6)); }
    if (kind === 'crt') { R(3, 3, w - 6, h - 6, mix(K.fill, K.hi, 0.16)); R(4, 5, w - 8, h - 9, K.fill); for (let yy = 6; yy < h - 4; yy += 3) R(4, yy, w - 8, 1, mix(K.fill, K.lo, 0.4)); if (w > 30 && h > 20) { R(6, 5, Math.min(18, w >> 2), 1, K.hi); R(5, 6, 1, Math.min(8, h >> 2), K.hi); } }
    R(2, 1, w - 4, 1, K.hi); R(1, 2, 1, h - 4, K.hi); R(2, h - 2, w - 4, 1, K.lo2); R(w - 2, 2, 1, h - 4, K.lo2);
    R(3, h - 3, w - 5, 1, K.lo); R(w - 3, 3, 1, h - 5, K.lo);
    if (kind === 'paper' && h > 50 && w > 60) { R(4, 4, w - 8, 1, '#c6cfb2'); R(4, h - 5, w - 8, 1, '#c6cfb2'); R(4, 4, 1, h - 8, '#c6cfb2'); R(w - 5, 4, 1, h - 8, '#c6cfb2'); for (const [a, b] of [[3, 3], [w - 5, 3], [3, h - 5], [w - 5, h - 5]]) R(a, b, 2, 2, '#a9b593'); }   // tryckt ram, som en blankett
    if ((kind === 'metal' || kind === 'brass' || kind === 'red') && w > 24 && h > 18) for (const [a, b] of [[3, 3], [w - 5, 3], [3, h - 5], [w - 5, h - 5]]) { const n = kind === 'metal' ? ['#c8a85a', '#6e5626'] : [K.hi, K.lo2]; R(a, b, 2, 2, n[1]); R(a, b, 1, 1, n[0]); }
    ramC.set(key, s); if (ramC.size > 400) ramC.clear();
  }
  rect(c, x + 2, y + h, w - 3, 2, 'rgba(4,8,8,0.42)');
  c.drawImage(s, x, y);
}

// ---------- ikoner 16×16 (js/ikoner.js) ----------
const icCache = new Map();
export function icon(c, name, x, y, col = PAL.pale, fill = null) {
  const matt = col === PAL.sage || col === PAL.sage2, key = name + col + fill;
  let s = icCache.get(key);
  if (!s) { if (!finns(name)) return; s = sprite('ic:' + key, 16, 16, (k) => ritaIkon(k, name, col, fill, matt)); icCache.set(key, s); }
  c.drawImage(s, Math.round(x), Math.round(y));
}
export const hasIcon = finns;
export { text };
