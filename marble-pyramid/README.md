# Marble Pyramid / Piramida z kul

A colorful 3D dice and marble game in Polish and English: https://badrian404.github.io/marble-pyramid/

Roll the glass die, place marbles in your color, and build one pyramid together. Higher levels are worth more, and every 2×2 square of your color adds 2 points. The full rules are in the game in both languages.

## Options

- **Players:** two on one device, or one against the computer (easy, medium, hard)
- **Colors:** each player picks one of eight
- **Boards:** folk, wood, ice, candy, neon, royal. **Backgrounds:** folk, meadow, ocean, winter, space, candy, volcano, and plain for slower devices. "Surprise" changes with every pyramid
- **First layer:** 4×4 up to 8×8. Each player gets half of all places in balls (15 on 4×4) plus one bonus ball
- **Play to:** 100 points to start with, 20 to 1000, or just one pyramid. Points add up from one pyramid to the next until someone reaches the target
- **Die:** 1 or 2 balls (the original rule), or as many balls as the die shows, which is quicker on big boards

## Controls

- **Touch or mouse:** tap the die, tap a place. Drag to turn the board, pinch or scroll to zoom. The eye button looks from above. When places are very small, tap once to aim and again to place.
- **Keyboard:** Enter or Space to roll and place, arrows to aim, U to undo, B for the bonus ball, V to change the view, Esc for the menu.
- **Undo** takes back one ball at a time. Rolling again after an undo gives the same number, so it cannot be used to get a better roll.

The game and settings are saved in the browser.

## Changing the game

No build step. `engine.js` has the rules and the computer player, `i18n.js` all text, `themes.js` the boards and backgrounds, `scene.js` the 3D drawing, `audio.js` the music and sounds, `game.js` the buttons and turns. Run `node test/engine.test.mjs` after changing the rules. To run locally, serve the folder, for example with `python3 -m http.server`.

Uses three.js (MIT) and the fonts Titan One and Baloo 2 (SIL Open Font License). Licences are in `vendor/`.
