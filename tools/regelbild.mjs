// m12: bilder av alla 25 regelkort (rätt och fel) i shots/forslag/regel-<regel>.png, för att granska bilderna.
//   node tools/regelbild.mjs
import { createRequire } from 'node:module';
import path from 'node:path'; import fs from 'node:fs'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { chromium } = createRequire(ROOT + '/')('playwright');
const { startServer } = await import('file:///' + ROOT.replace(/\\/g, '/') + '/tools/serve.mjs');
const OUT = path.join(ROOT, 'shots', 'forslag'); fs.mkdirSync(OUT, { recursive: true });
const PORT = 9960 + Math.floor(Math.random() * 30), srv = await startServer(PORT);
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const pg = await br.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
const errs = []; pg.on('pageerror', (e) => errs.push(e.message));
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await pg.addInitScript(() => { globalThis.__ovf = new Set(); localStorage.setItem('hollowmere.save', JSON.stringify({ v: 1, night: 3, done: { 1: 1, 2: 1 }, seen: { guide: 1, wn: '1.2' } })); });
await pg.goto(`http://127.0.0.1:${PORT}/?lang=${process.env.LANG_ID || 'sv'}&notch=1`);
await pg.waitForFunction(() => window.__hm?.ready);
const rules = await pg.evaluate(async () => Object.keys((await import('/js/data.js')).RULES));
for (const k of rules) {
  await pg.evaluate((k) => { const G = window.__hm.G; G.queue.length = 0; G.modal = null; G.show('rulecard', { rules: [k], n: 25, one: true }); }, k);
  await pg.waitForTimeout(150);
  await pg.screenshot({ path: path.join(OUT, `regel-${k}.png`), clip: { x: 0, y: 150, width: 390, height: 520 } });
}
console.log(rules.length, 'regelkort', errs.length ? 'FEL ' + errs.join(' | ') : 'inga sidfel', [...await pg.evaluate(() => [...globalThis.__ovf])].join(' | '));
await br.close(); srv.close?.(); process.exit(errs.length ? 1 : 0);
