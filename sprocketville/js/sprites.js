// Procedural pixel art: buildings, trees, vehicles, creatures, icons.
import { makeCanvas, mulberry, shade, clamp } from './util.js';

export const OL = '#33263a';
const OLT = '#2c4a26';
const ROOFS = ['#e0564f', '#4f86e0', '#ee9d3a', '#8a62d6', '#3fae7c', '#de5c9a', '#e7c63e', '#4cb8c9', '#c4553a', '#6b7fd8'];
const WALLS = ['#f2e3c6', '#e9d2b0', '#f6efe0', '#e6c9a8', '#d8e6ef', '#f0d8d8', '#dfe9cf', '#fbe7b5'];
const PASTEL = ['#f4c6c2', '#c8e3f4', '#d6f0c4', '#f8e3a6', '#e3d1f4', '#fad3b0', '#c6efe6'];
const BRICK = ['#b5543c', '#a8513f', '#c0664a', '#9c4a3a', '#b8603f'];
const DOORS = ['#c94a4a', '#3f6fc4', '#3e9a5e', '#e0a03a', '#7b4fb0', '#2f2f3a', '#d0548f'];
const STEEL = ['#7f97ab', '#8e9fae', '#6f8ba1', '#9aa6b0', '#7c8f86'];
const AWN = [['#e04f4f', '#fff4e6'], ['#3e9a5e', '#fff4e6'], ['#3f6fc4', '#fff4e6'], ['#f0a33a', '#fff4e6'], ['#8a62d6', '#fde9ff'], ['#e05a9c', '#fff']];
const GLASS = '#7fc3ea', GLASS_HI = '#d2f0ff', GLASS_LO = '#5aa0cf';
const LIT = '#ffd77a';

export function P(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(x, y, w, h); }
const pk = (arr, r) => arr[Math.floor(r() * arr.length)];

function outline(c, x, y, w, h, col = OL) { P(c, x, y, w, 1, col); P(c, x, y + h - 1, w, 1, col); P(c, x, y, 1, h, col); P(c, x + w - 1, y, 1, h, col); }

// ---------------------------------------------------------------- trees
const TREE_COLS = ['#4f9e3a', '#5aa83f', '#3f8f3a', '#62b146', '#4a9a44', '#56a23c'];
export function blob(c, cx, cy, r, col, ol = OLT) {
  P(c, cx - r, cy - r - 1, 2 * r + 1, 2 * r + 3, ol);
  P(c, cx - r - 1, cy - r, 2 * r + 3, 2 * r + 1, ol);
  P(c, cx - r + 1, cy - r, 2 * r - 1, 2 * r + 1, col);
  P(c, cx - r, cy - r + 1, 2 * r + 1, 2 * r - 1, col);
  P(c, cx - r + 1, cy - r + 1, r, Math.max(1, r - 1), shade(col, 0.2));
  P(c, cx - r + 2, cy - r + 1, 2, 1, shade(col, 0.4));
  P(c, cx, cy + r - 2, r, 2, shade(col, -0.18));
  P(c, cx + r - 2, cy, 2, r - 1, shade(col, -0.18));
}
export function drawTree(c, cx, by, v) {
  const kind = v % 12;
  c.fillStyle = 'rgba(20,40,10,0.28)';
  c.fillRect(cx - 5, by - 2, 11, 3); c.fillRect(cx - 3, by - 3, 7, 5);
  if (kind === 6 || kind === 7) { // pine
    P(c, cx - 1, by - 4, 3, 4, '#6b4429');
    const g = kind === 6 ? '#2f7a45' : '#3a8a4f';
    for (let t = 0; t < 3; t++) {
      const w = 11 - t * 3, y = by - 7 - t * 4;
      P(c, cx - (w >> 1) - 1, y - 1, w + 2, 5, OLT);
      P(c, cx - (w >> 1), y, w, 3, g);
      P(c, cx - (w >> 1), y, w >> 1, 1, shade(g, 0.25));
    }
    P(c, cx - 1, by - 19, 3, 2, OLT); P(c, cx, by - 18, 1, 1, shade(g, 0.3));
    return;
  }
  P(c, cx - 1, by - 6, 3, 6, '#7a4f31'); P(c, cx + 1, by - 6, 1, 6, '#5e3b24');
  let col = TREE_COLS[v % TREE_COLS.length];
  if (kind === 8) col = '#f2a7c3';        // blossom
  if (kind === 9) col = '#e69a3a';        // autumn
  blob(c, cx, by - 11, 6, col, kind === 8 ? '#a8587a' : kind === 9 ? '#8a5020' : OLT);
  if (kind === 8) { P(c, cx - 3, by - 13, 1, 1, '#fff'); P(c, cx + 2, by - 10, 1, 1, '#fff'); P(c, cx - 1, by - 8, 1, 1, '#fff'); }
  if (kind === 10) { P(c, cx - 3, by - 12, 2, 2, '#e8453c'); P(c, cx + 2, by - 9, 2, 2, '#e8453c'); P(c, cx + 1, by - 14, 2, 2, '#e8453c'); }
}
export function bush(c, x, y, col = '#4f9e3a') {
  P(c, x - 1, y - 3, 6, 5, OLT); P(c, x - 2, y - 2, 8, 3, OLT);
  P(c, x, y - 2, 4, 3, col); P(c, x - 1, y - 1, 6, 1, col); P(c, x, y - 2, 2, 1, shade(col, 0.25));
}
function flowers(c, x, y, r) {
  const cols = ['#ff6b8a', '#ffd23f', '#ffffff', '#b78cff', '#ff9f43'];
  for (let k = 0; k < 3; k++) P(c, x + ((r() * 5) | 0), y + ((r() * 3) | 0), 1, 1, pk(cols, r));
}

// ---------------------------------------------------------------- building helpers
function makeS(c, l, W, H, top, r) { return { c, l, W, H, top, bot: top + H, r, stacks: [], beacons: [], lit: false, fountains: [] }; }

