// Playing Sprocketville with a controller. The left stick moves a cursor that acts exactly like a mouse
// on the map (same events, same rules); the D-pad walks through the buttons around it.
import { G, T } from './state.js';
import * as P from './pad.js';
import { pad, label } from './pad.js';
import { PAD_ID, zoomAt, clampCam } from './input.js';
import { screenToWorld, worldToScreen } from './render.js';
import { closeModal, closeTray, setTool, stepTool, doUndo, toast, randomName } from './ui.js';
import { SFX, audioInit } from './audio.js';

const $ = (s) => document.querySelector(s);
const el = (id) => { const e = document.createElement('div'); e.id = id; e.setAttribute('aria-hidden', 'true'); $('#app').appendChild(e); return e; };
let cv, ring, tile, keys, cur = null, drawing = false, bar = false, shown = '';

export function initPad(canvas) {
  cv = canvas; tile = el('padTile'); ring = el('padRing'); keys = el('padKeys');
  const other = (e) => { if (!e.isTrusted || !pad.on || (e.type === 'pointermove' && !e.movementX && !e.movementY)) return; stop(); P.release(); paint(); };
  for (const t of ['pointerdown', 'pointermove', 'keydown']) window.addEventListener(t, other, true);
}
const send = (type) => cv.dispatchEvent(new PointerEvent(type, { pointerId: PAD_ID, pointerType: 'mouse', button: 0, clientX: cur.x, clientY: cur.y, bubbles: true }));
function stop() { if (drawing) { drawing = false; send('pointercancel'); } G.preview = null; }
function leaveBar() { bar = false; closeTray(); if (document.activeElement !== document.body) document.activeElement?.blur(); }

// The part of the map that no panel covers.
function area() {
  const t = $('#tools').getBoundingClientRect(), top = $('#top').getBoundingClientRect().bottom + 12, side = t.width < t.height;
  return { x0: side ? t.right + 8 : 8, x1: G.view.w - 8, y0: top, y1: Math.min(G.view.h - keys.offsetHeight, side ? G.view.h : t.top) - 8 };
}

export function tickPad(dt) {
  P.poll();
  if (pad.lost) { stop(); leaveBar(); toast('Controller disconnected'); }
  if (pad.changed) paint();
  if (!pad.on) return;
  if (Object.keys(pad.hit).length) audioInit();
  const modal = $('#modal');
  if (modal.classList.contains('show')) { inModal(modal, dt); bar = false; }
  else if (bar) inBar(dt);
  else onMap(dt);
  paint();
}

function inModal(modal, dt) {
  const title = modal.classList.contains('title');
  P.menu(modal, dt, { first: title ? '#tContinue,.big.go' : '#sClose', moved: SFX.tab, text: (i) => { i.value = randomName(i.value); SFX.tab(); } });
  if (!title && (pad.hit[P.B] || pad.hit[P.MENU])) { SFX.click(); closeModal(); }
  if (!modal.classList.contains('show') && document.activeElement !== document.body) document.activeElement?.blur();
}

function inBar(dt) {
  const tray = $('#tray'), insp = $('#inspect'), open = tray.classList.contains('show');
  if (pad.hit[P.B]) { SFX.click(); if (open) { closeTray(); P.focus($('#tools .tool.back') || $('#tools .tool.sel') || $('#tools .tool')); } else leaveBar(); return; }
  if (Math.hypot(pad.lx, pad.ly) > 0.5) { leaveBar(); return; }
  if (pad.hit[P.MENU]) { leaveBar(); $('#bMenu').click(); return; }
  const inInsp = !open && insp.classList.contains('show');
  const root = open ? tray : inInsp ? insp : $('#app');
  const used = P.menu(root, dt, { items: root === $('#app') ? '#tools button,#top button,#zoom button' : 'button', first: open ? '.sub.sel' : inInsp ? '.x' : '.tool.sel', moved: SFX.tab, sticks: false });
  if (!used) return;
  if (used.classList.contains('group')) { for (const b of document.querySelectorAll('#tools .tool')) b.classList.toggle('back', b === used); }
  else if (used.closest('#tools') || used.closest('#tray') || used.closest('#inspect')) leaveBar();
}

