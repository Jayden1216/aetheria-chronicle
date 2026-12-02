(()=>{
const W=160,H=256,SURF=120;
const R=document.getElementById('scrFish');const $=id=>R.querySelector('#'+id);const cv=$('c'),g=cv.getContext('2d');
const LTH=[10,21,30,50,70];const lettersAvail=()=>{try{const t=JSON.parse(localStorage.getItem('towerquest')||'{}');return LTH.filter(x=>(t.best||0)>=x).length}catch(e){return 0}};
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const toHex=a=>'#'+a.map(v=>Math.max(0,Math.min(255,v|0)).toString(16).padStart(2,'0')).join('');
const shade=(h,k)=>toHex(hex(h).map(v=>k>0?v+(255-v)*k:v*(1+k)));
const mix=(a,b,t)=>{const A=hex(a),B=hex(b);return toHex(A.map((v,i)=>v+(B[i]-v)*t))};
const rnd=(a,b)=>a+Math.random()*(b-a);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const josa=(w,a,b)=>{const c=w.charCodeAt(w.length-1);return w+((c>=0xAC00&&c<=0xD7A3&&(c-0xAC00)%28)?a:b)};
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');

// ---------- data
const PH=['낮','저녁','밤'],PHK=['day','eve','night'];
const FISH=[
 {id:'medaka',name:'송사리',r:1,z:0,t:'any',p:6,sz:[3,6],lore:'마을 아이들이 제일 먼저 낚는 물고기. 오빠도 여기서 시작했다.',L:{len:9,h:4,b:'#9cc4d6',l:'#e8f4f8',f:'#7fa8bc',pat:0}},
 {id:'funa',name:'붕어',r:1,z:0,t:'any',p:9,sz:[10,25],lore:'선착장 아래에 늘 모여 산다. 마을 식탁의 단골.',L:{len:12,h:7,b:'#8a8a4a',l:'#d8d0a0',f:'#6a6a38',pat:0}},
 {id:'saba',name:'은빛 고등어',r:2,z:.3,t:'day',p:24,sz:[20,40],lore:'햇빛을 받으면 비늘이 칼날처럼 번쩍인다.',L:{len:15,h:5,b:'#4a78b0',l:'#e6eef8',f:'#36588a',pat:1}},
 {id:'trout',name:'무지개 송어',r:2,z:.3,t:'eve',p:32,sz:[25,45],lore:'노을빛을 닮은 줄무늬. 저녁에만 수면 가까이 올라온다.',L:{len:14,h:6,b:'#c86a8a',l:'#ffe0b0',f:'#8a4a6a',pat:1}},
 {id:'slime',name:'슬라임 피쉬',r:2,z:.2,t:'any',p:28,sz:[8,16],lore:'탑에서 흘러내린 슬라임 조각이 물고기가 되었다는 소문이 있다.',L:{len:10,h:8,b:'#5fd068',l:'#c8ffb0',f:'#2f8f4a',pat:0}},
 {id:'catfish',name:'모래 메기',r:3,z:.5,t:'eve',p:70,sz:[40,80],lore:'노을 사막 오아시스에서 흘러왔다. 수염에 아직 모래가 묻어 있다.',L:{len:17,h:6,b:'#c49a6c',l:'#f0d9a8',f:'#8a6440',pat:2}},
 {id:'stonecarp',name:'돌비늘 잉어',r:3,z:.5,t:'day',p:78,sz:[35,70],lore:'스톤 골렘의 파편이 비늘처럼 박혀 있다. 들어 올리면 무겁다.',L:{len:15,h:8,b:'#9aa0b0',l:'#d6dae6',f:'#6a7080',pat:2}},
 {id:'eel',name:'서리 장어',r:3,z:.6,t:'night',p:88,sz:[50,110],lore:'프로스트 드래곤의 숨결이 닿은 물에서만 산다. 만지면 손이 시리다.',L:{len:22,h:4,b:'#6fc8ff',l:'#e8fbff',f:'#3a7ab0',pat:0}},
 {id:'star',name:'별빛 꽁치',r:3,z:.4,t:'night',p:64,sz:[20,35],lore:'밤하늘의 별이 떨어져 물고기가 되었다고 한다. 어둠 속에서 빛난다.',L:{len:14,h:4,b:'#3a3a8a',l:'#ffe680',f:'#ffd45e',pat:2}},
 {id:'gold',name:'황금 잉어',r:4,z:.7,t:'day',p:240,sz:[50,90],lore:'용사가 탑에 오르기 전 마지막으로 낚은 물고기와 같은 종이다.',L:{len:17,h:8,b:'#ffc030',l:'#fff0a0',f:'#e88a20',pat:0}},
 {id:'shadow',name:'마왕의 그림자',r:4,z:.8,t:'night',p:300,sz:[60,120],lore:'탑 꼭대기의 어둠이 수면에 비쳐 태어났다는 물고기. 눈이 붉다.',L:{len:18,h:7,b:'#3a1a5a',l:'#7a2bb0',f:'#1a0a2a',pat:1,eye:'#ff2040'}},
 {id:'lord',name:'호수의 주인',r:5,z:.9,t:'night',need:'light',p:1200,sz:[150,240],lore:'등대 불빛 아래에만 모습을 드러내는 전설. 오빠와 함께 낚자고 약속한 물고기.',L:{len:22,h:10,b:'#2a8a8a',l:'#b8fff0',f:'#ffd45e',pat:2}}
];
const BOOT={id:'boot',name:'낡은 장화',r:0,p:2,lore:'누군가 탑에 오르다 벗어 던진 장화. 쓸모는 없다.'};
const LETTERS=[
 ['탑 10층에서','리나에게.\n탑은 생각보다 훨씬 높아. 10층에서 벌써 다리가 후들거려. 그래도 꼭 꼭대기까지 갈게.'],
 ['왕관 쓴 슬라임','20층에서 왕관을 쓴 슬라임을 만났어! 블록을 딱 맞게 쌓으니까 크리티컬이 나더라. 녀석 조각이 바다로 떨어졌는데 혹시 낚았니?'],
 ['탑 속의 사막','탑 안에 사막이 있다니 믿기니? 오아시스에서 커다란 메기를 봤어. 네가 봤으면 분명 낚고 싶어 했을 거야.'],
 ['얼음 협곡','너무 추워. 드래곤의 숨결에 물이 전부 얼었어. 마을에 등대가 생기면 불빛이 여기까지 보일까?'],
 ['마왕성 앞에서','이제 마왕성 문 앞이야. 마을 사람들한테 동상 같은 건 세우지 말라고 전해줘. 금방 돌아갈 거니까. 그때 호수의 주인, 같이 낚자.']
];
const RODS=[0,60,180,450,1000];
const BUILDS=[
 {id:'pier',name:'선착장 수리',cost:120,desc:'더 멀리 던질 수 있다. 먼 바다 물고기 등장'},
 {id:'market',name:'등불 시장',cost:350,desc:'물고기 판매가 20% 상승'},
 {id:'light',name:'등대',cost:900,desc:'밤에 희귀한 물고기 증가, 전설이 깨어난다'},
 {id:'statue',name:'용사의 동상',cost:1800,desc:'탑에 오른 용사를 기리는 동상'}
];
const RW=[0,60,28,10,2.6,1];

// ---------- save
let S={gold:0,tick:0,rod:1,bait:0,b:{},dex:{},bag:[],letters:0,seen:false};
try{const s=JSON.parse(localStorage.getItem('aetheria_fish')||'null');if(s)S=Object.assign(S,s)}catch(e){}
const persist=()=>{try{localStorage.setItem('aetheria_fish',JSON.stringify(S))}catch(e){}};
const phase=()=>Math.floor(S.tick/5)%3;

// ---------- sound
let ac=null;
const tone=(f,d=.08,type='square',v=.05,slide=0,delay=0)=>{if(!OPT.sfx)return;
  try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();
  const o=ac.createOscillator(),gn=ac.createGain(),t=ac.currentTime+delay;
  o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(f*slide,t+d);
  gn.gain.setValueAtTime(v,t);gn.gain.exponentialRampToValueAtTime(.0001,t+d);
  o.connect(gn).connect(ac.destination);o.start(t);o.stop(t+d+.02)}catch(e){}
};
const seq=(ns,step=.09,type='square',v=.045)=>ns.forEach((f,i)=>f&&tone(f,step*1.3,type,v,0,i*step));
const SFX={cast:()=>tone(700,.25,'triangle',.05,.3),plop:()=>tone(300,.08,'sine',.08,.5),bite:()=>seq([988,1319],.06),
 reel:()=>tone(1400,.02,'square',.015),snap:()=>tone(500,.3,'sawtooth',.06,.2),catch:()=>seq([523,659,784,1047],.08),
 rare:()=>seq([523,659,784,1047,0,1047,1319,1568],.09),sel:()=>tone(880,.04,'square',.03),ok:()=>seq([660,990],.06),
 coin:()=>seq([1319,1760],.05,'square',.035),build:()=>seq([392,523,659,784,1047,784,1047],.1),miss:()=>tone(330,.25,'triangle',.06,.5)};
const buzz=ms=>{if(!OPT.vib)return;try{navigator.vibrate&&navigator.vibrate(ms)}catch(e){}};

// ---------- sprites
const mk=rows=>{const w=Math.max(...rows.map(r=>r.length));return rows.map(r=>r.padEnd(w,'.'))};
function drawSprite(c,sp,pal,x,y,s=1,flip=false,alpha=1){c.globalAlpha=alpha;const w=sp[0].length;
  for(let j=0;j<sp.length;j++){const r=sp[j];for(let i=0;i<w;i++){const ch=r[i];if(ch==='.')continue;c.fillStyle=pal[ch];c.fillRect(x+(flip?w-1-i:i)*s,y+j*s,s,s)}}c.globalAlpha=1}
function genFish(L){
  const len=L.len,h=L.h,tail=Math.max(3,Math.round(h*.7)),w=len+tail+2,hh=h+4,cy=2+(h-1)/2;
  const G=Array.from({length:hh},()=>Array(w).fill('.'));
  for(let x=0;x<len;x++)for(let y=2;y<2+h;y++){const nx=(x-(len-1)/2)/(len/2),ny=(y-cy)/(h/2+.3);
    if(nx*nx*(nx<0?1.25:1)+ny*ny<=1){let c=ny<.2?'b':'l';if(L.pat===1&&x%4===2&&ny<.35&&x>2)c='d';if(L.pat===2&&(x*7+y*3)%5===0&&ny<.5&&x>2)c='d';G[y][x+1]=c}}
  for(let t=0;t<tail;t++){const sp=Math.min(Math.floor(h/2)+1,1+Math.floor(t*1.2));for(let y=Math.round(cy-sp);y<=Math.round(cy+sp);y++)if(G[y])G[y][len+1+t]='f'}
  for(let x=Math.round(len*.35);x<Math.round(len*.62);x++){if(G[2][x+1]!=='.')G[1][x+1]='f'}
  const ex=3,ey=Math.round(cy-1);G[ey][ex]='e';G[ey][ex-1]=G[ey][ex-1]==='.'?'.':'w';
  const O=G.map(r=>r.slice());
  for(let y=0;y<hh;y++)for(let x=0;x<w;x++)if(G[y][x]==='.'){const n=[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>G[y+b]&&G[y+b][x+a]&&G[y+b][x+a]!=='.');if(n)O[y][x]='o'}
  return {spr:O.map(r=>r.join('')),pal:{o:shade(L.b,-.65),b:L.b,l:L.l,d:shade(L.b,-.3),f:L.f,e:L.eye||'#111',w:'#fff'}};
}
FISH.forEach(f=>Object.assign(f,window.SPR.FISH[f.id]||genFish(f.L)));
Object.assign(BOOT,{spr:mk(["..oooo..","..obbo..","..obbo..","..obbo..",".obbbo..","obbbbboo","obbbbbbo","oooooooo"]),pal:{o:'#2a1a10',b:'#8a5a3a'}});
const BOTTLE={spr:mk(["..oo..","..cc..",".oggo.",".gwwg.",".gwwg.",".gwwg.",".gggg.","..oo.."]),pal:{o:'#5a3a20',c:'#c89a5a',g:'#7ad8c0',w:'#fff6d8'}};
Object.assign(BOOT,window.SPR.BOOT);Object.assign(BOTTLE,window.SPR.BOTTLE);const RINA=window.SPR.RINA;const RPAL=window.SPR.PAL;
const HERO=window.SPR.HERO;const STONE=Object.fromEntries(Object.entries(window.SPR.PAL).map(([k,v])=>{const n=parseInt(v.slice(1),16),l=((n>>16&255)*.3+(n>>8&255)*.59+(n&255)*.11)|0,c=Math.round(60+l*.62);return [k,'#'+[c,c,c+10].map(x=>Math.min(255,x).toString(16).padStart(2,'0')).join('')]}));

// ---------- state
let mode='title',power=0,pdir=1,bob=null,hook=null,waitT=0,biteT=0,target=null,fish=null,holding=false,slackT=0,thrashT=0,reelT=0,flashT=0,time=0;
let sky={from:null,t:1};
const shadows=Array.from({length:6},()=>({x:rnd(0,W),y:rnd(140,236),v:rnd(4,10)*(Math.random()<.5?-1:1),len:rnd(6,14)|0}));
const stars=Array.from({length:50},()=>({x:rnd(0,W)|0,y:rnd(0,100)|0,t:rnd(0,6)}));
const weeds=Array.from({length:9},(_,i)=>({x:8+i*17+rnd(-4,4)|0,h:rnd(10,26)|0,p:rnd(0,6)}));
const pierEnd=()=>S.b.pier?84:66;
const rinaX=()=>pierEnd()-16;
const tip=()=>({x:rinaX()+16,y:SURF-4-RINA.length+5});const FB=()=>{try{const f=JSON.parse(localStorage.getItem('aetheria_forge')||'{}').own||{};return (f.hook!=null?1:0)+(f.line!=null?1:0)}catch(e){return 0}};

// ---------- UI helpers
let sayT=null,typeT=null;
function say(msg,ms=2200){const e=$('say');e.classList.remove('hide');clearInterval(typeT);clearTimeout(sayT);let i=0;e.textContent='';
  typeT=setInterval(()=>{e.textContent=msg.slice(0,++i);if(i>=msg.length)clearInterval(typeT)},24);if(ms)sayT=setTimeout(()=>e.classList.add('hide'),ms)}
const hideSay=()=>{clearInterval(typeT);clearTimeout(sayT);$('say').classList.add('hide')};
function hud(){$('hG').textContent=S.gold.toLocaleString();$('hT').textContent=PH[phase()]+(S.bait?' · 미끼 '+S.bait:'');$('hR').textContent='낚싯대 Lv'+S.rod+(FB()?'+'+FB():'')}

// ---------- menus
let stack=[],sel=0;
function openList(def){stack.push(def);sel=0;mode='menu';renderList();$('menu').classList.remove('hide');SFX.sel()}
function renderList(){const d=stack[stack.length-1],items=d.items();sel=clamp(sel,0,items.length-1);
  $('mTitle').textContent=d.title();
  $('mList').innerHTML=items.map((it,i)=>'<button class="opt'+(i===sel?' on':'')+(it.dis?' dis':'')+'" data-i="'+i+'">'+(it.right!=null?'<span class="r">'+esc(it.right)+'</span>':'')+esc(it.label)+(it.sub?'<small>'+esc(it.sub)+'</small>':'')+'</button>').join('');
  const on=$('mList').querySelector('.on');if(on)on.scrollIntoView({block:'nearest'});
}
function act(i){const d=stack[stack.length-1],it=d.items()[i];if(!it)return;sel=i;if(it.dis){SFX.miss();renderList();return}it.act();if(stack.length)renderList();hud()}
function back(){stack.pop();if(stack.length){sel=0;renderList();SFX.sel()}else closeMenu()}
function closeMenu(){stack=[];$('menu').classList.add('hide');mode='idle';SFX.sel()}
$('mList').addEventListener('pointerdown',e=>{const b=e.target.closest('.opt');if(!b)return;e.preventDefault();e.stopPropagation();act(+b.dataset.i)});
const priceOf=it=>Math.round(it.price*(S.b.market?1.2:1));
const MAIN={title:()=>'메뉴',items:()=>[
 {label:'가방',right:S.bag.length+'개',act:()=>openList(BAG)},
 {label:'상점',sub:'낚싯대 강화, 반짝 미끼',act:()=>openList(SHOP)},
 {label:'마을 발전',sub:'모은 골드로 마을을 키워요',act:()=>openList(TOWN)},
 {label:'도감',right:FISH.filter(f=>S.dex[f.id]).length+'/'+FISH.length,act:()=>openList(DEX)},
 {label:'병 속 편지',right:S.letters+'/'+LETTERS.length,act:()=>openList(LET)},
 {label:'닫기',act:()=>closeMenu()}]};
const BAG={title:()=>'가방',items:()=>{const tot=S.bag.reduce((a,b)=>a+priceOf(b),0);return [
 {label:'모두 판다',right:tot+'G',dis:!S.bag.length,act:()=>{S.gold+=tot;S.bag=[];persist();SFX.coin();say(tot+'G를 받았다!',1400)}},
 ...S.bag.map((b,i)=>({label:b.name+' '+b.size+'cm',right:priceOf(b)+'G',act:()=>{S.gold+=priceOf(b);S.bag.splice(i,1);persist();SFX.coin()}})),
 {label:'뒤로',act:()=>back()}]}};
const SHOP={title:()=>'상점 · '+S.gold.toLocaleString()+'G',items:()=>{const c=RODS[S.rod];return [
 S.rod<5?{label:'낚싯대 강화 Lv'+S.rod+' → '+(S.rod+1),sub:'감는 힘, 초록 칸 넓이, 입질 반응 시간 증가',right:c+'G',dis:S.gold<c,act:()=>{S.gold-=c;S.rod++;persist();SFX.build();say('낚싯대가 Lv'+S.rod+'이 되었다!',1600)}}:{label:'낚싯대 최대 강화',right:'완료',dis:true,act:()=>{}},
 {label:'반짝 미끼 ×3',sub:'희귀한 물고기가 잘 문다. 한 번 던질 때마다 1개',right:'45G',dis:S.gold<45,act:()=>{S.gold-=45;S.bait+=3;persist();SFX.coin()}},
 {label:'뒤로',act:()=>back()}]}};
const TOWN={title:()=>'마을 발전 · '+S.gold.toLocaleString()+'G',items:()=>[
 ...BUILDS.map(b=>S.b[b.id]?{label:b.name,right:'완공',sub:b.desc,dis:true,act:()=>{}}:{label:b.name,right:b.cost+'G',sub:b.desc,dis:S.gold<b.cost,act:()=>build(b)}),
 {label:'뒤로',act:()=>back()}]};
const DEX={title:()=>'물고기 도감',items:()=>[...FISH,BOOT].map(f=>{const d=S.dex[f.id];return d?
 {label:f.name,right:'★'.repeat(f.r)||'-',sub:f.lore+(f.r?' 최대 '+d.best+'cm · '+d.n+'마리':''),act:()=>showFish(f,d.best,false)}:
 {label:'???',right:'★'.repeat(f.r)||'-',sub:f.r?(f.t==='any'?'언제나':PH[PHK.indexOf(f.t)])+' · '+(f.z>=.7?'먼 바다':f.z>=.4?'조금 먼 곳':'가까운 물가')+(f.need?' · 등대가 필요':''):'어딘가에 가라앉아 있다',dis:true,act:()=>{}}}).concat([{label:'뒤로',act:()=>back()}])};
const LET={title:()=>'병 속 편지',items:()=>[...LETTERS.slice(0,S.letters).map((l,i)=>({label:'#'+(i+1)+' '+l[0],act:()=>showLetter(i)})),...(S.letters<LETTERS.length?[{label:S.letters<lettersAvail()?'바다 어딘가에 편지가 떠 있다':'다음 편지: 탑의 용사 '+LTH[S.letters]+'층 도달',sub:S.letters<lettersAvail()?'낚시를 하다 보면 건질 수 있어요':'오빠가 탑을 더 오르면 편지가 떠내려와요',dis:true,act:()=>{}}]:[]),{label:'뒤로',act:()=>back()}]};
function build(b){S.gold-=b.cost;S.b[b.id]=1;persist();SFX.build();buzz(40);closeMenu();
  const msg={pier:'선착장이 튼튼해졌다! 이제 먼 바다까지 던질 수 있다.',market:'등불 시장이 열렸다! 마을이 북적인다.',light:'등대에 불이 들어왔다. 밤바다 깊은 곳에서 무언가 눈을 떴다…',statue:'마을 사람들이 용사의 동상을 세웠다.\n"세우지 말라고 했는데." 오빠가 웃는 모습이 떠오른다.'}[b.id];
  say(msg,4000);hud()}

// ---------- cards
let cardCb=null;
function showCard(title,star,text,sp,cb){
  $('cTitle').textContent=title;$('cStar').textContent=star;$('cText').innerHTML=text;
  const cc=$('cc'),x=cc.getContext('2d');x.clearRect(0,0,64,32);
  if(sp){const w=sp.spr[0].length,h=sp.spr.length,s=Math.max(1,Math.min(Math.floor(60/w),Math.floor(28/h)));drawSprite(x,sp.spr,sp.pal,Math.round(32-w*s/2),Math.round(16-h*s/2),s)}
  cc.style.display=sp?'block':'none';$('card').classList.remove('hide');cardCb=cb;
  if(mode!=='menu')mode='card';
}
function closeCard(){$('card').classList.add('hide');const c=cardCb;cardCb=null;if(stack.length){mode='menu'}else mode='idle';if(c)c()}
const showFish=(f,size,isNew)=>showCard(f.name,'★'.repeat(f.r)||'잡동사니','<b>'+(isNew?'<span class="new">NEW! </span>':'')+(f.r?size+'cm · '+priceOf({price:fishPrice(f,size)})+'G':'')+'</b><br>'+esc(f.lore),f);
const showLetter=i=>showCard('편지 #'+(i+1)+' '+LETTERS[i][0],'',esc(LETTERS[i][1]).replace(/\n/g,'<br>'),BOTTLE);
const fishPrice=(f,size)=>f.r?Math.round(f.p*(.8+.4*(size-f.sz[0])/(f.sz[1]-f.sz[0]))):f.p;

// ---------- fishing
function startCharge(){mode='charge';power=0;pdir=1;hideSay()}
function cast(){
  const cap=S.b.pier?1:.7,p=Math.min(power,cap),t=tip();
  const x=pierEnd()+8+p*(W-6-pierEnd()-8);
  bob={x0:t.x,y0:t.y,x,y:SURF-1,t:0,p};hook={x,y:SURF+12+p*96};
  mode='cast';SFX.cast();
  if(power>cap)say('선착장이 낡아서 더 멀리는 못 던진다…',1800);
  if(S.bait>0){S.bait--;bob.bait=true;hud()}
}
function pick(p){
  if(S.letters<Math.min(LETTERS.length,lettersAvail())&&Math.random()<.14)return {letter:true};
  if(Math.random()<.07)return BOOT;
  const ph=PHK[phase()];
  const pool=FISH.filter(f=>f.z<=p+.05&&(f.t==='any'||f.t===ph)&&(!f.need||S.b[f.need]));
  const w=pool.map(f=>RW[f.r]*(bob.bait&&f.r>=3?2.6:1)*(S.b.light&&ph==='night'&&f.r>=3?1.6:1)*(f.r===5&&p<.88?0:1));
  let s=w.reduce((a,b)=>a+b,0)*Math.random();for(let i=0;i<pool.length;i++){s-=w[i];if(s<=0)return pool[i]}return FISH[0];
}
function startWait(){mode='wait';waitT=rnd(1.6,4.2);target=shadows[(Math.random()*shadows.length)|0];target.lock=true}
function bite(){mode='bite';biteT=.7+(S.rod+FB())*.07;SFX.bite();buzz(30);bob.dip=1}
function hookIt(){
  const c=pick(bob.p);target&&(target.lock=false);
  if(c.letter){finish();S.letters++;persist();SFX.rare();showCard('병 속 편지를 건졌다!','',esc('#'+S.letters+' '+LETTERS[S.letters-1][0])+'<br><br>'+esc(LETTERS[S.letters-1][1]).replace(/\n/g,'<br>'),BOTTLE,()=>advance());return}
  const size=c.r?Math.round(rnd(c.sz[0],c.sz[1])):Math.round(rnd(20,30));
  const known=!!S.dex[c.id];
  fish={f:c,size,hp:30+c.r*34+(size-c.sz[0])/(c.sz[1]-c.sz[0]||1)*20,max:0,str:.45+c.r*.22,dist:1,ph:rnd(0,6)};fish.max=fish.hp;
  holding=false;slackT=0;thrashT=rnd(.8,1.6);mode='fight';tension=.35;
  $('fName').textContent=josa(known?c.name:'???','이','가')+' 걸렸다!'+(c.r>=4?' ★'.repeat(1):'');
  $('fightW').classList.remove('hide');$('hud').classList.add('hide');hideSay();
  const RL=S.rod+FB(),lo=.3-RL*.025,hi=.78+RL*.03;fish.lo=lo;fish.hi=hi;
  $('tZone').style.left=lo*100+'%';$('tZone').style.width=(hi-lo)*100+'%';$('tSweet').style.left=(.55-.07)*100+'%';$('tSweet').style.width='14%';
  if(c.r>=4)SFX.rare();
}
let tension=0;
function fightEnd(ok,msg){
  $('fightW').classList.add('hide');$('hud').classList.remove('hide');holding=false;pressA(false);
  if(!ok){finish();SFX.snap();buzz([40,30,40]);say(msg,2000);advance();return}
  const f=fish.f,size=fish.size,isNew=!S.dex[f.id];
  const d=S.dex[f.id]||{n:0,best:0};d.n++;d.best=Math.max(d.best,size);S.dex[f.id]=d;
  if(f.r)S.bag.push({id:f.id,name:f.name,size,price:fishPrice(f,size)});persist();
  finish();(f.r>=3?SFX.rare:SFX.catch)();buzz(f.r>=4?[50,40,80]:30);
  for(let k=0;k<20;k++)parts.push({x:pierEnd()+4,y:SURF,vx:rnd(-40,40),vy:rnd(-80,-20),l:rnd(.4,.8),c:k%2?'#fff':'#bfe8ff'});
  showFish(f,size,isNew);cardCb=()=>{if(f.id==='lord'&&!S.lordMsg){S.lordMsg=1;persist();say('"오빠, 호수의 주인 낚았어. 빨리 돌아와."',3200)}advance()};
}
function finish(){bob=null;hook=null;fish=null;if(target)target.lock=false;target=null;mode='idle'}
function advance(){const p0=phase();S.tick++;persist();const p1=phase();hud();
  if(p0!==p1){sky.from=p0;sky.t=0;say(['아침이 밝았다. 고등어 떼가 올라온다.','해가 기운다. 수면이 노을빛으로 물든다.','밤이 찾아왔다. 깊은 곳에서 무언가 움직인다.'][p1],2600)}}
function pressA(down){window.pressFxA(down)}

// ---------- input
function onA(){
  if(mode==='title'){$('title').classList.add('hide');$('hud').classList.remove('hide');hud();
    if(!S.seen){mode='story';storyI=0;nextStory()}else{mode='idle';say('오늘도 물빛 마을의 바다는 잔잔하다.',1800)}return}
  if(mode==='story'){nextStory();return}
  if(mode==='card'||(mode==='menu'&&!$('card').classList.contains('hide'))){closeCard();return}
  if(mode==='menu'){act(sel);return}
  if(mode==='idle'){startCharge();return}
  if(mode==='charge'){cast();return}
  if(mode==='wait'){say('찌가 아직 조용하다…',900);waitT+=.6;return}
  if(mode==='bite'){hookIt();return}
  if(mode==='fight'){holding=true}
}
function onB(){
  if(mode==='card'||(!$('card').classList.contains('hide'))){closeCard();return}
  if(mode==='menu'){back();return}
  if(mode==='idle'){hideSay();openList(MAIN);return}
  if(mode==='charge'){mode='idle';return}
}
const STORY=['에테리아 대륙의 끝, 물빛 마을.','백 일 전, 오빠는 마왕을 쓰러뜨리러 저 탑으로 떠났다.','나는 마을에 남아 낚싯대를 들었다.\n가끔 바다로 오빠의 편지가 떠내려온다.','물고기를 팔아 마을을 키우자.\n오빠가 돌아올 곳이니까.'];
let storyI=0;
function nextStory(){if(storyI<STORY.length){say(STORY[storyI++],0)}else{S.seen=true;persist();hideSay();mode='idle';say('A를 눌러 힘을 모으고, 다시 눌러 던져요.',2600)}}
const moveSel=d=>{if(mode!=='menu'||!$('card').classList.contains('hide'))return;const n=stack[stack.length-1].items().length;sel=(sel+d+n)%n;renderList();SFX.sel()};
R.addEventListener('pointerdown',e=>{if(e.target.closest('.opt')||e.target.closest('.menu')||(mode==='menu'&&$('card').classList.contains('hide')))return;e.preventDefault();pressA(true);onA()});
const upA=()=>{pressA(false);holding=false};
window.CARTS.fish={a:()=>onA(),aUp:()=>upA(),b:()=>onB(),up:()=>moveSel(-1),down:()=>moveSel(1),label:'낚시',leave:()=>upA()};

// ---------- draw
const SK=[{t:'#4aa8ff',b:'#cdefff',w1:'#3a8ee0',w2:'#0b2766',hill:'#5a9a6a',land:'#6cc04a'},
 {t:'#b8405a',b:'#ffc47a',w1:'#a8587a',w2:'#24143e',hill:'#7a4a5a',land:'#8a9a4a'},
 {t:'#080c2a',b:'#2a3874',w1:'#1a3070',w2:'#040818',hill:'#1a2040',land:'#2a4a3a'}];
const pal=()=>{const p=SK[phase()];if(sky.t>=1||sky.from==null)return p;const a=SK[sky.from],o={};for(const k in p)o[k]=mix(a[k],p[k],sky.t);return o};
let parts=[];
function px(x,y,w,h,c){g.fillStyle=c;g.fillRect(x|0,y|0,w,h)}
function scene(){
  const P=pal(),ph=phase(),night=ph===2?(sky.from===1?sky.t:1):(sky.from===2?1-sky.t:0);
  const N=8,bh=SURF/N;
  for(let i=0;i<N;i++)px(0,i*bh,W,Math.ceil(bh),mix(P.t,P.b,i/(N-1)));
  for(let i=1;i<N;i++){g.fillStyle=mix(P.t,P.b,(i-1)/(N-1));for(let x=i%2;x<W;x+=2)g.fillRect(x,Math.round(i*bh),1,1)}
  if(night>0){g.globalAlpha=night;for(const s of stars){if(Math.sin(time*2+s.t)>.2)px(s.x,s.y,1,1,'#fff')}
    px(66,18,10,12,'#fff6d0');px(64,20,14,8,'#fff6d0');px(70,18,7,9,P.t);g.globalAlpha=1}
  if(ph===0)night<1&&(px(64,20,12,12,'#fff3a8'),px(62,22,16,8,'#fff3a8'),px(66,18,8,16,'#fff3a8'));
  if(ph===1){px(96,82,20,10,'#ff9a50');px(98,78,16,4,'#ffb870');px(100,76,12,2,'#ffd090')}
  // distant hills + tower
  g.fillStyle=P.hill;for(let x=86;x<W;x++){const h=8+5*Math.sin(x*.09)+3*Math.sin(x*.23);g.fillRect(x,SURF-h,1,h)}
  const tc=mix('#8a90a8',P.hill,.45),td=shade(tc,-.25);
  px(118,26,14,SURF-30,tc);px(116,22,18,6,tc);for(let i=0;i<5;i++)px(116+i*4,18,2,4,tc);
  for(let y=30;y<SURF-6;y+=6)px(118,y,14,1,td);
  for(let y=34;y<SURF-12;y+=12)px(124,y,2,3,night>.3?'#ffd45e':td);
  px(124,8,1,10,'#3a3040');const fw=Math.sin(time*6)>0?5:4;px(125,8,fw,3,'#e8354a');
  // land and village
  px(0,100,58,20,P.land);px(0,103,58,17,shade(P.land,-.35));px(0,100,58,1,shade(P.land,.3));
  if(S.b.light){px(2,46,9,54,'#f2f2f2');for(let y=52;y<98;y+=10)px(2,y,9,4,'#e8354a');px(1,40,11,6,'#3a3a48');px(3,41,7,4,night>.3?'#fff3a0':'#c8d8e8');px(0,38,13,2,'#3a3a48');
    if(night>.3){g.globalAlpha=.25*night;g.fillStyle='#fff3a0';const a=Math.sin(time*.8);g.beginPath();g.moveTo(6,43);g.lineTo(80+a*60,30);g.lineTo(80+a*60,56);g.fill();g.globalAlpha=1}}
  house(13,100,14,11,'#c8354a',night);
  if(S.b.market){px(30,90,16,10,'#7a4a2a');for(let i=0;i<4;i++)px(30+i*4,88,4,3,i%2?'#fff':'#e8354a');px(31,95,14,1,'#5a3420');
    for(let i=0;i<3;i++)px(32+i*5,86+(i%2),2,2,night>.2||Math.sin(time*3+i)>0?'#ffd45e':'#c8a040')}
  if(S.b.statue){px(43,94,15,6,'#7a8090');px(43,94,15,1,'#a8aebe');drawSprite(g,HERO,STONE,42,94-HERO.length,1)}
  // pier
  const pe=pierEnd();
  for(let x=50;x<pe;x+=8)px(x+3,SURF-3,2,14,'#4a2e1a');
  for(let x=50;x<pe;x++){if(!S.b.pier&&(x===58||x===59))continue;px(x,SURF-4,1,3,(x%4===0)?'#6a4228':'#8a5a36')}
  // water
  const N2=10,wh=(H-SURF)/N2;
  for(let i=0;i<N2;i++)px(0,SURF+i*wh,W,Math.ceil(wh),mix(P.w1,P.w2,i/(N2-1)));
  for(let i=1;i<N2;i++){g.fillStyle=mix(P.w1,P.w2,(i-1)/(N2-1));for(let x=i%2;x<W;x+=2)g.fillRect(x,Math.round(SURF+i*wh),1,1)}
  g.globalAlpha=.35;drawTowerReflect(tc);g.globalAlpha=1;
  if(ph===0){g.globalAlpha=.08;g.fillStyle='#fff';for(let k=0;k<4;k++){const x0=20+k*38+Math.sin(time*.5+k)*6;for(let y=SURF;y<H-20;y+=2)g.fillRect(x0+(y-SURF)*.35|0,y,3,1)}g.globalAlpha=1}
  for(let x=0;x<W;x+=1){if(((x+Math.floor(time*8))%9)<2)px(x,SURF,1,1,'#ffffff')}
  px(0,H-8,W,8,'#b89a62');px(0,H-8,W,1,'#d8be82');
  for(const w of weeds){for(let j=0;j<w.h;j++){const sx=Math.round(Math.sin(time*1.5+w.p+j*.25)*(j/w.h)*3);px(w.x+sx,H-8-j,2,1,j%3?'#2f7a4a':'#3e9a5a')}}
  for(const s of shadows){g.globalAlpha=.28;g.fillStyle='#000';const y=s.y|0;g.fillRect(s.x|0,y,s.len,3);g.fillRect((s.x+(s.v>0?-2:s.len))|0,y-1,2,5);g.globalAlpha=1}
}
function drawTowerReflect(c){g.fillStyle=c;for(let y=0;y<60;y+=2){const w=14-y*.08;g.fillRect(118+Math.sin(time*2+y*.3)*1.5,SURF+2+y,w,1)}}
function house(x,y,w,h,roof,night){px(x,y-h,w,h,'#efe2c0');px(x,y-h,w,1,'#fff6e0');for(let i=0;i<5;i++)px(x-2+i,y-h-1-i,w+4-i*2,1,roof);px(x+w/2-2,y-6,4,6,'#6a4228');px(x+2,y-h+3,3,3,night>.3?'#ffd45e':'#7ab0d8')}
function line(x0,y0,x1,y1,sag,col){g.fillStyle=col;const n=Math.max(8,Math.hypot(x1-x0,y1-y0)|0);for(let i=0;i<=n;i++){const t=i/n,x=x0+(x1-x0)*t,y=y0+(y1-y0)*t+Math.sin(t*Math.PI)*sag;g.fillRect(x|0,y|0,1,1)}}
function draw(){
  scene();
  const rx=rinaX(),ry=SURF-4-RINA.length;
  drawSprite(g,RINA,RPAL,rx,ry,1);
  const t=tip(),bend=mode==='fight'?Math.min(6,tension*8):0;
  if(mode==='charge'){const cap=S.b.pier?1:.7;px(rx-2,ry-12,26,5,'#0a0f33');px(rx-1,ry-11,24*power,3,power>cap?'#ff4d6d':'#ffd45e');px(rx-1+24*cap,ry-12,1,5,'#fff')}
  if(bob){
    let bx,by;
    if(mode==='cast'){const k=bob.t;bx=bob.x0+(bob.x-bob.x0)*k;by=bob.y0+(bob.y-bob.y0)*k-Math.sin(k*Math.PI)*30}
    else{bx=bob.x;by=bob.y+(mode==='bite'?2:Math.sin(time*3)*.6)+(mode==='fight'?3:0)}
    if(mode==='fight'&&fish){bx=fishPos().x;by=SURF}
    line(t.x,t.y+bend,bx,by,mode==='fight'?0:6,'#e6ecff');
    if(mode!=='cast'&&hook){const hp=mode==='fight'?fishPos():hook;line(bx,by+1,hp.x,hp.y,0,'#ffffff55')}
    px(bx-1,by-3,3,2,'#e8354a');px(bx-1,by-1,3,2,'#fff');
    if(mode==='bite'){px(bx-3,by-15,7,9,'#ffd45e');px(bx,by-13,1,3,'#1b1230');px(bx,by-9,1,1,'#1b1230')}
  }
  if(mode==='fight'&&fish){const p=fishPos(),sp=fish.f;drawSprite(g,sp.spr,sp.pal,Math.round(p.x-2),Math.round(p.y-sp.spr.length/2),1,p.flip)}
  for(const p of parts)px(p.x,p.y,2,2,p.c);
  if(flashT>0){g.fillStyle='rgba(255,255,255,'+flashT+')';g.fillRect(0,0,W,H)}
}
function fishPos(){const pe=pierEnd(),d=fish.dist,x=pe+4+d*(hook.x-pe-4)+Math.sin(time*3+fish.ph)*6*d,y=SURF+8+d*(hook.y-SURF-8)+Math.cos(time*2.3)*3;return {x,y,flip:Math.cos(time*3+fish.ph)>0}}

// ---------- loop
let last=performance.now();
function loop(now){
  if(window.CART!=='fish'){last=now;requestAnimationFrame(loop);return}
  const dt=Math.min(.05,(now-last)/1000);last=now;time+=dt;
  if(sky.t<1)sky.t=Math.min(1,sky.t+dt*.5);
  for(const s of shadows){if(s.lock&&hook&&(mode==='wait'||mode==='bite')){s.x+=(hook.x-s.x-(s.v>0?s.len:0))*dt*1.2;s.y+=(hook.y-s.y)*dt*1.2}else{s.x+=s.v*dt;if(s.x>W+20)s.x=-20;if(s.x<-20)s.x=W+20}}
  if(mode==='charge'){power+=pdir*dt*1.1;if(power>1){power=1;pdir=-1}if(power<0){power=0;pdir=1}}
  if(mode==='cast'){bob.t+=dt*1.6;if(bob.t>=1){bob.t=1;SFX.plop();for(let k=0;k<8;k++)parts.push({x:bob.x,y:SURF,vx:rnd(-20,20),vy:rnd(-40,-10),l:.4,c:'#fff'});startWait()}}
  if(mode==='wait'){waitT-=dt;if(waitT<=0)bite()}
  if(mode==='bite'){biteT-=dt;if(biteT<=0){finish();SFX.miss();say('놓쳤다… 물고기가 미끼만 먹고 달아났다.',1800);advance()}}
  if(mode==='fight'&&fish){
    tension+=holding?(.5+fish.str*.35)*dt:-.75*dt;
    thrashT-=dt;if(thrashT<=0){thrashT=rnd(.6,1.8)/(.6+fish.str*.5);tension+=rnd(.08,.22)*fish.str;buzz(10)}
    tension=Math.max(0,tension);
    if(holding){reelT-=dt;if(reelT<=0){reelT=.08;SFX.reel()}
      if(tension>=fish.lo&&tension<=fish.hi){const sw=Math.abs(tension-.55)<.07?2:1;fish.hp-=(12+(S.rod+FB())*6)*sw*dt}}
    fish.dist=clamp(fish.hp/fish.max,0,1);
    if(tension>=1)fightEnd(false,'줄이 끊어졌다! '+(S.dex[fish.f.id]?fish.f.name:'물고기')+'는 바다로 사라졌다.');
    else if(tension<.08){slackT+=dt;if(slackT>2.2)fightEnd(false,'줄이 너무 느슨했다… 물고기가 빠져나갔다.')}else slackT=0;
    if(fish&&fish.hp<=0){flashT=.5;fightEnd(true)}
    if(fish){$('fHp').style.width=(fish.dist*100)+'%';$('tNd').style.left=clamp(tension,0,1)*100+'%'}
  }
  for(const p of parts){p.vy+=160*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.l-=dt}parts=parts.filter(p=>p.l>0);
  if(flashT>0)flashT=Math.max(0,flashT-dt*2);
  draw();requestAnimationFrame(loop);
}
hud();requestAnimationFrame(loop);
})();
