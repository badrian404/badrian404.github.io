{
const $ = id => document.getElementById(id), root = document.documentElement;
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
const MI = 1609.344, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0];
const turnDiff = (a, b) => ((b - a + 540) % 360) - 180; // signed degrees from a to b
const KINDS = { a: ["animals", "Animals"], s: ["science", "Science"], m: ["math", "Math"], r: ["art", "Art"], g: ["gear", "Car gear"] }, RARE = ["", "Common", "Rare", "Legendary"];
const item = id => { const [k, tab] = KINDS[id[0]], d = CONTENT[k][+id.slice(1)]; return k == "animals" ? { id, k, tab, name: d[0], kind: d[1], rare: d[2], fact: d[3], story: d[4] } : { id, k, tab, name: d[0], rare: d[1], fact: d[2], slot: d[3], kind: k == "gear" ? { wings: "Wings for our car", top: "For the roof", trail: "Trail for our car" }[d[3]] : tab + " treasure" }; };
const ALL = Object.entries(KINDS).flatMap(([p, [k]]) => CONTENT[k].map((_, i) => item(p + i)));

// ---------- saving (stays in this browser; practice and real drives are kept apart)
const load = (k, d) => { try { return { ...d, ...JSON.parse(localStorage.getItem(k) || "{}") }; } catch { return d; } };
const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { } };
const newTrip = () => ({ clock: 2, since: 0, hunts: 0, spotted: 0, miles: 0, secs: 0, tre: 0, ani: 0, kinds: {}, last: Date.now() });
const fresh = () => ({ found: {}, miles: 0, trips: 0, best: 0, wear: { logo: null, wings: null, top: null, trail: null, pals: [] }, trip: newTrip() });
let prefs = load("rw-prefs", { paint: "#f4f6f8", plate: "", sound: true, voice: false, zoom: 0 }), mode = "play", save = load("rw-play", fresh()), playing = false;
const keep = () => { if (playing) { save.trip.last = Date.now(); save.trip.since = sinceFind; save.trip.wait = wait; store("rw-" + mode, save); } };
const uniq = () => Object.keys(save.found).length;

// ---------- sound and voice
let ac;
const note = (f, t = 0, d = .35, v = .12, type = "triangle") => { if (!prefs.sound || !ac) return; const o = ac.createOscillator(), g = ac.createGain(), n = ac.currentTime + t; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(v, n + .015); g.gain.exponentialRampToValueAtTime(.0001, n + d); o.connect(g).connect(ac.destination); o.start(n); o.stop(n + d); };
const chime = r => [[523, 659, 784, 1047], [523, 659, 784, 1047, 1319, 1568], [392, 523, 659, 784, 1047, 1319, 1568, 2093]][r - 1].forEach((f, i) => { note(f, i * .085, .5); if (r > 1) note(f * 2, i * .085 + .04, .4, .04, "sine"); });
const synth = window.speechSynthesis; let voices = [];
const findVoices = () => { voices = synth ? synth.getVoices().filter(v => /^en/i.test(v.lang)) : []; $("bVoice").hidden = $("cRead").hidden = !voices.length; };
if (synth) { findVoices(); synth.addEventListener?.("voiceschanged", findVoices); }
const hush = () => { if (synth) synth.cancel(); $("cRead").textContent = "Read it to me"; };
const say = it => { if (!voices.length) return; hush(); const u = new SpeechSynthesisUtterance([it.name + ".", it.fact, it.story ? `Here is ${it.name}'s story. ${it.story}` : ""].join(" ")); u.voice = voices.find(v => /en-US/i.test(v.lang) && v.default) || voices.find(v => /en-US/i.test(v.lang)) || voices[0]; u.rate = .96; u.onend = () => { $("cRead").textContent = "Read it to me"; if (card.id == it.id && !card.pinned) card.left = Math.min(card.left, 5); }; synth.speak(u); $("cRead").textContent = "Stop reading"; };

// ---------- map look: a toy world by day, a glowing one at night
const DAY = { bg: "#a3dc78", land: "#a3dc78", sand: "#ffe9ac", sea: "#4cc9e8", wood: "#67bd5b", park: "#86d168", grass: "#95d76c", town: "#d9e6a8", water: "#4cc9e8", edge: "#e2b45d", minor: "#fffdf5", major: "#ffd75e", dash: "#ffffff", dashMinor: "#e9dcb6", b: ["#ffe1b5", "#ffb59c", "#f48fa6", "#a993ee"], text: "#3c4a2c", halo: "#fffdf5", sky: "#63c5f5", hz: "#dff5ff", fog: "#cdefff", trail: "#ff5fa8", trees: [["#3f9e4b", "#62c264"], ["#2c8a5a", "#4bb37a"]] };
const NIGHT = { bg: "#1f4a45", land: "#1f4a45", sand: "#7c7258", sea: "#123a63", wood: "#173d36", park: "#24574b", grass: "#215048", town: "#2a4a52", water: "#143f6b", edge: "#0f2530", minor: "#5c6b8a", major: "#d99a3d", dash: "#ffe9a8", dashMinor: "#8b9ab8", b: ["#ffcf7a", "#f0946c", "#b86aa8", "#6d63c9"], text: "#f4f1dc", halo: "#14262f", sky: "#141b45", hz: "#4b4a8c", fog: "#2b3a63", trail: "#ffe066", trees: [["#14503f", "#1f7357"], ["#154a52", "#22706f"]] };
const TRAILS = { g8: [[0, "#ff3d1f", 1.3]], g9: ["#ef3d4f", "#ff9a2b", "#ffdd3c", "#43c967", "#35a7ff", "#9a5cf0"].map((c, i) => [i - 2.5, c, .42]), g10: [[0, "#ffcb05", 1.1]], g11: [[0, "#a4f02c", 1.3]] };
const TIPS = { g8: "#ffe04a", g10: "#ffffff", g11: "#f6ffb0" };
const trailLayers = () => (TRAILS[save.wear.trail] || [[0, pal.trail, 1]]).map(([o, c, w], i) => { const z = (a, b) => ["interpolate", ["exponential", 2], ["zoom"], 11, a, 18, b]; return { id: "trail" + i, type: "line", source: "trail", layout: { "line-cap": "butt", "line-join": "round" }, paint: { "line-width": z(1.5 * w, 18 * w), "line-offset": z(o * .5, o * 7.2), "line-color": c, "line-gradient": ["interpolate", ["linear"], ["line-progress"], 0, "rgba(255,255,255,0)", .4, c, 1, TIPS[save.wear.trail] || (save.wear.trail ? c : "#ffffff")], "line-opacity": .9 } }; });
const isNight = () => { const t = root.dataset.theme, h = new Date().getHours(); return t ? t == "dark" : h >= 18 || h < 6 || (matchMedia("(prefers-color-scheme:dark)").matches && mode == "play"); };
let night, pal;
const MAJOR = ["motorway", "trunk", "primary"], MID = ["secondary", "tertiary"], SMALL = ["minor", "street", "street_limited", "residential", "unclassified"], ROADS = [...MAJOR, ...MID, ...SMALL];

