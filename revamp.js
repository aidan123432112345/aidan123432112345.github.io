/* MAULED VR: the station. Painted words, doors that shut behind you, and what the place does while you are in it */
(function(){
const V=HG_LEVEL.V,{add,sub,mul,dot,len,norm}=V,P=HG_GAME.prototype,A=HG_ACT,{cl,lerp,rnd}=A;
// the old crowd has moved out: anything that still asks for one of them gets somebody who lives here
const GONE={splitback:'lampjaw',fitter:'lampjaw',sump:'lampjaw',troupe:'lampjaw',aerial:'wither'},FAC=['long','hall','store','long','cant','ward','boil','back','dry'];
HG_SKIN.foreman={base:'lampjaw',name:'The Foreman',s:1.08,room:'long',pool:FAC,walk:1.25,run:4.4,reach:1.1,spd:1.02,foot:'thump'};Object.assign(HG_K.VO,{foreman:'breath'});Object.assign(HG_K.SN,{foreman:'snort'});A.KIND.digger={...A.KIND.wither,name:'The Foreman'};
const mk0=P.mk;P.mk=function(t){if(t==='digger'){const m=mk0.call(this,'wither');m.kk='digger';m.k={...m.k,name:'The Foreman'};const lo=/_l$/.test(m.parts[0].m);m.parts[0].m=!lo&&this.g.M.digger?'digger':this.g.M.digger_l?'digger_l':'digger';m.parts[0].low='digger_l';return m}const m=mk0.call(this,GONE[t]||t);if(t==='foreman')m.home=m.home||'long';return m};
const ls0=P.lodSet;P.lodSet=function(){ls0.call(this);const hi=!HG_Q[this.qn].lod&&!this.xr;for(const m of[...this.mons,...(this.me?[this.me]:[]),...(this.killS&&this.killS.m?[this.killS.m]:[])])if(m.kk==='digger')m.parts[0].m=hi&&this.g.M.digger?'digger':'digger_l'};
const setup0=P.setup;
P.setup=function(){setup0.call(this);
 // words: bold black, either painted straight on the wall or on a worn enamel plate
 for(const t of this.L.meta.txt||[]){const W=t.w||512,H=t.h||128;this.label(t.o,t.x,t.y,W,H,(c,w,h)=>{const K=HG_HAND;c.clearRect(0,0,w,h);c.textAlign='center';c.textBaseline='middle';let q=7+t.s.length*131+t.s.charCodeAt(0);const r=()=>(q=(q*16807)%2147483647)/2147483647;
  if(!t.paint){c.fillStyle=t.bg||'#cdbf98';c.fillRect(2,2,w-4,h-4);const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(255,250,230,.18)');g.addColorStop(1,'rgba(40,24,10,.30)');c.fillStyle=g;c.fillRect(2,2,w-4,h-4);c.strokeStyle='rgba(20,16,12,.8)';c.lineWidth=Math.max(3,h*.04);c.strokeRect(h*.07,h*.07,w-h*.14,h-h*.14)}
  c.font='bold '+Math.round(h*(t.paint?.92:.58))+'px '+K.F;const m=c.measureText(t.s).width,k=Math.min(1,w*(t.paint?.96:.84)/m);c.save();c.translate(w/2,h*.535);c.scale(k,1);c.fillStyle=t.c||'#14110e';c.fillText(t.s,0,0);c.restore();
  if(t.paint){c.globalCompositeOperation='destination-out';for(let i=0;i<w*h/420;i++){const x=r()*w,y=r()*h,a=r()*r()*6+.5;c.globalAlpha=.25+.6*r();c.beginPath();c.ellipse(x,y,a*(1+r()*2),a*(1+r()),0,0,7);c.fill()}for(let i=0;i<w/16;i++){const x=r()*w,l=h*(.2+r()*.8);c.globalAlpha=.06+.2*r();c.fillRect(x,r()*h*.6,1+r()*2.5,l)}c.globalAlpha=1;c.globalCompositeOperation='source-over'}
  else{for(let i=0;i<26;i++){const e=r()*4|0,x=e<2?r()*w:e===2?r()*h*.16:w-r()*h*.16,y=e===0?r()*h*.16:e===1?h-r()*h*.16:r()*h,a=r()*r()*h*.10+1.5;c.globalAlpha=.35+.5*r();c.fillStyle=r()<.6?'#5b3218':'#33200f';c.beginPath();c.ellipse(x,y,a*(1+r()),a,r()*3,0,7);c.fill();if(r()<.3){c.globalAlpha=.3;c.fillRect(x-1,y,2,r()*h*.5)}}c.globalAlpha=1}},{gl:t.gl===undefined?.03:t.gl,R:2})}};
/* the way in shuts by itself once you are far enough down the corridor to hear it and not stop it */
const step0=P.step;
P.step=function(dt){step0.call(this,dt);if(this.gm!=='night'||this.mode!=='play'||!this.gate||this.paused)return;const r=this.room,N=globalThis.HG_NET;if(N&&N.ctx)return;
 if(this.t<(this.slT||0))return;if(this.gate.want===1&&!this.slam){if(r==='long'||r==='hall')this.slI=(this.slI||0)+dt;if((this.slI||0)>3.5){this.slam=1;this.gate.want=0;const p=[0,1.4,56.9];this.sfx('door',p,2.2);this.sfx('thump',p,2);setTimeout(()=>{this.sfx('growl',[0,1.2,52],1.6)},1700);this.dipT=1.6}}
 if(this.dipT>0){this.dipT-=dt;this.dip=Math.max(this.dip||0,.55+.4*Math.sin(this.t*37)*Math.sin(this.t*11))}};
const start0=P.start;P.start=function(m){this.slam=0;this.slI=0;this.dipT=0;start0.call(this,m);if(['endless','dark','hunt'].includes(this.gm)){this.yaw=0;if(this.me)this.me.yaw=0}};
/* wet rooms drip, tall trees creak, old pipes knock: always somewhere you are not looking */
const step2=P.step;P.step=function(dt){step2.call(this,dt);if(this.paused||this.mode!=='play'||!this.vp||this.scr)return;const r=this.room,k=(n,R0,v,h)=>{const a=rnd(6.283),d=rnd(R0*.5,R0);this.sfx(n,[this.vp[0]+Math.cos(a)*d,h,this.vp[2]+Math.sin(a)*d],v)};
 if((r==='pump'||r==='cant'||r==='dry'||r==='back')&&rnd()<dt*(r==='pump'?1.1:.28))k('drip',7,1,0);if(r==='wood'&&rnd()<dt*.05)k('creak',15,.7,6);if((r==='long'||r==='boil'||r==='hall')&&rnd()<dt*.035)k(rnd()<.6?'tmetal':'knock0',14,.8,2.8)};
/* ---- blood that behaves like a liquid: ligaments that stretch and tear in the air, spatter that shows which way it came from, hands that drip.
   They are drawn as a few thin ropes in place of hundreds of round drops, so a big hit costs the headset less than it used to ---- */
const Go=A.Gore.prototype,HS=()=>!!globalThis.HG_HS,bu0=Go.burst,rs0=Go.rstep,st1=Go.step,cl1=Go.clear;
const cone=(D,k)=>norm(add(D,[rnd(-k,k),rnd(-k,k),rnd(-k,k)]));
Go.burst=function(p,d,n,sp=4,spread=.6){if(this.lv<2||n<26){bu0.call(this,p,d,n,sp,spread);return}bu0.call(this,p,d,n*(HS()?.42:.66),sp,spread);const D=len(d)>.01?norm(d):[0,1,0],G=this.lig||(this.lig=[]),big=HS()?16:40;
 for(let i=Math.min(HS()?7:16,2+Math.round(n/20));i>0&&G.length<big;i--){const r=cone(D,spread*.95),v=sp*rnd(.35,1.15),N=5+Math.floor(rnd(5)),u=cone(r,.5),w=rnd(-1,1),P=[];for(let k=0;k<N;k++){const t=k/(N-1);P.push({p:add(p,add(mul(r,.02+.05*t),mul(u,.012*k))),v:add(mul(r,v*(1.12-.62*t)),add(mul(u,.45*Math.sin(t*5+w)*v*.22),[0,.5*t*rnd(.6),0])),t:rnd(.05),k:1})}G.push({get:()=>null,t:0,T:1,sp:0,a:[0,0,0],ph:0,P,e:0,mo:false,r:rnd(.0030,.0090)*(n>200?1.35:1)})}
 // cast-off: long tear-shaped marks that point back at the wound
 const Z=this.lz||(this.lz=[]);for(let i=Math.min(HS()?4:9,Math.round(n/24));i>0;i--){const r=cone(add(D,[0,-.15,0]),spread*1.2),o=this.w.cast(p,.01,mul(r,4.2));if(!o.hit)continue;const t=sub(r,mul(o.n,dot(r,o.n))),l=len(t);if(l<.40)continue;Z.push({t:o.t/(sp*1.1),p:sub(o.p,mul(o.n,.008)),n:o.n,d:mul(t,1/l),s:rnd(.05,.16)*(1-o.t/7),e:l})}};
Go.rstep=function(dt){rs0.call(this,dt);const G=this.lig;if(!G||!G.length||this.lv<2)return;const J=this.jet,R=this.jr;this.jet=G;this.jstep(dt);this.lig=this.jet;this.rp.push(...this.jr);this.jet=J;this.jr=R};
Go.step=function(dt){st1.call(this,dt);const Z=this.lz;if(Z&&Z.length){for(const z of Z){z.t-=dt;if(z.t<=0&&this.lv){const a=this.ang(z.n,z.d);this.mark(2,z.p,z.n,z.s,a,.93);if(rnd()<.6)for(let k=1;k<4;k++){const q=add(z.p,mul(z.d,z.s*(.9+k*.55)));if(this.w.dist(add(q,mul(z.n,-.02)))<.03)this.splat(q,z.n,z.s*.16/k)}}}this.lz=Z.filter(z=>z.t>0)}};
Go.clear=function(){cl1.call(this);this.lig=[];this.lz=[]};
const step1=P.step;P.step=function(dt){step1.call(this,dt);const g=this.gore,a=this.av;if(!g||g.lv<2||!a||!a.bl||!this.loco||this.me||this.mode==='kill'||this.paused)return;for(let i=0;i<2;i++){const b=a.bl[i],h=this.loco.H[i];if(b>.35&&h&&rnd()<dt*2.6*b)g.drop(add(h.p,[rnd(-.03,.03),-.07,rnd(-.03,.03)]),[0,-.1,0],.0028+rnd(.0018),2)}};
/* ---- eyes catch your torch from the far end of the corridor before you can see what they belong to ---- */
const build0=P.build,EY={lampjaw:[4,.0345,2.0885,-.247,[1,.70,.36]],deadfall:[4,.0345,2.0885,-.240,[.62,1,.58]],wither:[6,.0310,1.826,-.200,[1,.86,.60]],foreman:[4,.0308,2.104,-.254,[1,.80,.46]]};
P.build=function(){const S=build0.call(this),e=this.eye||this.vp;if(!this.torch||this.me||this.mode==='kill'||this.mode==='title'||!S.glo)return S;const f=this.vf||[0,0,-1];for(const m of this.mons){const E=EY[m.skin||m.type];if(!E||m.rags&&m.rags[0]||m.home==='test'||!m.W[E[0]])continue;const c=X4.pt(m.W[E[0]],[0,E[2],E[3]]),v=sub(c,e),d=len(v);if(d<2.2||d>30)continue;const k=cl((dot(mul(v,1/d),f)-.86)/.10);if(k<=0)continue;const W=m.W[E[0]],n=[-W[8],-W[9],-W[10]],fc=cl((-dot(norm(n),mul(v,1/d))-.15)/.5);if(fc<=0)continue;if((m.eyT||0)<this.t){m.eyT=this.t+.12;m.eyV=this.world.los(e,add(c,mul(v,-.25/d)))}if(!m.eyV)continue;
 for(const q of[-1,1])if(S.nglo<190){const p=X4.pt(W,[q*E[1],E[2],E[3]]);S.glo.set([...p,.030+.0030*d,0,0,0,0,...E[4],.85*k*fc*cl((d-2.2)/2)],S.nglo++*12);if(S.nglo<190)S.glo.set([...p,.11+.007*d,0,0,0,0,...E[4],.16*k*fc*cl((d-2.2)/2)],S.nglo++*12)}}return S};
})();
