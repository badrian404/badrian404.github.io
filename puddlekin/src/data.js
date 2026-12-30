// Everything you can tune: body parts, weapons, creatures, waters and bosses.
export const DIETS = {
  herb: { n: 'Herbivore', icon: '🌿', d: 'Eats plants. Tougher skin and a bigger family.', food: ['plant'], hue: 130, meal: 1.25, mod: { hp: .3, brood: 2, dmg: .1 }, start: { mouth: 'nibbler', side0: 'cilia' } },
  carn: { n: 'Carnivore', icon: '🍖', d: 'Eats meat. Faster, with stronger bites and shots.', food: ['meat'], hue: 350, meal: 1.25, mod: { spd: .12, dmg: .2, biteX: .5 }, start: { mouth: 'snapper', side0: 'cilia' } },
  omni: { n: 'Omnivore', icon: '🍱', d: 'Eats everything, but each bite gives only a third as much.', food: ['plant', 'meat'], hue: 265, meal: .42, mod: {}, start: { mouth: 'slurper', side0: 'cilia' } },
};

// The mouth decides what you eat, so growing another mouth changes your diet.
// slot: where it can grow. t: water where it unlocks. c: DNA cost. s: what it changes. fit: best place along the sides.
export const PARTS = {
  // mouths
  nibbler: { n: 'Nibbler', slot: 'mouth', diet: 'herb', t: 1, c: 8, d: 'Plants give more DNA.', s: { bite: 4, plantX: .3 } },
  snapper: { n: 'Snapper', slot: 'mouth', diet: 'carn', t: 1, c: 8, d: 'Bites whatever is in front of you.', s: { bite: 12 } },
  slurper: { n: 'Slurper', slot: 'mouth', diet: 'omni', t: 1, c: 8, d: 'Sucks in food from further away.', s: { bite: 5, pull: 45 } },
  grinder: { n: 'Grinder', slot: 'mouth', diet: 'herb', t: 3, c: 70, d: 'Every meal heals you. Plants give much more DNA.', s: { bite: 8, plantX: .6, mealHeal: 3 } },
  fangs: { n: 'Fang Ring', slot: 'mouth', diet: 'carn', t: 3, c: 75, d: 'Big bites that heal you.', s: { bite: 26, leech: .25 } },
  straw: { n: 'Sipping Beak', slot: 'mouth', diet: 'carn', t: 4, c: 130, d: 'A slim beak like a hummingbird. Pokes through any skin, however tough, and holds the animal while you drink its juice. Then it goes pop! Robots are too hard.', s: { bite: 34, straw: 1, pull: 15 } },
  vacuum: { n: 'Whirlmouth', slot: 'mouth', diet: 'omni', t: 5, c: 170, d: 'A tiny whirlpool that pulls in food from everywhere.', s: { bite: 18, pull: 150, mealHeal: 2 } },
  petal: { n: 'Petal Beak', slot: 'mouth', diet: 'herb', t: 6, c: 240, d: 'A flower that munches. Plants give loads of DNA and every meal heals a lot.', s: { bite: 20, plantX: 1, mealHeal: 6 } },
  megajaw: { n: 'Megajaw', slot: 'mouth', diet: 'carn', t: 8, c: 420, rare: 1, d: 'The jaw of the ice king. Crunch!', s: { bite: 70, leech: .15 } },
  whalemaw: { n: 'Whale Mouth', slot: 'mouth', diet: 'omni', t: 12, c: 1300, d: 'One huge gulp. Food comes from everywhere and heals a lot.', s: { bite: 45, pull: 230, mealHeal: 7 } },
  // heads
  bigeyes: { n: 'Big Eyes', slot: 'head', t: 1, c: 14, d: 'See further around you.', s: { see: .16 } },
  feelers: { n: 'Feelers', slot: 'head', t: 1, c: 16, d: 'Shots are stronger, and you feel food nearby.', s: { dmg: .12, pull: 25 } },
  horn: { n: 'Unihorn', slot: 'head', t: 2, c: 40, d: 'Dash into things to hurt them. A lot.', s: { ram: 40 } },
  lure: { n: 'Glow Lure', slot: 'head', t: 4, c: 95, d: 'Lights up dark water. Small prey swims towards you.', s: { light: 190, lure: 1, see: .08 } },
  crest: { n: 'Coral Crest', slot: 'head', t: 6, c: 230, d: 'Your young and guards become much stronger.', s: { kin: .5, hp: 40 } },
  thirdeye: { n: 'Third Eye', slot: 'head', t: 7, c: 330, rare: 1, d: 'Sees weak spots. Some hits do double damage.', s: { crit: .2, see: .14, light: 90 } },
  seacrown: { n: 'Sea Crown', slot: 'head', t: 12, c: 1500, rare: 1, d: 'You are royalty now. Your young fight like heroes.', s: { kin: 1, hp: 90, dmg: .2 } },
  trident: { n: 'Trident', slot: 'head', t: 13, c: 1700, d: 'Three golden points. Dashing into things is a great idea.', s: { ram: 260, dmg: .25 } },
  // sides
  cilia: { n: 'Cilia', slot: 'side', t: 1, c: 8, fit: 'back', d: 'Tiny hairs that help you swim.', s: { spd: .07 } },
  spikes: { n: 'Spikes', slot: 'side', t: 1, c: 15, fit: 'front', d: 'Hurts anything that bumps into you.', s: { spike: 9 } },
  fins: { n: 'Paddle Fins', slot: 'side', t: 2, c: 30, fit: 'back', d: 'Swim faster and dash more often.', s: { spd: .13, dash: .12 } },
  plates: { n: 'Shell Plates', slot: 'side', t: 2, c: 34, fit: 'mid', d: 'Takes less damage.', s: { arm: .1, hp: 15 } },
  gooer: { n: 'Goo Cannon', slot: 'side', t: 2, c: 42, fit: 'front', w: 'goo', d: 'Weapon. Sticky splashes that slow enemies down.', s: {} },
  spores: { n: 'Spore Pod', slot: 'side', t: 3, c: 65, fit: 'mid', w: 'spore', d: 'Weapon. Three spores that chase enemies.', s: {} },
  claws: { n: 'Pinchers', slot: 'side', t: 3, c: 62, fit: 'front', d: 'Snips anything that comes close.', s: { spike: 20, bite: 8 } },
  whiskers: { n: 'Zap Whiskers', slot: 'side', t: 4, c: 100, fit: 'front', w: 'zap', d: 'Weapon. Lightning that jumps between enemies.', s: {} },
  legs: { n: 'Little Legs', slot: 'side', t: 4, c: 85, fit: 'back', d: 'Steady on ice. Currents push you much less. Very cute.', s: { spd: .1, grip: 1, hp: 25 } },
  gills: { n: 'Filter Gills', slot: 'side', t: 5, c: 140, fit: 'mid', d: 'Poison and heat hurt you much less. Heals slowly.', s: { ward: .4, regen: 1.6 } },
  bubbler: { n: 'Bubble Trapper', slot: 'side', t: 5, c: 150, fit: 'mid', w: 'bubble', d: 'Weapon. Big bubbles that trap enemies inside.', s: {} },
  sharder: { n: 'Shard Fan', slot: 'side', t: 6, c: 220, fit: 'front', w: 'shard', d: 'Weapon. Five crystals in a wide fan.', s: {} },
  wings: { n: 'Manta Wings', slot: 'side', t: 7, c: 300, fit: 'back', d: 'Glide at great speed.', s: { spd: .24, dash: .2 } },
  urchin: { n: 'Urchin Bomber', slot: 'side', t: 8, c: 400, fit: 'mid', w: 'urchin', d: 'Weapon. A bomb that bursts into spikes.', s: {} },
  prism: { n: 'Prism Ray', slot: 'side', t: 9, c: 520, rare: 1, fit: 'front', w: 'beam', d: 'Weapon. A thin, strong beam of white light. It goes very far, through everything, and melts into a rainbow.', s: {} },
  inker: { n: 'Ink Sac', slot: 'side', t: 11, c: 900, fit: 'back', w: 'ink', d: 'Weapon. Big clouds of ink that hurt and slow down a whole group.', s: {} },
  flippers: { n: 'Turtle Flippers', slot: 'side', t: 11, c: 850, fit: 'back', d: 'Strong and steady. The best there is against currents.', s: { spd: .2, arm: .1, grip: 1.6, hp: 60 } },
  song: { n: 'Whale Song', slot: 'side', t: 13, c: 1400, fit: 'mid', w: 'sonic', d: 'Weapon. A deep note that pushes everything away from you.', s: {} },
  octoarms: { n: 'Octopus Arms', slot: 'side', t: 15, c: 2300, rare: 1, fit: 'front', d: 'They grab, they slap, they never let go.', s: { spike: 120, bite: 30, hp: 60 } },
  // tails
  whip: { n: 'Whip Tail', slot: 'tail', t: 1, c: 12, d: 'Swim faster.', s: { spd: .1 } },
  jet: { n: 'Jet Tail', slot: 'tail', t: 2, c: 38, d: 'Longer dashes that recharge sooner.', s: { spd: .08, dash: .35 } },
  fluke: { n: 'Fish Tail', slot: 'tail', t: 3, c: 70, d: 'A proper tail for a proper animal.', s: { spd: .22 } },
  club: { n: 'Club Tail', slot: 'tail', t: 4, c: 98, d: 'Whacks everything around you when you dash.', s: { spd: .08, slam: 45 } },
  comet: { n: 'Comet Tail', slot: 'tail', t: 7, c: 320, rare: 1, d: 'Leaves a burning trail when you dash.', s: { spd: .25, dash: .3, trail: 30 } },
  veil: { n: 'Jelly Veil', slot: 'tail', t: 11, c: 1000, rare: 1, d: 'A shimmering veil that stings what follows you. Poison and heat hurt less.', s: { spd: .3, trail: 70, dash: .3, ward: .2 } },
  // backs
  sac: { n: 'Bubble Sac', slot: 'back', t: 2, c: 32, d: 'More health.', s: { hp: 40 } },
  moss: { n: 'Moss Garden', slot: 'back', t: 3, c: 64, d: 'A little garden that keeps healing you.', s: { regen: 2.4, hp: 10 } },
  shell: { n: 'Snail Shell', slot: 'back', t: 4, c: 105, d: 'Strong armour, a little slower.', s: { arm: .24, hp: 40, spd: -.05 } },
  podback: { n: 'Pod Launcher', slot: 'back', t: 5, c: 165, d: 'Fires chasing spores by itself.', s: { pods: 1 } },
  battery: { n: 'Eel Battery', slot: 'back', t: 6, c: 240, rare: 1, d: 'Lots of energy, and faster shots.', s: { energy: 60, cool: .2 } },
  sail: { n: 'Rainbow Sail', slot: 'back', t: 8, c: 410, d: 'Faster, stronger and very fancy.', s: { spd: .12, dmg: .25, hp: 60 } },
  star: { n: 'Heart of the Deep', slot: 'back', t: 10, c: 900, rare: 1, d: 'A tiny star. Heals, shines and makes every shot stronger.', s: { regen: 6, dmg: .5, light: 260, hp: 120 } },
};

