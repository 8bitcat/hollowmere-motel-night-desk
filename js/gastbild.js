// Gästernas utseende (omritningen dec 2026): huvud, kropp och hand ritade i full upplösning, 80×156 bildpunkter.
// u = storlek på huvud och hand (1 = vid disken, 1.5 = förstoringsglaset); allt räknas om till hela bildpunkter.
import { Pix, ramp, mix } from './kit.js';
import { SKIN, HAIR, EYES, COAT } from './gfx.js';

const WEED = ['#8fc06a', '#5f9a4a', '#437a38', '#2c5630'];
const vrid = (L) => (L.style * 13 + L.coat * 31 + L.skin * 7 + (L.glasses ? 5 : 0) + (L.beard ? 3 : 0)) >>> 0;   // ansiktets form; samma på fotot

export function headTo(p, g, L, ox, oy, u, st = {}) {
  const S = ramp(SKIN[L.skin]), H = ramp(HAIR[L.hair], 0.34), v = vrid(L), fem = !L.beard && (L.style === 1 || L.style === 3);
  const B = (x, y, w, h, c) => p.box(ox + x * u, oy + y * u, w * u, h * u, c);
  const F = (x0, y0, x1, y1, fn) => p.fill(ox + x0 * u, oy + y0 * u, ox + x1 * u, oy + y1 * u, (x, y) => fn((x - ox) / u, (y - oy) / u));
  const M = (x, y, w, h, c) => { B(x, y, w, h, c); B(24 - x - w, y, w, h, c); };   // spegelvänt par
  const jaw = [2.7, 2.1, 3.4, 2.4][v % 4], bw = [11.6, 11, 11.8, 11.3][(v >> 1) % 4];
  const hw = (y) => (y < 0.4 || y > 26 ? 0 : y < 9 ? bw * Math.sqrt(Math.max(0, 1 - ((9 - y) / 8.8) ** 2)) : y < 14 ? bw : bw * Math.max(0, 1 - ((y - 14) / 12.2) ** jaw));
  const hs = (x, y) => { const k = (Math.floor(x * 1.3 + y * 0.35) % 5 + 5) % 5, l = -(x - 12) / 12 * 0.6 - (y - 4) / 16 * 0.5; return l > 0.36 && k !== 2 ? H[k === 0 ? 0 : 1] : k === 3 ? H[4] : l > -0.2 ? H[2] : l > -0.5 ? H[3] : H[4]; };

  // håret bakom huvudet
  if (L.style === 1) F(-3, -2, 27, 37, (x, y) => { const w = y < 8 ? 13 * Math.sqrt(Math.max(0, 1 - ((8 - y) / 9.6) ** 2)) : 13 + (y - 8) * 0.05; if (Math.abs(x - 12) > w || y > 35 - Math.abs(Math.sin(x * 1.1)) * 3) return null; return Math.floor(x) % 3 === 0 ? H[4] : x < 5 ? H[2] : H[3]; });
  if (L.style === 3) { F(6, -7, 18, 2, (x, y) => { const nx = (x - 12) / 5.2, ny = (y + 2.6) / 4.2; if (nx * nx + ny * ny > 1) return null; const l = -nx * 0.6 - ny * 0.7; return l > 0.5 ? H[0] : l > 0.1 ? H[1] : l > -0.4 ? H[2] : H[4]; }); B(8, 0.4, 8, 1, H[4]); }
  // öron
  M(-1.2, 10.5, 2.4, 5.5, S[2]); B(-1.2, 10.5, 1, 4, S[1]); M(-0.2, 12, 1, 2.6, S[4]); B(23.4, 10.5, 1.8, 5.5, S[3]);
  // ansiktet
  F(0, 0, 24, 27, (x, y) => { const w = hw(y); if (Math.abs(x - 12) > w) return null; const l = -(x - 12) / bw * 0.62 - (y - 13) / 13 * 0.34; return l > 0.52 ? S[0] : l > 0.24 ? S[1] : l > -0.3 ? S[2] : l > -0.62 ? S[3] : S[4]; });
  // kinderna och skuggan under pannan
  const rod = mix(S[2], '#b0503c', 0.22); B(3.6, 15.4, 3.4, 1.6, rod); B(17, 15.4, 3.2, 1.6, mix(S[3], '#a04838', 0.2));
  M(3.4, 8, 7, 1, S[3]);
  if (v % 5 === 0) { M(4, 14.4, 4, 0.8, S[3]); M(6.2, 18, 1, 2.4, S[3]); }            // trötta gäster
  if (v % 7 === 2) { B(6, 3.6, 11, 0.7, S[3]); B(7, 5.2, 9, 0.7, S[3]); }              // rynkor i pannan
  // ögonen: fransar, vita, iris (färgen jämförs med fotot), pupill och en glimt
  if (st.blink) { M(4, 10, 6, 2, S[3]); M(4, 12, 6, 1, S[5]); } else {
    const milk = g.milk && !st.photo, ec = st.glow ? '#dff58a' : milk ? '#d3ddd6' : EYES[L.eyes], vit = st.glow ? '#f6ffd6' : milk ? '#eef3ec' : '#f1efe0';
    M(4, 10, 6, 3, vit); B(4, 10, 6, 1, st.glow ? vit : mix(vit, '#6a7a78', 0.4)); B(14, 10, 6, 1, st.glow ? vit : mix(vit, '#6a7a78', 0.4));
    M(6, 10, 3, 3, ec); if (!milk && !st.glow) { M(6, 12, 3, 1, mix(ec, '#fff0c0', 0.32)); M(7, 10.6, 1.2, 1.8, '#14161a'); B(6, 10, 1, 1, '#ffffff'); B(15, 10, 1, 1, '#ffffff'); }
    if (milk) M(6, 10, 3, 1, '#a9b8b1');
    M(4, 9, 6, 1, S[5]); M(3.4, 10, 0.8, 1, S[5]); M(4, 12.4, 0.8, 0.8, S[2]); M(5, 13, 4, 0.8, S[3]);
    if (fem) { M(3, 9, 1, 1, S[5]); }
  }
  // ögonbryn
  const br = L.hair === 5 || L.hair === 2 ? H[3] : H[4], arg = v % 3;
  if (fem) { M(4, 6.4, 5, 0.9, br); M(3.2, 7.2, 1.2, 0.8, br); } else { M(3.4, 6.6, 6.2, 1.5, br); if (arg === 1) M(8.6, 7.6, 1.6, 0.9, br); if (arg === 2) M(3, 7.6, 1.4, 0.9, br); }
  // näsan
  const nb = (v >> 2) % 3 === 0 ? 1 : 0;
  B(13, 9.4, 1, 4, S[3]); B(13.4, 13, 1.2 + nb, 3.6, S[3]); B(11, 10.6, 1, 4, S[1]); B(10.6 - nb, 14.6, 2, 1.6, S[0]); B(9.6 - nb, 16.6, 5.2 + nb * 2, 0.9, S[4]); B(9.6 - nb, 16, 1, 1, S[3]);
  // skägg och mustasch
  if (L.beard) F(-1, 11, 25, 29, (x, y) => { const d = Math.abs(x - 12), w = y > 25 ? 7 * Math.sqrt(Math.max(0, 1 - ((y - 25) / 3) ** 2)) : hw(Math.min(y, 24.6)) + (y > 18 ? 0.9 : 0.2); if (d > w) return null; const kant = d > 9.4 ? 11 : d > 6.4 ? 16.4 : 17.4; if (y < kant || (y > 20 && y < 21.6 && d < 3.4)) return null; return hs(x, y - 13); });
  // munnen
  const mun = mix(S[5], '#4a1c1c', 0.5), lapp = fem ? mix(S[2], '#a23a34', 0.55) : mix(S[3], '#9a4a40', 0.35);
  if (st.talk && g.teeth) {
    F(3.6, 17.6, 20.4, 25.4, (x, y) => { const e = ((x - 12) / 8.4) ** 2 + ((y - 21.4) / 4) ** 2; if (e > 1) return null; return e > 0.82 ? S[5] : '#200a0c'; });
    for (let i = 0; i < 7; i++) { const x = 5.2 + i * 2, d = Math.abs(i - 3) * 0.4; B(x, 18.2 + d, 1.2, 2.6 - d * 0.5, '#f4efdc'); B(x + 0.8, 22.4 - d * 0.3, 1.2, 2.2 - d * 0.5, '#d9d2ba'); }
  } else if (st.talk) { B(8, 19, 8, 1, mun); B(8, 20, 8, 3, '#2a1012'); B(9, 20, 6, 1, '#ece6d2'); B(10, 22, 4, 1, '#8c4040'); B(9, 23, 6, 1, lapp); } else {
    const w = 3.2 + ((v >> 3) % 3) * 0.6; B(12 - w, 19.8, w * 2, 1, mun); B(12 - w + 1, 19, w * 2 - 2, 0.9, lapp); B(12 - w + 1, 20.8, w * 2 - 2, 1, mix(lapp, S[1], 0.4));
    if (!L.beard) B(10, 22.6, 4, 0.8, S[3]);
  }
  // håret framför
  const oh = (x, y, e = 1) => { const w = y < 8 ? (bw + e) * Math.sqrt(Math.max(0, 1 - ((8.4 - y) / (9.4 + e * 0.4)) ** 2)) : bw + e; return Math.abs(x - 12) <= w; };
  if (L.style === 0) F(-2, -2, 26, 13, (x, y) => { if (!oh(x, y, 1.1)) return null; const d = Math.abs(x - 12), rand = x < 8 ? 3.4 + (8 - x) * 0.55 : 4 + (x - 8) * 0.16; return y < rand || (d > bw - 0.9 && y < 11.6) ? hs(x, y) : null; });
  if (L.style === 1) F(-2, -2, 26, 26, (x, y) => { if (!oh(x, y, 1.3)) return null; const d = Math.abs(x - 11), rand = 2.4 + (d / 11) ** 2.2 * 12; return y < rand || d > bw - 0.6 + (y > 14 ? (y - 14) * 0.12 : 0) ? hs(x, y * 0.6) : null; });
  if (L.style === 2) { F(-2, 7, 26, 15.5, (x, y) => (oh(x, y, 0.8) && Math.abs(x - 12) > bw - 1.6 && (y > 7.6 || Math.abs(x - 12) > bw) ? hs(x, y) : null)); B(7, 2, 5, 1, S[0]); B(6, 3, 3, 1, '#fff1d6'); F(4, 0, 20, 3, (x, y) => (Math.floor(x) % 4 === 1 && y < 2.2 && y > 0.7 ? H[3] : null)); }
  if (L.style === 3) F(-2, -2, 26, 12, (x, y) => { if (!oh(x, y, 0.8)) return null; const d = Math.abs(x - 12), rand = 5 - (1 - d / 12) * 1.6; return y < rand || (d > bw - 1 && y < 10) ? hs(x + (x < 12 ? y : -y) * 0.7, y) : null; });
  if (L.style === 4) {
    const K = ramp(mix(COAT[(L.coat + 3) % COAT.length], '#1a1a1c', 0.25), 0.26);
    F(-2, 5, 26, 12.4, (x, y) => (oh(x, y, 0.8) && Math.abs(x - 12) > bw - 1.2 ? hs(x, y) : null));
    F(0, 4, 24, 8, (x, y) => (Math.abs(x - 12) < hw(y) && y < 6.8 ? S[y < 5.6 ? 4 : 3] : null));
    F(1, -7, 23, 3, (x, y) => { const d = Math.abs(x - 12), top = -5.4 + (d < 4 ? (4 - d) * 0.35 : 0) + Math.max(0, d - 7) * 0.7; if (y < top || d > 9.8 + y * 0.06) return null; const l = -(x - 12) / 10; return l > 0.55 ? K[0] : l > 0.2 ? K[1] : l > -0.3 ? K[2] : l > -0.7 ? K[3] : K[4]; });
    F(1.8, -0.4, 22.2, 2.6, (x) => (x < 6 ? '#8a3230' : x < 17 ? '#6b2224' : '#4a181a'));
    F(-4, 2, 28, 6, (x, y) => { const e = ((x - 12) / 15.4) ** 2 + ((y - 3.6) / 1.9) ** 2; return e > 1 ? null : y < 3 ? K[1] : y < 4.2 ? K[2] : K[4]; });
  }
  // glasögonen: tunna silverbågar med en glimt
  if (L.glasses) { const fr = '#aeb8b4', fd = '#5e6a6a'; M(3, 8.2, 8, 0.9, fr); M(3, 13.6, 8, 0.9, fd); M(2.6, 9, 0.9, 4.8, fr); M(10.4, 9, 0.9, 4.8, fr); B(11, 9.6, 2, 0.9, fr); B(4, 9.2, 1.4, 1, '#ffffff'); B(14, 9.2, 1.4, 1, '#ffffff'); M(0, 9.6, 2.8, 0.8, fd); }
  // vått hår och droppar i ansiktet
  if (g.drip && !st.photo) { for (const [x, y, l] of [[3, 13, 3], [19, 8, 4], [7, 24, 3], [15, 25, 2]]) { B(x, y, 1, l, '#6fb3a6'); B(x, y + l, 1, 1, '#c8ece2'); } M(4, 1, 1, 3, '#9fd0c6'); }
  // sjögräs i håret
  if (g.weed && !st.photo) {
    const strå = (x, y, l, s) => { for (let i = 0; i < l; i++) { const xx = x + Math.sin(i * 0.55 + s) * 1.3; B(xx, y + i, 1.6, 1, WEED[i < 2 ? 1 : i % 4 === 0 ? 0 : 2]); if (i % 3 === 1) B(xx + (i % 2 ? -1.6 : 1.6), y + i, 1.6, 1, WEED[i % 2 ? 0 : 3]); } };
    strå(0.4, 1, 17, 0); strå(4.6, -1, 8, 2); strå(17.6, -1, 11, 1); strå(22, 2, 19, 3); strå(12, -2, 5, 4);
  }
}

