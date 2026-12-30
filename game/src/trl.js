/* ---------- v6.51 (#779, the owner's ask) A TRAIL BEHIND THE BALL IN FLIGHT, PIXEL, as 3D has it ----------
   Drawing only. A pass in the air leaves a light line, thinner and fainter to its tail, along the ball's own height, not its shadow. Play time, so slow motion and replays (rpl.js, hl.js) have the same tail; a paused game adds nothing; a new play, a jump in time or the end of the flight clears it.
   One name: TRL.
     TRL.draw(c, at)   just before the ball is drawn; at({x, y, z}) -> {x, y, w: the light line's width at the ball} or null      TRL.n()   how many points it has ---------- */
const TRL=(()=>{
const LEN=.32;let P=[];
function trAdd(){const p=G&&G.play,b=p&&p.phase==='air'&&p.ball;if(!b||G.mode==='kick'){P=[];return}
 const t=p.t||0,l=P[P.length-1];if(l&&(t<l.t||t-l.t>.25||Math.hypot(b.x-l.x,b.y-l.y)>9))P=[];else if(l&&t===l.t)return;P.push({x:b.x,y:b.y,z:b.z||0,t});while(P.length&&t-P[0].t>LEN)P.shift()}
/* one closed shape, so where two pieces meet nothing shows */
function trBand(c,q,k,rgb,a){const L=[],R=[],n=q.length;for(let i=0;i<n;i++){const u=q[Math.max(0,i-1)],v=q[Math.min(n-1,i+1)],dx=v.x-u.x,dy=v.y-u.y,d=Math.hypot(dx,dy)||1,h=q[i].w*k/2*(.15+.85*i/(n-1));L.push([q[i].x-dy/d*h,q[i].y+dx/d*h]);R.unshift([q[i].x+dy/d*h,q[i].y-dx/d*h])}
 const g=c.createLinearGradient(q[0].x,q[0].y,q[n-1].x,q[n-1].y);g.addColorStop(0,`rgba(${rgb},0)`);g.addColorStop(1,`rgba(${rgb},${a})`);c.fillStyle=g;c.beginPath();for(const s of[...L,...R])c.lineTo(s[0],s[1]);c.closePath();c.fill()}
function trlDraw(c,at){try{trAdd();if(P.length<2)return;const q=[];for(const p of P){const s=at(p),l=q[q.length-1];if(s&&(!l||Math.hypot(s.x-l.x,s.y-l.y)>.6))q.push(s)}if(q.length<2)return;trBand(c,q,1.75,'8,14,10',.35);trBand(c,q,1,'255,255,235',.8)}catch(e){quiet('trl:draw',e)}}
queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{TRL})}catch(e){quiet('trl:start',e)}});
return{draw:trlDraw,n:()=>P.length}})();
