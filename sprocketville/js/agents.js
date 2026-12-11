// Everything that moves: cars, trains, planes, animals, particles, construction and disasters.
import { T, MW, MH, TT, G, BLD, emit, on } from './state.js';
import * as W from './world.js';
import { DX, DY, clamp, rnd, ri, pick } from './util.js';
import { SFX, windLoop } from './audio.js';
import { VLEN, CAR_COLS } from './sprites.js';

const LANE = 3;
export const SIG_CYCLE = 12;

// ---------------------------------------------------------------- car paths inside a tile
const right = (d) => [-DY[d], DX[d]];
const PATHS = [];
function buildPath(din, dout) {
  const ri_ = right(din), ro = right(dout);
  const entry = [8 - DX[din] * 8 + ri_[0] * LANE, 8 - DY[din] * 8 + ri_[1] * LANE];
  const exit = [8 + DX[dout] * 8 + ro[0] * LANE, 8 + DY[dout] * 8 + ro[1] * LANE];
  let pts;
  if (din === dout) pts = [entry, exit];
  else if (((din + 2) & 3) === dout) pts = [entry, [8 + ri_[0] * LANE, 8 + ri_[1] * LANE], [8 + ro[0] * LANE, 8 + ro[1] * LANE], exit];
  else pts = [entry, [8 + ri_[0] * LANE + ro[0] * LANE, 8 + ri_[1] * LANE + ro[1] * LANE], exit];
  const segs = []; let s0 = 0;
  for (let k = 0; k < pts.length - 1; k++) {
    const [ax, ay] = pts[k], [bx, by] = pts[k + 1];
    const len = Math.abs(bx - ax) + Math.abs(by - ay);
    if (len === 0) continue;
    const dx = Math.sign(bx - ax), dy = Math.sign(by - ay);
    segs.push({ ax, ay, dx, dy, len, s0, dir: dx > 0 ? 1 : dx < 0 ? 3 : dy < 0 ? 0 : 2 });
    s0 += len;
  }
  return { segs, len: s0 };
}
for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) PATHS[a * 4 + b] = buildPath(a, b);
function posOn(p, s) {
  let sg = p.segs[0];
  for (const g of p.segs) { if (s >= g.s0) sg = g; }
  const u = Math.min(s - sg.s0, sg.len);
  return [sg.ax + sg.dx * u, sg.ay + sg.dy * u, sg.dir, sg.dx, sg.dy];
}

// ---------------------------------------------------------------- caches
const cache = { roadVer: -1, railVer: -1, ver: -1, roads: [], signals: new Map(), crossings: new Map(), rails: [], stRail: new Map(), stRoad: new Map() };
export function signals() { return cache.signals; }
export function crossings() { return cache.crossings; }

function refreshCaches() {
  const w = G.w;
  if (cache.roadVer !== w.roadVer || cache.railVer !== w.railVer) {
    cache.roadVer = w.roadVer; cache.railVer = w.railVer;
    const roads = [], sig = new Map(), oldX = cache.crossings, xs = new Map();
    for (let i = 0; i < W.N; i++) {
      const t = w.type[i];
      if (!W.isRoadT(t)) continue;
      const x = i % MW, y = (i / MW) | 0;
      let n = 0; for (let d = 0; d < 4; d++) if (W.roadLink(w, x, y, d)) n++;
      if (t === TT.ROADRAIL) { xs.set(i, oldX.get(i) || { i, x, y, act: false, g: 0, ft: 0 }); continue; }
      if (n >= 3 && t === TT.ROAD) sig.set(i, ((x * 7 + y * 13) % 5) * 0.9);
      else if (n >= 1 && t === TT.ROAD) roads.push(i);
    }
    cache.roads = roads; cache.signals = sig; cache.crossings = xs;
    const rails = [];
    for (let i = 0; i < W.N; i++) if (w.type[i] === TT.RAIL) rails.push(i);
    cache.rails = rails;
    // tiles touching a train station: rail tiles (trains stop) and road tiles (cars pull into the parking lot)
    const stRail = new Map(), stRoad = new Map();
    for (const L of w.lots.values()) {
      if (L.k !== 'station') continue;
      L.roadTiles = [];
      for (let y = L.y - 1; y <= L.y + L.h; y++) for (let x = L.x - 1; x <= L.x + L.w; x++) {
        if (!W.inb(x, y) || (x >= L.x && x < L.x + L.w && y >= L.y && y < L.y + L.h)) continue;
        const corner = (x < L.x || x >= L.x + L.w) && (y < L.y || y >= L.y + L.h);
        const i = y * MW + x;
        if (W.isRailT(w.type[i])) stRail.set(i, L.id);
        if (!corner && w.type[i] === TT.ROAD) { stRoad.set(i, L.id); L.roadTiles.push(i); }
      }
    }
    cache.stRail = stRail; cache.stRoad = stRoad;
  }
}

export function lightState(off, axis) {
  const p = (G.sigT + off) % SIG_CYCLE;
  // 0-0.4 all red, 0.4-5.2 NS green, 5.2-6.2 NS yellow, 6.2-6.6 all red, 6.6-11 EW green, 11-12 EW yellow
  if (axis === 0) return p >= 0.4 && p < 5.2 ? 'g' : p >= 5.2 && p < 6.2 ? 'y' : 'r';
  return p >= 6.6 && p < 11 ? 'g' : p >= 11 ? 'y' : 'r';
}

export const onScreen = (x, y, m = 24) => { const v = G.vis; return v && x > v.x0 - m && x < v.x1 + m && y > v.y0 - m && y < v.y1 + m; };

