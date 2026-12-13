// Map, tiles, zoning, lots, power, growth, money. No rendering here.
import { T, MW, MH, TT, Z, ZK, BLD, COST, G, emit } from './state.js';
import { DX, DY, clamp, mulberry, noiseMaker } from './util.js';

export const N = MW * MH;
export const inb = (x, y) => x >= 0 && y >= 0 && x < MW && y < MH;
export const opp = (d) => (d + 2) & 3;

export const isRoadT = (t) => t === TT.ROAD || t === TT.ROADRAIL || t === TT.ROADWIRE;
export const isRailT = (t) => t === TT.RAIL || t === TT.ROADRAIL;
export const isWireT = (t) => t === TT.WIRE || t === TT.ROADWIRE;

const ZONE_KINDS = { R: 1, C: 2, I: 3 };
export const isZoneLot = (lot) => lot.k === 'R' || lot.k === 'C' || lot.k === 'I';

// Population / jobs per tile by level.
const RPOP = [0, 6, 15, 32, 60];
const CJOB = [0, 4, 10, 20, 40];
const IJOB = [0, 6, 12, 22];
export const MAXLV = { R: 4, C: 4, I: 3 };

export const MILESTONES = [
  { pop: 100, name: 'Village', bonus: 500 },
  { pop: 500, name: 'Town', bonus: 1000 },
  { pop: 2000, name: 'City', bonus: 2500 },
  { pop: 5000, name: 'Big City', bonus: 5000 },
  { pop: 10000, name: 'Metropolis', bonus: 10000 },
  { pop: 25000, name: 'Megalopolis', bonus: 20000 },
];

export const GOALS = [
  { text: 'Draw a road (drag with the Road tool)', reward: 500, ok: (w) => w.cnt.road >= 5 },
  { text: 'Zone some homes (green) next to the road', reward: 500, ok: (w) => w.cnt.zoneR >= 6 },
  { text: 'Build a power plant', reward: 1000, ok: (w) => w.cnt.plants > 0 },
  { text: 'Power up the homes so people move in', reward: 500, ok: (w) => w.pop > 0 },
  { text: 'Zone factories (yellow) so people have jobs', reward: 500, ok: (w) => w.cnt.I > 0 },
  { text: 'Zone shops (blue)', reward: 500, ok: (w) => w.cnt.C > 0 },
  { text: 'Reach 200 people', reward: 1000, ok: (w) => w.pop >= 200 },
  { text: 'Build a railroad that crosses a road', reward: 1000, ok: (w) => w.cnt.xing > 0 },
  { text: 'Build a train station next to your tracks', reward: 1000, ok: (w) => (w.cnt.station || 0) > 0 },
  { text: 'Build a fire station', reward: 500, ok: (w) => w.cnt.fire > 0 },
  { text: 'Build an airport', reward: 2000, ok: (w) => w.cnt.airport > 0 },
  { text: 'Reach 1,000 people', reward: 2000, ok: (w) => w.pop >= 1000 },
  { text: 'Build a stadium', reward: 2000, ok: (w) => w.cnt.stadium > 0 },
  { text: 'Reach 5,000 people', reward: 5000, ok: (w) => w.pop >= 5000 },
  { text: 'Reach 10,000 people - Metropolis!', reward: 10000, ok: (w) => w.pop >= 10000 },
];

// ---------------------------------------------------------------- creation
export function newWorld(seed, name) {
  const w = {
    seed, name: name || 'Sprocketville',
    water: new Uint8Array(N), type: new Uint8Array(N), zone: new Uint8Array(N), axis: new Uint8Array(N),
    lotId: new Int32Array(N).fill(-1), vari: new Uint8Array(N), flower: new Uint8Array(N), power: new Uint8Array(N),
    rub: new Uint16Array(N), wdist: new Uint8Array(N),
    poll: new Float32Array(N), land: new Float32Array(N).fill(40),
    covP: new Uint8Array(N), covF: new Uint8Array(N), covS: new Uint8Array(N),
    lots: new Map(), nextId: 1,
    money: 20000, tax: 7, day: 0, month: 0, year: 2030,
    pop: 0, jobsC: 0, jobsI: 0, demand: { r: 1, c: 0.5, i: 0.8 }, happy: 60,
    goal: 0, milestone: 0, lastIncome: 0, lastUpkeep: 0,
    version: 1, roadVer: 1, railVer: 1, powerDirty: true,
    cnt: {}, dirty: null,
  };
  generate(w);
  countAll(w);
  return w;
}

