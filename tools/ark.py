# kontaktark: python tools/ark.py <ut.png> <bredd per bild> <namn...>
import sys
from PIL import Image
D='tools/out/omritning/'; w=int(sys.argv[2]); I=[Image.open(D+n+'.png').convert('RGB') for n in sys.argv[3:]]
I=[i.resize((w,round(i.height*w/i.width)),Image.LANCZOS) for i in I]
A=Image.new('RGB',(sum(i.width+8 for i in I),max(i.height for i in I)),'#fff'); x=0
for i in I: A.paste(i,(x,0)); x+=i.width+8
A.save(D+'ark/'+sys.argv[1])
