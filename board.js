/* MAULED VR: the plan of the dam, painted on a sheet of tin and hung where you come in */
(function(){
const V=HG_LEVEL.V,P=HG_GAME.prototype;
const RM={wood:['#3f5236','WOODS'],fair:['#7a6a4c','VILLAGE'],back:['#8f8a7c','GATE HALL'],long:['#b8b2a0',''],hall:['#3c8f7c','TURBINES'],ward:['#35a79c','BATHS'],cant:['#d0608c','CANTEEN'],store:['#c04fb4','GROW ROOM'],pump:['#5f93b4','SPILLWAY'],dry:['#8a4a40','PENS'],boil:['#dd6a22','FURNACE'],lab:['#d29a2c','LAB'],market:['#a4703c','SHOP'],lift:['#d8d0b8','LIFT']};
const OR=['wood','fair','back','hall','ward','cant','store','pump','dry','boil','lab','market','lift','long'],BR=['store','dry','pump'];
const X0=-50,X1=68,Z0=9,Z1=94,O=[-1.95,.72,32.47],W=2.36,H=1.70;
const draw=G=>(c,w,h)=>{const K=HG_HAND,M=G.L.meta,q=(x,z)=>[14+(x-X0)/(X1-X0)*(w-28),40+(z-Z0)/(Z1-Z0)*(h-54)];K.board?K.board(c,w,h,'#cfc4a4',{seed:77}):(c.fillStyle='#cfc4a4',c.fillRect(0,0,w,h));c.save();c.beginPath();c.rect(8,8,w-16,h-16);c.clip();c.textAlign='center';c.textBaseline='middle';
 for(const id of OR){const r=G.bdR[id];if(!r)continue;const[a,b]=q(r[0],Math.min(r[1],Z1)),[d,e]=q(r[2],Math.min(r[3],Z1+4));c.fillStyle=RM[id][0];c.globalAlpha=.88;c.fillRect(a,b,d-a,e-b);c.globalAlpha=1;c.lineWidth=2.4;c.strokeStyle='#1c1812';c.strokeRect(a,b,d-a,e-b)}
 for(const id of OR){const r=G.bdR[id];if(!r||!RM[id][1])continue;const[a,b]=q(r[0],r[1]),[d,e]=q(r[2],Math.min(r[3],Z1)),t=RM[id][1],s=id==='market'||id==='lift'?10:id==='wood'||id==='fair'?21:14;c.save();c.font='bold '+s+'px '+K.F;c.fillStyle='#14110d';const cy=id==='hall'?b+(e-b)*.5:id==='fair'?b+(e-b)*.45:id==='wood'?b+(e-b)*.55:(b+e)/2;const mw=d-a-4,tw=c.measureText(t).width;if(id==='dry'||id==='boil'||id==='store'||id==='pump'||id==='lift'){c.translate((a+d)/2,cy);if(id!=='store'&&id!=='pump')c.rotate(id==='lift'?0:0);const k=Math.min(1,mw/tw);c.scale(k,1);c.fillText(t,0,0)}else{const k=Math.min(1,mw/tw);c.translate((a+d)/2,cy);c.scale(k,1);c.fillText(t,0,0)}c.restore()}
 // which breakers are down
 M.breakers.forEach((b,i)=>{const[x,y]=q(b.p[0]+b.n[0]*1.4,b.p[2]+b.n[2]*1.4),on=G.pow&&G.pow[i];c.beginPath();c.arc(x,y,7,0,7);c.fillStyle='#14110d';c.fill();c.beginPath();c.arc(x,y,4.6,0,7);c.fillStyle=on?'#5bd06a':'#e03222';c.fill()});
 {const[x,y]=q(0,35);c.fillStyle='#b3140e';c.beginPath();c.moveTo(x,y-2);c.lineTo(x-7,y-17);c.lineTo(x+7,y-17);c.fill();c.beginPath();c.arc(x,y,4,0,7);c.fill()}
 c.font='bold 19px '+K.F;c.fillStyle='#14110d';c.fillText('KESTREL DAM',w/2,23);
 c.globalAlpha=.30;c.fillStyle='#2a1c0e';c.fillRect(0,0,w,h);c.globalAlpha=1;
 // a bad print, scratched by something
 let s=11;const r=()=>(s=(s*16807)%2147483647)/2147483647;c.globalCompositeOperation='source-atop';for(let i=0;i<260;i++){c.globalAlpha=.10+.30*r();c.fillStyle=r()<.6?'#cfc4a4':'#7c5a3c';const x=r()*w,y=r()*h;c.fillRect(x,y,1+r()*r()*26,1+r()*1.5)}c.globalAlpha=.8;c.strokeStyle='#e6dcc0';c.lineWidth=1.6;for(let i=0;i<4;i++){c.beginPath();c.moveTo(w*.60+i*13,h*.12+i*5);c.quadraticCurveTo(w*.66+i*12,h*.3,w*.63+i*13,h*.52+i*3);c.stroke()}c.globalAlpha=1;c.restore()};
const su0=P.setup;P.setup=function(){su0.call(this);this.bdR={};for(const c of this.L.chunks||[])if(RM[c.id])this.bdR[c.id]=[c.box[0],c.box[2],c.box[3],c.box[5]];this.bdL=this.label(O,[W,0,0],[0,H,0],590,425,null,{gl:.25,R:2,rm:'long'});this.bdD=()=>{this.bdK=(this.pow||[]).join();this.bdL.set(draw(this))};this.bdD()};
const st0=P.step;P.step=function(dt){st0.call(this,dt);if(this.bdL&&(this.bdK!==(this.pow||[]).join()))this.bdD()};
})();
