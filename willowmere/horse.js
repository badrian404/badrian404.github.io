import * as THREE from 'three';
const {sin,cos,atan2,hypot,PI,min,max,abs,sqrt,acos,exp,floor}=Math, TAU=PI*2, clamp=(x,a,b)=>max(a,min(b,x)), lerp=(a,b,t)=>a+(b-a)*t, sm=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const D=PI/180;
export function decode(buf,info){
  const n=info.nv,g=new THREE.BufferGeometry();let o=0;
  const p=new Int16Array(buf,o,n*4);o+=n*8;const nn=new Int8Array(buf,o,n*4);o+=n*4;const si=new Uint8Array(buf,o,n*4);o+=n*4;const sw=new Uint8Array(buf,o,n*4);o+=n*4;const mk=new Uint8Array(buf,o,n*4);o+=n*4;const ix=new Uint16Array(buf,o,info.nt*3);
  const P=new Float32Array(n*3);for(let i=0;i<n;i++){P[i*3]=p[i*4]/32767*1.5+.4;P[i*3+1]=p[i*4+1]/32767*1.5+1.1;P[i*3+2]=p[i*4+2]/32767*1.5}
  g.setAttribute('position',new THREE.BufferAttribute(P,3));const N=new Float32Array(n*3);for(let i=0;i<n;i++)for(let k=0;k<3;k++)N[i*3+k]=nn[i*4+k]/127;g.setAttribute('normal',new THREE.BufferAttribute(N,3));
  g.setAttribute('skinIndex',new THREE.Uint8BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.Uint8BufferAttribute(sw,4,true));g.setAttribute('mask',new THREE.Uint8BufferAttribute(mk,4,true));g.setIndex(new THREE.BufferAttribute(ix,1));return g}

/* ---------- gait tables ---------- */
function spline(keys,v0,v1){ // keys [[u,x..]], hermite with end velocities
  const n=keys.length,d=keys[0].length-1,T=keys.map((k,i)=>{const r=[];for(let j=1;j<=d;j++)r.push(i==0?v0[j-1]:i==n-1?v1[j-1]:(keys[i+1][j]-keys[i-1][j])/(keys[i+1][0]-keys[i-1][0]));return r});
  return u=>{let i=0;while(i<n-2&&u>keys[i+1][0])i++;const a=keys[i],b=keys[i+1],h=b[0]-a[0],t=clamp((u-a[0])/h,0,1),t2=t*t,t3=t2*t;const r=[];for(let j=0;j<d;j++)r.push((2*t3-3*t2+1)*a[j+1]+(t3-2*t2+t)*h*T[i][j]+(3*t2-2*t3)*b[j+1]+(t3-t2)*h*T[i+1][j]);return r}}
const rot=(v,a)=>[v[0]*cos(a)-v[1]*sin(a),v[0]*sin(a)+v[1]*cos(a)];
const COR=[.066,-.12],TOE=[.104,-.095];
const fetFrom=(tx,dh,dp)=>{const a=rot(TOE,dh),b=rot(COR,dp);return[tx-a[0]-b[0],-a[1]-b[1]]};
const NS=160;
// g: stride, a (reach), b (push), lift, fold
function legTable(g,front){
  const duty=(g.a+g.b)/g.S,out=[];
  // st: stance fraction 0..1 -> toe x, hoof & pastern angles (deg)
  const press=(g.press??20)*.66;
  // heel leaves the ground from mid-stance and rolls over the toe; the fetlock sinks early and unloads smoothly
  const st=s=>{const u=clamp((s-.42)/.58,0,1),lift=u*u*(1.7-.7*u);const dh=(5*(1-sm(0,.14,s))-50*lift)*D;const sink=sin(PI*Math.pow(clamp(s/.94,0,1),.88));const dp=(press*sink*sink*(1-.35*u)+press*.42*sink*(1-u)+3*(1-s)-34*lift)*D;return{x:g.a-(g.a+g.b)*s,dh,dp}};
  const F=s=>{const q=st(s),f=fetFrom(q.x+.13,q.dh,q.dp);return[f[0],f[1],q.dh/D,q.dp/D]};
  const e=.01,sw=1-duty,k=sw/duty; const f0=F(1),f1=F(0),v0=F(1).map((x,i)=>(x-F(1-e)[i])/e*k),v1=F(e).map((x,i)=>(x-F(0)[i])/e*k);
  v0[1]=clamp(v0[1],-2,1.9);v0[2]=clamp(v0[2],-330,0);v0[3]=clamp(v0[3],-330,0);v1[1]*=.6;v1[1]=min(v1[1],-.55);
  const H=g.lift,K=front?[[.20,-g.b-.03,lerp(f0[1],H,.66),-92,-88],[.44,-.05*g.b,H,-104,-96],[.67,g.a*.80,H*.93,-58,-52],[.86,g.a+g.over,lerp(.2,H,.42),-6,-14]]
                      :[[.20,-g.b-.07,lerp(f0[1],H,.72),-98,-86],[.45,-.16*g.b,H,-88,-78],[.70,g.a*.72,H*.80,-46,-42],[.88,g.a+g.over,lerp(.2,H,.33),-6,-12]];
  const S=spline([[0,...f0],...K,[1,...f1]],v0,v1);
  const cf=u=>{const r=sm(0,.40,u)*(1-sm(.42,.90,u));return g.fold*r};
  for(let i=0;i<NS;i++){const p=i/NS;let r;if(p<duty){const s=p/duty;r=[...F(s),front?sm(.78,1,s)*9:0]}else{const u=(p-duty)/sw;r=[...S(u),front?9*(1-sm(0,.2,u))+cf(u):0]}out.push(r)}
  // light smoothing of everything but the planted stance
  return{t:out,duty}}
const mk=o=>{const f=legTable({...o.f,S:o.S},true),h=legTable({...o.h,S:o.S},false);return{...o,F:f,H:h}};
// phases: touchdown of LH,RH,LF,RF
export const GAITS={
 walk:mk({roll:.045,yaw:.050,S:1.66,hz:.94,ph:[0,.5,.25,.75],f:{a:.45,b:.50,lift:.37,fold:54,over:.03,press:12},h:{a:.47,b:.50,lift:.32,over:.03,press:12},heave:.012,h2:2,hp:.1,pitch:.014,p2:0,tuck:.04,nod:.060,neck:.02,head:.02,tail:.14}),
 trot:mk({roll:.026,yaw:.034,S:2.80,hz:1.40,ph:[0,.5,.5,0],f:{a:.43,b:.44,lift:.52,fold:78,over:.09,press:30},h:{a:.43,b:.49,lift:.43,over:.05,press:28},heave:.042,h2:2,hp:.39,pitch:.012,p2:0,tuck:.035,nod:.014,neck:.22,head:-.07,tail:.30}),
 canter:mk({roll:.030,yaw:.022,S:3.15,hz:1.90,ph:[0,.26,.25,.50],f:{a:.44,b:.46,lift:.60,fold:88,over:.10,press:33},h:{a:.51,b:.49,lift:.46,over:.07,press:30},heave:.058,h2:1,hp:.93,pitch:.110,p2:.15,tuck:.17,nod:.100,neck:.14,head:.04,tail:.70}),
 gallop:mk({roll:.022,yaw:.018,S:4.8,hz:2.18,ph:[0,.12,.36,.50],f:{a:.44,b:.51,lift:.72,fold:102,over:.14,press:36},h:{a:.62,b:.55,lift:.56,over:.11,press:32},heave:.055,h2:1,hp:.93,pitch:.118,p2:.17,tuck:.26,nod:.085,neck:.06,head:.15,tail:1.0})};
const samp=(T,p)=>{p=((p%1)+1)%1*NS;const i=floor(p),f=p-i,a=T[i%NS],b=T[(i+1)%NS];return a.map((x,j)=>x+(b[j]-x)*f)};

/* ---------- coat ---------- */
const NOISE=`float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return vn(p)*.53+vn(p*2.1+7.)*.29+vn(p*4.3+3.)*.18;}
vec2 cell(vec3 p){vec3 i=floor(p),f=fract(p);float d=9.,id=0.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){vec3 g=vec3(x,y,z),q=i+g;vec3 o=vec3(h31(q),h31(q+17.),h31(q+43.));vec3 r=g+o*.8+.1-f;float l=dot(r,r);if(l<d){d=l;id=h31(q+91.);}}return vec2(sqrt(d),id);}`;
const C=h=>new THREE.Color(h);
export function coatMaterial(c,info){
  const m=new THREE.MeshStandardMaterial({roughness:(c.gloss??.5)+.10,metalness:c.metal??0});
  const u={uBase:{value:C(c.base)},uDark:{value:C(c.dark??c.base)},uPt:{value:C(c.points??c.base)},uBelly:{value:C(c.belly??c.base)},uWhite:{value:C(c.white??'#efe9df')},uSkin:{value:C(c.skin??'#2a2322')},uHoof:{value:C(c.hoof??'#3a322b')},
   uSock:{value:new THREE.Vector4(...(c.socks??[0,0,0,0]))},uFace:{value:c.face??0},uDap:{value:c.dapple??0},uPin:{value:c.pinto??0},uApp:{value:c.appy??0},uLegs:{value:c.legs??0},uSheen:{value:C(c.sheen??c.base)},uSh:{value:c.sheenAmt??.25},uMealy:{value:c.mealy??0},uFlea:{value:c.flea??0},uDet:{value:info.detail??null},uAct:{value:new THREE.Vector4()},uJig:{value:0},uSeed:{value:new THREE.Vector3(...(c.pat??[0,0,0]))},uRoan:{value:c.roan??0},uDun:{value:c.dun??0},uAge:{value:c.age??0},uSnow:{value:0},uWet:{value:0},uDirt:{value:0},
   uH:{value:new THREE.Vector4(...info.headA,...info.headD)},uHL:{value:info.headL},uNos:{value:new THREE.Vector2(...info.nos)},uEye:{value:new THREE.Vector3(...info.eye)},uK:{value:info.L}};
  m.userData.u=u;
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);
   s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 mask;varying vec4 vM;varying vec3 vR,vRN;varying float vAct;uniform vec4 uAct;uniform float uJig;').replace('#include <begin_vertex>','#include <begin_vertex>\nvM=mask;vR=position;vRN=normal;{float fr=smoothstep(.15,.35,position.x)*smoothstep(1.55,1.35,position.y),hd=smoothstep(-.25,-.42,position.x);vec2 q=position.z<0.?uAct.xz:uAct.yw;vAct=fr*q.x+hd*q.y;transformed+=normal*mask.a*(vAct*.012);transformed.y+=uJig*mask.a*.5*smoothstep(.7,1.,position.y);}');
   s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec4 vM;varying vec3 vR,vRN;varying float vAct;uniform sampler2D uDet;uniform vec3 uBase,uDark,uPt,uBelly,uWhite,uSkin,uHoof,uSheen,uEye;uniform vec4 uSock,uH;uniform vec2 uNos;uniform vec3 uSeed;uniform float uRoan,uDun,uAge,uSnow,uWet,uDirt;uniform float uFace,uDap,uPin,uApp,uLegs,uSh,uMealy,uFlea,uHL,uK;float gRough;float gHair;
