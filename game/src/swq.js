/* ---------- v5.85 (#532 9, owner: 'Just fix it'): PIXEL: A SWIPE FROM THE QB SNAPS WHILE THE RESULT STILL SHOWS ----------
   After a play the first touch used to do nothing but clear the result (a tap may be meant for it, so field taps are held for half a second, and CASUAL's walk-up takes the first tap). A SWIPE is meant: a finger that comes down on the QB and
   moves SWQ.MIN or more ends the result and the walk-up, lines the next play up, snaps it, and the same finger aims the throw. A tap keeps its old meaning. Never online, DEFENSE ONLY, a kick or a run call. 
   v5.88 (#555 3): STADIUM too. The result's own tap handler (n3.js) gives the finger to hold(); once it has moved and the next play is set, feed() hands it to the pack's touch as a press on the QB, so the pack snaps and aims as it does for any
   other pull. A finger that came down on the QB as he is drawn under the result counts, and so does one where he stands for the next play. */
const SWQ=(()=>{
 const MIN=12,NEAR=64;let P=null;
 const idle=()=>!!(G&&GMD&&G.poss==='me'&&!G.pat&&!G.dfo&&!G.online&&!n3Game()&&!(typeof OL!=='undefined'&&OL.on)&&!DS.on&&!PC.on&&!GPZ.on&&!GPL.on&&!HL.rp&&!QPX.quizOn());
 const res=()=>!!(G.mode==='banner'&&G.bn&&G.bn.fn===continueDrive&&!(G.bn.pre>0)&&!G.tdP);
 const want=()=>res()||G.mode==='presnap'&&(!!BEAT.on||performance.now()-TAP_T<500);
 /* where he is drawn now, and where he will stand: near either one counts */
 const near=q=>{const at=(x,y)=>Math.hypot(sx(x)-q.x,sy(y)-6-q.y)<NEAR;if(at(G.qb.x,G.qb.y))return true;const f=BEAT.on&&BEAT.on.from&&BEAT.on.from[0]&&BEAT.on.from[0][0];if(f)for(let k=0;k<=1;k+=.25)if(at(f.x+(G.qb.x-f.x)*k,f.y+(G.qb.y-f.y)*k))return true;return false};
 addEventListener('pointerdown',e=>{P=null;try{if(e.target!==cv||!idle()||!want())return;const q=pt(e);if(near(q))P={id:e.pointerId,x:q.x,y:q.y,g:G}}catch(x){quiet('swq:on pointerdown',x)}},true);
 addEventListener('pointermove',e=>{if(!P||e.pointerId!==P.id)return;try{if(P.g!==G||!idle()){P=null;return}const q=pt(e);if(Math.hypot(q.x-P.x,q.y-P.y)<MIN)return;const p=P;P=null;
  if(res()){const f=G.bn.fn;G.bn=null;f()}
  if(!G||G.mode!=='presnap'||G.rn)return;BEAT.on=null;TAP_T=0;INP.snap('pass');api.n++;
  if(G.mode==='live'){ctrl.down=true;ctrl.aim={id:e.pointerId,px:p.x,py:p.y,cx:q.x,cy:q.y};try{cv.setPointerCapture(e.pointerId)}catch(x){/*fine: pointer gone*/}}}catch(x){P=null}},true);
 for(const t of['pointerup','pointercancel'])addEventListener(t,()=>{P=null},true);
 /* STADIUM */
 let H=null;const css=(p,z)=>{const V=N3.v,r=N3.ov.getBoundingClientRect(),s=V.project(p.x,p.y,z);return s&&!s.hide?{x:r.left+s.x*r.width/N3.ov.width,y:r.top+s.y*r.height/N3.ov.height}:null};
 const qbAt=st=>{const q=st&&n3Qb(st);return q?css(q,PPNEW.touchTune.qbZ):null},on=(q,x,y)=>!!q&&Math.hypot(q.x-x,q.y-y)<PPNEW.touchTune.qbR;
 function hold(e){H=null;try{if(e.pointerType==='mouse'||!N3.T||G.coach||!(G.bn&&G.bn.fn===continueDrive))return;H={id:e.pointerId,x:e.clientX,y:e.clientY,cx:e.clientX,cy:e.clientY,t:performance.now(),old:on(qbAt(N3.dr),e.clientX,e.clientY),mv:false,up:false}}catch(x){H=null}}
 function feed(){const h=H;if(!h)return;try{const now=performance.now();if(now-h.t>1500||!n3Game()){H=null;return}if(!h.mv||!n3Pre()||n3Walk()||!PEN.p||N3.B)return;H=null;
  const q=qbAt(N3.st),near=on(q,h.x,h.y);if(!q||!near&&!h.old)return;const dx=near?0:q.x-h.x,dy=near?0:q.y-h.y,ev=(x,y,t)=>({id:h.id,x:x+dx,y:y+dy,t,mouse:false});
  if(!N3.T.down(ev(h.x,h.y,now+PPNEW.touchTune.snapWait+50),n3Ctx()))return;api.n++;   /* the pack's wait after a line-up is for taps; this finger has moved, so it means the snap */
  if(h.up){N3.T.up(ev(h.cx,h.cy,now),n3Ctx());return}n3PsAdd({id:h.id,dx,dy});N3.T.move(ev(h.cx,h.cy,now),n3Ctx())}catch(x){H=null}}
 addEventListener('pointermove',e=>{const h=H;if(!h||e.pointerId!==h.id)return;h.cx=e.clientX;h.cy=e.clientY;if(Math.hypot(h.cx-h.x,h.cy-h.y)>=MIN)h.mv=true},true);
 addEventListener('pointerup',e=>{if(H&&e.pointerId===H.id){if(H.mv)H.up=true;else H=null}},true);addEventListener('pointercancel',()=>{H=null},true);
 const api={n:0,MIN,hold,feed};return api})();
try{queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{SWQ})}catch(e){quiet('swq:start',e)}})}catch(e){quiet('swq:start',e)}
