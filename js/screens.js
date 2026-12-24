// Startskärmen (motellet i dimman), gästboken (nätterna 1–20 + arkivet) och alla rutor: nattens nya regel, berättelsen,
// gryningen, mörkret, paus, butiken och förrådet, dagens gåva, dagens gäst, kompisar, inställningar, fler spel, slut.
import { V, PAL, rect, panel, icon, glow, fog, rain, blit, sprite } from './gfx.js';
import { text, para, textW, LINE, wrap } from './font.js';
import { hit, button, iconButton, modal, scroll, endScroll, dot, scrollTo } from './ui.js';
import { G, say1 } from './app.js';
import { L, LANG, LANGS, setLang, langName, dagar } from './i18n.js';
import { play, music, ambience, setMusic, setSfx, setEnv, musicOn, soundOn, envOn, radio } from './sound.js';
import { ARCHIVE, ARCHIVE_ORDER, rulesFor, RULES, STORY, ENDINGS, ENDING_ORDER, BOOK_ENDINGS, R6_CHOICES, R6_KIND_NEED, GEAR, GEAR_ORDER, MORE, FREE_NIGHTS, LAST_NIGHT, SECRET_NIGHT, RULE_NIGHT, newRules, LAKE_FIRST, LAKE_LAST, LAKE_FREE, isLake, lakeNo, REGISTER, REGISTER_ORDER, LOST, LOST_ORDER, LOST_REWARD, DECOR, DECOR_ORDER, ROOMS, ROOM_RENT, INRED, INRED_ORDER, INRED_MAX, STORM, MISSIONS, MISSION_PAY, MISSION_BONUS, EVENT, WHATS_NEW } from './data.js';
import { S, persist, canPlay, lockedByPay, owns, ORDER, shopOrder, PRODUCTS, hasGear, buyGear, roomsDone, nextRoom, roomDone, rent, buyRoom, roomFrom, roomReady, inredNiva, inredHyra, inredAntal, inredKostar, inredNasta, buyInred, giftBonus, giftReady, takeGift, GIFTS, streakNow, dailyDone, nick, rollNick, perfectNights, lakeOpen, lakeNight, regCount, lostCount, hasDecor, buyDecor, useDecor, missions, claimMission, missionsReady, eventOn, eventGiftReady, takeEventGift, stormOn, stormBonusReady, today } from './state.js';
import { buy, restore, priceText, canBuy, priceKnown } from './shop.js';
import { askOnce, declineAsk, notisOn, setNotis } from './notify.js';
import { vanner } from './vanner.js';
import { startNight, N, quitNight, replyCall } from './night.js';
import { guestSprite, guestSmall, photoSmall, headTop, GW, makeGuest, makeNight, rng, seedOf, silhouette } from './guests.js';
import { rumsdorr, motellet, brygga, tapet, sak, issjo, klocka, vagg } from './scen.js';
import { rumsbild, RUTA, RUM_W, RUM_H } from './rum.js';
import { half } from './kit.js';
import { gcAvailable, gcShow } from './gamecenter.js';
import { VERSION, APP_STORE_ID, WEB } from './config.js';
import { ruleArt, hasArt, ART_H } from './ruleart.js';

const openUrl = (u) => { try { window.open(u, '_blank'); } catch { /* ok */ } };
export const productName = (k) => L({ motel: ['The Whole Motel', 'Hela motellet'], guestbook: ['The Full Guestbook', 'Hela gästboken'], toolbox: ['The Porter\'s Toolbox', 'Portierns verktygslåda'], secret: ['The Secret Night', 'Hemliga natten'], lakewing: ['The Lake Wing', 'Sjöflygeln'], keepsake: ['Keepsake Cabinet', 'Minnesskåpet'] }[k]);
const productWhat = (k) => L({ motel: ['All five: the full guestbook, the Lake Wing, the toolbox, the keepsake cabinet and the secret night. A third cheaper than one by one.', 'Alla fem: hela gästboken, Sjöflygeln, verktygslådan, minnesskåpet och hemliga natten. En tredjedel billigare än styckvis.'], guestbook: ['13 more nights (8–20), all 5 endings and 11 new rules.', '13 nätter till (8–20), alla 5 slut och 11 nya regler.'], toolbox: ['UV lamp that shows hidden details, a second camera and one breather every night.', 'UV-lampa som visar dolda detaljer, en extra kamera och ett andrum varje natt.'], secret: ['A bonus night: the owner\'s own story, 1961.', 'En bonusnatt: ägarens egen berättelse, 1961.'], lakewing: ['Lake Wing nights 2–8: six new rules and the end of the ice.', 'Sjöflygelns nätter 2–8: sex nya regler och slutet på isen.'], keepsake: ['Gold bell and red velvet for your desk, and you find lost things more often.', 'Guldklocka och röd sammet till disken, och du hittar borttappade saker oftare.'] }[k]);
const opened = (n) => (isLake(n) ? lakeOpen() && n <= lakeNight() : n <= S.night);

// ---------- spela ----------
export function playNight(n) {
  if (n === SECRET_NIGHT) { if (!owns('secret')) { G.show('shop', { mark: 'secret', from: 'last_natt' }); return; } if (!Object.keys(S.endings).length) { say1(L(['Reach an ending first.', 'Nå ett slut först.'])); return; } }
  else if (isLake(n)) {
    if (!lakeOpen()) { say1(L(['The Lake Wing opens after night 7.', 'Sjöflygeln öppnar efter natt 7.'])); return; }
    if (lockedByPay(n)) { G.show('shop', { mark: 'lakewing', from: 'last_natt', pitch: L(['The ice holds six more nights …', 'Isen håller sex nätter till …']) }); return; }
    if (n > lakeNight()) { say1(L(['Survive the night before first.', 'Klara natten före först.'])); return; }
  }
  else if (lockedByPay(n)) { G.show('shop', { mark: 'guestbook', from: 'last_natt', pitch: L(['The guestbook continues after night 7 …', 'Gästboken fortsätter efter natt 7 …']) }); return; }
  else if (n > S.night) { say1(L(['Survive the night before first.', 'Klara natten före först.'])); return; }
  startNight(n);
}
export function playCurrent() { playNight(Math.min(S.night, LAST_NIGHT)); }
export function playLake() { if (!S.seen.lakeVisit) { S.seen.lakeVisit = 1; persist(); } if (!lakeOpen()) { G.show('lakeopen', { locked: true }); return; } playNight(lakeNight()); }
// s1: oändligt nattskift – öppnar när natt 7 är klar, reglerna från den längsta natten man nått
export const endlessOpen = () => !!S.done[FREE_NIGHTS];
export function playEndless() {
  if (!endlessOpen()) { say1(L(['The endless shift opens after night 7.', 'Oändligt nattskift öppnar efter natt 7.'])); return; }
  G.st8('oandlig_start'); startNight(Math.min(Math.max(...Object.keys(S.done).map(Number).filter((k) => k <= LAST_NIGHT), 7), LAST_NIGHT), { endless: true });
}
// s6: stormnatten – reglerna från den längsta natten man klarat (minst natt 3)
export function playStorm() {
  if (!stormOn()) { say1(L(['The storm comes on {0}.', 'Stormen kommer den {0}.'], STORM.from.slice(5).replace('-', '/'))); return; }
  const best = Math.max(0, ...Object.keys(S.done).map(Number).filter((k) => k <= LAST_NIGHT));
  startNight(Math.min(LAST_NIGHT, Math.max(3, best)), { storm: true });
}
export function playDaily() { if (dailyDone()) { G.show('dailydone'); return; } startNight(0, { daily: true }); }

