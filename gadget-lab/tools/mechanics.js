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
s = new C.Sim(L([{ type: 'lamp', id: 'lamp', x: 100, y: 300, on: false }, { type: 'solar', x: 300, y: 300, angle: 90 }, { type: 'button', x: 600, y: 564, triggers: ['lamp'] }, { type: 'steel', x: 600, y: 400 }, { type: 'bulb', id: 'bu', x: 800, y: 200 }], 'x'));
check('lamp starts off -> no power', !s.powered);
run(s, 60);
check('steel ball presses button, lamp turns on, power flows', s.powered);
// 9. balls behave differently
const drop = t => { const q = new C.Sim(L([{ type: t, id: 'b', x: 500, y: 100 }], 'b')); q.start(); let top = 999, landed = false; for (let i = 0; i < 300; i++) { q.step(); const y = q.byId('b').bodies[0].position.y; if (y > 520) landed = true; if (landed) top = Math.min(top, y); } return top; };
const hB = drop('bouncy'), hS = drop('steel'), hR = drop('ball');
check(`bouncy ball bounces higher (${hB.toFixed(0)}) than red ball (${hR.toFixed(0)}) than steel (${hS.toFixed(0)})`, hB < hR && hR < hS);
// 10. Free Build wiring: only wired devices get power
const W = (parts) => ({ parts, target: null, tools: {}, wired: true });
s = new C.Sim(W([{ type: 'battery', id: 'bat', x: 50, y: 550, wires: ['b1'] }, { type: 'bulb', id: 'b1', x: 300, y: 300 }, { type: 'bulb', id: 'b2', x: 500, y: 300 }]));
check('wired: only the bulb with a wire lights up', s.byId('b1').powered && !s.byId('b2').powered);
s = new C.Sim(W([{ type: 'battery', id: 'bat', x: 50, y: 550 }, { type: 'car', id: 'c', x: 300, y: 540 }]));
run(s, 90);
check('wired: a car with no wire stays still', Math.abs(s.byId('c').bodies[0].position.x - 300) < 20);
// 11. A button wired to a powered motor works like a switch
s = new C.Sim(W([{ type: 'battery', x: 50, y: 550, wires: ['m'] }, { type: 'motor', id: 'm', x: 500, y: 300 }, { type: 'button', x: 800, y: 564, triggers: ['m'] }, { type: 'steel', x: 800, y: 300 }]));
check('wired: motor waits for its button', !s.byId('m').running);
run(s, 60);
check('wired: pressing the button starts the motor', s.byId('m').running && Math.abs(s.byId('m').arm.angle) > 0.5);
// 12. A button wired only to one gate opens just that gate
s = new C.Sim(W([{ type: 'button', x: 300, y: 564, triggers: ['g1'] }, { type: 'steel', x: 300, y: 400 }, { type: 'gate', id: 'g1', x: 600, y: 300 }, { type: 'gate', id: 'g2', x: 800, y: 300 }]));
run(s, 60);
check('wired: button opens only its own gate', s.byId('g1').open && !s.byId('g2').open);
// 13. Free Build rope: a peg tied to a crate holds it up, and burns
s = new C.Sim(W([{ type: 'rope', id: 'rp', x: 500, y: 60, holds: 'cr' }, { type: 'crate', id: 'cr', x: 500, y: 250 }]));
run(s, 60);
check('rope holds a crate up', s.byId('cr').bodies[0].position.y < 300);
s = new C.Sim(W([{ type: 'rope', id: 'rp', x: 500, y: 60 }, { type: 'crate', id: 'cr', x: 500, y: 250 }]));
run(s, 90);
check('untied rope peg does nothing (crate falls)', s.byId('cr').bodies[0].position.y > 500);
// 14. Spikes pop balloons and beach balls
s = new C.Sim(W([{ type: 'spikes', x: 500, y: 60, w: 300, angle: 180 }, { type: 'balloon', id: 'bl', x: 500, y: 300 }]));
run(s, 200);
check('spikes pop a balloon', s.byId('bl').popped);
s = new C.Sim(W([{ type: 'spikes', x: 500, y: 550, w: 300 }, { type: 'beachball', id: 'bb', x: 500, y: 300 }]));
run(s, 120);
check('spikes pop a beach ball', s.byId('bb').popped);
s = new C.Sim(W([{ type: 'spikes', x: 500, y: 550, w: 300 }, { type: 'ball', id: 'r', x: 500, y: 300 }]));
run(s, 120);
check('spikes do not pop a normal ball', !s.byId('r').popped && s.byId('r').bodies[0].position.y < 560);
s = new C.Sim(L([{ type: 'lamp', x: 100, y: 300 }, { type: 'wall', x: 500, y: 250, w: 200, h: 16 }, { type: 'beachball', id: 'bb', x: 480, y: 300 }], 'x'), [{ type: 'lens', x: 300, y: 300, angle: 90 }]);
run(s, 60);
check('focused light pops a beach ball', s.byId('bb').popped);
s = new C.Sim({ parts: [{ type: 'spikes', x: 500, y: 550, w: 300 }, { type: 'beachball', id: 'bb', x: 500, y: 300 }], target: 'bb', tools: {} });
run(s, 120);
check('popping the target beach ball loses the level', s.state === 'lost' && /beach ball/.test(s.message));
// 15. Conveyor on/off
const beltRun = (on) => { const q = new C.Sim(W([{ type: 'conveyor', id: 'c', x: 500, y: 400, on: on }, { type: 'ball', id: 'r', x: 500, y: 300 }])); run(q, 90); return q.byId('r').bodies[0].position.x; };
check('a switched-on conveyor carries the ball', beltRun(true) > 560);
check('a switched-off conveyor does not carry the ball', Math.abs(beltRun(false) - 500) < 40);
s = new C.Sim(W([{ type: 'conveyor', id: 'c', x: 500, y: 400, on: false }, { type: 'ball', id: 'r', x: 450, y: 300 }, { type: 'button', x: 800, y: 564, triggers: ['c'] }, { type: 'steel', x: 800, y: 400 }]));
run(s, 150);
check('a wired button switches the conveyor on', s.byId('c').on && s.byId('r').bodies[0].position.x > 520);
process.exitCode = fails ? 1 : 0;
