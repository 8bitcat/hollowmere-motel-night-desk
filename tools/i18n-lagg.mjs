// Lägger in nya översättningar i js/i18n/<id>.js och tar bort texter som inte finns längre.
//   node tools/i18n-lagg.mjs tools/i18n/ny-1.json
// Filen: { "_ta_bort": [engelska nycklar], "_satt": { id: { nyckel: text } }, "<id>": { "engelsk text": "översättning" } }
// Skriver om varje språkfil som `export default { … }` med samma rubrikrad. Kör sedan node tools/i18n-ut.mjs.
import fs from 'fs';
const ny = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const bort = new Set(ny._ta_bort || []);
for (const f of fs.readdirSync('js/i18n').filter((x) => x.endsWith('.js')).sort()) {
  const id = f.replace('.js', ''), src = fs.readFileSync('js/i18n/' + f, 'utf8');
  const head = src.slice(0, src.indexOf('export default'));
  const T = (await import(`../js/i18n/${f}?${Date.now()}`)).default;
  let n = 0, b = 0;
  for (const k of Object.keys(T)) if (bort.has(k)) { delete T[k]; b++; }
  for (const [k, v] of Object.entries({ ...(ny[id] || {}), ...((ny._satt || {})[id] || {}) })) { T[k] = v; n++; }
  fs.writeFileSync('js/i18n/' + f, head + 'export default ' + JSON.stringify(T, null, 2) + ';\n');
  console.log(`${id}: +${n} −${b}`);
}
