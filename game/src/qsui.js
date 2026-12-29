/* ---------- v4.95 (#212, Gameplay #209): QB SCRAMBLE CONTROLS (screen side) ----------
   The engine (qs.js, Gameplay's) takes INP.qbMove(mx,my,aiming) as a field direction (mx downfield, my across, length 0..1; 0,0 = let go)
   and INP.qbJuke(dx,dy). This file feeds it while a pass play is in its drop-back (G.play.phase 'back'):
   - TOUCH: the finger on the QB aims, as before. Any other finger is the MOVE finger (also a lone finger when nobody is aiming):
     held past SCR.hold it is a stick anchored where it went down (full speed at SCR.full px); lifted within 0.2 s after moving past
     SCR.swipe px it is a juke in the flick's direction; a short still tap keeps its old meaning (a second finger = BULLET, a lone tap
     near a receiver = throw to him, else BULLET). Once he crosses the line (phase 'run') the move finger steers like the runner.
   - KEYS: arrows / WASD move him, Space (and the controller's RT, which gp.js sends as Space) jukes; the left stick moves him.
   - CASUAL: one tip on the first pass snap of a game on a touch screen (drawn on the field during that drop-back).
   Screen directions become field directions through the camera in use (side view: sx / sy; behind the QB: bqP), so "toward the finger"
   holds in both views and with FLIP. */
const MV={id:null,t0:0,x0:0,y0:0,x:0,y:0,stick:false,run:false,aim:false,tap:null,keys:new Set(),kOn:false,last:null,tipG:null};
const MV_FLICK=.2;
function mvRaw(e){const r=cv.getBoundingClientRect();   /* client px, turned like pt() so "right" is the game screen's right */
 if(ROT===1)return{x:e.clientY-r.top,y:r.left+r.width-e.clientX};
 if(ROT===-1)return{x:r.top+r.height-e.clientY,y:e.clientX-r.left};
 return{x:e.clientX-r.left,y:e.clientY-r.top}}
/* v6.38 (#699): PIXEL only. On GRIDIRON the pack moves the QB itself (stick, keys, thumb); this one's order came after the pack's own and won: he ran the wrong way */
function mvBack(){try{return !!G&&!(n3Game()&&N3.v)&&G.mode==='live'&&!G.dfo&&!!G.play&&G.play.type==='pass'&&G.play.phase==='back'}catch(e){return false}}
function mvField(dx,dy){try{const q=G.qb;let a,b,c,d;   /* the camera's 2x2 (field -> screen) at the QB, inverted */
  if(typeof bqOn==='function'&&bqOn()){const h=.5,p0=bqP(q.x,bqLat(q.y),h),px=bqP(q.x+1,bqLat(q.y),h),py=bqP(q.x,bqLat(q.y+1),h);if(!p0||!px||!py)return null;a=px.x-p0.x;c=px.y-p0.y;b=py.x-p0.x;d=py.y-p0.y}
  else{a=sx(q.x+1)-sx(q.x);c=0;b=0;d=sy(q.y+1)-sy(q.y)}
  const det=a*d-b*c;if(Math.abs(det)<1e-9)return null;const fx=(d*dx-b*dy)/det,fy=(-c*dx+a*dy)/det,L=Math.hypot(fx,fy);return L>1e-9?{x:fx/L,y:fy/L}:null}catch(e){return null}}