function style() {
  const S = mode == "real", from = l => S ? { source: "omt", "source-layer": l } : { source: "i_" + l }, cls = (a, t = true, f = false) => ["match", ["get", "class"], a, t, f];
  const fill = (id, l, color, filter) => ({ id, type: "fill", ...from(l), ...(filter && { filter }), paint: { "fill-color": color, "fill-antialias": true } });
  const wide = k => ["interpolate", ["exponential", 2], ["zoom"], 11, ["*", k, cls(MAJOR, .8, cls(MID, .5, .28))], 18, ["*", k, cls(MAJOR, 76, cls(MID, 60, 46))]];
  const line = (id, color, width, extra = {}, lay = {}) => ({ id, type: "line", ...from("transportation"), filter: cls(S ? [...ROADS, "service"] : ROADS), layout: { "line-cap": "round", "line-join": "round", "line-sort-key": cls(MAJOR, 3, cls(MID, 2, 1)), ...lay }, paint: { "line-color": color, "line-width": width, ...extra } });
  const layers = [
    { id: "bg", type: "background", paint: { "background-color": S ? pal.bg : pal.sea } },
    ...(S ? [] : [fill("sand", "sand", pal.sand), fill("land", "land", pal.land)]),
    ...(S ? [fill("town", "landuse", pal.town, cls(["residential", "commercial", "retail", "industrial", "school", "hospital"]))] : []),
    fill("cover", "landcover", cls(["wood"], pal.wood, cls(["sand"], pal.sand, pal.grass))), fill("park", "park", pal.park), fill("water", "water", pal.water),
    ...(S ? [{ id: "stream", type: "line", ...from("waterway"), paint: { "line-color": pal.water, "line-width": ["interpolate", ["exponential", 2], ["zoom"], 12, .5, 18, 22] } }] : []),
    line("edge", pal.edge, wide(1.24)), line("road", cls(MAJOR, pal.major, pal.minor), wide(1)),
    { ...line("dash", cls([...MAJOR, ...MID], pal.dash, pal.dashMinor), wide(.07), { "line-dasharray": [7, 9] }, { "line-cap": "butt" }), minzoom: 14, filter: cls(ROADS) },
    ...trailLayers(),
    { id: "houses", type: "fill-extrusion", ...from("building"), minzoom: 13, filter: ["!=", ["get", "hide_3d"], true], paint: { "fill-extrusion-color": ["interpolate", ["linear"], ["coalesce", ["get", "render_height"], 5], 4, pal.b[0], 10, pal.b[1], 24, pal.b[2], 60, pal.b[3]], "fill-extrusion-height": ["coalesce", ["get", "render_height"], 5], "fill-extrusion-base": ["coalesce", ["get", "render_min_height"], 0], "fill-extrusion-opacity": S ? .9 : 1, "fill-extrusion-vertical-gradient": true } },
    ...(S ? [
      { id: "names", type: "symbol", ...from("transportation_name"), minzoom: 13, filter: cls(ROADS), layout: { "symbol-placement": "line", "text-field": ["coalesce", ["get", "name_en"], ["get", "name"], ["get", "ref"]], "text-font": ["Noto Sans Bold"], "text-size": 16, "text-pitch-alignment": "viewport", "symbol-spacing": 420 }, paint: { "text-color": pal.text, "text-halo-color": pal.halo, "text-halo-width": 2.2 } },
      { id: "towns", type: "symbol", ...from("place"), filter: ["match", ["get", "class"], ["city", "town", "village", "suburb", "neighbourhood"], true, false], layout: { "text-field": ["coalesce", ["get", "name_en"], ["get", "name"]], "text-font": ["Noto Sans Bold"], "text-size": 20 }, paint: { "text-color": pal.text, "text-halo-color": pal.halo, "text-halo-width": 2.5 } }
    ] : [{ id: "trees", type: "symbol", ...from("trees"), layout: { "icon-image": ["concat", "tree", ["get", "k"], night ? "n" : "d"], "icon-anchor": "bottom", "icon-allow-overlap": true, "icon-ignore-placement": true, "icon-size": ["interpolate", ["exponential", 2], ["zoom"], 14, ["*", .08, ["get", "s"]], 18, ["*", 1.3, ["get", "s"]]] } }])
  ];
  const sources = { trail: { type: "geojson", lineMetrics: true, data: trailData() } };
  if (S) sources.omt = { type: "vector", url: "https://tiles.openfreemap.org/planet", attribution: '<a href="https://openfreemap.org">OpenFreeMap</a> © <a href="https://www.openmaptiles.org/">OpenMapTiles</a> Data from <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' };
  else for (const k in ISLAND.layers) sources["i_" + k] = { type: "geojson", data: ISLAND.layers[k], tolerance: .2 };
  return { version: 8, glyphs: "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf", sky: { "sky-color": pal.sky, "horizon-color": pal.hz, "fog-color": pal.fog, "sky-horizon-blend": .7, "horizon-fog-blend": .6, "fog-ground-blend": .85 }, sources, layers };
}
function tree(id) { const m = /^tree(\d)([nd])$/.exec(id); if (!m) return; const [dark, light] = (m[2] == "n" ? NIGHT : DAY).trees[m[1]], c = Object.assign(document.createElement("canvas"), { width: 72, height: 96 }), x = c.getContext("2d"), o = (X, Y, r, f) => { x.fillStyle = f; x.beginPath(); x.arc(X, Y, r, 0, 7); x.fill(); };
  x.fillStyle = "rgba(0,40,20,.22)"; x.beginPath(); x.ellipse(40, 90, 26, 6, 0, 0, 7); x.fill(); x.fillStyle = "#8a5a34"; x.fillRect(31, 60, 10, 31);
  if (m[1] == "0") { o(36, 36, 30, dark); o(22, 52, 18, dark); o(52, 50, 18, dark); o(30, 30, 20, light); o(19, 48, 10, light); } else for (const [y, w] of [[76, 32], [56, 26], [36, 19]]) { x.fillStyle = dark; x.beginPath(); x.moveTo(36, y - 36); x.lineTo(36 + w, y); x.lineTo(36 - w, y); x.fill(); x.fillStyle = light; x.beginPath(); x.moveTo(36, y - 36); x.lineTo(36, y); x.lineTo(36 - w, y); x.fill(); }
  return x.getImageData(0, 0, 72, 96); }

// ---------- where we are, in degrees; metres helpers work near the car
const me = { lng: 0, lat: 0, head: 0, speed: 0, cam: 0, lean: 0, ok: false };
const M = 111320, kx = () => M * Math.cos(me.lat * Math.PI / 180), gap = (a, b) => Math.hypot((b[0] - a[0]) * kx(), (b[1] - a[1]) * M), bear = (a, b) => (Math.atan2((b[0] - a[0]) * kx(), (b[1] - a[1]) * M) * 180 / Math.PI + 360) % 360, shift = (p, deg, m) => [p[0] + Math.sin(deg * Math.PI / 180) * m / kx(), p[1] + Math.cos(deg * Math.PI / 180) * m / M];
const here = () => [me.lng, me.lat];
let trail = [];
function trailData() { return { type: "FeatureCollection", features: trail.length > 1 ? [{ type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: trail } }] : [] }; }

