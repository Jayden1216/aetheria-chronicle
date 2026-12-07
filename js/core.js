window.AV='?v=202612072021';
window.CARTS={};window.CART='intro';
window.pressFxA=d=>{document.getElementById('bA').classList.toggle('pr',!!d)};
window.OPT=(()=>{const d={bgm:1,sfx:1,motion:1,vib:1,vol:.6,track:1};try{return Object.assign(d,JSON.parse(localStorage.getItem('aeth_opt')||'{}'))}catch(e){return d}})();
// 효과음(공용). 모든 카트가 AudioContext 하나를 함께 쓴다.
// tone(주파수, 길이초, 파형, 볼륨, 끝주파수 배율, 지연초) · seq([음...], 간격) · buzz(진동ms)
window.BEEP=(()=>{let ac=null;
const tone=(f,d=.08,type='square',v=.05,slide=0,delay=0)=>{if(!OPT.sfx)return;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();const o=ac.createOscillator(),gn=ac.createGain(),t=ac.currentTime+delay;o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(f*slide,t+d);gn.gain.setValueAtTime(v,t);gn.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(gn).connect(ac.destination);o.start(t);o.stop(t+d+.02)}catch(e){}};
const seq=(ns,step=.09,type='square',v=.045)=>ns.forEach((f,i)=>f&&tone(f,step*1.3,type,v,0,i*step));
const buzz=ms=>{if(!OPT.vib)return;try{navigator.vibrate&&navigator.vibrate(ms)}catch(e){}};
return {tone,seq,buzz};})();
window.saveOpt=()=>{try{localStorage.setItem('aeth_opt',JSON.stringify(OPT))}catch(e){}document.documentElement.classList.toggle('nomo',!OPT.motion);BGM.sync()};
window.BGM=(()=>{const C='https://d2ol7oe51mr4n9.cloudfront.net/user_37sMuoP3AAiL4PJL1KPWSXkUZ0Z/',SRC={world:'66546635-e0f1-49da-95ef-2b795b431636',battle:'assets/bgm/battle.mp3',boss:'assets/bgm/boss.mp3',village:'ada1bc4b-7adc-483a-a9ee-d20497b46744',forge:'0de3580a-e260-4f27-bc9d-9aa195413ec0',win:'3be0f679-10c8-40d8-a10d-f21368e5bc85'};
  const A={};let want=null,cur=null,unlocked=false,jing=null;
  const el=k=>A[k]||(A[k]=Object.assign(new Audio(SRC[k].includes('/')?SRC[k]:C+SRC[k]+'.mp3'),{loop:k!=='win',preload:'none',volume:0}));
  const fade=(a,to,ms,end)=>{clearInterval(a._f);const from=a.volume,t0=performance.now();a._f=setInterval(()=>{const k=Math.min(1,(performance.now()-t0)/ms);a.volume=Math.max(0,Math.min(1,from+(to-from)*k));if(k>=1){clearInterval(a._f);end&&end()}},40)};
  const vol=()=>OPT.bgm?OPT.vol:0;
  function apply(){if(!unlocked||jing)return;if(cur&&cur!==want){const o=el(cur);fade(o,0,500,()=>o.pause());cur=null}
    if(want&&OPT.bgm){const a=el(want);if(cur!==want){cur=want;a.volume=0;try{a.currentTime=0}catch(e){}}const p=a.play();p&&p.catch(()=>{});fade(a,vol(),700)}
    else if(cur){const o=el(cur);fade(o,0,300,()=>o.pause())}}
  const endJ=(ms)=>{const j=jing;if(!j)return;jing=null;j.onended=null;fade(j,0,ms,()=>j.pause());apply()};
  return {play(k){const n=SRC[k]?k:null;if(jing&&n!==want)endJ(250);want=n;apply()},endJingle(){endJ(400)},
    jingle(cb){if(!unlocked||!OPT.bgm){cb&&setTimeout(cb,0);return}if(cur){const o=el(cur);fade(o,0,250,()=>o.pause());cur=null}const j=el('win');jing=j;j.volume=vol();try{j.currentTime=0}catch(e){}const done=()=>{if(jing!==j)return;endJ(600);cb&&cb()};j.onended=done;setTimeout(done,3600);const p=j.play();p&&p.catch(done)},
    unlock(){if(unlocked)return;unlocked=true;apply()},vis(h){if(h){Object.values(A).forEach(a=>a.pause())}else apply()},sync(){if(cur&&OPT.bgm)el(cur).volume=vol();apply()},get cur(){return want}};
})();
addEventListener('pointerdown',()=>BGM.unlock(),{capture:true});
document.addEventListener('visibilitychange',()=>BGM.vis(document.hidden));
document.documentElement.classList.toggle('nomo',!OPT.motion);
/* 플레이테스트 기록 (Supabase, insert 전용) */
window.PT=(()=>{const URL='https://hyhgcbqwmhsgejtnoyrd.supabase.co',KEY='sb_publishable_Q9tcZaXfIVUjKWMUjrzB6Q_wTDviHHC',VER='0.9-playtest';
  const rid=()=>(crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2,12));
  let pid;try{pid=localStorage.getItem('aeth_pid');if(!pid){pid=rid();localStorage.setItem('aeth_pid',pid)}}catch(e){pid=rid()}
  const sid=rid(),ua=navigator.userAgent.slice(0,300);let cart='intro',acc=0,last=performance.now(),total=0,started=false;
  const on=()=>OPT.track!==0;
  function post(table,row,keep){if(!on()&&table==='aeth_events')return Promise.resolve(true);
    return fetch(URL+'/rest/v1/'+table,{method:'POST',keepalive:!!keep,headers:{apikey:KEY,Authorization:'Bearer '+KEY,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify(row)}).then(r=>r.ok).catch(()=>false)}
  const ev=(kind,extra,keep)=>post('aeth_events',Object.assign({player_id:pid,session_id:sid,kind,cart,ver:VER,ua},extra||{}),keep);
  function tick(){const now=performance.now();if(!document.hidden)acc+=Math.min(now-last,90000)/1000;last=now}
  function flush(kind,keep){tick();const sec=Math.round(acc);if(sec<1&&kind==='beat')return;acc=0;total+=sec;ev(kind,{sec:Math.min(sec,600)},keep)}
  setInterval(()=>{if(!document.hidden&&started)flush('beat')},60000);
  document.addEventListener('visibilitychange',()=>{if(!started)return;if(document.hidden)flush('beat',true);else last=performance.now()});
  addEventListener('pagehide',()=>{if(started)flush('end',true)});
  return {start(){if(started)return;started=true;last=performance.now();ev('start',{sec:0,data:{w:innerWidth,h:innerHeight}})},
    scene(id){if(started&&id!==cart)flush('beat');cart=id},
    mile(name,data){if(started)ev('milestone',{sec:0,data:Object.assign({m:name},data||{})})},
    playSec(){tick();return Math.round(total+acc)},
    feedback(f){tick();return post('aeth_feedback',Object.assign({player_id:pid,session_id:sid,play_sec:Math.round(total+acc),ver:VER,ua},f))}};
})();
addEventListener('pointerdown',()=>PT.start(),{capture:true,once:true});
