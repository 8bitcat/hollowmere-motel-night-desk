# Överlämning Hollowmere – 1.2 ute, 1.2.3 släppt med miljöljudet (2026-12-17 01:30)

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

## Klart (bevis)

- 1.2.1: `version.json` på https://8bitcat.github.io/hollowmere-motel-night-desk/ säger 1.2.1, och paketets sha256 stämmer.
  Proven står i BESLUT.md 15 dec 17:30: dela-prov, sjo-logik och sprak-prov på 15 språk, alla med 0 fel.
- 1.0 och 1.1 klarar paketet: samma inbyggda kod som 1.2, och 1.0 saknar bara Game Center, som JS hoppar över.
  Detaljerna står i BESLUT.md.

## Öppna frågor

- Inga. Nästa App Store-version finns inte planerad.
