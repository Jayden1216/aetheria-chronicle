(()=>{
const R=document.getElementById('scrAdv');const $=id=>R.querySelector('#'+id);
const rnd=(a,b)=>a+Math.random()*(b-a),ri=(a,b)=>Math.floor(rnd(a,b+1)),pick=a=>a[Math.floor(Math.random()*a.length)];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const SP=window.SPR,PAL=SP.PAL;
const ASSET='assets/adv/';

// ---------- sound
const {tone,seq,buzz}=BEEP;
const SFX={sel:()=>tone(880,.04,'square',.03),hit:()=>{tone(200,.1,'sawtooth',.06,.4)},crit:()=>{tone(1400,.08,'square',.05,.5);tone(180,.15,'sawtooth',.06,.3,.03)},
 block:()=>tone(520,.08,'triangle',.07,1.3),hurt:()=>tone(220,.25,'sawtooth',.06,.3),buff:()=>seq([523,784],.06),win:()=>seq([523,659,784,1047,0,784,1047],.1),
 coin:()=>seq([1319,1760],.05,'square',.035),boss:()=>seq([196,0,185,0,175,0,165,147],.11,'square',.05),heal:()=>seq([659,880,1175],.07,'triangle',.06),lose:()=>seq([392,330,262,196],.18,'triangle',.06)};

// ---------- save
const KR='aeth_adv_run',KM='aeth_adv_meta';
const load=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}};
const store=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
let M=Object.assign({intro:false,deaths:0,bossDeaths:{},clear1:false,runs:0},load(KM)||{});
const saveM=()=>store(KM,M);
let S=null;const saveS=()=>store(KR,S);

// ---------- art helpers
function art(el,src,label){el.innerHTML='';const im=new Image();im.alt='';im.className='art';im.src=ASSET+src;
  const ph=document.createElement('div');ph.className='ph';ph.textContent=label||'';im.onerror=()=>{im.remove();el.appendChild(ph)};el.appendChild(im)}
function drawSpr(ctx,sp,x,y,s=1,flip=false,white=false){const rows=sp.spr,pal=sp.pal||PAL,w=rows[0].length;for(let j=0;j<rows.length;j++){const r=rows[j];for(let i=0;i<w;i++){const c=r[i];if(c==='.')continue;ctx.fillStyle=white?'#fff':(pal[c]||'#f0f');ctx.fillRect(Math.round(x+(flip?w-1-i:i)*s),Math.round(y+j*s),s,s)}}}
const KAI=SP.KAI,MOCHI=SP.MOCHI,EN=SP.EN,KING=SP.BOSS[0];
const fbCache={};
function fbURL(sp){if(!sp)return '';const k=sp.spr.join('');if(fbCache[k])return fbCache[k];const w=sp.spr[0].length,h=sp.spr.length,c=document.createElement('canvas');c.width=w*6;c.height=h*6;drawSpr(c.getContext('2d'),sp,0,0,6);return fbCache[k]=c.toDataURL()}
function sprImg(name,fb,cls){const im=new Image();im.className='spr '+(cls||'');im.alt='';im.draggable=false;im.src=ASSET+name+'.png'+AV;im.onerror=()=>{im.onerror=null;im.src=fbURL(fb)};return im}

// ---------- dialog
const NAMES={kai:'카이',rina:'리나',mochi:'모찌',sera:'세라',bron:'브론',bella:'벨라',noct:'녹턴',narr:''};
const PORT={};['kai','mochi','rina'].forEach(w=>{PORT[w]=Object.assign(new Image(),{src:ASSET+'portrait_'+w+'.png',className:'sheet',alt:''})});
let dq=[],dcb=null,dtyping=null,dfull='';
function talk(lines,cb){dq=lines.slice();dcb=cb;$('dlg').classList.remove('hide');nextLine()}
function nextLine(){
  if(dtyping){clearInterval(dtyping);dtyping=null;$('dText').textContent=dfull;return}
  const l=dq.shift();if(!l){$('dlg').classList.add('hide');const c=dcb;dcb=null;if(c)c();return}
  const [who,face,text]=l;$('dlg').setAttribute('aria-label',(NAMES[who]?NAMES[who]+': ':'')+text);$('dName').textContent=NAMES[who]||'';$('dName').style.display=NAMES[who]?'':'none';
  const f=$('dFace');f.className='face'+(who==='narr'?' none':' p-'+who);f.style.setProperty('--fx',(face%2)*100+'%');f.style.setProperty('--fy',Math.floor(face/2)*100+'%');
  if(who!=='narr'){const im=PORT[who]||(PORT[who]=Object.assign(new Image(),{src:ASSET+'portrait_'+who+'.png',className:'sheet',alt:''}));if(im.parentNode!==f){f.innerHTML='';f.appendChild(im)}}else f.innerHTML='';
  dfull=text;let i=0;$('dText').textContent='';dtyping=setInterval(()=>{$('dText').textContent=text.slice(0,++i);if(i>=text.length){clearInterval(dtyping);dtyping=null}},22);SFX.sel();
}
$('dlg').addEventListener('click',e=>{e.stopPropagation();nextLine()});
let toastT=null;function toast(t){const e=$('toast2');e.textContent=t;e.classList.remove('hide');clearTimeout(toastT);toastT=setTimeout(()=>e.classList.add('hide'),1600)}

// ---------- views
const VIEWS=['vCut','vTitle','vMap','vBattle'];
function view(v){VIEWS.forEach(x=>$(x).classList.toggle('on',x===v));cur=v;if(v!=='vBattle')BGM.endJingle();if(window.CART==='adv')BGM.play(v==='vBattle'?(B&&B.kind!=='fight'?'boss':'battle'):'world')}
let cur='vMap';

// ---------- comic cutscene
const PAGES=[
 [{poly:'4,4 96,4 96,38 4,38',img:'p_village',pos:'50% 50%',from:'t'},
  {nar:'에테리아의 끝자락, 물빛 마을의 아침.',x:6,y:6,w:60,with:1},
  {poly:'4,40.5 52,40.5 46,96 4,96',img:'p_rina',pos:'50% 35%',from:'l'},
  {bub:'오빠! 오늘은 내가 더 큰 거 낚을 거야!',x:6,y:42.5,w:38,tail:'b'},
  {poly:'54.5,40.5 96,40.5 96,96 48.5,96',img:'p_kai',pos:'50% 40%',from:'r'},
  {sfx:'첨벙!',x:62,y:80,r:-10,c:'#5fd0ff',snd:'splash'},
  {bub:'하하, 어림없지!',x:60,y:42.5,w:34,tail:'b'}],
 [{poly:'4,4 56,4 48,96 4,96',img:'cut2',pos:'50% 18%',from:'t'},
  {sfx:'콰르르릉!!',x:6,y:30,r:-14,c:'#e8c0ff',size:1.2,snd:'thunder',flash:1,hard:1},
  {poly:'58.5,4 96,4 96,48 54.7,48',img:'cut3',pos:'75% 30%',from:'r'},
  {nar:'바다는 검게 물들고, 물고기가 자취를 감췄다.',x:57,y:36,w:37,with:1},
  {poly:'54.5,50.5 96,50.5 96,96 50.5,96',img:'p_scared',pos:'50% 40%',from:'b'},
  {bub:'오빠… 바다가 이상해…',x:56,y:52.5,w:36,tail:'b'}],
 [{poly:'4,4 96,4 96,30 4,30',img:'p_light',pos:'50% 40%',from:'t'},
  {sfx:'번쩍!',x:68,y:7,r:8,c:'#fff3a0',snd:'pop',with:1},
  {poly:'4,32.5 62,32.5 62,96 4,96',img:'cut4',pos:'45% 42%',from:'l'},
  {sfx:'툭!',x:44,y:36,r:12,c:'#ffd45e',snd:'pop'},
  {poly:'64.5,32.5 96,32.5 96,96 64.5,96',img:'p_mochi',pos:'50% 50%',from:'r'},
  {bub:'탑의 불을… 꺼야 해…',x:66,y:35,w:29,tail:'b'},
  {bub:'마, 말을 했어?!',x:7,y:84,w:40,tail:'t'}],
 [{poly:'4,4 48,4 48,46 4,46',img:'p_scarf',pos:'50% 40%',from:'l'},
  {sfx:'펄럭',x:6,y:34,r:-8,c:'#ff7a7a',snd:'wind'},
  {poly:'50.5,4 96,4 96,46 50.5,46',img:'p_wave',pos:'50% 35%',from:'r'},
  {bub:'편지… 꼭 보내야 해!',x:53,y:6,w:40,tail:'b'},
  {poly:'4,48.5 96,48.5 96,96 4,96',img:'cut5',pos:'50% 58%',from:'b'},
  {bub:'응. 금방 돌아올게.',x:8,y:86,w:42,tail:'t'}],
 [{poly:'0,0 100,0 100,100 0,100',img:'cut6',pos:'50% 50%',from:'f',full:1},
  {nar:'두 사람은 언덕 위에서 탑을 올려다보았다.\n이제, 모험이 시작된다.',x:6,y:80,w:88}]
];
let comicPages=[],pgI=0,itI=0,cutCb=null;
const SND={splash:()=>tone(700,.25,'sine',.08,.3),thunder:()=>{tone(60,.9,'sawtooth',.09,.5);tone(120,.5,'square',.05,.4,.05);buzz([80,40,120])},pop:()=>tone(900,.08,'square',.05,.5),wind:()=>tone(300,.35,'triangle',.04,1.8)};
function playCut(pages,cb){comicPages=pages;cutCb=cb;pgI=0;view('vCut');buildPage()}
function buildPage(){const host=$('page');host.innerHTML='';host.classList.remove('turn');void host.offsetWidth;host.classList.add('turn');
  comicPages[pgI].forEach(it=>{let el=document.createElement('div');
    if(it.poly){const pts=it.poly.split(' ').map(p=>p.split(',').map(Number)),xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),x0=Math.min(...xs),y0=Math.min(...ys),w=Math.max(...xs)-x0,h=Math.max(...ys)-y0;
      el.className='pn hid from-'+it.from+(it.full?' full':'');Object.assign(el.style,{left:x0+'%',top:y0+'%',width:w+'%',height:h+'%'});
      const cp='polygon('+pts.map(([px,py])=>((px-x0)/w*100).toFixed(2)+'% '+((py-y0)/h*100).toFixed(2)+'%').join(',')+')';el.style.clipPath=cp;
      const inn=document.createElement('div');inn.className='in';inn.style.clipPath=cp;const im=new Image();im.src=ASSET+it.img+'.webp';im.alt='';im.style.objectPosition=it.pos;inn.appendChild(im);el.appendChild(inn)}
    else if(it.nar){el.className='nar hid';el.textContent=it.nar}
    else if(it.bub){el.className='bub hid tail-'+(it.tail||'b');el.textContent=it.bub}
    else if(it.sfx){el.className='sfx hid'+(it.hard?' hard':'');el.textContent=it.sfx;el.style.setProperty('--c',it.c);el.style.setProperty('--r',(it.r||0)+'deg');el.style.setProperty('--s',it.size||1)}
    if(!it.poly){el.style.left=it.x+'%';el.style.top=it.y+'%';if(it.w)el.style.maxWidth=it.w+'%'}
    el._it=it;host.appendChild(el)});
  itI=0;reveal()}
function reveal(){const els=[...$('page').children];if(itI>=els.length){pgI++;if(pgI>=comicPages.length){const c=cutCb;cutCb=null;c&&c()}else{SFX.sel();buildPage()}return}
  do{const e=els[itI++];e.classList.remove('hid');e.classList.add('show');const it=e._it;if(it.snd)SND[it.snd]();else if(it.p)tone(520,.05,'triangle',.03);else if(it.bub||it.nar)SFX.sel();
    if(it.flash){const f=$('flash');f.classList.remove('go');void f.offsetWidth;f.classList.add('go');$('page').classList.add('quake');setTimeout(()=>$('page').classList.remove('quake'),500)}}
  while(itI<els.length&&els[itI]._it.with)}
$('vCut').addEventListener('click',e=>{if(e.target.id==='cutSkip')return;reveal()});
$('cutSkip').addEventListener('click',e=>{e.stopPropagation();const c=cutCb;cutCb=null;c&&c()});
const cutNext=()=>reveal();
function chapterTitle(cb){const c=chOf();view('vTitle');art($('titleArt'),c.title,c.no+' 일러스트');$('titleNo').textContent=c.no;$('titleName').textContent=c.n;SFX.win();setTimeout(()=>{$('vTitle').onclick=null;cb()},2600);$('vTitle').onclick=()=>{$('vTitle').onclick=null;cb()}}

// ---------- cards
const CARDS={
 slash:{n:'베기',c:1,t:'atk',r:0,d:u=>`피해 ${6+u*3}`,f:(u,T)=>hit(T,6+u*3)},
 guard:{n:'막기',c:1,t:'skl',r:0,d:u=>`방어 ${5+u*3}`,f:u=>gain(5+u*3)},
 issen:{n:'운명의 일섬',c:1,t:'atk',r:0,d:u=>`피해 = 주사위 눈 × ${3+u}`,f:(u,T)=>issen(T,u)},
 coin:{n:'행운의 동전',c:0,t:'skl',r:1,d:u=>'다음 주사위를 두 번 던져 높은 눈을 쓴다'+(u?', 카드 1장 뽑기':''),f:u=>{B.adv=1;dieUI();if(u)draw(1)}},
 fate:{n:'운명 비틀기',c:1,t:'skl',r:2,d:u=>`다음 주사위 눈 +${1+u}, 카드 1장 뽑기`,f:u=>{B.dieMod=(B.dieMod||0)+1+u;dieUI();draw(1)}},
 bash:{n:'강타',c:2,t:'atk',r:1,d:u=>`피해 ${12+u*3}, 취약 ${2+u}`,f:(u,T)=>{hit(T,12+u*3);addSt(T,'vuln',2+u)}},
 twin:{n:'연속 베기',c:1,t:'atk',r:1,d:u=>`피해 ${4+u*2} ×2`,f:(u,T)=>{hit(T,4+u*2);hit(T,4+u*2)}},
 whirl:{n:'회전 베기',c:1,t:'atk',r:1,all:1,d:u=>`모든 적에게 피해 ${5+u*3}`,f:u=>alive().forEach(e=>hit(e,5+u*3))},
 shove:{n:'방패 밀치기',c:1,t:'atk',r:1,d:u=>`현재 방어만큼 피해${u?' +5':''}`,f:(u,T)=>hit(T,B.p.block+u*5)},
 wall:{n:'철벽',c:2,t:'skl',r:1,d:u=>`방어 ${12+u*4}`,f:u=>gain(12+u*4)},
 counter:{n:'반격 자세',c:1,t:'skl',r:1,d:u=>`방어 ${4+u*2}, 이번 턴 가시 ${3+u*2}`,f:u=>{gain(4+u*2);B.p.st.thornT=(B.p.st.thornT||0)+3+u*2}},
 breath:{n:'숨 고르기',c:0,t:'skl',r:1,d:u=>`카드 ${2+u}장 뽑기`,f:u=>draw(2+u)},
 roar:{n:'기합',c:1,t:'pow',r:2,ex:1,d:u=>`힘 +${2+u} (전투 동안)`,f:u=>{addSt(B.p,'str',2+u);SFX.buff()}},
 wind:{n:'바람 베기',c:0,t:'atk',r:1,d:u=>`피해 ${3+u*2}, 카드 1장 뽑기`,f:(u,T)=>{hit(T,3+u*2);draw(1)}},
 cheer:{n:'모찌의 응원',c:1,t:'skl',r:1,d:u=>`방어 ${4+u*2}, 카드 1장, 다음 턴 에너지 +1`,f:u=>{gain(4+u*2);draw(1);B.p.st.enNext=(B.p.st.enNext||0)+1}},
 jinx:{n:'불운의 주문',c:1,t:'skl',r:1,all:1,d:u=>`모든 적 불운 ${2+u}, 카드 1장 뽑기`,f:u=>{alive().forEach(e=>addSt(e,'jinx',2+u));draw(1);SFX.buff&&SFX.buff()}},
 expose:{n:'약점 간파',c:1,t:'skl',r:1,d:u=>`취약 ${2+u}, 약화 ${1+u}`,f:(u,T)=>{addSt(T,'vuln',2+u);addSt(T,'weak',1+u)}},
 flame:{n:'불꽃 베기',c:2,t:'atk',r:2,d:u=>`피해 ${10+u*3}, 화상 ${3+u*2}`,f:(u,T)=>{hit(T,10+u*3);addSt(T,'poison',3+u*2)}},
 resolve:{n:'결의',c:1,t:'pow',r:2,ex:1,d:u=>`매 턴 시작 방어 ${3+u*2}`,f:u=>{addSt(B.p,'plate',3+u*2);SFX.buff()}},
 lunch:{n:'리나의 도시락',c:0,t:'skl',r:2,ex:1,d:u=>`HP ${6+u*4} 회복. 소멸`,f:u=>heal(6+u*4)},
 gale:{n:'질풍',c:1,t:'atk',r:2,d:u=>`피해 ${3+u} ×3`,f:(u,T)=>{for(let i=0;i<3;i++)hit(T,3+u)}},
 cleave:{n:'대지 가르기',c:3,t:'atk',r:2,quake:1,d:u=>`피해 ${26+u*8}`,f:(u,T)=>hit(T,26+u*8)},
 tempest:{n:'천풍난무',c:3,t:'atk',r:3,ult:1,all:1,img:'u_tempest',sfx:'천풍난무!!',d:u=>`필살기. 모든 적에게 피해 ${12+u*4} ×2`,f:u=>{for(let k=0;k<2;k++)alive().forEach(e=>hit(e,12+u*4))}},
 fang:{n:'용아일섬',c:3,t:'atk',r:3,ult:1,img:'u_fang',sfx:'용아일섬!!',d:u=>`필살기. 적 하나에게 피해 ${40+u*12}`,f:(u,T)=>hit(T,40+u*12)},
 shammer:{n:'세라의 망치',c:1,t:'atk',r:4,ally:'sera',d:u=>`피해 ${9+u*3}`,f:(u,T)=>hit(T,9+u*3)},
 splate:{n:'쇠 덧대기',c:1,t:'skl',r:4,ally:'sera',d:u=>`방어 ${8+u*3}`,f:u=>gain(8+u*3)},
 sspark:{n:'불티 튀기기',c:1,t:'atk',r:4,ally:'sera',all:1,d:u=>`모든 적에게 피해 ${4+u*2}, 화상 2`,f:u=>alive().forEach(e=>{hit(e,4+u*2);addSt(e,'poison',2)})},
 stemper:{n:'담금질',c:1,t:'pow',r:4,ally:'sera',ex:1,d:u=>`힘 +${1+u}, 방어 6. 소멸`,f:u=>{addSt(B.p,'str',1+u);gain(6);SFX.buff()}},
 forgeburst:{n:'불꽃 단조',c:3,t:'atk',r:4,ult:1,ally:'sera',img:'u_forge',sfx:'불꽃 단조!!',d:u=>`합동 필살기. 적 하나에게 피해 ${20+u*5} ×2, 화상 5`,f:(u,T)=>{hit(T,20+u*5);hit(T,20+u*5);addSt(T,'poison',5)}},
 poisonblade:{n:'독칼 찌르기',c:1,t:'atk',r:1,d:u=>`피해 4, 화상 ${4+u*2}`,f:(u,T)=>{hit(T,4);addSt(T,'poison',4+u*2)}}
};
const POOL_ALL=Object.keys(CARDS).filter(k=>CARDS[k].r>0&&CARDS[k].r<3);const LOCKED=['jinx','gale','flame','resolve','cleave'];
const poolNow=()=>{const u=(load('aeth_tower')||{}).unl||{};return POOL_ALL.filter(k=>!LOCKED.includes(k)||u[k])};
const RARE=['','일반','희귀'];
// 동료: 출정 때 고르면 카드 4장이 덱에 섞이고, 필살 게이지가 차면 합동 필살기를 쓴다. 손님(guest)은 합류 전 1장 중간 보스와 보스(슬라임 킹)에서 함께 싸운다
const ALLY={sera:{n:'세라',cards:['shammer','splate','sspark','stemper'],guest:['shammer','splate'],ult:'forgeburst',idle:'sb_idle',atk:'sb_atk'}};
const MAXCOPY=3;
const relIco=r=>'<img class="rico" src="'+ASSET+'r_'+r+'.png" alt="" onerror="this.remove()">';
function relicFx(r,txt){const k=$('sKai');if(!k||!B)return;const kr=rectIn(k);const cx=kr.x+kr.w*.47,top=kr.y+kr.h*.36,bot=kr.y+kr.h*.97,bh=bot-top;lightAt(cx,bot,/방어/.test(txt||'')?'#8ad0ff':'#ffd45e',.8,900);addFx('relaura','left:'+cx+'px;top:'+bot+'px;width:'+(kr.w*1.1)+'px',null,1100);if(/방어/.test(txt||''))addFx('relshield','left:'+cx+'px;top:'+(top+bh*.52)+'px;width:'+(kr.w*.95)+'px;height:'+(bh*1.08)+'px',null,1100);addFx('relfx','left:'+cx+'px;top:'+(top+bh*.18)+'px',relIco(r)+'<span>'+esc(RELICS[r].n)+(txt?' · '+esc(txt):'')+'</span>',1500);fx(k,'p-buff',700);SFX.coin&&SFX.coin()}
const RELICS={
 charm:{n:'낡은 부적',d:'전투 시작 시 방어 6'},feather:{n:'모찌의 깃털',d:'첫 턴 카드 1장 추가'},scarf:{n:'붉은 스카프',d:'HP 절반 이하일 때 힘 +2'},
 shell:{n:'리나의 조개',d:'전투 승리 후 HP 4 회복'},whet:{n:'숫돌',d:'매 전투 첫 공격 피해 +5'},firefly:{n:'반딧불 병',d:'주사위가 1이 나오면 한 번 다시 굴린다'},
 boot:{n:'철 장화',d:'강적 처치 시 최대 HP +5'},hook:{n:'낚싯바늘 목걸이',d:'적 처치 시 골드 +8'}
};

