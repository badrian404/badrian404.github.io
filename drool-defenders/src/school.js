// The Flossing University: three short classes. The silliness is made up; the brushing, flossing and rinsing advice is real
// (American Dental Association and NHS: two minutes twice a day, 45 degrees to the gums, C-shape, never snap, spit it out).
export const LESSONS = {
  brush: { name: 'Brushing 101', by: 'with Professor Molar', color: '#8fe3ff', home: 'At home: two minutes, twice a day. Yes, the insides too.' },
  floss: { name: 'Flossing 201', by: 'with Nick the Pick', color: '#ffc76a', home: 'At home: once a day, down gently and hug both teeth.' },
  rinse: { name: 'Swishing 301', by: 'with Mister Slurp', color: '#9df0c8', home: 'At home: only if a grown-up says yes, and never swallow it.' },
};
export const GRADES = ['F, for Fuzzy', 'B, for Bubbly', 'A, for Aaaah!', 'A+ ...WOW!'];
const PARTS = [
  { name: 'THE OUTSIDE', tip: 'Tilt the brush to the gums. Small, gentle strokes!', frame: 0 },
  { name: 'THE INSIDE', tip: 'Now behind them! Everybody forgets this bit.', frame: 4 },
  { name: 'THE TOPS', tip: 'The chewing bits. That is where lunch is hiding.', frame: 5 },
  { name: 'THE TONGUE', tip: 'Tickle, tickle. This is where the bad breath lives.', frame: -1 },
];
const rand = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export function startClass(kind) {
  const c = { kind, t: 0, oops: 0, say: '', sayAge: 9, done: false, grade: 0, x: 640, y: 420, px: 640, py: 420, vx: 0, vy: 0, down: false, fx: [], ow: 0 };
  if (kind === 'brush') { c.part = 0; c.clock = 120; c.clean = 0; c.all = 0; c.spots = spots(0); c.all += c.spots.length; }
  if (kind === 'floss') { c.gap = 0; c.step = 0; c.depth = 0; c.rub = 0; c.bits = [0, 1, 2].map(() => rand(0, 3) | 0); }
  if (kind === 'rinse') { c.step = 0; c.level = 0; c.swish = 0; c.side = 0; c.lastSwish = 0; c.wait = 0; }
  return c;
}
export const lesson = c => c.kind === 'brush' ? PARTS[c.part] : null;
const spots = part => { const out = []; if (part === 3) { for (let i = 0; i < 12; i++) out.push({ x: 440 + i % 6 * 80 + rand(-14, 14), y: 400 + Math.floor(i / 6) * 80 + rand(-14, 14), hp: 1, r: rand(20, 30) }); return out; }
  for (let i = 0; i < 5; i++) for (const [x, y] of part === 2 ? [[-40, 395], [42, 400], [0, 440]] : [[-48, 478], [48, 482], [0, 498], [rand(-35, 35), 390]]) out.push({ x: 240 + i * 200 + x + rand(-8, 8), y: y + rand(-6, 6), hp: 1, r: rand(17, 26) }); return out; };
