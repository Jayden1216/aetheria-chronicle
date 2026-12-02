(()=>{
const R=document.getElementById('scrTower');const $=id=>R.querySelector('#'+id);
const rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
// ---------- sound
let ac=null;
const tone=(f,d=.08,type='square',v=.05,slide=0,delay=0)=>{if(!OPT.sfx)return;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+delay;o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(40,f*slide),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+d+.02)}catch(e){}};
const seq=(ns,step=.09,type='square',v=.045)=>ns.forEach((f,i)=>f&&tone(f,step*1.3,type,v,0,i*step));
const SFX={sel:()=>tone(880,.04,'square',.03),drop:()=>{tone(220,.08,'triangle',.06,.6);tone(120,.1,'square',.03,.5)},perfect:n=>{seq([784+n*40,1047+n*50],.05,'square',.04)},cut:()=>tone(320,.12,'sawtooth',.03,.4),over:()=>seq([523,392,330,196],.12,'triangle',.05),mile:()=>seq([523,659,784,1047],.07),unlock:()=>seq([659,784,988,1319,0,1568],.07),coin:()=>seq([1319,1760],.05,'square',.035)};
const buzz=ms=>{if(!OPT.vib)return;try{navigator.vibrate&&navigator.vibrate(ms)}catch(e){}};
// ---------- save
const load=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}};
const store=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const KT='aeth_tower';let TW=null;const loadT=()=>TW=Object.assign({best:0,plays:0,unl:{},ult:null,intro:0},load(KT)||{});const saveT=()=>store(KT,TW);
const coins=()=>(load('aeth_sea')||{}).coins||0;
const addCoins=n=>{const s=load('aeth_sea')||{};s.coins=Math.max(0,(s.coins||0)+n);store('aeth_sea',s)};
const clear1=()=>!!(load('aeth_adv_meta')||{}).clear1;
// ---------- skills to unlock
const SK=[
 {id:'jinx',who:'모찌',kind:'카드',n:'불운의 주문',d:'모든 적 불운 2, 카드 1장 뽑기',art:'assets/adv/c_jinx.png',fl:6,cost:30},
 {id:'gale',who:'카이',kind:'카드',n:'질풍',d:'피해 3 ×3',art:'assets/adv/c_gale.png',fl:10,cost:40},
 {id:'flame',who:'카이',kind:'카드',n:'불꽃 베기',d:'피해 10, 화상 3',art:'assets/adv/c_flame.png',fl:14,cost:50},
 {id:'resolve',who:'카이',kind:'카드',n:'결의',d:'매 턴 시작 방어 3',art:'assets/adv/c_resolve.png',fl:18,cost:60},
 {id:'cleave',who:'카이',kind:'카드',n:'대지 가르기',d:'피해 26',art:'assets/adv/c_cleave.png',fl:22,cost:80,story:1},
 {id:'tempest',who:'카이',kind:'필살기',n:'천풍난무',d:'모든 적에게 피해 12 ×2',art:'assets/adv/u_tempest.webp',fl:26,cost:100,story:1},
 {id:'fang',who:'카이',kind:'필살기',n:'용아일섬',d:'가장 체력 높은 적에게 피해 40',art:'assets/adv/u_fang.webp',fl:30,cost:120,story:1},
 {id:'combo1',who:'카이&모찌',kind:'콤비기',n:'쌍천격',d:'2장 클리어 후 공개',art:'',fl:35,cost:150,story:2,soon:1},
 {id:'brin1',who:'브린',kind:'동료 기술',n:'???',d:'2장에서 브린이 합류하면 공개',art:'',fl:40,cost:150,story:2,soon:1}];
