// Voxfall rules. No DOM in here, so the tests can run it in Node.
// The view reads `game.events` every frame and turns them into light and noise.

export const COLS = 10;
export const ROWS = 20;
export const BUF = 3; // hidden rows above the well
export const H = ROWS + BUF;

const BASE = {
  I: [4, [[0, 1], [1, 1], [2, 1], [3, 1]]],
  O: [2, [[0, 0], [1, 0], [0, 1], [1, 1]]],
  T: [3, [[1, 0], [0, 1], [1, 1], [2, 1]]],
  S: [3, [[1, 0], [2, 0], [0, 1], [1, 1]]],
  Z: [3, [[0, 0], [1, 0], [1, 1], [2, 1]]],
  J: [3, [[0, 0], [0, 1], [1, 1], [2, 1]]],
  L: [3, [[2, 0], [0, 1], [1, 1], [2, 1]]],
  D: [1, [[0, 0]]], // a single cell, for plugging gaps
};
export const TYPES = Object.keys(BASE);

// SHAPES[type][rot] = { cells:[[x,y]..], minX, maxX, minY, maxY, w, h, posture }
export const SHAPES = {};
for (const t of TYPES) {
  const [n, cells0] = BASE[t];
  let cells = cells0;
  SHAPES[t] = [];
  for (let r = 0; r < 4; r++) {
    const xs = cells.map((c) => c[0]), ys = cells.map((c) => c[1]);
    const s = { cells, minX: Math.min(...xs), maxX: Math.max(...xs), minY: Math.min(...ys), maxY: Math.max(...ys) };
    s.w = s.maxX - s.minX + 1;
    s.h = s.maxY - s.minY + 1;
    s.posture = s.w > s.h ? 'flat' : s.w < s.h ? 'tall' : 'both';
    SHAPES[t].push(s);
    cells = cells.map(([x, y]) => [n - 1 - y, x]);
  }
}

const KICKS = [[0, 0], [-1, 0], [1, 0], [0, -1], [-1, -1], [1, -1], [-2, 0], [2, 0], [0, -2]];

export const PERK_IDS = ['buster', 'laser', 'bomb', 'freeze', 'morph'];
export const MAX_PERKS = 3;
export const FREEZE_MS = 12000;

export const DISTRICTS = 5;
export const PACES = { chill: 1.35, street: 1, overclock: 0.72 };

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * clamp(t, 0, 1);

export class Game {
  constructor(opts = {}) {
    this.voice = !!opts.voice;
    this.pace = opts.pace || 'street';
    this.after = opts.after || 'drop'; // what happens once you call a column: 'drop' | 'hover'
    this.rng = opts.rng || Math.random;
    this.practice = !!opts.practice; // no gravity, used by the warm-up
    this.board = Array.from({ length: H }, () => Array(COLS).fill(null));
    this.bag = [];
    this.next = [];
    while (this.next.length < 4) this.next.push(this.draw());
    this.hold = null;
    this.holdUsed = false;
    this.score = 0;
    this.lines = 0;
    this.level = 1;
    this.combo = -1;
    this.lastQuad = false;
    this.charge = 0;
    this.perks = opts.perks ? [...opts.perks] : ['buster'];
    this.flow = 0;
    this.bestFlow = 0;
    this.freezeT = 0;
    this.think = 4200; // rolling estimate of how long you take to call a piece, ms
    this.speaking = false;
    this.talkPending = false; // a command is half spoken: never start the drop under it
    this.state = 'play'; // play | clearing | over
    this.events = [];
    this.pid = 0;
    this.p = null;
    this.time = 0;
    this.onSpawn = opts.onSpawn || null;
    this.spawn();
  }

  emit(t, d = {}) { this.events.push({ t, ...d }); }

  draw() {
    if (!this.bag.length) {
      this.bag = [...TYPES];
      for (let i = this.bag.length - 1; i > 0; i--) {
        const j = Math.floor(this.rng() * (i + 1));
        [this.bag[i], this.bag[j]] = [this.bag[j], this.bag[i]];
      }
    }
    const type = this.bag.pop();
    return { type, chip: this.rng() < 1 / 13 ? Math.floor(this.rng() * BASE[type][1].length) : -1 };
  }

