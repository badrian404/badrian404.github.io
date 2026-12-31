// All the sound in the game: recorded hooves and voices, nature that follows the land and the hour, and a small score.
// Recordings and instruments are CC0; the list is in a/credits.txt.
const{sin,cos,min,max,abs,random,floor,PI}=Math,clamp=(x,a,b)=>max(a,min(b,x)),lerp=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
let ac=null,mast=null,fx=null,amb=null,mus=null,hall=null,nb=null,man=null,hits=null,calls=null,loading=null;const buf={};
// music and effects, 0 to 100. Older saves held 0, 1 or 2.
let cfg={m:70,s:80,v:2};try{const o=JSON.parse(localStorage.getItem('willowmere-sound')||'null');if(o)cfg=o.v==2?{...cfg,...o}:{m:[0,45,70][o.m]??70,s:[0,48,80][o.s]??80,v:2}}catch{}
const keep=()=>{try{localStorage.setItem('willowmere-sound',JSON.stringify(cfg))}catch{}},mv=()=>.52*Math.pow(cfg.m/70,1.6),sv=()=>Math.pow(cfg.s/80,1.6);
export const sound={get on(){return!!ac&&cfg.s>0},get music(){return cfg.m},get level(){return cfg.s},
  set(k,v){v=clamp(Math.round(v),0,100);const was=cfg[k];cfg[k]=v;keep();if(!begin())return;const t=ac.currentTime;if(k=='s'){fx.gain.setTargetAtTime(sv(),t,.03);amb.gain.setTargetAtTime(sv(),t,.08)}else{mus.gain.cancelScheduledValues(t);mus.gain.setTargetAtTime(mv(),t,.05);if(!v&&was)hush();if(v&&!was)rest=min(rest,.4)}},
  get state(){return ac?.state}};
// browsers only allow sound after a tap, click or key press
export function begin(){if(ac){if(ac.state!='running'&&!document.hidden)ac.resume().catch(()=>{});return ac}const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;ac=new A({latencyHint:'interactive'});const c=ac.createDynamicsCompressor();c.threshold.value=-13;c.ratio.value=3.2;c.attack.value=.004;c.release.value=.22;mast=G(1.2);mast.connect(c).connect(ac.destination);fx=G(sv());amb=G(sv());mus=G(mv());for(const g of[fx,amb,mus])g.connect(mast);
  nb=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);{const d=nb.getChannelData(0);let b=0;for(let i=0;i<d.length;i++)d[i]=random()*2-1}
  // open-air echo for voices that carry
  {const n=ac.sampleRate*1.5|0,r=ac.createBuffer(2,n,ac.sampleRate);for(let k=0;k<2;k++){const d=r.getChannelData(k);let y=0;for(let i=0;i<n;i++){const t=i/ac.sampleRate;y+=((random()*2-1)-y)*.35;d[i]=y*Math.exp(-t*4.2)*min(1,t/.05)*.5}}hall=ac.createConvolver();hall.buffer=r;hall.connect(fx)}
  for(const e of['pointerdown','keydown','touchend'])addEventListener(e,()=>{if(ac.state!='running'&&!document.hidden)ac.resume().catch(()=>{})},{passive:true});document.addEventListener('visibilitychange',()=>document.hidden?ac.suspend():ac.resume().catch(()=>{}));ac.resume().catch(()=>{});load();return ac}
const G=v=>{const g=ac.createGain();g.gain.value=v;return g},F=(t,f,q=.7)=>{const b=ac.createBiquadFilter();b.type=t;b.frequency.value=f;b.Q.value=q;return b};
const get=async(n,js)=>{const r=await fetch('a/'+n);if(!r.ok)throw Error(n+' '+r.status);return js?r.json():r.arrayBuffer()},dec=b=>new Promise((y,n)=>{const p=ac.decodeAudioData(b,y,n);p?.catch?.(n)});
async function load(){if(loading)return loading;return loading=(async()=>{try{man=await get('sounds.json',1);hits=await dec(await get('hits.wav'));calls=await dec(await get('calls.mp3'));for(const n of['wind','birds','river','forest','folk','night','sea','fire','gale'])buf[n]=await dec(await get(`b_${n}.mp3`));for(const n of['done','friend','grow'])buf['s_'+n]=await dec(await get(`s_${n}.mp3`))}catch(e){console.warn('sound',e)}})()}

