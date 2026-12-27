/* MAULED VR: three things to do today. The same three for everybody, new ones every morning */
(function(){
const V=HG_LEVEL.V,{add,sub,mul,len,norm,cross}=V,{T,E,rnd,fwd}=HG_ACT,P=HG_GAME.prototype,{Msh}=HG_GOODS,{cel,sub:S4}=HG_STF,{SAFE}=HG_K,WD=cel(0,2),DK=cel(1,1),PAP=S4(1,0);
const A=[['hoop',5,'Score 5 hoops',25],['boing',20,'Bounce 20 times',20],['tower',1,'Stand on top of the tower',20],['wireL',2,'Take the wire down twice',20],['shot',3,'Three hoops in one minute',30]],
 B=[['wire',3,'Ride 3 wires in the dark',30],['toll',1,'Ring the bell',30],['bolts',15,'Pick up 15 bolts',30],['power',2,'Turn on 2 breakers',35],['escape',2,'Lose a monster twice',40],['roof',1,'Stand on a village roof',25],['mast',1,'Climb the radio mast',30],['record',1,'Stop the record',25],['well',1,'Look down the well',30],['dive',3,'Jump off the high board 3 times',35],['duck',1,'Sit on the duck',25],['box',1,'Let the box play to the end',35],['rooms',9,'Be in 9 rooms in one night',30]],
 C=[['night',1,'Get out alive',50],['bolts',30,'Pick up 30 bolts',45],['power',3,'Turn on 3 breakers',45],['escape',4,'Lose a monster 4 times',50],['birdl',1,'Find a bird, or ring the bell',35]];
const day=()=>{const d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()},pick=(L,s)=>{let h=Math.imul(s^2654435769,2246822519);h^=h>>>13;h=Math.imul(h,3266489917);h^=h>>>16;return L[(h>>>0)%L.length]};
const today=()=>{const d=day(),a=pick(A,d*3+1),b=pick(B,d*3+2);let c=pick(C,d*3+5);if(c[0]===b[0])c=C[0];return[a,b,c]};
const book=G=>{const s=G.save,d=day();if(!s.jb||s.jb.d!==d)s.jb={d,p:[0,0,0],k:[0,0,0]};return s.jb};
P.job=function(k,n=1){const J=today(),b=book(this);let ch=0;J.forEach((j,i)=>{if(j[0]!==k&&!(j[0]==='birdl'&&(k==='bird'||k==='toll'))||b.k[i])return;b.p[i]=Math.min(j[1],b.p[i]+n);ch=1;if(b.p[i]>=j[1]){b.k[i]=1;const all=b.k.every(v=>v),w=j[3]+(all?40:0);this.save.bank+=w;this.upd();this.sfx('buy',null,.9);this.sfx('coin',null,.8);const p=add(this.eye||this.vp,mul(fwd(this.yaw),1.6));if(this.shout)this.shout('+'+w+' BOLTS',p,0);this.toast((all?'All three done. ':'')+j[2]+'. +'+w+' bolts')}});if(ch){this.store();this.jbD&&this.jbD()}};
const wrap=(n,f)=>{const o=P[n];if(o)P[n]=function(...a){return f.call(this,o,a)}};
wrap('hoop',function(o,a){const r=o.apply(this,a);if(a[0]){this.job('hoop');const t=this.t,h=this.hoT=(this.hoT||[]).filter(x=>t-x<60);h.push(t);if(h.length>=3)this.job('shot',3)}return r});
wrap('ride',function(o,a){const z=this.zp;const r=o.apply(this,a);if(!z&&this.zp)this.job(this.gm==='lobby'?'wireL':'wire');return r});
wrap('toll',function(o,a){const t=this.t>=(this.tlN||0);const r=o.apply(this,a);if(t)this.job('toll');return r});
wrap('breaker',function(o,a){const w=this.pow&&this.pow[a[0]];const r=o.apply(this,a);const s=()=>{if(!w&&this.pow&&this.pow[a[0]])this.job('power')};s();if(!w&&!this.pow[a[0]])setTimeout(s,500);return r});
wrap('finish',function(o,a){this.job('night');return o.apply(this,a)});
const st0=P.step;P.step=function(dt){const c0=this.carried||0,b0=(this.save.birds||[]).length,w0=this.wlD,g0=this.gr&&this.gr.on;st0.call(this,dt);if(this.paused||this.mode!=='play'||this.me)return;if((this.jbW=(this.jbW||0)-dt)<0){this.jbW=20;if(book(this).d!==this.jbd){this.jbd=book(this).d;this.jbD&&this.jbD()}}
 const p=this.vp,L=this.loco;if(this.gm==='lobby'){if(L.boing&&!this.jbB)this.job('boing');this.jbB=L.boing;if(p[1]>9.4&&Math.abs(p[0])<3.4&&Math.abs(p[2]+19.5)<4&&!this.jbT){this.jbT=1;this.job('tower')}return}
 if((this.carried||0)>c0)this.job('bolts');if((this.save.birds||[]).length>b0)this.job('bird');if(this.wlD&&!w0)this.job('well');if(g0&&this.gr&&!this.gr.on)this.job('record');
 if(L.ground||L.H.some(h=>h.was)){if(this.room==='fair'&&p[1]>-2&&p[1]<1.4&&p[0]>36.2&&p[0]<53&&(p[2]<59||p[2]>79)&&p[2]>49.6&&p[2]<86.3&&!this.jbR){this.jbR=1;this.job('roof')}if(p[1]>10.3&&Math.hypot(p[0]-17,p[2]-71)<2.2&&!this.jbM){this.jbM=1;this.job('mast')}}
 const rs=this.jbS||(this.jbS=new Set());if(!SAFE.has(this.room)&&!rs.has(this.room)){rs.add(this.room);if(rs.size===9)this.job('rooms',9)}
 const h=this.mons.some(m=>m.st==='hunt'&&!(m.rags&&m.rags[0]));if(h)this.jbH=(this.jbH||0)+dt;else if(this.jbH>0){this.jbL=(this.jbL||0)+dt;if(this.jbL>2.5){if(this.jbH>1.5)this.job('escape');this.jbH=0;this.jbL=0}}if(h)this.jbL=0;
 // slates
 if(this.room==='fair'&&L.H.some(h=>h.was)&&len(L.vel)>3.2&&p[1]>-2.4&&p[1]<1.2&&p[0]>36&&p[0]<53.2&&(p[2]<59.2||p[2]>79)&&this.t-(this.slT||0)>1.1&&rnd()<dt*5){this.slT=this.t;this.sfx('slate',add(p,[rnd(-1,1),-.6,rnd(-1,1)]),.9);this.noise.push({p:p.slice(),l:12})}};
const go0=P.start;P.start=function(...a){const r=go0.apply(this,a);this.jbR=this.jbM=this.jbT=this.jbH=this.jbL=0;this.jbS=new Set();return r};
/* ---- the board ---- */
const AT=[-7.7,0,-8.7],YA=1.92,BW=1.62,BH=1.06,Y0=.62;
const GEO=()=>{const m=new Msh(),bx=(x0,y0,z0,x1,y1,z1,uv)=>{const Q=[[[x0,y1,z1],[x1-x0,0,0],[0,0,z0-z1]],[[x0,y0,z0],[x1-x0,0,0],[0,0,z1-z0]],[[x0,y0,z1],[x1-x0,0,0],[0,y1-y0,0]],[[x1,y0,z0],[x0-x1,0,0],[0,y1-y0,0]],[[x1,y0,z1],[0,0,z0-z1],[0,y1-y0,0]],[[x0,y0,z0],[0,0,z1-z0],[0,y1-y0,0]]];for(const[o,u,v]of Q)m.grid(1,1,(a,b)=>add(o,add(mul(u,a),mul(v,b))),uv,1)};
 for(const s of[-1,1])bx(s*.80-.05,0,-.05,s*.80+.05,2.02,.05,WD);for(let i=0;i<5;i++)bx(-.86,Y0+i*.232,-.085,.86,Y0+i*.232+.222,-.052,WD);bx(-.98,1.98,-.17,.98,2.02,.12,WD);bx(-.94,2.02,-.13,.94,2.05,.08,WD);return{v:new Float32Array(m.v),i:new Uint16Array(m.i)}};
const su0=P.setup;P.setup=function(){su0.call(this);const c=Math.cos(YA),s=Math.sin(YA),X=[c,0,-s],Z=[s,0,c];if(this.addWide){this.addWide({t:2,c:[AT[0],Y0+.58,AT[2]],h:[.90,.62,.07],m:[X,[0,1,0],Z],k:2});for(const q of[-.8,.8])this.addWide({t:1,a:1,c:[AT[0]+X[0]*q,.5,AT[2]+X[2]*q],r:.07,h:.5,k:2})}
 const n=mul(Z,-1),x=mul(X,-1),o=add(add(AT,mul(n,.092)),add(mul(x,-BW/2),[0,Y0+.03,0]));const L=this.label(o,mul(x,BW),[0,BH,0],620,404,null,{gl:.34,R:2});
 this.jbD=()=>{const J=today(),b=book(this);L.set((c,w,h)=>{const H=HG_HAND;H.card(c,w,h,'');H.fit(c,'Today',w/2,50,40,w-60);J.forEach((j,i)=>{const y=128+i*92,ok=b.k[i];c.save();c.globalAlpha=ok?.42:1;H.fit(c,j[2],w/2,y,25,w-70);c.restore();if(ok){c.fillStyle='#8c1a12';const q=Math.min(w-90,j[2].length*17);c.fillRect(w/2-q/2,y-11,q,5)}H.fit(c,ok?'Done':(j[1]>1?b.p[i]+' of '+j[1]+'     ':'')+'+'+j[3],w/2,y+36,17,w-90)})})};this.jbD()};
const bd0=P.build;P.build=function(){const S=bd0.call(this);if(!S||this.gm!=='lobby'||!S.rooms||!S.rooms.includes('lobby')||len(sub(AT,this.eye||this.vp))>32)return S;(S.tools=S.tools||[]).push({k:'jboard',geo:GEO,M:T(AT,E(0,YA,0)),at:add(AT,[0,1,0]),r:1.4,room:'lobby',amb:this.probe(add(AT,[-Math.sin(YA)*.8,1.3,-Math.cos(YA)*.8]),'lobby').map(v=>v*.66)});return S};
})();