Object.assign(PARTS, {
  reefback: { n: 'Living Reef', slot: 'back', t: 12, c: 1250, d: 'A whole coral reef lives on your back. It looks after you.', s: { hp: 160, regen: 7, arm: .12 } },
  sharkfin: { n: 'Shark Fin', slot: 'back', t: 13, c: 1700, rare: 1, d: 'Everybody makes room for you.', s: { spd: .2, dmg: .35, ram: 120 } },
  volcano: { n: 'Baby Volcano', slot: 'back', t: 14, c: 2000, rare: 1, d: 'It rumbles. Dashing sets off a blast all around you.', s: { slam: 240, dmg: .3, ward: .3 } },
  oceanheart: { n: 'Heart of the Ocean', slot: 'back', t: 16, c: 4000, rare: 1, d: 'The whole ocean beats inside you.', s: { hp: 260, dmg: .8, regen: 12, light: 300, energy: 60 } },
});

export const WEAPONS = {
  spit: { n: 'Spit', icon: '💧', dmg: 10, spd: 640, life: .95, cd: .3, en: 8, r: 6, col: '#bff6ff' },
  goo: { n: 'Goo', icon: '🟢', dmg: 13, spd: 520, life: .95, cd: .5, en: 15, r: 10, aoe: 75, slow: 2.2, col: '#a8f04a' },
  spore: { n: 'Spores', icon: '🌸', dmg: 9, spd: 340, life: 2.2, cd: .6, en: 18, r: 6, n3: 3, home: 1, col: '#ff9fe0' },
  zap: { n: 'Zap', icon: '⚡', dmg: 17, cd: .5, en: 17, chain: 4, range: 300, col: '#fff27a' },
  bubble: { n: 'Bubbles', icon: '🫧', dmg: 20, spd: 360, life: 1.5, cd: .65, en: 20, r: 17, stun: 1.5, pierce: 1, col: '#9fe4ff' },
  shard: { n: 'Shards', icon: '💎', dmg: 13, spd: 700, life: .7, cd: .5, en: 20, r: 6, fan: 5, col: '#c9b6ff' },
  urchin: { n: 'Urchin', icon: '🦔', dmg: 48, spd: 430, life: .85, cd: .85, en: 28, r: 13, aoe: 110, burst: 9, col: '#ff8a5c' },
  ink: { n: 'Ink', icon: '🐙', dmg: 34, spd: 430, life: 1.1, cd: .62, en: 22, r: 12, aoe: 135, slow: 3, col: '#8f7bff' },
  sonic: { n: 'Song', icon: '🎵', dmg: 46, cd: .7, en: 26, range: 250, wave: 1, col: '#9ff5ff' },
  beam: { n: 'Prism', icon: '🌈', dmg: 80, cd: .6, en: 26, range: 1100, line: 1, col: '#ffffff' },
};

