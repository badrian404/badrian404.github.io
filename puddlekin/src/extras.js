// Draws the rainbow coral, the baby rescues, the juice in the beak and what the little machines fire.
import { creature, glow, hsl, gear } from './draw.js';
import { FULL } from './coral.js';
const TAU = Math.PI * 2;
const line = (g, w, c) => { g.lineWidth = w; g.strokeStyle = c; g.lineCap = g.lineJoin = 'round'; };
const dot = (g, x, y, r, c) => { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); g.fillStyle = c; g.fill(); };

export function coralDraw(g, c, t) {
  const n = c.kind === 1 ? 9 : 7, R = c.r, lit = c.lit > 0 || c.n >= FULL, v = Math.hypot(c.fx, c.fy) || 1, lean = Math.min(.95, v / 170), wx = c.fx / v * lean, wy = c.fy / v * lean, by = R * .55, tips = [];
  if (lit) glow(g, c.x, c.y, R * 1.9, hsl((t * 60 + c.hue) % 360 | 0, 95, 75), .5 + Math.sin(t * 4) * .15); g.save(); g.translate(c.x, c.y);
  dot(g, 0, by, R * .42, 'rgba(4,24,43,.35)'); if (c.drift) { g.beginPath(); g.ellipse(0, by + R * .12, R * .5, R * .22, 0, 0, TAU); g.fillStyle = '#7b6aa0'; g.fill(); line(g, 3, '#4a3f6b'); g.stroke(); }
  for (let i = 0; i < n; i++) { const f = i / (n - 1) - .5, sw = Math.sin(t * 1.7 + i * .8 + c.k) * R * (.1 + lean * .12), h = (c.hue + i / n * 330 + t * 12) % 360, x0 = f * R * .5, top = -R * (1.15 - f * f * 1.3), x1 = f * R * 1.9 + sw + wx * R * .75, y1 = by + top * .95 + wy * R * .45 + Math.abs(wx) * R * .15, mx = x0 + f * R * .8 - sw * .4 + wx * R * .15, my = by + top * .5;
    const w = R * (c.kind === 1 ? .13 : .19); for (const [lw, col] of [[w + 5, hsl(h, 55, 30)], [w, hsl(h, 85, 62)], [w * .35, hsl(h, 95, 82)]]) { line(g, lw, col); g.beginPath(); g.moveTo(x0, by); g.quadraticCurveTo(mx, my, x1, y1); if (c.kind === 0) { const ux = mx * .5 + x1 * .5, uy = my * .5 + y1 * .5; g.moveTo((x0 + mx) / 2 + (x1 - x0) * .12, (by + my) / 2 - R * .06); g.quadraticCurveTo(ux + R * .1 * Math.sign(f || 1), uy, ux + R * .26 * Math.sign(f || 1) + sw * .5 + wx * R * .2, uy - R * .2); } g.stroke(); }
    const o = .75 + .25 * Math.sin(t * 2.6 + i * 1.3), on = i < c.n || lit; if (c.kind === 2) { dot(g, x1, y1, w * .95, hsl(h, 55, 30)); dot(g, x1, y1, w * .72, hsl(h, 95, 74)); dot(g, x1, y1, w * .35, hsl(h, 70, 36)); } else for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + t * .4; dot(g, x1 + Math.cos(a) * w * .75 * o, y1 + Math.sin(a) * w * .75 * o, w * .34, hsl(h + 40, 95, 80)); } dot(g, x1, y1, w * .4, on ? '#fff6c8' : hsl(h, 80, 45)); if (on) glow(g, x1, y1, w * 2, '#fff2a8', .7); tips.push([x1, y1]); }
  // specks of plankton drift in from up the current and are caught by the arms
  for (let i = 0; i < 9; i++) { const q = (t * (.16 + lean * .16) + i / 9 + c.k) % 1, [tx, ty] = tips[(i * 3 + (c.k | 0)) % n], a = i * 2.4 + c.k, sx = -wx * R * 2.6 + Math.cos(a) * R * 1.3, sy = -wy * R * 2.6 + Math.sin(a) * R, e = q * q, x = sx + (tx - sx) * e + Math.sin(t * 2 + i) * 6 * (1 - q), y = sy + (ty - sy) * e; g.globalAlpha = Math.min(1, q * 4) * .85; dot(g, x, y, 2.6 - q * .8, i % 3 ? '#c9ffd0' : '#ffd0e0'); } g.globalAlpha = 1;
  if (c.grab) { const q = 1 - c.grab.t / .5, [tx, ty] = tips[c.n % n], x = c.grab.x - c.x, y = c.grab.y - c.y, X = x + (tx - x) * q, Y = y + (ty - y) * q; line(g, 4, hsl(c.hue, 90, 78, .8)); g.beginPath(); g.moveTo(tx, ty); g.quadraticCurveTo((tx + X) / 2, (ty + Y) / 2 - 12, X, Y); g.stroke(); dot(g, X, Y, 5 * (1 - q * .5), c.grab.k === 'plant' ? '#8fe07a' : '#ff8a9a'); }
  g.restore();
}

