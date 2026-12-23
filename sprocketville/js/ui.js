// DOM user interface: top bar, toolbar, advisor, goals, inspector, menus.
import { G, T, MW, MH, BLD, COST, on, emit } from './state.js';
import * as W from './world.js';
import { SFX, audioInit, setSfx, setMusic } from './audio.js';
import { iconURL, foxPortrait } from './sprites.js';
import { confettiBurst, worldToScreen } from './render.js';
import { startDisaster, floatText } from './agents.js';
import { zoomAt } from './input.js';
import { fmtMoney, pick } from './util.js';
import { pad, label, A } from './pad.js';

const $ = (s) => document.querySelector(s);
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const SUB = {
  wire: { name: 'Power Line', price: '$5 per tile', tip: 'Roads only carry power a few blocks. Power lines carry it all the way to far-away neighbourhoods!' },
  coal: { name: 'Coal Plant', price: '$3,000', tip: 'Lots of power, but smoky. Keep it away from homes.' },
  solar: { name: 'Solar Farm', price: '$5,000', tip: 'Clean power from the sun!' },
  wind: { name: 'Wind Turbine', price: '$500', tip: 'A little clean power. Build a few!' },
  nuclear: { name: 'Nuclear Plant', price: '$15,000', tip: 'HUGE clean power - but neighbours get nervous. Keep homes a few blocks away.' },
  rail: { name: 'Train Tracks', price: '$20 per tile', tip: 'Drag to lay train tracks. Cross a road to make a railroad crossing!' },
  station: { name: 'Train Station', price: '$1,500', tip: 'Put it right next to the tracks. Trains stop here and cars park in the lot.' },
  trees: { name: 'Trees', price: '$5 each', tip: 'Drag to plant trees. Trees make land nicer to live on.' },
  park: { name: 'Pocket Park', price: '$60', tip: 'A tiny park. Dogs love it!' },
  plaza: { name: 'Fountain Plaza', price: '$300', tip: 'A fancy fountain. Makes people happy.' },
  stadium: { name: 'Stadium', price: '$5,000', tip: 'Big fun for everyone. Lots more people want to move in!' },
  police: { name: 'Police', price: '$600', tip: 'Keeps neighborhoods safe and land valuable.' },
  fire: { name: 'Fire Station', price: '$600', tip: 'Puts out fires nearby.' },
  school: { name: 'School', price: '$700', tip: 'Kids learn here. Makes the area nicer.' },
  d_monster: { name: 'Giant Lizard', price: 'RAWR!', tip: '', icon: 'monster' },
  d_tornado: { name: 'Tornado', price: 'Whoosh', tip: '', icon: 'tornado' },
  d_fire: { name: 'Fire', price: 'Hot!', tip: '', icon: 'flame' },
  d_quake: { name: 'Earthquake', price: 'Rumble', tip: '', icon: 'quake' },
  d_ufo: { name: 'UFO', price: 'Beep boop', tip: '', icon: 'ufo' },
};
const TOOLS = [
  { id: 'look', name: 'Look', tip: 'Drag to look around. Tap cars, ducks, trains and planes!' },
  { id: 'bulldoze', name: 'Bulldoze', tip: 'Drag over things to knock them down. Clearing trees costs $4 each.' },
  { id: 'road', name: 'Road', tip: 'Drag to draw roads ($10 a tile). Crossroads get traffic lights!' },
  { group: 'transit', name: 'Rail', icon: 'rail', items: ['rail', 'station'] },
  { id: 'R', name: 'Homes', tip: 'Drag to zone homes ($10 a tile). They need a road and power to grow.' },
  { id: 'C', name: 'Shops', tip: 'Drag to zone shops ($10 a tile). Shops need lots of people nearby.' },
  { id: 'I', name: 'Factories', tip: 'Drag to zone factories ($10 a tile). Factories make jobs (and smoke).' },
  { group: 'power', name: 'Power', icon: 'power', items: ['wire', 'wind', 'coal', 'solar', 'nuclear'] },
  { group: 'nature', name: 'Parks', icon: 'nature', items: ['trees', 'park', 'plaza', 'stadium'] },
  { group: 'services', name: 'Services', icon: 'services', items: ['police', 'fire', 'school'] },
  { id: 'airport', name: 'Airport', tip: 'Tap to build an airport ($8,000). Planes bring tourists and money!' },
  { group: 'disaster', name: 'Uh-oh!', icon: 'disaster', items: ['d_monster', 'd_tornado', 'd_fire', 'd_quake', 'd_ufo'] },
];

