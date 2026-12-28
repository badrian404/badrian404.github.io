// DRAWING: the board, balls, glass dice, background and effects (three.js).
import * as THREE from "three";
import { RoundedBoxGeometry } from "./vendor/RoundedBoxGeometry.js";
import { geometry, owner, isBonus } from "./engine.js";

export const COLORS = {
  yellow: { hex: "#ffd000", ink: "#3a2600" }, red: { hex: "#ea1330", ink: "#fff" }, blue: { hex: "#1f6bff", ink: "#fff" }, green: { hex: "#22c03c", ink: "#04240c" },
  pink: { hex: "#ff5cb0", ink: "#3d0322" }, purple: { hex: "#8a35f2", ink: "#fff" }, orange: { hex: "#ff7a0a", ink: "#331300" }, white: { hex: "#f3f6ff", ink: "#17305c" },
};
const FOLK = ["#ff4f9a", "#ffd21f", "#20b25a", "#ff7a1a", "#2f7bff", "#e8203a", "#ffffff"];
// background colours; a new pyramid brings the next set
const SKIES = [["#0aa7a5", "#1346b8", "#ff5fa2"], ["#1b7fe0", "#5a2bc4", "#ffd21f"], ["#12a35c", "#0a5e9c", "#ff8a2b"], ["#e2508f", "#4a2cb5", "#38d6ff"]];
const LIFT = Math.SQRT1_2, BASE_Y = 0.32;
const { sin, cos, PI, min, max, abs, random, exp, sqrt } = Math;
const clamp = (x, a, b) => min(b, max(a, x)), lerp = (a, b, t) => a + (b - a) * t, ease = (t) => 1 - (1 - t) ** 3;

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
function canvasTex(size, draw) {
  const c = document.createElement("canvas"); c.width = c.height = size; draw(c.getContext("2d"), size);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function rosetteTexture() {
  return canvasTex(1024, (x, S) => {
    const m = S / 2;
    petals(x, m, m, m * 0.99, 24, "#0b2f6b", 0.16); dot(x, m, m, m * 0.86, "#0b2f6b");
    petals(x, m, m, m * 0.93, 24, "#ff4f9a", 0.12); petals(x, m, m, m * 0.84, 24, "#ffd21f", 0.1); dot(x, m, m, m * 0.72, "#123f8c");
    for (let k = 0; k < 16; k++) {
      const a = (k * PI) / 8, px = m + cos(a) * m * 0.62, py = m + sin(a) * m * 0.62;
      if (k % 2) { for (const d of [-0.6, 0, 0.6]) leaf(x, m + cos(a) * m * 0.5, m + sin(a) * m * 0.5, m * 0.2, a + PI / 2 + d, d ? "#20b25a" : "#8fe04a"); } else flower(x, px, py, m * 0.145, k / 2);
    }
    petals(x, m, m, m * 0.46, 12, "#e8203a", 0.25); petals(x, m, m, m * 0.36, 12, "#ffffff", 0.22, PI / 12);
  });
}
// board field [field, hollow light, middle, dark, edge], chosen so that both ball colours stand out
const FIELDS = { navy: ["#0e3f86", "#2a78d8", "#0b3273", "#061d49", "#5fb0ff"], green: ["#0c6a4c", "#2fb583", "#0a4f39", "#052e21", "#6fe8b8"], wine: ["#7a1746", "#cf4a86", "#5d0f34", "#36071d", "#ff9cc8"] };
const fieldFor = (ids) => (ids.some((c) => c === "blue" || c === "purple") ? (ids.includes("green") ? "wine" : "green") : "navy");
function trayTexture(n, W, F) {
  return canvasTex(1536, (x, S) => {
    const u = S / W, e = ((W - n) / 2) * u; // e = border width in pixels
    x.fillStyle = "#fff5dd"; x.fillRect(0, 0, S, S);
    const step = (S - e) / (n + 1);
    for (let side = 0; side < 4; side++) {
      x.save(); x.translate(S / 2, S / 2); x.rotate((side * PI) / 2); x.translate(-S / 2, -S / 2);
      for (let k = 0; k <= n; k++) {
        const px = e / 2 + (k + 0.5) * step;
        for (const d of [-1, 1]) leaf(x, px, e * 0.45, e * 0.42, d * 1.35, "#20b25a");
        x.save(); x.translate(px, e * 0.45); x.rotate(PI); petals(x, 0, 0, e * 0.34, 3, FOLK[(k + side) % 6], 0.42, 0); x.restore(); dot(x, px, e * 0.45, e * 0.1, FOLK[(k + side + 3) % 6]);
      }
      x.restore();
    }
    for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const q = e * 0.47; dot(x, a ? S - q : q, b ? S - q : q, e * 0.46, "#fff5dd"); flower(x, a ? S - q : q, b ? S - q : q, e * 0.43, a + b * 2); }
    const p = e * 0.93; x.fillStyle = F[0]; x.beginPath(); x.roundRect(p, p, S - 2 * p, S - 2 * p, u * 0.3); x.fill();
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) { // hollows
      const cx = e + (c + 0.5) * u, cy = e + (r + 0.5) * u, R = u * 0.4;
      const g = x.createRadialGradient(cx, cy + R * 0.25, R * 0.1, cx, cy, R);
      g.addColorStop(0, F[1]); g.addColorStop(0.6, F[2]); g.addColorStop(1, F[3]);
      dot(x, cx, cy, R, g); x.lineWidth = u * 0.035; x.strokeStyle = F[4]; x.beginPath(); x.arc(cx, cy, R, 0.25, PI - 0.25); x.stroke();
    }
  });
}
const glowTex = () => canvasTex(128, (x) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "#fff"); g.addColorStop(0.25, "rgba(255,255,255,.75)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
const starTex = () => canvasTex(64, (x) => { x.fillStyle = "#fff"; x.translate(32, 32); x.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 11 : 30, a = (k * PI) / 5 - PI / 2; x.lineTo(cos(a) * r, sin(a) * r); } x.fill(); });
function bonusTexture(hex) {
  return canvasTex(512, (x, S) => {
    x.fillStyle = hex; x.fillRect(0, 0, S, S);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) {
      x.save(); x.translate(((c + (r % 2) / 2) * S) / 6 + 40, (r + 0.5) * (S / 4)); x.scale(1 / max(0.35, sin(((r + 0.5) / 4) * PI)), 1.7);
      for (const [q, col] of [[34, "#0d2350"], [26, "#fff"]]) { x.fillStyle = col; x.beginPath(); for (let k = 0; k < 10; k++) { const R = k % 2 ? q * 0.45 : q, a = (k * PI) / 5 - PI / 2; x.lineTo(cos(a) * R, sin(a) * R * 0.6); } x.fill(); }
      x.restore();
    }
  });
}

