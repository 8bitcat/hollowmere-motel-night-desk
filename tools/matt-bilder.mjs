// Lobbyn och disken på tre skärmmått → tools/out/omritning/matt-<namn>-<vy>.png
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const PORT = 9600 + Math.floor(Math.random() * 300), srv = await startServer(PORT), br = await chromium.launch(), fel = [];
await Promise.all([['se', 375, 667, 2], ['max', 440, 956, 3], ['ipad', 820, 1180, 2]].map(async ([n, width, height, deviceScaleFactor]) => {
  const pg = await br.newPage({ viewport: { width, height }, deviceScaleFactor }); pg.on('pageerror', (e) => fel.push(n + e));
  await pg.goto(`http://127.0.0.1:${PORT}/`); await pg.waitForTimeout(5000);
  await pg.evaluate(() => { window.__hm?.G && (window.__hm.G.modal = null, window.__hm.G.go('home')); }); await pg.waitForTimeout(600);
  await pg.screenshot({ path: `tools/out/omritning/matt-${n}-hem.png` });
  await pg.evaluate(async () => { const m = await import('/js/night.js'); m.startNight(9); }); await pg.waitForTimeout(6000);
  await pg.screenshot({ path: `tools/out/omritning/matt-${n}-natt.png` });
}));
console.log(fel.length ? fel : 'inga sidfel'); await br.close(); process.exit(0);
