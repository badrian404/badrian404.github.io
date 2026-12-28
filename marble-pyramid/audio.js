// MUSIC and SOUNDS, all made in code. The tune is an upbeat folk melody over an electronic groove.
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
const BPM = 116, STEP = 60 / BPM / 4;
// chords as [bass, three notes]; one per bar
const Em = [40, 64, 67, 71], C = [36, 64, 67, 72], G = [43, 62, 67, 71], D = [38, 62, 66, 69], Am = [45, 64, 69, 72], B7 = [35, 63, 66, 69];
const A = {
  chords: [Em, C, G, D, Em, C, Am, D],
  tune: [[76, 0, 79, 83, 0, 81, 79, 78], [79, 0, 76, 0, 72, 74, 76, 0], [74, 0, 79, 83, 0, 81, 79, 81], [78, 0, 74, 0, 78, 81, 78, 0],
    [76, 0, 79, 83, 0, 81, 79, 78], [79, 0, 83, 0, 84, 83, 79, 0], [81, 0, 84, 81, 0, 79, 76, 72], [74, 78, 81, 0, 78, 0, 74, 0]],
};
const B = {
  chords: [C, D, Em, G, C, D, B7, B7],
  tune: [[88, 0, 0, 84, 79, 0, 76, 0], [86, 0, 0, 81, 78, 0, 74, 0], [83, 0, 83, 81, 79, 0, 76, 0], [83, 0, 79, 0, 74, 79, 83, 0],
    [84, 0, 0, 79, 76, 0, 79, 0], [81, 0, 0, 78, 74, 0, 78, 0], [83, 0, 78, 0, 75, 78, 83, 0], [87, 0, 83, 0, 78, 0, 75, 0]],
};
// eight-bar parts: lead, arpeggio, drums (0 none, 1 light, 2 full)
const SONG = [[A, 0, 1, 1], [A, 1, 0, 2], [B, 1, 1, 2], [A, 1, 1, 2], [B, 0, 1, 1], [A, 2, 1, 2], [B, 2, 1, 2]];

