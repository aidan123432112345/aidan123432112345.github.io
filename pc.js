/* MAULED VR computer: the desk in the lobby where you change everything by typing on real keys */
(function(){
const V=HG_LEVEL.V,{add,sub,mul,dot,len,norm,cross}=V,{cl,lerp,sm}=HG_ACT,{FUR,SAFE}=HG_K,P=HG_GAME.prototype,W=HG_WORLD,CALM=new Set(['staff','lobby','den','way','pic','lounge','games','garden','hub','shop','fit']);
const ROWS=['1234567890','QWERTYUIOP','ASDFGHJKL<','ZXCVBNM'],SP=[['UP',.345,1.5,1],['DOWN',.42,1.5,1],['O1',.3825,.5,2],['O2',.3825,-.5,2],['O3',.3825,-1.5,2]],GAME=['night','endless','dark','hunt','test'],SL=['head','face','body'];
const PG=['ROOM','PLAYERS','NAME','COLOR','TURN','SOUND','MODE','OUTFIT','FUN','CODES','STATS','CREDITS'],GN=['OFF','SOME','FULL','EXTRA'],QN=['low','medium','high','ultra','real'];
const CODES={BANANA:[30],ROOK:[10],SUNNY:[15],CLIMB:[15],LAMP:[0,'antlers'],KESTREL:[0,'propeller']};
FUR[5]=['Yours',[.052,.037,.029]];
const lin=v=>.010+.42*Math.pow(v/9,2.1),def=()=>({name:'',rgb:[3,2,1],turn:{m:'SNAP',v:3},vol:[9,9,9],fun:[0,0,0],codes:[]});
P.pcSave=function(){const s=this.save,d=def();for(const k in d)if(s[k]===undefined)s[k]=d[k];return s};
P.pcApply=function(){const s=this.pcSave();FUR[5][1]=s.rgb.map(lin);if(this.snd&&this.snd.vol)this.snd.vol(...s.vol.map(v=>v/9));const f=(this.gm==='lobby'||this.mode==='test')?s.fun:[0,0,0],L=this.loco;if(L){L.g2=f[0]?4.2:9.8;L.jumpMul=f[1]?1.32:1.1;L.maxJump=f[1]?9.5:6.5}};
/* ---- the machine itself ---- */
const setup0=P.setup,step0=P.step,cam0=P.camera,start0=P.start;
P.setup=function(){setup0.call(this);const M=this.L.meta.pc;if(!M)return;const k=M.kb,S=k.s,U=k.x,Y=k.y,N=k.n;this.pc_={p:0,o:0,t:'',m:'',b:0,go:0};
 this.pcs=this.label(M.scr.o,M.scr.x,M.scr.y,640,434,null,{gl:.42});
 const at=(u,v,h=.018)=>add(k.c,add(add(mul(U,u),mul(Y,v)),mul(N,h))),KS=[];for(let r=0;r<4;r++)for(let c=0;c<ROWS[r].length;c++)KS.push([ROWS[r][c]==='<'?'DEL':ROWS[r][c],(c-4.5)*S-.085,(1.5-r)*S,1]);KS.push(['ENTER',4*S-.085,-1.5*S,2]);KS.push(['!',2.5*S-.085,-1.5*S,1]);this.kx={p:at(2.5*S-.085,-1.5*S,0),x:U,y:Y,n:N,s:S};for(const[n,u,v,w]of SP)KS.push([n,u,v*S,w]);
 this.label(at(2.5*S-.085-S*.45,-1.95*S,.0190),mul(U,S*.90),mul(Y,S*.90),64,64,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#efe6cc');g.addColorStop(1,'#d8ccac');c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#2a2830';c.textAlign='center';c.textBaseline='middle';c.font='700 38px "Arial",sans-serif';c.fillText('!',w/2,h/2+2)},{gl:.05});this.label(at(-.5,-.185,.0172),U,mul(Y,.37),756,280,(c)=>{c.clearRect(0,0,756,280);c.save();c.scale(.756,.756);c.textAlign='center';c.textBaseline='middle';for(const[n,u,v,w]of KS){if(n==='!')continue;const x=500+u*1000,y=185-v*1000,t=n==='UP'?'▲':n==='DOWN'?'▼':n[0]==='O'&&n[1]>0?'OPTION '+n[1]:n;c.fillStyle='#2a2830';c.font=`700 ${t.length>5?21:t.length>1?23:38}px "Arial",sans-serif`;c.fillText(t,x,y+2)}c.restore()},{gl:.25});
 for(const[n,u,v,w]of KS){const hw=w*S/2-.003,hh=S/2-.003;this.quadI(at(u-hw,v-hh),mul(U,hw*2),mul(Y,hh*2),()=>this.xr||this.pcv||this.pcAny?this.pcPress(n):this.pcOpen(),()=>this.pcv?n:'Use the computer',{key:1,pc:1})}
 this.quadI(add(M.scr.o,mul(cross(norm(M.scr.x),norm(M.scr.y)),.03)),M.scr.x,M.scr.y,()=>this.pcOpen(),()=>this.pcv?'Move away to leave':'Use the computer',{pc:1});this.pcApply();this.pcDraw()};
P.pcOpen=function(){if(this.xr||this.pcv||this.mode!=='play')return;this.pcv=.01;this.pcw=0;this.mv=[0,0];if(this.onPc)this.onPc(true)};
P.pcClose=function(){if(!this.pcv)return;this.pcv=0;this.pcx=this.pcc;if(this.onPc)this.onPc(false)};
P.start=function(m){this.pcv=0;const r=start0.call(this,m);if(this.xr){const a=this.yaw-Math.PI;this.xr.st=this.xr.turn=Math.atan2(Math.sin(a),Math.cos(a))}if(this.pcs){this.pcApply();this.pcDraw()}return r};
P.camera=function(){const c=cam0.call(this);if(!this.pcv||this.mode!=='play')return c;const M=this.L.meta.pc,k=sm(0,1,this.pcv),d=norm(sub(M.at,M.eye)),y=Math.atan2(-d[0],-d[2]),a=Math.atan2(Math.sin(y-c.yaw),Math.cos(y-c.yaw)),f=Math.max(.86,2*Math.atan(.545/this.asp));this.eye=c.p;return{p:c.p.map((v,i)=>lerp(v,M.eye[i],k)),yaw:c.yaw+a*k,pitch:lerp(c.pitch,Math.asin(d[1]),k),fov:lerp(c.fov,Math.min(1.75,f),k),roll:0}};
let RB=0;
P.step=function(dt){let km=null;if(this.pcv){km=this.mv;this.pcv=Math.min(1,this.pcv+dt*3.2);const m=Math.hypot(...this.mv);this.pcw=m>.6?(this.pcw||0)+dt:0;this.mv=[0,0];this.jump=false;if(this.pcw>.10||this.mode!=='play')this.pcClose()}step0.call(this,dt);if(km)this.mv=km;
 const s=this.save,c=this.pc_;if(s&&s.fun&&s.fun[2]){RB+=dt*.16;FUR[5][1]=[0,1,2].map(i=>.02+.34*Math.pow(.5+.5*Math.cos(6.283*(RB-i/3)),1.7))}
 const calm=this.mode==='play'&&CALM.has(this.room)&&this.gm!=='dark'?1:0;this.g.calm=lerp(this.g.calm||0,calm*.6,Math.min(1,dt*2));if(this.snd&&this.snd.calm)this.snd.calm(calm);
 if(this.pcs&&this.gm==='lobby'&&this.mode==='play'){const M=this.L.meta.pc,near=len(sub(this.vp,M.p))<6;c.b+=dt;if(near&&c.b>.5){c.b=0;c.on=!c.on;this.fps_=lerp(this.fps_||60,1/Math.max(.004,dt),.3);this.pcDraw()}}};
/* ---- keys ---- */
P.pcPress=function(k){const c=this.pc_,s=this.pcSave(),pg=PG[c.p],N=/^[0-9]$/.test(k)?+k:-1,O=k==='O1'?0:k==='O2'?1:k==='O3'?2:-1,A=k.length===1;this.sfx('press',this.L.meta.pc.p,1.2);c.m='';c.on=1;
 if(k==='UP'||k==='DOWN'){c.p=(c.p+(k==='UP'?PG.length-1:1))%PG.length;c.o=0;c.t=PG[c.p]==='NAME'?s.name:PG[c.p]==='ROOM'?(globalThis.HG_NET&&HG_NET.code)||'':'';c.go=0}
 else if(pg==='ROOM'){const n=globalThis.HG_NET;if(!n)return;if(k==='O1'){if(n.go(this,''))c.m='GOING ONLINE';else c.m='NO SERVER YET';c.t=''}if(k==='O2'){n.stop(this);c.t='';c.m='PLAYING ALONE'}if(A&&c.t.length<8)c.t+=k;if(k==='DEL')c.t=c.t.slice(0,-1);if(k==='ENTER'){if(c.t.length<3)c.m='3 LETTERS OR MORE';else if(n.go(this,c.t))c.m='ROOM '+c.t;else c.m='NO SERVER YET'}}
 else if(pg==='PLAYERS'){const n=globalThis.HG_NET,L=n?n.list():[];if(N>0&&N<=9&&c.o*9+N<=L.length)c.go=L[c.o*9+N-1].id;if(N===0){c.o=(c.o+1)*9<L.length?c.o+1:0;c.go=0}const r=L.find(q=>q.id===c.go);if(r&&k==='O1'){n.toggle(r);c.m=r.hid?r.name+' BLOCKED':r.name+' IS BACK'}if(r&&k==='O2'){n.report(r);c.m=r.name+' REPORTED'}}
 else if(pg==='NAME'||pg==='CODES'){if(A&&c.t.length<(pg==='NAME'?12:16))c.t+=k;if(k==='DEL')c.t=c.t.slice(0,-1);if(k==='ENTER'){if(pg==='NAME'){s.name=c.t;c.m=c.t?'NAME SAVED':'NAME CLEARED';this.sfx('coin',null,1)}else this.pcCode(c.t)}}
 else if(pg==='COLOR'){if(O>=0)c.o=O;if(N>=0){s.rgb[c.o]=N;s.fur=5;s.fun[2]=0;c.o=(c.o+1)%3}if(k==='DEL'){s.fur=0;c.m='BACK TO UMBER'}}
 else if(pg==='TURN'){if(O>=0)s.turn.m=['SNAP','SMOOTH','NONE'][O];if(N>=0)s.turn.v=N}
 else if(pg==='SOUND'){if(O>=0)c.o=O;if(N>=0)s.vol[c.o]=N}
 else if(pg==='GORE'){if(N>=0&&N<4){this.setGore(N);if(this.onGore)this.onGore(N)}}
 else if(pg==='GRAPHICS'){if(N>0&&N<6){c.m='CHANGING...';if(this.onQ)this.onQ(QN[N-1]);c.m=''}}
 else if(pg==='MODE'){if(N>0&&N<6)c.go=N;if(k==='ENTER'&&c.go){this.pcClose();this.enter(GAME[c.go-1])}}
 else if(pg==='OUTFIT'){if(O>=0){const sl=SL[O],h=[null,...HG_ITEMS.filter(i=>i.slot===sl&&s.own.includes(i.id)).map(i=>i.id)],i=(h.indexOf(s.wear[sl]||null)+1)%h.length;if(h.length<2)c.m='NOTHING OWNED YET';if(h[i])s.wear[sl]=h[i];else delete s.wear[sl]}}
 else if(pg==='FUN'){if(O>=0){s.fun[O]=s.fun[O]?0:1;if(O===2&&s.fun[2])s.fur=5}}
 this.store();this.pcApply();if(this.upd)this.upd();this.pcDraw();this.hud()};
P.pcCode=function(t){const c=this.pc_,s=this.save,k=CODES[t];if(this.ownTry&&this.ownTry(t)){c.t='';c.m='WELCOME BOSS';this.sfx('buy');return}if(!k){c.m='UNKNOWN CODE';this.sfx('no');return}if(s.codes.includes(t)){c.m='ALREADY USED';this.sfx('no');return}s.codes.push(t);if(k[0])s.bank+=k[0];if(k[1]&&!s.own.includes(k[1]))s.own.push(k[1]);c.m=k[1]?'NEW HAT: SEE OUTFIT':'+'+k[0]+' BOLTS';c.t='';this.sfx('buy')};
// typing on a real keyboard while you sit at it
P.pcType=function(e){const k=e.key.length===1?e.key.toUpperCase():'',M={Backspace:'DEL',Delete:'DEL',Enter:'ENTER',ArrowUp:'UP',ArrowDown:'DOWN',F1:'O1',F2:'O2',F3:'O3'}[e.key];if(e.key==='Escape'){this.pcClose();return true}if(M){this.pcPress(M);return true}if(/^[A-Z0-9!]$/.test(k)){this.pcPress(k);return true}return e.key.length===1};
/* ---- screen ---- */
P.pcDraw=function(){const c0=this.pc_,s=this.pcSave();if(!this.pcs)return;this.pcs.set((c,w,h)=>{const F=n=>{c.font=`bold ${n}px ${HG_HAND.F}`},T=(t,x,y,col,n=24)=>{F(n);c.fillStyle='#000';c.fillText(t,x,y)};c.fillStyle='#dc962c';c.fillRect(0,0,w,h);c.fillStyle='#b8601c';c.fillRect(0,0,w,46);c.textAlign='left';c.textBaseline='middle';T('MAULED VR',24,29,'',26);c.textAlign='right';T(s.name||'NO NAME',w-24,29,'',24);c.textAlign='left';
  PG.forEach((p,i)=>{const y=62+i*25.8,on=i===c0.p;if(on){c.fillStyle='#f4d28a';c.fillRect(12,y-13,184,26)}T((on?'> ':'')+p,16,y,'',19)});c.fillStyle='#8a5212';c.fillRect(202,52,2,h-62);
  const X=222,L=(t,i,col='#e8f1fb',n=22)=>{n-=2;if(col==='#ffd27a'&&i>0){F(n);c.fillStyle='#f4d28a';c.fillRect(X-6,84+i*31-15,Math.min(396,c.measureText(t).width+14),29)}T(t,X,84+i*31,col,n)},A='#ffd27a',D='#8fb0cf',pg=PG[c0.p],cur=c0.on?'_':' ',opt=(i,t,on)=>L(`OPTION ${pg==='ROOM'?i:i+1}  ${t}`,i+2,on?A:'#e8f1fb');L(pg,0,A,30);
  if(pg==='ROOM'){const n=globalThis.HG_NET||{word:()=>'OFFLINE',count:()=>1,url:''},on=n.st==='in';L(n.word(),1.25,on?'#7fe0a0':'#e8f1fb',26);if(on)L(`${n.count()} OF ${n.cap} HERE`,2.2,D,20);opt(1,'PUBLIC ROOM',on&&!n.code);opt(2,'PLAY ALONE',!n.want);T('FRIENDS TYPE THE SAME CODE:',X,84+5.2*31,D,20);c.fillStyle='#e8eef5';c.fillRect(X-6,262,396,44);T(c0.t+cur,X+4,285,'#ffffff',30);L('ENTER  JOINS THAT ROOM',7.7,D,20);if(!n.url)L('NEEDS A SERVER FIRST',8.6,A,20)}
  if(pg==='PLAYERS'){const n=globalThis.HG_NET,Q=n?n.list():[];if(!Q.length)L('NOBODY ELSE IS HERE',2,D,20);else{Q.slice(c0.o*9,c0.o*9+9).forEach((r,q)=>T(`${q+1} ${r.name}${r.hid?' (BLOCKED)':''}`,X+(q%2)*200,84+(1.4+(q>>1))*31,c0.go===r.id?A:r.hid?'#7a8898':'#e8f1fb',19));if(Q.length>9)L('0  MORE PLAYERS',6.5,D,19);L('PICK A NUMBER, THEN',7.3,D,19);L('OPTION 1  BLOCK',8.1,c0.go?'#e8f1fb':D,20);L('OPTION 2  REPORT',8.9,c0.go?'#e8f1fb':D,20)}}
  if(pg==='NAME'){L('TYPE A NAME:',1.4);c.fillStyle='#e8eef5';c.fillRect(X-6,152,396,50);T(c0.t+cur,X+4,178,'#ffffff',34);L('ENTER  SAVES IT',5,D,20);L('DEL    RUBS OUT',5.8,D,20)}
  if(pg==='COLOR'){['RED','GREEN','BLUE'].forEach((n,i)=>{opt(i,`${n.padEnd(6)}${s.rgb[i]}`,c0.o===i);c.fillStyle='#e8eef5';c.fillRect(X+250,84+(i+2)*31-9,136,18);c.fillStyle=['#ff6b5a','#6fd27a','#5aa8ff'][i];c.fillRect(X+250,84+(i+2)*31-9,136*s.rgb[i]/9,18)});const f=s.fur===5?s.rgb.map(lin):FUR[s.fur][1];c.fillStyle='rgb('+f.map(v=>Math.round(255*Math.pow(Math.min(1,v*1.7),1/2.2))).join()+')';c.fillRect(X,250,386,62);T(s.fur===5?'YOUR FUR':FUR[s.fur][0].toUpperCase(),X+14,281,'#ffffff',22);}
  if(pg==='TURN'){['SNAP','SMOOTH','NONE'].forEach((n,i)=>opt(i,n,s.turn.m===n));L('SPEED  '+s.turn.v,5.6,A,26);}
  if(pg==='SOUND'){['ALL','MONSTERS','MUSIC'].forEach((n,i)=>{opt(i,`${n.padEnd(9)}${s.vol[i]}`,c0.o===i)});}
  if(pg==='GORE'){GN.forEach((n,i)=>L(`${i}  ${n}`,2+i,this.goreLv===i?A:'#e8f1fb',26));}
  if(pg==='GRAPHICS'){QN.forEach((n,i)=>L(`${i+1}  ${n==='real'?'REAL LIFE':n.toUpperCase()}`,2+i,this.qn===n?A:'#e8f1fb',26));}
  if(pg==='MODE'){GAME.forEach((k,i)=>L(`${i+1}  ${W.MODES[k][0]}`,1.6+i,c0.go===i+1?A:'#e8f1fb',24));if(c0.go){L('ENTER  GO THERE NOW',8.4,A,22)}}
  if(pg==='OUTFIT'){SL.forEach((k,i)=>{const it=HG_ITEMS.find(q=>q.id===s.wear[k]);opt(i,(['HAT','FACE','BODY'][i].padEnd(5)+(it?it.n.toUpperCase():'NONE')).slice(0,20),!!it)});L('OWNED  '+s.own.length+' OF '+HG_ITEMS.filter(i=>SL.includes(i.slot)).length,6,D,20);}
  if(pg==='FUN'){['LOW GRAVITY','BIG JUMPS','RAINBOW FUR'].forEach((n,i)=>opt(i,`${n.padEnd(12)}${s.fun[i]?'ON':'OFF'}`,s.fun[i]));}
  if(pg==='CODES'){L('TYPE A CODE:',1.4);c.fillStyle='#e8eef5';c.fillRect(X-6,152,396,50);T(c0.t+cur,X+4,178,'#ffffff',34);L('ENTER  USES IT',5,D,20);L('USED   '+s.codes.length+' OF '+Object.keys(CODES).length,5.8,D,20)}
  if(pg==='STATS'){const r=s.rec||{},t=v=>v===undefined?'--':Math.floor(v/60)+':'+String(Math.floor(v%60)).padStart(2,'0');[['BOLTS BANKED',s.bank],['NIGHT',s.night],['LAST APE',t(r.endless)],['BLACKOUT',t(r.dark)],['FRAME RATE',Math.round(this.fps_||60)]].forEach(([a,b],i)=>{L(a,1.5+i,D);c.textAlign='right';T(String(b),w-24,84+(1.5+i)*31,'#ffffff',22);c.textAlign='left'})}
  if(pg==='CREDITS'){['MAULED VR','EARLY BUILD','','','ARM MOVEMENT FROM','GORILLALOCOMOTION BY','ANOTHER AXIOM (MIT)'].forEach((t,i)=>L(t,1.4+i,i<3?'#e8f1fb':D,21))}
  c.strokeStyle='#26242c';c.lineWidth=22;c.strokeRect(0,0,w,h);if(c0.m)T(c0.m,X,h-30,'#7fe0a0',24);c.fillStyle='rgba(0,0,0,.10)';for(let y=0;y<h;y+=4)c.fillRect(0,y,w,1)})};
HG_WORLD.CALM=CALM;
})();
