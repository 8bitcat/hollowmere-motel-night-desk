// Prov (ljudfelet på iPhone, 16 dec): Capacitors filserver svarar ljudfiler med status 0 och ok = false fast filen kom.
// Provet gör likadant med fetch i sidan och kollar att alla ljudfiler i audio/ ändå avkodas, att en saknad fil
// och ett tomt svar med status 0 ger syntljudet, och att musiken startar.
//   node tools/ljud-prov.mjs [--vanlig]   (--vanlig = utan status 0-låtsaset, som webben)
import { chromium } from 'playwright';
import fs from 'node:fs';
import { startServer } from './serve.mjs';
const vanlig = process.argv.includes('--vanlig');
const PORT = 9500 + Math.floor(Math.random() * 300);
const srv = await startServer(PORT);
const br = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
const ctx = await br.newContext();
await ctx.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
const pg = await ctx.newPage();
await pg.addInitScript((vanlig) => {
  window.__avkodat = 0; window.__status0 = 0; window.__url = new Set(); window.__medFil = 0;
  const dec = BaseAudioContext.prototype.decodeAudioData;
  BaseAudioContext.prototype.decodeAudioData = function (...a) { return dec.apply(this, a).then((b) => { window.__avkodat++; return b; }); };
  const f = window.fetch.bind(window);
  window.fetch = async (u, o) => {
    const r = await f(u, o);
    if (!/audio\/.+\.m4a/.test(String(u))) return r;
    window.__url.add(String(u).replace(/^.*?(audio\/)/, '$1'));
    if (r.ok) window.__medFil++;
    if (vanlig) return r;
    window.__status0++;
    // som iPhone: status 0, ok = false. Finns inte filen kommer ett tomt svar, också med status 0.
    const tom = !r.ok;
    return { ok: false, status: 0, arrayBuffer: async () => (tom ? new ArrayBuffer(0) : r.arrayBuffer()) };
  };
}, vanlig);
await pg.goto(`http://127.0.0.1:${PORT}/?lang=sv`);
await pg.waitForFunction(() => window.__hm?.ready, null, { timeout: 30000 });
const sfxFiler = fs.readdirSync('audio/sfx').filter((f) => f.endsWith('.m4a')).map((f) => 'audio/sfx/' + f);
const filer = sfxFiler.length;
const res = await pg.evaluate(async () => {
  const s = await import('/js/sound.js');
  s.unlock();
  await new Promise((r) => setTimeout(r, 4000));
  const efter1 = window.__avkodat;
  s.music('meny');
  await new Promise((r) => setTimeout(r, 2500));
  return { sfx: efter1, totalt: window.__avkodat, status0: window.__status0, namn: s._sound.SFX.length, url: [...window.__url], medFil: window.__medFil };
});
await br.close(); srv.close();
let fel = 0;
const koll = (ok, t) => { console.log((ok ? '✓ ' : '✗ ') + t); if (!ok) fel++; };
koll(vanlig || res.status0 > 0, `fetch svarade med status 0 (${res.status0} gånger)${vanlig ? ' – vanligt läge' : ''}`);
const finns = res.url.filter((u) => fs.existsSync(u));
koll(sfxFiler.every((u) => res.url.includes(u)), `alla ${filer} ljudeffekter i audio/sfx hämtades (${res.namn - filer} namn saknar fil och spelas som synt)`);
koll(res.url.includes('audio/music/meny.m4a'), 'musiken meny.m4a hämtades');
koll(res.totalt === res.medFil && finns.length === filer + 1, `avkodade: ${res.totalt} av ${res.medFil} hämtningar med fil (${finns.length} olika filer; ${res.url.length - finns.length} saknade gav tomt svar → synt)`);
console.log(fel ? `${fel} fel` : '0 fel');
process.exit(fel ? 1 : 0);
