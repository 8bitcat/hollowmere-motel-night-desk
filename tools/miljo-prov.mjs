// Prov för miljöljudet på hemskärmen (Carls ja på «Slingor att godkänna» 16 dec): lobbyn, sjön och neonen.
// Två lägen: «bygge» (alla filer finns, som App Store-bygget) och «paket» (Sonniss-filerna saknas, som webben och
// självuppdateringen). Kollar att lagren startar, att lobbyn slumpas mellan de två inspelningarna, att natten tystar
// miljöljudet, att reglagen Miljöljud och Ljud styr det (menymusiken kommer tillbaka när det är av), att filerna
// laddas med iPhones status 0, och att Sonniss-filerna inte kan hamna i repot.
//   node tools/miljo-prov.mjs
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { startServer } from './serve.mjs';
const PORT = 9800 + Math.floor(Math.random() * 150);
const srv = await startServer(PORT);
let br; try { br = await chromium.launch({ channel: 'chrome', args: ['--autoplay-policy=no-user-gesture-required'] }); } catch { br = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }); }
let fel = 0;
const koll = (ok, t) => { console.log((ok ? '✓ ' : '✗ ') + t); if (!ok) fel++; };
const SONNISS = ['hotell_lobby', 'sjo_kvall'];
const vanta = (pg, ms) => pg.waitForTimeout(ms);

