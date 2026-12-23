// Kollar att korta texter får plats på alla 15 språk: verktygsetiketter, lobbyns mål-panel, telefonlappen och knackrubriken.
// node tools/plats-prov.mjs
import path from 'path'; import { fileURLToPath } from 'url'; import { createRequire } from 'module';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { chromium } = createRequire(ROOT + '/')('playwright');
const { startServer } = await import('file:///' + ROOT.replace(/\\/g, '/') + '/tools/serve.mjs');
const PORT = 9950 + Math.floor(Math.random() * 40); const srv = await startServer(PORT);
const br = await chromium.launch(); const pg = await br.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 });
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await pg.goto(`http://127.0.0.1:${PORT}/?lang=en&notch=1`); await pg.waitForFunction(() => window.__hm?.ready, null, { timeout: 30000 });
const res = await pg.evaluate(async () => {
  const i = await import('/js/i18n.js'), f = await import('/js/font.js'), V = window.__hm.V, ut = [];
  const P = window.__hm.lay(); const cw = V.cw;
  for (const [id] of i.LANGS) {
    await i.setLang(id, false);
    const lab = [['TRY', 'PROVA'], ['LAMP', 'LAMPA'], ['WAIT', 'VÄNTA']].map((p) => i.L(p));
    for (const l of lab) if (f.textW(l) > 38) ut.push(`${id} verktyg «${l}» ${f.textW(l)}px > 38`);
    const goal = [i.L(['{0} free nights left · nights 8–20 are in the Full Guestbook', '{0} gratis nätter kvar · natt 8–20 finns i Hela gästboken'], 3), i.L(['Last free night · nights 8–20 are in the Full Guestbook', 'Sista gratis natten · natt 8–20 finns i Hela gästboken'])];
    for (const g of goal) { const n = f.wrap(g, cw - 28).length; if (n > 2) ut.push(`${id} mål ${n} rader: «${g}»`); }
    for (const t of [['Room 6 is calling!', 'Rum 6 ringer!'], ['Tap the phone', 'Tryck på telefonen']]) { const s = i.L(t); if (f.textW(s) > 150) ut.push(`${id} telefonlapp «${s}» ${f.textW(s)}px`); }
    { const s = i.L(['ENDLESS · {0}', 'OÄNDLIGT · {0}'], 99); if (f.textW(s) + 25 > P.cw / 2 - 18) ut.push(`${id} skiftets rubrik «${s}» ${f.textW(s) + 25}px > ${P.cw / 2 - 18}`); }
    for (const t of [['Endless shift · best {0}', 'Oändligt skift · bäst {0}'], ['Endless shift · after night 7', 'Oändligt skift · efter natt 7']]) { const s = i.L(t, 99); if (f.textW(s) > cw - 60) ut.push(`${id} gästboksknapp «${s}» ${f.textW(s)}px`); }
    for (const t of [['guests right before the third mistake', 'rätt gäster före tredje felet']]) { const s = i.L(t); if (f.textW(s) > 200) ut.push(`${id} skiftets ruta «${s}» ${f.textW(s)}px`); }
    // s5: rummen
    for (const [t, a, max] of [[['{0} of {1} rooms · rent {2} after every night', '{0} av {1} rum · hyra {2} efter varje natt'], [8, 8, 24], 210], [['Rent from {0} renovated rooms: +{1}', 'Hyra från {0} rustade rum: +{1}'], [8, 24], 210],
      [['/ {0} · room {1}', '/ {0} · rum {1}'], [300, 6], 110], [['Renovate room {0} · {1}', 'Rusta rum {0} · {1}'], [6, 300], cw - 46], [['+{0} rent after every night', '+{0} i hyra efter varje natt'], [3], cw - 46],
      [['Renovate the rooms · {0}/{1}', 'Rusta rummen · {0}/{1}'], [8, 8], 190], [['The rooms · all done', 'Rummen · alla klara'], [], 190]]) { const s = i.L(t, ...a); if (f.textW(s) > max) ut.push(`${id} rummen «${s}» ${f.textW(s)}px > ${max}`); }
    // balansen: färgen torkar (rummens ruta) och bonusen (gåvans ruta har fyra rader ovanför knappen)
    { const s = i.L(['The paint is drying. The next room can be started on {0}.', 'Färgen torkar. Nästa rum kan rustas {0}.'], '12/28'), n = f.wrap(s, Math.min(232, cw - 8) - 26).length; if (n > 3) ut.push(`${id} färgen torkar ${n} rader: «${s}»`); }
    for (const [t, a] of [[['Daily guests met: {0}. +{1}% wages on gifts, and the bonus never goes away.', 'Dagens gäster du mött: {0}. +{1} % lön på gåvorna, och bonusen försvinner aldrig.'], [120, 100]], [['Meet the daily guest for a bonus on the gifts. A missed day takes nothing.', 'Möt dagens gäst för en bonus på gåvorna. En missad dag tar ingenting.'], []]]) { const s = i.L(t, ...a), n = f.wrap(s, Math.min(230, cw - 8) - 14).length; if (n > 4) ut.push(`${id} bonusen ${n} rader: «${s}»`); }
    // s2: kamerans rubrik får högst två rader (dörrarna börjar 28 punkter ned)
    { const whats = [['A door stood ajar', 'En dörr stod på glänt'], ['Feet under a door', 'Fötter under en dörr'], ['Wet footprints', 'Blöta fotspår'], ['A light came on', 'En lampa tändes'], ['A light went out', 'En lampa slocknade'], ['A sign appeared', 'En skylt dök upp'], ['A sign was gone', 'En skylt försvann'], ['A tray appeared', 'En bricka dök upp'], ['A tray was gone', 'En bricka försvann']].map((p) => i.L(p));
      const heads = [i.L(['CAM 1 · THE HALLWAY', 'KAM 1 · KORRIDOREN']), i.L(['Remember the doors. Something will change.', 'Minns dörrarna. Något kommer att ändras.']), i.L(['REMEMBER THE DOORS', 'MINNS DÖRRARNA']), i.L(['SOMETHING CHANGED – TAP THE DOOR', 'NÅGOT ÄNDRADES – TRYCK PÅ DÖRREN']),
        ...whats.map((wt) => i.L(['You saw it: {0}. +5 wages', 'Du såg det: {0}. +5 i lön'], wt)), ...whats.map((wt) => i.L(['Missed: {0}. A light goes out.', 'Missat: {0}. Ett ljus slocknar.'], wt))];
      for (const hd of heads) { const n = f.wrap(hd, cw - 8 - 16).length; if (n > 2) ut.push(`${id} kamerarubrik ${n} rader: «${hd}»`); } }
    // s3: svaren till rum 6 och det sjätte valet vid 06:00
    for (const [t, a, max] of [[["I'm here. I'm listening.", 'Jag är här. Jag lyssnar.'], [], 196], [['What happened here in 1961?', 'Vad hände här 1961?'], [], 196], [['This line is for guests.', 'Den här linjen är för gäster.'], [], 196],
      [['Answer the phone one last time', 'Svara i telefonen en sista gång'], [], 186], [['Be kind to room 6 on {0} nights', 'Var snäll mot rum 6 under {0} nätter'], [6], 212], [['Answer room 6', 'Svara rum 6'], [], 190], [['The Last Call', 'Sista samtalet'], [], 190]]) { const s = i.L(t, ...a); if (f.textW(s) > max) ut.push(`${id} rum 6 «${s}» ${f.textW(s)}px > ${max}`); }
    // s7: arkivets brev och urklipp (rubriken ≤ rutans bredd − 30, texten ryms i rutan på en iPhone mini)
    { const D = await import('/js/data.js'), iw = Math.min(214, cw - 8) - 14, maxH = V.H - V.top - V.bot - 26;
      for (const k of D.ARCHIVE_ORDER) { const d = D.ARCHIVE[k], t = i.L(d.date); if (f.textW(t) + 18 > Math.min(214, cw - 8) - 30) ut.push(`${id} arkivrubrik «${t}» ${f.textW(t) + 18}px`);
        const h = 66 + (d.kind === 'clip' ? 16 : 0) + f.wrap(i.L(d.text), iw).length * f.LINE; if (h > Math.min(maxH, 300)) ut.push(`${id} arkivtext ${k} ${h}px hög`); }
      for (const [t, a, max] of [[['Read the clipping', 'Läs urklippet'], [], 166 - 17 - 10], [['Read the letter', 'Läs brevet'], [], 166 - 17 - 10], [['{0} of {1} in the archive', '{0} av {1} i arkivet'], [12, 12], 196],
        [['Letters and clippings read: {0}/{1}', 'Lästa brev och urklipp: {0}/{1}'], [12, 12], cw - 24]]) { const s = i.L(t, ...a); if (f.textW(s) > max) ut.push(`${id} arkivet «${s}» ${f.textW(s)}px > ${max}`); } }
    // s4: gäster mellan vänner (vänrutan är 230 bred: raden har 173 punkter före klockan)
    { const fw = Math.min(230, cw - 8) - 14;
      for (const [t, a, max] of [[["FRIEND'S GUEST", 'VÄNS GÄST'], [], P.cw / 2 - 30], [['A guest from {0} is waiting', 'En gäst från {0} väntar'], ['Foggy Owl'], fw - 27], [['Tap a friend to send them a guest.', 'Tryck på en vän för att skicka en gäst.'], [], fw],
        [['Your guest got a key!', 'Din gäst fick en nyckel!'], [], fw - 43], [['Your guest got a room', 'Din gäst fick ett rum'], [], fw - 43], [['Saw through your guest', 'Såg igenom din gäst'], [], fw - 43], [['Turned your guest away', 'Visade bort din gäst'], [], fw - 43], [['Your guest is on the way', 'Din gäst är på väg'], [], fw - 43],
        [['New look', 'Nytt utseende'], [], fw - 50], [['Which rule does the guest break?', 'Vilken regel bryter gästen?'], [], fw], [['Send the guest', 'Skicka gästen'], [], fw - 27], [['Send one back', 'Skicka en tillbaka'], [], 208 - 27],
        [['Send a guest', 'Skicka en gäst'], [], fw - 30], [["Friend's guest", 'Väns gäst'], [], 222 - 14 - 30]]) { const s = i.L(t, ...a); if (f.textW(s) > max) ut.push(`${id} vängäst «${s}» ${f.textW(s)}px > ${max}`); }
      for (const t of [['Nothing – a real human', 'Inget – en riktig människa'], ...['booking', 'fingers', 'photo', 'drip', 'shadow', 'room6', 'expiry', 'blink'].map((k) => null)]) { if (!t) continue; const n = f.wrap(i.L(t), fw - 42).length; if (n > 2) ut.push(`${id} regelrutan ${n} rader`); }
      const D = await import('/js/data.js'); for (const k of D.rulesFor(7)) { const n = f.wrap(i.L(D.RULES[k].short), fw - 42).length; if (n > 2) ut.push(`${id} regelrutan ${k} ${n} rader`); } }
    { const s = i.L(['The Last Call', 'Sista samtalet']); const n = f.wrap(s, Math.floor((cw - 16) / 3) - 8).length; if (n > 2) ut.push(`${id} arkivrutan ${n} rader: «${s}»`); }
    // s6: stormnatten
    for (const [t, a, max] of [[['STORM NIGHT', 'STORMNATTEN'], [], P.cw / 2 - 30], [['Double wages again tomorrow', 'Dubbel lön igen i morgon'], [], cw - 50], [['Storm Night: double wages +{0}', 'Stormnatten: dubbel lön +{0}'], [60], 210], [['Take the storm night', 'Ta stormnatten'], [], 180], [['The storm comes on {0}', 'Stormen kommer den {0}'], ['02/06'], 180]]) { const s = i.L(t, ...a); if (f.textW(s) > max) ut.push(`${id} storm «${s}» ${f.textW(s)}px > ${max}`); }
    { const s = i.L(['Storm Night', 'Stormnatten']) + ' · ' + i.L(['until {0}', 'till {0}'], '02/20'); if (f.wrap(s, cw - 44).length > 1) ut.push(`${id} stormbanner två rader: «${s}»`); }
    for (const t of [['Listen! Someone is knocking …', 'Lyssna! Det knackar …'], ['ONCE MORE – WATCH THE DOORS', 'EN GÅNG TILL – TITTA PÅ DÖRRARNA']]) { const s = i.L(t); if (f.textW(s) > cw - 16) ut.push(`${id} knackrubrik «${s}» ${f.textW(s)}px > ${cw - 16}`); }
  }
  return ut;
});
console.log(res.length ? res.join('\n') : 'allt får plats');
await br.close(); srv.close?.(); process.exit(res.length ? 1 : 0);