${NOISE}
vec3 coat(){vec3 p=vR;float az=abs(p.z);vec3 q=vec3(p.x,p.y/uK,p.z);
 float n1=fb(p*3.1),n2=fb(p*9.);
 vec2 hv=p.xy-uH.xy;float hs=dot(hv,uH.zw)/uHL,hf=dot(hv,vec2(-uH.w,uH.z));float head=smoothstep(.0,.16,hs)*smoothstep(.30,.23,abs(hf))*smoothstep(1.25,1.1,hs);
 float torso=smoothstep(.75,.98,q.y)*(1.-head);
 vec3 c=mix(uDark,uBase,smoothstep(.05,.62,n1+.12*vRN.y));
 float under=smoothstep(.25,-.85,vRN.y)*torso*smoothstep(-.72,-.45,p.x);c=mix(c,uBelly,under*.75);
 c=mix(c,uDark,smoothstep(.55,1.,vRN.y)*torso*.35);
 float softs=max(smoothstep(.72,1.,hs)*head,smoothstep(-.05,-.35,q.x)*smoothstep(1.08,.95,q.y)*smoothstep(.85,.95,q.y));c=mix(c,uBelly*1.12,uMealy*softs*.8);
 if(uDap>0.){vec2 d=cell(p*vec3(17.,18.,17.)+n2*1.1);float a=smoothstep(.66,.12,d.x)*(.35+.65*d.y);float w=smoothstep(.85,1.05,q.y)*(1.-smoothstep(.55,1.05,q.x))*(1.-head);c=mix(c,mix(uDark*1.25,uBelly,a),uDap*w*(.25+.6*n1));}
 float pt=smoothstep(.66,.36,q.y+(n2-.5)*.22);c=mix(c,uPt,pt*uLegs);
 c=mix(c,uSkin,smoothstep(.80,.99,hs+(n2-.5)*.1)*head*.72);
 float wh=0.;
 if(uPin>0.){float f=fb(vec3(p.x*1.7+4.3,p.y*1.5,p.z*1.1+2.7)+uSeed);float e=.485+.10*smoothstep(1.1,1.4,p.x)-.02;wh=smoothstep(e-.012,e+.012,f+(n2-.5)*.05-.20*smoothstep(.85,.45,q.y)*-1.);wh=max(wh,smoothstep(.62,.54,q.y));wh*=1.-head;}
 float sp=0.;if(uApp>0.){float b=smoothstep(.12,-.28,q.x+(n1-.5)*.5)*smoothstep(.92,1.1,q.y+(n2-.5)*.25);if(uApp>1.5)b=1.;wh=max(wh,b);vec2 d=cell(p*13.+n2*.5+uSeed);sp=smoothstep(.40,.33,d.x+(d.y-.5)*.16)*step(.18,d.y);vec2 e=cell(p*62.);c=mix(c,uWhite,(1.-b)*torso*smoothstep(.28,.18,e.x)*.45*smoothstep(-.9,.3,-q.x+.2));}
 float sh=p.z<0.?(p.x>0.?uSock.x:uSock.z):(p.x>0.?uSock.y:uSock.w);wh=max(wh,smoothstep(.012,-.012,q.y-sh+(n2-.5)*.07));
 if(uFace>0.){float mid=smoothstep(.0,.03,hf);float w=uFace<1.5?.030*smoothstep(.10,.045,abs(hs-.24)*.5):(uFace<2.5?.017+.012*smoothstep(.5,.15,hs)+.006*n2:.046+.012*n2);float len=smoothstep(.08,.14,hs)*(uFace<1.5?smoothstep(.40,.34,hs):(uFace<2.5?smoothstep(.88,.8,hs):1.));wh=max(wh,smoothstep(w+.006,w-.006,az)*mid*len*head);}
 vec3 wc=uWhite*(.93+.1*n2);wc=mix(wc,vec3(.78,.60,.56),smoothstep(.9,1.02,hs)*head*.6);
 c=mix(c,wc,wh);c=mix(c,uBase*.7,sp*wh*step(uApp>1.5?.3:.62,q.y)*min(uApp,1.));
 if(uRoan>0.){float ro=smoothstep(.36,.62,vn(p*190.))*.62+.16;c=mix(c,uWhite,ro*torso*(1.-smoothstep(1.02,1.22,p.x)*.75)*(.7+.5*n1)*(1.-wh));}
 if(uDun>0.){float st=smoothstep(.030,.014,az+(n2-.5)*.012)*smoothstep(.55,.85,vRN.y)*step(p.x,.55);c=mix(c,uPt,st*.9);float bars=smoothstep(.15,.5,sin(q.y*95.+n1*6.))*smoothstep(.95,.8,q.y)*smoothstep(.5,.6,q.y);c=mix(c,uPt,bars*.35);}
 if(uAge>0.){float g=smoothstep(.25,.75,vn(p*230.));float f0=smoothstep(.12,.05,length(vec2(hs-.28,hf*.8-.02)))*.8+smoothstep(.55,1.,hs)*.55+.18;c=mix(c,uWhite*.9,uAge*head*clamp(f0,0.,1.)*g*.55);}
 if(uFlea>0.){vec2 d=cell(p*46.);c=mix(c,vec3(.24,.12,.07),smoothstep(.30,.16,d.x)*step(.45,d.y)*.55*smoothstep(.35,.7,n1+.25));}
 // hair direction grain
 float leg=smoothstep(.95,.7,q.y);vec3 gp=mix(vec3(p.x*26.+p.y*18.,p.y*300.,p.z*150.),vec3(p.x*260.,p.y*22.,p.z*260.),leg);gHair=vn(gp)*.6+vn(gp*2.3)*.4;c*=.94+.12*gHair;
 gRough=.0;
 // eye rim, nostril, hoof, ear lining
 float ed=length(vec3((p.xy-uEye.xy)*vec2(1.,1.25),az-uEye.z));c=mix(c,uSkin*.55,smoothstep(.040,.024,ed)*.9);
 c=mix(c,vec3(.02,.012,.01),smoothstep(.026,.012,length((p.xy-uNos)*vec2(.8,1.1)))*step(.03,az)*step(az,.104));
 float hm=smoothstep(.45,.6,vM.y);vec3 hc=uHoof*(.75+.5*vn(vec3(p.x*30.,p.y*160.,p.z*30.)));if(sh>.14)hc=mix(hc,vec3(.62,.52,.40),.75);c=mix(c,hc,hm);gRough=hm;c*=mix(1.,.62,uWet*(.55+.45*smoothstep(.25,.6,n1)));
 float ear=vM.z;c=mix(c,uDark*.6,ear*smoothstep(.2,.8,vRN.x)*.6);
 float dt=texture2D(uDet,vec2((p.x+1.)/2.95,p.y/2.42)).r-.5;c*=1.+clamp(dt,-.35,.25)*.75*smoothstep(.03,.08,az);c*=mix(.38,1.,vM.x);
 if(uDirt>.004){float mh=p.y+(n2-.5)*.42+(vn(p*46.)-.5)*.14,wet=smoothstep(.10+1.02*uDirt,-.06+.50*uDirt,mh),sp=smoothstep(.70-.16*uDirt,.78-.16*uDirt,vn(p*31.)*.62+vn(p*9.)*.42)*smoothstep(1.75,.95,p.y)*smoothstep(.08,.5,uDirt),mu=max(wet*.93,sp*.86);mu*=1.-smoothstep(.055,.035,ed);vec3 md=mix(vec3(.115,.072,.040),vec3(.27,.19,.115),smoothstep(.25,.8,vn(p*17.)*.6+gHair*.4));c=mix(mix(c,vec3(dot(c,vec3(.33))),.22*uDirt)*mix(vec3(1.),vec3(.98,.90,.80),uDirt*.7),md,mu);gRough=max(gRough*(1.-mu),-mu);}
 if(uSnow>.001){float up=vRN.y+(n2-.5)*.75+(vn(p*70.)-.5)*.35+smoothstep(.95,1.25,p.y)*.18-head*.25,th=1.45-1.0*uSnow;float sn=smoothstep(th-.05,th+.30,up+(vn(p*220.)-.5)*.22);sn=max(sn,smoothstep(.52,.30,q.y+(n2-.5)*.30)*uSnow*smoothstep(.42,.62,vn(p*vec3(24.,14.,24.)))*.85);sn*=1.-smoothstep(.055,.035,ed);c=mix(c,vec3(.80,.85,.92)*(.88+.16*gHair),sn*.94);gRough=max(gRough*(1.-sn),-sn);}
 return c;}`)
   .replace('#include <color_fragment>','diffuseColor.rgb=coat();')
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(roughness+(gHair-.5)*.09-.20*uWet,gRough<0.?.95:.42,abs(gRough));')
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 {vec2 uv=vec2((vR.x+1.)/2.95,vR.y/2.42),e=vec2(1./1408.,1./1152.)*1.3;float g0=smoothstep(.15,.6,abs(vRN.z))*smoothstep(.02,.05,abs(vR.z));vec2 gd=vec2(texture2D(uDet,uv+vec2(e.x,0.)).r-texture2D(uDet,uv-vec2(e.x,0.)).r,texture2D(uDet,uv+vec2(0.,e.y)).r-texture2D(uDet,uv-vec2(0.,e.y)).r)*.0065/(2.*e);float dsx=dot(gd,dFdx(uv)),dsy=dot(gd,dFdy(uv));vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition);vec3 q1=cross(py,normal),q2=cross(normal,px);float dd=dot(px,q1);normal=normalize(abs(dd)*normal-g0*(1.0+1.45*vAct)*sign(dd)*(dsx*q1+dsy*q2));}
 {vec3 dx=dFdx(vViewPosition),dy=dFdy(vViewPosition);float hx=dFdx(gHair),hy=dFdy(gHair);vec3 r1=cross(dy,normal),r2=cross(normal,dx);float dt=dot(dx,r1);vec3 gr=sign(dt)*(hx*r1+hy*r2);float fade=clamp(1.6-length(fwidth(vR))*260.,0.,1.);normal=normalize(abs(dt)*normal-.00020*fade*gr);}
 {vec3 V=normalize(vViewPosition);float q=dot(normal,V);normal=normalize(normal+V*max(.12-q,0.)*1.25);}`)
   .replace('#include <opaque_fragment>',`{float nv=dot(normal,normalize(vViewPosition));float fr=pow(1.-saturate(nv),3.2)*smoothstep(-.02,.22,nv);outgoingLight*=mix(.72,1.,smoothstep(.05,.35,nv));outgoingLight+=uSheen*fr*uSh*vM.x*(.4+.6*saturate(normal.y+.4));}
#include <opaque_fragment>`)};
  return m}

