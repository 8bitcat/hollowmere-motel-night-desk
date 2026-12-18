// Nattskiftet: receptionen, gästerna en i taget, papperen, lampan, telefonen från rum 6, knackningarna och gryningen.
// Motorn kommer från Last Fire (eldvakten): nattens tidslopp, en resurs som ska räcka till gryningen (lampans ljus)
// och hot som eskalerar (knackningar efter varje felbeslut). Granskningen av gästerna är ny.
import { V, PAL, rect, panel, icon, blit, glow, cone, fog, rain, sprite, rows, COAT } from './gfx.js';
import { text, para, textW, LINE, wrap } from './font.js';
import { hit, button, iconButton, scroll, endScroll, resetScroll, block, dot } from './ui.js';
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
  c.save(); c.globalAlpha = 0.9 * a; c.translate(Math.round(x), y); c.rotate(-0.12); c.scale(s, s);
  c.strokeStyle = PAL.red; c.lineWidth = 2; c.strokeRect(-w / 2, -h / 2, w, h); c.lineWidth = 1; c.strokeRect(-w / 2 + 3, -h / 2 + 3, w - 6, h - 6);
  text(c, lab, 0, -7, { align: 'c', color: PAL.red, scale: 2 });
  c.restore();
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
  rect(c, tx, y - 7, tw, 16, PAL.ink); rect(c, tx + 1, y - 6, tw - 2, 14, red ? PAL.red2 : PAL.crt3); rect(c, tx + 2, y - 5, tw - 4, 12, red ? PAL.red : PAL.crt2);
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
// s6: mörkret runt lampans sken i stormnatten – en ring med rutmönster, sedan mörkt (ritas en gång per storlek)
let maskC = null, maskK = '';
function stormMask(w, h, mx, my) {
  const k = `${w}x${h}@${mx},${my}`;
  if (maskK === k) return maskC;
  maskC = document.createElement('canvas'); maskC.width = w; maskC.height = h; maskK = k;
  const m = maskC.getContext('2d'); m.fillStyle = 'rgba(5,8,8,0.84)';
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const d = Math.hypot(x - mx, (y - my) * 1.15); if (d > 74 || (d > 54 && (x + y) % 2) || (d > 64 && (x % 2 || y % 2))) m.fillRect(x, y, 1, 1); }
  return maskC;
}
const bolting = () => N?.storm && (G.t - N.bolt < 0.22 || (G.t - N.bolt > 0.32 && G.t - N.bolt < 0.44));
const isDark = () => N && !bolting() && (G.t < N.darkUntil || (N.storm && !N.lampOn && N.phase !== 'dawn'));

export function drawNight(c) {
  if (!N) return;
  const P = lay(), t = G.t, g = ['arrive', 'desk', 'reveal', 'leave'].includes(N.phase) ? cur() : null;   // a1: den som gått ritas inte igen
  G.talkY = P.btnY - 74;
  rect(c, 0, 0, V.W, V.H, PAL.ink);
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
  rect(c, 0, 0, V.W, P.sy - 2, PAL.ink);
  const title = N.endless ? L(['ENDLESS · {0}', 'OÄNDLIGT · {0}'], N.results.filter((r) => r.ok).length) : N.storm ? L(['STORM NIGHT', 'STORMNATTEN']) : N.friend ? L(["FRIEND'S GUEST", 'VÄNS GÄST']) : N.daily ? L(['DAILY GUEST', 'DAGENS GÄST']) : N.n === SECRET_NIGHT ? L(['SECRET NIGHT', 'HEMLIGA NATTEN']) : N.lake ? L(['LAKE WING {0}/8', 'SJÖFLYGELN {0}/8'], lakeNo(N.n)) : L(['NIGHT {0}', 'NATT {0}'], N.n);
  text(c, title, P.cx + 6, y + 3, { color: PAL.red0 });
  if (N.endless) for (let k = 0; k < 3; k++) { const tx = P.cx + 10 + textW(title) + k * 7; rect(c, tx, y + 3, 5, 5, k < N.mistakes ? PAL.red0 : PAL.d3); }
  text(c, nightClock(), P.cx + P.cw / 2 - 4, y + 3, { align: 'c', color: PAL.crt0 });
  // lampans streck
  const segs = N.lampMax / SEG, bx = P.cx + P.cw - 34 - segs * 6;
  icon(c, 'lamp', bx - 16, y - 1, N.lampOn ? PAL.brass0 : PAL.sage, N.lampOn ? PAL.brass : PAL.d1);
  for (let i = 0; i < segs; i++) {
    const f = Math.max(0, Math.min(1, (N.lamp - i * SEG) / SEG));
    rect(c, bx + i * 6, y + 2, 5, 9, PAL.ink); rect(c, bx + i * 6 + 1, y + 3, 3, 7, PAL.d3);
    if (f > 0) rect(c, bx + i * 6 + 1, y + 3 + Math.round(7 * (1 - f)), 3, Math.round(7 * f), f < 0.35 && Math.floor(G.t * 4) % 2 ? PAL.red0 : PAL.brass);
  }
  iconButton(c, P.cx + P.cw - 22, y - 2, 'pause', () => G.show('pause'), { size: 18, pad: 6 });
}