// ---------- startskärmen: motellet i dimman ----------
// s5: rustade rum får ny dörr och tänd lampa (rum 6 är rött igen nästa morgon); alla klara → skylten slutar blinka
function motel(c, w, topp, h, t) {
  const rum = ROOMS.map((_, i) => (roomDone(i + 1) ? 1 : 0)), vac = roomsDone() >= ROOMS.length || Math.floor(t * 1.4) % 7 !== 0;
  while (rum.length < 8) rum.push(roomDone(rum.length + 1) ? 1 : 0);
  const { bx, by, bw } = motellet(c, w, topp, h, { rum, vac, skylt: L(['VACANCY', 'LEDIGT']), t });
  fog(c, 0, by - 26, w, topp + h - by + 26, t, 0.3);
  hit(bx, by - 36, bw, 40, () => G.show('rooms'), { quiet: true });   // tryck på motellet → rummen
}
export function drawHome(c) {
  const t = G.t, cx = V.cx, cw = V.cw;
  rect(c, 0, 0, V.W, V.H, PAL.ink);
  const mh = Math.round(Math.min(220, V.H * 0.46));
  motel(c, V.W, V.top, mh, t);
  c.drawImage(brygga(V.W, V.H - V.top - mh), 0, V.top + mh);
  // logga
  const ly = V.top + 14;
  text(c, 'HOLLOWMERE', V.W / 2, ly, { align: 'c', scale: 2, color: '#f6ecc4', outline: '#2a1a18' });
  text(c, L(['MOTEL · NIGHT DESK', 'MOTEL · NATTPORTIER']), V.W / 2, ly + 22, { align: 'c', color: '#ecca6c', outline: '#1c1412' });
  // lönen och sviten
  icon(c, 'key', cx + 4, V.top + mh - 20, PAL.brass, PAL.brass2); text(c, `${S.pay}`, cx + 21, V.top + mh - 16, { color: PAL.brass0, outline: PAL.ink });
  const nr = nextRoom();   // s5: lönen har ett mål – nästa rum
  if (nr && S.night > 1) { const pw = textW(`${S.pay}`); text(c, L(['/ {0} · room {1}', '/ {0} · rum {1}'], nr.cost, nr.room), cx + 25 + pw, V.top + mh - 16, { color: roomReady() ? PAL.crt0 : PAL.sage2, outline: PAL.ink }); hit(cx, V.top + mh - 22, 120, 18, () => G.show('rooms')); }
  const sn = streakNow();
  if (sn > 0) { icon(c, 'flame', cx + cw - 36, V.top + mh - 20, PAL.red0, PAL.brass); text(c, String(sn), cx + cw - 18, V.top + mh - 16, { color: PAL.white, outline: PAL.ink }); }
  let y = V.top + mh + 8;
  const n = Math.min(S.night, LAST_NIGHT), paid = lockedByPay(n);
  const sub = S.night > LAST_NIGHT || (S.done[LAST_NIGHT] && n === LAST_NIGHT) ? L(['Night 20 – again', 'Natt 20 – igen'])
    : paid ? L(['Night {0} · in the Full Guestbook', 'Natt {0} · finns i Hela gästboken'], n) : L(['Night {0}', 'Natt {0}'], n);
  button(c, cx + 8, y, cw - 16, 34, '', () => playCurrent(), { kind: 'brass' });
  icon(c, paid ? 'lock' : 'moon', cx + 18, y + 8, PAL.ink, PAL.brass);
  text(c, L(['TAKE THE NIGHT SHIFT', 'TA NATTSKIFTET']), cx + 40, y + 7, { color: PAL.ink });
  text(c, sub, cx + 40, y + 19, { color: '#46360f' });
  y += 40;
  // dagens gäst
  button(c, cx + 8, y, cw - 16, 26, dailyDone() ? L(['Daily guest ✓', 'Dagens gäst ✓']) : L(['Daily guest', 'Dagens gäst']), playDaily, { kind: 'crt', icon: 'bell', dot: !dailyDone() });
  y += 30;
  // Sjöflygeln (1.1): alltid synlig, med NY tills man varit där
  const lo = lakeOpen(), ln = lakeNight();
  const lakeLab = lo ? L(['The Lake Wing · night {0}/8', 'Sjöflygeln · natt {0}/8'], lakeNo(ln)) : L(['The Lake Wing · after night 7', 'Sjöflygeln · efter natt 7']);
  button(c, cx + 8, y, cw - 16, 24, lakeLab, playLake, { kind: lo ? 'dark' : 'dark', icon: lo && !lockedByPay(ln) ? 'moon' : 'lock' });
  if (!S.seen.lakeVisit) newTag(c, cx + cw - 4, y - 4, true);
  y += 30;
  // ikonraden
  const items = [
    ['gift', L(['Gift', 'Gåva']), () => G.show('gift'), giftReady() || eventGiftReady()],
    ['tasks', L(['Tasks', 'Uppdrag']), () => G.show('missions'), missionsReady() || !S.seen.missions],
    ['book', L(['Book', 'Gästbok']), () => G.go('book'), false],
    ['shop', L(['Shop', 'Butik']), () => G.show('shop', { from: 'lobbyn' }), shopNews()],
    ['friends', L(['Friends', 'Vänner']), () => G.show('friends'), gastIn().length > 0],
    ['gear', L(['Options', 'Inställn.']), () => G.show('settings'), false],
  ];
  const iw = Math.floor((cw - 16) / items.length);
  // långa ord (1.2, 15 språk): krockar två grannar läggs varannan etikett en rad lägre
  const lw = items.map((it) => textW(it[1])), trapp = lw.some((w, i) => i && (w + lw[i - 1]) / 2 > iw - 6);
  items.forEach(([ic, lab, fn, d], i) => {
    const x = cx + 8 + i * iw + Math.floor((iw - 26) / 2);
    iconButton(c, x, y, ic, fn, { size: 26, dot: d });
    text(c, lab, x + 13, y + 30 + (trapp && i % 2 ? 9 : 0), { align: 'c', color: '#d5dcc2', outline: '#101716' });
  });
  y += trapp ? 54 : 46;
  // händelsen (Sjöflygeln öppnar, stormnatten) i stället för nästa mål medan den pågår
  const nx = Math.min(S.night, LAST_NIGHT), fresh = newRules(nx);
  if (stormOn() && y + 26 < V.H - V.bot - 14) {
    panel(c, cx + 8, y, cw - 16, 26, 'crt');
    icon(c, 'lamp', cx + 12, y + 5, PAL.crt0, PAL.crt1);
    para(c, L(STORM.name) + ' · ' + L(['until {0}', 'till {0}'], STORM.to.slice(5).replace('-', '/')), cx + 30, y + 4, cw - 44, { color: PAL.crt0 });
    text(c, stormBonusReady() ? L(['Double wages tonight', 'Dubbel lön i natt']) : L(['Double wages again tomorrow', 'Dubbel lön igen i morgon']), cx + 30, y + 15, { color: PAL.crt1 });
    if (stormBonusReady()) dot(c, cx + cw - 12, y - 2);
    hit(cx + 8, y, cw - 16, 26, () => G.show('storm'));
  } else if (eventOn() && y + 26 < V.H - V.bot - 14) {
    panel(c, cx + 8, y, cw - 16, 26, 'brass');
    icon(c, 'star', cx + 12, y + 5, PAL.ink, PAL.brass0);
    para(c, L(EVENT.name) + ' · ' + L(['until {0}', 'till {0}'], EVENT.to.slice(5).replace('-', '/')), cx + 30, y + 4, cw - 44, { color: PAL.ink });
    text(c, L(['Double wages in the Lake Wing', 'Dubbel lön i Sjöflygeln']), cx + 30, y + 15, { color: '#46360f' });
    hit(cx + 8, y, cw - 16, 26, () => G.show('event'));
  } else if (y + 26 < V.H - V.bot - 14) {
    panel(c, cx + 8, y, cw - 16, 26, 'metal');
    const left = FREE_NIGHTS - S.night + 1, tease = !owns('guestbook') && S.night >= 5 && left >= 1;   // p3
    if (tease) hit(cx + 8, y, cw - 16, 26, () => G.show('shop', { mark: 'guestbook', from: 'lobby_mal' }));
    const goal = S.night > FREE_NIGHTS && !owns('guestbook') ? L(['Next: the guestbook continues after night 7', 'Nästa: gästboken fortsätter efter natt 7'])
      : tease ? (left === 1 ? L(['Last free night · nights 8–20 are in the Full Guestbook', 'Sista gratis natten · natt 8–20 finns i Hela gästboken']) : L(['{0} free nights left · nights 8–20 are in the Full Guestbook', '{0} gratis nätter kvar · natt 8–20 finns i Hela gästboken'], left))
      : fresh.length ? L(['Next: night {0} – new rule: {1}', 'Nästa: natt {0} – ny regel: {1}'], nx, L(RULES[fresh[0]].short)) : L(['Next: night {0}', 'Nästa: natt {0}'], nx);
    para(c, goal, cx + 14, y + 4, cw - 28, { color: PAL.pale2 });
  }
  if (y + 26 < V.H - V.bot - 14) y += 30;   // panelen ovan ritades
  // den tomma ytan på höga skärmar: dagens uppdrag och det som är gratis just nu, så länge det får plats
  const foot = V.H - V.bot - 20;
  for (const card of homeCards()) { if (y + 28 > foot) break; card(c, cx + 8, y, cw - 16); y += 30; }
  button(c, cx + 30, V.H - V.bot - 22, cw - 60, 20, L(['More games from 8bitcat', 'Fler spel från 8bitcat']), () => { G.show('more'); G.st8('fler_spel'); }, { kind: 'dark', icon: 'more' });
}
// Butik har ett märke när ett köp är nytt och butiken inte öppnats sedan dess
// kortar en text med … så att den får plats på en rad
const fit = (s, w) => { if (textW(s) <= w) return s; while (s.length > 1 && textW(s + '…') > w) s = s.slice(0, -1); return s.trimEnd() + '…'; };
const shopNews = () => ORDER.some((k) => PRODUCTS[k].isNew && !owns(k) && S.seen.shopNy !== PRODUCTS[k].isNew);
function homeCards() {
  const out = [];
  const m = missions(), left = m.list.filter((x) => !x.claimed);
  if (left.length) out.push((c, x, y, w) => {
    const done = m.list.filter((t) => t.got >= t.n).length, first = left.find((t) => t.got < t.n) || left[0];
    panel(c, x, y, w, 26, 'metal');
    text(c, L(['Today\'s tasks · {0}/{1}', 'Dagens uppdrag · {0}/{1}'], done, m.list.length), x + 6, y + 4, { color: PAL.brass0 });
    rect(c, x + w - 60, y + 6, 54, 4, PAL.d3); rect(c, x + w - 60, y + 6, Math.round(54 * done / m.list.length), 4, PAL.brass);
    text(c, fit(L(MISSIONS[first.k].t, first.n), w - 12), x + 6, y + 15, { color: PAL.sage2 });
    if (missionsReady()) dot(c, x + w - 5, y - 2);
    hit(x, y, w, 26, () => G.show('missions'));
  });
  const nr = nextRoom();
  if (roomReady()) out.push((c, x, y, w) => {
    panel(c, x, y, w, 26, 'brass'); icon(c, 'key', x + 4, y + 5, PAL.ink, PAL.brass0);
    text(c, fit(L(['Renovate room {0} · {1}', 'Rusta rum {0} · {1}'], nr.room, nr.cost), w - 30), x + 24, y + 4, { color: PAL.ink });
    text(c, fit(L(['+{0} rent after every night', '+{0} i hyra efter varje natt'], ROOM_RENT), w - 30), x + 24, y + 15, { color: '#46360f' });
    dot(c, x + w - 5, y - 2);
    hit(x, y, w, 26, () => G.show('rooms'));
  });
  else if (inredNasta() && S.pay >= inredNasta().pris) out.push((c, x, y, w) => {
    const b = inredNasta(); if (!b) return;
    panel(c, x, y, w, 26, 'metal'); icon(c, 'key', x + 4, y + 5, PAL.brass0, PAL.brass3);
    text(c, L(['Furnish the rooms', 'Inred rummen']), x + 24, y + 4, { color: PAL.brass0 });
    text(c, fit(`${L(['Room {0}', 'Rum {0}'], b.rum)}: ${L(INRED[b.k])} · ${b.pris}`, w - 30), x + 24, y + 15, { color: PAL.sage2 });
    hit(x, y, w, 26, () => G.show('room', { rum: b.rum }));
  });
  if (endlessOpen()) out.push((c, x, y, w) => {
    panel(c, x, y, w, 26, 'metal'); icon(c, 'moon', x + 4, y + 5, PAL.brass0, PAL.brass3);
    text(c, L(['Endless shift', 'Oändligt nattskift']), x + 24, y + 4, { color: PAL.brass0 });
    text(c, fit(S.endless?.day === today() ? L(['Tonight: {0} · best {1}', 'I kväll: {0} · bäst {1}'], S.endless.tonight || 0, S.endless.best || 0) : L(['Guests until three mistakes · new order tonight', 'Gäster tills tre fel · ny ordning i kväll']), w - 30), x + 24, y + 15, { color: PAL.sage2 });
    hit(x, y, w, 26, () => playEndless());
  });
  if (lakeOpen() && !S.done[LAKE_FIRST]) out.push((c, x, y, w) => {
    panel(c, x, y, w, 26, 'paper');
    icon(c, 'moon', x + 4, y + 5, PAL.ink, PAL.pale2);
    text(c, L(['The Lake Wing: night 1 is free', 'Sjöflygeln: natt 1 är gratis']), x + 22, y + 4, { color: PAL.red });
    text(c, L(['Tap to go there', 'Tryck för att gå dit']), x + 22, y + 15, { color: PAL.moss });
    hit(x, y, w, 26, playLake);
  });
  return out;
}

// «NY»-märket (E6): röd bricka med vit text som blinkar lite
// NY-märket; right = x är högerkanten (långa ord som NOUVEAU håller sig innanför)
export function newTag(c, x, y, right = false) { const on = Math.floor(G.t * 2) % 4 !== 0, w = textW(L(['NEW', 'NY'])) + 6; if (right) x -= w; rect(c, x, y, w, 10, PAL.ink); rect(c, x + 1, y + 1, w - 2, 8, on ? PAL.red0 : PAL.red); text(c, L(['NEW', 'NY']), x + 3, y + 2, { color: PAL.white }); }

// ---------- gästboken: nätterna och arkivet ----------
export function drawBook(c) {
  const cx = V.cx, cw = V.cw;
  c.drawImage(tapet(V.W, V.H), 0, 0);
  iconButton(c, cx + 6, V.top + 6, 'back', () => G.go('home'));
  text(c, L(['THE GUESTBOOK', 'GÄSTBOKEN']), V.W / 2, V.top + 12, { align: 'c', color: PAL.pale, outline: '#0f1716' });
  const y0 = V.top + 36, h = V.H - V.bot - y0 - 4;
  const cols = 4, cwid = Math.floor((cw - 16) / cols), ch = 44;
  const rowsN = Math.ceil(LAST_NIGHT / cols);
  const extraH = 192 + 24 + 2 * ch + 24 + 5 * 50 + 24 + 2 * 40 + 70 + 10;
  const off = scroll(c, 'book', cx, y0, cw, h, rowsN * ch + extraH);
  for (let n = 1; n <= LAST_NIGHT; n++) {
    const i = n - 1, x = cx + 8 + (i % cols) * cwid, y = y0 + Math.floor(i / cols) * ch - off;
    const open = n <= S.night, paid = lockedByPay(n), next = n === S.night + 1 || (n === S.night && !S.done[n]);
    panel(c, x, y, cwid - 4, ch - 4, open ? 'paper' : 'metal');
    if (open) {
      text(c, L(['NIGHT {0}', 'NATT {0}'], n), x + (cwid - 4) / 2, y + 5, { align: 'c', color: PAL.ink });
      const st = S.best[n] || 0;
      for (let k = 0; k < 3; k++) text(c, k < st ? '★' : '☆', x + (cwid - 4) / 2 - 12 + k * 9, y + 17, { color: k < st ? PAL.brass2 : PAL.sage });
      if (paid) icon(c, 'lock', x + (cwid - 4) / 2 - 8, y + 24, PAL.red, PAL.pale);
    } else {
      // nästa natts sida syns med suddig rubrik
      const blur = n === S.night + 1 && !peek(n);
      if (peek(n)) text(c, L(['NIGHT {0}', 'NATT {0}'], n), x + (cwid - 4) / 2, y + 5, { align: 'c', color: PAL.pale2 });
      else text(c, blur ? (Math.floor(G.t * 3) % 2 ? L(['N▒GHT ', 'N▒TT ']) : L(['NI▒HT ', 'NA▒T '])) + n : '· · ·', x + (cwid - 4) / 2, y + 12, { align: 'c', color: blur ? PAL.sage : PAL.moss });
      if (paid) icon(c, 'lock', x + (cwid - 4) / 2 - 8, y + 22, PAL.red0, PAL.d2);
      if (peek(n)) dot(c, x + cwid - 10, y - 2);
    }
    if (next && open) dot(c, x + cwid - 10, y - 2);
    hit(x, y, cwid - 4, ch - 4, () => G.show('nightinfo', { n }));
  }
  // arkivet: fem slut och hemliga natten
  let y = y0 + rowsN * ch + 6 - off;
  text(c, L(['THE ARCHIVE · ENDINGS', 'ARKIVET · SLUTEN']), V.W / 2, y, { align: 'c', color: PAL.brass, outline: '#0f1716' });
  y += 14;
  // fem slut och det dolda sjätte (s3), tre per rad (1.2: bredare rutor så att långa ord på alla 15 språk får plats)
  const ew = Math.floor((cw - 16) / 3), erows = Math.ceil(BOOK_ENDINGS.length / 3), y0e = y;
  BOOK_ENDINGS.forEach((k, i) => {
    const rad = Math.floor(i / 3), iRad = i % 3, nRad = Math.min(3, BOOK_ENDINGS.length - rad * 3), hid = k === 'line';
    const x = cx + 8 + iRad * ew + Math.round(((3 - nRad) * ew) / 2), has = S.endings[k], y = y0e + rad * 46;
    panel(c, x, y, ew - 4, 40, has ? 'brass' : hid ? 'crt' : 'metal');
    if (has) { icon(c, 'star', x + (ew - 4) / 2 - 8, y + 4, PAL.ink, PAL.brass0); para(c, L(ENDINGS[k].name), x + 2, y + 21, ew - 8, { color: PAL.ink, align: 'c', scale: 1 }); }
    else text(c, '?', x + (ew - 4) / 2, y + 16, { align: 'c', color: hid ? PAL.crt0 : PAL.moss2 });
    hit(x, y, ew - 4, 40, () => (has ? G.show('ending', { k, again: true }) : say1(hid ? L(['A hidden ending. Room 6 remembers how you answer.', 'Ett dolt slut. Rum 6 minns hur du svarar.']) : L(['An ending you have not found yet.', 'Ett slut du inte hittat än.']))));
  });
  y += 46 * erows + 2;
  button(c, cx + 8, y, cw - 16, 26, L(['The Secret Night', 'Hemliga natten']), () => playNight(SECRET_NIGHT), { kind: owns('secret') ? 'crt' : 'dark', icon: owns('secret') ? 'moon' : 'lock' });
  y += 32;
  button(c, cx + 8, y, cw - 16, 26, endlessOpen() ? L(['Endless shift · best {0}', 'Oändligt skift · bäst {0}'], S.endless?.best || 0) : L(['Endless shift · after night 7', 'Oändligt skift · efter natt 7']), () => playEndless(), { kind: endlessOpen() ? 'brass' : 'dark', icon: endlessOpen() ? 'moon' : 'lock' });
  y += 32;
  text(c, L(['Perfect nights: {0} · Calls answered: {1}', 'Felfria nätter: {0} · Besvarade samtal: {1}'], perfectNights(), S.calls), V.W / 2, y, { align: 'c', color: PAL.sage2, outline: '#0f1716' });
  y += 18;
  // Sjöflygeln: nätterna 22–29
  text(c, L(['THE LAKE WING', 'SJÖFLYGELN']), V.W / 2, y, { align: 'c', color: '#9fd0dc', outline: '#0f1716' });
  if (!S.seen.lakeVisit) newTag(c, V.W / 2 + textW(L(['THE LAKE WING', 'SJÖFLYGELN'])) / 2 + 4, y - 1);
  y += 14;
  for (let n = LAKE_FIRST; n <= LAKE_LAST; n++) {
    const i = n - LAKE_FIRST, x = cx + 8 + (i % cols) * cwid, yy = y + Math.floor(i / cols) * ch;
    const open = opened(n), paid = lockedByPay(n);
    panel(c, x, yy, cwid - 4, ch - 4, open ? 'paper' : 'metal');
    if (open) rect(c, x + 2, yy + 2, cwid - 8, 2, '#9fc4cc');
    text(c, open ? L(['ICE {0}', 'IS {0}'], lakeNo(n)) : '· · ·', x + (cwid - 4) / 2, yy + (open ? 7 : 12), { align: 'c', color: open ? PAL.ink : PAL.moss });
    if (open) { const st = S.best[n] || 0; for (let k = 0; k < 3; k++) text(c, k < st ? '★' : '☆', x + (cwid - 4) / 2 - 12 + k * 9, yy + 19, { color: k < st ? PAL.brass2 : PAL.sage }); }
    if (paid) icon(c, 'lock', x + (cwid - 4) / 2 - 8, yy + (open ? 24 : 22), open ? PAL.red : PAL.red0, open ? PAL.pale : PAL.d2);
    hit(x, yy, cwid - 4, ch - 4, () => G.show('nightinfo', { n }));
  }
  y += 2 * ch + 8;
  // Sjöregistret: 25 varelser
  text(c, L(['THE LAKE REGISTER · {0}/{1}', 'SJÖREGISTRET · {0}/{1}'], regCount(), REGISTER_ORDER.length), V.W / 2, y, { align: 'c', color: PAL.brass, outline: '#0f1716' });
  y += 14;
  const rw = Math.floor((cw - 16) / 5);
  REGISTER_ORDER.forEach((k, i) => {
    const x = cx + 8 + (i % 5) * rw, yy = y + Math.floor(i / 5) * 50, has = !!S.reg[k];
    if (yy + 46 < y0 - 10 || yy > y0 + h + 10) return;
    panel(c, x, yy, rw - 3, 46, has ? 'paper' : 'metal');
    c.save(); c.beginPath(); c.rect(x + 2, yy + 2, rw - 7, 42); c.clip();
    const g = regGuest(k);
    blit(c, has ? guestSmall(g, { glow: k === 'glow' }) : silhouette(g, PAL.d3, true), x + Math.floor((rw - 3) / 2) - 20, yy + 2 - (g.look.hy > 0 ? 2 : -8), 1);
    c.restore();
    if (!has) text(c, '?', x + (rw - 3) / 2, yy + 20, { align: 'c', color: PAL.moss2 });
    hit(x, yy, rw - 3, 46, () => G.show('regentry', { k }));
  });
  y += 5 * 50 + 6;
  // hittegodset: 12 saker
  text(c, L(['LOST & FOUND · {0}/{1}', 'HITTEGODS · {0}/{1}'], lostCount(), LOST_ORDER.length), V.W / 2, y, { align: 'c', color: PAL.brass, outline: '#0f1716' });
  y += 14;
  const lw = Math.floor((cw - 16) / 6);
  LOST_ORDER.forEach((k, i) => {
    const x = cx + 8 + (i % 6) * lw, yy = y + Math.floor(i / 6) * 40, has = !!S.lost[k];
    panel(c, x, yy, lw - 3, 36, has ? 'paper' : 'metal');
    if (has) blit(c, lostSmall(k), x + Math.floor((lw - 3) / 2) - 10, yy + 7); else text(c, '?', x + (lw - 3) / 2, yy + 14, { align: 'c', color: PAL.moss2 });
    if (has && ARCHIVE[k] && !S.arch?.[k]) dot(c, x + lw - 6, yy - 2);   // s7: oläst brev
    hit(x, yy, lw - 3, 36, () => (has ? G.show('lostitem', { k }) : say1(L(['Not found yet. Look at dawn.', 'Inte hittad än. Titta i gryningen.']))));
  });
  y += 2 * 40 + 2;
  text(c, L(['Letters and clippings read: {0}/{1}', 'Lästa brev och urklipp: {0}/{1}'], archRead(), ARCHIVE_ORDER.length), V.W / 2, y, { align: 'c', color: PAL.sage2, outline: '#0f1716' });
  y += 14;
  button(c, cx + 8, y, cw - 16, 24, L(['Desk decor', 'Dekor vid disken']), () => G.show('decor'), { kind: 'brass', icon: 'bell' });
  endScroll(c);
}

