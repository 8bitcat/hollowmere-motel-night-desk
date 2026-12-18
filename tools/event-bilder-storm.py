# Bilderna till App Store-händelsen «Stormnatten» (s6): kort.jpg (1920x1080) och sida.jpg (1080x1920), utan text,
# så att samma bild gäller alla 15 språk. Källan: LANG_ID=en node tools/forslag-prov.mjs storm → shots/forslag/s6-event.png
# (scenen i stormnatten med lampan tänd, utan pratbubbla) och s6-event.json (scenens ruta i bildpunkter).
# python tools/event-bilder-storm.py  → app/store/event/storm/
import json, os
from PIL import Image, ImageDraw

r = json.load(open('shots/forslag/s6-event.json'))
src = Image.open('shots/forslag/s6-event.png').convert('RGB')
scen = src.crop((int(r['x']), int(r['y']), int(r['x'] + r['w']), int(r['y'] + r['h'])))
# skalan i spelet: 1 bildpunkt i spelet = V.S skärmpunkter; skala tillbaka till spelets pixlar och sedan upp med heltal
k0 = 5
liten = scen.resize((scen.width // k0, scen.height // k0), Image.NEAREST)
BG = (8, 12, 12)
ut = 'app/store/event/storm'; os.makedirs(ut, exist_ok=True)
# kortet 1920x1080: scenen i heltalsskala 6 (234x172 → 1404x1032), mörkt runt om med regnstreck
kort = Image.new('RGB', (1920, 1080), BG); d = ImageDraw.Draw(kort)
for i in range(140):
    x = (i * 263) % 1920; y = (i * 151) % 1080
    d.rectangle([x, y, x + 2, y + 26], fill=(28, 40, 44))
s = liten.resize((liten.width * 6, liten.height * 6), Image.NEAREST)
kort.paste(s, ((1920 - s.width) // 2, (1080 - s.height) // 2))
kort.save(f'{ut}/kort.jpg', quality=92)
# sidan 1080x1920: scenen i skala 4 (936x688) i mitten, regn runt om
sida = Image.new('RGB', (1080, 1920), BG); d = ImageDraw.Draw(sida)
for i in range(220):
    x = (i * 197) % 1080; y = (i * 263) % 1920
    d.rectangle([x, y, x + 2, y + 26], fill=(28, 40, 44))
s4 = liten.resize((liten.width * 4, liten.height * 4), Image.NEAREST)
sida.paste(s4, ((1080 - s4.width) // 2, (1920 - s4.height) // 2))
sida.save(f'{ut}/sida.jpg', quality=92)
print(kort.size, sida.size, liten.size)
