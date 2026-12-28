{
const $=i=>document.getElementById(i),E=Engine,A=Art,now=()=>performance.now();
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const COL=['#e2463d','#4b82d6'],NAME=['홍실','청실'];
const store={get(k,d){try{return JSON.parse(localStorage.getItem('cshs_'+k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem('cshs_'+k,JSON.stringify(v))}catch(e){}}};
let save=store.get('save',{best:{}}),sound=store.get('sound',true);

// ---------- 소리: 뜯는 현 소리 ----------
let ac=null,amb=0;
const SC=[220,261.6,293.7,329.6,392,440,523.3,587.3,659.3,784];
function wake(){if(!sound)return;try{ac=ac||new(window.AudioContext||webkitAudioContext)();if(ac.state==='suspended')ac.resume()}catch(e){}}
function pluck(f,v=.2,d=0,len=1.1){if(!ac||!sound)return;const t=ac.currentTime+d,o=ac.createOscillator(),o2=ac.createOscillator(),g=ac.createGain(),l=ac.createBiquadFilter();
  o.type='triangle';o2.type='sawtooth';o.frequency.setValueAtTime(f*1.012,t);o.frequency.exponentialRampToValueAtTime(f,t+.08);o2.frequency.value=f;
  l.type='lowpass';l.frequency.setValueAtTime(f*6,t);l.frequency.exponentialRampToValueAtTime(f*1.2,t+.35);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+len);
  o.connect(l);o2.connect(l);l.connect(g);g.connect(ac.destination);o.start(t);o2.start(t);o.stop(t+len);o2.stop(t+len)}
const sfx={pick:()=>pluck(SC[4],.1,0,.4),link:n=>{const i=Math.min(n,6);pluck(SC[i+1],.2);pluck(SC[i+3],.17,.09)},no:()=>{pluck(147,.16,0,.3);pluck(139,.14,.07,.3)},mix:()=>[0,1,2,3,4].forEach(i=>pluck(SC[8-i],.09,i*.05,.4)),win:()=>[0,2,3,5,7,9].forEach((s,i)=>pluck(SC[s],.2,i*.13,1.6)),lose:()=>[5,3,1,0].forEach((s,i)=>pluck(SC[s]/2,.2,i*.22,1.4))};
setInterval(()=>{if(ac&&sound&&!document.hidden&&now()>amb){amb=now()+900+Math.random()*2200;pluck(SC[Math.random()*6|0]/2,.045,0,2.6)}},300);
addEventListener('pointerdown',wake);
function setSound(){$('bSound').textContent=sound?'소리 켜짐':'소리 꺼짐'}setSound();
$('bSound').onclick=()=>{sound=!sound;store.set('sound',sound);setSound();wake()};

// ---------- 그림 준비 ----------
const load=s=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=A.uri(s)});
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,w|0);c.height=Math.max(1,h|0);return c};
let icons=[];
const ready=Promise.all(A.pairs.flatMap((p,k)=>[0,1].map(h=>load(A.icon(k,h).replace('width="64" height="64"','width="192" height="192"')).then(i=>icons[k*2+h]=i))));
function rr(x,a,b,w,h,r){x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath()}
function lines(x,s,step,w,al){x.lineWidth=w;for(let i=-s;i<s;i+=step){x.strokeStyle=(i/step|0)%2?`rgba(255,255,255,${al})`:`rgba(0,0,0,${al})`;x.beginPath();x.moveTo(i,s);x.lineTo(i+s,0);x.stroke()}}
function patch(x,s,col,edge){const m=s*.03;x.fillStyle='rgba(6,9,26,.55)';rr(x,m,m*2.4,s-m*2,s-m*2.6,s*.09);x.fill();x.fillStyle=col;rr(x,m,m*.6,s-m*2,s-m*3,s*.09);x.fill();x.save();x.clip();
  x.lineWidth=1;for(let i=0;i<s;i+=3){x.strokeStyle='rgba(255,255,255,.07)';x.beginPath();x.moveTo(0,i);x.lineTo(s,i);x.stroke();x.strokeStyle='rgba(0,0,0,.05)';x.beginPath();x.moveTo(i,0);x.lineTo(i,s);x.stroke()}
  x.fillStyle='rgba(255,255,255,.2)';x.fillRect(0,0,s,s*.045);x.restore();
  x.setLineDash([s*.075,s*.05]);x.lineWidth=Math.max(1,s*(edge?.055:.026));x.strokeStyle=edge||'rgba(255,250,232,.5)';rr(x,m+s*.05,m*.6+s*.05,s-m*2-s*.1,s-m*3-s*.1,s*.06);x.stroke();x.setLineDash([])}
let sprites={},SS=0;
const dark=c=>{const n=parseInt(c.slice(1),16);return (n>>16)*.3+(n>>8&255)*.59+(n&255)*.11<120};
function sprite(k,h,edge,star){const key=k*2+h+(edge||'')+(star?'*':'');if(sprites[key])return sprites[key];const s=SS,c=cv(s,s),x=c.getContext('2d'),bg=A.cloth(k,h,star);patch(x,s,bg,star?'#ffd35c':edge);
  const im=icons[k*2+h];if(!im)return c;const z=s*(edge||star?.74:.82),a=(s-z)/2,b=a-s*.012,o=cv(s,s),y=o.getContext('2d');y.drawImage(im,a,b,z,z);y.globalCompositeOperation='source-atop';lines(y,s,Math.max(2,s/22),Math.max(1,s/60),.045);
  // 바탕과 반대되는 색으로 그림 둘레에 테를 두른다
  const m=cv(s,s),q=m.getContext('2d'),w=s*.028;for(let i=0;i<12;i++)q.drawImage(im,a+Math.cos(i*Math.PI/6)*w,b+Math.sin(i*Math.PI/6)*w,z,z);q.globalCompositeOperation='source-in';q.fillStyle=dark(bg)?'#fff8e6':'#161a36';q.fillRect(0,0,s,s);
  x.drawImage(m,0,0);x.drawImage(o,0,0);return sprites[key]=c}
