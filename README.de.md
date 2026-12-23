# Bragi

[English](README.md) · [繁體中文](README.zh-TW.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · Deutsch · [Español](README.es.md)

Bragi ist ein Vorlesehelfer für Spielleiterinnen und Spielleiter am Spieltisch und läuft im Browser des Smartphones. Du fotografierst ein Szenario oder eine Karte, Gemini erkennt den Text, du prüfst ihn, und Bragi liest ihn Abschnitt für Abschnitt vor. Nach jedem Abschnitt hält die Wiedergabe an, sodass die Spielleitung entscheidet, wann es weitergeht.

Bragi speichert keine Texte und kennt keine Benutzerkonten. Eine Instanz hat genau einen TOTP-Anmeldecode, und Erkennung und Sprachausgabe laufen über den Gemini-API-Schlüssel der Person, die sie betreibt. Wer Bragi nutzen will, betreibt also eine eigene Instanz. Die folgenden Schritte bringen sie auf dem eigenen Rechner zum Laufen.

## Erste Schritte

Du brauchst Node.js 24, einen [Gemini-API-Schlüssel](https://ai.google.dev/gemini-api/docs/api-key) und eine Authenticator-App auf dem Smartphone, zum Beispiel Google Authenticator oder 1Password. Erkennung und Vorlesen verbrauchen das Kontingent des Schlüssels und können Kosten verursachen.

```sh
git clone https://github.com/progamesigner/bragi.git
cd bragi
npm ci
cp .env.example .env
node -e 'const { Secret } = require("otpauth"); const { randomBytes } = require("node:crypto"); console.log("BRAGI_TOTP_SECRET=" + new Secret({ size: 20 }).base32); console.log("BRAGI_SESSION_SECRET=" + randomBytes(32).toString("base64url"));'
```

Der letzte Befehl gibt zwei Zeilen mit zufällig erzeugten Geheimnissen aus. Trage sie zusammen mit deinem Schlüssel in `.env` ein:

- `BRAGI_TOTP_SECRET`: das TOTP-Geheimnis im Base32-Format. Wähle in der Authenticator-App die manuelle Eingabe eines Schlüssels, füge denselben Wert ein und wähle den Typ „zeitbasiert“.
- `BRAGI_SESSION_SECRET`: ein Zufallswert mit mindestens 32 Bytes, mit dem die Anmelde- und Upload-Token signiert werden.
- `GEMINI_API_KEY`: wird für die Bilderkennung und die Sprachausgabe verwendet.
- `BRAGI_SESSION_VERSION`: standardmäßig `1`. Eine Änderung macht alle bestehenden Anmeldungen ungültig.
- `GEMINI_OCR_MODEL`, `GEMINI_TTS_MODEL`: Behalte die Standardwerte aus `.env.example` bei.

`.env` wird nicht eingecheckt, und die Schlüssel bleiben auf dem Server. Danach bauen und starten:

```sh
npm run build
npm run preview
```

Das Terminal zeigt eine Adresse an. Öffne sie im Browser auf demselben Rechner, dann solltest du die Anmeldeseite sehen. Gib die 6 Ziffern aus der Authenticator-App ein, drücke „Anmelden“ und danach „Los geht’s“, und du landest bei „Nächste Szene vorbereiten“. Das Anmelde-Cookie ist als Secure markiert. Damit ein Smartphone sich verbinden kann, muss die Instanz deshalb zuerst über HTTPS erreichbar sein; wie das geht, steht in der [Betriebsdokumentation](docs/operations.md).

## Im Alltag

1. Erfassen: Drücke „Foto aufnehmen“ oder „Bild wählen“ und dann „Text erkennen“. Mit „Entwurf importieren“ kannst du auch eine früher exportierte JSON-Datei laden; dabei wird Gemini nicht aufgerufen.
2. Prüfen: Korrigiere jeden Abschnitt anhand des Fotos. Du kannst den Tonfall ändern, einen Vorlesetext festlegen, der nur die Stimme betrifft, und Abschnitte teilen, zusammenführen, hinzufügen oder löschen.
3. Vorlesen: Drücke „Abschnittweise vorlesen“ und dann einmal „Abschnitt abspielen“. Am Ende jedes Abschnitts hält die Wiedergabe an. Zurück und Weiter wechseln nur die Position und starten nie von selbst eine Wiedergabe.
4. Nach dem letzten Abschnitt kommst du auf die Abschlussseite. Dort kannst du den Text exportieren, noch einmal von vorn vorlesen lassen oder eine neue Geschichte beginnen.

Der Text des Entwurfs wird im Browser dieses Geräts zwischengespeichert und lässt sich nach dem Neuladen und Anmelden wiederherstellen, allerdings ohne Bild und Audio. Um einen Text dauerhaft zu behalten oder auf ein anderes Gerät zu bringen, drücke „Entwurf exportieren“. Erkennung und Aussprache müssen von einem Menschen geprüft werden, und eine Bildschirmsperre oder ein App-Wechsel kann die Wiedergabe unterbrechen. Tastenkürzel, Einstellungen, den Verbleib der Daten und die Grenzen beschreibt die [Bedienungsanleitung](docs/usage.md).

## Dokumentation

Die Bedienungsanleitung und das Glossar sind auf Englisch, die übrigen Seiten auf traditionellem Chinesisch. Diese Übersetzung wurde nicht von Muttersprachlern geprüft.

| Ich möchte … | Hier anfangen |
|---|---|
| Tastenkürzel, den Zeitpunkt, ab dem eine Einstellung gilt, die Daten, die das Gerät verlassen, oder die Grenzen nachschlagen | [Bedienungsanleitung](docs/usage.md) |
| auf Cloudflare Workers bereitstellen, alle Prüfungen ausführen, Icons oder Stimmproben neu erzeugen oder die Logs lesen | [Bereitstellung, PWA und Betrieb](docs/operations.md) |
| die API aufrufen oder ändern oder verstehen, was zwischen Bragi und Gemini geprüft wird | [API und Anbietergrenze](docs/api.md) |
| Entwürfe, Audio und Caching verstehen, bevor ich den Code ändere | [Architektur und Lebenszyklus der Daten](docs/architecture.md) |
| Begriffe der Oberfläche übersetzen oder prüfen | [Glossar der Oberfläche](docs/i18n-glossary.md) |
| das Vorlesen auf echten iOS- und Android-Geräten prüfen | [Checkliste für echte Geräte](docs/reading-device-checklist.md) |
| den Code mit einem Coding-Agenten ändern | [AGENTS.md](AGENTS.md) |

## Entwicklung

Führe nach einer Änderung zuerst diese drei Befehle aus: Formatierung und Lint mit Biome, die Typprüfung und die Unit-Tests mit Vitest. Keiner davon braucht einen Schlüssel.

```sh
npm run check
npm run typecheck
npm test
```

Um eine Änderung im Browser auszuprobieren, führe `npm run dev` aus; das liest dieselbe `.env` und braucht keinen Build. Um die gebaute Version zu prüfen, führe `npm run build` und `npm run preview` erneut aus. Die CI führt außerdem End-to-End-Tests mit Playwright und Screenshot-Vergleiche aus; wie man die Browser und Schriften installiert, steht in der [Betriebsdokumentation](docs/operations.md#build-與驗收). Diese Tests arbeiten mit simulierten API-Antworten und verbrauchen kein Gemini-Kontingent.

## Lizenz

Der [eigene Code](https://github.com/progamesigner/bragi) dieses Projekts steht unter der [Mozilla Public License 2.0 (MPL-2.0)](LICENSE). Für Software, Schriften, Spielinhalte, Daten und anderes Material von Dritten gelten deren eigene Lizenzen.
