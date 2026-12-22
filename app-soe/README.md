# 쇠 먹는 밤 안드로이드 앱

`soe/index.html`(웹 버전)을 Capacitor로 감싼 앱이다. 원본은 고치지 않고, 빌드할 때 `build-www.mjs`가 광고·결제 코드를 끼워 넣고 CDN의 그림·영상·소리를 앱 안으로 받는다. 웹 버전에는 광고가 없다.

- 패키지 이름: `io.github.jayden1216.soe` (스토어에 한 번 올리면 못 바꾼다. 바꾸려면 첫 업로드 전에 `capacitor.config.json`, `android/app/build.gradle`, `strings.xml`, 자바 폴더를 같이 고친다)
- 최소 안드로이드 8.0(API 26), 대상 API 37

## 광고와 결제 (`src/mon.js`)
4주째부터 이용자가 버튼을 눌러야만 광고가 나온다. 배너와 전면 광고는 없다.

| 자리 | 보상 | 제한 |
|---|---|---|
| 검이 부러졌을 때 | 부러지기 전으로 되살리기. 땜쇠가 없고 검의 가치가 이번 주 바칠 양의 절반 이상일 때만 묻는다 | 한 판에 2번 |
| 밤의 상점 | 쇳조각 5개 | 한 주에 1번 |
| 세 마을이 모두 불탔을 때 | 이번 주를 처음부터 다시 | 한 판에 1번 |

- 광고 제거: 구글 플레이 일회성 제품 `remove_ads`. 산 사람은 같은 보상을 같은 횟수만큼 광고 없이 받는다. 제품이 등록되기 전에는 구매 버튼이 안 보인다.
- 기록: `soe_events`에 `ad_done`, `ad_skip`, `ad_none`, `ad_fail`, `ad_reward`, `buy_open`, `buy_done`, `buy_stop`. 앱에서 온 기록은 `ver`가 `app-`로 시작한다.

웹 버전이 바뀌어 끼워 넣을 자리를 못 찾으면 빌드가 멈추고 어느 문장인지 알려 준다. 그때 `build-www.mjs`의 `rep(...)`를 새 코드에 맞춘다.

## 빌드
GitHub Actions `soe android app`이 `app-soe/**`가 바뀌거나 직접 실행할 때 만든다. 웹 버전만 고쳤을 때는 직접 실행한다.
- `soe-apk-test`: 휴대폰에 깔아 보는 APK. 광고는 항상 구글 테스트 광고
- `soe-aab-real-ads` / `soe-aab-test-ads`: 스토어용. 정식 출시에는 `real-ads`만 쓴다

저장소 Settings › Secrets and variables › Actions
- 광고 ID는 `soe-android.yml`에 적혀 있다(앱에 그대로 들어가는 공개 값). 바꾸려면 Variables `SOE_ADMOB_APP_ID`, `SOE_ADMOB_REWARD_ID`를 넣는다
- Secrets(쇠 먹는 밤 전용): `SOE_KEYSTORE_B64`, `SOE_KEYSTORE_PASSWORD`, `SOE_KEY_ALIAS`, `SOE_KEY_PASSWORD`

### 업로드 키 만들기 (한 번만)
Java가 깔린 컴퓨터의 터미널에서 실행한다. 비밀번호는 직접 정한다. 이름·조직을 묻는 칸은 비워도 된다.
```
keytool -genkeypair -v -keystore soe-upload.jks -alias soe -keyalg RSA -keysize 2048 -validity 10000
```
키 파일을 글자로 바꾼다.
```
# 윈도우(PowerShell)
[Convert]::ToBase64String([IO.File]::ReadAllBytes("$PWD\soe-upload.jks")) | Set-Content soe-upload.txt
# 맥
base64 -i soe-upload.jks -o soe-upload.txt
```
https://github.com/Jayden1216/aetheria-chronicle/settings/secrets/actions 에서 New repository secret으로 네 개를 넣는다.

| 이름 | 값 |
|---|---|
| `SOE_KEYSTORE_B64` | soe-upload.txt 안의 글자 전부 |
| `SOE_KEYSTORE_PASSWORD` | 정한 비밀번호 |
| `SOE_KEY_ALIAS` | `soe` |
| `SOE_KEY_PASSWORD` | 정한 비밀번호(위와 같음) |

`soe-upload.jks`와 비밀번호는 저장소에 올리지 말고 따로 백업한다.

**자기 앱의 실제 광고를 직접 누르면 AdMob 계정이 정지될 수 있다.** 시험할 때는 `soe-apk-test`를 쓰거나 AdMob에 테스트 기기를 등록한다.

## Play Console 답변 (privacy.html과 맞춘 것)
- 광고: 있음 / 인앱 구매: 있음 / 광고 ID 사용: 예(광고, 분석, 사기 방지)
- 데이터 보안: 앱 활동, 기기 ID, 대략적인 위치(AdMob이 IP로 추정), 진단 정보. 광고 관련 항목은 구글과 '공유'로 표시. 구글의 AdMob 데이터 공개 안내와 대조해 최종 입력한다
- 등급 설문: 공포 분위기, 불타는 마을, 목욕 장면(뒷모습·어깨 위)을 사실대로 적는다
- 타깃 연령: 13세 이상
- 개인정보처리방침: https://jayden1216.github.io/aetheria-chronicle/soe/privacy.html