let map, live = [], zoom = 17.1, zAuto = 17.1, zUser = prefs.zoom; // zoom = what the speed asks for + what the passengers chose
function skin() { night = isNight(); pal = night ? NIGHT : DAY; root.classList.toggle("night", night); }
function world(m) {
  mode = m; live.forEach(l => l.mk.remove()); live = []; trail = []; roadsCache = null; skin(); if (map) map.remove();
  map = new maplibregl.Map({ container: "map", style: style(), center: here(), zoom, pitch: 62, maxPitch: 75, bearing: me.cam, interactive: false, attributionControl: false, fadeDuration: 0, pixelRatio: Math.min(devicePixelRatio || 1, 1.75) });
  map.addControl(new maplibregl.AttributionControl({ compact: innerWidth < 900 }), "bottom-right");
  map.on("styleimagemissing", e => { const t = tree(e.id); if (t && !map.hasImage(e.id)) map.addImage(e.id, t, { pixelRatio: 1 }); });
  map.on("error", () => { }); // a missing tile just leaves grass
  frameUp();
}
const room = { l: 0, r: 0, t: 0 };
function freeSpace() { const w = innerWidth, h = innerHeight, menu = document.body.classList.contains("menu"), big = w > 760; return { l: menu ? (w > 1000 ? 600 : 0) : big ? $("dash").offsetLeft + $("dash").offsetWidth : 0, r: !menu && big && !$("card").hidden ? $("card").offsetWidth + 14 : 0, t: h * (big ? (h < 560 ? .2 : .3) : .2) }; }
function frameUp() { Object.assign(room, freeSpace()); map.setPadding({ top: room.t, bottom: 0, left: room.l, right: room.r }); }
addEventListener("resize", () => map && setTimeout(frameUp, 60));
setInterval(() => { if (map && isNight() != night) { skin(); map.setStyle(style(), { diff: false }); } }, 4000);