// Every new map is different: random coastlines (none, one side, a corner, or an island),
// 0-2 rivers running either way, a few lakes, and forests of varying thickness.
function generate(w) {
  for (let attempt = 0; attempt < 8; attempt++) {
    if (generateOnce(w, w.seed + attempt * 7919)) break;
  }
  computeWaterDist(w);
}
function generateOnce(w, seed) {
  const r = mulberry(seed);
  const n1 = noiseMaker(seed + 1), n2 = noiseMaker(seed + 2), n3 = noiseMaker(seed + 3), n4 = noiseMaker(seed + 4), n5 = noiseMaker(seed + 5);
  w.water.fill(0); w.type.fill(0); w.flower.fill(0);
  // --- coast
  const roll = r();
  let sides = [];
  if (roll < 0.18) sides = [];
  else if (roll < 0.58) sides = [(r() * 4) | 0];
  else if (roll < 0.82) { const s = (r() * 4) | 0; sides = [s, (s + 1) & 3]; }
  else sides = ['island'];
  const depth = 5 + r() * 9;
  // --- rivers
  const rivers = [];
  const nr = r() < 0.2 ? 0 : r() < 0.7 ? 1 : 2;
  for (let k = 0; k < nr; k++) rivers.push({ vert: r() < 0.5, base: 0.15 + r() * 0.7, amp: 8 + r() * 22, freq: 10 + r() * 14, wid: 1.1 + r() * 1.4, ph: r() * 100 });
  // --- lakes
  const lakes = [];
  const nl = (r() * 4) | 0;
  for (let k = 0; k < nl; k++) lakes.push({ x: 8 + r() * (MW - 16), y: 8 + r() * (MH - 16), rad: 2.5 + r() * 5 });
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    const i = y * MW + x;
    let wet = false;
    for (const s of sides) {
      if (s === 'island') {
        const d = Math.hypot((x - MW / 2) / (MW / 2), (y - MH / 2) / (MH / 2));
        if (d > 0.86 + (n1(x / 9, y / 9) - 0.5) * 0.35) wet = true;
        continue;
      }
      const edge = s === 0 ? y : s === 1 ? MW - 1 - x : s === 2 ? MH - 1 - y : x;
      const along = s === 0 || s === 2 ? x : y;
      if (edge < depth + (n1(along / 9, s * 3.7) - 0.5) * 12) wet = true;
    }
    for (const rv of rivers) {
      const a = rv.vert ? y : x, p = rv.vert ? x : y, len = rv.vert ? MW : MH;
      const c = rv.base * len + (n2(a / rv.freq, rv.ph) - 0.5) * rv.amp;
      const wd = rv.wid + n3(a / 10, rv.ph + 2.2) * 1.4;
      if (Math.abs(p - c) < wd) wet = true;
    }
    for (const L of lakes) if (Math.hypot((x - L.x) * 0.9, y - L.y) < L.rad + (n4(x / 4, y / 4) - 0.5) * 3) wet = true;
    w.water[i] = wet ? 1 : 0;
    w.vari[i] = (r() * 256) | 0;
  }
  // Clear speckle water tiles (single isolated tiles look odd).
  for (let pass = 0; pass < 2; pass++)
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
      const i = y * MW + x; let wn = 0;
      for (let d = 0; d < 4; d++) { const nx = x + DX[d], ny = y + DY[d]; if (!inb(nx, ny) || w.water[ny * MW + nx]) wn++; }
      if (w.water[i] && wn <= 1) w.water[i] = 0;
      if (!w.water[i] && wn >= 3) w.water[i] = 1;
    }
  // need plenty of dry land, especially near the middle where the camera starts
  let land = 0, mid = 0;
  for (let i = 0; i < N; i++) if (!w.water[i]) land++;
  for (let y = (MH / 2 - 8) | 0; y < MH / 2 + 8; y++) for (let x = (MW / 2 - 12) | 0; x < MW / 2 + 12; x++) if (!w.water[y * MW + x]) mid++;
  if (land < N * 0.5 || mid < 24 * 16 * 0.6) return false;
  // --- forests: thickness and style vary per map
  const forestT = 0.5 + r() * 0.14, sparse = 0.015 + r() * 0.05;
  const ccx = MW * (0.4 + r() * 0.2), ccy = MH * (0.4 + r() * 0.2);
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    const i = y * MW + x;
    if (w.water[i]) continue;
    const f = n5(x / 10 + 50, y / 10 + 50);
    const clear = Math.hypot((x - ccx) / 14, (y - ccy) / 10) < 1;
    const p = clear ? (f > 0.68 ? 0.4 : 0.01) : (f > forestT ? 0.85 : sparse);
    if (r() < p) w.type[i] = TT.TREE;
    else if (r() < 0.08) w.flower[i] = 1 + ((r() * 4) | 0);
  }
  return true;
}

function computeWaterDist(w) {
  const q = [];
  for (let i = 0; i < N; i++) { if (w.water[i]) { w.wdist[i] = 0; q.push(i); } else w.wdist[i] = 255; }
  for (let h = 0; h < q.length; h++) {
    const i = q[h], x = i % MW, y = (i / MW) | 0;
    for (let d = 0; d < 4; d++) {
      const nx = x + DX[d], ny = y + DY[d]; if (!inb(nx, ny)) continue;
      const j = ny * MW + nx; if (w.wdist[j] > w.wdist[i] + 1) { w.wdist[j] = w.wdist[i] + 1; if (w.wdist[j] < 8) q.push(j); }
    }
  }
}

// ---------------------------------------------------------------- connectivity
export function roadConn(w, i, d) {
  const t = w.type[i];
  if (t === TT.ROAD) return true;
  if (t === TT.ROADRAIL || t === TT.ROADWIRE) return (d & 1) === w.axis[i];
  return false;
}
export function railConn(w, i, d) {
  const t = w.type[i];
  if (t === TT.RAIL) return true;
  if (t === TT.ROADRAIL) return (d & 1) !== w.axis[i];
  return false;
}
export function wireConn(w, i, d) {
  const t = w.type[i];
  if (t === TT.WIRE) return true;
  if (t === TT.ROADWIRE) return (d & 1) !== w.axis[i];
  return false;
}
export function link(fn, w, x, y, d) {
  const nx = x + DX[d], ny = y + DY[d];
  if (!inb(nx, ny)) return false;
  return fn(w, y * MW + x, d) && fn(w, ny * MW + nx, opp(d));
}
export const roadLink = (w, x, y, d) => link(roadConn, w, x, y, d);
export const railLink = (w, x, y, d) => link(railConn, w, x, y, d);

function linkDirs(fn, w, x, y) { const out = []; for (let d = 0; d < 4; d++) if (link(fn, w, x, y, d)) out.push(d); return out; }

// ---------------------------------------------------------------- dirty tracking
export function touch(w, x0, y0, x1, y1) {
  if (x1 === undefined) { x1 = x0; y1 = y0; }
  const d = w.dirty;
  if (!d) w.dirty = { x0, y0, x1, y1 };
  else { d.x0 = Math.min(d.x0, x0); d.y0 = Math.min(d.y0, y0); d.x1 = Math.max(d.x1, x1); d.y1 = Math.max(d.y1, y1); }
  w.version++;
  w.powerDirty = true;
}

// ---------------------------------------------------------------- lots
export function addLot(w, k, x, y, bw, bh, z = 0) {
  const id = w.nextId++;
  const lot = { id, k, x, y, w: bw, h: bh, lv: 1, v: (Math.random() * 1e9) | 0, build: 0, pow: false, fire: 0, z, spr: null, name: null };
  for (let yy = y; yy < y + bh; yy++) for (let xx = x; xx < x + bw; xx++) {
    const i = yy * MW + xx; w.type[i] = TT.LOT; w.lotId[i] = id; w.zone[i] = z; w.flower[i] = 0;
  }
  lot.wf = waterSides(w, x, y, bw, bh);
  w.lots.set(id, lot);
  touch(w, x - 1, y - 1, x + bw, y + bh);
  if (k === 'airport' || k === 'stadium' || BLD[k]) w.roadVer++;
  return lot;
}