function onMap(dt) {
  const a = area(), v = Math.min(G.view.w, G.view.h) * 0.95 * dt, m = Math.hypot(pad.lx, pad.ly);
  if (!cur) cur = { x: (a.x0 + a.x1) / 2, y: (a.y0 + a.y1) / 2 };
  // slow near the middle of the stick, for picking single tiles; pushing past the edge moves the map
  const nx = cur.x + pad.lx * m * v, ny = cur.y + pad.ly * m * v;
  cur.x = Math.max(a.x0, Math.min(a.x1, nx)); cur.y = Math.max(a.y0, Math.min(a.y1, ny));
  G.cam.x += (nx - cur.x) / G.cam.z + pad.rx * 720 * dt / G.cam.z;
  G.cam.y += (ny - cur.y) / G.cam.z + pad.ry * 720 * dt / G.cam.z;
  clampCam();
  const zoom = (pad.rt > 0.1 ? pad.rt : 0) - (pad.lt > 0.1 ? pad.lt : 0);
  if (zoom) zoomAt(cur.x, cur.y, G.cam.z * Math.exp(zoom * 1.5 * dt));

  if (drawing) {
    send('pointermove');
    if (pad.hit[P.B]) { stop(); SFX.click(); } else if (pad.up[P.A]) { drawing = false; send('pointerup'); }
    return;
  }
  send('pointermove');
  if (pad.hit[P.A]) {
    send('pointerdown');
    if (G.tool === 'look') send('pointerup'); else drawing = true;
  } else if (pad.hit[P.B]) {
    SFX.click();
    if ($('#inspect').classList.contains('show')) $('#inspect').classList.remove('show');
    else if (G.tool !== 'look') setTool('look');
    else $('#advisor').click();
  } else if (pad.hit[P.X]) doUndo();
  else if (pad.hit[P.Y]) $('#zPow').click();
  else if (pad.hit[P.LB]) stepTool(-1);
  else if (pad.hit[P.RB]) stepTool(1);
  else if (pad.hit[P.VIEW]) $('#speed').children[(G.speed + 1) % 4].click();
  else if (pad.hit[P.MENU]) { G.preview = null; $('#bMenu').click(); }
  else if ([P.UP, P.DOWN, P.LEFT, P.RIGHT].some((b) => pad.hit[b])) {
    G.preview = null; bar = true;
    const insp = $('#inspect'), to = insp.classList.contains('show') ? insp.querySelector('.x') : $('#tools .tool.sel') || $('#tools .tool');
    P.focus(to); SFX.tab(); P.direction(0, false); // this press only brings the highlight up
  }
}

// ---------------------------------------------------------------- what the player sees
function paint() {
  const modal = $('#modal').classList.contains('show'), map = pad.on && !modal && !bar && cur;
  document.body.classList.toggle('pad', pad.on);
  ring.style.display = tile.style.display = map ? 'block' : 'none';
  if (map) {
    const [wx, wy] = screenToWorld(cur.x, cur.y), [sx, sy] = worldToScreen(Math.floor(wx / T) * T, Math.floor(wy / T) * T), s = T * G.cam.z;
    ring.style.transform = `translate(${cur.x}px,${cur.y}px)`;
    tile.style.transform = `translate(${sx}px,${sy}px)`; tile.style.width = tile.style.height = s + 'px';
    if (G.tool === 'look') tile.style.display = 'none';
  }
  const k = (b, t) => `<span><kbd>${b}</kbd>${t}</span>`, L = label;
  const html = !pad.on ? '' : modal ? k('D-pad', 'Move') + k(L(P.A), 'Choose') + ($('#modal').classList.contains('title') ? '' : k(L(P.B), 'Back'))
    : bar ? k('D-pad', 'Move') + k(L(P.A), 'Choose') + k(L(P.B), 'Back')
    : drawing ? k(`Let go of ${L(P.A)}`, 'Build') + k(L(P.B), 'Cancel')
    : k(L(P.A), G.tool === 'look' ? 'Tap' : 'Hold and move to build') + (G.tool === 'look' ? '' : k(L(P.B), 'Look')) + k(`${L(P.LB)} ${L(P.RB)}`, 'Tool') + k('D-pad', 'All tools') + k(`${L(P.LT)} ${L(P.RT)}`, 'Zoom') + k('Right stick', 'Move map') + k(L(P.X), 'Undo') + k(L(P.Y), 'Power map') + k(L(P.VIEW), 'Speed') + k(L(P.MENU), 'Menu');
  if (html !== shown) { shown = html; keys.innerHTML = html; }
}
