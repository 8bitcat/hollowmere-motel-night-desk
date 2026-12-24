// Prov för förslagen från apprapporten 18 dec (u1–p6). Kör spelet i iPhone-mått med riktig telefonhöjd (?notch=1),
// trycker som en spelare och tar bilder i shots/forslag/. Text utanför knappar fångas av __ovf (ui.js, font.js).
//   node tools/forslag-prov.mjs [del ...]      t.ex. node tools/forslag-prov.mjs guide disken    (utan del: alla)
// Exit 1 om något fel hittas.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(ROOT + '/');
const { chromium } = require('playwright');
const { startServer } = await import('file:///' + ROOT.replace(/\\/g, '/') + '/tools/serve.mjs');
const DELAR = process.argv.slice(2), med = (d) => !DELAR.length || DELAR.includes(d);
const W = +(process.env.W || 390), H = +(process.env.H || 844), LANG = process.env.LANG_ID || 'sv';
const OUT = path.join(ROOT, 'shots', 'forslag'); fs.mkdirSync(OUT, { recursive: true });
const PORT = 9800 + Math.floor(Math.random() * 150);
const srv = await startServer(PORT);
const br = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const fel = [], ok = [];
const kolla = (villkor, text) => { (villkor ? ok : fel).push(text); console.log((villkor ? '✓ ' : '✗ ') + text); };

export const LANG_SAVE = { v: 1, night: 9, lake: 22, done: { 1: 1, 2: 1, 3: 1, 4: 1, 5: 1, 6: 1, 7: 1, 8: 1 }, best: { 1: 3, 2: 2, 3: 3, 4: 2, 5: 3, 6: 1, 7: 2, 8: 3 }, pay: 215, calls: 4, endings: {},
  seen: { guide: 1, forstaBeslut: 1, forstaAvslojad: 1, wn: '1.2', lakeOpenShown: 1, missions: 1 }, reg: { booking: 2, fingers: 1, photo: 1, drip: 1, shadow: 1, room6: 1, expiry: 1, blink: 1 },
  lost: { watch: 1, float: 1 }, days: ['2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17'], gear: { radio: 1 }, gift: { i: 3, last: '2026-12-17' } };

async function sida(save, q = '', kop = null) {
  const ctx = await br.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  const pg = await ctx.newPage();
  pg.on('pageerror', (e) => fel.push('PAGEERROR ' + e.message));
  pg.on('console', (m) => { if (m.type() === 'error' && !/404|Failed to load/.test(m.text())) fel.push('konsol: ' + m.text()); });
  await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
  await pg.route('**/appar.8bitcat.io/**', (r) => r.fulfill({ status: 404, body: '' }));
  await pg.route('**/hollowmere.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"kod":"482915","vanner":[]}' }));
  await pg.addInitScript(([s, k]) => { window.__prov = 1; globalThis.__ovf = new Set(); window.__st8 = []; if (!sessionStorage.getItem('satt')) { if (s) localStorage.setItem('hollowmere.save', JSON.stringify(s)); if (k) localStorage.setItem('hollowmere.kop', JSON.stringify(k)); sessionStorage.setItem('satt', '1'); } }, [save, kop]);
  await pg.goto(`http://127.0.0.1:${PORT}/?lang=${LANG}&notch=1${q}`);
  await pg.waitForFunction(() => window.__hm?.ready, null, { timeout: 30000 });
  await pg.evaluate(() => { const G = window.__hm.G, o = G.st8; G.st8 = (h) => { window.__st8.push(h); o(h); }; });
  return pg;
}
const ev = (pg, f, a) => pg.evaluate(f, a);
const vent = (pg, ms = 200) => pg.waitForTimeout(ms);
async function tap(pg, lx, ly) {
  const p = await ev(pg, ([x, y]) => { const v = window.__hm.V, r = document.getElementById('game').getBoundingClientRect(); return [r.left + x * r.width / v.W, r.top + y * r.height / v.H]; }, [lx, ly]);
  await pg.mouse.click(p[0], p[1]); await vent(pg, 180);
}
const hits = (pg) => ev(pg, () => window.__hm.hits || []);
const mitt = (h) => [h.x + h.w / 2, h.y + h.h / 2];
const pt = async (pg, h) => { const k = await ev(pg, () => window.__hm.V.S / devicePixelRatio); return { w: +(h.w * k).toFixed(1), h: +(h.h * k).toFixed(1), y: +(h.y * k).toFixed(1) }; };
async function bild(pg, namn) { await vent(pg, 250); await pg.screenshot({ path: path.join(OUT, namn + '.png') }); }
const ovf = (pg) => ev(pg, () => [...(globalThis.__ovf || [])]);
const fas = (pg) => ev(pg, () => window.__hm.N?.phase || null);
const N = (pg, f) => ev(pg, f);

// ---------- u1: guiden där spelaren gör ----------
if (med('guide')) {
  const pg = await sida(null, '&dag=2026-12-18');
  // m1: två rader om Edwin innan första gästen; natten väntar tills de är lästa
  await vent(pg, 1500);
  kolla(await fas(pg) === 'start', 'inledningen: första gästen väntar tills raderna är lästa');
  await bild(pg, 'inledning');
  await tap(pg, 120, 300); await tap(pg, 120, 300);
  await pg.waitForFunction(() => window.__hm.N?.phase === 'desk', null, { timeout: 15000 });
  await vent(pg, 300);
  // steg 1: förklaring med Nästa; ett tryck på scenen går inte vidare
  await bild(pg, 'guide-1');
  await tap(pg, 120, 120);
  kolla(await N(pg, () => window.__hm.N.guide) === 0, 'guide: ett tryck på scenen i steg 1 går inte vidare');
  let h = await hits(pg);
  const nasta = h[h.length - 1];
  const nastaPt = await pt(pg, nasta);
  kolla(nastaPt.h >= 43, `guide: Nästa är ${nastaPt.h} pt hög`);
  await tap(pg, ...mitt(nasta));
  kolla(await N(pg, () => window.__hm.N.guide) === 1, 'guide: Nästa går till steg 2');
  // steg 2–4: ett tryck bredvid gör ingenting, ett tryck på det utpekade går vidare
  for (const [steg, vad, koll] of [[2, 'BOKNING', () => window.__hm.N.doc === 'book'], [3, 'REGLER', () => window.__hm.N.doc === 'rules'], [4, 'lampan', () => window.__hm.N.lampOn]]) {
    await bild(pg, `guide-${steg}`);
    await tap(pg, 20, 120);
    kolla(await N(pg, () => window.__hm.N.guide) === steg - 1, `guide steg ${steg}: ett tryck bredvid går inte vidare`);
    h = await hits(pg);
    const skipPt = await pt(pg, h[1]);
    if (steg === 2) kolla(skipPt.h >= 43, `guide: Hoppa över är ${skipPt.h} pt hög`);
    await tap(pg, ...mitt(h[0]));
    kolla(await N(pg, koll), `guide steg ${steg}: trycket på ${vad} gjorde det`);
    if (steg === 3) { kolla(await ev(pg, () => window.__hm.G.modal) === 'rulecard', 'guide: regelkortet visas vid REGLER'); await bild(pg, 'guide-3-regelkort'); await ev(pg, () => window.__hm.G.close()); await vent(pg, 200); }
    kolla(await N(pg, () => window.__hm.N.guide) === steg, `guide: gick till steg ${steg + 1}`);
  }
  await bild(pg, 'guide-5');
  h = await hits(pg);
  await tap(pg, h[0].x + h[0].w * 0.75, h[0].y + h[0].h / 2);   // GE NYCKEL (första gästen är alltid människa)
  kolla(await N(pg, () => window.__hm.N.guide) === null, 'guide: klar efter första beslutet');
  kolla(await N(pg, () => window.__hm.N.results.length === 1 && window.__hm.N.results[0].give), 'guide: beslutet blev Ge nyckel');
  kolla((await ev(pg, () => window.__st8)).includes('intro_klar'), 'guide: intro_klar mäts');
  kolla(!(await ovf(pg)).length, 'guide: ingen text utanför ' + (await ovf(pg)).join(' | '));
  await bild(pg, 'guide-klar');
  await pg.context().close();
}