// mode: 'clear' -> bare land, 'rubble' -> rubble (zone kept), 'zone' -> empty zone kept
export function removeLot(w, id, mode = 'clear') {
  const lot = w.lots.get(id); if (!lot) return;
  for (let yy = lot.y; yy < lot.y + lot.h; yy++) for (let xx = lot.x; xx < lot.x + lot.w; xx++) {
    const i = yy * MW + xx; w.lotId[i] = -1;
    if (mode === 'rubble') { w.type[i] = TT.RUBBLE; w.rub[i] = 50 + ((Math.random() * 30) | 0); }
    else if (mode === 'zone' && w.zone[i]) w.type[i] = TT.ZONE;
    else { w.type[i] = TT.LAND; w.zone[i] = 0; }
  }
  w.lots.delete(id);
  touch(w, lot.x - 1, lot.y - 1, lot.x + lot.w, lot.y + lot.h);
  emit('lotRemoved', lot);
}

// Bitmask of footprint sides that touch open water: 1=N 2=E 4=S 8=W.
export function waterSides(w, x, y, bw, bh) {
  const open = (xx, yy) => inb(xx, yy) && w.water[yy * MW + xx] && !w.type[yy * MW + xx];
  let m = 0;
  for (let xx = x; xx < x + bw; xx++) { if (open(xx, y - 1)) m |= 1; if (open(xx, y + bh)) m |= 4; }
  for (let yy = y; yy < y + bh; yy++) { if (open(x - 1, yy)) m |= 8; if (open(x + bw, yy)) m |= 2; }
  return m;
}

export function lotAt(w, x, y) { if (!inb(x, y)) return null; const id = w.lotId[y * MW + x]; return id >= 0 ? w.lots.get(id) : null; }

// ---------------------------------------------------------------- tool planning
export function linePath(x0, y0, x1, y1) {
  const pts = [];
  const push = (x, y, ax) => {
    const l = pts[pts.length - 1];
    if (l && l.x === x && l.y === y) { if (l.ax !== ax) l.ax = -1; return; }
    pts.push({ x, y, ax });
  };
  if (x0 === x1 && y0 === y1) return [{ x: x0, y: y0, ax: -1 }];
  const hFirst = Math.abs(x1 - x0) >= Math.abs(y1 - y0);
  const hor = (y) => { const sx = x1 > x0 ? 1 : -1; for (let x = x0; ; x += sx) { push(x, y, 1); if (x === x1) break; } };
  const ver = (x) => { const sy = y1 > y0 ? 1 : -1; for (let y = y0; ; y += sy) { push(x, y, 0); if (y === y1) break; } };
  if (hFirst) { if (x0 !== x1) hor(y0); if (y0 !== y1) { if (x0 === x1) ver(x0); else { const sy = y1 > y0 ? 1 : -1; for (let y = y0; ; y += sy) { push(x1, y, 0); if (y === y1) break; } } } }
  else { if (y0 !== y1) ver(x0); if (x0 !== x1) { const sx = x1 > x0 ? 1 : -1; for (let x = x0; ; x += sx) { push(x, y1, 1); if (x === x1) break; } } }
  return pts;
}

function rectTiles(x0, y0, x1, y1) {
  const out = [];
  const ax = Math.min(x0, x1), bx = Math.max(x0, x1), ay = Math.min(y0, y1), by = Math.max(y0, y1);
  for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) if (inb(x, y)) out.push({ x, y });
  return out;
}

export const LINE_TOOLS = { road: 1, rail: 1, wire: 1 };
export const RECT_TOOLS = { R: 1, C: 1, I: 1, bulldoze: 1, trees: 1 };

export function footprint(kind, tx, ty) {
  const b = BLD[kind];
  return { x: tx - ((b.w - 1) >> 1), y: ty - ((b.h - 1) >> 1), w: b.w, h: b.h };
}

// Returns {tiles:[{x,y,ok,op,cost}], cost, any}
export function plan(w, tool, x0, y0, x1, y1) {
  const res = { tiles: [], cost: 0, any: false, tool };
  const add = (x, y, ok, op, cost = 0, extra) => {
    res.tiles.push({ x, y, ok, op, cost, ...extra });
    if (ok && op) { res.cost += cost; res.any = true; }
  };
  if (LINE_TOOLS[tool]) {
    for (const p of linePath(x0, y0, x1, y1)) {
      if (!inb(p.x, p.y)) continue;
      const i = p.y * MW + p.x, t = w.type[i], wet = w.water[i];
      if (tool === 'road') {
        if (isRoadT(t)) add(p.x, p.y, true, null);
        else if (t === TT.LAND || t === TT.TREE || t === TT.ZONE || t === TT.RUBBLE) add(p.x, p.y, true, 'road', wet ? COST.road * COST.bridge : COST.road + (t === TT.TREE ? 2 : 0));
        else if (t === TT.RAIL && p.ax >= 0 && !wet && linkDirs(railConn, w, p.x, p.y).every((d) => (d & 1) !== p.ax)) add(p.x, p.y, true, 'roadrail', 30, { ax: p.ax });
        else if (t === TT.WIRE && p.ax >= 0 && !wet && linkDirs(wireConn, w, p.x, p.y).every((d) => (d & 1) !== p.ax)) add(p.x, p.y, true, 'roadwire', COST.road, { ax: p.ax });
        else add(p.x, p.y, false, null);
      } else if (tool === 'rail') {
        if (isRailT(t)) add(p.x, p.y, true, null);
        else if (t === TT.LAND || t === TT.TREE || t === TT.ZONE || t === TT.RUBBLE) add(p.x, p.y, true, 'rail', wet ? COST.rail * COST.bridge : COST.rail + (t === TT.TREE ? 2 : 0));
        else if (t === TT.ROAD && p.ax >= 0 && !wet && linkDirs(roadConn, w, p.x, p.y).every((d) => (d & 1) !== p.ax)) add(p.x, p.y, true, 'roadrail', 30, { ax: 1 - p.ax });
        else add(p.x, p.y, false, null);
      } else if (tool === 'wire') {
        if (isWireT(t) || t === TT.ZONE || t === TT.LOT) add(p.x, p.y, true, null);
        else if (t === TT.LAND || t === TT.TREE || t === TT.RUBBLE) add(p.x, p.y, true, 'wire', wet ? COST.wire * 4 : COST.wire);
        else if (t === TT.ROAD && p.ax >= 0 && !wet && linkDirs(roadConn, w, p.x, p.y).every((d) => (d & 1) !== p.ax)) add(p.x, p.y, true, 'roadwire', COST.wire, { ax: 1 - p.ax });
        else add(p.x, p.y, false, null);
      }
    }
  } else if (RECT_TOOLS[tool]) {
    const seen = new Set();
    for (const p of rectTiles(x0, y0, x1, y1)) {
      const i = p.y * MW + p.x, t = w.type[i], wet = w.water[i];
      if (tool === 'bulldoze') {
        if (t === TT.LOT) {
          const id = w.lotId[i];
          if (seen.has(id)) { add(p.x, p.y, true, null); continue; }
          seen.add(id); const lot = w.lots.get(id);
          add(p.x, p.y, true, 'unlot', 5 * lot.w * lot.h, { id });
        } else if (t === TT.LAND) add(p.x, p.y, !wet, null);
        else add(p.x, p.y, true, 'clear', t === TT.TREE ? COST.clearTree : t === TT.ZONE ? 1 : COST.bulldoze, t === TT.TREE ? { tree: 1 } : undefined);
      } else if (tool === 'trees') {
        if (t === TT.LAND && !wet) add(p.x, p.y, true, 'tree', COST.tree); else add(p.x, p.y, false, null);
      } else {
        const z = ZONE_KINDS[tool];
        if (wet) add(p.x, p.y, false, null);
        else if (t === TT.LAND || t === TT.TREE) add(p.x, p.y, true, 'zone', COST.zone + (t === TT.TREE ? 2 : 0), { z });
        else if (t === TT.ZONE && w.zone[i] !== z) add(p.x, p.y, true, 'zone', COST.zone, { z });
        else if (t === TT.ZONE) add(p.x, p.y, true, null);
        else add(p.x, p.y, false, null);
      }
    }
  } else if (BLD[tool]) {
    const fp = footprint(tool, x1, y1);
    let ok = true, cost = BLD[tool].cost;
    for (let y = fp.y; y < fp.y + fp.h; y++) for (let x = fp.x; x < fp.x + fp.w; x++) {
      if (!inb(x, y)) { ok = false; continue; }
      const i = y * MW + x, t = w.type[i];
      if (w.water[i] || !(t === TT.LAND || t === TT.TREE)) ok = false;
      if (t === TT.TREE) cost += 3;
    }
    res.fp = fp;
    for (let y = fp.y; y < fp.y + fp.h; y++) for (let x = fp.x; x < fp.x + fp.w; x++) res.tiles.push({ x, y, ok, op: ok ? 'b' : null, cost: 0 });
    if (ok) { res.cost = cost; res.any = true; }
    res.ok = ok;
  }
  return res;
}

