import { Game, PERKS, MAX_PERKS, DISTRICTS, COLS, H } from './game.js';
import { Commander } from './commander.js';
import { View, LOOK, COLOR } from './render.js';
import { Sound } from './sound.js';
import { Voice, canDevice, canBrowser } from './voice.js';
import { bestMove, phraseFor } from './bot.js';

const $ = (id) => document.getElementById(id);
const touch = matchMedia('(pointer: coarse)').matches;
const store = {
  get(k, d) { try { return { ...d, ...JSON.parse(localStorage.getItem('voxfall.' + k) || '{}') }; } catch { return { ...d }; } },
  set(k, v) { try { localStorage.setItem('voxfall.' + k, JSON.stringify(v)); } catch {} },
};
const set = store.get('settings', { pace: 'street', after: 'drop', fxmode: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'calm' : 'full', engine: canDevice ? 'device' : 'browser', music: 0.6, fx: 0.8 });
const past = store.get('past', { best: 0, warmed: false, pack: false });

const view = new View($('view'));
const sound = new Sound();
let game = null, mode = 'title', coach = null, said = '', saidAt = 0, overAt = 0, notice = null;

const cmd = new Commander({
  heard(toks) {
    said = toks.map((t) => t.w).join(' ');
    if (said) saidAt = performance.now();
  },
  acted(a, ok) { if (ok === false) { sound.fxPlay('no'); if (PERKS[a.v] && game && !game.perks.includes(a.v)) tell(`No ${PERKS[a.v].name} to use yet`); } },
  pause() { if (mode === 'play') pause(); },
  resume() { if (mode === 'paused' && !document.querySelector('dialog[open]')) resume(); else if (mode === 'title' || mode === 'over') begin(); },
  again() { if (mode === 'over') begin(); },
});
const voice = new Voice({ audio: () => sound.ctx(), onText: (t, fin) => { if (mode !== 'title' || voice.on) cmd.feed(t, fin); }, onState: voiceState });

// ------------------------------------------------------------------ voice status
const TROUBLE = {
  denied: 'The microphone is blocked. Allow it for this site in your browser, then tap the mic.',
  nomic: 'No microphone found. Plug one in and tap the mic, or play with keys.',
  mic: 'Another app may be using the microphone. Close it, then tap the mic.',
  unsupported: 'This browser can’t listen. Use Chrome, Edge or Safari for voice.',
  engine: 'Voice couldn’t start in this browser. Update it, or use Chrome, Edge or Safari.',
  network: 'Browser dictation needs the internet. Reconnect and tap the mic.',
  lost: 'The microphone stopped. Tap the mic to turn it back on.',
};
function voiceState(state, info) {
  $('mic').setAttribute('aria-pressed', String(state === 'on'));
  if (state === 'asking') { $('loadHead').textContent = 'Allow the mic'; $('loadText').textContent = 'Your browser is asking to use the microphone. Choose Allow.'; $('loadBar').style.width = '0'; }
  if (state === 'loading') {
    const p = Math.round(info.pct * 100);
    $('loadHead').textContent = p < 100 ? 'Getting your voice pack' : 'Tuning in';
    $('loadText').textContent = p < 100 ? (past.pack ? 'Almost there.' : `${p}% of 28 MB. You only need to do this once.`) : 'Teaching it the words. A few seconds.';
    $('loadBar').style.width = p + '%';
    if (mode === 'play') tell(p < 100 ? `Voice pack ${p}%` : 'Voice is nearly ready', 4000);
  }
  if (state === 'on') {
    if (info.engine === 'device' && !past.pack) { past.pack = true; store.set('past', past); packNote(); }
    if (game && mode !== 'title') { game.voice = true; tell('Listening. Try “flat eight”'); }
    sound.setDuck(0.55); cheat(); drawPerks();
  }
  if (state === 'off' || state === 'error') { if (game && mode !== 'title') game.voice = false; sound.setDuck(1); cheat(); drawPerks(); }
  if (state === 'error') tell(TROUBLE[info.code] || TROUBLE.lost, 12000, true);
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
  $('best').textContent = past.best ? `Best ${past.best.toLocaleString('en-US')}` : '';
}
const botCmd = new Commander({}), bot = { pid: 0, t: 0, words: '', half: false };
function runBot(dt) { // the title screen plays itself, out loud
  botCmd.tick(dt);
  if (!game.targetId()) return;
  if (bot.pid !== game.p.id) { bot.pid = game.p.id; bot.t = 900 + Math.random() * 500; bot.words = ''; }
  bot.t -= dt;
  if (bot.t > 0 || bot.words === 'done') return;
  if (!bot.words) {
    const m = bestMove(game); if (!m) return;
    bot.words = phraseFor(game, m);
    const [a, b] = bot.words.split(' ');
    if (b) { botCmd.feed(a); bot.t = 300; return; }
  }
  said = bot.words; botCmd.feed(bot.words, true); bot.words = 'done';
}

