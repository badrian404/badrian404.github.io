// Canvas renderer: cached ground layer + depth-sorted sprites + lighting.
import { T, MW, MH, M, TT, Z, BLD, G } from './state.js';
import * as W from './world.js';
import { DX, DY, clamp, hash3, makeCanvas, shade } from './util.js';
import { P, OL, drawTree, lotSprite, carSprites, trainSprite, planeSprite, monsterFrames, boatSprite } from './sprites.js';
import { signals, crossings, lightState } from './agents.js';

let cv, ctx, ground, gctx, glow, glowBig, mframes, clouds = [];
const GW = (MW + 2 * M) * T, GH = (MH + 2 * M) * T;

export function initRender(canvas) {
  cv = canvas; ctx = cv.getContext('2d');
  [ground, gctx] = makeCanvas(GW, GH);
  glow = radial(24, 'rgba(255,220,140,0.9)');
  glowBig = radial(64, 'rgba(255,200,120,0.7)');
  mframes = monsterFrames();
  for (let k = 0; k < 7; k++) clouds.push({ x: Math.random() * MW * T, y: Math.random() * MH * T, s: 0.7 + Math.random() * 0.9, spr: cloudSprite(k) });
}
function radial(r, col) {
  const [c, x] = makeCanvas(r * 2, r * 2);
  const g = x.createRadialGradient(r, r, 0, r, r, r);
  g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.fillRect(0, 0, r * 2, r * 2);
  return c;
}
function cloudSprite(seed) {
  const [c, x] = makeCanvas(64, 32);
  const blobs = [[16, 20, 10], [28, 14, 12], [42, 18, 10], [52, 22, 7], [30, 22, 11]];
  for (const [bx, by, r] of blobs) { x.fillStyle = '#ffffff'; x.beginPath(); x.arc(bx + (seed % 3), by, r, 0, 7); x.fill(); }
  x.fillStyle = 'rgba(200,215,240,0.6)'; x.fillRect(6, 26, 52, 4);
  return c;
}

// ---------------------------------------------------------------- ground cache
const GRASS = ['#6db33f', '#6bb13e', '#6fb541', '#6caf3d'];
function tileInfo(w, x, y) {
  const cx = clamp(x, 0, MW - 1), cy = clamp(y, 0, MH - 1);
  const i = cy * MW + cx;
  const inside = x === cx && y === cy;
  return { i, inside, water: w.water[i] === 1 };
}
function isWet(w, x, y) { return tileInfo(w, x, y).water; }

function drawBase(g, w, x, y) {
  const px = (x + M) * T, py = (y + M) * T;
  const ti = tileInfo(w, x, y);
  if (ti.water) {
    let deep = true;
    for (let yy = -2; yy <= 2; yy++) for (let xx = -2; xx <= 2; xx++) if (!isWet(w, x + xx, y + yy)) deep = false;
    const base = deep ? '#3583cc' : '#3d8fd6';
    P(g, px, py, T, T, base);
    for (let k = 0; k < 3; k++) { const h = hash3(x, y, k + 9); P(g, px + ((h * 13) | 0), py + ((h * 97) % 14 | 0), 3, 1, deep ? '#3b8bd2' : '#4a9be0'); }
    for (let d = 0; d < 4; d++) {
      if (isWet(w, x + DX[d], y + DY[d])) continue;
      const fo = '#dff4ff', lt = '#6fb8ee';
      if (d === 0) { P(g, px, py, T, 3, lt); P(g, px, py, T, 1, fo); }
      if (d === 2) { P(g, px, py + 13, T, 3, lt); P(g, px, py + 15, T, 1, fo); }
      if (d === 3) { P(g, px, py, 3, T, lt); P(g, px, py, 1, T, fo); }
      if (d === 1) { P(g, px + 13, py, 3, T, lt); P(g, px + 15, py, 1, T, fo); }
    }
    return;
  }
  const v = hash3(x, y, 3);
  P(g, px, py, T, T, GRASS[(v * 4) | 0]);
  for (let k = 0; k < 6; k++) { const h = hash3(x, y, k + 20); P(g, px + ((h * 16) | 0), py + ((h * 256) % 16 | 0), 1, 1, h < 0.5 ? '#5fa236' : '#80c652'); }
  const h2 = hash3(x, y, 40);
  if (h2 < 0.3) { const ax = px + ((h2 * 40) % 13 | 0) + 1, ay = py + ((h2 * 90) % 12 | 0) + 2; P(g, ax, ay, 1, 2, '#5a9a33'); P(g, ax + 2, ay, 1, 2, '#5a9a33'); P(g, ax + 1, ay - 1, 1, 3, '#4f8a2c'); }
  // sand on shores
  for (let d = 0; d < 4; d++) {
    if (!isWet(w, x + DX[d], y + DY[d])) continue;
    const s = '#ecd9a0', ws = '#d9c48a';
    if (d === 0) { P(g, px, py, T, 3, s); P(g, px, py, T, 1, ws); }
    if (d === 2) { P(g, px, py + 13, T, 3, s); P(g, px, py + 15, T, 1, ws); }
    if (d === 3) { P(g, px, py, 3, T, s); P(g, px, py, 1, T, ws); }
    if (d === 1) { P(g, px + 13, py, 3, T, s); P(g, px + 15, py, 1, T, ws); }
  }
  if (ti.inside && w.flower[ti.i] && w.type[ti.i] === TT.LAND) {
    const cols = ['#ff6b8a', '#ffd23f', '#ffffff', '#b78cff', '#ff9f43'];
    const c = cols[w.flower[ti.i] % cols.length];
    for (let k = 0; k < 4; k++) { const h = hash3(x, y, k + 60); const fx = px + 2 + ((h * 12) | 0), fy = py + 2 + ((h * 144) % 12 | 0); P(g, fx, fy, 1, 1, c); P(g, fx, fy + 1, 1, 1, '#4f8a2c'); }
  }
}