// kroppen: rock i fyra modeller, skjorta, slips, halsduk eller polokrage
export function bodyTo(p, g, L, by) {
  const C = ramp(COAT[L.coat], 0.24), S = ramp(SKIN[L.skin]), v = vrid(L), typ = (L.coat * 5 + L.style * 3 + L.skin) % 4, H = p.h;
  const acc = ramp(['#8e3a34', '#b59a4c', '#3f6a78', '#5d7048', '#7a5a7c'][v % 5]), shirt = ['#fbf6e2', '#e8e6d0', '#d3d6c2', '#a9b2a6', '#7f8a84', '#4a5450'];
  p.fill(33, by - 9, 47, by + 10, (x, y) => (y < by - 1 ? S[4] : x < 37 ? S[3] : x < 43 ? S[3] : S[4]));   // halsen, i skugga under hakan
  const hw = (y) => { const t = y - by; return t < 0 ? 0 : Math.min(27.4, 11 + 16.4 * Math.sqrt(Math.min(1, t / 13))) + Math.min(1.4, t * 0.015); };
  const tone = (x, y) => { const w = hw(y), l = -(x - 40) / w * 0.62 + (y - by < 7 ? 0.22 : 0) - (y - by) / 400; return l > 0.56 ? C[1] : l > -0.24 ? C[2] : l > -0.5 ? C[3] : C[4]; };
  p.fill(10, by, 70, H, (x, y) => (Math.abs(x - 40) <= hw(y) ? tone(x, y) : null));
  // ärmarna: söm och veck
  for (let y = by + 15; y < H; y++) { const t = y - by, w = 18.6 - Math.min(2, t * 0.03); p.set(40 - w, y, C[4]); p.set(40 - w - 1, y, C[3]); p.set(39 + w, y, C[5]); p.set(38 + w, y, C[3]); if (t > 18) p.set(40 - w + 1, y, C[1]); }
  for (const [x, y, l] of [[16, 30, 5], [17, 44, 4], [59, 34, 6], [62, 50, 5], [15, 62, 5]]) for (let i = 0; i < l; i++) { p.set(x + i, by + y + Math.floor(i / 2), C[3]); p.set(x + i, by + y + 1 + Math.floor(i / 2), C[1]); }
  p.fill(21, by + 1, 34, by + 3, (x, y) => (Math.abs(x - 40) <= hw(y) - 2 ? C[0] : null));   // ljuset på axeln
  if (typ === 2) {   // stickad tröja med polokrage under öppen rock
    const K = ramp(mix(acc[2], '#6a6250', 0.35), 0.3);
    p.fill(30, by, 50, H, (x, y) => (Math.abs(x - 40) < 6.4 + (y - by) * 0.05 ? (Math.floor(x) % 3 === 0 ? K[3] : (Math.floor(y) % 6 === 0 && x < 40 ? K[1] : K[2])) : null));
    p.fill(31, by - 6, 49, by + 4, (x, y) => (Math.abs(x - 40) < 8 + (y > by + 1 ? -1 : 0) ? (Math.floor(x) % 2 ? K[2] : K[x < 40 ? 1 : 3]) : null)); p.box(32, by - 6, 16, 1, K[0]); p.box(33, by + 3, 14, 1, K[4]);
    for (let y = by + 2; y < H; y++) { const w = 6.4 + (y - by) * 0.05 + Math.max(0, 7 - (y - by) * 0.35); p.box(40 - w - 3, y, 3, 1, C[1]); p.set(40 - w, y, C[5]); p.box(40 + w, y, 3, 1, C[3]); p.set(39 + w, y, C[5]); }
  } else {
    // skjortan och slaget
    const djup = typ === 1 ? 18 : typ === 3 ? 12 : 34;
    p.fill(28, by - 2, 52, by + djup, (x, y) => { const w = 9.5 * (1 - (y - by) / djup); return Math.abs(x - 40) < w ? (x < 38 ? shirt[1] : x < 43 ? shirt[2] : shirt[3]) : null; });
    if (typ < 2) { p.fill(36, by + 3, 44, by + djup - 1, (x, y) => { const t = y - by - 3, w = t < 4 ? 2.4 - t * 0.2 : 1.6 + Math.min(1.8, (t - 4) * 0.09), k = 9.5 * (1 - (y - by) / djup) - 0.4; return Math.abs(x - 40) < Math.min(w, k) ? (Math.floor(y + x) % 7 === 0 ? acc[0] : x < 40 ? acc[2] : acc[3]) : null; }); }
    p.fill(31, by - 3, 49, by + 5, (x, y) => { const d = Math.abs(x - 40), t = y - by + 3; return d > 2 + t * 0.55 && d < 7.6 && t < 7 - (d - 5) * 0.4 ? (x < 40 ? shirt[0] : shirt[2]) : null; });
    for (let y = by; y < by + djup + 2; y++) { const w = 9.5 * (1 - (y - by) / djup), b = Math.min(8, 3 + (y - by) * 0.45) * (y > by + djup * 0.72 ? Math.max(0.2, (by + djup + 2 - y) / (djup * 0.3)) : 1); for (let i = 0; i < b; i++) { p.set(39 - w - i, y, i > b - 1.2 ? C[4] : i < 1 ? C[0] : C[1]); p.set(40 + w + i, y, i > b - 1.2 ? C[5] : i < 1 ? C[1] : C[3]); } }
    for (let y = by + djup; y < H; y++) { p.set(40, y, C[5]); p.set(39, y, C[3]); p.set(41, y, C[1]); }
    const kn = (x, y) => { p.box(x, y, 3, 3, '#9a7c34'); p.box(x, y, 2, 2, '#d9bd62'); p.set(x, y, '#fbeeb0'); p.box(x, y + 3, 3, 1, C[4]); };
    if (typ === 1) { for (const t of [26, 42, 72, 88]) { kn(33, by + t); kn(45, by + t); } p.fill(13, by + 56, 67, by + 63, (x, y) => (Math.abs(x - 40) < 19 ? (y < by + 57.5 ? C[1] : y > by + 61.5 ? C[5] : C[3]) : null)); p.box(36, by + 55, 9, 9, '#8f7634'); p.box(37, by + 56, 7, 7, '#d0b458'); p.box(39, by + 58, 3, 3, C[4]); for (const s of [-1, 1]) p.fill(20, by + 1, 60, by + 14, (x, y) => { const d = (x - 40) * s; return d > 8 && d < 17 && y - by < 13 - (d - 8) && y - by > (d - 8) * 0.3 ? (s < 0 ? C[1] : C[3]) : null; }); } else for (const t of [djup + 6, djup + 20, djup + 34, djup + 48]) kn(36, by + t);
    if (typ === 3) {   // halsduk
      p.fill(28, by - 6, 52, by + 7, (x, y) => { const d = Math.abs(x - 40), t = y - by + 6; return d < 10.5 - Math.abs(t - 6) * 0.35 && t > 1 + (1 - d / 11) * 1.6 ? (Math.floor(x + y * 0.6) % 6 === 0 ? acc[0] : t < 5 ? acc[1] : t < 9 ? acc[2] : acc[3]) : null; });
      p.fill(43, by + 4, 53, by + 40, (x, y) => { const w = 3.8, m = 47 + Math.sin((y - by) * 0.12); return Math.abs(x - m) < w && !(y > by + 36 && Math.floor(x) % 2) ? (Math.floor(y) % 9 < 2 ? acc[0] : x < m - 1 ? acc[2] : acc[3]) : null; });
    }
  }
  // ficka på vänster sida
  p.box(24, by + 50, 9, 1, C[1]); p.box(24, by + 51, 9, 3, C[3]); p.box(24, by + 54, 9, 1, C[5]);
  if (g.drip) {   // genomblöt: mörka stråk och droppar
    for (const [x, y, l] of [[18, 8, 26], [23, 20, 30], [30, 34, 22], [51, 12, 30], [57, 26, 34], [63, 10, 20], [46, 44, 24], [15, 40, 30], [35, 60, 20]]) for (let i = 0; i < l; i++) { const c = p.get(x, by + y + i); if (c) p.set(x, by + y + i, mix(c, '#1c4a4c', 0.55)); const e = p.get(x + 1, by + y + i); if (e && i % 5 < 3) p.set(x + 1, by + y + i, mix(e, '#5f9a8c', 0.35)); }
    for (const [x, y] of [[18, 30], [23, 48], [51, 40], [57, 58], [30, 54], [63, 30], [15, 66], [46, 66], [26, 14], [54, 8]]) { p.box(x, by + y, 1, 2, '#7fc4b6'); p.box(x - 0, by + y + 2, 2, 2, '#a9e2d6'); p.set(x, by + y + 2, '#eafff8'); }
  }
  if (g.weed) for (const [x, y, l, s] of [[21, 3, 22, 0], [26, 1, 12, 2], [56, 3, 26, 1], [52, 1, 10, 3]]) for (let i = 0; i < l; i++) { const xx = Math.round(x + Math.sin(i * 0.5 + s) * 1.6); p.box(xx, by + y + i, 2, 1, WEED[i % 4 === 0 ? 0 : i % 4 === 1 ? 1 : 2]); if (i % 4 === 2) p.box(xx + (i % 8 === 2 ? -2 : 2), by + y + i, 2, 1, WEED[1]); }
}