// ---------------------------------------------------------------- cars
const grid = new Map();
function chooseOut(x, y, din) {
  const w = G.w; const opts = [];
  for (let d = 0; d < 4; d++) if (W.roadLink(w, x, y, d)) opts.push(d);
  const nr = opts.filter((d) => d !== ((din + 2) & 3));
  if (nr.length) { if (nr.includes(din) && Math.random() < 0.45) return din; return pick(nr); }
  return opts.length ? opts[0] : -1;
}
function carTarget() {
  const w = G.w, nr = cache.roads.length + cache.signals.size;
  if (!nr) return 0;
  return Math.min(150, nr * 0.55 | 0, Math.max(Math.min(8, nr >> 2), (nr / 6 | 0) + ((w.pop + w.jobsC + w.jobsI) / 70 | 0)));
}
function spawnCar() {
  const w = G.w, rs = cache.roads; if (!rs.length) return;
  const i = rs[(Math.random() * rs.length) | 0];
  if (grid.get(i)) return;
  const x = i % MW, y = (i / MW) | 0;
  const din = (Math.random() * 4) | 0;
  const dout = chooseOut(x, y, din); if (dout < 0) return;
  const c = w.cnt; const r = Math.random();
  let kind = 'car';
  if (r < 0.14 && (c.I || 0) > 0) kind = 'truck';
  else if (r < 0.2 && w.pop > 300) kind = 'bus';
  else if (r < 0.28 && (c.C || 0) > 0) kind = 'taxi';
  else if (r < 0.31) kind = 'ice';
  else if (r < 0.35 && c.police) kind = 'police';
  else if (r < 0.38 && c.fire) kind = 'fire';
  else if (r < 0.44) kind = 'van';
  const p = PATHS[din * 4 + dout];
  G.cars.push({ tx: x, ty: y, din, dout, p, s: Math.random() * p.len * 0.4, v: 0, vmax: 20 + Math.random() * 8, kind, col: pick(CAR_COLS), len: VLEN[kind], life: 30 + Math.random() * 60, wait: 0, ghost: 0, x: 0, y: 0, dir: din });
}
function spawnCarAt(i, kind, col) {
  if (grid.get(i)) return false;
  const x = i % MW, y = (i / MW) | 0;
  const din = (Math.random() * 4) | 0;
  const dout = chooseOut(x, y, din); if (dout < 0) return false;
  const p = PATHS[din * 4 + dout];
  G.cars.push({ tx: x, ty: y, din, dout, p, s: 0, v: 0, vmax: 20 + Math.random() * 8, kind, col: col || pick(CAR_COLS), len: VLEN[kind], life: 30 + Math.random() * 50, wait: 0, ghost: 0, x: x * T + 8, y: y * T + 8, dir: din });
  return true;
}
function gapAhead(c) {
  let best = Infinity;
  const [, , , hx, hy] = posOn(c.p, c.s);
  const cands = [c.ty * MW + c.tx];
  const nx = c.tx + DX[c.dout], ny = c.ty + DY[c.dout];
  if (W.inb(nx, ny)) cands.push(ny * MW + nx);
  const hx2 = c.tx + hx, hy2 = c.ty + hy;
  if ((hx2 !== nx || hy2 !== ny) && W.inb(hx2, hy2)) cands.push(hy2 * MW + hx2);
  for (const ti of cands) {
    const l = grid.get(ti); if (!l) continue;
    for (const o of l) {
      if (o === c) continue;
      const rx = o.x - c.x, ry = o.y - c.y;
      const along = rx * hx + ry * hy; if (along <= 0) continue;
      const lat = Math.abs(rx * hy - ry * hx); if (lat > 2.5) continue;
      const gap = along - (c.len + o.len) / 2 - 1.5;
      if (gap < best) best = gap;
    }
  }
  return best;
}
function updCar(c, dt) {
  const w = G.w;
  const i = c.ty * MW + c.tx;
  if (!W.isRoadT(w.type[i])) return false;
  let lim = Infinity, byCar = false;
  const L = c.p.len;
  const nx = c.tx + DX[c.dout], ny = c.ty + DY[c.dout];
  const dist = L - 1 - c.len / 2 - c.s;
  if (W.inb(nx, ny) && dist > -0.5) {
    const ni = ny * MW + nx;
    const off = cache.signals.get(ni);
    if (off !== undefined) {
      const st = lightState(off, c.dout & 1);
      if (st === 'r' || (st === 'y' && dist > 2.5)) lim = Math.min(lim, dist);
    }
    const xg = cache.crossings.get(ni);
    if (xg && (xg.act || xg.g > 0.02)) lim = Math.min(lim, dist);
  }
  if (c.ghost > 0) c.ghost -= dt;
  else { const g = gapAhead(c); if (g < lim) { lim = g; byCar = true; } }
  const target = lim < 0.25 ? 0 : Math.min(c.vmax, lim * 3.5);
  if (target < c.v) c.v = target; else c.v = Math.min(target, c.v + 30 * dt);
  let mv = Math.min(c.v * dt, Math.max(0, lim));
  if (mv < 0.01 && byCar) { c.wait += dt; if (c.wait > 6) { c.ghost = 1.5; c.wait = 0; } } else c.wait = 0;
  c.s += mv;
  if (c.s >= L) {
    c.s -= L;
    if (!W.inb(nx, ny)) return false;
    c.tx = nx; c.ty = ny; c.din = c.dout;
    const ni = ny * MW + nx;
    if (!W.isRoadT(w.type[ni])) return false;
    if (c.life < 0 && !cache.signals.has(ni) && !cache.crossings.has(ni)) return false;
    const sid = cache.stRoad.get(ni);
    if (sid !== undefined && (c.kind === 'car' || c.kind === 'taxi' || c.kind === 'van') && Math.random() < 0.35) {
      const S = w.lots.get(sid);
      if (S && S.build >= 1 && (S.parked ?? 2) < 5) { S.parked = (S.parked ?? 2) + 1; S.parkCols = S.parkCols || []; S.parkCols.push([c.kind, c.col]); puff('spark', c.x, c.y, 1, { life: 0.4 }); return false; }
    }
    const d = chooseOut(nx, ny, c.din);
    if (d < 0) return false;
    c.dout = d; c.p = PATHS[c.din * 4 + d];
  }
  c.life -= dt;
  const [px, py, dir] = posOn(c.p, c.s);
  c.x = c.tx * T + px; c.y = c.ty * T + py; c.dir = dir;
  return true;
}

// ---------------------------------------------------------------- trains
function railNext(i, prev) {
  const w = G.w, x = i % MW, y = (i / MW) | 0;
  const opts = [];
  let straight = -1;
  const px = prev % MW, py = (prev / MW) | 0;
  for (let d = 0; d < 4; d++) {
    if (!W.railLink(w, x, y, d)) continue;
    const j = (y + DY[d]) * MW + x + DX[d];
    if (j === prev) continue;
    opts.push(j);
    if (x + DX[d] - x === x - px && y + DY[d] - y === y - py) straight = j;
  }
  if (!opts.length) return -1;
  if (straight >= 0 && Math.random() < 0.6) return straight;
  return pick(opts);
}
function spawnTrain() {
  const w = G.w, rs = cache.rails; if (rs.length < 5) return;
  const s = rs[(Math.random() * rs.length) | 0];
  for (const t of G.trains) if (t.path.includes(s)) return;
  const want = ri(3, 6);
  const path = [s]; let prev = -1, cur = s;
  for (let k = 0; k < want; k++) {
    const n = railNext(cur, prev);
    if (n < 0 || path.includes(n)) break;
    path.push(n); prev = cur; cur = n;
  }
  if (path.length < 3) return;
  const n = path.length - 1;
  const freight = Math.random() < 0.55;
  const kinds = []; const locoCol = pick(['#f2b632', '#e0564f', '#3f86e0', '#3fae7c']);
  for (let k = 0; k < n; k++) {
    if (k === 0 || k === n - 1) kinds.push(['loco', locoCol]);
    else kinds.push(freight ? [pick(['box', 'tank', 'hopper', 'logs']), pick(['#a8513f', '#3f6fc4', '#3e9a5e', '#8a62d6'])] : ['pass', null]);
  }
  G.trains.push({ path, f: 0, v: 26, kinds, hornT: 0, cars: [] });
}
function updTrain(t, dt) {
  const w = G.w;
  for (const i of t.path) if (!W.isRailT(w.type[i])) return false;
  t.stT = (t.stT || 0) - dt;
  if (t.stop > 0) { t.stop -= dt; if (t.stop <= 0 && onScreen(t.cars[0] ? t.cars[0].x : 0, t.cars[0] ? t.cars[0].y : 0, 60)) SFX.horn(); }
  else t.f += (t.v * dt) / T;
  while (t.f >= 1) {
    t.f -= 1;
    const n = railNext(t.path[0], t.path[1]);
    if (n < 0 || t.path.includes(n)) { t.path.reverse(); t.kinds.reverse(); }
    else { t.path.unshift(n); t.path.pop(); }
    const sid = cache.stRail.get(t.path[1]);
    if (sid !== undefined && (t.lastSt !== sid || t.stT <= 0)) {
      const S = w.lots.get(sid);
      if (S && S.build >= 1) { t.stop = 3.5; t.lastSt = sid; t.stT = 25; t.f = 0; stationArrive(t, S); break; }
    }
  }
  t.cars.length = 0;
  for (let k = 0; k < t.path.length - 1; k++) {
    const a = t.path[k + 1], b = t.path[k];
    const ax = (a % MW) * T + 8, ay = ((a / MW) | 0) * T + 8, bx = (b % MW) * T + 8, by = ((b / MW) | 0) * T + 8;
    t.cars.push({ x: ax + (bx - ax) * t.f, y: ay + (by - ay) * t.f, ang: Math.atan2(by - ay, bx - ax), kind: t.kinds[k], end: k === 0 ? 1 : k === t.path.length - 2 ? -1 : 0 });
  }
  t.hornT -= dt;
  return true;
}
function stationArrive(t, S) {
  const w = G.w;
  const fare = Math.round(8 + Math.min(60, w.pop / 150));
  w.money += fare;
  const cx = (S.x + S.w / 2) * T, cy = S.y * T + 4;
  if (onScreen(cx, cy, 40)) {
    SFX.chime();
    floatText(cx, cy - 10, 'All aboard! +$' + fare, '#ffe066');
    for (let k = 0; k < 8; k++) puff('spark', cx + rnd(-16, 16), cy + rnd(-2, 4), 1, { vy: -10, life: 0.8 });
  }
}
function updCrossings(dt) {
  const near = [];
  for (const t of G.trains) for (let k = 0; k < t.path.length; k++) near.push(t.path[k], k === 0 ? 3 : 2);
  let bell = false;
  for (const xg of cache.crossings.values()) {
    let act = false;
    for (let k = 0; k < near.length; k += 2) {
      const i = near[k]; const d = Math.abs((i % MW) - xg.x) + Math.abs(((i / MW) | 0) - xg.y);
      if (d <= near[k + 1]) { act = true; break; }
    }
    xg.act = act;
    xg.g = clamp(xg.g + (act ? 1.4 : -1.1) * dt, 0, 1);
    xg.ft += dt;
    if ((act || xg.g > 0) && onScreen(xg.x * T + 8, xg.y * T + 8)) bell = true;
  }
  if (bell) SFX.bell();
  for (const t of G.trains) {
    if (t.hornT > 0 || !t.cars.length) continue;
    const h = t.path[0]; const hx = h % MW, hy = (h / MW) | 0;
    for (const xg of cache.crossings.values()) if (Math.abs(xg.x - hx) + Math.abs(xg.y - hy) === 3 && onScreen(xg.x * T, xg.y * T)) { SFX.horn(); t.hornT = 6; break; }
  }
}