/* ---------- hair ---------- */
let hairTex;const TV=new THREE.Vector3();
function hairTexture(){if(hairTex)return hairTex;
  // red = strand brightness, green = coverage (kept apart so mipmaps never fringe)
  const W=256,H=512,A=new Float32Array(W*H),Lm=new Float32Array(W*H).fill(.62),r=mul(7);
  for(let i=0;i<620;i++){const x0=10+r()*(W-20),len=H*(i<330?.40+.60*Math.sqrt(r()):.25+.7*r()),lum=.25+.75*r(),cv=(W/2-x0)*.30*r(),w0=1.3+r()*2.2,a1=r()*6,am=1+r()*3;
    for(let y=0;y<len;y++){const t=y/H,x=x0+cv*t*t+sin(t*6+a1)*am*t,w=w0*(1-.75*Math.pow(y/len,2.2));for(let q=floor(x-w);q<=x+w;q++){if(q<0||q>=W)continue;const e=clamp(w-abs(q-x)+.5,0,1),k=y*W+q;if(e>.3)Lm[k]=lerp(Lm[k],lum*(.75+.25*e),e);A[k]=max(A[k],e)}}}
  const D8=new Uint8Array(W*H*4);for(let k=0;k<W*H;k++){D8[k*4]=Lm[k]*255;D8[k*4+1]=A[k]*255;D8[k*4+3]=255}
  hairTex=new THREE.DataTexture(D8,W,H);hairTex.generateMipmaps=true;hairTex.minFilter=THREE.LinearMipmapLinearFilter;hairTex.magFilter=THREE.LinearFilter;hairTex.anisotropy=8;hairTex.needsUpdate=true;return hairTex}