// ---------- u2: disken ----------
if (med('disken')) {
  const pg = await sida(LANG_SAVE, '&dag=2026-12-18', { own: { toolbox: 1, guestbook: 1 } });
  await ev(pg, () => window.__hm.playNight(9));
  await vent(pg, 300); await ev(pg, () => { const G = window.__hm.G; G.queue.length = 0; if (G.modal) G.close(); });
  await pg.waitForFunction(() => window.__hm.N?.phase === 'desk', null, { timeout: 15000 });
  await vent(pg, 300);
  const L = await ev(pg, () => window.__hm.lay());
  const h = await hits(pg), k = await ev(pg, () => window.__hm.V.S / devicePixelRatio);
  const flik = h.filter((x) => Math.abs(x.y - L.docY) < 1);
  kolla(flik.length >= 3 && flik.every((x) => x.h * k >= 43), `disken: flikarna ${flik.map((x) => (x.h * k).toFixed(0)).join('/')} pt höga`);
  const paus = h.find((x) => x.y < L.sy && x.x > L.cx + L.cw - 40);
  kolla(paus && paus.h * k >= 44, `disken: paus ${paus && (paus.h * k).toFixed(0)} pt`);
  kolla(!(await ovf(pg)).length, 'disken: ingen text utanför ' + (await ovf(pg)).join(' | '));
  await bild(pg, 'disken');
  await pg.context().close();
}

const stang = (pg) => ev(pg, () => { const G = window.__hm.G; G.queue.length = 0; if (G.modal) G.close(); });
const visa = async (pg, m, d) => { await stang(pg); await ev(pg, ([m, d]) => window.__hm.G.show(m, d), [m, d]); await vent(pg, 250); };
const kPt = (pg) => ev(pg, () => window.__hm.V.S / devicePixelRatio);

// ---------- u3: lobbyn ----------
if (med('lobbyn')) {
  const pg = await sida(LANG_SAVE, '&dag=2026-12-18');
  await stang(pg); await vent(pg, 300);
  const k = await kPt(pg), h = await hits(pg), V = await ev(pg, () => window.__hm.V);
  const fler = h[h.length - 1];
  kolla(fler.h * k >= 33, `lobbyn: Fler spel ${(fler.h * k).toFixed(0)} pt hög`);
  const kort = h.filter((x) => x.h === 26 && x.w > 150 && x.y > V.H * 0.75);
  kolla(W < 420 || kort.length >= 1, `lobbyn (${W}): ${kort.length} kort i den tomma ytan`);
  kolla(!(await ovf(pg)).length, 'lobbyn: ingen text utanför ' + (await ovf(pg)).join(' | '));
  await bild(pg, `lobbyn-${W}`);
  await pg.context().close();
}

// ---------- u4: butiken ----------
if (med('butik')) {
  const pg = await sida(LANG_SAVE, '&dag=2026-12-18');
  await visa(pg, 'shop', {});
  const k = await kPt(pg), h = await hits(pg), V = await ev(pg, () => window.__hm.V);
  const kop = h.filter((x) => x.w === 80);
  kolla(kop.length >= 3 && kop.every((x) => x.h * k >= 33), `butik: köpknapparna ${kop.map((x) => (x.h * k).toFixed(0)).join('/')} pt`);
  const kryss = h.find((x) => x.w === 28 && x.h === 28);
  kolla(kryss && kryss.y >= V.top, `butik: ✕ börjar på ${kryss && (kryss.y * k).toFixed(0)} pt, statusraden slutar på ${(V.top * k).toFixed(0)} pt`);
  kolla(!(await ovf(pg)).length, 'butik: ingen text utanför ' + (await ovf(pg)).join(' | '));
  await bild(pg, 'butik');
  await pg.context().close();
}

// ---------- u5: lappen efter beslutet ----------
if (med('lappen')) {
  const pg = await sida(LANG_SAVE, '&dag=2026-12-18', { own: { guestbook: 1 } });
  await ev(pg, () => window.__hm.playNight(9)); await vent(pg, 300); await stang(pg);
  await pg.waitForFunction(() => window.__hm.N?.phase === 'desk', null, { timeout: 15000 });
  const namn = await ev(pg, () => window.__hm.prov.force('fingers'));
  await ev(pg, () => window.__hm.prov.decide(true)); await vent(pg, 500);
  const n = await ev(pg, () => window.__hm.N.note);
  kolla(n && n.kind === 'bad' && n.a.includes(namn) && /fing/i.test(n.b), `lappen: fel nyckel säger namnet och regeln («${n?.a} ${n?.b}»)`);
  await bild(pg, 'lappen-fel');
  await vent(pg, 1000);
  kolla(await fas(pg) !== 'knock', 'lappen: knackningarna väntar tills lappen har visats');
  await pg.waitForFunction(() => ['desk', 'knock'].includes(window.__hm.N?.phase), null, { timeout: 15000 });
  if (await fas(pg) === 'knock') { await pg.waitForFunction(() => window.__hm.N?.phase === 'desk' || window.__hm.N?.knock?.state === 'input', null, { timeout: 20000 }); await ev(pg, () => { const N = window.__hm.N; if (N.knock) { N.knock.state = 'win'; N.knock.t = -99; } }); await pg.waitForFunction(() => window.__hm.N?.phase === 'desk', null, { timeout: 20000 }); }
  await ev(pg, () => window.__hm.prov.force('fingers')); await ev(pg, () => window.__hm.prov.decide(false)); await vent(pg, 500);
  const r = await ev(pg, () => window.__hm.N.note);
  kolla(r && r.kind === 'good', `lappen: rätt Fullt ger grön lapp («${r?.a} ${r?.b}»)`);
  await bild(pg, 'lappen-ratt');
  kolla(!(await ovf(pg)).length, 'lappen: ingen text utanför ' + (await ovf(pg)).join(' | '));
  await pg.context().close();
}

// ---------- u6: knapparna i rutorna ----------
if (med('rutor')) {
  const pg = await sida(LANG_SAVE, '&dag=2026-12-18');
  for (const m of ['gear', 'decor', 'missions', 'friends', 'settings']) {
    await visa(pg, m, {}); await vent(pg, 300);
    const k = await kPt(pg), h = await hits(pg);
    const sma = h.filter((x) => x.w < 120 && x.h * k < 36).map((x) => `${(x.w * k).toFixed(0)}×${(x.h * k).toFixed(0)}`);
    kolla(!sma.length, `rutor ${m}: inga knappar under 36 pt ${sma.join(' ')}`);
    kolla(!(await ovf(pg)).length, `rutor ${m}: ingen text utanför ` + (await ovf(pg)).join(' | '));
    await bild(pg, 'ruta-' + m);
  }
  await pg.context().close();
}

