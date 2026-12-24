import fontUrl from './assets/lilita-one-latin-400-normal.woff2';
import boardUrl from './assets/board.webp';
import { SHEETS } from './sheets.js';
import { Sim, STAGES, TEAM, GANG, COLS, ROWS, MIN_ROWS, MAX_ROWS, STEP, MOODS, CLASSES, withHelp, withLanes, withSchool, freestyle } from './sim.js';
import { LESSONS, GRADES, startClass, stepClass, answer, lesson } from './school.js';
import * as audio from './audio.js';
import { TEAM_PAGES, GANG_PAGES } from './people.js';

// ------------------------------------------------------------ screen setup
// The page is always at least 1280 x 720 and grows wider or taller to fill any screen. The board stretches with it.
const INK = '#3a0d2a', MW = 1280, MH = 720;
const canvas = document.getElementById('game'), ctx = canvas.getContext('2d'), notch = document.getElementById('notch');
const VERSION = '1.5'; // shown on the title screen; also change ?v= in index.html so browsers fetch the new game
let seen = '', W, H, K = 1, S = 1, ROT = false, SW = 1, PX, PY, PW, PH, SL, SR, X0, Y0, CW, CH, Z, OX, OY, rows = ROWS, FOOT = 15, backdrop = null, backFor = '', cuts = new Map();
function resize() {
  const full = notch.getBoundingClientRect(); let w = Math.max(1, full.width), h = Math.max(1, full.height); seen = full.width + 'x' + full.height + '@' + devicePixelRatio; const dpr = devicePixelRatio || 1; SW = w;
  ROT = h > w * 1.1 && (w < 600 || matchMedia('(pointer: coarse)').matches); // phone held upright: lay the game on its side so it still fills the screen
  if (ROT) [w, h] = [h, w]; canvas.style.width = w + 'px'; canvas.style.height = h + 'px'; canvas.style.transform = ROT ? `translateX(${SW}px) rotate(90deg)` : ''; S = Math.min(w / MW, h / MH); W = w / S; H = h / S;
  K = Math.max(.5, Math.min(2, S * dpr)); canvas.width = Math.round(W * K); canvas.height = Math.round(H * K);
  const pad = getComputedStyle(notch); SL = (parseFloat(ROT ? pad.paddingTop : pad.paddingLeft) || 0) / S; SR = (parseFloat(ROT ? pad.paddingBottom : pad.paddingRight) || 0) / S; // keep clear of phone notches
  PW = Math.min(W, 2700); PH = Math.min(H, 110 + rows * 170 + 20); PX = (W - PW) / 2; PY = (H - PH) / 2; // the part we play in: nearly always the whole screen
  X0 = PX + SL + 140; const top = Math.max(0, rows - 5) * 4.5; Y0 = PY + 98 + top; CW = (PW - SL - SR - 155) / 9; CH = (PH - 110 - top) / rows; FOOT = Math.min(15, CH * .123); Z = Math.min(CH / 122 * (1 + Math.max(0, rows - 5) * .06), CW / 125 * 1.15); OX = (W - MW) / 2; OY = (H - MH) / 2; backdrop = null; cuts.clear();
}
addEventListener('resize', resize); resize();
// Some browsers forget to say that the window changed, so also look for ourselves.
setInterval(() => { const f = notch.getBoundingClientRect(); if (f.width && f.width + 'x' + f.height + '@' + devicePixelRatio !== seen) resize(); }, 250);
const img = {}; let loaded = 0; const names = Object.keys(SHEETS);
const load = (k, src) => { const i = new Image(); i.onload = () => { (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => { img[k] = i; loaded++; }); }; i.src = src; };
load('board', boardUrl); for (const k of names) load(k, SHEETS[k]); const ready = () => loaded === names.length + 1;
new FontFace('Lilita', `url(${fontUrl})`).load().then(f => document.fonts.add(f)).catch(() => {});
const R = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)], px = x => X0 + x * CW, py = row => Y0 + row * CH + CH - FOOT;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

const KEY = 'drool-defenders-1'; const whole = (v, a, b, d) => Number.isFinite(v) ? Math.max(a, Math.min(b, Math.round(v))) : d;
let save = { stars: STAGES.map(() => 0), muted: false, lanes: ROWS, night: false, free: { rows: ROWS, mood: 1, night: false }, best: {}, school: { brush: 0, floss: 0, rinse: 0 } };
try {
  const q = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(q?.stars)) save = { stars: STAGES.map((_, i) => whole(q.stars[i], 0, 3, 0)), muted: !!q.muted, lanes: whole(q.lanes, ROWS, MAX_ROWS, ROWS), night: !!q.night, free: { rows: whole(q.free?.rows, MIN_ROWS, MAX_ROWS, ROWS), mood: whole(q.free?.mood, 0, 2, 1), night: !!q.free?.night }, best: Object.fromEntries(Object.entries(q.best || {}).filter(([k, v]) => /^\d+-\d$/.test(k) && Number.isFinite(v))), school: Object.fromEntries(Object.keys(LESSONS).map(k => [k, whole(q.school?.[k], 0, 3, 0)])) };
} catch { /* play without saving */ }
const friends = () => Object.keys(LESSONS).filter(k => save.school[k] >= 1).map(k => CLASSES[k].friend), boosts = () => Object.keys(LESSONS).filter(k => save.school[k] === 3);
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* private window */ } }; audio.setMuted(save.muted);

// ------------------------------------------------------------ the jokes
const HELLO = { bear: ['I am 100% muscle. And cherry.', 'Grrr. Squeak. Grrr.', 'Nobody bites ME.'], chain: ['We live here now!', 'Dibs on the back tooth!', 'Left! Left! Left, left, left!'], gumball: ['I CAN\'T STOOOOP!', 'Which way is up?', 'Weeeeeee!'], slime: ['Free samples!', 'Who wants a refill?', 'I made this myself.'], toffee: ['I just want a hug.', 'Come heeeere...', 'Don\'t be shy!'], cane: ['Christmas came early!', 'Yoink o\'clock.', 'I\'ve got a hook for that.'], pop: ['Chill, everybody.', 'Ice to meet you!', 'I\'m cooler than you.'], cone: ['Snow way out!', 'Catch!', 'One scoop of DOOM.'], rred: ['TASTE US!', 'First! FIRST!', 'Me me me me me!'], jaw: ['I HAVE BEEN IN A POCKET SINCE 2009.'] };
const VAIN = ['Wow. Who is THAT?', 'Hello, gorgeous.', 'Is something in my teeth?', 'Hold on. Fixing my hair.', 'My good side!'];
const FAIRY = ['I have 400 houses tonight.', 'That\'s not even a tooth.', 'I need a receipt for this.', 'They don\'t pay me. I pay THEM.', 'This is not in my contract.'], COFFEE = ['Break time. It\'s the law.', 'Nobody talk to me.', 'Five. More. Minutes.', 'Coffee first. Bonking later.'];
const TAN = ['OW! Sunburn!', 'Who forgot the sunscreen?!', 'I\'m MELTING!', 'Too toasty! TOO TOASTY!'], RUSHY = ['SUGAAAAAR!!!', 'I CAN SEE SOUNDS!', 'FASTERFASTERFASTER!'], FLOAT = ['Put me DOWN!', 'I regret everything!', 'My mum will hear about this!'], HUG = ['Mmmmf! Mmf!', 'Shhh. Just hug.', 'You smell like mint!'], NODENT = ['NOT THE DENTIST!', 'HIDE! HIDE!', 'I brushed! I swear!'];
const BOSS = ['MIND THE SUIT!', 'That was my GOOD layer!', 'Do you know what this COSTS?', 'Okay. Okay. Let\'s talk.'];
const WON = ['Mouth saved. Breath still questionable.', 'The Sugar Gang has left the building. Through the nose.', 'Captain Molar wants a statue. Again.', 'The apples would like some credit, please.'];
const LOST = ['They moved in. They brought a sofa.', 'The gummy bear is now your landlord.', 'The germs left a one-star review anyway.', 'Somebody call the Tooth Fairy. Tell her to bring a truck.'];
const CAUSE = { apple: 'STRIKE!', water: 'SPLOOSH!', light: 'ZAPPED!', hug: 'ALL HUGGED OUT', slurp: 'SLUUURP!', pick: 'POKED!', back: 'RETURN TO SENDER!', full: 'I\'M FULL. BYE!' };

// ------------------------------------------------------------ state
let screen = 'title', since = 0, clock = 0, hits = [], paused = false, fast = false, stageNo = 0, sim = null, held = null, dragging = false, mouse = { x: -99, y: -99 }, press = null;
let losses = STAGES.map(() => 0), bits = [], words = [], bubbles = [], beams = [], ghosts = [], shake = 0, banner = null, quiet = 0, denied = {}, joke = '', endWait = 0, flash = 9, glove = null, lostTo = 'bear', met = {}, mode = 'stage', gulps = [], pressing = false, cls = null, spray = [], dtNow = 0, newBest = false, dark = document.createElement('canvas'), seenLump = false, seenLemon = false, dripAge = 9;
const go = s => { screen = s; since = 0; held = null; dragging = false; audio.setMood(0); }, choose = i => { stageNo = i; mode = 'stage'; go('news'); };
const isFree = () => mode === 'free', isNight = () => isFree() ? save.free.night : save.night, theme = () => isFree() ? 3 : stageNo, bestKey = () => save.free.rows + '-' + save.free.mood;
const setRows = n => { if (n !== rows) { rows = n; resize(); } };
function begin() {
  const f = save.free, plan = isFree() ? freestyle(f.rows, f.mood) : withLanes(withHelp(STAGES[stageNo], losses[stageNo]), save.lanes); sim = new Sim(withSchool(plan, isFree() ? [] : friends(), boosts()), (Math.random() * 1e9) | 0); setRows(sim.rows); gulps = []; newBest = false;
  bits = []; words = []; bubbles = []; beams = []; ghosts = []; shake = 0; banner = { text: isFree() ? 'FREESTYLE!' : sim.stage.name, age: 0, size: 66 }; quiet = 0; endWait = 0; paused = false; flash = 9; glove = null; met = {}; go('play'); audio.setMood(1); }

