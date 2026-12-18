// Find a forgiving stored solution for a level: sample winning layouts from the
// hint regions, then keep the one that still wins most often when nudged by 10px.
// usage: node tools/pick.js <levelNumber> [winsToCollect]
const Core = require('../js/core.js');
const LEVELS = require('../js/levels.js');
const HINTS = require('./hints.js');
const num = +process.argv[2], want = +(process.argv[3] || 12);
const level = LEVELS[num - 1], hints = HINTS[level.name];
const pick = a => a[Math.floor(Math.random() * a.length)];
const range = r => Math.round((r[0] + Math.random() * (r[1] - r[0])) / 10) * 10;
const sample = h => { const s = { type: h.type, x: range(h.x), y: range(h.y) }; if (h.a) s.angle = pick(h.a); if (h.dir) s.dir = pick(h.dir); return s; };
const BASE = level.baseSolution || [], SECS = level.chain ? 60 : 25;
const ok = specs => { const sim = new Core.Sim(level, BASE.concat(specs)); return !sim.items.filter(i => !i.fixed).some(i => sim.isBlocked(i)); };
const wins = specs => ok(specs) && Core.runHeadless(level, BASE.concat(specs), SECS).won;
let found = [], tries = 0;
while (found.length < want && tries < 6000) { tries++; const s = hints.map(sample); if (wins(s)) found.push(s); }
let best = null, bestScore = -1;
for (const s of found) {
  let w = 0, n = 0;
  s.forEach((p, k) => [[10, 0], [-10, 0], [0, 10], [0, -10], [1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [0, 2], [1, 1], [-1, -1]].forEach(([dx, dy]) => {
    const t = s.map((q, j) => j === k ? Object.assign({}, q, { x: q.x + dx, y: q.y + dy }) : q);
    if (!ok(t)) return; n++; if (Core.runHeadless(level, BASE.concat(t), SECS).won) w++;
  }));
  const score = n ? w / n : 0;
  if (score > bestScore) { bestScore = score; best = s; }
}
console.log(JSON.stringify({ level: level.name, found: found.length, tries, robust: +bestScore.toFixed(2), solution: best }));
