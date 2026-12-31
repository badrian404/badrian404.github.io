// Three Thousand Miles: eras, families, items and events.
// Effects: f food, h health (everyone), hurt one person, s spirit, g gear, m money or goods, d days,
// add/rem item ids, story id, join person. k = how true it is: doc, typ, img.
const PLACES = ['The eastern forest', 'The Mississippi', 'The Great Plains', 'The Rocky Mountains', 'The Pacific shore'];

const STORIES = {
  river: ['The river story', 'How to read moving water, and where a boat can cross.'],
  plants: ['The plant story', 'Which leaves cool a fever, and which ones kill.'],
  stars: ['The star story', 'The one star that never moves, and how to walk by it.'],
  snow: ['The snow story', 'Which slopes slide, and how to sleep warm inside a drift.'],
};

const ERAS = [
{
  id: 'bc', year: '1000 BC', name: 'On foot', by: 'Feet, dugout canoes and dogs', span: 'About six years',
  intro: 'No horses. No wheels. No maps. Everything you own is on someone\'s back, and everything you know is in someone\'s head.',
  gear: 'Hides and tools', money: 'Trade goods', unit: '', start: { f: 65, s: 70, g: 70, m: 6 }, cap: 12,
  days: [385, 375, 395, 430, 380], eat: 20, wear: 12,
  fact: 'We have no record of anyone making this whole walk. Goods did travel these distances, passed from group to group. The journey and the peoples in it are imagined; the tools, foods and dangers come from archaeology.',
  work: 'Six years of everyone\'s life', workN: 2190, risk: 'Very high, but nobody could count it',
  families: [
    { id: 'canoe', n: 'The canoe makers', w: 1, why: 'You follow a story about a sea where the sun goes down.', perk: 'Start with better tools.', fx: { g: 15 },
      p: [['Orra', 61, 'keeper of stories', 'f'], ['Teko', 34, 'canoe maker', 'm'], ['Sani', 31, 'net weaver', 'f'], ['Kell', 24, 'hunter', 'm'], ['Ide', 19, 'fire keeper', 'f'], ['Wim', 14, 'learning to carve', 'm'], ['Nalo', 8, 'gathers firewood', 'f'], ['Ruu', 5, 'asks questions', 'm']] },
    { id: 'hunters', n: 'The deer followers', w: 1, why: 'The herds have thinned. Somebody has to find out what lies farther on.', perk: 'Start with more food.', fx: { f: 20 },
      p: [['Hado', 58, 'keeper of stories', 'm'], ['Mirra', 33, 'lead tracker', 'f'], ['Osk', 35, 'spear maker', 'm'], ['Lenn', 22, 'runner', 'm'], ['Yara', 20, 'hide worker', 'f'], ['Pell', 15, 'dog trainer', 'f'], ['Tam', 9, 'carries water', 'm'], ['Bibi', 6, 'sings all day', 'f']] },
    { id: 'plants', n: 'The seed gatherers', w: 1, why: 'A trader showed you a shell from another ocean. You could not stop thinking about it.', perk: 'Start with more trade goods.', fx: { m: 4 },
      p: [['Weya', 63, 'keeper of stories', 'f'], ['Dunn', 36, 'trader', 'm'], ['Issa', 32, 'plant gatherer', 'f'], ['Marn', 26, 'fisher', 'f'], ['Coto', 21, 'hunter', 'm'], ['Zev', 13, 'basket maker', 'm'], ['Lio', 8, 'finds eggs', 'm'], ['Anu', 4, 'rides on shoulders', 'f']] },
  ],
  items: [
    ['atlatl', 'Spear-thrower', 2, 'Throws a light spear much harder than an arm can. Two extra tries when hunting.'],
    ['fire', 'Fire kit', 1, 'Drill, board and dry tinder.'],
    ['hides', 'Extra hides', 3, 'Warm in the mountains. Heavy everywhere else.'],
    ['nets', 'Fishing net', 2, 'Feeds you wherever there is water.'],
    ['grind', 'Grinding stone', 4, 'Turns seeds into meals, so food lasts longer. Your back will hate it.'],
    ['shells', 'Sea shells', 1, 'Common here. Rarer with every step away from the sea.'],
    ['med', 'Dried plants', 1, 'For fevers and wounds.'],
    ['adze', 'Stone adze', 2, 'For canoes and shelters. Your other tools last longer.'],
    ['gold', 'Shiny yellow stone', 2, 'Pretty. Too soft for a tool.'],
  ],
  legs: ['Two winters pass under tall trees and over old, worn mountains.', 'The streams join, and join again, until one river takes them all.', 'The trees stop. You have never seen so much sky.', 'The land stands up and turns white.', 'Dry country, then green hills, then a sound like wind that never ends.'],
  place: [
    { t: 'The heavy morning', k: 'typ', x: 'The path climbs. The packs are cutting into shoulders and the smallest child has stopped walking.', w: 'Before horses, people and dogs carried everything. Groups on the move had to choose between tools, food and tired children.', c: [
      { t: 'Carry the child and leave some food', o: [[1, 'You hang the extra food in a tree for whoever comes next. The child is asleep before you reach the next bend.', { f: -12, s: 10 }]] },
      { t: 'Share the load and walk slower', o: [[2, 'Everyone takes a little more. You arrive late, and together.', { h: -5, s: 6, d: 12 }], [1, 'Someone\'s knee gives out on the climb.', { hurt: 18, d: 20 }]] },
      { t: 'Put packs on the dogs', o: [[1, 'The dogs grumble, then trot off as if it was their idea.', { s: 6, g: -4 }]] }] },
    { t: 'The river that takes a week', k: 'typ', x: 'It is so wide that the far trees look like grass. To cross, you need a boat. To have a boat, you need a tree, fire and many days.', w: 'Dugout canoes were made by burning a log and scraping out the char. Some canoes found in North America are thousands of years older than this journey.', c: [
      { t: 'Hollow out a log and paddle across', mini: { k: 'steer', skin: 'canoe', win: ['You slip between the drifting logs and slide onto the far mud, laughing.', { s: 14, g: -6, d: 12 }], lose: ['A log rolls you half over. You save everyone, but not every pack.', { f: -14, g: -10, h: -8, d: 16 }] } },
      { t: 'Use the river story', need: 'story:river', o: [[1, 'The keeper\'s words were right: cross where the water looks smooth but bends. Nobody even gets wet feet.', { s: 16, d: 8 }]] },
      { t: 'Trade for a ride with river people', cost: 3, o: [[1, 'Their canoe is as long as six people lying down. They think your accents are very funny.', { s: 10, d: 4 }]] }] },
    { t: 'The brown hills are moving', k: 'typ', x: 'What you took for hills is a herd of bison. Another people is here too, and they signal: we need more hands, will you hunt with us?', w: 'People hunted bison on foot for thousands of years before horses arrived with Europeans. The biggest hunts needed many people working together.', c: [
      { t: 'Hunt beside them', mini: { k: 'throw', skin: 'bison', win: ['The hunt feeds both camps. There is so much meat that drying it takes days.', { f: 45, s: 14, g: 8, d: 10 }], lose: ['Most of your spears fall short. They share the meat with you anyway.', { f: 20, s: 4, hurt: 12, d: 10 }] } },
      { t: 'Help with the butchering and drying', o: [[1, 'You work until your arms shake, and learn how to pound meat and fat into food that lasts all winter.', { f: 30, h: -4, s: 8, d: 12 }]] },
      { t: 'Keep your distance', o: [[1, 'You watch from a rise until dark. It sounds like thunder that has lost its way.', { s: 4 }]] }] },
    { t: 'Snow in the pass', k: 'typ', x: 'The pass is white and silent. Clouds are coming over the peaks faster than you can walk.', w: 'People have lived in and crossed the Rockies for well over ten thousand years. They timed the crossings carefully, and knew the slopes by name.', c: [
      { t: 'Use the snow story', need: 'story:snow', o: [[1, 'You dig in on the safe side of the ridge, exactly as you were taught. In the night, the other slope falls down.', { s: 18, h: -2, d: 10 }]] },
      { t: 'Wrap up in the extra hides and go', need: 'hides', o: [[1, 'You look like a line of walking tents. It works.', { s: 8, h: -4, d: 8 }]] },
      { t: 'Push through before the storm', o: [[1, 'You make it over with frozen eyelashes and numb hands.', { h: -14, s: 4 }], [1, 'The storm wins the race. You crawl the last part holding on to one rope.', { h: -20, hurt: 20, g: -10, d: 14 }]] },
      { t: 'Turn back and wait for spring', o: [[1, 'You lose a season. Nobody loses a finger.', { f: -20, d: 90, s: -4 }]] }] },
    { t: 'The end of the land', k: 'img', x: 'The path simply stops. There is water to the edge of the sky, and people on the beach have already seen you.', w: 'This meeting is invented. Coastal peoples did trade shell beads far inland, so news of the ocean could travel a very long way.', c: [
      { t: 'Offer a shell from the other ocean', need: 'shells', o: [[1, 'An old woman turns it over and over. She has never seen its kind. She closes your hand around one of hers.', { s: 25, m: 5 }]] },
      { t: 'Offer them your story', o: [[1, 'It takes four nights to tell. By the end, children are acting out the bison hunt.', { s: 22 }]] },
      { t: 'Run straight into the water', o: [[1, 'It is freezing, and salty, and just like the story said.', { s: 20, h: 3 }]] }] },
  ],
  pool: [
    { t: 'Deer at the stream', k: 'typ', x: 'Fresh tracks, still filling with water. The deer are close, and upwind.', w: 'Spear-throwers were the main hunting weapon here at this time. Bows spread across most of the continent much later.', c: [
      { t: 'Creep close and throw', mini: { k: 'throw', skin: 'deer', win: ['Clean and quick. Meat, hide, sinew and bone: nothing is wasted.', { f: 28, g: 8, s: 6 }], lose: ['White tails everywhere, then nothing. You eat roots tonight.', { f: 4, s: -4 }] } },
      { t: 'Set the fishing net instead', need: 'nets', o: [[1, 'The net comes up silver and thrashing.', { f: 24, s: 4 }]] },
      { t: 'Gather nuts and roots', o: [[1, 'Slow, certain food. The children are better at it than you are.', { f: 14, d: 3 }]] }] },
    { t: 'Another fire in the dark', k: 'img', x: 'Smoke, and voices you do not understand. They have seen your fire too.', w: 'These people are invented. Archaeologists do find copper, stone and shell far from their sources, which means strangers kept finding ways to trust each other.', c: [
      { t: 'Walk over with a gift', cost: 1, o: [[3, 'They laugh at your words, and you laugh at theirs. By morning you have a new friend who wants to see the west.', { s: 12, join: 1 }], [1, 'They accept the gift, share their meal and are gone by dawn.', { f: 10, s: 6 }]] },
      { t: 'Sing something', o: [[1, 'Silence. Then someone over there answers with a song of their own.', { s: 14 }]] },
      { t: 'Put out your fire and wait', o: [[1, 'A cold night with your eyes open. In the morning, there is only ash.', { s: -8, h: -3 }]] }] },
    { t: 'The fever', k: 'typ', x: 'Someone wakes up hot and shaking. In a group this small, everyone hears it.', w: 'Peoples across the continent had deep plant knowledge. Willow bark, for example, holds a relative of aspirin.', c: [
      { t: 'Use the plant story', need: 'story:plants', o: [[1, 'Bitter bark, boiled long. The fever breaks before the second dawn.', { h: 5, s: 8, d: 3 }]] },
      { t: 'Use the dried plants', need: 'med', o: [[1, 'It smells terrible, and that turns out to be half the cure.', { h: 3, s: 4, d: 4, rem: 'med' }]] },
      { t: 'Stop and wait it out', o: [[2, 'Many long days. Then, one morning, a request for food.', { hurt: 14, f: -10, d: 14 }], [1, 'It gets much worse before it gets better.', { hurt: 38, f: -12, d: 20 }]] }] },
    { t: 'Rain on the tinder', k: 'typ', x: 'Three days of rain. Everything is wet, and everyone is looking at you and the fire drill.', w: 'Fire was made by friction, spinning a dry stick against wood. Damp wood made it much harder, so people guarded embers and dry tinder.', c: [
      { t: 'Make fire', mini: { k: 'fix', skin: 'fire', win: ['A thread of smoke, a breath, a flame. You are briefly the most popular person alive.', { s: 14, h: 4 }], lose: ['Only smoke and sore hands. You all sleep in one wet pile.', { h: -10, s: -6 }] } },
      { t: 'Open the fire kit', need: 'fire', o: [[1, 'The tinder stayed dry in its pouch. So did everyone\'s mood.', { s: 8, h: 2 }]] },
      { t: 'Walk all night to keep warm', o: [[1, 'Nobody freezes. Nobody enjoys it.', { h: -8, d: -1 }]] }] },
    { t: 'The red metal', k: 'doc', x: 'A trader unwraps a bead made of red metal that bends without breaking. She says it comes from a cold lake far to the north.', w: 'Copper from the Great Lakes has been found in very old sites near the Georgia coast, close to a thousand miles from its source.', c: [
      { t: 'Trade for the copper bead', cost: 3, o: [[1, 'It is warm from her hand. Everyone wants to hold it.', { s: 10, add: 'copper' }]] },
      { t: 'Offer the shiny yellow stone', need: 'gold', o: [[1, 'She bites it, shrugs and gives it back. "Too soft. What would I do with it?"', { s: 4 }]] },
      { t: 'Trade stories instead', o: [[1, 'She tells you which valley has water in late summer. That is worth more than metal.', { h: 6, s: 6 }]] }] },
    { t: 'Puppies', k: 'typ', x: 'You wake up to find you have four more dogs than you had last night.', w: 'Dogs came to the Americas with people, more than ten thousand years ago. They hauled loads, kept watch and kept people warm.', c: [
      { t: 'Keep them all', o: [[1, 'The children stop complaining about anything at all.', { s: 16, f: -10 }]] },
      { t: 'Give two away as gifts', o: [[1, 'There may be no better gift. The next village would do anything for you.', { s: 10, m: 4 }]] }] },
    { t: 'No path, no landmarks', k: 'typ', at: [2, 3], x: 'Grass to every edge. Clouds hide the sun, and you have an uneasy feeling that you have passed this rock before.', w: 'The North Star seems to stay still because it sits almost above the pole. In 1000 BC another star was closer, but the northern sky still turned around a quiet point.', c: [
      { t: 'Use the star story', need: 'story:stars', o: [[1, 'At night the clouds open. You find the still place in the sky and point. Everyone breathes out.', { s: 14, d: -5 }]] },
      { t: 'Follow the bison trails to water', o: [[2, 'Bison know. The trail ends at a muddy, beautiful pond.', { h: 2, d: 6, s: 4 }], [1, 'The bison were lost too.', { h: -10, d: 14, f: -8 }]] },
      { t: 'Stay put until the sky clears', o: [[1, 'Four grey days. Somebody invents a game with pebbles.', { f: -10, d: 4, s: 4 }]] }] },
    { t: 'A new kind of seed', k: 'typ', at: [3, 4], x: 'In dry country you meet people who put hard yellow seeds into the ground and then wait for them.', w: 'Corn was first grown in Mexico and had reached the Southwest long before 1000 BC. It took many more centuries to become a main food in the East.', c: [
      { t: 'Trade for a handful', cost: 2, o: [[1, 'They show you how to grind it. It tastes like sunshine and work.', { f: 22, s: 6, add: 'corn' }]] },
      { t: 'Help them carry water', o: [[1, 'It is hard work, and they feed you well for it.', { f: 16, h: -3, s: 8, d: 5 }]] }] },
  ],
  fam: {
    canoe: { t: 'The perfect tree', k: 'img', x: 'Your canoe maker has been staring at one tree since dawn. Nobody dares to say anything.', w: 'This moment is invented. Skilled canoe makers did choose trees with great care, since weeks of work depended on it.', c: [{ t: 'Give them the time', o: [[1, 'Twelve days later there is a canoe so good that a stranger trades you a mountain of dried fish for it.', { f: 30, s: 10, d: 12 }]] }, { t: 'Keep walking', o: [[1, 'They look back at that tree eleven times.', { s: -6, d: -3 }]] }] },
    hunters: { t: 'The tracker and the bear', k: 'img', x: 'Two hunters are after the same berries. One of them is a bear.', w: 'This moment is invented. Black bears lived across most of the continent, and backing away slowly is still the usual advice.', c: [{ t: 'Back away slowly', o: [[1, 'The bear gives you a long look, and then the bush its full attention.', { s: 8 }]] }, { t: 'Shout and wave your arms', o: [[2, 'It works. You get the berries and a story that grows every year.', { f: 14, s: 12 }], [1, 'It works, slowly. Somebody falls out of a tree.', { f: 8, hurt: 16 }]] }] },
    plants: { t: 'A garden nobody planted', k: 'typ', x: 'Your gatherer kneels in a clearing full of sunflowers and goosefoot. Someone has been looking after this place.', w: 'By this time, people in the East were already growing sunflower, squash and goosefoot in small gardens.', c: [{ t: 'Take a little and leave a gift', cost: 1, o: [[1, 'That evening its owner finds you, holding the gift and a full basket.', { f: 24, s: 12 }]] }, { t: 'Take what you need and go', o: [[1, 'Your bellies are full. But news walks faster than you do.', { f: 26, s: -8, m: -1 }]] }] },
  },
},
{
  id: 'w', year: '1849', name: 'By wagon', by: 'Ox-drawn wagon', span: 'About six months',
  intro: 'There is gold in California, and half the country seems to be on the road. Your guidebook is confident. Parts of it are wrong.',
  gear: 'Oxen and wagon', money: 'Money', unit: '$', start: { f: 70, s: 70, g: 75, m: 120 }, cap: 14,
  days: [30, 24, 45, 46, 27], eat: 22, wear: 15,
  fact: 'Disease killed far more travelers than attacks did. Estimates of deaths on the overland trails run from about 4 to 10 in every 100.',
  work: 'About $600 for the outfit', workN: 600, risk: 'About 1 in 20, by many estimates',
  families: [
    { id: 'hale', n: 'The Hales, Ohio farmers', w: 5, why: 'The farm is sold. There is no going back.', perk: 'Start with stronger oxen.', fx: { g: 15 },
      p: [['Josiah', 38, 'farmer', 'm'], ['Ruth', 34, 'keeps the trail diary', 'f'], ['Eli', 15, 'drives the oxen', 'm'], ['Clara', 11, 'counts the graves', 'f'], ['Sam', 6, 'collects rocks', 'm']] },
    { id: 'carter', n: 'The Carters, free and Black, from Cincinnati', w: 2, why: 'People say California may join as a free state. Isaac wants to see it for himself.', perk: 'Isaac is a barber and Lydia is a cook. You can earn anywhere.', fx: { m: 45 },
      p: [['Isaac', 36, 'barber', 'm'], ['Lydia', 33, 'cook', 'f'], ['Ben', 14, 'reads everything', 'm'], ['Hattie', 9, 'sings alto', 'f']] },
    { id: 'dolan', n: 'The Dolans, just off the boat from Ireland', w: 3, why: 'You left hunger behind. How bad can a mountain be?', perk: 'Little money, plenty of heart.', fx: { m: -45, s: 20 },
      p: [['Michael', 29, 'hired drover', 'm'], ['Bridget', 27, 'washes and mends', 'f'], ['Nora', 19, 'Michael\'s sister', 'f'], ['Tim', 5, 'asks if we are there', 'm']] },
  ],
  items: [
    ['flour', 'Extra flour and bacon', 4, 'Dull, heavy and exactly what you need.'],
    ['axle', 'Spare axle', 4, 'Or you can carve one, slowly, if you find a tree.'],
    ['rifle', 'Rifle', 2, 'For hunting. More people are hurt by accident than by enemies.'],
    ['guide', 'Printed guidebook', 1, 'Mostly right. Saves days.'],
    ['keg', 'Water keg', 3, 'For the desert at the end.'],
    ['coffee', 'Coffee', 1, 'Everyone boils water for it.'],
    ['med', 'Medicine chest', 1, 'Mostly bandages and hope. Helps a little.'],
    ['melodeon', 'Mother\'s melodeon', 6, 'A little parlor organ. She made you promise.'],
    ['tools', 'Carpenter\'s tools', 2, 'Worth plenty where a town is being built overnight.'],
  ],
  legs: ['Toll roads, taverns and mud. Everyone you meet is going to be rich.', 'St. Louis is crowded, sick and selling everything at double the price.', 'Wagons to the horizon in both directions. Dust in the bread.', 'The oxen lean into every step. The guidebook calls this a gentle slope.', 'Forty miles without water. Then the Sierra. Then California.'],
  place: [
    { t: 'Road or river?', k: 'doc', x: 'You can roll west on the toll road, or load the wagon on a steamboat and be on the Mississippi in days.', w: 'Steamboats were quick, but cholera traveled on them in 1849. The disease reached St. Louis and killed thousands of people there that year.', c: [
      { t: 'Take the steamboat', cost: 30, o: [[2, 'Hot bread and a smooth ride. You hope the coughing next door is nothing.', { d: -16, s: 8 }], [1, 'By the second night, there is sickness on the lower deck.', { d: -14, hurt: 34, s: -6 }]] },
      { t: 'Pay the road tolls', cost: 10, o: [[1, 'Stone bridges and mile markers. It will be the best road you see this year.', { s: 4, g: -3 }]] },
      { t: 'Use the free back roads', o: [[1, 'Free, and worth every penny.', { g: -10, d: 6 }]] }] },
    { t: 'Crossing the Mississippi', k: 'typ', x: 'A line of wagons waits for the ferry. A man with a flatboat and a big smile says he can take you right now.', w: 'Ferries made fortunes in the rush. Drowning was one of the leading causes of death on the way west.', c: [
      { t: 'Wait for the steam ferry', cost: 12, o: [[1, 'Four days in line. You learn everyone\'s life story, and two of them are true.', { d: 4, s: 4, f: -5 }]] },
      { t: 'Take the flatboat and help steer', mini: { k: 'steer', skin: 'raft', win: ['You pole off three snags and roll up the far bank with dry flour.', { s: 12 }], lose: ['A snag tips the deck. A barrel, a trunk and your good mood float to New Orleans.', { f: -18, g: -10, s: -6, h: -5 }] } },
      { t: 'Earn your passage with work', o: [[1, 'Two days of loading other people\'s wagons buys a place on the ferry.', { d: 2, h: -4, m: 6 }]] }] },
    { t: 'Clear water, muddy water', k: 'doc', x: 'There are two places to fill the barrel: a clear pool beside last night\'s big camp, or the river, thick with mud.', w: 'Cholera spread through water fouled by people, which could look perfectly clear. In 1849 almost nobody knew this. Boiling water for coffee saved lives by accident.', c: [
      { t: 'Fill up at the clear pool', o: [[1, 'It looks and tastes perfect. By noon the next day, someone cannot stand up.', { hurt: 60, s: -12, d: 5 }], [1, 'It is sweet and cool. You are lucky, and you will never know it.', { h: 3 }]] },
      { t: 'Let the mud settle and drink from the river', o: [[1, 'Like drinking a brick. Everyone is still healthy a week later.', { s: -4 }]] },
      { t: 'Boil it all for coffee', need: 'coffee', o: [[1, 'You just like coffee. You have no idea how clever you are being.', { h: 4, s: 8 }]] }] },
    { t: 'What stays behind', k: 'doc', x: 'The oxen are failing, and the trail is lined with stoves, trunks and one very good clock. Now it is your turn.', w: 'The trail was littered with things people had sworn they could never leave. Fort Laramie\'s soldiers saw tons of food and furniture dumped.', c: [
      { t: 'Leave the melodeon', need: 'melodeon', o: [[1, 'Someone plays it one last time. You can hear it, a little out of tune, for longer than seems possible.', { g: 22, s: -6, rem: 'melodeon' }]] },
      { t: 'Leave half of the food', o: [[1, 'The oxen step out like calves. You try not to do the arithmetic.', { g: 16, f: -26 }]] },
      { t: 'Everyone walks', o: [[1, 'You were mostly walking already. Now it is official.', { g: 8, h: -9 }]] },
      { t: 'Drive on with everything', o: [[1, 'An ox lies down in the road and will not get up again.', { g: -28, s: -10 }], [1, 'Somehow, they hold.', { g: -12 }]] }] },
    { t: 'Gold, and the price of eggs', k: 'doc', x: 'Sacramento is canvas, mud and shouting. Everyone is digging for gold. An egg can cost more than a day\'s pay back home.', w: 'Prices in gold country were extreme, and many who sold food, tools and laundry did better than most miners.', c: [
      { t: 'Go and dig for gold', o: [[3, 'Freezing water, a sore back and two dollars of dust a day.', { m: 15, h: -8, s: 2 }], [1, 'A glint the size of a bean. You all scream at once.', { m: 140, s: 25 }]] },
      { t: 'Build and mend for the town', need: 'tools', o: [[1, 'By Friday you have more orders than daylight. You have found the real gold.', { m: 110, s: 16 }]] },
      { t: 'Cook, wash and cut hair', o: [[1, 'The miners pay in gold dust and say thank you. You start to feel at home.', { m: 70, s: 14 }]] }] },
  ],
  pool: [
    { t: 'Crack', k: 'typ', x: 'The front axle snaps on a rock. The wagon kneels down like a tired camel.', w: 'There were no repair shops. People carved new axles, traded for parts, or cut the wagon in half and drove on with a cart.', c: [
      { t: 'Fit the spare axle', need: 'axle', o: [[1, 'Two hours. You accept congratulations all evening.', { s: 10, rem: 'axle' }]] },
      { t: 'Carve a new one', mini: { k: 'fix', skin: 'axle', win: ['It is not pretty, but it is round enough.', { d: 1, s: 8 }], lose: ['It takes three tries and most of the week.', { d: 5, g: -10, s: -5 }] } },
      { t: 'Cut the wagon down to a cart', o: [[1, 'Half the wagon and half the problems.', { g: 4, f: -12, d: 2 }]] }] },
    { t: 'The bone post office', k: 'doc', x: 'A bleached buffalo skull by the trail has writing on it. So does the next one.', w: 'Travelers left notes on skulls, boards and rocks for friends behind them. A real letter home to the East could take months.', c: [
      { t: 'Read them all', o: [[1, '"Water bad, go 2 miles on." You go two miles on.', { h: 6, s: 6 }]] },
      { t: 'Leave a warning of your own', o: [[1, 'You write about the broken bridge. You will never know who it helps.', { s: 10 }]] }] },
    { t: 'A deal at the crossing', k: 'typ', x: 'Native men at a fast creek know exactly where wagons can cross. They ask for a fair payment to guide you.', w: 'Along the trails, trade and help between Native peoples and emigrants were far more common than fighting. The rush also ruined their grass, water and game, and brought disease.', c: [
      { t: 'Pay for a guide', cost: 8, o: [[1, 'They take you across in twenty minutes. Upstream, another wagon is upside down.', { s: 8, g: 4 }]] },
      { t: 'Trade coffee for the crossing', need: 'coffee', o: [[1, 'Everyone sits down for a cup first. It is the best stop in weeks.', { s: 14, rem: 'coffee' }]] },
      { t: 'Try it by yourselves', o: [[1, 'You find the deep part.', { f: -14, g: -8, h: -5 }], [1, 'You get across with wet boots and hurt pride.', { g: -4 }]] }] },
    { t: 'Fast food', k: 'typ', at: [2, 3], x: 'A band of pronghorn is watching you from the ridge. They look curious. They also look extremely quick.', w: 'Pronghorn are the fastest land animals in North America. Emigrants wrote many diary pages about missing them.', c: [
      { t: 'Try a shot with the rifle', need: 'rifle', mini: { k: 'throw', skin: 'prong', win: ['Fresh meat after weeks of bacon. Nobody speaks for ten minutes.', { f: 26, s: 10 }], lose: ['You hit the ridge, the sky and your own reputation.', { s: -2 }] } },
      { t: 'Wave a cloth to make them curious', o: [[1, 'It really works. They come so close that nobody has the heart to do anything.', { s: 12 }]] },
      { t: 'Eat bacon again', o: [[1, 'It is a lot like yesterday.', { s: -3 }]] }] },
    { t: 'Under the wheel', k: 'typ', x: 'The youngest one jumps from the moving wagon, as every child here does. This time the landing is wrong.', w: 'Falls under wagon wheels were a common cause of injury and death for children on the trail.', c: [
      { t: 'Stop and set the leg', o: [[2, 'Two boards, one bedsheet and a great deal of shouting. It heals.', { hurt: 16, d: 3 }], [1, 'It is worse than it looked.', { hurt: 34, d: 5, s: -8 }]] },
      { t: 'Look for a doctor in the wagon train', cost: 15, o: [[1, 'He turns out to be a dentist, but a very good one.', { hurt: 6, s: 4 }]] }] },
    { t: 'The free furniture store', k: 'doc', at: [2, 3], x: 'Somebody has left a rocking chair, forty pounds of beans and a sheet-iron stove beside the road.', w: 'So much was thrown away that some families fed and furnished themselves from the roadside.', c: [
      { t: 'Take the beans', o: [[1, 'Beans! You never thought you would write that with an exclamation mark.', { f: 24, g: -3 }]] },
      { t: 'Sit in the rocking chair', o: [[1, 'Each of you gets five minutes. It is the finest hour in a month.', { s: 14, h: 3 }]] }] },
  ],
  fam: {
    hale: { t: 'Ruth\'s diary', k: 'typ', x: 'Ruth has written every day. Tonight she asks whether you want her to read it out loud.', w: 'Hundreds of trail diaries survive, many by women. They are one of the main reasons we know this history.', c: [{ t: 'Read us the funny parts', o: [[1, 'It turns out she has been writing about Josiah\'s singing.', { s: 16 }]] }, { t: 'Read us the true parts', o: [[1, 'She counts eleven graves this week. Then she takes everybody\'s hand.', { s: 6, h: 6 }]] }] },
    carter: { t: 'The Missouri line', k: 'doc', at: [1], x: 'Missouri is a slave state, and since 1847 its law has said free Black people may not move in. You have your freedom papers. The question is who will be reading them.', w: 'Missouri\'s 1847 law did bar free Black people from settling, and banned teaching Black people to read. Even with papers, a free person could be jailed or kidnapped.', c: [
      { t: 'Go around, through free Iowa', o: [[1, 'Twelve extra days of prairie. You sleep well on every one of them.', { d: 12, f: -14, s: 8 }]] },
      { t: 'Cross with your papers ready', o: [[2, 'A deputy reads every line twice and hands them back without a word. Nobody breathes until the last fence.', { s: -10 }], [1, 'You are held for two days until a white merchant you have paid will vouch for you.', { m: -40, s: -16, d: 2 }]] },
      { t: 'Ask the church in St. Louis for help', o: [[1, 'A congregation passes you from house to house to the frontier. They pack you a lunch, too.', { s: 16, f: 10, d: 3 }]] }] },
    dolan: { t: 'The sign in the window', k: 'typ', x: 'You need work for a week. The sign in the window says that the Irish need not ask.', w: 'More than a million Irish people came to America around the famine years. Many met open prejudice, along with a strong network of other Irish newcomers.', c: [{ t: 'Ask around the Irish boarding house', o: [[1, 'A cousin of a friend of a priest needs three strong backs by Monday.', { m: 40, d: 6, s: 10 }]] }, { t: 'Go in and ask anyway', o: [[1, 'He says no. His wife, who has seen you handle an ox, says yes.', { m: 30, d: 5, s: 6 }], [1, 'He says no, and at some length.', { s: -10 }]] }] },
  },
},
{
  id: 'c', year: '1909', name: 'By motorcar', by: 'An open touring car', span: 'About two months',
  intro: 'Your car is brand new. The roads for it have not been invented yet. Bring a tire iron and a sense of humor.',
  gear: 'Car and tires', money: 'Money', unit: '$', start: { f: 80, s: 75, g: 70, m: 220 }, cap: 12,
  days: [14, 12, 12, 12, 9], eat: 18, wear: 20,
  fact: 'In the summer of 1909, 22-year-old Alice Ramsey drove 3,800 miles from New York to San Francisco in 59 days. She changed 11 tires, and less than 200 miles of her route were paved.',
  work: 'Perhaps $800, plus the car', workN: 400, risk: 'Low to moderate. Breakdowns are certain',
  families: [
    { id: 'whit', n: 'The Whitlocks, who own a bank', w: 4, why: 'Mr. Whitlock made a bet at his club.', perk: 'Plenty of money and no mechanical skill.', fx: { m: 150, g: -10 },
      p: [['Edgar', 44, 'banker, in goggles', 'm'], ['Florence', 39, 'actually reads the map', 'f'], ['Teddy', 12, 'honks the horn', 'm']] },
    { id: 'sis', n: 'The Marlow sisters, a nurse and a mechanic', w: 3, why: 'Everyone said that two women could not do it. That settled it.', perk: 'June can fix nearly anything.', fx: { g: 20 },
      p: [['June', 26, 'mechanic and driver', 'f'], ['Harriet', 29, 'nurse', 'f']] },
    { id: 'lind', n: 'The Lindqvists, a blacksmith\'s family from Sweden', w: 3, why: 'Anders\' brother has a shop in California, and Anders built half of this car himself.', perk: 'Home-made food and strong hands.', fx: { f: 20, g: 8, m: -70 },
      p: [['Anders', 35, 'blacksmith', 'm'], ['Ingrid', 33, 'bakes in a bucket', 'f'], ['Karl', 10, 'speaks the best English', 'm'], ['Astrid', 7, 'waves at cows', 'f']] },
  ],
  items: [
    ['tires', 'Two spare tires', 4, 'You will need them. And then you will need more.'],
    ['chains', 'Tire chains', 3, 'For mud that swallows wheels.'],
    ['rope', 'Block and tackle', 3, 'Pulls you out of most mistakes.'],
    ['fuel', 'Can of gasoline', 3, 'Sold at general stores, sometimes.'],
    ['blue', 'Route guidebook', 1, 'Turn left at the yellow house. Saves days.'],
    ['coats', 'Rain coats', 1, 'The car has no windows. Or sides. Keeps everyone healthier.'],
    ['kit', 'Tool roll', 2, 'Wrenches, patches, wire and hope.'],
    ['camera', 'Box camera', 1, 'Nobody will believe you otherwise.'],
    ['hats', 'Trunk of hats', 4, 'One must look respectable. Good for spirits.'],
  ],
  legs: ['Horses bolt. Chickens scatter. Children run after you, cheering.', 'Graveled roads, then dirt roads, then the idea of a road.', 'It has rained for a week, and the ground has opinions.', 'You follow the telegraph poles, because poles go to towns.', 'One last wall of mountains, and brakes that smell like toast.'],
  place: [
    { t: 'Horses do not like you', k: 'typ', x: 'A farmer\'s team rears at the noise of your engine. He is standing in the road with his arms crossed, and a rake.', w: 'Early motorists were often unpopular. Cars frightened horses and killed chickens, and some places passed strict rules against them.', c: [
      { t: 'Stop the engine and help calm them', o: [[1, 'He ends up asking about the carburetor. You leave with eggs.', { f: 12, s: 8 }]] },
      { t: 'Offer him a ride', o: [[1, 'He holds on to his hat for a whole mile, silent. Then he says: "Again."', { s: 14 }]] },
      { t: 'Squeeze past', o: [[1, 'The rake finds your tire.', { g: -14, s: -5 }]] }] },
    { t: 'A bridge, with a price', k: 'typ', x: 'A long wooden-decked bridge crosses the Mississippi. The toll keeper has no price for an automobile. He is enjoying making one up.', w: 'Alice Ramsey crossed the Mississippi on a bridge at Fulton, Illinois. What took a week in a dugout now took minutes.', c: [
      { t: 'Pay it', cost: 6, o: [[1, 'The planks rattle like a piano falling downstairs. Then you are in Iowa.', { s: 8 }]] },
      { t: 'Claim to be a two-horse wagon', o: [[1, 'He looks for the horses. You say they are inside. He laughs so hard that he waves you on.', { s: 14 }], [1, 'He is not a laughing man. The price goes up.', { m: -12, s: -2 }]] },
      { t: 'Take the ferry instead', cost: 3, o: [[1, 'The ferry is full of cows. The cows are full of questions.', { s: 6, d: 1 }]] }] },
    { t: 'Gumbo', k: 'doc', x: 'The road has turned to black glue. The car sinks to its axles with a noise like a kiss.', w: 'Iowa and Nebraska mud was infamous. On bad days, Ramsey\'s car made only about four miles. Farmers earned good money pulling cars out with horses.', c: [
      { t: 'Drive for the high ground', mini: { k: 'steer', skin: 'mud', win: ['You slide, swear and steer your way onto gravel. Everyone is the same color now.', { s: 12, g: -6 }], lose: ['You find the deepest hole in the county.', { g: -16, d: 2, s: -5 }] } },
      { t: 'Put on the chains', need: 'chains', o: [[1, 'The chains bite, and the car climbs out like a cat out of a bath.', { s: 10, g: -2 }]] },
      { t: 'Pay a farmer with horses', cost: 10, o: [[1, 'Two horses, ten minutes, no effort. "They never get a flat," he says.', { s: 2 }]] },
      { t: 'Sleep in the car until it dries', o: [[1, 'It dries. You do not.', { d: 2, h: -8, s: -4 }]] }] },
    { t: 'No bridge but one', k: 'doc', x: 'The wagon bridge has washed away. The only other way over the canyon is the railroad bridge.', w: 'Early motorists really did bump across railroad bridges on the wooden ties, sometimes with someone listening for trains. Never try it: today it is illegal and deadly.', c: [
      { t: 'Get the stationmaster\'s permission first', o: [[1, 'He checks his timetable, twice. Forty minutes of teeth-shaking later, you are across.', { s: 10, g: -10, d: 1 }]] },
      { t: 'Ford the river lower down', o: [[2, 'Water comes in through one door and out of the other. Mostly.', { g: -14, h: -4 }], [1, 'The engine drinks the river. You dry it, part by part, on the bank.', { g: -26, d: 3, s: -6 }]] },
      { t: 'Winch it over with block and tackle', need: 'rope', o: [[1, 'It is slow and muddy, and rather beautiful engineering.', { s: 12, g: -3, d: 1 }]] }] },
    { t: 'Down the Sierra', k: 'typ', x: 'The last road drops for miles, with no rail and a very good view of where you would land. The brakes begin to smoke.', w: 'Early brakes overheated easily. Drivers used low gear, stopped to cool the drums, or dragged a log behind the car.', c: [
      { t: 'Tie on a log to slow the car', o: [[1, 'You arrive in California towing a tree. The newspapers love it.', { s: 18, g: -4 }]] },
      { t: 'Low gear and many stops', o: [[1, 'Every stop has a better view than the last.', { s: 12, d: 1 }]] },
      { t: 'Let it roll', o: [[1, 'It is the fastest you have ever gone. Everyone\'s hat is now in Nevada.', { s: 8, g: -18 }], [1, 'You find a haystack. It was a very good haystack.', { g: -26, hurt: 24 }]] }] },
  ],
  pool: [
    { t: 'Bang', k: 'doc', x: 'Another tire. You have stopped counting, except that you have not: it is number six.', w: 'Tires were thin and roads were sharp. Changing one meant prying it off the rim, patching the tube and pumping it up by hand.', c: [
      { t: 'Patch it and pump it up', mini: { k: 'fix', skin: 'tire', win: ['Eighteen minutes. A new record.', { s: 8, g: 6 }], lose: ['It holds for a whole mile. Then you do it again.', { g: -10, h: -4, s: -4 }] } },
      { t: 'Put on a spare', need: 'tires', o: [[1, 'Bless whoever packed these.', { g: 10, s: 6, rem: 'tires' }]] },
      { t: 'Buy one by telegraph', cost: 35, o: [[1, 'It arrives by train, faster than you do.', { g: 18, d: 1 }]] }] },
    { t: 'Turn at the yellow house', k: 'doc', x: 'The guidebook says to turn left at the yellow house. There is a green house. It has wet paint.', w: 'Guidebooks of the time used landmarks. A story from Ramsey\'s trip tells of a horse lover who repainted his yellow house to send motorists the wrong way.', c: [
      { t: 'Turn left anyway', o: [[1, 'Correct! The painter shakes his fist at you.', { s: 14 }]] },
      { t: 'Follow the telephone poles', o: [[1, 'The side with more wires leads to the bigger town.', { s: 6 }]] },
      { t: 'Ask the painter', o: [[1, 'He gives you directions. They end at a pond.', { d: 1, s: -4, g: -5 }]] }] },
    { t: 'The whole town turns out', k: 'typ', x: 'You are the first automobile some of these people have ever seen. The band is out. The mayor has a speech.', w: 'Crowds and reporters met cross-country drivers in many towns.', c: [
      { t: 'Give rides to the children', o: [[1, 'Forty-one children, eleven trips. You are paid in pie.', { f: 20, s: 16 }]] },
      { t: 'Take a photograph', need: 'camera', o: [[1, 'Nobody is allowed to smile. The baby does. It is the best picture of the trip.', { s: 18 }]] },
      { t: 'Drive on, waving', o: [[1, 'You wave for three streets. It is all of the streets.', { s: 6 }]] }] },
    { t: 'The best room in town', k: 'typ', x: 'The hotel is warm and cheap. Around midnight you learn that the bed is already occupied, by a great many very small guests.', w: 'Ramsey\'s party met bedbugs too. Small-town hotels varied wildly, and there was no way to read a review.', c: [
      { t: 'Sleep in the car', o: [[1, 'It is cold, and entirely yours.', { h: -4, s: 4 }]] },
      { t: 'Stay and scratch', o: [[1, 'You will be remembering this hotel for a week.', { h: -8, s: -6 }]] }] },
    { t: 'Ten gallons, general store', k: 'typ', x: 'Gasoline here comes in a bucket, next to the pickles. The shopkeeper filters it through a piece of leather.', w: 'There were almost no filling stations yet. Fuel was sold in cans at hardware stores, pharmacies and general stores.', c: [
      { t: 'Fill up', cost: 4, o: [[1, 'The engine coughs, tastes the pickles and agrees to continue.', { g: 10 }]] },
      { t: 'Use your own can', need: 'fuel', o: [[1, 'It is clean and paid for. How grown-up.', { g: 12, rem: 'fuel' }]] },
      { t: 'Hope that you have enough', o: [[1, 'You have enough for eleven miles. The next town is at fourteen.', { h: -6, d: 1, s: -5 }], [1, 'You roll into the next town on fumes and dignity.', { s: 5 }]] }] },
    { t: 'A telegram home', k: 'typ', x: 'Ten words, paid by the word. What do you say?', w: 'A telegram crossed the country in hours, not the months a letter took in 1849. A coast-to-coast phone call was not possible until 1915.', c: [
      { t: '"All well. Mud. Send tires and money. Love. More mud."', cost: 1, o: [[1, 'By evening there is an answer, a little cash, and three words of advice.', { m: 40, s: 8 }]] },
      { t: '"Having wonderful time. Car mostly attached. Do not worry. Love."', cost: 1, o: [[1, 'They worry.', { s: 12 }]] }] },
  ],
  fam: {
    whit: { t: 'A matter of money', k: 'img', x: 'Mr. Whitlock offers a local mechanic twice the price to fix the car first. There is a farmer waiting with a broken plow, and it is planting time.', w: 'This moment is invented. In 1909 a car cost more than many families earned in a year, so most people saw it as a rich person\'s toy.', c: [{ t: 'Wait your turn', o: [[1, 'The farmer notices. His wife sends over a pie the size of a wheel.', { d: 1, f: 14, s: 10, g: 12 }]] }, { t: 'Pay to go first', cost: 30, o: [[1, 'It is fixed in an hour. No one waves when you leave.', { g: 18, s: -8 }]] }] },
    sis: { t: '"Where is the driver?"', k: 'typ', x: 'June is standing there with a wrench, covered in oil. The garage man looks over her shoulder and asks when the driver will be back.', w: 'Women drivers and mechanics were treated as a novelty or a joke. Most American women could not vote until 1920.', c: [{ t: 'Fix the car in front of him', o: [[1, 'It takes nine minutes. He asks if she is looking for a job.', { g: 16, s: 16 }]] }, { t: 'Say "In my pocket" and pay for the parts', cost: 8, o: [[1, 'He is still thinking about it when you are two counties away.', { g: 12, s: 10 }]] }] },
    lind: { t: 'A voice from home', k: 'typ', at: [1, 2], x: 'A church bell, a red barn, and someone shouting in Swedish. For one second, Ingrid thinks that she is dreaming.', w: 'Over a million Swedes moved to the United States between about 1850 and 1930, and whole Midwestern towns kept the language for decades.', c: [{ t: 'Stay for supper', o: [[1, 'Supper lasts until two in the morning. You leave with cheese and eleven new cousins.', { f: 24, s: 18, d: 1 }]] }, { t: 'Shoe two horses in exchange for parts', o: [[1, 'Anders is happier at that forge than he has been for a month.', { g: 20, s: 8 }]] }] },
  },
},
{
  id: 'p', year: '2020', name: 'By highway', by: 'A family car', span: 'About five days',
  intro: 'It is April. The roads are perfect, gas is cheap and your phone knows everything. Everyone has been told to stay home.',
  gear: 'Phone and car', money: 'Money', unit: '$', start: { f: 75, s: 55, g: 80, m: 380 }, cap: 9,
  days: [1, 1, 1, 1, 1], eat: 16, wear: 16,
  fact: 'In late April 2020, the average price of gas fell to $1.77 a gallon, and Americans drove less that month than in any month on record since 2000.',
  work: 'About $550: fuel, food and motels', workN: 3, risk: 'About 1 in 25,000 by car, plus a new virus',
  families: [
    { id: 'nurse', n: 'Maya Torres, a nurse called to help', w: 3, why: 'A hospital in California needs hands. Maya said yes before she hung up.', perk: 'Medical training and good masks.', fx: { h: 5, s: 5 },
      p: [['Maya', 41, 'intensive-care nurse', 'f'], ['Rafael', 68, 'her father', 'm'], ['Lucia', 13, 'in charge of music', 'f']] },
    { id: 'grand', n: 'Walt and Denise Jackson, new grandparents', w: 4, why: 'Their first grandchild was born last week, on the other coast.', perk: 'More savings. More at risk.', fx: { m: 180, h: -12 },
      p: [['Walt', 71, 'retired bus driver', 'm'], ['Denise', 69, 'retired teacher', 'f']] },
    { id: 'stud', n: 'Kenji and Priya, sent home from college', w: 3, why: 'The dorm closed with five days\' notice. Flights scare them more than an old car does.', perk: 'Young and broke, with an elderly car.', fx: { m: -170, g: -15, h: 6, s: 10 },
      p: [['Kenji', 20, 'studies geology', 'm'], ['Priya', 21, 'was serving coffee until March', 'f']] },
  ],
  items: [
    ['masks', 'Masks and sanitizer', 1, 'Almost impossible to buy this month.'],
    ['charger', 'Car charger', 1, 'The most important cable in your life.'],
    ['snacks', 'Cooler of food', 3, 'Most restaurants are closed or takeout only.'],
    ['map', 'Paper road map', 1, 'Who uses these?'],
    ['tent', 'Tent and sleeping bags', 3, 'If you do not trust the motels.'],
    ['spare', 'Spare tire', 2, 'Some new cars do not even come with one. Saves wear.'],
    ['water', 'Case of water', 2, 'Ordinary, until it is not. Keeps everyone healthier.'],
    ['tp', 'Toilet paper, 12 rolls', 2, 'You will be treated like royalty.'],
    ['gold', 'Gold ring', 1, 'There is a little gold in your phone, too.'],
  ],
  legs: ['Six empty lanes. Signs that say STAY HOME, SAVE LIVES.', 'You pass a city at rush hour, and there is no rush.', 'Cruise control. Three hours. The same truck.', 'Snow in April, and the wind is pushing the car sideways.', 'Desert, one last pass and the smell of the sea through the vents.'],
  place: [
    { t: 'Closed until further notice', k: 'typ', x: 'The rest stop is open, but the tables are taped off. One cook is handing out bags at arm\'s length, wearing a mask made from a dish towel.', w: 'Most states closed indoor dining in March 2020. Rest areas and drive-throughs stayed open in many places to keep trucks and supplies moving.', c: [
      { t: 'Order takeout and tip well', cost: 25, o: [[1, 'She writes "drive safe" on the bag. You keep the bag.', { f: 16, s: 10 }]] },
      { t: 'Give her a proper mask', need: 'masks', o: [[1, 'She does not say anything for a second. Then the pie is free.', { f: 14, s: 18 }]] },
      { t: 'Use the restroom and keep going', o: [[1, 'You wash your hands for twenty seconds and hum the whole time.', { s: 2 }]] }] },
    { t: 'You just crossed the Mississippi', k: 'typ', x: 'That was it. It took about a minute. Nobody looked up.', w: 'In 1000 BC this river could take a week or more. Today a highway bridge can carry tens of thousands of vehicles in a single day.', c: [
      { t: 'Turn around and look at it properly', o: [[1, 'You stand on the bank for half an hour. It is enormous. It was always enormous.', { s: 18 }]] },
      { t: 'Take a photo through the windshield', o: [[1, 'It is mostly a photo of a bug.', { s: 5 }]] },
      { t: 'Check the phone', o: [[1, 'Forty-one new messages. None are about the river.', { s: -5, g: -4 }]] }] },
    { t: 'No signal', k: 'typ', x: 'The blue dot stops, and then the map turns grey. A detour sign points down a dark farm road.', w: 'Large parts of the rural West still have gaps in mobile coverage. Dusk and dawn are the times when most cars hit deer.', c: [
      { t: 'Unfold the paper map', need: 'map', o: [[1, 'It works at zero percent battery. You feel like an explorer.', { s: 16 }]] },
      { t: 'Drive on into the dark', mini: { k: 'steer', skin: 'night', win: ['Three deer, one tumbleweed and no dents. The bars come back at a grain silo.', { s: 10 }], lose: ['You swerve, and a ditch welcomes you. A farmer pulls you out and will not take any money.', { g: -20, h: -5, s: -3 }] } },
      { t: 'Knock at the farmhouse', o: [[1, 'A woman gives you directions from her porch, shouting politely across the yard.', { s: 10, f: 5 }]] }] },
    { t: 'The highway is closed', k: 'typ', x: 'Lights are flashing across the interstate. High wind and blowing snow: every lane is shut, and every truck is parked.', w: 'Interstate 80 in Wyoming often closes for wind and snow. Even now, the weather decides who crosses the mountains.', c: [
      { t: 'Wait it out in a motel', cost: 65, o: [[1, 'The key is taped to the door, and nobody touches anything. Outside, the wind sounds a thousand years old.', { h: 8, s: 4, g: 10 }]] },
      { t: 'Camp in the car', o: [[1, 'You run the heater ten minutes an hour, with a window cracked open.', { h: -8, f: -6, s: -2 }]] },
      { t: 'Pitch the tent behind the truck stop', need: 'tent', o: [[1, 'A trucker brings you chili. You both eat it standing twelve feet apart.', { f: 12, s: 14, h: -3 }]] }] },
    { t: 'Through the window', k: 'typ', x: 'You made it. Five days, one ocean to the other. The people you love are right there, on the other side of the glass.', w: 'In spring 2020 many families met through windows or across lawns. Tests were scarce, and the first vaccines were only given in the United States that December.', c: [
      { t: 'Stay apart for 14 days first', o: [[1, 'You wave twice a day. On the fifteenth day, nobody lets go for a long time.', { d: 14, s: 28, h: 5 }]] },
      { t: 'Meet outside, with masks on', o: [[1, 'It is strange, and careful, and wonderful.', { s: 20 }]] },
      { t: 'Hug them right now', o: [[2, 'You worry about it for two weeks. This time, you are lucky.', { s: 16 }], [1, 'Four days later, somebody has a cough.', { s: -8, hurt: 45 }]] }] },
  ],
  pool: [
    { t: 'A tickle in the throat', k: 'typ', x: 'Someone coughs. Everyone goes quiet, and the radio seems very loud.', w: 'In April 2020 tests were hard to find, and people often waited days for a result.', c: [
      { t: 'Find a drive-through test', o: [[2, 'A very long stick, a very long line. It was the air conditioning.', { d: 1, s: 6 }], [1, 'The answer is yes. You stop, rest and stay away from everyone.', { d: 10, hurt: 34, s: -8, m: -90 }]] },
      { t: 'Masks on, windows down', need: 'masks', o: [[1, 'It is cold and noisy, and it helps.', { s: 2, h: -1 }]] },
      { t: 'Decide that it is allergies', o: [[1, 'It is allergies.', { s: 3 }], [1, 'It is not allergies.', { hurt: 42, h: -8, s: -8 }]] }] },
    { t: 'Aisle nine', k: 'doc', x: 'The store has no flour, no yeast and no toilet paper. A man is looking at an empty shelf as if it were a painting.', w: 'Panic buying emptied shelves in March and April 2020. Factories could make enough, but they were set up for homes and offices in different amounts.', c: [
      { t: 'Offer him two rolls', need: 'tp', o: [[1, 'He offers you a whole ham. You accept the ham.', { f: 24, s: 16 }]] },
      { t: 'Buy whatever is left', cost: 20, o: [[1, 'Dinner is olives, tortillas and birthday candles.', { f: 15, s: 6 }]] },
      { t: 'Leave things for others', o: [[1, 'You buy two apples and leave the last bread.', { f: 4, s: 8 }]] }] },
    { t: 'Everyone on one screen', k: 'typ', x: 'Your family is calling: six squares, four cities, and one uncle who has not found the mute button.', w: 'A message home took months in 1849, hours in 1909, and no time at all in 2020. The video call is free. The battery is not.', c: [
      { t: 'Pull over and talk', o: [[1, 'You all eat dinner together, 2,000 miles apart.', { s: 18, g: -10 }]] },
      { t: 'Text back: "driving, love you"', o: [[1, 'You get nineteen hearts.', { s: 7, g: -2 }]] }] },
    { t: 'The orange light', k: 'typ', x: 'A small orange engine lights up on the dashboard. In 1909, somebody would already be under the car.', w: 'Modern cars break down far less often, but few drivers can repair them. The skill has moved from the traveler to the specialist.', c: [
      { t: 'Call a tow truck', cost: 90, o: [[1, 'It was a loose gas cap. The driver has the grace not to laugh.', { g: 14, s: 2 }]] },
      { t: 'Watch a repair video', o: [[1, 'A cheerful stranger in another country shows you exactly which cap to tighten.', { s: 14, g: 4 }], [1, 'You now own three leftover screws.', { g: -14, s: 2 }]] },
      { t: 'Put tape over the light', o: [[1, 'The problem is now invisible, which is not the same as gone.', { g: -16 }]] }] },
    { t: 'Truck stop at midnight', k: 'typ', x: 'A driver hauling hospital supplies has been turned away from a drive-through, because he cannot fit and may not walk up.', w: 'Truck drivers kept supplies moving in 2020, and some really did struggle to get a hot meal when dining rooms closed.', c: [
      { t: 'Drive through for him', cost: 12, o: [[1, 'He tells you which pass has ice on it. That tip is worth more than the burger.', { s: 16, h: 4 }]] },
      { t: 'Share the cooler', need: 'snacks', o: [[1, 'You eat on two tailgates and talk about where you would go if everything were open.', { s: 18, f: -6 }]] },
      { t: 'Wish him luck', o: [[1, 'He taps the horn twice as he leaves.', { s: 4 }]] }] },
    { t: 'Everything is on sale', k: 'doc', x: 'Gas is at a price you have not seen in years, and there is nobody at the pumps.', w: 'The average U.S. price fell to $1.77 a gallon on April 27, 2020, because so few people were driving.', c: [
      { t: 'Fill the tank', cost: 20, o: [[1, 'A full tank for about an hour\'s work. In 1849, "fuel" was grass, and it took all night.', { g: 14, s: 6 }]] },
      { t: 'Clean the windshield and move on', o: [[1, 'The world gets noticeably sharper.', { s: 5 }]] }] },
  ],
  fam: {
    nurse: { t: 'The badge', k: 'typ', x: 'A trooper sees Maya\'s hospital badge on the dashboard and asks where she is headed.', w: 'Thousands of nurses traveled across state lines in 2020 to help crowded hospitals.', c: [{ t: 'Tell him', o: [[1, 'He puts on his lights and drives ahead of you for thirty miles.', { s: 18 }]] }, { t: 'Ask how his family is', o: [[1, 'He is quiet, and then he talks for a while. You give him your number, in case.', { s: 12, h: 2 }]] }] },
    grand: { t: 'Is it worth it?', k: 'typ', x: 'Denise reads the numbers for people over 65 aloud, then turns off the radio. "We could still turn around," she says.', w: 'In 2020, people over 65 made up about 8 in 10 COVID-19 deaths in the United States.', c: [{ t: 'Keep going, and take no chances', o: [[1, 'Meals in the car, gloves at the pump, windows down. The car starts to feel like a tiny house.', { h: 8, s: 6, m: -20 }]] }, { t: 'Call the new parents', o: [[1, 'The baby yawns into the camera. Walt puts the car back in drive.', { s: 18, g: -6 }]] }] },
    stud: { t: 'Eleven dollars', k: 'typ', x: 'The card is declined. Priya has not had a paycheck since March, and there are eight hundred miles to go.', w: 'More than 20 million U.S. jobs disappeared in April 2020 alone, with restaurants and hotels hit the hardest.', c: [{ t: 'Deliver groceries in this town for a day', o: [[1, 'An app, a list and nineteen porches. Somebody leaves a thank-you note taped to a twenty.', { m: 110, s: 6, h: -3, d: 1 }]] }, { t: 'Ask friends for help online', o: [[1, 'It takes four minutes. You both cry a bit, in a parking lot.', { m: 130, s: 12, g: -4 }]] }] },
  },
}];

