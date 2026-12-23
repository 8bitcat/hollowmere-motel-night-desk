# Överlämning Hollowmere – 1.4 med ny grafik ligger i granskning, PPO-testet går (2026-12-23)

## Omritningen (2026-12-23) – läs först

- All grafik är omritad och ute som självuppdatering **1.3.8**. Före och efter: https://kingensdator.taildec823.ts.net/rapport/hollowmere-motel-night-desk-omritning/
- **1.4 (bygge 6) är inskickad 23 dec 07:15**, inskick `1038dc0f-f401-4fe2-a7c2-09c9ad9fc3f2`, släpps av sig själv efter godkännandet. Med: ny ikon och startbild, 114 nya App Store-bilder och «Nyheter» på 15 språk. TestFlight: IN_BETA_TESTING, Carl INSTALLED.
- **Medan 1.4 granskas:** ingen självuppdatering. Bygg i stället nästa bygge av 1.4 till TestFlight och rör inte inskicket.
- **PPO-testet (8981e2b5) väntar versionen inte på:** en ny version avbryter det inte. Läget var detsamma före och efter inskicket: APPROVED, 50 %, 18 dec–18 mars. Bilderna laddades upp 23 dec och byts i butiken när 1.4 går ut. Då har originalet ny grafik och varianten gammal, så siffror före och efter bytet går inte att jämföra rakt av. **Kolla testet igen när 1.4 är ute, och skriv datumet här.**
- **Återstår efter godkännandet, i ett eget inskick:** Game Center-bilderna. Alla 11 prestationer × 15 språk (165 bilder) har kvar den gamla grafiken, och ingen är påbörjad eller saknas. Filerna ligger klara i `app/store/gamecenter/`. Läs `user-hour-rem` (sista raden i `node app/tools/asc-bildkoll.mjs 1.4`), vänta om mindre än 1 500 är kvar, och kör sedan `node app/tools/asc-gamecenter.mjs bilder --om` ensam. Händelsebilderna (Stormnatten, publiceras 23 jan) har också den gamla grafiken.
- Butiksverktyg: `tools/ikon.mjs` (ikon, startbild, `gc` = Game Center), `tools/storebilder.mjs`, `app/tools/asc-bildkoll.mjs <version>` (jämför bilderna hos Apple med filerna).
- Verktyg: `tools/omritning.mjs efter [filter]` (76 vyer, `DEL=0/4` … `3/4` för att dela upp), `tools/omritning-sida.py` (tornsidan), `tools/fart.mjs` (ms per bildruta), `tools/matt-bilder.mjs` (SE, Pro Max, iPad). Kör aldrig om `fore`: då skrivs originalbilderna över.

## Läget nu

| | Läge |
|---|---|
| App Store | **1.4** (bygge 6) väntar på granskning. **1.3** (bygge 5) och paketköpet `motel` ($9.99) godkända och ute 18 dec (inskick 86390226) |
| PPO-test (p4) | Experiment 8981e2b5-fd8e-48ea-a1fb-43e1a9d9d36e «Skarmbilder: avslojandena forst (dec 2026)», variant «Avslojandena forst» (d1cd25e4), 6 bilder en-US + sv, 50 % trafik. Inskick 06d48668-ca15-4b02-82a6-316f24786ede, godkänt och **igång sedan 18 dec**, slut senast 18 mar 2027 |
| App Store-händelse | «Stormnatten 2027» (6849164475, SPECIAL_EVENT). Publiceras 23 jan och pågår 6–20 feb. Inskick a7105f5a, **godkänd**. 15 språk, 174 länder utan Kina |
| Självuppdatering | **1.3.8** ute (omritningen; 1.3.7 var balansen) |
| Servern | hollowmere.8bitcat.io, version b1927f7b. Servertestet 65/65 |
| Rapporten | https://kingensdator.taildec823.ts.net/rapport/hollowmere-motel-night-desk/ – 32/32 (p6 hoppad, p4 klar 19 dec) |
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
- **p4** PPO-testet går sedan 18 dec. Ikonen är med i 1.4.

## Väntar och på vad

- **Apple:** 1.4 väntar på granskning (1038dc0f). PPO-testet samlar data.

## Nästa steg när jag väcks

1. **1.4 godkänd:** kontrollera att den är ute, läs PPO-läget (`node app/tools/asc-ppo.mjs lage`) och byt Game Center-bilderna (se ovan).
2. **Tidigast 8 jan 2027 (helst 4–6 veckor):** läs PPO-resultatet i App Store Connect. Efter bildbytet jämför testet ny grafik med gammal, så resultatet säger inget säkert om ordningen. Rekommendation: gör ett nytt test med avslöjandena i den nya grafiken (`PPO=avslojanden node tools/storebilder.mjs`) när det här är slut.
3. **Avslår Apple något:** rätta det och skicka in igen utan att fråga. Bocka av mot APPLE-FEL.md först.
4. **Undertiteln «Granska gästerna. Följ reglerna.»** är inte prövad. Den kan tas i en senare version.

## Öppna frågor

- Inga som väntar på Carl.
- De rekommenderade valen står i BESLUT.md:
  - Paketet kostar $9.99 och visas bara för den som inte köpt något.
  - PPO-testet startade efter 1.3. Ikonen är med i 1.4, undertiteln är oförändrad.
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
