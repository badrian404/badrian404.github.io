// Game controllers: reads the sticks and buttons, and moves a highlight through the menus.
const DEAD = .2, hyp = Math.hypot;
export const pad = { on: false, seen: false, kind: 'xbox', mx: 0, my: 0, ax: 0, ay: 0, aiming: false, fire: false, hit: {}, up: {}, gone: false };
let prev = [], idx = -1, idWas = '', away = 0, rep = 0, dirWas = '', lastPanel = null, last = null, since = 0, graceT = 0;
const NAMES = { xbox: { a: 'A', b: 'B', x: 'X', y: 'Y', lb: 'LB', rb: 'RB', lt: 'LT', rt: 'RT', st: 'Menu' }, sony: { a: '✕', b: '○', x: '□', y: '△', lb: 'L1', rb: 'R1', lt: 'L2', rt: 'R2', st: 'Options' }, nintendo: { a: 'B', b: 'A', x: 'Y', y: 'X', lb: 'L', rb: 'R', lt: 'ZL', rt: 'ZR', st: '+' } };
const kindOf = id => /054c|sony|dualsense|dualshock|playstation/i.test(id) ? 'sony' : /057e|nintendo|joy-con|pro controller/i.test(id) ? 'nintendo' : 'xbox';
export const key = k => NAMES[pad.kind][k];
const stick = (x = 0, y = 0) => { const l = hyp(x, y); if (l < DEAD) return [0, 0]; const k = Math.min(1, (l - DEAD) / (.95 - DEAD)) / l; return [x * k, y * k]; };
// Plain USB controllers that the browser does not know: face buttons in another order, D-pad on axis 9, right stick on axes 2 and 5
const HAT = [[12], [12, 15], [15], [15, 13], [13], [13, 14], [14], [14, 12]], UP = { pressed: false, value: 0 }, DOWN = { pressed: true, value: 1 };
// Steam (Steam Deck, Steam Controller) hands every game a virtual Xbox pad, number 28de:11ff.
// Chrome and Edge read it correctly. Firefox only sorts out X and Y for real Xbox pads, so on this one they arrive swapped.
const FOX = /firefox/i.test(navigator.userAgent), copy = (g, buttons, axes) => ({ index: g.index, id: g.id, connected: true, vibrationActuator: g.vibrationActuator, buttons, axes });
function plain(g) {
  const B = i => g.buttons[i] || UP, steam = /28de/i.test(g.id) && /11ff/i.test(g.id);
  if (g.mapping === 'standard') return FOX && steam ? copy(g, g.buttons.map((b, i) => i === 2 ? B(3) : i === 3 ? B(2) : b), g.axes) : g;
  if (g.axes.length === 8 && g.buttons.length <= 15 && /x-?box|28de|045e/i.test(g.id)) { // an Xbox pad on Linux, straight from the driver: triggers on axes 2 and 5, D-pad on 6 and 7
    const T = v => v > .1 ? { pressed: v > .3, value: v } : UP, D = v => v ? DOWN : UP, A = g.axes; return copy(g, [B(0), B(1), B(2), B(3), B(4), B(5), T(A[2]), T(A[5]), B(6), B(7), B(9), B(10), D(A[7] < -.5), D(A[7] > .5), D(A[6] < -.5), D(A[6] > .5), B(8)], [A[0], A[1], A[3], A[4]]);
  }
  if (g.axes.length < 10) return g; const b = [1, 2, 0, 3].map(i => g.buttons[i] || UP); for (let i = 4; i < 12; i++) b.push(g.buttons[i] || UP);
  const h = g.axes[9], on = h >= -1.01 && h <= 1.01 ? HAT[Math.round((h + 1) * 3.5)] || [] : []; for (let i = 12; i < 16; i++) b.push(on.includes(i) ? DOWN : UP);
  return copy(g, b, [g.axes[0], g.axes[1], g.axes[2], g.axes[5]]);
}
const list = () => { try { return [...(navigator.getGamepads?.() || [])].filter(g => g && g.connected && g.buttons.length >= 8 && g.axes.length >= 2).map(plain); } catch { return []; } };

