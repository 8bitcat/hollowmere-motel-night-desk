// Ritningens fart: ms per bildruta (medel och sämsta 5 %) på startskärmen, vid disken och i gästboken. node tools/fart.mjs
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const PORT = 9600 + Math.floor(Math.random() * 300), srv = await startServer(PORT), br = await chromium.launch();
const pg = await br.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 });
await pg.addInitScript(() => { const o = window.requestAnimationFrame.bind(window); window.__ms = []; window.requestAnimationFrame = (f) => o((t) => { const a = performance.now(); f(t); window.__ms.push(performance.now() - a); }); });
const t0 = Date.now(); await pg.goto(`http://127.0.0.1:${PORT}/?prov=1`); await pg.waitForFunction(() => window.__hm?.G?.screen === 'home', null, { timeout: 30000 }).catch(() => {});
console.log('start', Date.now() - t0, 'ms');
const mat = async (n) => { await pg.evaluate(() => { window.__ms.length = 0; }); await pg.waitForTimeout(4000); const m = (await pg.evaluate(() => window.__ms)).sort((a, b) => a - b); console.log(n, 'rutor', m.length, 'medel', (m.reduce((a, b) => a + b, 0) / m.length).toFixed(2), 'p95', m[Math.floor(m.length * 0.95)]?.toFixed(2)); };
await mat('hem'); await pg.evaluate(() => { window.__hm.G.go('book'); }); await mat('bok');
await pg.evaluate(async () => { const n = await import('/js/night.js'); n.startNight(9); }); await pg.waitForTimeout(1500); await mat('natt');
await br.close(); srv.close?.(); process.exit(0);
