import {Duo,newDuo} from '../src/duo.js';import {seedRandom} from '../src/sim.js';
for(const st of [1,3,7,12,16]){seedRandom(st);const sv=newDuo({diet:'herb'},{diet:'carn'});sv.stage=st;const w=new Duo(sv);const c={};const t0=Date.now();
for(let i=0;i<60*120;i++){w.step(1/60,[0,1].map(j=>({mx:Math.cos(i/90+j*2),my:Math.sin(i/140+j),ax:1,ay:0,fire:i%30==0,auto:true,dash:i%200==0})));for(const e of w.ev)c[e.t+e.pi]=(c[e.t+e.pi]||0)+1;w.ev.length=0;if(w.extinct){c.ext=i;break}if(!isFinite(w.p.x))throw 'nan'}
const P=w.pack();console.log(st,Date.now()-t0+'ms',P.growth.toFixed(2),P.duo.map(d=>d.diet+d.dna),w.food.length,w.mobs.length,w.kin.length,JSON.stringify(Object.fromEntries(Object.entries(c).filter(([k])=>/kill|bubb|freed|reborn|eat|yuck|ext/.test(k)))))}