function begin() {
  if (voice.on && !past.warmed) return warmup();
  coach = null; $('coach').hidden = true;
  game = new Game({ voice: voice.on, pace: set.pace, after: set.after });
  start();
}
function start() {
  overAt = 0; cmd.setGame(game); view.clearFx(); theme(false); said = ''; notice = null;
  show('play'); drawPerks(); cheat();
  tell(voice.on ? 'Say a turn and a column: “spin four”' : touch ? 'Drag to move, tap to turn, flick down to drop' : 'Arrows move and turn, Space drops', 7000);
  sound.unlock(); sound.play(game.district, 1); awake(true);
}
function pause() { if (mode !== 'play') return; show('paused'); sound.halt(); awake(false); }
function resume() { if (mode !== 'paused') return; game.pace = set.pace; game.after = set.after; show('play'); sound.play(game.district, game.level); awake(true); }
function finish() {
  const g = game, record = g.score > past.best;
  if (record) { past.best = g.score; store.set('past', past); }
  $('overHead').textContent = record ? 'New best' : 'Signal lost';
  $('finalScore').textContent = g.score.toLocaleString('en-US');
  $('overText').textContent = `${g.lines} ${g.lines === 1 ? 'line' : 'lines'}, reached ${DISTRICTS[g.district]}.${g.bestFlow > 2 ? ` Longest flow ${g.bestFlow}.` : ''}${voice.on ? ' Say “again” to go back in.' : ''}`;
  show('over'); awake(false);
}