function fogSprite(){if(sprites.fog)return sprites.fog;const s=SS,c=cv(s,s),x=c.getContext('2d');patch(x,s,'#6b769c');x.strokeStyle='#aab3d0';x.lineWidth=s*.05;x.lineCap='round';for(let i=0;i<3;i++){const y=s*(.32+i*.18);x.beginPath();x.moveTo(s*.2,y);x.bezierCurveTo(s*.4,y-s*.12,s*.6,y+s*.12,s*.8,y);x.stroke()}return sprites.fog=c}
function wallSprite(){if(sprites.wall)return sprites.wall;const s=SS,c=cv(s,s),x=c.getContext('2d');x.translate(s/2,s/2);x.fillStyle='rgba(6,9,26,.5)';x.beginPath();x.arc(0,s*.04,s*.38,0,7);x.fill();x.fillStyle='#5a4432';x.beginPath();x.arc(0,0,s*.37,0,7);x.fill();x.lineCap='round';for(let i=0;i<6;i++){x.rotate(Math.PI/3);x.strokeStyle=i%2?'#a9875c':'#8a6a45';x.lineWidth=s*.09;x.beginPath();x.arc(s*.16,0,s*.2,-2,1.6);x.stroke()}return sprites.wall=c}
const cache={};
async function stitched(n,c,r,px){const key=[n,c,r,px].join();if(cache[key])return cache[key];const W=c*6,H=r*6,im=await load(A.scene(n,W*4,H*4)),s=cv(W,H),y=s.getContext('2d',{willReadFrequently:true});y.imageSmoothingQuality='high';if(im)y.drawImage(im,0,0,W,H);const d=y.getImageData(0,0,W,H).data;
  const o=cv(W*px,H*px),x=o.getContext('2d');x.fillStyle='#1b2246';x.fillRect(0,0,o.width,o.height);x.lineCap='round';x.lineWidth=px*.42;
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const q=(j*W+i)*4,a=i*px+px*.2,b=j*px+px*.2,e=px*.6;const R=d[q],G=d[q+1],B=d[q+2];x.strokeStyle=`rgb(${R*.84|0},${G*.84|0},${B*.84|0})`;x.beginPath();x.moveTo(a+e,b);x.lineTo(a,b+e);x.stroke();x.strokeStyle=`rgb(${R},${G},${B})`;x.beginPath();x.moveTo(a,b);x.lineTo(a+e,b+e);x.stroke()}
  return cache[key]=o}

// ---------- 제목 글자: 실로 쓴 글씨 ----------
{const ch='M33 2V10M12 18H54M33 18Q30 40 10 54M34 30Q42 46 56 54M80 6V58M62 32H80M50 62a16 16 0 1 1 -.1 0',si='M32 8Q30 34 8 52M31 26Q42 44 56 52M80 4V54M22 62H78V77H24V93H80',ho='M50 0V8M20 15H80M50 22a11 11 0 1 1 -.1 0M50 48V59M8 60H92M50 68a14 14 0 1 1 -.1 0';
 const w=(d,x,y,c,l,k)=>`<g transform="translate(${x} ${y})" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${d}" stroke="#0c1028" stroke-width="15" transform="translate(0 3)"/><path d="${d}" stroke="${k}" stroke-width="12"/><path d="${d}" stroke="${c}" stroke-width="8"/><path d="${d}" stroke="${l}" stroke-width="2" class="spin"/></g>`;
 const B=['#3f7ad2','#bcd6ff','#1e4484'],R=['#e2463d','#ffc4b8','#8d1f1b'];
 $('logo').innerHTML='<circle cx="102" cy="102" r="142" fill="#f7e7b4"/><circle cx="168" cy="186" r="30" fill="#ecd48e"/><circle cx="10" cy="76" r="15" fill="#ecd48e"/>'+w('M185 98C214 100 210 116 180 112',0,0,...B)+w(ch,0,0,...B)+w(si,104,0,...B)+w('M-60 160C-30 190 -10 150 8 168',0,0,...R)+w(ho,0,106,...R)+w(si,104,106,...R);
 $('couple').innerHTML=A.fig(48,72,1.5,{t:'w',top:'n',bot:'c',hair:'#dfe3ea'})+A.fig(124,72,1.5,{t:'c',top:'c'})+'<path d="M62 42C80 14 96 74 111 40" fill="none" stroke="#d9423a" stroke-width="3" stroke-linecap="round"/>';}

// ---------- 화면 전환 ----------
const show=id=>{for(const s of['title','nights','lobby','game'])$(s).hidden=s!==id};
function home(){G=null;leaveNet();show('title');const n=Object.keys(save.best).length;$('storySub').textContent=n>=10?'열 밤을 모두 이었다':n?`${n}밤을 지났다`:'혼자 하기'}
document.querySelectorAll('[data-home]').forEach(b=>b.onclick=home);
const el=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e};
function sheet(nodes,acts){$('shc').replaceChildren(...nodes);$('acts').replaceChildren(...acts.map(([t,f,c])=>el('button',{className:'patch '+(c||''),textContent:t,onclick:()=>{closeSheet();f&&f()}})));$('sheet').hidden=false;$('acts').firstChild?.focus({preventScroll:true})}
const closeSheet=()=>{$('sheet').hidden=true};
let talkEnd=null,talkQ=[];
function talk(q,show,end){talkQ=q.slice();talkEnd=end;$('talk').dataset.s=show?1:'';$('talk').hidden=false;nextLine()}
function nextLine(){const l=talkQ.shift();if(!l){const f=talkEnd;talkEnd=null;$('talk').hidden=true;f&&f();return}
  $('who').textContent=({n:'',h:'달할멈',m:'나'})[l[0]]??l[0];$('say').textContent=l[1];$('face').style.visibility=l[0]==='h'?'visible':'hidden';if(l[0]==='h')$('face').src=A.uri(A.halmom($('talk').dataset.s));sfx.pick()}
