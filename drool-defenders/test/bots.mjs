// Robot players. They use exactly the same moves as a person, with human-like delays.
import { GANG } from '../src/sim.js';
export const BOTS = {
  sleepy:   { every: 1e9, catches: 0, delay: 9 },
  careless: { every: 2.6, catches: .65, delay: 2.5, mistakes: .55, glands: 3 },
  average:  { every: 1.6, catches: .88, delay: 1.5, mistakes: .2, glands: 4 },
  clever:   { every: .7, catches: 1, delay: .7, mistakes: 0, glands: 6 },
};
export function makeBot(name, r, tweak = {}) {
  const b = { ...BOTS[name], ...tweak }; let clock = 0; const seen = new Map(), never = [].concat(b.never || []);
  return (sim, dt) => {
    for (const d of [...sim.drops, ...sim.lumps]) { if (!seen.has(d.id)) seen.set(d.id, r() < b.catches * (d.y === undefined ? (b.flicks ?? .6) : 1)); if (seen.get(d.id) && d.age > b.delay) d.y === undefined ? sim.flick(d.id) : sim.collect(d.id); }
    if ((clock += dt) < b.every) return; clock = 0; const rows = Array.from({ length: sim.rows }, (_, i) => i), many = sim.rows / 5, T = sim.stage.team.filter(k => !never.includes(k));
    const count = (k, row) => sim.team.filter(p => p.kind === k && (row === undefined || p.row === row)).length;
    const put = (k, row, cols) => { if (!T.includes(k) || sim.whyNot(k)) return false; for (const c of cols) if (!sim.place(k, row, c)) return true; return false; };
    if (r() < b.mistakes) { const o = T.filter(k => k !== 'dentist' && !sim.whyNot(k)).concat(''), k = o[Math.floor(r() * o.length)]; if (k) sim.place(k, Math.floor(r() * sim.rows), Math.floor(r() * (k === 'gland' ? 3 : 7))); return; }
    if (count('fairy') && !never.includes('fairy')) { const f = [...sim.foes].filter(f => f.x < 8.5).sort((a, z) => (z.hp - z.x * 40) - (a.hp - a.x * 40))[0]; if (f && !sim.bonk(f.id)) return; }
    if (T.includes('dentist') && sim.dentistLeft && (sim.foes.filter(f => f.x < 2).length > 1 || (sim.boss && sim.boss.x < 4))) { sim.dentist([...rows].sort((a, z) => sim.team.filter(p => p.row === z).length - sim.team.filter(p => p.row === a).length)[0]); return; }
    const germ = q => sim.foes.filter(f => (f.row === q) && (f.type === 'germ' || f.rider > 0)), candy = q => sim.foes.filter(f => (f.kind === 'jaw' ? Math.abs(f.row - q) <= 1 : f.row === q) && f.type === 'candy');
    const threat = q => sim.foes.filter(f => f.kind === 'jaw' ? Math.abs(f.row - q) <= 1 : f.row === q).reduce((n, f) => n + (Math.min(600, f.hp) + (f.n - 1) * 100 + f.rider) * (11 - f.x), 0), guns = q => count('molar', q) + count('ray', q) * 1.4 + count('squirt', q) * 1.4 + count('pick', q) + count('slurp', q) * .7;
    const byNeed = [...rows].sort((a, z) => threat(z) / (1 + guns(z)) - threat(a) / (1 + guns(a)));
    const bare = byNeed.find(q => threat(q) && !guns(q)); if (bare !== undefined) { if (germ(bare).length > candy(bare).length && put('ray', bare, [1, 2, 3])) return; if (put('molar', bare, [1, 2, 3])) return; if (put('squirt', bare, [2, 3, 4])) return; if (sim.foes.some(f => f.row === bare && f.x < 6)) return; }
    if (count('gland') < b.glands * many) { for (const q of rows) if (count('gland', q) < 1 + (count('gland') >= sim.rows) && put('gland', q, [0, 1])) return; if (count('gland') < 3) return; }
    for (const q of byNeed) if (threat(q) > 1500 && !count('shield', q) && put('shield', q, [5, 4, 6])) return;
    if (T.includes('fairy') && !count('fairy') && sim.t > 40) { if (put('fairy', Math.floor(sim.rows / 2), [1, 2, 0])) return; }
    for (const q of byNeed) { if (germ(q).length && !count('ray', q) && put('ray', q, [2, 3, 1])) return; if (candy(q).length && !count('squirt', q) && put('squirt', q, [3, 4, 2])) return; }
    for (const q of byNeed) if (threat(q) > 1500 && !count('gum', q) && put('gum', q, [4, 3])) return;
    for (const q of byNeed) if (threat(q) > 900) { if (!count('pick', q) && put('pick', q, [4, 5, 3])) return; if (!count('slurp', q) && put('slurp', q, [3, 4])) return; if (count('ray', q) && !count('mirror', q) && put('mirror', q, [4, 5, 6])) return; }
    const weak = [...rows].sort((a, z) => guns(a) - guns(z) || threat(z) - threat(a))[0]; if (guns(weak) < (sim.stage.endless ? 7 : 4.5)) { const k = ['molar', T.includes('squirt') && !count('squirt', weak) ? 'squirt' : 'molar', T.includes('ray') && !count('ray', weak) ? 'ray' : 'molar'][Math.floor(r() * 3)]; put(k, weak, sim.stage.endless ? [1, 2, 3, 4, 5, 6] : [1, 2, 3, 4]); }
  };
}
