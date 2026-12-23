import { Game, MAX_PERKS, COLS, H } from './game.js';
import { WORDS, TEXT, LANGS, browserLang } from './lang.js';
import { Commander } from './commander.js';
import { View, LOOK, COLOR } from './render.js';
import { Sound } from './sound.js';
import { Voice, canDevice, canBrowser } from './voice.js';
import * as P from './pad.js';
import { pad, label } from './pad.js';
import { bestMove, phraseFor } from './bot.js';

const $ = (id) => document.getElementById(id);
const touch = matchMedia('(pointer: coarse)').matches;
const store = {
  get(k, d) { try { return { ...d, ...JSON.parse(localStorage.getItem('voxfall.' + k) || '{}') }; } catch { return { ...d }; } },
  set(k, v) { try { localStorage.setItem('voxfall.' + k, JSON.stringify(v)); } catch {} },
};
const set = store.get('settings', { pace: 'street', after: 'drop', fxmode: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'calm' : 'full', engine: canDevice ? 'device' : 'browser', music: 0.6, fx: 0.8, lang: '' });
const past = store.get('past', { best: 0, warm: {}, packs: {}, tucks: 0 });
const WARM = 2; // raise when the warm-up gains a step; players who did an older one see only what is new
if (past.pack) { past.packs.en = true; delete past.pack; } // saved by the first version
let lang = WORDS[set.lang] ? set.lang : browserLang(), T = TEXT[lang]; // what you chose, else what your browser speaks

const view = new View($('view'));
const sound = new Sound();
let game = null, mode = 'title', coach = null, said = '', saidAt = 0, overAt = 0, notice = null;

const cmd = new Commander({
  heard(toks) {
    said = toks.map((t) => t.w).join(' ');
    if (said) saidAt = performance.now();
  },
  acted(a, ok) { if (ok === false) { sound.fxPlay('no'); if (T.perk[a.v] && game && !game.perks.includes(a.v)) tell(T.noPerk(T.perk[a.v].name)); } },
  pause() { if (mode === 'play') pause(); },
  resume() { if (mode === 'paused' && !document.querySelector('dialog[open]')) resume(); else if (mode === 'title' || mode === 'over') begin(); },
  again() { if (mode === 'over') begin(); },
  late() { if (!coach) tell(T.slideLate, 4000); },
  whichWay() { tell(T.slideWhich, 4000); },
});
const botCmd = new Commander({}), bot = { pid: 0, t: 0, words: '' };
const voice = new Voice({ audio: () => sound.ctx(), onText: (t, fin) => { if (mode !== 'title' || voice.on) cmd.feed(t, fin); }, onState: voiceState });

const num = (n) => n.toLocaleString(WORDS[lang].tag);

// ------------------------------------------------------------------ language
const pick = (key) => key.split('.').reduce((o, k) => o[k], T);
function translate() {
  document.documentElement.lang = lang; document.title = T.pageTitle;
  cmd.words = botCmd.words = WORDS[lang]; voice.setLang(lang); view.txt = T;
  document.querySelectorAll('[data-t]').forEach((e) => (e.textContent = pick(e.dataset.t)));
  document.querySelectorAll('[data-tl]').forEach((e) => e.setAttribute('aria-label', pick(e.dataset.tl)));
  const other = Object.keys(LANGS).find((l) => l !== lang);
  $('langBtn').textContent = LANGS[other]; $('langBtn').lang = other; $('langBtn').onclick = () => speak(other);
  padText(); guide(); packNote(); cheat(); drawPerks(); if (game) $('best').textContent = past.best ? T.best(num(past.best)) : '';
}
function speak(l) { // chosen by hand, so remember it
  const was = voice.state !== 'off' && voice.state !== 'error';
  if (was) voice.stop();
  lang = set.lang = l; T = TEXT[l]; store.set('settings', set); form.elements.lang.value = l; said = ''; notice = null;
  bot.words = bot.words && 'done'; cmd.reset(); botCmd.reset(); translate(); layout(); lessons();
  if (coach) stage();
  if (was) micOn();
}
// The help sheet is built from plain lists in lang.js
function guide() {
  const box = $('guide'); box.textContent = '';
  const add = (tag, text, to = box) => { const e = document.createElement(tag); if (text) e.textContent = text; to.append(e); return e; };
  const table = (rows) => { const t = add('tbody', '', add('table')); for (const [a, b] of rows) { const r = add('tr', '', t); add('th', a, r); add('td', b, r); } };
  for (const [kind, x] of T.guide) {
    if (kind === 'p') add('p', x); else if (kind === 'h') add('h3', x); else if (kind === 't') table(x);
    else if (kind === 'l') { const u = add('ul'); x.forEach((i) => add('li', i, u)); }
    else if (kind === 'perks') table(Object.values(T.perk).map((p) => [T.q(p.say[0].toUpperCase() + p.say.slice(1)), p.what]));
    else if (kind === 'lesson') { add('p', T.rule).className = 'rule'; add('div').className = 'lesson'; }
    else if (kind === 'slides') add('div').className = 'lesson slides';
  }
  document.querySelectorAll('.lesson').forEach((d) => { const sl = d.classList.contains('slides'); d.textContent = ''; (sl ? T.slides : T.lessons).forEach((w, i) => { const f = add('figure', '', d); add('figcaption', T.q(w), f); add('canvas', '', f).setAttribute('aria-hidden', 'true'); add('small', (sl ? T.slideNotes : T.lessonNotes)[i], f); }); });
}
function lessons() { if (view.s) document.querySelectorAll('.lesson').forEach((d) => d.querySelectorAll('canvas').forEach((c, i) => (d.classList.contains('slides') ? view.lessonSlide(c, i === 1) : view.lesson(c, 'L', i, 3)))); }