// Instincts: long-term upgrades
export const TRAITS = {
  tough: { n: 'Tough skin', icon: '❤️', d: '+12% health', max: 12, s: { hpX: .12 } },
  swift: { n: 'Quick', icon: '💨', d: '+4% speed', max: 8, s: { spd: .04 } },
  fierce: { n: 'Fierce', icon: '🎯', d: '+10% shot damage', max: 12, s: { dmg: .1 } },
  clever: { n: 'Clever', icon: '🧬', d: '+8% DNA from everything', max: 10, s: { dnaX: .08 } },
  rider: { n: 'Current Rider', icon: '🌊', d: 'Currents push you less, but you still ride them at full speed', max: 8, s: { grip: .25 } },
  family: { n: 'Big family', icon: '🥚', d: '+1 young, and all young are stronger', max: 6, s: { brood: 1, kin: .15 } },
};

const L = (hue, segs, parts, o = {}) => ({ hue, segs, parts, ...o });
// ai: how it behaves. r size, hp, dmg, spd at the first water; later waters multiply these.
export const MOBS = {
  wigglet: { n: 'Wigglet', r: 11, hp: 8, dmg: 0, spd: 70, ai: 'prey', meat: 1, dna: 0, look: L(45, 1, { tail: 'whip' }) },
  zoomlet: { n: 'Zoomlet', r: 13, hp: 14, dmg: 0, spd: 165, ai: 'prey', meat: 2, dna: 1, look: L(185, 2, { side0: 'cilia', tail: 'whip' }) },
  nipper: { n: 'Nipper', r: 17, hp: 26, dmg: 9, spd: 125, ai: 'chase', meat: 2, dna: 2, look: L(8, 1, { mouth: 'snapper', side0: 'cilia' }, { angry: 1 }) },
  swarmie: { n: 'Swarmie', r: 10, hp: 9, dmg: 5, spd: 165, ai: 'swarm', pack: 5, meat: 1, dna: 1, look: L(320, 1, { mouth: 'snapper' }, { angry: 1 }) },
  dartle: { n: 'Dartle', r: 17, hp: 30, dmg: 14, spd: 95, ai: 'charge', meat: 2, dna: 3, look: L(28, 2, { head: 'horn', tail: 'fluke' }, { angry: 1 }) },
  spitling: { n: 'Spitling', r: 17, hp: 28, dmg: 9, spd: 95, ai: 'shoot', shot: 'spit', meat: 2, dna: 3, look: L(205, 1, { mouth: 'slurper', back0: 'sac' }, { angry: 1 }) },
  puffle: { n: 'Puffle', r: 20, hp: 34, dmg: 12, spd: 60, ai: 'puff', meat: 2, dna: 3, look: L(52, 1, { side0: 'spikes', tail: 'whip' }) },
  lurker: { n: 'Lurker', r: 22, hp: 46, dmg: 18, spd: 235, ai: 'lurk', meat: 3, dna: 4, look: L(95, 2, { mouth: 'fangs', side0: 'claws' }, { angry: 1 }) },
  shellback: { n: 'Shellback', r: 26, hp: 95, dmg: 16, spd: 62, ai: 'chase', arm: .25, meat: 4, dna: 6, look: L(155, 3, { back0: 'shell', side0: 'plates', side1: 'legs' }, { angry: 1 }) },
  gooper: { n: 'Gooper', r: 19, hp: 42, dmg: 8, spd: 85, ai: 'shoot', shot: 'goo', meat: 2, dna: 4, look: L(110, 2, { side0: 'gooer', mouth: 'slurper' }, { angry: 1 }) },
  sparkler: { n: 'Sparkler', r: 18, hp: 40, dmg: 12, spd: 100, ai: 'zapper', meat: 2, dna: 5, look: L(60, 2, { side0: 'whiskers', head: 'lure' }, { angry: 1 }) },
  emberfin: { n: 'Emberfin', r: 19, hp: 44, dmg: 13, spd: 120, ai: 'shoot', shot: 'ember', meat: 2, dna: 5, look: L(14, 3, { side0: 'fins', tail: 'fluke' }, { angry: 1 }) },
  mirkle: { n: 'Mirkle', r: 18, hp: 40, dmg: 8, spd: 105, ai: 'trail', meat: 2, dna: 5, look: L(280, 2, { back0: 'moss', side0: 'cilia' }, { angry: 1 }) },
  frostling: { n: 'Frostling', r: 19, hp: 48, dmg: 11, spd: 95, ai: 'shoot', shot: 'shard', meat: 2, dna: 6, look: L(198, 2, { side0: 'sharder', head: 'crest' }, { angry: 1, light: 1 }) },
  eelio: { n: 'Eelio', r: 18, hp: 72, dmg: 20, spd: 130, ai: 'charge', meat: 4, dna: 7, look: L(228, 6, { mouth: 'fangs', back0: 'battery' }, { angry: 1 }) },
};