export class Audio {
  constructor() { this.musicOn = true; this.sfxOn = true; this.energy = 0; }
  /** Browsers only allow sound after a tap, so this is called from the first one. */
  start(ctx) {
    if (this.ctx) { if (this.ctx.state === "suspended" && !document.hidden) this.ctx.resume(); return; }
    const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!ctx && !AC) return;
    const c = (this.ctx = ctx || new AC());
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5; comp.connect(c.destination);
    this.master = c.createGain(); this.master.gain.value = 0.8; this.master.connect(comp);
    this.music = c.createGain(); this.music.gain.value = this.musicOn ? 1 : 0; this.music.connect(this.master);
    this.sfx = c.createGain(); this.sfx.gain.value = this.sfxOn ? 1.4 : 0; this.sfx.connect(this.master);
    this.echo = c.createDelay(1); this.echo.delayTime.value = STEP * 3;
    const fb = c.createGain(), wet = c.createGain(), lp = c.createBiquadFilter();
    fb.gain.value = 0.36; wet.gain.value = 0.5; lp.frequency.value = 3200;
    this.echo.connect(lp); lp.connect(fb); fb.connect(this.echo); lp.connect(wet); wet.connect(this.master);
    this.musicEcho = c.createGain(); this.musicEcho.gain.value = this.musicOn ? 1 : 0; this.musicEcho.connect(this.echo);
    this.sfxEcho = c.createGain(); this.sfxEcho.gain.value = this.sfxOn ? 1 : 0; this.sfxEcho.connect(this.echo);
    const nb = (this.noiseBuf = c.createBuffer(1, c.sampleRate, c.sampleRate)), d = nb.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    this.step = 0; this.at = c.currentTime + 0.1;
    if (!ctx) {
      setInterval(() => this.tick(), 50);
      document.addEventListener("visibilitychange", () => (document.hidden ? c.suspend() : c.resume()));
    }
  }
  setMusic(on) { this.musicOn = on; if (this.ctx) for (const [g, v] of [[this.music, 1], [this.musicEcho, 1]]) g.gain.setTargetAtTime(on ? v : 0, this.ctx.currentTime, 0.08); }
  setSfx(on) { this.sfxOn = on; if (this.ctx) for (const [g, v] of [[this.sfx, 1.4], [this.sfxEcho, 1]]) g.gain.setTargetAtTime(on ? v : 0, this.ctx.currentTime, 0.02); }

  tick(until = this.ctx.currentTime + 0.18) {
    if (this.ctx.state === "suspended") return;
    if (this.at < this.ctx.currentTime - 0.3) this.at = this.ctx.currentTime + 0.05;
    while (this.at < until) {
      if (this.musicOn) this.play(this.step, this.at + (this.step % 2 ? STEP * 0.16 : 0));
      this.at += STEP; this.step = (this.step + 1) % (SONG.length * 128);
    }
  }
  play(step, t) {
    const [part, lead, arp, drums] = SONG[Math.floor(step / 128)], bar = Math.floor(step / 16) % 8, s = step % 16;
    const [bass, ...ch] = part.chords[bar], m = this.music;
    if (s === 0) for (const n of ch) this.tone(m, "sawtooth", hz(n - 12), t, STEP * 17, 0.028, { attack: 0.25, cut: 700 + this.energy * 900 });
    if ([0, 3, 6, 10, 12].includes(s)) this.tone(m, "sawtooth", hz(bass + (s === 6 ? 12 : 0)), t, STEP * 2.2, 0.17, { cut: 420 + this.energy * 500 });
    if (drums && (s % 8 === 0 || (drums > 1 && (s === 4 || s === 12)))) this.kick(m, t);
    if (drums > 1 && (s === 4 || s === 12)) this.noise(m, t, 0.13, 0.2, 1700, "bandpass");
    if (drums && s % 2 === 0) this.noise(m, t, s % 4 === 2 ? 0.08 : 0.025, s % 4 === 2 ? 0.09 : 0.055, 8000, "highpass");
    if (drums > 1 && bar === 7 && s >= 12) this.noise(m, t, 0.07, 0.1, 1200 + s * 90, "bandpass");
    if (arp && s % 2 === 0) this.tone(m, "triangle", hz(ch[(s / 2 + bar) % 3] + 12), t, 0.16, 0.055 + this.energy * 0.03, { echo: 0.25 });
    if (lead && s % 2 === 0) {
      const n = part.tune[bar][s / 2];
      if (n) this.pluck(m, n, t, 0.17);
      if (n && lead > 1) this.pluck(m, n - 12, t, 0.08);
    }
  }
  tone(out, type, f, t, dur, vol, { attack = 0.005, cut, echo, to } = {}) {
    if (!vol) return;
    const c = this.ctx, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(dur, attack + 0.02));
    if (cut) { const f2 = c.createBiquadFilter(); f2.frequency.value = cut; f2.Q.value = 2; o.connect(f2); f2.connect(g); } else o.connect(g);
    g.connect(out);
    if (echo) { const e = c.createGain(); e.gain.value = echo; g.connect(e); e.connect(out === this.sfx ? this.sfxEcho : this.musicEcho); }
    o.start(t); o.stop(t + dur + 0.05);
  }
  pluck(out, n, t, vol) { this.tone(out, "square", hz(n), t, 0.26, vol * 0.33, { cut: 2600, echo: 0.3 }); this.tone(out, "triangle", hz(n), t, 0.34, vol, { echo: 0.3 }); }
  kick(out, t) { this.tone(out, "sine", 150, t, 0.2, 0.42, { to: 42, attack: 0.002 }); }
  noise(out, t, vol, dur, f, type) {
    const c = this.ctx, b = c.createBufferSource(), g = c.createGain(), q = c.createBiquadFilter();
    b.buffer = this.noiseBuf; q.type = type; q.frequency.value = f; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    b.connect(q); q.connect(g); g.connect(out); b.start(t, Math.random() * 0.7, dur + 0.02);
  }

  // Glass marbles ring at a few unrelated pitches at once.
  glass(f, vol, delay = 0) { if (!this.ctx) return; const t = this.ctx.currentTime + delay; [[1, 1], [2.76, 0.5], [5.4, 0.22]].forEach(([k, v]) => this.tone(this.sfx, "sine", f * k, t, 0.34 / Math.sqrt(k), vol * v, { attack: 0.001, echo: 0.2 })); this.noise(this.sfx, t, vol * 0.5, 0.03, 5000, "highpass"); }
  run(notes, gap, vol, type = "triangle") { if (!this.ctx) return; notes.forEach((n, i) => this.tone(this.sfx, type, hz(n), this.ctx.currentTime + i * gap, 0.5, vol, { echo: 0.4 })); }
  throwDie() { if (this.ctx) this.noise(this.sfx, this.ctx.currentTime, 0.14, 0.3, 900, "bandpass"); }
  knock(v) { this.glass(900 + Math.random() * 260, 0.22 * v); if (this.ctx) this.tone(this.sfx, "sine", 210, this.ctx.currentTime, 0.12, 0.4 * v, { to: 90, attack: 0.001 }); }
  land(v) { this.knock(0.6); this.run([64, 67, 71, 76, 79, 83].slice(0, v), 0.045, 0.13); }
  drop(level) { this.glass(hz([76, 78, 79, 83, 86, 88, 90, 91, 95, 98][level] - 5), 0.2); }
  tap() { this.glass(1500, 0.05); }
  square(k) { this.run([76, 79, 83, 88].map((n) => n + (k - 1) * 2), 0.07, 0.16); }
  bonus() { this.run([79, 83, 86, 91, 95, 98], 0.05, 0.13, "square"); }
  level() { this.run([64, 71, 76, 79, 83], 0.06, 0.14, "sawtooth"); }
  undo() { if (!this.ctx) return; const t = this.ctx.currentTime; this.tone(this.sfx, "triangle", 900, t, 0.22, 0.25, { to: 260 }); }
  win() { this.run([64, 67, 71, 76, 79, 83, 88, 91, 95], 0.09, 0.17); this.run([76, 79, 83], 0, 0.1, "sawtooth"); }
}
