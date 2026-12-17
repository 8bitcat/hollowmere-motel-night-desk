// Ljudet. Filerna i audio/sfx och audio/music görs av vår lokala AI (ACE-Step + Stable Audio, ai-ljud/hm_kedja.sh).
// Saknas en fil spelas en enkel syntton i stället, så att varje tryck alltid hörs. Musik, ljud och miljöljud slås av var för sig.
const KEY = 'hollowmere.ljud';
const S = (() => { try { return { music: true, sfx: true, env: true, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { music: true, sfx: true, env: true }; } })();
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* ok */ } };
export const soundOn = () => S.sfx, musicOn = () => S.music, envOn = () => S.env;
// miljöljudet hörs bara när både «Miljöljud» och «Ljud» är på (Ljud av = tyst spel, som förut med amb_natt)
const envHors = () => S.env && S.sfx;

let ac = null, master = null, musicGain = null, ambGain = null, envGain = null;
const bufs = new Map(), missing = new Set();
const SFX = ['klick', 'oppna', 'stang', 'sida', 'fel', 'klocka', 'nyckel', 'fullt', 'lampa', 'dropp', 'telefon', 'lur', 'kamera', 'knack', 'knack_snabb', 'flimmer', 'morker', 'avslojad', 'viskning', 'steg', 'dorr', 'las', 'lugn', 'gryning', 'mynt', 'kop', 'gava', 'streak', 'rost_lag', 'rost_mellan', 'rost_fel', 'amb_natt', 'amb_korridor', 'amb_gryning', 'is_knak', 'hittat', 'uppdrag'];
const MUSIC = ['radio', 'meny', 'gryning'];

function ctxOk() {
  if (!ac) {
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      master = ac.createGain(); master.gain.value = 0.9; master.connect(ac.destination);
      musicGain = ac.createGain(); musicGain.gain.value = 0; musicGain.connect(ac.destination);
      ambGain = ac.createGain(); ambGain.gain.value = 0; ambGain.connect(ac.destination);
      envGain = ac.createGain(); envGain.gain.value = envHors() ? 1 : 0; envGain.connect(ac.destination);
    } catch { return false; }
  }
  if (ac.state === 'suspended') ac.resume().catch(() => {});
  return true;
}
async function loadBuf(path) {
  if (bufs.has(path)) return bufs.get(path);
  if (missing.has(path)) return null;
  try {
    const r = await fetch(path);
    // iPhone: Capacitors filserver svarar ljudfiler med status 0 (ok = false) fast filen kom (APPLE-FEL.md, Beacon Beat 5c97e93).
    if ((!r.ok && r.status !== 0)) throw 0;
    const ab = await r.arrayBuffer();
    if (!ab || !ab.byteLength) throw 0; // status 0 utan fil (finns inte i appen) → syntljudet
    const b = await ac.decodeAudioData(ab);
    bufs.set(path, b);
    return b;
  } catch { missing.add(path); return null; }
}
export function preload() { if (!ctxOk()) return; for (const n of SFX) loadBuf(`audio/sfx/${n}.m4a`); }

