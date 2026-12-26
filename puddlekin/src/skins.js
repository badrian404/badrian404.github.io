// Protective membranes: thin glowing skins worn around the whole body, on top of every other part.
// You buy them at a nest, wear several at once, and every one keeps its own power.
const hyp = Math.hypot, TAU = Math.PI * 2;
// t: water where it unlocks. c: DNA cost. s: what it adds to you (see stats in sim.js)
export const SKINS = {
  glass: { n: 'Glass Skin', t: 6, c: 300, col: '#bff3ff', d: 'A clear shield that takes hits for you. It grows back when nothing has hurt you for a moment.', s: {} },
  frost: { n: 'Frost Skin', t: 7, c: 420, col: '#a9d8ff', d: 'Icy cold. Enemies and their shots slow down when they come close.', s: { ward: .1 } },
  mirror: { n: 'Mirror Skin', t: 8, c: 560, col: '#e8ecff', d: 'Some enemy shots bounce off and fly straight back.', s: {} },
  slick: { n: 'Rainbow Oil Skin', t: 9, c: 700, col: '#ffb8f2', d: 'So slippery! Swim faster, dash more often, and currents slide right off.', s: { spd: .08, dash: .18, grip: .8 } },
  thunder: { n: 'Thunder Skin', t: 10, c: 950, col: '#fff27a', d: 'Whoever hurts you gets a shock, and so do its friends.', s: { energy: 15 } },
  sun: { n: 'Sunfire Skin', t: 12, c: 1700, col: '#ffb35c', d: 'Warm and golden. Burns everything that swims too close.', s: { light: 90 } },
  aurora: { n: 'Aurora Skin', t: 13, c: 2200, col: '#8dffd0', d: 'Stronger shots, and every few seconds a wave of coloured light rolls out from you.', s: { dmg: .15 } },
  phoenix: { n: 'Phoenix Skin', t: 15, c: 3500, col: '#ff8a5c', d: 'When you would be eaten, it bursts into light and saves you. Then it needs time to glow again.', s: { regen: 4 } },
};
export const SKIN_LV = 3, ARM = .025;
export const layers = stage => stage < 6 ? 0 : stage < 8 ? 1 : stage < 10 ? 2 : stage < 12 ? 3 : stage < 14 ? 4 : 5;   // how many you can wear at once
export const skinCost = (id, lv = 0) => Math.round(SKINS[id].c * (lv ? .8 * lv ** 1.3 : 1));
export const worn = sv => (sv.skin?.on || []).filter(id => SKINS[id] && sv.skin.own[id]).slice(0, layers(sv.stage));

export const buySkin = (w, id) => { const sv = w.sv, S = SKINS[id], k = sv.skin ||= { own: {}, on: [] }, lv = k.own[id] || 0, c = skinCost(id, lv); if (S.t > sv.stage || lv >= SKIN_LV || sv.dna < c) return false; sv.dna -= c; k.own[id] = lv + 1; if (!lv && worn(sv).length < layers(sv.stage)) k.on.push(id); w.recalc(); return true; };
export const wearSkin = (w, id) => { const sv = w.sv, k = sv.skin; if (!k?.own[id]) return false; const i = k.on.indexOf(id); if (i >= 0) k.on.splice(i, 1); else { if (worn(sv).length >= layers(sv.stage)) return false; k.on.push(id); } w.recalc(); return true; };

const power = lv => 1 + .5 * (lv - 1);
export const shieldMax = st => st.skin.glass ? st.maxHp * .16 * power(st.skin.glass) : 0;
export const phoenixWait = lv => 100 - 20 * lv;