// ------------------------------------------------------------ effects
const say = (id, text, force) => { if (!force && clock < quiet) return; quiet = clock + 4.5; bubbles = [{ id, text, age: 0 }]; };
const word = (text, x, y, size = 34, color = '#fff') => words.push({ text, x: Math.max(110 + text.length * size * .24, Math.min(W - SR - 20 - text.length * size * .3, x)), y: Math.max(PY + 115, y), size, color, age: 0, tilt: R(-.12, .12) });
function burst(x, y, n, colors, o = {}) { for (let i = 0; i < n && bits.length < 280; i++) { const a = R(0, 6.28), v = R(60, o.v || 260); bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.up ?? 130), r: R(3, o.r || 9), c: pick(colors), age: 0, life: R(.4, o.life || .9), floor: y + R(18, 44), kind: o.kind || 'chunk', rot: R(0, 6), vr: R(-9, 9) }); } }
const fling = (kind, x, y, e = {}) => bits.push({ kind, x, y, vx: R(-60, 200), vy: R(-430, -300), r: 10, age: 0, life: 1.7, floor: y + 44, rot: 0, vr: R(-12, 12), ...e });
const COLOR = { bear: ['#ff2b45', '#ff7a88', '#c4102a'], chain: ['#a23be0', '#e0409a', '#c98af5'], gumball: ['#ff4f9a', '#ffd23a', '#37c8ff', '#fff'], slime: ['#7fc832', '#c5e63a'], toffee: ['#d98324', '#a65812', '#f0b060'], cane: ['#fff', '#e8152f'], pop: ['#ff4f86', '#62d0ff', '#fff'], cone: ['#ff3b6b', '#ffb400', '#35c9ff', '#fff'], rred: ['#ff3044', '#ff8a8f'], rgreen: ['#3ddb3d', '#b6f27a'], ryellow: ['#ffd21c', '#fff08a'], jaw: ['#ff3b4e', '#2f7bff', '#35c94a', '#ffc21a', '#fff'] }, WATER = ['#4cc4ff', '#bfeeff', '#fff'], FOAM = ['#fff', '#d9f6ff', '#bfeeff'];
function react(e) {
  const x = e.x !== undefined ? px(e.x) : e.col !== undefined ? px(e.col + .5) : 0, y = e.row !== undefined ? py(e.row) : 0, foe = e.id && sim.foes.find(f => f.id === e.id);
  switch (e.type) {
    case 'place': audio.play('place'); burst(x, y - 8, 9, FOAM, { v: 140, up: 20 }); if (e.kind === 'fairy') { const p = sim.at(e.row, e.col); p && say(p.id, 'Ugh. Fine. Where are they?', true); } break;
    case 'scoop': audio.play('puff'); burst(x, y - 40, 10, FOAM); break;
    case 'drip': dripAge = 0; audio.play('drip', .5); break;
    case 'collect': if (e.lemon) seenLemon = true; audio.play(e.lemon ? 'lemon' : 'collect'); words.push({ text: '+' + e.v, x: px(e.x), y: Y0 + e.y * CH, size: e.lemon ? 46 : 30, color: e.lemon ? '#ffef5a' : '#c9f1ff', age: 0, tilt: 0, fly: true }); burst(px(e.x), Y0 + e.y * CH, e.lemon ? 26 : 7, e.lemon ? ['#ffe11f', ...WATER] : WATER, { r: e.lemon ? 11 : 6, v: e.lemon ? 420 : 170 }); if (e.lemon) word('SOOOOUR!', px(e.x), Y0 + e.y * CH - 50, 54, '#ffef5a'); break;
    case 'flick': audio.play('flick'); fling('lump', x, y - 14, { vx: R(260, 420), life: 1 }); break;
    case 'spit': audio.play('spit', .07); break;
    case 'pop': audio.play('pop', .03); burst(x, y - 52, 5, FOAM, { r: 6, v: 170, life: .45 }); break;
    case 'beam': audio.play('beam', .1); beams.push({ kind: 'uv', row: e.row, col: e.col, age: 0, split: e.split }); break;
    case 'sunburn': burst(x, y - 60, 5, ['#ffb03a', '#ff7a3a'], { v: 150, r: 6, life: .5 }); say(e.id, pick(TAN)); break;
    case 'jet': audio.play('jet', .1); beams.push({ kind: 'jet', row: e.row, col: e.col, age: 0 }); break;
    case 'spawn': audio.play(e.kind === 'jaw' ? 'roar' : 'hello', .5); if (HELLO[e.kind]) say(e.id, pick(HELLO[e.kind]), e.kind === 'jaw' || !met[e.kind]); met[e.kind] = 1; break;
    case 'link': audio.play('squish'); burst(x, y - 45, 10, COLOR.chain); word('POP!', x, y - 100, 32, '#ff9ee0'); say(e.id, pick(['KEVIN! NO!', 'Run! RUN!', 'There were three of us!'])); break;
    case 'riderpop': audio.play('squish'); burst(x, y - 120, 12, COLOR.chain); word('ZAPPED!', x, y - 130, 32, '#d9a6ff'); break;
    case 'lump': audio.play('bonk'); break;
    case 'rush': audio.play('rush'); say(e.id, pick(RUSHY), true); word('SUGAR RUSH!', x, y - 130, 50, '#ff8adf'); burst(x, y - 40, 12, ['#fff', '#ffd9ec']); break;
    case 'nap': audio.play('snore'); word('...zzz', x, y - 110, 34, '#c9d8ff'); break;
    case 'admire': audio.play('sparkle'); say(e.id, pick(VAIN), true); break;
    case 'throw': audio.play('throw'); break;
    case 'gooed': audio.play('splat'); burst(x, y - 45, 12, COLOR.slime); word('EWWW!', x, y - 110, 30, '#d5f26a'); break;
    case 'slide': audio.play('squeak'); word('Slid right off!', x, y - 120, 26, '#bfeeff'); burst(x + 30, y - 50, 6, COLOR.slime); break;
    case 'bounce': audio.play('boing'); shake = .25; word('BONK!', x, y - 110, 46, '#ffd23a'); break;
    case 'hug': audio.play('squish'); say(e.id, pick(HUG), true); break;
    case 'unstuck': audio.play('pop'); word('UNSTUCK!', x, y - 120, 34, '#bfeeff'); break;
    case 'yoink': audio.play('boing'); word('YOINK!', x, y - 120, 48, '#ff8a8f'); break;
    case 'squeak': audio.play('squeak'); word('squeeeeak', x, y - 120, 30, '#bfeeff'); break;
    case 'frozen': audio.play('freeze'); word('BRRRR!', x, y - 120 * Z, 38, '#c9f1ff'); burst(x, y - 50, 12, ['#fff', '#bfeeff']); break;
    case 'fizzle': audio.play('puff'); word('pssss', x, y - 120 * Z, 28, '#fff'); break;
    case 'reflect': audio.play('ding'); word('NOPE!', x, y - 125 * Z, 36, '#c9f1ff'); break;
    case 'dazzle': audio.play('sparkle'); burst(x, y - 70 * Z, 8, ['#fff', '#c9f1ff'], { kind: 'spark', v: 160, r: 8 }); break;
    case 'stab': audio.play('stab', .05); burst(x - 20, y - 60 * Z, 3, ['#fff', '#ffe45c'], { v: 200, r: 5, life: .35 }); break;
    case 'slurp': audio.play('slurpbig', .2); gulps.push({ row: e.row, x: e.x, kind: e.kind, age: 0 }); break;
    case 'lane': audio.play('ding'); setRows(sim.rows); banner = { text: 'NEW LANE!', age: 0, size: 80 }; break;
    case 'prize': audio.play('win'); word('+1 DENTIST, +1 APPLE!', x - 60, y - 230, 40, '#ffe45c'); break;
    case 'wave': if (isFree()) { audio.setMood(e.n % 5 ? 1 : 2); const k = bestKey2(); if (e.n > (save.best[k] || 0)) { save.best[k] = e.n; newBest = e.n > 1; store(); } } break;
    case 'miss': audio.play('puff'); word('MISSED ME!', x, y - 130, 34, '#ffb3de'); break;
    case 'float': audio.play('gumbub'); if (foe) say(foe.id, pick(FLOAT), true); break;
    case 'unbubble': audio.play('pop'); burst(x, y - 60, 10, ['#a8ffd8', '#fff']); break;
    case 'fly': audio.play('wings'); break;
    case 'bonk': audio.play('bonkbig'); shake = .35; word('BONK!', x, y - 120, 66, '#ffd84d'); burst(x, y - 60, 24, ['#ffd84d', '#ffb3de', '#fff', '#c79bff'], { v: 380, r: 8 }); { const p = sim.team.find(q => q.fly); if (p && Math.random() < .6) say(p.id, pick(FAIRY)); } break;
    case 'coin': audio.play('coin', .05); bits.push({ kind: 'coin', x, y: y - 60, vx: 0, vy: -330, r: 26, age: 0, life: .9, floor: 9999, rot: 0, vr: 0 }); word('+15', x + 30, y - 70, 26, '#ffd84d'); break;
    case 'coffee': { audio.play('slurp'); const p = sim.at(e.row, e.col); if (p) say(p.id, pick(COFFEE), true); break; }
    case 'dentist': audio.play('dentist'); shake = .5; glove = { row: e.row, age: 0 }; banner = { text: 'NOT THE DENTIST!', age: 0, size: 88, hot: true }; { const f = pick(sim.foes); if (f) say(f.id, pick(NODENT), true); } break;
    case 'lost1': audio.play('burp', .3); word('CHOMP!', x, y - 100, 38, '#ff9ab0'); burst(x, y - 50, 16, FOAM); break;
    case 'die': {
      const c = COLOR[e.kind]; audio.play(GANG[e.kind].type === 'germ' ? 'squish' : e.cause === 'water' ? 'melt' : 'crunch', .04); const big = e.kind === 'jaw' ? 4 : 1; burst(x, y - 50, 16 * big, c, { v: 330 * (big > 1 ? 2 : 1), r: big > 1 ? 18 : 10, life: big > 1 ? 1.6 : .9 });
      fling('eyeball', x - 8, y - 85, { r: 9 * (big > 1 ? 3 : 1) }); fling('eyeball', x + 8, y - 85, { r: 7 * (big > 1 ? 3 : 1) }); if (e.cause === 'water') ghosts.push({ x, y, c: c[0], age: 0 }); if (CAUSE[e.cause]) word(CAUSE[e.cause], x, y - 110, 32, '#ffd84d'); if (big > 1) { shake = 1; flash = 0; word('CRRRRUNCH!', x, y - 120, 100, '#ffd84d'); audio.play('boom'); } break; }
    case 'blast': audio.play('boom'); shake = .5; word('BOOM!', x, y - 90, 60, '#ffd21c'); burst(x, y - 40, 24, COLOR.ryellow, { v: 460, r: 11 }); break;
    case 'crack': audio.play('boom'); audio.play('roar'); shake = .9; flash = .05; word('CRACK!', x, y - 180, 90, '#fff'); burst(x, y - 100, 40, [['#ff3b4e'], ['#2f7bff'], ['#35c94a'], ['#ffc21a']][e.layer - 1].concat('#fff'), { v: 560, r: 17, life: 1.3 }); { const f = sim.boss; if (f) say(f.id, BOSS[e.layer - 1], true); } break;
    case 'bossact': audio.play(['roar', 'hello', 'throw', 'boom', 'yelp'][e.layer]); if (e.layer === 0) word('CHARGE!', x - 60, y - 190, 60, '#ff8a8f'); if (e.layer === 1) word('GET THEM, BOYS!', x - 100, y - 190, 48, '#8fd0ff'); if (e.layer === 3) { shake = 1; word('STOMP!', x - 60, y - 190, 80, '#ffc21a'); } break;
    case 'apple': audio.play('bowl', .3); word('MY TURN!', X0 + 60, y - 100, 34, '#ff8a8f'); break;
    case 'splatapple': audio.play('bonkbig'); shake = .7; word('APPLE TO THE FACE!', x - 80, y - 170, 48, '#ff8a8f'); burst(x - 90, y - 60, 24, ['#f0202f', '#fff4d9', '#4fc23a'], { v: 420 }); break;
    case 'storm': audio.play('alarm'); audio.setMood(2); banner = { text: e.boss ? 'UH-OH. HE\'S HERE.' : 'SUGAR STORM!', age: 0, size: 96, hot: true }; break;
    case 'won': endWait = sim.bossBeaten ? 2.6 : 1.5; audio.setMood(0); audio.play('win'); for (let i = 0; i < 7; i++) burst(R(PX + 200, PX + PW - 100), R(PY + 150, PY + PH - 200), 14, ['#ff6b8b', '#ffd84d', '#7fe0c3', '#8fd3ff', '#c79bff'], { v: 420, life: 1.6 }); joke = pick(WON); break;
    case 'lost': endWait = 1.5; audio.setMood(0); audio.play('burp'); audio.play('lose'); shake = 1; joke = pick(LOST); break;
  }
}

// ------------------------------------------------------------ drawing helpers
function shape(fill, fn, lw = 4, edge = INK) { ctx.beginPath(); fn(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (lw) { ctx.lineWidth = lw; ctx.strokeStyle = edge; ctx.lineJoin = ctx.lineCap = 'round'; ctx.stroke(); } }
const ell = (x, y, rx, ry, fill, lw = 0, edge) => shape(fill, () => ctx.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), 0, 0, 7), lw, edge), box = (x, y, w, h, r, fill, lw = 4) => shape(fill, () => ctx.roundRect(x, y, w, h, r), lw);
function text(s, x, y, size, color = '#fff', align = 'center', edge = Math.max(4, size * .16)) { ctx.font = `${size}px Lilita, "Arial Rounded MT Bold", "Trebuchet MS", sans-serif`; ctx.textAlign = align; ctx.textBaseline = 'middle'; if (edge) { ctx.lineWidth = edge; ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.strokeText(s, x, y); } ctx.fillStyle = color; ctx.fillText(s, x, y); }
function wrap(s, x, y, size, width, color) { text('', 0, 0, size); let row = '', n = 0; const put = () => text(row, x, y + n++ * size * 1.2, size, color, 'center', 0); for (const q of s.split(' ')) { const next = row ? row + ' ' + q : q; ctx.font = `${size}px Lilita, "Arial Rounded MT Bold", "Trebuchet MS", sans-serif`; if (row && ctx.measureText(next).width > width) { put(); row = q; } else row = next; } put(); return y + n * size * 1.2; }
const zoom = (x, y, s, fn) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.translate(-x, -y); fn(); ctx.restore(); }; // same drawing, scaled around one point
const at = (x, y, s, fn) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); fn(); ctx.restore(); };
// Each picture is cut out and scaled once, then reused. That keeps big battles smooth on phones.
function cut(k, f, size, shade) { const z = Math.max(8, Math.round(size * K)), id = k + f + '|' + z + (shade || ''); let c = cuts.get(id); if (c) return c; if (cuts.size > 700) cuts = new Map(); const n = img[k].height; c = document.createElement('canvas'); c.width = c.height = z; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(img[k], f * n, 0, n, n, 0, 0, z, z); if (shade) { g.globalCompositeOperation = 'source-in'; g.fillStyle = shade; g.fillRect(0, 0, z, z); } cuts.set(id, c); return c; }
function sprite(k, f, x, y, size, o = {}) { // x, y is where the feet stand
  const i = img[k]; if (!i) return; const n = i.height; if (o.shadow !== 0) ell(x, y, size * .24 * (o.shadow ?? 1), size * .055, 'rgba(90,10,40,.28)'); ctx.save(); ctx.translate(x, y - (o.lift || 0)); if (o.rot) { ctx.translate(0, -size * .33); ctx.rotate(o.rot); ctx.translate(0, size * .33); } ctx.scale((o.flip ? -1 : 1) * (o.sx || 1), o.sy || 1); if (o.alpha !== undefined) ctx.globalAlpha *= o.alpha; ctx.drawImage(cut(k, f, size, o.shade), -size / 2, -size * .855, size, size); ctx.restore();
}
const prop = (f, x, y, size, rot = 0) => { const i = img.props; if (!i) return; const n = i.height; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.drawImage(i, f * n, 0, n, n, -size / 2, -size / 2, size, size); ctx.restore(); };
let ox = 0, oy = 0; // where the current group of buttons is drawn from
function shift(dx, dy, fn) { ctx.save(); ctx.translate(dx, dy); ox += dx; oy += dy; fn(); ox -= dx; oy -= dy; ctx.restore(); }
const veil = color => { ctx.save(); ctx.setTransform(K, 0, 0, K, 0, 0); ctx.fillStyle = color; ctx.fillRect(0, 0, W, H); ctx.restore(); };
function tap(x, y, w, h, fn) { x += ox; y += oy; hits.push({ x, y, w, h, fn }); return mouse.x > x && mouse.x < x + w && mouse.y > y && mouse.y < y + h; }
function button(label, x, y, w, h, fn, color = '#19b5c4', size = 34) { const o = tap(x, y, w, h, () => { audio.play('click'); fn(); }) ? 2 : 0; box(x, y + 6, w, h, 20, INK); box(x, y + o, w, h, 20, color, 5); ctx.fillStyle = 'rgba(255,255,255,.24)'; ctx.beginPath(); ctx.roundRect(x + 8, y + 6 + o, w - 16, h * .32, 11); ctx.fill(); text(label, x + w / 2, y + h / 2 + o + 1, size); }
const star = (x, y, r, full) => shape(full ? '#ffd84d' : '#7a2f56', () => { for (let i = 0; i < 10; i++) { const q = i % 2 ? r * .45 : r, a = i * Math.PI / 5 - Math.PI / 2; ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } ctx.closePath(); }, 5);
const loop = (n, sp, seed = 0) => Math.floor(clock * sp + seed) % n, blink = seed => (clock + seed * 1.7) % 3.9 < .13;
const TINT = [null, 'rgba(90,150,255,.13)', 'rgba(255,170,40,.16)', 'rgba(170,70,255,.15)', 'rgba(110,0,50,.26)'];
function drawBoard(g) { // gums, teeth and corners keep their shape; only the middle stretches
  g.fillStyle = '#7a1a42'; g.fillRect(0, 0, W, H); const q = img.board.width / MW, a = [0, 130, 1040, MW], b = [0, 96, MH], x = [PX, PX + 130 + SL, PX + PW - 240, PX + PW], y = [PY, PY + 96, PY + PH];
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) g.drawImage(img.board, a[i] * q, b[j] * q, (a[i + 1] - a[i]) * q, (b[j + 1] - b[j]) * q, x[i], y[j], x[i + 1] - x[i] + .6, y[j + 1] - y[j] + .6);
}
function paintBoard(n) {
  backdrop = document.createElement('canvas'); backdrop.width = canvas.width; backdrop.height = canvas.height; backFor = n + '|' + rows; const g = backdrop.getContext('2d'); g.scale(K, K); drawBoard(g); if (TINT[n]) { g.fillStyle = TINT[n]; g.fillRect(0, 0, W, H); }
  for (let r = 0; r < rows; r++) for (let c = 0; c < COLS; c++) { g.fillStyle = (r + c) % 2 ? 'rgba(255,255,255,.13)' : 'rgba(140,10,60,.07)'; g.beginPath(); g.roundRect(X0 + c * CW + 2, Y0 + r * CH + 2, CW - 4, CH - 4, 16); g.fill(); g.lineWidth = 2; g.strokeStyle = 'rgba(255,255,255,.2)'; g.stroke(); }
}

