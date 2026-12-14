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
