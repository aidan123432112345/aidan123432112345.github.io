/* MAULED VR: get caught next to the furnace and there is only one place you are going */
(function(){
const V=HG_LEVEL.V,{add,sub,mul,dot,len,norm}=V,{Kill,sm,cl,lerp,mix3,rnd,T,E,fwd,rgt}=HG_ACT,K=Kill.prototype,P=HG_GAME.prototype;
const kd=m=>m.skin||m.type,OK=new Set(['lampjaw','foreman']),D=5.9;
const o=K.lampjaw;K.lampjaw=function(t,dt,c){const G=this.G,M=G.L.meta,m=this.m;if(this.bn===undefined)this.bn=M.furnC&&G.room==='boil'&&G.mode==='kill'&&OK.has(kd(m))&&globalThis.HG_NOBURN===undefined?1:0;if(!this.bn)return o.call(this,t,dt,c);
 if(!this.k2){o.call(this,t,dt,c);this.L=this.k2.pre+D;return}const pre=this.k2.pre;if(t<pre)return o.call(this,t,dt,c);
 const u=t-pre,{a,g,hit}=c,C=M.furnC,f=M.furnF,gy=C[1],S=m.S;
 if(!this.bs){this.bs=1;this.yaw=Math.atan2(f[0],f[2]);m.yaw=this.yaw;m.lg.forEach(l=>l.p=null);m.trail=[];m.reach=null;this.gy=gy;this.of=[0,0,0];this.vy=this.yaw+Math.PI/2;this.snd('scream',m.p)}
 const F=mul(f,-1),R=rgt(this.yaw),wk=sm(0,1.55,u)*.9+cl(u/1.7)*.1,dist=lerp(5.3,3.55,wk)-.22*sm(1.95,2.12,u)+.75*sm(2.5,3.2,u)-.62*sm(4.7,5.3,u);m.p=[C[0]+f[0]*dist,gy,C[2]+f[2]*dist];m.yaw=this.yaw;m.sp=u<1.55?1.5:0;
 const loc=(q,r,y)=>add(add(add(m.p,mul(F,q*S)),mul(R,r*S)),[0,y*S,0]),mouth=add(C,add(mul(f,1.80),[0,1.02,0]));
 const wind=sm(1.6,1.95,u),go=sm(1.96,2.12,u),fly=cl((u-2.08)/.34),bob=.05*Math.abs(Math.sin(u*5.4))*(u<1.6?1:0),H=loc(.05-.42*wind+1.0*go,.02,2.42-.16*wind-.25*go+bob);
 this.skip=Array.from({length:24},(_,i)=>i);
 if(u<2.08){const jig=.02*Math.sin(t*33);this.root=T(add(H,[jig,jig*.5,0]),E(1.35,this.yaw+Math.PI/2+.12*Math.sin(t*6),.16*Math.sin(t*8)));this.ap=this.flail(1.5,{pitch:-.35,jaw:.9});
  const bc=X4.pt(a.W[1],[0,-.10,0]),b2=X4.pt(a.W[2]||a.W[1],[0,.02,0]);for(const i of[0,1]){const q=dot(sub(bc,b2),R)>0?(i?bc:b2):(i?b2:bc);m.arms[i]={p:add(q,[0,-.12,0]),d:[0,1,0],w:1}}}
 else{m.arms[0]=m.arms[1]=null;const p0=this.hp||(this.hp=H.slice());if(fly<1){const q=mix3(p0,add(mouth,mul(f,.3)),fly);q[1]+=.22*Math.sin(fly*3.14);this.root=T(q,E(1.35-1.35*fly,this.yaw+Math.PI/2*(1-fly)+Math.PI*fly,2.4*fly));this.ap=this.flail(1.6,{jaw:1})}
  else{const w=u-2.42,lv=1-sm(1.5,2.35,w),sink=sm(1.35,2.4,w);this.root=T(add(mouth,add(mul(f,.24-.60*sink),[.02*Math.sin(t*41)*lv,-.12*sink,.02*Math.sin(t*37)*lv])),E(.10*Math.sin(t*9)*lv,Math.atan2(-f[0],-f[2]),.18*Math.sin(t*7)*lv));
   const X=norm([f[2],0,-f[0]]),hd=s=>{const q=w*7+s*1.9;return{p:add(C,add(mul(f,2.42+.10*Math.sin(q)*lv-.52*sink),add(mul(X,s*(.36+.14*Math.sin(q*.7))),[0,1.12+.26*Math.sin(q*1.1+s)*lv-.30*sink,0]))),f:norm(add(f,[0,.3*Math.sin(q),0])),n:[0,-1,0]}};this.ap=this.flail(.8*lv,{jaw:.9*lv+.1,hands:[hd(1),hd(-1)]})}}
 const see=sm(4.2,4.9,u);m.look=u<2.1?add(C,[0,1.2,0]):u>4.2&&this.cam?this.cam:null;m.crouch=.30*sm(0,.3,u)*(1-sm(.4,.9,u))+.35*wind*(1-go)+.80*see;m.jaw=.25+.5*go*(1-sm(2.5,3.2,u))+.3*see+.45*sm(5.15,5.4,u);m.headAdd=[-.25*(u<1.6?1:0)+.25*go-.02*Math.sin(t*3)+.10*see,.05*Math.sin(t*2),(.40*Math.sin(u*1.3)*sm(2.6,3.4,u))*(1-see*.4)+.10*Math.sin(t*39)*sm(5.15,5.3,u)];
 for(const s of[.30,.72,1.14,1.5])this.at(pre+s,()=>{this.snd('thump',m.p,1.1);this.shake=Math.max(this.shake,.35)});this.at(pre+.9,()=>this.snd('scream2',H));this.at(pre+2.0,()=>{this.snd('swing',H,1.6);this.snd(HG_K.SN[kd(m)]||'snarl0',m.p,1.3)});
 this.at(pre+2.40,()=>{hit(1.7);this.snd('burn',mouth,1.7);this.snd('clang',mouth,1.2);this.snd('scream',mouth);G.fbo=.9;this.flash=1});this.at(pre+3.3,()=>this.snd('scream2',mouth));this.at(pre+4.5,()=>this.snd('breath',m.mouth?m.mouth():m.p,1.5));this.at(pre+5.15,()=>{this.snd('roar_'+kd(m),m.p,1.2);this.shake=1.4});
 G.fbo=Math.max(.15,(G.fbo||0)-dt*.45);if(u>2.4&&u<4.2&&rnd()<dt*9)a.wet+=.02};
const cam0=K.camera;K.camera=function(dt){const M=this.G.L.meta;if(!this.bn||!this.k2||this.t<this.k2.pre||!this.bs)return cam0.call(this,dt);const u=this.t-this.k2.pre,t=this.t,m=this.m,a=this.a,C=M.furnC,f=M.furnF,X=norm([f[2],0,-f[0]]),sd=1,S=m.S,at=(d,x,y)=>add(C,add(add(mul(f,d),mul(X,x)),[0,y,0])),face=m.mouth?m.mouth():add(m.p,[0,1.8*S,0]);
 const out=(p,q,fov,roll=0,k=1)=>{this._at=q;const s=(this.shake*.05+.006)*k,c=add(p,[rnd(-s,s)+.010*Math.sin(t*2.1),rnd(-s,s)+.012*Math.sin(t*1.7+1),rnd(-s,s)]);this.cam=p;const d=norm(sub(q,c));return{p:c,yaw:Math.atan2(-d[0],-d[2]),pitch:Math.asin(cl(d[1],-1,1)),roll:roll+.02*Math.sin(t*1.9)+rnd(-s,s),fov}};
 if(u<1.62){const b=a.joint(1);return out(at(2.75,.62,.85+.20*u),mix3(add(m.p,[0,1.7*S,0]),b,.45),1.30,.06,1.3)}
 if(u<2.40){const b=a.joint(1);return out(at(5.1,-1.25,1.55),mix3(at(2.0,0,1.25),b,.35),1.0,-.03,1.2)}
 if(u<4.25)return out(at(3.02-.10*sm(2.4,4.2,u),.66,1.34),at(2.05,0,1.06),1.12,.04,1.1);
 const k=sm(5.10,5.75,u);return out(at(2.06+.22*k*k,.04,1.12+.10*k),mix3(face,at(2.9,0,1.9),.25*(1-k)),1.05+.35*k*k,.20*k*Math.sin(t*23),1+3*k)};
// what you see last is through the bars
const bd0=P.build;P.build=function(){const S=bd0.call(this),k=this.mode==='kill'&&this.killS;if(k&&k.bs&&k.k2){const g=this.g,u=k.t-k.k2.pre,C=this.L.meta.furnC,f=this.L.meta.furnF,b=.8+.2*Math.sin(this.t*17)*Math.sin(this.t*7.3)+.8*(this.fbo||0);k.exp=1.35*(1+.4*(k.flash||0))*(u>5.55?Math.max(0,1-(u-5.55)/.25):1);g.torch.p=add(C,add(mul(f,2.5),[0,.95,0]));g.torch.d=norm(add(f,[0,.22,0]));{const q=u>4.25?1:.42;g.torch.c=[7.2*b*q,2.7*b*q,.62*b*q]};g.torch.a=[-.2,.55]}else if(this.fbo&&this.mode!=='kill')this.fbo=0;return S};
const st0=P.step;P.step=function(dt){st0.call(this,dt);if(this.mode==='kill'&&this.killS&&this.killS.bs&&this.snd&&this.snd.near)this.snd.near('fire',.95)};
})();
