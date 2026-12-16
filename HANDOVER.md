# Överlämning Hollowmere – 1.2 ute, 1.2.2 släppt med ljudet (2026-12-16 08:10)

## Läget nu

| | Läge |
|---|---|
| App Store | **1.2** (bygge 4, 15 språk) ute sedan 15 dec |
| Självuppdatering | **1.2.2** släppt 16 dec 08:10 (023b467, tagg v1.2.2): AI-musik och ljud + ljudet spelas på iPhone (status 0-rättningen) |
| AI-ljudet | Klart (gpu:34 COMPLETED 04:11). 3 låtar + 34 effekter i audio/. is_knak, hittat och uppdrag spelas som synt |
| Apple | Inget inskickat, och ingenting väntar på Apple |

## Kvar

- Lyssna på en riktig iPhone: starta appen, stäng och starta igen (paketet byts vid andra starten). Då ska musik och
  effekter höras, inte bara pip. Provet `node tools/ljud-prov.mjs` gör samma sak som iPhone i webbläsaren.
- **Carls val på ljudsidan (16 dec, via App Store-läget):** sorl från en hotellobby i stället för musiken. Det görs av
  en egen session när Carl skickar spelet till fixning. Den här sessionen har inte gjort något med det.
- Vill vi ha egna filer för is_knak, hittat och uppdrag: kör om ai-ljud för de tre och släpp 1.2.3.

## Klart (bevis)

- 1.2.1: `version.json` på https://8bitcat.github.io/hollowmere-motel-night-desk/ säger 1.2.1, och paketets sha256 stämmer.
  Proven står i BESLUT.md 15 dec 17:30: dela-prov, sjo-logik och sprak-prov på 15 språk, alla med 0 fel.
- 1.0 och 1.1 klarar paketet: samma inbyggda kod som 1.2, och 1.0 saknar bara Game Center, som JS hoppar över.
  Detaljerna står i BESLUT.md.

## Öppna frågor

- Inga. Nästa App Store-version finns inte planerad.
