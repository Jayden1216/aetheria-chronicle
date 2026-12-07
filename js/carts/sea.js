(()=>{
const R=document.getElementById('scrSea');const $=id=>R.querySelector('#'+id);
const rnd=(a,b)=>a+Math.random()*(b-a),ri=(a,b)=>Math.floor(rnd(a,b+1)),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const ASSET='assets/sea/';
// ---------- sound
const {tone,seq,buzz}=BEEP;
const SFX={cast:()=>tone(900,.25,'triangle',.05,.3),splash:()=>{tone(300,.15,'sawtooth',.04,.4);tone(1200,.08,'triangle',.03,.5,.02)},twitch:()=>tone(1400,.04,'square',.025),
 bite:()=>seq([1568,0,1568],.06,'square',.05),hit:()=>{tone(220,.12,'sawtooth',.06,.5);tone(1760,.08,'square',.04,1,.05)},reel:()=>tone(600+Math.random()*80,.03,'square',.015),
 snap:()=>tone(180,.3,'sawtooth',.06,.3),catch:()=>seq([523,659,784,1047,0,1319],.08),nice:()=>seq([1047,1319,1568],.05),sel:()=>tone(880,.04,'square',.03),warn:()=>seq([392,0,392],.05,'square',.04)};
// ---------- save
const KS='aeth_sea';
const load=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}};
const store=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
let SV=Object.assign({dex:{},items:{},coins:0,letters:0,sessions:0},load(KS)||{});const saveV=()=>store(KS,SV);
const meta=()=>load('aeth_adv_meta')||{};
// ---------- data (마을 선착장)
// d: depth range m, x: distance range (0~1 of the sea), act: favourite action, w: weight, str: fight strength
const FISH=[
 {id:'sardine',n:'은빛 정어리',d:[0,7],x:[.05,1],act:'twitch',w:40,str:1,sz:[12,20],v:5,col:'#c8d8e8',len:10,info:'얕은 곳에서 떼 지어 다녀요.'},
 {id:'mackerel',n:'줄무늬 고등어',d:[3,13],x:[.15,1],act:'reel',w:30,str:2,sz:[25,40],v:12,col:'#4a7ab8',len:14,info:'쭉 감아 주는 미끼를 쫓아요.'},
 {id:'puffer',n:'꼬마 복어',d:[2,10],x:[.05,.6],act:'twitch',w:16,str:1,sz:[8,15],v:18,col:'#e8c870',len:9,info:'톡톡 튀는 미끼에 화가 나서 물어요.'},
 {id:'wrasse',n:'무지개 놀래기',d:[6,16],x:[.2,.85],act:'twitch',w:13,str:2,sz:[15,28],v:28,col:'#e070b0',len:12,info:'반짝이는 움직임을 좋아해요.'},
 {id:'bream',n:'빨간 도미',d:[10,22],x:[.35,1],act:'reel',w:14,str:3,sz:[30,55],v:35,col:'#e05050',len:14,info:'조금 깊은 곳, 천천히 감으면 따라와요. 구우면 보스전 도시락이 돼요.'},
 {id:'scorpion',n:'바위 쏨뱅이',d:[17,30],x:[.3,1],act:'still',w:9,str:3,sz:[20,35],v:40,col:'#8a5a3a',len:12,info:'바닥에 가만히 둔 미끼를 노려요. 가시로 장갑을 만들 수 있어요.'},
 {id:'slimefish',n:'슬라임 피쉬',d:[13,26],x:[.5,1],act:'twitch',w:6,str:2,sz:[20,30],v:50,col:'#7ad050',len:11,info:'슬라임 킹을 약하게 만드는 해독제 재료예요.',key:1},
 {id:'marlin',n:'달빛 청새치',d:[8,24],x:[.82,1],act:'reel',w:2.5,str:5,sz:[150,250],v:300,col:'#3a5ad8',len:30,info:'NICE CAST로 아주 멀리 던져야 만날 수 있어요.',legend:1},
 {id:'bottle',n:'편지 병',d:[0,1],x:[.35,1],act:'any',w:0,str:1,sz:[0,0],v:0,col:'#a0e0d0',len:9,info:'탑에서 카이가 보낸 편지가 들어 있어요.'}];
const FI=Object.fromEntries(FISH.map(f=>[f.id,f]));
const ACTN={twitch:'톡톡',reel:'감기',still:'가만히',any:'아무거나'};
const LETTERS=[
 ['리나에게','1장 초원의 층을 넘었어! 모찌가 매일 리나 생선구이 얘기만 해. 다음은 바위 광산이래. 브론 아저씨가 무기를 보내 준다고 했는데, 배달은 누가 오는 걸까?'],
 ['리나에게','광산 입구에서 도깨비 광부들이 반짝이는 걸 훔쳐 간대. 보석처럼 빛나는 미끼는 조심해서 써. 모찌가 바다 냄새가 그립다고 울었어.'],
 ['리나에게','탑 꼭대기 번개가 조금 약해진 것 같아. 리나가 낚은 물고기 덕분에 힘이 나! 슬라임 피쉬는 꼭 아껴 둬, 해독제로 쓴대.']];
