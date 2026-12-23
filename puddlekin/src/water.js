// Moving water: currents that carry everything, and simple machines that stir, block and squash.
const TAU = Math.PI * 2, hyp = Math.hypot, clamp = (v, a, b) => v < a ? a : v > b ? b : v, CELL = 50;

// weak: the weapon that breaks it. Each one can be grown by the time the machine first shows up.
export const MACHINES = {
  wheel: { n: 'Paddle Wheel', d: 'It spins the water round and shoves you with its paddles.', weak: 'goo', why: 'gums up the paddles', reach: 118 },
  screw: { n: 'Water Screw', d: 'It blows out a strong jet. Go around, or swim hard!', weak: 'spore', why: 'sprout inside and clog the pipe', reach: 95 },
  lever: { n: 'Swinging Lever', d: 'A big arm that sweeps back and forth. Slip past when it is away.', weak: 'bubble', why: 'float the heavy weight away', reach: 165 },
  press: { n: 'The Squasher', d: 'Two blocks slam together. Wait for the shake, then go!', weak: 'shard', why: 'crack the stone blocks', reach: 165 },
  gears: { n: 'Grinding Gears', d: 'Do not touch the teeth. Enemies can fall in too…', weak: 'zap', why: 'shocks the metal', reach: 150 },
};

export const STRONG = ['urchin', 'beam'];   // these break every machine
export const breaks = (weapon, kind) => MACHINES[kind].weak === weapon || STRONG.includes(weapon);
export const MACHINE_HP = 6;

// ---------- currents: loops of flowing water, worked out once on a grid
export class Flow {
  constructor(S, rnd) {
    this.R = S.R; this.n = Math.ceil(S.R * 2 / CELL) + 3; const N = this.n * this.n; this.x = new Float32Array(N); this.y = new Float32Array(N); const wt = new Float32Array(N); this.loops = [];
    const [count, power] = S.flow || [1, 50]; this.power = power;
    for (let l = 0; l < count; l++) {
      const dir = l % 2 ? -1 : 1, base = S.R * (count === 1 ? .55 : .36 + .46 * l / (count - 1)), a0 = rnd(0, TAU), w1 = rnd(.1, .2), w2 = rnd(.05, .1), k1 = 2 + (l % 2), k2 = 3 + (l % 3), wide = 105 + power * .35;
      const at = a => { const r = Math.min(S.R - 130, base * (1 + w1 * Math.sin(a * k1 + a0) + w2 * Math.sin(a * k2 - a0))); return [Math.cos(a) * r, Math.sin(a) * r]; }, pts = [];
      const M = Math.ceil(base * TAU / 40); for (let i = 0; i < M; i++) { const a = i / M * TAU, [x, y] = at(a), [u, v] = at(a + dir * .02), d = hyp(u - x, v - y) || 1; pts.push([x, y, (u - x) / d, (v - y) / d]); }
      this.loops.push({ pts, wide });
      for (const [x, y, u, v] of pts) { const i0 = this.ix(x - wide), i1 = this.ix(x + wide) + 1, j0 = this.ix(y - wide), j1 = this.ix(y + wide) + 1; for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const X = i * CELL - this.R - CELL, Y = j * CELL - this.R - CELL, d = hyp(X - x, Y - y) / wide; if (d >= 1) continue; const w = (1 - d * d) ** 2, q = j * this.n + i; this.x[q] += u * w; this.y[q] += v * w; if (w > wt[q]) wt[q] = w; } }
    }
    for (let q = 0; q < N; q++) { const l = hyp(this.x[q], this.y[q]); if (l > 0) { const k = Math.sqrt(wt[q]) * power / l; this.x[q] *= k; this.y[q] *= k; } }
  }
  ix(v) { return clamp(Math.floor((v + this.R + CELL) / CELL), 0, this.n - 2); }
  at(x, y, out) { const i = this.ix(x), j = this.ix(y), fx = clamp((x + this.R + CELL) / CELL - i, 0, 1), fy = clamp((y + this.R + CELL) / CELL - j, 0, 1), q = j * this.n + i, a = (1 - fx) * (1 - fy), b = fx * (1 - fy), c = (1 - fx) * fy, d = fx * fy, r = q + this.n; out.x = this.x[q] * a + this.x[q + 1] * b + this.x[r] * c + this.x[r + 1] * d; out.y = this.y[q] * a + this.y[q + 1] * b + this.y[r] * c + this.y[r + 1] * d; return out; }
}

