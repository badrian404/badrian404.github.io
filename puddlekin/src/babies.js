// Baby rescues. There are 3 to 7 of them, and each one has a mood of its own.
const hyp = Math.hypot, TAU = Math.PI * 2;
export const MOODS = {
  lost: { n: 'Lost Babies', d: 'are lost. Lead them back to their mum.', from: 1 },
  run: { n: 'Catch Me!', d: 'think this is a game and swim away from you. Chase them! They get tired quickly.', from: 1 },
  ride: { n: 'Wheee!', d: 'are riding the current round and round. Catch them as they fly past!', from: 2 },
  bubble: { n: 'Bubble Trouble', d: 'are stuck in bubbles. Pop them with a shot or a dash.', from: 2 },
  nap: { n: 'Sleepyheads', d: 'fell asleep. Stay close for a moment to wake them gently.', from: 3 },
};
const NUM = { 3: 'Three', 4: 'Four', 5: 'Five', 6: 'Six', 7: 'Seven' };
const MUMS = [{ hue: 340, segs: 3, parts: { head: 'feelers', tail: 'fluke', side0: 'fins' } }, { hue: 160, segs: 2, parts: { back0: 'shell', side0: 'fins', side1: 'legs' } }, { hue: 265, segs: 1, parts: {}, art: 'jelly' }, { hue: 205, segs: 4, parts: { tail: 'fluke', side1: 'wings', back0: 'sail' } }, { hue: 30, segs: 1, parts: {}, art: 'horse' }];

export function mkBabies(w, A, rnd, clampIn) {
  const s = w.sv.stage, moods = Object.keys(MOODS).filter(k => MOODS[k].from <= s), mix = s > 4 && rnd(0, 1) < .4, mood = moods[rnd(0, moods.length) | 0], n = Math.min(7, s < 2 ? 3 + (rnd(0, 2) | 0) : 3 + (rnd(0, 5) | 0));
  A.n = mix ? 'Naughty Nursery' : MOODS[mood].n; A.d = mix ? `${NUM[n]} babies, all up to something different. Bring them back to their mum.` : `${NUM[n]} babies ${MOODS[mood].d}${mood === 'lost' ? '' : ' Then lead them home.'}`; A.look = MUMS[rnd(0, MUMS.length) | 0];
  for (let i = 0; i < n; i++) {
    const how = mix ? moods[(i + (rnd(0, 2) | 0)) % moods.length] : mood, a = i / n * TAU + rnd(-.4, .4), q = rnd(330, 620); let [x, y] = clampIn(A.x + Math.cos(a) * q, A.y + Math.sin(a) * q);
    A.list.push({ x, y, vx: 0, vy: 0, a: rnd(0, TAU), r: 9, st: 0, seed: i * 7, fx: {}, how, hue: A.look.hue + (i - n / 2) * 14, puff: rnd(0, 1.5), side: i % 2 ? 1 : -1, wake: 0 });
  }
  if (moods.includes('ride')) for (const b of A.list) if (b.how === 'ride') { // start inside a current
    let best = null, bd = 1e9; for (const l of w.flow.loops) for (const p of l.pts) { const d = Math.abs(hyp(p[0] - A.x, p[1] - A.y) - 380) + rnd(0, 160); if (d < bd) { bd = d; best = p; } } if (best) { b.x = best[0]; b.y = best[1]; } }
}