// ---------- world (art pixels)
const H=173,WW=404,SURF=52,PIER=118,DEEP=112,RX=104,RY=47;
const seabed=x=>x<PIER?140:lerp(140,164,clamp((x-PIER)/(WW-PIER),0,1))+Math.sin(x*.07)*1.5;
const MAXD=30,depthOf=(x,y)=>clamp((y-SURF)/DEEP*MAXD,0,MAXD),yOf=(x,d)=>Math.min(SURF+d/MAXD*DEEP,seabed(x)-2);
const Q=1.5,TIP={rina_idle:[32,27],rina_cast:[4,9],rina_reel:[36,13],rina_win:null};let tip=[RX,RY-20];
// ---------- canvas
const cv=$('seaCv'),ctx=cv.getContext('2d'),lo=document.createElement('canvas'),lx=lo.getContext('2d');let VW=104,P=4;
function resize(){const r=cv.getBoundingClientRect();if(!r.width)return;const dpr=Math.min(3,window.devicePixelRatio||1);cv.width=Math.round(r.width*dpr);cv.height=Math.round(r.height*dpr);P=r.height/H;VW=Math.ceil(r.width/P);lo.width=Math.ceil(VW*Q);lo.height=Math.round(H*Q)}
window.addEventListener('resize',()=>{if(window.CART==='sea')resize()});
// images
const IM={};function img(n){if(IM[n]!==undefined)return IM[n];const i=new Image();IM[n]=null;i.onload=()=>{IM[n]=i};i.src=ASSET+n+'.png'+(window.AV||'');return null}
['bg','l_sky','l_far','l_main','l_fg','rina_idle','rina_cast','rina_reel','rina_win',...FISH.map(f=>'f_'+f.id)].forEach(img);
const silCache={};function sil(f){if(silCache[f.id])return silCache[f.id];const i=IM['f_'+f.id];const w=i?i.width:f.len,h=i?i.height:Math.ceil(f.len*.5);const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');if(i)x.drawImage(i,0,0);else drawFishFB(x,f,0,0,1);x.globalCompositeOperation='source-in';x.fillStyle='#0a2440';x.fillRect(0,0,w,h);c._hi=!!i;if(i)silCache[f.id]=c;return c}
function drawFishFB(x,f,px,py,flip){const L=f.len,h=Math.max(3,Math.round(L*.45));x.save();x.translate(px+(flip<0?L:0),py);x.scale(flip<0?-1:1,1);x.fillStyle=f.col;x.beginPath();x.ellipse(L*.45,h/2,L*.4,h/2,0,0,7);x.fill();x.beginPath();x.moveTo(L*.8,h/2);x.lineTo(L,0);x.lineTo(L,h);x.fill();x.fillStyle='#fff';x.fillRect(Math.round(L*.18),Math.round(h*.3),1,1);x.restore()}
const fbC={};function fbCan(f){if(fbC[f.id])return fbC[f.id];const c=document.createElement('canvas');c.width=f.len;c.height=Math.max(3,Math.round(f.len*.45));drawFishFB(c.getContext('2d'),f,0,0,1);return fbC[f.id]=c}
function fishImg(f){return IM['f_'+f.id]}
// ---------- state
let st='menu',T=0,last=0,raf=0,hold=false,holdT=0,camX=0,bait=10,catches=[],fishes=[],hooked=null,biter=null,lure=null,cast=null,fight=null,pend=null,nice=false,flash=0,rinaPose='idle',hintT='';
const ui={};
function spawnFish(){const pool=FISH.filter(f=>f.w>0||(f.id==='bottle'&&SV.letters<Math.min(LETTERS.length,lettersAvail())));const tot=pool.reduce((s,f)=>s+(f.id==='bottle'?6:f.w),0);let r=Math.random()*tot,sp=pool[0];for(const f of pool){r-=f.id==='bottle'?6:f.w;if(r<=0){sp=f;break}}
  const x=lerp(PIER+8,WW-6,rnd(sp.x[0],sp.x[1]));const d=rnd(sp.d[0],sp.d[1]);return {f:sp,x,y:yOf(x,d),dir:Math.random()<.5?-1:1,sp:rnd(3,7)*(sp.legend?1.6:1),int:0,flee:0,bob:Math.random()*6}}
function lettersAvail(){const m=meta();return m.clear1?3:0}
function newSession(){bait=10;catches=[];fishes=Array.from({length:9},spawnFish);SV.sessions++;saveV();ready()}
function ready(){st='ready';lure=null;cast=null;hooked=null;biter=null;fight=null;rinaPose='idle';camX=clamp(RX-VW*.3,0,WW-VW);nice=false;hold=false;setCtl('ready')}
// ---------- controls
function setCtl(m){const c=$('seaCtl');ui.mode=m;const B=(id,txt,cls)=>'<button class="sb '+(cls||'')+'" id="'+id+'">'+txt+'</button>';
  const hints={ready:'꾹 눌러 힘을 모으고, 링이 금빛일 때 손을 떼면 NICE CAST!',sink:'누르고 있는 동안 미끼가 가라앉아요. 원하는 깊이에서 손을 떼세요.',act:'물고기마다 좋아하는 움직임이 달라요. 톡톡, 감기, 가만히 두기!',bite:'지금! 챔질!',fight:'누르면 감기. 줄이 빨개지거나 "달아나요!"가 뜨면 손을 떼세요.'};
  $('seaHint').textContent=hints[m]||'';
  c.innerHTML=m==='ready'?B('sbMain','🎣 꾹 눌러 던지기','big'):m==='sink'?B('sbMain','⬇️ 꾹 눌러 내리기','big'):m==='act'?B('sbTw','톡! 톡!','half tw')+B('sbRe','🌀 감기 (누르기)','half re'):m==='bite'?B('sbMain','❗ 챔질!','big hit'):m==='fight'?B('sbMain','🌀 감기 (누르기)','big re'):'';
  c.querySelectorAll('.sb').forEach(b=>{b.addEventListener('pointerdown',e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(_){}press(b.id,true)});['pointerup','pointercancel','lostpointercapture'].forEach(t=>b.addEventListener(t,()=>press(b.id,false)))})}