// ------------------------------------------------------------ which picture to show
const act = (p, f, times) => { for (const [t, n] of times) if (p.act < t) return n; return f; };
function teamFrame(p) {
  const s = p.id, base = blink(s) ? 4 : loop(4, 5, s), hurt = p.bitten < .18;
  if (p.kind === 'shield') { const d = p.hp / p.maxHp; return d > .66 ? (blink(s) ? 2 : loop(2, 1.2, s)) : d > .33 ? (blink(s) ? 4 : 3) : blink(s) ? 6 : 5; }
  if (p.jam || p.stun > 0 || p.ice > 0) return { mirror: 8, pick: 8, slurp: 8, molar: 8, gland: 7, ray: 8, squirt: 8, gum: 8, fairy: 10 }[p.kind];
  if (p.kind === 'fairy') { if (p.brk) return p.brk > 9.6 || clock % 4 < .9 ? 8 : 9; if (p.fly) return p.fly < .4 ? 5 : p.fly < .6 ? 6 : 7; return hurt ? 10 : blink(s) ? 4 : loop(4, 12, s); }
  if (p.kind === 'molar') return p.act < .16 ? 6 : p.act < .3 ? 7 : p.timer < .2 && p.act > .9 && p.act < 1.6 ? 5 : hurt ? 8 : base;
  if (p.kind === 'gland') return act(p, p.timer < .5 ? 5 : hurt ? 7 : base, [[.3, 6]]);
  if (p.kind === 'ray') return act(p, hurt ? 8 : p.timer < .25 && p.act < 2 ? 5 : base, [[.3, 6], [.5, 7]]);
  if (p.kind === 'squirt') return act(p, hurt ? 8 : p.timer < .25 && p.act < 2 ? 5 : base, [[.4, 6], [.55, 7]]);
  if (p.kind === 'pick') return act(p, hurt ? 8 : base, [[.16, 6], [.28, 7], [.5, 5]]);
  if (p.kind === 'mirror' || p.kind === 'slurp') return act(p, hurt ? 8 : p.timer < .3 && p.act < 9 ? 5 : base, [[.45, 6], [.7, 7]]);
  return act(p, hurt ? 8 : base, [[.15, 5], [.35, 6], [.7, 7]]);
}
function foeFrame(f) {
  const small = f.kind[0] === 'r', sh = small ? 5 : 8, zz = small ? 6 : 9;
  if (f.kind === 'jaw') return f.state === 'stun' ? 6 : f.state === 'admire' ? 4 : f.act < .9 || f.state === 'charge' ? 5 : f.eating ? 4 + loop(2, 7) : loop(4, 5);
  if (f.nap > 0) return zz; if (f.state === 'admire') return small ? 4 : 10; if (['stun', 'flee', 'bubble'].includes(f.state)) return sh;
  if (f.kind === 'chain' && f.rush > 0) return 11 + loop(2, 14); if (f.stuck) return 11; if (f.kind === 'gumball' && (!f.rolled || f.state === 'bounce')) return 11;
  const thrower = f.kind === 'slime' || f.kind === 'cone'; if (thrower && f.act < .3) return 12; if (thrower && f.cd < .5) return 11; if (f.state === 'hook') return f.act < .35 ? 12 : 11;
  if (f.eating) return small ? 4 : 6 + loop(2, 7, f.id); if (f.hit < .1) return sh; return small ? Math.floor(f.walked * 9) % 4 : Math.floor(f.walked * 11) % 6;
}
const SIZE = { molar: 174, gland: 166, shield: 178, ray: 178, squirt: 186, gum: 176, fairy: 184, mirror: 180, pick: 184, slurp: 180 }, FSIZE = { pop: 182, cone: 184, bear: 186, chain: 152, gumball: 168, slime: 180, toffee: 182, cane: 206, rred: 118, rgreen: 118, ryellow: 118, jaw: 470 };
const sheetOf = f => f.kind === 'chain' ? 'germ' : f.kind === 'jaw' ? 'jaw' + f.layer : f.kind;
function drawFoe(f) {
  let x = px(f.x), y = py(f.row) + (f.id % 3) * 3, z = FSIZE[f.kind] * (f.kind === 'jaw' ? CH / 122 : Z) * (f.small ? .66 : 1), o = {};
  if (f.kind === 'jaw') { y += CH * .72; if (f.layer === 4) z *= .55; if (f.act < .3 && f.layer === 3) o.lift = 60 * Math.sin(f.act / .3 * Math.PI); }
  if (f.kind === 'pop') { const g = ctx.createRadialGradient(x, y - 40 * Z, 10, x, y - 40 * Z, 1.7 * CW); g.addColorStop(0, 'rgba(200,240,255,.5)'); g.addColorStop(1, 'rgba(200,240,255,0)'); ctx.fillStyle = g; ctx.fillRect(x - 1.7 * CW, y - 40 * Z - 1.7 * CW, 3.4 * CW, 3.4 * CW); for (let i = 0; i < 5; i++) { const a = clock * .7 + i * 1.26, q = 60 + 34 * Math.sin(clock + i * 2); flake(x + Math.cos(a) * q * Z, y - 45 * Z + Math.sin(a) * q * .7 * Z, 8 * Z); } }
  if (f.rush > 0) { z *= 1.45; x += R(-3, 3); zoom(x, y, Z, () => { const g = ctx.createRadialGradient(x, y - 55, 10, x, y - 55, 95); g.addColorStop(0, 'rgba(255,90,220,.6)'); g.addColorStop(1, 'rgba(255,90,220,0)'); ctx.fillStyle = g; ctx.fillRect(x - 95, y - 150, 190, 190); for (let i = 0; i < 4; i++) shape(null, () => { const q = y - 20 - i * 24; ctx.moveTo(x + 60 + (clock * 300 + i * 31) % 40, q); ctx.lineTo(x + 110 + (clock * 300 + i * 31) % 40, q); }, 5, 'rgba(255,255,255,.7)'); }); }
  if (f.hit < .13) { const k = 1 - f.hit / .13; o.sx = 1 - k * (f.kind === 'bear' ? .2 : .1); o.sy = 1 + k * (f.kind === 'bear' ? .16 : .08); }
  if (f.state === 'bubble') { o.lift = 34 + Math.sin(clock * 4) * 8; o.rot = Math.sin(clock * 3) * .3; }
  if (f.state === 'flee' && f.kind !== 'jaw') { o.flip = 1; o.lift = Math.abs(Math.sin(clock * 15)) * 9; }
  if (f.kind === 'gumball' && (!f.rolled || f.state === 'bounce')) { o.rot = -f.walked * 2.6 * (f.state === 'bounce' ? -3 : 1); if (f.state === 'bounce') o.lift = Math.sin(Math.max(0, 1 - f.timer / .8) * Math.PI) * 60; }
  if (f.kind === 'chain') for (let i = f.n - 1; i > 0; i--) sprite('germb', Math.floor(f.walked * 9 + i * 2) % 4, x + i * 47 * Z, y + (i % 2 ? -3 : 3), z * .84, o);
  sprite(sheetOf(f), foeFrame(f), x, y, z, o);
  if (f.rider > 0) sprite('germ', f.hit < .1 ? 8 : 6 + loop(2, 3, f.id), x + 4, y - 96 * Z - (o.lift || 0) - Math.abs(Math.sin(f.walked * 17)) * 5, 84 * Z, { shadow: 0 });
  zoom(x, y, f.kind === 'jaw' ? CH / 122 : Z, () => {
  if (f.burn > 0) for (let i = 0; i < 3; i++) { const q = (clock * .9 + i / 3) % 1, big = f.kind === 'jaw' ? 2.6 : 1; ctx.globalAlpha = (1 - q) * .75; shape(null, () => { const X = x + (i - 1) * 26 * big, Y = y - (75 + q * 55) * big; ctx.moveTo(X, Y); ctx.quadraticCurveTo(X + 9, Y - 9, X, Y - 18); ctx.quadraticCurveTo(X - 9, Y - 27, X, Y - 36); }, 5, '#ff9d2e'); ctx.globalAlpha = 1; }
  if (f.state === 'bubble') { ell(x, y - 88, 68, 68, 'rgba(168,255,216,.3)', 4, 'rgba(255,255,255,.85)'); ell(x - 26, y - 116, 15, 8, 'rgba(255,255,255,.8)'); }
  if (f.nap > 0) for (let i = 0; i < 3; i++) { const q = (clock * .6 + i / 3) % 1; ctx.globalAlpha = 1 - q; text('z', x + 26 + q * 34, y - 80 - q * 55, 20 + q * 16, '#e4ecff'); ctx.globalAlpha = 1; }
  if (f.state === 'stun') stars(x, y - (f.kind === 'jaw' ? 330 : 118));
  });
}
const flake = (x, y, r) => { for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3 + clock * .5; shape(null, () => { ctx.moveTo(x - Math.cos(a) * r, y - Math.sin(a) * r); ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }, Math.max(2, r * .3), 'rgba(255,255,255,.9)'); } };
const stars = (x, y) => { for (let i = 0; i < 3; i++) { const a = clock * 6 + i * 2.1; star(x + Math.cos(a) * 34, y + Math.sin(a) * 9, 11, true); } };