// ---------- enemies
const FIMG={rat:'e_rat',slime:'e_slime',shroom:'e_shroom',goblin:'e_goblin',bee:'e_bee',golem:'e_golem',queen:'e_queen',slimeb:'e_slimeb',hedge:'b_hedge',king:'b_king',bat:'e_bat',mole:'e_mole',pebble:'e_pebble',spider:'e_spider',kobold:'e_kobold',amgolem:'e_amgolem',scorp:'e_scorp',foreman:'b_foreman',giant:'b_giant',wisp:'e_wisp',toad:'e_toad',swolf:'e_swolf',vine:'e_vine',owl:'e_owl',alpha:'e_alpha',moth:'e_moth',treant:'b_treant',witch:'b_witch',storm:'e_storm',harpy:'e_harpy',armor:'e_armor',lamp:'e_lamp',imp:'e_imp',gargoyle:'e_gargoyle',griffin:'e_griffin',argo:'b_argo',noct:'b_noct'};
const FSZ={rat:13,slime:14.5,slimeb:12.5,bee:16,shroom:17,goblin:18,golem:25.5,queen:23,hedge:33,king:33,bat:13,mole:17,pebble:15,spider:14,kobold:18,amgolem:26.5,scorp:23,foreman:34,giant:35.5,wisp:13,toad:16,swolf:18,vine:17,owl:15,alpha:26,moth:24,treant:36,witch:36,storm:15,harpy:18,armor:20,lamp:14,imp:13,gargoyle:26,griffin:27,argo:35,noct:35};
const FOES={
 rat:{n:'들쥐',hp:[11,14],spr:'rat',ai:[{t:'atk',n:6},{t:'atk',n:4,weak:1}]},
 slime:{n:'초원 슬라임',hp:[14,17],spr:'slime',ai:[{t:'atk',n:5},{t:'def',n:6},{t:'atk',n:7}]},
 shroom:{n:'가시 버섯',hp:[17,20],spr:'mushroom',thorns:2,ai:[{t:'atk',n:7},{t:'atk',n:5,poison:2}]},
 goblin:{n:'꼬마 고블린',hp:[19,23],spr:'goblin',ai:[{t:'atk',n:9},{t:'buff',str:2},{t:'atk',n:6}]},
 bee:{n:'독침 벌',hp:[9,11],spr:'bee',ai:[{t:'atk',n:3,poison:1},{t:'atk',n:5}]},
 golem:{n:'숲의 골렘',hp:[52,56],spr:'golem',elite:1,ai:[{t:'def',n:12},{t:'atk',n:14},{t:'atk',n:6,times:2}]},
 queen:{n:'벌 여왕',hp:[44,48],spr:'queen',elite:1,ai:[{t:'atk',n:6,poison:3},{t:'summon',what:'bee'},{t:'atk',n:12}]},
 hedge:{n:'가시돌이 대장',hp:[68,68],spr:'hedgehog',boss:1,thorns:3,cut:'boss_hedge.webp',line:'"내 가시를 맨손으로 만질 셈이냐!"',ai:[{t:'atk',n:11},{t:'def',n:14,thorns:2},{t:'atk',n:16}]},
 king:{n:'슬라임 킹',hp:[105,105],spr:'king',boss:1,cut:'boss_king.webp',line:'"짐의 왕국에 무단으로 들어오다니! 녹여 주마!"',ai:[{t:'atk',n:13},{t:'atk',n:8,weak:2},{t:'def',n:12},{t:'buff',str:3},{t:'atk',n:6,times:3}]},
 slimeb:{n:'푸른 슬라임',hp:[12,14],spr:'slimeb',ai:[{t:'atk',n:5},{t:'atk',n:3,weak:1}]},
 // 2장 바위 광산
 bat:{n:'동굴 박쥐',hp:[12,15],ai:[{t:'atk',n:4,times:2},{t:'atk',n:6,weak:1}]},
 mole:{n:'두더지 광부',hp:[20,24],ai:[{t:'def',n:8},{t:'atk',n:9},{t:'atk',n:7}]},
 pebble:{n:'돌멩이 정령',hp:[22,26],thorns:2,ai:[{t:'atk',n:8},{t:'def',n:10},{t:'atk',n:10}]},
 spider:{n:'결정 거미',hp:[15,18],ai:[{t:'atk',n:5,poison:2},{t:'atk',n:6,weak:1},{t:'atk',n:8}]},
 kobold:{n:'곡괭이 코볼트',hp:[22,26],ai:[{t:'atk',n:10},{t:'buff',str:2},{t:'atk',n:7,times:2}]},
 amgolem:{n:'자수정 골렘',hp:[64,70],elite:1,thorns:2,ai:[{t:'def',n:14},{t:'atk',n:17},{t:'atk',n:7,times:2}]},
 scorp:{n:'결정 전갈',hp:[52,58],elite:1,ai:[{t:'atk',n:7,poison:3},{t:'atk',n:6,times:2,weak:1},{t:'atk',n:15}]},
 foreman:{n:'두더지 반장 모그',hp:[92,92],boss:1,cut:'boss_foreman.webp',line:'"내 광산에서 나가! 이 빛은 전부 내 거다!"',ai:[{t:'atk',n:12},{t:'def',n:18},{t:'atk',n:6,times:3},{t:'buff',str:2}]},
 giant:{n:'자수정 거인',hp:[150,150],boss:1,cut:'boss_giant.webp',line:'"…쿠우웅… 불을… 돌려받는다…"',ai:[{t:'atk',n:15},{t:'def',n:16},{t:'atk',n:9,weak:2},{t:'buff',str:3},{t:'atk',n:7,times:3}]},
 // 3장 보랏빛 숲
 wisp:{n:'보랏빛 도깨비불',hp:[13,16],ai:[{t:'atk',n:5,weak:1},{t:'atk',n:4,times:2}]},
 toad:{n:'독두꺼비',hp:[22,26],ai:[{t:'atk',n:6,poison:3},{t:'def',n:9},{t:'atk',n:9}]},
 swolf:{n:'그림자 늑대',hp:[21,25],ai:[{t:'atk',n:6,times:2},{t:'buff',str:2},{t:'atk',n:11}]},
 vine:{n:'덩굴 뱀',hp:[24,28],thorns:2,ai:[{t:'atk',n:8,weak:1},{t:'def',n:10},{t:'atk',n:10}]},
 owl:{n:'밤부엉이',hp:[16,19],ai:[{t:'atk',n:7},{t:'atk',n:5,weak:2},{t:'atk',n:4,times:2}]},
 alpha:{n:'달그림자 늑대왕',hp:[74,80],elite:1,ai:[{t:'buff',str:3},{t:'atk',n:9,times:2},{t:'summon',what:'swolf'},{t:'atk',n:18}]},
 moth:{n:'독가루 나방 여왕',hp:[60,66],elite:1,ai:[{t:'atk',n:6,poison:4},{t:'atk',n:8,weak:2},{t:'summon',what:'wisp'},{t:'atk',n:14}]},
 treant:{n:'고목 정령 옹이',hp:[118,118],boss:1,thorns:3,cut:'boss_treant.webp',line:'"…숲을… 어지럽히는 자… 뿌리로… 묶어 주마…"',ai:[{t:'def',n:20},{t:'atk',n:14},{t:'summon',what:'vine'},{t:'atk',n:8,times:2,weak:1},{t:'buff',str:3}]},
 witch:{n:'밤노래 마녀 벨라',hp:[185,185],boss:1,cut:'boss_witch.webp',line:'"쉬잇… 노래를 들으렴. 이제 아무도 바다에서 길을 잃지 않아."',ai:[{t:'atk',n:16},{t:'summon',what:'wisp'},{t:'atk',n:9,weak:2,poison:3},{t:'def',n:18},{t:'atk',n:7,times:3}]},
 // 최종장 하늘 성
 storm:{n:'먹구름 정령',hp:[18,22],ai:[{t:'atk',n:6,times:2},{t:'atk',n:9,weak:1}]},
 harpy:{n:'하피',hp:[24,28],ai:[{t:'atk',n:7,times:2},{t:'buff',str:2},{t:'atk',n:12}]},
 armor:{n:'날개 갑옷 병사',hp:[30,34],ai:[{t:'def',n:14},{t:'atk',n:13},{t:'atk',n:9,weak:1}]},
 lamp:{n:'보랏불 등롱',hp:[17,20],ai:[{t:'atk',n:5,poison:3},{t:'atk',n:8},{t:'buff',str:2}]},
 imp:{n:'그림자 임프',hp:[16,19],ai:[{t:'atk',n:6,weak:1},{t:'atk',n:5,times:2}]},
 gargoyle:{n:'석상 가고일',hp:[86,92],elite:1,thorns:3,ai:[{t:'def',n:18},{t:'atk',n:20},{t:'atk',n:9,times:2}]},
 griffin:{n:'번개 그리폰',hp:[78,84],elite:1,ai:[{t:'atk',n:8,times:3},{t:'buff',str:3},{t:'atk',n:12,weak:2},{t:'atk',n:22}]},
 argo:{n:'석상 기사단장 아르고',hp:[150,150],boss:1,cut:'boss_argo.webp',line:'"성문을 넘는 자, 누구든 베어라… 노래가… 그렇게 명한다…"',ai:[{t:'def',n:24},{t:'atk',n:20},{t:'atk',n:10,times:2,weak:1},{t:'buff',str:3},{t:'atk',n:26}]},
 noct:{n:'타락한 수호자 녹턴',hp:[240,240],boss:1,cut:'boss_noct.webp',line:'"불은 우리를 태워 없앨 뿐이야. 이제 영원한 밤이 모두를 지킨다."',ai:[{t:'atk',n:18},{t:'atk',n:10,weak:2,poison:3},{t:'def',n:22},{t:'summon',what:'imp'},{t:'atk',n:8,times:3},{t:'buff',str:3}]}
};
const sprOf=k=>k==='king'?KING:EN[k];
const ENC={easy:[['rat'],['slime'],['bee','bee'],['rat','slime']],mid:[['rat','slime','bee'],['shroom','slime'],['goblin','rat'],['slime','slimeb','slime'],['bee','bee','shroom']],hard:[['goblin','shroom','bee'],['goblin','goblin'],['shroom','shroom','slimeb'],['rat','goblin','bee','bee']],elite:[['golem'],['queen'],['golem','bee']]};
const ENC3={easy:[['wisp'],['owl'],['wisp','wisp'],['toad']],mid:[['swolf','wisp'],['toad','owl'],['vine','wisp'],['swolf','swolf'],['owl','owl','wisp']],hard:[['swolf','vine','wisp'],['toad','toad','owl'],['vine','swolf'],['swolf','swolf','owl']],elite:[['alpha'],['moth'],['moth','owl']]};
const ENC4={easy:[['storm'],['imp','imp'],['lamp'],['harpy']],mid:[['armor','imp'],['harpy','storm'],['lamp','lamp','imp'],['storm','storm','imp'],['armor','lamp']],hard:[['armor','armor'],['harpy','harpy','lamp'],['armor','storm','imp'],['griffin']],elite:[['gargoyle'],['griffin'],['gargoyle','imp']]};
const ENC2={easy:[['bat'],['mole'],['bat','bat'],['spider']],mid:[['mole','bat'],['pebble','spider'],['kobold','bat'],['spider','spider','bat'],['pebble','mole']],hard:[['kobold','kobold'],['pebble','pebble','spider'],['kobold','spider','bat'],['mole','kobold','bat','bat']],elite:[['amgolem'],['scorp'],['amgolem','bat']]};
// 장마다 몹 구성, 중간 보스, 층의 주인, 표지, 전투 배경 레이어
const CH={1:{no:'제1장',n:'초원의 층',title:'title1.webp',enc:ENC,mid:'hedge',boss:'king',bg:'field'},2:{no:'제2장',n:'바위 광산',title:'title2.webp',enc:ENC2,mid:'foreman',boss:'giant',bg:'mine'},
 3:{no:'제3장',n:'보랏빛 숲',title:'title3.webp',enc:ENC3,mid:'treant',boss:'witch',bg:'forest'},
 4:{no:'최종장',n:'하늘 성',title:'title4.webp',enc:ENC4,mid:'argo',boss:'noct',bg:'sky'}};
const CH_D={1:'시련의 탑 1층. 슬라임 킹이 기다려요',2:'브론의 옛 광산. 몹이 더 단단하고 출발할 때 보급 유물을 받아요',3:'서쪽 등대로 가는 숲. 출발할 때 최대 HP +8, 유물과 카드를 받아요',4:'탑 꼭대기 위의 성. 출발할 때 최대 HP +16, 유물 2개를 받아요'};
const chN=()=>(S&&S.ch)||1,chOf=()=>CH[chN()];

// ---------- run
function applyForge(){if(!S)return '';const fg=load('aeth_forge')||{},own=fg.own||{},fm=[];
  if(!S.fga&&S.forgeMsg)S.fga={sword:own.sword||0,shield:own.shield||0,acc:fg.acc?{[fg.acc]:own[fg.acc]||0}:{}};
  const A=S.fga=S.fga||{sword:0,shield:0,acc:{}};
  const ar=(own.armor||0)-(A.armor||0);if(ar>0){S.max+=ar*4;S.hp+=ar*4;A.armor=own.armor;fm.push('최대 HP +'+ar*4)}
  [['sword','slash','베기+'],['shield','guard','막기+']].forEach(([k,id,nm])=>{let n=(own[k]||0)-(A[k]||0);if(n<=0)return;let d=0;S.deck.forEach(c=>{if(n>0&&c.id===id&&!c.u){c.u=1;n--;d++}});A[k]=own[k];if(d)fm.push(nm+' '+d+'장')});
  const AR={hook:'hook',whet:'whet',boot:'boot'}[fg.acc];
  if(AR&&own[fg.acc]){const q=own[fg.acc],had=A.acc[fg.acc]||0,gv=x=>x===3?30:x===2?15:0;if(q>had){if(!S.relics.includes(AR)){S.relics.push(AR);fm.push(RELICS[AR].n)}const g=gv(q)-gv(had);if(g>0){S.gold+=g;fm.push('골드 +'+g)}A.acc[fg.acc]=q}}
  saveS();return fm.length?'🔨 브론의 장비: '+fm.join(', '):''}
function newRun(heat,ally,ch){
  heat=heat||0;S={heat,ch:ch||1,ally:ally||null,hp:64-(heat>=4?6:0),max:64-(heat>=4?6:0),gold:99,deck:[...Array(5).fill(0).map(()=>({id:'slash',u:0})),...Array(4).fill(0).map(()=>({id:'guard',u:0})),{id:'issen',u:0}],relics:['charm'],floor:0,pos:null,map:genMap(),seen:{}};
  const sea=load('aeth_sea')||{},dexN=Object.keys(sea.dex||{}).filter(k=>k!=='bottle').length;if(dexN){S.max+=dexN;S.hp+=dexN}
  {const chB=({3:8,4:16})[S.ch]||0;S.max+=chB;S.hp+=chB}
  S.forgeMsg=applyForge();
  if(S.ally)ALLY[S.ally].cards.forEach(id=>S.deck.push({id,u:0}));
  M.runs++;saveM();saveS();
}
const HEAT=['기본','위험도 1: 적 체력 +12%','위험도 2: 적 체력 +24%, 적 힘 +1','위험도 3: 강적 등장 증가','위험도 4: 시작 최대 HP -6','위험도 5: 모든 효과 최대'];
function pickAlly(cb){const own=Object.keys(M.allies||{}).filter(a=>ALLY[a]);if(!own.length){cb(null);return}
  panel('누구와 함께 갈까?','<button class="btn2" data-a=""><span>카이 혼자<small>모찌가 곁에서 응원해요</small></span></button>'+own.map(a=>'<button class="btn2" data-a="'+a+'"><span>'+ALLY[a].n+'와 함께<small>'+ALLY[a].n+' 카드 '+ALLY[a].cards.length+'장이 덱에 섞이고, 합동 필살기 '+CARDS[ALLY[a].ult].n+'를 쓸 수 있어요</small></span></button>').join('')+W_BTN,b=>{wBind(b);b.querySelectorAll('[data-a]').forEach(el=>el.onclick=()=>{closePanel();cb(el.dataset.a||null)})})}
// 출정 준비 패널(장·위험도·동료)에서 월드맵으로 나가는 버튼. 처음 들어올 때와 패배 직후에도 길이 있도록
const W_BTN='<button class="btn2 sub" data-w="1">◀ 월드로 돌아가기</button>';
function wBind(b){const w=b.querySelector('[data-w]');if(w)w.onclick=()=>{closePanel();if(cur==='vBattle')view('vMap');window.tryLeave&&window.tryLeave()}}
function pickRun(cb){pickCh(c=>pickHeat(h=>pickAlly(a=>cb(h,a,c))))}
function pickCh(cb){const pre=window.ADV_CH;window.ADV_CH=0;if(!M.clear1){cb(1);return}if(pre&&CH[pre]&&M['clear'+(pre-1)]){cb(pre);return}panel('어디로 출정할까?',[1,2,3,4].filter(c=>c===1||M['clear'+(c-1)]).map(c=>'<button class="btn2" data-c="'+c+'">'+'<span>'+CH[c].no+' '+CH[c].n+(M['clear'+c]?' ✓ 클리어':'')+'<small>'+CH_D[c]+'</small></span></button>').join('')+W_BTN,b=>{wBind(b);b.querySelectorAll('[data-c]').forEach(el=>el.onclick=()=>{closePanel();cb(+el.dataset.c)})})}
// 런 시작: 장 표지 → 지도. 2장은 첫 출정 안내와 브론의 보급 유물
function beginRun(h,a,c){newRun(h,a,c);chapterTitle(()=>{showMap();if(S.forgeMsg)setTimeout(()=>toast(S.forgeMsg),300);
  if(chN()===1){if(!M.mapTut){M.mapTut=1;saveM();talk([['mochi',1,'여기가 탑의 1층! 위로 갈수록 강한 적이 나와.'],['mochi',0,'갈림길은 직접 골라. 모닥불에선 쉬고 상점에선 카드를 사. 물음표는 무슨 일이 생길지 몰라!'],['kai',3,'15층의 주인을 쓰러뜨리면 다음 장으로 간다. 가자, 모찌!']])}return}
  if(chN()===3){const L=S.ally==='sera'?[['sera',0,'리나가 산딸기 따러 오던 숲이야. 이렇게 보랏빛이 아니었는데.'],['sera',3,'…아빠는 먼저 등대로 갔어. 고리를 확인하겠대.']]:[['mochi',3,'숲 전체가 노래하고 있어. 귀를 막아도 들려…'],['kai',0,'숲을 지나면 서쪽 등대야. 리나가 거기 있어.']];
   if(!M.forest3)L.push(['rina',3,'"오빠, 등대지기 벨라 할머니가 사흘째 등대 밑만 파고 있어. 말을 걸어도 노래만 불러."'],['narr',0,'편지 봉투 안에 리나가 말린 약초와 조개 하나가 들어 있다.']);
   M.forest3=1;saveM();talk(L,()=>relicReward(()=>cardReward(()=>{},true)));return}
  if(chN()===4){const L=[['narr',0,'탑 꼭대기에서 올려다본 하늘에, 구름을 딛고 선 성이 떠 있다. 성 가장 높은 곳에서 보랏빛 불이 타오른다.'],['bron',0,'두 번째 봉인 고리, 새벽 고리다. 거인의 심장 결정을 녹여 세라와 밤새 두드렸다.'],S.ally==='sera'?['sera',1,'이번엔 끝까지 만들었어, 아빠. 이번엔 우리 둘이서.']:['bron',3,'스무 해 전에 못 다 한 일을 이제야 끝냈군.'],['mochi',0,'…녹턴은 나쁜 애가 아니었어. 그냥, 누구도 사라지지 않길 바랐을 뿐이야.'],['kai',0,'그럼 데리고 돌아오자. 불도, 녹턴도.']];
   if(!M.sky4)L.push(['narr',0,'브론이 꾸러미 두 개를 건넸다. "탑을 오르는 동안 챙겨 둔 거다."']);
   M.sky4=1;saveM();talk(L,()=>relicReward(()=>relicReward(()=>{})));return}
  const L=S.ally==='sera'?[['sera',0,'여기가 바위 광산. 내가 자란 곳이야. 갱도는 내가 잘 알아.'],['sera',3,'…예전엔 광부들 노랫소리로 시끄러웠는데. 너무 조용해.']]:[['mochi',0,'바위 광산이야. 1장보다 적들이 훨씬 단단해!'],['kai',0,'세라가 말한 결정이 여기서 나온다고 했지.']];
  if(!M.mine2)L.push(['narr',0,'갱도 입구에 낡은 상자가 놓여 있다. 망치 문양이 찍힌 쪽지가 붙어 있다. "쓸 만한 거 챙겨 가라. — 브론"']);
  M.mine2=1;saveM();talk(L,()=>relicReward(()=>{}))})}
function pickHeat(cb){const mx=M.maxHeat||0;if(!mx){cb(0);return}panel('위험도 선택',HEAT.slice(0,mx+1).map((h,i)=>'<button class="btn2" data-h="'+i+'">'+esc(h)+'</button>').join('')+'<div class="tip2">클리어할 때마다 한 단계씩 열려요</div>'+W_BTN,b=>{wBind(b);b.querySelectorAll('[data-h]').forEach(el=>el.onclick=()=>{closePanel();cb(+el.dataset.h)})})}
function genMap(){
  const F=[];let id=0;
  for(let f=1;f<=15;f++){
    let lanes;
    if(f===8||f===15)lanes=[1];else if(f===1||f===9||f===14)lanes=[0,1,2];else{lanes=[0,1,2].filter(()=>Math.random()<.72);if(lanes.length<2)lanes=shuffle([0,1,2]).slice(0,2).sort()}
    const row=lanes.map(l=>{let t;
      if(f===1)t='fight';else if(f===8)t='mid';else if(f===15)t='boss';else if(f===9)t='chest';else if(f===14)t='rest';
      else{const r=Math.random(),eb=(S&&S.heat>=3)?.06:0;t=r<.44-eb?'fight':r<.62-eb?'event':r<.72-eb&&f>=3?'shop':r<.82-eb&&f>=4?'rest':f>=5?'elite':'fight'}
      return {id:id++,f,l,t,next:[]}});
    F.push(row);
  }
  for(let i=0;i<F.length-1;i++){const a=F[i],b=F[i+1];
    for(const n of a){n.next=b.filter(m=>Math.abs(m.l-n.l)<=1||b.length===1).map(m=>m.id);if(!n.next.length)n.next=[b.reduce((p,m)=>Math.abs(m.l-n.l)<Math.abs(p.l-n.l)?m:p).id]}
    for(const m of b){if(!a.some(n=>n.next.includes(m.id))){const n=a.reduce((p,q)=>Math.abs(q.l-m.l)<Math.abs(p.l-m.l)?q:p);n.next.push(m.id)}}}
  return F;
}
const nodeById=id=>S.map.flat().find(n=>n.id===id);
// 아이콘, 색, 이름, 길 위에서 눌렀을 때 설명
const TYPE={fight:['sword','#b8483c','전투','이기면 골드와 카드를 얻어요'],elite:['skull','#7a35a8','강적','세지만 유물을 줘요'],event:['event','#2a7f8c','사건','무슨 일이 생길지 몰라요'],shop:['bag','#3c5fb0','상점','카드와 유물을 사고 카드를 뺄 수 있어요'],rest:['fire','#2f7a48','모닥불','쉬거나 카드를 강화해요'],chest:['chest','#7a5a2a','보물','골드와 유물이 들어 있어요'],mid:['horn','#93301f','중간 보스','이기면 체력을 조금 회복하고 유물을 얻어요'],boss:['crown','#b0203e','층의 주인','쓰러뜨리면 장을 클리어해요']};
function reachable(){if(S.pos==null)return S.map[0].map(n=>n.id);return nodeById(S.pos).next}

