// Rules for wild horses, needs, bonding and training. No graphics here, so the game can reuse this file as it is.
export const STATS=['Speed','Stamina','Strength','Courage'];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

// ---- coats: base colours first, white patterns are added on top
const C={
 bay:{n:'Bay',c:{base:'#6b3a20',dark:'#40200f',points:'#17100d',belly:'#8a5230',legs:1,mealy:.3},h:['#19110d','#38231a']},
 brown:{n:'Plain brown',c:{base:'#63402a',dark:'#3d2517',points:'#1b1310',belly:'#83583a',legs:1,mealy:.6},h:['#1a120e','#3b271b']},
 darkbay:{n:'Dark bay',c:{base:'#3d2216',dark:'#22120b',points:'#0f0b09',belly:'#5b3521',legs:1,mealy:.35},h:['#110c0a','#291a13']},
 chestnut:{n:'Chestnut',c:{base:'#84421f',dark:'#582812',points:'#743717',belly:'#a3633a',legs:.4},h:['#6b3216','#935228']},
 liver:{n:'Liver chestnut',c:{base:'#4a271a',dark:'#2b150d',points:'#33190f',belly:'#653a27',legs:.4},h:['#3a1e13','#5a3322']},
 flaxen:{n:'Flaxen chestnut',c:{base:'#8d4f27',dark:'#633216',points:'#7c4320',belly:'#b27a4a',legs:.3,mealy:.4},h:['#cdb083','#f0e1c0']},
 black:{n:'Black',c:{base:'#171310',dark:'#0a0808',points:'#0a0808',belly:'#231c18',legs:1,gloss:.4,sheen:'#8fa0c4'},h:['#0c0a0a','#1f1a1a']},
 palomino:{n:'Palomino',c:{base:'#c08f4e',dark:'#946528',points:'#ad7c3f',belly:'#dfbd84',legs:.3},h:['#e4d3b0','#fbf4e2']},
 buckskin:{n:'Buckskin',c:{base:'#b38a52',dark:'#80592b',points:'#1b1310',belly:'#d6b581',legs:1},h:['#1a120e','#3d2b1c']},
 dun:{n:'Dun',c:{base:'#a98a63',dark:'#7c6040',points:'#2a1d14',belly:'#cdb48e',legs:.95,dun:1},h:['#2a1f17','#a88f6c']},
 grullo:{n:'Mouse dun',c:{base:'#75706a',dark:'#4c4844',points:'#1d1a19',belly:'#98928a',legs:1,dun:1},h:['#1c1918','#6d675f']},
 dapple:{n:'Dapple grey',c:{base:'#6d6d71',dark:'#424349',points:'#28282c',belly:'#b9b8b6',legs:.95,dapple:1,skin:'#1f1e21',sheen:'#dfe6f2'},h:['#5c5c60','#cbc9c6']},
 flea:{n:'Flea-bitten grey',c:{base:'#d9d4cc',dark:'#aaa59f',points:'#8d8883',belly:'#eeeae4',legs:.35,dapple:.18,flea:1,skin:'#262326'},h:['#cfc8bd','#f2eee6']},
 redroan:{n:'Red roan',c:{base:'#8a4a2c',dark:'#5d2c17',points:'#5a2a16',belly:'#a8694a',legs:.8,roan:1},h:['#6b3216','#935228']},
 blueroan:{n:'Blue roan',c:{base:'#2b292b',dark:'#171617',points:'#0f0e0e',belly:'#3d3a3c',legs:1,roan:1},h:['#121010','#2b2728']},
 silver:{n:'Silver dapple',c:{base:'#4a3a33',dark:'#2f2420',points:'#3a2d28',belly:'#7a6558',legs:.6,dapple:.8},h:['#cfc7ba','#f4efe4']},
 cremello:{n:'Cream, blue eyes',c:{base:'#e6d3b4',dark:'#ccb28b',points:'#dfc8a2',belly:'#f5ead4',legs:.3,skin:'#c99a88'},h:['#efe2c8','#fffaf0'],eye:'#6f93ab'},
 golden:{n:'Metallic gold',c:{base:'#b68747',dark:'#835726',points:'#2a1c12',belly:'#e2ba74',legs:.85,gloss:.27,metal:.3,sheenAmt:.3,sheen:'#ffdf9a'},h:['#241710','#4b3018']},
 copper:{n:'Metallic copper',c:{base:'#96502a',dark:'#673013',points:'#2a1510',belly:'#c98450',legs:.8,gloss:.27,metal:.28,sheenAmt:.3,sheen:'#ffc08a'},h:['#2a1610','#5a3020']},
};
// ---- breeds: h = height range in metres, w = build (weight for its height), b = leaning in speed, stamina, strength, courage
const B=[
 ['Mustang','mustang',[1.35,1.52],1.0,[6,8,6,7],5,{bay:4,brown:5,dun:3,grullo:1.5,redroan:1,buckskin:1.5,chestnut:3,black:1},{pinto:.10},.34,.82,0,'high desert'],
 ['Quarter Horse','appaloosa',[1.45,1.6],1.12,[8,5,7,6],4,{chestnut:5,bay:4,palomino:1.5,buckskin:1.5,redroan:1,blueroan:.8,brown:2},{},.27,.75,0,'old cattle plains'],
 ['Thoroughbred','thoroughbred',[1.58,1.7],.95,[10,7,4,6],7,{bay:5,darkbay:4,chestnut:4,black:.6,dapple:1},{},.24,.86,0,'ruined racecourse'],
 ['Arabian','arabian',[1.43,1.55],1.0,[8,10,3,7],7,{flea:3,dapple:2.5,bay:3,chestnut:3,black:.7},{},.40,.88,0,'glass dunes'],
 ['Friesian','friesian',[1.55,1.68],1.17,[5,6,9,8],7,{black:9,darkbay:.4},{},.62,1.05,.75,'drowned lowlands'],
 ['Andalusian','andalusian',[1.52,1.62],1.1,[7,6,7,9],6,{dapple:5,flea:2,bay:2,black:.8,cremello:.2},{},.54,.98,0,'almond terraces'],
 ['Akhal-Teke','akhalteke',[1.5,1.63],.88,[9,10,3,7],8,{golden:3,copper:3,buckskin:1.5,darkbay:2,black:1,palomino:1},{},.17,.74,0,'salt road'],
 ['Appaloosa','appaloosa',[1.42,1.56],1.06,[7,8,6,7],5,{bay:3,chestnut:3,black:1.5,brown:3},{blanket:.75,leopard:.12},.27,.66,0,'seed hills'],
 ['Gypsy Cob','gypsy',[1.32,1.5],1.32,[3,7,10,7],2,{black:5,bay:3,chestnut:1.5,silver:.5},{pinto:.75},.60,1.02,1.25,'long road camps'],
 ['Shire','gypsy',[1.7,1.86],1.36,[2,5,12,7],4,{bay:4,black:4,darkbay:3,dapple:2},{},.40,.85,1.2,'flooded farmland',{socks:1}],
 ['Clydesdale','gypsy',[1.66,1.8],1.3,[3,6,11,7],4,{bay:6,brown:3,redroan:1},{},.38,.8,1.2,'river terraces',{socks:1,face:1}],
 ['Icelandic','icelandic',[1.28,1.42],1.2,[5,10,7,8],3,{chestnut:3,bay:3,dun:2,silver:1,black:2,palomino:1,grullo:1},{pinto:.2},.52,.95,.25,'lava fields'],
 ['Shetland Pony','shetland',[.92,1.06],1.42,[3,8,9,8],5,{black:4,chestnut:3,bay:3,silver:.8,brown:2},{pinto:.4},.52,.9,.3,'windy islands'],
 ['Fjord','fjord',[1.35,1.48],1.22,[4,8,9,6],2,{dun:9,grullo:1},{},.20,.9,.15,'northern inlets',{stand:.8}],
 ['Haflinger','blackforest',[1.38,1.5],1.2,[4,8,8,6],3,{flaxen:9,palomino:.6},{},.48,.9,.2,'alpine meadows'],
 ['Black Forest Horse','blackforest',[1.48,1.6],1.22,[5,7,9,7],4,{liver:2,flaxen:3,silver:.4},{},.6,1,.35,'last black pines',{flax:1}],
 ['Welsh Pony','welsh',[1.18,1.36],1.08,[6,7,6,8],5,{dapple:3,flea:2,chestnut:3,bay:3,palomino:1.5},{},.42,.92,0,'hill farms'],
 ['Connemara Pony','welsh',[1.28,1.46],1.06,[7,8,6,8],4,{dapple:4,flea:3,bay:3,dun:2,black:1},{},.40,.9,0,'western shore'],
 ['Exmoor Pony','icelandic',[1.16,1.3],1.2,[5,9,7,8],5,{brown:9},{},.36,.85,.12,'open moor'],
 ['Paint Horse','appaloosa',[1.45,1.6],1.1,[8,6,7,6],4,{chestnut:4,bay:4,black:2,palomino:1,buckskin:1},{pinto:1},.28,.78,0,'painted canyon'],
 ['Lipizzaner','andalusian',[1.5,1.6],1.12,[6,7,7,10],6,{flea:8,dapple:1,black:.3},{},.44,.92,0,'marble ruins'],
 ['Marwari','marwari',[1.48,1.6],.98,[8,9,4,9],7,{bay:4,brown:2,chestnut:3,dapple:1,copper:.3},{pinto:.35},.36,.92,0,'red dunes'],
 ['Knabstrupper','knabstrupper',[1.52,1.62],1.05,[7,6,7,8],6,{black:3,bay:3,chestnut:3},{leopard:.7,blanket:.3},.34,.9,0,'northern lights coast'],
 ['Lusitano','lusitano',[1.52,1.63],1.08,[8,6,7,9],7,{dapple:4,bay:3,buckskin:1.5,palomino:1,cremello:.4},{},.6,1,0,'hidden valley'],
].map(([name,mesh,h,w,b,spirit,coats,pat,mane,tail,feather,home,x])=>({name,mesh,h,w,b,spirit,coats,pat,mane,tail,feather,home,...x}));
export const BREEDS=B;
export const RARITY={
 common:{n:'Common',p:.665,pts:23,sp:0},uncommon:{n:'Uncommon',p:.28,pts:26,sp:.4},
 rare:{n:'Rare',p:.046,pts:30,sp:1.3},legendary:{n:'Legendary',p:.009,pts:34,sp:2.2}};

