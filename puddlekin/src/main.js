import css from './style.js';
import { SKINS, SKIN_LV, layers, skinCost, worn, buySkin, wearSkin } from './skins.js';
import { skinWide } from './skindraw.js';
import { World, newSave, stats, partCost, levelCost, traitCost, TAU, hyp, clamp, spine, pushOf } from './sim.js';
import { DIETS, PARTS, WEAPONS, TRAITS, STAGES, ADV, ROLES, MOBS, slotsFor, slotType, fitOf, fits, maxLv, segCap, BODY_COST, LAND, stageInfo, WORLDS, worldOf, weakIcon, weakName, NEST, maxNest } from './data.js';
import { nestArt } from './nestart.js';
import { MACHINES, STRONG, breaks } from './water.js';
import { creature, partIcon, slotPos, hsl } from './draw.js';
import { view, resize, draw, drawMenu, onEvent, effect, clearFx, drawSplit, splitView, useView } from './render.js';
import { Duo, newDuo } from './duo.js';
import { pad, poll, menu, key, rumble, refocus, pads, menu2, buzz, GRACE } from './pad.js';
import { sfx, wake, setAudio, setMood, tune, sleep } from './audio.js';

document.head.append(Object.assign(document.createElement('style'), { textContent: css }));
const ui = document.getElementById('ui'), cv = document.getElementById('c');
const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };
const $ = (q, r = ui) => r.querySelector(q);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const num = n => n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 10000 ? (n / 1000).toFixed(1) + 'k' : Math.floor(n);
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('puddlekin.' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('puddlekin.' + k, JSON.stringify(v)); } catch { } } };
const opt = { sound: true, music: true, auto: false, rumble: true, ...store.get('opt', {}) }; setAudio(opt.sound, opt.music);
const touchy = matchMedia('(pointer: coarse)').matches;
const how = (t, k, p) => pad.on ? p() : touchy ? t : k;   // words for the way you are playing right now
// the older version of the game lives on as Classic, with its own copy of the species you had there
try { const old = localStorage.getItem('puddlekin.save'); if (old && JSON.parse(old).v === 1) { if (!localStorage.getItem('puddlekin-classic.save')) localStorage.setItem('puddlekin-classic.save', old); localStorage.setItem('puddlekin.save', JSON.stringify({ ...JSON.parse(old), v: 2 })); } } catch { }
let w = null, state = 'title', panel = null, saveT = 0, hintI = 0, hintT = 0, toastQ = [], toastT = 0;
const joy = { on: false, id: -1, x: 0, y: 0 }, aim = { on: false, id: -1, x: 1, y: 0 }, keys = {}, act = { fire: false, dash: false, hold: false, auto: false };
const rui = { joy, aim, eats: [], look: null, kidParts: {} };

const lookOf = sv => ({ hue: sv.hue, segs: sv.segs, parts: sv.body, pattern: sv.pattern, skins: worn(sv) });
function relook() { if (duo) return duoLook(w.cur); rui.look = lookOf(w.sv); rui.eats = DIETS[w.sv.diet].food; rui.kidParts = Object.fromEntries(Object.entries(w.sv.body).filter(([k]) => ['mouth', 'head', 'side0', 'tail'].includes(k)).map(([k, p]) => [k, { id: p.id, lv: 1 }])); }
let duo = null;   // two players: { seats: [...] }, see the end of this file
const save = () => { if (duo) { if (w && !w.extinct) store.set('duo', w.pack()); return; } if (w && !w.extinct) store.set('save', { ...w.sv, dna: Math.floor(w.sv.dna) }); };

// ---------- input
const onStick = x => x < innerWidth * .42;
function pdown(e) {
  if (duo) return duoPointer(e);
  pad.on = false; padHold = false;
  wake(); if (state !== 'play' || panel) return; e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch { }
  if (e.pointerType === 'mouse') { aim.touch = false; mouse(e); if (e.button === 2) act.dash = true; else { aim.on = true; aim.id = e.pointerId; act.hold = true; } return; }
  if (onStick(e.clientX) && !joy.on) Object.assign(joy, { on: true, id: e.pointerId, x0: e.clientX, y0: e.clientY, x: 0, y: 0, tx: e.clientX, ty: e.clientY, t: performance.now() });
  else if (!aim.on) { Object.assign(aim, { id: e.pointerId, x0: e.clientX, y0: e.clientY, touch: true, moved: false, on: false, tx: e.clientX, ty: e.clientY, t: performance.now() }); point(e.clientX, e.clientY); act.hold = true; }
}
// aim from your creature towards a place on the screen
function point(x, y) { const X = (w.p.x - view.x) * view.z + view.w / 2, Y = (w.p.y - view.y) * view.z + view.h / 2, d = hyp(x - X, y - Y) || 1; aim.x = (x - X) / d; aim.y = (y - Y) / d; return d; }
const mouse = e => point(e.clientX, e.clientY);
// dragging aims like a stick; even a short flick counts
function drag(e) { const dx = e.clientX - aim.x0, dy = e.clientY - aim.y0, d = hyp(dx, dy); if (d > (aim.moved ? 4 : 9)) { aim.on = aim.moved = true; aim.x = dx / d; aim.y = dy / d; } }
let padHold = false;
function pmove(e) {
  if (state !== 'play' || !w) return; if (duo) { if (e.pointerType === 'mouse') duo.mouse = [e.clientX, e.clientY]; return; }
  if (e.pointerType === 'mouse') { if (pad.on && hyp(e.movementX, e.movementY) < 3) return; pad.on = false; mouse(e); return; }
  if (e.pointerId === joy.id && joy.on) { let dx = e.clientX - joy.x0, dy = e.clientY - joy.y0; const d = hyp(dx, dy); if (d > 74) { joy.x0 += dx / d * (d - 74); joy.y0 += dy / d * (d - 74); dx *= 74 / d; dy *= 74 / d; } joy.x = clamp(dx / 52, -1, 1); joy.y = clamp(dy / 52, -1, 1); const l = hyp(joy.x, joy.y); if (l > 1) { joy.x /= l; joy.y /= l; } }
  if (e.pointerId === aim.id && aim.touch) drag(e);
}
function pup(e, cancel) {
  if (duo) { const s = duo.seats.find(s => s.dev === 'kb'); if (s && s.hold && e.button !== 2) { s.hold = false; s.fire = !cancel && !opt.auto; s.auto = false; } return; }
  if (e.pointerId === joy.id) { if (!cancel && state === 'play' && !panel && aim.id === -1 && performance.now() - joy.t < 200 && hyp(e.clientX - joy.tx, e.clientY - joy.ty) < 9) { aim.moved = false; act.fire = true; act.auto = point(e.clientX, e.clientY) < w.p.r * view.z; } joy.on = false; joy.id = -1; joy.x = joy.y = 0; }
  if (e.pointerId === aim.id) { if (!cancel && act.hold && state === 'play') { act.fire = true; act.auto = false; if (aim.touch) { drag(e); if (!aim.moved) act.auto = point(e.clientX, e.clientY) < w.p.r * view.z; } } aim.on = false; aim.id = -1; act.hold = false; }
}
cv.addEventListener('pointerdown', pdown); addEventListener('pointermove', pmove); addEventListener('pointerup', e => pup(e)); addEventListener('pointercancel', e => pup(e, true)); addEventListener('contextmenu', e => e.preventDefault());
document.addEventListener('gesturestart', e => e.preventDefault());
addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') return; wake(); if (panel && panel.join) return panel.join.key(e); pad.on = false; keys[e.code] = true; if (duo) return duoKey(e); if (state !== 'play') return; if (panel) { if (e.code === 'Escape' || e.code === 'KeyE') closePanel(); return; }
  if (e.code === 'Space') { act.dash = true; e.preventDefault(); } if (e.code === 'KeyQ') swap(); if (/^Digit[1-9]$/.test(e.code)) { const i = +e.code[5] - 1; if (i < w.st.weapons.length) { w.sv.weapon = i; sfx('click'); } } if (e.code === 'KeyE') context(); if (e.code === 'KeyB') build(); if (e.code === 'Escape' || e.code === 'KeyP') pauseMenu(); });
addEventListener('keyup', e => { keys[e.code] = false; });
const calm = () => { for (const k in keys) keys[k] = false; joy.on = aim.on = act.hold = act.fire = act.dash = false; joy.x = joy.y = 0; joy.id = aim.id = -1; };
addEventListener('blur', calm);
document.addEventListener('visibilitychange', () => { if (document.hidden) { save(); sleep(); if (state === 'play' && !panel) pauseMenu(); } else wake(); });
addEventListener('pagehide', save); addEventListener('resize', () => { resize(); if (panel && panel.redraw) panel.redraw(); if (duo) duoLayout(); }); resize();

// ---------- hud
const hud = el(`<div id="hud" hidden>
 <div class="tl"><div class="bar" title="Health"><i style="background:#ff6f86"></i><b></b></div><div class="bar" title="Growth"><i style="background:#7be07f"></i><b></b></div><div class="bar en" title="Energy"><i style="background:#8fe3ff"></i></div></div>
 <div id="goal"></div><div id="boss" hidden><span></span><div class="bar"><i></i></div></div>
 <div class="tr"><div class="pill" id="dna"></div><button id="pause" aria-label="Pause">❚❚</button></div>
 <div class="act"><span></span><button class="round" id="wep" aria-label="Change weapon"><span></span></button><button class="round" id="dash" aria-label="Dash"><i></i><span>💨<small>Dash</small></span></button></div>
 <div id="ctx"><button class="btn" id="cbtn" hidden></button><button class="btn alt sm" id="bbtn" hidden></button></div></div>`);
