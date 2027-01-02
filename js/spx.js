/* 적 도트 엔진. 정지 그림 한 장에서 도트 격자 위 프레임을 계산하고(대기·예비 동작·공격·피격·시전·포효),
   그림에서 뽑은 노멀맵으로 실시간 조명을 입히고, 쓰러지면 조각낸다. 새 몹은 KIND에 몸 종류만 적으면 된다.
   SPX.mount(img,key,set) → <span class="fs spx">   .pose(이름)  .dark/.rage/.glow(0~1)
   SPX.actor(img,set) 카이·세라용. 움직임은 그대로 두고 조명만 입힌다. 돌려준 요소의 .src를 바꾸면 포즈가 바뀐다
   SPX.light(x,y,색,세기,ms)  화면 좌표에 잠깐 켜지는 빛   SPX.shatter(span,큰 적인지)  조각나며 쓰러짐
   동작 줄이기(OPT.motion=0)나 그림 픽셀을 읽을 수 없는 환경(file://)에서는 원래 <img>를 그대로 보여 준다. */
window.SPX=(()=>{
const PAD=14,STEP=90,FAST=45; // 여백(도트), 대기·동작 중 프레임 간격(ms)
// 몸 종류: jelly 출렁임 · fly 날갯짓하며 떠 있음 · float 일렁이며 떠 있음 · heavy 묵직함 · wing 무겁지만 날개가 있음 · stand 기본
const KIND={slime:'jelly',slimeb:'jelly',king:'jelly',bat:'fly',bee:'fly',queen:'fly',owl:'fly',harpy:'fly',moth:'fly',imp:'fly',storm:'float',wisp:'float',lamp:'float',witch:'float',noct:'wing',
  golem:'heavy',amgolem:'heavy',pebble:'heavy',giant:'heavy',treant:'heavy',foreman:'heavy',hedge:'heavy',toad:'heavy',armor:'wing',argo:'wing',gargoyle:'wing',griffin:'wing'};
// 동작 프레임표: [시작 ms, 가로, 세로, 기울기(도트, -가 카이 쪽), 높이(도트)]. 사이를 보간하지 않고 딱딱 넘긴다
const ACT={
  atk:[[0,1.03,.96,2,0],[70,1.08,.89,4,0],[230,1.05,.93,1,0],[280,.92,1.1,-6,2],[350,1.1,.92,-7,0],[440,1.05,.96,-4,0],[530,1.01,.99,-1,0],[600]],
  hurt:[[0,.93,1.03,6,1],[60,1.07,.91,7,0],[140,1.04,.95,4,0],[220,.98,1.02,-1,0],[290,1.01,.99,0,0],[350]],
  cast:[[0,1.05,.94,0,0],[90,1.09,.88,0,0],[220,.95,1.08,0,3],[310,.97,1.05,0,4],[420,1.04,.96,0,0],[500]],
  roar:[[0,1.06,.92,2,0],[140,1.1,.87,3,0],[300,.94,1.1,-3,1],[360,.96,1.08,-1,1],[420,.94,1.1,-3,1],[480,.96,1.08,-1,1],[540,.94,1.1,-3,1],[600,.97,1.05,-2,0],[700,1.03,.97,0,0],[790]]};
// 장면별 기본 빛: amb 바닥 밝기, key 주 광원 [방향 x,y,z, r,g,b], flick 불빛처럼 흔들리는 정도
const SET={field:{amb:[.91,.92,.93],key:[-.55,-.7,.45,.3,.27,.16],flick:0},boss:{amb:[.9,.89,.95],key:[.5,-.65,.5,.34,.2,.46],flick:.35},
  mine:{amb:[.88,.85,.85],key:[.75,-.5,.4,.42,.27,.1],flick:.4},forest:{amb:[.88,.88,.94],key:[-.6,-.6,.5,.26,.2,.42],flick:.15},sky:{amb:[.86,.84,.92],key:[-.5,-.75,.4,.34,.26,.34],flick:.1}};
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16-.5);
const cl=(v,a,b)=>v<a?a:v>b?b:v;
let seed=7;const rnd=()=>{seed=seed*16807%2147483647;return seed/2147483647}; // 게임 난수와 섞이지 않게 따로 쓴다
const cache={};
// 그림 → 픽셀·노멀·발광 마스크
function analyze(im){if(cache[im.src])return cache[im.src];const w=im.naturalWidth,h=im.naturalHeight;if(!w||w>160||h>160)return null;
  const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);let px;try{px=g.getImageData(0,0,w,h).data}catch(e){return null}
  const n=w*h,on=i=>px[i*4+3]>60,dist=new Float32Array(n),H=new Float32Array(n),N=new Float32Array(n*3),E=new Float32Array(n);
  for(let i=0;i<n;i++)dist[i]=on(i)?99:0; // 가장자리까지의 거리(두 번 훑기)
  const at=(x,y)=>x<0||y<0||x>=w||y>=h?0:dist[y*w+x];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(dist[i])dist[i]=Math.min(dist[i],at(x-1,y)+1,at(x,y-1)+1,at(x-1,y-1)+1.4,at(x+1,y-1)+1.4)}
  for(let y=h-1;y>=0;y--)for(let x=w-1;x>=0;x--){const i=y*w+x;if(dist[i])dist[i]=Math.min(dist[i],at(x+1,y)+1,at(x,y+1)+1,at(x+1,y+1)+1.4,at(x-1,y+1)+1.4)}
  const R=Math.min(w,h)*.22;let es=0;
  for(let i=0;i<n;i++){if(!on(i))continue;const r=px[i*4],gg=px[i*4+1],b=px[i*4+2],l=(r*.3+gg*.59+b*.11)/255,d=Math.min(1,dist[i]/R);H[i]=Math.sqrt(1-(1-d)*(1-d))*R*.9+l*3.2;
    if(b>165&&r>120&&b-gg>75&&r-gg>20)es+=E[i]=Math.min(1,(b-gg-75)/70+.45)} // 보랏빛 결정·눈·불꽃
  const hh=(x,y,o)=>x<0||y<0||x>=w||y>=h||!on(y*w+x)?o-2:H[y*w+x];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(!on(i))continue;const o=H[i],nx=(hh(x-1,y,o)-hh(x+1,y,o))*.5,ny=(hh(x,y-1,o)-hh(x,y+1,o))*.5,q=1/Math.hypot(nx,ny,1.1);N[i*3]=nx*q;N[i*3+1]=ny*q;N[i*3+2]=1.1*q}
  return cache[im.src]={w,h,px,N,E,dist,lit:es>6}}