// en representativ gäst för varje varelse i registret (samma varje gång)
const regCache = {};
export function regGuest(k) { if (!regCache[k]) regCache[k] = makeGuest(rng(seedOf('reg-' + k)), 22, [k], k, new Set(), 0); return regCache[k]; }
// gästen framför receptionens tapet, i mässingsram; huvudet hamnar alltid en bit under ramens överkant
function portratt(c, g, x, y, w, h, dold = false, st = {}) {
  x = Math.round(x);
  rect(c, x, y, w, h, '#241c14'); rect(c, x + 1, y + 1, w - 2, h - 2, '#8c6e2e'); rect(c, x + 1, y + 1, w - 2, 1, '#e0c668'); rect(c, x + 2, y + 2, w - 4, h - 4, '#241c14');
  c.save(); c.beginPath(); c.rect(x + 3, y + 3, w - 6, h - 6); c.clip();
  c.drawImage(vagg(216, 222, ['#1d2826', '#2c3b36'], false), 60, 34, w, h, x, y, w, h); glow(c, x + w / 2, y + h * 0.4, w * 0.6, '#ffdf9a', 1.4);
  const gy = y + 8 - Math.max(0, headTop(g) * 2);
  blit(c, dold ? silhouette(g, '#101817') : guestSprite(g, st), x + Math.round(w / 2) - 40, gy);
  c.restore();
}
const lostSmall = (k) => sprite('sakliten' + k, 21, 21, (kk) => kk.drawImage(half(sak(k)), 0, 0));

// ---------- rutorna ----------
export const M = {};
// a4: rutorna fälls ner från emaljskylten på 0,15 s
let lastM = null, lastD = null, openT = 0;
export function drawModal(c) {
  const d = G.mdata || (G.mdata = {});
  if (G.modal !== lastM || d !== lastD) { lastM = G.modal; lastD = d; openT = G.t; }
  const p = Math.min(1, (G.t - openT) / 0.15), off = -Math.round((1 - p) * (1 - p) * 18);
  if (p >= 1) { (M[G.modal] || (() => G.close()))(c, d); return; }
  c.save(); c.globalAlpha = 0.35 + 0.65 * p; c.translate(0, off);
  (M[G.modal] || (() => G.close()))(c, d);
  c.restore();
  if (off < 0) { c.save(); c.globalAlpha = 0.35 + 0.65 * p; rect(c, 0, V.H + off, V.W, -off, 'rgba(8,12,12,0.78)'); c.restore(); }
}

// p3: natt 8 syns i gästboken med sin regel från natt 5, innan de gratis nätterna tar slut
const peek = (n) => n === FREE_NIGHTS + 1 && !owns('guestbook') && S.night >= 5 && !opened(n);
M.nightinfo = (c, d) => {
  const pk = peek(d.n), art = pk ? newRules(d.n).filter(hasArt).length * (ART_H + 4) : 0;
  const n = d.n, r = modal(c, 220, pk ? 112 + art : 190, isLake(n) ? L(['Lake Wing {0}', 'Sjöflygeln {0}'], lakeNo(n)) : L(['Night {0}', 'Natt {0}'], n), G.close, 'paper');
  const fresh = newRules(n);
  let y = r.y + 2;
  if (opened(n)) {
    para(c, L(['New tonight:', 'Nytt i natt:']), r.x, y, r.w, { color: PAL.moss }); y += LINE;
    fresh.forEach((k) => { y += para(c, '• ' + L(RULES[k].short), r.x, y, r.w, { color: PAL.ink }) * LINE; });
    if (!fresh.length) { y += para(c, L(['More guests, less light.', 'Fler gäster, mindre ljus.']), r.x, y, r.w, { color: PAL.ink }) * LINE; }
    y += 4;
    if (S.done[n]) { y += para(c, '«' + L(STORY[n][1]) + '»', r.x, y, r.w, { color: PAL.red2 }) * LINE; }
  } else if (pk) {
    para(c, L(['New on night {0}:', 'Nytt natt {0}:'], n), r.x, y, r.w, { color: PAL.moss }); y += LINE;
    fresh.forEach((k) => { y += para(c, '• ' + L(RULES[k].short), r.x, y, r.w, { color: PAL.ink }) * LINE; if (hasArt(k)) { y += 2; y += ruleArt(c, k, r.x, y, r.w) + 2; } });
    y += 2; para(c, L(['Nights 8–20, all five endings and 11 new rules are in the Full Guestbook.', 'Natt 8–20, alla fem slut och 11 nya regler finns i Hela gästboken.']), r.x, y, r.w, { color: PAL.red2 });
  } else para(c, isLake(n) && !lakeOpen() ? L(['The Lake Wing opens after night 7.', 'Sjöflygeln öppnar efter natt 7.']) : L(['The heading is too blurred to read. Survive the night before first.', 'Rubriken är för suddig att läsa. Klara natten före först.']), r.x, y, r.w, { color: PAL.moss });
  const can = opened(n);
  button(c, r.x, r.y + r.h - 26, r.w, 24, lockedByPay(n) ? (isLake(n) ? L(['Unlock the Lake Wing', 'Lås upp Sjöflygeln']) : L(['Unlock the guestbook', 'Lås upp gästboken'])) : L(['Take the shift', 'Ta skiftet']), () => { G.close(); playNight(n); }, { kind: lockedByPay(n) ? 'red' : 'brass', icon: lockedByPay(n) ? 'lock' : 'moon', disabled: !can && !lockedByPay(n) });
};

M.rulecard = (c, d) => {
  const ks = d.rules, iw = Math.min(222, V.cw - 8) - 14;
  const hh = ks.reduce((a, k) => a + (wrap(L(RULES[k].short), iw).length + wrap(L(RULES[k].how), iw).length) * LINE + 10 + (hasArt(k) ? ART_H : 0), 0);
  const r = modal(c, 222, hh + 52, d.one ? L(['The rule', 'Regeln']) : L(['A new rule tonight', 'En ny regel i natt']), null, 'paper');
  let y = r.y + 2;
  ks.forEach((k) => {
    y += para(c, L(RULES[k].short), r.x, y, r.w, { color: PAL.red }) * LINE + 2;
    y += ruleArt(c, k, r.x, y + 1, r.w);   // m12: rätt och fel bredvid varandra
    y += para(c, L(RULES[k].how), r.x, y, r.w, { color: PAL.ink }) * LINE + 8;
  });
  button(c, r.x, r.y + r.h - 26, r.w, 24, L(['Understood', 'Uppfattat']), G.close, { kind: 'brass', icon: 'check' });
};

M.story = (c, d) => {
  const s = STORY[d.n] || STORY[1], r = modal(c, 224, 176, d.intro ? L(['Hollowmere, 1961', 'Hollowmere, 1961']) : L(['The guestbook', 'Gästboken']), null, 'paper');
  let y = r.y + 2;
  y += para(c, L(s[0]), r.x, y, r.w, { color: PAL.ink }) * LINE + 8;
  para(c, L(s[1]), r.x, y, r.w, { color: PAL.red });
  button(c, r.x, r.y + r.h - 26, r.w, 24, L(['Continue', 'Fortsätt']), G.close, { kind: 'brass' });
};