/* one recorded clip: k name, g loudness, r speed, pan -1..1, far 0..1 dulls it */
const last={};function clip(k,g,r=1,pan=0,far=0,when=0,echo=0){if(!ac||!cfg.s||ac.state!='running')return;const h=man?.hits[k]&&hits,L=man?.hits[k]||man?.calls[k],B=h||calls;if(!L||!B||g<.004)return;let i=floor(random()*L.length);if(L.length>1&&i==last[k])i=(i+1)%L.length;last[k]=i;const[o,d]=L[i],s=ac.createBufferSource(),v=G(g),t=ac.currentTime+when;s.buffer=B;s.playbackRate.value=r;let n=s;if(far>.05){const f=F('lowpass',lerp(9000,900,far));n.connect(f);n=f}n.connect(v);let e=v;if(pan&&ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=clamp(pan,-1,1);v.connect(p);e=p}e.connect(fx);if(echo>0){const x=G(echo);e.connect(x).connect(hall)}const P=h?0:.03;s.start(t,max(0,o-P*.3),d+P);return d/r}
const env=(p,t,pts)=>{p.setValueAtTime(max(1e-4,pts[0][1]),t+pts[0][0]);for(const[a,v]of pts.slice(1))p.linearRampToValueAtTime(max(1e-4,v),t+a)};
const thump=(f0,f1,v,d,pan)=>{const t=ac.currentTime,o=ac.createOscillator(),g=G(0);o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d*.6);env(g.gain,t,[[0,0],[.004,v],[d*.35,v*.35],[d,0]]);o.connect(g);if(pan&&ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=clamp(pan,-1,1);g.connect(p).connect(fx)}else g.connect(fx);o.start(t);o.stop(t+d+.02)};
const hiss=(type,f,q,v,d,pan=0,when=0)=>{const t=ac.currentTime+when,s=ac.createBufferSource(),b=F(type,f,q),g=G(0);s.buffer=nb;s.loop=true;env(g.gain,t,[[0,0],[d*.15,v],[d,0]]);s.connect(b).connect(g).connect(fx);s.start(t,random());s.stop(t+d)};

/* ---- horses. o: {g loudness by distance, pan, far, surf: grass dirt sand stone gravel snow water} */
export function hoof(kg,v,snow,big=1,o={}){if(!sound.on||!man)return;const k=Math.pow(500/kg,.22)*(.93+random()*.14),run=v>5.6,trot=v>2.4&&!run,g=(o.g??1)*big*clamp(.26+v*.055,.26,.95)*(.8+random()*.35);if(g<.006)return;let s=o.surf||'grass';
  const n=s=='water'?'h_water':s=='gravel'?'h_gravel':s=='stone'?(run?'h_stone_run':trot?'h_stone_trot':'h_stone_walk'):s=='dirt'?(run?'h_dirt_run':trot?'h_dirt_trot':'h_dirt_walk'):(run?'h_grass_run':'h_grass_walk');
  if(s=='snow'){clip('h_grass_walk',g*.6,k*.8,o.pan,.55);hiss('bandpass',2600+random()*900,.6,g*.11,.12)}else if(s=='sand'){clip('h_grass_run',g*.75,k*.82,o.pan,.6);hiss('lowpass',1500,.5,g*.09,.11)}else clip(n,g*(s=='stone'?.72:s=='water'?1.15:1),k,o.pan,o.far||0);
  if(run&&s=='water')clip('f_water',g*.8,k*.85,o.pan,o.far||0);
  // the weight of the animal
  if(g>.05&&s!='water')thump((s=='stone'?150:104)*k,44*k,g*(s=='stone'?.22:.62)*(run?1:.6),.13,o.pan)}