const toastEl = el('<div id="toast" aria-live="polite"><h2></h2><p></p></div>'); ui.append(hud, toastEl);
const H = { bars: [...hud.querySelectorAll('.tl .bar')], goal: $('#goal'), boss: $('#boss'), dna: $('#dna'), wep: $('#wep'), dash: $('#dash'), c: $('#cbtn'), b: $('#bbtn') }, memo = {};
const set = (k, v, f) => { if (memo[k] !== v) { memo[k] = v; f(v); } };
const press = (b, f) => b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); wake(); f(); });
press(H.dash, () => act.dash = true); press(H.wep, swap); $('#pause').onclick = () => pauseMenu(); H.c.onclick = context; H.b.onclick = build;
function swap() { if (w.st.weapons.length < 2) { toast('', 'Grow a weapon part at your nest to get more shots.', 2.4); return; } w.sv.weapon = (w.sv.weapon + 1) % w.st.weapons.length; sfx('click'); }
const nearPortal = () => w.portal && hyp(w.portal.x - w.p.x, w.portal.y - w.p.y) < 130;
function context() { if (nearPortal()) return next(); if (w.atNest) openNest(); }
function build() { if (w.buildNest()) { sfx('buy'); toast('New nest!', 'Your kind is safe here. Heal, hatch and evolve.'); } else sfx('no'); }
const asking = s => /^(🐢|✏️)/.test(s);   // while a question is on screen, no message may cover it
function goalText() {
  const sv = w.sv;
  const z = w.adv.find(a => a.puzzle && !a.done && hyp(a.x - w.p.x, a.y - w.p.y) < 330); if (z && z.type === 'quiz' && z.q) return z.reveal > 0 ? '✏️ Not quite. Here is how it works' : '🐢 Swim into the right answer'; if (z) return '🧩 ' + { simon: z.mode === 'play' ? 'Touch the shells in the same order' : 'Watch and listen…', lights: 'Light all five lilies', pearls: 'Push each pearl to its matching shape', pop: 'Shoot the bubbles, smallest first', quiz: z.reveal > 0 ? 'Not quite. Here is how it works' : 'Swim into the right answer', chest: z.mul ? `Light pearls that multiply to ${z.goal}` : `Light pearls that add up to ${z.goal}`, order: 'Shoot the numbers, smallest first' }[z.type];
  if (w.raid) return '🚨 Raiders! Defend your nest';
  if (w.portal) return '🌀 Swim into the current to move on';
  if (sv.growth >= 1) return `👑 Beat ${w.boss ? w.boss.n : ''}`; const s = w.mobs.find(m => m.stalker); if (s) return `⚠️ A giant ${s.n} is hunting you`;
  const a = w.adv.find(a => a.seen && !a.done && !a.puzzle); if (a) { if (a.type === 'babies') return `🐣 Babies home: ${a.list.filter(b => b.st === 2).length}/${a.list.length}`; if (a.type === 'rings' && a.st) return `⭕ Ring ${a.st}/8 · ${Math.max(0, a.t).toFixed(1)}s`; if (['trapped', 'guard'].includes(a.type) && hyp(a.x - w.p.x, a.y - w.p.y) < 600) return `${ADV[a.type].icon} Left to beat: ${a.left ?? a.list.length}`; }
  const f = DIETS[sv.diet].food; return `${f.length > 1 ? '🍱 Eat everything' : f[0] === 'plant' ? '🌿 Eat plants' : '🍖 Eat meat'} to grow`;
}
let swept = 0;
function strongTip(dt) { // once in each world: what to spend DNA on when the water is stronger than you
  const k = 'swept' + worldOf(w.sv.stage); if (w.sv.stage < 4 || w.sv.tips?.[k] || w.st.grip >= 1.5 || w.p.safe) return; swept = w.p.flow > w.st.speed * .42 ? swept + dt : 0; if (swept < 1.5) return; swept = 0; (w.sv.tips ||= {})[k] = 1;
  toast('This current is strong!', w.sv.stage > 10 ? 'Turtle Flippers, a faster body or the Current Rider instinct help you fight it.' : 'Little Legs, faster fins or the Current Rider instinct help you fight it.', 5);
}
function weakHelp(cur) { // near an animal whose weakness you know, point at the weapon for it
  let b = null, bd = 420; for (const m of w.mobs) if (m.weak && w.sv.known?.[m.key] && WEAPONS[m.weak]) { const d = hyp(m.x - w.p.x, m.y - w.p.y) - m.r; if (d < bd) { bd = d; b = m; } } return b && b.weak !== cur && w.st.weapons.find(x => x.id === b.weak);
}
function hudStep() {
  const p = w.p, st = w.st, sv = w.sv, bar = (i, v, t) => { set('b' + i, Math.round(v * 200), x => H.bars[i].firstChild.style.transform = `scaleX(${clamp(x / 200, 0, 1)})`); if (t !== undefined) set('t' + i, t, x => H.bars[i].lastChild.textContent = x); };
  bar(0, p.hp / st.maxHp, `${Math.max(0, Math.ceil(p.hp))} / ${st.maxHp}${p.sh > 0 ? ` 🫧${Math.ceil(p.sh)}` : ''}`); bar(1, sv.growth, sv.growth >= 1 ? 'Fully grown!' : `Growth ${Math.floor(sv.growth * 100)}%`); bar(2, p.en / st.maxEn);
  set('dna', num(sv.dna) + '|' + w.kin.length + '/' + st.broodMax, x => { const [a, b] = x.split('|'); H.dna.innerHTML = `🧬 ${a} <small>&nbsp;🥚 ${b}</small>`; });
  set('goal', goalText(), x => { H.goal.textContent = x; toastEl.classList.toggle('mute', asking(x)); });
  const W = st.weapons[sv.weapon] || st.weapons[0]; set('wep', W.id + st.weapons.length + '/' + W.n, () => H.wep.firstChild.innerHTML = `${WEAPONS[W.id].icon}<small>${WEAPONS[W.id].n}${W.n > 1 ? ' ×' + W.n : ''}</small>`);
  const mc = w.mach.filter(m => hyp(m.x - p.x, m.y - p.y) < 470).sort((a, b) => hyp(a.x - p.x, a.y - p.y) - hyp(b.x - p.x, b.y - p.y))[0], need = mc && !breaks(W.id, mc.kind) && st.weapons.find(x => breaks(x.id, mc.kind)) || !mc && weakHelp(W.id); set('need', need ? need.id : '', x => { H.wep.classList.toggle('need', !!x); if (x) H.wep.dataset.need = WEAPONS[x].icon; });
  set('dash', Math.round(clamp(p.dashCd / st.dashCd, 0, 1) * 30), x => H.dash.firstChild.style.transform = `scaleY(${x / 30})`);
  const b = w.boss && w.boss.awake > 0 ? w.boss : null; set('boss', b ? Math.ceil(b.hp / b.maxHp * 200) : -1, x => { H.boss.hidden = x < 0; if (b) { H.boss.firstChild.textContent = sv.growth < 1 ? `${b.n} is too big for you. Swim away!` : `${b.n}, ${b.title}`; H.boss.lastChild.firstChild.style.transform = `scaleX(${x / 200})`; } });
  const pk = pad.on ? pad.kind : ''; set('pk', pk, () => { for (const [e, k] of [[H.wep, 'y'], [H.dash, 'a'], [$('#pause'), 'st'], [H.c, 'x'], [H.b, 'up']]) if (pk) e.dataset.key = k === 'up' ? '▲' : key(k); else delete e.dataset.key; });
  set('ctx', nearPortal() ? 'p' : w.atNest ? 'n' : '', x => { H.c.hidden = !x; H.c.textContent = x === 'p' ? '🌀 Swim on' : '🏠 Open nest'; });
  const c = w.nestCost(); set('bld', w.canBuild() && sv.dna >= c && !b && !w.atNest ? c : 0, x => { H.b.hidden = !x; H.b.textContent = `🏠 Build nest (${x})`; });
}
function toast(h, p = '', t = 3.2) { if (duo) return duoToast(h, p, t); toastQ.push({ h, p, t }); if (toastQ.length > 3) toastQ.splice(0, toastQ.length - 3); }
function toastStep(dt) { toastT -= dt; if (toastT <= 0) { const n = toastQ.shift(); if (n) { $('h2', toastEl).textContent = n.h; $('p', toastEl).textContent = n.p; toastEl.style.opacity = 1; toastT = n.t; } else { toastEl.style.opacity = 0; toastT = .1; } } }

// ---------- first steps
const HINTS = [
  [() => how('Slide your left thumb to swim', 'Swim with W A S D or the arrow keys', () => 'Swim with the left stick'), () => hyp(w.p.vx, w.p.vy) > 90],
  [() => `Eat ${{ herb: 'the green plants', carn: 'the red meat', omni: 'green plants and red meat' }[w.sv.diet]} to grow${{ herb: '. Red meat gives you nothing', carn: '. Green plants give you nothing', omni: '' }[w.sv.diet]}`, () => w.sv.eaten >= 4],
  [() => how('Tap where you want to shoot. Or drag your right thumb to aim, and hold for a big shot!', 'Aim with the mouse. Click to shoot, hold for a big shot!', () => `Aim with the right stick and press ${key('rt')} to shoot. Hold it for a big shot!`), () => w.sv.kills >= 1],
  [() => how('Tap 💨 to dash away from danger', 'Press Space to dash away from danger', () => `Press ${key('a')} to dash away from danger`), () => w.dashed],
  [() => 'Swim home 🏠 and open your nest to grow new body parts', () => w.opened, () => w.sv.dna >= 14],
  [() => 'Follow the ❓ to find an adventure', () => w.adv.some(a => a.seen)],
];
function hintStep(dt) { if (w.sv.stage > 1 || hintI >= HINTS.length) return; const [txt, done, when] = HINTS[hintI]; if (done()) { hintI++; hintT = 1.5; toastT = Math.min(toastT, .4); return; } hintT -= dt; if (hintT <= 0 && !toastQ.length && toastT <= .1 && (!when || when())) { toast('', txt(), 5); hintT = 7; } }

