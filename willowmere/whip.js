// The whip: a braided stock in the hand and a long leather thong that really swings. It cracks in the air to frighten wild animals.
import * as THREE from 'three';
import{tint,merge}from'./world.js';
const{sin,cos,min,max,PI,exp,hypot}=Math,clamp=(x,a,b)=>max(a,min(b,x)),lerp=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const N=36,LEN=2.75,SL=LEN/(N-1),K=6;
export const WIND=.24,CRACK=.40,AGAIN=.62,REACH=3.5;
let stG,coG;
const stock=()=>{if(stG)return stG;const L=[],a=(g,c,c2)=>L.push(tint(g.index?g.toNonIndexed():g,c,c2)),cy=(r0,r1,y0,y1,c,c2)=>{const g=new THREE.CylinderGeometry(r1,r0,y1-y0,12);g.translate(0,(y0+y1)/2,0);a(g,c,c2)};cy(.0135,.0115,-.07,.17,'#3a2114','#54321d');cy(.0165,.0165,-.085,-.068,'#8a6a3c');cy(.0155,.0155,.058,.070,'#8a6a3c');cy(.0115,.0085,.17,.20,'#6a4326');
  for(const s of[1,-1])for(let k=0;k<2;k++){const P=[];for(let i=0;i<=40;i++){const u=i/40,t=s*u*PI*7+k*PI,r=lerp(.0136,.0118,u);P.push(V(cos(t)*r,lerp(-.066,.165,u),sin(t)*r))}a(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P),60,.0021,4),'#6b4226','#7d5230')}
  return stG=merge(L)};
