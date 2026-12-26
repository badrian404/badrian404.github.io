// Draws the water world.
import { hyp, clamp, TAU, spine, angDiff, crumbs, CRUMBLE } from './sim.js';
import { WEAPONS, ADV, WORLDS, worldOf, weakIcon } from './data.js';
import { nestArt } from './nestart.js';
import { NOTES, PUZ_R, chestNow } from './puzzles.js';
import { MACHINES, MACHINE_HP, breaks } from './water.js';
import { creature, glow, hsl } from './draw.js';
import { coralDraw, babiesDraw, sipDraw, gunDraw, beamDraw } from './extras.js';
const cv = document.getElementById('c'), g = cv.getContext('2d', { alpha: false });
export const view = { w: 0, h: 0, d: 1, z: 1, x: 0, y: 0, shake: 0, intro: 0 };
let flow = [], bg, bgKey, parts = [], floats = [], fx = [], rockC = new Map(), dark = document.createElement('canvas'), slowT = 0, frame = 0;
// two players: each has a view of their own on one half of the screen
export let views = null; let shared = true;
export function resize() {
  const W = innerWidth, H = innerHeight; view.d = Math.min(devicePixelRatio || 1, view.lowres ? 1 : 2); cv.width = W * view.d; cv.height = H * view.d; bgKey = ''; view.w = W; view.h = H; view.ox = view.oy = 0;
  if (views) { const wide = W >= H, i = view.i || 0; views.forEach((v, k) => Object.assign(v, { d: view.d, w: wide ? W / 2 : W, h: wide ? H : H / 2, ox: wide ? k * W / 2 : 0, oy: wide ? 0 : k * H / 2 })); Object.assign(view, views[i], { x: view.x, y: view.y }); }
}
export function splitView(on) { views = on ? [0, 1].map(i => ({ i, z: 1, bz: 1, x: 0, y: 0, shake: 0, intro: 0, hurt: 0, flow: [] })) : null; view.i = 0; view.flow = null; resize(); }
export function useView(i) { if (!views || view.i === i) return; Object.assign(views[view.i], view, { flow }); Object.assign(view, views[i]); flow = view.flow || []; }
const home = () => g.setTransform(view.d, 0, 0, view.d, (view.ox || 0) * view.d, (view.oy || 0) * view.d);
const clip = () => { g.save(); home(); g.beginPath(); g.rect(0, 0, view.w, view.h); g.clip(); };
const line = (w, c) => { g.lineWidth = w; g.strokeStyle = c; g.lineCap = 'round'; };
const dot = (x, y, r, c) => { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); g.fillStyle = c; g.fill(); };
const mix = document.createElement('canvas');
// ---- cached pictures
const spr = {};
function sprite(k, s, f) { if (spr[k]) return spr[k]; const c = document.createElement('canvas'); c.width = c.height = s * 2; const q = c.getContext('2d'); q.translate(s, s); f(q, s); return spr[k] = c; }
const D = (q, x, y, r, c) => { q.beginPath(); q.arc(x, y, r, 0, TAU); q.fillStyle = c; q.fill(); };
const PLANT = [0, 1, 2].map(i => () => sprite('p' + i, 26, q => { const h = [125, 95, 158][i]; D(q, 0, 0, 24, hsl(h, 80, 60, .18)); if (i === 0) { for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; D(q, Math.cos(a) * 9, Math.sin(a) * 9, 7.6, hsl(h, 55, 34)); } for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; D(q, Math.cos(a) * 9, Math.sin(a) * 9, 6, hsl(h, 65, 58)); } D(q, 0, 0, 6, hsl(h, 75, 72)); } else if (i === 1) { D(q, 0, 0, 15, hsl(h, 55, 32)); D(q, 0, 0, 13, hsl(h, 65, 55)); D(q, -3, -3, 6, hsl(h, 80, 76)); D(q, 5, 4, 3, hsl(h, 80, 70)); } else { q.rotate(.6); for (const x of [-9, 9, 0]) { q.beginPath(); q.ellipse(x, 0, 7.5, 12, 0, 0, TAU); q.fillStyle = hsl(h, 55, 32); q.fill(); q.beginPath(); q.ellipse(x, 0, 5.7, 10, 0, 0, TAU); q.fillStyle = hsl(h, 60, 60); q.fill(); } } }));
const MEAT = () => sprite('m', 26, q => { D(q, 0, 0, 24, 'rgba(255,130,140,.18)'); q.beginPath(); q.ellipse(0, 0, 16, 12, .4, 0, TAU); q.fillStyle = '#9c2f4d'; q.fill(); q.beginPath(); q.ellipse(0, 0, 14, 10, .4, 0, TAU); q.fillStyle = '#ff7f8f'; q.fill(); q.beginPath(); q.ellipse(-2, -2, 7, 4, .4, 0, TAU); q.fillStyle = '#ffd3d6'; q.fill(); });
const DNA = () => sprite('d', 26, q => { const G = q.createRadialGradient(0, 0, 0, 0, 0, 25); G.addColorStop(0, 'rgba(255,240,150,.95)'); G.addColorStop(.35, 'rgba(255,215,94,.55)'); G.addColorStop(1, 'rgba(255,215,94,0)'); q.fillStyle = G; q.fillRect(-26, -26, 52, 52); q.lineWidth = 2.6; for (const s of [1, -1]) { q.strokeStyle = s > 0 ? '#fff' : '#ff9f4a'; q.beginPath(); for (let i = -10; i <= 10; i++) q.lineTo(i * .9, Math.sin(i * .42) * 6 * s); q.stroke(); } });
const BUB = () => sprite('b', 32, q => { D(q, 0, 0, 30, 'rgba(200,240,255,.13)'); q.lineWidth = 2.5; q.strokeStyle = 'rgba(230,250,255,.65)'; q.beginPath(); q.arc(0, 0, 29, 0, TAU); q.stroke(); q.lineWidth = 4; q.strokeStyle = 'rgba(255,255,255,.8)'; q.beginPath(); q.arc(0, 0, 22, 3.6, 4.5); q.stroke(); });
function rock(o, S) {
  const k = o.k + S.n; let c = rockC.get(k); if (c) return c; if (rockC.size > 60) rockC.clear(); const s = o.r * 1.35; c = document.createElement('canvas'); c.width = c.height = s * 3; const q = c.getContext('2d'); q.scale(1.5, 1.5); q.translate(s, s); let sd = o.k; const R = () => (sd = (sd * 16807 + 11) % 2147483647) / 2147483647; R();
  const ice = S.ice, hue = ice ? 200 : S.vents ? 12 : S.dark ? 235 : S.rock ?? ({ 'The Puddle': 160, 'The Garden Pond': 28, 'The Lily Pond': 330, 'Purple Lake': 280, 'Shipwreck Lake': 95 }[S.n] || 205), sat = ice ? 55 : 26, li = ice ? 74 : S.dark ? 24 : 40;
  const n = 11, pts = Array.from({ length: n }, (_, i) => { const a = i / n * TAU, z = o.r * (.96 + R() * .18); return [Math.cos(a) * z, Math.sin(a) * z]; });
  const path = (m, dx = 0, dy = 0) => { q.beginPath(); pts.forEach(([x, y], i) => { const [u, v] = pts[(i + 1) % n], [a, b] = pts[(i + n - 1) % n]; if (!i) q.moveTo((a + x) / 2 * m + dx, (b + y) / 2 * m + dy); q.quadraticCurveTo(x * m + dx, y * m + dy, (x + u) / 2 * m + dx, (y + v) / 2 * m + dy); }); q.closePath(); };
  path(1); q.fillStyle = hsl(hue, sat, li * .55); q.fill(); path(.92, -o.r * .02, -o.r * .05); q.fillStyle = hsl(hue, sat, li); q.fill(); path(.62, -o.r * .12, -o.r * .2); q.fillStyle = hsl(hue, sat + 8, li + 12); q.fill();
  for (let i = 0; i < 6; i++) { const a = R() * TAU, z = R() * o.r * .7; D(q, Math.cos(a) * z, Math.sin(a) * z, 2 + R() * o.r * .08, hsl(hue, sat, li * .7, .7)); }
  if (!ice && !S.vents) for (let i = 0; i < 4; i++) { const a = R() * TAU, z = o.r * .8, x = Math.cos(a) * z, y = Math.sin(a) * z, h = [345, 45, 280, 170][i]; for (let j = 0; j < 5; j++) { const b = j / 5 * TAU; D(q, x + Math.cos(b) * o.r * .08, y + Math.sin(b) * o.r * .08, o.r * .07, hsl(h, 75, 70)); } D(q, x, y, o.r * .05, '#fff6d0'); }
  rockC.set(k, c); return c;
}
function backdrop(S) {
  const k = S.n + view.w + view.h + view.d; if (k !== bgKey) { bgKey = k; bg = document.createElement('canvas'); bg.width = view.w / 2 | 0 || 1; bg.height = view.h / 2 | 0 || 1; const q = bg.getContext('2d'), G = q.createLinearGradient(0, 0, 0, bg.height); G.addColorStop(0, S.pal[0]); G.addColorStop(1, S.pal[1]); q.fillStyle = G; q.fillRect(0, 0, bg.width, bg.height); const H = q.createRadialGradient(bg.width * .5, -bg.height * .2, 0, bg.width * .5, -bg.height * .2, bg.height * 1.1); H.addColorStop(0, S.pal[2] + '55'); H.addColorStop(1, S.pal[2] + '00'); q.fillStyle = H; q.fillRect(0, 0, bg.width, bg.height); }
  g.drawImage(bg, 0, 0, view.w, view.h);
}
// soft drifting shapes at two depths give the water a feeling of size
function depths(S, t) {
  for (const [par, step, size, al] of [[.25, 420, 150, .1], [.5, 300, 60, .16]]) { const ox = view.x * par * view.z, oy = view.y * par * view.z, x0 = Math.floor((ox - view.w / 2) / step) - 1, y0 = Math.floor((oy - view.h / 2) / step) - 1; for (let i = 0; i <= view.w / step + 3; i++) for (let j = 0; j <= view.h / step + 3; j++) { const a = x0 + i, b = y0 + j, s = Math.sin(a * 127.1 + b * 311.7) * 43758.5, f = s - Math.floor(s), h = f * 97 % 1; glow(g, a * step - ox + view.w / 2 + f * step + Math.sin(t * .2 + f * 9) * 14, b * step - oy + view.h / 2 + h * step, size * (.6 + h), S.pal[2], al); } }
  if (!S.dark) { g.save(); g.globalAlpha = .035; g.fillStyle = '#fff'; for (let i = 0; i < 5; i++) { const x = ((i * .23 + .04 + Math.sin(t * .11 + i) * .05) * view.w * 1.2 - view.x * .06) , w = view.w * (.05 + .03 * Math.sin(t * .3 + i * 2)); g.beginPath(); g.moveTo(x, -10); g.lineTo(x + w, -10); g.lineTo(x + w * 2 - view.h * .25, view.h); g.lineTo(x - view.h * .35, view.h); g.fill(); } g.restore(); }
}
const on = (x, y, r) => Math.abs(x - view.x) < view.vw + r && Math.abs(y - view.y) < view.vh + r;
export function spark(x, y, n, col, sp = 120, r = 4, life = .6) { for (let i = 0; i < n && parts.length < 240; i++) { const a = Math.random() * TAU, v = sp * (.3 + Math.random()); parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: r * (.5 + Math.random()), col, t: life * (.6 + Math.random() * .6), T: life }); } }
export function float(x, y, s, col, size = 16) { if (floats.length > 26) floats.shift(); floats.push({ x, y, s, col, size, t: .9 }); }
export const effect = (k, o) => fx.push({ k, t: 0, ...o });
export const clearFx = () => { flow = []; parts = []; floats = []; fx = []; };

