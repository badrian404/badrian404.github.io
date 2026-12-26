// Little submarines and robot fish. The water carries them, and everything they fire, like any animal.
const hyp = Math.hypot, TAU = Math.PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v, turnTo = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
// speed, size, colour, how much the current carries it, and the rest
export const GUNS = {
  torpedo: { v: 165, r: 10, col: '#ffb347', flow: .8, life: 4.2, n: 'Bubble torpedo' },
  cog: { v: 400, r: 12, col: '#cfd8e6', flow: .4, life: 3.2, pierce: 1, n: 'Boomerang cog' },
  magnet: { v: 260, r: 14, col: '#ff6b6b', flow: .9, life: 3.6, ghost: 1, n: 'Magnet' },
  whirl: { v: 190, r: 34, col: '#9ff5ff', flow: 1, life: 3.8, ghost: 1, pierce: 1, n: 'Pocket whirlpool' },
  spring: { v: 320, r: 11, col: '#ffe27a', flow: .3, life: 4, n: 'Bouncy spring' },
};
export const HUES = [2, 28, 48, 95, 165, 195, 225, 265, 300, 335];
export function robotAI(w, m, dt, T, d, ux, uy, sp, near, rnd) {
  const to = Math.atan2(uy, ux); m.gun -= dt; m.ph = (m.ph ?? rnd(0, 9)) + dt;
  const fire = (reach, wait, lead = .3) => { if (m.gun > 0 || !near || d > reach) return; m.gun = rnd(wait, wait * 1.3) / w.V; w.enemyShot(m, m.shot, Math.atan2(T.y + T.vy * lead - m.y, T.x + T.vx * lead - m.x)); w.say('roboshot', { x: m.x, y: m.y, k: m.shot }); };
  if (hyp(m.x, m.y) > w.S.R * .9) m.wa = Math.atan2(-m.y, -m.x); m.wa ??= rnd(0, TAU);
  if (m.move === 'patrol') { m.wa += near ? clamp(turnTo(m.wa, to), -1.3 * dt, 1.3 * dt) : Math.sin(m.ph * .5) * .5 * dt; w.steer(m, Math.cos(m.wa), Math.sin(m.wa), sp * (near ? 1 : .6), dt, 2.5); fire(430, 3); }   // wide, slow turns
  else if (m.move === 'zig') { const z = Math.floor(m.ph / .45) % 2 ? .95 : -.95, k = near ? d > 170 ? to : to + Math.PI : m.wa; w.steer(m, Math.cos(k + z), Math.sin(k + z), sp * (near ? 1 : .55), dt, 7); fire(360, 2.5); }
  else if (m.move === 'step') { const c = m.ph % 1.05; if (c < .55) { if (!m.go) { m.go = 1; const e = near ? to : rnd(0, TAU); m.sa = Math.round(e / (Math.PI / 2)) * Math.PI / 2; if (near && d < 130) m.sa += Math.PI; } w.steer(m, Math.cos(m.sa), Math.sin(m.sa), sp * 1.75, dt, 12); } else { m.go = 0; w.steer(m, 0, 0, 0, dt, 9); if (near) m.a += turnTo(m.a, to) * Math.min(1, 8 * dt); fire(400, 1.9); } }   // hop, look, hop
  else if (m.move === 'orbit') { if (near) { const s = m.seed % 2 < 1 ? 1 : -1, k = clamp((d - 215) / 90, -1, 1); w.steer(m, ux * k - uy * s, uy * k + ux * s, sp, dt, 4); } else w.steer(m, Math.cos(m.wa + m.ph * .6), Math.sin(m.wa + m.ph * .6), sp * .5, dt, 3); fire(400, 3.2); }
  else { const b = Math.sin(m.ph * 3) * .9, k = near ? d > 270 ? 1 : d < 190 ? -1 : 0 : 0; if (near) w.steer(m, ux * k - uy * b, uy * k + ux * b, sp, dt, 3); else w.steer(m, Math.cos(m.wa) * .4, b, sp * .5, dt, 3); if (near) m.a += turnTo(m.a, to) * Math.min(1, 5 * dt); fire(420, 3.4); }   // bobs up and down
}
// moves one of their shots. Returns true when the ordinary rock check has to be skipped
export function robotShot(w, s, dt) {
  const G = GUNS[s.gun], p = w.p, f = w.flowAt(s.x, s.y); s.x += f.x * G.flow * dt; s.y += f.y * G.flow * dt; s.age = (s.age || 0) + dt;
  const dx = p.x - s.x, dy = p.y - s.y, d = hyp(dx, dy) || 1, free = !(p.down > 0) && !p.safe && !w.inNest(p), hold = 1 / (1 + .5 * w.st.grip);
  if (s.gun === 'torpedo' && free) { const a = Math.atan2(s.vy, s.vx), b = a + clamp(turnTo(a, Math.atan2(dy, dx)), -1.5 * dt, 1.5 * dt), v = hyp(s.vx, s.vy); s.vx = Math.cos(b) * v; s.vy = Math.sin(b) * v; }
  if (s.gun === 'cog' && s.age > .35) { const o = s.from, bx = o.x - s.x, by = o.y - s.y, q = hyp(bx, by) || 1; s.vx += bx / q * 760 * dt; s.vy += by / q * 760 * dt; if (o.dead && s.age > 1.6 || s.age > .9 && q < o.r + 14) s.life = 0; }
  if (s.gun === 'magnet') { s.vx *= 1 - 1.9 * dt; s.vy *= 1 - 1.9 * dt; s.on = s.age > .5; if (s.on && free && d < 230) { const k = 165 * (1 - d / 260) * hold * dt; p.x -= dx / d * k; p.y -= dy / d * k; } }
  if (s.gun === 'whirl') { s.vx *= 1 - .7 * dt; s.vy *= 1 - .7 * dt; if (free && d < 150) { const k = 210 * (1 - d / 165) * hold * dt; p.x += (-dy / d * s.spin * -1 - dx / d * .3) * k; p.y += (dx / d * s.spin * -1 - dy / d * .3) * k; } }
  if (s.gun === 'spring') { const h = hyp(s.x, s.y), m = w.S.R - s.r; let nx = 0, ny = 0; if (h > m) { nx = -s.x / h; ny = -s.y / h; s.x *= m / h; s.y *= m / h; } else for (const o of w.rocks) { const ax = s.x - o.x, ay = s.y - o.y, q = hyp(ax, ay) || 1; if (q < o.r + s.r * .6) { nx = ax / q; ny = ay / q; s.x = o.x + nx * (o.r + s.r * .6); s.y = o.y + ny * (o.r + s.r * .6); break; } }
    const v = s.vx * nx + s.vy * ny; if (v < 0) { s.vx -= 2 * v * nx; s.vy -= 2 * v * ny; s.hop = .2; w.say('boing', { x: s.x, y: s.y }); if ((s.n = (s.n || 0) + 1) > 5) s.life = 0; } s.hop = Math.max(0, (s.hop || 0) - dt); return true; }
  return !!G.ghost;
}
