// What your hands feel. Many small pulses are mixed into one signal per controller, because a controller can only play one effect at a time.
const{min,max,abs,sin,PI,random}=Math,clamp=(x,a,b)=>max(a,min(b,x)),lerp=(a,b,t)=>a+(b-a)*t;
export const opt={vib:80,look:50,inv:0,lab:'',air:''};try{Object.assign(opt,JSON.parse(localStorage.getItem('willowmere-options')||'{}'))}catch{}
export const keepOpt=()=>{try{localStorage.setItem('willowmere-options',JSON.stringify(opt))}catch{}};
// [deep motor, fine motor, milliseconds, start after, shape]
const E={
 takeoff:[[.35,.5,110,0,'hit']],land:[[1,.7,230,0,'hit']],land2:[[.55,.35,150,0,'hit']],stomp:[[.95,.6,200,0,'hit']],kick:[[.5,.95,140,0,'hit'],[.55,.2,160,110,'hit']],
 hop:[[.10,.34,70,0,'hit']],drop:[[.42,.34,110,0,'hit']],swish:[[.08,.34,170,0,'swell']],whip:[[.80,1,70,0,'hit'],[.25,.35,120,75,'hit']],
 rise:[[.12,.32,520,0,'swell']],rear:[[1,.55,260,0,'hit']],mount:[[.38,.18,120,0,'hit'],[.18,.12,90,190,'hit']],
 bite:[[1,1,170,0,'hit'],[.6,.8,320,150,'buzz']],growl:[[.22,.55,900,0,'buzz']],tense:[[0,.42,70,0,'hit'],[0,.30,60,130,'hit']],spent:[[.55,.1,420,0,'swell'],[.4,.1,480,620,'swell']],
 brush:[[.03,.34,360,0,'swell']],pat:[[.10,.24,130,60,'swell'],[.10,.24,130,420,'swell'],[.08,.20,130,780,'swell']],chew:[...Array(6)].map((_,i)=>[0,.24,55,450+i*260,'hit']),gulp:[...Array(6)].map((_,i)=>[.15,.10,150,350+i*640,'swell']),
 chink:[[.75,.9,80,0,'hit'],[.2,.4,60,80,'hit']],
 splash:[[.55,.75,420,0,'buzz']],load:[[.5,.2,120,0,'hit'],[.4,.15,120,240,'hit']],pick:[[0,.30,50,0,'hit'],[0,.24,50,130,'hit']],coins:[...Array(5)].map((_,i)=>[0,.32,35,140+i*62,'hit']),
 done:[[.35,.45,110,0,'hit'],[.35,.45,110,170,'hit'],[.65,.7,420,340,'swell']],friend:[[.35,.12,110,0,'hit'],[.55,.2,150,190,'hit'],[.35,.12,110,820,'hit'],[.55,.2,150,1010,'hit'],[.4,.5,700,1500,'swell']],grow:[[.3,.4,600,0,'swell'],[.6,.7,500,600,'swell']],
 won:[[.3,.4,120,0,'hit'],[.5,.6,300,180,'swell']],duo:[[1,1,320,0,'hit'],[.5,.8,700,200,'swell']],rattle:[...Array(4)].map((_,i)=>[0,.5,45,i*75,'hit']),beat:[[.30,.06,90,0,'hit'],[.42,.08,120,170,'hit']],fear:[[.45,.16,90,0,'hit'],[.62,.2,120,160,'hit']],tick:[[0,.16,22,0,'hit']],tap:[[0,.30,40,0,'hit']]};
