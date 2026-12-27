/* MAULED VR: tag in the yard. Ring the bell. With a few of you it is pass-it-on, with four or more everybody it catches is it too */
(function(){
const V=HG_LEVEL.V,{add,sub,mul,len,norm}=V,{cl,fwd,rnd}=HG_ACT,P=HG_GAME.prototype,N=globalThis.HG_NET,RED=[.30,.012,.010];
const T=globalThis.HG_TAG={on:0,it:new Set(),end:0,cd:0};
const say=(G,t,b)=>{const p=add(G.eye||G.vp,mul(fwd(G.yaw),1.7));G.shout&&G.shout(t,p,b);G.toast(t.charAt(0)+t.slice(1).toLowerCase())};
const itMe=()=>N&&T.on&&T.it.has(N.id);
const paint=G=>{for(const r of N.R.values()){const w=T.on&&T.it.has(r.id);if(w&&!r.fur0){r.fur0=r.fur;r.fur=RED}else if(!w&&r.fur0){r.fur=r.fur0;r.fur0=null}}const L=G.loco;if(L){if(L.mj0===undefined){L.mj0=L.maxJump;L.jm0=L.jumpMul}const f=itMe()&&G.gm==='lobby';L.maxJump=f?L.mj0*1.16:L.mj0;L.jumpMul=f?L.jm0*1.10:L.jm0}};
const stop=G=>{T.on=0;T.it.clear();paint(G)};
P.ringBell=function(){if(this.t<(T.rg||0))return;T.rg=this.t+2.5;T.sw=this.t;const p=this.L.meta.bell;this.sfx('bell',p,3);this.sfx('clang',p,.35);if(this.gm!=='lobby')return;if(!N||!N.live||!N.R.size){say(this,'NEEDS TWO');return}if(!T.on)N.send({t:'ev',k:'tag0'})};
if(N){const m0=N.msg;N.msg=(G,d)=>{if(d.t==='in'){stop(G);m0(G,d);if(d.tg)start(G,d.tg,1);return}
 if(d.t==='ev'){if(d.k==='tg'){start(G,d);return}if(d.k==='tgd'){const was=itMe();if(d.pass)T.it.clear();T.it.add(+d.to);T.cd=G.t+1.2;paint(G);const r=N.R.get(+d.to),q=r&&r.p?r.p:G.vp;G.sfx('punch',q,1);G.sfx('scream2',q,.45);if(itMe()&&!was){say(G,"YOU'RE IT",1);if(G.pulse)for(const i of[0,1])G.pulse(i,1,220);G.shake=.5}return}
  if(d.k==='tgo'){const w=itMe();stop(G);G.sfx('bell',G.L.meta.bell,3);const win=d.win==='it'?w:!w,b=d.win==='none'?0:win?15:0;if(d.win!=='none'){say(G,d.win==='it'?'ALL CAUGHT':'TIME',!win);if(b){G.save.bank+=b;G.store();G.upd()}}return}}m0(G,d)}}
const start=(G,d,late)=>{T.on=1;T.it=new Set((d.it||[]).map(Number));T.end=G.t+(+d.left||120);T.cd=G.t+(late?0:2.5);paint(G);if(!late){G.sfx('bell',G.L.meta.bell,3);say(G,itMe()?"YOU'RE IT":'RUN',itMe())}};
const st0=P.step;P.step=function(dt){st0.call(this,dt);if(this.paused||!this.loco)return;
 if(this.loco.boing&&this.t>(this.bgT||0)){this.bgT=this.t+.18;this.sfx('boing',this.vp,1.2);if(this.xr&&this.pulse)for(const i of[0,1])this.pulse(i,.5,60)}
 if(!T.on)return;if(!N||!N.live||this.gm!=='lobby'){stop(this);return}paint(this);if(!itMe()||this.t<T.cd||this.mode!=='play')return;
 const H=this.xr?this.loco.H.map(h=>h.p):[add(this.vp,mul(fwd(this.yaw),.45))],R=this.xr?.30:.62;for(const r of N.R.values()){if(!r.p||T.it.has(r.id)||r.dead)continue;for(const h of H){const d=sub(h,r.p),y=Math.max(-.55,Math.min(.12,d[1]));if(Math.hypot(d[0],d[1]-y,d[2])<R){T.cd=this.t+.45;N.send({t:'ev',k:'tag',to:r.id});return}}}};
const bd0=P.build;P.build=function(){const S=bd0.call(this);
 if(itMe()&&this.gm==='lobby'&&S&&S.dyn)for(const o of S.dyn)if(o.own&&o.ft)o.ft=RED;return S};
const go0=P.start;P.start=function(k,...a){const r=go0.call(this,k,...a);const b=this.L.meta.bell;if(b&&!this.bellI){this.bellI={s:.75,p:b,mode:'play',act:()=>this.ringBell(),hint:()=>'Ring the bell'};}
 if(this.bellI){const i=this.inter.indexOf(this.bellI);if(this.gm==='lobby'){if(i<0)this.inter.push(this.bellI)}else if(i>=0)this.inter.splice(i,1)}return r};
})();