// ------------------------------------------------------------------ voice status
function voiceState(state, info) {
  $('mic').setAttribute('aria-pressed', String(state === 'on'));
  if (state === 'asking') { $('loadHead').textContent = T.allowHead; $('loadText').textContent = T.allowText; $('loadBar').style.width = '0'; }
  if (state === 'loading') {
    const p = Math.round(info.pct * 100);
    $('loadHead').textContent = p < 100 ? T.getHead : T.tuneHead;
    $('loadText').textContent = p < 100 ? (past.packs[lang] ? T.getAgain : T.getText(p, WORDS[lang].mb)) : T.tuneText;
    $('loadBar').style.width = p + '%';
    if (mode === 'play') tell(p < 100 ? T.packPct(p) : T.packNearly, 4000);
  }
  if (state === 'on') {
    if (info.engine === 'device' && !past.packs[lang]) { past.packs[lang] = true; store.set('past', past); packNote(); }
    if (game && mode !== 'title') { game.voice = true; tell(T.listeningTry); }
    sound.setDuck(0.55); cheat(); drawPerks();
  }
  if (state === 'off' || state === 'error') { if (game && mode !== 'title') game.voice = false; sound.setDuck(1); cheat(); drawPerks(); }
  if (state === 'error') tell(T.trouble[info.code] || T.trouble.lost, 12000, true);
}
function tell(text, ms = 3500, bad = false) { notice = { text, until: performance.now() + ms, bad }; }
async function micOn() {
  sound.unlock();
  try { await voice.start(set.engine); return true; } catch { return false; }
}

// ------------------------------------------------------------------ screens
function show(m) {
  mode = m;
  document.body.classList.toggle('title', m === 'title' || m === 'loading');
  $('app').dataset.screen = m === 'title' || m === 'loading' ? 'title' : 'play';
  for (const id of ['title', 'loading', 'paused', 'over']) $(id).hidden = id !== m;
  layout();
  const first = { paused: 'resume', over: 'again' }[m];
  if (first && !touch) $(first).focus(); else if (m === 'play') document.activeElement?.blur();
}
function demo() {
  coach = null; $('coach').hidden = true;
  game = new Game({ voice: true, pace: 'street', perks: [] });
  for (let y = H - 5; y < H; y++) for (let x = 0; x < COLS; x++) if (x !== 4 && Math.random() < 0.8) game.board[y][x] = { t: 'IOTSZJL'[(x * 3 + y * 5) % 7], m: 0, chip: false };
  botCmd.setGame(game); bot.pid = 0; view.clearFx(); theme(false); show('title');
  $('best').textContent = past.best ? T.best(num(past.best)) : '';
}
function runBot(dt) { // the title screen plays itself, out loud
  botCmd.tick(dt);
  if (!game.targetId()) return;
  if (bot.pid !== game.p.id) { bot.pid = game.p.id; bot.t = 900 + Math.random() * 500; bot.words = ''; }
  bot.t -= dt;
  if (bot.t > 0 || bot.words === 'done') return;
  if (!bot.words) {
    const m = bestMove(game); if (!m) return;
    bot.words = phraseFor(game, m, WORDS[lang]);
    const [a, b] = bot.words.split(' ');
    if (b) { botCmd.feed(a); bot.t = 300; return; }
  }
  said = bot.words; botCmd.feed(bot.words, true); bot.words = 'done';
}