  // ---------------------------------------------------------------- pace
  // With the mic on, the fall is built around how long *you* take to speak, then tightened per level.
  fallMs() {
    const k = PACES[this.pace] || 1;
    const L = this.level - 1;
    if (this.voice) {
      const room = lerp(3.4, 1.45, L / 14);
      const floor = lerp(6500, 3000, L / 14);
      const cap = lerp(19000, 7000, L / 14);
      return clamp(this.think * room, floor, cap) * k;
    }
    return Math.max(40, Math.pow(0.8 - Math.min(L, 18) * 0.007, L) * 1000) * ROWS * k;
  }
  rowMs() { return this.fallMs() / ROWS; }
  get linesPerLevel() { return this.voice ? 8 : 10; }
  get district() { return Math.floor((this.level - 1) / 2) % DISTRICTS; }

  // ---------------------------------------------------------------- piece
  shape(p = this.p) { return SHAPES[p.type][p.rot]; }
  leftCol(p = this.p) { return p.x + this.shape(p).minX; }
  cellsOf(p = this.p) { return this.shape(p).cells.map(([x, y]) => [p.x + x, p.y + y]); }

  fits(type, rot, x, y) {
    for (const [cx, cy] of SHAPES[type][rot].cells) {
      const bx = x + cx, by = y + cy;
      if (bx < 0 || bx >= COLS || by >= H) return false;
      if (by >= 0 && this.board[by][bx]) return false;
    }
    return true;
  }
  // Lowest y reachable straight down from above the well, or null.
  dropY(type, rot, x, from = -SHAPES[type][rot].minY) {
    if (!this.fits(type, rot, x, from)) return null;
    let y = from;
    while (this.fits(type, rot, x, y + 1)) y++;
    return y;
  }
  ghostY() { const p = this.p; return p ? this.dropY(p.type, p.rot, p.x, p.y) : null; }

  spawn(force) {
    const n = force || this.next.shift();
    if (!force) this.next.push(this.draw());
    const s = SHAPES[n.type][0];
    const p = {
      id: ++this.pid, type: n.type, chip: n.chip, rot: 0, x: Math.floor((COLS - s.w) / 2) - s.minX, y: 0,
      acc: 0, lockT: 0, resets: 0, age: 0, called: false, grace: 0, committed: false, hoverT: this.voice ? 700 : 0,
      talkBudget: 2600, breath: false, calls: 0, bomb: false, waited: false,
      slide: 0, slid: 0, slideT: 0, landBudget: 900, // columns asked for after landing, columns done
    };
    let ok = false;
    for (let y = BUF - s.minY; y >= BUF - s.minY - s.h; y--) {
      if (this.fits(p.type, 0, p.x, y)) { p.y = y; ok = true; break; }
    }
    this.p = p;
    this.soft = false;
    this.rush = false; // the next block has already been called
    this.slideOpen = false; // "slide left" heard, a number may still follow
    if (!ok) {
      p.y = BUF - s.minY - s.h;
      this.state = 'over';
      this.emit('over');
      return;
    }
    this.emit('spawn', { type: p.type });
    if (this.onSpawn) this.onSpawn(p);
  }

  // The piece that will listen to orders right now, or null between pieces.
  targetId() {
    return this.state === 'play' && this.p && !this.p.committed ? this.p.id : null;
  }

  grounded() { const p = this.p; return !this.fits(p.type, p.rot, p.x, p.y + 1); }

  touched() {
    const p = this.p;
    if (p.lockT > 0 && p.resets < 14) { p.lockT = 0; p.resets++; }
  }

