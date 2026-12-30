/* ---------- v6.56 (#808, owner, Dec 30: 'possible to add map view screen in practice? could be in the lower left corner. only on big screens') MAP VIEW ----------
   GRIDIRON's PRACTICE from above, upfield is up, in the corner at the bottom left, on screens from 900x600. The receivers in their own colors, gray the QB, blue squares the line, red the defense, brown the ball, dashes the routes still to run.
   Drawn from the very state the view draws (n3.js n3Frame). TUNE > Map view turns it off (trn.js TRN.x.map); not in PIXEL VIEW, which shows the whole field itself, and not while a menu lies over the field.
   Made by the PC engine chat for its test page (mk14.py).
     PRMAP.draw(st)  one frame, or nothing      PRMAP.fits()  the screen is big enough ---------- */
const PRMAP=(()=>{let c=null,x0=null,n=0,gd=null;
const fits=()=>innerWidth>=900&&innerHeight>=600;
const off=()=>{if(c){c.remove();c=null}x0=null;n=0};
const on=()=>{try{return TRN.on&&!!G&&!!G.trn&&fits()&&trnX('map')&&n3SetCam()!=='classic'&&!PC.on&&!GPZ.on&&!document.getElementById('trno')&&!document.querySelector('#prcb .prtune')}catch(e){return false}};
function pmDraw(st){try{if(!on()||!st||!st.players){off();return}const app=document.getElementById('app');
 if(!c){c=document.createElement('canvas');c.id='prmap';c.setAttribute('role','img');c.setAttribute('aria-label','Map view: the field from above');app.appendChild(c)}
 if(c.parentNode!==app)app.appendChild(c);
 const W=Math.round(Math.max(250,Math.min(380,innerWidth*.19))),H=Math.round(W*.72),k=Math.min(2,devicePixelRatio||1);if(c.width!==Math.round(W*k)){c.width=Math.round(W*k);c.height=Math.round(H*k);c.style.width=W+'px';c.style.height=H+'px'}
 if(!(n++%15)){const k=document.getElementById('n3stk'),on=!!(k&&k.getBoundingClientRect().width);c.classList.toggle('up',n3Touch()&&on)}   /* v6.59 (#838, 7): with a controller on a computer there is no stick, only the play's name, before the snap: the map stays in its corner and the name, which the bar has too, steps aside (css) */   /* the MOVE stick has that corner on a touch screen: then the map stands under DONE, off the receivers */
 const s=W/53.3,see=H/s,los=st.los,b=st.ball||{};let bx=b.state==='carried'||b.state==='air'?b.x:los;if(gd!==G.los+'|'+st.phase){if(st.phase==='pre')x0=null;gd=G.los+'|'+st.phase}
 const want=Math.max(los-9,Math.min(bx-see*.62,1e3));x0=x0==null?want:x0+(Math.max(x0,want)-x0)*.12;
 const g=c.getContext('2d'),X=y=>y*s,Y=x=>H-(x-x0)*s;g.setTransform(k,0,0,k,0,0);
 for(let q=Math.floor(x0/5)*5;q<x0+see+5;q+=5){const ez=q>=110||q<10;g.fillStyle=ez?'#1f5a8a':(q/5&1)?'#2b7a35':'#2f8339';g.fillRect(0,Y(q+5),W,5*s+1)}
 g.textAlign='center';g.textBaseline='middle';g.font='700 13px Atk,system-ui,sans-serif';
 for(let q=Math.ceil(x0/5)*5;q<x0+see;q+=5){if(q<10||q>110)continue;const t=q%10===0;g.strokeStyle=t?'rgba(255,255,255,.55)':'rgba(255,255,255,.22)';g.lineWidth=q===10||q===110?2.5:1;g.beginPath();g.moveTo(0,Y(q));g.lineTo(W,Y(q));g.stroke();if(t&&q>10&&q<110){g.fillStyle='rgba(255,255,255,.7)';const m=String(50-Math.abs(60-q));g.fillText(m,14,Y(q));g.fillText(m,W-14,Y(q))}}
 const ln=(x,col)=>{g.strokeStyle=col;g.lineWidth=2;g.beginPath();g.moveTo(0,Y(x));g.lineTo(W,Y(x));g.stroke()};ln(los,'#4cf0ff');if(G.fd!=null&&!G.pat&&G.fd<100)ln(G.fd+10,'#ffd400');
 const T=(st.targets||[]).map(t=>t&&t.id||t),cl=FPAL.route||[],gl=n3Glyphs(),cols=[cl[0],cl[1],cl[2],cl[4],cl[3]].map((q,i)=>({X:'#4ea3ff',Y:'#ffd400',B:'#ff6b6b',A:'#4ee08a',RB:'#cfd3dc'})[gl[i]]||q),   /* v6.59: with letters on the field, the letters' own colors */
  live=st.phase==='live',qb=n3Qb(st),r=Math.max(4,s*.78);
 if((st.phase==='pre'||live&&(b.state==='held'||b.state==='air'))&&!QPX.asks())T.forEach((id,i)=>{let L;try{L=st.routeLeft&&st.routeLeft(id,1)}catch(e){L=null}if(!L||L.length<2)return;g.strokeStyle=cols[i]||'#fff';g.lineWidth=2;g.setLineDash([5,4]);g.beginPath();L.forEach((q,j)=>g[j?'lineTo':'moveTo'](X(q[1]),Y(q[0])));g.stroke();g.setLineDash([]);
  const e=L[L.length-1],p=L[L.length-2],a=Math.atan2(Y(e[0])-Y(p[0]),X(e[1])-X(p[1]));g.fillStyle=cols[i]||'#fff';g.save();g.translate(X(e[1]),Y(e[0]));g.rotate(a);g.beginPath();g.moveTo(6,0);g.lineTo(-3,-4.5);g.lineTo(-3,4.5);g.fill();g.restore()});
 if(st.run&&st.phase==='pre'&&st.runPath&&st.runPath.length>1){g.strokeStyle=g.fillStyle='#ffd400';g.lineWidth=2.5;g.beginPath();st.runPath.forEach((q,j)=>g[j?'lineTo':'moveTo'](X(q.y),Y(q.x)));g.stroke()}
 const dot=(p,col,q)=>{g.fillStyle=col;g.strokeStyle='#101a30';g.lineWidth=1.5;g.beginPath();if(q)g.rect(X(p.y)-r*.85,Y(p.x)-r*.85,r*1.7,r*1.7);else g.arc(X(p.y),Y(p.x),r,0,7);g.fill();g.stroke()};
 const P=st.players;P.forEach(p=>p.side==='off'&&p.pos==='OL'&&dot(p,'#5aa9ff',1));P.forEach(p=>p.side==='def'&&dot(p,'#ff5a52'));P.forEach(p=>{if(p.side!=='off'||p.pos==='OL'||p===qb)return;const i=T.indexOf(p.id);dot(p,i>=0&&cols[i]||'#fff')});if(qb)dot(qb,'#cfd8ea');
 if(isFinite(b.x)&&isFinite(b.y)){g.fillStyle='#7a3b12';g.strokeStyle='#fff';g.lineWidth=1.5;const h=b.state==='air'?Math.min(1.6,1+(b.height||0)*.06):1;g.beginPath();g.ellipse(X(b.y)+(b.state==='air'?0:r*1.1),Y(b.x)-(b.state==='air'?0:r*.7),r*.4*h,r*.6*h,.5,0,7);g.fill();g.stroke()}
}catch(e){quiet('prmap:draw',e);off()}}
setInterval(()=>{if(c&&!on())off()},300);
return{draw:pmDraw,fits}})();
queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{PRMAP})}catch(e){quiet('pmap:start',e)}});
