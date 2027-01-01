/* ---------- loop ---------- */
/* v1.82: the live-play speed is read every frame from the chosen step (hp.js: gameSpeed()); SLOW = .61 is the default and the old constant */
function camTarget(){
 {const pc=typeof pgsCam==='function'?pgsCam():null;if(pc!=null)return clamp(pc,-10,110-VW)}   /* v4.29: the pregame show looks at midfield */
 const p=G.play;let f=G.los+9;
 if(LV.on&&LV.f!=null)f=LV.f; /* v2.12: the live view follows the streamed ball */
 else if(G.mode==='kick')f=G.bp.x+6;
 else if(p){if(p.runner&&p.phase!=='back')f=p.runner.x+9;else if(p.phase==='air'&&p.ball)f=p.ball.x+6;else if(p.phase==='back'||p.phase==='jet')f=G.qb.x+16;else if(p.phase==='ret'&&p.ret)f=p.ret.car.x-5;else if(p.phase==='done')f=G.bp.x+(p.ret?-5:8)}
 return EST.lim(f-9-camBehind())}   /* v6.35 (#683) */
/* v2.07: yards of field kept BEHIND the line of scrimmage (the offense's side): the old VW/2-9, but at least 15, and no more than leaves 35 ahead (the two only fit exactly at 50 yards wide) */
function camBehind(){return clamp(VW/2-9,15,Math.max(15,VW-35))}
let UPM='';
function update(dt){   /* v3.90 REFACTOR stage 1: the frame's step = what watches the state as the frame starts (presentation), the game step (eng.js gameStep), then the camera and effects */
 if(!G)return;
 if(LV.on)lvStep();if(G.mode==='live')USG.live+=dt;   /* watchers of the frame-start state: online watching, the recorder, highlights, usage */
 if(OL.on)lkPreTick(dt); /* t2: the offense's pre-snap stream (4 a second, at once when the formation changes) */
 gameStep(dt);if(!G)return;
 for(const f of fx)f.life-=dt;fx=fx.filter(f=>f.life>0);try{mqTick()}catch(e){quiet('p4-loop:update',e)}
 try{if(G.mode!==UPM){if(UPM==='banner'||UPM==='pbp'||UPM==='half'||UPM==='toask')TAP_T=performance.now();UPM=G.mode}}catch(e){quiet('p4-loop:update',e)}   /* v4.53 (#126 1): a banner or screen just ended: hold field taps 0.5 s */
 cam.x+=(camTarget()-cam.x)*Math.min(1,dt*5);try{pcStep(dt)}catch(e){quiet('p4-loop:update',e)}}   /* v4.15: PLAY CAM (pcam.js) */
let last=0;
/* v2.73 PERF: how fast the game really runs on this phone. Frames of a game on the screen are timed (real time between frames, from requestAnimationFrame). If 15% of the last 120 frames took more than 25 ms the figure layer steps down to 3/4 of its resolution (at most 3 times a game session, never below 1.5 device pixels per game unit): fit() rebuilds it, the field and the figures look a little softer, play gets lighter. The numbers are in the REPORT (FRAMES IN GAME, FIGURE DETAIL). */
const PERF={n:0,sum:0,max:0,s25:0,s50:0,w:0,ws:0,settle:0,t:0};
function perfTick(ms){
 if(!(ms>0)||ms>250)return;   /* the first frame, a switched tab or a pause: not a speed measurement */
 if(PERF.settle>0){PERF.settle--;return}
 PERF.n++;PERF.sum+=ms;if(ms>PERF.max)PERF.max=ms;if(ms>25)PERF.s25++;if(ms>50)PERF.s50++;PERF.w++;if(ms>25)PERF.ws++;try{pfTick(ms)}catch(e){quiet('p4-loop:perfTick',e)}
 if(PERF.w>=120){const bad=PERF.ws/PERF.w>=.15;PERF.w=0;PERF.ws=0;
  if(bad&&FIG.down<3&&FIG.R>1.55&&GMD){FIG.cap=Math.max(1.5,FIG.R*.75);if(FIG.cap0)FIG.cap0=Math.min(FIG.cap0,FIG.cap);FIG.down++;PERF.settle=40;FIG.due=1}}}