// Tougher animals of the lakes and oceans. Ordinary hits only do part of the damage (guard) until you find what they hate:
// weak = a weapon, 'charge' (a big held shot) or 'back' (hit them from behind). hint = what you notice about them.
const A = (art, hue, o = {}) => ({ art, hue, segs: 1, parts: {}, angry: 1, ...o });
Object.assign(MOBS, {
  jellop: { n: 'Jellop', r: 24, hp: 60, dmg: 12, spd: 95, ai: 'pulse', meat: 2, dna: 7, guard: .5, weak: 'zap', hint: 'It is almost all water. Water and sparks do not mix.', look: A('jelly', 310) },
  crabbit: { n: 'Crabbit', r: 24, hp: 70, dmg: 17, spd: 105, ai: 'chase', meat: 3, dna: 7, guard: .5, weak: 'back', hint: 'Its claws guard the front. What about behind it?', look: A('crab', 14) },
  snapjaw: { n: 'Snapjaw', r: 21, hp: 75, dmg: 20, spd: 125, ai: 'charge', meat: 3, dna: 8, guard: .5, weak: 'bubble', hint: 'So fast! If only you could trap it in something.', look: L(88, 4, { mouth: 'snapper', side1: 'fins', tail: 'fluke' }, { angry: 1 }) },
  mudstar: { n: 'Mudstar', r: 27, hp: 105, dmg: 15, spd: 62, ai: 'chase', meat: 3, dna: 8, guard: .45, weak: 'spore', hint: 'Shots bounce off, but something could grow on it.', look: A('star', 32) },
  snailord: { n: 'Snailord', r: 26, hp: 95, dmg: 14, spd: 70, ai: 'shoot', shot: 'spit', meat: 3, dna: 9, guard: .4, weak: 'charge', hint: 'Little shots go ping. It needs one really big knock.', look: A('nauti', 24) },
  octopo: { n: 'Octopo', r: 27, hp: 100, dmg: 14, spd: 110, ai: 'shoot', shot: 'goo', fan: 3, meat: 3, dna: 10, guard: .4, weak: 'shard', hint: 'Eight wavy arms. Something sharp and wide would find them all.', look: A('octo', 285) },
  mantaro: { n: 'Mantaro', r: 28, hp: 95, dmg: 21, spd: 150, ai: 'charge', meat: 3, dna: 10, guard: .4, weak: 'goo', hint: 'It glides on big wings. Sticky wings would not glide.', look: A('ray', 225) },
  spinester: { n: 'Spinester', r: 25, hp: 110, dmg: 24, spd: 75, ai: 'chase', meat: 2, dna: 10, guard: .35, weak: 'bubble', hint: 'All spikes! Catch it in something round.', look: A('urch', 265) },
  seahorsey: { n: 'Seahorsey', r: 23, hp: 85, dmg: 14, spd: 120, ai: 'shoot', shot: 'shard', meat: 2, dna: 10, guard: .4, weak: 'zap', hint: 'Its bony armour shines like metal.', look: A('horse', 42) },
  sharkle: { n: 'Sharkle', r: 28, hp: 150, dmg: 26, spd: 158, ai: 'chase', meat: 5, dna: 14, guard: .4, weak: 'spore', hint: 'It only watches what is ahead. Little things that follow it drive it mad.', look: L(212, 5, { mouth: 'fangs', side1: 'fins', back0: 'sharkfin', tail: 'fluke' }, { angry: 1 }) },
  nautilor: { n: 'Nautilor', r: 32, hp: 170, dmg: 18, spd: 80, ai: 'shoot', shot: 'ember', fan: 3, meat: 4, dna: 14, guard: .3, weak: 'charge', hint: 'A shell like a castle. Knock as hard as you can.', look: A('nauti', 345) },
  swordfin: { n: 'Swordfin', r: 23, hp: 120, dmg: 28, spd: 165, ai: 'charge', meat: 4, dna: 13, guard: .4, weak: 'back', hint: 'Stay away from the pointy end. Its tail has no sword.', look: L(196, 4, { head: 'horn', back0: 'sail', side1: 'fins', tail: 'fluke' }, { angry: 1 }) },
});

// Little machines with ideas of their own. move: how it swims. shot: its weapon (see robots.js). They come in many colours.
const RB = (art, hue) => ({ art, hue, segs: 1, parts: {}, angry: 1 }), robo = o => ({ ai: 'robot', metal: 1, meat: 0, guard: .5, ...o });
Object.assign(MOBS, {
  robofin: robo({ n: 'Robofin', r: 20, hp: 46, dmg: 11, spd: 135, move: 'zig', shot: 'cog', dna: 7, weak: 'goo', hint: 'Tick, tick, tick… all those little cogs. Something sticky would jam them.', look: RB('robo', 195) }),
  bubblesub: robo({ n: 'Bubblesub', r: 24, hp: 64, dmg: 14, spd: 105, move: 'patrol', shot: 'torpedo', dna: 8, weak: 'zap', hint: 'A tiny submarine full of wires. Its torpedoes follow you, but they turn slowly.', look: RB('sub', 28) }),
  boingfish: robo({ n: 'Boingfish', r: 20, hp: 58, dmg: 12, spd: 120, move: 'step', shot: 'spring', dna: 8, weak: 'bubble', hint: 'Boing, boing! It needs something to push off from. In a bubble there is nothing.', look: RB('boing', 335) }),
  whirlfin: robo({ n: 'Whirlfin', r: 21, hp: 62, dmg: 11, spd: 130, move: 'orbit', shot: 'whirl', dna: 9, weak: 'back', hint: 'It throws whirlpools with the fan in front. The motor is at the back.', look: RB('fan', 265) }),
  magnesub: robo({ n: 'Magnesub', r: 26, hp: 90, dmg: 15, spd: 95, move: 'bob', shot: 'magnet', dna: 10, weak: 'charge', hint: 'Its magnets pull you in. One really big knock would shake it to bits.', look: RB('msub', 2) }),
});