function drawRoad(g, px, py, conn, wet) {
  const SW = wet ? '#c4a67a' : '#cfc6b6', CB = wet ? '#7a5134' : '#9a948a';
  P(g, px, py, T, T, '#5b5f6b');
  for (let k = 0; k < 5; k++) { const h = hash3(px, py, k); P(g, px + ((h * 16) | 0), py + ((h * 256) % 16 | 0), 1, 1, '#555966'); }
  if (!conn[0]) { P(g, px, py, T, 2, SW); P(g, px, py + 2, T, 1, CB); }
  if (!conn[2]) { P(g, px, py + 14, T, 2, SW); P(g, px, py + 13, T, 1, CB); }
  if (!conn[3]) { P(g, px, py, 2, T, SW); P(g, px + 2, py, 1, T, CB); }
  if (!conn[1]) { P(g, px + 14, py, 2, T, SW); P(g, px + 13, py, 1, T, CB); }
  if (conn[0] && conn[3]) P(g, px, py, 2, 2, SW);
  if (conn[0] && conn[1]) P(g, px + 14, py, 2, 2, SW);
  if (conn[2] && conn[3]) P(g, px, py + 14, 2, 2, SW);
  if (conn[2] && conn[1]) P(g, px + 14, py + 14, 2, 2, SW);
  const n = conn[0] + conn[1] + conn[2] + conn[3];
  const Y = '#f3cf4a', WH = '#efece4';
  if (n === 2 && conn[0] && conn[2]) { P(g, px + 7, py + 2, 2, 4, Y); P(g, px + 7, py + 10, 2, 4, Y); }
  else if (n === 2 && conn[1] && conn[3]) { P(g, px + 2, py + 7, 4, 2, Y); P(g, px + 10, py + 7, 4, 2, Y); }
  else if (n === 1) { const d = conn.indexOf(1); if (d === 0 || d === 2) P(g, px + 7, py + (d === 0 ? 1 : 10), 2, 5, Y); else P(g, px + (d === 3 ? 1 : 10), py + 7, 5, 2, Y); }
  else if (n >= 3) {
    if (conn[0]) for (let k = 0; k < 4; k++) P(g, px + 3 + k * 3, py, 2, 2, WH);
    if (conn[2]) for (let k = 0; k < 4; k++) P(g, px + 3 + k * 3, py + 14, 2, 2, WH);
    if (conn[3]) for (let k = 0; k < 4; k++) P(g, px, py + 3 + k * 3, 2, 2, WH);
    if (conn[1]) for (let k = 0; k < 4; k++) P(g, px + 14, py + 3 + k * 3, 2, 2, WH);
  }
  if (wet) { P(g, px, py + 15, T, 1, 'rgba(10,30,80,0.35)'); }
}
function drawRails(g, px, py, conn, onRoad) {
  const GR = '#a39d92', TIE = onRoad ? '#3d4048' : '#7a5134', RL = '#e2e6ec', RS = '#5d636b';
  const n = conn[0] + conn[1] + conn[2] + conn[3];
  if (!onRoad) {
    P(g, px + 3, py + 3, 10, 10, GR);
    if (conn[0]) P(g, px + 3, py, 10, 8, GR);
    if (conn[2]) P(g, px + 3, py + 8, 10, 8, GR);
    if (conn[3]) P(g, px, py + 3, 8, 10, GR);
    if (conn[1]) P(g, px + 8, py + 3, 8, 10, GR);
    for (let k = 0; k < 8; k++) { const h = hash3(px, py, k + 5); P(g, px + 3 + ((h * 10) | 0), py + 3 + ((h * 100) % 10 | 0), 1, 1, h < 0.5 ? '#8f8a80' : '#b7b1a6'); }
  }
  const V = (x, y0, y1) => { P(g, px + x, py + y0, 1, y1 - y0, RL); P(g, px + x + 1, py + y0, 1, y1 - y0, RS); };
  const H = (y, x0, x1) => { P(g, px + x0, py + y, x1 - x0, 1, RL); P(g, px + x0, py + y + 1, x1 - x0, 1, RS); };
  const corner = n === 2 && !(conn[0] && conn[2]) && !(conn[1] && conn[3]);
  // ties
  if (conn[0]) for (const y of [1, 5]) P(g, px + 3, py + y, 10, 2, TIE);
  if (conn[2]) for (const y of [9, 13]) P(g, px + 3, py + y, 10, 2, TIE);
  if (conn[3]) for (const x of [1, 5]) P(g, px + x, py + 3, 2, 10, TIE);
  if (conn[1]) for (const x of [9, 13]) P(g, px + x, py + 3, 2, 10, TIE);
  if (corner) {
    if (conn[0] && conn[1]) { V(4, 0, 11); H(10, 4, 16); V(10, 0, 6); H(4, 10, 16); }
    else if (conn[0] && conn[3]) { V(11, 0, 11); H(10, 0, 12); V(5, 0, 6); H(4, 0, 6); }
    else if (conn[2] && conn[1]) { V(4, 5, 16); H(4, 4, 16); V(10, 10, 16); H(10, 10, 16); }
    else { V(11, 5, 16); H(4, 0, 12); V(5, 10, 16); H(10, 0, 6); }
    return;
  }
  if (n === 0) { V(4, 3, 13); V(10, 3, 13); return; }
  const vert = conn[0] || conn[2], hor = conn[1] || conn[3];
  if (vert) { const y0 = conn[0] ? 0 : n === 1 ? 4 : 8, y1 = conn[2] ? 16 : n === 1 ? 12 : 8; V(4, Math.min(y0, hor ? 4 : y0), Math.max(y1, hor ? 12 : y1)); V(10, Math.min(y0, hor ? 4 : y0), Math.max(y1, hor ? 12 : y1)); }
  if (hor) { const x0 = conn[3] ? 0 : n === 1 ? 4 : 8, x1 = conn[1] ? 16 : n === 1 ? 12 : 8; H(4, Math.min(x0, vert ? 4 : x0), Math.max(x1, vert ? 12 : x1)); H(10, Math.min(x0, vert ? 4 : x0), Math.max(x1, vert ? 12 : x1)); }
  if (n === 1) { const d = conn.indexOf(1); const bx = d === 0 ? 3 : d === 2 ? 3 : d === 3 ? 12 : 1, by = d === 0 ? 12 : d === 2 ? 1 : 3; if (d === 0 || d === 2) P(g, px + bx, py + by, 10, 3, '#d8352a'); else P(g, px + bx, py + by, 3, 10, '#d8352a'); }
}
function drawWire(g, w, x, y, px, py, i, pole) {
  const conn = [];
  for (let d = 0; d < 4; d++) {
    const nx = x + DX[d], ny = y + DY[d];
    let c = false;
    if (W.inb(nx, ny)) { const j = ny * MW + nx; c = (W.wireConn(w, i, d) && W.wireConn(w, j, (d + 2) & 3)) || (W.wireConn(w, i, d) && (w.type[j] === TT.LOT || w.type[j] === TT.ZONE)); }
    conn.push(c);
  }
  const WR = '#2b2233';
  if (pole) { g.fillStyle = 'rgba(0,0,0,0.2)'; g.fillRect(px + 8, py + 12, 5, 2); P(g, px + 7, py + 3, 2, 11, '#8a5a3a'); P(g, px + 7, py + 3, 1, 11, '#a8744a'); P(g, px + 4, py + 4, 8, 1, '#6b4429'); P(g, px + 4, py + 3, 1, 1, '#cfe8ff'); P(g, px + 11, py + 3, 1, 1, '#cfe8ff'); }
  const ay = pole ? 4 : 6;
  if (conn[1]) { P(g, px + 8, py + ay - 1, 8, 1, WR); P(g, px + 8, py + ay + 1, 8, 1, WR); }
  if (conn[3]) { P(g, px, py + ay - 1, 8, 1, WR); P(g, px, py + ay + 1, 8, 1, WR); }
  if (conn[2]) { P(g, px + 4, py + ay, 1, 16 - ay, WR); P(g, px + 11, py + ay, 1, 16 - ay, WR); }
  if (conn[0]) { P(g, px + 4, py, 1, ay, WR); P(g, px + 11, py, 1, ay, WR); }
}
const ZC = [null, '#8be07a', '#7ab8f0', '#f5c94a'];
const ZD = [null, '#2f8a3a', '#2a5fa8', '#b8860b'];
function drawZone(g, w, x, y, px, py, i) {
  const z = w.zone[i];
  g.globalAlpha = 0.42; P(g, px, py, T, T, ZC[z]); g.globalAlpha = 1;
  const same = (d) => { const nx = x + DX[d], ny = y + DY[d]; if (!W.inb(nx, ny)) return false; const j = ny * MW + nx; return w.zone[j] === z && (w.type[j] === TT.ZONE || w.type[j] === TT.RUBBLE); };
  const c = ZD[z];
  for (let k = 0; k < 16; k += 4) {
    if (!same(0)) P(g, px + k, py, 2, 1, c);
    if (!same(2)) P(g, px + k, py + 15, 2, 1, c);
    if (!same(3)) P(g, px, py + k, 1, 2, c);
    if (!same(1)) P(g, px + 15, py + k, 1, 2, c);
  }
  g.globalAlpha = 0.55;
  const gx = px + 5, gy = py + 5;
  if (z === Z.R) { P(g, gx + 1, gy + 2, 5, 4, c); P(g, gx, gy + 2, 7, 1, c); P(g, gx + 1, gy + 1, 5, 1, c); P(g, gx + 2, gy, 3, 1, c); P(g, gx + 3, gy + 4, 1, 2, ZC[z]); }
  else if (z === Z.C) { P(g, gx, gy + 2, 7, 4, c); P(g, gx, gy, 7, 2, '#fff'); for (let k = 0; k < 7; k += 2) P(g, gx + k, gy, 1, 2, c); }
  else { P(g, gx, gy + 3, 7, 3, c); P(g, gx, gy + 1, 2, 2, c); P(g, gx + 5, gy, 2, 3, c); P(g, gx + 3, gy + 2, 1, 1, c); }
  g.globalAlpha = 1;
}
function drawRubble(g, px, py, x, y) {
  P(g, px + 1, py + 2, 14, 13, '#9b8a70');
  const cols = ['#b5543c', '#8d8f96', '#c9c1b2', '#6d7378', '#a8513f'];
  for (let k = 0; k < 9; k++) { const h = hash3(x, y, k + 80); const cx = px + 2 + ((h * 10) | 0), cy = py + 3 + ((h * 100) % 9 | 0); P(g, cx - 1, cy - 1, 5, 4, OL); P(g, cx, cy, 3, 2, cols[k % cols.length]); }
  P(g, px + 5, py + 1, 1, 5, '#6b4429');
}

