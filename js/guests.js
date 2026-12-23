// Gästerna: byggs av delar (huvud 12×12, frisyr, ögon, rock, hand) ur ett frö, så att varje natt får nya ansikten.
// En gäst som inte är människa bryter mot exakt EN av nattens regler – och det syns, om man tittar efter.
import { PAL, SKIN, HAIR, EYES, COAT, sprite, rect } from './gfx.js';
import { Pix, half, ramp } from './kit.js';
import { headTo, bodyTo, handTo } from './gastbild.js';
import { FIRST, LAST, HELLO, HELLO6, RULE_NIGHT, YEAR } from './data.js';

// ---------- slump med frö ----------
export function rng(seed) {
  let a = seed >>> 0;
  const r = () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  r.int = (n) => Math.floor(r() * n);
  r.pick = (l) => l[Math.floor(r() * l.length)];
  r.chance = (p) => r() < p;
  return r;
}
export const seedOf = (s) => { let h = 2166136261; for (const ch of String(s)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

// ett namn som är nästan likadant (en bokstav bytt eller två bytta plats)
function misspell(r, name) {
  const [f, l] = name.split(' ');
  const w = r.chance(0.5) ? l : f;
  let out = w;
  for (let k = 0; k < 6 && out === w; k++) {
    const i = 1 + r.int(w.length - 2);
    if (r.chance(0.5)) out = w.slice(0, i) + w[i + 1] + w[i] + w.slice(i + 2);
    else { const sub = { a: 'e', e: 'a', i: 'y', y: 'i', o: 'u', u: 'o', n: 'm', m: 'n', l: 'll', s: 'ss', t: 'tt', r: 'rr', d: 't', k: 'c', c: 'k' }; const ch = w[i].toLowerCase(); out = w.slice(0, i) + (sub[ch] || 'e') + w.slice(i + 1); }
  }
  return w === l ? `${f} ${out}` : `${out} ${l}`;
}

// ---------- en natts gäster ----------
// rules = de regler som gäller i natt. plan = { guests, odd }. opts.tutorial = natt 1:s fasta ordning.
export function makeNight(seed, n, rules, plan, opts = {}) {
  const r = rng(seed);
  const used = new Set();
  const guests = [];
  let order = Array.from({ length: plan.guests }, () => r.chance(plan.odd));
  if (opts.tutorial) order = [false, true, false, true, false];
  if (!order.some(Boolean)) order[1 + r.int(order.length - 1)] = true;    // minst en per natt
  if (order[0] && !opts.daily) order[0] = false;                         // första gästen är alltid en människa
  if (opts.daily) order = [r.chance(0.55)];
  if (opts.friend) order = [!!opts.friend.rule];                         // s4: vännens gäst har den regel vännen valde
  const fresh = rules.filter((k) => RULE_NIGHT[k] === n);
  let firstOdd = true;
  order.forEach((odd, i) => {
    let rule = null;
    if (opts.friend) rule = opts.friend.rule || null;
    else if (odd) {
      if (opts.tutorial) rule = i === 1 ? 'booking' : 'fingers';
      else if (firstOdd && fresh.length) rule = r.pick(fresh);
      else rule = r.chance(0.35) && fresh.length ? r.pick(fresh) : r.pick(rules);
      firstOdd = false;
    }
    const g = makeGuest(r, n, rules, rule, used, i);
    // s4: samma utseende med en annan regel ska inte dela bild i bildcachen (nyckeln är g.seed)
    if (opts.friend && rule) g.seed = (g.seed + 7919 * (rule.length * 31 + rule.charCodeAt(0))) % 1e9;
    // ekot: säger exakt samma sak som förra gästen. Riktiga gäster säger aldrig samma sak som den före.
    const prev = guests[i - 1];
    if (prev && rules.includes('echo')) {
      if (rule === 'echo') g.hello = prev.hello;
      else for (let k = 0; k < 8 && g.hello === prev.hello; k++) g.hello = r.pick(g.ask6 ? HELLO6 : HELLO);
    }
    guests.push(g);
  });
  // bokningsliggaren: alla som har bokat (de med fel namn står där med rätt stavning) + några som aldrig kommer
  const ledger = [];
  const rooms = [1, 2, 3, 4, 5, 7, 8];
  let ri = r.int(rooms.length);
  for (const g of guests) if (g.booked) { g.room = rooms[ri++ % rooms.length]; ledger.push({ name: g.bookName, room: g.room, sig: g.bookSig }); }
  for (let k = 0; k < 2; k++) { const nm = freshName(r, used); ledger.push({ name: nm, room: rooms[ri++ % rooms.length], sig: r.int(1e9) }); }
  ledger.sort((a, b) => a.name.split(' ')[1].localeCompare(b.name.split(' ')[1]));
  return { guests, ledger };
}
function freshName(r, used) {
  for (let k = 0; k < 50; k++) { const nm = `${r.pick(FIRST)} ${r.pick(LAST)}`; if (!used.has(nm)) { used.add(nm); return nm; } }
  return `${r.pick(FIRST)} ${r.pick(LAST)}`;
}

export function makeGuest(r, n, rules, rule, used, i) {
  const has = (k) => rules.includes(k);
  const name = freshName(r, used);
  const look = { skin: r.int(SKIN.length), hair: r.int(HAIR.length), style: r.int(5), eyes: r.int(EYES.length), coat: r.int(COAT.length), glasses: r.chance(0.25), beard: r.chance(0.2), hy: 7 + r.int(4) };
  if (look.style === 4 && look.hy < 8) look.hy = 8;
  const g = {
    i, name, look, photo: { ...look },
    born: 1918 + r.int(50), expires: YEAR + r.int(5), sig: r.int(1e9),
    fingers: 5, drip: false, shadow: 1, reflection: true, weed: false, teeth: false, tall: false,
    breath: has('breath') || n >= RULE_NIGHT.breath, glowEyes: false, bell: true, cam: false, ask6: false, blink: true,
    booked: true, bookName: name, bookSig: 0, rule, voice: r.pick(['lag', 'mellan']),
    hello: r.pick(HELLO), blinkAt: 1 + r() * 2.5, seed: r.int(1e9),
    // Sjöflygeln: ring 0 ingen / 1 guld / 2 grön, stämpeln, mjölkvita ögon, spegelskrift, frost
    ring: has('ring') && r.chance(0.3) ? 1 : 0, stamp: true, milk: false, mirror: false, frost: false,
  };
  g.bookSig = g.sig;
  switch (rule) {
    case 'booking': if (r.chance(0.5)) { g.booked = false; } else { g.bookName = name; g.name = misspell(r, name); } break;
    case 'fingers': g.fingers = r.chance(0.5) ? 4 : 6; break;
    case 'photo': if (r.chance(0.5)) g.photo.hair = (look.hair + 1 + r.int(HAIR.length - 1)) % HAIR.length; else g.photo.eyes = (look.eyes + 1 + r.int(EYES.length - 1)) % EYES.length; break;
    case 'drip': g.drip = true; break;
    case 'shadow': g.shadow = 0; break;
    case 'room6': g.ask6 = true; g.hello = r.pick(HELLO6); break;
    case 'expiry': g.expires = YEAR - 1 - r.int(12); break;
    case 'blink': g.blink = false; break;
    case 'reflection': g.reflection = false; break;
    case 'signature': g.sig = r.int(1e9); break;
    case 'weed': g.weed = true; break;
    case 'teeth': g.teeth = true; break;
    case 'height': g.tall = true; look.hy = -2; g.photo.hy = -2; break;
    case 'breath': g.breath = false; break;
    case 'glow': g.glowEyes = true; break;
    case 'bell': g.bell = false; break;
    case 'born': g.born = 1850 + r.int(49); break;
    case 'camera': g.cam = true; break;
    case 'twoshadows': g.shadow = 2; break;
    case 'ring': g.ring = 2; break;
    case 'stamp': g.stamp = false; break;
    case 'pupils': g.milk = true; break;
    case 'echo': g.voice = 'mellan'; break;
    case 'mirror': g.mirror = true; break;
    case 'frost': g.frost = true; break;
    default: break;
  }
  if (rule && rule !== 'echo') g.voice = r.chance(0.35) ? 'fel' : g.voice;
  return g;
}
export const isHuman = (g) => !g.rule;

// ---------- ritningen (js/gastbild.js ritar, här cachas bilderna) ----------
const TOP = 8;               // marginal ovanför huvudet (de långa sticker upp här)
// Måtten räknas i dubbla bildpunkter: gästen är GW*2 × GH*2 = 80×156 på skärmen. MARK = mässingsmärket på dörrkarmen.
export const GW = 40, GH = 78, MARK = TOP + 3;
export function guestSprite(g, st = {}) {
  const key = `g${g.seed}:${st.blink ? 1 : 0}${st.talk ? 1 : 0}${st.glow ? 1 : 0}`;
  return sprite(key, GW * 2, GH * 2, (k) => {
    const p = new Pix(GW * 2, GH * 2), y = (TOP + g.look.hy) * 2;
    bodyTo(p, g, g.look, y + 28); headTo(p, g, g.look, 28, y, 1, st);
    p.selout(0.5).draw(k);
  });
}
// halva storleken (40×78): registret, spegelbilden i fönstret och kamera 2
export const guestSmall = (g, st = {}) => { const k = `gs${g.seed}:${st.glow ? 1 : 0}`; return small(k, () => guestSprite(g, st)); };
const smallC = new Map();
const small = (k, f) => { let s = smallC.get(k); if (!s) { s = half(f()); smallC.set(k, s); } return s; };
// fotot på legitimationen: 28×32, eller 42×48 med förstoringsglaset (u = 1.5)
export function photoSprite(g, u = 1) {
  return sprite(`p${g.seed}:${u}`, 28 * u, 32 * u, (k) => {
    const p = new Pix(28 * u, 32 * u), C = ramp(COAT[g.look.coat], 0.24);
    p.fill(0, 0, 28 * u, 32 * u, (x, y) => (x + y * 0.4 < 15 * u ? '#8aa093' : '#7a9085'));
    p.fill(0, 28 * u, 28 * u, 32 * u, (x, y) => (Math.abs(x - 14 * u) < (y - 25 * u) * 3 ? C[x < 14 * u ? 2 : 3] : null));
    headTo(p, g, { ...g.photo, hy: 0 }, 2 * u, 5 * u, u, { photo: true }); p.draw(k);
  });
}
export const photoSmall = (g) => small(`ps${g.seed}`, () => photoSprite(g));
// ansiktet i närbild (regelkorten): 42×48
export function faceSprite(g, st = {}) {
  return sprite(`f${g.seed}:${st.talk ? 1 : 0}${st.glow ? 1 : 0}`, 42, 48, (k) => { const p = new Pix(42, 48); headTo(p, g, { ...g.look, hy: 0 }, 3, 6, 1.5, st); p.selout(0.5).draw(k); });
}
// handen på disken: fingrarna räknas. 36×20 vid u = 1
export function handSprite(g, u = 1) {
  return sprite(`h${g.seed}:${u}`, Math.round(36 * u), Math.round(20 * u), (k) => { const p = new Pix(Math.round(36 * u), Math.round(20 * u)); handTo(p, g, u); p.selout(0.45).draw(k); });
}
// namnteckning: en krumelur ur ett frö, w×h
export function signature(c, seed, x, y, w = 30, h = 8, col = PAL.ink) {
  const r = rng(seed);
  c.fillStyle = col;
  let py = y + h / 2;
  const amp = 1 + r() * 2.5, f1 = 0.3 + r() * 0.6, f2 = 0.9 + r() * 1.4, ph = r() * 6;
  for (let px = 0; px < w; px++) {
    const ny = y + h / 2 + Math.sin(px * f1 + ph) * amp + Math.sin(px * f2) * (h / 2 - amp) * 0.7;
    const a = Math.min(py, ny), b = Math.max(py, ny);
    c.fillRect(Math.round(x + px), Math.round(a), 1, Math.max(1, Math.round(b - a)));
    py = ny;
  }
  if (r.chance(0.6)) c.fillRect(Math.round(x + r.int(w)), Math.round(y + h - 1), Math.round(w * 0.4), 1);
}
// skuggan/spegelbilden: gästens siluett i en färg
export function silhouette(g, col, liten = false) {
  return sprite(`s${liten ? 's' : ''}${g.seed}${col}`, liten ? GW : GW * 2, liten ? GH : GH * 2, (k) => {
    k.drawImage(liten ? guestSmall(g) : guestSprite(g, {}), 0, 0);
    k.globalCompositeOperation = 'source-in'; k.fillStyle = col; k.fillRect(0, 0, GW * 2, GH * 2);
  });
}
export const headTop = (g) => TOP + g.look.hy - (g.look.style === 4 ? 2 : g.look.style === 3 ? 3 : 0);
export { rect };
