# Mendstone

A 3D castle game for the browser. Build your castle, dig a moat, post your soldiers and hold out for ten waves. When the walls break, spend amethyst shards to pull the stones back into place, right through anyone standing in the way. Works on phones, tablets and computers.

- **Heal wall:** press on a hole, drag to widen the circle, let go to cast. One shard per stone, two if a thief stole it.
- **Amethyst:** miners dig it outside the walls. Tap loose shards, and the ones wizards and golems drop.
- **Build:** time stops while you place buildings, moats, spikes, barricades and soldiers, or make the castle bigger.
- **Your wizard:** Build, then Move, places him in the yard, on a wall or on a tower. He heals holes within reach from there, and blinks to farther ones and back.
- **People:** set rations and taxes. Happy people work faster; unhappy ones leave.
- **Camera on a touch screen:** one finger turns, two fingers move, zoom and twist. There are buttons on the right too.
- **Keyboard:** WASD or arrows move, Q and E turn, H heals, B builds, M calls the miners, Space pauses.
- **Game controller:** plug in or pair an Xbox, PlayStation or Nintendo pad and press any button. Left stick moves the view, right stick turns it, X (left button) heals, Y (top button) builds, hold the right shoulder to start a wave. Press View (Share on PlayStation 4, Create on PlayStation 5, minus on Nintendo) for the full list. If the names on screen don't match your pad, change "Button names" there.
- **Steam Deck:** browsers need one bit of setup before they can see the controls. In Desktop Mode, install Chrome, add it to Steam as a non-Steam game, and run `flatpak --user override --filesystem=/run/udev:ro com.google.Chrome` in Konsole. In its controller layout choose the template "Gamepad with Mouse Trackpad", then start Chrome from Gaming Mode.
- The game saves itself in the browser between waves.

Everything is in `index.html`, with no build step. To rebalance the game, change the numbers in the block called `T` near the top of the script: waves, enemies, soldiers, buildings, prices, rations and taxes.

Uses three.js (MIT) and the fonts Alegreya Sans and Grenze Gotisch (SIL Open Font License). Licences are in `vendor/`. Sounds are made in code.