// ------------------------------------------------------------ top bar and controls
const bestKey2 = () => sim.stage.rows + '-' + (sim.stage.mood ?? 1);
const cards = () => [...sim.stage.team, 'scoop'], cardW = () => Math.min(90, (PW - SL - SR - 128 - 186) / cards().length), cardX = i => 128 + i * cardW(), barX = () => PX + SL;
function icon(k, x, y, s) { if (k === 'scoop') { at(x, y - 26, 1, () => { ctx.rotate(.7); box(-4, -2, 8, 32, 4, '#ffb03a', 3); shape('#e8eef8', () => { ctx.moveTo(-15, -28); ctx.lineTo(15, -28); ctx.lineTo(13, -6); ctx.quadraticCurveTo(0, 4, -13, -6); ctx.closePath(); }); }); } else if (k === 'dentist') prop(4, x, y - 28, s * .78); else sprite(k, k === 'shield' ? 0 : loop(4, 3), x, y, s, { shadow: 0 }); }
function drawBar() { shift(barX(), PY, drawCards); shift(PX + PW - SR - MW, PY, drawRight); if (sim.boss) shift(PX + (PW - MW) / 2, PY + PH - MH, drawBossBar); }
function drawCards() {
  const no = clock - (denied.drool ?? -9) < .4, wob = Math.max(0, .4 - dripAge); box(8, 6, 112, 84, 18, no ? '#d8304f' : '#5c1740'); prop(0, 42 + (no ? Math.sin(clock * 60) * 4 : 0), 50, 82 + wob * 50); text(String(sim.drool), 85, 50, sim.drool > 999 ? 24 : 32, '#c9f1ff');
  if (dripAge < .5) prop(0, 42, -20 + dripAge * 130, 34);
  cards().forEach((k, i) => {
    const x = cardX(i), cw = cardW() - 6, m = x + cw / 2, t = TEAM[k], cool = t && t.cd ? sim.cooldown[k] / t.cd : 0, ok = k === 'scoop' ? true : k === 'dentist' ? sim.dentistLeft > 0 : sim.drool >= t.cost, sh = clock - (denied[k] ?? -9) < .3 ? Math.sin(clock * 70) * 4 : 0, on = held === k;
    ctx.save(); ctx.translate(sh, on ? 6 : 0); box(x, 6, cw, 84, 15, on ? '#ffe45c' : k === 'scoop' ? '#8a5aa8' : k === 'dentist' ? '#59b8ff' : '#ffe3ea', on ? 6 : 4); ctx.save(); ctx.beginPath(); ctx.roundRect(x + 2, 8, cw - 4, 80, 13); ctx.clip(); icon(k, m, 72, 96); if (!ok || cool > 0) { ctx.fillStyle = 'rgba(58,13,42,.55)'; ctx.fillRect(x, 6, cw, ok ? 84 * cool : 84); if (!ok && cool > 0) ctx.fillRect(x, 6, cw, 84 * cool); } ctx.restore();
    text(k === 'scoop' ? 'scoop' : k === 'dentist' ? (sim.dentistLeft ? (sim.dentistLeft > 1 ? 'x' + sim.dentistLeft : 'FREE!') : 'used') : String(t.cost), m, 80, k === 'scoop' || k === 'dentist' ? 19 : 23, ok ? '#fff' : '#ffb0c0'); ctx.restore(); hits.push({ x: x - 3 + ox, y: oy, w: cw + 6, h: 97, fn: () => grab(k) });
  });
}
function drawRight() {
  const room = PW - SL - SR - 128 - cards().length * cardW() - 206, bw = Math.min(300, room), bx = 1088 - bw, label = !sim.nextWave ? 'Get ready...' : isFree() ? `Wave ${sim.nextWave}` : `Stage ${stageNo + 1}`, b = save.best[bestKey2()] || 0;
  if (room > 100 && (!sim.boss || isFree())) { if (isFree()) { text(label, bx + bw / 2, 36, 32, '#fff'); text(newBest ? 'NEW RECORD!' : 'Record: ' + b, bx + bw / 2, 68, 19, newBest ? '#ffe45c' : '#ffd7e2', 'center', 4); } else { box(bx, 34, bw, 22, 11, '#3a0d2a'); const p = sim.progress; if (p > .04) box(bx, 34, Math.max(22, bw * p), 22, 11, '#ff7ab0'); sprite('bear', loop(6, 8), bx + bw * p, 58, 58, { shadow: 0 }); text(label, bx + bw / 2, 74, 19, '#fff', 'center', 4); } }
  else if (room <= 100) text(label + (isFree() ? (newBest ? '  RECORD!' : '') : `  ${Math.round(sim.progress * 100)}%`), 1187, 88, 18, newBest ? '#ffe45c' : '#fff', 'center', 4);
  small(fast ? '2x' : '1x', 1100, () => { fast = !fast; }, fast); small('II', 1160, () => { paused = true; held = null; }); small('', 1220, toggleMute); speaker(1244, 48);
}
function drawBossBar() {
  { const b = sim.boss, c = ['#ff3b4e', '#2f7bff', '#35c94a', '#ffc21a', '#ffffff']; box(330, 690, 620, 24, 12, '#3a0d2a'); for (let i = 0; i < 5; i++) { const q = i < b.layer ? 0 : i === b.layer ? b.hp / b.maxHp : 1; if (q > 0) { ctx.fillStyle = c[i]; ctx.beginPath(); ctx.roundRect(334 + (4 - i) * 123, 694, 119 * q, 16, 7); ctx.fill(); } } text('THE JAWBREAKER', 640, 680, 24, '#fff'); }
}
const toggleMute = () => { save.muted = !save.muted; audio.setMuted(save.muted); store(); };
function small(label, x, fn, on) { const o = tap(x, 18, 54, 62, () => { audio.play('click'); fn(); }); box(x, 21, 54, 54, 15, on ? '#ffb03a' : o ? '#a04a7c' : '#7a2f56'); if (label) text(label, x + 27, 49, 25); }
function speaker(x, y) { shape('#fff', () => { ctx.moveTo(x - 15, y - 6); ctx.lineTo(x - 7, y - 6); ctx.lineTo(x + 2, y - 14); ctx.lineTo(x + 2, y + 14); ctx.lineTo(x - 7, y + 6); ctx.lineTo(x - 15, y + 6); ctx.closePath(); }, 3); shape(null, () => { if (save.muted) { ctx.moveTo(x + 7, y - 6); ctx.lineTo(x + 17, y + 6); ctx.moveTo(x + 17, y - 6); ctx.lineTo(x + 7, y + 6); } else ctx.arc(x + 4, y, 10, -.9, .9); }, 4, save.muted ? '#ff8a9c' : '#fff'); }
function grab(k) { if (sim.status !== 'play') return; if (held === k) { held = null; return; } const why = k === 'scoop' ? '' : sim.whyNot(k); if (why) { denied[k] = clock; if (why === 'drool') denied.drool = clock; audio.play('nope'); return; } held = k; dragging = true; audio.play('click'); }
const cell = () => { const col = Math.floor((mouse.x - X0) / CW), row = Math.floor((mouse.y - Y0) / CH); return col >= 0 && col < COLS && row >= 0 && row < rows ? { row, col } : null; };
function useHeld() { const c = cell(); if (!c || !held) return false; const no = held === 'scoop' ? sim.scoop(c.row, c.col) : sim.place(held, c.row, c.col); if (no) { audio.play('nope'); word({ full: 'Already full!', empty: 'Nothing here!', drool: 'More drool!', wait: 'Not ready!' }[no] || 'Nope!', mouse.x, mouse.y - 30, 28, '#ffb0c0'); } else held = null; return !no; }
function sweepDrool(reach) { if (screen !== 'play' || !sim || paused) return false; let got = false; for (const d of [...sim.drops]) if (Math.hypot(px(d.x) - mouse.x, Y0 + d.y * CH - mouse.y) < reach) got = sim.collect(d.id) || got; return got; }
function flickLump() { const d = l => Math.hypot(px(l.x) - mouse.x, py(l.row) - 18 * Z - mouse.y), l = [...sim.lumps].sort((a, b) => d(a) - d(b)).find(l => d(l) < Math.max(34, 48 * Z)); return l ? sim.flick(l.id) : false; }
function sendFairy() { if (!sim.team.some(p => p.kind === 'fairy')) return; const f = sim.foes.filter(f => f.hp > 0).map(f => ({ f, d: Math.hypot(px(f.x) - mouse.x, py(f.row) - (f.kind === 'jaw' ? 60 : 55 * Z) - mouse.y) / (f.kind === 'jaw' ? 2.6 : 1) })).filter(q => q.d < 66).sort((a, b) => a.d - b.d)[0]; if (f && sim.bonk(f.f.id)) { const p = sim.team.find(p => p.kind === 'fairy'); word(p.brk ? 'Coffee break!' : 'Hang on!', px(p.col + .5), py(p.row) - 130, 28, '#ffb3de'); } }
function aim(e) { mouse = ROT ? { x: e.clientY / S, y: (SW - e.clientX) / S } : { x: e.clientX / S, y: e.clientY / S }; }
canvas.addEventListener('pointerdown', e => {
  if (e.button > 0) { held = null; return; } aim(e); pressing = true; if (cls) cls.down = false; audio.wake(); try { canvas.setPointerCapture(e.pointerId); } catch { /* fine */ } if (!ready() || (since < .35 && screen !== 'play')) return;
  dragging = false; press = { x: mouse.x, y: mouse.y }; const h = hits.findLast(q => mouse.x >= q.x && mouse.x <= q.x + q.w && mouse.y >= q.y && mouse.y <= q.y + q.h); if (h) { h.fn(); return; }
  if (screen === 'play' && !paused && sim.status === 'play') { const got = sweepDrool(54); if (held) useHeld(); else if (!got && !flickLump()) sendFairy(); }
});
canvas.addEventListener('pointermove', e => { aim(e); sweepDrool(42); });
canvas.addEventListener('pointercancel', () => { pressing = false; });
canvas.addEventListener('pointerup', e => { aim(e); pressing = false; if (screen === 'play' && held && dragging && !paused && press && Math.hypot(mouse.x - press.x, mouse.y - press.y) > 40) { useHeld(); held = null; } dragging = false; if (e.pointerType !== 'mouse') mouse = { x: -99, y: -99 }; });
canvas.addEventListener('contextmenu', e => { e.preventDefault(); held = null; });
addEventListener('keydown', e => { if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; audio.wake(); if (e.key === 'm') toggleMute(); if (screen === 'who') { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d) { page = (page + d + PAGES.length) % PAGES.length; turned = 0; } if (e.key === 'Escape') go(bookFrom); } if (screen !== 'play') return; if (e.key === 'Escape' || e.key === 'p') { if (held) held = null; else if (sim.status === 'play') paused = !paused; } const k = cards()[+e.key - 1]; if (k && !paused) { grab(k); dragging = false; } });
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (screen === 'play' && sim.status === 'play') paused = true; audio.sleep(); } else audio.wake(); });

