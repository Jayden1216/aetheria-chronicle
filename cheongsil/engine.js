// 청실홍실 판 규칙. 화면과 무관하며, 같은 씨앗과 같은 기록이면 어느 기기에서나 같은 판이 된다.
(function(root){
function rng(s){s=s>>>0||1;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function mix(a,r){for(let i=a.length-1;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a}
const WINDS=['down','left','up','right'];
// cfg: {c,r,pics:[[묶음,그림]],n:한 판에 쓸 그림 수,star:사연 짝,walls,veils,wind}
function make(seed,cfg){
  const R=rng(seed),{c,r}=cfg,n=c*r,B={c,r,cfg,t:new Array(n).fill(0),tiles:[null],links:0,total:0};
  if(cfg.walls){
    const inner=[];for(let y=1;y<r-1;y++)for(let x=1;x<c-1;x++)inner.push(y*c+x);
    mix(inner,R);let k=cfg.walls;
    for(const i of inner){if(!k)break;const x=i%c,y=i/c|0;let near=0;
      for(let dy=-1;dy<2;dy++)for(let dx=-1;dx<2;dx++)if(B.t[(y+dy)*c+x+dx]===-1)near=1;
      if(!near){B.t[i]=-1;k--}}
  }
  const free=B.t.map((v,i)=>v?-1:i).filter(i=>i>=0);
  if(free.length%2){const i=free.pop();B.t[i]=-1}
  B.total=free.length/2;
  // 한 판에 그림 n가지만 쓰고, 같은 그림은 늘 짝수 장이다. 금테 두른 사연 짝 두 장만 그림이 서로 다르다.
  const pics=cfg.pics.filter(p=>p[0]!==cfg.star);
  const halves=[];if(cfg.star!=null)halves.push({k:cfg.star,h:0,o:0,star:true},{k:cfg.star,h:1,o:1,star:true});
  const need=B.total-halves.length/2,use=mix(pics,R).slice(0,Math.min(cfg.n,Math.ceil(need/2)));
  for(let i=0;i<need;i++){const[k,h]=use[i%use.length];halves.push({k,h,o:0},{k,h,o:1})}
  mix(halves,R).forEach((o,i)=>{o.id=i+1;o.veil=false;B.tiles.push(o);B.t[free[i]]=o.id});
  if(cfg.veils){let k=cfg.veils;for(const i of mix(free.slice(),R)){const x=i%c,y=i/c|0;
    if(!k)break;if(x&&y&&x<c-1&&y<r-1){B.tiles[B.t[i]].veil=true;k--}}}
  if(!moves(B,1).length)shuffle(B,seed+1);
  return B;
}
const pos=(B,id)=>id>0?B.t.indexOf(id):-1;
const mates=(B,a,b)=>{const p=B.tiles[a],q=B.tiles[b];return !!p&&!!q&&a!==b&&p.k===q.k&&!p.star===!q.star&&(p.star||p.h===q.h)&&(!B.cfg.coop||p.o!==q.o)};
// 두 번까지 꺾이는 길 가운데 가장 짧은 길. 판 바깥 한 칸까지 돌아갈 수 있다.
function path(B,ia,ib){
  const{c,r,t}=B,ax=ia%c,ay=ia/c|0,bx=ib%c,by=ib/c|0;
  const ok=(x,y)=>x<0||y<0||x>=c||y>=r||t[y*c+x]===0||(x===ax&&y===ay)||(x===bx&&y===by);
  const seg=(x1,y1,x2,y2)=>{const dx=Math.sign(x2-x1),dy=Math.sign(y2-y1);let x=x1,y=y1;for(;;){if(!ok(x,y))return false;if(x===x2&&y===y2)return true;x+=dx;y+=dy}};
  let best=null,bl=1e9;
  const tryP=(p,q)=>{
    const len=Math.abs(p[0]-ax)+Math.abs(p[1]-ay)+Math.abs(p[0]-q[0])+Math.abs(p[1]-q[1])+Math.abs(q[0]-bx)+Math.abs(q[1]-by);
    if(len>=bl)return;
    if(seg(ax,ay,...p)&&seg(...p,...q)&&seg(...q,bx,by)){bl=len;best=[[ax,ay],p,q,[bx,by]]}
  };
  for(let x=-1;x<=c;x++)tryP([x,ay],[x,by]);
  for(let y=-1;y<=r;y++)tryP([ax,y],[bx,y]);
  if(!best)return null;
  const out=[];for(const p of best){const l=out[out.length-1];if(l&&l[0]===p[0]&&l[1]===p[1])continue;
    const m=out[out.length-2];if(m&&((m[0]===l[0]&&l[0]===p[0])||(m[1]===l[1]&&l[1]===p[1])))out.pop();out.push(p)}
  return out;
}
function linkable(B,a,b){if(!mates(B,a,b)||B.tiles[a].veil||B.tiles[b].veil)return null;const i=pos(B,a),j=pos(B,b);return i<0||j<0?null:path(B,i,j)}
function moves(B,max=1e9){
  const by={},out=[];B.t.forEach((id,i)=>{if(id>0&&!B.tiles[id].veil){const o=B.tiles[id];const q=o.star?'s':o.k*2+o.h;(by[q]=by[q]||[]).push([id,i])}});
  for(const k in by)for(let m=0;m<by[k].length;m++)for(let n=m+1;n<by[k].length;n++){const[a,i]=by[k][m],[b,j]=by[k][n];if(mates(B,a,b)&&path(B,i,j)){out.push(B.tiles[a].o?[b,a]:[a,b]);if(out.length>=max)return out}}
  return out;
}
function shuffle(B,seed){
  const R=rng(seed),at=B.t.map((v,i)=>v>0?i:-1).filter(i=>i>=0),ids=at.map(i=>B.t[i]);
  if(!ids.length)return;
  for(let n=0;n<80;n++){
    if(n===30)ids.forEach(i=>B.tiles[i].veil=false);
    let to=at;
    if(n>=45){B.t=B.t.map(v=>v>0?0:v);to=mix(B.t.map((v,i)=>v===0?i:-1).filter(i=>i>=0),R).slice(0,ids.length)}
    mix(ids,R);to.forEach((p,i)=>B.t[p]=ids[i]);
    if(moves(B,1).length)return;
  }
}
function blow(B,dir){
  const{c,r,t}=B,line=(cells)=>{const v=cells.map(i=>t[i]).filter(x=>x>0);cells.forEach((i,n)=>t[i]=v[n]||0)};
  const cols=f=>{for(let x=0;x<c;x++){const a=[];for(let y=0;y<r;y++)a.push(y*c+x);line(f?a.reverse():a)}};
  const rows=f=>{for(let y=0;y<r;y++){const a=[];for(let x=0;x<c;x++)a.push(y*c+x);line(f?a.reverse():a)}};
  if(dir==='down')cols(true);else if(dir==='up')cols(false);else if(dir==='left')rows(false);else if(dir==='right')rows(true);
  else if(dir==='split')for(let y=0;y<r;y++){const h=c>>1,a=[],b=[];for(let x=0;x<h;x++)a.push(y*c+x);for(let x=c-1;x>=h;x--)b.push(y*c+x);line(a);line(b)}
}
const windNow=B=>B.cfg.wind==='spin'?WINDS[B.links%4]:B.cfg.wind;
// 기록 한 줄을 판에 적용한다. L 잇기, S 섞기, X 도깨비장난, K 매듭
function apply(B,e){
  if(e[0]==='L'){
    const p=linkable(B,e[2],e[3]);if(!p)return null;
    const i=pos(B,e[2]),j=pos(B,e[3]),{c,r}=B;B.t[i]=B.t[j]=0;
    for(const q of[i,j]){const x=q%c,y=q/c|0;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+dx,Y=y+dy;
      if(X>=0&&Y>=0&&X<c&&Y<r){const v=B.t[Y*c+X];if(v>0)B.tiles[v].veil=false}}}
    const w=windNow(B);if(w)blow(B,w);B.links++;
    return{path:p,i,j};
  }
  if(e[0]==='S'){shuffle(B,e[1]);return{}}
  if(e[0]==='X'){const R=rng(e[1]),a=mix(B.t.map((v,i)=>v>0?i:-1).filter(i=>i>=0),R);if(a.length<4)return null;
    [B.t[a[0]],B.t[a[1]]]=[B.t[a[1]],B.t[a[0]]];return{ids:[B.t[a[0]],B.t[a[1]]]}}
  if(e[0]==='K'){const R=rng(e[2]);return{ids:mix(B.t.filter(v=>v>0),R).slice(0,4)}}
  return null;
}
const left=B=>B.t.reduce((s,v)=>s+(v>0),0);
root.Engine={rng,mix,make,pos,mates,path,linkable,moves,shuffle,apply,left,windNow};
if(typeof module!=='undefined')module.exports=root.Engine;
})(typeof window!=='undefined'?window:globalThis);