function win(S, x, y, ww, wh, o = {}) {
  const c = S.c;
  P(c, x, y, ww, wh, o.glass || GLASS);
  P(c, x, y, ww, 1, o.hi || GLASS_HI);
  if (ww > 2) P(c, x + ww - 1, y + 1, 1, wh - 1, o.lo || GLASS_LO);
  if (S.r() < (o.lit === undefined ? 0.6 : o.lit)) { P(S.l, x, y, ww, wh, o.litCol || LIT); S.lit = true; }
}
function winGrid(S, x, w, yTop, yBot, o = {}) {
  const ww = o.ww || 3, wh = o.wh || 4, gx = o.gx === undefined ? 2 : o.gx, gy = o.gy === undefined ? 3 : o.gy;
  const cols = Math.max(1, Math.floor((w - 2 + gx) / (ww + gx)));
  const tw = cols * ww + (cols - 1) * gx;
  const sx = x + Math.round((w - tw) / 2);
  for (let y = yTop; y + wh <= yBot; y += wh + gy)
    for (let k = 0; k < cols; k++) {
      if (o.skip && o.skip(k, y)) continue;
      win(S, sx + k * (ww + gx), y, ww, wh, o);
      if (o.sill) P(S.c, sx + k * (ww + gx), y + wh, ww, 1, o.sill);
      if (o.boxes && S.r() < 0.4) { P(S.c, sx + k * (ww + gx), y + wh, ww, 1, '#6b4a2f'); P(S.c, sx + k * (ww + gx) + (S.r() * ww | 0), y + wh - 1, 1, 1, pk(['#ff6b8a', '#ffd23f', '#ff9f43'], S.r)); }
    }
  return { cols, sx };
}
function brickTex(c, x, y, w, h, col, r) {
  const m = shade(col, -0.14);
  for (let yy = y + 2; yy < y + h - 1; yy += 3) {
    P(c, x + 1, yy, w - 2, 1, m);
    for (let xx = x + 1 + ((yy / 3) & 1) * 2; xx < x + w - 1; xx += 4) P(c, xx, yy - 2, 1, 2, m);
  }
  for (let k = 0; k < (w * h) / 30; k++) P(c, x + 1 + ((r() * (w - 2)) | 0), y + ((r() * h) | 0), 1, 1, shade(col, r() < 0.5 ? 0.1 : -0.2));
}
function shadowR(c, x, b, w, d) {
  c.fillStyle = 'rgba(40,30,60,0.22)';
  c.fillRect(x + w, b - d + 2, 3, d - 1);
  c.fillRect(x + 2, b, w, 1);
}
function roofFlat(S, x, top, w, d, col, details = true) {
  const c = S.c, r = S.r;
  P(c, x, top, w, d, col);
  for (let k = 0; k < (w * d) / 10; k++) P(c, x + 1 + ((r() * (w - 2)) | 0), top + 1 + ((r() * (d - 2)) | 0), 1, 1, shade(col, r() < 0.5 ? 0.08 : -0.08));
  P(c, x, top, w, 1, shade(col, 0.3)); P(c, x, top, 1, d, shade(col, 0.15)); P(c, x + w - 1, top, 1, d, shade(col, -0.2));
  P(c, x + 1, top + d - 1, w - 2, 1, shade(col, -0.25));
  outline(c, x, top, w, d);
  if (details && w >= 10 && d >= 6) {
    const n = 1 + ((r() * Math.min(3, w / 10)) | 0);
    for (let k = 0; k < n; k++) {
      const ax = x + 2 + ((r() * (w - 7)) | 0), ay = top + 2 + ((r() * Math.max(1, d - 5)) | 0);
      P(c, ax, ay, 4, 3, '#9aa3ad'); P(c, ax, ay, 4, 1, '#c3cbd3'); P(c, ax + 1, ay + 1, 2, 1, '#6b7580');
    }
  }
}
function roofGable(S, x, top, w, d, col) {
  const c = S.c;
  const half = Math.max(1, (d + 1) >> 1);
  P(c, x - 1, top, w + 2, d + 1, col);
  P(c, x - 1, top, w + 2, half, shade(col, 0.14));
  for (let yy = top + 2; yy < top + d; yy += 2) P(c, x, yy, w, 1, shade(col, yy < top + half ? 0.04 : -0.1));
  P(c, x - 1, top + half, w + 2, 1, shade(col, -0.2));
  P(c, x - 1, top + d, w + 2, 1, shade(col, -0.4));
  outline(c, x - 2, top - 1, w + 4, d + 3);
  c.fillStyle = 'rgba(0,0,0,0.22)'; c.fillRect(x, top + d + 2, w, 1);
}
function roofSaw(S, x, top, w, d, col) {
  const c = S.c;
  P(c, x, top, w, d, col);
  for (let xx = x + 1; xx < x + w - 1; xx += 6) {
    P(c, xx, top + 1, 3, d - 2, shade(col, 0.22));
    P(c, xx + 3, top + 1, 1, d - 2, GLASS);
    P(c, xx + 4, top + 1, 2, d - 2, shade(col, -0.18));
  }
  outline(c, x, top, w, d);
}
function roofArch(S, x, top, w, d, col) {
  const c = S.c;
  P(c, x, top, w, d, col);
  const m = top + (d >> 1);
  P(c, x, m - 1, w, 2, shade(col, 0.3));
  P(c, x, top, w, 1, shade(col, -0.1));
  P(c, x, top + d - 2, w, 2, shade(col, -0.25));
  for (let xx = x + 2; xx < x + w - 1; xx += 3) P(c, xx, top + 1, 1, d - 2, shade(col, -0.12));
  outline(c, x, top, w, d);
}
function wall(S, x, b, w, h, col, o = {}) {
  const c = S.c;
  P(c, x, b - h, w, h, col);
  if (o.brick) brickTex(c, x, b - h, w, h, col, S.r);
  if (o.corr) for (let xx = x + 1; xx < x + w - 1; xx += 2) P(c, xx, b - h, 1, h, shade(col, -0.13));
  P(c, x, b - h, 1, h, shade(col, 0.18));
  P(c, x + w - 1, b - h, 1, h, shade(col, -0.22));
  P(c, x, b - 2, w, 2, shade(col, -0.3));
  P(c, x, b - h, 1, h, OL); P(c, x + w - 1, b - h, 1, h, OL); P(c, x, b - 1, w, 1, OL);
}
function box(S, o) {
  const { x, b, w, h, d } = o;
  const top = b - h - d;
  shadowR(S.c, x, b, w, d);
  wall(S, x, b, w, h, o.wall, o);
  const st = o.roofStyle || 'flat';
  if (st === 'gable') roofGable(S, x, top, w, d, o.roof);
  else if (st === 'saw') roofSaw(S, x, top, w, d, o.roof);
  else if (st === 'arch') roofArch(S, x, top, w, d, o.roof);
  else roofFlat(S, x, top, w, d, o.roof, o.details !== false);
  return top;
}
function door(S, x, b, w = 3, h = 5, col) {
  const c = S.c; col = col || pk(DOORS, S.r);
  P(c, x - 1, b - h - 1, w + 2, h + 1, OL);
  P(c, x, b - h, w, h, col);
  P(c, x, b - h, w, 1, shade(col, 0.3));
  P(c, x + w - 1, b - (h >> 1) - 1, 1, 1, '#f4d03f');
  P(c, x - 1, b, w + 2, 1, '#a39e95');
}
function awning(S, x, y, w, cols) {
  const c = S.c;
  for (let xx = 0; xx < w; xx++) P(c, x + xx, y, 1, 3, ((xx >> 1) & 1) ? cols[1] : cols[0]);
  P(c, x, y, w, 1, shade(cols[0], 0.2));
  for (let xx = 0; xx < w; xx += 2) P(c, x + xx, y + 3, 1, 1, cols[0]);
  outline(c, x - 1, y - 1, w + 2, 5);
  c.fillStyle = 'rgba(0,0,0,0.2)'; c.fillRect(x, y + 4, w, 1);
}
function sign(S, x, y, w, col) {
  const c = S.c;
  P(c, x, y, w, 4, OL); P(c, x + 1, y + 1, w - 2, 2, col);
  for (let xx = x + 2; xx < x + w - 2; xx += 2) if (S.r() < 0.75) P(c, xx, y + 1 + ((S.r() * 2) | 0), 1, 1, '#fff');
  P(S.l, x + 1, y + 1, w - 2, 2, shade(col, 0.4)); S.lit = true;
}
function stack(S, x, baseY, h, col = '#b5543c', w = 4) {
  const c = S.c;
  P(c, x - 1, baseY - h - 1, w + 2, h + 1, OL);
  P(c, x, baseY - h, w, h, col);
  P(c, x, baseY - h, 1, h, shade(col, 0.2));
  P(c, x + w - 1, baseY - h, 1, h, shade(col, -0.25));
  for (let k = 0; k < 2; k++) P(c, x, baseY - h + 2 + k * 4, w, 2, '#f2efe8');
  P(c, x - 1, baseY - h - 1, w + 2, 2, '#4a4048');
  S.stacks.push({ x: x + w / 2, y: baseY - h - 2 });
}
function silo(S, x, b, w, h, col) {
  const c = S.c;
  P(c, x - 1, b - h - 3, w + 2, h + 4, OL);
  P(c, x, b - h, w, h, col);
  P(c, x + 1, b - h - 2, w - 2, 2, shade(col, 0.25));
  P(c, x, b - h - 1, w, 1, shade(col, 0.15));
  P(c, x + 1, b - h, 1, h, shade(col, 0.3));
  P(c, x + w - 2, b - h, 1, h, shade(col, -0.25));
  for (let yy = b - h + 4; yy < b - 1; yy += 5) P(c, x, yy, w, 1, shade(col, -0.15));
  // ladder
  P(c, x + w - 3, b - h, 1, h, '#4a4048');
}
function crate(S, x, y) { const c = S.c; P(c, x, y, 4, 4, OL); P(c, x + 1, y + 1, 2, 2, '#c08a52'); P(c, x + 1, y + 1, 2, 1, '#d8a46a'); }
function barrel(S, x, y) { const c = S.c, col = pk(['#d84b3d', '#3d7fd8', '#3e9a5e', '#f0b03a'], S.r); P(c, x, y, 3, 4, OL); P(c, x, y + 1, 3, 2, col); P(c, x + 1, y, 1, 1, shade(col, 0.3)); }

// ---------------------------------------------------------------- yards
function yardGrass(S, mow = true) {
  const c = S.c, r = S.r;
  P(c, 0, S.top, S.W, S.H, '#7cc451');
  if (mow) for (let y = 0; y < S.H; y += 4) P(c, 0, S.top + y, S.W, 2, '#82ca57');
  for (let k = 0; k < (S.W * S.H) / 24; k++) P(c, (r() * S.W) | 0, S.top + ((r() * S.H) | 0), 1, 1, r() < 0.5 ? '#6ab443' : '#93d466');
}
function yardPave(S, col = '#d3cabb') {
  const c = S.c;
  P(c, 0, S.top, S.W, S.H, col);
  for (let y = 0; y < S.H; y += 4) P(c, 0, S.top + y, S.W, 1, shade(col, -0.06));
  for (let x = 0; x < S.W; x += 4) P(c, x, S.top, 1, S.H, shade(col, -0.06));
}
function yardConcrete(S, hazard = true) {
  const c = S.c, r = S.r;
  P(c, 0, S.top, S.W, S.H, '#a9a69e');
  for (let k = 0; k < (S.W * S.H) / 20; k++) P(c, (r() * S.W) | 0, S.top + ((r() * S.H) | 0), 1, 1, r() < 0.5 ? '#9d9a92' : '#b5b2aa');
  for (let k = 0; k < 2; k++) { const x = (r() * (S.W - 4)) | 0, y = S.top + ((r() * (S.H - 3)) | 0); c.fillStyle = 'rgba(40,40,50,0.18)'; c.fillRect(x, y, 4, 2); }
  if (hazard) for (let x = 0; x < S.W; x++) { const col = ((x >> 1) & 1) ? '#f2c230' : '#2b2b30'; P(c, x, S.bot - 1, 1, 1, col); P(c, x, S.top, 1, 1, col); }
}
function fence(S, y, gapX = -10) {
  const c = S.c;
  P(c, 0, y + 1, S.W, 1, '#e6dfd2');
  for (let x = 0; x < S.W; x += 2) if (Math.abs(x - gapX) > 2) P(c, x, y, 1, 3, '#f7f3ea');
}

// ---------------------------------------------------------------- waterfront
function umbrella(S, x, y) {
  const c = S.c, col = pk(['#e0564f', '#3f86e0', '#f0a33a', '#3fae7c', '#de5c9a'], S.r);
  c.fillStyle = 'rgba(40,30,60,0.18)'; c.fillRect(x - 2, y + 1, 6, 1);
  P(c, x, y - 5, 1, 6, '#6b4429');
  P(c, x - 4, y - 8, 9, 3, OL); P(c, x - 3, y - 7, 7, 1, col); P(c, x - 2, y - 8, 5, 1, col);
  P(c, x - 1, y - 7, 1, 1, '#fff'); P(c, x + 1, y - 7, 1, 1, '#fff');
  P(c, x + 2, y - 1, 4, 2, pk(['#ffd23f', '#7fd4ff', '#ff9ec4'], S.r)); P(c, x + 2, y - 1, 4, 1, '#fff');
}
// Lots touching water get a little beach (and a pool for homes) and a seaside colour scheme.
function shore(S, L) {
  const wf = L.wf; if (!wf || (L.k !== 'R' && L.k !== 'C')) return;
  const c = S.c, SAND = '#f1dfa6', WET = '#d9c48a';
  S.sea = true;
  if (wf & 8) { P(c, 0, S.top, 4, S.H, SAND); P(c, 0, S.top, 1, S.H, WET); }
  if (wf & 2) { P(c, S.W - 4, S.top, 4, S.H, SAND); P(c, S.W - 1, S.top, 1, S.H, WET); }
  if (wf & 1) { P(c, 0, S.top, S.W, 4, SAND); P(c, 0, S.top, S.W, 1, WET); }
  if (wf & 4) {
    P(c, 0, S.bot - 7, S.W, 7, SAND); P(c, 0, S.bot - 1, S.W, 1, WET);
    for (let k = 0; k < 6; k++) P(c, (S.r() * S.W) | 0, S.bot - 6 + ((S.r() * 5) | 0), 1, 1, '#e2cd8e');
    umbrella(S, 4 + ((S.r() * Math.max(1, S.W - 12)) | 0), S.bot - 2);
    if (S.W >= 32) umbrella(S, S.W - 8, S.bot - 3);
    S.bot -= 7;
  } else if (wf & 1) umbrella(S, 4 + ((S.r() * Math.max(1, S.W - 10)) | 0), S.top + 6);
  else umbrella(S, wf & 8 ? 3 : S.W - 4, S.top + 8);
  // private pool for waterfront homes with some room
  if (L.k === 'R' && (L.w > 1 || L.h > 1)) {
    const px = wf & 8 ? 6 : 2, py = S.top + (wf & 1 ? 6 : 2);
    P(c, px - 1, py - 1, 10, 7, '#e8e2d6'); P(c, px, py, 8, 5, '#4fb8e6'); P(c, px, py, 8, 1, '#a8e6ff'); P(c, px + 5, py + 3, 2, 1, '#a8e6ff');
  }
}

