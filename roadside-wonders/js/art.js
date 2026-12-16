// All pictures are drawn here as SVG on a 100 x 100 grid, then baked into shiny stickers.
window.ART = (() => {
  const K = "#231c2e";
  const C = (x, y, r, f, o = "") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${o}/>`;
  const L = (x, y, a, b, f, o = "") => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${o}/>`;
  const P = (d, f, o = "") => `<path d="${d}" fill="${f}" ${o}/>`;
  const S = (d, c, w, o = "") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${o}/>`;
  const M = s => s + `<g transform="matrix(-1 0 0 1 100 0)">${s}</g>`;
  const E = (x, y, r = 5.5) => C(x, y, r, K) + C(x + r * .32, y - r * .36, r * .38, "#fff") + C(x - r * .35, y + r * .4, r * .18, "#fff", 'opacity=".7"');
  const eyes = (dx, y, r) => E(50 - dx, y, r) + E(50 + dx, y, r);
  const blush = (dx, y, c = "#ff6f7d") => L(50 - dx, y, 5.5, 3.2, c, 'opacity=".5"') + L(50 + dx, y, 5.5, 3.2, c, 'opacity=".5"');
  const smile = (y, w = 5, c = K) => S(`M${50 - w} ${y}q${w / 2} ${w * .8} ${w} 0q${w / 2} ${w * .8} ${w} 0`, c, 2);
  const nose = (y, w = 5, c = K) => P(`M${50 - w} ${y}q${w} -${w * .7} ${w * 2} 0q-${w * .3} ${w} -${w} ${w}q-${w * .7} 0 -${w} -${w}z`, c) + L(48.5, y, w * .35, w * .16, "#fff", 'opacity=".6"');
  // soft light from the upper left over a head shape
  const lit = (x, y, a, b) => L(x - a * .35, y - b * .5, a * .42, b * .24, "#fff", `opacity=".22" transform="rotate(-18 ${x - a * .35} ${y - b * .5})"`);

  const animals = [
    // fox
    M(P("M14 12q16 4 26 22l-22 18q-9-20-4-40z", "#e8641b") + P("M19 20q9 4 14 14l-11 9q-5-11-3-23z", K)) +
    P("M50 24c26 0 38 16 38 32 0 10-10 18-20 24-6 5-11 10-18 10s-12-5-18-10C22 74 12 66 12 56c0-16 12-32 38-32z", "#f47b20") +
    M(P("M12 56c8-4 22 0 28 10 4 8 6 18 10 24-7 0-12-5-18-10C22 74 12 66 12 56z", "#fff4e6")) + P("M50 62l8 18q-3 10-8 10t-8-10z", "#fff4e6") + lit(50, 50, 36, 28) + eyes(17, 55, 5.5) + nose(76, 6),
    // raccoon
    M(C(24, 25, 12, "#6d7280") + C(24, 27, 6.5, "#e9ebf0")) + L(50, 56, 39, 33, "#9aa0ae") + P("M50 24q8 14 6 30H44q-2-16 6-30z", "#6d7280") +
    M(P("M47 50C38 40 18 42 11 58c2 12 14 16 22 13 9-3 14-12 14-21z", "#343242") + S("M44 43Q28 35 15 46", "#eef0f5", 5)) +
    L(50, 74, 17, 13, "#f3f4f8") + lit(50, 50, 36, 28) + M(C(32, 57, 8, "#fff", 'opacity=".12"')) + eyes(17, 57, 6) + nose(68, 6) + smile(78),
    // barn owl
    P("M50 8c27 0 38 20 38 44 0 26-16 40-38 40S12 78 12 52C12 28 23 8 50 8z", "#c98b45") + M(C(22, 30, 1.8, "#7c4e1f") + C(30, 18, 1.8, "#7c4e1f") + C(17, 66, 1.8, "#7c4e1f") + C(26, 82, 1.8, "#7c4e1f")) +
    P("M50 24c8-13 32-10 32 14 0 22-20 36-32 44-12-8-32-22-32-44 0-24 24-27 32-14z", "#fff6e6", 'stroke="#8a5725" stroke-width="3"') +
    M(P("M50 30q-10 6-14 22 8 8 14 10z", "#f1d9b4")) + eyes(15, 46, 7.5) + P("M50 50q6 6 4 13-2 6-4 7-2-1-4-7-2-7 4-13z", "#f5a3a0") + lit(50, 40, 36, 34),
    // hedgehog
    (() => { let d = ""; for (let i = 0; i <= 44; i++) { const a = Math.PI * (2 * i / 44), r = i % 2 ? 46 : 36; d += (i ? "L" : "M") + (50 + r * Math.cos(a)).toFixed(1) + " " + (52 + r * .95 * Math.sin(a)).toFixed(1); } return P(d + "z", "#6b4a35") + C(50, 50, 35, "#8a6146"); })() +
    (() => { let s = ""; for (let i = 0; i < 9; i++) s += S(`M${22 + i * 7} ${30 - Math.sin(i / 8 * 3.1) * 8}l${(i - 4) * .8} -6`, "#d9b590", 2.4); return s; })() +
    M(C(22, 48, 8, "#d9a77c") + C(22, 48, 4, "#b57a52")) + P("M50 40c22-8 32 8 30 22-2 16-16 26-30 26S22 78 20 62c-2-14 8-30 30-22z", "#f3d5b1") + eyes(14, 60, 5.5) + blush(22, 70) + L(50, 69, 6, 4.8, K) + C(48, 67.4, 1.5, "#fff") + smile(77, 4),
    // tree frog
    M(C(25, 32, 18, "#3fae49") + C(25, 31, 13, "#e5252a") + L(25, 31, 3.2, 9.5, K) + C(20, 25, 3, "#fff")) + P("M50 34c28 0 42 12 42 28S74 90 50 90 8 78 8 62s14-28 42-28z", "#56c94f") +
    P("M12 66c10 14 66 14 76 0-2 14-18 24-38 24S14 80 12 66z", "#d9f5a5") + S("M14 63q36 20 72 0", "#237a35", 3) + M(C(45, 50, 1.7, "#237a35") + P("M9 62l8 0-5 12z", "#2d6bd8")) + lit(50, 56, 34, 22) + blush(27, 59, "#ff9f4a"),
    // gentoo penguin
    P("M50 8c27 0 37 22 37 46 0 25-14 38-37 38S13 79 13 54C13 30 23 8 50 8z", "#26303f") + P("M22 34q28-20 56 0l-6 12q-22-14-44 0z", "#fff") +
    P("M50 52c16-10 29 0 28 14-1 16-13 26-28 26S23 82 22 66c-1-14 12-24 28-14z", "#f5f8fc") + lit(50, 40, 36, 36) + M(C(34, 46, 8.5, "#fff")) + eyes(16, 46, 5.5) + P("M38 59q12-9 24 0-4 10-12 13-8-3-12-13z", "#ff7d2a") + S("M39 60q11 4 22 0", "#b94a0f", 2) + blush(25, 64),
    // rabbit
    M(P("M34 42C20 30 20 4 30 3s15 18 14 36z", "#d8c3b4") + P("M34 34c-8-10-7-24-3-25s9 12 8 25z", "#ffa9b2")) + P("M50 32c26 0 36 14 36 30 0 18-16 29-36 29S14 80 14 62c0-16 10-30 36-30z", "#ead9cc") +
    M(C(41, 73, 11, "#fff8f2")) + lit(50, 55, 34, 26) + eyes(18, 58, 6) + P("M44 64h12q0 6-6 7-6-1-6-7z", "#ff7f90") + P("M46 80h8v7q-4 2-8 0z", "#fff", 'stroke="#c9b3a4" stroke-width="1.2"') + S("M50 80v7", "#c9b3a4", 1.2) + smile(76) + blush(27, 69),
    // honeybee
    M(L(24, 40, 20, 13, "#d6f1ff", 'transform="rotate(38 24 40)" stroke="#8ecbea" stroke-width="2"') + S("M40 26Q36 12 27 12", K, 3) + C(26, 12, 4, K)) +
    `<clipPath id="bee"><path d="M50 22c24 0 33 16 33 36 0 22-20 36-33 36S17 80 17 58c0-20 9-36 33-36z"/></clipPath>` + P("M50 22c24 0 33 16 33 36 0 22-20 36-33 36S17 80 17 58c0-20 9-36 33-36z", "#ffc61a") +
    `<g clip-path="url(#bee)">${P("M10 64q40 10 80 0v10q-40 10-80 0z", K)}${P("M10 82q40 10 80 0v14H10z", K)}</g>` + lit(50, 50, 32, 30) + eyes(14, 45, 6) + S("M44 54q6 6 12 0", K, 2.4) + blush(22, 54, "#ff7a2f"),
    // red panda
    M(P("M12 16q20-4 28 14l-18 18Q8 36 12 16z", "#c5471d") + P("M17 21q12-2 17 9l-11 11q-9-8-6-20z", "#fff3e4")) + L(50, 57, 39, 33, "#d9582a") +
    M(P("M40 40q-8-8-15 0 3 8 10 6 5-2 5-6z", "#fff3e4") + P("M12 56q8-6 17 2 6 10 3 24-18-6-20-26z", "#fff3e4") + P("M30 62q6 10 2 22-6-2-9-5 4-9 7-17z", "#a5360f")) +
    L(50, 74, 15, 12, "#fff3e4") + lit(50, 50, 36, 28) + eyes(16, 57, 6) + nose(68, 6) + smile(78),
    // sea otter
    M(C(17, 40, 8, "#7a4f35") + C(17, 40, 4, "#57351f")) + L(50, 52, 37, 38, "#8d5f41") + P("M50 34c20-4 31 12 30 28-1 18-14 27-30 27S21 80 20 62c-1-16 10-32 30-28z", "#f0dcc2") + lit(50, 40, 34, 34) + eyes(16, 50, 5.5) +
    M(C(43, 66, 9.5, "#fff6e8") + S("M36 64L20 60M36 68L20 70", "#b89878", 1.8)) + P("M41 58q9-6 18 0-1 8-9 9-8-1-9-9z", K) + L(47, 59, 3, 1.4, "#fff", 'opacity=".6"') + smile(73) + blush(26, 60),
    // octopus
    M(S("M38 70Q36 92 18 88", "#b83a86", 10) + S("M30 64Q22 80 8 70", "#d04a9a", 10) + S("M45 72Q46 92 36 95", "#d04a9a", 9)) +
    P("M50 6c26 0 36 18 34 36-1 12-8 18-8 28 0 8-52 8-52 0 0-10-7-16-8-28C14 24 24 6 50 6z", "#ea5fae") + M(C(27, 24, 4, "#ffa5d3") + C(36, 15, 2.6, "#ffa5d3")) + lit(50, 34, 32, 34) + M(C(36, 48, 10, "#fff")) + eyes(14, 48, 7) + S("M44 61q6 6 12 0", K, 2.4) + blush(26, 60, "#ff2f6d"),
    // sloth
    L(50, 52, 41, 39, "#8f7f63") + P("M18 24q8-12 20-14-2 8 4 10-10-1-24 4z", "#7faa4a") + L(50, 56, 33, 29, "#efe0c2") + M(P("M44 50C34 44 20 50 14 64c10 6 24 2 30-14z", "#6a543d")) + lit(50, 44, 34, 30) + eyes(15, 55, 5.5) + M(S("M28 49q7-4 13 1", "#6a543d", 3.4)) +
    L(50, 67, 8, 5.5, K) + C(47, 65, 1.6, "#fff") + S("M36 75q14 11 28 0", K, 2.6) + blush(25, 72),
    // capybara
    M(L(24, 22, 8, 9, "#8a5a34") + L(25, 24, 4, 5, "#5f3b1f")) + P("M50 16c24 0 32 14 33 34 1 24-8 42-33 42S16 74 17 50c1-20 9-34 33-34z", "#b57c4a") + P("M50 50c20 0 27 10 27 22 0 13-11 20-27 20s-27-7-27-20c0-12 7-22 27-22z", "#9b6638") + lit(50, 38, 30, 28) +
    M(S("M25 43q7-5 13 0", K, 3.2) + E(32, 46, 4.6) + L(42, 64, 3.6, 4.8, K)) + S("M50 73v6M40 82q10 5 20 0", K, 2.6) + C(50, 13, 8.5, "#ff9a1f") + P("M50 5q6-5 11-1-5 5-11 1z", "#4fa83d") + C(47.5, 10.5, 2, "#ffd08a"),
    // sea turtle
    M(P("M28 40Q4 30 6 54q10 4 24 4z", "#4faf86") + P("M32 76Q16 78 18 92q14 0 22-9z", "#4faf86")) + C(50, 22, 16, "#66c79c") + L(50, 62, 32, 31, "#1f7a5c") + L(50, 60, 28, 27, "#2f9c74") +
    P("M50 44l12 7v14l-12 7-12-7V51z", "#8fdc9c") + M(P("M36 49l-11-1q-5 8-3 17l14 0z", "#63c08a") + P("M37 67l-12 2q5 11 14 15l8-9z", "#63c08a") + P("M48 42l0-9q-12 1-20 11l9 5z", "#63c08a")) + P("M47 75h6l7 9q-10 5-20 0z", "#63c08a") + lit(50, 56, 28, 26) + eyes(7.5, 20, 3.8) + S("M45 28q5 4 10 0", K, 2),
    // elephant
    M(P("M36 28C18 10 0 22 3 46c2 18 18 26 30 18z", "#8793a8") + P("M31 34C20 22 9 30 11 46c2 11 12 16 20 11z", "#f2a7b4")) + P("M50 16c20 0 29 14 29 30 0 14-8 22-16 25-2 12-2 22-13 22s-11-10-13-22c-8-3-16-11-16-25 0-16 9-30 29-30z", "#a5b1c4") +
    S("M43 70h14M43 77h14M44 84h12", "#7f8ba0", 2) + M(P("M38 66q-8 4-9 12 8 2 12-4z", "#fffaf0")) + lit(50, 38, 28, 26) + eyes(16, 47, 5) + blush(21, 58) + P("M40 18q6-12 10-4 4-8 10 4-10-4-20 0z", "#7f8ba0"),
    // narwhal
    P("M50 2l6 34H44z", "#fff1c9") + S("M47 30l7-4M47.6 23l5-3M48.4 16l3.4-2", "#d8a93e", 2.4) + P("M50 30c27 0 40 14 40 33 0 20-20 29-40 29S10 83 10 63c0-19 13-33 40-33z", "#6f93c9") + P("M14 70c14 8 58 8 72 0-5 15-20 22-36 22S19 85 14 70z", "#eaf3ff") +
    M(C(26, 42, 2.6, "#4c6ea3") + C(35, 37, 1.8, "#4c6ea3") + C(18, 56, 2, "#4c6ea3")) + lit(50, 56, 36, 26) + eyes(21, 60, 5.8) + S("M42 70q8 7 16 0", K, 2.6) + blush(31, 69),
    // axolotl
    M(S("M22 44Q10 30 4 32M18 54Q6 48 1 54M20 64Q8 68 5 76", "#e0457b", 7) + S("M22 44Q10 30 4 32M18 54Q6 48 1 54M20 64Q8 68 5 76", "#ff8fb3", 2.6)) + P("M50 28c26 0 36 14 36 29S70 86 50 86 14 72 14 57s10-29 36-29z", "#ffc1d3") +
    M(C(35, 38, 2, "#f08fac") + C(28, 46, 1.6, "#f08fac")) + lit(50, 52, 34, 24) + eyes(21, 56, 5) + S("M33 66q17 13 34 0", "#b03562", 3) + blush(27, 66),
    // snow leopard
    M(C(22, 26, 12, "#aab2c2") + C(23, 28, 6, "#f3c9cf")) + L(50, 56, 39, 34, "#e9edf5") + M(S("M30 34q4-5 8-2M18 48q0-6 5-8M16 62q-1 6 3 9M26 80q4 4 8 4", "#59617a", 4) + C(43, 33, 2.4, "#59617a") + C(24, 72, 2.2, "#59617a")) + S("M50 28v8", "#59617a", 4) +
    M(C(42, 74, 11, "#fff") + S("M36 73L22 71M36 77L23 80", "#aab2c2", 1.6) + L(33, 55, 8.6, 7.6, "#8fd3e8") + L(33, 55, 3.4, 5.6, K) + C(35, 52.5, 2.2, "#fff") + S("M24 50q8-7 17 2", K, 2.6)) + lit(50, 48, 36, 28) + P("M44 66h12q0 6-6 7-6-1-6-7z", "#ff8a9a") + smile(77)
  ];

  // ---- gems: one family per subject, several cuts, each with its own colour
  const H = (h, s, l) => `hsl(${h} ${s}% ${l}%)`;
  const shine = P("M64 24l2.2 6.3 6.3 2.2-6.3 2.2L64 41l-2.2-6.3-6.3-2.2 6.3-2.2z", "#fff") + P("M36 58l1.4 4 4 1.4-4 1.4-1.4 4-1.4-4-4-1.4 4-1.4z", "#fff", 'opacity=".9"');
  const poly = (pts, h, s, l) => P("M" + pts + "z", H(h, s, l));
  const cuts = {
    science: [
      (h, s) => poly("30 92 18 50 30 26 42 50", h + 14, s, 46) + poly("30 92 30 26 42 50", h + 14, s, 62) + poly("70 92 58 46 72 32 84 56", h - 12, s, 40) + poly("70 92 58 46 72 32", h - 12, s, 58) + poly("50 95 34 40 50 6 66 40", h, s, 50) + poly("50 95 34 40 50 6", h, s, 68) + poly("50 95 50 40 66 40", h, s, 38) + poly("34 40 50 6 66 40 50 48", h, s, 78),
      (h, s) => poly("50 94 10 40 28 14 72 14 90 40", h, s, 48) + poly("10 40 28 14 36 40", h, s, 74) + poly("28 14 72 14 64 40 36 40", h, s, 84) + poly("72 14 90 40 64 40", h, s, 60) + poly("10 40 36 40 50 94", h, s, 62) + poly("64 40 90 40 50 94", h, s, 38),
      (h, s) => poly("50 6 82 28 82 70 50 94 18 70 18 28", h, s, 50) + poly("50 6 50 34 32 40 18 28", h, s, 80) + poly("50 6 82 28 68 40 50 34", h, s, 70) + poly("18 28 32 40 32 62 18 70", h, s, 64) + poly("82 28 82 70 68 62 68 40", h, s, 42) + poly("18 70 32 62 50 68 50 94", h, s, 48) + poly("82 70 50 94 50 68 68 62", h, s, 34) + poly("50 34 68 40 68 62 50 68 32 62 32 40", h, s, 66),
      (h, s) => C(50, 50, 42, H(h, s, 40)) + C(48, 47, 36, H(h, s, 56)) + P("M20 56q18-22 34-6t30-10q2 34-28 42-30 2-36-26z", H(h + 30, s, 70), 'opacity=".75"') + C(34, 34, 2.4, "#fff") + C(62, 28, 1.8, "#fff") + C(68, 62, 2.6, "#fff") + C(44, 72, 1.8, "#fff") + lit(50, 46, 38, 38) + S("M6 62Q50 88 94 40", H(h + 40, 90, 82), 5)
    ],
    math: [
      (h, s) => poly("50 6 92 78 50 94 8 78", h, s, 50) + poly("50 6 8 78 50 94", h, s, 68) + poly("50 6 92 78 50 94", h, s, 44) + S("M50 6V94", H(h, s, 86), 2),
      (h, s) => poly("50 6 88 27 50 48 12 27", h, s, 80) + poly("12 27 50 48 50 94 12 72", h, s, 62) + poly("88 27 88 72 50 94 50 48", h, s, 44) + [[50, 27, 7, 4], [24, 48, 4, 6], [38, 72, 4, 6], [62, 60, 4, 6], [76, 52, 4, 6], [69, 70, 4, 6]].map(a => L(...a, H(h, s, 26))).join(""),
      (h, s) => poly("50 5 88 50 50 95 12 50", h, s, 50) + poly("50 5 12 50 42 58", h, s, 80) + poly("50 5 42 58 88 50", h, s, 62) + poly("12 50 42 58 50 95", h, s, 52) + poly("42 58 88 50 50 95", h, s, 38),
      (h, s) => poly("50 5 90 35 75 84 25 84 10 35", h, s, 50) + poly("50 28 70 43 62 66 38 66 30 43", h, s, 80) + poly("50 5 50 28 30 43 10 35", h, s, 70) + poly("50 5 90 35 70 43 50 28", h, s, 60) + poly("90 35 75 84 62 66 70 43", h, s, 42) + poly("25 84 38 66 62 66 75 84", h, s, 36) + poly("10 35 30 43 38 66 25 84", h, s, 56)
    ],
    art: [
      (h, s) => P("M50 5c20 26 33 40 33 56a33 33 0 0 1-66 0C17 45 30 31 50 5z", H(h, s, 52)) + P("M50 5c20 26 33 40 33 56a33 33 0 0 1-33 33c22-20 18-56 0-89z", H(h, s, 40)) + P("M28 58q2-12 10-22-2 16-2 26t6 16q-14-4-14-20z", H(h + 30, 95, 84)),
      (h, s) => P("M50 90L10 44C8 20 24 10 34 18 40 8 60 8 66 18 76 10 92 20 90 44z", H(h, s, 58)) + S("M50 86L20 34M50 86L36 22M50 86V16M50 86L64 22M50 86L80 34", H(h, s, 80), 4) + P("M50 90L90 44C92 20 76 10 66 18q10 34-16 72z", H(h, s, 40), 'opacity=".45"') + L(50, 88, 12, 6, H(h, s, 42)),
      (h, s) => P("M50 10c28 0 42 18 40 38-1 14-14 14-22 12-8-1-12 5-8 12 4 9-2 18-14 18C24 90 8 72 10 48 12 24 30 10 50 10z", "#c98e55") + P("M50 10c28 0 42 18 40 38-18-24-58-22-78 12-6-30 14-50 38-50z", "#e8b780") + C(34, 34, 8, H(h, s, 56)) + C(56, 26, 8, H(h + 60, 90, 58)) + C(75, 40, 7, H(h + 150, 75, 50)) + C(26, 54, 7, H(h + 210, 85, 56)) + C(36, 72, 7, H(h + 280, 80, 58)),
      (h, s) => P("M50 6l11 27 29 2-22 19 7 29-25-16-25 16 7-29L10 35l29-2z", H(h, s, 54), `stroke="${H(h, s, 54)}" stroke-width="7" stroke-linejoin="round"`) + P("M50 6l11 27L50 50 39 33zM90 35L68 54 50 50l11-17zM10 35l29-2 11 17-18 4z", H(h, s, 74)) + P("M75 83L50 67V50l18 4zM25 83l25-16V50l-18 4z", H(h, s, 42)) + lit(50, 46, 24, 24)
    ]
  };
  const hues = { science: [186, 205, 168, 222, 196, 178, 212, 160], math: [44, 28, 52, 14, 38, 22, 48, 34], art: [322, 288, 342, 268, 306, 332, 276, 352] };
  const gem = (kind, i, rare) => {
    const body = cuts[kind][i % 4](hues[kind][(i * 3 + (i >> 2)) % 8], kind == "math" ? 94 : 82) + shine;
    if (rare < 3) return body;
    // legendary: the gem sits in an open treasure chest
    return `<g transform="translate(23 0) scale(.54)">${body}</g>` + P("M8 52h84v34q0 8-8 8H16q-8 0-8-8z", "#9a5a24") + P("M8 52h84v12H8z", "#b8712f") + P("M8 60h84v6H8z", "#ffcf3a") + M(P("M14 52h9v42h-7q-2 0-2-2z", "#ffcf3a")) + P("M41 56h18v16q-9 9-18 0z", "#ffe27a") + C(50, 64, 3.2, "#6b3a12") + P("M48.6 64h2.8l1 8h-4.8z", "#6b3a12") + M(C(30, 51, 4, "#ffd94f") + C(38, 52, 4.5, "#ffbf2a"));
  };

  // ---- car gear, drawn in the car's own 200 x 190 space: `back` goes behind the car, `front` on top
  const M2 = s => s + `<g transform="matrix(-1 0 0 1 200 0)">${s}</g>`;
  const flap = s => `<g class="flap">${s}</g><g transform="matrix(-1 0 0 1 200 0)"><g class="flap">${s}</g></g>`;
  const star = (x, y, r, f) => { let d = ""; for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, R = i % 2 ? r * .46 : r; d += (i ? "L" : "M") + (x + R * Math.cos(a)).toFixed(1) + " " + (y + R * Math.sin(a)).toFixed(1); } return P(d + "z", f, `stroke="${f}" stroke-width="${r * .18}" stroke-linejoin="round"`); };
  const wing = {
    dragon: P("M56 88C42 50 12 12-18 4-46 8-68 30-80 60-62 52-50 58-46 78-34 66-18 70-12 90-2 78 14 82 20 102 30 94 44 98 56 108z", "#7b3fd1") + P("M56 88C42 50 12 12-18 4-30 6-41 11-50 19-20 20 24 52 56 100z", "#a66bf0") + S("M-18 4L-46 78M-18 4L-12 90M-14 8L20 102", "#4d2196", 4) + S("M57 94C42 50 12 12-18 4L-80 60", "#4d2196", 7) + P("M-24 6q-4-16 4-24 2 12 10 22z", "#ffe9b8"),
    morpho: P("M54 96C20 92-22 100-28 130-20 158 34 150 56 114z", "#1c50c4") + P("M50 100C24 98-8 106-14 128-4 142 34 138 50 114z", "#49b4ff") + P("M56 90C42 30-10-8-54 8-82 34-54 86 0 92 22 96 42 96 56 92z", "#173a94") + P("M48 84C34 38-6 6-42 18-60 38-40 74 2 82 22 86 38 88 48 86z", "#2f8dff") + P("M42 78C28 46-2 22-26 28-30 42-12 62 10 70z", "#8fdcff") + C(-58, 22, 4, "#fff") + C(-64, 36, 3.4, "#fff") + C(-60, 50, 3, "#fff") + C(-20, 136, 3.4, "#fff"),
    feather: P("M56 84C32 30-20 6-76 18-72 34-62 42-48 46-52 58-42 66-30 66-32 78-20 84-8 84-6 98 10 100 20 98 28 108 46 110 56 106z", "#c9a173") + P("M56 84C32 30-20 6-76 18-60 32-38 34-26 36-30 48-14 54-4 54-4 68 12 72 20 72 24 86 44 92 56 92z", "#fff3dd") + S("M-44 24q20 0 30 8M-20 42q18 2 26 10M4 60q16 4 24 14", "#d9b98c", 3) + C(-52, 25, 2.4, "#9a7448") + C(8, 38, 2.4, "#9a7448") + C(28, 62, 2.4, "#9a7448")
  };
  const tops = {
    horn: P("M100-58L113 34Q100 39 87 34z", "#fff1c9") + P("M100-58L113 34Q107 37 100 37z", "#f0cf7f") + S("M89 22l21-9M91 4l16-8M94-14l11-6M96-32l7-4", "#ff8fc7", 4.5) + P("M122-40l3 9 9 3-9 3-3 9-3-9-9-3 9-3z", "#fff"),
    crown: P("M64 35L56-12 80 8 100-26 120 8 144-12 136 35Q100 24 64 35z", "#ffc928") + P("M100-26L120 8 144-12 136 35Q118 29 100 29z", "#eda30f") + P("M63 24Q100 13 137 24L136 36Q100 25 64 36z", "#ffe684") + C(56, -13, 5.5, "#ff5fa8") + C(100, -28, 6.5, "#3fc3ff") + C(144, -13, 5.5, "#ff5fa8") + C(100, 5, 7, "#e8344e") + C(98, 3, 2, "#fff") + C(78, 13, 4, "#3ecf7a") + C(122, 13, 4, "#3ecf7a"),
    prop: P("M62 37Q62-6 100-8 138-6 138 37 100 25 62 37z", "#ffcb05") + P("M62 37Q62-6 100-8 80 4 82 32z", "#ef3d4f") + P("M138 37Q138-6 100-8 120 4 118 32z", "#2d8cf0") + P("M97-26h6v20h-6z", "#555c6b") + `<g class="prop">${L(74, -28, 27, 6, "#ef3d4f")}${L(126, -28, 27, 6, "#2d8cf0")}</g>` + C(100, -28, 5.5, "#ffcb05"),
    antler: M2(S("M78 36C72 14 50 6 44-30M63 12C46 12 34 4 26-12M50-8C60-14 64-24 63-36", "#7b4a24", 10) + S("M77 32C70 12 49 4 43-28", "#a87040", 3.6)) + C(100, 30, 9, "#e8344e") + C(97, 27, 2.6, "#fff"),
    fin: P("M74 37C80 0 102-30 140-42 126-14 126 14 134 37Q100 26 74 37z", "#5f7f9e") + P("M140-42C126-14 126 14 134 37Q124 33 114 31 112 0 140-42z", "#44607c") + S("M90 24C94 4 106-12 120-22", "#8fb0cd", 4)
  };
  const flame = x => `<g class="flame">${P(`M${x - 17} 160Q${x - 18} 190 ${x} 226 ${x + 18} 190 ${x + 17} 160z`, "#ff7a1a")}${P(`M${x - 10} 160Q${x - 10} 182 ${x} 204 ${x + 10} 182 ${x + 10} 160z`, "#ffe04a")}</g>`, nozzle = x => P(`M${x - 13} 138h26l7 24h-40z`, "#aeb7c6") + P(`M${x} 138h13l7 24h-20z`, "#7d8798") + L(x, 162, 20, 6, "#4a5160");
  const gear = [
    { back: flap(wing.dragon), pic: ["-42 -84 284 284", `<g transform="translate(40 0)">${wing.dragon}</g><g transform="matrix(-1 0 0 1 160 0)">${wing.dragon}</g>`] },
    { back: flap(wing.morpho), pic: ["-42 -66 284 284", `<g transform="translate(40 0)">${wing.morpho}</g><g transform="matrix(-1 0 0 1 160 0)">${wing.morpho}</g>` + P("M100 60q9 0 9 20v36q0 16-9 16t-9-16V80q0-20 9-20z", K)] },
    { back: flap(wing.feather), pic: ["-42 -84 284 284", `<g transform="translate(40 0)">${wing.feather}</g><g transform="matrix(-1 0 0 1 160 0)">${wing.feather}</g>`] },
    { front: tops.horn, pic: ["50 -62 102 102", tops.horn] }, { front: tops.crown, pic: ["48 -48 104 104", tops.crown] }, { front: tops.prop, pic: ["43 -54 114 114", tops.prop] }, { front: tops.antler, pic: ["46 -52 108 108", `<g transform="translate(31 0) scale(.69 1)">${tops.antler}</g>`] }, { front: tops.fin, pic: ["62 -48 90 90", tops.fin] },
    { front: nozzle(60) + nozzle(140) + flame(60) + flame(140), pic: ["44 92 136 136", flame(112) + P("M86 160V118Q88 98 112 92 136 98 138 118V160z", "#e9edf4") + P("M112 92Q136 98 138 118V160H112z", "#c3cbd9") + P("M86 136L68 162H86zM138 136l18 26h-18z", "#ef3d4f") + C(112, 124, 10, "#3a4d6b") + C(112, 124, 7, "#8fdcff") + P("M92 160h40l4 8H88z", "#4a5160")] },
    { pic: ["0 0 100 100", ["#ef3d4f", "#ff9a2b", "#ffdd3c", "#43c967", "#35a7ff", "#9a5cf0"].map((c, i) => S(`M${12 + i * 6} 70A${38 - i * 6} ${40 - i * 6} 0 0 1 ${88 - i * 6} 70`, c, 6.6)).join("") + M(C(18, 74, 11, "#fff") + C(33, 76, 12, "#fff") + C(26, 66, 10, "#f1f7ff"))] },
    { pic: ["0 0 100 100", S("M8 88Q34 78 50 56M10 66Q30 62 42 46M30 94Q50 86 60 66", "#8fdcff", 6) + star(64, 36, 30, "#ffcb05") + star(62, 34, 16, "#fff0a8")] },
    { back: L(100, 172, 118, 30, "#b6ff3a", 'class="under" opacity=".75"'), pic: ["0 0 100 100", P("M30 26h40v8q12 6 12 20v30q0 10-10 10H28q-10 0-10-10V54q0-14 12-20z", "#bfe9ff") + P("M28 12h44v16H28z", "#a86a3a") + C(50, 62, 22, "#f4ff8a", 'opacity=".75"') + L(50, 56, 7, 10, K) + L(50, 68, 8, 10, "#d6ff2e") + M(L(38, 54, 10, 5, "#fff", 'transform="rotate(30 38 54)" opacity=".9"')) + C(30, 44, 3, "#e8ff5a") + C(68, 82, 3.4, "#e8ff5a")] }
  ];

  // hiding places: an empty bush, and the same bush with somebody peeking out
  const bush = P("M10 78Q-2 60 14 50 12 30 32 30 40 12 56 20 76 14 80 34 98 40 92 58 100 74 86 84 50 94 14 84z", "#2f8f45") + P("M16 66Q10 54 22 50 22 36 36 38 44 22 56 30 70 26 72 40 84 46 78 58 60 50 50 58 34 50 28 62z", "#58bd5c") + S("M30 70q6-6 12 0M60 72q6-6 12 0M44 80q6-5 12 0", "#1f6e35", 3) + C(26, 60, 4, "#ff5f7a") + C(74, 48, 4, "#ff5f7a") + C(48, 36, 3.6, "#ff5f7a") + C(82, 72, 3.6, "#ff5f7a");
  const peek = bush + L(50, 60, 23, 13, "#123f22") + C(41, 60, 8, "#fff") + C(59, 60, 8, "#fff") + C(42.5, 61, 4.4, K) + C(60.5, 61, 4.4, K) + C(44, 59, 1.5, "#fff") + C(62, 59, 1.5, "#fff");
  const svg = id => { if (id[0] == "b") return id == "b1" ? peek : bush; if (id[0] == "g") { const [box, art] = gear[+id.slice(1)].pic; return `<svg width="100" height="100" viewBox="${box}">${art}</svg>`; } const k = { s: "science", m: "math", r: "art", a: "animals" }[id[0]], i = +id.slice(1); return k == "animals" ? animals[i] : gem(k, i, CONTENT[k][i][1]); };

  // bake an SVG into a sticker with a white edge (much faster to move around than live filters)
  const cache = {};
  const bake = id => cache[id] ||= new Promise(res => {
    const im = new Image(), N = 224, pad = 14, r = 8;
    im.onload = () => {
      const mk = () => Object.assign(document.createElement("canvas"), { width: N, height: N });
      const w = mk(), x = w.getContext("2d"); x.drawImage(im, pad, pad, N - 2 * pad, N - 2 * pad); x.globalCompositeOperation = "source-in"; x.fillStyle = "#fff"; x.fillRect(0, 0, N, N);
      const o = mk(), y = o.getContext("2d"); for (let a = 0; a < 6.28; a += .26) y.drawImage(w, r * Math.cos(a), r * Math.sin(a)); y.drawImage(im, pad, pad, N - 2 * pad, N - 2 * pad);
      res(o.toDataURL());
    };
    im.onerror = () => res("");
    im.src = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="400" height="400">${svg(id)}</svg>`);
  });

  // the family car from behind: our own cartoon electric crossover. Colour comes from --paint.
  const car = (wear = {}) => { const on = ["wings", "trail", "top"].map(k => wear[k] && gear[+wear[k].slice(1)]).filter(Boolean); return `<svg viewBox="0 0 200 190" aria-hidden="true"><defs>
    <linearGradient id="gl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7fa9c9"/><stop offset=".35" stop-color="#2b3b50"/><stop offset="1" stop-color="#131a26"/></linearGradient>
    <linearGradient id="bm" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fff6c4" stop-opacity=".75"/><stop offset="1" stop-color="#fff6c4" stop-opacity="0"/></linearGradient>
    <linearGradient id="sh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".42"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient></defs>
    <g class="beam"><path d="M58 60L20-70H92L84 60z" fill="url(#bm)"/><path d="M142 60L180-70H108L116 60z" fill="url(#bm)"/></g>
    <ellipse cx="104" cy="172" rx="90" ry="14" fill="#000" opacity=".28"/>${on.map(g => g.back || "").join("")}
    <rect x="24" y="130" width="30" height="46" rx="10" fill="#1b1d24"/><rect x="146" y="130" width="30" height="46" rx="10" fill="#1b1d24"/>
    <path d="M30 92q-18-5-19 6 0 8 18 8zM170 92q18-5 19 6 0 8-18 8z" fill="var(--paint)"/><path d="M30 98q-18-1-19 1 1 7 18 7zM170 98q18-1 19 1-1 7-18 7z" fill="#000" opacity=".25"/>
    <path d="M62 34Q100 22 138 34 156 60 166 96 182 104 182 126V148Q182 164 166 165H34Q18 164 18 148V126Q18 104 34 96 44 60 62 34z" fill="var(--paint)"/>
    <path d="M62 34Q100 22 138 34 156 60 166 96 182 104 182 126V148Q182 164 166 165H34Q18 164 18 148V126Q18 104 34 96 44 60 62 34z" fill="url(#sh)"/>
    <path d="M68 37Q100 28 132 37L141 58Q100 49 59 58z" fill="url(#gl)"/><path d="M57 63Q100 54 143 63L156 97Q100 88 44 97z" fill="url(#gl)"/>
    <path d="M70 39l14-3-12 18-9 2zM66 64l22-3-20 29-16 3z" fill="#fff" opacity=".28"/>
    <path d="M40 103Q100 93 160 103L157 109Q100 100 43 109z" fill="#000" opacity=".18"/>
    <path d="M20 118Q24 108 44 110L58 113Q60 122 52 125L21 127zM180 118Q176 108 156 110L142 113Q140 122 148 125L179 127z" fill="#8d1020"/><path d="M23 119Q27 112 44 114L55 116Q55 120 51 121L23 123zM177 119Q173 112 156 114L145 116Q145 120 149 121L177 123z" fill="#ff3d4a"/>
    <path d="M34 148H166L158 165H42z" fill="#20232c"/><rect x="66" y="124" width="68" height="24" rx="4" fill="#fff" stroke="#1c4fa0" stroke-width="2"/>
    <text class="plate" x="100" y="142" text-anchor="middle" font-family="Overpass,Arial,sans-serif" font-weight="900" font-size="15" fill="#1c4fa0"></text>
    <circle cx="100" cy="103" r="20" fill="#fff" stroke="#1a1d24" stroke-width="2.5"/>${wear.logo ? '<image class="logo" x="79" y="82" width="42" height="42"/>' : star(100, 104, 12, "#ffcb05")}${on.map(g => g.front || "").join("")}</svg>`; };
  return { bake, car, svg };
})();
