// Drool Defenders: the rules. No drawing or sound here, so robots can play it in tests.
// x is in tiles, 0..9 from the good teeth to the rotten side. Rows start at 0; there are 5 unless the player picks more. Time is in seconds.
export const COLS = 9, ROWS = 5, MIN_ROWS = 3, MAX_ROWS = 10, STEP = 1 / 60, DROOL = 25;
export const TEAM = {
  molar:   { name: 'Captain Molar', cost: 100, hp: 300, cd: 4, blurb: 'Spits bubbles. Calls it a superpower.' },
  gland:   { name: 'Drool Gland', cost: 50, hp: 250, cd: 4, blurb: 'Makes drool. Is not sorry.' },
  shield:  { name: 'Shiny Shield', cost: 75, hp: 2200, cd: 11, blurb: 'So shiny that enemies stop to look at themselves.' },
  ray:     { name: 'Ray', cost: 150, hp: 300, cd: 6, blurb: 'Fries every germ in the lane. Candy gets a nasty sunburn.' },
  squirt:  { name: 'Squirt', cost: 150, hp: 300, cd: 6, blurb: 'Tiny guy. Huge hose. Melts CANDY.' },
  gum:     { name: 'Bubbles', cost: 100, hp: 500, cd: 9, blurb: 'Sticky. Floats enemies away in a bubble.' },
  fairy:   { name: 'Tooth Fairy', cost: 200, hp: 300, cd: 16, blurb: 'Tap any enemy and she will BONK it. Needs coffee.' },
  mirror:  { name: 'Mirror Mia', cost: 75, hp: 600, cd: 8, blurb: 'Bounces goo and snow back. Splits Ray\'s beam into three lanes.' },
  pick:    { name: 'Nick the Pick', cost: 125, hp: 450, cd: 6, blurb: 'Stabs very fast, very close. Double trouble for hard candy.' },
  slurp:   { name: 'Mister Slurp', cost: 125, hp: 450, cd: 8, blurb: 'Slurps up small enemies whole. Collects drool nearby.' },
  dentist: { name: 'The Dentist', cost: 0, cd: 0, blurb: 'Once per stage. Pick a lane. Everybody screams.' },
};
export const GANG = {
  bear:    { name: 'Gummy Bear', type: 'candy', hp: 260, speed: .22, bite: 60, blurb: 'Stretchy, grumpy, tastes like cherry.' },
  chain:   { name: 'Germ Chain', type: 'germ', hp: 100, speed: .22, bite: 60, blurb: 'Three germs. Pop one and the rest PANIC faster.' },
  gumball: { name: 'Gumball', type: 'candy', hp: 230, speed: .62, bite: 60, blurb: 'Rolls first. Thinks later.' },
  slime:   { name: 'Slime Germ', type: 'germ', hp: 260, speed: .24, bite: 50, blurb: 'Throws goo. The bucket is never empty. Why?' },
  toffee:  { name: 'Toffee Blob', type: 'candy', hp: 300, speed: .3, bite: 60, blurb: 'Hugs your team in the face. Will not let go.' },
  cane:    { name: 'Candy Cane', type: 'candy', hp: 280, speed: .27, bite: 60, blurb: 'Hooks your front guy and yoinks him.' },
  pop:     { name: 'Brainfreeze Pop', type: 'candy', hp: 300, speed: .23, bite: 50, blurb: 'So cold that everyone near him works in slow motion.' },
  cone:    { name: 'Snow Cone', type: 'candy', hp: 240, speed: .25, bite: 50, blurb: 'Throws snowballs that freeze your team solid.' },
  rred:    { name: 'Rainbow Rascals', type: 'candy', hp: 55, speed: .5, bite: 40, blurb: 'Red runs, green splits, yellow goes BOOM.' },
  rgreen:  { name: 'Green Rascal', type: 'candy', hp: 70, speed: .33, bite: 40 },
  ryellow: { name: 'Yellow Rascal', type: 'candy', hp: 70, speed: .33, bite: 40 },
  jaw:     { name: 'THE JAWBREAKER', type: 'candy', hp: 900, speed: .062, bite: 260, blurb: 'Five layers of angry. Nobody has ever finished him.' },
};
const w = (at, list, rush = false) => ({ at, list: list.split(' '), rush });
export const STAGES = [
  { name: 'First Bite', tough: 1.2, drool: 150, team: ['molar', 'gland', 'shield'], fresh: ['molar', 'gland', 'shield', 'bear', 'chain'],
    waves: [w(20, 'bear'), w(35, 'bear'), w(50, 'chain'), w(66, 'bear bear'), w(84, 'chain bear'), w(102, 'bear chain bear'), w(128, 'bear bear chain bear chain bear', true)] },
  { name: 'Light and Water', tough: 1.2, bubble: .75, drool: 200, team: ['molar', 'gland', 'shield', 'ray', 'squirt'], fresh: ['ray', 'squirt', 'gumball', 'slime'],
    waves: [w(20, 'bear'), w(36, 'chain'), w(52, 'gumball bear'), w(70, 'slime'), w(86, 'chain gumball'), w(104, 'rider slime'), w(122, 'gumball gumball chain'), w(148, 'rider slime chain gumball bear chain gumball rider', true)] },
  { name: 'Sticky Situation', tough: 1.6, bubble: .66, drool: 225, team: ['molar', 'gland', 'shield', 'ray', 'squirt', 'gum'], fresh: ['gum', 'toffee', 'cane', 'pop'],
    waves: [w(20, 'bear'), w(35, 'chain'), w(50, 'toffee'), w(66, 'cane chain'), w(84, 'pop slime'), w(102, 'toffee rider'), w(120, 'pop chain toffee'), w(138, 'slime rider gumball'), w(164, 'toffee cane chain rider slime pop cane gumball chain', true)] },
  { name: 'Taste the Rascals', tough: 1.6, bubble: .64, drool: 250, team: ['molar', 'gland', 'shield', 'ray', 'squirt', 'gum', 'fairy'], fresh: ['fairy', 'rred', 'cone'],
    waves: [w(20, 'bear'), w(34, 'chain chain'), w(50, 'rascals'), w(68, 'cane slime'), w(86, 'rascals cone'), w(104, 'rider chain gumball'), w(122, 'rascals cane slime'), w(142, 'rider cone pop chain'), w(168, 'rascals rider chain slime rascals cane cone chain rascals', true)] },
  { name: 'The Jawbreaker', tough: 1.75, bubble: .62, drool: 300, team: ['molar', 'gland', 'shield', 'ray', 'squirt', 'gum', 'fairy', 'dentist'], fresh: ['dentist', 'jaw'],
    waves: [w(20, 'chain'), w(34, 'bear gumball'), w(50, 'rider slime'), w(68, 'cane chain rascals'), w(88, 'toffee rider chain'), w(112, 'jaw', true), w(128, 'chain'), w(144, 'pop chain'), w(162, 'rider'), w(180, 'slime cone'), w(200, 'rascals chain'), w(222, 'rider toffee')] },
];
export const APPLE_BOSS = 500, DROP_LIFE = 11, LUMP_LIFE = 14, RUSH = 5.5, NAP = 4, BURN = 3; // sunburned candy takes 30% more damage from everyone else
const TWIN = { rider: 'bear' }, PACK = ['rred', 'rgreen', 'ryellow', 'rred', 'rgreen'];
function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
// Lost? Next time there is more drool, and the Sugar Gang is a bit softer.
export const withHelp = (s, losses) => !losses ? s : { ...s, drool: s.drool + 50 * Math.min(losses, 3), soft: 1 + .22 * Math.min(losses, 3) };


