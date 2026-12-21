# 에테리아 연대기 (Aetheria Chronicle)

JRPG풍 도트 모바일 웹게임. 메인은 덱빌딩 로그라이트 "용사의 모험"(카이·모찌), 미니게임(물빛 낚시, 브론의 대장간, 등대 수련장)이 메인을 돕는 구조다.
GitHub Pages로 배포한다: https://jayden1216.github.io/aetheria-chronicle/ (main 브랜치 푸시 = 배포, 1~2분 소요)
- **배포 전에 `sh tools/bump.sh`를 실행한다.** index.html의 css/js 주소와 `core.js`의 `AV`(스프라이트·레이어 이미지에 붙는 `?v=`)를 올린다. 안 하면 휴대폰 브라우저가 예전 JS를 캐시에서 쓰고 새 이미지만 받아 화면이 섞인다(실제로 겪음).

## 작업 원칙
- 대상 기기는 세로 모바일(약 412×915). 변경 후 반드시 모바일 뷰포트로 화면을 확인한다.
- 빌드 도구 없음. `index.html`을 그대로 연다. 로컬 확인은 `python3 -m http.server 8765` 후 `http://localhost:8765/`.
- 한국어 UI. 대사·안내문은 짧고 구체적으로.
- 저장은 모두 localStorage. 키를 바꾸면 기존 테스터 진행이 날아가므로 키 이름은 유지한다.
  - `aeth_adv_meta`(메타 진행), `aeth_adv_run`(현재 런), `aeth_sea`, `aeth_forge`, `aeth_tower`, `aeth_opt`(설정), `aeth_coach`(첫 접속 가이드 완료), `aeth_pid`(익명 테스터 ID), `aeth_fb`(의견 제출 여부)

## 파일 구조 (현재)
```
index.html        약 14KB. 화면 마크업과 css/·js/ 로드 순서만 있음
css/              base.css(공용) → intro → menu → adv → sea → fish → forge → tower 순서로 로드
js/spr.js         스프라이트 데이터 window.SPR (약 35KB)
js/core.js        전역: CARTS·CART, OPT(설정), BEEP(효과음 tone/seq/buzz), BGM, PT(플레이테스트 기록)
js/carts/         tower → fish → forge → adv → sea → menu 순서. 각 파일은 IIFE 하나
assets/fonts      픽셀 폰트 G.woff2, GB.woff2 (index.html에서 preload)
tools/regress/    리팩터링 회귀 확인 스크립트 (아래 "회귀 확인" 참고)
assets/adv        용사의 모험: 전투 스프라이트(kb_* 카이 뒷모습, mb_* 모찌, b_* 보스, e_* 몹), 카드 일러스트(c_*), 초상화(portrait_*, 2×2 표정 시트)
assets/sea        물빛 낚시 (리나, 물고기)
assets/forge      브론의 대장간
assets/tower      등대 수련장
assets/ui         월드맵(world.webp), 핀 아이콘, 보스 연출
supabase/         플레이테스트 DB 마이그레이션과 분석 쿼리
app/              안드로이드 앱(Capacitor). 빌드·스토어 출시 절차는 app/README.md
privacy.html      개인정보처리방침(스토어 등록용, 설정 화면 맨 아래에서 연결)
.github/workflows/android.yml  앱 APK·AAB 빌드
```

각 카트는 IIFE로 닫혀 있고 `window.CARTS.<id>`에 입력 핸들러를 등록한다. 화면 전환 `go(id)`는 menu.js IIFE 안에 있다(전역 아님). 밖에서 쓸 수 있는 건 `window.tryLeave()`(월드맵으로), `window.openFeedback()`, `window.menuCoach(true)` 정도.

- `<script>` 순서(spr → core → 카트 → menu)를 유지한다. `ASSET` 경로 상수와 `CART` 전역에 의존하는 코드가 많다.
- CSS의 `url()`은 css/ 기준 상대경로(`../assets/...`)다. GitHub Pages가 `/aetheria-chronicle/` 하위 경로라 루트 절대경로(`/assets/...`)를 쓰면 배포에서 깨진다.
- adv.js 안에 컷신 효과음용 `const SND`가 따로 있다. 공용 효과음은 `BEEP`.