const live=new Set();let timer=0,lights=[];
const moving=()=>OPT.motion;
function kick(){if(!timer&&live.size)timer=setTimeout(loop,0)}
function loop(){timer=0;const t=performance.now();lights=lights.filter(l=>t<l.t0+l.ms);let fast=lights.length>0;
  live.forEach(s=>{if(!s.el.isConnected){live.delete(s);return}if(document.hidden)return;if(s.act||s.dark||s.fxT>t)fast=true;draw(s,t)});
  if(live.size)timer=setTimeout(()=>requestAnimationFrame(loop),document.hidden?500:fast?FAST:moving()?STEP:400)}

function mount(img,key,set){const el=document.createElement('span');el.className='fs spx';img.classList.remove('fs');img.classList.add('spi');el.appendChild(img);
  const s={el,img,key,kind:KIND[key]||'stand',set:SET[set]||SET.field,ph:rnd()*6.28,act:null,t0:0,dark:0,glow:0,rage:0,fxT:0,guard:0,cv:null,d:null};el.spx=s;
  s.pose=n=>{if(ACT[n]&&moving()&&s.cv){s.act=n;s.t0=performance.now();clearTimeout(timer);timer=0;kick()}};
  const ready=()=>{if(s.cv)return;const d=analyze(img);if(!d)return;s.d=d;const c=s.cv=document.createElement('canvas');c.className='spc';c.width=d.w+PAD*2;c.height=d.h+PAD*2;c.style.cssText='left:'+-PAD/d.w*100+'%;top:'+-PAD/d.h*100+'%;width:'+c.width/d.w*100+'%;height:'+c.height/d.h*100+'%';
    s.g=c.getContext('2d',{willReadFrequently:true});s.out=s.g.createImageData(c.width,c.height);el.appendChild(c);live.add(s);draw(s,performance.now());kick()};
  if(img.complete&&img.naturalWidth)ready();else img.addEventListener('load',ready);return el}

// 포즈마다 그림(src)을 갈아 끼우는 아군. 겉 요소가 img처럼 src를 받으므로 기존 포즈·머플러·돌진 코드를 그대로 쓴다
function actor(img,set){const el=document.createElement('span');el.className=img.className+' spx';img.className='spi';el.appendChild(img);const c=document.createElement('canvas');c.className='spc';el.appendChild(c);
  const s={el,img,kind:'still',set:SET[set]||SET.field,ph:rnd()*6.28,act:null,t0:0,dark:0,glow:0,rage:0,fxT:0,cv:c,d:null,g:c.getContext('2d',{willReadFrequently:true})};el.spx=s;
  const use=d=>{s.d=d;if(!d){live.delete(s);el.classList.remove('live');return}
    if(c.width!==d.w+PAD*2||c.height!==d.h+PAD*2||!s.out){c.width=d.w+PAD*2;c.height=d.h+PAD*2;c.style.cssText='left:'+-PAD/d.w*100+'%;top:'+-PAD/d.h*100+'%;width:'+c.width/d.w*100+'%;height:'+c.height/d.h*100+'%';s.out=s.g.createImageData(c.width,c.height)}
    live.add(s);draw(s,performance.now());kick()};
  img.addEventListener('load',()=>use(analyze(img)));if(img.complete&&img.naturalWidth)use(analyze(img));
  Object.defineProperty(el,'src',{get:()=>img.src,set:v=>{img.src=v;const d=cache[img.src];if(d)use(d)}}); // 이미 분석한 그림이면 바로 그려 깜빡임이 없다
  return el}