export function neigh(H,sex='',low=false,o={}){if(!sound.on)return;const k=clamp(Math.pow(1.55/H,.62)*(sex=='Stallion'?.93:/Mare|Filly/.test(sex)?1.05:1),.75,1.55)*(.97+random()*.06),g=o.g??1;if(low){clip('blow',.62*g,k*.94,o.pan,o.far||0);if(random()<.4)clip('snort',.30*g,k*.9,o.pan,o.far||0,.7)}else clip('whinny',.62*g,k,o.pan,o.far||0,0,.35+.4*(o.far||0))}
export function snort(H,o={}){if(!sound.on)return;clip('snort',.6*(o.g??1),clamp(Math.pow(1.55/H,.6),.75,1.5),o.pan,o.far||0,0,.08)}
export function breath(H,e){clip('breath',lerp(.05,.34,e),clamp(Math.pow(1.55/H,.5),.8,1.4)*lerp(1,1.22,e))}
export function chew(o={}){clip('chew',.32*(o.g??1),1,o.pan,o.far||0)}
export function foot(s,o={}){clip(s=='water'?'f_water':s=='gravel'||s=='stone'?'f_gravel':s=='dirt'?'f_dirt':'f_grass',(o.g??1)*.30,.95+random()*.12,o.pan,o.far||(s=='snow'||s=='sand'?.4:0))}
export function splash(v,o={}){for(let i=0;i<2;i++)clip('f_water',(o.g??1)*v,.7+random()*.25,o.pan,0,i*.07)}

export function brushed(o={}){if(!sound.on)return;hiss('bandpass',2300+random()*500,.7,.13*(o.g??1),.30,o.pan||0);clip('f_grass',.16*(o.g??1),1.7,o.pan)}
// wild voices, pitched for the size of the animal
// leather through the air, then the tip breaking the sound barrier, and its echo off the hills
export function whip(k,o={}){if(!sound.on||ac.state!='running')return;const g=o.g??1,p=o.pan||0;if(k=='swish'){hiss('bandpass',620,.9,.16*g,.20,p);hiss('bandpass',1500,1.1,.13*g,.13,p,.09);return}hiss('highpass',1700,.6,1.5*g,.030,p);hiss('bandpass',3100,.8,1.25*g,.075,p,.002);hiss('bandpass',950,.9,.55*g,.11,p,.004);for(const[a,b]of[[.11,.16],[.23,.09],[.39,.05]])hiss('bandpass',1300,.7,b*g,.13,-p*.5,a)}
export function beast(n,k,o={}){if(!sound.on)return;const g=o.g??1,big={Wolf:.62,Coyote:1,Bear:.42,Cougar:.5,'Snow leopard':.56,Lynx:.72,'Brown bear':.42}[n]??.7;if(k=='howl')return clip('coyote',min(.7,g*1.1),big*(.96+random()*.08),o.pan,max(.3,o.far||0),0,.8);const c=n=='Wolf'||n=='Coyote'?'dog':/ear/.test(n)?'blow':'cat';clip(c,(k=='bite'?.42:.30)*g,big*(k=='bite'?1.1:.86),o.pan,(o.far||0)*.6,0,.25);clip('blow',.34*g,big*.72,o.pan,o.far||0)}