// More lanes: more enemies in every wave, but also more drool and faster cards, so it is busier rather than unfair.
export function withLanes(s, rows) {
  if (rows === (s.rows || ROWS)) return s; const k = rows / ROWS;
  return { ...s, rows, drool: Math.round(s.drool * k / 25) * 25, waves: s.waves.map(v => { const extra = v.list.filter(q => q !== 'jaw'), n = Math.round(extra.length * (k - 1) * .9); return { ...v, list: [...v.list, ...Array.from({ length: Math.max(0, n) }, (_, i) => extra[i % extra.length])] }; }) };
}
// Friends and boosts earned at the Flossing University. Each class gives one of each.
export const CLASSES = { brush: { friend: 'mirror', boost: 'Tough Gums: your whole team can take 20% more' }, floss: { friend: 'pick', boost: 'Quick Hands: cards are ready 20% sooner' }, rinse: { friend: 'slurp', boost: 'Fresh Start: 75 extra drool every game' } };
export const withSchool = (s, friends, boosts) => ({ ...s, team: [...s.team.filter(k => k !== 'dentist' && !friends.includes(k)), ...friends, ...(s.team.includes('dentist') ? ['dentist'] : [])], drool: s.drool + (boosts.includes('rinse') ? 75 : 0), hardy: boosts.includes('brush') ? 1.2 : 1, quick: boosts.includes('floss') ? .8 : 1 });
// Freestyle: everybody is here, and it only stops when you do.
export const MOODS = [{ name: 'Chill', tough: 1.05, grow: .045, more: .7 }, { name: 'Normal', tough: 1.3, grow: .06, more: .9 }, { name: 'Bananas', tough: 1.6, grow: .08, more: 1.2 }];
export const freestyle = (rows, mood = 1) => ({ name: 'Freestyle', endless: true, mood, rows, drool: Math.round(12 * rows / ROWS) * 25, bubble: .68, tough: MOODS[mood].tough, team: Object.keys(TEAM), fresh: [], waves: [] });
const COSTS = [['bear', 1, 1], ['chain', 1.2, 1], ['gumball', 1.2, 2], ['slime', 1.4, 3], ['rider', 1.8, 4], ['toffee', 1.5, 5], ['pop', 1.5, 5], ['cane', 1.5, 6], ['cone', 1.6, 7], ['rascals', 2.4, 8]]; // enemy, size, first wave

export class Sim {
  constructor(stage, seed = 1) {
    this.stage = stage; this.rows = stage.rows || ROWS; this.plan = [...stage.waves]; this.grit = 1; this.rand = rng(seed); this.t = 0; this.waveClock = 0; this.nextWave = 0; this.queue = []; this.bag = []; this.status = 'play'; this.drool = stage.drool; this.nextId = 1;
    this.team = []; this.foes = []; this.shots = []; this.goo = []; this.drops = []; this.lumps = []; this.puddles = [];
    this.apples = Array.from({ length: this.rows }, (_, row) => ({ row, x: -.55, state: 'ready' }));
    this.cooldown = Object.fromEntries(stage.team.map(k => [k, 0])); this.dentistLeft = stage.team.includes('dentist') ? 1 : 0;
    this.drip = 0; this.skyClock = 4; this.lemonClock = 38; this.events = []; this.warned = 0;
    this.stats = { lost: 0, apples: 0, beaten: 0, collected: 0, placed: 0 }; this.total = stage.waves.reduce((n, v) => n + v.list.reduce((m, k) => m + (k === 'rascals' ? PACK.length : 1), 0), 0); this.arrived = 0;
  }
  emit(type, d = {}) { this.events.push({ type, ...d }); }
  between(a, b) { return a + this.rand() * (b - a); }
  at(row, col) { return this.team.find(p => p.row === row && p.col === col); }
  get lastWave() { return !this.stage.endless && this.nextWave >= this.plan.length; }
  get boss() { return this.foes.find(f => f.kind === 'jaw'); }
  get progress() { if (this.stage.endless) return (this.nextWave % 10) / 10; return Math.min(1, Math.max(0, (this.arrived - this.foes.length * .6) / this.total)); }

