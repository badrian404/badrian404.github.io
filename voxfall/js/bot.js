// Plays the demo behind the title, calling every move out loud in the game's own words.
import { SHAPES, COLS, H } from './game.js';
import { resolve, parse, tokenize } from './commander.js';
import { WORDS } from './lang.js';

export function bestMove(g) {
  const p = g.p;
  let best = null;
  for (let rot = 0; rot < 4; rot++) {
    const s = SHAPES[p.type][rot];
    for (let col = 0; col <= COLS - s.w; col++) {
      const y = g.dropY(p.type, rot, col - s.minX);
      if (y === null) continue;
      const b = g.board.map((r) => r.map(Boolean));
      for (const [cx, cy] of s.cells) if (y + cy >= 0) b[y + cy][col - s.minX + cx] = true;
      const left = b.filter((r) => !r.every(Boolean));
      const lines = H - left.length;
      let holes = 0, bump = 0, sum = 0, prev = null;
      for (let x = 0; x < COLS; x++) {
        let top = left.findIndex((r) => r[x]);
        if (top < 0) top = left.length;
        for (let yy = top; yy < left.length; yy++) if (!left[yy][x]) holes++;
        const h = left.length - top;
        sum += h;
        if (prev !== null) bump += Math.abs(h - prev);
        prev = h;
      }
      const v = lines * 0.76 - sum * 0.51 - holes * 0.9 - bump * 0.18;
      if (!best || v > best.v) best = { v, rot, col };
    }
  }
  return best;
}

export function phraseFor(g, { rot, col }, words = WORDS.en) {
  const p = g.p, n = words.nums[col], { flip, flat, tall, double, back } = words.say;
  const base = { rot: p.rot, col: g.leftCol() };
  const same = (r) => r.col === col && JSON.stringify(norm(p.type, r.rot)) === JSON.stringify(norm(p.type, rot));
  for (const w of [n, `${flat} ${n}`, `${tall} ${n}`, `${flip} ${n}`, `${double} ${n}`, `${back} ${n}`]) {
    if (same(resolve(g, base, parse(tokenize(w, words)).ops))) return w;
  }
  return n;
}
const norm = (t, r) => SHAPES[t][r].cells.map(([x, y]) => [x - SHAPES[t][r].minX, y - SHAPES[t][r].minY]).sort();
