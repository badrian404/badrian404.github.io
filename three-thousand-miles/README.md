# Three Thousand Miles

An original history travel game: https://badrian404.github.io/three-thousand-miles/

Cross North America with a family in 1000 BC, 1849, 1909, 1936 and 2020, through the same five places. It is a survival game: medicine is scarce, people fall ill and can die, and food, money and repairs have to be earned at camp in short skill games. Each era has three families, one bag to pack, hard choices that can come back later, and a time slider that shows how each place changed. When the car dies in 1909 or 2020 you can hitchhike, and when the wagon breaks in 1849 you can ask to join another family, if you trust them. Before leaving you can rename everyone and set their age, height, clothes, personality and special skills (up to three per family), and bring a baby. Ages matter: without anyone aged 16 or over, a group in 1909 or 2020 has to take the train or bus, or walk. The Family button opens a page for everyone, with health, skills and what they have done so far. The Wagon, Car or Truck button opens an interactive diagram of what is worn or broken. Markets let you buy, sell and trade, and prices depend on the region. **Gentle mode**, on the era screen, lowers illness and hunger for younger players.

## Playing

- **Touch:** tap the buttons, tap things to grab them, and drag to steer.
- **Keyboard:** arrow keys and Enter for menus, Space to grab or act, left and right to steer.
- **Controller:** stick or D-pad to choose and steer, A to confirm or grab, B to go back, Menu for the journey screen.

Volume is under Options and Menu. The game is saved in the browser, so each device and each address has its own save.

## History

Every event has a "Did this really happen?" button: documented, typical of the time, or imagined. The families are invented, and so are the peoples met in 1000 BC. Costs in days of pay are rough estimates.

## Changing the game

No build step. `data.js` has the eras, families, items and events, `depression.js` has the 1936 era, `market.js` has vehicle parts, market prices and the extra 2020 events, `people.js` has skills, personalities, clothes and events for groups without a driver, `hard.js` has the survival rules, prices, illnesses, hard choices and camp work, `art.js` draws all scenery and people, and `game.js` has the rules, screens, mini-games, controls and music. To run locally, serve the folder, for example with `python3 -m http.server`.

All artwork and music are made by the code.
