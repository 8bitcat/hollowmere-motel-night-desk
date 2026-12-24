// Ett motellrum i genomskärning (rutan Inreda rummet): tapet, fönster mot sjön, byrå och de åtta sakerna i fyra nivåer.
// Samma ritverktyg, valnöt och mässing som receptionen (scen.js). En bildpunkt är en bildpunkt.
import { sprite } from './gfx.js';
import { Pix, mix, ramp } from './kit.js';

export const RUM_W = 214, RUM_H = 86;
const GOLV = 60;                                                                          // golvlisten
const TRA = ['#8a6242', '#6d4a32', '#573a28', '#443020', '#33241a', '#1f1610'];
const MASS = ['#fbeeb2', '#e0c668', '#c0a04a', '#8c6e2e', '#5c461c'];
// rummens egen färg: [tapet, textil]
const TON = { 1: ['#34463c', '#7a8c5a'], 2: ['#2e4450', '#4f7f9a'], 3: ['#4a4030', '#b08a44'], 4: ['#443440', '#8a5a86'], 5: ['#3a4a34', '#6f9a5a'], 6: ['#46262a', '#a8322f'], 7: ['#4a3630', '#b8705a'], 8: ['#28444a', '#4f9a94'] };
// nivåernas trä och tyg: 1 enkel furu och grått, 2 målat, 3 valnöt, 4 valnöt med mässing
const VIRKE = ['', '#8c7656', '#7d8a78', '#6d4a32', '#5e3424'];
const tyg = (rum, n) => [null, mix(TON[rum][1], '#8a8672', 0.7), mix(TON[rum][1], '#8a8672', 0.3), TON[rum][1], mix(TON[rum][1], '#d8604a', 0.12)][n];

