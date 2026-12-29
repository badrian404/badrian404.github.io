// BOARDS and BACKGROUNDS. To add one, copy an entry in BOARDS or WORLDS and give it a name in i18n.js.
import * as THREE from "three";
const { sin, cos, PI, min, max } = Math;
export const FOLK = ["#ff4f9a", "#ffd21f", "#20b25a", "#ff7a1a", "#2f7bff", "#e8203a", "#ffffff"];
let seed = 1; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647); // the same picture every time

/* ---------- Polish paper-cut (wycinanka) ornaments, drawn on canvases ---------- */
function petals(x, cx, cy, r, count, col, w = 0.5, turn = 0) {
  x.fillStyle = col;
  for (let k = 0; k < count; k++) {
    x.save(); x.translate(cx, cy); x.rotate(turn + (k * 2 * PI) / count);
    x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(r * w, -r * 0.35, r * w * 0.9, -r, 0, -r); x.bezierCurveTo(-r * w * 0.9, -r, -r * w, -r * 0.35, 0, 0); x.fill(); x.restore();
  }
}
const dot = (x, cx, cy, r, col) => { x.fillStyle = col; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); };
function flower(x, cx, cy, r, k) {
  const c = (i) => FOLK[(k + i) % FOLK.length];
  petals(x, cx, cy, r, 8, c(0), 0.46); petals(x, cx, cy, r * 0.74, 8, c(1), 0.4, PI / 8); petals(x, cx, cy, r * 0.5, 8, c(3), 0.42);
  dot(x, cx, cy, r * 0.22, c(4)); dot(x, cx, cy, r * 0.11, c(1));
}
function leaf(x, cx, cy, r, ang, col) { x.save(); x.translate(cx, cy); x.rotate(ang); x.fillStyle = col; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(r * 0.5, -r * 0.5, 0, -r); x.quadraticCurveTo(-r * 0.5, -r * 0.5, 0, 0); x.fill(); x.restore(); }
export function canvasTex(size, draw) {
  const c = document.createElement("canvas"); c.width = c.height = size; draw(c.getContext("2d"), size);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function folkGround(x, S) {
    const m = S / 2;
    petals(x, m, m, m * 0.99, 24, "#0b2f6b", 0.16); dot(x, m, m, m * 0.86, "#0b2f6b");
    petals(x, m, m, m * 0.93, 24, "#ff4f9a", 0.12); petals(x, m, m, m * 0.84, 24, "#ffd21f", 0.1); dot(x, m, m, m * 0.72, "#123f8c");
    for (let k = 0; k < 16; k++) {
      const a = (k * PI) / 8, px = m + cos(a) * m * 0.62, py = m + sin(a) * m * 0.62;
      if (k % 2) { for (const d of [-0.6, 0, 0.6]) leaf(x, m + cos(a) * m * 0.5, m + sin(a) * m * 0.5, m * 0.2, a + PI / 2 + d, d ? "#20b25a" : "#8fe04a"); } else flower(x, px, py, m * 0.145, k / 2);
    }
    petals(x, m, m, m * 0.46, 12, "#e8203a", 0.25); petals(x, m, m, m * 0.36, 12, "#ffffff", 0.22, PI / 12);
}

/* ---------- boards ---------- */
// Ball colours decide which field colour a board uses, so that both players' balls stand out.
export const fieldFor = (ids) => (ids.some((c) => c === "blue" || c === "purple") ? (ids.includes("green") ? "wine" : "green") : "navy");
const same = (f) => ({ navy: f, green: f, wine: f });

function grain(x, X, Y, W, H, base, dark, lines) { // wood
  x.save(); x.beginPath(); x.rect(X, Y, W, H); x.clip(); x.fillStyle = base; x.fillRect(X, Y, W, H); x.strokeStyle = dark;
  for (let k = 0; k < lines; k++) { const y = Y + rnd() * H, w = H * 0.05 * (rnd() - 0.5); x.globalAlpha = 0.12 + rnd() * 0.3; x.lineWidth = 1 + rnd() * H * 0.018; x.beginPath(); x.moveTo(X, y); x.bezierCurveTo(X + W * 0.3, y + w * 3, X + W * 0.6, y - w * 3, X + W, y + w); x.stroke(); }
  x.restore();
}
function flake(x, cx, cy, r, col, w = 0.09) {
  x.save(); x.translate(cx, cy); x.strokeStyle = col; x.lineWidth = r * w; x.lineCap = "round";
  for (let k = 0; k < 6; k++) { x.rotate(PI / 3); x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -r); for (const [q, l] of [[0.45, 0.3], [0.72, 0.22]]) { x.moveTo(-r * l, -r * (q + l * 0.8)); x.lineTo(0, -r * q); x.lineTo(r * l, -r * (q + l * 0.8)); } x.stroke(); }
  x.restore();
}
function swirl(x, cx, cy, r, cols, turns = 0.9) { // lollipop
  const N = cols.length * 3; for (let k = 0; k < N; k++) { x.fillStyle = cols[k % cols.length]; x.beginPath(); for (let i = 0; i <= 24; i++) { const f = i / 24, a = (k / N) * 2 * PI + f * turns * PI; x.lineTo(cx + cos(a) * r * f, cy + sin(a) * r * f); } for (let i = 24; i >= 0; i--) { const f = i / 24, a = ((k + 1.04) / N) * 2 * PI + f * turns * PI; x.lineTo(cx + cos(a) * r * f, cy + sin(a) * r * f); } x.fill(); }
}
const corners = (S, q) => [[q, q], [S - q, q], [q, S - q], [S - q, S - q]];
function sides(x, S, f) { for (let k = 0; k < 4; k++) { x.save(); x.translate(S / 2, S / 2); x.rotate((k * PI) / 2); x.translate(-S / 2, -S / 2); f(k); x.restore(); } }

