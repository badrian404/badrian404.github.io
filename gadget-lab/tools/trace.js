// node tools/trace.js <level> '<placedJSON>' [id]
const Core = require('../js/core.js');
const LEVELS = require('../js/levels.js');
const lv = LEVELS[+process.argv[2]];
const placed = process.argv[3] ? JSON.parse(process.argv[3]) : lv.solution;
const s = new Core.Sim(lv, placed); s.start();
const ids = process.argv[4] ? process.argv[4].split(',') : [lv.target];
for (let f = 0; f < 60*15; f++) {
  s.step();
  if (f % 20 === 0 || s.state !== 'running') {
    console.log(f, s.state, ids.map(id => { const it = s.byId(id); if (!it || it.popped) return id+':-'; const p = it.bodies[0].position; return `${id}:(${p.x.toFixed(0)},${p.y.toFixed(0)})`; }).join(' '), s.fx.filter(e=>e.type!=='hit').map(e=>e.type).join(','));
    s.fx.length = 0;
  }
  if (s.state !== 'running') break;
  if (s.idleFrames > 120) { console.log('idle'); break; }
}