function draw(s,t){const on=moving();s.el.classList.toggle('live',!!on);if(!on)return;
  const {w,h,px,N,E}=s.d,W=w+PAD*2,Hh=h+PAD*2,o=s.out.data,k=s.kind,T=t/1000;
  let sx=1,sy=1,lean=0,bob=0;
  if(s.act){const A=ACT[s.act],u=t-s.t0;let f=null;for(const r of A)if(u>=r[0])f=r;if(f.length<2)s.act=null;else[,sx,sy,lean,bob]=f;if(f.length>1&&h<45){lean*=.7;bob*=.7}}
  // 대기: 몸 종류마다 숨 쉬는 법이 다르다. 화가 나면 빨라진다
  const a=T*(k==='heavy'||k==='wing'?2.1:k==='fly'?4.2:k==='jelly'?3.2:2.7)*(1+s.rage*.5)+s.ph,si=Math.sin(a);
  if(!s.act){if(k==='jelly'){sx+=si*.035;sy-=si*.05}else if(k==='fly'||k==='float')bob=Math.round(si*1.6)+1;else if(k!=='still')sy+=si*(k==='heavy'?.014:.02);if(s.guard){sy*=.95;sx*=1.03}}
  const flapK=k==='fly'?.26:k==='wing'?.1:0,flap=flapK?Math.sin(k==='fly'?a*2.1:a)*flapK:0,wave=k==='float'?1.5:k==='jelly'?.7:0,cx=w/2;
  // 빛: 장면 주 광원 + 잠깐 켜진 빛들
  const S=s.set,fl=1-S.flick*.5+S.flick*.5*Math.sin(T*9+s.ph)*Math.sin(T*5.3),K=S.key,D=s.dark,rg=s.rage,am=S.amb,A0=(am[0]+rg*.05)*(1-D),A1=(am[1]-rg*.06)*(1-D),A2=am[2]*(1-D);
  const L=[[K[0],K[1],K[2],(K[3]+rg*.12)*fl*(1-D),K[4]*fl*(1-D)*(1-rg*.25),K[5]*fl*(1-D)]];
  if(s.glow)L.push([.1,-.95,.05,.95*s.glow,.35*s.glow,.95*s.glow]); // 뒤에서 오는 빛(윤곽선)
  if(k==='still'&&rg&&!D)L.push([.4,-.85,.3,.42*fl,.08*fl,.12*fl]); // 분노한 보스 쪽에서 오는 붉은 빛
  if(lights.length){const r=s.cv.getBoundingClientRect();if(r.width)for(const l of lights){const dx=(l.x-r.left-r.width/2)/r.width,dy=(l.y-r.top-r.height/2)/r.height,ds=Math.hypot(dx,dy),p=l.p*(1-(t-l.t0)/l.ms)/(1+ds*ds*3);if(p<.03)continue;const q=1/Math.hypot(dx,dy,.35);L.push([dx*q,dy*q,.35*q,l.c[0]*p,l.c[1]*p,l.c[2]*p])}}
  const pul=.5+.5*Math.sin(T*3+s.ph),em=.1+.25*pul+rg*.3;
  o.fill(0);
  for(let Y=0;Y<Hh;Y++){const fy=(h-1-(Y-PAD)-bob)/sy,v=fy/h;if(v<0||v>=1)continue;const row=h-1-Math.round(fy);
    let off=lean*Math.pow(v,1.3);if(wave)off+=Math.sin(v*6-a*1.3)*wave*(k==='float'?v:.6);const br=sx+(k!=='jelly'&&k!=='still'&&!s.act?si*.018*Math.max(0,1-Math.abs(v-.55)*3):0);
    for(let X=0;X<W;X++){const u=(X-PAD-cx+.5-Math.round(off))/br,xs=Math.floor(u+cx);if(xs<0||xs>=w)continue;let ys=row;
      if(flap){const wing=Math.abs(u)-w*.2;if(wing>0&&v>.25)ys+=Math.round(wing*flap)}
      if(ys<0||ys>=h)continue;const i=ys*w+xs,q=i*4;if(px[q+3]<60)continue;
      const n=i*3,bay=BAY[(Y&3)*4+(X&3)],e=E[i];let r=A0,g=A1,b=A2;
      for(let j=0;j<L.length;j++){const l=L[j];let d=N[n]*l[0]+N[n+1]*l[1]+N[n+2]*l[2];if(d<=0)continue;d=cl(Math.round(d*4+bay*.6)/4,0,1);r+=d*l[3];g+=d*l[4];b+=d*l[5]} // 4단계로 끊고 디더를 섞어 도트답게
      if(e){const m=D?Math.max(0,1.15*e*Math.min(1,s.eye||0)):0;r=Math.max(r,m)+em*e;g=Math.max(g,m*.8)+em*e*.6;b=Math.max(b,m)+em*e}
      const p=(Y*W+X)*4;o[p]=px[q]*r+18*D;o[p+1]=px[q+1]*g+8*D;o[p+2]=px[q+2]*b+26*D;
      if(s.fxT>t){o[p]=o[p+1]=o[p+2]=255}
      o[p+3]=px[q+3]}}
  s.g.putImageData(s.out,0,0)}