/* ---------- glass die ---------- */
const PIPS = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, 1], [-1, 1], [1, -1]], 5: [[-1, -1], [1, 1], [-1, 1], [1, -1], [0, 0]], 6: [[-1, -1], [-1, 0], [-1, 1], [1, -1], [1, 0], [1, 1]] };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const FACES = { 1: V(0, 0, 1), 6: V(0, 0, -1), 2: V(1, 0, 0), 5: V(-1, 0, 0), 3: V(0, 1, 0), 4: V(0, -1, 0) };
class Die {
  constructor() {
    this.group = new THREE.Group(); this.spin = new THREE.Group(); this.group.add(this.spin);
    const geo = new RoundedBoxGeometry(1, 1, 1, 6, 0.17);
    const glass = (side, opacity) => new THREE.MeshPhysicalMaterial({ side, transparent: true, opacity, roughness: 0.04, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 1.7, depthWrite: false });
    this.back = new THREE.Mesh(geo, glass(THREE.BackSide, 0.62)); this.front = new THREE.Mesh(geo, glass(THREE.FrontSide, 0.34));
    this.rim = new THREE.Mesh(geo, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Color() } },
      vertexShader: "varying vec3 n,v;void main(){n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}",
      fragmentShader: "uniform vec3 c;varying vec3 n,v;void main(){float f=pow(1.-abs(dot(normalize(n),normalize(v))),2.2);gl_FragColor=vec4(mix(c,vec3(1.),.45),f*.8);}",
    }));
    const pip = new THREE.CircleGeometry(0.1, 24), pts = [];
    for (const [v, normal] of Object.entries(FACES)) for (const [a, b] of PIPS[v]) {
      const q = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), normal), k = v === "1" ? 1.5 : 1;
      const p = V(a * 0.25, b * 0.25, 0.503).applyQuaternion(q); pts.push(new THREE.Matrix4().compose(p, q, V(k, k, k)));
    }
    const pips = (mat) => { const m = new THREE.InstancedMesh(pip, mat, pts.length); pts.forEach((p, i) => m.setMatrixAt(i, p)); m.frustumCulled = false; return m; };
    this.pipBack = pips(new THREE.MeshBasicMaterial({ side: THREE.BackSide, transparent: true, opacity: 0.4, depthWrite: false }));
    this.pipFront = pips(new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false }));
    this.glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: Die.glow, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.55 })); this.glow.scale.setScalar(1.5);
    [this.back, this.pipBack, this.glow, this.front, this.rim, this.pipFront].forEach((m, i) => { m.renderOrder = i + 1; (m === this.glow ? this.group : this.spin).add(m); });
    this.halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: Die.glow, transparent: true, depthWrite: false, depthTest: false, opacity: 0.35, color: "#001230" })); this.halo.scale.setScalar(2.4); this.halo.renderOrder = 0; this.halo.position.y = -0.12; this.group.add(this.halo);
    this.value = 5; this.spin.quaternion.copy(this.pose(5)); this.group.visible = false; this.pos = { x: 0, y: 0, s: 80 };
  }
  color(id) {
    const c = new THREE.Color(COLORS[id].hex); this.back.material.color.copy(c).multiplyScalar(0.75); this.front.material.color.copy(c); this.rim.material.uniforms.c.value.copy(c); this.glow.material.color.copy(c);
    const dark = id === "white" || id === "yellow"; this.pipFront.material.color.set(dark ? "#14264f" : "#ffffff"); this.pipBack.material.color.set(dark ? "#14264f" : "#ffffff");
  }
  pose(v) { // the rolled face looks at the player, tilted a little so that the die looks solid
    const q = new THREE.Quaternion().setFromUnitVectors(FACES[v], V(0, 0, 1));
    return new THREE.Quaternion().setFromEuler(new THREE.Euler(0.36, -0.4, 0.06)).multiply(q);
  }
}