// The same five places through time, for the slider.
const THEN = [
  ['Tall forest, small gardens. Two people could take a morning to walk between neighbors.', 'Half the trees are gone, cut for farms, fences and fuel.', 'Wires on every pole, a church, a store and one very loud car.', 'The forest has partly grown back, around eight lanes and a great many roofs.'],
  ['Crossing takes days or weeks: first you make the boat.', 'Steamboats and ferries. Hours, if you can bear the line.', 'A steel bridge. Minutes, and a toll.', 'About a minute at highway speed. Most people do not notice.'],
  ['Millions of bison, and peoples who know every spring.', 'Thousands of wagons a year. The grass and the game are already suffering.', 'The bison are nearly gone. Fences, wheat and railroads have arrived.', 'An interstate, wind turbines, and small bison herds coming back.'],
  ['Cross in the right season, or not at all.', 'Weeks of climbing. The trail is lined with things people could not carry.', 'A train goes over in a day. A car might manage it in a week.', 'Hours, unless the wind closes the road. Then you wait, like everyone before you.'],
  ['Shell beads, fishing camps, and a sea nobody has put on paper.', 'A harbor full of ships whose crews have run off to find gold.', 'A city largely rebuilt within a few years of the great 1906 earthquake.', 'Bridges, towers and quiet streets. The sea is the same.'],
];
const NIGHT = {
  w: ['Evening camp', 'The wagons are in a circle, mostly to keep the oxen in. There is time for two things.', [['rest', 'Sleep under the wagon', 'Everyone feels better', { h: 11 }], ['food', 'Buy supplies', 'More food', { f: 28 }, 14], ['mend', 'Rest and graze the oxen', 'Stronger oxen', { g: 16, d: 1 }], ['fun', 'Fiddle and dancing', 'Better spirits', { s: 15 }], ['work', 'Do paid work in camp', 'Earn $25', { m: 25, h: -4 }]]],
  c: ['A small hotel, somewhere', 'The clerk wants you to write "arrived by automobile" in the book. There is time for two things.', [['rest', 'A hot bath and a real bed', 'Everyone feels better', { h: 14 }, 8], ['food', 'Buy a big supper', 'More food', { f: 28 }, 10], ['mend', 'Work on the car', 'Car runs better', { g: 18 }], ['fun', 'Tell stories in the lobby', 'Better spirits', { s: 15 }], ['work', 'Sell your story to the newspaper', 'Earn $30', { m: 30 }]]],
  p: ['The motel', 'The lobby is locked and the ice machine is off. There is time for two things.', [['rest', 'Sleep eight hours', 'Everyone feels better', { h: 13 }, 55], ['food', 'Order delivery', 'More food', { f: 28 }, 32], ['mend', 'Charge everything', 'Phone and car ready', { g: 20 }], ['fun', 'Swim in the memory of the pool, then watch a movie', 'Better spirits', { s: 13 }], ['work', 'Do some online work', 'Earn $70', { m: 70, s: -4 }]]],
};
if (typeof module !== 'undefined') module.exports = { ERAS, PLACES, STORIES, THEN, NIGHT };
