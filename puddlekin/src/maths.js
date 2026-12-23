// Sums for about age 11, in three levels. Each gives { q, ok, bad: [three wrong answers], why }.
// The wrong answers are the usual slips (say, adding before multiplying), so guessing by feel does not work.
const gcd = (a, b) => b ? gcd(b, a % b) : a, frac = (n, d) => { const g = gcd(n, d); return d / g === 1 ? String(n / g) : `${n / g}/${d / g}`; }, dec = v => String(+v.toFixed(2)).replace('-', '−');
export const numOf = s => { s = String(s).replace('−', '-'); if (s.endsWith('%')) return parseFloat(s) / 100; const [a, b] = s.split('/'); return b ? a / b : parseFloat(s); };
const L = [
  [ // the ponds
    r => { const a = r(3, 15), b = r(3, 9), c = r(3, 9); return [`${a} + ${b} × ${c} = ?`, a + b * c, [(a + b) * c, a + b + c, a * b + c], `Multiply first: ${b} × ${c} = ${b * c}. Then add ${a}.`]; },
    r => { const a = r(6, 12), b = r(4, 12); return [`? × ${a} = ${a * b}. Which number is missing?`, b, [b + 1, b - 1, b + 2], `${a * b} ÷ ${a} = ${b}`]; },
    r => { const d = r(3, 6), n = r(2, d - 1), u = r(4, 9); return [`What is ${n}/${d} of ${d * u}?`, n * u, [u, d * u - n * u === n * u ? n * u + d : d * u - n * u, n * u + n], `${d * u} ÷ ${d} = ${u}. Then ${u} × ${n} = ${n * u}.`]; },
    r => { const g = r(4, 9), s = r(4, 9), m = r(3, 8); return [`${g * s} fish swim in ${g} equal shoals. ${m} more join each shoal. How many are in one shoal now?`, s + m, [s, g + m, s + m + g], `${g * s} ÷ ${g} = ${s}. Then ${s} + ${m} = ${s + m}.`]; },
    r => { const s = r(2, 9), d = r(2, 4), l = [s]; for (let i = 1; i < 5; i++) l.push(l[i - 1] + d * i); return [`What comes next? ${l.join(', ')}, …`, l[4] + d * 5, [l[4] + d * 4, l[4] + d * 6, l[4] + d], `The steps grow: ${[1, 2, 3, 4].map(i => '+' + d * i).join(', ')}, and then +${d * 5}.`]; },
  ],
  [ // the lakes
    r => { const a = r(3, 9), b = r(3, 9), c = r(3, 8), d = r(4, 15); return [`(${a} + ${b}) × ${c} − ${d} = ?`, (a + b) * c - d, [a + b * c - d, (a + b) * c + d, (a + b) * (c - 1) - d], `Brackets first: ${a + b}. ${a + b} × ${c} = ${(a + b) * c}. Then take away ${d}.`]; },
    r => { const [a, b] = [[2, 4], [2, 6], [3, 6], [2, 8], [4, 8], [2, 3], [3, 4], [2, 5], [2, 10], [5, 10]][r(0, 9)], m = a * b / gcd(a, b); return [`1/${a} + 1/${b} = ?`, frac(m / a + m / b, m), [`2/${a + b}`, `1/${a + b}`, `1/${a * b}`, `2/${m}`], `Use ${m} below the line: ${m / a}/${m} + ${m / b}/${m} = ${frac(m / a + m / b, m)}.`]; },
    r => { const p = [10, 20, 25, 30, 40, 75][r(0, 5)], n = 20 * r(2, 9), v = n * p / 100; return [`A nest has ${n} eggs. ${p}% hatch today. How many hatch?`, v, [n - v, v + 10, p, v * 2], `${p}% of ${n} is ${n} × ${p} ÷ 100 = ${v}.`]; },
    r => { const a = r(12, 49) / 10, b = r(3, 9), v = a * b; return [`${dec(a)} × ${b} = ?`, dec(v), [dec(v * 10), dec(v + 1), dec(v - .3)], `${dec(a * 10)} × ${b} = ${dec(v * 10)}. Then divide by 10.`]; },
    r => { const m = r(6, 14), a = r(1, 4), b = r(1, 5), l = [m - a, m + b, m + a + 1, m - b - 1]; return [`Four dives went ${l.join(', ')} metres deep. What is the average?`, m, [m + 1, m - 1, m * 4], `Add them: ${m * 4}. Then ${m * 4} ÷ 4 = ${m}.`]; },
    r => { const a = r(4, 12), b = r(3, 9), s = a === b ? b + 1 : b; return [`A rectangular pond has an area of ${a * s} m². It is ${a} m long. How wide is it?`, s + ' m', [a * s - a + ' m', s + 2 + ' m', s * 2 + ' m'], `${a * s} ÷ ${a} = ${s}.`]; },
    r => { const v = r(3, 9), a = r(2, 5), b = a + r(2, 6); return [`A fish swims ${v * a} metres in ${a} seconds. How far does it swim in ${b} seconds?`, v * b + ' m', [v * a + b - a + ' m', v * a * b + ' m', v * (b + 1) + ' m'], `${v * a} ÷ ${a} = ${v} metres each second. ${v} × ${b} = ${v * b}.`]; },
    r => { const s = r(1, 4), k = r(2, 3), l = [s, s * k, s * k * k, s * k ** 3]; return [`What comes next? ${l.join(', ')}, …`, l[3] * k, [l[3] + l[3] - l[2], l[3] + l[2], l[3] * k + k], `Each number is ${k} times the one before.`]; },
  ],
  [ // the oceans
    r => { const a = r(3, 9), b = r(3, 9), c = r(3, 9); return [`${a}² + ${b} × ${c} = ?`, a * a + b * c, [a * 2 + b * c, (a * a + b) * c, a * a + b + c], `${a}² = ${a * a} and ${b} × ${c} = ${b * c}. Together ${a * a + b * c}.`]; },
    r => { const a = r(3, 8), x = r(4, 12), b = r(3, 19); return [`${a} × x + ${b} = ${a * x + b}. What is x?`, x, [x + 2, a * x, x - 1, x + b], `${a * x + b} − ${b} = ${a * x}. Then ${a * x} ÷ ${a} = ${x}.`]; },
    r => { const p = [10, 15, 20, 25, 30, 40][r(0, 5)], n = 20 * r(3, 12), v = n - n * p / 100; return [`A fancy fin costs ${n} DNA. Today it is ${p}% off. What do you pay?`, v, [n * p / 100, n - p, v + 10], `${p}% of ${n} is ${n * p / 100}. ${n} − ${n * p / 100} = ${v}.`]; },
    r => { const a = r(2, 4), b = a + r(1, 4), k = r(3, 9); return [`For every ${a} crabs on the reef there are ${b} shrimp. There are ${a * k} crabs. How many shrimp?`, b * k, [a * k + b - a, a * k * b, b * k + b], `${a * k} ÷ ${a} = ${k} groups. ${k} × ${b} = ${b * k}.`]; },
    r => { const a = r(3, 9), b = r(2, 6), c = r(2, 5); return [`A treasure box is ${a} by ${b} by ${c} metres. What is its volume?`, a * b * c + ' m³', [a + b + c + ' m³', a * b + c + ' m³', a * b * (c + 1) + ' m³', 2 * (a * b + b * c + a * c) + ' m³'], `${a} × ${b} × ${c} = ${a * b * c}.`]; },
    r => { const [a, b, c, d] = [[2, 3, 3, 4], [1, 2, 4, 5], [3, 4, 2, 5], [2, 3, 5, 6], [3, 5, 1, 2], [2, 5, 5, 8], [3, 4, 4, 9]][r(0, 6)]; return [`${a}/${b} × ${c}/${d} = ?`, frac(a * c, b * d), [frac(a + c, b + d), frac(a * d, b * c), frac(a * c, b + d), frac(a * c + 1, b * d)], `Top × top, bottom × bottom: ${a * c}/${b * d}. Make it simple: ${frac(a * c, b * d)}.`]; },
    r => { const [a, b] = [[4, 6], [6, 8], [6, 9], [8, 12], [9, 12], [10, 15], [4, 10], [6, 10]][r(0, 7)], m = a * b / gcd(a, b); return [`One whale sings every ${a} minutes, another every ${b}. They just sang together. In how many minutes will they do it again?`, m, [a * b, a + b, m + a], `${m} is the first number in both the ${a} and the ${b} times table.`]; },
    r => { const a = r(3, 12), b = r(4, 9) + a, c = r(2, 8), v = -a + b - c; return [`−${a} + ${b} − ${c} = ?`, dec(v), [dec(-(a + b) + c), dec(v - 2), dec(a + b - c), dec(-v - 1)], `−${a} + ${b} = ${b - a}. Then ${b - a} − ${c} = ${dec(v)}.`]; },
    r => { const m = r(8, 15), a = m - r(1, 4), b = m + r(1, 3), c = m + r(0, 2), x = 4 * m - a - b - c; return [`Four dives have an average of ${m} metres. Three were ${a}, ${b} and ${c}. How deep was the fourth?`, x + ' m', [m + ' m', x + 2 + ' m', x - 1 + ' m'], `${m} × 4 = ${4 * m}. Take away ${a + b + c} and ${x} is left.`]; },
    r => { const e = r(4, 8), n = r(4, 9), k = r(2, 4), t = e * n; const lost = r(3, 9), v = t - lost; const w = v - v % k; return [`${n} nests have ${e} eggs each. ${t - w} eggs are lost. The rest hatch in ${k} equal groups. How many in a group?`, w / k, [Math.floor(t / k) === w / k ? w / k + 2 : Math.floor(t / k), w, w / k + 1], `${n} × ${e} = ${t}. ${t} − ${t - w} = ${w}. ${w} ÷ ${k} = ${w / k}.`]; },
  ],
];
export const levels = L.map(l => l.length);
export function sum(level, R, k) {
  const r = (a, b) => a + (R() * (b - a + 1) | 0), l = L[level]; k ??= R() * l.length | 0; const [q, v, wrong, why] = l[k](r), ok = String(v).replace(/^-/, '−'), bad = [], unit = ok.match(/ m³?$/)?.[0] || '', used = [numOf(ok)];
  const add = s => { s = String(s).replace(/^-/, '−'); const n = numOf(s); if (bad.length < 3 && isFinite(n) && (n > 0 || ok[0] === '−' || q[0] === '−') && !used.some(u => Math.abs(u - n) < 1e-6)) { used.push(n); bad.push(s); } };
  wrong.forEach(add); for (let i = 1; bad.length < 3; i++) { if (ok.includes('/')) add(`${1 + i % 4}/${3 + i}`); else { add(dec(numOf(ok) + i * (ok.includes('.') ? .5 : 1)) + unit); add(dec(numOf(ok) - i) + unit); } }
  return { q, ok, bad, why };
}
