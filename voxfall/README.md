# Voxfall

A cyberpunk falling-block game you play by talking. Say how the block should turn and which column its
left edge goes in, in one breath, and it goes there.

**Play:** https://badrian404.github.io/voxfall/

Built for Chrome, Edge, Firefox and Safari on Mac, Windows and Android. It can be installed as an app from
the browser menu and then opens offline. Keys and touch work too.

## What you can say

| Say | What happens |
| --- | --- |
| "Spin four", "flip seven" | Turn once, go to that column, drop |
| "Flat eight", "tall two" | Lie down or stand up, whichever way fits best there |
| "Six" | Move without turning |
| "Double three", "back three" | Turn twice, or turn the other way |
| "Other" | Turn upside down |
| "Left", "right two" | Nudge |
| "Flat eight drop" (or "slam") | Skip the pause and slam down |
| "Spin four next flat eight" | Call this block and the one after it |
| "Wait", "hold", "pause", "resume", "again" | Hover, swap out, stop, go on, replay |
| "Buster", "laser four", "bomb", "freeze", "morph" | Use a perk |

## How the pace works

- The fall time per block comes from how long you usually take to call one, then tightens with each level.
- While you are speaking, the fall slows to about an eighth of its speed, up to a limit per block.
- After a call, a white bar under the block shows how long you have to change your mind.
- With the mic off, the game uses an ordinary, faster speed curve.

## How it hears you

Speech is recognised on the device by [Vosk](https://alphacephei.com/vosk/), limited to the game's own words.
That is why it is quick, ignores chatter, and works in browsers with no speech recognition of their own. The
voice pack (28 MB) is downloaded on first use and kept by the browser. "Browser dictation" in Settings uses the
browser's recogniser instead, which may send audio to the browser's maker.

## Files

- `js/game.js` rules, perks, scoring, pace (no DOM)
- `js/commander.js` words to moves, and the word list
- `js/voice.js` microphone and recognisers
- `js/render.js`, `js/sound.js` city, blocks, effects; synthesised music
- `js/main.js` screens, keys, touch, warm-up
- `voice/` recogniser and its trimmed model
- `tests/` run with `node --test voxfall/tests/*.mjs`

To run it locally, serve the folder (`python3 -m http.server`) and open `http://localhost:8000/`. Browsers only
allow the microphone on `https://` or `localhost`. When you change files, raise `CACHE` in `sw.js`.

To add a word, put it in both `commander.js` (`grammar()` and the tables at the top) and the model: the bundled
model's word list was cut down to the game's words, so a new one has to be added from the original
`vosk-model-small-en-us-0.15`.

## Credits

- Vosk small English model 0.15, Alpha Cephei, Apache 2.0. Language model and word list removed, pause lengths shortened.
- [vosk-browser](https://github.com/ccoreilly/vosk-browser) 0.0.8, Ciaran O'Reilly, Apache 2.0. Worker extracted and lightly modified (see the note at the top of the file).
- Fonts: Tektur and Saira, SIL Open Font License 1.1.