// gryningen: hur det gick, lönen, berättelsen och utrustningen
// lämna rutan: det som väntar i kön (notisfrågan, Sjöflygeln, ett erbjudande) visas först, sedan lobbyn eller nästa natt
const tillLobbyn = () => { G.close(); G.efter(goHome); };
// är nästa natt låst visas butiken en gång, och bakom den ligger lobbyn (förr satt man kvar i den tomma receptionen)
const naste = (n) => { const last = lockedByPay(n); if (last) G.queue = G.queue.filter((q) => q[0] !== 'shop'); G.close(); G.efter(() => { if (last) goHome(); playNight(n); }); };
M.dawn = (c, d) => {
  const iw = Math.min(230, V.cw - 8) - 14, st = d.stormNight ? null : STORY[d.n];
  const storyH = st ? (wrap(L(st[0]), iw).length + wrap(L(st[1]), iw).length) * LINE + 9 : 0;
  const extra = (d.found ? 26 : 0) + (d.bonus ? 12 : 0) + (d.hyra ? 12 : 0) + (d.storm ? 12 : 0);
  const r = modal(c, 230, Math.min(V.H - V.top - V.bot - 20, 13 + 22 + 12 + 30 + 14 + storyH + 6 + 52 + 20 + extra), L(['Dawn – 06:00', 'Gryning – 06:00']), null, 'paper');
  let y = r.y;
  // a5: stjärnorna kommer en i taget, gästerna vänds en och en och lönen räknas upp (tryck för att hoppa fram)
  if (d.t0 == null) { d.t0 = G.t; d.sp = 0; }
  const age = G.t - d.t0, starT = (k) => 0.35 + k * 0.4, flipT = (i) => starT(d.stars) + 0.1 + i * 0.09, payT = flipT(d.results.length) + 0.1;
  if (age < payT + 0.8) hit(r.x, r.y, r.w, r.h - 30, () => { d.t0 = G.t - 99; d.sp = d.stars; }, { quiet: true });
  for (let k = 0; k < 3; k++) {
    const on = k < d.stars && age >= starT(k), pop = on ? Math.max(0, 1 - (age - starT(k)) * 5) : 0;
    if (on && d.sp <= k) { d.sp = k + 1; play('mynt', 0.6); }
    text(c, '★', r.x + r.w / 2 - 22 + k * 16, y - Math.round(pop * 3), { color: on ? '#b88a24' : '#bcc4a4', scale: 2 });
  }
  y += 22;
  const ok = d.results.filter((x) => x.ok).length;
  text(c, L(['{0} of {1} guests right · {2} wrong', '{0} av {1} gäster rätt · {2} fel'], ok, d.results.length, d.results.length - ok), r.x + r.w / 2, y, { align: 'c', color: PAL.ink }); y += 12;
  // gästerna i en rad: grönt = rätt, rött = fel, och vad de var
  const per = Math.min(10, d.results.length), sw = Math.floor(r.w / per);
  d.results.forEach((x, i) => {
    const gx = r.x + i * sw + Math.floor((sw - 14) / 2);
    if (age < flipT(i)) { rect(c, gx - 1, y - 1, 16, 18, PAL.d2); rect(c, gx + 2, y + 2, 10, 12, PAL.d3); return; }
    rect(c, gx - 1, y - 1, 16, 18, x.ok ? PAL.crt2 : PAL.red);
    blit(c, photoSmall(x.g), gx, y);
    text(c, x.g.rule ? '✗' : '✓', gx + 7, y + 18, { align: 'c', color: x.g.rule ? PAL.red : PAL.moss });
  });
  y += 30;
  const lon = Math.max(0, d.pay) + (d.bonus || 0) + (d.hyra || 0) + (d.storm || 0), f = Math.max(0, Math.min(1, (age - payT) / 0.8)), nu = Math.round(lon * f);
  text(c, L(['Wages tonight: {0}   ·   Saved: {1}', 'Lön i natt: {0}   ·   Sparat: {1}'], nu, S.pay - lon + nu), r.x + r.w / 2, y, { align: 'c', color: '#46360f' }); y += 14;
  if (d.storm) { text(c, L(['Storm Night: double wages +{0}', 'Stormnatten: dubbel lön +{0}'], d.storm), r.x + r.w / 2, y - 2, { align: 'c', color: PAL.red }); y += 12; }
  if (d.hyra) { text(c, L(['Rent from {0} renovated rooms: +{1}', 'Hyra från {0} rustade rum: +{1}'], roomsDone(), d.hyra), r.x + r.w / 2, y - 2, { align: 'c', color: PAL.moss }); y += 12; }
  if (d.bonus) { text(c, L(['Lake Wing Opening: +{0} wages', 'Sjöflygeln öppnar: +{0} i lön'], d.bonus), r.x + r.w / 2, y - 2, { align: 'c', color: PAL.red }); y += 12; }
  if (d.found) {
    panel(c, r.x, y - 2, r.w, 24, 'brass'); blit(c, lostSmall(d.found), r.x + 2, y);
    text(c, L(['Found: {0}', 'Hittat: {0}'], L(LOST[d.found].name)), r.x + 26, y + 6, { color: PAL.ink });
    hit(r.x, y - 2, r.w, 24, () => G.oppna('lostitem', { k: d.found }));
    y += 26;
  }
  const s = d.stormNight ? null : STORY[d.n];
  if (s) { y += para(c, L(s[0]), r.x, y, r.w, { color: PAL.ink }) * LINE + 3; y += para(c, L(s[1]), r.x, y, r.w, { color: PAL.red }) * LINE + 6; }
  const by = r.y + r.h - 26;
  const nextOk = !d.stormNight && (isLake(d.n) ? d.n < LAKE_LAST : d.n < LAST_NIGHT && d.n !== SECRET_NIGHT);
  button(c, r.x, by - 26, r.w, 22, L(['Equipment for your wages', 'Utrustning för lönen']), () => G.oppna('gear'), { kind: 'paper', icon: 'lamp' });
  if (nextOk) {
    button(c, r.x, by, Math.floor(r.w / 2) - 2, 24, L(['Lobby', 'Lobbyn']), () => tillLobbyn(), { kind: 'dark' });
    button(c, r.x + Math.floor(r.w / 2) + 2, by, Math.ceil(r.w / 2) - 2, 24, isLake(d.n) ? L(['Ice {0}', 'Is {0}'], lakeNo(d.n + 1)) : L(['Night {0}', 'Natt {0}'], d.n + 1), () => naste(d.n + 1), { kind: 'brass', icon: lockedByPay(d.n + 1) ? 'lock' : 'moon' });
  } else button(c, r.x, by, r.w, 24, L(['Lobby', 'Lobbyn']), () => tillLobbyn(), { kind: 'brass' });
};
export function goHome() { quitNight(); G.go('home'); }   // G.onScreen sätter miljöljudet och amb_natt

M.endless = (c, d) => {
  const r = modal(c, 214, 118, L(['Endless shift', 'Oändligt nattskift']), null, 'paper');
  let y = r.y + 2;
  text(c, String(d.score), r.x + r.w / 2, y, { align: 'c', color: PAL.ink, scale: 2 }); y += 20;
  text(c, L(['guests right before the third mistake', 'rätt gäster före tredje felet']), r.x + r.w / 2, y, { align: 'c', color: PAL.moss }); y += 14;
  text(c, d.record ? L(['New best!', 'Nytt rekord!']) : L(['Best: {0}', 'Bäst: {0}'], S.endless?.best || 0), r.x + r.w / 2, y, { align: 'c', color: d.record ? PAL.red : PAL.brass3 }); y += 12;
  if (d.pay) text(c, L(['Wages: +{0}', 'Lön: +{0}'], d.pay), r.x + r.w / 2, y, { align: 'c', color: '#46360f' });
  const by = r.y + r.h - 26;
  button(c, r.x, by, Math.floor(r.w / 2) - 2, 24, L(['Lobby', 'Lobbyn']), () => tillLobbyn(), { kind: 'dark' });
  button(c, r.x + Math.floor(r.w / 2) + 2, by, Math.ceil(r.w / 2) - 2, 24, L(['Again', 'Igen']), () => { G.close(); G.efter(playEndless); }, { kind: 'brass', icon: 'moon' });
};
M.dark = (c, d) => {
  const r = modal(c, 214, 170, L(['Darkness', 'Mörker']), null, 'metal');
  para(c, L(['The lights went out at {0}. You hid under the desk until dawn and listened to the knocking.', 'Ljuset slocknade kl. {0}. Du gömde dig under disken till gryningen och lyssnade på knackningarna.'], d.clock), r.x, r.y + 2, r.w, { color: PAL.pale });
  para(c, L(['Tip: use the lamp briefly, and lock the doors in the right order.', 'Tips: använd lampan kort, och lås dörrarna i rätt ordning.']), r.x, r.y + 56, r.w, { color: PAL.sage2 });
  button(c, r.x, r.y + r.h - 26, Math.floor(r.w / 2) - 2, 24, L(['Lobby', 'Lobbyn']), () => tillLobbyn(), { kind: 'dark' });
  button(c, r.x + Math.floor(r.w / 2) + 2, r.y + r.h - 26, Math.ceil(r.w / 2) - 2, 24, L(['Try again', 'Försök igen']), () => { G.close(); G.efter(() => playNight(d.n)); }, { kind: 'brass', icon: 'moon' });
};

M.pause = (c) => {
  const r = modal(c, 196, 132, L(['Paused', 'Paus']), G.close, 'metal');
  button(c, r.x, r.y + 2, r.w, 26, L(['Continue', 'Fortsätt']), G.close, { kind: 'brass', icon: 'play' });
  button(c, r.x, r.y + 34, r.w, 24, L(['Settings', 'Inställningar']), () => { G.modal = 'settings'; }, { kind: 'dark', icon: 'gear' });
  button(c, r.x, r.y + 64, r.w, 24, L(['Leave the desk', 'Lämna disken']), () => { if (N && !N.daily) { G.st8('natt_avbruten'); G.st8(`natt_avbruten_${N.n}`); } G.close(); goHome(); }, { kind: 'red', icon: 'back' });
  para(c, L(['Leaving ends the night.', 'Lämnar du avslutas natten.']), r.x, r.y + 94, r.w, { color: PAL.sage, align: 'c' });
};

// butiken: de tre köpen överst, «Återställ köp» sist; förrådet (lönen) i en egen ruta
M.shop = (c, d) => {
  const iw = Math.min(236, V.cw - 8) - 14;
  const cardH = (k) => 22 + wrap(productWhat(k), iw - 16).length * LINE + 27;
  const foot = wrap(L(['One-time purchases – no subscriptions, no ads. Purchases follow your Apple account.', 'Engångsköp – inga prenumerationer, inga annonser. Köpen följer ditt Apple-konto.']), iw).length * LINE;
  const pitchH = d.pitch ? wrap(d.pitch, iw).length * LINE + 4 : 0;
  const SO = shopOrder().filter((k) => k !== 'motel' || priceKnown(k));
  const listH = pitchH + SO.reduce((a, k) => a + cardH(k) + 6, 0);
  const r = modal(c, 236, listH + 28 + 25 + foot + 24, L(['The motel shop', 'Motellets butik']), G.close, 'metal');
  // p1: mät att butiken öppnats, varifrån, och vilket erbjudande som visades
  if (!d.matt) { d.matt = true; const fran = d.from || (d.mark ? 'erbjudande' : 'okand'); G.st8('butik_oppnad'); G.st8('butik_fran_' + fran); if (d.mark) { G.st8('erbjudande_visat'); G.st8('erbjudande_' + d.mark); } }
  for (const k of ORDER) if (PRODUCTS[k].isNew && S.seen.shopNy !== PRODUCTS[k].isNew) { S.seen.shopNy = PRODUCTS[k].isNew; persist(); }
  const fixedH = 28 + 25 + foot + 4, boxH = r.h - fixedH;
  // det markerade köpet rullas fram första gången rutan visas
  if (d.mark && !d.rolled) { d.rolled = true; let o = pitchH; for (const k of SO) { if (k === d.mark) break; o += cardH(k) + 6; } scrollTo('shop', Math.max(0, o - 4)); }
  const off = scroll(c, 'shop', r.x - 2, r.y, r.w + 4, boxH, listH);
  let y = r.y - off;
  if (d.pitch) { y += para(c, d.pitch, r.x, y, r.w, { color: PAL.brass0 }) * LINE + 4; }
  for (const k of SO) {
    const own = owns(k), big = k === 'guestbook' || k === 'lakewing' || k === 'motel', h = cardH(k), mark = d.mark === k;
    panel(c, r.x, y, r.w - 4, h, big ? 'brass' : 'paper');
    if (mark && Math.floor(G.t * 2) % 2) { rect(c, r.x - 1, y - 1, r.w - 2, 1, PAL.red0); rect(c, r.x - 1, y + h, r.w - 2, 1, PAL.red0); }
    icon(c, PRODUCTS[k].icon, r.x + 6, y + 6, PAL.ink, big ? PAL.brass0 : PAL.pale2);
    text(c, productName(k), r.x + 26, y + 8, { color: PAL.ink });
    if (PRODUCTS[k].isNew && !own) newTag(c, r.x + r.w - 4, y + 4, true);
    para(c, productWhat(k), r.x + 8, y + 22, r.w - 20, { color: big ? PAL.ink : PAL.moss });
    button(c, r.x + r.w - 88, y + h - 25, 80, 21, own ? L(['✓ Yours', '✓ Upplåst']) : priceText(k), async () => {
      if (own) return;
      const res = await buy(k);
      if (res === 'ok') { play('kop'); G.modal = 'reward'; G.mdata = { icon: PRODUCTS[k].icon, title: productName(k), body: L(['Thank you! It is yours now.', 'Tack! Nu är den din.']) }; }
      else if (res === 'web') say1(L(['Purchases are made in the iPhone app.', 'Köp görs i iPhone-appen.']));
      else if (res === 'pending') say1(L(['Waiting for approval.', 'Väntar på godkännande.']));
      else if (res === 'error') say1(L(['Could not reach the App Store.', 'Kunde inte nå App Store.']), 'bad');
    }, { kind: own ? 'dark' : 'red', disabled: own });
    y += h + 6;
  }
  endScroll(c);
  y = r.y + boxH + 4;
  const hw = Math.floor(r.w / 2) - 2;
  button(c, r.x, y, hw, 22, L(['Equipment', 'Utrustning']), () => { G.modal = 'gear'; }, { kind: 'crt', icon: 'lamp' });
  button(c, r.x + hw + 4, y, hw, 22, L(['Decor', 'Dekor']), () => { G.modal = 'decor'; }, { kind: 'crt', icon: 'bell' });
  y += 28;
  button(c, r.x, y, r.w, 20, L(['Restore purchases', 'Återställ köp']), async () => { const n = await restore(); say1(n === 'web' ? L(['Purchases are made in the iPhone app.', 'Köp görs i iPhone-appen.']) : n === 'error' ? L(['Could not reach the App Store.', 'Kunde inte nå App Store.']) : n > 0 ? L(['Purchases restored.', 'Köpen är återställda.']) : L(['Nothing to restore.', 'Inget att återställa.'])); }, { kind: 'dark' });
  para(c, L(['One-time purchases – no subscriptions, no ads. Purchases follow your Apple account.', 'Engångsköp – inga prenumerationer, inga annonser. Köpen följer ditt Apple-konto.']), r.x, y + 25, r.w, { color: PAL.sage });
  void canBuy;
};
M.gear = (c) => {
  const iw = Math.min(232, V.cw - 8) - 14;
  const gh = (k) => Math.max(38, 18 + wrap(L(GEAR[k].what), iw - 86).length * LINE + 4);
  const r = modal(c, 232, 40 + 28 + GEAR_ORDER.reduce((a, k) => a + gh(k) + 4, 0), L(['Equipment', 'Utrustning']), G.close, 'metal');
  icon(c, 'key', r.x, r.y - 2, PAL.brass, PAL.brass2); text(c, L(['Wages saved: {0}', 'Sparad lön: {0}'], S.pay), r.x + 18, r.y + 2, { color: PAL.brass0 });
  let y = r.y + 16;
  for (const k of GEAR_ORDER) {
    const g = GEAR[k], own = hasGear(k);
    const h = gh(k);
    panel(c, r.x, y, r.w, h, 'paper');
    icon(c, g.icon, r.x + 4, y + 4, PAL.ink, PAL.pale2);
    text(c, L(g.name), r.x + 24, y + 5, { color: PAL.ink });
    para(c, L(g.what), r.x + 24, y + 16, r.w - 86, { color: PAL.moss });
    button(c, r.x + r.w - 58, y + Math.floor(h / 2) - 11, 56, 22, own ? '✓' : String(g.cost), () => { if (own) return; if (buyGear(k)) { play('mynt'); say1(L(['Bought: {0}', 'Köpt: {0}'], L(g.name)), 'good'); G.st8('utrustning'); } else window.balans8?.valutaSlut(), say1(L(['Not enough wages yet.', 'Inte tillräckligt med lön än.'])); }, { kind: own ? 'dark' : S.pay >= g.cost ? 'brass' : 'dark', disabled: own, icon: own ? null : 'key' });
    y += h + 4;
  }
  const nr = nextRoom();
  button(c, r.x, y + 2, r.w, 22, nr ? L(['Renovate the rooms · {0}/{1}', 'Rusta rummen · {0}/{1}'], roomsDone(), ROOMS.length) : L(['The rooms · all done', 'Rummen · alla klara']), () => G.oppna('rooms'), { kind: roomReady() ? 'brass' : 'paper', icon: 'key', dot: roomReady() });
};