// ---------------------------------------------------------------- planes
function updPlanes(dt) {
  const w = G.w;
  for (const L of w.lots.values()) {
    if (L.k !== 'airport' || L.build < 1) continue;
    L.planeT = (L.planeT || rnd(3, 8)) - dt;
    const mine = G.planes.filter((p) => p.ap === L.id);
    const busy = mine.some((p) => p.st === 'approach' || p.st === 'roll' || p.st === 'takeoff');
    if (L.planeT <= 0 && mine.length < 2 && !busy) {
      L.planeT = rnd(14, 26);
      const ry = L.y * T + 47, rx0 = L.x * T + 6;
      G.planes.push({ ap: L.id, st: 'approach', x: rx0 - 260, y: ry, alt: 110, v: 55, ang: 0, tail: pick(['#e0564f', '#3f86e0', '#3fae7c', '#8a62d6', '#f0a33a', '#e05a9c']), t: 0, wps: null, paid: false });
    }
  }
  for (let k = G.planes.length - 1; k >= 0; k--) {
    const p = G.planes[k];
    const L = w.lots.get(p.ap);
    if (!L) { if (p.alt > 0) { p.st = 'takeoff'; } else { G.planes.splice(k, 1); continue; } }
    const ry = L ? L.y * T + 47 : p.y, rx0 = L ? L.x * T + 6 : p.x, rx1 = L ? (L.x + L.w) * T - 6 : p.x;
    if (p.st === 'approach') {
      const touch = rx0 + 14;
      p.x += p.v * dt; p.ang = 0;
      p.alt = Math.max(0, 110 * (touch - p.x) / 274);
      if (p.x >= touch) { p.st = 'roll'; p.alt = 0; if (onScreen(p.x, p.y, 60)) SFX.land(); }
    } else if (p.st === 'roll') {
      p.v = Math.max(12, p.v - 34 * dt); p.x += p.v * dt;
      if (p.v <= 12.1 || p.x > rx1 - 30) {
        const gate = L.x * T + 44 + (G.planes.some((q) => q !== p && q.ap === p.ap && q.gate === 0) ? 26 : 0);
        p.gate = gate > L.x * T + 60 ? 1 : 0;
        p.st = 'taxi'; p.v = 12; p.wps = [[p.x, L.y * T + 30], [gate, L.y * T + 30]];
      }
    } else if (p.st === 'taxi' || p.st === 'taxiOut') {
      const wp = p.wps[0];
      const dx = wp[0] - p.x, dy = wp[1] - p.y, d = Math.hypot(dx, dy);
      if (d < 1) { p.wps.shift(); if (!p.wps.length) { if (p.st === 'taxi') { p.st = 'park'; p.t = rnd(6, 11); } else { p.st = 'hold'; } } }
      else { const m = Math.min(d, p.v * dt); p.x += (dx / d) * m; p.y += (dy / d) * m; p.ang = Math.atan2(dy, dx); }
    } else if (p.st === 'park') {
      p.t -= dt;
      if (!p.paid && p.t < 4) {
        p.paid = true;
        const amt = Math.round(20 + Math.min(200, w.pop / 40));
        w.money += amt; emit('float', { x: p.x, y: p.y - 10, txt: '+$' + amt + ' tourists!', col: '#ffe066' });
        if (onScreen(p.x, p.y)) SFX.coin();
      }
      if (p.t <= 0) { p.st = 'taxiOut'; p.wps = [[rx0 + 12, L.y * T + 30], [rx0 + 12, ry]]; p.gate = -1; }
    } else if (p.st === 'hold') {
      const busy = G.planes.some((q) => q !== p && q.ap === p.ap && (q.st === 'approach' || q.st === 'roll'));
      p.ang = 0;
      if (!busy) { p.st = 'takeoff'; p.v = 10; if (onScreen(p.x, p.y, 80)) SFX.jet(); }
    } else if (p.st === 'takeoff') {
      p.v = Math.min(80, p.v + 32 * dt); p.x += p.v * dt; p.ang = 0;
      if (!L || p.x > rx0 + 70) p.alt += p.v * dt * 0.42;
      if (p.alt > 160 || p.x > (MW + 12) * T) { G.planes.splice(k, 1); continue; }
    }
  }
}

// ---------------------------------------------------------------- particles & floats
export function puff(k, x, y, n = 1, o = {}) {
  for (let j = 0; j < n; j++) {
    const p = { k, x: x + rnd(-1, 1) * (o.spread || 0), y: y + rnd(-1, 1) * (o.spread || 0), vx: (o.vx || 0) + rnd(-1, 1) * (o.jit || 6), vy: (o.vy || 0) + rnd(-1, 1) * (o.jit || 6), t: 0, life: o.life || rnd(0.8, 1.4), s: o.s || 2, c: o.c || null, g: o.g || 0, z: o.z || 0, vz: o.vz || 0 };
    G.parts.push(p);
  }
  if (G.parts.length > 1400) G.parts.splice(0, G.parts.length - 1400);
}
export function floatText(x, y, txt, col = '#fff', big = false) { G.floats.push({ x, y, txt, col, t: 0, life: big ? 2.4 : 1.6, big }); }
on('float', (f) => floatText(f.x, f.y, f.txt, f.col, f.big));

