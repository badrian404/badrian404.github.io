// Turns a live stream of recognised words into moves.
//
// Speech engines revise themselves while you talk ("flip" → "flip four"), so turns and columns are
// recomputed from where the piece stood when you started speaking and re-applied. Only things that can't
// be undone (drop, hold, perks, pause) wait a beat for the word to hold still.
import { COLS } from './game.js';
import { WORDS, meaning, isNoise } from './lang.js';

const PERK = new Set(['buster', 'laser', 'bomb', 'freeze', 'morph']);
const ACTS = new Set([...PERK, 'drop', 'hold', 'wait', 'pause', 'resume', 'again']);
const TURNS = new Set(['flip', 'flat', 'tall', 'double', 'back']);
const ANYTIME = new Set(['pause', 'resume', 'again', 'buster', 'laser', 'freeze']);

export function tokenize(text, words = WORDS.en) {
  const out = [];
  const list = String(text).toLowerCase().replace(/(\p{L})(\d)/gu, '$1 $2').replace(/(\d)(\p{L})/gu, '$1 $2')
    .replace(/[^\p{L}\p{M}\d ]+/gu, ' ').split(/\s+/).filter(Boolean);
  for (const w of list) {
    const m = /^\d+$/.test(w) ? (w === '0' ? 10 : +w <= 10 ? +w : null) : meaning(words, w);
    if (typeof m === 'number') out.push({ k: 'num', v: m, w });
    else if (ACTS.has(m)) out.push({ k: 'act', v: m, w });
    else if (m) out.push({ k: m, w });
    else if (isNoise(words, w)) out.push({ k: 'noise', w });
  }
  return out.some((t) => t.k === 'noise') ? chatter(out) : out;
}

// Someone is just talking. Only a full call ("flat eight", and a drop right after it) is taken seriously;
// lone command words are blanked out. Positions stay the same because the commander counts on them.
function chatter(toks) {
  const keep = new Set();
  toks.forEach((t, i) => {
    if (t.k === 'num' && i && TURNS.has(toks[i - 1].k)) { keep.add(i - 1).add(i); if (toks[i + 1]?.v === 'drop') keep.add(i + 1); }
  });
  return toks.map((t, i) => (keep.has(i) ? t : { k: 'noise', w: t.w }));
}

// tokens → { ops, acts, hasCol, hasTurn }
export function parse(tokens) {
  const ops = [], acts = [];
  let cols = 0, turns = 0;
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i], prev = tokens[i - 1];
    if (t.k === 'num') {
      if (prev && prev.k === 'act' && prev.v === 'laser') { acts[acts.length - 1].arg = t.v - 1; acts[acts.length - 1].at = i; continue; }
      if (prev && (prev.k === 'left' || prev.k === 'right') && t.v < COLS) { ops[ops.length - 1].n = t.v; continue; }
      ops.push({ k: 'col', c: t.v - 1 });
      cols++;
    } else if (t.k === 'flip' || t.k === 'back' || t.k === 'double') {
      ops.push({ k: 'turn', d: t.k === 'flip' ? 1 : t.k === 'back' ? 3 : 2 });
      turns++;
    } else if (t.k === 'flat' || t.k === 'tall') { ops.push({ k: 'posture', v: t.k }); turns++; }
    else if (t.k === 'other') { ops.push({ k: 'turn', d: 2 }); turns++; }
    else if (t.k === 'left' || t.k === 'right') ops.push({ k: 'nudge', s: t.k === 'left' ? -1 : 1, n: 1 });
    else if (t.k === 'act') acts.push({ v: t.v, w: t.w, i, at: i, arg: null });
  }
  return { ops, acts, cols, turns };
}

// Work out the final turn and column for `ops`, starting from base {rot, col}.
export function resolve(game, base, ops) {
  let rot = base.rot, col = base.col, named = false, posture = null;
  for (const o of ops) {
    if (o.k === 'col') { col = o.c; named = true; }
    else if (o.k === 'nudge') col += o.s * o.n;
    else if (o.k === 'posture') posture = o.v;
    else if (o.k === 'turn') {
      if (posture) { rot = game.fitPosture(posture, rot, named ? col : null); posture = null; }
      rot = (rot + o.d) % 4;
    }
  }
  if (posture) rot = game.fitPosture(posture, rot, named ? col : null);
  return { rot, col: Math.max(0, Math.min(COLS - 1, col)), named };
}

const HOLD_STILL = 130; // ms a word must stay put before an irreversible order fires
const FINISHED = new Set(['pause', 'resume', 'again', 'hold']); // these wait for the end of the phrase

export class Commander {
  constructor(hooks = {}) {
    this.hooks = hooks; // { pause, resume, again, heard(tokens), acted(phrase) }
    this.now = 0;
    this.words = WORDS.en;
    this.setGame(null);
  }
  setGame(game) {
    this.game = game;
    if (game) game.onSpawn = () => this.onSpawn();
    this.pending = null; // said between pieces, waiting for the next one
    this.queue = []; // "flip four next flat eight"
    this.reset();
  }
  reset() { this.u = { toks: [], cut: 0, last: 0, bound: undefined, base: null, applied: '', done: new Set(), seen: [], live: false }; }