// ---------------------------------------------------------------- zone building painters
function dFor(H) { return clamp(H - 10, 6, 26); }

function paintR(S, L) {
  const c = S.c, r = S.r, W = S.W, H = S.H;
  if (L.lv === 1) {
    yardGrass(S); shore(S, L);
    const n = L.w === 1 ? 1 : L.w === 2 ? (r() < 0.5 ? 1 : 2) : (r() < 0.5 ? 2 : 3);
    const slot = W / n;
    let doorX = -10;
    for (let i = 0; i < n; i++) {
      const hw = Math.min(Math.floor(slot) - 3, 11 + ((r() * 3) | 0) + (n === 1 ? (L.w - 1) * 8 : 0));
      const hx = Math.round(i * slot + (slot - hw) / 2);
      const b = S.bot - 4 - (L.h > 1 ? (r() * (H - 26)) | 0 : 0);
      const h = 8 + ((r() * 2) | 0), d = Math.min(12, 7 + (L.h - 1) * 3 + ((r() * 2) | 0));
      const roof = S.sea ? pk(['#3f86e0', '#4cb8c9', '#2f9e9a', '#5aa6e6'], r) : pk(ROOFS, r);
      const top = b - h - d;
      shadowR(c, hx, b, hw, d);
      wall(S, hx, b, hw, h, S.sea ? pk(['#fbfaf5', '#eef7ff', '#fff4e0'], r) : pk(WALLS, r));
      const dx = hx + (hw >> 1) - 1;
      door(S, dx, b - 1, 3, 5);
      if (i === 0) doorX = dx + 1;
      win(S, hx + 2, b - 7, 2, 3, { lit: 0.5 }); win(S, hx + hw - 4, b - 7, 2, 3, { lit: 0.5 });
      if (hw > 16) { win(S, hx + 5, b - 7, 2, 3); win(S, hx + hw - 7, b - 7, 2, 3); }
      roofGable(S, hx, top, hw, d, roof);
      P(c, hx + hw - 5, top - 3, 3, 4, OL); P(c, hx + hw - 4, top - 2, 1, 3, '#b5543c');
      // path
      P(c, dx, b, 3, S.bot - b, '#d9c9a3');
      if (r() < 0.7) bush(c, hx - 1 + (r() < 0.5 ? 0 : hw - 4), b + 2, pk(['#4f9e3a', '#62b146', '#3f8f3a'], r));
      if (r() < 0.6) flowers(c, hx + 1, b + 1, r);
    }
    fence(S, S.bot - 3, doorX);
    if (L.h > 1 && r() < 0.8) drawTree(c, 4 + ((r() * (W - 8)) | 0), S.top + 12, (r() * 255) | 0);
    return;
  }
  if (L.lv === 2) {
    yardGrass(S); shore(S, L);
    const x = 1, w = W - 2, b = S.bot - 3, h = 18, d = dFor(H);
    const brick = r() < 0.55;
    const col = brick ? pk(BRICK, r) : pk(PASTEL, r);
    const top = box(S, { x, b, w, h, d, wall: col, roof: pk(['#6f5e6f', '#5d6b7a', '#7a5a4a', '#5a6a5a'], r), brick });
    const units = Math.max(1, Math.round(w / 9));
    const uw = w / units;
    for (let u = 0; u < units; u++) {
      const ux = Math.round(x + u * uw);
      door(S, ux + 2, b - 1, 3, 6);
      win(S, ux + Math.round(uw) - 5, b - 8, 3, 4, { lit: 0.6 });
      win(S, ux + 2, b - 16, 3, 4); win(S, ux + Math.round(uw) - 5, b - 16, 3, 4);
      P(c, ux + 1, b - 11, Math.round(uw) - 1, 1, shade(col, 0.25));
      if (u > 0) P(c, ux, b - h, 1, h, shade(col, -0.25));
      if (r() < 0.6) P(c, ux + Math.round(uw) - 5, b - 12, 3, 1, '#ff6b8a');
      // chimney on roof
      if (r() < 0.6) { P(c, ux + 3, top - 2, 3, 4, OL); P(c, ux + 4, top - 1, 1, 3, '#a8513f'); }
    }
    if (d > 12) { for (let k = 0; k < units; k++) if (r() < 0.5) bush(c, 3 + ((r() * (w - 6)) | 0), top + 4 + ((r() * (d - 8)) | 0)); }
    return;
  }
  if (L.lv === 3) {
    yardGrass(S); shore(S, L);
    const x = 1, w = W - 2, b = S.bot - 3, h = 22 + ((r() * 7) | 0), d = dFor(H);
    const col = r() < 0.5 ? pk(BRICK, r) : pk(['#e8d5b5', '#e9c6b0', '#cfe0d6', '#d7d0e8', '#f0dca0'], r);
    const top = box(S, { x, b, w, h, d, wall: col, roof: '#8d8f96', brick: r() < 0.5 });
    const g = winGrid(S, x, w, b - h + 3, b - 8, { ww: 3, wh: 4, gx: 2, gy: 3, lit: 0.55, sill: shade(col, 0.3) });
    // balconies
    for (let y = b - h + 8; y < b - 9; y += 14) P(c, x + 1, y, w - 2, 1, '#4a4048');
    door(S, x + (w >> 1) - 2, b - 1, 4, 6, '#5a4a3a');
    P(c, x + (w >> 1) - 4, b - 8, 8, 2, pk(['#e04f4f', '#3e9a5e', '#3f6fc4'], r)); outline(c, x + (w >> 1) - 5, b - 9, 10, 4);
    // water tower (industrial touch)
    if (w >= 12 && r() < 0.4) {
      const tx = x + 2 + ((r() * (w - 10)) | 0), ty = top + 2;
      P(c, tx, ty - 6, 1, 7, '#4a4048'); P(c, tx + 5, ty - 6, 1, 7, '#4a4048');
      P(c, tx - 1, ty - 12, 8, 7, OL); P(c, tx, ty - 11, 6, 5, '#9c6a43'); P(c, tx, ty - 11, 6, 1, '#b98557'); P(c, tx, ty - 8, 6, 1, '#6b4a2f');
      P(c, tx - 1, ty - 14, 8, 2, OL); P(c, tx, ty - 14, 6, 1, '#7a5a40');
    }
    return;
  }
  // level 4 tower
  yardGrass(S, false); shore(S, L);
  P(c, 0, S.bot - 4, W, 4, '#cfc6b6');
  const x = 1, w = W - 2, b = S.bot - 3, h = 36 + ((r() * 11) | 0), d = dFor(H);
  const col = pk(['#e9e4dc', '#d9dee6', '#cbd6dc', '#efe2cc'], r);
  const top = box(S, { x, b, w, h, d, wall: col, roof: '#7d8a8f', details: false });
  winGrid(S, x, w, b - h + 3, b - 8, { ww: 2, wh: 4, gx: 1, gy: 2, lit: 0.6, glass: '#6fb4dc' });
  for (let y = b - h + 10; y < b - 8; y += 12) P(c, x + 1, y, w - 2, 1, shade(col, -0.2));
  door(S, x + (w >> 1) - 2, b - 1, 4, 6, '#3d4a5a');
  // rooftop garden
  if (r() < 0.6) { P(c, x + 2, top + 2, w - 4, d - 4, '#6db33f'); bush(c, x + 4, top + 5); if (w > 14) bush(c, x + w - 8, top + d - 3); }
  else { P(c, x + 3, top + 2, w - 6, d - 4, '#5d6a70'); P(c, x + (w >> 1) - 2, top + (d >> 1) - 1, 4, 1, '#f2efe8'); }
  P(c, x + w - 4, top - 8, 1, 8, '#4a4048'); S.beacons.push({ x: x + w - 4, y: top - 9 });
}

