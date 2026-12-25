/* MAULED VR signs: plain bold black type on a plain board, everywhere */
(function(){
const F='Arial,"Liberation Sans",Helvetica,sans-serif',font=(c,s)=>{c.font='bold '+Math.max(6,s/.72).toFixed(1)+'px '+F};
const rs=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return()=>{h=Math.imul(h^h>>>15,2246822507);h^=h>>>13;return((h>>>0)%10007)/10007}};
const paint=(c,t,x,y,s,o={})=>{t=String(t).toUpperCase();c.save();c.globalAlpha=1;c.fillStyle='#000';c.textBaseline='alphabetic';c.textAlign=o.al==='l'?'left':o.al==='r'?'right':'center';font(c,s);c.fillText(t,x,y+s*.5);c.restore();return 0};
const fit=(c,t,x,y,s,W,o)=>{t=String(t).toUpperCase();c.save();font(c,s);const w=c.measureText(t).width;c.restore();return paint(c,t,x,y,w>W?s*W/w:s,o)};
const hex=q=>{const m=/^#(..)(..)(..)/.exec(q);return m?[1,2,3].map(i=>parseInt(m[i],16)):null};
// worn paint: always light enough that black words read on it
const lift=q=>{let a=hex(q);if(!a)return[222,214,196];const mx=Math.max(...a,1),L=(.3*a[0]+.59*a[1]+.11*a[2])/255;if(L<.34){const k=Math.min(3.4,190/mx);a=a.map(v=>v*k);const l2=(.3*a[0]+.59*a[1]+.11*a[2])/255;if(l2<.42){const t=(.42-l2)/(1-l2+.001);a=a.map(v=>v+(235-v)*t)}}const g=.3*a[0]+.59*a[1]+.11*a[2];return a.map(v=>Math.max(0,Math.min(255,Math.round((g+(v-g)*.62)*.94))))};
const paint_=(c,w,h,col,o={})=>{const b=lift(col),r=rs(String(col)+w+(o.seed||'')),S=Math.max(1,h/128),rgb=(k,a=1)=>`rgba(${b.map(v=>Math.max(0,Math.min(255,Math.round(v*k)))).join()},${a})`;c.save();c.globalAlpha=1;const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,rgb(1.05));g.addColorStop(1,rgb(.86));c.fillStyle=g;c.fillRect(0,0,w,h);
 for(let i=0;i<70;i++){c.fillStyle=rgb(r()<.5?.80:1.16,.05+.09*r());const x=r()*w,y=r()*h;c.beginPath();c.ellipse(x,y,(12+r()*60)*S,(6+r()*22)*S,r()*3,0,7);c.fill()}
 for(let i=0;i<h*.7;i++){c.fillStyle=rgb(r()<.55?.6:1.3,.05+.10*r());const L=w*(.03+.3*r());c.fillRect(r()*w-L*.3,r()*h,L,1+r())}
 // chips and rust, mostly along the edges
 for(let i=0;i<30;i++){const e=r()<.85,x=e&&r()<.5?(r()<.5?0:w):r()*w,y=e&&(x!==0&&x!==w)?(r()<.5?0:h):r()*h,z=(1.5+r()*6)*S,blob=(k,f)=>{c.fillStyle=f;for(let q=0;q<9;q++){c.beginPath();c.arc(x+(r()-.5)*z*2.6*k,y+(r()-.5)*z*1.5*k,z*(.15+.38*r())*k,0,7);c.fill()}};blob(1.25,`rgba(${112+r()*36|0},${62+r()*16|0},30,.30)`);blob(.85,`rgba(${74+r()*26|0},${40+r()*12|0},22,.55)`)}
 for(let i=0;i<5;i++){const x=r()*w,L=h*(.2+.5*r()),q=c.createLinearGradient(0,0,0,L);q.addColorStop(0,'rgba(104,58,26,.42)');q.addColorStop(1,'rgba(104,58,26,0)');c.fillStyle=q;c.fillRect(x,0,(2+r()*5)*S,L)}
 c.lineCap='round';for(let i=0;i<9;i++){c.strokeStyle=rgb(r()<.5?1.4:.55,.35);c.lineWidth=.7*S+r();const x=r()*w,y=r()*h;c.beginPath();c.moveTo(x,y);c.lineTo(x+(r()-.5)*70*S,y+(r()-.5)*24*S);c.stroke()}
 if(h>40&&!o.nb)for(const[x,y]of[[8,8],[w/S-8,8],[8,h/S-8],[w/S-8,h/S-8]]){c.fillStyle='rgba(30,26,22,.75)';c.beginPath();c.arc(x*S,y*S,3.4*S,0,7);c.fill();c.fillStyle='rgba(190,184,172,.8)';c.beginPath();c.arc(x*S-.7*S,y*S-.7*S,2.2*S,0,7);c.fill()}c.restore()};
const rr=(c,x,y,w,h,r)=>{c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()};
const edge=(c,x,y,w,h,r,k)=>{c.save();rr(c,x,y,w,h,r);c.clip();c.lineWidth=k*2;const a=c.createLinearGradient(0,y,0,y+h);a.addColorStop(0,'rgba(255,255,255,.55)');a.addColorStop(.25,'rgba(255,255,255,.10)');a.addColorStop(.75,'rgba(0,0,0,.18)');a.addColorStop(1,'rgba(0,0,0,.62)');c.strokeStyle=a;rr(c,x,y,w,h,r);c.stroke();c.restore()};
const board=(c,w,h,col,o={})=>{if(o.flat){paint_(c,w,h,col,o);return}const r=Math.min(w,h)*.13;c.clearRect(0,0,w,h);c.save();rr(c,1,1,w-2,h-2,r);c.clip();paint_(c,w,h,col,o);c.restore();edge(c,1,1,w-2,h-2,r,Math.max(2,h*.030))};
// a small card with a name on it, and words straight on the metal
const card=(c,w,h,t,o={})=>{board(c,w,h,o.col||'#d9cfb6',{seed:t,nb:1});if(t)fit(c,t,w/2,h/2,h*.42,w*.88)};
const stamp=(c,w,h,t)=>{c.clearRect(0,0,w,h);fit(c,t,w/2,h/2,h*.62,w*.95)};
// a key you press: soft edges, sits a little proud
const key=(c,x,y,w,h,col)=>{const q=lift(col),r=Math.min(w,h)*.20;c.save();c.shadowColor='rgba(0,0,0,.55)';c.shadowBlur=h*.10;c.shadowOffsetY=h*.05;c.fillStyle=`rgb(${q.join()})`;rr(c,x+1,y+1,w-2,h-3,r);c.fill();c.restore();c.save();rr(c,x+1,y+1,w-2,h-3,r);c.clip();const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'rgba(255,255,255,.34)');g.addColorStop(.5,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(0,0,0,.26)');c.fillStyle=g;c.fillRect(x,y,w,h);c.restore();edge(c,x+1,y+1,w-2,h-3,r,Math.max(1.5,h*.035))};
globalThis.HG_HAND={paint,fit,board,rs,F,lift,card,stamp,key};
})();
