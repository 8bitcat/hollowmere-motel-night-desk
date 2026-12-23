# Tornsidan för omritningen: före/efter som JPEG och index.html. python tools/omritning-sida.py
import os,html
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
D='tools/out/omritning/'; U='D:/GamesProjects/kontrolltorn/app/rapporter/hollowmere-motel-night-desk-omritning/'; os.makedirs(U+'b',exist_ok=True)
G=[('hem','Startskärmen','Motellet vid sjön har fått längan, neonskylten, bilen, skogen och en spegelbild i vattnet. Rustade rum syns i grönt.',[('start','Lobbyn')]),
('disken','Disken','Tapet, panel, fönster med gardiner, nyckeltavla med bricknycklar, lysrör, skärmen med korridoren och disken i valnöt.',[('disk','Gästen vid disken'),('disk-lampa','Lampan tänd'),('disk-bokning','Bokningarna'),('disk-regler','Reglerna'),('disk-uv','UV-lampan'),('disk-telefon','Rum 6 ringer'),('disk-rum6','Samtalet'),('fullt','Stämpeln Fullt'),('guiden','Guiden')]),
('gasterna','Gästerna','Alla gäster är ritade i dubbelt så många bildpunkter, i samma storlek som resten av spelet.',[('gaster','Arton gäster')]+[('gast-'+k,t) for k,t in [('fingers','Sex fingrar'),('ring','Grön ring'),('frost','Frost på handen'),('drip','Droppar sjövatten'),('weed','Sjögräs'),('teeth','För många tänder'),('pupils','Utan pupiller'),('glow','Ögonen lyser'),('height','Längre än märket'),('shadow','Ingen skugga'),('twoshadows','Två skuggor'),('reflection','Syns inte i fönstret'),('photo','Fel foto'),('stamp','Stämpeln saknas'),('mirror','Spegelvänt'),('camera','Syns på kameran')]]),
('avslojas','Avslöjandena','Varje varelse avslöjas på sitt sätt.',[('avslojas-'+k,t) for k,t in [('fingers','Handen växer'),('teeth','Munnen öppnas'),('weed','Sjögräset'),('glow','Ögonen'),('height','Växer till taket'),('drip','Smälter'),('frost','Fryser'),('camera','Brus')]]),
('korridoren','Korridoren och nätterna','',[('knackningar','Knackningarna'),('kameran','Korridorkameran'),('sjoflygeln','Sjöflygeln'),('stormnatten','Stormnatten'),('gryning-scen','Gryningsljuset'),('gryning','Gryningen')]),
('boken','Gästboken','Tolv nya hittegods, registret och arkivet.',[('gastbok','Nätterna'),('gastbok-2','Sjöflygeln och registret'),('gastbok-3','Hittegods')]),
('regler','Regelkorten','',[(f'regelkort-{i}',f'Regelkort {i}') for i in (1,2,3,4)]),
('rutor','Rutorna','Nya paneler, knappar, skyltar och ikoner i färg.',[('ruta-'+k,t) for k,t in [('shop','Butiken'),('gear','Utrustning'),('rooms','Rummen'),('decor','Dekor'),('gift','Gåvan'),('missions','Uppdrag'),('friends','Vänner'),('sendguest','Skicka en gäst'),('settings','Inställningar'),('daily','Dagens gäst'),('regentry','Registret'),('lostitem','Hittegods'),('archdoc','Brevet'),('nightinfo','Nattens sida'),('lakeopen','Sjöflygeln öppnar'),('event','Händelsen'),('storm','Stormnatten'),('choice','Valet'),('reply','Svara rum 6'),('ending','Slutet'),('endless','Oändligt skift'),('reward','Belöning'),('dark','Mörker'),('notis','Påminnelser'),('pause','Paus'),('more','Fler spel')]]),
('dela','Delningsbilden','',[('delningsbild','Dagens gäst')])]
def jpg(n):
    i=Image.open(D+n+'.png').convert('RGB'); 
    if i.width>780: i=i.resize((780,round(i.height*780/i.width)),Image.LANCZOS)
    i.save(U+'b/'+n+'.jpg',quality=86,optimize=True)
N=[k for g in G for k,_ in g[3]]
with ThreadPoolExecutor(8) as e: list(e.map(jpg,[k+s for k in N for s in ('-fore','-efter')]))
v=open('js/config.js',encoding='utf-8').read().split("VERSION = '")[1].split("'")[0]
o=[f'''<!doctype html><html lang="sv"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Hollowmere – omritningen, före och efter</title>
<style>
body{{margin:0;background:#141c1b;color:#efe8d2;font:16px/1.5 system-ui,sans-serif}}
header{{background:#22302c;padding:18px 20px;border-bottom:3px solid #c0a04a}}
h1{{margin:0 0 4px;font-size:22px}} header p{{margin:0;color:#c3c9b4;max-width:70ch}}
nav{{position:sticky;top:0;background:#141c1bee;padding:0 12px;overflow-x:auto;white-space:nowrap;z-index:2;border-bottom:1px solid #33463f}}
nav a{{color:#e0c668;text-decoration:none;margin-right:14px;font-size:15px;line-height:44px;display:inline-block}}
main{{max-width:1100px;margin:0 auto;padding:12px}}
section{{margin:0 0 28px;scroll-margin-top:52px}} h2{{font-size:19px;border-bottom:2px solid #33463f;padding-bottom:4px}} h2 span{{font-size:13px;color:#9aa892;font-weight:normal}}
.par{{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0 0 14px;background:#1d2926;padding:8px;border-radius:8px}}
figure{{margin:0}} img{{width:100%;height:auto;border-radius:4px;display:block}}
figcaption{{font-size:13px;color:#9aa892}} figcaption.e{{color:#9ccc90;font-weight:600}}
.bas{{grid-column:1/-1;margin:0;font-size:14px;color:#d8d2bc}}
</style></head><body>
<header><h1>Hollowmere Motel – omritningen</h1><p>{len(N)} vyer, före till vänster och efter till höger. Allt är omritat i kod i spelets egen stil, i en enda bildpunktsstorlek. Ute som självuppdatering {v}.</p></header>
<nav>'''+''.join(f'<a href="#{g[0]}">{g[1]}</a>' for g in G)+'</nav><main>']
for id,t,b,L in G:
    o.append(f'<section id="{id}"><h2>{t} <span>{len(L)} {"vy" if len(L)==1 else "vyer"}</span></h2>'+(f'<p style="color:#c3c9b4;margin:0 0 8px">{b}</p>' if b else ''))
    for k,n in L: o.append(f'<div class="par"><p class="bas">{html.escape(n)}</p><figure><img loading="lazy" src="b/{k}-fore.jpg" alt="Före: {n}"><figcaption>Före</figcaption></figure><figure><img loading="lazy" src="b/{k}-efter.jpg" alt="Efter: {n}"><figcaption class="e">Efter</figcaption></figure></div>')
    o.append('</section>')
o.append('</main></body></html>')
open(U+'index.html','w',encoding='utf-8').write(''.join(o)); print(len(N),'vyer',v)