  // ---- what the player can do. '' means it worked, anything else is the reason it did not.
  whyNot(kind, row, col) {
    if (this.status !== 'play') return 'over'; if (!(kind in this.cooldown)) return 'locked';
    if (kind === 'dentist') return this.dentistLeft ? '' : 'used';
    if (this.drool < TEAM[kind].cost) return 'drool'; if (this.cooldown[kind] > 0) return 'wait'; if (row === undefined) return '';
    if (!(row >= 0 && row < this.rows && col >= 0 && col < COLS)) return 'place'; return this.at(row, col) ? 'full' : '';
  }
  place(kind, row, col) {
    if (kind === 'dentist') return this.dentist(row);
    const no = this.whyNot(kind, row, col); if (no) return no;
    this.drool -= TEAM[kind].cost; this.cooldown[kind] = TEAM[kind].cd * (this.stage.quick || 1) * ROWS / Math.max(ROWS, this.rows); this.stats.placed++;
    this.team.push({ id: this.nextId++, kind, row, col, hp: TEAM[kind].hp * (this.stage.hardy || 1), maxHp: TEAM[kind].hp * (this.stage.hardy || 1), age: 0, bitten: 9, act: 9, shine: 0, stun: 0, ice: 0, cold: false, jam: 0, slide: 9, from: col, bonks: 0, brk: 0, fly: 0, idle: 0,
      timer: { gland: 5, molar: .4, ray: .6, squirt: .6, gum: 4, fairy: .8, mirror: 3, pick: .4, slurp: 2 }[kind] ?? 0 });
    this.emit('place', { kind, row, col }); return '';
  }
  scoop(row, col) { const p = this.at(row, col); if (!p) return 'empty'; this.team = this.team.filter(q => q !== p); this.emit('scoop', { row, col }); return ''; }
  collect(id) {
    const i = this.drops.findIndex(d => d.id === id); if (i < 0 || this.status !== 'play') return false;
    const [d] = this.drops.splice(i, 1), v = d.lemon ? 100 : DROOL; this.drool += v; this.stats.collected++; this.emit('collect', { x: d.x, y: d.y, v, lemon: d.lemon }); return true;
  }
  flick(id) { const l = this.lumps.find(q => q.id === id); if (!l || this.status !== 'play') return false; this.lumps = this.lumps.filter(q => q !== l); this.emit('flick', { row: l.row, x: l.x }); return true; }
  bonk(id) { // send the Tooth Fairy
    const f = this.foes.find(q => q.id === id && q.hp > 0), p = this.team.find(q => q.kind === 'fairy' && !q.brk && !q.fly && q.timer <= 0 && !q.jam && q.stun <= 0); if (!f || !p) return 'busy';
    p.fly = .001; p.target = f.id; p.idle = 0; this.emit('fly', { row: p.row, col: p.col }); return '';
  }
  dentist(row) {
    if (this.status !== 'play' || !this.dentistLeft) return 'used'; if (!(row >= 0 && row < this.rows)) return 'place'; this.dentistLeft--;
    for (const p of this.team) if (p.row === row) { p.hp = p.maxHp; p.shine = 900; p.jam = 0; }
    for (const f of this.foes) { if (f.stuck) f.stuck = 0; if (f.kind === 'jaw') { f.state = 'stun'; f.timer = 3; } else if (f.state !== 'bubble') { f.state = 'flee'; f.timer = 2.4; } }
    this.emit('dentist', { row }); return '';
  }
  addLane() { // Freestyle only: one more lane at the bottom, with a fresh apple and some drool to fill it
    if (!this.stage.endless || this.status !== 'play' || this.rows >= MAX_ROWS) return false; this.apples.push({ row: this.rows, x: -.55, state: 'ready' }); this.rows++; this.bag = []; this.drool += 150; this.emit('lane', { row: this.rows - 1 }); return true;
  }
  stars() { return this.status !== 'won' ? 0 : 1 + (this.stats.apples === 0) + (this.stats.lost <= 3); }

