# Celestial K-Oracle — Android app (Google Play)

메이저 아르카나 22장 타로 + 한국 사주(네 기둥) 리딩을 **100% 오프라인**으로 제공하는 네이티브 안드로이드 앱입니다.
기존 웹 프로토타입(`tarot-proto/`, celestial-k-oracle.pages.dev)의 6개 언어 콘텐츠와 사주 계산 엔진을 이식하고, 앱용으로 오늘의 카드·역방향 해석·오늘의 운세·심층 해석·리딩 기록·보상형 광고 잠금 해제를 더했습니다.

- **저장소:** https://github.com/ones4u/celestial-k-oracle-app
- **웹 미리보기 (같은 번들):** https://ones4u.github.io/celestial-k-oracle-app/ — 브라우저에서는 네이티브 광고 대신 안내 모달이 뜹니다.
- **개인정보처리방침 공개 URL (Play Console 입력용):** https://ones4u.github.io/celestial-k-oracle-app/privacy.html (`store-assets/privacy-policy.md`를 `tools/make_privacy_page.py`로 변환)
- **최신 빌드:** GitHub Actions `Build APK & AAB` (Artifacts: `celestial-k-oracle-app-apk`, `celestial-k-oracle-app-aab`), 로컬 사본 `dist/`

| 항목 | 값 |
|---|---|
| 패키지 | `com.ones4u.celestialkoracle` |
| 버전 | 1.0.0 (versionCode 1) |
| minSdk / targetSdk / compileSdk | 24 / 35 / 35 |
| 언어 | Kotlin 2.0.21 · Material 3 (appcompat + XML 뷰) |
| AGP / Gradle / JDK | 8.7.3 / 8.11.1 (wrapper 포함) / 17 |
| 광고 | Google AdMob `play-services-ads:23.6.0` + UMP `user-messaging-platform:3.1.0` |
| 웹 번들 | `app/src/main/assets/www/index.html` (자체 완결 단일 파일, 254KB, CDN 없음) |

## 구조

```
celestial-k-oracle-app/
├── app/src/main/
│   ├── java/com/ones4u/celestialkoracle/
│   │   ├── MainActivity.kt      # WebView 셸, 하단 NavigationBar, 툴바, 인셋/뒤로가기, 햅틱
│   │   ├── AdManager.kt         # UMP 동의 → 배너(적응형)·전면·보상형 로드/노출 빈도 제어
│   │   └── WebAppBridge.kt      # window.CKOAndroid: isNative / showRewarded / readingCompleted / haptic
│   ├── res/
│   │   ├── values/admob.xml     # ★ 광고 ID 4개 (출시 전 교체할 유일한 파일)
│   │   ├── layout/activity_main.xml
│   │   ├── menu/bottom_nav_menu.xml
│   │   ├── mipmap-*/            # 런처 아이콘 (어댑티브 + 레거시 PNG)
│   │   └── ...
│   └── assets/www/index.html    # 빌드 산출물 (web-src/* → build.py)
├── web-src/                     # 편집 가능한 웹 앱 소스
│   ├── p1_head.html / p1b_extra.css / p2_body.html
│   ├── 20_i18n.js / 21_i18n_app.js      # UI 문구 6개 언어
│   ├── 30_tarot_a.js / 31_tarot_b.js    # 메이저 아르카나 22장 (정방향)
│   ├── 32_tarot_rev.js                  # 22장 × 6개 언어 역방향 해석
│   ├── 40_saju_text.js / 41_daily_text.js  # 사주 텍스트, 오늘의 운세·심층 해석 텍스트
│   ├── 50_saju.js               # 절기(태양 황경)·사주팔자 계산 엔진
│   ├── 60_app.js                # 앱 로직 (오늘의 카드·타로·사주·기록·보상형 잠금)
│   └── build.py                 # web-src → assets/www/index.html (+ docs/index.html 미리보기)
├── docs/index.html              # GitHub Pages 미리보기 (같은 번들, 브라우저에서 체험)
├── store-assets/
│   ├── icon_512.png             # Play Store 아이콘
│   ├── feature_1024x500.png     # 피처 그래픽
│   ├── privacy-policy.md        # 개인정보처리방침 (연락처 frise4u@gmail.com)
│   └── store-listing.md         # 영문/한국어 소개문 + Data safety 답안 + 체크리스트
├── tools/make_assets.py         # 아이콘·피처 그래픽·레거시 mipmap 생성 (Pillow)
├── .github/workflows/build.yml  # main 푸시 시 APK + AAB 빌드 → Artifacts 업로드
└── dist/                        # Actions에서 내려받은 .apk 보관 (git 제외)
```

