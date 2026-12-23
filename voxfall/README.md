# Voxfall

A cyberpunk falling-block game you play by talking. Say how the block should turn and which column its
left edge goes in, in one breath, and it goes there.

**Play:** https://badrian404.github.io/voxfall/

Built for Chrome, Edge, Firefox and Safari on Mac, Windows and Android. It can be installed as an app from
the browser menu and then opens offline. Keys, touch, and Xbox and PS4 controllers work too.

## What you can say

The number is always the column for the block's **left edge**. Say "three" and the left-most part of the block
lands in column 3; the rest reaches to the right. Near the right wall the block slides in until it fits.
One block in eight is a single cell: just say its column.

The game opens in the browser's language (English or Polish) and listens for that language. Change it on the
title screen or in Settings.

| English | Polski | What happens |
| --- | --- | --- |
| "Flip four" | „Obróć cztery” | Turn once, left edge on 4, drop |
| "Flat eight" | „Płasko osiem” | Lie down, whichever way fits best there |
| "Tall two" | „Pion dwa” | Stand up |
| "Six" | „Sześć” | Move without turning |
| "Double three", "back three" | „Podwójnie trzy”, „wstecz trzy” | Turn twice, or the other way |
| "Other" | „Odwrotnie” | Turn upside down |
| "Left", "right two" | „Lewo”, „prawo dwa” | Move in the air |
| "Slide left", "slide right two" | „Przesuń w lewo”, „przesuń w prawo dwa” | Slip sideways after landing, see below |
| "Flat eight slide left" | „Płasko osiem przesuń w lewo” | The same, called ahead in one breath |
| "Flat eight drop" (or "slam") | „Płasko osiem spadaj” (or „zrzuć”) | Skip the pause and slam down |
| "Flip four next flat eight" | „Obróć cztery potem płasko osiem” | Call this block and the one after it |
| "Wait", "hold" | „Czekaj”, „zachowaj” | Hover, swap out |
| "Pause", "resume", "again" | „Pauza”, „graj”, „jeszcze” | Stop, go on, replay |
| "Buster", "laser four", "bomb", "freeze", "morph" | „Taran”, „laser cztery”, „bomba”, „lód”, „przemiana” | Use a perk |

## The last-moment slide

Some gaps have a ledge over them, so nothing can drop straight in. Land the block beside the gap and slide it under.

- Say "slide left" or "slide right" („przesuń w lewo”, „przesuń w prawo”) in the same breath as the column, while the
  block is falling, or just after it lands. It moves one column, or as many as you say: "slide left two".
- White arrows show where there is something to slide under. The block then waits about a second after landing
  (less at high levels) instead of a third of a second, and longer if you are in the middle of saying it.
- If only one side makes sense, "slide" alone is enough.
- A block tucked under a ledge earns 50 points times the level and a little perk charge.
- With keys, the arrows still move a block for a moment after it lands. With touch, keep dragging.

## Controller

| Xbox | PS4 | What it does |
| --- | --- | --- |
| D-pad or left stick | D-pad or left stick | Move; down speeds up |
| A, B | ✕, ○ | Turn, turn back |
| D-pad up or RT | D-pad up or R2 | Slam |
| LB | L1 | Hold |
| X, Y, RB | □, △, R1 | Perks 1, 2, 3 |
| View | Share | Microphone on or off |
| Menu | Options | Pause |

## How the pace works

- The fall time per block comes from how long you usually take to call one, then tightens with each level.
- While you are speaking, the fall slows to about an eighth of its speed, up to a limit per block.
- After a call, a white bar under the block shows how long you have to change your mind.
- With the mic off, the game uses an ordinary, faster speed curve.

## How it hears you

Speech is recognised on the device by [Vosk](https://alphacephei.com/vosk/), limited to the game's own words.
That is why it is quick, ignores chatter, and works in browsers with no speech recognition of their own. The
voice pack (28 MB English, 31 MB Polish) is downloaded on first use and kept by the browser. "Browser dictation" in Settings uses the
browser's recogniser instead, which may send audio to the browser's maker.

## Files

- `js/game.js` rules, perks, scoring, pace (no DOM)
- `js/commander.js` words to moves
- `js/lang.js` every spoken word and every text, per language
- `js/voice.js` microphone and recognisers
- `js/render.js`, `js/sound.js` city, blocks, effects; synthesised music
- `js/main.js` screens, keys, controller, touch, warm-up
- `js/pad.js` reads Xbox and PS4 controllers and moves through menus (same file as in Sprocketville)
- `voice/` recogniser and its trimmed models. `words-*.fst` is the word list on its own, used to upgrade a pack
  that a player already has when only the words changed (`from` and `patch` in `js/lang.js`)
- `tests/` run with `node --test voxfall/tests/*.mjs`

To run it locally, serve the folder (`python3 -m http.server`) and open `http://localhost:8000/`. Browsers only
allow the microphone on `https://` or `localhost`. When you change files, raise `CACHE` in `sw.js`.

To add a word or a language, edit `js/lang.js` and the matching model in `voice/`. The bundled models' word lists
were cut down to the game's words, so a new word has to be added from the original Vosk model. Polish also lists
everyday words under `noise`: the recogniser hears chatter as those, and the game ignores them. Check that none of
them sounds like a command.

## Credits

- Vosk small English model 0.15 and small Polish model 0.22, Alpha Cephei, Apache 2.0. Language model and word list removed, pause lengths shortened.
- [vosk-browser](https://github.com/ccoreilly/vosk-browser) 0.0.8, Ciaran O'Reilly, Apache 2.0. Worker extracted and lightly modified (see the note at the top of the file).
- Fonts: Tektur and Saira, SIL Open Font License 1.1.
