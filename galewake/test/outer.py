# Plays every outer-island quest and temple through the normal controls. Usage as run.py.
import sys
from playwright.sync_api import sync_playwright
def run(js):
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = b.new_page(viewport={'width': 900, 'height': 600}); pg.add_init_script('window.__manual=1'); pg.route('**/gc.zgo.at/**', lambda r: r.abort()); pg.on('pageerror', lambda e: print('ERR', str(e)[:600]))
        pg.goto('http://localhost:8123/galewake/'); pg.wait_for_timeout(1200); pg.add_script_tag(path=__file__.replace('outer.py', 'bot.js')); pg.set_default_timeout(0); r = pg.evaluate(js); b.close(); return r
who=sys.argv[1] if len(sys.argv)>1 else 'wren'
for l in run('''async()=>{const {G,sim}=GW,B=BOT;const s=GW.newSave('%s','normal');s.main=5;s.lv=5;s.bag.cocoa=6;Object.assign(s.f,{intro:1,boat:1,glide:1,wind_harbor:1,wind_canyon:1,sailTip:1});s.pos={map:'over',x:61*16+8,y:113*16};GW.begin(0,s);await B.sleep(700);B.L().dev='t1';const out=[],q=k=>out.push(k+' '+G.S.q[k]);
const boss=async id=>{for(let i=0;i<5;i++){if(G.map.id!==id){out.push('in '+G.map.id+' not '+id);return false}if(!await B.solve())return false;if(await B.boss())return true;await B.sleep(600);await B.tick(30)}return false};
const at=async(m,x,y,id,t)=>{sim.warp(m,x*16+8,y*16+8);await B.tick(20);const o=G.map.objs.find(o=>o.id===id&&['npc','animal'].includes(o.t));if(!await B.use(q=>q===o))out.push('cannot use '+id)};
await at('over',65,116,'kit');G.S.bag.kelp=3;await at('over',85,112,'pup');q('pals');out.push('pals '+JSON.stringify(G.S.pals));
await at('over',84,115,'folk1');q('finders');await at('over',255,103,'calda');q('cinder');
sim.warp('over',266*16+8,91*16);await B.tick(10);{const T=B.T;T.my=-1;T.a=true;await B.tick(4);T.a=false;await B.tick(2);T.a=true;let g=0;while(B.L().y>84.2*16&&g++<260)await B.tick(1);B.clear();await B.tick(40);out.push('crater glide '+(B.L().y/16).toFixed(1))}
await B.enter('d6');{const T=B.T;await B.walk(17,41,1);T.my=-1;T.a=true;await B.tick(4);T.a=false;await B.tick(2);T.a=true;let g=0;while(B.L().y>29.6*16&&g++<260)await B.tick(1);B.clear();await B.tick(40);out.push('forge glide '+(B.L().y/16).toFixed(1)+' of rows '+G.map.h)}await boss('d6');q('cinder');
G.S.bag.chili=3;G.S.bag.honey=2;await at('over',255,103,'calda');await at('over',255,103,'calda');q('bread');
await at('over',168,214,'marina');await B.enter('reef');await at('reef',30,46,'seahorse');q('nacre');for(const o of G.map.objs.filter(o=>o.t==='pearl')){sim.warp('reef',o.x,o.y+4);await B.tick(8);await B.use(z=>z===o)}
sim.warp('reef',92*16+8,33*16);await B.tick(10);await B.enter('d7');await boss('d7');q('nacre');await at('reef',30,46,'seahorse');await at('reef',30,46,'seahorse');q('pearls');
await at('over',252,167,'thimble');await at('over',257,168,'cub');for(const o of G.map.objs.filter(o=>o.t==='lamppost')){sim.warp('over',o.x,o.y+20);await B.fight();await B.tick(5);B.L().gust=100;await B.press('l');await B.tick(60)}await at('over',257,168,'cub');q('lamps');
sim.warp('over',276*16+8,159*16);await B.tick(10);await B.enter('d8');await boss('d8');q('bramble');
sim.warp('over',62*16+8,210*16);await B.tick(10);await B.enter('d9');await boss('d9');await at('over',78,216,'nim');q('finders');
for(const o of G.map.objs.filter(o=>['wreck','bottle'].includes(o.t))){let w=null;for(const [dx,dy] of [[24,0],[-24,0],[0,24],[0,-24]]){G.S.boat={map:'over',x:o.x+dx,y:o.y+dy};B.L().x=o.x+dx*1.6;B.L().y=o.y+dy*1.6;w=sim.nearThing(B.L());if(w&&/Board/.test(w.label)){w.run(B.L());break}}if(!G.sail)out.push('no board at '+o.id+' '+(w&&w.label));await B.tick(15);for(let k=0;k<30&&G.sail;k++){await B.tick(2);const it=B.L().it;if(k===29)out.push(o.id+' prompt '+(it&&it.label)+' '+Math.hypot(G.boat.x-o.x,G.boat.y-o.y)+' '+GW.stack.length+' '+B.L().st);if(it&&/wreck|bottle/.test(it.label)){await B.press('a');await B.tick(5);await B.talk();break}}G.sail=false}
for(const o of G.map.objs.filter(o=>['wreck','bottle'].includes(o.t)))if(!(G.S.chests[o.id]||G.S.bottles.includes(o.id)))out.push('missed '+o.id+' '+o.tx+','+o.ty);out.push('wrecks '+Object.keys(G.S.chests).filter(k=>/^S/.test(k)).length+' bottles '+G.S.bottles.length);await at('over',78,216,'nim');q('bottles');out.push('own '+G.S.shipOwn+' | '+JSON.stringify(G.S.pals)+' lv '+G.S.lv);return out.concat(B.log)}''' % who):print(l)
