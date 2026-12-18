// a7: varje varelse avslöjas på sitt eget sätt (1,4 s). Efter avslöjandet är gästen borta – den ritas inte igen när hen går.
// revealGuest ritar gästen i scenen (inom klippet ovanför disken), revealDesk ritar det som händer på disken (handen, pölen).
import { PAL, rect, blit, glow } from './gfx.js';
import { silhouette, photoSprite, GW, GH } from './guests.js';
import { G } from './app.js';

const ease = (f) => 1 - (1 - f) * (1 - f);
const out = (f, f0) => (f < f0 ? 1 : Math.max(0, 1 - (f - f0) / (1 - f0)));
const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// gästens bild inom en ruta (för att trycka ihop, sträcka eller vika den)
function fit(c, s, x, y, w, h) { if (w > 0.5 && h > 0.5) c.drawImage(s, 0, 0, GW, GH, Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }

export function revealGuest(c, P, g, s, f, t) {
  const { gx, gy } = P, W = GW * 2, H = GH * 2;
  const ey = gy + (8 + g.look.hy) * 2 + 10, jit = Math.floor(t * 30) % 2 ? 1 : -1;
  const lake = (a, x = gx, y = gy) => { const o = c.globalAlpha; c.globalAlpha = o * a; blit(c, silhouette(g, PAL.lake), x, y, 2); c.globalAlpha = o; };
  const base = (a = 1) => { const o = c.globalAlpha; c.globalAlpha = o * a; blit(c, s, gx + jit, gy, 2); c.globalAlpha = o; lake(Math.min(1, f * 1.5) * 0.8 * a); };
  const A = c.globalAlpha;
  switch (g.rule) {
    case 'drip': {   // smälter ner till en pöl
      const h = H * (1 - ease(f)); fit(c, s, gx, gy + H - h, W, h);
      c.globalAlpha = A * Math.min(1, f * 1.6); fit(c, silhouette(g, PAL.lake), gx, gy + H - h, W, h); c.globalAlpha = A;
      for (let k = 0; k < 6; k++) { const ph = (t * 1.6 + k / 6) % 1; rect(c, gx + 12 + k * 11, gy + H - h + ph * h, 1, 3, PAL.lake2); }
      break;
    }
    case 'fingers': base(out(f, 0.6)); break;   // handen sträcks ut på disken (revealDesk)
    case 'shadow': {   // gästen går, skuggan stannar kvar på väggen och glider bort
      c.globalAlpha = A * 0.6 * out(f, 0.65); blit(c, silhouette(g, PAL.ink), gx + 12 + Math.max(0, f - 0.65) * 70, gy - 4, 2);
      c.globalAlpha = A; base(Math.max(0, 1 - f * 2.2)); break;
    }
    case 'twoshadows': {   // två skuggor går åt varsitt håll
      c.globalAlpha = A * 0.6 * out(f, 0.5); blit(c, silhouette(g, PAL.ink), gx + 12 + ease(f) * 40, gy - 4, 2); blit(c, silhouette(g, PAL.ink), gx - 14 - ease(f) * 40, gy - 6, 2);
      c.globalAlpha = A; base(Math.max(0, 1 - f * 2)); break;
    }
    case 'photo': {   // ansiktet byts mot fotot, fram och tillbaka
      base(out(f, 0.7));
      if (Math.floor(t * 10) % 2 && f < 0.8) { c.globalAlpha = A * out(f, 0.6); blit(c, photoSprite(g), gx + 26, ey - 26, 2); c.globalAlpha = A; }
      break;
    }
    case 'weed': {   // sjögräs växer ner över gästen
      base(out(f, 0.75)); c.globalAlpha = A * out(f, 0.75);
      for (let k = 0; k < 9; k++) { const x = gx + 18 + k * 5, len = ease(Math.min(1, f * 1.4)) * (60 + rnd(k) * 70); rect(c, x, ey - 22, 2, len, k % 2 ? '#3f7a3a' : '#2f5e30'); rect(c, x + (k % 2 ? 1 : -1), ey - 22 + len - 4, 2, 4, '#5a9a4a'); }
      break;
    }
    case 'teeth': {   // munnen öppnas, för många tänder
      base(out(f, 0.75)); c.globalAlpha = A * out(f, 0.75);
      const mh = 2 + Math.round(ease(Math.min(1, f * 1.5)) * 14), mx = gx + 31, my = ey + 9;
      rect(c, mx - 1, my - 1, 20, mh + 2, PAL.ink); rect(c, mx, my, 18, mh, '#3a1010');
      for (let k = 0; k < 6; k++) { rect(c, mx + 1 + k * 3, my, 2, 3, PAL.white); rect(c, mx + 1 + k * 3, my + mh - 3, 2, 3, PAL.white); }
      break;
    }
    case 'pupils': {   // ögonen blir mjölkvita och lyser
      base(out(f, 0.7)); c.globalAlpha = A * out(f, 0.7);
      for (const x of [gx + 34, gx + 42]) { rect(c, x - 1, ey - 1, 6, 4, PAL.white); glow(c, x + 2, ey + 1, 6 + f * 10, PAL.white, 1.2); }
      break;
    }
    case 'glow': {   // mörkret faller och ögonen lyser grönt
      base(out(f, 0.75)); c.globalAlpha = A * Math.min(0.85, f * 2) * out(f, 0.8); rect(c, P.cx, P.sy, P.cw, P.deskY - P.sy, 'rgba(5,8,8,1)');
      c.globalAlpha = A * out(f, 0.8); for (const x of [gx + 34, gx + 42]) { rect(c, x, ey, 4, 2, '#dff58a'); glow(c, x + 2, ey, 8 + f * 12, '#dff58a', 1.4); }
      break;
    }
    case 'blink': {   // ögonen stirrar utan att blinka
      base(out(f, 0.7)); c.globalAlpha = A * out(f, 0.7);
      for (const x of [gx + 33, gx + 41]) { rect(c, x - 1, ey - 2, 8, 6, PAL.ink); rect(c, x, ey - 1, 6, 4, PAL.white); rect(c, x + 2, ey, 2, 2, PAL.ink); }
      break;
    }
    case 'height': {   // gästen sträcker sig förbi märket
      const h = H * (1 + 0.35 * ease(Math.min(1, f * 1.3))); c.globalAlpha = A * out(f, 0.7);
      fit(c, s, gx + jit, gy + H - h, W, h); c.globalAlpha = A * out(f, 0.7) * Math.min(1, f * 1.5) * 0.8; fit(c, silhouette(g, PAL.lake), gx, gy + H - h, W, h);
      break;
    }
    case 'breath': {   // kylan tar gästen: is växer och spricker
      base(out(f, 0.65)); c.globalAlpha = A * Math.min(1, f * 1.5) * out(f, 0.65) * 0.7; blit(c, silhouette(g, '#cfe6ee'), gx, gy, 2);
      c.globalAlpha = A;
      for (let k = 0; k < 18; k++) {
        const x = gx + 10 + rnd(k) * 60, y0 = gy + 20 + rnd(k + 40) * 110, fall = Math.max(0, f - 0.65) * 160 * (0.5 + rnd(k + 9));
        if (f > rnd(k + 20) * 0.6) rect(c, x, y0 + fall, 2, 2, k % 3 ? '#e8f4f8' : '#9fc4cc');
      }
      break;
    }
    case 'reflection': {   // gästen blir genomskinlig som glas
      c.globalAlpha = A * (0.25 + 0.25 * Math.abs(Math.sin(t * 9))) * out(f, 0.6); blit(c, s, gx, gy, 2);
      c.globalAlpha = A * out(f, 0.6) * 0.6; blit(c, silhouette(g, PAL.pale2), gx + jit, gy, 2);
      break;
    }
    case 'room6': {   // nyckel 6 glöder och gästen dras bakåt in i korridoren
      const k = 1 - 0.45 * ease(f), w = W * k, h = H * k; c.globalAlpha = A * out(f, 0.6);
      fit(c, s, gx + (W - w) / 2, gy + (H - h) * 0.35, w, h); fit(c, silhouette(g, PAL.red2), gx + (W - w) / 2, gy + (H - h) * 0.35, w, h * Math.min(1, f));
      c.globalAlpha = A; const kx = P.cx + P.cw - 54 + 6 + 10 + 1, ky = P.sy + 32 + 26 + 2; glow(c, kx + 1, ky + 6, 10 + Math.sin(t * 12) * 3, PAL.red0, 1.6);
      break;
    }
    case 'bell': {   // klockan ringer av sig själv och gästen löses upp i ljudvågor
      base(Math.max(0, 1 - f * 1.6)); c.globalAlpha = A * out(f, 0.5);
      for (let k = 0; k < 3; k++) { const r = ((f * 1.8 + k / 3) % 1) * 50, cxw = gx + W / 2, cyw = gy + 70; c.strokeStyle = PAL.brass0; c.lineWidth = 1; c.strokeRect(Math.round(cxw - r), Math.round(cyw - r * 1.4), Math.round(r * 2), Math.round(r * 2.8)); }
      break;
    }
    case 'echo': {   // gästen delas i ekon som glider isär
      for (const [d, a] of [[-1, 0.4], [1, 0.4], [-2, 0.2], [2, 0.2]]) { c.globalAlpha = A * a * out(f, 0.6); blit(c, silhouette(g, PAL.lake2), gx + d * ease(f) * 14, gy, 2); }
      c.globalAlpha = A; base(out(f, 0.5)); break;
    }
    case 'camera': {   // gästen försvinner i brus som på kameran
      c.globalAlpha = A * out(f, 0.6); blit(c, s, gx + jit * (1 + Math.round(f * 4)), gy, 2); c.globalAlpha = A * out(f, 0.85);
      for (let k = 0; k < 14; k++) { const y = gy + Math.floor(rnd(k + Math.floor(t * 20)) * H), w = 20 + rnd(k + 3) * 60; rect(c, gx + rnd(k + 7) * 30 - 10, y, w, 2, k % 2 ? PAL.crt0 : PAL.d3); }
      break;
    }
    case 'ring': {   // den gröna ringen sprider sjöns färg över gästen
      c.globalAlpha = A * out(f, 0.7); blit(c, s, gx + jit, gy, 2); c.globalAlpha = A * Math.min(1, f * 1.3) * out(f, 0.7); blit(c, silhouette(g, '#4f9a5a'), gx, gy, 2);
      break;
    }
    case 'frost': {   // frosten kryper upp från fingrarna
      c.globalAlpha = A * out(f, 0.7); blit(c, s, gx + jit, gy, 2);
      const fh = H * ease(Math.min(1, f * 1.4)); c.save(); c.beginPath(); c.rect(gx - 2, gy + H - fh, W + 4, fh); c.clip();
      blit(c, silhouette(g, '#d8eef4'), gx, gy, 2); c.restore();
      break;
    }
    case 'expiry': case 'born': {   // gästen åldras och faller sönder i damm
      c.globalAlpha = A * out(f, 0.5); blit(c, s, gx, gy, 2); c.globalAlpha = A * Math.min(1, f * 2) * out(f, 0.5) * 0.75; blit(c, silhouette(g, '#8a7a5a'), gx, gy, 2);
      c.globalAlpha = A;
      for (let k = 0; k < 40; k++) { if (f < 0.35) break; const x = gx + 8 + rnd(k) * 64, y = gy + 10 + rnd(k + 50) * 130 + (f - 0.35) * (60 + rnd(k + 3) * 90); rect(c, x, y, 2, 2, k % 2 ? '#a08a60' : '#6a5a40'); }
      break;
    }
    case 'signature': case 'mirror': {   // gästen blir bläck som virvlar bort
      c.globalAlpha = A * out(f, 0.45); blit(c, s, gx + jit, gy, 2); c.globalAlpha = A * Math.min(1, f * 2) * out(f, 0.6); blit(c, silhouette(g, PAL.ink), gx, gy, 2);
      c.globalAlpha = A * out(f, 0.85);
      for (let k = 0; k < 10; k++) { const a = k * 0.63 + f * 5, r = 10 + f * 70 * (0.5 + rnd(k)); const x = gx + W / 2 + Math.cos(a) * r, y = gy + 80 + Math.sin(a) * r * 0.8; rect(c, x, y, 5, 1, PAL.ink); rect(c, x + 2, y - 1, 3, 1, PAL.ink); }
      break;
    }
    case 'stamp': case 'booking': {   // gästen är bara papper och viks ihop
      const k = Math.max(0, Math.cos(ease(f) * Math.PI / 2)); c.globalAlpha = A * out(f, 0.85);
      fit(c, s, gx + (W - W * k) / 2, gy, W * k, H); c.globalAlpha = A * Math.min(1, f * 2) * out(f, 0.85) * 0.7; fit(c, silhouette(g, PAL.pale), gx + (W - W * k) / 2, gy, W * k, H);
      break;
    }
    default: base(out(f, 0.7));
  }
  c.globalAlpha = A;
  if (!['camera', 'glow', 'reflection'].includes(g.rule) && Math.floor(t * 12) % 3 === 0 && f < 0.7) rect(c, gx - 4, gy + 30 + Math.floor(rnd(Math.floor(t * 12)) * 90), W + 8, 2, PAL.lake2);
}

// på disken: handen, pölen och ringen under avslöjandet. Returnerar handens skala (2 = vanlig).
export function revealScale(g, f) { return g.rule === 'fingers' ? 2 + ease(Math.min(1, f * 1.4)) * 2 : 2; }
export function revealDesk(c, P, g, f, hx, hy, hs) {
  const t = G.t;
  if (g.rule === 'ring' || g.rule === 'frost') { glow(c, hx + 10, hy, 12 + f * 14, g.rule === 'ring' ? '#7fd08a' : '#d8eef4', 1.4); }
  if (g.rule === 'fingers' && f > 0.3) { for (let k = 0; k < 3; k++) rect(c, hx - 4 - k * 3, hy - 2 + k * 3, 2, 1, PAL.lake2); }
  if (g.rule === 'drip') { const w = 10 + ease(f) * 46; rect(c, hx + 10 - w / 2, P.deskY + 1, w, 3, PAL.lake); rect(c, hx + 12 - w / 3, P.deskY + 1, w / 2, 1, PAL.lake2); if (Math.floor(t * 8) % 2) rect(c, hx + 6, P.deskY - 2, 2, 2, PAL.lake2); }
  return hs;
}
