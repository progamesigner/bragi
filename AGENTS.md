# Working on Bragi

Bragi lets a tabletop game host photograph a script or card, correct the recognized text, and have it read aloud one part at a time, on a phone, in the middle of a session. README.md says what it promises, and docs/architecture.md explains how the draft and the audio are handled.

## What good work looks like here

- The host decides when sound starts. Audio plays only after a tap, stops at the end of every part, and only one thing speaks at a time. Late sound from an earlier request is the worst failure at a table, so when you touch playback, work out what happens if a request is cancelled, replaced or blocked halfway through.
- The script is the host's work and exists only in their browser. Anything that would replace or drop it asks first and offers an export.
- Every Gemini call spends the site owner's quota and money. Moving between parts synthesizes nothing, and at most one part is prepared ahead. Add a call only where a person asked for the result.
- Keys stay on the server, and logs carry no images, script text, tokens or provider error text. Check what a new log line or error message can reveal.
- It is used on a phone, in seven interface languages. Clipped labels and controls that shift between states have needed many fixes, so look at a change at phone width in more than one language.

## How to know a change is right

- Run `npm run check`, `npm run typecheck` and `npm test`. For a bug, first write a test that fails because of it.
- `npm run test:e2e` covers the screens in Chromium and WebKit, with screenshots. It mocks every API response, so only `npm test` covers the server routes; it also starts the dev server and checks that the API answers. To exercise a real route, run `npm run dev`, or `npm run build` and `npm run preview` for the built version.
- Accept a new screenshot baseline only when you meant to change the look. Missing CJK fonts also cause differences; install them instead.
- When you change audio, also run `npx playwright test --config playwright.audio-core.config.ts`. CI does not run it, and it tests playback under each browser's gesture rules.
- No test calls Gemini, and neither should you while trying something out. Real phones are checked by hand with docs/reading-device-checklist.md; say what you could not verify.

## Writing the documentation

- When a user or operator would see a difference, update the page for that task in the same change. The table in README.md lists the pages by task.
- README.md has a translation for each interface language. Make a README change in every translation too, and quote button labels exactly as that language's interface file has them. Each page in docs/ keeps its language, and new pages are in English.
- Change an interface term in every language file and in docs/i18n-glossary.md together. Traditional Chinese is the source.
- Say what Bragi does not guarantee, such as background playback, as plainly as what it does.
