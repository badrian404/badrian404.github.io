// Looking after a horse: food, water, a clean coat. And the saddles.
import * as THREE from 'three';
const {sin,cos,abs,min,max,PI,hypot,floor}=Math,clamp=(x,a,b)=>max(a,min(b,x)),lerp=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
export const CARE={f:'Food',w:'Water',c:'Clean'};
export const care=o=>{o.f??=82;o.w??=76;o.c??=68;return o};
// one horse, dt seconds. q: with (travels with you), ridden, gallop, hot, off (road), graze, drink, wash, soft (felt saddle)
export function tick(o,dt,q){care(o);if(!q.with){for(const k in CARE)o[k]=min(100,o[k]+dt*.35);return}const s=(q.ridden?1:.55)*(q.soft?.65:1);
  o.f=clamp(o.f-dt*.100*s*(q.gallop?1.5:1)+(q.graze?dt*(o.f<85?1.5:.2):0),0,100);
  o.w=clamp(o.w-dt*.135*s*(q.gallop?1.6:1)*(q.hot?1.5:1)+(q.drink?dt*14:0),0,100);
  if(q.wash)o.c=o.c<80?min(80,o.c+dt*9):o.c;else o.c=max(0,o.c-dt*s*(q.moving?(q.gallop?.24:.10)*(q.off?1.35:.7)*(q.wet?2.2:1):.012))}
// how fit it is: hungry or thirsty horses tire, nothing worse than that
export const fit=o=>{const a=min(o.f??82,o.w??76);return lerp(.45,1,sm(0,30,a))};
export const shine=o=>lerp(.55,1.12,sm(15,95,o.c??68));
export const lacks=o=>{const L=[];if((o.w??76)<28)L.push('w');if((o.f??82)<28)L.push('f');if((o.c??68)<25)L.push('c');return L};

/* ---------------------------------------------------------------- saddles */
export const SADDLES={
 plain:{n:'Plain saddle',cost:25,at:'any',t:'Carries half as much again.',c:'#94683f',d:'#5f3f25',b:['#6b7f86','#e4d8bd','#4d5f66']},
 trail:{n:'Trail saddle',cost:40,at:'village',t:'Tires a tenth less.',c:'#7a4526',d:'#4e2a17',b:['#7d2f2a','#d9c39a','#2f4a55']},
 pack:{n:'Pack saddle',cost:60,at:'village',t:'Carries twice as much.',c:'#8a5a34',d:'#543318',b:['#55653a','#c9b98c','#55653a']},
 mountain:{n:'Mountain saddle',cost:110,at:'village',t:'Quicker uphill and in snow.',c:'#5a3a28',d:'#36221a',b:['#ece4d2','#ece4d2','#ddd2bc']},
 racing:{n:'Racing saddle',cost:90,at:'town',t:'Runs a little faster.',c:'#2a2624',d:'#151313',b:['#f1efe8','#b3322c','#f1efe8']},
 parade:{n:'Parade saddle',cost:180,at:'town',t:'Deliveries pay a tenth more.',c:'#7c1f2b',d:'#4a1019',b:['#27325f','#d8ab45','#27325f'],g:'#d8ab45'},
 felt:{n:'Felt saddle',cost:70,at:'camp',t:'Soft and light. Stays fed, watered and clean for longer.',c:'#b5653a',d:'#7d3f26',b:['#b5653a','#ead9b0','#2f6a6a']},
 moon:{n:'Moonlit saddle',cost:150,at:'camp',t:'Predators keep their distance.',c:'#3c4668',d:'#232a45',b:['#5a6796','#cfe0ff','#5a6796'],g:'#bcd4ff',glow:1}};