const SVG = {
  pause: '<svg viewBox="0 0 24 24"><rect x="5" y="4" width="5" height="16" rx="1"/><rect x="14" y="4" width="5" height="16" rx="1"/></svg>',
  play1: '<svg viewBox="0 0 24 24"><path d="M7 4l12 8-12 8z"/></svg>',
  play2: '<svg viewBox="0 0 24 24"><path d="M2 5l10 7-10 7zM12 5l10 7-10 7z"/></svg>',
  play3: '<svg viewBox="0 0 24 24"><path d="M1 6l7 6-7 6zM8.5 6l7 6-7 6zM16 6l7 6-7 6z"/></svg>',
  gear: '<svg viewBox="0 0 24 24"><path d="M12 8a4 4 0 100 8 4 4 0 000-8zm9 5.3v-2.6l-2.4-.6a7 7 0 00-.8-1.9l1.3-2.1-1.9-1.9-2.1 1.3a7 7 0 00-1.9-.8L12.6 2h-2.6l-.6 2.4a7 7 0 00-1.9.8L5.4 3.9 3.5 5.8l1.3 2.1a7 7 0 00-.8 1.9L1.6 10.4v2.6l2.4.6c.2.7.5 1.3.8 1.9l-1.3 2.1 1.9 1.9 2.1-1.3c.6.3 1.2.6 1.9.8l.6 2.4h2.6l.6-2.4c.7-.2 1.3-.5 1.9-.8l2.1 1.3 1.9-1.9-1.3-2.1c.3-.6.6-1.2.8-1.9z"/></svg>',
  note: '<svg viewBox="0 0 24 24"><path d="M9 3v11.3A3.5 3.5 0 107 17.5V8h9v4.3A3.5 3.5 0 1018 15.5V3z"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><path d="M10 4h4v6h6v4h-6v6h-4v-6H4v-4h6z"/></svg>',
  minus: '<svg viewBox="0 0 24 24"><path d="M4 10h16v4H4z"/></svg>',
  undo: '<svg viewBox="0 0 24 24"><path d="M9 4L2 10l7 6v-4h5a4 4 0 010 8h-3v4h3a8 8 0 000-16H9z"/></svg>',
  dice: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="4" fill="#fff8ea" stroke="#33263a" stroke-width="2"/><circle cx="8" cy="8" r="1.8" fill="#33263a"/><circle cx="16" cy="8" r="1.8" fill="#33263a"/><circle cx="12" cy="12" r="1.8" fill="#33263a"/><circle cx="8" cy="16" r="1.8" fill="#33263a"/><circle cx="16" cy="16" r="1.8" fill="#33263a"/></svg>',
  full: '<svg viewBox="0 0 24 24"><path d="M3 3h7v3H6v4H3zM14 3h7v7h-3V6h-4zM3 14h3v4h4v3H3zM18 14h3v7h-7v-3h4z"/></svg>',
  coin: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#f2b632" stroke="#7a5a10" stroke-width="2"/><path d="M12 6v12M15 8.5c-1-1-5-1.5-5 1s5 1.5 5 4-4 2-5 1" stroke="#7a5a10" stroke-width="2" fill="none"/></svg>',
  person: '<svg viewBox="0 0 24 24"><circle cx="12" cy="7" r="4" fill="#ffd8b0" stroke="#33263a" stroke-width="1.5"/><path d="M4 22c0-5 3.5-8 8-8s8 3 8 8z" fill="#5aa6e6" stroke="#33263a" stroke-width="1.5"/></svg>',
  bolt: '<svg viewBox="0 0 24 24"><path d="M13 2L4 14h6l-2 8 9-12h-6z" fill="#ffd23f" stroke="#33263a" stroke-width="1.5"/></svg>',
};
function face(h) {
  const col = h >= 65 ? '#5ec46a' : h >= 40 ? '#f2c230' : '#e0564f';
  const mouth = h >= 65 ? 'M7 14c1.5 3 8.5 3 10 0' : h >= 40 ? 'M7.5 15.5h9' : 'M7 17c1.5-3 8.5-3 10 0';
  return `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="${col}" stroke="#33263a" stroke-width="1.5"/><circle cx="8.5" cy="9.5" r="1.6" fill="#33263a"/><circle cx="15.5" cy="9.5" r="1.6" fill="#33263a"/><path d="${mouth}" stroke="#33263a" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg>`;
}

let advT = 0, toastT = 0, lastMoney = 0, groupSel = {}, openGroup = null, inspected = null, advQueue = [], tipT = 0;

