// Two players in the same water. The rules stay the ones in sim.js: this class just hands the
// "you" of the game (w.p, w.st and your part of the save) from one player to the other.
import { World, newSave, hyp, clamp } from './sim.js';
import { stepCoral } from './coral.js';
const OWN = ['body', 'diet', 'segs', 'hue', 'pattern', 'dna', 'weapon', 'traits', 'skin'], NOW = ['p', 'st', 'atNest', 'want', 'yuckT', 'yuckTold', 'yuckN', 'trT'];
export const WAIT = 12;   // seconds in the bubble before one of the young takes your place

export function newDuo(a, b, mode = 1) { // a, b: { diet, hue }
  const mk = q => { const s = newSave('', q.diet, mode); if (q.hue !== undefined) s.hue = q.hue; return s; }, s1 = mk(a), s2 = mk(b);
  return { ...s1, name: 'Team', duo: [s1, s2].map(s => Object.fromEntries(OWN.map(k => [k, s[k]]))), kin: [{ role: 'hunter' }, { role: 'hunter' }] };
}

export class Duo extends World {
  use(i) { if (i === this.cur) return this; this.stash(); this.cur = i; const s = this.seats[i]; for (const k of OWN) this.sv[k] = s.own[k]; for (const k of NOW) this[k] = s[k]; return this; }
  stash() { const s = this.seats[this.cur]; for (const k of OWN) s.own[k] = this.sv[k]; for (const k of NOW) s[k] = this[k]; }
  load() {
    const sv = this.sv; if (!this.seats) { this.seats = sv.duo.map(own => ({ own })); this.cur = 0; Object.assign(sv, Object.fromEntries(OWN.map(k => [k, sv.duo[0][k]]))); }
    this.use(0); this.ready = false; super.load(); this.S = { ...this.S, grow: this.S.grow * 1.6, n0: Math.round(this.S.n0 * 1.3) }; if (this.boss) this.boss.hp = this.boss.maxHp = this.boss.hp * 1.6;
    this.stash(); const p1 = this.p; p1.x = -45;
    this.use(1); this.mouthDiet(); this.p = null; this.recalc(); this.p = { ...p1, x: 45, fx: {}, seed: 6, hp: this.st.maxHp, en: this.st.maxEn }; this.stash();
    this.kin.forEach((k, i) => k.seat = i % 2); this.use(0); this.ready = true;
  }
  other(i = this.cur) { return this.seats[1 - i]; }
  who(i) { return i === this.cur ? this.p : this.seats[i].p; }
  busy() { return !!(this.solving(this.who(0)) || this.solving(this.who(1))); }
  up(i) { return !(this.who(i).down > 0); }
  near(x, y) { const a = this.up(0), b = this.up(1); if (a !== b) return a ? 0 : 1; const p = this.who(0), q = this.who(1); return hyp(p.x - x, p.y - y) <= hyp(q.x - x, q.y - y) ? 0 : 1; }
  say(kind, o = {}) { this.ev.push({ t: kind, pi: this.cur, ...o }); }
  give(d, x, y) { const was = this.sv.dna; super.give(d, x, y); if (this.ready) this.other().own.dna += this.sv.dna - was; }   // what one finds pays both
  mobFrom(id, x, y, o) { const m = super.mobFrom(id, x, y, o); m.hp = m.maxHp = m.hp * 1.25; return m; }
  addKin(role) { super.addKin(role); const k = this.kin.at(-1); k.seat = this.kin.filter(q => q !== k && q.seat === 0).length > this.kin.filter(q => q.seat === 1).length ? 1 : 0; }
  ring(min, max) { for (let i = 0; i < 6; i++) { const q = super.ring(min, max); if (!q || !this.ready) return q; const o = this.who(1 - this.cur); if (hyp(o.x - q[0], o.y - q[1]) > min) return q; } return null; }
  // run one part of the rules twice, each time with the things that belong to that player
  split(key, seat, run) { const all = this[key], part = [[], []]; for (const e of all) part[seat(e)].push(e); const out = []; for (const i of [0, 1]) { this.use(i); this[key] = part[i]; run(i); out.push(...this[key]); } this[key] = out; }
  step(dt, inps) {
    this.t += dt; this.sv.time += dt; this.tick = (this.tick || 0) + 1; this.use(this.tick % 2); this.stepWater(dt);
    for (const i of [0, 1]) { this.use(i); this.sizeUp(); const n = this.shots.length; if (this.p.down > 0) this.floatOn(dt); else this.player(dt, inps[i]); for (let k = n; k < this.shots.length; k++) this.shots[k].by = i; }
    this.split('food', f => this.near(f.x, f.y), () => this.stepFood(dt));
    this.split('mobs', m => this.near(m.x, m.y), () => this.stepMobs(dt));
    this.split('kin', k => this.up(k.seat || 0) ? k.seat || 0 : 1 - (k.seat || 0), () => this.stepKin(dt)); this.sv.kin = this.kin.map(k => ({ role: k.role }));
    this.split('shots', s => s.foe ? this.near(s.x, s.y) : s.by || 0, () => this.stepShots(dt));
    this.use(0); this.stepNests(dt); this.hazardsBoth(dt);
    this.split('adv', A => this.solver(A), () => this.stepAdv(dt)); this.use(this.tick % 2); stepCoral(this, dt);
    this.use(this.up(this.tick >> 4 & 1) ? this.tick >> 4 & 1 : 1 - (this.tick >> 4 & 1));
    this.spawnT -= dt; if (this.spawnT <= 0) { this.spawnT = .42; if (this.mobs.filter(m => !m.boss && !m.adv && !m.raid && !m.stalker).length < this.S.n0) this.spawnMob(); }
    this.foodT -= dt; if (this.foodT <= 0) { this.foodT = .22; this.foodEven(); }
    for (const i of [0, 1]) { this.use(i); if (this.p.hp <= 0 && !(this.p.down > 0)) this.die(); }
    if (!this.up(0) && !this.up(1)) this.bothDown(); this.stash();
  }
  solver(A) { // the player who is doing the adventure
    if (A.type === 'babies') return this.closer(A.list.filter(b => b.st < 2).concat(A));   // babies look at both of you themselves
    if (A.type === 'rings') return this.closer([A.list[A.st] || A]); if (A.puzzle && !A.done) return this.closer([...(A.items || []).filter(q => !q.gone), ...(A.balls || []).filter(b => !b.home), A]); return this.near(A.x, A.y);
  }
  closer(L) { const d = i => this.up(i) ? Math.min(...L.map(q => hyp(q.x - this.who(i).x, q.y - this.who(i).y))) : 1e9; return d(0) <= d(1) ? 0 : 1; }
  hazardsBoth(dt) { // the clock of every danger runs once, but it can hurt both
    const was = new Map(this.hz.map(h => [h, h.on])), drops = this.hz.filter(h => h.type === 'drop' && h.t <= dt); super.stepHazards(dt); this.use(1); if (!this.up(1)) return; const p = this.p;
    for (const h of this.hz) { const d = hyp(h.x - p.x, h.y - p.y);
      if (h.type === 'sting' && d < h.r + p.r * .8) this.damage(9 * this.M, h.x, h.y, { ward: 1 });
      if (h.type === 'vent' && h.on && d < h.r + p.r && !p.safe) { this.damage(20 * this.M * dt, h.x, h.y, { dot: 1, ward: 1 }); p.vx += (p.x - h.x) / (d || 1) * 700 * dt; p.vy += (p.y - h.y) / (d || 1) * 700 * dt; }
      if (h.type === 'cloud' && d < h.r * .85) this.damage(8 * this.M * dt, h.x, h.y, { dot: 1, ward: 1 });
      if (h.type === 'zap' && h.on && !was.get(h) && d < h.r + 45 + p.r) this.damage(18 * this.M, h.x, h.y, { ward: 1 }); }
    for (const h of drops) { const dx = p.x - h.x, dy = p.y - h.y, d = hyp(dx, dy) || 1; if (d < 230) { p.vx += dx / d * 520 * (1 - d / 260); p.vy += dy / d * 520 * (1 - d / 260); } }
  }
  // ---- eaten: you float in a bubble until your friend pops it
  die() { const p = this.p; this.sv.deaths++; this.say('die', { x: p.x, y: p.y }); Object.assign(p, { down: WAIT, sip: null, hp: 0, inv: 9, vx: 0, vy: 0, hold: 0, fx: {} }); this.want = null; this.say('bubbled', { x: p.x, y: p.y }); }
  floatOn(dt) {
    const p = this.p, o = this.who(1 - this.cur), dx = o.x - p.x, dy = o.y - p.y, d = hyp(dx, dy) || 1; p.inv = 9; p.atNest = false; this.atNest = null; p.x += dx / d * 26 * dt; p.y += dy / d * 26 * dt; p.a += dt * .7; p.flash = 0;
    if (this.up(1 - this.cur) && d < o.r + 46) { this.wakeUp(p.x, p.y, .5); this.say('freed', { x: p.x, y: p.y }); return; }
    p.down = Math.max(.01, p.down - dt); if (p.down <= .01 && this.kin.length) this.hatchInto();
  }
  wakeUp(x, y, k) { const p = this.p; Object.assign(p, { down: 0, x, y, vx: 0, vy: 0, hp: this.st.maxHp * k, en: this.st.maxEn, inv: 2.5, calm: 9, sp: null }); }
  hatchInto() { const p = this.p, k = this.kin.find(k => k.role === 'hunter') || this.kin[0]; this.kin.splice(this.kin.indexOf(k), 1); const n = this.nests.reduce((a, b) => hyp(a.x - p.x, a.y - p.y) < hyp(b.x - p.x, b.y - p.y) ? a : b); this.wakeUp(n.x, n.y + 40, 1); this.say('reborn', { left: this.kin.length }); }
  bothDown() {
    if (!this.kin.length) { this.extinct = true; this.say('extinct'); return; } if (this.boss) { this.boss.awake = 0; this.boss.hp = Math.min(this.boss.maxHp, this.boss.hp + this.boss.maxHp * .1); }
    this.use(0); this.hatchInto(); const p = this.p; this.use(1); this.wakeUp(p.x + 60, p.y, 1); this.say('reborn', { left: this.kin.length });
  }
  advance() { this.use(0); return super.advance(); }
  restart() { this.use(0); super.restart(); }
  brood() { return Math.max(this.st.broodMax, this.other().st.broodMax); }   // one family, so the better parent counts
  hatch(role) { const was = this.st.broodMax; this.st.broodMax = this.brood(); const ok = super.hatch(role); this.st.broodMax = was; return ok; }
  pack() { this.stash(); return { ...this.sv, duo: this.seats.map(s => ({ ...s.own, dna: Math.floor(s.own.dna) })) }; }
}
