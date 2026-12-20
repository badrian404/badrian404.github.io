/* Gadget Lab - the game: drawing, dragging parts, buttons, sounds. */
(function () {
  'use strict';
  var C = window.GadgetCore, LEVELS = window.GADGET_LEVELS, M = C.Matter;
  var W = C.W, H = C.H, GROUND = C.GROUND;
  var SNAP = 10;

  // Free Build: every part, as many as you like, nothing to win.
  var SANDBOX = {
    name: 'Free Build', sandbox: true, wired: true, target: null, parts: [], solution: [],
    goal: 'Build any machine you like, then press GO!',
    tip: 'Tap a part and press \uD83D\uDD17 to connect it: wire batteries and solar panels to bulbs, motors and cars, wire buttons to what they should switch, and tie ropes to balls and crates.',
    tools: {}
  };
  function newId() { return 'p' + Math.random().toString(36).slice(2, 9); }
  ['plank', 'trampoline', 'conveyor', 'fan', 'ball', 'bowling', 'balloon', 'crate', 'domino',
    'wall', 'basket', 'button', 'gate', 'seesaw', 'spikes',
    'lamp', 'lens', 'solar', 'battery', 'bulb', 'motor', 'car',
    'beachball', 'bouncy', 'steel', 'basketball', 'rope'].forEach(function (k) { SANDBOX.tools[k] = Infinity; });
  var CATEGORIES = [
    { name: 'All', types: null },
    { name: 'Moving', types: ['plank', 'trampoline', 'conveyor', 'fan', 'seesaw', 'wall', 'basket'] },
    { name: 'Balls & things', types: ['ball', 'bowling', 'beachball', 'bouncy', 'steel', 'basketball', 'balloon', 'crate', 'domino'] },
    { name: 'Switches & Ropes', types: ['button', 'gate', 'spikes', 'rope'] },
    { name: '\u26A1 Light & Power', types: ['lamp', 'lens', 'solar', 'battery', 'bulb', 'motor', 'car'] }
  ];
  var toolCat = 0;
  var WORLDS = [
    { start: 0, name: 'World 1 \u00B7 Getting Started' },
    { start: 11, name: 'World 2 \u00B7 Tricky Machines' },
    { start: 21, name: 'World 3 \u00B7 Inventor Challenges' },
    { start: 31, name: 'World 4 \u00B7 Light & Power \u26A1' }
  ];
  var FIRST_CHAIN = LEVELS.findIndex(function (l) { return !!l.chain; });
  if (FIRST_CHAIN < 0) FIRST_CHAIN = LEVELS.length;
  if (FIRST_CHAIN > 41) WORLDS.push({ start: 41, name: 'World 5 \u00B7 Expert Inventor \uD83E\uDDE0' });
  if (FIRST_CHAIN < LEVELS.length) WORLDS.push({ start: FIRST_CHAIN, name: 'World 6 \u00B7 Big Builds \uD83C\uDFD7\uFE0F (machines in stages)' });

  // Parts that belong to this stage only (earlier stages' parts are yours already).
  function stageSolution() {
    var sol = level.solution || [];
    return sol.slice((level.baseSolution || []).length);
  }
  function stageLocked(i) {
    var lv = LEVELS[i];
    return !!(lv && lv.chain && lv.chain.stage > 1 && !solved(i - 1));
  }
  function plain(spec) { var c = {}; for (var k in spec) if (k !== 'uid') c[k] = spec[k]; return c; }

  // ---------- state ----------
  var levelIndex = 0, level = null, placed = [], sim = null;
  var mode = 'build';           // build | play | won
  var selected = null;          // a spec from `placed`
  var drag = null;              // { spec, fromToolbox, offX, offY, valid, prev }
  var hintStep = 0;
  var particles = [];
  var t = 0;                    // animation clock (seconds)
  var nudged = false;           // shown the "try again" message this run?
  var uid = 1;
  var progress = loadProgress();
  var soundOn = progress.sound !== false;

  // ---------- DOM ----------
  var $ = function (id) { return document.getElementById(id); };
  var canvas = $('board'), ctx = canvas.getContext('2d');
  var stage = $('stage');
  var scale = 1, dpr = 1;

  function loadProgress() {
    try { return JSON.parse(localStorage.getItem('gadgetLab') || '{}') || {}; } catch (e) { return {}; }
  }
  function saveProgress() {
    try { localStorage.setItem('gadgetLab', JSON.stringify(progress)); } catch (e) { /* private mode */ }
  }
  function solved(i) { return !!(progress.solved && progress.solved[i]); }

  // ---------- sound (tiny synth, no files needed) ----------
  var audio = null;
  function ac() {
    if (!soundOn) return null;
    if (!audio) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      audio = new AC();
    }
    if (audio.state === 'suspended') audio.resume();
    return audio;
  }
  function tone(freq, dur, type, vol, slideTo, delay) {
    var a = ac(); if (!a) return;
    var t0 = a.currentTime + (delay || 0);
    var o = a.createOscillator(), g = a.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(vol || 0.2, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    o.connect(g); g.connect(a.destination);
    o.start(t0); o.stop(t0 + dur + 0.02);
  }
  function noise(dur, vol, freq) {
    var a = ac(); if (!a) return;
    var len = Math.floor(a.sampleRate * dur), buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    var s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = buf; f.type = 'bandpass'; f.frequency.value = freq || 1200; g.gain.value = vol || 0.3;
    s.connect(f); f.connect(g); g.connect(a.destination); s.start();
  }
  var lastHit = 0;
  var SFX = {
    pick: function () { tone(660, 0.08, 'triangle', 0.15); },
    place: function () { tone(330, 0.1, 'triangle', 0.2, 220); },
    nope: function () { tone(200, 0.18, 'square', 0.08, 120); },
    turn: function () { tone(520, 0.06, 'triangle', 0.12); },
    boing: function () { tone(180, 0.35, 'sine', 0.3, 520); },
    hit: function (p) {
      var now = performance.now(); if (now - lastHit < 60) return; lastHit = now;
      noise(0.06, 0.15 * p + 0.05, 500 + 900 * p);
    },
    pop: function () { noise(0.2, 0.5, 2500); },
    burn: function () { noise(0.35, 0.35, 3500); noise(0.25, 0.2, 900); },
    powerOn: function () { tone(300, 0.25, 'sawtooth', 0.06, 900); tone(1200, 0.15, 'sine', 0.12, null, 0.2); },
    powerOff: function () { tone(700, 0.25, 'sawtooth', 0.05, 200); },
    click: function () { tone(900, 0.05, 'square', 0.12); tone(1300, 0.06, 'square', 0.1, null, 0.05); },
    gate: function () { tone(500, 0.3, 'sawtooth', 0.08, 150); },
    whoosh: function () { noise(0.5, 0.25, 700); },
    go: function () { tone(440, 0.1, 'triangle', 0.15); tone(660, 0.12, 'triangle', 0.15, null, 0.08); },
    win: function () {
      [523, 659, 784, 1047].forEach(function (f, i) { tone(f, 0.25, 'triangle', 0.2, null, i * 0.12); });
      tone(1319, 0.5, 'sine', 0.15, null, 0.5);
    }
  };
  function sfx(name, p) { if (soundOn && SFX[name]) { try { SFX[name](p); } catch (e) { /* ignore */ } } }

  // ---------- level setup ----------
  function loadLevel(i) {
    var sandbox = i === 'sandbox';
    if (sandbox) {
      levelIndex = -1;
      level = SANDBOX;
      placed = (progress.sandbox || []).map(function (s) { var c = Object.assign({}, s); c.uid = uid++; if (!c.id) c.id = newId(); return c; });
    } else {
      levelIndex = Math.max(0, Math.min(LEVELS.length - 1, +i || 0));
      level = LEVELS[levelIndex];
      placed = [];
      if (level.chain && level.chain.stage > 1) {
        // Big Build: start from the machine you built in the stage before.
        var saved = progress.chainSave && progress.chainSave[levelIndex - 1];
        placed = (saved || level.baseSolution || []).map(function (sp) { var c = plain(sp); c.uid = uid++; return c; });
      }
    }
    selected = null;
    drag = null;
    linkFrom = null;
    history = [];
    hintStep = 0;
    particles = [];
    mode = 'build';
    progress.last = sandbox ? 'sandbox' : levelIndex; saveProgress();
    $('lvlNum').textContent = sandbox ? '\uD83C\uDFA8 Free Build'
      : level.chain ? '\uD83C\uDFD7\uFE0F Stage ' + level.chain.stage + ' / ' + level.chain.stages : 'Level ' + (levelIndex + 1);
    $('lvlName').hidden = sandbox;
    $('lvlName').textContent = level.chain ? level.chain.name : level.name;
    $('goalText').textContent = level.goal;
    rebuild();
    var carried = level.chain && level.chain.stage > 1 && placed.length;
    if (carried) {
      // Drop any carried part that no longer fits (it goes back to the toolbox).
      var dropped = 0;
      for (var k = placed.length - 1; k >= 0; k--) {
        var it = itemFor(placed[k]);
        if (!it || sim.isBlocked(it) || remainingRaw(placed[k].type) < 0) { placed.splice(k, 1); dropped++; rebuild(); }
      }
    }
    buildToolbox();
    updateButtons();
    hideToast();
    if (carried) showToast('Your machine from Stage ' + (level.chain.stage - 1) + ' is here! ' + level.goal, 4500);
    else showToast(level.goal, 2600);
  }

  function rebuild() {
    sim = new C.Sim(level, placed);
    if (level.sandbox && mode === 'build') {
      progress.sandbox = placed.map(function (s) {
        var c = {}; for (var k in s) if (k !== 'uid') c[k] = s[k]; return c;
      });
      saveProgress();
    }
  }

  function itemFor(spec) {
    if (!sim) return null;
    for (var i = 0; i < sim.items.length; i++) if (sim.items[i].spec === spec) return sim.items[i];
    return null;
  }

  function remainingRaw(type) {
    var n = level.tools[type] || 0;
    for (var i = 0; i < placed.length; i++) if (placed[i].type === type) n--;
    return n;
  }

  function remaining(type) {
    if (level.sandbox) return Infinity;
    var n = level.tools[type] || 0;
    for (var i = 0; i < placed.length; i++) if (placed[i].type === type) n--;
    return n;
  }

  // ---------- toolbox ----------
  function buildToolbox() {
    var box = $('toolbox');
    box.innerHTML = '';
    var types = Object.keys(level.tools);
    var cats = $('toolCats');
    cats.hidden = !level.sandbox;
    if (level.sandbox) {
      cats.innerHTML = '';
      CATEGORIES.forEach(function (c, i) {
        var b = document.createElement('button');
        b.textContent = c.name;
        b.className = i === toolCat ? 'on' : '';
        b.addEventListener('click', function () { toolCat = i; buildToolbox(); box.scrollLeft = 0; });
        cats.appendChild(b);
      });
      var only = CATEGORIES[toolCat].types;
      if (only) types = types.filter(function (k) { return only.indexOf(k) >= 0; });
    }
    if (!types.length) { box.innerHTML = '<span class="empty">No parts needed!</span>'; return; }
    types.forEach(function (type) {
      var el = document.createElement('div');
      el.className = 'tool';
      el.dataset.type = type;
      var cv = document.createElement('canvas');
      cv.width = 160; cv.height = 96;
      el.appendChild(cv);
      var lab = document.createElement('div'); lab.className = 'label'; lab.textContent = C.PARTS[type].name;
      el.appendChild(lab);
      var cnt = document.createElement('div'); cnt.className = 'count';
      el.appendChild(cnt);
      drawIcon(cv, type);
      el.addEventListener('pointerdown', function (e) { startToolDrag(e, type); });
      box.appendChild(el);
    });
    updateToolbox();
  }

  function updateToolbox() {
    var cards = document.querySelectorAll('.tool');
    for (var i = 0; i < cards.length; i++) {
      var n = remaining(cards[i].dataset.type);
      cards[i].querySelector('.count').textContent = n === Infinity ? '\u221E' : n;
      cards[i].classList.toggle('used-up', n <= 0);
    }
  }

  function drawIcon(cv, type) {
    var iconAngle = { plank: -12, conveyor: -12, lens: 0, solar: -12, motor: -30 }[type] || 0;
    var s = new C.Sim({ parts: [], tools: {} }, [{ type: type, x: 500, y: 300, angle: iconAngle, dir: 1, on: true }]);
    var item = s.items[s.items.length - 1];
    var g = cv.getContext('2d');
    var b = { min: { x: 1e9, y: 1e9 }, max: { x: -1e9, y: -1e9 } };
    item.bodies.forEach(function (bd) {
      b.min.x = Math.min(b.min.x, bd.bounds.min.x); b.min.y = Math.min(b.min.y, bd.bounds.min.y);
      b.max.x = Math.max(b.max.x, bd.bounds.max.x); b.max.y = Math.max(b.max.y, bd.bounds.max.y);
    });
    var w = b.max.x - b.min.x, h = b.max.y - b.min.y;
    if (type === 'balloon') h += 40;
    if (type === 'seesaw') h += 50;
    var k = Math.min((cv.width - 16) / w, (cv.height - 16) / h, 1.6);
    var cy = (b.min.y + b.max.y) / 2 + (type === 'balloon' ? 20 : type === 'seesaw' ? 22 : 0);
    g.setTransform(k, 0, 0, k, cv.width / 2 - (b.min.x + b.max.x) / 2 * k, cv.height / 2 - cy * k);
    drawItem(g, item, { icon: true });
  }

  // ---------- coordinates ----------
  function resize() {
    var r = stage.getBoundingClientRect();
    var availW = r.width - 20, availH = r.height - 8;
    var w = Math.max(200, Math.min(availW, availH * W / H));
    var h = w * H / W;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    scale = w / W;
    $('rotateTip').hidden = !(window.innerHeight > window.innerWidth && window.innerWidth < 700);
    placePartBar();
  }

  function toWorld(e) {
    var r = canvas.getBoundingClientRect();
    var bw = (r.width - canvas.clientWidth) / 2; // border
    return { x: (e.clientX - r.left - bw) / scale, y: (e.clientY - r.top - bw) / scale, inside: e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom };
  }
  function snap(v) { return Math.round(v / SNAP) * SNAP; }

  // ---------- dragging ----------
  function startToolDrag(e, type) {
    if (mode !== 'build') { showToast('Press Stop first to change your machine.'); return; }
    if (remaining(type) <= 0) { sfx('nope'); showToast('No more ' + C.PARTS[type].name.toLowerCase() + 's left!'); return; }
    e.preventDefault();
    ac();
    var spec = { type: type, x: -1000, y: -1000, angle: type === 'lens' ? 90 : 0, dir: 1, uid: uid++ };
    if (level.sandbox) {
      spec.id = newId();
      if (type === 'button') spec.triggers = [];
      if (type === 'battery' || type === 'solar') spec.wires = [];
    }
    drag = { spec: spec, fromToolbox: true, offX: 0, offY: e.pointerType === 'touch' ? -60 / Math.max(scale, 0.2) : 0, valid: false, onBoard: false };
    select(null);
    sfx('pick');
    moveDrag(e);
  }

  function hitTest(p) {
    var best = null;
    for (var i = placed.length - 1; i >= 0; i--) {
      var it = itemFor(placed[i]);
      if (!it) continue;
      for (var j = 0; j < it.bodies.length; j++) {
        var b = it.bodies[j];
        // A little slack so thin planks are easy to grab with a finger.
        var offsets = [[0, 0], [0, 12], [0, -12], [12, 0], [-12, 0]];
        for (var k = 0; k < offsets.length; k++) {
          var q = { x: p.x + offsets[k][0], y: p.y + offsets[k][1] };
          if (M.Vertices.contains(b.vertices, q)) { best = placed[i]; break; }
        }
        if (best) return best;
      }
      var r = it.goalRect;
      if (r && p.x > r.x && p.x < r.x + r.w && p.y > r.y && p.y < r.y + r.h) return placed[i];
    }
    return null;
  }

  canvas.addEventListener('pointerdown', function (e) {
    ac();
    var p = toWorld(e);
    if (mode !== 'build') return;
    if (linkFrom) { // finishing a connection
      e.preventDefault();
      var target = hitTest(p), from = linkFrom;
      linkFrom = null;
      if (!target || target === from) { showToast('Connecting cancelled.'); select(from); return; }
      doLink(from, target);
      select(from);
      return;
    }
    var hit = hitTest(p);
    if (!hit) { select(null); return; }
    e.preventDefault();
    drag = {
      spec: hit, fromToolbox: false, offX: hit.x - p.x, offY: hit.y - p.y,
      prev: { x: hit.x, y: hit.y }, before: snapshot(), moved: false, startX: e.clientX, startY: e.clientY, valid: true, onBoard: true
    };
    select(hit);
  });

  window.addEventListener('pointermove', function (e) {
    if (drag) moveDrag(e);
    if (linkFrom) pointerWorld = toWorld(e);
  });
  window.addEventListener('pointerup', function (e) { if (drag) endDrag(e); });
  window.addEventListener('pointercancel', function () {
    if (!drag) return;
    if (!drag.fromToolbox) { drag.spec.x = drag.prev.x; drag.spec.y = drag.prev.y; }
    drag = null; rebuild(); updateToolbox();
  });

  function moveDrag(e) {
    var p = toWorld(e);
    if (!drag.fromToolbox && !drag.moved) {
      if (Math.abs(e.clientX - drag.startX) + Math.abs(e.clientY - drag.startY) < 6) return;
      drag.moved = true;
      hidePartBar();
    }
    drag.onBoard = p.inside;
    drag.spec.x = snap(p.x + drag.offX);
    drag.spec.y = snap(p.y + drag.offY);
    // Check if this spot is free.
    var others = placed.filter(function (s) { return s !== drag.spec; });
    // If the spot overlaps something, try nudging the part a little so it
    // sits neatly on top of shelves instead of being rejected.
    var baseY = drag.spec.y, baseX = drag.spec.x;
    var tries = [[0, 0], [0, -10], [0, -20], [0, 10], [-10, 0], [10, 0], [0, -30], [0, 20]];
    for (var i = 0; i < tries.length; i++) {
      drag.spec.x = baseX + tries[i][0];
      drag.spec.y = baseY + tries[i][1];
      var test = new C.Sim(level, others.concat([drag.spec]));
      drag.item = test.items[test.items.length - 1];
      drag.valid = drag.onBoard && !test.isBlocked(drag.item);
      if (drag.valid || !drag.onBoard) break;
    }
    if (!drag.valid) { drag.spec.x = baseX; drag.spec.y = baseY; drag.item = new C.Sim(level, others.concat([drag.spec])).items.slice(-1)[0]; }
  }

  function endDrag(e) {
    var d = drag; drag = null;
    if (d.fromToolbox) {
      if (d.onBoard && d.valid) {
        pushHistory();
        placed.push(d.spec);
        sfx('place');
        rebuild();
        select(d.spec);
      } else if (d.onBoard) {
        sfx('nope'); showToast('Oops! That spot is taken. Try somewhere else.');
      }
    } else {
      if (!d.moved) { select(d.spec); rebuild(); return; }
      if (!d.onBoard || d.valid) pushHistory(d.before);
      if (!d.onBoard) {
        // Dragged off the board: put it back in the toolbox.
        placed.splice(placed.indexOf(d.spec), 1);
        unlinkAll(d.spec);
        select(null);
        sfx('turn');
      } else if (!d.valid) {
        d.spec.x = d.prev.x; d.spec.y = d.prev.y;
        sfx('nope'); showToast('Oops! That spot is taken.');
        select(d.spec);
      } else {
        sfx('place');
        select(d.spec);
      }
      rebuild();
    }
    updateToolbox();
    updateButtons();
    placePartBar();
  }

  // ---------- selected part toolbar ----------
  function select(spec) {
    selected = spec;
    placePartBar();
  }
  function hidePartBar() { $('partBar').hidden = true; }
  function placePartBar() {
    var bar = $('partBar');
    if (!selected || mode !== 'build' || drag) { bar.hidden = true; return; }
    var it = itemFor(selected);
    if (!it) { bar.hidden = true; return; }
    var info = C.PARTS[selected.type];
    bar.querySelector('[data-act=left]').hidden = !info.rotate;
    bar.querySelector('[data-act=right]').hidden = !info.rotate;
    bar.querySelector('[data-act=flip]').hidden = !info.flip;
    var pw = bar.querySelector('[data-act=power]');
    var switchable = selected.type === 'fan' || selected.type === 'conveyor';
    var nm = selected.type === 'fan' ? 'Fan' : 'Conveyor';
    pw.hidden = !(switchable && level.sandbox);
    pw.classList.toggle('on', selected.on !== false);
    pw.classList.toggle('off', selected.on === false);
    pw.title = selected.on === false ? nm + ' is OFF - tap to turn on' : nm + ' is ON - tap to turn off';
    bar.querySelector('[data-act=link]').hidden = !(level.sandbox && linkKind(selected.type));
    var b = it.bodies[0].bounds;
    var cr = canvas.getBoundingClientRect(), sr = stage.getBoundingClientRect();
    var border = (cr.width - canvas.clientWidth) / 2;
    var x = cr.left - sr.left + border + ((b.min.x + b.max.x) / 2) * scale;
    var y = cr.top - sr.top + border + b.min.y * scale - 10;
    if (y < 70) y = cr.top - sr.top + border + b.max.y * scale + 70;
    bar.hidden = false;
    var half = bar.offsetWidth / 2;
    x = Math.max(half + 4, Math.min(sr.width - half - 4, x));
    bar.style.left = x + 'px';
    bar.style.top = y + 'px';
  }

  $('partBar').addEventListener('pointerdown', function (e) { e.stopPropagation(); });
  $('partBar').addEventListener('click', function (e) {
    var btn = e.target.closest('button');
    if (!btn || !selected) return;
    partAction(btn.dataset.act);
  });

  function partAction(act) {
    if (!selected || mode !== 'build') return;
    var spec = selected, info = C.PARTS[spec.type];
    if (act === 'link') { startLink(spec); return; }
    if (act === 'remove') {
      pushHistory();
      placed.splice(placed.indexOf(spec), 1);
      unlinkAll(spec);
      select(null); rebuild(); updateToolbox(); updateButtons(); sfx('turn');
      return;
    }
    var before = { angle: spec.angle, dir: spec.dir, on: spec.on }, snap = snapshot();
    if (act === 'left' && info.rotate) spec.angle = normAngle(spec.angle - info.rotate);
    else if (act === 'right' && info.rotate) spec.angle = normAngle(spec.angle + info.rotate);
    else if (act === 'flip' && info.flip) spec.dir = spec.dir === -1 ? 1 : -1;
    else if (act === 'power' && (spec.type === 'fan' || spec.type === 'conveyor')) spec.on = spec.on === false;
    else return;
    rebuild();
    if (sim.isBlocked(itemFor(spec))) {
      spec.angle = before.angle; spec.dir = before.dir; spec.on = before.on; rebuild();
      sfx('nope'); showToast('No room to turn it here!');
    } else {
      pushHistory(snap);
      sfx('turn');
    }
    placePartBar();
  }
  // ---------- undo ----------
  var history = [];
  function snapshot() { return JSON.stringify(placed.map(plain)); }
  function pushHistory(snap) {
    history.push(snap || snapshot());
    if (history.length > 80) history.shift();
    updateUndo();
  }
  function updateUndo() { $('btnUndo').disabled = mode !== 'build' || !history.length; }
  function undo() {
    if (mode !== 'build' || !history.length) return;
    placed = JSON.parse(history.pop()).map(function (sp) { var c = plain(sp); c.uid = uid++; return c; });
    linkFrom = null;
    select(null);
    rebuild(); updateToolbox(); updateButtons();
    sfx('turn');
  }

  // ---------- connecting parts (Free Build) ----------
  var linkFrom = null, pointerWorld = null;
  function linkKind(type) {
    if (type === 'rope') return 'rope';
    if (C.POWER_SOURCES[type]) return 'source';
    if (type === 'button') return 'button';
    if (C.POWERED[type] || C.SWITCHABLE[type] || C.TIEABLE[type]) return 'thing';
    return null;
  }
  // Can these two be connected? Returns { kind, a, b } with a = rope/source/button.
  function linkPair(x, y) {
    var pairs = [[x, y], [y, x]];
    for (var i = 0; i < 2; i++) {
      var a = pairs[i][0], b = pairs[i][1];
      if (a.type === 'rope' && C.TIEABLE[b.type]) return { kind: 'rope', a: a, b: b };
      if (C.POWER_SOURCES[a.type] && C.POWERED[b.type]) return { kind: 'wire', a: a, b: b };
      if (a.type === 'button' && C.SWITCHABLE[b.type]) return { kind: 'signal', a: a, b: b };
    }
    return null;
  }
  function startLink(spec) {
    linkFrom = spec;
    pointerWorld = null;
    hidePartBar();
    var msg = {
      rope: 'Now tap a ball, crate or balloon to tie the rope to it.',
      source: 'Now tap a light bulb, motor or car to wire it up.',
      button: 'Now tap what this button should switch: a gate, fan, conveyor, lamp, bulb, motor or car.'
    }[linkKind(spec.type)] || 'Now tap the part to connect it to.';
    showToast('\uD83D\uDD17 ' + msg + ' (Tap empty space to cancel.)', 6000);
    sfx('pick');
  }
  function doLink(x, y) {
    var pr = linkPair(x, y);
    if (!pr) { sfx('nope'); showToast('Those two can\u2019t be connected. Ropes tie to balls and crates, wires go from batteries and solar panels to bulbs, motors and cars, and buttons connect to gates, fans, conveyors, lamps and electric things.', 6000); return; }
    var a = pr.a, b = pr.b, on;
    pushHistory();
    if (!b.id) b.id = newId();
    if (pr.kind === 'rope') {
      on = a.holds !== b.id;
      a.holds = on ? b.id : undefined;
      showToast(on ? 'Tied! \uD83E\uDEA2' : 'Untied.');
    } else {
      var key = pr.kind === 'wire' ? 'wires' : 'triggers';
      a[key] = (a[key] || []).slice();
      var k = a[key].indexOf(b.id);
      on = k < 0;
      if (on) a[key].push(b.id); else a[key].splice(k, 1);
      showToast(on ? (pr.kind === 'wire' ? 'Wired up! \u26A1' : 'Connected to the button!') : 'Connection removed.');
    }
    sfx(on ? 'place' : 'turn');
    rebuild();
  }
  function unlinkAll(spec) {
    if (!spec.id) return;
    placed.forEach(function (o) {
      if (o.holds === spec.id) o.holds = undefined;
      if (o.wires) o.wires = o.wires.filter(function (id) { return id !== spec.id; });
      if (o.triggers) o.triggers = o.triggers.filter(function (id) { return id !== spec.id; });
    });
  }

  function normAngle(a) {
    a = ((a + 180) % 360 + 360) % 360 - 180;
    return a;
  }

  // ---------- play / stop ----------
  function go() {
    linkFrom = null;
    if (mode === 'build') {
      ac();
      select(null);
      rebuild();
      sim.start();
      mode = 'play';
      nudged = false;
      sfx('go');
      hideToast();
    } else {
      mode = 'build';
      rebuild();
      $('win').hidden = true;
    }
    updateButtons();
  }

  function updateButtons() {
    updateUndo();
    var btn = $('btnGo');
    if (mode === 'build') { btn.innerHTML = '&#9654; GO!'; btn.classList.remove('stop'); }
    else { btn.innerHTML = '&#9632; Stop'; btn.classList.add('stop'); }
    $('btnClear').disabled = mode !== 'build' || placed.length === 0;
    var cards = document.querySelectorAll('.tool');
    for (var i = 0; i < cards.length; i++) cards[i].style.opacity = mode === 'build' ? '' : '0.5';
    if (mode === 'build') updateToolbox();
  }

  $('btnGo').addEventListener('click', go);
  $('btnUndo').addEventListener('click', undo);
  var clearArmed = 0;
  $('btnClear').addEventListener('click', function () {
    if (mode !== 'build') return;
    if (level.sandbox && placed.length > 3 && Date.now() - clearArmed > 2500) {
      clearArmed = Date.now();
      showToast('Tap Clear again to remove everything.', 2500);
      return;
    }
    clearArmed = 0;
    if (placed.length) pushHistory();
    placed = []; select(null); rebuild(); updateToolbox(); updateButtons(); sfx('turn');
  });
  $('btnHint').addEventListener('click', function () {
    if (mode !== 'build') go();
    if (level.sandbox) { showToast('\uD83D\uDCA1 ' + level.tip, 5000); return; }
    hintStep++;
    var sol = stageSolution();
    if (hintStep === 1 || !sol.length) {
      showToast('💡 ' + level.tip, 5000);
    } else {
      var shown = Math.min(hintStep - 1, sol.length);
      showToast(shown >= sol.length
        ? '💡 The see-through parts show one way to solve it!'
        : '💡 Try putting a part where the see-through one is.', 4000);
    }
  });
  $('btnSound').addEventListener('click', function () {
    soundOn = !soundOn;
    progress.sound = soundOn; saveProgress();
    $('btnSound').innerHTML = soundOn ? '&#128266;' : '&#128263;';
    if (soundOn) sfx('click');
  });
  $('btnLevels').addEventListener('click', function () { openMenu(); });
  $('btnNext').addEventListener('click', function () {
    $('win').hidden = true;
    if (levelIndex < LEVELS.length - 1) loadLevel(levelIndex + 1); else openMenu();
  });
  $('btnReplay').addEventListener('click', function () { $('win').hidden = true; mode = 'build'; rebuild(); updateButtons(); });

  window.addEventListener('keydown', function (e) {
    if (!$('menu').hidden) return;
    var k = e.key.toLowerCase();
    if (k === 'z' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); undo(); return; }
    if (k === ' ' || k === 'enter') { e.preventDefault(); if ($('win').hidden) go(); }
    else if (k === 'q' || k === 'arrowleft') partAction('left');
    else if (k === 'e' || k === 'r' || k === 'arrowright') partAction('right');
    else if (k === 'f') partAction('flip');
    else if (k === 'delete' || k === 'backspace') partAction('remove');
    else if (k === 'escape') { if (linkFrom) { linkFrom = null; showToast('Connecting cancelled.'); } select(null); }
  });

  // ---------- menu ----------
  function openMenu() {
    if (mode !== 'build') { mode = 'build'; rebuild(); updateButtons(); }
    var grid = $('levelGrid');
    grid.innerHTML = '';
    var free = document.createElement('button');
    free.className = 'freeBtn';
    free.innerHTML = '<span class="big">\uD83C\uDFA8</span><span><b>Free Build</b><br>Make your own crazy machine with every part!</span>';
    free.addEventListener('click', function () { ac(); $('menu').hidden = true; loadLevel('sandbox'); });
    grid.appendChild(free);
    LEVELS.forEach(function (lv, i) {
      WORLDS.forEach(function (w) {
        if (w.start !== i) return;
        var hd = document.createElement('h3');
        hd.className = 'worldHead';
        var done = 0, end = WORLDS.filter(function (x) { return x.start > i; }).map(function (x) { return x.start; })[0] || LEVELS.length;
        for (var k = i; k < end; k++) if (solved(k)) done++;
        hd.innerHTML = w.name + ' <span>' + done + ' / ' + (end - i) + ' \u2B50</span>';
        grid.appendChild(hd);
      });
      if (lv.chain && lv.chain.stage === 1) {
        var ch = document.createElement('h4');
        ch.className = 'chainHead';
        ch.textContent = lv.chain.name;
        grid.appendChild(ch);
      }
      var b = document.createElement('button');
      var locked = stageLocked(i);
      b.className = 'lvlBtn' + (solved(i) ? ' done' : '') + (locked ? ' locked' : '');
      var label = lv.chain ? 'Stage ' + lv.chain.stage : lv.name;
      b.innerHTML = '<span class="n">' + (locked ? '\uD83D\uDD12' : (i + 1)) + '</span><span>' + label + '</span>' + (solved(i) ? '<span class="star">⭐</span>' : '');
      b.addEventListener('click', function () {
        if (stageLocked(i)) { showToast('Finish Stage ' + (lv.chain.stage - 1) + ' of ' + lv.chain.name + ' first!'); return; }
        ac(); $('menu').hidden = true; loadLevel(i);
      });
      grid.appendChild(b);
    });
    $('menu').hidden = false;
  }

  // ---------- toast ----------
  var toastTimer = null;
  function showToast(msg, ms) {
    var el = $('toast');
    el.textContent = msg;
    el.hidden = false;
    el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, ms || 2400);
  }
  function hideToast() { $('toast').hidden = true; }

  // ---------- effects from the physics ----------
  function handleFx() {
    var fx = sim.fx;
    for (var i = 0; i < fx.length; i++) {
      var f = fx[i];
      if (f.type === 'hit') sfx('hit', f.power);
      else if (f.type === 'boing') { sfx('boing'); burst(f.x, f.y + 10, 6, ['#fff', '#ffcf3f'], 2); }
      else if (f.type === 'pop') { sfx('pop'); burst(f.x, f.y, 18, ['#ff5a5f', '#ffb3b5', '#fff'], 4); }
      else if (f.type === 'click') sfx('click');
      else if (f.type === 'gate') { sfx('gate'); burst(f.x, f.y, 14, ['#ffd23f', '#333'], 3); }
      else if (f.type === 'whoosh') sfx('whoosh');
      else if (f.type === 'win') win(f);
      else if (f.type === 'burn') { sfx('burn'); burst(f.x, f.y, 16, ['#ff9f1c', '#ffcf3f', '#ff5a5f', '#555'], 3); }
      else if (f.type === 'powerOn') sfx('powerOn');
      else if (f.type === 'powerOff') sfx('powerOff');
    }
    fx.length = 0;
  }

  function burst(x, y, n, colors, speed) {
    for (var i = 0; i < n; i++) {
      var a = Math.random() * Math.PI * 2, v = speed * (0.4 + Math.random());
      particles.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, life: 1, decay: 0.02 + Math.random() * 0.02,
        size: 3 + Math.random() * 4, color: colors[i % colors.length], g: 0.08 });
    }
  }
  function confetti() {
    var colors = ['#ff5a5f', '#ffcf3f', '#2fbf71', '#5cc8ff', '#b388ff', '#ff8fd8'];
    for (var i = 0; i < 140; i++) {
      particles.push({ x: Math.random() * W, y: -20 - Math.random() * 200, vx: (Math.random() - 0.5) * 2, vy: 1 + Math.random() * 3,
        life: 1, decay: 0.004 + Math.random() * 0.004, size: 5 + Math.random() * 6, color: colors[i % colors.length], g: 0.03,
        spin: Math.random() * 6, rect: true });
    }
  }

  function win(f) {
    mode = 'won';
    sfx('win');
    confetti();
    burst(f.x, f.y, 24, ['#ffcf3f', '#fff'], 5);
    progress.solved = progress.solved || {};
    progress.solved[levelIndex] = true;
    saveProgress();
    var last = levelIndex === LEVELS.length - 1;
    var allDone = LEVELS.every(function (_, i) { return solved(i); });
    $('winTitle').textContent = ['You did it!', 'Awesome!', 'Brilliant!', 'Great job!', 'Super inventor!'][levelIndex % 5];
    $('winText').textContent = last
      ? (allDone ? 'You solved every puzzle. You are a master inventor!' : 'That was the last level! Try any puzzles you skipped.')
      : 'Your machine worked! Ready for the next puzzle?';
    $('btnNext').innerHTML = last ? 'All levels' : 'Next level &#9654;';
    if (level.chain) {
      progress.chainSave = progress.chainSave || {};
      progress.chainSave[levelIndex] = placed.map(plain);
      saveProgress();
      var ch = level.chain;
      if (ch.stage < ch.stages) {
        $('winTitle').textContent = 'Stage ' + ch.stage + ' complete!';
        $('winText').textContent = 'Your machine comes with you to Stage ' + (ch.stage + 1) + '. Keep building!';
        $('btnNext').innerHTML = 'Next stage &#9654;';
      } else {
        $('winTitle').textContent = 'Machine finished!';
        $('winText').textContent = 'You built the whole ' + ch.name + ', all ' + ch.stages + ' stages!';
      }
    }
    setTimeout(function () { if (mode === 'won') $('win').hidden = false; }, 1300);
    updateButtons();
  }

  // ---------- main loop ----------
  var last = 0, acc = 0;
  function frame(ts) {
    var dt = Math.min(100, ts - (last || ts));
    last = ts;
    t += dt / 1000;
    if (mode === 'play' || mode === 'won') {
      acc += dt;
      var steps = 0;
      while (acc >= C.STEP_MS && steps < 6) { sim.step(); handleFx(); acc -= C.STEP_MS; steps++; }
      if (steps === 6) acc = 0;
      if (mode === 'play' && !nudged && !level.sandbox) {
        if (sim.state === 'lost') { nudged = true; showToast(sim.message + ' Press Stop and try again!', 4000); }
        else if ((sim.idleFrames > 150 && sim.frame > 120) || sim.frame > 60 * (level.chain ? 70 : 30)) {
          nudged = true; showToast('Almost! Press Stop and change your machine.', 4000);
        }
      }
    }
    for (var i = particles.length - 1; i >= 0; i--) {
      var p = particles[i];
      p.vy += p.g; p.x += p.vx; p.y += p.vy; p.life -= p.decay;
      if (p.life <= 0 || p.y > H + 40) particles.splice(i, 1);
    }
    render();
    requestAnimationFrame(frame);
  }

  // ---------- drawing ----------
  function render() {
    ctx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0);
    drawBackground(ctx);
    var items = sim.items;
    var i;
    // goals and wind first, so parts sit on top
    for (i = 0; i < items.length; i++) if (items[i].goalRect && !level.sandbox && items[i] === sim.goal) drawGoal(ctx, items[i]);
    for (i = 0; i < items.length; i++) if (items[i].type === 'fan') drawWind(ctx, items[i]);
    drawWires(ctx);
    drawBeams(ctx);
    if (drag && drag.item && drag.item.type === 'fan' && drag.onBoard) drawWind(ctx, drag.item, true);
    for (i = 0; i < items.length; i++) {
      var it = items[i];
      if (it.hidden) continue;
      if (drag && !drag.fromToolbox && drag.moved && it.spec === drag.spec) continue;
      drawItem(ctx, it, {});
    }
    // target marker
    if (mode === 'build' && sim.target) drawTargetMarker(ctx, sim.target);
    // hint ghosts
    if (mode === 'build' && hintStep > 1 && level.solution) {
      var ghosts = stageSolution().slice(0, hintStep - 1);
      var gs = new C.Sim({ parts: [], tools: {} }, ghosts);
      for (i = 0; i < gs.items.length; i++) {
        if (gs.items[i].hidden) continue;
        ctx.save(); ctx.globalAlpha = 0.35 + 0.15 * Math.sin(t * 4);
        drawItem(ctx, gs.items[i], { ghost: true });
        ctx.restore();
      }
    }
    // selected outline
    if (selected && mode === 'build' && !(drag && drag.moved)) {
      var si = itemFor(selected);
      if (si) outline(ctx, si, '#ffcf3f');
    }
    drawLinking(ctx);
    // part being dragged
    if (drag && drag.item && drag.onBoard && (drag.fromToolbox || drag.moved)) {
      ctx.save(); ctx.globalAlpha = 0.85;
      drawItem(ctx, drag.item, {});
      ctx.restore();
      outline(ctx, drag.item, drag.valid ? '#2fbf71' : '#ff5a5f');
    }
    drawParticles(ctx);
  }

  function drawBackground(g) {
    var sky = g.createLinearGradient(0, 0, 0, GROUND);
    sky.addColorStop(0, '#8fd8ff');
    sky.addColorStop(1, '#e3f6ff');
    g.fillStyle = sky;
    g.fillRect(0, 0, W, H);
    // clouds
    g.fillStyle = 'rgba(255,255,255,0.75)';
    cloud(g, (120 + t * 6) % (W + 200) - 100, 90, 1);
    cloud(g, (620 + t * 4) % (W + 200) - 100, 150, 0.8);
    cloud(g, (380 + t * 3) % (W + 200) - 100, 60, 0.6);
    // grid while building
    if (mode === 'build') {
      g.strokeStyle = 'rgba(35,49,77,0.07)';
      g.lineWidth = 1;
      g.beginPath();
      for (var x = 50; x < W; x += 50) { g.moveTo(x, 0); g.lineTo(x, GROUND); }
      for (var y = 50; y < GROUND; y += 50) { g.moveTo(0, y); g.lineTo(W, y); }
      g.stroke();
    }
    // ground
    g.fillStyle = '#8b5a33';
    g.fillRect(0, GROUND, W, H - GROUND);
    g.fillStyle = '#6fcf5b';
    g.fillRect(0, GROUND, W, 9);
    g.fillStyle = '#58b548';
    for (var gx = 0; gx < W; gx += 18) {
      g.beginPath(); g.moveTo(gx, GROUND + 9); g.lineTo(gx + 6, GROUND + 15); g.lineTo(gx + 12, GROUND + 9); g.fill();
    }
    g.fillStyle = 'rgba(0,0,0,0.12)';
    for (var sx = 30; sx < W; sx += 90) { g.beginPath(); g.arc(sx, GROUND + 22, 3, 0, 7); g.fill(); }
  }
  function cloud(g, x, y, k) {
    g.beginPath();
    g.arc(x, y, 26 * k, 0, 7); g.arc(x + 30 * k, y - 12 * k, 32 * k, 0, 7);
    g.arc(x + 64 * k, y, 24 * k, 0, 7); g.rect(x, y, 64 * k, 22 * k);
    g.fill();
  }

  function rr(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  }

  function local(g, body, fn) {
    g.save();
    g.translate(body.position.x, body.position.y);
    g.rotate(body.angle);
    fn();
    g.restore();
  }

  function outline(g, item, color) {
    g.save();
    g.strokeStyle = color;
    g.lineWidth = 4;
    g.setLineDash([10, 6]);
    g.lineDashOffset = -t * 30;
    for (var i = 0; i < item.bodies.length; i++) {
      var v = item.bodies[i].vertices, c = item.bodies[i].position;
      g.beginPath();
      for (var j = 0; j < v.length; j++) {
        var dx = v[j].x - c.x, dy = v[j].y - c.y, d = Math.sqrt(dx * dx + dy * dy) || 1;
        var px = v[j].x + dx / d * 6, py = v[j].y + dy / d * 6;
        if (j === 0) g.moveTo(px, py); else g.lineTo(px, py);
      }
      g.closePath();
      g.stroke();
    }
    g.restore();
  }

  function drawItem(g, item, opt) {
    var b = item.bodies[0], s = item.spec, sz;
    switch (item.type) {
      case 'wall':
        local(g, b, function () {
          var w = s.w || C.SIZES.wall.w, h = s.h || C.SIZES.wall.h;
          g.fillStyle = '#7d8aa3';
          rr(g, -w / 2, -h / 2, w, h, Math.min(6, h / 2, w / 2)); g.fill();
          g.fillStyle = 'rgba(255,255,255,0.25)';
          g.fillRect(-w / 2 + 3, -h / 2 + 2, w - 6, Math.min(4, h / 3));
          g.strokeStyle = '#4e5a72'; g.lineWidth = 2;
          rr(g, -w / 2, -h / 2, w, h, Math.min(6, h / 2, w / 2)); g.stroke();
          if (w > 60 && h > 60) { // bricks on big blocks
            g.strokeStyle = 'rgba(78,90,114,0.35)'; g.lineWidth = 2;
            for (var yy = -h / 2 + 24; yy < h / 2; yy += 24) { g.beginPath(); g.moveTo(-w / 2 + 2, yy); g.lineTo(w / 2 - 2, yy); g.stroke(); }
          }
        });
        break;
      case 'plank':
        sz = C.SIZES.plank;
        local(g, b, function () {
          var w = s.w || sz.w, h = sz.h;
          g.fillStyle = '#e0a463';
          rr(g, -w / 2, -h / 2, w, h, 4); g.fill();
          g.strokeStyle = 'rgba(139,90,43,0.45)'; g.lineWidth = 1.5;
          g.beginPath(); g.moveTo(-w / 2 + 10, -1); g.lineTo(-10, -1); g.moveTo(8, 2); g.lineTo(w / 2 - 14, 2); g.stroke();
          g.strokeStyle = '#8b5a2b'; g.lineWidth = 2.5;
          rr(g, -w / 2, -h / 2, w, h, 4); g.stroke();
          g.fillStyle = '#8b5a2b';
          g.beginPath(); g.arc(-w / 2 + 8, 0, 2, 0, 7); g.arc(w / 2 - 8, 0, 2, 0, 7); g.fill();
        });
        break;
      case 'trampoline':
        sz = C.SIZES.trampoline;
        if (item.squash) item.squash = Math.max(0, item.squash - 0.06);
        local(g, b, function () {
          var w = sz.w, h = sz.h, sq = (item.squash || 0) * 5;
          // legs
          g.strokeStyle = '#555'; g.lineWidth = 3;
          g.beginPath(); g.moveTo(-w / 2 + 10, h / 2); g.lineTo(-w / 2 + 4, h / 2 + 8); g.moveTo(w / 2 - 10, h / 2); g.lineTo(w / 2 - 4, h / 2 + 8); g.stroke();
          g.fillStyle = '#ff5a5f';
          rr(g, -w / 2, -h / 2 + 4, w, h - 4, 6); g.fill();
          g.fillStyle = '#fff';
          for (var x = -w / 2 + 6; x < w / 2 - 6; x += 16) g.fillRect(x, -h / 2 + 6, 8, h - 8);
          g.fillStyle = '#2b3a67';
          g.beginPath(); g.moveTo(-w / 2 + 3, -h / 2 + 4); g.quadraticCurveTo(0, -h / 2 + 4 + sq * 2, w / 2 - 3, -h / 2 + 4);
          g.lineTo(w / 2 - 3, -h / 2); g.lineTo(-w / 2 + 3, -h / 2); g.fill();
          g.strokeStyle = '#a3243b'; g.lineWidth = 2;
          rr(g, -w / 2, -h / 2 + 4, w, h - 4, 6); g.stroke();
        });
        break;
      case 'conveyor':
        sz = C.SIZES.conveyor;
        local(g, b, function () {
          var w = s.w || sz.w, h = sz.h, dir = item.dir;
          g.fillStyle = '#3a3f4b';
          rr(g, -w / 2, -h / 2, w, h, h / 2); g.fill();
          // moving chevrons (grey and still when the belt is switched off)
          var beltOn = item.on !== false;
          var running = (mode !== 'build' || opt.icon) && beltOn;
          var off = running ? ((t * 60 * 4.5) % 24) * dir : 0;
          g.save();
          rr(g, -w / 2 + 6, -h / 2 + 3, w - 12, h - 6, (h - 6) / 2); g.clip();
          g.strokeStyle = beltOn ? '#ffcf3f' : '#7d8aa3'; g.lineWidth = 3;
          for (var x = -w / 2 - 24; x < w / 2 + 24; x += 24) {
            var cx = x + off;
            g.beginPath(); g.moveTo(cx - 4 * dir, -5); g.lineTo(cx + 3 * dir, 0); g.lineTo(cx - 4 * dir, 5); g.stroke();
          }
          g.restore();
          g.fillStyle = '#c7ccd6';
          g.beginPath(); g.arc(-w / 2 + h / 2, 0, h / 2 - 3, 0, 7); g.arc(w / 2 - h / 2, 0, h / 2 - 3, 0, 7); g.fill();
          g.fillStyle = '#3a3f4b';
          g.beginPath(); g.arc(-w / 2 + h / 2, 0, 3, 0, 7); g.arc(w / 2 - h / 2, 0, 3, 0, 7); g.fill();
          if (!opt.icon) { // power light, like the fan's
            g.fillStyle = beltOn ? '#2fbf71' : '#ff5a5f';
            g.beginPath(); g.arc(0, -h / 2 - 5, 4, 0, 7); g.fill();
            g.strokeStyle = '#23314d'; g.lineWidth = 1.5; g.stroke();
          }
          if (!beltOn && !opt.icon) {
            g.fillStyle = '#fff'; g.font = 'bold 11px Fredoka, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
            g.fillText('OFF', 0, 1);
          }
        });
        break;
      case 'fan':
        sz = C.SIZES.fan;
        local(g, b, function () {
          var w = sz.w, h = sz.h;
          g.fillStyle = item.on || opt.icon ? '#4cc9f0' : '#9aa6b8';
          rr(g, -w / 2, -h / 2, w - 8, h, 8); g.fill();
          g.strokeStyle = '#23314d'; g.lineWidth = 2.5;
          rr(g, -w / 2, -h / 2, w - 8, h, 8); g.stroke();
          // grill + spinning blades on the blowing side
          g.save();
          g.translate(w / 2 - 6, 0);
          g.fillStyle = '#e8f6ff';
          g.beginPath(); g.ellipse(0, 0, 7, h / 2 - 2, 0, 0, 7); g.fill(); g.stroke();
          var spin = (item.on && mode !== 'build') ? t * 25 : 0.6;
          g.fillStyle = '#23314d';
          for (var k = 0; k < 3; k++) {
            var a = spin + k * 2.09;
            g.beginPath(); g.ellipse(0, Math.sin(a) * (h / 4), 3, Math.abs(Math.cos(a)) * 9 + 2, 0, 0, 7); g.fill();
          }
          g.restore();
          // little power light
          g.fillStyle = item.on ? '#2fbf71' : '#ff5a5f';
          g.beginPath(); g.arc(-w / 2 + 9, -h / 2 + 9, 4, 0, 7); g.fill();
          if (!item.on && !opt.icon) {
            g.fillStyle = '#fff'; g.font = 'bold 11px Fredoka, sans-serif'; g.textAlign = 'center';
            g.fillText('OFF', -4, 5);
          }
        });
        break;
      case 'spikes':
        local(g, b, function () {
          // Spikes point "up" in their own frame; turn the part to aim them.
          var w = s.w || C.SIZES.spikes.w, h = s.h || C.SIZES.spikes.h;
          g.fillStyle = '#5b6478';
          g.fillRect(-w / 2, h / 2 - 6, w, 6);
          g.fillStyle = '#d7dde8'; g.strokeStyle = '#5b6478'; g.lineWidth = 1.5;
          for (var x = -w / 2; x < w / 2 - 1; x += 20) {
            g.beginPath();
            g.moveTo(x, h / 2 - 6); g.lineTo(x + 10, -h / 2 - 4); g.lineTo(x + 20, h / 2 - 6);
            g.closePath(); g.fill(); g.stroke();
          }
        });
        break;
      case 'basket': {
        var r = item.goalRect, th = 12;
        var x0 = r.x - th, x1 = r.x + r.w + th, yb = s.y, yt = r.y;
        g.fillStyle = '#c98b4a';
        g.beginPath();
        g.moveTo(x0, yt); g.lineTo(x0 + th, yt); g.lineTo(x0 + th, yb - th); g.lineTo(x1 - th, yb - th);
        g.lineTo(x1 - th, yt); g.lineTo(x1, yt); g.lineTo(x1, yb); g.lineTo(x0, yb); g.closePath();
        g.fill();
        g.strokeStyle = '#7a4a1e'; g.lineWidth = 2.5; g.stroke();
        // woven pattern
        g.strokeStyle = 'rgba(122,74,30,0.5)'; g.lineWidth = 1.5;
        for (var yy = yt + 10; yy < yb; yy += 12) {
          g.beginPath(); g.moveTo(x0 + 2, yy); g.lineTo(x0 + th - 2, yy); g.moveTo(x1 - th + 2, yy); g.lineTo(x1 - 2, yy); g.stroke();
        }
        g.beginPath(); for (var xx = x0 + 8; xx < x1; xx += 14) { g.moveTo(xx, yb - th + 2); g.lineTo(xx, yb - 2); } g.stroke();
        if (s.triggers) { // this basket is also a switch for the next part of the machine
          g.fillStyle = item.pressed ? '#2fbf71' : '#ff5a5f';
          g.beginPath(); g.arc(x1 - th / 2, yt - 6, 6, 0, 7); g.fill();
          g.strokeStyle = '#23314d'; g.lineWidth = 1.5; g.stroke();
          g.fillStyle = '#ffcf3f'; g.font = 'bold 11px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
          g.fillText('\u26A1', x0 + th / 2, yt - 7);
        }
        break;
      }
      case 'goal':
        break; // drawn in drawGoal
      case 'button':
        local(g, b, function () {
          var w = C.SIZES.button.w, h = C.SIZES.button.h;
          g.fillStyle = '#5b6478';
          rr(g, -w / 2, -h / 2, w, h, 4); g.fill();
          var dome = item.pressed ? 3 : 10;
          g.fillStyle = item.pressed ? '#2fbf71' : '#ff5a5f';
          g.beginPath(); g.ellipse(0, -h / 2, w / 2 - 8, dome, 0, Math.PI, 0); g.fill();
          g.strokeStyle = '#23314d'; g.lineWidth = 2; g.stroke();
        });
        break;
      case 'gate':
        if (item.open) break;
        local(g, b, function () {
          var w = s.w || C.SIZES.gate.w, h = s.h || C.SIZES.gate.h;
          g.save();
          rr(g, -w / 2, -h / 2, w, h, 3); g.clip();
          g.fillStyle = '#ffd23f'; g.fillRect(-w / 2, -h / 2, w, h);
          g.fillStyle = '#23314d';
          for (var x = -w / 2 - h * 2; x < w / 2 + h; x += 22) {
            g.beginPath(); g.moveTo(x, h / 2); g.lineTo(x + 11, h / 2); g.lineTo(x + 11 + h, -h / 2); g.lineTo(x + h, -h / 2); g.fill();
          }
          g.restore();
          g.strokeStyle = '#23314d'; g.lineWidth = 2;
          rr(g, -w / 2, -h / 2, w, h, 3); g.stroke();
        });
        break;
      case 'seesaw': {
        sz = C.SIZES.seesaw;
        var px = s.x, py = s.y;
        g.fillStyle = '#7d8aa3'; g.strokeStyle = '#4e5a72'; g.lineWidth = 2;
        var legH = Math.max(20, Math.min(GROUND - py, 46));
        g.beginPath(); g.moveTo(px, py); g.lineTo(px - 22, py + legH); g.lineTo(px + 22, py + legH); g.closePath(); g.fill(); g.stroke();
        local(g, b, function () {
          var w = s.w || sz.w, h = sz.h;
          g.fillStyle = '#5cc8ff';
          rr(g, -w / 2, -h / 2, w, h, 4); g.fill();
          g.strokeStyle = '#1f6f99'; g.lineWidth = 2.5; rr(g, -w / 2, -h / 2, w, h, 4); g.stroke();
        });
        g.fillStyle = '#23314d'; g.beginPath(); g.arc(px, py, 5, 0, 7); g.fill();
        break;
      }
      case 'domino':
        sz = C.SIZES.domino;
        local(g, b, function () {
          var w = sz.w, h = sz.h;
          g.fillStyle = '#23314d'; rr(g, -w / 2, -h / 2, w, h, 3); g.fill();
          g.fillStyle = '#fff';
          g.fillRect(-w / 2 + 2, -1, w - 4, 2);
          [[-h / 4 - 6], [-h / 4 + 6], [h / 4]].forEach(function (p) { g.beginPath(); g.arc(0, p[0], 2.2, 0, 7); g.fill(); });
        });
        break;
      case 'crate':
        sz = C.SIZES.crate;
        local(g, b, function () {
          var w = sz.w, h = sz.h;
          g.fillStyle = '#d79b5a'; g.fillRect(-w / 2, -h / 2, w, h);
          g.strokeStyle = '#8b5a2b'; g.lineWidth = 4;
          g.strokeRect(-w / 2 + 2, -h / 2 + 2, w - 4, h - 4);
          g.beginPath(); g.moveTo(-w / 2 + 4, -h / 2 + 4); g.lineTo(w / 2 - 4, h / 2 - 4); g.moveTo(w / 2 - 4, -h / 2 + 4); g.lineTo(-w / 2 + 4, h / 2 - 4); g.stroke();
        });
        break;
      case 'ball':
        drawBall(g, b, 18, isTarget(item) ? '#ff5a5f' : '#4d8dff', isTarget(item) ? '#c1272d' : '#2050b3', false);
        if (isTarget(item)) drawFace(g, b, 18);
        break;
      case 'bowling':
        local(g, b, function () {
          var grd = g.createRadialGradient(-8, -8, 2, 0, 0, 24);
          grd.addColorStop(0, '#6a5acd'); grd.addColorStop(1, '#241b4f');
          g.fillStyle = grd; g.beginPath(); g.arc(0, 0, 24, 0, 7); g.fill();
          g.fillStyle = '#120c2b';
          g.beginPath(); g.arc(-5, -9, 3.5, 0, 7); g.arc(5, -10, 3.5, 0, 7); g.arc(0, -1, 3.5, 0, 7); g.fill();
        });
        break;
      case 'balloon':
        if (item.popped) break;
        drawBalloon(g, b, isTarget(item));
        break;
      case 'beachball':
        if (item.popped) break;
        local(g, b, function () {
          var cols = ['#ff5a5f', '#fff', '#ffcf3f', '#fff', '#4d8dff', '#fff'];
          for (var k = 0; k < 6; k++) {
            g.fillStyle = cols[k];
            g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 30, k * Math.PI / 3, (k + 1) * Math.PI / 3); g.closePath(); g.fill();
          }
          g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, 6, 0, 7); g.fill();
          g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 1.5; g.beginPath(); g.arc(0, 0, 30, 0, 7); g.stroke();
        });
        if (isTarget(item)) drawFace(g, b, 30);
        break;
      case 'bouncy':
        drawBall(g, b, 12, '#a6ff4d', '#2fbf71', false);
        local(g, b, function () {
          g.strokeStyle = '#ffcf3f'; g.lineWidth = 2;
          g.beginPath(); g.arc(0, 0, 8, 0.3, 2.6); g.stroke();
        });
        if (isTarget(item)) drawFace(g, b, 12);
        break;
      case 'steel':
        drawBall(g, b, 16, '#f4f6fa', '#6b7385', false);
        if (isTarget(item)) drawFace(g, b, 16);
        break;
      case 'basketball':
        drawBall(g, b, 22, '#ffa24d', '#d9600f', false);
        local(g, b, function () {
          g.strokeStyle = '#4a2a10'; g.lineWidth = 1.8;
          g.beginPath(); g.moveTo(-22, 0); g.lineTo(22, 0); g.moveTo(0, -22); g.lineTo(0, 22); g.stroke();
          g.beginPath(); g.arc(-26, 0, 18, -0.9, 0.9); g.stroke();
          g.beginPath(); g.arc(26, 0, 18, Math.PI - 0.9, Math.PI + 0.9); g.stroke();
        });
        if (isTarget(item)) drawFace(g, b, 22);
        break;
      case 'lamp':
        local(g, b, function () {
          // spotlight pointing along +x
          g.fillStyle = '#5b6478';
          g.beginPath(); g.moveTo(-23, -10); g.lineTo(10, -17); g.lineTo(10, 17); g.lineTo(-23, 10); g.closePath(); g.fill();
          g.strokeStyle = '#23314d'; g.lineWidth = 2.5; g.stroke();
          g.fillStyle = item.on ? '#fff6b0' : '#9aa6b8';
          rr(g, 8, -17, 14, 34, 5); g.fill(); g.stroke();
          if (item.on) {
            var glow = g.createRadialGradient(18, 0, 2, 18, 0, 30);
            glow.addColorStop(0, 'rgba(255,240,150,0.9)'); glow.addColorStop(1, 'rgba(255,240,150,0)');
            g.fillStyle = glow; g.beginPath(); g.arc(18, 0, 30, 0, 7); g.fill();
          }
          g.fillStyle = '#ffcf3f'; g.beginPath(); g.arc(-12, 0, 4, 0, 7); g.fill();
        });
        break;
      case 'lens':
        local(g, b, function () {
          // a magnifying glass seen from the side: a thin glass lens with a handle
          g.fillStyle = '#7a4a1e';
          rr(g, 40, -4, 34, 8, 4); g.fill();
          var lg = g.createLinearGradient(0, -9, 0, 9);
          lg.addColorStop(0, 'rgba(190,235,255,0.9)'); lg.addColorStop(1, 'rgba(110,190,235,0.9)');
          g.fillStyle = lg;
          g.beginPath(); g.ellipse(0, 0, 42, 9, 0, 0, 7); g.fill();
          g.strokeStyle = '#2b5f7a'; g.lineWidth = 3; g.stroke();
          g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 2;
          g.beginPath(); g.moveTo(-28, -3); g.lineTo(-8, -5); g.stroke();
        });
        break;
      case 'solar':
        sz = C.SIZES.solar;
        local(g, b, function () {
          var w = sz.w, h = sz.h, lit = item.light >= C.PANEL_NEED;
          g.fillStyle = lit ? '#3a6dff' : '#1f3b8a';
          rr(g, -w / 2, -h / 2, w, h, 3); g.fill();
          g.strokeStyle = 'rgba(255,255,255,0.45)'; g.lineWidth = 1;
          for (var x = -w / 2 + 12; x < w / 2; x += 12) { g.beginPath(); g.moveTo(x, -h / 2); g.lineTo(x, h / 2); g.stroke(); }
          g.beginPath(); g.moveTo(-w / 2, 0); g.lineTo(w / 2, 0); g.stroke();
          g.strokeStyle = '#c7ccd6'; g.lineWidth = 2.5; rr(g, -w / 2, -h / 2, w, h, 3); g.stroke();
          if (item.light > 0.02 && !lit) { // some light, but not enough: show a meter
            g.fillStyle = 'rgba(255,207,63,0.85)';
            g.fillRect(-w / 2 + 3, h / 2 + 3, (w - 6) * Math.min(1, item.light / C.PANEL_NEED), 4);
          }
          if (lit) {
            g.fillStyle = 'rgba(255,255,200,' + (0.25 + 0.2 * Math.sin(t * 8)) + ')';
            rr(g, -w / 2, -h / 2, w, h, 3); g.fill();
          }
        });
        break;
      case 'bulb': {
        var bp = b.position, on = item.powered;
        if (on) {
          var halo = g.createRadialGradient(bp.x, bp.y, 4, bp.x, bp.y, 70);
          halo.addColorStop(0, 'rgba(255,240,140,0.85)'); halo.addColorStop(1, 'rgba(255,240,140,0)');
          g.fillStyle = halo; g.beginPath(); g.arc(bp.x, bp.y, 70, 0, 7); g.fill();
        }
        g.fillStyle = '#9aa6b8'; g.fillRect(bp.x - 8, bp.y + 12, 16, 12);
        g.strokeStyle = '#5b6478'; g.lineWidth = 1.5;
        for (var yy = bp.y + 15; yy < bp.y + 24; yy += 4) { g.beginPath(); g.moveTo(bp.x - 8, yy); g.lineTo(bp.x + 8, yy); g.stroke(); }
        g.fillStyle = on ? '#fff3a0' : 'rgba(230,240,250,0.9)';
        g.beginPath(); g.arc(bp.x, bp.y, 16, 0, 7); g.fill();
        g.strokeStyle = '#5b6478'; g.lineWidth = 2; g.stroke();
        g.strokeStyle = on ? '#ff9f1c' : '#8a8a8a'; g.lineWidth = 2;
        g.beginPath(); g.moveTo(bp.x - 5, bp.y + 12); g.lineTo(bp.x - 5, bp.y); g.lineTo(bp.x - 2, bp.y - 4); g.lineTo(bp.x + 1, bp.y); g.lineTo(bp.x + 4, bp.y - 4); g.lineTo(bp.x + 5, bp.y + 12); g.stroke();
        break;
      }
      case 'battery':
        sz = C.SIZES.battery;
        local(g, b, function () {
          var w = sz.w, h = sz.h;
          g.fillStyle = '#23314d'; rr(g, -w / 2, -h / 2, w * 0.4, h, 5); g.fill();
          g.fillStyle = '#2fbf71'; rr(g, -w / 2 + w * 0.35, -h / 2, w * 0.65 - 4, h, 5); g.fill();
          g.fillStyle = '#c7ccd6'; g.fillRect(w / 2 - 5, -5, 5, 10);
          g.fillStyle = '#fff'; g.font = 'bold 16px Fredoka, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
          g.fillText('+', 8, 1);
          g.fillStyle = '#ffcf3f'; g.font = '14px sans-serif'; g.fillText('\u26A1', -13, 1);
        });
        break;
      case 'motor': {
        var arm = item.arm, hub = b.position, armLen = C.SIZES.motor.arm;
        local(g, arm, function () {
          g.fillStyle = '#ff5a5f';
          rr(g, -armLen / 2, -6, armLen, 12, 6); g.fill();
          g.strokeStyle = '#a3243b'; g.lineWidth = 2; rr(g, -armLen / 2, -6, armLen, 12, 6); g.stroke();
        });
        g.fillStyle = item.running ? '#4cc9f0' : '#7d8aa3';
        g.beginPath(); g.arc(hub.x, hub.y, 18, 0, 7); g.fill();
        g.strokeStyle = '#23314d'; g.lineWidth = 2.5; g.stroke();
        g.fillStyle = '#23314d'; g.beginPath(); g.arc(hub.x, hub.y, 5, 0, 7); g.fill();
        // direction arrow
        g.strokeStyle = '#fff'; g.lineWidth = 2;
        var d0 = item.dir > 0 ? 0.6 : 2.5;
        g.beginPath(); g.arc(hub.x, hub.y, 11, d0, d0 + 2); g.stroke();
        break;
      }
      case 'car': {
        var ch = item.bodies[0];
        item.wheels.forEach(function (wh) {
          local(g, wh, function () {
            g.fillStyle = '#23314d'; g.beginPath(); g.arc(0, 0, 13, 0, 7); g.fill();
            g.fillStyle = '#c7ccd6'; g.beginPath(); g.arc(0, 0, 6, 0, 7); g.fill();
            g.strokeStyle = '#23314d'; g.lineWidth = 2; g.beginPath(); g.moveTo(-6, 0); g.lineTo(6, 0); g.stroke();
          });
        });
        local(g, ch, function () {
          var dir = item.dir;
          g.save(); g.scale(dir, 1);
          g.fillStyle = '#2fbf71';
          rr(g, -42, -11, 84, 22, 6); g.fill();
          g.beginPath(); g.moveTo(-26, -11); g.lineTo(-18, -26); g.lineTo(14, -26); g.lineTo(24, -11); g.closePath(); g.fill();
          g.fillStyle = '#bfe9ff';
          g.beginPath(); g.moveTo(-20, -12); g.lineTo(-15, -22); g.lineTo(10, -22); g.lineTo(18, -12); g.closePath(); g.fill();
          g.fillStyle = item.running ? '#ffcf3f' : '#fff6b0';
          g.beginPath(); g.arc(38, -3, 4, 0, 7); g.fill();
          g.strokeStyle = '#1f8f52'; g.lineWidth = 2; rr(g, -42, -11, 84, 22, 6); g.stroke();
          g.fillStyle = '#fff'; g.font = '13px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
          g.fillText('\u26A1', -2, 1);
          g.restore();
        });
        break;
      }
      case 'rope': {
        if (!item.burnt && !item.constraint) { // a peg with nothing tied to it yet
          g.strokeStyle = '#a0703c'; g.lineWidth = 3;
          g.beginPath(); g.moveTo(s.x, s.y);
          g.quadraticCurveTo(s.x + 8 * Math.sin(t * 2), s.y + 20, s.x + 2, s.y + 34); g.stroke();
          g.fillStyle = '#5b6478'; g.beginPath(); g.arc(s.x, s.y, 6, 0, 7); g.fill();
          break;
        }
        if (item.burnt || !item.constraint) break;
        var hb = item.held.bodies[0], pb = item.constraint.pointB;
        var tx = hb.position.x + pb.x, ty = hb.position.y + pb.y;
        g.strokeStyle = '#a0703c'; g.lineWidth = 3;
        g.beginPath(); g.moveTo(s.x, s.y); g.lineTo(tx, ty); g.stroke();
        g.strokeStyle = 'rgba(80,50,20,0.5)'; g.lineWidth = 1; g.setLineDash([3, 4]);
        g.beginPath(); g.moveTo(s.x, s.y); g.lineTo(tx, ty); g.stroke(); g.setLineDash([]);
        g.fillStyle = '#5b6478'; g.beginPath(); g.arc(s.x, s.y, 6, 0, 7); g.fill();
        break;
      }
    }
  }

  function drawFace(g, b, r) {
    var p = b.position, v = b.velocity, k = r / 18;
    var lx = Math.max(-2, Math.min(2, v.x)) * k, ly = Math.max(-2, Math.min(2, v.y)) * k;
    g.fillStyle = '#fff';
    g.beginPath(); g.arc(p.x - 6 * k, p.y - 2 * k, 5 * k, 0, 7); g.arc(p.x + 6 * k, p.y - 2 * k, 5 * k, 0, 7); g.fill();
    g.fillStyle = '#23314d';
    g.beginPath(); g.arc(p.x - 6 * k + lx, p.y - 2 * k + ly, 2.4 * k, 0, 7); g.arc(p.x + 6 * k + lx, p.y - 2 * k + ly, 2.4 * k, 0, 7); g.fill();
    g.strokeStyle = '#23314d'; g.lineWidth = 1.8;
    g.beginPath();
    if (mode === 'won') g.arc(p.x, p.y + 5 * k, 5 * k, 0.1, Math.PI - 0.1); else g.arc(p.x, p.y + 6 * k, 3 * k, 0.2, Math.PI - 0.2);
    g.stroke();
  }

  // Light beams: they fade with distance, and a magnifier squeezes them to a hot spot.
  function drawBeams(g) {
    var beams = sim.beams || [];
    g.save();
    beams.forEach(function (bm) {
      bm.segs.forEach(function (sg) {
        var dx = sg.b.x - sg.a.x, dy = sg.b.y - sg.a.y, len = Math.sqrt(dx * dx + dy * dy) || 1;
        var nx = -dy / len, ny = dx / len;
        var wAt = function (dist, p) { // half width of the beam at distance `dist` from the lamp
          if (sg.focused && bm.focus) {
            var fx = p.x - bm.focus.x, fy = p.y - bm.focus.y;
            return Math.max(2, Math.min(22, Math.sqrt(fx * fx + fy * fy) * 0.16));
          }
          return 12 + dist * 0.02;
        };
        var steps = sg.focused ? 8 : 1;
        for (var k = 0; k < steps; k++) {
          var u0 = k / steps, u1 = (k + 1) / steps;
          var p0 = { x: sg.a.x + dx * u0, y: sg.a.y + dy * u0 }, p1 = { x: sg.a.x + dx * u1, y: sg.a.y + dy * u1 };
          var d0 = sg.from + len * u0, d1 = sg.from + len * u1;
          var w0 = wAt(d0, p0), w1 = wAt(d1, p1);
          var a0 = Math.max(0, 1 - d0 / C.LIGHT_RANGE), a1 = Math.max(0, 1 - d1 / C.LIGHT_RANGE);
          var grd = g.createLinearGradient(p0.x, p0.y, p1.x, p1.y);
          var boost = sg.focused ? 1.4 : 1;
          grd.addColorStop(0, 'rgba(255,214,60,' + (0.55 * a0 * boost) + ')');
          grd.addColorStop(1, 'rgba(255,214,60,' + (0.55 * a1 * boost) + ')');
          g.fillStyle = grd;
          g.beginPath();
          g.moveTo(p0.x + nx * w0, p0.y + ny * w0); g.lineTo(p1.x + nx * w1, p1.y + ny * w1);
          g.lineTo(p1.x - nx * w1, p1.y - ny * w1); g.lineTo(p0.x - nx * w0, p0.y - ny * w0);
          g.closePath(); g.fill();
        }
      });
      if (bm.hot) {
        var r = 16 + Math.sin(t * 20) * 3;
        var hg = g.createRadialGradient(bm.hot.x, bm.hot.y, 1, bm.hot.x, bm.hot.y, r);
        hg.addColorStop(0, 'rgba(255,255,255,1)'); hg.addColorStop(0.4, 'rgba(255,200,60,0.9)'); hg.addColorStop(1, 'rgba(255,120,0,0)');
        g.fillStyle = hg; g.beginPath(); g.arc(bm.hot.x, bm.hot.y, r, 0, 7); g.fill();
      }
    });
    g.restore();
  }

  // Free Build: draw exactly the wires the player made.
  function drawLinks(g) {
    g.save();
    g.lineCap = 'round';
    sim.items.forEach(function (src) {
      var s = src.spec;
      var list = [];
      if (C.POWER_SOURCES[src.type] && s.wires) list = s.wires.map(function (id) { return { id: id, kind: 'wire' }; });
      if (src.type === 'button' && s.triggers) list = s.triggers.map(function (id) { return { id: id, kind: 'signal' }; });
      list.forEach(function (l) {
        var dst = sim.byId(l.id);
        if (!dst || !dst.bodies.length) return;
        var a = src.bodies[0].position, b = dst.bodies[0].position;
        var live = l.kind === 'wire' ? (src.type === 'battery' || src.light >= C.PANEL_NEED) : src.pressed;
        if (l.kind === 'wire') {
          g.strokeStyle = live ? 'rgba(255,190,40,0.95)' : 'rgba(60,70,90,0.55)';
          g.lineWidth = 3.5; g.setLineDash(live ? [8, 6] : []);
        } else {
          g.strokeStyle = live ? 'rgba(47,191,113,0.95)' : 'rgba(77,141,255,0.8)';
          g.lineWidth = 2.5; g.setLineDash([3, 6]);
        }
        g.lineDashOffset = live ? -t * 40 : 0;
        var midY = Math.max(a.y, b.y) + 24;
        g.beginPath(); g.moveTo(a.x, a.y);
        g.bezierCurveTo(a.x, midY, b.x, midY, b.x, b.y);
        g.stroke();
        g.setLineDash([]);
        g.fillStyle = g.strokeStyle;
        g.beginPath(); g.arc(b.x, b.y, 4, 0, 7); g.fill();
      });
    });
    g.restore();
  }

  // While connecting: highlight what can be connected, and draw a wire to the finger.
  function drawLinking(g) {
    if (!linkFrom) return;
    var from = itemFor(linkFrom);
    if (!from) { linkFrom = null; return; }
    sim.items.forEach(function (it) {
      if (it === from || it.fixed || it.hidden || !it.bodies.length) return;
      if (linkPair(linkFrom, it.spec)) outline(g, it, '#2fbf71');
    });
    outline(g, from, '#ffcf3f');
    if (pointerWorld) {
      var a = from.bodies[0].position;
      g.save(); g.strokeStyle = 'rgba(255,190,40,0.9)'; g.lineWidth = 3; g.setLineDash([6, 6]);
      g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(pointerWorld.x, pointerWorld.y); g.stroke(); g.restore();
    }
  }

  // Wires from every electric thing to the nearest power source.
  function drawWires(g) {
    if (sim.wired) { drawLinks(g); return; }
    var sources = [], users = [];
    sim.items.forEach(function (it) {
      if (it.type === 'solar' || it.type === 'battery') sources.push(it);
      if (it.type === 'bulb' || it.type === 'motor' || it.type === 'car') users.push(it);
    });
    if (!sources.length || !users.length) return;
    g.save();
    g.lineWidth = 3; g.lineCap = 'round';
    users.forEach(function (u) {
      var up = u.bodies[0].position, best = null, bd = 1e9;
      sources.forEach(function (sItem) {
        var sp = sItem.bodies[0].position, d = Math.abs(sp.x - up.x) + Math.abs(sp.y - up.y);
        if (d < bd) { bd = d; best = sp; }
      });
      g.strokeStyle = sim.powered ? 'rgba(255,190,40,0.9)' : 'rgba(60,70,90,0.45)';
      g.setLineDash(sim.powered ? [8, 6] : [4, 6]);
      g.lineDashOffset = sim.powered ? -t * 40 : 0;
      var midY = Math.max(best.y, up.y) + 20;
      g.beginPath(); g.moveTo(best.x, best.y);
      g.bezierCurveTo(best.x, midY, up.x, midY, up.x, up.y);
      g.stroke();
    });
    g.restore();
  }

  function isTarget(item) {
    return sim && (sim.target === item || (level.sandbox && (item.type === 'ball' || item.type === 'balloon' || item.type === 'beachball' || item.type === 'basketball')));
  }

  function drawBall(g, b, r, c1, c2, face) {
    local(g, b, function () {
      var grd = g.createRadialGradient(-r / 3, -r / 3, 2, 0, 0, r);
      grd.addColorStop(0, c1); grd.addColorStop(1, c2);
      g.fillStyle = grd; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill();
      g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 1.5; g.stroke();
      g.fillStyle = 'rgba(255,255,255,0.6)';
      g.beginPath(); g.ellipse(-r / 3, -r / 2.4, r / 4, r / 6, -0.5, 0, 7); g.fill();
    });
  }

  function drawBalloon(g, b, target) {
    var p = b.position, v = b.velocity;
    // string waves behind the balloon
    g.strokeStyle = '#555'; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(p.x, p.y + 28);
    for (var i = 1; i <= 6; i++) {
      g.lineTo(p.x - v.x * i * 1.2 + Math.sin(t * 6 + i) * 3, p.y + 28 + i * 7);
    }
    g.stroke();
    var c1 = target ? '#ff7a8a' : '#ffd23f', c2 = target ? '#d6264a' : '#e0a400';
    var grd = g.createRadialGradient(p.x - 8, p.y - 10, 3, p.x, p.y, 28);
    grd.addColorStop(0, c1); grd.addColorStop(1, c2);
    g.fillStyle = grd;
    g.beginPath(); g.ellipse(p.x, p.y, 24, 28, 0, 0, 7); g.fill();
    g.beginPath(); g.moveTo(p.x - 5, p.y + 31); g.lineTo(p.x + 5, p.y + 31); g.lineTo(p.x, p.y + 26); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.55)';
    g.beginPath(); g.ellipse(p.x - 9, p.y - 11, 6, 9, -0.4, 0, 7); g.fill();
    if (target) {
      g.fillStyle = '#23314d';
      g.beginPath(); g.arc(p.x - 7, p.y - 2, 2.6, 0, 7); g.arc(p.x + 7, p.y - 2, 2.6, 0, 7); g.fill();
      g.strokeStyle = '#23314d'; g.lineWidth = 1.8;
      g.beginPath(); g.arc(p.x, p.y + 6, 4, 0.2, Math.PI - 0.2); g.stroke();
    }
  }

  function drawGoal(g, item) {
    var r = item.goalRect;
    var pulse = 0.5 + 0.5 * Math.sin(t * 3);
    if (item.type === 'goal') {
      g.save();
      g.fillStyle = 'rgba(255, 223, 80, ' + (0.18 + 0.1 * pulse) + ')';
      rr(g, r.x, r.y, r.w, r.h, 18); g.fill();
      g.setLineDash([12, 8]); g.lineDashOffset = -t * 20;
      g.strokeStyle = '#e0a400'; g.lineWidth = 3;
      rr(g, r.x, r.y, r.w, r.h, 18); g.stroke();
      g.restore();
      star(g, r.x + r.w / 2, r.y + r.h / 2, 26 + pulse * 4, '#ffcf3f', '#e0a400');
    } else {
      g.fillStyle = 'rgba(255, 223, 80, ' + (0.25 + 0.15 * pulse) + ')';
      g.fillRect(r.x, r.y, r.w, r.h);
      star(g, r.x + r.w / 2, r.y - 26 - pulse * 6, 16, '#ffcf3f', '#e0a400');
    }
  }

  function star(g, x, y, R, fill, stroke) {
    g.beginPath();
    for (var i = 0; i < 10; i++) {
      var a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? R * 0.45 : R;
      g.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad);
    }
    g.closePath();
    g.fillStyle = fill; g.fill();
    g.strokeStyle = stroke; g.lineWidth = 2.5; g.stroke();
  }

  function drawWind(g, item, preview) {
    var b = item.bodies[0], on = item.on;
    if (!on && !preview && mode !== 'build') return;
    g.save();
    g.translate(b.position.x, b.position.y);
    g.rotate(b.angle);
    var L = C.WIND_LENGTH, Wd = C.WIND_WIDTH;
    if (mode === 'build' || preview) {
      var grd = g.createLinearGradient(25, 0, L, 0);
      grd.addColorStop(0, on ? 'rgba(76,201,240,0.28)' : 'rgba(150,160,180,0.18)');
      grd.addColorStop(1, 'rgba(76,201,240,0)');
      g.fillStyle = grd;
      g.fillRect(25, -Wd / 2, L - 25, Wd);
    }
    if (on && mode !== 'build') {
      g.strokeStyle = 'rgba(255,255,255,0.8)';
      g.lineWidth = 2.5; g.lineCap = 'round';
      for (var i = 0; i < 7; i++) {
        var lane = -Wd / 2 + 8 + (i * 37) % (Wd - 16);
        var x = 30 + ((t * 260 + i * 97) % (L - 60));
        var alpha = 1 - x / L;
        g.globalAlpha = alpha;
        g.beginPath(); g.moveTo(x, lane); g.quadraticCurveTo(x + 15, lane - 4, x + 30, lane); g.stroke();
      }
    }
    g.restore();
  }

  function drawTargetMarker(g, item) {
    if (item.popped) return;
    var p = item.bodies[0].position;
    var bob = Math.abs(Math.sin(t * 3)) * 10;
    g.fillStyle = '#23314d';
    g.beginPath();
    if (p.y > 80) { // arrow above, pointing down
      var y = p.y - 50 - bob;
      g.moveTo(p.x - 10, y - 8); g.lineTo(p.x + 10, y - 8); g.lineTo(p.x, y + 6);
    } else {        // too close to the top: arrow below, pointing up
      var y2 = p.y + 50 + bob;
      g.moveTo(p.x - 10, y2 + 8); g.lineTo(p.x + 10, y2 + 8); g.lineTo(p.x, y2 - 6);
    }
    g.closePath(); g.fill();
  }

  function drawParticles(g) {
    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      g.globalAlpha = Math.max(0, Math.min(1, p.life * 1.5));
      g.fillStyle = p.color;
      if (p.rect) {
        g.save(); g.translate(p.x, p.y); g.rotate(p.spin * p.life * 10);
        g.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        g.restore();
      } else {
        g.beginPath(); g.arc(p.x, p.y, p.size * p.life, 0, 7); g.fill();
      }
    }
    g.globalAlpha = 1;
  }

  // ---------- start ----------
  // A mouse wheel scrolls the toolbox sideways (handy in Free Build).
  $('toolbox').addEventListener('wheel', function (e) {
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { $('toolbox').scrollLeft += e.deltaY; e.preventDefault(); }
  }, { passive: false });
  window.addEventListener('resize', resize);
  if (window.ResizeObserver) new ResizeObserver(resize).observe(stage);
  $('btnSound').innerHTML = soundOn ? '&#128266;' : '&#128263;';
  loadLevel(progress.last === 'sandbox' ? 'sandbox' : (progress.last || 0));
  resize();
  openMenu();
  requestAnimationFrame(frame);

  // Exposed for testing.
  window.GadgetGame = {
    loadLevel: loadLevel,
    place: function (spec) { spec.uid = uid++; placed.push(spec); rebuild(); updateToolbox(); updateButtons(); },
    go: go,
    state: function () { return { mode: mode, simState: sim.state, placed: placed.length, frame: sim.frame }; }
  };
})();