## 리팩터링 진행 (기능 변화 없이 쪼개기)
완료 (브랜치 `refactor/split-index`): 이미지·폰트 base64 추출, CSS 화면별 분리, JS 파일 분리(SPR 포함), 효과음 BEEP 통합. index.html 821KB → 14KB.

남은 것:
1. CSS 덮어쓰기 블록 합치기·`!important` 걷어내기. 대부분 adv.css(약 219개)와 menu.css(약 70개)에 있다. v4/v6/v7… 단계별로 선택자 문자열이 달라 기계적으로 못 합친다. **먼저 회귀 확인 경로에 보스전·필살기 컷인·패배·클리어 화면을 추가**한 뒤 진행한다.
2. JS를 ES 모듈로 전환(전역 `OPT`·`BGM`·`PT`·`BEEP`·`CARTS`를 import로).
3. 서비스워커로 assets 캐시.
4. SPR은 지금 `js/spr.js`(동기 로드)다. JSON fetch로 바꾸면 로드가 비동기가 되어 시작 순서를 손봐야 한다.

## 회귀 확인 (tools/regress)
리팩터링 전후로 화면이 같은지 Playwright로 확인한다. 게임 실행과는 무관하다.
```
cd tools/regress && npm i            # playwright-core만 설치. 브라우저는 설치된 Chrome 사용(CHROME 환경변수로 경로 변경)
python3 -m http.server 8765          # 저장소 루트에서
node snap.js out/a                   # 난수 고정, 인트로→모험(전투)→월드맵→수련장·낚시·대장간을 돌며 36개 상태의 계산 스타일·DOM·스크린샷 저장
node diff.js out/a out/b out/n1 out/n2   # 두 실행 비교. n1·n2(같은 코드 두 번 실행)에서 달라지는 값은 노이즈로 제외
node restyle.js out/a old.html new.html  # 같은 DOM에 두 스타일(<style>… 또는 <link>…)을 입혀 비교. 타이밍 영향 없음. CSS 수정 검증용
```
- `BASE=/aetheria-chronicle/ node snap.js …`로 GitHub Pages 하위 경로를 흉내 내고, 경로를 벗어난 요청이 있으면 알려 준다(Git Bash에서는 `MSYS_NO_PATHCONV=1` 필요).
- `SFX=1`이면 효과음을 켜고 생성된 오실레이터 수를 센다.
- 전투는 타이밍에 따라 진행이 갈라질 수 있다. CSS 변경은 `restyle.js`로, JS 변경은 `snap.js` 두 번 실행한 노이즈와 비교한다.

## 플레이테스트 기록 (Supabase)
- 프로젝트: `hyhgcbqwmhsgejtnoyrd` (다른 앱 테이블도 같이 있는 공용 프로젝트. `aeth_` 접두사만 이 게임 것)
- 클라이언트는 publishable 키로 **insert만** 한다(RLS). 조회는 대시보드나 service role로만.
- `aeth_events`: `start` / `beat`(약 60초마다, 화면이 보일 때만 누적한 초) / `end` / `milestone`(win·lose·clear1, 층 정보)
- `aeth_feedback`: 별점, 가장 재밌던 것, 재플레이 의사, 자유 의견, 닉네임(선택), 플레이 시간
- 설정의 "플레이 기록 보내기"를 끄면 이벤트를 보내지 않는다. 플레이 8분이 지나 월드맵에 돌아오면 의견 창을 한 번 띄운다.
- 요약 뷰 `aeth_play_summary`(테스터별), `aeth_session_summary`(세션별) 적용 완료. 정의는 `supabase/migrations/20261202_aeth_playtest_views.sql`.
- 분석 쿼리는 `supabase/playtest_queries.sql`.
- 판단 기준(합의된 것): 모르는 사람 10명 중 3명 이상이 시키지 않아도 두 판 이상 하면 출시 목표로 계속.