/* ---- little cues */
let duckT=0;export function cue(k){if(!ac)return;const t=ac.currentTime;if(k=='done'||k=='friend'||k=='grow'){const b=buf['s_'+k];if(!b||!cfg.m&&!cfg.s)return;const s=ac.createBufferSource(),g=G(.8*max(mv(),sv()*.6));s.buffer=b;s.connect(g).connect(mast);s.start(t+.05);duckT=t+b.duration-.9;return}if(!sound.on)return;
  if(k=='chink'){const b=1650+random()*260;for(const[m,v,d]of[[1,.16,.34],[1.63,.11,.22],[2.71,.07,.14],[4.2,.05,.07]]){const o=ac.createOscillator(),g=G(0);o.frequency.value=b*m;env(g.gain,t,[[0,0],[.0015,v],[d*.3,v*.3],[d,0]]);o.connect(g);g.connect(fx);const e=G(.35);g.connect(e).connect(hall);o.start(t);o.stop(t+d+.02)}hiss('highpass',2600,.6,.34,.045);thump(170,70,.42,.10);clip('f_gravel',.45,.8,0,0,.03);return}
  if(k=='done2'){thump(120,46,.6,.2);for(let i=0;i<4;i++)clip('f_gravel',.5-.08*i,.62+random()*.2,random()*.6-.3,0,i*.07);return}
  if(k=='door'){clip('creak',.4,.9);clip('wood',.5,.6,0,0,.25);return}
  if(k=='tap')clip('wood',.22,1.5);if(k=='load'){clip('wood',.6,.62);clip('f_gravel',.35,.7,0,.4,.05);clip('wood',.42,.72,0,0,.24)}if(k=='pick'){clip('f_grass',.5,1.15);clip('f_grass',.35,1.3,0,0,.13)}
  if(k=='coins')for(let i=0;i<6;i++){const a=t+.15+i*.06+random()*.03,f=3100+random()*1900;for(const[m,v]of[[1,.05],[1.51,.03],[2.32,.018]]){const o=ac.createOscillator(),g=G(0);o.frequency.value=f*m;env(g.gain,a,[[0,0],[.002,v],[.05,v*.35],[.24,0]]);o.connect(g).connect(fx);o.start(a);o.stop(a+.26)}}}

/* ---- beds that never stop: two copies overlap so there is no seam */
const beds={};function bed(k,v,rate=1){let b=beds[k];const B=buf[k];if(!b){if(v<.004||!B)return;b=beds[k]={g:G(0),v:0,next:0};b.g.connect(amb)}b.v=v;b.g.gain.setTargetAtTime(v,ac.currentTime,.9);if(v<.004){return}const X=min(3,B.duration*.3),t=ac.currentTime;if(t>b.next-.4){const at=max(t+.02,b.next),off=b.next?0:random()*B.duration*.6,s=ac.createBufferSource(),g=G(0),d=(B.duration-off)/rate;s.buffer=B;s.playbackRate.value=rate;g.gain.setValueAtTime(1e-4,at);g.gain.linearRampToValueAtTime(1,at+X);g.gain.setValueAtTime(1,at+d-X);g.gain.linearRampToValueAtTime(1e-4,at+d);s.connect(g).connect(b.g);s.start(at,off);s.stop(at+d);b.next=at+d-X}}

/* ---- the world around the rider, called every frame with what is there
 e: day 0..1, night 0..1, reg, water dist river, sea dist, town dist, camp, fire dist, speed, high, dawn */
let ambT=0,callT=4,roost=0;export function world_(dt,e){if(!ac||!man)return;const N=e.night,D=1-N,R=e.reg,calm=1-.35*sm(6,13,e.speed);ambT-=dt;if(ambT<0){ambT=.3;const lush={home:1,gold:.9,lakes:1,moor:.65,pines:.45,strand:.3,canyon:.12,dunes:.04,peaks:.03}[R]??.5;bed('birds',.36*lush*D*calm);bed('forest',({pines:.85,gold:.5,home:.12}[R]||0)*(D*.7+.3)*calm);bed('wind',({peaks:.5,moor:.75,dunes:.65,canyon:.6,strand:.4,home:.30,lakes:.30,gold:.34,pines:.36}[R]??.3)+.65*sm(6,14,e.speed),1+.10*sm(6,14,e.speed));bed('gale',({peaks:.46,dunes:.13,moor:.10}[R]||0)*(.6+.4*sin(e.t*.07)**2));bed('river',1.3*sm(34,2,e.river));bed('sea',.95*sm(230,18,e.sea));bed('night',({peaks:0,dunes:.5,canyon:.7,strand:.5}[R]??1)*1.15*N*calm);bed('fire',1.0*sm(24,3,e.fire));bed('folk',(e.camp?.20:.42)*sm(46,9,e.town)*(D*.85+.15))}
  // single voices, here and there
  callT-=dt;if(callT<0){callT=(N>.5?7:4.5)+random()*9;const p=random()*1.8-.9,f=.15+random()*.55,g=lerp(.32,.11,f),x=random();if(N>.6){if(x<.62&&!['dunes','strand'].includes(R))clip('owl',g*1.1,.96+random()*.08,p,f,0,.5);else if(['canyon','dunes','moor','home'].includes(R)&&x>.86)clip('coyote',g*.7,1,p,.6,0,.9);else if(R=='pines')clip('creak',g,1,p,f,0,.3)}
    else{if(R=='pines'||R=='peaks')clip(x<.45?'raven':x<.7&&R=='pines'?'pecker':x<.9&&R=='pines'?'creak':'raven',g*(R=='peaks'?.6:.9),.95+random()*.1,p,f,0,.6);else if(['home','gold','lakes','moor'].includes(R))clip('bird',g,.94+random()*.12,p,f*.8,0,.25);else if(R=='canyon'&&x<.5)clip('raven',g*.7,.95,p,.6,0,.9)}
    if(e.town<60&&!e.camp&&random()<.4)clip(random()<.72?'dog':'cat',.10,.95+random()*.1,p,.6,.8+random()*2,.3)}
  if(e.dawn&&e.town<140&&!roost){roost=1;clip('rooster',.22*sm(140,20,e.town),1,.4,.35,1,.5);clip('rooster',.10,1.08,-.6,.6,5.5,.5)}if(!e.dawn)roost=0;music(dt,e)}