// ---------- map view
// 지금 자리에서 앞으로 갈 수 있는 칸. 나머지는 흐리게 그려 길 고르기에 집중하게 한다
function ahead(){const out=new Set(),st=reachable().slice();while(st.length){const id=st.pop();if(out.has(id))continue;out.add(id);st.push(...nodeById(id).next)}return out}
function showMap(){view('vMap');hudMap();$('vMap').dataset.ch=chN();
  const H=92,P=70,rows=S.map.length,h=(rows-1)*H+P*2+20,host=$('mapIn');host.style.height=h+'px';
  // 칸마다 조금씩 어긋나게 놓아 손으로 그린 길처럼 보이게 한다(id로 정해지므로 다시 그려도 같다)
  const jt=(n,k)=>n.t==='boss'||n.t==='mid'?0:((n.id*(k?53:37)+n.f*(k?17:29))%11-5),X=n=>[21,50,79][n.l]+jt(n,0)*.8,Y=n=>h-P-(n.f-1)*H+jt(n,1);
  const reach=reachable(),fut=ahead(),path=S.path||[];
  let svg='<svg class="mlines" viewBox="0 0 100 '+h+'" preserveAspectRatio="none" style="height:'+h+'px">';
  S.map.flat().forEach(n=>n.next.forEach(id=>{const m=nodeById(id),k=path.indexOf(n.id),on=k>=0&&path[k+1]===m.id,nx=S.pos===n.id;
    svg+='<line x1="'+X(n)+'" y1="'+Y(n)+'" x2="'+X(m)+'" y2="'+Y(m)+'" class="'+(on?'on':nx?'nx':fut.has(n.id)?'':'far')+'"/>'}));
  svg+='</svg>';
  host.innerHTML=svg+S.map.flat().map(n=>{const [g,c,nl]=TYPE[n.t],can=reach.includes(n.id),done=path.includes(n.id),here=S.pos===n.id,big=n.t==='boss'||n.t==='mid';
    return '<button type="button" class="node'+(can?' can':'')+(done?' done':'')+(here?' here':'')+(big?' big':'')+(!can&&!done&&!fut.has(n.id)?' far':'')+'" data-id="'+n.id+'" style="left:'+X(n)+'%;top:'+Y(n)+'px;--c:'+c+'"'+(can?'':' tabindex="-1"')+' aria-label="'+n.f+'층 '+nl+(can?'':done?', 지나온 곳':', 아직 갈 수 없음')+'"><span class="ni">'+ICO(g)+'</span>'+(can||(big&&!done)?'<span class="nl">'+(n.t==='mid'?FOES[chOf().mid].n:n.t==='boss'?FOES[chOf().boss].n:nl)+'</span>':'')+'</button>'}).join('')+
   S.map.map((r,i)=>'<span class="fnum" style="top:'+(h-P-i*H)+'px">'+(i+1)+'</span>').join('')+
   (S.pos==null?'':(n=>'<img class="meat" src="'+ASSET+'kai_idle.png'+AV+'" alt="" style="left:'+X(n)+'%;top:'+Y(n)+'px">')(nodeById(S.pos)));
  const sc=$('mapSc'),ty=S.pos==null?h:Y(nodeById(S.pos));sc.scrollTop=Math.max(0,ty-sc.clientHeight*.66);
}
function hpCls(el,hp,mx){el.classList.toggle('mid',hp>mx*.25&&hp<=mx*.5);el.classList.toggle('lo',hp<=mx*.25)}
function hudMap(){const f=S.pos==null?0:nodeById(S.pos).f;$('mHp').textContent=S.hp+'/'+S.max;$('mHpB').querySelector('i').style.width=S.hp/S.max*100+'%';hpCls($('mHpB'),S.hp,S.max);$('mGold').textContent=S.gold;$('mDeckN').textContent=S.deck.length;
  $('mFloor').innerHTML=chOf().n+' <b>'+f+'/15층</b>';$('mProg').innerHTML='<i class="f" style="width:'+f/15*100+'%"></i>'+(f<8?'<i class="ico ico-horn" style="left:53.3%"></i>':'')+'<i class="ico ico-crown" style="left:100%"></i>';
  $('mRelics').innerHTML=S.relics.slice(-2).map(relIco).join('')+'유물 '+S.relics.length;$('mRelics').setAttribute('aria-label','유물 '+S.relics.length+'개 보기')}
$('mRelics').onclick=()=>showRelics();$('mSet').onclick=$('bSet').onclick=()=>window.openOpt&&window.openOpt();
function showRelics(){panel('가진 유물 '+S.relics.length+'개','<div class="rlist">'+S.relics.map(r=>'<p>'+relIco(r)+'<span><b>'+esc(RELICS[r].n)+'</b>'+esc(RELICS[r].d)+'</span></p>').join('')+'</div><button class="btn2 sub" id="pClose">닫기</button>',b=>b.querySelector('#pClose').onclick=()=>closePanel())}
$('mapIn').addEventListener('click',e=>{const b=e.target.closest('.node');if(!b)return;const n=nodeById(+b.dataset.id);if(!b.classList.contains('can')){const T=TYPE[n.t];if(!b.classList.contains('done')){SFX.sel();toast(T[2]+' · '+T[3])}return}SFX.sel();enter(n)});
$('mDeck').addEventListener('click',()=>showDeck());
function enter(n){S.pos=n.id;S.path=(S.path||[]).concat(n.id);saveS();
  const C=chOf(),E=C.enc;
  if(n.t==='fight')startBattle(pick(n.f<=3?E.easy:n.f<=8?E.mid:E.hard));
  else if(n.t==='elite')startBattle(pick(E.elite),'elite');
  else if(n.t==='mid')bossIntro(C.mid,()=>startBattle([C.mid],'mid'));
  else if(n.t==='boss')bossIntro(C.boss,()=>startBattle([C.boss],'boss'));
  else if(n.t==='rest')rest();else if(n.t==='shop')shop();else if(n.t==='chest')chest();else event();
}

// ---------- panels
function panel(title,html,bind){$('pTitle').textContent=title;$('pBody').innerHTML=html;$('panel').classList.remove('hide');bind&&bind($('pBody'))}
const closePanel=()=>$('panel').classList.add('hide');
// 카드 왼쪽 배지: 피해(칼)·방어(방패)·주사위. 설명 글에서 숫자를 읽으므로 카드를 추가해도 따로 적을 필요가 없다
function cardNum(c){const t=CARDS[c.id].d(c.u);let m;if(c.id==='issen')return ['dice','×'+(3+c.u)];if(c.id==='shove')return ['sword',B&&B.p?String(B.p.block+c.u*5):'?'];
  if(m=t.match(/피해 (\d+)(?: ×(\d))?/))return ['sword',m[1]+(m[2]?'×'+m[2]:'')];if(m=t.match(/방어 (\d+)/))return ['shield',m[1]];if(m=t.match(/HP (\d+)/))return ['heart',m[1]];if(m=t.match(/^힘 \+(\d+)/))return ['str',m[1]];if(m=t.match(/^취약 (\d+)/))return ['vuln',m[1]];if(m=t.match(/불운 (\d+)/))return ['jinx',m[1]];if(m=t.match(/눈 \+(\d+)/))return ['dice','+'+m[1]];if(m=t.match(/^카드 (\d+)장/))return ['deck','+'+m[1]];return ['dice','2']}
function cardHTML(c,i,extra='',cls=''){const d=CARDS[c.id],nv=cardNum(c),tx=d.d(c.u);return '<button type="button" class="card t-'+(d.ult?'ult':d.t)+(c.u?' up':'')+(d.ally?' ally':'')+cls+'" data-i="'+i+'"'+extra+'><span class="art"><img src="'+ASSET+'c_'+c.id+'.png'+AV+'" alt="" onerror="this.remove()"></span><span class="cost">'+d.c+'</span><i class="val">'+ICO(nv[0])+nv[1]+'</i><b>'+esc(d.n)+(c.u?'+':'')+'</b><small'+(tx.length>17?' class="long"':'')+'>'+esc(tx)+'</small><i class="ty">'+(d.ally?ALLY[d.ally].n+' · ':'')+(d.ult?'필살기':({atk:'공격',skl:'기술',pow:'파워'})[d.t])+'</i></button>'}
function showLog(){if(!B)return;const L=B.log||[];panel('전투 기록','<div class="blogw" id="blogW">'+(L.length?L.map(([t,c])=>'<p class="lk-'+c+'">'+esc(t)+'</p>').join(''):'<p class="lk-mute">아직 기록이 없어요</p>')+'</div><p class="bloghint">🎲 주사위 1이면 피해가 절반, 방어는 매 턴 사라져요</p><button class="btn2 sub" id="pClose">닫기</button>',b=>{b.querySelector('#pClose').onclick=()=>closePanel();const w=b.querySelector('#blogW');w.scrollTop=w.scrollHeight})}
$('bTick').onclick=()=>{SFX.sel&&SFX.sel();showLog()};
$('pDraw').onclick=$('pDisc').onclick=()=>{if(S&&cur==='vBattle')showDeck()};$('dRel').onclick=()=>{if(S)showRelics()};
$('ultB').onclick=()=>{SFX.sel&&SFX.sel();useUlt()};
$('mWorld').onclick=()=>{window.tryLeave&&window.tryLeave()};
function tick(){const e=$('bTick');if(!e)return;const L=(B&&B.log)||[];const l=L.filter(x=>x[1]!=='turn'||/★/.test(x[0])).slice(-1)[0];e.innerHTML='<span class="tn">'+((B&&B.turn)||1)+'턴</span>'+(l?'<p class="lk-'+l[1]+'">'+esc(l[0])+'</p>':'<p class="lk-mute">카드를 골라요. 여기를 누르면 전투 기록</p>')}
function showDeck(){const prev=$('panel').classList.contains('hide');const g=L=>'<div class="cgrid">'+L.map((c,i)=>cardHTML(c,i)).join('')+'</div>',so=L=>[...L].sort((x,y)=>x.id<y.id?-1:x.id>y.id?1:0);
  const body=B&&cur==='vBattle'?'<p class="dkh">뽑을 카드 '+B.draw.length+'장 · 무작위로 나와요</p>'+g(so(B.draw))+(B.disc.length?'<p class="dkh">버린 카드 '+B.disc.length+'장 · 다 뽑으면 이 카드들이 돌아와요</p>'+g(so(B.disc)):''):g(S.deck);
  panel('덱 '+S.deck.length+'장',body+'<button class="btn2 sub" id="pClose">닫기</button>',b=>b.querySelector('#pClose').onclick=()=>closePanel())}
function rewardCards(n=3,rare=false){const owned=k=>S.deck.filter(c=>c.id===k).length;let pool=poolNow().filter(k=>owned(k)<MAXCOPY);const out=[];
  while(out.length<n&&pool.length){const w=pool.map(k=>CARDS[k].r===2?(rare?3:1):4);let s=w.reduce((a,b)=>a+b,0)*Math.random(),k=pool[0];for(let i=0;i<pool.length;i++){s-=w[i];if(s<=0){k=pool[i];break}}out.push(k);pool=pool.filter(x=>x!==k)}return out}
function cardReward(cb,rare,got){const opts=rewardCards(3,rare);panel('카드 1장 고르기',(got?'<div class="evfx"><span class="pos">'+got+'</span></div>':'')+'<div class="cgrid list">'+opts.map((k,i)=>'<div class="cw">'+cardHTML({id:k,u:0},i)+(n=>'<span class="own">'+(n?'가진 것 '+n+'/'+MAXCOPY+'장':'새 카드')+'</span>')(S.deck.filter(c=>c.id===k).length)+'</div>').join('')+'</div><div class="tip2">누르면 바로 덱에 들어가요. 지금 덱은 '+S.deck.length+'장</div><button class="btn2 sub" id="pSkip">건너뛰기</button>',b=>{
  b.querySelectorAll('.card').forEach(el=>el.onclick=()=>{S.deck.push({id:opts[+el.dataset.i],u:0});saveS();SFX.buff();toast(CARDS[opts[+el.dataset.i]].n+' 획득');closePanel();cb()});b.querySelector('#pSkip').onclick=()=>{closePanel();cb()}})}
function ultReward(cb){const ids=[];if(!ids.length){cardReward(cb,true);return}panel('필살기를 하나 익혀요','<p class="ptext">에너지 3을 모두 쓰는 대신 강력한 일격을 날려요.</p><div class="cgrid list">'+ids.map((k,i)=>cardHTML({id:k,u:0},i)).join('')+'</div>',b=>b.querySelectorAll('.card').forEach(e=>e.onclick=()=>{S.deck.push({id:ids[+e.dataset.i],u:0});saveS();SFX.win();closePanel();toast(CARDS[ids[+e.dataset.i]].n+' 습득!');cb()}))}
function relicReward(cb){const left=Object.keys(RELICS).filter(r=>!S.relics.includes(r));if(!left.length){cb();return}const r=pick(left);S.relics.push(r);saveS();SFX.win();
  panel('유물 획득!','<div class="relbig">'+relIco(r)+'<b>'+esc(RELICS[r].n)+'</b><br>'+esc(RELICS[r].d)+'</div><div class="tip2">유물은 종류마다 하나씩만 가질 수 있어요</div><button class="btn2 pri" id="pOk">좋아</button>',b=>b.querySelector('#pOk').onclick=()=>{closePanel();cb()})}
function rest(){panel('모닥불','<div class="restpic"><img src="'+ASSET+'kai_rest.png" alt="" onerror="this.remove()"><img src="'+ASSET+'mochi_sleep.png" alt="" onerror="this.remove()"></div><p class="ptext">따뜻한 불빛 아래, 모찌가 꾸벅꾸벅 존다.</p><button class="btn2" id="rHeal">'+ICO('heart')+'<span>쉬기<small>HP '+S.hp+' → '+Math.min(S.max,S.hp+Math.round(S.max*.3))+(S.hp>=S.max?' (이미 가득 찼어요)':'')+'</small></span></button><button class="btn2" id="rUp">'+ICO('up')+'<span>단련<small>카드 1장을 골라 강화해요</small></span></button>',b=>{
  b.querySelector('#rHeal').onclick=()=>{heal0(Math.round(S.max*.3));closePanel();afterNode()};
  b.querySelector('#rUp').onclick=()=>upgradePick(()=>{closePanel();afterNode()})})}
// 강화·제거는 되돌릴 수 없으므로 한 번 더 보여 주고 확인받는다
function upgradePick(cb){const list=S.deck.map((c,i)=>[c,i]).filter(([c])=>!c.u);if(!list.length){closePanel();toast('강화할 카드가 없어요');cb();return}
  panel('강화할 카드','<div class="cgrid">'+list.map(([c,i])=>cardHTML(c,i)).join('')+'</div>',b=>b.querySelectorAll('.card').forEach(el=>el.onclick=()=>{const i=+el.dataset.i,c=S.deck[i];SFX.sel();
    panel(CARDS[c.id].n+' 강화','<div class="updn">'+cardHTML(c,0)+ICO('up')+cardHTML({id:c.id,u:1},0)+'</div><div class="brow"><button class="btn2 sub" id="pBack">다시 고르기</button><button class="btn2 pri" id="uOk">강화하기</button></div>',bb=>{bb.querySelector('#pBack').onclick=()=>upgradePick(cb);bb.querySelector('#uOk').onclick=()=>{c.u=1;saveS();SFX.buff();toast(CARDS[c.id].n+'+ 강화');cb()}})}))}
function shop(){const items=rewardCards(3,true).map(k=>({k,p:CARDS[k].r===2?75:50}));const left=Object.keys(RELICS).filter(r=>!S.relics.includes(r));const rel=left.length?pick(left):null;let removed=false;
  const draw_=()=>panel('떠돌이 상인','<div class="gold" style="justify-content:center">'+ICO('coin')+S.gold+'</div><div class="cgrid">'+items.map((it,i)=>'<div class="cw'+(it.sold||S.gold<it.p?' off':'')+'">'+cardHTML({id:it.k,u:0},i,it.sold?' disabled':' data-p="'+it.p+'"')+(it.sold?'<span class="own">판매 완료</span>':'<span'+(S.gold<it.p?' class="no"':'')+'>'+ICO('coin')+it.p+(S.gold<it.p?' 부족':'')+'</span>')+'</div>').join('')+'</div>'+
   (rel&&!S.relics.includes(rel)?'<button class="btn2" id="sRel"'+(S.gold<120?' disabled':'')+'>'+relIco(rel)+'<span>'+esc(RELICS[rel].n)+'<small>'+esc(RELICS[rel].d)+'</small></span><span class="pr" style="flex:none">'+ICO('coin')+'120</span></button>':'')+
   '<button class="btn2" id="sRm"'+(S.gold<50||removed?' disabled':'')+'>'+ICO('disc')+'<span>카드 1장 빼기<small>'+(removed?'이번 상점에서는 이미 뺐어요':'약한 카드를 빼면 좋은 카드가 더 자주 나와요')+'</small></span><span class="pr" style="flex:none">'+ICO('coin')+'50</span></button><button class="btn2 sub" id="sOut">떠나기</button>',b=>{
   b.querySelectorAll('.card[data-p]').forEach(el=>el.onclick=()=>{const it=items[+el.dataset.i];if(S.gold<it.p){toast('골드가 부족해요');return}if(S.deck.filter(c=>c.id===it.k).length>=MAXCOPY){toast('같은 카드는 '+MAXCOPY+'장까지');return}S.gold-=it.p;S.deck.push({id:it.k,u:0});it.sold=1;SFX.coin();saveS();draw_()});
   const sr=b.querySelector('#sRel');if(sr)sr.onclick=()=>{if(S.gold<120)return;S.gold-=120;S.relics.push(rel);SFX.coin();saveS();toast(RELICS[rel].n+' 획득');draw_()};
   b.querySelector('#sRm').onclick=()=>{if(S.gold<50||removed)return;const pk=()=>panel('뺄 카드','<div class="cgrid">'+S.deck.map((c,i)=>cardHTML(c,i)).join('')+'</div><button class="btn2 sub" id="pBack">상점으로</button>',bb=>{bb.querySelector('#pBack').onclick=()=>draw_();bb.querySelectorAll('.card').forEach(el=>el.onclick=()=>{const i=+el.dataset.i,c=S.deck[i];SFX.sel();panel('이 카드를 덱에서 뺄까요?','<div class="updn">'+cardHTML(c,0)+'</div><div class="brow"><button class="btn2 sub" id="pBack">다시 고르기</button><button class="btn2 pri" id="uOk">빼기 (50골드)</button></div>',q=>{q.querySelector('#pBack').onclick=()=>pk();q.querySelector('#uOk').onclick=()=>{S.gold-=50;S.deck.splice(i,1);removed=true;saveS();SFX.coin();draw_()}})})});pk()};
   b.querySelector('#sOut').onclick=()=>{closePanel();afterNode()}});
  draw_();}