function updParts(dt) {
  const wind = 5;
  for (let k = G.parts.length - 1; k >= 0; k--) {
    const p = G.parts[k];
    p.t += dt;
    if (p.t >= p.life) { G.parts.splice(k, 1); continue; }
    if (p.k === 'smoke') { p.vx += (wind - p.vx) * dt * 0.5; p.vy = -7 - p.t * 2; }
    if (p.g) p.vy += p.g * dt;
    if (p.vz) { p.z += p.vz * dt; p.vz -= 60 * dt; if (p.z < 0) { p.z = 0; p.vz = 0; } }
    p.x += p.vx * dt; p.y += p.vy * dt;
  }
  for (let k = G.floats.length - 1; k >= 0; k--) { const f = G.floats[k]; f.t += dt; if (f.t >= f.life) G.floats.splice(k, 1); }
}

// ---------------------------------------------------------------- construction + per-lot effects
function updLots(dt) {
  const w = G.w;
  let hammer = false;
  for (const L of w.lots.values()) {
    const cx = (L.x + L.w / 2) * T, cy = (L.y + L.h / 2) * T;
    const vis = onScreen(cx, cy, L.w * 16 + 40);
    if (L.build < 1) {
      const rate = BLD[L.k] ? 1 / 1.8 : L.upg ? 1 / 1.6 : 1 / 2.6;
      L.build += dt * rate;
      if (vis && Math.random() < dt * 3) { hammer = true; puff('dust', L.x * T + Math.random() * L.w * T, (L.y + L.h) * T - 2, 1, { c: '#d9c9a3', life: 0.6, vy: -6 }); }
      if (L.build >= 1) {
        L.build = 1;
        if (BLD[L.k] && BLD[L.k].cap) w.powerDirty = true;
        if (vis) {
          for (let k = 0; k < 6; k++) puff('spark', L.x * T + Math.random() * L.w * T, L.y * T + Math.random() * L.h * T - 10, 1, { vy: -14, life: 0.9 });
          if (L.upg) { SFX.levelup(); if (L.lv >= 3) floatText(cx, L.y * T - 6, L.lv === 4 ? 'Skyscraper!' : 'Level up!', '#fff6a0'); } else SFX.built();
        }
        L.upg = false;
        w.version++;
      }
    }
    if (!vis || L.build < 1) continue;
    const s = L.spr;
    if (s && s.stacks.length && L.pow !== false && Math.random() < dt * (L.k === 'coal' ? 5 : 2.2)) {
      const st = pick(s.stacks);
      puff('smoke', L.x * T + st.x, L.y * T - s.oy + st.y, 1, { jit: 1.5, life: rnd(1.8, 2.8), s: 1.5, c: L.k === 'coal' ? '#c9c9cc' : '#e9e9ee' });
    }
    if (s && s.steam && Math.random() < dt * 4) {
      const st = s.steam[0];
      puff('smoke', L.x * T + st.x + rnd(-4, 4), L.y * T - s.oy + st.y, 1, { jit: 2, life: rnd(3, 4.5), s: 3.5, c: '#ffffff' });
    }
    if (s && s.fountains && s.fountains.length && Math.random() < dt * 14) {
      const f = s.fountains[0];
      puff('drop', L.x * T + f.x, L.y * T - s.oy + f.y, 1, { vx: rnd(-5, 5), vy: rnd(-22, -14), g: 50, life: 0.7, jit: 0, c: '#bfe9ff' });
    }
    if (L.fire > 0 && Math.random() < dt * 6) {
      puff('smoke', L.x * T + Math.random() * L.w * T, L.y * T - 4, 1, { c: '#6b6470', life: 2, s: 2 });
      if (Math.random() < 0.3) SFX.fire();
    }
  }
  if (hammer) SFX.hammer();
  // cars leave the station parking lot now and then
  for (const L of w.lots.values()) {
    if (L.k !== 'station' || L.build < 1 || !L.roadTiles || !L.roadTiles.length) continue;
    if (L.parked === undefined) L.parked = 2;
    if (L.parked > 0 && Math.random() < dt * 0.12) {
      const i = pick(L.roadTiles);
      const pc = L.parkCols && L.parkCols.length ? L.parkCols.shift() : null;
      if (spawnCarAt(i, pc ? pc[0] : 'car', pc ? pc[1] : null)) L.parked--;
    }
  }
}

// ---------------------------------------------------------------- animals
function openWater(x, y, r) { for (const [dx, dy] of [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]]) if (!isWater(x + dx, y + dy)) return false; return true; }
function natural(i) { const t = G.w.type[i]; return !G.w.water[i] && (t === TT.LAND || t === TT.TREE); }
function wild(x, y) {
  const tx = Math.floor(x / T), ty = Math.floor(y / T);
  if (!W.inb(tx, ty)) return false;
  for (let yy = ty - 1; yy <= ty + 1; yy++) for (let xx = tx - 1; xx <= tx + 1; xx++) if (W.inb(xx, yy) && !natural(yy * MW + xx) && !G.w.water[yy * MW + xx]) return false;
  return natural(ty * MW + tx);
}
function isWater(x, y) { const tx = Math.floor(x / T), ty = Math.floor(y / T); return W.inb(tx, ty) && G.w.water[ty * MW + tx] && !G.w.type[ty * MW + tx]; }
const count = (k) => { let n = 0; for (const a of G.animals) if (a.k === k) n++; return n; };

