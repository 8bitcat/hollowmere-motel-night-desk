// Omritningen: tar samma scener före och efter i 390×844.   node tools/omritning.mjs fore|efter [filter]
// → tools/out/omritning/<scen>-<fore|efter>.png
import { chromium } from 'playwright';
import fs from 'node:fs';
import { startServer } from './serve.mjs';
const LAGE = process.argv[2] || 'efter', FILTER = process.argv[3] ? new RegExp(process.argv[3]) : null;
const OUT = 'tools/out/omritning'; fs.mkdirSync(OUT, { recursive: true });
const PORT = 9300 + Math.floor(Math.random() * 150), srv = await startServer(PORT);
const br = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const SAVE = { v: 1, night: 9, lake: 24, done: { 1: 1, 2: 1, 3: 1, 4: 1, 5: 1, 6: 1, 7: 1, 8: 1, 22: 1 }, best: { 1: 3, 2: 2, 3: 3, 4: 2, 5: 3, 6: 1, 7: 2, 8: 3, 22: 2 }, pay: 215, calls: 4, endings: { stay: 1 },
  seen: { guide: 1, forstaBeslut: 1, forstaAvslojad: 1, wn: '1.3', lakeOpenShown: 1, missions: 1, lakeVisit: 1 }, reg: { booking: 2, fingers: 1, photo: 1, drip: 1, shadow: 1, room6: 1, expiry: 1, blink: 1, weed: 1, teeth: 1, height: 1, glow: 1, ring: 1, pupils: 1, frost: 1 },
  lost: { watch: 1, glove: 1, postcard: 1, drawing: 1, float: 1, ring: 1, jar: 1, ticket: 1, shell: 1, bear: 1, film: 1, umbrella: 1 }, days: ['2026-12-17', '2026-12-18', '2026-12-19'], gear: { radio: 1 }, gift: { i: 3, last: '2026-12-19' }, rooms: 3 };