// ---------- practice driving: follow the island's streets
const drive = { e: null, dir: 1, d: 0, len: [], want: null };
function enter(id, dir) { const E = ISLAND.edges[id], pts = dir > 0 ? E.pts : [...E.pts].reverse(); drive.e = E; drive.dir = dir; drive.pts = pts; drive.len = [0]; for (let i = 1; i < pts.length; i++) drive.len.push(drive.len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); drive.d = 0; }
const compass = (a, b) => (Math.atan2(b[0] - a[0], b[1] - a[1]) * 180 / Math.PI + 360) % 360;
function nextStreet() {
  const end = drive.dir > 0 ? drive.e.v : drive.e.u, P = drive.pts, now = compass(P[P.length - 2], P[P.length - 1]);
  const opts = [...ISLAND.nodes[end].e].filter(i => i != drive.e.id).map(i => { const E = ISLAND.edges[i], dir = E.u == end ? 1 : -1, q = dir > 0 ? E.pts : [...E.pts].reverse(); return { i, dir, a: turnDiff(now, compass(q[0], q[2])) }; });
  let o; if (drive.want) { const s = drive.want == "L" ? -1 : 1, t = opts.filter(x => x.a * s > 25).sort((a, b) => Math.abs(Math.abs(a.a) - 90) - Math.abs(Math.abs(b.a) - 90)); o = t[0]; if (o) steer(null); }
  o ||= Math.random() < .28 ? pick(opts) : opts.sort((a, b) => Math.abs(a.a) - Math.abs(b.a))[0];
  enter(o.i, o.dir);
}
function steer(w) { drive.want = w; $("tL").classList.toggle("on", w == "L"); $("tR").classList.toggle("on", w == "R"); }
function stepPlay(dt) {
  const total = drive.len[drive.len.length - 1], slow = Math.min(drive.d, total - drive.d), goal = slow < 38 ? 8.5 : 18;
  me.speed += clamp(goal - me.speed, -9 * dt, 4 * dt); drive.d += me.speed * dt;
  if (drive.d >= total) { const over = drive.d - total; nextStreet(); drive.d = over; }
  let i = 1; while (i < drive.len.length - 1 && drive.len[i] < drive.d) i++;
  const t = (drive.d - drive.len[i - 1]) / (drive.len[i] - drive.len[i - 1]), a = drive.pts[i - 1], b = drive.pts[i], q = ISLAND.ll([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
  const k = 1 - Math.exp(-dt * 7); me.lng += (q[0] - me.lng) * k; me.lat += (q[1] - me.lat) * k; me.head = compass(a, b);
  if (playing) travelled(me.speed * dt, dt);
}

// ---------- real driving: GPS about once a second, smoothed in between
let watch = null, fix = null, lock = null;
function onFix(p) {
  const c = p.coords, t = performance.now(), q = [c.longitude, c.latitude];
  if (c.accuracy > 150) { if (!fix) $("menuMsg").textContent = "Still looking for a strong GPS signal. It helps to be outside."; return; }
  if (!fix) { me.lng = q[0]; me.lat = q[1]; me.head = me.cam = c.heading || 0; me.speed = 0; fix = { q, t, at: performance.now(), anchor: q }; begin("real"); return; }
  const dt = (t - fix.t) / 1000; if (dt < .5) return; const top = 95 * dt + 60; // farthest we could really have gone
  const d = gap(fix.q, q); let v = c.speed != null && c.speed >= 0 ? c.speed : d / dt;
  if (d > top && dt < 20) { fix.bad = (fix.bad || 0) + 1; if (fix.bad < 4) return; } // a GPS glitch, unless it keeps saying so
  if (c.speed == null && d < Math.max(6, c.accuracy * .35)) v = 0; // parked cars wobble
  if (v > 1.5) { if (c.heading != null && !isNaN(c.heading)) me.head = c.heading; else if (gap(fix.anchor, q) > 8) me.head = bear(fix.anchor, q); }
  const anchor = gap(fix.anchor, q) > 8 ? q : fix.anchor;
  if (v > 1 && d < top) travelled(d, Math.min(dt, 30));
  if (d > 400) { me.lng = q[0]; me.lat = q[1]; trail = []; }
  me.speed = v < .7 ? 0 : v; fix = { q, t, at: performance.now(), anchor };
}
function stepReal(dt) {
  if (!fix) return; const age = (performance.now() - fix.at) / 1000; if (age > 8) me.speed = 0; if (age > 15 && !fix.told) { fix.told = true; toast("GPS is taking a nap", "We'll carry on when the signal is back."); }
  const q = shift(fix.q, me.head, me.speed * Math.min(age, 1.6)), k = 1 - Math.exp(-dt * 2.6); me.lng += (q[0] - me.lng) * k; me.lat += (q[1] - me.lat) * k;
}
function gpsError(e) {
  if (fix && e.code != 1) return; // a short gap in the signal; stepReal says so if it lasts
  if (playing && mode == "real") $("bMenu").click();
  stopReal(); $("goReal").disabled = false;
  $("menuMsg").textContent = e.code == 1 ? "Location is turned off for this page. Allow location for this site in the browser's settings and try again, or take a practice drive." : "No GPS signal yet. Try again outside, or take a practice drive.";
}
function stopReal() { if (watch != null) navigator.geolocation.clearWatch(watch); watch = null; fix = null; }
const awake = async () => { try { lock = await navigator.wakeLock?.request("screen"); } catch { } };
document.addEventListener("visibilitychange", () => { if (document.hidden) { keep(); hush(); } else if (playing) awake(); });
addEventListener("pagehide", keep);

// ---------- trip numbers
// Quiet driving time between one hunt (or milestone) and the next, in seconds: a new random wait from this range each time.
const WAIT = { real: [120, 300], play: [25, 60] };
let sinceFind = 0, wait = 120, due = null;
const rest = () => { sinceFind = 0; wait = rnd(...(mode == "real" && !save.trip.hunts ? [30, 60] : WAIT[mode])); }; // the first hunt of a trip comes soon
function travelled(m, dt) {
  const mi = m / MI, was = save.miles; save.miles += mi; save.trip.miles += mi; save.trip.secs += dt; sinceFind += dt;
  const hit = CONTENT.miles.find(([x]) => was < x && save.miles >= x); if (hit) due = hit;
  if (due && sinceFind > 20 && !hunt) { const hit = due; due = null; wait = Math.max(wait, sinceFind + 10); toast(`${hit[0].toLocaleString("en-US")} ${hit[0] == 1 ? "mile" : "miles"} explored!`, hit[1] + "."); confetti(120); }
}
const mph = () => save.trip.secs > 5 ? (save.trip.miles - (save.trip.from || 0)) / (save.trip.secs / 3600) : 0;
function paintDash() {
  const n = uniq(), R = CONTENT.ranks, i = R.findLastIndex ? R.findLastIndex(r => n >= r[0]) : R.filter(r => n >= r[0]).length - 1, nx = R[i + 1];
  $("sSpeed").textContent = Math.round(me.speed * 2.23694); $("sMiles").textContent = save.trip.miles.toFixed(1); $("sAvg").textContent = Math.round(mph()); $("sTre").textContent = save.trip.tre; $("sAni").textContent = save.trip.ani;
  $("rankName").textContent = R[i][1]; $("rankBar").style.width = (nx ? (n - R[i][0]) / (nx[0] - R[i][0]) * 100 : 100) + "%"; $("rankNext").textContent = nx ? `${nx[0] - n} more to ${nx[1]}` : "Top rank reached"; $("bookN").textContent = n;
}

// ---------- hiding things beside the road
let roadsCache = null, roadsAt = 0;
function roads() {
  if (mode == "play") return roadsCache ||= ISLAND.edges.map(e => e.pts.map(ISLAND.ll));
  if (roadsCache && performance.now() - roadsAt < 4000) return roadsCache; roadsAt = performance.now();
  try { return roadsCache = map.querySourceFeatures("omt", { sourceLayer: "transportation", filter: ["match", ["get", "class"], ROADS, true, false] }).flatMap(f => f.geometry.type == "LineString" ? [f.geometry.coordinates] : f.geometry.type == "MultiLineString" ? f.geometry.coordinates : []); } catch { return roadsCache = []; }
}
function spots(min, max, maxRel) { // roadside points at a distance, within an angle of where we're heading
  const out = [], o = here();
  for (const l of roads()) for (let i = 1; i < l.length; i++) {
    const a = l[i - 1], b = l[i]; if (gap(o, a) > max + 500 && gap(o, b) > max + 500) continue; const L = gap(a, b), n = Math.max(1, Math.round(L / 45));
    for (let j = 0; j < n; j++) { const t = (j + Math.random()) / n, p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], d = gap(o, p); if (d < min || d > max) continue; const r = Math.abs(turnDiff(me.head, bear(o, p))); if (r <= maxRel) out.push({ p, r, side: d * Math.sin(r * Math.PI / 180), b: bear(a, b) }); }
  }
  return out;
}
function choose() {
  const r = Math.random(), want = r < .1 ? 3 : r < .38 ? 2 : 1, roll = Math.random(), any = k => ALL.some(x => x.k == k && save.found[x.id]), sort = !any("animals") ? "animals" : !any("gear") ? "gear" : roll < .34 ? "animals" : roll < .54 ? "gear" : "", fits = x => sort ? x.k == sort : x.k != "animals" && x.k != "gear";
  const same = ALL.filter(x => x.rare == want && fits(x)), news = same.filter(x => !save.found[x.id]), anyNew = ALL.filter(x => !save.found[x.id]);
  return pick(news.length && Math.random() < .92 ? news : anyNew.length && Math.random() < .6 ? anyNew : same.length ? same : ALL);
}
const clueFor = it => { const c = CONTENT.clues[it.k]; return it.k == "animals" || it.k == "gear" ? c[+it.id.slice(1)] : pick(c); };
// A hunt: one hint, a few bushes by the road, and only one of them has somebody in it.
let hunt = null, said = null; // said: a short message that takes over the hint sign for a moment
const inView = x => { const q = map.project(x.p), top = innerWidth > 1400 ? 130 : 215; return q.y > top && q.y < innerHeight * .9 && q.x > room.l + 50 && q.x < innerWidth - room.r - 110; }; // not under a sign
const tell = (a, b, secs = 4) => { said = { a, b, till: performance.now() + secs * 1000 }; };
function hide(p, road, it) {
  const q = shift(p, road + (Math.random() < .5 ? 90 : -90), mode == "play" ? 19 : rnd(17, 24)); if (live.some(l => gap(l.q, q) < Math.max(70, 80 * 58700 / 2 ** (zAuto + huntZoom())))) return null; // about 80 pixels apart, so each can be tapped
  const el = document.createElement("div"); el.className = "it " + (it ? "real" : "empty"); el.innerHTML = `<button aria-label="Look in this bush"><span class="pad"></span><img alt="">${it ? '<img class="peek" alt="">' : ""}</button>`;
  el.querySelectorAll("img").forEach((im, i) => ART.bake("b" + i).then(u => { if (!im.dataset.set) im.src = u; }));
  const l = { it, q, el, in: el.firstChild, mk: new maplibregl.Marker({ element: el, anchor: "bottom", opacityWhenCovered: "1" }).setLngLat(q).addTo(map) };
  l.in.addEventListener("pointerdown", e => { e.preventDefault(); look(l); }); l.in.addEventListener("click", () => look(l)); live.push(l); return l;
}
function look(l) {
  if (l.got || !playing) return; if (l.it) return found(l);
  leave(l); note(196, 0, .2); note(147, .12, .3); tell("Just a bush!", "Keep looking, it's still out there.", 2.6);
}
function leave(l) { l.got = true; l.el.classList.add("bye"); setTimeout(() => l.mk.remove(), 650); }
function endHunt() { live.forEach(l => { if (!l.got) leave(l); }); hunt = null; rest(); }
function stock() {
  const play = mode == "play", v = Math.max(me.speed, 7); live = live.filter(l => !l.got);
  if (hunt) {
    const d = gap(here(), hunt.q), back = Math.abs(turnDiff(me.head, bear(here(), hunt.q))) > 100; if (d < 260) hunt.close = true;
    if ((back && d > Math.max(190, v * 8)) || d > Math.max(1300, v * 60)) { endHunt(); tell("It slipped away!", "Keep your eyes open. Something else will hide soon.", 6); note(330, 0, .25); note(262, .16, .4); keep(); }
    return;
  }
  if (sinceFind < wait || me.speed < 2 || !$("book").hidden) return; // quiet time, parked, or busy in the collection
  const c = spots(play ? 150 : v * 11, play ? 420 : v * 34, 26).sort((a, b) => a.side - b.side), seen = c.filter(inView), near = (seen.length ? seen : c).filter(x => x.side < 45), late = sinceFind - wait; if (!c.length && late < 10) return;
  const it = choose(), x = c.length ? pick(near.length ? near : (seen.length ? seen : c).slice(0, 4)) : { p: shift(here(), me.head, v * 13), b: me.head }; hunt = hide(x.p, x.b, it); if (!hunt) return;
  hunt.clue = clueFor(it); hunt.t = performance.now(); save.trip.hunts = (save.trip.hunts || 0) + 1; note(880, 0, .25, .1, "sine"); note(1175, .16, .5, .1, "sine");
  const d = gap(here(), hunt.q), fake = spots(Math.max(90, d * .5), d * 1.7, 60).filter(inView); for (let i = 0, n = 0; i < 14 && n < 3 && fake.length; i++) { const f = pick(fake); if (hide(f.p, f.b)) n++; }
}
function found(l) {
  said = null;
  const im = l.el.querySelector("img"); im.dataset.set = 1; ART.bake(l.it.id).then(u => im.src = u); l.got = true; l.el.className = "it got r" + l.it.rare; setTimeout(() => l.mk.remove(), 800); endHunt(); save.trip.spotted = (save.trip.spotted || 0) + 1;
  const { it } = l, n0 = uniq(), first = !save.found[it.id]; save.found[it.id] = (save.found[it.id] || 0) + 1; save.trip[it.k == "animals" ? "ani" : "tre"]++; const joined = first && autoWear(it); save.trip.kinds[it.k] = 1; save.best = Math.max(save.best, save.trip.tre + save.trip.ani);
  chime(it.rare); if (it.rare > 1) confetti(it.rare == 3 ? 320 : 150); else sparkle();
  const n1 = uniq(), up = first && CONTENT.ranks.find(r => r[0] == n1 && n1 > n0);
  if (up) { setTimeout(() => { toast(`New rank: ${up[1]}!`, `${n1} different finds so far.`); confetti(160); }, 900); }
  else if (joined) toast(...joined);
  else if (save.found[it.id] == 2) toast(`${it.name} turned gold!`, "That's your second one, so the sticker is now shiny.");
  if (!$("card").hidden) { if (!up && !joined) toast(`Found: ${it.name}`, "It's waiting in your collection."); } else if ($("book").hidden) open(it, false);
  keep(); paintDash();
}

// ---------- dressing up the car, and the animals that run along behind it
const dress = (el, wear = save.wear) => { el.innerHTML = ART.car(wear); el.querySelector(".plate").textContent = (prefs.plate || "GO FIND").toUpperCase(); if (wear.logo) ART.bake(wear.logo).then(u => el.querySelector(".logo")?.setAttribute("href", u)); };
let crew = [], path = [];
function restyle() {
  dress($("car")); const w = save.wear;
  $("pals").innerHTML = w.pals.map(() => '<div class="pal"><img alt=""></div>').join(""); crew = [...$("pals").children]; w.pals.forEach((id, i) => ART.bake(id).then(u => { if (crew[i]) crew[i].firstChild.src = u; }));
  if (map && map.isStyleLoaded() !== undefined && restyle.trail !== w.trail) { if (restyle.trail !== undefined) map.setStyle(style()); } restyle.trail = w.trail;
}
const wearing = it => it.k == "gear" ? save.wear[it.slot] == it.id : it.k == "animals" ? save.wear.pals.includes(it.id) : save.wear.logo == it.id;
function toggleWear(it, as) { // as "logo" puts an animal on the badge instead of behind the car
  const w = save.wear, p = w.pals, i = p.indexOf(it.id);
  if (it.k == "gear") w[it.slot] = w[it.slot] == it.id ? null : it.id; else if (as == "logo" || it.k != "animals") w.logo = w.logo == it.id ? null : it.id; else if (i >= 0) p.splice(i, 1); else { p.push(it.id); if (p.length > 3) p.shift(); }
  note(660, 0, .2); note(990, .08, .3); restyle(); keep();
}
function autoWear(it) { // the first finds are put to use straight away
  const w = save.wear; if (it.k == "animals" && w.pals.length < 3) { toggleWear(it); return [`${it.name} is coming with us!`, "Look behind the car."]; }
  if (it.k == "gear" && !w[it.slot]) { toggleWear(it); return [`${it.name}: on!`, "Change our car any time in the garage."]; }
}
function runCrew() { // each animal follows the exact path the car took
  if (!crew.length) return; const o = here(), last = path[path.length - 1]; if (!last || gap(last, o) > 2.5) { if (last && gap(last, o) > 300) path = []; path.push(o); if (path.length > 160) path.shift(); }
  const s = 2 ** (17 - zoom) * Math.cos(me.lat * Math.PI / 180) * (innerHeight < 700 ? .8 : 1), rest = me.speed < .7;
  crew.forEach((el, n) => {
    let need = (76 + n * 34) * s, a = o, i = path.length - 1, q; for (; i >= 0; i--) { const d = gap(a, path[i]); if (d >= need && d > 0) { const t = need / d; q = [a[0] + (path[i][0] - a[0]) * t, a[1] + (path[i][1] - a[1]) * t]; break; } need -= d; a = path[i]; }
    q ||= shift(a, me.head + 180, need); q = shift(q, me.cam + 90, (n % 2 ? 1 : -1) * (crew.length > 1 ? 17 : 0) * s); const p = map.project(q), w = el.offsetWidth;
    el.style.transform = `translate(${Math.max(p.x - w / 2, innerWidth > 760 ? room.l + 8 : 0)}px,${p.y - w * .8}px)`; el.classList.toggle("rest", rest);
  });
}

// ---------- find card
const card = { id: null, left: 0, pinned: false };
function open(it, pinned) {
  const el = $("card"); hush(); card.id = it.id; card.pinned = pinned; card.left = card.all = it.story ? 40 : 26;
  el.className = `${it.k} r${it.rare}`; $("cImg").src = ""; ART.bake(it.id).then(u => { if (card.id == it.id) $("cImg").src = u; });
  $("cTag").textContent = RARE[it.rare]; $("cName").textContent = it.name; $("cKind").textContent = it.kind + (save.found[it.id] > 1 ? ` · found ${save.found[it.id]} times` : ""); $("cFact").textContent = it.fact;
  $("cStoryBox").hidden = !it.story; $("cStoryH").textContent = it.name + "'s story"; $("cStory").textContent = it.story || ""; $("cTimer").hidden = pinned; useLabel(); $("cClose").textContent = pinned ? "Close" : "Keep exploring";
  el.hidden = false; el.querySelector(".txt").scrollTop = 0; if (!pinned && prefs.voice) say(it);
}
const useLabel = () => { const it = item(card.id), on = wearing(it); $("cUse").textContent = it.k == "gear" ? (on ? "Take it off" : "Put it on our car") : it.k == "animals" ? (on ? "Stop following" : "Follow our car") : on ? "Remove our logo" : "Make it our logo"; };
$("cUse").onclick = () => { pin(); toggleWear(item(card.id)); useLabel(); };
function shut() { $("card").hidden = true; card.id = null; hush(); }
$("cClose").onclick = shut; $("cRead").onclick = () => { if (synth.speaking) hush(); else { pin(); say(item(card.id)); } };
const pin = () => { card.pinned = true; $("cTimer").hidden = true; };
$("card").addEventListener("pointerdown", e => { if (!e.target.closest("button")) pin(); }); $("card").querySelector(".txt").addEventListener("scroll", e => { if (e.target.scrollTop > 4) pin(); });

// ---------- collection
let tab = "a";
const tabs = [...Object.entries(KINDS).map(([k, v]) => [k, v[1]]), ["c", "Garage"], ["t", "Trip log"]];
function book() {
  const of = k => ALL.filter(x => x.id[0] == k);
  $("tabs").innerHTML = tabs.map(([k, n]) => `<button role="tab" id="tab-${k}" aria-selected="${k == tab}">${n}${k == "t" || k == "c" ? "" : `<small>${of(k).filter(x => save.found[x.id]).length}/${of(k).length}</small>`}</button>`).join("");
  tabs.forEach(([k]) => $("tab-" + k).onclick = () => { tab = k; book(); });
  $("tab-" + tab).scrollIntoView({ block: "nearest", inline: "center" });
  if (tab == "t") return log(); if (tab == "c") return garage();
  $("pane").innerHTML = `<div class="grid">${of(tab).map(x => { const n = save.found[x.id]; return n ? `<button class="tok r${x.rare} ${n > 1 ? "gold" : ""}" data-id="${x.id}"><img alt=""><span>${x.name}</span><small>${x.k == "animals" ? x.kind : RARE[x.rare]}</small></button>` : `<div class="tok no" data-id="${x.id}"><img alt=""><span>Still hiding</span><small>${RARE[x.rare]}</small></div>`; }).join("")}</div>`;
  $("pane").querySelectorAll("[data-id]").forEach(b => { ART.bake(b.dataset.id).then(u => b.querySelector("img").src = u); if (b.tagName == "BUTTON") b.onclick = () => open(item(b.dataset.id), true); });
}
function garage() {
  const w = save.wear, got = ALL.filter(x => save.found[x.id]), tile = (x, as) => save.found[x.id] ? `<button data-id="${x.id}" data-as="${as}" aria-pressed="${as == "logo" ? w.logo == x.id : wearing(x)}" aria-label="${x.name}" title="${x.name}"><img alt=""></button>` : `<span data-id="${x.id}" role="img" aria-label="Still hiding"><img alt=""></span>`;
  const bay = (h, p, list, as) => `<div class="bay"><h3>${h}</h3><p>${p}</p><div class="rack">${list.map(x => tile(x, as)).join("")}</div></div>`, slot = k => ALL.filter(x => x.slot == k), beasts = got.filter(x => x.k == "animals"), badges = got.filter(x => x.k != "gear"), y = $("pane").scrollTop;
  $("pane").innerHTML = `<div class="garageView"><div class="lift"><div class="show"></div><div class="crew">${w.pals.map(id => `<img data-id="${id}" alt="${item(id).name}">`).join("")}</div></div><div>
    ${bay("Who's following us?", beasts.length ? "Pick up to three animals to run behind the car." : "Catch an animal and it can run along behind the car.", beasts, "pal")}
    ${bay("Wings", "Found by the roadside, like everything else.", slot("wings"), "gear")}${bay("On the roof", "One at a time, or it gets wobbly.", slot("top"), "gear")}${bay("Trail", "What the car leaves behind on the map.", slot("trail"), "gear")}
    <div class="bay"><h3>Paint</h3><p>Any color, any time.</p><div class="paints" role="radiogroup" aria-label="Paint"></div></div>
    ${bay("Our logo", badges.length ? "Tap any animal or treasure to put it on the car. Tap it again for the star." : "Anything you catch can become the logo on our car.", badges, "logo")}</div></div>`;
  dress($("pane").querySelector(".show")); setup(); $("pane").scrollTop = y;
  $("pane").querySelectorAll("[data-id]").forEach(b => { const im = b.tagName == "IMG" ? b : b.querySelector("img"); ART.bake(b.dataset.id).then(u => im.src = u); if (b.tagName == "BUTTON") b.onclick = () => { const { id, as } = b.dataset; toggleWear(item(id), as); garage(); $("pane").querySelector(`button[data-id="${id}"][data-as="${as}"]`)?.focus({ preventScroll: true }); }; });
}
function log() {
  const t = save.trip, bar = (n, a, b, done = a >= b) => `<div class="goal ${done ? "done" : ""}"><p><span>${n}</span><b>${done ? "Done!" : `${b % 1 || a % 1 ? a.toFixed(1) : a} of ${b}`}</b></p><span class="bar"><i style="width:${Math.min(100, a / b * 100)}%"></i></span></div>`, mins = Math.round(t.secs / 60);
  const next = CONTENT.miles.findIndex(m => save.miles < m[0]), from = next < 0 ? CONTENT.miles.length - 5 : Math.max(0, next - 2);
  $("pane").innerHTML = `<div class="big"><div><b>${t.miles.toFixed(1)}</b><span>miles this trip</span></div><div><b>${Math.round(mph())}</b><span>mph average while moving</span></div><div><b>${mins < 60 ? mins + " min" : Math.floor(mins / 60) + " h " + mins % 60 + " min"}</b><span>on the move</span></div><div><b>${t.tre}</b><span>treasures this trip</span></div><div><b>${t.ani}</b><span>animals this trip</span></div><div><b>${save.miles.toFixed(1)}</b><span>miles in all, over ${Math.max(1, save.trips)} ${save.trips > 1 ? "trips" : "trip"}</span></div></div>
  <div class="two"><div><h3>Goals for this trip</h3>${bar("Explore 10 miles", t.miles, 10)}${bar("Find 5 treasures", t.tre, 5)}${bar("Meet 3 animals", t.ani, 3)}${bar("Find one of each: animal, science, math, art", Object.keys(t.kinds).length, 4)}<button id="reset" class="sign green">Start a new trip</button></div>
  <div><h3>How far have we gone?</h3>${CONTENT.miles.slice(from, from + 5).map(([m, s]) => `<div class="stone ${save.miles < m ? "no" : ""}"><b>${m.toLocaleString("en-US")} mi</b><span>${s}</span><span>${save.miles >= m ? "Done!" : Math.floor(save.miles / m * 100) + "%"}</span></div>`).join("")}<p class="stone"><b>Spotted</b><span>${t.spotted || 0} of ${t.hunts || 0} hiding places this trip</span></p><p class="stone"><b>Best trip</b><span>${save.best} finds</span></p></div></div>
  <div class="wipe"><button id="wipe" class="sign">Reset all achievements</button><div id="wipeAsk" hidden><p><b>Erase everything we've earned?</b> Every find, rank, mile and piece of car gear goes, for real drives and practice. This can't be undone.</p><button id="wipeNo" class="sign green">Keep it</button><button id="wipeYes" class="sign red">Yes, erase it all</button></div></div>`;
  const ask = on => { $("wipe").hidden = on; $("wipeAsk").hidden = !on; $(on ? "wipeNo" : "wipe").focus({ preventScroll: true }); if (on) $("wipeAsk").scrollIntoView({ block: "nearest" }); };
  $("wipe").onclick = () => ask(true); $("wipeNo").onclick = () => ask(false); $("wipeYes").onclick = wipe;
  $("reset").onclick = e => { if (e.target.dataset.sure) { save.trip = newTrip(); save.trips++; keep(); paintDash(); log(); } else { e.target.dataset.sure = 1; e.target.textContent = "Tap again to reset this trip's numbers"; } };
}
function wipe() { // clears both real and practice saves; paint, plate and sound settings stay
  for (const m of ["real", "play"]) try { localStorage.removeItem("rw-" + m); } catch { }
  endHunt(); due = said = null; save = fresh(); save.trips = 1; restyle(); paintDash(); keep(); book(); $("pane").scrollTop = 0; toast("All reset!", "Every animal and treasure is hiding again.");
}
$("bBook").onclick = () => { shut(); $("toast").classList.remove("on"); $("book").hidden = false; book(); }; $("bGar").onclick = () => { tab = "c"; $("bBook").click(); }; $("bkClose").onclick = () => { $("book").hidden = true; shut(); };

// ---------- toasts, radar, confetti
let toastT; function toast(a, b) { const t = $("toast"); t.innerHTML = "<b></b><span></span>"; t.firstChild.textContent = a; t.lastChild.textContent = b; t.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("on"), 4600); }
function radar() {
  if (said && performance.now() > said.till) said = null; $("radar").hidden = !hunt && !said; $("radar").classList.toggle("hot", !!hunt && !said && !!hunt.close); if (said) { $("radWhat").textContent = said.a; $("radWhere").textContent = said.b; return; } if (!hunt) return;
  const d = gap(here(), hunt.q), a = turnDiff(me.head, bear(here(), hunt.q)), side = Math.abs(a) > 100 ? "behind us" : Math.abs(a) < 10 ? "" : a < 0 ? "on the left" : "on the right";
  $("radWhat").textContent = hunt.clue;
  $("radWhere").textContent = performance.now() - hunt.t < 5000 ? "It's hiding in a bush. Find it and tap it!" : Math.abs(a) > 100 ? "Quick, it's behind us!" : d < 130 ? "So close! " + (side ? "Look " + side + "." : "Look right ahead.") : d < 320 ? "Getting warmer..." : "Watch for a bush that moves.";
  hunt.el.classList.toggle("hot", d < 130);
}
const fx = $("fx"), fc = fx.getContext("2d"), COL = ["#ffcb05", "#ff5fa8", "#22b8e6", "#58d06a", "#ff8b2b", "#a679ff", "#ffffff"]; let bits = [];
function confetti(n) { if (calm) return; const w = innerWidth, h = innerHeight; for (let i = 0; i < n; i++) { const side = i % 3, s = rnd(.55, 1.15) * h; bits.push({ x: side == 0 ? 0 : side == 1 ? w : w / 2 + rnd(-60, 60), y: side == 2 ? h * .62 : h * .85, vx: side == 0 ? rnd(.1, .75) * w : side == 1 ? -rnd(.1, .75) * w : rnd(-.35, .35) * w, vy: -s * 1.15, r: rnd(0, 6), vr: rnd(-9, 9), s: rnd(7, 14), c: pick(COL), k: i % 4, t: 0, l: rnd(2.2, 3.8) }); } if (bits.length > 520) bits = bits.slice(-520); }
function sparkle() { if (calm) return; const p = map.project(here()); for (let i = 0; i < 34; i++) { const a = rnd(0, 6.28), v = rnd(120, 420); bits.push({ x: p.x, y: p.y - 60, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 160, r: 0, vr: rnd(-3, 3), s: rnd(8, 17), c: pick(["#fff", "#ffe27a", "#ffcb05"]), k: 4, t: 0, l: rnd(.6, 1.2) }); } }
let inked = false;
function drawFx(dt) {
  if (!bits.length) { if (inked) { fc.clearRect(0, 0, fx.width, fx.height); inked = false; } return; }
  if (fx.width != innerWidth || fx.height != innerHeight) { fx.width = innerWidth; fx.height = innerHeight; } fc.clearRect(0, 0, fx.width, fx.height); inked = true;
  for (const b of bits) { b.t += dt; b.vy += innerHeight * .95 * dt; b.vx *= 1 - .9 * dt; b.vy *= 1 - .55 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.vr * dt; fc.save(); fc.globalAlpha = clamp((b.l - b.t) * 2, 0, 1); fc.translate(b.x, b.y); fc.rotate(b.r); fc.fillStyle = b.c; const s = b.s;
    if (b.k == 4) { fc.beginPath(); for (let i = 0; i < 8; i++) { const R = i % 2 ? s * .25 : s; fc.lineTo(Math.cos(i * .785) * R, Math.sin(i * .785) * R); } fc.fill(); } else if (b.k == 3) { fc.beginPath(); fc.arc(0, 0, s * .45, 0, 7); fc.fill(); } else { fc.scale(1, Math.cos(b.t * 9 + b.s)); fc.fillRect(-s / 2, -s * .3, s, s * .6); } fc.restore(); }
  bits = bits.filter(b => b.t < b.l && b.y < innerHeight + 60);
}