## 외부 리소스
- BGM은 모두 `assets/bgm/<키>.mp3`(world·battle·boss·village·forge·win). 전투·보스는 원곡의 마디 맞는 구간을 이어 붙인 약 2분 15초 무끊김 루프. 예전엔 Higgsfield CDN에서 불렀지만 앱 오프라인 재생을 위해 저장소로 옮겼다.
- 승리 징글(`BGM.jingle`)은 3.6초에서 페이드아웃하고, 전투 화면을 벗어나면 `BGM.endJingle()`로 바로 끊는다.
- 물고기 그림(`assets/sea/f_*`, `fb_*`)은 시트에서 잘라 와 옆 그림 조각이 붙어 있었다. 가장 큰 덩어리만 남기고 `fb_`는 여백까지 잘라 냈다(달빛 청새치의 달은 원래 그림). 새 그림을 잘라 올 때도 가장자리에 붙은 작은 조각이 없는지 확인한다.
- 그림·음악은 Higgsfield로 만들었다. 새 도트 스프라이트는 기존 외곽선 색 `#210a26`과 팔레트에 맞춘다.

## 남은 기획 (합의된 방향)
- 메인 스토리 중간에 미니게임을 한 번 클리어하면 월드맵에서 해금(현재는 4곳 모두 열려 있음). 장 핀(바위 광산 2장, 보랏빛 숲 3장, 하늘 성 최종장)은 앞 장을 클리어(`clear1`~`clear3`)하면 열리고, 누르면 `window.ADV_CH=<장>`으로 장 선택을 건너뛰고 그 장으로 출정한다. 핀 그림은 `assets/ui/pin_mine|forest|sky.png`.
- 동료(구현됨, `ALLY` in adv.js): 브론의 딸 세라(걸걸하고 약간 츤데레, 이름은 기존 에셋의 가칭을 그대로 씀). 합류 전 1장 중간 보스(가시돌이 대장)와 보스(슬라임 킹)에서 손님으로 함께 싸우고(세라 카드 2장, 필살 게이지 최소 50%. 킹 앞에서 '따라온 거 아니거든!' 하며 다시 나타남), 1장 클리어 컷씬에서 정식 합류(`aeth_adv_meta.allies.sera`). 이후 출정 때 `pickAlly`로 혼자/세라 선택. 세라를 고르면 카드 4장(shammer·splate·sspark·stemper)이 덱에 섞이고, 필살기는 합동 필살기 `forgeburst`(불꽃 단조, 컷인 `u_forge.webp`)로 바뀌며, 모찌는 전투 화면에서 빠진다. 세라 카드는 세라 스프라이트(`sb_idle`/`sb_atk`, 뒷모습. 대기 땐 망치 손잡이 끝을 쥐고 머리를 바닥에 둠)가 돌진한다. 리나는 전투에 투입하지 않음.
- 스토리 뼈대(합의): 탑 꼭대기 불이 보랏빛으로 변해 몹이 사나워짐. 복선은 보랏빛 결정(슬라임 킹 왕관·광산), 망치 손잡이와 탑 문의 같은 문양(브론이 뭔가 앎), 모찌의 기억(옛 전설을 앎, 날개 달린 수호자 석상, '탑의 불 예전엔 따뜻했는데'). 회수: 2장 광산에서 브론의 과거, 3장 등대=봉인(리나 편지 '등대가 보랏빛으로 깜빡여'), 최종장 모찌=탑의 불을 지키던 수호자. 대사는 `storyPre`·`storyMid`·`storyClear`.
- 가시돌이 대장 스프라이트는 오른쪽을 보고 있음(반전 여부 미정). 모찌 응원 포즈(`mb_cheer` 전투용 뒷모습, `assets/tower/mochi_cheer.png` 앞모습)는 날개를 V자로 펼친 그림으로 교체함.