export function initUI(api) {
  // ---- top bar
  const top = $('#top');
  top.innerHTML = `
    <button class="chip brand" id="bMenu" title="Menu">${SVG.gear}<span id="cityName"></span></button>
    <div class="stat date"><span id="stDate"></span></div>
    <div class="stat money">${SVG.coin}<span id="stMoney"></span></div>
    <div class="stat pop">${SVG.person}<span id="stPop"></span></div>
    <div class="stat rci" title="Who wants to move in? Green = homes, Blue = shops, Yellow = factories">
      <div class="rbar r"><i></i><b>R</b></div><div class="rbar c"><i></i><b>C</b></div><div class="rbar i"><i></i><b>I</b></div>
    </div>
    <div class="stat happy" id="stHappy" title="How happy people are"></div>
    <div class="stat power" title="Power used / made">${SVG.bolt}<span id="stPow"></span></div>
    <div class="speed" id="speed">
      <button data-s="0">${SVG.pause}</button><button data-s="1">${SVG.play1}</button><button data-s="2">${SVG.play2}</button><button data-s="3">${SVG.play3}</button>
    </div>
    <button class="chip" id="bMusic" title="Music">${SVG.note}</button>`;
  $('#bMenu').onclick = () => { SFX.click(); openSettings(api); };
  $('#bMusic').onclick = () => { audioInit(); setMusic(!G.settings.music); refreshToggles(); SFX.click(); persistSettings(); };
  for (const b of $('#speed').children) b.onclick = () => { G.speed = +b.dataset.s; SFX.tab(); refreshToggles(); };
  let moneyTaps = 0, moneyTapT = 0;
  top.querySelector('.money').onclick = () => {
    const n = performance.now(); if (n - moneyTapT > 1500) moneyTaps = 0; moneyTapT = n;
    if (++moneyTaps >= 7) { moneyTaps = 0; G.w.money += 10000; SFX.coin(); toast('Secret mayor bonus! +$10,000', true); }
  };

  // ---- toolbar
  const tb = $('#tools');
  for (const t of TOOLS) {
    const b = el('button', 'tool');
    const id = t.id || t.group;
    b.dataset.id = id;
    if (t.group) { groupSel[t.group] = t.items[0]; b.classList.add('group'); }
    b.innerHTML = `<img alt="" src="${iconURL(t.icon || t.id)}"><span>${t.name}</span>`;
    b.onclick = (e) => {
      e.stopPropagation(); audioInit(); SFX.tab();
      if (t.group) { if (openGroup === t.group) closeTray(); else openTray(t, b); }
      else { closeTray(); setTool(t.id); hint(t.tip); }
    };
    tb.appendChild(b);
  }
  document.addEventListener('pointerdown', (e) => { if (openGroup && !e.target.closest('#tray') && !e.target.closest('#tools')) closeTray(); });

  // ---- zoom
  $('#zoom').innerHTML = `<button id="zUndo" class="undo" title="Undo (Ctrl+Z)">${SVG.undo}<span>Undo</span></button><button id="zPow" class="undo pmap" title="Power map">${SVG.bolt}<span>Power map</span></button><button id="zIn">${SVG.plus}</button><button id="zOut">${SVG.minus}</button><button id="zFull" title="Full screen">${SVG.full}</button>`;
  $('#zUndo').onclick = () => doUndo();
  $('#zPow').onclick = () => { SFX.tab(); autoOverlay = false; setOverlay(G.overlay === 'power' ? null : 'power'); };
  $('#zIn').onclick = () => { SFX.click(); zoomAt(G.view.w / 2, G.view.h / 2, G.cam.z * 1.3); };
  $('#zOut').onclick = () => { SFX.click(); zoomAt(G.view.w / 2, G.view.h / 2, G.cam.z / 1.3); };
  $('#zFull').onclick = () => {
    SFX.click();
    const d = document;
    if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen).call(d);
    else { const r = d.documentElement; (r.requestFullscreen || r.webkitRequestFullscreen || (() => {})).call(r); }
  };

  // ---- advisor
  const fox = foxPortrait();
  $('#advFox').src = fox.toDataURL();
  $('#advisor').onclick = () => { $('#advisor').classList.remove('show'); advT = 0; };
  $('#goal').onclick = () => { SFX.click(); const g = W.GOALS[G.w.goal]; if (g) advisor(goalHint(G.w.goal)); };
  $('#inspect').addEventListener('pointerdown', (e) => e.stopPropagation());

  // ---- world events
  on('goal', ({ g, next }) => {
    SFX.goal(); confettiBurst(60);
    advisor(`Great job! Goal done: +${fmtMoney(g.reward)}.` + (next ? ` Next: ${next.text}.` : ' You finished every goal - you are a master mayor!'), 'happy');
  });
  on('milestone', (m) => {
    SFX.fanfare(); confettiBurst(180);
    banner(`${G.w.name} is now a ${m.name}!`, `${m.pop.toLocaleString()} people live here. Bonus ${fmtMoney(m.bonus)}!`);
  });
  on('month', ({ income }) => {
    const w = G.w;
    if (income > 0) {
      const vis = [...w.lots.values()].filter((L) => L.k === 'R' && L.build >= 1 && L.pow && onView(L)).slice(0, 4);
      for (const L of vis) floatText((L.x + L.w / 2) * T, L.y * T - 4, '+$', '#ffe066');
      if (vis.length) SFX.coin();
    }
    if (w.month % 3 === 0) api.save();
    tipT++;
    if (tipT % 2 === 0) autoTip();
  });
  on('newYear', (y) => toast(`Happy New Year ${y}!`, true));
  on('advisor', (a) => advisor(a.text, a.mood));
  let sadTold = 0;
  on('moodReact', ({ good, n }) => { if (!good && n >= 1 && performance.now() - sadTold > 60000) { sadTold = performance.now(); advisor(`Uh oh, ${n} neighbour${n > 1 ? 's are' : ' is'} upset about that! Unhappy people won't move into fancy homes. Tap a building to see why.`, 'shock'); } });
  on('fireStart', (L) => { if (onView(L)) advisor('A building caught fire! A fire station nearby will put it out.', 'shock'); });

  refreshToggles();
}