## 앱 기능

### 1. 오늘의 타로 카드 (Today's Tarot)
- 오늘 날짜(`YYYY-MM-DD`)를 FNV-1a 해시에 넣어 22장 중 한 장과 정/역방향을 결정 → **하루 동안 같은 카드**, 6개 언어에서 동일.
- 카드를 탭하면 3D 플립 애니메이션으로 앞면 공개. 역방향이면 카드가 거꾸로 돌아가고 `Reversed` 배지가 붙습니다.
- 키워드 3개 + 해석 + 역방향 안내 문장. CTA로 세 장 배열 이동.

### 2. 세 장 배열 + 네 번째(결과) 카드 — 보상형 광고
- 22장 덱을 섞어 세 장을 뽑으면 **과거(Past) · 현재(Present) · 조언(Advice)** 자리로 공개. 각 카드는 35% 확률로 역방향이며, 역방향 해석(22장 × 6개 언어)이 따로 있습니다.
- 세 장을 모두 뽑으면 `Outcome`(결과) 4번째 자리가 잠긴 채 표시됩니다. **보상형 광고를 끝까지 보면** 오늘 하루 잠금 해제되어 네 번째 카드를 뽑을 수 있습니다(자정에 초기화).
- 세 장이 완성될 때 전면 광고 이벤트를 네이티브에 알립니다(아래 빈도 제한).

### 3. K-사주 (Four Pillars)
- 생년월일·시간(모름 선택 가능)·UTC 오프셋·이름(선택) 입력.
- `50_saju.js`가 태양 황경(저정밀 Meeus)으로 12절기를 계산해 **입춘 기준 연주**, **절입 기준 월주**, JDN 기반 일주(23시 교체), 시주를 산출하고 오행 개수를 셉니다.
  - 기존 웹 프로토타입에서 `sxtwl` 천문력 2,748개 표본과 대조 검증된 엔진을 그대로 이식.
- 무료 제공: 사주팔자 4기둥(한자+오행)·일간(음양/오행)·오행 균형 막대그래프·성격/재물/애정·주의할 점(균형 코멘트) + **오늘의 운세**.
- **오늘의 운세(무료, 매일 갱신)**: 오늘 일진의 천간 오행과 사용자 일간의 생극 관계(비견·인성·식상·재성·관성)로 제목·조언·기운 별점(✦)을 만들고, 강약(신강/신약)에 따른 **나를 돕는 오행**과 **행운의 색**을 제시합니다.
- **심층 K-사주 해석(보상형 광고)**: 일간의 강약과 근거(지지 글자 수), 나를 돕는 오행 2개와 활용법, 일간 오행별 직업·재물 심화 조언, 이번 달 월주(천간 오행 × 일간 관계)의 흐름. 광고를 끝까지 보면 **오늘 하루** 열려 있습니다.

### 4. 리딩 기록 (로컬 저장)
- `localStorage`(`cko.history`, 최대 40건): 오늘의 카드, 세 장(필요 시 네 장) 배열, 사주 입력값.
- 기록 목록에서 **열기** → 타로는 해당 카드들을 다시 펼쳐 보여 주고, 사주는 저장된 생년월일시로 차트를 다시 계산합니다.
- **기록 지우기** → 확인 모달 후 삭제. 서버 전송 없음.

### 5. 6개 언어
- English(기본) · Deutsch · Français · Nederlands · Español · 한국어. 헤더 버튼으로 즉시 전환, `cko.lang`에 저장, 모든 동적 화면(카드·리딩·오늘의 운세·기록·모달) 재렌더링.

## AdMob 구조

| 포지션 | 형식 | 노출 시점 | 비고 |
|---|---|---|---|
| 하단 배너 | 앵커드 적응형 배너 | 항상(로드 성공 시) WebView 아래·하단 내비게이션 위 | 로드 실패 시 60초 후 재시도, 성공 전엔 영역 숨김 |
| 전면 | Interstitial | 리딩 완료 이벤트 기준 — **첫 리딩 제외**, 이후 2회마다, 최소 80초 간격 | 타로 세 장 완성 / 사주 리딩 제출 시 `readingCompleted()` 호출 |
| 보상형 | Rewarded | 사용자가 원할 때만: 네 번째 결과 카드 / 심층 K-사주 해석 | 수령 시 `CKO.onReward(feature, true, "rewarded")` → 하루 동안 잠금 해제 |

