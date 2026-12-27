# Galewake

An original pixel-art adventure for one or two players on the same screen. The wind has vanished. Wren, a kite-maker, and Tobi, a sailor and bell-ringer, each caught half of the last gust, and it only works when they share it.

Everything in it (story, characters, art, levels, music) was made for this game. All art is drawn and all sound is made by code; there are no image or audio files.

## What is in it

- An open island chain (300 x 238 tiles), a coral reef to dive in, nine puzzle temples, and a set of sky islands you reach once you can fly
- Outer islands: Ember Isle (volcano), the Mossmound Woods (deep forest), Diver's Rest and the Coral Deep (reef), and Finders' Cove (pirates)
- Shipwrecks, messages in bottles and a drifting market at sea
- A shipyard: hulls, sails, flags, figureheads, upgrades, and three rigs that really sail differently
- Four animal companions, two per hero, from the middle of the story
- **Sharing energy:** passing a gust charges your friend's next hit, lifts them up when they are worn out, and powers machines. Four quick passes make a Gale Burst.
- Wren talks with land animals, Tobi with water animals, and some animals need both
- 19 weapons (five upgrade levels each), 12 charms, cooking, outfits, 17 kinds of creatures and 10 guardians
- 25 side quests, 8 lost letters, 8 giant kite parts
- Nobody is killed: creatures burst back into the sounds they were made of, and every guardian is a friend to be freed

## What it teaches

| Topic | Where |
|---|---|
| Directions | Compass on screen, goals given as compass directions, treasure walks counted in steps and degrees |
| Sailing | Real wind angles: no-go zone, close-hauled, reach, run, tacking, port and starboard, and a race |
| Kite making | A workshop: shape, tail and bridle set lift and steadiness for three kinds of wind |
| Under the sea | Diving bells, pressure, fading colors, sharing air |
| Hot air | Gliding from vent to vent over the volcano |
| Sound | Bells labelled in hertz with a drawing of their wave; puzzles on low to high, octaves and high to low |

The menu's *Field notes* page collects the facts.

## Controls

Works with touch, keyboard and mouse, or Xbox, PlayStation and Steam Deck controllers. The full table is under *How to play*. For two players, choose it when starting, use the *+ Player 2* button, or connect a controller and press any button on it: the game asks who is holding it. *Settings > View* changes how far the camera is zoomed out. Two people can also share one keyboard or one large touch screen.

## Changing the game

No build step. Serve the parent folder (`python3 -m http.server`) and open `/galewake/`.

- `src/data.js`: weapons, creatures, quests and all dialogue
- `src/data2.js`, `src/world2.js`, `src/art2.js`: the same for the outer islands
- `src/crew.js`: companions and ship parts
- `src/world.js`: islands and temple maps
- `src/sim.js`: rules, fighting, sailing, flying
- `src/art.js`, `src/render.js`, `src/audio.js`: how it looks and sounds
- `src/ui.js`, `src/input.js`, `src/main.js`: menus, controls, saving

`test/run.py` plays the whole story from start to finish through the normal controls (needs Playwright and Chrome).

Fonts: Jersey 15 and Atkinson Hyperlegible, SIL Open Font License, in `vendor/`.
