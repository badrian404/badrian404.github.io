# Usage: python3 -m http.server 8123 (in the folder above galewake), then python3 galewake/test/run.py [story|quests]
import sys, json
from playwright.sync_api import sync_playwright
URL = 'http://localhost:8123/galewake/'
STORY = '''async () => { const {G,sim} = GW, B = BOT; const s = GW.newSave('%s','normal'); s.f.intro = 1; GW.begin(0, s); await B.sleep(700); B.L().dev = 't1';
 const mark = t => B.log.push('--- ' + t + ' ' + JSON.stringify(B.stats()));
 const boss = async id => { for (let i = 0; i < 6; i++) { if (G.map.id !== id) { return false; } if (!await B.solve()) return false; if (await B.boss()) return true; await B.sleep(600); await B.tick(30); if (G.map.id !== id) B.log.push('woke in ' + G.map.id); } return false; };
 await B.use(o => o.id === 'nana'); mark('nana'); await B.enter('d1'); await B.use(o => o.t === 'camp'); if (!await boss('d1')) return B.log; await B.leave(); mark('d1');
 await B.use(o => o.id === 'nana'); await B.board('harbor'); await B.sail(110, 105, 2); await B.ashore(); mark('canyon'); await B.use(o=>o.t==='camp'&&o.id==='canyon'); await B.enter('d2'); await B.use(o => o.t === 'camp'); if (!await boss('d2')) return B.log; await B.leave(); mark('d2'); await B.use(o => o.id === 'imani'); mark('imani');
 await B.board('canyon'); await B.sail(101, 133, 2); await B.ashore(); mark('marsh'); await B.use(o=>o.t==='camp'&&o.id==='marsh');
 // glide over the bog
 await B.walk(100, 162, 1); { const T = B.T; T.my = 1; T.a = true; await B.tick(4); let g = 0; while (B.L().y < 167.8 * 16 && g++ < 200) { if (g === 3) T.a = false; if (g === 6) T.a = true; await B.tick(1); } B.clear(); await B.tick(40); B.log.push('glide landed at ' + (B.L().y / 16).toFixed(1)); }
 await B.enter('d3'); await B.use(o => o.t === 'camp'); if (!await boss('d3')) return B.log; await B.leave(); mark('d3');
 { const T = B.T; const s = GW.G.map.id; await B.walk(100, 168, 2); } G.S.camp = {map:'over', x: 103*16, y: 155*16}; sim.warp('over', 103*16, 155*16); await B.use(o => o.id === 'fenn'); await B.board('marsh'); await B.sail(47, 161, 1); await B.tick(5); if (B.L().it) { B.log.push('prompt ' + B.L().it.label); await B.press('a'); await B.talk(); } mark('whale');
 await B.sail(113, 57, 1); await B.ashore(); mark('frost'); await B.use(o=>o.t==='camp'&&o.id==='frost'); await B.enter('d4'); await B.use(o => o.t === 'camp'); if (!await boss('d4')) return B.log; await B.leave(); mark('d4'); await B.use(o => o.id === 'eagle'); mark('birds');
 // fly for a moment
 { const T = B.T; await B.walk(135, 25, 1); await B.press('a'); await B.press('a'); await B.tick(60); B.log.push('flying ' + B.L().fly + ' friend ' + sim.other(B.L()).fly); await B.press('a'); await B.tick(60); }
 await B.board('frost'); await B.sail(101, 118, 1); await B.tick(5); await B.press('a'); await B.sleep(700); await B.tick(20); mark('sky'); await B.sail(65, 98, 2); await B.ashore(); await B.use(o => o.id === 'sella'); await B.use(o=>o.t==='camp');
 for (const [id, x, y] of [['b1', 28, 60], ['b2', 102, 60], ['b3', 65, 50]]) { if (id === 'b1') await B.board('perch'); else await B.reboard(); await B.sail(x, y + 1, 1); await B.ashore(); for (let i = 0; i < 12 && !G.S.f['bc_' + id]; i++) { await B.fight(); await B.walk(x, y, 1); await B.press('l'); await B.tick(70); } B.log.push('beacon ' + id + ' ' + !!G.S.f['bc_' + id]); }
 await B.reboard(); await B.sail(65, 19, 1); await B.ashore(); await B.use(o => o.t === 'camp' && o.id === 'spire'); await B.enter('d5'); await B.use(o => o.t === 'camp'); if (!await boss('d5')) return B.log; mark('hush'); await B.leave(); sim.warp('over', 54*16, 112*16); await B.use(o => o.id === 'nana'); mark('end'); return B.log; }'''
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = b.new_page(viewport={'width': 900, 'height': 600})
    pg.add_init_script('window.__manual=1'); pg.route('**/gc.zgo.at/**', lambda r: r.abort())
    pg.on('console', lambda m: print('C', m.text[:500]) if m.type == 'error' and 'ERR_FAILED' not in m.text else 0); pg.on('pageerror', lambda e: print('ERR', str(e)[:600]))
    pg.goto(URL); pg.wait_for_timeout(1200); pg.add_script_tag(path=__file__.replace('run.py', 'bot.js')); pg.set_default_timeout(0)
    for who in sys.argv[1:] or ['wren', 'tobi']:
        try: r = pg.evaluate(STORY % who)
        except Exception as e: r = [str(e)[:900]] + pg.evaluate('BOT.log')
        print('=====', who); [print(' ', x) for x in r]