function mvSend(dx,dy,mag){const f=mvField(dx,dy);if(!f||mag<=0){INP.qbMove(0,0,!!ctrl.aim);return}MV.last=f;INP.qbMove(f.x*mag,f.y*mag,!!ctrl.aim)}
function mvEnd(){MV.id=null;MV.stick=false;MV.run=false;MV.tap=null}
/* pointers: capture phase, before p4-loop.js's own listeners */
cv.addEventListener('pointerdown',e=>{try{if(!mvBack()||MV.id!=null)return;
 const r=mvRaw(e);let tap=null;
 if(ctrl.aim){if(e.pointerId===ctrl.aim.id)return;tap='bullet'}
 else{const q=pt(e);if(Math.hypot(q.x-sx(G.qb.x),q.y-(sy(G.qb.y)-6))<70)return;   /* the QB: aim, as before */
  let best=null,bd=40;for(const rc of G.recs){const d=Math.hypot(sx(rc.x)-q.x,sy(rc.y)-q.y);if(d<bd){bd=d;best=rc}}tap=best||'bullet'}
 Object.assign(MV,{id:e.pointerId,t0:performance.now(),x0:r.x,y0:r.y,x:r.x,y:r.y,stick:false,run:false,tap});
 try{cv.setPointerCapture(e.pointerId)}catch(_){/*fine: pointer gone*/}
 e.stopImmediatePropagation()}catch(_){quiet('qsui:on pointerdown',_)}},true);
cv.addEventListener('pointermove',e=>{if(MV.id==null||e.pointerId!==MV.id)return;const r=mvRaw(e);MV.x=r.x;MV.y=r.y;if(!MV.run)e.stopImmediatePropagation()},true);   /* v5.30 (#305): steering keeps MV.x/y for the stick drawing; p4-loop.js still gets the event */
addEventListener('pointerup',e=>{try{if(MV.id==null||e.pointerId!==MV.id)return;
 if(MV.run){mvEnd();return}   /* steering: p4-loop.js's own release resets the runner's swipe */
 const dt=(performance.now()-MV.t0)/1000,dx=MV.x-MV.x0,dy=MV.y-MV.y0,L=Math.hypot(dx,dy);
 if(MV.stick)INP.qbMove(0,0,!!ctrl.aim);
 if(mvBack()){
  if(dt<MV_FLICK&&L>SCR.swipe){const f=mvField(dx,dy);if(f)INP.qbJuke(f.x,f.y)}
  else if(!MV.stick&&L<=SCR.swipe&&MV.tap){if(MV.tap==='bullet')INP.bullet();else INP.throw(MV.tap)}}   /* the old taps; v6.29 (#677): a second tap turns BULLET off again, as the button and GRIDIRON do */
 mvEnd();e.stopImmediatePropagation()}catch(_){mvEnd()}},true);
