/* MAULED VR: get caught at the baths and you go to the deep end */
(function(){
const V=HG_LEVEL.V,{add,sub,mul,dot,len,norm}=V,{Kill,sm,cl,lerp,mix3,rnd,T,E,fwd,rgt}=HG_ACT,K=Kill.prototype,P=HG_GAME.prototype;
const kd=m=>m.skin||m.type,OK=new Set(['lampjaw','foreman']),D=6.5,W=-2.26,X0=25.2,ry=z=>z>=28?0:z<18.6?-2.6:-2.6+(z-18.6)*2.6/9.4;
const o=K.lampjaw;K.lampjaw=function(t,dt,c){const G=this.G,m=this.m;if(this.dn===undefined)this.dn=G.room==='ward'&&G.mode==='kill'&&OK.has(kd(m))&&globalThis.HG_NOBURN===undefined?1:0;if(!this.dn)return o.call(this,t,dt,c);
 if(!this.k2){o.call(this,t,dt,c);this.L=this.k2.pre+D;return}const pre=this.k2.pre;if(t<pre)return o.call(this,t,dt,c);
 const u=t-pre,{a,g,hit}=c,S=m.S;
 if(!this.ds){this.ds=1;this.yaw=0;m.yaw=0;m.lg.forEach(l=>l.p=null);m.trail=[];m.reach=null;this.of=[0,0,0];this.snd('scream',m.p)}
 const F=[0,0,-1],R=[1,0,0],wk=cl(u/2.05),z=lerp(23.6,18.35,wk),gy=ry(z);m.p=[X0,gy,z];this.gy=-2.6;m.yaw=0;m.sp=u<2.0?1.7:0;this.skip=Array.from({length:24},(_,i)=>i);
 const dn=sm(2.0,2.5,u),th=(1-sm(3.6,4.7,u));
 if(u<2.12){// by one leg, on its front, down the slope
  const bz=z+1.72,y=ry(bz)+.17,sl=u<1.9?Math.atan2(2.6,9.4)*(bz>18.6?1:0):0,q=[X0+.20+.05*Math.sin(t*5),y,bz];this.root=T(q,E(-1.50-sl,Math.PI+.10*Math.sin(t*6),.22*Math.sin(t*7)));const an=add(q,[0,.10,-.52]);
  const h=s=>{const w=u*4.6+s*1.6,gz=bz+.42+.20*Math.sin(w);return{p:[X0+.20+s*.26,ry(gz)+.05+.07*Math.max(0,Math.cos(w)),gz],f:[0,-.25,.97],n:[0,-1,0]}};this.ap=this.flail(.7,{pitch:-.5,jaw:1,hands:[h(1),h(-1)]});
  m.arms[1]={p:[X0+.24,gy+.86*S,z+.62],d:[0,-.35,.94],w:1};m.arms[0]=null}
 else{const jig=.045*Math.sin(t*34)*th,y=lerp(-2.05,-2.40,sm(2.0,2.55,u))+.10*Math.max(0,Math.sin(u*7.5))*th*sm(2.6,2.8,u);this.root=T([X0+.02+jig,y,17.42],E(-1.42+.16*Math.sin(u*7.5)*th,.0+.10*Math.sin(t*11)*th,.16*Math.sin(t*13)*th));
  const h=s=>{const w=t*(8+s)+s*2;return{p:[X0+s*(.42+.10*Math.sin(w*.7)*th),W+.02+.42*Math.max(0,Math.sin(w))*th-.10*(1-th),17.05-.25*Math.sin(w*.5)*th],f:norm([s*.5,.5*Math.sin(w)*th,-.8]),n:[0,-1,0]}};this.ap=this.flail(.9*th+.04,{pitch:-.2,jaw:.8,hands:[h(1),h(-1)]});
  const pu=.05*Math.sin(u*7.5)*th;for(const i of[0,1])m.arms[i]={p:[X0+(i?.13:-.13),W+.20+pu,17.30-.14*i],d:norm([i?-.15:.15,-1,-.15]),w:sm(2.05,2.35,u)}}
 const see=sm(4.75,5.2,u);m.look=u>4.7?[X0,-2.5,16.75]:u>2.1?[X0,-2.3,17.1]:null;m.crouch=.12+.98*dn;m.jaw=.2+.25*dn*Math.abs(Math.sin(t*5))+.55*sm(5.7,5.95,u);m.headAdd=[.10+.30*dn+.10*see,.05*Math.sin(t*2),.32*Math.sin(u*1.2)*see+.10*Math.sin(t*37)*sm(5.7,5.9,u)];
 for(const s of[.36,.80,1.24,1.68])this.at(pre+s,()=>{this.snd('fwet',m.p,.9);this.snd('dragm',a.joint(1),.7)});this.at(pre+1.1,()=>this.snd('scream2',a.joint(0)));
 this.at(pre+2.12,()=>{hit(1.1);const p=[X0,W,17.2];this.snd('splash',p,1.7);G.splash&&G.splash(p,1.2,.1);this.snd(HG_K.SN[kd(m)]||'snarl0',m.p,1.1)});this.at(pre+2.35,()=>this.snd('drown',[X0,W,17.0],1.8));
 if(u>2.2&&u<4.6&&(this.dq=(this.dq||0)-dt)<0){this.dq=.15+(1-th)*.35;G.splash&&G.splash([X0+rnd(-.35,.35),W,16.95+rnd(-.2,.2)],.35+.40*th,.35);this.shake=Math.max(this.shake,.30*th);if(rnd()<.5)g.splat([X0+rnd(-.5,.5),W+.006,16.9+rnd(-.45,.45)],[0,1,0],.22+rnd(.25),.7)}
 this.at(pre+4.8,()=>this.snd('breath',m.p,1.4));this.at(pre+5.72,()=>{this.snd('roar_'+kd(m),m.p,.9);this.snd('splash',[X0,W,16.9],1.3);this.shake=1.3})};
const cam0=K.camera;K.camera=function(dt){if(!this.dn||!this.k2||this.t<this.k2.pre||!this.ds)return cam0.call(this,dt);const u=this.t-this.k2.pre,t=this.t,m=this.m,a=this.a,S=m.S,face=m.mouth?m.mouth():add(m.p,[0,1.6*S,0]);
 const out=(p,q,fov,roll=0,k=1)=>{this._at=q;const s=(this.shake*.05+.006)*k,c=add(p,[rnd(-s,s)+.010*Math.sin(t*2.1),rnd(-s,s)+.012*Math.sin(t*1.7+1),rnd(-s,s)]);this.cam=p;const d=norm(sub(q,c));return{p:c,yaw:Math.atan2(-d[0],-d[2]),pitch:Math.asin(cl(d[1],-1,1)),roll:roll+.02*Math.sin(t*1.9)+rnd(-s,s),fov}};
 if(u<1.0)return out([X0-2.15,ry(21.6)+.75,21.4-.5*u],add(mix3(m.p,a.joint(1),.45),[0,.75,0]),1.12,-.05,1.2);
 if(u<2.12){const h=a.joint(0),z=h[2]+1.0;return out([h[0]-.62,ry(z)+.38,z],add(h,[.05,.12,-.45]),1.05,.06,1.5)}
 if(u<4.78)return out([X0-1.75+.25*sm(2.1,4.7,u),W+.34,16.35],[X0,W+.30+.25*sm(3.6,4.7,u),17.35],1.08,.04,1.1);
 const k=sm(5.65,6.2,u),w=.06*Math.sin(t*2.3);return out([X0+.03+w*.4,-2.50+.16*k,16.78],mix3(face,[X0,W+.6,17.2],.2*(1-k)),1.22+.12*Math.sin(t*1.7)*(1-k)-.2*k,.10*Math.sin(t*1.3)+.16*k*Math.sin(t*23),.8+3*k)};
// the last thing: looking up through it
const bd0=P.build;P.build=function(){const S=bd0.call(this),k=this.mode==='kill'&&this.killS;if(k&&k.ds&&k.k2){const g=this.g,u=k.t-k.k2.pre,un=u>4.78;k.exp=(un?1.5:1.7)*(1+.45*(k.flash||0))*(u>6.15?Math.max(0,1-(u-6.15)/.25):1);if(un){g.fog=[.010,.150,.135];g.fogD=.42;g.torch.p=[X0-.2,-1.4,16.2];g.torch.d=norm([.1,.45,.9]);g.torch.c=[.9,2.2,2.0];g.torch.a=[-.1,.6];if(S.glo)for(let i=0;i<10&&S.nglo<185;i++){const f=(this.t*(.5+.05*i)+i*.37)%1;S.glo.set([X0-.35+.07*i+.03*Math.sin(this.t*4+i),-2.55+.30*f,16.95+.05*((i*7)%5),.006+.006*((i*3)%4)/3,0,.2,0,0,.35,.8,.75,.8*(1-f)],S.nglo++*12)}}}return S};
})();
