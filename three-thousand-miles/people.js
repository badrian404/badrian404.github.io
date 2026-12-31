// Who they are: special skills, personalities, clothes and the baby.
// w: words after "Without {name}," when the person with this skill is gone.
const SKILLS = [
  { id: 'healer', n: 'Healer', d: 'Medicine and nursing work more often', w: 'nobody knows how to treat the sick' },
  { id: 'hunter', n: 'Hunter', d: 'A third more food from every hunt', w: 'the hunting will be poorer', no: [2, 3] },
  { id: 'cook', n: 'Cook', d: 'Food lasts longer', w: 'the food will run out faster' },
  { id: 'fixer', n: 'Fixer', d: 'Repairs last a third longer', w: 'every repair will be guesswork' },
  { id: 'trader', n: 'Trader', d: 'Prices are a fifth lower', w: 'everyone will charge you more' },
  { id: 'story', n: 'Storyteller', d: 'Lifts everyone a little on every stretch', w: 'the evenings are silent' },
  { id: 'scout', n: 'Scout', d: 'Half as many hazards on the road', w: 'nobody is watching the road ahead' },
  { id: 'strong', n: 'Strong back', d: 'A third more pay and food for heavy work', w: 'the heavy work will take longer' },
  { id: 'tough', n: 'Tough as nails', d: 'Rarely falls ill, and bears more', w: 'the strongest of you is gone' },
  { id: 'eyes', n: 'Sharp eyes', d: 'Spots more useful things along the way', w: 'nobody will spot the small things', kid: 1 },
  { id: 'joker', n: 'Joker', d: 'Evenings of fun lift spirits much more', w: 'nobody laughs', kid: 1 },
  { id: 'helper', n: 'Plant finder', d: 'Finds more when you gather food', w: 'the baskets come back half empty', kid: 1, no: [2, 3] },
];
const DEFSK = [[/healer|nurse|plant gatherer/, 'healer'], [/hunter|tracker/, 'hunter'], [/^cook|bakes|barista|coffee/, 'cook'], [/mechanic|blacksmith|canoe maker|spear maker/, 'fixer'], [/trader|barber|banker/, 'trader'], [/keeper of|diary|teacher/, 'story'], [/drover|bus driver|runner|map/, 'scout'], [/farmer|hide worker/, 'strong'], [/geology/, 'fixer'], [/washes/, 'healer']];
// Personality: a small moment at camp, and what you notice when they are gone. {n} name, {s} she/he, {h} her/his.
const QUIRKS = [
  ['Collects rocks', '{n} has found another rock. {S} shows it to everyone, twice.', 'There is a small bag of rocks that nobody can throw away.'],
  ['Sings off-key', '{n} is singing. You have learned to sleep through it. You would miss it.', 'It is very quiet. You did not think you would mind.'],
  ['Afraid of the dark', '{n} asks somebody to walk along to the edge of the light, and not to mention it.', 'Somebody leaves a light burning, out of habit.'],
  ['Talks to animals', '{n} is explaining tomorrow\'s route to something with four legs.', 'Even the birds seem to be waiting for something.'],
  ['Always hungry', '{n} would like to know if anyone is going to finish that.', 'There is one portion too many. Nobody touches it.'],
  ['Never complains', '{n} says that everything is fine. {S} has said so every day, which is how you know.', '{S} never once said how bad it was.'],
  ['Terrible jokes', '{n} tells the one about the mule again. It has not improved.', 'Someone starts the joke about the mule, and cannot finish it.'],
  ['Counts everything', '{n} reports 214 steps, 31 crows and one very suspicious cloud.', 'Nobody knows how many days it has been. {n} would know.'],
  ['Dreams of a garden', '{n} is drawing in the dust: beans here, apples there, a bench in the shade.', 'There is a paper twist of apple seeds in {h} pocket.'],
  ['Stubborn', '{n} has decided to carry the heaviest thing again. There is no use arguing.', 'You keep looking back, as if {s} were only refusing to hurry.'],
  ['Good listener', '{n} says almost nothing all evening. Everyone feels better afterward.', 'You all have something to tell {n}. You all stop halfway.'],
  ['Shows off', '{n} can walk on {h} hands. {S} would like you to watch. No, properly.', 'You would give anything to have to watch it once more.'],
];
const TOPS = ['#a8483b', '#c98d4f', '#e0b04a', '#6d8f4d', '#3f8f8a', '#4d6f9a', '#7a5a96', '#d9cba8', '#4a4550'];
const HAIRS = [['Black', '#231712'], ['Brown', '#55341f'], ['Chestnut', '#8a4a2a'], ['Red', '#b5562c'], ['Blond', '#d1a65c'], ['Grey', '#a7a09a'], ['White', '#e6e1da']];
const HATS = [[['Bare head', 0], ['Headband', 'band'], ['Fur cap', 'fur']], [['Bare head', 0], ['Wide hat', 'brim'], ['Bonnet', 'bonnet'], ['Flat cap', 'cap']], [['Bare head', 0], ['Flat cap', 'cap'], ['Wide hat', 'brim'], ['Head scarf', 'kerchief']], [['Bare head', 0], ['Beanie', 'beanie'], ['Baseball cap', 'ball'], ['Head scarf', 'kerchief']]];
const PATTERNS = [['Plain', 0], ['Striped', 'stripe'], ['Patched', 'patch'], ['With a vest', 'vest'], ['With a neck scarf', 'scarf']];
const HEIGHTS = [['Small', .87], ['Average', 1], ['Tall', 1.1], ['Very tall', 1.19]];
const BABYNAME = [['Tuli', 'f'], ['Rosie', 'f'], ['Otto', 'm'], ['Mika', 'f']];
const NAMEBAG = [['Amari', 'Beno', 'Dova', 'Esh', 'Faro', 'Hani', 'Joru', 'Kima', 'Luma', 'Neris', 'Oro', 'Suri', 'Tavi', 'Veda'], ['Abel', 'Ada', 'Silas', 'Hope', 'Amos', 'Pearl', 'Jesse', 'Della', 'Caleb', 'Lottie', 'Owen', 'Mabel'], ['Hazel', 'Walter', 'Edith', 'Arthur', 'Violet', 'Frank', 'Opal', 'Louis', 'Agnes', 'Roy', 'Minnie', 'Hugo'], ['Zoe', 'Liam', 'Nia', 'Mateo', 'Ella', 'Omar', 'Ivy', 'Noah', 'Aisha', 'Ben', 'Lena', 'Theo']];
const SURNAME = { hale: 'Hale', carter: 'Carter', dolan: 'Dolan', whit: 'Whitlock', sis: 'Marlow', lind: 'Lindqvist', nurse: 'Torres', grand: 'Jackson' };
// Small firsts, one after every third stretch while the baby is well.
const FIRSTS = ['{n} laughs for the first time, at a hat. Everyone puts on the hat.', '{n} has a first tooth, and uses it on your finger.', '{n} says a first word. Nobody agrees on what it was.', '{n} takes one step, sits down, and looks around for applause.'];
const BABYCAMP = ['{n} is asleep on somebody\'s chest, and nobody is allowed to move.', '{n} has got hold of a wooden spoon and will not be parted from it.', '{n} stares at the light with enormous eyes.', 'Everyone takes a turn walking {n} up and down.'];
// When nobody can drive (1909, 2020): these replace the events that need a car.
const ONFOOT = [null, null, [
  { t: 'The conductor\'s question', k: 'img', x: 'The conductor looks at your tickets, then over your heads for the grown-up. "And who is in charge of this party?"', w: 'This moment is invented. Children did travel alone by train at the time, sometimes with a note pinned to their coats.', c: [{ t: 'Say "I am", very firmly', o: [[2, 'He writes it down. "Very good, captain." You get the seats by the stove.', { s: 14, h: 4 }], [1, 'He keeps you in his office until the next station, with soup.', { f: 8, d: 1, s: -5 }]] }, { t: 'Show him the letter with the address', o: [[1, 'He reads it, and buys you all an apple.', { f: 6, s: 8 }]] }] },
  { t: 'The wrong platform', k: 'typ', x: 'There are two trains, and both are leaving. One of them goes to where you are going.', w: 'Railroads had only shared standard time zones since 1883, and connections could be confusing even for adults.', c: [{ t: 'Read the timetable, slowly', o: [[1, 'It is the other one. You run. You make it.', { h: -5, s: 8 }]] }, { t: 'Follow the biggest crowd', o: [[1, 'The crowd knew.', { s: 5 }], [1, 'The crowd was going to a funeral.', { d: 2, s: -8, f: -6 }]] }] },
  { t: 'A farm in the rain', k: 'typ', x: 'You are soaked. There is a barn, a lamp in a window and a very large dog.', w: 'Farm families often took in travelers for a night, usually in return for chores.', c: [{ t: 'Knock and offer to work', o: [[1, 'You stack wood until dark, and eat until you cannot move.', { f: 16, h: -4, s: 6 }]] }, { t: 'Sleep in the barn without asking', o: [[1, 'It is warm. The dog joins you.', { h: 5, s: 6 }], [1, 'It is warm, until the farmer finds you at five.', { h: 3, s: -10 }]] }] },
  { t: 'Shoes', k: 'typ', x: 'The soles have gone. All of them, in the same week.', w: 'A pair of ready-made shoes cost around two dollars, about a day\'s pay for many workers.', c: [{ t: 'Buy new ones', cost: 9, o: [[1, 'They squeak. They are wonderful.', { h: 4, s: 6 }]] }, { t: 'Stuff them with newspaper', o: [[1, 'You are walking on last Tuesday\'s baseball scores.', { h: -10, s: -2 }]] }] },
  { t: 'The first automobile', k: 'typ', x: 'It comes over the hill in its own cloud, honking. The driver waves. In a minute there is only dust again.', w: 'In 1909 there was roughly one car for every 300 Americans. For most people the train was the fast way to travel.', c: [{ t: 'Run after it, cheering', o: [[1, 'You do not catch it. That is not the point.', { s: 12, h: -3 }]] }, { t: 'Keep walking', o: [[1, 'An hour later you pass it. The driver is lying underneath.', { s: 10 }]] }] },
], [
  { t: 'Every other seat', k: 'typ', x: 'The bus has tape across half of the seats. The driver sits behind a shower curtain. "Masks on, windows down, no eating."', w: 'In spring 2020 bus lines cut many routes, blocked off seats and asked passengers to cover their faces.', c: [{ t: 'Sit at the front, by the open window', o: [[1, 'It is freezing. That is the idea.', { h: -5, s: 3 }]] }, { t: 'Sit at the back, where it is warm', o: [[1, 'It is warm because eleven people are breathing there.', { sick: ['COVID-19', 2] }], [1, 'It is warm, and you sleep for six hours.', { h: 6 }]] }] },
  { t: 'Where are your parents?', k: 'img', x: 'The woman behind the counter has asked twice, kindly. She has not reached for the phone yet, but she is looking at it.', w: 'This moment is invented. If you are ever stranded, a worker at a station or store is usually a good person to tell.', c: [{ t: 'Tell her the truth', o: [[1, 'She calls your family, then the next station, then the one after that. Somebody is waiting for you at every stop.', { s: 16, f: 10, d: 1 }]] }, { t: '"In the car"', o: [[1, 'There is no car. She watches you not get into it. She comes out with sandwiches.', { f: 10, s: -4 }]] }] },
  { t: 'Closed station', k: 'typ', x: 'The connection is cancelled. A printed sign says to check the website. The next bus is tomorrow. Maybe.', w: 'Many intercity routes were cancelled at short notice in 2020 because so few people were traveling.', c: [{ t: 'Wait on the bench', o: [[1, 'A guard brings blankets and pretends that he did not.', { d: 1, h: -7, s: 4 }]] }, { t: 'Pay for a motel', cost: 60, o: [[1, 'Two beds, one television, and pancakes from a machine.', { d: 1, h: 8, s: 6 }]] }] },
  { t: 'Four percent', k: 'typ', x: 'The phone has four percent left, and it holds the tickets, the map and everyone\'s number.', w: 'A paper copy of tickets and phone numbers is still the best backup there is.', c: [{ t: 'Write everything on your arms', o: [[1, 'You look like a very nervous exam. It works.', { s: 10 }]] }, { t: 'Ask a stranger for a charger', o: [[1, 'She slides it across the floor with her foot. Two meters exactly.', { g: 12, s: 6 }]] }] },
  { t: 'The empty road', k: 'typ', x: 'You can hear birds on the interstate. A family of deer is standing on the center line, reading the signs.', w: 'With so little traffic in April 2020, many people noticed wildlife in unusual places, and quieter streets.', c: [{ t: 'Stop and watch', o: [[1, 'Nobody will believe this. You decide not to take a photo.', { s: 14 }]] }, { t: 'Keep moving', o: [[1, 'The deer let you through.', { s: 5 }]] }] },
]];
