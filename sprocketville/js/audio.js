// All sound is synthesized with WebAudio: friendly blips, crunches, roars and a dreamy music loop.
import { G } from './state.js';

let ac = null, master, sfxG, musG, noiseBuf;
const last = {};

export function audioInit() {
  if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ac = new AC();
  master = ac.createGain(); master.gain.value = 0.8; master.connect(ac.destination);
  const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 6;
  sfxG = ac.createGain(); sfxG.gain.value = G.settings.sfx ? 1 : 0; sfxG.connect(comp); comp.connect(master);
  musG = ac.createGain(); musG.gain.value = G.settings.music ? 0.16 : 0;
  const dl = ac.createDelay(1); dl.delayTime.value = 0.42;
  const fb = ac.createGain(); fb.gain.value = 0.38;
  const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1800;
  musG.connect(master); musG.connect(dl); dl.connect(lp); lp.connect(fb); fb.connect(dl); lp.connect(master);
  noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
  const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  startMusic();
}
export function setSfx(on) { G.settings.sfx = on; if (sfxG) sfxG.gain.value = on ? 1 : 0; }
export function setMusic(on) { G.settings.music = on; if (musG) musG.gain.setTargetAtTime(on ? 0.16 : 0, ac.currentTime, 0.3); }

function tone(f, dur, o = {}) {
  if (!ac) return;
  const t = ac.currentTime + (o.at || 0);
  const osc = ac.createOscillator(), g = ac.createGain();
  osc.type = o.type || 'sine';
  osc.frequency.setValueAtTime(f, t);
  if (o.slide) osc.frequency.exponentialRampToValueAtTime(o.slide, t + dur);
  const vol = o.vol === undefined ? 0.2 : o.vol;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + (o.a || 0.006));
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  let node = osc;
  if (o.vib) {
    const l = ac.createOscillator(), lg = ac.createGain();
    l.frequency.value = o.vib[0]; lg.gain.value = o.vib[1]; l.connect(lg); lg.connect(osc.frequency); l.start(t); l.stop(t + dur + 0.05);
  }
  if (o.lp) { const f2 = ac.createBiquadFilter(); f2.type = 'lowpass'; f2.frequency.value = o.lp; node.connect(f2); node = f2; }
  node.connect(g); g.connect(o.dest || sfxG);
  osc.start(t); osc.stop(t + dur + 0.05);
}
function noise(dur, o = {}) {
  if (!ac) return null;
  const t = ac.currentTime + (o.at || 0);
  const src = ac.createBufferSource(); src.buffer = noiseBuf; src.loop = !!o.loop;
  const f = ac.createBiquadFilter(); f.type = o.type || 'lowpass'; f.frequency.setValueAtTime(o.f || 1000, t); f.Q.value = o.q || 1;
  if (o.f2) f.frequency.exponentialRampToValueAtTime(o.f2, t + dur);
  const g = ac.createGain(); const vol = o.vol === undefined ? 0.2 : o.vol;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + (o.a || 0.005));
  if (!o.loop) g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f); f.connect(g); g.connect(o.dest || sfxG);
  src.start(t, Math.random() * 1.5); if (!o.loop) src.stop(t + dur + 0.05);
  return { src, g, f };
}
const thr = (k, ms) => { const n = performance.now(); if (last[k] && n - last[k] < ms) return false; last[k] = n; return true; };

