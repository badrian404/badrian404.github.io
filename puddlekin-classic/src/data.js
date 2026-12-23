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
  vacuum: { n: 'Whirlmouth', slot: 'mouth', diet: 'omni', t: 5, c: 170, d: 'A tiny whirlpool that pulls in food from everywhere.', s: { bite: 18, pull: 150, mealHeal: 2 } },
  petal: { n: 'Petal Beak', slot: 'mouth', diet: 'herb', t: 6, c: 240, d: 'A flower that munches. Plants give loads of DNA and every meal heals a lot.', s: { bite: 20, plantX: 1, mealHeal: 6 } },
  megajaw: { n: 'Megajaw', slot: 'mouth', diet: 'carn', t: 8, c: 420, rare: 1, d: 'The jaw of the ice king. Crunch!', s: { bite: 70, leech: .15 } },
  // heads
  bigeyes: { n: 'Big Eyes', slot: 'head', t: 1, c: 14, d: 'See further around you.', s: { see: .16 } },
  feelers: { n: 'Feelers', slot: 'head', t: 1, c: 16, d: 'Shots are stronger, and you feel food nearby.', s: { dmg: .12, pull: 25 } },
  horn: { n: 'Unihorn', slot: 'head', t: 2, c: 40, d: 'Dash into things to hurt them. A lot.', s: { ram: 40 } },
  lure: { n: 'Glow Lure', slot: 'head', t: 4, c: 95, d: 'Lights up dark water. Small prey swims towards you.', s: { light: 190, lure: 1, see: .08 } },
  crest: { n: 'Coral Crest', slot: 'head', t: 6, c: 230, d: 'Your young and guards become much stronger.', s: { kin: .5, hp: 40 } },
  thirdeye: { n: 'Third Eye', slot: 'head', t: 7, c: 330, rare: 1, d: 'Sees weak spots. Some hits do double damage.', s: { crit: .2, see: .14, light: 90 } },
  // sides
  cilia: { n: 'Cilia', slot: 'side', t: 1, c: 8, fit: 'back', d: 'Tiny hairs that help you swim.', s: { spd: .07 } },
  spikes: { n: 'Spikes', slot: 'side', t: 1, c: 15, fit: 'front', d: 'Hurts anything that bumps into you.', s: { spike: 9 } },
  fins: { n: 'Paddle Fins', slot: 'side', t: 2, c: 30, fit: 'back', d: 'Swim faster and dash more often.', s: { spd: .13, dash: .12 } },
  plates: { n: 'Shell Plates', slot: 'side', t: 2, c: 34, fit: 'mid', d: 'Takes less damage.', s: { arm: .1, hp: 15 } },
  gooer: { n: 'Goo Cannon', slot: 'side', t: 2, c: 42, fit: 'front', w: 'goo', d: 'Weapon. Sticky splashes that slow enemies down.', s: {} },
  spores: { n: 'Spore Pod', slot: 'side', t: 3, c: 65, fit: 'mid', w: 'spore', d: 'Weapon. Three spores that chase enemies.', s: {} },
  claws: { n: 'Pinchers', slot: 'side', t: 3, c: 62, fit: 'front', d: 'Snips anything that comes close.', s: { spike: 20, bite: 8 } },
  whiskers: { n: 'Zap Whiskers', slot: 'side', t: 4, c: 100, fit: 'front', w: 'zap', d: 'Weapon. Lightning that jumps between enemies.', s: {} },
  legs: { n: 'Little Legs', slot: 'side', t: 4, c: 85, fit: 'back', d: 'Steady on ice and in strong currents. Very cute.', s: { spd: .1, grip: 1, hp: 25 } },
  gills: { n: 'Filter Gills', slot: 'side', t: 5, c: 140, fit: 'mid', d: 'Poison and heat hurt you much less. Heals slowly.', s: { ward: .4, regen: 1.6 } },
  bubbler: { n: 'Bubble Trapper', slot: 'side', t: 5, c: 150, fit: 'mid', w: 'bubble', d: 'Weapon. Big bubbles that trap enemies inside.', s: {} },
  sharder: { n: 'Shard Fan', slot: 'side', t: 6, c: 220, fit: 'front', w: 'shard', d: 'Weapon. Five crystals in a wide fan.', s: {} },
  wings: { n: 'Manta Wings', slot: 'side', t: 7, c: 300, fit: 'back', d: 'Glide at great speed.', s: { spd: .24, dash: .2 } },
  urchin: { n: 'Urchin Bomber', slot: 'side', t: 8, c: 400, fit: 'mid', w: 'urchin', d: 'Weapon. A bomb that bursts into spikes.', s: {} },
  prism: { n: 'Prism Ray', slot: 'side', t: 9, c: 520, rare: 1, fit: 'front', w: 'beam', d: 'Weapon. A rainbow beam that goes through everything.', s: {} },
  // tails
  whip: { n: 'Whip Tail', slot: 'tail', t: 1, c: 12, d: 'Swim faster.', s: { spd: .1 } },
  jet: { n: 'Jet Tail', slot: 'tail', t: 2, c: 38, d: 'Longer dashes that recharge sooner.', s: { spd: .08, dash: .35 } },
  fluke: { n: 'Fish Tail', slot: 'tail', t: 3, c: 70, d: 'A proper tail for a proper animal.', s: { spd: .22 } },
  club: { n: 'Club Tail', slot: 'tail', t: 4, c: 98, d: 'Whacks everything around you when you dash.', s: { spd: .08, slam: 45 } },
  comet: { n: 'Comet Tail', slot: 'tail', t: 7, c: 320, rare: 1, d: 'Leaves a burning trail when you dash.', s: { spd: .25, dash: .3, trail: 30 } },
  // backs
  sac: { n: 'Bubble Sac', slot: 'back', t: 2, c: 32, d: 'More health.', s: { hp: 40 } },
  moss: { n: 'Moss Garden', slot: 'back', t: 3, c: 64, d: 'A little garden that keeps healing you.', s: { regen: 2.4, hp: 10 } },
  shell: { n: 'Snail Shell', slot: 'back', t: 4, c: 105, d: 'Strong armour, a little slower.', s: { arm: .24, hp: 40, spd: -.05 } },
  podback: { n: 'Pod Launcher', slot: 'back', t: 5, c: 165, d: 'Fires chasing spores by itself.', s: { pods: 1 } },
  battery: { n: 'Eel Battery', slot: 'back', t: 6, c: 240, rare: 1, d: 'Lots of energy, and faster shots.', s: { energy: 60, cool: .2 } },
  sail: { n: 'Rainbow Sail', slot: 'back', t: 8, c: 410, d: 'Faster, stronger and very fancy.', s: { spd: .12, dmg: .25, hp: 60 } },
  star: { n: 'Heart of the Deep', slot: 'back', t: 10, c: 900, rare: 1, d: 'A tiny star. Heals, shines and makes every shot stronger.', s: { regen: 6, dmg: .5, light: 260, hp: 120 } },
};