function spawnAnimals(dt) {
  const w = G.w, A = G.animals;
  if (Math.random() < dt * 0.6 && count('duck') < Math.min(14, (w.cnt.water || 0) / 30)) {
    for (let tries = 0; tries < 10; tries++) {
      const i = (Math.random() * W.N) | 0;
      if (!w.water[i] || w.type[i]) continue;
      const x = (i % MW) * T + 8, y = ((i / MW) | 0) * T + 8;
      const n = Math.random() < 0.4 ? 3 : 1;
      for (let k = 0; k < n; k++) A.push({ k: 'duck', x: x + k * 6, y: y + k * 3, a: rnd(0, 6.28), t: rnd(0, 5), sp: rnd(3, 6), baby: k > 0 });
      break;
    }
  }
  for (const [k, cap] of [['rabbit', 9], ['deer', 5], ['fox', 2]]) {
    if (Math.random() < dt * 0.5 && count(k) < cap) {
      for (let tries = 0; tries < 12; tries++) {
        const i = (Math.random() * W.N) | 0;
        const x = (i % MW) * T + 8, y = ((i / MW) | 0) * T + 8;
        if (!wild(x, y)) continue;
        if (k === 'deer' && w.type[i] !== TT.TREE && Math.random() < 0.6) continue;
        A.push({ k, x, y, tx: x, ty: y, t: rnd(0, 3), hop: 0, face: 1 });
        break;
      }
    }
  }
  // dogs in parks
  if (Math.random() < dt * 0.5 && count('dog') < Math.min(8, (w.cnt.park || 0) + (w.cnt.plaza || 0))) {
    const parks = [...w.lots.values()].filter((L) => (L.k === 'park' || L.k === 'plaza') && L.build >= 1);
    if (parks.length) { const L = pick(parks); const x = L.x * T + 8, y = L.y * T + 10; A.push({ k: 'dog', lot: L.id, x, y, tx: x, ty: y, t: 0, face: 1, col: pick(['#f2f0ea', '#c08a52', '#4a3a30', '#e8c07a']) }); }
  }
  const v = G.vis;
  // butterflies (day) and fireflies (night) near the camera
  if (v && G.night < 0.4 && Math.random() < dt * 1.2 && count('bfly') < 10) {
    const x = rnd(v.x0, v.x1), y = rnd(v.y0, v.y1); const tx = Math.floor(x / T), ty = Math.floor(y / T);
    if (W.inb(tx, ty)) { const i = ty * MW + tx; const L = W.lotAt(w, tx, ty); if (w.flower[i] || (L && (L.k === 'park' || L.k === 'plaza'))) A.push({ k: 'bfly', x, y, cx: x, cy: y, t: rnd(0, 6), life: 25, col: pick(['#ffd23f', '#ff9ec4', '#9fd8f6', '#ffffff', '#ffa94d']) }); }
  }
  if (v && G.night > 0.45 && Math.random() < dt * 6 && count('ffly') < 34) {
    const x = rnd(v.x0, v.x1), y = rnd(v.y0, v.y1); const tx = Math.floor(x / T), ty = Math.floor(y / T);
    if (W.inb(tx, ty)) { const i = ty * MW + tx; const L = W.lotAt(w, tx, ty); if (w.type[i] === TT.TREE || w.flower[i] || (L && (L.k === 'park' || L.k === 'plaza'))) A.push({ k: 'ffly', x, y, cx: x, cy: y, t: rnd(0, 6), life: rnd(8, 16) }); }
  }
  // boats on the water, more of them when there are waterfront homes
  if (Math.random() < dt * 0.4) {
    let wfl = 0; const wfLots = [];
    for (const L of w.lots.values()) if (L.wf && (L.k === 'R' || L.k === 'C') && L.build >= 1) { wfl++; if (wfLots.length < 40) wfLots.push(L); }
    const target = Math.min(12, (wfl >> 1) + ((w.cnt.water || 0) > 250 ? 2 : 0));
    if (count('boat') < target) {
      for (let tries = 0; tries < 14; tries++) {
        let tx, ty;
        if (wfLots.length && Math.random() < 0.75) { const L = pick(wfLots); tx = L.x + ri(-3, L.w + 2); ty = L.y + ri(-3, L.h + 2); }
        else { const i = (Math.random() * W.N) | 0; tx = i % MW; ty = (i / MW) | 0; }
        const x = tx * T + 8, y = ty * T + 8;
        if (!openWater(x, y, 10)) continue;
        const type = pick(['sail', 'sail', 'yacht', 'motor']);
        A.push({ k: 'boat', type, col: pick(['#e0564f', '#3f86e0', '#f0a33a', '#3fae7c', '#8a62d6']), x, y, a: rnd(0, 6.28), sp: type === 'sail' ? 6 : type === 'yacht' ? 8 : 13, t: rnd(0, 6) });
        break;
      }
    }
  }
  // bird flocks
  G.flockT = (G.flockT || 4) - dt;
  if (G.flockT <= 0) {
    G.flockT = rnd(10, 22);
    const fromLeft = Math.random() < 0.5;
    const y = rnd(4, MH - 4) * T, x = fromLeft ? -6 * T : (MW + 6) * T;
    const sea = !fromLeft && Math.random() < 0.6;
    const n = ri(3, 7), members = [];
    for (let k = 0; k < n; k++) members.push({ ox: -Math.abs(k - n / 2) * 7, oy: (k - n / 2) * 6, ph: rnd(0, 6) });
    G.flocks.push({ x, y, vx: (fromLeft ? 1 : -1) * rnd(22, 32), vy: rnd(-4, 4), members, sea, alt: rnd(30, 60) });
  }
  // hot air balloons
  G.balloonT = (G.balloonT === undefined ? 20 : G.balloonT) - dt;
  if (G.balloonT <= 0) {
    G.balloonT = rnd(45, 100);
    G.balloons.push({ x: -5 * T, y: rnd(6, MH - 6) * T, vx: rnd(6, 10), alt: rnd(50, 80), t: rnd(0, 6), cols: pick([['#e0564f', '#ffe066'], ['#3f86e0', '#ffffff'], ['#8a62d6', '#ff9ec4'], ['#3fae7c', '#ffd23f']]) });
  }
}

function updAnimals(dt) {
  const w = G.w, A = G.animals;
  for (let k = A.length - 1; k >= 0; k--) {
    const a = A[k];
    a.t += dt;
    if (a.k === 'duck') {
      if (Math.random() < dt * 0.5) a.a += rnd(-1.2, 1.2);
      const nx = a.x + Math.cos(a.a) * a.sp * dt, ny = a.y + Math.sin(a.a) * a.sp * dt;
      if (isWater(nx, ny) && isWater(nx + Math.cos(a.a) * 4, ny + Math.sin(a.a) * 4)) { a.x = nx; a.y = ny; } else a.a += Math.PI * rnd(0.6, 1.4);
      if (!isWater(a.x, a.y)) { A.splice(k, 1); continue; }
      if (Math.random() < dt * 0.6) puff('ripple', a.x, a.y + 2, 1, { jit: 0, life: 1.2, s: 2 });
    } else if (a.k === 'boat') {
      if (Math.random() < dt * 0.25) a.a += rnd(-0.8, 0.8);
      const nx = a.x + Math.cos(a.a) * a.sp * dt, ny = a.y + Math.sin(a.a) * a.sp * dt;
      if (openWater(nx + Math.cos(a.a) * 6, ny + Math.sin(a.a) * 6, 5)) { a.x = nx; a.y = ny; } else a.a += Math.PI * rnd(0.5, 1.5);
      if (!isWater(a.x, a.y)) { A.splice(k, 1); continue; }
      if (Math.random() < dt * 2.5) puff('ripple', a.x - Math.cos(a.a) * 7, a.y + 1, 1, { jit: 0, life: 1.4, s: 2 });
    } else if (a.k === 'rabbit' || a.k === 'deer' || a.k === 'fox') {
      if (!wild(a.x, a.y)) {
        // spooked by development: dash off
        puff('dust', a.x, a.y, 4, { c: '#d9c9a3', life: 0.5 });
        A.splice(k, 1); continue;
      }
      const sp = a.k === 'deer' ? 10 : a.k === 'fox' ? 14 : 16;
      const dx = a.tx - a.x, dy = a.ty - a.y, d = Math.hypot(dx, dy);
      if (d < 1) {
        if (a.t > (a.k === 'deer' ? 4 : 2)) {
          a.t = 0;
          const tx = a.x + rnd(-24, 24), ty = a.y + rnd(-24, 24);
          if (wild(tx, ty)) { a.tx = tx; a.ty = ty; }
        }
        a.hop = 0;
      } else {
        const m = Math.min(d, sp * dt); a.x += (dx / d) * m; a.y += (dy / d) * m; a.face = dx < 0 ? -1 : 1;
        a.hop += dt * 10;
      }
      if (a.life !== undefined) { a.life -= dt; if (a.life < 0) { A.splice(k, 1); continue; } }
    } else if (a.k === 'dog') {
      const L = w.lots.get(a.lot); if (!L) { A.splice(k, 1); continue; }
      const dx = a.tx - a.x, dy = a.ty - a.y, d = Math.hypot(dx, dy);
      if (d < 1) { if (a.t > 1.5) { a.t = 0; a.tx = L.x * T + rnd(3, L.w * T - 3); a.ty = L.y * T + rnd(4, L.h * T - 2); } }
      else { const m = Math.min(d, 14 * dt); a.x += (dx / d) * m; a.y += (dy / d) * m; a.face = dx < 0 ? -1 : 1; }
    } else if (a.k === 'bfly' || a.k === 'ffly') {
      a.life -= dt; if (a.life < 0) { A.splice(k, 1); continue; }
      a.x = a.cx + Math.sin(a.t * 0.7) * 10 + Math.sin(a.t * 2.3) * 3;
      a.y = a.cy + Math.cos(a.t * 0.9) * 7 + Math.sin(a.t * 3.1) * 2;
    }
  }
  for (let k = G.flocks.length - 1; k >= 0; k--) {
    const f = G.flocks[k]; f.x += f.vx * dt; f.y += f.vy * dt;
    if (f.x < -10 * T || f.x > (MW + 10) * T) { G.flocks.splice(k, 1); continue; }
    if (onScreen(f.x, f.y - f.alt) && Math.random() < dt * 0.8 && G.night < 0.5) SFX.chirp();
  }
  for (let k = G.balloons.length - 1; k >= 0; k--) {
    const b = G.balloons[k]; b.x += b.vx * dt; b.t += dt;
    if (b.x > (MW + 8) * T) G.balloons.splice(k, 1);
  }
  if (G.night > 0.6 && Math.random() < dt * 0.5) SFX.cricket();
  // fish jumps
  if (G.vis && Math.random() < dt * 0.4) {
    const v = G.vis; const x = rnd(v.x0, v.x1), y = rnd(v.y0, v.y1);
    if (isWater(x, y) && isWater(x + 8, y)) { puff('fish', x, y, 1, { vx: 10, vy: 0, jit: 0, z: 0, vz: 36, life: 1.2 }); setTimeout(() => SFX.splash(), 300); }
  }
}

