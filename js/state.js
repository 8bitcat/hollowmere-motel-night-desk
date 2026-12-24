// Sparläget (hollowmere.save) och köpen (hollowmere.kop, för sig så att inget i spelet kan ta bort ett köp).
import { STORM, NICK_A, NICK_B, GEAR, ROOMS, ROOM_RENT, ROOM_WAIT, INRED_ORDER, INRED_MAX, inredPris, FREE_NIGHTS, LAST_NIGHT, SECRET_NIGHT, LAKE_FIRST, LAKE_LAST, LAKE_FREE, isLake, LOST, LOST_ORDER, LOST_REWARD, DECOR, MISSIONS, MISSION_PAY, MISSION_BONUS, EVENT } from './data.js';

const KEY = 'hollowmere.save', KOP_KEY = 'hollowmere.kop';
const fresh = () => ({
  v: 1, night: 1, best: {}, done: {}, pay: 0, gear: {}, calls: 0, callsN: {}, endings: {}, perfect: 0, fails: 0,
  daily: {}, streak: { n: 0, last: '', best: 0, freeze: '' }, gift: { i: 0, last: '' }, days: [], nick: '', seen: {}, happy: 0, t0: Date.now(),
  // 1.1: Sjöflygeln, registret, hittegodset, dekoren, uppdragen, händelsen
  lake: 0, reg: {}, lost: {}, decor: { own: {}, bell: 'bell_brass', wall: 'wall_sage' }, mis: { day: '', list: [], bonus: false }, ev: { gift: '' },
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
// Sjöflygeln öppnar när natt 7 är klarad (S.lake = högsta upplåsta natten 22–29)
export const lakeOpen = () => !!S.done[FREE_NIGHTS];
export const lakeNight = () => Math.max(LAKE_FIRST, Math.min(LAKE_LAST, S.lake || LAKE_FIRST));
export const canPlay = (n) => n === SECRET_NIGHT ? owns('secret') && Object.keys(S.endings).length > 0
  : isLake(n) ? lakeOpen() && n <= lakeNight() && (n <= LAKE_FREE || owns('lakewing'))
    : n <= S.night && (n <= FREE_NIGHTS || owns('guestbook'));
export const lockedByPay = (n) => n === SECRET_NIGHT ? !owns('secret') : isLake(n) ? n > LAKE_FREE && !owns('lakewing') : n > FREE_NIGHTS && !owns('guestbook');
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
  if (isLake(n) && n < LAKE_LAST && lakeNight() === n) { S.lake = n + 1; unlocked = n + 1; }
  persist();
  return { first, unlocked, mistakes };
}
export function failNight() { S.fails++; persist(); return S.fails; }
export const perfectNights = () => Object.values(S.best).filter((s) => s === 3).length;
// samtalen från rum 6: räknas en gång per natt
// s3: svaret till rum 6 – ett per natt räknas (spelar man om natten byts svaret). → hur många gånger svaret getts
export function replyRoom6(n, k) {
  const r = S.r6 || (S.r6 = { kind: 0, ask: 0, cold: 0, last: '', n: {} });
  const old = r.n[n];
  if (old !== k) { if (old) r[old] = Math.max(0, (r[old] || 0) - 1); r[k] = (r[k] || 0) + 1; r.n[n] = k; }
  r.last = k; persist();
  return r[k];
}
export function answerCall(n) { if (!S.callsN[n]) { S.callsN[n] = 1; S.calls = Object.keys(S.callsN).length; persist(); } }

// ---------- utrustning (köps för lönen) ----------
export const hasGear = (k) => !!S.gear[k];
export function buyGear(k) { const g = GEAR[k]; if (!g || S.gear[k] || S.pay < g.cost) return false; S.pay -= g.cost; S.gear[k] = 1; persist(); return true; }

// ---------- s5: rummen (S.rooms = hur många av ROOMS som är klara, i ordning) ----------
export const roomsDone = () => Math.min(ROOMS.length, S.rooms || 0);
export const nextRoom = () => ROOMS[roomsDone()] || null;
export const roomDone = (nr) => ROOMS.slice(0, roomsDone()).some((r) => r.room === nr);
// inredningen: S.inred[rum][sak] = nivå 1–4. Äldre sparfiler saknar fältet = tomma rum. Hyran: +1 när alla åtta saker finns, +1 när alla är finast.
export const inredNiva = (rum, k) => S.inred?.[rum]?.[k] || 0;
const minstNiva = (rum) => Math.min(...INRED_ORDER.map((k) => inredNiva(rum, k)));
export const inredHyra = (rum) => { const m = minstNiva(rum); return (m >= 1 ? 1 : 0) + (m >= INRED_MAX ? 1 : 0); };
export const inredAntal = (rum) => INRED_ORDER.reduce((a, k) => a + inredNiva(rum, k), 0);
// priset på nästa nivå, 0 = finast redan eller rummet är inte rustat
export const inredKostar = (rum, k) => { const i = ROOMS.findIndex((r) => r.room === rum), n = inredNiva(rum, k); return i < 0 || i >= roomsDone() || n >= INRED_MAX ? 0 : inredPris(i, INRED_ORDER.indexOf(k), n + 1); };
// det billigaste som går att köpa i ett rum (eller i alla) → { rum, k, pris } eller null
export function inredNasta(rum = 0) {
  let b = null;
  for (const r of ROOMS.slice(0, roomsDone())) if (!rum || r.room === rum) for (const k of INRED_ORDER) { const pris = inredKostar(r.room, k); if (pris && (!b || pris < b.pris)) b = { rum: r.room, k, pris }; }
  return b;
}
export function buyInred(rum, k) { const p = inredKostar(rum, k); if (!p || S.pay < p) return 0; S.pay -= p; ((S.inred ||= {})[rum] ||= {})[k] = inredNiva(rum, k) + 1; persist(); return S.inred[rum][k]; }
export const rent = () => roomsDone() * ROOM_RENT + ROOMS.slice(0, roomsDone()).reduce((a, r) => a + inredHyra(r.room), 0);
// färgen torkar: nästa rum kan rustas från och med S.rumFran (inget värde i äldre sparfiler = direkt). Klara rum och hyran påverkas aldrig.
// Längre fram än fem dagar kan bara bero på att telefonens klocka har ställts om, och då väntar man inte.
export const roomFrom = () => (S.rumFran && S.rumFran > today() && S.rumFran <= addDays(today(), 5) ? S.rumFran : '');
export const roomReady = () => { const r = nextRoom(); return !!r && S.pay >= r.cost && !roomFrom(); };
export function buyRoom() { const r = nextRoom(); if (!roomReady()) return null; S.pay -= r.cost; S.rooms = roomsDone() + 1; S.rumDag = today(); if (nextRoom()) S.rumFran = addDays(today(), ROOM_WAIT[roomsDone()] || 1); persist(); return r; }
export const allBought = () => !nextRoom() && Object.keys(GEAR).every((k) => S.gear[k]) && Object.keys(DECOR).every((k) => !DECOR[k].cost || hasDecor(k));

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
// bonusen: 10 % per dagens gäst man har mött, högst 100 %. En missad dag tar aldrig bort något (förr nollades den med sviten).
export const giftBonus = () => Math.min(1, Object.keys(S.daily).length * 0.1);
export function takeGift() {
  if (!giftReady()) return null;
  const g = GIFTS[S.gift.i % 7], bonus = giftBonus();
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
  lakewing: { once: true, usd: '$2.99', icon: 'key', isNew: '1.1' },
  keepsake: { once: true, usd: '$1.99', icon: 'gift', isNew: '1.1' },
  // p5 (1.3): paketet «Hela motellet» – alla fem köpen för $9.99 (styckpris $14.95). Visas bara för den som inte köpt något.
  motel: { once: true, usd: '$9.99', icon: 'key', bundle: ['guestbook', 'lakewing', 'toolbox', 'keepsake', 'secret'] },
};
export const ORDER = ['guestbook', 'lakewing', 'toolbox', 'keepsake', 'secret'];
export const motelOffer = () => !kop.own.motel && ORDER.every((k) => !kop.own[k]);
export const shopOrder = () => (motelOffer() ? ['motel', ...ORDER] : ORDER);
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
  for (const b of p.bundle || []) kop.own[b] = true;
  persistKop();
  return true;
}
export function revokeProduct(k) { if (kop.own[k]) { delete kop.own[k]; persistKop(); } }