const fel = [];
const cx = await br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 });
const pg = await cx.newPage();
pg.on('pageerror', (e) => fel.push('PAGEERROR ' + e.message + ' ' + (e.stack || '').split('\n').slice(1, 4).join(' | ')));
pg.on('console', (m) => { if (m.type() === 'error' && !/404|Failed to load/.test(m.text())) fel.push(m.text()); });
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await pg.route('**/appar.8bitcat.io/**', (r) => r.fulfill({ status: 404, body: '' }));
await pg.route('**/hollowmere.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"kod":"482915","vanner":[{"kod":"222333","namn":"Brass Owl","rang":5,"streak":4,"idag":{"stjarnor":3,"tips":4,"ledtradar":0},"inne":true},{"kod":"444555","namn":"Foggy Moth","rang":2,"streak":0,"idag":null,"inne":false}]}' }));
await pg.addInitScript((s) => { window.__prov = 1; localStorage.setItem('hollowmere.save', JSON.stringify(s)); localStorage.setItem('hollowmere.kop', JSON.stringify({ own: { toolbox: 1, guestbook: 1, lakewing: 1 } })); let n = 7; Math.random = () => { n = (n * 16807) % 2147483647; return n / 2147483647; }; }, SAVE);
await pg.goto(`http://127.0.0.1:${PORT}/?lang=sv&notch=1&dag=2026-12-20`);
await pg.waitForFunction(() => window.__hm?.ready);
const ev = (f, a) => pg.evaluate(f, a), vent = (ms) => pg.waitForTimeout(ms);
const med = (n) => !FILTER || FILTER.test(n);
const bild = async (n) => { if (!med(n)) return; await vent(120); await pg.screenshot({ path: `${OUT}/${n}-${LAGE}.png` }); };
const stang = () => ev(() => { const G = window.__hm.G; G.queue.length = 0; G.modal = null; });
const natt = async (n, o) => { await ev(([n, o]) => { const h = window.__hm; h.startNight(n, o || {}); h.G.go('night'); h.G.queue.length = 0; h.G.modal = null; }, [n, o]); await vent(300); await stang(); await pg.waitForFunction(() => window.__hm.N?.phase === 'desk', null, { timeout: 9000 }).catch(() => {}); await stang(); };
const gast = async (rule) => { await ev((r) => { const h = window.__hm; h.prov.force(r); h.prov.phase('desk'); h.N.uvOn = false; h.N.lampOn = false; h.N.reveal = null; h.N.revealHold = null; h.N.leave = null; h.N.stamp = 0; h.N.note = null; h.N.doc = 'id'; }, rule); await vent(150); };
const [DEL, AV] = (process.env.DEL || '0/1').split('/').map(Number); let nr = 0;   // DEL=0/4 … 3/4 kör en fjärdedel var, parallellt
const steg = async (namn, f) => { if (nr++ % AV !== DEL) return; if (FILTER && !namn.split(' ').some(med)) return; try { await f(); } catch (e) { fel.push(namn + ': ' + e.message.split('\n')[0]); } };
await vent(600); await stang();
await steg('start', async () => { await bild('start'); });
await steg('gastbok gastbok-2 gastbok-3 gastbok-4', async () => { await ev(() => window.__hm.G.go('book')); await bild('gastbok'); for (const [i, o] of [[2, 260], [3, 620], [4, 900]]) { await ev((x) => window.__hm.scrollTo('book', x), o); await bild('gastbok-' + i); } await ev(() => window.__hm.G.go('home')); });
await steg('disk disk-lampa disk-bokning disk-regler disk-uv disk-telefon disk-rum6 disk-tom', async () => {
  await natt(9); await gast(null); await bild('disk');
  await ev(() => { window.__hm.N.lampOn = true; }); await bild('disk-lampa'); await ev(() => { window.__hm.N.lampOn = false; });
  await ev(() => { window.__hm.N.doc = 'book'; }); await bild('disk-bokning'); await ev(() => { window.__hm.N.doc = 'rules'; }); await bild('disk-regler');
  await gast('drip'); await ev(() => { window.__hm.N.uvOn = true; }); await bild('disk-uv');
  await ev(() => { const N = window.__hm.N; N.call = N.gi; N.called = true; window.__hm.prov.phase('phone'); }); await bild('disk-telefon');
  await ev(() => window.__hm.prov.answer()); await vent(2500); await bild('disk-rum6'); for (let i = 0; i < 4; i++) { await pg.mouse.click(195, 300); await vent(200); } await stang();
});
for (const r of ['fingers', 'drip', 'shadow', 'twoshadows', 'photo', 'weed', 'teeth', 'glow', 'height', 'ring', 'frost', 'pupils', 'stamp', 'mirror', 'reflection', 'camera'])
  await steg('gast-' + r, async () => { await natt(20); await gast(r); await ev((r) => { const N = window.__hm.N; if (/shadow/.test(r)) N.lampOn = true; if (r === 'teeth') N.bubble = { text: ['A room for one night, please. Just one.', 'Ett rum för en natt, tack. Bara en.'], t: window.__hm.G.t, dur: 9, g: N.guests[N.gi] }; }, r); await vent(r === 'teeth' ? 260 : 100); await bild('gast-' + r); });
for (const r of ['drip', 'fingers', 'weed', 'teeth', 'height', 'glow', 'frost', 'camera'])
  await steg('avslojas-' + r, async () => { await natt(20); await gast(r); await ev(() => { window.__hm.N.revealHold = 0.4; window.__hm.prov.decide(false); }); await vent(200); await bild('avslojas-' + r); });
await steg('fullt', async () => { await natt(9); await gast('fingers'); await ev(() => window.__hm.prov.decide(false)); await vent(250); await bild('fullt'); });
await steg('knackningar', async () => { await natt(9); await gast(null); await ev(() => window.__hm.prov.knock()); await vent(1250); await bild('knackningar'); });
await steg('kameran', async () => { await natt(9); await gast(null); await ev(() => { window.__hm.prov.cam(); const N = window.__hm.N; if (N.cam) { N.cam.base = N.cam.base.map((o, i) => ({ ...o, lamp: i % 2, sign: i === 1, tray: i === 4, shadow: i === 6, ajar: i === 3, steps: i === 5 })); N.cam.look = 99; } }); await vent(1800); await bild('kameran'); });
await steg('gryning-scen gryning', async () => { await natt(9); await gast(null); await ev(() => { const N = window.__hm.N; N.results = N.guests.map((g, i) => ({ g, give: !g.rule, ok: i !== 2 })); N.gi = N.guests.length; window.__hm.prov.phase('dawn'); }); await vent(1400); await bild('gryning-scen');
  await ev(() => { const h = window.__hm, N = h.N; h.G.modal = 'dawn'; h.G.mdata = { n: 8, stars: 2, results: N.results, pay: 45, bonus: 0, hyra: 9, storm: 0, found: 'glove', t0: -99, sp: 3 }; }); await vent(300); await bild('gryning'); await stang(); });