// ------------------------------------------------------------ playing
function drawPlay() {
  if (!backdrop || backFor !== theme() + '|' + rows) paintBoard(theme()); const t = clock; ctx.save(); if (shake > 0 && !calm) ctx.translate(R(-10, 10) * shake, R(-8, 8) * shake); ctx.drawImage(backdrop, 0, 0, W, H);
  const danger = r => sim.foes.some(f => sim.covers(f, r) && f.x < 2.6);
  const c = !paused && held && cell(); if (c) { ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.beginPath(); if (held === 'dentist') ctx.roundRect(X0, Y0 + c.row * CH, COLS * CW, CH, 16); else ctx.roundRect(X0 + c.col * CW + 2, Y0 + c.row * CH + 2, CW - 4, CH - 4, 16); ctx.fill(); if (held in SIZE) { if (['molar', 'ray', 'squirt'].includes(held)) { ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.fillRect(X0 + (c.col + 1) * CW, Y0 + c.row * CH + 8, held === 'squirt' ? Math.min(4.1, COLS - c.col - 1) * CW : (COLS - c.col - 1) * CW, CH - 16); } sprite(held, 0, px(c.col + .5), py(c.row), SIZE[held] * Z, { alpha: .6 }); } }
  for (const q of sim.puddles) { const a = Math.min(1, (6 - q.age) * 1.5), x = px(q.col + .5), y = py(q.row); ctx.globalAlpha = a * .85; zoom(x, y, Z, () => { for (const [dx, dy, r] of [[0, 2, 40], [-30, 7, 20], [32, 0, 22], [8, 12, 26]]) ell(x + dx, y + dy, r, r * .36, '#b7e034'); ell(x - 12, y - 2, 12, 3, 'rgba(255,255,255,.6)'); }); ctx.globalAlpha = 1; }
  for (const g of ghosts) { ctx.globalAlpha = Math.max(0, .75 - g.age * .6); ell(g.x, g.y, 30 + Math.min(1, g.age * 3) * 26, 12, g.c); ctx.globalAlpha = 1; }
  for (let r = 0; r < rows; r++) {
    const d = danger(r); sprite('buddy', d ? 3 + loop(2, 9, r) : blink(r * 2) ? 2 : loop(2, 1.6, r), PX + SL + 46 + (d ? Math.sin(t * 40 + r) * 2 : 0), py(r) + 2, 150 * Math.min(1.1, Z));
    const a = sim.apples[r]; if (a.state !== 'gone') a.state === 'ready' ? sprite('apple', d ? 5 : blink(r) ? 4 : loop(4, 3, r), PX + SL + 116, py(r) + 6, 78 * Math.min(1.1, Z)) : sprite('apple', 5, px(a.x), py(r) + 6, 150 * Z, { rot: a.x * 4 });
    for (const l of sim.lumps) if (l.row === r) { const k = Math.min(1, l.age * 3); prop(2, px(l.x), py(r) - 24 * Z - Math.sin(k * Math.PI) * 50, 66 * Math.max(.7, Z) + (l.age > 11 && Math.sin(l.age * 14) > 0 ? -8 : 0) + Math.sin(t * 5) * 2, 0); }
    for (const p of sim.team) if (p.row === r) drawTeam(p, t);
    for (const f of sim.foes.filter(f => f.row + (f.kind === 'jaw' ? 1 : 0) === r).sort((a, b) => b.x - a.x)) drawFoe(f);
    for (const b of beams) if (b.row === r) drawBeam(b, t);
    for (const s of sim.shots) if (s.row === r) { const x = px(s.x), y = py(r) - 54 * Z + Math.sin(s.x * 7) * 4; zoom(x, y, Math.max(.65, Z), () => { if (s.back) ell(x, y, 16, 14, s.back === 'ice' ? '#fff' : '#a9dc2c', 3.5, s.back === 'ice' ? '#7fb8d8' : '#4c7a12'); else { ell(x, y, 15, 15, 'rgba(190,240,255,.6)', 3, '#fff'); ell(x - 5, y - 6, 5, 3.5, '#fff'); } }); }
    for (const g of sim.goo) if (g.row === r) { const x = px(g.x), y = py(r) - 52 * Z; zoom(x, y, Math.max(.65, Z), () => { if (g.ice) { ell(x, y, 17, 16, '#fff', 3.5, '#7fb8d8'); ell(x - 5, y - 6, 6, 4, '#dff4ff'); flake(x + 26, y - 4, 6); flake(x + 40, y + 5, 5); return; } ell(x, y, 17, 13, '#a9dc2c', 3.5, '#4c7a12'); ell(x + 18, y - 3, 8, 6, '#a9dc2c'); ell(x + 32, y + 1, 5, 4, '#a9dc2c'); ell(x - 5, y - 5, 5, 3, 'rgba(255,255,255,.7)'); }); }
  }
  for (const p of sim.team) if (p.fly) { const f = sim.foes.find(q => q.id === p.target), k = p.fly < .42 ? p.fly / .42 : 1 - (p.fly - .64) / .31; if (f) { p.tx = px(f.x) - 70; p.ty = py(f.row) - 26; } const e = Math.max(0, Math.min(1, k)), q = e * e * (3 - 2 * e), hx = px(p.col + .5), hy = py(p.row); sprite('fairy', teamFrame(p), hx + ((p.tx ?? hx) - hx) * q, hy + ((p.ty ?? hy) - hy) * q, SIZE.fairy * Z, { lift: 24 + Math.sin(q * Math.PI) * 50 }); if (Math.random() < .5) bits.push({ kind: 'spark', x: hx + ((p.tx ?? hx) - hx) * q, y: hy + ((p.ty ?? hy) - hy) * q - 80, vx: R(-40, 40), vy: R(20, 80), r: R(3, 7), c: pick(['#ffd84d', '#ffb3de', '#fff']), age: 0, life: .6, floor: 9999, rot: 0, vr: 5 }); }
  for (const g of gulps) if (g.kind) { const p = sim.team.filter(p => p.kind === 'slurp' && p.row === g.row).sort((a, b) => b.col - a.col)[0], k = Math.min(1, g.age / .35), x1 = p ? px(p.col + .85) : px(g.x), k2 = g.kind === 'chain' ? 'germ' : g.kind; sprite(k2, 5, px(g.x) + (x1 - px(g.x)) * k, py(g.row) - 60 * Z * k, FSIZE[g.kind] * Z * (1 - k * .85), { rot: k * 5, shadow: 0 }); }
  if (isNight()) drawNight(t);
  if (glove) { const k = glove.age / 1.5, x = -120 + k * (W + 240), y = Y0 + glove.row * CH - 110 + Math.sin(glove.age * 22) * 16; prop(4, x, y, 520, .12); for (let i = 0; i < 2; i++) bits.push({ kind: 'spark', x: x + R(-20, 40), y: Y0 + glove.row * CH + R(20, 100), vx: R(-60, 60), vy: R(-60, 20), r: R(4, 10), c: pick(['#fff', '#bfeeff', '#ffef9a']), age: 0, life: .8, floor: 9999, rot: 0, vr: 4 }); }
  for (const b of bits) drawBit(b);
  for (const d of sim.drops) { const k = Math.min(1, d.age * 1.5), y = Y0 + d.y * CH; ctx.globalAlpha = d.age > 9 && Math.sin(d.age * 16) > .2 ? .35 : 1; const gy = d.from === 'sky' ? y - (1 - k) * (y - PY - 60) : y - Math.sin(k * Math.PI) * 60 - (1 - k) * 30; const g = ctx.createRadialGradient(px(d.x), gy, 5, px(d.x), gy, 48); g.addColorStop(0, d.lemon ? 'rgba(255,245,120,.9)' : 'rgba(255,255,255,.85)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(px(d.x) - 48, gy - 48, 96, 96); prop(d.lemon ? 1 : 0, px(d.x), gy + Math.sin(t * 4 + d.id) * 3, d.lemon ? 96 : 82, Math.sin(t * 2 + d.id) * .12); if (d.lemon) text('+100', px(d.x), gy + 42, 24, '#ffef5a'); ctx.globalAlpha = 1; }
  for (const b of bubbles) { const f = sim.foes.find(k => k.id === b.id), p = !f && sim.team.find(k => k.id === b.id); if (!f && !p) continue; text('', 0, 0, 24); const w = ctx.measureText(b.text).width + 32, X = f ? px(f.x) : px(p.col + .5), Y = f ? py(f.row) - (f.kind === 'jaw' ? 265 * CH / 122 : (f.rider ? 215 : 150) * Z) : py(p.row) - 165 * Z, x = Math.max(PX + SL + w / 2 + 12, Math.min(W - SR - w / 2 - 12, X)), y = Math.max(PY + 118, Y); at(x, y, Math.min(1, b.age * 8), () => { shape('#fff', () => ctx.roundRect(-w / 2, -20, w, 40, 17)); shape('#fff', () => { ctx.moveTo(-9, 17); ctx.lineTo(0, 34); ctx.lineTo(9, 17); }); text(b.text, 0, 1, 24, INK, 'center', 0); }); }
  if (flash < .15 && !calm) { ctx.fillStyle = `rgba(255,245,215,${.6 - flash * 4})`; ctx.fillRect(0, 0, W, H); } ctx.restore(); drawBar();
  for (const w of words) { const s = Math.min(1, w.age * 9) * (1 + Math.max(0, .25 - w.age) * 1.4), q = w.fly ? Math.min(1, w.age * 1.8) ** 2 : 0; ctx.globalAlpha = Math.min(1, (1.2 - w.age) * 3); ctx.save(); ctx.translate(w.x + (barX() + 62 - w.x) * q, w.y + (PY + 50 - w.y) * q - (w.fly ? 0 : w.age * 34)); ctx.rotate(w.tilt); ctx.scale(s, s); text(w.text, 0, 0, w.size, w.color); ctx.restore(); ctx.globalAlpha = 1; }
  if (banner) { const a = banner.age, s = a < .25 ? a * 4.4 : a > 2 ? Math.max(0, 1 - (a - 2) * 4) : 1 + (banner.hot ? Math.sin(a * 14) * .03 : 0); if (s > 0) at(W / 2 + 30, PY + PH / 2, s, () => { ctx.rotate(-.03); text(banner.text, 0, 0, banner.size, banner.hot ? '#ffe45c' : '#fff'); }); }
  if (held && !cell() && mouse.x > 0) icon(held, mouse.x, mouse.y + 30, 110); drawHint();
}
// Night: everything is black except where somebody is looking. Every friend wears a small headlight.
const HEAD = { molar: [10, 112], gland: [4, 118], shield: [6, 122], ray: [8, 132], squirt: [2, 106], gum: [6, 96], fairy: [4, 132], mirror: [4, 132], pick: [2, 92], slurp: [14, 128] };
function drawNight(t) {
  const w = 320, h = Math.max(100, Math.round(320 * H / W)), q = w / W; if (dark.width !== w || dark.height !== h) { dark.width = w; dark.height = h; } const g = dark.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(14,4,30,.955)'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'destination-out'; g.scale(q, q);
  const glow = (x, y, r, a, ry = r) => { g.save(); g.translate(x, y); g.scale(1, ry / r); const c = g.createRadialGradient(0, 0, r * .15, 0, 0, r); c.addColorStop(0, `rgba(0,0,0,${a})`); c.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = c; g.fillRect(-r, -r, r * 2, r * 2); g.restore(); };
  g.fillStyle = 'rgba(0,0,0,1)'; g.fillRect(0, 0, W, PY + 92); glow(PX + SL + 60, PY + PH / 2, 170, .75, PH * .7);
  for (const p of sim.team) { if (p.fly) continue; const [hx, hy] = HEAD[p.kind], x = px(p.col + .5) + hx * Z, y = py(p.row) - hy * Z, mid = py(p.row) - 50 * Z, far = (p.kind === 'mirror' ? 4.5 : 2.5) * CW, wob = Math.sin(t * 2 + p.id) * 5; glow(px(p.col + .5), mid, CW * .72, .95, CH * .85);
    if (p.ice > 0 || p.stun > 0) continue; const c = g.createLinearGradient(x, 0, x + far, 0); c.addColorStop(0, 'rgba(0,0,0,.95)'); c.addColorStop(.65, 'rgba(0,0,0,.8)'); c.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = c; g.beginPath(); g.moveTo(x, mid - CH * .42); g.lineTo(x + far, mid - CH * .62 + wob); g.lineTo(x + far, mid + CH * .56 + wob); g.lineTo(x, mid + CH * .42); g.closePath(); g.fill(); }
  for (const x of sim.shots) glow(px(x.x), py(x.row) - 54 * Z, 70 * Math.max(.7, Z), .7); for (const x of sim.goo) glow(px(x.x), py(x.row) - 52 * Z, 60 * Math.max(.7, Z), .6); for (const f of sim.foes) { if (f.burn > 0) glow(px(f.x), py(f.row) - 50 * Z, 90 * Z, .5); if (f.rush > 0) glow(px(f.x), py(f.row) - 50 * Z, 130 * Z, .8); }
  for (const b of beams) if (b.kind === 'uv') { const a = Math.max(0, 1 - b.age / .38); g.fillStyle = `rgba(0,0,0,${a * .9})`; g.fillRect(px(b.col + .5), py(b.row) - CH * .95, W, CH); } for (const p of sim.team) if (p.fly) glow(p.tx ?? px(p.col + .5), (p.ty ?? py(p.row)) - 60 * Z, 170, .9);
  for (const d of sim.drops) glow(px(d.x), Y0 + d.y * CH, 60, .5); if (glove) glow(-120 + glove.age / 1.5 * (W + 240), Y0 + (glove.row + .5) * CH, 330, 1); if (flash < 1) { g.fillStyle = `rgba(0,0,0,${1 - flash})`; g.fillRect(0, 0, W, H); }
  ctx.save(); ctx.imageSmoothingEnabled = true; ctx.drawImage(dark, 0, 0, W, H); ctx.restore();
  for (const p of sim.team) if (!p.fly && HEAD[p.kind]) { const [hx, hy] = HEAD[p.kind], x = px(p.col + .5) + hx * Z, y = py(p.row) - hy * Z - (p.kind === 'fairy' && !p.brk ? 16 : 0), on = !(p.ice > 0 || p.stun > 0); zoom(x, y, Z, () => { shape(null, () => { ctx.moveTo(x - 26, y + 5); ctx.quadraticCurveTo(x - 6, y - 3, x + 16, y + 4); }, 7, '#3a2a5c'); if (on) ell(x + 8, y, 22, 19, 'rgba(255,245,190,.45)'); ell(x + 8, y, 10, 10, on ? '#fffbe0' : '#777', 4, INK); }); }
  for (const f of sim.foes) { const k = (t * .33 + f.id * .377) % 1; if (k > .09 || f.nap > 0) continue; ctx.globalAlpha = Math.sin(k / .09 * Math.PI) * .9; const x = px(f.x), y = py(f.row) - (f.kind === 'jaw' ? 60 : 78 * Z); for (const d of [-9, 9]) ell(x + d * Z, y, 5 * Math.max(.7, Z), 6 * Math.max(.7, Z), '#d8ff6a'); ctx.globalAlpha = 1; }
}
function drawTeam(p, t) {
  if (p.fly) return; const grow = Math.min(1, p.age * 5), sl = Math.min(1, p.slide / .3), x = px(p.from + (p.col - p.from) * sl + .5) + (p.bitten < .15 ? Math.sin(t * 45) * 3 : 0), y = py(p.row), s = grow < 1 ? .6 + .4 * grow + Math.sin(grow * Math.PI) * .25 : 1, o = { lift: p.kind === 'fairy' && !p.brk ? 16 + Math.sin(t * 4) * 6 : sl < 1 ? Math.sin(sl * Math.PI) * 40 : 0 };
  if (p.shine > 0) zoom(x, y, Z, () => { const g = ctx.createRadialGradient(x, y - 55, 15, x, y - 55, 82); g.addColorStop(0, 'rgba(255,255,255,.75)'); g.addColorStop(1, 'rgba(160,230,255,0)'); ctx.fillStyle = g; ctx.fillRect(x - 82, y - 137, 164, 164); });
  sprite(p.kind, teamFrame(p), x, y, SIZE[p.kind] * Z * s, o);
  zoom(x, y, Z, () => {
  if (p.kind === 'shield' && p.hp > p.maxHp * .66) { const k = (t * .35 + p.id * .3) % 1; if (k < .3) { const q = k / .3; ctx.save(); ctx.translate(x - 30 + q * 62, y - 100 + q * 50); ctx.rotate(t * 3); ctx.globalAlpha = Math.sin(q * Math.PI); shape('#fff', () => { for (let i = 0; i < 8; i++) { const r = i % 2 ? 4 : 19; ctx.lineTo(Math.cos(i * Math.PI / 4) * r, Math.sin(i * Math.PI / 4) * r); } ctx.closePath(); }, 0); ctx.restore(); } }
  if (p.stun > 0) stars(x, y - 125); if (p.kind === 'fairy' && !p.brk) for (let i = 0; i < 3; i++) ell(x - 18 + i * 18, y + 8, 6, 6, i < 3 - p.bonks ? '#ffd84d' : '#7a2f56', 3, INK);
  if (p.ice > 0) { const q = Math.min(1, p.ice * 3); ctx.globalAlpha = q; box(x - 52, y - 122, 104, 126, 20, 'rgba(170,225,255,.55)', 0); shape(null, () => ctx.roundRect(x - 52, y - 122, 104, 126, 20), 5, '#e8f9ff'); shape(null, () => { ctx.moveTo(x - 34, y - 96); ctx.lineTo(x - 14, y - 112); ctx.moveTo(x - 36, y - 74); ctx.lineTo(x - 2, y - 104); }, 6, 'rgba(255,255,255,.9)'); ctx.globalAlpha = 1; }
  else if (p.cold) for (let i = 0; i < 3; i++) { const q = (t * .5 + i / 3) % 1; ctx.globalAlpha = 1 - q; flake(x - 30 + i * 30 + Math.sin(t * 2 + i) * 6, y - 130 + q * 60, 9); ctx.globalAlpha = 1; }
  });
}
function drawBeam(b, t) {
  const y = py(b.row) - (b.kind === 'uv' ? 78 : 42) * Z, x = px(b.col + .5) + (b.kind === 'uv' ? 26 : 62) * Z; ctx.save();
  if (b.kind === 'uv') { const k = 1 - b.age / .38, h = (26 * k + 4) * Math.max(.6, Z); const g = ctx.createLinearGradient(0, y - h * 1.6, 0, y + h * 1.6); g.addColorStop(0, 'rgba(150,60,255,0)'); g.addColorStop(.5, 'rgba(190,110,255,.95)'); g.addColorStop(1, 'rgba(150,60,255,0)'); ctx.fillStyle = g; ctx.fillRect(x, y - h * 1.6, W - x, h * 3.2); ctx.fillStyle = `rgba(255,240,255,${k})`; ctx.fillRect(x, y - h * .28, W - x, h * .56); }
  else { const k = Math.min(1, b.age * 6), end = Math.min(W, x + 4.1 * CW * k), a = 1 - Math.max(0, (b.age - .3) / .2); ctx.globalAlpha = a; for (const [w, c] of [[25, '#2f8fd8'], [18, '#5cc8ff'], [7, '#e6f9ff']].map(([w, c]) => [w * Math.max(.6, Z), c])) shape(null, () => { ctx.moveTo(x, y); for (let q = x; q <= end; q += 24) ctx.lineTo(q, y + Math.sin(q * .03 - t * 30) * 5 * (q - x) / 300); }, w, c); if (Math.random() < .8) burst(end - 10, y, 3, WATER, { v: 200, r: 7, life: .5 }); } ctx.restore();
}
function drawBit(b) {
  ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, (b.life - b.age) * 4)); ctx.translate(b.x, b.y); ctx.rotate(b.rot);
  if (b.kind === 'eyeball') { ell(0, 0, b.r, b.r, '#fff', 3, INK); ell(b.r * .35, 0, b.r * .42, b.r * .42, INK); } else if (b.kind === 'lump') { ctx.restore(); prop(2, b.x, b.y, 60, b.rot); return; } else if (b.kind === 'coin') { ctx.restore(); prop(3, b.x, b.y, 64); return; } else if (b.kind === 'spark') shape(b.c, () => { for (let i = 0; i < 8; i++) { const r = i % 2 ? b.r * .35 : b.r * 1.4; ctx.lineTo(Math.cos(i * Math.PI / 4) * r, Math.sin(i * Math.PI / 4) * r); } ctx.closePath(); }, 0);
  else { ctx.fillStyle = b.c; ctx.beginPath(); ctx.roundRect(-b.r, -b.r * .8, b.r * 2, b.r * 1.6, b.r * .6); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.arc(-b.r * .3, -b.r * .3, b.r * .3, 0, 7); ctx.fill(); } ctx.restore();
}
function drawHint() {
  if (sim.status !== 'play' || paused) return; let tip = '', a = null; const n = k => sim.team.some(p => p.kind === k), st = isFree() ? -1 : stageNo, first = !save.stars[stageNo], item = (k, row, col) => { a = held === k ? [px(col + .5), Y0 + row * CH + 20] : [barX() + cardX(cards().indexOf(k)) + cardW() / 2 - 3, PY + 100, true]; };
  if (st === 0 && first) {
    if (!n('gland') && !sim.stats.placed) { tip = held === 'gland' ? 'Now tap a tile near the good teeth!' : 'Tap the Drool Gland. More drool, more friends!'; item('gland', 2, 0); }
    else if (!sim.stats.collected && sim.drops[0] && sim.drops[0].age > .6) { tip = 'Tap the drool! (Yes, really.)'; const d = sim.drops[0]; a = [px(d.x), Y0 + d.y * CH - 30]; }
    else if (!n('molar') && sim.drool >= 100) { tip = held === 'molar' ? 'Drop him in a lane!' : 'Now Captain Molar. He spits.'; item('molar', 2, 2); }
  }
  if (!tip && st === 1 && first && sim.t < 90) { if (!n('ray') && sim.foes.some(f => f.type === 'germ') && sim.drool >= 150) { tip = 'GERMS! Quick, get Ray!'; item('ray', sim.foes.find(f => f.type === 'germ').row, 2); } else if (!n('squirt') && sim.foes.some(f => f.type === 'candy') && sim.drool >= 150) { tip = 'CANDY! Squirt can melt it!'; item('squirt', sim.foes.find(f => f.type === 'candy').row, 3); } }
  if (!tip && !seenLemon) { const d = sim.drops.find(d => d.lemon); if (d) { tip = 'A sour lemon! Tap it and your whole mouth waters.'; a = [px(d.x), Y0 + d.y * CH - 48]; } }
  if (!tip && !seenLump && sim.lumps.length) { const l = sim.lumps[0]; tip = 'Flick that sugar away before a germ eats it!'; a = [px(l.x), py(l.row) - 60]; if (l.age > 6) seenLump = true; }
  if (!tip && st === 3 && first && n('fairy') && sim.foes.length && sim.t < 120 && !sim.team.some(p => p.bonks || p.brk || p.fly)) { tip = 'Tap an enemy. The Tooth Fairy will do the rest.'; const f = sim.foes[0]; a = [px(f.x), py(f.row) - 120]; }
  if (!tip && st === 4 && first && sim.dentistLeft && sim.foes.some(f => f.x < 3.4)) { tip = held === 'dentist' ? 'Pick a lane!' : 'In trouble? Call the Dentist. You only get one!'; if (held !== 'dentist') a = [barX() + cardX(cards().indexOf('dentist')) + cardW() / 2 - 3, PY + 100, true]; }
  if (!tip && isNight() && sim.t < 14 && !sim.team.length) tip = 'Who turned off the lights? Every friend you place has a headlight.';
  if (!tip && held) { const q = TEAM_PAGES.find(q => q[0] === held); tip = held === 'scoop' ? 'Scoop: takes a friend off the board. No drool back!' : q[1] + ': ' + q[2]; }
  if (!tip) return; text('', 0, 0, 27); const w = ctx.measureText(tip).width + 54; box(W / 2 + 40 - w / 2, PY + PH - 60, w, 50, 22, '#fff'); text(tip, W / 2 + 40, PY + PH - 34, 27, INK, 'center', 0);
  if (a) at(a[0], a[1], 1, () => { if (a[2]) ctx.scale(1, -1); ctx.translate(0, Math.sin(clock * 7) * 9 - 12); shape('#ffe45c', () => { ctx.moveTo(0, 0); ctx.lineTo(-26, -28); ctx.lineTo(-11, -28); ctx.lineTo(-11, -62); ctx.lineTo(11, -62); ctx.lineTo(11, -28); ctx.lineTo(26, -28); ctx.closePath(); }, 5); });
}

