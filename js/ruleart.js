// m12: bilden på regelkortet – rätt och fel bredvid varandra. Samma gäst två gånger (samma frö = samma utseende),
// en gång som människa och en gång när hen bryter mot regeln, och bara det regeln handlar om visas.
// Regler som bara syns i rörelse eller hörs (blinkar, andas, ekar, ringer, kameran, spegeln, rum 6) har ingen bild.
import { PAL, rect, glow } from './gfx.js';
import { text, textW } from './font.js';
import { L } from './i18n.js';
import { YEAR } from './data.js';
import { makeGuest, guestSprite, guestSmall, faceSprite, photoSprite, handSprite, silhouette, signature, headTop, rng, seedOf, MARK } from './guests.js';
import { marke, drawStamp } from './scen.js';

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
const crop = (c, img, sx, sy, sw, sh, dx, dy) => c.drawImage(img, sx, sy, sw, sh, dx, dy, sw, sh);

// en ruta: gästen g (ok = människa) i x,y,w×h
function cell(c, k, g, ok, x, y, w, h) {
  const cx = x + Math.floor(w / 2);
  if (HAND.includes(k)) {
    rect(c, x + 1, y + 25, w - 2, h - 26, '#573b29'); rect(c, x + 1, y + 24, w - 2, 1, '#fbeeb2'); rect(c, x + 1, y + 25, w - 2, 2, '#a88a3e'); rect(c, x + 1, y + 36, w - 2, 1, '#3e2a1d');
    if (k === 'drip' && !ok) { rect(c, cx - 26, y + 36, 52, 5, '#2c5a5c'); rect(c, cx - 28, y + 37, 56, 3, '#2c5a5c'); rect(c, cx - 22, y + 37, 36, 1, '#8fd0c4'); }
    c.drawImage(handSprite(g, 1.5), cx - 27, y + 6);
    if (k === 'drip' && !ok) for (const [dx, dy] of [[-15, 33], [-1, 36], [12, 34]]) { rect(c, cx + dx, y + dy, 1, 2, '#8fd0c4'); rect(c, cx + dx, y + dy + 2, 2, 2, '#d4fff4'); }
  } else if (FACE.includes(k)) {
    if (k === 'photo') { const top = Math.max(0, headTop(g) * 2 - 2); crop(c, guestSprite(g, {}), 24, top, 32, 40, cx - 34, y + 3); rect(c, cx + 2, y + 5, 32, 36, '#a9b593'); rect(c, cx + 3, y + 6, 30, 34, '#2a2a20'); c.drawImage(photoSprite(g), cx + 4, y + 7); }
    else if (k === 'weed') { const top = Math.max(0, headTop(g) * 2 - 2); crop(c, guestSprite(g, {}), 14, top, 52, 42, cx - 26, y + 1); }
    else {
      // närbild av ansiktet: ögonen och munnen (ögon som lyser syns mot mörker)
      if (k === 'glow') { rect(c, x + 1, y + 1, w - 2, h - 2, '#141c1c'); c.globalAlpha = 0.5; }
      crop(c, faceSprite(g, { talk: k === 'teeth' }), 0, 5, 42, 43, cx - 21, y + 1); c.globalAlpha = 1;
      if (k === 'glow' && !ok) for (const ex of [4, 14]) { const ax = cx - 21 + 3 + Math.round(ex * 1.5), ay = y + 1 + 6 + 15 - 5; glow(c, ax + 4, ay + 2, 10, '#dff58a', 2); rect(c, ax, ay, 9, 4, '#dff58a'); rect(c, ax + 3, ay, 3, 2, '#ffffff'); }
    }
  } else if (BODY.includes(k)) {
    c.save(); c.beginPath(); c.rect(x + 1, y + 1, w - 2, h - 2); c.clip();
    if (k === 'height') {
      // halva storleken: huvudet mot mässingsmärket
      const gx = cx - 16, gy = y + 3; rect(c, gx - 8, y + 1, 5, h - 2, '#8c6e2e'); rect(c, gx - 8, y + 1, 1, h - 2, '#e0c668'); for (let yy = y + 5; yy < y + h; yy += 5) rect(c, gx - 3, yy, 3, 1, '#8c6e2e');
      c.drawImage(guestSmall(g), gx, gy); c.drawImage(marke(), gx - 10, gy + MARK - 2);
    } else {
      const top = Math.max(0, headTop(g) - 2);
      rect(c, x + 1, y + 1, w - 2, h - 2, '#b8b088'); rect(c, x + 6, y + 1, w - 12, h - 2, '#ded6a8');
      c.globalAlpha = 0.72;
      if (g.shadow >= 1) crop(c, silhouette(g, '#1a1c1a', true), 0, top, 40, 44, cx - 9, y + 2);
      if (g.shadow >= 2) crop(c, silhouette(g, '#1a1c1a', true), 0, top, 40, 44, cx - 33, y + 1);
      c.globalAlpha = 1;
      crop(c, guestSmall(g), 0, top, 40, 44, cx - 21, y + 5);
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
      rect(c, cx - 16, y + 4, 32, 36, '#a9b593'); rect(c, cx - 15, y + 5, 30, 34, '#2a2a20'); c.drawImage(photoSprite(g), cx - 14, y + 6);
      if (ok) drawStamp(c, cx + 6, y + 25);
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
    rect(c, bx + 1, y - 1, cw - 2, h + 2, ok ? '#3f6e48' : '#96302c'); rect(c, bx - 1, y + 1, cw + 2, h - 2, ok ? '#3f6e48' : '#96302c'); rect(c, bx, y, cw, h, '#1f1a14'); rect(c, bx + 1, y + 1, cw - 2, h - 2, ok ? '#e4ead2' : '#f0dece');
    c.save(); c.beginPath(); c.rect(bx + 1, y + 1, cw - 2, h - 2); c.clip();
    cell(c, k, g, ok, bx, y, cw, h);
    c.restore();
    rect(c, bx + cw - 14, y + 1, 13, 13, '#1f1a14'); rect(c, bx + cw - 13, y + 2, 11, 11, ok ? '#4f8a58' : '#b8342e'); rect(c, bx + cw - 13, y + 2, 11, 1, ok ? '#a8d29c' : '#ee9076'); text(c, ok ? '✓' : '✗', bx + cw - 8, y + 3, { align: 'c', color: PAL.white });
  });
  return ART_H;
}