addEventListener('pointercancel',e=>{if(MV.id!=null&&e.pointerId===MV.id){try{if(MV.stick)INP.qbMove(0,0,false)}catch(_){quiet('qsui:on pointercancel',_)}mvEnd()}},true);
/* keys: arrows / WASD move, Space jukes, while he drops back */
const MV_K={arrowup:[0,-1],w:[0,-1],arrowdown:[0,1],s:[0,1],arrowleft:[-1,0],a:[-1,0],arrowright:[1,0],d:[1,0]};
addEventListener('keydown',e=>{try{if(e.target&&(e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA'))return;const k=e.key.toLowerCase();
 if(MV_K[k]){MV.keys.add(k);if(mvBack())e.preventDefault();return}
 if(k===' '&&mvBack()){const v=mvKeyVec(),f=v?mvField(v[0],v[1]):MV.last;if(f)INP.qbJuke(f.x,f.y);e.preventDefault();e.stopImmediatePropagation()}}catch(_){quiet('qsui:on keydown',_)}},true);
addEventListener('keyup',e=>{try{MV.keys.delete(e.key.toLowerCase())}catch(_){quiet('qsui:on keyup',_)}},true);
addEventListener('blur',()=>{MV.keys.clear()});
function mvKeyVec(){let x=0,y=0;for(const k of MV.keys){const v=MV_K[k];x+=v[0];y+=v[1]}
 try{const pad=typeof gpPad==='function'&&gpOk()?gpPad():null;if(pad){const ax=gpAx(pad.axes[0]),ay=gpAx(pad.axes[1]);if(ax||ay){x+=ax;y+=ay}}}catch(_){quiet('qsui:mvKeyVec',_)}
 return x||y?[x,y]:null}
/* each frame */
function mvTick(){try{
 if(MV.id!=null){
  if(G&&G.mode==='live'&&G.play&&G.play.phase==='run'&&!MV.run){   /* he crossed the line: the move finger steers like the runner */
   MV.run=true;ctrl.aim=null;ctrl.down=true;ctrl.ptr=false;ctrl.sv=0}   /* p4-loop.js's pointermove picks the finger up as the runner's swipe */
  else if(!mvBack()&&!MV.run)mvEnd();
  else if(!MV.run){const dt=(performance.now()-MV.t0)/1000;if(dt>SCR.hold){MV.stick=true;const dx=MV.x-MV.x0,dy=MV.y-MV.y0;mvSend(dx,dy,Math.min(1,Math.hypot(dx,dy)/SCR.full))}}}
 const v=mvBack()?mvKeyVec():null;
 if(v&&MV.id==null){MV.kOn=true;mvSend(v[0],v[1],1)}else if(MV.kOn){MV.kOn=false;try{INP.qbMove(0,0,!!ctrl.aim)}catch(_){quiet('qsui:mvTick',_)}}
 if(mvBack()&&G.play.t<.5&&styShows('scrTip')&&MV.tipG!==G&&(matchMedia('(pointer:coarse)').matches)){MV.tipG=G;G.scrTipP=G.play}   /* once a game: p4-play.js drawOverlay shows the line during this drop-back (a TOAST would wait until the play ends) */
}catch(e){quiet('qsui:mvTick',e)}}
/* v5.30 (#305): the stick is drawn while a move finger is held: a thin white ring (radius SCR.full, the full-speed pull) where the finger went
   down and a dot at the finger, clamped to the ring. Drawn on the field canvas in its own pixels after the frame (side view, BEHIND QB and FLIP alike:
   it is screen space, like the finger), gone when the finger lifts. Drawing only. MV_RING: the numbers (CSS px). */
const MV_RING={a:.55,w:2,dot:7,da:.85};
function mvStickOn(){return MV.id!=null&&(MV.stick||MV.run)&&!!G&&G.mode==='live'&&!(typeof HL!=='undefined'&&HL.rp)}
function mvDraw(){try{if(!mvStickOn())return;const r=cv.getBoundingClientRect(),wr=ROT?r.height:r.width;if(!(wr>0))return;
 const k=cv.width/wr,R=SCR.full*k,ax=MV.x0*k,ay=MV.y0*k;let dx=MV.x*k-ax,dy=MV.y*k-ay;const L=Math.hypot(dx,dy);if(L>R){dx*=R/L;dy*=R/L}
 const c=LOWX;c.save();c.setTransform(1,0,0,1,0,0);
 c.globalAlpha=MV_RING.a;c.strokeStyle='#fff';c.lineWidth=Math.max(2,MV_RING.w*k);c.beginPath();c.arc(ax,ay,R,0,Math.PI*2);c.stroke();
 c.globalAlpha=MV_RING.da;c.fillStyle='#fff';c.beginPath();c.arc(ax+dx,ay+dy,MV_RING.dot*k,0,Math.PI*2);c.fill();
 c.restore();MV.drawn={x:ax,y:ay,R,dx:ax+dx,dy:ay+dy,n:(MV.drawn&&MV.drawn.n||0)+1}}catch(e){quiet('qsui:mvDraw',e)}}
try{queueMicrotask(()=>{try{const r0=render;render=function(){const v=r0.apply(this,arguments);mvDraw();return v}}catch(e){quiet('qsui:start',e)}})}catch(e){quiet('qsui:start',e)}
(function mvLoop(){try{mvTick()}catch(e){quiet('qsui:mvLoop',e)}requestAnimationFrame(mvLoop)})();
try{queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{MV,mvField,mvTick,mvDraw,mvStickOn})}catch(e){quiet('qsui:start',e)}})}catch(e){quiet('qsui:start',e)}