function drawStruct(g, w, x, y) {
  if (!W.inb(x, y)) return; // outside the city limits: plain scenery, nothing to bulldoze
  const i = y * MW + x, t = w.type[i];
  const px = (x + M) * T, py = (y + M) * T;
  const wet = w.water[i] === 1;
  switch (t) {
    case TT.TREE: drawTree(g, px + 8, py + 15, w.vari[i]); break;
    case TT.ROAD: case TT.ROADRAIL: case TT.ROADWIRE: {
      const conn = [0, 1, 2, 3].map((d) => (W.roadLink(w, x, y, d) ? 1 : 0));
      if (t !== TT.ROAD) { const ax = w.axis[i]; if (ax === 0) { conn[0] = conn[0] || 1; conn[2] = conn[2] || 1; } else { conn[1] = conn[1] || 1; conn[3] = conn[3] || 1; } }
      drawRoad(g, px, py, conn, wet);
      if (t === TT.ROADRAIL) { const rc = [0, 1, 2, 3].map((d) => ((d & 1) !== w.axis[i] ? 1 : 0)); drawRails(g, px, py, rc, true); }
      if (t === TT.ROADWIRE) drawWire(g, w, x, y, px, py, i, false);
      break;
    }
    case TT.RAIL: {
      const conn = [0, 1, 2, 3].map((d) => (W.railLink(w, x, y, d) ? 1 : 0));
      if (wet) { P(g, px + 2, py + 2, 12, 12, '#8a6a4a'); P(g, px + 2, py + 14, 12, 1, 'rgba(10,30,80,0.35)'); }
      drawRails(g, px, py, conn, false);
      break;
    }
    case TT.WIRE: drawWire(g, w, x, y, px, py, i, true); break;
    case TT.ZONE: drawZone(g, w, x, y, px, py, i); break;
    case TT.RUBBLE: drawRubble(g, px, py, x, y); if (w.zone[i]) { g.globalAlpha = 0.25; P(g, px, py, T, T, ZC[w.zone[i]]); g.globalAlpha = 1; } break;
  }
}

export function redrawRegion(w, x0, y0, x1, y1) {
  x0 = Math.max(-M, x0); y0 = Math.max(-M, y0); x1 = Math.min(MW + M - 1, x1); y1 = Math.min(MH + M - 1, y1);
  const g = gctx;
  g.save();
  g.beginPath(); g.rect((x0 + M) * T, (y0 + M) * T, (x1 - x0 + 1) * T, (y1 - y0 + 1) * T); g.clip();
  for (let y = y0 - 1; y <= y1 + 2; y++) for (let x = x0 - 1; x <= x1 + 1; x++) drawBase(g, w, x, y);
  for (let y = y0 - 1; y <= y1 + 2; y++) for (let x = x0 - 1; x <= x1 + 1; x++) drawStruct(g, w, x, y);
  g.restore();
}
export function redrawAll(w) { redrawRegion(w, -M, -M, MW + M - 1, MH + M - 1); }

// ---------------------------------------------------------------- frame
export function screenToWorld(sx, sy) {
  const z = G.cam.z;
  return [(sx - G.view.w / 2) / z + G.cam.x, (sy - G.view.h / 2) / z + G.cam.y];
}
export function worldToScreen(wx, wy) {
  const z = G.cam.z;
  return [(wx - G.cam.x) * z + G.view.w / 2, (wy - G.cam.y) * z + G.view.h / 2];
}

function nightInfo() {
  const d = G.dayT;
  const elev = Math.sin((d - 0.25) * Math.PI * 2);
  const night = clamp((0.12 - elev) / 0.42, 0, 1);
  const dusk = clamp(1 - Math.abs(elev - 0.05) / 0.3, 0, 1) * (1 - night * 0.6);
  return { night, dusk };
}