// ---------------------------------------------------------------- disasters
function lotsNearView(n) {
  const w = G.w, cx = G.cam.x, cy = G.cam.y;
  const arr = [...w.lots.values()].filter((L) => L.k !== 'airport' || Math.random() < 0.3);
  arr.sort((a, b) => Math.hypot((a.x + a.w / 2) * T - cx, (a.y + a.h / 2) * T - cy) - Math.hypot((b.x + b.w / 2) * T - cx, (b.y + b.h / 2) * T - cy));
  return arr.slice(0, n);
}
export function startDisaster(kind) {
  const w = G.w;
  if (kind === 'monster') {
    const near = lotsNearView(18);
    const wps = [];
    const picks = near.sort(() => Math.random() - 0.5).slice(0, 4);
    if (picks.length) for (const L of picks) wps.push([(L.x + L.w / 2) * T, (L.y + L.h) * T]);
    else for (let k = 0; k < 3; k++) wps.push([G.cam.x + rnd(-120, 120), G.cam.y + rnd(-80, 80)]);
    const fromEast = Math.random() < 0.6;
    const v = G.vis;
    const sy = clamp(wps[0][1] + rnd(-40, 40), 2 * T, (MH - 2) * T);
    const sx = fromEast ? Math.min((MW + 3) * T, v.x1 + 30) : Math.max(-3 * T, v.x0 - 30);
    wps.push([fromEast ? (MW + 5) * T : -5 * T, sy + rnd(-40, 40)]);
    G.dis.push({ k: 'monster', x: sx, y: sy, wps, wi: 0, fr: 0, ft: 0, face: fromEast ? -1 : 1, roarT: 1.5, roaring: 0, t: 0 });
    emit('advisor', { text: 'Uh oh! A giant goofy lizard is stomping into town! Tap it to make it roar!', mood: 'shock' });
    SFX.roar();
  } else if (kind === 'tornado') {
    const L = lotsNearView(10)[0];
    const x = L ? (L.x + L.w / 2) * T + rnd(-120, 120) : G.cam.x, y = L ? (L.y + L.h / 2) * T + rnd(-80, 80) : G.cam.y;
    G.dis.push({ k: 'tornado', x: clamp(x, 16, MW * T - 16), y: clamp(y, 16, MH * T - 16), a: rnd(0, 6.28), t: 0, life: 20, hitT: 0 });
    emit('advisor', { text: 'Whoa, a twisty tornado! Hold on to your hard hats!', mood: 'shock' });
  } else if (kind === 'quake') {
    G.dis.push({ k: 'quake', x: G.cam.x, y: G.cam.y, t: 0, life: 4.5, hitT: 0 });
    SFX.quake();
    emit('advisor', { text: 'Rumble rumble! An earthquake is shaking things up!', mood: 'shock' });
  } else if (kind === 'fire') {
    const near = lotsNearView(12).filter((L) => L.k !== 'park');
    for (const L of near.sort(() => Math.random() - 0.5).slice(0, 2)) L.fire = 1;
    emit('advisor', { text: 'Fire! Fire stations nearby will put it out. Build one if you can!', mood: 'shock' });
  } else if (kind === 'ufo') {
    const near = lotsNearView(14).filter((L) => L.k !== 'airport').sort(() => Math.random() - 0.5).slice(0, 4);
    const x0 = G.cam.x - 300, y0 = G.cam.y - 200;
    G.dis.push({ k: 'ufo', x: x0, y: y0, alt: 70, targets: near.map((L) => L.id), ph: 'fly', t: 0, beam: 0 });
    SFX.ufo();
    emit('advisor', { text: 'Is that... a UFO?! It is borrowing our buildings!', mood: 'shock' });
  }
}
on('randomDisaster', () => startDisaster(pick(['monster', 'tornado', 'fire', 'quake', 'ufo'])));

function smash(x, y, r, src) {
  const w = G.w;
  const tx0 = Math.floor((x - r) / T), tx1 = Math.floor((x + r) / T), ty0 = Math.floor((y - r) / T), ty1 = Math.floor((y + r) / T);
  let hit = false;
  for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) {
    if (!W.inb(tx, ty)) continue;
    const i = ty * MW + tx;
    const L = W.lotAt(w, tx, ty);
    if (L) {
      const cx = (L.x + L.w / 2) * T, cy = (L.y + L.h / 2) * T;
      for (let k = 0; k < 10; k++) puff('debris', cx + rnd(-8, 8), cy + rnd(-6, 6), 1, { vx: rnd(-25, 25), vy: rnd(-20, 5), z: 2, vz: rnd(20, 45), life: 1.1, c: pick(['#b5543c', '#9aa3ad', '#e9d2b0', '#6d7378']) });
      puff('dust', cx, cy, 8, { c: '#cbbfa8', life: 1.2, jit: 14, s: 4 });
      floatText(cx, cy - 16, pick(['BONK!', 'CRASH!', 'KABOOM!', 'OOPS!', 'SMOOSH!']), '#fff', true);
      W.removeLot(w, L.id, 'rubble');
      hit = true;
    } else if (w.type[i] === TT.TREE) {
      w.type[i] = TT.LAND; W.touch(w, tx, ty);
      puff('leaf', tx * T + 8, ty * T + 4, 5, { c: '#5aa83f', life: 1, jit: 16 });
    }
  }
  if (hit && onScreen(x, y, 100)) SFX.bonk();
  return hit;
}