  move(dx) {
    const p = this.p;
    if (this.state !== 'play' || !p) return false;
    if (p.committed) return this.slide(p.slide + dx); // already dropping: take it as a last-moment slide
    if (!this.fits(p.type, p.rot, p.x + dx, p.y)) return false;
    p.x += dx;
    this.handled();
    this.touched();
    this.emit('move');
    return true;
  }
  rotate(d) {
    const p = this.p;
    if (this.state !== 'play' || !p || p.committed) return false;
    const r = (p.rot + d + 4) % 4;
    for (const [kx, ky] of KICKS) {
      if (this.fits(p.type, r, p.x + kx, p.y + ky)) {
        p.rot = r; p.x += kx; p.y += ky;
        this.handled();
        this.touched();
        this.emit('rotate');
        return true;
      }
    }
    return false;
  }
  handled() { const p = this.p; p.called = false; p.hands = true; p.breath = false; }

  // Voice placement: turn to `rot`, put the left edge on `col` (0-based), lifting over the stack if needed.
  place({ rot, col, call = false, breath = false }) {
    const p = this.p;
    if (this.state !== 'play' || !p || p.committed) return false;
    const s = SHAPES[p.type][rot];
    col = clamp(col, 0, COLS - s.w);
    const x = col - s.minX;
    const low = this.dropY(p.type, rot, x);
    if (low === null) { this.emit('blocked'); return false; }
    const bottom = p.y + this.shape().maxY;
    const y = Math.min(low, Math.max(-s.minY, Math.min(bottom - s.maxY, p.y + 1)));
    const from = { type: p.type, rot: p.rot, x: p.x, y: p.y };
    p.rot = rot; p.x = x; p.y = y;
    p.lockT = 0; p.acc = 0; p.slide = p.slid = 0;
    if (call) {
      p.calls++;
      p.called = true;
      p.calledAt = p.calledAt || p.age;
      p.breath = breath && p.calls === 1 && !p.hands;
      if (p.calls > 1) p.breath = false;
      if (this.after === 'hover') p.hoverT = 6000;
      else p.grace = this.graceMs();
    }
    this.emit('beam', { from, to: { type: p.type, rot, x, y }, col, call });
    return true;
  }
  // Take back a call that was never meant as one.
  recall({ rot, col }) {
    const p = this.p;
    if (!this.targetId()) return;
    this.place({ rot, col });
    p.calls = Math.max(0, p.calls - 1); p.called = false; p.breath = false; p.hoverT = 400;
    if (!p.calls) p.calledAt = 0;
  }
  // ---------------------------------------------------------------- the last-moment slide
  // Asked for at any time, done the moment the block has landed. That is how you get under a ledge.
  slide(dx) {
    const p = this.p;
    if (this.state !== 'play' || !p) return false;
    p.slide = clamp(dx, -9, 9);
    return true;
  }
  // Where the block will come to rest, slide included.
  landing(dx = this.p.slide - this.p.slid) {
    const p = this.p, d = Math.sign(dx);
    let x = p.x, y = this.ghostY();
    if (y === null) return null;
    for (let n = Math.abs(dx); n > 0 && this.fits(p.type, p.rot, x + d, y); n--) {
      x += d;
      while (this.fits(p.type, p.rot, x, y + 1)) y++;
    }
    return { x, y };
  }
  covered(x, y) { const p = this.p, top = this.dropY(p.type, p.rot, x); return top === null || top < y; }
  // Sides (-1, 1) where a slide reaches a spot no drop could.
  tucks() {
    const p = this.p, y = p && this.ghostY();
    if (!p || y === null) return [];
    return [-1, 1].filter((d) => {
      for (let k = 1; k <= 3 && this.fits(p.type, p.rot, p.x + d * k, y); k++) if (this.covered(p.x + d * k, y)) return true;
      return false;
    });
  }
  // How long a landed block waits before it sets. Longer when there is something to slide under.
  landMs() {
    const p = this.p;
    if (!p.committed) return this.voice ? 900 : 500;
    if (!this.voice || p.slammed || this.rush) return 60;
    if (p.slid) return 160;
    if (this.patient) return 3000;
    return this.tucks().length ? lerp(1100, 700, (this.level - 1) / 12) : 320;
  }
  graceMs() { return lerp(620, 380, (this.level - 1) / 10); }

