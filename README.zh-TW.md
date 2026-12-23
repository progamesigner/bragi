# Bragi

[English](README.md) · 繁體中文 · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Deutsch](README.de.md) · [Español](README.es.md)

Bragi 是給桌遊主持人用的口白助手，在手機瀏覽器上操作。拍下劇本或卡牌，交給 Gemini 辨識成文字，校對後逐段朗讀。每段播完都會停下，由主持人決定何時唸下一段。

Bragi 不保存稿件，也沒有帳號系統：一個站只有一組 TOTP 驗證碼，辨識與語音用的是架站者自己的 Gemini API 金鑰。所以要用就得自己架一個，下面是在自己電腦上跑起來的步驟。

## 開始使用

需要 Node.js 24、一把 [Gemini API 金鑰](https://ai.google.dev/gemini-api/docs/api-key)，以及手機上的驗證器 App（Google Authenticator、1Password 等）。辨識與朗讀會用到金鑰的額度，可能產生費用。

```sh
git clone https://github.com/progamesigner/bragi.git
cd bragi
npm ci
cp .env.example .env
node -e 'const { Secret } = require("otpauth"); const { randomBytes } = require("node:crypto"); console.log("BRAGI_TOTP_SECRET=" + new Secret({ size: 20 }).base32); console.log("BRAGI_SESSION_SECRET=" + randomBytes(32).toString("base64url"));'
```

最後一個指令會印出兩行隨機產生的秘密。把它們和金鑰填進 `.env`：

- `BRAGI_TOTP_SECRET`：Base32 格式的 TOTP 秘密。在驗證器 App 選擇手動輸入金鑰，貼上同一個值，類型選「依時間」。
- `BRAGI_SESSION_SECRET`：至少 32 bytes 的隨機值，用來簽署登入與上傳憑證。
- `GEMINI_API_KEY`：圖片辨識與語音生成使用。
- `BRAGI_SESSION_VERSION`：預設 `1`，改掉它會讓既有登入全部失效。
- `GEMINI_OCR_MODEL`、`GEMINI_TTS_MODEL`：保留 `.env.example` 的預設值即可。

`.env` 不會進版本控制，金鑰只留在伺服器端。接著建置並啟動：

```sh
npm run build
npm run preview
```

終端機會顯示網址。在這台電腦的瀏覽器打開它，應該看到登入頁；輸入驗證器上的 6 位數字後按「登入」，再按「開始使用」，就會進到「準備下一段故事」。登入 cookie 有 Secure 屬性，手機要連線的話，得先把站放到 HTTPS 後面，做法見[部署文件](docs/operations.md)。

## 日常使用

1. 取圖：按「拍照」或「選擇圖片」，再按「辨識文字」。也可以按「匯入草稿」，載入先前匯出的 JSON，這不會呼叫 Gemini。
2. 校對：對照原圖修正每一段。可以改語氣、另設只影響語音的朗讀文字，也能拆分、合併、新增或刪除段落。
3. 朗讀：按「開始逐段朗讀」，再點一次「播放此段」。每段結束都會停下；上一段與下一段只換位置，不會自動發聲。
4. 最後一段播完會進到完成頁，可以匯出稿件、從頭再唸，或開始新故事。

草稿的文字會暫存在這台裝置的瀏覽器，重新載入並登入後可以恢復，但不含圖片與音訊。要長期保存或換裝置，請按「匯出草稿」。辨識結果與發音都需要人工校對；鎖屏或切到其他 App 可能中斷音訊。快捷鍵、設定、資料去向與各項上限見[使用說明](docs/usage.md)。

## 文件

使用說明與用語表是英文，其他頁面是繁體中文。

| 我想要… | 從這裡開始 |
|---|---|
| 查快捷鍵、設定何時生效、哪些資料會離開裝置、各項上限 | [使用說明](docs/usage.md) |
| 部署到 Cloudflare Workers、跑完整檢查、重產圖示或試聽音檔、看日誌 | [部署、PWA 與維運](docs/operations.md) |
| 呼叫或修改 API，了解和 Gemini 之間的檢查 | [API 與供應商邊界](docs/api.md) |
| 修改程式前，了解草稿、音訊與快取的運作 | [架構與資料生命週期](docs/architecture.md) |
| 翻譯或校對介面用語 | [介面用語表](docs/i18n-glossary.md) |
| 在 iOS 與 Android 真機上驗收朗讀 | [朗讀真機驗收](docs/reading-device-checklist.md) |
| 用 coding agent 修改程式 | [AGENTS.md](AGENTS.md) |

## 開發

改完程式後先跑這三項，依序是 Biome 的格式與 lint、型別檢查、Vitest 單元測試，都不需要金鑰。

```sh
npm run check
npm run typecheck
npm test
```

要在瀏覽器裡試改動，就執行 `npm run dev`，它讀同一份 `.env`，不需要先 build。要檢查 build 後的版本，就重跑 `npm run build` 和 `npm run preview`。CI 另外會跑 Playwright 的端對端與截圖比對，安裝瀏覽器與字型的步驟見[部署文件](docs/operations.md#build-與驗收)。這些測試用模擬的 API 回應，不耗用 Gemini 額度。

## 授權

本專案的[原創程式碼](https://github.com/progamesigner/bragi)採用 [Mozilla Public License 2.0（MPL-2.0）](LICENSE)。第三方軟體、字型、遊戲內容、資料及其他素材仍適用各自的授權條款。