function begin() {
  if (voice.on && past.warm[lang] !== WARM) return warmup();
  coach = null; $('coach').hidden = true;
  game = new Game({ voice: voice.on, pace: set.pace, after: set.after });
  start();
}
function start() {
  overAt = 0; cmd.setGame(game); view.clearFx(); theme(false); said = ''; notice = null;
  show('play'); drawPerks(); cheat();
  tell(voice.on ? T.startVoice : pad.on ? T.startPad(label) : touch ? T.startTouch : T.startKeys, 7000);
  sound.unlock(); sound.play(game.district, 1); awake(true);
}
function pause() { if (mode !== 'play') return; show('paused'); sound.halt(); awake(false); }
function resume() { if (mode !== 'paused') return; game.pace = set.pace; game.after = set.after; show('play'); sound.play(game.district, game.level); awake(true); }
function finish() {
  const g = game, record = g.score > past.best;
  if (record) { past.best = g.score; store.set('past', past); }
  $('overHead').textContent = record ? T.newBest : T.over;
  $('finalScore').textContent = num(g.score);
  $('overText').textContent = T.summary(g.lines, T.districts[g.district], g.bestFlow, voice.on);
  show('over'); awake(false);
}

// ------------------------------------------------------------------ warm-up: four lines that teach the whole language
// `say` uses word keys and numbers, so the same steps work in every language.
const STEPS = [
  { id: 'three', say: [3], type: 'L', ok: (g) => g.leftCol() === 2 },
  { id: 'flat', say: ['flat', 8], type: 'L', rot: 1, ok: (g) => g.leftCol() === 7 && g.shape().posture === 'flat' },
  { id: 'flip', say: ['flip', 4], type: 'T', ok: (g) => g.leftCol() === 3 && g.p.rot === 1 },
  { id: 'tall', say: ['tall', 10], type: 'I', ok: (g) => g.leftCol() === 9 },
  { id: 'slide', say: [4, 'slideLeft'], type: 'D', since: 2, ok: (g, e) => e.cells[0][0] === 2 && e.cells[0][1] === H - 1 },
  { id: 'buster', say: ['buster'], type: 'S', perk: true },
];
const phrase = (s) => s.say.map((k) => (k === 'slideLeft' ? WORDS[lang].slide.left : typeof k === 'number' ? WORDS[lang].nums[k - 1] : WORDS[lang].say[k])).join(' ');
function warmup() {
  game = new Game({ voice: true, practice: true, perks: ['buster'] });
  coach = { i: past.warm[lang] ? STEPS.findIndex((s) => s.since === WARM) : 0, only: !!past.warm[lang] };
  start(); stage();
}
function stage() {
  const s = STEPS[coach.i];
  const g = game;
  const ledge = s.id === 'slide';
  g.patient = ledge;
  if (ledge || g.stackHeight() > 8) g.board.forEach((r) => r.fill(null)); // plenty of tries, never a full well
  g.perks = ['buster']; drawPerks();
  g.p = null; g.state = 'play'; g.spawn({ type: s.type, chip: -1 });
  if (s.rot) g.place({ rot: s.rot, col: 4 });
  if (ledge) [[0, 1], [1, 1], [0, 2], [1, 2], [2, 2], [4, 1], [5, 1], [6, 1], [7, 1], [8, 1]].forEach(([x, up]) => { g.board[H - up][x] = { t: up > 1 ? 'J' : x < 4 ? 'S' : 'Z', m: 0, chip: false }; });
  if (s.perk) for (const y of [H - 1, H - 2]) for (let x = 0; x < COLS; x++) if (!g.board[y][x] && x !== (y % 2 ? 4 : 6)) g.board[y][x] = { t: 'OJZ'[x % 3], m: 0, chip: false };
  coachSay(T.warm[s.id], phrase(s));
}
function coachSay(a, b) { $('coachText').innerHTML = ''; $('coachText').append(a); const e = document.createElement('b'); e.textContent = b; $('coachText').append(e); $('coach').hidden = false; }
function coachEvent(e) {
  const s = STEPS[coach.i];
  const asks = s.id === 'slide' ? 'lock' : 'commit'; // the moment this step is judged
  if (s.perk ? e.t === 'useperk' && e.id === 'buster' : e.t === asks && s.ok(game, e)) { coach.passed = true; $('coach').hidden = true; sound.fxPlay('ok'); view.say(T.warm.ok, 5, 10, '#ffe066', 1.3); }
  else if (e.t === asks) { coach.missed = said; }
  if (e.t === 'spawn' && !s.perk) {
    if (coach.passed) { coach.passed = false; coach.i++; if (coach.only) setTimeout(endWarmup, 900); queueMicrotask(() => coach && !coach.only && stage()); }
    else if (coach.missed) { const m = coach.missed; coach.missed = ''; queueMicrotask(() => { stage(); coachSay(T.warm.missed(m), phrase(s)); }); }
  }
  if (s.perk && coach.passed && e.t === 'clear') setTimeout(endWarmup, 1300);
}
function endWarmup() { if (!coach) return; coach = null; past.warm[lang] = WARM; store.set('past', past); $('coach').hidden = true; if (mode === 'play') { begin(); view.say(T.warm.go, 5, 10, '#ffffff', 1.4); } }