function onView(L) { const v = G.vis; if (!v) return false; const x = (L.x + L.w / 2) * T, y = (L.y + L.h / 2) * T; return x > v.x0 && x < v.x1 && y > v.y0 && y < v.y1; }

const UNDO_NAMES = { road: 'road', rail: 'railroad', wire: 'power line', R: 'home zone', C: 'shop zone', I: 'factory zone', bulldoze: 'bulldozing', trees: 'trees', station: 'train station', nuclear: 'nuclear plant' };
export function doUndo() {
  audioInit();
  const u = W.undo(G.w);
  if (!u) { SFX.error(); toast('Nothing to undo yet!'); return; }
  SFX.undo();
  const what = UNDO_NAMES[u.tool] || (BLD[u.tool] ? BLD[u.tool].name : 'that');
  toast(u.cost > 0 ? `Undid ${what} - got ${fmtMoney(u.cost)} back` : `Undid ${what}`, true);
  G.preview = null;
}

let autoOverlay = false;
const POWER_TOOLS = { wire: 1, wind: 1, coal: 1, solar: 1, nuclear: 1 };
function setOverlay(o) {
  G.overlay = o;
  $('#zPow').classList.toggle('on', o === 'power');
  const lg = $('#legend');
  if (o === 'power') { lg.innerHTML = '<b>Power map</b><span class="k y"></span>has power <span class="k r"></span>needs power<br><small>Roads and zones only carry power a few blocks. Power lines carry it anywhere!</small>'; lg.classList.add('show'); }
  else lg.classList.remove('show');
}
export function setTool(id) {
  if (POWER_TOOLS[id] && G.overlay !== 'power') { autoOverlay = true; setOverlay('power'); }
  else if (!POWER_TOOLS[id] && autoOverlay) { autoOverlay = false; setOverlay(null); }
  G.tool = id; G.preview = null;
  for (const b of document.querySelectorAll('#tools .tool')) {
    const gid = b.dataset.id;
    const sel = gid === id || (b.classList.contains('group') && groupSel[gid] === id);
    b.classList.toggle('sel', sel);
  }
  $('#app').classList.toggle('building', id !== 'look');
}

// The next tool along the toolbar, for a controller's shoulder buttons. Groups give the one last used.
export function stepTool(d) {
  const list = TOOLS.filter((t) => t.group !== 'disaster');
  let i = list.findIndex((t) => t.id === G.tool || (t.items && t.items.includes(G.tool)));
  const t = list[(i + d + list.length) % list.length], id = t.id || groupSel[t.group];
  closeTray(); SFX.tab(); setTool(id);
  document.querySelector(`#tools .tool[data-id="${t.id || t.group}"]`).scrollIntoView({ block: 'nearest', inline: 'nearest' });
  hint(t.group ? `${SUB[id].name}: ${SUB[id].tip}` : `${t.name}: ${t.tip}`);
}

function openTray(t, btn) {
  openGroup = t.group;
  const tray = $('#tray');
  tray.innerHTML = `<div class="trayTitle">${t.name}</div>`;
  for (const it of t.items) {
    const info = SUB[it];
    const b = el('button', 'sub' + (G.tool === it ? ' sel' : ''));
    b.innerHTML = `<img alt="" src="${iconURL(info.icon || it)}"><div><b>${info.name}</b><small>${info.price}</small></div>`;
    b.onclick = (e) => {
      e.stopPropagation(); SFX.tab();
      if (it.startsWith('d_')) {
        closeTray(); setTool('look');
        startDisaster(it.slice(2));
        return;
      }
      groupSel[t.group] = it;
      btn.querySelector('img').src = iconURL(info.icon || it);
      closeTray(); setTool(it); hint(info.tip);
    };
    tray.appendChild(b);
  }
  tray.classList.add('show');
  const r = btn.getBoundingClientRect();
  const portrait = getComputedStyle($('#tools')).display === 'flex';
  $('#advisor').classList.remove('show');
  if (portrait) { tray.style.left = '8px'; tray.style.right = '8px'; tray.style.top = ''; tray.style.bottom = (window.innerHeight - r.top + 8) + 'px'; }
  else { tray.style.left = (r.right + 10) + 'px'; tray.style.right = ''; tray.style.bottom = ''; tray.style.top = Math.max(8, Math.min(r.top, window.innerHeight - tray.offsetHeight - 8)) + 'px'; }
  for (const b of document.querySelectorAll('#tools .tool')) b.classList.toggle('open', b.dataset.id === t.group);
}
export function closeTray() { openGroup = null; $('#tray').classList.remove('show'); for (const b of document.querySelectorAll('#tools .tool')) b.classList.remove('open'); }

