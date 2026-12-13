# ⚙️ Gadget Lab

A physics puzzle game for kids, inspired by *The Incredible Machine*.
Drag planks, trampolines, fans, conveyor belts and crates onto the board,
press **GO!**, and watch your machine get the ball into the basket.

Made for about age 10 and up. It works with a mouse or a touchscreen, so phones and tablets are fine too.

**▶ Play it here: https://badrian404.github.io/gadget-lab/**

## How to play

1. **Drag** a part from the toolbox at the bottom onto the board.
2. **Tap** a part to turn it (⟲ ⟳), change a conveyor's direction (⇄) or put it back (🗑).
   You can also drag a part off the board to put it back.
3. Press **GO!** and watch. If it doesn't work, press **Stop**, change something, and try again.
4. Stuck? Press **💡 Hint**. Press it again to see where a part could go.

Keyboard: `Space` = GO/Stop, `Q`/`E` = turn, `F` = flip conveyor, `Delete` = remove.

## The puzzles

| # | Level | You learn about |
|---|-------|-----------------|
| 1 | First Roll | ramps |
| 2 | Boing! | trampolines |
| 3 | Wake Up, Ball! | conveyor belts (and changing their direction) |
| 4 | Windy Day | balloons and fans |
| 5 | Domino Run | speed and chain reactions |
| 6 | Trapdoor | buttons and trapdoors |
| 7 | Seesaw Launch | seesaws (levers) |
| 8 | Watch the Spikes | steering a floating balloon |
| 9 | Button Breeze | a button that switches on a fan |
| 10 | Mind the Gap | building a bridge with crates |
| 11 | The Big Machine | everything together! |

Progress is saved in the browser, and solved levels get a ⭐.

## Run it

It is a plain web page with no build step. Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

It is published with GitHub Pages as part of this site, at https://badrian404.github.io/gadget-lab/.

## For grown-ups / developers

- `js/core.js` — the physics, built on [Matter.js](https://brm.io/matter-js/). It handles the special parts
  (trampolines, conveyors, fans, buttons, gates, spikes, soft baskets). It runs in the browser and in Node.
- `js/levels.js` — all the levels as plain data, so it is easy to add your own.
- `js/game.js` — drawing, drag and drop, sounds (made with Web Audio, so there are no sound files) and menus.
- `tools/check.js` — checks every level automatically: with no parts it must **not** be solved,
  and with the saved solution it **must** be solved.

```bash
npm install
npm test               # check all levels
node tools/check.js --robust   # also nudge each solution by 10px to see how forgiving it is
node tools/search.js 0 plank   # brute-force search for spots where one part solves level 1
```

### Make your own level

Add an object to `js/levels.js`:

```js
{
  name: 'My Level',
  goal: 'Get the red ball into the basket!',
  tip: 'A hint for when you are stuck.',
  target: 'ball',                       // id of the thing that must reach the goal
  parts: [                              // fixed parts (the player can't move these)
    { type: 'ball', id: 'ball', x: 100, y: 100 },
    { type: 'wall', x: 150, y: 200, w: 200, h: 16, angle: 10 },
    { type: 'basket', x: 700, y: 570, w: 130, h: 90 }
  ],
  tools: { plank: 2, trampoline: 1 },   // what goes in the toolbox
  solution: [ { type: 'plank', x: 300, y: 350, angle: 15 } ]
}
```

The board is 1000 × 600 and the ground is at `y = 570`. Run `npm test` to make sure your level can be solved.