## 장(챕터) 구조 (adv.js `CH`)
- `CH={1:{no,n,title,enc,mid,boss,bg},2:{…}}`. 런의 장은 `S.ch`(없으면 1), `chN()`·`chOf()`로 읽는다. 출정 순서는 `pickRun` = 장 선택(`pickCh`, `clear1` 이후에만) → 난이도 → 동료.
- 1장 초원의 층: 중간 보스 가시돌이 대장(hedge), 보스 슬라임 킹(king). 세라 손님 전투는 1장에서만.
- 2장 바위 광산: 몹 bat·mole·pebble·spider·kobold, 강적 amgolem·scorp, 중간 보스 두더지 반장 모그(foreman), 보스 자수정 거인(giant, 체력 절반에서 결정 거미 2마리 분열). 첫 출정 때 브론 안내(`M.mine2`)와 보급 유물. 배경은 `assets/adv/pl_mine/`(`plxBuild(el,'mine',dark)`, 강적·보스전은 `.dark`로 보랏빛). 대사 `storyPre2`·`storyMid2`·`storyClear2`(브론의 과거, 망치 문양=수호자, 서쪽 등대 아래 봉인 고리, 리나 편지). 사건은 `EVENTS`의 `ch`로 장을 가른다.
- 3장 보랏빛 숲: 몹 wisp·toad·swolf·vine·owl, 강적 alpha·moth, 중간 보스 고목 정령 옹이(treant), 보스 밤노래 마녀 벨라(witch, 체력 절반에서 도깨비불 2마리). 출발 때 최대 HP +8, 첫 출정 리나 편지(`M.forest3`), 유물과 희귀 카드. 배경 `pl_forest/`.
- 최종장 하늘 성: 몹 storm·harpy·armor·lamp·imp, 강적 gargoyle·griffin, 중간 보스 석상 기사단장 아르고(argo), 최종 보스 타락한 수호자 녹턴(noct, 체력 절반에서 힘 +3과 그림자 임프 2마리). 출발 때 최대 HP +16, 첫 출정 안내(`M.sky4`), 유물 2개. 배경 `pl_sky/`(하늘이 보이는 열주). 클리어하면 `ending()`이 엔딩 그림 `end.webp`를 보여 준다.
- 대사 화자에 `bella`(벨라), `noct`(녹턴) 초상화(`portrait_bella.png`·`portrait_noct.png`, 2×2 표정)가 있다. 옹이·아르고는 narr 따옴표로 말한다.
- 세계관 이름: 탑 꼭대기 불의 옛 이름이 에테르, 에테리아는 '그 불빛이 닿는 땅'(1장 클리어 때 카이가 설명). 보랏빛 결정은 땅속으로 스며 식은 에테르(2장 브론), 땅 이름을 붙인 건 수호자들(3장 옹이), 녹턴 앞 제단은 에테르의 제단. 엔딩에서 리나가 카이의 편지를 묶은 책 제목이 《에테리아 연대기》.
- 스토리 회수(확정): 수호자들은 불이 자신들을 조금씩 태워 없앤다는 걸 알고 번갈아 지켰다. 녹턴은 땅속 노래(영원한 밤이면 아무도 타지 않는다)를 믿고 타락했고, 모찌(본명 미르)가 스무 해 전 브론에게 봉인 고리를 맡긴 뒤 녹턴을 하늘 성에 봉인하다 힘을 다 써 작아졌다. 3장: 등대지기 벨라가 노래에 홀려 등대 밑 고리를 파냄, 옹이가 모찌를 '미르'라 부름, 클리어 때 모찌가 기억을 되찾고 하늘 성이 드러남. 최종장: 브론과 세라가 거인 심장 결정으로 두 번째 고리(새벽 고리)를 완성, 고리를 불에 넣어 금빛으로 되돌림, 녹턴은 남아 불을 지키고 모찌는 모찌로 남기로 함.
- 장 클리어는 `M['clear'+ch]`, 플레이테스트 마일스톤 `clear1`~`clear4`.