// on phones only the big moments, never every hoofbeat
const PH={whip:30,drop:12,land:35,stomp:35,kick:35,rear:40,bite:[70,40,70],growl:[25,40,25,40,25],done:[25,60,25,60,70],friend:[30,90,50],duo:[60,40,90],load:25,brush:12,pat:12,splash:30};
// how the ground answers a hoof: deep, fine, length
const GR={grass:[1,.8,1],dirt:[1.05,1,1],stone:[.85,1.8,.7],gravel:[.9,1.5,.9],snow:[.7,.28,1.5],sand:[.75,.32,1.5],water:[.65,.95,1.7]};
export class Rumble{
  constructor(padOf,phoneOf,allOf){this.padOf=padOf;this.allOf=allOf||(i=>[padOf(i)]);this.got={};this.phoneOf=phoneOf;this.P=[[],[]];this.c=[[0,0],[0,0]];this.s=[{t:0,s:0,w:0,on:0},{t:0,s:0,w:0,on:0}];this.now=0;this.log=null;this.log2=book}
  add(i,s,w,ms,delay=0,shape='hit'){if(!(s>=0&&w>=0&&ms>0))return;if(this.P[i].length<48)this.P[i].push({t0:this.now+delay/1000,d:ms/1000,s,w,shape})}
  ev(i,k,g=1){const L=E[k];if(!L)return;this.log?.push([+this.now.toFixed(3),i,k]);for(const[s,w,d,at,sh]of L)this.add(i,s*g,w*g,d,at,sh);if(PH[k]&&opt.vib>0&&this.phoneOf(i))try{navigator.vibrate?.(PH[k])}catch{}}
  // one hoof of the horse you sit on. v: speed, f: size factor, front: a foreleg, second: the later one of the pair (it carries more)
  hoof(i,{v,f=1,kg=500,surf='grass',front,second,load=0}){const G=GR[surf]||GR.grass,u=v/f,run=clamp((u-5)/5.5,0,1),trot=clamp((u-1.9)/1.6,0,1),m=Math.pow(kg/500,.35)*(1+load*.15);let s=lerp(.05,.20,trot),w=lerp(.13,.17,trot),d=lerp(42,48,trot);if(u>5)s=lerp(.24,.58,run),w=lerp(.17,.28,run),d=lerp(50,64,run);const k=(front?1:.68)*(second?1.1:.86)*m;this.log?.push([+this.now.toFixed(3),i,'hoof',surf,+(s*k*G[0]).toFixed(2),front]);this.add(i,s*k*G[0],w*k*G[1],d*G[2])}
  // your own boots: only a light tap
  step(i,v,surf){const G=GR[surf]||GR.grass,r=clamp((v-1.8)/2,0,1);this.log?.push([+this.now.toFixed(3),i,'step',surf]);this.add(i,lerp(.03,.16,r)*G[0],lerp(.15,.24,r)*G[1],lerp(38,52,r)*G[2])}
  level(i,s,w){this.c[i][0]=s;this.c[i][1]=w}
  mix(i){let a=1-this.c[i][0],b=1-this.c[i][1],n=0;const L=this.P[i];for(let j=L.length-1;j>=0;j--){const p=L[j],t=(this.now-p.t0)/p.d;if(t>=1){L.splice(j,1);continue}if(t<0)continue;n++;const e=p.shape=='swell'?sin(PI*t)**.8:p.shape=='buzz'?(1-t*t)*(.45+.55*((this.now*31|0)%2))*(.8+.2*random()):(t<.45?1:(1-(t-.45)/.55)**1.5);a*=1-clamp(p.s*e,0,1);b*=1-clamp(p.w*e,0,1)}return[1-a,1-b]}
  // Controllers on Bluetooth choke on constant updates, so each beat is sent once with its own length, and long effects are only refreshed when they change.
  tick(dt){this.now+=dt;for(const i of[0,1]){const q=this.s[i],V=opt.vib/80;let[s,w]=this.mix(i);s=min(1,s*V);w=min(1,w*V);if(s<.015)s=0;if(w<.015)w=0;q.t-=dt;const g=this.padOf(i);if(!g){q.until=0;q.st='';continue}if(wireless(g)){this.steady(i,q,s,w,g);continue}const left=(q.until||0)-this.now,live=left>0;if(!s&&!w){if(live&&left>.12&&q.t<=0){q.t=.05;q.until=0;q.s=q.w=0;this.out(i,0,0,20)}if(!live)q.s=q.w=0;continue}
      const rise=max(s-(live?q.s:0),w-(live?q.w:0))>.06,change=max(abs(s-q.s),abs(w-q.w))>.14;if((rise&&q.t<=0)||(q.t<=-.06&&(left<.03||change))){let d=.06;for(const p of this.P[i]){const t=this.now-p.t0;if(t>=0)d=max(d,min(p.shape=='hit'?p.d-t:.22,.32))}if(this.c[i][0]||this.c[i][1])d=max(d,.2);q.t=.04;q.s=s;q.w=w;q.until=this.now+d;this.sent=(this.sent||0)+1;this.out(i,s,w,Math.round(d*1000))}}}
  // Bluetooth, two rules learned from a real Xbox controller: too many messages choke it, and once its motors have been
  // told to stop they do not start again until it reconnects. So hoofbeats melt into one rolling rumble, and in between
  // the line is held open with a push too weak to turn a motor. Every message is replaced before it can run out.
  steady(i,q,s,w,g){const n=this.now,idle=typeof g.timestamp=='number'&&g.timestamp>0&&performance.now()-g.timestamp>6e5;
    if(!opt.vib||idle){if(q.st&&q.st!='off'){this.out(i,0,0,20);q.st='off'}return}
    if(s<.012&&w<.05)s=w=0;if(this.hold>n){s=w=.62}
    if(s||w){if(n-(q.seen??-9)>.09)q.beat=n-(q.seen??-9);q.seen=n}
    q.ps=max(s,(q.ps||0)*.97);q.pw=max(w,(q.pw||0)*.97);
    const gap=n-(q.last??-9),since=n-(q.seen??-9),send=(st,S,W,on,ms)=>{q.st=st;q.s=S;q.last=n;q.end=n+on;q.until=n+ms/1000;this.sent=(this.sent||0)+1;this.out(i,S,W,ms,st=='keep')};
    if(s||w){const S=min(1,.14+q.ps*1.05),W=q.pw>.05?min(1,.12+q.pw):0,live=q.st=='play',roll=this.hold>n||(q.beat??9)<.7||this.c[i][0]||this.c[i][1];
      if(gap>.35&&(!live||n>q.end-.15||S>q.s+.25)){let d=.2;for(const p of this.P[i])if(n>=p.t0)d=max(d,min(p.d-(n-p.t0),.9));if(roll)d=1.1;send('play',S,W,d,Math.round(d*1000)+1500)}}
    else if(since>.75)q.ps=q.pw=0;
    if(q.st=='play'&&n>q.end&&gap>.18||!q.st||q.st=='off'||q.st=='keep'&&n>q.until-1.6)send('keep',.03,.03,9,4600)}
  // to every shape the controller takes: when Steam or DS4Windows makes a copy, only one of the two may have working motors
  out(i,s,w,ms,raw){const A=this.allOf(i),K=this.link,S=raw?s:min(1,lift(s)),W_=raw?w:min(1,lift(w)),xb=K?.has(1);for(const g of A)if(g&&!(xb&&seemsAir(g)))send(g,s,w,ms,this.got,raw);if(!K?.on)return;
    for(const X of[0,1]){if(!K.has(X))continue;const P=allPads().filter(X?seemsAir:isPS),k=P.findIndex(g=>A.some(q=>q&&q.index===g.index));if(k>=0||!P.length&&!X)K.play(max(0,k),S,W_,ms,X)}}
  quiet(){this.P=[[],[]];this.c=[[0,0],[0,0]]}}