export const SFX = {
  click() { tone(880, 0.05, { type: 'square', vol: 0.05 }); },
  tab() { tone(660, 0.05, { type: 'triangle', vol: 0.08 }); tone(990, 0.06, { type: 'triangle', vol: 0.06, at: 0.04 }); },
  place() { if (!thr('place', 40)) return; noise(0.06, { type: 'bandpass', f: 1800, q: 2, vol: 0.25 }); tone(240, 0.09, { type: 'triangle', vol: 0.18 }); },
  zone() { if (!thr('zone', 40)) return; tone(520, 0.1, { type: 'triangle', vol: 0.1, slide: 780 }); },
  built() { if (!thr('built', 120)) return; tone(784, 0.12, { type: 'triangle', vol: 0.12 }); tone(1175, 0.22, { type: 'triangle', vol: 0.1, at: 0.09 }); },
  levelup() { if (!thr('lvl', 150)) return; [660, 880, 1320].forEach((f, i) => tone(f, 0.14, { type: 'triangle', vol: 0.09, at: i * 0.07 })); },
  hammer() { if (!thr('ham', 140)) return; noise(0.03, { type: 'highpass', f: 2500, vol: 0.12 }); tone(1300 + Math.random() * 400, 0.03, { type: 'square', vol: 0.04 }); },
  demolish() {
    if (!thr('demo', 90)) return;
    noise(0.6, { f: 900, f2: 120, vol: 0.45 }); tone(110, 0.35, { slide: 40, vol: 0.35 });
    for (let k = 0; k < 5; k++) noise(0.05, { type: 'bandpass', f: 600 + Math.random() * 1200, q: 3, vol: 0.18, at: 0.1 + Math.random() * 0.4 });
  },
  undo() { if (!thr('undo', 120)) return; tone(880, 0.09, { type: 'triangle', vol: 0.1, slide: 520 }); tone(660, 0.12, { type: 'triangle', vol: 0.08, slide: 390, at: 0.08 }); noise(0.18, { type: 'bandpass', f: 2000, f2: 700, q: 1, vol: 0.06 }); },
  yay() { if (!thr('yay', 400)) return; [784, 988, 1319].forEach((f, i) => tone(f, 0.12, { type: 'triangle', vol: 0.07, at: i * 0.06 })); },
  aww() { if (!thr('aww', 400)) return; tone(520, 0.45, { type: 'triangle', vol: 0.09, slide: 300, vib: [6, 12] }); tone(390, 0.5, { type: 'sine', vol: 0.05, slide: 240, at: 0.05 }); },
  chime() { if (!thr('chime', 1500)) return; [659, 523, 587, 392].forEach((f, i) => tone(f, 0.5, { type: 'triangle', vol: 0.08, at: i * 0.28 })); },
  coin() { if (!thr('coin', 80)) return; tone(988, 0.08, { type: 'square', vol: 0.06 }); tone(1318, 0.22, { type: 'square', vol: 0.06, at: 0.07 }); },
  error() { tone(200, 0.12, { type: 'square', vol: 0.08 }); tone(150, 0.18, { type: 'square', vol: 0.08, at: 0.11 }); },
  fanfare() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => { tone(f, 0.22, { type: 'triangle', vol: 0.12, at: i * 0.12 }); tone(f / 2, 0.22, { type: 'square', vol: 0.03, at: i * 0.12 }); }); noise(1.2, { type: 'bandpass', f: 1500, q: 0.6, vol: 0.06, a: 0.3, at: 0.4 }); },
  goal() { [784, 988, 1175, 1568].forEach((f, i) => tone(f, 0.16, { type: 'triangle', vol: 0.1, at: i * 0.08 })); },
  roar() {
    if (!thr('roar', 800)) return;
    tone(190, 1.3, { type: 'sawtooth', vol: 0.18, slide: 70, vib: [9, 25], lp: 900, a: 0.08 });
    tone(285, 1.1, { type: 'sawtooth', vol: 0.08, slide: 110, vib: [7, 30], lp: 1200, a: 0.1 });
    noise(1.2, { type: 'bandpass', f: 380, q: 1.5, vol: 0.25, a: 0.08 });
    tone(520, 0.25, { type: 'square', vol: 0.05, slide: 900, at: 1.25 }); // goofy hiccup at the end
  },
  stomp() { if (!thr('stomp', 150)) return; tone(70, 0.28, { slide: 32, vol: 0.5 }); noise(0.16, { f: 320, vol: 0.25 }); },
  bonk() { if (!thr('bonk', 100)) return; tone(520, 0.12, { type: 'square', vol: 0.06, slide: 260 }); noise(0.25, { f: 1200, f2: 200, vol: 0.3 }); },
  quake() { noise(3.5, { f: 140, vol: 0.55, a: 0.3 }); tone(42, 3.4, { vol: 0.35, vib: [5, 6], a: 0.3 }); },
  ufo() { if (!thr('ufo', 1500)) return; tone(620, 2.2, { type: 'sine', vol: 0.09, vib: [6, 120], slide: 900, a: 0.2 }); tone(930, 2.2, { type: 'triangle', vol: 0.03, vib: [5, 60], a: 0.3 }); },
  beam() { if (!thr('beam', 600)) return; tone(300, 1.2, { type: 'sine', vol: 0.07, slide: 1200, a: 0.1 }); },
  fire() { if (!thr('fire', 220)) return; for (let k = 0; k < 4; k++) noise(0.03, { type: 'highpass', f: 1500 + Math.random() * 2500, vol: 0.06 + Math.random() * 0.06, at: Math.random() * 0.2 }); },
  splash() { if (!thr('splash', 250)) return; noise(0.35, { type: 'highpass', f: 1200, f2: 4000, vol: 0.14 }); },
  horn() { if (!thr('horn', 2500)) return; tone(311, 0.9, { type: 'sawtooth', vol: 0.06, lp: 1400, a: 0.05 }); tone(370, 0.9, { type: 'sawtooth', vol: 0.06, lp: 1400, a: 0.05 }); tone(466, 0.9, { type: 'sawtooth', vol: 0.04, lp: 1400, a: 0.05 }); },
  bell() { if (!thr('bell', 520)) return; tone(1420, 0.3, { type: 'triangle', vol: 0.07 }); tone(2840, 0.15, { type: 'sine', vol: 0.03 }); },
  jet() { if (!thr('jet', 4000)) return; noise(3.2, { type: 'bandpass', f: 500, f2: 2400, q: 0.8, vol: 0.2, a: 0.6 }); },
  land() { if (!thr('land', 3000)) return; noise(0.25, { type: 'bandpass', f: 2500, q: 3, vol: 0.08 }); },
  honk() { if (!thr('honk', 300)) return; tone(440, 0.1, { type: 'square', vol: 0.06, lp: 1600 }); tone(440, 0.14, { type: 'square', vol: 0.06, lp: 1600, at: 0.15 }); },
  quack() { if (!thr('quack', 250)) return; [0, 0.16].forEach((a) => { tone(720, 0.11, { type: 'sawtooth', vol: 0.08, slide: 380, lp: 1500, at: a }); }); },
  woof() { if (!thr('woof', 300)) return; tone(320, 0.1, { type: 'square', vol: 0.06, slide: 200, lp: 900 }); noise(0.08, { type: 'bandpass', f: 600, vol: 0.12 }); },
  chirp() { if (!thr('chirp', 900)) return; const b = 2600 + Math.random() * 900; tone(b, 0.05, { vol: 0.03, slide: b * 1.3 }); tone(b * 1.1, 0.05, { vol: 0.03, slide: b * 1.4, at: 0.08 }); },
  cricket() { if (!thr('cricket', 1400)) return; for (let k = 0; k < 3; k++) tone(4200, 0.03, { vol: 0.012, at: k * 0.06 }); },
  wheee() { tone(500, 0.5, { type: 'triangle', vol: 0.08, slide: 1100 }); },
  cheer() { if (!thr('cheer', 3000)) return; noise(1.6, { type: 'bandpass', f: 1400, q: 0.7, vol: 0.12, a: 0.4 }); },
  sparkle() { if (!thr('spk', 200)) return; tone(1800, 0.08, { type: 'sine', vol: 0.04 }); tone(2400, 0.1, { type: 'sine', vol: 0.03, at: 0.05 }); },
};

