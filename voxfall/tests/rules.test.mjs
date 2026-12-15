// Run with: node --test voxfall/tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import { Game, SHAPES, COLS, H, TYPES } from '../js/game.js';
import { Commander, tokenize } from '../js/commander.js';
import { bestMove, phraseFor } from '../js/bot.js';

const rng = (s = 7) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
function setup(type = 'T', opts = {}) {
  const g = new Game({ voice: true, rng: rng(), ...opts });
  const c = new Commander({});
  g.p = null; g.spawn({ type, chip: -1 });
  c.setGame(g);
  return { g, c, run: (ms) => { for (let t = 0; t < ms; t += 16) { c.tick(16); g.update(16); } } };
}
const full = (g, y, gap = -1) => { for (let x = 0; x < COLS; x++) g.board[y][x] = x === gap ? null : { t: 'L', m: 0, chip: false }; };

test('"spin four" turns once, moves to column 4 and drops itself', () => {
  const { g, c, run } = setup();
  const id = g.p.id;
  c.feed('spin'); assert.equal(g.p.rot, 1);
  c.feed('spin four'); assert.equal(g.p.rot, 1); assert.equal(g.leftCol(), 3);
  c.feed('spin four', true);
  run(2500);
  assert.notEqual(g.p.id, id);
  assert.ok(g.board[H - 1][3] || g.board[H - 2][3]);
  assert.equal(g.flow, 1);
});

test('"flip seven" does the same for column 7', () => {
  const { g, c } = setup('J');
  c.feed('flip seven', true);
  assert.equal(g.p.rot, 1); assert.equal(g.leftCol(), 6);
});

test('"tall" and "flat" set posture whatever the current turn is', () => {
  for (const type of TYPES) for (let rot = 0; rot < 4; rot++) for (const w of ['flat', 'tall']) {
    const { g, c } = setup(type);
    g.place({ rot, col: 3 });
    c.feed(`${w} two`, true);
    const s = g.shape();
    assert.ok(s.posture === w || s.posture === 'both', `${type} ${rot} ${w}`);
    assert.equal(g.leftCol(), 1);
  }
});

test('a column that would hang over the wall is pulled in', () => {
  const { g, c } = setup('I');
  c.feed('flat ten', true);
  assert.equal(g.leftCol(), 6);
});

test('flat picks the turn that leaves no gap', () => {
  const { g, c } = setup('T');
  full(g, H - 1, 4); for (const x of [0, 1, 2, 6, 7, 8, 9]) g.board[H - 2][x] = { t: 'L', m: 0 };
  for (const x of [3, 4, 5]) g.board[H - 2][x] = null;
  c.feed('flat four', true);
  assert.equal(g.p.rot, 2); // nub pointing down into the notch
});

test('a revised word replaces the first guess instead of adding to it', () => {
  const { g, c } = setup();
  c.feed('spin five'); c.feed('spin nine', true);
  assert.equal(g.p.rot, 1); assert.equal(g.leftCol(), 8); assert.equal(g.p.breath, true);
});

test('changing your mind inside the window works, after it the words go to the next piece', () => {
  const { g, c, run } = setup('O');
  c.feed('eight', true); run(200);
  c.feed('two', true); assert.equal(g.leftCol(), 1);
  const id = g.p.id;
  while (!g.p.committed) run(16);
  c.feed('seven', true);
  assert.equal(g.p.x + 0, 1);
  while (!g.p || g.p.id === id) run(16);
  assert.equal(g.leftCol(), Math.min(6, COLS - g.shape().w));
});

test('"next" lines up the following piece', () => {
  const { g, c, run } = setup('O');
  const id = g.p.id;
  c.feed('two next seven', true);
  assert.equal(g.leftCol(), 1);
  while (!g.p || g.p.id === id) run(16);
  assert.equal(g.leftCol(), Math.min(6, COLS - g.shape().w)); assert.equal(g.p.called, true);
});

test('drop waits for the word to settle, then fires once', () => {
  const { g, c, run } = setup();
  const id = g.p.id;
  c.feed('flat eight drop'); assert.equal(g.p.id, id);
  run(200); assert.equal(g.p.id, id + 1);
  c.feed('flat eight drop', true); run(100);
  assert.equal(g.p.id, id + 1);
});