// ---------- m4, m6, m7, a1: under natten ----------
if (med('natten')) {
  const pg = await sida(LANG_SAVE, '&dag=2026-12-18', { own: { guestbook: 1 } });
  await ev(pg, () => window.__hm.playNight(9)); await vent(pg, 300); await stang(pg);
  await pg.waitForFunction(() => window.__hm.N?.phase === 'desk', null, { timeout: 15000 });
  // a1: ge nyckel till en människa; i pausen efteråt ritas ingen gäst
  await ev(pg, () => { window.__hm.prov.force(null); window.__hm.prov.decide(true); });
  await pg.waitForFunction(() => ['pause', 'phone', 'knock'].includes(window.__hm.N?.phase), null, { timeout: 10000 });
  await bild(pg, 'a1-pausen');
  // m4: telefonen
  await ev(pg, () => window.__hm.prov.phase('phone'));
  await vent(pg, 400);
  const h = await hits(pg), k = await kPt(pg);
  const lapp = h.find((x) => x.h === 25);
  kolla(!!lapp, `telefonen: lappen «Rum 6 ringer» går att trycka på (${lapp ? (lapp.w * k).toFixed(0) + '×' + (lapp.h * k).toFixed(0) + ' pt' : 'saknas'})`);
  await bild(pg, 'm4-telefonen');
  await vent(pg, 7000);
  kolla(await fas(pg) === 'phone', 'telefonen: ringer fortfarande efter 7 s (10 s att svara)');
  await tap(pg, ...mitt(lapp));
  kolla(await fas(pg) === 'call', 'telefonen: ett tryck på lappen svarar');
  for (let i = 0; i < 4 && await fas(pg) === 'call' && !(await ev(pg, () => window.__hm.G.modal)); i++) { await tap(pg, 120, 300); await vent(pg, 300); }
  await ev(pg, () => { const G = window.__hm.G; if (G.modal === 'reply') G.close(); window.__hm.prov.phase('desk'); });   // s3: svarsrutan
  // m6: knackningarna
  await ev(pg, () => window.__hm.prov.knock()); await vent(pg, 400);
  const kn = await ev(pg, () => ({ reps: window.__hm.N.knock.reps, vantar: window.__hm.G.t < window.__hm.N.knock.t }));
  kolla(kn.vantar && kn.reps === 2, `knackningarna: «Lyssna!» först och två varv första gången (reps ${kn.reps})`);
  await bild(pg, 'm6-lyssna');
  await ev(pg, () => { const N = window.__hm.N; N.knock.state = 'win'; N.knock.t = -99; });
  await pg.waitForFunction(() => window.__hm.N?.phase !== 'knock', null, { timeout: 10000 });
  // m7: sista strecket
  await ev(pg, () => window.__hm.prov.phase('desk'));
  await ev(pg, () => { const N = window.__hm.N; N.coffee = true; N.lamp = 104; N.lampOn = true; });
  await vent(pg, 1200);
  kolla(await ev(pg, () => window.__hm.N.warned), 'lampan: varningen kommer vid sista strecket');
  await bild(pg, 'm7-lampan');
  kolla(!(await ovf(pg)).length, 'natten: ingen text utanför ' + (await ovf(pg)).join(' | '));
  await pg.context().close();
}

// ---------- p1: mätningen av butiken, köpen och avbrutna nätter ----------
if (med('matt')) {
  const pg = await sida(LANG_SAVE, '&dag=2026-12-18&testkop=1', { own: { guestbook: 1 } });
  await ev(pg, () => { const o = window.stats8.h; window.stats8.h = (h) => { window.__st8.push('S:' + h); return o.call(window.stats8, h); }; });
  await stang(pg); await ev(pg, () => { window.__st8.length = 0; });
  await visa(pg, 'shop', { from: 'lobbyn' }); await vent(pg, 300);
  let st = await ev(pg, () => [...window.__st8]);
  kolla(st.filter((h) => h === 'butik_oppnad').length === 1 && st.includes('butik_fran_lobbyn'), `butiken från lobbyn mäts en gång: ${st.join(', ')}`);
  await ev(pg, () => { window.__st8.length = 0; }); await visa(pg, 'shop', { mark: 'toolbox', from: 'morker' }); await vent(pg, 300);
  st = await ev(pg, () => [...window.__st8]);
  kolla(st.includes('butik_fran_morker') && st.includes('erbjudande_visat') && st.includes('erbjudande_toolbox'), `erbjudandet mäts: ${st.join(', ')}`);
  await ev(pg, () => { window.__st8.length = 0; }); await stang(pg);
  await ev(pg, () => { window.__hm.G.show('shop'); }); await vent(pg, 300);
  st = await ev(pg, () => [...window.__st8]);
  kolla(st.filter((h) => h === 'butik_oppnad').length === 1 && st.includes('butik_fran_okand'), `butik utan data mäts en gång: ${st.join(', ')}`);
  await stang(pg); await ev(pg, () => { window.__st8.length = 0; });
  const res = await ev(pg, async () => (await import('/js/shop.js')).buy('lakewing'));
  st = await ev(pg, () => [...window.__st8]);
  kolla(res === 'ok' && st.includes('S:kop') && st.includes('S:kop_lakewing'), `köpet mäts med produkt: ${st.join(', ')}`);
  await ev(pg, () => window.__hm.playNight(9)); await vent(pg, 300); await stang(pg);
  await pg.waitForFunction(() => window.__hm.N?.phase === 'desk', null, { timeout: 15000 });
  await ev(pg, () => { window.__st8.length = 0; }); await visa(pg, 'pause');
  const knapp = (await hits(pg)).filter((h) => h.w > 100).sort((a, b) => b.y - a.y)[0];
  await tap(pg, ...mitt(knapp)); await vent(pg, 300);
  st = await ev(pg, () => [...window.__st8]);
  kolla(st.includes('natt_avbruten') && st.includes('natt_avbruten_9'), `avbruten natt mäts: ${st.join(', ')}`);
  await pg.context().close();
}

// ---------- p2: prova UV-lampan natt 3 · p3: gästboken innan den tar slut ----------
if (med('prova')) {
  const S3 = { ...LANG_SAVE, night: 3, done: { 1: 1, 2: 1 }, best: { 1: 3, 2: 2 }, lake: 0, reg: {}, lost: {} };
  const pg = await sida(S3, '&dag=2026-12-18', null);
  await ev(pg, () => window.__hm.playNight(3)); await vent(pg, 300); await stang(pg);
  await pg.waitForFunction(() => window.__hm.N?.phase === 'desk', null, { timeout: 15000 });
  await vent(pg, 300); await bild(pg, 'p2-prova');
  const uvLab = await ev(pg, () => ({ trial: window.__hm.N.uvTrial, left: window.__hm.N.uvLeft }));
  kolla(uvLab.trial && uvLab.left === 1, `natt 3 ger ett prov av UV-lampan: ${JSON.stringify(uvLab)}`);
  await ev(pg, (r) => window.__hm.prov.force(r), 'fingers'); await vent(pg, 200);
  // tryck på UV-verktyget: den andra av verktygsytorna till höger
  const P = await ev(pg, () => window.__hm.lay());
  const verktyg = (await hits(pg)).filter((h) => h.x > P.cx + P.cw - 45 && h.h >= 20 && h.y >= P.docY - 10).sort((a, b) => a.y - b.y);
  await tap(pg, ...mitt(verktyg[1])); await vent(pg, 300);
  await bild(pg, 'p2-uv-pa');
  const efter = await ev(pg, () => ({ on: window.__hm.N.uvOn, used: window.__hm.N.uvUsed, seen: window.__hm.S.seen.uvProv, st: window.__st8.includes('uv_prova') }));
  kolla(efter.on && efter.used && efter.seen && efter.st, `UV-provet används och mäts: ${JSON.stringify(efter)}`);
  // gryningen: köpet visas
  await ev(pg, () => { const N = window.__hm.N; N.gi = N.guests.length; window.__hm.G.queue.length = 0; window.__hm.G.onDawn(N); });
  await vent(pg, 300);
  const q = await ev(pg, () => [window.__hm.G.modal, ...window.__hm.G.queue.map((x) => x[0] + ':' + (x[1]?.from || ''))]);
  kolla(q.includes('shop:prova'), `gryningen visar verktygslådan efter provet: ${q.join(', ')}`);
  await pg.context().close();
  const S5 = { ...LANG_SAVE, night: 5, done: { 1: 1, 2: 1, 3: 1, 4: 1 }, best: { 1: 3, 2: 2, 3: 3, 4: 2 }, lake: 0 };
  const p5 = await sida(S5, '&dag=2026-12-18', null);
  await stang(p5); await vent(p5, 300); await bild(p5, 'p3-lobbyn');
  const txt = await ev(p5, () => (window.__hm.hits || []).length);
  kolla(txt > 0, 'lobbyn ritas med natt 5');
  await ev(p5, () => window.__hm.G.go('book')); await vent(p5, 300); await bild(p5, 'p3-gastboken');
  await visa(p5, 'nightinfo', { n: 8 }); await bild(p5, 'p3-natt8');
  const o = await ovf(p5); kolla(!o.length, `ingen text utanför: ${o.join(' | ')}`);
  await p5.context().close();
}

