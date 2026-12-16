// Everything you see moving: the city, the well, the blocks and the light show.
import { COLS, ROWS, BUF, SHAPES, TYPES, FREEZE_MS } from './game.js';

export const COLOR = { I: '#ff2e88', O: '#17f0c0', T: '#ffb01f', S: '#3f8cff', Z: '#b4ff39', J: '#a95cff', L: '#ff6b3d', D: '#e9f1ff' };
// sky top, sky mid, horizon glow, far / mid / near towers, two accents
export const LOOK = [
  { sky: ['#080518', '#2b0f55', '#ff4f7b'], b: ['#3a1763', '#1d0d40', '#0b0620'], a: ['#ff2e88', '#25e6ff'], rain: '#b9a8ff' },
  { sky: ['#020d14', '#07414f', '#ff9d3c'], b: ['#0f4d5a', '#08303b', '#03141b'], a: ['#ff9d3c', '#19f0d0'], rain: '#8fe6ff' },
  { sky: ['#0d0208', '#560d22', '#ffc04a'], b: ['#6b1428', '#380a1a', '#14040b'], a: ['#ff3b4e', '#ffd057'], rain: '#ffb3a0' },
  { sky: ['#01090c', '#0a4534', '#9bff4f'], b: ['#0e5140', '#072f2a', '#021412'], a: ['#a6ff3f', '#34b6ff'], rain: '#a7ffce' },
  { sky: ['#0c0a2b', '#5a3bc4', '#ffb59a'], b: ['#5540ad', '#2c2470', '#120f36'], a: ['#ffd166', '#7af0ff'], rain: '#ffffff' },
];
const mix = (a, b, t) => {
  const p = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const A = p(a), B = p(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
};
const alpha = (c, a) => c + Math.round(Math.max(0, Math.min(1, a)) * 255).toString(16).padStart(2, '0');
const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.ceil(w)), height: Math.max(1, Math.ceil(h)) });
const R = (a, b) => a + Math.random() * (b - a);
const ease = (t) => 1 - (1 - t) ** 3;

export class View {
  constructor(el) {
    this.el = el; this.g = el.getContext('2d', { alpha: false });
    this.parts = []; this.rings = []; this.words = []; this.trails = []; this.beams = []; this.cars = []; this.drops = []; this.signs = [];
    this.tiles = new Map(); this.glows = new Map();
    this.shake = 0; this.glitch = 0; this.flare = 0; this.bolts = null; this.sweep = null; this.overT = -1;
    this.district = 0; this.calm = false; this.txt = null; // effect captions, set by main
    this.q = 1; this.slowT = 0; this.t = 0; this.fade = 0;
  }