// ------------------------------------------------------------------ warm-up: four lines that teach the whole language
const STEPS = [
  { say: 'flat three', why: 'Lie it down with its left edge on 3.', type: 'L', ok: (g) => g.leftCol() === 2 && g.shape().posture !== 'tall' },
  { say: 'spin seven', why: 'Turn it once and send it to 7.', type: 'T', ok: (g) => g.leftCol() === 6 },
  { say: 'tall ten', why: 'Stand it up against the right wall.', type: 'I', ok: (g) => g.leftCol() >= 8 && g.shape().posture === 'tall' },
  { say: 'buster', why: 'Perks go off when you say their name.', type: 'S', perk: true },
];
function warmup() {
  game = new Game({ voice: true, practice: true, perks: ['buster'] });
  coach = { i: 0 };
  start(); stage();
}
function stage() {
  const s = STEPS[coach.i];
  const g = game;
  g.p = null; g.state = 'play'; g.spawn({ type: s.type, chip: -1 });
  if (s.perk) for (const y of [H - 1, H - 2]) for (let x = 0; x < COLS; x++) if (!g.board[y][x] && x !== (y % 2 ? 4 : 6)) g.board[y][x] = { t: 'OJZ'[x % 3], m: 0, chip: false };
  coachSay(`${s.why} Say`, s.say);
}
function coachSay(a, b) { $('coachText').innerHTML = ''; $('coachText').append(a); const e = document.createElement('b'); e.textContent = b; $('coachText').append(e); $('coach').hidden = false; }
function coachEvent(e) {
  const s = STEPS[coach.i];
  if (s.perk ? e.t === 'useperk' && e.id === 'buster' : e.t === 'commit' && s.ok(game)) { coach.passed = true; $('coach').hidden = true; sound.fxPlay('ok'); view.say('Got it', 5, 10, '#ffe066', 1.3); }
  else if (e.t === 'commit') { coach.missed = said; }
  if (e.t === 'spawn' && !s.perk) {
    if (coach.passed) { coach.passed = false; coach.i++; queueMicrotask(stage); }
    else if (coach.missed) { const m = coach.missed; coach.missed = ''; queueMicrotask(() => { stage(); coachSay(`It heard “${m}”. Try again, a little slower:`, s.say); }); }
  }
  if (s.perk && coach.passed && e.t === 'clear') setTimeout(endWarmup, 1300);
}
function endWarmup() { if (!coach) return; coach = null; past.warmed = true; store.set('past', past); $('coach').hidden = true; if (mode === 'play') { begin(); view.say('Here we go', 5, 10, '#ffffff', 1.4); } }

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
    b.querySelector('strong').textContent = id ? PERKS[id].name : 'Empty';
    b.querySelector('small').textContent = id ? (voice.on ? `Say “${PERKS[id].say}”` : touch ? 'Tap to use' : `Press ${'QWE'[i]}`) : 'Clear lines';
    if (id) { b.title = PERKS[id].what; b.onclick = () => perk(i); }
    box.append(b);
  }
}
function perk(i) { if (mode === 'play' && game.perks[i] && !game.usePerk(game.perks[i])) sound.fxPlay('no'); }
function cheat() {
  const rows = voice.on ? [['spin four', 'turn, go'], ['flat eight', 'lie down'], ['tall two', 'stand up'], ['six drop', 'slam it'], ['wait', 'hover']] : [['← →', 'move'], ['↑ Z', 'turn'], ['↓', 'faster'], ['Space', 'slam'], ['C', 'hold'], ['M', 'mic']];
  $('cheat').innerHTML = rows.map(([a, b]) => `<p><b>${a}</b>${b}</p>`).join('');
}
function packNote() { $('packNote').textContent = !canDevice && !canBrowser ? 'This browser can’t listen. Use Chrome, Edge or Safari for voice, or play with keys or touch.' : set.engine === 'device' && !past.pack ? 'The first time, voice play downloads a 28 MB voice pack. Your speech is then understood on this device and never sent anywhere.' : set.engine === 'device' ? 'Your voice is understood on this device and never sent anywhere.' : 'Using your browser’s dictation. You can change that in Settings.'; }
const shown = {};
const put = (id, v) => { if (shown[id] !== v) { shown[id] = v; $(id).textContent = v; } };
function panels() {
  const g = game;
  put('score', g.score.toLocaleString('en-US')); put('level', g.level); put('lines', g.lines); put('flow', g.flow); put('district', DISTRICTS[g.district]);
  $('flow').classList.toggle('hot', g.flow > 2);
  if (shown.charge !== g.charge) { shown.charge = g.charge; $('charge').style.width = g.charge + '%'; }
  const key = [g.hold?.type, g.holdUsed, g.next.map((n) => n.type).join(''), view.s, innerWidth].join();
  if (shown.prev !== key) { shown.prev = key; view.preview($('holdCv'), g.hold?.type, g.holdUsed); for (let i = 0; i < 3; i++) if ($('n' + i).clientWidth) view.preview($('n' + i), g.next[i].type); }
  // the strip: what it heard, or what to do
  const now = performance.now(), el = $('heard'), fresh = said && now - saidAt < 1500 && voice.on;
  if (notice && now > notice.until) notice = null;
  const text = fresh && !notice?.bad ? said : notice ? notice.text : voice.on ? (voice.lagged ? 'This device is struggling to keep up. Try Browser dictation in Settings.' : 'Listening') : touch ? 'Tap the mic to play by voice' : 'Press M to play by voice';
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
    const buzz = (n) => { if (set.fxmode !== 'calm') try { navigator.vibrate?.(n); } catch {} };
    if (e.t === 'clear') { sound.fxPlay(e.kind === 'buster' ? 'buster' : e.n === 4 ? 'quad' : 'clear', e); if (e.n === 4) sound.fxPlay('clear', e); buzz(e.n === 4 ? [40, 30, 90] : 25 + e.n * 12); }
    else if (e.t === 'beam') sound.fxPlay(e.call ? 'beam' : 'rotate');
    else if (e.t === 'slam' || e.t === 'boom' || e.t === 'laser') { sound.fxPlay(e.t); buzz(e.t === 'boom' ? 80 : 20); }
    else if (e.t === 'blocked') { sound.fxPlay('no'); tell('The stack is in the way there'); }
    else if (['move', 'rotate', 'lock', 'flow', 'hold', 'over'].includes(e.t)) sound.fxPlay(e.t, e);
    else if (e.t === 'useperk') { if (['freeze', 'morph', 'bomb'].includes(e.id)) sound.fxPlay(e.id); drawPerks(); if (e.id === 'freeze') view.say('Freeze', 5, 9, '#aef3ff', 1.4); if (e.id === 'bomb') tell(voice.on ? 'Armed. Say where to drop it' : 'Armed. Drop it on the pile'); }
    else if (e.t === 'perk') { sound.fxPlay('perk'); drawPerks(e.id); view.say(PERKS[e.id].name, 5, 11, '#ffe066', 1.2, 1.5); tell(`${PERKS[e.id].name}: ${PERKS[e.id].what.toLowerCase()}`, 5000); $('live').textContent = `You earned ${PERKS[e.id].name}`; }
    else if (e.t === 'perkfull') view.say('+500', 5, 11, '#ffe066', 1);
    else if (e.t === 'level') { sound.fxPlay('level'); sound.play(e.district, e.level); view.say(e.moved ? DISTRICTS[e.district] : `Level ${e.level}`, 5, 9, '#ffffff', 1.4, 1.8); $('live').textContent = `Level ${e.level}, ${DISTRICTS[e.district]}`; }
    if (e.t === 'over') sound.halt();
  }
}