/* ---------- the scene ---------- */
export class Scene {
  constructor(canvas, quality) {
    const r = (this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" }));
    r.setPixelRatio((this.ratio = min(devicePixelRatio || 1, 2))); r.autoClear = false; r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.05;
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(32, 1, 0.5, 200);
    this.over = new THREE.Scene(); this.ocam = new THREE.PerspectiveCamera(28, 1, 1, 40); this.ocam.position.z = 14;
    this.time = 0; this.tweens = []; this.az = this.azTo = 0.3; this.el = this.elTo = 1; this.zoom = 1; this.pan = { x: 0, y: 0 }; this.shake = 0; this.calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.safe = { x: 0, y: 0, w: 1, h: 1 }; this.dist = 20; this.colors = ["yellow", "red"]; this.auto = 0;
    this.environment(); this.glowMap = Die.glow = glowTex(); this.starMap = starTex();
    this.background(); this.lights(); this.particles();
    this.board = new THREE.Group(); this.scene.add(this.board);
    this.rosette = new THREE.Mesh(new THREE.CircleGeometry(1, 72), new THREE.MeshStandardMaterial({ map: rosetteTexture(), color: "#7480b0", transparent: true, alphaTest: 0.3, roughness: 0.9, envMapIntensity: 0.25 }));
    this.rosette.rotation.x = -PI / 2; this.rosette.position.y = -0.62; this.rosette.receiveShadow = true; this.scene.add(this.rosette);
    this.dice = [new Die(), new Die()]; this.dice.forEach((d) => this.over.add(d.group));
    this.labels = new Map(); this.free = []; this.balls = []; this.aim = -1; this.who = 0;
    this.setColors(this.colors);
  }
  environment() { // soft boxes for bright, colourful reflections
    const s = new THREE.Scene(), box = (c, i, x, y, z, w, h, d) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i) })); m.position.set(x, y, z); s.add(m); };
    const room = new THREE.Mesh(new THREE.SphereGeometry(20), new THREE.MeshBasicMaterial({ color: "#7d8aa0", side: THREE.BackSide })); s.add(room);
    box("#fff", 9, 0, 13, 2, 11, 0.4, 7); box("#fff", 5, -12, 5, 4, 0.4, 7, 5); box("#ffd9a0", 4, 12, 6, -3, 0.4, 6, 6); box("#ff7ac0", 3, 4, 2, -13, 9, 4, 0.4); box("#7affd8", 2.5, -6, 3, 13, 8, 3, 0.4); box("#7a6a5a", 1, 0, -12, 0, 30, 0.4, 30);
    const p = new THREE.PMREMGenerator(this.r), e = p.fromScene(s, 0.02).texture; this.scene.environment = this.over.environment = e; p.dispose();
  }
  background() {
    const u = (this.bgU = { t: { value: 0 }, a: { value: new THREE.Color(SKIES[0][0]) }, b: { value: new THREE.Color(SKIES[0][1]) }, c: { value: new THREE.Color(SKIES[0][2]) }, p: { value: new THREE.Color("#fff") }, asp: { value: 1 }, beat: { value: 0 } });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
      uniforms: u, depthTest: false, depthWrite: false, vertexShader: "varying vec2 v;void main(){v=position.xy;gl_Position=vec4(position.xy,1.,1.);}",
      fragmentShader: `uniform float t,asp,beat;uniform vec3 a,b,c,p;varying vec2 v;
        float blob(vec2 q,vec2 o,float r){return 1.-smoothstep(0.,r,length(q-o));}
        void main(){vec2 q=v*vec2(max(asp,1.),max(1./asp,1.));vec3 k=mix(b,a,smoothstep(-1.5,1.3,q.y+.25*sin(q.x*1.7+t*.2)));
        float an=atan(q.y+.15,q.x),ra=smoothstep(-.15,.15,sin(an*14.+t*.12));k+=ra*.045*smoothstep(0.,1.2,length(q));
        k=mix(k,c,.42*blob(q,vec2(sin(t*.13)*1.1,.9+.2*cos(t*.17)),1.1));k=mix(k,p,(.3+.12*beat)*blob(q,vec2(0.,-1.25),1.35));
        k*=1.-.28*smoothstep(.8,2.,length(v));gl_FragColor=vec4(clamp(k,0.,1.),1.);
        #include <colorspace_fragment>
        }`,
    }));
    m.frustumCulled = false; m.renderOrder = -100; this.scene.add(m);
  }
  sky(k) { const s = SKIES[k % SKIES.length].map((c) => new THREE.Color(c)), u = this.bgU, from = [u.a.value.clone(), u.b.value.clone(), u.c.value.clone()]; this.tween(1.6, (t) => [u.a, u.b, u.c].forEach((x, i) => x.value.lerpColors(from[i], s[i], t))); }
  lights() {
    const l = (this.sun = new THREE.DirectionalLight("#fff4e0", 1.9)); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); l.shadow.bias = -0.0006; l.shadow.normalBias = 0.03; l.shadow.radius = 5;
    this.scene.add(l, l.target, new THREE.HemisphereLight("#dff1ff", "#3a4f9a", 0.45)); const o = new THREE.DirectionalLight("#fff", 2.5); o.position.set(-3, 5, 6); this.over.add(o);
  }

  /* effects: one pool of glowing points, plus rings */
  particles() {
    const N = (this.pN = 900), g = new THREE.BufferGeometry(); this.p = Array.from({ length: N }, () => ({ life: 0 })); this.pi = 0;
    for (const [k, s] of [["position", 3], ["color", 3], ["size", 1]]) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(N * s), s).setUsage(THREE.DynamicDrawUsage));
    this.pts = new THREE.Points(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: { map: { value: this.starMap }, h: { value: 800 } },
      vertexShader: "attribute float size;attribute vec3 color;uniform float h;varying vec3 c;void main(){c=color;vec4 p=modelViewMatrix*vec4(position,1.);gl_PointSize=size*h/-p.z;gl_Position=projectionMatrix*p;}",
      fragmentShader: "uniform sampler2D map;varying vec3 c;void main(){vec4 m=texture2D(map,gl_PointCoord);if(m.a<.05)discard;gl_FragColor=vec4(c,m.a);\n#include <colorspace_fragment>\n}",
    })); this.pts.frustumCulled = false; this.pts.renderOrder = 20; this.scene.add(this.pts);
    this.rings = Array.from({ length: 10 }, () => { const m = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 56), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, opacity: 0, blending: THREE.AdditiveBlending })); m.rotation.x = -PI / 2; m.visible = false; m.renderOrder = 15; this.scene.add(m); return m; }); this.ri = 0;
  }
  spark(pos, cols, count, speed = 4, up = 3, size = 0.22, life = 0.9, grav = 9) {
    const c = new THREE.Color();
    for (let k = 0; k < count; k++) {
      const p = this.p[(this.pi = (this.pi + 1) % this.pN)], a = random() * 2 * PI, v = speed * (0.35 + random() * 0.65);
      c.set(cols[k % cols.length]); Object.assign(p, { x: pos.x, y: pos.y, z: pos.z, vx: cos(a) * v, vz: sin(a) * v, vy: up * (0.4 + random()), r: c.r, g: c.g, b: c.b, life: life * (0.6 + random() * 0.6), full: life, size: size * (0.5 + random()), grav });
    }
  }
  ring(pos, col, size = 1.6, dur = 0.55) {
    const m = this.rings[(this.ri = (this.ri + 1) % this.rings.length)]; m.material.color.set(col); m.position.copy(pos); m.visible = true;
    this.tween(dur, (t) => { m.scale.setScalar(0.3 + size * ease(t)); m.material.opacity = 1 - t; }, () => (m.visible = false));
  }
  confetti(cols) { const n = this.n; for (let k = 0; k < 14; k++) this.tween(0.01 + k * 0.17, () => {}, () => { const a = random() * 6.28, d = n * 0.6; const at = V(cos(a) * d, n * 0.5 + random() * 2, sin(a) * d); this.spark(at, [...cols, ...FOLK], 44, n * 0.7, n * 1.1, n * 0.07, 1.8, 7); this.ring(at, cols[0], n * 0.5, 0.7); }); }
  tween(dur, step, done) { return new Promise((res) => this.tweens.push({ t: 0, dur, step, done: () => { done?.(); res(); } })); }

  /* board and balls */
  setColors(ids) {
    this.colors = ids; const hex = ids.map((i) => COLORS[i].hex); this.dice.forEach((d, k) => d.color(ids[k]));
    this.mats?.forEach((m) => { m.map?.dispose(); m.dispose(); });
    this.mats = hex.map((c) => new THREE.MeshPhysicalMaterial({ color: c, emissive: c, emissiveIntensity: 0.1, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 0.85 }));
    this.bmats = hex.map((c) => new THREE.MeshPhysicalMaterial({ map: bonusTexture(c), roughness: 0.12, clearcoat: 1, envMapIntensity: 0.9, emissive: c, emissiveIntensity: 0.18 }));
    this.mesh?.forEach((m, k) => (m.material = this.mats[k])); this.bonusMesh?.forEach((m, k) => (m.children[0].material = this.bmats[k]));
    this.gem?.forEach((m, k) => { m.material.color.set(hex[k]); m.material.emissive.set(hex[k]); });
    if (this.trayTop && fieldFor(ids) !== this.field) { this.field = fieldFor(ids); const m = this.trayTop.material; m.map.dispose(); m.map = trayTexture(this.n, this.W - 0.34, FIELDS[this.field]); }
  }
  setSize(n) {
    if (this.n === n) return; this.n = n; this.geo = geometry(n); const W = (this.W = n + 1.7), T = this.geo.total;
    this.board.traverse((m) => { if (m.isMesh) { m.geometry.dispose(); if (m.userData.own) { m.material.map?.dispose(); m.material.dispose(); } } }); this.board.clear();
    const own = (m) => { m.userData.own = 1; return m; };
    const tray = own(new THREE.Mesh(new RoundedBoxGeometry(W, 0.6, W, 5, 0.22), new THREE.MeshPhysicalMaterial({ color: "#e8203a", roughness: 0.3, clearcoat: 1 }))); tray.position.y = -0.3; tray.receiveShadow = tray.castShadow = true;
    this.field = fieldFor(this.colors); const top = this.trayTop = own(new THREE.Mesh(new THREE.PlaneGeometry(W - 0.34, W - 0.34), new THREE.MeshPhysicalMaterial({ map: trayTexture(n, W - 0.34, FIELDS[this.field]), roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.2, envMapIntensity: 0.7 }))); top.rotation.x = -PI / 2; top.position.y = 0.004; top.receiveShadow = true;
    this.board.add(tray, top);
    const ball = new THREE.SphereGeometry(0.497, n < 7 ? 40 : 26, n < 7 ? 28 : 18), inst = (g, m, c) => { const x = new THREE.InstancedMesh(g, m, c); x.count = 0; x.frustumCulled = false; this.board.add(x); return x; };
    this.mesh = this.mats.map((m) => { const x = inst(ball, m, T); x.castShadow = x.receiveShadow = true; return x; });
    this.bonusMesh = this.bmats.map((m) => {
      const g = new THREE.Group(), b = new THREE.Mesh(ball, m); b.castShadow = true; const halo = own(new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.035, 10, 48), new THREE.MeshStandardMaterial({ color: "#ffd84a", metalness: 1, roughness: 0.15, emissive: "#ff9a00", emissiveIntensity: 0.5 })));
      g.add(b, halo); g.visible = false; this.board.add(g); return g;
    });
    this.gem = [0, 1].map((k) => inst(new THREE.OctahedronGeometry(0.15), new THREE.MeshPhysicalMaterial({ color: COLORS[this.colors[k]].hex, emissive: COLORS[this.colors[k]].hex, emissiveIntensity: 0.5, roughness: 0.1, clearcoat: 1 }), this.geo.squares.length));
    this.ghost = inst(new THREE.SphereGeometry(0.5, 22, 16), new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.8, roughness: 0.2, depthWrite: false }), T); this.ghost.renderOrder = 5;
    this.labels.forEach((s) => this.scene.remove(s)); this.labels.clear();
    this.rosette.scale.setScalar(n * 0.98 + 1.9);
    const s = this.sun, d = n * 1.05 + 2; s.position.set(-n * 0.7, n * 1.9 + 4, n * 0.55); s.shadow.camera.left = s.shadow.camera.bottom = -d; s.shadow.camera.right = s.shadow.camera.top = d; s.shadow.camera.far = n * 5 + 12; s.shadow.camera.updateProjectionMatrix();
    this.fit();
  }
  at(i) { const { L, r, c } = this.geo.cells[i], h = (this.n - L - 1) / 2; return V(c - h, BASE_Y + L * LIFT, r - h); }
  /** Shows the game state. fresh = cell of a ball that should fall into place. */
  sync(s, fresh = -1) {
    this.setSize(s.n); this.balls = []; const count = [0, 0]; this.bonusMesh.forEach((b) => (b.visible = false));
    s.board.forEach((v, i) => { if (v) { const k = owner(v), b = { cell: i, k, bonus: isBonus(v), pos: this.at(i), idx: isBonus(v) ? 0 : count[k]++, drop: i === fresh ? 0 : 9, sq: 1 }; this.balls.push(b); this.put(b); } });
    this.mesh.forEach((m, k) => { m.count = count[k]; m.instanceMatrix.needsUpdate = true; });
    const g = [0, 0], M = new THREE.Matrix4(), cells = this.geo.squares;
    for (const q of cells) { const o = owner(s.board[q[0]]); if (o < 0 || !q.every((i) => owner(s.board[i]) === o)) continue; const p = q.reduce((a, i) => a.add(this.at(i)), V(0, 0, 0)).multiplyScalar(0.25); M.makeScale(1, 1.35, 1).setPosition(p.x, p.y + 0.08, p.z); this.gem[o].setMatrixAt(g[o]++, M); }
    this.gem.forEach((m, k) => { m.count = g[k]; m.instanceMatrix.needsUpdate = true; });
  }
  put(b) {
    let y = 0, sq = 1;
    if (b.drop < 9) { // fall, then two small bounces with a squash
      const t = b.drop, T = 0.26; if (t < T) y = 5 * (1 - (t / T) ** 2); else { const u = t - T; y = abs(sin(u * 11)) * 0.34 * exp(-u * 6); sq = 1 - 0.2 * exp(-u * 9) * cos(u * 22); }
    }
    const m = Scene.m || (Scene.m = new THREE.Matrix4());
    if (b.bonus) { const g = this.bonusMesh[b.k]; g.visible = true; g.position.set(b.pos.x, b.pos.y + y, b.pos.z); g.scale.set(2 - sq, sq, 2 - sq); }
    else { m.makeScale(1 + (1 - sq) * 0.5, sq, 1 + (1 - sq) * 0.5).setPosition(b.pos.x, b.pos.y + y, b.pos.z); this.mesh[b.k].setMatrixAt(b.idx, m); this.mesh[b.k].instanceMatrix.needsUpdate = true; }
  }
  drop(i) { const b = this.balls.find((x) => x.cell === i); return this.tween(0.95, (t, dt) => { b.drop = t * 0.95; this.put(b); }, () => { b.drop = 9; this.put(b); }); }
  /** Free places: [{ cell, text }] for player who. */
  showFree(list, who) {
    this.free = list.map((f) => ({ ...f, pos: this.at(f.cell) })); this.who = who; this.aim = -1; this.ghost?.material.color.set(COLORS[this.colors[who]].hex); this.ghost?.material.emissive.set(COLORS[this.colors[who]].hex); if (this.ghost) this.ghost.material.emissiveIntensity = 0.75;
    this.labels.forEach((s) => (s.visible = false)); let k = 0;
    for (const f of this.free) if (f.text) {
      const key = k++; let s = this.labels.get(key); if (!s) { s = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthTest: false, depthWrite: false, toneMapped: false })); s.renderOrder = 12; this.scene.add(s); this.labels.set(key, s); }
      s.material.map = this.numTex(f.text); s.visible = true; s.position.copy(f.pos); f.label = s;
    }
  }
  numTex(t) { const c = (Scene.nums ??= {}); return (c[t] ??= canvasTex(128, (x) => { x.font = `400 ${t.length > 2 ? 62 : 78}px "Titan One"`; x.textAlign = "center"; x.textBaseline = "middle"; x.lineJoin = "round"; x.lineWidth = 16; x.strokeStyle = "#0b2350"; x.strokeText(t, 64, 68); x.fillStyle = "#fff"; x.fillText(t, 64, 68); })); }
  project(p) { const q = p.clone().project(this.cam); return { x: ((q.x + 1) / 2) * this.w, y: ((1 - q.y) / 2) * this.h }; }
  /** Which free place did the player tap? */
  pick(x, y) {
    const o = this.cam.position, d = V((x / this.w) * 2 - 1, 1 - (y / this.h) * 2, 0.5).unproject(this.cam).sub(o).normalize(), hit = (p, r) => { const v = p.clone().sub(o), b = v.dot(d), q = r * r - (v.lengthSq() - b * b); return q < 0 ? Infinity : b - sqrt(q); };
    let best = null, near = Infinity; for (const f of this.free) { const t = hit(f.pos, 0.5); if (t < near) { near = t; best = f; } }
    if (best && !this.balls.some((b) => hit(b.pos, 0.46) < near - 0.05)) return best.cell;
    best = null; near = max(22, this.cellPx() * 0.62); for (const f of this.free) { const p = this.project(f.pos), e = Math.hypot(p.x - x, p.y - y); if (e < near) { near = e; best = f; } } return best ? best.cell : -1;
  }
  cellPx() { const a = this.project(V(0, 0.3, 0)), b = this.project(V(cos(-this.az), 0.3, sin(-this.az))); return Math.hypot(a.x - b.x, a.y - b.y); }

  /* camera */
  resize(w, h, safe) { this.w = w; this.h = h; this.safe = safe; this.r.setPixelRatio(this.ratio); this.r.setSize(w, h, false); this.bgU.asp.value = w / h; this.ocam.aspect = w / h; this.ocam.updateProjectionMatrix(); this.fit(); }
  home(top = false) { this.zoom = 1; this.pan = { x: 0, y: 0 }; const wide = this.safe.w > this.safe.h * 1.15; this.azTo = top ? 0 : wide ? 0.42 : 0.16; this.elTo = top ? 1.5 : wide ? 0.92 : 1.0; this.top = top; this.fit(); }
  fit() { // the closest distance at which the whole board fits between the panels
    if (!this.n || !this.w) return; const c = this.cam, h = this.W / 2 + 0.05, n = this.n, pts = [[-h, 0, -h], [h, 0, -h], [-h, 0, h], [h, 0, h], [-h, -0.6, h], [h, -0.6, h], [0, n * LIFT + 0.4, 0]].map((p) => V(...p)); c.clearViewOffset(); c.aspect = this.w / this.h; c.updateProjectionMatrix();
    const box = (d) => { this.aimCam(d, this.azTo, this.elTo); let a = 1e9, b = -1e9, e = 1e9, f = -1e9; for (const p of pts) { const q = this.project(p); a = min(a, q.x); b = max(b, q.x); e = min(e, q.y); f = max(f, q.y); } return [a, b, e, f]; };
    let lo = n * 0.6 + 2, hi = 180; for (let k = 0; k < 24; k++) { const d = (lo + hi) / 2, [a, b, e, f] = box(d); if (b - a <= this.safe.w && f - e <= this.safe.h) hi = d; else lo = d; }
    const [a, b, e, f] = box(hi); this.distTo = hi; this.offTo = { x: (a + b) / 2 - this.safe.x - this.safe.w / 2, y: (e + f) / 2 - this.safe.y - this.safe.h / 2 }; if (!this.off || this.snap) { this.off = { ...this.offTo }; this.dist = hi; this.az = this.azTo; this.el = this.elTo; this.snap = false; }
  }
  aimCam(d, az, el) { const c = this.cam, y = this.n * 0.16; c.position.set(sin(az) * cos(el) * d, y + sin(el) * d, cos(az) * cos(el) * d); c.lookAt(0, y, 0); c.updateMatrixWorld(); }

  /* dice; positions and sizes in screen pixels */
  toWorld(x, y, s) { const H = 2 * 14 * Math.tan((14 * PI) / 180), k = H / this.h; return { x: (x - this.w / 2) * k, y: (this.h / 2 - y) * k, s: s * k }; }
  setDie(k, x, y, s, value) { const d = this.dice[k]; d.pos = { x, y, s }; d.group.visible = true; if (value) { d.value = value; d.spin.quaternion.copy(d.pose(value)); } }
  hideDice() { this.dice.forEach((d) => { d.group.visible = false; d.idle = false; }); }
  moveDie(k, to, dur = 0.35) { const d = this.dice[k], a = { ...d.pos }; return this.tween(dur, (t) => { const e = ease(t); d.pos = { x: lerp(a.x, to.x, e), y: lerp(a.y, to.y, e), s: lerp(a.s, to.s, e) }; }); }
  /** A throw is a list of hops. Styles: "bounce", "walls" (ricochets off the edges), "spin" (twirls on one corner, then topples). */
  rollDie(k, value, to, onKnock, style = ["bounce", "walls", "walls", "spin"][Math.floor(random() * 4)]) {
    const d = this.dice[k], s = to.s, a = { ...d.pos }, f = this.safe, side = random() < 0.5 ? -1 : 1, end = d.pose(value), Q = (axis, ang) => new THREE.Quaternion().setFromAxisAngle(axis, ang);
    const rnd = () => V(random() - 0.5, random() - 0.5, (random() - 0.5) * 0.5).normalize(), edge = (z) => (z < 0 ? f.x + s * 0.55 : f.x + f.w - s * 0.55);
    if (this.calm) style = "calm";
    // hops: [seconds, x, y, height of the jump, turns in radians]
    const hops = {
      calm: [[0.5, to.x, to.y, 0.2, 3]],
      bounce: [[0.42, to.x - side * s * 0.75, to.y + s * 0.1, 1.5, 9], [0.36, to.x + side * s * 0.4, to.y - s * 0.12, 0.95, 6], [0.27, to.x - side * s * 0.1, to.y + s * 0.04, 0.5, 3.6], [0.18, to.x, to.y, 0.2, 1.6]],
      walls: [[0.32, edge(side), to.y + s * 0.3, 0.7, 8], [0.36, edge(-side), to.y - s * 0.45, 0.9, 9], [0.32, to.x + side * s * 0.45, to.y + s * 0.12, 0.8, 5.5], [0.24, to.x - side * s * 0.08, to.y, 0.4, 3], [0.16, to.x, to.y, 0.16, 1.4]],
      spin: [[0.38, to.x, to.y, 1.4, 9], [0.95, to.x, to.y, 0, 0], [0.26, to.x + side * s * 0.12, to.y, 0.35, 0], [0.16, to.x, to.y, 0.14, 0]],
    }[style];
    const total = hops.reduce((x, h) => x + h[0], 0), segs = []; let q = end.clone(), t1 = total;
    const corner = new THREE.Quaternion().setFromUnitVectors(V(1, 1, 1).normalize(), V(0, 1, 0)), tilt = Q(V(1, 0, 0), 0.32);
    for (let i = hops.length - 1; i >= 0; i--) { // worked out backwards, so that the last hop ends on the rolled number
      const [dur, x, y, up, ang] = hops[i], q1 = q, axis = rnd(), from = i ? hops[i - 1] : null; let turn;
      if (style === "spin" && i === 3) turn = () => q1;
      else if (style === "spin" && i === 2) { const c = tilt.clone().multiply(corner); turn = (u) => c.clone().slerp(q1, u * u * (3 - 2 * u)); q = c; }
      else if (style === "spin" && i === 1) turn = (u) => Q(V(0, 0, 1), sin(u * 22) * 0.16 * u).multiply(tilt).multiply(Q(V(0, 1, 0), 26 * (1 - u) ** 1.5)).multiply(corner);
      else turn = (u) => Q(axis, ang * (1 - u)).multiply(q1);
      if (style === "spin" && i === 1) q = turn(0); else if (!(style === "spin" && i >= 2)) q = turn(0);
      segs.unshift({ t0: t1 - dur, dur, x0: from ? from[1] : a.x, y0: from ? from[2] : a.y, x, y, up, turn }); t1 -= dur;
    }
    let cur = 0; d.idle = false; d.value = value; d.sq = 0; const col = [COLORS[this.colors[k]].hex, "#ffffff", "#ffd21f"];
    return this.tween(total, (t) => {
      const now = t * total; while (cur < segs.length - 1 && now >= segs[cur].t0 + segs[cur].dur) { const g = segs[cur++]; if (g.up) { d.sq = 0.3 * min(1, g.up + 0.2); this.dieStars(g.x, g.y + s * 0.4, s, col, 5 + Math.round(g.up * 6)); onKnock?.(min(1, g.up)); } }
      const g = segs[cur], u = clamp((now - g.t0) / g.dur, 0, 1), h = 4 * u * (1 - u) * g.up;
      d.pos = { x: lerp(g.x0, g.x, u), y: lerp(g.y0, g.y, u) - h * s * 0.55, s: lerp(a.s, s, min(1, now * 3.5)) * (1 + h * 0.24) };
      d.spin.quaternion.copy(g.turn(u)); d.trail = 1; if (style === "spin" && cur === 1 && random() < 0.5) this.dieStars(d.pos.x, d.pos.y + s * 0.5, s, col, 1);
    }, () => { d.trail = 0; d.sq = 0.26; d.pos = { x: to.x, y: to.y, s }; d.spin.quaternion.copy(end); this.dieStars(to.x, to.y, s, col, 30, 1.7); });
  }
  /** Stars around a die: x, y and s in pixels. */
  dieStars(x, y, s, cols, count, force = 1) {
    if (this.calm) return; if (!this.stars) this.stars = Array.from({ length: 90 }, () => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.starMap, transparent: true, depthTest: false, depthWrite: false, toneMapped: false })); m.visible = false; m.renderOrder = 20; m.life = 0; this.over.add(m); return m; });
    for (let i = 0; i < count; i++) { const m = this.stars[(this.si = ((this.si || 0) + 1) % 90)], a = random() * 2 * PI, v = s * force * (0.8 + random() * 1.6); m.material.color.set(cols[i % cols.length]); Object.assign(m, { life: 1, px: x + cos(a) * s * 0.3, py: y + sin(a) * s * 0.3, vx: cos(a) * v, vy: sin(a) * v - s * 0.5, sz: s * (0.08 + random() * 0.16), w: (random() - 0.5) * 9 }); }
  }

  frame(dt) {
    dt = min(dt, 0.05); this.time += dt; const T = this.time, lag = 1 - exp(-dt * 7), run = this.tweens; this.tweens = [];
    for (const w of run) { w.t += dt; w.step(min(1, w.t / w.dur)); if (w.t >= w.dur) w.done(); else this.tweens.push(w); }
    if (this.auto) { this.azTo += dt * this.auto; this.az = this.azTo; }
    this.az = lerp(this.az, this.azTo, lag); this.el = lerp(this.el, this.elTo, lag); this.dist = lerp(this.dist, this.distTo / this.zoom, lag); this.off.x = lerp(this.off.x, this.offTo.x - this.pan.x, lag); this.off.y = lerp(this.off.y, this.offTo.y - this.pan.y, lag);
    this.shake *= exp(-dt * 7); const j = this.calm ? 0 : this.shake; this.cam.setViewOffset(this.w, this.h, this.off.x + sin(T * 71) * j, this.off.y + cos(T * 83) * j, this.w, this.h); this.aimCam(this.dist, this.az, this.el);
    this.bgU.t.value = T; this.bgU.beat.value = sin(T * 2.4); this.bgU.p.value.lerp(Scene.c.set(COLORS[this.colors[this.who]].hex), lag * 0.4); if (!this.calm) this.rosette.rotation.z = T * 0.03;
    const M = (Scene.m ??= new THREE.Matrix4());
    this.free.forEach((f, i) => { const up = this.geo.cells[f.cell].L > 0, on = f.cell === this.aim, z = (on ? 1 : up ? 0.76 : 0.54) * (1 + 0.09 * sin(T * 4 - (f.pos.x + f.pos.z) * 0.8)); M.makeScale(z, z, z).setPosition(f.pos.x, f.pos.y - (up || on ? 0 : 0.12), f.pos.z); this.ghost.setMatrixAt(i, M); if (f.label) { f.label.position.y = f.pos.y + (up ? 0.1 : 0.15); f.label.scale.setScalar(on ? 0.95 : 0.7); } });
    if (this.ghost) { this.ghost.count = this.free.length; this.ghost.instanceMatrix.needsUpdate = true; }
    this.bonusMesh?.forEach((g, k) => { if (g.visible) { g.children[0].rotation.y = T * 0.8; g.children[1].rotation.set(1.2 + 0.35 * sin(T * 1.3 + k), T * 0.9, 0); } });
    const a = this.pts.geometry.attributes, S = a.size.array;
    this.p.forEach((p, i) => { if (p.life <= 0) { S[i] = 0; return; } p.life -= dt; p.vy -= p.grav * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; a.position.setXYZ(i, p.x, p.y, p.z); a.color.setXYZ(i, p.r, p.g, p.b); S[i] = p.size * min(1, (p.life / p.full) * 2.2); });
    a.position.needsUpdate = a.color.needsUpdate = a.size.needsUpdate = true; this.pts.material.uniforms.h.value = this.h * this.r.getPixelRatio() * 1.75;
    this.stars?.forEach((m) => { if (m.life <= 0) return void (m.visible = false); m.life -= dt * 1.7; m.vy += m.sz * 26 * dt; m.px += m.vx * dt; m.py += m.vy * dt; const p = this.toWorld(m.px, m.py, m.sz * min(1, max(0, m.life) * 2)); m.position.set(p.x, p.y, 1.5); m.scale.setScalar(max(p.s, 0.0001)); m.material.rotation += m.w * dt; m.visible = true; });
    this.dice.forEach((d, k) => {
      if (!d.group.visible) return; const hop = d.idle && !this.calm ? max(0, sin(((T + k * 0.35) % 1.5) * 5)) * ((T + k * 0.35) % 1.5 < 0.63 ? 1 : 0) : 0, p = this.toWorld(d.pos.x, d.pos.y - hop * d.pos.s * 0.2, d.pos.s); // a waiting die hops: roll me!
      if (d.trail && !this.calm && random() < 0.75) this.dieStars(d.pos.x, d.pos.y, d.pos.s, [COLORS[this.colors[k]].hex, "#fff"], 1, 0.3);
      d.sq = (d.sq || 0) * exp(-dt * 9); const q = d.sq * cos(T * 34); d.group.position.set(p.x, p.y - q * p.s * 0.4, 0); d.group.scale.set(p.s * (1 + q * 0.6), p.s * (1 - q), p.s); if (d.idle) d.spin.quaternion.setFromEuler(Scene.e.set(0.5 + 0.3 * sin(T * 0.9), T * 1.6, 0.25));
    });
    this.r.clear(); this.r.render(this.scene, this.cam); this.r.clearDepth(); this.r.render(this.over, this.ocam);
  }
  /** Lowers the resolution on slow devices. */
  lighter() { if (this.ratio > 1) { this.ratio = max(1, this.ratio - 0.35); this.resize(this.w, this.h, this.safe); } else if (this.sun.castShadow && this.sun.shadow.mapSize.x > 1024) { this.sun.shadow.mapSize.set(1024, 1024); this.sun.shadow.map?.dispose(); this.sun.shadow.map = null; } }
}
Scene.c = new THREE.Color(); Scene.e = new THREE.Euler();