export function toast(msg, good) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show'); t.classList.toggle('good', !!good); toastT = 3;
}
// The tips talk about fingers; with a controller in hand they talk about its buttons.
function forPad(s) {
  if (!pad.on) return s;
  const a = label(A);
  return s.replace(/drag your finger/g, `hold ${a} and move`).replace(/\bDrag\b/g, `Hold ${a} and move`).replace(/\bdrag\b/g, `hold ${a} and move`)
    .replace(/Tap cars/g, `Press ${a} on cars`).replace(/Tap a building/g, `Press ${a} on a building`).replace(/Tap to build/g, `Press ${a} to build`).replace(/\bTap\b/g, 'Pick');
}
function hint(text) { if (text) { const h = $('#hint'); h.textContent = forPad(text); h.classList.add('show'); h.dataset.t = performance.now(); } }

export function advisor(text, mood) {
  $('#advText').textContent = forPad(text);
  const a = $('#advisor');
  a.classList.add('show');
  a.classList.toggle('shock', mood === 'shock');
  advT = 9;
}
function banner(title, sub) {
  const b = $('#banner');
  b.innerHTML = `<div class="bTitle">${title}</div><div class="bSub">${sub}</div>`;
  b.classList.add('show');
  setTimeout(() => b.classList.remove('show'), 4200);
}

function goalHint(i) {
  const tips = [
    'Tap the Road button, then drag your finger across the grass to draw a road.',
    'Tap Homes (green), then drag a box next to your road. Leave some room!',
    'Open Power and pick a Wind Turbine or Coal Plant. Put it next to a road or your zones - power travels along roads!',
    'Zones only grow with power and a road nearby! A flashing lightning bolt means no power: connect it to a road or use Power Lines.',
    'Tap Factories (yellow) and drag a box near a road - but not too close to homes, factories are smoky!',
    'Tap Shops (blue) and drag a box near your homes.',
    'Keep building homes, shops and factories. Watch the R C I bars to see what people want.',
    'Open Rail, pick Train Tracks and drag them across one of your roads. Watch the gates go down when a train comes!',
    'Open Rail and pick Train Station. Put it right next to your tracks - trains will stop there!',
    'Open Services and build a Fire Station near your buildings.',
    'Tap Airport and put it on a big open space. Planes will land and take off!',
    'Grow your city! Parks, schools and police make people happy.',
    'Open Parks and build a Stadium.',
    'Keep growing! Bigger buildings appear when land is nice and people are happy.',
    'Almost a Metropolis! Build lots of homes, shops and factories.',
  ];
  return tips[i] || 'Keep building!';
}

function autoTip() {
  const w = G.w, c = w.cnt;
  const tips = [];
  if (!c.road) tips.push('Start with a road! Pick the Road tool and drag across the grass.');
  else if ((c.zoneR + c.zoneC + c.zoneI) === 0) tips.push('Now zone some homes next to your road with the green Homes tool.');
  else if (!c.plants) tips.push('Zones need electricity! Open Power and build a power plant.');
  else {
    let unpowered = 0;
    for (const L of w.lots.values()) if (!L.pow && W.needsPower(L) && L.build >= 1) unpowered++;
    if (unpowered) tips.push('Some buildings have no power (flashing bolt). Tap Power map to see where. Run power lines out to them or build a small plant nearby.');
    if (w.powerCap && w.powerNeed > w.powerCap * 0.9) tips.push('We are running out of power! Build another power plant.');
  }
  if (w.money < 400) tips.push('Money is low. Wait for tax day, or raise taxes a little in the menu.');
  if (w.demand.i > 0.6 && w.pop > 40) tips.push('People need jobs! Zone more factories (yellow).');
  if (w.demand.c > 0.6 && w.pop > 80) tips.push('Shoppers want stores! Zone more shops (blue).');
  if (w.demand.r > 0.6 && c.plants) tips.push('Lots of people want to move here! Zone more homes (green).');
  if (w.pop > 400 && !c.fire) tips.push('Big city, no fire station! Open Services and build one.');
  if (w.happy < 40 && w.pop > 100) tips.push('Citizens are grumpy. Add parks, trees and schools, and keep taxes low.');
  if (tips.length) advisor(pick(tips));
}

