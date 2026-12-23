# Bragi

[English](README.md) · [繁體中文](README.zh-TW.md) · [简体中文](README.zh-CN.md) · 日本語 · [한국어](README.ko.md) · [Deutsch](README.de.md) · [Español](README.es.md)

Bragi は、ボードゲームやTRPGの進行役のための読み上げアシスタントです。スマートフォンのブラウザで使います。シナリオやカードを撮影すると Gemini が文字に起こし、内容を確認・修正したあと、段落ごとに読み上げます。段落が終わるたびに止まるので、次をいつ読むかは進行役が決められます。

Bragi は原稿を保存せず、アカウントの仕組みもありません。1つのサイトにあるのは TOTP の認証コード1組だけで、文字の読み取りと音声には、サイトを立てた人自身の Gemini API キーを使います。そのため、使うには自分用のサイトを用意する必要があります。以下は自分のパソコンで動かすまでの手順です。

## はじめかた

Node.js 24、[Gemini API キー](https://ai.google.dev/gemini-api/docs/api-key)、スマートフォンの認証アプリ（Google Authenticator、1Password など）が必要です。読み取りと読み上げは API キーの利用枠を消費し、料金がかかる場合があります。

```sh
git clone https://github.com/progamesigner/bragi.git
cd bragi
npm ci
cp .env.example .env
node -e 'const { Secret } = require("otpauth"); const { randomBytes } = require("node:crypto"); console.log("BRAGI_TOTP_SECRET=" + new Secret({ size: 20 }).base32); console.log("BRAGI_SESSION_SECRET=" + randomBytes(32).toString("base64url"));'
```

最後のコマンドは、ランダムに生成したシークレットを2行出力します。これと API キーを `.env` に書き込みます。

- `BRAGI_TOTP_SECRET`：Base32 形式の TOTP シークレット。認証アプリでキーの手動入力を選び、同じ値を貼り付けて、種類は「時間ベース」にします。
- `BRAGI_SESSION_SECRET`：32 バイト以上のランダムな値。ログインとアップロードのトークンの署名に使います。
- `GEMINI_API_KEY`：画像の読み取りと音声の生成に使います。
- `BRAGI_SESSION_VERSION`：既定値は `1`。変更すると、既存のログインがすべて無効になります。
- `GEMINI_OCR_MODEL`、`GEMINI_TTS_MODEL`：`.env.example` の既定値のままで構いません。

`.env` はバージョン管理に含まれず、キーはサーバー側だけに置かれます。続いてビルドして起動します。

```sh
npm run build
npm run preview
```

ターミナルに URL が表示されます。同じパソコンのブラウザで開くと、ログイン画面が表示されるはずです。認証アプリの 6 桁の数字を入力して「ログイン」を押し、続けて「はじめる」を押すと、「次の場面を準備」の画面に進みます。ログイン用の cookie には Secure 属性が付いているため、スマートフォンから接続するには、先にサイトを HTTPS で公開する必要があります。方法は[運用ドキュメント](docs/operations.md)にあります。

## ふだんの使い方

1. 取り込み：「撮影する」または「画像を選ぶ」を押し、「文字を読み取る」を押します。「下書きを読み込む」で、以前書き出した JSON を読み込むこともできます。この場合 Gemini は呼び出しません。
2. 確認：元の画像と見比べながら各段落を直します。口調の変更、音声だけに反映される読み上げ文の設定、段落の分割・結合・追加・削除ができます。
3. 朗読：「段落ごとの読み上げを開始」を押し、「この段落を再生」を1回押します。段落が終わるたびに止まります。前の段落・次の段落への移動は位置が変わるだけで、自動では音が出ません。
4. 最後の段落が終わると完了画面に進みます。ここで原稿の書き出し、最初からの読み直し、新しい物語の開始ができます。

下書きのテキストはこの端末のブラウザに一時保存され、再読み込みしてログインすると復元できます。画像と音声は含まれません。長く残したいときや別の端末に移したいときは「下書きを書き出す」を押してください。読み取り結果と発音は、どちらも人の目と耳での確認が必要です。画面のロックや別のアプリへの切り替えで、音声が中断されることがあります。ショートカット、設定、データの行き先、各種の上限は[使い方ガイド](docs/usage.md)にまとめています。

## ドキュメント

使い方ガイドと用語集は英語、そのほかのページは繁体字中国語です。この翻訳はネイティブスピーカーによる確認を受けていません。

| やりたいこと | 最初に読むページ |
|---|---|
| ショートカット、設定が反映されるタイミング、端末の外に出るデータ、各種の上限を調べる | [使い方ガイド](docs/usage.md) |
| Cloudflare Workers にデプロイする、すべてのチェックを実行する、アイコンや試聴音声を作り直す、ログを見る | [デプロイ、PWA、運用](docs/operations.md) |
| API を呼び出す・変更する、Gemini との間のチェックを知る | [API とプロバイダーの境界](docs/api.md) |
| コードを変更する前に、下書き・音声・キャッシュの仕組みを知る | [アーキテクチャとデータのライフサイクル](docs/architecture.md) |
| 画面の用語を翻訳・レビューする | [インターフェース用語集](docs/i18n-glossary.md) |
| iOS と Android の実機で読み上げを確認する | [読み上げの実機チェックリスト](docs/reading-device-checklist.md) |
| コーディングエージェントでコードを変更する | [AGENTS.md](AGENTS.md) |

## 開発

コードを変更したら、まずこの3つを実行します。順に Biome のフォーマットと lint、型チェック、Vitest の単体テストで、どれも API キーは不要です。

```sh
npm run check
npm run typecheck
npm test
```

変更をブラウザで試すには、`npm run dev` を実行します。同じ `.env` を読み込み、ビルドは不要です。ビルド版を確認するには、`npm run build` と `npm run preview` をもう一度実行します。CI ではこのほかに Playwright の E2E テストとスクリーンショット比較も実行します。ブラウザとフォントのインストール手順は[運用ドキュメント](docs/operations.md#build-與驗收)にあります。これらのテストは API の応答をモックするため、Gemini の利用枠を消費しません。

## ライセンス

このプロジェクトの[オリジナルのコード](https://github.com/progamesigner/bragi)は [Mozilla Public License 2.0（MPL-2.0）](LICENSE) で提供されます。サードパーティのソフトウェア、フォント、ゲームの内容、データ、その他の素材には、それぞれのライセンスが適用されます。