// ---------- a2–a7: animationerna (bilder i shots/forslag/anim-*) ----------
if (med('anim')) {
  const pg = await sida(LANG_SAVE, '&dag=2026-12-18', { own: { guestbook: 1, toolbox: 1 } });
  await ev(pg, () => window.__hm.playNight(9)); await vent(pg, 300); await stang(pg);
  await pg.waitForFunction(() => window.__hm.N?.phase === 'desk', null, { timeout: 15000 });
  const fram = async () => { await ev(pg, () => { const N = window.__hm.N; N.knock = null; N.pending = 0; N.called = true; N.note = null; N.stamp = 0; N.bubble = null; N.gi = 0; N.leave = null; window.__hm.prov.phase('desk'); window.__hm.G.queue.length = 0; if (window.__hm.G.modal) window.__hm.G.close(); }); await vent(pg, 50); };
  const RULES = (await ev(pg, async () => Object.keys((await import('/js/data.js')).RULES)));
  const klipp = async (namn) => { const P = await ev(pg, () => window.__hm.lay()); const k = await kPt(pg); await pg.screenshot({ path: path.join(OUT, namn + '.png'), clip: { x: 0, y: P.sy * k, width: W, height: (P.deskY - P.sy + 40) * k } }); };
  let n = 0;
  for (const r of RULES) {
    await fram(); await ev(pg, (r) => window.__hm.prov.force(r), r); await vent(pg, 100);
    await ev(pg, () => window.__hm.prov.decide(false));
    for (const f of [0.35, 0.75]) { await ev(pg, (f) => { const N = window.__hm.N, G = window.__hm.G; N.t0 = G.t + 9; N.revealHold = f; N.note = null; }, f); await vent(pg, 60); await klipp(`anim-a7-${r}-${Math.round(f * 100)}`); }
    const ph = await fas(pg); if (ph === 'reveal') n++;
    await ev(pg, () => { const N = window.__hm.N; N.revealHold = undefined; N.t0 = window.__hm.G.t - 2; });
    await pg.waitForFunction(() => window.__hm.N?.phase !== 'reveal', null, { timeout: 5000 });
    await vent(pg, 300); const syns = await ev(pg, () => window.__hm.N.phase === 'leave');
    if (syns) await klipp(`anim-a7-${r}-ut`);
  }
  kolla(n === RULES.length, `a7: alla ${RULES.length} regler går till avslöjandet (${n})`);
  // a6: nyckeln och stämpeln
  await fram(); await ev(pg, () => window.__hm.prov.force(null)); await ev(pg, () => window.__hm.prov.decide(true));
  await ev(pg, () => { const N = window.__hm.N; N.leave.t = window.__hm.G.t - 0.1; N.t0 = window.__hm.G.t; }); await pg.screenshot({ path: path.join(OUT, 'anim-a6-nyckel.png') });
  await fram(); await ev(pg, () => window.__hm.prov.force(null)); await ev(pg, () => window.__hm.prov.decide(false));
  await ev(pg, () => { window.__hm.N.stamp = window.__hm.G.t - 0.3; window.__hm.N.note = null; }); await vent(pg, 30); await bild(pg, 'anim-a6-fullt');
  // a2: mörkret
  await fram(); await ev(pg, () => { const N = window.__hm.N; N.lamp = 0.001; N.lampOn = true; });
  await pg.waitForFunction(() => window.__hm.N?.phase === 'dark', null, { timeout: 8000 });
  await ev(pg, () => { window.__hm.N.t0 = window.__hm.G.t - 0.4; }); await vent(pg, 30); await klipp('anim-a2-mitt');
  const bub = await ev(pg, () => window.__hm.N.bubble); kolla(!bub, 'a2: pratbubblan försvinner när ljuset går');
  await pg.context().close();
  // a3 + a5: gryningen
  const p2 = await sida(LANG_SAVE, '&dag=2026-12-18', { own: { guestbook: 1 } });
  await ev(p2, () => window.__hm.playNight(9)); await vent(p2, 300); await stang(p2);
  await p2.waitForFunction(() => window.__hm.N?.phase === 'desk', null, { timeout: 15000 });
  await ev(p2, () => { const N = window.__hm.N; N.results = N.guests.map((g, i) => ({ g, give: !g.rule, ok: i !== 2 })); N.gi = N.guests.length - 1; N.pay = 60; N.knock = null; N.pending = 0; N.called = true; N.leave = { give: true, t: -9 }; window.__hm.prov.phase('leave'); });
  await p2.waitForFunction(() => window.__hm.N?.phase === 'dawn', null, { timeout: 8000 });
  await vent(p2, 700); await bild(p2, 'anim-a3-gryning');
  await p2.waitForFunction(() => window.__hm.G.modal === 'dawn', null, { timeout: 8000 });
  await vent(p2, 500); await bild(p2, 'anim-a5-halvvags');
  await vent(p2, 2500); await bild(p2, 'anim-a5-klar');
  await visa(p2, 'pause'); await ev(p2, () => {}); await vent(p2, 60);
  await p2.context().close();
}

// ---------- s1: oändligt nattskift ----------
if (med('oandlig')) {
  const pg = await sida(LANG_SAVE, '&dag=2026-12-18', { own: { guestbook: 1 } });
  await stang(pg); await vent(pg, 300); await bild(pg, 's1-lobbyn');
  await ev(pg, async () => (await import('/js/screens.js')).playEndless()); await vent(pg, 300); await stang(pg);
  await pg.waitForFunction(() => window.__hm.N?.phase === 'desk', null, { timeout: 15000 });
  const st = await ev(pg, () => ({ e: window.__hm.N.endless, rules: window.__hm.N.rules.length, n: window.__hm.N.guests.length, call: window.__hm.N.call }));
  kolla(st.e && st.rules >= 8 && st.call === -1, `skiftet startar: ${JSON.stringify(st)}`);
  await bild(pg, 's1-disken');
  // en rätt gäst på sista platsen: nästa omgång gäster läggs till
  await ev(pg, () => { const N = window.__hm.N; N.gi = N.guests.length - 1; window.__hm.prov.force(null); window.__hm.prov.decide(true); });
  await pg.waitForFunction(() => window.__hm.N?.phase === 'desk' || window.__hm.N?.phase === 'arrive', null, { timeout: 15000 });
  const n2 = await ev(pg, () => ({ n: window.__hm.N.guests.length, gi: window.__hm.N.gi, b: window.__hm.N.batch }));
  kolla(n2.n > 8 && n2.b === 1, `nästa omgång gäster: ${JSON.stringify(n2)}`);
  // tre fel: rutan visas
  for (let k = 0; k < 3; k++) {
    await pg.waitForFunction(() => window.__hm.N?.phase === 'desk', null, { timeout: 15000 });
    await ev(pg, () => { window.__hm.prov.force('fingers'); window.__hm.prov.decide(true); });
    await vent(pg, 200);
  }
  await pg.waitForFunction(() => window.__hm.G.modal === 'endless', null, { timeout: 20000 });
  await vent(pg, 300); await bild(pg, 's1-slut');
  const sp = await ev(pg, () => ({ e: window.__hm.S.endless, st: window.__st8.filter((h) => /oandlig/.test(h)) }));
  kolla(sp.e && sp.e.best === 1 && sp.st.includes('oandlig_slut'), `rekord sparas och mäts: ${JSON.stringify(sp)}`);
  await ev(pg, () => window.__hm.G.go('book')); await stang(pg); await ev(pg, () => window.__hm.scrollTo('book', 900)); await vent(pg, 300); await bild(pg, 's1-gastboken');
  const o = await ovf(pg); kolla(!o.length, `ingen text utanför: ${o.join(' | ')}`);
  await pg.context().close();
}