// ---------------------------------------------------------------- inspector
const NAMES = {
  R: [['Maple', 'Sunny', 'Pebble', 'Willow', 'Cozy', 'Bluebell', 'Acorn', 'Honey', 'Clover', 'Robin'], ['Cottage', 'House', 'Nook', 'Place', 'Lodge'], ['Townhouses', 'Row Homes'], ['Apartments', 'Flats', 'Lofts'], ['Tower', 'Heights', 'Skyline']],
  C: [['Gizmo', 'Sprocket', 'Happy', 'Rusty', 'Lucky', 'Golden', 'Bubbles', 'Zippy', 'Pixel', 'Tinker'], ['Diner', 'Market', 'Toy Shop', 'Bakery', 'Arcade', 'Pet Shop'], ['Mall', 'Cinema', 'Galleria'], ['Offices', 'Business Center'], ['Tower', 'Sky Tower']],
  I: [['Gear', 'Bolt', 'Rivet', 'Piston', 'Cog', 'Steam', 'Anvil', 'Sprocket', 'Widget', 'Turbo'], ['Workshop', 'Warehouse', 'Depot'], ['Factory', 'Works', 'Mill'], ['Foundry', 'Mega Plant', 'Refinery']],
};
function moodFace(good, score) { const col = score === undefined ? (good ? '#5ec46a' : '#e0564f') : score >= 65 ? '#5ec46a' : score >= 40 ? '#f2c230' : '#e0564f'; const m = good ? 'M7 14c1.5 3 8.5 3 10 0' : 'M7 17c1.5-3 8.5-3 10 0'; return `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="${col}" stroke="#33263a" stroke-width="1.5"/><circle cx="8.5" cy="9.5" r="1.6" fill="#33263a"/><circle cx="15.5" cy="9.5" r="1.6" fill="#33263a"/><path d="${m}" stroke="#33263a" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg>`; }
function lotName(L) {
  if (BLD[L.k]) return BLD[L.k].name;
  const n = NAMES[L.k];
  const a = n[0][L.v % n[0].length];
  const b = n[Math.min(L.lv, n.length - 1)];
  return `${a} ${b[(L.v >> 4) % b.length]}`;
}
export function inspect(tx, ty) {
  const w = G.w;
  const box = $('#inspect');
  if (!W.inb(tx, ty)) { box.classList.remove('show'); toast('That is outside the city limits (past the striped border).', true); return; }
  const L = W.lotAt(w, tx, ty);
  SFX.click();
  if (!L) {
    const i = ty * MW + tx, t = w.type[i];
    const names = ['Grass', 'Trees', 'Road', 'Railroad', 'Power line', 'Railroad crossing', 'Road with power line', 'Empty zone', '', 'Rubble (cleaning up...)'];
    let n = w.water[i] && !t ? 'Water' : names[t];
    if (t === 2 || t === 3) { if (w.water[i]) n = t === 2 ? 'Bridge' : 'Rail bridge'; }
    if (t === 7) n = ['', 'Empty home zone', 'Empty shop zone', 'Empty factory zone'][w.zone[i]] + (w.power[i] ? '' : ' (no power yet)');
    const tree = t === 1;
    box.innerHTML = `<button class="x">&times;</button><h3>${n}</h3><p>Land value: ${Math.round(w.land[i])} &middot; Smog: ${Math.round(w.poll[i])}</p>${tree ? `<button class="danger" id="iTree">Clear this tree (${fmtMoney(COST.clearTree)})</button>` : ''}`;
    box.classList.add('show'); inspected = null;
    box.querySelector('.x').onclick = () => box.classList.remove('show');
    if (tree) $('#iTree').onclick = () => { const r = W.applyPlan(w, W.plan(w, 'bulldoze', tx, ty, tx, ty)); if (!r.ok) { SFX.error(); toast('Not enough money!'); } box.classList.remove('show'); };
    return;
  }
  inspected = L;
  const ppl = W.lotPeople(L);
  const stars = W.MAXLV[L.k] ? '<span class="stars">' + '★'.repeat(L.lv) + '<i>' + '★'.repeat(W.MAXLV[L.k] - L.lv) + '</i></span>' : '';
  const i = L.y * MW + L.x;
  let lines = [];
  if (ppl.res !== undefined) lines.push(`${ppl.res} people live here`);
  if (ppl.jobs !== undefined) lines.push(`${ppl.jobs} jobs`);
  if (BLD[L.k] && BLD[L.k].cap) lines.push(`Makes ${BLD[L.k].cap} power`);
  if (W.needsPower(L)) lines.push(L.pow ? 'Has power' : `<b class="bad">${L.powWhy === 'far' ? 'No power: too far from a power plant! Add power lines or a plant nearby.' : L.powWhy === 'short' ? 'No power: not enough power! Build another plant.' : 'No power: not connected to a power plant.'}</b>`);
  if (BLD[L.k] && BLD[L.k].cap) lines.push(`Power spreads ${W.POWER_RANGE[L.k]} tiles along roads and zones from here or from any power line`);
  if (L.build < 1) lines.push('Under construction...');
  if (L.fire > 0) lines.push('<b class="bad">On fire!</b>');
  if (L.wf && (L.k === 'R' || L.k === 'C')) lines.push(`<b class="good">Waterfront! Pays ${L.k === 'R' ? '60' : '50'}% more taxes</b>`);
  if (L.k === 'station') lines.push(`${L.parked ?? 2} cars parked &middot; trains stop here`);
  if (L.k === 'R' && L.build >= 1) {
    const ml = W.maxLevel(w, L);
    if (ml < 4) lines.push(`<b class="bad">Factories or a power plant too close: the fanciest homes${ml < 3 ? ' and apartments' : ''} won't be built here</b>`);
  }
  lines.push(`Land value ${Math.round(w.land[i])} &middot; Smog ${Math.round(w.poll[i])}`);
  let moodHtml = '';
  if ((L.k === 'R' || L.k === 'C') && L.build >= 1) {
    const m = L.mood = W.lotMood(w, L);
    G.moods.push({ id: L.id, good: m.score >= 50, t: 0, life: 3 });
    const rs = m.reasons.slice(0, 5).map((r) => `<li class="${r.good ? 'g' : 'b'}">${moodFace(r.good)}<span>${r.text}</span></li>`).join('');
    moodHtml = `<div class="mood">${moodFace(m.score >= 50, m.score)}<b>${L.k === 'R' ? 'People here are' : 'Shopkeepers are'} ${m.score >= 75 ? 'super happy' : m.score >= 50 ? 'happy' : m.score >= 30 ? 'a bit grumpy' : 'really unhappy'} (${m.score}%)</b></div>${rs ? `<ul class="why">${rs}</ul>` : ''}`;
  }
  box.innerHTML = `<button class="x">&times;</button><h3>${lotName(L)}</h3>${stars}${moodHtml}<p>${lines.join('<br>')}</p><button class="danger" id="iDoze">Bulldoze</button>`;
  box.classList.add('show');
  box.querySelector('.x').onclick = () => box.classList.remove('show');
  $('#iDoze').onclick = () => {
    const r = W.applyPlan(G.w, W.plan(G.w, 'bulldoze', L.x, L.y, L.x, L.y));
    if (!r.ok) { SFX.error(); toast('Not enough money to bulldoze!'); return; }
    box.classList.remove('show');
  };
}

