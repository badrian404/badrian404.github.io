// All sound is made here, live, from simple waves. No audio files.
let ac, master, musicBus, noiseBuf, timer, nextNote = 0, beat = 0, mood = 0;
export let muted = false;
export function setMuted(m) { muted = m; if (master) master.gain.setTargetAtTime(m ? 0 : 0.8, ac.currentTime, 0.02); }
export function build(ctx) { // also used by the sound check with an offline context
  ac = ctx; const lim = ac.createDynamicsCompressor(); lim.threshold.value = -14; lim.ratio.value = 8; lim.connect(ac.destination);
  master = ac.createGain(); master.gain.value = muted ? 0 : 0.8; master.connect(lim);
  musicBus = ac.createGain(); musicBus.gain.value = 0.5; musicBus.connect(master);
  noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}
export function wake() { // browsers only allow sound after a tap
  try {
    if (!ac) { build(new (window.AudioContext || window.webkitAudioContext)()); nextNote = ac.currentTime + 0.1; timer = setInterval(() => { if (ac.state === 'running') schedule(ac.currentTime + 0.25); }, 80); }
    if (ac.state !== 'running') ac.resume();
  } catch { /* no sound on this device: the game still works */ }
}
export function sleep() { ac?.suspend?.(); }
const R = (a, b) => a + Math.random() * (b - a);
function env(t, a, peak, d, out = master) { const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); g.connect(out); return g; }
function osc(type, f0, f1, t, dur, out) { const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur); o.connect(out); o.start(t); o.stop(t + dur + 0.05); return o; }
function noise(t, dur, type, f0, f1, peak, q = 1) { const s = ac.createBufferSource(); s.buffer = noiseBuf; s.loop = true; const f = ac.createBiquadFilter(); f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur); s.connect(f); f.connect(env(t, 0.005, peak, dur)); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05); }
function rude(t, dur, f, peak, cut = 700) { // the important sound
  const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = cut; lp.Q.value = 3; lp.connect(env(t, 0.01, peak, dur));
  const o = ac.createOscillator(); o.type = 'sawtooth'; for (let x = 0; x < dur; x += 0.018) o.frequency.setValueAtTime(Math.max(30, f * R(0.75, 1.3) * (1 - 0.3 * x / dur)), t + x); o.connect(lp); o.start(t); o.stop(t + dur + 0.05);
}
function voice(t, dur, f0, f1, vowels, peak) { // vowels: pairs of throat shapes
  const g = env(t, 0.05, peak, dur); const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  const v = ac.createOscillator(), vg = ac.createGain(); v.frequency.value = 6; vg.gain.value = f0 * 0.05; v.connect(vg); vg.connect(o.frequency); v.start(t); v.stop(t + dur + 0.1);
  for (const [a, b] of vowels) { const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 7; f.frequency.setValueAtTime(a, t); f.frequency.linearRampToValueAtTime(b, t + dur); o.connect(f); f.connect(g); }
  o.start(t); o.stop(t + dur + 0.1);
}
const bell = (t, f, peak, d = 0.9, out = master) => { osc('sine', f, f, t, d, env(t, 0.004, peak, d, out)); osc('sine', f * 3.01, f * 3.01, t, d * 0.4, env(t, 0.002, peak * 0.3, d * 0.35, out)); };
const sounds = {
  spit: t => { rude(t, R(.07, .13), R(130, 220), .16, R(700, 1100)); osc('sine', 500, 900, t, .06, env(t, .003, .1, .07)); },
  pop: t => { osc('sine', R(500, 700), 1500, t, .05, env(t, .002, .22, .06)); noise(t, .03, 'highpass', 3000, 3000, .08); },
  drip: t => { osc('sine', 700, 1500, t, .07, env(t, .003, .16, .09)); },
  collect: t => { osc('sine', 600, 1300, t, .08, env(t, .003, .25, .1)); osc('sine', 900, 1900, t + .07, .08, env(t + .07, .003, .2, .1)); },
  lemon: t => { voice(t, .5, 300, 620, [[900, 400], [1900, 2300]], .5); for (let i = 0; i < 7; i++) osc('sine', 600 + i * 130, 1200 + i * 160, t + .15 + i * .05, .07, env(t + .15 + i * .05, .003, .14, .09)); },
  place: t => { osc('sine', 180, 420, t, .09, env(t, .004, .35, .12)); noise(t, .07, 'lowpass', 700, 200, .25); },
  puff: t => noise(t, .3, 'bandpass', 1500, 400, .3, 1), flick: t => { noise(t, .1, 'bandpass', 900, 3200, .35, 2); osc('triangle', 900, 1900, t, .09, env(t, .003, .16, .1)); },
  nope: t => osc('square', 150, 110, t, .14, env(t, .005, .1, .14)), click: t => osc('triangle', 520, 700, t, .05, env(t, .003, .25, .07)),
  beam: t => { for (const f of [220, 331, 441]) osc('sawtooth', f, f * 2.6, t, .3, env(t, .01, .09, .32)); osc('sine', 1800, 700, t, .28, env(t, .01, .12, .3)); },
  jet: t => { noise(t, .45, 'bandpass', 1300, 2600, .5, .8); noise(t, .3, 'lowpass', 700, 300, .3); },
  hello: t => { const f = R(110, 230); voice(t, R(.35, .6), f, f * R(.8, 1.3), [[R(500, 800), R(350, 700)], [R(900, 1400), R(800, 1800)], [2500, 2300]], .4); },
  yelp: t => { const f = R(260, 380); voice(t, .35, f, f * 1.9, [[800, 500], [1500, 1900]], .4); },
  squish: t => { rude(t, .16, R(150, 230), .3, 1200); noise(t, .1, 'lowpass', 1400, 300, .3); }, splat: t => { noise(t, .16, 'lowpass', 1800, 200, .45); rude(t + .04, .16, 90, .2); },
  crunch: t => { for (let i = 0; i < 7; i++) noise(t + i * .022, .04, 'bandpass', R(1200, 4200), 900, .26, 2); osc('triangle', 300, 70, t, .16, env(t, .004, .22, .17)); },
  melt: t => { noise(t, .4, 'bandpass', 2400, 400, .3, 1); osc('sine', 700, 140, t, .4, env(t, .01, .2, .4)); },
  rush: t => { for (let i = 0; i < 9; i++) osc('square', 300 + i * 90, 380 + i * 110, t + i * .045, .05, env(t + i * .045, .003, .07, .06)); voice(t + .1, .7, 320, 880, [[800, 1000], [1600, 2200]], .4); },
  snore: t => { rude(t, .5, 70, .3, 420); osc('sine', 700, 1100, t + .55, .35, env(t + .55, .05, .06, .35)); }, sparkle: t => [1568, 1976, 2349, 3136].forEach((f, i) => bell(t + i * .06, f, .1, .5)),
  throw: t => noise(t, .22, 'bandpass', 500, 1700, .9, 1.4), squeak: t => { osc('triangle', 900, 1700, t, .12, env(t, .01, .2, .13)); osc('triangle', 1700, 1000, t + .13, .16, env(t + .13, .01, .18, .17)); },
  boing: t => { const o = osc('triangle', 160, 520, t, .45, env(t, .005, .35, .5)); const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = 22; lg.gain.value = 60; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + .5); },
  bonk: t => { osc('sine', 420, 90, t, .12, env(t, .002, .45, .16)); noise(t, .05, 'lowpass', 1200, 300, .3); }, bonkbig: t => { osc('sine', 520, 60, t, .22, env(t, .002, .8, .28)); noise(t, .08, 'lowpass', 1800, 300, .5); [1047, 1319, 1568].forEach((f, i) => bell(t + .06 + i * .05, f, .12, .5)); },
  gumbub: t => { osc('sine', 160, 700, t, .55, env(t, .05, .28, .55)); rude(t, .3, 120, .15, 900); }, wings: t => { for (let i = 0; i < 6; i++) noise(t + i * .05, .04, 'bandpass', 900, 600, .16, 1); }, coin: t => { bell(t, 1976, .15, .2); bell(t + .07, 2637, .16, .5); },
  slurp: t => { noise(t, .5, 'bandpass', 700, 2600, .22, 5); voice(t + .55, .5, 210, 130, [[600, 450], [1000, 800]], .35); },
  dentist: t => { const o = osc('sawtooth', 700, 1500, t, 1.1, env(t, .1, .1, 1.1)); const l = ac.createOscillator(), g = ac.createGain(); l.frequency.value = 55; g.gain.value = 120; l.connect(g); g.connect(o.frequency); l.start(t); l.stop(t + 1.2); for (let i = 0; i < 3; i++) voice(t + .1 * i, .9, 300 + i * 90, 700 + i * 130, [[850, 900], [1500, 1800]], .22); },
  burp: t => { rude(t, .55, 92, .55, 620); voice(t, .5, 95, 60, [[500, 700], [900, 1100]], .4); }, bowl: t => { for (let i = 0; i < 10; i++) noise(t + i * .08, .08, 'lowpass', 460, 170, .45); [0, .03, .07, .1].forEach(d => noise(t + .8 + d, .1, 'bandpass', R(900, 1600), 700, .4, 3)); },
  boom: t => { noise(t, .7, 'lowpass', 2600, 60, .85); osc('sine', 150, 32, t, .55, env(t, .004, .85, .6)); }, roar: t => { voice(t, 1.1, 95, 58, [[620, 380], [980, 700], [2300, 2000]], .9); rude(t, 1, 60, .35, 500); },
  alarm: t => { for (let i = 0; i < 4; i++) { osc('square', 440, 660, t + i * .32, .15, env(t + i * .32, .01, .1, .16)); osc('square', 660, 440, t + i * .32 + .16, .15, env(t + i * .32 + .16, .01, .1, .16)); } },
  freeze: t => { [2093, 2637, 3136, 3951].forEach((f, i) => bell(t + i * .04, f, .12, .35)); noise(t, .2, 'highpass', 4000, 7000, .14); }, stab: t => { osc('triangle', 1500, 700, t, .05, env(t, .002, .22, .06)); noise(t, .04, 'bandpass', 3500, 2000, .2, 3); },
  slurpbig: t => { noise(t, .55, 'bandpass', 350, 2400, .6, 4); osc('sawtooth', 90, 300, t, .5, env(t, .05, .12, .5)); osc('sine', 900, 1700, t + .55, .07, env(t + .55, .003, .3, .1)); }, ding: t => bell(t, 1760, .22, .8),
  brush: t => { noise(t, .09, 'bandpass', 2600, 1900, .2, 1.5); }, flosss: t => osc('triangle', 1900, 2300, t, .05, env(t, .01, .05, .05)), pour: t => { osc('sine', R(380, 620), R(500, 900), t, .08, env(t, .01, .12, .09)); }, swish: t => { noise(t, .22, 'bandpass', 500, 1500, .5, 2); rude(t, .12, 150, .12, 800); },
  ptooo: t => { rude(t, .14, 170, .35, 1500); noise(t + .08, .3, 'bandpass', 1800, 700, .4, 1); }, grade: t => { noise(t, .06, 'lowpass', 900, 200, .7); [659, 784, 988, 1319].forEach((f, i) => bell(t + .25 + i * .1, f, .2, .7)); },
  win: t => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => bell(t + i * .13, f, .25, .7)),
  lose: t => { [392, 370, 349, 330].forEach((f, i) => { const l = ac.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = 900; l.connect(env(t + i * .32, .03, .25, i === 3 ? .9 : .28)); osc('sawtooth', f, f * (i === 3 ? .8 : .98), t + i * .32, i === 3 ? .9 : .28, l); }); rude(t + 2.3, .35, 80, .4); },
};
export const soundNames = Object.keys(sounds);
const lastPlayed = {};
export function play(name, gap = 0.05, at) {
  if (!ac || (at === undefined && (ac.state !== 'running' || muted))) return;
  const t = at ?? ac.currentTime + 0.005; if (at === undefined && t - (lastPlayed[name] ?? -9) < gap) return;
  lastPlayed[name] = t; sounds[name](t);
}
// A bouncy tuba-and-bubbles march, written for this game. mood 0: menu, 1: fight, 2: Sugar Storm
export function setMood(m) { mood = m; }
const N = n => 440 * 2 ** ((n - 69) / 12);
const ROOT = [48, 48, 53, 55, 45, 50, 55, 48], KIND = [4, 4, 4, 4, 3, 3, 4, 4];
const TUNE = [72, 0, 76, 79, 0, 76, 77, 0, 79, 0, 81, 79, 76, 0, 0, 0, 77, 0, 81, 84, 0, 81, 79, 0, 74, 0, 79, 83, 0, 79, 0, 0, 76, 0, 72, 69, 0, 72, 76, 0, 77, 0, 74, 69, 74, 0, 77, 0, 79, 78, 79, 0, 74, 0, 71, 0, 72, 0, 67, 0, 72, 0, 0, 0];
export function schedule(until) {
  const len = [.17, .155, .125][mood];
  while (nextNote < until) {
    const t = nextNote, i = beat % 64, bar = Math.floor(i / 8), q = i % 8, r = ROOT[bar], pass = Math.floor(beat / 64) % 4, n = TUNE[i];
    if (q === 0 || q === 4) { const f = N(q ? r - 5 : r - 12); osc('triangle', f, f * .97, t, .16, env(t, .01, .5, .17, musicBus)); osc('square', f, f, t, .1, env(t, .01, .05, .1, musicBus)); }
    if (q === 2 || q === 6) for (const k of [KIND[bar], 7]) osc('triangle', N(r + 12 + k), N(r + 12 + k), t, .07, env(t, .004, .12, .09, musicBus));
    if (n && (pass !== 3 || mood)) { const f = N(n + (pass === 2 ? 12 : 0)); osc('sine', f * .8, f, t, .04, env(t, .004, .2, .2, musicBus)); osc('sine', f, f, t + .03, .16, env(t + .02, .01, .24, .18, musicBus)); if (pass % 2) osc('square', f / 2, f / 2, t, .1, env(t, .005, .035, .12, musicBus)); }
    if (mood) { if (q % 4 === 0) osc('sine', 130, 48, t, .1, env(t, .002, .35, .12, musicBus)); if (q % 4 === 2) noise(t, .05, 'bandpass', 2200, 1600, .09, 1); }
    if (mood === 2) noise(t, .025, 'highpass', 7500, 7500, q % 2 ? .03 : .06);
    nextNote += len; beat++;
  }
}
export function resetClock(t = 0) { nextNote = t; beat = 0; }
export function catchUp() { if (ac && nextNote < ac.currentTime) nextNote = ac.currentTime + 0.05; }