const storyOk=s=>!s.story||(s.story===1&&clear1());
// ---------- canvas & world
const cv=$('twCv'),ctx=cv.getContext('2d');let W=390,H=700,dpr=1;
function resize(){const r=cv.getBoundingClientRect();if(!r.width)return;dpr=Math.min(3,window.devicePixelRatio||1);cv.width=Math.round(r.width*dpr);cv.height=Math.round(r.height*dpr);W=r.width;H=r.height}
window.addEventListener('resize',()=>{if(window.CART==='tower')resize()});
const IMG={};[['bg','assets/tower/bg.webp'],['mo','assets/tower/mochi_fly.png','assets/adv/mb_fly.png'],['mc','assets/tower/mochi_cheer.png','assets/adv/mb_cheer.png']].forEach(([k,src,fb])=>{const i=new Image();i.onerror=()=>{if(fb&&!i.fb){i.fb=1;i.src=fb}else i.bad=1};i.src=src;IMG[k]=i});
const ok=i=>i&&!i.bad&&i.complete&&i.naturalWidth;
const BH=24;// block height in css px
let G=null;// game state
let T=0,last=0,raf=0,camY=0,camT=0,parts=[],flash=0,shake=0,bubble=null;
const bgS=()=>Math.max(W/IMG.bg.naturalWidth,H/IMG.bg.naturalHeight);const bgH=()=>ok(IMG.bg)?IMG.bg.naturalHeight*bgS():0;const baseY=()=>ok(IMG.bg)?H-bgH()*.172-BH:H-92;
function newGame(){const w=Math.round(W*(ok(IMG.bg)?.42:.52));G={on:true,n:0,blocks:[{x:(W-w)/2,w}],cur:null,combo:0,perf:0,fall:[],speed:150};camY=0;camT=0;spawn();hint('화면을 탭해서 블록을 떨어뜨려요. 딱 맞추면 PERFECT!');TW.plays++;saveT();say(0,'영차! 높이 쌓아 보자!',1600)}
function spawn(){const top=G.blocks[G.blocks.length-1],dir=G.n%2?1:-1;G.cur={x:dir>0?-top.w:W,w:top.w,dir,v:Math.min(520,150+G.n*9)}}
function drop(){if(!G||!G.on||!G.cur)return;const c=G.cur,top=G.blocks[G.blocks.length-1];const d=c.x-top.x;
  if(Math.abs(d)<=5){c.x=top.x;G.combo++;G.perf++;if(G.combo>=3)c.w=Math.min(W*.6,c.w+6);flash=1;SFX.perfect(Math.min(8,G.combo));buzz(18);big(G.combo>1?'PERFECT ×'+G.combo:'PERFECT!','#ffd45e');if(G.combo===3)say(1,'모찌가 신났어! 블록이 커져!',1400)}
  else{const l=Math.max(c.x,top.x),r=Math.min(c.x+c.w,top.x+top.w);if(r-l<=0){G.fall.push({x:c.x,w:c.w,y:yOf(G.blocks.length),vy:0,rot:0,i:G.blocks.length});G.cur=null;over();return}
    const cutX=d>0?r:c.x,cutW=c.w-(r-l);G.fall.push({x:cutX,w:cutW,y:yOf(G.blocks.length),vy:0,rot:0,i:G.blocks.length});c.x=l;c.w=r-l;G.combo=0;SFX.cut()}
  SFX.drop();G.blocks.push({x:c.x,w:c.w});G.n++;shake=.25;$('twNow').textContent=G.n+'층';
  for(let i=0;i<8;i++)parts.push({x:rnd(c.x,c.x+c.w),y:yOf(G.blocks.length-1)+BH,vx:rnd(-40,40),vy:rnd(-80,-20),t:rnd(.3,.6),c:'#e8dcc0'});
  if(G.n%10===0){SFX.mile();big(G.n+'층 돌파!','#bfe6ff');say(1,['좋아, 계속 가자!','우와, 등대보다 높아!','구름까지 닿겠다!'][Math.min(2,G.n/10-1|0)],1600)}
  camT=Math.max(0,(G.blocks.length)*BH-(baseY()-H*.42));spawn()}
const yOf=i=>baseY()-i*BH;// top y of block index i (0 = base)
function over(){G.on=false;SFX.over();buzz([40,40,80]);const n=G.n,nb=n>TW.best;if(nb)TW.best=n;const coin=Math.floor(n/5);if(coin)addCoins(coin);saveT();hud();
  const newly=SK.filter(s=>!s.soon&&!TW.unl[s.id]&&n>=s.fl&&storyOk(s));
  setTimeout(()=>{showCard('<div class="cc"><h3>'+n+'층!</h3>'+(nb?'<span class="new">NEW 기록</span>':'')+'<p class="pr">최고 기록 '+TW.best+'층 · PERFECT '+G.perf+'번</p>'+(coin?'<p class="sx">💰 '+coin+' 획득 (5층마다 1)</p>':'')+
    '<div class="hd">'+faceOf(nb?1:n>=10?0:3)+'<div class="tx"><p>'+(nb?'최고 기록이야! 카이, 대단해!':n>=10?'조금만 더 하면 새 기술을 배울 수 있어!':'괜찮아, 다시 해 보자!')+'</p></div></div>'+
    (newly.length?'<p class="in">이제 해금할 수 있어요: '+newly.map(s=>esc(s.n)).join(', ')+'</p>':'')+
    '<button class="sb big" id="twAgain">🗼 다시 쌓기</button><button class="sb" id="twSk">📜 기술 해금</button></div>');
    $('twAgain').onclick=()=>{hideCard();newGame()};$('twSk').onclick=skills},900)}
