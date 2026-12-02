# 에테리아 연대기 (Aetheria Chronicle)

JRPG풍 도트 모바일 웹게임. 메인은 덱빌딩 로그라이트 "용사의 모험"(카이·모찌), 미니게임(물빛 낚시, 브론의 대장간, 등대 수련장)이 메인을 돕는 구조다.
GitHub Pages로 배포한다: https://jayden1216.github.io/aetheria-chronicle/ (main 브랜치 푸시 = 배포, 1~2분 소요)

## 작업 원칙
- 대상 기기는 세로 모바일(약 412×915). 변경 후 반드시 모바일 뷰포트로 화면을 확인한다.
- 빌드 도구 없음. `index.html`을 그대로 연다. 로컬 확인은 `python3 -m http.server 8765` 후 `http://localhost:8765/`.
- 한국어 UI. 대사·안내문은 짧고 구체적으로.
- 저장은 모두 localStorage. 키를 바꾸면 기존 테스터 진행이 날아가므로 키 이름은 유지한다.
  - `aeth_adv_meta`(메타 진행), `aeth_adv_run`(현재 런), `aeth_sea`, `aeth_forge`, `aeth_tower`, `aeth_opt`(설정), `aeth_coach`(첫 접속 가이드 완료), `aeth_pid`(익명 테스터 ID), `aeth_fb`(의견 제출 여부)

## 파일 구조 (현재)
```
index.html        약 820KB. CSS·JS·일부 이미지(base64)가 전부 들어 있음
assets/adv        용사의 모험: 전투 스프라이트(kb_* 카이 뒷모습, mb_* 모찌, b_* 보스, e_* 몹), 카드 일러스트(c_*), 초상화(portrait_*, 2×2 표정 시트)
assets/sea        물빛 낚시 (리나, 물고기)
assets/forge      브론의 대장간
assets/tower      등대 수련장
assets/ui         월드맵(world.webp), 핀 아이콘, 보스 연출
supabase/         플레이테스트 DB 마이그레이션과 분석 쿼리
```

### index.html 안의 구성 (줄 번호는 대략)
| 구간 | 내용 |
|---|---|
| 9–799 `<style>` | 전체 CSS. 뒤쪽에 덧씌우기(override) 블록이 여러 겹 쌓여 있음(`!important` 다수) |
| 17–18 | 폰트 woff2 base64 (약 40KB) |
| 806–807 | 인트로 배경·로고 webp base64 (약 460KB) ← 가장 큰 덩어리 |
| 917–958 `<script>` | 전역: `OPT`(설정), `BGM`(배경음악), `PT`(플레이테스트 기록), 스프라이트 데이터 |
| 959–1089 | 등대 수련장 `CARTS.tower` |
| 1090–1425 | 물빛 낚시 `CARTS.fish` |
| 1426–1588 | 브론의 대장간 `CARTS.forge` |
| 1589–2090 | 용사의 모험 `CARTS.adv` (전투, 맵, 대화 `talk()`, 카드) |
| 2091–2260 | 물빛 마을 `CARTS.sea` |
| 2261–끝 | 월드맵 `CARTS.menu`(핀, 설정, 의견, 첫 접속 가이드), 인트로, 화면 전환 `go(id)` |

각 카트는 IIFE로 닫혀 있고 `window.CARTS.<id>`에 입력 핸들러를 등록한다. 화면 전환은 `go(id)`.

## 다음 작업 1순위: index.html 줄이기·쪼개기
목표는 기능 변화 없이 파일을 나누고 중복을 걷어내는 것. 단계마다 화면을 확인하고 커밋한다.
1. base64 이미지 2장(806–807줄)을 `assets/ui/intro.webp`, `assets/ui/logo.webp`로 빼기. 460KB 감소.
2. 폰트 base64를 `assets/fonts/*.woff2`로 빼고 `@font-face`에서 참조.
3. CSS를 `css/base.css` + 카트별 파일로 분리하고, 같은 선택자를 덮어쓰는 override 블록(예: `#scrMenu .pin`, `#scrAdv .stage .kai`)을 하나로 합쳐 `!important`를 걷어낸다.
4. JS를 `js/core.js`(OPT·BGM·PT·공용), `js/carts/{adv,sea,fish,forge,tower,menu}.js`로 분리. 처음엔 IIFE 그대로 옮기고, 이후 ES 모듈로 전환.
5. 카트마다 따로 있는 `tone()`/`buzz()` 효과음 함수를 core로 통합.
6. 스프라이트 JSON(`window.SPR`, 약 35KB)을 `assets/spr.json`으로 분리해도 된다.
7. 서비스워커로 assets 캐시(오프라인·재방문 로딩 개선)는 분리 후에.

주의: 분리할 때 `<script>` 순서(전역 → 카트 → 메뉴)를 유지한다. `ASSET` 경로 상수와 `CART` 전역에 의존하는 코드가 많다.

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
- BGM 6곡은 Higgsfield CDN(`d2ol7oe51mr4n9.cloudfront.net`)에서 불러온다(`BGM` 모듈의 `SRC`). 저장소에 mp3가 없다. 받아서 `assets/bgm/`에 넣고 경로를 바꾸는 것을 권장.
- 그림·음악은 Higgsfield로 만들었다. 새 도트 스프라이트는 기존 외곽선 색 `#210a26`과 팔레트에 맞춘다.

## 남은 기획 (합의된 방향)
- 메인 스토리 중간에 미니게임을 한 번 클리어하면 월드맵에서 해금(현재는 4곳 모두 열려 있음). 잠긴 곳: 바위 광산(2장), 보랏빛 숲(3장), 하늘 성(최종장).
- 동료 확장: 출정 때 동료 1명만 골라 카이 옆에 세우고, 그 동료 카드 4~5장이 덱에 섞임. 콤비 필살기는 카이+동료 조합별. 모찌는 전투에서 빠지고 조언 마스코트.
- 브론의 딸(걸걸하고 약간 츤데레)이 동료로 합류 예정. 리나는 전투에 투입하지 않음.
- 가시돌이 대장 스프라이트는 오른쪽을 보고 있음(반전 여부 미정). 모찌 응원 포즈는 날개 펼친 버전을 새로 그리면 좋음.

## 디버그 팁
테스트용으로 IIFE 내부 함수를 꺼내려면 임시 사본에서 `window.CARTS.adv={` 앞에 `window.__A={newRun,startBattle,mkFoe,renderB,talk};`를 넣고 `go`를 `window.__go`로 노출해 Playwright로 화면을 찍었다. 본 파일에는 넣지 않는다.