// ---- temperament: likes doubles the trust an action earns, hates halves it
export const NATURES={
 Gentle:{at:1.5,likes:'groom',hates:'play',t:'Calm with everyone. Forgives your mistakes.'},
 Steady:{at:2.6,likes:'treat',hates:'play',t:'Reliable and unhurried. Hard to scare.'},
 Dreamy:{at:3.4,likes:'groom',hates:'train',t:'Wanders off after butterflies. Loves long quiet mornings.'},
 Curious:{at:4.6,likes:'play',hates:'groom',t:'Has to sniff everything, including your pockets.'},
 Shy:{at:5.0,likes:'groom',hates:'train',t:'Keeps its distance. Go slowly and quietly.'},
 Playful:{at:5.6,likes:'play',hates:'groom',t:'Steals hats. Learns best when it feels like a game.'},
 Stubborn:{at:6.4,likes:'treat',hates:'train',t:'Wants to know what is in it for them.'},
 Proud:{at:7.6,likes:'groom',hates:'treat',t:'Cannot be bribed. Expects to be treated with respect.'},
 Fiery:{at:8.6,likes:'train',hates:'groom',t:'Bored horses bite. Happiest at full speed.'},
 Wild:{at:9.6,likes:'play',hates:'train',t:'Has never needed anyone. Trust will be hard won.'}};