// ---------- what happens in the water
function events() {
  for (const e of w.ev) {
    if (duo) { as(e.pi || 0); if (duoEvent(e)) continue; }
    onEvent(e, w); const d = e.x !== undefined ? hyp(e.x - w.p.x, e.y - w.p.y) : 0, v = d > 900 ? 0 : 1 - d / 1100;
    if (e.t === 'note') sfx('note' + e.i); else if (e.t === 'fire') sfx(WEAPONS[e.w].line ? 'beam' : e.w === 'spit' ? 'fire' : e.w === 'ink' ? 'goo' : e.w === 'sonic' ? 'dash' : e.w); else if (v > 0) sfx({ stalker: 'bosswind', grown: 'grown', adv: 'ring', babyhome: 'baby', nestdown: 'die', nestup: 'nest', raidwon: 'advdone', reborn: 'hatch', deliver: 'baby', puff: 'boom', nesthit: 'bite', kindead: 'die', ringfail: 'no' }[e.t] || e.t, v);
    if (e.t === 'dash') w.dashed = true; if (e.t === 'phoenix') toast('Your Phoenix Skin saved you!', 'It needs a while before it can do that again.', 3);
    if (duo) duoRumble(e); else if (opt.rumble && pad.on) { if (e.t === 'ouch') rumble(.7, .5, 180); else if (e.t === 'fire' && e.c > .9) rumble(.25, .5, 110); else if (e.t === 'bossdead' || e.t === 'die') rumble(1, 1, 500); else if (e.t === 'grown') rumble(.4, .7, 260); }
    if (e.t === 'grown') toast('Fully grown!', `Now you are big enough to fight ${w.boss ? w.boss.n : 'anything'}. Follow the 👑`, 4.5);
    if (e.t === 'stalker') toast(`A giant ${e.n}!`, 'It has noticed how tasty you look. Fight it or hide in the kelp.', 3.6);
    if (e.t === 'yuck' && !(w.yuckTold > w.t)) { w.yuckN = (w.yuckN || 0) + 1; w.yuckTold = w.t + 25 * w.yuckN; const carn = w.sv.diet === 'carn'; toastT = Math.min(toastT, .1); (duo ? x => duoToast(x.h, x.p, x.t) : x => toastQ.unshift(x))({ h: carn ? "Carnivores can't eat plants" : "Herbivores can't eat meat", p: `No DNA and no growth from that. Look for the ${carn ? 'red meat 🍖' : 'green plants 🌿'}, or grow a different mouth.`, t: 3.8 }); }
    if (e.t === 'machine') { const T = w.sv.tips ||= {}; if (!T[e.kind]) { T[e.kind] = 1; const M = MACHINES[e.kind], W = WEAPONS[M.weak], part = Object.values(PARTS).find(p => p.w === M.weak); toast(M.n, `${M.d} Break it with ${W.icon} ${W.n}: ${/s$/.test(W.n) ? 'they' : 'it'} ${M.why}.${w.st.weapons.some(x => x.id === M.weak) ? '' : ` Grow a ${part.n} at your nest.`}`, 6); if (!T.lamp) { T.lamp = 1; toast('', 'Any weapon can stop a machine for a while. Aim for its red lamp.', 3.6); } } }
    if (e.t === 'coralgift') { const T = w.sv.tips ||= {}; if (!T.coral) { T.coral = 1; toast('Rainbow coral', 'It catches tiny crumbs from the water. When it glows it is full, and it shares.', 4); } }
    if (e.t === 'strawclonk') { const T = w.sv.tips ||= {}; if (!T.straw) { T.straw = 1; toast('', 'Robots have no juice. Use your weapons on them.', 3); } }
    if (e.t === 'machbreak') toast(`${MACHINES[e.kind].n} destroyed!`, 'The water is calmer here now. Grab the DNA!', 2.8);
    if (e.t === 'adv') toast(e.a.n || ADV[e.a.type].n, e.a.d || ADV[e.a.type].d, 4.2);
    if (e.t === 'newbeast') toast(`${MOBS[e.id].metal ? 'New robot' : 'New animal'}: ${MOBS[e.id].n}`, `${MOBS[e.id].hint} Find its weakness!`, 4.4);
    if (e.t === 'weakfound') toast('', `${e.n}: weak to ${weakIcon(e.weak)} ${weakName(e.weak)}. It is in your book now.`, 3.2);
    if (e.t === 'puzdone') toast('Puzzle solved!', `+${num(e.v)} DNA`, 3);
    if (e.t === 'grown' && w.boss?.look.hint) toast('', w.boss.look.hint, 4);
    if (e.t === 'advdone') toast('Adventure complete!', '', 2);
    if (e.t === 'part') { toast(`New part: ${PARTS[e.id].n}`, PARTS[e.id].d + ' Add it at your nest.', 4); }
    if (e.t === 'raid') toast('Raiders are coming!', 'Follow the 🚨 and protect your nest.', 3.4);
    if (e.t === 'raidwon') toast('The nest is safe!', 'They ran away and dropped their DNA.', 2.6);
    if (e.t === 'nestdown') toast('Your nest popped!', 'It will grow back in a little while.', 3);
    if (e.t === 'bossdead') toast(`${e.n} is beaten!`, 'A current opened up. It leads to bigger water.', 4.5);
    if (e.t === 'reborn') toast('You were eaten…', `but your young carry on! ${e.left ? `${e.left} young left.` : 'No young left. Hatch some more!'}`, 4);
    if (e.t === 'kindead') toast('', `A ${ROLES[e.role].n.toLowerCase()} was lost.`, 1.8);
    if (e.t === 'ringfail') toast('', 'Too slow! Start again at ring 1.', 2);
    if (e.t === 'extinct' && !w.gone) { w.gone = 1; const W = w; setTimeout(() => { W.gone = 0; if (w === W && w.extinct) extinctPanel(); }, 1100); }
  }
  w.ev.length = 0;
}
function begin(sv, fresh) { if (duo) endDuo(); w = new World(sv); w.p.hp = w.st.maxHp; relook(); state = 'play'; closePanel(true); hud.hidden = false; for (const k in memo) delete memo[k]; clearFx(); toastQ = []; toastT = 0; hintI = 0; hintT = fresh ? 3 : 1; enter(); save(); }
function enter() { if (duo) for (const i of [1, 0]) { as(i); view.intro = 1; view.x = w.p.x; view.y = w.p.y; } view.intro = 1; view.x = w.p.x; view.y = w.p.y; setMood(w.sv.stage, false); const W = worldOf(w.sv.stage); if (W && WORLDS[W].from === w.sv.stage) toast(`World ${W + 1}: ${WORLDS[W].n}`, W === 1 ? 'Much bigger water. Some animals here are tough until you find what they hate.' : 'The biggest water there is. Everybody here has a weakness. Find it!', 5); toast(w.S.n, w.S.sub, 3); if (w.sv.stage > 1) { const news = Object.values(PARTS).filter(p => p.t === w.sv.stage && !p.rare).map(p => p.n); if (news.length) toast('New body parts!', news.join(', '), 3.4); const sk = Object.values(SKINS).filter(s => s.t === w.sv.stage).map(s => s.n), more = layers(w.sv.stage) > layers(w.sv.stage - 1); if (sk.length || more) toast(w.sv.stage === 6 ? 'New: protective membranes!' : sk.length ? 'New membrane!' : 'One more membrane!', `${sk.length ? sk.join(', ') + '. ' : ''}${w.sv.stage === 6 ? 'Grow one at your nest, on top of your body.' : more ? `You can wear ${layers(w.sv.stage)} at once now.` : ''}`, 4.4); } }
function next() {
  const was = w.sv.stage; if (!w.advance()) return; relook(); clearFx(); save(); sfx('grown');
  if (was === LAND && !w.sv.landed) { w.sv.landed = true; save(); landPanel(); } else if (was === WORLDS[1].to) oceanPanel(); else if (was === STAGES.length) legendPanel(); else enter();
}

// ---------- panels
const openMain = (n, o) => openPanel(n, o), closeMain = q => closePanel(q);
function openPanel(node, o = {}) { closePanel(true); calm(); panel = { node, t0: performance.now(), ...o }; ui.append(node); hud.hidden = true; if (duo) { duoHide(true); duo.seats.forEach(s => s.hold = false); } toastEl.style.opacity = 0; if (o.redraw) requestAnimationFrame(o.redraw); return node; }
function closePanel(quiet) { if (!panel) return; const p = panel; panel = null; p.node.remove(); if (duo) duoHide(false); else if (state === 'play') hud.hidden = false; if (!quiet) { sfx('click'); p.onclose && p.onclose(); } for (const k in memo) delete memo[k]; }
const canvasFor = (c, f, W, H) => { const d = Math.min(devicePixelRatio || 1, 2), b = c.getBoundingClientRect(), ww = W || b.width, hh = H || b.height; if (c.width !== Math.round(ww * d) || c.height !== Math.round(hh * d)) { c.width = Math.round(ww * d); c.height = Math.round(hh * d); } const g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, ww, hh); f(g, ww, hh); };
const posed = (look, x, y, a, r) => { const e = { x, y, a, seed: 2 }; spine(e, look.segs, r); return e; };
const stageName = s => stageInfo(s).n;

