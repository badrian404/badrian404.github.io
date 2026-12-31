// Survival rules: illness, prices, camp work, hard choices and what comes back to you later.
// Extra effects used here: md doses of medicine, sick [name, severity], leave (one person goes), later (follow-up id).
const ILL = [
  [['Fever', 1, 3, 2], ['Gut sickness', 1, 2, 2], ['Infected wound', 0, 2, 2], ['Deep cough', 1, 2, 1]],
  [['Cholera', 1, 3, 3, [0, 1, 2]], ['Dysentery', 1, 3, 2], ['Mountain fever', 0, 2, 2, [2, 3, 4]], ['Infected cut', 0, 2, 2], ['Scurvy', 0, 2, 1, [3, 4]]],
  [['Typhoid fever', 0, 3, 3], ['Pneumonia', 0, 3, 2], ['Infected cut', 0, 2, 2], ['Food poisoning', 0, 2, 1]],
  [['COVID-19', 1, 5, 3], ['Food poisoning', 0, 2, 1], ['Exhaustion', 0, 2, 1], ['Infected cut', 0, 1, 1]],
];
const SEV = ['', 'unwell', 'very sick', 'in danger'];
// need: food per adult per stretch. sick: chance per person per stretch. cure: chance that a dose works.
const RULE = [
  { need: 1.75, base: 3, wear: 9, sick: .08, cure: .62, limit: 0, medName: 'healing plants', doses: 2 },
  { need: 3.1, base: 3, wear: 9.5, sick: .155, cure: .54, limit: 158, medName: 'medicine', doses: 1, snow: 'Snow in the Sierra' },
  { need: 3.6, base: 4, wear: 14, sick: .265, cure: .5, limit: 66, medName: 'medicine', doses: 1, snow: 'Snow in the Sierra' },
  { need: 4, base: 4, wear: 11, sick: .31, cure: .62, limit: 0, medName: 'medicine', doses: 1 },
];
{
  const set = (e, st, cap, days) => { Object.assign(ERAS[e].start, st); ERAS[e].cap = cap; if (days) ERAS[e].days = days; };
  set(0, { f: 50, s: 62, g: 58, m: 4 }, 9); set(1, { f: 48, s: 60, g: 62, m: 105 }, 12, [28, 22, 42, 44, 26]); set(2, { f: 50, s: 62, g: 56, m: 175 }, 10); set(3, { f: 48, s: 48, g: 62, m: 330 }, 7);
  const price = { w: { flour: 25, axle: 15, rifle: 15, guide: 3, keg: 5, coffee: 6, med: 14, tools: 12 }, c: { tires: 36, chains: 8, rope: 9, fuel: 3, blue: 3, coats: 8, kit: 10, camera: 5 }, p: { masks: 40, charger: 15, snacks: 60, map: 8, tent: 85, spare: 80, water: 10, tp: 15 } };
  ERAS[2].items.push(['med', 'Medicine case', 2, 'Three doses. No antibiotics exist yet.']); price.c.med = 12; ERAS[3].items.push(['med', 'Medical kit', 2, 'Three doses of fever and first-aid medicine.']); price.p.med = 45;
  for (const [i, t] of [[0, 'Three doses for fevers and wounds.'], [1, 'Three doses. Some of it even works.']]) { const m = ERAS[i].items.find(x => x[0] === 'med'); m[2] = 2; m[3] = t; }
  for (const e of ERAS) for (const it of e.items) it[4] = price[e.id]?.[it[0]] || 0;
  // Existing events: name the illness, and stop giving things away.
  const ev = (e, t) => [...ERAS[e].place, ...ERAS[e].pool].find(x => x.t === t);
  const o = (e, t, c, i, fx) => { ev(e, t).c[c].o[i][2] = fx; };
  o(0, 'The fever', 0, 0, { sick: ['Fever', 1], s: 4, d: 3 }); o(0, 'The fever', 1, 0, { sick: ['Fever', 1], d: 4 }); o(0, 'The fever', 2, 0, { sick: ['Fever', 2], f: -8, d: 14 }); o(0, 'The fever', 2, 1, { sick: ['Fever', 3], f: -8, d: 14 });
  o(1, 'Road or river?', 0, 1, { d: -14, sick: ['Cholera', 3], s: -6 }); o(1, 'Clear water, muddy water', 0, 0, { sick: ['Cholera', 3], s: -12, d: 5 }); o(1, 'Under the wheel', 0, 0, { sick: ['Broken leg', 2], d: 3 }); o(1, 'Under the wheel', 0, 1, { sick: ['Broken leg', 3], d: 5, s: -8 }); o(1, 'Under the wheel', 1, 0, { sick: ['Broken leg', 1], s: 4 });
  o(1, 'What stays behind', 3, 1, { g: -20 }); o(1, 'The free furniture store', 0, 0, { f: 12, g: -6 });
  o(3, 'A tickle in the throat', 0, 1, { d: 4, sick: ['COVID-19', 2], s: -8, m: -90 }); o(3, 'A tickle in the throat', 2, 1, { sick: ['COVID-19', 3], s: -8 }); o(3, 'Through the window', 2, 1, { s: -12, sick: ['COVID-19', 3] });
  o(3, 'Everything is on sale', 0, 0, { g: 8 }); o(0, 'Puppies', 0, 0, { s: 14, f: -12 });
}
const HARD = {
  bc: [
    { t: 'The slowest one', k: 'typ', x: 'An old woman from another group is sitting beside the path. Her people went on without her. She asks for nothing. She only looks at the pot.', w: 'Old skeletons show people who survived for years with injuries that would have made them depend on others. Groups often did care for those who could not keep up.', c: [
      { t: 'Take her with you', o: [[1, 'She is slow, and she eats. She also knows every plant on this hillside.', { join: 1, f: -12, md: 1, s: 8, d: 8 }]] },
      { t: 'Leave her food for ten days', o: [[1, 'She holds your hand to her forehead. Nobody speaks until evening.', { f: -14, s: -4 }]] },
      { t: 'Walk on', o: [[1, 'The children ask about her for a month.', { s: -20 }]] }] },
    { t: 'Thieves in the night', k: 'img', x: 'Your drying racks are empty. The tracks are fresh and small: two adults, and children, all barefoot.', w: 'This moment is invented. Hungry seasons, usually late winter and early spring, are visible in the bones and teeth of many ancient people.', c: [
      { t: 'Follow them and take it back', o: [[1, 'They run. You get most of it back, and a stone in the ribs.', { f: 4, hurt: 22, s: -6 }], [1, 'You find them. They are starving. You take back half, and it feels like all of it.', { f: -8, s: -12 }]] },
      { t: 'Let them have it', o: [[1, 'You tighten your belts. Somebody will remember this.', { f: -20, s: 4, later: 'thanks' }]] },
      { t: 'Offer to hunt together', o: [[1, 'It takes a long time to trust each other, and the hunt goes badly for days.', { f: -10, d: 12, s: 6, later: 'thanks' }]] }] },
    { t: 'One dose', k: 'typ', x: 'Two of you have eaten the same bad meat. You have enough of the bitter root for one.', w: 'Food poisoning was a common danger. Knowing the right plant, and having it with you, could decide who lived.', c: [
      { t: 'Give it to the weaker one', o: [[1, 'One sleeps. The other shakes until dawn and does not complain.', { sick: ['Gut sickness', 2], s: -4 }]] },
      { t: 'Give each of them half', o: [[1, 'Half a dose turns out to be no dose.', { sick: ['Gut sickness', 1], sick2: ['Gut sickness', 2] }], [1, 'Barely, it is enough.', { h: -8 }]] },
      { t: 'Send your best runner for more', o: [[1, 'The runner comes back at noon, grey with tiredness, with a full handful.', { hurt: 20, md: 1, d: 2 }], [1, 'The runner comes back empty-handed, and limping.', { hurt: 26, sick: ['Gut sickness', 2] }]] }] },
    { t: 'The burned country', k: 'typ', x: 'Black ground to every edge. Three days to cross it, with no game and no water, or ten days to go around.', w: 'Lightning and people both set fires. Many peoples burned land on purpose, because fresh grass brings animals back.', c: [
      { t: 'Cross it', o: [[1, 'The ash gets into everything, above all your lungs.', { h: -16, f: -8, d: 3 }], [1, 'On the second day the wind changes, and there is still fire in it.', { h: -14, hurt: 34, g: -10, d: 3 }]] },
      { t: 'Go around', o: [[1, 'Ten long, hungry days along the edge.', { f: -16, d: 10, s: -4 }]] },
      { t: 'Wait for rain and new grass', o: [[1, 'It takes a month. Then the deer come back, and so do you.', { f: -12, d: 34, s: -6, md: 1 }]] }] },
    { t: 'A price for peace', k: 'img', x: 'You are standing on someone\'s hunting ground. They are many, and not smiling. One of them points at your dogs. Another points at your youngest hunter.', w: 'These people are invented. Marriages, gifts and shared work were common ways to make strangers into relatives.', c: [
      { t: 'Give them your best tools', o: [[1, 'They nod. You walk away lighter and slower.', { g: -26, s: -4 }]] },
      { t: 'Offer to work for them for a month', o: [[1, 'You haul stone for their fish trap until your hands split. They feed you, just.', { d: 30, h: -10, f: 6 }]] },
      { t: 'Let the young one choose to stay', o: [[1, 'It is a real choice, and it is made. Everyone cries, on both sides.', { leave: 1, s: -10, m: 3, f: 14 }]] },
      { t: 'Refuse and run for the river', o: [[1, 'You make it, mostly.', { hurt: 38, g: -10, s: -6 }], [1, 'They let you run. You can hear them laughing for a mile.', { s: -8, h: -6 }]] }] },
  ],
  w: [
    { t: 'Room for one more', k: 'typ', x: 'A boy of about nine is standing by the trail with a dog and a frying pan. His parents are under two fresh piles of stone. So is the sickness.', w: 'Many children were orphaned on the trail. Other families often took them in, and sometimes could not.', c: [
      { t: 'Take him with you', o: [[2, 'He does not talk until the river. Then he does not stop.', { join: 1, f: -8, s: 10 }], [1, 'By morning he is sick, and so is one of yours.', { join: 1, sick: ['Cholera', 2], s: 2 }]] },
      { t: 'Pay the next wagon to take him', o: [[1, 'They count the money twice. You hope that means they are careful.', { m: -20, s: -4 }]] },
      { t: 'Leave him food and tell the train behind', o: [[1, 'You look back until the dust closes.', { f: -10, s: -18 }]] }] },
    { t: 'The doctor\'s arithmetic', k: 'typ', x: 'The only doctor in fifty wagons has a line of sick people and half a bottle left. He will sell it to whoever pays. The woman behind you has a baby in her arms.', w: 'Trail medicine was scarce and often useless. Calomel contained mercury, and laudanum was opium. Prices along the trail could be cruel.', c: [
      { t: 'Buy it all', cost: 30, o: [[1, 'You do not turn around when you leave.', { md: 3, s: -18 }]] },
      { t: 'Buy half', cost: 18, o: [[1, 'She gets the other half. Neither half is really enough.', { md: 1, s: 2 }]] },
      { t: 'Let her go first', o: [[1, 'She does not have the words. A week later, her husband finds them, and your broken wheel.', { s: 8, later: 'repay' }]] }] },
    { t: 'The shortcut', k: 'doc', x: 'A man with a printed map swears that this cutoff saves two weeks. Nobody has come back to complain about it.', w: 'Untested cutoffs ruined many parties. In 1846 the Donner Party lost weeks on one, was trapped by snow, and nearly half of its members died.', c: [
      { t: 'Take the cutoff', o: [[1, 'It is steep and dry, and it is real. You gain twelve days.', { d: -12, g: -14, h: -8 }], [2, 'The map ends before the canyon does. You cut your own road out of it.', { d: 13, g: -22, f: -14, h: -10 }]] },
      { t: 'Stay on the long road', o: [[1, 'It is long, dusty and full of graves. But it does go somewhere.', { s: -3 }]] },
      { t: 'Send someone ahead to look', o: [[1, 'Four days later you have an answer: no. It cost you four days, and not two oxen.', { d: 4, hurt: 14 }]] }] },
    { t: 'Whose grass?', k: 'typ', x: 'Your oxen have not eaten in two days. The only grass is around a Shoshone winter camp. An older man explains with his hands: this is for our horses, or our horses die.', w: 'The wagon trains used up grass, wood and game that Native peoples lived on. Many still guided, fed and rescued emigrants.', c: [
      { t: 'Trade for hay and advice', cost: 22, o: [[1, 'A fair price. He also draws a creek in the dirt that is not in your guidebook.', { g: 14, h: 3, s: 5 }]] },
      { t: 'Move on hungry', o: [[1, 'One ox lies down at sunset. You are proud of yourself, and you are short one ox.', { g: -24, s: 2 }]] },
      { t: 'Graze there in the dark', o: [[1, 'Nobody stops you. In the morning a child is standing there, looking at the bare ground.', { g: 10, s: -20 }], [1, 'You are caught. They take two oxen, and by any law that is fair.', { g: -26, s: -10 }]] }] },
    { t: 'The captain\'s vote', k: 'typ', x: 'A man in your train has let his sick brother drink from everyone\'s barrel. The captain wants a vote: put both of them out, today, alone.', w: 'Wagon companies wrote rules and elected captains. They held trials on the trail, and sometimes did banish people.', c: [
      { t: 'Vote to put them out', o: [[1, 'The vote passes by one. Yours.', { s: -16 }]] },
      { t: 'Vote to keep them, at the back', o: [[1, 'They stay. The sickness does too.', { sick: ['Cholera', 2], s: 4 }], [1, 'They stay, two hundred steps behind. Everyone lives.', { s: 10 }]] },
      { t: 'Leave the train and go alone', o: [[1, 'No votes, no captain, no help with the next river.', { g: -14, f: -8, s: -4 }]] }] },
  ],
  c: [
    { t: 'The man on the porch', k: 'typ', x: 'A farmer waves you down, frantic. His wife is feverish, and the doctor is thirty miles back, on the road that nearly killed your car.', w: 'In 1909 most rural families had no car and often no telephone. A doctor could be a day away. There were no antibiotics.', c: [
      { t: 'Drive her to the doctor', o: [[2, 'Thirty miles back and thirty again. She lives. Your front spring does not.', { d: 3, g: -24, s: 12, later: 'farmer' }], [1, 'You drive all night. She dies at the edge of town, holding his hand.', { d: 3, g: -20, s: -16 }]] },
      { t: 'Give them your medicine', needMd: 2, o: [[1, 'He tries to pay with a clock. You leave the clock.', { md: -2, s: 8, later: 'farmer' }]] },
      { t: 'Promise to send help', o: [[1, 'At the next town you send word. You never find out.', { s: -12 }]] }] },
    { t: 'Bad water at the hotel', k: 'typ', x: 'The hotel well is next to the privy. The jug is cool, everyone is thirsty, and the next town is four hours away.', w: 'Typhoid spread through water like this and killed thousands of Americans a year. Many towns were only starting to filter and chlorinate.', c: [
      { t: 'Drink it', o: [[1, 'It is delicious. Ten days later you find out what else it was.', { sick: ['Typhoid fever', 3] }], [1, 'It is delicious. Nothing happens. That is the terrible thing about it.', { h: 3 }]] },
      { t: 'Boil it, and lose half a day', o: [[1, 'The owner is insulted. You are alive.', { d: 1, s: -3, f: -3 }]] },
      { t: 'Drive on thirsty', o: [[1, 'The radiator is thirsty too, and it gets the last of what you have.', { h: -12, g: -8 }]] }] },
    { t: 'The bank has failed', k: 'typ', x: 'The money you wired for has gone, along with the bank it was sent to. You are eleven hundred miles from home.', w: 'There was no deposit insurance in 1909. When a bank failed, as many did in the panic of 1907, people could lose everything.', c: [
      { t: 'Sell the spare parts', o: [[1, 'A man buys the lot. He is whistling. That is never a good sign.', { m: 35, g: -22 }]] },
      { t: 'Everybody works the harvest', o: [[1, 'Twelve hours a day behind a threshing machine. You sleep with your boots on.', { m: 45, h: -18, d: 5 }], [1, 'It is good money, until someone\'s sleeve catches in the belt.', { m: 40, sick: ['Crushed hand', 3], d: 4 }]] },
      { t: 'Telegraph the family and beg', o: [[1, 'The money comes. So does a long telegram, and they paid for every word of it.', { m: 30, s: -16, d: 2 }]] }] },
    { t: 'One rope, two cars', k: 'img', x: 'Another motorist is hanging over the washed-out edge of the road, front wheels in the air. Your rope might hold him. It might also introduce you to the river.', w: 'This moment is invented. Mountain roads of the time often had no rail, no drainage and no repair crew.', c: [
      { t: 'Tie on and pull', mini: { k: 'work', skin: 'haul', win: ['It holds. He sits in the road and laughs, and then he does not laugh at all.', { g: -8, s: 14, m: 25 }], lose: ['The rope snaps. He jumps clear. His car does not, and it takes your bumper with it.', { g: -24, hurt: 24, s: -6 }] } },
      { t: 'Get him out and let the car go', o: [[1, 'You all watch it fall. It takes a surprisingly long time.', { s: -4, f: -6, d: 1 }]] },
      { t: 'Ride for help', o: [[1, 'By the time you are back, there is only the edge.', { s: -20, d: 1 }]] }] },
    { t: 'The cut that will not close', k: 'typ', x: 'It was only a scratch from a fender. Now there is a red line climbing up the arm. The town doctor lays out his saw and explains the odds.', w: 'Before antibiotics, an infected scratch could kill. Doctors could clean, drain and, at worst, amputate.', c: [
      { t: 'Let him cut and drain it', cost: 25, o: [[2, 'It is awful, and it is over in four minutes.', { sick: ['Infected cut', 1], s: -4 }], [1, 'He was too late, or too slow.', { sick: ['Infected cut', 3], s: -10 }]] },
      { t: 'Hot cloths, rest and hope', o: [[1, 'Four days on a hotel bed, watching a red line.', { sick: ['Infected cut', 2], d: 4, f: -8 }]] },
      { t: 'Race to the hospital in the city', o: [[1, 'You ruin two tires and arrive in time.', { sick: ['Infected cut', 1], g: -28, d: 1 }], [1, 'You ruin two tires.', { sick: ['Infected cut', 3], g: -28, d: 1 }]] }] },
  ],
  p: [
    { t: 'The last bed', k: 'typ', x: 'The clinic has one bed and one oxygen machine. The nurse looks at your group, then at the man on the floor by the door, and asks who is first.', w: 'In the worst weeks of 2020, some hospitals ran short of beds, oxygen and staff, and had to plan who would be treated first.', c: [
      { t: 'We were here first', o: [[1, 'You get the bed for a night. You hear his cough stop. You do not ask.', { h: 14, md: 2, s: -24 }]] },
      { t: 'Him', o: [[1, 'He gives you a thumbs up from the bed. You sleep in the car, listening to one another breathe.', { h: -6, s: 8, sick: ['COVID-19', 1] }]] },
      { t: 'Drive to the next hospital', o: [[1, 'Two hours, in the dark. It has a tent in the parking lot, and room.', { g: -14, md: 1, h: -4 }], [1, 'Two hours, in the dark. It is full too.', { g: -14, h: -12, s: -10 }]] }] },
    { t: 'Your friend is positive', k: 'typ', x: 'A message: the person you stayed with two nights ago has tested positive. You feel fine. Everyone at the next stop also feels fine.', w: 'People could spread the virus before they felt sick, or without ever feeling sick. That is a big part of why it spread so fast.', c: [
      { t: 'Stop and isolate in a motel', cost: 95, o: [[1, 'Five days, one window. On day three somebody starts to cough, and nobody else in town does.', { d: 5, f: -14, sick: ['COVID-19', 1], s: -6 }], [1, 'Five days, one window, no fever. You will never know if it mattered.', { d: 5, f: -14, s: -4 }]] },
      { t: 'Keep driving, meet nobody', o: [[1, 'You sleep in the car and pay at the pump.', { h: -10, f: -8, sick: ['COVID-19', 2] }], [1, 'You sleep in the car, badly, and stay healthy.', { h: -10, s: -4 }]] },
      { t: 'Tell nobody and carry on', o: [[1, 'It is a quiet drive. The diner lady had a mask made from a dish towel.', { s: -20, sick: ['COVID-19', 2] }]] }] },
    { t: 'The rent is due', k: 'typ', x: 'Your landlord wants April in full, by midnight. You have it. It is also your gas money.', w: 'Tens of millions of people struggled to pay rent in 2020. Some places paused evictions, and many people did not know it.', c: [
      { t: 'Pay it all', o: [[1, 'You still have a home. You may not reach it.', { m: -130, s: 4 }]] },
      { t: 'Pay half and write a letter', o: [[1, 'He answers "ok" with no full stop. You decide that it is a kind ok.', { m: -65, s: -4 }], [1, 'He answers with a form.', { m: -65, s: -14 }]] },
      { t: 'Do not pay', o: [[1, 'You will think about it at every red light until California.', { s: -18 }]] }] },
    { t: 'A stranger at the pump', k: 'typ', x: 'A man with a small girl asks for a ride to the next city. He is not wearing a mask. She is wearing two.', w: 'Buses and trains cut service sharply in spring 2020, and some people were stranded far from home.', c: [
      { t: 'Take them, windows open', o: [[1, 'Ninety miles of freezing wind and cartoon songs. Everyone is fine.', { s: 12, h: -6 }], [1, 'Ninety miles. Four days later, one of you cannot taste the coffee.', { s: 4, sick: ['COVID-19', 2] }]] },
      { t: 'Pay for a motel room for them', cost: 65, o: [[1, 'She waves from the window with both hands.', { s: 10 }]] },
      { t: 'Say that you are sorry', o: [[1, 'He says he understands. That makes it worse.', { s: -15 }]] }] },
    { t: 'The call', k: 'typ', x: 'It is about someone back home. The funeral will be on a screen, tomorrow at ten, for ten people. You could turn around. You would still not be let in.', w: 'In spring 2020 many places limited funerals to a handful of people, and families said goodbye by video.', c: [
      { t: 'Stop for the day and watch together', o: [[1, 'You park by a lake and prop the phone on the dashboard. The picture freezes on everyone holding hands.', { d: 1, g: -12, f: -6, s: -4 }]] },
      { t: 'Listen while you drive', o: [[1, 'Nobody remembers the next two hundred miles. That is not a safe way to drive.', { s: -12, hurt: 16 }]] },
      { t: 'Turn the phone off', o: [[1, 'You say you will watch the recording. You all know.', { s: -20 }]] }] },
  ],
};
const FOLLOW = {
  thanks: { t: 'You know these people', k: 'img', x: 'Smoke ahead. A shout. It is the family who once took your food, and this time they are the ones with full racks.', w: 'This moment is invented. In small societies, a reputation for generosity was a kind of insurance.', c: [{ t: 'Sit down and eat', o: [[1, 'Nobody mentions the first time. The bowl is filled three times.', { f: 26, h: 8, s: 12 }]] }, { t: 'Ask for medicine instead', o: [[1, 'They give you a wrapped bundle and walk half a day with you.', { md: 3, s: 8 }]] }] },
  repay: { t: 'The woman with the baby', k: 'img', x: 'A wagon has stopped ahead of you, on purpose. She holds up the baby, who is fat and furious. Her husband is already looking at your wheels.', w: 'This moment is invented. Trail diaries are full of strangers who helped, and of the wish to repay it.', c: [{ t: 'Let him fix the wagon', o: [[1, 'He is a wheelwright. He will not hear of money.', { g: 30, s: 10 }]] }, { t: 'Ask what they can spare', o: [[1, 'Bacon, dried apples and two spoons of medicine.', { f: 20, md: 1, s: 6 }]] }] },
  farmer: { t: 'A parcel at the station', k: 'img', x: 'The stationmaster has been watching for a car like yours. There is a crate for you, from a farmer several hundred miles back.', w: 'This moment is invented. By 1909 trains moved parcels across the country much faster than any car.', c: [{ t: 'Open it', o: [[1, 'A new front spring, a ham, and a photograph. She is sitting up.', { g: 22, f: 18, s: 14 }]] }] },
};
for (const e of ERAS) e.pool.push(...HARD[e.id].map(x => ({ ...x, hard: 1 })));
// Camp work. m: money, md: medicine. town: only where there are people to deal with.
const CAMP = [
  { h: ['Camp', 'There is light for only so much work.'], hunt: 'Hunt deer', skin: 'deer', forage: 'Gather roots and healing plants', work: 'Work for the people here', mend: 'Mend tools and hides', rest: 'Rest another ten days', restd: 10, fun: 'Tell stories', buyF: ['Trade for dried food', 2, 16], buyM: ['Trade for healing plants', 2, 1], pay: 4, town: 'A village', wild: 'Empty country' },
  { h: ['Camp', 'The oxen are unhitched. It will be dark in three hours.'], hunt: 'Hunt with the rifle', skin: 'prong', forage: 'Look for wild greens', work: 'Hire yourself out', mend: 'Repair the wagon, tend the oxen', rest: 'Rest here for two days', restd: 2, fun: 'Fiddle and stories', buyF: ['Buy flour and bacon', 16, 18], buyM: ['Buy medicine', 18, 1], pay: 34, town: 'A trading post', wild: 'Open trail' },
  { h: ['The end of the day', 'Everything hurts, including the car.'], forage: 0, farm: 'Do farm work for food', work: 'Take a day\'s work in town', mend: 'Work on the car', rest: 'Stay in bed for a day', restd: 1, fun: 'Sing on the porch', buyF: ['Buy a supply of food', 13, 18], buyM: ['Buy medicine', 20, 1], pay: 36, town: 'A small town', wild: 'A farm by the road' },
  { h: ['Stopped for the night', 'Everywhere indoors is a risk. So is not going.'], forage: 0, work: 'Deliver orders for an app', mend: 'Charge up and check the car', rest: 'Rest for a full day', restd: 1, fun: 'Video call home', buyF: ['Go into a supermarket', 34, 20], buyM: ['Go into a pharmacy', 48, 1], pay: 95, town: 'A city', wild: 'A truck stop' },
];
// Flagging down a ride when the car dies. Each driver: what you see, what they say if you ask,
// and how likely they are to be [kind, a cheat, a thief, ill]. The signs help, but never tell you everything.
const RIDES = [null, null, [
  ['A farmer with a wagon full of milk cans. He looks at your car, then at the sky, and moves over on the bench.', '"Town\'s nine miles. Blacksmith\'s my brother-in-law. You\'ll have to hold a can."', [9, 1, 0, 0]],
  ['A man alone in a very clean buggy. He asks how much your car cost before he asks if you are hurt.', '"Oh, I know a man with parts. He likes to be paid in advance. Through me."', [1, 6, 3, 0]],
  ['Two men on a freight wagon with no freight. One of them walks slowly all the way around your car.', 'They look at each other before they answer. "Which town? Any town you like."', [2, 2, 6, 0]],
  ['A doctor\'s buggy, going fast. He looks as if he has not slept for days.', '"Get in, but keep your distance. I have come from a typhoid house."', [6, 0, 0, 4]],
  ['A woman driving a mail wagon, with a dog beside her and a shotgun beside the dog.', '"I stop at every box, so it\'s slow. I\'ve never lost a letter or a passenger."', [9, 0, 0, 1]],
  ['Another motorist, the first in a week. He is grinning, and his car has no front fender.', '"I\'ve only crashed it twice! Today, I mean."', [6, 3, 1, 0]],
], [
  ['A long-haul trucker. She lowers the window two inches and holds up a spare mask on a pencil.', '"Next exit has a parts store. Curbside only. Sit in the back bunk and keep the vent open."', [9, 0, 0, 1]],
  ['A pickup that passes you, stops, and backs up for a very long way. The driver keeps the engine running.', '"Just get in, I\'m in a hurry." He does not say where he is going.', [2, 2, 6, 0]],
  ['A family minivan. Everyone inside is coughing, and everyone is smiling at you.', '"Oh, that\'s only allergies. All five of us. Since Tuesday."', [4, 0, 0, 7]],
  ['A tow truck with no company name on the door. He is already holding the hook.', '"Cash only. We\'ll talk about the price when we get there."', [2, 7, 1, 0]],
  ['An older man in an old sedan with a church sticker and a box of sandwiches on the seat.', '"I drive up and down here since they closed everything. Somebody always needs something."', [8, 0, 0, 2]],
  ['A young man in a sports car, filming you with his phone before he says hello.', '"This is great content. Sure, I\'ll take you. Can you do the walk-up again?"', [5, 4, 1, 1]],
]];
const RIDE_NOTE = [0, 0, 'The word "hitchhiking" is only recorded from the 1920s, but travelers in trouble had always asked passing wagons for a lift. The drivers here are invented.', 'Hitchhiking had become rare by 2020, and the virus made sharing a car a risk of its own. The drivers here are invented.'];
// 1849: asking another family for room when the wagon breaks. What you see, what they answer,
// their name, and how likely they are to be [kind, hard masters, deserters, already sick].
const TRAINS = [
  ['A big, noisy family with three wagons, patched all over. A grandmother is handing out biscuits to children who are clearly not all hers.', '"Room? No. But we said that to the last ones too, and there they are, in the second wagon."', 'the Abernathys', [9, 1, 0, 0]],
  ['Two brothers with fine oxen and a nearly empty wagon. They look at your food barrel before they look at you.', '"Put your food in with ours. All of it. It is simpler that way."', 'the Pruitt brothers', [1, 2, 7, 0]],
  ['A tall man with a very straight wagon and very quiet children. Everything he owns is labeled.', '"You rise at four. You work for your place. I do not carry passengers, I carry hands."', 'the Stroud family', [2, 8, 0, 0]],
  ['A young couple, waving at you from a long way off. Their blankets are drying on every bush, though it has not rained.', '"Oh, just a bad stomach. It has been going around our camp. We would be so glad of company."', 'the Lowells', [2, 0, 0, 9]],
  ['A widow driving her own team, with two half-grown sons and a rifle across her knees.', '"I could use grown hands at the rivers. I will be straight with you if you are straight with me."', 'the widow Marsh', [8, 2, 0, 0]],
  ['A cheerful man traveling alone, with four oxen and five brands on them.', '"Partners! Best way to travel. I had some last month. They, ah, went another way."', 'Mr. Tully', [2, 1, 7, 0]],
];
const TRAIN_NOTE = 'Families who lost a wagon or a team did join others, often in exchange for work, food or money. Partnerships on the trail also broke up often, sometimes with a wagon sawed in half. The families here are invented.';
