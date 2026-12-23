// Bara läsning: jämför App Store-bilderna på versionen med filerna i app/store/skarmbilder (md5, ordning, COMPLETE).
//   node app/tools/asc-bildkoll.mjs 1.4     → skriver de språk som skiljer sig (de byts med asc-app.mjs bilder --om --sprak …)
import fs from 'fs'; import crypto from 'crypto'; import path from 'path'; import { fileURLToPath } from 'url';
const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), src = fs.readFileSync(path.join(APP, 'tools', 'asc-gamecenter.mjs'), 'utf8');
const ISS = src.match(/ISS = '([^']+)'/)[1], KID = src.match(/KID = '([^']+)'/)[1], key = fs.readFileSync(`C:/Users/palss/Downloads/AuthKey_${KID}.p8`, 'utf8');
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const jwt = () => { const n = Math.floor(Date.now() / 1000), t = `${b64({ alg: 'ES256', kid: KID, typ: 'JWT' })}.${b64({ iss: ISS, iat: n - 60, exp: n + 1100, aud: 'appstoreconnect-v1' })}`; return `${t}.${crypto.sign('sha256', Buffer.from(t), { key, dsaEncoding: 'ieee-p1363' }).toString('base64url')}`; };
let kvot = '';
const get = async (p, v = 0) => {
  const r = await fetch('https://api.appstoreconnect.apple.com' + p, { headers: { Authorization: `Bearer ${jwt()}` } }); kvot = r.headers.get('x-rate-limit') || kvot;
  if (r.status === 429 && v < 60) { await new Promise((ok) => setTimeout(ok, 120000)); return get(p, v + 1); }
  if (!r.ok) throw new Error(`${p} ${r.status} ${(await r.text()).slice(0, 300)}`); return r.json();
};
const MAPP = { 'en-US': 'en', sv: 'sv', 'de-DE': 'de', 'fr-FR': 'fr', 'es-ES': 'es', it: 'it', 'pt-BR': 'pt', 'nl-NL': 'nl', no: 'nb', da: 'da', fi: 'fi', pl: 'pl', tr: 'tr', id: 'id', cs: 'cs' };
const TYP = { APP_IPHONE_67: 'iphone69', APP_IPHONE_65: 'iphone65', APP_IPAD_PRO_3GEN_129: 'ipad' };
const v = (await get(`/v1/apps/6846996020/appStoreVersions?filter[versionString]=${process.argv[2]}&filter[platform]=IOS`)).data[0];
console.log(`${v.attributes.versionString} ${v.attributes.appStoreState} ${v.attributes.releaseType}`);
const om = [];
for (const l of (await get(`/v1/appStoreVersions/${v.id}/appStoreVersionLocalizations?limit=50`)).data) {
  const loc = l.attributes.locale, mapp = path.join(APP, 'store', 'skarmbilder', MAPP[loc] || '?'), j = await get(`/v1/appStoreVersionLocalizations/${l.id}/appScreenshotSets?include=appScreenshots&limit=50&limit[appScreenshots]=10`), rad = [];
  const finns = new Set();
  for (const s of j.data) {
    const pre = TYP[s.attributes.screenshotDisplayType]; finns.add(pre);
    const har = (s.relationships.appScreenshots.data || []).map((x) => j.included.find((i) => i.id === x.id)).map((x) => (x.attributes.assetDeliveryState?.state === 'COMPLETE' ? x.attributes.sourceFileChecksum : x.attributes.assetDeliveryState?.state));
    const vill = fs.readdirSync(mapp).filter((f) => f.startsWith(pre + '-')).sort().map((f) => crypto.createHash('md5').update(fs.readFileSync(path.join(mapp, f))).digest('hex'));
    const lika = har.filter((h, i) => h === vill[i]).length; rad.push(`${pre} ${lika}/${vill.length}${har.length !== vill.length ? ` (har ${har.length})` : ''}`); if (lika !== vill.length || har.length !== vill.length) om.push(loc);
  }
  for (const pre of Object.values(TYP)) if (!finns.has(pre) && fs.readdirSync(mapp).some((f) => f.startsWith(pre + '-'))) { rad.push(`${pre} saknas`); om.push(loc); }
  console.log(`${loc.padEnd(6)} ${rad.join(', ')} | nyheter: ${(l.attributes.whatsNew || 'SAKNAS').split('\n')[0]}`);
}
console.log('kvot:', kvot); console.log(om.length ? `OM ${[...new Set(om)].join(',')}` : 'ALLA BILDER RÄTT');
