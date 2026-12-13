// Grid-search placements of one tool for a level, to see how many solutions exist.
// usage: node tools/search.js <levelIndex> <tool> [step] [extraJSON]
const Core = require('../js/core.js');
const LEVELS = require('../js/levels.js');
const idx = +process.argv[2];
const tool = process.argv[3];
const step = +(process.argv[4] || 40);
const extra = process.argv[5] ? JSON.parse(process.argv[5]) : [];
const level = LEVELS[idx];
const angles = Core.PARTS[tool].rotate === 90 ? [0, 90, 180, 270] :
  Core.PARTS[tool].rotate ? [-45, -30, -15, 0, 15, 30, 45] : [0];
const dirs = Core.PARTS[tool].flip ? [1, -1] : [1];
let tried = 0, wins = [];
const none = Core.runHeadless(level, extra, 15);
console.log('baseline (no new part):', none.state);
for (let x = 40; x <= 960; x += step) for (let y = 40; y <= 560; y += step)
  for (const angle of angles) for (const dir of dirs) {
    const spec = { type: tool, x, y, angle, dir };
    const s = new Core.Sim(level, extra.concat([spec]));
    const it = s.items[s.items.length - 1];
    if (s.isBlocked(it)) continue;
    tried++;
    const r = Core.runHeadless(level, extra.concat([spec]), +(process.env.T || 12));
    if (r.won) wins.push(spec);
  }
console.log(`tried ${tried}, wins ${wins.length}`);
console.log(wins.slice(0, 40).map(w => JSON.stringify(w)).join('\n'));