const B = (n, title, hue, segs, parts, pat, prize, o = {}) => ({ n, title, hue, segs, parts, pat, prize, ...o });
export const STAGES = [
  { n: 'The Droplet', sub: 'One drop of water. Your whole world.', pal: ['#0f5a78', '#0a2f52', '#39c6d6'], R: 1350, flow: [1, 45], grow: 150, P: 1,
    mobs: { wigglet: 8, zoomlet: 3, nipper: 4 }, n0: 19, rocks: 6, kelp: 8, adv: ['babies'], rare: ['bigeyes'],
    boss: B('Gobblob', 'the Bottomless', 95, 1, { mouth: 'snapper', side0: 'cilia' }, ['charge', 'spawn'], 'horn', { r: 66, hp: 1000, add: 'wigglet' }) },
  { n: 'The Puddle', sub: 'Rain falls here. Hold on tight!', pal: ['#1f6b5a', '#0d3346', '#8be08b'], R: 1600, flow: [1, 75], grow: 230, P: 1.7, rain: 1,
    mobs: { wigglet: 6, zoomlet: 4, nipper: 4, swarmie: 2, dartle: 3, puffle: 2 }, n0: 24, puz: ['pop'], rocks: 10, kelp: 10, adv: ['golden', 'babies'], rare: ['sac', 'jet'],
    boss: B('Wrigglemaw', 'the Hungry', 300, 5, { mouth: 'fangs', side0: 'spikes', side2: 'spikes', tail: 'whip' }, ['charge', 'spray', 'charge'], 'claws', { r: 60, hp: 2000 }) },
  { n: 'The Garden Pond', sub: 'The wind pushes the water in, then out again.', pal: ['#1c7fa0', '#143a66', '#ffd28a'], R: 1750, flow: [2, 92], mach: ['wheel', 'wheel'], grow: 330, P: 2.7, tide: 1,
    mobs: { wigglet: 5, zoomlet: 4, nipper: 2, swarmie: 2, spitling: 4, puffle: 3, lurker: 2, shellback: 1 }, n0: 28, puz: ['simon'], rocks: 16, kelp: 10, adv: ['trapped', 'rings', 'rival'], rare: ['spores', 'moss'],
    boss: B('Baron Pinch', 'of the Pond', 12, 2, { side0: 'claws', side1: 'legs', back0: 'shell', head: 'feelers' }, ['charge', 'ring', 'spawn'], 'shell', { r: 72, hp: 3800, add: 'nipper' }) },
  { n: 'The Lily Pond', sub: 'So many colours. So many teeth.', pal: ['#2470b8', '#2a2468', '#ff9ac2'], R: 1900, flow: [2, 112], mach: ['wheel', 'screw', 'wheel', 'screw'], grow: 440, P: 4.1, sting: 9,
    mobs: { wigglet: 4, zoomlet: 5, swarmie: 2, dartle: 3, spitling: 3, gooper: 3, lurker: 2, shellback: 2, robofin: 2 }, n0: 31, puz: ['pearls', 'quiz'], rocks: 18, kelp: 12, adv: ['guard', 'golden', 'rival'], rare: ['whiskers', 'club'],
    boss: B('Old Toothy', 'Terror of the Pond', 215, 6, { mouth: 'fangs', side1: 'fins', side3: 'fins', back0: 'sail', tail: 'fluke' }, ['charge', 'charge', 'charge', 'spray'], 'legs', { r: 74, hp: 6500 }) },
  { n: 'Midnight Lake', sub: 'It is dark. Something down there is glowing.', pal: ['#0d2350', '#050a20', '#5cf2ff'], R: 2500, flow: [4, 130], mach: ['screw', 'lever', 'lever', 'wheel'], grow: 950, P: 6.3, dark: 1,
    mobs: { wigglet: 4, zoomlet: 4, swarmie: 3, sparkler: 4, lurker: 2, gooper: 2, shellback: 1, jellop: 3, bubblesub: 2, robofin: 1 }, n0: 33, rocks: 30, kelp: 18, puz: ['simon', 'chest', 'quiz'], adv: ['guard', 'babies', 'rings'], rare: ['lure', 'bubbler'],
    boss: B('Lady Lantern', 'Queen of the Dark', 250, 3, { mouth: 'fangs', head: 'lure', side0: 'fins', tail: 'fluke' }, ['suck', 'ring', 'charge', 'spawn'], 'battery', { weak: 'zap', hint: 'Her lantern flickers when sparks are near.', r: 84, hp: 12000, add: 'sparkler' }) },
  { n: 'Hot Spring Lake', sub: 'The ground is blowing bubbles. Hot ones.', pal: ['#6a2a35', '#210d24', '#ff9a4d'], R: 2550, flow: [3, 146], mach: ['press', 'press', 'screw', 'wheel', 'lever'], grow: 1000, P: 9.5, vents: 16,
    mobs: { wigglet: 4, zoomlet: 4, emberfin: 4, dartle: 3, shellback: 2, puffle: 3, crabbit: 3, boingfish: 2, robofin: 2 }, n0: 34, rocks: 36, kelp: 12, puz: ['pop', 'quiz', 'chest'], adv: ['trapped', 'rival', 'golden'], rare: ['sharder', 'podback'],
    boss: B('Emberback', 'the Walking Volcano', 10, 4, { back0: 'shell', side0: 'plates', side1: 'legs', side2: 'legs', tail: 'club' }, ['mines', 'spray', 'ring', 'charge'], 'comet', { weak: 'goo', hint: 'Something wet and sticky would cool it down.', r: 92, hp: 24000, shot: 'ember' }) },
  { n: 'Purple Lake', sub: 'Pretty clouds. Do not breathe them in.', pal: ['#5a3a86', '#1c1040', '#d58bff'], R: 2600, flow: [3, 162], mach: ['gears', 'gears', 'screw', 'screw', 'lever'], grow: 1050, P: 14, clouds: 14,
    mobs: { wigglet: 4, zoomlet: 4, mirkle: 4, gooper: 3, swarmie: 3, lurker: 2, spitling: 2, jellop: 2, mudstar: 3, whirlfin: 2, bubblesub: 1 }, n0: 36, rocks: 28, kelp: 30, puz: ['pearls', 'lights', 'order'], adv: ['guard', 'babies', 'rival'], rare: ['wings', 'crest'],
    boss: B('Madame Murk', 'Mother of Clouds', 285, 2, { back0: 'moss', side0: 'whiskers', side1: 'whiskers', head: 'crest' }, ['ring', 'spawn', 'mines', 'ring'], 'thirdeye', { weak: 'charge', hint: 'Her clouds only part for a really big shot.', r: 94, hp: 38000, add: 'mirkle', shot: 'goo' }) },
  { n: 'Frozen Lake', sub: 'Everything is slippery. Wheee!', pal: ['#5fa6cf', '#1b3f74', '#e6fbff'], R: 2650, flow: [3, 170], mach: ['press', 'press', 'wheel', 'gears', 'wheel', 'screw'], grow: 1100, P: 20, ice: 1,
    mobs: { wigglet: 4, zoomlet: 5, frostling: 4, dartle: 3, eelio: 2, swarmie: 2, shellback: 1, snapjaw: 3, crabbit: 2, magnesub: 2, boingfish: 2 }, n0: 37, rocks: 40, kelp: 10, puz: ['simon', 'quiz', 'chest'], adv: ['rings', 'trapped', 'golden'], rare: ['urchin', 'sail'],
    boss: B('King Frostwhisker', 'Under the Ice', 200, 4, { head: 'horn', mouth: 'megajaw', side0: 'fins', side2: 'fins', tail: 'fluke' }, ['charge', 'spray', 'charge', 'ring'], 'megajaw', { weak: 'back', hint: 'That horn! Better stay behind it.', r: 98, hp: 60000, shot: 'shard' }) },
  { n: 'Shipwreck Lake', sub: 'Lost treasure, and the ones who guard it.', pal: ['#2f6150', '#0c1f2c', '#ffd75e'], R: 2750, flow: [3, 188], mach: ['gears', 'press', 'gears', 'lever', 'press', 'screw', 'wheel'], grow: 1250, P: 28, zaps: 11,
    mobs: { wigglet: 4, zoomlet: 4, eelio: 4, sparkler: 4, spitling: 2, shellback: 2, lurker: 2, snailord: 3, snapjaw: 2, bubblesub: 3, magnesub: 1, robofin: 2 }, n0: 38, rocks: 42, kelp: 18, puz: ['pearls', 'order', 'quiz'], adv: ['guard', 'guard', 'rival'], rare: ['vacuum', 'gills'],
    boss: B('Captain Zapp', 'and his Lost Ship', 48, 9, { mouth: 'fangs', head: 'crest', back0: 'battery', side1: 'whiskers', side3: 'whiskers', tail: 'whip' }, ['beam', 'charge', 'ring', 'beam'], 'prism', { weak: 'bubble', hint: 'Electric eels hate being wrapped up.', r: 82, hp: 90000 }) },
  { n: 'The Old Deep', sub: 'The oldest lake of all. She is waiting.', pal: ['#301a4e', '#06040f', '#ff7ad9'], R: 2900, flow: [5, 212], mach: ['press', 'gears', 'lever', 'screw', 'wheel', 'press', 'gears', 'lever'], grow: 1300, P: 38, dark: .6, vents: 8, clouds: 6,
    mobs: { zoomlet: 6, wigglet: 4, eelio: 4, emberfin: 3, mirkle: 3, frostling: 3, sparkler: 2, lurker: 2, mudstar: 2, snailord: 2, jellop: 2, whirlfin: 2, magnesub: 1, boingfish: 1 }, n0: 41, rocks: 38, kelp: 18, puz: ['lights', 'quiz', 'chest'], adv: ['guard', 'rival', 'trapped'], rare: ['thirdeye', 'comet'],
    boss: B('Grandmother Deep', 'of the Lakes', 320, 7, { mouth: 'megajaw', head: 'thirdeye', side0: 'wings', side2: 'whiskers', side4: 'claws', back0: 'star', tail: 'comet' }, ['suck', 'beam', 'ring', 'charge', 'spawn', 'mines'], 'star', { weak: 'shard', hint: 'Old skin. Something sharp may get through.', r: 118, hp: 130000, add: 'eelio' }) },
  // ---------- the oceans
  { n: 'Coral Kingdom', sub: 'A whole city of coral. Everybody lives here.', pal: ['#1a86b8', '#123a78', '#ffb08a'], rock: 340, R: 3300, flow: [5, 222], mach: ['wheel', 'screw', 'lever', 'press', 'gears', 'screw', 'wheel', 'lever'], grow: 1350, P: 44, tide: 1, sting: 26,
    mobs: { wigglet: 5, zoomlet: 6, jellop: 3, crabbit: 3, seahorsey: 3, mantaro: 2, spitling: 2, swarmie: 2, robofin: 2, whirlfin: 2 }, n0: 42, rocks: 60, kelp: 26, adv: ['babies', 'guard', 'golden'], puz: ['pearls', 'quiz', 'chest', 'order'], rare: ['bubbler', 'legs', 'moss'],
    boss: { ...B('Queen Wobble', 'of the Coral Kingdom', 318, 1, {}, ['ring', 'spawn', 'charge', 'ring'], 'veil', { r: 116, hp: 150000, add: 'jellop', guard: .6, weak: 'zap', hint: 'The biggest jelly of all is still a jelly.' }), art: 'jelly' } },
  { n: 'The Kelp Forest', sub: 'Green towers as tall as the sky. Who is hiding?', pal: ['#1f7a5c', '#0a2f3a', '#b6f08a'], rock: 110, R: 3400, flow: [5, 232], mach: ['wheel', 'lever', 'lever', 'screw', 'press', 'gears', 'wheel', 'screw'], grow: 1400, P: 52,
    mobs: { wigglet: 5, zoomlet: 5, lurker: 5, seahorsey: 4, octopo: 3, snapjaw: 3, mirkle: 2, boingfish: 2, bubblesub: 2 }, n0: 43, rocks: 34, kelp: 95, adv: ['trapped', 'babies', 'rival'], puz: ['lights', 'order', 'quiz'], rare: ['whiskers', 'spores', 'crest'],
    boss: { ...B('The Kelp King', 'of the Green Towers', 95, 1, {}, ['spray', 'charge', 'mines', 'spawn'], 'seacrown', { r: 112, hp: 185000, add: 'seahorsey', shot: 'shard', guard: .6, weak: 'ink', hint: 'He sees everything in his forest. Make it dark.' }), art: 'horse' } },
  { n: 'The Open Blue', sub: 'No walls. No floor. Just blue, and very big fish.', pal: ['#1c6fd0', '#0b2a6e', '#c4ecff'], rock: 215, R: 3700, flow: [6, 266], mach: ['screw', 'screw', 'wheel', 'gears', 'press', 'screw', 'lever'], grow: 1450, P: 61, rain: 1,
    mobs: { wigglet: 4, zoomlet: 8, sharkle: 3, mantaro: 4, swordfin: 3, swarmie: 4, eelio: 2, bubblesub: 3, magnesub: 2 }, n0: 44, rocks: 18, kelp: 10, adv: ['rings', 'golden', 'guard'], puz: ['pearls', 'simon', 'chest', 'quiz'], rare: ['wings', 'feelers', 'sac'],
    boss: B('Chompington', 'Shark of the Open Blue', 210, 6, { mouth: 'megajaw', side1: 'flippers', side3: 'fins', back0: 'sharkfin', tail: 'fluke' }, ['charge', 'charge', 'suck', 'charge', 'spray'], 'sharkfin', { r: 112, hp: 230000, guard: .6, weak: 'spore', hint: 'He cannot stand little things that follow him around.' }) },
  { n: 'Volcano Ridge', sub: 'The sea floor is cooking. Watch your tummy.', pal: ['#8a3428', '#1f0b1e', '#ffb04d'], rock: 12, R: 3500, flow: [5, 256], mach: ['press', 'press', 'gears', 'screw', 'lever', 'press', 'gears', 'screw', 'wheel'], grow: 1500, P: 71, vents: 30,
    mobs: { wigglet: 4, zoomlet: 5, emberfin: 4, spinester: 4, nautilor: 3, crabbit: 3, shellback: 2, boingfish: 2, robofin: 2 }, n0: 44, rocks: 56, kelp: 14, adv: ['trapped', 'rival', 'guard'], puz: ['lights', 'quiz', 'order'], rare: ['gills', 'podback', 'sharder'],
    boss: { ...B('Magmantle', 'the Lava Crab', 8, 1, {}, ['mines', 'ring', 'charge', 'spray', 'mines'], 'volcano', { r: 122, hp: 290000, shot: 'ember', guard: .55, weak: 'back', hint: 'Its shell is glowing hot in front and soft behind.' }), art: 'crab' } },
  { n: 'The Drowned City', sub: 'Old streets, old machines, new owners.', pal: ['#3b6b78', '#101c33', '#ffe08a'], rock: 45, R: 3600, flow: [6, 268], mach: ['gears', 'press', 'wheel', 'lever', 'screw', 'gears', 'press', 'lever', 'gears', 'screw', 'wheel', 'press'], grow: 1500, P: 83, zaps: 20, dark: .5,
    mobs: { wigglet: 4, zoomlet: 5, octopo: 4, nautilor: 3, sparkler: 3, eelio: 3, spinester: 3, snapjaw: 2, robofin: 2, bubblesub: 2, boingfish: 2, whirlfin: 2, magnesub: 2 }, n0: 46, rocks: 50, kelp: 26, adv: ['guard', 'rival', 'rings'], puz: ['quiz', 'simon', 'chest', 'order'], rare: ['battery', 'urchin', 'thirdeye'],
    boss: { ...B('Inkabella', 'Mayor of the Drowned City', 275, 1, {}, ['ring', 'beam', 'spray', 'spawn', 'charge'], 'octoarms', { r: 124, hp: 300000, add: 'jellop', shot: 'goo', guard: .55, weak: 'shard', hint: 'So many arms, all in a row…' }), art: 'octo' } },
  { n: 'The Heart of the Ocean', sub: 'Everything began here. The ocean is listening.', pal: ['#14305e', '#04040f', '#7affd4'], rock: 260, R: 4000, flow: [7, 300], mach: ['press', 'gears', 'lever', 'screw', 'wheel', 'press', 'gears', 'lever', 'screw', 'wheel', 'gears'], grow: 1350, P: 92, dark: .7, vents: 10, clouds: 8, sting: 10, tide: 1,
    mobs: { zoomlet: 6, wigglet: 4, sharkle: 3, octopo: 3, mantaro: 2, spinester: 2, nautilor: 3, swordfin: 3, seahorsey: 2, jellop: 2, whirlfin: 1, magnesub: 1, bubblesub: 1, boingfish: 1 }, n0: 46, rocks: 50, kelp: 30, adv: ['guard', 'trapped', 'babies'], puz: ['pearls', 'lights', 'quiz', 'chest', 'order'], rare: ['star', 'prism', 'comet'],
    boss: B('Leviathea', 'the Ocean Herself', 168, 9, { mouth: 'whalemaw', head: 'seacrown', side0: 'flippers', side2: 'whiskers', side4: 'octoarms', side6: 'wings', back0: 'reefback', back1: 'oceanheart', tail: 'veil' }, ['suck', 'beam', 'ring', 'charge', 'spray', 'spawn', 'mines', 'beam'], 'oceanheart', { r: 138, hp: 330000, add: 'seahorsey', guard: .55, weak: 'sonic', hint: 'She has been singing for a million years. Sing back.' }) },
];
for (const [i, n] of [4, 5, 6, 7, 9, 8, 10, 8, 10, 9, 24, 14, 10, 10, 13, 16].entries()) STAGES[i].coral = n;   // rainbow coral in each water
export const LAND = 4;          // beating this water takes you out of the puddle
export const WORLDS = [
  { n: 'The Puddle', from: 1, to: 4, zoom: 1 },
  { n: 'The Lakes', from: 5, to: 10, zoom: 1.04 },
  { n: 'The Oceans', from: 11, to: 16, zoom: 1.09 },
];
export const worldOf = s => Math.max(0, WORLDS.findIndex(W => s <= W.to) < 0 ? 2 : WORLDS.findIndex(W => s <= W.to));
export const weakIcon = k => k === 'charge' ? '💥' : k === 'back' ? '↩️' : WEAPONS[k].icon;
export const weakName = k => k === 'charge' ? 'a big held shot' : k === 'back' ? 'hits from behind' : WEAPONS[k].n;
export function stageInfo(s) {  // after the last water, the endless tides remix earlier ones and keep getting harder
  if (s <= STAGES.length) return STAGES[s - 1];
  const k = s - STAGES.length, b = STAGES[4 + (k * 5 - 5) % 12];
  return { ...b, n: `Endless Tide ${k}`, sub: b.n + ', but wilder.', P: 92 * 1.15 ** k, grow: 1500 };
}

