(()=>{
const R=document.getElementById('scrForge');const $=id=>R.querySelector('#'+id);
const rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const ADV='assets/adv/',FA='assets/forge/';
// ---------- sound
const {tone,seq,buzz}=BEEP;
const SFX={sel:()=>tone(880,.04,'square',.03),pick:()=>tone(660,.05,'square',.03),
 hit:()=>{tone(1700,.05,'square',.035,.6);tone(150,.12,'sawtooth',.05,.5)},big:()=>{tone(2100,.09,'square',.04,.8);tone(170,.14,'sawtooth',.06,.4);seq([0,1568,2093],.04,'square',.03)},
 miss:()=>tone(210,.16,'triangle',.05,.6),hiss:()=>{tone(2600,.7,'sawtooth',.018,.25);tone(900,.5,'triangle',.02,.4,.05)},done:()=>seq([523,659,784,1047,0,1319],.08),fail:()=>seq([392,330,262],.12,'triangle',.05),warn:()=>seq([392,0,392],.05,'square',.04),coin:()=>seq([1319,1760],.05,'square',.035),shuf:()=>seq([523,659,523,659],.04,'square',.03)};
// ---------- save
const KF='aeth_forge';
const load=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}};
const store=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
let FG=null;const loadF=()=>FG=Object.assign({own:{},acc:null,made:0,free:1,intro:0},load(KF)||{});const saveF=()=>store(KF,FG);
const coins=()=>(load('aeth_sea')||{}).coins||0;
const addCoins=n=>{const s=load('aeth_sea')||{};s.coins=Math.max(0,(s.coins||0)+n);store('aeth_sea',s)};
// ---------- equipment (level based)
const ITEMS=[
 {id:'sword',n:'강철 검',slot:'무기',max:5,base:30,icon:FA+'i_sword.png'+(window.AV||''),eff:l=>'시작 덱의 베기 '+l+'장이 베기+로 강화'},
 {id:'shield',n:'강철 방패',slot:'방패',max:4,base:30,icon:FA+'i_shield.png'+(window.AV||''),eff:l=>'시작 덱의 막기 '+l+'장이 막기+로 강화'},
 {id:'armor',n:'가죽 갑옷',slot:'갑옷',max:5,base:40,icon:FA+'i_armor.png'+(window.AV||''),eff:l=>'최대 HP +'+(l*4)},
 {id:'die',n:'강철 주사위',slot:'도구',max:3,base:60,icon:FA+'i_die.png'+(window.AV||''),eff:l=>'전투마다 주사위 1이 나오면 '+l+'번까지 다시 굴림'},
 {id:'hook',n:'낚싯바늘 목걸이',slot:'장신구',max:3,base:40,icon:FA+'i_hook.png'+(window.AV||''),relic:'hook',eff:l=>'유물: 적 처치 시 골드 +8'+(l>1?' · 시작 골드 +'+(l===3?30:15):'')},
 {id:'whet',n:'숫돌',slot:'장신구',max:3,base:50,icon:FA+'i_whet.png'+(window.AV||''),relic:'whet',eff:l=>'유물: 매 전투 첫 공격 피해 +5'+(l>1?' · 시작 골드 +'+(l===3?30:15):'')},
 {id:'boot',n:'철 장화',slot:'장신구',max:3,base:70,icon:FA+'i_boot.png'+(window.AV||''),relic:'boot',eff:l=>'유물: 강적 처치 시 최대 HP +5'+(l>1?' · 시작 골드 +'+(l===3?30:15):'')}];
