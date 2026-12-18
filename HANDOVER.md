# Överlämning Hollowmere – 1.3 inskickad, rapportens 32 förslag byggda (2026-12-18)

## Läget nu

| | Läge |
|---|---|
| App Store | **1.2** ute. **1.3** (bygge 5) + paketköpet `motel` ($9.99) inskickade 18 dec, inskick 86390226-3916-44a4-b3e1-5cfc346c4899, WAITING_FOR_REVIEW. Släpps AFTER_APPROVAL |
| Självuppdatering | **1.3.6** ute 18 dec (Pages, sha256 52ad4d41…). 1.3.1 rummen (s5), 1.3.2 korridorkameran (s2), 1.3.3 svara rum 6 + dolt slut (s3), 1.3.4 stormnatten (s6), 1.3.5 arkivet (s7), 1.3.6 skicka en gäst till en vän (s4) |
| Servern | hollowmere.8bitcat.io, version b1927f7b: `/gast`, `/gaster`, `/gast/svar` (s4). Servertestet 65/65 |
| App Store-händelse | «Stormnatten 2027» (6849164475): publiceras 23 jan, pågår 6–20 feb, inskickad a7105f5a-7c68-4ac3-9f04-eb9b90f8646a, WAITING_FOR_REVIEW |
| Rapporten | https://kingensdator.taildec823.ts.net/rapport/hollowmere-motel-night-desk/ – 31/32 klara, p6 hoppad, p4 väntar |

## Kvar

- **p4 PPO-testet (avslöjandena som produktsidebilder):** när 1.3 står READY_FOR_SALE:
  `node app/tools/asc-ppo.mjs skapa`, `node app/tools/asc-ppo.mjs bilder avslojanden`, `node app/tools/asc-ppo.mjs skicka 1.3`, `node app/tools/asc-ppo.mjs starta 1.3`.
  Sedan `framsteg.mjs --rapport hollowmere-motel-night-desk --klar p4`.
- **p6 hoppades** (BESLUT.md): det hade ändrat priset på ett köp som redan är ute.
- Kolla granskningen: `node app/tools/asc-app.mjs inskick` och `node app/tools/asc-event.mjs lage`. Avslås något: rätta och skicka igen utan att fråga.
- Proven: `node tools/forslag-prov.mjs` (103 rätt), `node tools/sprak-prov.mjs alla`, `node tools/plats-prov.mjs`, `node server/test.mjs`.

---

## Tidigare överlämning (17 dec)


## Läget nu

| | Läge |
|---|---|
| App Store | **1.2** (bygge 4, 15 språk) ute sedan 15 dec |
| Självuppdatering | **1.2.3** släppt 17 dec 01:21 (e65ea42, tagg v1.2.3) «Miljöljud»: lobbysorl och neonskylt på hemskärmen i stället för menymusiken, reglaget Miljöljud. 1.2.2 (16 dec) gav AI-musiken och status 0-rättningen |
| AI-ljudet | Klart (gpu:34 COMPLETED 04:11). 3 låtar + 34 effekter i audio/. is_knak, hittat och uppdrag spelas som synt |
| Apple | Inget inskickat, och ingenting väntar på Apple |

## Kvar

- Lyssna på en riktig iPhone: starta appen, stäng och starta igen (paketet byts vid andra starten). Då ska musik och
  effekter höras, inte bara pip. Provet `node tools/ljud-prov.mjs` gör samma sak som iPhone i webbläsaren.
- **Miljöljudet är klart** (BESLUT.md 17 dec). Två Sonniss-slingor, hotell_lobby och sjo_kvall, ligger bara lokalt i audio/miljo/
  (.gitignore) och följer med **nästa App Store-bygge**. Inget bygge är planerat. Byggs det: kolla att båda filerna finns i
  audio/miljo/ innan `npx cap sync ios`.