function updDisasters(dt) {
  const w = G.w;
  let tornado = false;
  for (let k = G.dis.length - 1; k >= 0; k--) {
    const d = G.dis[k];
    d.t += dt;
    if (d.k === 'monster') {
      d.roarT -= dt;
      if (d.roaring > 0) { d.roaring -= dt; G.shake = Math.max(G.shake, 2.5); continue; }
      if (d.roarT <= 0) { d.roarT = rnd(6, 9); d.roaring = 1.4; SFX.roar(); continue; }
      const wp = d.wps[d.wi];
      if (!wp) { G.dis.splice(k, 1); emit('advisor', { text: 'Phew, the lizard waddled home for a nap. Let\'s rebuild!', mood: 'happy' }); continue; }
      const dx = wp[0] - d.x, dy = wp[1] - d.y, dd = Math.hypot(dx, dy);
      if (dd < 4) { d.wi++; continue; }
      const sp = 15;
      d.x += (dx / dd) * sp * dt; d.y += (dy / dd) * sp * dt;
      d.face = dx < 0 ? -1 : 1;
      d.ft += dt;
      if (d.ft > 0.4) {
        d.ft = 0; d.fr ^= 1;
        G.shake = Math.max(G.shake, 2);
        puff('dust', d.x + d.face * 4, d.y, 3, { c: '#cbbfa8', life: 0.7, jit: 10 });
        if (onScreen(d.x, d.y, 120)) SFX.stomp();
        smash(d.x, d.y - 8, 13, 'monster');
      }
    } else if (d.k === 'tornado') {
      tornado = true;
      d.a += rnd(-1.5, 1.5) * dt;
      d.x += Math.cos(d.a) * 22 * dt; d.y += Math.sin(d.a) * 22 * dt;
      if (d.x < 16 || d.x > MW * T - 16) d.a = Math.PI - d.a;
      if (d.y < 16 || d.y > MH * T - 16) d.a = -d.a;
      d.x = clamp(d.x, 16, MW * T - 16); d.y = clamp(d.y, 16, MH * T - 16);
      d.hitT -= dt;
      if (d.hitT <= 0) { d.hitT = 0.25; smash(d.x, d.y, 9, 'tornado'); }
      if (Math.random() < dt * 20) puff('debris', d.x + rnd(-8, 8), d.y, 1, { vx: rnd(-30, 30), vy: rnd(-10, 10), z: rnd(0, 30), vz: rnd(10, 40), life: 0.9, c: pick(['#8a6a4a', '#5aa83f', '#9aa3ad']) });
      if (d.t > d.life) { G.dis.splice(k, 1); emit('advisor', { text: 'The tornado fizzled out. Time to clean up!', mood: 'happy' }); }
    } else if (d.k === 'quake') {
      G.shake = Math.max(G.shake, 4.5);
      d.hitT -= dt;
      if (d.hitT <= 0) {
        d.hitT = 0.35;
        const near = lotsNearView(30);
        if (near.length && Math.random() < 0.45) { const L = pick(near); smash((L.x + L.w / 2) * T, (L.y + L.h / 2) * T, 2, 'quake'); }
      }
      if (d.t > d.life) {
        for (const L of lotsNearView(12).sort(() => Math.random() - 0.5).slice(0, 2)) if (L.k !== 'park') L.fire = 1;
        G.dis.splice(k, 1);
      }
    } else if (d.k === 'ufo') {
      const tid = d.targets[0];
      const L = tid !== undefined ? w.lots.get(tid) : null;
      if (d.ph === 'fly') {
        let tx, ty;
        if (L) { tx = (L.x + L.w / 2) * T; ty = (L.y + L.h / 2) * T; } else if (tid !== undefined) { d.targets.shift(); continue; } else { tx = d.x + 400; ty = d.y - 400; }
        const dx = tx - d.x, dy = ty - d.y, dd = Math.hypot(dx, dy);
        if (dd < 2) { if (L) { d.ph = 'beam'; d.beam = 0; SFX.beam(); } else { G.dis.splice(k, 1); emit('advisor', { text: 'The UFO zoomed away. Bye-bye, aliens!', mood: 'happy' }); } continue; }
        const m = Math.min(dd, 70 * dt); d.x += (dx / dd) * m; d.y += (dy / dd) * m;
        if (!L && d.t > 12) G.dis.splice(k, 1);
      } else {
        d.beam += dt / 2.6;
        if (L) L.abduct = d.beam;
        if (d.beam >= 1) {
          if (L) { puff('spark', (L.x + L.w / 2) * T, (L.y + L.h / 2) * T - 20, 8, { jit: 20, life: 0.8 }); floatText((L.x + L.w / 2) * T, L.y * T - 10, 'ZOOP!', '#c8ffb0', true); W.removeLot(w, L.id, 'zone'); }
          d.targets.shift(); d.ph = 'fly'; d.beam = 0;
        }
      }
    }
  }
  windLoop(tornado);
}

// ---------------------------------------------------------------- main update
export function update(dt) {
  const w = G.w;
  refreshCaches();
  G.sigT = (G.sigT || 0) + dt;
  // cars
  grid.clear();
  for (const c of G.cars) { const i = c.ty * MW + c.tx; let l = grid.get(i); if (!l) grid.set(i, (l = [])); l.push(c); }
  const tgt = carTarget();
  for (let k = 0; k < 3 && G.cars.length < tgt; k++) spawnCar();
  for (let k = G.cars.length - 1; k >= 0; k--) if (!updCar(G.cars[k], dt)) G.cars.splice(k, 1);
  if (G.cars.length > tgt + 20) G.cars.splice(0, 1);
  // trains
  const tt = Math.min(4, Math.floor(cache.rails.length / 22) + (cache.rails.length >= 5 ? 1 : 0));
  if (G.trains.length < tt && Math.random() < dt * 0.5) spawnTrain();
  for (let k = G.trains.length - 1; k >= 0; k--) if (!updTrain(G.trains[k], dt)) { const t = G.trains[k]; for (const c of t.cars) puff('dust', c.x, c.y, 2, { c: '#cbbfa8' }); G.trains.splice(k, 1); }
  updCrossings(dt);
  updPlanes(dt);
  updLots(dt);
  spawnAnimals(dt);
  updAnimals(dt);
  updDisasters(dt);
  updParts(dt);
  G.shake = Math.max(0, G.shake - dt * 6);
}

// world events -> visual effects
on('placed', (e) => {
  if (e.lot) { puff('dust', (e.lot.x + e.lot.w / 2) * T, (e.lot.y + e.lot.h) * T, 8, { c: '#d9c9a3', jit: 16, s: 3 }); SFX.place(); return; }
  if (!e.tiles || !e.tiles.length) return;
  const n = Math.min(e.tiles.length, 30);
  for (let k = 0; k < n; k++) { const t = e.tiles[(k * e.tiles.length / n) | 0]; puff(e.tool === 'bulldoze' ? 'dust' : 'spark', t.x * T + 8, t.y * T + 8, 1, { c: '#d9c9a3', jit: 10, life: 0.6 }); }
  if (e.tool === 'bulldoze') for (const t of e.tiles) if (t.tree) puff('leaf', t.x * T + 8, t.y * T + 4, 4, { c: pick(['#5aa83f', '#4f9e3a', '#e69a3a', '#f2a7c3']), life: 0.9, jit: 18 });
  if (e.tool === 'bulldoze') SFX.demolish(); else if (e.tool === 'R' || e.tool === 'C' || e.tool === 'I') SFX.zone(); else SFX.place();
});
on('extinguish', (L) => {
  const cx = (L.x + L.w / 2) * T, cy = (L.y + L.h / 2) * T;
  if (onScreen(cx, cy)) { SFX.splash(); for (let k = 0; k < 14; k++) puff('drop', cx + rnd(-8, 8), cy - 10, 1, { vx: rnd(-20, 20), vy: rnd(-30, -10), g: 70, life: 0.8, jit: 0, c: '#9fd8f6' }); floatText(cx, cy - 18, 'Phew! Fire out!', '#bfe9ff'); }
});
on('burnt', (L) => { const cx = (L.x + L.w / 2) * T, cy = (L.y + L.h / 2) * T; puff('dust', cx, cy, 8, { c: '#6b6470', jit: 14, s: 4 }); });
on('rubbleCleared', (p) => { if (onScreen(p.x * T, p.y * T)) puff('spark', p.x * T + 8, p.y * T + 8, 2, { life: 0.6 }); });