function chest(){const g=ri(40,70);S.gold+=g;SFX.coin();panel('보물 상자','<p class="ptext">낡은 상자 안에서 '+g+'G를 찾았다!</p><button class="btn2 pri" id="cOk">유물도 살펴보기</button>',b=>b.querySelector('#cOk').onclick=()=>{closePanel();relicReward(afterNode)})}
// 사건 결과: 무슨 일이 있었는지 한두 문장 + 적용된 효과를 보여 준 뒤 다음으로
function evRes(title,txt,fx,cb){panel(title,'<p class="ptext evtxt">'+esc(txt)+'</p><div class="evfx">'+fx.map(f=>'<span class="'+(f[0]==='-'?'neg':'pos')+'">'+esc(f)+'</span>').join('')+'</div><button class="btn2 pri" id="evOk">계속</button>',b=>b.querySelector('#evOk').onclick=()=>{closePanel();cb()})}
const EVENTS=[
 {id:'hurt',ch:1,run:()=>talk([['narr',0,'풀숲에 다친 모험가가 쓰러져 있다. 갑옷에 보랏빛 얼룩이 번져 있다.'],['mochi',3,'카이, 피가 나고 있어…!']],()=>panel('쓰러진 모험가','<button class="btn2" id="e1">상처를 감싸 준다</button><button class="btn2" id="e2">물만 건네고 지나간다</button>',b=>{
   b.querySelector('#e1').onclick=()=>{S.hp=Math.max(1,S.hp-6);SFX.hurt();closePanel();talk([['narr',0,'"…고맙네, 젊은이. 탑 꼭대기 불빛을 오래 보지 말게. 그 보랏빛은 사람을 홀려."'],['narr',0,'모험가는 품에서 낡은 물건 하나를 꺼내 카이 손에 쥐여 주었다.']],()=>evRes('쓰러진 모험가','가시덩굴을 헤치고 상처를 싸매느라 카이도 팔을 긁혔다. 대신 모험가가 아끼던 물건을 받았다.',['-HP 6','+유물 1개'],()=>relicReward(afterNode)))};
   b.querySelector('#e2').onclick=()=>{S.gold+=10;SFX.coin();closePanel();evRes('쓰러진 모험가','물병을 건네자 모험가가 겨우 몸을 일으켜 동전 몇 닢을 쥐여 주었다. "길 조심하게."',['+10G'],afterNode)}}))},
 {id:'spring',ch:1,run:()=>talk([['narr',0,'바위 틈에서 반짝이는 샘물이 솟아오른다.'],['kai',0,'마셔 봐도 될까?'],['mochi',0,'으음… 냄새는 달콤한데.']],()=>panel('수상한 샘','<button class="btn2" id="e1">마신다</button><button class="btn2" id="e2">병에 담아 판다</button>',b=>{
   b.querySelector('#e1').onclick=()=>{closePanel();if(Math.random()<.55){S.max+=6;S.hp+=6;SFX.heal();evRes('수상한 샘','물이 혀끝에서 은은하게 빛났다. 오래 걸어 무겁던 다리에 힘이 차오른다.',['+최대 HP 6'],afterNode)}else{S.hp=Math.max(1,S.hp-8);SFX.hurt();evRes('수상한 샘','달콤한 맛 뒤로 쓴맛이 올라왔다. 샘 바닥에 보랏빛 이끼가 깔려 있었다.',['-HP 8'],afterNode)}};
   b.querySelector('#e2').onclick=()=>{S.gold+=25;SFX.coin();closePanel();evRes('수상한 샘','빈 병에 샘물을 담았다. 지나가던 상인이 반짝이는 물을 보고 값을 후하게 쳐 주었다.',['+25G'],afterNode)}}))},
 {id:'feather',run:()=>talk([['mochi',1,'카이! 저기 반짝이는 깃털이 떨어져 있어!'],['kai',2,'바람의 힘이 느껴지는데?']],()=>evRes('빛나는 깃털','깃털을 쥐자 바람이 손바닥을 감쌌다. 바람이 지나간 자리에 새 기술의 감각이 남았다.',['+카드 1장 선택'],()=>cardReward(afterNode,true)))},
 {id:'letter',run:()=>talk([['narr',0,'바람에 날린 편지지가 발밑에 떨어졌다. 리나의 글씨다.'],['rina',1,'"오빠, 밥 잘 챙겨 먹어! 도시락 레시피 적어 보낼게."'],['kai',1,'…리나 녀석.']],()=>{S.deck.push({id:'lunch',u:0});saveS();evRes('리나의 편지','편지 뒷면에 도시락 레시피가 빼곡하다. 모서리에 "등대 불이 요즘 자꾸 깜빡여"라고 적혀 있다.',['+카드 리나의 도시락'],afterNode)})},
 {id:'statue',ch:1,run:()=>talk([['narr',0,'이끼 낀 기사 석상이 길을 지키고 있다.'],['mochi',0,'이 석상… 옛날에 탑의 불을 지키던 수호자래.'],['kai',0,'등에 날개가 달렸네. 모찌, 너랑 닮았는데?'],['mochi',2,'에, 에이. 우연이겠지!']],()=>panel('수호자의 석상','<button class="btn2" id="e1">기도한다</button><button class="btn2" id="e2">발밑을 뒤진다</button>',b=>{
   b.querySelector('#e1').onclick=()=>{closePanel();evRes('수호자의 석상','석상 앞에 무릎을 꿇자 이끼 사이로 희미한 빛이 새어 나와 카드 한 장을 감쌌다.',['+카드 1장 강화'],()=>upgradePick(()=>{closePanel();afterNode()}))};
   b.querySelector('#e2').onclick=()=>{S.gold+=35;S.hp=Math.max(1,S.hp-5);SFX.coin();closePanel();evRes('수호자의 석상','석상 발밑에서 녹슨 동전 주머니를 찾았다. 손을 넣다가 가시덩굴에 긁혔다.',['+35G','-HP 5'],afterNode)}}))},
 // 2장 바위 광산
 {id:'cart',ch:2,run:()=>talk([['narr',0,'버려진 광차가 레일 위에 서 있다. 안에 반짝이는 광석이 반쯤 차 있다.'],['mochi',0,'광석 사이에 보랏빛 결정도 섞여 있어. 조심해!']],()=>panel('버려진 광차','<button class="btn2" id="e1">광석을 챙긴다</button><button class="btn2" id="e2">레일 옆 벽을 살핀다</button>',b=>{
   b.querySelector('#e1').onclick=()=>{S.gold+=45;S.hp=Math.max(1,S.hp-5);SFX.coin();closePanel();evRes('버려진 광차','광석을 한 아름 꺼냈다. 결정 모서리에 손등을 베였는데, 상처가 이상하게 차갑다.',['+45G','-HP 5'],afterNode)};
   b.querySelector('#e2').onclick=()=>{closePanel();evRes('버려진 광차','벽에 옛 광부가 새겨 둔 글귀가 있다. "단단한 놈은 쪼개기 전에 흔들어라." 싸움 요령이 머리에 들어온다.',['+카드 1장 선택'],()=>cardReward(afterNode))}}))},
 {id:'miner',ch:2,run:()=>talk([['narr',0,'곡괭이를 쥔 광부가 벽만 보며 중얼거린다. 손에 보랏빛 결정이 들려 있다.'],['narr',0,'"…노래가 들려… 더 깊이… 더 깊이 파야 해…"'],['kai',2,'아저씨, 정신 차려요!']],()=>panel('홀린 광부','<button class="btn2" id="e1">결정을 쳐서 떨어뜨린다</button><button class="btn2" id="e2">곁에 앉아 말을 건다</button>',b=>{
   b.querySelector('#e1').onclick=()=>{S.hp=Math.max(1,S.hp-6);SFX.hurt();closePanel();talk([['narr',0,'결정이 바닥에 떨어져 깨지자 광부가 털썩 주저앉았다. "…내가 뭘 하고 있었지?"'],['narr',0,'"고맙네. 이건 브론 녀석이 젊을 때 두고 간 물건이야. 자네가 쓰게."']],()=>evRes('홀린 광부','휘두른 곡괭이에 어깨를 스쳤지만 광부를 깨웠다. 광부는 브론이 광산에 남긴 물건을 건넸다.',['-HP 6','+유물 1개'],()=>relicReward(afterNode)))};
   b.querySelector('#e2').onclick=()=>{heal0(10);closePanel();evRes('홀린 광부','한참 이야기를 들어 주자 광부의 눈에 초점이 돌아왔다. "…스무 해 전에도 이런 노래가 들렸지." 광부가 물통을 나눠 주었다.',['+HP 10'],afterNode)}}))},
 {id:'mural',ch:2,run:()=>talk([['narr',0,'갱도 벽에 오래된 벽화가 있다. 날개 달린 사람들이 대장장이에게 불씨를 건네는 그림이다.'],['kai',0,'대장장이가 든 망치… 손잡이 문양이 세라 망치랑 똑같아.'],['mochi',3,'…이 그림, 보고 있으면 가슴이 따뜻해져. 왜 그럴까.']],()=>evRes('갱도의 벽화','벽화 속 불씨에 손을 대자 손끝이 따뜻해졌다. 그 온기가 카드 한 장에 스며든다.',['+카드 1장 강화'],()=>upgradePick(()=>{closePanel();afterNode()})))},
 // 3장 보랏빛 숲
 {id:'berry',ch:3,run:()=>talk([['narr',0,'덤불에 보랏빛 산딸기가 탐스럽게 열려 있다.'],['mochi',0,'리나가 산딸기 따러 오던 데가 여기래. 근데 색이 이상해.']],()=>panel('보랏빛 산딸기','<button class="btn2" id="e1">한 줌 먹어 본다</button><button class="btn2" id="e2">덤불 밑을 뒤진다</button>',b=>{
   b.querySelector('#e1').onclick=()=>{closePanel();if(Math.random()<.5){S.max+=7;S.hp+=7;SFX.heal();evRes('보랏빛 산딸기','껍질만 보랏빛이고 속은 새콤달콤했다. 숲의 기운이 몸에 스며든다.',['+최대 HP 7'],afterNode)}else{S.hp=Math.max(1,S.hp-9);SFX.hurt();evRes('보랏빛 산딸기','씹자마자 혀가 얼얼해졌다. 노랫소리가 머릿속에서 한참 울렸다.',['-HP 9'],afterNode)}};
   b.querySelector('#e2').onclick=()=>{S.gold+=30;SFX.coin();closePanel();evRes('보랏빛 산딸기','덤불 밑에 누군가 흘린 동전 주머니가 있었다. 주머니에 리나 또래 아이 이름이 수놓여 있다.',['+30G'],afterNode)}}))},
 {id:'shrine',ch:3,run:()=>talk([['narr',0,'이끼 덮인 작은 사당 안에 하얀 깃털 하나가 놓여 있다.'],['mochi',2,'이 깃털… 내 깃털이랑 똑같아!'],['kai',0,'누가 바친 걸까.']],()=>panel('숲속 사당','<button class="btn2" id="e1">깃털을 모찌에게 건넨다</button><button class="btn2" id="e2">사당에 기도한다</button>',b=>{
   b.querySelector('#e1').onclick=()=>{closePanel();talk([['mochi',3,'…따뜻해. 아주 옛날, 누가 나한테 "불은 혼자 지키는 게 아니야"라고 했어.']],()=>evRes('숲속 사당','모찌가 깃털을 품자 날개 끝이 잠깐 금빛으로 빛났다. 그 빛이 카이 손에 새 기술을 남겼다.',['+희귀 카드 1장 선택'],()=>cardReward(afterNode,true)))};
   b.querySelector('#e2').onclick=()=>{closePanel();evRes('숲속 사당','사당 안쪽에서 바람이 불어와 카드 한 장을 감쌌다.',['+카드 1장 강화'],()=>upgradePick(()=>{closePanel();afterNode()}))}}))},
 {id:'firefly',ch:3,run:()=>talk([['narr',0,'금빛 반딧불이 떼가 보랏빛 숲 사이로 길을 그린다. 노랫소리가 닿지 않는 쪽이다.'],['mochi',1,'저 빛은 따뜻해. 따라가 보자!']],()=>{heal0(14);evRes('반딧불이 길','반딧불이를 따라가니 맑은 샘이 나왔다. 한참 쉬고 나니 몸이 가볍다.',['+HP 14'],afterNode)})},
 // 최종장 하늘 성
 {id:'bell',ch:4,run:()=>talk([['narr',0,'구름 다리 위에 금이 간 커다란 종이 걸려 있다.'],['mochi',0,'수호자들이 아침마다 치던 종이야. 불이 잘 타고 있다는 신호였어.']],()=>panel('새벽의 종','<button class="btn2" id="e1">힘껏 친다</button><button class="btn2" id="e2">종 안쪽을 살핀다</button>',b=>{
   b.querySelector('#e1').onclick=()=>{closePanel();S.max+=8;S.hp+=8;SFX.win();evRes('새벽의 종','둥, 하고 맑은 소리가 성 전체에 울렸다. 근처의 보랏빛 안개가 잠깐 걷힌다.',['+최대 HP 8'],afterNode)};
   b.querySelector('#e2').onclick=()=>{closePanel();S.hp=Math.max(1,S.hp-6);SFX.hurt();evRes('새벽의 종','종 안쪽에 수호자가 숨겨 둔 꾸러미가 있었다. 꺼내다가 깨진 종 가장자리에 손을 베였다.',['-HP 6','+유물 1개'],()=>relicReward(afterNode))}}))},
 {id:'library',ch:4,run:()=>talk([['narr',0,'무너진 서고에 수호자들의 기록이 흩어져 있다.'],['narr',0,'"…불은 우리 힘을 조금씩 먹는다. 그래서 우리는 번갈아 지킨다. 혼자 지키는 자는 반드시 타 버린다. — 미르"'],['mochi',3,'…내 글씨야.']],()=>evRes('수호자의 서고','기록 마지막 장에 전투 요령이 적혀 있다. "먼저 막고, 나중에 쳐라."',['+카드 1장 강화','+카드 1장 강화'],()=>upgradePick(()=>{closePanel();upgradePick(()=>{closePanel();afterNode()})})))},
 {id:'wind',ch:4,run:()=>talk([['narr',0,'끊어진 구름 다리. 건너편까지 바람이 거세게 분다.'],['kai',2,'뛰어넘을 수 있을까?'],['mochi',0,'내가 바람을 살짝 밀어 줄게!']],()=>panel('끊어진 다리','<button class="btn2" id="e1">뛰어넘는다</button><button class="btn2" id="e2">돌아서 간다</button>',b=>{
   b.querySelector('#e1').onclick=()=>{closePanel();if(Math.random()<.6){S.gold+=60;SFX.coin();evRes('끊어진 다리','모찌의 바람을 타고 훌쩍 건넜다. 건너편에 수호자들이 두고 간 금화가 쌓여 있다.',['+60G'],afterNode)}else{S.hp=Math.max(1,S.hp-12);SFX.hurt();evRes('끊어진 다리','발끝이 모자랐다. 간신히 다리 끝을 붙잡고 기어올랐다.',['-HP 12'],afterNode)}};
   b.querySelector('#e2').onclick=()=>{closePanel();heal0(8);evRes('끊어진 다리','멀리 돌아가는 길에 따뜻한 햇볕이 드는 테라스가 있었다. 잠깐 쉬어 간다.',['+HP 8'],afterNode)}}))}
];
function event(){const all=EVENTS.filter(e=>!e.ch||e.ch===chN()),pool=all.filter(e=>!S.seen[e.id]);const e=pick(pool.length?pool:all);S.seen[e.id]=1;saveS();e.run()}
function afterNode(){saveS();showMap()}
function heal0(n){S.hp=Math.min(S.max,S.hp+n);SFX.heal();toast('HP +'+n)}

// ---------- battle
let B=null,busy=false;
function mkFoe(k){const d=FOES[k];const fl=S&&S.pos!=null?nodeById(S.pos).f:1,heat=S?S.heat||0:0;const hp=Math.round(ri(d.hp[0],d.hp[1])*(1+(d.boss?.012:.035)*(fl-1))*(1+.12*heat));const bonus=Math.floor((fl-1)/5)+Math.floor(heat/2);return {k,n:d.n,hp,max:hp,block:0,st:{thorns:d.thorns||0,str:bonus||0},ai:d.ai,i:0,boss:d.boss,elite:d.elite,dead:false,split:false,wake:0}}
function seaItems(keys,kind){const sea=load('aeth_sea')||{};const it=sea.items||{};const msg=[];
  if(keys.includes('king')&&it.slimefish>0){it.slimefish--;B.antidote=1;B.foes.forEach(f=>{if(f.k==='king'){f.hp=f.max=Math.round(f.max*.7)}});msg.push(['rina',1,'오빠! 슬라임 피쉬로 만든 해독제야. 슬라임 킹이 약해지고 덜 분열할 거야!'])}
  if(keys.includes('hedge')&&it.spine>0){it.spine--;B.foes.forEach(f=>{if(f.k==='hedge')f.glove=1});msg.push(['rina',1,'쏨뱅이 가시로 만든 가죽 장갑이야. 가시에 덜 찔릴 거야!'])}
  if((kind==='boss'||kind==='mid')&&it.bream>0){it.bream--;S.hp=Math.min(S.max,S.hp+15);msg.push(['rina',1,'도미구이 싸 왔어! 든든하게 먹고 힘내! (HP +15)'])}
  if(msg.length){sea.items=it;store('aeth_sea',sea);B.seaMsg=msg}}
function startBattle(keys,kind){
  B={kind:kind||'fight',foes:keys.map(mkFoe),p:{block:0,st:{},energy:3},draw:shuffle(S.deck.map(c=>({...c}))),hand:[],disc:[],ex:[],turn:0,firstAtk:S.relics.includes('whet'),dieRe:((load('aeth_forge')||{}).own||{}).die||0,ultId:(()=>{const t=load('aeth_tower')||{};return t.ult&&(t.unl||{})[t.ult]?t.ult:null})(),ug:S.ug||0};
  {const g=(kind==='mid'||kind==='boss')&&chN()===1&&!S.ally&&!(M.allies||{}).sera;B.ally=S.ally||(g?'sera':null);B.guest=g;
   if(B.ally){const A=ALLY[B.ally];B.ultId=A.ult;if(g){A.guest.forEach(id=>B.draw.push({id,u:0}));B.draw=shuffle(B.draw);B.ug=Math.max(B.ug,50)}}}
  if(B.ultId)ultVid(CARDS[B.ultId]);
  $('vBattle').querySelectorAll('.entskip').forEach(e=>e.remove());$('vBattle').classList.remove('ent','ent2','rage','fturn');
  view('vBattle');bgArt(B.kind);seaItems(keys,B.kind);$('foes').innerHTML='';const st=$('stage');st.innerHTML='';const sh=document.createElement('div');sh.className='ksh';sh.id='sKaiSh';st.appendChild(sh);const k=SPX.actor(sprImg('kb_idle',KAI,'kai'),sceneSet());k.id='sKai';st.appendChild(k);scarfStart();if(B.ally){const ash=document.createElement('div');ash.className='ksh ash';ash.id='sAllySh';st.appendChild(ash);const a=SPX.actor(sprImg(ALLY[B.ally].idle,null,'ally'),sceneSet());a.id='sAlly';st.appendChild(a)}else{const m=sprImg('mb_fly',MOCHI,'mochi');m.id='sMochi';st.appendChild(m)}
  $('dRel').innerHTML=ICO('relic')+S.relics.length;
  if(S.relics.includes('charm'))B.p.block=6;
  const now=B,begin=()=>{if(B!==now)return;if(S.relics.includes('charm'))setTimeout(()=>{if(B===now)relicFx('charm','방어 6')},700);
  if(!M.tut){M.tut=1;saveM();talk([['mochi',0,'카이, 싸움은 카드로 해! 손에 든 카드를 누르면 바로 써.'],['mochi',0,'적 머리 위 표시가 다음 행동이야. 칼 옆 숫자만큼 때리니까 막기로 방어해!'],['kai',0,'에너지는 한 턴에 3. 다 쓰면 턴 종료를 누르면 되지?'],['mochi',1,'맞아! 체력 바 옆에 이번 턴에 받을 피해가 나와. 공격할 땐 주사위를 던져. 6이면 두 배, 1이면 절반!'],['mochi',0,'안 쓴 카드는 다음 턴에도 손에 남아. 턴마다 5장이 되도록 채워 줄게!'],['mochi',1,'카드를 적에게 끌어다 놓아도 공격할 수 있어!']],startTurn)}
  else if(B.seaMsg)talk(B.seaMsg,startTurn);
  else startTurn()};
  if(B.kind==='boss'||B.kind==='mid')entrance(begin);else begin();
}
// 보스 등장: 어두운 무대에 실루엣 → 결정과 눈이 먼저 켜짐 → 하늘이 물들며 뒤에서 빛 → 모습을 드러내고 포효. 탭하면 건너뛴다
function entrance(cb){const v=$('vBattle'),me=B;if(!OPT.motion){cb();return}
  busy=true;renderB();const f=B.foes.find(x=>x.boss),sp=spx(f);if(!sp){busy=false;cb();return}
  const ov=document.createElement('button');ov.type='button';ov.className='entskip';ov.setAttribute('aria-label','등장 장면 건너뛰기');ov.innerHTML='<span>탭하면 건너뛰기</span>';v.appendChild(ov);
  const T=[],at=(ms,fn)=>T.push(setTimeout(()=>{if(B===me)fn()},ms));const ac=actors();sp.dark=1;sp.eye=0;ac.forEach(a=>{a.dark=.82;a.rage=0});v.classList.add('ent');
  const end=()=>{T.forEach(clearTimeout);ov.remove();if(B===me||!B)v.classList.remove('ent','ent2');sp.dark=sp.glow=0;ac.forEach(a=>a.dark=a.glow=0);if(B!==me)return;busy=false;cb()};
  for(let i=1;i<=6;i++)at(300+i*70,()=>{sp.eye=i/6;if(!sp.d||!sp.d.lit)sp.glow=i/18});
  at(850,()=>{v.classList.add('ent2');tone(70,.9,'sawtooth',.05,.6);buzz(30)});for(let i=1;i<=5;i++)at(850+i*60,()=>{sp.glow=Math.max(sp.glow,i/5);ac.forEach(a=>a.glow=i/8)});
  for(let i=1;i<=5;i++)at(1400+i*45,()=>{sp.dark=1-i/5;ac.forEach(a=>a.dark=.82*(1-i/5))});
  at(1480,()=>{sp.pose('roar');SFX.boss();buzz([60,40,60]);const r=rectIn(f.el);ringFx(r.cx,r.cy,r.h*1.5,'#ff8ab0');shake(10,520);v.classList.remove('ent')});
  for(let i=1;i<=5;i++)at(1800+i*60,()=>{sp.glow=1-i/5;ac.forEach(a=>a.glow=(1-i/5)*.6)});T.push(setTimeout(end,2250));ov.onclick=end}
function banner(t,c){const e=document.createElement('div');e.className='ban '+(c||'');e.textContent=t;$('vBattle').appendChild(e);setTimeout(()=>e.remove(),c==='vic'?1300:950)}
// 예상 피해(주사위 ×1 기준). 실제 계산은 hit·act에 있고 여기 순서도 같다
function foeDmg(f){if(f.dead||f.wake)return 0;const it=intentOf(f);if(it.t!=='atk')return 0;let d=it.n+(f.st.str||0);if(f.st.weak)d=Math.floor(d*.75);if(B.p.st.vuln)d=Math.floor(d*1.5);return d*(it.times||1)}
function cardDmg(c,T,m){const d=CARDS[c.id],t=d.d(c.u);let n,k=1;if(c.id==='shove')n=B.p.block+c.u*5;else{const r=t.match(/피해 (\d+)(?: ×(\d))?/);if(!r)return null;n=+r[1];k=+(r[2]||1)}
  let sum=0;for(let i=0;i<k;i++){let x=n+(B.p.st.str||0)+(i===0&&B.firstAtk?5:0);x=Math.round(x*(m||1));if(B.p.st.weak)x=Math.floor(x*.75);if(T.st.vuln)x=Math.floor(x*1.5);sum+=x}return Math.max(0,sum-T.block)}
const alive=()=>B.foes.filter(f=>!f.dead);
function intentOf(f){return f.ai[f.i%f.ai.length]}
function startTurn(){if(!B)return;$('vBattle').classList.remove('fturn');B.turn++;const p=B.p;if(B.turn>1)banner('내 차례');blog('━━ '+B.turn+'턴 ━━','turn');if(B.turn>1&&p.block>0)blog('남은 방어 '+p.block+'은(는) 턴이 바뀌어 사라짐','mute');if(B.turn>1)p.block=0;if(p.st.plate)gain(p.st.plate,true);
  p.energy=3+(p.st.enNext||0);p.st.enNext=0;p.st.thornT=0;if(p.st.poisonMe){blog('☠ 독 피해 '+p.st.poisonMe+' (방어 무시)','in');S.hp-=p.st.poisonMe;pop('me','-'+p.st.poisonMe,'#b070ff');p.st.poisonMe--;if(S.hp<=0){S.hp=0;setTimeout(checkEnd,200)}}
  if(S.relics.includes('scarf')&&S.hp<=S.max/2&&!p.st.scarf){p.st.scarf=1;addSt(p,'str',2);setTimeout(()=>relicFx('scarf','힘 +2'),300)}
  B.dealFrom=B.hand.length;B.dealAnim=true;draw(Math.max(0,5-B.hand.length)+(B.turn===1&&S.relics.includes('feather')?1:0));if(B.turn===1&&S.relics.includes('feather'))setTimeout(()=>relicFx('feather','카드 +1'),500);renderB();busy=false;dieUI();if(!B.hand.length&&(B.draw.length+B.disc.length))draw(5);renderB()}
function draw(n){for(let i=0;i<n;i++){if(!B.draw.length){B.draw=shuffle(B.disc);B.disc=[]}if(!B.draw.length||B.hand.length>=10)break;B.hand.push(B.draw.pop())}renderB()}
function blog(t,c){if(!B)return;(B.log=B.log||[]).push([t,c||'']);if(B.log.length>120)B.log.shift();tick()}
// 필살 게이지: 체력으로 받은 피해만큼 찬다(방어로 막은 피해는 안 참). 런 안에서 다음 전투로 이어진다
function gUp(n){if(!B||B.ug>=100||n<=0)return;B.ug=Math.min(100,B.ug+n);S.ug=B.ug;if(B.ug>=100&&B.ultId){blog('★ 필살 게이지 가득! 필살 버튼을 눌러요','turn');SFX.buff&&SFX.buff()}}
function useUlt(){if(!B||!B.ultId||busy)return;if(B.ug<100){toast('필살 게이지 '+B.ug+'% · 체력 피해를 받을수록 차고 다음 전투로 이어져요');return}const id=B.ultId,d=CARDS[id],fs=alive();if(!fs.length)return;
  const T=d.all?null:fs.reduce((a,b)=>b.hp>a.hp?b:a);B.ug=0;S.ug=0;saveS();busy=true;B.mult=null;blog('★ 필살기 '+d.n+(T?' → '+T.n:''),'card');renderB();
  const done=()=>{if(B){B.mult=null;B.fxCol=null}busy=false;renderB();setTimeout(()=>{if(!checkEnd())autoEnd()},150)};ultimate({id,u:0},d,T,done)}