export const BOND=[[0,'Wary','Lets you stand nearby'],[20,'Curious','You can start training'],[45,'Trusting','You can ride and send out to forage'],[70,'Bonded','Comes when you whistle and stomps on command'],[90,'Soulmates','Fights at your side with full heart']];
export const bondLevel=t=>{let i=0;while(i<4&&t>=BOND[i+1][0])i++;return i};

const pick=(r,o)=>{const e=Object.entries(o);let s=e.reduce((a,[,w])=>a+w,0)*r();for(const[k,w]of e)if((s-=w)<=0)return k;return e[0][0]};
const NAMES='Acorn Alder Amber Arrow Ash Aspen Basil Birch Biscuit Bramble Breeze Bristle Brook Cairn Cedar Cinder Clover Cobalt Comet Copper Cricket Dahlia Dapple Dusk Echo Elm Ember Fable Falcon Fennel Fern Finch Flint Fog Frost Gale Garnet Ginger Harbor Hazel Heather Heron Hickory Ivy Jasper Juniper Kestrel Lark Laurel Linnet Lichen Lupin Maple Marlow Merlin Mica Midge Mint Moss Nettle Nimbus Nutmeg Oakley Olive Onyx Opal Otter Pebble Pepper Pine Plum Poppy Quill Raven Reed Ripple Robin Rook Rowan Rusty Sable Saffron Sage Shale Sienna Sky Slate Sorrel Sparrow Storm Tansy Teasel Thistle Thunder Timber Topaz Tully Umber Vesper Willow Wren Yarrow Zephyr'.split(' ');
const PAST=['was born the winter the lake froze to the bottom','lost the herd in a dust storm and never stopped looking','slipped through a fence that was meant to be horse-proof','grew up drinking from the pool under a waterfall','learned to sleep standing beside an old mine door','was raised by an old mare who trusted nobody','followed the last migrating geese south and stayed','has outrun three thunderstorms and is quietly proud of it','once pulled a foal out of a tar pit','guards a patch of clover nobody else has noticed','survived the great heath fire as a yearling','came down from the hills the day the rain came back'];
const QUIRK=['Hates puddles. Loves rivers.','Hums, or something very like it, while eating.','Will follow anyone who whistles badly.','Always steps over shadows.','Is best friends with a one-eyed crow.','Pretends not to like you, then checks that you are watching.','Knows how to open gates.','Sneezes at the smell of engine oil.','Likes to be on the left. Always the left.','Carries sticks around for no clear reason.','Goes very still when something metal is close.','Falls asleep if you scratch the right ear.'];