export const BODY_COST = [0, 0, 30, 85, 170, 330, 620, 1100, 2300, 4200];   // price of the 2nd, 3rd... body segment
export const segCap = s => Math.min(s > 10 ? 9 : 7, 1 + s);
export const slotsFor = segs => ['mouth', 'head', ...Array.from({ length: segs }, (_, i) => 'side' + i), ...(segs > 1 ? ['back0'] : []), ...(segs > 3 ? ['back1'] : []), ...(segs > 7 ? ['back2'] : []), 'tail'];
export const slotType = id => id.replace(/\d/, '');
export function fitOf(slot, segs) { if (slotType(slot) !== 'side') return null; const i = +slot[4]; if (segs === 1) return 'any'; const f = i / (segs - 1); return f < .34 ? 'front' : f > .66 ? 'back' : 'mid'; }
export const fits = (slot, segs, p) => { const f = fitOf(slot, segs); return !!p.fit && (f === 'any' || f === p.fit); };
export const maxLv = s => Math.min(5, 1 + Math.ceil(s / 2));

export const ADV = {
  babies: { n: 'Lost Babies', d: 'Bring the babies back to their mum.', icon: '🐣' },
  golden: { n: 'The Golden Snail', d: 'It is fast and it is shiny. Catch it!', icon: '🐌' },
  rings: { n: 'Bubble Race', d: 'Swim through all the rings before the time runs out.', icon: '⭕' },
  trapped: { n: 'Gentle Giant', d: 'A kind old turtle is stuck. Pop the thorn pods.', icon: '🐢' },
  guard: { n: 'Treasure Clam', d: 'Beat the guards and the clam will open.', icon: '🐚' },
  rival: { n: 'Rival Nest', d: 'Raiders come from here. Break their nest.', icon: '🏴' },
};
// Puzzles pay in DNA. Later waters have more of them, with more steps.
export const PUZZLES = {
  simon: { n: 'Singing Shells', d: 'Watch and listen. Then touch the shells in the same order.', icon: '🧩' },
  lights: { n: 'Lamp Lilies', d: 'Touching a lily flips it and both its neighbours. Light them all!', icon: '🧩' },
  pearls: { n: 'Pearl Push', d: 'Push every pearl into the nest with the same shape.', icon: '🧩' },
  pop: { n: 'Bubble Order', d: 'Shoot the bubbles, from the smallest to the biggest.', icon: '🧩' },
  quiz: { n: 'The Wise Turtle', d: 'Swim into the right answer. Take your time: nothing can hurt you in the circle.', icon: '🧩' },
  chest: { n: 'Number Chest', d: 'Light up the pearls that make the number on the lid.', icon: '🧩' },
  order: { n: 'Number Bubbles', d: 'Shoot the numbers in order, smallest first. Careful: 1/2, 0.4 and 45%!', icon: '🧩' },
};
Object.assign(ADV, PUZZLES);