export function applyPlan(w, pl) {
  if (!pl || !pl.any) return { ok: false, why: 'nothing' };
  if (pl.cost > w.money) return { ok: false, why: 'money' };
  recordUndo(w, pl);
  w.money -= pl.cost;
  let touchedRoad = false, touchedRail = false;
  const removedLots = [];
  if (pl.fp) {
    const fp = pl.fp;
    for (let y = fp.y; y < fp.y + fp.h; y++) for (let x = fp.x; x < fp.x + fp.w; x++) w.type[y * MW + x] = TT.LAND;
    const lot = addLot(w, pl.tool, fp.x, fp.y, fp.w, fp.h, 0);
    emit('placed', { tool: pl.tool, lot });
    return { ok: true, lot };
  }
  for (const p of pl.tiles) {
    if (!p.ok || !p.op) continue;
    const i = p.y * MW + p.x;
    switch (p.op) {
      case 'road': w.type[i] = TT.ROAD; w.zone[i] = 0; touchedRoad = true; break;
      case 'rail': w.type[i] = TT.RAIL; w.zone[i] = 0; touchedRail = true; break;
      case 'wire': w.type[i] = TT.WIRE; w.zone[i] = 0; break;
      case 'roadrail': w.type[i] = TT.ROADRAIL; w.axis[i] = p.ax; touchedRoad = touchedRail = true; break;
      case 'roadwire': w.type[i] = TT.ROADWIRE; w.axis[i] = p.ax; touchedRoad = true; break;
      case 'zone': w.type[i] = TT.ZONE; w.zone[i] = p.z; w.flower[i] = 0; break;
      case 'tree': w.type[i] = TT.TREE; break;
      case 'clear': {
        const t = w.type[i];
        if (isRoadT(t)) touchedRoad = true;
        if (isRailT(t)) touchedRail = true;
        w.type[i] = TT.LAND; w.zone[i] = 0; w.rub[i] = 0; break;
      }
      case 'unlot': { const RL = w.lots.get(p.id); if (RL) removedLots.push(RL); removeLot(w, p.id, 'clear'); touchedRoad = true; break; }
    }
    touch(w, p.x - 1, p.y - 1, p.x + 1, p.y + 1);
  }
  if (touchedRoad) w.roadVer++;
  if (touchedRail) w.railVer++;
  emit('placed', { tool: pl.tool, tiles: pl.tiles.filter((t) => t.ok && t.op), removed: removedLots });
  return { ok: true };
}

// ---------------------------------------------------------------- undo
// Each build/bulldoze remembers the tiles it changed (and any buildings it knocked down),
// so Undo can put exactly those back and refund the money without rewinding the whole city.
const UNDO_MAX = 40;
function recordUndo(w, pl) {
  const idx = new Set(), removed = [];
  if (pl.fp) { for (let y = pl.fp.y; y < pl.fp.y + pl.fp.h; y++) for (let x = pl.fp.x; x < pl.fp.x + pl.fp.w; x++) idx.add(y * MW + x); }
  for (const p of pl.tiles) {
    if (!p.ok || !p.op || p.op === 'b') continue;
    if (p.op === 'unlot') {
      const L = w.lots.get(p.id); if (!L) continue;
      removed.push({ ...L, fire: 0, abduct: 0 });
      for (let y = L.y; y < L.y + L.h; y++) for (let x = L.x; x < L.x + L.w; x++) idx.add(y * MW + x);
    } else idx.add(p.y * MW + p.x);
  }
  const tiles = [];
  for (const i of idx) tiles.push([i, w.type[i], w.zone[i], w.axis[i], w.flower[i], w.rub[i]]);
  (w.undo || (w.undo = [])).push({ tool: pl.tool, cost: pl.cost, tiles, removed });
  if (w.undo.length > UNDO_MAX) w.undo.shift();
}
export function canUndo(w) { return !!(w.undo && w.undo.length); }
export function undo(w) {
  const u = w.undo && w.undo.pop();
  if (!u) return null;
  const set = new Set(u.tiles.map((t) => t[0]));
  // knock out whatever now stands on those tiles (things built by the action, or grown on its zones)
  for (const i of set) {
    const id = w.lotId[i];
    if (id >= 0 && w.lots.has(id)) removeLot(w, id, 'zone');
  }
  let x0 = MW, y0 = MH, x1 = 0, y1 = 0;
  for (const [i, t, z, ax, fl, rb] of u.tiles) {
    w.type[i] = t; w.zone[i] = z; w.axis[i] = ax; w.flower[i] = fl; w.rub[i] = rb; w.lotId[i] = -1;
    const x = i % MW, y = (i / MW) | 0;
    x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
  }
  for (const L of u.removed) {
    L.spr = null;
    for (let y = L.y; y < L.y + L.h; y++) for (let x = L.x; x < L.x + L.w; x++) { const i = y * MW + x; w.type[i] = TT.LOT; w.lotId[i] = L.id; w.zone[i] = L.z || 0; }
    w.lots.set(L.id, L);
  }
  w.money += u.cost;
  if (x1 >= x0) touch(w, x0 - 1, y0 - 1, x1 + 1, y1 + 1);
  w.roadVer++; w.railVer++; w.powerDirty = true;
  return u;
}