let pressed={};
function press(id,down){if(pressed[id]===down)return;pressed[id]=down;
  if(st==='ready'&&id==='sbMain'){if(down){hold=true;holdT=0;cast={pw:0,ang:0,gold:rnd(0,360)};rinaPose='cast';$('seaRing').classList.remove('hide')}else if(hold){hold=false;throwLure()}}
  else if(st==='sink'&&id==='sbMain'){hold=down;if(!down&&lure.sunk){st='act';setCtl('act')}}
  else if(st==='act'){if(id==='sbTw'&&down)twitch();if(id==='sbRe')hold=down}
  else if(st==='bite'&&down){hookIt()}
  else if(st==='fight'&&id==='sbMain')hold=down}
function throwLure(){$('seaRing').classList.add('hide');const a=((cast.ang-cast.gold)%360+360)%360;nice=a<52;const pw=cast.pw;let dist=lerp(.12,.62,pw)*(WW-PIER);if(nice){dist*=1.5;big('NICE CAST!','#ffd45e');SFX.nice()}
  const tx=clamp(PIER+dist,PIER+12,WW-4);cast.fly={t:0,x0:tip[0],y0:tip[1],x1:tx};st='fly';SFX.cast();setCtl('');rinaPose='idle'}
function twitch(){if(!lure)return;SFX.twitch();lure.x=Math.max(PIER,lure.x-2.5);lure.y=Math.max(SURF+1,lure.y-1.5);lure.tw=.25;fishes.forEach(F=>{if(near(F))F.int+=F.f.act==='twitch'?.42:F.f.act==='any'?.5:F.f.act==='reel'?.08:-.2})}
function near(F){if(F.flee>0||!lure)return false;const dx=lure.x-F.x,dy=lure.y-F.y;const dd=Math.abs(depthOf(0,lure.y)-depthOf(0,F.y));return Math.hypot(dx,dy*1.4)<30&&(dd<5||Math.hypot(dx,dy)<12)}
function hookIt(){const dt=T-biter.t0;const perfect=dt<.32;SFX.hit();buzz(40);kick=1;big(perfect?'PERFECT HIT!':'HIT!',perfect?'#ffd45e':'#fff');hooked=biter.F;biter=null;
  fight={prog:perfect?32:18,ten:20,surge:0,next:rnd(1,2),warn:0,str:hooked.f.str,hx:lure.x,hy:lure.y};st='fight';setCtl('fight');rinaPose='reel';hold=false;$('seaFight').classList.remove('hide')}
