// Logikprov för Sjöflygeln i webbläsaren: ekot, reglerna per natt, att varje icke-människa bara bryter en regel som gäller.
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const PORT = 9581 + Math.floor(Math.random() * 300);
const srv = await startServer(PORT);
const br = await chromium.launch();
const pg = await br.newPage();
const errs = []; pg.on('pageerror', (e) => errs.push(e.message));
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await pg.route('**/hollowmere.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"kod":"123456","vanner":[]}' }));
await pg.goto(`http://127.0.0.1:${PORT}/?lang=sv`);
await pg.waitForFunction(() => window.__hm?.ready, null, { timeout: 30000 });
const res = await pg.evaluate(async () => {
  const D = await import('./js/data.js'), Gm = await import('./js/guests.js');
  const fel = [], cnt = {};
  for (let n = 22; n <= 29; n++) {
    const rules = D.rulesFor(n), plan = D.nightPlan(n);
    if (rules.some((r) => !D.RULES[r])) fel.push(`natt ${n}: okänd regel`);
    for (let s = 0; s < 300; s++) {
      const { guests } = Gm.makeNight(1000 * n + s, n, rules, plan, {});
      guests.forEach((g, i) => {
        if (g.rule) { cnt[g.rule] = (cnt[g.rule] || 0) + 1; if (!rules.includes(g.rule)) fel.push(`natt ${n}: regel ${g.rule} gäller inte`); }
        if (rules.includes('echo') && i > 0) {
          const same = JSON.stringify(g.hello) === JSON.stringify(guests[i - 1].hello);
          if (g.rule === 'echo' && !same) fel.push(`natt ${n}: ekot upprepar inte`);
          if (!g.rule && same) fel.push(`natt ${n}: människa upprepar förra gästen`);
        }
        if (i === 0 && g.rule) fel.push(`natt ${n}: första gästen är inte människa`);
      });
    }
  }
  const plans = Array.from({ length: 8 }, (_, k) => D.nightPlan(22 + k));
  return { fel: [...new Set(fel)].slice(0, 12), cnt, plans, nya: [22, 23, 24, 25, 26, 27, 28, 29].map((n) => D.newRules(n).join('+')) };
});
console.log(JSON.stringify(res, null, 1));
console.log(errs.length ? 'SIDFEL ' + errs.join('; ') : 'inga sidfel');
await br.close(); srv.close?.(); process.exit(res.fel.length ? 1 : 0);