$('talk').onclick=nextLine;$('skip').onclick=e=>{e.stopPropagation();talkQ=[];nextLine()};

const helpNodes=()=>[el('h2',{textContent:'놀이 방법'}),(()=>{const u=el('ul');for(const t of['같은 그림 두 조각을 차례로 누른다.','둘 사이를 실로 잇는다. 실은 빈 자리로만 지나가고 두 번까지 꺾인다. 보자기 바깥으로 돌아가도 된다.','이야기에서 금테 두른 두 조각은 사연 짝이다. 그림이 서로 달라도 둘끼리 잇는다. 달이 15초 늦게 진다.','이야기와 함께 잇기에서는 4초 안에 이어서 이으면 달이 조금 늦게 진다.','이을 수 있는 짝이 없으면 보자기가 저절로 섞인다.'])u.append(el('li',{textContent:t}));return u})()];
$('bHelp').onclick=()=>sheet(helpNodes(),[['알겠다']]);

function nights(){show('nights');$('nlist').replaceChildren(...Story.map((s,i)=>{const done=save.best[i]!=null,open=i===0||done||save.best[i-1]!=null;let pic=el('i',{textContent:i+1});
  if(done){pic=cv(124,156);stitched(i,s.c,s.r,4).then(im=>{const x=pic.getContext('2d'),k=Math.max(124/im.width,156/im.height);x.drawImage(im,(124-im.width*k)/2,(156-im.height*k)/2,im.width*k,im.height*k)})}
  const b=el('button',{className:'patch night',disabled:!open,onclick:()=>startNight(i)},pic,el('span',{},el('b',{textContent:open?s.t:'아직 오지 않은 밤'}),el('small',{textContent:open?s.rule:''})),el('em',{textContent:done?mmss(save.best[i]):''}));return b}))}
$('bStory').onclick=nights;
const mmss=t=>{t=Math.max(0,Math.ceil(t));return (t/60|0)+':'+String(t%60).padStart(2,'0')};

// ---------- 놀이 ----------
let G=null,H=null,J=null;
const seedNow=()=>(Math.random()*1e9|0)+1;
// 친구와 하는 판의 크기. n은 그림 가짓수, t는 [겨루기, 함께 잇기] 제한 시간(초)
const SIZES={s:{name:'소형',c:6,r:6,n:8,t:[120,150]},m:{name:'중형',c:8,r:8,n:12,t:[210,270]},l:{name:'대형',c:9,r:12,n:16,t:[360,450]}};
let size=store.get('size','m');if(!SIZES[size])size='m';
const vsCfg=(mode,z)=>({coop:mode==='coop',c:SIZES[z].c,r:SIZES[z].r,pics:A.pics,n:SIZES[z].n}),vsTime=(mode,z)=>SIZES[z].t[mode==='coop'?1:0];
const pickMap=go=>sheet([el('h2',{textContent:'맵 고르기'})],[...Object.keys(SIZES).map(z=>[`${SIZES[z].name} ${SIZES[z].c*SIZES[z].r}장`,()=>{setSize(z);go()},z===size?'red':'']),['돌아가기',()=>finishSheet&&finishSheet()]]);
let finishSheet=null;
function setSize(z){size=z;store.set('size',z);for(const b of $('sizes').children)b.setAttribute('aria-pressed',b.dataset.z===z);if(H&&H.ph==='wait'){H.size=z;Net.set({h:{mode:H.mode,ph:'wait',size:z}})}}
async function begin(o){
  closeSheet();$('talk').hidden=true;show('game');
  const g=G={me:0,sel:[0,0],score:[0,0],log:[],n:0,fx:[],view:{},streak:[0,0],last:[-1e9,-1e9],left:o.time,time:o.time,hints:3,mixes:2,turn:0,turnLeft:8,cursor:-1,seq:0,acts:[],used:0,paused:false,over:null,...o};
  g.B=E.make(g.seed,g.cfg);g.pic=null;g.t0=now();g.reveal=0;
  await ready;if(G!==g)return;
  layout();const s=g.pn??10;stitched(s,g.cfg.c,g.cfg.r,7).then(p=>g.pic=p);
  hud();mate();$('board').focus({preventScroll:true});
}
function startNight(i){const s=Story[i];const go=()=>begin({mode:'story',night:i,pn:i,seed:seedNow(),cfg:s,time:s.time,host:true});
  show('game');G=null;$('board').getContext('2d').clearRect(0,0,9999,9999);talk(s.a,s.show,go)}
$('bBot').onclick=()=>sheet([el('h2',{textContent:'도깨비와 겨루기'}),el('p',{textContent:'너는 홍실, 도깨비는 청실이다.'})],[['느긋한 도깨비',()=>bot(6.5)],['재빠른 도깨비',()=>bot(4.2)],['신난 도깨비',()=>bot(2.8),'red'],['돌아가기']]);
function bot(sp){const seed=seedNow();begin({mode:'duel',bot:sp,botAt:sp+2,seed,cfg:vsCfg('duel','m'),time:240,host:true,names:['나','도깨비'],again:()=>bot(sp)})}
function local(mode){const seed=seedNow();begin({mode,local:true,seed,cfg:vsCfg(mode,size),time:vsTime(mode,size)*(mode==='duel'?2:1),host:true,names:NAME,again:()=>local(mode)})}
for(const z in SIZES){const s=SIZES[z];$('sizes').append(el('button',{className:'patch',onclick:()=>setSize(z)},el('b',{textContent:s.name}),el('small',{textContent:s.c*s.r+'장'})));$('sizes').lastChild.dataset.z=z}
$('lDuel').onclick=()=>local('duel');$('lCoop').onclick=()=>local('coop');