// ---------------------------------------------------------------- counting
export function countAll(w) {
  const c = { road: 0, rail: 0, wire: 0, xing: 0, zoneR: 0, zoneC: 0, zoneI: 0, R: 0, C: 0, I: 0, plants: 0, fire: 0, police: 0, school: 0, airport: 0, stadium: 0, park: 0, plaza: 0, coal: 0, solar: 0, wind: 0, nuclear: 0, station: 0, trees: 0, water: 0 };
  for (let i = 0; i < N; i++) {
    const t = w.type[i];
    if (isRoadT(t)) c.road++;
    if (isRailT(t)) c.rail++;
    if (isWireT(t)) c.wire++;
    if (t === TT.ROADRAIL) c.xing++;
    if (t === TT.TREE) c.trees++;
    if (w.water[i]) c.water++;
    if (w.zone[i] && (t === TT.ZONE || t === TT.LOT || t === TT.RUBBLE)) c['zone' + ZK[w.zone[i]]]++;
  }
  for (const lot of w.lots.values()) {
    c[lot.k] = (c[lot.k] || 0) + 1;
    if (BLD[lot.k] && BLD[lot.k].cap) c.plants++;
  }
  w.cnt = c; w.cntVer = w.version;
}

// ---------------------------------------------------------------- power
// How far power spreads through roads/zones from a plant or a power line. Power lines themselves carry it with no loss.
export const POWER_RANGE = { wind: 9, solar: 16, coal: 24, nuclear: 36 };
export function computePower(w) {
  w.powerDirty = false;
  w.power.fill(0);
  const reach = w.reach || (w.reach = new Int16Array(N));
  reach.fill(-1);
  // Power travels along roads, zones/buildings and power lines.
  const conductive = (i) => { const t = w.type[i]; return t === TT.ZONE || t === TT.LOT || isWireT(t) || isRoadT(t) || t === TT.RUBBLE; };
  const cost = (i) => (isWireT(w.type[i]) ? 0 : 1);
  // 1) reach: spread outward from every finished plant, losing strength with distance
  const buckets = []; let maxR = 0;
  for (const P0 of w.lots.values()) {
    const b = BLD[P0.k]; if (!b || !b.cap || P0.build < 1) continue;
    const r = POWER_RANGE[P0.k];
    for (let y = P0.y; y < P0.y + P0.h; y++) for (let x = P0.x; x < P0.x + P0.w; x++) {
      const i = y * MW + x;
      if (r > reach[i]) { reach[i] = r; (buckets[r] || (buckets[r] = [])).push(i); if (r > maxR) maxR = r; }
    }
  }
  for (let r = maxR; r >= 0; r--) {
    const bk = buckets[r]; if (!bk) continue;
    for (const i of bk) {
      if (reach[i] !== r) continue;
      const x = i % MW, y = (i / MW) | 0;
      for (let d = 0; d < 4; d++) {
        const nx = x + DX[d], ny = y + DY[d]; if (!inb(nx, ny)) continue;
        const j = ny * MW + nx; if (!conductive(j)) continue;
        const nr = r - cost(j);
        if (nr >= 0 && nr > reach[j]) { reach[j] = nr; (buckets[nr] || (buckets[nr] = [])).push(j); }
        // power lines are lossless: they pass on the full strength they received
      }
    }
  }
  // 2) networks: plants joined by roads/lines share their capacity
  const comp = new Int32Array(N).fill(-1);
  let cid = 0, need = 0, cap = 0;
  for (const lot of w.lots.values()) { lot.pow = false; lot.powWhy = 'none'; }
  for (const plant of w.lots.values()) {
    const b = BLD[plant.k]; if (!b || !b.cap) continue;
    const si = plant.y * MW + plant.x;
    if (comp[si] >= 0) continue;
    const q = [si]; comp[si] = cid;
    const order = [];
    let capacity = 0; const lotsSeen = new Set();
    for (let h = 0; h < q.length; h++) {
      const i = q[h]; const x = i % MW, y = (i / MW) | 0;
      const id = w.lotId[i];
      if (id >= 0 && !lotsSeen.has(id)) {
        lotsSeen.add(id); const L = w.lots.get(id);
        if (L) { const bb = BLD[L.k]; if (bb && bb.cap) { if (L.build >= 1) capacity += bb.cap; } else order.push(L); }
      }
      for (let d = 0; d < 4; d++) {
        const nx = x + DX[d], ny = y + DY[d]; if (!inb(nx, ny)) continue;
        const j = ny * MW + nx; if (comp[j] >= 0 || !conductive(j)) continue;
        comp[j] = cid; q.push(j);
      }
    }
    // closest buildings get power first
    const lr = (L) => { let m = -1; for (let y = L.y; y < L.y + L.h; y++) for (let x = L.x; x < L.x + L.w; x++) m = Math.max(m, reach[y * MW + x]); return m; };
    for (const L of order) L._r = lr(L);
    order.sort((a, b2) => b2._r - a._r);
    let used = 0;
    for (const L of order) {
      if (!needsPower(L)) continue;
      if (capacity <= 0) { L.powWhy = 'none'; continue; }
      if (L._r < 0) { L.powWhy = 'far'; continue; }
      const dem = powerNeed(L);
      if (used + dem <= capacity) { used += dem; L.pow = true; L.powWhy = ''; } else L.powWhy = 'short';
    }
    if (capacity > 0) for (const i of q) if (reach[i] >= 0) w.power[i] = 1;
    for (const id of lotsSeen) { const L = w.lots.get(id); if (L && BLD[L.k] && BLD[L.k].cap) { L.pow = true; L.powWhy = ''; } }
    need += used; cap += capacity;
    cid++;
  }
  let totalNeed = 0;
  for (const L of w.lots.values()) totalNeed += powerNeed(L);
  w.powerNeed = totalNeed; w.powerCap = cap; w.powerUsed = need;
}

