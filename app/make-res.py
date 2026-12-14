# 앱 아이콘(일반·원형·적응형)과 스플래시를 저장소 그림으로 만든다. icon-512.png, assets/ui/logo.webp 기준.
import os
from PIL import Image,ImageDraw
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'android/app/src/main/res/')
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
ic=Image.open(os.path.join(ROOT,'icon-512.png')).convert('RGBA')
D={'mdpi':1,'hdpi':1.5,'xhdpi':2,'xxhdpi':3,'xxxhdpi':4}
for d,k in D.items():
  n=round(48*k);sq=ic.resize((n,n),Image.NEAREST if n%32==0 else Image.LANCZOS)
  m=Image.new('L',(n,n),0);ImageDraw.Draw(m).rounded_rectangle((0,0,n-1,n-1),radius=round(n*.18),fill=255)
  a=Image.new('RGBA',(n,n));a.paste(sq,(0,0),m);a.save(R+'mipmap-'+d+'/ic_launcher.png')
  m2=Image.new('L',(n,n),0);ImageDraw.Draw(m2).ellipse((0,0,n-1,n-1),fill=255)
  b=Image.new('RGBA',(n,n));b.paste(sq,(0,0),m2);b.save(R+'mipmap-'+d+'/ic_launcher_round.png')
  f=round(108*k);fg=Image.new('RGBA',(f,f));inner=round(f*.70);fg.alpha_composite(ic.resize((inner,inner),Image.LANCZOS),((f-inner)//2,(f-inner)//2));fg.save(R+'mipmap-'+d+'/ic_launcher_foreground.png')
open(R+'values/ic_launcher_background.xml','w').write('<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#2438A8</color>\n</resources>\n')
logo=Image.open(os.path.join(ROOT,'assets/ui/logo.webp')).convert('RGBA')
for root,dirs,files in os.walk(R):
  if 'splash.png' in files:
    p=os.path.join(root,'splash.png');w,h=Image.open(p).size
    s=Image.new('RGBA',(w,h),(20,18,42,255));lw=round(min(w,h)*.62);lh=round(logo.height*lw/logo.width)
    s.alpha_composite(logo.resize((lw,lh),Image.LANCZOS),((w-lw)//2,(h-lh)//2));s.convert('RGB').save(p)
print('ok')