test('piece is lifted over a tall stack but never tunnelled under an overhang', () => {
  const { g, c } = setup('O');
  for (let y = H - 12; y < H; y++) g.board[y][7] = { t: 'L', m: 0 };
  g.p.y = H - 4;
  c.feed('eight', true);
  assert.equal(g.p.y + 1, H - 13);
});

test('talking holds the piece up, but not forever', () => {
  const { g, run } = setup('O');
  run(800); const y = g.p.y; g.speaking = true; run(2000);
  assert.ok(g.p.y - y <= 1); run(20000); assert.ok(g.pid > 2 || g.p.y > y + 5);
});

test('clearing lines scores, and four lines charge a perk', () => {
  const { g, c, run } = setup('I');
  for (let y = H - 4; y < H; y++) full(g, y, 9);
  c.feed('tall ten', true); run(3500);
  assert.equal(g.lines, 4); assert.ok(g.score >= 800); assert.equal(g.perks.length, 2);
  assert.ok(g.board.every((r) => r.length === COLS) && g.board.length === H);
});

test('line buster takes the two fullest lines', () => {
  const { g, c, run } = setup();
  full(g, H - 1, 2); full(g, H - 2, 3); g.board[H - 3][0] = { t: 'I', m: 0 };
  c.feed('buster', true); run(800);
  assert.equal(g.lines, 2); assert.ok(g.board[H - 1][0]); assert.equal(g.board[H - 1][5], null);
  assert.deepEqual(g.perks, []);
});

test('laser burns the named column, bomb leaves a crater, morph makes a bar, freeze holds', () => {
  let s = setup('O', { perks: ['laser', 'bomb', 'morph'] });
  for (let y = H - 5; y < H; y++) full(s.g, y, 9);
  s.c.feed('laser four', true); assert.ok(s.g.board.every((r) => !r[3]));
  s.c.feed('morph', true); assert.equal(s.g.p.type, 'I');
  const n = s.g.board.flat().filter(Boolean).length;
  s.c.feed('bomb', true); s.c.feed('five drop', true);
  assert.ok(s.g.board.flat().filter(Boolean).length < n);
  s = setup('O', { perks: ['freeze'] });
  s.c.feed('freeze', true); const y = s.g.p.y; s.run(8000); assert.equal(s.g.p.y, y);
});

test('browser dictation spellings are understood', () => {
  const say = (t) => tokenize(t).map((x) => x.v ?? x.k).join(' ');
  assert.equal(say('Spin for'), 'cw 4'); assert.equal(say('flat ate.'), 'flat 8');
  assert.equal(say('tall too'), 'tall 2'); assert.equal(say('spin4'), 'cw 4'); assert.equal(say('hello there'), '');
});

test('pace tightens with level and follows the speaker', () => {
  const g = new Game({ voice: true, rng: rng() });
  const a = g.fallMs(); g.level = 10; assert.ok(g.fallMs() < a * 0.7);
  g.level = 1; g.think = 2000; assert.ok(g.fallMs() < a); g.think = 8000; assert.ok(g.fallMs() > a);
});

test('200 games of spoken random and good play never break the board', () => {
  let cleared = 0;
  for (let s = 1; s <= 200; s++) {
    const r = rng(s * 991), g = new Game({ voice: s % 2 === 0, rng: r }), c = new Commander({});
    c.setGame(g);
    let last = 0;
    for (let i = 0; i < 6000 && g.state !== 'over'; i++) {
      c.tick(50); g.update(50);
      if (g.targetId() && g.p.id !== last) {
        last = g.p.id;
        if (g.perks.length && r() < 0.1) c.feed(g.perks[0] + (r() < 0.5 ? ' four' : ''), true);
        if (!g.targetId()) continue;
        const m = bestMove(g);
        const words = r() < 0.9 && m ? phraseFor(g, m) : ['spin two', 'flat ten', 'hold', 'left three', 'wait', 'tall nine drop'][Math.floor(r() * 6)];
        const parts = words.split(' ');
        if (parts.length > 1) c.feed(parts[0]);
        c.feed(words, true);
      }
      assert.equal(g.board.length, H);
      assert.ok(Number.isFinite(g.score));
      if (g.p && g.state === 'play') assert.ok(g.fits(g.p.type, g.p.rot, g.p.x, g.p.y));
      g.events.length = 0;
    }
    cleared += g.lines;
  }
  assert.ok(cleared > 5000, `only ${cleared} lines`);
});
