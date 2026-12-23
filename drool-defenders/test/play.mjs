// A robot plays the finished game by really clicking or tapping. node play.mjs <url> [mouse|touch] [first stage 0-4] [last stage]
import assert from 'node:assert/strict'; import { mkdir } from 'node:fs/promises'; import { chromium } from 'playwright'; import { Sim } from '../src/sim.js'; import { makeBot } from './bots.mjs';
const [url, mode = 'mouse', a = '0', z = '4'] = process.argv.slice(2), touch = mode === 'touch', out = 'shots/' + mode; await mkdir('shots', { recursive: true }); const from = +a, to = +z;
const browser = await chromium.launch(), cx = await browser.newContext({ viewport: touch ? { width: 844, height: 390 } : { width: 1280, height: 720 }, hasTouch: touch, isMobile: touch, deviceScaleFactor: touch ? 2 : 1 });
if (from) await cx.addInitScript(n => { if (!localStorage.getItem('drool-defenders-1')) localStorage.setItem('drool-defenders-1', JSON.stringify({ stars: [0, 1, 2, 3, 4].map(i => i < n ? 1 : 0) })); }, from);
const page = await cx.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message)); await page.goto(url); await page.waitForFunction(() => droolDefenders.look().ready); await page.waitForTimeout(700);
const box = await page.locator('canvas').boundingBox(), k = box.width / 1280, P = (x, y) => [box.x + x * k, box.y + y * k], tap = (x, y) => touch ? page.touchscreen.tap(...P(x, y)) : page.mouse.click(...P(x, y)), shot = n => page.screenshot({ path: `${out}-${n}.png` });
const look = () => page.evaluate(() => { const { sim, ...r } = droolDefenders.look(); if (!sim) return r; const { rand, events, ...s } = sim; return { ...r, sim: JSON.parse(JSON.stringify(s)) }; });
const until = async s => { for (let i = 0; i < 80; i++) { if ((await look()).screen === s) return page.waitForTimeout(450); await page.waitForTimeout(100); } throw Error('never reached ' + s); };
await tap(640, 378); await until('map'); let seed = 7; const r = () => (seed = seed * 16807 % 2147483647) / 2147483647, X = c => 140 + c * 125, Y = q => 98 + q * 122; await tap(34 + 246 * from + 100, 300);
for (let n = from; n <= to; n++) {
  await until('news'); await page.waitForTimeout(900); await shot(`news${n + 1}`); await tap(640, 655); await until('play'); await page.evaluate(() => { droolDefenders.debug.speed = 4; }); const bot = makeBot('clever', r, { catches: .9 }); let lastT = 0, pics = 0; const did = {}, t0 = Date.now();
  while (true) {
    const v = await look(); if (v.screen !== 'play') break; if (v.sim.status !== 'play') { await page.waitForTimeout(200); continue; } if (Date.now() - t0 > 240000) throw Error('too slow in stage ' + (n + 1));
    const s = Object.assign(Object.create(Sim.prototype), v.sim), todo = [], card = q => [128 + v.cards.indexOf(q) * 90 + 42, 48], add = (q, ...pts) => { todo.push(pts); did[q] = (did[q] || 0) + 1; };
    s.collect = id => { const d = s.drops.find(d => d.id === id); if (d) add('drool', [X(d.x), Y(d.y)]); }; s.flick = id => { const l = s.lumps.find(l => l.id === id); if (l) add('flick', [X(l.x), Y(l.row) + 89]); };
    s.place = (q, row, col) => { const no = s.whyNot(q, row, col); if (!no) add(q, card(q), [X(col + .5), Y(row) + 61]); return no; }; s.dentist = row => { add('dentist', card('dentist'), [X(4.5), Y(row) + 61]); return ''; };
    s.bonk = id => { const f = s.foes.find(f => f.id === id), p = s.team.find(p => p.kind === 'fairy' && !p.brk && !p.fly && p.timer <= 0); if (!f || !p) return 'busy'; add('bonk', [X(f.x), Y(f.row) + (f.kind === 'jaw' ? 47 : 52)]); return ''; };
    bot(s, v.sim.t - lastT); lastT = v.sim.t; for (const pts of todo) for (const p of pts) await tap(...p);
    if (pics < 1 && v.sim.t > 62) { pics = 1; await shot(`mid${n + 1}`); } if (pics < 2 && v.sim.foes.length > (n ? 6 : 4)) { pics = 2; await shot(`storm${n + 1}`); } if (did.dentist === 1 && !did.d) { did.d = 1; await page.waitForTimeout(120); await shot('dentist'); } if (n === 4 && v.sim.foes.some(f => f.kind === 'jaw' && f.layer >= 1) && !did.b) { did.b = 1; await shot('boss'); } await page.waitForTimeout(25);
  }
  await page.waitForTimeout(1300); const v = await look(); console.log(mode, 'stage', n + 1, v.screen, 'stars', v.stars.join(''), JSON.stringify(did), JSON.stringify(v.sim.stats)); await shot(`end${n + 1}`); assert.equal(v.screen, 'win'); await tap(745, 549);
}
if (to === 4) await until('map'); const before = (await look()).stars; await page.reload(); await page.waitForFunction(() => droolDefenders.look().ready); assert.deepEqual((await look()).stars, before); console.log('stars survive a reload;', errors.length ? 'ERRORS ' + errors.join('|') : 'no errors'); await browser.close(); process.exit(errors.length ? 1 : 0);