export const WEAPONS = {
  spit: { n: 'Spit', icon: '💧', dmg: 10, spd: 640, life: .95, cd: .3, en: 8, r: 6, col: '#bff6ff' },
  goo: { n: 'Goo', icon: '🟢', dmg: 13, spd: 520, life: .95, cd: .5, en: 15, r: 10, aoe: 75, slow: 2.2, col: '#a8f04a' },
  spore: { n: 'Spores', icon: '🌸', dmg: 9, spd: 340, life: 2.2, cd: .6, en: 18, r: 6, n3: 3, home: 1, col: '#ff9fe0' },
  zap: { n: 'Zap', icon: '⚡', dmg: 17, cd: .5, en: 17, chain: 4, range: 300, col: '#fff27a' },
  bubble: { n: 'Bubbles', icon: '🫧', dmg: 20, spd: 360, life: 1.5, cd: .65, en: 20, r: 17, stun: 1.5, pierce: 1, col: '#9fe4ff' },
  shard: { n: 'Shards', icon: '💎', dmg: 13, spd: 700, life: .7, cd: .5, en: 20, r: 6, fan: 5, col: '#c9b6ff' },
  urchin: { n: 'Urchin', icon: '🦔', dmg: 48, spd: 430, life: .85, cd: .85, en: 28, r: 13, aoe: 110, burst: 9, col: '#ff8a5c' },
  beam: { n: 'Prism', icon: '🌈', dmg: 52, cd: .6, en: 26, range: 620, line: 1, col: '#ffffff' },
};

