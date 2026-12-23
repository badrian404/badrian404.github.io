// Boot + main loop.
import { G, T, MW, MH, emit } from './state.js';
import * as W from './world.js';
import { initRender, redrawAll, draw } from './render.js';
import { update, resetAgents, startDisaster } from './agents.js';
import { initInput, clampCam, edgePan, refreshPreview } from './input.js';
import { initPad, tickPad } from './padplay.js';
import { initUI, tickUI, setTool, inspect, toast, advisor, openTitle, loadSettings, doUndo } from './ui.js';

const SAVE_KEY = 'sprocketville-save-v1';
const cv = document.getElementById('view');

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  G.view.w = window.innerWidth; G.view.h = window.innerHeight; G.view.dpr = dpr;
  cv.width = Math.round(G.view.w * dpr); cv.height = Math.round(G.view.h * dpr);
  cv.style.width = G.view.w + 'px'; cv.style.height = G.view.h + 'px';
  clampCam();
}

function defaultZoom() { return Math.max(1.6, Math.min(4, Math.min(G.view.w, G.view.h) / (16 * 13))); }

function focusCity(w) {
  let sx = 0, sy = 0, n = 0;
  for (const L of w.lots.values()) { sx += (L.x + L.w / 2) * T; sy += (L.y + L.h / 2) * T; n++; }
  if (n) { G.cam.x = sx / n; G.cam.y = sy / n; }
  else {
    // find a dry clearing near the middle
    let best = null;
    for (let r = 0; r < 30 && !best; r++) for (let k = 0; k < 40; k++) {
      const x = Math.round(MW * 0.55 + (Math.random() - 0.5) * r * 2), y = Math.round(MH * 0.5 + (Math.random() - 0.5) * r * 2);
      if (W.inb(x, y) && !w.water[y * MW + x]) { best = [x, y]; break; }
    }
    best = best || [MW / 2, MH / 2];
    G.cam.x = best[0] * T; G.cam.y = best[1] * T;
  }
  G.cam.z = defaultZoom();
  clampCam();
}

function setWorld(w) {
  G.w = w;
  resetAgents();
  W.computePower(w); W.computeMaps(w);
  redrawAll(w);
}

const api = {
  hasSave() { try { return !!localStorage.getItem(SAVE_KEY); } catch (e) { return false; } },
  saveName() { try { return JSON.parse(localStorage.getItem(SAVE_KEY)).name || ''; } catch (e) { return ''; } },
  save() { if (!G.started) return; try { localStorage.setItem(SAVE_KEY, W.serialize(G.w)); } catch (e) {} },
  // a brand-new random map behind the title screen (the one 'New city' will use)
  shuffleMap() {
    G.previewSeed = (Math.random() * 1e9) | 0;
    const w = W.newWorld(G.previewSeed, 'Sprocketville');
    setWorld(w); focusCity(w); G.cam.z = Math.max(1, defaultZoom() * 0.55); clampCam();
  },
  newGame(name) {
    const seed = G.previewSeed != null ? G.previewSeed : (Math.random() * 1e9) | 0;
    G.previewSeed = null;
    const w = W.newWorld(seed, name);
    setWorld(w); focusCity(w);
    G.started = true; G.speed = 1; G.dayT = 0.3;
    setTool('road');
    advisor(`Hi Mayor! I'm Foreman Fox. Welcome to ${name}! Let's start with a road: drag your finger across the grass.`, 'happy');
    api.save();
  },
  continueGame() {
    try { const w = W.deserialize(localStorage.getItem(SAVE_KEY)); setWorld(w); focusCity(w); }
    catch (e) { console.error(e); api.newGame('Sprocketville'); return; }
    G.started = true; G.speed = 1;
    setTool('look');
    advisor(`Welcome back to ${G.w.name}, Mayor!`, 'happy');
  },
};

function boot() {
  loadSettings();
  resize();
  window.addEventListener('resize', resize);
  initRender(cv);
  initUI(api);
  initInput(cv, {
    onInspect: (tx, ty) => inspect(tx, ty),
    toast,
    setTool,
    undo: doUndo,
    onCanvasDown: () => {},
    onBuilt: () => {},
  });
  initPad(cv);
  // A living background map behind the title screen.
  let bg = null;
  if (api.hasSave()) { try { bg = W.deserialize(localStorage.getItem(SAVE_KEY)); } catch (e) { bg = null; } }
  if (!bg) { G.previewSeed = (Math.random() * 1e9) | 0; bg = W.newWorld(G.previewSeed, 'Sprocketville'); }
  setWorld(bg); focusCity(bg);
  G.cam.z = defaultZoom() * 0.8; clampCam();
  openTitle(api, api.hasSave());
  document.addEventListener('visibilitychange', () => { if (document.hidden) api.save(); });
  window.addEventListener('beforeunload', () => api.save());
  window.G = G; window.W = W; window.api = api; window.__dis = startDisaster; // handy for debugging / tests
  requestAnimationFrame(loop);
}

let last = performance.now(), simAcc = 0;
const SIM_RATE = [0, 1, 2, 4];
const VIS_RATE = [0, 1, 1.35, 1.7];
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  tickPad(dt);
  const sp = G.started ? G.speed : 1;
  if (G.started && sp > 0) {
    simAcc += dt * SIM_RATE[sp];
    let n = 0;
    while (simAcc >= 0.25 && n < 6) { W.simStep(G.w); simAcc -= 0.25; n++; }
    if (n >= 6) simAcc = 0;
  }
  const adt = dt * VIS_RATE[sp];
  G.aTime += adt;
  if (G.settings.daynight) G.dayT = (G.dayT + adt / 300) % 1;
  edgePan(dt);
  if (G.preview && G.w.version !== G.pvVer) { G.pvVer = G.w.version; refreshPreview(); }
  update(adt);
  draw(dt);
  tickUI(dt);
  requestAnimationFrame(loop);
}

boot();
