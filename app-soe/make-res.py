# 앱 아이콘·스플래시·스토어 그림을 soe/index.html 안의 로고와 첫 화면 그림으로 만든다.
import os,re,io,base64
import cv2,numpy as np
from PIL import Image,ImageDraw
H=os.path.dirname(os.path.abspath(__file__));R=os.path.join(H,'android/app/src/main/res/')
src=open(os.path.join(H,'../soe/index.html'),encoding='utf8').read()
def art(k):
  d=re.search(r'"'+k+r'": ?"data:image/\w+;base64,([^"]+)"',src).group(1);return Image.open(io.BytesIO(base64.b64decode(d))).convert('RGBA')
logo,key=art('logo'),art('keyart')
# 붉은 달과 '쇠' 부분만. 아래 '먹' 글자 조각(위쪽 끝이 350보다 아래인 덩어리)은 지운다
mark=logo.crop((0,0,449,410));_a=np.array(mark);_n,_l,_st,_=cv2.connectedComponentsWithStats((_a[...,3]>8).astype('uint8'),connectivity=8)
for _i in range(1,_n):
  if _st[_i,cv2.CC_STAT_TOP]>350:_a[_l==_i]=0
mark=Image.fromarray(_a);mark=mark.crop(mark.getbbox())
paper=(243,239,227,255)
def fit(im,w,h):
  k=min(w/im.width,h/im.height);return im.resize((round(im.width*k),round(im.height*k)),Image.LANCZOS)
def sq(n,r):
  a=Image.new('RGBA',(n,n),paper);m=fit(mark,n*r,n*r);a.alpha_composite(m,((n-m.width)//2,(n-m.height)//2));return a
def cut(im,rad):
  n=im.width;m=Image.new('L',(n*4,n*4),0);ImageDraw.Draw(m).rounded_rectangle((0,0,n*4-1,n*4-1),radius=round(n*4*rad),fill=255);b=Image.new('RGBA',(n,n));b.paste(im,(0,0),m.resize((n,n),Image.LANCZOS));return b
for d,k in {'mdpi':1,'hdpi':1.5,'xhdpi':2,'xxhdpi':3,'xxxhdpi':4}.items():
  p=R+'mipmap-'+d+'/';n=round(48*k);cut(sq(n,.84),.18).save(p+'ic_launcher.png');cut(sq(n,.7),.5).save(p+'ic_launcher_round.png')
  f=round(108*k);fg=Image.new('RGBA',(f,f));m=fit(mark,f*.54,f*.54);fg.alpha_composite(m,((f-m.width)//2,(f-m.height)//2));fg.save(p+'ic_launcher_foreground.png')
open(R+'values/ic_launcher_background.xml','w').write('<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#F3EFE3</color>\n</resources>\n')
for root,_,fs in os.walk(R):
  if 'splash.png' in fs:
    p=os.path.join(root,'splash.png');w,h=Image.open(p).size;s=Image.new('RGBA',(w,h),paper);m=fit(logo,w*.5,h*.6);s.alpha_composite(m,((w-m.width)//2,(h-m.height)//2));s.convert('RGB').save(p)
S=os.path.join(H,'store');os.makedirs(S,exist_ok=True)
sq(512,.82).convert('RGB').save(S+'/icon_512.png')
# 그래픽 이미지 1024×500: 첫 화면 그림의 아래쪽을 오른쪽에, 로고를 왼쪽에
f=Image.new('RGBA',(1024,500),paper);k=key.crop((0,270,558,860));k=k.resize((round(k.width*500/k.height),500),Image.LANCZOS)
m=Image.new('L',k.size,255);d=ImageDraw.Draw(m)
for x in range(120):d.line((x,0,x,500),fill=round(255*x/120))
f.paste(k,(1024-k.width,0),m);l=fit(logo,400,440);f.alpha_composite(l,(190,30));f.convert('RGB').save(S+'/feature_1024x500.png')
print('ok')