// ------------------------------------------------------------------ panels
const ICON = {
  buster: '<path d="M2 8h11M2 16h11M14 4l7 8-7 8"/>', laser: '<path d="M12 2v20M7 6v12M17 6v12"/>', bomb: '<circle cx="11" cy="14" r="7"/><path d="M15 8l3-3M19 2v2M22 5h-2"/>',
  freeze: '<path d="M12 2v20M3.5 7l17 10M20.500 7l-17 10"/>', morph: '<path d="M3 12h18M6 8l-3 4 3 4M18 8l3 4-3 4"/>', none: '<rect x="5" y="5" width="14" height="14"/>',
};
const PC = { buster: '#ffb01f', laser: '#ff5aa2', bomb: '#ff6b3d', freeze: '#7fe9ff', morph: '#b98bff' };
function drawPerks(fresh) {
  const box = $('perks'); box.textContent = '';
  for (let i = 0; i < MAX_PERKS; i++) {
    const id = game?.perks[i], b = document.createElement('button');
    b.className = 'perk ' + (id ? 'has' : 'empty') + (id && id === fresh ? ' new' : '');
    if (id) b.style.setProperty('--c', PC[id]);
    b.disabled = !id; b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[id || 'none']}</svg><span><strong></strong><small></small></span>`;
    b.querySelector('strong').textContent = id ? T.perk[id].name : T.empty;
    b.querySelector('small').textContent = id ? (voice.on ? T.sayPerk(T.perk[id].say) : pad.on ? T.pressPad(label(PERK_BTN[i])) : touch ? T.tapPerk : T.pressPerk('QWE'[i])) : T.clearLines;
    if (id) { b.title = T.perk[id].what; b.onclick = () => perk(i); }
    box.append(b);
  }
}
function perk(i) { if (mode === 'play' && game.perks[i] && !game.usePerk(game.perks[i])) sound.fxPlay('no'); }
function cheat() {
  const rows = voice.on ? T.cheatVoice : pad.on ? T.cheatPad(label) : T.cheatKeys;
  $('cheat').innerHTML = rows.map(([a, b]) => `<p><b>${a}</b>${b}</p>`).join('');
}
function packNote() { $('packNote').textContent = !canDevice && !canBrowser ? T.packNone : set.engine !== 'device' ? T.packBrowser : past.packs[lang] ? T.packHave : T.packFirst(WORDS[lang].mb); }
const shown = {};
const put = (id, v) => { if (shown[id] !== v) { shown[id] = v; $(id).textContent = v; } };
function panels() {
  const g = game;
  put('score', num(g.score)); put('level', g.level); put('lines', g.lines); put('flow', g.flow); put('district', T.districts[g.district]);
  $('flow').classList.toggle('hot', g.flow > 2);
  if (shown.charge !== g.charge) { shown.charge = g.charge; $('charge').style.width = g.charge + '%'; }
  const key = [g.hold?.type, g.holdUsed, g.next.map((n) => n.type).join(''), view.s, innerWidth].join();
  if (shown.prev !== key) { shown.prev = key; view.preview($('holdCv'), g.hold?.type, g.holdUsed); for (let i = 0; i < 3; i++) if ($('n' + i).clientWidth) view.preview($('n' + i), g.next[i].type); }
  // the strip: what it heard, or what to do
  const now = performance.now(), el = $('heard'), fresh = said && now - saidAt < 1500 && voice.on;
  if (notice && now > notice.until) notice = null;
  const text = fresh && !notice?.bad ? said : notice ? notice.text : voice.on ? (voice.lagged ? T.lagging : T.listening) : pad.on ? T.padMic(label(P.VIEW)) : touch ? T.tapMic : T.pressM;
  put('heard', text); el.className = fresh && !notice?.bad ? 'said' : notice?.bad ? 'bad' : '';
  scope();
}
function scope() {
  const c = $('scope'), w = c.clientWidth, h = c.clientHeight; if (!w) return;
  if (c.width !== w) { c.width = w; c.height = h; }
  const g = c.getContext('2d'); g.clearRect(0, 0, w, h);
  if (!voice.on || !voice.loud) return;
  g.strokeStyle = LOOK[view.district].a[0]; g.globalAlpha = 0.75; g.lineWidth = 3; g.beginPath();
  const n = voice.wave.length; for (let i = 0; i < n; i++) { const e = Math.sin((i / (n - 1)) * Math.PI); g.lineTo((i / (n - 1)) * w, h / 2 + Math.max(-1, Math.min(1, voice.wave[i] * 5)) * e * h * 0.46); } g.stroke();
}
function theme(animate) {
  view.setDistrict(game.district, animate);
  const L = LOOK[game.district]; document.documentElement.style.setProperty('--a', L.a[0]); document.documentElement.style.setProperty('--b', L.a[1]);
}

// ------------------------------------------------------------------ events → light and noise
function events() {
  const g = game, loud = mode !== 'title' && mode !== 'loading';
  for (const e of g.events.splice(0)) {
    view.handle(e, g);
    if (e.t === 'beam' && e.call && said) view.say(said[0].toUpperCase() + said.slice(1), e.col + g.shape().w / 2, g.p.y + 4.2, '#ffffff', 0.95, 0.9);
    if (e.t === 'level') theme(true);
    if (!loud) continue;
    if (coach) coachEvent(e);
    if (game !== g) return;
    const buzz = (n) => { if (set.fxmode !== 'calm') { try { navigator.vibrate?.(n); } catch {} const ms = [].concat(n).reduce((a, b) => a + b); P.rumble(Math.min(1, ms / 110), Math.min(1, ms / 60), ms + 30); } };
    if (e.t === 'slide') sound.fxPlay('rotate');
    if (e.t === 'tuck') { sound.fxPlay('flow', { n: 6 }); buzz(20); past.tucks++; store.set('past', past); }
    if (e.t === 'clear') { sound.fxPlay(e.kind === 'buster' ? 'buster' : e.n === 4 ? 'quad' : 'clear', e); if (e.n === 4) sound.fxPlay('clear', e); buzz(e.n === 4 ? [40, 30, 90] : 25 + e.n * 12); }
    else if (e.t === 'beam') sound.fxPlay(e.call ? 'beam' : 'rotate');
    else if (e.t === 'slam' || e.t === 'boom' || e.t === 'laser') { sound.fxPlay(e.t); buzz(e.t === 'boom' ? 80 : 20); }
    else if (e.t === 'blocked') { sound.fxPlay('no'); tell(T.blocked); }
    else if (['move', 'rotate', 'lock', 'flow', 'hold', 'over'].includes(e.t)) sound.fxPlay(e.t, e);
    else if (e.t === 'useperk') { if (['freeze', 'morph', 'bomb'].includes(e.id)) sound.fxPlay(e.id); drawPerks(); if (e.id === 'freeze') view.say(T.perk.freeze.name, 5, 9, '#aef3ff', 1.4); if (e.id === 'bomb') tell(voice.on ? T.armedVoice : T.armedKeys); }
    else if (e.t === 'perk') { sound.fxPlay('perk'); drawPerks(e.id); view.say(T.perk[e.id].name, 5, 11, '#ffe066', 1.2, 1.5); tell(`${T.perk[e.id].name}: ${T.perk[e.id].what.toLowerCase()}`, 5000); $('live').textContent = T.earned(T.perk[e.id].name); }
    else if (e.t === 'perkfull') view.say('+500', 5, 11, '#ffe066', 1);
    else if (e.t === 'level') { sound.fxPlay('level'); sound.play(e.district, e.level); view.say(e.moved ? T.districts[e.district] : `${T.fx.level} ${e.level}`, 5, 9, '#ffffff', 1.4, 1.8); $('live').textContent = `${T.fx.level} ${e.level}, ${T.districts[e.district]}`; }
    if (e.t === 'over') sound.halt();
  }
}

// ------------------------------------------------------------------ loop
let last = performance.now(), das = null;
function tick(now) {
  requestAnimationFrame(tick);
  const raw = now - last, dt = Math.min(raw, 60); last = now;
  padStep(dt);
  const live = mode === 'play' || mode === 'title' || mode === 'loading';
  if (live) {
    if (mode === 'play') { game.speaking = voice.on && (voice.loud || cmd.u.live); sound.setDuck(voice.on ? (cmd.u.live ? 0.25 : 0.55) : 1); repeat(dt); cmd.tick(dt); } else runBot(dt);
    game.update(dt);
    if (game.state === 'over' && mode !== 'play' && mode !== 'over') demoAgain(now);
  } else cmd.tick(dt);
  events();
  if (mode === 'play' && game.state === 'over') { if (!overAt) overAt = now + 1700; else if (now > overAt) { overAt = 0; finish(); } }
  view.calm = set.fxmode === 'calm';
  view.frame(mode === 'paused' ? 0 : dt, game, { loud: voice.loud, guide: !!coach || (mode === 'play' && voice.on && game.level === 1), tip: voice.on && past.tucks < 4 && !coach ? WORDS[lang].slide : null });
  if (mode !== 'title' && mode !== 'loading') panels();
  if (live && raw < 400 && view.watch(raw)) layout();
}
let demoAt = 0;
function demoAgain(now) { if (!demoAt) demoAt = now + 2000; else if (now > demoAt) { demoAt = 0; const m = mode; demo(); if (m === 'loading') show('loading'); } }
function layout() {
  const r = $('well').getBoundingClientRect();
  view.layout(innerWidth, innerHeight, { x: r.left, y: r.top, w: r.width, h: r.height }); shown.prev = '';
}

// ------------------------------------------------------------------ keys
const KEY = { ArrowLeft: 'l', ArrowRight: 'r', ArrowDown: 'd', ArrowUp: 'cw', KeyX: 'cw', KeyZ: 'ccw', Space: 'slam', KeyC: 'hold', ShiftLeft: 'hold', KeyQ: 'p0', KeyW: 'p1', KeyE: 'p2' };
addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return;
  if (e.code === 'KeyM' && !e.repeat && mode !== 'title' && mode !== 'loading') return toggleMic();
  if ((e.code === 'KeyP' || e.code === 'Escape') && !e.repeat) { if (mode === 'play') pause(); else if (mode === 'paused') resume(); return; }
  const k = KEY[e.code]; if (!k || mode !== 'play') return;
  e.preventDefault(); if (e.repeat) return;
  press(k);
  if (k === 'l' || k === 'r') das = { k, t: 170 };
});
addEventListener('keyup', (e) => { const k = KEY[e.code]; if (k === 'd' && game) game.soft = false; if (das && das.k === k) das = null; });
function press(k) {
  if (k === 'l') game.move(-1); else if (k === 'r') game.move(1); else if (k === 'd') game.soft = true; else if (k === 'cw') game.rotate(1); else if (k === 'ccw') game.rotate(-1);
  else if (k === 'slam') { if (game.state === 'play' && !coach) game.hardDrop(); } else if (k === 'hold') { if (!coach && !game.holdPiece()) sound.fxPlay('no'); } else perk(+k[1]);
}
function repeat(dt) { if (das && (das.t -= dt) <= 0) { das.t = 38; game.move(das.k === 'l' ? -1 : 1); } }

// ------------------------------------------------------------------ Xbox and PS4 controllers
const PERK_BTN = [P.X, P.Y, P.RB];
function padText() { // whatever names a key or a button, for the device in hand
  document.body.classList.toggle('pad', pad.on);
  $('goKeys').textContent = pad.on ? T.goPad : T.goKeys; $('loadKeys').textContent = pad.on ? T.loadPad : T.loadKeys;
  for (const [id, b] of [['holdBtn', P.LB], ['mic', P.VIEW], ['pauseBtn', P.MENU], ['coachSkip', P.Y]]) $(id).dataset.pad = label(b);
}
function padStep(dt) {
  P.poll();
  if (pad.changed) { padText(); cheat(); drawPerks(); }
  if (pad.lost) { if (game) game.soft = false; das = null; pause(); return; }
  if (!pad.on) return;
  if (Object.keys(pad.hit).length) sound.unlock();
  const dlg = document.querySelector('dialog[open]');
  if (dlg || mode !== 'play') return padMenu(dlg, dt / 1000);
  const h = pad.hit, side = pad.held[P.LEFT] || pad.lx < -0.55 ? 'l' : pad.held[P.RIGHT] || pad.lx > 0.55 ? 'r' : '', down = pad.held[P.DOWN] || (pad.ly > 0.65 && !side);
  if (h[P.MENU]) return pause();
  if (h[P.VIEW]) toggleMic();
  if (coach && h[P.Y]) return endWarmup();
  if (side !== padWas.side) { padWas.side = side; das = side ? { k: side, t: 170 } : null; if (side) press(side); }
  if (down !== padWas.down) { padWas.down = down; if (down) press('d'); else game.soft = false; }
  if (h[P.A]) press('cw'); if (h[P.B]) press('ccw'); if (h[P.LB]) press('hold');
  if (h[P.UP] || h[P.RT]) press('slam');
  PERK_BTN.forEach((b, i) => { if (h[b]) press('p' + i); });
}
const padWas = { side: '', down: false };
function padMenu(dlg, dt) {
  das = null; padWas.side = ''; padWas.down = false;
  const root = dlg || $(mode); if (!root) return;
  P.menu(root, dt, { first: dlg ? 'input:checked,[data-close]' : pad.on && mode === 'title' ? '#goKeys' : '.big', moved: () => sound.fxPlay('move') });
  if (pad.hit[P.B]) { if (dlg) dlg.close(); else if (mode === 'paused') resume(); else if (mode === 'over' || mode === 'loading') $('quit').click(); }
  else if (pad.hit[P.MENU] && !dlg && mode === 'paused') resume();
}
for (const t of ['pointerdown', 'pointermove', 'keydown']) addEventListener(t, (e) => {
  if (!pad.on || !e.isTrusted || (t === 'pointermove' && !e.movementX && !e.movementY)) return;
  P.release(); das = null; padWas.side = ''; padWas.down = false; if (game) game.soft = false; padText(); cheat(); drawPerks();
}, true);

// ------------------------------------------------------------------ touch and mouse on the well
let grip = null;
$('view').addEventListener('pointerdown', (e) => { sound.unlock(); if (mode !== 'play' || (e.pointerType === 'mouse' && e.button)) return; grip = { id: e.pointerId, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, t: e.timeStamp, moved: false, pid: game.p?.id }; $('view').setPointerCapture(e.pointerId); });
$('view').addEventListener('pointermove', (e) => {
  if (!grip || e.pointerId !== grip.id || mode !== 'play') return;
  const step = (view.s / view.dpr) * 0.92;
  if (grip.pid !== game.p?.id) { grip.pid = game.p?.id; grip.x = e.clientX; grip.sy = grip.y = e.clientY; grip.t = e.timeStamp; game.soft = false; }
  while (Math.abs(e.clientX - grip.x) > step) { const d = Math.sign(e.clientX - grip.x); game.move(d); grip.x += d * step; grip.moved = true; grip.y = e.clientY; }
  if (e.clientY - grip.y > step * 1.6) { game.soft = true; grip.moved = true; }
});
const letGo = (e) => {
  if (!grip || e.pointerId !== grip.id) return;
  const g = grip; grip = null; if (game) game.soft = false;
  if (mode !== 'play' || e.type === 'pointercancel') return;
  const dy = e.clientY - g.sy, dx = Math.abs(e.clientX - g.sx), ms = e.timeStamp - g.t;
  if (dy > 70 && dy > dx * 1.6 && ms < 260) { if (!coach) game.hardDrop(); } else if (!g.moved && Math.hypot(dx, dy) < 14) game.rotate(1);
};
$('view').addEventListener('pointerup', letGo); $('view').addEventListener('pointercancel', letGo);

// ------------------------------------------------------------------ buttons
function toggleMic() { if (voice.state === 'off' || voice.state === 'error') micOn(); else voice.stop(); }
async function voicePlay() {
  const first = !past.warm[lang]; // newcomers get time to read the one rule that matters
  $('loadLesson').hidden = !first; $('loadBarBox').hidden = $('loadText').hidden = $('loadKeys').hidden = false; $('startWarm').hidden = true;
  if (voice.on && !first) return begin();
  show('loading'); if (first) lessons();
  const ok = voice.on || await micOn();
  if (mode !== 'loading') return; // already playing with keys
  if (!ok) { show('title'); $('packNote').textContent = notice ? notice.text : T.trouble.mic; return; }
  if (!first) return begin();
  $('loadHead').textContent = T.readyHead; $('loadText').textContent = T.readyText; $('loadBarBox').hidden = $('loadKeys').hidden = true; $('startWarm').hidden = false; if (!touch) $('startWarm').focus();
}
$('goVoice').onclick = voicePlay;
$('startWarm').onclick = () => begin();
$('practice').onclick = () => { past.warm[lang] = false; voicePlay(); };
$('goKeys').onclick = () => { voice.stop(); begin(); };
$('loadKeys').onclick = () => begin();
$('mic').onclick = toggleMic; $('pauseBtn').onclick = pause; $('resume').onclick = resume; $('restart').onclick = begin; $('again').onclick = begin;
$('quit').onclick = $('toTitle').onclick = () => { voice.stop(); sound.halt(); packNote(); demo(); };
$('holdBtn').onclick = () => { if (mode === 'play') press('hold'); };
$('coachSkip').onclick = endWarmup;
$('full').hidden = !document.fullscreenEnabled; $('full').onclick = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {});
document.querySelectorAll('[data-open]').forEach((b) => (b.onclick = () => { const d = $(b.dataset.open); d.showModal(); d.scrollTop = 0; lessons(); }));
document.querySelectorAll('[data-close]').forEach((b) => (b.onclick = () => b.closest('dialog').close()));
const form = document.querySelector('#settings form');
set.lang = set.lang || '';
for (const [k, v] of Object.entries({ ...set, lang })) { const f = form.elements[k]; if (f) f.value = v; }
form.oninput = () => {
  const engine = set.engine; const picked = form.elements.lang.value;
  for (const k of ['pace', 'after', 'fxmode', 'engine']) set[k] = form.elements[k].value || set[k];
  set.music = +form.elements.music.value; set.fx = +form.elements.fx.value;
  store.set('settings', set); sound.setVol(set.music, set.fx); view.calm = set.fxmode === 'calm'; if (game && mode !== 'title') { game.pace = set.pace; game.after = set.after; }
  if (picked !== lang) return speak(picked);
  if (engine !== set.engine) { packNote(); if (voice.on) { voice.stop(); micOn(); } }
};
$('settings').onclose = layout;
$('engineSet').hidden = !(canDevice && canBrowser);

// ------------------------------------------------------------------ being a good guest on every device
let lock = null;
async function awake(on) { try { if (on && 'wakeLock' in navigator) lock = await navigator.wakeLock.request('screen'); else { await lock?.release(); lock = null; } } catch {} }
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); else sound.unlock(); });
addEventListener('blur', () => { das = null; if (game) game.soft = false; });
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(layout, 120); });
if (window.ResizeObserver) new ResizeObserver(() => layout()).observe($('well'));
document.addEventListener('contextmenu', (e) => { if (e.target.id === 'view') e.preventDefault(); });
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});

sound.setVol(set.music, set.fx); view.calm = set.fxmode === 'calm'; translate(); demo();
document.fonts?.load('800 20px Tektur', 'Aąćęłńóśźż').then(lessons).catch(() => {});
requestAnimationFrame(tick);
window.voxfall = { get game() { return game; }, get mode() { return mode; }, cmd, voice, view, set, past, begin, show };