function powerNeed(L) {
  if (isZoneLot(L)) return L.w * L.h * L.lv;
  const b = BLD[L.k];
  if (b && b.needPower) return b.w * b.h;
  return 0;
}
export function needsPower(L) { return isZoneLot(L) || (BLD[L.k] && BLD[L.k].needPower); }

// ---------------------------------------------------------------- growth
function hasRoad(w, x, y, bw, bh, r = 2) {
  for (let yy = y - r; yy < y + bh + r; yy++) for (let xx = x - r; xx < x + bw + r; xx++) {
    if (!inb(xx, yy)) continue;
    if (isRoadT(w.type[yy * MW + xx])) return true;
  }
  return false;
}
export function lotHasRoad(w, L) { return hasRoad(w, L.x, L.y, L.w, L.h); }

function zoneList(w) {
  if (w._zlv === w.version) return w._zl;
  const zl = [], zlots = [];
  for (let i = 0; i < N; i++) if (w.type[i] === TT.ZONE) zl.push(i);
  for (const L of w.lots.values()) if (isZoneLot(L)) zlots.push(L);
  w._zl = zl; w._zlots = zlots; w._zlv = w.version;
  return zl;
}

function trySpawn(w, i) {
  const z = w.zone[i]; const zk = ZK[z];
  const dem = w.demand[zk.toLowerCase()];
  const p = dem > 0 ? 0.25 + 0.6 * dem : 0.02;
  if (Math.random() > p) return;
  if (!w.power[i]) return;
  const x = i % MW, y = (i / MW) | 0;
  const pop = w.pop;
  const shapes = [
    [1, 1, 4], [2, 1, 3], [1, 2, 3], [2, 2, 2 + pop / 400],
    [3, 2, Math.min(4, pop / 600)], [2, 3, Math.min(4, pop / 600)], [3, 3, Math.min(4, pop / 1000)],
  ];
  if (zk === 'I') { shapes[3][2] += 1.5; shapes[4][2] += 1; shapes[6][2] += 0.5; }
  // weighted shuffle
  const order = shapes.map((s) => ({ s, k: Math.pow(Math.random(), 1 / Math.max(0.01, s[2])) })).sort((a, b) => b.k - a.k);
  for (const { s } of order) {
    const [bw, bh] = s;
    for (let oy = 0; oy < bh; oy++) for (let ox = 0; ox < bw; ox++) {
      const ax = x - ox, ay = y - oy;
      if (fits(w, ax, ay, bw, bh, z)) {
        const lot = addLot(w, zk, ax, ay, bw, bh, z);
        emit('grow', lot);
        return;
      }
    }
  }
}
function fits(w, x, y, bw, bh, z) {
  if (!inb(x, y) || !inb(x + bw - 1, y + bh - 1)) return false;
  for (let yy = y; yy < y + bh; yy++) for (let xx = x; xx < x + bw; xx++) {
    const i = yy * MW + xx;
    if (w.type[i] !== TT.ZONE || w.zone[i] !== z || !w.power[i]) return false;
  }
  return hasRoad(w, x, y, bw, bh);
}

function tryUpgrade(w, L) {
  if (L.build < 1 || !L.pow || L.fire > 0) return;
  const dem = w.demand[L.k.toLowerCase()];
  if (dem <= 0.05) return;
  if (L.lv >= maxLevel(w, L)) return;
  if (L.k === 'R' && L.mood && L.mood.score < 30) return;
  const land = w.land[L.y * MW + L.x];
  const need = L.k === 'I' ? [[0, 0], [0, 0], [200, 0], [1200, 0]] : [[0, 0], [0, 0], [100, 22], [700, 32], [2500, 44]];
  const [p, lv] = need[L.lv + 1];
  if (w.pop < p || land < lv) return;
  if (Math.random() > 0.05 + 0.22 * dem) return;
  if (!lotHasRoad(w, L)) return;
  L.lv++; L.build = 0.05; L.spr = null; L.upg = true;
  w.version++; w.powerDirty = true;
  emit('upgrade', L);
}

function tally(w) {
  let pop = 0, jc = 0, ji = 0, wfp = 0, wfj = 0;
  for (const L of w.lots.values()) {
    if (!isZoneLot(L) || L.build < 1 || !L.pow) continue;
    const a = L.w * L.h;
    if (L.k === 'R') { pop += a * RPOP[L.lv]; if (L.wf) wfp += a * RPOP[L.lv]; }
    else if (L.k === 'C') { jc += a * CJOB[L.lv]; if (L.wf) wfj += a * CJOB[L.lv]; }
    else ji += a * IJOB[L.lv];
  }
  w.pop = pop; w.jobsC = jc; w.jobsI = ji; w.popWF = wfp; w.jobsWF = wfj;
}
export function lotPeople(L) {
  const a = L.w * L.h;
  if (L.k === 'R') return { res: a * RPOP[L.lv] };
  if (L.k === 'C') return { jobs: a * CJOB[L.lv] };
  if (L.k === 'I') return { jobs: a * IJOB[L.lv] };
  return {};
}

function computeDemand(w) {
  const c = w.cnt, pop = w.pop, jobs = w.jobsC + w.jobsI;
  const fun = (c.park || 0) * 8 + (c.plaza || 0) * 25 + (c.stadium || 0) * 300 + (c.school || 0) * 60;
  const air = (c.airport || 0) * 150 + (c.station || 0) * 40;
  const tx = (7 - w.tax) * 0.06;
  const hap = (w.happy - 50) / 220;
  const r = (jobs * 1.3 + 70 + fun + air * 0.5 - pop) / (70 + pop * 0.25) + tx + hap;
  const cc = (pop * 0.32 + 18 + air - w.jobsC) / (25 + pop * 0.12) + tx;
  const ii = (pop * 0.42 + 35 - w.jobsI) / (30 + pop * 0.15) + tx;
  w.demand.r = clamp(r, -1, 1); w.demand.c = clamp(cc, -1, 1); w.demand.i = clamp(ii, -1, 1);
}

// ---------------------------------------------------------------- maps
function blur(src, passes) {
  let a = Float32Array.from(src), b = new Float32Array(N);
  for (let p = 0; p < passes; p++) {
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
      let s = 0, n = 0;
      for (let yy = y - 1; yy <= y + 1; yy++) for (let xx = x - 1; xx <= x + 1; xx++) if (inb(xx, yy)) { s += a[yy * MW + xx]; n++; }
      b[y * MW + x] = s / n;
    }
    const t = a; a = b; b = t;
  }
  return a;
}