function skal(k, rum) {
  const W = RUM_W, p = new Pix(W, RUM_H), bas = TON[rum][0], mork = mix(bas, '#0e1618', 0.18), ljus = mix(bas, '#d8c894', 0.14), blad = mix(bas, '#d8c894', 0.24);
  p.box(0, 0, W, GOLV, bas);
  for (let x = 4; x < W; x += 16) p.box(x, 0, 8, GOLV, mork);
  for (let y = 9, r = 0; y < GOLV - 8; y += 13, r++) for (let x = (r % 2 ? 0 : 8); x < W; x += 16) { p.set(x, y, blad); p.box(x - 1, y + 1, 3, 1, blad); p.set(x, y + 2, ljus); p.set(x, y + 3, ljus); }
  p.box(0, 0, W, 2, TRA[4]); p.box(0, 2, W, 1, TRA[2]); p.box(0, 3, W, 2, mix(bas, '#0c1212', 0.45));
  p.box(0, GOLV - 5, W, 5, TRA[3]); p.box(0, GOLV - 5, W, 1, TRA[1]); p.box(0, GOLV - 1, W, 1, TRA[5]);
  for (let y = GOLV, i = 0; y < RUM_H; i++) { const h = 4 + i, a = mix(i % 2 ? '#573b29' : '#4e3525', '#1a120e', i * 0.05); p.box(0, y, W, h, a); p.box(0, y, W, 1, mix(a, '#c08a58', 0.16)); p.box(0, y + h - 1, W, 1, mix(a, '#0c0806', 0.5)); for (let x = (i * 37) % 60; x < W; x += 62) p.box(x, y + 1, 1, h - 1, mix(a, '#0c0806', 0.5)); y += h; }
  // fönstret: natten över sjön
  p.box(63, 10, 36, 32, TRA[2]); p.box(63, 10, 36, 1, TRA[0]); p.box(98, 11, 1, 31, TRA[4]); p.box(65, 12, 32, 27, '#15273a'); p.box(65, 20, 32, 6, '#1c364a'); p.box(65, 25, 32, 5, '#274a5a');
  p.ball(89, 17, 3, 3, ['#eef0d4', '#eef0d4', '#eef0d4', '#b8c4b0', '#b8c4b0']); for (const [x, y] of [[68, 15], [74, 18], [79, 14], [95, 23]]) p.set(x, y, '#a9bcc4');
  for (let x = 65; x < 97; x++) p.box(x, 28 - Math.round(2 * Math.sin(x * 0.2) + Math.sin(x * 0.53)), 1, 4, '#0c1a1e');
  p.box(65, 31, 32, 8, '#1d4450'); p.box(65, 31, 32, 1, '#2c5a62'); for (const [x, y, w] of [[68, 34, 7], [85, 33, 8], [87, 36, 5], [73, 37, 9]]) p.box(x, y, w, 1, '#5f8f8a');
  p.box(80, 12, 2, 27, TRA[3]); p.box(80, 12, 1, 27, TRA[1]); p.box(65, 25, 32, 1, TRA[3]); p.box(61, 40, 40, 3, TRA[2]); p.box(61, 40, 40, 1, TRA[0]); p.box(61, 43, 40, 1, mix(bas, '#0c1212', 0.5));
  // byrån, sliten från början
  p.box(9, 46, 30, 21, TRA[5]); p.box(10, 47, 28, 18, TRA[2]); p.box(8, 45, 32, 3, TRA[1]); p.box(8, 45, 32, 1, TRA[0]); p.box(37, 48, 1, 17, TRA[4]);
  for (const y of [50, 58]) { p.box(12, y, 24, 6, TRA[3]); p.box(12, y, 24, 1, TRA[4]); p.box(12, y + 5, 24, 1, TRA[1]); p.box(23, y + 2, 3, 2, MASS[3]); }
  p.box(8, 67, 33, 1, 'rgba(10,8,6,0.45)');
  p.draw(k);
}
const skugga = (p, x, y, w) => p.box(x, y, w, 2, 'rgba(10,8,6,0.45)');
// p = hela rummet, n = nivå 1–4, r = rummet. Varje sak får sin egen buffert och sel-out-kontur.
const SAKER = {
  rug(p, n, r) {
    const T = ramp(tyg(r, n)), hw = [0, 24, 29, 33, 36][n], hh = [0, 5, 6, 7, 7.6][n], F = n >= 4 ? ramp(MASS[2]) : ramp('#c9bc98');
    p.fill(40, 66, 126, 85, (x, y) => { const q = n < 3 ? Math.max(Math.abs(x - 82) / hw, Math.abs(y - 75) / hh) : ((x - 82) / hw) ** 2 + ((y - 75) / hh) ** 2; if (q > 1) return null; if (n === 1) return Math.floor(x / 5) % 2 ? T[3] : T[2]; if (n === 2) return q > 0.82 ? F[3] : Math.floor(y) % 4 < 2 ? T[2] : T[3]; return q > 0.84 ? F[1] : q > 0.68 ? T[3] : q > 0.6 ? F[2] : q < 0.16 ? F[n > 3 ? 1 : 2] : T[2]; });
    if (n < 3) for (let y = 75 - hh + 1; y < 75 + hh; y += 2) { p.box(82 - hw - 2, y, 2, 1, F[2]); p.box(82 + hw, y, 2, 1, F[3]); }
    if (n === 4) for (const x of [60, 70, 94, 104]) { p.box(x - 1, 74, 3, 1, F[1]); p.box(x, 73, 1, 3, F[1]); }
  },
  bed(p, n, r) {
    const V = ramp(VIRKE[n]), T = ramp(tyg(r, n)), L = ramp('#d8d2ba'), gy = [0, 40, 35, 30, 26][n];
    p.box(196, gy, 7, 70 - gy, V[2]); p.box(196, gy, 2, 70 - gy, V[1]); p.box(202, gy + 1, 1, 69 - gy, V[4]); p.box(195, gy - 2, 9, 3, V[1]); p.box(195, gy - 2, 9, 1, V[0]);
    p.box(134, n > 2 ? 46 : 50, 5, n > 2 ? 24 : 20, V[2]); p.box(134, n > 2 ? 46 : 50, 1, n > 2 ? 24 : 20, V[0]); p.box(138, 51, 1, 19, V[4]);
    if (n === 4) { for (const [x, y] of [[197, gy - 6], [134, 42]]) { p.ball(x + 2.5, y + 2, 2.5, 2.5, MASS); } p.box(198, gy + 6, 3, 14, V[3]); }
    p.box(139, 60, 57, 6, V[3]); p.box(139, 60, 57, 1, V[1]); p.box(139, 65, 57, 1, V[4]);
    p.box(139, 52, 57, 8, L[2]); p.box(139, 58, 57, 2, L[3]);                                 // madrassen
    p.box(139, 49, 41, 9, T[2]); p.box(139, 49, 41, 2, T[1]); p.box(139, 56, 41, 2, T[3]); p.box(174, 49, 6, 9, L[1]); p.box(174, 56, 6, 2, L[3]);
    if (n === 2) for (let x = 144; x < 172; x += 8) p.box(x, 49, 2, 9, T[1]);
    if (n >= 3) { p.box(139, 58, 41, 4, T[3]); for (let x = 141; x < 173; x += 8) for (const y of [52, 55]) { p.set(x + (y > 53 ? 4 : 0), y, T[0]); p.set(x + 1 + (y > 53 ? 4 : 0), y, T[4]); } }
    if (n === 4) { p.box(139, 61, 41, 1, MASS[2]); for (let x = 140; x < 180; x += 3) p.set(x, 62, MASS[1]); }
    p.ball(188, 49, 7.6, n > 2 ? 4.8 : 3.8, L); if (n >= 3) { p.ball(181, 48, 5, 4.4, n > 3 ? MASS : T); }
  },
  curtain(p, n, r) {
    const T = ramp(tyg(r, n)), S = n >= 3 ? MASS : ramp(VIRKE[1]), bot = [0, 40, 44, 54, 56][n], w = [0, 6, 8, 9, 11][n];
    p.box(57, 7, 48, 2, S[2]); p.box(57, 7, 48, 1, S[1]); if (n >= 3) for (const x of [56, 105]) p.ball(x, 8, 2, 2, MASS);
    for (const s of [0, 1]) for (let y = 9; y < bot; y++) { const inn = n >= 3 && y > 34 && y < 40 ? 3 : n >= 3 ? Math.round(Math.abs(y - 37) / 9) : 0, ww = n >= 3 ? Math.max(4, w - 3 + inn) : w; for (let j = 0; j < ww; j++) p.set(s ? 104 - j : 58 + j, y, T[(j + (s ? 1 : 0)) % 4 === 0 ? 1 : (j % 4 === 2 ? 3 : 2)]); if (n >= 3 && y >= 36 && y < 38) for (let j = 0; j < ww; j++) p.set(s ? 104 - j : 58 + j, y, MASS[y > 36 ? 3 : 1]); }
    if (n === 4) for (let x = 58; x < 105; x++) { const d = 6 + Math.round(Math.abs(Math.sin(x * 0.27)) * 3); p.box(x, 9, 1, d, T[x % 4 === 0 ? 3 : x % 4 === 2 ? 1 : 2]); p.set(x, 9 + d, MASS[1]); }
    if (n === 2) for (const s of [58, 97]) p.box(s, bot - 3, w, 1, T[0]);
  },
  painting(p, n, r) {
    const [x, y, w, h] = [0, [160, 18, 16, 12], [156, 15, 24, 16], [152, 12, 32, 20], [148, 9, 40, 23]][n], R0 = n === 4 ? MASS : ramp(VIRKE[n]), b = n === 4 ? 3 : n === 1 ? 1 : 2;
    p.box(x, y, w, h, R0[2]); p.box(x, y, w, 1, R0[0]); p.box(x, y, 1, h, R0[1]); p.box(x, y + h - 1, w, 1, R0[4]); p.box(x + w - 1, y + 1, 1, h - 1, R0[3]);
    const ix = x + b, iy = y + b, iw = w - b * 2, ih = h - b * 2, m = iy + Math.round(ih * 0.6);
    p.box(ix, iy, iw, ih, '#d8a878'); p.box(ix, iy, iw, Math.round(ih * 0.3), '#8fa8b4'); p.box(ix, m, iw, iy + ih - m, '#3f6f78');
    for (let i = 0; i < iw; i++) { const t = Math.round(2 + 1.6 * Math.sin(i * 0.5 + r)); p.box(ix + i, m - t, 1, t, '#3a5240'); }
    p.box(ix + 2, m + 2, iw >> 1, 1, '#8fc0bc'); if (n >= 2) p.box(ix + (iw >> 1), m + 4 < iy + ih ? m + 4 : m + 3, iw >> 2, 1, '#f0d8a0');
    if (n >= 3) { p.box(ix + iw - 10, m - 6, 7, 5, '#a8543c'); p.box(ix + iw - 11, m - 7, 9, 1, '#5c2c26'); p.box(ix + iw - 8, m - 4, 2, 3, '#ffe08a'); }
    if (n === 4) { for (const [a, c] of [[x, y], [x + w - 3, y], [x, y + h - 3], [x + w - 3, y + h - 3]]) p.box(a, c, 3, 3, MASS[0]); }
  },
  radio(p, n) {
    if (n === 1) { const A = ramp('#6f7a72'); p.box(18, 38, 13, 7, A[2]); p.box(18, 38, 13, 1, A[0]); p.box(20, 40, 5, 4, A[4]); p.box(27, 41, 2, 2, '#d8d2ba'); p.line(29, 32, 27, 38, '#a8b0a4'); return; }
    const A = ramp(n === 2 ? '#8a4a3a' : VIRKE[n]), w = [0, 0, 18, 20, 24][n], h = [0, 0, 10, 13, 16][n], x = 24 - (w >> 1), y = 45 - h;
    p.fill(x, y, x + w, 45, (a, b) => (n > 2 && Math.hypot((a - 24) / (w / 2), (b - y - 7) / 7) > 1 && b < y + 7 ? null : a < x + 1 ? A[0] : b > 43.5 ? A[4] : a > x + w - 2 ? A[3] : A[2]));
    p.box(x + 2, y + (n > 2 ? 4 : 2), w - 4, h - (n > 2 ? 8 : 6), n === 4 ? MASS[3] : '#d8c08a'); for (let a = x + 3; a < x + w - 3; a += 2) p.box(a, y + (n > 2 ? 4 : 2), 1, h - (n > 2 ? 8 : 6), '#4a3626');
    p.box(x + 3, 42, w - 6, 1, '#ffd880'); p.box(x + 2, 43, 2, 1, MASS[1]); p.box(x + w - 4, 43, 2, 1, MASS[1]);
    if (n === 4) { p.box(x + 1, 44, w - 2, 1, MASS[1]); p.box(23, y - 1, 3, 2, MASS[1]); }
  },
  plant(p, n) {
    const G = ramp(['', '#6f8a4a', '#5f9a4e', '#4c8a4c', '#3f8a54'][n]), K = ramp(['', '#9a5c40', '#b8704c', '#4f7f86', '#c0a04a'][n]), h = [0, 9, 16, 24, 30][n], kh = [0, 6, 8, 10, 12][n], y = 69 - kh, cx = 50, kw = [0, 4, 5, 6, 6][n];
    p.fill(cx - 8, y, cx + 8, 69, (a, b) => { const w = kw - (b - y) * 0.16; if (Math.abs(a - cx) > w) return null; return b < y + 2 ? K[1] : a < cx - w * 0.4 ? K[1] : a > cx + w * 0.4 ? K[3] : K[2]; }); if (n === 4) p.box(cx - kw, y + 4, kw * 2, 1, K[4]);
    const blad = [0, 4, 6, 8, 10][n]; for (let i = 0; i < blad; i++) { const a = (i / (blad - 1) - 0.5) * 2.1, l = h * (1 - Math.abs(a) * 0.34) * (i % 2 ? 0.72 : 1), dx = Math.sin(a) * l * 0.62, dy = Math.cos(a) * l; for (let t = 0; t <= 1; t += 0.04) { const w = 1 + Math.round(Math.sin(t * Math.PI) * (n > 2 ? 2 : 1)); p.box(cx + dx * t * t * 0.5 + dx * t * 0.5 - w / 2, y - dy * t + t * t * Math.abs(a) * 5, w, 2, G[a < -0.2 ? 1 : a > 0.5 ? 3 : 2]); } }
    if (n >= 3) for (const [a, b] of n > 3 ? [[-6, 17], [5, 21], [0, 29], [8, 12]] : [[-4, 14], [5, 17]]) { p.box(cx + a - 1, y - b, 3, 3, n > 3 ? '#f0e6c8' : '#e08a7a'); p.set(cx + a, y - b + 1, '#e0c668'); }
  },
  chair(p, n, r) {
    const V = ramp(VIRKE[n]), T = ramp(tyg(r, n)), x = 68, y = [0, 48, 46, 42, 39][n];
    if (n === 1) { for (const a of [x + 3, x + 19]) { p.box(a, y, 2, 24, V[2]); p.box(a, y, 1, 24, V[0]); } p.box(x + 3, y, 18, 3, V[1]); p.box(x + 3, y + 6, 18, 2, V[2]); p.box(x + 1, y + 11, 22, 4, V[2]); p.box(x + 1, y + 11, 22, 1, V[0]); p.box(x + 4, y + 10, 16, 2, T[2]); return; }
    for (const a of [x + 1, x + 24]) p.box(a, 67, 3, 5, n > 3 ? MASS[2] : V[3]);
    p.fill(x + 1, y, x + 27, 62, (a, b) => { const d = Math.max(0, Math.abs(a - x - 14) - 8), t = y + d * d * (n > 2 ? 0.22 : 0.1); return b < t ? null : b < t + 1.5 ? T[1] : a < x + 4 ? T[1] : a > x + 24 ? T[3] : T[2]; });
    if (n > 2) for (const [a, b] of [[8, 6], [14, 5], [20, 6], [11, 11], [17, 11]]) { p.set(x + a, y + b, T[4]); p.set(x + a - 1, y + b - 1, T[0]); }
    p.box(x + 4, 57, 20, 6, T[1]); p.box(x + 4, 57, 20, 1, T[0]); p.box(x + 4, 62, 20, 6, T[3]);
    for (const a of [x - 1, x + 23]) { p.ball(a + 3, 56, 3, 3, T); p.box(a, 56, 6, 12, a < x ? T[2] : T[3]); p.box(a, 56, 1, 12, T[1]); p.box(a, 67, 6, 1, T[4]); }
    if (n === 4) { p.box(x + 5, 67, 18, 1, MASS[2]); p.ball(x + 14, 55, 5, 4, MASS); }
  },
  lamp(p, n, r) {
    const F = n >= 3 ? MASS : ramp(VIRKE[n]), x = 121, t = [0, 34, 28, 23, 19][n], w = [0, 5, 7, 8, 10][n], sk = ['', '#e8d8a4', '#f0d890', '#ffe4a0', '#ffe9b0'][n], h = [0, 8, 9, 11, 12][n];
    p.box(x, t + h, 2, 69 - t - h, F[2]); p.box(x, t + h, 1, 69 - t - h, F[0]); p.box(x - 5, 68, 12, 3, F[2]); p.box(x - 5, 68, 12, 1, F[0]);
    p.fill(x - w - 1, t, x + w + 3, t + h, (a, b) => { const hw = w * (0.55 + 0.45 * (b - t) / h); return Math.abs(a - x - 1) > hw ? null : b > t + h - 1.4 || (n > 1 && b < t + 1) ? mix(sk, n > 2 ? MASS[2] : '#8a6a3a', 0.7) : a < x - hw * 0.3 ? mix(sk, '#ffffff', 0.45) : a > x + 1 + hw * 0.4 ? mix(sk, '#c08a40', 0.4) : sk; });
    if (n === 2) p.box(x - w + 1, t + 4, w * 2, 1, tyg(r, 3)); if (n === 4) { for (let a = x - w + 1; a < x + w + 2; a += 2) p.box(a, t + h, 1, 2, MASS[1]); p.ball(x + 1, 50, 2.4, 2.4, MASS); p.box(x, t - 2, 2, 2, MASS[0]); }
  },
};
const ORDNING = ['rug', 'painting', 'curtain', 'radio', 'bed', 'plant', 'chair', 'lamp'], SKUGGA = { bed: [134, 70, 70], plant: [45, 69, 13], chair: [67, 71, 30], lamp: [115, 70, 14] };
// niva: { bed: 0–4, … }. Bilden sparas per rum och nivåer; bara den senaste behövs, så gamla skrivs över.
const tomt = (rum) => sprite('rumskal' + rum, RUM_W, RUM_H, (k) => skal(k, rum));
let cv = null, cvK = '';
export function rumsbild(rum, niva) {
  const key = rum + ORDNING.map((o) => niva[o] || 0).join('');
  if (cv && cvK === key) return cv;
  cv ||= Object.assign(document.createElement('canvas'), { width: RUM_W, height: RUM_H }); cvK = key;
  const k = cv.getContext('2d'); k.imageSmoothingEnabled = false; k.clearRect(0, 0, RUM_W, RUM_H); k.drawImage(tomt(rum), 0, 0);
  for (const o of ORDNING) { const n = niva[o] || 0; if (!n) continue; if (SKUGGA[o]) { const s = new Pix(RUM_W, RUM_H); skugga(s, ...SKUGGA[o]); s.draw(k); } const p = new Pix(RUM_W, RUM_H); SAKER[o](p, n, rum); p.selout(o === 'rug' ? 0.3 : 0.5).draw(k); }
  return cv;
}
// en sak för sig, till rutans knappar
export const RUTA = { bed: [132, 20, 74, 52], curtain: [54, 5, 54, 52], lamp: [108, 15, 28, 58], rug: [42, 66, 80, 19], painting: [147, 8, 42, 25], radio: [10, 27, 28, 19], plant: [32, 25, 36, 46], chair: [65, 37, 34, 36] };
