// A bot plays the whole game to check that it can be finished and how long it takes.
// node test/bot.mjs [diet] [seed] [stages]
import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import { World, newSave, seedRandom, hyp, partCost, levelCost, traitCost, spine } from '../src/sim.js';
import { SKINS, buySkin, wearSkin, worn, layers } from '../src/skins.js';
import { PARTS, DIETS, slotsFor, slotType, BODY_COST, segCap, maxLv, TRAITS, WEAPONS } from '../src/data.js';
export function play(diet, seed, stages = 10, skill = .75, log = true) {
  seedRandom(seed); let q = seed * 7 + 1; const rr = () => (q = (q * 16807) % 2147483647) / 2147483647;
  const from = process.env.FROM && `/tmp/at${process.env.FROM}_${diet}.json`, sv = from && existsSync(from) ? JSON.parse(readFileSync(from)) : newSave('Bot', diet), w = new World(sv), rows = []; let bt = 0, t0 = 0, ext = 0, d0 = 0, shotT = 0, nestT = 0, dir = [0, 0], thinkT = 0, inc = 0;
  const kinds = {}, sc = id => PARTS[id].c * (1 + (PARTS[id].s.hp ? .7 : 0));
  const shop = () => {
    let go = true; while (go) { go = false;
      if (w.kin.length < Math.min(w.st.broodMax, 2 + sv.stage) && sv.dna > w.hatchCost() * 1.1) { go = w.hatch(['hunter', 'gatherer', 'hunter', 'guard'][w.kin.length % 4]); if (go) continue; }
      if (sv.segs < segCap(sv.stage) && w.longer()) { go = true; continue; }
      for (const s of slotsFor(sv.segs)) { const cur = sv.body[s], best = Object.keys(PARTS).filter(id => PARTS[id].slot === slotType(s) && w.isOpen(id) && (!PARTS[id].diet || PARTS[id].diet === diet) && partCost(id, diet) <= sv.dna + (cur?.paid || 0) && (!process.env.STACK || slotType(s) !== 'side' || !cur) && (!cur || partCost(id, diet) > cur.paid * 1.2 || partCost(id, diet) > partCost(cur.id, diet) * 1.5)).sort((a, b) => sc(b) - sc(a))[slotType(s) === 'side' ? Math.floor(rr() * 1.6) : 0]; if (best && best !== cur?.id && w.put(s, best)) { go = true; break; } }
      if (go) continue;
      if (process.env.STACK) { // one weapon on every side
        const W = Object.keys(PARTS).filter(id => PARTS[id].w && w.isOpen(id)).sort((a, b) => WEAPONS[PARTS[b].w].dmg / WEAPONS[PARTS[b].w].cd - WEAPONS[PARTS[a].w].dmg / WEAPONS[PARTS[a].w].cd)[0]; if (W) for (const s of slotsFor(sv.segs)) if (slotType(s) === 'side' && sv.body[s]?.id !== W && partCost(W, diet) <= sv.dna + (sv.body[s]?.paid || 0) && w.put(s, W)) { go = true; break; } if (go) continue; }
      if (!process.env.NOSKIN) { const S = Object.keys(SKINS).reverse(); for (const id of S) if (!sv.skin?.own[id] && buySkin(w, id)) { go = true; break; } if (sv.skin && layers(sv.stage)) { for (const id of worn(sv).filter(id => !S.filter(k => sv.skin.own[k]).slice(0, layers(sv.stage)).includes(id))) wearSkin(w, id); for (const id of S) if (sv.skin.own[id] && !worn(sv).includes(id)) wearSkin(w, id); } if (go) continue; for (const id of worn(sv)) if (buySkin(w, id)) { go = true; break; } if (go) continue; }
      for (const s in sv.body) if (sv.body[s].lv < maxLv(sv.stage) && w.levelUp(s)) { go = true; break; }
      if (!go) for (const t in TRAITS) if (traitCost(t, sv.traits[t] || 0) < sv.dna * .5 && w.trait(t)) { go = true; break; }
    }
    sv.weapon = w.st.weapons.map((x, i) => [WEAPONS[x.id].dmg * (WEAPONS[x.id].n3 || (WEAPONS[x.id].fan ? 2 : 1)) * (x.m || 1) / WEAPONS[x.id].cd, i]).sort((a, b) => b[0] - a[0])[0][1]; w.bestW = sv.weapon;
  };
  const dt = 1 / 60;
  while (sv.stage <= stages && sv.time < 60 * 60 * (process.env.MAXH || 5)) {
    const p = w.p, inp = {};
    if ((thinkT -= dt) <= 0) { thinkT = .22; // reacts like a person, not instantly
      let tx = 0, ty = 0, threat = 0; const eats = DIETS[diet].food;
      for (const m of w.mobs) if (m.dmg && !(m.boss && sv.growth >= 1 && w.goBoss)) { const d = hyp(m.x - p.x, m.y - p.y) - m.r, k = m.boss ? 260 : 120; if (d < k) { tx -= (m.x - p.x) / (d + m.r) * (k - d) / 40; ty -= (m.y - p.y) / (d + m.r) * (k - d) / 40; threat++; } }
      for (const s of w.shots) if (s.foe) { const d = hyp(s.x - p.x, s.y - p.y); if (d < 100 && rr() < skill) { tx += -s.vy * .006; ty += s.vx * .006; } }
      let g = null; const low = p.hp < w.st.maxHp * .38; const near = w.nests.reduce((a, b) => hyp(a.x - p.x, a.y - p.y) < hyp(b.x - p.x, b.y - p.y) ? a : b);
      if (low && !process.env.RECKLESS) w.flee = true; if (p.hp > w.st.maxHp * .9) w.flee = false;
      const A = w.adv.filter(a => !a.done && !a.puzzle).sort((a, b) => hyp(a.x - p.x, a.y - p.y) - hyp(b.x - p.x, b.y - p.y)).sort((a, b) => (b.list?.some(q => q.st === 1) ? 1 : 0) - (a.list?.some(q => q.st === 1) ? 1 : 0))[0];
      w.goBoss = false;
      if (w.flee) g = near;
      else if (w.raid && hyp(w.raid.nest.x - p.x, w.raid.nest.y - p.y) < 1500) g = w.raid.nest;
      else if (w.portal) { w.wait = (w.wait || 0) + 1; g = w.portal; }
      else if (sv.dna > 45 * sv.stage * sv.stage * .6 + 20 && nestT > 45) g = near;
      else if (A && (sv.growth > .35)) { g = A; if (A.type === 'babies') { g = A.list.filter(b => b.st === 0).sort((a, b) => hyp(a.x - p.x, a.y - p.y) - hyp(b.x - p.x, b.y - p.y))[0] || A; if (g.how === 'bubble' && hyp(g.x - p.x, g.y - p.y) < 110) inp.dash = 1; } if (A.type === 'rings') g = A.list[A.st]; if (A.list[0]?.hp) { const m = A.list[0], d = hyp(m.x - p.x, m.y - p.y); g = d > 230 ? m : { x: p.x * 2 - m.x, y: p.y * 2 - m.y }; } }
      else if (sv.growth >= 1 && w.boss) { w.goBoss = true; const b = w.boss, d = hyp(b.x - p.x, b.y - p.y); const o = d > 330 ? 1 : d < 250 ? -1 : 0; g = { x: p.x + (b.x - p.x) * o - (b.y - p.y) * .7, y: p.y + (b.y - p.y) * o + (b.x - p.x) * .7 }; if (b.st === 'act' && b.pat === 'charge' && d < 260 && rr() < skill) inp.dash = 1; }
      else { let bd = 900; for (const f of w.food) if (f.k === 'dna' || eats.includes(f.k)) { const d = hyp(f.x - p.x, f.y - p.y) * (f.k === 'dna' ? .6 : 1); if (d < bd) { bd = d; g = f; } } if (diet === 'carn' && bd > 200) { const m = w.nearest(p.x, p.y, 600); if (m && !m.boss) { const d = hyp(m.x - p.x, m.y - p.y); g = m.dmg && d < 170 ? { x: 2 * p.x - m.x, y: 2 * p.y - m.y } : m; } } }
      if (g) { const d = hyp(g.x - p.x, g.y - p.y) || 1; const k = threat ? .8 : 1.4; tx += (g.x - p.x) / d * k; ty += (g.y - p.y) / d * k; } else { tx -= p.x / 900 + rr() - .5; ty -= p.y / 900 + rr() - .5; }
      for (const o of w.rocks) { const d = hyp(o.x - p.x, o.y - p.y) - o.r; if (d < 60) { tx += -(o.y - p.y) / 80; ty += (o.x - p.x) / 80; } }
      dir = [tx, ty];
    }
    inp.mx = dir[0]; inp.my = dir[1]; if (w.p.calm < .2 && rr() < .02) inp.dash = 1;
    const W = WEAPONS[w.st.weapons[sv.weapon].id]; shotT -= dt;
    const m = w.nearest(p.x, p.y, Math.min(420, w.range(W)), 1) || (diet !== 'herb' ? w.nearest(p.x, p.y, 260) : null);
    if (m && m.weak && !m.boss || m?.boss) { const i = w.st.weapons.findIndex(x => x.id === m.weak); w.bestW ??= sv.weapon; sv.weapon = i >= 0 && rr() < .9 ? i : Math.min(w.bestW, w.st.weapons.length - 1); }
    if (m && shotT > 0 && shotT < (m.weak === 'charge' ? .95 : .4)) inp.hold = 1; if (m && shotT <= 0) { shotT = (m.weak === 'charge' ? 1.05 : Math.max(.42, W.cd)) / skill * .8; const a = Math.atan2(m.y + m.vy * .3 - p.y, m.x + m.vx * .3 - p.x) + (rr() - .5) * .5 * (1.4 - skill); inp.fire = 1; inp.ax = Math.cos(a); inp.ay = Math.sin(a); }
    nestT += dt; if (w.atNest && nestT > 8 && !w.raid) { nestT = 0; shop(); }
    if (w.canBuild() && sv.dna > w.nestCost() * 2.2 && w.nests.length < 3 && sv.growth > .3) w.buildNest();
    for (const e of w.mobs) if (e.look) spine(e, e.look.segs, e.r);
    if (w.boss && w.boss.awake > 0 && sv.growth >= 1) bt += dt; w.step(dt, inp); for (const e of w.ev) kinds[e.t] = (kinds[e.t] || 0) + 1; w.ev.length = 0; if (process.env.TR && w.t % +process.env.TR < dt) console.log(sv.stage, (w.t/60).toFixed(1), 'g', sv.growth.toFixed(2), 'dna', sv.dna|0, 'hp', p.hp|0, 'pos', p.x|0, p.y|0, 'flee', !!w.flee, 'adv', w.adv.map(a=>a.type+(a.done?'+':'-')+(a.list?.length)).join(), 'food', w.food.length, 'mobs', w.mobs.length, 'kin', w.kin.length, 'nests', w.nests.length, 'raid', !!w.raid);
    if (!(p.x === p.x) || !(sv.dna >= 0) || !(p.hp === p.hp)) throw new Error('bad numbers ' + JSON.stringify([p.x, p.hp, sv.dna]));
    if (w.extinct) { ext++; w.restart(); }
    if (w.portal && hyp(w.portal.x - p.x, w.portal.y - p.y) < 90 && w.food.filter(f => f.k === 'dna' && hyp(f.x - p.x, f.y - p.y) < 250).length < 3) {
      rows.push(`${w.S.n.padEnd(16)} ${((sv.time - t0) / 60).toFixed(1).padStart(5)}m deaths ${sv.deaths - d0} extinct ${ext} dna ${Math.round(sv.dna)} segs ${sv.segs} kin ${w.kin.length} hp ${w.st.maxHp} shot x${w.st.shot.toFixed(1)} boss ${bt.toFixed(0)}s adv ${w.adv.filter(a => a.done).length}/${w.adv.length} w:${w.st.weapons.map(x => x.id)}`);
      if (process.env.LIVE) console.log(diet, rows.at(-1).slice(0, 100)); t0 = sv.time; bt = 0; d0 = sv.deaths; ext = 0; w.advance(); if (process.env.SAVE == sv.stage) { writeFileSync(`/tmp/at${sv.stage}_${diet}.json`, JSON.stringify(sv)); }
    }
  }
  if (log) { console.log(`== ${diet} seed ${seed}: ${(sv.time / 60).toFixed(0)} min, stage ${sv.stage}`); console.log(rows.join('\n')); if (sv.stage <= stages) console.log('STUCK', w.S.n, 'growth', sv.growth.toFixed(2), 'boss', w.boss?.hp, 'adv', w.adv.map(a => a.type + (a.done ? '+' : '-')), 'deaths', sv.deaths, 'ext', ext); }
  return { sv, kinds };
}
if (process.argv[1].endsWith('bot.mjs')) { const [, , d, s, n, sk] = process.argv; for (const diet of d && d !== 'all' ? [d] : Object.keys(DIETS)) { const r = play(diet, +(s || 1), +(n || 16), +(sk || .75)); if (diet === 'omni') console.log(JSON.stringify(r.kinds)); } }