  step(dt = STEP) {
    if (this.status !== 'play') return; this.t += dt; for (const k in this.cooldown) this.cooldown[k] = Math.max(0, this.cooldown[k] - dt);
    this.supplies(dt); this.waves(dt); for (const p of this.team) this.stepTeam(p, dt); this.stepShots(dt); for (const f of [...this.foes]) this.stepFoe(f, dt); this.stepApples(dt);
    const only = this.lastWave && !this.queue.length && this.foes.length === 1 && this.foes[0].kind !== 'jaw' && this.foes[0]; this.tail = only ? (this.tail || 0) + dt : 0; if (only && this.tail > 45 && only.hp > 0) { only.hp = 0; only.cause = 'full'; } // the very last one can't sit behind your team eating forever
    this.sweep();
    if (this.status === 'play' && !this.foes.length && !this.queue.length && (this.lastWave || this.bossBeaten)) { this.status = 'won'; this.emit('won'); }
  }
  addDrop(x, y, from, lemon = false) { this.drops.push({ id: this.nextId++, x, y, age: 0, from, lemon }); this.emit('drop', { from, lemon }); }
  supplies(dt) {
    const k = Math.max(1, this.rows / ROWS); if ((this.drip += dt * k) >= 7) { this.drip = 0; this.drool += DROOL; this.emit('drip'); }
    if ((this.skyClock -= dt * k) <= 0) { this.skyClock = 8; this.addDrop(this.between(1, 8), this.between(.6, this.rows - .4), 'sky'); }
    if ((this.lemonClock -= dt) <= 0) { this.lemonClock = 45; this.addDrop(this.between(2, 7), this.between(1, this.rows - 1), 'sky', true); }
    for (const d of this.drops) d.age += dt; this.drops = this.drops.filter(d => d.age < DROP_LIFE);
    for (const l of this.lumps) l.age += dt; this.lumps = this.lumps.filter(l => l.age < LUMP_LIFE);
    for (const q of this.puddles) { q.age += dt; const p = this.at(q.row, q.col); if (p && p.kind !== 'shield' && p.kind !== 'gum') this.harm(p, 7 * dt, 'goo'); } this.puddles = this.puddles.filter(q => q.age < 6);
  }
  waves(dt) {
    this.waveClock += dt; if (this.stage.endless) while (this.plan.length <= this.nextWave) this.plan.push(this.invent(this.plan.length + 1)); const next = this.plan[this.nextWave];
    if (next && !this.bossBeaten && this.foes.length + this.queue.length < 90) {
      if (this.nextWave > 0 && !this.queue.length && !this.foes.length) this.waveClock = Math.max(this.waveClock, next.at - 4); // no dull waiting
      if (next.rush && this.warned <= this.nextWave && this.waveClock >= next.at - 4) { this.warned = this.nextWave + 1; this.emit('storm', { boss: next.list[0] === 'jaw' }); }
      if (this.waveClock >= next.at) { this.nextWave++; let i = 0; for (const k of next.list) { const t = i++ * (next.rush ? 1.7 : 2.2) * ROWS / Math.max(ROWS, this.rows) / (this.stage.endless ? 1 + this.nextWave * .02 : 1) + this.between(0, .8); if (k === 'rascals') { const row = this.lane(); PACK.forEach((r, n) => this.queue.push({ kind: r, wait: t + n * .55, row: n % 5 < 3 ? row : (row + 1) % this.rows })); } else this.queue.push({ kind: k, wait: t }); } this.grit = this.stage.endless ? (1 + MOODS[this.stage.mood].grow) ** Math.max(0, this.nextWave - 3) : 1; this.emit('wave', { n: this.nextWave }); }
    }
    for (const q of this.queue) if ((q.wait -= dt) <= 0) this.spawn(q.kind, q.row); this.queue = this.queue.filter(q => q.wait > 0);
  }
  invent(n) { // make up wave n: every 5th is a Sugar Storm, every 10th brings the Jawbreaker
    const last = this.plan.at(-1), storm = n % 5 === 0, boss = n % 10 === 0, pool = COSTS.filter(c => n >= c[2]); let left = (1 + n * .55) * MOODS[this.stage.mood].more * (this.rows / ROWS) * (storm ? 1.7 : 1) * (boss ? .5 : 1); const list = boss ? ['jaw', ...(n >= 20 && this.rows >= 6 ? ['jaw'] : [])] : [];
    if (n > 6 && !boss && n % 5 === 3) { const c = pool[Math.floor(this.rand() * pool.length)]; do { list.push(c[0]); left -= c[1]; } while (left > 0); } // now and then, a whole wave of one kind
    else do { const c = pool[Math.floor(this.rand() * pool.length)]; list.push(c[0]); left -= c[1]; } while (left > .4 && list.length < 60);
    return { at: (last ? last.at : 4) + Math.max(13, 18 - n * .25) + (last?.rush ? 8 : 0), list, rush: storm };
  }
  lane() { if (!this.bag.length) { this.bag = Array.from({ length: this.rows }, (_, i) => i); for (let i = this.rows - 1; i > 0; i--) { const j = Math.floor(this.rand() * (i + 1)); [this.bag[i], this.bag[j]] = [this.bag[j], this.bag[i]]; } } return this.bag.pop(); }
  spawn(name, row, x = 9.6, o = {}) {
    const kind = TWIN[name] || name, d = GANG[kind]; if (row === undefined) row = kind === 'jaw' ? this.bossRow() : this.lane();
    const f = { id: this.nextId++, kind, type: d.type, row, x, hp: d.hp, maxHp: d.hp, state: 'walk', timer: 0, age: 0, hit: 9, walked: this.rand(), eating: false, rush: 0, nap: 0, slow: false, floats: 0, admired: false, stuck: 0, act: 9, burn: 0, small: false, n: kind === 'chain' ? 3 : 1, rider: name === 'rider' ? 130 : 0, cd: this.between(1, 2.5), rolled: kind !== 'gumball', layer: 0, ...o };
    if (kind === 'jaw') f.cd = 6; this.foes.push(f); if (!o.extra) this.arrived++; this.emit('spawn', { id: f.id, kind, row, rider: !!f.rider }); return f;
  }
  bossRow() { const mid = Math.floor(this.rows / 2), other = this.boss; if (!other && !(this.stage.endless && this.nextWave >= 20 && this.rows >= 6)) return mid; return other ? (other.row < mid ? this.rows - 2 : 1) : 1; }
  covers(f, row) { return f.kind === 'jaw' ? Math.abs(row - f.row) <= 1 : f.row === row; }
  front(row, x) { let best = null; for (const p of this.team) if (p.row === row && p.hp > 0 && p.col + .5 < x + .4 && (!best || p.col > best.col)) best = p; return best; }
  harm(p, dmg, cause) {
    if (p.hp <= 0) return; if (p.shine > 0) { p.shine -= dmg; return; }
    p.hp -= dmg; if (cause !== 'goo') p.bitten = 0; if (p.hp <= 0) { this.stats.lost++; this.emit('lost1', { kind: p.kind, row: p.row, col: p.col }); }
  }
  stepTeam(p, dt) {
    p.age += dt; p.bitten += dt; p.act += dt; p.slide += dt; p.stun = Math.max(0, p.stun - dt); p.ice = p.shine > 0 ? 0 : Math.max(0, p.ice - dt); if (p.hp <= 0) return;
    p.cold = p.kind !== 'shield' && p.kind !== 'ray' && p.shine <= 0 && this.foes.some(f => f.kind === 'pop' && f.hp > 0 && Math.abs(f.row - p.row) <= 1 && Math.abs(f.x - p.col - .5) < 2.1); if (p.cold) dt *= .5; // brr
    p.jam = this.foes.some(f => f.stuck === p.id && f.hp > 0); if (p.stun > 0 || p.ice > 0) return;
    if (p.kind === 'fairy') return this.stepFairy(p, dt);
    if (p.jam) return; p.timer -= dt; const cx = p.col + .5, ahead = f => f.hp > 0 && this.covers(f, p.row) && f.x > cx - .25 && f.x < 9.35;
    if (p.kind === 'gland' && p.timer <= 0) { p.timer = 9; p.act = 0; this.addDrop(cx + this.between(-.25, .25), p.row + .75, 'gland'); }
    if (p.kind === 'molar' && p.timer <= 0 && this.foes.some(ahead)) { p.timer = 1.35; p.act = 0; this.shots.push({ id: this.nextId++, row: p.row, x: cx + .45 }); this.emit('spit', { row: p.row, col: p.col }); }
    if (p.kind === 'ray' && p.timer <= 0 && this.foes.some(ahead)) {
      p.timer = 1.7; p.act = 0; this.emit('beam', { row: p.row, col: p.col }); 
      const m = this.team.filter(q => q.kind === 'mirror' && q.row === p.row && q.col > p.col && q.hp > 0 && !q.jam).sort((a, b) => a.col - b.col)[0], also = m ? [p.row - 1, p.row + 1].filter(q => q >= 0 && q < this.rows) : []; if (m) { m.act = 0; for (const row of also) this.emit('beam', { row, col: m.col, split: true }); }
      for (const f of this.foes) if (ahead(f) || (f.hp > 0 && also.some(q => this.covers(f, q)) && f.x > m.col + .5 && f.x < 9.35)) { this.hurt(f, f.type === 'germ' || f.rider > 0 ? 62 : f.kind === 'pop' || f.kind === 'cone' ? 48 : 14, 'light'); if (f.type === 'candy') { if (f.burn <= 0 && f.rider <= 0) this.emit('sunburn', { id: f.id, row: f.row, x: f.x }); f.burn = BURN; } }
    }
    if (p.kind === 'squirt' && p.timer <= 0) {
      const inJet = f => ahead(f) && f.x < cx + 4.6;
      const friend = this.foes.some(f => f.stuck && f.row === p.row && f.x > cx && f.x < cx + 4.6);
      if (friend || this.foes.some(inJet) || this.lumps.some(l => l.row === p.row && l.x > cx && l.x < cx + 4.6)) {
        p.timer = 1.7; p.act = 0; this.emit('jet', { row: p.row, col: p.col }); this.lumps = this.lumps.filter(l => !(l.row === p.row && l.x > cx && l.x < cx + 4.6));
        for (const f of this.foes) if (inJet(f)) { if (f.stuck) { f.stuck = 0; f.state = 'stun'; f.timer = 1.2; f.x = Math.min(9.4, f.x + 1.1); this.emit('unstuck', { id: f.id, row: f.row, x: f.x }); } else if (f.kind !== 'jaw' && f.state !== 'bubble') f.x = Math.min(9.4, f.x + .16); this.hurt(f, 36, 'water'); }
      }
    }
    if (p.kind === 'mirror' && p.timer <= 0) { const f = this.foes.filter(f => ahead(f) && f.x < cx + 4 && f.kind !== 'jaw' && f.state === 'walk' && !f.stuck && !f.nap).sort((a, b) => a.x - b.x)[0]; if (f) { p.timer = 8; p.act = 0; f.state = 'stun'; f.timer = 1.6; this.emit('dazzle', { id: f.id, row: f.row, x: f.x }); } }
    if (p.kind === 'pick' && p.timer <= 0) {
      const f = this.foes.filter(f => ahead(f) && f.x < cx + (f.kind === 'jaw' ? 2.3 : 1.55) && f.state !== 'bubble').sort((a, b) => a.x - b.x)[0];
      if (f) { p.timer = .6; p.act = 0; this.emit('stab', { row: f.row, x: f.x }); if (f.stuck) { f.stuck = 0; f.state = 'stun'; f.timer = 1; f.x = Math.min(9.4, f.x + .8); this.emit('unstuck', { id: f.id, row: f.row, x: f.x }); } this.hurt(f, ['gumball', 'jaw', 'pop', 'cane', 'cone'].includes(f.kind) ? 64 : 34, 'pick'); }
    }
    if (p.kind === 'slurp') {
      for (const d of [...this.drops]) if (d.age > .9 && Math.abs(d.x - cx) < 1.6 && Math.abs(d.y - p.row - .5) < 1.2) this.collect(d.id);
      if (p.timer <= 0) { const total = f => f.hp + (f.n - 1) * f.maxHp + f.rider, f = this.foes.filter(f => ahead(f) && f.x < cx + 3.4 && f.kind !== 'jaw' && f.state !== 'bubble').sort((a, b) => total(a) - total(b))[0], l = this.lumps.find(l => l.row === p.row && l.x > cx && l.x < cx + 3.4);
        if (l) { this.lumps = this.lumps.filter(q => q !== l); p.timer = 1.2; p.act = 0; this.emit('slurp', { row: p.row, x: l.x }); }
        else if (f) { p.timer = 6; p.act = 0; this.emit('slurp', { row: f.row, x: f.x, kind: f.kind }); if (total(f) <= 170) { f.hp = 0; f.n = 1; f.rider = 0; f.cause = 'slurp'; } else { this.hurt(f, 130, 'slurp'); f.x = Math.max(cx + .8, f.x - .3); } } }
    }
    if (p.kind === 'gum') {
      this.puddles = this.puddles.filter(q => Math.abs(q.row - p.row) > 1 || Math.abs(q.col - p.col) > 1);
      if (p.timer <= 0) { const f = this.foes.filter(f => ahead(f) && f.x < cx + 3 && f.kind !== 'jaw' && f.state !== 'bubble' && f.floats < 2).sort((a, b) => a.x - b.x)[0]; if (f) { p.timer = 12; p.act = 0; f.floats++; f.stuck = 0; f.state = 'bubble'; f.timer = 3.2; f.eating = false; this.emit('float', { id: f.id, row: p.row, col: p.col }); this.addDrop(cx, p.row + .75, 'gland'); } }
    }
  }
  stepFairy(p, dt) {
    if (p.brk > 0) { p.brk = Math.max(0, p.brk - dt); if (!p.brk) { p.bonks = 0; p.timer = .3; } return; }
    if (p.fly > 0) {
      p.fly += dt; const f = this.foes.find(q => q.id === p.target);
      if (!p.done && p.fly >= .45) {
        p.done = true; p.act = 0;
        if (f && f.hp > 0) { this.emit('bonk', { id: f.id, row: f.row, x: f.x }); for (const e of this.foes) { const d = Math.hypot(e.x - f.x, e.row - f.row); if (e !== f && d > 1.4) continue; const before = e.hp > 0; this.hurt(e, e === f ? 240 : 80, 'wand'); if (e.kind !== 'jaw' && !e.small) { e.small = true; e.hp *= .75; } if (before && e.hp <= 0) { this.drool += 15; this.emit('coin', { row: e.row, x: e.x }); } } }
      }
      if (p.fly >= .95) { p.fly = 0; p.done = false; p.timer = .7; if (++p.bonks >= 3) { p.brk = 11; this.emit('coffee', { row: p.row, col: p.col }); } } return;
    }
    if (p.jam) return; p.timer -= dt; p.idle += dt; if (p.idle > 4.5) { const f = this.foes.filter(f => f.hp > 0 && f.x < 8.6).sort((a, b) => (b.hp - b.x * 20) - (a.hp - a.x * 20))[0]; if (f) this.bonk(f.id); }
  }
  stepShots(dt) {
    for (const s of this.shots) {
      s.x += 5.4 * dt; let best = null; for (const f of this.foes) if (f.hp > 0 && f.state !== 'bubble' && this.covers(f, s.row) && Math.abs(f.x - s.x) < (f.kind === 'jaw' ? 1 : .38) && (!best || f.x < best.x)) best = f;
      if (best) { s.gone = true; this.emit('pop', { row: s.row, x: s.x }); this.hurt(best, s.back ? 70 : 20, s.back ? 'back' : 'bubble'); }
    }
    this.shots = this.shots.filter(s => !s.gone && s.x < 9.7);
    for (const g of this.goo) { g.x -= 3.6 * dt; const p = this.team.find(p => p.row === g.row && p.hp > 0 && Math.abs(p.col + .5 - g.x) < .35); if (p) { g.gone = true; if (p.kind === 'mirror' && !p.ice) { p.act = 0; this.shots.push({ id: this.nextId++, row: g.row, x: p.col + .95, back: g.ice ? 'ice' : 'goo' }); this.emit('reflect', { row: g.row, col: p.col }); } else if (g.ice && (p.kind === 'ray' || p.kind === 'shield' || p.shine > 0)) this.emit('fizzle', { row: g.row, col: p.col }); else if (g.ice) { p.ice = 2.6; this.harm(p, 15, 'spit'); this.emit('frozen', { row: g.row, col: p.col }); } else if (p.kind === 'shield' || p.shine > 0) this.emit('slide', { row: g.row, col: p.col }); else { this.harm(p, 42, 'spit'); this.puddles.push({ row: p.row, col: p.col, age: 0 }); this.emit('gooed', { row: g.row, col: p.col }); } } }
    this.goo = this.goo.filter(g => !g.gone && g.x > -.6);
  }
  hurt(f, dmg, cause) {
    if (f.hp <= 0) return; dmg *= (this.stage.soft || 1) / (this.stage.tough || 1) / this.grit; if (cause === 'bubble' && this.stage.bubble) dmg *= this.stage.bubble * (f.type === 'germ' ? .7 : 1); if (f.nap > 0) dmg *= 2;
    if (cause === 'light') { if (f.rider > 0) { f.rider -= dmg; f.hit = 0; if (f.rider <= 0) this.emit('riderpop', { row: f.row, x: f.x }); return; } } else if (f.burn > 0) dmg *= 1.3;
    if (cause === 'water') dmg *= f.type === 'candy' ? 1.6 : .35;
    f.hit = 0; f.cause = cause; f.hp -= dmg;
    while (f.kind === 'chain' && f.hp <= 0 && f.n > 1) { f.n--; f.hp += f.maxHp; this.emit('link', { id: f.id, row: f.row, x: f.x + f.n * .5 }); }
    if (f.kind === 'jaw' && f.hp <= 0 && f.layer < 4) { f.layer++; f.hp = f.maxHp = f.layer === 4 ? 500 : 900; f.state = 'stun'; f.timer = 2.2; f.x = Math.min(8.1, f.x + .7); f.cd = 5; this.emit('crack', { layer: f.layer, row: f.row, x: f.x }); for (let i = 0; i < 3; i++) this.addDrop(Math.max(.6, f.x - 1 - i * .7), f.row + this.between(-.6, 1.4), 'gland'); }
  }
  pace(f) {
    let v = GANG[f.kind].speed; if (f.kind === 'chain') v += (3 - f.n) * .09; if (f.kind === 'gumball' && f.rolled) v = .28; if (f.kind === 'jaw' && f.layer === 4) v = .16; if (f.small) v *= .8; if (f.rush > 0) v *= 2.3;
    f.slow = this.team.some(p => p.kind === 'gum' && p.row === f.row && f.x > p.col && f.x < p.col + 2.7); return f.slow ? v * (f.kind === 'jaw' ? .8 : .5) : v;
  }
  stepFoe(f, dt) {
    f.age += dt; f.hit += dt; f.act += dt; f.burn = Math.max(0, f.burn - dt); f.eating = false; if (f.hp <= 0) return;
    if (f.stuck) { const p = this.team.find(q => q.id === f.stuck && q.hp > 0); if (p) { f.x = p.col + .62; this.harm(p, 16 * dt, 'hug'); f.hp -= 12 * dt; f.cause = 'hug'; return; } f.stuck = 0; }
    if (f.nap > 0) { f.nap -= dt; return; }
    if (f.rush > 0 && (f.rush -= dt) <= 0) { f.rush = 0; f.nap = NAP; this.emit('nap', { id: f.id, row: f.row, x: f.x }); return; }
    if (f.state !== 'walk') {
      f.timer -= dt; if (f.state === 'flee') f.x = Math.min(9.6, f.x + 1 * dt); if (f.state === 'bubble') f.x = Math.min(9.4, f.x + 1.15 * dt); if (f.state === 'bounce') f.x = Math.min(9.5, f.x + 2.2 * dt); if (f.state === 'charge') this.crush(f, dt, .55);
      if (f.timer <= 0) { if (f.state === 'bubble') { f.state = 'stun'; f.timer = .8; this.emit('unbubble', { row: f.row, x: f.x }); } else f.state = 'walk'; } return;
    }
    if (f.kind === 'jaw') return this.stepBoss(f, dt);
    if (f.type === 'germ' && !f.rush) { const l = this.lumps.find(l => l.row === f.row && Math.abs(l.x - f.x) < .4); if (l) { this.lumps = this.lumps.filter(q => q !== l); f.rush = RUSH; this.emit('rush', { id: f.id, row: f.row, x: f.x }); } }
    const p = this.front(f.row, f.x), gap = p ? f.x - p.col - .5 : 99;
    if (f.kind === 'cane' && p && gap > .9 && gap < 2.8 && (f.cd -= dt) <= 0) {
      f.cd = 7; f.act = 0; f.state = 'hook'; f.timer = .9; if (p.kind === 'shield') { this.emit('squeak', { row: f.row, col: p.col }); return; } if (p.kind === 'fairy') { this.emit('miss', { row: f.row, col: p.col }); return; }
      const to = Math.max(p.col, Math.min(COLS - 1, Math.floor(f.x - .75))); if (to > p.col && !this.at(p.row, to)) { p.from = p.col; p.col = to; p.slide = 0; this.emit('yoink', { row: f.row, col: to }); } else this.harm(p, 70, 'hook'); return;
    }
    if ((f.kind === 'slime' || f.kind === 'cone') && p && p.kind !== 'shield' && gap < 3.8 && gap > .72 && !f.rush) { if ((f.cd -= dt) <= 0) { f.cd = f.kind === 'cone' ? 3.6 : 2.8; f.act = 0; f.thrown = (f.thrown || 0) + 1; this.goo.push({ id: this.nextId++, row: f.row, x: f.x - .3, ice: f.kind === 'cone' }); this.emit('throw', { row: f.row, x: f.x }); } if (gap < 3 && f.x < 9 && (f.thrown || 0) < 8) return; } // after a while he gets bored and walks over
    if (p && gap < .74 && gap > -.42) {
      if (p.kind === 'shield' && !f.admired && !f.rush) { f.admired = true; f.state = 'admire'; f.timer = 3.4; this.emit('admire', { id: f.id, row: f.row, x: f.x }); return; }
      if (f.kind === 'gumball' && !f.rolled) { f.rolled = true; f.state = 'bounce'; f.timer = .8; this.harm(p, 130, 'roll'); this.emit('bounce', { row: f.row, x: f.x }); return; }
      if (f.kind === 'toffee' && p.kind !== 'shield' && !p.shine && !this.foes.some(q => q.stuck === p.id)) { f.stuck = p.id; this.emit('hug', { id: f.id, row: f.row, col: p.col }); return; }
      if (f.kind === 'ryellow') { f.hp = 0; f.cause = 'self'; return; }
      f.eating = true; this.harm(p, GANG[f.kind].bite * dt * (f.rush ? 2.2 : 1), 'bite'); return;
    }
    const v = this.pace(f); f.x -= v * dt; f.walked += v * dt;
  }
  crush(f, dt, v) {
    let blocked = null; for (const p of this.team) if (p.hp > 0 && Math.abs(p.row - f.row) <= 1 && f.x - p.col - .5 < 1.25 && f.x - p.col - .5 > -.8) { this.harm(p, GANG.jaw.bite * dt, 'bite'); f.eating = true; blocked = p; }
    if (blocked) { if (blocked.kind === 'shield' && !f.admired) { f.admired = true; f.state = 'admire'; f.timer = 3; this.emit('admire', { id: f.id, row: f.row, x: f.x }); } return; } f.x -= v * dt; f.walked += v * dt;
  }
  stepBoss(f, dt) {
    if ((f.cd -= dt) <= 0 && f.x < 8.9) {
      f.cd = 8; f.act = 0; f.admired = f.layer % 2 ? f.admired : false; const k = f.layer; this.emit('bossact', { layer: k, row: f.row, x: f.x });
      if (k === 0) { f.state = 'charge'; f.timer = 1.5; return; }
      if (k === 1) for (const row of [0, this.rows - 1]) this.spawn('chain', row, 9.6, { extra: 1, n: 2 });
      if (k === 2) for (const row of [f.row - 1, f.row, f.row + 1]) this.goo.push({ id: this.nextId++, row, x: f.x - .8 });
      if (k === 3) for (const p of this.team) if (p.kind !== 'shield' && p.shine <= 0) p.stun = 2.4;
    }
    this.crush(f, dt, this.pace(f));
  }
  stepApples(dt) {
    for (const a of this.apples) {
      if (a.state === 'ready' && this.foes.some(f => f.hp > 0 && this.covers(f, a.row) && f.state !== 'bubble' && f.x < (f.kind === 'jaw' ? .55 : -.1))) { a.state = 'rolling'; this.stats.apples++; this.emit('apple', { row: a.row }); }
      if (a.state === 'rolling') { a.x += 6 * dt; for (const f of this.foes) if (f.hp > 0 && this.covers(f, a.row) && Math.abs(f.x - a.x) < .6) { if (f.kind === 'jaw') { a.state = 'gone'; this.hurt(f, APPLE_BOSS, 'apple'); f.x = Math.min(8.1, f.x + 1.6); if (f.state !== 'stun') { f.state = 'stun'; f.timer = 1.2; } this.emit('splatapple', { row: a.row, x: f.x }); break; } f.hp = 0; f.rider = 0; f.n = 1; f.cause = 'apple'; } if (a.x > 10) a.state = 'gone'; }
    }
    const thief = this.foes.find(f => f.hp > 0 && f.x < (f.kind === 'jaw' ? -.1 : -.8)); if (thief) { this.status = 'lost'; this.emit('lost', { kind: thief.kind, row: thief.row }); }
  }
  sweep() {
    this.team = this.team.filter(p => p.hp > 0);
    for (const f of this.foes) if (f.hp <= 0) {
      this.stats.beaten++; this.emit('die', { id: f.id, kind: f.kind, row: f.row, x: f.x, cause: f.cause, small: f.small });
      if (f.kind === 'jaw' && this.stage.endless) { this.dentistLeft++; const a = this.apples.find(a => a.state === 'gone'); if (a) { a.state = 'ready'; a.x = -.55; } this.emit('prize', { row: f.row, x: f.x }); }
      else if (f.kind === 'jaw') { this.bossBeaten = true; this.queue = []; for (const q of this.foes) if (q !== f && q.hp > 0) { q.state = 'flee'; q.timer = 99; q.gone = true; } }
      if (f.rider > 0) this.spawn('chain', f.row, f.x, { extra: 1, n: 1, hp: Math.max(40, f.rider) });
      if (f.kind === 'rgreen' && !f.mini && f.cause !== 'apple') for (const d of [-.1, .3]) this.spawn('rgreen', f.row, Math.min(9.5, f.x + d), { extra: 1, mini: true, small: true, hp: 30 });
      if (f.kind === 'ryellow' && f.cause !== 'water' && f.cause !== 'apple') { this.emit('blast', { row: f.row, x: f.x }); for (const p of this.team) if (p.row === f.row && Math.abs(p.col + .5 - f.x) < 1) this.harm(p, 110, 'blast'); }
      if (['bear', 'gumball', 'toffee', 'cane', 'pop', 'cone'].includes(f.kind) && f.cause !== 'slurp' && f.cause !== 'water' && f.cause !== 'apple') { this.lumps.push({ id: this.nextId++, row: f.row, x: Math.max(.3, f.x), age: 0 }); this.emit('lump', { row: f.row, x: f.x }); }
    }
    this.foes = this.foes.filter(f => f.hp > 0 && !(f.gone && f.x >= 9.5));
  }
}
