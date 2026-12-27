/* MAULED VR: no two nights the same. Everybody in the world gets the same one, and it changes every twenty minutes */
(function(){
const V=HG_LEVEL.V,{add,sub,mul,len}=V,{cl,lerp,rnd,sm,fwd}=HG_ACT,P=HG_GAME.prototype,{SAFE}=HG_K,LEN=1200;
const EV=[['QUIET NIGHT','#1d2a22',0],['THICK FOG','#33414a',0],['BLOOD MOON','#6a1410',1],['BAD WIRING','#5a4a16',0],['HE HEARS YOU','#2a2a2a',0],['HUNGRY','#4a2016',1]];
const hsh=n=>{let x=Math.imul(n^0x9e3779b9,0x85ebca6b);x^=x>>>13;x=Math.imul(x,0xc2b2ae35);return(x^x>>>16)>>>0};
const at=k=>{const a=hsh(k)%EV.length,b=hsh(k-1)%EV.length;return a===b?(a+1+k%4)%EV.length:a},clock=()=>Math.floor(Date.now()/1000);
globalThis.HG_NIGHT={at,EV,now:()=>globalThis.HG_EV!==undefined?HG_EV:at(Math.floor(clock()/LEN))};const NG=HG_NIGHT;
/* a board on the tower: what tonight is, and how long it lasts */
const mm=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
P.nightBoard=function(){if(!this.nbL)this.nbL=this.label([-1.05,1.72,-17.02],[2.1,0,0],[0,.92,0],420,184,null,{gl:.75,rm:'lobby'});const c=clock(),k=Math.floor(c/LEN),e=EV[NG.now()],nx=EV[at(k+1)];const left=LEN-c%LEN,key=k+':'+Math.floor(left/10);if(this.nbK===key)return;this.nbK=key;const H=HG_HAND;this.nbL.set((c,w,h)=>{c.fillStyle='#cdbf9c';c.fillRect(0,0,w,h);for(let i=0;i<90;i++){c.fillStyle=`rgba(70,48,28,${(.03+.07*((i*37%11)/11)).toFixed(3)})`;c.fillRect((i*97)%w,(i*53)%h,8+(i*31)%60,1+(i%3))}c.strokeStyle='#4a3826';c.lineWidth=7;c.strokeRect(4,4,w-8,h-8);c.fillStyle='#171411';H.fit(c,'TONIGHT',w/2,34,30,w-40);c.fillStyle=e[1];H.fit(c,e[0],w/2,88,62,w-46);c.fillStyle='#171411';H.fit(c,'NEXT IN '+mm(Math.floor(left/10)*10)+'   '+nx[0],w/2,148,24,w-46)})};
const go0=P.start;P.start=function(k,...a){const r=go0.call(this,k,...a);this.ev=k==='night'?NG.now():0;this.evT=rnd(14,26);this.evO=0;this.evS=2.2;return r};
const st0=P.step;P.step=function(dt){st0.call(this,dt);if(this.paused)return;if(this.gm==='lobby'){this.nightBoard();return}if(this.gm!=='night'||this.mode!=='play')return;
 if(this.evS>0){this.evS-=dt;if(this.evS<=0&&this.ev&&this.shout){this.shout(EV[this.ev][0],add(this.eye||this.vp,mul(fwd(this.yaw),2.2)),this.ev===2);if(this.ev===2)this.sfx('scr3',add(this.vp,[18,6,-22]),.7)}}
 // the lights go, and take their time coming back
 if(this.ev===3&&!SAFE.has(this.room)&&this.room!=='wood'){this.evT-=dt;if(this.evT<=0){if(this.evO){this.evO=0;this.evT=rnd(26,55);this.sfx('lever',null,.8);this.sfx('hum1',null,.6)}else{this.evO=1;this.evT=rnd(5,11);this.sfx('gate',null,.7);this.sfx('clang',add(this.vp,[rnd(-7,7),2,rnd(-7,7)]),1)}}}};
const th0=P.think;P.think=function(m,dt){const e=this.gm==='night'?this.ev:0;if(!e||m.type==='dummy'||m.pup)return th0.call(this,m,dt);
 if(e===2||e===5){const s=m.spd;m.spd=(s===undefined?1:s)*(e===2?1.10:1.05);th0.call(this,m,dt);m.spd=s;return}
 if(e===4&&(m.skin==='foreman'||m.type==='lampjaw')){const N0=this.noise;if(N0.length)this.noise=N0.map(n=>({...n,l:n.l*1.7}));th0.call(this,m,dt);this.noise=N0;return}
 return th0.call(this,m,dt)};
const sp0=P.spawnAll;P.spawnAll=function(){sp0.call(this);if(this.gm!=='night'&&this.mode!=='play')return;const e=NG.now(),n=globalThis.HG_NET;if(this.gm!=='night'||n&&n.live&&!n.isHost)return;const put=(t,h)=>{const p=this.rndSpot(h);if(!p||len(sub(p,this.vp))<14)return;const m=this.mk(t);m.place(p,rnd(6));m.home=h;m.anim(.02);this.mons.push(m)};if(e===4)put('foreman','ward');if(e===5&&!globalThis.HG_HS)put('lampjaw','boil')};
const bd0=P.build;P.build=function(){const S=bd0.call(this),g=this.g;if(this.room==='wood'&&globalThis.HG_HS&&S&&S.rooms){const p=this.vp,D={fair:[28,80,24],pump:[-41,57,22],back:[0,57,30]};S.rooms=S.rooms.filter(k=>{const d=D[k];return!d||Math.hypot(p[0]-d[0],p[2]-d[1])<d[2]})}if(this.gm!=='night'||this.mode==='title')return S;const w=this.room==='wood'||this.room==='fair';
 if(this.ev===1){g.fogD*=w?1.75:1.9;if(!w)g.fog=[.030,.036,.040]}
 if(this.ev===2){if(w)g.fog=[.082,.018,.014];else g.fog=[.022,.012,.011];g.base*=w?.92:1}
 if(this.ev===3){this.evK=lerp(this.evK||0,this.evO,.18);if(!w&&this.evK>.01)g.base*=1-.90*this.evK*(Math.sin(this.t*47)>.93?.4:1)}
 return S};
})();