export function computeMaps(w) {
  w.covP.fill(0); w.covF.fill(0); w.covS.fill(0);
  const e = new Float32Array(N), g = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const t = w.type[i];
    if (t === TT.TREE) g[i] = 1;
    else if (isRoadT(t)) e[i] = 1.5;
  }
  for (const L of w.lots.values()) {
    const b = BLD[L.k];
    const cov = L.k === 'police' ? w.covP : L.k === 'fire' ? w.covF : L.k === 'school' ? w.covS : null;
    if (cov && L.build >= 1) {
      const cx = L.x + L.w / 2, cy = L.y + L.h / 2, r = b.r;
      for (let y = Math.max(0, Math.floor(cy - r)); y < Math.min(MH, cy + r); y++)
        for (let x = Math.max(0, Math.floor(cx - r)); x < Math.min(MW, cx + r); x++)
          if ((x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2 <= r * r) cov[y * MW + x] = 1;
    }
    let em = 0, gr = 0;
    if (L.k === 'I') em = 10 * L.lv; else if (L.k === 'coal') em = 40; else if (L.k === 'nuclear') em = 3; else if (L.k === 'airport') em = 6;
    else if (L.k === 'C') em = 1.5 * L.lv; else if (L.k === 'park') gr = 4; else if (L.k === 'plaza') gr = 4; else if (L.k === 'stadium') gr = 1;
    for (let y = L.y; y < L.y + L.h; y++) for (let x = L.x; x < L.x + L.w; x++) { e[y * MW + x] += em; g[y * MW + x] += gr; }
  }
  const pb = blur(e, 4), gb = blur(g, 2);
  for (let i = 0; i < N; i++) {
    w.poll[i] = clamp(pb[i] * 4, 0, 100);
    const wd = w.wdist[i];
    let lv = 28 + (wd > 0 && wd <= 3 ? (4 - wd) * 6 : 0) + Math.min(25, gb[i] * 30) + w.covP[i] * 8 + w.covS[i] * 8 + w.covF[i] * 4 - w.poll[i] * 0.7;
    w.land[i] = clamp(lv, 0, 100);
  }
}

// City happiness = average mood of everyone living in homes (weighted by residents).
function computeHappy(w) {
  let n = 0, s = 0;
  for (const L of w.lots.values()) {
    if (!isZoneLot(L) || L.build < 1) continue;
    L.mood = lotMood(w, L);
    if (L.k !== 'R') continue;
    const wt = L.w * L.h * L.lv;
    s += L.mood.score * wt; n += wt;
  }
  w.happy = n ? clamp(Math.round(s / n), 0, 100) : clamp(55 + (7 - w.tax) * 4, 0, 100);
}

// ---------------------------------------------------------------- building moods
// Looks around a building and lists what makes its people happy or sad.
const SAD_NEAR = { coal: [6, 26, 'A smoky power plant is right next door!'], nuclear: [5, 14, 'A nuclear plant next door? Eek!'], airport: [4, 14, 'Airplanes are SO loud here'], I: [3, 18, 'Noisy, smelly factories nearby'] };
const HAPPY_NEAR = { park: [4, 14, 'Love the park nearby'], plaza: [5, 16, 'The fountain plaza is lovely'], stadium: [10, 8, 'Go team! The stadium is close'], station: [6, 8, 'Handy train station nearby'] };
export function lotMood(w, L) {
  const R = 10, reasons = [];
  let score = 62;
  const near = {}; let trees = 0, rail = 99;
  const x0 = Math.max(0, L.x - R), x1 = Math.min(MW - 1, L.x + L.w - 1 + R), y0 = Math.max(0, L.y - R), y1 = Math.min(MH - 1, L.y + L.h - 1 + R);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const i = y * MW + x, t = w.type[i];
    const d = Math.max(0, L.x - x, x - (L.x + L.w - 1), L.y - y, y - (L.y + L.h - 1));
    if (t === TT.LOT) {
      const id = w.lotId[i]; if (id === L.id) continue;
      const O = w.lots.get(id); if (!O || (O.build < 1 && isZoneLot(O))) continue;
      const k = O.k === 'plaza' ? 'plaza' : O.k;
      if (near[k] === undefined || d < near[k]) near[k] = d;
    } else if (t === TT.TREE && d <= 2) trees++;
    else if ((t === TT.RAIL || t === TT.ROADRAIL) && d < rail) rail = d;
  }
  const add = (v, text) => { score += v; reasons.push({ v, text, good: v > 0 }); };
  const home = L.k === 'R';
  if (needsPower(L) && !L.pow) add(-28, 'No power! Lights are out');
  for (const k in SAD_NEAR) {
    const [r, v, text] = SAD_NEAR[k];
    if (k === 'I' && !home) continue;
    if (near[k] !== undefined && near[k] <= r) add(-Math.round(v * (1 - near[k] / (r + 2))) - 4, text);
  }
  if (home && rail <= 1) add(-7, 'Trains rumble by all night');
  const i0 = (L.y + (L.h >> 1)) * MW + L.x + (L.w >> 1);
  if (w.poll[i0] > 45) add(-10, 'The air is smoggy');
  if (L.wf) add(18, 'Beautiful water view');
  for (const k in HAPPY_NEAR) {
    const [r, v, text] = HAPPY_NEAR[k];
    if (near[k] !== undefined && near[k] <= r) add(v, text);
  }
  if (!(near.park <= 4) && !(near.plaza <= 5) && trees >= 3) add(7, 'Pretty trees all around');
  if (home && w.covS[i0]) add(7, 'A great school nearby');
  if (w.covP[i0]) add(5, 'Feels safe with police around');
  if (w.covF[i0]) add(4, 'Fire station keeps us safe');
  if (w.tax >= 11) add(-(w.tax - 9) * 3, 'Taxes are too high!');
  else if (w.tax <= 5) add(5, 'Low taxes, yay!');
  reasons.sort((a, b) => Math.abs(b.v) - Math.abs(a.v));
  const ind = Math.min(near.I ?? 99, near.coal ?? 99, near.nuclear ?? 99);
  return { score: clamp(Math.round(score), 0, 100), reasons, ind };
}
// Factories and power plants close by stop the fanciest homes from ever being built.
export function maxLevel(w, L) {
  if (L.k !== 'R') return MAXLV[L.k];
  const m = L.mood || (L.mood = lotMood(w, L));
  if (m.ind <= 3) return 2;
  if (m.ind <= 6) return 3;
  return 4;
}