// reservljud: korta synttoner. [vågform, frekvenser, längd per ton, styrka]
const SYN = {
  is_knak: ['sawtooth', [70, 50], 0.12, 0.12], hittat: ['sine', [1046, 1318, 1568], 0.09, 0.08], uppdrag: ['triangle', [523, 784], 0.07, 0.09],
  klick: ['square', [900], 0.03, 0.05], oppna: ['triangle', [330, 440], 0.05, 0.08], stang: ['triangle', [440, 330], 0.05, 0.08], sida: ['triangle', [600, 500], 0.03, 0.05],
  fel: ['square', [140], 0.12, 0.08], klocka: ['sine', [1568, 0, 1568], 0.25, 0.12], nyckel: ['triangle', [1320, 1760, 1480], 0.05, 0.07], fullt: ['square', [180, 120], 0.06, 0.1],
  lampa: ['square', [1200], 0.02, 0.05], dropp: ['sine', [1400, 900], 0.03, 0.05], telefon: ['square', [880, 990, 880, 990, 880, 990, 880, 990], 0.05, 0.06], lur: ['square', [300], 0.03, 0.08],
  kamera: ['sawtooth', [70, 90], 0.08, 0.05], knack: ['square', [90, 0, 90, 0, 90], 0.09, 0.14], knack_snabb: ['square', [100, 0, 100, 0, 100, 0, 100], 0.05, 0.12], flimmer: ['sawtooth', [60, 0, 60, 60], 0.05, 0.05],
  morker: ['sawtooth', [80, 60, 40], 0.4, 0.09], avslojad: ['sawtooth', [466, 440, 233], 0.12, 0.08], viskning: ['sine', [300, 280], 0.2, 0.03], steg: ['square', [120, 0, 100], 0.06, 0.05],
  dorr: ['sawtooth', [200, 240, 180], 0.15, 0.04], las: ['square', [400, 200], 0.03, 0.1], lugn: ['sine', [659, 784], 0.12, 0.08], gryning: ['triangle', [523, 659, 784, 1047], 0.14, 0.1],
  mynt: ['triangle', [1568, 2093], 0.05, 0.07], kop: ['triangle', [1047, 1319, 1568], 0.08, 0.1], gava: ['triangle', [523, 784, 1047, 1568], 0.08, 0.1], streak: ['sawtooth', [220, 330, 494], 0.09, 0.07],
  rost_lag: ['square', [150, 130, 160], 0.05, 0.05], rost_mellan: ['square', [260, 300, 240], 0.05, 0.05], rost_fel: ['sawtooth', [180, 120, 200], 0.06, 0.05],
};
function synth(name, vol) {
  const d = SYN[name]; if (!d) return;
  const [type, freqs, len, gain] = d;
  freqs.forEach((f, i) => {
    if (!f) return;
    const o = ac.createOscillator(), g = ac.createGain(), t0 = ac.currentTime + i * len;
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(gain * vol, t0 + 0.005); g.gain.exponentialRampToValueAtTime(0.0008, t0 + len * 1.8);
    o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + len * 2);
  });
}
export function play(name, vol = 1, rate = 1) {
  if (!S.sfx || !ctxOk()) return;
  const b = bufs.get(`audio/sfx/${name}.m4a`);
  if (!b) { loadBuf(`audio/sfx/${name}.m4a`); synth(name, vol); return; }
  const src = ac.createBufferSource(), g = ac.createGain();
  src.buffer = b; src.playbackRate.value = rate; g.gain.value = vol;
  src.connect(g); g.connect(master); src.start();
}
// figurens röst när texten skrivs fram: ett kort mummel i figurens tonläge
let lastBlip = 0;
export function blip(pitch = 'mellan') {
  if (!S.sfx || !ctxOk()) return;
  const now = performance.now();
  if (now - lastBlip < 70) return;
  lastBlip = now;
  const f = ({ lag: 150, mellan: 250, fel: 120 })[pitch] || 250;
  const o = ac.createOscillator(), g = ac.createGain(), t0 = ac.currentTime;
  o.type = pitch === 'fel' ? 'sawtooth' : 'square'; o.frequency.value = f * (0.9 + Math.random() * 0.25);
  g.gain.setValueAtTime(0.028, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.05);
  o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + 0.06);
}

// musik och bakgrundsljud: en slinga i taget av varje, mjuk övergång
const loops = { music: { name: null, src: null, gain: () => musicGain, vol: 0.34 }, amb: { name: null, src: null, gain: () => ambGain, vol: 0.3 } };
async function setLoop(kind, name, path) {
  const L = loops[kind];
  if (L.name === name) return;
  L.name = name;
  if (!ctxOk()) return;
  const g = L.gain(), t = ac.currentTime;
  g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, 0.25);
  const old = L.src; L.src = null;
  if (old) setTimeout(() => { try { old.stop(); } catch { /* ok */ } }, 900);
  if (!name) return;
  const b = await loadBuf(path);
  if (!b || L.name !== name) return;
  const src = ac.createBufferSource(); src.buffer = b; src.loop = true; src.connect(g);
  src.start(ac.currentTime + 0.6); L.src = src;
  const on = kind === 'music' ? S.music : S.sfx;
  g.gain.setTargetAtTime(on ? L.vol : 0, ac.currentTime + 0.6, 0.5);
}
export const music = (name) => setLoop('music', name, `audio/music/${name}.m4a`);
// receptionens radio: motellmelodin genom ett bandpassfilter (låter som en dålig radio), lägre volym
let radioOn = false, band = null;
export function radio(on) {
  radioOn = !!on;
  if (!ctxOk()) return;
  if (!band) { band = ac.createBiquadFilter(); band.type = 'bandpass'; band.frequency.value = 1400; band.Q.value = 0.9; band.connect(ac.destination); }
  try { musicGain.disconnect(); } catch { /* ok */ }
  musicGain.connect(radioOn ? band : ac.destination);
  loops.music.vol = radioOn ? 0.22 : 0.34;
  if (radioOn) music('radio');
}
export const ambience = (name) => setLoop('amb', name, `audio/sfx/${name}.m4a`);
export function setMusic(on) { S.music = !!on; persist(); if (ac) musicGain.gain.setTargetAtTime(on && loops.music.src ? loops.music.vol : 0, ac.currentTime, 0.2); }
export function setSfx(on) { S.sfx = !!on; persist(); if (ac) ambGain.gain.setTargetAtTime(on && loops.amb.src ? loops.amb.vol : 0, ac.currentTime, 0.2); envChanged(); }
export function setEnv(on) { S.env = !!on; persist(); envChanged(); }