// ---------- update/draw
function update(dt){T+=dt;if(G&&G.cur&&G.on){const c=G.cur;c.x+=c.dir*c.v*dt;if(c.x>W-c.w*.15&&c.dir>0)c.dir=-1;if(c.x<-c.w*.85&&c.dir<0)c.dir=1}
  camY=lerp(camY,camT,Math.min(1,dt*5));flash=Math.max(0,flash-dt*3);shake=Math.max(0,shake-dt*3);
  if(G)G.fall.forEach(f=>{f.vy+=900*dt;f.y+=f.vy*dt;f.rot+=dt*2});if(G)G.fall=G.fall.filter(f=>f.y+camY<H+200);
  parts.forEach(p=>{p.t-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=300*dt});parts=parts.filter(p=>p.t>0);
  if(bubble){bubble.t-=dt;if(bubble.t<=0){bubble=null;$('twSay').classList.add('hide')}}}
const shd=(h,f)=>{const n=parseInt(h.slice(1),16),r=n>>16,g=n>>8&255,b=n&255,m=v=>Math.max(0,Math.min(255,Math.round(f>1?v+(255-v)*(f-1):v*f)));return 'rgb('+m(r)+','+m(g)+','+m(b)+')'};
function block(x,y,w,i,glow,active){x=Math.round(x);y=Math.round(y);w=Math.round(w);if(w<2)return;
  const base=i===0,red=!base&&Math.floor((i-1)/2)%2===1,c=base?'#8a8478':red?'#d23c3c':'#efe6d4',trim=!base&&i%5===0;
  // outline + cylinder shading in vertical strips
  ctx.fillStyle='#1a1220';ctx.fillRect(x-2,y-2,w+4,BH+3);
  const S=3;for(let k=0;k<w;k+=S){const t=(k+S/2)/w,f=t<.3?lerp(.72,1.12,t/.3):lerp(1.12,.62,(t-.3)/.7);ctx.fillStyle=shd(c,f);ctx.fillRect(x+k,y,Math.min(S,w-k),BH-1)}
  // brick courses
  const half=(BH-1)/2;ctx.fillStyle=shd(c,.55);ctx.fillRect(x,y+Math.round(half),w,1);
  for(let row=0;row<2;row++){const off=((i+row)%2)?9:0;for(let k=off+6;k<w-3;k+=18)ctx.fillRect(x+k,y+row*Math.round(half)+1,1,Math.round(half)-1)}
  // top highlight, bottom shadow
  ctx.fillStyle=shd(c,1.35);ctx.fillRect(x+2,y,w-4,2);ctx.fillStyle=shd(c,.45);ctx.fillRect(x,y+BH-3,w,2);
  if(trim){ctx.fillStyle='#c8902a';ctx.fillRect(x,y,w,3);ctx.fillStyle='#ffd45e';ctx.fillRect(x+2,y,w-4,1);
    const wx=x+Math.round(w*.42)-5;if(w>24){ctx.fillStyle='#1a1220';ctx.fillRect(wx-1,y+5,12,BH-9);ctx.fillStyle='#ffd45e';ctx.fillRect(wx,y+6,10,BH-11);ctx.fillStyle='#fff6c0';ctx.fillRect(wx+1,y+7,3,3)}}
  if(base){ctx.fillStyle='#5a5448';for(let k=8;k<w-4;k+=22)ctx.fillRect(x+k,y+4,3,3)}
  if(active){ctx.globalAlpha=.5+.3*Math.sin(T*8);ctx.strokeStyle='#ffe27a';ctx.lineWidth=2;ctx.strokeRect(x-3,y-3,w+6,BH+5);ctx.globalAlpha=1}
  if(glow){ctx.fillStyle='rgba(255,240,170,'+glow*.75+')';ctx.fillRect(x,y,w,BH-1)}}