// ---------- main loop
let lastT = 0, slow = 0, tick = 0;
function loop(t) {
  requestAnimationFrame(loop); const dt = Math.min((t - lastT) / 1000 || 0, .1); lastT = t; if (!map) return;
  const paused = !$("book").hidden && mode == "play"; if (!paused) { if (mode == "play") stepPlay(dt); else stepReal(dt); }
  const off = turnDiff(me.cam, me.head), k = 1 - Math.exp(-dt * 2.4); me.cam = (me.cam + off * k + 360) % 360; me.lean += (clamp(off * .28, -13, 13) - me.lean) * k * 2;
  const zt = (innerWidth < 761 ? 16.5 : 17) - clamp((me.speed - 12) / 22, 0, 1) * 1.15; zAuto += (zt - zAuto) * (1 - Math.exp(-dt * .6)); zUser += ((hunt && !hunt.free ? huntZoom() : prefs.zoom) - zUser) * (1 - Math.exp(-dt * 9)); zoom = zAuto + zUser;
  if ($("book").hidden) { const f = freeSpace(), e = 1 - Math.exp(-dt * 4); for (const k in room) room[k] += (f[k] - room[k]) * e; map.jumpTo({ center: here(), bearing: me.cam, zoom, padding: { top: room.t, bottom: 0, left: room.l, right: room.r } }); const p = map.project(here()), w = $("car").offsetWidth; $("car").style.transform = `translate(${p.x - w / 2}px,${p.y - w * .78}px) rotate(${me.lean}deg)`; $("radar").style.left = (innerWidth > 760 ? clamp((room.l + innerWidth - room.r) / 2, 190, innerWidth) : innerWidth / 2) + "px"; $("toast").style.left = $("radar").style.left; $("toast").style.maxWidth = innerWidth > 760 && room.r > 20 ? Math.min(440, innerWidth - room.l - room.r - 24) + "px" : ""; runCrew(); }
  drawFx(dt);
  if (!card.pinned && !$("card").hidden) { if (!(synth && synth.speaking)) card.left -= dt; $("cTimer").style.transform = `scaleX(${clamp(card.left / card.all, 0, 1)})`; if (card.left <= 0) shut(); }
  if ((slow += dt) > .25) { slow = 0; tick++; const H = map.getContainer().clientHeight;
    for (const l of live) { const d = gap(here(), l.q), y = map.project(l.q).y; l.in.style.transform = `scale(${clamp(1.12 - d / 700, .52, 1.1)})`; l.el.style.zIndex = Math.round(clamp(y, 0, H)); l.el.style.visibility = Math.abs(turnDiff(me.cam, bear(here(), l.q))) > 88 && d > 260 ? "hidden" : ""; }
    if (playing) { paintDash(); radar(); if (tick % 20 == 0) keep(); }
    const p = here(), q = trail[trail.length - 1]; if (!q || gap(q, p) > 9) { trail.push(p); if (trail.length > 55) trail.shift(); map.getSource("trail")?.setData(trailData()); }
    if (tick % 3 == 0 && !paused) stock(); }
}