const hex=c=>{const n=parseInt(c.slice(1,7),16);return [(n>>16&255)/255,(n>>8&255)/255,(n&255)/255]};
function light(x,y,col,p,ms){if(!moving())return;if(lights.length>5)lights.shift();lights.push({x,y,c:hex(col),p:p||1,ms:ms||260,t0:performance.now()});clearTimeout(timer);timer=0;kick()}

// 조각내기: 마지막 프레임을 보로노이 조각으로 나눠 튕기고, 바닥에서 한 번 튄 뒤 도트 단위로 흩어진다. 젤리는 잘게 튀고, 떠 있는 적은 위로 흩어진다
function shatter(el,big){const s=el&&el.spx;if(!s||!s.cv||!moving())return false;live.delete(s);s.fxT=0;s.act=null;s.dark=0;draw(s,performance.now());
  const {w,h}=s.d,W=w+PAD*2,Hh=h+PAD*2,src=s.g.getImageData(0,0,W,Hh).data,M=24,CW=W+M*2,CH=Hh+M+8,k=s.kind;
  const cv=s.cv;cv.width=CW;cv.height=CH;cv.style.cssText='left:'+-(PAD+M)/w*100+'%;top:'+-(PAD+M)/h*100+'%;width:'+CW/w*100+'%;height:'+CH/h*100+'%';const g=s.g,img=g.createImageData(CW,CH),o=img.data;
  const n=(big?30:k==='jelly'?22:13),P=[];for(let i=0;i<n;i++){const x=PAD+rnd()*w,y=PAD+rnd()*h;const dx=(x-W/2)/w,up=(Hh-PAD-y)/h;P.push({x,y,vx:dx*(big?75:60)+22*(rnd()-.3),vy:k==='float'?-20-rnd()*25:-(18+up*34+rnd()*26),g:k==='float'?-14:150,d:[],low:0,ox:0,oy:0,b:0})}
  for(let y=0;y<Hh;y++)for(let x=0;x<W;x++){const q=(y*W+x)*4;if(!src[q+3])continue;let bi=0,bd=1e9;for(let i=0;i<n;i++){const p=P[i],d=(p.x-x)**2+(p.y-y)**2+((x*7+y*13)%5);if(d<bd){bd=d;bi=i}}P[bi].d.push(x,y,q);if(y>P[bi].low)P[bi].low=y}
  const life=big?1250:640,hold=big?110:60,t0=performance.now();let last=t0;const ground=Hh-PAD+2;
  const tick=()=>{const t=performance.now();if(!el.isConnected)return;const u=t-t0,dt=u<hold?0:Math.min(.05,(t-last)/1000);last=t;const f=cl((u-life*.55)/(life*.45),0,1);o.fill(0);
    for(const p of P){if(dt){p.vy+=p.g*dt;p.ox+=p.vx*dt;p.oy+=p.vy*dt;if(p.low+p.oy>ground&&p.vy>0){p.oy=ground-p.low;p.vy*=p.b++?0:-.35;p.vx*=.45}}
      const ox=Math.round(p.ox)+M,oy=Math.round(p.oy)+M,D=p.d;for(let i=0;i<D.length;i+=3){const x=D[i]+ox,y=D[i+1]+oy;if(x<0||y<0||x>=CW||y>=CH||BAY[(y&3)*4+(x&3)]+.5<f)continue;const q=D[i+2],e=(y*CW+x)*4,wht=u<hold?1:0;o[e]=wht?255:src[q];o[e+1]=wht?255:src[q+1];o[e+2]=wht?255:src[q+2];o[e+3]=src[q+3]}}
    g.putImageData(img,0,0);if(u<life)requestAnimationFrame(tick)};tick();return life}
return {mount,actor,light,shatter,_live:live};
})();