// Instincts: long-term upgrades
export const TRAITS = {
  tough: { n: 'Tough skin', icon: '❤️', d: '+12% health', max: 12, s: { hpX: .12 } },
  swift: { n: 'Quick', icon: '💨', d: '+4% speed', max: 8, s: { spd: .04 } },
  fierce: { n: 'Fierce', icon: '🎯', d: '+10% shot damage', max: 12, s: { dmg: .1 } },
  clever: { n: 'Clever', icon: '🧬', d: '+8% DNA from everything', max: 10, s: { dnaX: .08 } },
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

const B = (n, title, hue, segs, parts, pat, prize, o = {}) => ({ n, title, hue, segs, parts, pat, prize, ...o });
export const STAGES = [
  { n: 'The Droplet', sub: 'One drop of water. Your whole world.', pal: ['#0f5a78', '#0a2f52', '#39c6d6'], R: 1350, flow: [1, 45], grow: 150, P: 1,
    mobs: { wigglet: 8, zoomlet: 3, nipper: 4 }, n0: 19, rocks: 6, kelp: 8, adv: ['babies'], rare: ['bigeyes'],
    boss: B('Gobblob', 'the Bottomless', 95, 1, { mouth: 'snapper', side0: 'cilia' }, ['charge', 'spawn'], 'horn', { r: 66, hp: 1000, add: 'wigglet' }) },
  { n: 'The Puddle', sub: 'Rain falls here. Hold on tight!', pal: ['#1f6b5a', '#0d3346', '#8be08b'], R: 1600, flow: [1, 70], grow: 230, P: 1.7, rain: 1,
    mobs: { wigglet: 6, zoomlet: 4, nipper: 4, swarmie: 2, dartle: 3, puffle: 2 }, n0: 24, rocks: 10, kelp: 10, adv: ['golden', 'babies'], rare: ['sac', 'jet'],
    boss: B('Wrigglemaw', 'the Hungry', 300, 5, { mouth: 'fangs', side0: 'spikes', side2: 'spikes', tail: 'whip' }, ['charge', 'spray', 'charge'], 'claws', { r: 60, hp: 2000 }) },
  { n: 'The Tidepool', sub: 'The tide pulls in, then out again.', pal: ['#1c7fa0', '#143a66', '#ffd28a'], R: 1750, flow: [2, 80], mach: ['wheel', 'wheel'], grow: 330, P: 2.7, tide: 1,
    mobs: { wigglet: 5, zoomlet: 4, nipper: 2, swarmie: 2, spitling: 4, puffle: 3, lurker: 2, shellback: 1 }, n0: 28, rocks: 16, kelp: 10, adv: ['trapped', 'rings', 'rival'], rare: ['spores', 'moss'],
    boss: B('Baron Pinch', 'of the Tidepool', 12, 2, { side0: 'claws', side1: 'legs', back0: 'shell', head: 'feelers' }, ['charge', 'ring', 'spawn'], 'shell', { r: 72, hp: 3800, add: 'nipper' }) },
  { n: 'The Reef', sub: 'So many colours. So many teeth.', pal: ['#2470b8', '#2a2468', '#ff9ac2'], R: 1900, flow: [2, 95], mach: ['wheel', 'screw', 'wheel', 'screw'], grow: 440, P: 4.1, sting: 9,
    mobs: { wigglet: 4, zoomlet: 5, swarmie: 2, dartle: 3, spitling: 3, gooper: 3, lurker: 2, shellback: 2 }, n0: 30, rocks: 18, kelp: 12, adv: ['guard', 'golden', 'rival'], rare: ['whiskers', 'club'],
    boss: B('Old Toothy', 'Terror of the Reef', 215, 6, { mouth: 'fangs', side1: 'fins', side3: 'fins', back0: 'sail', tail: 'fluke' }, ['charge', 'charge', 'charge', 'spray'], 'legs', { r: 74, hp: 6500 }) },
  { n: 'Glow Trench', sub: 'It is dark. Something down there is glowing.', pal: ['#0d2350', '#050a20', '#5cf2ff'], R: 1900, flow: [3, 105], mach: ['screw', 'lever', 'lever', 'wheel'], grow: 950, P: 6.3, dark: 1,
    mobs: { wigglet: 4, zoomlet: 4, swarmie: 3, sparkler: 4, lurker: 3, gooper: 2, shellback: 2 }, n0: 31, rocks: 18, kelp: 10, adv: ['guard', 'babies', 'rings'], rare: ['lure', 'bubbler'],
    boss: B('Lady Lantern', 'Queen of the Dark', 250, 3, { mouth: 'fangs', head: 'lure', side0: 'fins', tail: 'fluke' }, ['suck', 'ring', 'charge', 'spawn'], 'battery', { r: 84, hp: 12000, add: 'sparkler' }) },
  { n: 'Hot Vents', sub: 'The sea floor is blowing bubbles. Hot ones.', pal: ['#6a2a35', '#210d24', '#ff9a4d'], R: 1950, flow: [3, 115], mach: ['press', 'press', 'screw', 'wheel', 'lever'], grow: 1000, P: 9.5, vents: 10,
    mobs: { wigglet: 4, zoomlet: 4, emberfin: 4, dartle: 3, shellback: 3, puffle: 3 }, n0: 32, rocks: 22, kelp: 6, adv: ['trapped', 'rival', 'golden'], rare: ['sharder', 'podback'],
    boss: B('Emberback', 'the Walking Volcano', 10, 4, { back0: 'shell', side0: 'plates', side1: 'legs', side2: 'legs', tail: 'club' }, ['mines', 'spray', 'ring', 'charge'], 'comet', { r: 92, hp: 24000, shot: 'ember' }) },
  { n: 'The Purple Bloom', sub: 'Pretty clouds. Do not breathe them in.', pal: ['#5a3a86', '#1c1040', '#d58bff'], R: 2000, flow: [3, 125], mach: ['gears', 'gears', 'screw', 'screw', 'lever'], grow: 1050, P: 14, clouds: 9,
    mobs: { wigglet: 4, zoomlet: 4, mirkle: 4, gooper: 3, swarmie: 3, lurker: 3, spitling: 2 }, n0: 34, rocks: 16, kelp: 18, adv: ['guard', 'babies', 'rival'], rare: ['wings', 'crest'],
    boss: B('Madame Murk', 'Mother of Clouds', 285, 2, { back0: 'moss', side0: 'whiskers', side1: 'whiskers', head: 'crest' }, ['ring', 'spawn', 'mines', 'ring'], 'thirdeye', { r: 94, hp: 38000, add: 'mirkle', shot: 'goo' }) },
  { n: 'Under the Ice', sub: 'Everything is slippery. Wheee!', pal: ['#5fa6cf', '#1b3f74', '#e6fbff'], R: 2050, flow: [3, 130], mach: ['press', 'press', 'wheel', 'gears', 'wheel', 'screw'], grow: 1100, P: 20, ice: 1,
    mobs: { wigglet: 4, zoomlet: 5, frostling: 4, dartle: 3, eelio: 2, swarmie: 3, shellback: 2 }, n0: 35, rocks: 24, kelp: 6, adv: ['rings', 'trapped', 'golden'], rare: ['urchin', 'sail'],
    boss: B('King Frostwhisker', 'Under the Ice', 200, 4, { head: 'horn', mouth: 'megajaw', side0: 'fins', side2: 'fins', tail: 'fluke' }, ['charge', 'spray', 'charge', 'ring'], 'megajaw', { r: 98, hp: 60000, shot: 'shard' }) },
  { n: 'The Sunken Ship', sub: 'Lost treasure, and the ones who guard it.', pal: ['#2f6150', '#0c1f2c', '#ffd75e'], R: 2100, flow: [3, 140], mach: ['gears', 'press', 'gears', 'lever', 'press', 'screw', 'wheel'], grow: 1250, P: 28, zaps: 7,
    mobs: { wigglet: 4, zoomlet: 4, eelio: 4, sparkler: 4, spitling: 3, shellback: 3, lurker: 3 }, n0: 36, rocks: 26, kelp: 12, adv: ['guard', 'guard', 'rival'], rare: ['vacuum', 'gills'],
    boss: B('Captain Zapp', 'and his Lost Ship', 48, 9, { mouth: 'fangs', head: 'crest', back0: 'battery', side1: 'whiskers', side3: 'whiskers', tail: 'whip' }, ['beam', 'charge', 'ring', 'beam'], 'prism', { r: 82, hp: 90000 }) },
  { n: 'The Old Deep', sub: 'The oldest water of all. She is waiting.', pal: ['#301a4e', '#06040f', '#ff7ad9'], R: 2200, flow: [4, 155], mach: ['press', 'gears', 'lever', 'screw', 'wheel', 'press', 'gears', 'lever'], grow: 1300, P: 38, dark: .6, vents: 5, clouds: 4,
    mobs: { zoomlet: 6, wigglet: 4, eelio: 4, emberfin: 3, mirkle: 3, frostling: 3, sparkler: 3, lurker: 2 }, n0: 39, rocks: 22, kelp: 12, adv: ['guard', 'rival', 'trapped'], rare: ['thirdeye', 'comet'],
    boss: B('Grandmother Deep', 'the First of All', 320, 7, { mouth: 'megajaw', head: 'thirdeye', side0: 'wings', side2: 'whiskers', side4: 'claws', back0: 'star', tail: 'comet' }, ['suck', 'beam', 'ring', 'charge', 'spawn', 'mines'], 'star', { r: 118, hp: 130000, add: 'eelio' }) },
];
export const LAND = 4;          // beating this water is the main ending
export function stageInfo(s) {  // after the last water, the endless tides remix earlier ones and keep getting harder
  if (s <= STAGES.length) return STAGES[s - 1];
  const k = s - STAGES.length, b = STAGES[4 + (k * 5 - 5) % 6];
  return { ...b, n: `Endless Tide ${k}`, sub: b.n + ', but wilder.', P: 38 * 1.18 ** k, grow: 600 };
}

export const BODY_COST = [0, 0, 30, 85, 170, 330, 620, 1100];   // price of the 2nd, 3rd... body segment
export const segCap = s => Math.min(7, 1 + s);
export const slotsFor = segs => ['mouth', 'head', ...Array.from({ length: segs }, (_, i) => 'side' + i), ...(segs > 1 ? ['back0'] : []), ...(segs > 3 ? ['back1'] : []), 'tail'];
export const slotType = id => id.replace(/\d/, '');
export function fitOf(slot, segs) { if (slotType(slot) !== 'side') return null; const i = +slot[4]; if (segs === 1) return 'any'; const f = i / (segs - 1); return f < .34 ? 'front' : f > .66 ? 'back' : 'mid'; }
export const fits = (slot, segs, p) => { const f = fitOf(slot, segs); return !!p.fit && (f === 'any' || f === p.fit); };
export const maxLv = s => Math.min(5, 1 + Math.ceil(s / 2));

export const ADV = {
  babies: { n: 'Lost Babies', d: 'Three babies are lost. Lead them back to their mum.', icon: '🐣' },
  golden: { n: 'The Golden Snail', d: 'It is fast and it is shiny. Catch it!', icon: '🐌' },
  rings: { n: 'Bubble Race', d: 'Swim through all the rings before the time runs out.', icon: '⭕' },
  trapped: { n: 'Gentle Giant', d: 'A kind old turtle is stuck. Pop the thorn pods.', icon: '🐢' },
  guard: { n: 'Treasure Clam', d: 'Beat the guards and the clam will open.', icon: '🐚' },
  rival: { n: 'Rival Nest', d: 'Raiders come from here. Break their nest.', icon: '🏴' },
};
export const ROLES = {
  hunter: { n: 'Hunter', icon: '⚔️', d: 'Swims with you and fights' },
  gatherer: { n: 'Gatherer', icon: '🧺', d: 'Brings DNA to the nest' },
  guard: { n: 'Guard', icon: '🛡️', d: 'Protects the nest' },
};
