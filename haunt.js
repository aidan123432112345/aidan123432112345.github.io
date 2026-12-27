/* MAULED VR: feet, the things you hear when nobody is there, and what the boss can do to a whole room */
(function(){
const V=HG_LEVEL.V,{add,sub,mul,dot,len,norm}=V,A=HG_ACT,{cl,lerp,mix3,rnd,fwd,rgt}=A,P=HG_GAME.prototype,{SAFE}=HG_K,net=()=>globalThis.HG_NET,pick=a=>a[Math.floor(rnd(a.length))];
/* ---- feet ---- */
P.footfall=function(p,k=1){if(!this.snd&&!this.sfxLog)return;const t=this.tapN(p);this.sfx(this.wetAt(p)?'fwet':'f'+(t==='tap'?'soft':t.slice(1)),p,k)};
const RV=()=>HG_LEVEL_META&&HG_LEVEL_META.river;let HG_LEVEL_META=null;P.rivD=function(p){HG_LEVEL_META=this.L.meta;const R=RV();if(!R)return 99;let b=99;for(let i=0;i<R.length-1;i++){const[ax,az]=R[i],[bx,bz]=R[i+1],dx=bx-ax,dz=bz-az,t=cl(((p[0]-ax)*dx+(p[2]-az)*dz)/(dx*dx+dz*dz));b=Math.min(b,Math.hypot(p[0]-ax-dx*t,p[2]-az-dz*t))}return b};
P.wetAt=function(p){return this.room==='ward'?p[1]<-2.18:this.room==='wood'?p[1]<.12&&this.rivD(p)<2.1:(this.room==='pump'&&p[1]<-3.2||this.room==='fair'&&p[1]<-4.2&&[[49,66,2.9],[48.4,73,2.4],[40.4,62.6,2.1],[52,76.6,1.9],[39.8,75.6,2.2],[58.6,59.6,1.9],[49.4,60,1.6],[45.6,88.8,2]].some(q=>Math.hypot(p[0]-q[0],p[2]-q[1])<q[2]))};
P.feet=function(dt){if(this.snd&&this.snd.near){const s=this.snd,v=this.room==='wood'?.55*Math.pow(cl(1-(this.rivD(this.vp)-1.5)/13),1.6):(s.wv||0);s.near('z_water',v)}const L=this.loco,p=this.vp;if(!L||this.me||this.dev&&(this.dev.fly&&this.flying_||this.dev.clip))return;const v=len([L.vel[0],0,L.vel[2]]),soft=this.save.gear.includes('softpads')?.5:1;
 if(this.xr){for(let i=0;i<2;i++){const w=L.H[i].was;if(w&&!(this.fw||[])[i]&&this.t-(this.ff||0)>.09){this.ff=this.t;this.footfall(L.H[i].p,(.55+Math.min(.6,v*.09))*soft)}(this.fw=this.fw||[])[i]=w}return}
 const g=this.ground(p);if(v<.4||p[1]-g>1.35){this.fd_=.4;return}this.fd_=(this.fd_||0)+v*dt;const st=this.run?1.05:.78;if(this.fd_>st){this.fd_=0;this.fs_=!this.fs_;const q=add(p,mul(rgt(this.yaw),this.fs_?.16:-.16));this.footfall([q[0],g+.02,q[2]],(.62+Math.min(.45,v*.09))*soft)}};
/* ---- when it is quiet ---- */
const wayTo=(G,want)=>{let b=want,bt=-1;for(let i=0;i<9;i++){const a=want+[0,.35,-.35,.7,-.7,1.1,-1.1,1.6,-1.6][i],c=G.world.cast(add(G.vp,[0,.05,0]),.2,mul(fwd(a),15));if(c.t>bt+1.5){bt=c.t;b=a}if(c.t>9)break}return[b,bt]};
const at=(G,a,d,h=0)=>{const f=fwd(a),c=G.world.cast(add(G.vp,[0,.05,0]),.2,mul(f,d)),l=Math.max(.8,Math.min(d,c.t-.1)),q=add(G.vp,mul(f,l));return[q[0],G.vp[1]+h,q[2]]};
P.bigScream=function(n,p){if(n===undefined||n<0)n=Math.floor(rnd(5));if(this.snd&&this.snd.duck)this.snd.duck(3);this.sfx('scr'+n,p||null,1.4);this.shake=Math.max(this.shake||0,.55);this.scF=this.t;if(this.xr)for(const i of[0,1])this.pulse(i,1,420);else if(navigator.vibrate)try{navigator.vibrate([60,30,200])}catch(e){}};
const ODD=['whisp','knock','dragm','hum1','wrong','laugh','giggle','groan','door','creak','breath','choirhum','rattle','bone'];
// k: what happens, s: a number everybody in the room shares so you all get the same one
P.spook=function(k,s=Math.floor(rnd(1e6))){const r=n=>(s=(s*16807+11)%2147483647)%n;r(7);r(7);
 if(k==='scream'){this.hq={t:1.1+r(8)/10,k:'scr',n:r(5),a:this.yaw+Math.PI+(r(200)-100)/90};if(this.snd&&this.snd.duck)this.snd.duck(1.2,.12);return}
 if(k==='steps'){const[a,t]=wayTo(this,this.yaw+Math.PI+(r(100)-50)/90);this.hs_={a,d:Math.max(5,Math.min(15,t)),t:0,end:r(10),n:0,run:r(4)===0};return}
 const n=ODD[r(ODD.length)],a=this.yaw+(r(628)/100),d={whisp:1.1,breath:1.2,wrong:4,knock:7,dragm:9,hum1:10,laugh:9,giggle:7,groan:9}[n]||8;const p=at(this,n==='whisp'||n==='breath'?this.yaw+(r(2)?1.9:-1.9):a,d);this.sfx(n==='whisp'?'whisp'+r(2):n==='knock'?'knock'+r(2):n,p,1.4)};
P.haunt=function(dt){const q=this.hq;if(q){q.t-=dt;if(q.t<=0){this.hq=null;this.bigScream(q.n)}}
 const h=this.hs_;if(h){h.t-=dt;if(h.t<=0){const p=at(this,h.a,h.d),g=this.ground(p),f=[p[0],Math.abs(g-p[1])<3?g+.03:p[1]-.8,p[2]];this.footfall(f,1.4);this.sfx('step',f,h.run?1.1:.8);h.n++;h.d-=h.run?1.0:.62;h.t=h.run?.21:lerp(.36,.62,cl(h.d/14));
   if(h.d<1.25){this.hs_=null;if(h.end<4)this.hq={t:.9,k:'scr',n:h.end%5};else if(h.end<7)this.sfx('breath',at(this,h.a,.8),1.4);else this.sfx('whisp0',at(this,h.a,.9),1.2)}}}
 if(this.dev&&this.dev.calm||this.scr||this.chs||this.mode==='kill'||this.mons.some(m=>m.st==='hunt'&&!(m.rags&&m.rags[0])))return;const n=net();if(n&&n.live&&!n.isHost&&n.R.size)return;
 this.hT=(this.hT===undefined?rnd(18,32):this.hT)-dt;if(this.hT>0||h||q)return;const easy=this.gm==='lobby'||this.mode==='test';this.hT=easy?rnd(20,46):rnd(13,36);
 // never the same kind three times running, and a loud one is never far away
 this.hN=(this.hN||0)+1;let k=rnd()<.36?'steps':rnd()<.45?'scream':'odd';if(this.hN>=3&&k!=='scream')k='scream';if(k==='scream')this.hN=0;if(k===this.hL&&k!=='odd')k='odd';this.hL=k;const s=Math.floor(rnd(1e6));this.spook(k,s);if(n&&n.live)n.send({t:'ev',k:'spk',n:k,s})};
/* ---- what the boss does to everybody ---- */
const WF=['dark','wlit','red','disco','fog','wgrav','wheavy'];
P.wfx=function(k,on){const d=this.dev=this.dev||{};if(WF.includes(k)){d[k]=on;if(on)for(const[a,b]of[['dark','wlit'],['wgrav','wheavy'],['red','disco']]){if(k===a)d[b]=false;if(k===b)d[a]=false}this.sfx('lever',null,.7);if(!d.wgrav&&!d.wheavy&&this.pcApply)this.pcApply()}else if(k==='quake'){this.qk=this.t+4;this.sfx('thump',null,1.4);this.sfx('groan',null,1)}else if(k==='rain')this.rn=this.t+5;else if(k==='reset')for(const w of WF)d[w]=false,this.pcApply&&this.pcApply()};
P.gotFx=function(d){const L=this.loco,v=Array.isArray(d.v)?d.v.map(x=>+x||0):[0,0,0];if(d.e==='w'){this.wfx(String(d.n),!!d.on);return}if(this.mode==='kill')return;
 if(d.e==='frz'){this.iceT=this.t+(v[0]||6);this.iceP=null;this.sfx('spray',null,1);this.shout&&this.shout('FROZEN',add(this.vp,mul(fwd(this.yaw),1.2)),0)}else if(d.e==='thaw')this.iceT=0;
 else if(d.e==='up'){this.iceT=0;this.iceP=null;const l=len(v),q=l>24?mul(v,24/l):v;L.vel=q.slice();L.pos=add(L.pos,[0,.12,0]);this.shake=.6;this.sfx('punch',null,1.2)}
 else if(d.e==='tp'){this.iceP=null;this.loco.reset(v);this.vp=v.slice();this.sfx('gate',null,.8)}
 else if(d.e==='scr'){if(!this.me)this.kill(this.mk(pick(['lampjaw','foreman','deadfall','rootmaw'])))}};
const N=net();if(N){const m0=N.msg;N.msg=(G,d)=>{if(d.t==='in'&&!G.isOwner())G.dev={};if(d.t==='ev'){if(d.k==='spk'){G.spook(['scream','steps'].includes(d.n)?d.n:'odd',(+d.s|0)||1);return}if(d.k==='fx'){G.gotFx(d);return}if(d.k==='snd'){const n=String(d.n);if(/^scr\d$/.test(n))G.bigScream(+n[3]);else if(n==='steps')G.spook('steps');else G.sfx(n,Array.isArray(d.p)?d.p.map(x=>+x||0):null,1.4);return}
  if(d.k==='spn'){if(G.devPut)G.devPut(String(d.n),d.p,+d.y||0);return}if(d.k==='clr'){for(const m of G.mons)m.toss&&m.toss();G.mons=[];return}}m0(G,d)}}
// a monster put into the room by the boss
P.devPut=function(t,p,y){if(!['lampjaw','splitback','fitter','sump','deadfall','troupe','aerial','rootmaw','wither','gorge','choir','foreman','digger'].includes(t)||!Array.isArray(p)||this.mons.filter(m=>m.type!=='double').length>=(globalThis.HG_HS?5:9))return null;p=p.map(x=>+x||0);const m=this.mk(t);m.place(p,y);m.home=this.roomAt(p);m.anim(.02);m.cd=2;m.put=1;this.mons.push(m);this.sfx('thump',p,.8);return m};
const st0=P.step;P.step=function(dt){const L=this.loco,d=this.dev||{},pl=this.mode==='play'||this.mode==='test';
 if(pl&&L){if(d.wgrav)L.g2=3;if(d.wheavy)L.g2=21;if(this.iceT>this.t){this.iceP=this.iceP||L.pos.slice();L.pos=this.iceP.slice();L.vel=[0,0,0]}else this.iceP=null}
 st0.call(this,dt);if(this.paused)return;if(this.iceP&&L){L.pos=this.iceP.slice();L.vel=[0,0,0]}
 if(pl){const s=Math.min(dt,.1);this.feet(s);this.haunt(s);if(this.qk>this.t)this.shake=Math.max(this.shake||0,.5);
  if(d.red&&(this.srT||0)<this.t){this.srT=this.t+7;this.sfx('siren',null,.5)}
  if(this.rn>this.t&&this.gore&&this.gore.lv)for(let i=0;i<3;i++){const p=[this.vp[0]+rnd(-4,4),this.vp[1]+2.2,this.vp[2]+rnd(-4,4)];this.gore.drop(p,[0,-1,0],rnd(.008,.02))}}else{this.hs_=null;this.hq=null}};
const HUE=t=>[0,2.1,4.2].map(o=>.5+.5*Math.sin(t*2.4+o));
const bd0=P.build;P.build=function(){const S=bd0.call(this),g=this.g,d=this.dev;if(this.mode==='title')return S;const sc=this.t-(this.scF===undefined?-9:this.scF);if(sc<1.1)g.base*=Math.sin(sc*61)*Math.sin(sc*23)>-.1?1:.12;
 if(d){if(d.lit||d.wlit)g.base*=2.6;if(d.fog){g.fogD=.16;g.fog=[.05,.055,.06]}if(d.red){g.base*=.35;g.fogD=.05;const k=.05+.10*Math.pow(Math.max(0,Math.sin(this.t*3)),2);g.fog=[k,.004,.003]}if(d.disco){g.fogD=.055;g.fog=HUE(this.t).map(v=>v*v*.20);g.base*=.7}}return S};
})();
