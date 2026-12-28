// RULES. Pure functions, no drawing: the game state is a plain object that can be saved as JSON.
// Board cells: 0 empty, 1 yellow, 2 red, 3 yellow bonus ball, 4 red bonus ball.

export const MIN_SIZE = 4, MAX_SIZE = 8;
export const SQUARE_POINTS = 2, BONUS_FACTOR = 3;

const geoCache = {};
/** Cells, supports and 2x2 squares of a pyramid with an n x n base. */
export function geometry(n) {
  if (geoCache[n]) return geoCache[n];
  const cells = [], off = [];
  for (let L = 0; L < n; L++) {
    off[L] = cells.length;
    const s = n - L;
    for (let r = 0; r < s; r++) for (let c = 0; c < s; c++) cells.push({ L, r, c });
  }
  const id = (L, r, c) => off[L] + r * (n - L) + c;
  const squares = [], cellSquares = cells.map(() => []);
  for (const cell of cells) {
    const { L, r, c } = cell;
    cell.supports = L ? [id(L - 1, r, c), id(L - 1, r, c + 1), id(L - 1, r + 1, c), id(L - 1, r + 1, c + 1)] : [];
    if (r < n - L - 1 && c < n - L - 1) {
      const q = [id(L, r, c), id(L, r, c + 1), id(L, r + 1, c), id(L, r + 1, c + 1)];
      for (const i of q) cellSquares[i].push(squares.length);
      squares.push(q);
    }
  }
  const above = off.slice(1); // where each next layer starts
  return (geoCache[n] = { n, cells, squares, cellSquares, above, total: cells.length });
}

/** Balls of a player's own colour: 15 on 4x4, and half of all places on bigger boards. The bonus ball is extra. */
export const ballsEach = (n) => Math.floor(geometry(n).total / 2);

export const owner = (v) => (v ? (v - 1) % 2 : -1);
export const isBonus = (v) => v > 2;

export function isFree(s, i) {
  return !s.board[i] && geometry(s.n).cells[i].supports.every((j) => s.board[j]);
}
export function freeCells(s) {
  const out = [];
  for (let i = 0; i < s.board.length; i++) if (isFree(s, i)) out.push(i);
  return out;
}

/** Points of one pyramid: { balls, bonus, squares, total } for each player. */
export function scorePyramid(s) {
  const g = geometry(s.n), res = [0, 1].map(() => ({ balls: 0, bonus: 0, squares: 0, total: 0 }));
  s.board.forEach((v, i) => {
    if (!v) return;
    const lv = g.cells[i].L + 1, p = res[owner(v)];
    if (isBonus(v)) p.bonus += lv * BONUS_FACTOR; else p.balls += lv;
  });
  for (const q of g.squares) {
    const o = owner(s.board[q[0]]);
    if (o >= 0 && q.every((i) => owner(s.board[i]) === o)) res[o].squares++;
  }
  for (const p of res) p.total = p.balls + p.bonus + p.squares * SQUARE_POINTS;
  return res;
}
/** Points in the whole match: earlier pyramids plus this one. */
export const scores = (s) => scorePyramid(s).map((p, k) => p.total + s.carried[k]);

/** What a ball in cell i would bring player p: { ball, squares: [square index], total }. */
export function gain(s, i, p, bonus) {
  const g = geometry(s.n), lv = g.cells[i].L + 1;
  const squares = g.cellSquares[i].filter((q) => g.squares[q].every((j) => j === i || owner(s.board[j]) === p));
  const ball = bonus ? lv * BONUS_FACTOR : lv;
  return { ball, squares, total: ball + squares.length * SQUARE_POINTS };
}