const coil=()=>{if(coG)return coG;const P=[];for(let i=0;i<=96;i++){const u=i/96,t=u*PI*8,r=.092+.010*sin(t*.5+1)+.006*sin(t*3);P.push(V(cos(t)*r,sin(t)*r*1.18,(u-.5)*.030+.005*sin(t*1.7)))}const A=tint(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P),150,.0068,6),'#4a2b19','#6e4527').toNonIndexed(),B=stock().clone();B.applyMatrix4(new THREE.Matrix4().makeRotationZ(-.35).setPosition(.075,-.02,.012));const C=tint(new THREE.TorusGeometry(.024,.006,6,14),'#2c1a10').toNonIndexed();C.applyMatrix4(new THREE.Matrix4().makeRotationY(PI/2).setPosition(0,.105,0));for(const g of[A,B,C])for(const k in g.attributes)if(!['position','normal','color','uv'].includes(k))g.deleteAttribute(k);return coG=merge([A,B,C])};
export class Whip{
  constructor(P,scene){this.P=P;this.t=-1;this.w=0;this.out=0;this.len=0;const m=this.mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.58});this.hold=new THREE.Mesh(stock(),m);this.hold.castShadow=true;this.hold.visible=false;
    const q=P.palm('R'),r=P.r,u=V().crossVectors(q.f,q.n).normalize();this.sg=u.dot(V().copy(r.index1R).sub(r.pinky1R))>0?1:-1;u.multiplyScalar(this.sg);this.hold.quaternion.setFromUnitVectors(V(0,1,0),u);this.hold.position.copy(q.f).multiplyScalar(.082).addScaledVector(q.n,.026);P.b.handR.add(this.hold);
    this.coil=new THREE.Mesh(coil(),m);this.coil.castShadow=true;this.coil.position.set(.035,-.085,.185);this.coil.rotation.set(-.16,-.12,.1);P.b.hips.add(this.coil);
    this.x=new Float64Array(N*3);this.v=new Float64Array(N*3);const g=this.g=new THREE.BufferGeometry(),I=[],C=new Float32Array(N*K*3),c1=new THREE.Color('#5b3822'),c2=new THREE.Color('#3f2516'),c3=new THREE.Color('#c9a56a');for(let i=0;i<N;i++)for(let k=0;k<K;k++){const c=i>N-4?c3:(i+k)%2?c1:c2;C.set([c.r,c.g,c.b],(i*K+k)*3);if(i<N-1){const a=i*K+k,b=i*K+(k+1)%K;I.push(a,a+K,b,b,a+K,b+K)}}
    for(const k of['position','normal'])g.setAttribute(k,new THREE.BufferAttribute(new Float32Array(N*K*3),3).setUsage(THREE.DynamicDrawUsage));g.setAttribute('color',new THREE.BufferAttribute(C,3));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(N*K*2),2));g.setIndex(I);this.th=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6,side:THREE.DoubleSide}));this.th.frustumCulled=false;this.th.castShadow=true;this.th.visible=false;scene.add(this.th);
    this.o=V();this.d=V();this.a=V();this.b=V();this.c=V();this.e=V();this.f=V();this.fresh=1;this.acc=0;this.a0=V()}
  dispose(){this.th.removeFromParent();this.g.dispose();this.th.material.dispose();this.mat.dispose()}
  get ready(){return this.t<0||this.t>AGAIN}
  get held(){return this.out>0}
  // aim: which way, seen from the body (0 is ahead, positive is left)
  crack(aim=0,ride=0){if(!this.ready)return false;if(!this.out){this.fresh=1;this.len=.12}this.out=1;this.t=0;this.aim=aim;this.ride=ride;this.keep=ride?1.5:3;return true}
  stow(){if(this.t<0||this.t>CRACK+.12)this.keep=0}
  // the arm. Call after the body has its pose; returns 'swish' or 'crack' at the right moment
  arm(dt,danger){const P=this.P;if(!this.out)return;let ev;const t0=this.t;this.t+=dt;const t=this.t;if(t0<WIND*.55&&t>=WIND*.55)ev='swish';if(t0<CRACK&&t>=CRACK)ev='crack';if(t>1&&!danger)this.keep-=dt;const away=this.keep<=0;if(t>.9&&away){this.len=max(0,this.len-dt*3.2);if(this.len<=.04){this.w-=dt*5;if(this.w<=0){this.w=0;this.out=0;this.t=-1}}}else{this.len=min(1,this.len+dt*6);this.w=min(1,this.w+dt*11)}
    const Y=P.r.hips.y,E=P.j.eyeY,R=this.ride,a=this.aim*(R?.75:.5),h=this.a,D=this.b,F=this.c,el=this.e,q=(o,x,y,z)=>o.set(x,y,z),
      rest=R?[[.24,Y+.30,.34],[.80,.55,.25],[.55,-.8,.2],[-.4,-1,.7]]:[[.20,Y+.02,.33],[.90,-.32,.12],[.18,-1,.02],[-.5,-1,.45]],wind=[[-.10,E+.17,.30],[-.80,.55,.12],[-.10,1,.02],[.25,-.3,1]],over=[[.24,E+.27,.24],[.15,1,0],[.75,.45,0],[.2,-.6,1]],hit=[[.57,E-.20,.15],[.95,.22,0],[.62,-.75,0],[0,-1,.5]],foll=[[.46,Y+.24,.18],[.90,-.40,0],[.60,-.80,0],[-.2,-1,.5]];
    const mix=(A,B,k)=>{const L=[h,D,F,el];for(let i=0;i<4;i++)L[i].set(lerp(A[i][0],B[i][0],k),lerp(A[i][1],B[i][1],k),lerp(A[i][2],B[i][2],k))};const m=WIND+(CRACK-WIND)*.45;if(t<WIND)mix(rest,wind,sm(0,WIND*.95,t));else if(t<m)mix(wind,over,((t-WIND)/(m-WIND))**1.6);else if(t<CRACK)mix(over,hit,1-(1-(t-m)/(CRACK-m))**1.6);else if(t<CRACK+.22)mix(hit,foll,sm(CRACK,CRACK+.22,t));else mix(foll,rest,sm(CRACK+.22,CRACK+.62,t));
    // the whole trunk goes into it
    const tw=t<WIND?-.42*sm(0,WIND,t):t<CRACK?lerp(-.42,.40,sm(WIND,CRACK,t)):.40*(1-sm(CRACK+.05,CRACK+.5,t)),ln=t<WIND?.10*sm(0,WIND,t):t<CRACK?lerp(.10,-.20,sm(WIND,CRACK,t)):-.20*(1-sm(CRACK+.05,CRACK+.5,t));P.b.chest.rotation.y+=tw*.7+a*.35;P.b.spine.rotation.y+=tw*.3+a*.25;P.b.spine.rotation.z+=ln;P.b.neck.rotation.y-=tw*.5;P.b.head.rotation.y-=tw*.4-a*.3;
    if(!R){const l=sm(0,WIND,t)*(1-sm(CRACK,CRACK+.45,t));P.b.uarmL.rotation.z+=l*lerp(.30,-.12,sm(WIND,CRACK,t));P.b.uarmL.rotation.x+=l*lerp(.45,.40,sm(WIND,CRACK,t));P.b.farmL.rotation.z+=l*.22}
    if(a){const c=cos(a),s=sin(a),ro=(v,ox=0,oz=0)=>{const x=v.x-ox,z=v.z-oz;v.x=ox+x*c+z*s;v.z=oz-x*s+z*c};ro(h,0,.14);ro(D);ro(F);ro(el)}
    D.normalize();F.addScaledVector(D,-F.dot(D)).normalize();this.f.crossVectors(D,F).multiplyScalar(this.sg);const w=sm(0,1,this.w);P.reach('R',h,w,el,P.face_('R',F,this.f));P.hand(1,lerp(.4,.98,w),lerp(.4,.95,w),dt);return ev}
  // the thong. psi: where the body faces, floor(x,z): height of the ground
  rope(dt,psi,floor){this.hold.visible=this.out>0;this.coil.visible=!this.out;this.th.visible=this.out>0&&this.len>.05;if(!this.out)return;const{x,v,o,d}=this,H=this.hold;H.updateWorldMatrix(true,false);o.set(0,.20,0).applyMatrix4(H.matrixWorld);d.set(0,1,0).transformDirection(H.matrixWorld);
    const sl=SL*max(.04,this.len);if(this.fresh||hypot(o.x-x[0],o.y-x[1],o.z-x[2])>3){this.fresh=0;this.a0.copy(o);for(let i=0;i<N;i++){x[i*3]=o.x-cos(psi)*i*sl*.4;x[i*3+1]=o.y-i*sl*.9;x[i*3+2]=o.z+sin(psi)*i*sl*.4}v.fill(0);this.l0=this.len}
    if(this.len>this.l0){const e=this.len/this.l0;for(let i=1;i<N;i++)for(let c=0;c<3;c++)x[i*3+c]=x[c]+(x[i*3+c]-x[c])*e}this.l0=max(.03,this.len);
    const A=psi+this.aim,ex=cos(A),ez=-sin(A),n=clamp(Math.ceil(dt*120-.01),1,6),h=dt/n,t1=this.t,L=LEN*this.len;
    const y=this.y??=new Float64Array(N*3);
    for(let s=1;s<=n;s++){const u=s/n,t=t1-dt+h*s,ax=lerp(this.a0.x,o.x,u),ay=lerp(this.a0.y,o.y,u),az=lerp(this.a0.z,o.z,u);
      // where a good throw wants the leather: first trailing up and back, then a loop that rolls out to the tip
      const wind=t<WIND,go=t>=WIND&&t<CRACK+.012,k=wind?.22*sm(.03,WIND,t):go?lerp(.35,1,sm(WIND,WIND+.05,t)):0,l=go?L*min(1,((t-WIND)/(CRACK-WIND)))**1.25:0,r=lerp(.30,.03,l/L),kk=1-(1-k)**(h*180);
      y.set(x);x[0]=ax;x[1]=ay;x[2]=az;
      for(let i=1;i<N;i++){const j=i*3,q=i*sl;x[j]+=v[j]*h;x[j+1]+=v[j+1]*h-9.8*h*h;x[j+2]+=v[j+2]*h;if(k>0){let f,g;if(wind){f=-q*.93;g=q*.16-.05*q*q}else if(q<l){f=q;g=.05*q*(1-l/L)}else{const e=q-l,c=PI*r;if(e<c){f=l+r*sin(e/r);g=r-r*cos(e/r)}else{f=l-(e-c);g=2*r+.05*(e-c)}}x[j]+=(ax+ex*f-x[j])*kk;x[j+1]+=(ay+g-x[j+1])*kk;x[j+2]+=(az+ez*f-x[j+2])*kk}else if(i<5){const b=[0,.6,.35,.18,.07][i];x[j]+=(ax+d.x*q-x[j])*b;x[j+1]+=(ay+d.y*q-x[j+1])*b;x[j+2]+=(az+d.z*q-x[j+2])*b}}
      // the leather keeps its length and does not like sharp bends
      const pull=(a,b,len,only)=>{const p=a*3,q=b*3,dx=x[q]-x[p],dy=x[q+1]-x[p+1],dz=x[q+2]-x[p+2],m=hypot(dx,dy,dz)||1e-6;if(only&&m>len)return;const e=(m-len)/m,wa=a?.5:0,wb=a?.5:1;x[p]+=dx*e*wa;x[p+1]+=dy*e*wa;x[p+2]+=dz*e*wa;x[q]-=dx*e*wb;x[q+1]-=dy*e*wb;x[q+2]-=dz*e*wb};
      for(let c=0;c<14;c++){for(let i=1;i<N;i++)pull(i-1,i,sl);if(c<4)for(let i=2;i<N;i++)pull(i-2,i,sl*1.72,1);for(let i=N-1;i>0;i--)pull(i-1,i,sl)}
      const D=exp(-h*(go?.3:1.7)),M=go?60:9;for(let i=1;i<N;i++){const j=i*3,q=j-3;let dx=x[j]-x[q],dy=x[j+1]-x[q+1],dz=x[j+2]-x[q+2],m=hypot(dx,dy,dz)||1;if(m>sl*1.02){const e=sl*1.02/m;x[j]=x[q]+dx*e;x[j+1]=x[q+1]+dy*e;x[j+2]=x[q+2]+dz*e}const fl=floor(x[j],x[j+2])+.012;let fr=D;if(x[j+1]<fl){x[j+1]=fl;fr*=.80}v[j]=(x[j]-y[j])/h*fr;v[j+1]=(x[j+1]-y[j+1])/h*fr;v[j+2]=(x[j+2]-y[j+2])/h*fr;m=hypot(v[j],v[j+1],v[j+2]);if(m>M)for(let c=0;c<3;c++)v[j+c]*=M/m}}
    this.a0.copy(o);const Pp=this.g.attributes.position,Q=this.g.attributes.normal;this.th.position.copy(o);let ux=0,uy=1,uz=0;for(let i=0;i<N;i++){const a=max(0,i-1)*3,b=min(N-1,i+1)*3;let tx=x[b]-x[a],ty=x[b+1]-x[a+1],tz=x[b+2]-x[a+2],m=hypot(tx,ty,tz)||1;tx/=m;ty/=m;tz/=m;let e=ux*tx+uy*ty+uz*tz;ux-=tx*e;uy-=ty*e;uz-=tz*e;m=hypot(ux,uy,uz);if(m<.01){ux=tz;uy=0;uz=-tx;m=hypot(ux,uz)||1}ux/=m;uy/=m;uz/=m;const wx=ty*uz-tz*uy,wy=tz*ux-tx*uz,wz=tx*uy-ty*ux,r=lerp(.0105,.0034,(i/(N-1))**.8);for(let c=0;c<K;c++){const g=c/K*PI*2,A=cos(g),B=sin(g),nx=ux*A+wx*B,ny=uy*A+wy*B,nz=uz*A+wz*B,z=i*K+c;Pp.setXYZ(z,x[i*3]-o.x+nx*r,x[i*3+1]-o.y+ny*r,x[i*3+2]-o.z+nz*r);Q.setXYZ(z,nx,ny,nz)}}Pp.needsUpdate=Q.needsUpdate=true}
  get tip(){const j=(N-1)*3;return[this.x[j],this.x[j+1],this.x[j+2]]}
}
