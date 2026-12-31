// A pickaxe swung with both hands. The handle leads, the hands follow it.
import * as THREE from 'three';
import{tint,merge}from'./world.js';
const{sin,cos,min,max,PI}=Math,clamp=(x,a,b)=>max(a,min(b,x)),lerp=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
export const SWING=.86,HIT=.50;let G;
const geo=()=>{if(G)return G;const L=[],a=(g,c,c2)=>L.push(tint(g.index?g.toNonIndexed():g,c,c2));const h=new THREE.CylinderGeometry(.017,.021,.86,10);h.translate(0,.43,0);a(h,'#8a5f38','#a37848');const s=new THREE.Shape();s.moveTo(-.30,-.085);s.quadraticCurveTo(-.12,.012,0,.028);s.quadraticCurveTo(.14,.012,.31,-.10);s.quadraticCurveTo(.13,-.048,0,-.034);s.quadraticCurveTo(-.12,-.044,-.30,-.085);const e=new THREE.ExtrudeGeometry(s,{depth:.026,bevelEnabled:true,bevelSize:.006,bevelThickness:.006,bevelSegments:1});e.translate(0,.84,-.013);a(e,'#5d636a','#aab1b8');const b=new THREE.BoxGeometry(.07,.085,.055);b.translate(0,.835,0);a(b,'#4a4f55');return G=merge(L)};
export class Pick{
  constructor(P){this.P=P;this.m=new THREE.Mesh(geo(),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:.25}));this.m.castShadow=true;P.group.add(this.m);this.w=0;this.d=V();this.a=V();this.b=V();this.f=V();this.n=V();this.el=V()}
  // t: seconds into a swing, low: how low the rock is hit
  pose(dt,t,on){const P=this.P;this.w=clamp(this.w+(on?dt*7:-dt*7),0,1);this.m.visible=this.w>0;if(!this.w)return;const w=sm(0,1,this.w),Y=P.r.hips.y,E=P.j.eyeY;
    // up behind the shoulder, a breath, then down hard and a small bounce
    const up=sm(0,HIT*.62,t),dn=t<HIT*.72?0:Math.min(1,((t-HIT*.72)/(HIT*.28))**1.9),k=t<HIT?up*(1-dn):0,bo=t>HIT?.16*sin(min(1,(t-HIT)/.20)*PI):0,h=max(k,bo)*(t>HIT?1:1);
    const gx=lerp(.40,.10,h),gy=lerp(Y+.02,E+.06,h),th=lerp(-.42,2.05,h);this.d.set(cos(th),sin(th),0);this.a.set(gx,gy,-.02);this.b.copy(this.a).addScaledVector(this.d,lerp(.24,.40,h));
    const ln=.34*(1-h)-.10*h;P.b.spine.rotation.z-=ln*.6*w;P.b.chest.rotation.z-=ln*.5*w;P.b.head.rotation.z+=ln*.3*w;P.b.chest.rotation.y+=.10*w*(1-h);
    this.el.set(-.3,-.8,-.7);this.f.set(-this.d.y,this.d.x,0).multiplyScalar(-1);if(this.f.x<0&&h<.5)this.f.multiplyScalar(-1);P.reach('L',this.a,w,this.el,P.face_('L',this.f,this.n.set(0,0,1)));this.el.set(-.3,-.8,.7);P.reach('R',this.b,w,this.el,P.face_('R',this.f,this.n.set(0,0,-1)));P.hand(0,.95*w,.9*w,dt);P.hand(1,.95*w,.9*w,dt);
    this.m.position.copy(this.a).addScaledVector(this.d,-.09);this.m.quaternion.setFromUnitVectors(V(0,1,0),this.d);this.m.scale.setScalar(max(.01,w))}
  dispose(){this.m.removeFromParent();this.m.material.dispose()}
}