function gain(n,silent){B.p.block+=n;blog('🛡 카이 방어 +'+n+' (현재 '+B.p.block+')','blk');if(!silent)SFX.block();pop('me','+'+n+' 방어','#8ad0ff')}
function heal(n){S.hp=Math.min(S.max,S.hp+n);SFX.heal();pop('me','+'+n,'#7af08a')}
function addSt(t,k,n){t.st[k]=(t.st[k]||0)+n;renderB()}
function hit(T,base){if(!T||T.dead)return;const W=[B.baseTxt||String(base)];let d=base+(B.p.st.str||0);if(B.p.st.str)W.push('+힘 '+B.p.st.str);if(B.firstAtk){d+=5;B.firstAtk=false;W.push('+숫돌 5');relicFx('whet','피해 +5')}if(B.mult!=null){d=Math.round(d*B.mult);if(B.mult!==1)W.push('×'+B.mult+' 주사위')}d=Math.max(0,d);if(B.p.st.weak){d=Math.floor(d*.75);W.push('×0.75 약화')}if(T.st.vuln){d=Math.floor(d*1.5);W.push('×1.5 취약')}dealTo(T,d,W.length>1?W.join(' ')+' = '+d:'');
  if(T.st.thorns){hurtMe(T.glove?Math.ceil(T.st.thorns/2):T.st.thorns,true,'가시 반사',T.n)}}
function dealTo(T,d,why,src){const d0=d,b=Math.min(T.block,d);T.block-=b;d-=b;T.hp-=d;blog((src||'카이')+' → '+T.n+': '+(why||d0)+(b?' · 방어 '+b+' 막음':'')+' ⇒ '+(d>0?'피해 '+d:'막힘')+' (HP '+Math.max(0,T.hp)+'/'+T.max+')',d>0?'out':'mute');const n=B.hitN||0;B.hitN=n+1;const dd=d,el=T.el;setTimeout(()=>{impactFx(T,el,dd,n);pop(T,dd>0?String(dd):'막힘',dd>=15?'#ffd45e':'#fff');(dd>=15?SFX.crit:SFX.hit)();buzz(dd>=15?25:10)},n*110);
  if(T.hp<=0){T.hp=0;T.dead=true;if(S.relics.includes('hook'))S.gold+=8}
  if(T.k==='king'&&!T.split&&!T.dead&&T.hp<=T.max/2){T.split=true;setTimeout(()=>{talk([['narr',0,'슬라임 킹의 몸이 부르르 떨리더니 작은 슬라임들이 튀어나왔다!'],['mochi',2,'분열했어! 전체 공격으로 한꺼번에 처리해!']],()=>{if(B.antidote)spawn('slime','slimeb');else spawn('slime','slimeb','slime')})},300)}
  if(T.k==='witch'&&!T.split&&!T.dead&&T.hp<=T.max/2){T.split=true;setTimeout(()=>{talk([['bella',1,'라… 라라… 바다 끝까지 들리게, 더 크게 불러 주렴, 얘들아.'],['narr',0,'노랫소리에 숲의 도깨비불들이 모여든다!'],['mochi',2,'노래에 휩쓸리지 마! 도깨비불부터 정리하자!']],()=>{if(!B)return;spawn('wisp','wisp')})},300)}
  if(T.k==='noct'&&!T.split&&!T.dead&&T.hp<=T.max/2){T.split=true;setTimeout(()=>{talk([['noct',2,'미르… 왜 막는 거야! 너도 봤잖아, 동료들이 하나씩 불 속에서 사라지는 걸!'],['narr',0,'녹턴의 날개가 새까맣게 타오르며 그림자들이 쏟아져 나온다. 녹턴의 힘이 커졌다! (힘 +3)'],['mochi',2,'카이, 내 목소리만 들어! 저 노래에 지면 안 돼!']],()=>{if(!B)return;T.st.str=(T.st.str||0)+3;spawn('imp','imp')})},300)}
  if(T.k==='giant'&&!T.split&&!T.dead&&T.hp<=T.max/2){T.split=true;setTimeout(()=>{talk([['narr',0,'자수정 거인의 몸이 쩍 갈라지더니 틈새에서 결정 거미들이 쏟아져 나왔다!'],['mochi',2,'거미가 독을 뿜기 전에 전체 공격으로 쓸어버려!']],()=>{if(!B)return;spawn('spider','spider')})},300)}
  renderB()}
// 보스가 체력 절반에서 낳은 몹: 첫 적 턴은 쉬어서, 다음 내 턴에 의도를 보고 대응할 수 있다
function spawn(...ks){if(!B)return;ks.forEach(k=>{const f=mkFoe(k);f.wake=1;B.foes.push(f)});blog('새로 나온 적은 이번 적 턴을 쉬어요','mute');renderB()}
function hurtMe(d,raw,why,src){const p=B.p;const d0=d;const b=Math.min(p.block,d);p.block-=b;d-=b;if(d>0)gUp(d*4);blog((src||'적')+' → 카이: '+(why||d0)+(b?' · 방어 '+b+' 막음':'')+' ⇒ '+(d>0?'피해 '+d:'막힘')+' (HP '+Math.max(0,S.hp-d)+'/'+S.max+')',d>0?'in':'mute');if(b>0&&d>0)setTimeout(()=>pop('me','🛡 '+b+' 막음','#8ad0ff'),180);if(d>0){S.hp=Math.max(0,S.hp-d);SFX.hurt();buzz(30);kaiPose('hurt',450);fx($('stage'),'red',400);clawFx(d)}else{shieldHit()}pop('me',d>0?'-'+d:'막힘',d>0?'#ff6a7a':'#8ad0ff');renderB();if(S.hp<=0){const tryEnd=()=>{if(!B)return;if(busy){setTimeout(tryEnd,300);return}checkEnd()};setTimeout(tryEnd,600)}}
let tgtCard=null;
function playCard(i,T){const c=B.hand[i],d=CARDS[c.id];if(busy)return;if(d.c>B.p.energy){toast('에너지가 부족해요');return}
  const needT=d.t==='atk'&&!d.all||c.id==='expose';const foes=alive();
  if(needT&&!T){if(foes.length===1)T=foes[0];else{tgtCard=i;renderB();toast('공격할 적을 누르세요');return}}
  tgtCard=null;B.p.energy-=d.c;B.hand.splice(i,1);blog('▶ '+d.n+(c.u?'+':'')+' 사용'+(T&&needT?' → '+T.n:''),'card');(d.ex?B.ex:B.disc).push(c);B.hitN=0;renderB();
  if(c.id==='issen'){d.f(c.u,T);return}
  busy=true;$('endT').disabled=true;const done=()=>{if(B){B.mult=null;B.fxCol=null}busy=false;renderB();setTimeout(()=>{if(!checkEnd())autoEnd()},150)};
  if(d.ally&&!d.ult)B.actor=d.ally;else B.actor=null;
  if(d.t==='atk'){throwDie(d.n,n=>{const R=ROLL[n];B.mult=R[0];blog('🎲 주사위 '+n+' ('+R[1]+') ⇒ 피해 ×'+R[0],'die');if(n>=5){B.fxCol=R[2]}if(T&&!T.dead)pop(T,R[1],R[2]);else pop('me',R[1],R[2]);
    if(d.ult){ultimate(c,d,T,done);return}
    if(d.quake){B.fxCol='#ffb060';attackAnim(T,()=>{quakeFx(T);d.f(c.u,T)},done);return}
    attackAnim(d.all?null:T,()=>d.f(c.u,T),done)});return}
  if(d.ally){allyPose(520);B.actor=null}if(d.t==='pow'||c.id==='cheer'){mochiCheer();auraFx()}else if(c.id==='lunch')auraFx('#7af08a');else if(c.id==='expose'&&T){const r=rectIn(T.el.querySelector('.fs'));ringFx(r.cx,r.cy,r.h*1.1,'#ff6a3a')}else if(c.id==='breath')auraFx('#bfe6ff');else shieldFx();
  d.f(c.u,T);renderB();setTimeout(done,280)}
function checkEnd(){if(!B)return;if(alive().length===0){winBattle();return true}if(S.hp<=0){lose();return true}return false}
function endTurn(){if(busy||!B)return;busy=true;tgtCard=null;if(B.p.st.weak)B.p.st.weak--;renderB();
  const foes=alive();let k=0;const step=()=>{if(checkEnd())return;if(k>=foes.length){foes.forEach(f=>{if(f.st.vuln)f.st.vuln--;if(f.st.weak)f.st.weak--;if(f.st.jinx)f.st.jinx--});setTimeout(startTurn,300);return}
    const f=foes[k++];if(f.dead){step();return}if(k===1){blog('── 적의 차례 ──','turn');banner('적의 차례','foe');$('vBattle').classList.add('fturn')}f.block=0;if(f.st.poison){blog('🔥 '+f.n+' 화상 피해 '+f.st.poison,'out');f.hp-=f.st.poison;pop(f,String(f.st.poison),'#b070ff');f.st.poison--;if(f.hp<=0){f.hp=0;f.dead=true;renderB();setTimeout(step,350);return}}
    if(f.wake){f.wake=0;blog('💤 '+f.n+' 꿈틀꿈틀, 아직 준비 중','mute');pop(f,'준비 중','#9ad0ff');renderB();setTimeout(step,450);return}
    const bb=f.block;act(f);if(f.block>bb)blog('🛡 '+f.n+' 방어 +'+(f.block-bb),'blk');f.i++;renderB();setTimeout(step,780)};setTimeout(step,300)}
function act(f){const it=intentOf(f);
  if(it.t==='atk'){foeLunge(f,()=>{if(!B)return;const times=it.times||1;let dn=ri(1,6);if(f.st.jinx){const n2=ri(1,6);blog('🌀 '+f.n+' 불운! '+dn+', '+n2+' 중 낮은 눈','die');dn=Math.min(dn,n2)}const DR=ROLL[dn];blog('🎲 '+f.n+' 주사위 '+dn+' ('+DR[1]+') ⇒ 피해 ×'+DR[0],'die');pop(f,'🎲'+dn+' ×'+DR[0],dn>=5?'#ff8a8a':dn===1?'#9ad0ff':'#fff');for(let j=0;j<times;j++)setTimeout(()=>{if(!B)return;let d=it.n+(f.st.str||0);const W=[String(it.n)];if(f.st.str)W.push('+힘 '+f.st.str);if(DR[0]!==1){d=Math.round(d*DR[0]);W.push('×'+DR[0]+' 주사위')}const d0=d;if(f.st.weak){d=Math.floor(d*.75);W.push('×0.75 약화');if(j===0)pop(f,'💧약화 '+d0+'→'+d,'#c0a0ff')}if(B.p.st.vuln){d=Math.floor(d*1.5);W.push('×1.5 취약');if(j===0)pop('me','💔취약 ×1.5','#ff8ab0')}hurtMe(d,false,W.length>1?W.join(' ')+' = '+d:'',f.n+(times>1?' ('+(j+1)+'/'+times+'타)':''));if(B.p.st.thornT&&!f.dead){B.hitN=0;dealTo(f,B.p.st.thornT,'반격 자세 가시')}},j*170);
    if(it.weak)addSt(B.p,'weak',it.weak);if(it.poison)addSt(B.p,'poisonMe',it.poison)});return}
  fx(f.el,'lunge',450);{const sp=spx(f);if(sp){sp.pose('cast');const r=rectIn(f.el);lightAt(r.cx,r.y+r.h*1.1,it.t==='def'?'#8ad0ff':it.t==='buff'?'#ff7a4a':'#c07bff',1.1,520)}}
  if(it.t==='def'){f.block+=it.n;if(it.thorns)f.st.thorns=(f.st.thorns||0)+it.thorns;SFX.block()}
  else if(it.t==='buff'){addSt(f,'str',it.str);SFX.buff()}
  else if(it.t==='summon'){if(alive().length<4){B.foes.push(mkFoe(it.what));SFX.buff()}}
}
function winBattle(){const kind=B.kind,guest=B.guest,ally=B.ally,wait=OPT.motion&&(kind==='boss'||kind==='mid')?1150:0;$('vBattle').classList.remove('fturn','rage');S.w=(S.w||0)+1;$('vBattle').classList.remove('low');$('pInc').className='inc';$('pHpGh').hidden=true;banner('승리!','vic');try{PT.mile('win',{kind,floor:S.map.findIndex(r=>r.some(n=>n.id===S.pos))+1})}catch(e){}BGM.play('world');BGM.jingle();B=null;$('hand').innerHTML='';tgtCard=null;SFX.win();const kk=$('sKai');if(kk){clearTimeout(kaiPose.t);kk.src=ASSET+'kb_win.png'+AV}mochiCheer();
  if(S.relics.includes('shell'))S.hp=Math.min(S.max,S.hp+4);
  if((kind==='elite'||kind==='mid')&&S.relics.includes('boot')){S.max+=5;S.hp+=5}
  const g=kind==='fight'?ri(12,20):kind==='elite'?ri(28,40):ri(50,70);S.gold+=g;saveS();
  if(kind==='boss'){clearChapter(wait);return}
  const then=()=>afterNode();
  if(kind==='mid'){heal0(Math.round(S.max*.3));const L=chN()===2?storyMid2(ally):chN()===3?storyMid3(ally):chN()===4?storyMid4(ally):storyMid(guest,ally);setTimeout(()=>talk(L,()=>relicReward(()=>ultReward(then))),wait);return}
  if(kind==='elite'){relicReward(()=>cardReward(then));return}
  setTimeout(()=>cardReward(then,false,'골드 +'+g),900);
}
// 모험이 끝났을 때 요약. 최고 기록은 장마다 M.best에 남긴다
function runSum(win){const f=S.pos==null?0:nodeById(S.pos).f,ch=chN(),old=(M.best||{})[ch]||0,nb=!win&&f>old;M.best=Object.assign(M.best||{},{[ch]:Math.max(old,f)});
  const row=(i,t,v)=>'<p>'+ICO(i)+t+'<b>'+v+'</b></p>';
  return '<p class="ptext" style="text-align:center">'+(win?chOf().no+' '+chOf().n+'을 지나왔어요.':(nb?'이 장에서 가장 멀리 왔어요!':'이 장의 최고 기록은 '+Math.max(old,f)+'층이에요.')+(f<8?' 중간 보스까지 '+(8-f)+'층 남았어요.':f<15?' 층의 주인까지 '+(15-f)+'층 남았어요.':' 층의 주인만 넘으면 돼요.'))+'</p><div class="sumbar"><i class="f" style="width:'+f/15*100+'%"></i>'+ICO('horn').replace('ico-horn"','ico-horn" style="left:53.3%"')+ICO('crown').replace('ico-crown"','ico-crown" style="left:99%"')+'<small style="left:'+Math.min(93,Math.max(6,f/15*100))+'%">'+f+'층</small></div><div class="sums">'+row('sword','이긴 전투',S.w||0)+row('deck','덱',S.deck.length+'장')+row('relic','유물',S.relics.length+'개')+row('coin','골드',S.gold)+'</div>'}
function lose(){$('vBattle').classList.remove('fturn','rage');const sum=runSum(false);$('vBattle').classList.remove('low');$('pInc').className='inc';try{PT.mile('lose',{kind:B&&B.kind,floor:S.map.findIndex(r=>r.some(n=>n.id===S.pos))+1})}catch(e){}B=null;M.deaths++;const n=nodeById(S.pos);const key=n.t==='boss'?chOf().boss:n.t==='mid'?chOf().mid:'any';M.bossDeaths[key]=(M.bossDeaths[key]||0)+1;saveM();SFX.lose();
  const hints={king:['mochi',3,'슬라임 킹은 체력이 절반이 되면 분열해. 회전 베기 같은 전체 공격을 챙기자. 물빛 마을의 리나가 낚은 슬라임 피쉬로 해독제를 만들 수 있다는 소문도 있어…'],
   hedge:['mochi',3,'가시돌이 대장은 때릴 때마다 가시에 찔려. 한 방이 센 강타나 대지 가르기로 횟수를 줄이자!'],
   foreman:['mochi',3,'모그 반장은 땅을 파고 웅크린 다음 턴에 세 번 연달아 할퀴어. 방어를 그때 몰아서 올리자!'],
   treant:['mochi',3,'옹이 할아버지는 가시 껍질로 반격하고 덩굴 뱀을 불러. 덩굴부터 치우고, 단단해진 턴엔 방어를 올려!'],
   witch:['mochi',3,'벨라 할머니는 체력이 절반이 되면 도깨비불을 부르고, 독과 약화를 같이 걸어. 정화 카드나 회복을 챙기자.'],
   argo:['mochi',3,'아르고는 크게 방어한 다음 턴에 아주 세게 내려쳐. 공격 예고가 클 때 방어를 몰아서 올리자!'],
   noct:['mochi',3,'녹턴은 체력이 절반이 되면 힘이 세지고 그림자를 불러. 필살 게이지를 그때까지 아껴 두자!'],
   giant:['mochi',3,'자수정 거인은 체력이 절반이 되면 결정 거미를 쏟아 내. 거미는 독을 뿜으니 전체 공격을 챙겨 가자. 필살 게이지를 모아 두는 것도 좋아!'],
   any:['mochi',3,'괜찮아, 카이. 모닥불에서 카드를 강화하고, 상점에서 약한 카드를 빼는 것도 방법이야.']};
  localStorage.removeItem(KR);S=null;
  talk([['narr',0,'카이는 쓰러졌다…'],hints[key],['kai',3,'…다시 간다. 리나가 기다리고 있으니까.']],()=>panel('이번 모험은 여기까지',sum+'<button class="btn2 pri" id="lGo">다시 출정하기</button><button class="btn2 sub" data-w="1">월드로 돌아가기</button>',b=>{wBind(b);b.querySelector('#lGo').onclick=()=>{closePanel();pickRun(beginRun)}}))}
function clearChapter(wait){const ch=chN(),sum=runSum(true),mh=M.maxHeat||0;try{PT.mile('clear'+ch,{floor:15})}catch(e){}const h=S?S.heat||0:0;M['clear'+ch]=true;M.maxHeat=Math.min(5,Math.max(M.maxHeat||0,h+1));saveM();localStorage.removeItem(KR);
  const L=ch===2?storyClear2():ch===3?storyClear3():ch===4?storyClear4():storyClear();M.allies=Object.assign(M.allies||{},{sera:1});saveM();
  setTimeout(()=>talk(L,()=>panel(CH[ch].no+' 클리어!',sum+(M.maxHeat>mh?'<div class="evfx"><span class="pos">위험도 '+M.maxHeat+' 도전 가능</span></div>':'')+(ch<4?'<div class="evfx"><span class="pos">'+CH[ch+1].no+' '+CH[ch+1].n+' 개방</span></div>':'')+'<button class="btn2 pri" id="pOk">계속</button>',b=>b.querySelector('#pOk').onclick=()=>{closePanel();S=null;const home=()=>{window.CARTS.adv.home&&window.CARTS.adv.home()};if(ch===4)ending(home);else home()})),wait||0)}
// 엔딩 그림: 장 표지 화면을 빌려 쓴다
function ending(cb){view('vTitle');art($('titleArt'),'end.webp','엔딩 일러스트');$('titleNo').textContent='에필로그';$('titleName').textContent='다시 따뜻한 불';$('titleSub').textContent='에테리아 연대기 · 끝';SFX.win();let done=false;const go=()=>{if(done)return;done=true;$('vTitle').onclick=null;$('titleSub').textContent='1F ~ 15F';talk([['narr',0,'엔딩을 봤습니다! 고마워요. 다음 출정부터 모든 장을 고를 수 있고, 위험도를 올려 다시 도전할 수 있어요.']],cb)};setTimeout(()=>{$('vTitle').onclick=go},1200);setTimeout(go,9000)}
function bossIntro(k,cb){const d=FOES[k];SFX.boss();buzz([60,40,60]);const c=$('cutin');c.classList.remove('hide');const sx=$('cutinSfx');sx.textContent=({king:'뿌요옹!!',foreman:'두두둥!!',treant:'우지끈!!',witch:'라라~♪',argo:'철컹!!'})[k]||'쿠구궁!!';const si=$('cutinSfxImg');si.classList.remove('show','on');si.onload=()=>{si.classList.add('on');sx.style.display='none';void si.offsetWidth;si.classList.add('show')};si.onerror=()=>{sx.style.display='';sx.classList.remove('show');void sx.offsetWidth;sx.classList.add('show')};if(k==='king'||k==='hedge'||k==='giant'||k==='noct')si.src='assets/ui/sfx_'+(k==='king'?'puyo':'kugung')+'.png?v=1';else si.onerror();art($('cutinArt'),d.cut,d.n);$('cutinName').textContent=d.n;
  setTimeout(()=>{c.classList.add('hide');talk([['narr',0,d.line],...storyPre(k)],cb)},2200)}
// ---------- 1장 이야기: 중간 보스 전후, 장 보스 후. 복선(보랏빛 결정, 망치 문양, 모찌의 기억)을 깔아 둔다
function storyPre(k){if(k==='foreman'||k==='giant')return storyPre2(k);if(k==='treant'||k==='witch')return storyPre3(k);if(k==='argo'||k==='noct')return storyPre4(k);const joined=(M.allies||{}).sera,withS=S&&S.ally==='sera';
  if(k==='king'&&!joined&&!withS)return [['narr',0,'슬라임 킹이 보랏빛 왕관을 번들거리며 몸을 부풀린다.'],['sera',3,'…거기, 혼자 덤비면 녹아 버린다고.'],['kai',2,'세라! 따라온 거야?'],['sera',3,'따, 따라온 거 아니거든! 저 왕관에 박힌 보랏빛 결정이 궁금해서 온 거야.'],['sera',0,'한 판만 더 도와준다. 분열하면 내 망치로 같이 쓸어버려.'],['narr',0,'세라가 다시 카이의 검을 달궜다. (필살 게이지 50% 이상, 세라 카드 2장이 이번 전투 덱에 섞임)']];
  if(k==='king')return withS?[['sera',2,'저 왕관, 보랏빛으로 번들거리는 거 보여? 저게 녀석을 미치게 만든 거야.'],['mochi',2,'층의 주인이야! 분열하기 전에 최대한 몰아붙여!']]:[['mochi',2,'층의 주인이야! 분열하기 전에 최대한 몰아붙여!'],['mochi',3,'…저 왕관, 이상한 빛이 나. 가까이 가면 머리가 지끈거려.']];
  if(withS)return [['sera',2,'가시돌이 대장… 우리 아빠 망치 훔쳐 갔던 녀석이랑 똑같이 생겼네.'],['sera',0,'카이, 맞으면서 힘 모아. 내가 맞춰 줄 테니까.']];
  if(joined)return [['mochi',2,'가시에 조심해! 막기를 아끼지 마!']];
  return [['narr',0,'가시돌이 대장이 반짝이는 쇠망치를 끌어안고 으르렁거린다.'],['sera',2,'거기 서, 이 가시 뭉치야! 우리 아빠 망치 내놔!'],['kai',2,'누, 누구야?'],['sera',0,'세라. 대장간 브론의 딸. 비켜, 저건 내 사냥감이야.'],['mochi',3,'혼자선 무리야! 저 녀석 눈이 보랏빛으로 번들거려. 평소보다 훨씬 사나워.'],['sera',3,'…쳇. 이번만이야. 발목 잡으면 두고 간다.'],['narr',0,'세라가 망치로 카이의 검을 한 번 두드렸다. 검이 붉게 달아오른다. (필살 게이지 50% 이상, 세라 카드 2장이 이번 전투 덱에 섞임)'],['mochi',1,'게이지가 가득 차면 세라랑 합동 필살기를 쓸 수 있어!']]}