let geo={};
function layout(){if(!G)return;const w=$('bwrap').clientWidth,h=$('bwrap').clientHeight,d=Math.min(devicePixelRatio||1,3),{c,r}=G.B;const s=Math.floor(Math.min((w-6)/(c+.72),(h-4)/(r+.72),72));const b=$('board');b.width=w*d;b.height=h*d;geo={d,s,x:(w-s*c)/2,y:(h-s*r)/2,w,h};const S=Math.round(s*d);if(S!==SS){SS=S;sprites={}}G.view={}}
addEventListener('resize',()=>{layout()});new ResizeObserver(layout).observe($('bwrap'));

let tt;const toast=t=>{$('toast').textContent=t;$('toast').classList.add('on');clearTimeout(tt);tt=setTimeout(()=>$('toast').classList.remove('on'),1700)};
function hud(){if(!G)return;const g=G,left=E.left(g.B)/2;
  $('mid').replaceChildren(el('b',{textContent:g.mode==='story'?Story[g.night].t:g.mode==='duel'?'겨루기':'함께 잇기'}),el('small',{textContent:g.mode==='story'?Story[g.night].rule:g.local&&g.mode==='duel'?`${NAME[g.turn]} 차례 ${Math.ceil(g.turnLeft)}`:`남은 짝 ${left}`}));
  if(g.mode==='duel'){$('lt').className='rd';$('rt').className='bl';$('lt').textContent=`${g.names[0]} ${g.score[0]}`;$('rt').textContent=`${g.names[1]} ${g.score[1]}`}
  else{$('lt').className=$('rt').className='';$('lt').textContent=g.mode==='story'?`남은 짝 ${left}`:'';$('rt').textContent=mmss(g.left)}
  const p=1-g.left/g.time;$('moon').style.left=22+p*68+'%';$('moon').style.top=62-Math.sin((.18+p*.86)*Math.PI)*46+'px';
  $('bHint').hidden=g.mode==='duel';$('bMix').hidden=g.mode!=='story';$('bHint').textContent='반딧불 '+g.hints;$('bHint').disabled=!g.hints;$('bMix').textContent='섞기 '+g.mixes;$('bMix').disabled=!g.mixes}
function mate(){const g=G,id=g&&(g.sel[g.me]||(g.local&&g.sel[1-g.me])),o=id&&g.B.tiles[id];if(!o){const t=!g?'':g.mode==='coop'?(g.local?'붉은 테는 홍실, 푸른 테는 청실이 잡는다':`${g.me?'푸른':'붉은'} 테 조각을 잡는다`):'같은 그림 둘을 고른다';$('mate').textContent=t;return}
  const im=h=>el('img',{src:A.uri(A.icon(o.k,h)),alt:'',style:`background:${A.cloth(o.k,h,o.star)}`});
  if(o.star){$('mate').replaceChildren(im(o.h),el('span',{textContent:'사연 짝 →'}),im(1-o.h));return}
  const n=g.B.t.filter(i=>{const q=i>0&&g.B.tiles[i];return q&&!q.veil&&!q.star&&q.k===o.k&&q.h===o.h}).length;
  $('mate').replaceChildren(im(o.h),el('span',{textContent:`${A.pairs[o.k][o.h]}, 보이는 것 ${n}장`}))}

function pick(id){const g=G;if(!g||g.over||g.paused||!id||id<0)return;const o=g.B.tiles[id];
  if(o.veil){toast('안개가 끼어 있다. 옆을 먼저 비우자');sfx.no();return}
  let who=g.me;
  if(g.mode==='coop'){if(g.local)who=o.o;else if(o.o!==who){toast(`이건 ${NAME[1-who]}이 잡을 조각이다`);sfx.no();return}}
  else if(g.mode==='duel'&&g.local)who=g.turn;
  if(g.mode==='coop'){g.sel[who]=g.sel[who]===id?0:id;sfx.pick();mate();tryCoop();pushNet();return}
  const s=g.sel[who];
  if(!s){g.sel[who]=id;sfx.pick()}
  else if(s===id)g.sel[who]=0;
  else if(E.mates(g.B,s,id)){if(E.linkable(g.B,s,id)){g.sel[who]=0;act(who,s,id)}else{blocked(s,id);g.sel[who]=id}}
  else{g.sel[who]=id;sfx.pick()}
  mate();pushNet()}
function blocked(a,b){toast('실이 두 번 안에 닿지 않는다');sfx.no();G.shake={ids:[a,b],t:now()}}
function tryCoop(){const g=G,[a,b]=g.sel;if(!a||!b||g.over)return;if(!E.mates(g.B,a,b))return;if(!E.linkable(g.B,a,b)){const k=a+','+b;if(g.bk!==k){g.bk=k;blocked(a,b)}return}
  if(g.host){g.sel=[0,0];commit(['L',2,a,b]);mate()}}
function act(who,a,b){const g=G;if(g.host)judge(who,a,b);else{g.acts.push([++g.seq,a,b]);g.acts=g.acts.slice(-6);pushNet()}}
function judge(who,a,b){const g=G;if(!g||!g.host||g.over||!E.linkable(g.B,a,b))return false;
  const t=now();g.streak[who]=t-g.last[who]<4000?g.streak[who]+1:1;g.last[who]=t;commit(['L',who,a,b]);
  if(g.local&&g.mode==='duel')nextTurn();return true}
function nextTurn(){G.sel=[0,0];G.turn=1-G.turn;G.turnLeft=8;mate();hud()}
function commit(e){const g=G;if(!g||g.over)return;g.log.push(e);play(e);
  if(!g.over&&E.left(g.B)&&!E.moves(g.B,1).length){if(e[0]==='S')return;g.wait=setTimeout(()=>{if(G===g&&!g.over&&!E.moves(g.B,1).length)commit(['S',seedNow()])},400)}
  pushNet()}
