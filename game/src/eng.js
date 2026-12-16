/* ----- v3.90 THE GAME ENGINE (refactor stage 1, claude/pixel-pigskin-refactor-plan.md): the game-state half of the frame. No drawing, no page.
   gameStep(dt) moves the game on by dt seconds: game time, the late-game run-off, then the mode: the live play (and DEFENSE ONLY's brain around it, the online play stream),
   DEFENSE ONLY's pre-snap, kicks, the kick-aim meter, the park walk and banners. update() in p4.js calls it between the watchers of the frame-start state and the camera. ----- */
function gameStep(dt){
 if(!G)return;G.t+=dt;
 if(G.roP>0){if(G.mode==='presnap'){const d=Math.min(G.roP,dt);G.roP-=d;G.clock=Math.max(0,G.clock-d)}else if(G.mode!=='banner'&&G.mode!=='toask'){G.clock=Math.max(0,G.clock-G.roP);G.roP=0}}   /* v3.60: the late-game run-off ticks during the pre-snap */
 if(G.mode==='live'&&G.play&&G.play.kneel)kneelStep(dt*gameSpeed());   /* v4.55: KNEEL (kn.js) */
 else if(G.mode==='live'){if(G.dfo){const d2=dt*gameSpeed();dfoBefore(d2);updateLive(d2);if(G&&G.dfo)dfoAfter(d2)}else{updateLive(dt*gameSpeed());if(OL.on)lkTick(dt)}} /* v2.58: DEFENSE ONLY (TEST): the brain plays the offense before the frame, your defender is steered, then the checks (dfo.js) */
 else if(G.mode==='presnap'&&G.mot&&!G.mot.done)motStep(dt)   /* v4.48: the motion man jogs and sets (mo.js) */
 else if(G.dfo&&G.mode==='presnap')dfoPreTick(dt*gameSpeed())
 else if(G.mode==='kick')updateKick(dt);
 else if(G.mode==='kickaim'&&G.ka&&ctrl.kaim)G.ka.rt=(G.ka.rt||0)+dt; /* v3.28: the RUSH meter runs while the finger is down */
 else if(G.mode==='park')parkStep(dt);
 else if(G.mode==='banner'&&G.bn){if(G.bn.pre>0)G.bn.pre-=dt;else{G.bn.a+=dt;G.bn.left-=dt;if(G.bn.left<=0){const f=G.bn.fn;G.bn=null;f&&f()}}}}
/* v3.90 stage 2: the engine's events. The engine decides, then hands the screen one event; the screen code (scr.js) listens. One listener per event; emit is synchronous
   (so the timing is the same as when the engine drew the screen itself) and returns the listener's answer. No listener (a bot, Node): nothing is shown. */
const ENG={on:{}};
function engOn(ev,fn){ENG.on[ev]=fn}
function engEmit(ev,d){const f=ENG.on[ev];return f?f(d):undefined}
/* v3.90 stage 3: THE ONE INPUT OBJECT. Touch and the keyboard (p4.js), a controller and a bot fill it; the engine reads nothing else.
   INP.steer is the steering state the live play reads every frame (the old ctrl object, same fields: dir = keys, ptr/sv/swp/swg/swt = the swipe, kaim = the kick drag).
   The actions take effect at once, exactly when the old direct calls did: snap, throw (a receiver, or a spot x,y), juke, bullet, keep (READ OPTION), fake (fake field goal),
   gap/gapStep (the run gap), call (a kick or try choice), kick (the kick drag), kickAim (the RUSH meter starts), skip (a banner with recap lines), timeout. */