// ---------- text pops
function big(t,c){const e=$('seaBig');e.textContent=t;e.style.color=c||'#fff';e.classList.remove('show');void e.offsetWidth;e.classList.add('show')}
function toastS(t){const e=$('seaToast');e.textContent=t;e.classList.remove('show');void e.offsetWidth;e.classList.add('show')}
// ---------- update
function update(dt){T+=dt;flash=Math.max(0,flash-dt);
  fishes.forEach(F=>{F.bob+=dt;if(F===hooked)return;if(F.flee>0){F.flee-=dt;F.x+=F.dir*28*dt;if(F.x<PIER-10||F.x>WW+10||F.flee<=0&&false){} return}
    const f=F.f,biting=biter&&biter.F===F;if(biting)return;
    let tgt=false;if(st==='act'&&lure&&near(F)){tgt=true;const sp=4+14*clamp(F.int,0,1);const dx=lure.x-F.x,dy=lure.y-F.y,L=Math.hypot(dx,dy)||1;if(L>2.5){F.x+=dx/L*sp*dt;F.y+=dy/L*sp*dt}F.dir=dx<0?-1:1;
      if(hold)F.int+=(f.act==='reel'?.34:f.act==='twitch'?.07:f.act==='any'?.5:-.25)*dt;else if(!lure.tw)F.int+=(f.act==='still'?(depthOf(0,lure.y)>15?.32:.1):f.act==='any'?.4:.02)*dt;
      if(F.int>=1&&L<4&&!biter&&!hooked){biter={F,t0:T};st='bite';setCtl('bite');SFX.bite();buzz([30,40,30]);return}}
    else{F.int=Math.max(0,F.int-.08*dt);F.x+=F.dir*F.sp*dt;const xr=[lerp(PIER+8,WW-6,f.x[0]),lerp(PIER+8,WW-6,f.x[1])];if(F.x<xr[0]){F.dir=1}if(F.x>xr[1]){F.dir=-1}
      const yt=yOf(F.x,clamp(depthOf(0,F.y),f.d[0],f.d[1]));F.y+=(yt-F.y)*dt}
    F.y=Math.min(F.y,seabed(F.x)-2);if(f.id==='bottle')F.y=SURF+1+Math.sin(F.bob*2)*.6});
  fishes=fishes.filter(F=>!(F.flee>0&&(F.x<PIER-12||F.x>WW+12)));while(fishes.length<9)fishes.push(spawnFish());
  if(st==='ready'&&hold&&cast){holdT+=dt;const ph=(holdT/1.3)%2;cast.pw=ph<1?ph:2-ph;cast.ang=(cast.ang+dt*400)%360;$('seaPw').style.height=(cast.pw*100)+'%';$('seaNeedle').style.transform='rotate('+cast.ang+'deg)';$('seaGold').style.transform='rotate('+cast.gold+'deg)'}
  if(st==='fly'){const f=cast.fly;f.t+=dt/(.5+f.x1/WW*.6);const t=Math.min(1,f.t);lure={x:lerp(f.x0,f.x1,t),y:lerp(f.y0,SURF,t)-Math.sin(t*Math.PI)*40,tw:0,sunk:0};if(t>=1){lure.y=SURF;st='sink';setCtl('sink');SFX.splash();splash(lure.x)}}
  if(st==='sink'&&lure){if(hold){lure.y=Math.min(seabed(lure.x)-2,lure.y+26*dt);lure.sunk=1}}
  if(st==='act'&&lure){lure.tw=Math.max(0,lure.tw-dt);if(hold){lure.x-=9*dt;lure.y=Math.max(SURF+1,lure.y-1.6*dt);if(Math.random()<dt*8)SFX.reel()}else if(!lure.tw){lure.y=Math.min(seabed(lure.x)-2,lure.y+1.2*dt)}
    if(lure.x<=PIER+2){lure=null;endCast(null)}}
  if(st==='bite'&&biter){lure.x+=Math.sin(T*40)*.3;biter.F.x=lure.x+(biter.F.dir<0?-1:1)*2;biter.F.y=lure.y;if(T-biter.t0>.8){const F=biter.F;biter=null;F.flee=3;F.int=-2;F.dir=F.x<lure.x?-1:1;toastS('놓쳤어요… 조금 더 빨리!');st='act';setCtl('act')}}
  if(st==='fight'&&fight){const g=fight,s=g.str;g.next-=dt;if(g.next<=0&&g.surge<=0&&g.warn<=0){g.warn=.45;SFX.warn();toastS('달아나요! 손을 떼요!')}
    if(g.warn>0){g.warn-=dt;if(g.warn<=0){g.surge=rnd(.6,1.1);kick=.7}}if(g.surge>0){g.surge-=dt;if(g.surge<=0)g.next=rnd(1.1,2.4)/(1+s*.12)}
    if(hold){g.prog+=(15-s*1.6)*dt;g.ten+=(16+s*5+(g.surge>0?55:0))*dt;if(Math.random()<dt*10)SFX.reel()}else{g.ten-=50*dt;g.prog-=(1.5+s*1.2+(g.surge>0?6:0))*dt}
    g.ten=clamp(g.ten,0,110);$('seaTen').style.width=Math.min(100,g.ten)+'%';$('seaTen').classList.toggle('hot',g.ten>75);$('seaProg').style.width=clamp(g.prog,0,100)+'%';$('seaFight').classList.toggle('surge',g.surge>0||g.warn>0);
    const t=clamp(g.prog/100,0,1);lure.x=lerp(g.hx,PIER+4,t)+(g.surge>0?Math.sin(T*30)*1.5:0);lure.y=lerp(g.hy,SURF+1,t*t);hooked.x=lure.x;hooked.y=lure.y;hooked.dir=g.surge>0?1:-1;
    if(g.ten>=100){SFX.snap();buzz(120);big('줄이 끊어졌어요…','#ff8080');lost()}else if(g.prog<=0){big('놓쳤어요…','#bfd0ff');lost()}else if(g.prog>=100){landed()}}
  kick=Math.max(0,kick-dt*2.5);rope(dt);fx(dt);
  // camera
  const tx=lure?clamp(lure.x-VW*.45,0,WW-VW):clamp(RX-VW*.3,0,WW-VW);camX+=(tx-camX)*Math.min(1,dt*(st==='fly'?6:3));
}
let splashes=[];function splash(x){for(let i=0;i<10;i++)splashes.push({x,y:SURF,vx:rnd(-12,12),vy:rnd(-30,-12),t:.6})}
function lost(){const F=hooked;hooked=null;fight=null;$('seaFight').classList.add('hide');if(F){F.flee=3;F.dir=1}endCast(null)}
function landed(){const F=hooked;hooked=null;fight=null;$('seaFight').classList.add('hide');fishes=fishes.filter(x=>x!==F);rinaPose='win';SFX.catch();buzz([40,30,60]);endCast(F.f)}
function endCast(f){st='result';setCtl('');bait--;
  if(!f){pend=null;setTimeout(()=>{toastS('아무것도 안 물었어요. 미끼 '+bait+'개 남음');afterCast()},300);return}
  const size=f.sz[1]?ri(f.sz[0],f.sz[1]):0,isNew=!SV.dex[f.id];const rec=SV.dex[f.id]||{n:0,max:0};rec.n++;rec.max=Math.max(rec.max,size);SV.dex[f.id]=rec;SV.coins+=f.v;
  let extra='';if(f.key){SV.items.slimefish=(SV.items.slimefish||0)+1;extra='<p class="sx">🧪 슬라임 해독제 +1 · 슬라임 킹이 약해지고 덜 분열해요</p>'}
  if(f.id==='scorpion'){SV.items.spine=(SV.items.spine||0)+1;extra='<p class="sx">🧤 가시 장갑 +1 · 가시돌이 대장의 가시 반사 절반</p>'}
  if(f.id==='bream'){SV.items.bream=(SV.items.bream||0)+1;extra='<p class="sx">🍱 도미구이 +1 · 보스전 시작 때 HP 15 회복</p>'}
  if(f.id==='bottle'){const L=LETTERS[SV.letters]||LETTERS[0];SV.letters++;extra='<div class="letter"><b>'+esc(L[0])+'</b><p>'+esc(L[1])+'</p><i>카이가</i></div>'}
  if(isNew&&f.id!=='bottle')extra+='<p class="sx">📖 새로운 물고기! 카이 최대 HP +1</p>';
  saveV();catches.push({f,size});
  const im=fishImg(f);const art=im?'<img src="'+ASSET+'fb_'+f.id+'.png" alt="">':'<canvas id="seaFb" width="'+f.len+'" height="'+Math.ceil(f.len*.5)+'"></canvas>';
  showCard('<div class="cc'+(f.legend?' legend':'')+'">'+(isNew?'<span class="new">NEW</span>':'')+'<div class="cart">'+art+'</div><h3>'+esc(f.n)+'</h3>'+(size?'<p class="sz">'+size+' cm'+(rec.max===size&&!isNew?' · 최고 기록!':'')+'</p>':'')+'<p class="in">'+esc(f.info)+'</p><p class="pr">좋아하는 움직임: <b>'+ACTN[f.act]+'</b> · 💰 +'+f.v+'</p>'+extra+'<button class="sb big" id="seaNext">'+(bait>0?'계속 낚기 (미끼 '+bait+')':'오늘의 결과 보기')+'</button>'+(bait>0?'<div class="row2"><button class="sb" id="seaRDex">📖 도감</button><button class="sb" id="seaQuit">🏠 그만하기</button></div>':'')+'</div>');
  const bind=()=>{const fc=$('seaFb');if(fc)drawFishFB(fc.getContext('2d'),f,0,0,-1);$('seaNext').onclick=()=>{hideCard();afterCast()};
    if($('seaRDex'))$('seaRDex').onclick=()=>dex(()=>{showCard(html);bind()});if($('seaQuit'))$('seaQuit').onclick=()=>{hideCard();summary()}};
  const html=$('seaCard').innerHTML;bind()}
