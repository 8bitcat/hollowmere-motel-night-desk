// Provspel av utbyggnaden 1.1 (Sjöflygeln): node tools/sjo-prov.mjs [sv|en] [bredd höjd]
// Skärmbilder i shots/sjo-*.png. En spelare som klarat natt 1–20 och uppdaterar till 1.1.
import { chromium } from 'playwright';
import fs from 'node:fs';
import { startServer } from './serve.mjs';
const lang = process.argv[2] || 'sv', W = +(process.argv[3] || 393), H = +(process.argv[4] || 852);
const PORT = 9081 + Math.floor(Math.random() * 400);
fs.mkdirSync('shots', { recursive: true });
const srv = await startServer(PORT);
const br = await chromium.launch();
const pg = await br.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
const errs = [];
pg.on('console', (m) => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errs.push(m.text()); });
pg.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' | ')));
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await pg.route('**/hollowmere.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"kod":"123456","vanner":[]}' }));
const done = Object.fromEntries(Array.from({ length: 20 }, (_, i) => [i + 1, 1]));
const best = Object.fromEntries(Array.from({ length: 20 }, (_, i) => [i + 1, 3 - (i % 2)]));
const save = { v: 1, night: 20, done, best, pay: 640, endings: { stay: 1 }, seen: { guide: 1, forstaBeslut: 1, forstaAvslojad: 1 }, reg: { booking: 3, fingers: 2, photo: 1, drip: 2, shadow: 1, room6: 1, blink: 1, teeth: 1 }, lost: { watch: 1, float: 1 }, days: ['2026-12-20'] };
await pg.addInitScript((s) => { if (!sessionStorage.getItem('satt')) { localStorage.setItem('hollowmere.save', JSON.stringify(s)); sessionStorage.setItem('satt', '1'); } }, save);
await pg.goto(`http://127.0.0.1:${PORT}/?lang=${lang}&notch=1&dag=2026-12-21&allt=1`);
await pg.waitForFunction(() => window.__hm?.ready, null, { timeout: 30000 });
let i = 0;
const shot = async (name) => { await pg.waitForTimeout(350); await pg.screenshot({ path: `shots/sjo-${lang}-${String(++i).padStart(2, '0')}-${name}.png` }); };
const ev = (f, a) => pg.evaluate(f, a);
const tap = async (lx, ly) => { const p = await ev(([x, y]) => { const v = window.__hm.V, r = document.getElementById('game').getBoundingClientRect(); return [x * r.width / v.W, y * r.height / v.H]; }, [lx, ly]); await pg.mouse.click(p[0], p[1]); await pg.waitForTimeout(120); };
const close = () => ev(() => { const G = window.__hm.G; G.queue.length = 0; G.close(); });
const show = (m, d) => ev(([m, d]) => window.__hm.G.show(m, d), [m, d]);
await pg.waitForTimeout(1200);
await shot('nyheter');
await close(); await show('lakeopen', {}); await shot('sjoflygeln-oppnar');
await close(); await shot('start');
await show('missions'); await shot('uppdrag');
await close(); await show('event'); await shot('handelsen');
await close(); await show('shop', { mark: 'lakewing' }); await shot('butik-sjoflygeln');
await close(); await show('shop', { mark: 'keepsake' }); await shot('butik-minnesskapet');
await close(); await show('decor'); await shot('dekor');
await close(); await show('regentry', { k: 'booking' }); await shot('register-post');
await close(); await show('lostitem', { k: 'watch' }); await shot('hittegods-sak');
await close();
await ev(() => { window.__hm.G.go('book'); });
await pg.waitForTimeout(300);
for (const [k, off] of [['bok-sjo', 260], ['bok-register', 520], ['bok-hittegods', 900]]) { await ev((o) => window.__hm.scrollTo('book', o), off); await shot(k); }
// Sjöflygelns nätter: varje ny regel på en gäst vid disken
for (const [n, rule] of [[22, 'ring'], [23, 'stamp'], [24, 'pupils'], [25, 'echo'], [26, 'mirror'], [27, 'frost']]) {
  await ev((n) => { window.__hm.S.lake = n; window.__hm.startNight(n); }, n);
  await pg.waitForTimeout(600);
  if (n === 22) await shot('regelkort-ring');
  await close();
  await pg.waitForFunction(() => window.__hm.N?.phase === 'desk', null, { timeout: 20000 });
  await ev((r) => { const N = window.__hm.N; N.tubeNext = 1e9; N.darkUntil = 0; window.__hm.prov.force(r); N.doc = 'id'; }, rule);
  await pg.waitForTimeout(500);
  await shot(`natt${n}-${rule}`);
  if (rule === 'ring' || rule === 'frost') { await ev(() => { window.__hm.N.uvOn = true; }); await shot(`natt${n}-${rule}-uv`); await ev(() => { window.__hm.N.uvOn = false; }); }
  if (rule === 'echo') { await ev(() => window.__hm.prov.decide(false)); await pg.waitForTimeout(1200); await shot('eko-avslojad'); }
}
// gryningen i Sjöflygeln med ett hittat föremål
await ev(() => { const h = window.__hm; h.N.results = [{ g: h.N.guests[0], ok: true }, { g: h.N.guests[1], ok: true }]; h.G.show('dawn', { n: 27, stars: 3, results: h.N.results, pay: 60, bonus: 60, found: 'bear' }); });
await shot('gryning-hittat');
console.log(errs.length ? 'FEL:\n' + errs.join('\n') : 'inga fel', '· bilder:', i);
await br.close(); srv.close?.(); process.exit(0);
