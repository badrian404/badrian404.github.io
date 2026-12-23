// Touch / mouse / keyboard input. One finger uses the tool, two fingers pan + pinch-zoom.
import { G, T, MW, MH, BLD } from './state.js';
import * as W from './world.js';
import { screenToWorld } from './render.js';
import { poke } from './agents.js';
import { audioInit, SFX } from './audio.js';
import { clamp, fmtMoney } from './util.js';

export const PAD_ID = 990; // the game controller's cursor, see padplay.js
export const ZMIN = 0.75, ZMAX = 7;
let hooks = {};
const ptrs = new Map();
let mode = null, st = null, space = false;
let pinch = null;

export function clampCam() {
  G.cam.z = clamp(G.cam.z, ZMIN, ZMAX);
  G.cam.x = clamp(G.cam.x, 0, MW * T);
  G.cam.y = clamp(G.cam.y, 0, MH * T);
}
export function zoomAt(sx, sy, nz) {
  const [wx, wy] = screenToWorld(sx, sy);
  G.cam.z = clamp(nz, ZMIN, ZMAX);
  G.cam.x = wx - (sx - G.view.w / 2) / G.cam.z;
  G.cam.y = wy - (sy - G.view.h / 2) / G.cam.z;
  clampCam();
}

function tileAt(sx, sy) { const [wx, wy] = screenToWorld(sx, sy); return [Math.floor(wx / T), Math.floor(wy / T), wx, wy]; }

export function refreshPreview() {
  if (mode !== 'stroke' || !st) return;
  const pl = W.plan(G.w, G.tool, st.x0, st.y0, st.x1, st.y1);
  const isB = !!BLD[G.tool];
  pl.lx = (st.x1 + 0.5) * T; pl.ly = st.y1 * T;
  if (pl.any || isB) {
    const nt = G.tool === 'bulldoze' ? pl.tiles.filter((t) => t.ok && t.tree).length : 0, other = G.tool === 'bulldoze' ? pl.tiles.filter((t) => t.ok && t.op && !t.tree).length : 0;
    pl.label = isB ? (pl.ok ? `${BLD[G.tool].name} ${fmtMoney(pl.cost)}` : "Can't build here")
      : G.tool === 'bulldoze' ? (nt && !other ? `Clear ${nt} tree${nt > 1 ? 's' : ''} ` : 'Bulldoze ') + fmtMoney(pl.cost) : fmtMoney(pl.cost);
    pl.labelBad = (isB && !pl.ok) || pl.cost > G.w.money;
    if (pl.cost > G.w.money && (!isB || pl.ok)) pl.label += ' - not enough money!';
  }
  G.preview = pl;
}

function hoverPreview(sx, sy) {
  if (!BLD[G.tool] || mode) { if (!mode) G.preview = null; return; }
  const [tx, ty] = tileAt(sx, sy);
  const pl = W.plan(G.w, G.tool, tx, ty, tx, ty);
  pl.lx = (tx + 0.5) * T; pl.ly = ty * T;
  pl.label = pl.ok ? `${BLD[G.tool].name} ${fmtMoney(pl.cost)}` : "Can't build here";
  pl.labelBad = !pl.ok || pl.cost > G.w.money;
  G.preview = pl;
}

export function edgePan(dt) {
  if (mode !== 'stroke' || !st || st.px === undefined || ptrs.has(PAD_ID)) return; // a controller moves the map itself
  const m = 50, sp = 260 * dt / G.cam.z;
  let dx = 0, dy = 0;
  if (st.px < m + 120) dx = -1; else if (st.px > G.view.w - m) dx = 1;
  if (st.py < m + 60) dy = -1; else if (st.py > G.view.h - m) dy = 1;
  if (!dx && !dy) return;
  if (performance.now() - st.t0 < 400) return;
  G.cam.x += dx * sp; G.cam.y += dy * sp; clampCam();
  const [tx, ty] = tileAt(st.px, st.py);
  if (tx !== st.x1 || ty !== st.y1) { st.x1 = tx; st.y1 = ty; refreshPreview(); }
}