// the hide under the saddle, measured once per horse body: distance from the middle of the barrel, by place along the back and angle from the top
const X0=-.46,X1=.46,NX=24,NA=25;
export function hide(g){const u=g.userData;if(u.hide)return u.hide;const P=g.attributes.position,I=g.index,T=[];let top=0,lo=9;for(let i=0;i<P.count;i++)if(abs(P.getX(i))<.12&&abs(P.getZ(i))<.05){top=max(top,P.getY(i))}for(let i=0;i<P.count;i++)if(abs(P.getX(i)+.02)<.10&&P.getY(i)>top*.30&&abs(P.getZ(i))<.05)lo=min(lo,P.getY(i));const cy=(top+lo)/2+.03;
  const v=(i)=>[P.getX(i),P.getY(i),P.getZ(i)];for(let t=0;t<I.count;t+=3){const a=v(I.getX(t)),b=v(I.getX(t+1)),c=v(I.getX(t+2));if(max(a[0],b[0],c[0])<X0-.02||min(a[0],b[0],c[0])>X1+.02||max(a[1],b[1],c[1])<lo-.1||max(a[2],b[2],c[2])<-.01)continue;T.push([a,b,c,min(a[0],b[0],c[0]),max(a[0],b[0],c[0])])}
  const G=new Float32Array(NX*NA);for(let i=0;i<NX;i++){const x=lerp(X0,X1,i/(NX-1)),S=[];for(const[a,b,c,m,M]of T)if(m<=x&&M>=x){const e=[];for(const[p,q]of[[a,b],[b,c],[c,a]])if((p[0]-x)*(q[0]-x)<=0&&p[0]!=q[0]){const k=(x-p[0])/(q[0]-p[0]);e.push([lerp(p[1],q[1],k)-cy,lerp(p[2],q[2],k)])}if(e.length>1)S.push(e)}
    for(let j=0;j<NA;j++){const t=min(j/(NA-1)*PI,PI-.001)+.0005,dy=cos(t),dz=sin(t);let r=0;for(const[p,q]of S){const ex=q[0]-p[0],ez=q[1]-p[1],D=dy*ez-dz*ex;if(abs(D)<1e-9)continue;const s=(p[0]*ez-p[1]*ex)/D,k=(p[0]*dz-p[1]*dy)/D;if(s>0&&k>=-.02&&k<=1.02&&s<.62)r=max(r,s)}G[i*NA+j]=r||(i?G[(i-1)*NA+j]:.3)}}
  // leather bridges small hollows
  for(let n=0;n<3;n++){const o=G.slice();for(let i=0;i<NX;i++)for(let j=0;j<NA;j++){const a=o[max(0,i-1)*NA+j],b=o[min(NX-1,i+1)*NA+j],c=o[i*NA+abs(j-1)],d=o[i*NA+min(NA-1,j+1)],m=(a+b+c+d)/4;G[i*NA+j]=max(o[i*NA+j]*.5+m*.5,o[i*NA+j]-.004)}}
  const at=(x,a)=>{const i=clamp((x-X0)/(X1-X0),0,1)*(NX-1),j=clamp(abs(a)/PI,0,1)*(NA-1),i0=min(NX-2,floor(i)),j0=min(NA-2,floor(j)),u=i-i0,w=j-j0;return lerp(lerp(G[i0*NA+j0],G[(i0+1)*NA+j0],u),lerp(G[i0*NA+j0+1],G[(i0+1)*NA+j0+1],u),w)};
  return u.hide={cy,at,p:(x,a,o=0)=>{const r=at(x,a)+o;return[x,cy+r*cos(a),r*sin(a)]}}}

const col=(()=>{const m={};return h=>m[h]??=new THREE.Color(h)})();
class Mk{constructor(){this.P=[];this.C=[];this.I=[]}
  grid(nu,nv,f,c){const o=this.P.length/3;for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const p=f(i/nu,j/nv);this.P.push(...p);const k=c(i/nu,j/nv,p);this.C.push(k.r,k.g,k.b)}for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=o+i*(nv+1)+j,b=a+1,d=a+nv+1,e=d+1;this.I.push(a,d,b,b,d,e)}}
  tube(L,r,c,n=8){this.grid(L.length-1,n,(u,v)=>{const i=Math.round(u*(L.length-1)),p=L[i],a=L[max(0,i-1)],b=L[min(L.length-1,i+1)],d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=hypot(...d)||1,t=d.map(q=>q/l),up=abs(t[1])<.9?[0,1,0]:[1,0,0],s=[t[1]*up[2]-t[2]*up[1],t[2]*up[0]-t[0]*up[2],t[0]*up[1]-t[1]*up[0]],m=hypot(...s),S=s.map(q=>q/m),U=[S[1]*t[2]-S[2]*t[1],S[2]*t[0]-S[0]*t[2],S[0]*t[1]-S[1]*t[0]],R=(i==0||i==L.length-1)?(typeof r=='function'?r(i/(L.length-1))*.55:r*.55):typeof r=='function'?r(i/(L.length-1)):r,w=v*PI*2;return[0,1,2].map(k=>p[k]+R*(S[k]*cos(w)+U[k]*sin(w)))},()=>c)}
  ball(p,r,c,sy=1){this.grid(8,12,(u,v)=>[p[0]+r*sin(u*PI)*cos(v*PI*2),p[1]+r*sy*cos(u*PI),p[2]+r*sin(u*PI)*sin(v*PI*2)],()=>c)}
  out(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(this.C,3));g.setIndex(this.I);g.computeVertexNormals();return g}}
