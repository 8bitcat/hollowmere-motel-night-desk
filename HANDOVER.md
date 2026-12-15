# Överlämning Hollowmere – 1.2 hos Apple, 1.2.1 väntar (2026-12-15 03:00)

## Läget

| Version | Läge |
|---|---|
| 1.0 | Ute i App Store sedan 14 dec |
| 1.1 «Sjöflygeln» (bygge 3) | Godkänd (858b0bc0). Händelsen «Sjöflygeln öppnar» är godkänd (aef977a7, 20 dec–17 jan) |
| 1.2 «15 språk» (bygge 4) | **Inskickad 15 dec 02:50**, reviewSubmission `8c8e091e`, AFTER_APPROVAL, 5 köp med |
| 1.2.1 | Självuppdatering, inte släppt. Den här filen gäller den |

Tornet (`appstore-oversikt-4e`) väcker sessionen när Apple ändrar läget. Svara alltid med en första rad «Nu: … · Nästa: …».

## Om Apple avvisar 1.2

Rätta felet, skicka in igen med `node app/tools/asc-app.mjs skicka` och skriv en rad i `D:\GamesProjects\APPLE-FEL.md`.
Dra aldrig tillbaka en version (Carl 14 dec).

## 1.2.1 – släpps när 1.2 är READY_FOR_DISTRIBUTION

Innehåll:
1. **Dela + Fler spel** (tornets uppdrag, commit `4f19742`, ligger redan i main):
   - «Bjud in en vän» delar `https://apps.apple.com/app/id6846996020` med vänkoden i texten (`js/share.js`, `flerspel8.dela`).
   - «Fler spel» läser `https://appar.8bitcat.io/flerspel` (`js/flerspel8.js`, kopierad oförändrad). Reserven `MORE` i
     `js/data.js` har bara spel.
   - CSP i `index.html` har `appar.8bitcat.io` och `*.mzstatic.com`.
   - Prov: `node tools/dela-prov.mjs sv`. Det var godkänt med och utan nät 15 dec.
2. **AI-ljudet** (kön `D:\GamesProjects\_lock\KO.md` rad 34, `D:\GamesProjects\ai-ljud\hm_kedja.sh`, 3 låtar + 34 ljud):
   - När kedjan är klar: `venv-ace/Scripts/python.exe hm_valj.py auto` i `ai-ljud`, som lägger ljuden i `audio/`.
   - Ta bort rad 34 i KO.md och skicka «din tur» till nästa i kön.
   - Är ljudet inte klart när 1.2 är ute: släpp 1.2.1 utan det, och ta ljudet i 1.2.2. Vänta inte.

Steg:
1. Kolla 1.2 med `node app/tools/asc-app.mjs inskick`. Fråga högst var 30:e minut, eftersom nyckeln delas.
2. **Kolla 1.1-appen först.** `version.json` har aldrig publicerats, och appupdate.js i varje äldre bygge (1.0, 1.1)
   hämtar det paket som version.json pekar på. 1.2.1-paketet har 1.2-koden: språkfilerna och de nya köpen och Game Center,
   som 1.1 också har.
   - Prova paketet i 1.1-bygget (TestFlight bygge 3) innan du släpper.
   - Går det inte: lägg in en spärr på appens version i appupdate.js (inbyggd version < 1.2 → hoppa över). Den gäller
     bara byggen som redan har spärren, så släpp inte förrän du vet att 1.0/1.1 klarar paketet.
3. Kör provspelen: `node tools/dela-prov.mjs sv`, `node tools/sprak-prov.mjs alla` och `node tools/sjo-logik.mjs`.
4. Släpp med `node tools/slapp.mjs 1.2.1 "Dela med App Store-länken, Fler spel, nya ljud"`. Det gör commit, tagg och
   push (som 8bitcat med GH_TOKEN, byt aldrig gh-konto). Pages publicerar på ungefär 1 minut.
5. Skriv en rad i BESLUT.md, uppdatera minnet `project_hollowmere-inskick-vantar-ljud.md` och säg till tornet.

## Bra att veta

- `asc-app.mjs`, `asc-iap.mjs` och `asc-gamecenter.mjs` väntar och försöker igen vid 429, upp till ungefär 45 minuter.
- En ny språkversion av en Game Center-prestation kräver en bild, annars ger inskicket 409. Kör
  `asc-gamecenter.mjs bilder` efter `skapa`.
- iPad- och 6,5"-bilderna finns bara på engelska och svenska. Apple visar då de engelska på övriga språk.
- WSL svarade inte 15 dec kl. 02. Inskickskollen (`mobilfabriken/ios-linux/inskickskoll.py`) kräver WSL för ipa:n i
  `/home/palss/xt/ut-Hollowmere/`.