async function lage(namn, utanSonniss) {
  console.log(`\n— ${namn}`);
  const ctx = await br.newContext({ viewport: { width: 390, height: 844 } });
  for (const u of ['**/stats.8bitcat.io/**', '**/hollowmere.8bitcat.io/**', '**/appar.8bitcat.io/**', '**/8bitcat.github.io/**']) await ctx.route(u, (r) => r.fulfill({ status: 204, body: '' }));
  if (utanSonniss) await ctx.route(/audio\/miljo\/(hotell_lobby|sjo_kvall)\.m4a/, (r) => r.fulfill({ status: 404, body: '' }));
  const pg = await ctx.newPage();
  const sidfel = []; pg.on('pageerror', (e) => sidfel.push(String(e)));
  // som iPhone: status 0 och ok = false för ljudfiler, tomt svar när filen saknas
  await pg.addInitScript(() => {
    const f = window.fetch.bind(window);
    window.fetch = async (u, o) => { const r = await f(u, o); if (!/audio\/.+\.m4a/.test(String(u))) return r; const tom = !r.ok; return { ok: false, status: 0, arrayBuffer: async () => (tom ? new ArrayBuffer(0) : r.arrayBuffer()) }; };
  });
  await pg.goto(`http://127.0.0.1:${PORT}/?lang=sv`);
  await pg.waitForFunction(() => window.__hm?.ready, null, { timeout: 30000 });
  await pg.evaluate(() => { localStorage.removeItem('hollowmere.ljud'); window.__hm.goHome(); });
  await pg.mouse.click(5, 5);
  const env = () => pg.evaluate(async () => (await import('/js/sound.js'))._sound.env());
  const antal = utanSonniss ? 2 : 3;
  await pg.evaluate(async () => { window.__snd = await import('/js/sound.js'); });
  // väntar tills lobbyn och minst k lager spelar (lobbyn är 219 s och avkodas sist)
  const klara = (k = antal) => pg.waitForFunction((k) => { const l = window.__snd._sound.env().lager; return l.length >= k && l.some((x) => x.id === 'lobby'); }, k, { timeout: 20000 });
  await klara(); await vanta(pg, 2600);
  console.log('  ljudmotorn:', await pg.evaluate(async () => (await import('/js/sound.js'))._sound.nodes().ac?.state));
  const mus = () => pg.evaluate(async () => (await import('/js/sound.js'))._sound.music());
  let e = await env();
  koll(e.name === 'home' && e.on, `hemskärmen spelar miljöljud (läge ${e.name}, på ${e.on})`);
  const ids = e.lager.map((l) => l.id).sort().join(',');
  koll(ids === (utanSonniss ? 'lobby,neon' : 'lobby,neon,sjo'), `lagren: ${e.lager.map((l) => `${l.id}=${l.f} (gain ${l.v.toFixed(3)})`).join(', ')}`);
  koll(e.lager.every((l) => l.gain > l.v * 0.9), `alla lager har tonat in till sin nivå (${e.lager.map((l) => `${l.id} ${l.gain.toFixed(3)}/${l.v.toFixed(3)}`).join(', ')})`);
  const amb = () => pg.evaluate(() => window.__snd._sound.amb());
  koll((await mus()) === null && (await amb()) === null, 'ingen menymusik och ingen amb_natt under lobbyn');
  // lobbyn slumpas: tio varv natt → hem
  const lobby = new Set([e.lager.find((l) => l.id === 'lobby')?.f]);
  let tyst = true;
  for (let i = 0; i < 10; i++) {
    await pg.evaluate(() => window.__hm.startNight(3)); await vanta(pg, 250);
    const n = await env(); if (n.name !== null || n.lager.length || (await amb()) !== 'amb_natt') tyst = false;
    await pg.evaluate(() => { window.__hm.G.modal = null; window.__hm.goHome(); }); await klara(1);
    lobby.add((await env()).lager.find((l) => l.id === 'lobby')?.f);
  }
  koll(tyst, 'natten stänger av miljöljudet och har amb_natt som förut');
  koll(utanSonniss ? lobby.size === 1 && lobby.has('hotell-lobby-1') : lobby.size === 2, `lobbyn slumpas: ${[...lobby].join(', ')}`);
  // reglagen
  await pg.evaluate(async () => (await import('/js/sound.js')).setEnv(false)); await vanta(pg, 600);
  e = await env(); let n = await pg.evaluate(async () => (await import('/js/sound.js'))._sound.nodes().envGain.gain.value);
  koll(!e.on && n < 0.1 && (await mus()) === 'meny' && (await amb()) === 'amb_natt', `Miljöljud av: kanalen tyst (${n.toFixed(3)}), menymusiken och amb_natt tillbaka`);
  await pg.evaluate(async () => (await import('/js/sound.js')).setEnv(true)); await vanta(pg, 600);
  n = await pg.evaluate(async () => (await import('/js/sound.js'))._sound.nodes().envGain.gain.value);
  koll(n > 0.9 && (await mus()) === null && (await amb()) === null, 'Miljöljud på: kanalen hörs, menymusiken och amb_natt tystnar');
  await pg.evaluate(async () => (await import('/js/sound.js')).setSfx(false)); await vanta(pg, 600);
  e = await env();
  koll(!e.on && (await mus()) === 'meny', 'Ljud av tystar miljöljudet också');
  await pg.evaluate(async () => (await import('/js/sound.js')).setSfx(true)); await vanta(pg, 300);
  const sparat = await pg.evaluate(() => JSON.parse(localStorage.getItem('hollowmere.ljud') || '{}'));
  koll(sparat.env === true, 'valet sparas');
  // reglaget syns i inställningarna
  await pg.evaluate(() => { window.__hm.G.show('settings'); }); await vanta(pg, 400);
  await pg.screenshot({ path: `shots/miljo-installningar-${utanSonniss ? 'paket' : 'bygge'}.png` });
  koll(sidfel.length === 0, `inga fel i sidan${sidfel.length ? ': ' + sidfel.join(' | ') : ''}`);
  await ctx.close();
}
await lage('bygge (alla fyra filerna, som App Store-bygget)', false);
await lage('paket (utan Sonniss-filerna, som webben och självuppdateringen)', true);
await br.close(); srv.close();

console.log('\n— repot');
const ignor = SONNISS.map((f) => { try { execFileSync('git', ['check-ignore', '-q', `audio/miljo/${f}.m4a`]); return true; } catch { return false; } });
koll(ignor.every(Boolean), 'Sonniss-filerna står i .gitignore');
const sparade = execFileSync('git', ['ls-files', 'audio/miljo'], { encoding: 'utf8' });
koll(!SONNISS.some((f) => sparade.includes(f)), 'ingen Sonniss-fil är incheckad');
console.log(fel ? `\n${fel} fel` : '\n0 fel');
process.exit(fel ? 1 : 0);
