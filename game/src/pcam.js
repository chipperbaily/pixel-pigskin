/* ---------- v4.15 PLAY CAM (bulletin #60, prompt claude/pixel-pigskin-prompt-play-cam.md). src/pcam.js
   During a live play the side view eases in on the ball carrier and follows him (zoom PC_RUN, PC_BREAK on a breakaway), eases back out while the ball is in the air
   (PC_AIR) and returns to 1 at the whistle. Zoom 1 before the snap, in the dropback / QB holding the ball, on kicks, in the online live view, the designer and the PARK shot,
   so every tap that picks something is made at zoom 1.
   HOW: drawing only, and nothing in the draw code changes. The three field canvases (#c, #cfg, #ctp) get one CSS scale(cam.z) around the carrier's point on screen
   (transform-origin). The park backdrop (#cbg) stays. A pure scale keeps pt() right (it maps through the canvas's bounding box). The sim, timings, bots and saves are untouched.
   SETTINGS > DISPLAY > PLAY CAM ON/OFF (pixelPigskin.playcam, default ON); prefers-reduced-motion counts as OFF. Replays (highlights, REPLAY LAST PLAY and its video) ease
   their own zoom from the replayed frame (HL.rp.z/.fy/.fx), and rplComp draws the video with the same scale. ---------- */
const PC_RUN=1.3,PC_BREAK=1.45,PC_AIR=1,PC_EASE=4,PC_K='pixelPigskin.playcam',PC_GAP=5;
cam.z=1;cam.fx=50;cam.fy=20;
let PC_CUR={z:1,ox:0,oy:0};
const pcRM=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}};
const pcOn=()=>{try{return localStorage.getItem(PC_K)!=='0'&&!pcRM()}catch(e){return true}};
/* who carries the ball in game state g, or null */
function pcCarrier(g){const p=g&&g.play;if(!p||g.mode!=='live')return null;if(p.phase==='ret'&&p.ret&&p.ret.car)return p.ret.car;if(p.runner&&p.phase!=='back'&&p.phase!=='jet'&&p.phase!=='done'&&p.phase!=='air')return p.runner;return null}
/* the zoom this frame wants: {z, x, y} */
function pcTarget(g){if(!g||!pcOn()||(typeof bqOn==='function'&&bqOn())||(typeof LV!=='undefined'&&LV.on)||(typeof PS!=='undefined'&&PS.on)||(typeof DS!=='undefined'&&DS.on))return{z:1};
 if(typeof cmTdOn==='function'&&cmTdOn(g))return{z:TD_ZOOM,x:g.tdP.x,y:g.tdP.y,ly:0};   /* v4.16: the touchdown push-in (cm.js) */
 if(g.mode!=='live'||!g.play)return{z:1};if(g.tdP)g.tdP=null;
 const p=g.play;if(p.phase==='air')return p.ball?{z:PC_AIR,x:p.ball.x,y:p.ball.y}:{z:1};
 const c=pcCarrier(g);if(!c)return{z:1};
 const mine=(g.defs||[]).includes(c),opp=mine?[g.qb,...(g.recs||[]),...(g.ol||[])]:(g.defs||[]),dir=(c.vx||0)<-.3?-1:(c.vx||0)>.3?1:(mine?-1:1);
 const near=opp.some(d=>d&&d!==c&&!(d.fall!=null)&&(d.x-c.x)*dir>-1&&(d.x-c.x)*dir<PC_GAP&&Math.abs(d.y-c.y)<6);
 let ly=0;try{ly=typeof cmLead==='function'?cmLead(g,c,dir):0}catch(e){}   /* v4.16: lean toward open space (cm.js) */
 return{z:near?PC_RUN:PC_BREAK,x:c.x+dir*1.5,y:c.y,ly}}
/* ease a state {z, fx, fy} toward the target */
function pcEase(s,t,dt){const k=Math.min(1,dt*PC_EASE);s.z+=(t.z-s.z)*k;if(Math.abs(s.z-1)<.003&&t.z===1)s.z=1;
 if(t.x!=null){s.fx+=(t.x-s.fx)*Math.min(1,dt*8);s.fy+=(t.y-s.fy)*Math.min(1,dt*6)}
 s.ly=(s.ly||0)+((t.ly||0)-(s.ly||0))*Math.min(1,dt*PC_EASE/2)}   /* v4.16: the lean eases at half the rate (no swinging) */
function pcStep(dt){try{if(!G){cam.z=1;return}pcEase(cam,pcTarget(G),dt)}catch(e){cam.z=1}}
/* put the zoom on the canvases (render, every frame). z, the focus fx/fy in field units */
function pcApply(z,fx,fy){try{const els=[cv,cvF,cvT].filter(Boolean);if(!els.length)return;
 if(!(z>1.002)||!(GMD)){if(PC_CUR.z!==1){for(const e of els){e.style.transform='';e.style.transformOrigin=''}PC_CUR={z:1,ox:0,oy:0}}return}
 const w=cv.offsetWidth,h=cv.offsetHeight;if(!w||!h)return;
 let ox=sx(fx)*w/cv.width,oy=(sy(clamp(fy,0,40))-(FT-HR))*h/cv.height;ox=clamp(ox,0,w);oy=clamp(oy,0,h);
 const zz=Math.round(z*1000)/1000;if(PC_CUR.z===zz&&Math.abs(PC_CUR.ox-ox)<.5&&Math.abs(PC_CUR.oy-oy)<.5)return;
 for(const e of els){e.style.transformOrigin=ox.toFixed(1)+'px '+oy.toFixed(1)+'px';e.style.transform='scale('+zz+')'}PC_CUR={z:zz,ox,oy}}catch(e){}}
/* SETTINGS > DISPLAY */
function pcRow(){const on=(()=>{try{return localStorage.getItem(PC_K)!=='0'}catch(e){return true}})();
 return stRow('pcw','PLAY CAM',[[0,'OFF'],[1,'ON']].map(x=>`<button class="btn xs ${(x[0]===1)===on?'sel':'alt'}" data-pcam="${x[0]}" aria-pressed="${(x[0]===1)===on}">${x[1]}</button>`).join(''),'ZOOMS IN AND FOLLOWS THE BALL CARRIER DURING PLAYS.'+(pcRM()?' OFF WHILE YOUR DEVICE ASKS FOR REDUCED MOTION.':''))}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-pcam]');if(!b)return;const on=b.dataset.pcam==='1';try{localStorage.setItem(PC_K,on?'1':'0')}catch(x){}if(!on){cam.z=1;pcApply(1)}
 const w=b.closest('.stw');if(w)w.querySelectorAll('button').forEach(x=>{const v=x===b;x.classList.toggle('sel',v);x.classList.toggle('alt',!v);x.setAttribute('aria-pressed',v?'true':'false')})}catch(x){}});