let FRGM=true;
let FRERR=0;const FRERR_MAX=30;
/* v5.40 (#322, the owner: the game drains the phone's battery): ONE SCHEDULER in front of the frame. requestAnimationFrame still wakes on every screen refresh, but
   a frame is only run (update + render) when it is due, so a 90 / 120 Hz phone no longer draws 90 / 120 times a second:
   - FULL (default): about 60 a second (FPS_FULL). Live play, aiming, motion, kicks, a touch in the last 0.6 s (FPS_TOUCH) and the live view of an online game are always full.
   - CALM: about 30 a second (FPS_CALM) at the pre-snap, on a banner and while waiting online, with no finger down. A touch or a snap goes back to full at once (FPS.due=0).
   - PAUSED (MENU over the game, gpFrozen) or TURN YOUR PHONE: drawn once, then only when something changes (the screen's size, the theme, the pause or turn sheet).
   - BATTERY SAVER (SETTINGS > DEVICE, set.js 'battery', default OFF, this phone only): CALM all the time, and the figure layer at most 2 device pixels a unit (FIG.cap).
   Frames are SKIPPED, not slowed: dt is the real time since the last frame that ran (update still clamps it at .05), so the game's speed and an online game's timing don't change.
   perfTick (the slow-phone check, v2.73) only counts frames that were meant to be full speed, so a frame we held back on purpose never softens the figures. */
const FPS_FULL=1000/60,FPS_CALM=1000/30,FPS_TOUCH=600;
const FPS={due:0,touch:0,sig:'',full:true,ran:0,held:0,mode:'',rr:16.67,lt:0};   /* rr = this screen's refresh interval (ms, smoothed), so a frame is always a whole number of refreshes: even pacing */
const batOn=()=>{try{return setGet('battery')===1}catch(e){return false}};
function fpsMs(ts){   /* ms between frames that run; Infinity = only when something changes */
 if(LV.on)return 0;   /* the live view of the other phone's play: every frame, as before */
 if(TURN.on||gpFrozen())return Infinity;
 const touch=ts-FPS.touch<FPS_TOUCH||ctrl.down||!!ctrl.aim||!!ctrl.kaim;
 if(batOn())return touch&&G&&G.mode!=='presnap'&&G.mode!=='banner'?FPS_FULL:FPS_CALM;   /* SAVER: 30 always (an aim or a kick drag still gets 60) */
 if(!G||!GMD)return FPS_FULL;
 const calm=(G.mode==='presnap'||G.mode==='banner'||G.mode==='olwait')&&!touch&&!(G.mot&&!G.mot.done);
 return calm?FPS_CALM:FPS_FULL}
function fpsSig(){try{return[TURN.on?1:0,GPZ.on?1:0,GPZ.v||'',cv.width,cv.height,innerWidth,innerHeight,document.documentElement.className,document.body.className].join('|')}catch(e){return String(Math.random())}}
/* a whole number of refreshes: 60 Hz 1 (60), 90 Hz 1 (90: 2 would be 45, and 1-2-1-2 would judder), 120 Hz 2 (60), 144 Hz 2 (72); calm: 60 Hz 2, 90 Hz 3, 120 Hz 4 (30) */
const fpsQ=ms=>ms===0||ms===Infinity?ms:FPS.rr*Math.max(1,Math.floor(ms/FPS.rr+.25));
function frame(ts){requestAnimationFrame(frame);{const d=ts-FPS.lt;FPS.lt=ts;if(d>3&&d<60)FPS.rr+=(d-FPS.rr)*.05}let ms;try{const md=G?G.mode:'';if(md!==FPS.mode){FPS.mode=md;FPS.due=0}ms=fpsQ(fpsMs(ts))}catch(e){ms=0}   /* a new mode (a snap, a banner, a kick) runs at once */
 if(ms===Infinity){const s=fpsSig();if(s===FPS.sig){FPS.held++;last=ts;PERF.t=ts;return}FPS.sig=s}else FPS.sig='';
 if(ms>0&&ms!==Infinity){if(ts+FPS.rr*.5<FPS.due){FPS.held++;return}FPS.due=ts-FPS.due>ms?ts+ms:FPS.due+ms}else FPS.due=0;
 const wasFull=FPS.full;FPS.full=ms<=FPS.rr*1.5||ms<=FPS_FULL+.5;FPS.ran++;frameRun(ts,wasFull&&FPS.full)}
