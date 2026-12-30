/* ---------- v6.52 (#785) PULL AIMS AT: RECEIVER or SPOT ----------
   RECEIVER: the pull is measured as always, but it points at the men as they run now. The nearest one within PICK yards of the aimed spot is picked; letting go is his button (INP.throw(man)), so the ball leads him by itself.
   He stays picked until another man is STAY yards nearer. Nobody near: the ball goes to the aimed spot, a throw-away too. SPOT: as before v6.52. The setting is `pullat` (set.js); a new player starts on RECEIVER.
   GRIDIRON's pull is the pack's: the game tells it pullAt in n3Ctx, and N3PK is the first pack that listens. One name: PAM.
     PAM.on()  RECEIVER counts here      PAM.aim(a, dx, dy) -> {L: where the ball goes, r: the picked man or null}      PAM.n3()  the loaded pack knows it      PAM.row()  the SETTINGS row */
const PAM=(()=>{
const PICK=5,STAY=1,N3PK=74;
let A=null,W=null;
const at=()=>{try{return setGet('pullat')==='SPOT'?'SPOT':'REC'}catch(e){quiet('pam:at',e);return'SPOT'}};
const on=()=>coarse()&&at()==='REC';
const can=r=>r.route!=='block'&&r.route!=='run'&&!r.blk;
/* a = the pull (ctrl.aim), so a new pull starts with nobody picked */
function aim(a,dx,dy){const L=aimLanding(dx,dy);if(!on()||!G||!G.recs)return{L,r:null};if(a!==A){A=a;W=null}
 const y=L.away?aimSpot(dx,dy).y:L.y,d=r=>Math.hypot(r.x-L.x,r.y-y);let b=null,bd=PICK;for(const r of G.recs){if(!can(r))continue;const k=d(r);if(k<=bd){bd=k;b=r}}
 if(W&&G.recs.includes(W)&&can(W)&&b&&b!==W&&d(W)<=PICK&&d(W)-bd<STAY)b=W;W=b;if(!b)return{L,r:null};const p=leadPoint(b);return{L:aimPoint(p.x,p.y),r:b}}
/* the ring round the picked man: round the whole man, white: green, yellow and red say open, tight and covered (v6.53, CHECK's advice) */
function pamRing(c,x,y,rx,ry){for(const[w,s]of[[5,'rgba(8,14,10,.6)'],[2.5,'#fff']]){c.lineWidth=w;c.strokeStyle=s;c.beginPath();c.ellipse(x,y,rx,ry,0,0,6.283);c.stroke()}}
const n3=()=>THR.has(N3PK);
const row=()=>stRow('plaw','PULL AIMS AT',[['REC','RECEIVER'],['SPOT','SPOT']].map(([k,t])=>`<button type="button" class="btn xs ${at()===k?'sel':'alt'}" data-pam="${k}" aria-pressed="${at()===k}">${t}</button>`).join(''),'RECEIVER: pull at your man, the ball leads him. SPOT: you lead him yourself.');
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-pam]');if(!b)return;setSet('pullat',b.dataset.pam);styRedraw()}catch(x){quiet('pam:click',x)}});
queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{PAM})}catch(e){quiet('pam:start',e)}});
return{at,on,aim,ring:pamRing,n3,row}})();