function afterCast(){if(bait>0)ready();else summary()}
function showCard(h){$('seaCard').innerHTML=h;$('seaCard').classList.remove('hide')}
function hideCard(){$('seaCard').classList.add('hide')}
function dexCount(){return FISH.filter(f=>f.id!=='bottle'&&SV.dex[f.id]).length}
function summary(){st='menu';setCtl('');const tot=catches.reduce((s,c)=>s+c.f.v,0);
  showCard('<div class="cc"><h3>오늘의 낚시 결과</h3><div class="sumList">'+(catches.length?catches.map(c=>'<span>'+esc(c.f.n)+(c.size?' '+c.size+'cm':'')+'</span>').join(''):'<span>빈손이에요… 다음엔 깊이를 바꿔 봐요!</span>')+'</div><p class="pr">💰 +'+tot+' · 도감 '+dexCount()+'/8</p><p class="sx">도감 1종마다 카이의 최대 HP +1 (다음 탑 도전부터)</p><button class="sb big" id="seaAgain">한 번 더 낚기</button><button class="sb" id="seaHome">마을로</button></div>');
  $('seaAgain').onclick=()=>{hideCard();newSession()};$('seaHome').onclick=()=>{hideCard();menu()}}
function menu(){st='menu';setCtl('');const m=meta();
  showCard('<div class="cc menu"><h3>물빛 마을 선착장</h3><p class="in">리나의 낚시터예요. 한 번에 미끼 10개로 낚시해요.</p><div class="spots"><span class="on">🌊 마을 선착장</span><span>🔒 강 하구</span><span>🔒 먼바다</span><span>🔒 얼음 호수</span><span>🔒 용암 웅덩이</span></div><p class="pr">도감 '+dexCount()+'/8 · 💰 '+SV.coins+(SV.items.slimefish?' · 🧪 '+SV.items.slimefish:'')+(SV.items.spine?' · 🧤 '+SV.items.spine:'')+(SV.items.bream?' · 🍱 '+SV.items.bream:'')+'</p><button class="sb big" id="seaGo">🎣 낚시 시작</button><button class="sb" id="seaDex">📖 도감</button></div>');
  $('seaGo').onclick=()=>{if(!SV.rinaTut){rinaTalk([[1,'오빠 도와주러 왔구나? 낚시는 내가 알려 줄게!'],[0,'물고기마다 좋아하는 움직임이 달라. 미끼를 던지고 나서 맞춰 줘야 물어.'],[0,'🌀 감기: 버튼을 꾹 눌러 쭉 감아 줘. 고등어, 도미처럼 빠른 애들이 좋아해.'],[0,'톡! 톡!: 짧게 툭툭 튕겨 줘. 정어리, 복어, 놀래기가 좋아해.'],[3,'가만히: 깊이 가라앉히고 기다려. 바닥에 사는 쏨뱅이는 이걸 좋아해.'],[2,'물면 바로 챔질! 싸울 때 "달아나요!"가 뜨면 손을 떼야 줄이 안 끊어져.'],[1,'잡은 물고기의 좋아하는 움직임은 도감에 적혀. 같이 채워 보자!']],()=>{SV.rinaTut=1;saveV();hideCard();newSession()});return}hideCard();newSession()};$('seaDex').onclick=()=>dex()}