// ------------------------------------------------------------ other screens
function scene(dim = .25) { ctx.save(); ctx.setTransform(K, 0, 0, K, 0, 0); drawBoard(ctx); ctx.restore(); veil(`rgba(74,15,46,${dim})`); }
const cornerMute = () => shift(OX - PX - SR, OY - PY, muteButtons), back = fn => shift(PX - OX + SL, OY - PY, () => button('Back', 24, 640, 140, 60, fn, '#a04a7c', 28));
const muteButtons = () => { const o = tap(1204, 640, 62, 62, () => { toggleMute(); audio.play('click'); }); box(1206, 642, 58, 58, 15, o ? '#a04a7c' : '#7a2f56'); speaker(1235, 671);
  if (!document.fullscreenEnabled) return; const f = tap(1136, 640, 62, 62, () => { audio.play('click'); document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen({ navigationUI: 'hide' }).then(() => screen_lock()).catch(() => {}); }); box(1138, 642, 58, 58, 15, f ? '#a04a7c' : '#7a2f56');
  const d = document.fullscreenElement ? -1 : 1; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) shape(null, () => { const x = 1167 + a * (d > 0 ? 14 : 6), y = 671 + b * (d > 0 ? 14 : 6); ctx.moveTo(x - a * 9 * d, y); ctx.lineTo(x, y); ctx.lineTo(x, y - b * 9 * d); }, 4.5, '#fff'); };
