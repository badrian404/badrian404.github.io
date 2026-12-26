// Draws the membranes: a film of coloured glass around the body, with light gliding along its edge.
import { SKINS } from './skins.js';
const TAU = Math.PI * 2, hsl = (h, s, l, a = 1) => `hsla(${h},${s}%,${l}%,${a})`;
const HUE = { glass: 192, frost: 212, mirror: 230, slick: 0, thunder: 52, sun: 32, aurora: 150, phoenix: 14 };
function edge(sp, r, add, T, k) { // a smooth line around the body, `add` away from it, that wobbles like jelly
  const pts = [], n = sp.length, p = sp[0], z = sp[n - 1], wob = i => 1 + Math.sin(T * 2.2 + i * 1.7 + k * 2) * .02;
  if (n === 1) { for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, q = (p.r * 1.06 + add) * wob(i); pts.push([p.x + Math.cos(p.a + a) * q, p.y + Math.sin(p.a + a) * q]); } return pts; }
  for (const a of [-1.15, -.6, 0, .6, 1.15]) { const q = (p.r * 1.08 + add) * wob(a * 3); pts.push([p.x + Math.cos(p.a + a) * q, p.y + Math.sin(p.a + a) * q]); }
  const side = (i, s) => { const c = sp[i], q = (c.r * 1.04 + add * (1 - .2 * i / n)) * wob(i * s); pts.push([c.x + Math.cos(c.a + s * Math.PI / 2) * q, c.y + Math.sin(c.a + s * Math.PI / 2) * q]); };
  for (let i = 0; i < n; i++) side(i, 1); for (const a of [2.35, Math.PI, -2.35]) { const q = z.r * 1.1 + add * .85; pts.push([z.x + Math.cos(z.a + a) * q, z.y + Math.sin(z.a + a) * q]); } for (let i = n - 1; i >= 0; i--) side(i, -1);
  return pts;
}
function path(g, pts) { const n = pts.length; g.beginPath(); for (let i = 0; i < n; i++) { const [x, y] = pts[i], [u, v] = pts[(i + 1) % n]; if (!i) { const [a, b] = pts[n - 1]; g.moveTo((a + x) / 2, (b + y) / 2); } g.quadraticCurveTo(x, y, (x + u) / 2, (y + v) / 2); } g.closePath(); }
const round = pts => { let L = 0; for (let i = 0; i < pts.length; i++) { const [x, y] = pts[i], [u, v] = pts[(i + 1) % pts.length]; L += Math.hypot(u - x, v - y); } return L * .97; };
const at = (pts, q) => { const n = pts.length, f = ((q % 1) + 1) % 1 * n, i = f | 0, k = f - i, m = j => { const [x, y] = pts[j % n], [u, v] = pts[(j + 1) % n]; return [(x + u) / 2, (y + v) / 2]; }, [a, b] = m(i), [c, d] = m(i + 1); return [a + (c - a) * k, b + (d - b) * k]; };
const gapOf = (r, i) => r * (.4 + i * .17);
const stroke = (g, w, c) => { g.lineWidth = w; g.strokeStyle = c; g.stroke(); };

