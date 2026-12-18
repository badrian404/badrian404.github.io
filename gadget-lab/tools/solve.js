// Random-search solver for level design.
// usage: node tools/solve.js <levelNumber> [samples]
// Uses the search regions in tools/hints.js (one entry per part to place) and
// reports how often random placements in those regions solve the level.
const Core = require('../js/core.js');
const LEVELS = require('../js/levels.js');
const HINTS = require('./hints.js');

const num = +process.argv[2];
const samples = +(process.argv[3] || 2000);
const level = LEVELS[num - 1];
const hints = HINTS[level.name];
if (!hints) { console.log('no hints for', level.name); process.exit(1); }

function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function range(r) { return Math.round((r[0] + Math.random() * (r[1] - r[0])) / 10) * 10; }
function sample(h) {
  const s = { type: h.type, x: range(h.x), y: range(h.y), angle: pick(h.a || [0]) };
  if (h.dir) s.dir = pick(h.dir);
  return s;
}
const BASE = level.baseSolution || [];   // earlier stages of a Big Build stay in place
const SECS = level.chain ? 60 : 20;
function blocked(specs) {
  const sim = new Core.Sim(level, BASE.concat(specs));
  return sim.items.filter(it => !it.fixed).some(it => sim.isBlocked(it));
}
function trial(subset) {
  for (let tries = 0; tries < 30; tries++) {
    const specs = subset.map(sample);
    if (blocked(specs)) continue;
    const r = Core.runHeadless(level, BASE.concat(specs), SECS);
    return { specs, won: r.won, frames: r.frames };
  }
  return null;
}

const base = Core.runHeadless(level, BASE, SECS);
console.log(`${num}. ${level.name}: ${BASE.length ? 'previous stages only' : 'empty board'} -> ${base.state}${base.won ? '  <-- PROBLEM: solves itself' : ''}`);

let wins = [], n = 0;
for (let i = 0; i < samples; i++) {
  const t = trial(hints);
  if (!t) continue;
  n++;
  if (t.won) wins.push(t);
}
wins.sort((a, b) => a.frames - b.frames);
console.log(`  all ${hints.length} parts: ${wins.length}/${n} random placements win (${(100 * wins.length / Math.max(1, n)).toFixed(1)}%)`);
wins.slice(0, 4).forEach(w => console.log('   ', (w.frames / 60).toFixed(1) + 's', JSON.stringify(w.specs)));

// Does it still work with a part left out? (tells whether every part is needed)
if (hints.length > 1) {
  hints.forEach((h, k) => {
    const sub = hints.filter((_, j) => j !== k);
    let w = 0, m = 0;
    for (let i = 0; i < Math.min(600, samples); i++) { const t = trial(sub); if (t) { m++; if (t.won) w++; } }
    console.log(`  without part ${k + 1} (${h.type}): ${w}/${m} win`);
  });
}