// ---------- p5: paketet Hela motellet ----------
if (med('paket')) {
  const pg = await sida(LANG_SAVE, '&dag=2026-12-18&testkop=1', null);
  const r = await ev(pg, async () => {
    const st = await import('/js/state.js'), shop = await import('/js/shop.js');
    const fore = st.shopOrder().filter((k) => k !== 'motel' || shop.priceKnown(k)).join(','); const res = await shop.buy('motel');
    return { fore, res, alla: st.ORDER.every((k) => st.owns(k)), efter: st.shopOrder().join(',') };
  });
  kolla(r.fore.startsWith('motel,') && r.res === 'ok' && r.alla && !r.efter.includes('motel'), `paketet visas utan köp och låser upp alla fem: ${JSON.stringify(r)}`);
  await pg.context().close();
  const p2 = await sida(LANG_SAVE, '&dag=2026-12-18', { own: { secret: 1 } });
  const o = await ev(p2, async () => (await import('/js/state.js')).shopOrder().join(','));
  kolla(!o.includes('motel'), `paketet visas inte för den som köpt något: ${o}`);
  await p2.context().close();
}

// ---------- m10: «1 dag i rad» ----------
if (med('svit')) {
  const pg = await sida(LANG_SAVE, '&dag=2026-12-18');
  const r = await ev(pg, async () => { const i = await import('/js/i18n.js'); const m = ['{0} days in a row', '{0} dagar i rad'], o = ['1 day in a row', '1 dag i rad']; const ut = [i.dagar(1, m, o), i.dagar(3, m, o)]; await i.setLang('cs', false); ut.push(i.dagar(1, m, o), i.dagar(3, m, o), i.dagar(5, m, o), i.dagar(12, m, o)); await i.setLang('sv', false); return ut; });
  kolla(r[0] === '1 dag i rad' && r[1] === '3 dagar i rad', `svit sv: «${r[0]}», «${r[1]}»`);
  kolla(/1 den/.test(r[2]) && /3 dny/.test(r[3]) && /5 dní/.test(r[4]) && /12 dní/.test(r[5]), `svit cs: «${r.slice(2).join('», «')}»`);
  await pg.context().close();
}

// ---------- s5: rusta rummen för lönen ----------
if (med('rum')) {
  const pg = await sida({ ...LANG_SAVE, pay: 400 }, '&dag=2026-12-18', { own: { guestbook: 1 } });
  await stang(pg); await vent(pg, 300); await bild(pg, 's5-lobbyn-fore');
  const kort = await ev(pg, () => (window.__hm.hits || []).length);
  kolla(kort > 0, `lobbyn ritas med rummens kort (${kort} ytor)`);
  await visa(pg, 'rooms'); await bild(pg, 's5-rummen-fore');
  const r = await ev(pg, async () => { const st = await import('/js/state.js'); const torr = () => { delete st.S.rumFran; }; const a = st.buyRoom(); torr(); const b = st.buyRoom(); torr(); const c = st.buyRoom(); torr(); return { rum: [a, b, c].map((x) => x && x.room), pay: st.S.pay, rent: st.rent(), nasta: st.nextRoom().room }; });
  kolla(r.rum.join() === '1,2,3' && r.pay === 400 - 60 - 80 - 100 && r.rent === 9 && r.nasta === 4, `tre rum köps i ordning: ${JSON.stringify(r)}`);
  const inte = await ev(pg, async () => { const st = await import('/js/state.js'); const p = st.S.pay; st.S.pay = 100; const x = st.buyRoom(); const kvar = st.S.pay; st.S.pay = p; return { x, kvar }; });
  kolla(inte.x === null && inte.kvar === 100, `rum 4 (130) går inte att köpa för 100: ${JSON.stringify(inte)}`);
  await visa(pg, 'rooms'); await bild(pg, 's5-rummen-tre');
  // en klarad natt: lönen + hyran
  await stang(pg);
  const f = await ev(pg, () => { const S = window.__hm.S, fore = S.pay; window.__hm.G.onDawn({ n: 4, stars: 3, pay: 20, mistakes: 0, results: [] }); return { fore, efter: S.pay, m: window.__hm.G.modal }; });
  kolla(f.efter - f.fore === 20 + 9 && f.m === 'dawn', `gryningen ger lön + hyra: ${JSON.stringify(f)}`);
  await vent(pg, 2500); await bild(pg, 's5-gryningen');
  // alla rum
  const alla = await ev(pg, async () => { const st = await import('/js/state.js'); st.S.pay = 5000; while (st.buyRoom()) delete st.S.rumFran; return { n: st.roomsDone(), rent: st.rent(), st: window.__st8.filter((h) => /renovera/.test(h)) }; });
  kolla(alla.n === 8 && alla.rent === 24, `alla åtta rum: ${JSON.stringify(alla)}`);
  await visa(pg, 'rooms'); await bild(pg, 's5-rummen-alla');
  await stang(pg); await vent(pg, 300); await bild(pg, 's5-lobbyn-alla');
  await visa(pg, 'gear'); await bild(pg, 's5-utrustningen');
  const o = await ovf(pg); kolla(!o.length, `ingen text utanför: ${o.join(' | ')}`);
  await pg.context().close();
}