export function skinBack(g, sp, r, T, ids, e) { // the film itself, behind the animal
  const last = ids.length - 1; g.save(); g.lineJoin = g.lineCap = 'round';
  for (let i = last; i >= 0; i--) { const id = ids[i], h = id === 'slick' ? (T * 40) % 360 : HUE[id], sat = id === 'mirror' ? 35 : 95, p = sp[0], z = sp[sp.length - 1], cx = (p.x + z.x) / 2, cy = (p.y + z.y) / 2, R = Math.hypot(p.x - z.x, p.y - z.y) / 2 + r * 1.1 + gapOf(r, i), pts = edge(sp, r, gapOf(r, i), T, i); path(g, pts);
    const G = g.createRadialGradient(cx - R * .25, cy - R * .3, R * .25, cx, cy, R); G.addColorStop(0, hsl(h, sat, 80, .02)); G.addColorStop(.7, hsl(h, sat, 72, .07)); G.addColorStop(1, hsl(h, sat, 74, .26)); g.fillStyle = G; g.fill();
    if (i === last) { for (let k = 1; k < 8; k++) stroke(g, r * k * .12, hsl(h, sat, 74, .035)); } }   // the slight glow
  g.restore();
}
export function skinFront(g, sp, r, T, ids, e, lv = {}) { // rims, gleams and each skin's own effect, on top
  g.save(); g.lineJoin = g.lineCap = 'round'; const rip = (e.rip || 0) / .35;
  ids.forEach((id, i) => { const pts = edge(sp, r, gapOf(r, i), T, i), L = round(pts), h = HUE[id], w = Math.max(1, r * .05), dash = (len, off, lw, c) => { g.setLineDash([len * L, (1 - len) * L]); g.lineDashOffset = -off * L; path(g, pts); stroke(g, lw, c); g.setLineDash([]); }, sat = id === 'mirror' ? 30 : 95; let dim = 1;
    if (id === 'glass' && e.sh !== undefined && e.shMax) dim = .25 + .75 * Math.min(1, e.sh / e.shMax); if (id === 'phoenix' && e.reborn > 0) dim = .25;
    if (id === 'slick') for (let k = 0; k < 12; k++) dash(1 / 12 + .012, k / 12 + T * .05, w * 1.5, hsl((k * 30 + T * 70) % 360, 100, 74, .85)); else { path(g, pts); stroke(g, w * 2.6, hsl(h, sat, 70, .22 * dim)); stroke(g, w, hsl(h, sat, 82, .85 * dim)); }
    if (rip > 0 && !i) { path(g, pts); stroke(g, w * 6 * rip, `rgba(255,255,255,${.6 * rip})`); }
    // light that glides along the edge: this is what makes it look slick
    for (const [q, len] of [[T * .11 + i * .37, .13], [T * .11 + i * .37 + .16, .025], [T * .11 + i * .37 + .55, .06]]) { dash(len, q, w * 2.6, `rgba(255,255,255,${.28 * dim})`); dash(len * .8, q + len * .1, w * 1.15, `rgba(255,255,255,${.95 * dim})`); }
    if (id === 'mirror') for (const k of [0, .33, .66]) dash(.1, k - T * .07, w * 2.2, 'rgba(255,255,255,.55)');
    if (id === 'frost') for (let k = 0; k < 8; k++) { const [x, y] = at(pts, k / 8 + T * .02), s = r * (.13 + .04 * Math.sin(T * 2 + k * 2)); g.save(); g.translate(x, y); g.rotate(T * .5 + k); g.beginPath(); for (let j = 0; j < 3; j++) { const a = j * Math.PI / 3; g.moveTo(-Math.cos(a) * s, -Math.sin(a) * s); g.lineTo(Math.cos(a) * s, Math.sin(a) * s); } stroke(g, w * .9, 'rgba(240,250,255,.95)'); g.restore(); }
    if (id === 'thunder') for (let k = 0; k < 3; k++) { const f = Math.floor(T * 9 + k * 3.3), q = (Math.sin(f * 12.9898 + k * 78.2) * 43758.5) % 1; g.beginPath(); for (let j = 0; j < 6; j++) { const [x, y] = at(pts, q + j * .018), n = Math.sin(f * 7.7 + j * 5.1 + k) * r * .16; j ? g.lineTo(x + n, y - n) : g.moveTo(x, y); } stroke(g, w * 2.6, 'rgba(255,240,120,.45)'); stroke(g, w, '#fffbd8'); }
    if (id === 'sun' || id === 'phoenix' && dim === 1) { const N = id === 'sun' ? 14 : 10, p = sp[0], z = sp[sp.length - 1], cx = (p.x + z.x) / 2, cy = (p.y + z.y) / 2; for (let k = 0; k < N; k++) { const q = k / N + T * (id === 'sun' ? .03 : -.04), [x, y] = at(pts, q), [u, v] = at(pts, q + .012), d = Math.hypot(u - x, v - y) || 1; let nx = (v - y) / d, ny = -(u - x) / d; if (nx * (x - cx) + ny * (y - cy) < 0) { nx = -nx; ny = -ny; } const l = r * (.2 + .11 * Math.sin(T * 5 + k * 2.3)), b = r * .1, tx = -ny, ty = nx, lean = Math.sin(T * 3 + k) * r * .08; g.beginPath(); g.moveTo(x + tx * b, y + ty * b); g.quadraticCurveTo(x + nx * l * .6 + tx * b * .6, y + ny * l * .6 + ty * b * .6, x + nx * l + tx * lean, y + ny * l + ty * lean); g.quadraticCurveTo(x + nx * l * .5 - tx * b, y + ny * l * .5 - ty * b, x - tx * b, y - ty * b); g.fillStyle = id === 'sun' ? hsl(40 + k % 3 * 6, 100, 66, .75) : hsl(8 + k % 3 * 16, 100, 66, .8); g.fill(); } }
    if (id === 'aurora') for (let k = 0; k < 5; k++) dash(.16, k / 5 + T * .06 + Math.sin(T + k) * .03, w * 3.4, hsl((130 + k * 42 + T * 25) % 360, 95, 70, .5));
  });
  g.restore();
}
export const skinWide = n => n ? .4 + n * .17 : 0;