// share points out between the four stats, keeping each between 1 and 10
function deal(points,weights){const s=[1,1,1,1];let left=Math.round(points)-4;const w=weights.map(x=>x**1.15);while(left>0){let bi=-1,bv=-1;for(let i=0;i<4;i++)if(s[i]<10){const v=w[i]/(s[i]+.5);if(v>bv)bv=v,bi=i}if(bi<0)break;s[bi]++;left--}return s}
export const ageBand=a=>a<3?'Yearling':a<6?'Young':a<16?'Prime':'Senior';
export const sizeWord=h=>h<1.12?'Tiny':h<1.4?'Small':h<1.56?'Medium':h<1.67?'Large':'Giant';
export const hands=h=>{const i=Math.round(h/.0254);return Math.floor(i/4)+'.'+i%4};

export function needs(h){const kg=h.kg,sp=h.spirit;const food=kg*.02*(.9+sp*.02),water=kg*.055*(.92+sp*.016),carry=kg*(.12+.016*h.stats[2])*(h.age<3?0:1);
  return{food:+food.toFixed(1),water:Math.round(water),carry:Math.round(carry/5)*5,upkeep:food<7?'Low':food<11?'Medium':food<15?'High':'Very high'}}

export function wildHorse(seed,force,only){
  const r=rng(seed*7919+13),rar=force||pick(r,Object.fromEntries(Object.entries(RARITY).map(([k,v])=>[k,v.p]))),R=RARITY[rar],b=(only&&B.find(q=>q.name==only))||B[Math.floor(r()*B.length)];
  const u=(r()+r()+r())/3,grown=b.h[0]+(b.h[1]-b.h[0])*u;
  const age=pick(r,{y:14,g:30,p:42,s:14}),years=age=='y'?1+(r()*2|0):age=='g'?3+(r()*3|0):age=='p'?6+(r()*10|0):16+(r()*9|0);
  const grow=years==1?.86:years==2?.94:1,height=+(grown*grow).toFixed(3);
  const sex=years<3?(r()<.5?'Filly':'Colt'):r()<.5?'Mare':r()<.55?'Gelding':'Stallion';
  const build=(.94+.12*r())*(years<3?.88:1),kg=Math.round(500*(height/1.6)**3*b.w*build/5)*5;
  // coat: rare horses draw from each breed's unusual colours
  const cw={...b.coats};if(rar=='rare'||rar=='legendary')for(const k in cw)cw[k]=1/(cw[k]+.6);if(rar=='legendary')Object.assign(cw,{golden:.35,cremello:.35,silver:.35,copper:.25});
  const key=pick(r,cw),K=C[key],c={gloss:.5,sheenAmt:.2,...K.c};c.sheen??=c.belly;
  let hair={color:K.h[0],tip:K.h[1]},label=K.n;if(b.flax&&key=='liver'){hair={color:'#c9ad80',tip:'#efdfbd'};label='Dark liver chestnut, pale mane'}
  if(b.stand&&key=='dun')hair={color:'#3a2c20',tip:'#e8dcc4'};
  c.pat=[r()*40,r()*40,r()*40];const P=r();let pat='';
  if(b.pat.pinto&&P<b.pat.pinto){c.pinto=1;pat=' and white';c.legs*=.3}else if(b.pat.leopard&&P<b.pat.leopard){c.appy=2;c.legs=0;c.dapple=0;c.skin='#4b3d3a';pat=', leopard spots';hair={color:'#d8d2c8',tip:K.h[0]}}else if(b.pat.blanket&&P<(b.pat.leopard||0)+b.pat.blanket){c.appy=1;c.skin='#4a3632';pat=', spotted blanket'}
  c.socks=[0,0,0,0].map(()=>{const q=r();return b.socks?.34+.16*r():q<.52?0:q<.72?.13:q<.9?.24:.40});c.face=b.face?3:r()<.42?0:1+(r()*3|0);if(c.appy==2){c.socks=[0,0,0,0];c.face=0}
  c.age=clamp((years-14)/9,0,1);c.hoof=r()<.4?'#8d7a62':'#3a322b';
  // stats: every horse of a rarity gets the same points, the breed and the individual decide where they go
  const wt=b.b.map(x=>x*(.8+.4*r()));const dh=(grown-(b.h[0]+b.h[1])/2)/(b.h[1]-b.h[0]);wt[2]*=1+.35*dh;wt[0]*=1-.12*dh;
  const band=ageBand(years),full=deal(R.pts+Math.round((r()-.5)*2),wt);
  const cut=band=='Yearling'?.68:band=='Young'?.86:1,stats=full.map((x,i)=>clamp(Math.round(x*cut)+(band=='Senior'?(i==3?1:i<2?-1:0):0),1,10));
  let room={Yearling:4,Young:4,Prime:4,Senior:1}[band];const cap=full.map((x,i)=>Math.max(x,stats[i]));while(room>0){const o=[0,1,2,3].filter(i=>cap[i]<10);if(!o.length)break;cap[o[r()*o.length|0]]++;room--}
  const total=stats.reduce((a,x)=>a+x);
  const spirit=+clamp(b.spirit*.72+1.1+R.sp+(kg-450)/260+(sex=='Stallion'?1:sex=='Gelding'?-1:0)+({Yearling:.6,Young:.6,Prime:0,Senior:-1.6})[band]+(r()-.5)*3.2,1,10).toFixed(1);
  const nature=pick(r,Object.fromEntries(Object.entries(NATURES).map(([k,n])=>[k,Math.exp(-((n.at-spirit)**2)/1.4)+1e-4])));
  const big=rar=='legendary'?1.3:rar=='rare'?1.15:1,yl=years<3;
  return{id:'w'+seed,wild:1,rarity:rar,mesh:b.mesh,name:NAMES[(r()*NAMES.length)|0],breed:b.name,sex,age:years,band,height,kg,color:label+pat,coat:c,home:b.home,
    hair:{...hair,mane:yl?.13:b.mane*big*(.85+.3*r()),stand:yl?.8:(b.stand||0),tail:yl?.5:b.tail*Math.sqrt(big)*(.9+.2*r()),fore:yl?.06:b.mane*.55,side:r()<.5?1:-1,carry:.2+spirit*.04,feather:yl?0:b.feather,fcolor:b.socks||c.pinto?'#f1ebdf':c.points},eye:K.eye,
    carriage:clamp((spirit-3)*.1,0,.8),wide:(yl?.87:1)*(.95+.1*r()),seed,stats,cap,spirit,nature,story:'{n} '+PAST[r()*PAST.length|0]+'. '+QUIRK[r()*QUIRK.length|0]};
}
// six horses, never two of a breed, at most one that is rare or better
export function wildHerd(seed){const out=[],br=new Set(),nm=new Set();let k=0,sp=0;while(out.length<6&&k<200){let h=wildHorse(seed*211+k++);const top=h.rarity=='rare'||h.rarity=='legendary';if(br.has(h.breed)||nm.has(h.name)||(top&&sp))continue;br.add(h.breed);nm.add(h.name);sp+=top;out.push(h)}return out}

