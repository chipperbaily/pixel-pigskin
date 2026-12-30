/* qs.js v4.94 (#209, owner: 'yes' to the two-finger scramble): THE QB SCRAMBLE and THE SCRAMBLE DRILL. Engine only (no drawing, no sound, no pop-ups).
   Input (the one input object, eng.js INP): INP.qbMove(mx,my,aiming) = the move finger / arrows / left stick as a field direction (mx downfield, my across, length 0..1; 0,0 = let go);
   INP.qbJuke(dx,dy) = a flick / Space / RT: one burst. Touch maps screen to field (side view directly, behind view through bqMap) before it calls these.
   While the QB has the ball before the throw (pass play, phase 'back'), a move input takes over his drop / rollout path (p.sc):
   - speed (SCR.spd0 + SCR.spdK x QB rating) x SCR.aimSpd while the aim finger is down; letting go slows him over SCR.stop s and he sets.
   - a juke: SCR.juke yd over SCR.jukeT s, cooldown SCR.cool; a free rusher within SCR.missR yd who is closing can miss (chance SCR.miss0 + SCR.missK x rating), then he is stunned SCR.back s.
   - moving away from rushers gives the rushers on the side he leaves QRUSH.far s (once, like a rollout); the sack meter keeps counting for the ones still coming.
   - past the line he becomes a runner (p.phase 'run', the aim is cancelled, INP.steer steers him like the RB, the same tackling); out of bounds behind the line ends the play there (a short loss, not a sack).
   - throwing while he moves uses #208's scatter (QMISS; back across his body = moving one way, throwing to the other side).
   THE SCRAMBLE DRILL (SCR_DRILL): once he is scrambling (SCR.scrD yd from his set spot, or outside the tackles, for SCR.scrT s), receivers who have not caught it:
   deep (route depth >= SCR.deep): keep going; an ended route turns into a go along its side. Short on his side: work to the sideline with him, SCR.lead yd ahead across, SCR.sx yd past the line.
   Short on the far side: come back across at their depth. Changed receivers keep their drill path (r.drill); if he sets for SCR.set s, the others keep their routes.
   The bot QB (brain.js) may scramble near a sack only when SCR_BOT is on (off: the seeded games are unchanged). */
const SCR={hold:.15,full:40,swipe:25,aimSpd:.85,juke:2,jukeT:.25,cool:.6,spd0:7.5,spdK:.3,stop:.2,missR:1.5,miss0:.3,missK:.04,back:.5,scrD:3,scrT:.4,set:1,deep:12,lead:5,sx:4.5,cross:3},SCR_DRILL=true;
let SCR_BOT=false;   /* the computer / bot QB scrambles near a sack (brain.js); off by default */
const QS={mx:0,my:0,aim:false};
function qsOk(){const p=G&&G.play;return!!(p&&G.mode==='live'&&p.type==='pass'&&p.phase==='back'&&!p.dr&&G.qb)}
function qsStart(p,q){if(p.sc)return p.sc;p.sc={x0:q.x,y0:q.y,out:0,still:0,drill:false,side:0,rb:false};if(p.qp)p.qp.t1=Math.min(p.qp.t1,p.t);q.vx=q.vx||0;q.vy=q.vy||0;return p.sc}
function qsMove(mx,my,aim){mx=+mx||0;my=+my||0;const L=Math.hypot(mx,my);if(L>1){mx/=L;my/=L}QS.mx=mx;QS.my=my;QS.aim=!!aim;
 if((mx||my)&&qsOk()){qsStart(G.play,G.qb);return true}
 /* v5.11 (#231): past the line the move finger is p4-loop.js's runner swipe (ctrl.ptr / ctrl.sv, cleared when the finger lifts) and the arrow keys are ctrl.dir (cleared on keyup), as for the RB. qs.js never writes ctrl.dir: on a phone nothing ever cleared it, and every later runner drifted one way. */
 return false}
function qsJuke(dx,dy){if(!qsOk())return false;const p=G.play,q=G.qb,sc=qsStart(p,q);if(q.jcd>0)return false;const L=Math.hypot(dx,dy)||1;q.jx=dx/L;q.jy=dy/L;q.jt=SCR.jukeT;q.jcd=SCR.cool;engEmit('JUKE_TRY');
 let hit=false;for(const r of(p.rs||[])){const d=r.d;if(!d.free)continue;const dd=dst(d,q),cl=(d.vx||0)*(q.x-d.x)+(d.vy||0)*(q.y-d.y)>0;if(dd<SCR.missR&&cl){const R=RRT();if(grn()<clamp(SCR.miss0+SCR.missK*(R.qb||4),.2,.8)){d.qsh=SCR.back;hit=true}}}
 if(hit)engEmit('JUKE',{x:q.x,y:q.y});return true}