export function stepSkins(w, p, dt) {
  const st = w.st, K = st.skin, max = p.shMax = shieldMax(st), D = st.D; p.rip = Math.max(0, (p.rip || 0) - dt); p.reborn = Math.max(0, (p.reborn || 0) - dt);
  if (!max) p.sh = 0; else { p.sh ??= max; if (p.sh > max) p.sh = max; if (p.sh < max && p.calm > 3.5) { const was = p.sh; p.sh = Math.min(max, p.sh + max * dt / 4); if (was < max && p.sh >= max) w.say('skinup', { x: p.x, y: p.y, r: p.r }); } }
  if (p.safe) return;   // puzzle circles are for thinking
  if (K.frost) { const R = p.r + 95 + 30 * K.frost; for (const m of w.mobs) if (!m.dead && !m.boss && hyp(m.x - p.x, m.y - p.y) < R + m.r) { m.fx.slow = Math.max(m.fx.slow || 0, .25); m.cold = w.t + .2; } for (const s of w.shots) if (s.foe && !(s.icy > 1.1) && hyp(s.x - p.x, s.y - p.y) < R) { const k = 1 - Math.min(.5, 1.5 * dt); s.vx *= k; s.vy *= k; s.icy = (s.icy || 0) + dt; } }
  if (K.sun && (p.sunT = (p.sunT || 0) - dt) <= 0) { p.sunT = .4; const R = p.r + 60 + 14 * K.sun; for (const m of w.mobs) if (!m.dead && w.touch(m, p.x, p.y, R)) { w.hurt(m, 26 * D * power(K.sun) * .4, 0, 0, 0); w.say('sear', { x: m.x, y: m.y }); } }
  if (K.aurora && (p.auT = (p.auT ?? 3) - dt) <= 0) { const R = 230 + 25 * K.aurora; if (w.mobs.some(m => !m.dead && (m.dmg || m.boss) && hyp(m.x - p.x, m.y - p.y) < R + m.r)) { p.auT = 5; w.blast(p.x, p.y, R, 85 * D * power(K.aurora), { push: 160 }); w.say('aurora', { x: p.x, y: p.y, r: R }); } else p.auT = .3; }
}
// before damage reaches you. Returns what is left of it
export function guardSkins(w, p, v, o) {
  const st = w.st, K = st.skin;
  if (p.sh > 0) { const a = Math.min(p.sh, v); p.sh -= a; v -= a; p.rip = .35; if (p.sh <= 0) w.say('skinpop', { x: p.x, y: p.y, r: p.r }); else if (!o.dot) w.say('skinhit', { x: p.x, y: p.y }); }
  if (K.thunder && !o.dot && !(p.shock > w.t)) { p.shock = w.t + .5; const L = w.mobs.filter(m => !m.dead && hyp(m.x - p.x, m.y - p.y) < 210 + m.r).sort((a, b) => hyp(a.x - p.x, a.y - p.y) - hyp(b.x - p.x, b.y - p.y)).slice(0, 2 + K.thunder); for (const m of L) { w.hurt(m, 60 * st.D * power(K.thunder), 0, 0, 0, { stun: .5 }); w.say('zap', { pts: [[p.x, p.y], [m.x, m.y]] }); } }
  if (K.phoenix && v >= p.hp && !(p.reborn > 0)) { p.reborn = phoenixWait(K.phoenix); p.hp = st.maxHp * (.3 + .1 * K.phoenix); p.inv = 2; p.rip = .35; w.blast(p.x, p.y, 240, 120 * st.D * power(K.phoenix), { push: 520 }); w.say('phoenix', { x: p.x, y: p.y, r: 240 }); return -1; }
  return v;
}
export function mirrored(w, p, s) { // true when the shot now belongs to you
  const lv = w.st.skin.mirror; if (!lv || p.inv > 0 || s.gun === 'whirl' || s.gun === 'magnet' || s.w === 'epoison' || s.seen) return false; s.seen = 1; if (w.rand() > .2 + .12 * lv) return false;
  const v = Math.max(420, hyp(s.vx, s.vy)), a = s.from && !s.from.dead ? Math.atan2(s.from.y - s.y, s.from.x - s.x) : Math.atan2(-s.vy, -s.vx); Object.assign(s, { foe: 0, friendly: 1, gun: null, w: 'mirror', own: 1, col: '#e8ecff', vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1.2, dmg: Math.max(s.dmg, 22 * w.st.shot), aoe: 0, pierce: 0, slow: 0, home: 0, r: Math.min(s.r, 12), hits: new Set(), by: w.cur || 0 }); p.rip = .35; w.say('mirror', { x: s.x, y: s.y }); return true;
}