  layout(W, H, well) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2) * this.q;
    this.dpr = dpr; this.W = Math.round(W * dpr); this.H = Math.round(H * dpr);
    this.el.width = this.W; this.el.height = this.H;
    const s = Math.floor(Math.min(well.w / COLS, well.h / (ROWS + 1.35)) * dpr);
    this.s = Math.max(6, s);
    this.x0 = Math.round((well.x + well.w / 2) * dpr - (this.s * COLS) / 2);
    this.y0 = Math.round((well.y + well.h / 2) * dpr - (this.s * (ROWS + 1.35)) / 2);
    this.tiles.clear(); this.glows.clear();
    this.bgOld = null;
    this.city();
    const n = this.calm ? 0 : Math.round(Math.min(130, (W * H) / 9000));
    this.drops = Array.from({ length: n }, () => ({ x: R(0, this.W), y: R(0, this.H), v: R(0.9, 1.7), l: R(0.02, 0.06) }));
  }
  setDistrict(d, animate) {
    if (!this.W) { this.district = d; return; } // first layout() paints it
    if (d === this.district && this.bg) return;
    this.bgOld = animate ? this.bg : null; this.fade = 1;
    this.district = d;
    this.city();
    if (animate) { this.sweep = { t: 0 }; this.glitch = 0.5; }
  }
  get look() { return LOOK[this.district]; }
  px(x) { return this.x0 + x * this.s; }
  py(y) { return this.y0 + (y - BUF) * this.s; }

  // ------------------------------------------------------------ city, painted once per district
  city() {
    const { W, H } = this, L = this.look, c = canvas(W, H), g = c.getContext('2d');
    let seed = 11 + this.district * 97;
    const r = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + ((seed % 100000) / 100000) * (b - a); };
    const u = Math.max(W, H) / 100;
    const sky = g.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, L.sky[0]); sky.addColorStop(0.5, L.sky[1]); sky.addColorStop(0.82, mix(L.sky[1], L.sky[2], 0.75)); sky.addColorStop(1, L.sky[2]);
    g.fillStyle = sky; g.fillRect(0, 0, W, H);
    // a huge low moon, half sunk behind the towers
    const mx = W * (0.2 + 0.6 * r()), my = H * 0.46, mr = Math.min(W, H) * 0.3;
    const moon = g.createLinearGradient(0, my - mr, 0, my + mr);
    moon.addColorStop(0, alpha(mix(L.a[0], '#ffffff', 0.35), 0.75)); moon.addColorStop(1, alpha(L.sky[2], 0.05));
    g.fillStyle = moon; g.beginPath(); g.arc(mx, my, mr, 0, 7); g.fill();
    this.signs = [];
    for (let k = 0; k < 3; k++) {
      const far = k === 0, near = k === 2, base = H * [0.62, 0.8, 1][k];
      let x = -u * 3;
      while (x < W + u * 3) {
        const w = u * r([3, 5, 7][k], [7, 10, 13][k]), top = H * r([0.22, 0.3, 0.42][k], [0.5, 0.62, 0.78][k]);
        const body = g.createLinearGradient(0, top, 0, H);
        body.addColorStop(0, L.b[k]); body.addColorStop(1, mix(L.b[k], L.sky[2], far ? 0.45 : near ? 0.06 : 0.22));
        g.fillStyle = body; g.fillRect(x, top, w, H - top);
        const kind = r();
        if (kind < 0.3) { g.fillRect(x + w * 0.2, top - u * 1.6, w * 0.6, u * 1.7); g.fillRect(x + w * 0.46, top - u * 5, w * 0.05 + 1, u * 5); }
        else if (kind < 0.5) { g.beginPath(); g.moveTo(x, top + 1); g.lineTo(x + w, top - u * 2.4); g.lineTo(x + w, top + 1); g.fill(); }
        // lit windows
        const ww = u * [0.28, 0.42, 0.62][k], gap = ww * 1.9, lit = [0.4, 0.34, 0.2][k];
        for (let wy = top + gap; wy < H; wy += gap * 1.15) {
          const floorLit = r() < 0.16;
          for (let wx = x + gap * 0.6; wx < x + w - ww; wx += gap) {
            if (r() > lit && !floorLit) continue;
            const hue = r();
            g.fillStyle = alpha(hue < 0.16 ? L.a[0] : hue < 0.3 ? L.a[1] : mix(L.sky[2], '#fff3d0', 0.6), r(0.16, [0.5, 0.65, 0.6][k]));
            g.fillRect(wx, wy, ww, ww * 0.62);
          }
        }
        // vertical shop signs
        if (!far && r() < 0.55) {
          const sw = u * r(0.9, 1.7), sh = u * r(6, 15), sx = x + r(0.08, 0.75) * w, sy = top + u * r(2, 14), col = r() < 0.5 ? L.a[0] : r() < 0.6 ? L.a[1] : COLOR[TYPES[Math.floor(r() * 7)]];
          this.sign(g, sx, sy, sw, sh, col, r);
          if (this.signs.length < 10 && r() < 0.5) this.signs.push({ x: sx, y: sy, w: sw, h: sh, c: col, p: r(0, 9) });
        }
        x += w + u * r(-0.6, [0.6, 1.2, 4][k]);
      }
      // smog between the layers
      const fog = g.createLinearGradient(0, base - H * 0.4, 0, base);
      fog.addColorStop(0, alpha(L.sky[2], 0)); fog.addColorStop(1, alpha(L.sky[2], [0.4, 0.24, 0.12][k]));
      g.fillStyle = fog; g.fillRect(0, base - H * 0.4, W, H * 0.4);
      if (!near) { g.fillStyle = alpha(L.sky[2], [0.4, 0.24][k]); g.fillRect(0, base, W, H - base); }
    }
    const v = g.createLinearGradient(0, 0, 0, H);
    v.addColorStop(0, '#00000055'); v.addColorStop(0.35, '#00000000'); v.addColorStop(1, '#00000070');
    g.fillStyle = v; g.fillRect(0, 0, W, H);
    this.bg = c;
    this.cars = Array.from({ length: this.calm ? 0 : 9 }, (_, i) => ({ x: R(0, W), y: H * R(0.16, 0.62), v: R(0.05, 0.13) * (i % 2 ? 1 : -1), c: i % 2 ? '#fff1c9' : L.a[0], z: R(0.5, 1.2) }));
  }
  sign(g, x, y, w, h, c, r) {
    g.save();
    g.shadowColor = c; g.shadowBlur = w * 1.6;
    g.fillStyle = alpha(c, 0.22); g.strokeStyle = c; g.lineWidth = Math.max(1, w * 0.09);
    g.fillRect(x, y, w, h); g.strokeRect(x, y, w, h);
    g.lineWidth = Math.max(1, w * 0.12); g.strokeStyle = mix(c, '#ffffff', 0.5);
    for (let k = y + w * 0.5; k < y + h - w * 0.7; k += w * 0.95) { // invented lettering: block shapes
      const type = TYPES[Math.floor(r() * 7)], cells = SHAPES[type][Math.floor(r() * 4)].cells, q = w * 0.17;
      for (const [cx, cy] of cells) g.strokeRect(x + w * 0.18 + cx * q, k + cy * q, q * 0.7, q * 0.7);
    }
    g.restore();
  }

  // ------------------------------------------------------------ blocks: one continuous neon tube per piece
  tile(type, m, dead = false) {
    const key = type + m + (dead ? 'd' : '');
    let c = this.tiles.get(key);
    if (c) return c;
    const s = this.s, o = Math.ceil(s * 0.5);
    c = canvas(s + o * 2, s + o * 2); c.o = o;
    const g = c.getContext('2d'), col = dead ? '#4b4763' : COLOR[type];
    g.translate(o, o);
    const i = s * 0.085, up = m & 1, ri = m & 2, dn = m & 4, le = m & 8, rad = s * 0.24;
    const x1 = le ? 0 : i, x2 = ri ? s : s - i, y1 = up ? 0 : i, y2 = dn ? s : s - i;
    const body = new Path2D();
    body.roundRect(x1, y1, x2 - x1, y2 - y1, [!up && !le ? rad : 0, !up && !ri ? rad : 0, !dn && !ri ? rad : 0, !dn && !le ? rad : 0]);
    g.fillStyle = mix('#0a0618', col, dead ? 0.26 : 0.58); g.fill(body);
    g.save(); g.clip(body);
    // light pools under open edges only, so joined cells read as one tube
    const lit = (x0, y0, x1, y1, c) => { const f = g.createLinearGradient(x0, y0, x1, y1); f.addColorStop(0, c); f.addColorStop(1, alpha(c.slice(0, 7), 0)); g.fillStyle = f; g.fillRect(0, 0, s, s); };
    if (!dead) { if (!up) lit(0, i, 0, s * 0.55, mix(col, '#ffffff', 0.45) + '70'); if (!dn) lit(0, s - i, 0, s * 0.5, '#0a061880'); }
    g.restore();
    // a mark per shape, so colour is never the only clue
    g.strokeStyle = g.fillStyle = alpha(dead ? '#8a86a3' : mix(col, '#ffffff', 0.7), 0.75); g.lineWidth = Math.max(1, s * 0.06); g.lineCap = 'round';
    const a = s * 0.36, b = s * 0.64, h = s / 2;
    g.beginPath();
    if (type === 'I') { g.moveTo(a, a); g.lineTo(a, b); g.moveTo(h, a); g.lineTo(h, b); g.moveTo(b, a); g.lineTo(b, b); }
    if (type === 'O') g.arc(h, h, s * 0.13, 0, 7);
    if (type === 'T') { g.moveTo(h, a); g.lineTo(b, b); g.lineTo(a, b); g.closePath(); }
    if (type === 'S') { g.moveTo(a, b); g.lineTo(b, a); }
    if (type === 'Z') { g.moveTo(a, a); g.lineTo(b, b); }
    if (type === 'J') { g.moveTo(b, a); g.lineTo(b, b); g.lineTo(a, b); }
    if (type === 'L') { g.moveTo(a, a); g.lineTo(a, b); g.lineTo(b, b); }
    if (type === 'D') { g.moveTo(h, a); g.lineTo(h, b); g.moveTo(a, h); g.lineTo(b, h); }
    g.stroke();
    // tube
    const t = new Path2D(), k = (u, v, w, z) => { t.moveTo(u, v); t.lineTo(w, z); };
    if (!up) k(le ? 0 : i + rad, i, ri ? s : s - i - rad, i);
    if (!ri) k(s - i, up ? 0 : i + rad, s - i, dn ? s : s - i - rad);
    if (!dn) k(le ? 0 : i + rad, s - i, ri ? s : s - i - rad, s - i);
    if (!le) k(i, up ? 0 : i + rad, i, dn ? s : s - i - rad);
    const arc = (cx, cy, a0) => { t.moveTo(cx + Math.cos(a0) * rad, cy + Math.sin(a0) * rad); t.arc(cx, cy, rad, a0, a0 + Math.PI / 2); };
    if (!up && !le) arc(i + rad, i + rad, Math.PI);
    if (!up && !ri) arc(s - i - rad, i + rad, -Math.PI / 2);
    if (!dn && !ri) arc(s - i - rad, s - i - rad, 0);
    if (!dn && !le) arc(i + rad, s - i - rad, Math.PI / 2);
    g.lineCap = 'butt'; g.strokeStyle = col; g.lineWidth = s * 0.13;
    if (!dead) { g.shadowColor = col; g.shadowBlur = s * 0.42; }
    g.stroke(t);
    g.shadowBlur = 0; g.strokeStyle = dead ? '#7a7594' : mix(col, '#ffffff', 0.72); g.lineWidth = Math.max(1, s * 0.05); g.stroke(t);
    this.tiles.set(key, c);
    return c;
  }
  glow(col) {
    let c = this.glows.get(col);
    if (c) return c;
    c = canvas(64, 64);
    const g = c.getContext('2d'), f = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    f.addColorStop(0, '#ffffff'); f.addColorStop(0.18, mix(col, '#ffffff', 0.4)); f.addColorStop(0.45, alpha(col, 0.4)); f.addColorStop(1, alpha(col, 0));
    g.fillStyle = f; g.fillRect(0, 0, 64, 64);
    this.glows.set(col, c);
    return c;
  }
  put(x, y, type, m, dead) { const t = this.tile(type, m, dead); this.g.drawImage(t, this.px(x) - t.o, this.py(y) - t.o); }
  piece(type, rot, x, y, a = 1) {
    const g = this.g, cells = SHAPES[type][rot].cells, has = (u, v) => cells.some((c) => c[0] === u && c[1] === v);
    g.globalAlpha = a;
    for (const [cx, cy] of cells) this.put(x + cx, y + cy, type, (has(cx, cy - 1) ? 1 : 0) | (has(cx + 1, cy) ? 2 : 0) | (has(cx, cy + 1) ? 4 : 0) | (has(cx - 1, cy) ? 8 : 0));
    g.globalAlpha = 1;
  }
  // Small previews for the side panels
  preview(el, type, dim) {
    const css = el.clientWidth || 64, dpr = Math.min(window.devicePixelRatio || 1, 2), w = Math.round(css * dpr), h = Math.round((el.clientHeight || 40) * dpr);
    if (el.width !== w || el.height !== h) { el.width = w; el.height = h; }
    const g = el.getContext('2d'); g.clearRect(0, 0, w, h);
    if (!type) return;
    const s = SHAPES[type][0], q = Math.min(w / 4.6, h / 2.7), k = q / this.s;
    g.save(); g.globalAlpha = dim ? 0.35 : 1;
    g.translate(w / 2 - (s.w * q) / 2 - s.minX * q, h / 2 - (s.h * q) / 2 - s.minY * q); g.scale(k, k);
    const has = (u, v) => s.cells.some((c) => c[0] === u && c[1] === v);
    for (const [cx, cy] of s.cells) { const t = this.tile(type, (has(cx, cy - 1) ? 1 : 0) | (has(cx + 1, cy) ? 2 : 0) | (has(cx, cy + 1) ? 4 : 0) | (has(cx - 1, cy) ? 8 : 0)); g.drawImage(t, cx * this.s - t.o, cy * this.s - t.o); }
    g.restore();
  }

  // ------------------------------------------------------------ effects
  spark(x, y, col, n, o = {}) {
    if (this.calm) n = Math.ceil(n / 4);
    const cap = this.q < 1 ? 320 : 900, v = o.v || 1;
    for (let i = 0; i < n && this.parts.length < cap; i++) {
      const a = R(0, 6.283), sp = R(0.2, 1) * v * 9;
      this.parts.push({ x: x + R(-0.4, 0.4), y: y + R(-0.4, 0.4), vx: Math.cos(a) * sp + (o.dx || 0), vy: Math.sin(a) * sp - (o.up || 2), c: col, t: -(o.delay || 0), life: R(0.35, 0.95) * (o.life || 1), z: R(0.12, 0.42) * (o.z || 1), g: o.g ?? 16, sq: Math.random() < 0.35 });
    }
  }
  ring(x, y, c, r, d = 0.5) { this.rings.push({ x, y, c, r, t: 0, d }); }
  say(text, x, y, c, size = 1, d = 1.1) {
    this.words = this.words.filter((w) => Math.abs(w.y - y) > 0.8 || w.t > 0.5 * w.d).slice(-5);
    this.words.push({ text, x, y, c, size, d, t: 0 });
  }
  kick(n) { if (!this.calm) this.shake = Math.max(this.shake, n); }

  handle(e, game) {
    const A = this.look.a;
    switch (e.t) {
      case 'beam': {
        if (!e.call && Math.abs(e.from.x - e.to.x) < 1) break;
        this.trails.push({ ...e, t: 0 });
        const s = SHAPES[e.to.type][e.to.rot];
        if (e.call) this.beams.push({ x: e.col, w: s.w, c: COLOR[e.to.type], t: 0, d: 0.45 });
        break;
      }
      case 'commit': for (const [x, y] of e.cells) this.spark(x + 0.5, y, COLOR[game.p?.type || 'I'], 2, { v: 0.4, up: 5 }); break;
      case 'lock':
        for (const [x, y] of e.cells) this.spark(x + 0.5, y + 1, COLOR[e.type], e.hard ? 7 : 3, { v: e.hard ? 1 : 0.55, up: 4, z: 0.8 });
        if (e.hard) this.kick(0.22);
        break;
      case 'slam': {
        const xs = e.cells.map((c) => c[0]), x = Math.min(...xs), w = Math.max(...xs) - x + 1;
        this.beams.push({ x, w, c: '#ffffff', t: 0, d: 0.22 });
        break;
      }
      case 'clear': {
        const bust = e.kind === 'buster';
        e.rows.forEach((y, i) => e.cells[i].forEach((c, x) => {
          if (!c) return;
          const delay = bust ? (x / COLS) * 0.5 : 0.12 + Math.abs(x - 4.5) * 0.025;
          this.spark(x + 0.5, y + 0.5, COLOR[c.t], bust ? 9 : 4 + e.n * 2, { v: bust ? 1.3 : 0.7 + e.n * 0.16, delay, up: 3, dx: bust ? 7 : 0 });
        }));
        const mid = e.rows.reduce((a, b) => a + b, 0) / e.rows.length + 0.5;
        this.rows = { rows: e.rows, cells: e.cells, bust, d: bust ? 0.62 : 0.42 };
        if (bust) { this.kick(0.5); this.say(this.txt.perk.buster.name, 5, mid - 1.6, '#ffe9a8', 1.25); }
        else {
          const T = this.txt, name = T.fx.multi[e.n];
          if (e.n > 1) this.say((e.b2b ? T.fx.b2b + ' ' : '') + name, 5, mid - 1.4, e.n === 4 ? '#ffffff' : A[1], e.n === 4 ? 1.7 : 1.15, 1.4);
          if (e.combo > 0) this.say(`${T.fx.combo} ${e.combo + 1}`, 5, mid - 3.2, A[0], 0.95);
          this.say(`+${e.pts}`, 5, mid + 0.4, '#ffffff', 0.85);
          if (e.n > 1) this.ring(5, mid, A[1], 5 + e.n * 2);
          this.kick(0.1 + e.n * 0.12);
          if (e.n === 4) { this.glitch = 0.45; this.flare = 1; this.zap(); for (let k = 0; k < 3; k++) this.ring(5, mid, Object.values(COLOR)[k * 2], 8 + k * 4, 0.7 + k * 0.15); }
        }
        break;
      }
      case 'laser': this.laser = { x: e.col, t: 0 }; for (const [x, y, t] of e.cells) this.spark(x + 0.5, y + 0.5, COLOR[t], 10, { v: 1.2, delay: 0.1 }); this.kick(0.4); break;
      case 'boom':
        for (const [x, y, t] of e.cells) this.spark(x + 0.5, y + 0.5, COLOR[t], 9, { v: 1.7, up: 5 });
        this.spark(e.x + 0.5, e.y + 0.5, '#ffd27a', 40, { v: 2.2, life: 1.2 });
        this.ring(e.x + 0.5, e.y + 0.5, '#ffd27a', 7); this.ring(e.x + 0.5, e.y + 0.5, '#ff6b3d', 11, 0.7); this.kick(0.8); this.glitch = 0.25;
        break;
      case 'slide': for (const [x, y] of e.cells) this.spark(x + (e.d < 0 ? 1 : 0), y + 0.9, '#ffffff', 3, { v: 0.5, dx: -e.d * 5, up: 2, z: 0.7 }); break;
      case 'tuck': this.ring(e.cells[0][0] + 0.5, e.cells[0][1] + 0.5, A[1], 4); this.say(this.txt.fx.tuck, e.cells[0][0] + 0.5, e.cells[0][1] - 2.2, '#ffe066', 0.95); this.say(`+${e.pts}`, e.cells[0][0] + 0.5, e.cells[0][1] - 0.8, '#ffffff', 0.75); break;
      case 'flow': if (e.n > 1) this.say(`${this.txt.fx.flow} ${e.n}`, 5, 4.4, A[1], 0.8, 0.8); break;
      case 'perk': this.ring(5, 12, '#ffe066', 9, 0.7); this.spark(5, 12, '#ffe066', 30, { v: 1.4, g: 4 }); break;
      case 'level': this.flare = Math.max(this.flare, 0.5); break;
      case 'useperk': if (e.id === 'morph') { this.glitch = 0.3; this.ring(game.leftCol() + 2, game.p.y + 1, COLOR.I, 5); } break;
      case 'over': this.overT = 0; this.kick(0.6); this.glitch = 0.5; break;
    }
  }
  zap() {
    if (this.calm) return;
    const bolt = (x) => { const p = [[x, 0]]; let y = 0; while (y < 1) { y += R(0.03, 0.09); x += R(-0.03, 0.03); p.push([x, y]); } return p; };
    this.bolts = { t: 0, p: [bolt(R(0.02, 0.25)), bolt(R(0.75, 0.98)), bolt(R(0.3, 0.7))] };
  }
  clearFx() { this.parts = []; this.rings = []; this.words = []; this.trails = []; this.beams = []; this.rows = this.laser = this.bolts = null; this.overT = -1; this.shake = this.glitch = this.flare = 0; }

  // ------------------------------------------------------------ frame
  frame(dt, game, ui = {}) {
    const g = this.g, { W, H, s } = this, sec = Math.min(dt, 50) / 1000, L = this.look;
    this.t += sec;
    const frozen = game && game.freezeT > 0, time = this.t;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    g.drawImage(this.bg, 0, 0);
    if (this.bgOld) {
      this.fade -= sec * 1.1;
      if (this.fade <= 0) this.bgOld = null; else { g.globalAlpha = this.fade; g.drawImage(this.bgOld, 0, 0); g.globalAlpha = 1; }
    }
    g.globalCompositeOperation = 'lighter';
    // city life: passing traffic, a few failing signs, rain
    for (const c of this.cars) {
      c.x += c.v * W * sec; const tail = -Math.sign(c.v) * s * 1.6 * c.z;
      if (c.x < -W * 0.1) c.x = W * 1.1; if (c.x > W * 1.1) c.x = -W * 0.1;
      const f = g.createLinearGradient(c.x, 0, c.x + tail, 0); f.addColorStop(0, alpha(c.c, 0.9)); f.addColorStop(1, alpha(c.c, 0));
      g.fillStyle = f; g.fillRect(Math.min(c.x, c.x + tail), c.y, Math.abs(tail), Math.max(1, s * 0.07 * c.z));
    }
    for (const k of this.signs) {
      const on = this.calm ? 0.5 : 0.5 + 0.5 * Math.sin(time * 1.3 + k.p) * (Math.sin(time * 9 + k.p * 3) > -0.86 ? 1 : 0.2);
      g.globalAlpha = on * 0.4; g.drawImage(this.glow(k.c), k.x - k.w * 2, k.y - k.h * 0.2, k.w * 5, k.h * 1.4);
    }
    g.globalAlpha = frozen ? 0.5 : 0.26; g.strokeStyle = frozen ? '#d8f6ff' : L.rain; g.lineWidth = Math.max(1, s * 0.035); g.beginPath();
    for (const d of this.drops) { // frozen rain hangs in the air
      if (!frozen) { d.y += d.v * H * sec; d.x -= d.v * H * 0.12 * sec; if (d.y > H) { d.y = -d.l * H; d.x = R(0, W * 1.15); } }
      g.moveTo(d.x, d.y); g.lineTo(d.x - d.l * H * 0.12, d.y + d.l * H * (frozen ? 0.3 : 1));
    }
    g.stroke(); g.globalAlpha = 1;
    if (this.flare > 0) { g.fillStyle = alpha(L.a[1], this.flare * (this.calm ? 0.06 : 0.16)); g.fillRect(0, 0, W, H); this.flare -= sec * 1.4; }
    if (this.bolts) {
      const b = this.bolts; b.t += sec;
      if (b.t > 0.5) this.bolts = null;
      else for (const p of b.p) {
        g.beginPath(); p.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x * W, y * H));
        g.strokeStyle = alpha(L.a[1], 0.4 * (1 - b.t * 2)); g.lineWidth = s * 0.5; g.stroke();
        g.strokeStyle = alpha('#ffffff', 1 - b.t * 2); g.lineWidth = s * 0.09; g.stroke();
      }
    }
    g.globalCompositeOperation = 'source-over';
    if (!game) return;

    if (this.shake > 0.005) { g.translate(R(-1, 1) * this.shake * s, R(-1, 1) * this.shake * s); this.shake *= Math.exp(-sec * 9); }
    this.well(g, game, ui, time);
    this.stack(g, game, sec);
    if (game.p && this.overT < 0) this.active(g, game, time, ui);
    this.effects(g, game, sec, time);
    g.setTransform(1, 0, 0, 1, 0, 0);

    if (this.sweep) { // a wave of light carries the new district in
      const k = this.sweep; k.t += sec * 1.5;
      const y = H * (1 - k.t), f = g.createLinearGradient(0, y - s * 3, 0, y + s * 3);
      f.addColorStop(0, alpha(L.a[0], 0)); f.addColorStop(0.5, alpha(L.a[0], 0.55)); f.addColorStop(1, alpha(L.a[1], 0));
      g.globalCompositeOperation = 'lighter'; g.fillStyle = f; g.fillRect(0, y - s * 3, W, s * 6); g.globalCompositeOperation = 'source-over';
      if (k.t > 1.2) this.sweep = null;
    }
    if (this.glitch > 0) {
      this.glitch -= sec;
      if (!this.calm) for (let i = 0; i < 5; i++) {
        const h = R(0.3, 1.5) * s, y = R(0, H - h), dx = R(-1, 1) * s * this.glitch * 2.2;
        g.drawImage(this.el, 0, y, W, h, dx, y, W, h);
      }
    }
  }

  well(g, game, ui, time) {
    const { s, x0, y0 } = this, w = s * COLS, h = s * ROWS, L = this.look, p = game.p;
    g.fillStyle = '#05030fd4'; g.fillRect(x0, y0, w, h);
    for (let x = 0; x < COLS; x++) if (x % 2) { g.fillStyle = '#ffffff09'; g.fillRect(x0 + x * s, y0, s, h); }
    g.fillStyle = '#ffffff0b';
    for (let y = 1; y < ROWS; y++) g.fillRect(x0, y0 + y * s, w, 1);
    const left = p && game.state === 'play' ? game.leftCol() : -1, width = p ? game.shape().w : 0;
    if (left >= 0) {
      const f = g.createLinearGradient(0, y0, 0, y0 + h), c = COLOR[p.type];
      f.addColorStop(0, alpha(c, ui.loud ? 0.26 : 0.1)); f.addColorStop(1, alpha(c, 0.03));
      g.fillStyle = f; g.fillRect(x0 + left * s, y0, width * s, h);
    }
    // rails
    const danger = game.stackHeight() > ROWS - 5, pulse = danger ? 0.55 + 0.45 * Math.sin(time * 5) : 1, rail = danger ? '#ff3b4e' : L.a[0];
    g.save(); g.shadowColor = rail; g.shadowBlur = s * 0.5; g.fillStyle = alpha(rail, pulse);
    const t = Math.max(2, s * 0.09);
    g.fillRect(x0 - t * 1.6, y0, t, h + t); g.fillRect(x0 + w + t * 0.6, y0, t, h + t); g.fillRect(x0 - t * 1.6, y0 + h, w + t * 3.2, t);
    g.restore();
    // column numbers: what you say is what is printed here
    g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let x = 0; x < COLS; x++) {
      const hot = x === left, warm = left >= 0 && x > left && x < left + width, cx = x0 + (x + 0.5) * s, cy = y0 + h + s * 0.74;
      if (hot) { g.fillStyle = COLOR[p.type]; g.beginPath(); g.roundRect(cx - s * 0.46, cy - s * 0.46, s * 0.92, s * 0.92, s * 0.22); g.fill(); }
      g.font = `${hot ? 800 : 600} ${Math.round(s * 0.68)}px Tektur, sans-serif`;
      g.fillStyle = hot ? '#0a0618' : warm ? '#ffffff' : '#ffffffb8';
      if (!hot) { g.lineWidth = s * 0.14; g.strokeStyle = '#05030fb0'; g.strokeText(x + 1, cx, cy + s * 0.04); }
      g.fillText(x + 1, cx, cy + s * 0.04);
    }
  }

  stack(g, game, sec) {
    if (this.overT >= 0) this.overT += sec;
    const dark = this.overT < 0 ? 99 : this.overT * 22, clearing = game.state === 'clearing' ? game.clearing : null;
    for (let y = BUF; y < BUF + ROWS; y++) {
      if (clearing && clearing.includes(y)) continue;
      const row = game.board[y];
      for (let x = 0; x < COLS; x++) {
        const c = row[x]; if (!c) continue;
        this.put(x, y, c.t, c.m, this.overT >= 0 && y - BUF < dark);
        if (c.chip) this.chip(g, x, y);
      }
    }
    if (!clearing || !this.rows) { this.rows = null; return; }
    const r = this.rows, t = 1 - game.clearT / (r.d * 1000);
    clearing.forEach((y, i) => {
      const row = r.cells[i];
      if (r.bust) { // a train of light runs the line
        const head = t * (COLS + 3) - 1;
        row.forEach((c, x) => { if (c && x > head) this.put(x, y, c.t, c.m); });
        g.globalCompositeOperation = 'lighter';
        const f = g.createLinearGradient(this.px(head - 6), 0, this.px(head), 0);
        f.addColorStop(0, '#ff6b3d00'); f.addColorStop(0.7, '#ffb01f99'); f.addColorStop(1, '#ffffff');
        g.save(); g.beginPath(); g.rect(this.x0, this.y0, this.s * COLS, this.s * ROWS); g.clip();
        g.fillStyle = f; g.fillRect(this.px(head - 6), this.py(y) + this.s * 0.12, this.s * 6, this.s * 0.76);
        g.drawImage(this.glow('#ffb01f'), this.px(head) - this.s * 1.7, this.py(y) - this.s * 1.2, this.s * 3.4, this.s * 3.4);
        g.restore(); g.globalCompositeOperation = 'source-over';
      } else {
        const burn = Math.max(0, (t - 0.28) / 0.72) * 5.4, jig = this.calm ? 0 : (1 - t) * 0.5;
        row.forEach((c, x) => {
          if (!c || Math.abs(x - 4.5) < burn) return;
          this.put(x + (t < 0.5 ? R(-jig, jig) * ((y + i) % 2 ? 1 : 0.3) : 0), y, c.t, c.m);
        });
        g.globalCompositeOperation = 'lighter'; g.fillStyle = alpha('#ffffff', 0.55 * (1 - t));
        const half = Math.min(5, 5 - burn + 0.6);
        g.fillRect(this.px(5 - 5), this.py(y), this.s * half, this.s); g.fillRect(this.px(10 - half), this.py(y), this.s * half, this.s);
        g.globalCompositeOperation = 'source-over';
      }
    });
  }
  chip(g, x, y) { // a data chip: clear its line for a free perk
    const s = this.s, cx = this.px(x + 0.5), cy = this.py(y + 0.5), k = s * (0.3 + 0.04 * Math.sin(this.t * 5 + x));
    g.save(); g.translate(cx, cy); g.rotate(Math.PI / 4); g.fillStyle = '#fff6c9'; g.shadowColor = '#ffe066'; g.shadowBlur = s * 0.7;
    g.fillRect(-k / 1.3, -k / 1.3, k * 1.54, k * 1.54); g.shadowBlur = 0; g.fillStyle = '#7a5200'; g.fillRect(-k * 0.35, -k * 0.35, k * 0.7, k * 0.7); g.restore();
  }

  active(g, game, time, { guide, tip }) {
    const p = game.p, s = this.s, sh = game.shape(), land = game.landing(), gy = land && land.y, gx = land && land.x, c = COLOR[p.type];
    g.save(); g.beginPath(); g.rect(this.x0 - s, this.y0 - s * 0.6, s * (COLS + 2), s * (ROWS + 1)); g.clip();
    if (gy !== null && (gy > p.y || gx !== p.x) && game.state === 'play') { // landing spot
      const has = (u, v) => sh.cells.some((q) => q[0] === u && q[1] === v);
      g.strokeStyle = alpha(mix(c, '#ffffff', 0.35), 0.95); g.lineWidth = Math.max(1.5, s * 0.07); g.fillStyle = alpha(c, 0.16); g.setLineDash([s * 0.22, s * 0.14]); g.beginPath();
      for (const [cx, cy] of sh.cells) {
        const x = this.px(gx + cx), y = this.py(gy + cy), k = s * 0.08; g.fillRect(x, y, s, s);
        if (!has(cx, cy - 1)) { g.moveTo(x, y + k); g.lineTo(x + s, y + k); } if (!has(cx, cy + 1)) { g.moveTo(x, y + s - k); g.lineTo(x + s, y + s - k); }
        if (!has(cx - 1, cy)) { g.moveTo(x + k, y); g.lineTo(x + k, y + s); } if (!has(cx + 1, cy)) { g.moveTo(x + s - k, y); g.lineTo(x + s - k, y + s); }
      }
      g.stroke(); g.setLineDash([]);
    }
    const hover = !p.committed && (p.hoverT > 0 || p.grace > 0 || game.freezeT > 0 || game.practice), bob = hover && !this.calm ? Math.sin(time * 5) * 0.06 : 0;
    const smooth = game.grounded() || hover || p.committed ? 0 : Math.min(1, p.acc / game.rowMs());
    const y = p.y + bob + smooth * 0.999;
    if (p.committed) for (let k = 1; k < 5; k++) this.piece(p.type, p.rot, p.x, y - k * 0.6, 0.24 - k * 0.045);
    this.piece(p.type, p.rot, p.x, y);
    if (p.chip >= 0) { const q = sh.cells[p.chip]; this.chip(g, p.x + q[0], y + q[1]); }
    if (p.bomb) for (const [cx, cy] of sh.cells) {
      g.fillStyle = '#12060a'; g.beginPath(); g.arc(this.px(p.x + cx + 0.5), this.py(y + cy + 0.5), s * 0.3, 0, 7); g.fill();
      g.fillStyle = Math.sin(time * 14) > 0 ? '#ff3b4e' : '#ffd27a'; g.beginPath(); g.arc(this.px(p.x + cx + 0.5), this.py(y + cy + 0.5), s * 0.13, 0, 7); g.fill();
    }
    // a ledge to slide under: arrows where the block will land
    if (game.state === 'play' && p.slide === p.slid && !p.slammed) for (const d of game.tucks()) this.arrow(g, this.px(p.x + (d < 0 ? sh.minX : sh.maxX + 1)), this.py(game.ghostY() + sh.maxY + 0.5), d, s, this.calm ? 0.5 : (time * 1.6) % 1, tip && tip[d < 0 ? 'left' : 'right']);
    if (p.committed && game.voice && p.lockT > 0 && !p.slid && game.landMs() > 500) { // time left to say it
      const w = sh.w * s * 0.9, x = this.px(p.x + sh.minX + sh.w / 2) - w / 2, yy = this.py(p.y + sh.minY) - s * 0.3;
      g.fillStyle = '#ffffff33'; g.fillRect(x, yy, w, s * 0.12); g.fillStyle = '#ffffff'; g.fillRect(x, yy, w * Math.max(0, 1 - p.lockT / game.landMs()), s * 0.12);
    }
    if (guide && !p.committed) this.edge(g, this.px(p.x + sh.minX), this.py(y + Math.max(...sh.cells.filter((q) => q[0] === sh.minX).map((q) => q[1])) + 1), this.y0 + s * ROWS + s * 0.2, this.py(y + Math.min(...sh.cells.filter((q) => q[0] === sh.minX).map((q) => q[1]))), s);
    if (p.called && p.grace > 0 && !p.committed) { // how long you have to change your mind
      const w = sh.w * s * 0.8, x = this.px(p.x + sh.minX + sh.w / 2) - w / 2, yy = this.py(y + sh.maxY + 1) + s * 0.24;
      g.fillStyle = '#ffffff33'; g.fillRect(x, yy, w, s * 0.11); g.fillStyle = '#ffffff'; g.fillRect(x, yy, w * Math.min(1, p.grace / game.graceMs()), s * 0.11);
    }
    g.restore();
  }

  arrow(g, x, y, d, s, t, label) {
    g.save(); g.translate(x + d * s * (0.2 + t * 0.35), y); g.scale(d, 1); g.lineCap = g.lineJoin = 'round';
    for (const [w, c] of [[0.34, '#05030fcc'], [0.16, '#ffffff']]) { g.strokeStyle = c; g.lineWidth = s * w; g.beginPath(); for (const o of [0, 0.34]) { g.moveTo(s * o, -s * 0.26); g.lineTo(s * (o + 0.26), 0); g.lineTo(s * o, s * 0.26); } g.stroke(); }
    g.restore();
    if (!label) return;
    g.save(); g.font = `800 ${Math.round(s * 0.74)}px Tektur, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = s * 0.24; g.strokeStyle = '#05030fee'; g.fillStyle = '#ffe066';
    const half = g.measureText(label).width / 2 + s * 0.2, cx = Math.max(this.x0 + half, Math.min(this.x0 + s * COLS - half, x)), cy = y - s * 2.5;
    g.strokeText(label, cx, cy); g.fillText(label, cx, cy); g.restore();
  }
  // Ties a block's left edge to the number you say.
  edge(g, x, bottom, end, top, s) {
    g.save(); g.lineCap = 'round'; g.strokeStyle = '#ffffff'; g.lineWidth = Math.max(2, s * 0.13);
    g.beginPath(); g.moveTo(x, top); g.lineTo(x, bottom); g.stroke();
    g.setLineDash([0, s * 0.34]); g.lineWidth = Math.max(2, s * 0.12); g.beginPath(); g.moveTo(x, bottom + s * 0.25); g.lineTo(x, end - s * 0.3); g.stroke(); g.setLineDash([]);
    const cx = x + s * 0.5; g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(cx - s * 0.2, end - s * 0.5); g.lineTo(cx + s * 0.2, end - s * 0.5); g.lineTo(cx, end - s * 0.2); g.fill();
    g.restore();
  }
  // Help pictures for the slide: a ledge over column 3, first beside it, then under it.
  lessonSlide(el, done) {
    const L = this.lesson(el, 'D', 0, done ? 3 : 4, 1);
    if (!L) return;
    const { g, ox, oy, q, rows } = L, k = q / this.s, put = (t, m, x, y) => { const c = this.tile(t, m); g.drawImage(c, ox + x * q - c.o * k, oy + (rows - 1 - y) * q - c.o * k, c.width * k, c.height * k); };
    put('S', 2, 0, 0); put('S', 8, 1, 0); put('Z', 2, 4, 0); put('Z', 8, 5, 0); put('J', 2, 0, 1); put('J', 10, 1, 1); put('J', 8, 2, 1);
    if (done) this.arrow(g, ox + 3.95 * q, oy + (rows - 0.5) * q, -1, q, 0.3);
  }
  // Help picture: a block resting in a small well with its left edge on `col`.
  lesson(el, type, rot, col, lift = 0) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2), w = Math.round(el.clientWidth * dpr), h = Math.round(el.clientHeight * dpr);
    if (!w) return;
    el.width = w; el.height = h;
    const g = el.getContext('2d'), cols = 6, rows = 4.4, q = Math.min(w / (cols + 0.4), h / (rows + 1.25)), ox = (w - q * cols) / 2, oy = (h - q * (rows + 1.15)) / 2, sh = SHAPES[type][rot], c = COLOR[type];
    g.fillStyle = '#05030f'; g.fillRect(ox, oy, q * cols, q * rows);
    for (let x = 1; x < cols; x += 2) { g.fillStyle = '#ffffff0d'; g.fillRect(ox + x * q, oy, q, q * rows); }
    g.fillStyle = alpha(c, 0.22); g.fillRect(ox + (col - 1) * q, oy, sh.w * q, q * rows);
    g.fillStyle = '#ffffff55'; g.fillRect(ox - 2, oy + q * rows, q * cols + 4, Math.max(2, q * 0.06));
    const has = (u, v) => sh.cells.some((k) => k[0] === u && k[1] === v), px = (x) => ox + (col - 1 + x - sh.minX) * q, py = (y) => oy + (rows - (lift || 1.2) - sh.maxY + y) * q, k = q / this.s;
    for (const [cx, cy] of sh.cells) { const t = this.tile(type, (has(cx, cy - 1) ? 1 : 0) | (has(cx + 1, cy) ? 2 : 0) | (has(cx, cy + 1) ? 4 : 0) | (has(cx - 1, cy) ? 8 : 0)); g.drawImage(t, px(cx) - t.o * k, py(cy) - t.o * k, t.width * k, t.height * k); }
    const ys = sh.cells.filter((z) => z[0] === sh.minX).map((z) => z[1]);
    if (!lift) this.edge(g, px(sh.minX), py(Math.max(...ys) + 1), oy + q * (rows + 0.12), py(Math.min(...ys)), q);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let x = 0; x < cols; x++) {
      const hot = x === col - 1, cx = ox + (x + 0.5) * q, cy = oy + q * (rows + 0.66);
      if (hot) { g.fillStyle = c; g.beginPath(); g.roundRect(cx - q * 0.45, cy - q * 0.45, q * 0.9, q * 0.9, q * 0.2); g.fill(); }
      g.font = `${hot ? 800 : 600} ${Math.round(q * 0.66)}px Tektur, sans-serif`; g.fillStyle = hot ? '#0a0618' : x > col - 1 && x < col - 1 + sh.w ? '#ffffff' : '#ffffff80'; g.fillText(x + 1, cx, cy + q * 0.04);
    }
    return { g, ox, oy, q, rows };
  }

  effects(g, game, sec, time) {
    const { s } = this;
    g.globalCompositeOperation = 'lighter';
    this.beams = this.beams.filter((b) => {
      b.t += sec; const k = 1 - b.t / b.d; if (k <= 0) return false;
      const f = g.createLinearGradient(0, this.y0, 0, this.y0 + s * ROWS); f.addColorStop(0, alpha(b.c, 0.65 * k)); f.addColorStop(1, alpha(b.c, 0.1 * k));
      const pad = (1 - k) * b.w * 0.3; g.fillStyle = f; g.fillRect(this.px(b.x + pad), this.y0, (b.w - pad * 2) * s, s * ROWS); return true;
    });
    g.globalCompositeOperation = 'source-over';
    this.trails = this.trails.filter((t) => {
      t.t += sec; const k = t.t / 0.3; if (k >= 1) return false;
      for (let i = 0; i < 6; i++) { const u = i / 6; this.piece(t.to.type, u < 0.5 ? t.from.rot : t.to.rot, t.from.x + (t.to.x - t.from.x) * ease(u), t.from.y + (t.to.y - t.from.y) * u, 0.3 * (1 - k) * (0.4 + u)); }
      return true;
    });
    g.globalCompositeOperation = 'lighter';
    if (this.laser) {
      const l = this.laser; l.t += sec; const k = 1 - l.t / 0.55;
      if (k <= 0) this.laser = null;
      else { const cx = this.px(l.x + 0.5); for (const [w, c, a] of [[2.6, '#ff2e88', 0.3], [1, '#ff8ec0', 0.6], [0.3, '#ffffff', 1]]) { g.fillStyle = alpha(c, a * k); const ww = w * s * (0.4 + k * 0.6); g.fillRect(cx - ww / 2, 0, ww, this.y0 + s * ROWS); } }
    }
    this.rings = this.rings.filter((r) => {
      r.t += sec; const k = r.t / r.d; if (k >= 1) return false;
      g.strokeStyle = alpha(r.c, (1 - k) * 0.85); g.lineWidth = s * 0.5 * (1 - k) + 1; g.beginPath(); g.arc(this.px(r.x), this.py(r.y), ease(k) * r.r * s, 0, 7); g.stroke(); return true;
    });
    let n = 0;
    for (const p of this.parts) {
      p.t += sec;
      if (p.t >= p.life) continue;
      this.parts[n++] = p;
      if (p.t < 0) continue;
      p.vy += p.g * sec; p.x += p.vx * sec; p.y += p.vy * sec;
      const k = 1 - p.t / p.life, z = p.z * s * (0.5 + k);
      g.globalAlpha = k;
      if (p.sq) { g.fillStyle = p.c; g.fillRect(this.px(p.x) - z * 0.3, this.py(p.y) - z * 0.3, z * 0.6, z * 0.6); }
      else g.drawImage(this.glow(p.c), this.px(p.x) - z, this.py(p.y) - z, z * 2, z * 2);
    }
    this.parts.length = n; g.globalAlpha = 1;
    if (game.freezeT > 0) {
      const k = Math.min(1, game.freezeT / 1500), f = g.createLinearGradient(0, this.y0, 0, this.y0 + s * ROWS);
      f.addColorStop(0, alpha('#7fe9ff', 0.3 * k)); f.addColorStop(0.4, alpha('#7fe9ff', 0.05 * k)); f.addColorStop(1, alpha('#7fe9ff', 0.2 * k));
      g.fillStyle = f; g.fillRect(this.x0, this.y0, s * COLS, s * ROWS);
      g.fillStyle = '#d8f6ff'; g.fillRect(this.x0, this.y0 - s * 0.18, s * COLS * (game.freezeT / FREEZE_MS), s * 0.12);
    }
    g.globalCompositeOperation = 'source-over'; g.textAlign = 'center'; g.textBaseline = 'middle';
    this.words = this.words.filter((w) => {
      w.t += sec; const k = w.t / w.d; if (k >= 1) return false;
      const inn = Math.min(1, w.t / 0.12), size = s * 1.15 * w.size * (1.5 - 0.5 * ease(inn));
      g.globalAlpha = k > 0.65 ? (1 - k) / 0.35 : inn; g.font = `800 ${Math.round(size)}px Tektur, sans-serif`;
      const width = g.measureText(w.text).width, fit = Math.min(1, (s * 9.6) / width), half = (width * fit) / 2 / s;
      g.save(); g.translate(this.px(Math.max(half + 0.1, Math.min(COLS - half - 0.1, w.x))), this.py(Math.max(BUF + 0.8, w.y)) - k * s * 0.9); g.scale(fit, fit);
      g.lineJoin = 'round'; g.lineWidth = size * 0.2; g.strokeStyle = '#05030fdd'; g.strokeText(w.text, 0, 0); g.shadowColor = w.c; g.shadowBlur = size * 0.4; g.fillStyle = w.c; g.fillText(w.text, 0, 0); g.restore();
      return true;
    });
    g.globalAlpha = 1;
  }

  // Drop detail on machines that can't hold the frame rate.
  watch(dt) {
    this.slowT = Math.max(0, this.slowT + (dt > 26 ? dt : -dt * 2));
    if (this.slowT > 2500 && this.q > 0.55) { this.q = this.q > 0.8 ? 0.75 : 0.55; this.slowT = 0; return true; }
    return false;
  }
}