// Tap on a creature/vehicle: it reacts. Returns true if something was poked.
export function poke(wx, wy) {
  for (const d of G.dis) {
    if (d.k === 'monster' && Math.hypot(d.x - wx, d.y - 30 - wy) < 40) { d.roarT = 0; return true; }
    if (d.k === 'ufo' && Math.hypot(d.x - wx, d.y - d.alt - wy) < 20) { SFX.ufo(); floatText(d.x, d.y - d.alt - 14, 'Greetings, Earthling!', '#c8ffb0'); return true; }
  }
  for (const p of G.planes) if (Math.hypot(p.x - wx, p.y - p.alt - wy) < 14) { SFX.jet(); floatText(p.x, p.y - p.alt - 12, 'Whoosh!', '#fff'); return true; }
  for (const b of G.balloons) if (Math.hypot(b.x - wx, b.y - b.alt - 8 - wy) < 14) { SFX.wheee(); floatText(b.x, b.y - b.alt - 22, 'Wheee!', '#ffe066'); return true; }
  for (const t of G.trains) for (const c of t.cars) if (Math.hypot(c.x - wx, c.y - wy) < 9) { SFX.horn(); floatText(c.x, c.y - 10, 'Choo choo!', '#fff'); return true; }
  for (const c of G.cars) if (Math.hypot(c.x - wx, c.y - wy) < 8) {
    if (c.kind === 'ice') { SFX.goal(); floatText(c.x, c.y - 8, 'Ice cream!', '#ffb3d1'); }
    else if (c.kind === 'police' || c.kind === 'fire') { SFX.honk(); floatText(c.x, c.y - 8, 'Wee-woo!', '#9fd8f6'); }
    else { SFX.honk(); floatText(c.x, c.y - 8, 'Beep beep!', '#fff'); }
    return true;
  }
  for (const a of G.animals) {
    if (Math.hypot(a.x - wx, a.y - (a.k === 'boat' ? 8 : 3) - wy) > (a.k === 'boat' ? 12 : 9)) continue;
    if (a.k === 'boat') { SFX.horn(); floatText(a.x, a.y - 14, a.type === 'sail' ? 'Ahoy!' : 'Toot toot!', '#fff'); a.a += Math.PI; return true; }
    if (a.k === 'duck') { SFX.quack(); floatText(a.x, a.y - 8, 'Quack!', '#fff'); a.a += Math.PI; return true; }
    if (a.k === 'dog') { SFX.woof(); floatText(a.x, a.y - 8, 'Woof!', '#fff'); return true; }
    if (a.k === 'rabbit' || a.k === 'deer' || a.k === 'fox') { SFX.wheee(); floatText(a.x, a.y - 10, 'Boing!', '#fff'); a.tx = a.x + rnd(-30, 30); a.ty = a.y + rnd(-30, 30); a.t = 0; return true; }
    if (a.k === 'bfly') { SFX.sparkle(); a.cx += rnd(-20, 20); a.cy += rnd(-20, 20); return true; }
  }
  return false;
}

export function resetAgents() {
  G.cars.length = 0; G.trains.length = 0; G.planes.length = 0; G.animals.length = 0; G.parts.length = 0; G.floats.length = 0; G.dis.length = 0; G.balloons.length = 0; G.flocks.length = 0; G.moods.length = 0;
  cache.roadVer = -1; cache.crossings = new Map();
  windLoop(false);
}

// ---------------------------------------------------------------- neighbours react to what you just built
const REACT = {
  coal: [false, 7, ['Yuck, smoke!', 'Cough cough!', 'Not in my backyard!']],
  nuclear: [false, 5, ['Eek, a reactor!', 'Is that safe?!', 'Glowing neighbours?!']],
  I: [false, 3, ['Factories? Next to us?!', 'So noisy!', 'Smelly!']],
  airport: [false, 4, ['So loud!', 'Planes?! Here?!']],
  rail: [false, 1, ['Choo-choo all night?']],
  park: [true, 4, ['Yay, a park!', 'Love it!']],
  plaza: [true, 5, ['A fountain!', 'So pretty!']],
  trees: [true, 2, ['Pretty trees!', 'Shady!']],
  police: [true, 8, ['Feels safe!']],
  fire: [true, 8, ['We are protected!']],
  school: [true, 8, ['A school!', 'Yay, learning!']],
  stadium: [true, 10, ['Go team!', 'Woohoo!']],
  station: [true, 6, ['A train station!', 'Easy commute!']],
  solar: [true, 3, ['Clean power!']],
  wind: [true, 2, ['Whoosh, clean power!']],
};
const UNDO_REACT = { coal: 'Fresh air at last!', nuclear: 'Phew, no more reactor!', airport: 'Peace and quiet!', I: 'Ahh, quiet again!' };
const LOSS_REACT = { park: 'Hey, where did our park go?', plaza: 'Our fountain! Nooo!', stadium: 'Where will we play now?', school: 'Where will the kids learn?' };

function react(rect, good, radius, phrases, homesOnly) {
  const w = G.w; const hit = [];
  for (const L of w.lots.values()) {
    if (L.build < 1 || (L.k !== 'R' && (homesOnly || L.k !== 'C'))) continue;
    const d = Math.max(0, rect.x0 - (L.x + L.w - 1), L.x - rect.x1, rect.y0 - (L.y + L.h - 1), L.y - rect.y1);
    if (d > radius) continue;
    if (L.x + L.w - 1 >= rect.x0 && L.x <= rect.x1 && L.y + L.h - 1 >= rect.y0 && L.y <= rect.y1) continue; // it is the thing itself
    L.mood = W.lotMood(w, L);
    hit.push({ L, d });
  }
  if (!hit.length) return 0;
  hit.sort((a, b) => a.d - b.d);
  for (const { L } of hit.slice(0, 30)) G.moods.push({ id: L.id, good, t: -Math.random() * 0.4, life: 5 });
  for (const { L } of hit.slice(0, 3)) floatText((L.x + L.w / 2) * T, L.y * T - (L.spr ? L.spr.oy : 10) - 16, pick(phrases), good ? '#c8ffb0' : '#ffb3b3');
  if (good) SFX.yay(); else SFX.aww();
  emit('moodReact', { good, n: hit.length });
  return hit.length;
}
on('placed', (e) => {
  if (e.lot) {
    const r = REACT[e.lot.k];
    if (r) react({ x0: e.lot.x, y0: e.lot.y, x1: e.lot.x + e.lot.w - 1, y1: e.lot.y + e.lot.h - 1 }, r[0], r[1], r[2], r[0] === false && e.lot.k !== 'coal');
    return;
  }
  if (!e.tiles || !e.tiles.length) return;
  const rect = { x0: 1e9, y0: 1e9, x1: -1, y1: -1 };
  for (const t of e.tiles) { rect.x0 = Math.min(rect.x0, t.x); rect.y0 = Math.min(rect.y0, t.y); rect.x1 = Math.max(rect.x1, t.x); rect.y1 = Math.max(rect.y1, t.y); }
  if (e.tool === 'bulldoze') {
    for (const L of e.removed || []) {
      const lr = { x0: L.x, y0: L.y, x1: L.x + L.w - 1, y1: L.y + L.h - 1 };
      if (UNDO_REACT[L.k]) react(lr, true, (REACT[L.k] || [0, 4])[1], [UNDO_REACT[L.k]], L.k === 'I');
      else if (LOSS_REACT[L.k]) react(lr, false, (REACT[L.k] || [0, 4])[1], [LOSS_REACT[L.k]], false);
    }
    return;
  }
  const r = REACT[e.tool];
  if (r) react(rect, r[0], r[1], r[2], e.tool === 'I');
});