addEventListener('pointerdown',()=>{FPS.touch=performance.now();FPS.due=0},true);addEventListener('keydown',()=>{FPS.touch=performance.now();FPS.due=0},true);
function frameRun(ts,full){const raw=ts-PERF.t;PERF.t=ts;if(full&&G&&GMD&&!TURN.on&&!document.hidden&&!gpFrozen())perfTick(raw);const dt=Math.min(G&&G.eng==='new'&&G.mode==='live'&&PEN.p?.15:.05,(ts-last)/1000||0);last=ts;const fz=TURN.on||gpFrozen(),hs=sndHsOn();ANIM_DT=fz||hs?0:dt;try{hitShake(dt);if(!fz&&!hs)update(dt);if(!fz&&GMD)try{sndTick(dt)}catch(e){quiet('p4-loop:frameRun',e)}   /* v4.18: the hit-stop holds the frame; the crowd follows the game (snd.js) */
 try{tutTick()}catch(e){quiet('p4-loop:frameRun',e)}if(LV.on&&LV.g)lvDraw();else if(GMD||DS.on||!G||FRGM){figTick();render();ghUpdate();if(GMD)figAhead()}FRGM=GMD||DS.on;try{scrSync();ctlApply()}catch(e){quiet('p4-loop:frameRun',e)}try{dbxTick()}catch(e){quiet('p4-loop:frameRun',e)}   /* v4.91 (#206 A): the DOWN BOX (dbx.js) */   /* v4.84 (#196): the one switch for the game controls (ctl.js), every frame *//* v2.76: the first frame after leaving the game screen is still drawn (the park shot and sprite clean-up run in render()); then a menu screen is up and the old game is still in memory: it is not drawn under the menus (it cost 1.9 ms a frame at 4x for nothing). fit() sets GMD again when a game screen opens, so the next frame draws it */FRERR=0}catch(e){console.error(e);const l=errLoc(e);errPush(e&&e.message,l[0],l[1],true);if(++FRERR>=FRERR_MAX)crFatal(e&&e.message)}}   /* v5.40: frame() schedules the next one */   /* v4.11: a frame that keeps failing shows the crash screen (pres.js) */

/* ---------- input ---------- */
/* ---------- rotation (v1.58): on a touch screen held upright the whole game (#wrap) is turned 90 degrees with CSS ----------
   ROT: 0 = none, 1 = rotate(90deg), -1 = rotate(-90deg). Every pointer position goes through pt(), which undoes the rotation. */
let ROT=0;
const ROTKEY='pixelPigskin.rot';
function coarse(){try{return matchMedia('(pointer: coarse)').matches}catch(e){return false}}
function rotPref(){return 1}
/* v2.06: pt() gives the pointer in DRAWING coordinates. The canvas is cv.width x cv.height (it follows the screen); on the game screen the drawing is shifted by FT, and the kick screen is drawn scaled (k) and shifted by 50 (see render()). */
let GMD=false; /* the game screen is up (not a menu, not the designer): set by fit() */
function ptc(x,y){if(!GMD)return{x,y};
 if(G&&G.mode==='kickaim'&&G.ka){const k=cv.height/310;return{x:x/k,y:y/k+50}}
 if(typeof bqOn==='function'&&bqOn())return bqMap(x,y);   /* v4.24: behind the QB, the touch goes through the camera (bq.js) */
 return{x,y:y+FT-HR}}