const tell = (c, s) => { c.say = s; c.sayAge = 0; };
const oops = (c, s, ev) => { if (c.ow > 0) return; c.oops++; c.ow = .8; tell(c, s); ev.push('oops'); };
const finish = (c, grade, ev) => { c.grade = grade; c.done = true; ev.push('done'); };
// One moment of class. Returns the sounds to make.
export function stepClass(c, dt, x, y, down) {
  const ev = []; c.t += dt; c.sayAge += dt; c.ow = Math.max(0, c.ow - dt); if (c.done) return ev; const fresh = down && !c.down; c.down = down;
  if (down) { if (fresh) { c.px = x; c.py = y; c.vx = c.vy = 0; } const k = Math.min(1, dt * 14); c.vx += ((x - c.px) / Math.max(dt, .004) - c.vx) * k; c.vy += ((y - c.py) / Math.max(dt, .004) - c.vy) * k; c.px = c.x = x; c.py = c.y = y; } else c.vx = c.vy = 0;
  const speed = Math.hypot(c.vx, c.vy);
  if (c.kind === 'brush') {
    const left = c.spots.filter(s => s.hp > 0).length, end = 90 - c.part * 30; c.clock -= dt * (left ? 2.2 : 14); // the clock runs about twice as fast as a real one
    if (down && speed > 2300) oops(c, ['Gently! You are not scrubbing a barbecue!', 'Ow! Easy! We live here!', 'Softer! The gums are ticklish!'][c.oops % 3], ev);
    else if (down && speed > 60 && !c.ow) { let hit = false; for (const s of c.spots) if (s.hp > 0 && Math.hypot(s.x - x, s.y - y) < 66) { hit = true; s.hp -= dt * 2.6; if (s.hp <= 0) { c.clean++; ev.push('clean'); c.fx.push({ x: s.x, y: s.y, age: 0 }); } } if (hit) ev.push('brush'); }
    if (c.clock <= end) { if (c.part === 3) { const q = c.clean / c.all; finish(c, q >= .93 && c.oops <= 2 ? 3 : q >= .8 && c.oops <= 5 ? 2 : q >= .55 ? 1 : 0, ev); } else { c.part++; c.spots = spots(c.part); c.all += c.spots.length; c.clock = end; ev.push('next'); } }
  }
  if (c.kind === 'floss') {
    const gx = 390 + c.gap * 250; c.gx = gx;
    if (c.step === 0) { if (fresh) c.grab = Math.abs(x - gx) < 110 && y < 210 + c.depth * 290 + 130; if (down && c.grab) { const want = clamp((y - 210) / 290, 0, 1); if (c.vy > 1500 && want - c.depth > .1) { oops(c, 'SNAP! Never snap it. Slide it down slowly!', ev); c.depth = 0; c.grab = false; } else if (want > c.depth) { c.depth = Math.min(want, c.depth + dt * 1.6); ev.push('floss'); } if (c.depth > .96) { c.step = 1; c.rub = 0; ev.push('next'); tell(c, 'Lovely. Now hug the LEFT tooth and rub up and down.'); } } }
    else if (c.step < 3) { const s = c.step === 1 ? -1 : 1; if (down && (x - gx) * s > 14) { c.hug = s; if (Math.abs(c.vy) > 40) { c.rub += Math.min(Math.abs(c.vy), 900) * dt; ev.push('floss'); } if (c.rub > 620) { c.step++; c.rub = 0; ev.push('clean'); c.fx.push({ x: gx + s * 40, y: 400, age: 0 }); tell(c, c.step === 2 ? 'Now hug the RIGHT tooth. It was getting jealous.' : 'Both sides done! Slide it back up and out.'); } } else if (down) c.hug = 0; }
    else { if (down) { c.hug = 0; c.depth = Math.max(0, Math.min(c.depth, clamp((y - 210) / 290, 0, 1))); } if (c.depth < .12) { ev.push('pop'); c.fx.push({ x: gx, y: 230, age: 0, food: c.bits[c.gap] }); c.gap++; c.step = 0; c.depth = 0; c.grab = false; if (c.gap === 3) finish(c, c.oops === 0 ? 3 : c.oops <= 2 ? 2 : 1, ev); else tell(c, ['Got it! That was in there since Tuesday.', 'Eww. Was that... broccoli?'][c.gap - 1]); } }
  }
  if (c.kind === 'rinse') {
    if (c.step === 0) { if (down && y > 200) { c.level = Math.min(1.1, c.level + dt * .42); c.pour = true; ev.push('pour'); } else if (c.pour) { c.pour = false; if (c.level > .62) { oops(c, 'Whoa! That is a bath, not a rinse. Try again!', ev); c.level = 0; } else if (c.level > .46) { c.step = 1; ev.push('next'); tell(c, 'Perfect. Now swish! Slide left and right.'); } else tell(c, 'A little more. Up to the line!'); } }
    else if (c.step === 1) { const s = down && x < 560 ? -1 : down && x > 720 ? 1 : 0; if (s && s !== c.side) { c.side = s; c.swish++; ev.push('swish'); } c.puff = (c.puff || 0) + ((c.side || 0) - (c.puff || 0)) * Math.min(1, dt * 12); if (c.swish >= 16) { c.step = 2; ev.push('next'); } }
    else if (c.step === 4) { if ((c.wait += dt) > 1.4) finish(c, c.oops === 0 ? 3 : c.oops <= 2 ? 2 : 1, ev); }
  }
  for (const f of c.fx) f.age += dt; c.fx = c.fx.filter(f => f.age < 1); return ev;
}
export function answer(c, right) { // the two quick questions at the end of Swishing 301
  if (right) { c.step++; tell(c, c.step === 3 ? 'PTOOO! Beautiful spit. Ten out of ten.' : 'Correct! Your sandwich will survive.'); if (c.step === 3) c.wait = 0; return 'next'; }
  c.oops++; c.ow = .6; tell(c, c.step === 2 ? 'NOOO! Never swallow it! Blegh!' : 'Not yet! Give it half an hour to do its job.'); return 'oops';
}
