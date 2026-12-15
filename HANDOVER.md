# Överlämning Hollowmere – 1.2 ute, 1.2.1 släppt, ljudet till 1.2.2 (2026-12-15 17:35)

## Läget nu

| | Läge |
|---|---|
| App Store | **1.2** (bygge 4, 15 språk) ute sedan 15 dec |
| Självuppdatering | **1.2.1** släppt 17:30 (17f2de8, tagg v1.2.1): delning med App Store-länken och Fler spel från appar.8bitcat.io |
| AI-ljudet | **gpu:34** körs fristående under jobbsystemet och väntar på sin tur i grafikkortets kö. Det håller inte fönstret öppet |
| Apple | Inget inskickat, och ingenting väntar på Apple |

## Klart (bevis)

- 1.2.1: `version.json` på https://8bitcat.github.io/hollowmere-motel-night-desk/ säger 1.2.1, och paketets sha256 stämmer.
  Proven står i BESLUT.md 15 dec 17:30: dela-prov, sjo-logik och sprak-prov på 15 språk, alla med 0 fel.
- 1.0 och 1.1 klarar paketet: samma inbyggda kod som 1.2, och 1.0 saknar bara Game Center, som JS hoppar över.
  Detaljerna står i BESLUT.md.

## Väntar: ljudet → självuppdatering 1.2.2

gpu:34 startades 17:32 med `ai-ljud/hm_kor.sh` → `jobb.mjs kor gpu:34 --utan-heavy -- bash hm_kedja.sh`. Loggarna är
`D:\GamesProjects\ai-ljud\ut-hm-kor.log` och `ut-hm-kedja.log`. Läget i kön: `node D:/GamesProjects/kontrolltorn/app/jobb/jobb.mjs visa gpu:34`.

När jobbet är klart (raden borta ur KO.md, «KLAR» i ut-hm-kedja.log):
1. Kör `cd D:\GamesProjects\ai-ljud && venv-ace/Scripts/python.exe hm_valj.py auto`. Ljuden hamnar i
   `hollowmere-motel-night-desk/audio/`. Lyssna på ett urval och kolla att sound.js spelar dem i stället för syntljuden.
2. Kör proven: `node tools/dela-prov.mjs sv`, `node tools/sprak-prov.mjs alla` och `node tools/sjo-logik.mjs`.
3. Släpp med `node tools/slapp.mjs 1.2.2 "Nya ljud och musik"` och pusha som 8bitcat utan att byta gh-konto:
   `GH_TOKEN=$(gh auth token --user 8bitcat)` plus `GIT_CONFIG_COUNT=2`, `credential.helper=` och
   `credential.helper=!f(){ echo username=x-access-token; echo "password=$GH_TOKEN"; }; f` i miljön.
4. Skriv en rad i BESLUT.md, uppdatera minnet och kör `klart.mjs --typ ljud`.

Står jobbet FAILED eller är det borta utan ljud: starta om med `powershell Start-Process bash D:/GamesProjects/ai-ljud/hm_kor.sh`.
Färdiga filer hoppas över.

## Öppna frågor

- Inga. Nästa App Store-version finns inte planerad.
