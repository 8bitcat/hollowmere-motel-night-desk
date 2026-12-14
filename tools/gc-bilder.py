# Game Center-prestationernas bilder (1024x1024) ur spelets egna pixelikoner i js/gfx.js.
# python tools/gc-bilder.py  → app/store/gamecenter/<namn>.png  (namnet = sista delen av id:t i asc-gamecenter.mjs)
import re, os
from PIL import Image, ImageDraw
src = open('js/gfx.js', encoding='utf-8').read()
ICON = {m.group(1): re.findall(r"'([.#op]+)'", m.group(2)) for m in re.finditer(r"^\s+(\w+): \[('[^\]]+)\],", src, re.M)}
BILDER = {  # namn: (ikon, färg, bakgrund)
  'first_night': ('moon', '#efe0a0', '#1d2826'), 'night_7': ('key', '#c8b45a', '#1d2826'), 'night_20': ('book', '#d9e3c9', '#26332f'),
  'all_endings': ('star', '#efe0a0', '#5e1a1b'), 'secret_night': ('moon', '#d6634f', '#151d1c'), 'lake_open': ('lamp', '#9fc4cc', '#17262e'),
  'lake_done': ('key', '#8fe0cf', '#17262e'), 'register_10': ('friends', '#cfe8c8', '#22352a'), 'register_all': ('trophy', '#efe0a0', '#22352a'),
  'lost_found': ('gift', '#d6634f', '#26332f'), 'streak_7': ('flame', '#d6634f', '#1d2826'),
}
ut = 'app/store/gamecenter'; os.makedirs(ut, exist_ok=True)
for namn, (ik, col, bg) in BILDER.items():
  rows = ICON[ik]
  im = Image.new('RGB', (1024, 1024), bg); d = ImageDraw.Draw(im)
  for i, r in enumerate(range(0, 1024, 32)):           # tapetränder som i spelet
    d.rectangle([r + 12, 0, r + 15, 1023], fill='#26332f' if bg != '#26332f' else '#2e3d38')
  d.ellipse([92, 92, 932, 932], fill='#0f1416'); d.ellipse([120, 120, 904, 904], fill=bg)
  d.ellipse([92, 92, 932, 932], outline='#c8b45a', width=24)
  # ikonens använda yta, centrerad
  ys = [y for y, r in enumerate(rows) if r.strip('.')]; xs = [x for r in rows for x, ch in enumerate(r) if ch != '.']
  w, h = max(xs) - min(xs) + 1, max(ys) - min(ys) + 1; s = min(520 // w, 520 // h)
  ox, oy = 512 - w * s // 2 - min(xs) * s, 512 - h * s // 2 - min(ys) * s
  for y, r in enumerate(rows):
    for x, ch in enumerate(r):
      if ch == '.': continue
      d.rectangle([ox + x * s, oy + y * s, ox + x * s + s - 1, oy + y * s + s - 1], fill='#0f1416' if ch == '#' else ('#c9a8ff' if ch == 'p' else col))
  im.save(f'{ut}/{namn}.png'); print(namn, ik, s)