await steg('sjoflygeln', async () => { await natt(24); await gast(null); await bild('sjoflygeln'); });
await steg('stormnatten', async () => { await natt(9, { storm: true }); await gast(null); await ev(() => { window.__hm.N.lampOn = true; window.__hm.N.bolt = -99; }); await bild('stormnatten'); });
await steg('guiden', async () => { await natt(1); await ev(() => { const N = window.__hm.N; N.guide = 0; window.__hm.prov.phase('desk'); }); await bild('guiden'); });
const REG = [['fingers', 'shadow'], ['photo', 'height'], ['glow', 'teeth'], ['ring', 'stamp']];
for (const [i, rs] of REG.entries()) await steg('regelkort-' + (i + 1), async () => { await ev((rs) => { const G = window.__hm.G; G.go('home'); G.modal = 'rulecard'; G.mdata = { rules: rs, n: 9 }; }, rs); await vent(300); await bild('regelkort-' + (i + 1)); });
for (const [m, d] of [['shop'], ['gear'], ['rooms'], ['gift'], ['friends'], ['sendguest', { kod: '222333', namn: 'Brass Owl' }], ['settings'], ['more'], ['pause'], ['choice'], ['missions'], ['decor'], ['lakeopen'], ['event'], ['storm'], ['notis'], ['dark', { n: 9, clock: '03:12' }], ['lostitem', { k: 'bear' }], ['archdoc', { k: 'umbrella' }], ['regentry', { k: 'weed' }], ['reward', { icon: 'key', title: '+40 lön', body: 'Lägg den på utrustning vid gryningen.' }], ['ending', { k: 'stay', again: true }], ['endless', { score: 14, record: true, pay: 28 }], ['nightinfo', { n: 8 }], ['reply']])
  await steg('ruta-' + m, async () => { await ev(([m, d]) => { const G = window.__hm.G; G.go('home'); G.modal = m; G.mdata = d || {}; }, [m, d]); await vent(m === 'friends' || m === 'more' ? 900 : 300); await bild('ruta-' + m); });
await steg('ruta-daily delningsbild', async () => { const url = await ev(async () => { const g = await import('/js/guests.js'), sh = await import('/js/share.js'), h = window.__hm; const n = g.makeNight(4711, 0, ['fingers', 'shadow', 'booking'], { guests: 1, odd: 0 }, { daily: true }).guests[0]; n.rule = null; h.G.go('home'); h.G.modal = 'daily'; h.G.mdata = { g: n, ok: true, give: true }; return sh.shareCanvas({ g: n, ok: true }).toDataURL(); }); await vent(300); await bild('ruta-daily'); fs.writeFileSync(`${OUT}/delningsbild-${LAGE}.png`, Buffer.from(url.split(',')[1], 'base64')); });
await steg('gaster', async () => { const url = await ev(async () => { const g = await import('/js/guests.js'); const c = document.createElement('canvas'); c.width = 6 * 80; c.height = 3 * 120; const k = c.getContext('2d'); k.imageSmoothingEnabled = false; k.fillStyle = '#26332f'; k.fillRect(0, 0, 480, 360);
  for (let i = 0; i < 18; i++) { const r = g.rng(900 + i * 37), a = g.makeGuest(r, 9, ['fingers'], null, new Set(), i); a.look.style = i % 5; a.look.hy = 7 + (i % 3); const s = g.guestSprite(a, {}); const S = s.width === 40 ? 2 : 1; k.save(); k.beginPath(); k.rect((i % 6) * 80, Math.floor(i / 6) * 120, 80, 118); k.clip(); k.drawImage(s, (i % 6) * 80, Math.floor(i / 6) * 120 - 20, s.width * S, s.height * S); k.restore(); }
  const b = document.createElement('canvas'); b.width = 1440; b.height = 1080; const bk = b.getContext('2d'); bk.imageSmoothingEnabled = false; bk.drawImage(c, 0, 0, 1440, 1080); return b.toDataURL(); }); fs.writeFileSync(`${OUT}/gaster-${LAGE}.png`, Buffer.from(url.split(',')[1], 'base64')); });
console.log(fel.length ? 'FEL:\n' + [...new Set(fel)].join('\n') : 'inga fel', fs.readdirSync(OUT).filter((f) => f.includes('-' + LAGE + '.')).length, 'bilder');
await br.close(); srv.close(); process.exit(0);
