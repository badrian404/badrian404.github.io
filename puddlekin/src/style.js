import font from './fredoka.woff2';
export default `
@font-face{font-family:Fredoka;src:url(${font}) format('woff2');font-weight:300 700}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
html,body{margin:0;height:100%;overflow:hidden;background:#0a2f52;touch-action:none;overscroll-behavior:none;user-select:none;-webkit-user-select:none;font-family:Fredoka,system-ui,sans-serif;font-weight:500;color:#eafaff}
canvas#c{position:fixed;inset:0;width:100%;height:100%;display:block}
#ui{position:fixed;inset:0;pointer-events:none;--sl:env(safe-area-inset-left,0px);--sr:env(safe-area-inset-right,0px);--st:env(safe-area-inset-top,0px);--sb:env(safe-area-inset-bottom,0px)}
[hidden]{display:none!important}
button,input{font:inherit;color:inherit}
button{cursor:pointer;border:0;pointer-events:auto;touch-action:manipulation}
button:focus-visible,input:focus-visible{outline:3px solid #ffe27a;outline-offset:2px}
.btn{background:#ffd75e;color:#4a2c05;border-radius:16px;padding:12px 22px;font-weight:700;font-size:18px;box-shadow:0 4px 0 #c8912a}
.btn:active{transform:translateY(3px);box-shadow:0 1px 0 #c8912a}
.btn.alt{background:#2c6f96;color:#eafaff;box-shadow:0 4px 0 #17435f}
.btn.sm{font-size:15px;padding:8px 14px;border-radius:12px;box-shadow:0 3px 0 #c8912a}.btn.alt.sm{box-shadow:0 3px 0 #17435f}
.btn:disabled,.btn[aria-disabled=true]{filter:grayscale(.7) brightness(.72);cursor:default}
/* in-game */
#hud{position:absolute;inset:0;text-shadow:0 1px 3px #0218}
.tl{position:absolute;left:calc(12px + var(--sl));top:calc(10px + var(--st));width:min(44vw,230px)}
.bar{position:relative;height:18px;border-radius:10px;background:#04182bb0;overflow:hidden;margin-bottom:6px;border:2px solid #04182b}
.bar i{position:absolute;inset:0;transform-origin:left;border-radius:7px}
.bar b{position:absolute;inset:0;font-size:12px;line-height:14px;text-align:center;font-weight:600}
.bar.en{height:9px;width:70%}
.tr{position:absolute;right:calc(12px + var(--sr));top:calc(10px + var(--st));display:flex;gap:8px;align-items:center}
.pill{background:#04182bb0;border-radius:14px;padding:5px 12px;font-size:18px;font-weight:700;white-space:nowrap}
.pill small{font-weight:500;font-size:13px;opacity:.85}
#pause{width:44px;height:44px;border-radius:14px;background:#04182bb0;font-size:18px}
#goal{position:absolute;left:50%;top:calc(12px + var(--st));transform:translateX(-50%);background:#04182b90;border-radius:14px;padding:6px 14px;font-size:15px;text-align:center;width:max-content;max-width:min(40vw,420px)}
#boss{position:absolute;left:50%;top:calc(54px + var(--st));transform:translateX(-50%);width:min(70vw,430px);text-align:center;font-size:16px;font-weight:600}
#boss .bar i{background:#ff6b8a}
.act{position:absolute;right:calc(16px + var(--sr));bottom:calc(16px + var(--sb));display:grid;grid-template-columns:auto auto;gap:12px;align-items:end;justify-items:end}
.round{width:72px;height:72px;border-radius:50%;background:#0a3350cc;border:3px solid #9fe4ff66;font-size:28px;line-height:1;position:relative;display:grid;place-items:center;overflow:hidden}
.round small{font-size:11px;font-weight:600;display:block;margin-top:2px}
.round span{position:relative;text-align:center}
.round i{position:absolute;inset:0;background:#0009;transform-origin:bottom}
#ctx{position:absolute;left:50%;bottom:calc(18px + var(--sb));transform:translateX(-50%);display:flex;gap:10px;white-space:nowrap}
#toast{position:absolute;left:50%;top:max(17%,calc(100px + var(--st)));transform:translateX(-50%);width:min(88vw,520px);text-align:center;transition:opacity .3s}
#toast h2{margin:0;font-size:clamp(20px,3.4vw,30px);font-weight:700;text-shadow:0 3px 0 #04182b,0 0 18px #04182b}
#toast p{margin:4px 0 0;font-size:clamp(14px,2vw,17px);text-shadow:0 1px 4px #04182b,0 0 10px #04182b}
[data-key],.need{overflow:visible}
.need{border-color:#8df097;animation:need .7s ease-in-out infinite alternate}
.need::before{content:'▶ ' attr(data-need);position:absolute;top:-34px;left:50%;transform:translateX(-50%);background:#d9ffd2;color:#143d0c;border-radius:12px;padding:3px 9px;font-size:17px;line-height:24px;white-space:nowrap;text-shadow:none}
@keyframes need{to{box-shadow:0 0 0 9px #8df09766}}
[data-key]::after{content:attr(data-key);position:absolute;top:-9px;right:-7px;min-width:25px;height:25px;padding:0 6px;border-radius:13px;background:#fff;color:#04182b;font-size:14px;line-height:25px;font-weight:700;text-align:center;text-shadow:none;box-shadow:0 1px 4px #0008}
#pause,#cbtn,#bbtn{position:relative}#pause[data-key]::after{top:auto;bottom:-15px;right:auto;left:50%;transform:translateX(-50%);font-size:11px;height:19px;line-height:19px}
.round i{border-radius:50%}
.pad :focus{outline:4px solid #fff;outline-offset:3px;box-shadow:0 0 0 9px #ffd75e88}
.pad canvas#c,.pad #ui{cursor:none}
/* panels */
.panel{position:absolute;inset:0;pointer-events:auto;background:#06233bd9;display:flex;flex-direction:column;padding:calc(10px + var(--st)) calc(12px + var(--sr)) calc(10px + var(--sb)) calc(12px + var(--sl))}
.scroll{overflow:auto;touch-action:pan-y;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;min-height:0}
.center{margin:auto;width:min(100%,760px);text-align:center;max-height:100%;padding:4px 6px 12px}
h1{font-size:clamp(46px,12vw,92px);margin:0;font-weight:700;line-height:.95;color:#fff;text-shadow:0 5px 0 #17637f,0 10px 26px #0217}
.lede{font-size:17px;margin:8px auto 14px;max-width:34em;line-height:1.4}
.cards{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:12px 0}
.card{background:#0f4566;border:3px solid transparent;border-radius:18px;padding:8px 8px 10px;font-size:14px;line-height:1.3;text-align:center;color:#eafaff}
.card canvas{width:100%;max-width:130px;aspect-ratio:1.25;display:block;margin:0 auto}
.card b{display:block;font-size:18px;font-weight:700}
.card[aria-pressed=true]{border-color:#ffd75e;background:#17608a}
input[type=text]{background:#04182b;border:2px solid #2c6f96;border-radius:12px;padding:9px 14px;width:220px;font-size:18px;text-align:center;pointer-events:auto;user-select:text;-webkit-user-select:text}
.row{display:flex;gap:10px;justify-content:center;align-items:center;flex-wrap:wrap}
.seg{display:inline-flex;background:#04182b;border-radius:12px;padding:3px}.seg button{background:none;padding:7px 13px;border-radius:9px;font-size:15px}.seg button[aria-pressed=true]{background:#2c6f96}
/* nest */
.spot{position:absolute;left:50%;top:50%;width:36px;height:36px;margin:-18px 0 0 -18px;padding:0;border-radius:50%;background:none;pointer-events:none}.half .spot.hl,.pad .spot:focus{outline:5px solid #fff;outline-offset:1px;box-shadow:0 0 0 11px #ffd75e99;position:absolute;z-index:1}
.nh{display:flex;gap:8px;align-items:center;margin-bottom:8px}.nh .tabs{display:flex;gap:4px;flex:1;min-width:0;overflow:auto}
.tab{background:#0f4566;border-radius:12px;padding:9px 13px;font-weight:600;font-size:15px;white-space:nowrap}.tab[aria-selected=true]{background:#ffd75e;color:#4a2c05}
.nb{flex:1;min-height:0;display:grid;grid-template-columns:minmax(260px,42%) 1fr;gap:12px}
.pv{position:relative;background:radial-gradient(circle at 50% 40%,#1c7fa0,#0b3553);border-radius:20px;overflow:hidden;min-height:0}
.pv canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:auto;touch-action:none}
.pv .hint{position:absolute;left:0;right:0;bottom:8px;text-align:center;font-size:14px;opacity:.9}
.pv .grow{position:absolute;right:10px;top:10px}
.list{display:grid;gap:8px;align-content:start;padding-right:4px}
.item{display:grid;grid-template-columns:58px 1fr auto;gap:10px;align-items:center;background:#0f4566;border-radius:16px;padding:8px 10px;text-align:left}
.item canvas,.item .em{width:58px;height:58px;background:#0b3553;border-radius:12px;display:grid;place-items:center;font-size:30px}
.item b{font-size:17px;font-weight:700}.item p{margin:1px 0 0;font-size:14px;line-height:1.25;color:#cfeefa}
.item.on{background:#17608a;box-shadow:inset 0 0 0 3px #ffd75e}.item.lock{opacity:.62}
.item .btn{min-width:88px}
.tag{display:inline-block;font-size:12px;font-weight:600;background:#ffd75e;color:#4a2c05;border-radius:7px;padding:0 6px;margin-left:6px;vertical-align:2px}
.tag.br{background:#f3cf7c;color:#4a2e17}
.tag.w{background:#8fe3ff;color:#063149}
.tag.herb{background:#a5f08a;color:#143d0c}.tag.carn{background:#ffb0b5;color:#5a1020}.tag.omni{background:#dcc8ff;color:#321a5e}
.stat{font-size:14px;color:#cfeefa;margin:0 0 2px}
.tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:8px}
.tile{background:#0f4566;border:3px solid transparent;border-radius:14px;padding:6px 4px 7px;display:grid;justify-items:center;gap:1px;color:#eafaff}
.tile canvas{width:76px;height:56px;background:#0b3553;border-radius:9px}
.tile b{font-size:14px;font-weight:600;line-height:1.15}.tile span{font-size:13px;color:#ffe9a8}
.tile[aria-pressed=true]{border-color:#ffd75e;background:#17608a}.tile:disabled{filter:grayscale(.6) brightness(.72);cursor:default}
.item .em.sm{width:44px;height:44px;font-size:24px;font-weight:700}
.sw{width:42px;height:42px;border-radius:50%;border:3px solid #04182b}.sw[aria-pressed=true]{border-color:#fff}
@media (orientation:portrait){.tab{padding:9px 9px;font-size:14px}#toast{top:calc(180px + var(--st))}.nb{grid-template-columns:1fr;grid-template-rows:38% 1fr}#goal{top:calc(98px + var(--st));max-width:92vw}#boss{top:calc(136px + var(--st))}.nh{flex-wrap:wrap}.nh .tabs{order:3;flex-basis:100%}.nh .pill{flex:1}#ctx{bottom:calc(200px + var(--sb))}}
@media (max-width:560px){.cards{gap:6px}.card{padding:6px 4px 8px;font-size:12.5px}.card b{font-size:15px}}
@media (max-height:460px){.round{width:62px;height:62px;font-size:24px}#toast{top:26%}h1{font-size:44px}.lede{margin:4px auto 8px;font-size:15px}.cards{margin:8px 0}.card canvas{max-width:84px}.btn{padding:9px 18px}}
.join{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.seat{background:#0f4566;border:4px solid #ffffff22;border-radius:24px;padding:14px;min-height:300px;display:flex;flex-direction:column;align-items:center}
.seat.in{border-color:var(--c);background:#17608a}.seat.ready{box-shadow:0 0 0 7px color-mix(in srgb,var(--c) 35%,transparent)}
.seat .who{font-size:22px;background:var(--c);color:#04182b;border-radius:12px;padding:2px 14px}
.seat canvas{width:min(100%,260px);height:150px}.seat .info{line-height:1.7;font-size:16px}.seat .big{font-size:20px;font-weight:600}
kbd{font:inherit;font-weight:700;background:#fff;color:#04182b;border-radius:9px;padding:1px 9px}
.half{position:absolute;overflow:hidden;box-shadow:inset 0 0 0 3px var(--c)}
.h2{position:absolute;inset:0;text-shadow:0 1px 3px #0218}.nesting .h2,.nesting .toast2{visibility:hidden}
.goal2,.boss2,.toast2{position:absolute;left:50%;transform:translateX(-50%);text-align:center}
.goal2{top:12px;background:#04182b90;border-radius:14px;padding:6px 14px;font-size:15px;width:max-content;max-width:42%}
.boss2{top:88px;width:min(70%,430px);font-size:16px;font-weight:600}.boss2 .bar i{background:#ff6b8a}
.toast2{top:19%;width:88%;max-width:480px;opacity:0;transition:opacity .3s}.toast2 h2{margin:0;font-size:26px;text-shadow:0 3px 0 #04182b,0 0 18px #04182b}.toast2 p{margin:4px 0 0;font-size:17px;text-shadow:0 1px 4px #04182b,0 0 10px #04182b}
.half .tl{width:min(30%,230px)}.ctx2{position:absolute;left:50%;bottom:20px;transform:translateX(-50%);display:flex;gap:14px;white-space:nowrap}.ctx2 .btn{position:relative}
.half .panel{background:#06233be8;padding:14px}.half .nb{grid-template-columns:1fr;grid-template-rows:36% 1fr}.half .nh{flex-wrap:wrap}.half .nh .tabs{order:3;flex-basis:100%}.half .nh .pill{flex:1}
.half .hl{outline:4px solid #fff;outline-offset:2px;box-shadow:0 0 0 8px color-mix(in srgb,var(--c) 60%,transparent);position:relative;z-index:1}
.half .hl.grow{position:absolute}.low .round{width:52px;height:52px;font-size:20px}.low .round small{display:none}.low .toast2{top:92px}.low .toast2 h2{font-size:18px}.low .toast2 p{font-size:13px}.low .goal2{top:56px;font-size:12px;max-width:80%}.low .tl .bar{height:14px}.low .tl .bar b{font-size:10px;line-height:10px}.low .pill{font-size:14px}
@media (max-width:560px){.seat{min-height:0;padding:8px}.seat canvas{height:90px}.seat .info{font-size:13px}.seat .big{font-size:14px}}
#goal.ask,.goal2.ask{background:#04182bee;border:3px solid #d6c4ff;font-size:clamp(17px,1.7vw,24px);font-weight:600;line-height:1.25;padding:9px 18px;z-index:3;width:max-content;max-width:min(50vw,640px)}
.half .goal2.ask{max-width:52%}.half.low .goal2.ask{font-size:15px;max-width:92%}
@media (orientation:portrait){#goal.ask{max-width:94vw}}
@media (max-height:480px){#goal.ask{font-size:15px;padding:6px 12px}}
.mute{visibility:hidden}
`;