function pt(e){const r=cv.getBoundingClientRect(),CW=cv.width,CH=cv.height;
 if(ROT===1)return ptc((e.clientY-r.top)/r.height*CW,(r.left+r.width-e.clientX)/r.width*CH);
 if(ROT===-1)return ptc((r.top+r.height-e.clientY)/r.height*CW,(e.clientX-r.left)/r.width*CH);
 return ptc((e.clientX-r.left)*CW/r.width,(e.clientY-r.top)*CH/r.height)}
cv.addEventListener('pointerdown',e=>{
 if(DS.on)return;
 if(G&&G.dfo&&(G.mode==='presnap'||G.mode==='live')){dfoPtr(e,0);return} /* v2.58: DEFENSE ONLY (TEST): a tap picks the defender, a finger steers him */
 if(G&&G.tdP&&G.mode==='banner'&&G.bn&&G.bn.pre>0){INP.skipPush();return}   /* v4.16: a tap skips the touchdown push-in (cm.js) */
 if(G&&G.mode==='banner'&&G.bn&&G.bn.dl&&!(G.bn.pre>0)){INP.skip();return}
 if(G&&(G.mode==='kickoff'||G.mode==='patchoice')&&!GPL.on&&!(typeof OL!=='undefined'&&OL.on)){gpOpen();return}   /* v4.73 (#155): a tap anywhere on the KICKOFF / extra-point banner opens the choice */ /* v1.98: a tap skips a banner that carries recap lines */
 ctrl.down=true;
 if(G&&G.mode==='presnap'&&!window.__TAPHOLDOFF&&performance.now()-TAP_T<500)return;   /* v4.60: tests turn the hold off (pbpoff.js) */   /* v4.53 (#126 1): a tap meant for a banner or sheet that just closed never snaps or throws */
 if(G&&G.mode==='presnap'&&G.rn){const q0=pt(e),c=(G.rn.c<0?G.qb:G.recs[G.rn.c]);{const g=gapAt(q0.x,q0.y);if(g){INP.gap(g.i);return}}   /* v3.69: a gap tap never snaps */if(Math.hypot(sx(c.x)-q0.x,sy(c.y)-6-q0.y)<40)INP.snap('run');return}   /* v3.20: on a run play only the RUN box on the carrier snaps it */
 if(G&&G.mode==='presnap'){const q0=pt(e),dq=Math.hypot(sx(G.qb.x)-q0.x,sy(G.qb.y)-6-q0.y),rb=G.recs[3],bk=rbBack(),dr=bk&&!styShows('runBtn')?Math.hypot(sx(rb.x)-q0.x,sy(rb.y)-6-q0.y):99;   /* v3.62: a wide RB is a receiver like the others */
  let dm=99,hit=false;for(let i=0;i<G.recs.length;i++){if(i===3&&bk&&!styShows('runBtn'))continue;const d=Math.hypot(sx(G.recs[i].x)-q0.x,sy(G.recs[i].y)-6-q0.y);if(d<dm)dm=d}if(dm<40&&dm<Math.min(dq,dr)){let ri=-1,rd=99;for(let i=0;i<G.recs.length;i++){if(i===3&&bk&&!styShows('runBtn'))continue;const d=Math.hypot(sx(G.recs[i].x)-q0.x,sy(G.recs[i].y)-6-q0.y);if(d<rd){rd=d;ri=i}}INP.snapTo(ri);return} /* v2.46: a tap on a receiver snaps a pass; v3.46: and throws to him as soon as the QB can */
  if(Math.min(dq,dr)<40){if(dq<=dr){INP.snap('pass');if(G.mode==='live'){ctrl.aim={id:e.pointerId,px:q0.x,py:q0.y,cx:q0.x,cy:q0.y};try{cv.setPointerCapture(e.pointerId)}catch(_){/*fine: pointer gone*/}}}else INP.snap('run')}return}
 if(G&&G.mode==='kickaim'){const q0=pt(e);ctrl.kaim={px:q0.x,py:q0.y,cx:q0.x,cy:q0.y};INP.kickAim();try{cv.setPointerCapture(e.pointerId)}catch(_){/*fine: pointer gone*/}return}
 if(!G||G.mode!=='live')return;const p=G.play,q=pt(e);
 if(p&&p.opt&&!p.opt.done&&Math.hypot(q.x-sx(G.qb.x),q.y-(sy(G.qb.y)-6))<44){INP.keep();return}   /* v3.81 READ OPTION: a tap on the QB during the mesh keeps it */
 if(p.phase==='back'){
  if(Math.hypot(q.x-sx(G.qb.x),q.y-(sy(G.qb.y)-6))<70){ctrl.aim={id:e.pointerId,px:q.x,py:q.y,cx:q.x,cy:q.y};try{cv.setPointerCapture(e.pointerId)}catch(_){/*fine: pointer gone*/}}}   /* v4.95 (#212): every other finger during a pass drop-back is qsui.js's move finger (its short tap keeps the old BULLET / throw-to-him meaning) */
 else if(p.phase==='run'){ctrl.ptr=true;ctrl.swp=1;ctrl.anchor=q.y;ctrl.sv=0;try{cv.setPointerCapture(e.pointerId)}catch(_){/*fine: pointer gone*/}}});