// ---------------------------------------------------------------- simulation tick
export function simStep(w) {
  if (w.cntVer !== w.version) countAll(w);
  if (w.powerDirty) computePower(w);
  tally(w);
  computeDemand(w);
  const zl = zoneList(w);
  if (zl.length) for (let k = 0; k < 6; k++) { const i = zl[(Math.random() * zl.length) | 0]; if (w.type[i] === TT.ZONE) trySpawn(w, i); }
  const zlots = w._zlots;
  if (zlots && zlots.length) for (let k = 0; k < 2; k++) { const L = zlots[(Math.random() * zlots.length) | 0]; if (w.lots.has(L.id)) tryUpgrade(w, L); }
  stepFires(w);
  stepRubble(w);
  checkGoals(w);
  w.day++;
  if (w.day >= 30) { w.day = 0; monthly(w); }
}

function stepRubble(w) {
  for (let i = 0; i < N; i++) {
    if (w.type[i] !== TT.RUBBLE) continue;
    if (w.rub[i] > 0) { w.rub[i]--; continue; }
    w.type[i] = w.zone[i] ? TT.ZONE : TT.LAND;
    const x = i % MW, y = (i / MW) | 0;
    touch(w, x, y);
    emit('rubbleCleared', { x, y });
  }
}

function stepFires(w) {
  let burning = null;
  for (const L of w.lots.values()) {
    if (L.fire <= 0) continue;
    (burning || (burning = [])).push(L);
  }
  if (!burning) return;
  for (const L of burning) {
    L.fire++;
    const covered = w.covF[L.y * MW + L.x];
    if (covered && L.fire > 14) { L.fire = 0; emit('extinguish', L); continue; }
    if (Math.random() < 0.025) {
      const d = (Math.random() * 4) | 0;
      const nx = L.x + (d === 1 ? L.w : d === 3 ? -1 : (Math.random() * L.w) | 0);
      const ny = L.y + (d === 2 ? L.h : d === 0 ? -1 : (Math.random() * L.h) | 0);
      const n = lotAt(w, nx, ny);
      if (n && n.fire <= 0 && n.k !== 'park') n.fire = 1;
      else if (inb(nx, ny) && w.type[ny * MW + nx] === TT.TREE) { w.type[ny * MW + nx] = TT.LAND; touch(w, nx, ny); emit('treeBurn', { x: nx, y: ny }); }
    }
    if (L.fire > 60) { emit('burnt', L); removeLot(w, L.id, 'rubble'); }
  }
}

function checkGoals(w) {
  const g = GOALS[w.goal];
  if (g && g.ok(w)) { w.money += g.reward; w.goal++; emit('goal', { g, next: GOALS[w.goal] }); }
  const m = MILESTONES[w.milestone];
  if (m && w.pop >= m.pop) { w.milestone++; w.money += m.bonus; emit('milestone', m); }
}

export function upkeep(w) {
  const c = w.cnt;
  let u = c.road * 0.25 + c.rail * 0.4 + c.wire * 0.05;
  for (const L of w.lots.values()) { const b = BLD[L.k]; if (b) u += b.up; }
  return Math.round(u);
}

function monthly(w) {
  w.month++;
  if (w.month >= 12) { w.month = 0; w.year++; emit('newYear', w.year); }
  computeMaps(w);
  computeHappy(w);
  // waterfront homes and shops pay extra taxes (+60% / +50%)
  const income = Math.round((w.pop * 0.9 + w.jobsC * 0.8 + w.jobsI * 0.7 + (w.popWF || 0) * 0.54 + (w.jobsWF || 0) * 0.4) * (w.tax / 100) * 5);
  w.lastWF = Math.round(((w.popWF || 0) * 0.54 + (w.jobsWF || 0) * 0.4) * (w.tax / 100) * 5);
  const up = upkeep(w);
  w.money += income - up;
  w.lastIncome = income; w.lastUpkeep = up;
  // random fires (rare, rarer with a fire station nearby)
  for (const L of w.lots.values()) {
    if (!isZoneLot(L) || L.build < 1) continue;
    const p = (L.k === 'I' ? 0.0012 : 0.0005) * (w.covF[L.y * MW + L.x] ? 0.15 : 1);
    if (Math.random() < p) { L.fire = 1; emit('fireStart', L); }
  }
  emit('month', { income, up });
  if (G.settings.disasters && w.pop > 300 && Math.random() < 0.035) emit('randomDisaster');
}

// ---------------------------------------------------------------- save / load
function b64(arr) { const u = new Uint8Array(arr.buffer); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); }
function unb64(s, Ctor) { const bin = atob(s); const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return new Ctor(u.buffer); }
const ARR = { water: Uint8Array, type: Uint8Array, zone: Uint8Array, axis: Uint8Array, lotId: Int32Array, vari: Uint8Array, flower: Uint8Array, rub: Uint16Array };

export function serialize(w) {
  const o = { v: 1, seed: w.seed, name: w.name, money: w.money, tax: w.tax, day: w.day, month: w.month, year: w.year, goal: w.goal, milestone: w.milestone, nextId: w.nextId, happy: w.happy, arr: {}, lots: [] };
  for (const k in ARR) o.arr[k] = b64(w[k]);
  for (const L of w.lots.values()) o.lots.push([L.id, L.k, L.x, L.y, L.w, L.h, L.lv, L.v, L.z, L.build >= 1 ? 1 : L.build]);
  return JSON.stringify(o);
}

export function deserialize(str) {
  const o = JSON.parse(str);
  const w = newWorld(o.seed, o.name);
  for (const k in ARR) w[k] = unb64(o.arr[k], ARR[k]);
  w.lots.clear();
  for (const a of o.lots) w.lots.set(a[0], { id: a[0], k: a[1], x: a[2], y: a[3], w: a[4], h: a[5], lv: a[6], v: a[7], z: a[8], build: a[9], pow: false, fire: 0, spr: null });
  Object.assign(w, { money: o.money, tax: o.tax, day: o.day, month: o.month, year: o.year, goal: o.goal, milestone: o.milestone, nextId: o.nextId, happy: o.happy || 60 });
  computeWaterDist(w);
  for (const L of w.lots.values()) L.wf = waterSides(w, L.x, L.y, L.w, L.h);
  w.version++; w.roadVer++; w.railVer++; w.powerDirty = true;
  countAll(w); computePower(w); tally(w); computeMaps(w); computeDemand(w);
  return w;
}
