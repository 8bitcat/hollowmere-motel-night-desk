// m12: bilden på regelkortet – rätt och fel bredvid varandra. Samma gäst två gånger (samma frö = samma utseende),
// en gång som människa och en gång när hen bryter mot regeln, och bara det regeln handlar om visas.
// Regler som bara syns i rörelse eller hörs (blinkar, andas, ekar, ringer, kameran, spegeln, rum 6) har ingen bild.
import { PAL, rect } from './gfx.js';
import { text, textW } from './font.js';
import { L } from './i18n.js';
import { YEAR } from './data.js';
import { makeGuest, guestSprite, photoSprite, handSprite, silhouette, signature, headTop, rng, seedOf, GW, MARK } from './guests.js';

const HAND = ['fingers', 'ring', 'frost', 'drip'], FACE = ['teeth', 'pupils', 'glow', 'weed', 'photo'], BODY = ['shadow', 'twoshadows', 'height'];
const PAPER = ['expiry', 'born', 'mirror', 'stamp', 'signature', 'booking'];
export const ART_H = 52;
export const hasArt = (k) => HAND.includes(k) || FACE.includes(k) || BODY.includes(k) || PAPER.includes(k);

const pairs = {};
function pair(k) {
  if (pairs[k]) return pairs[k];
  const rules = [k, 'ring'];
  const a = makeGuest(rng(seedOf('kort-' + k)), 22, rules, null, new Set(), 0);
  const b = makeGuest(rng(seedOf('kort-' + k)), 22, rules, k, new Set(), 0);
  b.seed = a.seed + 1;                     // egna bilder i bildförrådet
  b.name = a.name; b.bookName = a.bookName;
  if (k === 'fingers') b.fingers = 6;
  if (k === 'ring') { a.ring = 1; b.ring = 2; } else { a.ring = 0; b.ring = 0; }
  if (k === 'booking') b.booked = false;
  return (pairs[k] = [a, b]);
}
const crop = (c, img, sx, sy, sw, sh, dx, dy, s) => c.drawImage(img, sx, sy, sw, sh, dx, dy, sw * s, sh * s);