// ---------------------------------------------------------------- modals
function modal(html, cls = '') {
  const m = $('#modal');
  m.className = 'show ' + cls;
  m.innerHTML = `<div class="panel">${html}</div>`;
  return m;
}
export function closeModal() { $('#modal').className = ''; $('#modal').innerHTML = ''; }

const CITIES = ['Sprocketville', 'Gearton', 'Rivet Bay', 'Cogsworth', 'Piston Falls', 'Boltwood', 'Steamhaven', 'Pixelburg'];
export const randomName = (not) => pick(CITIES.filter((n) => n !== not));

export function openTitle(api, hasSave) {
  const m = modal(`
    <div class="logo"><img id="logoFox" alt=""><div><h1>SPROCKET<span>VILLE</span></h1><p>Build a cozy, busy city!</p></div></div>
    ${hasSave ? `<button class="big go" id="tContinue">Continue ${api.saveName()}</button>` : ''}
    <div class="newRow"><input id="tName" maxlength="20" value="${randomName()}" aria-label="City name"><button class="big ${hasSave ? '' : 'go'}" id="tNew">New city</button></div>
    <button class="big shuffle" id="tShuffle">${SVG.dice} Shuffle map</button><p class="tiny" id="tMapHint">${hasSave ? 'Shuffle to preview a new random map for a new city.' : 'Every map is random. Shuffle until you find one you like!'}</p>
    <p class="tiny">One finger builds. Two fingers move and zoom. Tap cars, ducks and trains to say hi! Xbox and PS4 controllers work too.</p>`, 'title');
  m.querySelector('#logoFox').src = foxPortrait().toDataURL();
  const start = (fn) => { audioInit(); SFX.goal(); fn(); closeModal(); };
  if (hasSave) m.querySelector('#tContinue').onclick = () => start(() => api.continueGame());
  m.querySelector('#tNew').onclick = () => start(() => api.newGame(m.querySelector('#tName').value.trim() || 'Sprocketville'));
  m.querySelector('#tShuffle').onclick = () => { audioInit(); SFX.tab(); api.shuffleMap(); m.querySelector('#tMapHint').textContent = 'New random map! Tap New city to build here.'; };
}

