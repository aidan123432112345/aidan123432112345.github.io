/* MAULED VR gore, second pass: real streams from cut vessels, drips from ceilings, slow pools, bloody tracks, last twitches, blood on your eyes */
(function(){
const V=HG_LEVEL.V,{add,sub,mul,dot,len,norm,cross}=V,A=HG_ACT,{Gore,Body,Rag,Avatar,Monster,cl,lerp,rnd,mix3,fwd}=A,P=HG_GAME.prototype,HS=()=>!!globalThis.HG_HS;
const sp0=Gore.prototype.spurt,rs0=Gore.prototype.rstep,st0=Gore.prototype.step,cl0=Gore.prototype.clear,sl0=Gore.prototype.splat,bu0=Gore.prototype.burst;
/* a jet is one unbroken rope of blood: points leave the vessel, fall, and burst where they land */
Gore.prototype.spurt=function(get,time,rate=60,sp=2.6){sp0.call(this,get,time*1.25,rate,sp);if(rate>140&&time>.25&&(this.sy||0)<this.now){const g=get();if(g){this.sy=this.now+1.2;this.snd('spray',g.p,1)}}if(this.lv<2||rate<55)return;const J=this.jet||(this.jet=[]),n=Math.min(HS()?2:4,1+Math.round(rate/130));for(let i=0;i<n&&J.length<(HS()?5:14);i++)J.push({get,t:time*rnd(.8,1.15),T:time,sp:sp*rnd(.75,1.25),a:[rnd(-.24,.24),rnd(-.10,.26),rnd(-.24,.24)],ph:rnd(.5),P:[],e:0,mo:time<.25,r:rnd(.0042,.0082)*(rate>250?1.4:1)*(time<.25?.75:1)})};
Gore.prototype.jstep=function(dt){const J=this.jet;if(!J||!J.length){this.jr=[];return}const h=Math.min(dt,.033),w=this.w,out=[];for(const j of J){j.t-=dt;j.e+=dt;const k=cl(j.t/j.T),beat=j.mo?1:Math.max(0,Math.sin((j.T-j.t)*8.5+j.ph)),pw=j.t>0?(.30+.70*beat*beat)*(.35+.65*k):0,g=pw>.12?j.get():null;
  for(const p of j.P){p.v[1]-=9.8*h;p.p=add(p.p,mul(p.v,h));p.t+=h}
  if(g&&j.e>.016){j.e=0;const s=j.mo?0:Math.sin(j.T*3+j.t*5)*.10;j.P.unshift({p:g.p.slice(),v:add(mul(norm(add(g.d,[j.a[0]+s,j.a[1],j.a[2]-s])),j.sp*(.55+.75*pw)),g.v||[0,0,0]),t:0,k:.55+.45*pw})}else if(!g&&j.P.length&&!j.P[0].z)j.P[0].z=1;
  while(j.P.length){const q=j.P[j.P.length-1],o={},d=w.dist(q.p,o);if(d<.02||q.t>.75||j.P.length>22){if(d<.05){const v=len(q.v);this.splat(sub(q.p,mul(o.n,d-.004)),o.n,.018+.010*Math.min(v,6)*rnd(.6,1.4));if(rnd()<.35)for(let i=0;i<2;i++)this.drop(add(q.p,mul(o.n,.02)),add(mul(o.n,rnd(.4,1.3)),[rnd(-.8,.8),rnd(0,.6),rnd(-.8,.8)]),.0022)}j.P.pop();if(j.P.length<23&&q.t<=.75&&d>=.02)break}else break}
  // break the rope where the beat dropped, and draw the pieces
  let seg=[];const flush=()=>{if(seg.length>2)out.push({jet:1,P:seg,a:1,b:1,L:.2,r:j.r,c:[.090,.0034,.0040],v:1,t:0,mx:9});seg=[]};for(const p of j.P){const m=seg.length;if(m&&len(sub(seg[m-1].p,p.p))>.30)flush();else if(m>1&&dot(norm(sub(p.p,seg[m-1].p)),norm(sub(seg[m-1].p,seg[m-2].p)))<.80)flush();if(m>13)flush();seg.push(p);if(p.z)flush()}flush()}
 this.jet=J.filter(j=>j.t>0||j.P.length);this.jr=out};
Gore.prototype.rstep=function(dt){this.rp=this.rp.filter(s=>!s.jet);rs0.call(this,dt);if(this.lv>1){this.jstep(dt);this.rp.push(...this.jr)}};
/* blood on a ceiling comes back down, one drop at a time */
Gore.prototype.splat=function(p,n,s,g=0,a=.96){sl0.call(this,p,n,s,g,a);if(this.lv>1&&n[1]<-.8&&s>.05){const D=this.dr||(this.dr=[]);if(D.length<18)D.push({p:add(p,[rnd(-s,s)*.4,-.012,rnd(-s,s)*.4]),t:rnd(5,11),n:rnd(.1,.6)})}};
Gore.prototype.step=function(dt){st0.call(this,dt);if(this.dr){for(const d of this.dr){d.t-=dt;d.n-=dt;if(d.n<0){d.n=rnd(.25,1.1)*(1+1.2*cl(1-d.t/6));this.drop(d.p,[0,-.05,0],rnd(.0040,.0066),4);if(rnd()<.6){const o=this.w.cast(d.p,.01,[0,-9,0]);if(o.hit)this.snd('drip',o.p,1)}}}this.dr=this.dr.filter(d=>d.t>0)}
 // wounds that are still open feed the pool under them
 if(this.sw){for(const w of this.sw){w.t-=dt;w.n-=dt;if(w.n<0){w.n=.55;const q=w.get();if(q){const o=this.w.cast(q,.01,[0,-1.1,0]);if(o.hit&&o.n[1]>.8)this.splat(sub(o.p,mul(o.n,.006)),o.n,w.s,w.s);w.s=Math.min(this.lv>2?1.0:.85,w.s*1.08)}}}this.sw=this.sw.filter(w=>w.t>0)}};
Gore.prototype.seep=function(get,t=9,s=.10){if(this.lv<2)return;const S=this.sw||(this.sw=[]);if(S.length<10)S.push({get,t,n:rnd(.6),s})};
Gore.prototype.clear=function(){cl0.call(this);this.jet=[];this.jr=[];this.dr=[];this.sw=[]};
Gore.prototype.inPool=function(p){for(const q of this.S)if(q.g&&!q.k&&q.n[1]>.9&&Math.abs(q.p[1]-p[1])<.12&&Math.hypot(q.p[0]-p[0],q.p[2]-p[2])<q.s*.72)return true;return false};
/* a burst right in front of you lands on your eyes */
Gore.prototype.burst=function(p,d,n,sp,spread){bu0.call(this,p,d,n,sp,spread);if(this.eye&&n>24&&this.lv>1){const l=len(sub(p,this.eye()));if(l<1.35)this.onEye=Math.min(.42,(this.onEye||0)+.05+n*.0011*(1.35-l))}};
const sv0=Body.prototype.sever;Body.prototype.sever=function(i,dir,pow,o={}){const n=this.n[i],p=n.p,R=sv0.call(this,i,dir,pow,o);if(R&&this.g.lv>1){this.g.seep(()=>this.own[p]&&this.gonR.has(this.own[p])?null:X4.pt(this.W[p],n.jp||n.h),12,.11);this.g.seep(()=>this.eaten(i)?null:X4.pt(this.W[i],n.h),6,.07);
  // nerves keep firing in the loose piece for a moment
  if(!(this instanceof A.Double)&&this.type!=='dummy')R.tw=1.7}return R};
const rs1=Rag.prototype.step;Rag.prototype.step=function(dt){if(this.tw>0){this.tw-=dt;this.tn=(this.tn||0)-dt;if(this.tn<0&&!this.pin){this.tn=rnd(.10,.34);const q=this.P[Math.floor(rnd(this.P.length))],k=Math.min(1,this.tw)*rnd(.4,1.1);q.o=sub(q.o,mul([rnd(-1,1),rnd(.1,.9),rnd(-1,1)],k/60*1.5));this.still=0}}rs1.call(this,dt)};
/* tracks: whatever walks through a pool leaves prints until its feet run dry */
const mk0=P.mk;P.mk=function(t){const m=mk0.call(this,t),f=m.foot;m.foot=p=>{f&&f(p);const g=this.gore;if(g.lv<2||t==='sump')return;if(g.inPool(p))m.bf=1;if(m.bf>.12){const F=fwd(m.yaw),n=[0,1,0];g.mark(3,[p[0],this.ground([p[0],p[1]+.4,p[2]]),p[2]],n,(t==='lampjaw'?.17:.10)*(m.S||1),g.ang(n,F)-Math.PI/2,.30+.6*m.bf);m.bf*=.84}};return m};
const step0=P.step;P.step=function(dt){const g=this.gore;if(g&&!g.eye)g.eye=()=>this.mode==='kill'?this.killS&&this.killS.cam||[0,99,0]:this.eye||this.vp;step0.call(this,dt);if(g&&this.mode!=='kill'){g.onEye=Math.max(0,(g.onEye||0)-dt*.11);this.splat=this.goreLv>1?g.onEye:0}
 // your own hands pick it up too
 if(g&&g.lv>1&&this.av&&this.loco&&!this.me&&this.mode!=='kill'&&this.mode!=='title'){const b=this.av.bl||(this.av.bl=[0,0]);for(let i=0;i<2;i++){const h=this.loco.H[i];if(h.was&&g.inPool([h.p[0],h.p[1]-.05,h.p[2]]))b[i]=Math.min(1,b[i]+dt*5)}}};
})();
