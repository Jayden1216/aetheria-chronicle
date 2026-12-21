// 가상 기기에서 앱을 켜고 웹뷰에 붙어 상태를 확인한다. 결과는 Actions 알림(::notice)으로 남긴다.
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
const PKG = 'io.github.jayden1216.soe';
const adb = (...a) => execFileSync('adb', a, { maxBuffer: 64e6 });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const note = (t, m) => console.log(`::${t}::${String(m).replace(/\r?\n/g, ' ').slice(0, 900)}`);
mkdirSync('shots', { recursive: true });
const shot = n => writeFileSync(`shots/${n}.png`, adb('exec-out', 'screencap', '-p'));
let fail = 0; const check = (n, ok, d = '') => { note(ok ? 'notice' : 'error', `${ok ? '통과' : '실패'} ${n} ${d}`); if (!ok) fail++; };

adb('install', '-r', process.argv[2]); adb('logcat', '-c');
adb('shell', 'settings', 'put', 'secure', 'immersive_mode_confirmations', 'confirmed'); // 전체 화면 안내가 광고를 덮지 않게
adb('shell', 'am', 'start', '-W', '-n', `${PKG}/.MainActivity`);
let page = null;
for (let i = 0; i < 45 && !page; i++) {
  await sleep(2000);
  try {
    const pid = adb('shell', 'pidof', PKG).toString().trim(); if (!pid) continue;
    adb('forward', 'tcp:9333', `localabstract:webview_devtools_remote_${pid}`);
    page = (await (await fetch('http://127.0.0.1:9333/json')).json()).find(p => p.type === 'page' && /localhost/.test(p.url));
  } catch (e) {}
}
if (!page) { shot('fail'); note('error', '앱 화면에 붙지 못함 ' + adb('logcat', '-d', '-t', '40', '*:E')); process.exit(1); }
const ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise(r => { ws.onopen = r; });
let id = 0; const wait = new Map(); ws.onmessage = m => { const d = JSON.parse(m.data); wait.get(d.id)?.(d); };
const ev = e => new Promise(r => { const n = ++id; wait.set(n, d => r(d.result?.result?.value ?? JSON.stringify(d.result?.exceptionDetails?.exception?.description || null))); ws.send(JSON.stringify({ id: n, method: 'Runtime.evaluate', params: { expression: e, awaitPromise: true, returnByValue: true } })); });
await sleep(4000); shot('1_start');
check('게임 화면', await ev("!!document.getElementById('go')") === true, await ev('navigator.userAgent'));
const top = await ev("getComputedStyle(document.getElementById('hud')).paddingTop"); note('notice', '위쪽 여백 ' + top);
await ev("document.getElementById('go').click()"); await sleep(9000); shot('2_intro');
check('도입 영상(앱 안의 파일)', await ev("document.getElementById('iv').currentTime") > 0.5, await ev("document.getElementById('iv').currentSrc"));
check('추가 그림', await ev("fetch('media/34825cd0-a93b-4aab-8717-93eb403f9d50.webp').then(r=>r.ok)") === true);
await ev("document.getElementById('skip').click()"); await sleep(9000); shot('3_title');
check('첫 화면', await ev("!document.getElementById('title').classList.contains('hide')") === true);
let st = {}; for (let i = 0; i < 20; i++) { st = await ev('JSON.stringify(MON.status())').then(JSON.parse); if (st.ready) break; await sleep(3000); }
check('테스트 광고 불러오기', st.ready === true, JSON.stringify(st));
if (st.ready) {
  ev("window.__r='wait';MON.take('ad','shard',{day:5}).then(v=>window.__r=v);1"); await sleep(9000); shot('4_ad');
  const top2 = adb('shell', 'dumpsys', 'activity', 'activities').toString().match(/(topResumedActivity|ResumedActivity)[^\n]*/)?.[0] || '';
  check('광고 화면 열림', /ads?\b|Ad[A-Z]\w*Activity/i.test(top2.replace(PKG, '')) , top2);
  const inAd = () => /AdActivity/.test(adb('shell', 'dumpsys', 'activity', 'activities').toString().match(/topResumedActivity[^\n]*/)?.[0] || '');
  await sleep(35000); shot('5_ad_end');
  const [w, h] = adb('shell', 'wm', 'size').toString().match(/(\d+)x(\d+)/).slice(1).map(Number); let how = '';
  for (let i = 0; i < 6 && inAd(); i++) {
    let xy = null; try {
      adb('shell', 'uiautomator', 'dump', '/sdcard/u.xml'); const x = adb('shell', 'cat', '/sdcard/u.xml').toString();
      const n = [...x.matchAll(/<node [^>]*>/g)].map(m => m[0]); const c = n.find(t => /(text|content-desc)="[^"]*(close|닫기|got it)[^"]*"/i.test(t));
      if (i < 3) note('notice', '광고 화면 요소: ' + n.map(t => (t.match(/(?:text|content-desc)="([^"]+)"/) || [])[1]).filter(Boolean).join(' | '));
      if (c) { const b = c.match(/bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/).slice(1).map(Number); xy = [(b[0] + b[2]) >> 1, (b[1] + b[3]) >> 1]; how += ' 닫기버튼'; }
    } catch (e) {}
    if (!xy) { xy = i % 2 ? [Math.round(w * .07), Math.round(h * .05)] : [Math.round(w * .93), Math.round(h * .05)]; how += ' 모서리'; }
    adb('shell', 'input', 'tap', ...xy.map(String)); await sleep(3500);
  }
  shot('6_after_ad');
  check('광고 닫힘', !inAd(), how); const r = await ev('String(window.__r)');
  check('광고 끝까지 본 뒤 보상', r === 'true', `결과 ${r}, 다음 광고 ` + await ev('JSON.stringify(MON.status())'));
}
const crash = adb('logcat', '-d', '-b', 'crash').toString().includes(PKG); check('앱 충돌 없음', !crash, crash ? adb('logcat', '-d', '-b', 'crash').toString().slice(0, 700) : '');
process.exit(fail ? 1 : 0);