## 전투 규칙 메모
- 필살 게이지(`gUp`)는 체력으로 받은 피해 ×4%만큼 찬다. 방어로 막은 피해는 안 찬다. 값은 `S.ug`에 저장돼 런 안에서 다음 전투로 이어진다. 필살기 자체는 등대 수련장에서 배우고 장착한다(`aeth_tower.ult`).
- 보스가 체력 절반에서 낳은 몹(`spawn`)은 `wake`가 붙어 첫 적 턴을 쉬고 의도에 '💤 준비 중'을 띄운다. 마지막 카드로 분열시켜 턴이 자동으로 끝나도 바로 맞지 않게 하려는 것.
- 출정 준비 패널(장·위험도·동료 선택)엔 '◀ 월드로 돌아가기'(`W_BTN`·`wBind`)가 있다. 처음 들어올 때와 패배 직후 이 패널만 떠서 월드맵 버튼이 없었기 때문.
- 사건 칸 선택 결과는 `evRes(제목, 무슨 일이 있었는지, 효과 목록, 다음)`로 보여 준다.
- 유물 발동 연출 `relicFx`는 카이 몸통 기준(그림 위쪽 약 35%는 빈칸)으로 발밑 빛 고리·기둥, 방어 유물이면 몸을 감싸는 막을 띄운다.

## 그래픽 연출 (전투)
- 전투 배경은 레이어 5장(clouds·arch·floor·props·fg, Higgsfield 생성 후 156px 격자로 축소)을 겹친 시차 배경이다(`plxBuild(el,boss)`). 일반·강적은 `assets/adv/pl/`(유적), 보스·중보스는 `assets/adv/pl_boss/`(탑 꼭대기 관문, 보랏빛 화로·결정, 바닥에 원근 맞춘 마법진)이고 `.plx.boss`가 하늘색·위치를 덮어쓴다. 깊이별로 흔들리고, `shake()` 때 `plxKick`으로 흔들리고, 공격 돌진 때 `plxCam`이 카이 이동 반대 방향으로 배경을 밀며 최대 약 9% 확대했다가 돌아온다. `?pl=0`을 붙이면 기존 한 장 배경(bg_field1·bg_boss1)으로 비교할 수 있다.
- 카이 스프라이트 머플러: `tools/scarf/build.py`가 원본(`tools/scarf/src/kb_<pose>.png`)에서 몸 밖으로 나간 꼬리를 지운 몸통을 만들고, 원본 빨강 4단계와 외곽선 `#210a26` 계열로 그린 꼬리 두 가닥(물결·비틀림)을 얹어 `kb_<pose>_f0~5.png`와 `kb_<pose>.png`(=f0)를 만든다. `scarfStart()`가 0.11초마다 프레임을 돌린다. 꼬리를 미리 합성해 두는 이유는 카이 `<img>` 하나에 걸린 포즈 교체·흔들림·회전 효과를 꼬리도 그대로 따라가게 하려는 것이다. 꼬리 모양은 build.py의 `POSE`(지울 경계 `cut`, 꼬리 `tails`)에서 고친다.

