// Snabbprov: laddar spelet och skriver ut fel. node tools/ladda.mjs [query]
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const PORT = 9481 + Math.floor(Math.random() * 300);
const srv = await startServer(PORT);
const br = await chromium.launch();
const pg = await br.newPage({ viewport: { width: 393, height: 852 } });
const errs = [];
pg.on('console', (m) => { if (m.type() === 'error' && !/404/.test(m.text())) errs.push(m.text()); });
pg.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message + ' ' + (e.stack || '').split('\n').slice(0, 3).join(' | ')));
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await pg.route('**/hollowmere.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"kod":"123456","vanner":[]}' }));
await pg.goto(`http://127.0.0.1:${PORT}/?lang=sv&${process.argv[2] || ''}`);
await pg.waitForTimeout(3000);
console.log('ready', await pg.evaluate(() => !!window.__hm?.ready));
console.log(errs.join('\n') || 'inga fel');
await br.close(); srv.close?.(); process.exit(0);
