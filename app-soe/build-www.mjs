// ../soe/index.html(웹 버전)을 읽어 앱용 www/를 만든다. 원본은 고치지 않는다.
// 1) 광고·결제 호출을 정해진 자리에 끼워 넣는다. 자리를 못 찾으면 빌드를 멈춘다(원본이 바뀌었다는 뜻).
// 2) CDN에 있는 그림·영상·소리를 받아 앱 안에 넣는다. 인터넷 없이도 게임이 돌아간다.
import { readFileSync, writeFileSync, mkdirSync, rmSync, copyFileSync, existsSync } from 'node:fs';
import { build } from 'esbuild';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url)), W = join(HERE, 'www');
const TEST_REWARD = 'ca-app-pub-3940256099942544/5224354917'; // 구글이 공개한 테스트용 보상형 광고
const real = process.env.ADMOB_REWARD_ID || '';
if (process.env.ADS === 'real' && !real) throw new Error('ADS=real인데 ADMOB_REWARD_ID가 없습니다');
const live = process.env.ADS === 'real';
const cfg = { rewardId: live ? real : TEST_REWARD, testing: !live, product: 'remove_ads', privacy: 'https://jayden1216.github.io/aetheria-chronicle/soe/privacy.html' };

let s = readFileSync(join(HERE, '../soe/index.html'), 'utf8');
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error(`끼워 넣을 자리가 ${n}곳입니다: ${a.slice(0, 90)}`); s = s.replace(a, () => b); };

// 화면: 카메라 구멍을 피하고, 앱 전용 창 모양을 넣는다
rep('initial-scale=1,maximum-scale=1"', 'initial-scale=1,maximum-scale=1,viewport-fit=cover"');
rep('</style></head>', `:root{--sat:max(env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px))}
#hud{padding-top:calc(8px + var(--sat))}#info{top:calc(60px + var(--sat))}#skip{top:calc(10px + var(--sat))}#fight{padding-top:calc(12px + var(--sat))}
.monov{position:absolute;inset:0;background:#16120ed8;display:grid;place-items:center;padding:12px;z-index:9}.trk{display:flex;gap:10px;align-items:center;font-size:14px}.trk input{width:20px;height:20px;accent-color:var(--red)}
</style><script src="mon.js"></script></head>`);

// 플레이 기록: 앱에서도 보내되 설정에서 끌 수 있다. 의견은 직접 보낼 때만 간다
rep("VER='soe-0.5'", "VER='app-" + JSON.parse(readFileSync(join(HERE, 'package.json'))).version + "'");
rep("on=(/github\\.io$/.test(location.hostname)||q.get('track')==='1')&&q.get('track')!=='0'", "on=()=>{try{return (JSON.parse(localStorage.getItem('soe_opt'))||{}).track!==false}catch(e){return true}}");
rep('const send=(kind,o={},keep)=>{if(!on)return;', 'const send=(kind,o={},keep)=>{if(!on())return;');
rep('fb(st,tx,wk){if(!on)return;', 'fb(st,tx,wk){');

// 설정
rep('<button data-r="fb">의견 보내기</button><button class="hot" data-r="x">닫기</button>`,m=>', '<label class="trk"><input type="checkbox" id="trk" ${OPT.track===false?"":"checked"}>게임을 고치는 데 쓸 플레이 기록 보내기</label><button data-r="fb">의견 보내기</button>${MON.settingsHTML()}<button class="hot" data-r="x">닫기</button>`,m=>{m.querySelector("#trk").onchange=e=>{OPT.track=e.target.checked;saveO()};return ');
rep("m.querySelectorAll('input').forEach(i=>{i.oninput", "m.querySelectorAll('input[type=range]').forEach(i=>{i.oninput");
rep("if(i.dataset.k==='sfx')S.clang()}}));", "if(i.dataset.k==='sfx')S.clang()}})});");
rep("if(k==='fb')await feedbackForm()}", "if(k==='fb')await feedbackForm();else await MON.settings(k)}");

// 자리 1: 검이 부러졌을 때 되살리기 (땜쇠가 없고, 검이 이번 주 바칠 양의 절반 이상일 때만 묻는다)
const mend = (t) => `w.dead=false;run.broken--;run.shard-=r.sh;if(c(run,'han'))run.han=false;S.clang(.8);S.thud(.4);glow=.6;spark(SX+75,SY+20,30,['#d8c08a','#ffffff'],1.1);pop('${t}','#9fd0e8',26);save();busy=false;ui();return`;
rep("pop('땜쇠로 붙였다!','#9fd0e8',26);save();busy=false;ui();return}}pop(`쇳조각 +${r.sh}`", "pop('땜쇠로 붙였다!','#9fd0e8',26);save();busy=false;ui();return}}else if(!boss&&w.v>=quota(run)*.5&&MON.can('revive',run)){const a=await modal(`<h2>검이 부러졌다</h2><p>부러지기 바로 전으로 되살릴 수 있어요.<br>가치 ${fmt(w.v)} 그대로 돌아와요.</p>${MON.btns('revive',run,'되살리기')}<button data-r=\"n\">그냥 둔다</button>`);if(await MON.take(a,'revive',run)){" + mend('검이 되살아났다!') + "}}pop(`쇳조각 +${r.sh}`");

