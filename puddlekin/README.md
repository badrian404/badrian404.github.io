# Puddlekin

Start as one tiny cell in a drop of water. Eat, collect DNA, grow new body parts, build nests, raise young and grow into a real animal. Works on phones, tablets and computers.

- Three worlds: the Puddle (4 waters), the Lakes (6 much bigger waters) and the Oceans (6 huge ones), then endless tides.
- Tough animals and bosses have a weakness to discover: a weapon, a big held shot, or a hit from behind. The nest has a book of all you have found.
- Currents get stronger from water to water. Speed, Little Legs, Turtle Flippers and the Current Rider instinct help you fight them, and you can ride them.
- The Sipping Beak (a hummingbird mouth, from the fourth water) pokes through any skin, holds an animal while you drink its juice, and then it pops. Robots have no juice.
- Baby rescues have 3 to 7 babies: lost, running away, riding the current, stuck in bubbles or fast asleep.
- Rainbow coral sways with the water and catches tiny crumbs. When it glows it is full: swim up and it shares.
- Small submarines and robot fish live from the fourth water on. They come in many colours, and the current carries them and what they fire: boomerang cogs, bubble torpedoes, bouncy springs, pocket whirlpools and magnets.
- Protective membranes (from the sixth water, in the nest) are glowing skins around the whole body, on top of all other parts: Glass, Frost, Mirror, Rainbow Oil, Thunder, Sunfire, Aurora and Phoenix. You wear 1 at first and up to 5 at once from the fourteenth water, and they all work together.
- Weapons stack: the same weapon on more sides makes one stronger shot (about x1.7 with 2, x2.3 with 3, x2.8 with 4). Each extra one adds a bit less and uses a bit more energy. The nest shows the numbers before you buy.
- Puzzles in calm spots pay extra DNA. The maths ones are made for about age 11 and get harder from pond to ocean; a wrong answer shows how the sum works. Nothing can hurt you inside a puzzle circle. Nests can be decorated, from leaves to a golden throne.
- The first complete version is kept as [Puddlekin Classic](https://badrian404.github.io/puddlekin-classic/).
- Touch: left thumb swims, drag the right thumb to aim, let go to shoot, hold for a big shot. A quick tap shoots right where you tap.
- Keyboard and mouse: WASD, mouse, Space to dash, Q to change weapon, E for the nest, B to build a nest.
- Controller: left stick swims, right stick aims, right trigger shoots (hold for a big shot), A or left trigger dashes, Y changes weapon, X opens the nest or swims on, D-pad up builds a nest, Menu pauses. All menus work with the controller too.
- Your mouth decides your diet: grow another mouth at a nest to become a herbivore, carnivore or omnivore. Food crumbles away if nobody eats it.
- Currents carry everything in the water. From the third water on there are machines in them: paddle wheels, water screws, swinging levers, squashers and gears. The sign on a machine shows which weapon breaks it: Goo for paddle wheels, Spores for water screws, Bubbles for levers, Shards for squashers, Zap for gears. Urchin and Prism break them all. Any weapon can stop one for a while by hitting its red lamp.
- In the nest with a controller: move over the body with the stick or D-pad, press A on a spot, then choose a part. Y jumps between the body and the parts.
- Two players on one split screen, as a team: two controllers, or one controller and a keyboard. Made for large screens. If one is eaten, the other can pop the bubble to bring them back.
- Steam Deck: use Chrome, add it to Steam and pick a "Gamepad" controller layout for it. In the Flatpak version of Chrome, run once: `flatpak --user override --filesystem=/run/udev:ro com.google.Chrome`
- The game saves itself in the browser.

`index.html`, `game.js` and `icon.svg` are the finished game. The code is in `src/`: `data.js` has all the body parts, creatures, waters and bosses to tune, `sim.js` the rules, `draw.js` the creatures, `render.js` the water, `main.js` the controls and menus.
`node test/puzzles.mjs` and `node test/water.mjs` check the puzzles, weaknesses and machines, `node test/extras.mjs` the straw, babies, coral, robots, membranes and weapon stacking. `node test/bot.mjs omni 1` lets a bot play the whole game and prints how long each water takes. `game.js` is made from `src/` with esbuild.

Font: Fredoka (SIL Open Font License, see `src/FONT-LICENSE.txt`). Sounds: ZzFX (MIT).
