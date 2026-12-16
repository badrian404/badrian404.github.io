# Roadside Wonders

A treasure hunt for passengers. The page follows the car with GPS, draws the streets around it as
a toy world (using OpenStreetMap data), and hides animals and treasures along the road. Drive past
one to catch it and read its science, math or art fact, or an animal's short story.

Live at **https://badrian404.github.io/roadside-wonders/**

- **Start our real drive** uses the device's location, so it needs `https` and permission.
- **Practice drive** is a made-up island that works anywhere, with left/right arrows for turns.
- Rare and legendary finds set off confetti. A second find turns a sticker gold.
- Finds dress up the car: wings, roof gear and trails, any animal or treasure as the logo, and up to
  three animals that run along behind it. Change them in the garage.
- Trips, miles and the collection are saved in that browser only (`localStorage`). The game never
  uploads the car's position, but map pieces for the area are fetched from OpenFreeMap.
- Going faster does not earn more finds, and nothing new appears while parked.

| File | What it holds |
| --- | --- |
| `js/content.js` | Every fact, story, rank and distance milestone. Add new ones at the end of a list. |
| `js/art.js` | Animals, gems and the car, drawn as SVG |
| `js/island.js` | The practice island |
| `js/game.js` | Map, GPS, finds, collection |
| `vendor/` | MapLibre GL JS 5.6.0 (BSD-3-Clause) |

No build step. To run it locally: `python3 -m http.server` in this folder.