// The random state is part of the game state, so undoing a move and rolling again gives the same number.
function next(s) {
  s.seed = (s.seed + 0x6d2b79f5) | 0;
  let t = Math.imul(s.seed ^ (s.seed >>> 15), 1 | s.seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const d6 = (s) => 1 + Math.floor(next(s) * 6);

/** options: n (4-8), target (0 = one pyramid), fast (place as many balls as the die shows), seed */
export function newGame({ n = 4, target = 0, fast = false, seed = (Math.random() * 2 ** 31) | 0 } = {}) {
  const s = { n, target, fast, seed, carried: [0, 0], pyramid: 0, winner: null };
  return startPyramid(s);
}
function startPyramid(s) {
  s.board = new Array(geometry(s.n).total).fill(0);
  s.left = [ballsEach(s.n), ballsEach(s.n)];
  s.bonus = [1, 1];
  s.pyramid++;
  s.phase = "draw"; // draw -> roll -> place -> roll ... -> pyramid (go on to the next one) or over
  s.starter = 0; s.second = false; s.die = 0; s.toPlace = 0; s.lastRound = null;
  return s;
}
export const player = (s) => (s.second ? 1 - s.starter : s.starter);
export const ballsLeft = (s, p) => s.left[p] + s.bonus[p];

/** Both players roll until exactly one of them has an even number. Returns this throw. */
export function drawOrder(s) {
  if (s.phase !== "draw") return null;
  const dice = [d6(s), d6(s)], even = dice.map((d) => d % 2 === 0);
  if (even[0] !== even[1]) { s.starter = even[0] ? 0 : 1; s.second = false; s.phase = "roll"; }
  return dice;
}

export function roll(s) {
  if (s.phase !== "roll") return 0;
  s.die = d6(s);
  const want = s.fast ? s.die : s.die % 2 ? 1 : 2;
  s.toPlace = Math.min(want, ballsLeft(s, player(s)), s.board.filter((v) => !v).length);
  s.phase = "place";
  return s.die;
}

/** Puts a ball down and moves the game on. Returns null if the move is not allowed. */
export function place(s, i, bonus = false) {
  const p = player(s);
  if (s.phase !== "place" || !isFree(s, i)) return null;
  if (!s.left[p]) bonus = true;
  if (bonus ? !s.bonus[p] : !s.left[p]) return null;
  const g = gain(s, i, p, bonus);
  s.board[i] = p + 1 + (bonus ? 2 : 0);
  if (bonus) s.bonus[p]--; else s.left[p]--;
  s.toPlace--;
  if (s.board.every(Boolean)) finishRound(s);
  else if (s.toPlace <= 0) {
    if (s.second) finishRound(s);
    else {
      s.second = true; s.phase = "roll";
      if (s.target && scores(s)[p] >= s.target) s.lastRound = "target";
      else if (!ballsLeft(s, p)) s.lastRound = "balls";
    }
  }
  return { player: p, bonus, ...g };
}

function finishRound(s) {
  const pts = scores(s), top = Math.max(...pts), tie = pts[0] === pts[1];
  const ended = s.board.every(Boolean) || !ballsLeft(s, 0) || !ballsLeft(s, 1);
  s.toPlace = 0;
  if (s.target ? top >= s.target && !tie : ended) {
    s.phase = "over";
    s.winner = tie ? -1 : pts[0] > pts[1] ? 0 : 1;
  } else if (ended) s.phase = "pyramid";
  else { s.second = false; s.lastRound = null; s.phase = "roll"; }
}

/** Playing to a number of points: keep the points and build another pyramid. */
export function nextPyramid(s) {
  if (s.phase !== "pyramid") return s;
  s.carried = scores(s);
  return startPyramid(s);
}

/** The computer's choice: { cell, bonus }. level: 0 easy, 1 medium, 2 hard */
export function think(s, level = 1, rnd = Math.random) {
  const p = player(s), g = geometry(s.n);
  if (level === 0 && rnd() < 0.6) { // easy: often just picks any spot
    const free = freeCells(s), cell = free[Math.floor(rnd() * free.length)];
    return { cell, bonus: !!s.bonus[p] && (!s.left[p] || rnd() < 0.12) };
  }
  const list = rate(s, p, s.toPlace, level === 0 ? 3 : level === 1 ? 1.2 : 0.05, rnd);
  let best = list[0];
  if (level === 2) best = lookAhead(s, p, list);
  const L = g.cells[best.cell].L, fill = s.board.filter(Boolean).length / g.total;
  const late = fill > 0.85 || s.left[p] <= (level === 2 ? 1 : 3);
  const high = L + 1 >= Math.max(2, Math.ceil(s.n * (level === 2 ? (fill > 0.8 ? 0.5 : 0.75) : fill > 0.55 ? 0.5 : 0.7)));
  return { cell: best.cell, bonus: !!s.bonus[p] && (high || late || !s.left[p]) };
}

// Every free spot with a value for player p, best first.
function rate(s, p, toPlace, noise, rnd) {
  const g = geometry(s.n), out = [];
  for (const i of freeCells(s)) {
    const { L, r, c } = g.cells[i], mine = gain(s, i, p, false), theirs = gain(s, i, 1 - p, false);
    let v = mine.total + theirs.squares.length * 1.5 + rnd() * noise;
    for (const q of g.cellSquares[i]) { // squares still open to one colour
      const o = g.squares[q].filter((j) => j !== i).map((j) => owner(s.board[j]));
      if (!o.includes(1 - p)) v += 0.35 * o.filter((x) => x === p).length;
    }
    // does this ball open a higher place, and who gets to use it?
    s.board[i] = p + 1;
    for (const j of above(g, L, r, c)) if (isFree(s, j)) v += (toPlace > 1 ? 0.7 : -0.7) * (L + 2);
    s.board[i] = 0;
    out.push({ cell: i, v });
  }
  return out.sort((a, b) => b.v - a.v);
}
function above(g, L, r, c) {
  const w = g.n - L - 1, out = [];
  if (w > 0) for (const [y, x] of [[r - 1, c - 1], [r - 1, c], [r, c - 1], [r, c]]) if (y >= 0 && x >= 0 && y < w && x < w) out.push(g.above[L] + y * w + x);
  return out;
}

// Hard: tries the best few spots, finishes its own turn, then counts what the rival could win back.
function lookAhead(s, p, list) {
  const zero = () => 0, value = (toPlace, depth) => {
    if (!toPlace || !depth) return -reply(s, 1 - p);
    let top = -1e9;
    const l = rate(s, p, toPlace, 0, zero).slice(0, 7);
    if (!l.length) return 0;
    for (const m of l) top = Math.max(top, after(m.cell, toPlace, depth));
    return top;
  };
  const after = (cell, toPlace, depth) => {
    const pts = gain(s, cell, p, false).total + potential(s, cell, p);
    s.board[cell] = p + 1;
    const v = pts + value(toPlace - 1, depth - 1);
    s.board[cell] = 0;
    return v;
  };
  let best = null;
  for (const m of list.slice(0, 14)) { const v = after(m.cell, s.toPlace, 2) + m.v * 0.01; if (!best || v > best.v) best = { cell: m.cell, v }; }
  return best;
}
// How promising a spot is for later squares, for us and against the rival.
function potential(s, i, p) {
  const g = geometry(s.n); let v = 0;
  for (const q of g.cellSquares[i]) {
    const o = g.squares[q].filter((j) => j !== i).map((j) => owner(s.board[j])), a = o.filter((x) => x === p).length, b = o.filter((x) => x === 1 - p).length;
    if (!b) v += [0.15, 0.35, 0.9, 0][a]; else if (!a) v += [0, 0.15, 0.7, 1][b];
  }
  return v;
}
// The rival rolls one or two balls with equal chance: the average of its best greedy answers.
function reply(s, p) {
  const best = () => { let b = null; for (const i of freeCells(s)) { const v = gain(s, i, p, false).total; if (!b || v > b.v) b = { i, v }; } return b; };
  const a = best(); if (!a) return 0;
  s.board[a.i] = p + 1; const b = best(); s.board[a.i] = 0;
  return a.v + (b ? b.v / 2 : 0);
}