function paintC(S, L) {
  const c = S.c, r = S.r, W = S.W, H = S.H;
  if (L.lv === 1) {
    yardPave(S); shore(S, L);
    const x = 1, w = W - 2, b = S.bot - 2, h = 15, d = Math.min(dFor(H), 12);
    const col = r() < 0.4 ? pk(BRICK, r) : pk(PASTEL, r);
    box(S, { x, b, w, h, d, wall: col, roof: '#8d8f96', brick: r() < 0.4 });
    const n = Math.max(1, Math.round(w / 14));
    const sw = w / n;
    for (let i = 0; i < n; i++) {
      const sx = Math.round(x + i * sw) + 1, sww = Math.round(sw) - 2;
      sign(S, sx + 1, b - h + 1, sww - 2, pk(['#e04f4f', '#3f6fc4', '#3e9a5e', '#8a62d6', '#f08a3c', '#d0548f'], r));
      awning(S, sx + 1, b - 10, sww - 2, pk(AWN, r));
      P(c, sx + 1, b - 6, sww - 2, 4, GLASS); P(c, sx + 1, b - 6, sww - 2, 1, GLASS_HI);
      P(S.l, sx + 1, b - 6, sww - 2, 4, LIT); S.lit = true;
      door(S, sx + (sww >> 1) - 1, b - 1, 3, 5, '#4a3a30');
      if (r() < 0.6) { P(c, sx, b + 1, 2, 2, '#3e9a5e'); }
    }
    return;
  }
  if (L.lv === 2) {
    yardPave(S); shore(S, L);
    const x = 1, w = W - 2, b = S.bot - 2, h = 24, d = dFor(H);
    const col = pk(['#f0d8a8', '#e8c4c4', '#c8dcef', '#d8ecc8', '#f2e6d0'], r);
    const top = box(S, { x, b, w, h, d, wall: col, roof: '#7f8389' });
    const n = Math.max(1, Math.round(w / 14)), sw = w / n;
    for (let i = 0; i < n; i++) {
      const sx = Math.round(x + i * sw) + 1, sww = Math.round(sw) - 2;
      awning(S, sx + 1, b - 11, sww - 2, pk(AWN, r));
      P(c, sx + 1, b - 7, sww - 2, 5, GLASS); P(c, sx + 1, b - 7, sww - 2, 1, GLASS_HI);
      P(S.l, sx + 1, b - 7, sww - 2, 5, LIT); S.lit = true;
      door(S, sx + (sww >> 1) - 1, b - 1, 3, 5, '#4a3a30');
    }
    winGrid(S, x, w, b - h + 3, b - 14, { ww: 4, wh: 4, gx: 3, gy: 2 });
    // rooftop billboard
    if (w >= 12 && r() < 0.5) {
      const bw = Math.min(w - 4, 18), bx = x + ((w - bw) >> 1), by = top - 8;
      P(c, bx + 2, by + 6, 1, 4, '#4a4048'); P(c, bx + bw - 3, by + 6, 1, 4, '#4a4048');
      P(c, bx - 1, by - 1, bw + 2, 8, OL);
      const bg = pk(['#ffe066', '#7fd4ff', '#ff9ec4', '#b7f08a'], r);
      P(c, bx, by, bw, 6, bg);
      const motif = (r() * 3) | 0;
      if (motif === 0) { P(c, bx + 3, by + 1, 5, 4, '#e8853a'); P(c, bx + 3, by + 2, 5, 1, '#5a3a1a'); P(c, bx + 3, by + 3, 5, 1, '#62b146'); }
      else if (motif === 1) { P(c, bx + 3, by + 1, 4, 4, '#ffd23f'); P(c, bx + 4, by + 2, 1, 1, OL); P(c, bx + 6, by + 2, 1, 1, OL); P(c, bx + 4, by + 4, 3, 1, OL); }
      else { P(c, bx + 3, by + 2, 6, 2, '#e04f4f'); P(c, bx + 5, by + 1, 2, 1, '#e04f4f'); }
      for (let xx = bx + 10; xx < bx + bw - 1; xx += 2) P(c, xx, by + 2, 1, 2, OL);
      P(S.l, bx, by, bw, 6, shade(bg, 0.3));
    }
    return;
  }
  if (L.lv === 3) {
    yardPave(S, '#cdd2d6'); shore(S, L);
    const x = 1, w = W - 2, b = S.bot - 2, h = 28 + ((r() * 7) | 0), d = dFor(H);
    const gcol = pk(['#6fb7de', '#78c6c0', '#8fb0d8', '#9bc7a8'], r);
    const top = box(S, { x, b, w, h, d, wall: gcol, roof: '#7f8389' });
    for (let xx = x + 3; xx < x + w - 2; xx += 4) P(c, xx, b - h + 1, 1, h - 8, shade(gcol, -0.2));
    for (let yy = b - h + 4; yy < b - 7; yy += 5) { P(c, x + 1, yy, w - 2, 1, shade(gcol, 0.35)); if (S.r() < 0.7) { P(S.l, x + 2, yy + 1, w - 4, 3, 'rgba(255,220,130,0.8)'); S.lit = true; } }
    P(c, x + 1, b - 7, w - 2, 5, '#4a5560'); P(c, x + (w >> 1) - 2, b - 6, 4, 4, '#cdeeff'); P(S.l, x + (w >> 1) - 2, b - 6, 4, 4, LIT);
    P(c, x + 2, top + 2, 5, 3, '#9aa3ad');
    return;
  }
  // level 4 skyscraper
  yardPave(S, '#cdd2d6'); shore(S, L);
  const x = 1, w = W - 2, b = S.bot - 2, h = 46 + ((r() * 13) | 0), d = dFor(H);
  const gcol = pk(['#5aa6d6', '#4fb3b0', '#d6b25a', '#7c8fd8', '#62b8e0'], r);
  const top = box(S, { x, b, w, h, d, wall: gcol, roof: '#6d7378', details: false });
  for (let xx = x + 2; xx < x + w - 2; xx += 3) P(c, xx, b - h + 1, 1, h - 6, shade(gcol, 0.25));
  for (let yy = b - h + 3; yy < b - 7; yy += 4) if (S.r() < 0.75) { P(S.l, x + 1 + ((S.r() * 3) | 0), yy, w - 4, 2, 'rgba(255,225,140,0.85)'); S.lit = true; }
  // reflective sheen
  c.fillStyle = 'rgba(255,255,255,0.18)'; for (let k = 0; k < h; k++) c.fillRect(x + 1 + ((k * 0.25) | 0) % Math.max(1, w - 4), b - h + k, 2, 1);
  // crown
  const cw = Math.max(4, w - 6), cx = x + ((w - cw) >> 1);
  P(c, cx - 1, top - 7, cw + 2, 8, OL); P(c, cx, top - 6, cw, 6, shade(gcol, 0.2)); P(c, cx, top - 6, cw, 1, shade(gcol, 0.45));
  const ax = x + (w >> 1);
  P(c, ax, top - 18, 1, 12, '#4a4048');
  S.beacons.push({ x: ax, y: top - 19 });
  P(c, x + 1, b - 7, w - 2, 5, '#3d4a5a'); P(c, x + (w >> 1) - 2, b - 6, 4, 4, '#cdeeff'); P(S.l, x + (w >> 1) - 2, b - 6, 4, 4, LIT);
}

function paintI(S, L) {
  const c = S.c, r = S.r, W = S.W, H = S.H;
  yardConcrete(S);
  if (L.lv === 1) {
    const bw = W >= 32 ? W - 10 : W - 2, x = 1, b = S.bot - 3, h = 12, d = Math.min(dFor(H), 14);
    const col = pk(STEEL, r);
    box(S, { x, b, w: bw, h, d, wall: col, roof: shade(col, 0.15), corr: true, roofStyle: r() < 0.5 ? 'arch' : 'flat' });
    const dw = Math.min(8, bw - 4), dx = x + ((bw - dw) >> 1);
    for (let xx = 0; xx < dw + 2; xx++) P(c, dx - 1 + xx, b - 10, 1, 1, ((xx >> 1) & 1) ? '#f2c230' : '#2b2b30');
    P(c, dx, b - 9, dw, 8, '#5b6168'); for (let yy = b - 8; yy < b - 1; yy += 2) P(c, dx, yy, dw, 1, '#4a4f56');
    win(S, x + 2, b - 9, 2, 2, { lit: 0.4 });
    if (W >= 32) { crate(S, W - 8, S.bot - 12); crate(S, W - 6, S.bot - 8); barrel(S, W - 8, S.top + 4); barrel(S, W - 4, S.top + 4); }
    else { crate(S, W - 5, S.top + 2); }
    return;
  }
  if (L.lv === 2) {
    const x = 1, w = W - 2, b = S.bot - 3, h = 16, d = dFor(H);
    const col = pk(BRICK, r);
    const top = box(S, { x, b, w, h, d, wall: col, roof: '#7d858c', brick: true, roofStyle: 'saw' });
    winGrid(S, x, w, b - 13, b - 3, { ww: 4, wh: 6, gx: 3, gy: 2, lit: 0.5, glass: '#86c3d8' });
    const dw = 6, dx = x + 2;
    P(c, dx, b - 8, dw, 7, '#5b6168'); for (let yy = b - 7; yy < b - 1; yy += 2) P(c, dx, yy, dw, 1, '#4a4f56');
    stack(S, x + w - 8, top + 4, 14 + ((r() * 6) | 0));
    if (w > 28) stack(S, x + w - 16, top + 4, 11 + ((r() * 5) | 0), '#8d8f96', 3);
    return;
  }
  // level 3 heavy plant
  const x = 1, w = W - 2, b = S.bot - 3, d = dFor(H);
  const sw = Math.max(6, Math.min(9, (w / 4) | 0));
  const nSilo = W >= 32 ? 2 : 1;
  const bx = x + nSilo * (sw + 1) + 1, bw = w - (bx - x);
  const col = pk(STEEL, r);
  const top = box(S, { x: bx, b, w: Math.max(8, bw), h: 18, d, wall: col, roof: '#6d7378', corr: true });
  for (let k = 0; k < nSilo; k++) silo(S, x + 1 + k * (sw + 1), b - 1, sw, 20 + ((r() * 5) | 0), pk(['#c9ced6', '#e2e2da', '#d8c9a8'], r));
  // pipes
  P(c, x + 1, b - 14, bx - x, 2, '#8a8f96'); P(c, x + 1, b - 14, bx - x, 1, '#b3b8be');
  P(c, bx + 2, b - 12, Math.max(4, bw - 4), 1, '#f2c230');
  winGrid(S, bx, Math.max(8, bw), b - 15, b - 4, { ww: 3, wh: 3, gx: 3, gy: 3, lit: 0.6 });
  stack(S, bx + Math.max(8, bw) - 7, top + 4, 20 + ((r() * 6) | 0), '#c4553a');
  if (bw > 16) stack(S, bx + 3, top + 4, 17, '#8d8f96', 3);
  S.beacons.push({ x: bx + Math.max(8, bw) - 5, y: top - 22 });
}