const NAMES = ['Bloop', 'Wobbles', 'Squidgit', 'Pip', 'Noodle', 'Blip', 'Mossy', 'Gub', 'Tiddle', 'Zuzu'];
let crew = [];
const DECK = /linux/i.test(navigator.platform + navigator.userAgent) && !/android/i.test(navigator.userAgent) && Math.min(screen.width, screen.height) <= 800 && Math.max(screen.width, screen.height) <= 1280;   // the size of a Steam Deck screen
function title() {
  if (duo) endDuo(); state = 'title'; w = null; closePanel(true); hud.hidden = true; toastQ = []; toastEl.style.opacity = 0;
  crew = Array.from({ length: 7 }, (_, i) => ({ x: Math.random() * view.w, y: Math.random() * view.h, a: Math.random() * TAU, v: 20 + Math.random() * 25, r: 18 + i * 5, seed: i * 9, look: [MOBS.zoomlet, MOBS.wigglet, MOBS.dartle, MOBS.emberfin, MOBS.frostling, MOBS.gooper].map(m => ({ ...m.look, angry: 0 }))[i % 6] }));
  const sv = store.get('save', null), n = el(`<div class="panel" style="background:#06233b70"><div class="center scroll"><h1>Puddlekin</h1><p class="lede">You are one tiny cell in one drop of water. Eat, evolve, raise a family, and grow into a real animal.</p><div class="row" style="flex-direction:column">${sv ? `<button class="btn" id="go">Continue: ${esc(sv.name)}, ${esc(stageName(sv.stage))}</button><button class="btn alt sm" id="new">Start a new species</button>` : '<button class="btn" id="new">Play</button>'}<button class="btn alt sm" id="two">👥 Two players</button></div>${DECK && !pad.seen ? '<p class="lede" id="deck" style="font-size:15px;margin-top:16px">🎮 <b>On a Steam Deck?</b> Press any button to start using the controls. If nothing happens, set the controller layout for this browser to “Gamepad” in Steam.</p>' : ''}</div></div>`);
  openPanel(n, { tick: () => { if (pad.seen) $('#deck', n)?.remove(); } }); if (sv) $('#go', n).onclick = () => { wake(); begin(sv); }; $('#new', n).onclick = () => { wake(); create(!!sv); }; $('#two', n).onclick = () => { wake(); twoPlayers(); };
}
function create(had) {
  let diet = 'herb', mode = 1;
  const n = el(`<div class="panel"><div class="center scroll"><h2 style="margin:4px 0;font-size:28px">What will you eat?</h2><div class="cards">${Object.entries(DIETS).map(([k, d]) => `<button class="card" data-d="${k}" aria-pressed="${k === diet}"><canvas></canvas><b>${d.icon} ${d.n}</b>${d.d}</button>`).join('')}</div><p class="lede" style="font-size:14px;margin:0 auto 10px">You can change your diet later by growing another mouth.</p>
  <div class="row"><label for="nm">Name your species</label><input type="text" id="nm" maxlength="14" autocomplete="off" value="${NAMES[Math.random() * NAMES.length | 0]}"></div>
  <div class="row" style="margin:12px 0"><div class="seg" role="group" aria-label="Difficulty">${['Relaxed', 'Normal', 'Wild'].map((x, i) => `<button data-m="${i}" aria-pressed="${i === mode}">${x}</button>`).join('')}</div></div>
  ${had ? '<p class="lede" style="font-size:14px">This replaces your saved species.</p>' : ''}<div class="row"><button class="btn alt" id="bk">Back</button><button class="btn" id="st">Dive in!</button></div></div></div>`);
  openPanel(n, { back: title, first: '.card[aria-pressed=true]', tick: t => n.querySelectorAll('.card').forEach(c => canvasFor($('canvas', c), (g, W, H) => { const d = DIETS[c.dataset.d], look = { hue: d.hue, segs: 1, parts: { ...d.start } }; creature(g, posed(look, W / 2, H / 2, -.4, H * .27), look, H * .27, t); })) });
  n.querySelectorAll('.card').forEach(c => c.onclick = () => { diet = c.dataset.d; sfx('click'); n.querySelectorAll('.card').forEach(x => x.setAttribute('aria-pressed', x === c)); });
  n.querySelectorAll('[data-m]').forEach(c => c.onclick = () => { mode = +c.dataset.m; sfx('click'); n.querySelectorAll('[data-m]').forEach(x => x.setAttribute('aria-pressed', x === c)); });
  $('#bk', n).onclick = title; $('#st', n).onclick = () => begin(newSave($('#nm', n).value.trim() || 'Bloop', diet, mode), true);
}
function pauseMenu() {
  if (panel || state !== 'play' || w.extinct) return; save();
  const n = el(`<div class="panel"><div class="center scroll" style="width:min(100%,420px)"><h2 style="font-size:32px;margin:0 0 6px">Paused</h2><p class="lede">${esc(w.sv.name)} · ${WORLDS[worldOf(w.sv.stage)].n} ${w.sv.stage > STAGES.length ? '' : `${w.sv.stage - WORLDS[worldOf(w.sv.stage)].from + 1} of ${WORLDS[worldOf(w.sv.stage)].to - WORLDS[worldOf(w.sv.stage)].from + 1}`} · ${esc(w.S.n)} · ${Math.floor(w.sv.time / 60)} min</p><div class="row" style="flex-direction:column;align-items:stretch"><button class="btn" id="r">Keep swimming</button><button class="btn alt sm" data-o="sound"></button><button class="btn alt sm" data-o="music"></button><button class="btn alt sm" data-o="auto"></button>${pad.seen ? '<button class="btn alt sm" data-o="rumble"></button>' : ''}<button class="btn alt sm" id="q">Save and quit to title</button></div><p class="lede" style="font-size:14px">${how('Left thumb swims. Drag the right thumb to aim and let go to shoot. A quick tap shoots right where you tap.', 'WASD to swim, mouse to aim, click to shoot, hold for a big shot, Space to dash, Q to change weapon, E for the nest, B to build one.', () => `Left stick swims, right stick aims. ${key('rt')} shoots, hold it for a big shot. ${key('a')} or ${key('lt')} dashes, ${key('y')} or ${key('rb')} changes weapon, ${key('x')} opens the nest or swims on, D-pad up builds a nest.`)} Kelp hides you.</p></div></div>`);
  const lab = () => n.querySelectorAll('[data-o]').forEach(b => b.textContent = { sound: 'Sounds', music: 'Music', auto: 'Keep shooting while aiming', rumble: 'Controller rumble' }[b.dataset.o] + (opt[b.dataset.o] ? ': on' : ': off')); lab();
  n.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { opt[b.dataset.o] = !opt[b.dataset.o]; store.set('opt', opt); setAudio(opt.sound, opt.music); lab(); sfx('click'); });
  openPanel(n, { back: () => closePanel(), pause: 1 }); $('#r', n).onclick = () => closePanel(); $('#q', n).onclick = title;
}
function story(h, txt, btns, scene) { const n = el(`<div class="panel" style="background:#06233b99"><div class="center scroll"><canvas style="width:100%;height:min(34vh,260px);display:block"></canvas><h2 style="font-size:clamp(28px,7vw,46px);margin:6px 0 2px">${h}</h2><p class="lede">${txt}</p><div class="row">${btns.map((b, i) => `<button class="btn ${i ? 'alt' : ''}" data-i="${i}">${b[0]}</button>`).join('')}</div></div></div>`); openPanel(n, { tick: t => canvasFor($('canvas', n), (g, W, H) => scene(g, W, H, t)) }); n.querySelectorAll('[data-i]').forEach(b => b.onclick = btns[b.dataset.i][1]); }
const me = (g, W, H, t, y = .55, k = .17) => { if (duo) { for (const i of [0, 1]) { const look = duo.seats[i].rui.look, r = H * k * .85, e = posed(look, W * (.36 + i * .28), H * y + Math.sin(t * 2 + i) * 4, 0, r); creature(g, e, look, r, t); } return; } const look = lookOf(w.sv), r = H * k, e = posed(look, W / 2 + r * (look.segs - 1) * .35, H * y + Math.sin(t * 2) * 4, 0, r); creature(g, e, look, r, t); };
const facts = () => `Minutes: ${Math.floor(w.sv.time / 60)} · Creatures beaten: ${w.sv.kills} · Adventures: ${w.sv.advDone} · Times eaten: ${w.sv.deaths}`;
function extinctPanel() { const name = esc(w.sv.name); story('The last one is gone…', `But look! In the mud, two forgotten eggs of the ${name} are wobbling. Your body design is safe.`, [['Hatch and try again', () => { w.restart(); relook(); clearFx(); closePanel(); enter(); save(); }], ['Quit to title', title]], (g, W, H, t) => { for (const s of [-1, 1]) { g.save(); g.translate(W / 2 + s * 44, H * .62); g.rotate(Math.sin(t * 5 + s) * .14); g.beginPath(); g.ellipse(0, 0, 30, 40, 0, 0, TAU); g.fillStyle = hsl(w.sv.hue, 70, 82); g.fill(); g.lineWidth = 5; g.strokeStyle = hsl(w.sv.hue, 50, 40); g.stroke(); for (const [x, y] of [[-9, -10], [10, 4], [-4, 16]]) { g.beginPath(); g.arc(x, y, 6, 0, TAU); g.fillStyle = hsl(w.sv.hue + 30, 70, 62); g.fill(); } g.restore(); } }); }
function landPanel() { sfx('part'); story('You are out of the puddle!', `The ${esc(w.sv.name)} crawl onto land. From one tiny cell to a real animal!<br><b>${facts()}</b><br><br>And behind the grass there is a lake. A really, really big one…`, [['Jump into the lake', () => { closePanel(); enter(); }], ['Save and rest', title]], (g, W, H, t) => { g.fillStyle = '#8fdcff'; g.beginPath(); g.roundRect(0, 0, W, H, 18); g.fill(); g.save(); g.clip(); g.beginPath(); g.arc(W * .8, H * .24, H * .13, 0, TAU); g.fillStyle = '#fff3a8'; g.fill(); g.fillStyle = '#2f8fb8'; g.fillRect(0, H * .5, W * .4 + Math.sin(t) * 8, H); g.fillStyle = '#ffe1a0'; g.beginPath(); g.moveTo(W * .2, H); g.quadraticCurveTo(W * .35, H * .55, W, H * .5); g.lineTo(W, H); g.fill(); me(g, W, H, t, .62, .14); g.restore(); }); }
function oceanPanel() { sfx('part'); story('The river is calling!', `Grandmother Deep smiles and opens the way. A river carries the ${esc(w.sv.name)} down and down, until the water tastes salty.<br><b>${facts()}</b><br><br>There is no other side. This is the ocean.`, [['Swim into the ocean', () => { closePanel(); enter(); }], ['Save and rest', title]], (g, W, H, t) => { g.beginPath(); g.roundRect(0, 0, W, H, 18); g.save(); g.clip(); const G = g.createLinearGradient(0, 0, 0, H); G.addColorStop(0, '#ffcf9a'); G.addColorStop(.5, '#ff9ab0'); g.fillStyle = G; g.fillRect(0, 0, W, H); g.beginPath(); g.arc(W * .5, H * .46, H * .2, 0, TAU); g.fillStyle = '#fff1b8'; g.fill(); for (let i = 0; i < 5; i++) { g.fillStyle = hsl(205 + i * 5, 68, 56 - i * 7); g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 12) g.lineTo(x, H * (.48 + i * .11) + Math.sin(x * .016 + t * (1.4 - i * .15) + i * 2) * 7); g.lineTo(W, H); g.fill(); if (i === 2) me(g, W, H, t, .62, .13); } g.restore(); }); }
function legendPanel() { sfx('part'); story('You are a legend!', `The ocean herself bows to the ${esc(w.sv.name)}. Every water knows your name.<br><b>${facts()}</b><br><br>The Endless Tides are open now. They never stop getting harder.`, [['Ride the Endless Tides', () => { closePanel(); enter(); }], ['Save and rest', title]], (g, W, H, t) => { for (let i = 0; i < 26; i++) { const a = i * 2.4 + t * .2, r = (i / 26) * W * .5; g.beginPath(); g.arc(W / 2 + Math.cos(a) * r, H / 2 + Math.sin(a) * r * .4, 2 + i % 3, 0, TAU); g.fillStyle = hsl(i * 40, 95, 78); g.fill(); } me(g, W, H, t); }); }

