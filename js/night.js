// Nattskiftet: receptionen, gästerna en i taget, papperen, lampan, telefonen från rum 6, knackningarna och gryningen.
// Motorn kommer från Last Fire (eldvakten): nattens tidslopp, en resurs som ska räcka till gryningen (lampans ljus)
// och hot som eskalerar (knackningar efter varje felbeslut). Granskningen av gästerna är ny.
import { V, PAL, rect, panel, icon, blit, glow, cone, fog, rain, sprite, COAT } from './gfx.js';
import { vagg, utsikt, karm, lysror, tavla, bricknyckel, krok, matare, marke, disk, tak, klocka, telefon, kopp, skarm, gronDorr, korridor, drawStamp } from './scen.js';
import { text, para, textW, LINE, wrap } from './font.js';
import { skylt, hit, button, iconButton, scroll, endScroll, resetScroll, block, dot } from './ui.js';
import { G, say1, talk, talking } from './app.js';
import { L } from './i18n.js';
import { play, ambience, music, radio } from './sound.js';
import { RULES, ROOM6, R6_REPLY, R6_AGAIN, REGISTER, rulesFor, newRules, nightPlan, NIGHT_DATE, NIGHT_DAY, SECRET_NIGHT, LAST_NIGHT, YEAR, isLake, lakeNo } from './data.js';
import { revealGuest, revealScale, revealDesk } from './reveal.js';
import { makeNight, makeGuest, guestSprite, photoSprite, handSprite, signature, silhouette, seedOf, GW, GH, MARK, isHuman, rng } from './guests.js';
import { S, persist, hasGear, owns, today, answerCall, replyRoom6, register, missionEvent, decorNow } from './state.js';

export let N = null;
const SEG = 100;
const TH = 26, TOOLS_W = 36;   // flikarna LEG/BOKNING/REGLER (26 = 43 pt) och verktygskolumnen med namn
const LAMP_S = 16;           // sekunder ljus per streck

