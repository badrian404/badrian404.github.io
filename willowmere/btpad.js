// Vibration for PlayStation and Xbox controllers on Bluetooth. Browsers often lose it on the way, so with your permission the game
// speaks to the controller itself (WebHID: Chrome and Edge on a computer). Over a cable the browser does it well alone.
const SONY=0x054c,DS4=[0x05c4,0x09cc,0x0ba0],DS5=[0x0ce6,0x0df2],MS=0x045e,XB=[0x02e0,0x02fd,0x0b05,0x0b13,0x0b20,0x0b21,0x0b22],known=d=>d.vendorId==SONY&&[...DS4,...DS5].includes(d.productId)||d.vendorId==MS&&XB.includes(d.productId),clamp=x=>Math.max(0,Math.min(255,Math.round(x*255)));
const CT=(()=>{const t=new Uint32Array(256);for(let i=0;i<256;i++){let c=i;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;t[i]=c>>>0}return t})();
// the checksum covers a header byte (a2) that is not in the report itself
export const crc=(id,d,n)=>{let c=0xffffffff;const f=b=>{c=CT[(c^b)&255]^(c>>>8)};f(0xa2);f(id);for(let i=0;i<n;i++)f(d[i]);return(~c)>>>0};
// weak: fine motor, strong: deep motor, 0..1. The first byte of each report, its number, travels apart
export function report(kind,weak,strong,seq=0){if(kind=='xb')// motors on, both triggers still, deep, fine, how long, wait, how often: the same message Chrome itself uses
    return[3,new Uint8Array([0x03,0,0,clamp(strong),clamp(weak),strong||weak?0xff:0,0,strong||weak?4:1])];const d=new Uint8Array(77);let id;if(kind=='ps5'){id=0x31;d[0]=(seq&15)<<4;d[1]=0x10;d[2]=3;d[4]=clamp(weak);d[5]=clamp(strong)}else{id=0x11;d[0]=0xc0;d[1]=0x20;d[2]=0xf1;d[3]=4;d[5]=clamp(weak);d[6]=clamp(strong);d[20]=d[21]=0x43;d[23]=0x4d;d[24]=0x85}new DataView(d.buffer).setUint32(73,crc(id,d,73),true);return[id,d]}
const ids=(d,out)=>{const o=new Set();const go=c=>{for(const r of[...(c.outputReports||[]),...(out?[]:c.inputReports||[])])o.add(r.reportId);(c.children||[]).forEach(go)};(d.collections||[]).forEach(go);return o};
class Link{
  constructor(d){this.d=d;this.kind=d.vendorId==MS?'xb':DS5.includes(d.productId)?'ps5':'ps';this.s=this.w=0;this.seq=0;this.busy=false;this.next=null;this.fail=0;this.sent=0}
  get bt(){return this._bt??=ids(this.d,this.kind=='xb').has(this.kind=='xb'?3:this.kind=='ps5'?0x31:0x11)}
  // the motors keep turning until told otherwise, so every push books its own stop
  play(s,w,ms){clearTimeout(this.t);this.write(s,w);if(s||w)this.t=setTimeout(()=>{if(this.kind=='xb')this.write(.03,.03);else this.write(0,0)},ms)}// an Xbox controller that is told to stop does not start again
  async write(s,w){if(this.busy){this.next=[s,w];return}if(s==this.s&&w==this.w&&!(s||w))return;this.busy=true;this.s=s;this.w=w;try{await this.d.sendReport(...report(this.kind,w,s,this.seq++));this.sent++;this.fail=0}catch(e){this.fail++;this.err=e?.name||String(e)}this.busy=false;const n=this.next;this.next=null;if(n&&(n[0]!=this.s||n[1]!=this.w))this.write(...n)}
}
export class PadLink{
  constructor(){this.L=[];this.err='';const h=globalThis.navigator?.hid;this.hid=h;if(!h)return;h.addEventListener?.('connect',e=>this.open(e.device));h.addEventListener?.('disconnect',e=>{this.L=this.L.filter(l=>l.d!==e.device);this.change?.()});this.ready=Promise.resolve().then(()=>h.getDevices()).then(D=>Promise.all(D.map(d=>this.open(d)))).catch(()=>{});addEventListener('pagehide',()=>this.quiet());document.addEventListener('visibilitychange',()=>{if(document.hidden)this.quiet()})}
  // the page may sit in a frame that is not allowed to ask
  get allowed(){if(!this.hid)return false;const p=document.featurePolicy||document.permissionsPolicy;try{return p?p.allowsFeature('hid'):true}catch{return true}}
  get on(){return this.L.some(l=>l.bt)}
  get wired(){return this.L.length>0&&!this.on}
  has(xb){return this.L.some(l=>l.bt&&(l.kind=='xb')==!!xb)}
  async open(d){if(!known(d)||this.L.some(l=>l.d===d))return;try{if(!d.opened)await d.open();const l=new Link(d);this.L.push(l);this.err='';this.change?.()}catch(e){this.err=e?.name||String(e)}}
  async ask(xb){this.err='';try{const D=await this.hid.requestDevice({filters:xb?XB.map(productId=>({vendorId:MS,productId})):[...DS4,...DS5].map(productId=>({vendorId:SONY,productId,usagePage:1,usage:5}))});if(!D.length)return'none';for(const d of D)await this.open(d);return this.has(xb)?'on':this.L.length?xb?'shut':'wired':'error'}catch(e){this.err=e?.name||String(e);return/Security|NotAllowed/.test(this.err)?'click':'error'}}
  // n: which PlayStation controller, counted in the order the browser lists them
  play(n,s,w,ms,xb){const B=this.L.filter(l=>l.bt&&(l.kind=='xb')==!!xb);const l=B[n]||(B.length==1?B[0]:null);if(l){l.play(s,w,ms);return true}return false}
  quiet(){for(const l of this.L)if(l.bt){clearTimeout(l.t);l.write(0,0)}}
}
