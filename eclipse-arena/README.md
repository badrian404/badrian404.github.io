# Eclipse Arena

Tic-tac-toe as a 3D mage duel. The board starts at 3×3 and grows to 10×10 while you play. One player against the computer, two players on one device, or computer against computer. Works on phones, tablets and computers.

## How to play

- **Line up runes to strike.** A finished line hits your rival's health, then clears off the board. Empty their health to win.
- **The arena grows** after every line, and by itself when the counter runs out. You need 3 in a row up to 4×4, 4 in a row up to 7×7, and 5 in a row from 8×8.
- **Glowing tiles:** gems give mana, hearts heal, stars make a tile hit 1.5 times harder.
- **Bonus moves:** cast one per turn, then still place your rune. Twin Strike, Ward, Stone Wall, Smite, Meteor and Possess cost mana. Cataclysm charges after three lines.
- **Customize** both mages (outfit, headgear, weapon, wings, pet, aura, colors, rune, landing effect, victory dance) and the arena (world, board, lights, turn effect).
- The match and your choices are saved in the browser.

## Controls

- **Mouse or touch:** tap a tile. On small tiles, tap once to aim and again to place.
- **Keyboard:** arrows and Enter, 1 to 7 for bonus moves, Esc to pause.
- **Controller (Xbox, PlayStation, Steam Deck):** stick or D-pad to aim, A (Cross) to place. LB and RB (L1 and R1) choose a bonus move, X (Square) gets it ready, then A picks the tile. B (Circle) cancels, Start (Options) pauses. All menus work too. Two players can share one controller or use two: whoever presses a button first plays the left mage.

## Changing the game

Everything is in `index.html`, with no build step. Rules, damage, costs and the computer player are in the block marked `RULES`, near the top of the script. Heroes, colors, worlds and boards are under `COSMETICS`. Serve the folder over HTTP to run it locally, for example `python3 -m http.server`; opening the file directly does not work.

Uses three.js (MIT) and the fonts Alegreya Sans and Grenze Gotisch (SIL Open Font License). Licences are in `vendor/`. Sounds are made in code.
