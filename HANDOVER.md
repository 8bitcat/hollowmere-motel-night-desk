# Överlämning Hollowmere – avslutande: 1.3 ute, p4 (PPO) och Stormnatten hos Apple (2026-12-18 kväll)

## Läget nu

| | Läge |
|---|---|
| App Store | **1.3** (bygge 5) och paketköpet `motel` ($9.99) godkända och ute 18 dec (inskick 86390226) |
| PPO-test (p4) | Experiment 8981e2b5-fd8e-48ea-a1fb-43e1a9d9d36e «Skarmbilder: avslojandena forst (dec 2026)», variant «Avslojandena forst» (d1cd25e4), 6 bilder en-US + sv, 50 % trafik. Inskick 06d48668-ca15-4b02-82a6-316f24786ede, WAITING_FOR_REVIEW. Ej startat |
| App Store-händelse | «Stormnatten 2027» (6849164475, SPECIAL_EVENT). Publiceras 23 jan och pågår 6–20 feb. Inskick a7105f5a-7c68-4ac3-9f04-eb9b90f8646a, WAITING_FOR_REVIEW. 15 språk, 174 länder utan Kina |
| Självuppdatering | **1.3.6** ute (Pages, sha256 52ad4d41…) |
| Servern | hollowmere.8bitcat.io, version b1927f7b. Servertestet 65/65 |
| Rapporten | https://kingensdator.taildec823.ts.net/rapport/hollowmere-motel-night-desk/ – 31/32 klara, p6 hoppad, p4 väntar |
| Byggkön och grafikkortet | Inget jobb i kön, ingen vakt eller loop och inget bakgrundsskal i sessionen |

## Klart (rapportens förslag)

- **UX, spelmoment, animationer och försäljning:** u1–u6, m1/m4/m6/m7/m10/m12, a1–a7, p1–p3 och p5 är byggda. Paketköpet och What's New ingår i 1.3.
- **s1** oändligt nattskift (i 1.3).
- **s5** rummen (1.3.1).
- **s2** korridorkameran (1.3.2).
- **s3** svara rum 6 och det dolda sjätte slutet (1.3.3).
- **s6** stormnatten 6–20 feb med dubbel lön en gång per dag (1.3.4), plus App Store-händelsen.
- **s7** arkivet: tolv brev och tidningsurklipp bakom hittegodset (1.3.5).
- **s4** skicka en gäst till en vän, med servervägarna `/gast`, `/gaster` och `/gast/svar` (1.3.6).
- **p6 hoppad:** det hade ändrat priset på ett köp som redan är ute.
- **p4** skapat, bilder uppladdade och inskickat 18 dec (väntar på Apple, startas sedan).

## Väntar och på vad

- **Apple:** granskningen av PPO-experimentet och stormhändelsen.

## Nästa steg när jag väcks

1. Kolla läget med `node app/tools/asc-app.mjs inskick` och `node app/tools/asc-event.mjs lage`.
2. **När PPO-experimentet är godkänt** (`node app/tools/asc-ppo.mjs lage`, skapat, bilder uppladdade och inskickat 18 dec):
   - `node app/tools/asc-ppo.mjs starta 1.3`
   - Skicka ingen ny App Store-version medan testet går (den avbryter testet).
   - Låt testet gå minst 2–3 veckor eller tills ASC visar ett säkert resultat (≈90 %). Gör sedan den bästa bilduppsättningen till standard (App Store-läget 18 dec).
   - Sedan `node D:/GamesProjects/kontrolltorn/app/tools/framsteg.mjs --rapport hollowmere-motel-night-desk --klar p4`, en rad i BESLUT.md och en notis med klart.mjs.
3. **När Stormnatten är godkänd:** säg till App Store-läget med SendMessage.
4. **Avslår Apple något** (PPO-experimentet eller händelsen): rätta det och skicka in igen utan att fråga. Bocka av mot APPLE-FEL.md först.

## Öppna frågor

- Inga som väntar på Carl.
- De rekommenderade valen står i BESLUT.md:
  - Paketet kostar $9.99 och visas bara för den som inte köpt något.
  - PPO-testet startar efter 1.3.
  - Namnet behålls.
  - Stormnatten ger dubbel lön en gång per dag.
  - Det dolda slutet räknas inte bland de fem.
  - En väns gäst: rätt svar ger +5 i lön, högst 3 obesvarade gäster per vän, push högst en gång per dag och aldrig 22–08.

## Kvar sedan tidigare (17 dec)

- Sonniss-slingorna `hotell_lobby` och `sjo_kvall` finns bara lokalt i `audio/miljo/` och git ignorerar dem.
  - Kolla att båda finns innan nästa App Store-bygge (`npx cap sync ios`).
  - Självuppdateringen byter hela webbpaketet, så slingorna hörs bara fram till nästa självuppdatering. Spelet läser dem från appens egna filer (beslut 17 dec).
- `tools/slapp.mjs` pushar med det gh-konto som är aktivt. Släpp med `GH_TOKEN="$(gh auth token --user 8bitcat)"`.

## Bevis

- **BESLUT.md:** en rad per del med commit, prov och sha256 för varje självuppdatering.
- **Skärmbilder från proven:** `shots/forslag/` (s4-*, s7-*, s6-*, s3-*, s2-* m.fl.).
- **Proven:**
  - `node tools/forslag-prov.mjs` (senast 103 rätt, 0 fel)
  - `node tools/sprak-prov.mjs alla` (15 språk, 0 utanför, 0 fel)
  - `node tools/plats-prov.mjs` (allt får plats)
  - `node server/test.mjs` (65/65)
- **PPO-inskicket:** BESLUT.md 18 dec, commit ccbdf02.
- **Senaste commits:** 76a016b (s4), e3191e5 (s4-servern), e8dad7d (s7) och 798b9c7 (s6). Släpptaggarna heter v1.3.1–v1.3.6.