  feed(text, final = false) {
    const toks = tokenize(text, this.words);
    const u = this.u;
    if (toks.length) {
      u.live = true;
      u.seen = toks.map((t, i) => (u.seen[i] && u.seen[i].w === t.w ? u.seen[i] : { w: t.w, t: this.now }));
      u.toks = toks;
      if (this.hooks.heard) this.hooks.heard(toks.slice(u.cut).filter((t) => t.k !== 'noise'), final);
    }
    if (u.live) this.evaluate(final);
    if (final) { this.reset(); if (this.game) this.game.talkPending = false; }
  }

  tick(dt) {
    this.now += dt;
    if (this.u.live) this.evaluate(false);
  }

  groups(toks) {
    const g = [[]];
    toks.forEach((t) => (t.k === 'next' ? g.push([]) : g[g.length - 1].push(t)));
    return g;
  }

  evaluate(final) {
    const u = this.u, g = this.game;
    if (!g) { this.globals(u, final); return; }
    const target = g.targetId();
    if (u.bound === undefined || u.bound !== target) {
      if (u.bound) { u.cut = u.last; u.applied = ''; } // those words belonged to the piece that just left
      u.bound = target;
      u.base = target ? { rot: g.p.rot, col: g.leftCol() } : null;
    }
    const seg = u.toks.slice(u.cut);
    u.last = u.toks.length;
    const [mine, ...later] = this.groups(seg);
    const { acts } = parse(mine), wary = this.words.hush.size > 0;

    if (target) {
      this.apply(mine, u);
      const { cols, turns } = parse(mine);
      // Where chatter is a risk, a lone number also waits for the end of the phrase before the block drops.
      g.talkPending = !final && (later.length > 0 || (turns > 0 && cols === 0) || (wary && turns === 0 && cols > 0));
    }
    // Queue the follow-ups before anything here can end the piece and ask for the next one.
    if (final) for (const q of later) if (q.length && this.queue.length < 4) this.queue.push(q);
    if (final && !target && mine.some((t) => t.k !== 'noise' && (t.k !== 'act' || !ANYTIME.has(t.v)))) {
      this.pending = mine.filter((t, i) => !u.done.has(u.cut + i));
    }

    for (const a of acts) {
      const abs = u.cut + a.i;
      if (u.done.has(abs)) continue;
      if (!target && !ANYTIME.has(a.v)) continue;
      const still = this.now - (u.seen[u.cut + a.at]?.t ?? this.now);
      const lone = wary && mine[a.i - 1]?.k !== 'num';
      const ready = final || (!FINISHED.has(a.v) && !(wary && PERK.has(a.v)) && (a.v === 'laser' && a.arg === null ? still > 700 : still >= (lone ? 300 : HOLD_STILL)));
      if (!ready) continue;
      u.done.add(abs);
      this.act(a);
      if (g.targetId() !== target) break; // the piece is gone; leave the rest for the next pass
    }
  }

  globals(u, final) {
    for (const a of parse(u.toks).acts) {
      if (u.done.has(a.i) || !ANYTIME.has(a.v)) continue;
      if (!final) continue;
      u.done.add(a.i);
      this.act(a);
    }
  }

  apply(tokens, u) {
    const g = this.game;
    const { ops, cols, turns } = parse(tokens);
    if (!ops.length) {
      if (u.applied) { g.recall(u.base); u.applied = ''; } // it turned out nobody was talking to us
      return;
    }
    const r = resolve(g, u.base, ops);
    const sig = r.rot + ':' + r.col + ':' + r.named;
    if (sig === u.applied) return;
    const revised = u.applied && u.applied.endsWith('true');
    u.applied = sig;
    if (revised && cols <= 1) g.p.calls = Math.max(0, g.p.calls - 1); // the engine changed its mind, not you
    g.place({ rot: r.rot, col: r.col, call: r.named, breath: r.named && cols === 1 && turns <= 1 });
  }

  act(a) {
    const g = this.game;
    let ok = true;
    if (a.v === 'drop') ok = g.hardDrop();
    else if (a.v === 'hold') ok = g.holdPiece();
    else if (a.v === 'wait') ok = g.wait();
    else if (PERK.has(a.v)) ok = g && g.usePerk(a.v, a.arg);
    else if (this.hooks[a.v]) this.hooks[a.v]();
    if (this.hooks.acted) this.hooks.acted(a, ok);
  }

  onSpawn() {
    const toks = this.pending || this.queue.shift();
    this.pending = null;
    if (!toks || !toks.length) return;
    const g = this.game;
    const u = { base: { rot: g.p.rot, col: g.leftCol() }, applied: '' };
    this.apply(toks, u);
    // Acts may end this piece, so run them after spawn() has finished.
    const acts = parse(toks).acts;
    if (acts.length) queueMicrotask(() => { for (const a of acts) if (this.game === g) this.act(a); });
  }
}
