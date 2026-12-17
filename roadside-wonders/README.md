# Roadside Wonders

A treasure hunt for passengers. The page follows the car with GPS, draws the streets around it as
a toy world (using OpenStreetMap data), and hides animals and treasures along the road. A hint pops
up, and it only counts if someone spots the right bush on the map and taps it in time. Each find has
a science, math or art fact, and animals bring a short story.

Live at **https://badrian404.github.io/roadside-wonders/**

- **Start our real drive** uses the device's location, so it needs `https` and permission.
- **Practice drive** is a made-up island that works anywhere, with left/right arrows for turns.
- Rare and legendary finds set off confetti. A second find turns a sticker gold.
- Finds dress up the car: wings, roof gear and trails, any animal or treasure as the logo, and up to
  three animals that run along behind it. Change them in the garage.
- Trips, miles and the collection are saved in that browser only (`localStorage`). The game never
  uploads the car's position, but map pieces for the area are fetched from OpenFreeMap.
- **Reset all achievements**, at the bottom of the Trip log, clears finds, ranks, miles and gear for both real and
  practice drives. Paint, plate and sound settings stay.
- The + and − buttons, a pinch, the mouse wheel or the + and - keys zoom the map. The choice is remembered.
- The first hunt of a real trip comes after 30 to 60 seconds of driving, then one every 2 to 5 minutes at random
  (25 to 60 seconds in practice). Mile milestones show up in between and never delay a hunt.
  Change `WAIT` in `js/game.js`. Going faster does not earn more finds, and nothing new appears while parked.
- When you change a script or the stylesheet, raise the `?v=` number in `index.html` so cars load the new one.

| File | What it holds |
| --- | --- |
| `js/content.js` | Every fact, story, rank and distance milestone. Add new ones at the end of a list. |
| `js/art.js` | Animals, gems and the car, drawn as SVG |
| `js/island.js` | The practice island |
| `js/game.js` | Map, GPS, finds, collection |
| `vendor/` | MapLibre GL JS 5.6.0 (BSD-3-Clause) |

No build step. To run it locally: `python3 -m http.server` in this folder.
