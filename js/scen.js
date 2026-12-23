// Miljöerna (omritningen dec 2026): receptionen, disken, motellet vid sjön, korridordörrarna och hittegodset.
// Allt som står still ritas en gång till en egen canvas; det som rör sig ligger ovanpå.
import { sprite, rect, glow, hashStr } from './gfx.js';
import { Pix, mix } from './kit.js';
import { text } from './font.js';

const R = (k, x, y, w, h, c) => { k.fillStyle = c; k.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
const TRA = ['#8a6242', '#6d4a32', '#573a28', '#443020', '#33241a', '#1f1610'];       // valnöt
const MASS = ['#fbeeb2', '#e0c668', '#c0a04a', '#8c6e2e', '#5c461c'];                   // mässing

// ---------- receptionen ----------
export function vagg(w, h, col, is) {
  return sprite(`vagg${w}x${h}${col}${is}`, w, h, (k) => {
    const bas = is ? mix(col[1], '#4a7e8c', 0.16) : col[1], mork = mix(bas, col[0], 0.75), ljus = mix(bas, '#d8c894', 0.13), blad = mix(bas, '#d8c894', 0.22);
    R(k, 0, 0, w, h, bas);
    const cx = w >> 1;
    for (let x = cx % 16 - 16, n = 0; x < w; x += 8, n++) if (n % 2) R(k, x, 0, 8, h, mork);
    for (let x = cx % 16 - 16; x < w; x += 16) R(k, x, 0, 1, h, ljus);
    // tapetens lilla blomma, varannan rad förskjuten
    const M = ['..o..', '.ooo.', '..o..', 'l.o.l', '.lol.', '..o..'];
    for (let yy = 34, r = 0; yy < h - 40; yy += 15, r++) for (let x = cx % 16 - 16 + (r % 2 ? 10 : 2); x < w; x += 16) M.forEach((s, j) => { for (let i = 0; i < 5; i++) if (s[i] !== '.') R(k, x + i, yy + j, 1, 1, s[i] === 'o' ? blad : ljus); });
    // taklisten och tavellisten
    R(k, 0, 0, w, 3, TRA[4]); R(k, 0, 3, w, 1, TRA[2]); R(k, 0, 4, w, 1, TRA[5]); R(k, 0, 5, w, 2, mix(bas, '#0c1212', 0.45));
    R(k, 0, 25, w, 1, TRA[2]); R(k, 0, 26, w, 1, TRA[4]); R(k, 0, 27, w, 1, mix(bas, '#0c1212', 0.5));
    // panelen bakom disken
    const py = h - 72;
    R(k, 0, py, w, 72, TRA[4]); R(k, 0, py - 1, w, 1, mix(bas, '#0c1212', 0.5)); R(k, 0, py, w, 1, TRA[1]); R(k, 0, py + 1, w, 2, TRA[3]); R(k, 0, py + 3, w, 1, TRA[5]);
    for (let x = cx % 26 - 26; x < w; x += 26) { R(k, x + 3, py + 7, 20, 40, TRA[5]); R(k, x + 4, py + 8, 19, 39, mix(TRA[4], TRA[3], 0.5)); R(k, x + 4, py + 46, 19, 1, TRA[2]); R(k, x + 22, py + 8, 1, 39, TRA[3]); }
  });
}
// utsikten genom fönstret: natten över sjön, isen (Sjöflygeln) eller gryningen
export function utsikt(typ) {
  return sprite('utsikt' + typ, 52, 62, (k) => {
    const T = { natt: { sky: ['#101b2a', '#15273a', '#1c364a', '#274a5a'], berg: '#142a34', skog: '#0c1a1e', sjo: ['#1d4450', '#16343e'], man: ['#eef0d4', '#b8c4b0'], bank: '#2c5a62' },
      is: { sky: ['#16283a', '#1f3a4e', '#2c5266', '#417080'], berg: '#24424e', skog: '#142a32', sjo: ['#b4d6de', '#8fbcc8'], man: ['#f6fbf4', '#c4d8d8'], bank: '#e8f6f8' },
      gryning: { sky: ['#5a5a86', '#9a6c8e', '#d68a86', '#f4b878'], berg: '#6a4e6e', skog: '#3a2f48', sjo: ['#e8a47e', '#b87a80'], man: ['#fff4cc', '#ffd890'], bank: '#ffe0a0' } }[typ];
    [0, 12, 23, 32].forEach((y, i) => { R(k, 0, y, 52, 42 - y, T.sky[i]); if (i) for (let x = 0; x < 52; x += 1) if (Math.sin(x * 0.4 + i * 2) > 0.2) R(k, x, y - 1, 1, 1, T.sky[i]); });
    if (typ !== 'gryning') { for (const [x, y] of [[5, 4], [14, 9], [23, 3], [30, 13], [47, 6], [9, 18], [44, 17]]) R(k, x, y, 1, 1, '#a9bcc4'); }
    const mx = typ === 'gryning' ? 34 : 37, my = typ === 'gryning' ? 36 : 12;
    for (let y = -6; y < 7; y++) for (let x = -6; x < 7; x++) if (x * x + y * y < 27) R(k, mx + x, my + y, 1, 1, x + y > 2 ? T.man[1] : T.man[0]);
    for (let x = 0; x < 52; x++) { const b = 34 - Math.round(4 * Math.sin(x * 0.12 + 1) + 2 * Math.sin(x * 0.31)); R(k, x, b, 1, 44 - b, T.berg); }
    for (let i = 0; i < 12; i++) { const x = i * 4.6 - 2, hh = 7 + (hashStr('v' + i) % 8); for (let j = 0; j < hh; j++) { const w = 1 + Math.floor(j / 2.4) + (j % 3 === 2 ? 1 : 0); R(k, x + 3 - w / 2, 43 - hh + j, w, 1, T.skog); } }
    R(k, 0, 43, 52, 19, T.sjo[1]); R(k, 0, 43, 52, 1, T.bank);
    for (let i = 0; i < 9; i++) { const hh = hashStr('sj' + i); R(k, hh % 46, 45 + (i * 2), 5 + (hh >> 6) % 12, 1, T.sjo[0]); }
    for (let j = 0; j < 8; j++) R(k, mx - 3 + ((j * 5) % 4), 45 + j * 2, 6 - (j >> 1), 1, typ === 'gryning' ? '#fff0c0' : mix(T.sjo[0], T.man[0], 0.45));
    if (typ === 'is') { for (const [x, y, l] of [[6, 49, 12], [22, 54, 16], [36, 48, 10], [10, 58, 9]]) { R(k, x, y, l, 1, '#5f93a2'); R(k, x + (l >> 1), y + 1, 1, 3, '#5f93a2'); } }
  });
}
// fönsterkarmen med spröjs, bleck och gardiner (hålen är genomskinliga). Ritas 4 punkter utanför rutan.
export const karm = () => sprite('karm', 62, 76, (k) => {
  const y = 4;
  R(k, 0, 0, 62, 4, TRA[2]); R(k, 0, 0, 62, 1, TRA[0]); R(k, 0, 3, 62, 1, TRA[5]);
  R(k, 1, y, 4, 64, TRA[2]); R(k, 1, y, 1, 64, TRA[0]); R(k, 4, y, 1, 62, TRA[5]); R(k, 57, y, 4, 64, TRA[3]); R(k, 57, y, 1, 62, TRA[1]); R(k, 60, y, 1, 64, TRA[5]);
  R(k, 30, y, 3, 62, TRA[3]); R(k, 30, y, 1, 62, TRA[1]); R(k, 32, y, 1, 62, TRA[5]); R(k, 5, y + 29, 52, 3, TRA[3]); R(k, 5, y + 29, 52, 1, TRA[1]); R(k, 5, y + 31, 52, 1, TRA[5]);
  R(k, 0, 66, 62, 5, TRA[2]); R(k, 0, 66, 62, 1, TRA[0]); R(k, 0, 70, 62, 1, TRA[5]); R(k, 3, 71, 56, 1, 'rgba(6,10,10,0.5)');
  // gardinerna i dammigt rött, uppdragna åt sidorna
  const G = ['#a8544a', '#8a3c38', '#6c2b2c', '#4c1d20'];
  for (const s of [0, 1]) for (let i = 0; i < 26; i++) { const w = i < 18 ? 11 - i * 0.42 : 3.5 + (i - 18) * 0.2; for (let j = 0; j < w; j++) { const x = s ? 56 - j : 5 + j; R(k, x, y + i, 1, 1, G[(j + (i >> 3)) % 3 === 0 ? (s ? 2 : 0) : (j % 3 === 1 ? 1 : 2)]); } if (i === 17) R(k, s ? 52 : 5, y + i, 5, 2, MASS[2]); }
  for (let x = 5; x < 57; x++) { const d = 5 + Math.round(Math.abs(Math.sin(x * 0.36)) * 3); R(k, x, y, 1, d, G[x % 4 === 0 ? 3 : x % 4 === 1 ? 0 : 1]); R(k, x, y + d, 1, 1, MASS[2]); }
});
export const lysror = (on) => sprite('lysror' + on, 92, 11, (k) => {
  R(k, 6, 0, 80, 4, '#59665f'); R(k, 6, 0, 80, 1, '#8a9a8c'); R(k, 6, 3, 80, 1, '#2c3634'); R(k, 3, 2, 5, 7, '#6d7a70'); R(k, 84, 2, 5, 7, '#4a5752'); R(k, 3, 2, 1, 7, '#a4b2a0');
  R(k, 8, 4, 76, 5, on ? '#eef8dc' : '#7a8a80'); R(k, 8, 5, 76, 2, on ? '#ffffff' : '#8f9e92'); R(k, 8, 9, 76, 1, on ? '#b9cfae' : '#3a4744');
  if (on) { R(k, 8, 4, 3, 5, '#c9d8b0'); R(k, 81, 4, 3, 5, '#c9d8b0'); }
});
export const tavla = () => sprite('tavla', 50, 50, (k) => {
  R(k, 1, 0, 48, 50, TRA[5]); R(k, 0, 1, 50, 48, TRA[5]); R(k, 1, 1, 48, 48, TRA[2]); R(k, 1, 1, 48, 1, TRA[0]); R(k, 1, 1, 1, 48, TRA[0]); R(k, 1, 47, 48, 2, TRA[4]); R(k, 47, 2, 2, 46, TRA[3]);
  R(k, 3, 3, 44, 43, '#1d3a34'); R(k, 3, 3, 44, 2, '#12241f'); R(k, 3, 3, 1, 43, '#12241f'); R(k, 3, 24, 44, 1, '#2a5148');
});
// en nyckel med sifferbricka: rum 6 är röd
export const bricknyckel = (n) => sprite('nyckel' + n, 9, 17, (k) => {
  const six = n === 6, E = six ? ['#ee8a6e', '#b8342e', '#701c1c'] : [MASS[1], MASS[2], MASS[3]];
  R(k, 3, 0, 3, 1, MASS[1]); R(k, 2, 1, 1, 2, MASS[2]); R(k, 6, 1, 1, 2, MASS[3]); R(k, 3, 3, 3, 1, MASS[3]);
  R(k, 1, 4, 7, 12, '#17110c'); R(k, 0, 5, 9, 10, '#17110c'); R(k, 1, 5, 7, 10, E[1]); R(k, 1, 5, 7, 1, E[0]); R(k, 1, 5, 1, 10, E[0]); R(k, 1, 14, 7, 1, E[2]); R(k, 7, 6, 1, 9, E[2]);
  text(k, String(n), 5, 6, { align: 'c', color: six ? '#fff0d8' : '#241a0c' });
});
export const krok = () => sprite('krok', 5, 5, (k) => { R(k, 1, 0, 3, 2, MASS[3]); R(k, 1, 0, 2, 1, MASS[1]); R(k, 2, 2, 1, 2, MASS[2]); R(k, 1, 4, 1, 1, MASS[3]); });
export const matare = (h) => sprite('matare' + h, 9, h, (k) => {
  R(k, 0, 0, 5, h, '#1a140c'); R(k, 1, 0, 3, h, MASS[3]); R(k, 1, 0, 1, h, MASS[1]); R(k, 3, 0, 1, h, MASS[4]);
  for (let y = 4, i = 0; y < h; y += 4, i++) R(k, 4, y, i % 4 === 0 ? 5 : i % 2 ? 2 : 3, 1, i % 4 === 0 ? MASS[1] : MASS[3]);
});
export const marke = () => sprite('marke', 16, 5, (k) => { R(k, 0, 0, 16, 5, '#1a140c'); R(k, 1, 1, 14, 3, MASS[2]); R(k, 1, 1, 14, 1, MASS[0]); R(k, 1, 3, 14, 1, MASS[3]); R(k, 13, 0, 3, 5, '#1a140c'); R(k, 13, 2, 2, 1, MASS[1]); });

// disken: skivan med mässingskant, brädor och ådring. Fortsätter ner under papperen till skärmens botten.
export function disk(w, h) {
  return sprite(`disk${w}x${h}`, w, h, (k) => {
    R(k, 0, 0, w, h, '#4a3324');
    for (let y = 5, i = 0; y < h; i++) {
      const bh = 15 + (hashStr('br' + i) % 5) + Math.min(14, i * 2), dj = Math.min(0.42, i * 0.055), a = mix(i % 2 ? '#573b29' : '#4e3525', '#1a120e', dj), b = mix(a, '#120c09', 0.28), c = mix(a, '#c08a58', 0.16);
      R(k, 0, y, w, bh, a); R(k, 0, y, w, 1, c); R(k, 0, y + bh - 1, w, 1, mix(a, '#0c0806', 0.6));
      for (let j = 0; j < w / 16; j++) { const hh = hashStr(`å${i}-${j}`), x = hh % w, l = 14 + (hh >> 8) % 40, yy = y + 3 + (hh >> 14) % Math.max(1, bh - 6); R(k, x, yy, l, 1, hh & 1 ? b : c); R(k, x + 5, yy + 1, l * 0.5, 1, b); }
      const kx = (hashStr('kv' + i) >> 4) % w; R(k, kx, y + (bh >> 1), 5, 3, b); R(k, kx + 1, y + (bh >> 1) + 1, 3, 1, mix(b, '#0c0806', 0.5));
      for (let x = (i % 2 ? 70 : 150); x < w; x += 170) R(k, x, y + 1, 1, bh - 1, mix(a, '#0c0806', 0.6));
      y += bh;
    }
    R(k, 0, 0, w, 1, MASS[0]); R(k, 0, 1, w, 1, MASS[2]); R(k, 0, 2, w, 1, MASS[3]); R(k, 0, 3, w, 1, MASS[4]); R(k, 0, 4, w, 1, '#21160f'); R(k, 0, 5, w, 2, '#33231a');
  });
}
// taket ovanför scenen (bakom klockan och lampstrecken): mörka brädor i perspektiv
export const tak = (w, h) => sprite(`tak${w}x${h}`, w, h, (k) => {
  R(k, 0, 0, w, h, '#15201e');
  for (let y = 0; y < h; y++) for (let i = -9; i < 9; i++) { const x = w / 2 + i * (30 - y / h * 12); if (((i % 2) + 2) % 2 === 0) R(k, x, y, 30 - y / h * 12, 1, '#192623'); R(k, x, y, 1, 1, '#0f1716'); }
  if (h > 40) { const by = Math.round(h * 0.42); R(k, 0, by, w, 7, TRA[4]); R(k, 0, by, w, 1, TRA[2]); R(k, 0, by + 6, w, 1, TRA[5]); }
  R(k, 0, h - 19, w, 19, '#101817'); R(k, 0, h - 19, w, 1, '#33463f'); R(k, 0, h - 2, w, 1, MASS[3]); R(k, 0, h - 1, w, 1, '#0a0e0e');
});

export const klocka = (bc) => sprite('klocka' + bc[0], 20, 15, (k) => {
  const C = [mix(bc[1], '#ffffff', 0.35), bc[1], bc[0], mix(bc[0], bc[2], 0.55), bc[2]], p = new Pix(20, 15);
  p.fill(1, 3, 19, 11, (x, y) => { const nx = (x - 10) / 8.2, ny = (y - 11) / 7.4; if (nx * nx + ny * ny > 1) return null; const l = -nx * 0.7 - ny * 0.5; return l > 0.78 ? C[0] : l > 0.46 ? C[1] : l > 0.02 ? C[2] : l > -0.34 ? C[3] : C[4]; });
  p.box(8, 1, 4, 2, C[2]); p.box(8, 1, 2, 1, C[0]); p.box(9, 3, 2, 1, C[3]); p.box(5, 6, 2, 2, '#ffffff');
  p.box(1, 11, 18, 1, C[1]); p.box(2, 12, 16, 2, '#3a271a'); p.box(2, 12, 16, 1, '#6a4a30'); p.selout(0.55).draw(k);
});
export const telefon = () => sprite('telefon2', 28, 18, (k) => {
  const A = ['#f49a7e', '#d2503f', '#b0332e', '#862425', '#5c1719'], p = new Pix(28, 18);
  p.fill(4, 7, 24, 17, (x, y) => { const w = 5.5 + (y - 7) * 0.42; const d = x - 14; if (Math.abs(d) > w) return null; return y < 8.2 ? A[1] : d < -w + 1.4 ? A[1] : d > w - 2 ? A[4] : y > 15 ? A[4] : d > 3 ? A[3] : A[2]; });
  p.box(9, 4, 10, 4, A[3]); p.box(9, 4, 3, 4, A[2]);
  p.ball(14, 12, 4, 3.6, ['#fffbe8', '#f4efd8', '#e4dfc4', '#c4bfa4', '#a09c86']); for (const [x, y] of [[14, 9], [16, 10], [17, 12], [16, 14], [12, 14], [11, 12], [12, 10]]) p.set(x, y, '#4a3a30'); p.box(13, 11, 2, 2, A[2]);
  p.fill(1, 1, 27, 8, (x, y) => { const d = Math.abs(x - 14), e = d > 8.5; const t = e ? 2 : 1.6, b = e ? 7.4 - Math.max(0, d - 11.6) * 1.4 : 4.6; if (d > 12.8 || y < t + Math.max(0, d - 11) * 0.9 || y > b) return null; return y < 2.7 ? A[0] : y < 4 ? A[2] : e && y > 6 ? A[4] : A[3]; });
  p.selout(0.55).draw(k);
});
export const kopp = () => sprite('kopp', 13, 12, (k) => {
  const p = new Pix(13, 12); p.fill(0, 1, 9, 11, (x, y) => (Math.abs(x - 4.6) < 4.3 - Math.max(0, y - 8) * 0.8 ? (x < 2.4 ? '#ffffff' : x < 6 ? '#ece8d4' : '#bdb9a2') : null)); p.box(1, 1, 7, 2, '#3c2417'); p.box(2, 1, 3, 1, '#6b442a');
  p.box(9, 3, 2, 1, '#d8d4bc'); p.box(10, 4, 1, 3, '#bdb9a2'); p.box(8, 7, 3, 1, '#bdb9a2'); p.box(1, 6, 7, 1, '#a8322f'); p.selout(0.5).draw(k);
});
// länsstämpeln på legitimationen
export function drawStamp(c, x, y) {
  c.drawImage(sprite('lansstampel', 17, 17, (k) => {
    for (let yy = 0; yy < 17; yy++) for (let xx = 0; xx < 17; xx++) { const d = Math.hypot(xx - 8, yy - 8), a = Math.atan2(yy - 8, xx - 8), st = 3.2 + 1.7 * Math.cos(a * 5 + 1.57); if ((d > 7 && d < 8.4) || (d > 5.4 && d < 6.1) || d < st) if ((xx * 7 + yy * 3) % 13) { k.fillStyle = '#c0392b'; k.fillRect(xx, yy, 1, 1); } }
  }), x - 2, y - 2);
}
// skärmen med korridoren (50×40)
export const skarm = () => sprite('skarm', 54, 44, (k) => {
  R(k, 1, 0, 50, 41, '#0c1211'); R(k, 0, 1, 52, 39, '#0c1211'); R(k, 1, 1, 50, 39, '#5a4a38'); R(k, 1, 1, 50, 1, '#93785a'); R(k, 1, 1, 1, 39, '#7c6448'); R(k, 1, 38, 50, 2, '#33281e'); R(k, 49, 2, 2, 37, '#443628');
  R(k, 3, 3, 44, 29, '#0c1412'); R(k, 4, 4, 42, 27, '#1c3526');
  // korridoren i perspektiv: väggar, dörrar, mattan
  for (let y = 0; y < 27; y++) { const f = Math.abs(y - 11) / 15, half = 4 + f * 18; R(k, 25 - half, 4 + y, half * 2, 1, y > 11 ? '#3a6446' : '#16291d'); if (y > 13) { const m = half * 0.5; R(k, 25 - m, 4 + y, m * 2, 1, y % 4 < 2 ? '#5f8f62' : '#4f7c54'); } }
  R(k, 20, 9, 10, 9, '#5f8f62'); R(k, 21, 10, 8, 8, '#2a4a34'); R(k, 23, 11, 4, 7, '#73a572');
  for (const [x, y, w, h] of [[6, 7, 5, 21], [13, 9, 3, 14], [39, 7, 5, 21], [34, 9, 3, 14]]) { R(k, x, y, w, h, '#6f9f6c'); R(k, x + 1, y + 1, w - 2, h - 1, '#35593f'); R(k, x + (x < 25 ? w - 2 : 1), y + (h >> 1), 1, 1, '#cfe8c8'); }
  R(k, 24, 5, 3, 1, '#e4f6d6'); R(k, 22, 6, 7, 1, '#8fb58a');
  R(k, 5, 5, 9, 1, 'rgba(230,255,230,0.35)'); R(k, 5, 6, 1, 6, 'rgba(230,255,230,0.25)');
  R(k, 6, 41, 40, 2, '#241c15');
});

// ---------- korridordörren (knackningarna och kamera 1) i skärmgrönt ----------
export function gronDorr(w, h, lit, six, ajar) {
  return sprite(`gd${w}x${h}${lit}${six}${ajar}`, w, h, (k) => {
    const A = lit ? ['#f4ffe4', '#d4ecc4', '#aed4a2', '#84b080', '#557a56'] : ['#86b082', '#649064', '#4c7850', '#375a3f', '#24402e'];
    R(k, 0, 0, w, h, '#0c1812'); R(k, 1, 1, w - 2, h - 1, A[3]); R(k, 1, 1, w - 2, 1, A[1]); R(k, 1, 1, 1, h - 1, A[1]); R(k, w - 2, 1, 1, h - 1, A[4]);
    R(k, 4, 4, w - 8, h - 4, '#0c1812'); R(k, 5, 5, w - 10, h - 6, A[2]); R(k, 5, 5, w - 10, 1, A[1]); R(k, 5, 5, 1, h - 6, A[1]); R(k, w - 6, 6, 1, h - 7, A[3]);
    const pw = Math.floor((w - 19) / 2), oy = 18, ph = Math.floor((h - oy - 8) / 2);
    for (const px of [8, 8 + pw + 3]) for (const py of [oy, oy + ph + 3]) { R(k, px, py, pw, ph, A[3]); R(k, px, py, pw, 1, A[4]); R(k, px, py, 1, ph, A[4]); R(k, px + 1, py + ph - 1, pw - 1, 1, A[1]); R(k, px + pw - 1, py + 1, 1, ph - 1, A[1]); }
    R(k, (w >> 1) - 5, 7, 11, 9, '#0c1812'); R(k, (w >> 1) - 4, 8, 9, 7, six ? '#a8322f' : A[0]);
    R(k, w - 9, oy + ph - 1, 3, 4, '#0c1812'); R(k, w - 9, oy + ph - 1, 2, 2, A[0]);
    if (ajar) { R(k, 5, 5, 9, h - 6, '#050b08'); R(k, 14, 5, 2, h - 6, A[4]); }
  });
}
export const korridor = (w, h, golv) => sprite(`korr${w}x${h}${golv}`, w, h, (k) => { R(k, 0, 0, w, h, '#1b3024'); for (let x = 0; x < w; x += 8) R(k, x, 0, 4, h, '#1e3528'); R(k, 0, h - golv - 3, w, 2, '#375a3f'); R(k, 0, h - golv - 1, w, 1, '#0f1c15'); R(k, 0, h - golv, w, golv, '#2a4a36'); for (let x = -3; x < w; x += 9) { R(k, x, h - golv + 1, 5, golv - 2, '#335a41'); } });

// ---------- startskärmen ----------
const gran = (k, x, by, h, cols) => { for (let j = 0; j < h; j++) { const s = j % 5, w = 1 + j * 0.34 + s * 0.8; R(k, x - w / 2, by - h + j, w, 1, cols[1]); if (s > 2) R(k, x - w / 2, by - h + j, w * 0.35, 1, cols[0]); } R(k, x - 1, by - 2, 2, 3, cols[2] || cols[1]); };
export const bil = () => sprite('bil', 42, 18, (k) => {
  const A = ['#b4dcd2', '#6fa8a0', '#4a827e', '#33605f', '#1f4042'], p = new Pix(42, 18);
  p.fill(9, 1, 32, 8, (x, y) => (x > 11 + (7 - y) * 0.7 && x < 28 + y * 0.35 ? (y < 2.2 ? A[0] : '#1a2a30') : null)); p.box(20, 2, 1, 6, A[2]); p.box(14, 3, 4, 1, '#6d8f98'); p.box(23, 3, 4, 1, '#6d8f98');
  p.fill(1, 7, 41, 15, (x, y) => (x > 1.5 + Math.max(0, 9 - y) * 0.6 && x < 40.5 - Math.max(0, 9 - y) * 0.8 ? (y < 8 ? A[0] : y < 10 ? A[1] : y < 12 ? A[2] : A[3]) : null)); p.box(2, 11, 38, 1, '#e4e6d2'); p.box(1, 13, 40, 1, '#8f9a90');
  p.box(38, 9, 2, 2, '#ffe9a0'); p.box(2, 9, 2, 2, '#c23a32');
  for (const x of [10, 32]) { p.ball(x, 14.4, 3.4, 3.4, ['#3a3a3a', '#2c2c2c', '#1e1e20', '#161618', '#101012']); p.box(x - 1, 13, 2, 2, '#c4ccc0'); }
  p.selout(0.4).draw(k);
});
let hem = null, hemK = '';
// o: { rum: [klar?], alla, skylt, vac, t }. Ritar himlen, skogen, motellet och spegelbilden i sjön.
export function motellet(c, W, topp, h, o) {
  const H = topp + h, by = topp + Math.round(h * 0.55), t = o.t, bw = Math.round(W * 0.88), bx = Math.round((W - bw) / 2), key = `${W}x${H}${o.rum}`;
  const steg = Math.floor((bw - 58) / 8), dorrX = (i) => bx + 55 + i * steg;
  const bg = sprite('hembg' + key, W, by + 12, (k) => {
    const sky = ['#0b1220', '#0e1a2a', '#132637', '#1a3644', '#264c54', '#356464'];
    sky.forEach((col, i) => { const y = i ? topp + Math.round((by - topp) * (i * 0.17 - 0.08)) : 0; R(k, 0, y, W, by + 12 - y, col); if (i) for (let x = 0; x < W; x++) { const j = Math.round(1.5 + 1.5 * Math.sin(x * 0.06 + i * 1.7)); R(k, x, y - j, 1, j, col); } });
    for (let i = 0; i < 40; i++) { const hh = hashStr('stj' + i); R(k, hh % W, (hh >> 8) % Math.round(by * 0.7), 1, 1, i % 5 ? '#5d7684' : '#c4d2cc'); }
    // månen med två ringar av dis
    const mx = Math.round(W * 0.86), my = topp + 26;
    for (const [r, a] of [[25, 0.05], [18, 0.08], [13, 0.12]]) { k.globalAlpha = a; for (let y = -r; y <= r; y++) { const w = Math.round(Math.sqrt(r * r - y * y)); R(k, mx - w, my + y, w * 2, 1, '#dfe8cc'); } } k.globalAlpha = 1;
    for (let y = -9; y <= 9; y++) for (let x = -9; x <= 9; x++) { if (x * x + y * y > 80) continue; const kr = (x + 3) ** 2 + (y + 2) ** 2 < 6 || (x - 3) ** 2 + (y - 3) ** 2 < 8 || (x - 2) ** 2 + (y + 5) ** 2 < 3; R(k, mx + x, my + y, 1, 1, kr ? '#c2ccae' : x + y > 6 ? '#c9d2b4' : x + y > -4 ? '#e6ead0' : '#f8f8e4'); }
    for (let x = 0; x < W; x++) { const a = by - 44 - Math.round(9 * Math.sin(x * 0.026 + 0.6) + 4 * Math.sin(x * 0.07)), b = by - 32 - Math.round(6 * Math.sin(x * 0.04 + 3) + 2 * Math.sin(x * 0.13)); R(k, x, a, 1, by - a, '#1d3d49'); R(k, x, b, 1, by - b, '#173139'); }
    for (let i = 0; i < W / 8; i++) gran(k, i * 8 + (hashStr('g' + i) % 5), by, 40 + hashStr('gh' + i) % 20, ['#1f3f3e', '#132a2c']);
    for (let i = 0; i < W / 13; i++) gran(k, i * 13 + (hashStr('f' + i) % 7), by + 2, 34 + hashStr('fh' + i) % 26, ['#1a3632', '#0d1e1f']);
    // marken: gruset och strandkanten
    R(k, 0, by, W, 12, '#2c3330'); R(k, 0, by, W, 1, '#4a5248'); for (let i = 0; i < W / 4; i++) { const hh = hashStr('gr' + i); R(k, hh % W, by + 2 + (hh >> 9) % 7, 2, 1, hh & 1 ? '#3b433c' : '#222827'); } R(k, 0, by + 10, W, 2, '#1a201e');
    // längan: panel, tak och takfot
    R(k, bx, by - 30, bw, 30, '#4e6256'); for (let y = by - 28; y < by; y += 4) R(k, bx, y, bw, 1, '#435549'); R(k, bx, by - 3, bw, 3, '#33413a'); R(k, bx + bw - 2, by - 30, 2, 30, '#35443d');
    const tx = bx + 50; for (let y = 0; y < 9; y++) R(k, tx - 2, by - 39 + y, bx + bw + 4 - tx - (8 - y) * 0.5, 1, y % 3 === 2 ? '#452a2a' : '#6a3f38'); R(k, tx - 2, by - 39, bw - 50, 1, '#9a6454'); R(k, bx + 48, by - 30, bw - 44, 2, '#2a1b1b'); R(k, bx + 48, by - 28, bw - 46, 2, '#36463e');
    // receptionen: högre, med stort fönster
    R(k, bx - 2, by - 40, 52, 40, '#5b7063'); for (let y = by - 37; y < by; y += 4) R(k, bx - 2, y, 52, 1, '#4e6256'); R(k, bx - 2, by - 3, 52, 3, '#39483f'); R(k, bx - 5, by - 47, 58, 7, '#7a463c'); R(k, bx - 5, by - 47, 58, 1, '#b0735e'); R(k, bx - 5, by - 44, 58, 1, '#5c332f'); R(k, bx - 5, by - 41, 58, 1, '#3a2223'); R(k, bx - 2, by - 40, 52, 2, '#3b4b42'); R(k, bx + 48, by - 38, 2, 38, '#3d4e45');
    R(k, bx + 2, by - 31, 31, 20, '#22190f'); R(k, bx + 3, by - 30, 29, 18, '#f2cf7a'); R(k, bx + 3, by - 30, 29, 5, '#ffe9a8'); R(k, bx + 3, by - 17, 29, 5, '#9a6a3a'); R(k, bx + 3, by - 17, 29, 1, '#d8a860');
    R(k, bx + 22, by - 26, 7, 9, '#c89a50'); for (let i = 0; i < 6; i++) R(k, bx + 23 + (i % 3) * 2, by - 25 + (i >> 1) * 3, 1, 2, '#7a5424');   // nyckeltavlan där inne
    R(k, bx + 11, by - 25, 5, 5, '#3a2a24'); R(k, bx + 9, by - 20, 9, 4, '#3a2a24'); R(k, bx + 12, by - 24, 1, 1, '#f2cf7a');           // portiern i silhuett
    R(k, bx + 17, by - 30, 1, 18, '#6a4a24'); R(k, bx + 2, by - 11, 31, 2, '#7a8c7a'); R(k, bx + 2, by - 9, 31, 1, '#2e3a34');
    R(k, bx + 37, by - 27, 11, 27, '#1c1712'); R(k, bx + 38, by - 26, 9, 26, '#6e4a30'); R(k, bx + 38, by - 26, 9, 1, '#a07048'); R(k, bx + 39, by - 24, 7, 11, '#f2cf7a'); R(k, bx + 42, by - 24, 1, 11, '#6e4a30'); R(k, bx + 45, by - 11, 1, 2, '#f8e8a4');
    k.globalAlpha = 0.18; for (let y = 0; y < 9; y++) R(k, bx + 1 - y, by + y, 34 + y * 2, 1, '#ffd880'); k.globalAlpha = 1;
    for (let i = 0; i < 8; i++) {
      const x = dorrX(i), six = i === 5, fix = o.rum[i] && !six, D = six ? ['#d25a48', '#9a2a2a', '#64191b'] : fix ? ['#8ab49a', '#4f7f6c', '#345848'] : ['#5f5140', '#463a2e', '#2f2720'];
      R(k, x - 1, by - 22, 10, 22, '#191713'); R(k, x, by - 21, 8, 21, D[1]); R(k, x, by - 21, 8, 1, D[0]); R(k, x, by - 21, 1, 21, D[0]); R(k, x + 7, by - 20, 1, 20, D[2]); R(k, x + 2, by - 18, 4, 6, D[2]); R(k, x + 2, by - 9, 4, 6, D[2]); R(k, x + 6, by - 11, 1, 2, '#f0dc92');
      if (steg >= 16) { const ww = steg - 11, lj = fix || i === 2 || i === 6; R(k, x + 10, by - 19, ww, 9, '#191713'); R(k, x + 11, by - 18, ww - 2, 7, lj ? '#f0c86a' : '#1f3238'); R(k, x + 11, by - 18, ww - 2, 1, lj ? '#fff0b8' : '#46626a'); R(k, x + 10, by - 10, ww, 1, '#7a8c7a'); if (fix) { R(k, x + 10, by - 9, ww, 2, '#4a6a3e'); R(k, x + 11, by - 10, 1, 1, '#ea8266'); R(k, x + 13, by - 10, 1, 1, '#f8e8a4'); } }
      text(k, String(i + 1), x + 4, by - 29, { align: 'c', color: six ? '#ff8a70' : fix ? '#f8e8a4' : '#a9bcaa' });
    }
    k.drawImage(bil(), dorrX(6) - 6, by - 10);
    // skylten på sin stolpe
    const sx = Math.max(4, bx - 9); R(k, sx + 8, by - 62, 3, 62, '#1d2523'); R(k, sx + 8, by - 62, 1, 62, '#4c5c54'); R(k, sx + 46, by - 62, 3, 17, '#1d2523');
    R(k, sx + 1, by - 88, 56, 24, '#120d0c'); R(k, sx, by - 87, 58, 22, '#120d0c'); R(k, sx + 1, by - 87, 56, 22, '#7e2a28'); R(k, sx + 1, by - 87, 56, 1, '#d2654f'); R(k, sx + 1, by - 66, 56, 1, '#4c1719'); R(k, sx + 4, by - 84, 50, 16, '#2a1214'); R(k, sx + 4, by - 84, 50, 1, '#160a0b');
    R(k, sx + 3, by - 63, 52, 13, '#120d0c'); R(k, sx + 4, by - 62, 50, 11, '#26201c');
  });
  if (!hem || hemK !== key) { hem = document.createElement('canvas'); hem.width = W; hem.height = H; hemK = key; }
  const k = hem.getContext('2d'); k.imageSmoothingEnabled = false; k.clearRect(0, 0, W, H); k.drawImage(bg, 0, 0);
  for (let i = 0; i < 7; i++) { const hh = hashStr('bl' + i); if ((t * 0.7 + i) % 6 < 0.35) { const x = hh % W, y = (hh >> 8) % Math.round(by * 0.5); R(k, x - 1, y, 3, 1, '#dfeae2'); R(k, x, y - 1, 1, 3, '#dfeae2'); } }
  const sx = Math.max(4, bx - 9);
  if (Math.floor(t * 9) % 53 !== 0) { text(k, 'MOTEL', sx + 29, by - 80, { align: 'c', color: '#fff0d8', outline: '#8e2822' }); glow(k, sx + 29, by - 76, 34, '#ff7a5c', 1.1); } else text(k, 'MOTEL', sx + 29, by - 80, { align: 'c', color: '#7a3a34' });
  // glödlamporna runt skylten springer
  for (let i = 0; i < 13; i++) for (const yy of [by - 86, by - 67]) R(k, sx + 3 + i * 4, yy, 2, 1, (i + Math.floor(t * 4) + (yy > by - 70 ? 1 : 0)) % 3 ? '#8a5a2c' : '#ffe08a');
  text(k, o.skylt, sx + 29, by - 60, { align: 'c', color: o.vac ? '#ff8a6a' : '#6e2c28' }); if (o.vac) glow(k, sx + 29, by - 56, 22, '#ff5a44', 0.8);
  glow(k, bx + 17, by - 20, 34, '#ffd070', 1);
  for (let i = 0; i < 8; i++) if (steg >= 16 && ((o.rum[i] && i !== 5) || ((i === 2 || i === 6) && Math.floor(t * 0.5 + i) % 5))) glow(k, dorrX(i) + 12, by - 15, 12, '#ffd070', 0.9); else if (steg >= 16 && (i === 2 || i === 6)) R(k, dorrX(i) + 11, by - 18, steg - 13, 7, '#1f3238');
  glow(k, dorrX(5) + 4, by - 10, 14, '#ff4a3a', 0.6 + 0.2 * Math.sin(t * 1.3));
  if (Math.floor(t * 0.3 % 11) === 3) { R(k, dorrX(5) + 2, by - 18, 4, 5, '#e8dcc0'); R(k, dorrX(5) + 3, by - 16, 1, 1, '#201010'); }   // någon tittar ut från rum 6
  c.drawImage(hem, 0, 0, W, by + 12, 0, 0, W, by + 12);
  // sjön: spegelbilden rad för rad med vågor, sedan en kall ton och glittret
  const ly = by + 12, lh = H - ly;
  rect(c, 0, ly, W, lh, '#0f2a30');
  c.save(); c.beginPath(); c.rect(0, ly, W, lh); c.clip(); c.globalAlpha = 0.62;
  for (let y = 0; y < lh; y++) { const s = by - 1 - Math.round(y * 1.12); if (s < 0) break; c.drawImage(hem, 0, s, W, 1, Math.round(Math.sin(y * 0.55 + t * 1.5) * (0.6 + y * 0.035) + Math.sin(y * 0.17 - t) * 1.2), ly + y, W, 1); }
  c.restore();
  c.save(); c.globalAlpha = 0.34; rect(c, 0, ly, W, lh, '#0e3138'); c.globalAlpha = 0.3; rect(c, 0, ly + Math.round(lh * 0.6), W, lh, '#0a2228'); c.restore();
  for (let i = 0; i < 26; i++) { const hh = hashStr('gl' + i), yy = ly + 2 + (i * lh / 27), l = 4 + (hh % 12), x = ((hh >> 5) + Math.floor(t * (2 + i % 3))) % (W + 20) - 10; if ((Math.floor(t * 1.4) + i) % 4) rect(c, x, yy, l, 1, i % 3 ? '#2f6468' : '#5f9a94'); }
  const mx = Math.round(W * 0.86); for (let y = 0; y < lh; y += 3) { const w = 5 + y * 0.09; if ((y / 3 + Math.floor(t * 2)) % 5 > 0) rect(c, mx - w / 2 + Math.sin(y + t * 2) * 2, ly + y, w, 1, y < 34 ? '#c9d6ba' : '#7ea69a'); }
  rect(c, 0, ly, W, 1, '#4f7f7a');
  return { bx, by, bw };
}
// bryggan: bakgrunden under knapparna på startskärmen
export const brygga = (w, h) => sprite(`brygga${w}x${h}`, w, h, (k) => {
  R(k, 0, 0, w, h, '#1c2624');
  for (let y = 5, i = 0; y < h; y += 13, i++) { const a = mix(i % 2 ? '#2e3a34' : '#29342f', '#101716', Math.min(0.55, i * 0.028)); R(k, 0, y, w, 12, a); R(k, 0, y, w, 1, mix(a, '#a8b89a', 0.2)); R(k, 0, y + 12, w, 1, '#0c1312'); for (let j = 0; j < 5; j++) { const hh = hashStr(`bg${i}-${j}`); R(k, hh % w, y + 3 + (hh >> 9) % 7, 10 + (hh >> 5) % 34, 1, mix(a, hh & 1 ? '#0c1312' : '#a8b89a', hh & 1 ? 0.3 : 0.1)); } for (const x of [9, w - 11]) { R(k, x, y + 5, 2, 2, '#0c1312'); R(k, x, y + 5, 1, 1, '#7a8878'); } }
  R(k, 0, 0, w, 5, '#4f5e50'); R(k, 0, 0, w, 1, '#8a9a80'); R(k, 0, 4, w, 1, '#0c1312');
});
// tapeten bakom gästboken
export const tapet = (w, h) => sprite(`tapet${w}x${h}`, w, h, (k) => { const v = vagg(w, 400, ['#1a2724', '#223430'], false); for (let y = 0; y < h; y += 270) k.drawImage(v, 0, 34, w, 270, 0, y, w, 270); k.globalAlpha = 0.42; R(k, 0, 0, w, h, '#121c1a'); });

// ---------- isen (Sjöflygelns rutor) ----------
export const issjo = (w, h) => sprite(`issjo${w}x${h}`, w, h, (k) => {
  const g = Math.round(h * 0.62); ['#182c40', '#21405a', '#2f5a70'].forEach((c, i) => R(k, 0, Math.round(i * g / 3), w, h, c));
  for (let i = 0; i < w / 7; i++) gran(k, i * 7 + (hashStr('is' + i) % 4), g + 1, Math.round(h * 0.2) + hashStr('ih' + i) % Math.max(4, Math.round(h * 0.2)), ['#2c5560', '#1a3640']);
  const x = Math.round(w * 0.62); R(k, x, g - 10, 46, 10, '#3f5a58'); R(k, x - 2, g - 13, 50, 3, '#e4f2f4'); for (let i = 0; i < 6; i++) { R(k, x + 3 + i * 7, g - 8, 4, 8, '#20302f'); if (i % 2) R(k, x + 3 + i * 7, g - 8, 4, 4, '#ffd880'); }
  R(k, 0, g, w, h - g, '#a4cad4'); R(k, 0, g, w, 1, '#f0fafa'); for (let i = 0; i < 12; i++) { const hh = hashStr('sp' + i); R(k, hh % w, g + 2 + (hh >> 8) % Math.max(1, h - g - 3), 8 + (hh >> 4) % 20, 1, i % 2 ? '#d4ecf0' : '#7fb0bd'); }
});

// ---------- hittegodset: 40×40, halveras i listorna ----------
const ITEMS = {
  watch(p) { p.line(20, 9, 30, 2, MASS[2]); p.line(21, 9, 31, 2, MASS[1]); p.line(30, 2, 37, 8, MASS[2]); p.box(17, 6, 5, 4, MASS[2]); p.box(17, 6, 2, 3, MASS[0]); p.ball(19, 23, 15, 15, [MASS[0], MASS[1], MASS[2], MASS[3], MASS[4]]); p.ball(19, 23, 11.4, 11.4, ['#fffdf0', '#f6f2dc', '#ece6ca', '#d8d0b0', '#c4bb98']); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; p.box(18.5 + Math.cos(a) * 9.4, 22.5 + Math.sin(a) * 9.4, i % 3 ? 1 : 2, i % 3 ? 1 : 2, '#4a3a2a'); } p.line(19, 23, 25, 23, '#20180f', 1); p.line(19, 23, 23, 29, '#20180f', 1); p.box(18, 22, 2, 2, '#a8322f'); p.line(12, 17, 16, 21, '#ffffff'); },
  glove(p) { const A = ['#c89468', '#a87450', '#875a3e', '#68432f', '#4a2f22']; for (let i = 0; i < 4; i++) { const x = 8 + i * 6, t = [8, 4, 3, 7][i]; p.ball(x + 2.5, t + 3, 3, 3.4, A); p.box(x, t + 3, 5, 18, A[2]); p.box(x, t + 3, 1, 17, A[1]); p.box(x + 5, t + 4, 1, 16, A[4]); } p.fill(7, 18, 32, 32, (x, y) => (x < 10 ? A[1] : x > 28 ? A[3] : A[2])); p.fill(30, 14, 39, 28, (x, y) => (Math.hypot((x - 33.5) / 3.6, 0) < 1 && y > 15 + Math.abs(x - 34) * 0.8 && y < 28 - (x - 30) * 0.6 ? A[x < 33 ? 2 : 3] : null)); for (const x of [13, 19, 25]) p.line(x, 20, x, 27, A[3]); p.box(8, 32, 23, 6, '#b8b098'); for (let x = 8; x < 31; x += 3) p.box(x, 32, 1, 6, '#8a836e'); p.box(8, 32, 23, 1, '#dcd6c0'); },
  postcard(p) { p.box(2, 7, 36, 26, '#f1ead0'); p.box(2, 7, 36, 1, '#fffbe8'); p.box(2, 32, 36, 1, '#c4ba98'); p.box(4, 9, 19, 14, '#5f9ab0'); p.box(4, 9, 19, 4, '#a8d2dc'); p.box(4, 17, 19, 6, '#33667c'); p.fill(4, 11, 23, 18, (x, y) => (y > 16 - Math.abs(Math.sin(x * 0.3)) * 4 ? '#3a6a52' : null)); p.box(9, 14, 9, 4, '#e8dcc0'); p.box(8, 13, 11, 1, '#a8322f'); p.box(6, 20, 8, 1, '#8fc4d0'); p.box(28, 9, 8, 10, '#b8413a'); p.box(29, 10, 6, 8, '#e89a80'); p.box(31, 12, 2, 4, '#7a2624'); p.box(26, 22, 10, 1, '#8a8068'); p.box(26, 25, 10, 1, '#8a8068'); p.box(26, 28, 7, 1, '#8a8068'); p.line(5, 26, 20, 26, '#4a4a78'); p.line(5, 29, 16, 29, '#4a4a78'); },
  drawing(p) { p.box(4, 3, 32, 34, '#f6f2de'); p.box(35, 4, 1, 33, '#c8c2a4'); p.fill(4, 14, 36, 36, (x, y) => (y > 15 + Math.sin(x * 0.7) * 1.6 ? (Math.floor(x + y) % 3 ? '#7fb4d0' : '#a4cee0') : null)); p.box(11, 19, 18, 11, '#e8c46a'); p.fill(9, 11, 31, 19, (x, y) => (Math.abs(x - 20) < (y - 11) * 1.3 ? '#c8504a' : null)); p.box(18, 23, 4, 7, '#7a4a30'); p.box(13, 21, 3, 3, '#3a5a8a'); p.box(24, 21, 3, 3, '#3a5a8a'); p.ball(29, 8, 3, 3, ['#ffe89a', '#ffe08a', '#f8d470', '#eac050', '#d8a838']); for (const [x, y] of [[8, 31], [31, 26], [15, 34]]) { p.box(x, y, 4, 2, '#e08a4a'); p.set(x + 4, y - 1, '#e08a4a'); p.set(x + 4, y + 2, '#e08a4a'); } p.box(6, 5, 3, 3, '#c9c2a4'); },
  float(p) { p.line(20, 0, 20, 8, '#c4b48a', 2); p.ball(20, 19, 11, 12, ['#ffa084', '#e06a50', '#c43c34', '#962828', '#6a1a1c']); p.fill(8, 19, 32, 32, (x, y) => { const nx = (x - 20) / 11, ny = (y - 19) / 12; if (nx * nx + ny * ny > 1) return null; return y < 21 ? '#2a1a18' : nx < -0.4 ? '#ffffff' : nx < 0.4 ? '#eeead6' : '#b8b49e'; }); p.line(20, 31, 20, 38, '#8a7a5a', 2); p.ball(14, 13, 2.4, 2.8, ['#ffffff', '#ffffff', '#ffe0d4', '#ffd0c0', '#ffc0b0']); p.line(22, 37, 34, 34, '#dcd8c4'); p.line(34, 34, 37, 28, '#dcd8c4'); },
  ring(p) { p.fill(4, 8, 36, 38, (x, y) => { const a = ((x - 20) / 14) ** 2 + ((y - 23) / 13) ** 2, b = ((x - 20) / 9.4) ** 2 + ((y - 23.6) / 8.6) ** 2; if (a > 1 || b < 1) return null; const l = -(x - 20) / 14 * 0.6 - (y - 23) / 13 * 0.7; const m = b < 1.35 ? -l : l; return m > 0.5 ? MASS[0] : m > 0.1 ? MASS[1] : m > -0.4 ? MASS[2] : MASS[3]; }); p.fill(13, 1, 27, 13, (x, y) => (Math.abs(x - 20) < 6.4 - Math.max(0, y - 5) * 0.85 - Math.max(0, 3 - y) ? (x < 18 ? '#e8fbff' : y < 5 ? '#b8e4f0' : x < 22 ? '#8fc8dc' : '#5f9ab4') : null)); },
  jar(p) { p.box(11, 3, 18, 6, '#b8a468'); p.box(11, 3, 18, 1, '#f0e2a4'); p.box(11, 8, 18, 1, '#6e5c30'); p.fill(7, 9, 33, 37, (x, y) => { const w = Math.min(12.4, 9.5 + (y - 9) * 0.8) - Math.max(0, y - 34) * 0.9; if (Math.abs(x - 20) > w) return null; const k = x - 20 < -w + 1.6 || x - 20 > w - 1.2; return k ? '#b4dcd8' : y < 14 ? '#cfe8e2' : y < 15 ? '#8fd0c4' : x > 25 ? '#2c6462' : x < 13 ? '#5fa89e' : '#3f847e'; }); p.box(11, 14, 2, 14, '#dcf6f0'); p.box(11, 30, 2, 2, '#dcf6f0'); p.fill(17, 21, 28, 27, (x, y) => (((x - 21) / 4) ** 2 + ((y - 24) / 2) ** 2 < 1 || (x > 24 && Math.abs(y - 24) < (x - 24) * 0.8) ? '#f0c878' : null)); p.set(19, 23, '#20180f'); p.box(16, 18, 1, 1, '#dcf6f0'); p.box(17, 16, 1, 1, '#dcf6f0'); p.box(15, 31, 10, 2, '#2c6462'); },
  ticket(p) { p.fill(1, 9, 39, 31, (x, y) => (Math.hypot(x - 1, y - 20) < 3 || Math.hypot(x - 39, y - 20) < 3 ? null : y < 10 ? '#f8eab0' : y > 29.8 ? '#a88c44' : '#e2ca7a')); for (let y = 10; y < 31; y += 3) p.box(28, y, 1, 2, '#8a7034'); p.box(5, 12, 20, 1, '#a8322f'); p.box(5, 28, 20, 1, '#a8322f'); p.fill(6, 15, 24, 26, (x, y) => (y > 25 - Math.min(9, (x - 5) * 0.8) && y < 26 ? (x < 14 ? '#8a7034' : '#6a8a94') : null)); p.rows(['.###', '#...', '#...', '###.', '#..#', '#..#', '.##.'], { '#': '#7a2624' }, 31, 16); },
  shell(p) { const A = ['#c4dcf0', '#8fb0cc', '#6484a8', '#466286', '#2e4260']; p.fill(3, 5, 37, 36, (x, y) => { const dx = x - 20, dy = 35 - y, r = Math.hypot(dx * 0.98, dy), a = Math.atan2(dx, dy); if (Math.abs(a) > 1.12 || r > 28 + Math.sin(a * 14) * 1.2) return null; const s = Math.floor((a + 1.2) * 7), q = ((a + 1.2) * 7) % 1; return q < 0.16 ? A[4] : Math.floor(r / 6) % 2 && q < 0.7 ? A[1 + (a > 0.3 ? 1 : 0)] : q < 0.4 ? A[a < 0 ? 0 : 1] : A[s > 9 ? 3 : 2]; }); p.fill(14, 32, 26, 39, (x, y) => (Math.abs(x - 20) < 6 - (y - 32) * 0.5 ? (x < 20 ? A[1] : A[3]) : null)); p.box(12, 12, 3, 1, '#ffffff'); },
  bear(p) { const A = ['#e0ac78', '#c48c5a', '#a26c42', '#7c5032', '#583824'], M = ['#f4dcb4', '#e8c898', '#d8b480', '#b8946a', '#98785a']; for (const x of [11, 29]) { p.ball(x, 7, 4.6, 4.6, A); p.ball(x, 7.4, 2.4, 2.4, M); } p.ball(20, 30, 11, 9.6, A); p.ball(20, 31, 6, 6, M); for (const x of [8, 32]) p.ball(x, 27, 4, 5.4, A); for (const x of [11, 29]) { p.ball(x, 37, 5, 3.8, A); } p.ball(20, 14, 11.6, 10.4, A); p.ball(20, 18, 5, 4, M); p.box(18, 15, 4, 2, '#2a1a14'); p.box(20, 17, 1, 2, '#2a1a14'); p.box(17, 19, 6, 1, '#5a3a2a'); p.ball(14.5, 12.5, 1.8, 1.8, ['#4a4a52', '#2a2a30', '#1a1a1e', '#141418', '#101014']); p.set(14, 11, '#ffffff'); p.line(23, 11, 27, 14, '#2a1a14'); p.line(27, 11, 23, 14, '#2a1a14'); p.line(24, 25, 24, 34, '#6a4a34'); for (let y = 25; y < 34; y += 3) p.box(23, y, 3, 1, '#6a4a34'); },
  film(p) { const A = ['#d4dcda', '#a4b0b0', '#7c8a8c', '#58666a', '#3a464a']; p.ball(19, 19, 17, 17, A); p.ball(19, 19, 14.6, 14.6, ['#6a5648', '#54443a', '#40342e', '#302824', '#241e1c']); p.ball(19, 19, 12.4, 12.4, A); for (let i = 0; i < 5; i++) { const a = i * Math.PI * 0.4 - 1.57; p.ball(19 + Math.cos(a) * 7.6, 19 + Math.sin(a) * 7.6, 3.2, 3.2, ['#30281f', '#2a231d', '#241e1a', '#1c1815', '#161311']); } p.ball(19, 19, 2.6, 2.6, ['#fff', '#e4e8e0', '#1c1815', '#1c1815', '#1c1815']); p.fill(28, 30, 40, 38, (x, y) => (y > 31 + (x - 28) * 0.1 && y < 36.6 + (x - 28) * 0.1 ? '#3a2e28' : null)); for (let x = 29; x < 40; x += 3) p.box(x, 34, 2, 2, '#d8b480'); },
  umbrella(p) { const A = ['#8a9ca4', '#5c6e78', '#42525c', '#2e3a44', '#1e272f']; p.line(20, 14, 20, 35, '#8a6242', 2); p.fill(1, 3, 39, 22, (x, y) => { const nx = (x - 20) / 18.4; if (Math.abs(nx) > 1) return null; const t = 21 - Math.sqrt(1 - nx * nx) * 17, b = 21 - Math.abs(Math.sin((x - 1.6) / 6.2 * Math.PI)) * 3; if (y < t || y > b) return null; const s = Math.floor((x - 1.6) / 6.2); return [A[1], A[2], A[1], A[2], A[3], A[4]][s] || A[3]; }); p.line(9, 9, 15, 5, A[0]); p.box(20, 1, 1, 4, '#c0a04a'); p.fill(12, 32, 22, 40, (x, y) => { const d = Math.hypot(x - 17, y - 34); return d > 2.6 && d < 5 && y > 33.6 ? '#a87450' : null; }); for (const [x, y] of [[6, 25], [32, 27], [35, 33], [9, 33]]) { p.box(x, y, 1, 2, '#8fc4d0'); p.box(x, y + 2, 2, 2, '#c8ecf2'); } },
};
export const sak = (k) => sprite('sak' + k, 42, 42, (kk) => { const p = new Pix(42, 42), q = new Pix(40, 40); ITEMS[k](q); q.selout(0.45); for (let y = 0; y < 40; y++) for (let x = 0; x < 40; x++) p.set(x + 1, y + 1, q.get(x, y)); p.draw(kk); });
// en liten rumsdörr för rutan Rummen: 0 sliten, 1 rustad, 2 rum 6
export const rumsdorr = (typ) => sprite('rumsdorr' + typ, 18, 27, (k) => {
  const D = [['#8a765c', '#66543f', '#483a2c', '#2f2720'], ['#a4d0b4', '#5f9680', '#437060', '#2c4c42'], ['#ee8a6e', '#b8342e', '#862426', '#561618']][typ];
  R(k, 0, 0, 18, 27, '#140f0c'); R(k, 1, 1, 16, 26, D[2]); R(k, 1, 1, 16, 1, D[0]); R(k, 1, 1, 1, 26, D[0]); R(k, 3, 3, 12, 24, '#140f0c'); R(k, 4, 4, 10, 23, D[1]); R(k, 4, 4, 10, 1, D[0]); R(k, 4, 4, 1, 23, D[0]); R(k, 13, 5, 1, 22, D[3]);
  for (const y of [7, 17]) { R(k, 6, y, 6, 7, D[2]); R(k, 6, y, 6, 1, D[3]); R(k, 6, y + 6, 6, 1, D[0]); } R(k, 11, 15, 2, 2, typ ? '#fff2b4' : '#8c7a4c');
  if (!typ) { R(k, 7, 5, 1, 4, D[3]); R(k, 8, 20, 4, 1, D[3]); R(k, 5, 24, 3, 1, D[3]); }
});
