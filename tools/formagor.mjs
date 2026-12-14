// Hollowmere: kollar App ID:t och slår på push via App Store Connect API (kopia av School Tycoons formagor.mjs).
// Utan PUSH_NOTIFICATIONS på App ID:t avvisas bygget med ITMS-90163.
//   node tools/formagor.mjs
import fs from 'fs';
import crypto from 'crypto';
const ISS = '08e19ca3-bbeb-4a09-8096-06f1e3eb6e4b', KID = '94H7H2CY53';
const p8 = fs.readFileSync('C:/Users/palss/Downloads/AuthKey_94H7H2CY53.p8', 'utf8');
const b64 = (o) => Buffer.from(typeof o === 'string' ? o : JSON.stringify(o)).toString('base64url');
const jwt = () => { const now = Math.floor(Date.now() / 1000); const h = b64({ alg: 'ES256', kid: KID, typ: 'JWT' }), p = b64({ iss: ISS, iat: now, exp: now + 600, aud: 'appstoreconnect-v1' }); return `${h}.${p}.${crypto.sign('sha256', Buffer.from(`${h}.${p}`), { key: p8, dsaEncoding: 'ieee-p1363' }).toString('base64url')}`; };
async function asc(method, p, body) {
  const r = await fetch('https://api.appstoreconnect.apple.com' + p, { method, headers: { Authorization: `Bearer ${jwt()}`, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const t = await r.text(); if (!r.ok) throw new Error(`${method} ${p} → ${r.status}: ${t.slice(0, 3000)}`); return t ? JSON.parse(t) : null;
}
const BUNDLE = 'io.eightbitcat.hollowmere', FORMAGOR = ['PUSH_NOTIFICATIONS', 'GAME_CENTER'];
const bid = (await asc('GET', `/v1/bundleIds?filter[identifier]=${BUNDLE}`)).data.find((d) => d.attributes.identifier === BUNDLE);
if (!bid) { console.log(`✗ App ID ${BUNDLE} SAKNAS – skapas av ny-app.mjs, inte här`); process.exit(1); }
console.log(`✓ App ID ${BUNDLE}`);
const las = async () => (await asc('GET', `/v1/bundleIds/${bid.id}/bundleIdCapabilities`)).data.map((x) => x.attributes.capabilityType);
const har = await las();
for (const typ of FORMAGOR) {
  if (har.includes(typ)) { console.log(`  ✓ ${typ}`); continue; }
  try { await asc('POST', '/v1/bundleIdCapabilities', { data: { type: 'bundleIdCapabilities', attributes: { capabilityType: typ }, relationships: { bundleId: { data: { type: 'bundleIds', id: bid.id } } } } }); console.log(`  + ${typ}`); }
  catch (e) { console.log(`  ✗ ${typ}: ${e.message}`); }
}
console.log('  förmågor nu:', (await las()).join(', '));
const app = (await asc('GET', `/v1/apps?filter[bundleId]=${BUNDLE}`)).data[0];
console.log('appen i ASC:', app ? `${app.id} ${app.attributes.name} (${app.attributes.primaryLocale})` : 'SAKNAS');