// border(x, S, e, u, n): S = picture size, e = border width, u = one place, all in pixels
// fields: [field, hollow light, middle, dark, edge]
export const BOARDS = {
  folk: {
    side: ["#e8203a", 0.3, 0], glow: 0, fields: { navy: ["#0e3f86", "#2a78d8", "#0b3273", "#061d49", "#5fb0ff"], green: ["#0c6a4c", "#2fb583", "#0a4f39", "#052e21", "#6fe8b8"], wine: ["#7a1746", "#cf4a86", "#5d0f34", "#36071d", "#ff9cc8"] },
    border(x, S, e, u, n) {
      x.fillStyle = "#fff5dd"; x.fillRect(0, 0, S, S); const step = (S - e) / (n + 1);
      sides(x, S, (side) => { for (let k = 0; k <= n; k++) {
        const px = e / 2 + (k + 0.5) * step; for (const d of [-1, 1]) leaf(x, px, e * 0.45, e * 0.42, d * 1.35, "#20b25a");
        x.save(); x.translate(px, e * 0.45); x.rotate(PI); petals(x, 0, 0, e * 0.34, 3, FOLK[(k + side) % 6], 0.42, 0); x.restore(); dot(x, px, e * 0.45, e * 0.1, FOLK[(k + side + 3) % 6]);
      } });
      corners(S, e * 0.47).forEach(([a, b], k) => { dot(x, a, b, e * 0.46, "#fff5dd"); flower(x, a, b, e * 0.43, k); });
    },
  },
  wood: {
    side: ["#8a4b1f", 0.45, 0], glow: 0, fields: same(["#3b2110", "#8a5a31", "#2c170a", "#160a03", "#d9a05e"]),
    border(x, S, e) {
      sides(x, S, () => { x.save(); x.beginPath(); x.moveTo(0, 0); x.lineTo(S, 0); x.lineTo(S - e, e); x.lineTo(e, e); x.clip(); grain(x, 0, 0, S, e, "#c98545", "#6b3710", 60); x.restore(); x.strokeStyle = "#5a2d0c"; x.lineWidth = e * 0.05; x.beginPath(); x.moveTo(0, 0); x.lineTo(e, e); x.stroke(); });
      for (const [a, b] of corners(S, e * 0.47)) { const g = x.createRadialGradient(a - e * 0.1, b - e * 0.12, 0, a, b, e * 0.3); g.addColorStop(0, "#fff3b8"); g.addColorStop(0.5, "#e8b23a"); g.addColorStop(1, "#8a5a10"); dot(x, a, b, e * 0.3, g); x.strokeStyle = "#6b430a"; x.lineWidth = e * 0.06; x.beginPath(); x.moveTo(a - e * 0.14, b + e * 0.1); x.lineTo(a + e * 0.14, b - e * 0.1); x.stroke(); }
    },
    field(x, p, w) { grain(x, p, p, w, w, "#4a2a14", "#1c0d04", 150); },
  },
  ice: {
    side: ["#9fdcff", 0.08, 0], glow: 0, fields: { navy: ["#123f78", "#58b4ee", "#0f3568", "#081f45", "#c9f1ff"], green: ["#0b5661", "#4fd0cf", "#0a444e", "#05282f", "#c4fff6"], wine: ["#4b2a6e", "#a77be0", "#3a1f58", "#210f36", "#ecd8ff"] },
    border(x, S, e, u, n) {
      const g = x.createLinearGradient(0, 0, S, S); ["#f4fcff", "#b5e4fb", "#ecfaff", "#9ad4f5", "#f4fcff"].forEach((c, i) => g.addColorStop(i / 4, c)); x.fillStyle = g; x.fillRect(0, 0, S, S);
      x.strokeStyle = "rgba(255,255,255,.9)"; for (let k = 0; k < 60; k++) { x.lineWidth = 1 + rnd() * 5; x.beginPath(); const a = rnd() * S, b = rnd() * S; x.moveTo(a, b); x.lineTo(a + (rnd() - 0.5) * e * 2, b + (rnd() - 0.5) * e * 2); x.stroke(); }
      const step = (S - e) / (n + 1); sides(x, S, () => { for (let k = 0; k <= n; k++) flake(x, e / 2 + (k + 0.5) * step, e * 0.46, e * (k % 2 ? 0.24 : 0.33), k % 2 ? "#4fa9e0" : "#1f7fc4"); }); corners(S, e * 0.47).forEach(([a, b]) => { dot(x, a, b, e * 0.44, "#dff5ff"); flake(x, a, b, e * 0.4, "#0f62ad", 0.11); });
    },
  },
  candy: {
    side: ["#ff6fb5", 0.15, 0], glow: 0, fields: same(["#56291a", "#a9684a", "#431d10", "#250d05", "#ffb8d9"]),
    border(x, S, e, u, n) {
      x.fillStyle = "#fff"; x.fillRect(0, 0, S, S); const w = e * 0.55; sides(x, S, () => { x.save(); x.beginPath(); x.moveTo(0, 0); x.lineTo(S, 0); x.lineTo(S - e, e); x.lineTo(e, e); x.clip(); x.fillStyle = "#ff8cc3"; for (let k = -2; k * w * 2 < S + e; k++) { x.beginPath(); x.moveTo(k * w * 2, 0); x.lineTo(k * w * 2 + w, 0); x.lineTo(k * w * 2 + w - e * 0.7, e); x.lineTo(k * w * 2 - e * 0.7, e); x.fill(); } x.restore(); });
      const step = (S - e) / (n + 1), c = ["#38d1e8", "#ffd21f", "#7ddc3a", "#ff7a1a", "#a04bff"]; sides(x, S, (s) => { for (let k = 0; k <= n; k++) { const px = e / 2 + (k + 0.5) * step; dot(x, px, e * 0.46, e * 0.21, "#fff"); dot(x, px, e * 0.46, e * 0.17, c[(k + s) % 5]); dot(x, px - e * 0.05, e * 0.4, e * 0.045, "#fff"); } });
      corners(S, e * 0.47).forEach(([a, b], k) => { dot(x, a, b, e * 0.46, "#fff"); swirl(x, a, b, e * 0.41, [["#e8203a", "#fff"], ["#2f9bff", "#fff"], ["#20b25a", "#fff"], ["#a04bff", "#fff"]][k]); });
    },
  },
  neon: {
    side: ["#17113d", 0.2, 0.3], glow: 0.75, fields: same(["#0d0b26", "#3a2f8a", "#120e36", "#05040f", "#29e6ff"]),
    border(x, S, e, u, n) {
      x.fillStyle = "#0b0920"; x.fillRect(0, 0, S, S); const line = (col, w, f) => { x.strokeStyle = col; x.shadowColor = col; x.shadowBlur = e * 0.25; x.lineWidth = w; x.beginPath(); f(); x.stroke(); x.stroke(); x.shadowBlur = 0; };
      line("#ff3df0", e * 0.07, () => x.roundRect(e * 0.12, e * 0.12, S - e * 0.24, S - e * 0.24, e * 0.3)); line("#29e6ff", e * 0.05, () => x.roundRect(e * 0.8, e * 0.8, S - e * 1.6, S - e * 1.6, e * 0.2));
      const step = (S - e) / (n + 1), c = ["#29e6ff", "#ffe53d", "#5dff6b", "#ff3df0"]; sides(x, S, (s) => { for (let k = 0; k <= n; k++) { const px = e / 2 + (k + 0.5) * step, r = e * 0.15, q = (k + s) % 3; line(c[(k + s) % 4], e * 0.055, () => { if (q === 0) { x.moveTo(px + r, e * 0.46); x.arc(px, e * 0.46, r, 0, 7); } else if (q === 1) { x.moveTo(px, e * 0.46 - r); x.lineTo(px + r, e * 0.46 + r); x.lineTo(px - r, e * 0.46 + r); x.closePath(); } else x.rect(px - r, e * 0.46 - r, r * 2, r * 2); }); } });
    },
    field(x, p, w, u, F) { x.fillStyle = F[0]; x.fillRect(p, p, w, w); x.strokeStyle = "#4b2fa8"; x.lineWidth = u * 0.025; x.beginPath(); for (let k = 0; k <= w; k += u / 2) { x.moveTo(p + k, p); x.lineTo(p + k, p + w); x.moveTo(p, p + k); x.lineTo(p + w, p + k); } x.stroke(); },
    ring: "#29e6ff",
  },
  royal: {
    side: ["#e5b53c", 0.22, 0.85], glow: 0, fields: same(["#23232c", "#6d6d80", "#1a1a22", "#0a0a0f", "#f0c659"]),
    border(x, S, e, u, n) {
      x.fillStyle = "#f7f4ef"; x.fillRect(0, 0, S, S); for (let k = 0; k < 70; k++) { x.strokeStyle = `rgba(120,115,130,${0.1 + rnd() * 0.3})`; x.lineWidth = 1 + rnd() * 5; let a = rnd() * S, b = rnd() * S; x.beginPath(); x.moveTo(a, b); for (let i = 0; i < 6; i++) x.lineTo((a += (rnd() - 0.3) * e * 0.7), (b += (rnd() - 0.4) * e * 0.7)); x.stroke(); }
      x.strokeStyle = "#d6a22c"; x.lineWidth = e * 0.07; x.strokeRect(e * 0.12, e * 0.12, S - e * 0.24, S - e * 0.24); x.lineWidth = e * 0.09; x.strokeRect(e * 0.85, e * 0.85, S - e * 1.7, S - e * 1.7);
      const step = (S - e) / (n + 1); sides(x, S, (s) => { for (let k = 0; k <= n; k++) { const px = e / 2 + (k + 0.5) * step, r = e * 0.22; if ((k + s) % 2) { x.fillStyle = ["#c4152f", "#1457c9"][s % 2]; x.strokeStyle = "#d6a22c"; x.lineWidth = e * 0.05; x.beginPath(); x.moveTo(px, e * 0.48 - r); x.lineTo(px + r, e * 0.48); x.lineTo(px, e * 0.48 + r); x.lineTo(px - r, e * 0.48); x.closePath(); x.fill(); x.stroke(); } else { x.fillStyle = "#d6a22c"; x.beginPath(); x.moveTo(px - r, e * 0.62); x.lineTo(px - r, e * 0.32); x.lineTo(px - r * 0.45, e * 0.46); x.lineTo(px, e * 0.27); x.lineTo(px + r * 0.45, e * 0.46); x.lineTo(px + r, e * 0.32); x.lineTo(px + r, e * 0.62); x.fill(); } } });
      corners(S, e * 0.47).forEach(([a, b]) => { petals(x, a, b, e * 0.36, 8, "#d6a22c", 0.4); dot(x, a, b, e * 0.13, "#c4152f"); });
    },
  },
};
export function drawTray(x, S, id, n, W, fieldKey) {
  seed = 7; const B = BOARDS[id], F = B.fields[fieldKey], u = S / W, e = ((W - n) / 2) * u, p = e * 0.93, w = S - 2 * p; B.border(x, S, e, u, n);
  x.save(); x.beginPath(); x.roundRect(p, p, w, w, u * 0.3); x.clip(); if (B.field) B.field(x, p, w, u, F); else { x.fillStyle = F[0]; x.fillRect(p, p, w, w); } x.restore();
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) { // hollows
    const cx = e + (c + 0.5) * u, cy = e + (r + 0.5) * u, R = u * 0.4, g = x.createRadialGradient(cx, cy + R * 0.25, R * 0.1, cx, cy, R);
    g.addColorStop(0, F[1]); g.addColorStop(0.6, F[2]); g.addColorStop(1, F[3]); dot(x, cx, cy, R, g);
    x.lineWidth = u * 0.035; x.strokeStyle = F[4]; x.beginPath(); if (B.ring) x.arc(cx, cy, R, 0, 7); else x.arc(cx, cy, R, 0.25, PI - 0.25); x.stroke();
  }
}