export function onEvent(e, w) {
  switch (e.t) {
    case 'hit': if (e.weak) float(e.x, e.y, 'too small!', '#cfe', 13); else float(e.x + (Math.random() - .5) * 14, e.y, Math.max(1, Math.round(e.v)), e.hot || e.crit ? '#ffe04a' : '#fff', e.hot || e.crit ? 24 : 15); break;
    case 'kill': spark(e.x, e.y, e.boss ? 60 : e.elite ? 22 : 11, hsl(e.hue, 85, 70), e.boss ? 380 : 170, e.boss ? 10 : 5, .7); effect('pop', { x: e.x, y: e.y, r: e.r * 1.8, col: hsl(e.hue, 90, 80) }); if (e.boss) view.shake = 14; break;
    case 'eat': spark(e.x, e.y, 5, e.k === 'plant' ? '#a5f08a' : '#ffb0b5', 80, 3.5, .4); break;
    case 'yuck': float(e.x, e.y - 8, 'Yuck!', '#c5ff6e', 20); break;
    case 'dna': if (e.v >= .95) float(e.x, e.y, '+' + Math.round(e.v), '#ffe27a', 14); break;
    case 'dash': spark(e.x, e.y, 9, '#e6fbff', 130, 5, .5); break;
    case 'fire': spark(e.x + Math.cos(e.a) * 20, e.y + Math.sin(e.a) * 20, 3, WEAPONS[e.w].col, 70, 3, .3); if (e.c > .9) view.shake = Math.max(view.shake, 3); break;
    case 'zap': effect('zap', { pts: e.pts, T: .22 }); break;
    case 'beam': effect('beam', { ...e, k: 'beam', t: 0, T: .9 }); for (const [x, y] of e.hits.slice(0, 6)) for (let i = 0; i < 6; i++) spark(x, y, 2, hsl(i * 55, 100, 72), 260, 5, .6); for (let i = 0; i < 26; i++) { const d = e.L * (.25 + i / 26 * .7); spark(e.x + Math.cos(e.a) * d, e.y + Math.sin(e.a) * d, 1, hsl(i * 47 % 360, 100, 76), 70, 4, 1); } view.shake = Math.max(view.shake, 5); break;
    case 'boom': effect('pop', { x: e.x, y: e.y, r: e.r, col: e.col, fill: 1 }); spark(e.x, e.y, 12, e.col, 210, 5, .5); break;
    case 'slam': effect('pop', { x: e.x, y: e.y, r: e.r, col: '#fff3d0' }); view.shake = Math.max(view.shake, 5); break;
    case 'shock': effect('pop', { x: e.x, y: e.y, r: e.r, col: '#fff27a', fill: 1 }); break;
    case 'splash': effect('pop', { x: e.x, y: e.y, r: 190, col: '#dff6ff' }); spark(e.x, e.y, 18, '#dff6ff', 260, 5, .7); break;
    case 'puff': spark(e.x, e.y, 14, '#ffe27a', 200, 5, .5); break;
    case 'ouch': spark(e.x, e.y, 10, '#ff9ab0', 170, 5, .5); view.shake = Math.max(view.shake, 6); view.hurt = .5; break;
    case 'die': spark(e.x, e.y, 34, '#cfeefa', 260, 7, 1); break;
    case 'machoff': effect('pop', { x: e.x, y: e.y, r: 70, col: '#ffe27a' }); spark(e.x, e.y, 16, '#ffe27a', 190, 4, .6); float(e.x, e.y - 24, 'Off!', '#ffe27a', 20); break;
    case 'tough': float(e.x, e.y, '🛡️ tough!', '#cfd8e6', 16); break;
    case 'weakfound': effect('pop', { x: e.x, y: e.y, r: 150, col: '#ffe04a' }); spark(e.x, e.y, 26, '#ffe04a', 260, 5, .9); float(e.x, e.y - 12, 'Weakness found! ' + weakIcon(e.weak), '#ffe04a', 24); break;
    case 'sonic': for (let i = 0; i < 3; i++) effect('pop', { x: e.x, y: e.y, r: e.r * (1 - i * .22), col: '#9ff5ff', T: .5 }); view.shake = Math.max(view.shake, 4); break;
    case 'note': effect('pop', { x: e.x, y: e.y, r: 62, col: NOTES[e.i] }); break;
    case 'puzok': spark(e.x, e.y, 18, '#8df097', 200, 5, .7); effect('pop', { x: e.x, y: e.y, r: 90, col: '#8df097' }); break;
    case 'puzbad': view.shake = Math.max(view.shake, 3); float(e.x, e.y - 20, 'Oops!', '#ff9ab0', 22); break;
    case 'bubpop': spark(e.x, e.y, 14, '#dff6ff', 190, 4, .5); break;
    case 'puzdone': effect('pop', { x: e.x, y: e.y, r: 240, col: '#ffe27a', fill: 1 }); spark(e.x, e.y, 46, '#ffe27a', 340, 6, 1.1); break;
    case 'clonk': float(e.x, e.y - 16, 'Clonk! Use ' + WEAPONS[MACHINES[e.kind].weak].icon, '#ffffff', 19); spark(e.x, e.y, 5, '#cfd8e6', 120, 3, .3); break;
    case 'machhit': spark(e.x, e.y, 14, '#f3cf7c', 220, 5, .6); float(e.x, e.y - 16, 'Crack!', '#8df097', 20); view.shake = Math.max(view.shake, 3); break;
    case 'machbreak': effect('pop', { x: e.x, y: e.y, r: 230, col: '#f3cf7c', fill: 1 }); spark(e.x, e.y, 40, '#c98f3d', 380, 9, 1.1); spark(e.x, e.y, 22, '#8a5a33', 300, 11, 1.2); view.shake = 12; break;
    case 'press': effect('pop', { x: e.x, y: e.y, r: 110, col: '#e8d2a8' }); if (on(e.x, e.y, 0)) view.shake = Math.max(view.shake, 4); break;
    case 'skinhit': spark(e.x, e.y, 6, '#dff8ff', 150, 4, .35); break;
    case 'skinpop': effect('pop', { x: e.x, y: e.y, r: e.r * 3, col: '#dff8ff', fill: 1 }); spark(e.x, e.y, 18, '#dff8ff', 260, 5, .6); break;
    case 'skinup': effect('pop', { x: e.x, y: e.y, r: e.r * 2, col: '#bff3ff', T: .35 }); break;
    case 'mirror': spark(e.x, e.y, 8, '#ffffff', 190, 4, .35); effect('pop', { x: e.x, y: e.y, r: 26, col: '#e8ecff', T: .2 }); break;
    case 'sear': spark(e.x, e.y, 2, '#ffc46b', 90, 4, .4); break;
    case 'aurora': effect('aurora', { x: e.x, y: e.y, r: e.r, T: .8 }); break;
    case 'phoenix': effect('aurora', { x: e.x, y: e.y, r: e.r, gold: 1, T: .9 }); spark(e.x, e.y, 34, '#ffb35c', 330, 7, 1); view.shake = Math.max(view.shake, 8); float(e.x, e.y - 34, 'Saved!', '#ffe27a', 26); break;
    case 'poke': effect('pop', { x: e.x, y: e.y, r: 34, col: '#ffffff', T: .25 }); break;
    case 'sip': spark(e.x, e.y, 2, '#ff9ab0', 60, 3, .35); break;
    case 'sippop': effect('pop', { x: e.x, y: e.y, r: e.r * 2.6, col: hsl(e.hue, 95, 78), fill: 1 }); spark(e.x, e.y, 20, hsl(e.hue, 95, 70), 230, 6, .8); float(e.x, e.y - e.r, 'Pop!', '#ffd3dc', 22); break;
    case 'strawclonk': float(e.x, e.y - 12, 'Clonk! Too hard', '#cfd8e6', 16); spark(e.x, e.y, 6, '#cfd8e6', 140, 3, .3); break;
    case 'coralgift': for (let i = 0; i < 6; i++) spark(e.x, e.y, 6, hsl(i * 60, 95, 72), 220, 5, .9); effect('pop', { x: e.x, y: e.y, r: e.r * 2, col: '#fff2a8' }); break;
    case 'boing': effect('pop', { x: e.x, y: e.y, r: 26, col: '#ffe27a', T: .25 }); break;
    case 'tink': spark(e.x, e.y, 3, e.col, 80, 3, .3); break;
    case 'alert': float(e.x, e.y, '!', '#ff6b6b', 26); break;
    case 'hatch': case 'nest': case 'nestup': effect('pop', { x: e.x, y: e.y, r: 130, col: '#ffe9a8' }); spark(e.x, e.y, 24, '#ffe27a', 200, 5, .9); break;
    case 'nesthit': effect('pop', { x: e.x, y: e.y, r: 40, col: '#ff9ab0' }); break;
    case 'baby': case 'babyhome': case 'deliver': spark(e.x, e.y, 8, '#ffb3d9', 90, 4, .7); break;
    case 'ring': effect('pop', { x: e.x, y: e.y, r: 90, col: '#9fe4ff' }); break;
    case 'part': spark(e.x, e.y, 34, '#ffe27a', 240, 6, 1.1); break;
    case 'grown': effect('pop', { x: w.p.x, y: w.p.y, r: 220, col: '#fff3b0' }); spark(w.p.x, w.p.y, 40, '#fff3b0', 280, 6, 1); break;
    case 'bossact': view.shake = Math.max(view.shake, 4); break;
  }
}