  // Pick the flat / tall turn that sits best at `col`; on a tie keep the turn closest to now.
  fitPosture(posture, rot, col) {
    const p = this.p;
    const options = [0, 1, 2, 3].filter((r) => {
      const q = SHAPES[p.type][r].posture;
      return q === posture || q === 'both';
    });
    const near = (r) => [0, 1, 2, 3][(r - rot + 4) % 4];
    if (col === null) return options.sort((a, b) => near(a) - near(b))[0];
    let best = null;
    for (const r of options) {
      const s = SHAPES[p.type][r];
      const c = clamp(col, 0, COLS - s.w);
      const y = this.dropY(p.type, r, c - s.minX);
      if (y === null) continue;
      const score = this.gapsUnder(p.type, r, c - s.minX, y) * 10 + (H - (y + s.minY)) + near(r) * 0.01;
      if (!best || score < best.score) best = { r, score };
    }
    return best ? best.r : options[0];
  }
  gapsUnder(type, rot, x, y) {
    let gaps = 0;
    const low = {};
    for (const [cx, cy] of SHAPES[type][rot].cells) low[cx] = Math.max(low[cx] ?? -9, cy);
    for (const cx in low) {
      for (let by = y + low[cx] + 1; by < H && !(by >= 0 && this.board[by][x + +cx]); by++) gaps++;
    }
    return gaps;
  }

  wait() {
    const p = this.p;
    if (!this.targetId() || p.waited) return false;
    p.waited = true; p.called = false; p.hoverT = 5000; p.breath = false;
    this.emit('wait');
    return true;
  }

  hardDrop() {
    const p = this.p;
    if (this.state !== 'play' || !p) return false;
    const y = this.ghostY();
    this.score += (y - p.y) * 2;
    this.emit('slam', { cells: this.cellsOf(), dist: y - p.y });
    p.y = y;
    if (!p.committed) this.commit();
    if (p.slide !== p.slid) p.slammed = true; // it still has a slide to do; update() finishes the job
    else this.lock(true);
    return true;
  }

  holdPiece() {
    const p = this.p;
    if (!this.targetId() || this.holdUsed) return false;
    const was = this.hold;
    this.hold = { type: p.type, chip: p.chip };
    this.emit('hold');
    this.spawn(was || undefined);
    this.holdUsed = true;
    return true;
  }

  // The call is final from here: score the breath and learn how fast this player talks.
  commit() {
    const p = this.p;
    p.committed = true;
    if (p.calls) {
      if (this.voice) this.think = clamp(this.think * 0.75 + Math.min(p.calledAt, 12000) * 0.25, 1500, 8000);
      if (p.breath) {
        this.flow++;
        this.bestFlow = Math.max(this.bestFlow, this.flow);
        const pts = 15 * this.level * Math.min(this.flow, 10);
        this.score += pts;
        this.addCharge(3);
        this.emit('flow', { n: this.flow, pts });
      } else if (this.flow) { this.flow = 0; this.emit('flowlost'); }
    }
  }

  lock(hard = false) {
    const p = this.p;
    const cells = this.cellsOf();
    if (p.slid && this.covered(p.x, p.y) && !p.bomb) { this.score += 50 * this.level; this.addCharge(5); this.emit('tuck', { cells, pts: 50 * this.level }); }
    this.p = null;
    if (p.bomb) return this.explode(cells);
    const key = new Set(cells.map(([x, y]) => x + ',' + y));
    cells.forEach(([x, y], i) => {
      if (y < 0) return;
      const m = (key.has(x + ',' + (y - 1)) ? 1 : 0) | (key.has(x + 1 + ',' + y) ? 2 : 0)
        | (key.has(x + ',' + (y + 1)) ? 4 : 0) | (key.has(x - 1 + ',' + y) ? 8 : 0);
      this.board[y][x] = { t: p.type, m, chip: i === p.chip };
    });
    this.holdUsed = false;
    this.emit('lock', { cells, type: p.type, hard });
    if (cells.every(([, y]) => y < BUF)) {
      this.state = 'over';
      this.emit('over');
      return;
    }
    const full = [];
    for (let y = 0; y < H; y++) if (this.board[y].every(Boolean)) full.push(y);
    if (full.length) this.scoreLines(full);
    else { this.combo = -1; this.spawn(); }
  }

