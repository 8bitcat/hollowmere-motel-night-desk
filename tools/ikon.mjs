// Appikonen, startbilden och Game Center-bilderna i omritningens stil, ritade med spelets egna verktyg (js/kit.js,
// js/ikoner.js). Ersätter ikon.py och gc-bilder.py (dec 2026).
//   node tools/ikon.mjs        → assets/ui/appicon.png, img/ikon-256.png, Splash.imageset ×3 (kör sedan node app/tools/ikon.mjs)
//   node tools/ikon.mjs gc     → app/store/gamecenter/<namn>.png (elva stycken, 1024×1024)
// Playwright skriver PNG utan alfakanal när bilden är heltäckande (Apple tar inte emot alfa).
import { chromium } from 'playwright';
import path from 'node:path'; import fs from 'node:fs'; import { fileURLToPath } from 'node:url';
import { startServer } from './serve.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), GC = process.argv[2] === 'gc';
const PORT = 9500 + Math.floor(Math.random() * 300), srv = await startServer(PORT), br = await chromium.launch();
const pg = await br.newPage({ viewport: { width: 1024, height: 1024 } });
pg.on('pageerror', (e) => { console.log('FEL', e.message); process.exitCode = 1; });
await pg.goto(`http://127.0.0.1:${PORT}/tools/tom.html`);
await pg.setContent('<style>*{margin:0;padding:0}html,body{background:#0e1318;overflow:hidden}canvas{display:block;image-rendering:pixelated}</style>');
const spara = async (fil, w = 1024) => { fs.mkdirSync(path.dirname(path.join(ROOT, fil)), { recursive: true }); await pg.setViewportSize({ width: w, height: w }); await pg.screenshot({ path: path.join(ROOT, fil) }); console.log('✓', fil); };
// visar en 64×64-bild i storleken s, mitt på en sida som är w bred
const visa = (w, s) => pg.evaluate(([w, s]) => { document.body.replaceChildren(window.bild); window.bild.style.cssText = `position:absolute;left:${(w - s) / 2}px;top:${(w - s) / 2}px;width:${s}px;height:${s}px`; }, [w, s]);

