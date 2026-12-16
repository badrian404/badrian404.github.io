// Run with: node --test voxfall/tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import { Game, SHAPES, COLS, H, TYPES } from '../js/game.js';
import { Commander, tokenize } from '../js/commander.js';
import { WORDS, TEXT, grammar, browserLang } from '../js/lang.js';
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

test('"flip four" turns once, moves to column 4 and drops itself', () => {
  const { g, c, run } = setup();
  const id = g.p.id;
  c.feed('flip'); assert.equal(g.p.rot, 1);
  c.feed('flip four'); assert.equal(g.p.rot, 1); assert.equal(g.leftCol(), 3);
  c.feed('flip four', true);
  run(2500);
  assert.notEqual(g.p.id, id);
  assert.ok(g.board[H - 1][3] || g.board[H - 2][3]);
  assert.equal(g.flow, 1);
});

test('"flip seven" works for another block', () => {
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
  c.feed('flip five'); c.feed('flip nine', true);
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

test('the single block plugs a one-cell gap by number alone', () => {
  for (const [l, w] of [['en', 'seven'], ['pl', 'siedem'], ['en', 'flip seven'], ['en', 'flat seven'], ['en', 'tall seven']]) {
    const { g, c, run } = setup('D'); c.words = WORDS[l];
    full(g, H - 1, 6);
    c.feed(w, true); assert.equal(g.leftCol(), 6); run(3000);
    assert.equal(g.lines, 1, w);
  }
  const s = setup('D', { perks: ['bomb', 'morph'] }); full(s.g, H - 1, 6);
  s.c.feed('bomb', true); s.c.feed('two drop', true); assert.equal(s.g.board[H - 1][1], null); assert.ok(s.g.board[H - 1][9]);
});

test('one block in eight is a single', () => {
  const g = new Game({ rng: rng() }); let n = 0; for (let i = 0; i < 800; i++) { const d = g.draw(); if (d.type === 'D') { n++; assert.ok(d.chip <= 0); } }
  assert.ok(n >= 98 && n <= 102);
});

// floor row open at columns 3 and 4, with a ledge over 3
const ledge = (g) => { for (const [x, up] of [[0, 1], [1, 1], [0, 2], [1, 2], [2, 2], [4, 1], [5, 1], [6, 1], [7, 1], [8, 1]]) g.board[H - up][x] = { t: 'J', m: 0 }; };
const at = (g, x) => !!g.board[H - 1][x];

test('slide works in one breath, while falling, and after landing', () => {
  for (const [l, col, sl] of [['en', 'four', 'slide left'], ['pl', 'cztery', 'przesuń w lewo']]) {
    let { g, c, run } = setup('D'); c.words = WORDS[l]; ledge(g);
    c.feed(col); c.feed(`${col} ${sl}`); c.feed(`${col} ${sl}`, true); assert.equal(g.p.breath, true); run(2500);
    assert.ok(at(g, 2) && !at(g, 3), 'one breath'); assert.ok(g.score >= 50);

    ({ g, c, run } = setup('D')); c.words = WORDS[l]; ledge(g);
    c.feed(col, true); while (!g.p.committed) run(16); const id = g.p.id;
    c.feed(sl, true); assert.equal(g.p.id, id); run(2500); assert.ok(at(g, 2) && !at(g, 3), 'falling');

    ({ g, c, run } = setup('D')); c.words = WORDS[l]; ledge(g);
    c.feed(col, true); while (!(g.p.committed && g.grounded())) run(16); run(600);
    c.feed(sl, true); run(400); assert.ok(at(g, 2) && !at(g, 3), 'landed');
  }
});

test('slide left two, revised mid-word, moves two in total and leaves the next block alone', () => {
  const { g, c, run } = setup('D'); ledge(g); g.board[H - 1][1] = null;
  c.feed('four', true); while (!g.p.committed) run(16);
  c.feed('slide left'); run(120); c.feed('slide left two'); run(60); c.feed('slide left two', true); run(700);
  assert.ok(at(g, 1) && !at(g, 2) && !at(g, 3)); assert.equal(g.p.calls, 0); assert.equal(g.p.slide, 0); assert.equal(c.pending, null);

  const t = setup('D'); ledge(t.g); t.g.board[H - 1][1] = null; // the block commits between the words
  t.c.feed('four slide left'); t.run(3200); t.c.feed('four slide left two'); t.c.feed('four slide left two', true); t.run(900);
  assert.ok(!t.g.p.calls);
});

test('the next call waits its turn, a slide does not', () => {
  const { g, c, run } = setup('D'); ledge(g); const id = g.p.id;
  c.feed('four', true); while (!g.p.committed) run(16);
  c.feed('slide left flat eight', true); while (!g.p || g.p.id === id) run(16);
  assert.ok(at(g, 2)); assert.equal(g.p.calls, 1); assert.equal(g.p.slide, 0);
});

test('just "slide" goes the only sensible way; too late is too late', () => {
  let { g, c, run } = setup('D'); ledge(g); c.feed('four', true); while (!g.p.committed) run(16); c.feed('slide', true); run(900); assert.ok(at(g, 2));
  let late = 0; ({ g, c, run } = setup('O')); c.hooks.late = () => late++; run(200); c.feed('slide left', true); assert.equal(g.p.slide, 0); assert.equal(late, 1);
});

test('a slide into a wall stops, and arrow keys slide a landed block', () => {
  const { g, c, run } = setup('O'); c.feed('one slide left', true); run(2500); assert.ok(at(g, 0) && at(g, 1));
  const k = setup('D'); ledge(k.g); k.g.place({ rot: 0, col: 3, call: true }); while (!(k.g.p.committed && k.g.grounded())) k.run(16); k.g.move(-1); k.run(500); assert.ok(at(k.g, 2));
  const d = setup('D'); ledge(d.g); d.g.place({ rot: 0, col: 3 }); d.g.slide(-1); d.g.hardDrop(); d.run(400); assert.ok(at(d.g, 2));
});

test('landed blocks wait longer only when there is something to slide under', () => {
  const t = setup('D'); ledge(t.g); t.g.place({ rot: 0, col: 3 }); assert.deepEqual(t.g.tucks(), [-1]); t.g.p.committed = true; assert.ok(t.g.landMs() > 800);
  const f = setup('D'); assert.deepEqual(f.g.tucks(), []); f.g.p.committed = true; assert.ok(f.g.landMs() < 400);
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
  const say = (t, l = 'en') => tokenize(t, WORDS[l]).map((x) => x.v ?? x.k).join(' ');
  assert.equal(say('Flip for'), 'flip 4'); assert.equal(say('flat ate.'), 'flat 8');
  assert.equal(say('tall too'), 'tall 2'); assert.equal(say('flip4'), 'flip 4'); assert.equal(say('hello there'), '');
  assert.equal(say('Obróć cztery', 'pl'), 'flip 4'); assert.equal(say('plasko osiem', 'pl'), 'flat 8'); assert.equal(say('PION 2', 'pl'), 'tall 2'); assert.equal(say('pięć', 'pl'), '5');
});

test('flip is the only turning word', () => {
  for (const w of ['rotate', 'spin', 'turn', 'twist']) {
    assert.deepEqual(tokenize(w), []);
    for (const l of Object.keys(WORDS)) assert.ok(!grammar(l).join(' ').split(' ').includes(w));
    assert.ok(!new RegExp(`“[^”]*\\b${w}\\b`, 'i').test(JSON.stringify(TEXT.en.guide)));
  }
});

test('Polish plays the same game', () => {
  for (const [en, pl] of [['flip four', 'obróć cztery'], ['flat eight', 'płasko osiem'], ['tall two', 'pion dwa'], ['double three', 'podwójnie trzy'], ['back three', 'wstecz trzy'], ['right two', 'prawo dwa'], ['six', 'sześć']]) {
    const out = [['en', en], ['pl', pl]].map(([l, w]) => { const { g, c } = setup('J'); c.words = WORDS[l]; c.feed(w, true); return [g.p.rot, g.leftCol()]; });
    assert.deepEqual(out[0], out[1], pl);
  }
  const { g, c } = setup('T'); c.words = WORDS.pl; const id = g.p.id; c.feed('płasko osiem spadaj', true); assert.equal(g.p.id, id + 1); c.feed('taran', true); assert.deepEqual(g.perks, []);
});

test('chatter around the game is ignored, full calls inside it are not', () => {
  const t = setup('T'), { g, c, run } = t; c.words = WORDS.pl;
  const start = [g.p.rot, g.leftCol()];
  c.feed('trzy'); assert.equal(g.leftCol(), 2); run(700); assert.equal(g.p.committed, false);
  c.feed('trzy może dzisiaj', true); assert.deepEqual([g.p.rot, g.leftCol()], start); assert.equal(g.p.called, false);
  const id = g.p.id; c.feed('dobrze spadaj'); run(500); c.feed('dobrze spadaj', true); c.feed('taran proszę', true);
  assert.equal(g.p.id, id); assert.deepEqual(g.perks, ['buster']);
  c.feed('dobrze płasko osiem', true); assert.equal(g.leftCol(), 7);
  c.feed('płasko na trzy', true); assert.equal(g.leftCol(), 2);
  for (const l of Object.keys(WORDS)) for (const n of WORDS[l].noise || []) assert.ok(!WORDS[l].map.has(n) && tokenize(n, WORDS[l]).every((x) => x.k === 'noise'), n);
});

test('every language has every word and text, with no word meaning two things', () => {
  const shape = (o) => (o && typeof o === 'object' && !Array.isArray(o) ? Object.fromEntries(Object.keys(o).sort().map((k) => [k, shape(o[k])])) : Array.isArray(o) ? o.length : typeof o);
  for (const l of Object.keys(WORDS)) {
    assert.deepEqual(Object.keys(WORDS[l].say), Object.keys(WORDS.en.say));
    const all = [...WORDS[l].nums, ...Object.values(WORDS[l].say)]; assert.equal(new Set(all).size, all.length);
    for (const [k, w] of Object.entries(WORDS[l].say)) { const t = tokenize(w, WORDS[l])[0]; assert.equal(t.v ?? t.k, k); }
    WORDS[l].nums.forEach((n, i) => assert.equal(tokenize(n, WORDS[l])[0].v, i + 1));
    assert.deepEqual({ ...shape(TEXT[l]), guide: 0 }, { ...shape(TEXT.en), guide: 0 });
    for (const p of Object.values(TEXT[l].perk)) assert.equal(tokenize(p.say, WORDS[l])[0].k, 'act');
  }
});

test('the browser picks the language', () => {
  assert.equal(browserLang(['pl-PL', 'en-US']), 'pl'); assert.equal(browserLang(['de-DE', 'pl']), 'pl'); assert.equal(browserLang(['en-GB', 'pl']), 'en'); assert.equal(browserLang(['fr']), 'en'); assert.equal(browserLang([]), 'en');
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
        const words = r() < 0.9 && m ? phraseFor(g, m) : ['flip two', 'flat ten', 'hold', 'left three', 'slide left two', 'flat four slide right', 'tall nine drop'][Math.floor(r() * 7)];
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