cv.addEventListener('pointermove',e=>{if(DS.on)return;if(G&&G.dfo){dfoPtr(e,1);return}if(ctrl.aim&&ctrl.aim.id!=null&&e.pointerId!==ctrl.aim.id)return;const q=pt(e);
 if(ctrl.kaim){let dx=q.x-ctrl.kaim.px,dy=q.y-ctrl.kaim.py;const F=kickFull();dx=clamp(dx,-F*100/140,F*100/140);dy=clamp(dy,0,F);ctrl.kaim.cx=ctrl.kaim.px+dx;ctrl.kaim.cy=ctrl.kaim.py+dy}
 else if(ctrl.aim){let dx=q.x-ctrl.aim.px,dy=q.y-ctrl.aim.py;const L=Math.hypot(dx,dy),M=pullMax();if(L>M){dx*=M/L;dy*=M/L}ctrl.aim.cx=ctrl.aim.px+dx;ctrl.aim.cy=ctrl.aim.py+dy}
 else if(ctrl.down&&G&&G.mode==='live'&&G.play&&G.play.phase==='run'){
  if(!ctrl.ptr){ctrl.ptr=true;ctrl.swp=1;ctrl.anchor=q.y;ctrl.sv=0}
  /* swipe steering: how far the finger is above/below its anchor sets up/down speed; the anchor trails the finger so reversing is instant */
  const off=q.y-ctrl.anchor,M=8;
  if(off>M)ctrl.anchor=q.y-M;else if(off<-M)ctrl.anchor=q.y+M;
  const o2=q.y-ctrl.anchor;ctrl.sv=Math.abs(o2)<1?0:clamp(o2/3,-1,1)}});
const rel=e=>{if(DS.on)return;if(G&&G.dfo){dfoPtr(e,2);return}if(e&&ctrl.aim&&ctrl.aim.id!=null&&e.pointerId!==ctrl.aim.id)return;ctrl.ptr=false;ctrl.swp=0;ctrl.down=false;ctrl.sv=0;
 if(ctrl.kaim&&G&&G.mode==='kickaim'){const k=ctrl.kaim,n=KN(),dx=(k.cx-k.px)*n,dy=(k.cy-k.py)*n;if(dy>=12)INP.kick(dx,dy);else ctrl.kaim=null}
const a=ctrl.aim;ctrl.aim=null;
 if(a&&G&&G.mode==='live'){const dx=a.cx-a.px,dy=a.cy-a.py;if(Math.hypot(dx,dy)>=cancelR()){const t=PAM.aim(a,dx,dy);if(t.r)INP.throw(t.r);else INP.throw(t.L.x,t.L.y)}   /* v6.52 (#785): RECEIVER = his button */
 else if(G.fake)INP.fake()}}; /* v3.28: a tap on the holder in a fake field goal runs with him */