const IT=Object.fromEntries(ITEMS.map(i=>[i.id,i]));
const lv=id=>FG.own[id]||0,costOf=it=>FG.free?0:it.base*(lv(it.id)+1);
// puzzle by target level: [cols, rows, kinds, seconds]
const PZ=[null,[6,6,6,90],[6,8,8,95],[8,8,16,100],[8,9,18,105],[8,10,20,110]];
const KINDS=['🪨','💎','🔥','⚙️','🔩','⛓️','🪵','💧','🐟','🪶','🧲','🔑','🪙','🦴','🍄','⭐','🌿','🛢️','🧪','🔮'];
const GRADE=r=>r>=1?'S':r>=.75?'A':r>=.5?'B':'C';
// ---------- canvas scene
const cv=$('fgCv'),ctx=cv.getContext('2d');
function resize(){const r=cv.getBoundingClientRect();if(!r.width)return;const dpr=Math.min(3,window.devicePixelRatio||1);cv.width=Math.round(r.width*dpr);cv.height=Math.round(r.height*dpr);layoutBoard()}
window.addEventListener('resize',()=>{if(window.CART==='forge')resize()});
const IMG={};['bg_forge.webp','bron_idle.png','bron_atk.png','bron_wind.png'].forEach(f=>{const i=new Image();i.onerror=()=>{i.bad=1};i.src=FA+f;IMG[f]=i});
const ok=i=>i&&!i.bad&&i.complete&&i.naturalWidth;
const BW=720,BH=1290,AV={x:.535*BW,y:.662*BH},FI={x:.085*BW,y:.60*BH},BRH=.27*BH;
let T=0,last=0,raf=0,glow=.3,sparks=[],steam=[],shake=0,pose='idle',poseT=0,ingotHeat=0,shape=0,showIngot=false;
function strike(power){pose=ok(IMG['bron_wind.png'])?'wind':'atk';poseT=0;strikeP=power}
let strikeP=1;
function update(dt){T+=dt;
  if(pose==='wind'){poseT+=dt;if(poseT>.13){pose='atk';poseT=0;impact()}}
  else if(pose==='atk'){if(poseT===0&&!ok(IMG['bron_wind.png'])&&!impacted){impact()}poseT+=dt;if(poseT>.26){pose='idle';impacted=false}}
  glow=lerp(glow,G&&G.on?.75:.35,Math.min(1,dt*3));shake=Math.max(0,shake-dt*4);ingotHeat=Math.max(G&&G.on?.55:0,ingotHeat-dt*.25);
  sparks.forEach(p=>{p.t-=dt;p.px=p.x;p.py=p.y;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=1100*dt;if(p.b!==0&&p.vy>0&&p.y>AV.y-6&&p.py<=AV.y-6&&Math.abs(p.x-AV.x)<95){p.y=AV.y-6;p.vy*=-.38;p.vx*=.7;p.b=0}});sparks=sparks.filter(p=>p.t>0);
  steam.forEach(p=>{p.t-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt});steam=steam.filter(p=>p.t>0);
  if(Math.random()<dt*(2+glow*8))sparks.push({x:FI.x+rnd(-30,40),y:FI.y-rnd(40,120),vx:rnd(-30,50),vy:rnd(-200,-80),t:rnd(.5,1.1),c:'#ff9a3a',z:rnd(4,7)});
  fireAcc+=dt;if(fireAcc>.05){fireAcc=0;fireStep()}flare=Math.max(0,flare-dt*.9);punch=Math.max(0,punch-dt*3.2);
  rings.forEach(r=>r.t+=dt);rings=rings.filter(r=>r.t<.45);
  if(motes.length<7&&Math.random()<dt*1.6)motes.push({x:rnd(-40,BW+40),y:BH*.82,vx:rnd(-12,16),vy:rnd(-55,-30),z:rnd(9,16),t:0,ph:Math.random()*6});
  motes.forEach(m=>{m.t+=dt;m.x+=(m.vx+Math.sin(m.ph+m.t*1.3)*14)*dt;m.y+=m.vy*dt});motes=motes.filter(m=>m.y>BH*.38);
  chain.v+=(-9*Math.sin(chain.a)-chain.v*.9)*dt;chain.a+=chain.v*dt;if(MO()&&Math.random()<dt*.3)chain.v+=rnd(-.06,.06);
  if(G&&G.on){G.left-=dt;if(G.left<=0){G.left=0;endGame(false)}timerUI()}}
let impacted=false;
function impact(){impacted=true;shake=.5+strikeP*.5;ingotHeat=1;flare=Math.min(.6,flare+.18*strikeP);punch=strikeP>1?1:.6;rings.push({t:0,big:strikeP>1});if(MO())chain.v+=(strikeP>1?.9:.45)*(Math.random()<.5?-1:1);for(let i=0;i<10+strikeP*10;i++)sparks.push({x:AV.x+rnd(-20,40),y:AV.y-8,vx:rnd(-280,280),vy:rnd(-380,-110),t:rnd(.3,.7),c:Math.random()<.5?'#ffd45e':'#ff8a2a',z:rnd(5,9)});(strikeP>1?SFX.big:SFX.hit)();buzz(strikeP>1?30:15)}
const HC=[[0,'#4a4e5c'],[.3,'#6a2a20'],[.5,'#b8321a'],[.68,'#ff7a22'],[.84,'#ffd45e'],[1,'#fff8d8']];
const hx=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
function heatCol(t){t=clamp(t,0,1);for(let i=1;i<HC.length;i++)if(t<=HC[i][0]){const a=HC[i-1],b=HC[i],k=(t-a[0])/(b[0]-a[0]),A=hx(a[1]),B=hx(b[1]);return 'rgb('+A.map((v,j)=>Math.round(v+(B[j]-v)*k)).join(',')+')'}return HC[HC.length-1][1]}
// ---------- 화로 불꽃: 원래 그림의 불꽃을 지운 패치 + 4px 격자 불꽃 셀 시뮬레이션
const MO=()=>OPT.motion!==false,FX0=16,FY0=586,FCW=112,FCH=236,CELL=4,FW=FCW/CELL,FH=FCH/CELL;
const FPAL=[null,[70,14,12,.55],[110,24,14,.75],[160,38,16,.9],[200,58,20,1],[228,82,24,1],[244,108,30,1],[255,138,40,1],[255,166,52,1],[255,196,76,1],[255,220,118,1],[255,238,168,1],[255,250,220,1]];
const fireCv=document.createElement('canvas');fireCv.width=FW;fireCv.height=FH;const fcx=fireCv.getContext('2d'),fimg=fcx.createImageData(FW,FH);
let patch=null,fireAcc=0,flick=.8,flare=0,cam=0,punch=0,rings=[],motes=[],chain={a:.05,v:0};
function mkPatch(){const im=IMG['bg_forge.webp'];if(patch||!ok(im))return;const c=document.createElement('canvas');c.width=FCW;c.height=FCH;const x=c.getContext('2d');x.drawImage(im,FX0,FY0,FCW,FCH,0,0,FCW,FCH);
  const d=x.getImageData(0,0,FCW,FCH),D=d.data;for(let i=0;i<D.length;i+=4){const r=D[i],g=D[i+1],b=D[i+2];if(r>195&&g>105&&g>b+30){const k=.72+.12*((i>>2)%7)/7;D[i]=Math.round(150*k);D[i+1]=Math.round(52*k);D[i+2]=Math.round(26*k)}}x.putImageData(d,0,0);patch=c}