export function draw(dt) {
  const w = G.w;
  if (w.dirty) { const d = w.dirty; w.dirty = null; redrawRegion(w, d.x0, d.y0, d.x1, d.y1); }
  const vw = G.view.w, vh = G.view.h, dpr = G.view.dpr, z = G.cam.z;
  const sh = G.shake;
  const sx = sh ? (Math.random() - 0.5) * sh * 2 : 0, sy = sh ? (Math.random() - 0.5) * sh * 2 : 0;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#2f6b3a'; ctx.fillRect(0, 0, cv.width, cv.height);
  const ox = vw / 2 - G.cam.x * z + sx, oy = vh / 2 - G.cam.y * z + sy;
  ctx.setTransform(z * dpr, 0, 0, z * dpr, ox * dpr, oy * dpr);
  ctx.imageSmoothingEnabled = false;
  const x0 = -ox / z, y0 = -oy / z, x1 = (vw - ox) / z, y1 = (vh - oy) / z;
  G.vis = { x0, y0, x1, y1 };
  const gx0 = Math.max(-M * T, Math.floor(x0)), gy0 = Math.max(-M * T, Math.floor(y0));
  const gx1 = Math.min((MW + M) * T, Math.ceil(x1)), gy1 = Math.min((MH + M) * T, Math.ceil(y1));
  if (gx1 > gx0 && gy1 > gy0) ctx.drawImage(ground, gx0 + M * T, gy0 + M * T, gx1 - gx0, gy1 - gy0, gx0, gy0, gx1 - gx0, gy1 - gy0);
  // shade everything outside the city limits and draw a hazard-striped border
  {
    const mw = MW * T, mh = MH * T;
    ctx.fillStyle = 'rgba(18,28,24,0.5)';
    if (x0 < 0) ctx.fillRect(x0, y0, -x0, y1 - y0);
    if (x1 > mw) ctx.fillRect(mw, y0, x1 - mw, y1 - y0);
    if (y0 < 0) ctx.fillRect(Math.max(0, x0), y0, Math.min(mw, x1) - Math.max(0, x0), -y0);
    if (y1 > mh) ctx.fillRect(Math.max(0, x0), mh, Math.min(mw, x1) - Math.max(0, x0), y1 - mh);
    for (let k = 0; k < mw; k += 4) { ctx.fillStyle = (k >> 2) & 1 ? '#f2c230' : '#2b2b30'; ctx.fillRect(k, -1, 4, 1); ctx.fillRect(k, mh, 4, 1); }
    for (let k = 0; k < mh; k += 4) { ctx.fillStyle = (k >> 2) & 1 ? '#f2c230' : '#2b2b30'; ctx.fillRect(-1, k, 1, 4); ctx.fillRect(mw, k, 1, 4); }
  }
  const t = G.aTime;
  const tx0 = Math.max(-M, Math.floor(x0 / T)), ty0 = Math.max(-M, Math.floor(y0 / T)), tx1 = Math.min(MW + M - 1, Math.floor(x1 / T)), ty1 = Math.min(MH + M - 1, Math.floor(y1 + 24) / T | 0);

  // water sparkles
  ctx.fillStyle = '#d6f0ff';
  for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) {
    const cx = clamp(tx, 0, MW - 1), cy = clamp(ty, 0, MH - 1); const i = cy * MW + cx;
    if (!w.water[i] || (W.inb(tx, ty) && w.type[i])) continue;
    const h = hash3(tx, ty, 5);
    const ph = (t * 0.7 + h * 10) % 4;
    if (ph < 0.9) { const k = ph < 0.45 ? 2 : 3; ctx.fillRect(tx * T + ((h * 11) | 0) + 2, ty * T + ((h * 131) % 12 | 0) + 2, k, 1); }
  }
  // duck ripples & ground particles first
  for (const p of G.parts) if (p.k === 'ripple') { const a = 1 - p.t / p.life; ctx.strokeStyle = `rgba(220,245,255,${a * 0.7})`; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.ellipse(p.x, p.y, 2 + p.t * 4, 1 + p.t * 2, 0, 0, 7); ctx.stroke(); }

  // cloud shadows
  for (const c of clouds) {
    c.x += dt * 6 * c.s; if (c.x > (MW + 10) * T) { c.x = -12 * T; c.y = Math.random() * MH * T; }
    ctx.globalAlpha = 0.09; ctx.drawImage(c.spr, c.x + 40, c.y + 10, 64 * c.s * 1.6, 32 * c.s * 1.6); ctx.globalAlpha = 1;
  }
  // little wooden docks (and some moored boats) for waterfront lots
  for (const L of w.lots.values()) {
    if (!L.wf || L.build < 1 || (L.k !== 'R' && L.k !== 'C')) continue;
    if ((L.x + L.w + 1) * T < x0 || (L.x - 1) * T > x1 || (L.y + L.h + 1) * T < y0 || (L.y - 1) * T > y1) continue;
    drawDock(L, t);
  }
  // tool preview under sprites
  drawPreview();

  // ---- sorted layer
  const list = [];
  for (const L of w.lots.values()) {
    const ex = L.spr ? L.spr.oy : 100;
    if ((L.x + L.w) * T < x0 - 8 || L.x * T > x1 + 8 || (L.y + L.h) * T < y0 - 8 || L.y * T - ex > y1 + 8) continue;
    list.push({ y: (L.y + L.h) * T, k: 0, o: L });
  }
  for (const c of G.cars) if (c.x > x0 - 10 && c.x < x1 + 10 && c.y > y0 - 10 && c.y < y1 + 10) list.push({ y: c.y + 3, k: 1, o: c });
  for (const tr of G.trains) for (const c of tr.cars) if (c.x > x0 - 16 && c.x < x1 + 16 && c.y > y0 - 16 && c.y < y1 + 16) list.push({ y: c.y + 4, k: 2, o: c });
  for (const a of G.animals) if (a.x > x0 - 10 && a.x < x1 + 10 && a.y > y0 - 10 && a.y < y1 + 10 && a.k !== 'ffly' && a.k !== 'bfly') list.push({ y: a.y, k: 3, o: a });
  for (const p of G.planes) if (p.alt < 1) { const L = w.lots.get(p.ap); list.push({ y: L ? (L.y + L.h) * T + 0.5 : p.y + 6, k: 4, o: p }); }
  for (const d of G.dis) if (d.k === 'tornado') list.push({ y: d.y, k: 5, o: d });
  for (const [i, off] of signals()) { const tx = i % MW, ty = (i / MW) | 0; if (tx >= tx0 - 1 && tx <= tx1 + 1 && ty >= ty0 - 1 && ty <= ty1 + 1) list.push({ y: ty * T + 15, k: 6, o: { tx, ty, off } }); }
  for (const xg of crossings().values()) if (xg.x >= tx0 - 1 && xg.x <= tx1 + 1 && xg.y >= ty0 - 1 && xg.y <= ty1 + 1) list.push({ y: xg.y * T + 15, k: 7, o: xg });
  list.sort((a, b) => a.y - b.y);
  for (const it of list) {
    switch (it.k) {
      case 0: drawLot(it.o, t); break;
      case 1: drawCar(it.o); break;
      case 2: drawTrainCar(it.o); break;
      case 3: drawAnimal(it.o, t); break;
      case 4: drawPlane(it.o); break;
      case 5: if (it.o.k === 'monster') drawMonster(it.o, t); else drawTornado(it.o, t); break;
      case 6: drawSignal(it.o); break;
      case 7: drawCrossing(it.o); break;
    }
  }
  // ---- air layer (the giant lizard is drawn on top so it is always easy to see)
  for (const d of G.dis) if (d.k === 'monster') drawMonster(d, t);
  for (const p of G.parts) drawPart(p);
  for (const a of G.animals) if (a.k === 'bfly') drawAnimal(a, t);
  for (const p of G.planes) if (p.alt >= 1) drawPlane(p);
  for (const d of G.dis) if (d.k === 'ufo') drawUfo(d, t);
  for (const b of G.balloons) drawBalloon(b, t);
  for (const f of G.flocks) drawFlock(f, t);
  if (z < 3.2) {
    const a = clamp((3.2 - z) / 1.6, 0, 0.55);
    for (const c of clouds) { ctx.globalAlpha = a; ctx.drawImage(c.spr, c.x, c.y - 80, 64 * c.s * 1.6, 32 * c.s * 1.6); }
    ctx.globalAlpha = 1;
  }

  // ---- lighting
  const { night, dusk } = G.settings.daynight ? nightInfo() : { night: 0, dusk: 0 };
  G.night = night;
  if (night > 0.01 || dusk > 0.01) {
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'multiply';
    const r = Math.round(255 - dusk * 10 - night * 150), g = Math.round(255 - dusk * 60 - night * 140), b = Math.round(255 - dusk * 100 - night * 70);
    ctx.fillStyle = `rgb(${r},${g},${b})`; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.restore();
  }
  if (night > 0.05) drawLights(night, tx0, ty0, tx1, ty1, x0, y0, x1, y1, t);

  // ---- overlays
  if (G.overlay === 'power') drawPowerMap(tx0, ty0, tx1, ty1, x0, y0, x1, y1, t);
  for (const L of w.lots.values()) {
    if (L.build < 1 || L.pow || !W.needsPower(L)) continue;
    const cx = (L.x + L.w / 2) * T, cy = L.y * T - 2;
    if (cx < x0 - 10 || cx > x1 + 10 || cy < y0 - 10 || cy > y1 + 20) continue;
    if (((t * 2) | 0) % 2 === 0) drawBolt(cx, cy);
  }
  // empty zones that have no power get a little blinking bolt so kids know why nothing grows
  if (((t * 1.5) | 0) % 2 === 0 && G.started) {
    for (let ty = Math.max(0, ty0); ty <= Math.min(MH - 1, ty1); ty++) for (let tx = Math.max(0, tx0); tx <= Math.min(MW - 1, tx1); tx++) {
      const i = ty * MW + tx;
      if (w.type[i] !== TT.ZONE || w.power[i] || tx % 3 !== 1 || ty % 3 !== 1) continue;
      drawBolt(tx * T + 8, ty * T + 14);
    }
  }
  drawMoods(dt, t);
  drawFloats();
  drawPreviewLabel();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  drawConfetti(dt);
}

// Power map: dims the city, glows yellow where power reaches (brighter = stronger), red where buildings need power.
function drawPowerMap(tx0, ty0, tx1, ty1, x0, y0, x1, y1, t) {
  const w = G.w, reach = w.reach;
  ctx.fillStyle = 'rgba(16,20,36,0.55)'; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  if (!reach) return;
  const pulse = 0.85 + Math.sin(t * 4) * 0.15;
  for (let ty = Math.max(0, ty0); ty <= Math.min(MH - 1, ty1); ty++) for (let tx = Math.max(0, tx0); tx <= Math.min(MW - 1, tx1); tx++) {
    const i = ty * MW + tx, ty_ = w.type[i];
    const L = ty_ === TT.LOT ? w.lots.get(w.lotId[i]) : null;
    if (L && BLD[L.k] && BLD[L.k].cap) { ctx.fillStyle = `rgba(255,236,120,${0.75 * pulse})`; ctx.fillRect(tx * T, ty * T, T, T); continue; }
    const needs = ty_ === TT.ZONE || (L && W.needsPower(L));
    if (needs && !(L ? L.pow : w.power[i])) { ctx.fillStyle = `rgba(255,70,70,${0.6 * pulse})`; ctx.fillRect(tx * T, ty * T, T, T); continue; }
    if (reach[i] >= 0) {
      const a = 0.18 + 0.5 * Math.min(1, reach[i] / 14);
      ctx.fillStyle = W.isWireT(ty_) ? `rgba(255,240,140,${Math.min(0.95, a + 0.3)})` : `rgba(255,214,60,${a})`;
      ctx.fillRect(tx * T, ty * T, T, T);
    }
  }
  for (const L of w.lots.values()) {
    if ((L.x + L.w) * T < x0 || L.x * T > x1 || (L.y + L.h) * T < y0 || L.y * T > y1) continue;
    const plant = BLD[L.k] && BLD[L.k].cap;
    if (!plant && !W.needsPower(L)) continue;
    ctx.strokeStyle = plant ? '#fff6a0' : L.pow ? 'rgba(140,255,150,0.9)' : '#ff8080'; ctx.lineWidth = plant ? 1.5 : 1;
    ctx.strokeRect(L.x * T + 0.5, L.y * T + 0.5, L.w * T - 1, L.h * T - 1);
  }
}
function drawBolt(cx, cy) {
  const x = Math.round(cx) - 4, y = Math.round(cy) - 10;
  P(ctx, x + 2, y, 5, 11, OL); P(ctx, x, y + 4, 9, 3, OL);
  P(ctx, x + 3, y + 1, 3, 4, '#ffd23f'); P(ctx, x + 1, y + 5, 7, 1, '#ffd23f'); P(ctx, x + 3, y + 6, 3, 4, '#ffd23f'); P(ctx, x + 4, y + 1, 1, 2, '#fff8c0');
}

