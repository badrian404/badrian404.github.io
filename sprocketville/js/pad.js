// Xbox and PS4 controllers: reads sticks and buttons, and moves a highlight through menus.
// The same file is used by Sprocketville and Voxfall.
export const A = 0, B = 1, X = 2, Y = 3, LB = 4, RB = 5, LT = 6, RT = 7, VIEW = 8, MENU = 9, UP = 12, DOWN = 13, LEFT = 14, RIGHT = 15;
const NAMES = {
  xbox: { [A]: 'A', [B]: 'B', [X]: 'X', [Y]: 'Y', [LB]: 'LB', [RB]: 'RB', [LT]: 'LT', [RT]: 'RT', [VIEW]: 'View', [MENU]: 'Menu' },
  ps: { [A]: '✕', [B]: '○', [X]: '□', [Y]: '△', [LB]: 'L1', [RB]: 'R1', [LT]: 'L2', [RT]: 'R2', [VIEW]: 'Share', [MENU]: 'Options' },
};
// on: the controller is what the player is using right now. hit / up: buttons pressed / let go this frame.
export const pad = { on: false, kind: 'xbox', lx: 0, ly: 0, rx: 0, ry: 0, lt: 0, rt: 0, held: [], hit: {}, up: {}, lost: false, changed: false };
export const label = (b) => NAMES[pad.kind][b];

const DEAD = 0.2;
let idx = -1;
function stick(x = 0, y = 0) {
  const l = Math.hypot(x, y); if (l < DEAD) return [0, 0];
  const k = Math.min(1, (l - DEAD) / (0.95 - DEAD)) / l; return [x * k, y * k];
}
// Some browsers hand over a PS4 controller in its own button order. Put it in the usual one.
function read(g) {
  const val = (i) => { const b = g.buttons[i]; return b ? Math.max(b.value, b.pressed ? 1 : 0) : 0; };
  if (g.mapping === 'standard' || !/054c/i.test(g.id) || g.axes.length < 10) return { b: Array.from({ length: 16 }, (_, i) => val(i)), a: g.axes };
  const b = [1, 2, 0, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(val), h = Math.round((g.axes[9] + 1) * 3.5), on = (...l) => (l.includes(h) ? 1 : 0);
  b.push(on(7, 0, 1), on(3, 4, 5), on(5, 6, 7), on(1, 2, 3));
  return { b, a: [g.axes[0], g.axes[1], g.axes[2], g.axes[5]] };
}

export function poll() {
  pad.hit = {}; pad.up = {}; pad.lost = false; pad.changed = false;
  const was = pad.on, kind = pad.kind;
  let all = []; try { all = [...(navigator.getGamepads?.() || [])].filter((g) => g && g.connected && g.buttons.length >= 10 && g.axes.length >= 2); } catch {}
  const busy = (g) => read(g).b.some((v) => v > 0.5);
  const mine = all.find((g) => g.index === idx), g = (mine && busy(mine) && mine) || all.find(busy) || mine; // whichever one is being used
  if (!g) {
    if (idx >= 0) { pad.held.forEach((v, i) => { if (v) pad.up[i] = true; }); idx = -1; pad.lost = was; pad.on = false; pad.held = []; pad.lx = pad.ly = pad.rx = pad.ry = pad.lt = pad.rt = 0; pad.changed = was; }
    return;
  }
  const { b, a } = read(g), now = b.map((v) => v > 0.35);
  const fresh = g.index !== idx;
  if (fresh) { idx = g.index; pad.kind = /054c|sony|dualshock|dualsense|playstation/i.test(g.id) ? 'ps' : 'xbox'; pad.held = now; } // the press that wakes a controller does nothing else
  now.forEach((v, i) => { if (v && !pad.held[i]) pad.hit[i] = true; else if (!v && pad.held[i]) pad.up[i] = true; });
  pad.held = now; pad.lt = b[LT]; pad.rt = b[RT];
  [pad.lx, pad.ly] = stick(a[0], a[1]); [pad.rx, pad.ry] = stick(a[2], a[3]);
  if (now.some(Boolean) || Math.hypot(pad.lx, pad.ly) > 0.3 || Math.hypot(pad.rx, pad.ry) > 0.3) pad.on = true;
  pad.changed = pad.on !== was || (pad.on && pad.kind !== kind);
}
export function release() { pad.on = false; } // a mouse, finger or key took over

export function rumble(strong, weak, ms) {
  if (!pad.on || idx < 0) return;
  try { navigator.getGamepads()[idx]?.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: strong, weakMagnitude: weak })?.catch?.(() => {}); } catch {}
}