// ---------------------------------------------------------------- specials
function paintSpecial(S, L) {
  const c = S.c, r = S.r, W = S.W, H = S.H;
  switch (L.k) {
    case 'park': {
      yardGrass(S, false);
      const v = L.v % 3;
      P(c, 7, S.top, 2, 16, '#e3d3a8'); P(c, 0, S.top + 7, 16, 2, '#e3d3a8');
      if (v === 0) { drawTree(c, 4, S.top + 7, 3); P(c, 10, S.top + 11, 4, 1, '#8a5a3a'); P(c, 10, S.top + 12, 1, 1, '#5a3a2a'); P(c, 13, S.top + 12, 1, 1, '#5a3a2a'); flowers(c, 10, S.top + 2, r); }
      else if (v === 1) { P(c, 2, S.top + 2, 5, 4, '#4f9ee0'); P(c, 2, S.top + 2, 5, 1, '#8fd0f0'); outline(c, 1, S.top + 1, 7, 6, '#5a7a4a'); drawTree(c, 12, S.top + 15, 8); flowers(c, 2, S.top + 11, r); }
      else { P(c, 2, S.top + 2, 1, 5, '#e04f4f'); P(c, 5, S.top + 2, 1, 5, '#e04f4f'); P(c, 2, S.top + 2, 4, 1, '#e04f4f'); P(c, 3, S.top + 4, 2, 1, '#ffd23f'); P(c, 10, S.top + 10, 4, 4, '#e8d08a'); outline(c, 9, S.top + 9, 6, 6, '#b8a060'); drawTree(c, 12, S.top + 7, 7); }
      return;
    }
    case 'plaza': {
      yardGrass(S, false);
      P(c, 3, S.top + 3, W - 6, H - 6, '#e3d6bd');
      for (let y = 4; y < H - 4; y += 3) P(c, 3, S.top + y, W - 6, 1, '#d6c8ac');
      P(c, 10, S.top + 10, 12, 12, '#9aa3ad'); P(c, 11, S.top + 11, 10, 10, '#5aaee6'); P(c, 11, S.top + 11, 10, 2, '#9fd8f6');
      outline(c, 9, S.top + 9, 14, 14);
      P(c, 15, S.top + 13, 2, 6, '#c9ced6');
      S.fountains.push({ x: 16, y: S.top + 13 });
      for (const [tx, ty] of [[3, 6], [W - 4, 6], [3, H - 1], [W - 4, H - 1]]) drawTree(c, tx, S.top + ty, 8 + ((r() * 3) | 0));
      P(c, 12, S.bot - 5, 6, 1, '#8a5a3a');
      return;
    }
    case 'police': case 'fire': case 'school': {
      yardPave(S);
      const x = 2, w = W - 4, b = S.bot - 5, h = L.k === 'school' ? 18 : 17, d = 10;
      const wallC = L.k === 'police' ? '#d7e3f2' : L.k === 'fire' ? '#c0503c' : '#f0c25a';
      const roofC = L.k === 'police' ? '#3f6fc4' : L.k === 'fire' ? '#7d858c' : '#c4553a';
      const top = box(S, { x, b, w, h, d, wall: wallC, roof: roofC, brick: L.k !== 'police', roofStyle: L.k === 'school' ? 'gable' : 'flat', details: false });
      if (L.k === 'fire') {
        for (let k = 0; k < 2; k++) { const gx = x + 3 + k * 12; P(c, gx - 1, b - 11, 10, 10, OL); P(c, gx, b - 10, 8, 9, k === 0 ? '#d8352a' : '#6b7178'); if (k === 0) { P(c, gx + 1, b - 8, 6, 2, '#cdeeff'); P(c, gx, b - 3, 8, 1, '#f2efe8'); } else for (let yy = b - 9; yy < b - 1; yy += 2) P(c, gx, yy, 8, 1, '#5b6168'); }
        // bell tower
        P(c, x + w - 8, top - 8, 7, 9, OL); P(c, x + w - 7, top - 7, 5, 7, '#c0503c'); P(c, x + w - 6, top - 5, 3, 3, '#f2c230');
        // dalmatian
        P(c, 14, S.bot - 4, 4, 2, '#fff'); P(c, 17, S.bot - 5, 2, 2, '#fff'); P(c, 15, S.bot - 4, 1, 1, '#222'); P(c, 18, S.bot - 5, 1, 1, '#222'); P(c, 14, S.bot - 2, 1, 1, '#222'); P(c, 17, S.bot - 2, 1, 1, '#222');
      } else if (L.k === 'police') {
        winGrid(S, x, w, b - h + 3, b - 8, { ww: 3, wh: 3, gx: 3, gy: 2 });
        door(S, x + (w >> 1) - 2, b - 1, 4, 6, '#2c3e66');
        P(c, x + (w >> 1) - 3, b - h + 1, 6, 4, '#ffd23f'); P(c, x + (w >> 1) - 1, b - h + 2, 2, 2, '#3f6fc4');
        // police car
        P(c, 3, S.bot - 4, 9, 4, '#f7f7f2'); P(c, 3, S.bot - 4, 2, 4, '#222'); P(c, 10, S.bot - 4, 2, 4, '#222'); P(c, 7, S.bot - 3, 1, 1, '#e33'); P(c, 7, S.bot - 2, 1, 1, '#36f');
        S.beacons.push({ x: 7, y: S.bot - 4, col: 'police' });
      } else {
        winGrid(S, x, w, b - h + 3, b - 7, { ww: 3, wh: 4, gx: 2, gy: 3, lit: 0.4 });
        door(S, x + (w >> 1) - 2, b - 1, 4, 6, '#3f6fc4');
        P(c, x + (w >> 1) - 2, top - 3, 5, 5, OL); P(c, x + (w >> 1) - 1, top - 2, 3, 3, '#fff'); P(c, x + (w >> 1), top - 2, 1, 2, OL);
        // flag
        P(c, W - 3, S.top + 1, 1, 14, '#9aa3ad'); P(c, W - 8, S.top + 1, 5, 3, '#e04f4f'); P(c, W - 8, S.top + 2, 5, 1, '#fff');
        // school bus
        P(c, 2, S.bot - 4, 12, 4, '#f2b632'); for (let k = 0; k < 4; k++) P(c, 4 + k * 2, S.bot - 4, 1, 1, '#2b3550');
      }
      return;
    }
    case 'coal': {
      yardConcrete(S);
      P(c, 3, S.bot - 10, 10, 7, '#2b2b30'); P(c, 5, S.bot - 12, 6, 3, '#2b2b30'); P(c, 6, S.bot - 12, 2, 1, '#4a4a55');
      const x = 15, w = W - 17, b = S.bot - 3, h = 20, d = 16;
      const top = box(S, { x, b, w, h, d, wall: '#b5543c', roof: '#6d7378', brick: true });
      winGrid(S, x, w, b - 17, b - 4, { ww: 3, wh: 6, gx: 2, gy: 2, lit: 0.8, glass: '#86c3d8' });
      stack(S, x + 4, top + 6, 34, '#c9ced6', 5);
      stack(S, x + w - 10, top + 6, 40, '#c9ced6', 5);
      P(c, 8, S.bot - 14, 1, 10, '#8a8f96'); P(c, 8, S.bot - 14, 10, 1, '#8a8f96');
      S.beacons.push({ x: x + w - 8, y: top - 36 });
      return;
    }
    case 'solar': {
      P(c, 0, S.top, W, H, '#b9b2a2');
      for (let k = 0; k < 40; k++) P(c, (r() * W) | 0, S.top + ((r() * H) | 0), 1, 1, '#a69f8f');
      for (let y = 3; y < H - 3; y += 9) for (let x = 2; x < W - 4; x += 11) {
        P(c, x, S.top + y, 10, 7, OL); P(c, x + 1, S.top + y + 1, 8, 5, '#2f4f8f');
        P(c, x + 1, S.top + y + 3, 8, 1, '#4a6fb0'); P(c, x + 4, S.top + y + 1, 1, 5, '#4a6fb0'); P(c, x + 1, S.top + y + 1, 3, 1, '#8fb0e8');
        c.fillStyle = 'rgba(0,0,0,0.2)'; c.fillRect(x + 1, S.top + y + 7, 9, 1);
      }
      P(c, W - 7, S.bot - 7, 5, 5, OL); P(c, W - 6, S.bot - 6, 3, 3, '#e8e4da'); P(c, W - 5, S.bot - 5, 1, 1, '#f2c230');
      return;
    }
    case 'wind': {
      yardGrass(S, false);
      c.fillStyle = 'rgba(40,30,60,0.2)'; c.fillRect(6, S.bot - 4, 8, 2);
      P(c, 6, S.top - 30, 4, 42, OL); P(c, 7, S.top - 29, 2, 40, '#f4f4f0'); P(c, 7, S.top - 29, 1, 40, '#ffffff');
      P(c, 5, S.top - 34, 6, 5, OL); P(c, 6, S.top - 33, 4, 3, '#e8e8e2');
      S.rotor = { x: 8, y: S.top - 32 };
      S.beacons.push({ x: 8, y: S.top - 35 });
      return;
    }
    case 'stadium': {
      yardPave(S, '#cfc6b6');
      const cx = W / 2, cy = S.top + H / 2 + 2;
      c.fillStyle = OL; ellipse(c, cx, cy, 29, 25);
      const ring = ['#d84b3d', '#3f6fc4', '#f2c230', '#3e9a5e'];
      for (let k = 0; k < 4; k++) { c.fillStyle = ring[k]; ellipse(c, cx, cy, 28 - k * 2, 24 - k * 2); c.fillStyle = shade(ring[k], 0.25); ellipse(c, cx, cy - 1, 27 - k * 2, 23 - k * 2); c.fillStyle = ring[k]; ellipse(c, cx, cy, 27 - k * 2, 23 - k * 2); }
      c.fillStyle = '#7d858c'; ellipse(c, cx, cy, 20, 16);
      c.fillStyle = '#4fae3f'; ellipse(c, cx, cy, 19, 15);
      for (let x = -16; x < 16; x += 4) { c.fillStyle = '#5bbb4a'; c.fillRect(cx + x, cy - 12, 2, 24); }
      P(c, cx - 14, cy - 8, 28, 1, '#fff'); P(c, cx - 14, cy + 8, 28, 1, '#fff'); P(c, cx - 14, cy - 8, 1, 17, '#fff'); P(c, cx + 13, cy - 8, 1, 17, '#fff'); P(c, cx, cy - 8, 1, 17, '#fff');
      for (const [lx, ly] of [[4, 4], [W - 5, 4], [4, H - 6], [W - 5, H - 6]]) {
        P(c, lx, S.top + ly - 14, 1, 16, '#4a4048'); P(c, lx - 2, S.top + ly - 17, 5, 3, OL); P(c, lx - 1, S.top + ly - 16, 3, 1, '#fff6c2');
        P(S.l, lx - 1, S.top + ly - 16, 3, 1, '#fff6c2'); S.lit = true;
      }
      S.crowd = { cx, cy, rx: 24, ry: 20 };
      return;
    }
    case 'station': {
      yardPave(S, '#d6cfc2');
      // platform along the back with a yellow safety line
      P(c, 0, S.top, W, 8, '#c4bcae'); P(c, 0, S.top + 1, W, 1, '#f2c230'); for (let x = 0; x < W; x += 4) P(c, x, S.top + 4, 1, 4, '#b5ad9f');
      // platform canopies
      for (const [cx, cw] of [[1, 12], [W - 13, 12]]) { P(c, cx + 1, S.top + 3, 1, 6, '#4a4048'); P(c, cx + cw - 2, S.top + 3, 1, 6, '#4a4048'); P(c, cx - 1, S.top, cw + 2, 5, OL); P(c, cx, S.top + 1, cw, 3, '#3e9a5e'); P(c, cx, S.top + 1, cw, 1, '#62c27c'); }
      // station building
      const top = box(S, { x: 14, b: S.top + 19, w: 20, h: 12, d: 6, wall: '#b5543c', roof: '#d9534f', brick: true, roofStyle: 'gable' });
      win(S, 16, S.top + 10, 3, 5, { lit: 0.9 }); win(S, 29, S.top + 10, 3, 5, { lit: 0.9 });
      P(c, 21, S.top + 11, 6, 8, OL); P(c, 22, S.top + 12, 4, 7, '#6b4429'); P(c, 22, S.top + 12, 4, 1, '#8a5a3a');
      P(c, 21, top - 4, 6, 6, OL); P(c, 22, top - 3, 4, 4, '#fff'); P(c, 24, top - 3, 1, 2, OL); P(c, 24, top - 2, 2, 1, OL);
      P(S.l, 22, top - 3, 4, 4, '#fff6c2'); S.lit = true;
      // parking lot
      const py = S.top + 21;
      P(c, 0, py - 1, W, 12, '#5b5f6b'); P(c, 0, py - 1, W, 1, '#9a948a');
      S.stalls = [];
      for (let k = 0; k < 5; k++) { const sx = 2 + k * 9; P(c, sx, py + 1, 1, 9, '#efece4'); S.stalls.push({ x: sx + 5, y: py + 6 }); }
      P(c, 47, py + 1, 1, 9, '#efece4');
      P(c, 44, S.top + 13, 1, 7, '#9aa3ad'); P(c, 42, S.top + 10, 5, 4, '#3f6fc4'); P(c, 44, S.top + 11, 1, 2, '#fff'); P(c, 44, S.top + 11, 2, 1, '#fff');
      return;
    }
    case 'nuclear': {
      yardConcrete(S);
      for (let x = 0; x < W; x += 3) { P(c, x, S.top + 1, 1, 2, '#8a8f96'); } P(c, 0, S.top + 1, W, 1, '#9aa3ad');
      // cooling tower (hyperboloid)
      const cx = 18, base = S.bot - 6, th = 44;
      c.fillStyle = 'rgba(40,30,60,0.22)'; c.fillRect(cx - 10, base - 2, 26, 6);
      for (let yy = 0; yy <= th; yy++) {
        const t = yy / th, rr = Math.round(9 + 6 * ((t - 0.68) ** 2) / 0.46);
        const y = base - yy;
        P(c, cx - rr - 1, y, rr * 2 + 3, 1, OL);
        P(c, cx - rr, y, rr * 2 + 1, 1, '#d4d8dd');
        P(c, cx - rr, y, Math.max(1, rr >> 1), 1, '#eef1f4');
        P(c, cx + rr - Math.max(1, rr >> 1) + 1, y, Math.max(1, rr >> 1), 1, '#aab1b9');
      }
      P(c, cx - 10, base - th - 2, 21, 3, OL); P(c, cx - 9, base - th - 1, 19, 1, '#6d7378');
      for (let yy = base - 30; yy < base - 4; yy += 6) P(c, cx - 8, yy, 17, 1, 'rgba(120,130,140,0.35)');
      S.steam = [{ x: cx, y: base - th - 3 }];
      // turbine hall + reactor dome
      box(S, { x: 32, b: S.bot - 4, w: 30, h: 12, d: 10, wall: '#7f97ab', roof: '#9aa6b0', corr: true });
      const dx = 46, dy = S.bot - 26;
      P(c, dx - 11, dy - 1, 23, 12, OL); P(c, dx - 10, dy, 21, 11, '#e4e7ea'); P(c, dx - 10, dy, 4, 11, '#f6f7f8'); P(c, dx + 7, dy, 4, 11, '#c4cad0');
      c.fillStyle = OL; c.beginPath(); c.arc(dx + 0.5, dy + 0.5, 11.5, Math.PI, 0); c.fill();
      c.fillStyle = '#eef1f4'; c.beginPath(); c.arc(dx + 0.5, dy + 0.5, 10.5, Math.PI, 0); c.fill();
      P(c, dx - 6, dy - 7, 3, 3, '#ffffff');
      // radiation sign
      const sx = 56, sy = S.bot - 14;
      P(c, sx - 3, sy - 3, 7, 7, OL); P(c, sx - 2, sy - 2, 5, 5, '#ffd23f'); P(c, sx, sy, 1, 1, OL); P(c, sx - 1, sy - 1, 1, 1, OL); P(c, sx + 1, sy - 1, 1, 1, OL); P(c, sx, sy + 1, 1, 1, OL);
      win(S, 34, S.bot - 12, 26, 3, { lit: 1, glass: '#86c3d8' });
      S.beacons.push({ x: cx, y: base - th - 4 });
      return;
    }
    case 'airport': {
      P(c, 0, S.top, W, H, '#7cc451');
      for (let k = 0; k < 60; k++) P(c, (r() * W) | 0, S.top + ((r() * H) | 0), 1, 1, '#6ab443');
      // apron
      P(c, 0, S.top + 22, W, 13, '#b9b5ad'); for (let x = 0; x < W; x += 8) P(c, x, S.top + 22, 1, 13, '#aaa59c');
      // runway
      P(c, 0, S.top + 36, W, 22, '#4f535c'); P(c, 0, S.top + 36, W, 1, '#f2efe8'); P(c, 0, S.top + 57, W, 1, '#f2efe8');
      for (let x = 14; x < W - 14; x += 10) P(c, x, S.top + 46, 6, 2, '#f2efe8');
      for (let k = 0; k < 5; k++) { P(c, 3, S.top + 39 + k * 4, 6, 2, '#f2efe8'); P(c, W - 9, S.top + 39 + k * 4, 6, 2, '#f2efe8'); }
      for (let x = 0; x < W; x += 6) { P(c, x, S.top + 35, 1, 1, '#ffd23f'); P(c, x, S.top + 58, 1, 1, '#ffd23f'); }
      P(c, 12, S.top + 34, 10, 3, '#9a968e');
      // terminal
      const top = box(S, { x: 34, b: S.top + 22, w: 54, h: 12, d: 10, wall: '#e8e4da', roof: '#8d97a3' });
      P(c, 35, S.top + 13, 52, 6, '#7fc3ea'); for (let x = 37; x < 87; x += 4) P(c, x, S.top + 13, 1, 6, '#5a7f98');
      P(S.l, 35, S.top + 13, 52, 6, LIT); S.lit = true;
      P(c, 58, S.top + 15, 6, 6, '#3d4a5a');
      sign(S, 50, top + 1, 24, '#3f6fc4');
      // hangar
      box(S, { x: 4, b: S.top + 22, w: 26, h: 12, d: 10, wall: '#9aa6b0', roof: '#b8c2ca', corr: true, roofStyle: 'arch' });
      P(c, 9, S.top + 12, 16, 9, '#5b6168'); for (let yy = S.top + 13; yy < S.top + 21; yy += 2) P(c, 9, yy, 16, 1, '#4a4f56');
      // control tower
      P(c, 98, S.top - 14, 6, 34, OL); P(c, 99, S.top - 13, 4, 33, '#e8e4da'); P(c, 99, S.top - 13, 1, 33, '#fff');
      P(c, 95, S.top - 22, 12, 9, OL); P(c, 96, S.top - 21, 10, 6, '#6fd0b8'); P(c, 96, S.top - 21, 10, 1, '#c8fff0'); P(c, 95, S.top - 24, 12, 3, '#8d97a3');
      P(S.l, 96, S.top - 21, 10, 6, '#bfffe8');
      S.beacons.push({ x: 101, y: S.top - 26 });
      // windsock
      P(c, 116, S.top + 4, 1, 12, '#9aa3ad'); P(c, 117, S.top + 4, 6, 3, '#f08a3c'); P(c, 119, S.top + 4, 1, 3, '#fff');
      S.windsock = { x: 117, y: S.top + 4 };
      return;
    }
  }
}
function ellipse(c, cx, cy, rx, ry) { c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); c.fill(); }