// ---------------------------------------------------------------- sprites
function drawLot(L, t) {
  if (!L.spr) L.spr = lotSprite(L);
  const s = L.spr;
  const px = L.x * T, py = L.y * T - s.oy;
  const H = s.c.height, Wd = s.c.width;
  if (L.abduct) {
    const a = L.abduct;
    ctx.save(); ctx.globalAlpha = 1 - a * 0.7;
    const sc = 1 - a * 0.6;
    ctx.translate(px + Wd / 2, py + H - a * 50); ctx.scale(sc, sc); ctx.drawImage(s.c, -Wd / 2, -H); ctx.restore();
    return;
  }
  if (L.build < 1) {
    const p = L.build;
    const foot = L.h * T;
    const rv = Math.round(foot * 0.5 + (H - foot * 0.5) * p);
    ctx.drawImage(s.c, 0, H - rv, Wd, rv, px, py + H - rv, Wd, rv);
    const topY = py + H - rv;
    ctx.fillStyle = 'rgba(214,160,80,0.95)';
    for (let xx = px + 1; xx < px + Wd - 1; xx += 5) ctx.fillRect(xx, topY - 3, 1, Math.min(rv, 12));
    ctx.fillRect(px + 1, topY - 3, Wd - 2, 1); ctx.fillRect(px + 1, topY + 3, Wd - 2, 1);
    const cx = px + Wd - 4, mastTop = topY - 16, base = py + H - 2;
    P(ctx, cx - 1, mastTop - 1, 4, base - mastTop + 1, OL); P(ctx, cx, mastTop, 2, base - mastTop, '#f2b632');
    for (let yy = mastTop + 2; yy < base; yy += 3) P(ctx, cx, yy, 2, 1, '#b8860b');
    const jl = Math.min(22, Wd);
    P(ctx, cx - jl, mastTop - 1, jl + 6, 3, OL); P(ctx, cx - jl + 1, mastTop, jl + 4, 1, '#f2b632'); P(ctx, cx + 2, mastTop - 2, 4, 3, '#5d636b');
    const hx = Math.round(cx - jl / 2 + Math.sin(t * 1.6 + L.id) * 4), hl = 6 + Math.round((Math.sin(t * 1.1 + L.id) + 1) * 3);
    P(ctx, hx, mastTop + 1, 1, hl, '#2b2233'); P(ctx, hx - 1, mastTop + hl, 3, 2, '#e04f4f');
    return;
  }
  ctx.drawImage(s.c, px, py);
  if (s.stalls) {
    const n = Math.min(s.stalls.length, L.parked ?? 2);
    for (let k = 0; k < n; k++) {
      const st = s.stalls[k], pc = (L.parkCols && L.parkCols[k]) || ['car', ['#e04f4f', '#3f86e0', '#f2f0ea', '#3fae7c', '#e7c63e'][(L.id + k) % 5]];
      const spr = carSprites(pc[0] === 'van' || pc[0] === 'taxi' ? pc[0] : 'car', pc[1])[0];
      ctx.drawImage(spr, Math.round(px + st.x - spr.width / 2), Math.round(py + st.y - spr.height / 2));
    }
  }
  if (s.rotor) {
    const rx = px + s.rotor.x, ry = py + s.rotor.y;
    const a0 = t * (L.pow === false ? 1 : 3) + L.id;
    ctx.save(); ctx.translate(rx, ry); ctx.rotate(a0);
    for (let k = 0; k < 3; k++) { ctx.rotate((Math.PI * 2) / 3); P(ctx, -1, -15, 3, 14, OL); P(ctx, 0, -14, 1, 13, '#ffffff'); }
    ctx.restore();
    P(ctx, rx - 1, ry - 1, 3, 3, '#d9dee6');
  }
  if (s.windsock) { const wx = px + s.windsock.x, wy = py + s.windsock.y; const k = Math.sin(t * 3) * 0.7; P(ctx, wx + 5, wy + Math.round(k), 2, 3, '#f08a3c'); }
  if (s.crowd && ((t * 3) | 0) % 2) {
    for (let k = 0; k < 14; k++) { const a = (k / 14) * Math.PI * 2 + t * 0.6; P(ctx, Math.round(px + s.crowd.cx + Math.cos(a) * s.crowd.rx), Math.round(py + s.crowd.cy + Math.sin(a) * s.crowd.ry), 1, 1, ['#fff', '#ffd23f', '#ff6b8a', '#9fd8f6'][k % 4]); }
  }
  for (const b of s.beacons) {
    if (b.col === 'police') { const on = ((t * 4) | 0) % 2; P(ctx, px + b.x, py + b.y + 1, 1, 1, on ? '#ff4444' : '#4466ff'); continue; }
    if (((t * 1.2 + L.id * 0.37) % 1) < 0.35) P(ctx, px + b.x - 1, py + b.y, 2, 2, '#ff3b3b');
  }
  if (L.fire > 0) drawFire(L, t);
}
function drawFire(L, t) {
  for (let ty = L.y; ty < L.y + L.h; ty++) for (let tx = L.x; tx < L.x + L.w; tx++) {
    for (let k = 0; k < 2; k++) {
      const fx = tx * T + 4 + k * 7, fb = ty * T + 12 - k * 4;
      const h = 7 + Math.round(Math.sin(t * 12 + tx * 3 + k * 2 + ty) * 2 + Math.sin(t * 7 + k) * 1.5);
      P(ctx, fx - 1, fb - h - 1, 6, h + 1, '#b8321a');
      P(ctx, fx, fb - h, 4, h, '#ff7a2a');
      P(ctx, fx + 1, fb - h + 3, 2, h - 3, '#ffd23f');
      P(ctx, fx + 1, fb - 3, 2, 2, '#fff3b0');
    }
  }
}
function drawCar(c) {
  const spr = carSprites(c.kind, c.col)[c.dir];
  ctx.fillStyle = 'rgba(20,20,40,0.25)'; ctx.fillRect(Math.round(c.x - spr.width / 2) + 1, Math.round(c.y - spr.height / 2) + 1, spr.width, spr.height);
  ctx.drawImage(spr, Math.round(c.x - spr.width / 2), Math.round(c.y - spr.height / 2));
  if ((c.kind === 'police' || c.kind === 'fire') && ((G.aTime * 6) | 0) % 2) P(ctx, Math.round(c.x), Math.round(c.y) - 1, 1, 1, '#ff4444');
}
function drawTrainCar(c) {
  const spr = trainSprite(c.kind[0], c.kind[1]);
  ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.ang + (c.end === -1 ? Math.PI : 0));
  ctx.fillStyle = 'rgba(20,20,40,0.28)'; ctx.fillRect(-6.5, -2.5, 15, 8);
  ctx.drawImage(spr, -7.5, -4); ctx.restore();
}
function drawPlane(p) {
  const spr = planeSprite(p.tail);
  const sc = 1 + p.alt / 220;
  ctx.save(); ctx.translate(p.x + p.alt * 0.35, p.y + p.alt * 0.12); ctx.rotate(p.ang); ctx.globalAlpha = 0.22;
  ctx.filter = 'none'; ctx.fillStyle = '#1a1a33'; ctx.fillRect(-12, -2, 24, 4); ctx.fillRect(-2, -10, 6, 20); ctx.restore();
  ctx.save(); ctx.translate(p.x, p.y - p.alt); ctx.rotate(p.ang); ctx.scale(sc, sc); ctx.drawImage(spr, -14, -12); ctx.restore();
  if (((G.aTime * 2) | 0) % 2) { P(ctx, Math.round(p.x) - 1, Math.round(p.y - p.alt) - 12 * sc, 1, 1, '#ff3b3b'); P(ctx, Math.round(p.x) - 1, Math.round(p.y - p.alt) + 11 * sc, 1, 1, '#3bff6b'); }
}
function drawSignal(o) {
  const px = o.tx * T, py = o.ty * T;
  const ns = lightState(o.off, 0), ew = lightState(o.off, 1);
  const head = (x, y, st) => {
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(x + 1, y + 7, 3, 1);
    P(ctx, x, y + 4, 1, 4, '#3d4048');
    P(ctx, x - 1, y - 4, 4, 9, '#1f1f26');
    P(ctx, x, y - 3, 2, 2, st === 'r' ? '#ff3b3b' : '#4a1a1a');
    P(ctx, x, y - 1, 2, 2, st === 'y' ? '#ffd23f' : '#4a3a12');
    P(ctx, x, y + 1, 2, 2, st === 'g' ? '#3bff6b' : '#123a1a');
  };
  head(px + 14, py + 12, ns);
  head(px + 1, py + 2, ns);
  head(px + 14, py + 2, ew);
  head(px + 1, py + 12, ew);
}
function drawCrossing(xg) {
  const w = G.w; const ax = w.axis[xg.i];
  const px = xg.x * T, py = xg.y * T, g = xg.g;
  const piv = ax === 0
    ? [[px + 15, py + 15, Math.PI, -Math.PI / 2], [px + 1, py + 1, 0, -Math.PI / 2]]
    : [[px + 1, py + 15, -Math.PI / 2, Math.PI], [px + 15, py + 1, Math.PI / 2, 0]];
  const flash = (xg.act || g > 0.02) ? (((G.aTime * 3) | 0) % 2) : -1;
  for (const [bx, by, down, up] of piv) {
    const a = up + (down - up) * g;
    ctx.save(); ctx.translate(bx, by); ctx.rotate(a);
    for (let k = 0; k < 9; k++) { ctx.fillStyle = (k >> 1) % 2 ? '#ffffff' : '#e83030'; ctx.fillRect(k, -0.5, 1, 1.4); }
    ctx.restore();
    P(ctx, bx - 1, by - 7, 2, 8, '#3d4048');
    P(ctx, bx - 3, by - 9, 6, 1, '#f2f0ea'); P(ctx, bx - 1, by - 10, 2, 3, '#f2f0ea');
    P(ctx, bx - 3, by - 6, 2, 2, flash === 0 ? '#ff3b3b' : '#5a1a1a');
    P(ctx, bx + 1, by - 6, 2, 2, flash === 1 ? '#ff3b3b' : '#5a1a1a');
  }
}
function drawAnimal(a, t) {
  const x = Math.round(a.x), y = Math.round(a.y);
  switch (a.k) {
    case 'boat': {
      const spr = boatSprite(a.type, a.col), left = Math.cos(a.a) < 0, bob = Math.round(Math.sin(t * 2 + a.x) * 0.6);
      ctx.fillStyle = 'rgba(220,245,255,0.55)'; ctx.fillRect(x - 7, y + 1, 14, 1);
      ctx.save(); ctx.translate(x, y - 14 + bob); if (left) ctx.scale(-1, 1); ctx.drawImage(spr, -9, 0); ctx.restore();
      break;
    }
    case 'duck': {
      const f = Math.cos(a.a) < 0 ? -1 : 1; const s = a.baby ? 0 : 1;
      P(ctx, x - 2 - s, y - 1, 4 + s, 3, a.baby ? '#ffe066' : '#f7f3ea');
      P(ctx, x + (f > 0 ? 1 + s : -2 - s), y - 3, 2, 2, a.baby ? '#ffe066' : '#3e9a5e');
      P(ctx, x + (f > 0 ? 3 + s : -3 - s), y - 2, 1, 1, '#f08a3c');
      P(ctx, x - 2 - s, y + 2, 4 + s, 1, 'rgba(255,255,255,0.4)');
      break;
    }
    case 'rabbit': {
      const hy = Math.abs(Math.sin(a.hop)) * 2 | 0;
      P(ctx, x - 2, y - 2 - hy, 4, 3, '#f2ede2'); P(ctx, x + (a.face > 0 ? 1 : -2), y - 5 - hy, 1, 3, '#f2ede2'); P(ctx, x + (a.face > 0 ? 1 : -2), y - 4 - hy, 1, 1, '#ffb3c6'); P(ctx, x - 2 * a.face, y - 2 - hy, 1, 1, '#fff');
      ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(x - 2, y + 1, 4, 1);
      break;
    }
    case 'fox': {
      P(ctx, x - 3, y - 3, 6, 3, '#e07a2e'); P(ctx, x + (a.face > 0 ? 2 : -4), y - 5, 2, 3, '#e07a2e'); P(ctx, x + (a.face > 0 ? 3 : -4), y - 3, 1, 1, '#fff');
      P(ctx, x - (a.face > 0 ? 6 : -3), y - 3, 3, 2, '#e07a2e'); P(ctx, x - (a.face > 0 ? 6 : -5), y - 3, 1, 1, '#fff');
      ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(x - 3, y, 6, 1);
      break;
    }
    case 'deer': {
      const step = Math.sin(a.hop) > 0 ? 1 : 0;
      ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(x - 3, y, 7, 1);
      P(ctx, x - 3, y - 5, 7, 3, '#a8703a'); P(ctx, x - 3 + step, y - 2, 1, 2, '#7a4f31'); P(ctx, x + 2 - step, y - 2, 1, 2, '#7a4f31');
      const hx = a.face > 0 ? x + 3 : x - 5;
      P(ctx, hx, y - 8, 3, 3, '#a8703a'); P(ctx, hx + (a.face > 0 ? 2 : 0), y - 7, 1, 1, '#2b2233');
      P(ctx, hx, y - 10, 1, 2, '#6b4429'); P(ctx, hx + 2, y - 10, 1, 2, '#6b4429');
      P(ctx, a.face > 0 ? x - 4 : x + 4, y - 5, 1, 1, '#fff');
      break;
    }
    case 'dog': {
      ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(x - 2, y + 1, 5, 1);
      P(ctx, x - 2, y - 2, 5, 2, a.col); P(ctx, x + (a.face > 0 ? 2 : -3), y - 4, 2, 2, a.col); P(ctx, x - (a.face > 0 ? 3 : -3), y - 3, 1, 1, a.col);
      P(ctx, x - 2, y, 1, 1, '#2b2233'); P(ctx, x + 2, y, 1, 1, '#2b2233');
      break;
    }
    case 'bfly': {
      const f = Math.sin(t * 18 + a.cx) > 0;
      P(ctx, x - (f ? 2 : 1), y, f ? 2 : 1, 2, a.col); P(ctx, x + 1, y, f ? 2 : 1, 2, a.col); P(ctx, x, y, 1, 2, '#2b2233');
      break;
    }
  }
}
function drawMonster(d, t) {
  const fr = d.roaring > 0 ? mframes[2] : mframes[d.fr];
  const x = Math.round(d.x), y = Math.round(d.y);
  const S = 1.6;
  ctx.fillStyle = 'rgba(20,20,40,0.3)'; ctx.beginPath(); ctx.ellipse(x, y, 20 * S, 5 * S, 0, 0, 7); ctx.fill();
  ctx.save(); ctx.translate(x, y + 2 * S + (d.fr && !(d.roaring > 0) ? -1 : 0));
  ctx.scale(d.face < 0 ? -S : S, S);
  ctx.drawImage(fr, -24, -fr.height);
  ctx.restore();
  if (d.roaring > 0) {
    ctx.fillStyle = '#fff'; ctx.font = 'bold 12px "Pixelify Sans", monospace'; ctx.textAlign = 'center';
    ctx.strokeStyle = '#33263a'; ctx.lineWidth = 3; ctx.strokeText('RAWRR!', x + d.face * 42, y - 66); ctx.fillText('RAWRR!', x + d.face * 42, y - 66);
  }
}
function drawTornado(d, t) {
  const fade = clamp(Math.min(d.t, d.life - d.t) / 1.5, 0, 1);
  ctx.save(); ctx.globalAlpha = fade;
  ctx.fillStyle = 'rgba(80,70,60,0.25)'; ctx.beginPath(); ctx.ellipse(d.x, d.y, 14, 5, 0, 0, 7); ctx.fill();
  for (let k = 0; k < 14; k++) {
    const r = 3 + k * 1.5, yy = d.y - k * 4, xx = d.x + Math.sin(t * 4 + k * 0.6) * k * 0.7;
    ctx.fillStyle = k % 2 ? 'rgba(170,175,185,0.75)' : 'rgba(205,210,220,0.75)';
    ctx.beginPath(); ctx.ellipse(xx, yy, r, r * 0.4, 0, 0, 7); ctx.fill();
    const a = t * 9 + k;
    P(ctx, Math.round(xx + Math.cos(a) * r * 0.8), Math.round(yy + Math.sin(a) * r * 0.3), 2, 1, '#6d6470');
  }
  ctx.restore();
}
function drawUfo(d, t) {
  const x = d.x, y = d.y - d.alt + Math.sin(t * 3) * 2;
  ctx.fillStyle = 'rgba(20,20,40,0.22)'; ctx.beginPath(); ctx.ellipse(d.x, d.y, 14, 4, 0, 0, 7); ctx.fill();
  if (d.ph === 'beam') {
    ctx.fillStyle = `rgba(190,255,160,${0.25 + Math.sin(t * 20) * 0.08})`;
    ctx.beginPath(); ctx.moveTo(x - 5, y + 3); ctx.lineTo(x + 5, y + 3); ctx.lineTo(d.x + 16, d.y + 4); ctx.lineTo(d.x - 16, d.y + 4); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = OL; ctx.beginPath(); ctx.ellipse(x, y, 16, 5, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#9aa6b0'; ctx.beginPath(); ctx.ellipse(x, y, 15, 4, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#d9dee6'; ctx.fillRect(x - 13, y - 2, 26, 1);
  ctx.fillStyle = '#7fe0d0'; ctx.beginPath(); ctx.ellipse(x, y - 3, 7, 5, 0, Math.PI, 0); ctx.fill();
  P(ctx, x - 4, y - 6, 2, 2, '#fff');
  for (let k = 0; k < 6; k++) { const on = ((t * 6 + k) | 0) % 3 === 0; P(ctx, Math.round(x - 12 + k * 5), Math.round(y + 1), 2, 1, on ? ['#ff4d4d', '#ffd23f', '#3bff6b'][k % 3] : '#5d636b'); }
}
function drawBalloon(b, t) {
  const x = Math.round(b.x), y = Math.round(b.y - b.alt + Math.sin(b.t) * 2);
  ctx.fillStyle = 'rgba(20,20,40,0.15)'; ctx.beginPath(); ctx.ellipse(b.x + b.alt * 0.3, b.y, 6, 2, 0, 0, 7); ctx.fill();
  ctx.fillStyle = OL; ctx.beginPath(); ctx.ellipse(x, y, 8, 10, 0, 0, 7); ctx.fill();
  for (let k = 0; k < 5; k++) { ctx.fillStyle = b.cols[k % 2]; ctx.beginPath(); ctx.ellipse(x, y, 7 - k * 1.5, 9, 0, 0, 7); ctx.fill(); }
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(x - 4, y - 6, 2, 5);
  P(ctx, x - 1, y + 9, 1, 4, OL); P(ctx, x + 1, y + 9, 1, 4, OL); P(ctx, x - 2, y + 13, 5, 3, '#8a5a3a');
}
function drawFlock(f, t) {
  for (const m of f.members) {
    const x = Math.round(f.x + m.ox * Math.sign(f.vx)), y = Math.round(f.y + m.oy - f.alt);
    const up = Math.sin(t * 12 + m.ph) > 0;
    const c = f.sea ? '#f7f7f2' : '#2b2233';
    P(ctx, x, y, 1, 1, c);
    P(ctx, x - 2, y + (up ? -1 : 1), 2, 1, c); P(ctx, x + 1, y + (up ? -1 : 1), 2, 1, c);
    ctx.fillStyle = 'rgba(0,0,0,0.08)'; ctx.fillRect(x + 6, y + f.alt * 0.9, 3, 1);
  }
}
function drawPart(p) {
  const a = 1 - p.t / p.life;
  switch (p.k) {
    case 'smoke': { const s = p.s + p.t * 2.2; ctx.globalAlpha = a * 0.75; ctx.fillStyle = p.c || '#e9e9ee'; ctx.beginPath(); ctx.arc(p.x, p.y, s, 0, 7); ctx.fill(); ctx.globalAlpha = 1; break; }
    case 'dust': { ctx.globalAlpha = a * 0.7; ctx.fillStyle = p.c || '#d9c9a3'; const s = p.s + p.t * 3; ctx.fillRect(p.x - s / 2, p.y - s / 2, s, s); ctx.globalAlpha = 1; break; }
    case 'spark': { ctx.globalAlpha = a; const x = Math.round(p.x), y = Math.round(p.y); P(ctx, x, y - 1, 1, 3, '#fff6a0'); P(ctx, x - 1, y, 3, 1, '#fff6a0'); ctx.globalAlpha = 1; break; }
    case 'drop': ctx.fillStyle = p.c || '#bfe9ff'; ctx.fillRect(p.x, p.y, 1, 1); break;
    case 'leaf': ctx.globalAlpha = a; ctx.fillStyle = p.c; ctx.fillRect(p.x, p.y, 2, 1); ctx.globalAlpha = 1; break;
    case 'debris': ctx.fillStyle = p.c; ctx.fillRect(p.x, p.y - p.z, 2, 2); break;
    case 'fish': { if (p.z <= 0 && p.t > 0.2) break; P(ctx, Math.round(p.x) - 2, Math.round(p.y - p.z) - 1, 4, 2, '#f08a3c'); P(ctx, Math.round(p.x) - 3, Math.round(p.y - p.z) - 2, 1, 1, '#f08a3c'); break; }
  }
}
function drawLights(night, tx0, ty0, tx1, ty1, x0, y0, x1, y1, t) {
  const w = G.w;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = night * 0.85;
  for (const L of w.lots.values()) {
    if (!L.spr || !L.spr.l || L.build < 1 || L.abduct) continue;
    if ((L.x + L.w) * T < x0 || L.x * T > x1 || (L.y + L.h) * T < y0 || L.y * T - L.spr.oy > y1) continue;
    if (L.pow === false && W.needsPower(L)) continue;
    ctx.drawImage(L.spr.l, L.x * T, L.y * T - L.spr.oy);
  }
  ctx.globalAlpha = night * 0.55;
  for (let ty = Math.max(0, ty0); ty <= Math.min(MH - 1, ty1); ty++) for (let tx = Math.max(0, tx0); tx <= Math.min(MW - 1, tx1); tx++) {
    const i = ty * MW + tx;
    if (w.type[i] !== TT.ROAD || hash3(tx, ty, 11) > 0.4) continue;
    ctx.drawImage(glow, tx * T - 10, ty * T - 10, 24, 24);
  }
  ctx.globalAlpha = night * 0.8;
  for (const c of G.cars) {
    if (c.x < x0 || c.x > x1 || c.y < y0 || c.y > y1) continue;
    ctx.drawImage(glow, c.x + DX[c.dir] * 8 - 6, c.y + DY[c.dir] * 8 - 6, 12, 12);
  }
  for (const L of w.lots.values()) if (L.fire > 0) ctx.drawImage(glowBig, (L.x + L.w / 2) * T - 32, (L.y + L.h / 2) * T - 40, 64, 64);
  // traffic light + crossing lamps
  ctx.globalAlpha = Math.min(1, night * 1.2);
  const lampCols = { r: '#ff3b3b', y: '#ffd23f', g: '#3bff6b' };
  for (const [i, off] of signals()) {
    const tx = i % MW, ty = (i / MW) | 0;
    if (tx < tx0 - 1 || tx > tx1 + 1 || ty < ty0 - 1 || ty > ty1 + 1) continue;
    const ns = lightState(off, 0), ew = lightState(off, 1);
    for (const [hx, hy, st] of [[14, 12, ns], [1, 2, ns], [14, 2, ew], [1, 12, ew]]) {
      const ly = st === 'r' ? -3 : st === 'y' ? -1 : 1;
      P(ctx, tx * T + hx, ty * T + hy + ly, 2, 2, lampCols[st]);
      ctx.drawImage(glow, tx * T + hx - 3, ty * T + hy + ly - 3, 8, 8);
    }
  }
  for (const xg of crossings().values()) {
    if (!(xg.act || xg.g > 0.02)) continue;
    if (xg.x < tx0 - 1 || xg.x > tx1 + 1 || xg.y < ty0 - 1 || xg.y > ty1 + 1) continue;
    ctx.drawImage(glow, xg.x * T - 4, xg.y * T - 10, 24, 24);
  }
  ctx.globalAlpha = 1;
  for (const a of G.animals) if (a.k === 'ffly') {
    const on = Math.sin(t * 3 + a.cx) > -0.2;
    if (!on) continue;
    ctx.globalAlpha = 0.9; ctx.drawImage(glow, a.x - 3, a.y - 3, 6, 6); P(ctx, Math.round(a.x), Math.round(a.y), 1, 1, '#f4ff9a');
  }
  ctx.restore();
}

function drawDock(L, t) {
  const wf = L.wf;
  let dx, dy, horiz;
  if (wf & 4) { dx = (L.x + L.w / 2) * T - 2; dy = (L.y + L.h) * T; horiz = false; }
  else if (wf & 2) { dx = (L.x + L.w) * T; dy = (L.y + L.h / 2) * T - 2; horiz = true; }
  else if (wf & 8) { dx = L.x * T - 10; dy = (L.y + L.h / 2) * T - 2; horiz = true; }
  else { dx = (L.x + L.w / 2) * T - 2; dy = L.y * T - 10; horiz = false; }
  dx = Math.round(dx); dy = Math.round(dy);
  const pw = horiz ? 10 : 4, ph = horiz ? 4 : 10;
  ctx.fillStyle = 'rgba(10,30,80,0.25)'; ctx.fillRect(dx + 1, dy + 1, pw, ph);
  P(ctx, dx, dy, pw, ph, '#a8774a');
  for (let k = 1; k < (horiz ? pw : ph); k += 2) horiz ? P(ctx, dx + k, dy, 1, ph, '#8a5a3a') : P(ctx, dx, dy + k, pw, 1, '#8a5a3a');
  if (L.v % 3 !== 0) return;
  const type = L.k === 'R' && L.lv >= 3 ? 'yacht' : (L.v % 2 ? 'sail' : 'motor');
  const spr = boatSprite(type, ['#e0564f', '#3f86e0', '#f0a33a', '#3fae7c'][L.v % 4]);
  const bob = Math.round(Math.sin(t * 1.6 + L.id) * 0.6);
  const bx = horiz ? dx + (wf & 2 ? 2 : -6) : dx + 6, by = horiz ? dy + 9 : dy + (wf & 4 ? 10 : 2);
  ctx.save(); ctx.translate(bx + 9, by - 14 + bob); if (wf & 8) ctx.scale(-1, 1); ctx.drawImage(spr, -9, 0); ctx.restore();
}

// Happy / sad face bubbles that pop up over buildings when their people react to something.
function face(x, y, good) {
  P(ctx, x - 6, y - 6, 13, 12, OL); P(ctx, x - 5, y - 7, 11, 14, OL);
  P(ctx, x - 5, y - 5, 11, 10, '#fffaf0'); P(ctx, x - 4, y - 6, 9, 12, '#fffaf0');
  P(ctx, x - 1, y + 6, 3, 2, OL); P(ctx, x, y + 6, 1, 1, '#fffaf0');
  const fc = good ? '#5ec46a' : '#e0564f';
  P(ctx, x - 4, y - 4, 9, 8, fc); P(ctx, x - 3, y - 5, 7, 10, fc);
  P(ctx, x - 2, y - 2, 1, 2, OL); P(ctx, x + 2, y - 2, 1, 2, OL);
  if (good) { P(ctx, x - 2, y + 1, 1, 1, OL); P(ctx, x + 2, y + 1, 1, 1, OL); P(ctx, x - 1, y + 2, 3, 1, OL); P(ctx, x - 3, y, 1, 1, '#ffb3c6'); P(ctx, x + 3, y, 1, 1, '#ffb3c6'); }
  else { P(ctx, x - 1, y + 1, 3, 1, OL); P(ctx, x - 2, y + 2, 1, 1, OL); P(ctx, x + 2, y + 2, 1, 1, OL); P(ctx, x + 3, y - 1, 1, 2, '#7fd4ff'); }
}
function drawMoods(dt, t) {
  const w = G.w, M = G.moods;
  for (let k = M.length - 1; k >= 0; k--) {
    const m = M[k]; m.t += dt;
    const L = w.lots.get(m.id);
    if (!L || m.t > m.life) { M.splice(k, 1); continue; }
    if (m.t < 0) continue;
    const pop = Math.min(1, m.t / 0.18), fade = Math.min(1, (m.life - m.t) / 0.6);
    const x = Math.round((L.x + L.w / 2) * T), y = Math.round(L.y * T - (L.spr ? L.spr.oy : 10) - 6 + Math.sin(t * 4 + L.id) * 1.5 - (1 - pop) * 4);
    ctx.globalAlpha = fade; face(x, y, m.good); ctx.globalAlpha = 1;
  }
}

// ---------------------------------------------------------------- tool preview
let ghostCache = {};
function drawPreview() {
  const pv = G.preview; if (!pv) return;
  const bad = 'rgba(255,80,80,0.45)', good = 'rgba(120,255,150,0.4)', neutral = 'rgba(255,255,255,0.18)';
  if (pv.fp) {
    const fp = pv.fp;
    let g = ghostCache[pv.tool];
    if (!g) { g = ghostCache[pv.tool] = lotSprite({ k: pv.tool, lv: 1, w: fp.w, h: fp.h, v: 4242, id: 0 }); }
    ctx.globalAlpha = 0.75; ctx.drawImage(g.c, fp.x * T, fp.y * T - g.oy); ctx.globalAlpha = 1;
    ctx.fillStyle = pv.ok ? good : bad; ctx.fillRect(fp.x * T, fp.y * T, fp.w * T, fp.h * T);
    ctx.strokeStyle = pv.ok ? '#3bff6b' : '#ff4d4d'; ctx.lineWidth = 1; ctx.strokeRect(fp.x * T + 0.5, fp.y * T + 0.5, fp.w * T - 1, fp.h * T - 1);
    return;
  }
  for (const tl of pv.tiles) {
    ctx.fillStyle = !tl.ok ? bad : tl.op ? good : neutral;
    ctx.fillRect(tl.x * T, tl.y * T, T, T);
  }
}
function drawPreviewLabel() {
  const pv = G.preview; if (!pv || !pv.label) return;
  const [sx, sy] = worldToScreen(pv.lx, pv.ly);
  ctx.save(); ctx.setTransform(G.view.dpr, 0, 0, G.view.dpr, 0, 0);
  ctx.font = '600 17px Fredoka, sans-serif'; ctx.textAlign = 'center';
  const tw = ctx.measureText(pv.label).width + 16;
  ctx.fillStyle = pv.labelBad ? 'rgba(160,30,30,0.9)' : 'rgba(30,34,44,0.88)';
  roundRect(ctx, sx - tw / 2, sy - 52, tw, 26, 8); ctx.fill();
  ctx.fillStyle = pv.labelBad ? '#ffd0d0' : '#ffe066'; ctx.fillText(pv.label, sx, sy - 33);
  ctx.restore();
}
function roundRect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

function drawFloats() {
  if (!G.floats.length) return;
  ctx.save(); ctx.setTransform(G.view.dpr, 0, 0, G.view.dpr, 0, 0);
  ctx.textAlign = 'center'; ctx.lineJoin = 'round';
  for (const f of G.floats) {
    const [sx, sy] = worldToScreen(f.x, f.y - f.t * 14);
    const a = Math.min(1, (f.life - f.t) / 0.5);
    const pop = f.t < 0.15 ? 0.6 + f.t / 0.15 * 0.4 : 1;
    ctx.globalAlpha = a;
    ctx.font = f.big ? `bold ${Math.round(26 * pop)}px "Pixelify Sans", monospace` : `600 ${Math.round(17 * pop)}px Fredoka, sans-serif`;
    ctx.strokeStyle = '#2b2233'; ctx.lineWidth = 4; ctx.strokeText(f.txt, sx, sy); ctx.fillStyle = f.col; ctx.fillText(f.txt, sx, sy);
  }
  ctx.restore();
}
function drawConfetti(dt) {
  const C = G.confetti; if (!C.length) return;
  const dpr = G.view.dpr;
  for (let k = C.length - 1; k >= 0; k--) {
    const p = C[k]; p.t += dt; p.vy += 220 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt;
    if (p.y > G.view.h + 20 || p.t > 5) { C.splice(k, 1); continue; }
    ctx.save(); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c; ctx.fillRect(-4, -2, 8, 4); ctx.restore();
  }
}
export function confettiBurst(n = 120) {
  const cols = ['#ff6b8a', '#ffd23f', '#5ec46a', '#5aa6e6', '#b78cff', '#ff9f43'];
  for (let k = 0; k < n; k++) G.confetti.push({ x: G.view.w / 2 + (Math.random() - 0.5) * 200, y: G.view.h * 0.35, vx: (Math.random() - 0.5) * 700, vy: -200 - Math.random() * 400, r: Math.random() * 6, vr: (Math.random() - 0.5) * 12, c: cols[k % cols.length], t: 0 });
}