// ---------- the nest
const TABS = [['body', '🧬 Body'], ['family', '🥚 Family'], ['skin', '🫧 Membranes'], ['nest', '🏠 Nest'], ['mind', '✨ Instincts'], ['book', '📖 Animals'], ['looks', '🎨 Looks']];
let tab = 'body', slot = 'mouth';
function openNest() {
  const D = duo && duo.seats[w.cur], openPanel = D ? (n, o) => seatPanel(D, n, o) : openMain, closePanel = D ? () => closeSeat(D) : closeMain; if (!w.atNest) return; w.opened = true; const was = w.sv.diet; sfx('click');
  const n = el(`<div class="panel"><div class="nh"><div class="tabs" role="tablist">${TABS.map(([k, t]) => `<button class="tab" role="tab" data-t="${k}">${t}</button>`).join('')}</div><div class="pill"></div><button class="btn sm" id="x">Swim! 🌊</button></div><div class="nb"><div class="pv"><canvas></canvas><button class="btn sm grow"></button><div class="hint"></div></div><div class="list scroll"></div></div></div>`);
  const hint = $('.hint', n), c = $('.pv canvas', n), list = $('.list', n), growB = $('.grow', n); let marks = [], seenD = Math.floor(w.sv.dna), seenT = 0;   // a friend can earn DNA for you while you shop
  const paint = t => canvasFor(c, (g, W, H) => {
    if (tab === 'nest') { const N = w.atNest || w.nests[0], k = Math.min(W, H) / (N.r * 2 + 40); g.save(); g.translate(W / 2, H / 2); g.scale(k, k); nestArt(g, { lv: N.lv, r: N.r, up: true, q: 1, eggs: 3 }, t, { ...w.look(), hue: w.sv.hue, look: lookOf(w.sv) }); g.restore(); return; }
    const look = lookOf(w.sv), port = H > W * .9, len = 1 + (look.segs - 1) * .86, sip = look.parts.mouth?.id === 'straw' ? .9 : 0, r = Math.min((port ? H : W) * .84 / (len * 1.02 + 2.4 + sip * .9 + skinWide(look.skins.length)), Math.min(W, H) * .2), a = port ? -Math.PI / 2 : 0, off = r * (len - 1) * .5 - r * sip * 1.6;
    const e = posed(look, W / 2 + Math.cos(a) * off * .5, H / 2 + Math.sin(a) * off * .5, a, r); creature(g, e, look, r, t); marks = [];
    if (tab !== 'body') return;
    for (const s of slotsFor(look.segs)) for (const k of slotType(s) === 'side' ? [1, -1] : [1]) { const q = slotPos(e.sp, s, k), out = { mouth: .75, tail: .9, side: .62, head: 0, back: 0 }[slotType(s)], x = q.x + Math.cos(q.a) * r * out, y = q.y + Math.sin(q.a) * r * out, on = s === slot, has = w.sv.body[s]; g.beginPath(); g.arc(x, y, on ? 15 + Math.sin(t * 6) * 1.5 : 11, 0, TAU); g.fillStyle = on ? 'rgba(255,215,94,.4)' : has ? 'rgba(255,255,255,.12)' : 'rgba(255,255,255,.28)'; g.fill(); g.lineWidth = on ? 4 : 2.5; g.strokeStyle = on ? '#ffd75e' : '#ffffffb0'; g.stroke(); if (!has) { g.fillStyle = '#fff'; g.font = '700 17px Fredoka'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('+', x, y + 1); } marks.push({ s, x, y }); const b = holder.querySelector(`[data-s="${s}:${k}"]`); if (b) { b.style.left = x + 'px'; b.style.top = y + 'px'; } }
  });
  c.addEventListener('pointerdown', e => { if (tab !== 'body') return; const b = c.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; const m = marks.map(m => [hyp(m.x - x, m.y - y), m]).sort((a, b) => a[0] - b[0])[0]; if (m && m[0] < 60) { slot = m[1].s; sfx('click'); fill(true); } });
  // the same circles as real buttons, so a controller can move over the body and pick a spot
  const holder = $('.pv', n), cp = () => D ? D.panel : panel, BODY = '.spot.on, .list .btn', LIST = '.list .btn';
  const goTo = where => { const P = cp(); if (where === LIST && ![...list.querySelectorAll('.btn')].some(b => !b.disabled)) { sfx('no'); return; } P.first = where; if (D) { D.menu.cur?.classList.remove('hl'); D.menu.cur = D.menu.last = null; } else refocus(); };
  const spots = () => { const want = tab === 'body' ? slotsFor(w.sv.segs).flatMap(s => slotType(s) === 'side' ? [s + ':1', s + ':-1'] : [s + ':1']) : [], have = [...holder.querySelectorAll('.spot')]; if (have.map(b => b.dataset.s).join() !== want.join()) { have.forEach(b => b.remove()); for (const k of want) { const s = k.split(':')[0], b = el(`<button class="spot" tabindex="-1" data-s="${k}" aria-label="${s}"></button>`); b.addEventListener('hl', () => { if (slot !== s) { slot = s; sfx('click', .6); fill(true); } }); b.onclick = () => { slot = s; sfx('click'); fill(true); goTo(LIST); }; holder.append(b); } } let one = 0; holder.querySelectorAll('.spot').forEach(b => { b.classList.toggle('on', b.dataset.s.split(':')[0] === slot && !one++); }); };
  const stackText = id => { // what one more of this weapon, grown right here, would do
    const sv = w.sv, P = PARTS[id], now = w.st.weapons.find(x => x.id === P.w); if (!now) return ''; const then = stats({ ...sv, body: { ...sv.body, [slot]: { id, lv: 1, paid: 0 } } }, sv.stage).weapons.find(x => x.id === P.w); return then.n > now.n ? ` <b>One more here: damage x${now.m.toFixed(1)} → x${then.m.toFixed(1)}.</b>` : ''; };
  const did = ok => { sfx(ok ? 'buy' : 'no'); if (ok) { relook(); save(); fill(); } };
  const grew = (id, ok) => { const x = ok && PARTS[id].w && w.st.weapons.find(x => x.id === PARTS[id].w); if (x && x.n > 1) { const T = w.sv.tips ||= {}; if (!T.stack) { T.stack = 1; toast('Your weapons stack!', `${x.n} × ${WEAPONS[x.id].n} fire together as one shot with x${x.m.toFixed(1)} damage. The weapon button shows ×${x.n}.`, 6); } } return ok; };
  const icons = () => list.querySelectorAll('canvas[data-p]').forEach(q => canvasFor(q, g => partIcon(g, q.dataset.p, PARTS[q.dataset.p].slot, 58, w.sv.hue), 58, 58));
  function fill(top) {
    const sv = w.sv, y = list.scrollTop; n.querySelectorAll('.tab').forEach(t => { t.setAttribute('aria-selected', t.dataset.t === tab); if (t.dataset.t === tab && top) t.scrollIntoView({ block: 'nearest', inline: 'center' }); }); $('.pill', n).textContent = `🧬 ${num(sv.dna)}`; list.innerHTML = '';
    const SL = { mouth: 'Mouth', head: 'Head', side: 'Side', back: 'Back', tail: 'Tail' };
    const nx = BODY_COST[sv.segs + 1], canGrow = sv.segs < (sv.stage > 10 ? 9 : 7); growB.hidden = tab !== 'body' || !canGrow; growB.textContent = sv.segs < segCap(sv.stage) ? `Longer body (${nx})` : 'Longer body: next water'; growB.setAttribute('aria-disabled', sv.segs >= segCap(sv.stage) || sv.dna < nx); hint.textContent = pad.on ? `${tab === 'body' ? `${key('a')} pick a spot · ${key('y')} body / parts · ` : ''}${key('lb')} ${key('rb')} tabs · ${key('b')} swim` : tab === 'body' ? 'Tap a circle, then pick a part' : '';
    if (tab === 'body') {
      if (!slotsFor(sv.segs).includes(slot)) slot = 'mouth'; const ty = slotType(slot), cur = sv.body[slot], fz = fitOf(slot, sv.segs);
      list.append(el(`<p class="stat">❤️ ${w.st.maxHp} &nbsp; 💨 ${Math.round(w.st.speed)} &nbsp; 🎯 x${w.st.shot.toFixed(1)} &nbsp; 🛡️ ${Math.round(w.st.arm * 100)}% &nbsp; 🌊 ${Math.round(100 - pushOf(w.st.grip) * 100)}% &nbsp;·&nbsp; <b>${SL[ty]}${ty === 'side' && sv.segs > 1 ? ` (${{ front: 'front', mid: 'middle', back: 'rear' }[fz]})` : ''}</b></p>`));
      const ids = Object.keys(PARTS).filter(id => PARTS[id].slot === ty).sort((a, b) => (cur?.id === b) - (cur?.id === a) || w.isOpen(b) - w.isOpen(a) || PARTS[a].t - PARTS[b].t);
      for (const id of ids) { const P = PARTS[id], open = w.isOpen(id), on = cur && cur.id === id, best = fits(slot, sv.segs, P); if (!open && P.t > sv.stage + 2 && !P.rare) continue;
        const it = el(`<div class="item ${on ? 'on' : ''} ${open ? '' : 'lock'}"><canvas data-p="${id}"></canvas><div><b>${P.n}${on ? ` · level ${cur.lv}` : ''}</b>${P.w ? '<span class="tag w">weapon</span>' : ''}${P.w && open ? (STRONG.includes(P.w) ? '<span class="tag br">⚙️ breaks every machine</span>' : Object.values(MACHINES).filter(m => m.weak === P.w).map(m => `<span class="tag br">⚙️ breaks: ${m.n}</span>`).join('')) : ''}${P.diet ? `<span class="tag ${P.diet}">${DIETS[P.diet].icon} ${DIETS[P.diet].n}</span>` : ''}${best && sv.segs > 1 ? '<span class="tag">great spot</span>' : ''}${P.w && w.st.weapons.find(x => x.id === P.w) ? (x => `<span class="tag st">🔗 you have ${x.n} · damage x${x.m.toFixed(1)}</span>`)(w.st.weapons.find(x => x.id === P.w)) : ''}<p>${open ? P.d + (P.w && !on ? stackText(id) : '') : P.rare ? 'Rare. Win it from a boss or an adventure.' : 'Grows in: ' + stageName(P.t)}</p></div><div class="row" style="flex-direction:column;gap:6px"></div></div>`), box = it.lastChild, B = (t, f, o = {}) => { const b = el(`<button class="btn sm ${o.alt ? 'alt' : ''}">${t}</button>`); b.disabled = !!o.off; b.onclick = f; box.append(b); };
        if (on) { const m = maxLv(sv.stage), c = levelCost(id, cur.lv, sv.diet); if (cur.lv < m) B(`Level up<br>🧬 ${num(c)}`, () => did(w.levelUp(slot)), { off: sv.dna < c }); else B(cur.lv >= 5 ? 'Top level' : 'Next water', () => { }, { off: 1 }); if (ty !== 'mouth') B(`Remove +${num(cur.paid)}`, () => did(w.remove(slot)), { alt: 1 }); }
        else if (open) { const c = partCost(id, sv.diet), back = cur ? cur.paid : 0; B(`Grow<br>🧬 ${num(c)}`, () => did(grew(id, w.put(slot, id))), { off: sv.dna + back < c }); } list.append(it); }
      if (ty === 'mouth') list.children[0].after(el(`<p class="stat">Your mouth decides what you eat. Now: <b>${DIETS[sv.diet].icon} ${DIETS[sv.diet].n}</b>. ${DIETS[sv.diet].d}</p>`));
      if (ty === 'side') list.children[0].after(el('<p class="stat">🔗 <b>Weapons stack.</b> Grow the same weapon on more sides and one shot hits harder: about 1.7 times with 2, 2.3 times with 3, 2.8 times with 4. Every extra one adds a bit less and uses a bit more energy. Different weapons do not stack, but you can switch between them.</p>'));
      if (cur && cur.paid) list.append(el('<p class="stat">Swapping a part gives back all the DNA you spent on it.</p>'));
    }
    if (tab === 'family') {
      const c = w.hatchCost(), most = duo ? w.brood() : w.st.broodMax, full = w.kin.length >= most; list.append(el(`<p class="stat">If you are eaten, one of your young takes over. Your species lives on while one is left. <b>${w.kin.length} of ${most} young</b></p>`));
      for (const r in ROLES) { const R = ROLES[r], k = w.kin.filter(k => k.role === r).length, it = el(`<div class="item"><div class="em">${R.icon}</div><div><b>${R.n}: ${k}</b><p>${R.d}</p></div><button class="btn sm">${full ? 'Nest full' : `Hatch<br>🧬 ${num(c)}`}</button></div>`); const b = it.lastChild; b.disabled = full || w.sv.dna < c; b.onclick = () => did(w.hatch(r)); list.append(it); }
      for (const k of w.kin) { const it = el(`<div class="item"><div class="em">🐾</div><div><b>${ROLES[k.role].n}</b><p>Health ${Math.ceil(k.hp)} / ${Math.round(k.maxHp)}</p></div><button class="btn alt sm">Change job</button></div>`); it.lastChild.onclick = () => { const o = Object.keys(ROLES); w.setRole(k, o[(o.indexOf(k.role) + 1) % 3]); sfx('click'); save(); fill(); }; list.append(it); }
    }
    if (tab === 'skin') {
      const L = layers(sv.stage), on = worn(sv); list.append(el(`<p class="stat">${L ? `Glowing skins around your whole body, on top of all your parts. They all work together. <b>Wearing ${on.length} of ${L}</b>${L < 5 ? '. More fit in later waters.' : ''}` : `Glowing skins that protect your whole body. The first one grows in: <b>${stageName(6)}</b>`}</p>`));
      for (const id in SKINS) { const S = SKINS[id], lv = sv.skin?.own[id] || 0, open = lv || S.t <= sv.stage, w1 = on.includes(id), c = skinCost(id, lv); if (!open && S.t > Math.max(6, sv.stage) + 2) continue;
        const it = el(`<div class="item ${w1 ? 'on' : ''} ${open ? '' : 'lock'}"><canvas data-k="${id}"></canvas><div><b>${S.n}${lv ? ` · level ${lv}` : ''}</b>${w1 ? '<span class="tag">on</span>' : ''}<p>${open ? S.d : 'Grows in: ' + stageName(S.t)}</p></div><div class="row" style="flex-direction:column;gap:6px"></div></div>`), box = it.lastChild, B = (t, f, off, alt) => { const b = el(`<button class="btn sm ${alt ? 'alt' : ''}">${t}</button>`); b.disabled = !!off; b.onclick = f; box.append(b); };
        if (lv) B(w1 ? 'Take off' : on.length < L ? 'Put on' : 'No room', () => did(wearSkin(w, id)), !w1 && on.length >= L, w1); if (open && lv < SKIN_LV) B(`${lv ? 'Level up' : 'Grow'}<br>🧬 ${num(c)}`, () => did(buySkin(w, id)), sv.dna < c); list.append(it); }
      list.querySelectorAll('canvas[data-k]').forEach(q => canvasFor(q, g => { const k = { hue: sv.hue, segs: 1, parts: {}, skins: [q.dataset.k] }; creature(g, posed(k, 29, 29, 0, 14), k, 14, 2, { calm: 1, plain: 1 }); }, 58, 58));
    }
    if (tab === 'nest') {
      const N = w.atNest; if (N) { const u = w.upNestCost(N), it = el(`<div class="item"><div class="em">🏠</div><div><b>This nest · level ${N.lv}</b><p>${['Next: bigger bubble, faster healing', 'Next: flowers that shoot at enemies', 'Next: an even bigger bubble', 'Next: the biggest bubble of all', 'The best nest there is'][N.lv >= maxNest(w.sv.stage) && N.lv < 5 ? 5 : N.lv - 1] || 'The best you can build in this water'}</p></div><button class="btn sm">${N.lv < maxNest(w.sv.stage) ? `Improve<br>🧬 ${num(u)}` : N.lv < 5 ? 'Next world' : 'Top level'}</button></div>`); it.lastChild.disabled = N.lv >= maxNest(w.sv.stage) || w.sv.dna < u; it.lastChild.onclick = () => did(w.upNest(N)); list.append(it); }
      const L = w.look(), n0 = w.cosy(); list.append(el(`<p class="stat">Decorate your nests. It stays for ever, in every water. Each decoration also makes the nest heal you a little faster. <b>${n0} of ${Object.keys(NEST.decor).length}</b></p>`));
      const sect = (kind, name) => { list.append(el(`<p class="stat"><b>${name}</b></p>`)); const box = el('<div class="tiles"></div>'); for (const id in NEST[kind]) { const T = NEST[kind][id], own = L.own[id], on = kind === 'decor' ? L.decor[id] : L[kind] === id, open = own || T.t <= sv.stage; const b = el(`<button class="tile" aria-pressed="${!!on}"><canvas data-n="${kind}:${id}"></canvas><b>${T.n}</b><span>${own ? on ? 'On' : 'Put on' : open ? `🧬 ${num(T.c)}` : '🔒 ' + stageName(T.t)}</span></button>`); b.disabled = !own && (!open || sv.dna < T.c); b.onclick = () => did(w.buyLook(kind, id)); box.append(b); } list.append(box); };
      sect('style', 'Nest'); sect('dome', 'Bubble'); sect('decor', 'Decorations');
      list.querySelectorAll('canvas[data-n]').forEach(q => canvasFor(q, g => { const [kind, id] = q.dataset.n.split(':'), dec = kind === 'decor'; g.save(); g.translate(38, dec && id !== 'fountain' && id !== 'chest' ? 36 : 28); const k = kind === 'style' ? .4 : dec ? .24 : .19; g.scale(k, k); if (dec && id === 'statue') g.translate(0, 40); nestArt(g, { lv: 1, r: kind === 'dome' ? 140 : 150, up: true, q: 1, eggs: 0 }, 1.2, { style: kind === 'style' ? id : L.style, dome: kind === 'dome' ? id : 'sun', decor: dec ? { [id]: 1 } : {}, hue: sv.hue, look: lookOf(sv) }); g.restore(); }, 76, 56));
    }
    if (tab === 'book') {
      const all = Object.keys(MOBS).filter(k => MOBS[k].weak), seen = sv.seen || {}, known = sv.known || {}; list.append(el(`<p class="stat">Tough animals take little damage until you use what they hate. Weaknesses found: <b>${all.filter(k => known[k]).length} of ${all.length}</b></p>`));
      for (const k of all) { const M = MOBS[k], s = seen[k] || known[k]; const it = el(`<div class="item ${s ? '' : 'lock'}"><canvas data-m="${k}"></canvas><div><b>${s ? M.n : '???'}</b>${known[k] ? `<span class="tag">weak to ${weakIcon(M.weak)} ${weakName(M.weak)}</span>` : ''}<p>${s ? M.hint : 'You have not met this one yet.'}</p></div><div class="em sm">${known[k] ? weakIcon(M.weak) : '?'}</div></div>`); list.append(it); }
      for (let i = 1; i <= Math.min(sv.stage, STAGES.length); i++) { const b = STAGES[i - 1].boss; if (!b.weak) continue; const kn = known['b' + i]; list.append(el(`<div class="item"><div class="em">👑</div><div><b>${b.n}</b>${kn ? `<span class="tag">weak to ${weakIcon(b.weak)} ${weakName(b.weak)}</span>` : ''}<p>${b.hint}</p></div><div class="em sm">${kn ? weakIcon(b.weak) : '?'}</div></div>`)); }
      list.querySelectorAll('canvas[data-m]').forEach(q => canvasFor(q, g => { const M = MOBS[q.dataset.m], s = seen[q.dataset.m] || known[q.dataset.m], r = M.look.art ? 15 : 11; const e = posed(M.look, 30, 30, -.5, r); if (!s) g.filter = 'brightness(0) opacity(.55)'; creature(g, e, M.look, r, 1, { calm: 1 }); g.filter = 'none'; }, 58, 58));
    }
    if (tab === 'mind') { list.append(el('<p class="stat">Instincts stay with your species for ever.</p>')); for (const t in TRAITS) { const T = TRAITS[t], lv = sv.traits[t] || 0, c = traitCost(t, lv), it = el(`<div class="item"><div class="em">${T.icon}</div><div><b>${T.n} · ${lv}/${T.max}</b><p>${T.d}</p></div><button class="btn sm">${lv >= T.max ? 'Mastered' : `Learn<br>🧬 ${num(c)}`}</button></div>`); it.lastChild.disabled = lv >= T.max || sv.dna < c; it.lastChild.onclick = () => did(w.trait(t)); list.append(it); } }
    if (tab === 'looks') { const a = el('<div><p class="stat">Colour</p><div class="row" style="justify-content:flex-start"></div><p class="stat" style="margin-top:14px">Pattern</p><div class="row" style="justify-content:flex-start"></div></div>'); const [r1, r2] = a.querySelectorAll('.row'); for (const h of [0, 28, 48, 95, 130, 165, 190, 215, 245, 270, 300, 335]) { const b = el(`<button class="sw" style="background:${hsl(h, 72, 63)}" aria-label="Colour ${h}" aria-pressed="${sv.hue === h}"></button>`); b.onclick = () => { sv.hue = h; sfx('click'); relook(); save(); fill(); }; r1.append(b); } ['Spots', 'Stripes', 'Soft belly', 'Fireflies'].forEach((p, i) => { const b = el(`<button class="btn sm ${sv.pattern === i ? '' : 'alt'}">${p}</button>`); b.onclick = () => { sv.pattern = i; sfx('click'); relook(); save(); fill(); }; r2.append(b); }); list.append(a); }
    icons(); list.scrollTop = top ? 0 : y; spots();
  }
  growB.onclick = () => { if (w.sv.segs >= segCap(w.sv.stage) || w.sv.dna < BODY_COST[w.sv.segs + 1]) { sfx('no'); hint.textContent = w.sv.segs >= segCap(w.sv.stage) ? 'Your body can get longer in the next water' : `You need ${Math.ceil(BODY_COST[w.sv.segs + 1] - w.sv.dna)} more DNA for a longer body`; return; } did(w.longer()); }; n.querySelectorAll('.tab').forEach(t => t.onclick = () => { tab = t.dataset.t; sfx('click'); fill(true); }); $('#x', n).onclick = () => closePanel();
  const step = (list, cur, d) => list[(list.indexOf(cur) + d + list.length) % list.length];
  openPanel(n, { tick: t => { paint(t); if (D && t - seenT > .5) { seenT = t; const v = Math.floor(w.sv.dna); if (v !== seenD) { seenD = v; if (!keys.mouse) fill(); } } }, onclose: () => { save(); if (w.sv.diet !== was) { const d = DIETS[w.sv.diet]; w.yuckN = 0; w.yuckTold = 0; toast(`You are now ${w.sv.diet === 'omni' ? 'an' : 'a'} ${d.n} ${d.icon}`, { herb: 'Eat green plants. Red meat gives you nothing now.', carn: 'Eat red meat. Green plants give you nothing now.', omni: 'You can eat green and red. Each bite gives only a third as much.' }[w.sv.diet], 4); } }, first: BODY, jump: () => { if (tab !== 'body') return; const P = cp(), h = n.querySelector('.spot.hl, .spot:focus'); sfx('click', .6); goTo(h ? LIST : BODY); }, back: () => closePanel(), tabStep: d => { tab = step(TABS.map(t => t[0]), tab, d); sfx('click'); fill(true); cp().first = BODY; D ? D.menu.last = null : refocus(); }, slotStep: d => { if (tab !== 'body') return; const L = slotsFor(w.sv.segs), order = ['mouth', 'head', ...L.filter(s => /^side/.test(s)), 'tail', ...L.filter(s => /^back/.test(s))]; slot = step(order, slot, d); sfx('click'); fill(true); goTo(n.querySelector('.spot.hl, .spot:focus') ? BODY : LIST); } }); fill(true); paint(0);
}

