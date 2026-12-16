// Small checks that each light/electric gadget does what it should.
const C = require('../js/core.js');
const L = (parts, target) => ({ parts, target, tools: {} });
let fails = 0;
function check(name, cond) { console.log((cond ? 'ok   ' : 'FAIL ') + name); if (!cond) fails++; }
function run(sim, n) { sim.start(); for (let i = 0; i < n; i++) sim.step(); return sim; }

// 1. close panel gets power, far panel doesn't
let s = new C.Sim(L([{ type: 'lamp', x: 100, y: 300 }, { type: 'solar', x: 300, y: 300, angle: 90 }, { type: 'bulb', id: 'b', x: 600, y: 500 }], 'b'));
check('lamp powers a nearby solar panel', s.powered && s.byId('b').powered);
s = new C.Sim(L([{ type: 'lamp', x: 100, y: 300 }, { type: 'solar', x: 600, y: 300, angle: 90 }, { type: 'bulb', id: 'b', x: 800, y: 500 }], 'b'));
check('far panel is too dim', !s.powered);
// 2. magnifier focuses light onto the far panel
s = new C.Sim(L([{ type: 'lamp', x: 100, y: 300 }, { type: 'solar', x: 600, y: 300, angle: 90 }, { type: 'bulb', id: 'b', x: 800, y: 500 }], 'b'), [{ type: 'lens', x: 470, y: 300, angle: 90 }]);
check('magnifier focus powers the far panel', s.powered);
// 3. bulb goal wins
s = new C.Sim(L([{ type: 'lamp', x: 100, y: 300 }, { type: 'solar', x: 300, y: 300, angle: 90 }, { type: 'bulb', id: 'b', x: 600, y: 500 }], 'b'));
check('bulb goal wins', run(s, 40).state === 'won');
// 4. focused light burns a rope
s = new C.Sim(L([{ type: 'lamp', x: 100, y: 200 }, { type: 'ball', id: 'ball', x: 500, y: 300 }, { type: 'rope', x: 500, y: 120, holds: 'ball' }], 'ball'), [{ type: 'lens', x: 360, y: 200, angle: 90 }]);
run(s, 90);
check('focused light burns the rope and the ball falls', s.items.find(i => i.type === 'rope').burnt && s.byId('ball').bodies[0].position.y > 500);
s = new C.Sim(L([{ type: 'lamp', x: 100, y: 200 }, { type: 'ball', id: 'ball', x: 500, y: 300 }, { type: 'rope', x: 500, y: 120, holds: 'ball' }], 'ball'));
run(s, 90);
check('plain light does NOT burn the rope', !s.items.find(i => i.type === 'rope').burnt && s.byId('ball').bodies[0].position.y < 320);
// 5. focused light pops a balloon
s = new C.Sim(L([{ type: 'lamp', x: 100, y: 300 }, { type: 'wall', x: 500, y: 250, w: 200, h: 16 }, { type: 'balloon', id: 'bl', x: 500, y: 300 }], 'x'), [{ type: 'lens', x: 340, y: 300, angle: 90 }]);
run(s, 60);
check('focused light pops a balloon', s.byId('bl').popped);
// 6. motor spins with a battery, stays still without
s = new C.Sim(L([{ type: 'battery', x: 50, y: 550 }, { type: 'motor', id: 'm', x: 500, y: 400 }], 'x'));
run(s, 30);
check('motor spins with power', Math.abs(s.byId('m').arm.angle) > 1);
s = new C.Sim(L([{ type: 'motor', id: 'm', x: 500, y: 400 }, { type: 'ball', x: 540, y: 360 }], 'x'));
run(s, 60);
check('motor arm stays put without power', Math.abs(s.byId('m').arm.angle) < 0.01);
// 7. car drives with power, both directions
s = new C.Sim(L([{ type: 'battery', x: 50, y: 550 }, { type: 'car', id: 'c', x: 300, y: 540 }], 'x'));
run(s, 120);
check('car drives right', s.byId('c').bodies[0].position.x > 450);
s = new C.Sim(L([{ type: 'battery', x: 50, y: 550 }, { type: 'car', id: 'c', x: 500, y: 540, dir: -1 }], 'x'));
run(s, 120);
check('car drives left when flipped', s.byId('c').bodies[0].position.x < 350);
// 8. button switches a lamp on
s = new C.Sim(L([{ type: 'lamp', id: 'lamp', x: 100, y: 300, on: false }, { type: 'solar', x: 300, y: 300, angle: 90 }, { type: 'button', x: 600, y: 564, triggers: ['lamp'] }, { type: 'steel', x: 600, y: 400 }], 'x'));
check('lamp starts off -> no power', !s.powered);
run(s, 60);
check('steel ball presses button, lamp turns on, power flows', s.powered);
// 9. balls behave differently
const drop = t => { const q = new C.Sim(L([{ type: t, id: 'b', x: 500, y: 100 }], 'b')); q.start(); let top = 999, landed = false; for (let i = 0; i < 300; i++) { q.step(); const y = q.byId('b').bodies[0].position.y; if (y > 520) landed = true; if (landed) top = Math.min(top, y); } return top; };
const hB = drop('bouncy'), hS = drop('steel'), hR = drop('ball');
check(`bouncy ball bounces higher (${hB.toFixed(0)}) than red ball (${hR.toFixed(0)}) than steel (${hS.toFixed(0)})`, hB < hR && hR < hS);
process.exitCode = fails ? 1 : 0;
