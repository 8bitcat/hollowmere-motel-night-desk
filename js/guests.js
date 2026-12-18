// Gästerna: byggs av delar (huvud 12×12, frisyr, ögon, rock, hand) ur ett frö, så att varje natt får nya ansikten.
// En gäst som inte är människa bryter mot exakt EN av nattens regler – och det syns, om man tittar efter.
import { PAL, SKIN, SKIN_LO, HAIR, EYES, COAT, COAT_LO, sprite, rect } from './gfx.js';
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

// ---------- ritningen ----------
const TOP = 8;               // marginal ovanför huvudet (de långa sticker upp här)
export const GW = 40, GH = 78, MARK = TOP + 3;   // gästens bild i egna pixlar; mässingsmärket på dörrkarmen
const MOUTH = '#5e3a34';
// huvudet 12×12, ritas med övre vänstra hörnet i (x,y). st = { blink, talk, glow }
function head(k, g, L, x, y, st = {}) {
  const sk = SKIN[L.skin], lo = SKIN_LO[L.skin], hc = HAIR[L.hair];
  const px = (a, b, col) => { k.fillStyle = col; k.fillRect(x + a, y + b, 1, 1); };
  const span = (row, a, b, col) => { k.fillStyle = col; k.fillRect(x + a, y + row, b - a + 1, 1); };
  // frisyrens baksida (långt hår bakom huvudet)
  if (L.style === 1) { span(3, -1, 12, hc); for (let rr = 4; rr < 16; rr++) { px(-1, rr, hc); px(0, rr, hc); px(11, rr, hc); px(12, rr, hc); } }
  if (L.style === 3) { span(-3, 4, 7, hc); span(-2, 3, 8, hc); span(-1, 4, 7, hc); }
  // ansiktet
  const shape = [[2, 9], [1, 10], [0, 11], [0, 11], [0, 11], [0, 11], [0, 11], [0, 11], [0, 11], [0, 11], [1, 10], [3, 8]];
  shape.forEach(([a, b], row) => { span(row, a, b, sk); px(b, row, lo); });
  px(0, 6, lo); px(11, 6, lo);                     // öron
  // hår
  if (L.style === 0 || L.style === 1 || L.style === 3) { span(0, 2, 9, hc); span(1, 1, 10, hc); span(2, 0, 11, hc); px(0, 3, hc); px(11, 3, hc); px(0, 4, hc); px(11, 4, hc); }
  if (L.style === 2) { px(4, 0, hc); px(5, 0, hc); px(7, 0, hc); for (let rr = 3; rr < 7; rr++) { px(0, rr, hc); px(11, rr, hc); } }
  if (L.style === 4) {   // hatt i rockens mörka färg, håret syns vid tinningarna
    const hat = COAT_LO[(L.coat + 3) % COAT_LO.length];
    span(-2, 2, 9, hat); span(-1, 2, 9, hat); span(0, 2, 9, hat); span(1, 2, 9, PAL.ink); span(2, -1, 12, hat);
    for (let rr = 3; rr < 6; rr++) { px(0, rr, hc); px(11, rr, hc); }
  }
  // ögonbryn (hårfärgen) och ögon (färgen jämförs med fotot)
  span(4, 2, 4, hc); span(4, 7, 9, hc);
  if (st.blink) { span(5, 2, 4, lo); span(5, 7, 9, lo); } else {
    const milk = g.milk && !st.photo;
    const ec = st.glow ? '#dff58a' : milk ? '#dfe8e2' : EYES[L.eyes];
    span(5, 2, 4, PAL.white); span(5, 7, 9, PAL.white);
    px(3, 5, ec); px(4, 5, ec); px(7, 5, ec); px(8, 5, ec);
    if (!milk) { px(st.glow ? 3 : 4, 5, st.glow ? '#ffffff' : PAL.ink); px(st.glow ? 8 : 7, 5, st.glow ? '#ffffff' : PAL.ink); }
  }
  if (L.glasses) { const fr = '#9aa39a'; px(1, 5, fr); px(5, 5, fr); px(6, 5, fr); px(10, 5, fr); span(6, 2, 4, fr); span(6, 7, 9, fr); }   // tunna silverbågar
  px(5, 7, lo); px(6, 7, lo); px(6, 8, lo);        // näsa
  if (L.beard) { span(8, 1, 3, hc); span(8, 8, 10, hc); span(9, 1, 10, hc); span(10, 2, 9, hc); span(11, 3, 8, hc); }
  if (st.talk) {
    if (g.teeth) { for (let a = 3; a <= 8; a++) { px(a, 9, a % 2 ? PAL.white : PAL.ink); px(a, 10, a % 2 ? PAL.ink : PAL.white); } }
    else { span(9, 4, 7, PAL.ink); span(10, 4, 7, MOUTH); px(5, 9, PAL.pale); px(6, 9, PAL.pale); }
  } else span(9, 4, 7, MOUTH);
  if (g.weed) { px(1, 2, PAL.weed); px(1, 3, PAL.weed); px(1, 4, PAL.weed); px(10, 1, PAL.weed); px(10, 2, PAL.weed); px(9, 3, PAL.weed); px(9, 4, '#6f9a4f'); }
}
// hela gästen (huvud + rock) i en liten bild GW×GH. → canvas
export function guestSprite(g, st = {}) {
  const key = `g${g.seed}:${st.blink ? 1 : 0}${st.talk ? 1 : 0}${st.glow ? 1 : 0}`;
  return sprite(key, GW, GH, (k) => {
    const L = g.look, hx = 14, hy = TOP + L.hy;
    const cc = COAT[L.coat], cl = COAT_LO[L.coat];
    // hals och rock
    k.fillStyle = SKIN_LO[L.skin]; k.fillRect(hx + 4, hy + 11, 4, 4);
    const by = hy + 14;
    for (let row = 0; row < GH - by; row++) {
      const half = Math.min(13, 9 + Math.floor(row / 2));
      k.fillStyle = cc; k.fillRect(20 - half, by + row, half * 2, 1);
      k.fillStyle = cl; k.fillRect(20 - half, by + row, 2, 1); k.fillRect(20 + half - 2, by + row, 2, 1);
      if (row < 9) { const v = Math.max(0, 4 - Math.floor(row / 2)); k.fillStyle = PAL.pale2; k.fillRect(20 - v, by + row, v * 2, 1); }
    }
    k.fillStyle = cl; k.fillRect(19, by + 6, 2, GH - by - 6);
    k.fillStyle = PAL.brass; k.fillRect(18, by + 12, 1, 1); k.fillRect(18, by + 18, 1, 1); k.fillRect(18, by + 24, 1, 1);
    // krage
    k.fillStyle = cl; k.fillRect(11, by, 4, 2); k.fillRect(25, by, 4, 2);
    if (g.drip) { k.fillStyle = PAL.lake; for (const [a, b] of [[9, 6], [10, 7], [30, 9], [29, 10], [12, 18], [27, 20], [9, 22], [31, 25]]) k.fillRect(a, by + b, 1, 2); }
    if (g.weed) { k.fillStyle = PAL.weed; k.fillRect(12, by + 1, 1, 4); k.fillRect(13, by + 2, 1, 2); k.fillRect(27, by + 1, 1, 3); }
    head(k, g, L, hx, hy, st);
  });
}
// fotot på legitimationen: bara huvudet (enligt photo), 14×14
export function photoSprite(g) {
  return sprite(`p${g.seed}`, 14, 16, (k) => { k.fillStyle = PAL.sage; k.fillRect(0, 0, 14, 16); head(k, g, { ...g.photo, hy: 0 }, 1, 3, { photo: true }); });
}
// handen på disken: fingrar (räknas), 14×8
export function handSprite(g) {
  return sprite(`h${g.seed}`, 16, 9, (k) => {
    const sk = SKIN[g.look.skin], lo = SKIN_LO[g.look.skin], n = g.fingers;
    k.fillStyle = COAT_LO[g.look.coat]; k.fillRect(0, 0, 16, 3);           // ärmen
    k.fillStyle = sk; k.fillRect(2, 3, 12, 3);                             // handryggen
    k.fillStyle = lo; k.fillRect(2, 5, 12, 1);
    const w = n * 2 - 1, x0 = 8 - Math.floor(w / 2);
    for (let f = 0; f < n; f++) {
      const len = f === 0 || f === n - 1 ? 2 : 3;
      k.fillStyle = sk; k.fillRect(x0 + f * 2, 6, 1, len); k.fillStyle = lo; k.fillRect(x0 + f * 2, 5 + len, 1, 1);
      if (g.frost) { k.fillStyle = '#e4f6fb'; k.fillRect(x0 + f * 2, 5 + len, 1, 1); k.fillStyle = '#b9dfe9'; k.fillRect(x0 + f * 2, 4 + len, 1, 1); }
    }
    if (g.frost) { k.fillStyle = '#d6eef5'; k.fillRect(3, 4, 2, 1); k.fillRect(10, 3, 2, 1); }
    // ringen sitter på ringfingret (näst sista): guld eller ärggrön, med en blänk
    if (g.ring) { const fx = x0 + (n - 2) * 2; k.fillStyle = g.ring === 2 ? '#4fae7c' : '#f0c23a'; k.fillRect(fx - 1, 6, 3, 1); k.fillStyle = g.ring === 2 ? '#9fe6bf' : '#fff0a0'; k.fillRect(fx + 1, 6, 1, 1); }
  });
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
export function silhouette(g, col) {
  return sprite(`s${g.seed}${col}`, GW, GH, (k) => {
    k.drawImage(guestSprite(g, {}), 0, 0);
    k.globalCompositeOperation = 'source-in'; k.fillStyle = col; k.fillRect(0, 0, GW, GH);
  });
}
export const headTop = (g) => TOP + g.look.hy - (g.look.style === 4 ? 2 : g.look.style === 3 ? 3 : 0);
export { rect };