function qsRunner(p,q){const R=RRT();p.type='run';p.phase='run';p.runner=q;if(S.names&&S.names.qb)q.nm=S.names.qb;q.spd=OPT.qbs*.9+(R.qb||4)*.1;q.rating=R.qb||4;q.jk=0;q.inv=0;q.mv=false;p.pz=0;p.rn=null;p.qsRun=1;for(const d of G.defs){d.spd=d.spdFull||d.spd;d.wait=0;d.lock=0}
 engEmit('QB_RUN',{x:q.x,y:q.y})}   /* he crossed the line: a runner now, no throw. v6.40 (#713): with his name, or the banner and his stats said 'undefined' */
function qsStep(p,q,dt){const sc=p.sc,R=RRT(),by=20+BD();
 if(q.jcd>0)q.jcd-=dt;
 const top=(SCR.spd0+SCR.spdK*(R.qb||4))*(QS.aim?SCR.aimSpd:1);if(q.jt>0){q.jt-=dt;q.vx=q.jx*SCR.juke/SCR.jukeT;q.vy=q.jy*SCR.juke/SCR.jukeT}   /* the juke: SCR.juke yd in SCR.jukeT s */
 else if(QS.mx||QS.my){const k=Math.min(1,dt*10);q.vx+=(QS.mx*top-q.vx)*k;q.vy+=(QS.my*top-q.vy)*k}
 else{const v=Math.hypot(q.vx,q.vy),nv=Math.max(0,v-top*dt/SCR.stop);if(v>0){q.vx*=nv/v;q.vy*=nv/v}}   /* let go: he slows to a stop in about SCR.stop s and sets */
 q.x+=q.vx*dt;q.y+=q.vy*dt;
 const sp=Math.hypot(q.vx,q.vy);q.mv=sp>1;
 if(q.y<=.4||q.y>=39.6||q.x<=EL_BACK){endPlay('oob',q.x);return}   /* #711: the end line behind him ends it too: a safety */   /* out of bounds behind the line: the play ends there, not a sack */
 if(q.x>G.los+.2){qsRunner(p,q);return}
 /* the rush: moving away from one side gives that side's rushers a rollout's time (once) */
 const off=q.y-sc.y0;if(!sc.rb&&Math.abs(off)>2){sc.rb=true;sc.side=Math.sign(off);for(const r of(p.rs||[]))if(!r.d.free&&Math.sign(r.d.y0-by)===-sc.side){const tb=r.tb+QRUSH.far;if(p.t>r.ta){const g=Math.min(.99,(p.t-r.ta)/Math.max(.1,r.tb-r.ta));r.ta=(p.t-g*tb)/(1-g)}r.tb=tb}}   /* #738: he goes on from where he is; with only a later tb he jumped a yard back to the line */
 /* scrambling? (for the drill) */
 const away=Math.hypot(q.x-sc.x0,q.y-sc.y0)>SCR.scrD||Math.abs(q.y-by)>2*OL_SP;
 if(away&&sp>1)sc.out+=dt;else if(!sc.drill)sc.out=0;
 if(sp<.5)sc.still+=dt;else sc.still=0;
 if(SCR_DRILL&&!sc.drill&&sc.out>=SCR.scrT){sc.drill=true;sc.side=Math.sign(q.y-by)||sc.side||1;qsDrill(p,q)}
 else if(sc.drill&&sc.still<SCR.set)qsDrill(p,q)}
function qsDrill(p,q){const l=G.los,s=Math.sign(q.vy)||(q.y>=20+BD()?1:-1);
 G.recs.forEach((r,i)=>{if(r.route==='block'||r.caught)return;
  if(!r.drill){if(r.dn==null)return;   /* #721: he runs his route to its end first (r.dn, routeStep); only then he works with the QB */
   const ex=Math.max(r.dn,r.x)-l;r.dk=ex>=SCR.deep?'deep':Math.sign(r.y-q.y)===s||Math.abs(r.y-q.y)<3?'near':'far';r.drill=1;r.cont=r.dk==='deep';
   if(r.dk==='deep'){if(r.pi>=r.path.length)r.path=[{x:Math.min(r.x+40,109),y:r.y}],r.pi=0}
   else if(r.dk==='far'){r.path=[{x:Math.max(r.x,l+SCR.cross),y:clamp(q.y+s*SCR.cross,2,38)}];r.pi=0}}
  if(r.dk==='near'){r.path=[{x:l+SCR.sx,y:clamp(q.y+s*SCR.lead,1.5,38.5)}];r.pi=0}})}   /* the short ones on his side work with him, every frame */
