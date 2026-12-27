// Keyboard, up to four controllers and on-screen touch controls, all turned into the same button names.
import { $, clamp } from './util.js';
const keys = new Set(); let mouse = { down: false, x: 0, y: 0, used: 0 };
export const touch = { t1: blank(), t2: blank() };
export const BTN = ['a', 'b', 'x', 'y', 'l', 'r', 'menu', 'join', 'eat', 'wn', 'up', 'down', 'left', 'right', 'tabl', 'tabr'];
function blank() { return { mx: 0, my: 0, ax: 0, ay: 0 }; }
const K1 = { a: ['Space'], x: ['KeyJ'], b: ['ShiftLeft'], y: ['KeyK'], l: ['KeyF', 'KeyL'], r: ['KeyQ'], menu: ['Escape', 'Tab'], eat: ['KeyE'], wn: ['KeyR'] };
const K2 = { a: ['Enter', 'Numpad0'], x: ['Slash', 'Numpad1'], b: ['ShiftRight', 'Numpad3'], y: ['Comma', 'Numpad2'], l: ['Period', 'Numpad5'], r: ['Quote', 'Numpad4'], menu: ['Backspace'], eat: ['Semicolon', 'Numpad7'], wn: ['Backslash', 'Numpad8'] };
const M1 = ['KeyD', 'KeyA', 'KeyS', 'KeyW'], M2 = ['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'];
const on = l => l.some(k => keys.has(k));
export const last = { dev: matchMedia('(pointer:coarse)').matches ? 't1' : 'kb' };
function kb(map, mv, both) {
  const s = blank(), m = l => (keys.has(l[0]) - keys.has(l[1])), v = l => (keys.has(l[2]) - keys.has(l[3])); s.mx = clamp(m(mv) + (both ? m(M2) : 0), -1, 1); s.my = clamp(v(mv) + (both ? v(M2) : 0), -1, 1);
  for (const k in map) s[k] = on(map[k]) || (both && on(K2[k]) && k !== 'menu'); if (both) { s.a = s.a || keys.has('Enter'); if (mouse.down) { s.x = true; s.mouse = mouse; } }
  s.up = keys.has(mv[3]) || (both && keys.has(M2[3])); s.down = keys.has(mv[2]) || (both && keys.has(M2[2])); s.left = keys.has(mv[1]) || (both && keys.has(M2[1])); s.right = keys.has(mv[0]) || (both && keys.has(M2[0])); s.tabl = keys.has('KeyQ'); s.tabr = keys.has('KeyE'); return s;
}
const dz = v => Math.abs(v) < .22 ? 0 : (v - Math.sign(v) * .22) / .78;
function pad(p) {
  const b = i => !!(p.buttons[i] && (p.buttons[i].pressed || p.buttons[i].value > .4)), s = blank(); s.mx = dz(p.axes[0] || 0); s.my = dz(p.axes[1] || 0); s.ax = dz(p.axes[2] || 0); s.ay = dz(p.axes[3] || 0);
  s.a = b(0); s.b = b(1); s.x = b(2) || b(7); s.y = b(3); s.l = b(4); s.r = b(5); s.wn = b(6) || b(15) || b(14); s.wdir = b(14) ? -1 : 1; s.menu = b(9); s.join = b(8); s.eat = b(12); s.up = b(12) || s.my < -.5; s.down = b(13) || s.my > .5; s.left = b(14) || s.mx < -.5; s.right = b(15) || s.mx > .5; s.tabl = b(4) || b(6); s.tabr = b(5) || b(7); return s;
}
export const pads = () => [...(navigator.getGamepads ? navigator.getGamepads() : [])].filter(p => p && p.connected);
export function devices() { return ['kb', 'kb1', 'kb2', 't1', 't2', ...pads().map(p => 'pad' + p.index)]; }
export function read(dev) { if (dev === 'kb') return kb(K1, M1, true); if (dev === 'kb1') return kb(K1, M1, false); if (dev === 'kb2') return kb(K2, M2, false); if (dev === 't1' || dev === 't2') return { ...touch[dev] }; if (dev && dev.startsWith('pad')) { const p = navigator.getGamepads()[+dev.slice(3)]; if (p && p.connected) return pad(p); } return blank(); }
export const isPS = dev => { if (!dev || !dev.startsWith('pad')) return false; const p = navigator.getGamepads()[+dev.slice(3)]; return !!p && /054c|sony|dualsense|dualshock|playstation/i.test(p.id); };
// what to call a button for this device
export function glyph(b, dev) {
  if (!dev || dev.startsWith('t')) return { a: 'Hop', x: 'Hit', b: 'Dodge', y: 'Special', l: 'Share', r: 'Swap', menu: '☰', eat: 'Snack', wn: 'Gear' }[b]; if (dev === 'kb' || dev === 'kb1') return { a: 'Space', x: dev === 'kb' ? 'J' : 'J', b: 'Shift', y: 'K', l: 'F', r: 'Q', menu: 'Esc', eat: 'E', wn: 'R' }[b]; if (dev === 'kb2') return { a: 'Enter', x: '/', b: 'R-Shift', y: ',', l: '.', r: "'", menu: 'Bksp', eat: ';', wn: '\\' }[b];
  return (isPS(dev) ? { a: '✕', x: '□', b: '○', y: '△', l: 'L1', r: 'R1', menu: 'Options', eat: 'D-pad ▲', wn: 'L2' } : { a: 'A', x: 'X', b: 'B', y: 'Y', l: 'LB', r: 'RB', menu: 'Menu', eat: 'D-pad ▲', wn: 'LT' })[b];
}
export function rumble(dev, ms = 90, s = .5) { try { if (!dev || !dev.startsWith('pad')) return; const p = navigator.getGamepads()[+dev.slice(3)]; p && p.vibrationActuator && p.vibrationActuator.playEffect('dual-rumble', { duration: ms, strongMagnitude: s, weakMagnitude: s * .7 }).catch(() => { }); } catch (e) { } }
addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') return; if (['Space', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Slash', 'Quote', 'Backspace'].includes(e.code) || (e.code === 'Enter' && e.target.tagName !== 'BUTTON')) e.preventDefault(); if (e.code === 'Enter' && e.target.tagName === 'BUTTON') e.preventDefault(); keys.add(e.code); last.dev = 'kb'; });
addEventListener('keyup', e => keys.delete(e.code)); addEventListener('blur', () => { keys.clear(); mouse.down = false; });
export function bindCanvas(c) { c.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button === 0) { mouse.down = true; mouse.x = e.clientX; mouse.y = e.clientY; last.dev = 'kb'; } }); addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mouse.x = e.clientX; mouse.y = e.clientY; } }); addEventListener('pointerup', e => { if (e.pointerType === 'mouse') mouse.down = false; }); addEventListener('contextmenu', e => { if (e.target.tagName !== 'INPUT') e.preventDefault(); }); }
// a floating stick on one side, six buttons on the other
export function buildTouch(root, id, icons) {
  const s = touch[id]; root.innerHTML = `<div class="stickzone"><div class="stick"><i></i></div></div><div class="pads">${[['l', 'share', 'Share'], ['y', 'special', 'Special'], ['b', 'dodge', 'Dodge'], ['r', 'swap', 'Swap'], ['x', 'hit', 'Hit'], ['a', 'hop', 'Hop']].map(([k, c, t]) => `<button class="tb ${c}" data-k="${k}" aria-label="${t}">${icons[c] || ''}<span>${t}</span></button>`).join('')}</div>`;
  const z = root.querySelector('.stickzone'), st = root.querySelector('.stick'), nub = st.querySelector('i'); let pid = null, ox = 0, oy = 0;
  const mv = e => { if (e.pointerId !== pid) return; let dx = e.clientX - ox, dy = e.clientY - oy; const d = Math.hypot(dx, dy), m = 46; if (d > m) { dx *= m / d; dy *= m / d; } nub.style.transform = `translate(${dx}px,${dy}px)`; s.mx = Math.abs(dx) < 7 ? 0 : dx / m; s.my = Math.abs(dy) < 7 ? 0 : dy / m; s.up = s.my < -.5; s.down = s.my > .5; s.left = s.mx < -.5; s.right = s.mx > .5; };
  const up = e => { if (e.pointerId !== pid) return; pid = null; s.mx = s.my = 0; s.up = s.down = s.left = s.right = false; nub.style.transform = ''; st.classList.remove('on'); st.style.left = st.style.top = ''; };
  z.addEventListener('pointerdown', e => { if (pid !== null) return; last.dev = id; pid = e.pointerId; z.setPointerCapture(pid); const r = z.getBoundingClientRect(); ox = clamp(e.clientX, r.left + 50, r.right - 50); oy = clamp(e.clientY, r.top + 50, r.bottom - 50); st.style.left = ox - r.left + 'px'; st.style.top = oy - r.top + 'px'; st.classList.add('on'); mv(e); }); z.addEventListener('pointermove', mv); z.addEventListener('pointerup', up); z.addEventListener('pointercancel', up);
  for (const b of root.querySelectorAll('.tb')) { const k = b.dataset.k; let t0 = 0, tm; const set = v => { clearTimeout(tm); if (!v && performance.now() - t0 < 70) { tm = setTimeout(() => set(false), 70); return; } if (v) { t0 = performance.now(); last.dev = id; } s[k] = v; b.classList.toggle('on', v); }; /* a quick tap always lasts long enough to be noticed */ b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); set(true); }); b.addEventListener('pointerup', () => set(false)); b.addEventListener('pointercancel', () => set(false)); }
}
export function clearTouch() { for (const k in touch) for (const q in touch[k]) touch[k][q] = typeof touch[k][q] === 'number' ? 0 : false; }