const INP={steer:ctrl,
 snap:k=>G&&G.dfo?false:snap(k),snapTo:ri=>{if(G&&G.dfo)return;snap('pass');if(G.mode==='live'&&G.play&&ri>=0)G.play.qt=ri},   /* snapTo: a tap on a receiver snaps a pass and throws to him as soon as the QB can (v3.46) */
throw:(a,b)=>typeof a==='number'?throwAt(a,b):throwTo(a),juke:()=>juke(),bullet:()=>toggleBullet(),keep:()=>optTap(),fake:()=>fakeKeep(),
 gap:i=>gapTap(i),gapStep:d=>gapStep(d),
 call:c=>c==='kneel'?kneelSnap():(c==='deep'||c==='onside')?(G&&G.mode==='kickoff'?(c==='deep'?kickDeep():kickOnside()):false):(c==='xp'||c==='two')?(G&&G.mode==='patchoice'?(c==='xp'?startKickAim('xp'):goForTwo()):false):doKick(c),   /* v4.58 (shake-out #154): a kickoff choice only at the kickoff, a try choice only at the try (doKick already needs the pre-snap); INP.snap does nothing in DEFENSE ONLY */
 kick:(dx,dy)=>kickFire(dx,dy),kickAim:()=>{if(G&&G.ka)G.ka.rt=0},skip:()=>{if(G&&G.bn)G.bn.left=0},timeout:()=>engTimeout(),motion:()=>motTap(),
 qbMove:(mx,my,aim)=>qsMove(mx,my,aim),qbJuke:(dx,dy)=>qsJuke(dx,dy)};   /* v4.94 (#209): the QB scramble (qs.js): the move finger / arrows / left stick as a field direction, and a flick / Space / RT juke */   /* v4.48: MOTION (mo.js; key M / the button) */
/* v3.90 stage 3: TIMEOUTS, the game half (was in p4.js). toLeft = mine left now (0 when they can't be used), toTl = seconds left in this half. engTimeout = call one before a snap:
   the run-off after my last play is given back. The screen's own guard (no sheet or screen up) is doTimeout in p4.js, which calls this. */
const toLeft=()=>G&&G.to&&!G.ot&&!G.online&&!OL.on&&toIsOn()?G.to.me:0;
const toTl=()=>{const h=G.qLen*2;return G.clock-(G.half||G.clock<=h?0:h)}; /* seconds left in this half */
function engTimeout(){if(!G||G.dfo||G.mode!=='presnap'||G.pat||!(toLeft()>0)||!(G.clock>0))return false;
 G.to.me--;if(G.roP>0)G.roP=0;else if(G.ro>0)G.clock=Math.min(G.qLen*4,G.clock+G.ro);G.ro=0;   /* v3.60: a visible run-off stops where it is */
 return true}
/* v3.93 stage 4: THE GAME'S RANDOM STREAM. Every roll of the play code (p2, p3, df, dfo) is grn(): the next number 0..1 of G.rs, a mulberry32 state kept as a plain integer in G,
   so a saved game resumes the same stream and a seed replays a whole game. G.rs is seeded when a game is made (startGame, dfoStart) from Math.random (rngSeed).
   No game, or a game without rs (an online game's copy, an old saved game): Math.random, as before. Menus, looks, names and the online room code keep Math.random. */
function grn(){if(!G||typeof G.rs!=='number')return Math.random();const a=G.rs=(G.rs+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
const rngSeed=()=>(Math.random()*4294967296)>>>0;
/* the game-stream twins of p1.js rnd(a,b) and ri(a,b) (a number in [a,b), a whole number a..b), for the play code */
const grnd=(a,b)=>a+grn()*(b-a),gri=(a,b)=>Math.floor(grnd(a,b+1));
/* v3.92 stage 3: RAIN (was in p4.js): the weather setting (hp.js flWxGet: 0 off, 1 always, else a 1-in-4 roll once per game). Rain makes the wind stronger (p3.js windNew) and is drawn by p4.js (WXG.tint). */
const WXG={g:null,r:false,n:0,tint:''};
function wxRoll(seed){let h=Math.imul((seed|0)^0x9e3779b9,0x85ebca6b);h^=h>>>13;h=Math.imul(h,0xc2b2ae35);h^=h>>>16;return(h>>>0)%4===0}
function wxRain(){const m=flWxGet();if(m===0||m===3||!G)return false;   /* v4.22: SNOW (3) is looks only: no wind change */if(m===1)return true;
 if(WXG.g!==G){WXG.g=G;WXG.r=wxRoll(typeof G.rs==='number'?(G.rs^0x5bd1e995):(Date.now()^Math.imul(++WXG.n,2654435761))|0)}   /* v3.93: from the game's stream when it has one (a seed replays the weather too), else the clock */return WXG.r}
