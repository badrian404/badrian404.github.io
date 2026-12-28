// node test/engine.test.mjs
import assert from "node:assert/strict";
import * as E from "../engine.js";
const g4 = E.geometry(4);
assert.equal(g4.total, 30); assert.equal(E.ballsEach(4), 15); assert.equal(E.geometry(8).total, 204);
const at = (n, L, r, c) => E.geometry(n).cells.findIndex((x) => x.L === L && x.r === r && x.c === c);
const setup = (o = {}) => { const s = E.newGame({ seed: 1, ...o }); s.phase = "place"; s.toPlace = 99; return s; };

// layer values 1-4, bonus 3 x level (3 at the bottom, 12 on top)
let s = setup();
[0, 1, 2, 3].forEach((L) => { const i = at(4, L, 0, 0); assert.equal(E.gain(s, i, 0, false).ball, L + 1); assert.equal(E.gain(s, i, 0, true).ball, 3 * (L + 1)); });
// a higher ball needs all four supports, of any colour
assert.equal(E.isFree(s, at(4, 1, 0, 0)), false);
s.board[at(4, 0, 0, 0)] = 1; s.board[at(4, 0, 0, 1)] = 2; s.board[at(4, 0, 1, 0)] = 3;
assert.equal(E.isFree(s, at(4, 1, 0, 0)), false); assert.equal(E.place(s, at(4, 1, 0, 0)), null);
E.place(s, at(4, 0, 1, 1)); assert.equal(E.isFree(s, at(4, 1, 0, 0)), true);
// 2x3 rectangle = 6 points + two squares worth 4
s = setup();
for (const [r, c] of [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2]]) s.board[at(4, 0, r, c)] = 1;
assert.deepEqual(E.scorePyramid(s)[0], { balls: 6, bonus: 0, squares: 2, total: 10 });
// odd = 1 ball, even = 2, fast = the number on the die
for (let seed = 0; seed < 50; seed++) for (const fast of [false, true]) {
  s = E.newGame({ seed, fast }); s.phase = "roll"; const d = E.roll(s);
  assert.equal(s.toPlace, fast ? d : d % 2 ? 1 : 2);
}
// one ball left: placed whatever the roll
for (let seed = 0; seed < 20; seed++) { s = E.newGame({ seed }); s.phase = "roll"; s.left = [0, 5]; E.roll(s); assert.equal(s.toPlace, 1); }
// the starter's last ball still gives the second player a move; then it ends
s = E.newGame({ seed: 3 }); s.phase = "place"; s.toPlace = 1; s.left = [1, 9]; s.bonus = [0, 1];
E.place(s, 0); assert.equal(s.phase, "roll"); assert.equal(E.player(s), 1); assert.equal(s.lastRound, "balls");
E.roll(s); while (s.phase === "place") E.place(s, E.freeCells(s)[0]); assert.equal(s.phase, "over");
// undo then roll again gives the same number
s = E.newGame({ seed: 9 }); while (s.phase === "draw") E.drawOrder(s);
const copy = structuredClone(s); assert.equal(E.roll(s), E.roll(copy));

// whole games: every size, targets, both dice, both players driven by the computer
const stats = {};
for (let n = 4; n <= 8; n++) for (const target of [0, 50, 100, 200]) for (const fast of [false, true]) for (let k = 0; k < (n < 7 ? 30 : 3); k++) {
  s = E.newGame({ n, target, fast, seed: k * 77 + n }); let guard = 0, turns = 0;
  while (s.phase !== "over") {
    assert.ok(guard++ < 20000);
    if (s.phase === "draw") { const [a, b] = E.drawOrder(s); if (s.phase === "roll") assert.equal(s.starter, a % 2 ? 1 : 0), assert.notEqual(a % 2, b % 2); }
    else if (s.phase === "roll") { E.roll(s); turns++; assert.ok(s.toPlace > 0); }
    else if (s.phase === "place") { const before = JSON.stringify(s), m = E.think(s, k % 3); assert.equal(JSON.stringify(s), before); const was = E.scores(s), r = E.place(s, m.cell, m.bonus); assert.ok(r); assert.equal(E.scores(s)[r.player], was[r.player] + r.total); }
    else E.nextPyramid(s);
  }
  const pts = E.scores(s);
  assert.ok(s.board.filter((v) => E.owner(v) === 0).length <= E.ballsEach(n) + 1);
  if (target) { assert.ok(Math.max(...pts) >= target); assert.notEqual(s.winner, -1); }
  assert.equal(s.winner, pts[0] === pts[1] ? -1 : pts[0] > pts[1] ? 0 : 1);
  if (!target) { const e = (stats[`${n} ${fast ? "fast" : "classic"}`] ??= []); e.push([turns, Math.max(...pts)]); }
}
for (const [k, v] of Object.entries(stats)) console.log(k, "avg rolls", Math.round(v.reduce((a, x) => a + x[0], 0) / v.length), "avg top score", Math.round(v.reduce((a, x) => a + x[1], 0) / v.length));
// harder computers should beat easier ones
for (const [hi, lo, min] of [[1, 0, 0.75], [2, 1, 0.58], [2, 0, 0.85]]) for (const n of [4, 6]) {
  let won = 0, games = n === 4 ? 300 : 80, slow = 0;
  for (let k = 0; k < games; k++) {
    s = E.newGame({ n, seed: k * 31 + 5 });
    while (s.phase !== "over") {
      if (s.phase === "draw") E.drawOrder(s); else if (s.phase === "roll") E.roll(s);
      else { const t0 = performance.now(), m = E.think(s, E.player(s) === k % 2 ? hi : lo); slow = Math.max(slow, performance.now() - t0); assert.ok(E.place(s, m.cell, m.bonus)); }
    }
    won += s.winner < 0 ? 0.5 : s.winner === k % 2 ? 1 : 0;
  }
  console.log(`${n}x${n}: level ${hi} beats level ${lo} in ${Math.round(won / games * 100)}% of games, slowest move ${Math.round(slow)} ms`);
  assert.ok(won / games > min);
}
s = E.newGame({ n: 8, fast: true, seed: 4 }); let worst = 0;
while (s.phase !== "over") { if (s.phase === "draw") E.drawOrder(s); else if (s.phase === "roll") E.roll(s); else { const t0 = performance.now(), m = E.think(s, 2); worst = Math.max(worst, performance.now() - t0); E.place(s, m.cell, m.bonus); } }
console.log("8x8 hard, slowest move", Math.round(worst), "ms");
console.log("All rule checks passed.");