- 물빛 낚시(sea.js)도 레이어로 그린다: `l_sky`(구름이 천천히 흐름, 0.12배) → `l_far`(먼 해안, 0.35배) → `l_main`(기존 bg에서 위쪽 하늘에 이어진 하늘색·구름 픽셀만 지운 것, 1배) → 물속 빛줄기·거품·수면 반짝임 → 물고기·리나·낚싯줄 → `l_fg`(해초, 1.3배, 줄 단위로 흔들림). 해저 지형은 게임 판정과 맞물려 있어 `l_main`은 기존 그림 그대로다.
- 낚싯줄은 16마디 베를레 밧줄(`rope`)이다. 대기 중엔 처지고, 감기·입질·파이팅 때 팽팽해지고, 물속에선 저항을 받고, 물고기가 달아날 때 떨린다. 챔질과 달아나기 시작 때 화면이 살짝 흔들린다(`kick`). `?pl=0`이면 기존 한 장 배경.
- 공격 때 `orbit3d`가 장면(bBg·stage·foes·bFg·pops)을 개별 `rotate` 속성으로 살짝 요·롤 회전시킨다(`#vBattle.orb3`에 원근). 카이는 몸을 틀고, 맞은 몹은 뒤로 젖혀진다. `transform`을 쓰는 `shake`와 겹치지 않으려고 `rotate`·`scale` 속성을 쓴다.
- 필살기 컷인: `u_tempest`·`u_fang`·`u_forge`는 그림 위에 영상(`u_<id>.mp4`, Higgsfield seedance로 그림을 움직임, 640px·약 3.4초·무음)을 1.25배속으로 재생하고 컷인을 2.65초로 늘린다(`ULT_VID`, `ultVid`). 전투 시작 때 장착 필살기 영상을 미리 받는다. `OPT.motion`이 꺼져 있으면 기존 정지 그림 연출.
- 카드 드래그: 공격 카드를 몹 위에 올리면 카드가 작아져 손가락 위로 비키고, 몹에 조준 괄호(`#aimR`)와 "여기!"가 뜬다. 놓거나 탭-선택 후 몹을 누르면 `flyCard`로 카드가 작아지며 몹에게 날아간 뒤 `playCard`가 실행된다.
- 브론의 대장간(forge.js): 배경 그림의 화로 불꽃을 지운 패치(`mkPatch`) 위에 4px 격자 불꽃을 매 0.05초 다시 그린다(`fireStep`, 위로 흐르는 값 노이즈 → 12단계 팔레트, 아치 모양으로 잘라 냄). 퍼즐이 진행 중이거나 망치질(`flare`)하면 불꽃이 커진다. 불빛 깜빡임(`flick`)에 맞춰 화로에서 먼 곳이 어두워지고 브론 그림자 길이가 흔들린다. 화로 위 아지랑이, 망치질 때 모루 위 납작한 충격파·확대·불티 튕김, 카메라보다 빨리 움직이는 앞쪽 큰 불티와 흔들리는 쇠사슬이 있다.
- 등대 수련장(tower.js): 구름 3겹(`cloudLayer`, 0.25·0.6·1.35배)을 320px 조각마다 시드 난수로 만들어 끝없이 이어 붙인다(조각 재활용). 높이(`camY`)에 따라 노을→보랏빛→밤 팔레트로 구름 색이 바뀌고, 달·오로라가 나타나고, 바람 줄무늬가 늘어난다. 배경 그림 위쪽 경계는 하늘색 그라데이션으로 덮어 이음매를 없앴다. 등대 불빛이 회전하며 비추고(`beam`, 정면을 볼 때 섬광), 낮은 곳엔 갈매기가 난다. 블록은 네모 그대로다(원판 윗면은 넣지 않기로 함). 어긋나게 놓으면 탑이 용수철처럼 흔들리며(`sway`), PERFECT면 블록 둘레로 금빛 네모 테두리가 퍼진다.
- `OPT.motion`이 꺼져 있으면 구름 흐름·해초 흔들림·빛줄기·화면 흔들림을 끈다.

## 디버그 팁
테스트용으로 IIFE 내부 함수를 꺼내려면 임시 사본에서 `window.CARTS.adv={` 앞에 `window.__A={newRun,startBattle,mkFoe,renderB,talk};`를 넣고 `go`를 `window.__go`로 노출해 Playwright로 화면을 찍었다. 본 파일에는 넣지 않는다.

