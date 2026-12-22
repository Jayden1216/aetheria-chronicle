# 앱 아이콘(store/의 그림)과 스플래시(soe/index.html 안의 로고)를 안드로이드 크기별로 만든다.
import os,re,io,base64
from PIL import Image,ImageDraw
H=os.path.dirname(os.path.abspath(__file__));R=os.path.join(H,'android/app/src/main/res/')
src=open(os.path.join(H,'../soe/index.html'),encoding='utf8').read()
def art(k):
  d=re.search(r'"'+k+r'": ?"data:image/\w+;base64,([^"]+)"',src).group(1);return Image.open(io.BytesIO(base64.b64decode(d))).convert('RGBA')
logo=art('logo')
paper=(243,239,227,255)
def fit(im,w,h):
  k=min(w/im.width,h/im.height);return im.resize((round(im.width*k),round(im.height*k)),Image.LANCZOS)
# 아이콘 그림은 store/src/compose.py가 만든다
icon=Image.open(os.path.join(H,'store/icon_512.png')).convert('RGBA');adapt=Image.open(os.path.join(H,'store/src/icon_adaptive.png')).convert('RGBA')
def sq(n,r):
  return icon.resize((n,n),Image.LANCZOS)
def cut(im,rad):
  n=im.width;m=Image.new('L',(n*4,n*4),0);ImageDraw.Draw(m).rounded_rectangle((0,0,n*4-1,n*4-1),radius=round(n*4*rad),fill=255);b=Image.new('RGBA',(n,n));b.paste(im,(0,0),m.resize((n,n),Image.LANCZOS));return b
for d,k in {'mdpi':1,'hdpi':1.5,'xhdpi':2,'xxhdpi':3,'xxxhdpi':4}.items():
  p=R+'mipmap-'+d+'/';n=round(48*k);cut(sq(n,.84),.18).save(p+'ic_launcher.png');cut(sq(n,.7),.5).save(p+'ic_launcher_round.png')
  f=round(108*k);adapt.resize((f,f),Image.LANCZOS).save(p+'ic_launcher_foreground.png')
open(R+'values/ic_launcher_background.xml','w').write('<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#0C0A08</color>\n</resources>\n')
for root,_,fs in os.walk(R):
  if 'splash.png' in fs:
    p=os.path.join(root,'splash.png');w,h=Image.open(p).size;s=Image.new('RGBA',(w,h),paper);m=fit(logo,w*.5,h*.6);s.alpha_composite(m,((w-m.width)//2,(h-m.height)//2));s.convert('RGB').save(p)
print('ok')
