# Bragi

[English](README.md) · [繁體中文](README.zh-TW.md) · 简体中文 · [日本語](README.ja.md) · [한국어](README.ko.md) · [Deutsch](README.de.md) · [Español](README.es.md)

Bragi 是给桌游主持人用的旁白助手，在手机浏览器上操作。拍下剧本或卡牌，交给 Gemini 识别成文字，校对后逐段朗读。每段播完都会停下，由主持人决定什么时候念下一段。

Bragi 不保存稿件，也没有账号系统：一个站点只有一组 TOTP 验证码，识别和语音用的是建站者自己的 Gemini API 密钥。所以要用就得自己搭一个，下面是在自己电脑上跑起来的步骤。

## 开始使用

需要 Node.js 24、一个 [Gemini API 密钥](https://ai.google.dev/gemini-api/docs/api-key)，以及手机上的验证器应用（Google Authenticator、1Password 等）。识别和朗读会消耗密钥的配额，可能产生费用。

```sh
git clone https://github.com/progamesigner/bragi.git
cd bragi
npm ci
cp .env.example .env
node -e 'const { Secret } = require("otpauth"); const { randomBytes } = require("node:crypto"); console.log("BRAGI_TOTP_SECRET=" + new Secret({ size: 20 }).base32); console.log("BRAGI_SESSION_SECRET=" + randomBytes(32).toString("base64url"));'
```

最后一条命令会输出两行随机生成的密钥。把它们和 API 密钥填进 `.env`：

- `BRAGI_TOTP_SECRET`：Base32 格式的 TOTP 密钥。在验证器应用里选择手动输入密钥，粘贴同一个值，类型选“基于时间”。
- `BRAGI_SESSION_SECRET`：至少 32 字节的随机值，用来签发登录和上传凭证。
- `GEMINI_API_KEY`：用于图片识别和语音生成。
- `BRAGI_SESSION_VERSION`：默认 `1`，改掉它会让已有的登录全部失效。
- `GEMINI_OCR_MODEL`、`GEMINI_TTS_MODEL`：保留 `.env.example` 里的默认值即可。

`.env` 不会进入版本控制，密钥只留在服务器端。接着构建并启动：

```sh
npm run build
npm run preview
```

终端会显示网址。在这台电脑的浏览器里打开它，应该能看到登录页；输入验证器上的 6 位数字后点“登录”，再点“开始使用”，就会进入“准备下一段故事”。登录 cookie 带有 Secure 属性，手机要访问的话，得先把站点放到 HTTPS 后面，做法见[部署文档](docs/operations.md)。

## 日常使用

1. 取图：点“拍照”或“选择图片”，再点“识别文字”。也可以点“导入草稿”，载入之前导出的 JSON，这不会调用 Gemini。
2. 校对：对照原图修改每一段。可以改语气、另设只影响语音的朗读文字，也能拆分、合并、新增或删除段落。
3. 朗读：点“开始逐段朗读”，再点一次“播放此段”。每段结束都会停下；上一段和下一段只切换位置，不会自动出声。
4. 最后一段播完会进入完成页，可以导出稿件、从头再念，或开始新故事。

草稿的文字会暂存在这台设备的浏览器里，重新加载并登录后可以恢复，但不含图片和音频。要长期保存或换设备，请点“导出草稿”。识别结果和发音都需要人工校对；锁屏或切到其他应用可能中断音频。快捷键、设置、数据去向和各项上限见[使用说明](docs/usage.md)。

## 文档

使用说明和用语表是英文，其他页面是繁体中文。这份译文还没有经过母语者校对。

| 我想要… | 从这里开始 |
|---|---|
| 查快捷键、设置何时生效、哪些数据会离开设备、各项上限 | [使用说明](docs/usage.md) |
| 部署到 Cloudflare Workers、跑完整检查、重新生成图标或试听音频、看日志 | [部署、PWA 与运维](docs/operations.md) |
| 调用或修改 API，了解和 Gemini 之间的检查 | [API 与供应商边界](docs/api.md) |
| 修改代码前，了解草稿、音频和缓存的运作 | [架构与数据生命周期](docs/architecture.md) |
| 翻译或校对界面用语 | [界面用语表](docs/i18n-glossary.md) |
| 在 iOS 和 Android 真机上验收朗读 | [朗读真机验收](docs/reading-device-checklist.md) |
| 用 coding agent 修改代码 | [AGENTS.md](AGENTS.md) |

## 开发

改完代码后先跑这三项，依次是 Biome 的格式与 lint、类型检查、Vitest 单元测试，都不需要密钥。

```sh
npm run check
npm run typecheck
npm test
```

要在浏览器里试改动，就运行 `npm run dev`，它读取同一份 `.env`，不需要先 build。要检查 build 后的版本，就重新运行 `npm run build` 和 `npm run preview`。CI 还会跑 Playwright 的端到端测试和截图比对，安装浏览器和字体的步骤见[部署文档](docs/operations.md#build-與驗收)。这些测试用模拟的 API 响应，不消耗 Gemini 配额。

## 许可

本项目的[原创代码](https://github.com/progamesigner/bragi)采用 [Mozilla Public License 2.0（MPL-2.0）](LICENSE)。第三方软件、字体、游戏内容、数据及其他素材仍适用各自的许可条款。
