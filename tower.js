/* MAULED VR: the bell in the drowned tower. Ring it and everything that hunts comes to see who did. Good for the rest of you. Not for you */
(function(){
const V=HG_LEVEL.V,{add,sub,mul,len}=V,{rnd}=HG_ACT,P=HG_GAME.prototype,N=globalThis.HG_NET,AT=[53.9,4.35,69],FT=[50.4,-4.5,69],GAP=30;
const near=p=>p[0]>28&&p[2]>45&&p[2]<93;
P.toll=function(){if(this.t<(this.tlN||0))return;if(N&&N.live){this.tlN=this.t+2;N.send({t:'ev',k:'toll'})}else this.tolled()};
P.tolled=function(){this.tlN=this.t+GAP;this.tlT=this.t;const n=near(this.vp);{const d=sub(AT,this.vp),l=len(d);this.sfx('toll',n?AT:add(this.vp,mul(d,7/l)),n?3.2:1.1)};if(len(sub(this.vp,AT))<4&&this.pulse)for(const i of[0,1])this.pulse(i,1,260);
 if(N&&N.live&&!N.isHost)return;let k=0;for(const m of this.mons){if(m.type!=='lampjaw'||(m.skin||'')==='deadfall'||m.st==='hunt'&&!near(this.vp)||m.stun>0||m.rags&&m.rags[0])continue;m.ls=0;m.sc=0;m.st='check';m.goal=add(FT,[rnd(-3,1.4),0,rnd(-3,3)]);m.see=26;m.path=null;if(k++<2)this.sfx('roar_'+(m.skin||m.type),m.p,1)}};
if(N){const m0=N.msg;N.msg=(G,d)=>{if(d.t==='ev'&&d.k==='toll'){if(G.gm!=='lobby')G.tolled();return}m0(G,d)}}
const st0=P.step;P.step=function(dt){st0.call(this,dt);if(this.paused||this.mode!=='play'||!near(this.vp))return;
 // a hand, a head or a thrown thing against the bell
 if(this.t>(this.tlN||0)){const H=this.xr?this.loco.H.map(h=>h.p):[];for(const h of H)if(h[1]>3.6&&h[1]<5.1&&Math.hypot(h[0]-AT[0],h[2]-AT[2])<.62){this.toll();break}}};
const go0=P.start;P.start=function(k,...a){const r=go0.call(this,k,...a);this.tlN=0;if(!this.tlI)this.tlI={s:.8,p:[AT[0],4.2,AT[2]],mode:'play',act:()=>this.toll(),hint:()=>'Ring the bell'};const i=this.inter.indexOf(this.tlI);if(this.gm!=='lobby'){if(i<0)this.inter.push(this.tlI)}else if(i>=0)this.inter.splice(i,1);return r};
})();