function play(e){const g=G,B=g.B;g.n++;
  if(e[0]==='L'){const ti=[B.tiles[e[2]],B.tiles[e[3]]],r=E.apply(B,e);if(!r)return;const who=e[1];
    g.fx.push({path:r.path,at:[r.i,r.j],ti,who,t:now()});if(who<2)g.score[who]++;
    const t=now();if(g.mode!=='duel'){g.combo=t-(g.lt||-1e9)<4000?(g.combo||0)+1:0;if(g.combo)g.left=Math.min(g.time,g.left+1.5);g.lt=t}else g.combo=g.streak[who]||0;
    sfx.link(g.combo||0);try{navigator.vibrate?.(12)}catch(x){}
    for(const i of[0,1])if(g.sel[i]===e[2]||g.sel[i]===e[3]){g.sel[i]=0}
    if(g.hint&&g.hint.ids.some(i=>e.includes(i,2)))g.hint=null;
    if(ti[0].star&&ti[1].star&&g.mode==='story'){g.left=Math.min(g.time,g.left+15);toast('사연 짝을 이었다. 달이 멈칫한다')}
    if(!E.left(B)&&g.host)setTimeout(()=>{if(G===g)finish(g.mode==='duel'?verdict(g):'win')},0)}
  else if(e[0]==='S'){E.apply(B,e);sfx.mix();toast('보자기를 털어 섞었다');g.hint=null}
  else if(e[0]==='X'){const r=E.apply(B,e);if(r){sfx.mix();toast(g.cfg.gust?'바람이 자리를 바꿨다':'도깨비가 자리를 바꿨다');g.shake={ids:r.ids,t:now()}}}
  hud();mate()}
const verdict=g=>g.score[0]===g.score[1]?'draw':g.score[0]>g.score[1]?'r':'b';

function finish(res){const g=G;if(!g||g.over)return;g.over=res;g.sel=[0,0];clearTimeout(g.wait);if(g.host)pushNet();
  if(g.mode==='story'){
    if(res==='win'){const i=g.night,first=save.best[i]==null,used=g.used;g.rt=now();sfx.win();save.best[i]=Math.min(save.best[i]??1e9,used);store.set('save',save);
      const res2=()=>{const nx=i<9?[['다음 밤',()=>startNight(i+1),'red']]:[];sheet([el('h2',{textContent:i===9?'열 밤이 끝났다':`${Story[i].t}`}),picNode(i),el('p',{textContent:`${mmss(used)} 만에 이었다`}),...(i===9&&first?[el('p',{textContent:'실은 두 사람 손목에 다시 묶였다.'})]:[])],[...nx,['다시 하기',()=>startNight(i)],['밤 목록',nights]])};
      setTimeout(()=>{if(G===g)talk(Story[i].b,i>=8,res2)},calm?600:2600)}
    else{sfx.lose();sheet([el('h2',{textContent:'달이 졌다'}),el('p',{textContent:`짝 ${E.left(g.B)/2}쌍이 남았다. 보자기는 내일 밤 다시 펴진다.`})],[['다시 하기',()=>{const s=Story[g.night];begin({mode:'story',night:g.night,pn:g.night,seed:seedNow(),cfg:s,time:s.time,host:true})},'red'],['밤 목록',nights]])}
    return}
  let h,p='';
  if(g.mode==='coop'){h=res==='win'?'다 이었다':'달이 졌다';p=res==='win'?`${mmss(g.used)} 만에 둘이 함께 이었다`:`짝 ${E.left(g.B)/2}쌍이 남았다`;res==='win'?sfx.win():sfx.lose()}
  else{const w=res==='r'?0:1;h=res==='draw'?'비겼다':g.local?`${NAME[w]}이 이겼다`:w===g.me?'이겼다':'졌다';p=`${g.names[0]} ${g.score[0]} : ${g.score[1]} ${g.names[1]}`;res==='draw'||g.local||w===g.me?sfx.win():sfx.lose()}
  g.rt=now();
  const acts=g.net==='guest'?[['나가기',()=>{home()}]]:[['한 판 더',g.again,'red'],...(g.bot?[]:[['맵 바꿔서 한 판 더',()=>pickMap(g.again)]]),['나가기',home]];
  finishSheet=()=>{if(G===g)sheet([el('h2',{textContent:h}),el('p',{textContent:p}),...(g.net==='guest'?[el('p',{textContent:'방장이 한 판 더 시작하면 바로 이어진다.'})]:[])],acts)};setTimeout(finishSheet,calm?300:1700)}
function picNode(i){const s=Story[i],c=cv(10,10);stitched(i,s.c,s.r,7).then(p=>{c.width=p.width;c.height=p.height;c.getContext('2d').drawImage(p,0,0)});return c}

$('bHint').onclick=()=>{const g=G;if(!g||g.over||!g.hints)return;const m=E.moves(g.B);if(!m.length)return;g.hints--;const p=m[Math.random()*m.length|0];g.hint={ids:p,t:now()};sfx.pick();hud()};
$('bMix').onclick=()=>{const g=G;if(!g||g.over||!g.mixes)return;g.mixes--;g.sel=[0,0];commit(['S',seedNow()])};
$('pause').onclick=()=>{const g=G;if(!g||g.over)return;if(!g.net)g.paused=true;sheet([el('h2',{textContent:g.net?'놀이 중':'잠시 멈춤'})],[['계속하기',()=>{g.paused=false},'red'],...(g.net||g.mode!=='story'?[]:[['처음부터',()=>startNight(g.night)]]),['나가기',()=>g.mode==='story'?(G=null,nights()):home()]])};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&G&&!G.net&&!G.over&&$('sheet').hidden&&$('talk').hidden)$('pause').click()});