function draw(){if(!cv.width)return;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.imageSmoothingEnabled=false;
  // sky
  const sk=ctx.createLinearGradient(0,0,0,H);const up=clamp(camY/1600,0,1);sk.addColorStop(0,'rgb('+Math.round(lerp(40,8,up))+','+Math.round(lerp(30,10,up))+','+Math.round(lerp(90,40,up))+')');sk.addColorStop(1,'rgb('+Math.round(lerp(255,60,up))+','+Math.round(lerp(150,50,up))+','+Math.round(lerp(90,120,up))+')');ctx.fillStyle=sk;ctx.fillRect(0,0,W,H);
  ctx.fillStyle='#fff';for(let i=0;i<40;i++){const sx=(i*97)%W,sy=((i*53+camY*.2)%H);ctx.globalAlpha=up*.8*(.4+.6*Math.abs(Math.sin(T*2+i)));ctx.fillRect(sx,sy,2,2)}ctx.globalAlpha=1;
  // bg image (parallax)
  const bg=IMG.bg;if(ok(bg)){const s=bgS(),bw=bg.naturalWidth*s,bh=bg.naturalHeight*s;ctx.imageSmoothingEnabled=true;ctx.drawImage(bg,(W-bw)/2,H-bh+camY*.45,bw,bh);ctx.imageSmoothingEnabled=false}
  else{const gy=H-80+camY*.45;ctx.fillStyle='#2a5a8a';ctx.fillRect(0,gy,W,H);ctx.fillStyle='#5a4a3a';ctx.fillRect(0,gy-30,W,40);ctx.fillStyle='#f4efe4';ctx.fillRect(18,gy-150,26,120);ctx.fillStyle='#e04848';for(let k=0;k<4;k++)ctx.fillRect(18,gy-150+k*30,26,14);ctx.fillStyle='#ffd45e';ctx.fillRect(16,gy-166,30,16)}
  const sh=shake?rnd(-1,1)*shake*6:0;ctx.save();ctx.translate(sh,camY);
  // base platform
  const by=baseY()+BH;if(!ok(IMG.bg)){ctx.fillStyle='#1a1220';ctx.fillRect(W*.18-2,by-2,W*.64+4,22);ctx.fillStyle='#7a6a5a';ctx.fillRect(W*.18,by,W*.64,18);ctx.fillStyle='#9a8a78';ctx.fillRect(W*.18,by,W*.64,5)}
  if(!G){const w=Math.round(W*(ok(IMG.bg)?.42:.52));block((W-w)/2,yOf(0),w,0,0)}
  if(G){G.blocks.forEach((b,i)=>block(b.x,yOf(i),b.w,i,i&&i===G.blocks.length-1?flash:0));
    
    if(G.cur){block(G.cur.x,yOf(G.blocks.length),G.cur.w,G.blocks.length,0,1);ctx.globalAlpha=.35;ctx.fillStyle='#fff';ctx.fillRect(G.cur.x,yOf(G.blocks.length)+BH-2,G.cur.w,2);ctx.globalAlpha=1}
    G.fall.forEach(f=>{ctx.save();ctx.translate(f.x+f.w/2,f.y+BH/2);ctx.rotate(f.rot*(f.x<W/2?-1:1));block(-f.w/2,-BH/2,f.w,f.i||3,0);ctx.restore()})}
  parts.forEach(p=>{ctx.fillStyle=p.c;ctx.fillRect(p.x,p.y,3,3)});
  // mochi near the top of the tower
  const ti=G?G.blocks.length:1,mo=(G&&G.combo>=2)?IMG.mc:IMG.mo;if(ok(mo)){const mh=Math.min(96,W*.24),mw=mo.naturalWidth*mh/mo.naturalHeight,my=yOf(ti)-mh-30+Math.sin(T*3)*6;ctx.drawImage(mo,W-mw-14,my,mw,mh)}
  ctx.restore()}
