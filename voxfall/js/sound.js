// All sound is synthesised, so there is nothing to download and nothing to license.
const hz = (n) => 440 * 2 ** ((n - 69) / 12);
// One groove per district: root note, scale steps, bass line, lead line (null = rest)
const SONGS = [
  { root: 33, bpm: 92, bass: [0, 0, null, 0, 3, null, 0, null, 5, 5, null, 5, 3, null, -2, null], lead: [12, null, 15, 19, null, 17, 15, null, 12, null, 10, 12, null, 15, null, null] },
  { root: 31, bpm: 98, bass: [0, null, 0, null, 0, 7, null, 5, 0, null, 0, null, 3, null, 2, null], lead: [19, 15, null, 12, null, null, 14, 15, 19, null, 22, null, 20, 19, null, null] },
  { root: 34, bpm: 104, bass: [0, 0, 1, null, 0, 0, null, 8, 7, 7, null, 7, 1, null, 0, null], lead: [12, 13, null, 12, 8, null, 7, null, 12, 13, null, 16, 13, null, 12, null] },
  { root: 29, bpm: 110, bass: [0, null, 12, null, 0, null, 10, 12, 3, null, 15, null, 5, null, 17, 15], lead: [24, null, 22, 19, null, 17, null, 19, 22, null, 19, 17, null, 15, null, 12] },
  { root: 36, bpm: 116, bass: [0, 0, 7, null, 4, null, 7, null, -3, -3, 4, null, 5, null, 7, null], lead: [16, 19, null, 24, null, 23, 19, null, 21, null, 19, 16, null, 14, 16, null] },
];

export class Sound {
  constructor() { this.vol = { music: 0.6, fx: 0.8 }; this.song = 0; this.level = 1; this.duck = 1; this.playing = false; this.step = 0; }
  ctx() {
    if (!this.c) {
      const C = window.AudioContext || window.webkitAudioContext;
      const c = (this.c = new C({ latencyHint: 'interactive' }));
      this.out = c.createDynamicsCompressor(); this.out.connect(c.destination);
      this.music = c.createGain(); this.music.gain.value = 0; this.music.connect(this.out);
      this.fx = c.createGain(); this.fx.gain.value = this.vol.fx; this.fx.connect(this.out);
      const n = (this.noise = c.createBuffer(1, c.sampleRate, c.sampleRate)).getChannelData(0);
      for (let i = 0; i < n.length; i++) n[i] = Math.random() * 2 - 1;
    }
    return this.c;
  }
  unlock() { const c = this.ctx(); if (c.state !== 'running') c.resume().catch(() => {}); }
  setVol(music, fx) { this.vol = { music, fx }; if (this.c) { this.fx.gain.value = fx; this.mix(); } }
  // Music steps back when the mic is open, and further back while someone is talking.
  setDuck(v) { if (v !== this.duck) { this.duck = v; this.mix(); } }
  mix() { if (this.c) this.music.gain.setTargetAtTime(this.playing ? this.vol.music * 0.5 * this.duck : 0, this.c.currentTime, 0.08); }