const cellAt=(x,y)=>{const{s}=geo,c=Math.floor((x-geo.x)/s),r=Math.floor((y-geo.y)/s);return c<0||r<0||c>=G.B.c||r>=G.B.r?-1:r*G.B.c+c};
$('board').addEventListener('pointerdown',e=>{if(!G||!G.B)return;const b=$('board').getBoundingClientRect(),i=cellAt(e.clientX-b.left,e.clientY-b.top);G.cursor=-1;if(i>=0)pick(G.B.t[i])});
addEventListener('keydown',e=>{if(!$('talk').hidden){if(['Enter',' '].includes(e.key)&&e.target.id!=='skip'){e.preventDefault();nextLine()}return}
  if(!$('sheet').hidden||$('game').hidden||!G)return;if(e.key==='Escape'){$('pause').click();return}
  const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key],{c,r}=G.B;
  if(d){e.preventDefault();if(G.cursor<0)G.cursor=0;else{const x=(G.cursor%c+d[0]+c)%c,y=((G.cursor/c|0)+d[1]+r)%r;G.cursor=y*c+x}$('board').focus()}
  else if((e.key==='Enter'||e.key===' ')&&document.activeElement===$('board')&&G.cursor>=0){e.preventDefault();pick(G.B.t[G.cursor])}});

// ---------- 그리기 ----------
function threadPath(x,pts){const{s}=geo,m=pts.map(([a,b])=>[a<0?-s*.2:a>=G.B.c?s*G.B.c+s*.2:(a+.5)*s,b<0?-s*.2:b>=G.B.r?s*G.B.r+s*.2:(b+.5)*s]);x.beginPath();x.moveTo(...m[0]);let L=0;for(let i=1;i<m.length;i++){L+=Math.abs(m[i][0]-m[i-1][0])+Math.abs(m[i][1]-m[i-1][1]);if(i<m.length-1)x.arcTo(...m[i],...m[i+1],s*.16);else x.lineTo(...m[i])}return L}
function thread(x,pts,who,k,al=1){const s=geo.s;x.save();x.globalAlpha=al;x.lineCap='round';x.lineJoin='round';const L=threadPath(x,pts),D=k<1?[L*k,L*2]:[];
  for(const[c,w]of[['rgba(8,10,28,.75)',.21],[who===1?'#1e4484':'#8d1f1b',.15],[who===1?COL[1]:COL[0],.11]]){x.setLineDash(D);x.strokeStyle=c;x.lineWidth=s*w;x.stroke()}
  if(k>=1){x.setLineDash([s*.09,s*.11]);x.lineCap='butt';x.strokeStyle=who===2?'#6ea3f2':who===1?'#cfe0ff':'#ffd0c6';x.lineWidth=s*(who===2?.11:.035);x.stroke()}x.restore()}
function draw(t,dt){const g=G,b=$('board'),x=b.getContext('2d'),{d,s,w,h}=geo,B=g.B;if(!s)return;x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,w,h);x.translate(geo.x,geo.y);
  const W=s*B.c,H=s*B.r;x.fillStyle='#0f1430';rr(x,-s*.34,-s*.34,W+s*.68,H+s*.68,s*.14);x.fill();x.setLineDash([s*.14,s*.1]);x.strokeStyle='#55629a';x.lineWidth=1.5;rr(x,-s*.28,-s*.28,W+s*.56,H+s*.56,s*.1);x.stroke();x.setLineDash([]);
  x.fillStyle='#1b2246';x.fillRect(0,0,W,H);
  if(g.pic){const done=g.over&&g.rt?Math.min(1,(t-g.rt)/900):0;x.globalAlpha=.3+.7*done;x.drawImage(g.pic,0,0,W,H);x.globalAlpha=1}
  const hot=id=>g.hint&&t-g.hint.t<4500&&g.hint.ids.includes(id);
  B.t.forEach((id,i)=>{const cx=i%B.c,cy=i/B.c|0;if(id===0)return;if(id<0){if(!g.over||g.over!=='win')x.drawImage(wallSprite(),cx*s,cy*s,s,s);return}
    const o=B.tiles[id];let v=g.view[id];if(!v)v=g.view[id]={x:cx,y:cy};const k=calm?1:Math.min(1,dt*24);if(!g.fx.some(f=>t-f.t<60)){v.x+=(cx-v.x)*k;v.y+=(cy-v.y)*k}
    const si=g.sel[0]===id?0:g.sel[1]===id?1:-1;let px=v.x*s,py=v.y*s,z=1;if(si>=0)z=1.08;
    if(g.shake&&g.shake.ids.includes(id)){const q=(t-g.shake.t)/350;if(q<1)px+=Math.sin(q*22)*s*.07*(1-q)}
    const age=(t-g.t0)/1000-(cx+cy)*.025;if(!calm&&age<.25)z*=Math.max(0,age/.25);
    const im=o.veil?fogSprite():sprite(o.k,o.h,g.mode==='coop'?(o.o?'#3f7ae0':'#e2362c'):null,o.star);
    x.drawImage(im,px+s*(1-z)/2,py+s*(1-z)/2,s*z,s*z);
    if(si>=0||hot(id)){x.strokeStyle=hot(id)&&si<0?'#ffe27a':COL[si];x.lineWidth=s*.085;rr(x,px+1,py+1,s-2,s-3,s*.1);x.stroke();x.strokeStyle='#fff';x.lineWidth=1.2;rr(x,px-1,py-1,s+2,s+1,s*.12);x.stroke()}
  });
  if(g.hint&&t-g.hint.t<4500){const p=E.linkable(B,...g.hint.ids);if(p){x.save();x.globalAlpha=.75;x.setLineDash([2,s*.16]);x.lineCap='round';threadPath(x,p);x.strokeStyle='#ffe27a';x.lineWidth=s*.09;x.stroke();x.restore()}}
  g.fx=g.fx.filter(f=>t-f.t<240);
  for(const f of g.fx){const q=(t-f.t)/240,al=q<.6?1:Math.max(0,1-(q-.6)/.4);f.at.forEach((i,n)=>{const o=f.ti[n],z=1+q*.12;x.globalAlpha=al;x.drawImage(sprite(o.k,o.h,null,o.star),(i%B.c)*s+s*(1-z)/2,(i/B.c|0)*s+s*(1-z)/2,s*z,s*z);x.globalAlpha=1});thread(x,f.path,f.who,Math.min(1,q/.28),al)}
  if(g.cursor>=0){x.strokeStyle='#ffe27a';x.lineWidth=3;x.strokeRect((g.cursor%B.c)*s+1,(g.cursor/B.c|0)*s+1,s-2,s-2)}
}
let lt=now(),ht=0;
function step(dt){const g=G;if(!g||!g.B||g.over||g.paused||!$('talk').hidden)return;g.left-=dt;g.used+=dt;
  if(g.host){
    if(g.cfg.goblin&&(g.gob=(g.gob??g.cfg.goblin)-dt)<=0){g.gob=g.cfg.goblin;commit(['X',seedNow()])}
    if(g.local&&g.mode==='duel'&&(g.turnLeft-=dt)<=0)nextTurn();
    if(g.bot){g.botAt-=dt;if(g.botAt<.7&&!g.bp){const m=E.moves(g.B);if(m.length){g.bp=m[Math.random()*m.length|0];g.sel[1]=g.bp[0]}}
      if(g.botAt<=0){const p=g.bp;g.bp=null;g.sel[1]=0;if(p)judge(1,...p);g.botAt=g.bot*(.7+Math.random()*.6)}}
    if(!g.over&&g.left<=0&&E.left(g.B))finish(g.mode==='duel'?verdict(g):'lose')}
  g.left=Math.max(0,g.left)}