  scoreLines(rows) {
    const n = rows.length;
    this.combo++;
    const quad = n === 4;
    let pts = [0, 100, 300, 500, 800][n] * this.level;
    if (quad && this.lastQuad) pts = Math.round(pts * 1.5);
    pts += 50 * this.combo * this.level;
    this.score += pts;
    this.addCharge([0, 22, 48, 75, 110][n] + this.combo * 8);
    const b2b = quad && this.lastQuad;
    this.lastQuad = quad;
    this.clearRows(rows, { kind: 'lines', n, pts, combo: this.combo, b2b });
  }

  clearRows(rows, info) {
    this.state = 'clearing';
    this.clearing = rows;
    this.clearT = info.kind === 'buster' ? 620 : 420;
    this.emit('clear', { rows, cells: rows.map((y) => this.board[y].map((c) => c && { ...c })), ...info });
  }

  collapse() {
    const rows = this.clearing;
    this.clearing = null;
    let chips = 0;
    for (const y of rows) for (const c of this.board[y]) if (c && c.chip) chips++;
    for (const y of rows) {
      if (y > 0) for (const c of this.board[y - 1]) if (c) c.m &= ~4;
      if (y < H - 1) for (const c of this.board[y + 1]) if (c) c.m &= ~1;
    }
    this.board = this.board.filter((_, y) => !rows.includes(y));
    while (this.board.length < H) this.board.unshift(Array(COLS).fill(null));
    this.lines += rows.length;
    for (let i = 0; i < chips; i++) this.grant(null, true);
    const lv = Math.floor(this.lines / this.linesPerLevel) + 1;
    if (lv > this.level) {
      const d = this.district;
      this.level = lv;
      this.emit('level', { level: lv, district: this.district, moved: d !== this.district });
    }
    this.state = 'play';
    const p = this.p;
    if (!p) this.spawn();
    else while (!this.fits(p.type, p.rot, p.x, p.y) && p.y > -2) p.y--; // the stack slid into it
  }

  // ---------------------------------------------------------------- perks
  addCharge(n) {
    this.charge += n;
    while (this.charge >= 100) { this.charge -= 100; this.grant(); }
  }
  grant(id = null, chip = false) {
    if (this.perks.length >= MAX_PERKS) {
      this.score += 500;
      this.emit('perkfull', { pts: 500 });
      return;
    }
    const pool = PERK_IDS.filter((k) => !this.perks.includes(k));
    id = id || pool[Math.floor(this.rng() * pool.length)];
    this.perks.push(id);
    this.emit('perk', { id, chip });
  }

  usePerk(id, col = null) {
    const i = this.perks.indexOf(id);
    if (i < 0) { this.emit('noperk', { id }); return false; }
    if (this.state !== 'play' || !this.p) return false;
    const p = this.p;
    if (id === 'buster') {
      const rows = this.board.map((r, y) => [r.filter(Boolean).length, y]).filter(([n]) => n)
        .sort((a, b) => b[0] - a[0] || b[1] - a[1]).slice(0, 2).map(([, y]) => y).sort((a, b) => a - b);
      if (!rows.length) return false;
      this.perks.splice(i, 1);
      this.score += 60 * rows.length * this.level;
      this.emit('useperk', { id });
      this.clearRows(rows, { kind: 'buster', n: rows.length, pts: 60 * rows.length * this.level });
      return true;
    }
    if (id === 'laser') {
      const c = col === null ? this.leftCol() : clamp(col, 0, COLS - 1);
      const hit = [];
      for (let y = 0; y < H; y++) {
        const cell = this.board[y][c];
        if (!cell) continue;
        hit.push([c, y, cell.t]);
        this.erase(c, y);
      }
      if (!hit.length) return false;
      this.perks.splice(i, 1);
      this.score += 15 * hit.length * this.level;
      this.emit('useperk', { id });
      this.emit('laser', { col: c, cells: hit });
      return true;
    }
    if (p.committed) return false;
    if (id === 'bomb') {
      if (p.bomb) return false;
      p.bomb = true;
    } else if (id === 'freeze') {
      this.freezeT = FREEZE_MS;
    } else if (id === 'morph') {
      if (p.type === 'I') return false;
      const left = this.leftCol();
      const old = { ...p };
      p.type = 'I'; p.rot = 0; p.chip = -1;
      if (!this.place({ rot: 0, col: left })) { Object.assign(p, old); return false; }
    }
    this.perks.splice(i, 1);
    this.emit('useperk', { id });
    return true;
  }