const MAXH = { R: [0, 0, 22, 38, 50], C: [0, 0, 30, 40, 78], I: [0, 24, 36, 44] };
const SPX = { park: 12, plaza: 12, police: 26, fire: 30, school: 30, stadium: 24, coal: 56, solar: 4, wind: 44, airport: 36, station: 18, nuclear: 4 };
export function extraFor(L) {
  const H = L.h * 16;
  if (L.k === 'R' && L.lv === 1) return 14;
  if (L.k === 'C' && L.lv === 1) return 14;
  if (MAXH[L.k]) return Math.max(10, MAXH[L.k][L.lv] + dFor(H) + 8 - H + (L.k === 'C' && L.lv >= 2 ? 12 : 0));
  return SPX[L.k] || 16;
}

export function lotSprite(L) {
  const W = L.w * 16, H = L.h * 16, ex = extraFor(L);
  const [c, cx] = makeCanvas(W, H + ex);
  const [l, lx] = makeCanvas(W, H + ex);
  const S = makeS(cx, lx, W, H, ex, mulberry((L.v ^ (L.lv * 7919)) >>> 0));
  if (L.k === 'R') paintR(S, L);
  else if (L.k === 'C') paintC(S, L);
  else if (L.k === 'I') paintI(S, L);
  else paintSpecial(S, L);
  return { c, l: S.lit ? l : null, oy: ex, stacks: S.stacks, beacons: S.beacons, rotor: S.rotor, fountains: S.fountains, crowd: S.crowd, windsock: S.windsock, stalls: S.stalls, steam: S.steam };
}

// ---------------------------------------------------------------- vehicles
function rotCanvas(src, d) {
  if (d === 1) return src;
  const w = src.width, h = src.height;
  const [c, x] = d === 3 ? makeCanvas(w, h) : makeCanvas(h, w);
  x.save();
  if (d === 3) { x.translate(w, h); x.rotate(Math.PI); }
  else if (d === 0) { x.translate(0, w); x.rotate(-Math.PI / 2); }
  else { x.translate(h, 0); x.rotate(Math.PI / 2); }
  x.drawImage(src, 0, 0); x.restore();
  return c;
}
export const CAR_COLS = ['#e04f4f', '#3f86e0', '#3fae7c', '#f0a33a', '#8a62d6', '#f2f0ea', '#e05a9c', '#4cb8c9', '#5a5f6a', '#e7c63e'];
export const VLEN = { car: 9, taxi: 9, truck: 12, bus: 14, ice: 10, police: 9, fire: 13, van: 10 };
const carCache = new Map();
export function carSprites(kind, col) {
  const key = kind + col;
  let s = carCache.get(key); if (s) return s;
  const L = VLEN[kind] || 9;
  const [c, x] = makeCanvas(L, 6);
  const wheel = '#1f1f26';
  P(x, 1, 0, 2, 1, wheel); P(x, L - 3, 0, 2, 1, wheel); P(x, 1, 5, 2, 1, wheel); P(x, L - 3, 5, 2, 1, wheel);
  if (kind === 'truck') {
    P(x, 0, 1, L - 4, 4, '#ece6da'); P(x, 0, 1, L - 4, 1, '#fff'); P(x, 0, 4, L - 4, 1, '#c9c1b2'); P(x, 2, 2, L - 8, 2, col);
    P(x, L - 4, 1, 4, 4, col); P(x, L - 2, 1, 1, 4, '#2b3550'); P(x, L - 1, 1, 1, 1, '#fff6c2'); P(x, L - 1, 4, 1, 1, '#fff6c2');
  } else if (kind === 'bus') {
    P(x, 0, 1, L, 4, '#f2b632'); P(x, 0, 1, L, 1, '#ffd86b'); P(x, 0, 4, L, 1, '#c98f1c');
    for (let k = 2; k < L - 3; k += 3) { P(x, k, 1, 2, 1, '#2b3550'); P(x, k, 4, 2, 1, '#2b3550'); }
    P(x, L - 2, 1, 1, 4, '#2b3550'); P(x, L - 1, 1, 1, 1, '#fff6c2'); P(x, L - 1, 4, 1, 1, '#fff6c2');
  } else if (kind === 'fire') {
    P(x, 0, 1, L, 4, '#d8352a'); P(x, 0, 1, L, 1, '#ff6a5a'); P(x, 1, 2, L - 5, 2, '#c9ced6'); for (let k = 2; k < L - 4; k += 2) P(x, k, 2, 1, 2, '#8a8f96');
    P(x, L - 3, 1, 1, 4, '#2b3550'); P(x, L - 4, 2, 1, 1, '#e33'); P(x, L - 4, 3, 1, 1, '#36f');
  } else {
    let body = col;
    if (kind === 'taxi') body = '#f2c230'; if (kind === 'police') body = '#f7f7f2'; if (kind === 'ice') body = '#ffb3d1'; if (kind === 'van') body = '#f2f0ea';
    P(x, 0, 1, L, 4, body); P(x, 0, 1, L, 1, shade(body, 0.3)); P(x, 0, 4, L, 1, shade(body, -0.3));
    P(x, L - 4, 1, 1, 4, '#2b3550'); P(x, 1, 1, 1, 4, '#2b3550');
    P(x, 2, 2, L - 6, 2, shade(body, 0.15));
    P(x, L - 1, 1, 1, 1, '#fff6c2'); P(x, L - 1, 4, 1, 1, '#fff6c2'); P(x, 0, 1, 1, 1, '#e33'); P(x, 0, 4, 1, 1, '#e33');
    if (kind === 'police') { P(x, 0, 1, 2, 4, '#222'); P(x, L - 2, 1, 2, 4, '#222'); P(x, 4, 2, 1, 1, '#e33'); P(x, 4, 3, 1, 1, '#36f'); }
    if (kind === 'taxi') { P(x, 4, 2, 1, 2, OL); }
    if (kind === 'ice') { P(x, 3, 2, 3, 2, '#fff'); P(x, 4, 2, 1, 1, '#f4d27a'); P(x, 4, 3, 1, 1, '#e0564f'); }
    if (kind === 'van') { P(x, 2, 2, 4, 2, col); }
  }
  s = [0, 1, 2, 3].map((d) => rotCanvas(c, d));
  carCache.set(key, s);
  return s;
}