function loop(t){raf=requestAnimationFrame(loop);const dt=Math.min(.05,(t-(last||t))/1000);last=t;update(dt);draw()}
// ---------- UI
function big(t,c){const e=$('twBig');e.textContent=t;e.style.color=c||'#fff';e.classList.remove('show');void e.offsetWidth;e.classList.add('show')}
function toastT(t){const e=$('twToast');e.textContent=t;e.classList.remove('show');void e.offsetWidth;e.classList.add('show')}
function hint(t){$('twHint').textContent=t}
function say(e,t,ms){const b=$('twSay');b.innerHTML=faceOf(e)+'<p>'+esc(t)+'</p>';b.classList.remove('hide');bubble={t:(ms||1500)/1000}}
function showCard(h){$('twCard').innerHTML=h;$('twCard').classList.remove('hide')}
function hideCard(){$('twCard').classList.add('hide')}
function hud(){$('twCoin').textContent='💰 '+coins();$('twBest').textContent='🏆 '+TW.best+'층'}
const FP=['0 0','100% 0','0 100%','100% 100%'];const faceOf=e=>'<div class="face" style="background-position:'+FP[e||0]+'"></div>';
function talk(lines,cb){let i=0;const step=()=>{if(i>=lines.length){cb&&cb();return}const [e,tx]=lines[i++];showCard('<div class="cc talk">'+faceOf(e)+'<div class="tx"><b>모찌</b><p>'+esc(tx)+'</p></div><button class="sb big" id="twNx">'+(i<lines.length?'다음 ▶':'좋아!')+'</button></div>');$('twNx').onclick=()=>{SFX.sel();step()}};step()}
function menu(){hud();hint('');G=null;
  if(!TW.intro){TW.intro=1;saveT();talk([[1,'여기는 등대 수련장! 카이랑 내가 몰래 특훈하는 곳이야.'],[0,'움직이는 돌 블록을 탭해서 떨어뜨려. 아래 블록이랑 겹친 만큼만 남아.'],[3,'딱 맞추면 PERFECT! 세 번 연속이면 블록이 커져.'],[1,'높이 쌓을수록 새 기술을 배울 수 있어. 필살기도!']],menu);return}
  const can=SK.filter(s=>!s.soon&&!TW.unl[s.id]&&TW.best>=s.fl&&storyOk(s)).length;
  showCard('<div class="cc"><div class="hd">'+faceOf(1)+'<div class="tx"><b>등대 수련장</b><p>오늘은 몇 층까지 갈 수 있을까?</p></div></div><p class="pr">최고 기록 '+TW.best+'층 · 💰 '+coins()+'</p><button class="sb big" id="twStart">🗼 수련 시작</button><button class="sb" id="twSk">📜 기술 해금'+(can?' <i class="dot">'+can+'</i>':'')+'</button></div>');
  $('twStart').onclick=()=>{SFX.sel();hideCard();newGame()};$('twSk').onclick=skills}
function skills(){const c=coins();
  showCard('<div class="cc"><h3>기술 해금</h3><p class="in">스토리 · 한 판 최고 기록 · 💰 세 가지를 모두 채우면 배울 수 있어요</p><div class="ilist">'+SK.map(s=>{const got=TW.unl[s.id],st=storyOk(s),fl=TW.best>=s.fl,money=c>=s.cost,ready=!s.soon&&!got&&st&&fl&&money;
    const req=(s.story?'<span class="'+(st?'ok':'no')+'">'+(s.story===1?'1장 클리어':'2장')+'</span>':'')+'<span class="'+(fl?'ok':'no')+'">'+s.fl+'층</span><span class="'+(money?'ok':'no')+'">💰'+s.cost+'</span>';
    return '<div class="irow sk'+(got?' got':'')+(s.soon?' soon':'')+'">'+(s.art?'<img src="'+s.art+'" alt="">':'<span class="qm">?</span>')+'<span class="nm"><b><i class="who">'+esc(s.who)+' · '+esc(s.kind)+'</i>'+esc(s.n)+'</b><small>'+esc(s.d)+'</small><span class="req">'+(got?'<span class="ok">배움</span>':req)+'</span></span>'+
      (got&&s.kind==='필살기'?'<button class="eq'+(TW.ult===s.id?' on':'')+'" data-u="'+s.id+'">'+(TW.ult===s.id?'장착 중':'장착')+'</button>':ready?'<button class="eq lrn" data-l="'+s.id+'">배우기</button>':'')+'</div>'}).join('')+
   '</div><p class="sx">카드는 배우면 탑의 카드 보상에 나와요 · 필살기는 장착하면 전투 중 필살 게이지로 써요</p><button class="sb big" id="twSkX">닫기</button></div>');
  R.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{const s=SK.find(x=>x.id===b.dataset.l);if(coins()<s.cost)return;addCoins(-s.cost);TW.unl[s.id]=1;if(s.kind==='필살기'&&!TW.ult)TW.ult=s.id;saveT();SFX.unlock();buzz([30,30,60]);big(s.n+' 습득!','#ffd45e');hud();skills()});
  R.querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>{TW.ult=b.dataset.u;saveT();SFX.coin();skills()});
  $('twSkX').onclick=()=>{if(G&&!G.on){menu()}else menu()}}
cv.addEventListener('pointerdown',e=>{e.preventDefault();drop()});
$('twSkB').onclick=()=>{if(G&&G.on){toastT('수련이 끝나면 볼 수 있어요');return}skills()};
function enter(){loadT();resize();last=0;cancelAnimationFrame(raf);raf=requestAnimationFrame(loop);hud();if(!G||!G.on)menu()}
function leave(){cancelAnimationFrame(raf)}
window.CARTS=window.CARTS||{};
window.__tw={get G(){return G}};
window.CARTS.tower={label:'쌓기',a:()=>drop(),b:()=>{if(!G||!G.on)skills()},up:()=>{},down:()=>{},enter,leave,canLeave:()=>!G||!G.on,noLeave:()=>toastT('수련 중에는 자리를 비울 수 없어요!')};
})();