function openSettings(api) {
  const w = G.w;
  const m = modal(`
    <h2>${w.name}</h2>
    <div class="budget">
      <div><span>Taxes last month</span><b class="good">+${fmtMoney(w.lastIncome)}</b></div>
      <div><span>Upkeep last month</span><b class="bad">-${fmtMoney(w.lastUpkeep)}</b></div>
      <div><span>People</span><b>${w.pop.toLocaleString()}</b></div>
      <div><span>Jobs</span><b>${(w.jobsC + w.jobsI).toLocaleString()}</b></div>
    </div>
    <label class="slider">Tax rate <b id="taxV">${w.tax}%</b><input type="range" min="0" max="20" value="${w.tax}" id="sTax"></label>
    <p class="tiny" id="taxHint"></p>
    <div class="toggles">
      <button data-k="music">Music</button><button data-k="sfx">Sounds</button>
      <button data-k="daynight">Day &amp; night</button><button data-k="disasters">Surprise disasters</button>
    </div>
    <div class="row">
      <button class="big" id="sSave">Save</button>
      <button class="big" id="sNew">New city</button>
      <button class="big go" id="sClose">Back to city</button>
    </div>`, 'settings');
  const taxHint = () => { const t = +m.querySelector('#sTax').value; m.querySelector('#taxHint').textContent = t <= 5 ? 'Low taxes: people love it, but less money.' : t <= 9 ? 'Normal taxes.' : t <= 13 ? 'High taxes: more money, but people grumble.' : 'Very high taxes! People may not want to move here.'; };
  taxHint();
  m.querySelector('#sTax').oninput = (e) => { w.tax = +e.target.value; m.querySelector('#taxV').textContent = w.tax + '%'; taxHint(); };
  const tg = m.querySelectorAll('.toggles button');
  const paint = () => tg.forEach((b) => b.classList.toggle('on', !!G.settings[b.dataset.k]));
  paint();
  tg.forEach((b) => b.onclick = () => {
    const k = b.dataset.k;
    if (k === 'music') setMusic(!G.settings.music); else if (k === 'sfx') setSfx(!G.settings.sfx); else G.settings[k] = !G.settings[k];
    if (k === 'daynight' && !G.settings.daynight) G.dayT = 0.4;
    SFX.click(); paint(); refreshToggles(); persistSettings();
  });
  m.querySelector('#sSave').onclick = () => { api.save(); SFX.coin(); toast('City saved!', true); };
  m.querySelector('#sNew').onclick = () => { SFX.click(); if (confirmNew()) { closeModal(); openTitle(api, api.hasSave()); } };
  m.querySelector('#sClose').onclick = () => { SFX.click(); closeModal(); };
  m.onclick = (e) => { if (e.target === m) closeModal(); };
}
function confirmNew() { return true; }

function persistSettings() { try { localStorage.setItem('sprocketville-settings', JSON.stringify(G.settings)); } catch (e) {} }
export function loadSettings() { try { const s = JSON.parse(localStorage.getItem('sprocketville-settings')); if (s) Object.assign(G.settings, s); } catch (e) {} }

function refreshToggles() {
  for (const b of $('#speed').children) b.classList.toggle('sel', +b.dataset.s === G.speed);
  $('#bMusic').classList.toggle('off', !G.settings.music);
}

// ---------------------------------------------------------------- per-frame status
let statT = 0;
export function tickUI(dt) {
  if (advT > 0) { advT -= dt; if (advT <= 0) $('#advisor').classList.remove('show'); }
  if (toastT > 0) { toastT -= dt; if (toastT <= 0) $('#toast').classList.remove('show'); }
  const h = $('#hint'); if (h.classList.contains('show') && performance.now() - +h.dataset.t > 4500) h.classList.remove('show');
  statT -= dt; if (statT > 0) return; statT = 0.25;
  const w = G.w; if (!w) return;
  $('#cityName').textContent = w.name;
  $('#stDate').textContent = `${MONTHS[w.month]} ${w.year}`;
  const mEl = $('#stMoney');
  mEl.textContent = fmtMoney(w.money);
  if (w.money !== lastMoney) { mEl.parentElement.classList.remove('up', 'down'); void mEl.offsetWidth; mEl.parentElement.classList.add(w.money > lastMoney ? 'up' : 'down'); lastMoney = w.money; }
  mEl.parentElement.classList.toggle('broke', w.money < 0);
  $('#stPop').textContent = w.pop.toLocaleString();
  const bars = document.querySelectorAll('.rbar i');
  [w.demand.r, w.demand.c, w.demand.i].forEach((d, k) => { const b = bars[k]; const v = Math.max(-1, Math.min(1, d)); b.style.height = Math.abs(v) * 50 + '%'; b.style.top = v >= 0 ? (50 - v * 50) + '%' : '50%'; b.classList.toggle('neg', v < 0); });
  $('#stHappy').innerHTML = face(w.happy) + `<span>${w.happy}%</span>`;
  $('#stPow').textContent = w.powerCap ? `${w.powerNeed}/${w.powerCap}` : '0';
  $('#stPow').parentElement.classList.toggle('bad', w.powerNeed > w.powerCap);
  const g = W.GOALS[w.goal];
  const ge = $('#goal');
  if (g && G.started) { ge.innerHTML = `<b>Goal ${w.goal + 1}:</b> ${g.text} <em>+${fmtMoney(g.reward)}</em>`; ge.classList.add('show'); }
  else ge.classList.remove('show');
  $('#zUndo').classList.toggle('dim', !W.canUndo(w));
  if (inspected && !w.lots.has(inspected.id)) { $('#inspect').classList.remove('show'); inspected = null; }
}