// ---------- start ----------
export function startNight(n, opts = {}) {
  // s4: en väns gäst spelas som dagens gäst (en gäst, natt 7:s regler) men med vännens utseende och regel
  const friend = opts.friend || null; if (friend) opts.daily = true;
  const daily = !!opts.daily, endless = !!opts.endless, storm = !!opts.storm;   // s6: stormnatten – strömavbrott, lampan är enda ljuset   // s1: oändligt nattskift – gäster tills tre fel, samma ordning hela kvällen
  const rules = daily ? rulesFor(7) : n === SECRET_NIGHT ? rulesFor(18) : rulesFor(n);
  const plan = daily ? { guests: 1, odd: 0.55, drain: 1 } : endless ? { guests: 8, odd: 0.45, drain: 0 } : storm ? { guests: 6, odd: 0.5, drain: 1 } : nightPlan(n);
  if (friend && friend.regel && !rules.includes(friend.regel)) friend.regel = '';
  const seed = friend ? friend.seed >>> 0 : daily ? seedOf('hollowmere-dag-' + today()) : endless ? seedOf('hollowmere-oandlig-' + today()) : seedOf(`natt-${n}-${S.done[n] || 0}-${Date.now() >> 16}`);
  const tutorial = n === 1 && !daily && !S.done[1];
  const { guests, ledger } = makeNight(seed, n, rules, plan, { tutorial, daily, friend: friend && { rule: friend.regel } });
  const segs = 4 + (hasGear('battery') ? 1 : 0) + (storm ? 1 : 0);
  const r = rng(seed ^ 0x5a5a);
  const uvTrial = n === 3 && !daily && !owns('toolbox') && !S.seen.uvProv;   // p2: prova UV-lampan en gång
  N = {
    n, daily, rules, plan, guests, ledger, gi: -1, phase: 'start', t0: G.t, clock: 0,
    lamp: segs * SEG, lampMax: segs * SEG, lampOn: false, uvLeft: owns('toolbox') ? 3 : uvTrial ? 1 : 0, uvTrial, uvUsed: false, uvOn: false, cam2: false, breather: owns('toolbox'),
    coffee: hasGear('coffee'), doc: 'id', results: [], pay: 0, mistakes: 0, pending: 0, flick: 0, darkUntil: 0,
    call: daily ? -1 : Math.max(1, Math.floor(guests.length / 2)) + (r.chance(0.5) ? 0 : -1), answered: false,
    guide: opts.guide || (tutorial && !S.seen.guide) ? 0 : null, bubble: null, reveal: null, leave: null, knock: null,
    bellSwing: 0, puddle: 0, tubeNext: 6, firstTap: true, lake: isLake(n) && !daily, newReg: [],
    endless, seed, friend, batch: 0, cam: null, cammed: false, storm, bolt: -9, boltNext: 3,
  };
  // s2: korridorkameran en gång per natt från natt 3 – en gäst före eller efter samtalet från rum 6
  N.camAt = !daily && !endless && !storm && n >= 3 && n !== SECRET_NIGHT && guests.length >= 4 ? (N.call >= 2 ? N.call - 1 : N.call + 1) : -1;
  if (endless) { N.call = -1; N.coffee = false; }
  G.go('night');
  G.talkY = null;
  ambience('amb_natt');
  if (N.lake) setTimeout(() => play('is_knak', 0.7), 400);
  if (hasGear('radio')) radio(true); else music(null);
  resetScroll('doc');
  const fresh = daily ? [] : newRules(n);
  G.st8(friend ? 'van_gast_start' : daily ? 'dagens_start' : n === 1 ? 'natt1_start' : 'natt_start');
  if (tutorial && !S.seen.intro) { S.seen.intro = 1; persist(); talk([{ who: 'vale', name: ['Hollowmere, 22:00', 'Hollowmere, 22:00'], text: ['The night porter, Edwin, left yesterday without a word. Tonight it is you at the desk.', 'Nattportiern Edwin slutade i går utan förklaring. I natt är det du som står i receptionen.'], voice: 'lag' }]); }
  if (storm) { G.st8('storm_start'); setTimeout(() => play('morker', 0.5), 600); }
  if (fresh.length && N.guide == null && !endless && !storm) G.show('rulecard', { rules: fresh, n });
  else if (n === SECRET_NIGHT) G.show('story', { n, intro: true });
  return N;
}
const clockText = (m) => { const t = (22 * 60 + Math.floor(m)) % (24 * 60); return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`; };
export const nightClock = () => clockText(N ? N.clock : 0);
const cur = () => (N && N.gi >= 0 && N.gi < N.guests.length ? N.guests[N.gi] : null);
const slot = (i) => (N.endless ? Math.min(470, (i + 1) * 18) : ((i + 1) / (N.guests.length + 1)) * 480);

// ---------- flödet ----------
function setPhase(p) { N.phase = p; N.t0 = G.t; }
// dagens uppdrag: säg till när ett blir klart (hämtas i lobbyn)
export function mission(k, add = 1) { const d = missionEvent(k, add); if (d.length) { play('uppdrag', 0.8); say1(L(['Task done! Collect it in the lobby.', 'Uppdrag klart! Hämta lönen i lobbyn.']), 'good'); G.st8('uppdrag_klart'); } }
function nextGuest() {
  N.gi++;
  resetScroll('doc');
  if (N.endless && N.gi >= N.guests.length) {   // s1: nästa omgång gäster, med en ny bokningsliggare
    N.batch++; const b = makeNight(N.seed + N.batch * 7919, N.n, N.rules, N.plan, {});
    b.guests.forEach((g) => { N.guests.push(g); }); N.ledger = b.ledger;
  }
  if (N.gi >= N.guests.length) { dawn(); return; }
  const g = cur();
  N.doc = 'id'; N.uvOn = false; N.cam2 = false; N.puddle = 0; N.tapGuest = 0;
  setPhase('arrive');
  if (g.bell) { play('klocka'); N.bellSwing = G.t; } else { N.bellSwing = 0; play('steg', 0.4); }
}
function speak(g, line, dur = 3.2) { N.bubble = { text: line, t: G.t, dur, g }; play(g.voice === 'fel' ? 'rost_fel' : g.voice === 'lag' ? 'rost_lag' : 'rost_mellan', 0.55); }
function decide(give) {
  const g = cur();
  if (!g || N.phase !== 'desk' || talking()) return;
  if (N.firstTap) { N.firstTap = false; if (!S.seen.forstaBeslut) { S.seen.forstaBeslut = 1; persist(); G.st8('forsta_beslut'); } }
  const human = isHuman(g), ok = give === human;
  N.results.push({ g, give, ok });
  if (!give) N.stamp = G.t;   // a6: stämpeln FULLT
  N.bubble = null;
  if (!give && !human) { N.reveal = G.t; N.revealG = g; if (g.rule === 'bell') { N.bellSwing = G.t; play('klocka', 0.7); } }   // a7
  if (N.daily) { if (!give && !human) register(g.rule); setPhase(give ? 'leave' : human ? 'leave' : 'reveal'); N.leave = { give, t: G.t }; if (give) play('nyckel'); else play('fullt'); if (!give && !human) play('avslojad'); setTimeout(() => (N.friend ? G.onFriendGuest : G.onDaily)?.(g, give, ok), give || human ? 900 : 1500); return; }
  if (give) {
    play('nyckel');
    if (human) { N.pay += 10; play('lugn', 0.7); mission('keys'); } else { N.mistakes++; N.pending++; N.flick = G.t; setTimeout(() => play('flimmer'), 500); note('bad', L(['Wrong key', 'Fel nyckel']), L(['{0} was not human.', '{0} var inte människa.'], g.name), L(['The rule: {0}', 'Regeln: {0}'], L(RULES[g.rule].short))); }
    N.leave = { give: true, t: G.t };
    setPhase('leave');
  } else {
    play('fullt');
    if (!human) {
      N.pay += 10; N.reveal = G.t; setPhase('reveal'); setTimeout(() => play('avslojad'), 150);
      note('good', L(['Right!', 'Rätt!']), L(['{0} broke the rule:', '{0} bröt mot regeln:'], g.name), L(RULES[g.rule].short));
      if (!S.seen.forstaAvslojad) { S.seen.forstaAvslojad = 1; persist(); G.st8('forsta_avslojad'); }
      mission('refuse');
      if (register(g.rule)) { N.newReg.push(g.rule); setTimeout(() => say1(L(['New in the Lake Register: {0}', 'Nytt i Sjöregistret: {0}'], L(REGISTER[g.rule])), 'good'), 700); }
    }
    else { N.mistakes++; N.pay -= 5; speak(g, ['But I booked … I have nowhere to go.', 'Men jag har ju bokat … Jag har ingenstans att ta vägen.'], 2.2); note('bad', L(['A real guest', 'En riktig gäst']), L(['{0} broke no rule. A complaint will be filed.', '{0} bröt inte mot någon regel. Det blir ett klagomål.'], g.name), L(['-5 wages', '-5 i lön'])); N.leave = { give: false, t: G.t + 1.4 }; setPhase('leave'); }
  }
}
// a6: stämpeln FULLT slås på papperet
function drawFullt(c, P) {
  const age = G.t - N.stamp, s = age < 0.08 ? 1.6 - age * 7.5 : 1, a = age > 0.9 ? Math.max(0, 1 - (age - 0.9) / 0.3) : 1;
  const lab = L(['NO VACANCY', 'FULLT']), w = textW(lab) * 2 + 14, h = 24, x = P.cx + (P.cw - 40) / 2, y = P.docY + P.docH - 26;
  // stämpeln: gummitryck med slitna fläckar, lutar en bildpunkt per åttonde; större det första ögonblicket
  const B = sprite('fullt' + lab, w + 8, h + 34, (k) => {
    const q = document.createElement('canvas'); q.width = w; q.height = h; const m = q.getContext('2d');
    rect(m, 1, 0, w - 2, h, '#b02a2a'); rect(m, 0, 1, w, h - 2, '#b02a2a'); m.clearRect(2, 2, w - 4, h - 4); rect(m, 4, 4, w - 8, 1, '#b02a2a'); rect(m, 4, h - 5, w - 8, 1, '#b02a2a'); rect(m, 4, 4, 1, h - 8, '#b02a2a'); rect(m, w - 5, 4, 1, h - 8, '#b02a2a');
    text(m, lab, w / 2, 5, { align: 'c', color: '#b02a2a', scale: 2 });
    for (let i = 0; i < w / 5; i++) { const r = (i * 2654435761) >>> 0; m.clearRect(r % w, (r >> 9) % h, 2, 1); }
    for (let xx = 0; xx < w; xx++) k.drawImage(q, xx, 0, 1, h, xx + 4, 24 - Math.floor(xx / 8), 1, h);
  });
  const lyft = Math.round((s - 1) * 14);
  c.save(); c.globalAlpha = 0.92 * a * (s > 1 ? 0.7 : 1); c.drawImage(B, Math.round(x - w / 2 - 4), Math.round(y - h / 2 - 18 - lyft)); c.restore();
}
// lappen efter beslutet (2,5 s): vad som var rätt eller fel och vilken regel det gällde
function note(kind, title, a, b) { N.note = { kind, title, a, b, t: G.t }; }
function drawNote(c, P) {
  const n = N.note; if (!n) return;
  const age = G.t - n.t; if (age > 2.5 || G.modal) { if (age > 2.5) N.note = null; return; }
  const w = P.cw - 24, x = P.cx + 12, la = wrap(n.a, w - 16), lb = wrap(n.b, w - 16), h = (la.length + lb.length) * LINE + 20;
  const y = Math.round(P.docY + 30 + Math.max(0, 1 - age * 10) * 6);
  panel(c, x, y, w, h, 'paper');
  const red = n.kind === 'bad', tw = textW(n.title) + 18, tx = Math.round(x + w / 2 - tw / 2);
  skylt(c, tx, y - 7, tw, red ? 'red' : 'crt');
  text(c, n.title, x + w / 2, y - 3, { align: 'c', color: red ? PAL.white : PAL.crt0 });
  let yy = y + 12;
  la.forEach((l) => { text(c, l, x + 8, yy, { color: PAL.ink }); yy += LINE; });
  lb.forEach((l) => { text(c, l, x + 8, yy, { color: red ? PAL.red : PAL.moss }); yy += LINE; });
}
function between() {
  if (N.endless) { N.pending = 0; if (N.mistakes >= 3) { endEndless(); return; } }
  if (N.pending > 0) { N.pending--; startKnock(); return; }
  if (N.gi === N.camAt && !N.cammed) { N.cammed = true; startCam(); return; }
  if (N.gi === N.call && !N.called) { N.called = true; setPhase('phone'); play('telefon'); return; }
  setPhase('pause');
}
function endEndless() {
  setPhase('dawn'); N.clock = 480; ambience('amb_gryning'); radio(false); music('gryning'); play('gryning');
  setTimeout(() => G.onEndless?.(N), 1400);
}
function dawn() {
  setPhase('dawn');
  N.clock = 480;
  ambience('amb_gryning'); radio(false); music('gryning');
  play('gryning');
  const ok = N.results.filter((r) => r.ok).length, wrong = N.results.length - ok;
  const stars = wrong === 0 ? 3 : wrong === 1 ? 2 : 1;
  N.stars = stars;
  setTimeout(() => G.onDawn?.(N), 1400);
}
function lightsOut() {
  if (N.phase === 'dark' || N.phase === 'dawn') return;
  N.lamp = 0; N.lampOn = false; N.bubble = null; setPhase('dark'); play('flimmer', 0.6); setTimeout(() => play('morker'), 700); ambience('amb_korridor'); radio(false);
  setTimeout(() => G.onDark?.(N), 1800);
}
export function useCoffee() { if (!N?.coffee) return; N.coffee = false; N.lamp = Math.min(N.lampMax, N.lamp + SEG); play('gava', 0.6); say1(L(['Hot coffee. A little more light.', 'Varmt kaffe. Lite mer ljus.']), 'good'); }
export function quitNight() { N = null; radio(false); }

// ---------- knackningarna (ett pussel för att skydda receptionen) ----------
function startKnock() {
  const r = rng(seedOf('knack' + N.n + N.gi + G.t));
  const len = Math.min(6, 3 + Math.floor(N.n / 6));
  const seq = Array.from({ length: len }, () => [1, 2, 3, 4, 5, 6, 7, 8][r.int(8)]);
  const first = !S.seen.knock; if (first) { S.seen.knock = 1; persist(); }
  N.knock = { seq, shown: 0, input: [], t: G.t + 1.0, reps: hasGear('camera') || first ? 2 : 1, state: 'show' };   // m6: 1 s «Lyssna!» innan dörrarna lyser
  setPhase('knock');
  play('knack_snabb', 0.8); ambience('amb_korridor');
}
function knockTap(room) {
  const k = N.knock;
  if (!k || k.state !== 'input') return;
  play('las', 0.8);
  k.input.push(room); k.flash = { room, t: G.t };
  const i = k.input.length - 1;
  if (k.seq[i] !== room) { k.state = 'fail'; k.t = G.t; play('morker', 0.8); N.lamp = Math.max(0, N.lamp - SEG); N.flick = G.t; return; }
  if (k.input.length === k.seq.length) { k.state = 'win'; k.t = G.t; play('lugn'); mission('knock'); }
}

// ---------- s2: korridorkameran – minns korridoren, något ändras, tryck på dörren ----------
const CAM_F = ['ajar', 'shadow', 'lamp', 'sign', 'tray', 'steps'];
function startCam() {
  const r = rng(seedOf('kam' + N.n + '-' + N.gi + '-' + (S.done[N.n] || 0) + '-' + Math.floor(G.t)));
  const base = [1, 2, 3, 4, 5, 6, 7, 8].map(() => ({ ajar: 0, shadow: 0, lamp: r.chance(0.75) ? 1 : 0, sign: r.chance(0.25) ? 1 : 0, tray: r.chance(0.2) ? 1 : 0, steps: 0 }));
  const room = 1 + r.int(8), f = CAM_F[r.int(CAM_F.length)];
  const after = base.map((o) => ({ ...o })); after[room - 1][f] ^= 1;
  const first = !S.seen.cam; if (first) { S.seen.cam = 1; persist(); }
  N.cam = { base, after, room, f, state: 'show', t: G.t + 0.8, look: hasGear('camera') || first ? 3.5 : 2.5, first, tap: 0 };
  setPhase('cam'); play('kamera'); ambience('amb_korridor');
}
function camTap(room) {
  const k = N.cam;
  if (!k || k.state !== 'find') return;
  k.tap = room; k.t = G.t;
  if (room === k.room) { k.state = 'win'; N.pay += 5; play('lugn'); G.st8('kamera_hittad'); }
  else camMiss();
}
function camMiss() { const k = N.cam; k.state = 'fail'; k.t = G.t; play('morker', 0.8); N.lamp = Math.max(0, N.lamp - SEG); N.flick = G.t; G.st8('kamera_missad'); }
const camWhat = (k) => {
  const on = k.after[k.room - 1][k.f];
  return L({ ajar: ['A door stood ajar', 'En dörr stod på glänt'], shadow: ['Feet under a door', 'Fötter under en dörr'], steps: ['Wet footprints', 'Blöta fotspår'],
    lamp: on ? ['A light came on', 'En lampa tändes'] : ['A light went out', 'En lampa slocknade'], sign: on ? ['A sign appeared', 'En skylt dök upp'] : ['A sign was gone', 'En skylt försvann'],
    tray: on ? ['A tray appeared', 'En bricka dök upp'] : ['A tray was gone', 'En bricka försvann'] }[k.f]);
};

// ---------- uppdatering ----------
export function update(dt) {
  if (!N) return;
  const busy = G.modal || talking();
  const g = cur();
  if (!busy && N.lampOn && ['desk', 'arrive', 'pause', 'leave'].includes(N.phase)) {
    N.lamp -= dt * (SEG / LAMP_S) * N.plan.drain; if (N.lamp <= 0) { lightsOut(); return; }
    // m7: sista strecket – säg till en gång per natt (och kaffet blinkar om man har det)
    if (N.lamp < SEG && !N.warned) { N.warned = true; play('fel', 0.7); say1(N.coffee ? L(['The lamp is almost out – switch it off, or drink the coffee.', 'Lampan är nästan slut – släck den, eller drick kaffet.']) : L(['The lamp is almost out – switch it off.', 'Lampan är nästan slut – släck den.']), 'bad'); }
  }
  if (busy) return;
  const age = G.t - N.t0;
  // klockan kryper mot nästa gästs tid
  if (N.phase !== 'dawn') { const target = N.gi < 0 ? 0 : slot(N.gi) + (N.phase === 'desk' ? Math.min(25, age * 0.4) : 0); N.clock += (Math.min(target, 470) - N.clock) * Math.min(1, dt * 2); }
  // lysröret blinkar då och då (ögon som lyser syns då)
  if (N.storm && G.t > N.boltNext && N.phase !== 'dawn') { N.bolt = G.t; N.boltNext = G.t + 5 + Math.random() * 5; setTimeout(() => play('morker', 0.35), 500); }
  if (!N.storm && G.t > N.tubeNext) { N.darkUntil = G.t + 0.45 + Math.random() * 0.3; N.tubeNext = G.t + 5 + Math.random() * 4; if (N.n >= 10 || N.rules.includes('glow')) play('flimmer', 0.35); }
  switch (N.phase) {
    case 'start': if (age > 0.8) nextGuest(); break;
    case 'arrive': if (age > 0.9) { setPhase('desk'); if (N.uvTrial && !N.uvHint && N.uvLeft > 0) { N.uvHint = 1; say1(L(['Try it free tonight: the UV lamp shows what is wrong. One use.', 'Prova gratis i natt: UV-lampan visar vad som är fel. En gång.']), 'good'); } if (N.daily && !S.seen.dailyHelp) { S.seen.dailyHelp = 1; persist(); } speak(g, g.hello, 3.4); } break;
    case 'reveal': if (age > 1.4) { N.leave = { give: false, t: G.t }; setPhase('leave'); } break;
    case 'leave': if (G.t - (N.leave?.t || 0) > 1.0 && (!N.note || G.t - N.note.t > 2.3)) { N.leave = null; N.reveal = null; if (N.daily) { setPhase('done'); break; } between(); } break;
    case 'pause': if (age > 0.6) nextGuest(); break;
    case 'phone': if (age > 10) { setPhase('pause'); } else if (Math.floor(age / 2.5) !== N.ringN) { N.ringN = Math.floor(age / 2.5); if (N.ringN) play('telefon', 0.8); } break;
    case 'knock': {
      const k = N.knock, step = 0.8;
      if (k.state === 'show') {
        const i = Math.floor((G.t - k.t) / step), total = k.seq.length * k.reps;
        if (i >= 0 && i < total && k.last !== i) { k.last = i; play('knack', 0.7); }
        if (i >= total + 0.5) { k.state = 'input'; k.t = G.t; }
      } else if ((k.state === 'win' || k.state === 'fail') && G.t - k.t > 1.4) { N.knock = null; ambience('amb_natt'); if (N.lamp <= 0) { lightsOut(); return; } between(); }
      break;
    }
    case 'cam': {
      const k = N.cam;
      if (k.state === 'show' && G.t - k.t > k.look) { k.state = 'static'; k.t = G.t; play('flimmer', 0.5); }
      else if (k.state === 'static' && G.t - k.t > 0.5) { k.state = 'find'; k.t = G.t; }
      else if (k.state === 'find' && G.t - k.t > 8) camMiss();
      else if ((k.state === 'win' || k.state === 'fail') && G.t - k.t > 2.2) { N.cam = null; ambience('amb_natt'); if (N.lamp <= 0) { lightsOut(); return; } between(); }
      break;
    }
    default: break;
  }
}

// ---------- ritningen ----------
export function lay() {
  // på höga skärmar: papperet högst 190 punkter, och det som blir över fördelas runt scenen
  const SH = 172, fixed = 20 + SH + 4 + TH + 1 + 8 + 32, avail = V.H - V.top - V.bot;
  const docH = Math.max(90, Math.min(150, avail - fixed)), extra = Math.max(0, avail - fixed - docH);
  const cx = V.cx, cw = V.cw, sy = V.top + 20 + Math.floor(extra * 0.45), deskY = sy + SH - 34;
  const gx = Math.round(cx + cw / 2 - GW), gy = deskY - 132;
  const docY = sy + SH + 4, btnY = docY + TH + 1 + docH + 7;
  return { cx, cw, sy, SH, deskY, gx, gy, btnY, docY, docH };
}
// s6: mörkret runt lampans sken i stormnatten – tre platta ringar, sedan mörkt (ritas en gång per storlek)
let maskC = null, maskK = '';
function stormMask(w, h, mx, my) {
  const k = `${w}x${h}@${mx},${my}`;
  if (maskK === k) return maskC;
  maskC = document.createElement('canvas'); maskC.width = w; maskC.height = h; maskK = k;
  const m = maskC.getContext('2d'); m.fillStyle = '#050808';
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const d = Math.hypot(x - mx, (y - my) * 1.15); const a = d > 76 ? 0.86 : d > 66 ? 0.62 : d > 55 ? 0.34 : 0; if (a) { m.globalAlpha = a; m.fillRect(x, y, 1, 1); } }
  return maskC;
}
const bolting = () => N?.storm && (G.t - N.bolt < 0.22 || (G.t - N.bolt > 0.32 && G.t - N.bolt < 0.44));
const isDark = () => N && !bolting() && (G.t < N.darkUntil || (N.storm && !N.lampOn && N.phase !== 'dawn'));

export function drawNight(c) {
  if (!N) return;
  const P = lay(), t = G.t, g = ['arrive', 'desk', 'reveal', 'leave'].includes(N.phase) ? cur() : null;   // a1: den som gått ritas inte igen
  G.talkY = P.btnY - 74;
  rect(c, 0, 0, V.W, V.H, PAL.ink);
  c.drawImage(disk(V.W, V.H - P.deskY), 0, P.deskY);
  drawScene(c, P, g, t);
  drawHud(c, P);
  if (N.phase === 'knock') drawKnock(c, P);
  else if (N.phase === 'cam') drawCam(c, P);
  else if (!N.daily || N.phase !== 'done') drawDocs(c, P, g);
  if (N.stamp && G.t - N.stamp < 1.2 && N.phase !== 'knock' && N.phase !== 'cam') drawFullt(c, P);
  drawButtons(c, P, g);
  if (!N.daily && N.phase !== 'knock' && N.phase !== 'cam') drawNote(c, P);
  if (N.guide != null) drawGuide(c, P);
}

function drawHud(c, P) {
  const y = P.sy - 17;
  c.drawImage(tak(V.W, P.sy), 0, 0);
  const title = N.endless ? L(['ENDLESS · {0}', 'OÄNDLIGT · {0}'], N.results.filter((r) => r.ok).length) : N.storm ? L(['STORM NIGHT', 'STORMNATTEN']) : N.friend ? L(["FRIEND'S GUEST", 'VÄNS GÄST']) : N.daily ? L(['DAILY GUEST', 'DAGENS GÄST']) : N.n === SECRET_NIGHT ? L(['SECRET NIGHT', 'HEMLIGA NATTEN']) : N.lake ? L(['LAKE WING {0}/8', 'SJÖFLYGELN {0}/8'], lakeNo(N.n)) : L(['NIGHT {0}', 'NATT {0}'], N.n);
  text(c, title, P.cx + 6, y + 3, { color: '#f08a6e' });
  if (N.endless) for (let k = 0; k < 3; k++) { const tx = P.cx + 10 + textW(title) + k * 7; rect(c, tx, y + 3, 5, 5, k < N.mistakes ? PAL.red0 : PAL.d3); }
  text(c, nightClock(), P.cx + P.cw / 2 - 4, y + 3, { align: 'c', color: PAL.crt0 });
  // lampans streck
  const segs = N.lampMax / SEG, bx = P.cx + P.cw - 34 - segs * 6;
  icon(c, 'lamp', bx - 18, y - 1, N.lampOn ? PAL.brass0 : PAL.sage, N.lampOn ? PAL.brass : PAL.d1);
  for (let i = 0; i < segs; i++) {
    const f = Math.max(0, Math.min(1, (N.lamp - i * SEG) / SEG));
    const lx = bx + i * 6, ly = y + 2, col = f < 0.35 && Math.floor(G.t * 4) % 2 ? ['#ffb49a', '#d6533f'] : ['#fff2b4', '#d8b850'];
    rect(c, lx, ly, 6, 11, '#060a0a'); rect(c, lx + 1, ly + 1, 4, 9, '#2a3834');
    if (f > 0) { const hh = Math.max(1, Math.round(9 * f)); rect(c, lx + 1, ly + 10 - hh, 4, hh, col[1]); rect(c, lx + 1, ly + 10 - hh, 1, hh, col[0]); }
  }
  iconButton(c, P.cx + P.cw - 22, y - 2, 'pause', () => G.show('pause'), { size: 18, pad: 6 });
}

const hx2 = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, f) => { const A = hx2(a), B = hx2(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * f).toString(16).padStart(2, '0')).join(''); };
function drawScene(c, P, g, t) {
  const { cx, cw, sy, SH, deskY, gx, gy } = P;
  // iPad: väggen fortsätter i skugga utanför spelytan
  if (V.W > cw + 1) { c.drawImage(vagg(V.W, SH, decorNow('wall').c, !!N.lake), 0, sy); rect(c, 0, sy, V.W, SH, 'rgba(8,12,12,0.6)'); }
  c.save(); c.beginPath(); c.rect(cx, sy, cw, SH); c.clip();
  // a2: mörkret kommer på 0,8 s – lysröret flimrar och slocknar
  const dAge = N.phase === 'dark' ? G.t - N.t0 : 99;
  const dark = isDark() || (N.phase === 'dark' && (dAge > 0.8 || [0, 2, 3, 6, 9].includes(Math.floor(dAge * 12))));
  // a3: gryningen syns i fönstret, lysröret släcks
  const dawnA = N.phase === 'dawn' ? Math.min(1, (G.t - N.t0) / 1.2) : 0;
  // väggen med tapetränder
  const wall = decorNow('wall').c;
  c.drawImage(vagg(cw, SH, wall, !!N.lake), cx, sy);
  // fönstret (dimma och regn ute, spegelbilden inne)
  const wx = cx + 5, wy = sy + 30, ww = 52, wh = 62;
  c.drawImage(utsikt(N.lake ? 'is' : 'natt'), wx, wy);
  if (N.lake) drawIce(c, wx, wy, ww, wh, t); else { fog(c, wx, wy + 22, ww, wh - 22, t, 0.32); rain(c, wx, wy, ww, wh, t); if (N.storm) rain(c, wx, wy, ww, wh, t * 1.7 + 3); }
  if (bolting()) { rect(c, wx, wy, ww, wh, 'rgba(230,240,255,0.55)'); const bx = wx + 14 + Math.floor(N.bolt * 7) % 24; for (let k = 0; k < 6; k++) rect(c, bx + (k % 2 ? 2 : -1) * (k > 2 ? 2 : 1), wy + k * 9, 2, 10, PAL.white); }
  if (g && g.reflection && ['desk', 'arrive', 'reveal', 'leave'].includes(N.phase)) {
    c.save(); c.beginPath(); c.rect(wx, wy, ww, wh); c.clip(); c.globalAlpha = 0.28 + 0.05 * Math.sin(t * 2);
    blit(c, silhouette(g, '#cfe0d8', true), wx + ww - 38, wy + 6, 1, true); c.restore();
  }
  if (dawnA > 0) {
    c.save(); c.globalAlpha = Math.floor(dawnA * 5) / 5; c.drawImage(utsikt('gryning'), wx, wy); c.restore();
  }
  c.drawImage(karm(), wx - 5, wy - 4);
  // höjdmätaren i mässing bakom gästen
  const mx = gx - 8;
  c.drawImage(matare(deskY - sy - 7), mx - 1, sy + 7);
  c.drawImage(marke(), mx - 3, gy + MARK * 2 - 1);
  // nyckeltavlan: 8 krokar, rum 6 har röd bricka och hänger alltid kvar
  drawKeyboard(c, cx + cw - 54, sy + 32);
  // lysröret
  const tubeOn = !dark && !N.storm && !(dawnA > 0.5 || (dawnA > 0.3 && Math.floor(G.t * 14) % 2));
  c.drawImage(lysror(tubeOn), Math.round(cx + cw / 2 - 46), sy + 3);
  if (tubeOn) cone(c, cx + cw / 2, sy + 13, 76, 180, SH - 13, '#e8ecc8', 0.12);
  // lampan lyser upp väggen bakom gästen (där skuggan syns)
  if (N.lampOn) { glow(c, gx + GW, gy + 66, 84, '#ffdf9a', 1.9); }
  // skuggan
  if (g && N.lampOn && ['desk', 'arrive', 'reveal'].includes(N.phase)) {
    c.save(); c.globalAlpha = 0.6;
    if (g.shadow >= 1) blit(c, silhouette(g, '#0b1010'), gx + 14, gy - 5);
    if (g.shadow >= 2) blit(c, silhouette(g, '#0b1010'), gx - 16, gy - 6);
    c.restore();
  }
  if (N.cam2) drawCam2(c, P, g);
  // gästen
  if (g) drawGuest(c, P, g, t);
  // a6: nyckeln flyger från tavlan till gästens hand
  if (g && N.phase === 'leave' && N.leave?.give && G.t - N.leave.t < 0.95) {
    const i = Math.max(0, Math.min(7, (g.room || 1) - 1)), sx = cx + cw - 54 + 6 + (i % 4) * 10 + 1, sy0 = sy + 32 + 6 + Math.floor(i / 4) * 20 + 2;
    const ex = gx + 50, ey = deskY - 12, f = Math.min(1, (G.t - N.leave.t) / 0.45), e = 1 - (1 - f) * (1 - f);
    const kx = Math.round(sx + (ex - sx) * e), ky = Math.round(sy0 + (ey - sy0) * e - Math.sin(f * Math.PI) * 18);
    c.save(); c.globalAlpha = f < 1 ? 1 : Math.max(0, 1 - (G.t - N.leave.t - 0.6) / 0.35);
    c.drawImage(bricknyckel(g.room || 1), kx - 3, ky - 4);
    if (f < 1) glow(c, kx + 1, ky + 2, 8, PAL.brass0, 1.2);
    c.restore();
  }
  if (N.storm && N.lampOn && !bolting() && N.phase !== 'dawn') c.drawImage(stormMask(cw, SH, gx + GW - cx, gy + 70 - sy), cx, sy);   // s6: bara lampans sken
  if (bolting()) rect(c, cx, sy, cw, SH, 'rgba(220,235,255,0.18)');   // s6: blixten lyser upp rummet
  // mörker när lysröret blinkar (och i stormnatten när lampan är släckt)
  if (dark) {
    rect(c, cx, sy, cw, SH, 'rgba(5,8,8,0.88)');
    if (g && g.glowEyes && ['desk', 'arrive'].includes(N.phase)) { const hx = gx + 28, hy = gy + (8 + g.look.hy) * 2 + 10; rect(c, hx + 4, hy, 6, 3, '#dff58a'); rect(c, hx + 14, hy, 6, 3, '#dff58a'); rect(c, hx + 6, hy, 2, 1, '#ffffff'); rect(c, hx + 16, hy, 2, 1, '#ffffff'); glow(c, hx + 12, hy, 10, '#dff58a', 1.3); }
  }
  // disken
  c.drawImage(disk(V.W, V.H - deskY), 0, deskY);
  // på disken: handen, pölen, klockan, kameran, telefonen
  if (g && ['desk', 'arrive', 'reveal'].includes(N.phase) && N.phase !== 'arrive') {
    const rf = N.phase === 'reveal' ? revF() : -1;
    const hs = Math.max(hasGear('glass') ? 1.5 : 1, rf >= 0 ? revealScale(g, rf) : 0), hxp = gx + 46 - Math.round((hs - 1) * 9), hyp = deskY - 4 - Math.round((hs - 1) * 8);
    if (g.drip) { N.puddle = Math.min(14, N.puddle + 0.02); const pw = Math.round(N.puddle * 1.6) + 26, px = hxp + 14 - (pw >> 1); rect(c, px + 2, deskY + 13, pw - 4, 5, '#2c5a5c'); rect(c, px, deskY + 14, pw, 3, '#2c5a5c'); rect(c, px + 3, deskY + 14, pw - 9, 1, '#8fd0c4'); rect(c, px + 6, deskY + 16, pw >> 2, 1, '#5f9a8c'); }
    rect(c, hxp + 3, deskY + Math.round(9 * hs), Math.round(29 * hs), 2, 'rgba(12,8,6,0.45)');
    blit(c, handSprite(g, hs), hxp - 2, hyp - Math.round(7 * hs));
    if (rf >= 0) revealDesk(c, P, g, rf, hxp, hyp, hs);
    if (g.drip) for (let k = 0; k < 2; k++) { const ph = (t * 1.3 + k * 0.5) % 1; const dy = Math.round(hyp + 6 + ph * 14); rect(c, hxp + 4 + k * 22, dy, 1, 2, '#8fd0c4'); rect(c, hxp + 4 + k * 22, dy + 2, 2, 1, '#d4fff4'); if (ph > 0.95) play('dropp', 0.25); }
  }
  drawBell(c, gx + 98, deskY - 8, t);
  drawMonitor(c, P, g, t);
  drawPhone(c, cx + cw - 34, deskY - 13, t);
  if (N.coffee) { const kx = cx + cw - 58, ky = deskY - 10;
    if (N.lamp < SEG && Math.floor(t * 3) % 2) { glow(c, kx + 4, ky + 4, 12, PAL.brass0, 1.4); } c.drawImage(kopp(), kx - 1, ky + 7); for (let q = 0; q < 2; q++) rect(c, kx + 2 + q * 3 + (Math.floor(t * 2 + q) % 2), ky + 2 - Math.floor(t * 3 + q * 2) % 4, 1, 3, 'rgba(230,236,214,0.45)'); hit(kx - 4, ky - 6, 18, 18, () => useCoffee()); }
  if (N.lake) drawFrost(c, cx, sy, cw, SH);
  if (dawnA > 0) { c.save(); c.globalAlpha = 0.16 * dawnA; rect(c, cx, sy, cw, SH, '#f0a890'); c.globalAlpha = 0.22 * dawnA; c.fillStyle = '#ffe0b0'; for (let y = wy; y < deskY; y++) { const f = (y - wy) / (deskY - wy), x0 = wx + ww * (0.1 + 0.9 * Math.max(0, f - 0.3)) + (f > 0.55 ? (f - 0.55) * 20 : 0), x1 = wx + ww + 60 * f; if (y > wy + 8) c.fillRect(Math.round(x0), y, Math.round(x1 - x0), 1); } c.restore(); }
  // lysrörsbrus och ljuset
  if (N.flick && G.t - N.flick < 1.2 && Math.floor(G.t * 18) % 3 === 0) rect(c, cx, sy, cw, SH, 'rgba(0,0,0,0.6)');
  if (N.phase === 'dark') {
    c.save(); c.globalAlpha = Math.min(1, dAge / 0.8); rect(c, cx, sy, cw, SH, PAL.ink);
    c.globalAlpha = Math.max(0, Math.min(1, (dAge - 0.7) / 0.4)); text(c, L(['The lights went out …', 'Ljuset slocknade …']), cx + cw / 2, sy + SH / 2, { align: 'c', color: PAL.red0 }); c.restore();
  }
  c.restore();
  // pratbubblan ovanför gästen
  if (N.bubble && g && G.t - N.bubble.t < N.bubble.dur + 0.4) drawBubble(c, P, N.bubble);
}

// Sjöflygeln: isen och snön utanför fönstret, frost i hörnen
function drawIce(c, x, y, w, h, t) {
  fog(c, x, y + 20, w, h - 24, t, 0.3);
  for (let i = 0; i < 16; i++) { const sx = x + ((i * 37 + Math.floor(t * 4 + i) * 3) % w), syy = y + ((i * 23 + t * (8 + (i % 4) * 3)) % (h - 14)); rect(c, sx, syy, i % 4 ? 1 : 2, i % 4 ? 1 : 2, '#f4fbfb'); }
}
function drawFrost(c, x, y, w, h) {
  const F = sprite(`frost${w}x${h}`, w, h, (k) => {
    for (const sida of [0, 1]) for (let i = 0; i < 9; i++) {   // isblommor som växer in från hörnen
      let px = sida ? w - 1 : 0, py = i * 4, dx = (sida ? -1 : 1) * (0.8 + (i % 3) * 0.2), dy = 0.35 + (i % 4) * 0.12; const l = 26 - i * 2.4;
      for (let j = 0; j < l; j++) { k.fillStyle = j < l * 0.5 ? 'rgba(232,248,252,0.85)' : 'rgba(180,220,232,0.6)'; k.fillRect(Math.round(px), Math.round(py), 1, 1); if (j % 4 === 2) { k.fillRect(Math.round(px), Math.round(py) - 2, 1, 2); k.fillRect(Math.round(px + dx), Math.round(py) + 1, 1, 2); } px += dx; py += dy; }
    }
  });
  c.drawImage(F, x, y);
}
const revF = () => N.revealHold ?? Math.max(0, Math.min(1, (G.t - (N.reveal ?? N.t0)) / 1.4));   // revealHold: bara provet
function drawGuest(c, P, g, t) {
  const { gx, gy, deskY } = P;
  if (N.phase === 'leave' && N.revealG === g) return;   // a7: den avslöjade är borta
  let alpha = 1, dx = 0;
  if (N.phase === 'arrive') alpha = Math.min(1, (G.t - N.t0) / 0.9);
  if (N.phase === 'leave' && N.leave) { const f = Math.max(0, Math.min(1, (G.t - N.leave.t) / 1.0)); alpha = 1 - f; dx = N.leave.give ? f * 40 : -f * 20; }
  const typing = N.bubble && G.t - N.bubble.t < Math.min(N.bubble.dur, L(N.bubble.text).length / 30);
  const talkNow = typing && Math.floor(G.t * 8) % 2 === 0;
  const blinkNow = g.blink && ((G.t + g.blinkAt * 3) % (2.2 + g.blinkAt)) < 0.16;
  c.save(); c.globalAlpha = alpha;
  c.beginPath(); c.rect(P.cx, P.sy, P.cw, deskY - P.sy); c.clip();
  let s = guestSprite(g, { blink: blinkNow, talk: talkNow });
  if (N.phase === 'reveal') revealGuest(c, P, g, s, revF(), G.t);   // a7: varje varelse på sitt sätt
  else blit(c, s, gx + dx, gy);
  // andedräkten i kylan
  if (g.breath && N.phase === 'desk' && N.rules.includes('breath')) {
    const ph = (G.t + g.blinkAt) % 3.2;
    if (ph < 1.4) { c.globalAlpha = (1 - ph / 1.4) * 0.6 * alpha; const bx = gx + 54 + ph * 6, by = gy + (8 + g.look.hy + 9) * 2 - ph * 8; const o = Math.round(ph * 3); rect(c, bx, by, 6 + o, 3, '#dfe9e0'); rect(c, bx + 2, by - 2, 5 + o, 2, '#dfe9e0'); rect(c, bx + 1, by + 3, 4 + o, 1, '#a9bab2'); rect(c, bx + 7 + o, by - 4, 3, 2, '#c8d6cc'); }
  }
  c.restore();
  // UV-lampan (Portierns verktygslåda): det som är fel lyser lila
  if (N.uvOn && g.rule && N.phase === 'desk') drawUV(c, P, g);
  // tryck på gästen: hen säger något igen (och man ser munnen)
  if (N.phase === 'desk' && !G.modal) hit(gx + 10, gy + 20, GW * 2 - 20, deskY - gy - 30, () => { N.tapGuest = (N.tapGuest || 0) + 1; speak(g, N.tapGuest % 2 ? g.hello : (g.ask6 ? g.hello : [`${g.name}.`, `${g.name}.`]), 2.6); }, { quiet: true });
}
function drawUV(c, P, g) {
  const { gx, gy, deskY } = P, hy = gy + (8 + g.look.hy) * 2;
  const box = (x, y, w, h) => { const p = Math.floor(G.t * 6) % 2 ? '#c9a8ff' : '#8a63d6'; rect(c, x, y, w, 1, p); rect(c, x, y + h, w, 1, p); rect(c, x, y, 1, h, p); rect(c, x + w, y, 1, h + 1, p); };
  const map = {
    fingers: () => box(gx + 44, deskY - 12, 36, 22), drip: () => box(gx + 12, gy + 70, 56, 60), weed: () => box(gx + 20, hy - 4, 40, 40), teeth: () => box(gx + 30, hy + 14, 22, 10),
    photo: () => box(gx + 26, hy - 2, 28, 16), blink: () => box(gx + 30, hy + 8, 20, 6), glow: () => box(gx + 30, hy + 8, 20, 6), height: () => box(gx - 12, gy + 14, 20, 10),
    breath: () => box(gx + 40, hy + 10, 16, 12), shadow: () => box(gx + 60, gy + 30, 40, 80), twoshadows: () => box(gx - 20, gy + 30, 40, 80), reflection: () => box(P.cx + 4, P.sy + 29, 54, 64),
    camera: () => box(P.cx + 4, P.deskY - 46, 52, 42), bell: () => box(gx + 92, P.deskY - 16, 20, 16), room6: () => box(gx + 20, hy + 14, 40, 10),
    ring: () => box(gx + 44, deskY - 12, 36, 22), frost: () => box(gx + 44, deskY - 12, 36, 22), pupils: () => box(gx + 30, hy + 8, 20, 6), echo: () => box(gx + 20, hy + 14, 40, 10),
  };
  (map[g.rule] || (() => {}))();
  if (['booking', 'expiry', 'signature', 'born', 'stamp', 'mirror'].includes(g.rule) && Math.floor(G.t * 3) % 2) text(c, L(['UV: check the papers', 'UV: kolla papperen']), P.cx + P.cw / 2, P.deskY - 50, { align: 'c', color: '#c9a8ff', outline: PAL.ink });
}
function drawBubble(c, P, b) {
  const s = L(b.text), lines = wrap(s, P.cw - 24), w = Math.max(...lines.map((l) => textW(l))) + 10, h = lines.length * LINE + 6;
  const x = Math.round(Math.min(P.cx + P.cw - w - 4, Math.max(P.cx + 4, P.gx + GW - w / 2))), y = P.sy + (lines.length > 1 ? 1 : 3);
  const n = Math.floor((G.t - b.t) * 30);
  const E = '#241d16', F = b.g?.voice === 'fel' ? '#d3dcc0' : '#f3f0da', mx = Math.max(x + 6, Math.min(x + w - 12, P.gx + GW - 3));
  rect(c, x + 2, y + h, w - 3, 1, 'rgba(4,8,8,0.4)');
  rect(c, x + 2, y, w - 4, h, E); rect(c, x, y + 2, w, h - 4, E); rect(c, x + 1, y + 1, w - 2, h - 2, E); rect(c, x + 2, y + 1, w - 4, h - 2, F); rect(c, x + 1, y + 2, w - 2, h - 4, F); rect(c, x + 2, y + h - 2, w - 4, 1, mix(F, '#7a7a60', 0.35));
  for (let i = 0; i < 5; i++) { rect(c, mx + (i >> 1), y + h - 1 + i, 7 - i, 1, E); if (i < 4) rect(c, mx + 1 + (i >> 1), y + h - 1 + i, 5 - i, 1, F); }
  let left = n;
  lines.forEach((ln, i) => { if (left <= 0) return; text(c, ln.slice(0, left), x + 5, y + 3 + i * LINE, { color: b.g?.voice === 'fel' ? PAL.red2 : PAL.ink }); left -= ln.length + 1; });
}
function drawKeyboard(c, x, y) {
  c.drawImage(tavla(), x - 1, y - 2);
  for (let i = 0; i < 8; i++) {
    const kx = x + 3 + (i % 4) * 11, ky = y + 3 + Math.floor(i / 4) * 21, room = i + 1, taken = N.results.some((r) => r.give && r.g.room === room);
    c.drawImage(krok(), kx + 2, ky);
    if (room === 6 || !taken) c.drawImage(bricknyckel(room), kx, ky + 2); else text(c, String(room), kx + 5, ky + 8, { align: 'c', color: '#3f6a5e' });
  }
}
function drawBell(c, x, y, t) {
  const sw = N.bellSwing && t - N.bellSwing < 1.2 ? Math.round(Math.sin((t - N.bellSwing) * 30) * (1.2 - (t - N.bellSwing))) : 0;
  blit(c, klocka(decorNow('bell').c), x + sw - 2, y);
  if (N.bellSwing && t - N.bellSwing < 0.5) for (const s of [-1, 1]) for (let k = 0; k < 3; k++) rect(c, x + 8 + s * (12 + k * 2), y + 1 + k * 3, 1, 3, 'rgba(248,232,164,0.7)');
  hit(x - 2, y - 2, 20, 16, () => play('klocka', 0.5), { quiet: true });
}
function drawPhone(c, x, y, t) {
  const ring = N.phase === 'phone';
  const dy = ring && Math.floor(t * 16) % 2 ? -2 : 0, dx = ring ? (Math.floor(t * 24) % 3) - 1 : 0;
  if (ring && Math.floor(t * 4) % 2) glow(c, x + 10, y + 6, 22, PAL.red0, 1.4);
  x += dx;
  blit(c, telefon(), x - 1, y + 3 + dy);
  if (ring) for (const s of [-1, 1]) for (let k = 0; k < 2; k++) if (Math.floor(t * 8 + k) % 2) rect(c, x + 13 + s * (16 + k * 3), y + 2 - k, 1, 6 + k * 2, '#ffb49a');
  if (ring) {
    hit(x - 10, y - 16, 38, 34, answer);
    // lappen: «Rum 6 ringer – tryck på telefonen», med sekunderna som är kvar
    const lab = L(['Room 6 is calling!', 'Rum 6 ringer!']), sub = L(['Tap the phone', 'Tryck på telefonen']), w = Math.max(textW(lab), textW(sub)) + 14, lx = Math.round(x + 20 - w), ly = y - 34;
    panel(c, lx, ly, w, 25, 'crt');
    text(c, lab, lx + w / 2, ly + 4, { align: 'c', color: Math.floor(t * 4) % 2 ? PAL.white : PAL.crt0 });
    text(c, sub, lx + w / 2, ly + 14, { align: 'c', color: PAL.crt1 });
    const left = Math.max(0, 1 - (G.t - N.t0) / 10); rect(c, lx + 2, ly + 22, Math.round((w - 4) * left), 1, PAL.red0);
    hit(lx, ly, w, 25, answer);
  }
}
function answer() {
  if (N.phase !== 'phone') return;
  play('lur');
  if (!N.daily && N.n !== SECRET_NIGHT) answerCall(N.n);
  if (!N.daily) mission('call');
  const line = N.lake ? LAKE_CALLS[(N.n - 22) % LAKE_CALLS.length] : N.n === SECRET_NIGHT ? ['The dam keeper: «Mrs Vale, the water is rising. Open the sluice or the valley stays dry.»', 'Dammvakten: «Fru Vale, vattnet stiger. Öppna luckan, annars förblir dalen torr.»'] : ROOM6[(N.n - 1) % ROOM6.length];
  setPhase('call');
  G.talkY = null;
  // s3: i nätterna 1–20 får spelaren svara rum 6, och nästa samtal minns svaret
  const r6 = !N.lake && N.n !== SECRET_NIGHT && !N.daily, who = { who: 'phone', name: ['Room 6', 'Rum 6'], voice: 'fel' };
  const lines = [{ ...who, text: line }];
  if (r6 && S.r6?.last && R6_AGAIN[S.r6.last]) lines.unshift({ ...who, text: R6_AGAIN[S.r6.last] });
  talk(lines, () => { if (r6) G.show('reply', { n: N.n }); else setPhase('pause'); });
}
export function replyCall(k) {
  if (!N || N.phase !== 'call') return;
  const cnt = replyRoom6(N.n, k), arr = R6_REPLY[k];
  G.st8('rum6_' + k);
  talk([{ who: 'phone', name: ['Room 6', 'Rum 6'], text: arr[Math.min(cnt, arr.length) - 1], voice: 'fel' }], () => setPhase('pause'));
}
const LAKE_CALLS = [
  ['…the ice is so thin tonight. Count their fingers, and look at the rings.', '…isen är så tunn i natt. Räkna fingrarna, och titta på ringarna.'],
  ['The stamp. Edwin always checked the stamp.', 'Stämpeln. Edwin kollade alltid stämpeln.'],
  ['Look them in the eyes. The lake takes the dark part first.', 'Titta dem i ögonen. Sjön tar den mörka delen först.'],
  ['Did you hear that? Someone said your words again.', 'Hörde du? Någon sa dina ord igen.'],
  ['Read the name the right way round. They write from the other side.', 'Läs namnet åt rätt håll. De skriver från andra sidan.'],
  ['Their hands are so cold. Don\'t shake them.', 'Deras händer är så kalla. Ta dem inte i hand.'],
  ['They remember the old rules too. All of them.', 'De minns de gamla reglerna också. Alla.'],
  ['When the ice breaks, keep the key. Please.', 'När isen brister, behåll nyckeln. Snälla.'],
];
function drawMonitor(c, P, g, t) {
  const x = P.cx + 5, y = P.deskY - 44, w = 50, h = 40;
  c.drawImage(skarm(), x - 1, y - 1);
  const sx = x + 3, sy = y + 3, sw = 42, sh = 27;
  if (g && g.cam && ['desk', 'arrive'].includes(N.phase)) { const mx = sx + 18; rect(c, mx + 1, sy + 5, 5, 5, '#e4ffe0'); rect(c, mx, sy + 10, 7, 3, '#e4ffe0'); rect(c, mx - 1, sy + 12, 9, 9, '#b4dcae'); rect(c, mx + 1, sy + 21, 2, 4, '#b4dcae'); rect(c, mx + 4, sy + 21, 2, 4, '#b4dcae'); rect(c, mx + 2, sy + 7, 1, 1, '#14281c'); rect(c, mx + 4, sy + 7, 1, 1, '#14281c'); }
  if (N.flick && G.t - N.flick < 3) for (let k = 0; k < 6; k++) rect(c, sx, sy + ((t * 40 + k * 7) % sh), sw, 1, PAL.crt1);
  rect(c, sx, sy + (Math.floor(t * 9) % sh), sw, 1, 'rgba(210,255,210,0.14)');
  text(c, (L(['CAM ', 'KAM ']) + (N.cam2 ? 2 : 1)), x + 4, y + h - 9, { color: '#efe0b8' });
  rect(c, x + w - 9, y + h - 8, 5, 5, '#1c1410'); rect(c, x + w - 8, y + h - 7, 3, 3, Math.floor(t * 2) % 2 ? '#ff6a50' : '#6a1f1c');
  if (owns('toolbox')) hit(x, y, w, h, () => { N.cam2 = !N.cam2; play('kamera'); });
}
// extra kameran (verktygslådan): gästen bakifrån, skuggan syns utan lampa
function drawCam2(c, P, g) {
  if (!g || N.phase !== 'desk') return;
  const x = P.cx + P.cw - 60, y = P.sy + 84, w = 54, h = 46;
  panel(c, x - 2, y - 2, w + 4, h + 4, 'crt');
  rect(c, x, y, w, h, PAL.crt3);
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  if (g.shadow >= 1) { c.globalAlpha = 0.7; blit(c, silhouette(g, '#08120c', true), x + 14, y + 2); }
  if (g.shadow >= 2) blit(c, silhouette(g, '#08120c', true), x + 2, y + 2);
  c.globalAlpha = 1; c.drawImage(baksida(g), x + 8, y + 4);
  if (g.drip) for (let k = 0; k < 4; k++) rect(c, x + 16 + k * 5, y + 30 + ((G.t * 20 + k * 4) % 14), 1, 2, PAL.crt0);
  c.restore();
  text(c, L(['CAM 2', 'KAM 2']), x + 2, y + h - 9, { color: PAL.crt0 });
}

// gästen bakifrån i skärmens gröna toner (halva storleken)
const baksida = (g) => sprite('bak' + g.seed, GW, GH, (k) => { k.drawImage(silhouette(g, '#8fb58a', true), 0, 0); k.globalCompositeOperation = 'source-atop'; rect(k, 24, 0, 16, GH, '#6c9468'); rect(k, 0, 8 + g.look.hy, 40, 9, '#5c845c'); rect(k, 12, 8 + g.look.hy, 6, 9, '#7aa676'); rect(k, 19, 24 + g.look.hy, 1, 50, '#4c724e'); rect(k, 8, 24 + g.look.hy, 3, 40, '#a9cfa0'); });

// ---------- papperen: legitimation, bokningar, regler ----------
// flikarnas och verktygens lägen (guiden pekar på dem)
const tabRect = (P, i) => { const tw = Math.floor((P.cw - 8 - TOOLS_W) / 3); return [P.cx + 4 + i * tw, P.docY, tw - 2, TH]; };
const toolRect = (P, i) => [P.cx + P.cw - TOOLS_W, P.docY + i * 36, TOOLS_W - 2, 34];
function drawDocs(c, P, g) {
  const { cx, cw, docY } = P, dw = cw - 8 - TOOLS_W;
  const tabs = [['id', L(['ID', 'LEG'])], ['book', L(['BOOKINGS', 'BOKNING'])], ['rules', L(['RULES', 'REGLER'])]];
  tabs.forEach(([k, lab], i) => {
    const on = N.doc === k, [x, , w] = tabRect(P, i);
    const T = on ? ['#2a2a20', '#dfe5cb', '#f7f6e2', '#a8322f'] : ['#120d09', '#8a7a58', '#b8a67c', '#5e5138'];
    rect(c, x + 2, docY, w - 4, TH, T[0]); rect(c, x, docY + 2, w, TH - 2, T[0]); rect(c, x + 2, docY + 1, w - 4, TH, T[1]); rect(c, x + 1, docY + 2, w - 2, TH - 1, T[1]); rect(c, x + 2, docY + 1, w - 4, 1, T[2]); rect(c, x + 1, docY + 3, 1, TH - 3, T[2]); rect(c, x + 5, docY + 4, w - 10, 1, T[3]);
    if (!on) rect(c, x + 1, docY + TH - 3, w - 2, 3, '#6e6044');
    text(c, lab, x + w / 2, docY + Math.round((TH - 7) / 2) + 1, { align: 'c', color: on ? PAL.ink : '#20180e' });
    if (k === 'rules' && newRules(N.n).length && !N.seenRules && !N.daily) dot(c, x + w - 7, docY - 2);
    hit(x, docY, w, TH, () => openDoc(k));
  });
  const x = cx + 4, y = docY + TH + 1, h = P.docH;
  panel(c, x, y, dw, h, 'paper');
  if (N.doc === 'rules') drawRules(c, x, y, dw, h);
  else if (!g || !['desk', 'reveal'].includes(N.phase)) para(c, L(['The desk is empty. Listen for the bell.', 'Disken är tom. Lyssna efter klockan.']), x + 8, y + 8, dw - 16, { color: PAL.moss });
  else if (N.doc === 'id') drawId(c, x, y, dw, h, g);
  else drawLedger(c, x, y, dw, h, g);
  // verktygen till höger, med namn: lampan, UV, andrum
  const tool = (i, ic, lab, fn, o) => {
    const [tx, ty, tw] = toolRect(P, i);
    iconButton(c, tx + Math.floor((tw - 22) / 2), ty, ic, fn, o);
    if (globalThis.__ovf && textW(lab) > tw + 2) globalThis.__ovf.add(`verktyg ${tw}px: «${lab}» ${textW(lab)}px`);
    text(c, lab, tx + tw / 2, ty + 24, { align: 'c', color: o.on ? '#ffe9a0' : '#e6dcc0', outline: '#1c130d' });
    hit(tx, ty + 20, tw, 14, fn, { quiet: true });
  };
  tool(0, 'lamp', L(['LAMP', 'LAMPA']), toggleLamp, { on: N.lampOn, col: N.lampOn ? PAL.brass0 : PAL.pale });
  if ((owns('toolbox') || N.uvTrial) && !N.daily) {
    const prova = N.uvTrial && N.uvLeft > 0 && !N.uvOn;
    tool(1, 'uv', prova ? L(['TRY', 'PROVA']) : 'UV', () => {
      if (N.phase !== 'desk') return; if (N.uvOn) { N.uvOn = false; return; }
      if (N.uvLeft <= 0) { say1(N.uvTrial ? L(['The trial is used. The porter\'s toolbox has three every night.', 'Provet är använt. Portierns verktygslåda har tre varje natt.']) : L(['The UV battery is empty tonight.', 'UV-batteriet är slut i natt.'])); return; }
      N.uvLeft--; N.uvOn = true; play('lampa');
      if (N.uvTrial) { N.uvUsed = true; S.seen.uvProv = 1; persist(); G.st8('uv_prova'); }
    }, { on: N.uvOn || (prova && Math.sin(G.t * 6) > 0), badge: N.uvLeft });
  }
  if (owns('toolbox') && !N.daily) {
    tool(2, 'door', L(['WAIT', 'VÄNTA']), () => {
      if (N.phase !== 'desk' || !N.breather) return;
      N.breather = false; N.bubble = null;
      say1(L(['You ask the guest to wait in the lobby. A breather.', 'Du ber gästen vänta i lobbyn. Ett andrum.']));
      N.leave = { give: false, t: G.t }; setPhase('leave');
    }, { on: false, badge: N.breather ? 1 : 0 });
  }
}
function openDoc(k) { N.doc = k; resetScroll('doc'); play('sida', 0.6); if (k === 'rules') N.seenRules = true; }
function toggleLamp() { if (N.phase === 'dark') return; N.lampOn = !N.lampOn; play('lampa'); }
function drawRules(c, x, y, w, h) {
  const all = N.rules, fresh = newRules(N.n);
  text(c, L(['TONIGHT\'S RULES', 'NATTENS REGLER']), x + 8, y + 5, { color: PAL.red });
  const lines = []; all.forEach((k) => wrap(L(RULES[k].short), w - 30).forEach((ln, i) => lines.push([k, ln, i])));
  const off = scroll(c, 'doc', x + 2, y + 17, w - 4, h - 19, lines.length * LINE + 6);
  lines.forEach(([k, ln, i], j) => {
    const yy = y + 19 + j * LINE - off;
    if (i === 0) text(c, '•', x + 7, yy, { color: PAL.moss });
    text(c, ln, x + 14, yy, { color: PAL.ink });
    if (i === 0 && fresh.includes(k) && !N.daily) text(c, L(['NEW', 'NY']), x + w - 8, yy, { align: 'r', color: PAL.red });
    if (i === 0) hit(x, yy - 1, w, LINE, () => G.show('rulecard', { rules: [k], n: N.n, one: true }), { quiet: true });
  });
  endScroll(c);
}
function drawId(c, x, y, w, h, g) {
  text(c, L(['HOLLOWMERE COUNTY · IDENTITY CARD', 'HOLLOWMERE LÄN · ID-KORT']), x + w / 2, y + 5, { align: 'c', color: PAL.red });
  const ps = hasGear('glass') ? 3 : 2, px = x + 8, py = y + 18;
  rect(c, px - 2, py - 2, 14 * ps + 4, 16 * ps + 4, '#a9b593'); rect(c, px - 1, py - 1, 14 * ps + 2, 16 * ps + 2, '#2a2a20');
  blit(c, photoSprite(g, ps / 2), px, py);
  if (h > 120) { rect(c, x + w - 27, y + h - 27, 18, 18, '#cdd5b8'); rect(c, x + w - 25, y + h - 25, 14, 14, '#dfe5cb'); for (let i = 0; i < 5; i++) rect(c, x + w - 23 + i, y + h - 14 - i * 2, 10 - i * 2, 2, i % 2 ? '#a9b593' : '#b9c4a4'); }
  const fx = px + 14 * ps + 8, fw = x + w - fx - 6;
  const row = (lab, val, yy, mir) => {
    text(c, lab, fx, yy, { color: PAL.moss });
    if (mir) { c.save(); c.translate(fx * 2 + textW(val), 0); c.scale(-1, 1); text(c, val, fx, yy + 9, { color: PAL.ink }); c.restore(); } else text(c, val, fx, yy + 9, { color: PAL.ink });
  };
  if (N.rules.includes('stamp') && g.stamp) drawStamp(c, px + 14 * ps - 10, py + 16 * ps - 11);
  row(L(['NAME', 'NAMN']), g.name, py, g.mirror);
  row(L(['BORN', 'FÖDD']), String(g.born), py + 21);
  row(L(['VALID TO', 'GILTIGT TILL']), String(g.expires), py + 42);
  const sy = Math.max(py + 16 * ps + 6, py + 64);
  if (sy + 22 < y + h) {
    text(c, L(['SIGNATURE', 'NAMNTECKNING']), x + 8, sy, { color: PAL.moss });
    rect(c, x + 8, sy + 19, Math.min(90, w - 16), 1, PAL.sage);
    signature(c, g.sig, x + 12, sy + 9, 50, 9, PAL.ink);
  }
  void fw;
}
// länets stämpel: en röd ring med en stjärna, lite sned
function drawLedger(c, x, y, w, h, g) {
  text(c, L(['BOOKINGS · {0}', 'BOKNINGAR · {0}'], L(NIGHT_DATE(N.n), NIGHT_DAY(N.n))), x + 8, y + 5, { color: PAL.red });
  const sig = N.rules.includes('signature'), rh = sig ? 14 : 11;
  const off = scroll(c, 'doc', x + 2, y + 17, w - 4, h - 19, N.ledger.length * rh + 6);
  N.ledger.forEach((e, i) => {
    const yy = y + 19 + i * rh - off;
    text(c, e.name, x + 8, yy + (sig ? 2 : 0), { color: PAL.ink });
    text(c, L(['RM {0}', 'RUM {0}'], e.room), x + w - (sig ? 54 : 10), yy + (sig ? 2 : 0), { align: 'r', color: PAL.moss });
    if (sig) signature(c, e.sig, x + w - 46, yy + 1, 36, 9, PAL.moss);
  });
  endScroll(c);
  void g;
}

// ---------- knappar: Ge nyckel / Fullt ----------
function drawButtons(c, P, g) {
  const { cx, cw, btnY } = P, bw = Math.floor((cw - 12) / 2);
  const can = N.phase === 'desk' && !talking();
  if (N.phase === 'knock' || N.phase === 'cam' || N.phase === 'done') return;
  button(c, cx + 4, btnY, bw, 26, L(['NO VACANCY', 'FULLT']), () => decide(false), { kind: 'red', disabled: !can, icon: 'close' });
  button(c, cx + 8 + bw, btnY, bw, 26, L(['GIVE KEY', 'GE NYCKEL']), () => decide(true), { kind: 'brass', disabled: !can, icon: 'key' });
  void g;
}

// ---------- knackningspusslet ----------
const DOORS = (P) => { const x0 = P.cx + 14, w = P.cw - 28, y0 = P.docY + 30, dw = Math.floor(w / 4); return [1, 2, 3, 4, 5, 6, 7, 8].map((r, i) => ({ r, x: x0 + (i % 4) * dw + 3, y: y0 + Math.floor(i / 4) * 54, w: dw - 6, h: 46 })); };
function drawKnock(c, P) {
  const k = N.knock, x = P.cx + 4, y = P.docY, w = P.cw - 8, h = P.btnY + 28 - y;
  panel(c, x, y, w, h, 'crt');
  const step = 0.8, i = Math.floor((G.t - k.t) / step), wait = G.t < k.t, active = k.state === 'show' && !wait ? k.seq[i % k.seq.length] : null;
  const head = wait ? L(['Listen! Someone is knocking …', 'Lyssna! Det knackar …']) : k.state === 'show' ? (k.reps > 1 && i >= k.seq.length ? L(['ONCE MORE – WATCH THE DOORS', 'EN GÅNG TILL – TITTA PÅ DÖRRARNA']) : L(['KNOCKING IN THE HALLWAY – WATCH THE DOORS', 'DET KNACKAR I KORRIDOREN – TITTA PÅ DÖRRARNA'])) : k.state === 'input' ? L(['LOCK THE DOORS IN THE SAME ORDER', 'LÅS DÖRRARNA I SAMMA ORDNING']) : k.state === 'win' ? L(['THE KNOCKING STOPS.', 'KNACKNINGARNA TYSTNAR.']) : L(['TOO LATE. A LIGHT GOES OUT.', 'FÖR SENT. ETT LJUS SLOCKNAR.']);
  para(c, head, x + 8, y + 7, w - 16, { color: k.state === 'fail' ? PAL.red0 : PAL.crt0, align: 'c' });
  for (const rad of [0, 1]) c.drawImage(korridor(w - 8, 54, 7), x + 4, P.docY + 26 + rad * 54);
  for (const d of DOORS(P)) {
    const lit = (active === d.r && (G.t - k.t) % step < step * 0.7 && i < k.seq.length * k.reps) || (k.flash && k.flash.room === d.r && G.t - k.flash.t < 0.3);
    c.drawImage(gronDorr(d.w, d.h, !!lit, d.r === 6, false), d.x, d.y);
    text(c, String(d.r), d.x + (d.w >> 1) + 1, d.y + 8, { align: 'c', color: d.r === 6 ? '#fff0d8' : '#12241a' });
    if (lit) { glow(c, d.x + d.w / 2, d.y + d.h / 2, 30, '#d8ffd0', 0.9); for (let q = 0; q < 3; q++) { rect(c, d.x - 2 - q * 2, d.y + 14 + q * 2, 1, 10 - q * 3, '#d8f4cc'); rect(c, d.x + d.w + 1 + q * 2, d.y + 14 + q * 2, 1, 10 - q * 3, '#d8f4cc'); } }
    if (k.state === 'input') hit(d.x, d.y, d.w, d.h, () => knockTap(d.r), { quiet: true });
  }
  const done = k.input.length, total = k.seq.length;
  for (let j = 0; j < total; j++) { const lx = Math.round(x + w / 2 - total * 6 + j * 12), ly = y + h - 17; rect(c, lx, ly, 9, 9, '#0a1410'); rect(c, lx + 1, ly + 1, 7, 7, j < done ? '#8fd08a' : '#2c4a38'); if (j < done) { rect(c, lx + 1, ly + 1, 7, 1, '#e4ffdc'); rect(c, lx + 1, ly + 7, 7, 1, '#4c8a50'); } }
}

// ---------- s2: korridorkameran ----------
function drawCam(c, P) {
  const k = N.cam, x = P.cx + 4, y = P.docY, w = P.cw - 8, h = P.btnY + 28 - y;
  panel(c, x, y, w, h, 'crt');
  const wait = G.t < k.t, end = k.state === 'win' || k.state === 'fail';
  const head = wait ? L(['CAM 1 · THE HALLWAY', 'KAM 1 · KORRIDOREN']) : k.state === 'show' ? (k.first ? L(['Remember the doors. Something will change.', 'Minns dörrarna. Något kommer att ändras.']) : L(['REMEMBER THE DOORS', 'MINNS DÖRRARNA']))
    : k.state === 'static' ? '…' : k.state === 'find' ? L(['SOMETHING CHANGED – TAP THE DOOR', 'NÅGOT ÄNDRADES – TRYCK PÅ DÖRREN'])
      : k.state === 'win' ? L(['You saw it: {0}. +5 wages', 'Du såg det: {0}. +5 i lön'], camWhat(k)) : L(['Missed: {0}. A light goes out.', 'Missat: {0}. Ett ljus slocknar.'], camWhat(k));
  para(c, head, x + 8, y + 7, w - 16, { color: k.state === 'fail' ? PAL.red0 : PAL.crt0, align: 'c' });
  const sc = k.state === 'show' || wait ? k.base : k.after;
  // dörrarna fyller panelen (högre än i knackpusslet), med plats för fotspår under varje rad
  const rowH = Math.max(54, Math.floor((h - 30 - 18) / 2)), dw = Math.floor((w - 20) / 4);
  const doors = [1, 2, 3, 4, 5, 6, 7, 8].map((r, i) => ({ r, x: x + 10 + (i % 4) * dw + 3, y: y + 28 + Math.floor(i / 4) * rowH, w: dw - 6, h: rowH - 12 }));
  for (const rad of [0, 1]) c.drawImage(korridor(w - 8, rowH, 12), x + 4, y + 26 + rad * rowH);
  for (const d of doors) {
    const o = sc[d.r - 1];
    c.drawImage(gronDorr(d.w, d.h - 7, false, d.r === 6, !!o.ajar), d.x, d.y + 7);
    const lx = d.x + (d.w >> 1);   // lampan ovanför dörren
    rect(c, lx - 5, d.y, 11, 6, '#0a1410'); rect(c, lx - 4, d.y + 1, 9, 4, o.lamp ? '#d8f4cc' : '#2c4a38'); if (o.lamp) { rect(c, lx - 3, d.y + 1, 7, 2, '#ffffff'); glow(c, lx, d.y + 6, 20, '#cfe8c8', 1.1); }
    if (o.ajar && Math.floor(G.t * 1.5) % 3) { rect(c, d.x + 7, d.y + 26, 2, 1, '#e4ffdc'); rect(c, d.x + 11, d.y + 26, 2, 1, '#e4ffdc'); }
    text(c, String(d.r), lx + 1, d.y + 15, { align: 'c', color: d.r === 6 ? '#fff0d8' : '#12241a' });
    rect(c, d.x + 4, d.y + d.h - 2, d.w - 8, 1, '#a9cfa0');   // ljusstrimman under dörren
    if (o.shadow) for (const fx of [d.x + 7, d.x + d.w - 15]) { rect(c, fx, d.y + d.h - 5, 8, 4, '#050b08'); rect(c, fx + 1, d.y + d.h - 6, 5, 1, '#050b08'); }
    if (o.sign) { const qx = d.x + d.w - 17, qy = d.y + (d.h >> 1) + 2; rect(c, qx + 4, qy - 3, 1, 3, '#0a1410'); rect(c, qx, qy, 10, 13, '#0a1410'); rect(c, qx + 1, qy + 1, 8, 11, '#eef6d8'); rect(c, qx + 2, qy + 3, 6, 2, '#b8342e'); rect(c, qx + 2, qy + 7, 6, 1, '#5f7a5c'); rect(c, qx + 2, qy + 9, 4, 1, '#5f7a5c'); }
    if (o.tray) { const qx = d.x + 3, qy = d.y + d.h - 5; rect(c, qx, qy, 18, 4, '#0a1410'); rect(c, qx + 1, qy + 1, 16, 2, '#cfe0bc'); rect(c, qx + 3, qy - 5, 5, 6, '#0a1410'); rect(c, qx + 4, qy - 4, 3, 5, '#eef6d8'); rect(c, qx + 10, qy - 2, 6, 3, '#0a1410'); rect(c, qx + 11, qy - 1, 4, 2, '#a9cfa0'); }
    if (o.steps) for (let s = 0; s < 4; s++) { const fx = d.x + 3 + s * Math.floor((d.w - 8) / 3), fy = d.y + d.h + 1 + (s % 2) * 5; rect(c, fx, fy, 6, 3, '#07100c'); rect(c, fx + 1, fy + 1, 3, 1, '#8fd0c4'); rect(c, fx + 6, fy, 1, 1, '#07100c'); rect(c, fx + 6, fy + 2, 1, 1, '#07100c'); }
    if (k.state === 'find') hit(d.x, d.y, d.w, d.h, () => camTap(d.r), { quiet: true });
    if (end && d.r === k.room && Math.floor(G.t * 4) % 2) { const col = k.state === 'win' ? PAL.crt0 : PAL.red0; rect(c, d.x - 2, d.y - 2, d.w + 4, 2, col); rect(c, d.x - 2, d.y + d.h, d.w + 4, 2, col); rect(c, d.x - 2, d.y, 2, d.h, col); rect(c, d.x + d.w, d.y, 2, d.h, col); }
    if (k.state === 'fail' && k.tap === d.r && d.r !== k.room) text(c, '✗', d.x + d.w / 2, d.y + d.h / 2 - 4, { align: 'c', color: PAL.red0, scale: 2 });
  }
  if (k.state === 'static') for (let j = 0; j < 40; j++) rect(c, x + 4 + ((j * 53 + Math.floor(G.t * 90)) % (w - 8)), y + 24 + ((j * 29 + Math.floor(G.t * 70)) % (h - 30)), 6, 1, j % 2 ? PAL.crt0 : PAL.crt1);
  rect(c, x + 4, y + 24 + (Math.floor(G.t * 26) % Math.max(1, h - 32)), w - 8, 2, 'rgba(210,255,210,0.07)');
  if (k.state === 'find') { const f = Math.max(0, 1 - (G.t - k.t) / 8); rect(c, x + 10, y + h - 12, w - 20, 4, PAL.crt3); rect(c, x + 10, y + h - 12, Math.round((w - 20) * f), 4, f < 0.3 ? PAL.red0 : PAL.crt0); }
  if (k.state === 'show' && !wait) { const f = Math.max(0, 1 - (G.t - k.t) / k.look); rect(c, x + 10, y + h - 12, Math.round((w - 20) * f), 4, PAL.crt1); }
}

// ---------- guiden (natt 1 första gången, eller från inställningarna) ----------
// Grundregel 1c: pekar ett steg på en knapp går guiden vidare först när spelaren trycker på just den. Bara steg 1
// (titta på gästen) förklarar och har «Nästa». Rutan läggs där den inte täcker det som förklaras.
const GUIDE = [
  { t: () => L(['A guest has rung the bell. Compare them with the ID card: name, photo and dates.', 'En gäst har ringt på klockan. Jämför gästen med legitimationen: namn, foto och datum.']),
    r: (P) => [P.gx + 6, P.gy + 20, GW * 2 - 12, P.deskY - P.gy - 10], keep: (P) => [[P.cx + 4, P.docY + TH + 1, P.cw - 8 - TOOLS_W, P.docH]], box: 'bottom', next: true },
  { t: () => L(['Tap {0}. Is the guest\'s name in tonight\'s ledger?', 'Tryck på {0}. Står gästens namn i kvällens liggare?'], L(['BOOKINGS', 'BOKNING'])), r: (P) => tabRect(P, 1), box: 'above', act: () => openDoc('book') },
  { t: () => L(['Tap {0}. Anyone who breaks a rule is not human. A new rule comes every night.', 'Tryck på {0}. Den som bryter mot en regel är inte människa. En ny regel kommer varje natt.'], L(['RULES', 'REGLER'])), r: (P) => tabRect(P, 2), box: 'above',
    act: () => { openDoc('rules'); const f = N.daily ? [] : newRules(N.n); if (f.length && !N.guideRules) { N.guideRules = true; G.show('rulecard', { rules: f, n: N.n }); } } },
  { t: () => L(['Turn on the lamp. It lights the wall behind the guest, so you see the shadow. It drains your light – use it briefly.', 'Tänd lampan. Den lyser upp väggen bakom gästen så att du ser skuggan. Den tar av ljuset, så använd den kort.']),
    r: (P) => toolRect(P, 0), keep: (P) => [[P.cx, P.sy, P.cw, P.SH]], box: 'below', act: () => { if (!N.lampOn) toggleLamp(); } },
  { t: () => L(['Now decide: give a key, or say No Vacancy. Survive until 06:00.', 'Bestäm nu: ge en nyckel eller säg Fullt. Håll ut till kl. 06.']), r: (P) => [P.cx + 4, P.btnY, P.cw - 8, 26], keep: (P) => [[P.cx, P.sy, P.cw, P.SH]], box: 'above',
    act: (P, tp) => { const bw = Math.floor((P.cw - 12) / 2); decide(tp.x >= P.cx + 8 + bw); } },
];
function guideEnd(how) { N.guide = null; S.seen.guide = 1; persist(); G.st8(how); const f = N.daily ? [] : newRules(N.n); if (f.length && !N.guideRules) { N.guideRules = true; G.show('rulecard', { rules: f, n: N.n }); } }
function drawGuide(c, P) {
  if (N.phase !== 'desk') return;
  const st = GUIDE[N.guide], [rx, ry, rw, rh] = st.r(P), keep = [[rx - 2, ry - 2, rw + 4, rh + 4], ...(st.keep ? st.keep(P) : [])];
  // allt utom det utpekade (och det som förklaras) tonas ner
  c.save(); c.beginPath(); c.rect(0, 0, V.W, V.H); for (const [x, y, w, h] of keep) c.rect(x, y, w, h); c.fillStyle = 'rgba(5,8,8,0.72)'; c.fill('evenodd'); c.restore();
  const p = Math.floor(G.t * 3) % 2 ? PAL.brass0 : PAL.brass;
  rect(c, rx - 2, ry - 2, rw + 4, 1, p); rect(c, rx - 2, ry + rh + 1, rw + 4, 1, p); rect(c, rx - 2, ry - 2, 1, rh + 4, p); rect(c, rx + rw + 1, ry - 2, 1, rh + 4, p);
  block();
  const step = () => { N.guide++; play('sida', 0.6); if (N.guide >= GUIDE.length) guideEnd('intro_klar'); };
  if (!st.next) hit(rx - 2, ry - 2, rw + 4, rh + 4, (tp) => { st.act(P, tp); if (N.guide != null) step(); });
  // rutan: text och en rad med räknaren, «Hoppa över» (26 = 43 pt) och ev. «Nästa»
  const bx = P.cx + 8, bw = P.cw - 16, lines = wrap(st.t(), bw - 16), bh = lines.length * LINE + 42;
  const by = st.box === 'bottom' ? V.H - V.bot - bh - 2 : st.box === 'below' ? Math.min(V.H - V.bot - bh - 2, ry + rh + 8) : Math.max(V.top + 2, ry - bh - 8);
  panel(c, bx, by, bw, bh, 'paper');
  lines.forEach((l, i) => text(c, l, bx + 8, by + 7 + i * LINE, { color: PAL.ink }));
  const yb = by + bh - 32;
  text(c, `${N.guide + 1}/${GUIDE.length}`, bx + 8, yb + 9, { color: PAL.moss });
  const skip = L(['Skip', 'Hoppa över']), sw = Math.max(54, textW(skip) + 18);
  if (st.next) {
    const nxt = L(['Next', 'Nästa']), nw = Math.max(54, textW(nxt) + 30);
    button(c, bx + bw - 12 - nw - sw, yb, sw, 26, skip, () => guideEnd('intro_hoppad'), { kind: 'paper' });
    button(c, bx + bw - 8 - nw, yb, nw, 26, nxt, step, { kind: 'brass', icon: 'play' });
  } else button(c, bx + bw - 8 - sw, yb, sw, 26, skip, () => guideEnd('intro_hoppad'), { kind: 'paper' });
}
export { YEAR, isHuman, COAT };
// för proven (tools/storebilder.mjs, tools/shot.mjs)
export const _prov = { decide: (g) => decide(g), answer: () => answer(), knock: () => startKnock(), cam: () => startCam(), camTap: (r) => camTap(r), phase: (p) => setPhase(p), force: (rule) => { const g = makeGuest(rng(seedOf('prov' + rule)), N.n, N.rules, rule || null, new Set(), N.gi); g.room = 1; N.ledger.unshift({ name: g.bookName, room: 1, sig: g.bookSig }); N.guests[N.gi] = g; N.bubble = null; return g.name; } };
