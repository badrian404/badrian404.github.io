# Puddlekin Classic

The first complete version of Puddlekin, kept just as it was in December 2026: ten waters, no lakes or oceans. The newer version is [Puddlekin](https://badrian404.github.io/puddlekin/).

Start as one tiny cell in a drop of water. Eat, collect DNA, grow new body parts, build nests, raise young and grow into a real animal. Works on phones, tablets and computers.

- About 20 minutes to reach land, then about an hour of deeper, harder water, then endless tides.
- Touch: left thumb swims, drag the right thumb to aim, let go to shoot, hold for a big shot. A quick tap shoots right where you tap.
- Keyboard and mouse: WASD, mouse, Space to dash, Q to change weapon, E for the nest, B to build a nest.
- Controller: left stick swims, right stick aims, right trigger shoots (hold for a big shot), A or left trigger dashes, Y changes weapon, X opens the nest or swims on, D-pad up builds a nest, Menu pauses. All menus work with the controller too.
- Your mouth decides your diet: grow another mouth at a nest to become a herbivore, carnivore or omnivore. Food crumbles away if nobody eats it.
- Currents carry everything in the water. From the third water on there are machines in them: paddle wheels, water screws, swinging levers, squashers and gears. The sign on a machine shows which weapon breaks it: Goo for paddle wheels, Spores for water screws, Bubbles for levers, Shards for squashers, Zap for gears. Urchin and Prism break them all. Any weapon can stop one for a while by hitting its red lamp.
- The game saves itself in the browser.

`index.html`, `game.js` and `icon.svg` are the finished game. The code is in `src/`: `data.js` has all the body parts, creatures, waters and bosses to tune, `sim.js` the rules, `draw.js` the creatures, `render.js` the water, `main.js` the controls and menus.
`node test/bot.mjs omni 1` lets a bot play the whole game and prints how long each water takes. `game.js` is made from `src/` with esbuild.

Font: Fredoka (SIL Open Font License, see `src/FONT-LICENSE.txt`). Sounds: ZzFX (MIT).