const hx2 = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, f) => { const A = hx2(a), B = hx2(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * f).toString(16).padStart(2, '0')).join(''); };
function drawScene(c, P, g, t) {
  const { cx, cw, sy, SH, deskY, gx, gy } = P;
  c.save(); c.beginPath(); c.rect(cx, sy, cw, SH); c.clip();
  // a2: mörkret kommer på 0,8 s – lysröret flimrar och slocknar
  const dAge = N.phase === 'dark' ? G.t - N.t0 : 99;
  const dark = isDark() || (N.phase === 'dark' && (dAge > 0.8 || [0, 2, 3, 6, 9].includes(Math.floor(dAge * 12))));
  // a3: gryningen syns i fönstret, lysröret släcks
  const dawnA = N.phase === 'dawn' ? Math.min(1, (G.t - N.t0) / 1.2) : 0;
  // väggen med tapetränder
  const wall = decorNow('wall').c;
  rect(c, cx, sy, cw, SH, wall[0]);
  for (let x = cx + 3; x < cx + cw; x += 7) rect(c, x, sy, 1, SH, wall[1]);
  if (N.lake) rect(c, cx, sy, cw, SH, 'rgba(90,150,170,0.10)');
  rect(c, cx, sy + 26, cw, 1, PAL.d1);
  // fönstret (dimma och regn ute, spegelbilden inne)
  const wx = cx + 5, wy = sy + 30, ww = 52, wh = 62;
  rect(c, wx - 2, wy - 2, ww + 4, wh + 4, PAL.ink); rect(c, wx, wy, ww, wh, '#18252a');
  if (N.lake) drawIce(c, wx, wy, ww, wh, t); else { fog(c, wx, wy, ww, wh, t, 0.3); rain(c, wx, wy, ww, wh, t); if (N.storm) rain(c, wx, wy, ww, wh, t * 1.7 + 3); }
  if (bolting()) { rect(c, wx, wy, ww, wh, 'rgba(230,240,255,0.55)'); const bx = wx + 14 + Math.floor(N.bolt * 7) % 24; for (let k = 0; k < 6; k++) rect(c, bx + (k % 2 ? 2 : -1) * (k > 2 ? 2 : 1), wy + k * 9, 2, 10, PAL.white); }
  if (g && g.reflection && ['desk', 'arrive', 'reveal', 'leave'].includes(N.phase)) {
    c.save(); c.beginPath(); c.rect(wx, wy, ww, wh); c.clip(); c.globalAlpha = 0.28 + 0.05 * Math.sin(t * 2);
    blit(c, silhouette(g, PAL.pale2), wx + ww - 30, wy + 6, 1, true); c.restore();
  }
  if (dawnA > 0) {
    c.save(); c.globalAlpha = Math.min(1, dawnA * 1.4); rect(c, wx, wy, ww, wh, mix('#2c4664', '#d0909a', dawnA));
    c.globalAlpha = dawnA; rect(c, wx, wy + wh - 14, ww, 14, mix('#5a6a8a', '#f2c08a', dawnA)); rect(c, wx + 30, wy + wh - 18, 12, 6, '#fff0c8'); c.restore();
  }
  rect(c, wx + ww / 2 - 1, wy, 2, wh, PAL.ink); rect(c, wx, wy + wh / 2 - 1, ww, 2, PAL.ink);
  // höjdmätaren i mässing bakom gästen
  const mx = gx - 8;
  rect(c, mx, sy + 6, 3, deskY - sy - 6, PAL.brass3); rect(c, mx + 1, sy + 6, 1, deskY - sy - 6, PAL.brass2);
  for (let yy = sy + 10; yy < deskY; yy += 8) rect(c, mx + 3, yy, 2, 1, PAL.brass2);
  const markY = gy + MARK * 2;
  rect(c, mx - 2, markY, 12, 2, PAL.brass); rect(c, mx - 2, markY + 2, 12, 1, PAL.brass3);
  // nyckeltavlan: 8 krokar, rum 6 har röd bricka och hänger alltid kvar
  drawKeyboard(c, cx + cw - 54, sy + 32);
  // lysröret
  const tubeOn = !dark && !N.storm && !(dawnA > 0.5 || (dawnA > 0.3 && Math.floor(G.t * 14) % 2));
  rect(c, cx + cw / 2 - 40, sy + 4, 80, 5, PAL.ink); rect(c, cx + cw / 2 - 38, sy + 5, 76, 3, tubeOn ? PAL.white : PAL.moss);
  if (tubeOn) cone(c, cx + cw / 2, sy + 8, 70, 190, SH - 8, PAL.pale, 0.1);
  // lampan lyser upp väggen bakom gästen (där skuggan syns)
  if (N.lampOn) { glow(c, gx + GW, gy + 70, 70, PAL.brass0, 1.6); glow(c, gx + GW, gy + 70, 46, PAL.pale, 1.2); }
  // skuggan
  if (g && N.lampOn && ['desk', 'arrive', 'reveal'].includes(N.phase)) {
    c.save(); c.globalAlpha = 0.55;
    if (g.shadow >= 1) blit(c, silhouette(g, PAL.ink), gx + 12, gy - 4, 2);
    if (g.shadow >= 2) blit(c, silhouette(g, PAL.ink), gx - 14, gy - 6, 2);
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
    rect(c, kx - 1, ky - 1, 5, 5, PAL.ink); rect(c, kx, ky, 3, 3, PAL.brass0); rect(c, kx + 1, ky + 1, 1, 1, PAL.ink);
    rect(c, kx + 1, ky + 3, 1, 6, PAL.brass); rect(c, kx + 2, ky + 6, 2, 1, PAL.brass); rect(c, kx + 2, ky + 8, 2, 1, PAL.brass);
    if (f < 1) glow(c, kx + 1, ky + 2, 8, PAL.brass0, 1.2);
    c.restore();
  }
  if (N.storm && N.lampOn && !bolting() && N.phase !== 'dawn') c.drawImage(stormMask(cw, SH, gx + GW - cx, gy + 70 - sy), cx, sy);   // s6: bara lampans sken
  if (bolting()) rect(c, cx, sy, cw, SH, 'rgba(220,235,255,0.18)');   // s6: blixten lyser upp rummet
  // mörker när lysröret blinkar (och i stormnatten när lampan är släckt)
  if (dark) {
    rect(c, cx, sy, cw, SH, 'rgba(5,8,8,0.88)');
    if (g && g.glowEyes && ['desk', 'arrive'].includes(N.phase)) { const hx = gx + 28, hy = gy + (8 + g.look.hy) * 2 + 10; rect(c, hx + 6, hy, 4, 2, '#dff58a'); rect(c, hx + 14, hy, 4, 2, '#dff58a'); glow(c, hx + 12, hy, 10, '#dff58a', 1.3); }
  }
  // disken
  rect(c, cx, deskY, cw, sy + SH - deskY, '#3a2c22'); rect(c, cx, deskY, cw, 3, PAL.brass2); rect(c, cx, deskY, cw, 1, PAL.brass);
  for (let x = cx + 10; x < cx + cw; x += 26) rect(c, x, deskY + 6, 1, 26, '#2c2119');
  // på disken: handen, pölen, klockan, kameran, telefonen
  if (g && ['desk', 'arrive', 'reveal'].includes(N.phase) && N.phase !== 'arrive') {
    const rf = N.phase === 'reveal' ? revF() : -1;
    const hs = Math.max(hasGear('glass') ? 3 : 2, rf >= 0 ? revealScale(g, rf) : 0), hxp = gx + 46 - (hs > 3 ? (hs - 3) * 6 : 0), hyp = deskY - 4 - (hs > 3 ? (hs - 3) * 8 : 0);
    if (g.drip) { N.puddle = Math.min(14, N.puddle + 0.02); rect(c, hxp - 4, deskY + 1, Math.round(N.puddle) + 10, 2, PAL.lake); }
    blit(c, handSprite(g), hxp, hyp - 6, hs);
    if (rf >= 0) revealDesk(c, P, g, rf, hxp, hyp, hs);
    if (g.drip) for (let k = 0; k < 2; k++) { const ph = (t * 1.3 + k * 0.5) % 1; rect(c, hxp + 4 + k * 18, hyp + ph * 14, 1, 2, PAL.lake2); if (ph > 0.95) play('dropp', 0.25); }
  }
  drawBell(c, gx + 96, deskY - 13, t);
  drawMonitor(c, P, g, t);
  drawPhone(c, cx + cw - 34, deskY - 13, t);
  if (N.coffee) { const kx = cx + cw - 58, ky = deskY - 10;
    if (N.lamp < SEG && Math.floor(t * 3) % 2) { glow(c, kx + 4, ky + 4, 12, PAL.brass0, 1.4); rect(c, kx - 2, ky - 2, 13, 13, 'rgba(239,224,160,0.25)'); } rect(c, kx, ky, 8, 9, PAL.pale); rect(c, kx + 1, ky + 1, 6, 2, '#4a3424'); rect(c, kx + 8, ky + 2, 2, 4, PAL.pale); if (Math.floor(t * 2) % 2) rect(c, kx + 3, ky - 4, 1, 2, PAL.sage2); hit(kx - 4, ky - 6, 18, 18, () => useCoffee()); }
  if (N.lake) drawFrost(c, cx, sy, cw, SH);
  if (dawnA > 0) { c.save(); c.globalAlpha = 0.16 * dawnA; rect(c, cx, sy, cw, SH, '#f0a890'); c.globalAlpha = 0.22 * dawnA; c.beginPath(); c.moveTo(wx + ww, wy); c.lineTo(wx + ww + 60, deskY); c.lineTo(wx + ww + 10, deskY); c.lineTo(wx, wy + wh); c.closePath(); c.fillStyle = '#ffe0b0'; c.fill(); c.restore(); }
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
  rect(c, x, y, w, h, '#1c3036');
  rect(c, x, y + h - 16, w, 16, '#9fc4cc'); rect(c, x, y + h - 16, w, 1, '#d8eef2');
  for (let i = 0; i < 6; i++) rect(c, x + ((i * 17) % w), y + h - 12 + (i % 3) * 3, 6 + (i % 2) * 5, 1, '#7aa6b0');
  fog(c, x, y, w, h - 10, t, 0.22);
  for (let i = 0; i < 16; i++) { const sx = x + ((i * 37 + Math.floor(t * 4 + i) * 3) % w), syy = y + ((i * 23 + t * (8 + (i % 4) * 3)) % (h - 14)); rect(c, sx, syy, 1, 1, '#eef6f6'); }
}
function drawFrost(c, x, y, w, h) {
  c.save(); c.globalAlpha = 0.5; c.fillStyle = '#cfe9f0';
  for (let i = 0; i < 22; i++) { const a = (i * 2654435761) >>> 0, l = 3 + (a % 9); c.fillRect(x + (a % 18), y + ((a >> 6) % 14), 1, 1); c.fillRect(x + w - 1 - ((a >> 3) % 18), y + ((a >> 9) % 14), 1, 1); if (i < 8) { c.fillRect(x, y + i * 2, l, 1); c.fillRect(x + w - l, y + i * 2, l, 1); } }
  c.restore();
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
  else blit(c, s, gx + dx, gy, 2);
  // andedräkten i kylan
  if (g.breath && N.phase === 'desk' && N.rules.includes('breath')) {
    const ph = (G.t + g.blinkAt) % 3.2;
    if (ph < 1.4) { c.globalAlpha = (1 - ph / 1.4) * 0.6 * alpha; const bx = gx + 42 + ph * 6, by = gy + (8 + g.look.hy + 9) * 2 - ph * 8; rect(c, bx, by, 4, 2, PAL.pale); rect(c, bx + 2, by - 2, 4, 2, PAL.pale); rect(c, bx + 5, by - 1, 3, 2, PAL.pale2); }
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
  rect(c, x, y, w, h, PAL.ink); rect(c, x + 1, y + 1, w - 2, h - 2, b.g?.voice === 'fel' ? '#cfd9c0' : PAL.pale);
  rect(c, x + w / 2, y + h, 4, 3, PAL.ink);
  let left = n;
  lines.forEach((ln, i) => { if (left <= 0) return; text(c, ln.slice(0, left), x + 5, y + 3 + i * LINE, { color: b.g?.voice === 'fel' ? PAL.red2 : PAL.ink }); left -= ln.length + 1; });
}
function drawKeyboard(c, x, y) {
  panel(c, x, y, 48, 46, 'metal');
  for (let i = 0; i < 8; i++) {
    const kx = x + 6 + (i % 4) * 10, ky = y + 6 + Math.floor(i / 4) * 20;
    rect(c, kx + 2, ky, 2, 2, PAL.brass2);
    text(c, String(i + 1), kx + 1, ky + 3, { color: i === 5 ? PAL.red0 : PAL.sage });
    const room = i + 1, taken = N.results.some((r) => r.give && r.g.room === room);
    if (room === 6 || !taken) { rect(c, kx + 2, ky + 2, 1, 4, PAL.brass); rect(c, kx + 1, ky + 6, 3, 4, room === 6 ? PAL.red : PAL.brass); }
  }
}
function drawBell(c, x, y, t) {
  const sw = N.bellSwing && t - N.bellSwing < 1.2 ? Math.round(Math.sin((t - N.bellSwing) * 30) * (1.2 - (t - N.bellSwing))) : 0;
  const bc = decorNow('bell').c;
  const B = sprite('bell' + bc[0], 16, 13, (k) => rows(k, ['.......##.......', '......#bb#......', '.......##.......', '.....######.....', '....#BBBBbb#....', '...#BBBBBBbb#...', '..#BBBBBBBBbb#..', '..#BBBBBBBBBb#..', '.#BBBBBBBBBBbb#.', '.##############.', '#wwwwwwwwwwwwww#', '################', '................'], { '#': PAL.ink, B: bc[0], b: bc[1], w: bc[2] }));
  blit(c, B, x + sw, y);
  hit(x - 2, y - 2, 20, 16, () => play('klocka', 0.5), { quiet: true });
}
function drawPhone(c, x, y, t) {
  const ring = N.phase === 'phone';
  const dy = ring && Math.floor(t * 16) % 2 ? -2 : 0, dx = ring ? (Math.floor(t * 24) % 3) - 1 : 0;
  if (ring && Math.floor(t * 4) % 2) glow(c, x + 10, y + 6, 22, PAL.red0, 1.4);
  x += dx;
  const Ph = sprite('telefon', 22, 13, (k) => rows(k, ['..################....', '.#rrrrrrrrrrrrrrrr#...', '#rr####rrrrrr####rr#..', '###..##########..###..', '....#rrrrrrrrrr#......', '...#rrrr#rr#rrrr#.....', '..#rrrrrrrrrrrrrr#....', '..#rr#r#r#r#r#rrr#....', '..#rrrrrrrrrrrrrr#....', '..################....', '......................', '......................', '......................'], { '#': PAL.ink, r: PAL.red }));
  blit(c, Ph, x, y + dy);
  rect(c, x + 7, y + 11 + dy, 1, 1, PAL.red0);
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
  rect(c, x, y, w, h, PAL.ink); rect(c, x + 1, y + 1, w - 2, h - 2, '#2a3230');
  const sx = x + 4, sy = y + 4, sw = w - 8, sh = h - 13;
  rect(c, sx, sy, sw, sh, PAL.crt3);
  // korridoren i perspektiv
  c.fillStyle = PAL.crt2;
  for (let i = 0; i < sh; i++) { const f = i / sh; const ww = Math.round(sw * (0.25 + 0.75 * Math.abs(f - 0.45) / 0.55)); if (f > 0.45) c.fillRect(Math.round(sx + (sw - ww) / 2), sy + i, ww, 1); }
  rect(c, sx + sw / 2 - 5, sy + 6, 10, 8, PAL.crt2); rect(c, sx + 3, sy + 4, 3, 14, PAL.crt2); rect(c, sx + sw - 6, sy + 4, 3, 14, PAL.crt2);
  if (g && g.cam && ['desk', 'arrive'].includes(N.phase)) { const col = PAL.crt0; rect(c, sx + sw / 2 - 1, sy + 7, 3, 3, col); rect(c, sx + sw / 2 - 2, sy + 10, 5, 7, PAL.crt1); }
  if (N.flick && G.t - N.flick < 3) for (let k = 0; k < 6; k++) rect(c, sx, sy + ((t * 40 + k * 7) % sh), sw, 1, PAL.crt1);
  for (let yy = sy; yy < sy + sh; yy += 2) rect(c, sx, yy, sw, 1, 'rgba(0,0,0,0.25)');
  text(c, (L(['CAM ', 'KAM ']) + (N.cam2 ? 2 : 1)), x + 4, y + h - 9, { color: PAL.crt1 });
  rect(c, x + w - 8, y + h - 7, 3, 3, Math.floor(t * 2) % 2 ? PAL.red0 : PAL.red2);
  if (owns('toolbox')) hit(x, y, w, h, () => { N.cam2 = !N.cam2; play('kamera'); });
}
// extra kameran (verktygslådan): gästen bakifrån, skuggan syns utan lampa
function drawCam2(c, P, g) {
  if (!g || N.phase !== 'desk') return;
  const x = P.cx + P.cw - 60, y = P.sy + 84, w = 54, h = 46;
  panel(c, x - 2, y - 2, w + 4, h + 4, 'crt');
  rect(c, x, y, w, h, PAL.crt3);
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  if (g.shadow >= 1) { c.globalAlpha = 0.7; blit(c, silhouette(g, PAL.ink), x + 14, y + 2, 1); }
  if (g.shadow >= 2) blit(c, silhouette(g, PAL.ink), x + 2, y + 2, 1);
  c.globalAlpha = 1; blit(c, silhouette(g, PAL.crt1), x + 8, y + 4, 1, true);
  if (g.drip) for (let k = 0; k < 4; k++) rect(c, x + 16 + k * 5, y + 30 + ((G.t * 20 + k * 4) % 14), 1, 2, PAL.crt0);
  c.restore();
  text(c, L(['CAM 2', 'KAM 2']), x + 2, y + h - 9, { color: PAL.crt0 });
}

// ---------- papperen: legitimation, bokningar, regler ----------
// flikarnas och verktygens lägen (guiden pekar på dem)
const tabRect = (P, i) => { const tw = Math.floor((P.cw - 8 - TOOLS_W) / 3); return [P.cx + 4 + i * tw, P.docY, tw - 2, TH]; };
const toolRect = (P, i) => [P.cx + P.cw - TOOLS_W, P.docY + i * 36, TOOLS_W - 2, 34];
function drawDocs(c, P, g) {
  const { cx, cw, docY } = P, dw = cw - 8 - TOOLS_W;
  const tabs = [['id', L(['ID', 'LEG'])], ['book', L(['BOOKINGS', 'BOKNING'])], ['rules', L(['RULES', 'REGLER'])]];
  tabs.forEach(([k, lab], i) => {
    const on = N.doc === k, [x, , w] = tabRect(P, i);
    rect(c, x, docY, w, TH, PAL.ink); rect(c, x + 1, docY + 1, w - 2, TH - 1, on ? PAL.pale : PAL.d3);
    if (!on) rect(c, x + 1, docY + 1, w - 2, 1, PAL.moss);
    text(c, lab, x + w / 2, docY + Math.round((TH - 8) / 2), { align: 'c', color: on ? PAL.ink : PAL.sage2 });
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
    text(c, lab, tx + tw / 2, ty + 24, { align: 'c', color: o.on ? PAL.brass0 : PAL.sage2 });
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
  rect(c, px - 1, py - 1, 14 * ps + 2, 16 * ps + 2, PAL.ink);
  blit(c, photoSprite(g), px, py, ps);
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
function drawStamp(c, x, y) {
  c.save(); c.globalAlpha = 0.9; c.fillStyle = '#c0392b';
  for (let a = 0; a < 40; a++) { const v = (a / 40) * Math.PI * 2; for (const rr of [6, 5]) c.fillRect(Math.round(x + 6 + Math.cos(v) * rr), Math.round(y + 6 + Math.sin(v) * rr), 1, 1); }
  c.fillRect(x + 6, y + 2, 1, 9); c.fillRect(x + 2, y + 6, 9, 1); c.fillRect(x + 4, y + 4, 5, 5);
  c.fillStyle = '#e8d9c0'; c.fillRect(x + 5, y + 5, 3, 3);
  c.restore();
}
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
  for (const d of DOORS(P)) {
    const lit = (active === d.r && (G.t - k.t) % step < step * 0.7 && i < k.seq.length * k.reps) || (k.flash && k.flash.room === d.r && G.t - k.flash.t < 0.3);
    rect(c, d.x, d.y, d.w, d.h, PAL.ink); rect(c, d.x + 1, d.y + 1, d.w - 2, d.h - 2, lit ? PAL.crt1 : PAL.crt3);
    rect(c, d.x + 3, d.y + 3, d.w - 6, d.h - 6, lit ? PAL.crt0 : PAL.crt2);
    rect(c, d.x + d.w - 8, d.y + d.h / 2, 2, 2, PAL.ink);
    text(c, String(d.r), d.x + d.w / 2, d.y + 6, { align: 'c', color: d.r === 6 ? PAL.red : PAL.ink });
    if (k.state === 'input') hit(d.x, d.y, d.w, d.h, () => knockTap(d.r), { quiet: true });
    if (lit && d.r === active) { rect(c, d.x + 4, d.y + d.h - 12, 2, 6, PAL.ink); rect(c, d.x + 8, d.y + d.h - 10, 2, 4, PAL.ink); }
  }
  const done = k.input.length, total = k.seq.length;
  for (let j = 0; j < total; j++) rect(c, x + w / 2 - total * 5 + j * 10, y + h - 14, 7, 7, j < done ? PAL.crt0 : PAL.crt2);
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
  for (const d of doors) {
    const o = sc[d.r - 1];
    rect(c, d.x, d.y, d.w, d.h, PAL.ink); rect(c, d.x + 1, d.y + 1, d.w - 2, d.h - 2, PAL.crt3);
    rect(c, d.x + 3, d.y + 3, d.w - 6, 5, o.lamp ? PAL.crt0 : PAL.ink);   // ljuset ovanför dörren
    if (o.lamp) glow(c, d.x + d.w / 2, d.y + 5, 10, PAL.crt0, 0.35);
    rect(c, d.x + 3, d.y + 9, d.w - 6, d.h - 12, PAL.crt2);
    if (o.ajar) { rect(c, d.x + 3, d.y + 9, 6, d.h - 12, PAL.ink); if (Math.floor(G.t * 1.5) % 3) { rect(c, d.x + 5, d.y + 20, 1, 1, PAL.crt0); rect(c, d.x + 7, d.y + 20, 1, 1, PAL.crt0); } }
    rect(c, d.x + d.w - 8, d.y + d.h / 2 + 2, 2, 2, PAL.ink);
    text(c, String(d.r), d.x + d.w / 2, d.y + 11, { align: 'c', color: d.r === 6 ? PAL.red : PAL.ink });
    rect(c, d.x + 3, d.y + d.h - 3, d.w - 6, 1, PAL.crt1);   // ljusstrimman under dörren
    if (o.shadow) { rect(c, d.x + 5, d.y + d.h - 4, 5, 3, PAL.ink); rect(c, d.x + d.w - 12, d.y + d.h - 4, 5, 3, PAL.ink); rect(c, d.x + 4, d.y + d.h - 1, d.w - 8, 1, PAL.ink); }
    if (o.sign) { rect(c, d.x + d.w - 11, d.y + d.h / 2 + 5, 7, 9, PAL.ink); rect(c, d.x + d.w - 10, d.y + d.h / 2 + 6, 5, 7, PAL.pale); rect(c, d.x + d.w - 9, d.y + d.h / 2 + 8, 3, 1, PAL.red); }
    if (o.tray) { rect(c, d.x + 4, d.y + d.h - 7, 11, 3, PAL.ink); rect(c, d.x + 5, d.y + d.h - 6, 9, 1, PAL.pale2); rect(c, d.x + 7, d.y + d.h - 9, 3, 2, PAL.pale); }
    if (o.steps) for (let s = 0; s < 4; s++) { const fx = d.x + 3 + s * Math.floor((d.w - 8) / 3), fy = d.y + d.h + 2 + (s % 2) * 4; rect(c, fx, fy, 4, 3, PAL.ink); rect(c, fx + 1, fy + 1, 2, 1, PAL.lake); }
    if (k.state === 'find') hit(d.x, d.y, d.w, d.h, () => camTap(d.r), { quiet: true });
    if (end && d.r === k.room && Math.floor(G.t * 4) % 2) { const col = k.state === 'win' ? PAL.crt0 : PAL.red0; rect(c, d.x - 2, d.y - 2, d.w + 4, 2, col); rect(c, d.x - 2, d.y + d.h, d.w + 4, 2, col); rect(c, d.x - 2, d.y, 2, d.h, col); rect(c, d.x + d.w, d.y, 2, d.h, col); }
    if (k.state === 'fail' && k.tap === d.r && d.r !== k.room) text(c, '✗', d.x + d.w / 2, d.y + d.h / 2 - 4, { align: 'c', color: PAL.red0, scale: 2 });
  }
  if (k.state === 'static') for (let j = 0; j < 40; j++) rect(c, x + 4 + ((j * 53 + Math.floor(G.t * 90)) % (w - 8)), y + 24 + ((j * 29 + Math.floor(G.t * 70)) % (h - 30)), 6, 1, j % 2 ? PAL.crt0 : PAL.crt1);
  for (let yy = y + 24; yy < y + h - 4; yy += 2) rect(c, x + 3, yy, w - 6, 1, 'rgba(0,0,0,0.12)');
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
