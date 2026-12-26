// Rainbow coral: it waves with the water and catches the tiny crumbs that float past.
// When it is full it shares what it caught with whoever swims by.
import { crumbs } from './sim.js';
const hyp = Math.hypot, TAU = Math.PI * 2;
export const FULL = 7;
export const mkCoral = (x, y, rnd, drift) => ({ x, y, r: drift ? rnd(38, 50) : rnd(52, 78), kind: rnd(0, 3) | 0, hue: rnd(0, 360), k: rnd(0, 99), drift, n: rnd(0, 4) | 0, t: rnd(0, 1), eat: rnd(0, 6), fx: 0, fy: 0, grab: null });
export function stepCoral(w, dt) {
  const who = w.seats ? [w.who(0), w.who(1)] : [w.p];
  for (const c of w.coral) {
    const f = w.flowAt(c.x, c.y), k = Math.min(1, dt * 1.5); c.fx += (f.x - c.fx) * k; c.fy += (f.y - c.fy) * k; if (c.grab && (c.grab.t -= dt) <= 0) c.grab = null; c.lit = Math.max(0, (c.lit || 0) - dt);
    if (c.drift) { // small ones have let go of the ground
      c.x += (f.x * .42 + Math.cos(w.t * .3 + c.k) * 7) * dt; c.y += (f.y * .42 + Math.sin(w.t * .24 + c.k) * 7) * dt; const h = hyp(c.x, c.y), m = w.S.R - 70; if (h > m) { c.x *= m / h; c.y *= m / h; }
      for (const o of [...w.rocks, ...w.nests]) { const dx = c.x - o.x, dy = c.y - o.y, d = hyp(dx, dy) || 1, q = o.r + c.r * .6; if (d < q) { c.x += dx / d * (q - d) * k; c.y += dy / d * (q - d) * k; } }
      for (const A of w.adv) if (!A.done) { const dx = c.x - A.x, dy = c.y - A.y, d = hyp(dx, dy) || 1, q = (A.puzzle ? 225 : 130) + c.r; if (d < q) { c.x += dx / d * (q - d) * k; c.y += dy / d * (q - d) * k; } }
    }
    if ((c.t -= dt) <= 0) { c.t = .35; if (c.n < FULL) { // only crumbs: whole food is yours
      const i = w.food.findIndex(q => q.k !== 'dna' && crumbs(q) > 0 && hyp(q.x - c.x, q.y - c.y) < c.r * 1.25); if (i >= 0) { const q = w.food[i]; w.food.splice(i, 1); c.grab = { x: q.x, y: q.y, k: q.k, t: .5 }; c.n++; } } }
    if ((c.eat -= dt) <= 0) { c.eat = 6 + (c.k % 3); if (c.n < FULL) { c.n++; c.lit = .5; } }   // plankton too small to see
    if (c.n >= FULL) for (const p of who) if (!(p.down > 0) && hyp(p.x - c.x, p.y - c.y) < c.r * .8 + p.r) { c.n = 0; c.lit = 1.2; w.say('coralgift', { x: c.x, y: c.y, r: c.r }); for (let i = 0; i < 3; i++) w.addFood('dna', c.x, c.y, 2, 60 + i * 40); for (const e of ['plant', 'meat']) w.addFood(e, c.x, c.y, 1, 90); break; }
  }
}