// s5: rummen – rustas ett i taget för lönen, varje rum ger hyra efter varje klarad natt
M.rooms = (c) => {
  const nr = nextRoom(), iw = Math.min(232, V.cw - 8) - 14, fran = nr && roomFrom();
  const torkar = fran ? L(['The paint is drying. The next room can be started on {0}.', 'Färgen torkar. Nästa rum kan rustas {0}.'], LANG === 'en' ? fran.slice(5).replace('-', '/') : `${+fran.slice(8)}/${+fran.slice(5, 7)}`) : '';
  const namH = nr ? wrap(L(nr.name), iw - 76).length * LINE : 0, nameH = namH + (fran ? wrap(torkar, iw - 12).length * LINE + 2 : 0);
  const r = modal(c, 232, 40 + 44 + 16 + (nr ? Math.max(40, 18 + nameH + 6) : 30) + (roomsDone() ? 28 : 0), L(['The rooms', 'Rummen']), G.close, 'metal');
  icon(c, 'key', r.x, r.y - 2, PAL.brass, PAL.brass2); text(c, L(['Wages saved: {0}', 'Sparad lön: {0}'], S.pay), r.x + 18, r.y + 2, { color: PAL.brass0 });
  let y = r.y + 16;
  // de åtta dörrarna
  panel(c, r.x, y, r.w, 40, 'crt');
  const dw = Math.floor((r.w - 8) / 8);
  for (let i = 0; i < 8; i++) {
    const dx = r.x + 4 + i * dw + Math.floor((dw - 12) / 2), fix = roomDone(i + 1), six = i === 5;
    c.drawImage(rumsdorr(six ? 2 : fix ? 1 : 0), dx - 3, y + 11);
    if (nr && nr.room === i + 1) { const on = Math.floor(G.t * 3) % 2; rect(c, dx - 3, y + 37, 18, 2, on ? '#fff2b4' : '#8c6e2e'); }
    text(c, String(i + 1), dx + 6, y + 3, { align: 'c', color: six ? PAL.red0 : fix ? PAL.brass0 : PAL.sage });
    if (fix) hit(r.x + 4 + i * dw, y, dw, 40, () => G.oppna('room', { rum: i + 1 }));   // en rustad dörr öppnar rummet
  }
  y += 44;
  text(c, L(['{0} of {1} rooms · rent {2} after every night', '{0} av {1} rum · hyra {2} efter varje natt'], roomsDone(), ROOMS.length, rent()), r.x + r.w / 2, y + 2, { align: 'c', color: PAL.sage2 });
  y += 16;
  if (nr) {
    const h = Math.max(40, 18 + nameH + 6);
    panel(c, r.x, y, r.w, h, 'paper');
    text(c, L(['Room {0}', 'Rum {0}'], nr.room), r.x + 6, y + 5, { color: nr.room === 6 ? PAL.red : PAL.ink });
    para(c, L(nr.name), r.x + 6, y + 16, r.w - 76, { color: PAL.moss });
    if (fran) para(c, torkar, r.x + 6, y + 18 + namH, r.w - 12, { color: PAL.red });
    button(c, r.x + r.w - 62, fran ? y + 3 : y + Math.floor(h / 2) - 11, 58, 22, String(nr.cost), () => {
      if (fran) { say1(torkar); return; }
      const b = buyRoom();
      if (!b) { window.balans8?.valutaSlut(); say1(L(['Not enough wages yet.', 'Inte tillräckligt med lön än.'])); return; }
      play('mynt'); say1(b.room === 6 ? L(['Room 6 is painted. By morning the door is red again.', 'Rum 6 är målat. På morgonen är dörren röd igen.']) : L(['Room {0} is renovated: +{1} rent', 'Rum {0} är rustat: +{1} i hyra'], b.room, ROOM_RENT), 'good');
      G.st8('renovera_' + b.room); if (!nextRoom()) G.st8('renovera_alla');
    }, { kind: roomReady() ? 'brass' : 'dark', icon: 'key' });
  } else {
    panel(c, r.x, y, r.w, 30, 'brass');
    para(c, L(['All eight rooms are done. The sign has stopped flickering.', 'Alla åtta rum är klara. Skylten har slutat blinka.']), r.x + 6, y + 4, r.w - 12, { color: PAL.ink });
  }
  if (roomsDone()) {
    const b = inredNasta(), kan = !!b && S.pay >= b.pris;
    button(c, r.x, r.y + r.h - 24, r.w, 24, L(['Furnish the rooms', 'Inred rummen']), () => G.oppna('room', { rum: b ? b.rum : ROOMS[0].room }), { kind: kan ? 'brass' : 'paper', icon: 'key', dot: kan && !roomReady() });
  }
};

// inredningen (24 dec): ett rustat rum i taget, åtta saker i fyra nivåer. Allt syns i rummet så fort det är köpt
let nyKopt = null;   // { rum, k, t }: saken lyser till en stund
M.room = (c, d) => {
  const klara = ROOMS.slice(0, roomsDone()).map((x) => x.room), rum = klara.includes(d?.rum) ? d.rum : klara[0];
  if (!rum) { G.close(); return; }
  const ch = 37, r = modal(c, 232, 24 + 14 + RUM_H + 6 + 26 + 4 * (ch + 3), L(['Room {0}', 'Rum {0}'], rum), G.close, 'metal');
  icon(c, 'key', r.x, r.y - 2, PAL.brass, PAL.brass2); text(c, L(['Wages saved: {0}', 'Sparad lön: {0}'], S.pay), r.x + 18, r.y + 2, { color: PAL.brass0 });
  let y = r.y + 14;
  const iw = Math.min(r.w, RUM_W), ix = r.x + ((r.w - iw) >> 1);
  rect(c, ix - 1, y - 1, iw + 2, RUM_H + 2, PAL.ink);
  c.drawImage(rumsbild(rum, S.inred?.[rum] || {}), (RUM_W - iw) >> 1, 0, iw, RUM_H, ix, y, iw, RUM_H);
  const ox = ix - ((RUM_W - iw) >> 1);
  if (inredNiva(rum, 'lamp')) glow(c, ox + 122, y + 32, 26, '#ffd880', 0.7 + inredNiva(rum, 'lamp') * 0.15);
  if (nyKopt && nyKopt.rum === rum && G.t - nyKopt.t < 0.9) { const [a, b, w, h] = RUTA[nyKopt.k], f = Math.floor((G.t - nyKopt.t) * 10); for (let i = 0; i < 7; i++) { const sx = ox + a + (i * 37 + f * 5) % w, sy = y + b + (i * 23 + f * 3) % h; if ((i + f) % 3) { rect(c, sx - 1, sy, 3, 1, '#fff2b4'); rect(c, sx, sy - 1, 1, 3, '#fff2b4'); } } }
  y += RUM_H + 5;
  // bläddra mellan rummen och hur långt rummet har kommit
  const i = klara.indexOf(rum), byt = (n) => { G.mdata = { rum: klara[(i + n + klara.length) % klara.length] }; play('sida', 0.5); };
  if (klara.length > 1) { button(c, r.x, y, 28, 24, '«', () => byt(-1), { kind: 'dark' }); button(c, r.x + r.w - 28, y, 28, 24, '»', () => byt(1), { kind: 'dark' }); }
  text(c, L(['{0} of {1} done', '{0} av {1} klart'], inredAntal(rum), INRED_ORDER.length * INRED_MAX), r.x + r.w / 2, y + 3, { align: 'c', color: PAL.brass0 });
  const hy = inredHyra(rum);
  text(c, hy >= 2 ? L(['Rent +2 every night', 'Hyra +2 varje natt']) : hy ? L(['All at the top: +1 rent', 'Allt finast: +1 i hyra']) : L(['One of each: +1 rent', 'En av varje: +1 i hyra']), r.x + r.w / 2, y + 14, { align: 'c', color: hy >= 2 ? PAL.crt1 : PAL.sage2 });
  y += 28;
  const cw = Math.floor((r.w - 4) / 2);
  INRED_ORDER.forEach((k, j) => {
    const x = r.x + (j % 2) * (cw + 4), yy = y + (j >> 1) * (ch + 3), n = inredNiva(rum, k), p = inredKostar(rum, k), rad = S.pay >= p;
    panel(c, x, yy, cw, ch, !p ? 'crt' : 'paper');
    text(c, fit(L(INRED[k]), cw - 10), x + 6, yy + 6, { color: p ? PAL.ink : PAL.crt0 });
    for (let q = 0; q < INRED_MAX; q++) { rect(c, x + 6 + q * 9, yy + 22, 7, 7, PAL.ink); rect(c, x + 7 + q * 9, yy + 23, 5, 5, q < n ? '#e0c668' : '#8a8a72'); if (q < n) { rect(c, x + 7 + q * 9, yy + 23, 5, 1, '#fbeeb2'); rect(c, x + 7 + q * 9, yy + 27, 5, 1, '#8c6e2e'); } }
    if (!p) { text(c, '✓', x + cw - 14, yy + 22, { color: PAL.crt0 }); return; }
    const kop1 = () => {
      const nu = buyInred(rum, k);
      if (!nu) { window.balans8?.valutaSlut(); say1(L(['Not enough wages yet.', 'Inte tillräckligt med lön än.'])); return; }
      nyKopt = { rum, k, t: G.t }; play('mynt'); G.st8('inred_' + nu);
      if (inredAntal(rum) === INRED_ORDER.length * INRED_MAX) { say1(L(['Room {0} is the finest it can be.', 'Rum {0} är så fint det kan bli.'], rum), 'good'); G.st8('inred_rum_klart'); }
    };
    hit(x, yy, cw, ch, kop1);   // hela rutan går att trycka på
    button(c, x + cw - 58, yy + 17, 54, 18, String(p), kop1, { kind: rad ? 'brass' : 'dark', icon: 'key' });
  });
};

// dagens belöning: sju kort, ett per dag man spelar
M.gift = (c) => {
  const r = modal(c, 230, eventOn() ? 226 : 200, L(['Daily gift', 'Dagens gåva']), G.close, 'metal');
  const cw = Math.floor((r.w - 6) / 4), ready = giftReady(), cur = S.gift.i % 7;
  GIFTS.forEach((g, i) => {
    const x = r.x + (i % 4) * (cw + 2), y = r.y + Math.floor(i / 4) * 50 + 2, isCur = i === cur, done = i < cur;
    panel(c, x, y, cw - 2, 46, g.big ? 'brass' : isCur ? 'paper' : 'metal');
    text(c, L(['Day {0}', 'Dag {0}'], i + 1), x + (cw - 2) / 2, y + 4, { align: 'c', color: isCur || g.big ? PAL.ink : PAL.sage });
    icon(c, g.big ? 'star' : g.rare ? 'gift' : 'key', x + (cw - 2) / 2 - 8, y + 14, isCur || g.big ? PAL.ink : PAL.sage2, g.big ? PAL.brass0 : PAL.pale2);
    text(c, `+${g.pay}`, x + (cw - 2) / 2, y + 33, { align: 'c', color: isCur || g.big ? PAL.ink : PAL.pale2 });
    if (done) text(c, '✓', x + cw - 10, y + 2, { color: PAL.crt1 });
  });
  const mott = Object.keys(S.daily).length;
  para(c, mott > 0 ? L(['Daily guests met: {0}. +{1}% wages on gifts, and the bonus never goes away.', 'Dagens gäster du mött: {0}. +{1} % lön på gåvorna, och bonusen försvinner aldrig.'], mott, Math.round(giftBonus() * 100)) : L(['Meet the daily guest for a bonus on the gifts. A missed day takes nothing.', 'Möt dagens gäst för en bonus på gåvorna. En missad dag tar ingenting.']), r.x, r.y + 106, r.w, { color: PAL.sage2 });
  if (eventOn()) button(c, r.x, r.y + r.h - 52, r.w, 22, eventGiftReady() ? L(['Lake Wing gift: +40', 'Sjöflygelns gåva: +40']) : L(['Lake Wing gift ✓', 'Sjöflygelns gåva ✓']), () => { const p = takeEventGift(); if (p) { play('gava'); G.st8('event_gava'); say1(L(['+{0} wages', '+{0} lön'], p), 'good'); } }, { kind: eventGiftReady() ? 'red' : 'dark', disabled: !eventGiftReady(), icon: 'star' });
  button(c, r.x, r.y + r.h - 26, r.w, 24, ready ? L(['Take today\'s gift', 'Ta dagens gåva']) : L(['Come back tomorrow', 'Kom tillbaka i morgon']), () => {
    const got = takeGift(); if (!got) return;
    play('gava'); G.st8('gava'); G.close();
    G.show('reward', { icon: 'key', title: L(['+{0} wages', '+{0} lön'], got.pay), body: got.bonus ? L(['Including a {0}% bonus.', 'Med {0} % bonus.'], got.bonus) : L(['Spend it on equipment at dawn.', 'Lägg den på utrustning vid gryningen.']) });
  }, { kind: ready ? 'brass' : 'dark', disabled: !ready, icon: 'gift' });
};

