// Practice Island: a made-up place with the same layer names as the real map, so one map style draws both.
window.ISLAND = (() => {
  let seed = 20; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const N = 13, GAP = 225, half = (N - 1) / 2, D = 111320;
  const ll = p => [p[0] / D, p[1] / D];
  const rim = (r, wob, n = 90, ph = 0) => Array.from({ length: n + 1 }, (_, i) => { const a = i / n * 2 * Math.PI, k = r * (1 + wob * Math.sin(3 * a + ph) + wob * .6 * Math.sin(7 * a + 2 + ph)); return [k * Math.cos(a), k * Math.sin(a)]; });
  const lakeC = [330, 300], lake = rim(170, .12, 50, 1).map(p => [p[0] + lakeC[0], p[1] + lakeC[1]]);
  const inLake = (x, y, m = 0) => Math.hypot(x - lakeC[0], y - lakeC[1]) < 200 + m;

  // road network: a wobbly grid with some streets missing and no dead ends
  const nodes = [], at = {};
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const x = (i - half) * GAP, y = (j - half) * GAP; if (Math.hypot(x, y) < 1330) { at[i + "," + j] = nodes.length; nodes.push({ p: [x + (R() - .5) * 90, y + (R() - .5) * 90], e: new Set() }); } }
  let edges = [];
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) for (const [a, b] of [[1, 0], [0, 1]]) { const u = at[i + "," + j], v = at[(i + a) + "," + (j + b)]; if (u != null && v != null && R() > .2) edges.push([u, v, a ? j == 6 : i == 6]); }
  for (let cut = true; cut;) { const deg = {}; edges.forEach(([u, v]) => { deg[u] = (deg[u] || 0) + 1; deg[v] = (deg[v] || 0) + 1; }); const k = edges.filter(([u, v]) => deg[u] > 1 && deg[v] > 1); cut = k.length < edges.length; edges = k; }
  const start = at["6,6"], seen = new Set([start]); for (let q = [start]; q.length;) { const n = q.pop(); edges.forEach(([u, v]) => { const o = u == n ? v : v == n ? u : null; if (o != null && !seen.has(o)) { seen.add(o); q.push(o); } }); }
  edges = edges.filter(e => seen.has(e[0])).map(([u, v, main], id) => {
    const a = nodes[u].p, b = nodes[v].p, nx = -(b[1] - a[1]), ny = b[0] - a[0], k = (R() - .5) * .3, c = [(a[0] + b[0]) / 2 + nx * k, (a[1] + b[1]) / 2 + ny * k];
    const pts = Array.from({ length: 13 }, (_, i) => { const t = i / 12, s = 1 - t; return [s * s * a[0] + 2 * s * t * c[0] + t * t * b[0], s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]]; });
    nodes[u].e.add(id); nodes[v].e.add(id); return { id, u, v, main, pts };
  });
  const cell = {}, key = (x, y) => Math.round(x / 40) + "," + Math.round(y / 40);
  edges.forEach(e => e.pts.forEach(p => (cell[key(...p)] ||= []).push(p)));
  const road = (x, y) => { let m = 1e9; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) (cell[key(x + i * 40, y + j * 40)] || []).forEach(p => m = Math.min(m, Math.hypot(p[0] - x, p[1] - y))); return m; };

  const F = (type, coordinates, properties = {}) => ({ type: "Feature", properties, geometry: { type, coordinates } }), FC = features => ({ type: "FeatureCollection", features });
  const area = (pts, pr) => F("Polygon", [pts.map(ll)], pr);
  const houses = [], trees = [];
  edges.forEach(e => { for (const side of [-1, 1]) for (const t of [3, 6, 9]) {
    if (R() < .38) continue; const a = e.pts[t - 1], b = e.pts[t + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, w = 9 + R() * 8, d = 8 + R() * 5, o = side * (27 + d);
    const c = [e.pts[t][0] - uy * o, e.pts[t][1] + ux * o]; if (inLake(...c, 25) || road(...c) < 25) continue;
    const town = Math.hypot(...c) < 480, h = town ? 10 + R() * R() * 46 : 5 + R() * 5;
    const q = [[-w, -d], [w, -d], [w, d], [-w, d], [-w, -d]].map(([i, j]) => [c[0] + ux * i - uy * j, c[1] + uy * i + ux * j]); houses.push({ c, f: area(q, { render_height: h, render_min_height: 0 }) });
  } });
  for (let i = 0; i < 2600 && trees.length < 750; i++) { const x = (R() - .5) * 3000, y = (R() - .5) * 3000, r = Math.hypot(x, y); if (r > 1450 || r < 260 || inLake(x, y, 8) || road(x, y) < 24 || houses.some(h => Math.hypot(h.c[0] - x, h.c[1] - y) < 24)) continue; trees.push(F("Point", ll([x, y]), { k: R() < .5 ? 0 : 1, s: .7 + R() * .6 })); }
  const blob = (x, y, r, c) => area(rim(r, .1, 40, x).map(p => [p[0] + x, p[1] + y]), { class: c });
  return {
    nodes, edges, ll, start,
    layers: {
      sand: FC([area(rim(1620, .035), {})]), land: FC([area(rim(1540, .035), {})]), landcover: FC([blob(-700, 500, 260, "wood"), blob(600, -700, 300, "wood"), blob(-500, -800, 220, "wood")]), park: FC([blob(-380, -260, 190, "park"), blob(120, 820, 230, "park"), blob(900, 200, 170, "park")]),
      water: FC([area(lake, {})]), transportation: FC(edges.map(e => F("LineString", e.pts.map(ll), { class: e.main ? "primary" : "minor" }))), building: FC(houses.map(h => h.f)), trees: FC(trees)
    }
  };
})();