## 쇠 먹는 밤 (별도 게임, `soe/`)
- 이 저장소에 함께 올린 별개 게임. 배포 주소: https://jayden1216.github.io/aetheria-chronicle/soe/
- `soe/index.html` 한 파일에 그림·글꼴·코드가 모두 들어 있다. 원본 작업물은 claude.ai 프로젝트 "게임 만들기"에서 관리하고, 여기에는 묶은 결과만 올린다. 이 파일을 직접 고치지 말고 다시 묶어서 덮어쓴다.
- 도입은 수묵 애니메이션 영상이다(`intro()`, 45초, 540×960, 약 3.6MB, 자막·음악 포함). 6구간을 차례로 만들며 앞 구간의 실제 마지막 프레임을 다음 구간 시작 프레임으로 넣었고, 모델이 첫 프레임을 약 3% 확대·어둡게 바꾸는 것은 이어 붙일 때 맞춤 보정(어파인·밝기, 0.75초에 걸쳐 원래대로)과 0.33초 혼합으로 없앴다. 영상은 Higgsfield CDN 주소(`IV_SRC`·`IV_POS`)에서 불러오고, 시작 화면(gate)이 뜰 때 미리 받는다. 재생이 막히면 소리를 끄고 다시 시도하고, 그래도 안 되면 예전 그림 도입(`introOld()`)으로 넘어간다. 10초 동안 멈춰 있으면 첫 화면으로 넘어간다. 플레이테스트 단계값 `intro_video`·`intro_skip`·`intro_fallback`·`intro_stall`.
- 배경음(`BGMU`: forge·night·battle·end)과 무겸·서린 감탄사·목욕 장면 소리(`VOXU`)는 Higgsfield 생성 결과 CDN(`d8j0ntlcm91z4.cloudfront.net`) mp3를 `<audio>`로 재생한다. 설정 창(오른쪽 위 톱니)에서 배경음·효과음·목소리 볼륨(`soe_opt`)과 의견 보내기(`soe_feedback` 테이블, insert만)를 다룬다.
- 마지막 주: 불의 검(불의 비밀을 안 채로 처음 가치 20만 배, `tier` 18)을 숨겨 두면 `endFire`, 없으면 검 싸움 미니게임 `bladeFight`(베기 타이밍·피하기 방향, 불가살 체력=숨긴 검 가치 합의 75%)로 `endBlade`/`endSword`. 결말 그림 `end_*`, 마을 셋을 다 지키면 `end_vil`, 서린의 마음 4 이상이면 혼례 `end_wed`. 장면 보기는 `meta.seen`으로 잠금/해제.
- 추가 그림 `XIMG`(서린 등장 레이어 `sr_bg`·`sr_l`·`sr_r`)도 Higgsfield CDN에서 따로 받는다(`ximg()`, 부팅을 막지 않음). 못 받으면 문은 예전 사각형 그림, 서린 등장은 `cutSeorinOld()`로 돌아간다. CDN 그림은 CORS 헤더가 없어 `crossOrigin`을 붙이면 안 되고, 메인 캔버스에서 `getImageData`를 쓰면 안 된다(오염됨).
- 비밀의 문은 문짝 검을 쓰면 그 판에만 대장간 오른쪽 벽(모루 옆)에 생기고(`run.door`), 열쇠 검으로 빗장을 풀어야(`run.key`) 검의 방이 열린다. 새 판에서는 사라진다. 망치질 탭 뒤 1.2초 안에 문을 눌러도 열리지 않는다.
- 서린 등장(`cutSeorin`)은 같은 구도로 만든 두 장(문 닫힌 그림·문 없이 눈보라 속 서린이 선 그림)에서 문짝만 잘라 `leaf()`로 원근 회전시킨다. 문짝 위치는 `SRL`(180×320 그림 기준 단위).
- 소모품 참숯(`char`, 망치질 전 검의 처음 가치 ×2)과 땜쇠(`ttam`, 검이 부러지면 확인 창을 띄워 부러지기 전으로 되돌림, 손으로 누르는 버튼은 없음)의 아이콘 `IMG.ic_char`·`IMG.ic_ttam`도 Higgsfield CDN 주소다. 서린의 눈·엿보기로 본 패로 친 망치질 뒤에는 0.5초 동안 입력을 막는다(빠른 두 번째 탭이 무작위 패를 뽑아 '본 것과 다르다'고 느끼는 문제).
- 에테리아 연대기의 localStorage 키(`aeth_*`)와 겹치지 않는다. 쇠 먹는 밤은 `soe_pid`와 자체 저장 키를 쓴다.
- 플레이테스트 기록은 같은 Supabase 프로젝트의 `soe_events`(insert만 허용)에 쌓인다. GitHub Pages에서만 보내고 `?track=0`이면 끈다. 요약 뷰 `soe_session_summary`·`soe_player_summary`·`soe_dropoff`, 분석 쿼리 `supabase/soe_playtest_queries.sql`.
- 안드로이드 앱은 `app-soe/`(에테리아 앱 `app/`과 별개). 웹 파일은 고치지 않고 `app-soe/build-www.mjs`가 빌드할 때 보상형 광고·광고 제거 결제 코드를 끼워 넣는다. `soe/index.html`을 새로 묶은 뒤에는 `cd app-soe && npm ci && MEDIA=skip npm run www`로 끼워 넣을 자리가 그대로인지 확인한다. 자세한 내용은 `app-soe/README.md`.