M.reward = (c, d) => {
  const r = modal(c, 200, 140, d.title || '', G.close, 'paper');
  glow(c, r.x + r.w / 2, r.y + 26, 26, PAL.brass, 1.4);
  for (let i = 0; i < 10; i++) { const a = G.t * 1.5 + i * 0.63, rr = 18 + (i % 3) * 5; rect(c, r.x + r.w / 2 + Math.cos(a) * rr, r.y + 26 + Math.sin(a) * rr * 0.6, 2, 2, i % 2 ? PAL.brass : PAL.red0); }
  icon(c, d.icon || 'star', r.x + r.w / 2 - 8, r.y + 18, PAL.ink, PAL.brass0);
  para(c, d.body || '', r.x, r.y + 50, r.w, { color: PAL.ink, align: 'c' });
  button(c, r.x + 30, r.y + r.h - 24, r.w - 60, 22, L(['Lovely', 'Härligt']), G.close, { kind: 'brass' });
};

// dagens gäst: resultatet och delningsbilden
M.daily = (c, d) => {
  const r = modal(c, 222, 230, L(['Daily guest', 'Dagens gäst']), null, 'paper');
  const human = !d.g.rule;
  portratt(c, d.g, r.x + r.w / 2 - 29, r.y + 1, 58, 52);
  let y = r.y + 56;
  text(c, d.ok ? L(['Right!', 'Rätt!']) : L(['Wrong …', 'Fel …']), r.x + r.w / 2, y, { align: 'c', color: d.ok ? PAL.moss : PAL.red, scale: 2 }); y += 22;
  y += para(c, human ? L(['{0} was a real guest.', '{0} var en riktig gäst.'], d.g.name) : L(['{0} was not human. The rule: {1}', '{0} var inte människa. Regeln: {1}'], d.g.name, L(RULES[d.g.rule].short)), r.x, y, r.w, { color: PAL.ink, align: 'c' }) * LINE + 4;
  const sn = streakNow();
  if (sn > 0) { icon(c, 'flame', r.x + r.w / 2 - 34, y - 2, PAL.red, PAL.brass); text(c, dagar(sn, ['{0} days in a row', '{0} dagar i rad'], ['1 day in a row', '1 dag i rad']), r.x + r.w / 2 - 16, y + 2, { color: PAL.ink }); }
  button(c, r.x, r.y + r.h - 52, r.w, 22, L(['Share: did you let them in?', 'Dela: släppte du in?']), () => G.share?.(d), { kind: 'crt', icon: 'share' });
  button(c, r.x, r.y + r.h - 26, r.w, 24, L(['Back to the lobby', 'Tillbaka till lobbyn']), () => tillLobbyn(), { kind: 'brass' });
};
M.dailydone = (c) => {
  const r = modal(c, 206, 120, L(['Daily guest', 'Dagens gäst']), G.close, 'paper');
  para(c, L(['You have already met today\'s guest. A new one arrives tomorrow – the same guest for everyone.', 'Du har redan träffat dagens gäst. En ny kommer i morgon – samma gäst för alla.']), r.x, r.y + 2, r.w, { color: PAL.ink });
  button(c, r.x, r.y + r.h - 26, r.w, 24, L(['OK', 'OK']), G.close, { kind: 'brass' });
};

// sluten: valet vid gryningen efter natt 20
M.choice = (c) => {
  const r = modal(c, 232, 318, L(['06:00 – Room 6 is calling', '06:00 – Rum 6 ringer']), null, 'metal');
  let y = r.y + para(c, L(['«It\'s over now. Choose.»', '«Nu är det över. Välj.»']), r.x, r.y, r.w, { color: PAL.crt0, align: 'c' }) * LINE + 6;
  const opts = [
    ['stay', L(['Stay at the desk', 'Stanna vid disken']), true, ''],
    ['room6', L(['Go up to room 6', 'Gå upp till rum 6']), true, ''],
    ['key', L(['Lock room 6 with the brass key', 'Lås rum 6 med mässingsnyckeln']), S.calls >= 8, L(['Answer room 6 on 8 nights', 'Svara rum 6 under 8 nätter'])],
    ['fog', L(['Open the windows to the lake', 'Öppna fönstren mot sjön']), perfectNights() >= 10, L(['10 perfect nights', '10 felfria nätter'])],
    ['leave', L(['Hang up the keys and leave', 'Häng upp nycklarna och gå']), true, ''],
    ['line', L(['Answer the phone one last time', 'Svara i telefonen en sista gång']), (S.r6?.kind || 0) >= R6_KIND_NEED, L(['Be kind to room 6 on {0} nights', 'Var snäll mot rum 6 under {0} nätter'], R6_KIND_NEED)],
  ];
  for (const [k, lab, ok, need] of opts) {
    button(c, r.x, y, r.w, 30, ok ? lab : `${lab}`, () => { if (!ok) { say1(L(['Locked: {0}', 'Låst: {0}'], need)); return; } G.close(); chooseEnding(k); }, { kind: ok ? (S.endings[k] ? 'paper' : 'brass') : 'dark', icon: ok ? (S.endings[k] ? 'check' : 'key') : 'lock' });
    if (!ok) text(c, need, r.x + r.w / 2, y + 31, { align: 'c', color: PAL.sage });
    y += ok ? 35 : 44;
  }
};
function chooseEnding(k) {
  const first = !S.endings[k];
  S.endings[k] = 1; persist();
  G.st8('slut_' + k);
  play('gryning');
  G.show('ending', { k, first });
}
// s3: svara rum 6 – tre svar, valet avgör vad rum 6 säger och om det dolda slutet öppnar
M.reply = (c) => {
  const r = modal(c, 226, 40 + R6_CHOICES.length * 34, L(['Answer room 6', 'Svara rum 6']), null, 'metal');
  let y = r.y + 4;
  for (const [k, lab] of R6_CHOICES) { button(c, r.x, y, r.w, 28, L(lab), () => { G.close(); replyCall(k); }, { kind: k === 'kind' ? 'brass' : k === 'ask' ? 'paper' : 'dark' }); y += 34; }
};
M.ending = (c, d) => {
  const e = ENDINGS[d.k], r = modal(c, 226, 220, L(e.name), null, 'paper');
  para(c, L(e.text), r.x, r.y + 4, r.w, { color: PAL.ink });
  text(c, L(['Endings found: {0} / 5', 'Funna slut: {0} / 5'], ENDING_ORDER.filter((k) => S.endings[k]).length) + (S.endings.line ? ' + ★' : ''), r.x + r.w / 2, r.y + r.h - 40, { align: 'c', color: '#46360f' });
  button(c, r.x, r.y + r.h - 26, r.w, 24, L(['The End', 'Slut']), () => {
    G.close();
    if (!d.again) { G.onEnding?.(d); if (!owns('secret') && Object.keys(S.endings).length === 1) G.erbjud?.({ mark: 'secret', from: 'slut', pitch: L(['The archive has one more page: the owner\'s own night, 1961.', 'Arkivet har en sida till: ägarens egen natt, 1961.']) }); G.efter(goHome); }
  }, { kind: 'brass' });
};

// kompisar: sexsiffrig kod, vem som klarat en natt i dag
let fr = { list: null, t: 0, code: '' };
// s4: gäster mellan vänner. Inkorgen hämtas när vänrutan är öppen (var 20:e s) och från lobbyn (var 2:a minut).
let gs = { g: null, t: -999 };
const hamtaGaster = () => { gs.t = G.t; vanner.gaster().then((g) => { if (g) gs.g = g; }).catch(() => {}); if (!gs.g) gs.g = vanner.gasterCachad(); };
export const gastIn = () => { if (G.screen === 'home' && G.t - gs.t > 120) hamtaGaster(); return gs.g?.in || []; };
const GAST_REGLER = ['', ...rulesFor(7)];
const gastAv = (seed, regel) => makeNight(seed >>> 0, 0, rulesFor(7), { guests: 1, odd: 0.55, drain: 1 }, { daily: true, friend: { rule: regel } }).guests[0];
export function playFriendGuest(g) {
  G.close();
  startNight(0, { daily: true, friend: { gid: g.gid, seed: g.seed, regel: g.regel, namn: g.fran?.namn || '?' } });
}
M.friends = (c) => {
  if (G.t - fr.t > 20 || !fr.list) { fr.t = G.t; vanner.lista().then((l) => { fr.list = l; }).catch(() => {}); if (!fr.list) fr.list = vanner.cachad() || { vanner: [] }; hamtaGaster(); }
  const r = modal(c, 230, 332, L(['Friends', 'Vänner']), () => { fr.code = ''; G.close(); }, 'metal');
  const kod = vanner.kod();
  text(c, L(['Your code: {0}', 'Din kod: {0}'], kod ? kod.slice(0, 3) + ' ' + kod.slice(3) : '…'), r.x, r.y + 2, { color: PAL.brass0 });
  text(c, nick(), r.x, r.y + 14, { color: PAL.sage2 });
  const nyNamn = L(['New name', 'Nytt namn']), nnw = textW(nyNamn) + 14;
  button(c, r.x + r.w - nnw, r.y, nnw, 22, nyNamn, () => { rollNick(); fr.t = -99; }, { kind: 'dark' });
  button(c, r.x, r.y + 28, r.w, 22, L(['Invite a friend', 'Bjud in en vän']), () => G.invite?.(), { kind: 'brass', icon: 'share' });
  // knappsats för en väns kod (ingen textinmatning)
  let y = r.y + 56;
  rect(c, r.x, y, r.w, 16, PAL.crt3); text(c, fr.code.padEnd(6, '·'), r.x + r.w / 2, y + 4, { align: 'c', color: PAL.crt0 });
  y += 19;
  const kw = Math.floor(r.w / 6);
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '<', '+'].forEach((ch, i) => {
    const x = r.x + (i % 6) * kw, yy = y + Math.floor(i / 6) * 25;
    button(c, x, yy, kw - 2, 22, ch === '+' ? L(['Add', 'Lägg till']).slice(0, 4) : ch, async () => {
      if (ch === '<') { fr.code = fr.code.slice(0, -1); return; }
      if (ch === '+') { const res = await vanner.laggTill(fr.code); say1(res.ok ? L(['Friend added!', 'Vän tillagd!']) : res.fel === 'egen' ? L(['That is your own code.', 'Det är din egen kod.']) : res.fel === 'nat' ? L(['No connection right now.', 'Ingen kontakt just nu.']) : L(['No one has that code.', 'Ingen har den koden.']), res.ok ? 'good' : 'bad'); if (res.ok) { fr.code = ''; fr.t = -99; G.st8('van_tillagd'); } return; }
      if (fr.code.length < 6) fr.code += ch;
    }, { kind: ch === '+' ? 'crt' : 'dark', quiet: false });
  });
  y += 54;
  const inn = gs.g?.in || [];
  if (inn.length) {
    button(c, r.x, y, r.w, 22, L(['A guest from {0} is waiting', 'En gäst från {0} väntar'], inn[0].fran?.namn || '?'), () => playFriendGuest(inn[0]), { kind: 'crt', icon: 'bell', dot: true });
    y += 26;
  }
  const list = fr.list?.vanner || [];
  const sent = (kod) => (gs.g?.ut || []).find((u) => u.till?.kod === kod);
  if (!list.length) para(c, L(['No friends yet. Share your code – you will see who survived a night today.', 'Inga vänner än. Dela din kod – du ser vem som klarat en natt i dag.']), r.x, y, r.w, { color: PAL.sage });
  const off = scroll(c, 'friends', r.x, y, r.w, r.y + r.h - y, list.length * 26 + (list.length ? 14 : 0));
  if (list.length) text(c, L(['Tap a friend to send them a guest.', 'Tryck på en vän för att skicka en gäst.']), r.x + r.w / 2, y + list.length * 26 + 2 - off, { align: 'c', color: PAL.sage });
  list.forEach((f, i) => {
    const yy = y + i * 26 - off;
    panel(c, r.x, yy, r.w - 4, 23, 'paper');
    if (f.inne) rect(c, r.x + 5, yy + 9, 4, 4, PAL.crt1);
    text(c, f.namn || '?', r.x + 13, yy + 3, { color: PAL.ink });
    const u = sent(f.kod);
    text(c, u ? (u.svar === 'in' ? (u.regel ? L(['Your guest got a key!', 'Din gäst fick en nyckel!']) : L(['Your guest got a room', 'Din gäst fick ett rum'])) : u.svar === 'ut' ? (u.regel ? L(['Saw through your guest', 'Såg igenom din gäst']) : L(['Turned your guest away', 'Visade bort din gäst'])) : L(['Your guest is on the way', 'Din gäst är på väg']))
      : f.idag ? L(['Night {0} today, {1} mistakes', 'Natt {0} i dag, {1} fel'], f.idag.tips, f.idag.ledtradar) : L(['Up to night {0}', 'Upp till natt {0}'], f.rang || 1), r.x + 13, yy + 12, { color: u?.svar === 'in' && u.regel ? PAL.red : PAL.moss });
    if (f.streak > 1) text(c, `${f.streak}`, r.x + r.w - 30, yy + 7, { align: 'r', color: PAL.red });
    icon(c, 'bell', r.x + r.w - 24, yy + 3, PAL.ink);   // s4: tryck på en vän för att skicka en gäst
    hit(r.x, yy, r.w - 4, 23, () => G.show('sendguest', { kod: f.kod, namn: f.namn || '?' }));
  });
  endScroll(c);
};