function archPath(c){c.beginPath();c.moveTo(18,FY0+FCH);c.lineTo(18,640);c.arc(72,640,54,Math.PI,0);c.lineTo(126,FY0+FCH);c.closePath()}
const hsh=(x,y)=>{let h=(x*374761393+y*668265263)|0;h=(h^(h>>>13))*1274126177|0;return ((h^(h>>>16))>>>0)/4294967295},sm=t=>t*t*(3-2*t);
function vnoise(x,y){const X=Math.floor(x),Y=Math.floor(y),fx=sm(x-X),fy=sm(y-Y),a=hsh(X,Y),b=hsh(X+1,Y),c=hsh(X,Y+1),d=hsh(X+1,Y+1);return lerp(lerp(a,b,fx),lerp(c,d,fx),fy)}
// 위로 흐르는 노이즈로 불꽃 혀를 만들고 팔레트 단계로 끊는다
function fireStep(){const heat=clamp(glow+flare,0,1.4),top=FPAL.length-1,hg=.5+heat*.32,t=T,D=fimg.data;
  for(let y=0;y<FH;y++){const yr=(FH-1-y)/FH,v=1-yr/hg;for(let x=0;x<FW;x++){const xn=(x+.5)/FW,e=clamp(1-Math.abs(xn-.5)*1.7,0,1),n=vnoise(x*.34,y*.2+t*3.2)*.65+vnoise(x*.8+7,y*.5+t*5.5)*.35;
    const I=v*1.2*e+(n-.5)*1.15*(.4+.6*e),k=Math.round(clamp(I,0,1)*top),c=FPAL[k],o=(y*FW+x)*4;if(!c){D[o+3]=0;continue}D[o]=c[0];D[o+1]=c[1];D[o+2]=c[2];D[o+3]=c[3]*255}}
  fcx.putImageData(fimg,0,0);flick+=((.72+Math.random()*.36+flare*.3)-flick)*.35}