export function initInput(cv, h) {
  hooks = h;
  cv.addEventListener('contextmenu', (e) => e.preventDefault());
  cv.addEventListener('pointerdown', (e) => {
    audioInit();
    hooks.onCanvasDown && hooks.onCanvasDown();
    try { cv.setPointerCapture(e.pointerId); } catch (_) {}
    ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (ptrs.size === 2) {
      mode = 'pinch'; G.preview = null; st = null;
      const [a, b] = [...ptrs.values()];
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      const [wx, wy] = screenToWorld(mx, my);
      pinch = { d0: Math.hypot(a.x - b.x, a.y - b.y) || 1, z0: G.cam.z, wx, wy };
      return;
    }
    if (ptrs.size > 2) return;
    const panBtn = e.button === 1 || e.button === 2 || space;
    if (G.tool === 'look' || panBtn) {
      mode = 'pan'; st = { sx: e.clientX, sy: e.clientY, cx: G.cam.x, cy: G.cam.y, moved: false, look: G.tool === 'look' && !panBtn };
    } else {
      const [tx, ty] = tileAt(e.clientX, e.clientY);
      mode = 'stroke'; st = { x0: tx, y0: ty, x1: tx, y1: ty, px: e.clientX, py: e.clientY, t0: performance.now() };
      refreshPreview();
    }
  });
  cv.addEventListener('pointermove', (e) => {
    const p = ptrs.get(e.pointerId);
    if (!p) { if (e.pointerType === 'mouse') hoverPreview(e.clientX, e.clientY); return; }
    p.x = e.clientX; p.y = e.clientY;
    if (mode === 'pinch' && ptrs.size >= 2) {
      const [a, b] = [...ptrs.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y) || 1;
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      G.cam.z = clamp(pinch.z0 * d / pinch.d0, ZMIN, ZMAX);
      G.cam.x = pinch.wx - (mx - G.view.w / 2) / G.cam.z;
      G.cam.y = pinch.wy - (my - G.view.h / 2) / G.cam.z;
      clampCam();
    } else if (mode === 'pan') {
      const dx = e.clientX - st.sx, dy = e.clientY - st.sy;
      if (Math.hypot(dx, dy) > 8) st.moved = true;
      if (st.moved) { G.cam.x = st.cx - dx / G.cam.z; G.cam.y = st.cy - dy / G.cam.z; clampCam(); }
    } else if (mode === 'stroke') {
      st.px = e.clientX; st.py = e.clientY;
      const [tx, ty] = tileAt(e.clientX, e.clientY);
      if (tx !== st.x1 || ty !== st.y1) { st.x1 = tx; st.y1 = ty; refreshPreview(); }
    }
  });
  const end = (e, cancel) => {
    if (!ptrs.has(e.pointerId)) return;
    ptrs.delete(e.pointerId);
    if (mode === 'pinch') { if (ptrs.size === 0) { mode = null; pinch = null; } return; }
    if (mode === 'pan' && !cancel && !st.moved && st.look) {
      const [tx, ty, wx, wy] = tileAt(e.clientX, e.clientY);
      if (!poke(wx, wy)) hooks.onInspect && hooks.onInspect(tx, ty);
    } else if (mode === 'stroke' && !cancel) {
      const pl = W.plan(G.w, G.tool, st.x0, st.y0, st.x1, st.y1);
      if (!W.inb(st.x0, st.y0) && !W.inb(st.x1, st.y1)) { SFX.error(); hooks.toast && hooks.toast("That's outside the city limits - build inside the striped border!"); }
      const r = W.applyPlan(G.w, pl);
      if (!r.ok && r.why === 'money') { SFX.error(); hooks.toast && hooks.toast("Not enough money! Wait for tax day or build something cheaper."); }
      else if (!r.ok && BLD[G.tool]) { SFX.error(); hooks.toast && hooks.toast("Can't build there - it needs clear, dry land."); }
      else if (r.ok) hooks.onBuilt && hooks.onBuilt(G.tool, r);
    }
    if (ptrs.size === 0) { mode = null; st = null; G.preview = null; }
  };
  cv.addEventListener('pointerup', (e) => end(e, false));
  cv.addEventListener('pointercancel', (e) => end(e, true));
  cv.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && !ptrs.size) G.preview = null; });
  cv.addEventListener('wheel', (e) => {
    e.preventDefault();
    const f = Math.exp(-e.deltaY * (e.deltaMode === 1 ? 0.05 : 0.0018));
    zoomAt(e.clientX, e.clientY, G.cam.z * f);
  }, { passive: false });
  window.addEventListener('keydown', (e) => {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    if ((e.ctrlKey || e.metaKey) && (e.key === 'z' || e.key === 'Z')) { e.preventDefault(); hooks.undo && hooks.undo(); return; }
    const s = 60 / G.cam.z;
    switch (e.key) {
      case 'ArrowLeft': case 'a': G.cam.x -= s; break;
      case 'ArrowRight': case 'd': G.cam.x += s; break;
      case 'ArrowUp': case 'w': G.cam.y -= s; break;
      case 'ArrowDown': case 's': G.cam.y += s; break;
      case '+': case '=': zoomAt(G.view.w / 2, G.view.h / 2, G.cam.z * 1.25); break;
      case '-': case '_': zoomAt(G.view.w / 2, G.view.h / 2, G.cam.z / 1.25); break;
      case 'Escape': hooks.setTool && hooks.setTool('look'); break;
      case ' ': space = true; e.preventDefault(); break;
      default: return;
    }
    clampCam();
  });
  window.addEventListener('keyup', (e) => { if (e.key === ' ') space = false; });
}