// ---------- menu
function begin(m) {
  save = load("rw-" + m, fresh()); if (!save.trips || Date.now() - save.trip.last > 45 * 6e4) { save.trip = newTrip(); save.trips++; }
  if (save.trip.clock != 2) { if (m == "real") { save.trip.from = save.trip.miles; save.trip.secs = 0; } save.trip.clock = 2; }
  document.body.classList.remove("menu"); $("menu").hidden = true; playing = true; path = []; restyle.trail = undefined; restyle(); if (m == "play") map.setStyle(style()); mode = m; rest(); hunt = null; due = null; said = null; live.forEach(l => l.mk.remove()); live = []; if (m == "real" && save.trip.wait) { sinceFind = save.trip.since || 0; wait = save.trip.wait; if (!save.trip.hunts) wait = Math.min(wait, sinceFind + 30); } if (m == "play") wait = 12;
  if (m == "real") world("real"); else frameUp(); $("turns").hidden = m == "real"; $("goReal").disabled = false; paintDash(); awake(); keep();
}
const unlock = () => { try { ac ||= new (window.AudioContext || webkitAudioContext)(); ac.resume(); } catch { } };
$("goPlay").onclick = () => { unlock(); stopReal(); begin("play"); toast("Welcome to Practice Island", "Pick your turns with the arrows, and watch for a hint."); };
$("goReal").onclick = () => { unlock(); if (!navigator.geolocation || !isSecureContext) { $("menuMsg").textContent = "This browser can't share its location with the game. Try a phone or tablet, or take a practice drive."; return; } stopReal(); $("goReal").disabled = true; $("menuMsg").textContent = "Looking for our car. Please allow location if the screen asks."; watch = navigator.geolocation.watchPosition(onFix, gpsError, { enableHighAccuracy: true, maximumAge: 1000, timeout: 25000 }); };
$("bMenu").onclick = () => { keep(); shut(); playing = false; stopReal(); try { lock?.release(); } catch { } $("turns").hidden = true; $("menu").hidden = false; document.body.classList.add("menu"); $("menuMsg").textContent = "Your trip is saved. Start again within 45 minutes to carry on with it."; if (mode == "real") { home(); world("play"); } else frameUp(); };
$("tL").onclick = () => steer(drive.want == "L" ? null : "L"); $("tR").onclick = () => steer(drive.want == "R" ? null : "R");
addEventListener("keydown", e => { if (e.key == "Escape") { if (!$("card").hidden) shut(); else if (!$("book").hidden) $("bkClose").click(); } if (playing && mode == "play" && $("book").hidden) { if (e.key == "ArrowLeft") $("tL").click(); if (e.key == "ArrowRight") $("tR").click(); } });
const PAINTS = [["#f4f6f8", "White"], ["#b9c0ca", "Silver"], ["#5b616c", "Grey"], ["#23262d", "Black"], ["#1f56b8", "Blue"], ["#c3172f", "Red"], ["#ff5fa8", "Unicorn pink"], ["#22b573", "Dragon green"]];
function setup() {
  root.style.setProperty("--paint", prefs.paint); document.querySelectorAll(".plate").forEach(t => t.textContent = (prefs.plate || "GO FIND").toUpperCase()); $("bSound").setAttribute("aria-pressed", prefs.sound); $("bVoice").setAttribute("aria-pressed", prefs.voice);
  document.querySelectorAll(".paints").forEach(d => d.innerHTML = PAINTS.map(([c, n]) => `<button role="radio" aria-checked="${c == prefs.paint}" aria-label="${n}" title="${n}" style="--p:${c}" data-c="${c}"></button>`).join("")); store("rw-prefs", prefs);
}
document.addEventListener("click", e => { const c = e.target.dataset?.c, d = e.target.closest?.(".paints"); if (c && d) { prefs.paint = c; setup(); d.querySelector("[aria-checked=true]").focus({ preventScroll: true }); } });
$("plateIn").oninput = e => { prefs.plate = e.target.value.trim(); setup(); };
$("bSound").onclick = () => { prefs.sound = !prefs.sound; setup(); if (prefs.sound) { unlock(); chime(1); } }; $("bVoice").onclick = () => { prefs.voice = !prefs.voice; setup(); if (!prefs.voice) hush(); toast(prefs.voice ? "Reading aloud is on" : "Reading aloud is off", prefs.voice ? "New finds are read out for the whole car." : "Tap “Read it to me” on any card."); };