/* ---------- backgrounds ---------- */
// Each has a ground picture under the board and a small shader for the view behind it.
const blob = (x, m, r, waves, amp, col, turn = 0) => { x.fillStyle = col; x.beginPath(); for (let k = 0; k <= 240; k++) { const a = (k / 240) * 2 * PI, q = r * (1 + amp * sin(a * waves + turn) + amp * 0.5 * sin(a * (waves * 2 + 1) + turn * 2)); x.lineTo(m + cos(a) * q, m + sin(a) * q); } x.fill(); };
const around = (m, count, r0, r1, f) => { for (let k = 0; k < count; k++) { const a = rnd() * 2 * PI, r = m * (r0 + rnd() * (r1 - r0)); f(m + cos(a) * r, m + sin(a) * r, k, a); } };
function star5(x, cx, cy, r, col, turn, fat = 0.5) { x.fillStyle = col; x.beginPath(); for (let k = 0; k < 10; k++) { const q = k % 2 ? r * fat : r, a = turn + (k * PI) / 5; x.lineTo(cx + cos(a) * q, cy + sin(a) * q); } x.lineJoin = "round"; x.strokeStyle = col; x.lineWidth = r * 0.3; x.closePath(); x.fill(); x.stroke(); }

export const WORLDS = {
  folk: { tint: "#7480b0", spin: 0.03, glow: 0, css: "linear-gradient(#0aa7a5,#1346b8)", sun: "#fff4e0", ground: folkGround, shader: null },
  meadow: {
    tint: "#a9b09a", spin: 0, glow: 0, css: "linear-gradient(#7fd4ff 45%,#6cc24a 46%)", sun: "#fff1cf",
    ground(x, S) {
      const m = S / 2; blob(x, m, m * 0.95, 14, 0.025, "#2c8f35"); blob(x, m, m * 0.9, 11, 0.03, "#58bd3e", 1); blob(x, m, m * 0.74, 9, 0.03, "#7ed151", 2);
      around(m, 520, 0.3, 0.9, (a, b, k) => leaf(x, a, b, m * 0.05, (rnd() - 0.5) * 1.1, ["#2f9a38", "#a5e36a", "#48b03c"][k % 3])); around(m, 58, 0.55, 0.88, (a, b, k) => { const r = m * (0.03 + rnd() * 0.035); petals(x, a, b, r, k % 3 ? 9 : 5, ["#fff", "#ff5a7d", "#ffd21f", "#b58cff"][k % 4], 0.42, rnd()); dot(x, a, b, r * 0.3, k % 4 === 2 ? "#b5531a" : "#ffc21a"); });
    },
    shader: `vec3 k=mix(vec3(.75,.93,1.),vec3(.16,.6,.95),smoothstep(.2,1.,v.y));vec2 s=q-vec2(.62*asp1,.72*asp2);
      k=mix(k,vec3(1.,.97,.7),blob(s,vec2(0.),.75)*.7);k=mix(k,vec3(1.,.9,.3),1.-smoothstep(.13,.15,length(s)));
      float an=atan(s.y,s.x);k+=.05*smoothstep(0.,.3,sin(an*12.+t*.25))*blob(s,vec2(0.),1.4);
      float c=fbm(vec2(q.x*1.6+t*.03,q.y*3.4));k=mix(k,vec3(1.),smoothstep(.5,.68,c)*smoothstep(.25,.6,v.y));
      k=mix(k,vec3(.36,.68,.72),edge(.46+.07*sin(q.x*2.6+1.)+.03*sin(q.x*6.)));k=mix(k,vec3(.33,.72,.38),edge(.35+.08*sin(q.x*1.9)));
      k=mix(k,mix(vec3(.2,.55,.2),vec3(.5,.82,.32),smoothstep(-1.,.3,v.y)+.12*sin(q.y*26.+3.*sin(q.x*2.))),edge(.2+.05*sin(q.x*2.8+2.)));
      k=mix(k,vec3(1.),.85*(fl(q,3.,vec2(-.18,.1),.09,1.)+fl(q,5.,vec2(-.3,.16),.09,5.)));`,
  },
  ocean: {
    tint: "#b3a58f", spin: 0, glow: 0, css: "linear-gradient(#35d0e8,#063b86)", sun: "#e6fbff",
    ground(x, S) {
      const m = S / 2; blob(x, m, m * 0.94, 8, 0.03, "#0a5b8f"); blob(x, m, m * 0.89, 8, 0.03, "#e9c97f"); blob(x, m, m * 0.8, 7, 0.03, "#f6dfa4", 1);
      x.strokeStyle = "rgba(190,140,70,.45)"; x.lineWidth = m * 0.008; for (let k = 0; k < 9; k++) { x.beginPath(); for (let i = 0; i <= 120; i++) { const a = (i / 120) * 2 * PI, r = m * (0.5 + k * 0.045) * (1 + 0.018 * sin(a * 16 + k * 2)); x.lineTo(m + cos(a) * r, m + sin(a) * r); } x.stroke(); }
      for (let k = 0; k < 14; k++) { // coral, starfish and shells
        const a = (k * PI) / 7 + 0.2, r = m * 0.73, cx = m + cos(a) * r, cy = m + sin(a) * r; if (k % 3 === 0) star5(x, cx, cy, m * 0.075, ["#ff6a3d", "#e8203a", "#ff9a2b"][k % 9 / 3 | 0], a);
        else if (k % 3 === 1) { x.strokeStyle = ["#ff4f9a", "#a04bff", "#ff7a4a"][k % 9 / 3 | 0]; x.lineCap = "round"; for (let b = -3; b <= 3; b++) { x.lineWidth = m * 0.024; x.beginPath(); x.moveTo(cx - cos(a) * m * 0.05, cy - sin(a) * m * 0.05); x.quadraticCurveTo(cx, cy, cx + cos(a + b * 0.45) * m * 0.12, cy + sin(a + b * 0.45) * m * 0.12); x.stroke(); } }
        else { petals(x, cx, cy, m * 0.09, 5, "#fff", 0.3, a); x.save(); x.translate(cx, cy); x.rotate(a + PI / 2); x.fillStyle = "#ffd9e8"; x.beginPath(); x.moveTo(0, m * 0.06); for (let i = 0; i <= 6; i++) { const q = PI + (i / 6) * PI; x.lineTo(cos(q) * m * 0.075, sin(q) * m * 0.075); } x.fill(); x.strokeStyle = "#ff8fb8"; x.lineWidth = m * 0.008; for (let i = 1; i < 6; i++) { const q = PI + (i / 6) * PI; x.beginPath(); x.moveTo(0, m * 0.06); x.lineTo(cos(q) * m * 0.07, sin(q) * m * 0.07); x.stroke(); } x.restore(); }
      }
    },
    shader: `vec3 k=mix(vec3(.01,.16,.42),vec3(.16,.8,.9),smoothstep(-1.1,1.1,v.y));float an=atan(q.x+.2,1.9*asp2-q.y);
      k+=vec3(.5,.9,.8)*.16*smoothstep(.1,1.,sin(an*22.+t*.3)*sin(an*13.-t*.21))*smoothstep(-.9,1.,v.y);
      float w=noise(q*4.+vec2(t*.4,t*.1))+noise(q*4.7-vec2(t*.3,0.));k+=vec3(.25,.5,.5)*.5*smoothstep(.12,0.,abs(w-1.))*smoothstep(-.2,1.,v.y);
      for(int i=0;i<6;i++){float f=float(i),d=mod(f,2.)*2.-1.,x=mod(f*.77+t*(.09+.02*f),1.)*2.-1.;vec2 o=vec2(x*d*(asp1+.3),(.92-.33*f)*asp2+.04*sin(t*2.+f)),z=(q-o)/(.6+.12*f);z.x*=d;
        float b=length(z/vec2(.13,.062)),ta=step(-.21,z.x)*step(z.x,-.1)*step(abs(z.y),(-.085-z.x)*.62+.006*sin(t*9.));vec3 g=i==0?vec3(1.,.55,.1):i==1?vec3(1.,.85,.2):i==2?vec3(1.,.4,.6):i==3?vec3(.6,.95,.4):i==4?vec3(1.,.5,.2):vec3(.8,.6,1.);
        float m=max(1.-smoothstep(.94,1.,b),ta);g=mix(g,vec3(1.),step(abs(z.x-.03),.016)*.85);k=mix(k,g,m);k=mix(k,vec3(.03,.05,.2),1.-smoothstep(.013,.016,length(z-vec2(.08,.012))));}
      k+=.5*(ring(q,3.,vec2(.0,-.3),.16,2.)+ring(q,5.,vec2(.1,-.55),.16,8.));`,
  },
  winter: {
    tint: "#9aa6c2", spin: 0, glow: 0, css: "linear-gradient(#0c1c5a,#1c8f97 50%,#e6f4ff 51%)", sun: "#eaf2ff",
    ground(x, S) {
      const m = S / 2; blob(x, m, m * 0.95, 9, 0.025, "#7fb4e8"); blob(x, m, m * 0.9, 9, 0.025, "#f3faff"); blob(x, m, m * 0.76, 40, 0.004, "#8fd0f5"); blob(x, m, m * 0.735, 40, 0.004, "#c3e9fc");
      x.strokeStyle = "rgba(255,255,255,.9)"; for (let k = 0; k < 40; k++) { x.lineWidth = m * 0.006; x.beginPath(); x.arc(m + (rnd() - 0.5) * m, m + (rnd() - 0.5) * m, m * (0.2 + rnd() * 0.3), rnd() * 6, rnd() * 6 + 0.6); x.save(); x.stroke(); x.restore(); }
      for (let k = 0; k < 12; k++) { const a = (k * PI) / 6; flake(x, m + cos(a) * m * 0.64, m + sin(a) * m * 0.64, m * (k % 2 ? 0.06 : 0.09), k % 2 ? "#fff" : "#2f8fd6"); }
      for (let k = 0; k < 22; k++) { const a = (k * PI) / 11 + 0.1, r = m * (0.83 + 0.03 * sin(k * 5)), s = m * (0.08 + 0.03 * sin(k * 3)); for (let j = 0; j < 3; j++) petals(x, m + cos(a) * r, m + sin(a) * r, s * (1 - j * 0.27), 7, ["#0f5a49", "#1d8a62", "#eafaff"][j], 0.4, j * 0.4); }
    },
    shader: `vec3 k=mix(vec3(.08,.32,.5),vec3(.03,.05,.24),smoothstep(.2,1.,v.y));k+=vec3(1.)*fl(q,9.,vec2(0.),.05,3.)*(.5+.5*sin(t*2.+q.x*30.));
      for(int i=0;i<3;i++){float f=float(i),y=.62+.13*f+.1*sin(q.x*(1.6+f*.5)+t*(.25+.1*f)+f*2.)+.05*sin(q.x*5.-t*.4);float d=v.y-y;k+=mix(vec3(.1,1.,.55),vec3(.65,.25,1.),clamp(d*4.+f*.25,0.,1.))*.6*smoothstep(-.02,.03,d)*exp(-max(d,0.)*7.)*(.65+.35*sin(q.x*34.+t*1.4+f));}
      float r=.38+.42*abs(fract(q.x*.55+.1)-.5)+.12*abs(fract(q.x*1.7)-.5)+.05*noise(q*vec2(9.,0.));float sn=step(r-.13-.07*noise(q*9.),v.y);k=mix(k,mix(vec3(.16,.27,.5),vec3(.9,.96,1.),sn),edge(r));
      float r2=.27+.05*sin(q.x*3.)+.05*abs(fract(q.x*7.)-.5)*step(.2,noise(vec2(q.x*2.,3.)));k=mix(k,vec3(.05,.22,.27),edge(r2+.03));k=mix(k,mix(vec3(.42,.6,.88),vec3(.9,.96,1.),smoothstep(-1.2,.3,v.y+.08*sin(q.x*3.+q.y*4.))),edge(.22+.04*sin(q.x*2.4)));
      k=mix(k,vec3(1.),.9*(fl(q,3.,vec2(.08,.35),.1,1.)+fl(q,5.,vec2(-.1,.6),.1,5.)+fl(q,8.,vec2(.12,.8),.1,9.)));`,
  },
  space: {
    tint: "#8a8ab0", spin: 0.05, glow: 0.35, css: "radial-gradient(circle at 70% 20%,#d13dc8,#2b1470 45%,#090420)", sun: "#f1ecff",
    ground(x, S) {
      const m = S / 2, g = x.createRadialGradient(m, m, 0, m, m, m); g.addColorStop(0, "#5a35d0"); g.addColorStop(0.7, "#241062"); g.addColorStop(1, "#0f0638"); dot(x, m, m, m * 0.95, g);
      for (let k = 0; k < 900; k++) { const arm = k % 3, f = rnd(), a = (arm * 2 * PI) / 3 + f * 4.4 + (rnd() - 0.5) * 0.7, r = m * (0.3 + f * 0.62); x.globalAlpha = 0.25 + rnd() * 0.7; dot(x, m + cos(a) * r, m + sin(a) * r, m * (0.003 + rnd() * 0.012), ["#ff7ae0", "#7ae8ff", "#fff", "#b58cff"][k % 4]); } x.globalAlpha = 1;
      x.strokeStyle = "#7ae8ff"; x.lineWidth = m * 0.02; x.beginPath(); x.arc(m, m, m * 0.94, 0, 7); x.stroke(); x.strokeStyle = "rgba(255,255,255,.35)"; x.lineWidth = m * 0.006; for (const r of [0.66, 0.8]) { x.beginPath(); x.arc(m, m, m * r, 0, 7); x.stroke(); }
      [["#ff8a2b", 0.66, 0.4, 0.05], ["#38d6ff", 0.8, 1.5, 0.065], ["#ffd21f", 0.66, 2.7, 0.04], ["#ff4f9a", 0.8, 3.6, 0.055], ["#5ddc5a", 0.66, 4.6, 0.055], ["#c9b8ff", 0.8, 5.5, 0.045]].forEach(([c, r, a, s], k) => { const cx = m + cos(a) * m * r, cy = m + sin(a) * m * r; dot(x, cx, cy, m * s, c); x.save(); x.beginPath(); x.arc(cx, cy, m * s, 0, 7); x.clip(); dot(x, cx + m * s * 0.45, cy + m * s * 0.45, m * s, "rgba(10,0,50,.4)"); x.restore(); if (k % 2) { x.strokeStyle = "#ffe9b0"; x.lineWidth = m * 0.012; x.beginPath(); x.ellipse(cx, cy, m * s * 1.8, m * s * 0.5, 0.5, 0, 7); x.stroke(); } });
    },
    shader: `float n=fbm(q*1.3+vec2(t*.02,0.)),n2=fbm(q*1.9+vec2(5.,-t*.015));vec3 k=vec3(.03,.015,.11)+vec3(.75,.12,.7)*smoothstep(.45,.85,n)+vec3(.05,.35,.85)*smoothstep(.5,.9,n2);
      k+=vec3(1.)*fl(q,7.,vec2(.02,0.),.05,1.)*(.6+.4*sin(t*3.+q.y*40.))+vec3(.8,.9,1.)*fl(q,13.,vec2(.05,0.),.07,4.)*.8;
      vec2 o=q-vec2(.58*asp1,.42*asp2);float d=length(o);vec2 e=mat2(.94,.34,-.34,.94)*o;float rg=length(e*vec2(1.,3.6));float hoop=smoothstep(.29,.3,rg)*(1.-smoothstep(.42,.43,rg));
      k=mix(k,mix(vec3(1.,.55,.25),vec3(1.,.8,.5),.5+.5*sin(e.y*46.+sin(e.x*12.)))*(.35+.75*smoothstep(-.25,.2,o.y-o.x*.6)),1.-smoothstep(.2,.206,d));k=mix(k,vec3(1.,.9,.7)*(.7+.3*sin(rg*160.)),hoop*.85*(d<.206&&e.y>0.?0.:1.));
      vec2 m=q-vec2(-.7*asp1,.12*asp2);k=mix(k,vec3(.55,.85,.95)*(.4+.6*smoothstep(-.1,.1,m.x+m.y)),1.-smoothstep(.085,.09,length(m)));
      float c=mod(t,7.)*1.6;vec2 z=q-vec2(1.6-c,1.1*asp2-c*.45);float al=dot(z,normalize(vec2(1.,.45))),ac=abs(dot(z,normalize(vec2(-.45,1.))));k+=vec3(1.)*step(0.,al)*exp(-al*5.)*(1.-smoothstep(.002,.012,ac));`,
  },
  candy: {
    tint: "#aba3b5", spin: 0.06, glow: 0, css: "linear-gradient(#ffc4e6,#a8e8ff)", sun: "#fff3f5",
    ground(x, S) {
      const m = S / 2; petals(x, m, m, m * 0.98, 20, "#ff8cc3", 0.19); dot(x, m, m, m * 0.89, "#fff"); swirl(x, m, m, m * 0.85, ["#ff5fa8", "#fff", "#ffd45e", "#fff", "#5fd6f0", "#fff"], 0.8); x.strokeStyle = "#ff5fa8"; x.lineWidth = m * 0.025; x.beginPath(); x.arc(m, m, m * 0.87, 0, 7); x.stroke();
      for (let k = 0; k < 20; k++) { const a = (k * PI) / 10 + PI / 20; dot(x, m + cos(a) * m * 0.87, m + sin(a) * m * 0.87, m * 0.035, ["#a04bff", "#7ddc3a", "#ff7a1a", "#e8203a"][k % 4]); }
    },
    shader: `vec3 k=mix(vec3(.62,.9,1.),vec3(1.,.72,.9),smoothstep(-.4,1.,v.y+.1*sin(q.x*2.+t*.2)));
      float rb=length(q-vec2(-.1,.05*asp2-.35));float a=(rb-.98)*14.;vec3 rc=.62+.38*cos(6.283*(a*.16+vec3(0.,.33,.67)));k=mix(k,rc,.75*step(0.,a)*step(a,5.)*smoothstep(.0,.35,v.y));
      float c=fbm(vec2(q.x*1.9-t*.03,q.y*2.8+3.));k=mix(k,vec3(1.,.95,.98),smoothstep(.48,.62,c)*.9);
      float h1=.32+.13*abs(sin(q.x*2.3+.6));k=mix(k,mix(vec3(1.,.55,.75),vec3(1.,.8,.9),step(0.,sin((q.x*.7+v.y)*38.))),edge(h1));float h2=.14+.11*abs(sin(q.x*3.1));k=mix(k,mix(vec3(.45,.85,.78),vec3(.72,.97,.9),step(0.,sin((q.x*.7-v.y)*34.))),edge(h2));k=mix(k,mix(vec3(.75,.5,.9),vec3(1.,.75,.88),smoothstep(-1.,.1,v.y)),edge(-.02+.09*abs(sin(q.x*2.+1.))));
      for(int i=0;i<2;i++){float f=float(i);vec2 p1=q*(3.5+f*2.)+vec2(.1,.45+f*.3)*t,i2=floor(p1),d=fract(p1)-.5;float n=h(i2+f*9.),r=n*6.28+t*(n-.5)*2.;d=mat2(cos(r),-sin(r),sin(r),cos(r))*d;d.x-=clamp(d.x,-.1,.1);k=mix(k,.55+.45*cos(6.283*(n*3.+vec3(0.,.33,.67))),step(.5,n)*(1.-smoothstep(.035,.05,length(d))));}`,
  },
  lava: {
    tint: "#a89a98", spin: 0, glow: 0.55, css: "radial-gradient(circle at 50% 100%,#ffb12b,#d1300c 35%,#260609 75%)", sun: "#ffe9cf",
    ground(x, S) {
      const m = S / 2; blob(x, m, m * 0.96, 17, 0.02, "#ff4a00"); const g = x.createRadialGradient(m, m, m * 0.2, m, m, m); g.addColorStop(0, "#ffb01f"); g.addColorStop(1, "#ff5a05"); blob(x, m, m * 0.93, 17, 0.02, g);
      for (let r = 0; r < 8; r++) { const N = 5 + r * 6; for (let k = 0; k < N; k++) { // rings of rock slabs with hot gaps between them
        const a0 = (k / N) * 2 * PI + r * 0.7, a1 = ((k + 1) / N) * 2 * PI + r * 0.7, r0 = m * (0.02 + r * 0.113), r1 = r0 + m * 0.113, sh = 30 + rnd() * 24, am = (a0 + a1) / 2, rm = (r0 + r1) / 2, cx = m + cos(am) * rm, cy = m + sin(am) * rm, w = [0, 1, 2, 3, 4, 5].map(() => rnd() * 0.16);
        const pts = [[a0, r0], [am, r0 * 0.99], [a1, r0], [a1, r1], [am, r1 * 1.01], [a0, r1]]; for (const [z, add] of [[0.95, 0], [0.7, 16]]) { x.fillStyle = `rgb(${sh + add * 1.5},${sh * 0.62 + add},${sh * 0.68 + add})`; x.beginPath(); pts.forEach(([p, q], i) => { const f = z - w[i]; x.lineTo(cx + (m + cos(p) * q - cx) * f, cy + (m + sin(p) * q - cy) * f); }); x.fill(); } } }
    },
    shader: `vec3 k=mix(vec3(.42,.09,.07),vec3(.09,.02,.07),smoothstep(.1,1.,v.y));float s=fbm(vec2(q.x*1.6,q.y*1.6-t*.12));k+=vec3(.35,.12,.06)*smoothstep(.4,.8,s)*smoothstep(.1,.6,v.y);
      float X=q.x+.68*asp1,w=abs(X);float hh=.74-w*.75-.03*noise(q*9.);hh=min(hh,.6);k+=vec3(1.,.4,.08)*exp(-length(vec2(X,q.y-.62*asp2)*vec2(1.6,1.))*3.2)*(.9+.25*sin(t*2.3));k=mix(k,vec3(.13,.05,.07)+.05*noise(q*7.),edge(hh));
      float st=abs(X-.07*sin(v.y*13.)*(.8-v.y))-.018-(.6-v.y)*.05;k=mix(k,mix(vec3(1.,.25,.02),vec3(1.,.85,.25),noise(vec2(q.x*20.,v.y*9.+t*1.2))),(1.-smoothstep(0.,.012,st))*edge(.6));
      vec2 l=q*2.4+vec2(0.,t*.05);float c=abs(noise(l+noise(l*1.7+t*.1))-.5);vec3 lv=mix(vec3(1.,.8,.2),vec3(.95,.22,.02),smoothstep(0.,.09,c));lv=mix(lv,vec3(.17,.05,.05),smoothstep(.07,.13,c));k=mix(k,lv,edge(.14+.03*sin(q.x*5.)));
      k+=vec3(1.,.55,.15)*(fl(q,4.,vec2(.1,-.4),.05,1.)+fl(q,7.,vec2(-.15,-.8),.06,5.)+fl(q,11.,vec2(.2,-1.1),.07,9.));`,
  },
  // for slower devices: two colours, no scenery, and scene.js also draws lighter shadows and fewer pixels
  plain: { lite: true, tint: "#fff", spin: 0, glow: 0, css: "linear-gradient(#1fb0b8,#1748a8)", sun: "#fff4e0", ground() {}, shader: "vec3 k=mix(vec3(.09,.28,.66),vec3(.12,.69,.72),v.y*.5+.5);" },
};
const PRELUDE = `uniform float t,asp,beat;uniform vec3 a,b,c,p;varying vec2 v;
float h(vec2 i){return fract(sin(dot(mod(i,289.),vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 x){return noise(x)*.55+noise(x*2.1+7.)*.28+noise(x*4.3+3.)*.17;}
float blob(vec2 q,vec2 o,float r){return 1.-smoothstep(0.,r,length(q-o));}
float edge(float y){return 1.-smoothstep(y-.004,y+.004,v.y);}
vec2 cell(vec2 q,float s,vec2 w,float d,out float n){q=q*s+w*t;vec2 i=floor(q);n=h(i+d);vec2 o=(vec2(h(i+d+3.1),h(i+d+7.7))-.5)*.55;o.x+=.1*sin(t*1.5+n*40.);return fract(q)-.5-o;}
float fl(vec2 q,float s,vec2 w,float r,float d){float n;vec2 f=cell(q,s,w,d,n);float z=r*(.4+n);return step(.45,n)*(1.-smoothstep(z*.6,z,length(f)));}
float ring(vec2 q,float s,vec2 w,float r,float d){float n;vec2 f=cell(q,s,w,d,n);float z=r*(.3+n),l=length(f);return step(.45,n)*(1.-smoothstep(z*.9,z,l))*(.25+.75*smoothstep(z*.6,z*.9,l))+step(.45,n)*(1.-smoothstep(z*.15,z*.2,length(f-vec2(-z*.35,z*.35))));}
`;
const FOLK_SKY = `vec3 k=mix(b,a,smoothstep(-1.5,1.3,q.y+.25*sin(q.x*1.7+t*.2)));float an=atan(q.y+.15,q.x),ra=smoothstep(-.15,.15,sin(an*14.+t*.12));k+=ra*.045*smoothstep(0.,1.2,length(q));
k=mix(k,c,.42*blob(q,vec2(sin(t*.13)*1.1,.9+.2*cos(t*.17)),1.1));k=mix(k,p,(.3+.12*beat)*blob(q,vec2(0.,-1.25),1.35));k*=1.-.28*smoothstep(.8,2.,length(v));k=clamp(k,0.,1.);k=pow(k,vec3(.4545));`;
export function skyMaterial(id, uniforms) {
  const body = WORLDS[id].shader ? `${WORLDS[id].shader}\nk=mix(k,pow(p,vec3(.4545)),(.22+.08*beat)*blob(q,vec2(0.,-1.25*asp2),1.2));k*=1.-.22*smoothstep(.9,2.,length(v));` : FOLK_SKY;
  return new THREE.ShaderMaterial({ uniforms, depthTest: false, depthWrite: false, vertexShader: "varying vec2 v;void main(){v=position.xy;gl_Position=vec4(position.xy,1.,1.);}", fragmentShader: `${PRELUDE}void main(){float asp1=max(asp,1.),asp2=max(1./asp,1.);vec2 q=v*vec2(asp1,asp2);${body}\ngl_FragColor=vec4(clamp(k,0.,1.),1.);}` });
}
export const groundTexture = (id) => canvasTex(1024, (x, S) => { seed = 5; WORLDS[id].ground(x, S); });

/** Small pictures for the menu. */
export function boardThumb(id) { const c = document.createElement("canvas"); c.width = c.height = 168; drawTray(c.getContext("2d"), 168, id, 2, 3.3, "navy"); return c.toDataURL(); }
export function worldThumb(id) { const c = document.createElement("canvas"); c.width = c.height = 168; seed = 5; WORLDS[id].ground(c.getContext("2d"), 168); return c.toDataURL(); }
