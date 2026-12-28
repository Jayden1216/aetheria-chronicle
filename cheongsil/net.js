// 친구 연결. 서로의 "현재 상태"만 계속 알린다(놓친 메시지가 있어도 다음 상태로 맞춰진다).
// 방장이 판을 판정하고, 손님은 하고 싶은 수를 보낸다.
// 웹(깃허브)에서는 Supabase Realtime 방송으로, Claude 안에서는 room 기능으로 연결한다. DB에는 아무것도 저장하지 않는다.
window.Net=(()=>{
  const URL_='https://hyhgcbqwmhsgejtnoyrd.supabase.co',KEY='sb_publishable_Q9tcZaXfIVUjKWMUjrzB6Q_wTDviHHC'; // 공개용 키
  const web=/\.github\.io$|^localhost$|^127\.0\.0\.1$/.test(location.hostname)&&!window.claude;
  let room=null,cb=()=>{},state=web?'off':'wait';
  const N={web,code:null,get ready(){return web||!!room},get state(){return state},
    peers:()=>room?room.peers():[],me:()=>N.peers().find(p=>p.sameTab),
    others:()=>N.peers().filter(p=>!p.sameTab&&p.kind!=='agent'),
    find:id=>N.peers().find(p=>p.peer===id),
    set(o){if(room)room.presence(o).catch(()=>{})},
    onChange(f){cb=f}};
  if(!web){(async()=>{
    try{room=window.claude?.use?await window.claude.use('room'):null}catch(e){room=null}
    if(!room){state='none';cb();return}
    state='on';
    const dead=()=>{room=null;state='none';cb()};
    room.onPeers(()=>cb(),dead);cb();
  })();N.open=N.close=()=>{};return N}

  // ---------- 웹: 초대 코드 하나가 방 하나 ----------
  let client=null,ch=null,lib=null,timers=[];
  const loadLib=()=>lib||(lib=new Promise((ok,no)=>{const s=document.createElement('script');s.src='supabase.js';s.onload=ok;s.onerror=()=>{lib=null;s.remove();no()};document.head.append(s)}));
  N.newCode=()=>{const a='abcdefghjkmnpqrstuvwxyz23456789',r=crypto.getRandomValues(new Uint8Array(6));return[...r].map(v=>a[v%a.length]).join('')};
  N.close=()=>{if(ch){send('b');const c=ch;setTimeout(()=>client.removeChannel(c),300)}timers.forEach(clearInterval);timers=[];ch=room=null;N.code=null;state='off'};
  let send=()=>{};
  N.open=async code=>{
    if(N.code===code&&room)return;N.close();N.code=code;state='wait';
    const id='p'+crypto.getRandomValues(new Uint32Array(2)).join('');let mine={},due=0,last=0;const others=new Map();
    room={peers:()=>[{peer:id,sameTab:true,kind:'viewer',presence:mine},...[...others].map(([k,o])=>({peer:k,sameTab:false,kind:'viewer',presence:o.v}))],
      async presence(o){mine={...mine};for(const k in o)if(o[k]===null)delete mine[k];else mine[k]=o[k]}};
    cb();
    try{await loadLib()}catch(e){if(N.code===code){state='fail';room=null;cb()}return}
    if(N.code!==code)return;
    client=client||supabase.createClient(URL_,KEY,{auth:{persistSession:false,autoRefreshToken:false}});
    const c=ch=client.channel('cshs-'+code,{config:{broadcast:{self:false}}});
    send=k=>{if(state==='on'||k==='b')c.send({type:'broadcast',event:'m',payload:k==='s'?{k,p:id,v:mine}:{k,p:id}})};
    const push=()=>{if(due)return;due=setTimeout(()=>{due=0;last=Date.now();if(ch===c)send('s')},Math.max(0,120-(Date.now()-last)))};
    room.presence=async o=>{mine={...mine};for(const k in o)if(o[k]===null)delete mine[k];else mine[k]=o[k];push()};
    c.on('broadcast',{event:'m'},({payload:m})=>{if(ch!==c||!m||typeof m.p!=='string'||m.p.length>40||m.p===id)return;
      if(m.k==='q'){push();return}
      if(m.k==='b')others.delete(m.p);
      else if(m.k==='s'&&m.v&&typeof m.v==='object'){if(!others.has(m.p)&&others.size>7)return;others.set(m.p,{v:m.v,t:Date.now()})}
      cb()});
    c.subscribe(s=>{if(ch!==c)return;state=s==='SUBSCRIBED'?'on':'retry';if(state==='on'){send('q');push()}cb()});
    timers=[setInterval(()=>{push();let d=0;for(const[k,o]of others)if(Date.now()-o.t>12000){others.delete(k);d=1}if(d)cb()},2000)];
  };
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&ch){send('q');send('s')}});
  addEventListener('pagehide',e=>{if(ch&&!e.persisted)send('b')});
  return N;
})();
