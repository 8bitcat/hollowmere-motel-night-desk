# Beslut (Carl frågas inte – rekommenderat val, en rad per beslut)

- 2026-12-14 Namnet «Hollowmere Motel: Night Desk» var ledigt och är reserverat i App Store Connect: bundle-id io.eightbitcat.hollowmere, Apple ID 6846996020. Codemagic-delen av ny-app.mjs kördes inte (vi bygger hemma). App ID:ts namn får inte ha kolon, så ny-app.mjs tvättar namnet.
- 2026-12-14: Grafiken ritas i kod (pixlar ur gfx.js/guests.js) i stället för Z-Image: gästerna byggs av delar ur ett frö, så varje natt får nya ansikten utan bildkö. Typsnittet (js/font.js) återanvänds från Quillmoor. Rekommenderat val: snabbare och helt eget.
- 2026-12-14: Priser: 49/29/19 kr i konceptet → $4.99 (Hela gästboken), $2.99 (Portierns verktygslåda), $1.99 (Hemliga natten), engångsköp, USA som basland, alla länder utom Kina.
- 2026-12-14: Verktygslådan tolkas som UV-lampa 3 gånger per natt, KAM 2 och ett andrum per natt (skickar bort en gäst utan beslut). Utrustning för lönen (lampa, kaffe, glas, kamera, radio) köps bara med spelpengar.
- 2026-12-14: Språk engelska (huvudspråk) och svenska. Åldersgräns: skräck ofta + fantasivåld lite → 13+ (konceptet ville 12+). Kategori Games → Puzzle, Adventure.
- 2026-12-14: Vänservern hollowmere.8bitcat.io: kontot har redan Cloudflares fem gratis cron-utlösare, så kom tillbaka-pushen körs med Durable Objects alarm var 20:e minut. Ingen ny kostnad.
- 2026-12-14: Påminnelser högst en per dag (Quillmoor hade två), som guiden och integritetssidan säger.
- 2026-12-14: Bygge 1 går till TestFlight med reservljuden (syntes) medan AI-ljudet väntar i grafikkortskön; inskicket väntar på AI-ljudet (grundregel 3), som för Quillmoor.
- 2026-12-14 11:45: Carl via Kontrolltornet («jag vill inte att vi stannar på saker»): 1.0 bygge 1 skickas in nu med reservljuden (syntes, spelet fungerar fullt utan AI-ljud). AI-ljudet (hm_kedja.sh, KO gpu:34) och fixarna efter bygge 1 (gryningsrutan, CAM/KAM) släpps som självuppdatering via version.json (tools/slapp.mjs) när ljudet är klart.

## Utbyggnaden 1.1 – Sjöflygeln (Kontrolltornet 14:18 «Expandera allt», E1–E6 i samma version)

