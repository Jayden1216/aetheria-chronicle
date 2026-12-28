(()=>{
const $=id=>document.getElementById(id);
const M=$('scrMenu');
const FUTURE=[{n:'바위 광산',s:'2장에서 개방',x:22.5,y:27.5,ch:2},{n:'보랏빛 숲',s:'3장에서 개방',x:88,y:47,ch:3},{n:'하늘 성',s:'최종장',x:58.5,y:10.5,ch:4}];
const rd=k=>{try{return JSON.parse(localStorage.getItem(k)||'{}')||{}}catch(e){return {}}};
const LTH=[10,21,30,50,70];
const CARTS_LIST=[
 {id:'adv',no:'MAIN',name:'용사의 모험',c:'#ffd45e',led:'#ffd45e',top:'AETHERIA · 용사의 모험',b:'덱'},
 {id:'sea',no:'01',name:'물빛 낚시',c:'#5ad0ff',led:'#5ad0ff',top:'AETHERIA · 물빛 낚시',b:'도감'},
 {id:'tower',no:'01',name:'등대 수련장',c:'#5ab0ff',led:'#5ab0ff',top:'AETHERIA · 등대 수련장',b:'기술'},
 {id:'fish',no:'02',name:'물빛 낚시 마을',c:'#4cc9f0',led:'#3bff9c',top:'AETHERIA · CART 02',b:'메뉴'},
 {id:'forge',no:'03',name:'브론의 대장간',c:'#ff8a3a',led:'#ff8a3a',top:'AETHERIA · 브론의 대장간',b:'장비'}
];
let sel=0,T={},F={};
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
function info(){
  T=rd('towerquest');F=rd('aetheria_fish');const X=rd('aetheria_forge'),own=X.own||{};
  const best=T.best||0,avail=LTH.filter(x=>best>=x).length,got=F.letters||0,dex=Object.keys(F.dex||{}).filter(k=>k!=='boot').length,b=F.b||{};
  const buffs=[b.pier&&'도시락',b.market&&'부적',b.light&&'등대 불빛',b.statue&&'동상의 축복',dex>=6&&'비늘 부적'].filter(Boolean);
  const gear=['dagger','frost','hero','shield','goldarm'].filter(k=>own[k]!=null).length,rod=['hook','line'].filter(k=>own[k]!=null).length;
  return {best,avail,got,dex,b,buffs,bosses:T.bosses||0,made:X.made||0,gear,rod};
}
function render(){
  const I=info();
  const sub={sea:'리나의 낚시터 · 도감 '+(()=>{const d=(rd('aeth_sea').dex)||{};return Object.keys(d).filter(k=>k!=='bottle').length})()+'/8',adv:(()=>{const m=rd('aeth_adv_meta');return m.clear4?'엔딩 달성':m.clear3?'제3장 클리어 · 최종장 개방':m.clear2?'제2장 클리어 · 3장 개방':m.clear1?'제1장 클리어 · 2장 개방':'제1장 초원의 층'})(),tower:(()=>{const t=rd('aeth_tower');return t.intro?'최고 '+(t.best||0)+'층':'기술 수련'})(),fish:'도감 '+I.dex+'/12 · 편지 '+I.got+'/5',forge:(()=>{const f=rd('aeth_forge'),n=Object.keys(f.own||{}).length;return f.intro?'장비 '+n+'/5 · 💰 '+(rd('aeth_sea').coins||0):'첫 제작 무료'})()};
  const PIN={adv:[50.5,45,'','시련의 탑'],tower:[18,44.5,'','서쪽 등대'],sea:[25,68,'','물빛 마을'],forge:[79,31.5,'','화산 기슭']};
  $('carts').innerHTML=CARTS_LIST.map((c,i)=>{const p=PIN[c.id];if(!p)return '';return '<button class="opt pin'+(c.id==='adv'?' main':'')+(!(window.READY||{})[c.id]?' lock':rd('aeth_seen_'+c.id).v?'':' new')+'" data-i="'+i+'" style="left:'+p[0]+'%;top:'+p[1]+'%;--c:'+c.c+'"><span class="pi"><img class="pimg" src="assets/ui/pin_'+c.id+'.png" alt="" onload="this.parentNode.classList.add(\'art\')" onerror="this.remove()">'+p[2]+'</span><span class="pn">'+(c.id==='adv'?'<span class="mq">★ 메인 퀘스트</span>':'')+esc(c.name)+'<small>'+esc(sub[c.id])+'</small></span></button>'}).join('');
  const AM=rd('aeth_adv_meta');
  $('carts').insertAdjacentHTML('beforeend',FUTURE.map(f=>f.ch&&AM['clear'+(f.ch-1)]?'<button class="pin ch" type="button" data-ch="'+f.ch+'" style="left:'+f.x+'%;top:'+f.y+'%;--c:#c99a5e"><span class="pi"><img class="pimg" src="assets/ui/pin_'+({2:'mine',3:'forest',4:'sky'})[f.ch]+'.png" alt="" onload="this.parentNode.classList.add(\'art\')" onerror="this.remove()"></span><span class="pn">'+esc(f.n)+'<small>'+(AM['clear'+f.ch]?(f.ch===4?'엔딩 달성':'제'+f.ch+'장 클리어'):(f.ch===4?'용사의 모험 최종장':'용사의 모험 제'+f.ch+'장'))+'</small></span></button>':'<button class="pin lock fut" type="button" data-fut="'+f.n+'" style="left:'+f.x+'%;top:'+f.y+'%;--c:#888"><span class="pi"></span><span class="pn">'+esc(f.n)+'<small>'+esc(f.s)+'</small></span></button>').join(''));
  $('wmCoin').innerHTML=ICO('coin')+(rd('aeth_sea').coins||0);
  {// 진행 중인 모험이 있으면 어디까지 갔는지 보여 주고, 없으면 다음 장으로 바로 보낸다
    const R=rd('aeth_adv_run'),run=R.map&&R.map.length,CN=['','제1장 초원의 층','제2장 바위 광산','제3장 보랏빛 숲','최종장 하늘 성'],nx=AM.clear4?0:AM.clear3?4:AM.clear2?3:AM.clear1?2:1,fl=run?((R.map.flat().find(n=>n.id===R.pos)||{}).f||0):0;
    $('links').innerHTML='<button class="wmGo" id="wmGo" type="button">'+(run?'모험 이어하기':nx===1?'모험 떠나기':nx?'다음 장으로 출정':'다시 출정하기')+'<small>'+(run?CN[R.ch||1]+' · '+(fl?fl+'층':'출발 전')+' · HP '+R.hp+'/'+R.max:nx?CN[nx]:'엔딩 달성 · 위험도를 올려 도전')+'</small></button>';
    $('wmGo').onclick=()=>{if(!run&&nx>1)window.ADV_CH=nx;start(CARTS_LIST.findIndex(c=>c.id==='adv'))}}if(0)$('links').innerHTML='<b>세계의 연결</b><br><span class="k">탑 → 마을</span> 편지 '+I.avail+'통이 바다로 떠내려옴<br><span class="k">마을 → 탑</span> '+(I.buffs.length?esc(I.buffs.join(', ')):'마을을 키우면 용사가 강해져요')+'<br><span class="k">대장간 → 탑·마을</span> '+(I.gear||I.rod?'장비 '+I.gear+'종, 낚싯대 +'+I.rod:'물고기 재료로 장비를 벼려요');
}
let msgT=null;
function flashMsg(t){$('links').innerHTML='<b>알림</b><br>'+esc(t);clearTimeout(msgT);msgT=setTimeout(render,1800)}
function go(id){
  const prev=window.CART;if(window.CARTS[prev]&&window.CARTS[prev].leave)window.CARTS[prev].leave();
  window.CART=id;const MAP={intro:'scrIntro',menu:'scrMenu',adv:'scrAdv',sea:'scrSea',tower:'scrTower',fish:'scrFish',forge:'scrForge'};for(const s of Object.values(MAP))$(s).classList.toggle('on',s===MAP[id]);
  const c=CARTS_LIST.find(x=>x.id===id);
  $('topL').textContent=c?c.top:id==='intro'?'AETHERIA CHRONICLE':'AETHERIA · 월드 지도';document.documentElement.style.setProperty('--led',c?c.led:'#ffd45e');
  $('bAl').textContent=c?window.CARTS[id].label:'시작';$('bBl').textContent=c?c.b:'-';document.querySelector('.dev').dataset.cart=id;$('bSel').style.visibility=canSel(id)?'visible':'hidden';$('bB').style.visibility=c&&c.b?'visible':'hidden';
  PT.scene(id);
  BGM.play({menu:'world',intro:'world',sea:'village',fish:'village',tower:'forge',forge:'forge',adv:'world'}[id]);
  if(id==='menu'){sel=Math.max(0,CARTS_LIST.findIndex(x=>x.id===prev));render();setTimeout(()=>{coach();if(rd('aeth_coach').v&&window.maybeAskFeedback)maybeAskFeedback()},450)}
  if(window.CARTS[id]&&window.CARTS[id].enter)window.CARTS[id].enter();
  tone(id==='menu'?523:784,.08);setTimeout(()=>tone(id==='menu'?392:1047,.1),80);
}
function tone(f,d){BEEP.tone(f,d,'square',.04)}
function start(i){const id=CARTS_LIST[i].id;try{localStorage.setItem('aeth_seen_'+id,JSON.stringify({v:1}))}catch(e){}go(id)}
const canSel=id=>!(id==='menu'||id==='intro');
window.tryLeave=()=>tryLeave();const tryLeave=()=>{const id=window.CART;if(!canSel(id))return;const c=window.CARTS[id];if(c&&c.canLeave&&!c.canLeave()){c.noLeave&&c.noLeave();return}go('menu')};
const MENU={a:()=>start(sel),b:()=>{},up:()=>{sel=(sel+CARTS_LIST.length-1)%CARTS_LIST.length;render();tone(880,.03)},down:()=>{sel=(sel+1)%CARTS_LIST.length;render();tone(880,.03)}};
window.CARTS.menu=MENU;
window.READY={adv:1,sea:1,forge:1,tower:1};const READY=window.READY;
$('wmap').addEventListener('click',e=>{const b=e.target.closest('.pin');if(!b)return;
  if(b.dataset.ch){window.ADV_CH=+b.dataset.ch;sel=CARTS_LIST.findIndex(c=>c.id==='adv');start(sel);return}
  if(b.dataset.fut){flashMsg(b.dataset.fut+'은(는) 메인 스토리를 진행하면 열려요.');tone(330,.08);return}
  const i=+b.dataset.i,id=CARTS_LIST[i].id;if(!READY[id]){flashMsg(CARTS_LIST[i].name+'은(는) 메인 스토리를 진행하면 열려요.');tone(330,.08);return}sel=i;start(i)});
// settings
(()=>{const P=$('optP');const sync=()=>{P.querySelectorAll('input[data-k]').forEach(c=>c.checked=!!OPT[c.dataset.k]);$('optVol').value=Math.round(OPT.vol*100);$('optVol').disabled=!OPT.bgm;let id='-';try{id=(localStorage.getItem('aeth_pid')||'-').slice(0,8)}catch(e){}$('optPid').textContent='테스터 ID '+id};
  // 모험 중에도 열 수 있게 지금 화면으로 옮겨 붙인다
  window.openOpt=()=>{const h=document.querySelector('.screen.on')||M;if(P.parentNode!==h)h.appendChild(P);P.classList.toggle('ingame',h!==M);sync();P.classList.remove('hide');tone(880,.04)};$('wmSet').onclick=window.openOpt;
  $('optClose').onclick=()=>{P.classList.add('hide');tone(660,.04)};
  P.addEventListener('click',e=>{if(e.target===P)P.classList.add('hide')});
  P.querySelectorAll('input[data-k]').forEach(c=>c.onchange=()=>{OPT[c.dataset.k]=c.checked?1:0;saveOpt();sync();if(c.dataset.k==='vib'&&c.checked)try{navigator.vibrate&&navigator.vibrate(30)}catch(_){}tone(880,.04)});
  $('optVol').oninput=e=>{OPT.vol=e.target.value/100;saveOpt()};
  $('optGuide').onclick=()=>{P.classList.add('hide');coach(true)};
  $('wmHelp').onclick=()=>coach(true);
})();
// playtest feedback
(()=>{const P=$('fbP');let f={};let asked=false;
  const pick=(box,key)=>box.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;f[key]=key==='rating'?+b.dataset.v:b.dataset.v;box.querySelectorAll('button').forEach(x=>x.classList.toggle('on',key==='rating'?+x.dataset.v<=f.rating:x===b));tone(880,.03)});
  pick($('fbStar'),'rating');pick($('fbBest'),'best');pick($('fbRe'),'replay');
  const open=()=>{asked=true;f={};P.querySelectorAll('.on').forEach(x=>x.classList.remove('on'));$('fbMsg').value='';$('fbNote').textContent='익명 ID와 플레이 시간('+Math.round(PT.playSec()/60)+'분)이 함께 전송돼요.';$('fbSend').disabled=false;$('fbSend').textContent='보내기';$('optP').classList.add('hide');P.classList.remove('hide')};
  window.openFeedback=open;
  $('wmFb').onclick=open;$('optFb').onclick=open;$('fbClose').onclick=()=>P.classList.add('hide');
  $('fbSend').onclick=async()=>{const msg=$('fbMsg').value.trim();if(!f.rating&&!msg){$('fbNote').textContent='별점이나 의견 중 하나는 남겨 주세요.';return}
    $('fbSend').disabled=true;$('fbSend').textContent='보내는 중…';
    const ok=await PT.feedback({rating:f.rating||null,best:f.best||null,replay:f.replay||null,message:msg||null,nickname:$('fbNick').value.trim()||null});
    if(ok){try{localStorage.setItem('aeth_fb','{"v":1}')}catch(e){}$('fbSend').textContent='고마워요!';tone(1046,.08);setTimeout(()=>P.classList.add('hide'),900)}
    else{$('fbSend').disabled=false;$('fbSend').textContent='다시 보내기';$('fbNote').textContent='전송에 실패했어요. 인터넷 연결을 확인해 주세요.'}};
  window.maybeAskFeedback=()=>{if(asked||rd('aeth_fb').v||PT.playSec()<480)return;setTimeout(open,600)};
})();
// first-visit coach marks
function coach(force){if(!force&&rd('aeth_coach').v)return;const steps=[
  ['.pin.main','<b>시련의 탑</b>은 메인 스토리예요. 카이와 모찌가 탑을 오르며 전투를 벌여요.'],
  ['.pin:not(.main):not(.lock)','밝게 빛나는 곳은 <b>지금 갈 수 있는 미니게임</b>이에요. 여기서 얻은 보상이 메인 모험을 도와줘요.'],
  ['.pin.fut','어둡게 잠긴 곳은 <b>스토리를 진행하면</b> 열려요.'],
  ['#wmGo','아래 큰 버튼을 누르면 <b>하던 모험을 바로 이어서</b> 할 수 있어요.'],
  ['#wmCoin','<b>코인</b>은 낚시로 모으고, 대장간에서 장비를 만들 때 써요.'],
  ['#wmSet','<b>설정</b>에서 음악, 효과음, 공격 모션, 진동을 켜고 끌 수 있어요.'],
  ['#wmHelp','이 안내는 <b>?</b> 버튼으로 언제든 다시 볼 수 있어요.']];
  const C=$('coach'),H=$('cHole'),T=$('cTip');let k=0;
  const end=()=>{C.classList.add('hide');try{localStorage.setItem('aeth_coach','{"v":1}')}catch(e){}};
  const show=()=>{if(k>=steps.length){end();return}const [sel,txt]=steps[k],el=M.querySelector(sel);if(!el){k++;show();return}
    const r=el.getBoundingClientRect(),m=M.getBoundingClientRect(),pad=6;
    Object.assign(H.style,{left:(r.left-m.left-pad)+'px',top:(r.top-m.top-pad)+'px',width:(r.width+pad*2)+'px',height:(r.height+pad*2)+'px'});
    $('cTxt').innerHTML=txt;$('cNo').textContent=(k+1)+' / '+steps.length;$('cNext').textContent=k===steps.length-1?'시작하기':'다음';
    const below=(r.top-m.top+r.height/2)<m.height*.5;T.style.top=below?(r.bottom-m.top+pad+12)+'px':'auto';T.style.bottom=below?'auto':(m.bottom-r.top+pad+12)+'px'};
  $('cNext').onclick=()=>{k++;tone(880,.03);show()};$('cSkip').onclick=end;C.classList.remove('hide');show()}