// ---------- s2: korridorkameran ----------
if (med('kamera')) {
  const pg = await sida(LANG_SAVE, '&dag=2026-12-18', { own: { guestbook: 1 } });
  await stang(pg);
  await ev(pg, () => window.__hm.startNight(9)); await vent(pg, 300); await stang(pg);
  await pg.waitForFunction(() => window.__hm.N?.phase === 'desk', null, { timeout: 15000 });
  const plan = await ev(pg, () => ({ camAt: window.__hm.N.camAt, call: window.__hm.N.call, n: window.__hm.N.guests.length }));
  kolla(plan.camAt >= 0 && plan.camAt !== plan.call && plan.camAt < plan.n, `kameran planeras en gång i natten: ${JSON.stringify(plan)}`);
  // rätt dörr
  await ev(pg, () => window.__hm.prov.cam()); await vent(pg, 1500); await bild(pg, 's2-minns');
  await pg.waitForFunction(() => window.__hm.N.cam?.state === 'find', null, { timeout: 10000 }); await vent(pg, 300); await bild(pg, 's2-hitta');
  const r1 = await ev(pg, () => { const N = window.__hm.N, p0 = N.pay; window.__hm.prov.camTap(N.cam.room); return { st: N.cam.state, d: N.pay - p0, f: N.cam.f, rum: N.cam.room }; });
  kolla(r1.st === 'win' && r1.d === 5, `rätt dörr ger +5: ${JSON.stringify(r1)}`);
  await vent(pg, 400); await bild(pg, 's2-ratt');
  await pg.waitForFunction(() => window.__hm.N.phase !== 'cam', null, { timeout: 8000 });
  // fel dörr
  await ev(pg, () => window.__hm.prov.cam());
  await pg.waitForFunction(() => window.__hm.N.cam?.state === 'find', null, { timeout: 10000 });
  const r2 = await ev(pg, () => { const N = window.__hm.N, l0 = N.lamp, fel = N.cam.room % 8 + 1; window.__hm.prov.camTap(fel); return { st: N.cam.state, dl: l0 - N.lamp }; });
  kolla(r2.st === 'fail' && r2.dl > 0, `fel dörr kostar ett streck ljus: ${JSON.stringify(r2)}`);
  await vent(pg, 400); await bild(pg, 's2-fel');
  // tiden tar slut
  await pg.waitForFunction(() => window.__hm.N.phase !== 'cam', null, { timeout: 8000 });
  await ev(pg, () => window.__hm.prov.cam());
  await pg.waitForFunction(() => window.__hm.N.cam?.state === 'fail', null, { timeout: 16000 });
  kolla(true, 'tiden tar slut efter 8 s');
  // alla sex sorters ändringar ritas
  for (const f of ['ajar', 'shadow', 'lamp', 'sign', 'tray', 'steps']) {
    await pg.waitForFunction(() => window.__hm.N.phase !== 'cam', null, { timeout: 8000 });
    await ev(pg, (f) => { window.__hm.prov.cam(); const k = window.__hm.N.cam; k.after = k.base.map((o) => ({ ...o })); k.f = f; k.after[k.room - 1][f] ^= 1; k.state = 'win'; k.t = window.__hm.G.t; }, f);
    await vent(pg, 300); await bild(pg, `s2-andring-${f}`);
  }
  const st = await ev(pg, () => window.__st8.filter((h) => /kamera/.test(h)));
  kolla(st.includes('kamera_hittad') && st.includes('kamera_missad'), `mäts: ${st.join(',')}`);
  const o = await ovf(pg); kolla(!o.length, `ingen text utanför: ${o.join(' | ')}`);
  await pg.context().close();
}

// ---------- s3: svara rum 6 och det dolda slutet ----------
if (med('rum6')) {
  const pg = await sida(LANG_SAVE, '&dag=2026-12-18', { own: { guestbook: 1 } });
  const genom = async () => { for (let i = 0; i < 12; i++) { const t = await ev(pg, async () => (await import('/js/app.js')).talking()); if (!t) return; const [x, y] = await ev(pg, () => [window.__hm.V.W / 2, 60]); await tap(pg, x, y); await vent(pg, 250); } };
  await stang(pg);
  await ev(pg, () => window.__hm.startNight(9)); await vent(pg, 300); await stang(pg);
  await pg.waitForFunction(() => window.__hm.N?.phase === 'desk', null, { timeout: 15000 });
  await ev(pg, () => { window.__hm.prov.phase('phone'); window.__hm.prov.answer(); });
  const n1 = await ev(pg, async () => (await import('/js/app.js')).talkLine()?.text?.[1]);
  await genom(); await vent(pg, 300);
  const m1 = await ev(pg, () => window.__hm.G.modal);
  kolla(m1 === 'reply', `efter rum 6:s rad kommer tre svar (${m1}), raden: «${n1}»`);
  await bild(pg, 's3-svara');
  await ev(pg, async () => { window.__hm.G.close(); (await import('/js/night.js')).replyCall('kind'); });
  const svar = await ev(pg, async () => (await import('/js/app.js')).talkLine()?.text?.[1]);
  await vent(pg, 1500); await bild(pg, 's3-svaret');
  await genom(); await vent(pg, 300);
  const r1 = await ev(pg, () => ({ r6: window.__hm.S.r6, fas: window.__hm.N.phase }));
  kolla(r1.r6.kind === 1 && r1.r6.last === 'kind' && r1.fas !== 'call', `snällt svar sparas och natten går vidare: ${JSON.stringify(r1)} · «${svar}»`);
  // nästa samtal minns svaret
  await ev(pg, () => { window.__hm.N.phase = 'desk'; window.__hm.prov.phase('phone'); window.__hm.prov.answer(); });
  const f2 = await ev(pg, async () => (await import('/js/app.js')).talkLine()?.text?.[1]);
  kolla(f2 === 'Det är jag igen. Du svarade.', `nästa samtal minns svaret: «${f2}»`);
  await genom(); await ev(pg, async () => { window.__hm.G.close(); (await import('/js/night.js')).replyCall('ask'); }); await genom();
  const r2 = await ev(pg, () => window.__hm.S.r6);
  kolla(r2.kind === 0 && r2.ask === 1 && r2.n[9] === 'ask', `samma natt byter svaret i stället för att räkna två: ${JSON.stringify(r2)}`);
  // det dolda slutet
  await ev(pg, () => { window.__hm.goHome(); }); await stang(pg);
  await visa(pg, 'choice'); await bild(pg, 's3-val-last');
  await ev(pg, () => { window.__hm.S.r6.kind = 6; }); await visa(pg, 'choice'); await bild(pg, 's3-val-oppet');
  await ev(pg, () => { window.__hm.S.endings.line = 1; }); await visa(pg, 'ending', { k: 'line', again: true }); await bild(pg, 's3-slutet');
  await stang(pg); await ev(pg, () => window.__hm.G.go('book')); await ev(pg, () => window.__hm.scrollTo('book', 170)); await vent(pg, 400); await bild(pg, 's3-arkivet');
  const st = await ev(pg, () => window.__st8.filter((h) => /rum6/.test(h)));
  kolla(st.includes('rum6_kind') && st.includes('rum6_ask'), `mäts: ${st.join(',')}`);
  const o = await ovf(pg); kolla(!o.length, `ingen text utanför: ${o.join(' | ')}`);
  await pg.context().close();
}

