// Gränssnittets grund: tryck, rullning och knappar. Allt ritas om varje bildruta; varje knapp anmäler sin yta
// med hit(), och ett tryck går till den yta som anmäldes sist (överst). block() spärrar allt under en ruta.
import { V, PAL, rect, panel, icon } from './gfx.js';
import { text, textW } from './font.js';
import { play } from './sound.js';

const P = { x: -1, y: -1, down: false, sx: 0, sy: 0, moved: false, tap: null, scrollId: null, t0: 0 };
let hits = [], barrier = 0;
const scrolls = new Map();

export function initInput(cv) {
  const pos = (e) => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * (V.W / r.width), y: (e.clientY - r.top) * (V.H / r.height) }; };
  cv.addEventListener('pointerdown', (e) => { const p = pos(e); Object.assign(P, { x: p.x, y: p.y, sx: p.x, sy: p.y, down: true, moved: false, scrollId: null, t0: performance.now() });
    for (const [id, s] of scrolls) if (s.live && p.x >= s.x && p.x < s.x + s.w && p.y >= s.y && p.y < s.y + s.h) { P.scrollId = id; s.v = 0; }
    try { cv.setPointerCapture(e.pointerId); } catch { /* ok */ } e.preventDefault(); });
  cv.addEventListener('pointermove', (e) => { if (!P.down) return; const p = pos(e), dy = p.y - P.y; P.x = p.x; P.y = p.y;
    if (Math.abs(p.x - P.sx) + Math.abs(p.y - P.sy) > 5) P.moved = true;
    const s = P.scrollId && scrolls.get(P.scrollId);
    if (s && P.moved) { s.off -= dy; s.v = -dy; } });
  const up = () => { if (!P.down) return; P.down = false; if (!P.moved) P.tap = { x: P.x, y: P.y }; };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', () => { P.down = false; });
}
export const pointer = P;
export function begin() { hits = []; barrier = 0; for (const s of scrolls.values()) s.live = false; }
// anmäl en tryckyta. → true om fingret hålls nere på den just nu (för nedtryckt utseende)
export function hit(x, y, w, h, fn, o = {}) {
  hits.push({ x, y, w, h, fn, clip: clipStack[clipStack.length - 1] || null, quiet: o.quiet });
  return P.down && !P.moved && inside(P.x, P.y, x, y, w, h);
}
const inside = (px, py, x, y, w, h) => px >= x && px < x + w && py >= y && py < y + h;
export function block() { barrier = hits.length; }
export function end() {
  const tp = P.tap; P.tap = null;
  if (window.__prov && window.__hm) window.__hm.hits = hits.slice(barrier).map((h) => ({ x: h.x, y: h.y, w: h.w, h: h.h }));
  if (!tp) return;
  for (let i = hits.length - 1; i >= barrier; i--) {
    const h = hits[i];
    if (!inside(tp.x, tp.y, h.x, h.y, h.w, h.h)) continue;
    if (h.clip && !inside(tp.x, tp.y, h.clip.x, h.clip.y, h.clip.w, h.clip.h)) continue;
    if (!h.quiet) play('klick');
    h.fn?.(tp);
    return;
  }
}
// rullyta: → förskjutning i y. Anropa endScroll() efteråt.
const clipStack = [];
export function scroll(c, id, x, y, w, h, contentH) {
  let s = scrolls.get(id);
  if (!s) { s = { off: 0, v: 0 }; scrolls.set(id, s); }
  Object.assign(s, { x, y, w, h, live: true });
  const max = Math.max(0, contentH - h);
  if (!(P.down && P.scrollId === id)) { s.off += s.v; s.v *= 0.92; if (Math.abs(s.v) < 0.1) s.v = 0; }
  s.off = Math.max(0, Math.min(max, s.off));
  c.save(); c.beginPath(); c.rect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); c.clip();
  clipStack.push({ x, y, w, h });
  if (max > 0) { const bh = Math.max(8, Math.round(h * h / contentH)); rect(c, x + w - 2, y + Math.round((h - bh) * s.off / max), 2, bh, 'rgba(143,181,138,0.6)'); }
  return Math.round(s.off);
}
export function endScroll(c) { clipStack.pop(); c.restore(); }
export function resetScroll(id) { scrolls.delete(id); }
export function scrollTo(id, off) { const s = scrolls.get(id) || { off: 0, v: 0 }; s.off = off; scrolls.set(id, s); }