// s4: sätt ihop en gäst och skicka den till en vän. Utseendet slumpas, regeln väljs (eller en riktig människa).
let sg = { seed: 0, ri: 0, busy: false };
M.sendguest = (c, d) => {
  if (!sg.seed || sg.kod !== d.kod) sg = { seed: (Math.random() * 2 ** 31) >>> 0, ri: 1, busy: false, kod: d.kod };
  const regel = GAST_REGLER[sg.ri], g = gastAv(sg.seed, regel);
  const r = modal(c, 230, 270, L(['Send a guest', 'Skicka en gäst']), () => G.close(), 'paper');
  para(c, L(['To {0}. Will they let your guest in?', 'Till {0}. Släpper vännen in din gäst?'], d.namn), r.x, r.y + 2, r.w, { color: PAL.ink, align: 'c' });
  let y = r.y + 26;
  portratt(c, g, r.x + r.w / 2 - 41, y, 82, 84);
  text(c, g.name, r.x + r.w / 2, y + 88, { align: 'c', color: PAL.ink });
  y += 102;
  button(c, r.x + 20, y, r.w - 40, 22, L(['New look', 'Nytt utseende']), () => { sg.seed = (Math.random() * 2 ** 31) >>> 0; }, { kind: 'dark' });
  y += 30;
  text(c, L(['Which rule does the guest break?', 'Vilken regel bryter gästen?']), r.x + r.w / 2, y, { align: 'c', color: PAL.moss });
  y += 13;
  button(c, r.x, y, 26, 34, '<', () => { sg.ri = (sg.ri + GAST_REGLER.length - 1) % GAST_REGLER.length; }, { kind: 'dark' });
  button(c, r.x + r.w - 26, y, 26, 34, '>', () => { sg.ri = (sg.ri + 1) % GAST_REGLER.length; }, { kind: 'dark' });
  panel(c, r.x + 30, y, r.w - 60, 34, 'crt');
  const rt = regel ? L(RULES[regel].short) : L(['Nothing – a real human', 'Inget – en riktig människa']);
  const n = wrap(rt, r.w - 72).length;
  para(c, rt, r.x + 36, y + 17 - n * LINE / 2 + 1, r.w - 72, { color: PAL.crt0, align: 'c' });
  hit(r.x + 30, y, r.w - 60, 34, () => { sg.ri = (sg.ri + 1) % GAST_REGLER.length; });
  button(c, r.x, r.y + r.h - 26, r.w, 24, sg.busy ? '…' : L(['Send the guest', 'Skicka gästen']), async () => {
    if (sg.busy) return; sg.busy = true;
    const res = await vanner.skickaGast(d.kod, sg.seed, regel);
    sg.busy = false;
    if (res.ok) { G.st8(regel ? 'van_gast_skickad_regel' : 'van_gast_skickad_manniska'); say1(L(['Your guest is on the way to {0}.', 'Din gäst är på väg till {0}.'], d.namn), 'good'); sg.seed = 0; hamtaGaster(); G.close(); }
    else say1(res.fel === 'full' ? L(['{0} already has three of your guests waiting.', '{0} har redan tre av dina gäster som väntar.'], d.namn) : res.fel === 'nat' ? L(['No connection right now.', 'Ingen kontakt just nu.']) : L(['Could not send the guest.', 'Det gick inte att skicka gästen.']), 'bad');
  }, { kind: 'brass', icon: 'bell' });
};
// s4: svaret på en väns gäst
M.friendres = (c, d) => {
  const r = modal(c, 222, 214, L(["Friend's guest", 'Väns gäst']), null, 'paper');
  const human = !d.g.rule;
  portratt(c, d.g, r.x + r.w / 2 - 29, r.y + 1, 58, 52);
  let y = r.y + 56;
  text(c, d.ok ? L(['Right!', 'Rätt!']) : L(['Wrong …', 'Fel …']), r.x + r.w / 2, y, { align: 'c', color: d.ok ? PAL.moss : PAL.red, scale: 2 }); y += 22;
  y += para(c, human ? L(['{0} sent a real guest.', '{0} skickade en riktig gäst.'], d.namn) : L(['{0} sent something that was not human. The rule: {1}', '{0} skickade något som inte var människa. Regeln: {1}'], d.namn, L(RULES[d.g.rule].short)), r.x, y, r.w, { color: PAL.ink, align: 'c' }) * LINE + 4;
  if (d.ok) text(c, L(['+{0} wages', '+{0} lön'], 5), r.x + r.w / 2, y, { align: 'c', color: PAL.moss });
  button(c, r.x, r.y + r.h - 52, r.w, 22, L(['Send one back', 'Skicka en tillbaka']), () => { G.close(); goHome(); G.show('friends'); }, { kind: 'crt', icon: 'bell' });
  button(c, r.x, r.y + r.h - 26, r.w, 24, L(['Back to the lobby', 'Tillbaka till lobbyn']), () => { G.close(); goHome(); }, { kind: 'brass' });
};

const toggle = (c, x, y, w, label, on, fn, ic) => {
  hit(x, y, w, 22, fn);
  panel(c, x, y, w, 22, 'paper');
  icon(c, ic, x + 3, y + 3, PAL.ink, PAL.pale2);
  text(c, label, x + 22, y + 7, { color: PAL.ink });
  const tx = x + w - 32, kx = on ? tx + 14 : tx;
  rect(c, tx + 1, y + 5, 25, 12, '#241c14'); rect(c, tx, y + 6, 27, 10, '#241c14'); rect(c, tx + 1, y + 6, 25, 10, on ? '#4f8a58' : '#5f5a4c'); rect(c, tx + 1, y + 6, 25, 2, on ? '#33623f' : '#454136');
  rect(c, kx, y + 4, 13, 14, '#241c14'); rect(c, kx + 1, y + 5, 11, 12, '#d8b850'); rect(c, kx + 1, y + 5, 11, 1, '#fff2b4'); rect(c, kx + 1, y + 16, 11, 1, '#8c6e2e'); for (const q of [4, 6, 8]) rect(c, kx + q, y + 8, 1, 6, '#8c6e2e');
};
// språkvalet: 15 språk i två spalter; byter direkt och går tillbaka till inställningarna
M.lang = (c) => {
  const r = modal(c, 232, 252, L(['Language', 'Språk']), () => { G.modal = 'settings'; }, 'metal');
  const w = Math.floor((r.w - 4) / 2);
  LANGS.forEach(([id, namn], i) => {
    const x = r.x + (i % 2) * (w + 4), y = r.y + Math.floor(i / 2) * 25;
    button(c, x, y, w, 22, namn, async () => { await setLang(id); G.modal = 'settings'; }, { kind: id === LANG ? 'brass' : 'dark' });
  });
};
M.settings = (c) => {
  const r = modal(c, 232, gcAvailable() ? 416 : 391, L(['Settings', 'Inställningar']), G.close, 'metal');
  let y = r.y;
  toggle(c, r.x, y, r.w, L(['Music', 'Musik']), musicOn(), () => setMusic(!musicOn()), 'music'); y += 25;
  toggle(c, r.x, y, r.w, L(['Sound', 'Ljud']), soundOn(), () => setSfx(!soundOn()), 'sound'); y += 25;
  toggle(c, r.x, y, r.w, L(['Ambience', 'Miljöljud']), envOn(), () => setEnv(!envOn()), 'waves'); y += 25;
  toggle(c, r.x, y, r.w, L(['Reminders', 'Påminnelser']), notisOn(), () => setNotis(!notisOn()), 'bell'); y += 25;
  button(c, r.x, y, r.w, 22, `${L(['Language', 'Språk'])}: ${langName()}`, () => { G.modal = 'lang'; }, { kind: 'dark', icon: 'globe' }); y += 27;
  const b = (label, ic, fn, kind = 'dark') => { button(c, r.x, y, r.w, 22, label, fn, { kind, icon: ic }); y += 25; };
  b(L(['Show the guide', 'Visa guiden']), 'info', () => { G.close(); quitNight(); startNight(1, { guide: true }); }, 'brass');
  if (gcAvailable()) b('Game Center', 'trophy', async () => { if ((await gcShow()) === 'login') say1(L(['Sign in to Game Center in the iPhone Settings.', 'Logga in i Game Center under Inställningar på iPhonen.'])); }, 'crt');
  b(L(['More games from 8bitcat', 'Fler spel från 8bitcat']), 'more', () => { G.modal = 'more'; G.st8('fler_spel'); }, 'crt');
  b(L(['Restore purchases', 'Återställ köp']), 'shop', async () => { const n = await restore(); say1(n === 'web' ? L(['Purchases are made in the iPhone app.', 'Köp görs i iPhone-appen.']) : n === 'error' ? L(['Could not reach the App Store.', 'Kunde inte nå App Store.']) : n > 0 ? L(['Purchases restored.', 'Köpen är återställda.']) : L(['Nothing to restore.', 'Inget att återställa.'])); });
  b(L(['Rate the game', 'Betygsätt spelet']), 'star', () => openUrl(`https://apps.apple.com/app/id${APP_STORE_ID}?action=write-review`));
  b(L(['Reset my friend code', 'Nollställ min vänkod']), 'friends', async () => {
    if (G.resetAsk !== Math.floor(G.t / 8)) { G.resetAsk = Math.floor(G.t / 8); say1(L(['Tap again to erase your code and friends from the server.', 'Tryck igen för att radera din kod och dina vänner från servern.'])); return; }
    const q = await vanner.nollstall(); G.resetAsk = null;
    say1(q.ok ? L(['Erased. You have a new code.', 'Raderat. Du har fått en ny kod.']) : L(['Could not reach the server. Try again later.', 'Kunde inte nå servern. Försök igen senare.']), q.ok ? 'good' : 'bad');
  });
  b(L(['Privacy', 'Integritet']), 'info', () => openUrl(WEB + 'privacy.html'));
  b(L(['Support', 'Support']), 'info', () => openUrl(WEB + 'support.html'));
  text(c, `Hollowmere ${VERSION}${G.appinfo ? ' · ' + G.appinfo : ''} · 8bitcat`, r.x + r.w / 2, r.y + r.h - 9, { align: 'c', color: PAL.sage });
};

// «Fler spel»: listan från appar.8bitcat.io via flerspel8.js (bara våra spel som är ute, på spelarens land, utan appen
// själv, Apples namn och ikoner). Utan nät: den sparade listan, annars reserven MORE med appens egna ikoner.
const moreReserv = () => MORE.filter((g) => !g.bara || g.bara === LANG).map((g) => ({ id: g.id, namn: g[LANG] || g.en || g.sv, ikon: `img/more/${g.id}.jpg`, url: `https://apps.apple.com/app/id${g.id}?pt=129555837&ct=hollowmere-flerspel&mt=8` }));
let moreList = null, moreLaddar = false;
function moreLista() {
  if (!moreLaddar) {
    moreLaddar = true;
    const f = window.flerspel8;
    if (f?.hamta) f.hamta({ app: 'hollowmere', bundle: 'io.eightbitcat.hollowmere', reserv: moreReserv() }).then((l) => { moreList = l; }, () => { moreList = moreReserv(); });
    else moreList = moreReserv();
  }
  return (moreList || moreReserv()).filter((g) => g && String(g.id) !== APP_STORE_ID);
}
const moreIcons = {};
function moreIcon(g) {
  const id = g.id;
  if (!(id in moreIcons)) {
    const i = new Image(); moreIcons[id] = null; let reserv = false;
    i.onload = () => { moreIcons[id] = i; };
    i.onerror = () => { if (!reserv) { reserv = true; i.src = `img/more/${id}.jpg`; } };   // utan nät: appens egen ikon om den finns
    i.src = g.ikon || `img/more/${id}.jpg`;
  }
  return moreIcons[id];
}
M.more = (c) => {
  const r = modal(c, 236, 330, L(['More games', 'Fler spel']), G.close, 'metal');
  const list = moreLista();
  const y0 = r.y + para(c, L(['Other games and apps from 8bitcat. A tap opens the App Store.', 'Andra spel och appar från 8bitcat. Ett tryck öppnar App Store.']), r.x, r.y, r.w, { color: PAL.sage2 }) * LINE + 3;
  const rowH = 38, off = scroll(c, 'more', r.x, y0, r.w, r.y + r.h - y0, list.length * rowH);
  list.forEach((g, i) => {
    const yy = y0 + i * rowH - off;
    if (yy < y0 - rowH || yy > r.y + r.h) return;
    panel(c, r.x, yy, r.w - 4, rowH - 3, 'paper');
    const im = moreIcon(g);
    rect(c, r.x + 3, yy + 2, 30, 30, PAL.ink);
    if (im) { c.save(); c.imageSmoothingEnabled = true; c.drawImage(im, r.x + 4, yy + 3, 28, 28); c.restore(); }
    para(c, g.namn, r.x + 38, yy + 6, r.w - 64, { color: PAL.ink });
    icon(c, 'play', r.x + r.w - 24, yy + 9, PAL.ink, PAL.brass);
    hit(r.x, yy, r.w - 4, rowH - 3, () => { G.st8('fler_spel_tryck'); openUrl(g.url || `https://apps.apple.com/app/id${g.id}`); });
  });
  endScroll(c);
};