function rinaTalk(lines,cb){let i=0;const step=()=>{if(i>=lines.length){cb&&cb();return}const [fc,t]=lines[i++];showCard('<div class="cc talk"><div class="rface" style="background-position:'+['0 0','100% 0','0 100%','100% 100%'][fc]+'"></div><div class="tx"><b>리나</b><p>'+esc(t)+'</p></div><button class="sb big" id="seaNx">'+(i<lines.length?'다음 ▶':'좋아, 해 볼게!')+'</button></div>');$('seaNx').onclick=()=>{SFX.sel&&SFX.sel();step()}};step()}
function dex(cb){const back=st;showCard('<div class="cc"><h3>물고기 도감 '+dexCount()+'/8</h3><div class="dex">'+FISH.map(f=>{const r=SV.dex[f.id],im=fishImg(f);return '<div class="dx'+(r?'':' no')+'">'+(im?'<img src="'+ASSET+'fb_'+f.id+'.png" alt="">':'<i style="background:'+f.col+'"></i>')+'<b>'+(r?esc(f.n):'???')+'</b><small>'+(r?(r.max?'최대 '+r.max+'cm · ':'')+ACTN[f.act]:f.d[0]+'~'+f.d[1]+'m')+'</small></div>'}).join('')+'</div><button class="sb big" id="seaDexX">닫기</button></div>');
  $('seaDexX').onclick=()=>{if(cb)cb();else if(back==='menu')menu();else hideCard()}}
// ---------- draw
const PLX=!/[?&]pl=0/.test(location.search),MO=()=>OPT.motion;let kick=0,RP=null,bub=[];
function tile(im,x,y,w,h){let s=((x%w)+w)%w-w;for(;s<VW;s+=w)lx.drawImage(im,Math.round(s),Math.round(y),w,h)}
// 수면 아래 효과: 빛줄기·거품(월드 좌표)
function fx(dt){if(Math.random()<dt*2.2)bub.push({x:rnd(PIER+6,WW-4),y:0,v:rnd(7,13),p:Math.random()*6});
  bub.forEach(b=>{if(!b.y)b.y=seabed(b.x)-2;b.y-=b.v*dt;b.p+=dt*4});bub=bub.filter(b=>b.y>SURF+1)}
function drawWater(cx){if(MO())for(let k=0;k<4;k++){const x=150+k*68-cx*.85+Math.sin(T*.25+k)*6,a=.05+.035*Math.sin(T*.8+k*1.7);if(x<-60||x>VW+20)continue;
    lx.globalAlpha=Math.max(0,a);lx.fillStyle='#d8fbff';lx.beginPath();lx.moveTo(x,SURF+1);lx.lineTo(x+9,SURF+1);lx.lineTo(x-14,SURF+78);lx.lineTo(x-30,SURF+78);lx.fill()}
  lx.globalAlpha=1;lx.fillStyle='#d8f8ffaa';bub.forEach(b=>{const x=Math.round(b.x-cx+Math.sin(b.p)*.8);if(x>=0&&x<VW)lx.fillRect(x,Math.round(b.y),1,1)});
  lx.fillStyle='#ffffffcc';const f=Math.floor(T*3);for(let sx=0;sx<VW;sx++){const wx=sx+cx,h=((wx*73856093)^(f*19349663))>>>0;if(wx>PIER&&h%97<2)lx.fillRect(sx,SURF+(h%3),1,1)}}