// How your nests look. Everything you buy is for all your nests, for ever. c: DNA, t: water where it unlocks.
export const NEST = {
  style: { leaf: { n: 'Cosy leaves', c: 0, t: 1 }, pebble: { n: 'Pebble ring', c: 50, t: 2 }, shell: { n: 'Shell garden', c: 160, t: 4 }, lily: { n: 'Lily palace', c: 380, t: 6 }, coral: { n: 'Coral castle', c: 800, t: 8 }, crystal: { n: 'Crystal cave', c: 1600, t: 10 }, pearl: { n: 'Pearl palace', c: 3000, t: 12 }, royal: { n: 'Golden throne', c: 5500, t: 14 } },
  dome: { sun: { n: 'Sunny', c: 0, t: 1, col: '255,225,150' }, mint: { n: 'Mint', c: 40, t: 2, col: '150,255,190' }, rose: { n: 'Rose', c: 90, t: 3, col: '255,170,205' }, sky: { n: 'Sky', c: 200, t: 5, col: '150,215,255' }, aurora: { n: 'Aurora', c: 900, t: 8, col: 'rainbow' }, stars: { n: 'Starry', c: 2400, t: 11, col: '185,165,255' } },
  decor: { flowers: { n: 'Flower garden', c: 45, t: 2, icon: '🌷' }, flags: { n: 'Little flags', c: 90, t: 3, icon: '🚩' }, lanterns: { n: 'Lanterns', c: 170, t: 5, icon: '🏮' }, towers: { n: 'Kelp towers', c: 300, t: 6, icon: '🌿' }, fountain: { n: 'Bubble fountain', c: 480, t: 7, icon: '⛲' }, statue: { n: 'Statue of you', c: 750, t: 8, icon: '🗿' }, pearls: { n: 'Pearl path', c: 1000, t: 9, icon: '⚪' }, jellies: { n: 'Jelly lamps', c: 1500, t: 11, icon: '🪼' }, rainbow: { n: 'Rainbow arch', c: 2100, t: 12, icon: '🌈' }, chest: { n: 'Treasure pile', c: 2800, t: 13, icon: '💰' }, castle: { n: 'Castle towers', c: 4000, t: 14, icon: '🏰' }, fireworks: { n: 'Fireworks', c: 6000, t: 15, icon: '🎆' } },
};
export const maxNest = s => s < 5 ? 3 : s < 11 ? 4 : 5;

export const ROLES = {
  hunter: { n: 'Hunter', icon: '⚔️', d: 'Swims with you and fights' },
  gatherer: { n: 'Gatherer', icon: '🧺', d: 'Brings DNA to the nest' },
  guard: { n: 'Guard', icon: '🛡️', d: 'Protects the nest' },
};