export const GRACE = 1;   // Steam sometimes takes its virtual pad away and gives it back at once: wait this long before pausing
export function poll(dt) {
  pad.hit = {}; pad.up = {}; pad.gone = false;
  const all = list(), busy = g => g.buttons.some(b => b.pressed) || g.axes.slice(0, 4).some(a => Math.abs(a) > .5);
  const g = all.find(g => g.index === idx && (busy(g) || !all.some(busy))) || all.find(busy) || all.find(g => g.index === idx);   // whichever controller is being used
  if (!g) { if (idx >= 0 && !all.length) { Object.assign(pad, { mx: 0, my: 0, ax: 0, ay: 0, sy: 0, aiming: false, fire: false }); if ((away += dt) < GRACE) return; away = 0; pad.gone = pad.on; idx = -1; prev = []; pad.on = false; Object.assign(pad, { mx: 0, my: 0, ax: 0, ay: 0, aiming: false, fire: false }); } return; }
  const back = away > 0 && g.id === idWas; away = 0; if (g.index !== idx) { idx = g.index; idWas = g.id; prev = []; pad.kind = kindOf(g.id); }
  const B = i => { const b = g.buttons[i]; return !!b && (b.pressed || b.value > .35); };
  const now = g.buttons.map((_, i) => B(i)); if (back) prev = now; now.forEach((v, i) => { if (v && !prev[i]) pad.hit[i] = true; if (!v && prev[i]) pad.up[i] = true; }); prev = now;
  [pad.mx, pad.my] = stick(g.axes[0], g.axes[1]); const [ax, ay] = stick(g.axes[2], g.axes[3]); pad.sy = ay;
  graceT -= dt; if (hyp(ax, ay) > .3) { const l = hyp(ax, ay); pad.ax = ax / l; pad.ay = ay / l; graceT = .18; } pad.aiming = graceT > 0;   // keeps the aim for a moment when the stick springs back
  pad.fire = B(7);
  if (busy(g) || pad.aiming || pad.mx || pad.my) { pad.on = pad.seen = true; }
}
export function rumble(strong, weak, ms) { if (!pad.on || idx < 0) return; try { const g = navigator.getGamepads()[idx]; g?.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: strong, weakMagnitude: weak })?.catch?.(() => { }); } catch { } }

