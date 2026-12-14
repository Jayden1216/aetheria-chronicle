# 에테리아 연대기 안드로이드 앱 (구글 플레이 출시 준비)

웹 게임을 Capacitor로 감싼 앱이다. 게임 파일(index.html, css, js, assets)은 앱 안에 들어가므로 인터넷 없이도 돌아간다. 배경 음악 4곡과 구글 폰트, 플레이 기록 전송만 인터넷을 쓴다.

- 패키지 이름: `io.github.jayden1216.aetheria` (스토어에 한 번 올리면 바꿀 수 없다. 바꾸려면 첫 업로드 전에 `capacitor.config.json`과 `android/app/build.gradle`을 같이 고친다)
- 최소 안드로이드 8.0(API 26), 대상 API 37 (Capacitor 9)
- 세로 고정, 상태 표시줄·내비게이션 바 숨김, 뒤로 가기는 게임 화면이면 월드맵으로, 월드맵이면 앱 종료

## 폴더
```
app/
  capacitor.config.json   앱 이름·ID
  sync-www.sh             저장소 루트의 게임 파일을 www/로 복사
  make-res.py             아이콘·스플래시를 icon-512.png, assets/ui/logo.webp로 다시 만든다
  android/                안드로이드 프로젝트 (Capacitor가 만든 것 + 세로 고정·전체 화면·뒤로 가기 수정)
  store/                  스토어 등록용 스크린샷 6장(1030×2060), 그래픽 이미지(1024×500), 아이콘(512)
```

## 빌드
GitHub Actions의 `android app` 워크플로가 만든다(`app/**`가 바뀌어 푸시되거나 Actions 화면에서 직접 실행).
- `aetheria-apk-debug`: 휴대폰에 바로 깔아 보는 테스트용 APK
- `aetheria-aab-release`: 스토어에 올리는 AAB. 업로드 키 Secrets가 있어야 서명된다
- versionCode는 워크플로 실행 번호, versionName은 `app/package.json`의 version

게임을 고친 뒤 앱에 반영하려면 워크플로를 다시 돌리면 된다(빌드할 때 루트의 최신 파일을 복사한다). 스토어 앱은 새 AAB를 올려야 바뀐다.

로컬에서 빌드하려면 Node 24, JDK 21, Android SDK가 필요하다.
```
cd app && npm ci && npm run sync
cd android && ./gradlew assembleDebug
```

## 출시까지 해야 할 일 (사람이 직접)
1. Google Play Console 개발자 계정 만들기(1회 25달러, 신원 확인). 개인 계정은 처음 만든 앱을 프로덕션에 내기 전에 **테스터 12명이 14일 동안 비공개 테스트**를 해야 한다.
2. 업로드 키 만들기(한 번만, 잃어버리면 안 됨):
   ```
   keytool -genkeypair -v -keystore upload.jks -alias upload -keyalg RSA -keysize 2048 -validity 10000
   base64 -w0 upload.jks > upload.b64   # macOS: base64 -i upload.jks -o upload.b64
   ```
   저장소 Settings → Secrets and variables → Actions에 넣는다: `ANDROID_KEYSTORE_B64`(upload.b64 내용), `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`(upload), `ANDROID_KEY_PASSWORD`.
3. `privacy.html`의 `__CONTACT_EMAIL__`을 문의 받을 이메일로 바꾸고 배포한다. 스토어에 넣을 주소: `https://jayden1216.github.io/aetheria-chronicle/privacy.html`
4. Play Console에서 앱 만들기 → 아래 내용으로 스토어 등록정보, 앱 콘텐츠(데이터 보안·등급·광고 없음·타깃 연령) 채우기 → 비공개 테스트 트랙에 AAB 올리기.

## 스토어 등록정보 초안
- 앱 이름(30자): 에테리아 연대기
- 짧은 설명(80자): 카드와 주사위로 싸우는 도트 덱빌딩 RPG. 탑의 불을 되찾는 카이와 모찌의 모험!
- 카테고리: 게임 › 롤플레잉 (또는 카드)
- 자세한 설명:
  ```
  시련의 탑 꼭대기 불이 보랏빛으로 변하자, 순하던 몬스터들이 사나워졌다.
  견습 용사 카이와 날개 달린 꼬마 모찌가 불을 되찾으러 떠난다.

  ■ 카드와 주사위로 싸우는 덱빌딩 전투
  공격 카드를 몬스터에게 끌어다 놓고, 주사위를 굴려 피해를 정한다. 6이 나오면 두 배!
  모닥불에서 카드를 강화하고, 상점에서 약한 카드를 빼며 나만의 덱을 만든다.

  ■ 4개의 장, 이어지는 이야기
  초원의 층, 바위 광산, 보랏빛 숲, 하늘 성. 장마다 다른 몬스터와 중간 보스, 장 보스가 기다린다.
  대장장이의 딸 세라와 함께 싸우면 합동 필살기 '불꽃 단조'를 쓸 수 있다.

  ■ 쉬어 가는 미니게임
  물빛 마을에서 낚시를 하고, 브론의 대장간에서 장비를 벼리고, 등대 수련장에서 블록을 쌓아 필살기를 익힌다.
  미니게임에서 얻은 것이 모험을 돕는다.

  ■ 광고 없음, 결제 없음
  ```
- 그래픽: `store/icon_512.png`, `store/feature_1024x500.png`, 휴대전화 스크린샷 `store/shot1~6.png`

## 앱 콘텐츠 답변 (privacy.html과 맞춘 것)
- 광고: 없음
- 데이터 보안
  - 수집: 예 / 공유: 아니요 / 전송 중 암호화: 예(HTTPS)
  - 앱 활동 › 앱 상호작용(플레이 시간, 화면, 승패): 분석 목적, 선택 사항(설정에서 끌 수 있음)
  - 앱 활동 › 기타 사용자 제작 콘텐츠(의견·별점·닉네임): 앱 기능·분석, 선택 사항
  - 기기 또는 기타 ID(익명 테스터 ID, User-Agent): 분석
  - 삭제 요청: 이메일로 받음(privacy.html 5항)
- 콘텐츠 등급(IARC): 판타지 폭력(만화풍 몬스터와 싸움), 사용자 간 소통 없음, 도박 요소 없음(주사위는 게임 규칙) → 대체로 전체이용가 또는 7세 예상
- 타깃 연령: 13세 이상 권장(13세 미만을 포함하면 가족 정책 심사가 추가된다)
