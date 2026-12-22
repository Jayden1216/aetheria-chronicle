# 스토어 이미지 조립. 그림은 soe/index.html 안의 원본과 실제 플레이 화면(shots/)을 쓴다.
# 준비: npm i @fontsource/east-sea-dokdo @fontsource/gowun-batang (FONTS 폴더), 그림 추출본(ART 폴더: IMG의 그림을 이름.png로, c_*는 여백을 잘라낸 검, logo_w는 밝은 로고)
import asyncio,os,random,subprocess
from playwright.async_api import async_playwright
ART,SHOT,FONTS=os.environ.get('ART','/tmp/art'),os.environ.get('SHOT',os.path.join(os.path.dirname(os.path.abspath(__file__)),'shots')),os.environ.get('FONTS','/tmp/f/node_modules/@fontsource')
OUT=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
B='http://localhost:8810'
def ink(w,h,top,seed):
  # 아래쪽을 덮는 먹: 붓 자국처럼 거친 윗선 + 튄 먹물
  r=random.Random(seed);d=f'M0 {h} L0 {top+40}'
  x=0
  while x<w:
    n=r.choice([18,30,46,70]);d+=f' L{x+n/2:.0f} {top+30-70*x/w+r.uniform(-34,26):.0f} L{x+n:.0f} {top+30-70*x/w+r.uniform(-8,30):.0f}';x+=n
  d+=f' L{w} {h} Z'
  st=''.join(f'<path d="M{r.uniform(-60,w*.7):.0f} {top+r.uniform(-40,40):.0f} q{r.uniform(150,320):.0f} {r.uniform(-60,-15):.0f} {r.uniform(380,760):.0f} {r.uniform(-110,-30):.0f}" stroke="#0c0a08" stroke-width="{r.uniform(3,20):.0f}" fill="none" stroke-linecap="round"/>' for _ in range(16))
  dr=''.join(f'<circle cx="{(cx:=r.uniform(0,w)):.0f}" cy="{top-abs(r.gauss(0,60)):.0f}" r="{abs(r.gauss(0,6))+1.5:.1f}" fill="#0c0a08"/>' for _ in range(46))
  return f'<svg class="ink" width="{w}" height="{h}" viewBox="0 0 {w} {h}"><defs><filter id="rg" x="-5%" y="-10%" width="110%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".012 .06" numOctaves="4" seed="{seed}"/><feDisplacementMap in="SourceGraphic" scale="46" xChannelSelector="R" yChannelSelector="G"/></filter></defs><g filter="url(#rg)">{st}{dr}<path d="{d}" fill="#0c0a08"/></g></svg>'
def splat(seed):
  r=random.Random(seed);return '<svg class="spl" width="230" height="230" viewBox="0 0 230 230">'+''.join(f'<circle cx="{r.gauss(130,42):.0f}" cy="{r.gauss(110,42):.0f}" r="{abs(r.gauss(0,6))+1.4:.1f}" fill="#e0261a"/>' for _ in range(34))+'</svg>'
CSS=f'''<link rel=stylesheet href="{B}/fonts/east-sea-dokdo/400.css"><link rel=stylesheet href="{B}/fonts/gowun-batang/700.css"><style>
*{{margin:0;box-sizing:border-box}}body{{background:#0c0a08;overflow:hidden}}#s{{position:relative;overflow:hidden;background:#0c0a08}}#s>*{{position:absolute}}
.bg{{left:0;top:0;width:100%}}.ink{{left:0;top:0}}.cap{{font:400 156px/0.94 'East Sea Dokdo';color:#e8281b;right:58px;bottom:62px;text-align:right;transform:rotate(-3deg);transform-origin:100% 100%;white-space:pre;-webkit-text-stroke:2.5px #e8281b;text-shadow:0 0 34px #000}}
.sub{{font:700 40px/1.4 'Gowun Batang';color:#ece4d2;right:62px;text-align:right}}.spl{{right:-20px;bottom:388px}}.floor{{left:0;right:0;bottom:0;background:#0c0a08}}
.who{{filter:drop-shadow(0 0 26px #0c0a08cc)}}.vig{{inset:0;background:radial-gradient(120% 90% at 50% 38%,transparent 55%,#0c0a08d0)}}</style>'''
def a(n):return f'{B}/art/{n}.png'
def g(n):return f'{B}/shot/{n}.png'
def slide(body,cap,seed,top=1420,size=156,extra=''):
  return f'{CSS}<div id=s style="width:1080px;height:1920px">{body}<div class=vig></div><div class=floor style="height:{1920-top-110}px"></div>{ink(1080,1920,top,seed)}{extra}{splat(seed)}<div class=cap style="font-size:{size}px">{cap}</div></div>'
