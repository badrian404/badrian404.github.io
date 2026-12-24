# Drool Defenders

Candy and germs have teamed up to take over a mouth. Stop them. Works with a finger, a mouse or a keyboard, and saves by itself.

- Drool drips in all the time and is your money. Tap drops for more. Tap a sour lemon for a flood.
- **Light fries germs, water melts candy.** Light also sunburns candy, so everyone else hits it harder. Bubbles work on everyone, but not very well later on.
- Beaten candy leaves sugar behind. Flick it away, or a germ eats it and goes on a sugar rush.
- Your team: Captain Molar, Drool Gland, Shiny Shield, Ray, Squirt, Bubbles, the Tooth Fairy (tap an enemy to send her) and, once per stage, the Dentist.
- **Who's who?** on the title and stage screens tells you all about every character. The words are in `src/people.js`.
- Five stages. The last one ends with the Jawbreaker, who has five layers.
- Lose a stage and the next try comes with more drool and softer candy.
- **Freestyle:** every character, waves that never end, 3 to 10 lanes and three levels of sugar. The boss comes every tenth wave. Pause to add a lane in the middle of a game.
- Stages can have 5 to 10 lanes too. **Night mode** turns the lights off, and only your friends' headlights show you what is coming.
- **Flossing University:** three short classes (brush, floss, rinse). Pass one and Mirror Mia, Nick the Pick or Mister Slurp joins you in every stage. An A+ adds a boost.
- Icy candy: Brainfreeze Pop slows everyone near him, and Snow Cone freezes friends solid.
- Keys: 1-9 pick a card, Esc or P pauses, M turns the sound off.

`index.html`, `game.js` and `icon.svg` are the finished game. The code is in `src/`: `sim.js` has the rules and everything to tune (costs, enemies, stages), `main.js` the screens and jokes, `school.js` the classes, `audio.js` the sounds and music, which are made in code. `art/` has the Blender scripts for every character (`cast.py`), the mouth (`board.py`) and the packing step (`pack.py`).

`node test/rules.mjs` checks the rules and lets robots play every stage. `node test/play.mjs <url>` plays the finished game by clicking. `node test/new.mjs <url>` goes to school and plays Freestyle in the dark. `node test/extras.mjs <url>` tests the rest. `game.js` is made from `src/` with esbuild.

Font: Lilita One (SIL Open Font License, see `src/assets/FONT-LICENSE.txt`).