// ---------- Sjöregistret ----------
// → true första gången varelsen avslöjas
export function register(rule) { if (!rule) return false; const first = !S.reg[rule]; S.reg[rule] = (S.reg[rule] || 0) + 1; persist(); return first; }
export const regCount = () => Object.keys(S.reg).length;

// ---------- hittegodset: en chans vid varje gryning ----------
// chans: 35 % i huset, 60 % i Sjöflygeln, +25 % med Minnesskåpet. Man hittar alltid något man inte har.
// Högst en sak per dag, och ingen samma dag som ett rum rustas eller den första dagen det går att rusta, så att varje dag kan ge något nytt. Saken ligger kvar
// till en annan dag. Med Minnesskåpet (köpet) finns ingen gräns, precis som förut.
// första dagen ett rum går att rusta. Väntar man med rummet hittar man saker som vanligt från och med dagen efter.
function rumRedoIdag() { if (!roomReady()) return false; const n = roomsDone(); if (S.rumRedo?.n !== n) S.rumRedo = { n, dag: today() }; return S.rumRedo.dag === today(); }
export function findLost(n, rnd = Math.random) {
  const left = LOST_ORDER.filter((k) => !S.lost[k]);
  if (!left.length || (!owns('keepsake') && (S.lostDag === today() || S.rumDag === today() || rumRedoIdag()))) return null;
  const p = (isLake(n) ? 0.6 : 0.35) + (owns('keepsake') ? 0.25 : 0) + (!S.seen.firstLost ? 0.4 : 0);
  if (rnd() > p) return null;
  const k = left[Math.floor(rnd() * left.length)];
  S.lost[k] = 1; S.seen.firstLost = 1; S.lostDag = today();
  let complete = false;
  if (LOST_ORDER.every((x) => S.lost[x]) && !S.decor.own.bell_lake) { S.decor.own.bell_lake = 1; S.pay += LOST_REWARD; complete = true; }
  persist();
  return { k, item: LOST[k], complete };
}
export const lostCount = () => LOST_ORDER.filter((k) => S.lost[k]).length;

