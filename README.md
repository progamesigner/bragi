# Bragi

English · [繁體中文](README.zh-TW.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Deutsch](README.de.md) · [Español](README.es.md)

Bragi is a narration helper for tabletop game hosts, used in a phone browser. You photograph a script or a card, Gemini turns it into text, you correct the text, and Bragi reads it aloud one part at a time. It stops after every part, so the host decides when the next one is read.

Bragi keeps no scripts and has no accounts. One site has a single TOTP sign-in code, and recognition and speech run on the Gemini API key of whoever hosts it. To use Bragi you run your own copy, and the steps below get one running on your computer.

## Get started

You need Node.js 24, a [Gemini API key](https://ai.google.dev/gemini-api/docs/api-key) and an authenticator app on your phone, such as Google Authenticator or 1Password. Recognition and reading use the key's quota and may cost money.

```sh
git clone https://github.com/progamesigner/bragi.git
cd bragi
npm ci
cp .env.example .env
node -e 'const { Secret } = require("otpauth"); const { randomBytes } = require("node:crypto"); console.log("BRAGI_TOTP_SECRET=" + new Secret({ size: 20 }).base32); console.log("BRAGI_SESSION_SECRET=" + randomBytes(32).toString("base64url"));'
```

The last command prints two lines with freshly generated secrets. Put them and your key in `.env`:

- `BRAGI_TOTP_SECRET`: the TOTP secret in Base32. In the authenticator app, choose to enter a key by hand, paste the same value and pick the time-based type.
- `BRAGI_SESSION_SECRET`: a random value of at least 32 bytes that signs the sign-in and upload tokens.
- `GEMINI_API_KEY`: used for image recognition and speech.
- `BRAGI_SESSION_VERSION`: `1` by default. Changing it signs everyone out.
- `GEMINI_OCR_MODEL`, `GEMINI_TTS_MODEL`: keep the defaults from `.env.example`.

`.env` is not committed, and the keys stay on the server. Now build and start:

```sh
npm run build
npm run preview
```

The terminal shows a URL. Open it in a browser on the same computer and you should see the sign-in page. Enter the 6 digits from the authenticator, press "Sign in", then "Get started", and you arrive at "Set up the next scene". The sign-in cookie is marked Secure, so a phone can connect only after you put the site behind HTTPS; the [operations page](docs/operations.md) explains how.

## Everyday use

1. Capture: press "Take photo" or "Choose image", then "Recognize text". You can also press "Import draft" to load a JSON file you exported earlier, which does not call Gemini.
2. Review: correct each part against the photo. You can change the tone, set spoken text that only affects the voice, and split, merge, add or delete parts.
3. Reading: press "Read aloud part by part", then "Play this part" once. Playback stops at the end of every part. Previous and next only move; they never start audio.
4. After the last part you reach the finish page, where you can export the script, read it again from the beginning or start a new story.

The draft's text is saved in this device's browser and can be restored after a reload and sign-in, without the image or audio. To keep a script or move it to another device, press "Export draft". Recognition and pronunciation both need a person to check them, and a locked screen or another app can interrupt the audio. [Using Bragi](docs/usage.md) covers shortcuts, settings, where data goes and the limits.

## Documentation

Using Bragi and the glossary are in English. The other pages are in Traditional Chinese.

| I want to… | Start here |
|---|---|
| look up shortcuts, when a setting takes effect, what leaves the device, or the limits | [Using Bragi](docs/usage.md) |
| deploy to Cloudflare Workers, run every check, rebuild icons or voice samples, or read the logs | [Deployment, PWA and operations](docs/operations.md) |
| call or change the API, or see what is checked between Bragi and Gemini | [API and provider boundary](docs/api.md) |
| understand drafts, audio and caching before changing the code | [Architecture and data lifecycle](docs/architecture.md) |
| translate or review interface terms | [Interface glossary](docs/i18n-glossary.md) |
| check reading on real iOS and Android devices | [Reading device checklist](docs/reading-device-checklist.md) |
| change the code with a coding agent | [AGENTS.md](AGENTS.md) |

## Development

After a change, run these three first: Biome formatting and lint, the type check, and the Vitest unit tests. None of them needs a key.

```sh
npm run check
npm run typecheck
npm test
```

To try a change in a browser, run `npm run dev`; it reads the same `.env` and needs no build. To check the built version, run `npm run build` and `npm run preview` again. CI also runs Playwright end-to-end tests and screenshot comparisons; the [operations page](docs/operations.md#build-與驗收) lists how to install the browsers and fonts. Those tests use mocked API responses and spend no Gemini quota.

## License

The [original code](https://github.com/progamesigner/bragi) of this project is under the [Mozilla Public License 2.0 (MPL-2.0)](LICENSE). Third-party software, fonts, game content, data and other material keep their own licenses.