export function stepBabies(w, A, dt) {
  const who = w.seats ? [w.who(0), w.who(1)] : [w.p], up = who.filter(p => !(p.down > 0)), last = new Map(), top = w.st.speed; if (!up.length) return;
  for (const b of A.list) {
    if (b.st === 2) continue; let p = up[0], d = 1e9; for (const q of up) { const e = hyp(q.x - b.x, q.y - b.y); if (e < d) { d = e; p = q; } }
    if (b.st === 0) {
      const f = w.flowAt(b.x, b.y), away = hyp(b.x - A.x, b.y - A.y), ux = (b.x - p.x) / (d || 1), uy = (b.y - p.y) / (d || 1); let got = d < 46 + p.r;
      if (b.how === 'run') { // short sprints, then a rest with its tongue out
        b.puff -= dt; if (b.puff <= -.95) b.puff = 1.5; b.tired = b.puff < 0; const far = away > 720 || hyp(b.x, b.y) > w.S.R - 200; let mx = 0, my = 0;
        if (d < 330) { const z = Math.sin(w.t * 5 + b.seed) * .7 * b.side; mx = ux - uy * z; my = uy + ux * z; if (far) { mx += (A.x - b.x) / away * 1.3; my += (A.y - b.y) / away * 1.3; } const l = hyp(mx, my) || 1; w.steer(b, mx / l, my / l, top * (b.tired ? .22 : .84), dt, 6); if (!A.seen && d < 300) seen(w, A); } else w.steer(b, Math.cos(w.t + b.seed), Math.sin(w.t * 1.3 + b.seed), 40, dt, 3);
        b.x += (b.vx + f.x * .4) * dt; b.y += (b.vy + f.y * .4) * dt; w.turn(b, dt); got = d < 26 + p.r;
      } else if (b.how === 'ride') { const v = hyp(f.x, f.y); if (v < 25) { w.steer(b, Math.cos(b.a), Math.sin(b.a), 60, dt, 2); b.a += dt * b.side; } else { w.steer(b, 0, 0, 0, dt, 2); b.a = Math.atan2(f.y, f.x) + Math.sin(w.t * 6 + b.seed) * .6; } b.x += (b.vx + f.x * .8) * dt; b.y += (b.vy + f.y * .8) * dt;
      } else if (b.how === 'bubble') { // bobs along, and bumping it only pushes it away
        w.steer(b, Math.sin(w.t * .7 + b.seed) * .4, Math.cos(w.t * .9 + b.seed) * .4, 40, dt, 1.5); b.x += (b.vx + f.x * .35) * dt; b.y += (b.vy + f.y * .35) * dt; b.a += dt * .8; got = false; if (d < p.r + 24) { if (p.dashT > 0) got = true; else { b.vx = ux * 130; b.vy = uy * 130; } } if (got) w.say('bubpop', { x: b.x, y: b.y });
      } else if (b.how === 'nap') { got = false; b.wake = Math.max(0, b.wake + (d < 95 + p.r ? dt : -dt * .5)); if (b.wake > 1.3) got = true; }
      hold(w, b); if (got) { b.st = 1; b.by = who.indexOf(p); b.tired = false; w.say('baby', { x: b.x, y: b.y }); if (!A.seen) seen(w, A); } continue;
    }
    if (!up.includes(who[b.by])) b.by = who.indexOf(p); const f = last.get(b.by) || who[b.by], dx = f.x - b.x, dy = f.y - b.y, q = hyp(dx, dy) || 1; last.set(b.by, b);
    if (q > f.r + 16) w.steer(b, dx / q, dy / q, top * 1.2 * Math.min(1, q / 60), dt, 6); else w.steer(b, 0, 0, 0, dt); b.x += b.vx * dt; b.y += b.vy * dt; w.turn(b, dt);
    if (hyp(b.x - A.x, b.y - A.y) < 120) { b.st = 2; const i = A.list.filter(o => o.st === 2).length - 1, a = Math.PI / 2 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * .62; b.x = A.x + Math.cos(a) * 66; b.y = A.y + Math.sin(a) * 58; b.a = a + Math.PI; w.say('babyhome', { x: b.x, y: b.y }); }
  }
  if (A.list.every(b => b.st === 2)) { for (let i = 3; i < A.list.length; i++) w.addFood('dna', A.x, A.y, 3, 160); w.finish(A); }
}
const seen = (w, A) => { A.seen = true; w.say('adv', { a: A }); };
function hold(w, b) { // stays inside the water, out of rocks and puzzles
  const h = hyp(b.x, b.y), m = w.S.R - 40; if (h > m) { b.x *= m / h; b.y *= m / h; } for (const o of w.rocks) { const dx = b.x - o.x, dy = b.y - o.y, q = o.r + 10, d = hyp(dx, dy); if (d < q && d > 0) { b.x = o.x + dx / d * q; b.y = o.y + dy / d * q; } }
  for (const o of w.adv) if (o.puzzle && !o.done) { const dx = b.x - o.x, dy = b.y - o.y, d = hyp(dx, dy) || 1; if (d < 250) { b.x = o.x + dx / d * 250; b.y = o.y + dy / d * 250; } }
}
export function popBaby(w, s) { // a shot of yours frees a baby from its bubble
  for (const A of w.adv) if (A.type === 'babies' && !A.done) for (const b of A.list) if (b.st === 0 && b.how === 'bubble' && hyp(b.x - s.x, b.y - s.y) < 26 + s.r) { b.how = 'lost'; w.say('bubpop', { x: b.x, y: b.y }); return true; } return false;
}