function drawFg(cx){const F=IM.l_fg;if(!F||!PLX)return;const w=F.width,h=F.height,y0=H-h+5,ox=-cx*1.3;let s=((ox%w)+w)%w-w;lx.globalAlpha=.92;
  for(let n=0;s<VW;s+=w,n++)for(let r=0;r<h;r+=2){const k=Math.pow(1-r/h,1.6),o=MO()?Math.round(k*2.4*Math.sin(T*1.5+n*1.9+r*.04)):0;lx.drawImage(F,0,r,w,2,Math.round(s)+o,y0+r,w,2)}lx.globalAlpha=1}
function drawBg(){const S=IM.l_sky,Fr=IM.l_far,M=IM.l_main;if(PLX&&S&&Fr&&M){const cx=camX;tile(S,-cx*.12-(MO()?T*1.2:0),0,S.width,S.height);{const w=Math.round(Fr.width*.6),h=Math.round(Fr.height*.6);tile(Fr,-cx*.3,48-h,w,h)}lx.drawImage(M,-Math.round(cx),0,WW,H);drawWater(Math.round(cx));return}
  const bg=IM.bg;if(bg){lx.drawImage(bg,-Math.round(camX),0,WW,H);drawWater(Math.round(camX));return}
  const sky=lx.createLinearGradient(0,0,0,SURF);sky.addColorStop(0,'#5aa8e8');sky.addColorStop(1,'#bfe6ff');lx.fillStyle=sky;lx.fillRect(0,0,VW,SURF);
  const wa=lx.createLinearGradient(0,SURF,0,H);wa.addColorStop(0,'#3ac0d0');wa.addColorStop(.45,'#1a6aa0');wa.addColorStop(1,'#0a1f48');lx.fillStyle=wa;lx.fillRect(0,SURF,VW,H-SURF);
  lx.fillStyle='#e8d8a8';for(let sx=0;sx<VW;sx++){const wx=sx+camX;lx.fillRect(sx,Math.round(seabed(wx)),1,H)}
  lx.fillStyle='#c8b888';for(let sx=0;sx<VW;sx+=3){const wx=sx+Math.round(camX);if((wx*7)%11<2)lx.fillRect(sx,Math.round(seabed(wx))-1,2,1)}
  lx.fillStyle='#ffffff55';for(let sx=0;sx<VW;sx++)if(((sx+Math.round(camX))+Math.floor(T*4))%9===0)lx.fillRect(sx,SURF,2,1);
  const px=PIER-Math.round(camX);if(px>-40){lx.fillStyle='#8a5a3a';lx.fillRect(px-PIER,SURF-6,PIER,3);lx.fillStyle='#5a3a22';for(let i=4;i<PIER;i+=9)lx.fillRect(px-PIER+i,SURF-3,2,20)}}
// 낚싯줄: 베를레 밧줄. 상태에 따라 느슨함·팽팽함이 달라지고 물속에선 저항을 받는다
function rope(dt){if(!lure||rinaPose==='win'){RP=null;return}const N=16,a=tip,b=[lure.x,lure.y+lureBob()];
  if(!RP)RP=Array.from({length:N},(_,i)=>{const t=i/(N-1),x=lerp(a[0],b[0],t),y=lerp(a[1],b[1],t);return{x,y,px:x,py:y}});
  const D=Math.hypot(b[0]-a[0],b[1]-a[1]),f=fight,sl=st==='fight'?(hold?.97:1.0):st==='bite'?.99:st==='fly'?1.03:hold&&st==='act'?1.0:1.1,seg=D*sl/(N-1);
  const n=clamp(Math.round(dt*60),1,3);for(let k=0;k<n;k++){for(let i=1;i<N-1;i++){const p=RP[i],uw=p.y>SURF,dm=uw?.86:.97,vx=(p.x-p.px)*dm,vy=(p.y-p.py)*dm;p.px=p.x;p.py=p.y;
      p.x+=vx+(uw&&MO()?Math.sin(T*1.4+i*.6)*.012:0);p.y+=vy+(uw?.018:.09);if(f&&f.surge>0&&MO()){p.x+=rnd(-.35,.35);p.y+=rnd(-.35,.35)}}
    RP[0].x=a[0];RP[0].y=a[1];RP[N-1].x=b[0];RP[N-1].y=b[1];
    for(let it=0;it<10;it++)for(let i=0;i<N-1;i++){const p=RP[i],q=RP[i+1],dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy)||1e-4,e=(d-seg)/d*.5;
      if(i>0){p.x+=dx*e;p.y+=dy*e}if(i+1<N-1){q.x-=dx*e;q.y-=dy*e}}}}