// en ruta: gästen g (ok = människa) i x,y,w×h
function cell(c, k, g, ok, x, y, w, h) {
  const cx = x + Math.floor(w / 2);
  if (HAND.includes(k)) {
    crop(c, handSprite(g), 0, 0, 16, 9, cx - 24, y + 10, 3);
    if (k === 'drip' && !ok) { rect(c, cx - 18, y + h - 6, 34, 2, PAL.lake); for (const dx of [-12, 0, 10]) rect(c, cx + dx, y + 40, 1, 3, PAL.lake2); }
  } else if (FACE.includes(k)) {
    const top = Math.max(0, headTop(g) - 1), img = guestSprite(g, { talk: k === 'teeth' });
    if (k === 'photo') { crop(c, img, 12, top, 16, 20, cx - 34, y + 4, 2); rect(c, cx + 3, y + 5, 30, 34, PAL.ink); crop(c, photoSprite(g), 0, 0, 14, 16, cx + 4, y + 6, 2); }
    else if (k === 'weed') crop(c, img, 10, top + 6, 20, 22, cx - 20, y + 2, 2);
    else {
      // närbild av ansiktet: ögonen och munnen (ögon som lyser syns mot mörker)
      const fy = 8 + g.look.hy;
      if (k === 'glow') rect(c, x + 1, y + 1, w - 2, h - 2, '#141c1c');
      if (k === 'glow') c.globalAlpha = 0.55;
      crop(c, img, 13, fy, 14, 14, cx - 21, y + 1, 3);
      c.globalAlpha = 1;
      if (k === 'glow' && !ok) { const ey = y + 1 + 5 * 3; rect(c, cx - 21 + 3 * 3, ey, 6, 3, '#dff58a'); rect(c, cx - 21 + 8 * 3, ey, 6, 3, '#dff58a'); }
    }
  } else if (BODY.includes(k)) {
    const top = Math.max(0, headTop(g) - 2), img = guestSprite(g, {});
    c.save(); c.beginPath(); c.rect(x + 1, y + 1, w - 2, h - 2); c.clip();
    if (k === 'height') {
      // hela gästen i halv storlek mot mässingsmärket
      const gx = cx - 10, gy = y + 4;
      rect(c, gx - 6, gy, 2, h - 8, PAL.brass3); rect(c, gx - 8, gy + Math.round(MARK / 2), 26, 1, PAL.brass);
      c.drawImage(img, 0, 0, GW, 78, gx, gy, GW / 2, 39);
    } else {
      c.globalAlpha = 0.6;
      if (g.shadow >= 1) crop(c, silhouette(g, PAL.ink), 4, top, 32, 44, cx - 10, y + 2, 1);
      if (g.shadow >= 2) crop(c, silhouette(g, PAL.ink), 4, top, 32, 44, cx - 26, y + 1, 1);
      c.globalAlpha = 1;
      crop(c, img, 4, top, 32, 44, cx - 18, y + 4, 1);
    }
    c.restore();
  } else {
    // papperen: bara raden som regeln gäller
    const mid = y + Math.floor(h / 2) - 9;
    const lab = (s) => text(c, s, cx, mid, { align: 'c', color: PAL.moss });
    if (k === 'expiry') { lab(L(['VALID TO', 'GILTIGT TILL'])); text(c, String(ok ? YEAR + 2 : YEAR - 4), cx, mid + 11, { align: 'c', color: PAL.ink }); text(c, L(['Year {0}', 'År {0}'], YEAR), cx, mid + 22, { align: 'c', color: PAL.sage }); }
    else if (k === 'born') { lab(L(['BORN', 'FÖDD'])); text(c, String(ok ? 1934 : 1871), cx, mid + 11, { align: 'c', color: PAL.ink }); }
    else if (k === 'mirror') { lab(L(['NAME', 'NAMN'])); const s = g.name; if (ok) text(c, s, cx, mid + 11, { align: 'c', color: PAL.ink }); else { const tw = textW(s); c.save(); c.translate(cx * 2, 0); c.scale(-1, 1); text(c, s, cx - tw / 2, mid + 11, { color: PAL.ink }); c.restore(); } }
    else if (k === 'stamp') {
      rect(c, cx - 15, y + 5, 30, 34, PAL.ink); crop(c, photoSprite(g), 0, 0, 14, 16, cx - 14, y + 6, 2);
      if (ok) { c.save(); c.globalAlpha = 0.9; c.fillStyle = '#c0392b'; for (let a2 = 0; a2 < 40; a2++) { const v = (a2 / 40) * Math.PI * 2; for (const rr of [6, 5]) c.fillRect(Math.round(cx + 10 + Math.cos(v) * rr), Math.round(y + 34 + Math.sin(v) * rr), 1, 1); } c.fillRect(cx + 8, y + 32, 5, 5); c.restore(); }
    } else if (k === 'signature') {
      text(c, L(['ID', 'LEG']), x + 5, y + 8, { color: PAL.moss }); signature(c, g.sig, x + 22, y + 6, Math.min(50, w - 28), 9, PAL.ink);
      text(c, L(['BOOKINGS', 'BOKNING']).slice(0, 3), x + 5, y + 26, { color: PAL.moss }); signature(c, g.bookSig, x + 22, y + 24, Math.min(50, w - 28), 9, PAL.ink);
    } else if (k === 'booking') {
      text(c, L(['BOOKINGS', 'BOKNING']), cx, y + 5, { align: 'c', color: PAL.red });
      const rows = ok ? ['Ada Lind', g.bookName, 'Ivo Berg'] : ['Ada Lind', 'Ivo Berg', 'Mia Holt'];
      rows.forEach((nm, i) => text(c, nm, cx, y + 14 + i * 9, { align: 'c', color: nm === g.bookName ? PAL.ink : PAL.moss }));
    }
  }
}
// ritar paret; → höjden som användes (0 om regeln saknar bild)
export function ruleArt(c, k, x, y, w) {
  if (!hasArt(k)) return 0;
  const [a, b] = pair(k), cw = Math.floor((w - 6) / 2), h = ART_H - 8;
  [[a, true, x], [b, false, x + cw + 6]].forEach(([g, ok, bx]) => {
    rect(c, bx, y, cw, h, PAL.ink); rect(c, bx + 1, y + 1, cw - 2, h - 2, ok ? '#d9e3c9' : '#ead7c8');
    c.save(); c.beginPath(); c.rect(bx + 1, y + 1, cw - 2, h - 2); c.clip();
    cell(c, k, g, ok, bx, y, cw, h);
    c.restore();
    rect(c, bx + cw - 13, y + 2, 11, 11, ok ? PAL.crt2 : PAL.red); text(c, ok ? '✓' : '✗', bx + cw - 8, y + 3, { align: 'c', color: PAL.white });
  });
  return ART_H;
}
