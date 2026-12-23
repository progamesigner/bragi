# Bragi

[English](README.md) · [繁體中文](README.zh-TW.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Deutsch](README.de.md) · Español

Bragi es un asistente de narración para quienes dirigen partidas de juegos de mesa, y se usa desde el navegador del móvil. Haces una foto de un guion o de una carta, Gemini la convierte en texto, corriges el texto y Bragi lo lee en voz alta parte por parte. Se detiene al terminar cada parte, así que quien dirige decide cuándo se lee la siguiente.

Bragi no guarda guiones ni tiene cuentas de usuario. Cada sitio tiene un único código TOTP de inicio de sesión, y el reconocimiento y la voz usan la clave de la API de Gemini de quien lo aloja. Para usar Bragi tienes que montar tu propia copia; los pasos siguientes la ponen en marcha en tu ordenador.

## Primeros pasos

Necesitas Node.js 24, una [clave de la API de Gemini](https://ai.google.dev/gemini-api/docs/api-key) y una aplicación de autenticación en el móvil, como Google Authenticator o 1Password. El reconocimiento y la lectura consumen la cuota de la clave y pueden tener coste.

```sh
git clone https://github.com/progamesigner/bragi.git
cd bragi
npm ci
cp .env.example .env
node -e 'const { Secret } = require("otpauth"); const { randomBytes } = require("node:crypto"); console.log("BRAGI_TOTP_SECRET=" + new Secret({ size: 20 }).base32); console.log("BRAGI_SESSION_SECRET=" + randomBytes(32).toString("base64url"));'
```

El último comando muestra dos líneas con secretos generados al azar. Ponlos, junto con tu clave, en `.env`:

- `BRAGI_TOTP_SECRET`: el secreto TOTP en Base32. En la aplicación de autenticación, elige introducir una clave a mano, pega el mismo valor y selecciona el tipo «basado en tiempo».
- `BRAGI_SESSION_SECRET`: un valor aleatorio de al menos 32 bytes que firma los tokens de inicio de sesión y de subida.
- `GEMINI_API_KEY`: se usa para el reconocimiento de imágenes y la generación de voz.
- `BRAGI_SESSION_VERSION`: por defecto `1`. Si lo cambias, todas las sesiones existentes dejan de ser válidas.
- `GEMINI_OCR_MODEL`, `GEMINI_TTS_MODEL`: conserva los valores por defecto de `.env.example`.

`.env` no entra en el control de versiones, y las claves se quedan en el servidor. Ahora compila y arranca:

```sh
npm run build
npm run preview
```

El terminal muestra una dirección. Ábrela en un navegador del mismo ordenador y deberías ver la página de inicio de sesión. Escribe los 6 dígitos de la aplicación de autenticación, pulsa «Iniciar sesión» y luego «Empezar», y llegarás a «Prepara la siguiente escena». La cookie de sesión está marcada como Secure, así que un móvil solo puede conectarse cuando el sitio esté detrás de HTTPS; la [página de operaciones](docs/operations.md) explica cómo hacerlo.

## Uso diario

1. Capturar: pulsa «Hacer foto» o «Elegir imagen» y después «Reconocer texto». También puedes pulsar «Importar borrador» para cargar un JSON que exportaste antes; esto no llama a Gemini.
2. Revisar: corrige cada parte comparándola con la foto. Puedes cambiar el tono, definir un texto de voz que solo afecta a la lectura y dividir, unir, añadir o eliminar partes.
3. Leer: pulsa «Leer parte por parte» y luego, una vez, «Reproducir esta parte». La reproducción se detiene al final de cada parte. Anterior y siguiente solo cambian de posición; nunca inician el audio.
4. Tras la última parte llegas a la página final, donde puedes exportar el guion, volver a leerlo desde el principio o empezar una historia nueva.

El texto del borrador se guarda en el navegador de este dispositivo y se puede recuperar después de recargar e iniciar sesión, sin la imagen ni el audio. Para conservar un guion o llevarlo a otro dispositivo, pulsa «Exportar borrador». Tanto el reconocimiento como la pronunciación necesitan que una persona los revise, y bloquear la pantalla o cambiar de aplicación puede interrumpir el audio. La [guía de uso](docs/usage.md) cubre los atajos, los ajustes, adónde van los datos y los límites.

## Documentación

La guía de uso y el glosario están en inglés; las demás páginas, en chino tradicional. Esta traducción no ha sido revisada por hablantes nativos.

| Quiero… | Empieza aquí |
|---|---|
| consultar los atajos, cuándo se aplica un ajuste, qué datos salen del dispositivo o los límites | [Guía de uso](docs/usage.md) |
| desplegar en Cloudflare Workers, ejecutar todas las comprobaciones, regenerar los iconos o las muestras de voz, o leer los registros | [Despliegue, PWA y operaciones](docs/operations.md) |
| llamar a la API o cambiarla, o ver qué se comprueba entre Bragi y Gemini | [API y límite con el proveedor](docs/api.md) |
| entender los borradores, el audio y la caché antes de cambiar el código | [Arquitectura y ciclo de vida de los datos](docs/architecture.md) |
| traducir o revisar los términos de la interfaz | [Glosario de la interfaz](docs/i18n-glossary.md) |
| comprobar la lectura en dispositivos iOS y Android reales | [Lista de comprobación en dispositivos reales](docs/reading-device-checklist.md) |
| cambiar el código con un agente de programación | [AGENTS.md](AGENTS.md) |

## Desarrollo

Después de un cambio, ejecuta primero estos tres comandos: formato y lint con Biome, la comprobación de tipos y las pruebas unitarias con Vitest. Ninguno necesita una clave.

```sh
npm run check
npm run typecheck
npm test
```

Para probar un cambio en un navegador, ejecuta `npm run dev`; lee el mismo `.env` y no necesita compilación. Para comprobar la versión compilada, vuelve a ejecutar `npm run build` y `npm run preview`. La CI ejecuta además pruebas de extremo a extremo con Playwright y comparaciones de capturas de pantalla; la [página de operaciones](docs/operations.md#build-與驗收) indica cómo instalar los navegadores y las fuentes. Esas pruebas usan respuestas simuladas de la API y no gastan cuota de Gemini.

## Licencia

El [código original](https://github.com/progamesigner/bragi) de este proyecto se publica bajo la [Mozilla Public License 2.0 (MPL-2.0)](LICENSE). El software, las fuentes, el contenido de juegos, los datos y demás material de terceros conservan sus propias licencias.
