/* 화면 공통 동작: 창 포커스, 키보드 이동, 휴대폰 뒤로 가기.
   창(오버레이)은 저마다 .hide 클래스로 여닫으므로 그 변화를 지켜보다가 포커스를 넣고 되돌린다. 카트는 이 파일을 몰라도 된다. */
window.UI=(()=>{
const $=id=>document.getElementById(id),H=document.documentElement;
// 위에 뜨는 순서. close: 뒤로 가기를 눌렀을 때 대신 누를 버튼(없으면 그 창은 뒤로 가기로 닫지 않는다)
const OV=[['optP','#optClose'],['fbP','#fbClose'],['coach','#cSkip'],['dlg',null],['panel','#pClose,#pBack,[data-w]'],['seaCard',null],['fgCard',null],['twCard',null]];
const shown=e=>e&&!e.classList.contains('hide')&&e.getClientRects().length>0;
const top=()=>{const o=OV.find(([id])=>shown($(id)));return o?{el:$(o[0]),id:o[0],close:o[1]&&$(o[0]).querySelector(o[1])}:null};
const FOC='button:not(:disabled):not([tabindex="-1"]),a[href],input,textarea,[role=button]';
const items=r=>[...r.querySelectorAll(FOC)].filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden');
const focusIn=el=>{const t=el.id==='dlg'?el:el.querySelector('.pri:not(:disabled)')||items(el)[0]||el;if(t===el)el.tabIndex=-1;t.focus({preventScroll:true})};
const back={};
OV.forEach(([id])=>{const el=$(id);if(!el)return;el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');let was=shown(el);
  new MutationObserver(()=>{const on=!el.classList.contains('hide');if(on===was)return;was=on;
    if(on){const a=document.activeElement;back[id]=a&&a!==document.body&&!el.contains(a)?a:null;focusIn(el)}
    else{const t=top();if(t)focusIn(t.el);else if(back[id]&&back[id].isConnected)back[id].focus({preventScroll:true});else if(el.contains(document.activeElement))document.activeElement.blur();back[id]=null}
  }).observe(el,{attributes:true,attributeFilter:['class']});
  // 상점처럼 열린 채 내용만 바뀌면 포커스가 사라지므로 다시 넣는다
  new MutationObserver(()=>{if(shown(el)&&!el.contains(document.activeElement)&&top()&&top().el===el)focusIn(el)}).observe(el,{childList:true,subtree:true})});
// 방향키: 누른 방향에서 가장 가까운 버튼으로
const DIR={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]};
function move(root,k){const L=items(root),a=document.activeElement;if(!L.length)return;if(!L.includes(a)){L[0].focus();return}
  const c=e=>{const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]},[ax,ay]=c(a),[dx,dy]=DIR[k];let best=null,bs=1e9;
  L.forEach(e=>{if(e===a)return;const [x,y]=c(e),f=(x-ax)*dx+(y-ay)*dy,s=Math.abs((x-ax)*dy)+Math.abs((y-ay)*dx);if(f<=4)return;const v=f+s*2;if(v<bs){bs=v;best=e}});
  if(best){best.focus();best.scrollIntoView({block:'nearest',inline:'nearest'})}}
// true를 돌려주면 카트로 키를 넘기지 않는다
function key(e){const k=e.code,t=e.target,go=k==='Enter'||k==='Space';H.classList.add('kb');
  if(t&&/^(TEXTAREA|SELECT)$/.test(t.tagName)||t&&t.tagName==='INPUT'&&t.type!=='checkbox'&&!(t.type==='range'&&(k==='Tab'||k==='ArrowUp'||k==='ArrowDown'))){if(k==='Escape')goBack();return true}
  const o=top(),scr=document.querySelector('.screen.on'),a=document.activeElement;
  if(o){
    if(k==='Tab'){const L=items(o.el);if(!L.length){e.preventDefault();return true}const i=L.indexOf(a),n=e.shiftKey?(i<=0?L.length-1:i-1):(i+1)%L.length;e.preventDefault();L[n].focus();return true}
    if(DIR[k]){e.preventDefault();move(o.el,k);return true}
    if(k==='Escape'){goBack();return true}
    if(go){if(o.id==='dlg'){e.preventDefault();if(!e.repeat)o.el.click()}else if(!o.el.contains(a)||a===o.el){e.preventDefault();focusIn(o.el)}return true}
    return true}
  if(k==='Tab')return true;
  if(k==='Escape'){goBack();return true}
  if(DIR[k]&&/^(menu|adv)$/.test(window.CART)){e.preventDefault();move(scr,k);return true}
  return go&&a&&a.tagName==='BUTTON'&&scr&&scr.contains(a)}
addEventListener('pointerdown',()=>H.classList.remove('kb'),true);
// 뒤로 가기: 맨 위 창 → 월드맵 → (두 번 눌러) 나가기
let tT;function toast(t){let e=$('uiToast');if(!e){e=document.createElement('div');e.id='uiToast';e.setAttribute('role','status');document.body.appendChild(e)}e.textContent=t;e.classList.add('on');clearTimeout(tT);tT=setTimeout(()=>e.classList.remove('on'),1900)}
function goBack(){const o=top();if(o){if(o.close)o.close.click();else if(o.id==='dlg')o.el.click();return true}
  if(window.CART==='menu'||window.CART==='intro')return false;window.tryLeave&&window.tryLeave();return true}
let armed=false;const arm=()=>{if(armed)return;armed=true;try{history.pushState({aeth:1},'')}catch(e){}};
addEventListener('pointerdown',arm);
addEventListener('popstate',()=>{if(!armed)return;armed=false;if(goBack())arm();else{toast('한 번 더 누르면 게임을 나가요');setTimeout(arm,2000)}});
return {key,back:goBack,top,toast,items}})();