sw=lambda n,x,y,w,rot,z='':f'<img src="{a(n)}" style="left:{x}px;top:{y}px;width:{w}px;transform:rotate({rot}deg);filter:drop-shadow(0 16px 18px #0009);{z}">'
S={
 '01':slide(f'<img class=bg src="{g("d0")}"><img class=who src="{a("mg_normal")}" style="width:760px;right:-90px;top:760px">','한 번만\n더 두드려라!',3,1400,190),
 '02':slide(f'<img class=bg src="{a("end_burn")}" style="top:-110px;filter:brightness(1.12) contrast(1.05)">','쇠를 먹는 짐승,\n불가살이 온다',5,1450,170),
 '03':slide(f'<img class=bg src="{a("cg_offer")}" style="top:-40px;filter:brightness(1.35)">','이레마다\n검을 바쳐라',8,1440,190),
 '04':slide(f'<div style="inset:0;background:#ece5d6"></div><img src="{a("work")}" class=bg style="opacity:.3;top:-120px">'+sw('c_sw0',70,150,560,-7)+sw('c_sw2',330,390,680,-7)+sw('c_sw4',60,640,800,-7)+sw('c_sw5',190,900,860,-7)+sw('c_sw7',40,1180,1010,-7),'무딘 쇠칼에서\n해를 품은 검까지',11,1470,158),
 '05':slide(f'<img class=bg src="{g("g5")}" style="clip-path:inset(0 0 870px 0)"><div style="left:0;right:0;top:940px;height:1000px;background:linear-gradient(#efe9da00,#efe9da 92px)"></div>'+sw('c_w_chili',40,1050,560,-10)+sw('c_w_fish',470,1120,590,9)+sw('c_w_fan',70,1255,560,6),'고추도 문짝도\n검이 된다?!',14,1470,180),
 '06':slide(f'<img class=bg src="{g("g6")}" style="top:-330px"><img class=who src="{a("dk_normal")}" style="width:700px;right:-40px;top:890px">','도깨비 상인의\n수상한 봇짐',17,1490,176),
 '07':slide(f'<img class=bg src="{a("cg_seorin")}" style="top:-60px;filter:brightness(1.12)">','눈보라 치는 밤,\n누군가 문을 두드린다',21,1470,146),
 '08':slide(f'<img class=bg src="{a("cg_hands")}" style="top:-70px;filter:brightness(1.3)">','불가살,\n정말 못 죽일까?',24,1500,180),
}
eye='<div style="position:absolute;width:{0}px;height:{0}px;left:{1}px;top:{2}px;border-radius:50%;background:radial-gradient(circle,#fff0c8 0 12%,#ff4a22 26%,#e0261a99 45%,transparent 70%);mix-blend-mode:screen"></div>'
moon='<div style="position:absolute;left:{0}px;top:{1}px;width:{2}px;height:{2}px;border-radius:50%;background:radial-gradient(circle at 42% 38%,#e6402e,#c4231a 55%,#8f140e);filter:url(#m)"></div><svg width=0 height=0 style="position:absolute"><filter id=m><feTurbulence type=fractalNoise baseFrequency=.02 numOctaves=4 seed=4 /><feDisplacementMap in=SourceGraphic scale=26 /></filter></svg>'
# 아이콘: 붉은 달 앞에 불가살 얼굴
def icon(bg,m=0):return f'{CSS}<div id=s style="width:{512+2*m}px;height:{512+2*m}px;background:{bg}"><div style="left:{m}px;top:{m}px;position:absolute">{moon.format(-70,-90,500)}<img src="{a("beast")}" style="position:absolute;left:15px;top:-285px;width:1196px;filter:contrast(1.3) brightness(.95)">{eye.format(74,333-37,249-37)}{eye.format(50,154-25,250-25)}</div></div>'
feat=f'{CSS}<div id=s style="width:1024px;height:500px;background:#0c0a08"><img src="{a("end_burn")}" style="width:1024px;left:110px;top:-215px;filter:brightness(1.18) contrast(1.05)"><div style="inset:0;background:linear-gradient(90deg,#0c0a08 14%,#0c0a08b0 34%,transparent 58%)"></div><img src="{a("logo_w")}" style="height:450px;left:150px;top:25px"></div>'
async def main():
  root='/tmp/store_srv';subprocess.run(['rm','-rf',root]);os.makedirs(root)
  for n,p in(('art',ART),('shot',SHOT),('fonts',FONTS)):os.symlink(p,f'{root}/{n}')
  srv=subprocess.Popen(['python3','-m','http.server','8810','-d',root],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
  try:
    async with async_playwright() as p:
      b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
      async def r(html,w,h,out):
        pg=await b.new_page(viewport={'width':w,'height':h});await pg.goto(B+'/');await pg.set_content(html,wait_until='networkidle');await pg.evaluate('document.fonts.ready');await pg.wait_for_timeout(200);await pg.screenshot(path=out);await pg.close()
      for k,v in S.items():await r(v,1080,1920,f'{OUT}/screenshot_{k}.png')
      await r(icon('#0c0a08'),512,512,f'{OUT}/icon_512.png');await r(icon('#0c0a08',128),768,768,f'{OUT}/src/icon_adaptive.png')  # 안드로이드가 둥글게 잘라 쓰는 여백 포함판
      await r(feat,1024,500,f'{OUT}/feature_1024x500.png');await b.close()
  finally:srv.kill()
asyncio.run(main())