// ---------- s6: stormnatten 6–20 feb ----------
if (med('storm')) {
  const pg = await sida(LANG_SAVE, '&dag=2027-02-10', { own: { guestbook: 1 } });
  await stang(pg); await vent(pg, 300); await bild(pg, 's6-lobbyn');
  await visa(pg, 'storm'); await bild(pg, 's6-rutan');
  await ev(pg, async () => { window.__hm.G.close(); (await import('/js/screens.js')).playStorm(); }); await vent(pg, 300); await stang(pg);
  await pg.waitForFunction(() => window.__hm.N?.phase === 'desk', null, { timeout: 15000 });
  const st = await ev(pg, () => ({ storm: window.__hm.N.storm, n: window.__hm.N.n, g: window.__hm.N.guests.length, lamp: window.__hm.N.lampMax, cam: window.__hm.N.camAt }));
  kolla(st.storm && st.n === 8 && st.g === 6 && st.cam === -1, `stormnatten startar med reglerna från natt 8: ${JSON.stringify(st)}`);
  await ev(pg, () => { window.__hm.N.boltNext = 1e9; window.__hm.N.bolt = -9; }); await vent(pg, 300); await bild(pg, 's6-morkt');
  await ev(pg, () => { window.__hm.N.lampOn = true; }); await vent(pg, 300); await bild(pg, 's6-lampan');
  await ev(pg, () => { window.__hm.N.lampOn = false; window.__bl = setInterval(() => { window.__hm.N.bolt = window.__hm.G.t - 0.05; }, 10); }); await vent(pg, 100); await bild(pg, 's6-blixten');
  // bilden till App Store-händelsen: scenen utan text (ingen pratbubbla), lampan tänd och blixten i fönstret
  const ram = await ev(pg, () => { clearInterval(window.__bl); const N = window.__hm.N; N.bolt = -9; N.boltNext = 1e9; N.lampOn = true; N.bubble = null; window.__bubbla = setInterval(() => { N.bubble = null; }, 10); const P = window.__hm.lay(), k = window.__hm.V.S; return { x: P.cx * k, y: P.sy * k, w: P.cw * k, h: P.SH * k }; });
  await vent(pg, 120); await pg.screenshot({ path: path.join(OUT, 's6-event.png') }); fs.writeFileSync(path.join(OUT, 's6-event.json'), JSON.stringify(ram));
  await ev(pg, () => { clearInterval(window.__bl); clearInterval(window.__bubbla); window.__hm.N.lampOn = false; });
  const d = await ev(pg, () => { const S = window.__hm.S, a = S.pay; window.__hm.G.onDawn({ n: 8, storm: true, stars: 3, pay: 30, mistakes: 0, results: [] }); const b = S.pay; window.__hm.G.queue.length = 0; window.__hm.G.onDawn({ n: 8, storm: true, stars: 3, pay: 30, mistakes: 0, results: [] }); return { forsta: b - a, andra: S.pay - b, night: S.night }; });
  kolla(d.forsta === 60 && d.andra === 30 && d.night === 9, `dubbel lön första stormnatten, sedan vanlig: ${JSON.stringify(d)}`);
  await ev(pg, () => { const G = window.__hm.G; G.queue.length = 0; if (G.modal) G.close(); G.show('dawn', { n: 8, stars: 3, results: [], pay: 30, bonus: 0, hyra: 0, storm: 30, stormNight: true }); }); await vent(pg, 2500); await bild(pg, 's6-gryningen');
  const o = await ovf(pg); kolla(!o.length, `ingen text utanför: ${o.join(' | ')}`);
  await pg.context().close();
  const p2 = await sida(LANG_SAVE, '&dag=2027-01-30');
  const fore = await ev(p2, async () => (await import('/js/state.js')).stormOn());
  kolla(fore === false, 'ingen storm före 6 feb');
  await visa(p2, 'storm'); await bild(p2, 's6-rutan-fore');
  await p2.context().close();
}

// ---------- s7: arkivet – brev och urklipp bakom hittegodset ----------
if (med('arkiv')) {
  const pg = await sida({ ...LANG_SAVE, lost: { ticket: 1, ring: 1, film: 1, watch: 1, umbrella: 1 } }, '&dag=2026-12-18', { own: { guestbook: 1 } });
  await stang(pg);
  await ev(pg, () => window.__hm.G.go('book')); await ev(pg, () => window.__hm.scrollTo('book', 520)); await vent(pg, 400); await bild(pg, 's7-gastboken-olast');
  await visa(pg, 'lostitem', { k: 'ticket' }); await bild(pg, 's7-saken');
  const b = await ev(pg, () => window.__hm.G.modal);
  kolla(b === 'lostitem', `saken visas: ${b}`);
  await visa(pg, 'archdoc', { k: 'ticket' }); await bild(pg, 's7-urklipp');
  await visa(pg, 'archdoc', { k: 'watch' }); await bild(pg, 's7-urklipp-1961');
  await visa(pg, 'archdoc', { k: 'ring' }); await bild(pg, 's7-brev');
  await visa(pg, 'archdoc', { k: 'umbrella' }); await bild(pg, 's7-sista-sidan');
  const a = await ev(pg, () => window.__hm.S.arch);
  kolla(a.ticket && a.watch && a.ring && a.umbrella && !a.film, `lästa sparas: ${JSON.stringify(a)}`);
  const sv = await ev(pg, async () => { const D = await import('/js/data.js'); return D.ARCHIVE_ORDER.length === 12 && D.ARCHIVE_ORDER.every((k) => D.LOST[k] && D.ARCHIVE[k]) && Object.keys(D.LOST).every((k) => D.ARCHIVE[k]); });
  kolla(sv, 'tolv dokument, ett per hittegodssak');
  await stang(pg); await ev(pg, () => window.__hm.scrollTo('book', 520)); await vent(pg, 400); await bild(pg, 's7-gastboken-last');
  for (const l of ['de', 'fr']) { await ev(pg, async (l) => (await import('/js/i18n.js')).setLang(l, false), l); await visa(pg, 'archdoc', { k: 'watch' }); await bild(pg, `s7-urklipp-${l}`); }
  const st = await ev(pg, () => window.__st8.filter((h) => /arkiv/.test(h)));
  kolla(st.includes('arkiv_ticket') && st.includes('arkiv_ring'), `mäts: ${st.join(',')}`);
  const o = await ovf(pg); kolla(!o.length, `ingen text utanför: ${o.join(' | ')}`);
  await pg.context().close();
}

// ---------- s4: skicka en gäst till en vän ----------
if (med('gast')) {
  const pg = await sida({ ...LANG_SAVE, pay: 100 }, '&dag=2026-12-18', { own: { guestbook: 1 } });
  await pg.route('**/hollowmere.8bitcat.io/**', async (r) => {
    const u = new URL(r.request().url()), body = r.request().postData();
    if (body) await pg.evaluate(([p, b]) => { (window.__srv ||= []).push([p, JSON.parse(b)]); }, [u.pathname, body]).catch(() => {});
    const j = u.pathname === '/vanner' ? { kod: '482915', vanner: [{ kod: '111222', namn: 'Foggy Owl', rang: 5, streak: 3, idag: null, inne: true }, { kod: '333444', namn: 'Amber Fox', rang: 2, streak: 0, idag: null, inne: false }] }
      : u.pathname === '/gaster' ? { ok: true, in: [{ gid: 7, seed: 12345, regel: 'drip', t: 1, fran: { kod: '111222', namn: 'Foggy Owl' } }], ut: [{ gid: 3, regel: 'fingers', svar: 'in', till: { kod: '111222', namn: 'Foggy Owl' } }] }
      : u.pathname === '/gast' ? { ok: true, gid: 9 } : u.pathname === '/gast/svar' ? { ok: true } : { kod: '482915' };
    r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(j) });
  });
  await stang(pg); await visa(pg, 'friends'); await vent(pg, 600); await visa(pg, 'friends'); await vent(pg, 300); await bild(pg, 's4-vanner');
  const inn = await ev(pg, async () => (await import('/js/screens.js')).gastIn().length);
  kolla(inn === 1, `inkorgen visar en gäst från en vän (${inn})`);
  await visa(pg, 'sendguest', { kod: '333444', namn: 'Amber Fox' }); await bild(pg, 's4-skicka');
  const h = await hits(pg), skicka = h[h.length - 1];
  await tap(pg, skicka.x + skicka.w / 2, skicka.y + skicka.h / 2); await vent(pg, 500);
  const srv = await ev(pg, () => window.__srv || []), g1 = srv.find((x) => x[0] === '/gast');
  kolla(g1 && g1[1].kod === '333444' && g1[1].regel === 'booking' && g1[1].seed > 0 && !(await ev(pg, () => window.__hm.G.modal)), `skickad: ${JSON.stringify(g1?.[1] || null)}`);
  // samma gäst hos mottagaren som i förhandsvisningen
  const lika = await ev(pg, async () => { const gu = await import('/js/guests.js'), d = await import('/js/data.js'); const a = gu.makeNight(12345, 0, d.rulesFor(7), { guests: 1, odd: 0.55, drain: 1 }, { daily: true, friend: { rule: 'drip' } }).guests[0]; return a.name + '|' + a.rule; });
  await ev(pg, async () => { const s = await import('/js/screens.js'); s.playFriendGuest(s.gastIn()[0]); }); await vent(pg, 300); await stang(pg);
  await pg.waitForFunction(() => window.__hm.N?.phase === 'desk', null, { timeout: 15000 });
  const n = await ev(pg, () => ({ f: !!window.__hm.N.friend, g: window.__hm.N.guests.length, namn: window.__hm.N.guests[0].name + '|' + window.__hm.N.guests[0].rule }));
  kolla(n.f && n.g === 1 && n.namn === lika, `vännens gäst vid disken: ${n.namn} (förhandsvisningen ${lika})`);
  await vent(pg, 1200); await bild(pg, 's4-disken');
  const fore = await ev(pg, () => window.__hm.S.pay);
  await ev(pg, () => window.__hm.prov.decide(false)); await vent(pg, 2200);
  const res = await ev(pg, () => ({ m: window.__hm.G.modal, pay: window.__hm.S.pay, srv: (window.__srv || []).filter((x) => x[0] === '/gast/svar') }));
  kolla(res.m === 'friendres' && res.pay === fore + 5 && res.srv[0]?.[1].gid === 7 && res.srv[0][1].svar === 'ut', `svaret går till vännen och ger +5: ${JSON.stringify(res)}`);
  await bild(pg, 's4-svaret');
  const st = await ev(pg, () => window.__st8.filter((x) => /van_gast/.test(x)));
  kolla(st.includes('van_gast_skickad_regel') && st.includes('van_gast_start') && st.includes('van_gast_ratt'), `mäts: ${st.join(',')}`);
  for (const l of ['de', 'fr']) { await ev(pg, async (l) => (await import('/js/i18n.js')).setLang(l, false), l); await visa(pg, 'sendguest', { kod: '333444', namn: 'Amber Fox' }); await bild(pg, `s4-skicka-${l}`); }
  const o = await ovf(pg); kolla(!o.length, `ingen text utanför: ${o.join(' | ')}`);
  await pg.context().close();
}