function frame(){const t=now(),dt=Math.min(.1,(t-lt)/1000);lt=t;if(G&&G.B&&!$('game').hidden){step(dt);if(G&&geo.s)draw(t,dt);if(t-ht>250&&G){ht=t;hud()}}requestAnimationFrame(frame)}
requestAnimationFrame(frame);

// ---------- 친구 연결 ----------
setSize(size); // H 내가 만든 방, J 내가 들어간 방
$('nick').value=store.get('nick','');$('nick').oninput=()=>{store.set('nick',$('nick').value.trim())};
const nick=()=>($('nick').value.trim()||'손님').slice(0,10),clean=s=>(typeof s==='string'?s:'').slice(0,10)||'손님';
function hosting(v){try{v?sessionStorage.setItem('cshs_host',JSON.stringify(v)):sessionStorage.removeItem('cshs_host')}catch(e){}}
function leaveNet(){H=J=null;hosting(null);if(Net.web){Net.close();if(new URLSearchParams(location.search).has('r'))history.replaceState(null,'',location.pathname);return}Net.set({h:null,jo:null,a:null,s:null,gid:null})}
$('bFriend').onclick=()=>{show('lobby');lobby()};
const webMsg=()=>{const s=Net.state;if(s==='off')return '방을 만들면 초대 링크가 나온다';if(s==='fail')return '연결하지 못했다. 인터넷을 확인하고 새로고침하자';if(s!=='on')return '연결하는 중';
  if(H)return `${MODE[H.mode]} 방을 열었다. 링크를 보내고 이 화면으로 돌아와 기다리자`;if(J)return '들어가는 중';const hs=Net.others().filter(p=>p.presence.h);
  return hs.some(p=>p.presence.h.ph==='wait')?'이름을 적고 아래 방을 누른다':hs.length?'이미 놀이가 시작된 방이다':'방장을 기다리는 중. 방장이 게임 화면을 열고 있어야 한다'};
$('bCopy').onclick=async()=>{const i=$('link');try{await navigator.clipboard.writeText(i.value)}catch(e){i.select();document.execCommand('copy')}$('netmsg').textContent='링크를 복사했다. 친구에게 붙여넣자'};
$('bShare').onclick=()=>navigator.share({title:'청실홍실',text:`${nick()}의 ${H?MODE[H.mode]:''} 방에서 기다리는 중`,url:$('link').value}).catch(()=>{});
const MODE={duel:'겨루기',coop:'함께 잇기'};
function openRoom(mode,code){J=null;if(Net.web){code=code||Net.newCode();Net.open(code);hosting({code,mode});history.replaceState(null,'','?r='+code)}H={mode,ph:'wait',gid:0,guest:null};Net.set({n:nick(),jo:null,h:{mode,ph:'wait',size}});lobby()}
$('hDuel').onclick=()=>openRoom('duel');$('hCoop').onclick=()=>openRoom('coop');
function lobby(){const on=Net.ready;$('hDuel').disabled=$('hCoop').disabled=!on||!!H||!!(Net.web&&Net.code);$('toweb').hidden=Net.web;$('same').hidden=!!(Net.web&&Net.code);$('sizes').hidden=$('sizeh').hidden=!!(Net.web&&Net.code&&!H);$('hDuel').parentNode.hidden=Net.web&&!!Net.code;$('invite').hidden=!(Net.web&&H);
  if(Net.web){$('howto').textContent='방을 만들고 초대 링크를 보낸다. 친구는 로그인 없이 링크만 누르면 들어온다.';if(H)$('link').value=location.href.split('#')[0];$('bShare').hidden=!navigator.share}
  $('netmsg').textContent=Net.web?webMsg():Net.state==='wait'?'연결하는 중':!on?'지금은 다른 기기와 연결할 수 없다. 공유받은 친구가 Claude에 로그인하고 열었는지 확인하자. 휴대폰 한 대로는 바로 할 수 있다.':H?`${MODE[H.mode]} 방을 열었다. 친구를 기다리는 중`:J?'들어가는 중':`연결됨. 지금 이 페이지를 연 다른 사람 ${Net.others().length}명`;
  const list=Net.others().filter(p=>p.presence.h&&p.presence.h.ph==='wait'&&MODE[p.presence.h.mode]);
  // 목록이 실제로 바뀔 때만 다시 그린다. 누르는 순간 버튼이 바뀌면 눌림이 사라진다
  const sig=JSON.stringify([!!H,Net.code,Net.state,list.map(p=>[p.peer,p.presence.n,p.presence.h.mode,p.presence.h.size])]);if(sig===lobby.sig)return;lobby.sig=sig;
  $('rooms').replaceChildren(...(H||(Net.web&&Net.code&&!list.length)?[el('button',{className:'patch',textContent:H?'방 닫기':'이 방에서 나가기',onclick:()=>{leaveNet();lobby()}})]:list.map(p=>el('button',{className:'patch',onclick:()=>{J={host:p.peer,gid:null};Net.set({n:nick(),h:null,jo:p.peer,a:null,s:null});lobby()}},el('b',{textContent:`${clean(p.presence.n)}의 방`}),el('small',{textContent:`${MODE[p.presence.h.mode]}, ${SIZES[p.presence.h.size]?.name||'중형'}. 눌러서 들어가기`})))))}
