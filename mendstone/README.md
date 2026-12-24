# Mendstone

A 3D castle simulator for the browser. Start with a keep on open land, build a kingdom around it, and share a large world with three rival lords and five villages. Works on phones, tablets, computers and with a game controller.

`index.html` is the simulator. `siege.html` is the first version of the game: a ready-made castle and ten waves.

## How to play

- **Build** stops time. Press the play button at the top to let time run while you build.
- **Walls:** drag to draw stone walls or palisades anywhere. Tap a wall to turn it into a gate. Stone and lookout towers can stand alone.
- **Dig:** drag to dig trenches, flood them into moats, and add drawbridges and wooden spikes.
- **Land:** woodcutters, farmhouses with wheat and vegetables you draw yourself, orchards, chicken coops, quarries on grey rocks, amethyst mines on purple crystals, gold mines on golden rocks, and storehouses. **Cut forest** marks trees for cutting; start on a marked tree to unmark. Signs show how much is left in each mine.
- **Town:** houses bring people. Markets, taverns, gardens, mason yards and ballistas help in other ways.
- **Army:** each soldier is one of your villagers, trained. Archers and crossbows can stand on walls and towers. Move also works on your wizard.
- **Rival castles:** each lord starts with a bare keep, eight people and the same goods as you, and pays the same prices. One bets on his army, one on walls, one on both. Attacks are the soldiers they really have, and they fight each other too. To attack, tap a rival castle and choose Attack. Fighters and catapults break in, archers only cover them. Whoever takes a lord's main keep gets his soldiers, workers, goods and castles.
- **Water:** rivers and lakes are slow to cross, except at the pale fords or over a Drawbridge. A Fishing hut on the bank brings food.
- **Map:** tap it to go somewhere. Make it large with its corner button, M, or D-pad down.
- **Villages:** tap one to send a gift, or keep soldiers there to take it. Each sends goods every day. Rival lords want them too.
- **Map:** tap it to go somewhere.
- **Removing** things gives back their wood and stone.
- **People:** set rations and taxes. A day lasts one minute.
- **Heal wall:** press on a hole, drag to widen, let go. One amethyst shard per stone.
- **Ring bell** calls workers to the keep and raises the drawbridges.
- There is a speed button, a peaceful mode and a hard mode. The game saves itself in the browser.
- **Keyboard:** WASD or arrows move, Q and E turn, B builds, H heals, R rings the bell, Space pauses.

## Game controller

Xbox, PlayStation, Nintendo and Steam Deck. Press View (Share on PlayStation 4) in the game for the full list of controls.

On a **Steam Deck**, in Desktop Mode, install Chrome, add it to Steam as a non-Steam game, and run `flatpak --user override --filesystem=/run/udev:ro com.google.Chrome` in Konsole. Choose the controller layout "Gamepad with Mouse Trackpad", then start Chrome from Gaming Mode.

## Changing the game

Each version is one file with no build step. Costs, soldiers, enemies, attacks and prices are in the block called `T` near the top of the script.

Uses three.js (MIT) and the fonts Alegreya Sans and Grenze Gotisch (SIL Open Font License). Licences are in `vendor/`. Sounds are made in code.
