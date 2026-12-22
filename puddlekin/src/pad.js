// Game controllers: reads the sticks and buttons, and moves a highlight through the menus.
const DEAD = .2, hyp = Math.hypot;
export const pad = { on: false, seen: false, kind: 'xbox', mx: 0, my: 0, ax: 0, ay: 0, aiming: false, fire: false, hit: {}, up: {}, gone: false };
let prev = [], idx = -1, rep = 0, dirWas = '', lastPanel = null, last = null, since = 0, graceT = 0;
const NAMES = { xbox: { a: 'A', b: 'B', x: 'X', y: 'Y', lb: 'LB', rb: 'RB', lt: 'LT', rt: 'RT', st: 'Menu' }, sony: { a: '✕', b: '○', x: '□', y: '△', lb: 'L1', rb: 'R1', lt: 'L2', rt: 'R2', st: 'Options' }, nintendo: { a: 'B', b: 'A', x: 'Y', y: 'X', lb: 'L', rb: 'R', lt: 'ZL', rt: 'ZR', st: '+' } };
export const key = k => NAMES[pad.kind][k];
const stick = (x = 0, y = 0) => { const l = hyp(x, y); if (l < DEAD) return [0, 0]; const k = Math.min(1, (l - DEAD) / (.95 - DEAD)) / l; return [x * k, y * k]; };
const list = () => { try { return [...(navigator.getGamepads?.() || [])].filter(g => g && g.connected && g.buttons.length >= 8 && g.axes.length >= 2); } catch { return []; } };

export function poll(dt) {
  pad.hit = {}; pad.up = {}; pad.gone = false;
  const all = list(), busy = g => g.buttons.some(b => b.pressed) || g.axes.slice(0, 4).some(a => Math.abs(a) > .5);
  const g = all.find(g => g.index === idx && (busy(g) || !all.some(busy))) || all.find(busy) || all.find(g => g.index === idx);   // whichever controller is being used
  if (!g) { if (idx >= 0 && !all.length) { pad.gone = pad.on; idx = -1; prev = []; pad.on = false; Object.assign(pad, { mx: 0, my: 0, ax: 0, ay: 0, aiming: false, fire: false }); } return; }
  if (g.index !== idx) { idx = g.index; prev = []; pad.kind = /054c|sony|dualsense|dualshock|playstation/i.test(g.id) ? 'sony' : /057e|nintendo|joy-con|pro controller/i.test(g.id) ? 'nintendo' : 'xbox'; }
  const B = i => { const b = g.buttons[i]; return !!b && (b.pressed || b.value > .35); };
  const now = g.buttons.map((_, i) => B(i)); now.forEach((v, i) => { if (v && !prev[i]) pad.hit[i] = true; if (!v && prev[i]) pad.up[i] = true; }); prev = now;
  [pad.mx, pad.my] = stick(g.axes[0], g.axes[1]); const [ax, ay] = stick(g.axes[2], g.axes[3]); pad.sy = ay;
  graceT -= dt; if (hyp(ax, ay) > .3) { const l = hyp(ax, ay); pad.ax = ax / l; pad.ay = ay / l; graceT = .18; } pad.aiming = graceT > 0;   // keeps the aim for a moment when the stick springs back
  pad.fire = B(7);
  if (busy(g) || pad.aiming || pad.mx || pad.my) { pad.on = pad.seen = true; }
}
export function rumble(strong, weak, ms) { if (!pad.on || idx < 0) return; try { const g = navigator.getGamepads()[idx]; g?.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: strong, weakMagnitude: weak })?.catch?.(() => { }); } catch { } }

// ---- menus
const can = root => [...root.querySelectorAll('button,input')].filter(b => !b.disabled && b.offsetParent !== null);
const mid = b => { const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, r }; };
const go = b => { b.focus({ preventScroll: true }); b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); const m = mid(b); last = { x: m.x, y: m.y }; };
export const refocus = () => { last = null; if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur(); };
export function menu(panel, dt, on) {
  const root = panel.node; if (lastPanel !== panel) { lastPanel = panel; last = null; } since = (performance.now() - panel.t0) / 1000;
  const all = can(root); let cur = all.includes(document.activeElement) ? document.activeElement : null;
  if (!cur && all.length) { if (last) cur = all.map(b => { const m = mid(b); return [hyp(m.x - last.x, (m.y - last.y) * 1.5), b]; }).sort((a, b) => a[0] - b[0])[0][1]; else cur = (panel.first && all.find(b => b.matches(panel.first))) || all.find(b => b.classList.contains('btn')) || all[0]; go(cur); }
  let d = prev[12] ? 'u' : prev[13] ? 'd' : prev[14] ? 'l' : prev[15] ? 'r' : ''; if (!d && hyp(pad.mx, pad.my) > .5) d = Math.abs(pad.mx) > Math.abs(pad.my) ? (pad.mx > 0 ? 'r' : 'l') : pad.my > 0 ? 'd' : 'u';
  rep -= dt; if (d && (d !== dirWas || rep <= 0)) { rep = d !== dirWas ? .38 : .13; if (cur) { const c = mid(cur), v = d === 'u' || d === 'd', s = d === 'd' || d === 'r' ? 1 : -1; let best = null, bs = 1e9; for (const b of all) { if (b === cur) continue; const m = mid(b), f = (v ? m.y - c.y : m.x - c.x) * s, side = Math.abs(v ? m.x - c.x : m.y - c.y); if (f < 6) continue; const over = v ? Math.max(0, side - (m.r.width + c.r.width) / 2) : Math.max(0, side - (m.r.height + c.r.height) / 2); if (!v && over > 40) continue; const q = f + over * 2.5 + side * .3; if (q < bs) { bs = q; best = b; } } if (best) { go(best); on.move(); } else if (v) { const sc = root.querySelector('.scroll'); if (sc) sc.scrollTop += s * 90; } } }
  dirWas = d;
  if (pad.sy) { const sc = root.querySelector('.scroll'); if (sc) sc.scrollTop += pad.sy * 900 * dt; }
  if (since > .3) { if (pad.hit[0] && cur) { if (cur.tagName === 'INPUT') on.name(cur); else cur.click(); } else if (pad.hit[1] && panel.back) panel.back(); else if (pad.hit[4] && panel.tabStep) panel.tabStep(-1); else if (pad.hit[5] && panel.tabStep) panel.tabStep(1); else if (pad.hit[6] && panel.slotStep) panel.slotStep(-1); else if (pad.hit[7] && panel.slotStep) panel.slotStep(1); else if (pad.hit[9] && panel.back && panel.pause) panel.back(); }
}