const screen_lock = () => window.screen.orientation?.lock?.('landscape').catch(() => {}); // turns the game sideways on phones that allow it
function drawTitle() {
  scene(.08); const t = clock, s = t % 1.9; at(640, 140 + Math.sin(t * 2) * 5, 1, () => { ctx.rotate(-.03); text('DROOL', 0, -46, 128, '#7fdcff', 'center', 22); text('DEFENDERS', 0, 70, 118, '#fff', 'center', 20); });
  const far = Math.max(0, OX - 40), L = -far + SL, E = far - SR;
  sprite('gland', t % 5 < .3 ? 6 : loop(4, 4), 130 + L, 520, 270); sprite('shield', loop(2, 1), 440 + L, 640, 260); sprite('molar', s < .2 ? 6 : loop(4, 5), 285 + L, 640, 290); sprite('ray', t % 3 < .3 ? 6 : loop(4, 4, 1), 60 + L, 690, 250); sprite('fairy', loop(4, 12), 640 + L * .4, 700, 200, { lift: 16 + Math.sin(t * 3) * 10 });
  sprite('gumball', loop(6, 8), 1085 + E, 470, 220); sprite('cane', loop(6, 8, 2), 1210 + E, 560, 290); sprite('bear', s > .5 && s < .65 ? 8 : loop(6, 8), 850 + E * .5 + Math.sin(t) * 10, 640, 290); for (const i of [2, 1]) sprite('germb', loop(4, 8, i), 1010 + E + i * 62, 670, 190); sprite('germ', loop(6, 9), 1010 + E, 670, 220);
  if (s < .5) ell(360 + L + s * (900 + (E - L)), 560, 22, 22, 'rgba(190,240,255,.7)', 4, '#fff'); button('PLAY', 640 - 130, 296, 260, 92, () => go('map'), '#ff5c8a', 58); button('Freestyle', 640 - 246, 406, 240, 58, openFree, '#19b5c4', 30); button('Flossing University', 640 + 6, 406, 240, 58, () => go('uni'), '#ffb03a', 24); button('Who\'s who?', 640 - 100, 480, 200, 50, () => openBook('title'), '#8a4fd0', 27); cornerMute(); shift(PX - OX + SL, OY - PY, () => text('v' + VERSION, 16, 704, 16, '#ffd7e2', 'left', 3));
}
const open = i => i === 0 || save.stars[i - 1] > 0, FACE = ['bear', 'gumball', 'toffee', 'rred', 'jaw0'], MAPC = ['#ff9db4', '#8fd0ff', '#ffc76a', '#c9a0ff', '#ff6f7f'];
function drawMap() {
  scene(.45); text('WHERE ARE THEY NOW?', 640, 78, 58, '#fff');
  STAGES.forEach((s, i) => { const x = 34 + i * 246, ok = open(i), o = tap(x, 150, 228, 400, () => { if (ok) { audio.play('click'); choose(i); } else audio.play('nope'); }) && ok ? -6 : 0, y = 150 + o; box(x, y + 8, 228, 400, 28, INK); box(x, y, 228, 400, 28, ok ? MAPC[i] : '#6b2b4d', 6); text(String(i + 1), x + 34, y + 38, 44, '#fff');
    if (ok) { const k = FACE[i]; sprite(k, k[0] === 'r' ? loop(4, 8, i) : k === 'jaw0' ? loop(4, 5) : loop(6, 8, i), x + 114, y + 248, k === 'jaw0' ? 250 : k === 'rred' ? 200 : 235); for (let q = 0; q < 3; q++) star(x + 56 + q * 58, y + 360, 25, save.stars[i] > q); } else { box(x + 72, y + 160, 84, 70, 13, '#ffd84d', 5); shape(null, () => ctx.arc(x + 114, y + 158, 26, Math.PI, 0), 12); text('Not yet!', x + 114, y + 360, 26, '#ffd7e2'); } wrap(s.name, x + 114, y + (s.name.length > 13 ? 283 : 296), 27, 205, ok ? INK : '#ffd7e2'); });
  if (save.stars.every(s => s === 3)) text('EVERY STAR! Go show somebody. Anybody.', 640, 602, 32, '#ffe45c'); button('Freestyle', 262, 642, 240, 58, openFree, '#19b5c4', 30); button('Flossing University', 514, 642, 260, 58, () => go('uni'), '#ffb03a', 25); button('Who\'s who?', 786, 642, 220, 58, () => openBook('map'), '#8a4fd0', 29); back(() => go('title')); cornerMute();
}
const openFree = () => { mode = 'free'; go('free'); };
function stepper(x, y, n, lo, hi, set) { // - 5 lanes +
  const side = (l, dx, ok, v) => button(l, x + dx, y, 58, 58, () => { if (ok) { set(v); store(); } }, ok ? '#19b5c4' : '#7a4a68', 40); side('-', 0, n > lo, n - 1); side('+', 212, n < hi, n + 1); box(x + 66, y, 138, 58, 16, '#fff', 4); text(n + ' lanes', x + 135, y + 31, 28, INK, 'center', 0);
}
function lights(x, y, w, on, set) { const o = tap(x, y, w, 58, () => { audio.play('click'); set(!on); store(); }) ? 2 : 0; box(x, y + 6, w, 58, 20, INK); box(x, y + o, w, 58, 20, on ? '#241a4f' : '#ffd84d', 5); if (on) { ell(x + 36, y + 30 + o, 15, 15, '#fff6c9'); ell(x + 43, y + 25 + o, 13, 13, '#241a4f'); } else { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + clock * .4; shape(null, () => { ctx.moveTo(x + 36 + Math.cos(a) * 15, y + 30 + o + Math.sin(a) * 15); ctx.lineTo(x + 36 + Math.cos(a) * 21, y + 30 + o + Math.sin(a) * 21); }, 4, '#fff'); } ell(x + 36, y + 30 + o, 11, 11, '#fff'); } text(on ? 'Night mode' : 'Lights on', x + w / 2 + 20, y + 31 + o, 27); }
function drawFree() {
  scene(.45); const f = save.free, best = save.best[bestKey()] || 0, crew = Object.keys(TEAM); text('FREESTYLE', 640, 74, 76, '#7fdcff', 'center', 14); text('Everybody is here. The Sugar Gang never stops. Good luck!', 640, 134, 27, '#fff');
  crew.forEach((k, i) => face(k, 640 + (i - (crew.length - 1) / 2) * 108, 268 + (i % 2) * 12, 150));
  const row = (label, y) => { box(230, y, 820, 82, 24, '#8a2f6b', 5); text(label, 262, y + 42, 31, '#ffd7e2', 'left'); }; row('How many lanes?', 300); stepper(740, 311, f.rows, MIN_ROWS, MAX_ROWS, n => { f.rows = n; });
  row('How sugary?', 394); MOODS.forEach((m, i) => button(m.name, 566 + i * 154, 405, 146, 58, () => { f.mood = i; store(); }, f.mood === i ? ['#35b86a', '#ff9d2e', '#ff3f5e'][i] : '#6b2350', 26)); row('Lights?', 488); lights(790, 499, 230, f.night, v => { f.night = v; });
  button('BRING IT ON!', 640 - 190, 604, 380, 88, begin, '#ff5c8a', 46); text(best ? 'Your record' : 'No record yet.', 930, 626, 24, '#ffd7e2'); text(best ? 'Wave ' + best : 'Go get one!', 930, 662, best ? 40 : 28, '#ffe45c'); back(() => go('map')); cornerMute();
}
function drawNews() {
  scene(.45); const s = STAGES[stageNo], n = s.fresh.length, cw = n > 4 ? 240 : n > 3 ? 280 : 320; text(s.name, 640, 84, 62, '#fff');
  s.fresh.forEach((k, i) => { const bad = k in GANG, d = TEAM[k] || GANG[k], x = 640 + (i - (n - 1) / 2) * (cw + 8), pop = Math.min(1, Math.max(0, since * 5 - i * .8)); if (pop) at(x, 340, pop, () => { box(-cw / 2, -190, cw - 6, 385, 28, bad ? '#8a2f6b' : '#d9f6ff', 6); text(bad ? 'SUGAR GANG' : 'YOUR TEAM', -3, -160, 26, bad ? '#ff9ee0' : '#fff'); if (k === 'dentist') prop(4, 0, -40, 230); else if (k === 'chain') { for (const j of [2, 1]) sprite('germb', loop(4, 8, j), -30 + j * 42, 52, 140); sprite('germ', loop(6, 8), -30, 52, 165); } else if (k === 'rred') ['rred', 'rgreen', 'ryellow'].forEach((q, j) => sprite(q, loop(4, 8, j), -72 + j * 70, 52 - (j % 2) * 26, 135)); else sprite(k === 'jaw' ? 'jaw0' : k, k === 'shield' || k === 'jaw' ? loop(2, 1) : loop(4, 5), 0, 52, k === 'jaw' ? 260 : 220); text(d.name, -3, 88, cw < 260 ? 27 : 31); wrap(d.blurb, -3, 120, cw < 260 ? 20 : 22, cw - 34, bad ? '#fff' : INK); }); });
  if (losses[stageNo]) text('Extra drool this time. And the Sugar Gang looks a bit soft.', 640, 578, 28, '#ffe45c'); button('OPEN WIDE!', 640 - 150, 612, 300, 84, begin, '#ff5c8a', 42); stepper(200, 626, save.lanes, ROWS, MAX_ROWS, n => { save.lanes = n; }); lights(810, 626, 230, save.night, v => { save.night = v; }); back(() => go('map'));
}
// The Who's Who book: tap a face, read all about them
const PAGES = [...TEAM_PAGES, ...GANG_PAGES]; let page = 0, bookFrom = 'title', turned = 9;
const openBook = from => { bookFrom = from; page = 0; go('who'); };
function face(k, x, y, z, live = true) { // x, y: feet
  const l = (n, sp) => live ? loop(n, sp) : 0; if (k === 'dentist') prop(4, x, y - z * .32, z * .95); else if (k === 'lemon') prop(1, x, y - z * .3, z * .8); else if (k === 'jaw') sprite('jaw0', l(4, 5), x, y, z * 1.12);
  else if (k === 'chain') { for (const j of [2, 1]) sprite('germb', l(4, 8), x - z * .16 + j * z * .2, y, z * .66); sprite('germ', l(6, 9), x - z * .16, y, z * .78); } else if (k === 'rider') { sprite('bear', l(6, 8), x, y, z * .86); sprite('germ', live ? 6 + loop(2, 3) : 6, x + z * .02, y - z * .43, z * .4, { shadow: 0 }); }
  else sprite(k, k === 'shield' || k === 'buddy' ? l(2, 1) : k[0] === 'r' && k !== 'ray' ? l(4, 8) : ['bear', 'gumball', 'slime', 'toffee', 'cane', 'pop', 'cone'].includes(k) ? l(6, 8) : l(4, 5), x, y, z);
}
function drawWho() {
  scene(.45); text('WHO\'S WHO?', 640, 50, 54, '#fff'); turned = Math.min(9, turned + .06);
  for (const [list, y0, label, color, from] of [[TEAM_PAGES, 98, 'YOUR SIDE', '#d9f6ff', 0], [GANG_PAGES, 366, 'THE SUGAR GANG', '#e7a3d6', TEAM_PAGES.length]]) {
    text(label, 36, y0 + 12, 25, '#fff', 'left'); list.forEach(([k], i) => { const n = from + i, x = 34 + i % 7 * 87, y = y0 + 32 + Math.floor(i / 7) * 106, on = n === page, o = tap(x - 2, y - 2, 85, 102, () => { if (page !== n) { page = n; turned = 0; } audio.play('click'); }); box(x, y + 4, 81, 96, 17, INK); box(x, y + (on ? 3 : o ? -2 : 0), 81, 96, 17, on ? '#ffe45c' : color, on ? 6 : 4); ctx.save(); ctx.beginPath(); ctx.roundRect(x + 3, y + 3, 75, 91, 14); ctx.clip(); face(k, x + 40.5, y + 80, 98, on); ctx.restore(); });
  }
  const [k, name, does, story, tip] = PAGES[page], bad = page >= TEAM_PAGES.length, cost = TEAM[k]?.cost, x = 660, w = 586, cx = x + w / 2; box(x, 106, w, 520, 32, INK); box(x, 98, w, 520, 32, bad ? '#8a2f6b' : '#d9f6ff', 6);
  const pop = turned < 1 ? 1 + Math.sin(turned * Math.PI) * .09 : 1; at(cx, 300, pop, () => face(k, 0, 0, 255)); const ink = bad ? '#fff' : INK; text(name, cx, 344, 46, bad ? '#ff9ee0' : '#fff'); if (cost) { prop(0, x + 48, 144, 56); text(String(cost), x + 74, 146, 32, '#fff', 'left'); }
  const uni = Object.keys(CLASSES).find(q => CLASSES[q].friend === k); if (uni) { text(save.school[uni] ? 'Graduated!' : 'Freestyle only, until you pass', x + w - 24, 128, 19, save.school[uni] ? '#8a4fd0' : INK, 'right', 0); if (!save.school[uni]) text(LESSONS[uni].name, x + w - 24, 152, 19, INK, 'right', 0); }
  let y = wrap(does, cx, 388, 26, w - 60, ink) + 12; wrap(story, cx, y, 22, w - 80, bad ? '#f3bfe2' : '#8a2f6b'); box(x + 22, 534, w - 44, 70, 18, bad ? '#6b2350' : '#fff', 3); text('', 0, 0, 21); const long = ctx.measureText('Trick: ' + tip).width > w - 70; wrap('Trick: ' + tip, cx, long ? 557 : 570, 21, w - 70, bad ? '#ffe45c' : INK);
  back(() => go(bookFrom)); cornerMute();
}
function panel(title, color) { veil(`rgba(58,13,42,${Math.min(.7, since * 3)})`); box(290, 124, 700, 480, 36, '#8a2f6b', 7); text(title, 640, 188, 66, color); }
function drawWin() {
  hits = []; const last = stageNo === STAGES.length - 1; panel(last ? 'MOUTH SAVED!' : 'SPOTLESS!', '#ffe45c'); const s = sim.stats, ok = [true, s.apples === 0, s.lost <= 3], why = ['Save the teeth', 'No apples bowled', 'Lose 3 friends or fewer'];
  for (let i = 0; i < 3; i++) { const k = Math.min(1, Math.max(0, since * 3 - i * .8)); at(490 + i * 150, 284, ok[i] ? k * (1 + Math.max(0, .3 - Math.abs(k - .8))) : 1, () => star(0, 0, 50, ok[i] && k > 0)); wrap(why[i], 490 + i * 150, 352, 20, 136, ok[i] ? '#ffef9a' : '#d79aba'); }
  wrap(last ? 'The Jawbreaker is gone. The Tooth Fairy has gone home. It smells of mint in here.' : joke, 640, 428, 27, 620, '#fff'); if (sim.stars() < 3) text('Can you get all three stars?', 640, 490, 22, '#ffd7e2'); button('Again', 330, 516, 180, 66, begin, '#a04a7c', 30); button(last ? 'The end! (Map)' : 'Next stage', 540, 516, 410, 66, () => last ? go('map') : choose(stageNo + 1), '#ff5c8a', 34);
}
function drawLose() { hits = []; if (isFree()) return drawOver(); panel('BLEURGH!', '#ff9ab0'); const k = lostTo === 'jaw' ? 'jaw0' : lostTo === 'chain' ? 'germ' : lostTo, sm = lostTo[0] === 'r'; sprite(k, k === 'jaw0' ? 5 : sm ? 4 : 6 + loop(2, 5), 640, 395, 240); wrap(joke, 640, 432, 28, 620, '#fff'); text('Next try: more drool, softer candy!', 640, 488, 24, '#ffef9a'); button('Stages', 330, 516, 180, 66, () => go('map'), '#a04a7c', 30); button('TRY AGAIN!', 540, 516, 410, 66, begin, '#ff5c8a', 36); }
function drawOver() { // the end of a Freestyle game
  panel(newBest ? 'NEW RECORD!' : 'BLEURGH!', newBest ? '#ffe45c' : '#ff9ab0'); const k = lostTo === 'jaw' ? 'jaw0' : lostTo === 'chain' ? 'germ' : lostTo; sprite(k, k === 'jaw0' ? 5 : lostTo[0] === 'r' ? 4 : 6 + loop(2, 5), 430, 400, 220);
  text('You made it to', 720, 262, 28, '#ffd7e2'); text('WAVE ' + sim.nextWave, 720, 324, 76, '#fff'); text(newBest ? 'Tell everyone. Loudly.' : 'Record: wave ' + (save.best[bestKey2()] || 0), 720, 386, 26, '#ffe45c'); wrap(`${sim.stats.beaten} sugary things squashed. ${joke}`, 640, 432, 25, 620, '#fff'); button('Change it', 330, 516, 200, 66, openFree, '#a04a7c', 30); button('AGAIN!', 560, 516, 390, 66, begin, '#ff5c8a', 38);
}
function drawPause() {
  hits = []; veil('rgba(58,13,42,.72)'); text('SWALLOW BREAK', 640, 130, 88, '#fff'); const list = [['Keep playing', () => { paused = false; }, '#ff5c8a']]; if (isFree() && sim.rows < MAX_ROWS) list.push([`Add a lane (${sim.rows + 1})`, () => { sim.addLane(); paused = false; }, '#19b5c4']);
  list.push([isNight() ? 'Lights on' : 'Night mode', () => { if (isFree()) save.free.night = !save.free.night; else save.night = !save.night; store(); }, '#4a3a8a'], [save.muted ? 'Sound: off' : 'Sound: on', toggleMute, '#a04a7c'], ['Start again', begin, '#a04a7c'], [isFree() ? 'Give up' : 'Stages', () => { paused = false; isFree() ? openFree() : go('map'); }, '#a04a7c']); list.forEach(([l, fn, c], i) => button(l, 640 - 180, 206 + i * 78, 360, 64, fn, c, 32));
}
// ------------------------------------------------------------ the Flossing University
const LABS = Object.keys(LESSONS), TOOL = { brush: 0, rinse: 1, floss: 2 };
const tool = (f, x, y, size, rot = 0) => { const i = img.tools; if (!i) return; const n = i.height; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.drawImage(i, f * n, 0, n, n, -size / 2, -size / 2, size, size); ctx.restore(); };
function professor(x, y, z, f) { const t = z / 180; sprite('molar', f ?? (blink(1) ? 4 : loop(4, 5)), x, y, z); at(x + 2 * t, y - 118 * t, t, () => { ctx.rotate(-.08 + Math.sin(clock * 5) * .02); shape('#241a4f', () => { ctx.moveTo(-28, -4); ctx.lineTo(-26, 14); ctx.quadraticCurveTo(0, 24, 26, 14); ctx.lineTo(28, -4); ctx.closePath(); }, 4); shape('#3a2a7c', () => { ctx.moveTo(0, -26); ctx.lineTo(56, -8); ctx.lineTo(0, 10); ctx.lineTo(-56, -8); ctx.closePath(); }, 4); shape(null, () => { ctx.moveTo(0, -8); ctx.lineTo(40, -2); ctx.lineTo(42 + Math.sin(clock * 4) * 3, 18); }, 4, '#ffd84d'); ell(42 + Math.sin(clock * 4) * 3, 22, 5, 8, '#ffd84d', 3, INK); }); }
function speech(s, x, y, w) { text('', 0, 0, 25); const lines = Math.ceil(ctx.measureText(s).width / (w - 40)), h = 26 + lines * 30; box(x, y - h / 2, w, h, 22, '#fff', 4); shape('#fff', () => { ctx.moveTo(x + 3, y - 10); ctx.lineTo(x - 20, y + 4); ctx.lineTo(x + 3, y + 12); }, 0); wrap(s, x + w / 2, y - h / 2 + 28, 25, w - 36, INK); }
function drawUni() {
  scene(.5); text('FLOSSING UNIVERSITY', 640, 66, 66, '#ffe45c', 'center', 13); text('Pass a class, win a friend. Get an A+, win a boost. No homework. Ever.', 640, 120, 25, '#fff');
  LABS.forEach((k, i) => { const l = LESSONS[k], got = save.school[k], c = CLASSES[k], x = 100 + i * 365, o = tap(x, 152, 350, 400, () => { audio.play('click'); openClass(k); }) ? -5 : 0, y = 152 + o; box(x, y + 8, 350, 400, 28, INK); box(x, y, 350, 400, 28, l.color, 6); text(l.name, x + 175, y + 36, 36); text(l.by, x + 175, y + 70, 20, INK, 'center', 0); tool(TOOL[k], x + 100, y + 160, k === 'brush' ? 185 : 160, k === 'brush' ? -.5 + Math.sin(clock * 3) * .1 : Math.sin(clock * 2) * .1);
    face(c.friend, x + 255, y + 228, 180, true); if (!got) { ctx.globalAlpha = .55; text('?', x + 318, y + 104, 50, '#fff'); ctx.globalAlpha = 1; } for (let q = 0; q < 3; q++) star(x + 119 + q * 56, y + 268, 24, got > q);
    wrap(`${got ? 'You won' : ''} ${TEAM[c.friend].name}${got ? '!' : ' joins your team!'}`, x + 175, y + 316, 21, 330, INK); wrap((got === 3 ? 'Boost on! ' : 'A+: ') + c.boost, x + 175, y + 346, 19, 310, got === 3 ? '#8a2f6b' : INK); });
  professor(300, 706, 180); speech(LABS.every(k => save.school[k] === 3) ? 'Straight A plus! You may now correct your parents.' : 'Welcome! I am a professor now. I found this hat.', 380, 640, 470); back(() => go('map')); cornerMute();
}
const openClass = k => { cls = startClass(k); cls.intro = true; go('class'); };
const INTRO = { brush: ['Hold the brush on the yucky spots and wiggle it.', 'Small and gentle! Scrub too hard and the gums yell at you.'], floss: ['Slide the floss down between two teeth. SLOWLY.', 'Then lean it on each tooth and rub up and down.'], rinse: ['Hold to pour. Let go when you reach the line.', 'Then swish left and right, and answer two tricky questions.'] };
const FOOD = [(x, y) => { ell(x - 9, y - 6, 10, 9, '#4fae3a', 3, INK); ell(x + 9, y - 6, 10, 9, '#4fae3a', 3, INK); ell(x, y - 13, 11, 9, '#6fd04f', 3, INK); box(x - 5, y, 10, 14, 4, '#a5d86a', 3); }, (x, y) => { for (const [a, b] of [[-8, 0], [8, 1], [0, -9], [0, 6]]) ell(x + a, y + b, 9, 9, '#fff3c4', 3, INK); ell(x, y - 1, 6, 6, '#ffd84d'); }, (x, y) => { box(x - 13, y - 10, 26, 20, 8, '#ff5c8a', 3); ell(x - 4, y - 4, 4, 3, '#fff'); }];
function glove2(x, y, flip) { at(x, y, 1, () => { ctx.scale(flip, 1); box(-26, -22, 46, 42, 17, '#8fd8ff', 4); for (let i = 0; i < 3; i++) box(8, -18 + i * 13, 24, 13, 6, '#8fd8ff', 3); }); }
function drawClass() {
  const c = cls, l = LESSONS[c.kind], down = pressing && !c.intro && !c.done; scene(.55); const g = lesson(c), t = clock, shut = blink(3);
  if (!c.done && !c.intro) for (const e of stepClass(c, Math.min(.05, dtNow), mouse.x - OX, mouse.y - OY, down)) { audio.play({ oops: 'yelp', clean: 'sparkle', brush: 'brush', next: 'ding', floss: 'flosss', pop: 'pop', pour: 'pour', swish: 'swish', done: 'grade' }[e], { brush: .13, floss: .09, pour: .08 }[e] ?? .05); if (e === 'done') { const old = save.school[c.kind]; c.first = !old && c.grade > 0; c.boosted = old < 3 && c.grade === 3; save.school[c.kind] = Math.max(old, c.grade); store(); since = 0; } }
  text(l.name, 640, 44, 44, l.color);
  if (c.kind === 'brush') {
    const m = Math.max(0, Math.ceil(c.clock)); box(1060, 20, 184, 74, 20, '#241a4f', 5); text(`${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`, 1152, 59, 46, '#8dffb0', 'center', 0); text(g.name, 640, 104, 48); text(g.tip, 640, 152, 27, '#ffe45c');
    if (c.part === 3) { shape('#ff7f9f', () => { ctx.moveTo(330, 560); ctx.bezierCurveTo(300, 300, 420, 300, 640, 320); ctx.bezierCurveTo(860, 300, 980, 300, 950, 560); ctx.closePath(); }, 7); shape(null, () => { ctx.moveTo(640, 345); ctx.lineTo(640, 540); }, 6, 'rgba(180,40,90,.35)'); at(640, 238 + Math.sin(t * 3) * 3, 1, () => { for (const d of [-46, 46]) { ell(d, 0, 34, 38, '#fff', 5, INK); ell(d + Math.max(-12, Math.min(12, (c.x - 640) / 30)), 8, 14, 16, INK); } }); }
    else { box(130, 512, 1020, 64, 30, c.ow > 0 ? '#ff3f5e' : '#ff8fa8', 6); for (let i = 0; i < 5; i++) sprite('bigtooth', c.part ? (c.part === 1 ? 4 : 5) : c.ow > 0 ? 2 : c.spots.some(s => s.hp > 0 && Math.abs(s.x - 240 - i * 200) < 90) ? (shut ? 1 : 0) : 3, 240 + i * 200 + (c.ow > 0 ? Math.sin(t * 60) * 4 : 0), 522, 310, { shadow: 0 }); }
    for (const s of c.spots) if (s.hp > 0) { ctx.globalAlpha = .35 + s.hp * .65; ell(s.x, s.y, s.r, s.r * .8, '#c5d640', 3, '#7a8a1c'); ell(s.x - s.r * .3, s.y - 3, 4, 5, INK); ell(s.x + s.r * .3, s.y - 3, 4, 5, INK); ell(s.x, s.y + s.r * .35, 5, 3, INK); ctx.globalAlpha = 1; }
    if (down) for (let i = 0; i < 5; i++) ell(c.x + Math.sin(t * 9 + i * 2) * 50, c.y + Math.cos(t * 7 + i) * 24, 9 + i % 3 * 5, 9 + i % 3 * 5, 'rgba(255,255,255,.85)', 2, '#bfe6ff'); const w = down ? Math.sin(t * 30) * 5 : 0, bx = down ? c.x : 1090, by = down ? c.y : 250 + Math.sin(t * 2) * 8; ctx.save(); ctx.translate(bx + w, by); ctx.scale(-1, 1); ctx.rotate(c.part === 0 || c.part === 1 ? .45 : 0); tool(0, -178, 20, 480); ctx.restore();
  }
  if (c.kind === 'floss') {
    const gx = c.gx || 390 + c.gap * 250, y = 210 + c.depth * 290, lean = down && c.step > 0 && c.step < 3 ? (c.hug || 0) * 24 : 0; text(c.gap > 2 ? 'ALL CLEAN!' : ['SLIDE IT DOWN', 'HUG THE LEFT TOOTH', 'HUG THE RIGHT TOOTH', 'BACK UP AND OUT'][c.step], 640, 104, 46); text(['Slowly! No snapping!', 'Lean left, then rub up and down.', 'Lean right, then rub up and down.', 'Gently does it.'][c.step], 640, 150, 26, '#ffe45c');
    box(110, 512, 1060, 64, 30, c.ow > 0 ? '#ff3f5e' : '#ff8fa8', 6); for (let i = 0; i < 4; i++) { const near = c.step === 1 && i === c.gap || c.step === 2 && i === c.gap + 1; sprite('bigtooth', c.ow > 0 ? 2 : near && down && c.hug ? 3 : shut ? 1 : 0, 265 + i * 250 + (near && down && c.hug ? Math.sin(t * 24) * 3 : 0), 524, 395, { shadow: 0 }); }
    for (let i = c.gap; i < 3; i++) FOOD[c.bits[i]](390 + i * 250, i === c.gap && c.step === 3 ? Math.min(430, y) : 430); if (c.gap < 3) { const hy = Math.max(200, y - 66 + (down && c.step ? c.y - 380 : 0) * .1); shape(null, () => { ctx.moveTo(gx - 92, hy); ctx.quadraticCurveTo(gx - 22 + lean, hy + 14, gx + lean, y); ctx.quadraticCurveTo(gx + 22 + lean, hy + 14, gx + 92, hy); }, 9, INK); shape(null, () => { ctx.moveTo(gx - 92, hy); ctx.quadraticCurveTo(gx - 22 + lean, hy + 14, gx + lean, y); ctx.quadraticCurveTo(gx + 22 + lean, hy + 14, gx + 92, hy); }, 5, '#fff'); glove2(gx - 110, hy, 1); glove2(gx + 110, hy, -1);
      if (c.step === 1 || c.step === 2) { box(gx - 70, 538, 140, 20, 10, '#3a0d2a', 3); box(gx - 70, 538, Math.max(20, 140 * Math.min(1, c.rub / 620)), 20, 10, '#8dffb0', 3); } if (!down) { const q = (t % 1.4) / 1.4, s = c.step; at(gx + (s === 1 ? -44 : s === 2 ? 44 : 0) + (s === 0 || s === 3 ? 62 : 0), s === 0 ? 250 + q * 200 : s === 3 ? 450 - q * 200 : 390 + Math.sin(t * 6) * 60, 1, () => { if (s === 3) ctx.scale(1, -1); shape('#ffe45c', () => { ctx.moveTo(0, 26); ctx.lineTo(-24, 0); ctx.lineTo(-9, 0); ctx.lineTo(-9, -26); ctx.lineTo(9, -26); ctx.lineTo(9, 0); ctx.lineTo(24, 0); ctx.closePath(); }, 5); }); } }
  }
  if (c.kind === 'rinse') {
    text(['POUR TO THE LINE', 'SWISH IT!', 'NOW WHAT?', 'LUNCH TIME?', 'PERFECT!'][c.step], 640, 104, 48); text(['Press and hold. Let go at the line.', 'Slide left and right. Get those cheeks wobbling!', 'Your mouth is full of mouthwash. Think carefully.', 'You just rinsed. Your sandwich is staring at you.', 'What a professional.'][c.step], 640, 150, 26, '#ffe45c');
    if (c.step === 0) { const h = Math.min(1, c.level) * 260; if (down && c.pour) shape('#7fe8b8', () => { ctx.roundRect(628, 250, 24, 320 - h, 10); }, 3); tool(1, down && c.pour ? 730 : 790, down && c.pour ? 246 : 270, 260, down && c.pour ? -1.9 : 0); shape('rgba(255,255,255,.35)', () => { ctx.moveTo(530, 300); ctx.lineTo(750, 300); ctx.lineTo(722, 570); ctx.lineTo(558, 570); ctx.closePath(); }, 6, '#fff'); if (h > 4) shape('rgba(110,230,175,.9)', () => { const d = h / 270 * 28; ctx.moveTo(561 - d, 567 - h); ctx.lineTo(719 + d, 567 - h); ctx.lineTo(719, 567); ctx.lineTo(561, 567); ctx.closePath(); }, 0); box(536, 567 - .54 * 260 - 11, 208, 22, 9, 'rgba(255,228,92,.55)', 0); shape(null, () => { ctx.moveTo(520, 567 - .54 * 260); ctx.lineTo(760, 567 - .54 * 260); }, 5, '#ffe45c'); text('Line!', 800, 567 - .54 * 260, 28, '#ffe45c'); }
    else { const p = c.puff || 0, wob = c.step === 1 ? p * 14 : Math.sin(t * 5) * 3, s = 500; if (c.step < 4) { sprite('bigtooth', c.step >= 3 ? (shut ? 1 : 0) : c.ow > 0 ? 2 : shut ? 1 : 0, 640 + wob, 560, s, { shadow: 0 }); if (c.step < 3) { ell(640 + wob, 455, 62, 40, '#fbf3ea'); shape(null, () => { ctx.moveTo(612 + wob, 458); ctx.quadraticCurveTo(640 + wob, 446, 668 + wob, 458); }, 7); for (const d of [-1, 1]) { const q = 1 + Math.max(0, d * p) * .7; ell(640 + wob + d * (108 + q * 20), 446, 46 * q, 42 * q, '#ffb3c4', 5, INK); ell(640 + wob + d * (108 + q * 20) - 12, 432, 11 * q, 7 * q, 'rgba(255,255,255,.7)'); } } } else sprite('bigtooth', 3, 640, 560 - Math.abs(Math.sin(t * 7)) * 26, s, { shadow: 0 });
      if (c.step === 1) { box(440, 588, 400, 24, 12, '#3a0d2a', 4); box(440, 588, Math.max(24, 400 * Math.min(1, c.swish / 16)), 24, 12, '#8dffb0', 4); for (const d of [-1, 1]) at(640 + d * 330 + Math.sin(t * 6) * 10, 420, 1, () => { ctx.scale(d, 1); shape(c.side === d ? '#8dffb0' : '#ffe45c', () => { ctx.moveTo(40, 0); ctx.lineTo(0, -36); ctx.lineTo(0, -14); ctx.lineTo(-40, -14); ctx.lineTo(-40, 14); ctx.lineTo(0, 14); ctx.lineTo(0, 36); ctx.closePath(); }, 5); }); }
      const ask = (a, b, first) => { const q = (label, x, right, col) => button(label, x, 330, 290, 96, () => { audio.play(right && c.step === 2 ? 'ptooo' : { next: 'ding', oops: 'yelp' }[right ? 'next' : 'oops']); if (right && c.step === 2) for (let i = 0; i < 26; i++) spray.push({ x: 640, y: 455, vx: R(-120, 420), vy: R(-260, 60), age: 0 }); answer(c, right); }, col, 29); q(a, first ? 90 : 900, true, '#19b5c4'); q(b, first ? 900 : 90, false, '#ff5c8a'); }; if (c.step === 2) ask('SPIT it out', 'SWALLOW it', false); if (c.step === 3) ask('Wait 30 minutes', 'EAT it now', true); }
    for (const q of spray) { q.age += dtNow; q.x += q.vx * dtNow; q.y += q.vy * dtNow; q.vy += 900 * dtNow; ell(q.x, q.y, 11, 11, 'rgba(140,240,195,.9)', 2, '#fff'); } spray = spray.filter(q => q.age < 1);
  }
  for (const f of c.fx) { if (f.food !== undefined) FOOD[f.food](f.x + f.age * 160, f.y - Math.sin(f.age * 3) * 90 + f.age * 200); else for (let i = 0; i < 4; i++) { const a = i * 1.57 + f.age * 3; ctx.globalAlpha = 1 - f.age; star(f.x + Math.cos(a) * 50 * f.age, f.y + Math.sin(a) * 50 * f.age, 13, true); ctx.globalAlpha = 1; } }
  professor(270, 712, 165, c.ow > 0 ? 8 : undefined); if (!c.intro && !c.done && c.say && c.sayAge < 4) speech(c.say, 345, 654, 560); if (!c.done) back(() => go('uni')); cornerMute();
  if (c.intro) { hits = []; panel(l.name, l.color); tool(TOOL[c.kind], 640, 292, 190, c.kind === 'brush' ? -.3 : Math.sin(t * 2) * .1); let y = wrap(INTRO[c.kind][0], 640, 402, 29, 620, '#fff'); wrap(INTRO[c.kind][1], 640, y + 10, 25, 620, '#ffd7e2'); button('START CLASS', 640 - 170, 520, 340, 68, () => { c.intro = false; pressing = false; since = 0; }, '#ff5c8a', 36); back(() => go('uni')); }
  if (c.done) { hits = []; const q = CLASSES[c.kind], pass = c.grade > 0; panel(GRADES[c.grade], pass ? '#ffe45c' : '#ff9ab0'); for (let i = 0; i < 3; i++) { const k = Math.min(1, Math.max(0, since * 3 - i * .8)); at(710 + i * 100, 268, c.grade > i ? k * (1 + Math.max(0, .3 - Math.abs(k - .8))) : 1, () => star(0, 0, 42, c.grade > i && k > 0)); }
    if (pass) face(q.friend, 440, 366, 230); else sprite('bigtooth', 2, 440, 366, 250); wrap(!pass ? 'So close! The fuzz is winning. One more go?' : c.first ? `${TEAM[q.friend].name} joins your team in every stage!` : `${TEAM[q.friend].name} is very proud of you.`, 800, 336, 25, 350, '#fff'); wrap(c.grade === 3 ? (c.boosted ? 'BOOST! ' : 'Boost on: ') + q.boost + '.' : pass ? 'A+ also wins a boost: ' + q.boost + '.' : 'Get at least a B to win ' + TEAM[q.friend].name + '.', 640, 412, 23, 620, '#8dffb0'); wrap(l.home, 640, 478, 21, 620, '#ffd7e2'); button('Again', 330, 522, 180, 62, () => openClass(c.kind), '#a04a7c', 30); button('Back to school', 540, 522, 410, 62, () => go('uni'), '#ff5c8a', 34); }
}