class Hair{
  constructor(h){this.h=h;const c=h.cfg.hair,i=h.info,R=mul(h.cfg.seed??5);this.ch=[];this.cards=[];
    const V=(x,y,z)=>new THREE.Vector3(x,y,z);
    // crest chains
    const cr=i.crest,n=cr.length,side=c.side??1;const boneAt=t=>t<.22?'neck1':t<.5?'neck2':t<.84?'neck3':'head';
    this.nm=n;
    for(let k=0;k<n;k++){const t=k/(n-1),L=c.mane*1.12*(.62+.38*sin(PI*min(1,t*.9+.15)))*(.94+.12*R());this.chain(boneAt(t),V(cr[k][0],cr[k][1]-.012,0),V(-.03,.016,side*.07),L,6,{side,w:lerp(.165,.092,t),kind:0,stand:c.stand??0})}
    const po=i.poll;this.fk=this.ch.length;for(let k=0;k<3;k++)this.chain('head',V(po[0]-.02,po[1]+.0,(k-1)*.022),V(.06,.02,(k-1)*.03),(c.fore??.24)*(.9+.2*R()),5,{side:0,w:0,kind:1});
    const d=[...i.dock];{const P=h.mesh.geometry.attributes.position.array;let m=0;for(let k=0;k<P.length;k+=3)if(Math.abs(P[k+2])<.035&&Math.abs(P[k+1]-d[1])<.022&&P[k]<m)m=P[k];d[0]=m+.012}this.tk=this.ch.length;const nt=7;for(let k=0;k<nt;k++){const a=k/nt*TAU;this.chain('pelvis',V(d[0]+.006,d[1]+.004+sin(a)*.026,cos(a)*.030),V(-.1,.02,cos(a)*.02),c.tail*1.52*(.88+.2*R()),11,{side:0,w:0,kind:2,a,carry:c.carry??.3})}
    const lerpCard=(a,b,f,o)=>this.cards.push({a,b,f,...o});
    const NM=h.lod?46:84;for(let k=0;k<NM;k++){const u=(k+R()*.9)/NM*(n-1.01),a=floor(u);lerpCard(a,a+1,u-a,{len:.72+.36*R(),w:.045+.03*R(),oz:(R()-.5)*.02,fl:R()*.8-.4,sh:.72+.45*R(),k:0,ph:R()*9})}
    for(let k=0;k<13;k++){const u=k/12*1.98,a=floor(u);lerpCard(this.fk+a,this.fk+a+1,u-a,{len:.7+.4*R(),w:.032,oz:0,fl:R()-.5,sh:.75+.4*R(),k:1,ph:R()*9})}
    const NT=h.lod?34:64;for(let k=0;k<NT;k++){const a=floor(R()*nt),b=(a+1)%nt;lerpCard(this.tk+a,this.tk+b,R(),{len:.62+.38*R(),w:.06+.04*R(),oz:0,fl:(R()-.5)*3,sh:.7+.45*R(),k:2,sp:.25+R()*1.25,ph:R()*9})}
    if(c.feather){for(const b of['fcanL','fcanR','hcanL','hcanR']){const J=i.bones.find(q=>q[0]==b),P=i.bones.find(q=>q[0]==b.replace('can','pas')),front=b[0]=='f';const m=h.lod?44:84;for(let k=0;k<m;k++){ // long hair behind the tendon, thinning upwards; short fringe over the coronet
        const a=(k/m-.5)*TAU*.96+PI,bk=.5-.5*cos(a),up=Math.pow(R(),2.1)*(.12+.88*bk*bk),y=P[3]-.035+up*(.05+c.feather*.24),rr=(.034+.012*sm(.10,.0,y-P[3]+.03))*i.B,px=P[2]+(y<P[3]?(P[3]-y)*.55:0);const id=this.ch.length;
        this.chain(b,V(px+cos(a)*rr*1.12-.002,y,P[4]+sin(a)*rr),V(cos(a)*.05-.01,-.10,sin(a)*.05),(.055+.05*R()+.12*bk*R())*(.55+.45*c.feather),3,{side:0,w:0,kind:3});this.cards.push({a:id,b:id,f:0,len:1,w:.011+.012*R(),oz:0,fl:a+PI/2+(R()-.5)*.9,sh:.80+.35*R(),k:3,ph:0})}}}
    let nv=0,ni=0;for(const q of this.cards){q.n=this.ch[q.a].n;q.v=nv;nv+=q.n*2;ni+=(q.n-1)*6}
    const g=this.geo=new THREE.BufferGeometry();this.P=new Float32Array(nv*3);this.N=new Float32Array(nv*3);const uv=new Float32Array(nv*2),col=new Float32Array(nv*3),ix=new Uint16Array(ni);let q=0;
    const c1=C(c.color),c2=C(c.tip??c.color),cf=C(c.fcolor??c.color);for(const k of this.cards){const mir=R()<.5;for(let s=0;s<k.n;s++){const t=s/(k.n-1);for(let e=0;e<2;e++){const v=k.v+s*2+e;uv[v*2]=(e^mir)?.02:.98;uv[v*2+1]=t*.995;const cc=k.k==3?cf.clone():c1.clone().lerp(c2,t*t*.9);const sh=k.sh*(k.k==3?1:lerp(.62,1.05,t));col[v*3]=cc.r*sh;col[v*3+1]=cc.g*sh;col[v*3+2]=cc.b*sh}if(s<k.n-1){const v=k.v+s*2;ix.set([v,v+1,v+2,v+2,v+1,v+3],q);q+=6}}}
    g.setAttribute('position',new THREE.BufferAttribute(this.P,3).setUsage(THREE.DynamicDrawUsage));g.setAttribute('normal',new THREE.BufferAttribute(this.N,3).setUsage(THREE.DynamicDrawUsage));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setAttribute('color',new THREE.BufferAttribute(col,3));g.setIndex(new THREE.BufferAttribute(ix,1));
    const tx=hairTexture();this.mesh=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:tx,alphaMap:null,vertexColors:true,side:THREE.DoubleSide,alphaTest:.3,alphaToCoverage:true,roughness:.68,metalness:0,envMapIntensity:.55}));
    const us=h.mesh.material.userData.u.uSnow;this.mesh.material.onBeforeCompile=s=>{s.uniforms.uSnow=us;s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uSnow;').replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n normal=normalize(vNormal);').replace('#include <map_fragment>',`vec4 hx=texture2D(map,vMapUv);vec2 mu=fwidth(vMapUv)*vec2(256.,512.);float ml=max(0.,log2(max(mu.x,mu.y)));diffuseColor.rgb*=.22+1.45*hx.r*hx.r;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.83,.90),uSnow*smoothstep(.25,.6,hx.r)*.8);diffuseColor.a=clamp((hx.g*(1.+ml*.12)-.44)/max(fwidth(hx.g),.06)+.5,0.,1.);`)};
    this.mesh.frustumCulled=false;this.mesh.castShadow=true;this.first=true;this.acc=0}
  chain(bone,at,dir,L,n,o){let sk=null;if(o.kind!==3){const g=this.h.mesh.geometry,P=g.attributes.position.array,I=g.attributes.skinIndex,W=g.attributes.skinWeight,B=this.h.mesh.skeleton.bones;let bi=0,bd=1e9;for(let i=0;i<P.length;i+=3){const d=(P[i]-at.x)**2+(P[i+1]-at.y)**2+(P[i+2]-at.z)**2;if(d<bd)bd=d,bi=i/3}sk=[0,1,2,3].map(k=>{const b=B[I.getComponent(bi,k)];return{b,w:W.getComponent(bi,k),l:at.clone().sub(this.h.rest[b.name])}}).filter(q=>q.w>.01);const t=sk.reduce((a,q)=>a+q.w,0);for(const q of sk)q.w/=t}
    const b=this.h.bone[bone],rest=this.h.rest[bone];const l=at.clone().sub(rest);this.ch.push({b,l,sk,dir,L,n,...o,p:Array.from({length:n},()=>new THREE.Vector3()),q:Array.from({length:n},()=>new THREE.Vector3()),root:new THREE.Vector3(),d:new THREE.Vector3(),z:new THREE.Vector3(),up:new THREE.Vector3()})}
  roots(){for(const c of this.ch){const e=c.b.matrixWorld;if(c.sk){c.root.set(0,0,0);for(const q of c.sk)c.root.addScaledVector(TV.copy(q.l).applyMatrix4(q.b.matrixWorld),q.w)}else c.root.copy(c.l).applyMatrix4(e);c.d.copy(c.dir).transformDirection(e);c.z.set(0,0,1).transformDirection(e);c.up.set(-.6,.8,0).transformDirection(e)}}
  step(dt,speed,t,tail,lat=0,yacc=0,swish=0){const S=this.h.scale,w=speed*1.05+.6,wt=1.05*sqrt(speed)+.22,eT=Math.pow(clamp(tail,0,1),.7);this.acc=min(this.acc+dt,.05);const H=1/120;this.roots();
    if(this.first){for(const c of this.ch)for(let i=0;i<c.n;i++){c.p[i].copy(c.root).addScaledVector(c.d,c.L*S*i/(c.n-1));c.q[i].copy(c.p[i])}this.first=false}
    // interpolate root over substeps for smoothness
    const N=max(1,floor(this.acc/H));if(this.acc<H*.5){}else{const h=min(this.acc,H*N)/N;this.acc=0;
    for(let it=0;it<N;it++){const f=(it+1)/N;for(let ci=0;ci<this.ch.length;ci++){const c=this.ch[ci],p=c.p,q=c.q,seg=c.L*S/(c.n-1);
      p[0].lerp(c.root,1/(N-it));
      const k3=c.kind==3,drag=k3?7:c.kind==2?3.6:5.0;
      for(let i=1;i<c.n;i++){const a=p[i],b=q[i],tt=i/(c.n-1);let vx=(a.x-b.x)/h,vy=(a.y-b.y)/h,vz=(a.z-b.z)/h;b.copy(a);
        const gu=.86+.24*sin(t*7.1+ci*.55-i*.8)+.13*sin(t*12.7+ci*1.3-i*1.2);
        const T2=c.kind==2,W2=T2?wt:w;const ax=(-W2*(T2?.94+.10*sin(t*3.1-i*.45):gu)*(k3?.35:1)-vx)*drag,ay=-(9.8+yacc)*(k3?1.4:1)+(-vy+(T2?wt*.16*sin(t*4.6-i*.55):w*.075*sin(t*8.3+ci*.8-i*.8)))*drag,az=(-vz+(T2?wt*.13*sin(t*2.7-i*.4)+.05*sin(t*1.1):w*.085*sin(t*6.2+ci*.9-i*1.0)))*drag+lat+(c.kind==2?swish*tt:0);
        vx+=ax*h;vy+=ay*h;vz+=az*h;a.x+=vx*h;a.y+=vy*h;a.z+=vz*h;
        // root stiffness
        if(c.kind==2){const st=[0,.62,.50,.32,.16,.07][i]??0;if(st){ // the bony dock: lifts with speed, then the hair falls away from it in one curve
          const ph=(atan2(c.d.y,-c.d.x)-.197)*.85;let tx=c.root.x,ty=c.root.y;for(let j=1;j<=i;j++){const A=lerp(.50+.27*j,.02-.42*c.carry+.20*j*(1.15-.5*c.carry),eT)-ph;tx-=cos(A)*seg;ty-=sin(A)*seg}
          a.x+=(tx-a.x)*st;a.y+=(ty-a.y)*st;a.z+=(c.root.z*(1+.1*i)+swish*.0011*i*S-a.z)*st}}
        else{const st=k3?.10:(i==1?.22:0)+c.stand*(.3/i);if(st){a.x+=(p[0].x+c.d.x*seg*i-a.x)*st;a.y+=(p[0].y+c.d.y*seg*i-a.y)*st;a.z+=(p[0].z+c.d.z*seg*i-a.z)*st}}
        }
      for(let i=2;i<c.n;i++){const a=p[i],b=p[i-1],e=p[i-2],s=c.kind==0?.006:c.kind==1?.01:.15;a.x+=(2*b.x-e.x-a.x)*s;a.y+=(2*b.y-e.y-a.y)*s;a.z+=(2*b.z-e.z-a.z)*s}
      for(let r=0;r<2;r++)for(let i=1;i<c.n;i++){const a=p[i],b=p[i-1];let dx=a.x-b.x,dy=a.y-b.y,dz=a.z-b.z,l=sqrt(dx*dx+dy*dy+dz*dz)||1e-5,f2=(l-seg)/l;a.x-=dx*f2;a.y-=dy*f2;a.z-=dz*f2;
        if(c.kind==0){const dp=(a.x-c.root.x)*c.up.x+(a.y-c.root.y)*c.up.y;if(dp<.02*S){const lim=(.02+c.w*sm(.0,.14*S,-dp))*S,z=(a.z-c.root.z)*c.side;if(z<lim)a.z=c.root.z+lim*c.side}}
        if(c.kind==2){const dn=(c.root.y-a.y)/S,lx=c.root.x-(.03+.050*sm(.02,.16,dn)*(1-.5*sm(.45,.8,dn)))*S;if(a.x>lx)a.x=lx}if(a.y<.02&&!k3)a.y=.02;}
      }}}
    this.build()}
  build(){const S=this.h.scale,P=this.P,N=this.N,A=[0,0,0],T=[0,0,0];
    for(const k of this.cards){const a=this.ch[k.a],b=this.ch[k.b],n=k.n,f=k.f;const cx=k.k==2?a.root:null;let px=0,py=0,pz=0;
      const root=[lerp(a.p[0].x,b.p[0].x,f),lerp(a.p[0].y,b.p[0].y,f),lerp(a.p[0].z,b.p[0].z,f)];
      let sx,sy,sz; if(k.k==0){sx=b.root.x-a.root.x;sy=b.root.y-a.root.y;sz=b.root.z-a.root.z+k.fl*.03;const l=hypot(sx,sy,sz)||1;sx/=l;sy/=l;sz/=l}else if(k.k==3){const c=cos(k.fl),s=sin(k.fl);sx=c;sy=0;sz=s}else if(k.k==1){sx=0;sy=k.fl*.4;sz=1}else{sx=0;sy=cos(k.fl);sz=sin(k.fl)}
      for(let i=0;i<n;i++){const u=i*k.len,i0=min(floor(u),n-2),g=u-i0;const x=q=>q;
        const pa=a.p[i0],pa1=a.p[i0+1],pb=b.p[i0],pb1=b.p[i0+1];
        let X=lerp(lerp(pa.x,pa1.x,g),lerp(pb.x,pb1.x,g),f),Y=lerp(lerp(pa.y,pa1.y,g),lerp(pb.y,pb1.y,g),f),Zz=lerp(lerp(pa.z,pa1.z,g),lerp(pb.z,pb1.z,g),f);
        const t=i/(n-1);let nx,ny,nz;
        if(k.k==2){const m=this.tc[i0],m1=this.tc[i0+1],mx=lerp(m[0],m1[0],g),my=lerp(m[1],m1[1],g),mz=lerp(m[2],m1[2],g);const pf=(1+2.6*sin(PI*min(1,t*.8+.08)))*k.sp;const ox=X-mx,oy=Y-my,oz=Zz-mz;const spread=sin(PI*min(1,t*.85+.05))*.10*S;const aa=k.ph;X=mx+ox*.8*k.sp;Y=my+oy*.8*k.sp+cos(aa)*spread*k.sp;Zz=mz+oz*.8*k.sp+sin(aa)*spread*k.sp;nx=0;ny=cos(aa)*.8+.5;nz=sin(aa)}
        else if(k.k==0){Zz+=k.oz*S+a.side*.006*S*sin(k.ph+i);nx=-.15;ny=.45;nz=a.side*.9+k.fl*.5}
        else if(k.k==1){nx=.7;ny=.6;nz=k.fl}else{nx=sx?-sz:0;ny=.25;nz=sx;const o=(k.fl-PI/2);nx=cos(o);nz=sin(o)}
        const wd=k.w*S*(k.k==3?1-.45*t:(.55+.75*sin(PI*min(1,t*.8+.12)))*(1-.5*t*t*t));const v=(k.v+i*2)*3;
        P[v]=X-sx*wd;P[v+1]=Y-sy*wd;P[v+2]=Zz-sz*wd;P[v+3]=X+sx*wd;P[v+4]=Y+sy*wd;P[v+5]=Zz+sz*wd;const nl=hypot(nx,ny,nz)||1;const c1=.35;
        N[v]=nx/nl-sx*c1;N[v+1]=ny/nl-sy*c1;N[v+2]=nz/nl-sz*c1;N[v+3]=nx/nl+sx*c1;N[v+4]=ny/nl+sy*c1;N[v+5]=nz/nl+sz*c1}}
    this.geo.attributes.position.needsUpdate=true;this.geo.attributes.normal.needsUpdate=true}
  get tc(){ // tail centre line, cached per frame
    if(this._f===this.h.frame)return this._tc;this._f=this.h.frame;const n=11,r=[];for(let i=0;i<n;i++){let x=0,y=0,z=0;for(let k=0;k<7;k++){const p=this.ch[this.tk+k].p[i];x+=p.x;y+=p.y;z+=p.z}r.push([x/7,y/7,z/7])}return this._tc=r}
}
function mul(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

/* ---------- the horse ---------- */
const PHI=['L','R'];
export const NOM={walk:1.5,trot:3.9,canter:6.2,gallop:10.2};
const ORDER=['walk','trot','canter','gallop'],UP=[2.3,4.9,7.7],DOWN=[1.75,4.1,6.7];
const softmin=(a,b,k)=>{const q=max(k-abs(a-b),0)/k;return min(a,b)-q*q*k*.25};
// choose the beat of the new gait that asks the legs to change place the least
const wr5=x=>x-Math.round(x);
const TIP=-(rot(COR,-24*D)[1]+rot(TOE,-50*D)[1]);
const AR={walk:.7,trot:.8,canter:.7,gallop:.3};
const HI={walk:.95,trot:.38,canter:.20,gallop:.08};
const enter=(A,B,da)=>{let best=9,bi=0;for(let k=0;k<48;k++){const d=k/48;let e=0;for(let i=0;i<4;i++)e+=wr5((d-B.ph[i])-(da-A.ph[i]))**4;if(e<best)best=e,bi=d}return bi};
const wrapA=a=>atan2(sin(a),cos(a));
const keyed=(t,K)=>spline(K,K[0].slice(1).map(()=>0),K[0].slice(1).map(()=>0))(clamp(t,K[0][0],K[K.length-1][0]));
// authored moves: everything the gait cannot do. Feet are [x from neutral, height, hoof angle, pastern angle, knee fold]
function moveState(m,v,sc,i){let t=m.t;
  if(m.k=='jump'){const{t1,t2,t3,t4,end,Ta}=m,a=x=>t2+Ta*x,lag=(i?.030:0),th=t-lag;
    const[pitch,drop,neck,head,flex]=keyed(t,[[0,0,0,0,0,0],[t1,.14,-.10,.26,.0,-.24],[t2,.42,.05,.08,.05,.12],[a(.32),.30,.02,-.24,.12,.13],[a(.60),-.02,.0,-.46,.12,.08],[a(.90),-.30,.0,-.30,.02,.0],[t3,-.34,-.02,-.12,-.03,-.03],[t3+.11,-.30,-.09,.06,-.05,-.12],[t4,-.10,-.09,.20,-.02,-.27],[t4+.12,.03,-.03,.10,0,-.12],[end,0,0,0,0,0]]);
    let H=keyed(th,[[0,-.30,.40,-70,-60,0],[t1,.62,.215,2,8,0],[t2,-.72,.31,-52,-32,0],[a(.18),-.88,.46,-98,-62,0],[a(.5),-.74,.80,-112,-80,0],[a(.85),-.62,.92,-112,-84,0],[t3+.06,-.36,.82,-92,-70,0],[t3+.16,.14,.52,-44,-34,0],[t4,.50,.215,2,6,0],[end,-.10,.215,0,18,0]]);
    if(th>t1&&th<t2)H[0]=lerp(.62,-.72,(th-t1)/(t2-t1));
    const tf=t-(i?0:.035),plant=min(1.05,v/sc*.20);let F=keyed(tf,[[0,-.10,.215,0,20,0],[.10,-.30,.40,-66,-48,45],[t1+.10,.02,.84,-102,-92,112],[t2,.18,1.0,-106,-98,120],[a(.45),.20,.94,-98,-90,114],[a(.74),.42,.72,-52,-46,62],[a(.93),.52,.36,-4,-8,6],[t3,.42,.215,3,6,0],[t3+.20,.42-plant,.34,-46,-32,8],[t4+.12,-.44,.62,-98,-92,78],[end,-.05,.70,-102,-94,100]]);
    if(tf>t3&&tf<t3+.20)F[0]=lerp(.42,.42-plant,(tf-t3)/.20);
    const u=(t-t2)/Ta,air=u>0&&u<1;return{pitch,drop,neck,head,flex,H,F,k2:.7+1.5*sm(a(.45),t3,t)*(1-sm(t4,end,t)),lift:air?9.8*Ta*Ta/2*u*(1-u):0,yacc:air?-9.8:0,w:sm(0,.17,t)*(1-sm(t4+.02,end,t)),pin:0,bl:0}}
  if(m.k=='kick'){ // weight onto the forehand, head down, both hind legs fired straight back
    const[pitch,hx,hy,neck,head,flex]=keyed(t,[[0,0,0,0,0,0,0],[.17,.06,-.05,-.03,.16,-.05,-.26],[.33,-.27,.04,-.05,-.30,.10,-.06],[.47,-.47,.07,-.06,-.62,.18,.20],[.57,-.45,.07,-.06,-.64,.16,.18],[.80,-.10,.0,-.05,-.10,0,-.20],[.95,.03,-.02,-.05,.14,-.03,-.12],[1.22,0,0,0,0,0,0]]),th=t-(i?.022:0);
    const H=keyed(th,[[0,-.045,.215,0,0,0],[.16,.10,.215,0,12,0],[.29,.02,.74,-78,-64,0],[.40,-.62,1.18,-92,-62,0],[.47,-.98,1.36,-88,-30,0],[.55,-.94,1.30,-92,-42,0],[.68,-.42,.86,-90,-66,0],[.80,-.04,.46,-34,-26,0],[.92,.04,.215,3,12,0],[1.22,-.045,.215,0,0,0]]);
    return{pitch,drop:0,neck,head,flex,H,F:[0,.215,0,14*sm(.2,.45,t)*(1-sm(.6,.9,t)),0],lift:0,yacc:0,w:sm(0,.14,t)*(1-sm(1.0,1.22,t)),pinF:1,hx,hy,bl:0}}
  const quick=m.k=='stomp',T=t;
  if(quick){const[pitch,hx,hy,neck,head,flex]=keyed(T,[[0,0,0,0,0,0,0],[.12,.03,-.03,-.07,-.12,-.04,-.14],[.32,.42,.05,-.06,.10,-.10,-.06],[.40,.40,.05,-.05,.04,-.10,-.04],[.55,-.08,.0,-.04,-.36,.0,-.02],[.64,-.03,.0,-.05,-.40,.02,-.04],[.95,0,0,0,0,0,0]]);
    const F=keyed(T,[[0,0,.215,0,0,0],[.12,-.02,.26,-20,-14,10],[.26,.10,.66,-88,-80,86],[.38,.24,.70,-60,-54,66],[.47,.24,.46,-18,-12,18],[.55,.12,.215,0,12,0],[.66,.05,.215,0,8,0],[.95,0,.215,0,0,0]]);
    return{pitch,drop:0,neck,head,flex,H:[.08*sm(0,.15,T)*(1-sm(.66,.95,T))-.045,.215,0,8*sm(.1,.3,T)*(1-sm(.45,.6,T)),0],F,lift:0,yacc:0,w:sm(0,.12,T)*(1-sm(.74,.95,T)),pin:1,hx,hy,bl:sm(.12,.28,T)*(1-sm(.36,.54,T))}}
  const[pitch,hx,hy,neck,head,flex]=keyed(t,[[0,0,0,0,0,0,0],[.22,-.02,-.05,-.11,-.26,-.06,-.18],[.40,.36,.02,-.13,.16,-.10,-.16],[.66,.96,.11,-.07,.12,-.24,-.08],[.86,1.10,.14,-.05,.02,-.30,-.05],[1.18,1.03,.13,-.06,.05,-.22,-.05],[1.50,1.02,.12,-.05,-.04,-.28,-.05],[1.66,.62,.07,-.05,-.12,-.16,-.04],[1.84,-.08,.0,-.04,-.34,.0,-.02],[1.98,-.05,.0,-.06,-.58,.05,-.05],[2.22,.0,.0,-.01,-.18,0,-.02],[2.65,0,0,0,0,0,0]]);
  // each foreleg paws on its own beat
  const o=i?0:.17,F=keyed(t,[[0,0,.215,0,0,0],[.22,-.02,.215,0,4,0],[.44,.06,.62,-80,-72,78],[.70+o*.6,.10,.84,-104,-96,112],[.92+o,.34,.84,-62,-54,66],[1.12+o,.12,.72,-98,-90,106],[1.34+o,.36,.78,-60,-50,62],[1.68,.24,.56,-34,-28,38],[1.84,.12,.215,0,14,0],[2.0,.05,.215,0,9,0],[2.65,0,.215,0,0,0]]);
  return{pitch,drop:0,neck,head,flex,H:[lerp(0,.10,sm(0,.25,t)*(1-sm(2.0,2.65,t)))-.045,.215,0,10*sm(.2,.6,t)*(1-sm(1.6,1.9,t)),0],F,lift:0,yacc:0,w:sm(0,.20,t)*(1-sm(2.2,2.65,t)),pin:1,hx,hy,bl:sm(.26,.52,t)*(1-sm(1.12,1.84,t))}}
export class Horse{
  constructor(geo,info,cfg,lod){this.info=info;this.cfg=cfg;this.lod=lod;this.scale=cfg.height/info.wither;this.frame=0;this.phase=cfg.phase??0;this.group=new THREE.Group();
    this.bone={};this.rest={};const list=info.bones.map(([n,p,x,y,z],i)=>{const b=new THREE.Bone();b.name=n;this.bone[n]=b;this.rest[n]=new THREE.Vector3(x,y,z);const par=p<0?null:info.bones[p];if(par){this.bone[par[0]].add(b);b.position.set(x-par[2],y-par[3],z-par[4])}else b.position.set(x,y,z);b.userData.r=b.position.clone();return b});
    const m=this.mesh=new THREE.SkinnedMesh(geo,coatMaterial(cfg.coat,info));m.add(list[0]);m.updateMatrixWorld(true);m.bind(new THREE.Skeleton(list));m.castShadow=m.receiveShadow=true;m.frustumCulled=false;this.back=this.back||0;{const P=geo.attributes.position.array;let y=0;for(let i=0;i<P.length;i+=3)if(Math.abs(P[i]-.10)<.06&&Math.abs(P[i+2])<.06&&P[i+1]>y)y=P[i+1];this.back=y}this.group.add(m);this.group.scale.set(this.scale,this.scale,this.scale*(cfg.wide??1));this.stand=cfg.standing?1:0;this.graze=this.grazeTo=0;
    // eyes
    const em=new THREE.MeshPhysicalMaterial({color:cfg.eye??'#4a240c',roughness:.22,metalness:0,clearcoat:1,clearcoatRoughness:.015,envMapIntensity:2.1,ior:1.6});em.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vE;').replace('#include <begin_vertex>','#include <begin_vertex>\nvE=position/.0225;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vE;').replace('#include <color_fragment>',`{vec2 d=vE.xy+vec2(-.06,.04);float r=length(d),a=atan(d.y,d.x);vec3 c=diffuseColor.rgb*(.55+.35*sin(a*37.)*sin(a*17.+2.)*.5+.95*smoothstep(.3,-.7,d.y));c*=smoothstep(.88,.62,r)*.92+.05;float pu=length(d*vec2(1.,2.05));c*=smoothstep(.40,.50,pu);diffuseColor.rgb=c;}`)};
    const eg=new THREE.SphereGeometry(.0225,24,18),lg=new THREE.SphereGeometry(.0243,20,8,0,Math.PI*2,0,Math.PI/2),lm=new THREE.MeshStandardMaterial({color:C(cfg.coat.skin??'#2a2322').lerp(C(cfg.coat.base??'#444'),.35).multiplyScalar(.6),roughness:.7,side:THREE.DoubleSide});this.lids=[];for(const s of[-1,1]){const e=new THREE.Mesh(eg,em);e.position.set(info.eye[0],info.eye[1],s*(info.eye[2]-.0075)).sub(this.rest.head);e.scale.set(1.08,.92,.86);this.bone.head.add(e);const l=new THREE.Mesh(lg,lm);l.position.copy(e.position);l.scale.copy(e.scale);l.userData.s=s;this.bone.head.add(l);this.lids.push(l)}this.blink=2;this.shut=0;this.pa=0;this.patT=0;this.lie=0;this.lieTo=0;this.nap=0;this.doze=0;this.dozeTo=0;this.dzT=0;this.cock=[0,0];this.flat=0;this.flatTo=0;this.deep=0;this.W={};
    this.hair=new Hair(this);this.pivot=new THREE.Object3D();this.pivot.add(this.group,this.hair.mesh);this.g={...GAITS.gallop};this.mix={a:'gallop',b:'gallop',t:1};this.v=0;this.f=Math.sqrt(this.scale*info.L);this.nominal=10.2*this.f;this.vt=this.nominal;this.om=0;this.ax=0;this.lean=0;this.look=0;this.spr={};this.move=null;this.events=[];this.lift=0;this.speed=0;this.hits=[];this.R={};const r=this.rest,v=(a,b)=>[r[b].x-r[a].x,r[b].y-r[a].y];
    const seg=(k,a,b)=>{const q=v(a,b);this.R[k]={l:hypot(...q),a:atan2(q[1],q[0])}};seg('hum','humL','radL');seg('rad','radL','fcanL');seg('fcan','fcanL','fpasL');seg('fem','femL','tibL');seg('tib','tibL','hcanL');seg('hcan','hcanL','hpasL')}
  // speed decides the gait; the page only ever asks for a speed
  setGait(n){this.nominal=NOM[n]*this.f;this.vt=this.nominal}
  start(n){this.setGait(n);this.v=this.vt;this.stand=0;this.mix={a:n,b:n,t:1}}
  get standTo(){return this.vt>0?0:1}set standTo(x){this.vt=x?0:this.nominal}
  jump(){if(this.up())return false;if(this.move||this.v<2.6*this.f)return false;const vj=clamp(this.v,5.2*this.f,9.5*this.f),pow=(this.cfg.stats?.[2]??6)+(this.cfg.stats?.[3]??6),Ta=(.66+.014*pow)*(this.feather||1),tp=min(.30,1.34*this.scale*this.info.L/vj);this.move={k:'jump',t:0,vj,Ta,t1:.14,t2:.14+tp,t3:.14+tp+Ta,t4:.39+tp+Ta,end:.72+tp+Ta};return true}
  // lying down: true while the horse still has to get up
  up(){if(this.lie>0)return true;this.dozeTo=0;return false}
  rest_(on=!this.dozeTo){if(on&&(this.move||this.v>.3||this.lie>0))return false;this.dozeTo=on?1:0;if(on){this.grazeTo=0;this.dzT=0;this.dzS=Math.random()<.5?0:1}return true}
  // only a gravely ill horse goes down: kneels, sinks, then lies flat on its side
  collapse(now){this.dozeTo=0;this.grazeTo=0;this.lieTo=this.flatTo=1;if(now){this.vt=this.v=0;this.stand=1;this.lie=this.LF=this.LH=this.flat=1}}
  recover(){this.flatTo=0;this.wantUp=1}
  pat(){this.patT=2.6}
  // where the lips will be when the head is down at height y
  muzzleX(y){const r=this.rest,p=Math.max(0,r.neck1.y-.125-y/this.scale-.52*this.info.headL),L=Math.hypot(r.head.x-r.neck1.x,r.head.y-r.neck1.y);return(r.neck1.x-.045+Math.sqrt(Math.max(.05,L*L-p*p))*.97+.20*this.info.headL)*this.scale}
  stomp(){if(this.up())return false;if(this.move)return false;this.move={k:'stomp',t:0,end:.95,hitAt:.55};return true}
  kick(){if(this.up())return false;if(this.move)return false;this.move={k:'kick',t:0,end:1.22,hitAt:.47};return true}
  rear(){if(this.up())return false;if(this.move)return false;this.move={k:'rear',t:0,end:2.65,hitAt:1.84};return true}
  update(dt,t,wind=1){this.frame++;const La0=this.info.L,f=this.f;let mv=this.move;this.events.length=0;
    if(mv){const was=mv.t;mv.t+=dt;if(mv.k=='jump'){this.v+=(mv.vj-this.v)*(1-Math.exp(-dt*7));for(const[e,at]of[['takeoff',mv.t2],['land',mv.t3],['land2',mv.t4]])if(was<at&&mv.t>=at)this.events.push(e);if(was<mv.t4&&mv.t>=mv.t4){const g=this.v>7.2*f?'gallop':'canter';this.mix={a:g,b:g,t:1};this.phase=Math.ceil(this.phase)+.02}}
      else{this.v*=Math.exp(-dt*5);if(was<mv.hitAt&&mv.t>=mv.hitAt)this.events.push(mv.k)}if(mv.t>=mv.end)mv=this.move=null}
    if(this.vt>.05||mv||this.grazeTo)this.dozeTo=0;this.doze+=((this.dozeTo&&this.v<.05?1:0)-this.doze)*(1-Math.exp(-dt*(this.dozeTo?1.5:3)));if(this.doze>.02){this.dzT+=dt;const c=(Math.floor(this.dzT/15)+(this.dzS||0))%2;for(let i=0;i<2;i++)this.cock[i]+=((c==i?1:0)*this.doze-this.cock[i])*(1-Math.exp(-dt*2.4))}else this.cock[0]=this.cock[1]=0;
    this.flat=clamp(this.flat+dt*(this.flatTo&&this.lie>=1?1/2.4:this.flatTo?0:-1/2),0,1);if(this.wantUp&&this.flat<=0){this.lieTo=0;if(this.lie<=0)this.wantUp=0}const fl=sm(0,1,this.flat);this.lie=clamp(this.lie+dt*(this.lieTo?1/2.9:-1/2.1),0,1);if(this.lie>0){this.v=0}const lie=this.lie,LF=this.lieTo?sm(0,.62,lie):sm(.40,1,lie),LH=this.lieTo?sm(.30,1,lie):sm(.0,.66,lie);
    this.LF=(this.LF??0)+(LF-(this.LF??0))*(1-Math.exp(-dt*9));this.LH=(this.LH??0)+(LH-(this.LH??0))*(1-Math.exp(-dt*9));if(!lie&&this.LF<.002)this.LF=this.LH=0;this.nap=clamp(this.nap+dt*-.8,-.45,1);
    const quiet=this.v<.1&&!mv&&!this.grazeTo&&lie<=0;this.nodT=(this.nodT??2)-dt;if(this.nodT<0){this.nodT=this.doze>.3?9+Math.random()*9:2.2+Math.random()*5.5;this.nodA=(.6+.4*Math.random())*(this.doze>.3?.45:1);this.nodP=0;this.lookTo=Math.random()<.6?0:(Math.random()-.5)*1.1}
    this.nodP=min(1,(this.nodP??1)+dt/1.7);const np=this.nodP,toss=quiet?(this.nodA||0)*(np<1?-.55*sin(PI*sm(0,.34,np))*(1-sm(.30,.42,np))+sin(PI*clamp((np-.30)/.42,0,1))*(np>.30&&np<.72?1:0)-.22*sin(PI*clamp((np-.70)/.30,0,1)):0):0;this.toss=(this.toss??0)+(toss-(this.toss??0))*(1-Math.exp(-dt*11));this.lookS=(this.lookS??0)+((quiet&&this.doze<.3?this.lookTo||0:0)-(this.lookS??0))*(1-Math.exp(-dt*1.8));
    this.swT=(this.swT??3)-dt;if(this.swT<0){this.swT=2+Math.random()*4.5;this.swA=(Math.random()<.5?-1:1)*(.7+.5*Math.random());this.swP=0}this.swP=min(1,(this.swP??1)+dt/1.25);this.patT=max(0,this.patT-dt);this.pa+=((this.patT>.5?1:0)-this.pa)*(1-Math.exp(-dt*(this.patT>.5?1.9:1.5)));
    this.blink-=dt;if(this.blink<-.17)this.blink=1.6+5*Math.abs(sin(t*7.7+this.phase));const shut=max(this.blink<0?sin(PI*clamp(-this.blink/.17,0,1)):0,.60*this.pa,.66*sm(.3,1,this.doze),.5*lie);this.shut+=(shut-this.shut)*(1-Math.exp(-dt*45));for(const l of this.lids)l.rotation.x=l.userData.s*lerp(-.86,1.42,this.shut);
    // momentum: heavy horses gather speed slowly and need room to stop
    if(lie>0)this.v=0;const v0=this.v,mass=clamp(Math.sqrt((this.cfg.kg??480)/480),.7,1.4);if(!mv&&lie<=0){const dv=this.vt-this.v,up=(this.v<4*f?3.6:4.4)/mass,dn=(this.vt<.1?6.4:5)/mass;this.v+=clamp(dv,-dn*dt,up*dt);if(this.vt<.05&&this.v<.05)this.v=0}
    const rawAx=dt?(this.v-v0)/dt:0;this.ax+=(rawAx*(mv?0:1)-this.ax)*(1-Math.exp(-dt*7));
    // pick the gait from the speed, with some give so it does not flicker
    const m=this.mix;m.t=min(1,m.t+dt/.50);if(m.t>=1&&!mv){let g=ORDER.indexOf(m.b);const s=this.v/f;if(g<3&&s>UP[g])g++;else if(g>0&&s<DOWN[g-1])g--;if(ORDER[g]!=m.b)this.mix={a:m.b,b:ORDER[g],t:0,da:m.db||0,db:enter(GAITS[m.b],GAITS[ORDER[g]],m.db||0)}}
    const M=this.mix,w=sm(0,1,M.t),A=GAITS[M.a],B=GAITS[M.b],still=this.vt<.05&&this.v<.35;this.stand=clamp(this.stand+((still?1:0)-this.stand)*(1-Math.exp(-dt*(still?3.6:7))),0,1);this.graze+=((this.grazeTo&&(still||this.v<.75*f&&this.vt<.6*f)?1:0)-this.graze)*(1-Math.exp(-dt*1.7));
    // a grazing horse sweeps its muzzle over the ground, tears a few mouthfuls with a short jerk, then lifts its nose a little and chews
    if(this.graze>.05){const G=this.gzs??={t:0,n:3,ch:0,yaw:0,to:0,tug:0,up:0,gap:.5,ea:0,lead:Math.random()<.5?0:1};G.t+=dt;G.tug*=Math.exp(-dt*7.5);if(G.ch>0){G.ch-=dt;if(G.ch<=0){G.n=3+floor(Math.random()*5);G.t=0;G.to=(Math.random()-.5)*1.25}}else if(G.t>G.gap){G.t=0;G.gap=.55+Math.random()*.5;G.tug=1;G.sg=Math.random()<.5?-1:1;G.to=clamp(G.to+(Math.random()-.5)*.42,-.62,.62);if(--G.n<0){G.ch=1.6+Math.random()*2.4;G.hi=.05+Math.random()*.16}}G.up+=((G.ch>0?G.hi:0)-G.up)*(1-Math.exp(-dt*3.2));G.yaw+=(G.to-G.yaw)*(1-Math.exp(-dt*1.7))}
    const sd=sm(0,1,this.stand),gz=sm(0,1,this.graze),calm=1-sd,DAMP={heave:1,pitch:1,tuck:1,nod:1,roll:1,yaw:1,tail:1};const L=(k)=>lerp(A[k],B[k],w)*(DAMP[k]?calm:1);
    // longer strides first, faster strides second, and never a sliding hoof
    const S0=L('S')*La0*this.scale,hz0=L('hz')/Math.sqrt(this.scale),q=clamp(Math.pow(max(this.v,.05)/(S0*hz0),.55),.50,1.10);const hz=this.v/(S0*q);this.q=q;const qs=q;this.speed=this.v;
    const p0r=this.phase;if(!mv||mv.k!='jump'||mv.t>mv.t4)this.phase+=dt*hz;const da=M.da||0,db=M.db||0,ph=this.phase+da+wr5(db-da)*w,p0=p0r+da+wr5(db-da)*w;
    this.om=this.om||0;this.omS=(this.omS??0)+(this.om-(this.omS??0))*(1-Math.exp(-dt*3.4));this.lean+=(-clamp(Math.atan(this.v*this.omS/9.8)*.92-(this.om-this.omS)*.035,-.34,.34)-this.lean)*(1-Math.exp(-dt*9));this.look+=(clamp(this.om*.30,-.50,.50)-this.look)*(1-Math.exp(-dt*6));
    const spring=(n,x,k,c)=>{const s=this.spr[n]??={x,v:0};if(dt){const N=dt>.02?3:2,e=dt/N;for(let i=0;i<N;i++){s.v+=(k*(x-s.x)-c*s.v)*e;s.x+=s.v*e}}return s.x};
    this.sink??=(this.rest.root.y-.505);const brk=clamp(-this.ax/5,0,1)*sm(.6,3.5,this.v),acc=clamp(this.ax/4,0,1)*sm(.2,1.5,this.v),MS=mv?[moveState(mv,this.v,this.scale,0),moveState(mv,this.v,this.scale,1)]:null,X=MS?.[0],mw=X?X.w:0;
    const r=this.rest,b=this.bone,La=this.info.L,car=this.cfg.carriage??0;
    const heave=L('heave')*cos(TAU*(ph-L('hp'))*(w<.5?A.h2:B.h2))*q*(1-mw)+L('heave')*.22*cos(TAU*2*(ph-L('hp')-.08))*((w<.5?A.h2:B.h2)==1?1:0)*(1-mw),pit=(1-mw)*L('pitch')*cos(TAU*(ph-L('p2'))),tuck=L('tuck');
    const jolt=spring('jolt',0,210,17);const pt=spring('pt',pit+.012-.078*gz*(1-sm(.2,.9,this.grazeY??0))+.085*brk+.035*acc,420,34)*(1-mw)+mw*(X?X.pitch:0)-(this.LF-this.LH)*this.sink/1.05;const flex=-tuck*cos(TAU*(ph-.02))*.62*(1-mw)+tuck*.05-.16*brk+mw*(X?X.flex:0); // hind end tucks under at hind touchdown
    let rx=r.root.x,ry=r.root.y-.012-.03*calm*(w*(m.b=='gallop')+(1-w)*(m.a=='gallop'))+heave+sd*.004*sin(t*1.7)-.055*brk+jolt+mw*(X?X.drop:0)-this.sink*(this.LF+this.LH)/2;
    const W=this.W,set=(n,wr,pr)=>{b[n].rotation.z=wr-pr;W[n]=wr};
    const pel=pt-flex,che=pt+flex*.28;
    if(X&&X.pin){const e=rot([r.pelvis.x-r.root.x,r.pelvis.y-r.root.y],pt),g=rot([r.femL.x-r.pelvis.x,r.femL.y-r.pelvis.y],pel);rx=lerp(rx,r.femL.x+X.hx-e[0]-g[0],mw);ry=lerp(ry,r.femL.y+X.hy-e[1]-g[1],mw)}
    if(X&&X.pinF){const e=rot([r.chest.x-r.root.x,r.chest.y-r.root.y],pt),g=rot([r.scapL.x-r.chest.x,r.scapL.y-r.chest.y],che);rx=lerp(rx,r.scapL.x+X.hx-e[0]-g[0],mw);ry=lerp(ry,r.scapL.y+X.hy-e[1]-g[1],mw)}
    if(fl)ry=lerp(ry,.30,fl);b.root.position.set(rx,ry,0);b.root.rotation.z=pt;set('pelvis',pel,pt);set('chest',che,pt);
    // hips roll and swing over the loaded hind leg, ribs and neck answer the other way
    const bd=this.look+this.lookS*.7,roll=L('roll')*(1-mw),yaw=L('yaw')*(1-mw),wv=TAU*(ph-.12),wander=.035*sin(t*.61)+.02*sin(t*1.37+2),side=.03*sin(t*.43+1);
    b.root.rotation.x=roll*.25*sin(wv)-.10*this.LH*(1-fl)-1.44*fl;b.pelvis.rotation.x=roll*sin(wv)-.26*this.LH*(1-fl)+.075*(this.cock[1]-this.cock[0]);b.pelvis.rotation.y=yaw*sin(wv)-this.look*.16;b.chest.rotation.x=-roll*.55*sin(wv-.5);b.chest.rotation.y=-yaw*.7*sin(wv-.4)+this.look*.22;
    {const G=this.gzs,l=G?gz*(1-sm(.2,.9,this.grazeY??0)):0,gy=l?G.yaw*l:0,j=l?(G.sg||1)*G.tug*l:0;b.neck1.rotation.y=.13*fl+yaw*.7*sin(wv-.6)+side*.5+bd*.42+gy*.52;b.neck2.rotation.y=yaw*.5*sin(wv-.9)+side*.5+bd*.36+gy*.34;b.neck3.rotation.y=side*.4+bd*.24+gy*.10;b.head.rotation.x=roll*.5*sin(wv-1.2)+j*.10+(l&&G.ch>0?.035*sin(t*8.6)*l:0);b.head.rotation.y=j*.09-gy*.12}
    const act=[0,0,0,0];const ay=(heave-2*(this._h1??heave)+(this._h2??heave));this._h2=this._h1;this._h1=heave;this.jv=(this.jv??0);this.jx=(this.jx??0);if(dt){const h=min(dt,.03);this.jv+=(-ay/(h*h)*.9-this.jx*420-this.jv*13)*h;this.jx=clamp(this.jx+this.jv*h,-.03,.03)}this.mesh.material.userData.u.uJig.value=this.jx;
    const at=(o,ang,a,c)=>{const q=rot([r[c].x-r[a].x,r[c].y-r[a].y],ang);return[o[0]+q[0],o[1]+q[1]]};
    const pP=at([rx,ry],pt,'root','pelvis'),cP=at([rx,ry],pt,'root','chest');
    // neck and head: stretch and nod in rhythm, head stays level
    const nod=L('nod')*cos(TAU*((w<.5?A:B)===GAITS.walk||(w<.5?A:B)===GAITS.trot?2:1)*(ph-.10))*(1-mw),nk0=spring('nk',.24*brk-.10*acc+mw*(X?X.neck:0)+lerp(lerp(L('neck')*(1-.75*car),-.06*(1-car)+.03*sin(t*.8),sd)+nod+car*.10+wander*(1+sd*.8)-this.pa*.05+this.toss*.34*(1-this.pa)+.30*this.LF*(1-1.9*fl)-(.40+.03*sin(t*.55))*this.doze,0,gz),240,21),lag=L('nod')*cos(TAU*(ph-.2));
    // share of the bend at each joint. Standing: spread out. Feeding: mostly at the base, so the topline stays long
    let nk=nk0,s1=lerp(.42,.84,gz),s2=lerp(.80,.95,gz),s3=lerp(1.05,1,gz);const drop1=[-.005*gz,-.115*gz],GS=this.gzs,low=gz*(1-sm(.2,.9,this.grazeY??0)),tug=(GS?.tug||0)*low;
    if(gz>.001){const seg=(a,c)=>[r[c].x-r[a].x,r[c].y-r[a].y],hD=this.info.headD,hL=this.info.headL*.98,tip=[this.info.headA[0]+hD[0]*hL-r.head.x,this.info.headA[1]+hD[1]*hL-r.head.y],gy=this.grazeY??.03,yT=gy/this.scale+low*((GS?.up||0)+.055*tug),hg=lerp(-.44,-.10,sm(.2,1.1,yT))+.020*sin(t*8.6)*(GS?.ch>0?1:.35)-.13*tug+low*(GS?.up||0)*.6;
      const n1=at([cP[0],cP[1]],che,'chest','neck1');n1[0]-=.005;n1[1]-=.115;const N=[[seg('neck1','neck2'),.84],[seg('neck2','neck3'),.95],[seg('neck3','head'),1]],yAt=A=>{let y=n1[1];for(const[g,sh]of N)y+=rot(g,che+A*sh)[1];return y+rot(tip,hg)[1]};
      let lo=-2.0,hi=.1;for(let n=0;n<14;n++){const m2=(lo+hi)/2;yAt(m2)<yT?lo=m2:hi=m2}nk=nk0+(lo+hi)/2*gz;this._hg=hg}
    {const o=b.neck1.userData.r,v=rot(drop1,-che);b.neck1.position.set(o.x+v[0],o.y+v[1],o.z)}
    const ar=lerp(lerp(AR[M.a],AR[M.b],w),1,sd)*(1-gz)*(1-fl)*(1-mw*.6),A1=(.01+.10*car)*ar,A2=.05*ar,A3=-.11*ar;
    set('neck1',che+nk*s1+A1,che);set('neck2',che+nk*s2+A2,che+nk*s1+A1);set('neck3',che+nk*s3+lag*.2+A3,che+nk*s2+A2);const hd=lerp(lerp(L('head')*(1-.9*car),.02,sd)-car*.20+che*.35-lag*.35+nk*.10,this._hg??-.4,gz)-.16*brk+.05*this.pa+.06*this.doze+mw*(X?X.head+X.pitch*.25:0);set('head',hd-.30*ar+this.toss*.42*(1-this.pa),che+nk*s3+lag*.2+A3);
    const eb=-.5*sm(5,11,this.speed)-(mv&&mv.k=='kick'?.95*mw:0)-.50*this.pa-.25*this.doze;for(const s of PHI){b['ear'+s].rotation.z=-eb*.9+.05*sin(t*3+(s=='L'?1:0));b['ear'+s].rotation.x=(s=='L'?-1:1)*(.10+.42*this.doze+.06*sin(t*2.1)+gz*(.20+.22*max(0,sin(t*.7+(s=='L'?0:2.2)))));if(gz>.05)b['ear'+s].rotation.z+=gz*.30*max(0,sin(t*.43+(s=='L'?2:.4)))}
    this.hits.length=0;
    PHI.forEach((s,i)=>{
      for(const front of[0,1]){const pi=front?2+i:i,oa=da-A.ph[pi],ob=db-B.ph[pi],off=ph-(this.phase+oa+wr5(ob-oa)*w),q=ph-off,TA=front?A.F:A.H,TB=front?B.F:B.H;const u=samp(TA.t,q),v=w<1?samp(TB.t,q):null;const k=v?u.map((x,j)=>lerp(x,v[j],w)):(w>=1?samp(TB.t,q):u);if(sd>0){const reach=gz*(1-sm(.1,.6,this.grazeY??0));const ld=(this.gzs?.lead??1)==i,rs=[front?(ld?.27:-.17)*reach:-.045+(ld?-.13:.10)*reach,.215+.0,0,0,0];if(sd<.9&&front&&gz>.2&&!i){const e=k[0];this.gl0=e}if(sd<.35&&front&&gz>.2&&i&&this.gzs)this.gzs.lead=k[0]>(this.gl0??0)?1:0;if(!front&&this.cock[i]>.002){const c=this.cock[i],up=sin(PI*min(1,c))*.03;rs[0]=lerp(rs[0],.10,c);rs[1]=lerp(.215,TIP,c)+up;rs[2]=-50*c;rs[3]=-24*c}for(let j=0;j<5;j++)k[j]=lerp(k[j],rs[j],sd)}k[0]*=qs;if(this.deep){const e=max(0,k[1]-.215)*this.deep*lerp(HI[M.a],HI[M.b],w)*calm;k[1]+=e;k[4]*=1+.22*this.deep*calm}const mk_=MS&&(front?MS[i].F:MS[i].H);if(mk_)for(let j=0;j<5;j++)k[j]=lerp(k[j],mk_[j]??0,mw);
        const X0=(front?.545:-.665)+(front?.05*brk:.17*brk),fet=[X0+(k[0])*La,k[1]>0?k[1]*(1+(La-1)*sm(.2,.5,k[1])):k[1]];if(this.gnd)fet[1]+=this.gnd[pi];let dh=k[2]*D,dp=k[3]*D;if(front&&X&&X.bl*mw>0){const bl=X.bl*mw,c=rot([fet[0]-r.chest.x,fet[1]-r.chest.y],che),lx=cP[0]+c[0],ly=cP[1]+c[1];fet[0]=lerp(fet[0],lx,bl);fet[1]=lerp(fet[1],ly,bl);dh+=che*bl;dp+=che*bl}const duty=lerp(TA.duty,TB.duty,w);
        const wr=(a)=>((a%1)+1)%1;{const s0=wr(q)/duty;act[(front?0:2)+i]=s0<1?Math.pow(sin(PI*min(1,s0*.92+.08)),.8):.25*sm(.55,1,(wr(q)-duty)/(1-duty))}if(dt&&!mv&&calm>.5&&wr(p0-off)>.5&&wr(q)<.5)this.hits.push([fet[0]*this.scale,r[(front?'fpas':'hpas')+s].z*this.scale]);
        if(front){const h=this.R.hum,rd=this.R.rad,cn=this.R.fcan,plant=k[1]<.30?1:sm(.62,.30,k[1]);
          const sc=.42*Math.tanh((fet[0]-X0)*.95/.42)+.10*sm(.3,.8,k[1])*(X&&X.bl?1-X.bl*mw:1),wS=che+sc;let Sx=at(at(cP,che,'chest','scap'+s),wS,'scap'+s,'hum'+s);
          // the blade also glides over the ribs: forward and up as the leg reaches, back and down as it drives
          const gl=[.05*Math.tanh((fet[0]-X0)*2),.030*sm(.3,.75,k[1])-.012*act[i]];Sx=[Sx[0]+gl[0],Sx[1]+gl[1]];
          const cp=max(.02,k[4]*D),Rs=c=>sqrt(rd.l**2+cn.l**2+2*rd.l*cn.l*cos(c));let dx=fet[0]-Sx[0],dy=fet[1]-Sx[1],dd=hypot(dx,dy),Re=Rs(cp);const mxl=sqrt(h.l**2+Re*Re+2*h.l*Re*cos(26*D)),d1=min(softmin(dd,mxl,.04),mxl),d2=max(d1,abs(Re-h.l)+.02);
          const th=atan2(dy,dx),raw=wrapA(th-acos(clamp((h.l**2+d2*d2-Re*Re)/(2*h.l*d2),-1,1))-h.a-wS);
          const hi=.50,lo=-.62,wr_=raw>0?hi*Math.tanh(raw/hi):lo*Math.tanh(raw/lo),wh=wS+wr_,ha=h.a+wh;
          let E=[Sx[0]+cos(ha)*h.l,Sx[1]+sin(ha)*h.l],ex=fet[0]-E[0],ey=fet[1]-E[1],el=hypot(ex,ey)||1e-4;
          // what is left over: first the sling gives a little, then the knee bends or straightens
          const err=el-Re,lim=lerp(.03,.10,plant),give=lim*Math.tanh(err/lim),sx=ex/el*give,sy=ey/el*give;E=[E[0]+sx,E[1]+sy];ex-=sx;ey-=sy;el=max(hypot(ex,ey),.16);const full=Rs(.02);el=min(el,full);const c=acos(clamp((el*el-rd.l**2-cn.l**2)/(2*rd.l*cn.l),-1,1));this.dbg&&hypot(ex,ey)>full+.004&&this.dbg('F',wr(q),hypot(ex,ey)-full);
          {const o=b['hum'+s].userData.r,v=rot([gl[0]+sx,gl[1]+sy],-wS);b['hum'+s].position.set(o.x+v[0],o.y+v[1],o.z)}
          const ed=atan2(ey,ex),ra=ed+Math.asin(clamp(cn.l*sin(c)/el,-1,1)),K=[E[0]+cos(ra)*rd.l,E[1]+sin(ra)*rd.l],F=[E[0]+ex/hypot(ex,ey)*el,E[1]+ey/hypot(ex,ey)*el],ca=atan2(F[1]-K[1],F[0]-K[0]),wrad=wh+wrapA(ra-rd.a-wh),wc=wrad+wrapA(ca-cn.a-wrad);
          set('scap'+s,wS,che);b['scap'+s].rotation.x=-(b.chest.rotation.x+b.root.rotation.x);set('hum'+s,wh,wS);set('rad'+s,wrad,wh);set('fcan'+s,wc,wrad);set('fpas'+s,dp,wc);set('fhoof'+s,dh,dp)}
        else{const Hp=at(pP,pel,'pelvis','fem'+s),f=this.R.fem,ti=this.R.tib,cn=this.R.hcan;let dx=fet[0]-Hp[0],dy=fet[1]-Hp[1],dd=hypot(dx,dy);const r1=ti.a-f.a,r2=cn.a-ti.a;const end=e=>{const a2=r1-e,a3=a2+r2+e*1.06;return[f.l+ti.l*cos(a2)+cn.l*cos(a3),ti.l*sin(a2)+cn.l*sin(a3)]};
          let lo=-.68,hi=1.45;this.dbg&&dd>hypot(...end(lo))&&this.dbg('H',wr(q),dd-hypot(...end(lo)));for(let n=0;n<15;n++){const md=(lo+hi)/2;hypot(...end(md))>dd?lo=md:hi=md}const e=(lo+hi)/2,z=end(e),fa=atan2(dy,dx)-atan2(z[1],z[0]);
          const wf=fa-f.a,wt=fa+r1-e-ti.a,wc=fa+r1-e+r2+e*1.06-cn.a;const n2=x=>atan2(sin(x),cos(x));const a=n2(wf),bq=a+n2(wt-wf),cq=bq+n2(wc-wt);set('fem'+s,a,pel);b['fem'+s].rotation.x=-(b.pelvis.rotation.x+b.root.rotation.x);set('tib'+s,bq,a);set('hcan'+s,cq,bq);set('hpas'+s,dp,cq);set('hhoof'+s,dh,dp)}
      }});
    if(this.LF>0)PHI.forEach((s,i)=>{const o=i?1:-1,f=sm(.18,.80,this.LF),h=sm(.22,.85,this.LH),go=(k,ch)=>{let pr=null,po=null;for(const[n,to]of ch){const nw=lerp(W[n],to,k);b[n].rotation.z=nw-(pr??W[po]);pr=nw}};
      const g=(k,par,ch)=>{let pr=W[par];for(const[n,to]of ch){const nw=lerp(W[n],to,k);b[n].rotation.z=nw-pr;pr=nw}};
      const S1=lerp(.06,0,fl),mix=(a,c)=>lerp(a,c,fl),near=i==1; // legs swing out to the near side, the horse sits on the far hip
      g(f,'chest',[['scap'+s,S1],['hum'+s,mix(-.10,.05)],['rad'+s,mix(1.28+.08*i,near?.30:.05)],['fcan'+s,mix(-1.55,near?-.25:-.35)],['fpas'+s,mix(-1.6,-.5)],['fhoof'+s,mix(-1.9,-.6)]]);b['rad'+s].rotation.y=-o*.16*f*(1-fl);
      g(h,'pelvis',[['fem'+s,mix(near?.62:.74,.12)],['tib'+s,mix(near?-.24:-.12,near?-.30:-.12)],['hcan'+s,mix(near?1.40:1.44,near?.15:.30)],['hpas'+s,mix(1.25,.1)],['hhoof'+s,mix(1.15,-.1)]]);b['fem'+s].rotation.y=-(near?.42:.30)*h*(1-fl);
      const rl=b.root.rotation.x;b['scap'+s].rotation.x=-(b.chest.rotation.x+rl)*(1-fl)+(near?.16:-.05)*fl;b['fem'+s].rotation.x=-(b.pelvis.rotation.x+rl)*(1-fl)+(near?.18:-.02)*fl});
    else for(const s of PHI){b['rad'+s].rotation.y=0;b['fem'+s].rotation.y=0}
    if(X){if(mv.k!='jump'){const p=X.pinF?sm(.2,.45,mv.t)*(1-sm(.6,.8,mv.t)):X.bl;act[2]=act[3]=max(act[2],p);act[0]=act[1]=.6*p}else{const p=sm(mv.t1,mv.t2,mv.t)*(1-sm(mv.t2,mv.t2+.2,mv.t));act[2]=act[3]=p;const l=sm(mv.t3,mv.t3+.05,mv.t)*(1-sm(mv.t4,mv.end,mv.t));act[0]=act[1]=l}}
    for(const e of this.events){if(e=='land')this.spr.jolt.v=-.95;if(e=='land2')this.spr.jolt.v=-.5;if(e=='kick'){this.spr.jolt.v=.4;continue}if(e=='stomp'||e=='rear'){this.spr.jolt.v=e=='rear'?-1.5:-1.05;for(const s of PHI)this.hits.push([.62*this.scale,r['fpas'+s].z*this.scale,3])}else for(const s of PHI)this.hits.push([(e=='land'?.9:-.8)*this.scale,r['fpas'+s].z*this.scale,2])}
    this.mesh.material.userData.u.uAct.value.set(...act.map(x=>x*(mv?1:calm)));
    this.group.position.y=(X?X.lift:0);this.group.rotation.x=this.lean;
    // simulate the hair in the horse's own frame; the pivot turns the finished horse to its heading
    this.pivot.matrixWorld.identity();this.group.updateMatrixWorld(true);if(dt&&!this.hairOff)this.hair.step(dt,this.speed*wind,t,max(L('tail'),mw*(X?.k2??.6)),this.v*this.om,X?X.yacc*mw:0,lerp(.45,1,sd)*(1-gz*.3)*105*(this.swA||0)*sin(TAU*1.25*(this.swP??1))*(this.swP<1?Math.pow(sin(PI*this.swP),.7):0))}
}
Horse.prototype.dispose=function(){if(this.charm?.w)this.charm.w.off();this.pivot.removeFromParent();this.mesh.material.dispose();this.mesh.skeleton.dispose();this.hair.geo.dispose();this.hair.mesh.material.dispose()};
export{sm,lerp,clamp,mul,NOISE};
