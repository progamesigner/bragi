# Bragi

[English](README.md) · [繁體中文](README.zh-TW.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · 한국어 · [Deutsch](README.de.md) · [Español](README.es.md)

Bragi는 보드게임 진행자를 위한 낭독 도우미로, 휴대폰 브라우저에서 사용합니다. 시나리오나 카드를 촬영하면 Gemini가 글자로 인식하고, 내용을 교정한 뒤 단락별로 낭독합니다. 단락이 끝날 때마다 멈추기 때문에 다음 단락을 언제 읽을지는 진행자가 정합니다.

Bragi는 원고를 저장하지 않으며 계정 시스템도 없습니다. 사이트 하나에는 TOTP 인증 코드 한 벌만 있고, 인식과 음성에는 사이트를 운영하는 사람의 Gemini API 키를 사용합니다. 그래서 사용하려면 직접 사이트를 띄워야 합니다. 아래는 내 컴퓨터에서 실행하는 순서입니다.

## 시작하기

Node.js 24, [Gemini API 키](https://ai.google.dev/gemini-api/docs/api-key), 휴대폰의 인증 앱(Google Authenticator, 1Password 등)이 필요합니다. 인식과 낭독은 API 키의 할당량을 사용하며 요금이 발생할 수 있습니다.

```sh
git clone https://github.com/progamesigner/bragi.git
cd bragi
npm ci
cp .env.example .env
node -e 'const { Secret } = require("otpauth"); const { randomBytes } = require("node:crypto"); console.log("BRAGI_TOTP_SECRET=" + new Secret({ size: 20 }).base32); console.log("BRAGI_SESSION_SECRET=" + randomBytes(32).toString("base64url"));'
```

마지막 명령은 무작위로 생성한 시크릿 두 줄을 출력합니다. 이 값과 API 키를 `.env`에 적어 넣습니다.

- `BRAGI_TOTP_SECRET`: Base32 형식의 TOTP 시크릿입니다. 인증 앱에서 키 직접 입력을 선택해 같은 값을 붙여 넣고, 유형은 ‘시간 기준’으로 고릅니다.
- `BRAGI_SESSION_SECRET`: 32바이트 이상의 무작위 값으로, 로그인과 업로드 토큰에 서명하는 데 씁니다.
- `GEMINI_API_KEY`: 이미지 인식과 음성 생성에 사용합니다.
- `BRAGI_SESSION_VERSION`: 기본값은 `1`입니다. 바꾸면 기존 로그인이 모두 무효가 됩니다.
- `GEMINI_OCR_MODEL`, `GEMINI_TTS_MODEL`: `.env.example`의 기본값을 그대로 두면 됩니다.

`.env`는 버전 관리에 포함되지 않으며, 키는 서버에만 남습니다. 이어서 빌드하고 실행합니다.

```sh
npm run build
npm run preview
```

터미널에 주소가 표시됩니다. 같은 컴퓨터의 브라우저에서 열면 로그인 화면이 보여야 합니다. 인증 앱의 6자리 숫자를 입력하고 ‘로그인’을 누른 다음 ‘시작하기’를 누르면 ‘다음 장면 준비’ 화면으로 들어갑니다. 로그인 cookie에는 Secure 속성이 있으므로, 휴대폰에서 접속하려면 먼저 사이트를 HTTPS 뒤에 두어야 합니다. 방법은 [운영 문서](docs/operations.md)에 있습니다.

## 일상적인 사용

1. 촬영: ‘사진 찍기’ 또는 ‘이미지 선택’을 누른 다음 ‘글자 인식’을 누릅니다. ‘초안 가져오기’로 이전에 내보낸 JSON을 불러올 수도 있으며, 이때는 Gemini를 호출하지 않습니다.
2. 검토: 원본 이미지와 대조하며 각 단락을 고칩니다. 어조를 바꾸거나 음성에만 적용되는 낭독 텍스트를 따로 정할 수 있고, 단락을 나누거나 합치거나 추가·삭제할 수 있습니다.
3. 낭독: ‘단락별 낭독 시작’을 누르고 ‘이 단락 재생’을 한 번 누릅니다. 단락이 끝날 때마다 멈춥니다. 이전 단락과 다음 단락은 위치만 옮기며, 자동으로 소리를 내지 않습니다.
4. 마지막 단락이 끝나면 완료 화면으로 이동합니다. 여기서 원고를 내보내거나, 처음부터 다시 읽거나, 새 이야기를 시작할 수 있습니다.

초안의 텍스트는 이 기기의 브라우저에 임시 저장되며, 새로 고친 뒤 로그인하면 복원할 수 있습니다. 이미지와 오디오는 포함되지 않습니다. 오래 보관하거나 다른 기기로 옮기려면 ‘초안 내보내기’를 누르세요. 인식 결과와 발음은 모두 사람이 확인해야 합니다. 화면 잠금이나 다른 앱으로의 전환은 오디오를 중단시킬 수 있습니다. 단축키, 설정, 데이터가 가는 곳, 각종 한도는 [사용 안내](docs/usage.md)에 있습니다.

## 문서

사용 안내와 용어집은 영어이고, 나머지 페이지는 중국어 번체입니다. 이 번역은 원어민 검수를 거치지 않았습니다.

| 하고 싶은 일 | 여기서 시작 |
|---|---|
| 단축키, 설정이 적용되는 시점, 기기 밖으로 나가는 데이터, 각종 한도 확인 | [사용 안내](docs/usage.md) |
| Cloudflare Workers에 배포, 전체 검사 실행, 아이콘이나 미리듣기 음성 재생성, 로그 확인 | [배포, PWA, 운영](docs/operations.md) |
| API 호출 또는 수정, Gemini와의 사이에서 하는 검사 이해 | [API와 공급자 경계](docs/api.md) |
| 코드를 바꾸기 전에 초안, 오디오, 캐시의 동작 이해 | [아키텍처와 데이터 수명 주기](docs/architecture.md) |
| 인터페이스 용어 번역 또는 검수 | [인터페이스 용어집](docs/i18n-glossary.md) |
| iOS와 Android 실제 기기에서 낭독 점검 | [낭독 실기기 점검표](docs/reading-device-checklist.md) |
| 코딩 에이전트로 코드 수정 | [AGENTS.md](AGENTS.md) |

## 개발

코드를 고친 뒤에는 먼저 이 세 가지를 실행합니다. 차례로 Biome 포맷과 lint, 타입 검사, Vitest 단위 테스트이며, 모두 API 키가 필요 없습니다.

```sh
npm run check
npm run typecheck
npm test
```

변경 사항을 브라우저에서 시험해 보려면 `npm run dev`를 실행합니다. 같은 `.env`를 읽으며 빌드가 필요 없습니다. 빌드된 버전을 확인하려면 `npm run build`와 `npm run preview`를 다시 실행합니다. CI는 이 밖에 Playwright E2E 테스트와 스크린샷 비교도 실행합니다. 브라우저와 글꼴을 설치하는 방법은 [운영 문서](docs/operations.md#build-與驗收)에 있습니다. 이 테스트들은 모의 API 응답을 사용하므로 Gemini 할당량을 쓰지 않습니다.

## 라이선스

이 프로젝트의 [원본 코드](https://github.com/progamesigner/bragi)는 [Mozilla Public License 2.0(MPL-2.0)](LICENSE)을 따릅니다. 서드파티 소프트웨어, 글꼴, 게임 콘텐츠, 데이터 및 기타 자료에는 각각의 라이선스가 적용됩니다.