addEventListener('pointerup',rel);addEventListener('pointercancel',()=>{if(G&&G.dfo)dfoPtr(null,2);ctrl.ptr=false;ctrl.swp=0;ctrl.down=false;ctrl.sv=0;ctrl.aim=null;ctrl.kaim=null});
addEventListener('keydown',e=>{
 if(e.isTrusted)KEYUSED=true; /* v2.46; v6.99: the controller's own keys (gpKey, pnKey) don't count */
 if(e.key===' '&&e.target&&e.target.tagName==='BUTTON'&&PNAV.menu()){e.stopImmediatePropagation();return}   /* Space presses the button the ring is on: the pack's own key listener, added later, called it off */
 if(DS.on){dsKey(e);return}
 if(DC.on&&UI.scr==='dcs'){if(e.key==='Escape'){e.preventDefault();if(!DCN.esc())pzOpen()}return}   /* v5.92 (#575): Escape opens MENU here too (it used to call AUTO) */
 if(HP.on){if(e.key==='Escape'){e.preventDefault();hpClose()}return}
 if(XP.on){if(e.key==='Escape'){e.preventDefault();xpEsc()}return}
 if(PC.on){if(e.key==='Escape'&&!PLC.esc())closeCalls();return}
 if(GPZ.on){if(e.key==='Escape'){e.preventDefault();pzEsc()}return}
 if(GPL.on){if(e.key==='Escape'){e.preventDefault();gpClose()}return}
 if(e.key==='Escape'){e.preventDefault();if(PNAV.menu()&&!QPX.panel()){PNAV.back();return}pzOpen();return}
 if(G&&G.dfo)return; /* v2.58: no offense keys in DEFENSE ONLY */ /* v2.06: Escape opens the PAUSE sheet (v1.81: it used to open LEAVE THIS GAME? at a pre-snap) */
 if(e.target&&(e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA'))return; /* v2.04: typing in a text field is never a game key (S and W were swallowed in team and league names; M and B flipped sound and bullet mode) */
 const k=e.key.toLowerCase();
 if(k==='arrowup'||k==='w'){ctrl.dir=-1;e.preventDefault()}
 else if(k==='arrowdown'||k==='s'){ctrl.dir=1;e.preventDefault()}
 else if(k===' '||k==='shift'){INP.juke();e.preventDefault()}
 else if(k==='m'&&typeof motGo==='function'&&motGo()){}   /* v4.49: M = MOTION while its button shows; otherwise it mutes, as before */
 else if(k==='m'){if(n3Game())return;   /* on GRIDIRON M is MOTION only: it turned all the sound off on a run and in a play */sndSet(muted);moment('TOAST',muted?'SOUND OFF':'SOUND ON',{secs:1.2});try{sndSync();crowdSync();musSync();if(muted)musStop(.15)}catch(e){quiet('p4-loop:on keydown',e)}}
 else if(k==='b')INP.bullet();
 else if(G&&G.mode==='patchoice'){if(k==='1')INP.call('xp');else if(k==='2')INP.call('two')}
 else if(G&&G.mode==='kickoff'){if(k==='1')INP.call('deep');else if(k==='2')INP.call('onside')}
 else if(G&&G.mode==='live'&&G.play&&G.play.phase==='back'&&'12345'.includes(k)&&k)INP.throw(G.recs[+k-1]);
 else if(G&&G.mode==='live'&&k==='k'&&G.play&&G.play.opt&&!G.play.opt.done)INP.keep();   /* v3.81 READ OPTION: K keeps it during the mesh */
 else if(G&&G.mode==='presnap'){if((k==='arrowleft'||k==='arrowright')&&G.rn){INP.gapStep(k==='arrowright'?1:-1);e.preventDefault()}else if(k==='p'){if(!G.rn)INP.snap('pass')}else if(k==='r'){if(G.rn||rbBack())INP.snap('run')}else if(k==='c')openCalls();else if(k==='k'&&G.down===4)INP.call('punt');else if(k==='f'&&(G.down===4||lateKick())&&fgInRange())INP.call('fg')}});
addEventListener('keyup',e=>{const k=e.key.toLowerCase();if(['arrowup','arrowdown','w','s'].includes(k))ctrl.dir=0});
