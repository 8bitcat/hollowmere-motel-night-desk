// Prov utan nät (Apple 2.1a): alla anrop utanför den egna servern bryts. Spelet ska ändå starta och gå att spela.
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const PORT = 9600 + Math.floor(Math.random() * 300);
const srv = await startServer(PORT);
const br = await chromium.launch();
const pg = await br.newPage({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 2 });
const errs = [];
pg.on('pageerror', (e) => errs.push(e.message));
await pg.route((u) => !u.href.startsWith(`http://127.0.0.1:${PORT}/`), (r) => r.abort('internetdisconnected'));
const t0 = Date.now();
await pg.addInitScript(() => { window.__prov = 1; });
await pg.goto(`http://127.0.0.1:${PORT}/?lang=en`);
await pg.waitForFunction(() => window.__hm?.ready, null, { timeout: 15000 });
const ms = Date.now() - t0;
for (const m of ['friends', 'shop', 'more', 'rooms']) { await pg.evaluate((k) => { const G = window.__hm.G; G.queue.length = 0; G.show(k, {}); }, m); await pg.waitForTimeout(1200); await pg.evaluate(() => window.__hm.G.close()); }
await pg.evaluate(() => { const h = window.__hm; h.G.queue.length = 0; if (h.G.modal) h.G.close(); h.startNight(1); });
await pg.waitForTimeout(2500);
const ok = await pg.evaluate(() => !!window.__hm.N && ['start', 'arrive', 'desk'].includes(window.__hm.N.phase));
await pg.screenshot({ path: 'shots/utan-nat.png' });
console.log(`start utan nät: ${ms} ms · natten startar: ${ok} · sidfel: ${errs.length ? errs.join(' | ') : 'inga'}`);
await br.close(); srv.close?.();
process.exit(ok && !errs.length ? 0 : 1);
