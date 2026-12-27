/* MAULED VR movement. The hand locomotion is a JavaScript port of Another-Axiom/GorillaLocomotion
   (MIT License, Copyright (c) 2021 Another-Axiom): hands stick to what they touch, pushing moves the body, letting go throws you. */
(function(root){
const V=root.HG_LEVEL?root.HG_LEVEL.V:require('./level.js').V;const{add,sub,mul,dot,len,norm,cross}=V;
class World{constructor(cols){this.c=cols;this.S=2;this.g=new Map();this.off=new Set();cols.forEach((q,i)=>{let e;if(q.t===0)e=q.h;else if(q.t===1){e=[q.r,q.r,q.r];e[q.a]=q.h}else e=[0,1,2].map(k=>Math.abs(q.m[0][k])*q.h[0]+Math.abs(q.m[1][k])*q.h[1]+Math.abs(q.m[2][k])*q.h[2]);const m=1.3;for(let x=Math.floor((q.c[0]-e[0]-m)/this.S);x<=Math.floor((q.c[0]+e[0]+m)/this.S);x++)for(let z=Math.floor((q.c[2]-e[2]-m)/this.S);z<=Math.floor((q.c[2]+e[2]+m)/this.S);z++){const k=x*4096+z;let l=this.g.get(k);if(!l)this.g.set(k,l=[]);l.push(i)}});this.n=[0,1,0];this.hit=null}
 one(q,p,o){let x=p[0]-q.c[0],y=p[1]-q.c[1],z=p[2]-q.c[2];
  if(q.t===1){const l=[x,y,z],a=q.a,u=(a+1)%3,w=(a+2)%3,r=Math.hypot(l[u],l[w]),dr=r-q.r,dh=Math.abs(l[a])-q.h;const d=dr>0&&dh>0?Math.hypot(dr,dh):Math.max(dr,dh);if(o){const n=[0,0,0],sr=r||1;if(dr>0&&dh>0){n[u]=l[u]/sr*dr/d;n[w]=l[w]/sr*dr/d;n[a]=Math.sign(l[a])*dh/d}else if(dr>dh){n[u]=l[u]/sr;n[w]=l[w]/sr}else n[a]=Math.sign(l[a])||1;o.n=n}return d}
  if(q.t===2){const m=q.m,X=x*m[0][0]+y*m[0][1]+z*m[0][2],Y=x*m[1][0]+y*m[1][1]+z*m[1][2],Z=x*m[2][0]+y*m[2][1]+z*m[2][2];x=X;y=Y;z=Z}
  const a=Math.abs(x)-q.h[0],b=Math.abs(y)-q.h[1],c=Math.abs(z)-q.h[2],A=Math.max(a,0),B=Math.max(b,0),C=Math.max(c,0),L=Math.sqrt(A*A+B*B+C*C),mx=Math.max(a,b,c),d=mx>0?L:mx;
  if(o){let n;if(mx>0)n=[Math.sign(x)*A/L,Math.sign(y)*B/L,Math.sign(z)*C/L];else n=a===mx?[Math.sign(x)||1,0,0]:b===mx?[0,Math.sign(y)||1,0]:[0,0,Math.sign(z)||1];if(q.t===2){const m=q.m;n=[0,1,2].map(k=>n[0]*m[0][k]+n[1]*m[1][k]+n[2]*m[2][k])}o.n=n}return d}
 dist(p,o){const l=this.g.get(Math.floor(p[0]/this.S)*4096+Math.floor(p[2]/this.S));let d=1.2,b=null;if(l)for(const i of l){if(this.off.size&&this.off.has(i))continue;const C=this.c[i];if(C.t===0&&(Math.abs(p[0]-C.c[0])-C.h[0]>=d||Math.abs(p[2]-C.c[2])-C.h[2]>=d||Math.abs(p[1]-C.c[1])-C.h[1]>=d))continue;const e=this.one(C,p);if(e<d){d=e;b=this.c[i]}}if(o){o.n=[0,1,0];if(b)this.one(b,p,o);o.c=b}return d}
 // sphere sweep by distance marching
 cast(s,r,mv,o={}){const L=len(mv);o.hit=false;o.t=L;if(L<1e-7)return o;const d=mul(mv,1/L);let t=0;for(let i=0;i<180;i++){const p=[s[0]+d[0]*t,s[1]+d[1]*t,s[2]+d[2]*t],e=this.dist(p)-r;if(e<8e-4){this.dist(p,o);if(dot(d,o.n)>=-1e-4){t+=Math.max(.004,-e);if(t>=L)return o;continue}o.hit=true;o.t=t;o.p=p;return o}t+=e;if(t>=L)return o}o.p=[s[0]+d[0]*t,s[1]+d[1]*t,s[2]+d[2]*t];this.dist(o.p,o);o.hit=true;o.t=t;return o}
 los(a,b){return!this.cast(a,.03,sub(b,a)).hit}}
class Loco{constructor(w){this.w=w;this.maxArm=1.5;this.unstick=1;this.velLimit=.3;this.maxJump=6.5;this.jumpMul=1.1;this.rad=.05;this.slide=.03;this.prec=.995;this.N=8;this.headR=.13;this.body=[[-.24,.165],[-.43,.165]];this.pos=[0,1,0];this.vel=[0,0,0];this.reset([0,1,0])}
 reset(p){this.pos=p.slice();this.vel=[0,0,0];this.h=[];for(let i=0;i<this.N;i++)this.h.push([0,0,0]);this.hi=0;this.avg=[0,0,0];this.last=p.slice();this.lh=p.slice();this.H=[{p:p.slice(),was:false,hit:0},{p:p.slice(),was:false,hit:0}];this.ground=false;this.first=true}
 one(s,r,mv,pr){const o=this.w.cast(s,r*pr,mul(mv,1+r*(1-pr)/(len(mv)||1)));if(!o.hit)return null;return{e:add(o.p,mul(o.n,r*(1-pr))),n:o.n,c:o.c}}
 iter(s,r,mv,pr,single){const a=this.one(s,r,mv,pr);if(!a)return null;const tgt=add(s,mv),rem=sub(tgt,a.e),slip=a.c&&a.c.slip!==undefined?a.c.slip:single?.001:this.slide,pj=mul(sub(rem,mul(a.n,dot(rem,a.n))),slip);const b=this.one(a.e,r,pj,pr*pr);if(b)return{e:b.e,n:a.n,c:a.c};const m=add(a.e,pj),c=this.one(m,r,sub(tgt,m),pr*pr*pr);return{e:c?c.e:a.e,n:a.n,c:a.c}}
 // hl, a, b: head and hand offsets from the rig, already turned to world axes
 step(dt,hl,a,b,free=[false,false]){const g=this.g2||9.8;this.imp=[0,0];if(this.boing){this.boT=.12;}else this.boT=Math.max(0,(this.boT||0)-dt);this.boing=0;
  this.vel[1]-=g*dt;this.pos=add(this.pos,mul(this.vel,dt));this.ground=false;const o={};
  for(let k=0;k<3;k++){let any=false;for(const[y,r]of[[0,this.headR],...this.body]){const c=add(add(this.pos,hl),[0,y,0]),d=this.w.dist(c)-r;if(d<0){this.w.dist(c,o);this.pos=add(this.pos,mul(o.n,-d));const v=dot(this.vel,o.n);if(v<0){if(k===0&&v<-3)this.land=-v;if(o.c&&o.c.bo&&v<-.8){this.vel=sub(this.vel,mul(o.n,v-Math.min(8.2,1.2-v*.98)));this.boing=1;this.land=0}else this.vel=sub(this.vel,mul(o.n,v))}if(o.n[1]>.6)this.ground=true;any=true}}if(!any)break}
  if(this.ground&&!this.H[0].was&&!this.H[1].was){const f=Math.exp(-3.2*dt);this.vel[0]*=f;this.vel[2]*=f}
  const off=[a,b].map(q=>{let d=sub(q,hl);const L=len(d);if(L>this.maxArm)d=mul(d,this.maxArm/L);return add(hl,d)}),cur=i=>add(this.pos,off[i]);
  if(this.first){this.H.forEach((h,i)=>h.p=cur(i));this.lh=add(this.pos,hl);this.last=this.pos.slice();this.first=false}
  const mv=[[0,0,0],[0,0,0]],col=[false,false],sk=[0,0];
  for(let i=0;i<2;i++){if(free[i])continue;const h=this.H[i],d=add(sub(cur(i),h.p),[0,-2*g*dt*dt,0]),r=this.iter(h.p,this.rad,d,this.prec,true);if(r&&r.c&&r.c.bo&&!h.was&&(this.vel[1]<-.8||this.vel[1]>.5)){if(this.vel[1]<0){this.vel[1]=Math.min(8.2,1.2-this.vel[1]*.98);this.boing=1}sk[i]=1;h.p=cur(i);continue}if(r){mv[i]=h.was?sub(h.p,cur(i)):sub(r.e,cur(i));if(!h.was)this.imp[i]=len(d)/dt;h.n=r.n;h.c=r.c;this.vel=[0,0,0];col[i]=true}}
  const both=(col[0]||this.H[0].was)&&(col[1]||this.H[1].was);let M=both?mul(add(mv[0],mv[1]),.5):add(mv[0],mv[1]);
  const hw=add(this.pos,hl),r=this.iter(this.lh,this.headR,sub(add(hw,M),this.lh),this.prec,false);if(r){M=sub(r.e,hw);if(this.w.cast(this.lh,.02,sub(add(hw,M),this.lh)).hit)M=sub(this.lh,hw)}
  this.pos=add(this.pos,M);this.lh=add(this.pos,hl);
  for(let i=0;i<2;i++){const h=this.H[i];if(free[i]){h.p=cur(i);h.was=false;h.free=true;continue}if(sk[i]||this.vel[1]>.5&&(this.boT>0||this.boing)){h.p=cur(i);h.was=false;continue}if(h.free){h.free=false;h.p=cur(i)}const c=this.iter(h.p,this.rad,sub(cur(i),h.p),this.prec,!both);if(c){h.p=c.e;h.n=c.n;col[i]=true}else h.p=cur(i)}
  const v=mul(sub(this.pos,this.last),1/dt),old=this.h[this.hi];this.h[this.hi]=v;this.hi=(this.hi+1)%this.N;this.avg=add(this.avg,mul(sub(v,old),1/this.N));this.last=this.pos.slice();
  if(col[0]||col[1]){const s=len(this.avg);if(s>this.velLimit)this.vel=s*this.jumpMul>this.maxJump?mul(this.avg,this.maxJump/s):mul(this.avg,this.jumpMul)}
  for(let i=0;i<2;i++){const h=this.H[i];if(col[i]&&len(sub(cur(i),h.p))>this.unstick){const hd=this.lh;if(!this.w.cast(hd,this.rad*this.prec,sub(cur(i),hd)).hit){h.p=cur(i);col[i]=false}}h.was=col[i]}
  return this}}
/* On-screen play: works the two arms for you and feeds them to the same movement code */
class Arms{constructor(w){this.w=w;this.ph=0;this.j=0;this.grip=1;this.o=[[-.24,-.5,-.2],[.24,-.5,-.2]];this.mode='air'}
 update(dt,L,yaw,pitch,mx,mz,jump,run){const f=[-Math.sin(yaw),0,-Math.cos(yaw)],r=[Math.cos(yaw),0,-Math.sin(yaw)],s=Math.min(1,Math.hypot(mx,mz)),dir=s>.05?norm(add(mul(r,mx),mul(f,mz))):[0,0,0],hd=L.pos;
  const gr=this.w.cast(hd,.04,[0,-1.05,0]),gh=gr.hit?gr.t+.04:9,sl=gr.hit&&gr.n[1]>.55&&gr.n[1]<.995&&s>.05?norm(sub(dir,mul(gr.n,dot(dir,gr.n)))):dir;let wall=null;if(s>.2){const c=this.w.cast(add(hd,[0,-.12,0]),.06,mul(dir,.62));if(c.hit&&Math.abs(c.n[1])<.5&&dot(dir,c.n)<-.35)wall={n:c.n,d:c.t+.06}}
  if(L.ground||gh<.8)this.grip=Math.min(1,this.grip+dt*1.2);const climb=wall&&jump&&this.grip>0;let T=[[0,0,0],[0,0,0]];const side=i=>i?1:-1;
  if(this.j>0){this.j-=dt;const t=1-this.j/.17,u=this.jd;for(let i=0;i<2;i++){const base=add(mul(r,side(i)*.24),add([0,-this.jh-.03,0],mul(this.jf,.10)));T[i]=sub(base,mul(u,t*.80))}this.mode='jump'}
  else if(climb){this.grip-=dt*.42;this.ph+=dt*(run?2.5:2.1);const n=wall.n,sd=norm(cross([0,1,0],n));for(let i=0;i<2;i++){const p=(this.ph+i*.5)%1,st=p<.56,y=st?.30-.62*(p/.56):-.32+.62*((p-.56)/.44);T[i]=add(add(mul(sd,-side(i)*.2),mul(n,-(wall.d+(st?.10:-.16)))),[0,y,0])}this.mode='climb'}
  else if(gh<.98&&s>.05){const fq=(run?2.65:2.05)*(.55+.45*s),A=(run?.44:.36)*(.6+.4*s);this.ph+=dt*fq;for(let i=0;i<2;i++){const p=(this.ph+i*.5)%1,st=p<.54,k=st?p/.54:(p-.54)/.46,x=st?A-2*A*k:-A+2*A*(k*k*(3-2*k)),y=st?-(Math.min(gh,.66)+.055):-(Math.min(gh,.66)-.05-.20*Math.sin(k*3.14159));T[i]=add(add(mul(sl,x),mul(r,side(i)*.23)),[0,st&&sl!==dir?y-.05*Math.max(0,sl[1])*4:y,0])}this.mode='run'}
  else if(gh<.98){for(let i=0;i<2;i++)T[i]=add(add(mul(f,.24),mul(r,side(i)*.27)),[0,-Math.max(.2,Math.min(gh,.70)-.045),0]);this.mode='idle';this.ph=0}
  else{const k=.12*Math.sin(performance.now()*.004);for(let i=0;i<2;i++)T[i]=add(add(mul(f,.36),mul(r,side(i)*.36)),[0,-.22+k*side(i),0]);this.mode='air'}
  if(jump&&!this.pj&&this.j<=0&&!wall){const near=gh<.98;if(near||this.w.dist(hd)<.5){const up=Math.max(.45,.86+pitch*.55);let d=norm(add(mul(dir,.75*s+(s<.05?.0:.1)),[0,up,0]));this.jd=d;this.jf=dir;this.jh=Math.min(gh,.7);this.j=.17;this.fast=1}}this.pj=jump;
  // arms take a moment to get where they are going, except in the push
  const q=this.mode==='jump'?1:1-Math.exp(-dt*(this.mode==='run'||this.mode==='climb'?46:16));for(let i=0;i<2;i++)for(let c=0;c<3;c++)this.o[i][c]+=(T[i][c]-this.o[i][c])*q;return this.o}}
root.HG_LOCO={World,Loco,Arms};if(typeof module!=='undefined')module.exports=root.HG_LOCO;
})(globalThis);