// ---------- zoom: buttons, pinch, mouse wheel or the + and - keys; the choice is remembered
const Z = [-2, 1.6];
const huntZoom = () => clamp(prefs.zoom, -.5, .6); // during a hunt the bushes must be easy to see, unless someone zooms by hand
function zoomTo(z) { if (hunt) hunt.free = true; prefs.zoom = clamp(z, ...Z); $("zOut").disabled = prefs.zoom <= Z[0]; $("zIn").disabled = prefs.zoom >= Z[1]; store("rw-prefs", prefs); }
$("zIn").onclick = () => zoomTo(prefs.zoom + .6); $("zOut").onclick = () => zoomTo(prefs.zoom - .6);
let pinch = null; const apart = e => Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY) || 1;
$("map").addEventListener("touchstart", e => { pinch = playing && e.touches.length == 2 ? { d: apart(e), z: prefs.zoom } : null; }, { passive: true });
$("map").addEventListener("touchmove", e => { if (!pinch || e.touches.length != 2) return; e.preventDefault(); zoomTo(pinch.z + Math.log2(apart(e) / pinch.d)); }, { passive: false });
$("map").addEventListener("wheel", e => { if (!playing) return; e.preventDefault(); zoomTo(prefs.zoom - clamp(e.deltaY, -100, 100) / 250); }, { passive: false });
addEventListener("keydown", e => { if (!playing || !$("book").hidden || e.ctrlKey || e.metaKey) return; if (e.key == "+" || e.key == "=") $("zIn").click(); if (e.key == "-") $("zOut").click(); });
zoomTo(prefs.zoom);

function home() { const id = [...ISLAND.nodes[ISLAND.start].e][0], E = ISLAND.edges[id]; enter(id, E.u == ISLAND.start ? 1 : -1); const p = ISLAND.ll(drive.pts[0]); me.lng = p[0]; me.lat = p[1]; me.head = me.cam = compass(drive.pts[0], drive.pts[2]); me.speed = 10; }
restyle(); $("plateIn").value = prefs.plate; setup(); home();
try { world("play"); requestAnimationFrame(loop); } catch (e) { $("menuMsg").textContent = "This browser can't draw the 3D map. Try a newer phone, tablet or computer."; $("goReal").disabled = $("goPlay").disabled = true; }
}
