# Överlämning Hollowmere – 1.2 hos Apple, 1.2.1 väntar (2026-12-15 03:30)

## Läget nu

| Version | Läge |
|---|---|
| 1.0 | Ute i App Store sedan 14 dec |
| 1.1 «Sjöflygeln» (bygge 3) | Godkänd (858b0bc0). Händelsen «Sjöflygeln öppnar» är godkänd (aef977a7, 20 dec–17 jan) |
| 1.2 «15 språk» (bygge 4) | **WAITING_FOR_REVIEW** (kollad 03:20), reviewSubmission `8c8e091e`, inskickad 15 dec 02:48, AFTER_APPROVAL, 5 köp med |
| 1.2.1 | Självuppdatering, inte släppt. Koden är klar i main, och AI-ljudet väntar i grafikkortets kö |

Ingen vakt eller loop körs i den här sessionen. Tornet väcker sessionen när Apples läge ändras.
Svara alltid `appstore-oversikt-4e` med en första rad «Nu: … · Nästa: …».

## Klart den här sessionen (bevis)

- 1.2 i App Store Connect med 15 språk: namn, underrubrik, beskrivning, sökord, promo och Nytt i versionen. Butiksbilder
  iPhone 6,9" på alla 15 språk (`app/store/skarmbilder/<språk>/`; de spanska gjordes nu, 36f2c67). Köpens namn och
  Game Center (3 topplistor, 11 prestationer + 143 prestationsbilder) på 15 språk. Loggen står i BESLUT.md (dc24089).
- Tornets uppdrag «Dela + Fler spel» (4f19742): inbjudan delar App Store-länken med koden i texten, och Fler spel
  hämtar listan från appar.8bitcat.io. Provet `node tools/dela-prov.mjs sv` var godkänt med och utan nät, med
  skärmbilderna `shots/flerspel-online-sv.png` och `shots/flerspel-offline-sv.png`.
- `asc-app.mjs`, `asc-iap.mjs` och `asc-gamecenter.mjs` väntar och försöker igen vid 429.

## När du väcks

**Apple avvisar 1.2:** rätta felet och skicka in igen med `node app/tools/asc-app.mjs skicka`. Skriv en rad i
`D:\GamesProjects\APPLE-FEL.md`. Dra aldrig tillbaka en version (Carl 14 dec).

**1.2 godkänd (READY_FOR_DISTRIBUTION): släpp 1.2.1 som självuppdatering.**
1. AI-ljudet (`D:\GamesProjects\_lock\KO.md` rad 34, `D:\GamesProjects\ai-ljud\hm_kedja.sh`, 3 låtar + 34 ljud):
   - Är kedjan klar: kör `venv-ace/Scripts/python.exe hm_valj.py auto` i `ai-ljud`, som lägger ljuden i `audio/`.
   - Ta sedan bort rad 34 i KO.md och skicka «din tur» till nästa i kön.
   - Är kedjan inte klar: släpp utan ljudet och ta det i 1.2.2. Vänta inte.
2. **Kolla 1.1-appen först.** `version.json` har aldrig publicerats, och appupdate.js i varje äldre bygge (1.0, 1.1)
   hämtar det paket som version.json pekar på.
   - Prova 1.2.1-paketet i 1.1-bygget (TestFlight bygge 3).
   - Fungerar det inte: lägg in en spärr i appupdate.js (inbyggd version < 1.2 → hoppa över). Spärren gäller bara byggen
     som redan har den, så släpp inte förrän 1.0/1.1 klarar paketet.
3. Kör provspelen: `node tools/dela-prov.mjs sv`, `node tools/sprak-prov.mjs alla` och `node tools/sjo-logik.mjs`.
4. Släpp med `node tools/slapp.mjs 1.2.1 "Dela med App Store-länken, Fler spel, nya ljud"`. Det gör commit, tagg och
   push (som 8bitcat med GH_TOKEN, byt aldrig gh-konto).
5. Skriv en rad i BESLUT.md, uppdatera minnet `project_hollowmere-inskick-vantar-ljud.md` och säg till tornet.

## Öppna frågor och att veta

- Klarar 1.0/1.1-appen 1.2.1-paketet? Det är inte provat (steg 2 ovan).
- iPad- och 6,5"-bilderna finns bara på engelska och svenska. Apple visar de engelska på övriga språk (rekommenderat val).
- En ny språkversion av en Game Center-prestation kräver en bild, annars ger inskicket 409. Kör
  `asc-gamecenter.mjs bilder` efter `skapa`.
- WSL svarade inte 15 dec kl. 02, så inskickskollen kördes inte om. Bygge 4 kollades 14 dec 23:09 (0 fel), och
  APPLE-FEL.md är oförändrad sedan dess.
- ASC-nyckeln delas av alla sessioner. Fråga högst var 30:e minut.