// 자리 2: 밤의 상점에서 쇳조각 5개 (한 주에 1번)
rep(".join('')+'<button class=\"hot\" data-r=\"q\">그만 사기</button>');", ".join('')+MON.btns('shard',s,'쇳조각 5개 받기').replace('class=\"hot\"','')+'<button class=\"hot\" data-r=\"q\">그만 사기</button>');if(k==='ad'){if(await MON.take(k,'shard',s)){s.shard+=5;S.coin()}continue}");

// 자리 3: 세 마을이 모두 불탔을 때 이번 주 다시 하기 (한 판에 1번)
rep("LS.set('cp',run);save();\n if(run.day===11", "LS.set('cp',run);save();MON.snap(run);\n if(run.day===11");
rep("const k=await modal(`<h2>마을이 모두 불탔어요</h2>", "let k;for(;;){k=await modal(`<h2>마을이 모두 불탔어요</h2>");
rep("개는 다음 판에도 남아요.</p>${cp&&cp.day>1?`<button class=\"hot\" data-r=\"cp\">", "개는 다음 판에도 남아요.</p>${MON.btns('cont',run,'이번 주 다시 하기')}${cp&&cp.day>1?`<button data-r=\"cp\">");
rep("<button data-r=\"end\">그만하기</button>`);if(k==='cp'){run=loadRun(cp);", "<button data-r=\"end\">그만하기</button>`);if(k!=='ad'&&k!=='buy')break;if(await MON.take(k,'cont',run)){run=loadRun(MON.rewind(run));save();enter();return dayLoop()}}if(k==='cp'){run=loadRun(MON.carry(run,cp));");

// 시작할 때 소리 제어와 기록 함수를 넘긴다
rep('\nboot();\n', "\nMON.init({step:(n,d)=>TR.step(n,d),pause(){try{BGM.el&&BGM.el.pause();AC&&AC.suspend();for(const k in VA)VA[k].pause();ivEl&&!ivEl.classList.contains('hide')&&ivEl.pause()}catch(e){}},resume(){try{BGM.el&&BGM.k&&BGM.el.play().catch(()=>{});AC&&AC.resume();ivEl&&!ivEl.classList.contains('hide')&&ivEl.play().catch(()=>{})}catch(e){}}});\nboot();\n");

// ---------- CDN 파일을 앱 안으로
const A = 'https://d8j0ntlcm91z4.cloudfront.net/user_37sMuoP3AAiL4PJL1KPWSXkUZ0Z/', B = 'https://d2ol7oe51mr4n9.cloudfront.net/user_37sMuoP3AAiL4PJL1KPWSXkUZ0Z/';
const files = new Map();
for (const m of s.matchAll(/hf_[0-9]+_[0-9]+_[0-9a-f-]{36}\.mp3/g)) files.set(m[0], A + m[0]);
for (const m of s.matchAll(/d2ol7oe51mr4n9\.cloudfront\.net\/user_\w+\/([0-9a-f-]{36}\.\w+)/g)) files.set(m[1], B + m[1]);
for (const m of s.match(/const XIMG=\{.*\};/)[0].matchAll(/[0-9a-f-]{36}/g)) files.set(m[0] + '.webp', B + m[0] + '.webp');
s = s.replaceAll(A, 'media/').replaceAll(B, 'media/');
if (/cloudfront\.net/.test(s)) throw new Error('앱에 넣지 못한 CDN 주소가 남아 있습니다');

rmSync(W, { recursive: true, force: true }); mkdirSync(join(W, 'media'), { recursive: true });
const CACHE = join(HERE, '.media'); mkdirSync(CACHE, { recursive: true });
if (process.env.MEDIA !== 'skip') for (const [n, u] of files) {
  if (!existsSync(join(CACHE, n))) {
    let ok = false, why = '';
    for (let i = 0; i < 4 && !ok; i++) {
      try { const r = await fetch(u); if (!r.ok) throw new Error('HTTP ' + r.status); const b = Buffer.from(await r.arrayBuffer()); if (b.length < 500) throw new Error('너무 작음'); writeFileSync(join(CACHE, n), b); ok = true; }
      catch (e) { why = e.message; await new Promise(r => setTimeout(r, 2000 * (i + 1))); }
    }
    if (!ok) throw new Error(`${n} 받기 실패: ${why}`);
  }
  copyFileSync(join(CACHE, n), join(W, 'media', n));
}
writeFileSync(join(W, 'index.html'), s);
await build({ entryPoints: [join(HERE, 'src/mon.js')], bundle: true, minify: true, format: 'iife', target: 'chrome100', outfile: join(W, 'mon.js'), define: { __MON_CFG__: JSON.stringify(cfg) }, alias: process.env.MOCK ? { '@capacitor/core': process.env.MOCK } : {} });
console.log(`www 완성: 광고 ${live ? '실제' : '테스트'}, 미디어 ${files.size}개`);