let wind = null;
export function windLoop(on) {
  if (!ac) return;
  if (on && !wind) { wind = noise(1, { type: 'bandpass', f: 500, q: 1.2, vol: 0.18, loop: true, a: 0.5 }); }
  else if (!on && wind) { const w = wind; wind = null; w.g.gain.setTargetAtTime(0.0001, ac.currentTime, 0.4); setTimeout(() => { try { w.src.stop(); } catch (e) {} }, 1800); }
  if (wind) wind.f.frequency.setTargetAtTime(400 + Math.random() * 500, ac.currentTime, 0.5);
}

// ---------------------------------------------------------------- music
const CHORDS = [[48, 52, 55, 59], [45, 48, 52, 55], [41, 45, 48, 52], [43, 47, 50, 55], [45, 48, 52, 57], [41, 45, 48, 53], [48, 52, 55, 60], [43, 47, 50, 53]];
const PENTA = [0, 2, 4, 7, 9];
const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
let mTime = 0, beat = 0;
function startMusic() {
  mTime = ac.currentTime + 0.3;
  setInterval(() => {
    if (!ac || ac.state !== 'running') return;
    while (mTime < ac.currentTime + 0.8) { schedBeat(mTime, beat); mTime += 0.36; beat++; }
  }, 150);
}
function schedBeat(t, b) {
  if (!G.settings.music) return;
  const bar = Math.floor(b / 8) % CHORDS.length, pos = b % 8;
  const ch = CHORDS[bar];
  const at = t - ac.currentTime;
  if (pos === 0) {
    for (const n of ch) tone(mtof(n), 2.9, { type: 'triangle', vol: 0.05, a: 0.5, dest: musG, at });
    tone(mtof(ch[0] - 12), 1.4, { type: 'sine', vol: 0.12, a: 0.02, dest: musG, at });
  }
  if (pos === 4) tone(mtof(ch[0] - 12 + 7), 1.2, { type: 'sine', vol: 0.08, dest: musG, at });
  const night = G.night || 0;
  if (Math.random() < (pos % 2 === 0 ? 0.55 : 0.25) * (1 - night * 0.4)) {
    const oct = Math.random() < 0.3 ? 84 : 72;
    const n = oct + PENTA[(Math.random() * PENTA.length) | 0];
    tone(mtof(n), 0.7, { type: 'triangle', vol: 0.06, a: 0.01, dest: musG, at });
    tone(mtof(n) * 2, 0.3, { type: 'sine', vol: 0.015, a: 0.01, dest: musG, at });
  }
}