window.menuCoach=coach;

// intro

let leaving=false;
function enterGame(){if(leaving||window.CART!=='intro')return;leaving=true;tone(784,.1);setTimeout(()=>tone(1175,.15),90);$('fade').style.opacity=1;setTimeout(()=>{go(rd('aeth_adv_meta').clear1?'menu':'adv');$('fade').style.opacity=0;leaving=false},380)}
window.CARTS.adv&&(window.CARTS.adv.home=()=>go('menu'));
window.CARTS.intro={a:enterGame,b:()=>{},up:()=>{},down:()=>{}};
$('scrIntro').addEventListener('pointerdown',e=>{e.preventDefault();enterGame()});
for(let i=0;i<14;i++){const p=document.createElement('i');p.className='petal';p.style.left=(Math.random()*110)+'%';p.style.animationDuration=(7+Math.random()*7)+'s';p.style.animationDelay=(-Math.random()*14)+'s';p.style.background=i%3?'#ffffff':'#ffd0e0';$('scrIntro').appendChild(p)}

// input dispatch
const cur=()=>window.CARTS[window.CART]||MENU;
$('bA').addEventListener('pointerdown',e=>{e.preventDefault();window.pressFxA(true);cur().a()});
const up=()=>{window.pressFxA(false);const c=cur();c.aUp&&c.aUp()};
addEventListener('pointerup',up);addEventListener('pointercancel',up);
$('bB').addEventListener('pointerdown',e=>{e.preventDefault();$('bB').classList.add('pr');setTimeout(()=>$('bB').classList.remove('pr'),90);cur().b()});
$('dU').addEventListener('pointerdown',e=>{e.preventDefault();cur().up()});
$('dD').addEventListener('pointerdown',e=>{e.preventDefault();cur().down()});
$('bSel').addEventListener('pointerdown',e=>{e.preventDefault();tryLeave()});
M.addEventListener('pointerdown',e=>{if(e.target.closest('#wmap'))return;e.preventDefault()});
addEventListener('keydown',e=>{const k=e.code;if(UI.key(e))return;
  if(k==='Space'||k==='Enter'||k==='KeyA'){e.preventDefault();if(e.repeat)return;window.pressFxA(true);cur().a()}
  else if(k==='KeyB'||k==='Escape'){if(!e.repeat)cur().b()}
  else if(k==='ArrowUp'){e.preventDefault();cur().up()}else if(k==='ArrowDown'){e.preventDefault();cur().down()}
  else if(k==='KeyS'){e.preventDefault();tryLeave()}});
addEventListener('keyup',e=>{if(e.code==='Space'||e.code==='Enter'||e.code==='KeyA')up()});
document.addEventListener('gesturestart',e=>e.preventDefault());
render();$('bAl').textContent='시작';$('bBl').textContent='-';document.querySelector('.dev').dataset.cart='intro';$('bB').style.visibility='hidden';$('bSel').style.visibility='hidden';
})();