// ---------- controller
function padStep(dt) {
  if (duo && !panel) return; if (!(panel && panel.join)) pads();   // so a button held down in a menu is not a new press afterwards
  if (panel && panel.join) { panel.join.step(); return; }
  poll(dt); document.body.classList.toggle('pad', pad.on);
  if (pad.gone) { padHold = act.hold = aim.on = false; if (state === 'play' && !panel) { pauseMenu(); return; } }
  if (!pad.on) { if (padHold) padHold = act.hold = aim.on = false; return; }
  if (Object.keys(pad.hit).length) wake();
  if (panel) { padHold = false; menu(panel, dt, { move: () => sfx('click', .6), name: i => { i.value = NAMES[Math.random() * NAMES.length | 0]; sfx('click'); } }); return; }
  if (state !== 'play') return; const H = pad.hit;
  aim.touch = false; aim.on = pad.aiming; if (pad.aiming) { aim.x = pad.ax; aim.y = pad.ay; }
  if (H[7]) padHold = true;
  if (padHold && !pad.fire) { padHold = false; if (!opt.auto) { act.fire = true; act.auto = !pad.aiming; } }
  act.hold = padHold; if (opt.auto && padHold && w.p.cd <= 0) { act.fire = true; act.auto = !pad.aiming; }
  if (H[0] || H[6] || H[4]) act.dash = true; if (H[3] || H[5] || H[15]) swap(); if (H[14] && w.st.weapons.length > 1) { w.sv.weapon = (w.sv.weapon + w.st.weapons.length - 1) % w.st.weapons.length; sfx('click'); }
  if (H[2]) context(); else if (H[12]) build(); else if (H[9]) pauseMenu();
}

// ---------- the loop
let last = performance.now(), acc = 0, T = 0, slow = 0;
function frame(now) {
  requestAnimationFrame(frame); let dt = Math.min(.1, (now - last) / 1000); last = now; T += dt; padStep(dt);
  if (duo && state === 'play') duoFrame(dt); else if (state === 'play' && w) {
    if (!panel) {
      slow = slow * .98 + (dt > .03 ? 1 : 0) * .02; if (slow > .6 && !view.lowres && w.t > 6) { view.lowres = true; resize(); }
      if (aim.touch && aim.id !== -1 && !aim.moved) { point(aim.tx, aim.ty); if (performance.now() - aim.t > 160) aim.on = true; }   // holding still aims at your finger
      const k = (a, b) => (keys[a] || keys[b] ? 1 : 0); let mx = k('KeyD', 'ArrowRight') - k('KeyA', 'ArrowLeft'), my = k('KeyS', 'ArrowDown') - k('KeyW', 'ArrowUp'); if (joy.on) { mx = joy.x; my = joy.y; } else if (pad.on && (pad.mx || pad.my)) { mx = pad.mx; my = pad.my; }
      acc = Math.min(acc + dt, .06);
      while (acc >= 1 / 60) { acc -= 1 / 60; const rapid = opt.auto && aim.on && act.hold; w.step(1 / 60, { mx, my, ax: aim.x, ay: aim.y, hold: act.hold && !opt.auto, fire: act.fire && !(opt.auto && !act.auto && aim.moved && !pad.on) || rapid && w.p.cd <= 0, auto: act.auto, dash: act.dash }); act.fire = act.dash = act.auto = false; }
      strongTip(dt);
      if (w.p.flow > 38 && !w.sv.tips?.flow && w.sv.stage > 1 && toastT <= .1 && !toastQ.length) { (w.sv.tips ||= {}).flow = 1; toast('You are in a current!', 'Ride it to go faster, or swim across it to get out. Food and enemies drift too.', 4.5); }
      events(); hudStep(); hintStep(dt); toastStep(dt); setMood(w.sv.stage, !!(w.boss && w.boss.awake > 0 && w.sv.growth >= 1)); if ((saveT += dt) > 12) { saveT = 0; save(); }
    }
    draw(w, panel ? 0 : dt, rui);
  } else drawMenu(STAGES[2], T, crew, dt);
  if (panel && panel.tick) panel.tick(T); tune();
}