// spelets egen ruta före Apples fråga om notiser (efter första klarade natten)
M.notis = (c) => {
  const r = modal(c, 214, 170, L(['The bell will ring', 'Klockan kommer att ringa']), null, 'paper');
  icon(c, 'bell', r.x + r.w / 2 - 8, r.y, PAL.ink, PAL.brass);
  para(c, L(['You survived your first night. Shall I ring when the next guest is waiting?', 'Du klarade din första natt. Ska jag ringa när nästa gäst väntar?']), r.x, r.y + 20, r.w, { color: PAL.ink, align: 'c' });
  para(c, L(['At most one reminder a day. You can turn it off in the settings.', 'Högst en påminnelse om dagen. Du kan stänga av det i inställningarna.']), r.x, r.y + 64, r.w, { color: PAL.moss, align: 'c' });
  button(c, r.x, r.y + r.h - 50, r.w, 24, L(['Yes, ring the bell', 'Ja, ring på klockan']), () => { G.close(); askOnce(); }, { kind: 'brass', icon: 'bell' });
  button(c, r.x + 30, r.y + r.h - 22, r.w - 60, 20, L(['Not now', 'Inte nu']), () => { declineAsk(); G.close(); }, { kind: 'paper' });
};
// ---------- 1.1: Sjöflygeln, registret, hittegodset, dekoren, uppdragen, händelsen, nyheterna ----------
M.lakeopen = (c, d) => {
  const r = modal(c, 222, 158, L(['The Lake Wing', 'Sjöflygeln']), G.close, 'paper');
  c.drawImage(issjo(r.w, 40), r.x, r.y);
  for (let i = 0; i < 18; i++) rect(c, r.x + ((i * 37 + Math.floor(G.t * 5) * 3) % r.w), r.y + ((i * 13 + G.t * 9) % 28), 1, 1, PAL.white);
  newTag(c, r.x + 4, r.y + 4);
  let y = r.y + 46;
  y += para(c, L(['A new wing has opened by the frozen lake: 8 nights, 6 new rules and stranger guests.', 'En ny flygel har öppnat vid den frusna sjön: 8 nätter, 6 nya regler och konstigare gäster.']), r.x, y, r.w, { color: PAL.ink }) * LINE + 4;
  para(c, d.locked ? L(['It opens after night 7.', 'Den öppnar efter natt 7.']) : L(['The first night is free.', 'Första natten är gratis.']), r.x, y, r.w, { color: PAL.red });
  button(c, r.x, r.y + r.h - 26, r.w, 24, d.locked ? L(['OK', 'OK']) : L(['Go to the Lake Wing', 'Gå till Sjöflygeln']), () => { if (!d.locked) G.sedan = null; G.close(); if (!d.locked) playLake(); }, { kind: 'brass', icon: d.locked ? 'check' : 'moon' });
};
M.whatsnew = (c) => {
  const r = modal(c, 226, 46 + WHATS_NEW.lines.reduce((a, ln) => a + wrap(L(ln), Math.min(226, V.cw - 8) - 24).length * LINE + 5, 0), L(WHATS_NEW.title), null, 'paper');
  let y = r.y + 2;
  for (const ln of WHATS_NEW.lines) { text(c, '•', r.x + 2, y, { color: PAL.red }); y += para(c, L(ln), r.x + 10, y, r.w - 10, { color: PAL.ink }) * LINE + 5; }
  button(c, r.x, r.y + r.h - 26, r.w, 24, L(['Lovely', 'Härligt']), () => G.close(), { kind: 'brass' });
};
M.missions = (c) => {
  if (!S.seen.missions) { S.seen.missions = 1; persist(); }
  const m = missions(), r = modal(c, 226, 40 + m.list.length * 40 + 14, L(['Today\'s tasks', 'Dagens uppdrag']), G.close, 'metal');
  let y = r.y;
  m.list.forEach((x, i) => {
    const done = x.got >= x.n;
    panel(c, r.x, y, r.w, 36, x.claimed ? 'metal' : 'paper');
    para(c, L(MISSIONS[x.k].t, x.n), r.x + 6, y + 4, r.w - 70, { color: x.claimed ? PAL.sage : PAL.ink });
    rect(c, r.x + 6, y + 27, r.w - 76, 4, PAL.d3); rect(c, r.x + 6, y + 27, Math.round((r.w - 76) * x.got / x.n), 4, done ? PAL.crt1 : PAL.brass);
    button(c, r.x + r.w - 62, y + 7, 56, 22, x.claimed ? '✓' : done ? `+${MISSION_PAY}` : `${x.got}/${x.n}`, () => { const p = claimMission(i); if (p) { play('mynt'); G.st8('uppdrag_hamtat'); say1(L(['+{0} wages', '+{0} lön'], p), 'good'); } }, { kind: x.claimed ? 'dark' : done ? 'brass' : 'dark', disabled: !done || x.claimed, icon: done && !x.claimed ? 'key' : null });
    y += 40;
  });
  para(c, m.bonus ? L(['All three done today. New tasks tomorrow.', 'Alla tre klara i dag. Nya uppdrag i morgon.']) : L(['All three: +{0} extra. New tasks every day.', 'Alla tre: +{0} extra. Nya uppdrag varje dag.'], MISSION_BONUS), r.x, y + 2, r.w, { color: PAL.sage2 });
};
M.regentry = (c, d) => {
  const k = d.k, has = !!S.reg[k], g = regGuest(k);
  const r = modal(c, 214, 190, has ? L(REGISTER[k]) : '???', G.close, 'paper');
  portratt(c, g, r.x + r.w / 2 - 41, r.y, 82, 82, !has, { glow: k === 'glow' });
  let y = r.y + 88;
  if (has) { y += para(c, L(['Broke the rule: {0}', 'Bröt mot regeln: {0}'], L(RULES[k].short)), r.x, y, r.w, { color: PAL.red, align: 'c' }) * LINE + 3; para(c, L(['Unmasked {0} times.', 'Avslöjad {0} gånger.'], S.reg[k]), r.x, y, r.w, { color: PAL.moss, align: 'c' }); }
  else para(c, L(['Not unmasked yet. Say No Vacancy to one that breaks: {0}', 'Inte avslöjad än. Säg Fullt till en som bryter mot: {0}'], L(RULES[k].short)), r.x, y, r.w, { color: PAL.moss, align: 'c' });
};
M.lostitem = (c, d) => {
  const it = LOST[d.k], doc = ARCHIVE[d.k], r = modal(c, 200, 150 + (doc ? 26 : 0), L(it.name), G.close, 'paper');
  glow(c, r.x + r.w / 2, r.y + 22, 24, PAL.brass, 1.2);
  blit(c, sak(d.k), r.x + r.w / 2 - 21, r.y + 1);
  para(c, L(it.what), r.x, r.y + 50, r.w, { color: PAL.ink, align: 'c' });
  if (d.complete) para(c, L(['Lost & Found complete! The Lake bell and +{0} wages are yours.', 'Hittegodset är komplett! Sjöklockan och +{0} i lön är dina.'], LOST_REWARD), r.x, r.y + 72, r.w, { color: PAL.red, align: 'c' });
  else text(c, L(['Lost & Found: {0}/{1}', 'Hittegods: {0}/{1}'], lostCount(), LOST_ORDER.length), r.x + r.w / 2, r.y + 78, { align: 'c', color: PAL.moss });
  if (doc) button(c, r.x + 10, r.y + r.h - 50, r.w - 20, 22, doc.kind === 'clip' ? L(['Read the clipping', 'Läs urklippet']) : L(['Read the letter', 'Läs brevet']), () => { G.modal = 'archdoc'; G.mdata = { k: d.k }; play('oppna'); }, { kind: 'paper', icon: 'book', dot: !S.arch?.[d.k] });
  button(c, r.x + 30, r.y + r.h - 24, r.w - 60, 22, L(['Keep it', 'Behåll den']), G.close, { kind: 'brass' });
};
// s7: brevet eller urklippet som hör till saken (tidningen får en rubrikrad, brevet är handskrivet papper)
const archRead = () => ARCHIVE_ORDER.filter((k) => S.arch?.[k]).length;
M.archdoc = (c, d) => {
  const doc = ARCHIVE[d.k], clip = doc.kind === 'clip', iw = Math.min(214, V.cw - 8) - 14;
  if (!S.arch?.[d.k]) { (S.arch ||= {})[d.k] = 1; persist(); G.st8('arkiv_' + d.k); if (archRead() === ARCHIVE_ORDER.length) G.st8('arkiv_alla'); }
  const th = wrap(L(doc.text), iw).length * LINE;
  const r = modal(c, 214, 66 + (clip ? 16 : 0) + th, L(doc.date), G.close, 'paper');
  let y = r.y + 2;
  if (clip) { rect(c, r.x, y, r.w, 12, PAL.ink); text(c, 'HOLLOWMERE GAZETTE', r.x + r.w / 2, y + 2, { align: 'c', color: PAL.pale }); y += 16; }
  y += para(c, L(doc.text), r.x, y, r.w, { color: clip ? PAL.ink : '#3a2c6a' }) * LINE + 6;
  text(c, L(['{0} of {1} in the archive', '{0} av {1} i arkivet'], ARCHIVE_ORDER.indexOf(d.k) + 1, ARCHIVE_ORDER.length), r.x + r.w / 2, y, { align: 'c', color: PAL.moss });
  button(c, r.x + 30, r.y + r.h - 24, r.w - 60, 22, L(['Close', 'Stäng']), G.close, { kind: 'brass' });
};
M.decor = (c) => {
  const r = modal(c, 232, 40 + DECOR_ORDER.length * 30, L(['Desk decor', 'Dekor vid disken']), G.close, 'metal');
  icon(c, 'key', r.x, r.y - 2, PAL.brass, PAL.brass2); text(c, L(['Wages saved: {0}', 'Sparad lön: {0}'], S.pay), r.x + 18, r.y + 2, { color: PAL.brass0 });
  let y = r.y + 16;
  for (const k of DECOR_ORDER) {
    const dd = DECOR[k], own = hasDecor(k), on = S.decor[dd.kind] === k || (!DECOR[S.decor[dd.kind]] && dd.cost === 0 && S.decor[dd.kind] == null);
    panel(c, r.x, y, r.w, 27, on ? 'brass' : 'paper');
    if (dd.kind === 'bell') blit(c, klocka(dd.c), r.x + 2, y + 6);
    else { rect(c, r.x + 3, y + 4, 18, 19, '#241c14'); c.drawImage(vagg(V.cw, 172, dd.c, false), Math.floor(V.cw / 2) % 16 + 32, 34, 16, 17, r.x + 4, y + 5, 16, 17); }
    text(c, L(dd.name), r.x + 24, y + 10, { color: PAL.ink });
    const lab = on ? L(['In use', 'Används']) : own ? L(['Use', 'Använd']) : dd.prize ? L(['Prize', 'Pris']) : dd.iap ? productName(dd.iap).split(' ')[0] : String(dd.cost);
    button(c, r.x + r.w - 66, y + 3, 62, 22, lab, () => {
      if (on) return;
      if (own) { useDecor(k); play('lampa'); return; }
      if (dd.prize) { say1(L(['Find all 12 things in Lost & Found.', 'Hitta alla 12 saker i hittegodset.'])); return; }
      if (dd.iap) { G.modal = 'shop'; G.mdata = { mark: dd.iap, from: 'dekor' }; return; }
      if (buyDecor(k)) { play('mynt'); G.st8('dekor'); say1(L(['Bought: {0}', 'Köpt: {0}'], L(dd.name)), 'good'); } else window.balans8?.valutaSlut(), say1(L(['Not enough wages yet.', 'Inte tillräckligt med lön än.']));
    }, { kind: on ? 'dark' : own ? 'crt' : dd.cost && S.pay >= dd.cost ? 'brass' : 'dark', disabled: on, icon: !own && dd.cost ? 'key' : null });
    y += 30;
  }
};
// s6: stormnatten
M.storm = (c) => {
  const iw = Math.min(222, V.cw - 8) - 14, th = wrap(L(STORM.text), iw).length * LINE;
  const r = modal(c, 222, 40 + th + 14 + 30 + 4, L(STORM.name), G.close, 'crt');
  let y = r.y + 2;
  y += para(c, L(STORM.text), r.x, y, r.w, { color: PAL.crt0 }) * LINE + 4;
  text(c, `${STORM.from} – ${STORM.to}`, r.x + r.w / 2, y, { align: 'c', color: PAL.crt1 });
  const on = stormOn();
  button(c, r.x, r.y + r.h - 26, r.w, 24, on ? L(['Take the storm night', 'Ta stormnatten']) : L(['The storm comes on {0}', 'Stormen kommer den {0}'], STORM.from.slice(5).replace('-', '/')), () => { if (!on) return; G.close(); playStorm(); }, { kind: on ? 'brass' : 'dark', icon: on ? 'lamp' : 'lock', disabled: !on });
};
M.event = (c) => {
  const r = modal(c, 222, 140, L(EVENT.name), G.close, 'paper');
  c.drawImage(issjo(r.w, 30), r.x, r.y);
  for (let i = 0; i < 14; i++) rect(c, r.x + ((i * 41 + Math.floor(G.t * 4) * 3) % r.w), r.y + ((i * 11 + G.t * 8) % 20), 1, 1, PAL.white);
  let y = r.y + 36;
  y += para(c, L(EVENT.text), r.x, y, r.w, { color: PAL.ink }) * LINE + 4;
  text(c, L(['{0} – {1}', '{0} – {1}'], EVENT.from, EVENT.to), r.x + r.w / 2, y, { align: 'c', color: PAL.moss });
  const hw = Math.floor(r.w / 2) - 2;
  button(c, r.x, r.y + r.h - 26, hw, 24, eventGiftReady() ? L(['Gift +40', 'Gåva +40']) : L(['Gift ✓', 'Gåva ✓']), () => { const p = takeEventGift(); if (p) { play('gava'); say1(L(['+{0} wages', '+{0} lön'], p), 'good'); } }, { kind: eventGiftReady() ? 'red' : 'dark', disabled: !eventGiftReady(), icon: 'gift' });
  button(c, r.x + hw + 4, r.y + r.h - 26, hw, 24, L(['Lake Wing', 'Sjöflygeln']), () => { G.close(); playLake(); }, { kind: 'brass', icon: 'moon' });
};
export { N, radio, RULE_NIGHT, textW, wrap, rain, sprite, GW };