// motors do not turn below a small push, so lift the quiet end
const lift_=x=>x?.05+.95*x:0,lift=lift_;
export const book={sent:0,done:0,no:0,lost:0,open:new Map(),late(){let k=0;const n=performance.now();for(const[a,t]of this.open)if(n>t){this.open.delete(a);k++}return k}};let ticket=0;
function send(g,s,w,ms,got={},raw){const lift=raw?x=>x:lift_;const id=++ticket;book.sent++;book.open.set(id,performance.now()+ms+700);if(book.open.size>99)book.open.clear();const ok=r=>{got[g.index]=r||'complete';book.open.delete(id);/invalid|not/.test(r||'')?book.no++:book.done++},no=e=>{got[g.index]='error '+(e?.name||e);book.open.delete(id);book.no++};const a=g.vibrationActuator;if(a?.playEffect){try{a.playEffect('dual-rumble',{startDelay:0,duration:ms,strongMagnitude:min(1,lift(s)),weakMagnitude:min(1,lift(w))})?.then?.(ok,no)}catch(e){no(e)}}else{const h=g.hapticActuators?.[0];h?.pulse?.(lift(max(s,w*.7)),ms)?.then?.(ok,no)}}
// Bluetooth product numbers of Xbox controllers; over a cable they carry others
const AIR=/045e.*\b(02e0|02fd|0b05|0b13|0b20|0b21|0b22)\b/i;
export const seemsAir=g=>AIR.test(g?.id||'');
export const wireless=g=>opt.air===1||opt.air===''&&seemsAir(g);
export const canRumble=g=>!!(g?.vibrationActuator?.playEffect||g?.hapticActuators?.[0]?.pulse);
/* ---- names on the buttons */
const auto=g=>{const s=g?.id||'';return/\b0?54c\b|sony|dualsense|dualshock|playstation|ps[345] |^wireless controller/i.test(s)?(/\b0?ce6\b|\b0?df2\b|dualsense|ps5/i.test(s)?'ps5':'ps'):/\b0?57e\b|nintendo|joy-?con|switch|^pro controller/i.test(s)?'nin':'xb'};
// Steam and DS4Windows dress a PlayStation controller up as an Xbox one, so the names can also be chosen by hand
export const brand=g=>opt.lab||auto(g);
export const BTN={xb:['A','B','X','Y','LB','RB','LT','RT','View','Menu'],ps:['✕','○','□','△','L1','R1','L2','R2','Share','Options'],ps5:['✕','○','□','△','L1','R1','L2','R2','Create','Options'],nin:['B','A','Y','X','L','R','ZL','ZR','−','+']};
export const NAME={xb:'Xbox buttons',ps:'PlayStation 4 buttons',ps5:'PlayStation 5 buttons',nin:'Nintendo buttons'};
/* ---- one layout for every browser */
const off={pressed:false,value:0},on={pressed:true,value:1};
// Some browsers hand over a PlayStation controller unsorted. Two raw orders exist: the controller's own (Windows, Mac) and Linux's.
function sort(g){if(g.mapping=='standard'||!/^ps/.test(auto(g))||g.buttons.length<11)return g;const B=g.buttons,A=g.axes,lin=B.length<=13,b=i=>B[i]||off,O=lin?[0,1,3,2,4,5,6,7,8,9,11,12]:[1,2,0,3,4,5,6,7,8,9,10,11],R=O.map(b);let u=0,r=0,d=0,l=0;
  if(lin){const x=A[6]||0,y=A[7]||0;u=y<-.5;d=y>.5;l=x<-.5;r=x>.5}else{if(B.length>=18){u=b(14).pressed;d=b(15).pressed;l=b(16).pressed;r=b(17).pressed}// the D-pad as one dial: -1 is up, then clockwise in sevenths, past 1 is let go
    if(A.length>=9){const h=A[9]??A[A.length-1];if(h>=-1.01&&h<=1.01){const k=Math.round((h+1)*3.5);u=u||k==7||k<=1;r=r||k>=1&&k<=3;d=d||k>=3&&k<=5;l=l||k>=5&&k<=7}}}
  for(const q of[u,d,l,r])R.push(q?on:off);R.push(b(lin?10:12),lin?off:b(13));return{index:g.index,id:g.id,connected:g.connected,mapping:'sorted',axes:lin?[A[0],A[1],A[3],A[4]]:[A[0],A[1],A[2],A[5]??A[3]],buttons:R,vibrationActuator:g.vibrationActuator,hapticActuators:g.hapticActuators}}
/* ---- one controller that the computer shows twice, once as itself and once as an Xbox copy */
const last={},same={};export const twins=new Set();
export const isPS=g=>/^ps/.test(auto(g));
export const allPads=()=>[...(navigator.getGamepads?.()||[])].filter(g=>g&&g.connected);
export const padList=()=>{const L=allPads().filter(g=>g.axes.length>=2).map(sort);for(const i of twins)if(!L.some(g=>g.index===i)||L.length<2)twins.delete(i);return L.filter(g=>!twins.has(g.index))};
// true when another controller pressed the same button at the same moment
export function echo(g,i,now,G){const o=last[i];if(o&&o.p!==g.index&&now-o.t<.09){const h=G.find(q=>q.index===o.p);if(h&&(auto(h)=='xb')!=(auto(g)=='xb')){const k=[g.index,h.index].sort().join();if((same[k]=(same[k]||0)+1)>=4){same[k]=0;twins.add(auto(g)=='xb'?g.index:h.index)}return true}return false}last[i]={p:g.index,t:now};return false}
export const solo=()=>{for(const k in same)same[k]=0};