// knapp i motellets stil: mässingsbricka (brass), skärmgrön (crt), röd (red), mörk plåt (dark) eller papper (paper).
// o: { kind, icon, disabled, small, dot }
const KINDS = {
  brass: { hi: '#fbeeb2', top: '#dcc264', mid: '#c8aa4e', low: '#7c6226', edge: '#20180b', ink: '#1c150a', ic: '#1c150a' },
  crt: { hi: '#a8d29c', top: '#5f9464', mid: '#4a7a52', low: '#264430', edge: '#0c1611', ink: '#effae2', ic: '#e4f6d6' },
  red: { hi: '#ee9076', top: '#bc4038', mid: '#a23030', low: '#5a1819', edge: '#1a0a0a', ink: '#fdf6e4', ic: '#fdf6e4' },
  dark: { hi: '#5c7468', top: '#33463f', mid: '#2a3a35', low: '#141d1b', edge: '#090e0e', ink: '#e0e8d0', ic: '#e0e8d0' },
  paper: { hi: '#ffffee', top: '#edf0da', mid: '#dfe5cb', low: '#9aa688', edge: '#2a2a20', ink: '#1a1c16', ic: '#1a1c16' },
};
// själva brickan: rundade hörn, ljus överkant, mörk läpp nedtill (försvinner när den trycks ner)
function bricka(c, x, y, w, h, K, down) {
  const dy = down ? 2 : 0;
  rect(c, x + 2, y + h, w - 3, 1, 'rgba(4,8,8,0.5)');
  rect(c, x + 1, y + dy, w - 2, h - dy, K.edge); rect(c, x, y + 1 + dy, w, h - 2 - dy, K.edge);
  rect(c, x + 1, y + 1 + dy, w - 2, h - 2 - dy, K.low);
  rect(c, x + 1, y + 1 + dy, w - 2, h - 5, K.mid); rect(c, x + 1, y + 1 + dy, w - 2, Math.floor((h - 5) * 0.45), K.top);
  rect(c, x + 2, y + 1 + dy, w - 4, 1, K.hi); rect(c, x + 1, y + 2 + dy, 1, h - 7, K.hi);
}
export function button(c, x, y, w, h, label, fn, o = {}) {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  const K = KINDS[o.disabled ? 'dark' : o.kind || 'brass'];
  const down = hit(x, y, w, h, o.disabled ? o.onDisabled || null : fn, { quiet: o.quiet || (o.disabled && !o.onDisabled) }) && !o.disabled;
  const dy = down ? 1 : -1;
  bricka(c, x, y, w, h, K, down);
  // nitar i hörnen, som en nyckelbricka
  if (h >= 20 && w >= 60) for (const nx of [x + 4, x + w - 6]) { rect(c, nx, y + Math.floor(h / 2) + dy, 2, 2, K.low); rect(c, nx, y + Math.floor(h / 2) + dy, 1, 1, K.hi); }
  const tw = textW(label) + (o.icon ? 17 : 0), tx = x + Math.round((w - tw) / 2), ty = y + Math.round((h - 8) / 2) + dy;
  if (globalThis.__ovf && tw > w - 4) globalThis.__ovf.add(`knapp ${w}px: «${label}» ${tw}px`); // provspelet: texten får inte gå utanför knappen
  if (o.icon) icon(c, o.icon, tx - 1, y + Math.round((h - 16) / 2) + dy, o.disabled ? PAL.sage : K.ic, K.mid);
  text(c, label, tx + (o.icon ? 17 : 0), ty, { color: o.disabled ? PAL.sage : K.ink });
  if (o.dot) dot(c, x + w - 5, y - 1);
}
export function dot(c, x, y) { rect(c, x + 1, y - 1, 5, 8, '#1a0a0a'); rect(c, x, y, 7, 6, '#1a0a0a'); rect(c, x + 1, y, 5, 6, '#c23a32'); rect(c, x + 1, y + 4, 5, 2, '#8c2422'); rect(c, x + 2, y + 1, 2, 2, '#ffb49a'); }
// fyrkantig ikonknapp (en liten plåtbricka) 22×22
export function iconButton(c, x, y, name, fn, o = {}) {
  x = Math.round(x); y = Math.round(y);
  const s = o.size || 22, pd = o.pad ?? 3, down = hit(x - pd, y - pd, s + pd * 2, s + pd * 2, fn), dy = down ? 1 : 0;
  bricka(c, x, y, s, s, KINDS[o.on ? 'crt' : 'dark'], down);
  icon(c, name, x + ((s - 16) >> 1), y + Math.floor((s - 17) / 2) - 1 + dy, o.col || (o.on ? PAL.crt0 : PAL.pale), o.on ? PAL.crt2 : PAL.d3);
  if (o.dot) dot(c, x + s - 5, y - 2);
  if (o.badge != null) { const tw = textW(String(o.badge)); rect(c, x + s - tw - 3, y + s - 9, tw + 3, 9, PAL.ink); text(c, String(o.badge), x + s - tw - 1, y + s - 8, { color: PAL.brass }); }
}
// emaljskylten: rubrikerna på rutorna och lapparna. 'red' eller 'crt'
export function skylt(c, x, y, w, kind = 'red') {
  const [e, m, hi, lo, r] = kind === 'red' ? ['#1a0a0a', '#a8322f', '#e27a62', '#6a1c1d', '#f0e2c0'] : ['#0c1611', '#44724c', '#8fc08a', '#264430', '#d8ecc8'];
  rect(c, x + 2, y + 16, w - 3, 1, 'rgba(4,8,8,0.45)');
  rect(c, x + 1, y, w - 2, 16, e); rect(c, x, y + 1, w, 14, e); rect(c, x + 1, y + 1, w - 2, 14, m); rect(c, x + 2, y + 1, w - 4, 1, hi); rect(c, x + 1, y + 13, w - 2, 2, lo);
  for (const nx of [x + 3, x + w - 5]) { rect(c, nx, y + 7, 2, 2, lo); rect(c, nx, y + 7, 1, 1, r); }
}
// mörk slöja + ruta (gästbokspapper eller plåt). → { x, y, w, h } för innehållet
export function modal(c, w, h, title, onClose, kind = 'metal') {
  rect(c, 0, 0, V.W, V.H, 'rgba(8,12,12,0.74)');
  block();
  hit(0, 0, V.W, V.H, onClose || null, { quiet: true });
  w = Math.min(w, V.cw - 8); h = Math.min(h, V.H - V.top - V.bot - 26);   // 26: ✕ och rubriken hamnar under statusraden
  const x = Math.round((V.W - w) / 2), y = Math.round(V.top + (V.H - V.top - V.bot - h) / 2);
  hit(x, y, w, h, null, { quiet: true });
  panel(c, x, y, w, h, kind);
  if (title) {
    // rubriken som en emaljskylt med röd kant
    const tw = textW(title) + 18, tx = Math.round(V.W / 2 - tw / 2);
    if (globalThis.__ovf && tw > w - 30) globalThis.__ovf.add(`rubrik ${w}px: «${title}» ${tw}px`);
    skylt(c, tx, y - 7, tw, 'red');
    text(c, title, V.W / 2, y - 3, { align: 'c', color: PAL.white });
  }
  if (onClose) iconButton(c, x + w - 16, y - 8, 'close', onClose, { size: 18, pad: 5 });   // 28 = 47 pt att trycka på
  return { x: x + 7, y: y + 13, w: w - 14, h: h - 20 };
}