function storyMid(guest,ally){const full=S.ug>=100?[['mochi',1,'버티면서 모은 힘, 아직 검에 남아 있어. 아껴 뒀다가 보스한테 터뜨리자!']]:[];
  if(guest)return [['narr',0,'가시돌이 대장이 쓰러지며 쇠망치를 떨어뜨렸다. 등에 박혀 있던 보랏빛 가시 하나가 바스러졌다.'],['sera',1,'찾았다…! 아빠가 제일 아끼는 망치.'],['sera',0,'근데 이 손잡이 문양… 탑 문에 새겨진 거랑 똑같잖아? 아빠는 이걸 어디서 난 거지.'],['kai',0,'같이 가지 않을래? 위로 갈수록 더 강한 놈이 나온대.'],['sera',3,'흥, 따라오지 마. 망치 찾았으니 됐어. …뭐, 다치지는 말고.'],['narr',0,'세라는 망치를 둘러메고 아래층으로 내려갔다.'],['mochi',0,'…저 망치, 따뜻한 냄새가 났어. 아주 오래전에 맡아 본 것 같은.'],...full];
  if(ally==='sera')return [['kai',1,'후우… 해냈다!'],['sera',1,'봤지? 망치는 이렇게 쓰는 거야.'],['sera',0,'…이 녀석 등에도 보랏빛 가시가 박혀 있었어. 광산에서 나오는 결정이랑 같은 색이야.'],...full];
  return [['kai',1,'후우… 해냈다!'],['mochi',1,'대단해 카이! 가시돌이 대장의 가시는 이제 기념품이야!'],...full]}
function storyClear(){const first=!(M.allies||{}).sera,withS=S&&S.ally==='sera';const L=[['narr',0,'슬라임 킹이 녹아내리며 왕관만 덩그러니 남았다. 왕관 안쪽에 보랏빛 결정이 박혀 있다.'],['mochi',3,'이 빛… 탑 꼭대기 불이랑 같은 색이야. 머리가 지끈거려…'],['kai',2,'모찌? 괜찮아?']];
  if(first)L.push(['sera',0,'그 결정, 이리 줘 봐.'],['sera',3,'…광산에서 요즘 이런 게 쏟아져 나와. 이걸 캔 광부들이 하나둘 이상해졌어.'],['sera',0,'아빠는 이걸 보자마자 대장간 문을 걸어 잠갔고. 뭔가 알고 있는 게 분명해.'],['kai',0,'탑 위로 가려면 어차피 광산을 지나야 해. 같이 가자.'],['sera',1,'…좋아. 대신 앞장은 내가 선다.'],['narr',0,'세라가 정식 동료가 되었다! 다음 출정부터 함께 싸울 수 있다.']);
  else if(withS)L.push(['sera',0,'또 이 결정이야. 이번엔 아빠한테 꼭 물어볼 거야.']);
  L.push(['rina',1,'"오빠 편지 받았어! 마을 사람들이 다 같이 읽었어! 근데 등대 불이 요즘 자꾸 보랏빛으로 깜빡여…"'],['mochi',0,'…탑의 불, 예전엔 따뜻했는데.'],['kai',2,'예전? 모찌, 너 그걸 어떻게…'],['mochi',3,'…몰라. 그냥 그런 느낌이 들었어.'],['kai',0,'마을 할머니들이 그랬어. 옛날엔 저 불을 에테르라고 불렀고, 에테리아는 그 불빛이 닿는 땅이라는 뜻이라고.'],['mochi',3,'에테르… 그 이름, 듣기만 해도 가슴이 따뜻해져.'],['narr',0,"제1장 클리어! 다음 출정부터 2장 '바위 광산'을 고를 수 있습니다."]);
  return L}


// ---------- 2장 이야기: 모그 반장 전후, 자수정 거인 전후. 회수: 브론의 과거(결정과 봉인 고리), 복선: 등대=봉인, 노랫소리
function storyPre2(k){const withS=S&&S.ally==='sera';
  if(k==='foreman')return [['narr',0,'갱도 끝, 무너진 광차 더미 위에서 거대한 두더지가 보랏빛 결정을 끌어안고 있다.'],...(withS?[['sera',2,'모그 반장…! 광부들한테 길 터 주던 순한 두더지였는데. 눈이 완전히 보랏빛이야.'],['sera',0,'저 덩치는 땅 파고 웅크렸다가 연달아 할퀴어. 웅크리면 그다음 턴을 조심해.']]:[['mochi',2,'광산의 반장이래! 눈이 보랏빛으로 번들거려.'],['mochi',0,'땅 파고 웅크리면 방어가 확 올라가. 그다음엔 세 번 연달아 할퀴니까 막기를 아껴 둬!']])];
  return [['narr',0,'광산 가장 깊은 곳. 벽 전체가 보랏빛 결정으로 뒤덮인 거대한 동굴이다.'],['narr',0,'결정 무더기가 우르릉 일어섰다. 가슴 한가운데에서 보랏빛 심장이 뛴다.'],withS?['sera',2,'저 가슴의 결정… 망치 손잡이랑 똑같은 문양이 새겨져 있어!']:['kai',2,'가슴에 새겨진 저 문양… 탑 문에서 본 거랑 같아!'],['mochi',2,'몸이 반으로 쪼개지면 결정 거미가 쏟아질 거야. 전체 공격을 아껴 둬!']]}
function storyMid2(ally){const full=S.ug>=100?[['mochi',1,'모은 힘, 아직 검에 남아 있어. 거인한테 터뜨리자!']]:[];
  return [['narr',0,'모그 반장이 쓰러지자 등에 박힌 결정이 빛을 잃고 바스러졌다. 둥근 눈동자에서 보랏빛이 걷힌다.'],['narr',0,'"…으응? 내가 왜 여기… 깊은 곳에서 노랫소리가 들렸어. 결정을 더 캐라고…"'],ally==='sera'?['sera',3,'노랫소리…? 아빠도 젊을 때 광산에서 그런 걸 들었다고 했어. 술주정인 줄 알았는데.']:['mochi',3,'노랫소리… 나도 아주 옛날에 들어 본 것 같아. 차갑고 쓸쓸한 노래.'],['narr',0,'"가장 깊은 굴에서… 커다란 녀석이 깨어났어. 조심해, 꼬마들."'],...full]}
function storyClear2(){const withS=S&&S.ally==='sera';
  return [['narr',0,'자수정 거인이 무너져 내렸다. 가슴에 박혀 있던 결정만 희미하게 맥박친다.'],['bron',0,'…역시 이 녀석이었군.'],['kai',2,'브론 아저씨?!'],withS?['sera',2,'아빠! 대장간 문 걸어 잠그고 숨어 있던 거 아니었어?']:['mochi',2,'대장간 아저씨가 왜 여기에?'],
   ['bron',3,'스무 해 전, 이 광산 맨 밑바닥에서 저 결정을 처음 캔 게 나다.'],['bron',0,'저건 식어 버린 에테르다. 탑의 불이 땅속으로 스며들어 차갑게 굳은 거지. 그 안에서 노래가 울려.'],['bron',0,'얼마 뒤 탑의 불을 지키는 사람들이 찾아왔지. 결정을 녹여 봉인 고리를 벼려 달라고.'],['bron',3,'망치 손잡이 문양은 그 사람들의 표식이다. 나는 고리를 다 만들지 못하고 도망쳤어. 결정이 부르는 노래가 무서웠거든.'],
   ['mochi',3,'…불을 지키던 사람들. 날개 달린…'],['bron',2,'꼬마 새, 너… 그 깃털 색, 어디서 본 것 같은데.'],['mochi',2,'모, 모르는 아저씨야!'],
   ['bron',0,'다 만든 고리 하나는 서쪽 등대 밑에 묻어 뒀다. 등대 불빛이 그 고리로 봉인을 붙잡고 있는 거다.'],['rina',3,'"오빠, 등대 불이 어젯밤 완전히 보랏빛이 됐어. 숲 쪽에서 이상한 노래가 들려…"'],['kai',2,'등대가 봉인이라면… 리나가 위험해!'],withS?['sera',0,'보랏빛 숲을 지나면 등대야. 이번엔 아빠도 망치 들고 따라와.']:['bron',1,'이번엔 나도 도망치지 않으마. 가자, 꼬마들.'],['narr',0,"제2장 클리어! 다음 출정부터 3장 '보랏빛 숲'을 고를 수 있습니다."]]}
// ---------- 3장 이야기: 옹이(중간 보스) 전후, 벨라(장 보스) 전후. 회수: 등대=봉인, 노래의 주인 녹턴, 모찌의 이름 미르
function storyPre3(k){const withS=S&&S.ally==='sera';
  if(k==='treant')return [['narr',0,'숲 한가운데, 집채만 한 고목이 길을 막고 있다. 뿌리 끝부터 보랏빛으로 물들어 있다.'],['mochi',3,'옹이 할아버지…? 나, 이 나무 알아. 왜 아는지는 모르겠는데.'],withS?['sera',2,'껍질이 가시투성이야. 맨손으로 치면 손 다 까져. 한 방을 크게 넣자.']:['kai',2,'가시 껍질이야. 여러 번 찌르기보다 크게 한 방이 낫겠어.'],['mochi',2,'덩굴 뱀을 부르면 그것부터 치워!']];
  return [['narr',0,'숲을 빠져나오자 바닷바람이 분다. 서쪽 등대의 불이 보랏빛으로 빙글빙글 돌고 있다.'],['narr',0,'등대 밑, 은발의 노파가 흙투성이 손으로 땅을 파며 노래를 흥얼거린다. 손끝에 금빛 고리가 걸려 있다.'],['rina',3,'오빠! 벨라 할머니가 이상해. 고리를 파내면 할아버지가 바다에서 돌아온대!'],['kai',2,'리나! 뒤로 물러나 있어!'],['bella',1,'얘야, 이 고리만 없으면 그분이 깨어나신단다. 밤의 노래가 바다에서 길 잃은 사람들을 다 데려다 줄 거야.'],withS?['sera',0,'할머니, 그 고리 우리 아빠가 만든 거예요. 내려놓으세요.']:['mochi',3,'저 노래… 차갑고 쓸쓸해. 광산에서 들리던 거랑 같아.'],['bella',2,'방해하지 마라!']]}
function storyMid3(ally){const full=S.ug>=100?[['mochi',1,'모은 힘, 아직 검에 남아 있어. 등대에서 터뜨리자!']]:[];
  return [['narr',0,'옹이의 껍질에서 보랏빛이 빠져나가고, 갈라진 나무껍질 사이로 늙은 눈이 천천히 떠졌다.'],['narr',0,'"…날개 달린 아이야. 오랜만이구나, 미르."'],['narr',0,'"에테르의 불빛이 닿아 이 숲이 자랐다. 이 땅을 에테리아라 부른 것도 너희 수호자들이었지."'],['mochi',2,'미르…? 나, 모찌인데?'],['narr',0,'"너와 함께 탑의 불을 지키던 아이, 녹턴이 다시 노래하고 있다. 그 노래가 숲을, 땅을, 바다를 잠재우려 해."'],['narr',0,'"등대지기가 홀렸다. 고리를 파내면 봉인이 풀린다. 서둘러라."'],ally==='sera'?['sera',3,'미르… 아빠가 말한 날개 달린 사람들. 설마 모찌가?']:['kai',0,'모찌, 괜찮아?'],['mochi',3,'…가슴이 아파. 녹턴이라는 이름을 들으니까.'],...full]}
function storyClear3(){const withS=S&&S.ally==='sera';
  return [['narr',0,'벨라의 가슴에 달린 보랏빛 브로치가 금 가더니 산산이 부서졌다. 노랫소리가 뚝 끊긴다.'],['bella',3,'…내가 무슨 짓을. 서른 해 전에 바다로 나간 영감이 돌아온다는 노래였어. 그 말이 너무 듣고 싶었단다.'],['rina',3,'할머니…'],['bella',0,'고리는 무사하다. 하지만 이것 봐라.'],['narr',0,'금빛 고리 한가운데에 머리카락 같은 금이 가 있다.'],
   ['bron',3,'…역시 하나로는 버티지 못하는군.'],['kai',2,'브론 아저씨!'],['bron',0,'원래 고리는 둘이어야 했다. 하나는 땅에서, 하나는 하늘에서 불을 붙잡는 거다. 스무 해 전 나는 하나만 만들고 도망쳤지.'],withS?['sera',0,'그럼 지금 만들면 되잖아. 거인 심장 결정, 아직 대장간에 있어.']:['bron',1,'다행히 거인 심장 결정이 있다. 이번엔 끝까지 두드리마.'],
   ['narr',0,'그때 등대 불빛이 금빛으로 돌아오더니, 한 줄기로 모여 탑 꼭대기를 비췄다. 구름이 갈라지고, 그 위에 성 하나가 떠 있다.'],['mochi',2,'저기… 저기, 내가 살던 곳이야.'],['mochi',3,'생각났어. 내 이름은 미르. 녹턴이랑 같이 탑의 불을 지켰어.'],['mochi',3,'스무 해 전에 녹턴을 성에 가두고, 남은 힘을 다 쓰고… 그래서 이렇게 작아졌나 봐.'],['bron',2,'그때 날 찾아온 날개 달린 아가씨… 너였구나.'],['kai',0,'모찌든 미르든 상관없어. 같이 올라가자. 끝까지.'],['mochi',1,'…응!'],['narr',0,"제3장 클리어! 다음 출정부터 최종장 '하늘 성'을 고를 수 있습니다."]]}

// ---------- 최종장 이야기: 아르고(중간 보스) 전후, 녹턴(최종 보스) 전후, 엔딩
function storyPre4(k){const withS=S&&S.ally==='sera';
  if(k==='argo')return [['narr',0,'구름 위 대리석 다리 끝, 날개 달린 기사 석상이 거대한 검을 짚고 성문을 막고 있다. 갑옷 틈으로 보랏빛 불이 샌다.'],['narr',0,'"침입자… 아니, 그 깃털은… 미르 님?"'],['mochi',2,'아르고! 나야, 비켜 줘!'],['narr',0,'"…노래가… 베라고 한다… 피하십시오, 미르 님…!"'],withS?['sera',2,'방패를 크게 세운 다음엔 엄청 세게 내려쳐. 그때 막아!']:['mochi',2,'크게 방어한 다음 턴을 조심해! 아주 세게 내려칠 거야!']];
  return [['narr',0,'성 가장 높은 곳, 에테르의 제단. 거대한 불꽃이 보랏빛으로 일렁이고, 그 앞에 네 날개를 가진 수호자가 서 있다.'],['noct',1,'미르. 돌아왔구나. 그 작은 몸으로.'],['mochi',3,'녹턴…'],['noct',0,'봐라. 이 불이 우리 동료를 하나씩 삼켰어. 불을 지킨다는 이유로 우리는 우리 자신을 태웠지.'],['noct',0,'밤이 오면 불은 필요 없다. 아무도 타지 않고, 아무도 사라지지 않아.'],
   ['mochi',2,'아니야. 불은 태우는 게 아니라 이어 주는 거야. 리나의 등대도, 브론 아저씨의 화로도, 카이의 검도 다 이 불에서 나왔어.'],['mochi',2,'불빛이 닿는 땅, 에테리아. 불이 식으면 그 이름도 사라져.'],withS?['sera',0,'우리 아빠는 그 불로 스무 해 동안 망치를 두드렸어. 아무도 사라지지 않았다고.']:['kai',0,'모찌를 데려가겠다는 거면, 나부터 넘어가.'],['noct',2,'그렇다면… 노래로 잠재워 주마!']]}
function storyMid4(ally){const full=S.ug>=100?[['mochi',1,'모은 힘, 아직 검에 남아 있어. 녹턴한테 터뜨리자!']]:[];
  return [['narr',0,'아르고의 검이 바닥에 떨어지고, 갑옷 틈의 보랏빛이 꺼졌다. 석상이 무릎을 꿇는다.'],['narr',0,'"미르 님… 녹턴 님은 동료들이 불 속에서 빛을 잃는 걸 끝내 견디지 못하셨습니다."'],['narr',0,'"깊은 땅속에서 노래가 들려왔지요. 영원한 밤이면 누구도 타지 않는다고. 녹턴 님은 그 말을 믿으셨습니다."'],['mochi',3,'…알아. 나도 그 노래가 무서웠어. 그래서 녹턴을 혼자 두고 봉인해 버렸어.'],ally==='sera'?['sera',3,'…아빠랑 똑같네. 무서워서 도망친 거. 근데 돌아왔잖아, 둘 다.']:['kai',0,'그럼 이번엔 혼자 두지 말자. 데리러 가는 거야.'],['narr',0,'"제단으로 가십시오. 새벽 고리를 불에 넣으면 노래가 그칩니다."'],...full]}
function storyClear4(){const withS=S&&S.ally==='sera';
  return [['narr',0,'녹턴이 무릎을 꿇었다. 카이가 새벽 고리를 보랏빛 불꽃 속으로 밀어 넣는다.'],['narr',0,'고리가 금빛으로 녹아들고, 모찌의 몸이 환하게 빛났다. 모찌가 노래를 부른다. 따뜻하고 낮은, 아주 오래된 노래.'],['narr',0,'불꽃이 보랏빛에서 금빛으로 바뀌었다. 바다 너머 등대와 대장간 화로가 같은 빛으로 깜빡인다.'],
   ['noct',3,'…따뜻하군. 이런 거였지. 잊고 있었어.'],['noct',1,'미르, 나는 불이 우리를 빼앗아 간다고만 생각했다.'],['mochi',1,'이번엔 혼자 타지 말자. 다 같이 지키면 아무도 다 타 버리지 않아.'],['noct',3,'…미르, 아니. 지금은 모찌라고 했나. 좋은 이름이군.'],['noct',3,'나는 여기 남아 불을 지키겠다. 이번엔 노래가 아니라 내 뜻으로.'],
   withS?['sera',1,'수호자 아저씨, 망치 필요하면 연락해. 우리 대장간 싸게 해 줄게.']:['kai',1,'가끔 놀러 올게. 리나 도시락 들고.'],
   ['narr',0,'며칠 뒤, 물빛 마을.'],['rina',1,'오빠! 등대 불, 이제 진짜 금빛이야! 벨라 할머니가 다시 등대를 켜고 있어!'],['bron',1,'자, 오늘은 축제다. 에테르가 돌아온 날이니까.'],['rina',1,'그리고 이거! 오빠가 보낸 편지, 하나도 안 버리고 책으로 묶었어. 제목은 《에테리아 연대기》야.'],['kai',2,'으악, 그걸 마을 사람들이 다 읽었다고?!'],withS?['sera',3,'…뭐, 너희랑 다닌 거 나쁘지 않았어. 다음에도 부르기만 해.']:['sera',3,'다음엔 나도 끝까지 같이 간다. 알았지?'],
   ['kai',0,'모찌, 이제 미르로 돌아가는 거야?'],['mochi',1,'아니. 나 카이 옆에서 모찌로 있을래. 이 이름이 더 좋아.'],['kai',1,'…그래. 앞으로도 잘 부탁해, 모찌.'],['narr',0,'시련의 탑 꼭대기에서 에테르의 불이 다시 따뜻하게 타오른다. 그 불빛이 닿는 땅, 에테리아 곳곳으로.']]}

// ---------- battle fx
function rectIn(el){const p=$('pops').getBoundingClientRect();if(!el)return {x:0,y:0,w:0,h:0,cx:p.width/2,cy:p.height/2,pw:p.width,ph:p.height};const r=el.getBoundingClientRect();return {x:r.left-p.left,y:r.top-p.top,w:r.width,h:r.height,cx:r.left-p.left+r.width/2,cy:r.top-p.top+r.height/2,pw:p.width,ph:p.height}}
function shake(n,ms){if(!OPT.motion)return;plxKick(Math.min(1.2,n/8));['bBg','stage','foes','pops'].forEach(id=>{const e=$(id);if(e&&e.animate)e.animate([{transform:'none'},{transform:'translate('+n+'px,'+(-n/2)+'px)'},{transform:'translate('+(-n)+'px,'+(n/2)+'px)'},{transform:'translate('+(n/2)+'px,'+(n/3)+'px)'},{transform:'none'}],{duration:ms||260})})}
function addFx(cls,css,html,life){if(!OPT.motion&&cls!=='pop')return document.createElement('div');const e=document.createElement('div');e.className=cls;e.style.cssText=css;if(html)e.innerHTML=html;$('pops').appendChild(e);setTimeout(()=>e.remove(),life||600);return e}
const SL='<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M4 82 Q 38 20 96 8 Q 56 36 4 82 Z"/></svg>';
function slashFx(cx,cy,sz,ang,col){addFx('slash','left:'+cx+'px;top:'+cy+'px;width:'+sz+'px;height:'+sz*.8+'px;--a:'+ang+'deg;--c:'+col,SL,420)}
function sparks(cx,cy,col,n,pow){for(let i=0;i<n;i++){const e=addFx('spark','left:'+cx+'px;top:'+cy+'px;--c:'+col,'',700);const a=Math.random()*Math.PI*2,v=(30+Math.random()*60)*(pow||1);e.animate([{transform:'translate(-50%,-50%) scale(1)',opacity:1},{transform:'translate(calc(-50% + '+Math.cos(a)*v+'px),calc(-50% + '+(Math.sin(a)*v+20)+'px)) scale(.3)',opacity:0}],{duration:420+Math.random()*250,easing:'cubic-bezier(.1,.8,.3,1)',fill:'forwards'})}}
function ringFx(cx,cy,sz,col){addFx('ring','left:'+cx+'px;top:'+cy+'px;width:'+sz+'px;height:'+sz+'px;--c:'+col,'',420)}
function impactFx(T,el,d,n){if(!OPT.motion){fx(el,'hit',380);return}const fs=el&&el.querySelector('.fs');if(!fs)return;const r=rectIn(fs),u=B&&B.ultFx,col=u==='quake'?'#ffb060':u==='tempest'?'#8ff0ff':u==='fang'||(B&&B.fxCol)?'#ffd45e':d>=15?'#ffe27a':'#ffffff';
  const sp=fs.spx;if(sp){sp.pose('hurt');if(d>=15||u)sp.fxT=performance.now()+55}lightAt(r.cx+(n%2?1:-1)*r.w*.55,r.cy-r.h*.1,col,u?1.7:d>=15?1.3:.8,u?520:280);
  const ang=[-35,145,-10,170,-60,120][n%6],big=u?1.7:d>=15?1.3:1;slashFx(r.cx+(n%2?-6:6),r.cy,Math.max(r.w,r.h)*1.25*big,ang,col);sparks(r.cx,r.cy,col,u?14:d>=15?10:6,big);if(d>=12||u)ringFx(r.cx,r.cy,r.h*big,col);
  shake(u?12:d>=15?9:5,u?320:240);fx(el,'hit',380);el.animate([{transform:'translateX(-50%)'},{transform:'translateX(-50%) translateY(-'+(u?24:12)+'px) scale(.94)',offset:.25},{transform:'translateX(-50%)'}],{duration:320,easing:'ease-out'})}
