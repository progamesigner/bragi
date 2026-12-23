# Using Bragi

This page covers each screen, the keyboard shortcuts, when a setting takes effect, what leaves your device, and the limits. Button names are quoted from the English interface, with the Traditional Chinese name where the two differ a lot.

## The screens

Bragi has three working screens and a finish page. You sign in first. Going back to review from reading keeps the script and your place in it.

1. **Capture (`/`).** Press "Take photo" or "Choose image", add a genre hint if you want one, then press "Recognize text" (辨識文字). You can cancel while it runs. "Import draft" opens a draft you exported earlier and does not call Gemini.
2. **Review (`/review`).** Each card shows one part of the narration, and you can edit it in place. Expand a card to change the tone, set a pronunciation fix, or split, merge, add and delete parts. The part list jumps to a part, and "Original image" shows the photo beside the text. A pronunciation fix changes only what is spoken; the screen keeps the original narration. Every part can be previewed. A part that is empty or too long has to be fixed before you can start reading.
3. **Reading (`/play`).** Press "Play this part" (播放此段) once and the audio starts when it is ready. Playback stops at the end of every part. Previous and next only move; they never start audio. If the browser blocks playback, "Tap to play" reuses the audio that is already prepared. After a pause or a system interruption, "Resume" continues from the same position.
4. **Finish (`/finished`).** After the last part ends, the page shows how many parts were played and their total length. From here you can export the script, start a new story, read again from the beginning or go back to review. The browser's back button returns to reading without starting audio.

Once the whole part's audio is ready, the slider seeks anywhere inside the part. It is disabled while audio is still streaming. Reading, part previews and voice previews share one audio controller, so only one of them makes sound at a time.

## Drafts

About one second after you stop editing, Bragi saves the text of the draft in this browser. After a reload and sign-in, the capture screen offers "Restore previous draft" or "Discard". Only text comes back, without the image or audio. To keep a script or move it to another device, press "Export draft" and keep the JSON file.

Replacing the image, recognizing again, importing, clearing, signing out or applying an update can lose content. When it would, Bragi asks first and offers "Export, then continue" (先匯出，再繼續). That button only starts the download. Check that the file was saved, then confirm separately; cancelling keeps the current script. Clearing the content does not sign you out, but it deletes the saved draft. Signing out and discarding the saved draft delete it too.

## Keyboard shortcuts

None of these work while the settings panel or a dialog is open. The review shortcuts also wait while an input method is composing.

| Screen | Keys | What they do |
|---|---|---|
| Review | Ctrl/Cmd + Z | Undo. Inside a text field the browser's own text undo runs first |
| Review | Ctrl/Cmd + Shift + Z, or Ctrl + Y | Redo |
| Reading | Space | Play or pause |
| Reading | ← and → | Move to the previous or next part and stop the audio |
| Slider | Arrow keys, Home, End | Seek inside the part. Seeking while paused stays paused |

On the reading screen, a focused button or slider keeps its own key behavior, and holding a key down does not repeat the shortcut.

## Settings

The settings panel changes text size, appearance (dark, light or follow the system), interface language, voice, speed and whether the screen stays awake while reading.

- Text size, appearance, language and the stay-awake switch apply at once.
- A new voice or speed is used from the next play or replay. Resuming paused audio keeps the settings it started with.
- Speed can be 0.75×, 1×, 1.25× or 1.5×. At 1× the audio plays while it is still being generated. Other speeds wait for the whole part and keep the original pitch.
- The voice picker lists 30 voices, and the default is Kore. Voice previews are pre-generated files that play at 1× without calling Gemini. The preview line follows the interface language, and the picker can switch it to another language.
- The interface comes in Traditional Chinese, Simplified Chinese, Japanese, Korean, English, German and Spanish. Changing it does not translate your script. The translations other than Traditional Chinese have not been checked by native speakers; see the [glossary](i18n-glossary.md).
- Staying awake needs a browser with Wake Lock. Bragi releases the lock when you leave the reading screen.

## What leaves your device

The image is rotated, resized and compressed on the device, then sent through Bragi to Gemini. Reading sends that part's text, its tone and the genre hint.

- The saved draft holds only text: the recognized language, the genre hint, and each part's narration, tone and pronunciation fix. It has no image, audio, voice choice or sign-in data, and neither does an exported file.
- Preferences such as text size and voice are stored separately on the device. The sign-in is an HttpOnly cookie. Bragi's server keeps no scripts, and audio is cached only in the browser's memory.
- The draft is kept in localStorage. The service worker's Cache Storage holds no API responses, images, drafts or generated audio.
- A file uploaded to Gemini Files is kept for 48 hours according to [Google's documentation](https://ai.google.dev/gemini-api/docs/files). Clearing content or signing out in Bragi does not delete it there.
- Logs do not record images, scripts, sign-in tokens, upload tokens or the provider's error text. Cancelling a request stops Bragi from waiting; it cannot undo processing or billing that Gemini has already started.

## Limits

Recognition and pronunciation both need a person to check them. After a network or provider error you retry by hand.

- Images can be JPEG, PNG, WebP, HEIC or HEIF. The original can be up to 25 MB and the upload up to 4 MB. If the browser cannot decode a HEIC or HEIF file, an original within 4 MB is uploaded as it is; a larger one has to be converted or retaken.
- A draft holds at most 50 parts and 200,000 bytes, so it can store text longer than one part may speak. For a part to be read, the narration and the pronunciation fix must each stay within 400 characters (counted as graphemes) and 2,000 UTF-8 bytes, and the generated audio within 60 seconds. Split a part that is too long.
- A locked screen, a phone call or switching apps can interrupt audio. Bragi does not promise background playback.
- Private browsing, a full disk or browser cleanup can stop the local draft from being saved. You can keep editing, but the draft may not be there next time, so export anything important.
- The installed app (PWA) caches only public static files and shows an explanation page when offline. Recognition and new audio always need a network. A new version reloads only after you confirm, and you have to close other Bragi tabs first.