// ---------- dekoren ----------
export const hasDecor = (k) => { const d = DECOR[k]; return !!d && (d.cost === 0 || !!S.decor.own[k] || (d.iap && owns(d.iap))); };
export function buyDecor(k) { const d = DECOR[k]; if (!d || hasDecor(k) || !d.cost || S.pay < d.cost) return false; S.pay -= d.cost; S.decor.own[k] = 1; S.decor[d.kind] = k; persist(); return true; }
export function useDecor(k) { const d = DECOR[k]; if (!d || !hasDecor(k)) return false; S.decor[d.kind] = k; persist(); return true; }
export const decorNow = (kind) => { const k = S.decor[kind]; return DECOR[k] && hasDecor(k) ? DECOR[k] : DECOR[kind === 'bell' ? 'bell_brass' : 'wall_sage']; };

// ---------- händelsen ----------
// s6: stormnatten – dubbel lön för första stormnatten varje dag
export const stormOn = () => { const t = today(); return t >= STORM.from && t <= STORM.to; };
export const stormBonusReady = () => stormOn() && S.ev.storm !== today();
export function takeStormBonus() { if (!stormBonusReady()) return false; S.ev.storm = today(); persist(); return true; }
export const eventOn = () => { const t = today(); return t >= EVENT.from && t <= EVENT.to; };
export const eventGiftReady = () => eventOn() && S.ev.gift !== today();
export function takeEventGift() { if (!eventGiftReady()) return 0; S.ev.gift = today(); S.pay += 40; persist(); return 40; }

// ---------- dagens uppdrag ----------
function pickMissions(day) {
  let h = 0; for (const ch of day) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const pool = Object.keys(MISSIONS).filter((k) => (k !== 'lake' || lakeOpen()) && (k !== 'call' || S.night >= 3));
  const out = [];
  if (eventOn() && lakeOpen()) out.push('lake');
  while (out.length < 3 && pool.length) { h = (h * 1103515245 + 12345) >>> 0; const k = pool[h % pool.length]; if (!out.includes(k)) out.push(k); pool.splice(pool.indexOf(k), 1); }
  return out.map((k) => ({ k, n: MISSIONS[k].n, got: 0, claimed: false }));
}
export function missions() {
  const t = today();
  if (S.mis.day !== t) { S.mis = { day: t, list: pickMissions(t), bonus: false }; persist(); }
  return S.mis;
}
// en händelse i spelet: k = refuse|keys|perfect|lake|call|daily|knock|nights → lista över uppdrag som just blev klara
export function missionEvent(k, add = 1) {
  const m = missions(), done = [];
  for (const x of m.list) if (x.k === k && x.got < x.n) { x.got = Math.min(x.n, x.got + add); if (x.got >= x.n) done.push(x); }
  if (done.length) persist();
  return done;
}
export function claimMission(i) {
  const m = missions(), x = m.list[i];
  if (!x || x.claimed || x.got < x.n) return 0;
  x.claimed = true; let pay = MISSION_PAY;
  if (!m.bonus && m.list.every((y) => y.claimed)) { m.bonus = true; pay += MISSION_BONUS; }
  S.pay += pay; persist();
  return pay;
}
export const missionsReady = () => missions().list.some((x) => x.got >= x.n && !x.claimed);