- **Fälla för Sonniss-slingorna:** självuppdateringen (capgo) byter hela webbpaketet. Så fort en telefon har ett nedladdat
  paket spelas det paketets filer, och där finns inte Sonniss-filerna. De hörs alltså bara från en App Store-uppdatering
  fram till nästa självuppdatering. Varaktigt finns de bara om Carl tillåter dem i paketet (det ligger publikt på Pages)
  eller om de läses från appens egna filer via ett tillägg. Fråga App Store-läget/Carl innan något av det görs. Utan
  Sonniss-filerna spelas den egna lobbyinspelningen (CC0) och neonen, så inget saknas tydligt.
- `tools/slapp.mjs` pushar med gh-kontot som är aktivt. Står det på carlpalsson blir det 403. Pusha då med 8bitcat-kontots token
  (BESLUT.md 17 dec).
- Vill vi ha egna filer för is_knak, hittat och uppdrag: kör om ai-ljud för de tre och släpp 1.2.3.

## Inför nästa bygge

**Sonniss-slingorna läses från appens egna filer (beslut från App Store-läget 17 dec, gäller tills Carl säger annat).**
hotell_lobby och sjo_kvall läggs i app-skalet, utanför capgo-paketet, så att de finns kvar efter varje självuppdatering.
Spelet laddar dem därifrån och har CC0 som reserv: den egna lobbyn, och utan sjö. Bygg inget nytt bara för det här, utan
gör det i nästa bygge som ändå görs.

1. **Filerna i skalet:** kopiera `audio/miljo/hotell_lobby.m4a` och `sjo_kvall.m4a` (lokalt, i .gitignore) till
   `res/miljo/` i `ios-linux/forbered.sh` och lägg `res/miljo` under `resources:` i `ios-linux/mall/xtool.yml`. Se till att
   de inte ligger i `public/`: build.mjs kopierar i dag hela audio/ till app/www, så filtrera bort dem där (samma lista som
   SONNISS i app/paket.mjs). Annars ligger de dubbelt.
2. **Ett litet eget tillägg** (som `ios-linux/mall/GameCenterPlugin.swift`), t.ex. `MiljoPlugin` med jsName `Miljo` och
   metoden `sokvag()`. Den svarar med `Bundle.main.resourceURL` + `miljo/` (eller per fil `Bundle.main.url(forResource:withExtension:)`).
   Lägg till det i `XtoolPluginer.swift` och i packageClassList (forbered.sh, som för GameCenterPlugin).
3. **js/sound.js:** i `miljo()`, för val med `sonniss: true`: finns `Capacitor.Plugins.Miljo`, hämta sökvägen och ladda
   `Capacitor.convertFileSrc('file://' + sokvag + f + '.m4a')` i stället för `audio/miljo/…`. Saknas tillägget (webben,
   äldre byggen) eller filen, faller valet igenom till nästa kandidat som i dag, alltså CC0-lobbyn och ingen sjö.
   loadBuf godtar redan status 0.
4. **Prov:** lägg ett läge i `tools/miljo-prov.mjs` med ett låtsat `Capacitor.Plugins.Miljo` och kolla att Sonniss-filerna
   hämtas via den sökvägen och aldrig via `audio/miljo/`. Kolla att paketet fortfarande saknar dem (`unzip -l`), och på
   TestFlight att lobbyn vid hissen och sjön hörs även efter en självuppdatering (starta två gånger).

## Klart (bevis)

- 1.2.1: `version.json` på https://8bitcat.github.io/hollowmere-motel-night-desk/ säger 1.2.1, och paketets sha256 stämmer.
  Proven står i BESLUT.md 15 dec 17:30: dela-prov, sjo-logik och sprak-prov på 15 språk, alla med 0 fel.
- 1.0 och 1.1 klarar paketet: samma inbyggda kod som 1.2, och 1.0 saknar bara Game Center, som JS hoppar över.
  Detaljerna står i BESLUT.md.

## Öppna frågor

- Inga. Nästa App Store-version finns inte planerad.