const NS=(x,y)=>{const s=sin(x*127.1+y*311.7)*43758.5;return s-floor(s)};
const shade=(h,k)=>{const c=col(h);return new THREE.Color(c.r*k,c.g*k,c.b*k)};
let mats=null;
// everything is laid on the measured hide: x along the back, a the angle down the side
export function saddle(h,id){const D=SADDLES[id],H=hide(h.mesh.geometry),B=new Mk(),L=new Mk(),M=new Mk(),race=id=='racing',felt=id=='felt',fur=id=='mountain',pk=id=='pack';mats??={cloth:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,side:THREE.DoubleSide}),leather:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.46,side:THREE.DoubleSide}),metal:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.28,metalness:.85,side:THREE.DoubleSide}),glow:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.3,emissive:'#9fc0ff',emissiveIntensity:.9,side:THREE.DoubleSide})};
  // blanket or numnah
  const bx0=race?-.20:-.31,bx1=race?.33:.36,am=(race?.92:id=='parade'?1.42:felt?1.30:1.18),cx=(bx0+bx1)/2,hx=(bx1-bx0)/2;
  B.grid(30,54,(u,v)=>{const e=v*2-1,s=u*2-1,rc=1-.10*sm(.72,1,abs(e))**2,x=cx+hx*s*rc,a=am*e*(1-.05*sm(.7,1,abs(s))**2),edge=max(abs(s),abs(e)),t=(fur?.030:felt?.016:.011)*Math.sqrt(max(0,1-sm(.955,1,edge)*.96))+(fur?.010*NS(floor(u*30),floor(v*54)):0);return H.p(x,a,t+.002)},(u,v,p)=>{const e=abs(v*2-1),s=abs(u*2-1),k=.90+.18*NS(floor(u*30)*3.1,floor(v*54)*1.7);if(fur)return shade(D.b[0],k*.98);if(s>.93||e>.955)return shade(id=='trail'||pk?'#3a2618':D.b[1],k);
    if(id=='trail'){const q=(e*9.2)%1;return shade(e>.50&&q<.34?D.b[1]:e>.50&&q<.62?D.b[2]:D.b[0],k)}if(felt){const q=abs(((u*6)%1)-.5)+abs(((e*7)%1)-.5);return shade(e>.42?(q<.24?D.b[1]:q<.40?D.b[2]:D.b[0]):D.b[0],k)}if(id=='parade'||id=='moon'){const q=hypot(((u*7)%1)-.5,((e*8)%1)-.5);return shade(e>.36&&q<(id=='moon'?.13:.17)?D.b[1]:D.b[0],k)}if(race)return shade(e>.80?D.b[1]:D.b[0],k);return shade(e>.55&&(e*8)%1<.3?D.b[1]:D.b[0],k)});
  // side skirts and flaps
  const fl=race?{x0:-.10,x1:.27,a:1.02}:{x0:-.24,x1:.27,a:.88};for(const S of[-1,1]){if(!felt)L.grid(18,20,(u,v)=>{const e=v,w=race?lerp(.42,1,sm(0,.6,e)):1-.16*sm(.55,1,e)**2,x=lerp(fl.x0,fl.x1,.5+(u-.5)*w)+(race?.075*sm(.25,.9,e):0),a=lerp(.10,fl.a,e*(1-.12*(2*u-1)**4)),k=max(abs(u*2-1),e);return H.p(x,S*a,.016+(fur?.018:0)+.010*Math.sqrt(max(0,1-sm(.93,1,k))))},(u,v)=>shade(max(abs(u*2-1),v)>.93?D.d:D.c,.90+.2*NS(u*18,v*20+S)));
    // fender: the broad strap behind the rider's leg, down to the stirrup
    if(!race&&!felt)L.grid(8,20,(u,v)=>{const w=lerp(.046,.030,sm(.55,1,v))*(1+.35*sin(v*PI)),x=.105+(u-.5)*2*w,a=lerp(.45,1.55,v);return H.p(x,S*a,.030+(fur?.018:0)+.007*(1-(2*u-1)**2))},(u,v)=>shade(abs(u*2-1)>.8?D.d:D.c,1.05))}
  // the seat: low in the middle, rising to the pommel and the cantle
  const sx0=race?-.17:-.215,sx1=race?.20:.235,cant=race?.035:felt?.045:pk?.075:id=='parade'?.135:.112,pom=race?.034:felt?.052:pk?.085:.082,base=felt?.030:race?.024:.030+(fur?.012:0),wid=race?.44:felt?.95:.66;const T=u=>base+cant*sm(.36,.05,u)**1.25+pom*sm(.68,.95,u)**1.3;
  L.grid(34,28,(u,v)=>{const s=v*2-1,end=Math.sqrt(max(0,1-max(0,abs(u*2-1)-.86)**2/.0196)),x=lerp(sx0,sx1,u)-(u<.2?.05*sm(.2,0,u)*(1-s*s):0),nar=lerp(1,.62,sm(.45,1,u))*lerp(.62,1,end),a=s*wid*nar,t=T(u)*(1-abs(s)**(u<.3?3.2:2.2))**.8*end+.026*(1-s**8)+(fur?.014:0);return H.p(x,a,t)},(u,v)=>{const s=abs(v*2-1);if(felt)return shade(s>.86||(s*7)%1<.12?D.b[1]:D.c,.9+.2*NS(u*34,v*28));if(D.g&&(u<.075||u>.935))return shade(D.g,1);return shade(s>.9?D.d:u>.26&&u<.74&&s<.62?D.c:D.d,(u>.26&&u<.74?1.12:1.25)*(.93+.14*NS(u*34,v*28)))});
  const top=(x,o)=>H.p(x,0,o),mt=D.g?col(D.g):col('#b9bcc0');
  // horn, pommel jewel, handles
  if(id=='trail'||fur){const a=top(.215,.105+(fur?.012:0)),b=top(.243,.175+(fur?.012:0));L.tube([a,[lerp(a[0],b[0],.5),lerp(a[1],b[1],.55),0],b],.0165,shade(D.d,1.2));L.ball([b[0]+.004,b[1]+.006,0],.031,shade(D.d,1.35),.42)}
  if(id=='moon'){const a=top(.225,.125),R=.040,q=[];for(let i=0;i<=14;i++){const t=-1.9+3.8*i/14;q.push([a[0]-.0+R*cos(t+PI)*.95,a[1]+.022+R*sin(t+PI),0])}M.tube(q,t=>.0035+.0105*sin(t*PI),col('#e8f1ff'))}
  if(id=='parade'){const a=top(.222,.118);M.ball(a,.026,col(D.g));for(const S of[-1,1])for(let i=0;i<9;i++){const x=lerp(bx0+.03,bx1-.05,i/8),p=H.p(x,S*am*.985,.018);M.ball(p,.0085,col(D.g));L.tube([p,[p[0],p[1]-.030,p[2]+S*.004],[p[0],p[1]-.062,p[2]+S*.006]],t=>.0045+.0075*t,shade(D.c,1.35),6)}}
  if(pk){for(const x of[-.20,.20])for(const S of[-1,1]){const a=H.p(x,S*.42,.030),b=[x,H.p(x,0,0)[1]+.155,-S*.045];L.tube([a,[x,lerp(a[1],b[1],.5),lerp(a[2],b[2],.5)],b],.014,shade('#b98a55',1))}for(const S of[-1,1])L.tube([-.25,-.1,.05,.25].map(x=>H.p(x,S*.34,.052)),.012,shade('#a87b4a',1))}
  if(fur||id=='trail'){// a rolled blanket behind the seat, tied with two straps
    const x=-.285,R=.050,q=[];for(let i=0;i<=16;i++){const a=lerp(-.74,.74,i/16);q.push(H.p(x,a,R+.018+(fur?.018:0)))}(fur?B:B).tube(q,R,shade(fur?'#6a4a3a':'#8a7a55',1),12);for(const S of[-1,1])for(const e of[.30,.32,.34]){const o=H.p(x,S*e,R+.018+(fur?.018:0)),n=[0,cos(e),S*sin(e)],r=[];for(let i=0;i<=14;i++){const t=i/14*PI*2;r.push([o[0]+(R+.003)*cos(t),o[1]+(R+.003)*sin(t)*n[1],o[2]+(R+.003)*sin(t)*n[2]])}L.tube(r,.0045,shade(D.d,1),5)}}
  // girth, buckles, and the latigo
  const gx=race?.13:.17;L.grid(4,60,(u,v)=>{const a=lerp(.80,2*PI-.80,v),b=a>PI?a-2*PI:a;return H.p(gx+(u-.5)*(race?.075:.085),b,.007+.005*(1-(2*u-1)**2))},(u,v)=>shade(fur?'#cfc3aa':D.d,(v*46)%1<.5?1.05:.92));for(const S of[-1,1]){const p=H.p(gx,S*(race?1.08:.98),.030+(fur?.016:0)),r=[];for(let i=0;i<=12;i++){const t=i/12*PI*2;r.push([p[0]+.027*cos(t),p[1]+.027*sin(t),p[2]])}M.tube(r,.0045,mt,6)}
  const G=new THREE.Group(),rx=h.rest.root,add=(k,m)=>{if(!k.I.length)return;const o=new THREE.Mesh(k.out(),m);o.geometry.userData.own=1;o.castShadow=o.receiveShadow=true;G.add(o)};add(B,mats.cloth);add(L,mats.leather);add(M,D.glow?mats.glow:mats.metal);G.position.set(-rx.x,-rx.y,-rx.z);
  // stirrups follow the rider's feet; on their own they hang
  const leather=new THREE.CylinderGeometry(.5,.5,1,6),ig=new Mk(),iron=[];if(!race&&id!='parade')for(let i=0;i<=20;i++){const t=-.9+(PI+1.8)*i/20;iron.push([0,-.012+.066*sin(t)-.02,.058*cos(t)])}else for(let i=0;i<=20;i++){const t=-.6+(PI+1.2)*i/20;iron.push([0,-.01+.062*sin(t)-.018,.052*cos(t)])}ig.tube(iron,race||D.g?.0055:.010,race||D.g?mt:shade(D.d,1.5),7);ig.grid(2,2,(u,v)=>[(u-.5)*.055,-.088+.0*v,(v-.5)*.088],()=>race||D.g?mt:shade(D.d,1.2));const igG=ig.out();igG.userData.own=1;leather.userData.own=1;leather.setAttribute('color',new THREE.Float32BufferAttribute(new Array(leather.attributes.position.count*3).fill(0).map((_,i)=>col(D.d).toArray()[i%3]),3));
  if(!pk||1)G.st=[-1,1].map(S=>{const o=new THREE.Mesh(igG,race||D.g?mats.metal:mats.leather),t=new THREE.Mesh(leather,mats.leather),a=race?.62:felt?.70:1.48,p=H.p(race?.06:.105,S*a,.026+(fur?.018:0));o.castShadow=t.castShadow=true;G.add(o,t);return{o,t,S,p:new THREE.Vector3(...p),rest:new THREE.Vector3(p[0],p[1]-(race?.36:felt?.42:.10),H.p(.1,1.5,.05)[2]*S)}});
  G.lift=T(.5)+.026-.010+(fur?.014:0);G.sid=id;return G}
const V=new THREE.Vector3(),UP=new THREE.Vector3(0,-1,0),DV=new THREE.Vector3();
export function stirrups(G,person,root){if(!G.st)return;for(const s of G.st){const off=!!person?.side&&s.S>0;s.o.visible=s.t.visible=!off;if(off)continue;const to=s.at??=s.rest.clone();if(person){const f=person.b[s.S<0?'footL':'footR'];f.updateWorldMatrix(true,false);G.updateWorldMatrix(true,false);V.set(.055,-.045,0).applyMatrix4(f.matrixWorld);G.worldToLocal(V);V.y+=.082;to.lerp(V,1)}else to.lerp(s.rest,.15);s.o.position.copy(to);DV.copy(to).sub(s.p);DV.y+=.05;const l=max(.02,DV.length());s.t.position.copy(s.p).addScaledVector(DV,.5);s.t.scale.set(.011,l,.030);DV.normalize();s.t.quaternion.setFromUnitVectors(UP,DV);s.o.rotation.set(0,0,0)}}