// ---------- two players, one screen
const COL = ['#ffd75e', '#8fe3ff'], small = () => touchy || innerWidth < 1000 || innerHeight < 560, usable = () => { let n = 0; try { n = [...navigator.getGamepads()].filter(g => g && g.connected).length; } catch { } return n; };
let joinT = null;
function as(i) { if (!duo) return; if (w.cur !== i || duo.cur !== i) { const a = duo.seats[duo.cur]; a.tab = tab; a.slot = slot; w.use(i); duo.cur = i; const b = duo.seats[i]; tab = b.tab; slot = b.slot; useView(i); } const s = duo.seats[i]; pad.on = s.dev !== 'kb'; pad.kind = s.kind; }
function duoLook(i) { const s = duo.seats[i]; s.rui.look = lookOf(w.sv); s.rui.eats = DIETS[w.sv.diet].food; s.rui.kid = { ...s.rui.look, skins: null, segs: Math.max(1, Math.ceil(w.sv.segs * .6)), parts: Object.fromEntries(Object.entries(w.sv.body).filter(([k]) => ['mouth', 'head', 'side0', 'tail'].includes(k)).map(([k, p]) => [k, { id: p.id, lv: 1 }])) }; }
function twoPlayers() {
  if (!small()) return joinPanel();
  const n = el(`<div class="panel"><div class="center scroll" style="width:min(100%,560px)"><div style="font-size:54px">📺👥</div><h2 style="font-size:clamp(24px,6vw,34px);margin:4px 0">Made for large screens</h2><p class="lede">Two players share one screen, so each gets only half of it. It plays best on a TV or a big monitor.</p><p class="lede"><b>You need at least two controllers</b> connected to this device.${touchy ? '' : ' One controller and a keyboard also works.'}<br>Connected now: ${usable()}</p><div class="row"><button class="btn" id="ok">I understand, try it</button><button class="btn alt" id="bk">Back</button></div></div></div>`);
  openPanel(n, { back: title }); $('#ok', n).onclick = joinPanel; $('#bk', n).onclick = title;
}
function joinPanel() {
  const old = store.get('duo', null), js = [0, 1].map(i => ({ dev: null, kind: 'xbox', diet: ['herb', 'carn'][i], hue: [48, 200][i], ready: false, dir: '' })), H12 = [48, 200, 95, 335, 270, 20, 165, 300]; let mode = 1, done = false;
  const n = el(`<div class="panel"><div class="center scroll" style="width:min(100%,980px)"><h2 style="font-size:clamp(26px,4vw,42px);margin:4px 0">Two players, one water</h2><p class="lede" style="margin-top:0">You are a team. Food and DNA count for both of you, and if one is eaten, the other can pop the bubble to bring them back.</p><div class="join">${[0, 1].map(i => `<div class="seat" style="--c:${COL[i]}"><b class="who">Player ${i + 1}</b><canvas></canvas><div class="info"></div></div>`).join('')}</div><p class="lede need2"></p><div class="row"><button class="btn alt sm" id="bk">Back</button></div></div></div>`);
  const cards = [...n.querySelectorAll('.seat')], D = Object.keys(DIETS); let shown = '';
  const claim = (dev, kind) => { const s = js.find(s => s.dev === null); if (!s || js.some(s => s.dev === dev)) return; s.dev = dev; s.kind = kind; s.t = performance.now(); sfx('hatch'); paint(); return true; };
  const act = (s, a) => { if (!s || !s.dev && s.dev !== 0) return; if (a === 'ok') { s.ready = true; sfx('buy'); } else if (a === 'no') { if (s.ready) s.ready = false; else s.dev = null; sfx('click'); } else if (!s.ready) { if (a === 'l' || a === 'r') s.diet = D[(D.indexOf(s.diet) + (a === 'r' ? 1 : 2)) % 3]; else s.hue = H12[(H12.indexOf(s.hue) + (a === 'd' ? 1 : 7)) % 8]; sfx('click'); } paint(); if (js.every(s => s.ready)) go(); };
  const go = () => { if (done) return; done = true; if (old) choose(); else startDuo(js, newDuo(js[0], js[1], mode)); };
  const choose = () => { const q = el(`<div class="panel"><div class="center scroll"><h2 style="font-size:34px;margin:0 0 10px">Ready!</h2><div class="row" style="flex-direction:column"><button class="btn" id="c">Continue: ${esc(stageName(old.stage))}</button><button class="btn alt" id="f">Start a new team</button></div></div></div>`); openPanel(q, { back: title }); $('#c', q).onclick = () => startDuo(js, old); $('#f', q).onclick = () => startDuo(js, newDuo(js[0], js[1], mode)); };
  function paint() {
    js.forEach((s, i) => { const kb = s.dev === 'kb', K = k => { pad.kind = s.kind; return key(k); }; cards[i].classList.toggle('in', s.dev !== null); cards[i].classList.toggle('ready', s.ready); $('.info', cards[i]).innerHTML = s.dev === null ? `<div class="big">Press <kbd>A</kbd> or <kbd>✕</kbd> on a controller${touchy || js.some(q => q.dev === 'kb') ? '' : '<br>or <kbd>Space</kbd> on the keyboard'}</div>` : `<div>${kb ? '⌨️ Keyboard and mouse' : '🎮 Controller'}</div><div class="big">◀ ${DIETS[s.diet].icon} ${DIETS[s.diet].n} ▶</div><div>▲ ▼ colour</div><div class="big">${s.ready ? '✅ Ready!' : `<kbd>${kb ? 'Space' : K('a')}</kbd> ready &nbsp; <kbd>${kb ? 'Esc' : K('b')}</kbd> leave`}</div>`; });
    const c = usable(); $('.need2', n).textContent = c === 0 ? touchy ? 'Connect two controllers, then press a button on each to wake them.' : 'Connect a controller to start. You need two controllers, or one controller and a keyboard.' : js[0].dev === null || js[1].dev === null ? `${c} controller${c > 1 ? 's' : ''} found. Press a button on the other one if it is missing.` : '';
  }
  joinT = { key: e => { if (e.repeat) return; if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); const s = js.find(s => s.dev === 'kb'); s ? act(s, 'ok') : claim('kb', 'xbox'); } const s = js.find(s => s.dev === 'kb'); const a = { KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r', KeyW: 'u', ArrowUp: 'u', KeyS: 'd', ArrowDown: 'd', Escape: 'no' }[e.code]; if (a && s) act(s, a); else if (a === 'no') title(); }, step: () => {
    const all = pads(), same = P => all.some(q => q !== P && js.some(s => s.dev === q.index) && q.now.slice(0, 10).join() === P.now.slice(0, 10).join() && performance.now() - q.hitT < 150);   // some computers list one controller twice
    for (const P of all) { const s = js.find(s => s.dev === P.index); if (!s) { if (P.hit[0] || P.hit[9] || P.hit[1] && P.kind === 'nintendo') { if (!same(P) && claim(P.index, P.kind)) buzz(P.raw, .5, .6, 220); } else if (P.hit[1] && js.every(s => s.dev === null)) { title(); return; } continue; } const d = P.now[14] || P.mx < -.5 ? 'l' : P.now[15] || P.mx > .5 ? 'r' : P.now[12] || P.my < -.6 ? 'u' : P.now[13] || P.my > .6 ? 'd' : ''; if (d && d !== s.dir) act(s, d); s.dir = d; if (done) return; if (performance.now() - s.t > 250) { if (P.hit[0]) act(s, 'ok'); else if (P.hit[1]) act(s, 'no'); } }
    if (shown !== (shown = usable() + '')) paint(); } };
  pads(); openPanel(n, { join: joinT, tick: t => { js.forEach((s, i) => canvasFor($('canvas', cards[i]), (g, W, H) => { const look = { hue: s.hue, segs: 1, parts: { ...DIETS[s.diet].start } }; if (s.dev === null) g.globalAlpha = .3; creature(g, posed(look, W / 2, H / 2, -.4 + Math.sin(t * 2 + i) * .1, H * .27), look, H * .27, s.dev === null ? 0 : t * (s.ready ? 2 : 1)); g.globalAlpha = 1; })); } }); paint(); $('#bk', n).onclick = title;
}
const HUD2 = i => `<div class="half" style="--c:${COL[i]}"><div class="h2"><div class="tl"><div class="bar"><i style="background:#ff6f86"></i><b></b></div><div class="bar"><i style="background:#7be07f"></i><b></b></div><div class="bar en"><i style="background:#8fe3ff"></i></div></div><div class="tr"><div class="pill dna"></div></div><div class="goal2"></div><div class="boss2" hidden><span></span><div class="bar"><i></i></div></div><div class="act"><div class="round wep"><span></span></div><div class="round dash"><i></i><span>💨<small>Dash</small></span></div></div><div class="ctx2"><span class="btn c" hidden></span><span class="btn alt sm b" hidden></span></div></div><div class="toast2"><h2></h2><p></p></div></div>`;
function startDuo(js, sv) {
  closePanel(true); splitView(true); duo = { cur: 0, mouse: [innerWidth / 4, innerHeight / 2], seats: js.map((s, i) => ({ i, dev: s.dev, kind: s.kind || 'xbox', tab: 'body', slot: 'mouth', menu: {}, saw: [], hold: false, q: [], tt: 0, memo: {}, aim: { on: false, x: 1, y: 0 }, node: el(HUD2(i)), rui: { col: COL[i] } })) };
  duo.seats.forEach(s => { s.rui.aim = s.aim; s.rui.all = duo.seats.map(q => q.rui); ui.append(s.node); }); tab = 'body'; slot = 'mouth';
  w = new Duo(sv); w.ev.length = 0; state = 'play'; hud.hidden = true; toastEl.style.opacity = 0; toastQ = []; for (const i of [1, 0]) { as(i); w.p.hp = w.st.maxHp; duoLook(i); } clearFx(); duoLayout(); enter(); if (sv.stage === 1 && !sv.time) duo.seats.forEach(s => { s.q.push({ h: '', p: s.dev === 'kb' ? 'WASD to swim, mouse to aim, click to shoot, Space to dash' : 'Left stick swims, right stick aims', t: 5 }, { h: '', p: `Eat ${{ herb: 'the green plants', carn: 'the red meat', omni: 'plants and meat' }[w.seats[s.i].own.diet]}. You both grow from it.`, t: 5 }); }); save();
}
function endDuo() { save(); duo.seats.forEach(s => s.node.remove()); duo = null; splitView(false); view.bz = 1; view.shake = view.hurt = 0; w = null; pad.on = false; }
function duoLayout() { const wide = innerWidth >= innerHeight; duo.seats.forEach((s, i) => { Object.assign(s.node.style, wide ? { left: i * 50 + '%', top: 0, width: '50%', height: '100%' } : { left: 0, top: i * 50 + '%', width: '100%', height: '50%' }); s.node.classList.toggle('low', innerHeight * (wide ? 1 : .5) < 560); }); }
const duoHide = h => duo.seats.forEach(s => s.node.style.visibility = h ? 'hidden' : '');
function duoToast(h, p, t) { const s = duo.all ? duo.seats : [duo.seats[w.cur]]; for (const q of s) { q.q.push({ h, p, t }); if (q.q.length > 3) q.q.shift(); } }
function duoEvent(e) { // what both should hear about, and the few things that work differently for a team
  duo.all = ['grown', 'stalker', 'raid', 'raidwon', 'nestdown', 'bossdead', 'part', 'puzdone', 'advdone', 'weakfound', 'machbreak'].includes(e.t);
  if (e.t === 'bubbled') { onEvent({ ...e, t: 'die' }, w); toast('You are in a bubble!', 'Your friend can pop it. Or wait for one of your young.', 4); as(1 - e.pi); toast(`Player ${e.pi + 1} was eaten!`, 'Swim to the bubble 🫧 and pop it.', 3.5); return true; }
  if (e.t === 'freed') { onEvent({ ...e, t: 'puzdone' }, w); sfx('hatch'); toast('Back in the water!', '', 2); return true; }
  if (e.t === 'reborn') { sfx('hatch'); toast('One of your young takes over', e.left ? `${e.left} young left.` : 'No young left. Hatch some more!', 3.5); return true; } return false;
}
function duoRumble(e) { const s = duo.seats[w.cur]; if (!opt.rumble || !s.raw) return; if (e.t === 'ouch') buzz(s.raw, .7, .5, 180); else if (e.t === 'fire' && e.c > .9) buzz(s.raw, .25, .5, 110); else if (e.t === 'bossdead' || e.t === 'die') buzz(s.raw, 1, 1, 500); }
addEventListener('pointerdown', () => keys.mouse = true, true); for (const ev of ['pointerup', 'pointercancel']) addEventListener(ev, () => setTimeout(() => keys.mouse = false, 60), true);
function duoPointer(e) { wake(); const s = duo.seats.find(s => s.dev === 'kb'); if (!s || panel || s.panel || e.pointerType !== 'mouse') return; duo.mouse = [e.clientX, e.clientY]; if (e.button === 2) s.dash = true; else s.hold = true; }
function duoKey(e) { const s = duo.seats.find(s => s.dev === 'kb'); if (state !== 'play') return; if (panel) { if (e.code === 'Escape' && panel.pause) closePanel(); return; } if (e.code === 'KeyP' || e.code === 'Escape' && !(s && s.panel)) return pauseMenu(); if (!s) return; as(s.i); if (s.panel) { if (e.code === 'Escape' || e.code === 'KeyE') closeSeat(s); return; } if (e.code === 'Space') { s.dash = true; e.preventDefault(); } if (e.code === 'KeyQ') duoSwap(1); if (e.code === 'KeyE') context(); if (e.code === 'KeyB') build(); }
function duoSwap(d) { const n = w.st.weapons.length; if (n < 2) return toast('', 'Grow a weapon part at your nest to get more shots.', 2.4); w.sv.weapon = (w.sv.weapon + d + n) % n; sfx('click'); }
function seatPanel(s, n, o) { closeSeat(s, true); s.panel = { node: n, t0: performance.now(), ...o }; s.menu.cur = s.menu.last = null; s.hold = false; for (const ev of ['click', 'pointerdown']) n.addEventListener(ev, () => as(s.i), true); s.node.append(n); s.node.classList.add('nesting'); }
function closeSeat(s, quiet) { const p = s.panel; if (!p) return; s.panel = null; p.node.remove(); s.node.classList.remove('nesting'); s.t0 = performance.now(); if (!quiet) { sfx('click'); p.onclose && p.onclose(); } }
function seatHud(s, dt) {
  const n = s.node, m = s.memo, p = w.p, st = w.st, sv = w.sv, put = (k, v, f) => { if (m[k] !== v) { m[k] = v; f(v); } }, B = s.bars ||= [...n.querySelectorAll('.tl .bar')], q = c => (s.els ||= {})[c] ||= $(c, n), K = (e, k) => { e.dataset.key = s.dev === 'kb' ? { y: 'Q', a: 'Space', x: 'E', up: 'B' }[k] : k === 'up' ? '▲' : key(k); };
  const bar = (i, v, t) => { put('b' + i, Math.round(clamp(v, 0, 1) * 200), x => B[i].firstChild.style.transform = `scaleX(${x / 200})`); if (t !== undefined) put('t' + i, t, x => B[i].lastChild.textContent = x); }; bar(0, p.hp / st.maxHp, `${Math.max(0, Math.ceil(p.hp))} / ${st.maxHp}${p.sh > 0 ? ` 🫧${Math.ceil(p.sh)}` : ''}`); bar(1, sv.growth, sv.growth >= 1 ? 'Fully grown!' : `Growth ${Math.floor(sv.growth * 100)}%`); bar(2, p.en / st.maxEn);
  put('dna', `🧬 ${num(sv.dna)} <small>&nbsp;🥚 ${w.kin.length}/${w.brood()}</small>`, x => q('.dna').innerHTML = x); put('goal', p.down > 0 ? '🫧 Hold on, help is coming' : w.who(1 - s.i).down > 0 && !p.safe ? `🫧 Pop Player ${2 - s.i}'s bubble` : goalText(), x => { q('.goal2').textContent = x; q('.toast2').classList.toggle('mute', asking(x)); });
  const W = st.weapons[sv.weapon] || st.weapons[0]; put('wep', W.id + W.n, () => { const e = q('.wep'); e.firstChild.innerHTML = `${WEAPONS[W.id].icon}<small>${WEAPONS[W.id].n}${W.n > 1 ? ' ×' + W.n : ''}</small>`; K(e, 'y'); K(q('.dash'), 'a'); K(q('.c'), 'x'); K(q('.b'), 'up'); });
  const mc = w.mach.filter(m => hyp(m.x - p.x, m.y - p.y) < 470).sort((a, b) => hyp(a.x - p.x, a.y - p.y) - hyp(b.x - p.x, b.y - p.y))[0], need = mc && !breaks(W.id, mc.kind) && st.weapons.find(x => breaks(x.id, mc.kind)) || !mc && weakHelp(W.id); put('need', need ? need.id : '', x => { q('.wep').classList.toggle('need', !!x); if (x) q('.wep').dataset.need = WEAPONS[x].icon; });
  put('dash', Math.round(clamp(p.dashCd / st.dashCd, 0, 1) * 30), x => q('.dash').firstChild.style.transform = `scaleY(${x / 30})`);
  const b = w.boss && w.boss.awake > 0 && hyp(w.boss.x - p.x, w.boss.y - p.y) < 1300 ? w.boss : null; put('boss', b ? Math.ceil(b.hp / b.maxHp * 200) : -1, x => { q('.boss2').hidden = x < 0; if (b) { q('.boss2').firstChild.textContent = sv.growth < 1 ? `${b.n} is too big for you. Swim away!` : `${b.n}, ${b.title}`; q('.boss2').lastChild.firstChild.style.transform = `scaleX(${x / 200})`; } });
  put('ctx', p.down > 0 ? '' : nearPortal() ? 'p' : w.atNest ? 'n' : '', x => { q('.c').hidden = !x; q('.c').textContent = x === 'p' ? '🌀 Swim on' : '🏠 Open nest'; }); const c = w.nestCost(); put('bld', !(p.down > 0) && w.canBuild() && sv.dna >= c && !b && !w.atNest ? c : 0, x => { q('.b').hidden = !x; q('.b').textContent = `🏠 Build nest (${x})`; });
  if ((s.tt -= dt) <= 0) { const v = s.q.shift(), e = q('.toast2'); if (v) { e.firstChild.textContent = v.h; e.lastChild.textContent = v.p; e.style.opacity = 1; s.tt = v.t; } else { e.style.opacity = 0; s.tt = .1; } }
}
function duoFrame(dt) {
  if (panel) { drawSplit(w, 0, duo.seats.map(s => s.rui), as); as(0); return; }
  const all = pads(), inp = []; slow = slow * .98 + (dt > .03 ? 1 : 0) * .02; if (slow > .6 && !view.lowres && w.t > 6) { view.lowres = true; resize(); }
  for (const s of duo.seats) {
    as(s.i); let mx = 0, my = 0; const k = (a, b) => (keys[a] || keys[b] ? 1 : 0);
    if (s.dev === 'kb') { if (!s.panel) { mx = k('KeyD', 'ArrowRight') - k('KeyA', 'ArrowLeft'); my = k('KeyS', 'ArrowDown') - k('KeyW', 'ArrowUp'); const X = (w.p.x - view.x) * view.z + view.w / 2 + view.ox, Y = (w.p.y - view.y) * view.z + view.h / 2 + view.oy, dx = duo.mouse[0] - X, dy = duo.mouse[1] - Y, d = hyp(dx, dy) || 1; s.aim.x = dx / d; s.aim.y = dy / d; s.aim.on = s.hold; } }
    else {
      const P = all.find(p => p.index === s.dev); if (!P) { const spare = all.filter(p => !duo.seats.some(q => q.dev === p.index)), free = spare.find(p => p.hit[0]) || spare.find(p => p.id === s.id && !s.saw.includes(p.index));   // a pad that Steam gives back under a new number
        s.away = (s.away || 0) + dt; if (free) { s.away = 0; s.dev = free.index; s.kind = free.kind; s.lost = 0; s.memo = {}; } else if (s.away > GRACE && !s.lost) { s.lost = 1; s.hold = false; pauseMenu(); $('.lede', panel.node).textContent = `Player ${s.i + 1}'s controller is gone. Connect it again, keep swimming, then press ${key('a')} on it.`; return; } }
      else { s.raw = P.raw; s.id = P.id; s.saw = all.map(p => p.index); s.lost = s.away = 0; if (Object.keys(P.hit).length) wake();
        if (s.panel) menu2(s.panel, dt, P, s.menu, { move: () => sfx('click', .6) });
        else if (performance.now() - (s.t0 || 0) > 200) { mx = P.mx; my = P.my; s.aim.on = P.aiming; if (P.aiming) { s.aim.x = P.ax; s.aim.y = P.ay; } const H = P.hit; if (H[7]) s.hold = true; if (s.hold && !P.fire) { s.hold = false; if (!opt.auto) { s.fire = true; s.auto = !P.aiming; } } if (H[0] || H[6] || H[4]) s.dash = true; if (!(w.p.down > 0)) { if (H[3] || H[5] || H[15]) duoSwap(1); if (H[14]) duoSwap(-1); if (H[2]) { context(); if (panel) return; } else if (H[12]) build(); } if (H[9]) { pauseMenu(); return; } } }
    }
    inp[s.i] = { mx, my, ax: s.aim.x, ay: s.aim.y, hold: s.hold, fire: s.fire, auto: s.auto, dash: s.dash };
  }
  acc = Math.min(acc + dt, .06); while (acc >= 1 / 60) { acc -= 1 / 60; if (opt.auto) for (const s of duo.seats) if (s.hold) { inp[s.i].hold = false; if (w.who(s.i).cd <= 0) { inp[s.i].fire = true; inp[s.i].auto = s.dev !== 'kb' && !s.aim.on; } } w.step(1 / 60, inp); for (const s of duo.seats) { s.fire = s.dash = s.auto = false; inp[s.i].fire = inp[s.i].dash = false; } }
  events(); duo.all = false; if (panel) return; for (const s of duo.seats) { as(s.i); if (!s.panel && !(w.p.down > 0)) strongTip(dt); if (s.panel && !w.atNest) closeSeat(s); seatHud(s, dt); if (s.panel && s.panel.tick) s.panel.tick(T); }
  toastT = 1; setMood(w.sv.stage, !!(w.boss && w.boss.awake > 0 && w.sv.growth >= 1)); if ((saveT += dt) > 12) { saveT = 0; save(); } drawSplit(w, dt, duo.seats.map(s => s.rui), as); as(0);
}
title(); requestAnimationFrame(frame);
if (location.hash === '#test') window.game = { get w() { return w; }, get duo() { return duo; }, as: i => as(i), startDuo: (...a) => startDuo(...a), twoPlayers: () => twoPlayers(), begin, newSave, openNest, next, relook, view, landPanel, oceanPanel, legendPanel, save, set tab(t) { tab = t; }, set slot(s) { slot = s; } };
