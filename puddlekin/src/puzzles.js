// Puzzles: calm spots where you solve something and get paid in DNA.
import { sum, levels } from './maths.js';
import { MOBS, WEAPONS, STAGES, weakName, weakIcon } from './data.js';
const TAU = Math.PI * 2, hyp = Math.hypot; export const PUZ_R = 215;
export const SHAPES = ['moon', 'star', 'heart', 'drop']; export const NOTES = ['#ff8fb0', '#ffd75e', '#8df097', '#8fd3ff'];
const pickN = (a, n, R) => a.map(v => [R(), v]).sort((x, y) => x[0] - y[0]).slice(0, n).map(v => v[1]);

export function mkPuzzle(type, x, y, stage, R) {
  const A = { type, puzzle: 1, x, y, r: PUZ_R, st: 0, seen: false, t: 0, list: [], items: [], round: 0, lock: 0 }, w = stage < 5 ? 0 : stage < 11 ? 1 : 2, at = (n, d, o = 0) => Array.from({ length: n }, (_, i) => ({ x: x + Math.cos(i / n * TAU + o - Math.PI / 2) * d, y: y + Math.sin(i / n * TAU + o - Math.PI / 2) * d, i, lit: 0 }));
  if (type === 'simon') { A.items = at(4, 120, Math.PI / 4); A.lens = [[2, 3], [3, 4], [3, 4, 5]][w]; newTune(A, R); }
  if (type === 'lights') { A.items = at(5, 125); do { for (const q of A.items) q.on = 0; for (let k = 0; k < 2 + w; k++) flip(A, R() * 5 | 0); } while (A.items.every(q => !q.on) && R() < 2 && flip(A, 0) === 1 || A.items.every(q => q.on)); }
  if (type === 'pearls') { const n = [1, 2, 3][w], sh = pickN([0, 1, 2, 3], n, R), o = R() * TAU; A.items = sh.map((s, i) => ({ s, x: x + Math.cos(o + i / n * TAU) * 165, y: y + Math.sin(o + i / n * TAU) * 165 })); A.balls = pickN(sh, n, R).map((s, i) => ({ s, x: x + Math.cos(o + (i + .5) / n * TAU) * (n > 1 ? 58 : 20), y: y + Math.sin(o + (i + .5) / n * TAU) * (n > 1 ? 58 : 20), vx: 0, vy: 0, a: 0, r: 23 })); }
  if (type === 'pop') { const n = 4 + w; A.items = pickN(at(n, 118, R()), n, R).map((q, i) => ({ ...q, i, r: 15 + i * [9, 7, 5.5][w], x0: q.x, y0: q.y })); A.n = n; }
  A.w = w; if (type === 'quiz') A.need = [2, 2, 3][w]; if (type === 'chest') { A.need = [1, 2, 2][w]; newChest(A, R); } if (type === 'order') newOrder(A, R);
  return A;
}
const flip = (A, i) => { for (const k of [i, (i + 1) % 5, (i + 4) % 5]) A.items[k].on ^= 1; return 0; };
const newTune = (A, R) => { const n = A.lens[A.round]; A.seq = []; for (let i = 0; i < n; i++) A.seq.push(R() * 4 | 0); A.pos = 0; A.mode = 'wait'; A.wait = .9; };
export function ask(A, w, R) { // mostly sums, sometimes what you have learnt about the animals
  const known = Object.keys(w.sv.known || {}).filter(k => MOBS[k]); let Q;
  if (known.length > 1 && R() < .2) { const id = known[R() * known.length | 0], k = MOBS[id].weak, name = v => `${weakIcon(v)} ${weakName(v)}`; Q = { q: `What does a ${MOBS[id].n} hate most?`, ok: name(k), bad: pickN(['zap', 'back', 'bubble', 'spore', 'charge', 'shard', 'goo'].filter(v => v !== k), 3, R).map(name), why: MOBS[id].hint }; }
  else { const m = A.w > 0 && R() < .2 ? A.w - 1 : A.w, k = pickN(Array.from({ length: levels[m] }, (_, i) => i).filter(i => !(A.had ||= []).includes(m + ':' + i)), 1, R)[0]; if (k === undefined) A.had = []; else A.had.push(m + ':' + k); Q = sum(m, R, k); }
  A.q = Q.q; A.why = Q.why; A.right = Q.ok; A.items = pickN([Q.ok, ...Q.bad], 4, R).map((s, i) => ({ s, ok: s === Q.ok, x: A.x + (i - 1.5) * 112, y: A.y + (i === 1 || i === 2 ? 130 : 88) }));
}
// Number Chest: touch the pearls that add up (or multiply) to the number on the lid
function newChest(A, R) {
  const w = A.w, n = w > 1 ? 6 : 5, d = w > 1 ? 150 : 130, mul = w > 0 && R() < .5, top = mul ? [9, 9, 12][w] : [15, 30, 60][w]; let l, k;
  do { l = pickN(Array.from({ length: top - 1 }, (_, i) => i + 2), n, R); k = mul ? (w > 1 && R() < .5 ? 3 : 2) : 3; A.goal = l.slice(0, k).reduce((a, b) => mul ? a * b : a + b); } while (l.includes(A.goal) || mul && A.goal > 400);
  A.mul = mul; A.items = pickN(l, n, R).map((v, i) => ({ v, on: 0, x: A.x + Math.cos(i / n * TAU - Math.PI / 2) * d, y: A.y + Math.sin(i / n * TAU - Math.PI / 2) * d }));
}
export const chestNow = A => { const l = A.items.filter(q => q.on).map(q => q.v); return l.length ? l.reduce((a, b) => A.mul ? a * b : a + b) : 0; };
const MIX = [['1/10', .1], ['1/5', .2], ['0.25', .25], ['30%', .3], ['1/3', 1 / 3], ['0.4', .4], ['45%', .45], ['1/2', .5], ['0.55', .55], ['3/5', .6], ['2/3', 2 / 3], ['0.7', .7], ['3/4', .75], ['4/5', .8], ['85%', .85], ['0.9', .9], ['95%', .95]];
function newOrder(A, R) { const n = [4, 5, 5][A.w], gap = [.1, .06, .03][A.w]; let l; do l = pickN(MIX, n, R).sort((a, b) => a[1] - b[1]); while (l.some((v, i) => i && v[1] - l[i - 1][1] < gap)); const o = R() * TAU, spots = pickN(Array.from({ length: n }, (_, i) => i), n, R); A.items = l.map((v, i) => { const a = o + spots[i] / n * TAU, x = A.x + Math.cos(a) * 122, y = A.y + Math.sin(a) * 122; return { i, s: v[0], r: 34, x, y, x0: x, y0: y }; }); A.n = n; }
export function stepPuzzle(w, A, dt, R) {
  const p = w.p, d = hyp(A.x - p.x, A.y - p.y); if (d > 700) return; A.lock -= dt; for (const q of A.items) q.lit = Math.max(0, (q.lit || 0) - dt);
  const near = d < PUZ_R + 60, touch = (r = 32) => { let hit = null; for (const q of A.items) { const in_ = hyp(q.x - p.x, q.y - p.y) < r + p.r * .8; if (in_ && !q.in && A.lock <= 0) hit = q; q.in = in_; } return hit; };
  if (!near) { if (A.type === 'simon' && A.mode === 'play') { A.mode = 'wait'; A.wait = .6; A.pos = 0; } return; }
  const good = () => { A.done = true; A.t = 0; w.puzzleDone(A); }, bad = () => { A.lock = 1; A.bad = 1; w.say('puzbad', { x: A.x, y: A.y }); }; A.bad = Math.max(0, (A.bad || 0) - dt);
  if (A.type === 'simon') {
    if (A.mode === 'wait') { touch(); if ((A.wait -= dt) <= 0) { A.mode = 'show'; A.pos = 0; A.wait = .1; } }
    else if (A.mode === 'show') { touch(); if ((A.wait -= dt) <= 0) { if (A.pos >= A.seq.length) { A.mode = 'play'; A.pos = 0; } else { const q = A.items[A.seq[A.pos++]]; q.lit = .42; w.say('note', { i: q.i, x: q.x, y: q.y }); A.wait = .62; } } }
    else { const q = touch(); if (q) { q.lit = .4; w.say('note', { i: q.i, x: q.x, y: q.y }); if (q.i === A.seq[A.pos]) { if (++A.pos >= A.seq.length) { if (++A.round >= A.lens.length) good(); else { w.say('puzok', { x: A.x, y: A.y }); newTune(A, R); } } } else { bad(); A.mode = 'wait'; A.wait = 1.4; A.pos = 0; } } }
  }
  if (A.type === 'lights') { const q = touch(34); if (q) { flip(A, q.i); q.lit = .4; w.say('note', { i: q.i % 4, x: q.x, y: q.y }); if (A.items.every(q => q.on)) good(); } }
  if (A.type === 'pearls') {
    for (const b of A.balls) { if (b.home) continue; const dx = b.x - p.x, dy = b.y - p.y, q = hyp(dx, dy) || 1, R0 = b.r + p.r * .9; if (q < R0) { const nx = dx / q, ny = dy / q, v = Math.max(60, p.vx * nx + p.vy * ny); b.x = p.x + nx * R0; b.y = p.y + ny * R0; const u = b.vx * nx + b.vy * ny; if (u < v) { b.vx += nx * (v - u); b.vy += ny * (v - u); } }
      b.x += b.vx * dt; b.y += b.vy * dt; b.a += hyp(b.vx, b.vy) * dt / b.r; b.vx *= 1 - 2.6 * dt; b.vy *= 1 - 2.6 * dt; const h = hyp(b.x - A.x, b.y - A.y), m = PUZ_R - 12; if (h > m) { const nx = (b.x - A.x) / h, ny = (b.y - A.y) / h, u = b.vx * nx + b.vy * ny; b.x = A.x + nx * m; b.y = A.y + ny * m; if (u > 0) { b.vx -= nx * u * 1.7; b.vy -= ny * u * 1.7; } }
      for (const c of A.balls) if (c !== b) { const ex = b.x - c.x, ey = b.y - c.y, e = hyp(ex, ey) || 1; if (e < b.r + c.r) { const k = c.home ? 1 : .5; b.x += ex / e * (b.r + c.r - e) * k; b.y += ey / e * (b.r + c.r - e) * k; b.vx += ex / e * 40; b.vy += ey / e * 40; if (!c.home) { c.vx -= ex / e * 40; c.vy -= ey / e * 40; } } }
      const s = A.items.find(q => q.s === b.s), z = hyp(s.x - b.x, s.y - b.y); if (z < 27) { b.home = 1; b.x = s.x; b.y = s.y; s.on = 1; w.say('puzok', { x: s.x, y: s.y }); if (A.balls.every(b => b.home)) good(); } }
  }
  if (A.type === 'pop' || A.type === 'order') { for (const q of A.items) { q.x = q.x0 + Math.sin(w.t * .8 + q.i * 2) * 12; q.y = q.y0 + Math.cos(w.t * .7 + q.i * 3) * 12; } }
  if (A.type === 'chest') { const q = touch(33); if (q) { q.on ^= 1; q.lit = .4; w.say('note', { i: q.v % 4, x: q.x, y: q.y }); if (chestNow(A) === A.goal) { if (++A.round >= A.need) good(); else { w.say('puzok', { x: A.x, y: A.y }); newChest(A, R); A.lock = .8; A.items.forEach(q => q.in = 1); } } } }
  if (A.type === 'quiz') {
    if (!A.q) { ask(A, w, R); A.lock = 2.2; }   // time to see the question before an answer counts
    if (A.reveal > 0) { touch(); if ((A.reveal -= dt) <= 0) { ask(A, w, R); A.items.forEach(q => q.in = 1); } return; }
    const q = touch(36); if (q) { if (q.ok) { if (++A.round >= A.need) good(); else { w.say('puzok', { x: q.x, y: q.y }); A.lock = .8; ask(A, w, R); A.items.forEach(q => q.in = 1); } } else { bad(); A.reveal = 5; } }   // wrong: show how it is done, then ask something else
  }
}
// one of your shots (or a zap) touches a bubble
export function popShot(w, A, x, y, r) {
  if (A.done || A.type !== 'pop' && A.type !== 'order' || hyp(A.x - x, A.y - y) > PUZ_R + 60 || A.lock > 0) return false; const q = A.items.find(q => !q.gone && hyp(q.x - x, q.y - y) < q.r + r); if (!q) return false;
  if (A.items.some(o => !o.gone && o.i < q.i)) { A.lock = .7; A.bad = 1; A.items.forEach(o => o.gone = 0); w.say('puzbad', { x: q.x, y: q.y }); } else { q.gone = 1; w.say('bubpop', { x: q.x, y: q.y, i: q.i }); if (A.items.every(o => o.gone)) { A.done = true; A.t = 0; w.puzzleDone(A); } } return true;
}