// streaks that ride the current, so you can see where the water goes
function currents(w, dt) {
  const N = view.lowres ? 60 : 110, vw = view.vw + 60, vh = view.vh + 60;
  for (let k = 0; flow.length < N && k < 24; k++) { const x = view.x + (Math.random() * 2 - 1) * vw, y = view.y + (Math.random() * 2 - 1) * vh; if (hyp(x, y) > w.S.R - 10) continue; const f = w.flowAt(x, y), v = hyp(f.x, f.y); if (v < 16) continue; flow.push({ x, y, t: 0, T: .9 + Math.random() * 1.1, p: [x, y] }); }
  g.lineCap = 'round'; g.strokeStyle = w.S.pal[2] === '#ff7ad9' ? '#ffc4ee' : '#e2f8ff';
  for (const s of flow) { s.t += dt; const f = w.flowAt(s.x, s.y), v = hyp(f.x, f.y), k = 1.9; s.x += f.x * k * dt; s.y += f.y * k * dt; if (dt) { s.p.push(s.x, s.y); if (s.p.length > 26) s.p.splice(0, 2); } if (v < 9 || Math.abs(s.x - view.x) > vw * 1.2 || Math.abs(s.y - view.y) > vh * 1.2) s.t = 99; const q = s.t / s.T; if (q >= 1 || s.p.length < 6) continue; g.globalAlpha = Math.sin(q * Math.PI) * Math.min(.5, .12 + v / 330); g.lineWidth = 2 + Math.min(3, v / 60); g.beginPath(); g.moveTo(s.p[0], s.p[1]); for (let i = 2; i < s.p.length; i += 2) g.lineTo(s.p[i], s.p[i + 1]); g.stroke(); }
  g.globalAlpha = 1; flow = flow.filter(s => s.t < s.T);
}
const BR = { d: '#5a3a18', m: '#c98f3d', l: '#f3cf7c', w: '#8a5a33', wl: '#b98450', s: '#6b7488', sl: '#aab4c8', sd: '#3a4152' };
const capsule = (x1, y1, x2, y2, r, c, o) => { line(r * 2, o); g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); line(r * 2 - 6, c); g.stroke(); };
function cog(x, y, r, a, n, c, o) { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); for (let i = 0; i < n; i++) { const b = i / n * TAU, h = TAU / n; g.lineTo(Math.cos(b) * r, Math.sin(b) * r); g.lineTo(Math.cos(b + h * .12) * (r + 15), Math.sin(b + h * .12) * (r + 15)); g.lineTo(Math.cos(b + h * .42) * (r + 15), Math.sin(b + h * .42) * (r + 15)); g.lineTo(Math.cos(b + h * .54) * r, Math.sin(b + h * .54) * r); } g.closePath(); g.lineJoin = 'round'; line(7, o); g.stroke(); g.fillStyle = c; g.fill(); line(4, o); g.beginPath(); g.arc(0, 0, r * .72, 0, TAU); g.stroke(); for (let i = 0; i < 5; i++) { const b = i / 5 * TAU; dot(Math.cos(b) * r * .5, Math.sin(b) * r * .5, r * .13, o); } g.restore(); }
function machineDraw(m, t) {
  const c = Math.cos(m.a), s = Math.sin(m.a), on = m.off <= 0;
  if (m.kind === 'wheel') { line(5, BR.d); g.beginPath(); g.arc(m.x, m.y, 74, 0, TAU); g.stroke(); for (const p of m.parts) { if (p.r > 20) continue; capsule(p.x1, p.y1, p.x2, p.y2, 6, BR.m, BR.d); const a = Math.atan2(p.y2 - p.y1, p.x2 - p.x1); g.save(); g.translate(p.x2, p.y2); g.rotate(a); g.beginPath(); g.roundRect(-34, -11, 44, 22, 6); line(5, '#4a2e17'); g.stroke(); g.fillStyle = BR.w; g.fill(); g.fillStyle = BR.wl; g.fillRect(-29, -7, 34, 4); g.fillRect(-29, 1, 34, 4); g.restore(); } dot(m.x, m.y, 29, BR.d); dot(m.x, m.y, 25, BR.m); }
  if (m.kind === 'screw') { g.save(); g.translate(m.x, m.y); g.rotate(m.a); g.beginPath(); g.moveTo(-60, -26); g.lineTo(-44, -36); g.lineTo(52, -36); g.lineTo(82, -46); g.lineTo(82, 46); g.lineTo(52, 36); g.lineTo(-44, 36); g.lineTo(-60, 26); g.closePath(); line(7, BR.d); g.lineJoin = 'round'; g.stroke(); g.fillStyle = BR.m; g.fill(); g.save(); g.clip(); g.fillStyle = '#123247'; g.fillRect(-40, -25, 90, 50); for (let i = -2; i < 5; i++) { const x = -44 + i * 26 + (m.ph * 38 % 26); line(9, BR.l); g.beginPath(); g.moveTo(x, -27); g.quadraticCurveTo(x + 22, 0, x + 6, 27); g.stroke(); } g.restore(); line(4, BR.d); g.strokeRect(-40, -25, 90, 50); g.fillStyle = BR.l; g.fillRect(-42, -33, 92, 4); g.beginPath(); g.ellipse(80, 0, 9, 40, 0, 0, TAU); g.fillStyle = '#0b2233'; g.fill(); if (m.v > .1) for (let i = 0; i < 9; i++) { const q = (t * 1.1 + i / 9) % 1, z = 6 + (i * 7 % 9); g.globalAlpha = (1 - q) * .8 * m.v; g.drawImage(BUB(), 90 + q * 360 - z, Math.sin(i * 2.7) * (26 + q * 34) - z, z * 2, z * 2); } g.globalAlpha = 1; capsule(-60, 0, -74, 0, 7, BR.m, BR.d); g.restore(); }
  if (m.kind === 'lever') { const p = m.parts[0]; if (!p) return; line(3, 'rgba(255,240,190,.18)'); g.setLineDash([10, 12]); g.beginPath(); g.arc(m.x, m.y, 140, m.a - 1.15, m.a + 1.15); g.stroke(); g.setLineDash([]); capsule(p.x1, p.y1, p.x2, p.y2, 12, BR.w, '#4a2e17'); line(4, BR.wl); g.beginPath(); g.moveTo(p.x1, p.y1 - 3); g.lineTo(p.x2, p.y2 - 3); g.stroke(); dot(p.x1, p.y1, 15, BR.d); dot(p.x1, p.y1, 11, BR.m); dot(p.x2, p.y2, 30, BR.sd); dot(p.x2, p.y2, 26, BR.s); dot(p.x2 - 8, p.y2 - 9, 9, BR.sl); for (const k of [-1, 1]) { dot(p.x2 + k * 8, p.y2 + 1, 5.5, '#fff'); dot(p.x2 + k * 8, p.y2 + 1, 3, '#222b3d'); } dot(m.x, m.y, 28, BR.d); dot(m.x, m.y, 24, BR.m); }
  if (m.kind === 'press') { for (const k of [-1, 1]) { const ox = -s * 74 * k, oy = c * 74 * k; line(12, BR.d); g.beginPath(); g.moveTo(m.x + ox - c * 160, m.y + oy - s * 160); g.lineTo(m.x + ox + c * 160, m.y + oy + s * 160); g.stroke(); line(6, BR.m); g.stroke(); } const j = m.shake ? 2.6 : 0; if (m.shake) { g.globalAlpha = .1 + .1 * Math.sin(t * 30); g.save(); g.translate(m.x, m.y); g.rotate(m.a); g.fillStyle = '#ff5a5a'; g.fillRect(-100, -66, 200, 132); g.restore(); g.globalAlpha = 1; } for (const k of [1, -1]) { g.save(); g.translate(m.x + (Math.random() - .5) * j * 2, m.y + (Math.random() - .5) * j * 2); g.rotate(m.a + (k < 0 ? Math.PI : 0)); g.translate(m.gap + 27, 0); capsule(26, 0, 150 - m.gap, 0, 9, BR.sl, BR.sd); g.beginPath(); g.roundRect(-27, -75, 54, 150, 12); line(6, BR.sd); g.stroke(); g.fillStyle = BR.s; g.fill(); g.fillStyle = BR.sl; g.fillRect(6, -66, 13, 132); g.save(); g.beginPath(); g.rect(-27, -72, 15, 144); g.clip(); g.fillStyle = '#ffd75e'; g.fillRect(-27, -75, 15, 150); g.fillStyle = '#3a3320'; for (let i = -5; i < 6; i++) { g.beginPath(); g.moveTo(-27, i * 26); g.lineTo(-12, i * 26 - 13); g.lineTo(-12, i * 26); g.lineTo(-27, i * 26 + 13); g.fill(); } g.restore(); g.restore(); } line(9, BR.d); g.beginPath(); g.moveTo(m.x - s * 74, m.y + c * 74); g.lineTo(m.bulb.x, m.bulb.y); g.stroke(); }
  if (m.kind === 'gears') { const a = m.ph * .9 * m.dir; cog(m.big.x, m.big.y, 60, a, 12, BR.m, BR.d); cog(m.small.x, m.small.y, 40, -a * 1.5 + .2, 8, BR.sl, BR.sd); dot(m.small.x, m.small.y, 10, BR.sd); }
  const b = m.bulb, r = m.kind === 'screw' || m.kind === 'press' ? 15 : 14; if (on) glow(g, b.x, b.y, r * 3, '#ff6b4a', .55 + .25 * Math.sin(t * 4)); dot(b.x, b.y, r + 3, '#33210f'); dot(b.x, b.y, r, on ? '#ff6b4a' : '#4f5a55'); dot(b.x - r * .3, b.y - r * .35, r * .3, on ? '#ffe3d6' : '#8b9791'); if (!on) { line(5, '#8df097'); g.beginPath(); g.arc(b.x, b.y, r + 8, -Math.PI / 2, -Math.PI / 2 + TAU * m.off / 12); g.stroke(); }
}
function cracks(m) { // more cracks the closer it is to breaking
  const n = Math.ceil((1 - m.hp / MACHINE_HP) * 5); for (let i = 0; i < n; i++) { const p = m.parts[(i * 2) % m.parts.length], k = .25 + (i * .31 % .6), a = i * 2.3 + 1, x = p.x1 + (p.x2 - p.x1) * k + Math.cos(a) * p.r * .35, y = p.y1 + (p.y2 - p.y1) * k + Math.sin(a) * p.r * .35; for (const [w, c] of [[6, '#ffe9b0'], [3, '#2a1608']]) { line(w, c); g.beginPath(); g.moveTo(x - Math.cos(a) * 15, y - Math.sin(a) * 15); g.lineTo(x + 5, y - 4); g.lineTo(x - 4, y + 5); g.lineTo(x + Math.cos(a) * 15, y + Math.sin(a) * 15); g.stroke(); } }
  if (m.flash > 0) glow(g, m.x, m.y, m.reach, '#fff6d0', .7);
}
function signDraw(m, t, w) { // a wooden sign that shows which weapon breaks this machine
  const id = MACHINES[m.kind].weak, W = WEAPONS[id], cur = w.st.weapons[w.sv.weapon]?.id, have = w.st.weapons.some(x => x.id === id), now = breaks(cur, m.kind), icon = now ? WEAPONS[cur].icon : W.icon, name = now ? WEAPONS[cur].n : W.n;
  const top = view.y + ((view.h > view.w ? 170 : 104) - view.h / 2) / view.z, x = clamp(m.x, view.x - view.vw + 56, view.x + view.vw - 56), y = Math.min(m.y + m.reach, Math.max(top, m.y - m.reach * .62 - 46)) + Math.sin(t * 2) * 3, s = now ? 1.08 + Math.sin(t * 7) * .06 : 1; g.save(); g.translate(x, y); g.scale(s, s); line(7, '#4a2e17'); g.beginPath(); g.moveTo(0, 24); g.lineTo(0, 52); g.stroke();
  if (now) glow(g, 0, 0, 82, '#8df097', .8); g.beginPath(); g.roundRect(-46, -30, 92, 56, 12); line(6, now ? '#2f8f45' : '#4a2e17'); g.stroke(); g.fillStyle = now ? '#d9ffd2' : '#e8c48a'; g.fill();
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#2a1608'; g.font = '26px sans-serif'; g.fillText(icon, 0, -10); g.font = '700 13px Fredoka'; g.fillText(name + (have || now ? '' : ' 🔒'), 0, 14);
  if (m.hp < MACHINE_HP) { g.fillStyle = '#04182b'; g.fillRect(-42, -45, 84, 9); g.fillStyle = '#8df097'; g.fillRect(-40, -43, 80 * Math.max(0, m.hp / MACHINE_HP), 5); } g.restore(); g.textBaseline = 'alphabetic';
}
function nestDraw(n, t, w) {
  if (!on(n.x, n.y, n.r + 30)) return; const L = w.look(), up = n.down <= 0; g.save(); g.translate(n.x, n.y);
  nestArt(g, { lv: n.lv, r: n.r, up, q: n.hp / n.maxHp, eggs: clamp(w.st.broodMax - w.kin.length, 0, 3) }, t, { ...L, hue: w.sv.hue, look: lookNow });
  if (!up) { g.fillStyle = '#fff'; g.font = '600 15px Fredoka'; g.textAlign = 'center'; g.fillText('Growing back ' + Math.ceil(n.down) + 's', 0, 74); }
  g.restore();
}
let lookNow = null;
// ---- puzzles
function shape(k, r) { g.beginPath(); if (k === 0) { g.arc(0, 0, r, .7, TAU - .7); g.quadraticCurveTo(r * .1, 0, r * Math.cos(.7), r * Math.sin(.7)); } else if (k === 1) for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - Math.PI / 2, q = i % 2 ? r * .48 : r * 1.1; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } else if (k === 2) { g.moveTo(0, r); g.bezierCurveTo(-r * 1.6, -r * .1, -r * .8, -r * 1.25, 0, -r * .5); g.bezierCurveTo(r * .8, -r * 1.25, r * 1.6, -r * .1, 0, r); } else { g.moveTo(0, -r * 1.15); g.bezierCurveTo(r * .3, -r * .5, r * .85, 0, r * .8, r * .4); g.arc(0, r * .3, r * .8, .12, Math.PI - .12); g.bezierCurveTo(-r * .85, 0, -r * .3, -r * .5, 0, -r * 1.15); } g.closePath(); }
function label(s, x, y, size, col = '#fff', max = 9e9) { g.font = `700 ${size}px Fredoka`; g.textAlign = 'center'; g.textBaseline = 'middle'; const words = String(s).split(' '), rows = ['']; for (const v of words) { const q = rows.at(-1) + (rows.at(-1) ? ' ' : '') + v; if (g.measureText(q).width > max && rows.at(-1)) rows.push(v); else rows[rows.length - 1] = q; } rows.forEach((r, i) => { const Y = y + (i - (rows.length - 1) / 2) * size * 1.15; line(4, '#04182bcc'); g.lineJoin = 'round'; g.strokeText(r, x, Y); g.fillStyle = col; g.fillText(r, x, Y); }); g.textBaseline = 'alphabetic'; return rows.length; }
function sign(A, s, col) { // the question: always inside the circle, and big enough to read on a small screen
  const top = A.y - PUZ_R + 6, H = 186; let size = clamp(17 / view.z, 27, 34), max, rows; for (; ; size -= 1) { max = 350; g.font = `700 ${size}px Fredoka`; rows = 1; let row = ''; for (const v of s.split(' ')) { const q = row + (row ? ' ' : '') + v; if (g.measureText(q).width > max && row) { rows++; row = v; } else row = q; } if (rows * size * 1.15 + 20 <= H || size < 15) break; }
  const h = rows * size * 1.15 + 20, y = top + (H - h) * .6; g.beginPath(); g.roundRect(A.x - 190, y, 380, h, 18); g.fillStyle = '#04182bf2'; g.fill(); line(4, '#d6c4ff'); g.stroke(); label(s, A.x, y + h / 2, size, col, max);
}
function quizTop(A) { // drawn over the swimmers, so the question always stays readable
  if (!on(A.x, A.y, 320)) return; const r = A.reveal > 0; sign(A, r ? `${/^[−\d]/.test(A.right) ? `The answer is ${A.right}. ` : ''}${A.why}` : A.q, r ? '#ffe27a' : '#fff'); for (let i = 0; i < A.need; i++) dot(A.x + (i - (A.need - 1) / 2) * 18, A.y - 9, 6, i < A.round ? '#8df097' : 'rgba(255,255,255,.35)');
  for (const q of A.items) { const w = 98; g.globalAlpha = r && !q.ok ? .35 : .93; g.beginPath(); g.roundRect(q.x - w / 2, q.y - 27, w, 54, 18); line(5, '#3a2a55'); g.stroke(); g.fillStyle = r && q.ok ? '#3fae5a' : A.lock > 0 ? '#75699f' : '#8f7bff'; g.fill(); label(q.s, q.x, q.y, String(q.s).length > 7 ? 14 : 24, '#fff', 92); } g.globalAlpha = 1;
}
function puzzleDraw(A, t) {
  if (!on(A.x, A.y, 260)) return; const fade = A.done ? Math.max(0, 1 - A.t * .8) : 1; if (fade <= 0) return; g.save(); g.globalAlpha = fade;
  const G = g.createRadialGradient(A.x, A.y, 60, A.x, A.y, PUZ_R); G.addColorStop(0, 'rgba(180,150,255,.07)'); G.addColorStop(1, 'rgba(180,150,255,.2)'); g.fillStyle = G; g.beginPath(); g.arc(A.x, A.y, PUZ_R, 0, TAU); g.fill(); line(4, A.bad > 0 ? '#ff6b6b' : A.done ? '#8df097' : 'rgba(214,196,255,.75)'); g.setLineDash([16, 12]); g.lineDashOffset = -t * 14; g.stroke(); g.setLineDash([]);
  if (A.type === 'simon') { A.items.forEach((q, i) => { const c = NOTES[i], on = q.lit > 0; if (on) glow(g, q.x, q.y, 105, c, 1); g.save(); g.translate(q.x, q.y); g.rotate(Math.atan2(q.y - A.y, q.x - A.x) + Math.PI / 2); g.scale(on ? 1.18 : 1, on ? 1.18 : 1); g.beginPath(); g.moveTo(0, 26); for (let k = 0; k <= 6; k++) { const a = Math.PI * 1.1 - k * Math.PI * .2 + 0, x = Math.cos(a) * 36, y = -Math.sin(a) * 34 + 8; g.quadraticCurveTo(Math.cos(a + .31) * 45, -Math.sin(a + .31) * 43 + 8, x, y); } g.closePath(); line(5, '#3a2a55'); g.stroke(); g.fillStyle = c; if (!on) g.globalAlpha *= .72; g.fill(); g.globalAlpha = fade; line(2.5, 'rgba(60,30,80,.4)'); for (let k = 1; k < 6; k++) { const a = k * Math.PI / 6; g.beginPath(); g.moveTo(0, 24); g.lineTo(Math.cos(a) * 32, -Math.sin(a) * 30 + 8); g.stroke(); } g.fillStyle = on ? '#fff' : '#3a2a55'; g.translate(0, 0); shape(i, 9); g.fill(); g.restore(); }); label(A.mode === 'play' ? 'Your turn!' : A.mode === 'show' ? 'Listen…' : '♪', A.x, A.y - 180, 21, '#fff'); for (let i = 0; i < A.lens.length; i++) dot(A.x + (i - (A.lens.length - 1) / 2) * 18, A.y - 157, 6, i < A.round || A.done ? '#8df097' : 'rgba(255,255,255,.3)'); if (A.mode === 'play') for (let i = 0; i < A.seq.length; i++) dot(A.x + (i - (A.seq.length - 1) / 2) * 13, A.y - 141, 4, i < A.pos ? '#ffe27a' : 'rgba(255,255,255,.25)'); }
  if (A.type === 'lights') { A.items.forEach((q, i) => { const n = A.items[(i + 1) % 5]; line(4, 'rgba(190,240,200,.35)'); g.beginPath(); g.moveTo(q.x, q.y); g.lineTo(n.x, n.y); g.stroke(); }); for (const q of A.items) { if (q.on) glow(g, q.x, q.y, 100, '#ffe98a', .95); g.save(); g.translate(q.x, q.y); g.rotate(Math.sin(t + q.i) * .08); dot(0, 4, 36, '#1f5a3e'); for (let k = 0; k < 7; k++) { g.save(); g.rotate(k / 7 * TAU); g.beginPath(); g.ellipse(19, 0, 15, 9, 0, 0, TAU); g.fillStyle = q.on ? '#fff3b8' : '#6d7fa6'; g.fill(); line(2.5, q.on ? '#d99a2b' : '#33415f'); g.stroke(); g.restore(); } dot(0, 0, 11, q.on ? '#ffc83a' : '#33415f'); g.restore(); } label(A.items.filter(q => q.on).length + ' / 5', A.x, A.y - 184, 24, '#fff3b8'); }
  if (A.type === 'pearls') { for (const q of A.items) { const c = NOTES[q.s]; dot(q.x, q.y, 35, '#4a3a2a'); dot(q.x, q.y, 30, q.on ? c : '#241c30'); line(5, c); g.beginPath(); g.arc(q.x, q.y, 33, 0, TAU); g.stroke(); g.save(); g.translate(q.x, q.y); g.fillStyle = c; shape(q.s, 13); g.fill(); g.restore(); } for (const b of A.balls) { const c = NOTES[b.s]; dot(b.x, b.y, b.r + 2, '#8f7aa8'); const P = g.createRadialGradient(b.x - 7, b.y - 8, 2, b.x, b.y, b.r); P.addColorStop(0, '#fff'); P.addColorStop(.6, '#fbe9f6'); P.addColorStop(1, '#cdb6d8'); dot(b.x, b.y, b.r, P); g.save(); g.translate(b.x, b.y); g.rotate(Math.sin(b.a) * .5); g.fillStyle = c; shape(b.s, 11); line(2.5, '#5a3a66'); g.stroke(); g.fill(); g.restore(); } }
  if (A.type === 'pop') { for (const q of A.items) if (!q.gone) { g.drawImage(BUB(), q.x - q.r * 1.12, q.y - q.r * 1.12, q.r * 2.24, q.r * 2.24); dot(q.x, q.y, q.r * .86, 'rgba(143,211,255,.28)'); g.save(); g.translate(q.x, q.y + q.r * .1); const e = q.r * .2; for (const s of [-1, 1]) { dot(s * e * 1.4, -e * .5, e, '#fff'); dot(s * e * 1.4, -e * .4, e * .6, '#2b2347'); } line(Math.max(1.5, q.r * .07), '#2b2347'); g.beginPath(); g.arc(0, e * .8, e * .8, .2, Math.PI - .2); g.stroke(); g.restore(); } label('small → big', A.x, A.y - 178, 20, '#dff6ff'); }
  if (A.type === 'order') { for (const q of A.items) if (!q.gone) { g.drawImage(BUB(), q.x - q.r * 1.12, q.y - q.r * 1.12, q.r * 2.24, q.r * 2.24); dot(q.x, q.y, q.r * .88, 'rgba(60,40,120,.55)'); label(q.s, q.x, q.y, 23, '#fff'); } }
  if (A.type === 'chest') { const v = chestNow(A); for (const q of A.items) { if (q.on) glow(g, q.x, q.y, 90, '#ffe98a', .9); dot(q.x, q.y, 34, '#8f7aa8'); dot(q.x, q.y, 30, q.on ? '#ffd75e' : '#fbe9f6'); g.font = '700 27px Fredoka'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#3a2a55'; g.fillText(q.v, q.x, q.y + 1); } g.beginPath(); g.roundRect(A.x - 62, A.y - 44, 124, 88, 20); line(6, '#4a2c12'); g.stroke(); g.fillStyle = '#b5702f'; g.fill(); g.fillStyle = '#ffd75e'; g.fillRect(A.x - 62, A.y + 4, 124, 7); label((A.mul ? '× ' : '+ ') + A.goal, A.x, A.y - 18, 32, '#fff'); label(v ? 'now ' + v : A.mul ? 'multiply' : 'add', A.x, A.y + 27, 18, v > A.goal ? '#ffb3b3' : '#fff3b8'); for (let i = 0; i < A.need; i++) dot(A.x + (i - (A.need - 1) / 2) * 18, A.y - 58, 6, i < A.round || A.done ? '#8df097' : 'rgba(255,255,255,.35)'); }
  if (A.type === 'quiz') { creature(g, A.e ||= { x: A.x, y: A.y + 38, a: Math.PI / 2, seed: 5 }, A.look ||= { hue: 140, segs: 2, parts: { back0: 'shell', side0: 'flippers', side1: 'flippers' } }, 25, t * .5); if (A.done) label('Well done!', A.x, A.y - 120, 24, '#8df097'); }
  g.restore(); g.textBaseline = 'alphabetic';
}
function advDraw(A, t, w) {
  if (A.puzzle) return puzzleDraw(A, t);
  if (!on(A.x, A.y, 420) && A.type !== 'babies') return;
  if (A.type === 'babies') babiesDraw(g, A, t, BUB());
  if (A.type === 'rings' && !A.done) A.list.forEach((r, i) => { if (i < A.st) return; const nx = i === A.st; g.save(); g.translate(r.x, r.y); line(nx ? 8 : 4, nx ? '#ffe27a' : 'rgba(170,230,255,.55)'); g.beginPath(); g.arc(0, 0, 40 + (nx ? Math.sin(t * 5) * 4 : 0), 0, TAU); g.stroke(); g.fillStyle = nx ? '#ffe27a' : '#cfeefa'; g.font = '700 22px Fredoka'; g.textAlign = 'center'; g.fillText(i + 1, 0, 8); g.restore(); });
  if (A.type === 'trapped') { creature(g, A.e ||= { x: A.x, y: A.y, a: .3, seed: 5 }, A.look ||= { hue: 150, segs: 2, parts: { back0: 'shell', side0: 'fins', side1: 'fins' } }, 52, A.done ? t : t * .25); }
  if (A.type === 'guard') { g.save(); g.translate(A.x, A.y); const o = A.done ? Math.min(1, A.t * 1.5) : .08 + Math.sin(t * 2) * .04; glow(g, 0, 0, 90, '#ffe27a', .3 + o * .6); for (const s of [1, -1]) { g.save(); g.rotate(s < 0 ? -o * .9 : 0); g.scale(1, s); g.beginPath(); g.moveTo(-46, 0); for (let i = 0; i <= 6; i++) { const a = Math.PI - i / 6 * Math.PI; g.quadraticCurveTo(Math.cos(a + .26) * 58, Math.sin(a + .26) * 44, Math.cos(a) * 48, Math.sin(a) * 36); } g.closePath(); g.fillStyle = s < 0 ? '#ff9ac2' : '#d86a9b'; g.fill(); line(3.5, '#7c2f57'); g.stroke(); for (let i = 1; i < 6; i++) { const a = i / 6 * Math.PI; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * 42, Math.sin(a) * 31); line(2.5, 'rgba(255,220,235,.6)'); g.stroke(); } g.restore(); } if (A.done) dot(0, -4, 11, '#fff8ff'); g.restore(); }
}
function mobDraw(m, t, w) {
  if (!on(m.x, m.y, m.r * 5)) { if (m.look) spine(m, m.look.segs, m.r); return; }
  if (m.ai === 'pod') { g.save(); g.translate(m.x, m.y); g.rotate(m.seed + t * .3); for (let i = 0; i < 8; i++) { g.rotate(TAU / 8); g.beginPath(); g.moveTo(-6, 10); g.lineTo(0, 31); g.lineTo(6, 10); g.fillStyle = '#ffd1a8'; g.fill(); } dot(0, 0, 20, '#5a2348'); dot(0, 0, 17, m.flash > 0 ? '#fff' : '#a8437f'); dot(-5, -5, 5, '#ec9fcf'); g.restore(); }
  else if (m.ai === 'rival') { g.save(); g.translate(m.x, m.y); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.save(); g.rotate(a); g.translate(48, 0); g.rotate(1.2); g.beginPath(); g.ellipse(0, 0, 30, 12, 0, 0, TAU); g.fillStyle = i % 2 ? '#5b2040' : '#7c2f4e'; g.fill(); g.restore(); } dot(0, 0, 46, '#33121f'); dot(0, 0, 39, m.flash > 0 ? '#fff' : '#74263f'); for (let i = 0; i < 4; i++) { const a = i * 1.57 + t * .3; dot(Math.cos(a) * 18, Math.sin(a) * 18, 10, '#ff8a8a'); dot(Math.cos(a) * 18 - 2, Math.sin(a) * 18 - 3, 3, '#fff'); } g.restore(); }
  else {
    if (m.stalker) glow(g, m.x, m.y, m.r * 3.2, '#ff5a6e', .4 + Math.sin(t * 5) * .15); else if (m.elite) glow(g, m.x, m.y, m.r * 2.6, '#ffd75e', .4);
    const inf = m.ai === 'puff' ? 1 + (m.puff || 0) * .55 : 1; const wind = m.st === 'wind';
    if (wind && m.ai === 'charge') { line(m.r * 1.3, 'rgba(255,90,90,.22)'); g.beginPath(); g.moveTo(m.x, m.y); g.lineTo(m.x + Math.cos(m.ca) * 260, m.y + Math.sin(m.ca) * 260); g.stroke(); }
    if (wind && m.ai === 'zapper') { g.beginPath(); g.arc(m.x, m.y, 125, 0, TAU); g.fillStyle = `rgba(255,242,122,${.1 + .12 * Math.sin(t * 30)})`; g.fill(); line(3, 'rgba(255,242,122,.7)'); g.stroke(); }
    g.save(); if (m.ai === 'lurk' && m.st !== 'go') g.globalAlpha = .38; const j = wind ? 1.6 : 0; if (j) g.translate((Math.random() - .5) * j * 2, (Math.random() - .5) * j * 2);
    creature(g, m, m.look, m.r * inf, t, { look: m.dmg ? Math.atan2(w.p.y - m.y, w.p.x - m.x) : undefined }); g.restore();
    if (m.elite || m.stalker) { const p = m.sp[0]; g.save(); g.translate(p.x, p.y - m.r * 1.35); g.beginPath(); g.moveTo(-10, 5); g.lineTo(-11, -6); g.lineTo(-5, -1); g.lineTo(0, -9); g.lineTo(5, -1); g.lineTo(11, -6); g.lineTo(10, 5); g.closePath(); line(3, '#7a4a08'); g.stroke(); g.fillStyle = '#ffd75e'; g.fill(); g.restore(); }
    if (m.fx.stun) { g.drawImage(BUB(), m.x - m.r * 1.7, m.y - m.r * 1.7, m.r * 3.4, m.r * 3.4); }
    if (m.fx.slow && !m.boss) for (let i = 0; i < 3; i++) dot(m.x + Math.cos(i * 2.1 + m.seed) * m.r * .7, m.y + Math.sin(i * 2.1 + m.seed) * m.r * .7, m.r * .2, 'rgba(168,240,74,.85)');
  }
  if (m.weak && m.look) { const k = w.sv.known?.[m.key], x = m.x + (m.boss ? 0 : m.r * 1.25), y = m.y - m.r * (m.boss ? 1.75 : 1.5) - 4, q = m.boss ? 20 : 12; dot(x, y, q + 2.5, k ? '#7a4a08' : '#04182b'); dot(x, y, q, k ? '#ffe27a' : '#5d6b8f'); g.font = k ? `${q * 1.25}px sans-serif` : `700 ${q * 1.4}px Fredoka`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = k ? '#2a1608' : '#fff'; g.fillText(k ? weakIcon(m.weak) : '?', x, y + 1); g.textBaseline = 'alphabetic'; }
  if (!m.boss && m.hp < m.maxHp && m.seen > 0) { const W = m.r * 1.9, y = m.y - m.r * 1.75; g.fillStyle = '#04182b'; g.fillRect(m.x - W / 2 - 1.5, y - 1.5, W + 3, 7); g.fillStyle = m.elite ? '#ffd75e' : '#ff7f8f'; g.fillRect(m.x - W / 2, y, W * Math.max(0, m.hp / m.maxHp), 4); }
}
function bossDraw(b, t, w) {
  const wind = b.st === 'wind', q = wind ? 1 - b.t / b.wind : 0;
  if (wind && (b.pat === 'charge' || b.pat === 'beam')) { line(b.pat === 'charge' ? b.r * 1.7 : 30, `rgba(255,80,90,${.12 + q * .22})`); g.beginPath(); g.moveTo(b.x, b.y); g.lineTo(b.x + Math.cos(b.ca) * 640, b.y + Math.sin(b.ca) * 640); g.stroke(); }
  if (wind && b.pat !== 'charge' && b.pat !== 'beam') { line(6, `rgba(255,226,122,${.3 + q * .6})`); g.beginPath(); g.arc(b.x, b.y, b.r * (2.3 - q * 1.1), 0, TAU); g.stroke(); }
  if (b.st === 'act' && b.pat === 'suck') for (let i = 0; i < 4; i++) { const k = 1 - (t * .9 + i / 4) % 1; line(4, `rgba(190,240,255,${.4 * (1 - k) + .08})`); g.beginPath(); g.arc(b.x, b.y, b.r + k * 420, 0, TAU); g.stroke(); }
  if (b.st === 'act' && b.pat === 'beam') { for (const [w2, c] of [[46, 'rgba(255,220,90,.35)'], [26, 'rgba(255,240,170,.8)'], [11, '#fff']]) { line(w2 + Math.sin(t * 50) * 4, c); g.beginPath(); g.moveTo(b.x + Math.cos(b.ca) * b.r, b.y + Math.sin(b.ca) * b.r); g.lineTo(b.x + Math.cos(b.ca) * 700, b.y + Math.sin(b.ca) * 700); g.stroke(); } }
  glow(g, b.x, b.y, b.r * 2.6, hsl(b.look.hue, 90, 60), .35); mobDraw(b, t, w);
}
function hazards(w, t, top) {
  for (const h of w.hz) { if (!on(h.x, h.y, h.r + 60)) continue;
    if (h.type === 'cloud' && top) { for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + t * .1 + h.k; glow(g, h.x + Math.cos(a) * h.r * .45, h.y + Math.sin(a) * h.r * .45, h.r * .85, '#b45cff', .42); } for (let i = 0; i < 5; i++) dot(h.x + Math.sin(t * .7 + i * 2 + h.k) * h.r * .6, h.y + Math.cos(t * .5 + i * 3) * h.r * .6, 4, 'rgba(236,200,255,.7)'); }
    if (top) continue;
    if (h.type === 'sting') { for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, L = h.r * (1 + Math.sin(t * 2.4 + i * 1.7) * .14); line(9, i % 2 ? '#ff7fb0' : '#ff9fc6'); g.beginPath(); g.moveTo(h.x, h.y); g.quadraticCurveTo(h.x + Math.cos(a) * L * .7, h.y + Math.sin(a) * L * .7, h.x + Math.cos(a + .2) * L, h.y + Math.sin(a + .2) * L); g.stroke(); dot(h.x + Math.cos(a + .2) * L, h.y + Math.sin(a + .2) * L, 6, '#ffe2ef'); } dot(h.x, h.y, 14, '#c43f7c'); }
    if (h.type === 'vent') { dot(h.x, h.y, 34, '#2b1418'); dot(h.x, h.y, 26, '#5e2a22'); dot(h.x, h.y, 17, h.on ? '#ffd27a' : h.t > 2.8 ? '#ff8a3c' : '#8f3a1e'); if (h.t > 2.8 && !h.on) { line(3, 'rgba(255,160,90,.7)'); g.setLineDash([8, 8]); g.beginPath(); g.arc(h.x, h.y, h.r, 0, TAU); g.stroke(); g.setLineDash([]); } if (h.on) { glow(g, h.x, h.y, h.r * 1.7, '#ff9a3c', .9); for (let i = 0; i < 7; i++) { const q = (t * 1.3 + i / 7) % 1, a = i * 2.4; g.drawImage(BUB(), h.x + Math.cos(a) * q * h.r - 9, h.y + Math.sin(a) * q * h.r - 9, 18 * (1.2 - q), 18 * (1.2 - q)); } } }
    if (h.type === 'zap') { const warn = h.t > 2.9; dot(h.x, h.y, 22, '#4b3a1c'); dot(h.x, h.y, 17, warn ? '#fff27a' : '#a88a3a'); line(3, warn ? '#fff27a' : '#7d6a34'); for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(h.x, h.y, 26 + i * 5, t * 2 + i * 2, t * 2 + i * 2 + 1.4); g.stroke(); } if (warn) { line(2.5, 'rgba(255,242,122,.6)'); g.beginPath(); g.arc(h.x, h.y, h.r + 45, 0, TAU); g.stroke(); g.fillStyle = `rgba(255,242,122,${.07 + .06 * Math.sin(t * 25)})`; g.fill(); } }
    if (h.type === 'drop') { const q = 1 - h.t / 1.3; g.beginPath(); g.ellipse(h.x, h.y, h.r * (.3 + .7 * q), h.r * (.3 + .7 * q), 0, 0, TAU); g.fillStyle = `rgba(4,24,43,${.12 + q * .2})`; g.fill(); line(3, 'rgba(223,246,255,.6)'); g.stroke(); }
  }
}
function kelpDraw(k, t, front) { if (!on(k.x, k.y, k.r + 40)) return; const n = 9; for (let i = front ? 1 : 0; i < n; i += 2) { const a = i / n * TAU + k.k, d = k.r * (.25 + (i * 37 % 10) / 16), x = k.x + Math.cos(a) * d, y = k.y + Math.sin(a) * d * .9 + 26, H = 74 + (i * 53 % 30), s = Math.sin(t * 1.1 + i + k.k) * 14; line(15, front ? 'rgba(46,120,72,.62)' : '#1f5a3e'); g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + s, y - H * .35, x - s, y - H * .7, x + s * 1.3, y - H); g.stroke(); line(6, front ? 'rgba(130,210,120,.6)' : '#37855a'); g.stroke(); } }
const CR = [[[0, 0, 1]], [[-.42, -.12, .66], [.44, .16, .58]], [[-.7, -.42, .4], [.6, -.52, .36], [.76, .46, .42], [-.46, .66, .36]], [[-.95, -.3, .24], [-.25, -.95, .2], [.62, -.8, .24], [1.05, .1, .2], [.5, .82, .24], [-.45, .85, .2], [-1.0, .5, .17], [.08, .02, .22]]];
function foodDraw(f, t, mine) { // whole at first, then crumbs that drift apart and fade
  const c = crumbs(f), left = f.life - f.t, k = c ? 1 - (left - (3 - c) * 3) / 3 : 0, dna = f.k === 'dna', s = f.r * 2 * (1 + Math.sin(t * 3 + f.seed) * .06) * (dna ? 1.5 : 1) * Math.min(1, .3 + f.t * 3), img = dna ? DNA() : f.k === 'meat' ? MEAT() : PLANT[(f.seed | 0) % 3]();
  g.globalAlpha = (dna || mine.includes(f.k) ? 1 : .45) * (c === 3 ? Math.max(0, 1 - k * k) : 1); const sp = f.r * (.8 + c * .35 + k * .5), a = f.seed + (c ? (CRUMBLE - left) * .12 : 0), ca = Math.cos(a), sa = Math.sin(a), y0 = dna ? 0 : Math.sin(t * 1.5 + f.seed) * 2;
  for (const [x, y, q] of CR[c]) { const z = s * q * (c ? 1.12 - k * .15 : 1); g.drawImage(img, f.x + (x * ca - y * sa) * sp - z, f.y + (x * sa + y * ca) * sp - z + y0, z * 2, z * 2); } g.globalAlpha = 1;
}
function shotDraw(s, t) {
  if (s.delay > 0) return; if (s.gun) return gunDraw(g, s, t); const r = s.r, a = Math.atan2(s.vy, s.vx);
  if (s.w === 'epoison') { glow(g, s.x, s.y, r * 1.8, '#c06bff', Math.min(1, s.life) * .8); return; } if (s.w === 'trail') { glow(g, s.x, s.y, r * 1.8, '#ff9a3c', s.life); return; }
  if (s.w === 'emine') { glow(g, s.x, s.y, r * 1.9, s.col, .5 + Math.sin(t * 8) * .2); g.save(); g.translate(s.x, s.y); g.rotate(t); for (let i = 0; i < 6; i++) { g.rotate(TAU / 6); g.beginPath(); g.moveTo(-5, 9); g.lineTo(0, r); g.lineTo(5, 9); g.fillStyle = '#fff0d0'; g.fill(); } dot(0, 0, r * .55, s.col); g.restore(); return; }
  glow(g, s.x, s.y, r * 3, s.col, .55);
  if (s.w === 'bubble') { g.drawImage(BUB(), s.x - r * 1.2, s.y - r * 1.2, r * 2.4, r * 2.4); return; }
  g.save(); g.translate(s.x, s.y); g.rotate(a);
  if (s.w === 'shard' || s.w === 'eshard') { g.beginPath(); g.moveTo(r * 1.9, 0); g.lineTo(0, r * .7); g.lineTo(-r * 1.3, 0); g.lineTo(0, -r * .7); g.closePath(); g.fillStyle = s.col; g.fill(); line(1.5, '#fff'); g.stroke(); }
  else if (s.w === 'urchin') { g.rotate(t * 9); for (let i = 0; i < 8; i++) { g.rotate(TAU / 8); g.beginPath(); g.moveTo(-4, r * .6); g.lineTo(0, r * 1.6); g.lineTo(4, r * .6); g.fillStyle = '#ffd3b0'; g.fill(); } dot(0, 0, r, s.col); dot(-r * .3, -r * .3, r * .3, '#ffe9dc'); }
  else { g.beginPath(); g.ellipse(-r * .4, 0, r * 1.6, r, 0, 0, TAU); g.fillStyle = s.foe ? '#7a1f3a' : 'rgba(10,50,80,.6)'; g.fill(); g.beginPath(); g.ellipse(-r * .4, 0, r * 1.3, r * .75, 0, 0, TAU); g.fillStyle = s.col; g.fill(); dot(r * .2, -r * .2, r * .3, '#fff'); }
  g.restore();
}
export function drawSplit(w, dt, uis, as) { for (const i of [0, 1]) { as(i); shared = i === 0; clip(); draw(w, dt, uis[i]); g.restore(); } shared = true; }
function draw2(w, i, ui, t) { // your friend, or the bubble one of you is waiting in
  const p = w.who(i); if (!on(p.x, p.y, 120)) return; const u = ui.all[i]; g.save(); if (p.down > 0) { creature(g, p, { ...u.look, angry: 0 }, p.r * .62, t); const r = p.r * 1.9 + Math.sin(t * 3) * 3; glow(g, p.x, p.y, r * 1.8, '#dff6ff', .5); g.drawImage(BUB(), p.x - r, p.y - r, r * 2, r * 2); label('Pop me!', p.x, p.y - r - 16, 17, u.col); label(p.down > .02 ? Math.ceil(p.down) : '', p.x, p.y + r + 14, 16); }
  else { if (p.hidden) g.globalAlpha = .6; else if (p.inv > .1 && p.dashT <= 0 && Math.sin(t * 40) > 0) g.globalAlpha = .55; creature(g, p, u.look, p.r, t, { look: p.aimT > 0 ? p.aimA : undefined }); }
  g.restore();
}
function tagDraw(p, n, col, t) { const y = p.y - p.r * 2.1 - 8 + Math.sin(t * 3) * 2; g.beginPath(); g.moveTo(p.x - 7, y + 9); g.lineTo(p.x + 7, y + 9); g.lineTo(p.x, y + 17); g.fillStyle = col; g.fill(); dot(p.x, y, 12, col); g.font = '700 16px Fredoka'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#04182b'; g.fillText(n, p.x, y + 1); g.textBaseline = 'alphabetic'; }
export function draw(w, dt, ui) {
  const S = w.S, p = w.p, t = w.t, st = w.st, dt1 = shared ? dt : 0; frame++;
  view.intro = Math.max(0, view.intro - dt / 2.2);
  const base = Math.sqrt(view.w * view.h) / (700 * (1 + st.see) * WORLDS[worldOf(w.sv.stage)].zoom), zi = view.intro ** 2 * (3 - 2 * view.intro), bz = w.boss && w.boss.awake > 0 && w.sv.growth >= 1 ? .84 : 1; view.bz = (view.bz || 1) + (bz - (view.bz || 1)) * Math.min(1, dt * 2);
  // near a puzzle the camera leans towards it and, on small screens, steps back until all of it fits
  const pz = w.adv.find(A => A.puzzle && !A.done && hyp(A.x - p.x, A.y - p.y) < PUZ_R + 110); view.pz = clamp((view.pz || 0) + (pz ? dt : -dt) * 1.6, 0, 1); if (pz) view.pa = pz; const pe = view.pz * view.pz * (3 - 2 * view.pz);
  view.z = base * view.bz * (1 + zi * 2.4); view.z += (Math.min(view.z, view.w / 2 / 240, (view.h / 2 - 40) / 255) - view.z) * pe; view.vw = view.w / 2 / view.z; view.vh = view.h / 2 / view.z;
  const pa = view.pa || p, lean = pe * .92, lx = p.x + p.vx * .22 * (1 - pe) + (pa.x - p.x) * lean, ly = p.y + p.vy * .22 * (1 - pe) + (pa.y - p.y) * lean - 38 / view.z * pe, k = Math.min(1, dt * 6); if (hyp(lx - view.x, ly - view.y) > 900) { view.x = p.x; view.y = p.y; } view.x += (lx - view.x) * k; view.y += (ly - view.y) * k;
  view.shake = Math.max(0, view.shake - dt * 24); const sx = (Math.random() - .5) * view.shake, sy = (Math.random() - .5) * view.shake;
  home(); backdrop(S); depths(S, t);
  g.translate(view.w / 2 + sx, view.h / 2 + sy); g.scale(view.z, view.z); g.translate(-view.x, -view.y);
  // the skin of the water around this world
  line(26, S.pal[2] + '55'); g.beginPath(); g.arc(0, 0, S.R + 8, 0, TAU); g.stroke(); line(7, S.pal[2] + 'cc'); g.beginPath(); g.arc(0, 0, S.R, 0, TAU); g.stroke(); g.beginPath(); g.arc(0, 0, S.R, 0, TAU); g.rect(view.x + view.vw + 99, view.y - view.vh - 99, -view.vw * 2 - 198, view.vh * 2 + 198); g.fillStyle = 'rgba(2,10,24,.55)'; g.fill('evenodd');
  for (const k of w.kelp) kelpDraw(k, t, false);
  for (const o of w.rocks) if (on(o.x, o.y, o.r * 1.4)) { const s = o.r * 1.35; g.drawImage(rock(o, S), o.x - s, o.y - s, s * 2, s * 2); }
  for (const c of w.coral) if (on(c.x, c.y, c.r * 2.2)) coralDraw(g, c, t);
  currents(w, dt); for (const m of w.mach) if (on(m.x, m.y, m.reach + 60)) { machineDraw(m, t); cracks(m); }
  hazards(w, t, false); for (const n of w.nests) nestDraw(n, t, w); for (const A of w.adv) advDraw(A, t, w);
  if (w.portal) { const P = w.portal; glow(g, P.x, P.y, 210, '#9ff5ff', .8); for (let i = 0; i < 5; i++) { line(8 - i, hsl(180 + i * 22, 90, 80, .8)); g.beginPath(); for (let j = 0; j < 26; j++) { const a = j * .16 + t * (2.4 - i * .3) + i * 1.25, r = 20 + j * 3; g.lineTo(P.x + Math.cos(a) * r, P.y + Math.sin(a) * r); } g.stroke(); } }
  const eats = ui.eats; for (const f of w.food) if (on(f.x, f.y, 30)) foodDraw(f, t, eats);
  for (const s of w.shots) if (s.w === 'epoison' || s.w === 'trail') shotDraw(s, t);
  for (const m of w.mobs) if (!m.boss) mobDraw(m, t, w); if (w.boss) bossDraw(w.boss, t, w);
  const look = lookNow = ui.look, aim = ui.aim && ui.aim.on ? Math.atan2(ui.aim.y, ui.aim.x) : p.aimT > 0 ? p.aimA : undefined; p.aimT = (p.aimT || 0) - dt; p.flash = Math.max(0, (p.flash || 0) - dt);
  const me2 = w.seats ? w.cur : -1, kidOf = k => ui.all ? ui.all[k.seat || 0].kid : kidLook, kidLook = { ...look, skins: null, segs: Math.max(1, Math.ceil(look.segs * .6)), parts: ui.kidParts };
  for (const k of w.kin) if (on(k.x, k.y, 40)) { creature(g, k, kidOf(k), k.r, t); g.font = '11px Fredoka'; if (k.hp < k.maxHp) { g.fillStyle = '#04182b'; g.fillRect(k.x - 11, k.y - 21, 22, 5); g.fillStyle = '#8bf08b'; g.fillRect(k.x - 10, k.y - 20, 20 * k.hp / k.maxHp, 3); } if (k.bag) glow(g, k.x, k.y - 14, 12, '#ffe27a', .9); }
  if (me2 >= 0) draw2(w, 1 - me2, ui, t);
  // you
  if (ui.aim && ui.aim.on) aimLine(w, ui.aim, t);
  if (p.down > 0) draw2(w, me2, ui, t); else if (!w.extinct) { g.save(); if (p.hidden) g.globalAlpha = .6; else if (p.inv > .1 && p.dashT <= 0 && Math.sin(t * 40) > 0) g.globalAlpha = .55; if (st.light) glow(g, p.x, p.y, 70 + st.light * .3, '#fff3b0', .35); creature(g, p, look, p.r, t, { look: aim }); g.restore(); if (p.hold > .08) { const q = p.hold; line(5, q >= 1 ? '#ffe04a' : '#fff'); g.beginPath(); g.arc(p.x, p.y, p.r * 1.75 + (q >= 1 ? Math.sin(t * 20) * 2 : 0), -Math.PI / 2, -Math.PI / 2 + TAU * q); g.stroke(); } }
  for (const q of w.seats ? [w.who(0), w.who(1)] : [p]) if (q.safe && !(q.down > 0)) { const r = q.r * 1.75 + Math.sin(t * 3) * 2; g.globalAlpha = .55; g.drawImage(BUB(), q.x - r, q.y - r, r * 2, r * 2); g.globalAlpha = 1; }   // the safe bubble
  for (const q of w.seats ? [w.who(0), w.who(1)] : [p]) if (q.sip && !q.sip.m.dead) sipDraw(g, q, t);
  for (const A of w.adv) if (A.type === 'quiz' && A.q && !A.done) quizTop(A);
  if (me2 >= 0) for (const i of [0, 1]) if (w.up(i)) tagDraw(w.who(i), i + 1, ui.all[i].col, t);
  for (const s of w.shots) if (s.w !== 'epoison' && s.w !== 'trail' && on(s.x, s.y, 40)) shotDraw(s, t);
  hazards(w, t, true); for (const k of w.kelp) kelpDraw(k, t, true);
  for (const f of fx) { f.t += dt1; const T = f.T || .4, q = f.t / T; if (q >= 1) continue; if (f.k === 'pop') { if (f.fill) { g.globalAlpha = .3 * (1 - q); dot(f.x, f.y, f.r * (.4 + q * .6), f.col); g.globalAlpha = 1; } g.globalAlpha = 1 - q; line(7 * (1 - q) + 1, f.col); g.beginPath(); g.arc(f.x, f.y, f.r * (.25 + .75 * Math.sqrt(q)), 0, TAU); g.stroke(); g.globalAlpha = 1; } if (f.k === 'zap') { for (const [w2, c] of [[9, 'rgba(255,242,122,.45)'], [3.5, '#fff']]) { line(w2, c); g.beginPath(); f.pts.forEach(([x, y], i) => { if (!i) { g.moveTo(x, y); return; } const [u, v] = f.pts[i - 1]; for (let j = 1; j < 5; j++) g.lineTo(u + (x - u) * j / 5 + (Math.random() - .5) * 26, v + (y - v) * j / 5 + (Math.random() - .5) * 26); g.lineTo(x, y); }); g.stroke(); } } if (f.k === 'aurora') { const n = 6, R = f.r * Math.sqrt(q); for (let i = 0; i < n; i++) { line(9 * (1 - q) + 2, hsl(f.gold ? 14 + i * 8 : (130 + i * 38) % 360, 100, 72, .8 * (1 - q))); g.beginPath(); g.arc(f.x, f.y, Math.max(2, R - i * 9), 0, TAU); g.stroke(); } } if (f.k === 'beam') beamDraw(g, f, q); }
  fx = fx.filter(f => f.t < (f.T || .4));
  for (const q of parts) { q.t -= dt1; q.x += q.vx * dt1; q.y += q.vy * dt1; q.vx *= 1 - 3 * dt1; q.vy *= 1 - 3 * dt1; if (q.t > 0) { g.globalAlpha = Math.min(1, q.t / q.T * 1.6); dot(q.x, q.y, q.r * (.4 + .6 * q.t / q.T), q.col); } } g.globalAlpha = 1; parts = parts.filter(q => q.t > 0);
  if (S.dark) darkness(w, t);
  for (const m of w.mach) if (on(m.x, m.y, m.reach + 90)) signDraw(m, t, w);
  g.textAlign = 'center'; g.lineJoin = 'round'; for (const f of floats) { f.t -= dt1; f.y -= 38 * dt1; if (f.t <= 0) continue; g.globalAlpha = Math.min(1, f.t * 2.5); g.font = `700 ${f.size}px Fredoka`; line(4, '#04182bcc'); g.strokeText(f.s, f.x, f.y); g.fillStyle = f.col; g.fillText(f.s, f.x, f.y); } g.globalAlpha = 1; floats = floats.filter(f => f.t > 0);
  home();
  if (view.hurt > 0 || p.hp < st.maxHp * .3) { view.hurt = Math.max(0, (view.hurt || 0) - dt); const a = Math.max(view.hurt * .7, p.hp < st.maxHp * .3 ? .25 + .12 * Math.sin(t * 6) : 0), G = g.createRadialGradient(view.w / 2, view.h / 2, Math.min(view.w, view.h) * .35, view.w / 2, view.h / 2, Math.max(view.w, view.h) * .65); G.addColorStop(0, 'rgba(255,40,80,0)'); G.addColorStop(1, `rgba(255,40,80,${a})`); g.fillStyle = G; g.fillRect(0, 0, view.w, view.h); }
  markers(w, t, ui); if (ui.joy && ui.joy.on) { dot(ui.joy.x0, ui.joy.y0, 58, 'rgba(255,255,255,.1)'); line(3, 'rgba(255,255,255,.35)'); g.beginPath(); g.arc(ui.joy.x0, ui.joy.y0, 58, 0, TAU); g.stroke(); dot(ui.joy.x0 + ui.joy.x * 46, ui.joy.y0 + ui.joy.y * 46, 26, 'rgba(255,255,255,.4)'); }
  if (ui.aim && ui.aim.on && ui.aim.touch) { line(3, 'rgba(255,226,122,.45)'); g.beginPath(); g.arc(ui.aim.x0, ui.aim.y0, 46, 0, TAU); g.stroke(); dot(ui.aim.x0 + ui.aim.x * 40, ui.aim.y0 + ui.aim.y * 40, 22, 'rgba(255,226,122,.5)'); }
}
function aimLine(w, A, t) {
  const p = w.p, W = WEAPONS[w.st.weapons[w.sv.weapon].id], range = w.range(W), a0 = Math.atan2(A.y, A.x), a = w.aimAssist(p, a0, W.spd, range), L = Math.min(range, 460), c = Math.cos(a), s = Math.sin(a);
  for (let i = 0; i < 14; i++) { const q = p.r * 1.6 + (i + (t * 3) % 1) * L / 14; if (q > L) break; dot(p.x + c * q, p.y + s * q, 4.4 - i * .18, `rgba(255,240,170,${.95 - i * .055})`); }
  if (a !== a0) { let b = null, bd = 1e9; for (const m of w.mobs) { const d = hyp(m.x - p.x, m.y - p.y), e = Math.abs(angDiff(a, Math.atan2(m.y - p.y, m.x - p.x))) * d; if (d < range + m.r && e < m.r + 40 && d < bd) { bd = d; b = m; } } if (b) { line(3.5, '#ffe27a'); g.save(); g.translate(b.x, b.y); g.rotate(t * 2); for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(0, 0, b.r * 1.5 + 5, i * TAU / 4, i * TAU / 4 + .9); g.stroke(); } g.restore(); } }
}
function darkness(w, t) {
  const S = w.S, s = .25, W = Math.ceil(view.w * s), H = Math.ceil(view.h * s); if (dark.width !== W || dark.height !== H) { dark.width = W; dark.height = H; } const q = dark.getContext('2d'); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, W, H); q.fillStyle = `rgba(3,5,20,${.9 * S.dark})`; q.fillRect(0, 0, W, H); q.globalCompositeOperation = 'destination-out';
  const hole = (x, y, r, a = 1) => { const X = ((x - view.x) * view.z + view.w / 2) * s, Y = ((y - view.y) * view.z + view.h / 2) * s, R = r * view.z * s; if (X < -R || Y < -R || X > W + R || Y > H + R) return; const G = q.createRadialGradient(X, Y, 0, X, Y, R); G.addColorStop(0, `rgba(0,0,0,${a})`); G.addColorStop(.5, `rgba(0,0,0,${a * .75})`); G.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = G; q.fillRect(X - R, Y - R, R * 2, R * 2); };
  hole(w.p.x, w.p.y, 290 + w.st.light); if (w.seats) { const o = w.other(); hole(o.p.x, o.p.y, 290 + o.st.light); } for (const n of w.nests) hole(n.x, n.y, n.r * 1.5); for (const f of w.food) if (f.k === 'dna') hole(f.x, f.y, 46, .8); for (const s of w.shots) hole(s.x, s.y, 75, .8); for (const m of w.mobs) if (m.boss) hole(m.x, m.y, m.r * 3); else if (m.look && (m.look.parts.head === 'lure' || m.look.art === 'jelly' || m.metal)) hole(m.x, m.y, 120, .9); else if (m.dmg) hole(m.x, m.y, 46, .45); for (const h of w.hz) if (h.on) hole(h.x, h.y, 170); for (const m of w.mach) { hole(m.x, m.y, m.reach * 1.25, .7); hole(m.bulb.x, m.bulb.y, 80); } for (const c of w.coral) hole(c.x, c.y, c.r * 1.9, .75); for (const A of w.adv) if (A.type === 'babies' && !A.done) for (const b of A.list) hole(b.x, b.y, 80, .8); for (const A of w.adv) hole(A.x, A.y, A.puzzle ? 330 : 170, .9); if (w.portal) hole(w.portal.x, w.portal.y, 330);
  g.save(); home(); g.imageSmoothingEnabled = true; g.drawImage(dark, 0, 0, view.w, view.h); g.restore();
}
function markers(w, t, ui) {
  const L = [], p = w.p, add = (x, y, icon, col, big) => L.push({ x, y, icon, col, big });
  const n = w.nests.reduce((a, b) => hyp(a.x - p.x, a.y - p.y) < hyp(b.x - p.x, b.y - p.y) ? a : b); add(n.x, n.y, '🏠', '#ffe9a8');
  if (w.raid) add(w.raid.nest.x, w.raid.nest.y, '🚨', '#ff6b6b', 1); if (w.portal) add(w.portal.x, w.portal.y, '🌀', '#9ff5ff', 1); else if (w.boss && w.sv.growth >= 1) add(w.boss.x, w.boss.y, '👑', '#ff8aa8', 1);
  const A = w.adv.filter(a => !a.done).sort((a, b) => hyp(a.x - p.x, a.y - p.y) - hyp(b.x - p.x, b.y - p.y)); for (const a of A) { if (!a.seen) continue; if (a.type === 'babies') { const f = a.list.filter(b => b.st === 0); if (a.list.some(b => b.st === 1)) add(a.x, a.y, '💗', '#ffb3d9'); for (const b of f) add(b.x, b.y, '🐣', '#ffb3d9'); } else add(a.x, a.y, ADV[a.type].icon, '#cbb8ff'); } const u = A.find(a => !a.seen); if (u) add(u.x, u.y, '❓', '#cbb8ff');
  for (const m of w.mobs) if (m.stalker) add(m.x, m.y, '⚠️', '#ff6b6b'); if (w.seats) { const i = 1 - w.cur, q = w.who(i); add(q.x, q.y, q.down > 0 ? '🫧' : String(i + 1), ui.all[i].col, q.down > 0); }
  const cx = view.w / 2, cy = view.h / 2, top = view.h > view.w ? 150 : 88, mx = 34, bot = view.h > view.w ? 34 : 30;
  for (const m of L) { const X = (m.x - view.x) * view.z + cx, Y = (m.y - view.y) * view.z + cy; if (X > 20 && X < view.w - 20 && Y > 60 && Y < view.h - 20) continue; const a = Math.atan2(Y - cy, X - cx), kx = (cx - mx) / Math.abs(Math.cos(a) || 1e-6), ky = (Math.sin(a) < 0 ? cy - top : cy - bot) / Math.abs(Math.sin(a) || 1e-6), k = Math.min(kx, ky), x = cx + Math.cos(a) * k; let y = cy + Math.sin(a) * k; if (x > view.w - 200 && y > view.h - 200) y = view.h - 205; const r = m.big ? 21 + Math.sin(t * 6) * 2 : 17; g.save(); g.translate(x, y); g.save(); g.rotate(a); g.beginPath(); g.moveTo(r + 11, 0); g.lineTo(r - 1, -8); g.lineTo(r - 1, 8); g.closePath(); g.fillStyle = m.col; g.fill(); g.restore(); dot(0, 0, r, '#04182bd0'); line(2.5, m.col); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); g.font = `${r}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(m.icon, 0, 1.5); g.restore(); }
}
// calm water behind the menus
export function drawMenu(S, t, crew, dt) { view.z = 1; view.x = Math.sin(t * .1) * 80; view.y = t * 12; home(); backdrop(S); depths(S, t); for (const c of crew) { c.a += Math.sin(t * .6 + c.seed) * .01; c.x += Math.cos(c.a) * c.v * dt; c.y += Math.sin(c.a) * c.v * dt; const m = 90; if (c.x < -m) c.x = view.w + m; if (c.x > view.w + m) c.x = -m; if (c.y < -m) c.y = view.h + m; if (c.y > view.h + m) c.y = -m; creature(g, c, c.look, c.r, t); } }