// ---------- miljöljud: slingor under allt annat, på en egen kanal (Carls val 16 dec: sorl från en hotellobby i stället
// för menymusiken på hemskärmen, med neonskylten och sjön ovanpå). Varje lagers gain räknas från filens ljudstyrka
// (LUFS), så att lagret hamnar på sin nivå under effekterna: lobbyn −12 dB, sjön −16 dB och neonen −18 dB (ENV_V mätt med
// tools/prov-mix.mjs, BESLUT.md 17 dec). Filer med sonniss: true får inte spridas som lösa filer och finns bara i
// App Store-bygget (.gitignore, app/paket.mjs). Saknas en fil tar lagret nästa kandidat eller hoppas över.
// Gain för ett lager på 0 dB med en fil på −23,1 LUFS. Startvärdet 0,3 gav lobbyn 23 dB under effekterna (spelets
// effekter är starka, medianen −13 dB i provet), så den höjdes till 1,1 (+11,3 dB) för att nå målet 12 dB.
export const ENV_V = 1.1;
const ENV = {
  home: [
    // lobbyn: den egna inspelningen (CC0) eller Sonniss-lobbyn vid hissen, slumpas varje gång man kommer till hemskärmen.
    // hotell_lobby mäter −18,0 LUFS men lät 1,5 dB starkare i spelet (tätt sorl utan pauser), så den räknas som −16,5.
    { id: 'lobby', db: 0, in: 2, slump: true, val: [{ f: 'hotell-lobby-1', lufs: -23.1 }, { f: 'hotell_lobby', lufs: -16.5, sonniss: true }] },
    { id: 'sjo', db: -4, in: 2, val: [{ f: 'sjo_kvall', lufs: -18.1, sonniss: true }] },
    { id: 'neon', db: -6, in: 2, val: [{ f: 'motell_neon', lufs: -18.0 }] },
  ],
};
const envPath = (f) => `audio/miljo/${f}.m4a`;
const envLayers = new Map();   // id → { src, g, f, v }
let envName = null, envGen = 0;
export async function miljo(name) {
  if (envName === name) return;
  envName = name;
  const gen = ++envGen;
  if (!ctxOk()) return;
  // tona ut det som spelar (1,5 s) och släpp bufferten (lobbyn är 77 MB avkodad), om nästa läge inte har samma fil
  const nya = new Set((ENV[name] || []).flatMap((l) => l.val.map((v) => v.f)));
  for (const [id, L] of envLayers) {
    const t = ac.currentTime;
    L.g.gain.cancelScheduledValues(t); L.g.gain.setValueAtTime(L.g.gain.value, t); L.g.gain.linearRampToValueAtTime(0, t + 1.5);
    setTimeout(() => { try { L.src.stop(); } catch { /* ok */ } if (!nya.has(L.f) && ![...envLayers.values()].some((x) => x.f === L.f)) bufs.delete(envPath(L.f)); }, 1700);
    envLayers.delete(id);
  }
  envChanged();
  // lagren laddas samtidigt; varje lager startar när dess fil är avkodad
  await Promise.all((ENV[name] || []).map(async (lager) => {
    const kand = lager.slump && Math.random() < 0.5 ? [...lager.val].reverse() : lager.val;
    for (const v of kand) {
      const b = await loadBuf(envPath(v.f));
      if (gen !== envGen) return;
      if (!b) continue;
      const src = ac.createBufferSource(), g = ac.createGain(), t = ac.currentTime + 0.05;
      const vol = ENV_V * 10 ** ((lager.db - 23.1 - v.lufs) / 20);
      src.buffer = b; src.loop = true; src.connect(g); g.connect(envGain);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + lager.in);
      src.start(t, Math.random() * b.duration);   // slumpat ställe i slingan, så att den inte låter likadant varje gång
      envLayers.set(lager.id, { src, g, f: v.f, v: vol });
      return;
    }
  }));
}
// «Miljöljud» eller «Ljud» ändrat: kanalen tonas. På hemskärmen ersätter miljöljudet både menymusiken och natten
// utanför (amb_natt, som sjön och neonen nu står för); är miljöljudet av kommer båda tillbaka som förut.
function envChanged() {
  if (ac) envGain.gain.setTargetAtTime(envHors() ? 1 : 0, ac.currentTime, 0.2);
  if (envName === 'home') { music(envHors() ? null : 'meny'); ambience(envHors() ? null : 'amb_natt'); }
}
// iOS: ljudet får starta först efter ett tryck
export function unlock() { if (ctxOk()) preload(); }
document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) ac.suspend().catch(() => {}); else ac.resume().catch(() => {}); });
export const _sound = {
  SFX, MUSIC, ENV,
  nodes: () => ({ ac, master, musicGain, ambGain, envGain }),
  env: () => ({ name: envName, on: envHors(), lager: [...envLayers].map(([id, L]) => ({ id, f: L.f, v: L.v, gain: L.g.gain.value })) }),
  envNodes: () => Object.fromEntries([...envLayers].map(([id, L]) => [id, L.g])),
  music: () => loops.music.name,
  amb: () => loops.amb.name,
};
