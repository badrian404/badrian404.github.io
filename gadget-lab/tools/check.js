// Verifies every level: no parts -> not solved, known solution -> solved.
const Core = require('../js/core.js');
const LEVELS = require('../js/levels.js');
let ok = true;
LEVELS.forEach((lv, i) => {
  const secs = lv.chain ? 60 : 25;
  const base = Core.runHeadless(lv, lv.baseSolution || [], secs);
  const sol = Core.runHeadless(lv, lv.solution, secs);
  // count tools used vs available
  const used = {};
  lv.solution.forEach(p => used[p.type] = (used[p.type] || 0) + 1);
  const overTools = Object.keys(used).some(k => used[k] > (lv.tools[k] || 0));
  const s = new Core.Sim(lv, lv.solution);
  const blocked = s.items.filter(it => !it.fixed).some(it => s.isBlocked(it));
  const good = !base.won && sol.won && !overTools && !blocked;
  if (!good) ok = false;
  console.log(`${good ? 'OK  ' : 'FAIL'} ${i + 1}. ${lv.name.padEnd(18)} empty:${base.state.padEnd(8)} solution:${sol.state} in ${(sol.frames/60).toFixed(1)}s${overTools ? ' TOO-MANY-TOOLS' : ''}${blocked ? ' BLOCKED' : ''}`);
});
process.exitCode = ok ? 0 : 1;
// Robustness: nudge every solution part by 10px in each direction.
if (process.argv.includes('--robust')) {
  LEVELS.forEach((lv, i) => {
    let wins = 0, total = 0;
    lv.solution.forEach((p, k) => {
      [[10,0],[-10,0],[0,10],[0,-10]].forEach(([dx,dy]) => {
        const sol = lv.solution.map((q, j) => j === k ? Object.assign({}, q, { x: q.x + dx, y: q.y + dy }) : q);
        const s = new Core.Sim(lv, sol);
        if (s.items.filter(it => !it.fixed).some(it => s.isBlocked(it))) return;
        total++; if (Core.runHeadless(lv, sol, lv.chain ? 60 : 25).won) wins++;
      });
    });
    console.log(`  ${i + 1}. ${lv.name}: ${wins}/${total} nudged versions still win`);
  });
}
// Micro-jitter: browsers do floating-point maths very slightly differently, so a
// stored solution must still win when each part moves by just 1px.
if (process.argv.includes('--jitter')) {
  LEVELS.forEach((lv, i) => {
    let wins = 0, total = 0;
    lv.solution.forEach((p, k) => {
      [[1,0],[-1,0],[0,1],[0,-1],[2,0],[0,2]].forEach(([dx,dy]) => {
        const sol = lv.solution.map((q, j) => j === k ? Object.assign({}, q, { x: q.x + dx, y: q.y + dy }) : q);
        total++; if (Core.runHeadless(lv, sol, lv.chain ? 60 : 25).won) wins++;
      });
    });
    const flag = wins < total ? '  <-- fragile' : '';
    console.log(`  ${i + 1}. ${lv.name}: ${wins}/${total} jittered versions win${flag}`);
  });
}
