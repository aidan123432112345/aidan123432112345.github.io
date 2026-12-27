/* MAULED VR: how each of them hunts. Lampjaw looks for you and jumps, the Foreman listens, and something decides when you have had it easy for too long */
(function(){
const V=HG_LEVEL.V,{add,sub,mul,dot,len,norm}=V,A=HG_ACT,{fwd,rgt,cl,lerp,mix3,rnd,sm}=A,P=HG_GAME.prototype,{SAFE}=HG_K,FAC=['long','hall','ward','cant','store','boil','back','lab','dry','pump'];
const near=(a,b)=>Math.hypot(a[0]-b[0],a[2]-b[2]),turn=(m,y,k)=>{m.yaw+=Math.atan2(Math.sin(y-m.yaw),Math.cos(y-m.yaw))*k},kd=m=>m.kk||m.skin||m.type;
/* ---- can it get up there? If not on foot, then through the air ---- */
P.leap=function(m,dt){const L=m.lp,P0=this.vp;L.t+=dt;m.mad=true;m.look=P0;const S=m.S;
 if(L.t<L.w){const u=L.t/L.w;m.sp=0;m.crouch=.95*sm(0,.8,u);m.jaw=.9*u;m.headAdd=[-.35*u,.05*Math.sin(L.t*50),0];const d=sub(P0,m.p);turn(m,Math.atan2(-d[0],-d[2]),Math.min(1,dt*12));if(L.t+dt>=L.w){L.a=m.p.slice();const q=sub(P0,mul(fwd(m.yaw),.35*S));L.b=[q[0],Math.min(P0[1]-.9*S,L.a[1]+(L.hi?14:5.2)),q[2]];this.sfx('roar_'+(m.skin||m.type),m.p,1.3);this.sfx('claw',m.p,1.2);this.sfx('thump',m.p,.8)}}
 else{const D=L.hi?.62+.030*Math.max(0,L.b[1]-L.a[1]):.58,u=(L.t-L.w)/D;m.crouch=0;m.jaw=1;m.sp=4;m.headAdd=[-.2,0,0];if(u<1&&!L.f){const h=L.hi?.8:.9+.25*Math.max(0,L.b[1]-L.a[1]),p=mix3(L.a,L.b,u);p[1]=L.a[1]+(L.b[1]-L.a[1])*sm(0,1,u)*1+h*4*u*(1-u)*.5;const c=this.world.cast(add(m.p,[0,.9,0]),.28,sub(p,m.p));if(c.hit&&u>.12&&!L.hi)L.f=1;else m.p=p;const c0=m.face();if(len(sub(c0,P0))<1.25*S&&m.cd<0&&this.mode!=='kill'&&!this.me){m.lp=null;m.lcd=this.t+7;this.kill(m);return}}
  else{L.v=(L.v||0)+16*dt;let g=this.ground([m.p[0],m.p[1]+.7,m.p[2]]);if(L.hi){const c=this.cell(this.nav,m.p);if(c>=0)g=this.nav.h[c]}m.p[1]-=L.v*dt;if(m.p[1]<=g){m.p[1]=g;m.lp=null;m.lcd=this.t+rnd(3.2,5);m.path=null;m.sp=0;this.sfx('thump',m.p,1.5);this.sfx('step',m.p,1.2);this.dirt&&this.dirt(m.p,10,.7);const d=len(sub(m.p,P0));if(d<9)this.shake=Math.max(this.shake||0,.5*(1-d/10));if(m.lm)m.lm.im+=1.4}}}
 m.anim(dt);m.step(dt)};
const th0=P.think;P.think=function(m,dt){const k=kd(m);if(m.rags[0]||m.type==='dummy'||m.type==='ape'||m.pup||this.mode==='title')return th0.call(this,m,dt);
 if(m.lp){m.cd-=dt;if(m.stun>0||this.me)m.lp.f=1;return this.leap(m,dt)}
 const p=this.vp,dh=near(p,m.p),up=p[1]-m.p[1],hunt=m.st==='hunt';
 // up on a shelf is not safe any more
 if(hunt&&!this.me&&this.mode!=='kill'&&(k==='lampjaw'||k==='foreman'||k==='deadfall')&&up>(m.k.h||1.9)+.30&&up<6.4&&dh<5.4&&this.t>(m.lcd||0)&&!SAFE.has(this.room)&&this.world.los(add(m.p,[0,1.5,0]),p)){m.lh=(m.lh||0)+dt;m.cd-=dt;if(m.lh>(k==='lampjaw'?.9:1.7)){m.lh=0;m.lp={t:0,w:k==='deadfall'?.75:.55};this.sfx('snarl',m.p,1.1);return}m.sp*=Math.exp(-dt*9);m.look=p;m.mad=true;m.see=Math.max(m.see||0,3);m.jaw=lerp(m.jaw,.7,dt*5);{const d=sub(p,m.p);turn(m,Math.atan2(-d[0],-d[2]),Math.min(1,dt*7))}m.headAdd=[-.2,0,.05*Math.sin(this.t*17)];m.anim(dt);m.step(dt);return}else m.lh=Math.max(0,(m.lh||0)-dt*.5);
 // or it has been walking on the spot right next to you
 if(hunt&&dh>1.1&&dh<4.2){if((m.jq=(m.jq||0)-dt)<0){m.jq=.7;const q=m.jp||m.p;m.jam=Math.hypot(m.p[0]-q[0],m.p[2]-q[2])<.55?(m.jam||0)+1:0;m.jp=m.p.slice()}}else m.jam=0;
 // sat somewhere it cannot walk to: it makes up its mind to come and get you
 if(hunt&&!this.me&&this.mode==='play'&&this.gm!=='test'&&(k==='lampjaw'||k==='foreman'||k==='deadfall')&&(up>(m.k.h||1.9)+.30&&up<14&&dh<6.5||m.jam>1&&up>-1)&&!SAFE.has(this.room)&&!this.zp){m.cp=(m.cp||0)+dt;m.see=Math.max(m.see||0,1.2);if(m.cp>5&&!m.cpw){m.cpw=1;this.sfx('snarl',m.p,1.3)}if(m.cp>(k==='lampjaw'?9:12)&&this.t>(m.lcd||0)){m.cp=0;m.cpw=0;m.lp={t:0,w:1.05,hi:1};this.sfx('roar_'+(m.skin||m.type),m.p,1.5);return}}else{m.cp=Math.max(0,(m.cp||0)-dt*.6);if(!m.cp)m.cpw=0}
 if(k==='foreman'&&this.mode!=='test')return ear.call(this,m,dt,dh);
 if(k==='lampjaw')return eye_.call(this,m,dt,dh);
 return th0.call(this,m,dt)};
/* ---- the Foreman: nearly blind. Every sound you make is twice as loud to him ---- */
const ear=function(m,dt,dh){const N0=this.noise,T0=this.torch,F0=m.face,h=m.st==='hunt';const quiet=!this.noise.some(n=>len(sub(n.p,this.vp))<2.5&&n.l>2.2);m.qt=quiet?(m.qt||0)+dt:0;
 if(this.noise.length&&!h)this.noise=N0.map(n=>({...n,l:n.l*1.7}));
 // stand still in the dark and he goes right past you
 const deaf=m.qt>.8&&dh>1.6&&!(h&&m.see>3.2)||!h&&dh>5.5&&m.qt>.25;if(deaf){m.face=()=>[0,-60,0]}
 if(m.ls>0){m.ls-=dt;m.sp*=Math.exp(-dt*7);m.look=null;m.mad=false;m.headAdd=[-.12,.75*Math.sin(m.ls*2.1),.32*Math.sin(m.ls*1.3)];m.jaw=.12;if(this.noise.some(n=>len(sub(n.p,m.p))<n.l&&n.l>3))m.ls=0;else{m.face=F0;this.noise=N0;m.cd-=dt;m.anim(dt);m.step(dt);return}}
 const st=m.st;th0.call(this,m,dt);if(m.face!==F0)m.face=F0;this.noise=N0;this.torch=T0;
 if((st==='hunt'||st==='check')&&m.st==='roam'&&!m.rags[0]){m.ls=rnd(2.2,4.2);this.sfx('breath',m.p,1.2)}
 if(m.st==='roam'&&rnd()<dt*.035){this.sfx(rnd()<.5?'clang':'dragm',m.p,.9)}};
/* ---- Lampjaw: looks. When it loses you it stops and swings the lamp round the room ---- */
const eye_=function(m,dt,dh){if(m.sc>0&&m.st!=='hunt'){m.sc-=dt;const u=m.sc0-m.sc;m.sp*=Math.exp(-dt*8);m.look=null;m.cd-=dt;turn(m,m.sy+1.35*Math.sin(u*1.7),Math.min(1,dt*3.2));m.headAdd=[.10*Math.sin(u*2.3),.55*Math.sin(u*1.7+.5),0];const d=sub(this.vp,m.p),a=Math.atan2(-d[0],-d[2])-m.yaw,an=Math.abs(Math.atan2(Math.sin(a),Math.cos(a)));if(!SAFE.has(this.room)&&this.mode!=='kill'&&!this.me&&dh<(this.torch?16:11)&&an<.85&&this.world.los(m.face(),this.vp)&&this.mayHunt(m,dh)){m.sc=0;m.see=5;m.st='check';m.goal=this.vp.slice();m.path=null}else{if(rnd()<dt*.5)this.sfx('click',m.p,1);m.anim(dt);m.step(dt);if(m.sc<=0&&m.sn>0){m.sn--;const q=this.roomAt(m.p),g=this.rndSpot(q);if(g){m.st='check';m.goal=g;m.see=7;m.path=null}}return}}
 const st=m.st;th0.call(this,m,dt);if(st==='hunt'&&m.st==='check')m.sn=2;if(st==='check'&&m.st==='roam'&&!m.rags[0]&&this.mode!=='test'){m.sc=m.sc0=rnd(2.4,3.6);m.sy=m.yaw}};
/* ---- the Foreman does not walk, he lurches: one bad hip, a head too heavy for the neck ---- */
const M=A.Monster,lurch=M.prototype.anim;M.prototype.anim=function(dt){if(this.skin!=='foreman'||this.rags[0]||this.reach||this.kl||this.lp)return lurch.call(this,dt);const k=cl(this.sp/.6)*(1-.6*cl((this.sp-2.4)/1.6)),q=this.ph||0,h=this.headAdd,y=this.y;this.y=(y||0)-.055*k*Math.pow(Math.max(0,Math.sin(q)),2);this.headAdd=[h[0]+.10*k*Math.sin(q*2+.6),h[1]+.05*k*Math.sin(q),h[2]+.20*k*Math.sin(q+.8)];lurch.call(this,dt);this.headAdd=h;this.y=y};
/* ---- the pace: quiet long enough and one of them is sent your way. Straight after a chase you get your breath back ---- */
const st0=P.step;P.step=function(dt){st0.call(this,dt);const n=globalThis.HG_NET;if(this.paused||this.mode!=='play'||this.me||!['night','endless'].includes(this.gm)||n&&n.live&&!n.isHost)return;
 const h=this.mons.some(m=>m.st==='hunt'&&!m.rags[0]);if(h){this.ez=0;this.rl=22;return}if(this.rl>0){this.rl-=dt;return}if(SAFE.has(this.room))return;this.ez=(this.ez||0)+dt;if(this.ez<48)return;this.ez=rnd(0,14);
 if(this.room==='wood'||this.room==='fair')return;let b=null,bd=1e9;for(const m of this.mons){if(!['lampjaw','foreman'].includes(kd(m))||m.st!=='roam'||m.stun>0||m.ls>0||m.sc>0)continue;const d=near(m.p,this.vp);if(d>11&&d<bd){bd=d;b=m}}
 if(!b)return;const g=this.rndSpot(this.room);if(!g||near(g,this.vp)<3)return;b.st='check';b.goal=g;b.see=40;b.path=null;this.ez=-20};
/* ---- it hangs by its feet from whatever is up there, and lets go ---- */
P.sx_drop=function(){const S=globalThis.HG_SX,F=S.flat(this.vf||fwd(this.yaw)),c=this.world.cast(add(this.vp,[0,.3,0]),.34,mul(F,2.2)),up=this.world.cast(add(this.vp,mul(F,.9)),.1,[0,9,0]);if(c.t<1.5||up.hit&&up.t<1.7)return false;const m=this.mk(rnd()<.6?'lampjaw':'foreman'),q=add(this.vp,mul(F,1.15));m.place([q[0],this.ground(q),q[2]],Math.atan2(F[0],F[2]));m.flip=Math.PI;m.y=6;m.anim(.02);this.scr={k:'hang',m,t:0,f:F};this.sfx('creak',add(q,[0,1.5,0]),1.2);return true};
const hang=function(s,m,dt){const S=globalThis.HG_SX,t=s.t,e=this.eye||this.vp,f=s.f,dn=sm(.05,.44,t),sc=sm(1.15,1.27,t),go=sm(1.95,2.25,t),R=rgt(m.yaw);s.lock=t>.45?1:0;m.look=null;m.sp=0;m.mad=sc>0;m.jaw=.06+.94*sc;m.flip=Math.PI+.10*Math.sin(t*3)*(1-sc);m.headAdd=[-.10+.10*Math.sin(t*45)*sc,.12*Math.sin(t*39)*sc,.30*Math.sin(t*2.2)*(1-sc)+.26*Math.sin(t*31)*sc];const D=lerp(1.0,.52-.10*sm(1.5,1.9,t),sc);m.arms=[-1,1].map(q=>({p:add(e,add(add(mul(f,D+.08-.20*sc),mul(R,q*(.52-.18*sc+.04*Math.sin(t*9+q)))),[0,.05+.35*(1-sc)+(1-dn)*2.8+go*3,0])),d:norm(add(mul(f,-1),[0,-.6,0])),w:1}));if(t>.42&&t<1.9)S.turnTo(this,f,dt);
 for(let i=0;i<2;i++){m.anim(i?0:dt);const fc=mix3(m.face(),m.mouth(),.42),q=sub(add(e,add(mul(f,D),[0,.02+(1-dn)*2.8+go*3.4,0])),fc);m.p=[m.p[0]+q[0],m.p[1],m.p[2]+q[2]];m.y=(m.y||0)+q[1]}m.anim(0);
 if(t>.30&&!s.a){s.a=1;this.sfx('breath',e,1.2)}if(t>1.12&&!s.b){s.b=1;this.sfx('scare',null,1.25);this.sfx('roar_'+(m.skin||m.type),e,1.3);if(this.xr&&this.pulse)for(const i of[0,1])this.pulse(i,1,260)}if(sc>0&&!go){this.shake=.9;this.exp0=t>1.86?.05:2.2}if(go>0)this.exp0=lerp(.3,1,go);if(t>2.3){m.flip=0;m.y=0;m.arms=[null,null,null,null];this.scr=null;this.exp0=0;this.sfx('creak',e,1)}};
setTimeout(()=>{if(globalThis.HG_SX)HG_SX.hang=hang},0);
})();
