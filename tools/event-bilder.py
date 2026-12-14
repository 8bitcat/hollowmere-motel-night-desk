# Bilderna till App Store-händelsen «Sjöflygeln öppnar»: kort.jpg (1920x1080) och sida.jpg (1080x1920) per språk.
# Källan är provspelets skärmbilder (node tools/sjo-prov.mjs en|sv, 393x852 @2x): Sjöflygelns natt 22 vid disken.
# python tools/event-bilder.py  → app/store/event/sjoflygeln/<en-US|sv>/
import glob, os
from PIL import Image, ImageDraw

BG, IS, IS2 = (15, 20, 22), (159, 196, 204), (28, 48, 54)
for lang, loc in (('en', 'en-US'), ('sv', 'sv')):
    src = Image.open(sorted(glob.glob(f'shots/sjo-{lang}-*-natt22-ring.png'))[0]).convert('RGB')
    ut = f'app/store/event/sjoflygeln/{loc}'; os.makedirs(ut, exist_ok=True)
    # kortet: scenen (fönstret med isen, gästen, disken) i heltalsskala, mörkt runt om med is längst ner
    scen = src.crop((0, 300, 786, 780))
    k = 2
    kort = Image.new('RGB', (1920, 1080), BG); d = ImageDraw.Draw(kort)
    d.rectangle([0, 930, 1919, 1079], fill=IS2); d.rectangle([0, 930, 1919, 936], fill=IS)
    s = scen.resize((scen.width * k, scen.height * k), Image.NEAREST)
    kort.paste(s, ((1920 - s.width) // 2, (1080 - s.height) // 2 - 20))
    kort.save(f'{ut}/kort.jpg', quality=92)
    # sidan: scenen + papperen + knapparna
    hel = src.crop((0, 318, 786, 1440))
    sida = Image.new('RGB', (1080, 1920), BG); d = ImageDraw.Draw(sida)
    d.rectangle([0, 1780, 1079, 1919], fill=IS2); d.rectangle([0, 1780, 1079, 1786], fill=IS)
    h = hel.resize((1080, round(hel.height * 1080 / hel.width)), Image.NEAREST)
    sida.paste(h, (0, (1920 - h.height) // 2 - 40))
    sida.save(f'{ut}/sida.jpg', quality=92)
    print(loc, kort.size, sida.size)