function clawFx(d){if(!OPT.motion)return;const k=$('sKai');if(!k)return;const r=rectIn(k);lightAt(r.cx+r.w*.4,r.y+r.h*.2,'#ff4a5a',1.1,340);[0,1,2].forEach(i=>setTimeout(()=>slashFx(r.cx+(i-1)*10,r.cy-r.h*.1,r.h*.7,-120+i*6,'#ff4a5a'),i*40));sparks(r.cx,r.cy,'#ff6a7a',d>=10?10:6);shake(d>=10?9:6,260);k.animate([{transform:'none'},{transform:'translateY(16px) scale(1.04) rotate(-4deg)',offset:.3},{transform:'none'}],{duration:380,easing:'ease-out'})}
function shieldHit(){const k=$('sKai');if(!k)return;const r=rectIn(k);lightAt(r.cx+r.w*.4,r.y+r.h*.3,'#8ad0ff',1.1,360);ringFx(r.cx,r.cy,r.h*.9,'#8ad0ff');sparks(r.cx+r.w*.3,r.cy,'#bfe6ff',6);shake(3,160)}
function shieldFx(){const k=$('sKai');if(!k)return;const r=rectIn(k);addFx('shield','left:'+r.cx+'px;top:'+r.cy+'px;width:'+r.h*.95+'px;height:'+r.h*.95+'px','',650)}
function auraFx(col){const k=$('sKai');if(!k)return;const r=rectIn(k);col=col||'#ffd45e';lightAt(r.cx,r.y+r.h,col,1,700);ringFx(r.cx,r.cy,r.h*.8,col);for(let i=0;i<8;i++)setTimeout(()=>{const e=addFx('spark','left:'+(r.x+Math.random()*r.w)+'px;top:'+(r.y+r.h*.9)+'px;--c:'+col,'',800);e.animate([{transform:'translateY(0)',opacity:1},{transform:'translateY(-'+(r.h*.8)+'px)',opacity:0}],{duration:700,fill:'forwards'})},i*45)}
// layered parallax field: art pixels on a 156-wide grid (--u = one art pixel)
let plxT=null,plxK=0,plxC=null;
// camera follows Kai's lunge: tx,ty = Kai displacement in px, D = lunge duration, S1 = time share to reach the target
function plxCam(tx,ty,D,S1){plxC={t0:performance.now(),tx,ty,D,S1}}
const easeO=u=>1-(1-u)*(1-u);
function plxOn(){return OPT.motion!==false&&!/[?&]pl=0/.test(location.search)}
function plxBuild(el,set,dark){const boss=set==='boss',d=ASSET+({field:'pl/',boss:'pl_boss/',mine:'pl_mine/',forest:'pl_forest/',sky:'pl_sky/'})[set];el.classList.add('plx');el.classList.toggle('boss',boss);['mine','forest','sky'].forEach(c=>el.classList.toggle(c,set===c));el.classList.toggle('dark',!!dark);el.innerHTML='<i class="pl sky"></i><img class="pl cl" src="'+d+'clouds.png'+AV+'" alt=""><img class="pl fl" src="'+d+'floor.png'+AV+'" alt=""><img class="pl ar" src="'+d+'arch.png'+AV+'" alt=""><img class="pl pr" src="'+d+'props.png'+AV+'" alt=""><i class="pl ray"></i>';
  let f=$('bFg');if(!f){f=document.createElement('div');f.id='bFg';f.className='bfg';$('foes').after(f)}f.classList.toggle('boss',boss||!!dark);f.innerHTML='<img class="pl fg" src="'+d+'fg.png'+AV+'" alt="">'+Array.from({length:9},(_,i)=>'<i class="mote" style="left:'+(8+i*10.5)+'%;top:'+(20+(i*37)%55)+'%;animation-delay:-'+(i*1.3).toFixed(1)+'s;animation-duration:'+(6+(i%4)*1.5)+'s"></i>').join('');f.hidden=false;
  cancelAnimationFrame(plxT);const L=[...el.querySelectorAll('.pl'),f.querySelector('.fg')],D=[.15,.25,1,.45,1.15,.6,2.2];const t0=performance.now();
  const tick=t=>{if(!el.isConnected||!el.classList.contains('plx')||cur!=='vBattle'){plxT=null;return}const s=(t-t0)/1000;plxK*=.9;let ph=0,C=plxC;if(C){const u=(t-C.t0)/C.D;if(u>=1)plxC=C=null;else ph=u<C.S1?easeO(u/C.S1):u<.6?1:1-easeO((u-.6)/.4)}
    const sx=Math.sin(s*.45)*3,sy=Math.cos(s*.33)*1.5,cd=(s*.6)%40;
    L.forEach((e,i)=>{const d=D[i],cx=C?-C.tx*.07*d*ph:0,cy=C?-C.ty*.05*d*ph:0;const z=1+plxK*.05*d+ph*.07*Math.min(d,1.6);e.style.transform='translate('+(sx*d+cx+(i===1?cd*-1:0))+'px,'+(sy*d+cy+plxK*4*d)+'px) scale('+z+')'});
    if(plxOn())plxT=requestAnimationFrame(tick);else plxT=null};if(plxOn())plxT=requestAnimationFrame(tick)}
// Kai's scarf tail: 꼬리를 지운 몸통 위에 따로 그린 꼬리를 얹은 6프레임(kb_<pose>_f0~5, tools/scarf/build.py로 생성)을 돌려 펄럭이게 한다
let scarfT=null;
function scarfStart(){clearInterval(scarfT);let k=0;const pre={};['idle','atk','hurt','win'].forEach(p=>{for(let i=0;i<6;i++){const im=new Image();im.src=ASSET+'kb_'+p+'_f'+i+'.png'+AV;pre[p+i]=im}});
  scarfT=setInterval(()=>{const e=$('sKai');if(!e||!e.isConnected||cur!=='vBattle'){clearInterval(scarfT);scarfT=null;return}if(OPT.motion===false)return;
    const m=e.src.match(/kb_(idle|atk|hurt|win)(?:_f\d)?\.png/);if(!m)return;k=(k+1)%6;const im=pre[m[1]+k];if(im&&im.complete&&im.naturalWidth)e.src=im.src},110)}
function plxKick(n){plxK=Math.min(1.6,plxK+(n||1))}
function bgArt(k){const el=$('bBg');el.innerHTML='';el.classList.remove('plx','boss','mine','forest','sky','dark');const fg=$('bFg');if(fg)fg.hidden=true;const bb=k==='boss'||k==='mid';if(!/[?&]pl=0/.test(location.search)){if(chOf().bg!=='field')plxBuild(el,chOf().bg,bb);else plxBuild(el,bb?'boss':'field');return}const im=new Image();im.alt='';im.className='art';im.src=ASSET+((k==='boss'||k==='mid')?'bg_boss1.png':'bg_field1.png');im.onerror=()=>{im.onerror=null;im.src=ASSET+'bg_battle1.webp'};el.appendChild(im)}
const ROLL={1:[.5,'빗나감…','#9aa8c8'],2:[1,'보통','#fff'],3:[1,'보통','#fff'],4:[1.25,'좋아!','#bfe6ff'],5:[1.5,'강타!','#ffe27a'],6:[2,'치명타!!','#ffd45e']};
function dieUI(){if(!B)return;const e=$('dieBox'),m=B.dieMod||0;e.querySelector('b').innerHTML=B.adv?'🍀':m?'+'+m:face(5);e.className='die'+(B.adv||m?' d5 pulse':'');
  $('dieTxt').innerHTML=B.adv||m?'<b>다음 주사위</b><br>'+(B.adv?'두 번 던져 높은 눈':'')+(B.adv&&m?', ':'')+(m?'눈 +'+m:''):'<b>🎲 공격 주사위</b><br>1 ×0.5 · 4 ×1.25 · 5 ×1.5 · 6 ×2'}