  erase(x, y) {
    const b = this.board;
    b[y][x] = null;
    if (y > 0 && b[y - 1][x]) b[y - 1][x].m &= ~4;
    if (y < H - 1 && b[y + 1][x]) b[y + 1][x].m &= ~1;
    if (x > 0 && b[y][x - 1]) b[y][x - 1].m &= ~2;
    if (x < COLS - 1 && b[y][x + 1]) b[y][x + 1].m &= ~8;
  }

  explode(cells) {
    const cx = cells.reduce((s, c) => s + c[0], 0) / cells.length, cy = cells.reduce((s, c) => s + c[1], 0) / cells.length;
    const hit = [];
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < COLS; x++) {
        const cell = this.board[y][x];
        if (cell && Math.hypot(x - cx, y - cy) <= 2.9) { hit.push([x, y, cell.t]); this.erase(x, y); }
      }
    }
    this.score += 15 * hit.length * this.level;
    this.holdUsed = false;
    this.emit('boom', { x: cx, y: cy, cells: hit });
    this.spawn();
  }

  // ---------------------------------------------------------------- clock
  update(dt) {
    this.time += dt;
    if (this.state === 'clearing') {
      this.clearT -= dt;
      if (this.clearT <= 0) this.collapse();
      return;
    }
    if (this.state !== 'play' || !this.p) return;
    const p = this.p;
    p.age += dt;

    if (p.called && this.after === 'drop' && !p.committed) {
      // A short window to change your mind. It waits while you are mid-sentence.
      if (this.talkPending && p.talkBudget > 0) { p.talkBudget -= dt; return; }
      p.grace -= dt;
      if (p.grace > 0) return;
      this.commit();
      p.acc = 0;
      this.emit('commit', { cells: this.cellsOf() });
    }

    let row = this.rowMs();
    if (p.committed) row = 30;
    else {
      if (this.freezeT > 0) {
        this.freezeT -= dt;
        if (this.freezeT <= 0) { this.freezeT = 0; this.emit('thaw'); }
        if (!this.soft) return;
      }
      if (this.practice) return;
      if (this.soft) row = Math.min(row, 40);
      else {
        if (p.hoverT > 0) { p.hoverT -= dt; return; }
        // Time bends while you talk, so speaking never costs you height.
        if (this.speaking && p.talkBudget > 0) { p.talkBudget -= dt; dt *= 0.12; }
      }
    }

    if (this.grounded()) {
      p.acc = 0;
      const left = p.slide - p.slid;
      if (left) {
        p.slideT += dt;
        if (p.slideT < 55) return;
        p.slideT = 0;
        const d = Math.sign(left), from = p.x;
        if (this.fits(p.type, p.rot, p.x + d, p.y)) { p.x += d; p.slid += d; p.lockT = 0; this.emit('slide', { d, from, cells: this.cellsOf() }); }
        else { p.slide = p.slid; this.emit('slideend'); }
        return;
      }
      p.lockT += dt;
      if (p.lockT >= this.landMs()) {
        // Someone is speaking right now: it may be "slide".
        const mid = this.slideOpen || (this.speaking && !p.slid);
        if (p.committed && this.voice && mid && !this.rush && !p.slammed && p.landBudget > 0) { p.landBudget -= dt; return; }
        if (!p.committed) this.commit();
        this.lock();
      }
      return;
    }
    p.lockT = 0;
    p.acc += dt;
    while (p.acc >= row && !this.grounded()) {
      p.acc -= row;
      p.y++;
      if (this.soft || p.committed) this.score += 1;
    }
  }

  stackHeight() {
    for (let y = 0; y < H; y++) if (this.board[y].some(Boolean)) return H - y;
    return 0;
  }
}
