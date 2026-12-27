/* MAULED VR: what they do when they think nobody is there */
(function(){
const V=HG_LEVEL.V,{add,sub,mul,len,norm}=V,{rnd,cl,lerp,sm}=HG_ACT,P=HG_GAME.prototype,TY=new Set(['lampjaw','foreman']);
const mx=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
let HB=null;const table=M=>{const f=M.furnF,C=M.furnC,o={
 ward:[{p:[23.4,0,20.15],y:0,a:'drink',T:[9,15],k:1}],
 cant:[{p:[-25.6,0,25.5],y:0,a:'guest',T:[10,18]},{p:[-24.5,0,16.35],y:0,a:'chop',T:[8,15]}],
 lab:[{p:[17.25,0,50.05],y:Math.PI,a:'tap',T:[8,14]},{p:[19.6,0,47.95],y:0,a:'work',T:[8,14]}],
 store:[{p:[-42.4,0,22.98],y:0,a:'pick',T:[8,14]}],
 long:[{p:[-.8,0,33.55],y:0,a:'map',T:[7,12]}]};
 if(C)o.boil=[{p:[C[0]+f[0]*3.15,0,C[2]+f[2]*3.15],y:Math.atan2(f[0],f[2]),a:'feed',T:[10,18]}];return o};
const drop=m=>{if(!m.hb)return;const w=m.hb.on;m.hb=null;if(w){m.arms=[null,null];m.crouch=0;m.headAdd=[0,0,0];m.look=null;m.jaw=.2}};
const A={
 // shovels it in with its hands
 feed(G,m,t,F,R,S,on){const u=(t%2.5)/2.5,dn=sm(0,.22,u)*(1-sm(.34,.55,u)),th=sm(.50,.60,u)*(1-sm(.70,.95,u));m.crouch=.55*dn+.10;const lo=add(m.p,add(add(mul(R,.62*S),mul(F,.25)),[0,.42,0])),hi=add(m.p,add(mul(F,1.05),[0,1.12+.10*Math.sin(u*6),0])),q=mx(mx(add(m.p,add(mul(F,.45),[0,.95,0])),lo,dn),hi,th);for(const i of[0,1])m.arms[i]={p:add(q,mul(R,i?.13:-.13)),d:norm(add(mul(F,1),[0,dn?-.9:.1,0])),w:1};m.headAdd=[.18*dn-.06*th,(.5*dn)*-1,0];if(on(.57)){G.sfx('burn',G.L.meta.furn,.5);G.sfx('clang',G.L.meta.furn,.35);if(G.room==='boil')G.fbo=Math.max(G.fbo||0,.55)}if(on(.26))G.sfx('slate',lo,.6);return 2.5},
 // on all fours at the edge of the water
 drink(G,m,t,F,R,S,on){const u=(t%1.7)/1.7;m.crouch=1.25;m.headAdd=[.55+.16*Math.sin(u*6.283),.05*Math.sin(t*.7),.10*Math.sin(t*.9)];m.jaw=.25+.35*Math.max(0,Math.sin(u*6.283));for(const i of[0,1])m.arms[i]={p:add(m.p,add(add(mul(R,i?.36:-.36),mul(F,.78)),[0,.0,0])),d:norm(add(F,[0,-.5,0])),w:1};if(on(.35))G.sfx('sip',add(m.p,F),.9);if(on(.8)&&rnd()<.4)G.sfx('gulp',m.p,.6);return 1.7},
 // the one standing behind the empty chair
 guest(G,m,t,F,R,S,on){m.crouch=.22;m.headAdd=[.10,.20*Math.sin(t*.45),.34*Math.sin(t*.8)];m.jaw=.12+.10*Math.max(0,Math.sin(t*2.6));for(const i of[0,1])m.arms[i]={p:add(m.p,add(add(mul(R,i?.24:-.24),mul(F,.68)),[0,1.06,0])),d:[0,-1,-.1],w:1};if(on(.1)&&rnd()<.8)G.sfx('mutter',m.p,.8);return 3.4},
 // dinner
 chop(G,m,t,F,R,S,on){const u=(t%1.25)/1.25,up=sm(0,.45,u)*(1-sm(.52,.60,u)),b=add(m.p,add(mul(F,1.05),[0,.92,0]));m.crouch=.30+.08*(1-up);m.arms[1]={p:add(b,add(mul(R,.10),[0,.72*up,0])),d:norm(add(F,[0,-.7,0])),w:1};m.arms[0]={p:add(b,add(mul(R,-.26),[0,.02,0])),d:norm(add(F,[0,-.4,0])),w:1};m.headAdd=[.26-.10*up,.06*Math.sin(t),.12*Math.sin(t*.6)];m.jaw=.15;if(on(.57)){G.sfx('crunch',b,.85);G.sfx('chewb',b,.4);if(G.goreLv&&G.room==='cant'&&G.gore)G.gore.burst(b,[0,1,.3],26,1.7,.7)}return 1.25},
 // tap, tap. is it still alive
 tap(G,m,t,F,R,S,on){const u=(t%3.6)/3.6,k=u<.45?Math.max(0,Math.sin(u/.45*6.283*2-1.2)):0,g=add(m.p,add(add(mul(F,.80+.05*k),mul(R,.22)),[0,1.50,0]));m.crouch=.42;m.arms[1]={p:g,d:norm(add(F,[0,.25,0])),w:1};m.arms[0]=null;m.headAdd=[.02,.10*Math.sin(t*.6),.40*Math.sin(t*.55)];m.jaw=.12;if(on(.10)||on(.32))G.sfx('click',g,1.1);return 3.6},
 work(G,m,t,F,R,S,on){const u=(t%2.1)/2.1,s=Math.sin(u*6.283),b=add(m.p,add(mul(F,.98),[0,1.02,0]));m.crouch=.50;for(const i of[0,1])m.arms[i]={p:add(b,add(mul(R,(i?.20:-.20)+(i?.10*s:0)),[0,i?.05*Math.max(0,s):0,0])),d:norm(add(F,[0,-.8,0])),w:1};m.headAdd=[.34,.05*Math.sin(t*3),.14*Math.sin(t*.7)];m.jaw=.12;if(on(.3))G.sfx(rnd()<.5?'fwet':'squash',b,.6);if(on(.75)&&rnd()<.3)G.sfx('drop',b,.5);return 2.1},
 pick(G,m,t,F,R,S,on){const u=(t%3.0)/3.0,re=sm(0,.25,u)*(1-sm(.35,.55,u)),ea=sm(.45,.60,u)*(1-sm(.9,1,u)),mo=m.mouth?m.mouth():add(m.p,[0,1.7,0]),g=add(m.p,add(add(mul(F,1.05),mul(R,.18)),[0,1.18,0]));m.crouch=.26;m.arms[1]={p:mx(mx(add(m.p,add(mul(F,.5),[0,1.0,0])),g,re),add(mo,mul(F,.10)),ea),d:norm(add(F,[0,ea?.9:.1,0])),w:1};m.arms[0]=null;m.headAdd=[.14*re-.12*ea,0,.12*Math.sin(t*.8)];m.jaw=.1+.5*ea*Math.abs(Math.sin(t*9));if(on(.27))G.sfx('rustle',g,.9);if(on(.66))G.sfx('munch',mo,.8);return 3.0},
 // it is reading the map
 map(G,m,t,F,R,S,on){const x=.55*Math.sin(t*.42),y=1.42+.22*Math.sin(t*.67);m.crouch=.16;m.arms[1]={p:add(m.p,add(add(mul(F,.98),mul(R,x)),[0,y,0])),d:norm(F),w:1};m.arms[0]=null;m.headAdd=[.02,-.3*x,.30*Math.sin(t*.5)];m.jaw=.1;if(on(.2)&&rnd()<.6)G.sfx('mutter',m.p,.7);if(on(.6)&&rnd()<.5)G.sfx('click',add(m.p,mul(F,.9)),.5);return 2.8}};
const th0=P.think;P.think=function(m,dt){const n=globalThis.HG_NET;if(!TY.has(m.skin||m.type)||m.pup||this.gm==='test'||this.gm==='lobby'||this.gm==='hunt'||this.me||this.mode==='kill'||m.rags&&m.rags[0]||m.feed>0)return th0.call(this,m,dt);
 const T=this.t,h=m.hb;if(!h){const r=th0.call(this,m,dt);if(m.st==='roam'&&T>(m.hbT||(m.hbT=T+rnd(6,20)))){m.hbT=T+rnd(18,45);if(!HB)HB=table(this.L.meta);const L=[];for(const k in HB)for(const q of HB[k])if(Math.hypot(q.p[0]-m.p[0],q.p[2]-m.p[2])<24)L.push(q);if(L.length){const s=L[Math.floor(rnd(L.length))];if(!this.mons.some(q=>q!==m&&q.hb&&q.hb.s===s)&&Math.hypot(s.p[0]-this.vp[0],s.p[2]-this.vp[2])>4){const y=s.k?this.ground([s.p[0],.3,s.p[2]]):0;m.hb={s,q:[s.p[0],y,s.p[2]],t:0,w:0,T:rnd(...s.T)};m.goal=m.hb.q.slice();m.path=null}}}return r}
 if(m.st!=='roam'||h.w>75){drop(m);m.hbT=T+rnd(20,40);return th0.call(this,m,dt)}
 const d=Math.hypot(m.p[0]-h.q[0],m.p[2]-h.q[2]);if(!h.on){h.w+=dt;if(d<(h.w>9?1.7:1.0)){h.on=1;h.t=0;h.d0=Math.max(.5,d/1.3);h.p0=m.p.slice();h.y0=m.yaw}else{if(!m.goal){m.goal=h.q.slice();m.path=null}const r=th0.call(this,m,dt);if(m.st!=='roam')drop(m);return r}}
 // there. it still hears you
 m.goal=null;m.wt=3;const y0=m.yaw;th0.call(this,m,dt);if(m.st!=='roam'){drop(m);m.hbT=T+rnd(20,40);return}h.t+=dt;if(h.t>h.T){drop(m);m.hbT=T+rnd(25,55);m.wt=0;return}
 const k=cl(h.t/h.d0);m.p=mx(h.p0,h.q,k);const dy=Math.atan2(Math.sin(h.s.y-y0),Math.cos(h.s.y-y0));m.yaw=y0+dy*Math.min(1,dt*6);m.sp=k<1?1.25:0;const F=[-Math.sin(h.s.y),0,-Math.cos(h.s.y)],R=[Math.cos(h.s.y),0,-Math.sin(h.s.y)];let per=2;const t=h.t,on=f=>{const a=(t-dt)/per,b=t/per;return Math.floor(b-f)>Math.floor(a-f)};if(k>=1){m.arms=[null,null];m.look=null;per=PR[h.s.a];A[h.s.a](this,m,t,F,R,m.S||1,on)}m.anim(k<1?dt*.5:0)};
const PR={feed:2.5,drink:1.7,guest:3.4,chop:1.25,tap:3.6,work:2.1,pick:3.0,map:2.8};
globalThis.HG_HAB={table,A};
})();