/* ---- the score: one piece at a time, with quiet in between */
const TR={meadow:1,road:1,night:1,market:1,high:1};let cur=null,want='',wantT=0,rest=1.2,run=0,lastP='';const urls={};
function hush(){if(cur){const c=cur;cur=null;c.g.gain.cancelScheduledValues(ac.currentTime);c.g.gain.setTargetAtTime(0,ac.currentTime,.9);setTimeout(()=>{c.el.pause();c.el.removeAttribute('src')},4500)}}
async function play(n){if(cur&&cur.n==n)return;hush();const me=cur={n,g:G(0),t:0,el:new Audio()};lastP=n;try{urls[n]??=URL.createObjectURL(new Blob([await get(`m_${n}.mp3`)],{type:'audio/mpeg'}));if(cur!==me)return;const el=me.el;el.src=urls[n];el.preload='auto';ac.createMediaElementSource(el).connect(me.g).connect(mus);el.onended=()=>{if(cur===me){cur=null;rest=22+random()*26}};await el.play();me.g.gain.setValueAtTime(1e-4,ac.currentTime);me.g.gain.linearRampToValueAtTime(1,ac.currentTime+1.2)}catch(e){if(cur===me){cur=null;rest=6}}}
function music(dt,e){if(!cfg.m||ac.state!='running')return;const t=ac.currentTime;mus.gain.setTargetAtTime(mv()*(t<duckT?.22:1),t,.35);run=clamp(run+(e.speed>7?dt:-dt*.8),0,14);
  const w=e.town<52&&!e.camp?'market':e.night>.55?'night':run>7?'road':['peaks','dunes','canyon','pines'].includes(e.reg)?'high':'meadow';if(w!=want){want=w;wantT=0}wantT+=dt;
  if(cur){cur.t+=dt;const c=cur.n,strong=w=='market'||w=='night'||c=='market'||c=='night'&&e.night<.2;if(c!=w&&((strong&&wantT>5&&cur.t>14)||(w=='road'&&wantT>4&&cur.t>45)||(c=='road'&&wantT>20&&cur.t>50))){hush();rest=2.6}}
  else{rest-=dt*(w=='market'||w=='road'?2:1);if(rest<0&&wantT>1){rest=9;play(w==lastP&&w=='meadow'&&random()<.4?'high':w)}}}
export const debug=()=>({ctx:ac?.state,beds:Object.fromEntries(Object.entries(beds).map(([k,b])=>[k,+b.v.toFixed(2)])),track:cur?.n,time:cur?.el.currentTime,loaded:Object.keys(buf).length,cfg,want,rest});
export const _test={get ac(){return ac},get mast(){return mast},clip,load,man:()=>man};