if (!GC) {
  await pg.evaluate(async () => {
    const { Pix, ramp, mix } = await import('/js/kit.js');
    const S = 64, p = new Pix(S, S);
    // tapeten i lampans ljus: tre platta ringar, mörkast längst ut
    const L = ['#e2c274', '#b08c50', '#6e6444', '#2c4540', '#182a2a'];
    p.fill(0, 0, S, S, (x, y) => { const d = Math.hypot(x - 28, (y - 24) * 1.02), i = d < 19 ? 0 : d < 25 ? 1 : d < 31 ? 2 : d < 39 ? 3 : 4; const rand = Math.floor(x + 2) % 10 < 2; return rand ? mix(L[i], '#0e1c1c', 0.16) : L[i]; });
    // gästen: rock, krage och ansikte i skugga under hatten, bara ögonen lyser
    const g = new Pix(S, S), C = ramp('#34444e', 0.3);
    g.fill(0, 40, S, S, (x, y) => { const t = y - 40, w = Math.min(27, 9 + 18 * Math.sqrt(Math.min(1, t / 12))), dx = x - 28; if (Math.abs(dx) > w) return null; const l = -dx / w * 0.7 + (t < 5 ? 0.25 : 0); return l > 0.55 ? C[1] : l > -0.2 ? C[2] : l > -0.6 ? C[3] : C[4]; });
    g.fill(18, 38, 39, 58, (x, y) => (Math.abs(x - 28) < (58 - y) * 0.42 ? '#d9d2b4' : null));                 // skjortan
    g.fill(18, 38, 39, 60, (x, y) => { const a = Math.abs(x - 28), b = (58 - y) * 0.42; return a >= b && a < b + 4 && y > 39 ? (x < 28 ? C[0] : C[2]) : null; });   // slagen
    g.box(26, 43, 4, 4, '#c43c34'); g.box(26, 43, 4, 1, '#ea8266'); g.box(27, 47, 3, 12, '#a02c2a'); g.box(27, 47, 1, 12, '#c43c34');
    const F = ['#7c8a80', '#5a6a66', '#3f4e4e', '#2c393c', '#1f2a2e'];
    g.fill(15, 12, 42, 43, (x, y) => { const w = y < 32 ? 11.5 : 11.5 * Math.sqrt(Math.max(0, 1 - ((y - 32) / 10.5) ** 2)), dx = x - 28; if (Math.abs(dx) > w) return null; const l = -dx / 12 * 0.7 + (y - 26) / 30; return y < 22 ? F[4] : l > 0.5 ? F[0] : l > 0.18 ? F[1] : l > -0.3 ? F[2] : l > -0.6 ? F[3] : F[4]; });
    g.box(27, 29, 2, 4, F[1]); g.box(29, 29, 1, 5, F[4]); g.box(26, 33, 4, 1, F[4]);                              // näsan
    g.box(22, 37, 12, 1, '#151d20'); g.box(21, 36, 1, 1, '#151d20'); g.box(34, 36, 1, 1, '#151d20');              // ett litet leende
    for (const x of [18, 31]) { g.box(x, 23, 7, 5, '#141a1c'); g.box(x + 1, 23, 5, 5, '#ffe07a'); g.box(x, 24, 7, 3, '#ffe07a'); g.box(x + 1, 24, 5, 3, '#fff6c8'); g.box(x + 3, 23, 1, 5, '#7a1d16'); g.box(x + 1, 28, 5, 1, '#a07a30'); }
    // hatten
    const H = ramp('#5a4632', 0.34);
    g.fill(16, 3, 41, 18, (x, y) => { const dx = x - 28, w = 10.6 + (y - 4) * 0.12; if (Math.abs(dx) > w || (y < 5 && Math.abs(dx) > 8.5) || (y < 4.6 && Math.abs(dx) < 3)) return null; const l = -dx / w * 0.7 + (y < 7 ? 0.25 : 0); return l > 0.55 ? H[0] : l > 0.2 ? H[1] : l > -0.35 ? H[2] : l > -0.65 ? H[3] : H[4]; });
    g.box(16, 14, 24, 4, '#a02c2a'); g.box(16, 14, 8, 4, '#c8443a'); g.box(35, 14, 5, 4, '#6e1c1e');
    g.fill(8, 17, 48, 22, (x, y) => { const dx = Math.abs(x - 28); if (dx > 18.5 || (dx > 17 && y > 20)) return null; return y < 18 ? H[x < 30 ? 0 : 2] : y < 20 ? H[x < 36 ? 2 : 3] : H[4]; });
    g.outline('#17130f').selout(0); p.a = p.a.map((c, i) => g.a[i] || c);
    // nyckeln med den röda brickan, rum 6
    const t = new Pix(S, S), R = ['#f09074', '#d2483c', '#b8342e', '#8c2624', '#641a1c'];
    t.fill(38, 28, 60, 40, (x, y) => { const d = Math.hypot(x - 49.5, y - 34); return d < 5.6 && d > 3.2 ? (x + y < 82 ? '#f8e8a4' : x + y < 87 ? '#d0b04e' : '#8a6a28') : null; });
    t.fill(38, 36, 61, 62, (x, y) => { const hx = Math.min(x - 38, 61 - x), hy = Math.min(y - 36, 62 - y); if (hx + hy < 3.2) return null; return x < 40 || y < 38 ? R[0] : x > 59 || y > 60 ? R[4] : x > 57 ? R[3] : R[2]; });
    t.box(47, 39, 5, 3, '#2a1010'); t.box(48, 39, 3, 2, '#d0b04e');
    ['.####.', '##..##', '##....', '#####.', '##..##', '##..##', '##..##', '.####.'].forEach((r, j) => [...r].forEach((c, i) => { if (c === '#') { t.box(43 + i * 2 + 1, 43 + j * 2 + 1, 2, 2, '#701c1c'); } }));
    ['.####.', '##..##', '##....', '#####.', '##..##', '##..##', '##..##', '.####.'].forEach((r, j) => [...r].forEach((c, i) => { if (c === '#') { t.box(43 + i * 2, 43 + j * 2, 2, 2, '#fff0d8'); } }));
    t.outline('#17130f'); p.a = p.a.map((c, i) => t.a[i] || c);
    const s = document.createElement('canvas'); s.width = s.height = S; p.draw(s.getContext('2d')); window.bild = s;
  });
  await visa(1024, 1024); await spara('assets/ui/appicon.png');
  await visa(256, 256); await spara('img/ikon-256.png', 256);
  for (const n of ['', '-1', '-2']) { await visa(2732, 512); await spara(`app/ios/App/App/Assets.xcassets/Splash.imageset/splash-2732x2732${n}.png`, 2732); }
} else {
  const BILDER = { first_night: ['moon', '#22403c'], night_7: ['key', '#22403c'], night_20: ['book', '#2c4a40'], all_endings: ['star', '#6a2422'], secret_night: ['moon', '#4a1e2c'], lake_open: ['lamp', '#1e3c4e'],
    lake_done: ['key', '#1e3c4e'], register_10: ['friends', '#2a4a34'], register_all: ['trophy', '#2a4a34'], lost_found: ['gift', '#3a3428'], streak_7: ['flame', '#22403c'] };
  for (const [namn, [ik, bg]] of Object.entries(BILDER)) {
    await pg.evaluate(async ([ik, bg]) => {
      const { Pix, mix } = await import('/js/kit.js'), { ritaIkon } = await import('/js/ikoner.js');
      const S = 32, p = new Pix(S, S), M = ['#f8e8a4', '#d0b04e', '#8a6a28'];
      // tapeten, mässingsringen med ljuset uppifrån vänster och den mörka plattan med lampsken
      p.fill(0, 0, S, S, (x, y) => (Math.floor(x + 1) % 5 === 0 ? mix(bg, '#0e1318', 0.42) : mix(bg, '#0e1318', 0.3)));
      p.fill(0, 0, S, S, (x, y) => { const dx = x - 16, dy = y - 16, d = Math.hypot(dx, dy); if (d > 14.6) return null; if (d > 13.6) return '#17130f'; if (d > 11.6) { const l = -dx * 0.6 - dy * 0.8; return l > 5 ? M[0] : l > -5 ? M[1] : M[2]; } if (d > 10.8) return '#17130f'; const e = Math.hypot(dx + 2, dy + 3); return e < 5.5 ? mix(bg, '#ffe0a0', 0.3) : e < 9 ? mix(bg, '#ffe0a0', 0.14) : bg; });
      const s = document.createElement('canvas'); s.width = s.height = S; const k = s.getContext('2d'); p.draw(k); k.translate(8, 8); ritaIkon(k, ik, '#fff', bg); window.bild = s;
    }, [ik, bg]);
    await visa(1024, 1024); await spara(`app/store/gamecenter/${namn}.png`);
  }
}
await br.close(); srv.close?.();