function draw(){if(!cv.width)return;const r=cv.getBoundingClientRect(),dpr=cv.width/r.width,cw=r.width,ch=r.height;
  // focus on the anvil area: scale so that the scene band shows furnace, anvil and Bron
  const z=1+(MO()?punch*.035:0),s=Math.max(cw/BW,ch/(BH*.42))*z,ox=cw/2-(BW/2+(AV.x-BW/2)*(z-1)/z)*s,oy=ch*.62-AV.y*s;
  const sh=shake?rnd(-1,1)*shake*4:0;cam=MO()?Math.sin(T*.37)*5+Math.sin(T*.13)*3:0;
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.fillStyle='#140a10';ctx.fillRect(0,0,cw,ch);
  ctx.save();ctx.translate(ox+sh-cam*.5*s,oy);ctx.scale(s*1.012,s*1.012);ctx.translate(-BW*.006,0);
  const bg=IMG['bg_forge.webp'];if(ok(bg)){ctx.drawImage(bg,0,0,BW,BH);mkPatch();
    // 열기 아지랑이: 화로 위 줄무늬를 좌우로 흔든다
    if(MO())for(let y=548;y<640;y+=4){const o=Math.sin(T*7+y*.19)*(1.2+glow*1.4)*(1-(y-548)/110);ctx.drawImage(bg,0,y,170,4,o,y,170,4)}}
  if(patch){ctx.save();archPath(ctx);ctx.clip();ctx.drawImage(patch,FX0,FY0);ctx.imageSmoothingEnabled=false;ctx.drawImage(fireCv,FX0,FY0,FCW,FCH);ctx.imageSmoothingEnabled=true;ctx.restore()}
  // 바닥 충격파: 모루 윗면에 납작한 고리
  rings.forEach(r=>{const u=r.t/.45,rx=(r.big?40:30)+u*(r.big?150:110);ctx.globalCompositeOperation='lighter';ctx.globalAlpha=(1-u)*.8;ctx.strokeStyle='#ffd45e';ctx.lineWidth=(1-u)*8+2;ctx.beginPath();ctx.ellipse(AV.x+6,AV.y-4,rx,rx*.22,0,0,7);ctx.stroke();ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'});
  if(showIngot){const w=70+shape*80,h=20-shape*8,x=AV.x,y=AV.y;ctx.fillStyle='#1a1220';ctx.fillRect(x-w/2-3,y-h-3,w+6,h+6);ctx.fillStyle=heatCol(ingotHeat);ctx.fillRect(x-w/2,y-h,w,h);ctx.fillStyle='#fff8';ctx.fillRect(x-w/2,y-h,w,Math.max(3,h*.25))}
  ctx.imageSmoothingEnabled=false;const key=pose==='wind'?'bron_wind.png':pose==='atk'?'bron_atk.png':'bron_idle.png',im=IMG[key];
  if(ok(im)){const h=BRH*(pose==='atk'?.88:1),w=im.naturalWidth*h/im.naturalHeight,foot=AV.y+.2*BRH+(pose==='idle'?Math.sin(T*2.2)*2:0);
    const x=pose==='atk'?AV.x+30-.11*w:pose==='wind'?AV.x+30:AV.x+46;
    // 브론 그림자: 화로 반대쪽 바닥으로 길게, 불빛에 따라 길이가 흔들린다
    ctx.save();ctx.translate(x+w*.5,foot);ctx.transform(1,0,-(1.1+flick*.5),-.22,0,0);ctx.globalAlpha=.32;ctx.filter='brightness(0)';ctx.drawImage(im,-w*.5,-h,w,h);ctx.filter='none';ctx.restore();ctx.globalAlpha=1;
    const sq=pose==='atk'&&poseT<.09&&MO()?1:0;ctx.save();ctx.translate(x+w/2,foot);ctx.scale(1+.05*sq,1-.06*sq);ctx.drawImage(im,-w/2,-h,w,h);ctx.restore()}
  sparks.forEach(p=>{const tl=p.px!=null;if(tl){ctx.strokeStyle=p.c;ctx.lineWidth=p.z*.55;ctx.beginPath();ctx.moveTo(p.px,p.py);ctx.lineTo(p.x,p.y);ctx.stroke()}ctx.fillStyle=p.c;ctx.fillRect(p.x-p.z/2,p.y-p.z/2,p.z,p.z)});
  steam.forEach(p=>{const z=14+(1.6-p.t)*22;ctx.globalAlpha=clamp(p.t/1.6,0,.6);ctx.fillStyle='#e8f0ff';ctx.fillRect(AV.x+p.x-z/2,AV.y-20+p.y-z/2,z,z)});ctx.globalAlpha=1;
  // 명암: 화로에서 멀수록 어둡고, 불빛 깜빡임에 따라 같이 숨 쉰다
  const dk=ctx.createRadialGradient(FI.x,FI.y,60,FI.x,FI.y,760);dk.addColorStop(0,'rgba(12,3,8,0)');dk.addColorStop(.45,'rgba(12,3,8,'+(.1+(1-flick)*.25)+')');dk.addColorStop(1,'rgba(12,3,8,'+(.38+(1-flick)*.3)+')');ctx.fillStyle=dk;ctx.fillRect(0,0,BW,BH);
  const g=ctx.createRadialGradient(FI.x,FI.y,20,FI.x,FI.y,(260+glow*140)*(.9+flick*.15));g.addColorStop(0,'rgba(255,150,50,'+(.1+.36*glow)*flick+')');g.addColorStop(1,'rgba(255,90,20,0)');
  ctx.globalCompositeOperation='lighter';ctx.fillStyle=g;ctx.fillRect(0,0,BW,BH);
  if(showIngot&&ingotHeat>.4){const hg=ctx.createRadialGradient(AV.x,AV.y-10,4,AV.x,AV.y-10,90+ingotHeat*60);hg.addColorStop(0,'rgba(255,140,40,'+(ingotHeat-.35)*.6+')');hg.addColorStop(1,'rgba(255,80,20,0)');ctx.fillStyle=hg;ctx.fillRect(0,0,BW,BH)}
  ctx.globalCompositeOperation='source-over';ctx.restore();
  // 앞 레이어: 카메라보다 빨리 움직이는 큰 불티와 흔들리는 쇠사슬
  ctx.save();ctx.translate(ox+sh-cam*1.7*s,oy);ctx.scale(s,s);
  motes.forEach(m=>{const a=Math.min(1,m.t*2)*.55*(.7+.3*Math.sin(m.t*9+m.ph));ctx.globalAlpha=a;ctx.fillStyle='#ffb048';ctx.fillRect(m.x-m.z/2,m.y-m.z/2,m.z,m.z);ctx.globalAlpha=a*.35;ctx.fillRect(m.x-m.z,m.y-m.z,m.z*2,m.z*2)});ctx.globalAlpha=1;
  {const px=BW*.975,py=BH*.42,L=215;ctx.translate(px,py);ctx.rotate(chain.a);for(let i=0;i<L;i+=13){const o=i%26?1:0;ctx.fillStyle='#1c0e12';ctx.fillRect(-5+o*2,i,10-o*4,12);ctx.fillStyle='#5a2a20';ctx.fillRect(-5+o*2,i+2,2,7)}
    ctx.fillStyle='#1c0e12';ctx.fillRect(-4,L,8,26);ctx.fillRect(-4,L+20,22,8);ctx.fillRect(12,L+6,8,20);ctx.fillStyle='#6a3024';ctx.fillRect(-4,L+2,2,20)}
  ctx.restore()}
function loop(t){raf=requestAnimationFrame(loop);const dt=Math.min(.05,(t-(last||t))/1000);last=t;update(dt);draw()}
// ---------- Shisen-sho puzzle
let G=null;// {it,lvl,cols,rows,grid,sel,left,total,pairs,hints,shuf,combo,lastT,on}
const brd=$('fgBoard');
function newGame(it,lvl){const [c,r,k,sec]=PZ[lvl];const n=c*r,per=n/k;const tiles=[];for(let i=0;i<k;i++)for(let j=0;j<per;j++)tiles.push(i);
  G={it,lvl,cols:c,rows:r,grid:[],sel:null,left:sec,total:sec,pairs:n/2,done:0,hints:3,shuf:2,combo:0,lastT:-9,on:true,best:0,ham:0,hamOn:false};
  do{shuffleArr(tiles);G.grid=[];for(let y=0;y<r;y++)G.grid.push(tiles.slice(y*c,y*c+c))}while(!findMove());
  showIngot=true;shape=0;ingotHeat=.6;layoutBoard();renderBoard();timerUI();$('fgBar').classList.remove('hide');hint('같은 재료 둘을 꺾임 2번 이하로 이어요. 판 바깥 빈칸으로도 돌아갈 수 있어요. 10콤보마다 🔨!')}
function shuffleArr(a){for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a}
const at=(x,y)=>(x<0||y<0||x>=G.cols||y>=G.rows)?-1:G.grid[y][x];
// path with at most 2 turns through empty cells; border ring (one cell outside) is free
function link(a,b){if(a.x===b.x&&a.y===b.y)return null;const W=G.cols+2,H=G.rows+2;const free=(x,y)=>{const gx=x-1,gy=y-1;if(x<0||y<0||x>=W||y>=H)return false;if(gx===b.x&&gy===b.y)return true;if(gx<0||gy<0||gx>=G.cols||gy>=G.rows)return true;return G.grid[gy][gx]<0};
  const D=[[1,0],[-1,0],[0,1],[0,-1]];const best={};const Q=[];const sx=a.x+1,sy=a.y+1,tx=b.x+1,ty=b.y+1;
  for(let d=0;d<4;d++)Q.push([sx,sy,d,0,[[sx,sy]]]);
  while(Q.length){const [x,y,d,t,p]=Q.shift();const nx=x+D[d][0],ny=y+D[d][1];if(!free(nx,ny))continue;const np=p.concat([[nx,ny]]);if(nx===tx&&ny===ty)return np;
    const k=nx+','+ny+','+d;if(best[k]!=null&&best[k]<=t)continue;best[k]=t;
    for(let e=0;e<4;e++){if(e===(d^1))continue;const tt=t+(e===d?0:1);if(tt>2)continue;Q.push([nx,ny,e,tt,np])}}
  return null}
function findMove(){const pos={};for(let y=0;y<G.rows;y++)for(let x=0;x<G.cols;x++){const v=G.grid[y][x];if(v<0)continue;(pos[v]=pos[v]||[]).push({x,y})}
  for(const v in pos){const L=pos[v];for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){if(link(L[i],L[j]))return [L[i],L[j]]}}return null}
let TS=40,BX=0,BY=0;
function layoutBoard(){if(!G)return;const r=brd.getBoundingClientRect();if(!r.width)return;TS=Math.min(44,Math.floor(Math.min((r.width-4)/(G.cols+2),(r.height-4)/(G.rows+2))));BX=Math.floor((r.width-TS*G.cols)/2);BY=Math.floor((r.height-TS*G.rows)/2);renderBoard()}
function renderBoard(){if(!G){brd.innerHTML='';return}let h='';for(let y=0;y<G.rows;y++)for(let x=0;x<G.cols;x++){const v=G.grid[y][x];if(v<0)continue;const sel=G.sel&&G.sel.x===x&&G.sel.y===y;
  h+='<button class="tile k'+v+(sel?' sel':'')+'" data-x="'+x+'" data-y="'+y+'" style="left:'+(BX+x*TS)+'px;top:'+(BY+y*TS)+'px;width:'+(TS-3)+'px;height:'+(TS-3)+'px;font-size:'+Math.round(TS*.52)+'px">'+KINDS[v]+'</button>'}
  brd.innerHTML='<div class="ring" style="left:'+(BX-TS/2)+'px;top:'+(BY-TS/2)+'px;width:'+(TS*(G.cols+1))+'px;height:'+(TS*(G.rows+1))+'px"></div>'+h+'<svg class="lk" id="fgLink"></svg>';brd.classList.toggle('hamOn',!!G.hamOn);brd.querySelectorAll('.tile').forEach(b=>b.addEventListener('pointerdown',e=>{e.preventDefault();tap(+b.dataset.x,+b.dataset.y)}))}
function tap(x,y){if(!G||!G.on)return;const v=at(x,y);if(v<0)return;
  if(G.hamOn){let o=null;for(let yy=0;yy<G.rows&&!o;yy++)for(let xx=0;xx<G.cols;xx++)if(G.grid[yy][xx]===v&&!(xx===x&&yy===y)){o={x:xx,y:yy};break}if(!o)return;G.hamOn=false;G.ham--;G.grid[y][x]=-1;G.grid[o.y][o.x]=-1;G.sel=null;G.done++;shape=G.done/G.pairs;strike(2);big('🔨 쾅! 한 쌍 제거','#ffd45e');timerUI();setTimeout(()=>{if(!G)return;renderBoard();if(G.done>=G.pairs){endGame(true);return}if(!findMove())autoShuffle()},180);return}
  if(!G.sel){G.sel={x,y};SFX.pick();renderBoard();return}
  if(G.sel.x===x&&G.sel.y===y){G.sel=null;renderBoard();return}
  if(at(G.sel.x,G.sel.y)!==v){G.sel={x,y};SFX.pick();renderBoard();return}
  const p=link(G.sel,{x,y});if(!p){SFX.miss();big('길이 막혔어요','#ff9080');G.sel={x,y};renderBoard();return}
  drawPath(p);G.grid[G.sel.y][G.sel.x]=-1;G.grid[y][x]=-1;G.sel=null;G.done++;
  const now=G.total-G.left;G.combo=now-G.lastT<=4?G.combo+1:1;G.lastT=now;G.best=Math.max(G.best,G.combo);
  shape=G.done/G.pairs;strike(G.combo>=5?2:1);if(G.combo%10===0){G.ham++;big(G.combo+' 콤보! 🔨 망치 찬스','#ffd45e')}else if(G.combo>=3)big(G.combo+' 콤보','#fff3a0');timerUI();
  setTimeout(()=>{if(!G)return;renderBoard();if(G.done>=G.pairs){endGame(true);return}if(!findMove()){autoShuffle()}},180)}
function drawPath(p){const s=$('fgLink');if(!s)return;const pts=p.map(([x,y])=>(BX+(x-1)*TS+TS/2-1.5)+','+(BY+(y-1)*TS+TS/2-1.5)).join(' ');s.innerHTML='<polyline points="'+pts+'"/>'}
function autoShuffle(){const cells=[],vals=[];for(let y=0;y<G.rows;y++)for(let x=0;x<G.cols;x++)if(G.grid[y][x]>=0){cells.push([x,y]);vals.push(G.grid[y][x])}
  let n=0;do{shuffleArr(vals);cells.forEach(([x,y],i)=>G.grid[y][x]=vals[i]);n++}while(!findMove()&&n<50);SFX.shuf();big('재료를 다시 섞었어요','#bfe6ff');renderBoard()}
function useHint(){if(!G||!G.on)return;if(G.hints<=0){toastF('힌트를 다 썼어요');return}const m=findMove();if(!m)return;G.hints--;timerUI();SFX.sel();
  m.forEach(({x,y})=>{const b=brd.querySelector('.tile[data-x="'+x+'"][data-y="'+y+'"]');if(b)b.classList.add('hint')})}
function useShuffle(){if(!G||!G.on)return;if(G.shuf<=0){toastF('섞기를 다 썼어요');return}G.shuf--;G.left=Math.max(1,G.left-5);G.sel=null;autoShuffle();timerUI();toastF('섞기: 시간 -5초')}
function useHam(){if(!G||!G.on)return;if(G.ham<=0){toastF('10콤보마다 망치 찬스가 생겨요');return}G.hamOn=!G.hamOn;G.sel=null;renderBoard();timerUI();if(G.hamOn)toastF('지울 재료 하나를 누르세요. 같은 재료 하나와 함께 사라져요')}
function timerUI(){if(!G)return;$('fgHm').textContent='🔨 '+G.ham;$('fgHamB').classList.toggle('on',!!G.hamOn);$('fgHamB').classList.toggle('dim',G.ham<=0);$('fgCb').textContent=G.combo>1?G.combo+'콤보':'';const p=G.left/G.total;$('fgTm').style.width=(p*100)+'%';$('fgTm').className=p<.25?'lo':'';$('fgTt').textContent=Math.ceil(G.left)+'초';
  $('fgHn').textContent='💡 '+G.hints;$('fgSh').textContent='🔀 '+G.shuf;const g=GRADE(G.done/G.pairs);$('fgPr').innerHTML='<b class="g'+g+'">'+g+'</b> '+G.done+'/'+G.pairs}
function endGame(win){if(!G||!G.on)return;G.on=false;lastBest=G.best;const leftS=Math.ceil(G.left);const it=G.it,lvl=G.lvl;$('fgBar').classList.add('hide');const grade=GRADE(G.done/G.pairs),pct=Math.round(G.done/G.pairs*100);win=grade!=='C';const bonus=Math.floor((G.paid||0)*(grade==='S'?.5:grade==='A'?.25:0));if(win&&bonus)addCoins(bonus);
  if(win){FG.own[it.id]=lvl;FG.made++;if(it.relic&&!FG.acc)FG.acc=it.id;saveF();SFX.done();SFX.hiss();buzz([40,30,60]);for(let i=0;i<26;i++)steam.push({x:rnd(-60,60),y:0,vx:rnd(-30,30),vy:rnd(-160,-60),t:rnd(.8,1.6)});
    setTimeout(()=>{brd.innerHTML='';G=null;showIngot=false;
      showCard('<div class="cc'+(lvl>=4?' legend':'')+'"><span class="new">Lv '+lvl+'</span><div class="cart"><img src="'+it.icon+'" alt=""></div><h3>'+esc(it.n)+' Lv '+lvl+'</h3><p class="grade g'+grade+'">'+grade+' 등급</p><p class="pr">'+pct+'% 완료 · 남은 시간 '+leftS+'초 · 최고 콤보 '+lastBest+'</p>'+(bonus?'<p class="sx">'+grade+' 보너스: 💰 '+bonus+' 돌려받음</p>':'')+'<p class="sx">'+esc(it.eff(lvl))+'</p>'+
        (it.relic&&FG.acc!==it.id?'<p class="in">장신구는 하나만 찰 수 있어요. 🛡️ 장비에서 바꿔 차요.</p>':'')+
        '<div class="hd">'+faceOf(lvl>=4?3:1)+'<div class="tx"><p>'+(lvl>=it.max?'최고 단계다! 이 이상은 나도 못 만들어.':lvl>=3?'이 정도면 탑 위층에서도 버틸 거다.':'하하, 제법 쓸 만한 물건이 나왔어!')+'</p></div></div><p class="in">용사의 모험으로 돌아가면 바로 적용돼요.</p><button class="sb big" id="fgOk">대장간으로</button></div>');
      $('fgOk').onclick=menu;hud()},900)}
  else{const back=Math.floor((G.paid||0)*.3);if(back)addCoins(back);SFX.fail();buzz(60);
    setTimeout(()=>{brd.innerHTML='';G=null;showIngot=false;
      showCard('<div class="cc"><h3>시간 초과!</h3><p class="grade gC">C 등급 · '+pct+'%</p><p class="in">절반(B 등급) 이상 맞춰야 강화돼요.</p><div class="hd">'+faceOf(2)+'<div class="tx"><p>쇠가 식어 버렸군… 재료 일부는 돌려주마. 다시 해 보자고!</p></div></div><p class="pr">'+(back?'💰 '+back+' 돌려받음':'')+'</p><button class="sb big" id="fgOk">대장간으로</button></div>');$('fgOk').onclick=menu;hud()},700)}}
let lastBest=0;
// ---------- UI helpers
function big(t,c){const e=$('fgBig');e.textContent=t;e.style.color=c||'#fff';e.classList.remove('show');void e.offsetWidth;e.classList.add('show')}
function toastF(t){const e=$('fgToast');e.textContent=t;e.classList.remove('show');void e.offsetWidth;e.classList.add('show')}
function hint(t){$('fgHint').textContent=t}
function showCard(h){$('fgCard').innerHTML=h;$('fgCard').classList.remove('hide')}
function hideCard(){$('fgCard').classList.add('hide')}
function hud(){$('fgCoin').innerHTML=ICO('coin')+coins()}
const FP=['0 0','100% 0','0 100%','100% 100%'];const faceOf=e=>'<div class="face" style="background-position:'+FP[e||0]+'"></div>';
function talk(lines,cb){let i=0;const step=()=>{if(i>=lines.length){cb&&cb();return}const l=lines[i++],[e,tx]=Array.isArray(l)?l:[0,l];showCard('<div class="cc talk">'+faceOf(e)+'<div class="tx"><b>브론</b><p>'+esc(tx)+'</p></div><button class="sb big" id="fgNx">'+(i<lines.length?'다음 ▶':'알겠어요!')+'</button></div>');$('fgNx').onclick=()=>{SFX.sel();step()}};step()}
const stars=(l,m)=>'◆'.repeat(l)+'◇'.repeat(m-l);
function menu(){hint('재료 퍼즐을 맞출 때마다 브론이 망치를 내리쳐요.');hud();
  if(FG.intro<2){const first=!FG.intro;FG.intro=2;saveF();talk(first?[[2,'뭐? 카이 녀석이 탑에 올랐다고? 맨손으로는 어림도 없지!'],[1,'리나가 낚시로 번 💰를 가져오면 장비를 벼려 주마. 첫 번째는 내가 공짜로 해 주지!'],[0,'같은 재료 둘을 찾아 이어 주면 내가 망치를 내리친다. 시간 안에 판을 다 비우면 장비 완성이다!']]:[[1,'오, 왔군! 대장간 방식을 바꿨다.'],[0,'이제 장비는 단계(Lv)로 올린다. 같은 재료 둘을 찾아 이어 주면 내가 망치를 내리치지.'],[3,'단계가 오를수록 재료판이 커지고 빡빡해진다. 각오해 둬!']],menu);return}
  const c=coins();
  showCard('<div class="cc menu"><div class="hd">'+faceOf(0)+'<div class="tx"><b>브론의 대장간</b><p>'+(FG.free?'첫 제작은 공짜다. 골라 봐!':'뭘 벼려 줄까? 💰 '+c)+'</p></div></div><div class="ilist">'+ITEMS.map(it=>{const l=lv(it.id),mx=l>=it.max,cost=costOf(it),can=!mx&&c>=cost;
    return '<button class="irow'+(can?'':' poor')+'" data-id="'+it.id+'"'+(mx?' disabled':'')+'><img src="'+it.icon+'" alt=""><span class="nm"><b>'+esc(it.n)+' <i class="lv">'+stars(l,it.max)+'</i></b><small>'+esc(l?it.eff(l):it.slot+' · 아직 없음')+(it.relic&&FG.acc===it.id?' · 착용 중':'')+'</small></span><em>'+(mx?'MAX':cost?'💰'+cost:'무료')+'</em></button>'}).join('')+
   '</div><p class="sx">💰는 물빛 낚시에서 모여요 · 실패하면 절반 환불</p><button class="sb" id="fgGear">🛡️ 장비 보기</button></div>');
  R.querySelectorAll('.irow').forEach(b=>b.onclick=()=>{SFX.sel();confirmCraft(IT[b.dataset.id])});$('fgGear').onclick=gear}
function confirmCraft(it){const l=lv(it.id),n=l+1,cost=costOf(it),[c,r,k,sec]=PZ[n];
  showCard('<div class="cc"><div class="cart"><img src="'+it.icon+'" alt=""></div><h3>'+esc(it.n)+' Lv '+l+' → '+n+'</h3><p class="sx">'+esc(it.eff(n))+'</p><p class="in">재료판 '+c+'×'+r+' · 재료 '+k+'종 · 제한 '+sec+'초</p><p class="in">등급: S 전부 · A 75% · B 50% 이상이면 강화 성공 (S는 💰 절반, A는 1/4 환급)</p>'+(l?'<p class="in">지금: '+esc(it.eff(l))+'</p>':'')+
   '<button class="sb big" id="fgDo">🔨 벼리기 '+(cost?'(💰'+cost+')':'(무료)')+'</button><button class="sb" id="fgBack">돌아가기</button></div>');
  $('fgDo').onclick=()=>start(it);$('fgBack').onclick=menu}
function start(it){const cost=costOf(it);if(coins()<cost){toastF('💰가 '+(cost-coins())+' 모자라요. 물빛 낚시로 모아 와요!');SFX.warn();return}
  if(cost)addCoins(-cost);const wasFree=FG.free;if(FG.free){FG.free=0;saveF()}hud();hideCard();newGame(it,lv(it.id)+1);G.paid=cost;big(wasFree?'첫 제작은 공짜!':it.n+' Lv '+G.lvl,'#ffd45e')}
function gear(){const own=ITEMS.filter(i=>lv(i.id));
  showCard('<div class="cc"><h3>카이의 장비</h3>'+(own.length?own.map(it=>{const l=lv(it.id),on=!it.relic||FG.acc===it.id;return '<div class="grow'+(on?' on':'')+'"><img src="'+it.icon+'" alt=""><span class="nm"><b>'+esc(it.n)+' Lv '+l+'</b><small>'+esc(it.eff(l))+'</small></span>'+(it.relic?'<button class="eq" data-id="'+it.id+'">'+(on?'착용 중':'착용')+'</button>':'<i>자동</i>')+'</div>'}).join(''):'<p class="in">아직 만든 장비가 없어요.</p>')+
   '<p class="in">장신구 말고는 자동으로 챙기고, 장신구는 하나만 골라 차요.</p><button class="sb big" id="fgGx">닫기</button></div>');
  R.querySelectorAll('.eq').forEach(b=>b.onclick=()=>{FG.acc=b.dataset.id;saveF();SFX.coin();gear()});$('fgGx').onclick=menu}
$('fgGearB').onclick=()=>{if(G&&G.on){toastF('제작이 끝나면 볼 수 있어요');return}gear()};
$('fgHintB').onclick=useHint;$('fgShufB').onclick=useShuffle;$('fgHamB').onclick=useHam;
function enter(){loadF();for(const k in FG.own){const it=IT[k];if(it)FG.own[k]=Math.min(it.max,FG.own[k])}resize();last=0;cancelAnimationFrame(raf);raf=requestAnimationFrame(loop);hud();if(!G)menu()}
function leave(){cancelAnimationFrame(raf)}
window.CARTS=window.CARTS||{};
window.CARTS.forge={label:'망치',a:()=>{},b:()=>{if(!G)gear()},up:()=>{},down:()=>{},enter,leave,canLeave:()=>!G,noLeave:()=>toastF('제작 중에는 자리를 비울 수 없어요!')};
})();