function hostStart(){const seed=seedNow();H.gid=seedNow();H.done=0;const g={mode:H.mode,net:'host',host:true,seed,size,cfg:vsCfg(H.mode,size),time:vsTime(H.mode,size),names:[nick(),H.name],again:()=>{if(H)hostStart();else home()}};H.ph='play';begin(g);pushNet()}
let pq=0;
function pushNet(){const g=G;if(!g||!g.net)return;
  if(g.net==='host')Net.set({h:{mode:g.mode,ph:g.over?'end':'play',g:H.guest,gid:H.gid,seed:g.seed,size:g.size,log:g.log,left:Math.round(g.left*10)/10,over:g.over,n:g.names},s:g.sel[0]});
  else Net.set({gid:J.gid,a:g.acts,s:g.sel[1]})}
setInterval(()=>{if(G&&G.net==='host'&&!G.over)pushNet()},1000);
const okEv=e=>Array.isArray(e)&&'LSX'.includes(e[0])&&e.slice(1).every(Number.isFinite);
let goneT=0;
function gone(){if(!goneT){goneT=now();return}if(now()-goneT<6000)return;goneT=0;const was=G;if(was)was.over=was.over||'left';leaveNet();sheet([el('h2',{textContent:'친구가 나갔다'}),el('p',{textContent:'연결이 끊겼거나 화면을 닫았다.'})],[['나가기',home,'red']])}
function sync(){
  if(!$('lobby').hidden)lobby();
  if(H){const me=Net.me();if(!me)return;
    if(H.ph==='wait'){const p=Net.others().find(p=>p.presence.jo===me.peer);if(p){H.guest=p.peer;H.name=clean(p.presence.n);hostStart()}return}
    const p=Net.find(H.guest);if(!p||p.presence.jo!==me.peer){gone();return}goneT=0;const g=G,q=p.presence;if(!g||g.net!=='host'||g.over||q.gid!==H.gid)return;
    if(g.mode==='coop'){const id=q.s|0,o=g.B.tiles[id];g.sel[1]=o&&o.o===1&&E.pos(g.B,id)>=0?id:0;tryCoop()}
    else{g.sel[1]=q.s|0;for(const a of Array.isArray(q.a)?q.a:[])if(Array.isArray(a)&&a.every(Number.isFinite)&&a[0]>H.done){H.done=a[0];judge(1,a[1],a[2])}}}
  else if(J){const p=Net.find(J.host),me=Net.me();if(!p||!p.presence.h){if(G||J.gid)gone();else{J=null;Net.set({jo:null});lobby()}return}goneT=0;const h=p.presence.h;
    if(h.ph==='wait')return;if(!me||h.g!==me.peer){J=null;Net.set({jo:null});if($('game').hidden){lobby();toast('');$('netmsg').textContent='방이 찼다'}return}
    if(h.gid!==J.gid&&MODE[h.mode]&&SIZES[h.size]&&Number.isFinite(h.seed)){J.gid=h.gid;begin({mode:h.mode,net:'guest',host:false,me:1,seed:h.seed,cfg:vsCfg(h.mode,h.size),time:vsTime(h.mode,h.size),names:(Array.isArray(h.n)?h.n:[]).concat('','').slice(0,2).map(clean)});pushNet()}
    const g=G;if(!g||g.net!=='guest'||h.gid!==J.gid||!g.B)return;
    const log=Array.isArray(h.log)?h.log:[];while(g.n<log.length&&!g.over){const e=log[g.n];if(okEv(e))play(e);else g.n++}
    if(Number.isFinite(h.left))g.left=h.left;const id=p.presence.s|0;g.sel[0]=E.pos(g.B,id)>=0?id:0;if(g.sel[1]&&E.pos(g.B,g.sel[1])<0)g.sel[1]=0;
    if(g.mode==='coop')tryCoop();if(h.over&&!g.over&&['win','lose','draw','r','b'].includes(h.over))finish(h.over)}
}
Net.onChange(sync);setInterval(()=>{if(H||J)sync()},1000);
if(Net.web){const code=new URLSearchParams(location.search).get('r');let hst=null;try{hst=JSON.parse(sessionStorage.getItem('cshs_host'))}catch(e){}
  if(code&&/^[a-z0-9]{4,12}$/.test(code)){show('lobby');if(hst&&hst.code===code&&MODE[hst.mode])openRoom(hst.mode,code);else Net.open(code);lobby()}else home()}else home();
window.__cs={get G(){return G},pick,save};
}