// ---------- machines
export function mkMachine(kind, x, y, rnd) {
  const m = { kind, x, y, a: rnd(0, TAU), ph: rnd(0, 9), v: 1, off: 0, dir: rnd(0, 1) < .5 ? -1 : 1, reach: MACHINES[kind].reach, parts: [], gap: 100, hp: MACHINE_HP, flash: 0 };
  if (kind === 'gears') m.big = { x: x - Math.cos(m.a) * 46, y: y - Math.sin(m.a) * 46, r: 66 }, m.small = { x: x + Math.cos(m.a) * 72, y: y + Math.sin(m.a) * 72, r: 46 };
  m.bulb = kind === 'screw' ? { x: x - Math.cos(m.a) * 74, y: y - Math.sin(m.a) * 74 } : kind === 'press' ? { x: x - Math.sin(m.a) * 112, y: y + Math.cos(m.a) * 112 } : kind === 'gears' ? { x: m.big.x, y: m.big.y } : { x, y };
  m.bulb.r = kind === 'screw' || kind === 'press' ? 19 : 25; return m;
}
export function stepMachine(m, dt, speed) {
  if (m.flash > 0) m.flash -= dt; if (m.off > 0) m.off -= dt; m.v += ((m.off > 0 ? 0 : 1) - m.v) * Math.min(1, dt * 4); const v = m.v * speed; m.ph += dt * v; const P = m.parts; P.length = 0, m.slam = false;
  const cap = (x1, y1, x2, y2, r, w = 0, vx = 0, vy = 0, hurt = 0, cx = m.x, cy = m.y) => P.push({ x1, y1, x2, y2, r, w, vx, vy, hurt, cx, cy });
  if (m.kind === 'wheel') { const w = .95 * m.dir; for (let i = 0; i < 5; i++) { const a = m.ph * w + i / 5 * TAU, c = Math.cos(a), s = Math.sin(a); cap(m.x + c * 24, m.y + s * 24, m.x + c * 100, m.y + s * 100, 9, w * v); } cap(m.x, m.y, m.x, m.y, 25); }
  if (m.kind === 'screw') { const c = Math.cos(m.a), s = Math.sin(m.a); cap(m.x - c * 48, m.y - s * 48, m.x + c * 48, m.y + s * 48, 36); m.jet = m.v * (.82 + .18 * Math.sin(m.ph * 1.4)); }
  if (m.kind === 'lever') { const a = m.a + Math.sin(m.ph * .95) * 1.15, w = Math.cos(m.ph * .95) * 1.09 * v, c = Math.cos(a), s = Math.sin(a); m.arm = a; cap(m.x - c * 62, m.y - s * 62, m.x + c * 140, m.y + s * 140, 11, w); cap(m.x + c * 140, m.y + s * 140, m.x + c * 140, m.y + s * 140, 27, w, 0, 0, Math.abs(w) > .55 ? .45 : 0); cap(m.x, m.y, m.x, m.y, 22); }
  if (m.kind === 'press') { const t = m.ph % 4.4, was = m.gap; m.gap = t < 2.7 ? 100 : t < 2.84 ? 100 * (1 - (t - 2.7) / .14) : t < 3.3 ? 0 : 100 * Math.min(1, (t - 3.3) / 1); m.shake = t > 2 && t < 2.7 && m.off <= 0; const g = m.gap, sp = dt ? (g - was) / dt : 0, c = Math.cos(m.a), s = Math.sin(m.a); m.slam = was > 4 && g <= 4; for (const k of [1, -1]) { const x = m.x + c * (g + 27) * k, y = m.y + s * (g + 27) * k; cap(x - s * 48, y + c * 48, x + s * 48, y - c * 48, 27, 0, c * k * sp, s * k * sp, sp < -200 ? 1.5 : 0); } }
  if (m.kind === 'gears') { const w = .9 * m.dir; for (const [g, k] of [[m.big, w], [m.small, -w * 66 / 46]]) cap(g.x, g.y, g.x, g.y, g.r + 7, k * v, 0, 0, m.v > .4 ? .75 : 0, g.x, g.y); }
}
// how a machine pushes the water around it
export function machineFlow(m, x, y, out, power) {
  const dx = x - m.x, dy = y - m.y, d = hyp(dx, dy);
  if (m.kind === 'wheel' || m.kind === 'gears') { const R = 250; if (d < R && d > 1) { const k = power * 1.05 * m.v * (1 - d / R) ** .7 * m.dir * (m.kind === 'gears' ? .7 : 1); out.x -= dy / d * k; out.y += dx / d * k; } }
  else if (m.kind === 'screw') { const c = Math.cos(m.a), s = Math.sin(m.a), f = dx * c + dy * s, q = Math.abs(dy * c - dx * s); if (f > 0 && f < 470 && q < 48 + f * .12) { const k = Math.min(430, power * 2.4) * m.jet * (1 - f / 520) * (1 - (q / (62 + f * .12)) ** 2); out.x += c * k; out.y += s * k; } else if (f <= 0 && d < 190 && d > 1) { const k = power * .55 * m.v * (1 - d / 190); out.x -= dx / d * k; out.y -= dy / d * k; } }
}
const near = { x: 0, y: 0 };
export function closest(p, x, y) { const vx = p.x2 - p.x1, vy = p.y2 - p.y1, L = vx * vx + vy * vy, t = L ? clamp(((x - p.x1) * vx + (y - p.y1) * vy) / L, 0, 1) : 0; near.x = p.x1 + vx * t; near.y = p.y1 + vy * t; return near; }