// ---- menus
const can = root => [...root.querySelectorAll('button,input')].filter(b => !b.disabled && b.offsetParent !== null);
const mid = b => { const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, r }; };
const go = b => { b.focus({ preventScroll: true }); b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); const m = mid(b); last = { x: m.x, y: m.y }; b.dispatchEvent(new Event('hl')); };
export const refocus = () => { last = null; if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur(); };
// ---- two players: every controller is read on its own
const mem = new Map();
export const pads = () => list().map(g => {
  const m = mem.get(g.index) || { prev: [], grace: 0 }; mem.set(g.index, m); const B = i => { const b = g.buttons[i]; return !!b && (b.pressed || b.value > .35); };
  const now = g.buttons.map((_, i) => B(i)), hit = {}; now.forEach((v, i) => { if (v && !m.prev[i]) hit[i] = true; }); m.prev = now; const [mx, my] = stick(g.axes[0], g.axes[1]), [ax, ay] = stick(g.axes[2], g.axes[3]), l = hyp(ax, ay), t = performance.now(); if (l > .3) { m.ax = ax / l; m.ay = ay / l; m.grace = t + 180; }
  if (Object.keys(hit).length) m.hitT = t;
  return { index: g.index, id: g.id, hitT: m.hitT || 0, kind: kindOf(g.id), now, hit, mx, my, sy: ay, ax: m.ax || 0, ay: m.ay || 0, aiming: t < m.grace, fire: B(7), raw: g };
});
export const buzz = (raw, s, w, ms) => { try { raw?.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: s, weakMagnitude: w })?.catch?.(() => { }); } catch { } };
export function menu2(panel, dt, P, S, on) { // the same menu moves as below, but with a highlight of its own for each player
  const root = panel.node, all = can(root); let cur = all.includes(S.cur) ? S.cur : null; const go2 = b => { S.cur?.classList.remove('hl'); S.cur = b; b.classList.add('hl'); b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); const m = mid(b); S.last = { x: m.x, y: m.y }; b.dispatchEvent(new Event('hl')); };
  if (!cur && all.length) { cur = S.last ? all.map(b => { const m = mid(b); return [hyp(m.x - S.last.x, (m.y - S.last.y) * 1.5), b]; }).sort((a, b) => a[0] - b[0])[0][1] : (panel.first && all.find(b => b.matches(panel.first))) || all[0]; go2(cur); }
  let d = P.now[12] ? 'u' : P.now[13] ? 'd' : P.now[14] ? 'l' : P.now[15] ? 'r' : ''; if (!d && hyp(P.mx, P.my) > .5) d = Math.abs(P.mx) > Math.abs(P.my) ? (P.mx > 0 ? 'r' : 'l') : P.my > 0 ? 'd' : 'u';
  S.rep = (S.rep || 0) - dt; if (d && (d !== S.dir || S.rep <= 0)) { S.rep = d !== S.dir ? .38 : .13; const b = cur && nextTo(cur, all, d); if (b) { go2(b); on.move(); } else if (d === 'u' || d === 'd') { const sc = root.querySelector('.scroll'); if (sc) sc.scrollTop += d === 'd' ? 90 : -90; } } S.dir = d;
  if (P.sy) { const sc = root.querySelector('.scroll'); if (sc) sc.scrollTop += P.sy * 900 * dt; }
  if (performance.now() - panel.t0 > 300) { const H = P.hit; if (H[0] && cur) cur.click(); else if (H[1] || H[2]) panel.back(); else if (H[3]) panel.jump(); else if (H[4]) panel.tabStep(-1); else if (H[5]) panel.tabStep(1); else if (H[6]) panel.slotStep(-1); else if (H[7]) panel.slotStep(1); }
}
const is = (b, c) => b.classList.contains(c);
function nextTo(cur, all, d) { // on the body: up from the top spots leads to the "Longer body" button, and down or left leads back
  const grow = all.find(b => is(b, 'grow')), best = nearest(cur, all, d);
  if (grow && is(cur, 'spot') && d === 'u' && !(best && is(best, 'spot'))) return grow;
  if (cur === grow && (d === 'd' || d === 'l')) { const c = mid(cur), s = all.filter(b => is(b, 'spot')).map(b => { const m = mid(b); return [hyp(m.x - c.x, m.y - c.y), b]; }).sort((a, b) => a[0] - b[0])[0]; if (s) return s[1]; }
  return best;
}
function nearest(cur, all, d) { const c = mid(cur), v = d === 'u' || d === 'd', s = d === 'd' || d === 'r' ? 1 : -1; let best = null, bs = 1e9; for (const b of all) { if (b === cur) continue; const m = mid(b), f = (v ? m.y - c.y : m.x - c.x) * s, side = Math.abs(v ? m.x - c.x : m.y - c.y); if (f < 6) continue; const over = v ? Math.max(0, side - (m.r.width + c.r.width) / 2) : Math.max(0, side - (m.r.height + c.r.height) / 2); const spots = b.classList.contains('spot') && cur.classList.contains('spot'); if (!v && over > 40 && !spots) continue; if (spots && side > f * 2.2) continue; const q = spots ? f + side * 1.2 : f + over * 2.5 + side * .3; if (q < bs) { bs = q; best = b; } } return best; }
export function menu(panel, dt, on) {
  const root = panel.node; if (lastPanel !== panel) { lastPanel = panel; last = null; } since = (performance.now() - panel.t0) / 1000;
  const all = can(root); let cur = all.includes(document.activeElement) ? document.activeElement : null;
  if (!cur && all.length) { if (last) cur = all.map(b => { const m = mid(b); return [hyp(m.x - last.x, (m.y - last.y) * 1.5), b]; }).sort((a, b) => a[0] - b[0])[0][1]; else cur = (panel.first && all.find(b => b.matches(panel.first))) || all.find(b => b.classList.contains('btn')) || all[0]; go(cur); }
  let d = prev[12] ? 'u' : prev[13] ? 'd' : prev[14] ? 'l' : prev[15] ? 'r' : ''; if (!d && hyp(pad.mx, pad.my) > .5) d = Math.abs(pad.mx) > Math.abs(pad.my) ? (pad.mx > 0 ? 'r' : 'l') : pad.my > 0 ? 'd' : 'u';
  rep -= dt; if (d && (d !== dirWas || rep <= 0)) { rep = d !== dirWas ? .38 : .13; if (cur) { const best = nextTo(cur, all, d), v = d === 'u' || d === 'd', s = d === 'd' || d === 'r' ? 1 : -1; if (best) { go(best); on.move(); } else if (v) { const sc = root.querySelector('.scroll'); if (sc) sc.scrollTop += s * 90; } } }
  dirWas = d;
  if (pad.sy) { const sc = root.querySelector('.scroll'); if (sc) sc.scrollTop += pad.sy * 900 * dt; }
  if (since > .3) { if (pad.hit[0] && cur) { if (cur.tagName === 'INPUT') on.name(cur); else cur.click(); } else if (pad.hit[1] && panel.back) panel.back(); else if (pad.hit[3] && panel.jump) panel.jump(); else if (pad.hit[4] && panel.tabStep) panel.tabStep(-1); else if (pad.hit[5] && panel.tabStep) panel.tabStep(1); else if (pad.hit[6] && panel.slotStep) panel.slotStep(-1); else if (pad.hit[7] && panel.slotStep) panel.slotStep(1); else if (pad.hit[9] && panel.back && panel.pause) panel.back(); }
}
