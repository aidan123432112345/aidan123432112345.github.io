/* MAULED VR kin: monsters that belong to one place. Each wears the bones of an older one but has its own body, voice and way of hunting */
(function(){
const V=HG_LEVEL.V,{add,sub,mul,dot,len,norm,cross}=V,A=HG_ACT,{Monster,KIND,fwd,rgt,sm,cl,lerp,mix3,rnd,T,E}=A,{SAFE,VO,SN}=HG_K,P=HG_GAME.prototype,pick=a=>a[Math.floor(Math.random()*a.length)];
const SKIN=globalThis.HG_SKIN={
 deadfall:{base:'lampjaw',name:'Deadfall',s:1.24,room:'wood',pool:['wood'],walk:1.1,run:3.6,reach:1.28,spd:.92,foot:'plank'}};
Object.assign(VO,{deadfall:'groan'});Object.assign(SN,{deadfall:'groan'});
const ROOM={deadfall:'wood',rootmaw:'wood',troupe:'fair',aerial:'fair'};const mk0=P.mk;P.mk=function(t){const s=SKIN[t];if(!s)return mk0.call(this,t);const m=mk0.call(this,s.base),K=m.k,G=this;m.skin=t;m.k={...K,name:s.name,walk:s.walk,run:s.run};for(const f of['h','r','stride','lift'])m.k[f]*=s.s;m.k.reach=K.reach*s.s*s.reach;m.S*=s.s;for(const n of m.n)n.r*=s.s;m.spd=s.spd;m.turn=s.turn;m.pool=s.pool;const low=/_l$/.test(m.parts[0].m);m.parts[0].m=!low&&this.g.M[t]?t:this.g.M[t+'_l']?t+'_l':t;m.parts[0].low=t+'_l';m.foot=p=>{if(G.mode==='title')return;G.sfx(s.foot,p,.8);G.sfx('step',p,.6)};if(t==='deadfall'){m.st='still';m.tk=1}return m};
const lod0=P.lodSet;P.lodSet=function(){lod0.call(this);const all=[...this.mons,...(this.me?[this.me]:[]),...(this.killS&&this.killS.m?[this.killS.m]:[])];for(const m of all)if(m.skin){const hi=/_l$/.test(m.parts[0].m)===false,t=m.skin;m.parts[0].m=hi&&this.g.M[t]?t:this.g.M[t+'_l']?t+'_l':t}};
/* ---- how they hold themselves ---- */
const an0=Monster.prototype.anim;Monster.prototype.anim=function(dt){const t=this.skin;if(!t)return an0.call(this,dt);const S=this.S,F=fwd(this.yaw),R=rgt(this.yaw),at=(f,r,u)=>add(this.p,add(add(mul(F,f*S),mul(R,r*S)),[0,u*S,0])),h=this.headAdd,ar=this.arms,j=this.jaw,y=this.y,cr=this.crouch;
 if(t==='deadfall'){const k=this.tk=lerp(this.tk===undefined?0:this.tk,this.st==='still'&&!this.reach&&!(this.rear>0)?1:0,1-Math.exp(-Math.max(dt,.004)*(this.st==='still'?1.6:7)));if(k>.02&&!this.reach){const w=TL.t*.55,s=[.10*Math.sin(w),.10*Math.sin(w*1.3+1)];if(!ar[0]&&!ar[1])this.arms=[{p:at(.05,-(.62+s[0]*.3),2.55+s[0]*.4),d:norm(add(mul(R,-.55),[0,1,.1])),w:k},{p:at(-.05,.78+s[1]*.3,2.25+s[1]*.4),d:norm(add(mul(R,.95),[0,.8,.1])),w:k}];this.headAdd=[h[0]-.30*k,h[1]+.12*Math.sin(w*.7)*k,h[2]+.16*k];this.jaw=j*(1-k);this.look=k>.5?null:this.look}}
 an0.call(this,dt);this.headAdd=h;this.arms=ar;this.jaw=j;this.y=y;this.crouch=cr};
const TL={t:0},st0=P.step;P.step=function(dt){if(!this.paused)TL.t+=Math.min(dt,.1);st0.call(this,dt)};
/* ---- how they hunt ---- */
const looked=(G,m,lim=.55)=>{const e=G.eye||G.vp,f=G.vf||fwd(G.yaw);for(const h of[.9,1.7,2.4]){const q=[m.p[0],m.p[1]+h,m.p[2]],d=sub(q,e),l=len(d);if(dot(d,f)/l>lim&&G.world.los(e,add(q,mul(d,-.5/l))))return true}return false};
// anything that runs on the spot for a second is wedged: put it back on open floor
P.unstick=function(m,dt){if(m.rags[0]||m.type==='dummy'||m.sp<.8){m.kt=0;m.kp=null;return}m.kt=(m.kt||0)+dt;if(!m.kp)m.kp=m.p.slice();if(m.kt<1.1)return;const go=len(sub(m.p,m.kp));m.kt=0;m.kp=m.p.slice();if(go>.18)return;let b=null,bd=9;const r=this.roomAt(m.p);for(let i=0;i<24;i++){const q=this.rndSpot(m.home==='test'?'test':r);if(!q)continue;const l=len(sub(q,m.p));if(l<bd){bd=l;b=q}}if(b){m.p=b;m.lg.forEach(l=>l.p=null)}m.goal=null;m.path=null;if(m.st==='hunt'&&m.see<1)m.st='roam'};
const th0=P.think;P.think=function(m,dt){const t=m.skin;if(m.lg)this.unstick(m,dt);if(!t||m.rags[0])return th0.call(this,m,dt);const p=this.vp,d=sub(p,m.p),dh=Math.hypot(d[0],d[2]),safe=this.gm==='hunt'||this.scr&&this.scr.lock||(this.mode==='test'?!this.hostile||!!this.me:SAFE.has(this.room)),may=this.mayHunt(m,dh);
 if(t==='deadfall'){if(m.st==='hunt'||m.stun>0){m.away=dh>17?(m.away||0)+dt:0;if(m.away>2.5){m.st='still';m.away=0;if(this.chs===m)this.chs=null}else{th0.call(this,m,dt);if(m.st!=='hunt'&&!(m.stun>0)){m.st='still';m.goal=null}return}}
  // a dead tree among dead trees. It only moves when nobody is watching
  m.cd-=dt;m.mad=false;const vis=dh<40&&looked(this,m);let hear=false;for(const n of this.noise)if(len(sub(n.p,m.p))<Math.min(7.5,n.l*.8))hear=true;const los=dh<9&&this.world.los(m.face(),p);if(!safe&&may&&(los&&dh<(this.torch?5.4:4.3)||hear&&dh<8)){m.st='hunt';m.see=6;m.lastP=p.slice();m.path=null;this.hunt(m);this.sfx('bone',m.p,1.2);return}
  if(!vis&&!safe&&dh<30&&dh>3.6&&this.mode!=='kill'){const s=m.spd;m.st='check';m.goal=p.slice();m.see=3;m.spd=.95;th0.call(this,m,dt);m.spd=s;if(m.st!=='hunt'){m.st='still';m.goal=null}m.mv=.5;return}
  m.sp*=Math.exp(-dt*14);m.st='still';if(!vis&&m.mv>0&&rnd()<.4)this.sfx('groan',m.p,.35);m.mv=0;m.anim(vis?dt*.25:dt);m.step(dt);return}
 return th0.call(this,m,dt)};
/* ---- where they start ---- */
const sp0=P.spawnAll;P.spawnAll=function(){sp0.call(this);const hs=!!globalThis.HG_HS,S=[['deadfall',[8.4,84]],['deadfall',[-29,88]],['rootmaw',[47,69]]];if(!hs)S.push(['deadfall',[-11,72]],['rootmaw',[-10,104]]);for(const[t,q]of S){const m=this.mk(t);let p=[q[0]+rnd(-3,3),0,q[1]+rnd(-3,3)];const o=this.rndSpot(t==='rootmaw'&&q[0]>28?'fair':ROOM[t]);if((q[0]>28||rnd()<.5)&&o)p=o;if(this.world.dist([p[0],.9,p[2]])<.5&&o)p=o;m.place([p[0],p===o?o[1]:this.ground([p[0],1,p[2]]),p[2]],rnd(6));m.home=t==='rootmaw'&&q[0]>28?'fair':ROOM[t];if(m.st!=='still')m.st='roam';if(t==='aerial'&&m.cei&&m.cei(m.p)-m.p[1]>6){m.md='roof';m.xs=1}m.anim(.02);this.mons.push(m)}};
// something from this place, for scares and late arrivals
P.local=function(){const r=this.room;return r==='wood'?pick(['deadfall','deadfall','lampjaw']):r==='fair'?pick(['rootmaw','lampjaw']):pick(['lampjaw','foreman'])};
})();