// ---- care: one save record per horse
export const START={hay:45,water:220,apples:6,day:1};
export const fresh=h=>({food:55,water:55,energy:80,trust:h.nature=='Wild'?0:h.age>15?10:5,xp:[0,0,0,0],up:[0,0,0,0],did:{}});
export const live=(h,s)=>h.stats.map((x,i)=>Math.min(10,x+s.up[i]));
export const heart=(h,s)=>bondLevel(s.trust)==4?1+(h.spirit>=5)+(h.spirit>=8):0;   // difficult horses give more once they love you
export const refusal=(h,s)=>clamp((h.spirit-2.5)*.085-s.trust*.0075+(s.food<30||s.water<30?.25:0)+(NATURES[h.nature].hates=='train'?.08:0),0,.65);
const J=(h,t)=>t.replaceAll('{n}',h.name);
export function act(h,s,store,what,roll=Math.random){
  const n=needs({...h,stats:live(h,s)}),N=NATURES[h.nature],lv=bondLevel(s.trust),times=s.did[what]||0,say=(ok,t)=>({ok,text:J(h,t)});
  const trust=v=>{const fade=[1,.4,0][Math.min(times,2)],k=(1.5-h.spirit*.115)*.52*(h.age>15?1.15:1)*(N.likes==what?2:N.hates==what?.5:1)*fade;const g=v*k;s.trust=clamp(s.trust+g,0,100);return g};
  const done=t=>{s.did[what]=times+1;const up=bondLevel(s.trust);return{...say(true,t),level:up>lv?up:0}};
  if(what=='feed'||what=='drink'){const m=what=='feed'?'food':'water',st=what=='feed'?'hay':'water',nd=n[m]*(100-s[m])/100;if(s[m]>=99)return say(false,'{n} is '+(m=='food'?'full':'not thirsty')+'.');const use=Math.min(nd,store[st]);if(use<.1)return say(false,m=='food'?'You are out of hay. Send a horse out to forage or wait a day.':'The trough is dry. Send a horse out to forage or wait a day.');store[st]-=use;s[m]=clamp(s[m]+use/n[m]*100,0,100);trust(2.2);return done(m=='food'?`{n} ate ${use.toFixed(1)} kg of hay.`:`{n} drank ${Math.round(use)} litres.`)}
  if(what=='treat'){if(store.apples<1)return say(false,'No apples left today.');store.apples--;trust(4);return done(N.likes==what?'{n} takes the apple and checks your other hand.':N.hates==what?'{n} looks at the apple, then at you. Not impressed.':'{n} crunches the apple happily.')}
  if(what=='groom'){trust(5);return done(times>1?'{n} is as clean as a horse can be. Enough for today.':N.likes==what?'{n} leans into the brush and sighs.':N.hates==what?'{n} fidgets until you stop.':'{n} stands quietly while you brush.')}
  if(what=='play'){if(s.energy<12)return say(false,'{n} is too tired to play.');s.energy-=10;trust(5);return done(times>1?'{n} has had enough games for today.':N.likes==what?'{n} steals your hat and gallops off with it.':N.hates==what?'{n} watches you run about and does not join in.':'{n} chases you around the yard.')}
  if(what=='forage'){if(h.age<3)return say(false,'{n} is too young to carry a load.');if(lv<2)return say(false,'{n} does not trust you enough to ride out yet.');if(s.energy<35)return say(false,'{n} needs a rest first.');s.energy-=35;s.food=clamp(s.food-18,0,100);s.water=clamp(s.water-24,0,100);const hay=n.carry*.2,wa=n.carry*.75;store.hay+=hay;store.water+=wa;store.apples+=1;trust(2);return done(`{n} came home with ${Math.round(hay)} kg of hay, ${Math.round(wa)} litres of water and an apple.`)}
  if(what.startsWith('train')){const i=+what[5],cur=live(h,s)[i];if(lv<1)return say(false,'{n} is still wary. Earn some trust first.');if(cur>=h.cap[i])return say(false,`{n} has reached full ${STATS[i].toLowerCase()}.`);if(s.energy<25)return say(false,'{n} is worn out. Rest until tomorrow.');if(s.food<20||s.water<20)return say(false,'{n} is too hungry or thirsty to train.');
    if(roll()<refusal(h,s)){s.energy-=8;s.trust=Math.max(0,s.trust-.5);return{...say(true,h.nature=='Proud'?'{n} turns away. Ask more politely.':'{n} refuses and trots off. More trust will help.'),no:1}}
    s.energy-=25;s.food=clamp(s.food-10,0,100);s.water=clamp(s.water-14,0,100);const g=(h.age<6?48:h.age<16?38:30)*(1+lv*.1)*(N.likes=='train'?1.2:1);s.xp[i]+=g;s.trust=clamp(s.trust+(N.likes=='train'?1.3:N.hates=='train'?.2:.6),0,100);
    if(s.xp[i]>=100){s.xp[i]-=100;s.up[i]++;return{...say(true,`{n} improved. ${STATS[i]} is now ${cur+1}.`),gain:i}}const up=bondLevel(s.trust);return{...say(true,`Good session. ${STATS[i]} is ${Math.round(s.xp[i])}% of the way to ${cur+1}.`),level:up>lv?up:0}}
}
export function nextDay(herd,store){ // herd: [[horse,save],...]
  const notes=[];for(const[h,s]of herd){const ok=s.food>25&&s.water>25;if(s.food<8||s.water<8){s.trust=Math.max(0,s.trust-4);notes.push(h.name+' went hungry or thirsty and trusts you a little less.')}s.energy=clamp(s.energy+(ok?75:35)*(h.age>15?.85:1),0,100);s.food=clamp(s.food-62,0,100);s.water=clamp(s.water-68,0,100);s.did={}}
  store.day++;store.hay+=20;store.water+=80;store.apples+=2;return notes}
// the twelve story horses, on the same rules
const ST={mustang:['Steady',3],thoroughbred:['Fiery',7.6],arabian:['Shy',5.6],friesian:['Proud',7.4],andalusian:['Proud',7],akhalteke:['Playful',8],appaloosa:['Curious',5],gypsy:['Gentle',1.6],blackforest:['Gentle',4],marwari:['Fiery',8.4],knabstrupper:['Playful',7.2],lusitano:['Wild',9.6]};
export function story(h){const[nature,spirit]=ST[h.id],b=B.find(x=>x.name==h.breed),age=+h.sex.match(/\d+/)[0],kg=Math.round(500*(h.height/1.6)**3*b.w/5)*5;const cap=h.stats.map((x,i)=>Math.min(10,x+(i==h.stats.indexOf(Math.max(...h.stats))?1:i==3?1:2)));return{...h,mesh:h.id,nature,spirit,age,band:ageBand(age),sex:h.sex.split(',')[0],kg,cap}}