// ------------------------------------------------------------ the heartbeat
let last = performance.now(), owed = 0; const debug = { speed: 1 };
function update(dt) {
  if (screen !== 'play' || paused) return; const sp = (fast ? 2 : 1) * debug.speed;
  if (sim.status === 'play') { owed = Math.min(owed + dt * sp, .25 * sp); while (owed >= STEP && sim.status === 'play') { owed -= STEP; sim.step(); } }
  else if ((endWait -= dt) <= 0) { if (isFree()) go('lose'); else if (sim.status === 'won') { save.stars[stageNo] = Math.max(save.stars[stageNo], sim.stars()); losses[stageNo] = 0; store(); go('win'); } else { losses[stageNo]++; go('lose'); } }
  const ev = sim.events; sim.events = []; for (const e of ev) { if (e.type === 'lost') lostTo = e.kind; react(e); }
}
function animate(dt) {
  const f = paused ? 0 : dt; shake = Math.max(0, shake - f * 2.4); flash += f; dripAge += f; if (glove && (glove.age += f) > 1.5) glove = null;
  for (const b of bits) { b.age += f; b.x += b.vx * f; b.y += b.vy * f; b.rot += b.vr * f; if (b.kind === 'spark') continue; b.vy += (b.kind === 'coin' ? 700 : 1100) * f; if (b.y > b.floor) { b.y = b.floor; b.vy *= -.55; b.vx *= .6; b.vr *= .6; } }
  bits = bits.filter(b => b.age < b.life); for (const l of [words, bubbles, beams, ghosts, gulps]) for (const q of l) q.age += f; words = words.filter(q => q.age < (q.fly ? .55 : 1.2)); bubbles = bubbles.filter(q => q.age < 2.6); beams = beams.filter(q => q.age < (q.kind === 'uv' ? .38 : .5)); gulps = gulps.filter(q => q.age < .35); ghosts = ghosts.filter(q => q.age < 1.2); if (banner && (banner.age += f) > 2.4) banner = null;
}
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(.1, (now - last) / 1000); last = now; dtNow = dt; if (!ready()) { ctx.setTransform(K, 0, 0, K, 0, 0); ctx.fillStyle = '#4a0f2e'; ctx.fillRect(0, 0, W, H); text('Making saliva...', W / 2, H / 2 - 30, 48); box(W / 2 - 200, H / 2 + 20, 400, 30, 15, '#3a0d2a'); box(W / 2 - 200, H / 2 + 20, Math.max(30, 400 * loaded / (names.length + 1)), 30, 15, '#7fdcff'); return; }
  since += dt; if (!paused) clock += dt; audio.catchUp(); update(dt); animate(dt); hits = []; ctx.setTransform(K, 0, 0, K, 0, 0); if (sim && ['play', 'win', 'lose'].includes(screen)) drawPlay(); const menu = { title: drawTitle, who: drawWho, map: drawMap, news: drawNews, free: drawFree, uni: drawUni, class: drawClass, win: drawWin, lose: drawLose }[screen] || (paused && drawPause); if (menu) shift(OX, OY, menu);
}
requestAnimationFrame(frame);
// A small window into the game, so the automatic play-tests can see what is going on.
window.droolDefenders = { debug, look: () => ({ ready: ready(), screen, paused, held, stageNo, mode, rows, cls, save, sim, stars: [...save.stars], cards: sim ? cards() : [] }), pages: PAGES.length, geometry: () => ({ X0, Y0, CW, CH, W, H, OX, OY, S, ROT, SW, SL, SR, PX, PY, PW, PH, Z, cards: barX(), cardW: sim ? cardW() : 90 }) };