- **UMP(GDPR/EEA·영국)**: `UserMessagingPlatform.getConsentInformation → requestConsentInfoUpdate → ConsentForm.loadAndShowConsentFormIfRequired` 후 `canRequestAds()`일 때만 `MobileAds.initialize()`.
- 모든 광고 단위 ID와 App ID는 **`app/src/main/res/values/admob.xml` 한 곳**에 있습니다. 현재는 Google 공식 테스트 ID입니다.

### 출시 전 교체 (1곳)

`app/src/main/res/values/admob.xml`:

```xml
<string name="admob_app_id">ca-app-pub-XXXXXXXXXXXX~YYYYYYY</string>
<string name="admob_banner_unit_id">ca-app-pub-XXXXXXXXXXXX/AAAAAAAA</string>
<string name="admob_interstitial_unit_id">ca-app-pub-XXXXXXXXXXXX/BBBBBBBB</string>
<string name="admob_rewarded_unit_id">ca-app-pub-XXXXXXXXXXXX/CCCCCCCC</string>
```

바꾼 뒤 `python3 web-src/build.py`(웹 번들 변경이 있을 때만) 없이 그대로 커밋 → Actions가 새 `.aab`를 만듭니다.

## 빌드

### GitHub Actions (권장)
`main` 브랜치에 푸시하면 `.github/workflows/build.yml`이 자동으로 실행됩니다:
1. JDK 17 (Temurin) + Gradle 8.11.1 (wrapper 포함)
2. `./gradlew assembleDebug` → `artifacts/celestial-k-oracle-app-1.0.0-debug.apk`
3. `./gradlew bundleRelease` → `artifacts/celestial-k-oracle-app-1.0.0-release.aab`
4. Artifacts: `celestial-k-oracle-app-apk`, `celestial-k-oracle-app-aab`

### 릴리스 서명
- 기본값: `bundleRelease`는 **debug 키로 서명**되어 바로 설치·테스트는 가능하지만 Play Console 업로드용으로는 부적합합니다.
- 실제 업로드 키: GitHub Secrets에 `RELEASE_KEYSTORE_PATH`(러너에 올린 키스토어 경로), `RELEASE_KEYSTORE_PASSWORD`, `RELEASE_KEY_ALIAS`, `RELEASE_KEY_PASSWORD`를 넣으면 release 서명 설정이 자동 적용됩니다. (워크플로에서 키스토어 파일을 올리는 단계만 추가하면 됩니다.)
- Play App Signing을 쓰면 업로드 키는 Play Console에서 발급받아 사용하세요.

### 로컬
```bash
cd android-apps/celestial-k-oracle-app
python3 web-src/build.py        # web-src 편집 후 번들 재생성
./gradlew assembleDebug         # JDK 17 + Android SDK 35 필요
```
`tools/make_assets.py`는 Pillow로 `store-assets/icon_512.png`, `store-assets/feature_1024x500.png`, 레거시 `mipmap-*/ic_launcher.png`를 재생성합니다.

## 개인정보·보안 메모
- 리딩 계산은 전부 WebView 안에서 로컬로 수행. 입력값은 플랫폼 서버로 전송되지 않습니다.
- WebView: `javaScriptEnabled=true`, `domStorageEnabled=true`, `allowFileAccessFromFileURLs=false`, `allowUniversalAccessFromFileURLs=false`, `allowContentAccess=false`. 외부 URL(`mailto:`, `https:`)은 시스템 브라우저/메일로 넘깁니다.
- `android:allowBackup` 및 `backup_rules.xml`은 WebView의 로컬 기록(`app_webview/`)만 백업합니다.
- 개인정보처리방침 본문: `store-assets/privacy-policy.md` (연락처 `frise4u@gmail.com`).

## 알려진 참고사항
- 웹 미리보기(`docs/index.html`)에서는 네이티브 브리지가 없어 보상형 잠금 해제 버튼을 누르면 "앱에서는 광고로 열 수 있어요" 안내 모달이 뜹니다.
- `bundleRelease`는 난독화(minify)를 끈 상태입니다(용량·심사 단순화). 필요 시 `isMinifyEnabled = true`와 ProGuard 규칙(`proguard-rules.pro` 준비됨)을 켜세요.
- 실제 AdMob ID로 교체하기 전까지는 테스트 광고만 노출되며 수익이 발생하지 않습니다.