- 2026-12-14: E1 – en ny värld, **Sjöflygeln**: nätterna 22–29 (8 nätter, +40 % mot 20). Den öppnar efter natt 7, så även den som inte köpt Hela gästboken kommer dit. Reglerna där är de åtta första från huvudhuset plus en ny sjöregel per natt; natt 28–29 tar tillbaka fyra svåra gamla. Svårigheten stiger: 7→11 gäster, 42→60 % icke-människor, lampan tar 1,15→1,5 gånger så mycket ljus.
- 2026-12-14: De sex nya reglerna syns på gästen eller i papperen: grön ring (guldring är lockbete), länets röda stämpel på legitimationen, mjölkvita ögon utan pupill, ekot (säger exakt samma sak som förra gästen; en riktig gäst säger aldrig samma sak som den före), spegelskrift i namnet och frost på fingertopparna. UV-lampan pekar ut dem. Logikprovet `node tools/sjo-logik.mjs` (2 400 nätter): 0 fel.
- 2026-12-14: E2 – **Sjöregistret**: en namngiven varelse per regel (25), som låses upp första gången man avslöjar den. Figurerna ritas ur samma gästgenerator som resten (samma grafik), och de som saknas visas som skuggor.
- 2026-12-14: E3 – **Hittegods**: 12 saker i pixelgrafik hittas i gryningen (35 % i huset, 60 % i Sjöflygeln, +25 % med Minnesskåpet, den första kommer nästan säkert). Hela samlingen ger Sjöklockan + 300 i lön. **Dekor vid disken**: 4 klockor och 4 tapeter (två för lön, två i köpet, en som belöning).
- 2026-12-14: E4 – två nya engångsköp i samma prisnivåer som butiken redan har: **Sjöflygeln** $2.99 (29 kr, natt 2–8 i Sjöflygeln; natt 1 är gratis) och **Minnesskåpet** $1.99 (19 kr, guldklocka, röd sammet, fler fynd). De tre gamla köpen ändras inte. Båda är READY_TO_SUBMIT hos Apple (6847154989, 6847155186) och följer med 1.1 i inskicket.
- 2026-12-14: E5 – **Dagens uppdrag** (tre om dagen ur åtta sorter, 25 i lön var och 50 extra för alla tre). **Game Center**: eget plugin som Imperium, 11 prestationer (590 poäng) och 3 topplistor (felfria nätter, stjärnor i Sjöflygeln, Sjöregistret), skapade med bilder via `app/tools/asc-gamecenter.mjs`. **Händelsen Sjöflygeln öppnar** 20 dec–17 jan i spelet: dubbel lön i Sjöflygeln, ett Sjöflygel-uppdrag varje dag och en extra gåva. App Store-händelsen (`app/tools/asc-event.mjs`, samma datum) kan skapas först när appen finns i App Store.
- 2026-12-14: E6 – «NY»-märken på Sjöflygeln-knappen, i gästboken och på de nya köpen. Rutan «Nytt: Sjöflygeln» visas en gång efter uppdateringen. Pushen «Sjöflygeln har öppnat!» går en gång till den som inte spelat på 3 dagar, men först när App Store visar 1.1 (servern kollar själv, servertestet godkänt). Den lokala 7-dagarspåminnelsen nämner Sjöflygeln. «Nyheter i versionen» finns på engelska och svenska.
- 2026-12-14: Nya ljud (isen som knakar, hittegods, uppdrag klart) ligger i ljudkedjan gpu:34 (hm_kedja.sh, nu 37 ljud). Tills dess spelas syntljud.
- 2026-12-14: Balans: köpen ger samma som förut, och inget gammalt innehåll har flyttats bakom de nya köpen. Progressionen blir längre (8 nätter, 25 varelser och 12 saker till).
- 2026-12-14: 1.1 bygge 2 är VALID i TestFlight (Game Center-entitlement med), IN_BETA_TESTING, Carl INSTALLED. 1.0 ligger kvar hos App Review och dras inte tillbaka. Apple tillåter ingen ny version förrän 1.0 är klar («You cannot create a new version of the App in the current state»), så 1.1 skickas in direkt efter att 1.0 godkänts (stegen står i minnet project_hollowmere-inskick-vantar-ljud.md).
- 2026-12-14: Ingen självuppdatering av 1.1 till 1.0-appen: de nya köpen och Game Center kräver det nya bygget. version.json ändras inte förrän 1.1 är ute.
- 2026-12-14 16:50: Kontrolltornet «Pusha alla»: 1.1 bygge 3 läggs i byggkön nu (bygg:44, js ändrat efter bygge 2: djuplänken och ljudsynten), så att det är VALID när 1.0 godkänns. App Store Connect-API:t svarar 429 (gränsen nådd, nyckeln delas av alla sessioner); läget för 1.0 kollas igen efter bygget.
- 2026-12-14 17:16: 1.1 bygge 3 VALID, IN_BETA_TESTING, Carl INSTALLED. 1.0 är fortfarande WAITING_FOR_REVIEW, så 1.1 väntar på Apple. En vakt kollar var 30:e minut och skickar in 1.1 (bygge 3) när 1.0 är klar.
- 2026-12-14 21:23: Appvakten (tornet 21:20): inskickskoll för 1.1 (3) gav 0 fel och 1 varning (iPad 13"-bilder finns redan sedan 1.0). 1.0 har gått från WAITING_FOR_REVIEW till IN_REVIEW. 1.1 kan inte skapas förrän 1.0 är klar, och 1.0 dras inte tillbaka. Därför skickas 1.1 in direkt när 1.0 är godkänd. AI-ljudet (gpu:34) väntas inte in: det går ut som självuppdatering 1.1.1 när 1.1 är ute.
- 2026-12-14 21:49: 1.0 godkänd och ute (READY_FOR_SALE). 1.1 skapad (AFTER_APPROVAL), texter + What's New + granskningsnoter, bygge 3 kopplat, Game Center (3 topplistor, 11 prestationer) med i inskicket. **1.1 inskickad** (reviewSubmission 858b0bc0) med köpen lakewing och keepsake. Skärmbilderna följde med från 1.0. App Store-händelsen «Sjöflygeln öppnar» (6847304356, 20 dec–17 jan, 174 länder utan Kina) skapad med kort och sida på en+sv och inskickad (aef977a7). AI-ljudet går som självuppdatering 1.1.1 när 1.1 är ute.
- 2026-12-14 21:51: Språken (tornet: grundregeln 14–15 språk, RETENTION.md punkt 10): Hollowmere har bara en+sv, både i appen (i18n.js tar två språk, texterna är [en, sv]-par) och i 1.0/1.1 hos Apple. Pixeltypsnittet (font.js) saknar bl.a. à è ê ß ã õ á í ó ú och alla CJK-tecken. Rekommenderat val: de 13 språken kommer i **1.2**, inte i 1.1 (låst under granskningen, dras inte tillbaka) och inte i självuppdateringen 1.1.1 (butikstexterna kräver en ny version, och ett appspråk utan butikstext blir halvt). I 1.2: i18n för N språk, glyfer i typsnittet (CJK med eget typsnitt), alla texter översatta och provspelade, butikstexter och Nytt i versionen på alla 15.

### Provspel (Playwright, `node tools/sjo-prov.mjs sv|en`)

Båda språken körde utan fel (24 bilder var, `shots/sjo-<sv|en>-*.png`). Logikprovet `node tools/sjo-logik.mjs`: 0 fel på 2 400 nätter.
Ett urval på svenska, nedskalat i `docs/prov-1.1/`:

| | | |
|---|---|---|
| ![Nytt i versionen](docs/prov-1.1/01-nyheter.jpg) Nytt i versionen | ![Lobbyn](docs/prov-1.1/03-start.jpg) Lobbyn med Sjöflygeln och NY | ![Uppdrag](docs/prov-1.1/04-uppdrag.jpg) Dagens uppdrag |
| ![Händelsen](docs/prov-1.1/05-handelsen.jpg) Händelsen Sjöflygeln öppnar | ![Butiken](docs/prov-1.1/06-butik-sjoflygeln.jpg) Butiken med de nya köpen | ![Dekor](docs/prov-1.1/08-dekor.jpg) Dekor vid disken |
| ![Sjöregistret](docs/prov-1.1/12-bok-register.jpg) Sjöregistret | ![Hittegods](docs/prov-1.1/13-bok-hittegods.jpg) Hittegods | ![Natt 22](docs/prov-1.1/15-natt22-ring.jpg) Natt 22: ringen |
| ![UV](docs/prov-1.1/16-natt22-ring-uv.jpg) UV pekar ut ringen | ![Stämpeln](docs/prov-1.1/17-natt23-stamp.jpg) Natt 23: stämpeln | ![Ekot](docs/prov-1.1/19-natt25-echo.jpg) Natt 25: ekot |
| ![Spegelskrift](docs/prov-1.1/21-natt26-mirror.jpg) Natt 26: spegelskrift | ![Frost](docs/prov-1.1/22-natt27-frost.jpg) Natt 27: frost | ![Gryningen](docs/prov-1.1/24-gryning-hittat.jpg) Gryningen med ett fynd |

App Store-händelsens bilder (`python tools/event-bilder.py`): `app/store/event/sjoflygeln/<en-US|sv>/kort.jpg` (1920×1080) och `sida.jpg` (1080×1920).

## 1.2 – 15 språk (Kontrolltornet 14 dec kväll, «Starta 1.2 direkt», grundregeln 14–15 språk)

- 2026-12-14: Språken är desamma som Frostline Angler: en, sv, de, fr, es, it, pt (pt-BR), nl, nb (no), da, fi, pl, tr, id, cs. Alla har latinska bokstäver, så inget CJK-typsnitt behövs.
- 2026-12-14: `js/i18n.js` tar 15 språk (enhetens språk, eller valet under Inställningar → Språk). Översättningarna ligger i `js/i18n/<id>.js` med den engelska texten som nyckel, så de 534 textparen i koden ändrades inte.
- 2026-12-14: Pixeltypsnittet bygger alla accenter ur grundbokstaven plus ett märke. Versalernas märken ritas i radavståndet ovanför, så versalerna behåller full höjd, även Å Ä Ö. ß, æ, ø, œ, ı, İ, ¿, ¡ och „ är ritade för hand.
- 2026-12-14: Översättningen gjordes av 13 parallella översättare (en per språk) efter `tools/i18n/OVERSATT.md`. `node tools/i18n-ut.mjs` ger 484 texter per språk, 0 saknade och 0 fel (platshållare, radbrytningar, tecken som typsnittet saknar). Butikstexter, köp, Game Center och push finns i `tools/i18n/butik-<id>.json`, och `node tools/i18n-butik-koll.mjs` håller App Store-gränserna. Tre sökordslistor var över 100 tecken och kortades med det sista ordet.
- 2026-12-14: Provspelet `node tools/sprak-prov.mjs alla` går igenom alla rutor, regelkort, slut, berättelser, registret, hittegodset, gästboken och en natt vid disken på alla 15 språk. Text utanför knappar, rubriker och rutor fångas av krokar i `ui.js` och `font.js`. Slutresultat: 0 utanför och 0 fel på alla 15 språk.
- 2026-12-14: Det provspelet hittade och som är rättat:
  - Sluten i gästboken låg fem i rad i 41 px breda rutor och ligger nu tre i rad.
  - Ord som är bredare än sin ruta delas med bindestreck.
  - Dekorens «Hittegods»-knapp heter nu «Pris».
  - Ikonraden har korta etiketter («Book», «Options») och trappas när grannar krockar.
  - NY-märket ritas från högerkanten (NOUVEAU).
  - En krasch i gästboken som jag själv orsakade i layouten.
- 2026-12-14: Pushen från servern går på spelarens språk. Driftsatt 73b7580c, servertestet godkänt med ett nytt prov för tyska.
- 2026-12-14: Butiken: beskrivning, sökord, promo, Nytt i versionen, underrubrik, köpens namn och Game Center på alla 15 språk. Skärmbilder på eget språk för iPhone 6,9" (`node tools/storebilder.mjs <id> iphone69`, 6 st per språk). iPad och 6,5" visar de engelska, eftersom Apple tar huvudspråkets bilder när en storlek saknas. Det håller nere antalet anrop mot det delade API:t.
- 2026-12-14: Rutan «Nytt» i spelet visar 1.2 (15 språk, Sjöflygeln) en gång. Version 1.2.0 / appVersion 1.2.
- 2026-12-14: AI-ljudet (gpu:34) är inte klart. Det går ut som självuppdatering efter 1.2, eller följer med om det hinner bli klart före bygget.

### Provspel 1.2 (alla 15 språk, i ordningen en sv de fr es it pt nl nb da fi pl tr id cs)

| | |
|---|---|
| ![Natten vid disken](docs/prov-1.2/natten.jpg) Natten vid disken | ![Butiken](docs/prov-1.2/shop.jpg) Butiken |
| ![Regelkortet](docs/prov-1.2/regelkort.jpg) Regelkortet | ![Gryningen](docs/prov-1.2/gryning.jpg) Gryningen |
| ![Inställningar](docs/prov-1.2/settings.jpg) Inställningar | ![Dagens uppdrag](docs/prov-1.2/missions.jpg) Dagens uppdrag |
| ![Gästboken](docs/prov-1.2/gastboken.jpg) Gästboken | ![Startskärmen före rättningen](docs/prov-1.2/start-foere.jpg) Ikonraden före rättningen |
| ![Efter](docs/prov-1.2/start-efter.jpg) Efter (de, tr, fi, en) | ![Butiksbilder](docs/prov-1.2/butiksbilder.jpg) Butiksbilder de, fr, pl, fi |
| ![Typsnittet](docs/prov-1.2/typsnitt.jpg) Typsnittet med accenterna | |

- 2026-12-14 23:09: 1.2 bygge 4 är VALID, IN_BETA_TESTING, Carl INSTALLED. Inskickskollen gav 0 fel och 1 varning (iPad 13"-bilderna, som redan finns). Språkfilerna ligger i app/www/js/i18n. Version 1.2 skapas och skickas in med AFTER_APPROVAL när 1.1 (858b0bc0) är godkänd. Stegen står i minnet.
- 2026-12-15 02:05: 1.1 och händelsen godkända. 1.2 skapad (AFTER_APPROVAL), info/version/granskning på 15 språk, bygge 4 kopplat. Spanska butiksbilder saknades och är gjorda (36f2c67). ASC-API:t svarar 429 (delad nyckel), så `asc-app.mjs` väntar nu och försöker igen. Rekommenderat val: står det kvar på 429 efter 02:30 skickas 1.2 in med de bilder som hunnit upp, och övriga språk visar de engelska. Inskickskollen för bygge 4 (14 dec 23:09) gav 0 fel och gäller, eftersom APPLE-FEL.md och kollen är oförändrade sedan 18:13. WSL svarade inte vid omkörningen.
- 2026-12-15 02:05: Tornets uppdrag «Dela + Fler spel» (4f19742): inbjudan delar App Store-länken med koden i texten, och Fler spel hämtar listan från appar.8bitcat.io med en reserv som bara har spel. `node tools/dela-prov.mjs` är godkänt med och utan nät. Det går ut i självuppdateringen 1.2.1 med AI-ljudet, efter att 1.2 är ute. Bygge 4 byggs inte om.
- 2026-12-15 02:50: **1.2 inskickad** (reviewSubmission 8c8e091e, AFTER_APPROVAL) med bygge 4. Butiksbilder iPhone 6,9" finns på alla 15 språk (iPad och 6,5" visar de engelska). Köpens namn (5 köp, med i inskicket) och Game Center (3 topplistor, 11 prestationer) finns på 15 språk. Första försöket gav 409: varje ny språkversion av en prestation måste ha en bild. `asc-gamecenter.mjs bilder` laddade upp 143 bilder, och raden står i APPLE-FEL.md (tornet). asc-app/asc-iap/asc-gamecenter väntar nu och försöker igen vid 429.
- 2026-12-15 02:50: Nästa steg: när 1.2 är ute släpps 1.2.1 som självuppdatering (`node tools/slapp.mjs 1.2.1`) med dela-rättningen (4f19742) och AI-ljudet, om det är klart. version.json har aldrig publicerats. Kolla före släppet att 1.1-appen (bygge 3) klarar 1.2.1-paketet, eller vänta tills de flesta har 1.2.
- 2026-12-15 17:30: 1.2 ute i App Store (tornet 17:09). **1.2.1 släppt som självuppdatering** (17f2de8, tagg v1.2.1, Pages visar version.json, och paketets sha256 abf11345… stämmer): dela-rättningen (App Store-länken i inbjudan, Fler spel från appar.8bitcat.io). Prov före släppet: dela-prov sv+en, sjo-logik 0 fel, sprak-prov 15 språk med 0 utanför och 0 fel.
- 2026-12-15 17:30: Kollen av äldre byggen: 1.1 (bygge 3) och 1.2 (bygge 4) har samma inbyggda kod, och bara versionsnumret i app/package.json skiljer. 1.0 saknar bara Game Center-tillägget, och js/gamecenter.js hoppar över allt när tillägget saknas. Köpen går via @capgo/native-purchases i alla byggen. Därför klarar 1.0 och 1.1 paketet, och ingen spärr behövs. Inget bygge har @capacitor/share, så delningen går via navigator.share, som förut.
- 2026-12-15 17:32: AI-ljudet var inte klart (gpu:34 hade ingen process sedan 14 dec 23:34). 1.2.1 släpptes utan det. Kedjan körs nu fristående under jobbsystemet (`ai-ljud/hm_kor.sh` → `jobb.mjs kor gpu:34`, logg `ai-ljud/ut-hm-kor.log`) och går ut som självuppdatering 1.2.2.
- 2026-12-16 02:30: Ljudfelet på iPhone (status 0): rättningen 59c8a3b ligger i js/sound.js men gör ingen skillnad ännu, för spelet har inga ljudfiler (ingen audio/-mapp). I appen hörs syntljuden (WebAudio, ingen fetch) och ingen musik. AI-ljudet gpu:34 dödades 15 dec 22:28 av minnesvakten (tak 6 GB, ACE-Step laddar till 7,2 GB). Taket höjdes till 8 GB, bara i `ai-ljud/hm_kedja.sh`, som i bb/bg-kedjorna, och jobbet startades om 02:25. Rättningen går ut som självuppdatering 1.2.2 tillsammans med musiken och ljuden. Inget nytt App Store-bygge behövs.
- 2026-12-16 08:10: **1.2.2 släppt som självuppdatering** (023b467, tagg v1.2.2, «Ljudet spelas nu på iPhone»): AI-ljudet från gpu:34 (klart 04:11: 3 låtar + 34 effekter i audio/; is_knak, hittat och uppdrag saknar fil och spelas som synt) och status 0-rättningen i js/sound.js (59c8a3b + 9253cd6: tomt svar → syntljudet). Nytt prov `tools/ljud-prov.mjs` låtsas vara iPhones filserver (status 0): 36 av 36 hämtningar med fil avkodas, och med den gamla raden 0 av 35. Övriga prov: dela-prov sv godkänt, sjo-logik 0 fel, sprak-prov 15 språk 0 fel. Ingen fil är tyst (toppnivå −4,2 till 0 dB). Pages visar 1.2.2 och paketets sha256 f94165f4… stämmer. Inget nytt App Store-bygge behövs. Inte lyssnat på en riktig iPhone än; det görs när appen startat två gånger med paketet.