  play(song, level) {
    this.song = song; this.level = level;
    if (this.playing || !this.c) { this.mix(); return; }
    this.playing = true; this.at = this.c.currentTime + 0.08; this.mix();
    this.timer = setInterval(() => this.pump(), 50);
  }
  halt() { this.playing = false; clearInterval(this.timer); this.mix(); }
  pump() {
    const c = this.c;
    if (this.at < c.currentTime - 0.3) this.at = c.currentTime + 0.05;
    while (this.at < c.currentTime + 0.18) {
      const s = SONGS[this.song], len = 15 / (s.bpm + Math.min(this.level, 16) * 1.6), i = this.step % 16, t = this.at, bar = (this.step >> 4) % 8;
      if (i % 4 === 0) this.kick(t);
      if (i % 8 === 4) this.hiss(t, 0.16, 0.3, 1500, this.music);
      if (i % 2 === 1 || this.level > 4) this.hiss(t, 0.03, i % 4 === 2 ? 0.12 : 0.06, 8000, this.music);
      const b = s.bass[i];
      if (b !== null) this.tone(hz(s.root + b), t, len * 1.6, { type: 'sawtooth', g: 0.26, cut: 320 + bar * 60, to: this.music });
      const l = s.lead[i];
      if (l !== null && bar > 1) this.tone(hz(s.root + 24 + l), t, len * 2.2, { type: 'square', g: 0.055, cut: 1800, to: this.music });
      if (i === 0 && bar % 2 === 0) for (const k of [0, 7, 15]) this.tone(hz(s.root + 12 + k), t, len * 30, { type: 'sawtooth', g: 0.035, cut: 700, a: 0.5, to: this.music });
      this.at += len; this.step++;
    }
  }
  tone(f, t, d, { type = 'square', g = 0.2, cut = 4000, a = 0.004, slide = 0, to } = {}) {
    const c = this.c, o = c.createOscillator(), v = c.createGain(), l = c.createBiquadFilter();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d);
    l.type = 'lowpass'; l.frequency.value = cut;
    v.gain.setValueAtTime(0.0001, t); v.gain.linearRampToValueAtTime(g, t + a); v.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(l).connect(v).connect(to || this.fx); o.start(t); o.stop(t + d + 0.02);
  }
  kick(t) { this.tone(130, t, 0.2, { type: 'sine', g: 0.55, slide: 42, to: this.music }); }
  hiss(t, d, g, f, to) {
    const c = this.c, s = c.createBufferSource(), v = c.createGain(), l = c.createBiquadFilter();
    s.buffer = this.noise; l.type = 'bandpass'; l.frequency.value = f; l.Q.value = 0.7;
    v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(0.0001, t + d);
    s.connect(l).connect(v).connect(to || this.fx); s.start(t, Math.random() * 0.5, d + 0.02);
  }
  arp(notes, gap = 0.06, o = {}) { const t = this.c.currentTime; notes.forEach((n, i) => this.tone(hz(n), t + i * gap, 0.22, { g: 0.14, cut: 3500, ...o })); }

  fxPlay(name, d = {}) {
    if (!this.c || this.c.state !== 'running' || !this.vol.fx) return;
    const t = this.c.currentTime;
    switch (name) {
      case 'move': this.tone(520, t, 0.03, { g: 0.05 }); break;
      case 'rotate': this.tone(440, t, 0.06, { g: 0.07, slide: 700 }); break;
      case 'beam': this.tone(280, t, 0.2, { type: 'sawtooth', g: 0.11, slide: 1100, cut: 2600 }); this.hiss(t, 0.16, 0.1, 3000); break;
      case 'lock': this.tone(150, t, 0.1, { type: 'triangle', g: 0.35, slide: 60 }); break;
      case 'slam': this.tone(180, t, 0.2, { type: 'triangle', g: 0.6, slide: 38 }); this.hiss(t, 0.12, 0.25, 600); break;
      case 'clear': { const r = 60 + Math.min(d.combo || 0, 8) * 2; this.arp([[0, 7], [0, 4, 7], [0, 4, 7, 12], [0, 7, 12, 16, 19, 24]][d.n - 1].map((k) => r + k)); this.hiss(t, 0.35, 0.22, 2500); break; }
      case 'quad': this.tone(70, t, 0.9, { type: 'sawtooth', g: 0.4, slide: 30, cut: 500 }); this.hiss(t, 0.8, 0.4, 900); break;
      case 'flow': this.tone(hz(76 + Math.min(d.n, 12)), t, 0.14, { type: 'sine', g: 0.14 }); break;
      case 'perk': this.arp([72, 76, 79, 84, 88], 0.05, { type: 'triangle', g: 0.2 }); break;
      case 'buster': this.tone(90, t, 0.7, { type: 'sawtooth', g: 0.4, slide: 900, cut: 2400 }); this.hiss(t, 0.7, 0.4, 1200); break;
      case 'laser': this.tone(1800, t, 0.5, { type: 'sawtooth', g: 0.25, slide: 110, cut: 6000 }); break;
      case 'boom': this.tone(110, t, 0.7, { type: 'sine', g: 0.9, slide: 26 }); this.hiss(t, 0.6, 0.6, 400); break;
      case 'freeze': this.arp([96, 91, 88, 84, 79], 0.07, { type: 'sine', g: 0.16 }); break;
      case 'morph': this.tone(200, t, 0.35, { g: 0.18, slide: 1600 }); break;
      case 'bomb': this.arp([60, 60, 60], 0.09, { g: 0.16 }); break;
      case 'level': this.arp([60, 64, 67, 72, 76, 79, 84], 0.07, { type: 'sawtooth', g: 0.16 }); break;
      case 'no': this.tone(160, t, 0.12, { g: 0.12, slide: 110 }); break;
      case 'hold': this.arp([67, 74], 0.05, { g: 0.1 }); break;
      case 'over': this.arp([60, 57, 53, 48, 41], 0.16, { type: 'sawtooth', g: 0.2, cut: 1200 }); break;
      case 'ok': this.arp([72, 79], 0.07, { type: 'triangle', g: 0.2 }); break;
    }
  }
}