// ---------- 1.3: «Nytt på Hollowmere» ----------
if (med('nytt')) {
  const pg = await sida({ ...LANG_SAVE, seen: { wn: '1.2' } }, '&dag=2026-12-18');
  await pg.waitForFunction(() => window.__hm.G.modal === 'whatsnew' || window.__hm.G.queue.some((q) => q[0] === 'whatsnew' || q.m === 'whatsnew'), null, { timeout: 8000 }).catch(() => null);
  const wn = await ev(pg, () => window.__hm.S.seen.wn);
  kolla(wn === '1.3', `nyheterna 1.3 visas en gång: ${wn}`);
  for (const l of ['sv', 'de', 'fr']) {
    await ev(pg, async (l) => (await import('/js/i18n.js')).setLang(l, false), l);
    await visa(pg, 'whatsnew'); await bild(pg, `nytt-1.3-${l}`);
  }
  const o = await ovf(pg); kolla(!o.length, `ingen text utanför: ${o.join(' | ')}`);
  await pg.context().close();
}

// ---------- balansen (22–23 dec): färgen torkar, bonusen som aldrig försvinner, ett fynd om dagen, ett erbjudande per pass ----------
if (med('balans')) {
  const pg = await sida({ ...LANG_SAVE, pay: 900, daily: { '2026-12-10': { ok: true }, '2026-12-11': { ok: true }, '2026-12-14': { ok: true } }, streak: { n: 1, last: '2026-12-14', best: 2, freeze: '' }, gift: { i: 3, last: '2026-12-17' } }, '&dag=2026-12-18&testnotis=1', { own: {} });
  await stang(pg);
  const st = (f, a) => ev(pg, f, a);
  const r1 = await st(async () => { const s = await import('/js/state.js'); const a = s.buyRoom(), p = s.S.pay, b = s.buyRoom(); return { a: a?.room, b, p, efter: s.S.pay, fran: s.roomFrom(), hyra: s.rent() }; });
  kolla(r1.a === 1 && r1.b === null && r1.p === 840 && r1.efter === 840 && r1.fran === '2026-12-19' && r1.hyra === 3, `rum 1 rustas direkt, rum 2 väntar till i morgon och inget dras: ${JSON.stringify(r1)}`);
  await visa(pg, 'rooms'); await bild(pg, 'balans-rummen-torkar');
  { const h = (await hits(pg)).filter((x) => x.w === 58).at(-1); await tap(pg, ...mitt(h)); await bild(pg, 'balans-rummen-tryck'); const q = await st(async () => { const s = await import('/js/state.js'); return [s.roomsDone(), s.S.pay]; }); kolla(q[0] === 1 && q[1] === 840, `trycket på knappen köper inget medan färgen torkar: ${q}`); }
  await stang(pg); await vent(pg, 300); await bild(pg, 'balans-lobbyn');
  const vantan = await st(async () => { const s = await import('/js/state.js'), d = await import('/js/data.js'); return [d.ROOM_WAIT.length === d.ROOMS.length, d.ROOM_WAIT.reduce((a, b) => a + b, 0), s.addDays('2026-12-30', 3)]; });
  kolla(vantan[0] && vantan[1] === 20, `sista rummet tidigast dag 21: ${vantan}`);
  await visa(pg, 'gift'); await bild(pg, 'balans-gavan');
  const g = await st(async () => (await import('/js/state.js')).takeGift());
  kolla(g.pay === Math.round(25 * 1.3) && g.bonus === 30, `bonusen räknar tre mötta gäster fast sviten är bruten: ${JSON.stringify(g)}`);
  const l = await st(async () => { const s = await import('/js/state.js'); s.S.seen.firstLost = 1; const rum = s.findLost(4, () => 0); s.S.rumDag = ''; const a = !rum && s.findLost(4, () => 0), b = s.findLost(4, () => 0); s.kop.own.keepsake = true; const c = s.findLost(4, () => 0); delete s.kop.own.keepsake; return [!!a, b, !!c]; });
  kolla(l[0] && l[1] === null && l[2], `inget fynd dagen ett rum rustas, sedan ett om dagen, ingen gräns med Minnesskåpet: ${JSON.stringify(l)}`);
  const n = await st(async () => (await import('/js/notify.js'))._notis.plan().map((x) => x.id)); kolla(!n.includes(402), `ingen notis varnar för sviten: ${n}`);
  await stang(pg); const e = await st(() => { const G = window.__hm.G; G.nyttPass(); const a = G.erbjud({ mark: 'toolbox' }), b = G.erbjud({ mark: 'guestbook' }); const ko = G.queue.length; G.queue.length = 0; G.close(); G.nyttPass(); const c = G.erbjud({ mark: 'guestbook' }); G.close(); return [a, b, ko, c]; });
  kolla(e[0] && !e[1] && e[2] === 0 && e[3], `ett erbjudande per pass: ${e}`);
  await st(() => window.__hm.playNight(8)); await vent(pg, 200); kolla(await st(() => window.__hm.G.modal) === 'shop', 'ett eget tryck på natt 8 öppnar alltid butiken');
  await stang(pg);
  const b8 = await st(async () => { const h = []; const o = window.stats8.h; window.stats8.h = (x) => h.push(x); localStorage.removeItem('balans8'); window.balans8.niva(28); window.balans8.valutaSlut(); window.balans8.ingetAttKopa(); window.balans8.valutaSlut(); window.stats8.h = o; return h; });
  kolla(b8.length === 3 && b8.every((x) => /:m\d+$/.test(x)), `balans8 skickar varje händelse en gång: ${b8}`);
  const o = await ovf(pg); kolla(!o.length, `ingen text utanför: ${o.join(' | ')}`);
  await pg.context().close();
}

export { sida, tap, hits, bild, kolla, ev, vent, fas };
await br.close(); srv.close?.();
console.log(`\n${ok.length} rätt, ${fel.length} fel`);
fel.forEach((f) => console.log('  FEL ' + f));
process.exit(fel.length ? 1 : 0);
