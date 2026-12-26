// The rules of the game. No drawing in here, so bots can play it for testing.
import { mkPuzzle, stepPuzzle, popShot, PUZ_R } from './puzzles.js';
import { breaks, Flow, mkMachine, stepMachine, machineFlow, closest } from './water.js';
import { mkBabies, stepBabies, popBaby } from './babies.js';
import { SKINS, ARM, worn, stepSkins, guardSkins, mirrored } from './skins.js';
import { mkCoral, stepCoral } from './coral.js';
import { robotAI, robotShot, GUNS, HUES } from './robots.js';
import { DIETS, PARTS, WEAPONS, TRAITS, MOBS, stageInfo, slotsFor, slotType, fits, segCap, BODY_COST, maxLv, STAGES, ADV, NEST, maxNest } from './data.js';

export const TAU = Math.PI * 2;
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const hyp = Math.hypot;
export const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
let R = Math.random;
export const seedRandom = s => { R = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const FL = { x: 0, y: 0 };   // reused so moving water makes no garbage
const rnd = (a, b) => a + R() * (b - a), pick = a => a[R() * a.length | 0];
const shuffle = a => a.map(v => [R(), v]).sort((x, y) => x[0] - y[0]).map(v => v[1]);

export const partCost = (id, diet) => Math.round(PARTS[id].c * (1 + (DIETS[diet].mod.cost || 0)));
export const levelCost = (id, lv, diet) => Math.round(partCost(id, diet) * .8 * lv ** 1.4);
export const traitCost = (id, lv) => Math.round(25 * 1.62 ** lv);
export const radii = (n, r) => n === 1 ? [r] : Array.from({ length: n }, (_, i) => r * (1 - .5 * (i / (n - 1)) ** 1.5) * (i === 1 && n > 2 ? 1.06 : 1));

// several of the same weapon: the best one counts in full, every other one adds a little less than the one before
export const STACK = [1, .7, .6, .5, .4, .35, .3];
export function stats(sv, stage) {
  const d = DIETS[sv.diet], s = { hp: 0, hpX: 0, spd: 0, dmg: 0, bite: 3, biteX: 0, spike: 0, arm: 0, regen: 0, see: 0, pull: 26, cool: 0, dash: 0, light: 0, ward: 0, grip: 0, pods: 0, lure: 0, energy: 0, ram: 0, slam: 0, trail: 0, crit: 0, leech: 0, straw: 0, mealHeal: 0, plantX: 0, dnaX: 0, brood: 0, kin: 0 };
  const add = (o, m) => { for (const k in o) if (k in s) s[k] += o[k] * m; };
  add(d.mod, 1);
  const weapons = [{ id: 'spit', lv: 1 }];
  for (const [slot, p] of Object.entries(sv.body)) {
    const P = PARTS[p.id], m = (1 + .5 * (p.lv - 1)) * (fits(slot, sv.segs, P) ? 1.25 : 1);
    add(P.s, m);
    if (P.w) { const wm = (1 + .3 * (p.lv - 1)) * (fits(slot, sv.segs, P) ? 1.2 : 1), w = weapons.find(w => w.id === P.w); if (!w) weapons.push({ id: P.w, all: [wm] }); else w.all.push(wm); }
  }
  for (const w of weapons) if (w.all) { w.n = w.all.length; w.m = w.all.sort((a, b) => b - a).reduce((s, v, i) => s + v * (STACK[i] ?? STACK.at(-1)), 0); w.en = Math.min(1.7, 1 + .12 * (w.n - 1)); delete w.all; }
  const skin = {}; for (const id of worn(sv)) { const lv = skin[id] = sv.skin.own[id]; add(SKINS[id].s, 1 + .5 * (lv - 1)); s.arm += ARM; }
  for (const t in sv.traits) add(TRAITS[t].s, sv.traits[t]);
  const D = 1 + .33 * (stage - 1);
  return { ...s, D, weapons, skin, maxHp: Math.round((78 + s.hp + 8 * (sv.segs - 1) + 45 * Math.max(0, Math.min(6, stage - 10))) * (1 + s.hpX) * (1 + .3 * (stage - 1))),
    speed: 205 * (1 + Math.min(.85, s.spd * .8)), shot: D * (1 + s.dmg), arm: Math.min(.62, s.arm), ward: Math.min(.85, s.ward), crit: Math.min(.6, s.crit),
    maxEn: 100 + s.energy, dashCd: 2.6 / (1 + s.dash), cd: 1 / (1 + s.cool), kinX: 1 + s.kin, broodMax: Math.min(8, 3 + s.brood) };
}

// how much of a current you feel: 1 = all of it. Every bit of grip helps, but never completely
export const pushOf = grip => Math.max(.18, 1 / (1 + .82 * grip));

export const newSave = (name, diet, mode = 1) => ({
  v: 2, name, diet, mode, stage: 1, dna: 0, segs: 1, hue: DIETS[diet].hue, pattern: 0, growth: 0, kin: [{ role: 'hunter' }], traits: {}, unlocked: {},
  body: Object.fromEntries(Object.entries(DIETS[diet].start).map(([k, id]) => [k, { id, lv: 1, paid: 0 }])),
  weapon: 0, nestLv: 1, time: 0, kills: 0, eaten: 0, deaths: 0, bosses: 0, advDone: 0, landed: false,
});

// Food does not last: it breaks into smaller and smaller crumbs, then it is gone. 0 = whole, 1 to 3 = crumbs
export const CRUMBLE = 9;
export const crumbs = f => { const left = f.life - f.t; return left > CRUMBLE ? 0 : clamp(3 - Math.floor(left / 3), 1, 3); };

export class World {
  constructor(sv) {
    this.sv = sv; this.t = 0; this.ev = []; this.mouthDiet();
    this.load();
  }
  load() {
    const sv = this.sv, S = this.S = stageInfo(sv.stage);
    const Pd = S.P > 38 ? 38 + (S.P - 38) * .5 : S.P;   // the oceans hit harder, but not that much harder
    this.M = (1 + .72 * (Pd - 1) ** .9) * (1.25 + .11 * Math.min(14, sv.stage - 1)) * [.5, 1, 1.6][sv.mode ?? 1] * (this.TUF = 1 + .03 * Math.max(0, Math.min(18, sv.stage) - 7)); this.V = 1 + .045 * (sv.stage - 1); this.KM = 1 + .45 * (sv.stage - 1) ** 1.2; this.G = 1 + .26 * (sv.stage - 1); this.stalk = [.35, .7].filter(v => v > sv.growth);
    Object.assign(this, { food: [], mobs: [], shots: [], nests: [], kin: [], hz: [], rocks: [], kelp: [], adv: [], mach: [], coral: [], boss: null, portal: null, raid: null, raidT: 150, spawnT: 0, foodT: 0, safeT: 0, tideA: rnd(0, TAU), rainT: 6 });
    this.nests.push(this.mkNest(0, 0, sv.nestLv));
    const free = (d, r, gap = 60) => { for (let i = 0; i < 60; i++) { const a = rnd(0, TAU), q = rnd(d, S.R - 160), x = Math.cos(a) * q, y = Math.sin(a) * q; if (![...this.rocks, ...this.adv, ...this.hz, ...this.mach].some(o => hyp(o.x - x, o.y - y) < (o.reach || o.r || 90) + r + gap)) return { x, y }; } const a = rnd(0, TAU); return { x: Math.cos(a) * S.R * .7, y: Math.sin(a) * S.R * .7 }; };
    const bigA = rnd(0, TAU); this.flow = new Flow(S, rnd);
    S.adv.forEach((type, i) => { const a = bigA + (i + .5) * TAU / (S.adv.length + 1) + Math.PI / (S.adv.length + 1), q = S.R * rnd(.5, .68); this.adv.push(this.mkAdv(type, Math.cos(a) * q, Math.sin(a) * q, S.rare[i % S.rare.length])); });
    this.mach = [];
    const keep = this.adv.flatMap(A => [A, ...A.list]); for (const kind of S.mach || []) { // machines like to sit in the middle of a current
      let best = null, bs = -1; for (let i = 0; i < 70; i++) { const m = mkMachine(kind, 0, 0, rnd), a = rnd(0, TAU), q = rnd(430, S.R - 230), x = Math.cos(a) * q, y = Math.sin(a) * q; if (this.mach.some(o => hyp(o.x - x, o.y - y) < o.reach + m.reach + 150) || keep.some(o => hyp(o.x - x, o.y - y) < m.reach + 110) || hyp(x - Math.cos(bigA) * S.R * .66, y - Math.sin(bigA) * S.R * .66) < 400) continue; const f = this.flow.at(x, y, FL), v = hyp(f.x, f.y) + rnd(0, 40); if (v > bs) { bs = v; best = [x, y]; } }
      if (best) this.mach.push(mkMachine(kind, best[0], best[1], rnd));
    }
    for (const m of this.mach) stepMachine(m, 0, 1);
    for (let i = 0; i < S.rocks; i++) { const r = rnd(34, 92); this.rocks.push({ ...free(300, r), r, k: R() * 1e4 | 0 }); }
    const clear = this.adv.flatMap(A => A.list.filter(q => !q.id)); this.rocks = this.rocks.filter(o => !clear.some(c => hyp(c.x - o.x, c.y - o.y) < o.r + 75));
    for (const type of S.puz || []) { let q = null; for (let i = 0; i < 400; i++) { const a = rnd(0, TAU), e = rnd(520, S.R - PUZ_R - 40), x = Math.cos(a) * e, y = Math.sin(a) * e; if (this.mach.some(m => hyp(m.x - x, m.y - y) < m.reach + PUZ_R + 60) || this.adv.some(o => hyp(o.x - x, o.y - y) < (o.puzzle ? 640 : 470)) || clear.some(c => hyp(c.x - x, c.y - y) < PUZ_R + 60) || hyp(x - Math.cos(bigA) * S.R * .66, y - Math.sin(bigA) * S.R * .66) < 480) continue; q = mkPuzzle(type, x, y, sv.stage, R); break; } if (q) this.adv.push(q); }
    this.rocks = this.rocks.filter(o => !this.adv.some(A => A.puzzle && hyp(A.x - o.x, A.y - o.y) < o.r + PUZ_R + 20));
    for (let i = 0; i < S.kelp; i++) this.kelp.push({ ...free(250, 90, -30), r: rnd(80, 120), k: R() * 1e4 | 0 });
    for (let i = 0; i < (S.sting || 0); i++) this.hz.push({ type: 'sting', ...free(380, 40), r: 40, k: i });
    for (let i = 0; i < (S.vents || 0); i++) this.hz.push({ type: 'vent', ...free(380, 60), r: 62, t: rnd(0, 6), k: i });
    for (let i = 0; i < (S.clouds || 0); i++) this.hz.push({ type: 'cloud', ...free(420, 100, -40), r: rnd(110, 170), a: rnd(0, TAU), k: i });
    for (let i = 0; i < (S.zaps || 0); i++) this.hz.push({ type: 'zap', ...free(400, 70), r: 75, t: rnd(0, 5), k: i });
    for (let i = 0; i < (S.coral || 6); i++) { let q = null; for (let k = 0; k < 40; k++) { const o = free(260, 55, 10); if (this.adv.some(A => hyp(A.x - o.x, A.y - o.y) < (A.puzzle ? 300 : 190))) continue; q = o; break; } if (q) this.coral.push(mkCoral(q.x, q.y, rnd, i % 3 === 2)); }
    const b = S.boss, q = S.R * .66;
    const endless = sv.stage > STAGES.length, hpx = endless ? S.P / 8 : 1;
    this.boss = { boss: 1, id: 'boss', n: b.n, title: b.title, x: Math.cos(bigA) * q, y: Math.sin(bigA) * q, hx: Math.cos(bigA) * q, hy: Math.sin(bigA) * q, vx: 0, vy: 0, a: 0, r: b.r, hp: b.hp * hpx * this.TUF, maxHp: b.hp * hpx * this.TUF, weak: b.weak, guard: b.guard, key: 'b' + Math.min(sv.stage, STAGES.length), dmg: 17 * this.M, spd: 118 + sv.stage * 3, look: b, st: 'idle', t: 3, pi: 0, fx: {}, seed: R() * 1e3, hitCd: 0 };
    this.mobs.push(this.boss);
    this.recalc();
    this.p = { player: 1, x: 0, y: 70, vx: 0, vy: 0, a: -Math.PI / 2, sip: null, hp: this.st.maxHp, en: this.st.maxEn, cd: 0, dashCd: 0, dashT: 0, inv: 2, hold: 0, biteCd: 0, fx: {}, seed: 1, calm: 9, podT: 0, r: 18 };
    this.sizeUp();
    sv.kin.forEach(k => this.addKin(k.role));
    for (let i = 0; i < 54; i++) this.spawnFood(true); this.food.forEach(f => f.t = rnd(0, 16));
    for (let i = 0; i < S.n0; i++) this.spawnMob(true);
  }
  mkNest(x, y, lv = 1) { const hp = 260 * this.M * (.7 + .5 * lv); return { x, y, lv, r: 135 + Math.min(3, lv) * 22 + Math.max(0, lv - 3) * 14, hp, maxHp: hp, down: 0, k: R() * 1e4 | 0 }; }
  mkAdv(type, x, y, prize) {
    const A = { type, x, y, prize, r: 70, st: 0, seen: false, t: 0, list: [] };
    const around = (n, d, f) => { for (let i = 0; i < n; i++) { const a = i / n * TAU + rnd(-.3, .3); f(x + Math.cos(a) * d, y + Math.sin(a) * d, i); } };
    if (type === 'babies') mkBabies(this, A, rnd, (bx, by) => { const h = hyp(bx, by), m = this.S.R - 120; return h > m ? [bx * m / h, by * m / h] : [bx, by]; });
    if (type === 'rings') { const base = rnd(0, TAU); for (let i = 0; i < 8; i++) { let rx = x + Math.cos(base + i * .8) * 330, ry = y + Math.sin(base + i * .8) * 330 * (i % 2 ? .75 : 1); const h = hyp(rx, ry), m = this.S.R - 90; if (h > m) { rx *= m / h; ry *= m / h; } A.list.push({ x: rx, y: ry }); } }
    const hp = m => m * this.S.P;
    const mk = (o) => { const e = { id: o.id, n: o.n, x: 0, y: 0, vx: 0, vy: 0, a: rnd(0, TAU), seed: R() * 1e3, fx: {}, hitCd: 0, t: rnd(0, 2), st: 'idle', adv: A, dmg: 10 * this.M, ...o, maxHp: o.hp }; this.mobs.push(e); A.list.push(e); return e; };
    if (type === 'golden') mk({ id: 'golden', n: 'Golden Snail', x, y, r: 20, hp: hp(55), spd: 215, dmg: 0, ai: 'golden', look: { hue: 46, segs: 2, parts: { back0: 'shell', head: 'feelers' }, gold: 1 } });
    if (type === 'trapped') around(6, 105, (px, py) => mk({ id: 'pod', n: 'Thorn Pod', x: px, y: py, r: 24, hp: hp(42), spd: 0, ai: 'pod' }));
    if (type === 'guard') around(4, 120, (px, py, i) => { const id = pick(Object.keys(this.S.mobs).filter(k => MOBS[k].dmg && MOBS[k].ai !== 'swarm')); this.mobFrom(id, px, py, { adv: A, elite: i === 0, tx: px, ty: py }); A.list.push(this.mobs.at(-1)); });
    if (type === 'rival') mk({ id: 'rival', n: 'Rival Nest', x, y, r: 62, hp: hp(260), spd: 0, ai: 'rival', dmg: 0 });
    return A;
  }
  recalc() { this.st = stats(this.sv, this.sv.stage); if (this.p) { this.p.hp = Math.min(this.p.hp, this.st.maxHp); this.p.en = Math.min(this.p.en, this.st.maxEn); } if (this.sv.weapon >= this.st.weapons.length) this.sv.weapon = 0; }
  sizeUp() { this.p.r = 17 + 12 * Math.min(1, this.sv.growth); }
  mobFrom(id, x, y, o = {}) {
    const m = MOBS[id], P = this.S.P, el = o.elite;
    const e = { id, n: m.n, x, y, vx: 0, vy: 0, a: rnd(0, TAU), r: m.r * (el ? 1.4 : rnd(.92, 1.1)), hp: m.hp * P * this.TUF * (el ? 3 : 1),   // later waters are tougher, to match membranes and stacked weapons
      dmg: m.dmg * 1.2 * this.M * (el ? 1.35 : 1), spd: m.spd * (m.dmg ? 1.22 : 1) * (1 + .06 * Math.min(11, this.sv.stage - 1)), ai: m.ai, shot: m.shot, fan: m.fan, weak: m.weak, guard: m.guard, key: id, arm: m.arm || 0, look: m.look, meat: m.meat * (el ? 2 : 1), dna: m.dna * (el ? 4 : 1), seed: R() * 1e3, t: rnd(0, 2), st: 'idle', fx: {}, hitCd: 0, ...(m.metal ? { metal: 1, move: m.move, gun: rnd(.6, 2), look: { ...m.look, hue: pick(HUES) } } : {}), ...o };
    e.maxHp = e.hp; this.mobs.push(e); return e;
  }
  ring(min, max) { const p = this.p || { x: 0, y: 0 }; for (let i = 0; i < 20; i++) { const a = rnd(0, TAU), d = rnd(min, max), x = p.x + Math.cos(a) * d, y = p.y + Math.sin(a) * d; if (hyp(x, y) < this.S.R - 60 && !this.nests.some(n => hyp(n.x - x, n.y - y) < n.r + 40) && !this.rocks.some(o => hyp(o.x - x, o.y - y) < o.r + 25)) return [x, y]; } return null; }
  spawnMob(first) {
    const q = this.ring(first ? 330 : 720, first ? 1100 : 1000); if (!q) return;
    const ids = Object.keys(this.S.mobs), tot = ids.reduce((a, k) => a + this.S.mobs[k], 0); let r = R() * tot, id = ids[0];
    for (const k of ids) { r -= this.S.mobs[k]; if (r <= 0) { id = k; break; } }
    const m = MOBS[id], n = m.pack || 1;
    const elite = n === 1 && m.dmg > 0 && R() < .03 + .012 * this.sv.stage;
    for (let i = 0; i < n; i++) this.mobFrom(id, q[0] + rnd(-40, 40) * (n > 1), q[1] + rnd(-40, 40) * (n > 1), { elite });
  }
  spawnFood(first) {
    const near = first ? this.ring(160, 1000) : this.ring(420, 950); if (!near) return;
    // the same amount of green and red for everybody: always add the one there is less of
    let b = 0; for (const f of this.food) b += f.k === 'plant' ? 1 : f.k === 'meat' ? -1 : 0; const k = b > 0 ? 'meat' : b < 0 ? 'plant' : pick(['plant', 'meat']);
    const n = R() < .3 ? 3 : 1; for (let i = 0; i < n; i++) this.addFood(k, near[0] + rnd(-34, 34) * (n > 1), near[1] + rnd(-34, 34) * (n > 1));
  }
  foodEven() { // tops up the colour there is less of, and tidies away far-off leftovers of the other
    const n = { plant: 0, meat: 0, dna: 0 }; for (const f of this.food) n[f.k]++;
    if (Math.min(n.plant, n.meat) < 42) this.spawnFood();
    const k = n.plant > n.meat ? 'plant' : 'meat'; if (Math.abs(n.plant - n.meat) > 8) { let b = -1, bd = 560; this.food.forEach((f, i) => { const d = f.k === k ? hyp(f.x - this.p.x, f.y - this.p.y) : 0; if (d > bd) { bd = d; b = i; } }); if (b >= 0) this.food.splice(b, 1); }
  }
  addFood(k, x, y, v = 1, burst = 0) { const a = rnd(0, TAU); this.food.push({ k, x, y, v, r: k === 'dna' ? 7 : k === 'meat' ? 9 : 9 + v, vx: Math.cos(a) * burst, vy: Math.sin(a) * burst, seed: R() * 1e3, t: 0, life: k === 'dna' ? 60 : rnd(26, 40) }); }
  addKin(role) { const n = this.nests[0], a = rnd(0, TAU); const hp = 50 * this.KM * this.st.kinX; this.kin.push({ kin: 1, role, x: n.x + Math.cos(a) * 60, y: n.y + Math.sin(a) * 60, vx: 0, vy: 0, a, r: 11, hp, maxHp: hp, cd: 0, bag: 0, seed: R() * 1e3, fx: {}, hitCd: 0, t: rnd(0, 3) }); }
  say(kind, o = {}) { this.ev.push({ t: kind, ...o }); }
  inNest(o) { return this.nests.find(n => n.down <= 0 && hyp(n.x - o.x, n.y - o.y) < n.r); }
  give(dna, x, y) { const v = dna * (1 + this.st.dnaX) * this.G; this.sv.dna += v; this.say('dna', { v, x, y }); }
  grow(v) { const was = this.sv.growth; this.sv.growth = Math.min(1, was + v / this.S.grow); this.sizeUp(); if (was < 1 && this.sv.growth >= 1) this.say('grown'); if (this.stalk.length && this.sv.growth >= this.stalk[0]) { this.stalk.shift(); if (this.sv.stage > 1) this.sendStalker(); } }
  sendStalker() { // a big hunter that has noticed how tasty you are
    const q = this.ring(620, 760); if (!q) return; const id = pick(Object.keys(this.S.mobs).filter(k => MOBS[k].dmg && !['swarm', 'lurk', 'puff'].includes(MOBS[k].ai)));
    const m = this.mobFrom(id, q[0], q[1], { elite: 1, stalker: 1, seen: 999 }); m.r *= 1.35; m.hp = m.maxHp = m.hp * 2.6; m.dna *= 3; m.spd *= 1.12; this.say('stalker', { n: m.n, x: m.x, y: m.y });
  }

  // ---------- one step ----------
  step(dt, inp) {
    this.t += dt; this.sv.time += dt;
    this.stepWater(dt); this.player(dt, inp); this.stepFood(dt); this.stepMobs(dt); this.stepKin(dt); this.stepShots(dt); this.stepNests(dt); this.stepHazards(dt); this.stepAdv(dt); stepCoral(this, dt);
    this.spawnT -= dt; if (this.spawnT <= 0) { this.spawnT = .55; if (this.mobs.filter(m => !m.boss && !m.adv && !m.raid && !m.stalker).length < this.S.n0) this.spawnMob(); }
    this.foodT -= dt; if (this.foodT <= 0) { this.foodT = .3; this.foodEven(); }
    const p = this.p;
    if (p.hp <= 0) this.die();
  }
  flowAt(x, y) { // the speed of the water here
    const f = this.flow.at(x, y, FL); for (const m of this.mach) machineFlow(m, x, y, f, this.flow.power);
    if (this.S.tide) { const q = Math.sin(this.t * .22) * 34; f.x += Math.cos(this.tideA) * q; f.y += Math.sin(this.tideA) * q; }
    for (const A of this.adv) if (A.puzzle && !A.done) { const d = hyp(A.x - x, A.y - y) - PUZ_R; if (d < 50) { const k = Math.max(0, d / 50); f.x *= k; f.y *= k; } }
    for (const n of this.nests) if (n.down <= 0) { const d = hyp(n.x - x, n.y - y) - n.r; if (d < 70) { const k = Math.max(0, d / 70); f.x *= k; f.y *= k; } }   // nests are calm
    return f;
  }
  stepWater(dt) {
    const p = this.p, sp = 1 + .03 * Math.min(12, this.sv.stage - 3);
    for (const m of this.mach) { stepMachine(m, dt, sp); const d = hyp(m.x - p.x, m.y - p.y); if (m.slam && m.off <= 0 && d < 900) this.say('press', { x: m.x, y: m.y }); if (!m.seen && d < 420) { m.seen = 1; this.say('machine', { kind: m.kind }); }
      if (this.boss && this.boss.st === 'act' && this.boss.pat === 'charge' && hyp(this.boss.x - m.x, this.boss.y - m.y) < this.boss.r + m.reach * .6) this.stopMachine(m); }
  }
  stopMachine(m) { if (m.off > 0) return; m.off = 12; this.say('machoff', { x: m.bulb.x, y: m.bulb.y }); }
  machineHit(m, weapon, power, x, y, lamp) { // only the right weapon breaks a machine
    if (m.hp <= 0) return;
    if (!breaks(weapon, m.kind)) { if (!lamp && !(m.clonk > this.t)) { m.clonk = this.t + .9; this.say('clonk', { x, y, kind: m.kind }); } return; }
    m.hp -= power; m.flash = .14; this.say('machhit', { x, y, left: m.hp }); if (m.hp > 0) return;
    this.mach = this.mach.filter(o => o !== m); this.sv.broken = (this.sv.broken || 0) + 1; for (let i = 0; i < 9; i++) this.addFood('dna', m.x, m.y, 3, rnd(60, 230)); this.grow(4); this.say('machbreak', { x: m.x, y: m.y, kind: m.kind });
  }
  bump(e, dt) { // machine parts shove, and some of them hurt
    for (const m of this.mach) { const mx = e.x - m.x, my = e.y - m.y, lim = m.reach + e.r + 12; if (mx * mx + my * my > lim * lim) continue;
      for (const q of m.parts) { const c = closest(q, e.x, e.y), R = q.r + e.r * .8, cx = c.x, cy = c.y; let dx = e.x - cx, dy = e.y - cy, d = hyp(dx, dy); if (d >= R) continue; if (d < .01) { dx = 1; dy = 0; d = 1; } const nx = dx / d, ny = dy / d, sx = q.vx - q.w * (cy - q.cy), sy = q.vy + q.w * (cx - q.cx), into = sx * nx + sy * ny;
        e.x = cx + nx * R; e.y = cy + ny * R; const vn = e.vx * nx + e.vy * ny, want = Math.min(420, Math.max(30, into * 1.5)); if (vn < want) { e.vx += nx * (want - vn); e.vy += ny * (want - vn); } e.vx += (sx - into * nx) * .3; e.vy += (sy - into * ny) * .3;
        if (m.kind === 'press' && q.hurt) { const s = Math.sign((e.x - m.x) * -Math.sin(m.a) + (e.y - m.y) * Math.cos(m.a)) || 1; e.x = m.x - Math.sin(m.a) * s * (92 + e.r); e.y = m.y + Math.cos(m.a) * s * (92 + e.r); e.vx = -Math.sin(m.a) * s * 330; e.vy = Math.cos(m.a) * s * 330; }   // popped out like a wet pea
        if (q.hurt) { if (e.player) this.damage(this.st.maxHp * .2 * q.hurt * [.6, 1, 1.4][this.sv.mode ?? 1], cx, cy); else if (!e.kin && e.hp && !e.adv && !(e.mach > this.t)) { e.mach = this.t + .7; this.hurt(e, 20 * q.hurt * this.S.P, nx, ny, 0); } } } }
  }
  hitsMachine(s) { // shots stop at machines; hitting the lamp switches one off
    for (const m of this.mach) { if (hyp(m.x - s.x, m.y - s.y) > m.reach + s.r + 30) continue; if (!s.foe && !s.kin && hyp(m.bulb.x - s.x, m.bulb.y - s.y) < m.bulb.r + s.r) { this.stopMachine(m); if (s.pw) this.machineHit(m, s.w, s.pw, s.x, s.y, true); return true; } for (const q of m.parts) { const c = closest(q, s.x, s.y); if (hyp(c.x - s.x, c.y - s.y) < q.r + s.r * .5) { if (s.pw) this.machineHit(m, s.w, s.pw, s.x, s.y); return true; } } } return false;
  }
  env(e, dt, k, grip) { // drag, tide, walls, rocks
    const f = e.spd === 0 ? null : this.flowAt(e.x, e.y); if (f) { const with_ = e.player && f.x * e.vx + f.y * e.vy > .5 * hyp(f.x, f.y) * hyp(e.vx, e.vy) && hyp(e.vx, e.vy) > 60, q = (e.boss ? .2 : with_ ? 1 : grip !== undefined ? pushOf(grip) : e.metal ? 1 : .75) * dt; e.x += f.x * q; e.y += f.y * q; if (e.player) e.flow = hyp(f.x, f.y); }
    e.x += e.vx * dt; e.y += e.vy * dt;
    const h = hyp(e.x, e.y), m = this.S.R - e.r; if (h > m) { e.x *= m / h; e.y *= m / h; const nx = e.x / m, ny = e.y / m, v = e.vx * nx + e.vy * ny; if (v > 0) { e.vx -= v * nx * 1.3; e.vy -= v * ny * 1.3; } }
    if (!e.boss && e.spd !== 0) this.bump(e, dt);
    if (!e.boss) for (const o of this.rocks) { const dx = e.x - o.x, dy = e.y - o.y, q = o.r + e.r * .8; if (dx * dx + dy * dy < q * q) { const d = hyp(dx, dy) || 1; e.x = o.x + dx / d * q; e.y = o.y + dy / d * q; } }
  }
  steer(e, tx, ty, spd, dt, k = 5) { if (this.S.ice && !e.boss) k *= .3; const f = Math.min(1, k * dt); e.vx += (tx * spd - e.vx) * f; e.vy += (ty * spd - e.vy) * f; }
  turn(e, dt, k = 8) { if (hyp(e.vx, e.vy) > 12) e.a += angDiff(e.a, Math.atan2(e.vy, e.vx)) * Math.min(1, k * dt); }
  player(dt, inp) {
    const p = this.p, st = this.st, fx = p.fx;
    for (const k in fx) if ((fx[k] -= dt) <= 0) delete fx[k];
    p.inv = Math.max(0, p.inv - dt); p.cd -= dt; p.dashCd -= dt; p.dashT -= dt; p.biteCd -= dt; p.calm += dt;
    let mx = inp.mx || 0, my = inp.my || 0; const l = hyp(mx, my); if (l > 1) { mx /= l; my /= l; }
    let spd = st.speed * (fx.slow ? .55 : 1) * (p.sip ? .78 : 1) * (inp.hold ? .82 : 1);
    if (inp.dash && p.dashCd <= 0) { p.dashCd = st.dashCd; p.dashT = .26; p.inv = Math.max(p.inv, .3); const a = l > .15 ? Math.atan2(my, mx) : p.a; p.dx = Math.cos(a); p.dy = Math.sin(a); this.say('dash', { x: p.x, y: p.y }); p.hits = new Set(); if (st.slam) { this.blast(p.x, p.y, 105 + p.r, st.slam * st.D, { push: 260, w: 'slam', own: 1 }); this.say('slam', { x: p.x, y: p.y, r: 105 + p.r }); } }
    if (p.dashT > 0) { const v = st.speed * (2.9 + st.dash * .4); p.vx = p.dx * v; p.vy = p.dy * v; if (st.trail && (p.trT = (p.trT || 0) - dt) <= 0) { p.trT = .05; this.shots.push({ x: p.x, y: p.y, vx: 0, vy: 0, life: 1.1, r: 15, dmg: st.trail * st.D * .5, col: '#ffb35c', w: 'trail', pierce: 1, hits: new Set() }); } }
    else this.steer(p, mx, my, spd, dt, st.grip >= 1 ? 7 : 6);
    this.turn(p, dt, 9); this.env(p, dt, 1, st.grip); p.safe = this.solving(p); stepSkins(this, p, dt); const shot0 = this.shots.length;
    if (this.boss) for (const o of this.boss.sp || [this.boss]) for (const e of p.safe ? this.kin : [p, ...this.kin]) { const dx = e.x - o.x, dy = e.y - o.y, q = o.r * .92 + e.r * .8, d = hyp(dx, dy) || 1; if (d < q) { const f = Math.min(q - d, 520 * dt); e.x += dx / d * f; e.y += dy / d * f; } }
    p.hidden = !this.inNest(p) && this.kelp.some(k => hyp(k.x - p.x, k.y - p.y) < k.r * .8) && p.calm > 1.2;
    p.en = Math.min(st.maxEn, p.en + dt * (24 + st.energy * .15));
    const nest = this.inNest(p); this.atNest = nest;
    let heal = st.regen * (1 + .3 * (this.sv.stage - 1)); if (nest) heal += st.maxHp * (.09 + .04 * nest.lv + .006 * this.cosy()); else if (p.calm > 6) heal += st.maxHp * .012;
    p.hp = Math.min(st.maxHp, p.hp + heal * dt);
    // shooting
    const w = st.weapons[this.sv.weapon] || st.weapons[0], W = WEAPONS[w.id];
    p.hold = inp.hold ? Math.min(1, p.hold + dt / .85) : p.hold;
    if (inp.fire) { this.want = { ax: inp.ax, ay: inp.ay, auto: inp.auto, c: p.hold < .22 ? 0 : p.hold, t: .35 }; p.hold = 0; } else if (!inp.hold) p.hold = 0;
    if (this.want) { this.want.t -= dt; if (p.cd <= 0) { if (p.en >= W.en * (w.en || 1)) { this.fire(p, w, W, this.want); this.want = null; } else if (this.want.t <= 0) { this.want = null; this.say('empty'); } } else if (this.want.t <= 0) this.want = null; }
    if (st.pods && (p.podT -= dt) <= 0 && !p.safe) { const m = this.nearest(p.x, p.y, 430, 1); if (m) { p.podT = 1.5; for (let i = 0; i < 1 + st.pods; i++) this.shoot(p, 'spore', p.a + Math.PI + (i - .5) * .9, 8 * st.shot, { friendly: 1 }); } else p.podT = .3; }
    if (p.safe) for (let i = shot0; i < this.shots.length; i++) this.shots[i].pz = p.safe;   // these stay inside the circle: it is a place to think, not a fort
    // biting, spikes, ramming
    const fxn = Math.cos(p.a), fyn = Math.sin(p.a);
    for (const m of this.mobs) {
      const dx = m.x - p.x, dy = m.y - p.y, d = hyp(dx, dy) || 1, touch = this.touch(m, p.x, p.y, p.r);
      if (p.dashT > 0 && st.ram && touch && !p.hits.has(m)) { p.hits.add(m); this.hurt(m, st.ram * st.D, dx / d, dy / d, 220, { w: 'ram', own: 1 }); }
      if (!st.straw && p.biteCd <= 0 && m.ai !== 'rival' && this.touch(m, p.x + fxn * p.r * .9, p.y + fyn * p.r * .9, p.r * .75)) { p.biteCd = .38; const b = st.bite * (1 + st.biteX) * st.D; this.hurt(m, b, dx / d, dy / d, 60, { w: 'bite', own: 1 }); p.hp = Math.min(st.maxHp, p.hp + b * st.leech); this.say('bite', { x: p.x + fxn * p.r, y: p.y + fyn * p.r }); }
      if (touch && st.spike && !(m.spk > this.t)) { m.spk = this.t + .45; this.hurt(m, st.spike * st.D, dx / d, dy / d, 120, { w: 'spike', own: 1 }); }
    }
    if (st.straw) this.sip(p, dt, fxn, fyn); else p.sip = null;
  }
  // the straw: poke, hold on, drink, pop
  sip(p, dt, c, s) {
    const st = this.st, L = p.r * 2.2, tx = p.x + c * L, ty = p.y + s * L, q = p.sip;
    if (!q) { if (p.biteCd > 0 || p.safe) return; const m = this.mobs.find(m => !m.dead && m.ai !== 'rival' && m.ai !== 'pod' && (this.touch(m, tx, ty, p.r * .45) || this.touch(m, p.x + c * p.r * 1.5, p.y + s * p.r * 1.5, p.r * .4))); if (!m) return;
      if (m.metal) { p.biteCd = .55; this.hurt(m, st.bite * .5 * st.D, c, s, 130, { w: 'bite', own: 1 }); this.say('strawclonk', { x: tx, y: ty }); return; }
      p.sip = { m, t: m.boss ? .95 : 4, k: .25 }; this.say('poke', { x: tx, y: ty }); return; }
    const m = q.m; q.t -= dt; const lost = !this.touch(m, tx, ty, m.boss ? 60 : 85);
    if (m.dead || q.t <= 0 || lost || p.safe) { if (m.dead && !m.boss) { this.say('sippop', { x: m.x, y: m.y, r: m.r, hue: m.look ? m.look.hue : 330 }); for (let i = 0; i < 1 + (m.meat || 0); i++) this.addFood('meat', m.x, m.y, 1, rnd(40, 130)); } p.sip = null; p.biteCd = m.boss ? .6 : .22; return; }
    const big = m.elite || m.stalker || m.adv; if (!m.boss) { m.held = this.t + .1; const f = Math.min(1, 14 * dt); m.x += (p.x + c * (L + m.r * .95) - m.x) * f; m.y += (p.y + s * (L + m.r * .95) - m.y) * f; m.vx = m.vy = 0; }
    if ((q.k -= dt) <= 0) { q.k = .15; const v = (st.bite * (1 + st.biteX) * st.D * 3.4 + (m.boss ? 0 : m.maxHp * (m.stalker ? .12 : big ? .2 : .5))) * .15; this.hurt(m, m.boss ? v : Math.min(v, m.maxHp * .26), 0, 0, 0, { sip: 1 });   // no weapon named, so a tough skin does not help
      p.hp = Math.min(st.maxHp, p.hp + st.maxHp * (m.boss ? .006 : .011)); if (!m.boss) { this.give(.2, tx, ty); this.grow(.3); } this.say('sip', { x: tx, y: ty }); }
  }
  rand() { return R(); }
  touch(m, x, y, r) { if (hyp(m.x - x, m.y - y) < m.r + r) return true; if (m.sp) for (let i = 1; i < m.sp.length; i++) if (hyp(m.sp[i].x - x, m.sp[i].y - y) < m.sp[i].r + r) return true; return false; }
  nearest(x, y, d, foes, skip) { let b = null, bd = d; for (const m of this.mobs) { if (m === skip || m.dead || foes && !m.dmg && !m.adv || m.st === 'hide' && foes) continue; const q = hyp(m.x - x, m.y - y) - m.r; if (q < bd) { bd = q; b = m; } } return b; }
  aimAssist(p, a, spd, range) { // gentle help: bends the shot towards something close to the line
    let best = a, bd = .24; for (const m of this.mobs) { const dx = m.x - p.x, dy = m.y - p.y, d = hyp(dx, dy); if (d > range + m.r) continue; const t = spd ? d / spd : 0, q = Math.atan2(dy + m.vy * t, dx + m.vx * t), e = Math.abs(angDiff(a, q)) - Math.min(.12, m.r / d * .4); if (e < bd) { bd = e; best = q; } } return best;
  }
  range(W) { return W.range || W.spd * W.life; }
  fire(p, w, W, q) {
    const st = this.st; let a = Math.atan2(q.ay || 0, q.ax || 0); const range = this.range(W);
    if (q.auto) { const m = this.nearest(p.x, p.y, range, 1) || this.nearest(p.x, p.y, range); a = m ? Math.atan2(m.y - p.y, m.x - p.x) : p.a; }
    a = this.aimAssist(p, a, W.spd, range);
    if (W.chain || W.line) for (const m of this.mach) { const dx = m.bulb.x - p.x, dy = m.bulb.y - p.y, d = hyp(dx, dy); const lamp = d < range && Math.abs(angDiff(a, Math.atan2(dy, dx))) * d < 45; if (lamp) this.stopMachine(m); const qx = m.x - p.x, qy = m.y - p.y, e = hyp(qx, qy); if (lamp || e < range + m.reach * .5 && Math.abs(angDiff(a, Math.atan2(qy, qx))) * e < m.reach * .55) this.machineHit(m, w.id, (1 + 1.7 * q.c) * (w.m || 1), m.x, m.y, lamp); }
    const c = q.c, dm = W.dmg * (w.m || 1) * st.shot * (1 + 1.7 * c); p.en -= W.en * (w.en || 1) * (1 + .5 * c); p.cd = W.cd * st.cd; p.aimA = a; p.aimT = .5;
    this.say('fire', { w: w.id, x: p.x, y: p.y, a, c });
    if (W.chain) { let x = p.x, y = p.y; const hit = new Set(), pts = [[x, y]]; let rg = W.range * (1 + .25 * c); for (let i = 0; i < W.chain + Math.round(c * 2); i++) { let b = null, bd = 1e9; for (const m of this.mobs) { if (hit.has(m)) continue; const d = hyp(m.x - x, m.y - y); if (d - m.r > rg) continue; const s = i ? d : d * (1 + 2 * Math.abs(angDiff(a, Math.atan2(m.y - y, m.x - x)))); if (s < bd) { bd = s; b = m; } } if (!b) break; hit.add(b); x = b.x; y = b.y; pts.push([x, y]); this.hurt(b, dm * .85 ** i, 0, 0, 0, { stun: .15, w: 'zap', own: 1, c }); rg = 210; } if (pts.length === 1) pts.push([x + Math.cos(a) * rg * .7, y + Math.sin(a) * rg * .7]); this.say('zap', { pts }); return; }
    if (W.line) { // a thin line of light. It opens a little on the way, just like the rainbow it turns into
      const L = W.range * (1 + .2 * c), cx = Math.cos(a), cy = Math.sin(a), wd = 7 + 6 * c, hits = [], on = (o, r) => { const dx = o.x - p.x, dy = o.y - p.y, f = dx * cx + dy * cy; return f > 0 && f < L + r && Math.abs(dx * cy - dy * cx) < r + wd + f * .025 ? f : 0; };
      for (const m of this.mobs) { let f = 0; for (const s of m.sp || [m]) f = on(s, s.r) || f; if (f) { hits.push([m.x, m.y]); this.hurt(m, dm, cx, cy, 90, { w: 'beam', own: 1, c }); } }
      for (const s of this.shots) if (s.gun === 'torpedo' && s.life > 0 && on(s, s.r)) { s.life = 0; this.say('boom', { x: s.x, y: s.y, r: 46, col: s.col }); }
      for (const A of this.adv) if (A.type === 'babies') for (const b of A.list) if (b.st === 0 && b.how === 'bubble' && on(b, 24)) popBaby(this, { x: b.x, y: b.y, r: 1 });
      this.say('beam', { x: p.x, y: p.y, a, L, wd, r: p.r, hits }); return; }
    if (W.wave) { const r = W.range * (1 + .35 * c); this.blast(p.x, p.y, r, dm, { push: 420, w: 'sonic', own: 1, c }); for (const s of this.shots) if (s.foe && hyp(s.x - p.x, s.y - p.y) < r) s.life = 0; this.say('sonic', { x: p.x, y: p.y, r }); return; }
    const n = W.fan || W.n3 || 1, sp = W.fan ? .16 : .5;
    for (let i = 0; i < n; i++) this.shoot(p, w.id, a + (i - (n - 1) / 2) * sp, dm, { friendly: 1, c, pw: (1 + 1.7 * c) * (w.m || 1) / (W.fan ? 3 : W.n3 ? 2 : 1) });
    p.vx -= Math.cos(a) * 26 * (1 + c * 2); p.vy -= Math.sin(a) * 26 * (1 + c * 2);
  }
  shoot(e, id, a, dmg, o = {}) {
    const W = WEAPONS[id], c = o.c || 0;
    this.shots.push({ x: e.x + Math.cos(a) * e.r, y: e.y + Math.sin(a) * e.r, vx: Math.cos(a) * W.spd, vy: Math.sin(a) * W.spd, life: W.life, r: W.r * (1 + .8 * c), dmg, col: W.col, w: id, aoe: W.aoe && W.aoe * (1 + .3 * c), slow: W.slow, stun: W.stun, burst: W.burst, home: W.home, pierce: W.pierce || (id === 'spit' && c >= .99), hits: new Set(), ...o });
  }
  enemyShot(e, kind, a, o = {}) {
    const Q = GUNS[kind]; if (Q) { const v = Q.v * (1 + (this.V - 1) * .5); this.shots.push({ foe: 1, gun: kind, w: 'e' + kind, from: e, x: e.x + Math.cos(a) * e.r, y: e.y + Math.sin(a) * e.r, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: Q.life, r: Q.r, dmg: e.dmg * .8, col: Q.col, pierce: Q.pierce, spin: R() < .5 ? 1 : -1, hits: new Set(), ...o }); return; }
    const K = { spit: [230, 8, '#ff9ab0'], goo: [200, 11, '#c5ff6e'], ember: [270, 9, '#ff9a3c'], shard: [300, 8, '#d8f4ff'] }[kind] || [230, 8, '#ff9ab0'];
    this.shots.push({ foe: 1, x: e.x + Math.cos(a) * e.r, y: e.y + Math.sin(a) * e.r, vx: Math.cos(a) * K[0] * 1.12 * this.V, vy: Math.sin(a) * K[0] * 1.12 * this.V, life: 2.6, r: K[1], dmg: e.dmg * .8, col: K[2], w: 'e' + kind, slow: kind === 'goo' ? 1.5 : 0, burn: kind === 'ember', hits: new Set(), ...o });
  }
  blast(x, y, r, dmg, o = {}) { for (const m of this.mobs) { const dx = m.x - x, dy = m.y - y, d = hyp(dx, dy) || 1; if (d < r + m.r) this.hurt(m, dmg, dx / d, dy / d, o.push || 100, o); } }
  isWeak(m, o, nx, ny) { return m.weak === 'charge' ? o.c >= .9 : m.weak === 'back' ? !!(nx || ny) && !!o.w && Math.cos(Math.atan2(ny, nx) - m.a) > .35 : !!o.own && o.w === m.weak; }
  hurt(m, v, nx = 0, ny = 0, push = 0, o = {}) {
    if (m.dead) return; let hot = false;
    if (m.weak && o.w && !(m.boss && this.sv.growth < 1)) { // o.w = what hit it. Without a w it is a machine or the water, and guards do not help
      hot = this.isWeak(m, o, nx, ny); v *= hot ? (m.boss ? 1.6 : 2) : m.guard || 1;
      if (hot && o.own && !(this.sv.known ||= {})[m.key]) { this.sv.known[m.key] = 1; this.say('weakfound', { id: m.id, key: m.key, n: m.n, weak: m.weak, x: m.x, y: m.y - m.r }); }
      else if (!hot && o.own && m.guard && !this.sv.known?.[m.key] && !(m.tough > this.t)) { m.tough = this.t + 2.5; this.say('tough', { x: m.x, y: m.y - m.r - 14 }); }
    }
    if (m.boss) { if (this.sv.growth < 1) v *= .03; m.awake = 8; }
    let crit = false; if (this.st.crit && R() < this.st.crit) { v *= 2; crit = true; }
    v *= 1 - (m.arm || 0); m.hp -= v; m.flash = .12; m.seen = 4;
    if (!m.boss && m.spd) { const k = push * 20 / (m.r + 6); m.vx += nx * k; m.vy += ny * k; if (o.slow) m.fx.slow = o.slow; if (o.stun) m.fx.stun = o.stun; } else if (m.boss && o.slow) m.fx.slow = .8;
    this.say('hit', { x: m.x + rnd(-6, 6), y: m.y - m.r, v, crit, hot, boss: m.boss, weak: m.boss && this.sv.growth < 1 });
    if (m.hp <= 0) this.kill(m);
  }
  kill(m) {
    m.dead = 1; this.sv.kills++; this.say('kill', { x: m.x, y: m.y, r: m.r, hue: m.look ? m.look.hue : 330, boss: m.boss, elite: m.elite });
    if (m.boss) { this.sv.bosses++; for (let i = 0; i < 26; i++) this.addFood('dna', m.x, m.y, 4, rnd(80, 420)); this.portal = { x: m.hx, y: m.hy, r: 70 }; this.unlock(m.look.prize, m.x, m.y); this.boss = null; for (const s of this.shots) if (s.foe) s.life = 0; this.say('bossdead', { n: m.n, x: m.x, y: m.y }); return; }
    for (let i = 0; i < (m.meat || 0) * 2; i++) this.addFood(i % 2 ? 'meat' : 'plant', m.x, m.y, 1, rnd(20, 90));
    for (let v = m.dna || 0; v > 0; v -= 3) this.addFood('dna', m.x, m.y, Math.min(3, v), rnd(30, 120));
    if (m.ai === 'puff') { for (let i = 0; i < 8; i++) this.enemyShot(m, 'spit', i / 8 * TAU, { life: .7, col: '#ffe27a' }); this.say('puff', { x: m.x, y: m.y }); }
  }
  unlock(id, x, y) { const isNew = !this.sv.unlocked[id]; if (isNew) { this.sv.unlocked[id] = 1; this.say('part', { id, x, y }); } else { this.give(45, x, y); } return isNew; }
  // inside a puzzle circle nothing can hurt, push or chase you until it is solved
  solving(p = this.p) { return this.adv.find(A => A.puzzle && !A.done && hyp(A.x - p.x, A.y - p.y) < PUZ_R + p.r * .5); }
  busy() { return !!this.solving(); }
  damage(v, x, y, o = {}) { // hurt the player
    const p = this.p; if (p.inv > 0 || p.safe || this.inNest(p) && !o.raid) return false;
    if (o.ward) v *= 1 - this.st.ward; v *= 1 - this.st.arm; const v0 = v; v = guardSkins(this, p, v, o); p.calm = 0; if (v < 0) return true; p.hp -= v; p.inv = o.dot ? 0 : .45; if (!o.dot) { const d = hyp(p.x - x, p.y - y) || 1; p.vx += (p.x - x) / d * 210; p.vy += (p.y - y) / d * 210; }
    if (v <= 0 && v0 > 0) return true;   // the shield took all of it
    if (o.slow) p.fx.slow = o.slow; p.flash = .15; this.say(o.dot ? 'burn' : 'ouch', { v, x: p.x, y: p.y }); return true;
  }
  die() {
    const p = this.p, sv = this.sv; sv.deaths++;
    this.say('die', { x: p.x, y: p.y });
    const k = this.kin.find(k => k.role === 'hunter') || this.kin[0];
    if (!k) { this.extinct = true; this.say('extinct'); return; }
    this.kin.splice(this.kin.indexOf(k), 1); sv.kin = this.kin.map(k => ({ role: k.role }));
    const n = this.nests.reduce((a, b) => hyp(a.x - p.x, a.y - p.y) < hyp(b.x - p.x, b.y - p.y) ? a : b);
    const lost = Math.floor(sv.dna * .1); sv.dna -= lost; sv.growth = Math.max(sv.growth >= 1 ? 1 : 0, sv.growth - .08); this.sizeUp();
    Object.assign(p, { x: n.x, y: n.y + 40, vx: 0, vy: 0, hp: this.st.maxHp, en: this.st.maxEn, inv: 2.5, fx: {}, calm: 9, hold: 0 }); p.sp = null;
    if (this.boss) { this.boss.awake = 0; this.boss.hp = Math.min(this.boss.maxHp, this.boss.hp + this.boss.maxHp * .1); }
    this.say('reborn', { lost, left: this.kin.length });
  }
  stepFood(dt) {
    const p = this.p, st = this.st, eats = DIETS[this.sv.diet].food, out = [];
    for (const f of this.food) {
      const wf = this.flowAt(f.x, f.y); f.x += wf.x * .85 * dt; f.y += wf.y * .85 * dt; { const h = hyp(f.x, f.y), m = this.S.R - 14; if (h > m) { f.x *= m / h; f.y *= m / h; } }
      f.t += dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vx *= 1 - 2.4 * dt; f.vy *= 1 - 2.4 * dt;
      const ok = f.k === 'dna' || eats.includes(f.k), dx = p.x - f.x, dy = p.y - f.y, d = hyp(dx, dy) || 1, pull = (f.k === 'dna' ? 70 : 0) + st.pull + p.r;
      if (ok && f.t > .3 && d < pull) { const v = 380 * (1 - d / pull) + 130; f.x += dx / d * v * dt; f.y += dy / d * v * dt; }
      if (!ok && f.t > .3 && d < p.r + f.r * .6) { f.vx = -dx / d * 170 + p.vx * .4; f.vy = -dy / d * 170 + p.vy * .4; if (!(this.yuckT > this.t)) { this.yuckT = this.t + .9; this.say('yuck', { x: p.x, y: p.y - p.r, k: f.k }); } }   // wrong food bounces off
      if (ok && d < p.r + f.r) {
        if (f.k === 'dna') { const q = 1 - crumbs(f) * .25; this.give(f.v * q, f.x, f.y); this.grow(f.v * .2 * q); this.say('orb'); }
        else { this.sv.eaten++; const q = (DIETS[this.sv.diet].meal || 1) * (1 - crumbs(f) * .25), v = (f.k === 'plant' ? 1.3 + st.plantX : 1.6) * q; this.give(v, f.x, f.y); this.grow(1.5 * q); p.hp = Math.min(st.maxHp, p.hp + (st.maxHp * .012 + st.mealHeal * st.D) * q); this.say('eat', { x: f.x, y: f.y, k: f.k }); }
        continue;
      }
      if (f.t > f.life || d > 1500) continue;
      out.push(f);
    }
    this.food = out;
  }
  stepMobs(dt) {
    const p = this.p, st = this.st;
    const hunters = this.kin.filter(k => k.role !== 'gatherer');
    for (const m of this.mobs) {
      if (m.dead) continue;
      for (const k in m.fx) if ((m.fx[k] -= dt) <= 0) delete m.fx[k];
      m.flash = Math.max(0, (m.flash || 0) - dt); m.hitCd -= dt; m.t -= dt; m.seen = (m.seen || 0) - dt;
      let T = p, d = hyp(p.x - m.x, p.y - m.y);
      const far = d > 1450; if (far && !m.boss && !m.adv && !m.raid && !m.stalker) { m.dead = 1; continue; } if (d > 1250 && m.adv && m.ai !== 'golden') continue;
      const safe = this.inNest(p); let vis = !safe && !p.safe && !(p.hidden && d > 110) && !this.reviving;
      if (!m.boss) for (const k of hunters) { const q = hyp(k.x - m.x, k.y - m.y); if (q < d * .7 && !this.inNest(k)) { T = k; d = q; vis = true; } }
      const dx = T.x - m.x, dy = T.y - m.y, ux = dx / (d || 1), uy = dy / (d || 1);
      if (m.held > this.t) { m.st = 'idle'; continue; }
      if (m.fx.stun) { this.steer(m, 0, 0, 0, dt, 6); this.env(m, dt); continue; }
      const sp = m.spd * (m.fx.slow ? .45 : 1) * (m.elite ? 1.08 : 1);
      if (m.boss) this.bossAI(m, dt, d, ux, uy, vis, sp); else this.mobAI(m, dt, T, d, ux, uy, vis, sp);
      this.env(m, dt); this.turn(m, dt, m.boss ? 4 : 7);
      // the nest bubble keeps ordinary creatures out
      if (!m.boss && !m.raid && !m.stalker && m.spd) for (const A of this.adv) if (A.puzzle && !A.done) { const nx = m.x - A.x, ny = m.y - A.y, q = hyp(nx, ny) || 1, lim = PUZ_R + m.r; if (q < lim) { m.x = A.x + nx / q * lim; m.y = A.y + ny / q * lim; } }
      if (m.weak && d < 380 && T === p && !(this.sv.seen ||= {})[m.key]) { this.sv.seen[m.key] = 1; if (!m.boss) this.say('newbeast', { id: m.id }); }
      if (!m.adv || m.ai === 'golden') for (const n of this.nests) if (n.down <= 0) { const nx = m.x - n.x, ny = m.y - n.y, q = hyp(nx, ny) || 1, lim = n.r + m.r; if (q < lim) { m.x = n.x + nx / q * lim; m.y = n.y + ny / q * lim; if (m.raid && m.hitCd <= 0 && !this.busy()) { m.hitCd = .8; n.hp -= m.dmg; this.say('nesthit', { x: m.x, y: m.y }); } } }
      if (m.dmg > 0 && m.hitCd <= 0) {
        if (this.touch(m, p.x, p.y, p.r * .8) && this.damage(m.dmg * (m.st === 'dash' ? 1.35 : 1), m.x, m.y)) m.hitCd = .7;
        else for (const k of this.kin) if (hyp(k.x - m.x, k.y - m.y) < k.r + m.r && !this.inNest(k)) { this.hurtKin(k, m.dmg); m.hitCd = .7; break; }
      }
    }
    if (this.mobs.some(m => m.dead)) this.mobs = this.mobs.filter(m => !m.dead);
    // gentle crowding
    const M = this.mobs; for (let i = 0; i < M.length; i++) for (let j = i + 1; j < M.length; j++) { const a = M[i], b = M[j], dx = b.x - a.x; if (dx > 70 || dx < -70) continue; const dy = b.y - a.y, q = (a.r + b.r) * .85, d2 = dx * dx + dy * dy; if (d2 < q * q && d2 > 0) { const d = Math.sqrt(d2), f = (q - d) * .12; if (a.spd && !a.boss) { a.x -= dx / d * f; a.y -= dy / d * f; } if (b.spd && !b.boss) { b.x += dx / d * f; b.y += dy / d * f; } } }
  }
  mobAI(m, dt, T, d, ux, uy, vis, sp) {
    const wander = (k = .5) => { if (m.t <= 0) { m.t = rnd(1.5, 4); m.wa = rnd(0, TAU); if (hyp(m.x, m.y) > this.S.R * .85) m.wa = Math.atan2(-m.y, -m.x); if (m.adv && m.tx !== undefined) m.wa = Math.atan2(m.ty - m.y, m.tx - m.x); } this.steer(m, Math.cos(m.wa || 0), Math.sin(m.wa || 0), sp * k, dt, 2.5); };
    if (m.raid) { const n = m.raid; if (n.down <= 0) { const nx = n.x - m.x, ny = n.y - m.y, q = hyp(nx, ny) || 1; if (!(vis && d < 170)) { this.steer(m, nx / q, ny / q, sp * 1.05, dt); return; } } else if (!vis) { wander(); return; } }
    const sense = (m.stalker ? 1500 : m.raid ? 300 : m.adv ? 330 : 430) * (m.seen > 0 ? 1.8 : 1), near = vis && d < sense, ai = m.ai;
    if (ai === 'robot') { robotAI(this, m, dt, T, d, ux, uy, sp, near, rnd); return; }
    if (ai === 'prey') { if (d < 170 && T === this.p && !(this.st.lure && m.id === 'wigglet')) this.steer(m, -ux, -uy, sp, dt, 4); else if (this.st.lure && d < 420 && d > 60) this.steer(m, ux, uy, sp * .7, dt); else wander(); }
    else if (ai === 'golden') { if (d < 420) { const s = Math.sin(this.t * 2 + m.seed) * .8, c = hyp(m.x, m.y) > this.S.R * .8 ? .9 : 0; let ax = -ux - uy * s - m.x / this.S.R * c * 1.6, ay = -uy + ux * s - m.y / this.S.R * c * 1.6; const l = hyp(ax, ay) || 1; this.steer(m, ax / l, ay / l, sp, dt, 5); } else wander(.4); }
    else if (ai === 'pod') { m.vx = m.vy = 0; if (vis && d < 330 && m.t <= 0) { m.t = rnd(2.4, 3.6); this.enemyShot(m, 'spit', Math.atan2(uy, ux)); } }
    else if (ai === 'rival') { m.vx = m.vy = 0; if (d < 560 && m.t <= 0 && this.mobs.filter(q => q.brood === m).length < 5) { m.t = 4.5; const a = rnd(0, TAU); this.mobFrom(pick(Object.keys(this.S.mobs).filter(k => MOBS[k].dmg)), m.x + Math.cos(a) * 80, m.y + Math.sin(a) * 80, { brood: m, seen: 6 }); } }
    else if (!near) wander(ai === 'lurk' ? 0 : .5);
    else if (ai === 'chase' || ai === 'swarm') { const s = ai === 'swarm' ? Math.sin(this.t * 5 + m.seed) * .7 : 0; this.steer(m, ux - uy * s, uy + ux * s, sp, dt, 4); }
    else if (ai === 'lurk') { if (m.st !== 'go') { this.steer(m, 0, 0, 0, dt); if (d < 190 || m.seen > 0) { m.st = 'go'; m.t = 3; this.say('alert', { x: m.x, y: m.y - m.r }); } } else { this.steer(m, ux, uy, sp, dt, 3); if (m.t <= 0) { m.st = 'idle'; m.seen = 0; m.t = 2; } } }
    else if (ai === 'charge') { if (m.st === 'wind') { this.steer(m, 0, 0, 0, dt, 6); m.a += angDiff(m.a, m.ca) * .2; if (m.t <= 0) { m.st = 'dash'; m.t = .55; m.vx = Math.cos(m.ca) * sp * 5.2; m.vy = Math.sin(m.ca) * sp * 5.2; } } else if (m.st === 'dash') { if (m.t <= 0) { m.st = 'idle'; m.t = rnd(1.2, 2); } } else { this.steer(m, ux, uy, sp, dt, 3); if (d < 260 && m.t <= 0) { m.st = 'wind'; m.t = .55; m.ca = Math.atan2(T.y + T.vy * .25 - m.y, T.x + T.vx * .25 - m.x); this.say('alert', { x: m.x, y: m.y - m.r }); } } }
    else if (ai === 'shoot') { const k = d > 260 ? 1 : d < 180 ? -1 : 0, s = Math.sin(m.seed) > 0 ? .6 : -.6; this.steer(m, ux * k - uy * s, uy * k + ux * s, sp, dt, 3); if (m.t <= 0 && d < 360) { m.t = rnd(1.7, 2.6) / this.V; const a = Math.atan2(T.y + T.vy * .3 - m.y, T.x + T.vx * .3 - m.x); const n = m.fan || (m.shot === 'shard' ? 3 : m.elite ? 3 : 1); for (let i = 0; i < n; i++) this.enemyShot(m, m.shot, a + (i - (n - 1) / 2) * .22); this.say('eshot', { x: m.x, y: m.y }); } }
    else if (ai === 'zapper') { if (m.st === 'wind') { this.steer(m, 0, 0, 0, dt, 5); if (m.t <= 0) { m.st = 'idle'; m.t = 2.2; this.say('shock', { x: m.x, y: m.y, r: 125 }); if (hyp(this.p.x - m.x, this.p.y - m.y) < 125 + this.p.r) this.damage(m.dmg, m.x, m.y); for (const k of this.kin) if (hyp(k.x - m.x, k.y - m.y) < 125) this.hurtKin(k, m.dmg); } } else { this.steer(m, ux, uy, sp, dt, 3); if (d < 100 && m.t <= 0) { m.st = 'wind'; m.t = .75; } } }
    else if (ai === 'pulse') { if (m.t <= 0) { m.t = 1.15; m.vx += (ux - uy * .25) * sp * 2.6; m.vy += (uy + ux * .25) * sp * 2.6; m.pu = 1; } m.pu = Math.max(0, (m.pu || 0) - dt * 1.6); m.vx *= 1 - 1.5 * dt; m.vy *= 1 - 1.5 * dt; }
    else if (ai === 'puff') { m.puff = clamp((m.puff || 0) + (d < 150 ? dt * 3 : -dt * 2), 0, 1); this.steer(m, ux, uy, sp * (1 - m.puff * .5), dt, 2); }
    else if (ai === 'trail') { this.steer(m, ux - uy * .5, uy + ux * .5, sp, dt, 3); if (m.t <= 0) { m.t = .55; this.shots.push({ foe: 1, x: m.x, y: m.y, vx: 0, vy: 0, life: 2.6, r: 24, dmg: m.dmg * .55, col: '#c98bff', w: 'epoison', ward: 1, pierce: 1, hits: new Set() }); } }
  }
  bossAI(m, dt, d, ux, uy, vis, sp) {
    m.awake = (m.awake || 0) - dt; const grown = this.sv.growth >= 1, mad = m.hp < m.maxHp * .5; sp *= mad ? 1.2 : 1;
    if (vis && d < (grown ? 520 : 330)) m.awake = Math.max(m.awake, grown ? 4 : 1);
    if (hyp(m.x - m.hx, m.y - m.hy) > (grown ? 1100 : 620) && !vis) m.awake = 0;
    if (m.st === 'idle') {
      if (m.awake > 0 && vis) {
        this.steer(m, d > 130 ? ux : 0, d > 130 ? uy : 0, sp, dt, 2);
        if (m.t <= 0 && d < 620) { const L = m.look.pat; m.pat = grown ? L[m.pi++ % L.length] : 'charge'; m.st = 'wind'; m.wind = m.t = (mad ? .6 : .85); m.ca = Math.atan2(uy, ux); this.say('bosswind', { pat: m.pat, x: m.x, y: m.y }); }
      } else { const hx = m.hx + Math.cos(this.t * .25) * 200 - m.x, hy = m.hy + Math.sin(this.t * .33) * 200 - m.y, q = hyp(hx, hy) || 1; this.steer(m, hx / q, hy / q, sp * .55, dt, 1.5); if (m.awake < -6) m.hp = Math.min(m.maxHp, m.hp + m.maxHp * .02 * dt); }
    } else if (m.st === 'wind') {
      this.steer(m, 0, 0, 0, dt, 5); if (m.t > .22) m.ca += angDiff(m.ca, Math.atan2(this.p.y - m.y, this.p.x - m.x)) * Math.min(1, 6 * dt); m.a += angDiff(m.a, m.ca) * Math.min(1, 9 * dt);
      if (m.t <= 0) this.bossGo(m, mad);
    } else { // acting
      if (m.pat === 'charge') { if (m.t < .25) this.steer(m, 0, 0, 0, dt, 5); }
      else if (m.pat === 'suck') { this.steer(m, ux, uy, sp * .5, dt); const p = this.p; if (d < 520 && vis) { const f = 215 * (1 - d / 620) * dt; p.x -= ux * f; p.y -= uy * f; } }
      else if (m.pat === 'beam') { m.a += angDiff(m.a, m.ca) * .5; m.ca += m.bs * dt; this.steer(m, 0, 0, 0, dt, 6); const p = this.p, dx = p.x - m.x, dy = p.y - m.y, cx = Math.cos(m.ca), cy = Math.sin(m.ca), f = dx * cx + dy * cy; if (f > 0 && f < 700 && Math.abs(dx * cy - dy * cx) < 20 + p.r * .6) this.damage(m.dmg, m.x, m.y); }
      else if (m.pat === 'spray') { this.steer(m, 0, 0, 0, dt, 4); if ((m.gt -= dt) <= 0) { m.gt = mad ? .13 : .18; m.ca += angDiff(m.ca, Math.atan2(uy, ux)) * .25; this.enemyShot(m, m.look.shot || 'spit', m.ca + rnd(-.35, .35)); this.say('eshot', { x: m.x, y: m.y }); } }
      else this.steer(m, 0, 0, 0, dt, 4);
      if (m.t <= 0) { m.st = 'idle'; m.t = mad ? 1 : 1.7; }
    }
  }
  bossGo(m, mad) {
    m.st = 'act'; this.say('bossact', { pat: m.pat, x: m.x, y: m.y });
    const k = m.look.shot || 'spit';
    if (m.pat === 'charge') { m.t = .85; const v = 560 + this.sv.stage * 12; m.vx = Math.cos(m.ca) * v; m.vy = Math.sin(m.ca) * v; }
    if (m.pat === 'spray') { m.t = 1.5; m.gt = 0; }
    if (m.pat === 'suck') m.t = 2.4;
    if (m.pat === 'beam') { m.t = 1.6; m.bs = (R() < .5 ? -1 : 1) * .75; m.ca -= m.bs * .6; }
    if (m.pat === 'ring') { m.t = .5; const n = 12 + Math.min(10, this.sv.stage) + (mad ? 5 : 0), o = rnd(0, 1); for (let i = 0; i < n; i++) this.enemyShot(m, k, (i + o) / n * TAU, { life: 3.4 }); if (mad) for (let i = 0; i < n; i++) this.enemyShot(m, k, (i + o + .5) / n * TAU, { life: 3.4, delay: .4 }); }
    if (m.pat === 'mines') { m.t = .5; for (let i = 0; i < 7; i++) { const a = rnd(0, TAU), q = rnd(60, 280); this.shots.push({ foe: 1, x: this.p.x + Math.cos(a) * q, y: this.p.y + Math.sin(a) * q, vx: 0, vy: 0, life: 5, r: 26, dmg: m.dmg * .8, col: k === 'goo' ? '#c98bff' : '#ff9a3c', w: 'emine', arm: 1, hits: new Set() }); } }
    if (m.pat === 'spawn') { m.t = .5; if (this.mobs.filter(q => q.brood === m).length < 7) for (let i = 0; i < 3 + (mad ? 1 : 0); i++) { const a = rnd(0, TAU); this.mobFrom(m.look.add || 'nipper', m.x + Math.cos(a) * m.r, m.y + Math.sin(a) * m.r, { brood: m, seen: 8 }); } }
  }
  hurtKin(k, v) { k.hp -= v * .8; k.flash = .12; if (k.hp <= 0 && !k.dead) { k.dead = 1; this.say('kindead', { x: k.x, y: k.y, role: k.role }); this.kin = this.kin.filter(q => q !== k); this.sv.kin = this.kin.map(k => ({ role: k.role })); } }
  stepKin(dt) {
    const p = this.p, st = this.st; let hi = 0;
    for (const k of [...this.kin]) {
      k.cd -= dt; k.t -= dt; k.flash = Math.max(0, (k.flash || 0) - dt); const sp = st.speed * 1.02;
      k.hp = Math.min(k.maxHp, k.hp + k.maxHp * (this.inNest(k) ? .2 : .015) * dt);
      const go = (x, y, s = 1, stop = 20) => { const dx = x - k.x, dy = y - k.y, d = hyp(dx, dy) || 1; if (d > stop) this.steer(k, dx / d, dy / d, sp * s * Math.min(1, d / 60 + .3), dt, 4); else this.steer(k, 0, 0, 0, dt, 4); return d; };
      const shootAt = (rg, dm) => { const m = this.nearest(k.x, k.y, rg, 1); if (m && k.cd <= 0 && (!m.boss || this.sv.growth >= 1)) { k.cd = rnd(.75, 1); this.shoot(k, 'spit', Math.atan2(m.y + m.vy * .2 - k.y, m.x + m.vx * .2 - k.x), dm * this.KM * st.kinX, { friendly: 1, r: 4, kin: 1 }); this.say('kinshot', { x: k.x, y: k.y }); } return m; };
      if (k.role === 'hunter') { const i = hi++, a = p.a + Math.PI + (i % 2 ? .75 : -.75) * (1 + (i >> 1) * .5), q = 62 + (i >> 1) * 26 + p.r; const d = go(p.x + Math.cos(a) * q, p.y + Math.sin(a) * q, 1.15, 14); if (d > 1100) { k.x = p.x - 200; k.y = p.y; } shootAt(330, 6.5); }
      else if (k.role === 'guard') { const n = this.nests[(k.seed | 0) % this.nests.length], m = this.nearest(n.x, n.y, n.r + 230, 1); if (m && !m.boss) go(n.x + (m.x - n.x) * .6, n.y + (m.y - n.y) * .6, 1, 40); else go(n.x + Math.cos(this.t * .5 + k.seed) * n.r * .75, n.y + Math.sin(this.t * .5 + k.seed) * n.r * .75, .6); shootAt(360, 10); }
      else { // gatherer
        const n = this.nests.reduce((a, b) => hyp(a.x - k.x, a.y - k.y) < hyp(b.x - k.x, b.y - k.y) ? a : b);
        if (k.bag >= 3) { if (go(n.x, n.y, .9) < n.r * .6) { this.give(k.bag * 1.6 * st.kinX, k.x, k.y); this.grow(.8); k.bag = 0; this.say('deliver', { x: k.x, y: k.y }); } }
        else { if (!k.f || !this.food.includes(k.f)) { if (k.t <= 0) { k.t = 1; k.f = null; let bd = 850; for (const f of this.food) { const q = hyp(f.x - k.x, f.y - k.y); if (q < bd && hyp(f.x - n.x, f.y - n.y) < 950) { bd = q; k.f = f; } } if (!k.f && hyp(p.x - n.x, p.y - n.y) > 1300) { k.idle = (k.idle || 0) + 1; if (k.idle > 9) { k.idle = 0; this.give(4 * st.kinX, k.x, k.y); } } } } if (k.f) { if (go(k.f.x, k.f.y, .85, 4) < k.r + k.f.r + 4) { this.food.splice(this.food.indexOf(k.f), 1); k.f = null; k.bag++; } } else go(n.x + Math.cos(k.seed) * 60, n.y + Math.sin(k.seed) * 60, .6); }
      }
      this.env(k, dt, 1, st.grip + .3); this.turn(k, dt);
      for (const s of this.shots) if (s.foe && !s.arm && !s.hits.has(k) && hyp(s.x - k.x, s.y - k.y) < s.r + k.r) { s.hits.add(k); this.hurtKin(k, s.dmg * .6); if (!s.pierce) s.life = 0; }
    }
  }
  stepShots(dt) {
    const p = this.p, add = [];
    for (const s of this.shots) {
      if (s.delay > 0) { s.delay -= dt; continue; }
      s.life -= dt; if (s.life <= 0 && !s.boom) { if (s.aoe && !s.foe) s.boom = 1; else continue; }
      if (s.home) { const m = this.nearest(s.x, s.y, 330, 1) || this.nearest(s.x, s.y, 240); if (m) { const a = Math.atan2(s.vy, s.vx), b = a + clamp(angDiff(a, Math.atan2(m.y - s.y, m.x - s.x)), -7 * dt, 7 * dt), v = hyp(s.vx, s.vy); s.vx = Math.cos(b) * v; s.vy = Math.sin(b) * v; } }
      const ghost = s.gun && robotShot(this, s, dt); if (s.life <= 0) continue; s.x += s.vx * dt; s.y += s.vy * dt;
      if (s.pw && popBaby(this, s)) { s.life = 0; if (s.aoe) s.aoe = 0; continue; }
      if (s.pw && s.life > 0) { const q = this.shots.find(q => q.gun === 'torpedo' && q.life > 0 && hyp(q.x - s.x, q.y - s.y) < q.r + s.r + 6); if (q) { q.life = 0; this.say('boom', { x: q.x, y: q.y, r: 46, col: q.col }); if (!s.pierce) { s.life = 0; continue; } } }   // torpedoes can be shot down
      if (this.adv.some(A => A.puzzle && (s.foe ? !A.done && hyp(A.x - s.x, A.y - s.y) < PUZ_R : s.pz === A && hyp(A.x - s.x, A.y - s.y) > PUZ_R + 30))) { s.life = 0; continue; }
      if (s.pw && s.life > 0) for (const A of this.adv) if (A.puzzle && popShot(this, A, s.x, s.y, s.r)) { s.life = 0; if (s.aoe) s.aoe = 0; break; }
      if ((s.vx || s.vy) && !(ghost && s.gun !== 'spring') && this.mach.length && this.hitsMachine(s)) { if (s.aoe && !s.foe) s.boom = 1; else s.life = 0; this.say('tink', { x: s.x, y: s.y, col: s.col }); }
      if ((s.vx || s.vy) && !ghost) for (const o of this.rocks) if (hyp(o.x - s.x, o.y - s.y) < o.r) { if (s.aoe && !s.foe) s.boom = 1; else s.life = 0; this.say('tink', { x: s.x, y: s.y, col: s.col }); break; }
      if (s.foe) {
        if (this.nests.some(n => n.down <= 0 && hyp(n.x - s.x, n.y - s.y) < n.r)) { s.life = 0; continue; }
        if (s.life > 0 && hyp(p.x - s.x, p.y - s.y) < s.r + p.r * .8 && !(!p.safe && !this.inNest(p) && mirrored(this, p, s))) { if (s.gun === 'whirl') this.damage(s.dmg * 1.1 * dt, s.x, s.y, { dot: 1, ward: 1 }); else if (s.w === 'epoison') this.damage(s.dmg * 1.6 * dt, s.x, s.y, { dot: 1, ward: 1 }); else if (this.damage(s.dmg, s.x, s.y, { slow: s.slow, ward: s.burn }) && !s.pierce) s.life = 0; }
      } else if (s.life > 0 || s.boom) {
        if (!s.boom) for (const m of this.mobs) if (!s.hits.has(m) && !m.dead && this.touch(m, s.x, s.y, s.r)) { s.hits.add(m); const v = hyp(s.vx, s.vy) || 1; if (s.aoe) { s.boom = 1; } else this.hurt(m, s.dmg, s.vx / v, s.vy / v, s.w === 'bubble' ? 160 : 45, { slow: s.slow, stun: s.stun, w: s.w, own: !!s.pw || !!s.own, c: s.c }); if (!s.pierce) { s.life = 0; } break; }
        if (s.boom) { this.blast(s.x, s.y, s.aoe, s.dmg, { slow: s.slow, w: s.w, own: !!s.pw, c: s.c }); this.say('boom', { x: s.x, y: s.y, r: s.aoe, col: s.col }); if (s.burst) for (let i = 0; i < s.burst; i++) add.push([s, i / s.burst * TAU]); s.life = 0; }
      }
    }
    this.shots = this.shots.filter(s => s.life > 0 || s.delay > 0);
    for (const [s, a] of add) this.shoot({ x: s.x, y: s.y, r: 10 }, 'shard', a, s.dmg * .3, { friendly: 1, col: '#ffb08a', life: .35 });
    if (this.shots.length > 260) this.shots.splice(0, this.shots.length - 260);
  }
  stepNests(dt) {
    for (const n of this.nests) {
      if (n.down > 0) { n.down -= dt; if (n.down <= 0) { n.hp = n.maxHp * .5; this.say('nestup', { x: n.x, y: n.y }); } }
      else { if (!this.raid) n.hp = Math.min(n.maxHp, n.hp + n.maxHp * .03 * dt); if (n.hp <= 0) { n.down = 40; this.say('nestdown', { x: n.x, y: n.y }); } }
      if (n.lv >= 3 && n.down <= 0 && (n.cd = (n.cd || 0) - dt) <= 0) { const m = this.nearest(n.x, n.y, n.r + 190, 1); if (m && !m.boss) { n.cd = 1.3 - n.lv * .15; this.shoot({ x: n.x, y: n.y, r: 20 }, 'spore', Math.atan2(m.y - n.y, m.x - n.x), 11 * this.KM, { friendly: 1 }); } else n.cd = .3; }
    }
    if (this.raid) { const left = this.mobs.filter(m => m.raid); if (!left.length) { const n = this.raid.nest; for (let i = 0; i < 6; i++) this.addFood('dna', n.x, n.y - 30, 3, rnd(40, 160)); this.say('raidwon'); this.raid = null; this.raidT = rnd(130, 190); } else if ((this.raid.t -= dt) <= 0) { left.forEach(m => m.raid = null); this.raid = null; this.raidT = 150; } }
    else if (this.sv.stage > 1 && this.t > 70 && !(this.boss && this.boss.awake > 0) && !this.busy() && (this.raidT -= dt) <= 0) {
      const n = pick(this.nests), ids = Object.keys(this.S.mobs).filter(k => MOBS[k].dmg && MOBS[k].ai !== 'lurk'), a = rnd(0, TAU), rival = this.mobs.some(m => m.ai === 'rival'); const N = 3 + Math.min(4, this.sv.stage >> 1) + (rival ? 1 : 0);
      for (let i = 0; i < N; i++) { const q = a + i * .16, m = this.mobFrom(pick(ids), n.x + Math.cos(q) * 640, n.y + Math.sin(q) * 640, { raid: n, elite: i === 0 && this.sv.stage > 2 }); m.look = { ...m.look, flag: 1 }; }
      this.raid = { nest: n, t: 75 }; this.say('raid', { x: n.x, y: n.y });
    }
  }
  stepHazards(dt) {
    const p = this.p;
    for (const h of this.hz) {
      const d = hyp(h.x - p.x, h.y - p.y);
      if (h.type === 'sting') { if (d < h.r + p.r * .8) this.damage(9 * this.M, h.x, h.y, { ward: 1 }); }
      if (h.type === 'vent') { h.t = (h.t + dt) % 6; h.on = h.t > 3.8; if (h.on && d < h.r + p.r && !p.safe) { this.damage(20 * this.M * dt, h.x, h.y, { dot: 1, ward: 1 }); const q = d || 1; p.vx += (p.x - h.x) / q * 700 * dt; p.vy += (p.y - h.y) / q * 700 * dt; } if (h.on) for (const m of this.mobs) if (!m.boss && !m.adv && hyp(m.x - h.x, m.y - h.y) < h.r && !(m.vt > this.t)) { m.vt = this.t + .6; this.hurt(m, 14 * this.S.P, 0, 0, 0); } }
      if (h.type === 'cloud') { h.a += rnd(-.6, .6) * dt; if (hyp(h.x, h.y) > this.S.R * .85) h.a = Math.atan2(-h.y, -h.x); h.x += Math.cos(h.a) * 16 * dt; h.y += Math.sin(h.a) * 16 * dt; if (d < h.r * .85) this.damage(8 * this.M * dt, h.x, h.y, { dot: 1, ward: 1 }); }
      if (h.type === 'zap') { h.t = (h.t + dt) % 5; const on = h.t > 3.9; if (on && !h.on) { this.say('shock', { x: h.x, y: h.y, r: h.r + 45 }); if (d < h.r + 45 + p.r) this.damage(18 * this.M, h.x, h.y, { ward: 1 }); for (const m of this.mobs) if (!m.boss && !m.adv && hyp(m.x - h.x, m.y - h.y) < h.r + 45) this.hurt(m, 25 * this.S.P, 0, 0, 0, { stun: 1 }); } h.on = on; }
    }
    if (this.S.rain && (this.rainT -= dt) <= 0) { this.rainT = rnd(5, 9); const q = this.ring(60, 420); if (q) { this.hz.push({ type: 'drop', x: q[0], y: q[1], r: 120, t: 1.3 }); this.say('rainwarn', { x: q[0], y: q[1] }); } }
    for (const h of this.hz) if (h.type === 'drop' && (h.t -= dt) <= 0) { h.dead = 1; this.say('splash', { x: h.x, y: h.y, r: h.r }); for (const e of [p, ...this.mobs, ...this.kin]) if (!e.boss && e.spd !== 0) { const dx = e.x - h.x, dy = e.y - h.y, d = hyp(dx, dy) || 1; if (d < 230) { e.vx += dx / d * 520 * (1 - d / 260); e.vy += dy / d * 520 * (1 - d / 260); } } for (let i = 0; i < 4; i++) this.addFood('plant', h.x, h.y, 1, rnd(40, 160)); this.addFood('dna', h.x, h.y, 2, 40); }
    if (this.hz.some(h => h.dead)) this.hz = this.hz.filter(h => !h.dead);
  }
  stepAdv(dt) {
    const p = this.p;
    for (const A of this.adv) {
      if (A.done) { A.t += dt; continue; }
      if (A.puzzle) { if (!A.seen && hyp(A.x - p.x, A.y - p.y) < 480) { A.seen = true; this.say('adv', { a: A }); } stepPuzzle(this, A, dt, R); continue; }
      const d = hyp(A.x - p.x, A.y - p.y);
      if (!A.seen && (d < 480 || A.type === 'golden' && A.list.some(m => hyp(m.x - p.x, m.y - p.y) < 450))) { A.seen = true; this.say('adv', { a: A }); }
      if (A.type === 'babies') stepBabies(this, A, dt);
      else if (A.type === 'rings') { if (A.st > 0) { A.t -= dt; if (A.t <= 0) { A.st = 0; this.say('ringfail'); } } const g = A.list[A.st]; if (g && hyp(g.x - p.x, g.y - p.y) < 52 + p.r * .5) { A.st++; A.t = 3.4; this.say('ring', { x: g.x, y: g.y, i: A.st }); if (A.st >= A.list.length) this.finish(A); } }
      else { A.list = A.list.filter(m => !m.dead); A.left = A.list.length; if (!A.list.length) { if (A.type === 'golden') { A.x = p.x; A.y = p.y - 40; } this.finish(A); } else if (A.type === 'golden') { A.x = A.list[0].x; A.y = A.list[0].y; } }
    }
  }
  puzzleDone(A) { for (const q of this.seats ? [this.who(0), this.who(1)] : [this.p]) if (hyp(A.x - q.x, A.y - q.y) < PUZ_R + 60) q.inv = Math.max(q.inv, 2.5);   // time to swim off
    // harder waters and longer puzzles pay more
    this.sv.puzzles = (this.sv.puzzles || 0) + 1; const s = this.sv.stage, v = (14 + 8 * s) * (s > 10 ? 1.5 : 1), was = this.sv.dna; this.give(v, A.x, A.y); this.grow(this.S.grow * .04);
    this.say('puzdone', { a: A, x: A.x, y: A.y, v: Math.round(this.sv.dna - was) }); for (let i = 0; i < 6; i++) this.addFood('dna', A.x, A.y, 2, rnd(50, 170));
  }
  // ---------- how the nests look
  look() { const n = this.sv.nest ||= {}; n.style ||= 'leaf'; n.dome ||= 'sun'; n.decor ||= {}; n.own ||= { leaf: 1, sun: 1 }; return n; }
  cosy() { return Object.keys(this.look().decor).length; }
  buyLook(kind, id) { const n = this.look(), T = NEST[kind][id]; if (!n.own[id]) { if (T.t > this.sv.stage || this.sv.dna < T.c) return false; this.sv.dna -= T.c; n.own[id] = 1; if (kind === 'decor') n.decor[id] = 1; else n[kind] = id; return true; } if (kind === 'decor') { if (n.decor[id]) delete n.decor[id]; else n.decor[id] = 1; } else n[kind] = id; return true; }
  finish(A) { A.done = true; A.t = 0; this.sv.advDone++; this.say('advdone', { a: A }); for (let i = 0; i < 8; i++) this.addFood('dna', A.x, A.y, 3, rnd(60, 220)); this.grow(6); if (!this.unlock(A.prize, A.x, A.y)) for (let i = 0; i < 6; i++) this.addFood('dna', A.x, A.y, 3, rnd(60, 220)); }

  // ---------- things you do at the nest ----------
  hatchCost() { return Math.round(14 * this.G * (1 + .22 * this.kin.length)); }
  hatch(role) { const c = this.hatchCost(); if (this.sv.dna < c || this.kin.length >= this.st.broodMax) return false; this.sv.dna -= c; this.addKin(role); this.sv.kin = this.kin.map(k => ({ role: k.role })); this.say('hatch', { x: this.p.x, y: this.p.y }); return true; }
  setRole(k, role) { k.role = role; this.sv.kin = this.kin.map(k => ({ role: k.role })); }
  nestCost() { return Math.round(28 * this.G * this.nests.length); }
  canBuild() { const p = this.p; return this.nests.length < (this.sv.stage > 10 ? 6 : 4) && !this.mach.some(m => hyp(m.x - p.x, m.y - p.y) < m.reach + 190) && !this.nests.some(n => hyp(n.x - p.x, n.y - p.y) < 520) && !this.adv.some(a => !a.done && hyp(a.x - p.x, a.y - p.y) < 330) && !(this.boss && hyp(this.boss.x - p.x, this.boss.y - p.y) < 420); }
  buildNest() { const c = this.nestCost(); if (!this.canBuild() || this.sv.dna < c) return false; this.sv.dna -= c; this.nests.push(this.mkNest(this.p.x, this.p.y)); this.say('nest', { x: this.p.x, y: this.p.y }); return true; }
  upNestCost(n) { return Math.round(40 * n.lv * this.G); }
  upNest(n) { const c = this.upNestCost(n); if (n.lv >= maxNest(this.sv.stage) || this.sv.dna < c) return false; this.sv.dna -= c; n.lv++; Object.assign(n, { ...this.mkNest(n.x, n.y, n.lv), k: n.k }); if (n === this.nests[0]) this.sv.nestLv = n.lv; this.say('nest', { x: n.x, y: n.y }); return true; }
  isOpen(id) { const P = PARTS[id]; return this.sv.unlocked[id] || !P.rare && P.t <= this.sv.stage; }
  put(slot, id) { const sv = this.sv, old = sv.body[slot], P = PARTS[id]; if (!this.isOpen(id) || P.slot !== slotType(slot) || !slotsFor(sv.segs).includes(slot)) return false; const c = partCost(id, sv.diet), back = old ? old.paid : 0; if (sv.dna + back < c) return false; sv.dna += back - c; sv.body[slot] = { id, lv: 1, paid: c }; this.mouthDiet(); this.recalc(); return true; }
  mouthDiet() { const m = this.sv.body.mouth, d = m && PARTS[m.id].diet; if (!d || d === this.sv.diet) return false; this.sv.diet = d; return true; }
  remove(slot) { const o = this.sv.body[slot]; if (!o || slot === 'mouth') return false; this.sv.dna += o.paid; delete this.sv.body[slot]; this.recalc(); return true; }
  levelUp(slot) { const sv = this.sv, o = sv.body[slot]; if (!o || o.lv >= maxLv(sv.stage)) return false; const c = levelCost(o.id, o.lv, sv.diet); if (sv.dna < c) return false; sv.dna -= c; o.paid += c; o.lv++; this.recalc(); return true; }
  longer() { const sv = this.sv, c = BODY_COST[sv.segs + 1]; if (sv.segs >= segCap(sv.stage) || sv.dna < c) return false; sv.dna -= c; sv.segs++; this.p.sp = null; this.recalc(); return true; }
  trait(id) { const sv = this.sv, lv = sv.traits[id] || 0, c = traitCost(id, lv); if (lv >= TRAITS[id].max || sv.dna < c) return false; sv.dna -= c; sv.traits[id] = lv + 1; this.recalc(); return true; }
  advance() { const sv = this.sv; if (!this.portal) return false; sv.kin = this.kin.map(k => ({ role: k.role })); sv.stage++; sv.growth = 0; sv.nestLv = 1; this.load(); return true; }
  restart() { const sv = this.sv; sv.dna = Math.floor(sv.dna * .8); sv.growth = Math.min(sv.growth, .5); sv.kin = [{ role: 'hunter' }, { role: 'hunter' }]; this.extinct = false; this.load(); }
}

// The bendy spine that follows the head, shared by drawing and by hits on long creatures
export function spine(e, n, r) {
  const rs = radii(n, r), hx = e.x + Math.cos(e.a) * r * .25 * (n - 1), hy = e.y + Math.sin(e.a) * r * .25 * (n - 1);
  if (!e.sp || e.sp.length !== n || hyp(e.sp[0].x - hx, e.sp[0].y - hy) > 300) { let d = 0; e.sp = rs.map((q, i) => { d += i ? (rs[i - 1] + q) * .56 : 0; return { x: hx - Math.cos(e.a) * d, y: hy - Math.sin(e.a) * d, r: q, a: e.a }; }); return e.sp; }
  const sp = e.sp; sp[0].x = hx; sp[0].y = hy; sp[0].a = e.a; sp[0].r = rs[0];
  for (let i = 1; i < n; i++) { const a = sp[i - 1], b = sp[i], L = (rs[i - 1] + rs[i]) * .56; let an = Math.atan2(a.y - b.y, a.x - b.x); an = a.a + clamp(angDiff(a.a, an), -.75, .75); b.x = a.x - Math.cos(an) * L; b.y = a.y - Math.sin(an) * L; b.a = an; b.r = rs[i]; }
  return sp;
}