// ---------------------------------------------------------------- menus
let was = '', rep = 0, root0 = null, spot = null, placed = false;
// A direction from the D-pad (and the left stick if `sticks`), repeating while held.
export function direction(dt, sticks = true) {
  const h = pad.held; let d = h[UP] ? 'u' : h[DOWN] ? 'd' : h[LEFT] ? 'l' : h[RIGHT] ? 'r' : '';
  if (!d && sticks && Math.hypot(pad.lx, pad.ly) > 0.5) d = Math.abs(pad.lx) > Math.abs(pad.ly) ? (pad.lx > 0 ? 'r' : 'l') : pad.ly > 0 ? 'd' : 'u';
  if (!d) { was = ''; return ''; }
  rep -= dt; if (d === was && rep > 0) return '';
  rep = d === was ? 0.12 : 0.36; was = d; return d;
}
const box = (e) => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; };
const usable = (e) => !e.disabled && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';
export function focus(e) { go(e); placed = true; } // put the highlight here before the next menu() call
function go(e, scroll = true) { e.focus({ preventScroll: true }); if (scroll) e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); const m = box(e); spot = { x: m.x, y: m.y }; }

// One frame of moving around inside `root`. `items` picks the controls, `first` the one to start on.
// Returns the control that A was pressed on, already clicked.
export function menu(root, dt, { items = 'button,input', first, moved, text, sticks = true } = {}) {
  if (root !== root0) { root0 = root; if (!placed) spot = null; }
  placed = false;
  const all = [...root.querySelectorAll(items)].filter(usable); if (!all.length) return null;
  let cur = all.includes(document.activeElement) ? document.activeElement : null;
  if (!cur || !spot) {
    const near = spot && all.map((e) => { const m = box(e); return [Math.hypot(m.x - spot.x, m.y - spot.y), e]; }).sort((a, b) => a[0] - b[0])[0][1];
    cur = near || (first && all.find((e) => e.matches(first))) || cur || all[0]; go(cur, false);
  }
  const d = direction(dt, sticks);
  if (d) {
    const side = d === 'l' || d === 'r', s = d === 'r' || d === 'd' ? 1 : -1;
    if (side && cur.type === 'range') {
      const step = +cur.step || 1; cur.value = +cur.value + s * step; cur.dispatchEvent(new Event('input', { bubbles: true })); moved?.();
    } else {
      const c = box(cur); let best = null, bs = Infinity;
      for (const e of all) {
        if (e === cur) continue;
        const m = box(e), ahead = (side ? m.x - c.x : m.y - c.y) * s, off = Math.abs(side ? m.y - c.y : m.x - c.x); if (ahead < 6) continue;
        const gap = Math.max(0, off - (side ? m.h + c.h : m.w + c.w) / 2); if (side && gap > 30) continue;
        const q = ahead + gap * 2.5 + off * 0.3; if (q < bs) { bs = q; best = e; }
      }
      if (best) { go(best); cur = best; moved?.(); } else if (!side) scroller(root).scrollTop += s * 90;
    }
  }
  if (pad.ry) scroller(root).scrollTop += pad.ry * 900 * dt;
  if (!pad.hit[A]) return null;
  if (cur.tagName === 'INPUT' && cur.type === 'text') text?.(cur); else if (cur.type !== 'range') cur.click();
  return cur;
}
const scroller = (root) => [root, ...root.querySelectorAll('.panel')].find((e) => e.scrollHeight > e.clientHeight + 2 && getComputedStyle(e).overflowY !== 'visible') || root;