const trainCache = new Map();
export function trainSprite(kind, col) {
  const key = kind + (col || '');
  let s = trainCache.get(key); if (s) return s;
  const [c, x] = makeCanvas(15, 8);
  P(x, 0, 0, 15, 8, OL);
  if (kind === 'loco') {
    const b = col || '#f2b632';
    P(x, 1, 1, 13, 6, b); P(x, 1, 1, 13, 1, shade(b, 0.3)); P(x, 1, 6, 13, 1, shade(b, -0.3));
    P(x, 1, 3, 13, 2, '#d8352a');
    P(x, 9, 2, 2, 4, '#2b3550'); P(x, 9, 2, 1, 1, '#9fd8f6');
    for (let k = 0; k < 3; k++) { P(x, 12, 1 + k * 2, 1, 1, '#2b2b30'); P(x, 13, 2 + k * 2, 1, 1, '#2b2b30'); }
    P(x, 3, 2, 4, 4, '#6d7378'); P(x, 4, 3, 2, 2, '#8a9096');
    P(x, 14, 2, 1, 1, '#fff6c2'); P(x, 14, 5, 1, 1, '#fff6c2');
  } else if (kind === 'box') {
    const b = col || '#a8513f';
    P(x, 1, 1, 13, 6, b); for (let k = 2; k < 14; k += 2) P(x, k, 1, 1, 6, shade(b, -0.15)); P(x, 1, 1, 13, 1, shade(b, 0.25));
  } else if (kind === 'tank') {
    P(x, 1, 1, 13, 6, '#c9ced6'); P(x, 1, 2, 13, 1, '#eef1f4'); P(x, 1, 5, 13, 1, '#9aa3ad'); P(x, 7, 1, 1, 6, '#9aa3ad');
  } else if (kind === 'hopper') {
    P(x, 1, 1, 13, 6, '#5a6068'); P(x, 2, 2, 11, 4, '#2b2b30'); P(x, 3, 3, 2, 1, '#4a4a55'); P(x, 8, 2, 3, 1, '#4a4a55');
  } else if (kind === 'logs') {
    P(x, 1, 1, 13, 6, '#6d4a30'); for (let k = 1; k < 7; k += 2) P(x, 1, k, 13, 1, '#a8774a'); P(x, 1, 1, 1, 6, '#e0b080'); P(x, 13, 1, 1, 6, '#e0b080');
  } else { // passenger
    P(x, 1, 1, 13, 6, '#f2e6c8'); P(x, 1, 1, 13, 1, '#fff6e0'); P(x, 1, 3, 13, 2, '#3e9a5e');
    for (let k = 2; k < 13; k += 3) { P(x, k, 2, 2, 1, '#2b3550'); P(x, k, 5, 2, 1, '#2b3550'); }
  }
  trainCache.set(key, c);
  return c;
}

const planeCache = new Map();
export function planeSprite(tail) {
  let s = planeCache.get(tail); if (s) return s;
  const [c, x] = makeCanvas(28, 24);
  const poly = (pts, col) => { x.fillStyle = col; x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) x.lineTo(p[0], p[1]); x.closePath(); x.fill(); };
  poly([[12, 10], [8, 0], [11, 0], [18, 10]], '#c9ced6');
  poly([[12, 14], [8, 24], [11, 24], [18, 14]], '#b3b9c2');
  poly([[3, 11], [1, 5], [3, 5], [7, 11]], '#c9ced6');
  poly([[3, 13], [1, 19], [3, 19], [7, 13]], '#b3b9c2');
  P(x, 11, 5, 3, 2, '#8a93a3'); P(x, 11, 17, 3, 2, '#8a93a3');
  P(x, 1, 10, 24, 4, '#f7f7f2'); P(x, 25, 11, 2, 2, '#f7f7f2'); P(x, 1, 10, 24, 1, '#ffffff'); P(x, 1, 13, 24, 1, '#c9ced6');
  P(x, 22, 11, 2, 2, '#2b3550');
  P(x, 4, 12, 17, 1, tail);
  for (let k = 6; k < 20; k += 2) P(x, k, 11, 1, 1, '#5b7fa8');
  P(x, 0, 11, 5, 2, tail);
  planeCache.set(tail, c);
  return c;
}

// ---------------------------------------------------------------- boats (facing east; flipped when sailing west)
const boatCache = new Map();
export function boatSprite(type, col) {
  const key = type + col;
  let s = boatCache.get(key); if (s) return s;
  const [c, x] = makeCanvas(18, 18);
  if (type === 'sail') {
    P(x, 2, 12, 13, 4, OL); P(x, 3, 13, 11, 2, '#fbfaf5'); P(x, 14, 13, 2, 1, '#fbfaf5'); P(x, 3, 14, 11, 1, col);
    P(x, 8, 1, 1, 12, '#6b4429');
    for (let k = 0; k < 10; k++) { P(x, 9, 2 + k, Math.max(1, (k * 0.7) | 0) + 1, 1, k % 3 === 2 ? col : '#ffffff'); P(x, 7 - Math.max(0, (k * 0.45) | 0), 3 + k, Math.max(1, (k * 0.45) | 0), 1, '#eef1f4'); }
  } else if (type === 'yacht') {
    P(x, 0, 11, 18, 5, OL); P(x, 1, 12, 16, 3, '#ffffff'); P(x, 15, 12, 2, 2, '#ffffff'); P(x, 1, 14, 16, 1, col);
    P(x, 4, 8, 9, 4, OL); P(x, 5, 9, 7, 2, '#eef1f4'); for (let k = 6; k < 12; k += 2) P(x, k, 10, 1, 1, '#2b3550');
    P(x, 7, 5, 1, 3, '#9aa3ad'); P(x, 6, 5, 3, 1, '#9aa3ad');
  } else {
    P(x, 4, 11, 11, 4, OL); P(x, 5, 12, 9, 2, col); P(x, 13, 12, 1, 1, col); P(x, 5, 12, 9, 1, shade(col, 0.3)); P(x, 8, 10, 3, 2, '#cdeeff'); P(x, 3, 12, 1, 2, '#5d636b');
  }
  boatCache.set(key, c);
  return c;
}

// ---------------------------------------------------------------- creatures
function rectArt(w, h, rects, olCol = OL) {
  const [c, x] = makeCanvas(w + 2, h + 2);
  for (const r of rects) if (r[4] !== null && !r[5]) P(x, r[0], r[1], r[2] + 2, r[3] + 2, olCol);
  for (const r of rects) if (r[4]) P(x, r[0] + 1, r[1] + 1, r[2], r[3], r[4]);
  return c;
}
export function monsterFrames() {
  const g = '#5ec46a', gd = '#3e9a4e', gl = '#8ee08f', bel = '#f5e08a', sp = '#f08a3c';
  const mk = (frame) => {
    const R = [];
    const leg = frame === 1 ? [2, -1] : frame === 0 ? [-1, 2] : [0, 0];
    // tail
    R.push([0, 27, 8, 4, g], [5, 24, 8, 6, g], [1, 30, 4, 2, g]);
    // legs
    R.push([12, 30 + leg[0], 7, 8 - leg[0], gd], [25, 30 + leg[1], 7, 8 - leg[1], gd]);
    R.push([11, 36 + Math.max(0, leg[0]) - Math.max(0, leg[0]), 9, 2, gd], [24, 36, 9, 2, gd]);
    // body
    R.push([11, 15, 22, 18, g], [9, 18, 26, 12, g]);
    // spikes
    for (let k = 0; k < 4; k++) R.push([11 + k * 5, 11 - (k % 2), 3, 4, sp]);
    // head
    R.push([26, 4, 15, 13, g], [34, 9, 10, 7, g]);
    // arms
    if (frame === 2) R.push([32, 14, 3, 6, g], [35, 12, 2, 3, g]); else R.push([31, 22, 6, 3, g]);
    const c = rectArt(46, 40, R);
    const x = c.getContext('2d');
    const p = (a, b, w, h, col) => P(x, a + 1, b + 1, w, h, col);
    p(14, 20, 14, 11, bel); for (let k = 21; k < 31; k += 3) p(14, k, 14, 1, shade(bel, -0.12));
    p(13, 16, 3, 2, gd); p(20, 17, 2, 2, gd); p(25, 18, 2, 1, gd); p(12, 24, 2, 2, gd);
    p(27, 5, 6, 3, gl); p(12, 16, 6, 2, gl);
    // eyes (googly)
    P(x, 28, 0, 9, 9, OL); p(28, 0, 7, 7, '#fff'); p(31 + (frame === 1 ? 1 : 0), 2 + (frame === 2 ? -1 : 1), 3, 3, '#1a1a22'); p(29, 1, 2, 1, '#fff');
    P(x, 37, 2, 7, 7, OL); p(37, 2, 5, 5, '#fff'); p(39, 3 + (frame === 0 ? 1 : 0), 2, 2, '#1a1a22');
    p(33, 11, 2, 2, '#ff9bb3');
    if (frame === 2) { p(35, 12, 9, 5, '#7a2335'); p(36, 12, 1, 1, '#fff'); p(38, 12, 1, 1, '#fff'); p(40, 12, 1, 1, '#fff'); p(39, 15, 5, 2, '#ff7aa2'); }
    else { p(36, 14, 8, 1, '#2a4a2a'); p(42, 15, 2, 2, '#ff7aa2'); }
    p(42, 10, 1, 1, '#2a4a2a');
    return c;
  };
  return [mk(0), mk(1), mk(2)];
}