// ------------------------------------------------------------------ loop
let last = performance.now(), das = null;
function tick(now) {
  requestAnimationFrame(tick);
  const raw = now - last, dt = Math.min(raw, 60); last = now;
  const live = mode === 'play' || mode === 'title' || mode === 'loading';
  if (live) {
    if (mode === 'play') { game.speaking = voice.on && (voice.loud || cmd.u.live); sound.setDuck(voice.on ? (cmd.u.live ? 0.25 : 0.55) : 1); repeat(dt); cmd.tick(dt); } else runBot(dt);
    game.update(dt);
    if (game.state === 'over' && mode !== 'play' && mode !== 'over') demoAgain(now);
  } else cmd.tick(dt);
  events();
  if (mode === 'play' && game.state === 'over') { if (!overAt) overAt = now + 1700; else if (now > overAt) { overAt = 0; finish(); } }
  view.calm = set.fxmode === 'calm';
  view.frame(mode === 'paused' ? 0 : dt, game, { loud: voice.loud });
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
$('goVoice').onclick = async () => {
  if (voice.on) return begin();
  show('loading'); const ok = await micOn();
  if (mode !== 'loading') return; // already playing with keys
  if (ok) begin(); else { show('title'); $('packNote').textContent = $('heard').textContent = notice ? notice.text : TROUBLE.mic; }
};
$('goKeys').onclick = () => { voice.stop(); begin(); };
$('loadKeys').onclick = () => begin();
$('mic').onclick = toggleMic; $('pauseBtn').onclick = pause; $('resume').onclick = resume; $('restart').onclick = begin; $('again').onclick = begin;
$('quit').onclick = $('toTitle').onclick = () => { voice.stop(); sound.halt(); packNote(); demo(); };
$('holdBtn').onclick = () => { if (mode === 'play') press('hold'); };
$('coachSkip').onclick = endWarmup;
$('full').hidden = !document.fullscreenEnabled; $('full').onclick = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {});
document.querySelectorAll('[data-open]').forEach((b) => (b.onclick = () => { const d = $(b.dataset.open); d.showModal(); d.scrollTop = 0; }));
document.querySelectorAll('[data-close]').forEach((b) => (b.onclick = () => b.closest('dialog').close()));
$('perkTable').innerHTML = Object.values(PERKS).map((p) => `<tr><th>“${p.say[0].toUpperCase() + p.say.slice(1)}”</th><td>${p.what}</td></tr>`).join('');
const form = document.querySelector('#settings form');
for (const [k, v] of Object.entries(set)) { const f = form.elements[k]; if (f) f.value = v; }
form.oninput = () => {
  const engine = set.engine; for (const k of ['pace', 'after', 'fxmode', 'engine']) set[k] = form.elements[k].value || set[k];
  set.music = +form.elements.music.value; set.fx = +form.elements.fx.value;
  store.set('settings', set); sound.setVol(set.music, set.fx); view.calm = set.fxmode === 'calm'; if (game && mode !== 'title') { game.pace = set.pace; game.after = set.after; }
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

sound.setVol(set.music, set.fx); view.calm = set.fxmode === 'calm'; packNote(); cheat(); demo();
document.fonts?.load('800 20px Tektur').then(() => {});
requestAnimationFrame(tick);
window.voxfall = { get game() { return game; }, get mode() { return mode; }, cmd, voice, view, set, past, begin, show };
