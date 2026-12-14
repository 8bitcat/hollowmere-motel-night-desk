// Sparläget (hollowmere.save) och köpen (hollowmere.kop, för sig så att inget i spelet kan ta bort ett köp).
import { NICK_A, NICK_B, GEAR, FREE_NIGHTS, LAST_NIGHT, SECRET_NIGHT } from './data.js';

const KEY = 'hollowmere.save', KOP_KEY = 'hollowmere.kop';
const fresh = () => ({
  v: 1, night: 1, best: {}, done: {}, pay: 0, gear: {}, calls: 0, callsN: {}, endings: {}, perfect: 0, fails: 0,
  daily: {}, streak: { n: 0, last: '', best: 0, freeze: '' }, gift: { i: 0, last: '' }, days: [], nick: '', seen: {}, happy: 0, t0: Date.now(),
});
function read() { try { return { ...fresh(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return fresh(); } }
export const S = read();
export const isNew = !localStorage.getItem(KEY);
export function persist() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* ingen lagring */ } }

const pad = (n) => String(n).padStart(2, '0');
export const dateStr = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
let fake = null;
try { const q = new URLSearchParams(location.search).get('dag'); if (/^\d{4}-\d\d-\d\d$/.test(q || '')) fake = q; } catch { /* ok */ }
export const today = () => fake || dateStr();
export const addDays = (date, n) => { const d = new Date(date + 'T12:00:00'); d.setDate(d.getDate() + n); return dateStr(d); };
export function weekOf(date) { const d = new Date(date + 'T12:00:00'); const day = (d.getDay() + 6) % 7; d.setDate(d.getDate() - day + 3); const w1 = new Date(d.getFullYear(), 0, 4); return `${d.getFullYear()}-W${pad(1 + Math.round(((d - w1) / 864e5 - 3 + ((w1.getDay() + 6) % 7)) / 7))}`; }
export function markDay() { const t = today(); if (!S.days.includes(t)) { S.days.push(t); if (S.days.length > 400) S.days.shift(); persist(); } }

// ---------- nätterna ----------
// en natt är spelbar om den är upplåst och (gratis eller köpt)
export const canPlay = (n) => n === SECRET_NIGHT ? owns('secret') && Object.keys(S.endings).length > 0 : n <= S.night && (n <= FREE_NIGHTS || owns('guestbook'));
export const lockedByPay = (n) => n === SECRET_NIGHT ? !owns('secret') : n > FREE_NIGHTS && !owns('guestbook');
// → { stars, pay, firstClear, unlocked } när en natt klarats
export function finishNight(n, stars, pay, mistakes) {
  const first = !S.done[n];
  S.done[n] = (S.done[n] || 0) + 1;
  S.best[n] = Math.max(S.best[n] || 0, stars);
  S.pay += Math.max(0, pay);
  S.fails = 0;
  if (stars === 3 && first) S.perfect++;
  let unlocked = 0;
  if (n < LAST_NIGHT && S.night === n) { S.night = n + 1; unlocked = n + 1; }
  persist();
  return { first, unlocked, mistakes };
}
export function failNight() { S.fails++; persist(); return S.fails; }
export const perfectNights = () => Object.values(S.best).filter((s) => s === 3).length;
// samtalen från rum 6: räknas en gång per natt
export function answerCall(n) { if (!S.callsN[n]) { S.callsN[n] = 1; S.calls = Object.keys(S.callsN).length; persist(); } }

// ---------- utrustning (köps för lönen) ----------
export const hasGear = (k) => !!S.gear[k];
export function buyGear(k) { const g = GEAR[k]; if (!g || S.gear[k] || S.pay < g.cost) return false; S.pay -= g.cost; S.gear[k] = 1; persist(); return true; }

// ---------- dagens gäst och sviten (förlåtande: ett frysskydd i veckan räddar en missad dag) ----------
export function streakNow() {
  const t = today(), s = S.streak;
  if (!s.last) return 0;
  if (s.last === t || s.last === addDays(t, -1)) return s.n;
  if (s.last === addDays(t, -2) && s.freeze !== weekOf(t)) return s.n;
  return 0;
}
export const streakAtRisk = () => { const t = today(), s = S.streak; return s.n > 0 && s.last !== t && streakNow() > 0; };
export function bumpStreak() {
  const t = today(), s = S.streak;
  if (s.last === t) return { n: s.n };
  let froze = false;
  if (s.last === addDays(t, -1)) s.n++;
  else if (s.last === addDays(t, -2) && s.freeze !== weekOf(t)) { s.n++; s.freeze = weekOf(t); froze = true; } else s.n = 1;
  s.last = t; s.best = Math.max(s.best, s.n); persist();
  return { n: s.n, froze, milestone: [3, 7, 14, 30, 50, 100].includes(s.n) ? s.n : 0 };
}
export const dailyDone = () => !!S.daily[today()];

// ---------- dagens belöning: sju kort, ett per dag man spelar. En missad dag tar inte bort något ----------
export const GIFTS = [{ pay: 10 }, { pay: 15 }, { pay: 20 }, { pay: 25 }, { pay: 40, rare: true }, { pay: 30 }, { pay: 80, big: true }];
export const giftReady = () => S.gift.last !== today();
export function takeGift() {
  if (!giftReady()) return null;
  const g = GIFTS[S.gift.i % 7], bonus = Math.min(1, streakNow() * 0.1);
  const got = { pay: Math.round(g.pay * (1 + bonus)), day: (S.gift.i % 7) + 1, bonus: Math.round(bonus * 100) };
  S.pay += got.pay; S.gift.i++; S.gift.last = today();
  persist();
  return got;
}

// ---------- smeknamn ----------
export function nick() { if (!S.nick) rollNick(); return S.nick; }
export function rollNick() { S.nick = NICK_A[Math.floor(Math.random() * NICK_A.length)] + ' ' + NICK_B[Math.floor(Math.random() * NICK_B.length)]; persist(); return S.nick; }

// ---------- köpen ----------
// usd = reservpriset som visas tills StoreKit har svarat (StoreKit visar spelarens egen valuta)
export const PRODUCTS = {
  guestbook: { once: true, usd: '$4.99', icon: 'book' },
  toolbox: { once: true, usd: '$2.99', icon: 'uv' },
  secret: { once: true, usd: '$1.99', icon: 'moon' },
};
export const ORDER = ['guestbook', 'toolbox', 'secret'];
function readKop() { try { const k = JSON.parse(localStorage.getItem(KOP_KEY) || '{}'); return { own: k.own || {}, tx: k.tx || [] }; } catch { return { own: {}, tx: [] }; } }
export const kop = readKop();
export function persistKop() { try { localStorage.setItem(KOP_KEY, JSON.stringify(kop)); } catch { /* ok */ } }
let unlockAll = false;
try { unlockAll = !window.Capacitor?.isNativePlatform?.() && new URLSearchParams(location.search).has('allt'); } catch { /* ok */ }
export const owns = (k) => unlockAll || !!kop.own[k];
export function grantProduct(k) {
  const p = PRODUCTS[k];
  if (!p || kop.own[k]) return false;
  kop.own[k] = true;
  persistKop();
  return true;
}
export function revokeProduct(k) { if (kop.own[k]) { delete kop.own[k]; persistKop(); } }