export function foxPortrait() {
  const o = '#e07a2e', w = '#fff6ea', hat = '#f2c230';
  const c = rectArt(24, 24, [
    [2, 6, 5, 7, o], [17, 6, 5, 7, o], [3, 9, 18, 11, o], [6, 18, 12, 4, w], [4, 12, 5, 6, w], [15, 12, 5, 6, w],
    [3, 2, 18, 6, hat], [1, 7, 22, 2, hat],
  ]);
  const x = c.getContext('2d'); const p = (a, b, ww, h, col) => P(x, a + 1, b + 1, ww, h, col);
  p(4, 3, 16, 1, '#ffe27a'); p(10, 2, 4, 5, '#f7d24a'); p(11, 3, 2, 1, '#fff');
  p(7, 12, 2, 3, '#2b2233'); p(15, 12, 2, 3, '#2b2233'); p(7, 12, 1, 1, '#fff'); p(15, 12, 1, 1, '#fff');
  p(11, 16, 2, 2, '#2b2233'); p(10, 19, 4, 1, '#b84a3a'); p(5, 15, 2, 1, '#ff9bb3'); p(17, 15, 2, 1, '#ff9bb3');
  return c;
}

// ---------------------------------------------------------------- icons
export function iconCanvas(name) {
  const [c, x] = makeCanvas(24, 24);
  const p = (a, b, w, h, col) => P(x, a, b, w, h, col);
  const ol = (a, b, w, h) => p(a, b, w, h, OL);
  const fitLot = (k, lv = 1, lw = 1, lh = 1, z) => {
    const L = { k, lv, w: lw, h: lh, v: 12345 + lv, z };
    const s = lotSprite(L);
    // crop to the visible pixels so small buildings fill the icon
    const sc0 = s.c.getContext('2d'), id = sc0.getImageData(0, 0, s.c.width, s.c.height).data;
    let minX = s.c.width, minY = s.c.height, maxX = 0, maxY = 0;
    for (let yy = 0; yy < s.c.height; yy++) for (let xx = 0; xx < s.c.width; xx++) if (id[(yy * s.c.width + xx) * 4 + 3] > 0) { if (xx < minX) minX = xx; if (xx > maxX) maxX = xx; if (yy < minY) minY = yy; if (yy > maxY) maxY = yy; }
    const cw = Math.max(1, maxX - minX + 1), ch = Math.max(1, maxY - minY + 1);
    const sc = Math.min(24 / cw, 24 / ch);
    const dw = cw * sc, dh = ch * sc;
    x.imageSmoothingEnabled = false;
    x.drawImage(s.c, minX, minY, cw, ch, Math.round((24 - dw) / 2), Math.round((24 - dh) / 2), Math.round(dw), Math.round(dh));
  };
  switch (name) {
    case 'look': ol(3, 3, 12, 12); p(4, 4, 10, 10, '#cdeeff'); p(5, 5, 4, 2, '#fff'); ol(13, 13, 4, 4); ol(15, 15, 7, 7); p(16, 16, 5, 5, '#8a5a3a'); break;
    case 'bulldoze':
      ol(2, 13, 20, 8); p(3, 14, 18, 6, '#2b2b30'); for (let k = 4; k < 20; k += 3) p(k, 16, 2, 2, '#6d7378');
      ol(6, 5, 13, 10); p(7, 6, 11, 8, '#f2b632'); p(12, 7, 5, 4, '#9fd8f6'); p(7, 6, 11, 1, '#ffd86b');
      ol(0, 8, 5, 12); p(1, 9, 3, 10, '#c9ced6'); break;
    case 'road': p(6, 0, 12, 24, '#5b5f6b'); p(4, 0, 2, 24, '#cfc6b6'); p(18, 0, 2, 24, '#cfc6b6'); for (let k = 1; k < 24; k += 6) p(11, k, 2, 4, '#f3cf4a'); break;
    case 'rail': p(5, 0, 14, 24, '#9a948a'); for (let k = 1; k < 24; k += 4) p(4, k, 16, 2, '#7a5134'); p(7, 0, 2, 24, '#d9dee6'); p(15, 0, 2, 24, '#d9dee6'); break;
    case 'wire': p(11, 4, 3, 19, '#8a5a3a'); p(5, 5, 15, 2, '#6b4429'); p(5, 3, 2, 2, '#cfe'); p(18, 3, 2, 2, '#cfe'); x.fillStyle = OL; x.fillRect(0, 9, 24, 1); p(15, 12, 6, 1, '#ffd23f'); p(14, 13, 4, 1, '#ffd23f'); p(16, 14, 4, 1, '#ffd23f'); p(15, 15, 2, 2, '#ffd23f'); break;
    case 'R': fitLot('R', 1, 1, 1); break;
    case 'C': fitLot('C', 1, 1, 1); break;
    case 'I': fitLot('I', 2, 1, 1); break;
    case 'trees': drawTree(x, 12, 22, 1); break;
    case 'nature': drawTree(x, 8, 22, 2); drawTree(x, 16, 20, 8); break;
    case 'wind': ol(10, 8, 4, 16); p(11, 9, 2, 15, '#f4f4f0'); ol(9, 6, 6, 5); p(10, 7, 4, 3, '#e8e8e2');
      ol(11, 0, 3, 9); p(12, 1, 1, 7, '#fff'); ol(3, 9, 9, 3); p(4, 10, 7, 1, '#fff'); ol(13, 9, 9, 3); p(14, 10, 7, 1, '#fff'); p(11, 8, 3, 3, '#e04f4f'); break;
    case 'nuclear': fitLot('nuclear', 1, 4, 4); break;
    case 'station': fitLot('station', 1, 3, 2); break;
    case 'park': case 'plaza': case 'police': case 'fire': case 'school': case 'stadium': case 'coal': case 'solar': case 'airport':
      fitLot(name, 1, (name === 'wind' || name === 'park') ? 1 : name === 'airport' ? 8 : name === 'stadium' ? 4 : name === 'coal' || name === 'solar' ? 3 : 2, name === 'airport' ? 4 : name === 'stadium' ? 4 : name === 'coal' || name === 'solar' ? 3 : name === 'wind' || name === 'park' ? 1 : 2); break;
    case 'services': ol(5, 3, 14, 18); p(6, 4, 12, 16, '#3f6fc4'); p(9, 7, 6, 6, '#ffd23f'); p(11, 8, 2, 4, '#3f6fc4'); p(6, 4, 12, 1, '#6f9fe8'); break;
    case 'power': ol(9, 1, 8, 10); ol(5, 9, 14, 4); ol(7, 12, 8, 11); p(10, 2, 6, 9, '#ffd23f'); p(6, 10, 12, 2, '#ffd23f'); p(8, 12, 6, 4, '#ffd23f'); p(8, 16, 4, 6, '#ffd23f'); p(11, 2, 2, 6, '#fff3a0'); break;
    case 'disaster': ol(2, 3, 20, 18); p(3, 4, 18, 16, '#5ec46a'); p(5, 6, 6, 6, '#fff'); p(13, 6, 6, 6, '#fff'); p(7, 8, 3, 3, '#1a1a22'); p(15, 9, 3, 3, '#1a1a22'); p(6, 15, 12, 3, '#7a2335'); p(7, 15, 2, 1, '#fff'); p(15, 15, 2, 1, '#fff'); p(13, 17, 4, 1, '#ff7aa2'); break;
    case 'monster': ol(1, 3, 22, 18); p(2, 4, 20, 16, '#5ec46a'); p(4, 6, 7, 7, '#fff'); p(13, 6, 7, 7, '#fff'); p(7, 8, 3, 3, '#1a1a22'); p(15, 9, 3, 3, '#1a1a22'); p(6, 15, 12, 3, '#7a2335'); p(13, 17, 4, 1, '#ff7aa2'); p(5, 2, 3, 3, '#f08a3c'); p(16, 2, 3, 3, '#f08a3c'); break;
    case 'tornado': for (let k = 0; k < 8; k++) { const w = 20 - k * 2; ol(12 - w / 2, 2 + k * 2.5, w, 3); p(12 - w / 2 + 1, 3 + k * 2.5, w - 2, 1, k % 2 ? '#b8c2ca' : '#d9dee6'); } break;
    case 'flame': ol(6, 4, 12, 18); p(7, 8, 10, 13, '#f0702a'); p(9, 5, 6, 6, '#f0702a'); p(9, 12, 6, 8, '#ffd23f'); p(11, 15, 2, 4, '#fff6c2'); break;
    case 'quake': p(0, 12, 24, 12, '#8a6a4a'); p(0, 12, 24, 2, '#6db33f'); for (let k = 0; k < 6; k++) p(4 + k * 3, 13 + (k % 2) * 4, 2, 6, '#2b2233'); ol(3, 2, 8, 9); p(4, 3, 6, 7, '#e9d2b0'); ol(13, 4, 8, 7); p(14, 5, 6, 5, '#f0c25a'); break;
    case 'ufo': ol(2, 10, 20, 6); p(3, 11, 18, 4, '#9aa6b0'); p(3, 11, 18, 1, '#d9dee6'); ol(7, 5, 10, 6); p(8, 6, 8, 5, '#7fe0d0'); p(9, 6, 3, 2, '#fff'); for (let k = 0; k < 4; k++) p(5 + k * 4, 13, 2, 1, ['#e33', '#ffd23f', '#3f6', '#36f'][k]); x.fillStyle = 'rgba(200,255,160,0.5)'; x.fillRect(8, 16, 8, 8); break;
    case 'trash': ol(6, 6, 12, 16); p(7, 7, 10, 14, '#8a93a3'); ol(4, 3, 16, 4); p(10, 1, 4, 2, OL); break;
  }
  return c;
}
export function iconURL(name, scale = 1) { return iconCanvas(name).toDataURL(); }