export function babiesDraw(g, A, t, bubble) {
  creature(g, A.e ||= { x: A.x, y: A.y, a: 0, seed: 3 }, A.look, A.look.art ? 32 : 40, t); if (!A.done) { g.save(); line(g, 2.5, 'rgba(255,179,217,.5)'); g.setLineDash([8, 10]); g.beginPath(); g.arc(A.x, A.y, 120, 0, TAU); g.stroke(); g.restore(); }
  for (const b of A.list) { const nap = b.st === 0 && b.how === 'nap', run = b.st === 0 && b.how === 'run'; if (b.st === 0) glow(g, b.x, b.y, 44 + Math.sin(t * 4 + b.seed) * 6, hsl(b.hue, 95, 82), .7);
    creature(g, b, b.look ||= { hue: b.hue, segs: 1, parts: A.look.art ? {} : { side0: 'cilia' } }, b.r + 2 + (nap ? Math.sin(t * 2) * .7 : 0), nap ? 0 : t + b.seed);
    if (nap) { g.fillStyle = '#e6f2ff'; g.textAlign = 'center'; for (let i = 0; i < 3; i++) { const q = (t * .45 + i / 3) % 1; g.globalAlpha = 1 - q; g.font = `700 ${10 + q * 10}px Fredoka`; g.fillText('z', b.x + 10 + q * 14 + Math.sin(q * 6) * 4, b.y - 12 - q * 28); } g.globalAlpha = 1; if (b.wake > 0) { line(g, 5, '#ffe27a'); g.beginPath(); g.arc(b.x, b.y, 22, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, b.wake / 1.3)); g.stroke(); } }
    if (b.st === 0 && b.how === 'bubble') { const r = 25 + Math.sin(t * 3 + b.seed) * 1.5; g.drawImage(bubble, b.x - r, b.y - r, r * 2, r * 2); }
    if (run && b.tired) for (const s of [-1, 1]) { const q = (t * 2 + s * .25 + 1) % 1; g.globalAlpha = 1 - q; dot(g, b.x + s * (10 + q * 10), b.y - 10 - q * 8, 3, '#bff1ff'); g.globalAlpha = 1; }
    else if (run && Math.hypot(b.vx, b.vy) > 90) { g.fillStyle = '#ffe9f3'; g.font = '700 13px Fredoka'; g.textAlign = 'center'; if ((t * .8 + b.seed * .37) % 1 < .5) g.fillText('hihi!', b.x, b.y - 20); }
    if (b.st === 0 && b.how === 'ride' && (t * .7 + b.seed * .31) % 1 < .45) { g.fillStyle = '#ffe9f3'; g.font = '700 14px Fredoka'; g.textAlign = 'center'; g.fillText('wheee!', b.x, b.y - 20); }
  }
}

export function sipDraw(g, p, t) { // small bubbles of juice run along the beak, in the colour of the animal
  const m = p.sip.m, h = m.look ? m.look.hue : 200, c = Math.cos(p.a), s = Math.sin(p.a), a = p.r * 1.05, b = p.r * 2.3, r = p.r; glow(g, p.x + c * b, p.y + s * b, r * .6, hsl(h, 95, 78), .6);
  line(g, r * .055, '#ff7f9d'); g.beginPath(); g.moveTo(p.x + c * r * 2.05, p.y + s * r * 2.05); g.lineTo(p.x + c * b, p.y + s * b); g.stroke();   // the tip of its tongue
  for (let i = 0; i < 7; i++) { const q = 1 - (t * 1.5 + i / 7) % 1, d = a + (b - a) * q, k = Math.sin(t * 5 + i * 2.1) * r * .1 * (1 - q * .6), x = p.x + c * d - s * k, y = p.y + s * d + c * k, R = r * (.055 + .025 * (i % 3)); dot(g, x, y, R * 1.35, hsl(h, 70, 32)); dot(g, x, y, R, hsl(h, 95, 68)); dot(g, x - R * .3, y - R * .35, R * .35, 'rgba(255,255,255,.9)'); }
}

