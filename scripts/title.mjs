// The page title: a name built from small blocks that fall into place. Plain SVG and CSS, no script on the page.
const FONT = {
  b: ["100", "100", "111", "101", "111"], a: ["111", "001", "111", "101", "111"], d: ["001", "001", "111", "101", "111"],
  r: ["000", "000", "111", "100", "100"], i: ["1", "0", "1", "1", "1"], n: ["000", "000", "111", "101", "101"],
  4: ["101", "101", "111", "001", "001"], 0: ["111", "101", "101", "101", "111"],
};
const COLORS = ["#38c8ff", "#ffc53a", "#ff5a6e", "#5df2a0", "#9a7bff", "#ff8a3d"];

export const titleCss = `
    h1.blocks { margin: 0 0 18px; line-height: 0; }
    .blocks svg { display: block; width: 100%; max-width: 620px; height: auto; overflow: visible; }
    .blocks rect { animation: fall .55s calc(var(--n) * 11ms) cubic-bezier(.3, .9, .5, 1) both; }
    .blocks g { transition: transform .18s ease-out; }
    .blocks g:hover { transform: translateY(-7px); }
    @keyframes fall { from { transform: translateY(-190px); opacity: 0; } 70% { transform: translateY(2px); opacity: 1; } }
    @media (prefers-reduced-motion: reduce) { .blocks rect { animation: none; } .blocks g { transition: none; } }`;

// Falls back to plain text if the name has a letter that is not drawn above.
export function titleHtml(name) {
  if (![...name].every((c) => FONT[c])) return `<h1>${name}</h1>`;
  let x = 0, n = 0;
  const letters = [...name].map((c, k) => {
    let blocks = "";
    for (let row = 4; row >= 0; row--) {
      [...FONT[c][row]].forEach((on, col) => {
        if (on === "1") blocks += `<rect style="--n:${n++}" x="${x + col * 14}" y="${row * 14}" width="13" height="13" rx="2"/>`;
      });
    }
    x += (FONT[c][0].length + 1) * 14 + 4;
    return `<g fill="${COLORS[k % COLORS.length]}">${blocks}</g>`;
  });
  return `<h1 class="blocks"><svg viewBox="0 0 ${x - 19} 69" role="img" aria-label="${name}">${letters.join("")}</svg></h1>`;
}