// player throws the die: swipe up or tap
const PIPS={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
function face(n){return '<i class="pips p'+n+'">'+[0,1,2,3,4,5,6,7,8].map(k=>'<u'+(PIPS[n].includes(k)?' class="on"':'')+'></u>').join('')+'</i>'}
const tok=(v)=>{tone(260+Math.random()*80,.05,'triangle',.06*(v||1),.6);tone(120,.04,'square',.03*(v||1),.5)};
// 3D die: 6 faces on a CSS cube. opposite faces sum to 7. ORI = cube rotation (X,Y) that brings face n to the front
const ORI={1:[0,0],2:[-90,0],3:[0,-90],4:[0,90],5:[90,0],6:[0,180]};
function cube3d(b){if(!b.querySelector('.cube'))b.innerHTML='<i class="cube">'+[1,2,3,4,5,6].map(n=>'<i class="fc f'+n+'">'+face(n)+'</i>').join('')+'</i>';const c=b.querySelector('.cube');c.R=c.R||[0,0];return c}
// rotate to face n. spin=[full turns X, full turns Y]
function orient(b,n,dur,spin,ease){const c=cube3d(b),[x,y]=ORI[n],[cx,cy]=c.R,sx=(spin&&spin[0])||0,sy=(spin&&spin[1])||0;
  const tx=x+360*(Math.round((cx-x)/360)+sx),ty=y+360*(Math.round((cy-y)/360)+sy);c.R=[tx,ty];const to='rotateX('+tx+'deg) rotateY('+ty+'deg)';
  if(c.A)c.A.cancel();if(dur){c.A=c.animate([{transform:'rotateX('+cx+'deg) rotateY('+cy+'deg)'},{transform:to}],{duration:dur,easing:ease||'cubic-bezier(.2,.6,.3,1)'})}c.style.transform=to}
function shadow(o,h,dur){const s=o.querySelector('.dsh');if(s)s.animate(h.map(v=>({transform:'scale('+(1-v*.006)+')',opacity:Math.max(.15,.55-v*.003)})),{duration:dur,easing:'cubic-bezier(.3,.7,.6,1)'})}
function tumble(o,b,steps,cb){let i=0;const run=()=>{if(i>=steps.length){cb();return}const [delay,h,r]=steps[i++];tok(Math.max(.4,h/40));
  b.animate([{transform:'translateY(0) rotate(0)'},{transform:'translateY(-'+h+'px) rotate('+r/2+'deg)',offset:.45},{transform:'translateY(0) rotate(0)'}],{duration:delay,easing:'ease-out'});shadow(o,[0,h,0],delay);setTimeout(run,delay)};run()}
function throwDie(title,cb){const o=$('bigDie');if(!o.querySelector('.dsh'))o.querySelector('b').insertAdjacentHTML('afterend','<i class="dsh"></i>');const b=o.querySelector('b'),hint=o.querySelector('span');hint.textContent=title+' · 위로 쓸거나 탭해서 던지기!';
  o.className='bigdie ready';const c=cube3d(b);c.R=[-18,22];c.style.transform='rotateX(-18deg) rotateY(22deg)';let p0=null,thrown=false;
  const land=(n,pw,after)=>{o.className='bigdie fly';const H=-(110+pw*150),D=420+pw*160,k=3+Math.round(pw*2),steps=[];
    b.animate([{transform:'translateY(0) scale(1)'},{transform:'translateY('+H+'px) scale(.8)',offset:.5},{transform:'translateY(0) scale(1)'}],{duration:D,easing:'cubic-bezier(.3,.7,.6,1)'});shadow(o,[0,-H,0],D);
    for(let q=0;q<k;q++)steps.push([110+q*55,Math.max(6,34-q*9),(q%2?1:-1)*Math.max(4,18-q*5)]);steps.push([260,0,0]);
    const T=D+steps.reduce((a,s)=>a+s[0],0);orient(b,n,T,[2+Math.round(pw*2)+ri(0,1),3+Math.round(pw*2)+ri(0,1)],'cubic-bezier(.15,.55,.25,1)');
    setTimeout(()=>tumble(o,b,steps,after),D)};
  const go=pw=>{if(thrown)return;thrown=true;B.ffUsed=0;o.onpointerdown=o.onpointerup=null;SFX.sel();buzz(15);hint.textContent='';
    let n=ri(1,6);const adv=B.adv;if(adv){B.adv=0}const mod=B.dieMod||0;B.dieMod=0;
    const settle=n=>{const fin=Math.min(6,n+mod);const show=()=>{const R=ROLL[fin];o.className='bigdie land'+(fin>=5?' hi':fin===1?' lo':'');hint.textContent=(fin!==n?n+' +'+(fin-n)+' → ':'')+fin+' · '+R[1];(fin>=5?SFX.crit:SFX.sel)();if(fin>=5)buzz([20,20,40]);
        setTimeout(()=>{o.className='bigdie hide';dieUI();if(B)cb(fin)},fin>=5?800:560)};
      if(fin!==n){setTimeout(()=>{orient(b,fin,320,null,'ease-out');b.animate([{transform:'scale(1)'},{transform:'scale(1.3)'},{transform:'scale(1)'}],{duration:320});hint.textContent='🔮 눈 +'+mod;setTimeout(show,320)},300)}else show()};
    const second=n1=>{if(adv){const n2=ri(1,6);hint.textContent='🍀 한 번 더!';setTimeout(()=>land(n2,.4,()=>{const best=Math.max(n1,n2);hint.textContent='🍀 '+n1+' / '+n2+' → '+best;if(best!==n2)orient(b,best,300,null,'ease-out');setTimeout(()=>fire(best),450)}),350)}else fire(n1)};
    const fire=n=>{if(n===1&&B.dieRe>0){B.dieRe--;o.className='bigdie land lo';hint.textContent='🎲 강철 주사위! 1은 무효, 다시 던져요 (남은 '+B.dieRe+')';SFX.coin&&SFX.coin();buzz(30);blog('🎲 강철 주사위 발동: 1 다시 굴림','die');setTimeout(()=>{const n3=ri(1,6);land(n3,.45,()=>settle(n3))},900);return}if(n===1&&S.relics.includes('firefly')&&!B.ffUsed){B.ffUsed=1;o.className='bigdie land lo';hint.innerHTML=relIco('firefly')+' 반딧불 병 발동! 1은 무효, 다시 던져요';o.classList.add('relon');SFX.coin&&SFX.coin();buzz(30);
        setTimeout(()=>{o.classList.remove('relon');const n3=ri(1,6);land(n3,.45,()=>settle(n3))},1100)}else settle(n)};
    land(n,pw,()=>second(n))};
  o.onpointerdown=e=>{e.preventDefault();p0={y:e.clientY,t:performance.now()}};
  o.onpointerup=e=>{if(!p0){go(.3);return}const dy=p0.y-e.clientY,dt=Math.max(30,performance.now()-p0.t);const pw=Math.max(0,Math.min(1,dy/dt*1.2));p0=null;go(dy>15?Math.max(.35,pw):.3)};
  throwDie.auto=()=>go(.5)}
function autoEnd(){if(!B||busy||gz)return;if(B.hand.some(c=>CARDS[c.id].c<=B.p.energy))return;toast('쓸 수 있는 카드가 없어 턴을 마쳐요');setTimeout(()=>{if(B&&!busy&&!gz&&$('dlg').classList.contains('hide'))endTurn()},700)}
function quakeFx(T){const k=$('sKai');if(!k)return;const kr=rectIn(k),fs=T&&T.el&&T.el.querySelector('.fs'),fr=fs?rectIn(fs):rectIn(null);const x0=kr.cx,y0=kr.y+kr.h*.95,x1=fr.cx,y1=fr.y+fr.h;let pts=[];for(let i=0;i<=10;i++){const t=i/10;pts.push((x0+(x1-x0)*t+(i%2?8:-8)*(i&&i<10?1:0))+','+(y0+(y1-y0)*t))}
  addFx('crack','left:0;top:0;width:100%;height:100%','<svg width="100%" height="100%"><polyline points="'+pts.join(' ')+'" fill="none" stroke="#ffb060" stroke-width="7" stroke-linejoin="bevel"/><polyline points="'+pts.join(' ')+'" fill="none" stroke="#fff6d0" stroke-width="2.5" stroke-linejoin="bevel"/></svg>',900);
  for(let i=0;i<10;i++)setTimeout(()=>{const t=Math.random(),x=x0+(x1-x0)*t,y=y0+(y1-y0)*t;sparks(x,y,'#8a6a4a',3,.9);sparks(x,y,'#ffb060',2,.6)},i*30);
  ringFx(x1,y1,fr.w*1.6,'#ffb060');shake(14,420);addFx('wflash','opacity:.6','',300)}
function attackAnim(T,impact,done,ult){const al=B&&B.actor&&$('sAlly'),A=al&&ALLY[B.ally],k=al||$('sKai'),sh=al?$('sAllySh'):$('sKaiSh');if(B)B.actor=null;if(ult&&B&&B.ally)allyPose(500);if(!k||!B){impact();done();return}
  const kr=rectIn(k);let tx,ty;if(T&&T.el&&!T.dead){const fr=rectIn(T.el.querySelector('.fs')||T.el);tx=fr.cx-kr.cx;ty=(fr.y+fr.h*1.04)-(kr.y+kr.h)}else{tx=kr.pw*.52-kr.cx;ty=kr.ph*.5-(kr.y+kr.h)}ty=Math.max(ty,kr.ph*.6-(kr.y+kr.h));
  clearTimeout(kaiPose.t);SFX.sel();const D=ult?700:600,S1=.24;plxCam(tx,ty,D,S1);orbit3d(tx>=0?1:-1,D,S1,T,ult);
  const kf=[{transform:'none'},{transform:'translate('+tx*.08+'px,6px) scale(1.02)',offset:.05},{transform:'translate('+tx*.6+'px,'+ty*.6+'px) scale(.8)',offset:S1*.7},{transform:'translate('+tx+'px,'+ty+'px) scale(.68)',offset:S1},{transform:'translate('+tx+'px,'+ty+'px) scale(.68)',offset:.6},{transform:'translate('+tx*.25+'px,'+ty*.25+'px) scale(.92)',offset:.84},{transform:'none'}];
  k.animate(kf,{duration:D,easing:'ease-in-out'});if(sh)sh.animate(kf,{duration:D,easing:'ease-in-out'});
  for(let i=0;i<4;i++)setTimeout(()=>sparks(kr.cx+tx*i/5,kr.y+kr.h*.97+ty*i/5,'#e8dcc0',3,.4),i*35);
  setTimeout(()=>{k.src=ASSET+(A?A.atk:'kb_atk')+'.png'+AV},D*S1-40);
  setTimeout(()=>{if(!B){done();return}impact();renderB()},D*S1);
  setTimeout(()=>{if(k.isConnected)k.src=ASSET+(A?A.idle:'kb_idle')+'.png'+AV},D*.66);setTimeout(()=>setTimeout(done,Math.max(0,((B&&B.hitN)||1)-1)*110+60),D)}
// 공격 때 장면 전체를 살짝 비틀어(요·롤) 레이어 시차와 함께 입체감을 낸다. 카이는 몸을 틀고, 맞은 몹은 뒤로 젖혀진다
function orbit3d(dir,D,S1,T,ult){if(!OPT.motion||/[?&]pl=0/.test(location.search))return;const v=$('vBattle');v.classList.add('orb3');clearTimeout(orbit3d.t);orbit3d.t=setTimeout(()=>v.classList.remove('orb3'),D+40);
  const A=(ult?9:6.5)*dir,Rl=-1.6*dir,ax='0 '+A+' '+Rl+' ',ang=Math.hypot(A,Rl),o=[0,S1,.6,1];
  const kf=o.map((t,i)=>({offset:t,rotate:ax+(i===1||i===2?ang:0)+'deg',scale:i===1||i===2?'1.07':'1'}));kf.splice(3,0,{offset:.8,rotate:ax+(ang*.3)+'deg',scale:'1.02'});
  ['bBg','stage','foes','bFg','pops'].forEach(id=>{const e=$(id);if(e&&!e.hidden)e.animate(kf,{duration:D,easing:'ease-in-out'})});
  const k=$('sKai');if(k)k.animate([{rotate:'0 1 0 0deg'},{rotate:'0 1 0 '+(-22*dir)+'deg',offset:S1},{rotate:'0 1 0 '+(-18*dir)+'deg',offset:.6},{rotate:'0 1 0 0deg'}],{duration:D,easing:'ease-in-out'});
  const fs=T&&T.el&&T.el.querySelector('.fs');if(fs)setTimeout(()=>fs.animate([{rotate:'0 1 0 0deg'},{rotate:'0.3 1 0 '+(38*dir)+'deg',offset:.25},{rotate:'0 1 0 '+(-8*dir)+'deg',offset:.65},{rotate:'0 1 0 0deg'}],{duration:420,easing:'ease-out'}),D*S1)}
function foeLunge(f,impact){const el=f.el,fs=el&&el.querySelector('.fs'),k=$('sKai');if(!fs||!k){impact();return}const fr=rectIn(fs),kr=rectIn(k);const dx=(kr.cx-fr.cx)*.75,dy=Math.max(10,(kr.y+kr.h*.6)-(fr.y+fr.h));
  el.animate([{transform:'translateX(-50%)'},{transform:'translateX(-50%) translateY(-8px)',offset:.14},{transform:'translateX(-50%) translateY(-8px)',offset:.31},{transform:'translateX(calc(-50% + '+dx+'px)) translateY('+dy+'px) scale(1.3)',offset:.46},{transform:'translateX(calc(-50% + '+dx+'px)) translateY('+dy+'px) scale(1.3)',offset:.6},{transform:'translateX(-50%)'}],{duration:680,easing:'ease-in-out'});
  {const sp=spx(f);if(sp)sp.pose('atk')}setTimeout(impact,320)}
// 필살기 컷인 영상(u_<id>.mp4). 전투 시작 때 미리 받아 두고, 재생이 안 되면 같은 자리의 정지 그림이 보인다
const ULT_VID={u_tempest:1,u_fang:1,u_forge:1},ultV={};
function ultVid(d){if(!d||!ULT_VID[d.img]||OPT.motion===false)return null;let v=ultV[d.img];if(!v){v=document.createElement('video');v.muted=true;v.defaultMuted=true;v.playsInline=true;v.setAttribute('playsinline','');v.setAttribute('muted','');v.preload='auto';v.poster=ASSET+d.img+'.webp'+AV;v.src=ASSET+d.img+'.mp4'+AV;v.load();ultV[d.img]=v}return v}
function ultimate(c,d,T,done){const u=$('ult');SFX.boss();buzz([40,30,90]);$('ultArt').innerHTML='';const im=new Image();im.alt='';im.src=ASSET+(d.imgf||d.img+'.webp');im.onerror=()=>{im.onerror=null;im.src=ASSET+(d.all?'p_scarf.webp':'p_kai.webp')};$('ultArt').appendChild(im);
  const v=ultVid(d);u.classList.toggle('vid',!!v);if(v){try{v.currentTime=0}catch(e){}v.playbackRate=1.25;$('ultArt').appendChild(v);const pr=v.play();if(pr&&pr.catch)pr.catch(()=>{})}const UT=v?2650:1450;
  $('ultName').textContent=d.n;const sx=$('ultSfx');sx.textContent=d.sfx;u.classList.remove('hide','go');void u.offsetWidth;u.classList.add('go');sx.classList.remove('show');void sx.offsetWidth;sx.classList.add('show');
  setTimeout(()=>{u.classList.add('hide');if(!B){done();return}B.hitN=0;B.ultFx=d.quake?'quake':d.all?'tempest':'fang';
    const fin=()=>{if(B)B.ultFx=null;done()};
    if(d.quake){attackAnim(T,()=>{quakeFx(T);d.f(c.u,T)},fin,true)}
    else if(d.all){attackAnim(null,()=>{const r=rectIn(null);addFx('whirl','left:'+(r.pw*.68)+'px;top:'+(r.ph*.62)+'px;width:'+r.pw*.8+'px;height:'+r.pw*.8+'px','',900);d.f(c.u,T)},fin,true)}
    else attackAnim(T,()=>{const r=rectIn(null);addFx('beam','top:'+(T&&T.el?rectIn(T.el.querySelector('.fs')).cy:r.ph*.6)+'px','',700);addFx('wflash','','',400);d.f(c.u,T)},fin,true)},UT)}

// ---------- battle render
let tt=0;
function renderB(){if(!B)return;tick();const p=B.p;
  S.hp=Math.max(0,S.hp);$('pHpBar').style.width=(S.hp/S.max*100)+'%';$('pHpTxt').textContent=S.hp+'/'+S.max;$('pBlk').textContent=p.block||'';$('pBlk').classList.toggle('on',p.block>0);
  hpCls($('pHpB'),S.hp,S.max);$('vBattle').classList.toggle('low',S.hp>0&&S.hp<=S.max*.25);incoming();
  $('pSt').innerHTML=stTxt(p.st);$('orb').textContent=p.energy+'/3';$('orb').classList.toggle('zero',p.energy<=0);$('endT').disabled=busy;{const ub=$('ultB');if(B.ultId){ub.classList.remove('hide');ub.style.setProperty('--g',B.ug+'%');ub.classList.toggle('full',B.ug>=100)}else ub.classList.add('hide')}$('pDraw').innerHTML=ICO('deck')+B.draw.length;$('pDisc').innerHTML=ICO('disc')+B.disc.length;
  const fi=[...$('hand').children].indexOf(document.activeElement);$('hand').innerHTML=B.hand.map((c,i)=>cardHTML(c,i,'',(CARDS[c.id].c>p.energy?' no':'')+(tgtCard===i?' sel':''))).join('');fanHand();if(fi>=0&&$('hand').children.length)$('hand').children[Math.min(fi,$('hand').children.length-1)].focus({preventScroll:true});
  renderFoes();preview(tgtCard!=null?B.hand[tgtCard]:null);
}
// 이번 적 턴에 받을 피해: 방어를 뺀 값을 체력 바에 줄무늬로 미리 깎아 보여 준다
function incoming(){const a=alive().map(foeDmg).reduce((x,y)=>x+y,0),net=Math.max(0,a-B.p.block),e=$('pInc'),g=$('pHpGh');
  e.className='inc'+(a?' on'+(net>=S.hp?' dead':net?'':' safe'):'');e.innerHTML=a?ICO('sword')+a+(net>=S.hp?'<b>쓰러질 수 있어요</b>':net?'<b>체력 -'+net+'</b>':'<b>모두 막음</b>'):'';
  e.setAttribute('aria-label',a?'적 공격 합계 '+a+', 받을 피해 '+net+', 주사위에 따라 달라짐':'');g.hidden=!net;const n=Math.min(net,S.hp);g.style.cssText='left:'+(S.hp-n)/S.max*100+'%;width:'+n/S.max*100+'%'}
// 카드를 고르거나 끌고 있을 때 적마다 들어갈 피해를 보여 준다
function preview(c){if(!B)return;B.foes.forEach(f=>{const pv=f.el&&f.el.querySelector('.pv');if(!pv)return;const g=f.el.querySelector('.fhp u'),d=c&&!f.dead?cardDmg(c,f):null;
  if(d==null){pv.className='pv';g.hidden=true;return}const n=Math.min(d,f.hp);pv.className='pv on'+(d>=f.hp?' kill':'');pv.textContent=d>=f.hp?'처치 '+d:'-'+d;g.hidden=!n;g.style.cssText='left:'+(f.hp-n)/f.max*100+'%;width:'+n/f.max*100+'%'})}
const SLOT=[[[56,54]],[[36,55],[70,48]],[[24,55],[52,46],[79,55]],[[18,55],[40,45],[62,55],[85,45]],[[14,56],[32,45],[50,56],[68,45],[87,56]]];
const BOSS_XY=[60,58],BSLOT=[[18,47],[83,49],[33,38],[78,36]];
// 조명이 들어간 아군(카이, 함께 온 세라)
const actors=()=>['sKai','sAlly'].map(id=>$(id)).filter(e=>e&&e.spx).map(e=>e.spx);
const spx=f=>{const e=f&&f.el&&f.el.querySelector('.fs');return e&&e.spx};
// 전투 장면 이름(SPX 조명 세트)과, #pops 좌표에 빛을 켜는 도우미
const sceneSet=()=>{const b=chOf().bg;return b!=='field'?b:B&&(B.kind==='boss'||B.kind==='mid')?'boss':'field'};
function lightAt(x,y,col,p,ms){const r=$('pops').getBoundingClientRect();SPX.light(r.left+x,r.top+y,col,p,ms)}
function foeXY(i){const n=Math.min(5,B.foes.length),bi=B.foes.findIndex(f=>FOES[f.k].boss);if(bi<0){const s=SLOT[n-1];return s[Math.min(i,s.length-1)]}if(i===bi)return BOSS_XY;const m=i<bi?i:i-1;return BSLOT[Math.min(m,BSLOT.length-1)]}
function renderFoes(){const host=$('foes');B.foes.forEach((f,i)=>{
  if(!f.el){const el=document.createElement('button');el.className='foe';el.dataset.i=i;el.innerHTML='<span class="lab"><span class="tga"></span><span class="pv"></span><span class="intent"></span><span class="hrow"><span class="blk"></span><span class="fhp"><i></i><u hidden></u><em></em></span></span><span class="fst"></span></span>';el.appendChild(SPX.mount(sprImg(FIMG[f.k],sprOf(FOES[f.k].spr),'fs'),f.k,sceneSet()));host.appendChild(el);f.el=el}
  const el=f.el;if(f.dead){if(!el.classList.contains('die')){el.classList.add('die');const big=!!f.boss,ms=SPX.shatter(el.querySelector('.fs'),big);if(ms)el.classList.add('brk');if(ms&&big){$('vBattle').classList.remove('rage');actors().forEach(a=>a.rage=0);addFx('wflash','opacity:.7','',350);shake(14,420);buzz([40,30,80])}setTimeout(()=>el.remove(),ms||600)}return}
  const sp=spx(f);if(sp){sp.guard=f.block>0;if(f.boss&&!sp.rage&&f.hp<=f.max/2){sp.rage=1;actors().forEach(a=>a.rage=1);$('vBattle').classList.add('rage');setTimeout(()=>{if(!B||f.dead)return;sp.pose('roar');const r=rectIn(el);lightAt(r.cx,r.y+r.h,'#ff4a5a',1.3,900);shake(6,400)},420)}}
  const [x,y]=foeXY(i),h=FSZ[f.k]||32;Object.assign(el.style,{left:x+'%',bottom:(100-y)+'%',height:h+'%',zIndex:Math.round(y)});el.classList.toggle('tg',tgtCard!=null);
  const it=f.wake?{t:'wake'}:intentOf(f),lab=f.wake?ICO('sleep')+'<small>준비 중</small>':it.t==='atk'?ICO('sword')+(it.n+(f.st.str||0))+(it.times?'×'+it.times:'')+(it.poison?ICO('poison')+it.poison:'')+(it.weak?ICO('weak')+it.weak:''):it.t==='def'?ICO('shield')+'<small>방어</small>':it.t==='buff'?ICO('str')+'<small>강화</small>':it.t==='summon'?ICO('horn')+'<small>부하 호출</small>':'';
  const ie=el.querySelector('.intent');ie.innerHTML=lab;el.setAttribute('aria-label',f.n+', '+foeSay(f)+', HP '+Math.max(0,f.hp)+'/'+f.max);ie.className='intent i-'+it.t;el.querySelector('.fhp i').style.width=(Math.max(0,f.hp)/f.max*100)+'%';el.querySelector('.fhp em').textContent=Math.max(0,f.hp)+'/'+f.max;const fb=el.querySelector('.blk');fb.textContent=f.block||'';fb.classList.toggle('on',f.block>0);el.querySelector('.fst').innerHTML=stTxt(f.st)})}
// 적을 그냥 누르면 다음 행동을 글로 풀어 준다
function foeSay(f){const it=intentOf(f);if(f.wake)return '이번 턴은 쉬어요';if(it.t==='atk'){const b=it.n+(f.st.str||0),t=it.times||1;return '공격 '+b+(t>1?' ×'+t:'')+' (주사위에 따라 '+Math.round(b*.5)*t+'~'+b*2*t+')'+(it.poison?', 독 '+it.poison:'')+(it.weak?', 약화 '+it.weak:'')}return it.t==='def'?'방어 +'+it.n:it.t==='buff'?'힘 +'+it.str:'부하를 불러요'}
function fx(el,cls,ms){if(!el)return;el.classList.remove(cls);void el.offsetWidth;el.classList.add(cls);setTimeout(()=>el.classList.remove(cls),ms||450)}
function kaiPose(p,ms){const k=$('sKai');if(!k)return;k.src=ASSET+'kb_'+p+'.png'+AV;k.dataset.pose=p;fx(k,'p-'+p,ms||420);clearTimeout(kaiPose.t);kaiPose.t=setTimeout(()=>{k.src=ASSET+'kb_idle.png'+AV;k.dataset.pose='idle'},ms||420)}
function allyPose(ms){const a=$('sAlly');if(!a||!B||!B.ally)return;const A=ALLY[B.ally];a.src=ASSET+A.atk+'.png'+AV;fx(a,'cheer',ms);clearTimeout(allyPose.t);allyPose.t=setTimeout(()=>{if(a.isConnected)a.src=ASSET+A.idle+'.png'+AV},ms)}
function mochiCheer(){const m=$('sMochi');if(!m)return;m.src=ASSET+'mb_cheer.png';fx(m,'cheer',700);clearTimeout(mochiCheer.t);mochiCheer.t=setTimeout(()=>{m.src=ASSET+'mb_fly.png'},800)}
const STL={str:['str','힘','공격 피해 +N'],weak:['weak','약화','주는 피해 25% 감소 (N턴)'],vuln:['vuln','취약','받는 피해 50% 증가 (N턴)'],poison:['fire','화상','턴 시작에 N 피해, 1씩 감소'],thorns:['thorns','가시','공격하면 N 피해를 되받음'],thornT:['thorns','반격','이번 턴 공격받으면 N 반사'],plate:['shield','결의','턴마다 방어 N'],poisonMe:['poison','독','턴 시작에 N 피해, 1씩 감소'],enNext:['bolt','충전','다음 턴 에너지 +N'],jinx:['jinx','불운','주사위를 두 번 굴려 낮은 눈을 씀 (N턴)']};
function stTxt(st){return Object.keys(STL).filter(k=>st[k]).map(k=>'<i class="s-'+k+'" data-k="'+k+'">'+ICO(STL[k][0])+'<b>'+st[k]+'</b></i>').join('')}
function pop(t,txt,col){const el=document.createElement('div');el.className='pop';el.textContent=txt;el.style.color=col;
  if(t==='me'){el.style.left='36%';el.style.top='52%'}else{const i=B?B.foes.indexOf(t):0,[x,y]=foeXY(Math.max(0,i));el.style.left=x+'%';el.style.top=Math.max(8,y-(FSZ[t.k]||32)-6)+'%'}
  $('pops').appendChild(el);setTimeout(()=>el.remove(),800)}
function fanHand(){const h=$('hand'),cs=[...h.children],n=cs.length;if(!n)return;if(!h.clientWidth){requestAnimationFrame(fanHand);return}const W=h.clientWidth,cw=cs[0].offsetWidth||110,step=n>1?Math.min(cw*.8,(W-cw-58)/(n-1)):0,sp=n>1?Math.min(5,20/(n-1)):0;
  cs.forEach((c,i)=>{const k=i-(n-1)/2,sel=c.classList.contains('sel');c.style.left='calc(50% + '+(k*step)+'px)';c.style.zIndex=sel?50:10+i;c.style.transform='translateX(-50%) translateY('+(sel?-30:k*k*4)+'px) rotate('+(sel?0:k*sp)+'deg)'});
  if(B&&B.dealAnim){B.dealAnim=false;const pr=$('pDraw').getBoundingClientRect(),f0=B.dealFrom||0;cs.forEach((c,i)=>{if(i<f0)return;i-=f0;const r=c.getBoundingClientRect();const dx=pr.left-r.left-r.width/2,dy=pr.top-r.top;c.animate([{transform:'translate('+dx+'px,'+dy+'px) scale(.3) rotate(-30deg)',opacity:0},{opacity:1,offset:.3},{transform:c.style.transform}],{duration:420,delay:i*90,easing:'cubic-bezier(.2,.8,.3,1)',fill:'backwards'});setTimeout(()=>SFX.sel(),i*90)})}}
window.addEventListener('resize',()=>{if(B)fanHand()});
const KW={'취약':'받는 피해 50% 증가','약화':'주는 피해 25% 감소','화상':'턴마다 피해, 1씩 감소','독':'턴마다 피해, 1씩 감소','방어':'이번 턴 받는 피해를 막아줌','힘':'공격 피해 증가','소멸':'쓰면 이번 전투에서 사라짐','필살기':'에너지 3을 모두 쓰는 강력한 기술'};
let lp=null,lpFired=false;
function showPrev(c){const d=CARDS[c.id];const kws=Object.keys(KW).filter(k=>(d.d(c.u)+(d.ult?'필살기':'')+(d.ex?'소멸':'')).includes(k));
  $('cprev').innerHTML='<div class="cpw">'+cardHTML(c,0,'',' big')+(kws.length?'<div class="kw">'+kws.map(k=>'<p><b>'+k+'</b> '+KW[k]+'</p>').join('')+'</div>':'')+'</div>';$('cprev').classList.remove('hide');buzz(12)}
function hidePrev(){$('cprev').classList.add('hide')}
$('hand').addEventListener('pointerdown',e=>{const c=e.target.closest('.card');if(!c||!B)return;lpFired=false;clearTimeout(lp);lp=setTimeout(()=>{lpFired=true;showPrev(B.hand[+c.dataset.i])},380)});
['pointerup','pointercancel','pointerleave'].forEach(t=>$('hand').addEventListener(t,()=>{clearTimeout(lp);if(lpFired)setTimeout(hidePrev,0)}));
$('hand').addEventListener('contextmenu',e=>e.preventDefault());
$('pSt').addEventListener('click',e=>{const i=e.target.closest('i');if(i&&STL[i.dataset.k])toast(STL[i.dataset.k][1]+': '+STL[i.dataset.k][2].replace('N',(B&&B.p.st[i.dataset.k])||''))});
// drag a card: target cards drop on a foe, others drop anywhere above the hand
let drag=null,dragDone=false;
const needsT=c=>{const d=CARDS[c.id];return d.t==='atk'&&!d.all||c.id==='expose'};
const foeAt=(x,y)=>{const e=document.elementFromPoint(x,y),f=e&&e.closest&&e.closest('#foes .foe');return f&&B&&B.foes[+f.dataset.i]&&!B.foes[+f.dataset.i].dead?f:null};
const dragHi=(f,on)=>{const was=document.querySelector('#foes .foe.dhov');document.querySelectorAll('#foes .foe').forEach(e=>{e.classList.toggle('dhov',e===f);if(on!=null)e.classList.toggle('tg',on)});aimAt(f);if(f&&f!==was){SFX.sel();buzz(8)}};
// 조준 표시: 드래그한 카드가 몹 위에 오면 스프라이트를 모서리 괄호로 감싼다
function aimAt(f){let r=$('aimR');const fs=f&&f.querySelector('.fs');if(!fs){if(r)r.classList.remove('on');return}if(!r){r=document.createElement('div');r.id='aimR';r.className='aim';r.innerHTML='<i></i><i></i><i></i><i></i><b>여기!</b>';$('pops').appendChild(r)}
  const q=rectIn(fs),pad=Math.max(6,q.w*.12);r.style.cssText='left:'+(q.x-pad)+'px;top:'+(q.y-pad)+'px;width:'+(q.w+pad*2)+'px;height:'+(q.h+pad*2)+'px';r.classList.add('on')}
// 카드가 작아지며 몹에게 빨려 들어간 뒤 cb 실행
let flying=false;
function flyCard(c,f,cb){const fs=f&&f.querySelector('.fs');if(!c||!fs||!OPT.motion){cb();return}flying=true;const a=c.getBoundingClientRect(),b=fs.getBoundingClientRect(),ex=b.left+b.width/2-(a.left+a.width/2),ey=b.top+b.height*.45-(a.top+a.height/2);
  const cur=c.style.transform||'translateX(-50%)';c.classList.add('drag','fly');c.style.zIndex=70;c.style.transformOrigin='50% 50%';
  const an=c.animate([{transform:cur,opacity:1},{transform:'translate('+ex*.45+'px,'+(ey*.45-26)+'px) '+cur+' scale(.72) rotate(-8deg)',opacity:1,offset:.45},{transform:'translate('+ex+'px,'+ey+'px) '+cur+' scale(.1) rotate(14deg)',opacity:.35}],{duration:280,easing:'cubic-bezier(.5,0,.75,.4)',fill:'forwards'});
  const end=()=>{flying=false;const q=rectIn(fs);ringFx(q.cx,q.cy,q.h*.9,'#ffd45e');fs.animate([{filter:'brightness(2.2)'},{filter:'none'}],{duration:220});cb()};an.onfinish=end}
$('hand').addEventListener('pointerdown',e=>{const c=e.target.closest('.card');if(!c||!B||busy||flying)return;drag={c,i:+c.dataset.i,x:e.clientX,y:e.clientY,on:false}});
addEventListener('pointermove',e=>{if(!drag||!B)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(!drag.on){if(Math.hypot(dx,dy)<12)return;drag.on=true;clearTimeout(lp);if(lpFired){lpFired=false;hidePrev()}if(tgtCard!=null){tgtCard=null;renderB()}const c=$('hand').children[drag.i];if(!c){drag=null;return}drag.c=c;drag.t=needsT(B.hand[drag.i]);c.classList.add('drag');c.style.zIndex=60;if(drag.t)dragHi(null,true);preview(B.hand[drag.i]);SFX.sel()}
  const c=drag.c;let f=null;if(drag.t){c.style.pointerEvents='none';f=foeAt(e.clientX,e.clientY);dragHi(f);c.classList.toggle('arm',!!f)}else c.classList.toggle('arm',dy<-80);
  c.style.transform='translateX(-50%) translate('+dx+'px,'+(dy-(f?c.offsetHeight*.5+26:0))+'px) scale('+(f?.48:.9)+')'});
const dragEnd=(e,ok)=>{if(!drag)return;const d=drag;drag=null;if(!d.on||!B)return;dragDone=true;setTimeout(()=>dragDone=false,0);
  const f=ok&&d.t?foeAt(e.clientX,e.clientY):null;if(!f)d.c.classList.remove('drag','arm');dragHi(null,false);preview(null);const up=ok&&e.clientY-d.y<-80;
  if(d.t&&f){const T=B.foes[+f.dataset.i];flyCard(d.c,f,()=>{if(B&&!T.dead)playCard(d.i,T);else renderB()})}else if(d.t&&up&&alive().length===1)playCard(d.i);else if(!d.t&&up)playCard(d.i);else{if(d.t&&up)toast('공격할 적 위에 놓으세요');renderB()}};
addEventListener('pointerup',e=>dragEnd(e,true));addEventListener('pointercancel',e=>dragEnd(e,false));
$('hand').addEventListener('click',e=>{if(flying)return;if(dragDone){dragDone=false;return}if(lpFired){lpFired=false;return}const c=e.target.closest('.card');if(!c||!B)return;const i=+c.dataset.i;if(tgtCard===i){tgtCard=null;renderB();return}SFX.sel();playCard(i)});
$('foes').addEventListener('click',e=>{const f=e.target.closest('.foe');if(!f||!B)return;if(B.foes[+f.dataset.i].dead||flying)return;if(tgtCard==null){const F=B.foes[+f.dataset.i];SFX.sel();toast(F.n+' · '+foeSay(F));return}const i=tgtCard,T=B.foes[+f.dataset.i];tgtCard=null;dragHi(null,false);flyCard($('hand').children[i],f,()=>{if(B&&!T.dead)playCard(i,T);else renderB()})});
$('endT').addEventListener('click',()=>endTurn());

// ---------- issen gauge
let gz=null;
function issen(T,u){busy=true;$('endT').disabled=true;throwDie('운명의 일섬',n=>{B.mult=null;const dmg=n*(3+u);blog('🎲 주사위 '+n,'die');B.baseTxt='주사위 '+n+'×'+(3+u);B.hitN=0;B.fxCol=n>=5?'#ffd45e':null;pop(T,n>=5?'운명의 '+n+'!':'🎲 '+n,n>=5?'#ffd45e':'#fff');
  attackAnim(T,()=>{hit(T,dmg);B&&(B.baseTxt=null)},()=>{B&&(B.fxCol=null);busy=false;renderB();setTimeout(()=>{if(!checkEnd())autoEnd()},150)})})}
function issenStop(){}
$('gauge').addEventListener('click',e=>{e.stopPropagation();issenStop()});

// ---------- loop
let last=performance.now();
function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;
  if(window.CART==='adv'){if(gz){gz.x+=gz.d*dt*gz.sp;if(gz.x>1){gz.x=1;gz.d=-1}if(gz.x<0){gz.x=0;gz.d=1}$('gN').style.left=gz.x*100+'%'}}
  requestAnimationFrame(loop)}
requestAnimationFrame(loop);

// ---------- entry
function start(){
  const r=load(KR);if(r&&r.map){S=r;showMap();return}
  const go=()=>pickRun(beginRun);
  if(!M.intro){M.intro=true;saveM();playCut(PAGES,go)}else go();
}
window.__adv={get B(){return B},get S(){return S},fight:(k,t)=>startBattle(k,t)};
window.CARTS.adv={label:'결정',a:()=>{if(!$('dlg').classList.contains('hide')){nextLine();return}if(!$('bigDie').classList.contains('hide')&&throwDie.auto){throwDie.auto();return}if(gz){issenStop();return}if(cur==='vCut'){cutNext();return}if(cur==='vBattle'&&B&&!busy)endTurn()},
 b:()=>{if(!$('panel').classList.contains('hide')&&$('pBody').querySelector('#pClose')){closePanel();return}if(S&&(cur==='vMap'||cur==='vBattle'))showDeck()},up:()=>{},down:()=>{},enter:()=>{if(!S&&!B)start();else if(S&&cur!=='vBattle'){const m=applyForge();if(cur==='vMap')hudMap();if(m)setTimeout(()=>toast(m),300)}},
 canLeave:()=>cur!=='vBattle',noLeave:()=>toast('전투가 끝나면 월드로 나갈 수 있어요')};
})();