export function gunDraw(g, s, t) {
  const r = s.r; glow(g, s.x, s.y, r * (s.gun === 'whirl' ? 2.4 : 2.8), s.col, .5); g.save(); g.translate(s.x, s.y);
  if (s.gun === 'torpedo') { g.rotate(Math.atan2(s.vy, s.vx)); for (let i = 1; i < 5; i++) { const q = (t * 3 + i / 4) % 1; g.globalAlpha = (1 - q) * .7; line(g, 1.5, '#e6fbff'); g.beginPath(); g.arc(-r * 1.4 - q * 26, Math.sin(i * 9) * 5, 3 + q * 3, 0, TAU); g.stroke(); } g.globalAlpha = 1; g.beginPath(); g.ellipse(0, 0, r * 1.6, r * .8, 0, 0, TAU); g.fillStyle = s.col; g.fill(); line(g, 2.5, '#6b3a12'); g.stroke(); g.fillStyle = '#fff'; g.fillRect(-r * .7, -r * .74, r * .35, r * 1.48); dot(g, r * .75, -r * .25, r * .22, '#2b2347'); dot(g, r * .75, r * .25, r * .22, '#2b2347'); for (const k of [-1, 1]) { g.beginPath(); g.moveTo(-r * 1.2, k * r * .3); g.lineTo(-r * 1.9, k * r * .9); g.lineTo(-r * 1.5, 0); g.fillStyle = '#d9682a'; g.fill(); } }
  else if (s.gun === 'cog') gear(g, 0, 0, r * 1.15, t * 13, '#dfe7f5', '#3a4152');
  else if (s.gun === 'magnet') { if (s.on) for (let i = 0; i < 3; i++) { const q = 1 - (t * .9 + i / 3) % 1; line(g, 3, `rgba(255,120,130,${.45 * (1 - q)})`); g.beginPath(); g.arc(0, 0, 24 + q * 200, 0, TAU); g.stroke(); } g.rotate(t * 1.6); line(g, r * .95, '#3a1520'); g.beginPath(); g.arc(0, 0, r * .85, .2, Math.PI - .2); g.stroke(); line(g, r * .65, '#ff4d5e'); g.stroke(); for (const k of [-1, 1]) { line(g, r * .65, '#eef3fb'); g.beginPath(); g.moveTo(k * r * .84, r * .1); g.lineTo(k * r * .84, -r * .35); g.stroke(); } }
  else if (s.gun === 'whirl') { const f = Math.min(1, s.life * 1.5); for (let j = 0; j < 3; j++) { line(g, 6 - j, hsl(185 + j * 28, 90, 82, .85 * f)); g.beginPath(); for (let i = 0; i < 20; i++) { const a = i * .3 * s.spin + t * 7 * s.spin + j * 2.1, q = 5 + i * r * .062; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.stroke(); } line(g, 2, `rgba(159,245,255,${.25 * f})`); g.beginPath(); g.arc(0, 0, 120, t * 3 * s.spin, t * 3 * s.spin + 1.4); g.arc(0, 0, 120, t * 3 * s.spin + Math.PI, t * 3 * s.spin + Math.PI + 1.4); g.stroke(); }
  else { const k = 1 - Math.sin((s.hop || 0) / .2 * Math.PI) * .45; g.rotate(Math.atan2(s.vy, s.vx)); g.scale(k, 1); line(g, 5, '#6b4a12'); g.beginPath(); for (let i = 0; i <= 16; i++) g.lineTo(-r * 1.4 + i * r * .17, Math.sin(i * 1.2) * r * .8); g.stroke(); line(g, 2.6, '#ffe27a'); g.stroke(); dot(g, r * 1.5, 0, r * .55, '#6b4a12'); dot(g, r * 1.5, 0, r * .4, '#ff7f9d'); }
  g.restore();
}

// the prism: a thin white laser that melts into a rainbow, from the far end back towards you
const BOW = [355, 25, 50, 125, 185, 225, 285];
export function beamDraw(g, f, q) {
  const x0 = (f.r || 20) * 1.1, L = f.L, melt = q < .12 ? 0 : Math.pow((q - .12) / .88, .7), s = x0 + (L - x0) * (.36 * (1 - melt)), fade = q < .65 ? 1 : 1 - (q - .65) / .35, open = .022 + .05 * melt, w = f.wd;
  g.save(); g.translate(f.x, f.y); g.rotate(f.a);
  BOW.forEach((h, i) => { const k = i - 3, y = k * (L - s) * open, t = (L - s) * open * .62 + 1, G = g.createLinearGradient(s, 0, L, 0); G.addColorStop(0, hsl(h, 100, 80, 0)); G.addColorStop(.15, hsl(h, 100, 66, 1 * fade)); G.addColorStop(.6, hsl(h, 100, 60, .85 * fade)); G.addColorStop(1, hsl(h, 100, 60, 0)); g.fillStyle = G; g.beginPath(); g.moveTo(s, k * w * .12 - w * .15); g.lineTo(L, y - t); g.lineTo(L, y + t); g.lineTo(s, k * w * .12 + w * .15); g.fill(); });
  const e = Math.min(L, s + (L - x0) * .22), a = Math.max(0, 1 - melt * 1.15);   // the white light itself
  if (a > 0) for (const [m, o] of [[2.6, .16], [1.5, .35], [.75, 1]]) { const G = g.createLinearGradient(x0, 0, e, 0); G.addColorStop(0, `rgba(255,255,255,${o * a})`); G.addColorStop(.6, `rgba(255,255,255,${o * a})`); G.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = G; g.fillRect(x0, -w * m / 2, e - x0, w * m); }
  if (q < .3) { const k = 1 - q / .3; glow(g, x0, 0, w * 5 * k + 8, '#ffffff', .9 * k); }
  g.restore();
}
