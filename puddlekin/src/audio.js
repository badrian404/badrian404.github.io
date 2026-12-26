// Small sounds from ZzFX, plus a soft endless tune made on the fly.
import { zzfx, ZZFX } from 'zzfx';
let ctx, sound = true, music = true, bus, next = 0, step = 0, mood = 0, boss = false, root = 0;
const last = {};
const S = {
  eat: [.5, .1, 420, , .02, .05, , 1.8, 18, , , , , , , , , .6, .02], orb: [.35, , 1100, , .01, .08, , 1.4, , , 220, .03], fire: [.35, .1, 330, , .02, .06, , 1.5, -9, , , , , , , , , .7],
  goo: [.5, .1, 140, .01, .05, .12, 2, 1.8, 6, , , , , .4], spore: [.35, .1, 620, .01, .05, .12, , 1.4, 5], zap: [.5, .1, 90, , .03, .12, 2, 2.4, , , 60, .02, , 1.2], bubble: [.5, .1, 220, .03, .06, .12, , 1.2, 8], shard: [.35, .1, 900, , .02, .09, 1, 1.6, -12], urchin: [.6, .1, 110, .01, .06, .2, 2, 1.6, -2], beam: [.55, .03, 1150, .01, .1, .32, 1, 1.5, -9, , 320, .06, .05],
  hit: [.22, .15, 200, , .01, .05, 3, 1.6, -4], kill: [.5, .1, 260, .01, .04, .16, , 1.7, -6, , , , , .3], boom: [.6, .1, 90, .01, .08, .3, 4, 1.2, , , , , , .8], ouch: [.8, .05, 180, .01, .06, .18, 2, 1.3, -3, , , , , .5], dash: [.4, .1, 300, .02, .05, .14, , .8, 14, , , , , .5],
  machoff: [.6, , 420, .01, .08, .3, 1, 1.4, -6, , -120, .08],
  press: [.7, .05, 60, .01, .06, .22, 4, 1.3, -1, , , , , .7],
  tough: [.3, .02, 380, , .01, .05, 1, 1.6, -3],
  weakfound: [.9, , 660, .01, .12, .35, , 1.3, , , 330, .07, .05], sonic: [.7, .02, 120, .04, .25, .35, , 1.1, 1.5, , , , , , 6],
  note0: [.7, 0, 392, .01, .16, .3, , 1.4], note1: [.7, 0, 494, .01, .16, .3, , 1.4], note2: [.7, 0, 587, .01, .16, .3, , 1.4], note3: [.7, 0, 784, .01, .16, .3, , 1.4],
  puzok: [.6, , 523, .01, .1, .2, , 1.4, , , 262, .06], puzbad: [.5, , 170, .01, .12, .16, 1, 1.1, -2], bubpop: [.6, .1, 700, , .02, .08, , 1.2, 14], puzdone: [1, , 523, .02, .3, .5, , 1.3, , , 262, .07, .07],
  clonk: [.45, .02, 520, , .01, .09, 1, 1.8, , , -150, .02],
  machhit: [.6, .1, 170, , .04, .14, 3, 1.4, -4, , , , , .6],
  machbreak: [1.1, .05, 90, .01, .2, .6, 4, 1.2, , , , , , .9],
  poke: [.6, .05, 900, , .01, .05, 1, 1.6, -18], sip: [.22, .1, 520, .01, .03, .05, , 1.2, 9], sippop: [.8, .05, 330, , .03, .16, , 1.6, 16, , , , , .3], strawclonk: [.45, .02, 640, , .01, .08, 1, 1.8, , , -180, .02], coralgift: [.7, , 587, .02, .16, .4, , 1.3, , , 293, .06, .06], boing: [.4, .05, 240, .01, .05, .14, , 1.1, 12, , , , , , 26], roboshot: [.35, .05, 300, .01, .05, .1, 2, 1.4, -5, , 120, .04],
  skinhit: [.4, .05, 1250, , .02, .12, , 1.8, -3], skinpop: [.7, .05, 900, , .04, .26, 1, 1.6, -8, , , , , .4], skinup: [.45, , 880, .02, .08, .22, , 1.4, , , 440, .06], mirror: [.5, .04, 1500, , .02, .16, , 1.8, 4, , 300, .04], aurora: [.55, , 392, .05, .25, .5, , 1.2, 2, , 196, .08, .08], phoenix: [1, , 330, .03, .3, .6, , 1.3, 3, , 165, .1, .1],
  yuck: [.45, , 190, .01, .05, .1, 1, 1.2, -5],
  bite: [.5, .1, 160, , .02, .06, 3, 1.5, -8], alert: [.35, , 700, .01, .05, .08, 1, 1.5, , , 200, .04], grown: [1, , 392, .03, .2, .4, , 1.4, , , 196, .1, , , , , .1], part: [1, , 523, .02, .25, .5, , 1.3, , , 262, .08, .08], advdone: [.9, , 440, .02, .22, .4, , 1.3, , , 220, .08, .07], hatch: [.7, , 600, .02, .12, .25, , 1.3, 3, , 150, .06], buy: [.7, , 500, .01, .06, .18, , 1.6, , , 250, .05], no: [.5, , 160, .01, .06, .08, 2, 1],
  raid: [.8, , 180, .04, .25, .3, 2, 1.3, , , -40, .14, .14], bosswind: [.5, , 120, .08, .15, .2, 2, 1.6, 1.5], bossact: [.7, , 80, .02, .1, .3, 3, 1.3, -1], bossdead: [1.2, , 110, .05, .4, .9, 4, 1.1, , , 110, .12, .12, .5], die: [1, , 300, .02, .25, .5, 1, 1.2, -4, -.1], ring: [.7, , 660, .01, .08, .2, , 1.4, , , 220, .05], baby: [.6, , 880, .01, .08, .14, , 1.2, 6, , 180, .05], shock: [.5, .1, 70, .01, .08, .16, 3, 2, , , 40, .03, , 1], splash: [.6, .1, 200, .02, .06, .28, 4, .6, -2, , , , , 1.5], nest: [.9, , 330, .03, .2, .4, , 1.3, , , 165, .09], click: [.35, , 480, , .01, .04, , 1.5], slam: [.8, .05, 80, .01, .05, .25, 4, 1.2, -1, , , , , .6], empty: [.3, , 140, , .02, .05, 1, 1],
};
const GAP = { skinhit: .12, mirror: .08, sip: .12, boing: .08, hit: .05, orb: .045, eat: .05, kill: .06, tink: .1, empty: .35, alert: .25, burn: .3 };
export function sfx(id, vol = 1) { if (!sound || !ctx || ctx.state !== 'running' || !S[id]) return; const t = ctx.currentTime; if (t - (last[id] ?? -1) < (GAP[id] || .03)) return; last[id] = t; const p = [...S[id]]; p[0] = (p[0] ?? 1) * vol * .55; try { zzfx(...p); } catch { } }
export function wake() { if (!ctx) { ctx = ZZFX.audioContext; bus = ctx.createGain(); bus.gain.value = .13; const d = ctx.createDelay(1), f = ctx.createGain(); d.delayTime.value = .38; f.gain.value = .36; bus.connect(ctx.destination); bus.connect(d); d.connect(f); f.connect(d); d.connect(ctx.destination); } if (ctx.state === 'suspended') ctx.resume(); }
export const setAudio = (s, m) => { sound = s; music = m; };
export const setMood = (stage, b) => { mood = stage; boss = b; root = [0, 2, 5, 3, -4, -2, -5, 4, 0, -7][(stage - 1) % 10]; };
export const sleep = () => ctx && ctx.state === 'running' && ctx.suspend();
const tone = (f, t, len, v, type = 'sine') => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + Math.min(.05, len * .2)); g.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(g); g.connect(bus); o.start(t); o.stop(t + len + .05); };
const major = [0, 2, 4, 7, 9], minor = [0, 3, 5, 7, 10], chords = [0, -3, -5, 2];
export function tune() {
  if (!ctx || ctx.state !== 'running' || !music) return; const now = ctx.currentTime; if (next < now - 1) next = now + .1;
  while (next < now + .3) {
    const dark = mood === 5 || mood === 7 || mood >= 9, sc = dark ? minor : major, beat = boss ? .2 : .32, bar = Math.floor(step / 16), base = 220 * 2 ** ((root + chords[bar % 4]) / 12);
    if (step % 16 === 0) for (const k of [0, 7, dark ? 3 : 4]) tone(base / 2 * 2 ** (k / 12), next, beat * 17, .28, 'triangle');
    if (Math.random() < (boss ? .55 : .42) && step % 2 === 0 || Math.random() < .1) tone(base * 2 ** ((sc[Math.random() * 5 | 0] + (Math.random() < .35 ? 12 : 0)) / 12), next, .9, .34);
    if (boss && step % 4 === 0) tone(base / 4, next, .28, .9, 'triangle');
    step++; next += beat;
  }
}
