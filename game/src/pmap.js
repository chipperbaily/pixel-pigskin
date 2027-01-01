/* ---------- v6.56 (#808, owner, Dec 30: 'possible to add map view screen in practice? could be in the lower left corner. only on big screens') MAP VIEW ----------
   GRIDIRON's PRACTICE from above, upfield is up, at the bottom, right of the MOVE stick if there is one and left of the buttons (v6.66, #888), on screens from 900x600. The receivers in their own colors, gray the QB, blue squares the line, red the defense, brown the ball, dashes the routes still to run.
   Drawn from the very state the view draws (n3.js n3Frame). TUNE > Map view turns it on (trn.js TRN.x.map; off at the start since v6.65, #886, owner, Dec 30: 'mapview off by default in practice'); not in PIXEL VIEW, which shows the whole field itself, and not while a menu lies over the field.
   Made by the PC engine chat for its test page (mk14.py).
     PRMAP.draw(st)  one frame, or nothing      PRMAP.fits()  the screen is big enough      PRMAP.right()  its right edge on the screen when the buttons stand beside it, else 0 ---------- */
const PRMAP=(()=>{let c=null,x0=null,n=0,gd=null;
const fits=()=>innerWidth>=900&&innerHeight>=600;
let R=0,KL=null,KW='';   /* KL: where the stick stood last: after PLAY CALL it shows a few frames later than the map */
const off=()=>{if(c){c.remove();c=null}x0=null;n=0;R=0};
/* v6.66 (#888, owner, Dec 30: 'move mapview to bottom of scrren. in bgehind, to left of buttons'): always at the bottom: right of the MOVE stick, else in the corner; LB and X's plays (pbt.js) start right of it. No room for all of them side by side: at the left edge,
   on top of the stick and the plays. Placed before the snap only, so it lies still during the play. By PC ENGINE for the owner's page (fix888) */
const mapBox=q=>{const e=document.querySelector(q);if(!e||!e.getClientRects().length||getComputedStyle(e).visibility==='hidden')return null;const b=e.getBoundingClientRect();return b.width?b:null};
function mapPlace(W,H){const a=document.getElementById('app').getBoundingClientRect(),kw=innerWidth+'x'+innerHeight,k=n3Touch()&&(mapBox('#n3stk .oss')||kw===KW&&KL),P=mapBox('#n3pad'),kb=P?P.width/240:1,B=[...document.querySelectorAll('#n3pre button')].map(e=>e.getBoundingClientRect()).filter(b=>b.width),end=P?P.left-a.left+50*kb-8:a.width-8,room=PBT.on()?12+200*kb:0,M=n3Bh(N3.cam)?null:PBT.near();
 if(k){KL=k;KW=kw}
 let l=k?Math.round(k.right-a.left+12):28;if(M&&M.y>a.bottom-H-40&&M.x-a.left>l-24&&M.x-a.left<l+W+24&&M.x-a.left+28+W+room<end)l=Math.round(M.x-a.left+28);   /* SIDE: past the wide receiver at the near sideline, not on him */
 const fit=l+W+room<end,top=Math.min(a.bottom-16,k?k.top:1e9,...B.map(b=>b.top));
 c.style.left=(fit?l:28)+'px';c.style.bottom=(fit?16:Math.round(a.bottom-top+10))+'px';R=fit?Math.round(a.left+l+W):0}
const on=()=>{try{return TRN.on&&!!G&&!!G.trn&&!HL.rp&&fits()&&trnX('map')&&n3SetCam()!=='classic'&&!PC.on&&!GPZ.on&&!document.getElementById('trno')&&!PRC.panel()&&!scrOpenOv().length/* v6.78 (#940, 1): nor on the WHY? page */}catch(e){return false}};
function pmDraw(st){try{if(!on()||!st||!st.players){off();return}const app=document.getElementById('app');
 if(!c){c=document.createElement('canvas');c.id='prmap';c.setAttribute('role','img');c.setAttribute('aria-label','Map view: the field from above');app.appendChild(c)}
 if(c.parentNode!==app)app.appendChild(c);
 const W=innerWidth<1300?200:Math.round(Math.max(250,Math.min(380,innerWidth*.19)))/* v6.76 (#913, 7): smaller on an iPad, where it lay on the running back and pushed LB onto the QB */,H=Math.round(W*.72),k=Math.min(2,devicePixelRatio||1);if(c.width!==Math.round(W*k)){c.width=Math.round(W*k);c.height=Math.round(H*k);c.style.width=W+'px';c.style.height=H+'px'}
 if((n++<20||!(n%15))&&(st.phase==='pre'||n===1))mapPlace(W,H);
 const s=W/53.3,see=H/s,los=st.los,b=st.ball||{};let bx=b.state==='carried'||b.state==='air'?b.x:los;if(gd!==G.los+'|'+st.phase){if(st.phase==='pre')x0=null;gd=G.los+'|'+st.phase}
 const want=Math.max(los-9,Math.min(bx-see*.62,1e3));x0=x0==null?want:x0+(Math.max(x0,want)-x0)*.12;
 const g=c.getContext('2d'),X=y=>y*s,Y=x=>H-(x-x0)*s;g.setTransform(k,0,0,k,0,0);
 for(let q=Math.floor(x0/5)*5;q<x0+see+5;q+=5){const ez=q>=110||q<10;g.fillStyle=ez?'#1f5a8a':(q/5&1)?'#2b7a35':'#2f8339';g.fillRect(0,Y(q+5),W,5*s+1)}
 g.textAlign='center';g.textBaseline='middle';g.font='700 13px Atk,system-ui,sans-serif';
 for(let q=Math.ceil(x0/5)*5;q<x0+see;q+=5){if(q<10||q>110)continue;const t=q%10===0;g.strokeStyle=t?'rgba(255,255,255,.55)':'rgba(255,255,255,.22)';g.lineWidth=q===10||q===110?2.5:1;g.beginPath();g.moveTo(0,Y(q));g.lineTo(W,Y(q));g.stroke();if(t&&q>10&&q<110){g.fillStyle='rgba(255,255,255,.7)';const m=String(50-Math.abs(60-q));g.fillText(m,14,Y(q));g.fillText(m,W-14,Y(q))}}
 const ln=(x,col)=>{g.strokeStyle=col;g.lineWidth=2;g.beginPath();g.moveTo(0,Y(x));g.lineTo(W,Y(x));g.stroke()};ln(los,'#4cf0ff');if(G.fd!=null&&!G.pat&&G.fd<100)ln(G.fd+10,'#ffd400');
 const T=(st.targets||[]).map(t=>t&&t.id||t),cl=FPAL.routeField||FPAL.route||[],gl=n3Glyphs(),cols=[cl[0],cl[1],cl[2],cl[4],cl[3]].map((q,i)=>({X:'#6aa6ff',Y:'#ffe033',B:'#ff6868',A:'#46ff8c',RB:'#c6d0e4'})[gl[i]]||q),   /* the colors of the lines on the field (#888, owner, Dec 30: 'make the route colors match the big screens route colors'): the view's L3D_TAGS.LINE for letters, FPAL.routeField for numbers */
  live=st.phase==='live',qb=n3Qb(st),r=Math.max(4,s*.78);
 if((st.phase==='pre'||live&&(b.state==='held'||b.state==='air'))&&!QPX.asks())T.forEach((id,i)=>{let L;try{L=st.routeLeft&&st.routeLeft(id,1)}catch(e){L=null}if(st.phase==='pre'){const p=st.players.find(q=>q.id===id);if(p&&p.rtype==='BLOCK'&&!(L&&L.length>1)){const X0=X(p.y),Y0=Y(p.x),u=r*2.6,w=r*1.3;g.strokeStyle=cols[i]||'#fff';g.lineWidth=2.5;g.beginPath();g.moveTo(X0,Y0);g.lineTo(X0,Y0-u);g.moveTo(X0-w,Y0-u);g.lineTo(X0+w,Y0-u);g.stroke();return}}   /* v6.61 (#821): a man who stays in to block has a T, as on the field */
  if(!L||L.length<2)return;g.strokeStyle=cols[i]||'#fff';g.lineWidth=2;g.setLineDash([5,4]);g.beginPath();L.forEach((q,j)=>g[j?'lineTo':'moveTo'](X(q[1]),Y(q[0])));g.stroke();g.setLineDash([]);
  const e=L[L.length-1],p=L[L.length-2],a=Math.atan2(Y(e[0])-Y(p[0]),X(e[1])-X(p[1]));g.fillStyle=cols[i]||'#fff';g.save();g.translate(X(e[1]),Y(e[0]));g.rotate(a);g.beginPath();g.moveTo(6,0);g.lineTo(-3,-4.5);g.lineTo(-3,4.5);g.fill();g.restore()});
 if(st.run&&st.phase==='pre'&&st.runPath&&st.runPath.length>1){g.strokeStyle=g.fillStyle='#ffd400';g.lineWidth=2.5;g.beginPath();st.runPath.forEach((q,j)=>g[j?'lineTo':'moveTo'](X(q.y),Y(q.x)));g.stroke()}
 const dot=(p,col,q)=>{g.fillStyle=col;g.strokeStyle='#101a30';g.lineWidth=1.5;g.beginPath();if(q)g.rect(X(p.y)-r*.85,Y(p.x)-r*.85,r*1.7,r*1.7);else g.arc(X(p.y),Y(p.x),r,0,7);g.fill();g.stroke()};
 const P=st.players;P.forEach(p=>p.side==='off'&&p.pos==='OL'&&dot(p,'#5aa9ff',1));P.forEach(p=>p.side==='def'&&dot(p,'#ff5a52'));P.forEach(p=>{if(p.side!=='off'||p.pos==='OL'||p===qb)return;const i=T.indexOf(p.id);dot(p,i>=0&&cols[i]||'#fff')});if(qb)dot(qb,'#cfd8ea');
 if(isFinite(b.x)&&isFinite(b.y)){g.fillStyle='#7a3b12';g.strokeStyle='#fff';g.lineWidth=1.5;const h=b.state==='air'?Math.min(1.6,1+(b.height||0)*.06):1;g.beginPath();g.ellipse(X(b.y)+(b.state==='air'?0:r*1.1),Y(b.x)-(b.state==='air'?0:r*.7),r*.4*h,r*.6*h,.5,0,7);g.fill();g.stroke()}
}catch(e){quiet('prmap:draw',e);off()}}
setInterval(()=>{if(c&&!on())off()},300);
return{draw:pmDraw,fits,right:()=>c?R:0}})();
queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{PRMAP})}catch(e){quiet('pmap:start',e)}});