function lureBob(){return lure&&MO()&&(st==='sink'||st==='act')&&lure.y<=SURF+1.5&&!hold?Math.round(Math.sin(T*3)*.6):0}
function line(x0,y0,x1,y1,c){lx.strokeStyle=c;lx.lineWidth=1;lx.beginPath();lx.moveTo(x0+.5,y0+.5);lx.lineTo(x1+.5,y1+.5);lx.stroke()}
function draw(){if(!cv.width)return;const kx=MO()&&kick?Math.round(Math.sin(T*55)*kick*2):0,ky=MO()&&kick?Math.round(Math.cos(T*47)*kick*1.5):0;lx.setTransform(Q,0,0,Q,kx*Q,ky*Q);lx.imageSmoothingEnabled=false;lx.clearRect(-4,-4,VW+8,H+8);drawBg();const cx=Math.round(camX);
  // fish
  fishes.forEach(F=>{const f=F.f,shown=F===hooked||(biter&&biter.F===F)||f.id==='bottle';const im=shown?fishImg(f):null;const s=shown&&!im?fbCan(f):sil(f);const src=im||s,dv=(im||s._hi)?Q:1,w=src.width/dv,h=src.height/dv;const x=Math.round(F.x-cx-w/2),y=Math.round(F.y-h/2+Math.sin(F.bob*3)*.5);if(x>VW+30||x<-w-30)return;
    lx.save();lx.globalAlpha=shown?1:clamp(.25+.4*(1-depthOf(0,F.y)/MAXD),.2,.6);if(F.dir>0){lx.translate(x+w,y);lx.scale(-1,1);lx.drawImage(src,0,0,w,h)}else lx.drawImage(src,x,y,w,h);lx.restore()});
  // rina
  const rp={idle:'rina_idle',cast:'rina_cast',reel:'rina_reel',win:'rina_win'}[rinaPose],ri_=IM[rp]||IM.rina_idle;const rx=RX-cx,ry=RY;let tipX=rx+10,tipY=ry-18;
  if(ri_){const w=ri_.width/Q,h=ri_.height/Q,x0=rx-w/2,y0=ry-h;lx.drawImage(ri_,x0,y0,w,h);const t=TIP[IM[rp]?rp:'rina_idle']||TIP.rina_idle;tipX=x0+t[0]/Q;tipY=y0+t[1]/Q}else{lx.fillStyle='#e8c070';lx.fillRect(rx-4,ry-26,9,4);lx.fillStyle='#3a8a4a';lx.fillRect(rx-3,ry-16,7,12);lx.fillStyle='#f0d0b0';lx.fillRect(rx-2,ry-22,5,6);line(rx+3,ry-14,tipX,tipY,'#8a5a3a')}
  tip=[tipX+cx,tipY];
  // line & lure
  if(lure){const lxp=lure.x-cx,lyp=lure.y+lureBob();if(rinaPose!=='win'){if(RP){lx.strokeStyle='#ffffffaa';lx.lineWidth=1;lx.beginPath();lx.moveTo(tipX+.5,tipY+.5);for(let i=1;i<RP.length-1;i++)lx.lineTo(Math.round(RP[i].x-cx)+.5,Math.round(RP[i].y)+.5);lx.lineTo(lxp+.5,lyp+.5);lx.stroke()}else line(tipX,tipY,lxp,lyp,'#ffffffaa')}lx.fillStyle=lure.tw?'#fff':'#ff4a5a';lx.fillRect(Math.round(lxp)-1,Math.round(lyp)-1,3,2);if(lure.tw){lx.fillStyle='#ffffff88';lx.fillRect(Math.round(lxp)-3,Math.round(lyp)-3,7,1)}}
  splashes.forEach(p=>{p.t-=1/60;p.x+=p.vx/60;p.y+=p.vy/60;p.vy+=90/60;lx.fillStyle='#e8fbff';lx.fillRect(Math.round(p.x-cx),Math.round(p.y),1,1)});splashes=splashes.filter(p=>p.t>0);drawFg(cx);
  ctx.imageSmoothingEnabled=false;ctx.clearRect(0,0,cv.width,cv.height);ctx.drawImage(lo,0,0,lo.width,lo.height,0,0,VW*P*(cv.width/cv.getBoundingClientRect().width),cv.height);
  // HUD
  $('seaBait').textContent='🪱 '+bait;$('seaDepth').classList.toggle('hide',!lure||st==='fly'||st==='ready');if(lure){const d=depthOf(0,lure.y);$('seaDm').style.top=(d/MAXD*100)+'%';$('seaDv').textContent=d.toFixed(1)+'m'}
  if(biter&&lure){const e=$('seaBang');e.classList.remove('hide');e.style.left=((lure.x-cx)/VW*100)+'%';e.style.top=((lure.y-10)/H*100)+'%'}else $('seaBang').classList.add('hide')}
function loop(t){raf=requestAnimationFrame(loop);const dt=Math.min(.05,(t-(last||t))/1000);last=t;if(st!=='menu'||true)update(dt);draw()}
$('seaDexB').onclick=()=>dex();
function enter(){SV=Object.assign({dex:{},items:{},coins:0,letters:0,sessions:0},load(KS)||{});resize();last=0;cancelAnimationFrame(raf);raf=requestAnimationFrame(loop);menu()}
function leave(){cancelAnimationFrame(raf);hold=false;pressed={}}
window.CARTS=window.CARTS||{};
window.CARTS.sea={label:'던지기',a:()=>{const b=$('seaCtl').querySelector('.sb');if(b){press(b.id,true);setTimeout(()=>press(b.id,false),st==='ready'?700:120)}},b:()=>dex(),up:()=>{},down:()=>{},enter,leave};
})();