// handen på disken: 36×20 vid u = 1. Fingrarna räknas, så varje finger har samma bredd, nagel och en mörk springa.
export function handTo(p, g, u) {
  const L = g.look, S = ramp(SKIN[L.skin]), C = ramp(COAT[L.coat], 0.24), n = g.fingers, fw = 4, tot = n * 5 - 1, x0 = 18 - tot / 2;
  const B = (x, y, w, h, c) => p.box(x * u, y * u, w * u, h * u, c);
  B(5, 0, 26, 5, C[2]); B(5, 0, 5, 5, C[1]); B(26, 0, 5, 5, C[3]); B(5, 3.6, 26, 1.6, C[4]); B(6, 5, 24, 1.4, '#e8e6d0'); B(22, 5, 8, 1.4, '#a9b2a6');
  B(x0 - 0.4, 7, tot + 0.8, 5, S[2]); B(x0 + 0.8, 6.2, tot - 1.6, 1.4, S[1]); B(x0, 7.4, 3, 3, S[1]); B(x0 + tot - 3, 7, 3.4, 5, S[3]);
  for (let f = 0; f < n; f++) {
    const x = x0 + f * 5, m = Math.abs(f - (n - 1) / 2) / ((n - 1) / 2), len = 7.4 - m * m * 2.2;
    if (f) B(x - 1, 9.4, 1, len + 0.6, S[5]);
    B(x, 11, fw, len, S[2]); B(x, 11, 1, len, S[1]); B(x + fw - 1, 11, 1, len, S[3]); B(x, 9.6, fw, 0.9, S[1]); B(x, 10.6, fw, 0.8, S[3]);
    B(x + 0.8, 11 + len - 2.6, 2.4, 1.8, g.frost ? '#d9f2fa' : mix(S[0], '#f2c4b0', 0.35)); B(x, 11 + len - 0.7, fw, 0.7, S[4]);
    if (g.frost) { B(x, 11 + len - 3.4, fw, 1, '#a9d6e4'); B(x + 0.4, 11 + len - 1.4, 3, 1.4, '#f2fcff'); B(x + (f % 2 ? 0.4 : 2.4), 11 + len - 5, 1, 1.6, '#cfeaf4'); }
  }
  if (g.frost) for (const [x, y] of [[x0 + 2, 8], [x0 + 7, 7.4], [x0 + 13, 8.6], [x0 + tot - 4, 7.8]]) { B(x, y, 2.4, 0.9, '#e6f8fd'); B(x + 0.8, y - 0.8, 0.9, 2.4, '#bfe2ee'); }
  if (g.ring) { const x = x0 + (n - 2) * 5, G = g.ring === 2 ? ['#b8f2d0', '#4fae7c', '#2a6e4c'] : ['#fff3b0', '#f0c23a', '#a8781c']; B(x - 0.6, 12.6, fw + 1.2, 1.8, G[1]); B(x - 0.6, 14, fw + 1.2, 0.8, G[2]); B(x + 0.8, 11.8, 2, 1.8, G[0]); }
}
