# Herd of Willowmere

An open-world 3D horse game for one or two players: https://badrian404.github.io/willowmere/

Carry medicine, bread and building supplies between towns, villages and tent camps. Win the trust of wild horses, look after them, and let friends share the load. The places you help grow: a healer's hut becomes a hospital, more people move in, and the leaning shed at home becomes a horse castle.

## Playing

- **Two players** share a split screen, on two controllers, a controller and a keyboard, or one keyboard.
- **Controller:** left stick rides, right stick looks, A jumps, B does what the button on screen says. The buttons shown match Xbox, PlayStation or Nintendo. If the names are wrong, for example through Steam, change them under Options, where there is also a button test. Vibration follows the hoofbeats in Chrome, Edge and Safari on a computer; Firefox has none.
- **Keyboard:** W A S D to ride, Shift to gallop, Space to jump, E to do what the screen says, H for the menu. All keys are under How to play.
- **Touch:** left thumb moves, buttons on the right, drag to look.

Volume, vibration and look speed are under Options. The game is saved in the browser, so each device and each address has its own save.

## Changing the game

No build step. `game.js` has the rules and the loop, `world.js` the island, `towns.js` and `works.js` the places and how they grow, `places.js` where they are, `horse.js`, `herd.js` and `breeds.js` the horses, `life.js` people, `wild.js` wild animals and predators, `care.js` horse care and saddles, `sound.js` music and sounds, `rumble.js` controller vibration. Models are in `horses/` and `m/`, audio in `a/`. To run locally, serve the folder, for example with `python3 -m http.server`.

## Credits

Uses three.js (MIT, licence in `vendor/`). The riders are built on the MakeHuman base mesh (CC0). Horses, wild animals, buildings and music were made for this game. Sound recordings are CC0; the people who recorded them are named in `a/credits.txt`.

Every load you carry also improves the road it travels: dirt track, gravel, cobbles with wooden bridges, then lamplit stone roads with stone bridges. On foot you can jump and crack a whip that scares off wild animals.
