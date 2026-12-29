// THE GAME: ties the rules, the drawing, the sound and the buttons together.
import * as R from "./engine.js";
import { Scene, COLORS } from "./scene.js";
import { BOARDS, WORLDS, boardThumb, worldThumb } from "./themes.js";
import { Audio } from "./audio.js";
import { TEXT } from "./i18n.js";

const $ = (q) => document.querySelector(q), $$ = (q) => [...document.querySelectorAll(q)];
const store = { get(k) { try { return JSON.parse(localStorage.getItem("marble-pyramid-" + k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem("marble-pyramid-" + k, JSON.stringify(v)); } catch {} } };
const cfg = { lang: (navigator.language || "en").toLowerCase().startsWith("pl") ? "pl" : "en", ai: false, level: 1, colors: ["yellow", "red"], n: 4, target: 100, board: "folk", world: "folk", fast: false, hints: true, music: true, sfx: true, ...store.get("settings") };
if (!BOARDS[cfg.board] && cfg.board !== "mix") cfg.board = "folk"; if (!WORLDS[cfg.world] && cfg.world !== "mix") cfg.world = "folk";
cfg.n = Math.min(R.MAX_SIZE, Math.max(R.MIN_SIZE, +cfg.n || 4));
if (!COLORS[cfg.colors[0]] || !COLORS[cfg.colors[1]]) cfg.colors = ["yellow", "red"];
const TARGETS = [0, 20, 30, 40, 50, 60, 70, 80, 90, 100, 120, 150, 200, 250, 300, 400, 500, 750, 1000];

let T = TEXT[cfg.lang], view, S = null, past = [], busy = false, bonus = false, epoch = 0, screen = "start", note = "", rolling = false;
const audio = new Audio(); audio.musicOn = cfg.music; audio.sfxOn = cfg.sfx;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const isAI = (p) => !!S?.ai && p === 1;
const name = (p) => (isAI(p) ? T.ai : T.colors[cfg.colors[p]]);
const saveCfg = () => store.set("settings", cfg);
const saveGame = () => store.set("game", S && S.phase !== "over" ? { S, past: past.slice(-80) } : null);

/* ---------- screen text ---------- */
function words() {
  T = TEXT[cfg.lang]; document.documentElement.lang = cfg.lang; document.title = T.title;
  $$("[data-t]").forEach((e) => (e.textContent = T[e.dataset.t])); $$("[data-l]").forEach((e) => { e.setAttribute("aria-label", T[e.dataset.l]); e.title = T[e.dataset.l]; });
  $$("[data-lang]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.lang === cfg.lang)); options(); hud();
  if (!$("#rules").hidden) fillRules(); if (!$("#result").hidden) results();
}
function options() {
  const b = R.ballsEach(cfg.n);
  $("#sizeVal").textContent = `${cfg.n}×${cfg.n}`; $("#sizeInfo").textContent = T.sizeInfo(R.geometry(cfg.n).total, b);
  $("#targetVal").textContent = cfg.target ? `${cfg.target} ${T.pts}` : T.onePyramid; $("#targetInfo").textContent = T.targetInfo(cfg.target); $("#diceInfo").textContent = T.diceInfo(cfg.fast);
  $("#sizeLess").disabled = cfg.n <= R.MIN_SIZE; $("#sizeMore").disabled = cfg.n >= R.MAX_SIZE; $("#targetLess").disabled = !cfg.target; $("#targetMore").disabled = cfg.target >= 1000;
  $$("[data-set]").forEach((e) => { const [k, v] = e.dataset.set.split(":"); e.setAttribute("aria-pressed", String(+cfg[k]) === v); });
  $$("[data-toggle]").forEach((e) => e.setAttribute("aria-checked", !!cfg[e.dataset.toggle]));
  $$(".tiles").forEach((g) => { const k = g.dataset.kind; g.querySelectorAll("button").forEach((b) => { b.setAttribute("aria-pressed", b.dataset.v === cfg[k]); b.querySelector("span").textContent = b.dataset.v === "mix" ? T.surprise : T[k + "s"][b.dataset.v]; }); });
  $("#levels").hidden = !cfg.ai; $("#levelBtns").querySelectorAll("button").forEach((e, k) => (e.textContent = T.levels[k]));
  [0, 1].forEach((p) => {
    $(`#who${p}`).textContent = `${cfg.ai ? (p ? T.ai : T.you) : T.player(p + 1)}: ${T.colors[cfg.colors[p]]}`;
    $(`#pal${p}`).querySelectorAll("button").forEach((e) => { e.setAttribute("aria-label", T.colorOf(T.colors[e.dataset.c])); e.setAttribute("aria-pressed", e.dataset.c === cfg.colors[p]); });
    document.documentElement.style.setProperty(`--p${p}`, COLORS[cfg.colors[p]].hex); document.documentElement.style.setProperty(`--i${p}`, COLORS[cfg.colors[p]].ink);
  });
  $("#resume").hidden = !(S && S.phase !== "over") && !store.get("game");
}
function hud() {
  if (!S) return; const pts = R.scores(S), p = R.player(S), playing = S.phase === "roll" || S.phase === "place";
  [0, 1].forEach((k) => {
    const c = $(`#card${k}`), e = c.querySelector(".score"), old = +e.textContent; c.querySelector(".name").textContent = name(k); e.textContent = pts[k]; c.querySelector(".left").textContent = T.left(R.ballsLeft(S, k)) + (S.bonus[k] ? " ★" : "");
    c.classList.toggle("on", playing && p === k); if (pts[k] !== old) { e.classList.remove("pop"); void e.offsetWidth; e.classList.add("pop"); }
    c.querySelector(".bar").hidden = !S.target; c.querySelector(".bar i").style.width = `${Math.min(100, (pts[k] / (S.target || 1)) * 100)}%`; c.querySelector(".goal").textContent = S.target ? `/ ${S.target}` : "";
  });
  let t = ""; if (rolling) t = "🎲"; else if (note) t = note;
  else if (S.phase === "draw") t = T.drawTitle;
  else if (playing && isAI(p)) t = T.aiTurn;
  else if (S.phase === "roll") t = T.tapDie(name(p));
  else if (S.phase === "place") t = view.aim >= 0 ? T.tapAgain : bonus ? T.bonusReady : T.placeN(name(p), S.toPlace);
  const pr = $("#prompt"); if (pr.textContent !== t) pr.textContent = t; pr.hidden = !t; pr.style.setProperty("--pc", playing ? `var(--p${p})` : "#fff");
  $("#undo").disabled = busy || !canUndo(); const mine = playing && !isAI(p);
  const bb = $("#bonus"); bb.disabled = !(mine && S.phase === "place" && S.bonus[p] && S.left[p]) || busy; bb.setAttribute("aria-pressed", bonus); bb.classList.toggle("used", playing && !S.bonus[p]); bb.style.setProperty("--pc", `var(--p${playing ? p : 0})`);
  $("#die").disabled = !(mine && S.phase === "roll") || busy; $("#die").hidden = S.phase === "draw"; $("#dieLabel").textContent = S.phase === "roll" && mine && !busy ? T.roll : "";
  $("#drawBox").hidden = !(S.phase === "draw" && !busy && screen === "play");
}
async function say(text, ms = 1300) { note = text; hud(); await wait(ms); if (note === text) { note = ""; hud(); } }
function bigNumber(v, p) { // the rolled number slams in above the die
  const m = midSpot(), e = document.createElement("div"); e.className = "float num"; e.textContent = v; e.style.cssText = `top:${m.y - m.s * 0.15}px;color:var(--p${p});margin-left:${m.x - view.w / 2}px`; $("#floats").append(e); setTimeout(() => e.remove(), 1100);
}
function pop(text, pos, big, color = "#fff") {
  const q = view.project(pos), e = document.createElement("div"); e.className = "float" + (big ? " big" : ""); e.textContent = text; e.style.cssText = `left:${Math.min(view.w - 70, Math.max(70, q.x))}px;top:${Math.max(90, q.y)}px;color:${color}`; $("#floats").append(e); setTimeout(() => e.remove(), big ? 1700 : 1300);
}

/* ---------- boards and backgrounds ---------- */
let peek = Math.floor(Math.random() * 42); // which surprise the start screen shows
function look() { // "mix" walks through all of them, one step for each pyramid
  const worlds = Object.fromEntries(Object.entries(WORLDS).filter(([, w]) => !w.lite)), k = screen === "start" || !S ? peek : (S.look ?? 0) + S.pyramid, of = (list, step) => Object.keys(list)[(k * step) % Object.keys(list).length];
  view.setLook(cfg.board === "mix" ? of(BOARDS, 1) : cfg.board, cfg.world === "mix" ? of(worlds, 1) : cfg.world);
}
function tiles() {
  $$(".tiles").forEach((g) => { const kind = g.dataset.kind, list = kind === "board" ? BOARDS : WORLDS, pics = (tiles[kind] ??= Object.keys(list).map((id) => (kind === "board" ? boardThumb(id) : worldThumb(id))));
    [...Object.keys(list), "mix"].forEach((id, i) => { const b = document.createElement("button"), pic = document.createElement("i"), name = document.createElement("span"); b.dataset.v = id; if (id === "mix") { pic.className = "mix"; pic.textContent = "?"; } else pic.style.background = kind === "board" ? `url(${pics[i]}) center/cover` : `url(${pics[i]}) center/86% no-repeat,${list[id].css}`; b.append(pic, name); g.append(b);
      b.onclick = () => { cfg[kind] = id; if (id === "mix") peek++; saveCfg(); options(); look(); }; });
  });
}

/* ---------- layout ---------- */
function layout() {
  const w = innerWidth, h = innerHeight, wide = w > h; document.body.classList.toggle("wide", wide);
  const pr = $("#prompt").getBoundingClientRect(), top = $("#top").getBoundingClientRect(), dock = $("#dock").getBoundingClientRect();
  if (screen === "start") { const b = $("#start .sheet").getBoundingClientRect(), t = $("#start header").getBoundingClientRect(); view.resize(w, h, wide ? { x: 10, y: t.bottom, w: Math.max(80, b.left - 20), h: Math.max(80, h - t.bottom - 10) } : { x: 10, y: t.bottom, w: w - 20, h: Math.max(70, b.top - t.bottom - 4) }); return; }
  if (screen === "result") { const b = $("#result .sheet").getBoundingClientRect(), y = top.bottom + 8; view.resize(w, h, wide ? { x: 10, y, w: Math.max(80, b.left - 24), h: h - y - 10 } : { x: 10, y, w: w - 20, h: Math.max(70, b.top - y - 8) }); return; }
  const y = Math.max(top.bottom + 44, pr.bottom) + 6;
  view.resize(w, h, wide ? { x: 12, y, w: dock.left - 20, h: h - y - 12 } : { x: 6, y, w: w - 12, h: dock.top - y - 6 });
  placeDice();
}
const dieSpot = () => { const b = $("#dieSlot").getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2, s: b.width * 0.6 }; };
const midSpot = (k) => { const s = view.safe, z = Math.min(s.w, s.h) * (k === undefined ? 0.4 : 0.27), x = s.x + s.w / 2, y = s.y + s.h / 2; return k === undefined ? { x, y, s: z } : { x: x + (k ? 1 : -1) * z * 1.05, y: y - z * 0.3, s: z }; };
function placeDice() { // puts the dice where the game state says they belong
  view.hideDice(); if (!S || screen !== "play" || busy) return;
  if (S.phase === "draw") [0, 1].forEach((k) => { const m = midSpot(k); view.setDie(k, m.x, m.y, m.s); view.dice[k].idle = true; });
  else if (S.phase === "roll" || S.phase === "place") { const p = R.player(S), d = dieSpot(); view.setDie(p, d.x, d.y, d.s, S.phase === "place" ? S.die : 0); view.dice[p].idle = S.phase === "roll"; }
}

/* ---------- playing ---------- */
function refresh() { // shows the current state and lets the right player act
  view.sync(S); choices(); placeDice(); hud(); saveGame(); if (S.phase !== "draw") view.who = R.player(S);
  audio.energy = S.board.filter(Boolean).length / S.board.length;
}
function choices() {
  const p = R.player(S); if (S.phase === "place" && !isAI(p)) {
    if (!S.left[p]) bonus = true;
    view.showFree(R.freeCells(S).map((cell) => { const g = R.gain(S, cell, p, bonus); return { cell, text: cfg.hints && (g.total > 1 || bonus) ? `+${g.total}` : "" }; }), p);
  } else view.showFree([], p);
}
function open(state, hist = []) {
  epoch++; rolling = false; S = state; past = hist; busy = false; bonus = false; note = ""; screen = "play"; view.auto = 0; view.snap = !view.n;
  $$(".modal").forEach((m) => (m.hidden = true)); $("#start").hidden = true; $("#play").hidden = false; document.body.dataset.screen = "play";
  look(); view.setSize(S.n); view.sky(S.pyramid - 1); hud(); layout(); view.home(); refresh(); step();
}
/** Moves the game on by itself where nobody has to tap. */
async function step() {
  const e = epoch, p = R.player(S);
  if (S.phase === "over" || S.phase === "pyramid") return finish();
  if (!isAI(p) || S.phase === "draw") return;
  await wait(S.phase === "roll" ? 650 : 750); if (e !== epoch || busy || screen !== "play") return;
  if (S.phase === "roll") rollDie(); else if (S.phase === "place") { const m = R.think(S, S.level); put(m.cell, m.bonus); }
}
async function drawDice() {
  if (busy || S?.phase !== "draw") return; const e = epoch; busy = true; audio.throwDie(); const dice = R.drawOrder(S); hud();
  await Promise.all(dice.map((v, k) => view.rollDie(k, v, midSpot(k), (x) => { audio.knock(x); buzz(8); }, "bounce"))); if (e !== epoch) return;
  if (S.phase === "draw") { await say(T.drawAgain, 1500); if (e !== epoch) return; busy = false; hud(); return; }
  const p = S.starter; audio.level(); pop(T.starts(name(p)), { clone: () => ({ project: () => ({ x: 0, y: 0 }) }) }, true, `var(--p${p})`); await say(T.starts(name(p)), 1300); if (e !== epoch) return;
  view.dice[1 - p].group.visible = false; await view.moveDie(p, dieSpot()); if (e !== epoch) return; busy = false; refresh(); step();
}
async function rollDie() {
  if (busy || S?.phase !== "roll") return; const e = epoch, p = R.player(S); busy = true; rolling = true; audio.throwDie(); const v = R.roll(S); hud(); view.showFree([], p);
  await view.rollDie(p, v, midSpot(), (x) => { audio.knock(x); buzz(10); view.shake = 7 * x; }); if (e !== epoch) return; rolling = false; saveGame(); hud();
  audio.land(v); view.shake = 9; buzz(25); bigNumber(v, p); await wait(620); if (e !== epoch) return; await view.moveDie(p, dieSpot(), 0.3); if (e !== epoch) return;
  busy = false; bonus = false; choices(); placeDice(); hud(); step();
}
async function put(cell, useBonus = bonus) {
  if (busy || S?.phase !== "place" || !R.isFree(S, cell)) return;
  const e = epoch, was = JSON.stringify(S), before = S.board.slice(), g = R.geometry(S.n), L = g.cells[cell].L, first = L > 0 && !before.some((v, i) => v && g.cells[i].L === L), pyramid = S.pyramid, r = R.place(S, cell, useBonus);
  if (!r) return; past.push(was); if (past.length > 400) past.shift(); busy = true; bonus = false; const pos = view.at(cell), hex = COLORS[cfg.colors[r.player]].hex;
  view.sync(S, cell); view.showFree([], r.player); saveGame(); view.drop(cell); $("#undo").disabled = true;
  await wait(255); if (e !== epoch) return;
  audio.drop(L); buzz(12); view.shake = 3 + L; view.ring(pos, hex, 1.5); view.spark(pos, [hex, "#ffffff", hex], 14, 3, 3, 0.2); pop(`+${r.ball}`, pos, false); hud(); audio.energy = S.board.filter(Boolean).length / S.board.length;
  if (r.bonus) { audio.bonus(); view.shake = 12; view.ring(pos, "#ffd84a", 4, 0.9); view.spark(pos, ["#ffd84a", "#fff", hex, "#ff7a1a"], 70, 5, 7, 0.34, 1.3); }
  if (r.squares.length) {
    await wait(170); if (e !== epoch) return; const k = r.squares.length; audio.square(k); view.shake = 8 + 4 * k; buzz([15, 30, 25]); pop(`${T.square(k)} +${k * 2}`, pos, true, "#fff");
    for (const q of r.squares) { const c = pos.clone().set(0, 0, 0); for (const i of g.squares[q]) { const a = view.at(i); c.add(a); view.ring(a, hex, 0.9, 0.8); view.spark(a, [hex, "#fff"], 9, 1.6, 5, 0.24, 1); } view.ring(c.multiplyScalar(0.25), "#ffffff", 3, 0.8); }
  }
  if (first) { await wait(r.squares.length || r.bonus ? 420 : 150); if (e !== epoch) return; const peak = L === S.n - 1; audio.level(); pop(peak ? T.peak : T.layer(L + 1), view.at(g.total - 1), true, "#ffd84a"); view.ring({ x: 0, y: pos.y, z: 0 }, "#fff", S.n * 0.8, 0.9); if (peak) view.confetti([hex]); }
  await wait(r.squares.length || r.bonus ? 380 : 160); if (e !== epoch) return; busy = false;
  if (S.lastRound && S.phase === "roll" && S.pyramid === pyramid) say(S.lastRound === "target" ? T.lastTarget(name(r.player), S.target) : T.lastBalls, 2300);
  refresh(); step();
}
const buzz = (p) => { try { if (cfg.sfx) navigator.vibrate?.(p); } catch {} };

/* Undo takes back one ball. Against the computer it goes back to your own last ball. */
const undoIndex = () => { for (let k = past.length - 1; k >= 0; k--) { if (!S.ai) return k; const s = JSON.parse(past[k]); if (R.player(s) === 0) return k; } return -1; };
const canUndo = () => past.length > 0 && undoIndex() >= 0;
function undo() {
  if (busy) return; const k = undoIndex(); if (k < 0) return; const old = S; S = JSON.parse(past[k]); past.length = k; epoch++; note = ""; bonus = false; audio.undo();
  if (S.pyramid === old.pyramid) old.board.forEach((v, i) => { if (v && !S.board[i]) { const at = view.at(i); view.spark(at, [COLORS[cfg.colors[R.owner(v)]].hex, "#fff"], 16, 2, 5, 0.22, 0.8); } }); else { view.sky(S.pyramid - 1); look(); }
  $("#result").hidden = true; if (screen !== "play") { screen = "play"; view.auto = 0; layout(); view.home(); } refresh(); step();
}

async function finish() {
  const e = epoch, over = S.phase === "over", w = S.winner; busy = false; view.hideDice(); view.showFree([], 0); note = ""; hud(); $("#prompt").hidden = true;
  audio.win(); view.auto = view.calm ? 0 : 0.35; if (over) view.confetti(w < 0 ? cfg.colors.map((c) => COLORS[c].hex) : [COLORS[cfg.colors[w]].hex]); else view.confetti(["#ffd84a"]);
  pop(over ? (w < 0 ? T.draw : T.wins(name(w))) : T.pyramidDone(S.pyramid), view.at(R.geometry(S.n).total - 1), true, "#ffd84a");
  await wait(2100); if (e !== epoch || screen !== "play") return; screen = "result"; results(); $("#result").hidden = false; layout(); $("#next").focus({ preventScroll: true });
}
function results() {
  const over = S.phase === "over", w = S.winner, parts = R.scorePyramid(S), all = R.scores(S);
  $("#resTitle").textContent = over ? (w < 0 ? T.draw : T.wins(name(w))) : T.pyramidDone(S.pyramid); $("#resInfo").textContent = over ? "" : T.keepGoing(S.target);
  $("#next").textContent = over ? T.again : T.next;
  const row = (l, f, c = "") => `<tr class="${c}"><th>${l}</th><td>${f(0)}</td><td>${f(1)}</td></tr>`;
  $("#resTable").innerHTML = `<tr><th></th>${[0, 1].map((k) => `<th class="chip c${k}">${name(k)}</th>`).join("")}</tr>` + row(T.rowBalls, (k) => parts[k].balls) + row(T.rowSquares, (k) => `${parts[k].squares} × 2`) + row(T.rowBonus, (k) => parts[k].bonus) + (S.pyramid > 1 ? row(T.rowCarried, (k) => S.carried[k]) : "") + row(T.rowTotal, (k) => all[k], "sum");
}
const fresh = () => { const s = R.newGame({ n: cfg.n, target: cfg.target, fast: !!cfg.fast }); s.ai = !!cfg.ai; s.level = cfg.level; s.look = Math.floor(Math.random() * 42); return s; };

/* ---------- menus ---------- */
function demo() { // a finished pyramid turns behind the start screen
  const s = R.newGame({ n: cfg.n, seed: 11 }); let k = 0; while (s.phase !== "pyramid" && s.phase !== "over" && k++ < 9999) { if (s.phase === "draw") R.drawOrder(s); else if (s.phase === "roll") R.roll(s); else { const m = R.think(s, 1, () => 0.5); R.place(s, m.cell, m.bonus); } }
  view.sync(s); view.showFree([], 0); view.hideDice();
}
function start() {
  epoch++; rolling = false; screen = "start"; busy = false; note = ""; document.body.dataset.screen = "start"; $$(".modal").forEach((m) => (m.hidden = true)); $("#play").hidden = true; $("#start").hidden = false; options(); look(); demo(); layout(); view.home(); view.elTo = 0.62; view.fit(); view.auto = view.calm ? 0 : 0.25;
}
function fillRules() { $("#rulesText").innerHTML = T.rulesHtml(S && screen !== "start" ? S.n : cfg.n, R.ballsEach(S && screen !== "start" ? S.n : cfg.n)); }
const show = (id, on = true) => { $(id).hidden = !on; if (on) { $(id + " .sheet").scrollTop = 0; $(id + " button").focus({ preventScroll: true }); } };

function controls() {
  tiles();
  addEventListener("pointerdown", () => audio.start(), true); addEventListener("keydown", () => audio.start(), true);
  document.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b && !b.disabled && b.id !== "die" && b.id !== "undo") audio.tap(); });
  const on = (q, f) => $(q).addEventListener("click", f), set = () => { saveCfg(); options(); };
  [0, 1].forEach((p) => {
    for (const c of Object.keys(COLORS)) { const b = document.createElement("button"); b.dataset.c = c; b.style.setProperty("--c", COLORS[c].hex); $(`#pal${p}`).append(b); b.onclick = () => { if (cfg.colors[1 - p] === c) cfg.colors[1 - p] = cfg.colors[p]; cfg.colors[p] = c; view.setColors([...cfg.colors]); set(); }; }
  });
  $$("[data-set]").forEach((b) => (b.onclick = () => { const [k, v] = b.dataset.set.split(":"); cfg[k] = k === "level" ? +v : !!+v; set(); layout(); }));
  $$("[data-lang]").forEach((b) => (b.onclick = () => { cfg.lang = b.dataset.lang; saveCfg(); words(); layout(); }));
  $$("[data-toggle]").forEach((b) => (b.onclick = () => { const k = b.dataset.toggle; cfg[k] = !cfg[k]; if (k === "music") audio.setMusic(cfg.music); if (k === "sfx") audio.setSfx(cfg.sfx); set(); if (k === "hints" && S && screen !== "start") choices(); }));
  const size = (d) => { cfg.n = Math.min(R.MAX_SIZE, Math.max(R.MIN_SIZE, cfg.n + d)); set(); demo(); layout(); }; on("#sizeLess", () => size(-1)); on("#sizeMore", () => size(1));
  const target = (d) => { const i = Math.max(0, TARGETS.indexOf(cfg.target)); cfg.target = TARGETS[Math.min(TARGETS.length - 1, Math.max(0, i + d))]; set(); }; on("#targetLess", () => target(-1)); on("#targetMore", () => target(1));
  on("#go", () => open(fresh())); on("#resume", () => { if (S && S.phase !== "over") return open(S, past); const g = store.get("game"); if (g?.S?.board?.length === R.geometry(g?.S?.n || 4).total) open(g.S, g.past || []); });
  $$("[data-rules]").forEach((b) => (b.onclick = () => { fillRules(); show("#rules"); })); on("#rulesClose", () => show("#rules", false));
  on("#menu", () => show("#pause")); on("#back", () => show("#pause", false)); on("#quit", start); on("#looksOpen", () => { show("#pause", false); show("#looks"); }); on("#looksClose", () => show("#looks", false)); on("#resMenu", start); on("#resUndo", undo);
  on("#next", () => { if (S.phase === "over") open(fresh()); else open(R.nextPyramid(S), past); });
  on("#undo", undo); on("#die", rollDie); on("#draw", drawDice); on("#view", () => view.home(!view.top));
  on("#bonus", () => { bonus = !bonus; choices(); hud(); });

  // tap a place, drag to turn, pinch to zoom
  const cv = $("#c"), P = new Map(); let moved = 0, multi = false, gap = 0, mid = null;
  cv.addEventListener("pointerdown", (e) => { if (e.isPrimary) P.clear(); try { cv.setPointerCapture(e.pointerId); } catch {} P.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (P.size === 1) { moved = 0; multi = false; } else { multi = true; gap = 0; } });
  cv.addEventListener("pointermove", (e) => {
    const p = P.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; moved += Math.hypot(dx, dy); if (screen === "start") { view.az = view.azTo -= dx * 0.008; return; }
    if (P.size === 2) { const [a, b] = [...P.values()], d = Math.hypot(a.x - b.x, a.y - b.y), m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; if (gap) { zoom(d / gap); view.pan.x += m.x - mid.x; view.pan.y += m.y - mid.y; } gap = d; mid = m; }
    else if (moved > 9 && !multi) { view.azTo -= dx * 0.008; view.elTo = Math.min(1.5, Math.max(0.35, view.elTo + dy * 0.006)); view.top = false; }
  });
  const zoom = (k) => { view.zoom = Math.min(3.2, Math.max(0.8, view.zoom * k)); if (view.zoom < 1.05) view.pan = { x: 0, y: 0 }; };
  cv.addEventListener("wheel", (e) => { e.preventDefault(); zoom(Math.exp(-e.deltaY * 0.0012)); }, { passive: false });
  const up = (e) => { if (!P.delete(e.pointerId)) return; if (e.type === "pointerup" && !P.size && !multi && moved <= 9) tap(e.clientX, e.clientY); if (P.size === 1) gap = 0; }; cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up); cv.addEventListener("lostpointercapture", (e) => P.delete(e.pointerId));
  addEventListener("keydown", (e) => {
    const modal = $$(".modal").find((m) => !m.hidden); if (e.key === "Escape") { if (!$("#rules").hidden) show("#rules", false); else if (!$("#looks").hidden) show("#looks", false); else if (!$("#pause").hidden) show("#pause", false); else if (screen === "play") show("#pause"); return; }
    if (modal || screen !== "play" || !S) return; const k = e.key.toLowerCase(), act = k === "enter" || k === " ";
    if (k === "u" || (k === "z" && (e.ctrlKey || e.metaKey))) undo(); else if (k === "b" && !$("#bonus").disabled) $("#bonus").click(); else if (k === "v") $("#view").click();
    else if (act && (document.activeElement === document.body || document.activeElement?.disabled)) { e.preventDefault(); if (S.phase === "draw") drawDice(); else if (isAI(R.player(S))) return; else if (S.phase === "roll") rollDie(); else if (view.aim >= 0) put(view.aim); }
    else if (k.startsWith("arrow") && view.free.length) {
      e.preventDefault(); document.activeElement?.blur(); const at = view.free.find((f) => f.cell === view.aim); if (!at) view.aim = view.free[0].cell;
      else { const a = view.project(at.pos), [ux, uy] = { arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, -1], arrowdown: [0, 1] }[k]; let b = null, m = 1e9; for (const f of view.free) { const q = view.project(f.pos), x = q.x - a.x, y = q.y - a.y, al = x * ux + y * uy, si = Math.abs(x * uy) + Math.abs(y * ux); if (al > 4 && al + si * 2 < m) { m = al + si * 2; b = f; } } if (b) view.aim = b.cell; } hud();
    }
  });
  addEventListener("resize", layout); addEventListener("orientationchange", () => setTimeout(layout, 250));
}
function tap(x, y) {
  if (!S || screen !== "play" || busy) return; if (S.phase === "draw") return drawDice(); if (isAI(R.player(S))) return; if (S.phase === "roll") return rollDie(); if (S.phase !== "place") return;
  const c = view.pick(x, y); if (c < 0) { view.aim = -1; hud(); return; }
  if (view.cellPx() < 34 && view.aim !== c) { view.aim = c; audio.tap(); hud(); return; } // small places: aim first, then confirm
  put(c);
}

/* ---------- go ---------- */
async function main() {
  try { await Promise.race([Promise.all([document.fonts.load('400 40px "Titan One"', "Ażółć +12"), document.fonts.load('600 16px "Baloo 2"', "Ażółć")]), wait(2500)]); } catch {}
  try { view = new Scene($("#c")); } catch (e) { console.error(e); $("#load").textContent = T.noGL; return; }
  view.setColors([...cfg.colors]); controls(); view.snap = true; words(); view.setSize(cfg.n); start(); view.snap = true; layout(); view.snap = true; view.elTo = 0.62; view.fit(); $("#load").remove();
  let last = performance.now(), slow = 0, count = 0; const loop = (t) => { if (!window.MP.stop) requestAnimationFrame(loop); const dt = (t - last) / 1000; last = t; view.frame(dt); if (dt < 0.25) { slow += dt; if (++count === 90) { if (slow / count > 0.029) view.lighter(); slow = count = 0; } } };
  window.MP = { get S() { return S; }, get busy() { return busy; }, view, audio, R, cfg, open, put, rollDie, drawDice, undo, start }; requestAnimationFrame(loop);
}
main();
