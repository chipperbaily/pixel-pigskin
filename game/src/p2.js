
/* ---------- game setup ---------- */
const cam={x:0},ctrl={dir:0,ptr:false,ty:20};
let fx=[];
/* v4.43 (#103): pop() moved to fx-listen.js (screen side); the engine emits events instead */
function mk(k,x,y,ex){return Object.assign({k,x,y,x0:x,y0:y,vx:0,vy:0,stun:0,cool:0,wait:0,inv:0,stumble:0,ph:grn()*2},ex)}
const RRT=()=>G&&G.dfo?G.dfo.r:S.r; /* v2.58: the ratings of the team with the ball (the opponent's in DEFENSE ONLY) */
/* ONE WRITTEN LIST of what other files do around a step, instead of each file replacing the function (#556 step 2, #595). before(c) runs from top to bottom, after(c) from
   bottom to top, done(c) as after, also when the step failed; c is one object for this time. A name that isn't on the list, or comes twice, is an error at once.
   The lists: GSTART here (a game starts), RKRES in rk.js (a ranked result), FSYNC in fd.js (the friends sync), ENDSHOW in scr.js (the final screen). Nobody replaces startGame, rkApply, fdSync or endGameShow. */
function partList(names){const P={},run=(k,c,up)=>{for(const n of up?names.slice().reverse():names){const p=P[n];if(p&&p[k])p[k](c)}};
 return{add(n,p){if(!names.includes(n)||P[n])throw new Error('partList: '+n);P[n]=p},before(c){run('before',c)},after(c){run('after',c,1)},done(c){run('done',c,1)}}}
const GSTART=partList(['hom',      /* hom.js   after, last of all: whose player stands on HOME */
 'quick',   /* qpx.js   ONE DRIVE and COACH ONLY, from SCRIMMAGE's EXH; arms 'drive' */
 'drive',    /* od.js    ONE DRIVE's situation; marks the game */
 'daily',    /* dl.js    the DAILY's ratings, level and rival; marks the game */
 'season',   /* sea.js   the season a ranked game counts for */
 'rival',    /* rkc.js   the ranked rival's name and colours: before 'myteam', which checks the jerseys */
 'myteam',   /* rt.js    MY TEAM: RANKED, DAILY and SCRIMMAGE */
 'foe',      /* gsp.js   the uniform picked for the opponent, for this game */
 'knockout', /* kop.js   KNOCKOUT's rival, level, length and coin toss; marks the game */
 'ranked',   /* rk.js    the ranked ratings, level and coin toss; marks the game */
 'tell',     /* n3.js    after: says once why a game is on PIXEL */
 'fresh',    /* penew.js nothing of the last STADIUM game is left */
 'film']);    /* rec.js   after, first of all: the recorder starts */
const onGameStart=(name,part)=>GSTART.add(name,part);
function startGame(){const c={};GSTART.before(c);startGameCore();GSTART.after(c)}
function startGameCore(){
 gsClear(); /* v1.77: a new game replaces any saved one */
 const ex=EXH;EXH=null;const o=ex?ex.o:nextOpp(),home=ex?ex.home:homeOf(o);
 G={opp:o,oc:o.col||COLORS[o.ci],label:typeof RKD!=='undefined'&&RKD.arm?'RANKED':ex?'SCRIMMAGE':nextLabel(),exh:!!ex,home,qLen:S.qLen,clock:S.qLen*4,me:0,op:0,los:25,down:1,fd:35,mode:'banner',ot:false,play:null,bn:null,kick:null,t:0,poss:'me',
  st:{att:0,comp:0,pyd:0,ryd:0,to:0,ints:0,sacks:0,fdn:0,ptd:0,rtd:0,xp:[0,0],fg:[0,0],tp:[0,0]},r2:r2new(),qs:{me:[0,0,0,0,0],op:[0,0,0,0,0]},pl:{},ost:{dr:0,pl:0,yd:0,td:0,fg:0,to:0,pt:0},half:false,first:(ex&&(ex.first==='me'||ex.first==='opp'))?ex.first:ex?'me':Math.random()<.5?'me':'opp',bp:{x:25,y:20,z:0},to:{me:3,op:3},ro:0,rs:rngSeed()}; /* v3.93: rs = the game's random stream (eng.js grn), seeded here */ /* v5.29 (owner): a league's first game is a coin toss too (it always gave you the ball); only an exhibition with no set side (SCRIMMAGE) gives you the ball. */ /* v1.48: coin toss, random who gets the ball first. v2.40: ex.first is set by REMATCH (the other team gets the opening kick); to = timeouts left this half, ro = seconds the last play's run-off took (a timeout gives them back) */
 {const ps=persTake(ex);if(ps)G.psty=ps}
 if(ex?ex.eng==='new':typeof lgEngGame==='function'&&lgEngGame())G.eng='new';   /* v5.80 (#439): or the league's engine (n3l.js) */
 try{dsStart()}catch(e){quiet('p2:startGame',e)}   /* v4.12: the opponent's defensive style (league: by team) and, in an exhibition, the scouting line (scout.js) */
 try{fgStart()}catch(e){quiet('p2:startGame',e)}try{hlClear()}catch(e){quiet('p2:startGame',e)}try{usgStart()}catch(e){quiet('p2:startGame',e)}try{pdaStart()}catch(e){quiet('p2:startGame',e)}   /* v3.49: last game's highlights go. v3.48: is this game's play data collected (pda.js) */   /* v3.40: the first league game plays a little easier */ /* v2.41: the opponent's personality for this game, if one was picked */
 G.wind=OL.on?{c:0,a:0}:windNew(); /* v3.27: the game's wind, set once at kickoff (see kMake in p3.js) */
 {const dv=drvOn();G.drv=dv?1:0;if(dv)G.dseed=drvSeedNew()} /* v2.41: the game keeps the mode it starts in. v2.29: ONE game seed for the new opponent drives, drawn only when the switch is on (OFF draws nothing, so the random stream stays as in v2.28) */
 if(S.lg){const _t=S.lg.teams[S.lg.me];S.uni=lgUni(_t)||defaultUni(_t.col)}else if(!S.uni)S.uni=defaultUni(myC());G.opp.uni=G.opp.uni||defaultUni(G.oc,true);unisSet();
 FLIP=driveL(); /* v1.54: drive left is the default */show(null);formation();cam.x=camTarget();
 PS.openG=G.first==='opp'?G:null; /* v2.20: the park shot before the opening kickoff (p4.js); a game that starts on defense does not get a second one at its first opponent drive */
 if(SIT_GO){const f=SIT_GO;SIT_GO=null;sitApply(G,f);formation();cam.x=camTarget();PS.openG=null;const sp=sitStartSpot(f);   /* v3.74 START FROM A SITUATION (developer, exhibition only) */
  showBanner(typeof TRN!=='undefined'&&TRN.on?'PRACTICE':'SITUATION',typeof TRN!=='undefined'&&TRN.on?trnSub():(f.ot?'TIED AT THE END OF THE 4TH':(f.q===5?'OT':'Q'+f.q)+' '+sitClk(f.t)+' · '+f.me+'-'+f.op),.9,()=>{if(sp.k==='ot'){G.clock=0;timeUp()}else if(sp.k==='me')setPresnap();else oppPossession(sp.start)},null,true);return}
 parkRun(()=>{const wind=Math.abs(G.wind.a)>=2&&!OL.on?'WIND: '+(G.wind.a>0?'AT YOUR BACK':'IN YOUR FACE')+' THIS QUARTER':'';
  const toss=()=>G.first==='me'?showBanner('COIN TOSS','YOU RECEIVE THE OPENING KICK',1.4,()=>showBanner('YOUR BALL','OWN 25',.9,setPresnap,null,true),'#ffd400'):showBanner('COIN TOSS',o.name+' RECEIVE THE OPENING KICK',1.8,()=>oppPossession(25),G.oc.c);
  if(typeof RKD!=='undefined'&&RKD.arm&&!G.rk)G.rk=RKD.arm;
  if(G.rk&&typeof seaCard==='function'&&seaCard(wind,()=>G.first==='me'?setPresnap():oppPossession(25))){gsWrite({k:G.first==='me'?'me':'opp',x:25});return}   /* v5.69 (#430): the season's title card in a ranked game */
  if(typeof pgsWant==='function'&&pgsWant()){gsWrite({k:G.first==='me'?'me':'opp',x:25});   /* v4.29 (bulletin #77): ONE sequence: the run-out carries the week line, the toss scene ends with its result, then the kickoff (no WEEK or COIN TOSS banners) */
   return pgsRun(toss,{cap:G.label+' · '+(home===false?'AT ':'VS ')+o.name,res:G.first==='me'?'YOU RECEIVE THE OPENING KICK':o.name+' RECEIVE THE OPENING KICK',go:()=>{if(wind)showBanner('KICKOFF',wind,1.1,G.first==='me'?setPresnap:()=>oppPossession(25),null,true);else if(G.first==='me')setPresnap();else oppPossession(25)}})}
  showBanner(G.label+' · '+siteTxt(home),(home===false?'AT ':'VS ')+o.name+(typeof nightOn==='function'&&nightOn()?'\nUNDER THE LIGHTS':'')+(wind?'\n'+wind:''),1.6,()=>{gsWrite({k:G.first==='me'?'me':'opp',x:25}); /* v2.46: a game left before the first snap can be resumed */
  return toss()},null,true)})}
/* v2.02: the pre-snap line alignment in one table (yards from the line of scrimmage, field y 0-40), read by formation() and by the defense cards (dc.js). Same numbers as before. */
const OL_SP=1.75,OL_K=OL_SP/3,DL_K=.70;   /* v4.35 (Bots #88 / #89, tight line): RBK.inR 1.6 -> 0.93 (1.6 x OL_K, the same share of a gap); RSH.trav .93 -> .60 (the block points are closer); DL_K: the DL lines up a bit wider than the OL */   /* v4.29 (owner, Dec 13 playtest): the line is tighter, about 7 yd tackle to tackle (was 12, 3 yd splits); the defensive line squeezes in by the same OL_K (df.js alignDef) so its techniques stay on the same blockers */
const FM={ol:[-2,-1,0,1,2].map(k=>20+k*OL_SP),olx:-1,qb:[-5,20],dl:[12,18,22,28],dlx:1.3,rc:[[-1,5],[-1,35],[-1.2,28],[-5,15.5],[-1,11]]};
/* v3.06: HASH STARTS. A play starts from the left hash, the right hash or the middle: G.bd (yards, -HASH_Y..+HASH_Y, 0 = the middle) is how far the ball and the whole offense sit from y 20. The ball comes in to the hash after a play that ends in bounds (hashBd, p3.js endPlay); every other start (kickoff, kick or punt, a score, a turnover, a new half, overtime, the try) is bd 0. HASHSTART false (window.__pp.setHash(false)) plays every snap in the middle as before v3.06; no random draw is used either way. BD() is what formation(), the defense (df.js) and the receivers (pc.js setRoutes) add to every y. */
/* v5.39 (#317, owner: '40 field needs hash as 45 ft from sideline'): HASH_Y = how far each hash is from the middle of the 40-yard field. 5 = 15 yd (45 ft) from each sideline, at y 15 and 25 (was 6: y 14 and 26). Read everywhere a hash is placed or clamped: hashBd/BD here, engState/engLoad (eng.js), the painted marks (p4-play.js), the defense card (dc.js) and the turf wear (p4-draw.js). Old saves and rooms holding 5.5 or 6 just clamp to 5. (The wind clamps in p3.js are not hashes.) */
const HASH_Y=5;
let HASHSTART=true;const hashBd=y=>HASHSTART&&isFinite(y)?clamp(Math.round((y-20)*2)/2,-HASH_Y,HASH_Y):0,BD=()=>HASHSTART&&G&&isFinite(G.bd)?clamp(+G.bd,-HASH_Y,HASH_Y):0;
function formation(){try{ckReset()}catch(e){quiet('p2:formation',e)}G.mot=null;G.motUsed=null;   /* v4.09: a CHECK lasts one down; v4.48: so does a MOTION */

 const l=G.los,cl=x=>Math.min(x,109),bd=BD();G.hold=false;G.fake=null;
 G.ol=FM.ol.map(y=>mk('OL',l+FM.olx,y+bd));
 G.qb=mk('QB',l+FM.qb[0],FM.qb[1]+bd);
 G.recs=[mk('WR',l+FM.rc[0][0],FM.rc[0][1],{n:1,nm:S.names.wr[0]}),mk('WR',l+FM.rc[1][0],FM.rc[1][1],{n:2,nm:S.names.wr[1]}),mk('WR',l+FM.rc[2][0],FM.rc[2][1],{n:3,nm:S.names.wr[2]}),mk('RB',l+FM.rc[3][0],FM.rc[3][1],{n:4,nm:S.names.rb}),mk('TE',l+FM.rc[4][0],FM.rc[4][1],{n:5,nm:S.names.te||(S.names.te=nmMore())})];
 setRoutes();
 G.dl=FM.dl.map(y=>mk('DL',cl(l+FM.dlx),y+bd));
 G.lb=[11,20,26].map(y=>mk('LB',cl(l+4.5),y+bd));
 G.db=[mk('DB',cl(l+6),6+bd),mk('DB',cl(l+6),34+bd),mk('DB',cl(l+6),30+bd),mk('DB',cl(l+14),20+bd)];
 {const a=G.dfo?'op':'me',b=G.dfo?'me':'op';G.ol.forEach((e,i)=>dress(e,a,i));dress(G.qb,a,0);G.recs.forEach((e,i)=>dress(e,a,i));[G.dl,G.lb,G.db].forEach(x=>x.forEach((e,i)=>dress(e,b,i)))} /* v2.58: DEFENSE ONLY swaps the uniforms */
 G.defs=[...G.dl,...G.lb,...G.db];G.play=null;G.bp={x:l,y:20+bd,z:0};G.def=pickDef();if(G.eng)G.def=penDef(G.def);G.look=pickLook(G.def);try{chPick()}catch(e){quiet('p2:formation',e)}try{tlPick()}catch(e){quiet('p2:formation',e)}try{clPick()}catch(e){quiet('p2:formation',e)}try{dbPick()}catch(e){quiet('p2:formation',e)}alignDef()}   /* v4.11: tlPick = the blitz tell or bluff (tl.js) */
const fgDist=()=>117-G.los;
/* v3.27: fgPct is gone; kMake (p3.js) is the one make function */
function setPresnap(){if(halfDue())return showHalf(secondHalf);if(OL.on&&!OL.go)return olSnap();if(G.pnx&&G.pnx.los===G.los&&G.pnx.down===G.down&&G.pnx.fd===G.fd)G.pnx=null;else{if(G.pnx)G.pnx=null;callInit();formation()}G.mode='presnap';   /* v5.60 (#400): a NEW game may have done callInit + formation already, at the whistle (penNextSetup): the same work, the same draws, only sooner */G.poss='me';updCtl();gsWrite();if(G.trn)try{trnArm()}catch(e){quiet('p2:setPresnap',e)}}   /* v4.13: TRAINING ROOM forces the defense and the play (trn.js) */
/* v1.50: with 30 seconds or less left in a half, or in the game, you can kick a field goal on any down (v2.62: the kick takes 5 seconds, it no longer ends the half or game by itself) */
function lateKick(){if(!G||G.ot)return null;const h=G.qLen*2;if(!G.half&&G.clock>h&&G.clock-h<=30)return'half';if(G.half&&G.clock>0&&G.clock<=30)return'end';return null}
function updCtl(){ /* v2.06: the old button row is gone; what is left is the work that happens when a moment changes. The DOM banner and the corner button follow the game state every frame (ghUpdate in p4.js). */
 const pre=G.mode==='presnap';
 if(!pre&&!GPZ.on){hpClose();xpClose()}
 if(!(pre||G.mode==='patchoice'||G.mode==='kickoff'))gpClose();
 try{if(OL.on)olBarSync()}catch(e){quiet('p2:updCtl',e)}}
let BN_PRE=0; /* v1.60: seconds to wait before a banner is shown, so a tackle or sack can be seen first */
function showBanner(t,sub,secs,fn,col,tc){G.mode='banner';
 let dl=null,bnx=false;if(RC_SHOW){RC_SHOW=false;if(G.recap&&engEmit('RECAP',{rc:G.recap,t,sub,col})===true)bnx=true;   /* v5.36: online (ol.js olRecapEv) packs it for the room */
 if(G.recap&&(dtIsOn()||OL.force)){OL.force=false;dl=rcLines(G.recap);if(dl.length)secs+=Math.min(1.5,.5*dl.length);else dl=null}} /* v1.98 PLAY RECAP: detail lines under the usual banner, only with PLAY DETAIL ON; up to 1.5 s more */
 G.bn={t,sub,left:secs,fn,col,pre:BN_PRE,dl,tc:!!tc,a:0};BN_PRE=0;updCtl();if(bnx)lkBN(G.bn);engEmit('BANNER',{t,tc:!!tc})}   /* v4.45: BANNER event (mq.js holds the top area) */ /* t2: the watching phone gets the same banner at the same moment */

/* ---------- snap ---------- */
function mkRoute(r,i){
 const side=r.y<20?-1:1,D=grnd(6,18);
 const t=pick(i===3?['flat','curl','out']:i===2?['go','out','in','curl','post','slant']:['go','curl','post','slant','in','go']);
 const C=(a,b)=>clamp(b,2,38);let pts=[],cont=true,x=r.x,y=r.y;
 const add=(dx,dy)=>{x+=dx;y=clamp(y+dy,2,38);pts.push({x,y})};
 if(t==='go')add(D+16,0);
 else if(t==='out'){add(D,0);add(0,side*8)}
 else if(t==='in'){add(D,0);add(0,-side*12)}
 else if(t==='curl'){add(D,0);add(-3.5,-side*1.5);cont=false}
 else if(t==='post'){add(D*.7,0);add(14,-side*7)}
 else if(t==='slant'){add(2,0);add(14,-side*8)}
 else{add(1,0);add(1,side*12)}
 r.path=pts;r.cont=cont;r.pi=0;r.route=t}
/* ---------- v3.20 RUN PLAYS AND PLAY ACTION (owner, Dec 10: "add some more run plays... maybe a draw play?") ----------
   A RUN play (library field run:{k,c,h}) is snapped with the RUN box on its carrier (G.rn, set by setRoutes: k, c, the hole already mirrored by FLIP, in game yards). The ball carrier starts toward the hole and follows it (runAuto) until the player steers or jukes (p.rn.own), then runnerStep is exactly as it always was.
   DIVE: the old run with a hole (the .3 s handoff wait stays). TOSS: no wait, the RB starts from a stand (TOSS_UP). DRAW: for DRAW_T the snap is a pass (dropback, assignDef, rushers, the sack clock, no throw, no pass attempt; the RB counts in protT); at DRAW_T the RB gets the ball; the rushers and the coverage keep their pass play for DRAW_REACT more, then everyone pursues. JET SWEEP: WR3 sprints at JET_SPD x his speed toward the QB, gets the ball at JET_T, and goes for the far hole. Blockers (route 'block') walk to the nearest defender and hold him BLK_HOLD seconds (blockStep). blockFree and protT are pass-only: a run snap never reaches them (the pass branch is skipped), and a DRAW skips blockFree so the linebacker stays on the RB.
   PLAY ACTION (pa:1): for PA_T no throw; the RB steps up and blocks; every linebacker, and any defensive back from the 3rd slot on who lines up within PA_NEAR yards of the line, steps toward the line for PA_FREEZE s (x PA_MORE after PA_RUNS or more of my runs this game, x PA_LESS after none; G.nrun counts my run snaps) instead of dropping or covering. Rushers are not touched. No random numbers except the blocks' hold time (run plays only). */
const TOSS_UP=.6,   /* #749: the back on a TOSS or STRETCH starts from a stand and is at full speed after TOSS_UP s (he was at once); so blocks on outside runs hold as long as any other (RBK.outH 1, was .7) */
 DRAW_T=.7,DRAW_REACT=.45,DRAW_HOLD=1.2,DRAW_REACT_B=.3,DRAW_HOLD_B=1.0,JET_SPD=1.05,JET_T=.35,RUN_PAUSE=.3,HOLE_NEAR=.7,BLK_HOLD=1.3,BLK_ENGAGE=1.0,RUN_PULL=.4,RUN_PULLR=7,PA_T=.4,PA_FREEZE=.6,PA_NEAR=8,PA_MORE=1.2,PA_LESS=.5,PA_RUNS=3,PA_STEP=2.4;
const unit=(dx,dy)=>{const d=Math.hypot(dx,dy)||1e-6;return[dx/d,dy/d]};
/* RUN BLOCKING (owner, Dec 11).
   runBlocks:
   - The 5 linemen take the box defenders (within RBK.box yards of the line and RBK.wide of the ball), defensive linemen first (RBK.dlp makes a lineman prefer them).
   - Each lineman takes only a defender within RBK.reach yards sideways of him; a spare lineman climbs to a linebacker.
   - On an OUTSIDE run (hole more than RBK.outY from the ball) the linemen block only the defensive line.
   - Then every receiver or back on a block route takes the nearest defender nobody has (the old rule).
   - The defender you steer (DEFENSE ONLY) is never blocked.
   blockStep:
   - A blocker walks to his man (a lineman at RBK.cl yd/s) and locks up within BLK_ENGAGE + RBK.eng.
   - Each block holds RBK.hold + (OL - their DEF) x RBK.olk +/- RBK.sp seconds, then:
     x RBK.inh if the defender is lined up within RBK.inR of the hole,
     x RBK.outH on an outside run,
     x RBK.lbH if he is not a defensive lineman.
   - While the block holds, the pair drifts AWAY from the hole (RBK.pushY yd/s, at most RBK.capY; none on an outside run) and back (RBK.pushX yd/s, at most RBK.capX): the lane opens.
   - When the block is lost, the defender is free after RBK.rec s. A blocked defender cannot tackle or chase (blkd, as before).
   Measured by the Bots chat on v3.65: claude/pixel-pigskin-prompt-run-blocking.md */
/* v5.25 RUN GAME (owner: 'yes, do the run game fixes'; claude/pixel-pigskin-run-game-findings-dec18.md): runs averaged about 3.2 yd at every level with almost no 10+ runs, because the run blocks let go fast (hold 1.7 s) and the back (8 + .3 x rating) was slower than every defender. RB_BASE 8 -> 8.5 (the back, the draw back and the SINGLE WING tailback) and RBK.hold 1.7 -> 2.0. Bots, levels 3 and 7, run plays: 3.2 -> about 4.1 yd. GAME CHECK run lab: median 2.7 -> 4.4 a carry. (9 and 2.2 tested first: STRETCH went to 9.9 a carry, a flag.) */
const RB_BASE=8.5;
/* v6.61 (#846) sp .35 -> 1.9: every block held 1.65 to 2.35 s, so no run was ever stopped (DIVE for 1 yd or less on 3 in 100) and none broke. Now some are lost at once and some hold long */
const RBK={"hold":2.15,"olk":0.1,"sp":1.9,"inh":0.6,"inR":0.93,"box":6,"wide":11,"pushY":0.8,"capY":1,"pushX":0.6,"capX":1,"cl":7.5,"dlp":3,"reach":3.5,"outY":5,"outP":0,"outH":1,"eng":0.3,"rec":0.15,"lbH":0.5,"lbP":1};
function runBlocks(p,skip){
 const l=G.los,hy=p.rn&&p.rn.hole?p.rn.hole.y:(skip?skip.y:G.qb.y),me=G.dfo&&G.dfo.sel,taken=new Set(),done=new Set(),pr=[];p.blk=[];p.hy=hy;
 let pull=null;if(p.rn&&p.rn.k==='wing'){for(const r of[G.recs[3],G.recs[1]])if(r){done.add(r);p.blk.push({b:r,d:null,st:-1,t:0,hold:0,py:0,px:0,ph:0})}}   /* v4.08 SINGLE WING: the fullback and the blocking back lead through the hole (pwLead) */
 if(p.rn&&(p.rn.k==='power'||p.rn.k==='wing')){const gs=G.ol.slice().sort((a,b)=>a.y-b.y);const g=[gs[1],gs[3]];pull=Math.abs(g[0].y-hy)>Math.abs(g[1].y-hy)?g[0]:g[1];done.add(pull);p.blk.push({b:pull,d:null,st:-1,t:0,hold:0,py:0,px:0,ph:0})}   /* v3.77 POWER: the guard farther from the hole pulls */
 const wg=p.rn&&p.rn.k==='wing',cy=wg?(G.qb.y+hy)/2:G.qb.y,out=!wg&&Math.abs(hy-G.qb.y)>RBK.outY,box=G.defs.filter(d=>d!==me&&!(p.opt&&p.opt.end===d)&&d.x-l<=RBK.box&&Math.abs(d.y-cy)<=RBK.wide&&(!out||G.dl.includes(d)));p.rout=out;   /* v4.08: SINGLE WING is a power run with lead blockers, not an outside run: the line blocks the box between the tailback and the hole */
 for(const b of G.ol)for(const d of box)if(b!==pull&&!done.has(b)&&Math.abs(b.y-d.y)<=RBK.reach)pr.push([Math.abs(b.y-d.y)+.6*Math.abs(b.x-d.x)+(G.dl.includes(d)?0:RBK.dlp),b,d]);
 pr.sort((a,b)=>a[0]-b[0]);
 for(const[,b,d]of pr){if(done.has(b)||taken.has(d))continue;done.add(b);taken.add(d);p.blk.push({b,d,st:0,t:0,hold:0,py:0,px:0})}
 const bl=G.recs.filter(r=>r.route==='block'&&r!==skip),q=[];
 for(const b of bl)for(const d of G.defs)if(d!==me&&!(p.opt&&p.opt.end===d))q.push([Math.hypot(b.x-d.x,b.y-d.y),b,d]);
 q.sort((a,b)=>a[0]-b[0]);
 for(const[,b,d]of q){if(done.has(b)||taken.has(d))continue;done.add(b);taken.add(d);p.blk.push({b,d,st:0,t:0,hold:0,py:0,px:0});b.blk=1}}
/* POWER and QB SNEAK (owner, Dec 11; Bots chat claude/pixel-pigskin-prompt-power-sneak.md) */
const WING_SNAP=0,WING_HOLD=2;   /* v4.08: SINGLE WING: the snap goes straight back, so the tailback starts with POWER's pause; the wall at the hole (double teams, two leads, the puller) holds its blocks 2x as long (a guess: an auto-run tailback then gains about what DIVE does, POWER a bit more) */   /* v4.08: SINGLE WING: the snap travels 5 yd, so the tailback starts a moment later than POWER */
const PW={pz:.35,ps:9,lr:3,qbs:5.5,sx:1.6,scap:1.6,sh:1.3,ch:.3,s0:.02,sn:.08,so:.03};
function pwLead(p,k,dt){const b=k.b,l=G.los,hy=p.hy;   /* POWER: the backside guard pulls: a step back, across to the hole, then up through it; he blocks the first free defender he meets there */
 const tx=k.ph===1?l+1.5:l-1.2;if(k.ph!==1&&Math.abs(b.y-hy)<.8)k.ph=1;
 steer(b,tx,hy,PW.ps,40,dt);mv(b,dt);
 if(k.ph===1||Math.abs(b.y-hy)<2.5){let best=null,bd=PW.lr;for(const d of G.defs){if(d.blkd||p.blk.some(q=>q.d===d))continue;if(d.x<b.x-.5)continue;const dd=Math.hypot(d.x-b.x,d.y-b.y);if(dd<bd){bd=dd;best=d}}
  if(best){k.d=best;k.st=0;k.lead=1}}}
/* v3.77: the factor on the QB's speed on a SNEAK: he churns at PW.ch past the line, and stops at the line on a stuff (runAuto and the steered runner both use it) */
const pwQB=(r,p)=>p&&p.rn&&p.rn.k==='sneak'&&r===G.qb?(p.stuff&&r.x>G.los-.4?0:r.x>G.los+.5?PW.ch:1):1;
/* READ OPTION (owner, Dec 11; Bots chat claude/pixel-pigskin-prompt-read-option.md). The read end is the last man on the line on the far side from the RB's hole; nobody blocks him.
   During the mesh (OPT.mesh s) the RB rides toward the hole, the QB holds, and the end crashes at the RB (chance OPT.pc, +/- OPT.psl when the line slants toward / away from the RB) or stays home on the keep lane.
   At the end of the mesh: KEEP (the player tapped the QB) = the QB runs for the keep lane outside the end; otherwise the RB has it.
   A crashing end who got the keep is OPT.cw s late; a home end who got the give is OPT.sw s late; on a keep the linebackers bit on the fake (wait OPT.flow).
   The blockers hold OPT.oh longer (the unblocked end is one less man to block) and push straight ahead.
   v3.81: when the read end is the defender I steer (DEFENSE ONLY), optStep does not move him; the crash is decided at the end of the mesh from where he went (1.5+ yards toward the RB's side).
   The computer's offense (DEFENSE ONLY) reads too: optAI keeps on a crash with OPT_AI(level) right, gives on a stay with the same chance. */
const PA_MAN=0;   /* v4.29 */
const OPT={mesh:.55,qbs:9.8,pc:.5,psl:.3,crs:1.6,sts:.6,rbm:.5,kout:2.5,flow:1.4,   /* v4.29: qbs 9.2 -> 9.8, flow 1 -> 1.4 (tuning Dec 13) */ kx:4,cw:.8,sw:.3,cin:0,oh:1.5,mine:1.5};
const OPT_AI=lv=>clamp(lv<=5?.6+(lv-1)*.0375:.75+(lv-5)*.03,.6,.9);   /* 60% at level 1, 75% at 5, 90% at 10 */
function optInit(p,rb,rn){const l=G.los,s=Math.sign(rn.hole.y-G.qb.y)||1;
 let end=null;for(const d of G.defs){if(d.x-l>2.6||Math.abs(d.y-G.qb.y)>11)continue;if(Math.sign(d.y-G.qb.y)!==-s)continue;if(!end||Math.abs(d.y-G.qb.y)>Math.abs(end.y-G.qb.y))end=d}
 if(!end){p.opt=null;return}
 let pc=OPT.pc;if(G.slant)pc+=G.slant===s?OPT.psl:-OPT.psl;
 const mine=!!(G.dfo&&G.dfo.sel===end);
 p.opt={end,rb,s,crash:G.optForce!=null?!!G.optForce:grnd(0,1)<clamp(pc,.05,.95),done:false,mine,y0:end.y,kh:{x:l+OPT.kx,y:clamp(end.y-s*OPT.kout,1,39)}};end.blkd=1;p.pz=OPT.mesh;
 if(G.dfo)p.opt.ai=grnd(0,1)}
function optStep(p,dt){const o=p.opt,e=o.end,rb=o.rb;
 if(p.t<OPT.mesh){steer(rb,p.rn.hole.x,p.rn.hole.y,rb.spd*OPT.rbm,30,dt);mv(rb,dt);
  if(!o.mine){if(o.crash)steer(e,rb.x+1,rb.y+o.s*OPT.cin,e.spdFull*OPT.crs,30,dt);else steer(e,G.los+.5,o.kh.y+o.s*.5,e.spdFull*OPT.sts,30,dt);mv(e,dt)}
  return}
 o.done=true;e.blkd=0;e.wait=0;
 if(o.mine)o.crash=(e.y-o.y0)*o.s>=OPT.mine;   /* my end: crashed if he moved 1.5+ yards toward the RB's side */
 if(G.dfo){const lv=(()=>{try{return DIFF()}catch(x){return 5}})(),right=o.ai<OPT_AI(lv);o.tap=right?o.crash:!o.crash}   /* the computer's QB reads */
 try{if(HNB.opt){hnGet().opt++;hnPut()}HNB.opt=false}catch(x){quiet('p2:optStep',x)}
 const keep=!!o.tap;o.keep=keep;if(keep&&o.crash)e.wait=OPT.cw;if(!keep&&!o.crash)e.wait=OPT.sw;
 if(keep){const q=G.qb;q.spd=OPT.qbs;q.rating=5;q.jk=0;if(S.names&&S.names.qb)q.nm=S.names.qb;p.runner=q;G.lb.forEach(d=>{d.wait=Math.max(d.wait,OPT.flow)});p.rn=Object.assign({},p.rn,{hole:o.kh,stage:'hole',own:false,k:'keep'})}}
/* the tap during the mesh: a run with p.opt that is not done; true when it took */
function optTap(){const p=G&&G.play;if(!p||!p.opt||p.opt.done||G.dfo)return false;p.opt.tap=true;return true}
/* v5.25 PASS POCKET CAP: above rating 1000 a ranked opponent's defense rating goes up .5 per 100 (rk.js rkBoost). It still makes the defenders faster, surer tacklers and better at picks, but in the pass rush (protection time and the line's hold) it counts only up to PROT_RK_CAP over 5 (rating 1100), so the pocket stays about as long as at rating 1100. Other games (league ratings) are unchanged. */
const PROT_RK_CAP=.5;const protDef=o=>rkOf()?Math.min(o.def,5+PROT_RK_CAP):o.def;
/* #763: a man told to block on a SCREEN goes to his man at the snap and blocks him once the ball is caught (a pass blocker close to the QB has a rusher, rushInit) */
function scrBlocks(p){for(const r of G.recs)r.sbd=null;if(!(REC_CP&&REC_CP.scr))return;const has=new Set((p.rs||[]).map(k=>k.b)),tk=new Set(G.rush);p.blk=[];p.hy=-9;p.sb=1;
 const q=[];for(const b of G.recs)if(b.route==='block'&&!has.has(b))for(const d of G.defs)if(!tk.has(d))q.push([Math.hypot(b.x-d.x,b.y-d.y),b,d]);q.sort((a,b)=>a[0]-b[0]);
 for(const[,b,d]of q)if(!b.sbd&&!tk.has(d)){tk.add(d);b.sbd=d;p.blk.push({b,d,st:0,t:0,hold:0,py:0,px:0})}}
function blockStep(p,dt){
 const R=RRT(),o=G.opp,hy=p.hy!=null?p.hy:20;
 for(const k of p.blk){if(k.st===-1){pwLead(p,k,dt);if(k.st===-1)continue}const{b,d}=k;
  if(k.st===0){const dd=Math.hypot(b.x-d.x,b.y-d.y);
   if(dd<=BLK_ENGAGE+RBK.eng){k.st=1;const inH=Math.abs(d.y-hy)<RBK.inR;k.inH=inH;k.hold=clamp((RBK.hold+(R.ol-o.def)*RBK.olk+grnd(-RBK.sp,RBK.sp))*(inH?RBK.inh:1)*(p.rout?RBK.outH:1)*(p.rn&&p.rn.k==='wing'?WING_HOLD:p.sb?.4:1)*(G.dl.includes(d)?(d.slm||1):RBK.lbH)*(p.rn&&p.rn.k==='power'&&!k.lead?PW.sh:p.opt?OPT.oh:1),.3,2.6);k.lb=!G.dl.includes(d);k.side=d.y>=hy?1:-1;b.vx=b.vy=0;d.vx=d.vy=0;d.blkd=1;d.lock=1;d.ldir=-1;b.lock=1;b.ldir=1}
   else{steer(b,d.x-.6,d.y,G.ol.includes(b)?RBK.cl:Math.max(b.spd||8,6),40,dt);mv(b,dt)}}
  else if(k.st===1){k.t+=dt;
   const pk=(p.rout?RBK.outP:1)*(k.lb?RBK.lbP:1)*(p.rn&&(p.rn.k==='sneak'||p.opt)?0:1),dy=Math.min(RBK.pushY*pk*dt,RBK.capY*pk-k.py),dx=p.rn&&p.rn.k==='sneak'?Math.min(PW.sx*dt,PW.scap-k.px):Math.min(RBK.pushX*dt,RBK.capX-k.px);
   if(dy>0){k.py+=dy;d.y=clamp(d.y+k.side*dy,.5,39.5);b.y=clamp(b.y+k.side*dy,.5,39.5)}
   if(dx>0){k.px+=dx;d.x+=dx;b.x+=dx}
   if(k.t>=k.hold){k.st=2;d.blkd=0;d.lock=0;b.lock=0;d.wait=RBK.rec}}}}
function jetStep(p,dt){
 const r=p.jet,q=G.qb,l=G.los;q.x=l-4.5;
 if(p.t>=JET_T){p.phase='run';p.runner=r;r.jk=0;r.inv=0;r.rating=r.sr!=null?r.sr:RRT().wr;p.rn.stage='hole';return}
 const[ux,uy]=unit(q.x-r.x,q.y-r.y),S=r.spd*JET_SPD;
 r.vx+=(ux*S-r.vx)*Math.min(1,dt*8);r.vy+=(uy*S-r.vy)*Math.min(1,dt*18);const B=RUN_BOOST*dt;r.x+=r.vx*B;r.y=clamp(r.y+r.vy*B,.2,39.8);
 return jetAfter(p,dt)}
function jetAfter(p,dt){
 if(p.blk)blockStep(p,dt);
 for(const r of G.recs)if(r!==p.jet&&!r.blk)routeStep(r,dt);
 if(p.phase!=='run')for(const d of G.defs)if(!d.blkd)pursue(d,p.jet,dt)}
/* v3.23 (the DRAW fix, found by the Bots chat on v3.21: with no input the RB stood still until DRAW_REACT was over, then every block ended at once and the linemen 5 yards away tackled him 2.4 yards behind the line, -1.8 yards a snap). Now: (1) the RB runs from the handoff at once (the pass-play window below calls runnerStep for him); DRAW_REACT only delays the defenders (the linebackers and the coverage keep playing pass for it), never the runner. (2) At DRAW_REACT every rusher who is still locked up with his lineman (not yet free, already closed on him) stays locked: the pair becomes a normal run block (p.blk, blockStep) held DRAW_HOLD seconds (x2: blockStep ticks twice a frame on a run snap, as it does on DIVE and the others) plus the same line-versus-defense edge and the same random spread as every run block. Rushers who had already beaten their man, the linebackers and the coverage pursue from DRAW_REACT as before. The run stoppers (family B: bear and goal line) do not bite on the fake: DRAW_REACT_B and DRAW_HOLD_B, so DRAW loses to them. */
function drawRelease(p){const R=RRT(),o=G.opp,held=new Set(),heldO=new Set();p.blk=p.blk||[];
 if(p.rs)for(const r of p.rs){const d=r.d,b=r.b;if(d.free||p.t<r.ta)continue;
  held.add(d);heldO.add(b);p.blk.push({b,d,st:1,t:0,hold:2*clamp((G.def&&G.def.fam==='B'?DRAW_HOLD_B:DRAW_HOLD)+(R.ol-o.def)*.1+grnd(-.3,.3),.5,2.2)});d.blkd=1;d.lock=1;d.ldir=-1;b.lock=1;b.ldir=1;d.vx=d.vy=0}
 for(const d of G.defs)if(!held.has(d)){d.lock=0;d.free=false}
 G.ol.forEach(x=>{if(!heldO.has(x))x.lock=0})}
function drawHand(p){

 const rb=p.dr.rb,R=RRT(),h=p.rn.hole;p.dr.hand=p.t;p.dr.rt=G.def&&G.def.fam==='B'?DRAW_REACT_B:DRAW_REACT;p.type='run';p.phase='run';p.runner=rb;rb.spd=RB_BASE+R.rb*.3;rb.rating=R.rb;rb.jk=0;rb.inv=0;p.pz=0;p.rn.stage='hole';
 const[ux,uy]=unit(h.x-rb.x,h.y-rb.y);rb.vx=ux*rb.spd*.4;rb.vy=uy*rb.spd*.4;
 for(const d of G.defs){d.spd=d.spdFull;d.wait=0}}
const runUp=p=>p&&p.rn&&p.rn.k==='toss'?Math.min(1,.3+.7*p.t/TOSS_UP):1;   /* #749: also when the player steers him */
function runAuto(rn,r,dt){
 const S=r.spd*(r.stumble>0?.5:1)*runUp(G.play)*(rn.k==='sneak'?(G.play.stuff&&r.x>G.los-.4?0:r.x>G.los+.5?PW.ch:1):1),h=rn.hole;let vx,vy;
 if(rn.stage==='hole'){const dx=h.x-r.x,dy=h.y-r.y,d=Math.hypot(dx,dy);if(d<HOLE_NEAR||r.x>h.x+1)rn.stage='up'}
 if(rn.stage==='hole'){const[ux,uy]=unit(h.x-r.x,h.y-r.y);vx=ux*S;vy=uy*S}else{vx=S;vy=0}
 r.vx+=(vx-r.vx)*Math.min(1,dt*8);r.vy+=(vy-r.vy)*Math.min(1,dt*18);
 const B=RUN_BOOST*dt;r.x+=r.vx*B;r.y+=r.vy*B}
/* v3.62: the RB can take a handoff only when he is lined up in the BACKFIELD at the snap: 3.5 yards or more behind the line and within 6 yards of the ball sideways
   (his real spot, after hash starts and FLIP; custom plays too). Otherwise a pass play is pass-only. */
function rbBack(){try{const r=G&&G.recs&&G.recs[3],q=G&&G.qb;if(!r||!q)return false;return r.x<=G.los-3.5+1e-6&&Math.abs(r.y-q.y)<=6+1e-6}catch(e){return false}}
let DVF=null;   /* v3.62: a plain run asked for on a play with a wide RB (the computer, a bot): it runs DIVE instead */
function snap(type){
 if(!G||G.mode!=='presnap')return;
 if(motBusy())return;   /* v4.48: the snap waits until the motion man is set (mo.js) */
 if(OL.on&&OL.wd)return; /* t2: the offense is on the field early; the snap waits for the defense's pick */
 G.sn=1; /* v2.46: the first snap has happened (the banner's down slot says KICKOFF until then) */
 let rn=null,pa=false;   /* v3.20: the called play is a RUN play (it always snaps as a run, so a bot's snap('pass') on it runs it) or a play-action pass; DEFENSE ONLY's opponent can call a run play too (dfo.js) */
 {const cp=G.fake?null:callPlay();REC_CP=cp||null;if(cp&&cp.run){if(!G.rn||G.rn.name!==cp.name)setRoutes();rn=G.rn;type='run'}else if(!G.dfo&&cp&&cp.pa&&type==='pass')pa=true;G.rn=rn||null}
 if(type==='run'&&!rn&&!G.fake&&!rbBack()){const dv=NFLC.find(q=>q.name==='DIVE');if(dv){DVF=dv;try{setRoutes();try{alignDef()}catch(e){quiet('p2:snap',e)}rn=G.rn}finally{DVF=null}G.rn=rn||null;REC_CP=dv}}
 /* #846: RUN tapped on a pass play had no hole and no lead man (1 yd or less on 31 in 100): now it is DIVE's handoff from where the men stand, 2.5 yd to the back's side */
 if(type==='run'&&!rn&&!G.fake&&rbBack()){const rb=G.recs[3],hy=clamp(G.qb.y+(rb.y>G.qb.y+1?1:-1)*2.5,2,38);rn=G.rn={name:'RUN',k:'dive',c:3,hole:{x:G.los+1,y:hy},hy0:hy,g:null};rb.path=[{x:G.los+1,y:hy},{x:G.los+1+RUN_UP,y:hy}];rb.cont=true;rb.pi=0;rb.route='run'}   /* v3.62: never a handoff to a wide RB: DIVE instead (the only plain-run caller left is a bot or a test; the computer's own runs are run plays, dfo.js) */
 if(!G.dfo&&!G.fake){hnSnap(type);callSnap(type);try{tutMove(type==='run'?'run':'snap')}catch(e){quiet('p2:snap',e)}memAdd(type);if(type==='run')G.nrun=(G.nrun|0)+1}G.lh=null;
 /* v3.76 SLANT: who guesses the side this snap. DEFENSE ONLY: my chip (already in G.slant). Online: the defense phone's call (OL.sl). Otherwise the computer's defense reads my last runs (sl.js slantPick). */
 if(G.fake)G.slant=0;else if(G.dfo)G.slant=G.slant|0;else if(G.slantForce!=null)G.slant=G.slantForce|0;else if(OL.on)G.slant=OL.sl|0;else G.slant=0;   /* #834: the computer's line no longer guesses a side (slantPick): it changed nothing */
 if(!G.dfo&&rn&&rn.hole&&G.qb){(PC.rsd=PC.rsd||[]).push(slSide(rn.hole.y,G.qb.y));PC.rsd=PC.rsd.slice(-3)} /* v3.28: a fake field goal is not in the suggestions or the defense's play memory */ /* v2.56: remember this snap for the defense lean (df.js); the hint is gone at the snap */
 const R=RRT(),o=G.opp,l=G.los;
 const ro=RO(),wrB=i=>7.6+.34*ro.wr[i].spd,teB=7.6+.34*ro.te.spd,wrS=(wrB(0)+wrB(1)+wrB(2)+teB)/4,pm=G.pat?.9:1,dsp=(8+o.def*.34)*DEF_BOOST*dSpd();G.wrS=wrS; /* v1.46: wrS is the average speed of the four receivers */
 G.recs.forEach((r,i)=>{r.cat=i===3?R.rb:i===4?ro.te.cat:ro.wr[i].cat;r.sr=i===3?R.rb:i===4?ro.te.spd:ro.wr[i].spd}); /* v1.45: defenders are 10% slower on the two-point try */
 for(const d of G.defs){d.slm=1;d.sly=null;d.skill=grnd(.95,1.04);d.delay=grnd(.12,.38)*dReact();d.spdFull=dsp*d.skill*pm;d.spd=d.spdFull;d.blkd=0;d.burn=0;d.cu=null;d.chs=DSPD_ROLE[d.k]||1}
 dspdBurn();   /* v5.08 (owner, Dec 16): speeds by role + one burner DB, see dspdBurn */
 const dr=!!rn&&rn.k==='draw',asPass=type==='pass'||dr;   /* v3.20: a DRAW plays as a pass for DRAW_T */
 if(G.roP>0){G.clock=Math.max(0,G.clock-G.roP);G.roP=0}   /* v3.60: the rest of the run-off at the snap (the total per play is unchanged) */
 const p=G.play={type:asPass?'pass':type,t:0,phase:'back',thrown:false,tgt:null,ball:null,runner:null,T:0};G.ro=0;G.rev=null;G.recap=null;RC_SHOW=false;OL.rcPend=null;G.bullet=false;
 if(asPass){
  G.recs.forEach((r,i)=>{r.spd=(i===3?8+R.rb*.3:i===4?teB*.93:wrB(i))+grnd(-.35,.35)});
  for(const d of G.defs)d.spd=d.spdFull/DEF_BOOST*(DSPD_ROLE[d.k]||1)*COV_K;   /* #716: his OWN speed (rating, level, roll, position); COV_K: before the throw he reads and turns */ /* v1.90: slightly slower than the offense until the catch; v1.74: on a pass play every defender runs at exactly the receivers' speed until the catch (no skill roll, difficulty or two-point slowdown; a man defender uses his own receiver's speed below) */
  p.T=clamp(2.34+(R.ol-protDef(o))*.273+grnd(-.39,.39),1.56,5.07);   /* v5.25 (owner: 'make sure the pocket doesn't get too tight at higher levels'): protDef caps the ranked HALL OF FAME boost's part in the pass rush */
  p.Tz=p.T/clamp(2.34+(R.ol-protDef(o))*.273,1.56,5.07);
  const rb0=G.recs[3],rr0=rb0.route;if(dr)rb0.route='block';   /* v3.20: on a DRAW the RB counts as a blocker in protT during the fake */
  G.fake?fakeAssign():assignDef();try{motSnap()}catch(e){quiet('p2:snap',e)}
  if(CREL_ON&&!dr&&!G.fake&&G.poss==='me'&&!(REC_CP&&REC_CP.scr)){const rb=G.recs[3];if(rb&&!rb.hot&&rb.route!=='block'&&rb.route!=='screen'&&Math.abs(rb.y-G.qb.y)<=7&&G.rush.length>5+protBl().length){rb.route='block';rb.crel=1;rb.path=[];rb.pi=0;rb.cont=false}}   /* #738: he stays in only when there is a rusher for him (more of them than the other blockers), and then he has no route; else he runs it and his man stays with him; a back the player made HOT or who lines up wide (EMPTY) always goes. v4.62 (Bots #162): automatic RB check-release: before, he stayed when any LB / DB rushed; before protBl so protT counts him; no draw. v4.80 (Bots #180): never on a screen play (play.scr, pd.js): the screen's target runs his route */
  p.pbl=protBl();p.T*=protT()*dSack()*(G.home===true?1.05:G.home===false?.93:1);if(dr)rb0.route=rr0;
  if(G.slant){p.T+=SLANT.pass;G.dl.forEach(d=>{d.slm=1;d.sly=clamp(d.y+G.slant*SLANT.dy,.5,39.5)})}   /* v3.76: a slant is a run guess: the line has to recover against a pass */ /* v1.56: the crowd: a little more time at home, less on the road */
  qpSnap(p);rushInit(p);try{PIQ.rushFix(p)}catch(e){quiet('p2:rush',e)}scrBlocks(p);try{orsSnap(p)}catch(e){quiet('p2:snap',e)}try{robSnap(p)}catch(e){quiet('p2:snap',e)}try{dbSnap(p)}catch(e){quiet('p2:snap',e)}try{dmSnap(p)}catch(e){quiet('p2:snap',e)}   /* v4.10: the robber (rob.js) */   /* v4.09: automatic HOT vs the blitz (ors.js) */ /* v1.87: every rusher is paired with a lineman; the first one to win his block gets to the QB about p.T seconds in, on average */
  if(!dr)G.st.att++;   /* v3.20: a DRAW is not a pass attempt */
  if(dr){p.dr={rb:rb0,hand:0};p.rn=rn;rn.stage='hole';p.ci=3}
  if(pa){p.pa=1;const m=(G.nrun|0)>=PA_RUNS?PA_MORE:(G.nrun|0)===0?PA_LESS:1;p.fzT=PA_FREEZE*m;
   p.fz=new Set([...G.lb,...G.db.filter((d,i)=>i>=2&&d.x0-l<=PA_NEAR)].filter(d=>!G.rush.includes(d)))}   /* the freeze: every LB and a near safety that is not rushing */
 }else{
  const ci=rn?rn.c:3,rb=ci<0?G.qb:G.recs[ci];
  if(ci<0&&rn&&rn.k==='wing'){rb.nm=S.names.qb;rb.spd=RB_BASE+R.rb*.3;rb.rating=R.rb}   /* v4.08: SINGLE WING's tailback: the QB carries at a back's speed, no stuff roll */
  else if(ci<0){rb.nm=S.names.qb;rb.spd=PW.qbs;rb.rating=5;const na=G.defs.filter(d=>Math.abs(d.y-G.qb.y)<3.5&&d.x-G.los<4).length;p.na=na;p.stuff=grnd(0,1)<clamp(PW.s0+PW.sn*na+(G.opp.def-R.ol)*PW.so,.03,.45)}else if(rn&&ci===2){rb.spd=wrB(2);rb.rating=rb.sr}else{rb.spd=RB_BASE+R.rb*.3;rb.rating=R.rb}
  if(rn){p.rn=rn;rn.stage='hole';p.ci=ci;p.pz=rn.k==='toss'||rn.k==='sneak'?0:rn.k==='power'?PW.pz:rn.k==='wing'?PW.pz+WING_SNAP:RUN_PAUSE}
  if(rn&&rn.k==='jet'){p.jet=rb;p.phase='jet'}else{p.runner=rb;p.phase='run'}
  if(rn&&rn.k==='read')optInit(p,rb,rn);   /* v3.81 READ OPTION */
  rb.jk=0;
  G.recs.filter(r=>r!==rb).forEach(r=>{r.spd=wrS*.9;r.pi=0;if(!rn){r.path=[{x:r.x+40,y:r.y}];r.cont=true}});   /* v3.20: on a run play a receiver runs the route as drawn; a blocker has none */
  const D=G.def,hold=clamp(1.1+(R.ol-protDef(o))*.14+grnd(-.3,.5),.4,2.4);
  G.dl.forEach(d=>{d.wait=hold+grnd(-.15,.25)});G.lb.forEach(d=>{d.wait=d.delay+D.lbw});G.db.forEach(d=>{d.wait=d.delay+D.dbw});
  if(rn){   /* v3.20: the carrier starts toward the hole; blockers take the nearest defender; a DB near a receiver who runs a real route waits RUN_PULL longer */
   const h=rn.hole,[ux,uy]=unit(h.x-rb.x,h.y-rb.y),k=rn.k==='toss'?.3:rn.k==='jet'?JET_SPD:.5;rb.vx=ux*rb.spd*k;rb.vy=uy*rb.spd*k;
   /* SLANT (owner, Dec 11): the line steps toward G.slant. A run to the slant side meets a line that penetrates (blocks hold x SLANT.into);
      a run away from it finds the line slanted out of the play (x SLANT.away) and the linebackers a step late (+SLANT.lbw s). A run at the ball's y has no side. */
   {const sd=slSide(rn.hole.y,G.qb.y),into=G.slant&&sd===G.slant,away=G.slant&&sd===-G.slant;p.sli=into?1:away?-1:0;
    G.dl.forEach(d=>{d.slm=into?SLANT.into:away?SLANT.away:1;d.sly=G.slant?clamp(d.y+G.slant*SLANT.dy,.5,39.5):null});
    if(away)G.lb.forEach(d=>{d.wait+=SLANT.lbw})}
   runBlocks(p,rb);
   const rt=G.recs.filter(r=>r!==rb&&r.route!=='block'&&r.route!=='run');
   for(const d of G.db)if(rt.some(r=>Math.abs(r.y-d.y)<=RUN_PULLR))d.wait+=RUN_PULL}
  else runBlocks(p,rb);   /* v4.41 (#95, owner: "oline just stands there"): a handoff with no called run (RUN tapped on a pass play) gets run blocks too; the hole is the RB's lane (runBlocks falls back to his y); the DL wait is already set above */
 }
 engEmit('SNAP',{type});G.mode='live';updCtl();if(OL.on)lkSnapEv();try{pcsSnap(type)}catch(e){quiet('p2:snap',e)}try{usgSnapOwn()}catch(e){quiet('p2:snap',e)}try{usgSlant()}catch(e){quiet('p2:snap',e)}G.slant0=G.slant|0;G.slant=0;if(OL.on)OL.sl=0;peSnap(type)}   /* v5.41 (#331): the PLAY SETUP and the play engine's start (pe.js) */ /* v3.76: the slant never carries over */ /* v3.33: the game recorder (rec.js) only reads */

/* ---------- movement helpers ---------- */
function steer(e,tx,ty,max,acc,dt){
 const dx=tx-e.x,dy=ty-e.y,d=Math.hypot(dx,dy)||1e-6,sp=Math.min(max,d*6),a=acc*dt;
 e.vx+=clamp(dx/d*sp-e.vx,-a,a);e.vy+=clamp(dy/d*sp-e.vy,-a,a)}
const mv=(e,dt)=>{e.x+=e.vx*dt;e.y=clamp(e.y+e.vy*dt,.2,39.8)};
const EL_BACK=-9.6,RT_END=109.5,CREL_ON=true;   /* CREL_ON: the automatic RB check-release at the pass snap (v4.62) */   /* the end line is 110 */
function routeStep(r,dt){
 if(typeof orsStep==='function')orsStep(r,dt);   /* v4.09: sit in the hole, option reads (ors.js) */
 const pt=r.path[r.pi];
 if(pt){const tx=Math.min(pt.x,RT_IN),dx=tx-r.x,dy=pt.y-r.y,d=Math.hypot(dx,dy);   /* v4.58 (shake-out #154): a route stops 2 yd inside the end line (RT_IN, #706; it was on it), so near the goal line nobody runs out the back of the end zone */
  if(d<.6){r.pi++;if(!r.path[r.pi]&&r.dn==null)r.dn=Math.max(...r.path.map(a=>a.x));   /* #721: his own route is done, and how deep it went; what is added below or in ors.js is not his route any more */
   if(!r.path[r.pi]&&r.cont&&tx<RT_IN){const a=r.path[r.pi-1],b=r.path[r.pi-2]||{x:r.x0,y:r.y0};let ux=a.x-b.x,uy=a.y-b.y;const L=Math.hypot(ux,uy)||1;r.path.push({x:a.x+ux/L*60,y:clamp(a.y+uy/L*60,1,39)})}}
  else{const a=40*dt;r.vx+=clamp(dx/d*r.spd-r.vx,-a,a);r.vy+=clamp(dy/d*r.spd-r.vy,-a,a)}}
 else{r.vx*=.85;r.vy*=.85}
 mv(r,dt)}
let CU=1.05,CU_R=8;   /* v4.47 (#115): chasers catch up a little */
/* v5.08 (owner, Dec 16, from Henry's v5.05 games: three 75+ yd catch-and-runs where every chaser trailed straight behind at the runner's speed for 50 yards).
   SPEEDS BY ROLE: in the open field (the runner PUR_OPEN yd past the line) a chaser runs DSPD_ROLE x his speed (d.chs): linemen slower, linebackers a little slower,
   DBs a little quicker; at the line, in coverage and in the rush nothing changes. One DB each snap is the BURNER (the DB with the best roll of the day, d.burn=1): DSPD_BURN x more,
   fast enough to run a runner down from behind. No random draws are added (the burner is picked from the skill rolls already made).
   PURSUIT ANGLES: a chaser aims where he can meet the runner (the intercept point of a runner who keeps going, bent PUR_GOAL toward the goal line), at most PUR_TMAX s
   ahead, instead of trailing behind him; within PUR_NEAR yd he goes at the runner as before. A chaser who is not faster than the runner keeps the old short lead. */
let DSPD_ROLE={DL:.92,LB:.98,DB:1.02},DSPD_BURN=1.07,PUR_OPEN=2,PUR_GOAL=.3,PUR_TMAX=1.6,PUR_NEAR=2,PUR_ON=true;
function dspdBurn(){let b=null;for(const d of G.defs)if(d.k==='DB'&&(!b||d.skill>b.skill))b=d;if(b){b.chs*=DSPD_BURN;b.burn=1}}
function purAim(d,r,sp,dd,bh){
 const old=Math.min(dd/sp,bh?.7:1.2)*.85;
 if(!PUR_ON||dd<PUR_NEAR)return[r.x+r.vx*old,r.y+r.vy*old];
 {const w=PIQ.chase(d,r,sp);if(w)return w}
 const rs=Math.hypot(r.vx,r.vy),vx=r.vx*(1-PUR_GOAL)+rs*PUR_GOAL,vy=r.vy*(1-PUR_GOAL),rx=r.x-d.x,ry=r.y-d.y,a=vx*vx+vy*vy-sp*sp,b=2*(rx*vx+ry*vy),c=rx*rx+ry*ry;
 if(a>-.01)return[r.x+r.vx*old,r.y+r.vy*old];   /* not faster than the runner: the old chase */
 const t=Math.min(PUR_TMAX,(-b-Math.sqrt(Math.max(0,b*b-4*a*c)))/(2*a));
 return[r.x+vx*t,r.y+vy*t]}
/* v6.73 (#904): the ball is in the air: who can be at the spot in time runs there; who can't takes the angle on the man who catches it. Until then a late safety ran to the spot and ended up BESIDE the man, and the
   underneath men went on with their zone while the ball was in the air (claude/pixel-pigskin-cause-pixel-ball-in-the-air.md) */
function airAim(d,p,sp){const L=p.land,b=p.ball,tl=b?Math.max(0,b.dur-b.t):0,r=p.trks&&p.trks[0];if(!r||dst(d,L)<=sp*tl+1)return[L.x,L.y];
 const v=r.spd*RUN_BOOST;let t=tl;for(;t<tl+2.5;t+=.05){const x=L.x+v*(t-tl);if(Math.hypot(x-d.x,L.y-d.y)<=sp*tl+(d.spdFull||sp)*(t-tl)+1)break}
 return[Math.min(DF_IN,L.x+v*(t-tl)),L.y]}
function pursue(d,r,dt){
 if(d.cool>0)d.cool-=dt;
 if(d.stun>0){d.stun-=dt;d.vx*=.9;d.vy*=.9;mv(d,dt);return}
 if(d.wait>0){d.wait-=dt;steer(d,d.x+.5,d.y+clamp(r.y-d.y,-1,1)*2,2.2,15,dt);mv(d,dt);return}
 const dd=dst(d,r),bh=d.x<r.x-.5,sp=d.spd*(bh&&dd<CU_R?CU:1)*(r.x>(G.los||0)+PUR_OPEN?(d.chs||1):1);   /* v5.08: the role speed (chs, burner included) counts once the runner is PUR_OPEN yd past the line, in the open field */   /* v4.47 (Bots #115): a chaser behind the runner and within CU_R yd runs CU x; level or ahead, a fuller intercept point */
 const[ax,ay]=purAim(d,r,sp,dd,bh);steer(d,ax,ay,sp,32,dt);mv(d,dt)}   /* v5.08: the pursuit angle (purAim) */
/* v2.92: R2 = the extra numbers of the gameStats record (field r2), my hand-played offense only, counted at spots that already exist: the throw (hold time, deep attempts), the catch (deep completions), the end of a pass play (air yards, YAC, 20+ and 40+ plays, the longest) and a missed tackle. air = yards from the line to the catch spot, yac = the rest of the gain, so air + yac = the pass yards the game counts. G.r2 is saved with a mid-game snapshot (gs.js GS_PLAIN). */
const r2new=()=>({air:0,yac:0,da:0,dc:0,b20:0,b40:0,lg:0,mt:0,hs:0,hn:0});
const r2g=()=>G.r2||(G.r2=r2new());
function r2Comp(gain,ctx){const q=r2g(),ct=ctx!=null,air=ct?Math.round(ctx-G.los):0;q.air+=air;q.yac+=gain-air;   /* v5.41 (#331): ctx = the catch spot x from the PLAY RESULT (null: no catch), no longer read from the live play */
 if(ct){if(gain>=20)q.b20++;if(gain>=40)q.b40++;if(gain>q.lg)q.lg=gain}}
const TK={a:0,s:0}; /* tackle attempts and makes, for testing */
function tackled(r){
 if(r.inv>0)return false;
 const near=G.defs.filter(d=>d.stun<=0&&dst(d,r)<1.4).length;
 for(const d of G.defs)if(d.stun<=0&&d.cool<=0&&!d.blkd&&d.wait<=0){
  /* v1.45: a defender who has gotten behind the runner can dive and wrap him up from up to 1.9 yards away (a bit less sure than a head-on tackle); v1.60: better tacklers: longer reach, higher chance */
  const dd=dst(d,r),behind=d.x<r.x-.15,reach=behind?2.0:1.0;
  if(dd>=reach)continue;
  let pt=clamp(.83+(G.opp.def-5)*.045-(r.rating-5)*.03+(near-1)*.1,.3,.99); /* v2.99: base .77 to .83 (about 1 try in 6 missed at level 5 against an average runner, was about 1 in 4) */ /* v1.62: base .66 to .77 (the bot measured 60% of attempts made at .66, about 75% now) */
  if(dd>=.95)pt*=.88;
  if(r.jk>0)pt*=clamp(.7-(RRT().rb-5)*.03,.5,.8); /* v3.01: a juke lowers the tackle chance for .5 s (about 58% instead of 83% at level 5 against an average back); no stun, no untouchable time */
  if(G.play&&G.play.fcx===undefined)G.play.fcx=d.x;TK.a++;if(window.__TKA)window.__TKA(pt,d);if(grn()<pt){TK.s++;if(window.__TKS)window.__TKS();if(G.play)G.play.tk=d;tackleAnim(r,d);return true}   /* v3.93: the Bots' tackle hooks (__TKA, __TKS) are built in, since the roll is grn() now. bot13.js still patches the old text, kept here so its patch point stays found (it then changes only this comment): TK.a++;if(Math.random()<pt){TK.s++; */
  r2g().mt++;if(G.play)G.play.mst=(G.play.mst|0)+1;d.cool=1;d.stun=dd>=.95?.7:.45;r.stumble=dd>=.95?0:.4;d.miss=0;d.mdir=Math.sign(r.x-d.x)||1;if(dd<.95)engEmit('BROKEN_TACKLE',{mine:true,x:r.x,y:r.y})}
 return false}
/* v1.60: tackle poses. The runner falls away from the tackler, the tackler and anyone within 1.8 yards dive toward him; the poses run on the draw clock (drawP) */
function tackleAnim(r,d){
 r.fall=0;hitGo(r);r.fdir=Math.sign(r.x-d.x)||1;
 for(const e of G.defs)if(e===d||(dst(e,r)<1.8&&e.stun<=0)){e.dive=0;e.ddir=Math.sign(r.x-e.x)||r.fdir}}
function sackAnim(q){
 q.fall=0;hitGo(q);q.fdir=-1;let n=0;
 for(const d of G.rush){if(n++>3)break;d.dive=0;d.ddir=Math.sign(q.x-d.x)||-1}}
function juke(){
 if(!G||G.mode!=='live'||!G.play||!G.play.runner)return;
 const r=G.play.runner;if(r.jcd>0)return;r.jcd=1.1;engEmit('JUKE_TRY');
 let near=null;
 for(const d of G.defs){if(dst(d,r)<4&&d.stun<=0){if(!near||dst(d,r)<dst(near,r))near=d}}

 r.jk=.5;if(near)r.y=clamp(r.y+(r.y>=near.y?1.0:-1.0),.5,39.5); /* v3.01: no stun loop, no untouchable time; sidestep 1.0 yard */engEmit('JUKE',{x:r.x,y:r.y})}

/* ---------- live play ---------- */
/* ---------- v1.87 pass rush against the line. Each rusher is paired with a lineman and the two lock up (drawn leaning into each other, the lineman pushed back a little as the rusher wins).
   The longer the play lasts the better each rusher's chance to win: the chance of winning per second grows in step with the time (a Rayleigh clock), and the numbers are set so that the FIRST
   rusher to get through reaches the QB at the sack timer p.T on average (p.T already holds the O-line rating, defense rating, rusher count, difficulty and home or away).
   A rusher's win time is drawn once at the snap from that clock; the pressure bar shows the closest rusher's progress. ---------- */
/* v4.93 (#208, owner: 'the QB should move'): CALLED ROLLOUTS AND BOOTLEGS. A play can carry qp:{k:'roll'|'boot',s:+1|-1} (s = the side in field y, +1 toward y 40; FLIP mirrors it, pc.js flipPlay).
   ROLL: after the snap the QB runs from his spot to ROLL.depth yards behind the line and ROLL.wide yards outside the tackle on side s, arriving at ROLL.t s, then sets there.
   BOOT: the play-action fake first (BOOT.fake s, a BOOT.step-yard step toward the other side), then the same run to side s.
   The QB's spot is live (G.qb.x / y every frame, G.qb.mv while he is still moving), so a later free-scramble job can drive the same object. He never crosses the line.
   Throwing on the move: QMISS.run yards of extra scatter while he is moving, QMISS.cross when the throw goes back across his body (to the other side of him); none once he is set.
   The rush (rushInit): rushers on the far side win QRUSH.far s later; an edge rusher on the roll side (outside the tackle) QRUSH.edge s sooner. Free rushers already chase the QB's real spot (rushStep). */
const ROLL={depth:7,wide:8,t:1.6},BOOT={fake:.5,step:1,t:1.6,sold:.15},QMISS={run:.5,cross:1.2},QRUSH={far:.6,edge:-.4,edgeOut:.5,lead:.6};   /* edge: an edge rusher (outside the tackle by edgeOut) on the roll side is blocked like the others, but beats his man .4 s sooner (#795: he was left alone and free after .45 s, a number from when a free man braked at a moving QB; since #716 he always got there); lead: free rushers aim this far ahead of a moving QB */
/* #813: BOOTLEG's fake fools the men up front on the boot side, and it is worth what you have run before in this game (G.nrun, as PA_RUNS): no run yet = the end still beats his man half of QRUSH.edge sooner; 1 or 2 = no sooner than in the pocket; PA_RUNS or more = all of them BOOT.sold s later. */
function qpSnap(p){p.qp=null;p.sc=null;try{QS.mx=QS.my=0;QS.aim=false}catch(e){quiet('p2:qpSnap',e)}   /* v4.94: a new snap forgets the last scramble input (qs.js) */
 const qp=G.qp,q=G.qb;if(!qp||!q)return;const l=G.los,by=20+BD(),s=qp.s>0?1:-1,boot=qp.k==='boot',t0=boot?BOOT.fake:0;
 const fx=q.x0-.5,fy=boot?clamp(q.y0-s*BOOT.step,3,37):q.y0;
 p.qp={k:qp.k,s,by,t0,t1:t0+(boot?BOOT.t:ROLL.t),fx,fy,ex:l-ROLL.depth,ey:clamp(by+s*(2*OL_SP+ROLL.wide),3,37),x0:q.x0,y0:q.y0};
 const tk=by+s*2*OL_SP;p.qp.ids=G.recs.map((r,i)=>{const pa=r.path||[],e=pa[pa.length-1];return r.route!=='block'&&e&&Math.sign(e.y-by)===s?i:-1}).filter(i=>i>=0);p.qp.tk=tk}
function qpStep(p,q,dt){const Q=p.qp,t=p.t,ox=q.x,oy=q.y;
 if(t<Q.t0){const u=clamp(t/Q.t0,0,1);q.x=Q.x0+(Q.fx-Q.x0)*u;q.y=Q.y0+(Q.fy-Q.y0)*u}
 else{const u=clamp((t-Q.t0)/(Q.t1-Q.t0),0,1),e=u*u*(3-2*u),sx=Q.t0>0?Q.fx:Q.x0,sy=Q.t0>0?Q.fy:Q.y0;q.x=sx+(Q.ex-sx)*e;q.y=sy+(Q.ey-sy)*e}
 q.x=Math.min(q.x,G.los-1);q.mv=t<Q.t1;if(dt>0){q.vx=(q.x-ox)/dt;q.vy=(q.y-oy)/dt}}
const qpPath=pl=>{try{if(!pl||!pl.qp)return null;const s=pl.qp.s>0?1:-1,boot=pl.qp.k==='boot',y0=20,pts=[{x:FM.qb[0],y:y0}];if(boot)pts.push({x:FM.qb[0]-.5,y:y0-s*BOOT.step});pts.push({x:-ROLL.depth,y:y0+s*(2*OL_SP+ROLL.wide)});return pts}catch(e){return null}};   /* for the pre-snap dashed QB arrow (drawing): x yards from the line, y field y with the ball at 20 */
const RSH={eng:.25,floor:.38,trav:.60,push:1.5,cal:1,cap:2.2,lead:1.1}; /* eng = seconds to get to the lineman, floor = no block is lost sooner than this after the lock-up, trav = about how long the winner needs to reach the QB, cap = latest win as a multiple of p.T */
const BLZ={man:2,back:1.7};
function rushInit(p){
 const n=G.rush.length;G.ol.forEach(o=>{o.bx=o.x;o.by=o.y;o.lock=0;o.pb=0});
 if(!n){p.rs=null;return}
 const f=RSH.floor,by=G.qb?G.qb.y:20,pb=(p.pbl||[]).filter(o=>o.route==='block'),bl=[...G.ol,...pb],used=new Set(),L=[],un=[];
 for(const o of pb){o.bx=o.x;o.by=o.y;o.lock=0;o.pb=0}
 /* #732: one blocker, one rusher, from the inside out (a back or tight end takes one only after the linemen); who is left over is not blocked */
 for(const d of G.rush.slice().sort((a,b)=>Math.abs(a.y0-by)-Math.abs(b.y0-by))){let b=null,bd=99;for(const o of bl){if(used.has(o))continue;const q=Math.abs(o.by-d.y0)+(G.ol.includes(o)?0:20);if(q<bd){bd=q;b=o}}
  if(!b){un.push(d);continue}used.add(b);const dist=Math.hypot(d.x0-(b.bx+RSH.lead),d.y0-b.by);L.push({d,b,ta:Math.max(RSH.eng,dist/Math.max(6,d.spd||8))})}   /* ta: when he gets to his blocker */
 L.sort((a,b)=>a.d.y0-b.d.y0);
 /* the pace: each rusher's win time is ta + s * sqrt(-2 ln U) (never sooner than the floor), and s is solved so that the FIRST win comes (p.T - trav) seconds in on average */
 /* #823: a blitz is more than one more man. The pace s is set by FOUR men (the line, padded to four), so a man more makes the first win come sooner by himself; and who comes and who blocks him counts (NFL 2021, wins per snap, claude/pixel-pigskin-pc-pass-rush-nfl-dec23.md): a linebacker or back who blitzes BLZ.man times as often as a lineman, against a back or tight end BLZ.back times. Before, s was set by all who came: six men took as long as five, a blitz .2 s less than four. */
 const own=L.filter(r=>G.dl.includes(r.d)),ref=L.length<4?L.slice():own.slice(0,4);while(L.length>=4&&ref.length<4)ref.push(own[0]||L[0]);for(const r of L)r.h=(G.dl.includes(r.d)?1:BLZ.man)*(G.ol.includes(r.b)?1:BLZ.back);
 const target=Math.max(RSH.eng+f+.05,(p.T-RSH.trav)*RSH.cal),K=240,U=Array.from({length:K},()=>ref.map(()=>Math.sqrt(-2*Math.log(Math.max(1e-4,grn())))));
 const avg=s=>{let m=0;for(const u of U){let b=99;for(let i=0;i<ref.length;i++){const w=ref[i].ta+Math.max(f,s*u[i]);if(w<b)b=w}m+=Math.max(b,RSH.eng+f)}return m/K};
 let lo=.05,hi=12;for(let i=0;i<26;i++){const s=(lo+hi)/2;if(avg(s)>target)hi=s;else lo=s}const sc=(lo+hi)/2;
 p.rs=L.map((r,i)=>{const u=Math.sqrt(-2*Math.log(Math.max(1e-4,grn()))),w=Math.min(Math.max(sc*u/Math.sqrt(r.h),f),Math.max(f+.2,p.T*RSH.cap-r.ta));
  r.d.lock=0;r.d.rsi=i;r.d.free=false;
  return Object.assign(r,{tb:r.ta+w,w,off:(grn()-.5)*.3,ph:grn()*6.3})});
 for(const d of un){d.lock=0;d.free=true;p.rs.push({d,b:null,ta:0,tb:0,w:0,off:0,ph:0})}
 if(p.qp){const Q=p.qp;for(const r of p.rs){const sd=Math.sign(r.d.y0-Q.by)||0;if(sd===-Q.s)r.tb+=QRUSH.far;else if(sd===Q.s){const e=Math.abs(r.d.y0-Q.by)>2*OL_SP+QRUSH.edgeOut,n=G.nrun|0;if(Q.k==='boot'){if(n>=PA_RUNS){if(r.b)r.tb+=BOOT.sold}else if(e&&!n)r.tb=Math.max(.3,r.tb+QRUSH.edge/2)}else if(e)r.tb=Math.max(.3,r.tb+QRUSH.edge)}}}}   /* v4.93 (#208): the roll changes the rush clock: far side later, a roll-side edge rusher sooner */
/* one frame of the rush; returns true when a free rusher has reached the QB */
function rushStep(p,q,dt){
 let hit=false,k=0;const t=p.t;
 for(const r of p.rs){const d=r.d,b=r.b;
  if(!d.free&&t>=r.tb){d.free=true;d.lock=0;b.miss=0;b.mdir=Math.sign(q.y-b.y+.01)||1;b.lock=0}
  if(d.free){ /* he beat his man: straight at the QB */
   if(d.qsh>0){d.qsh-=dt;d.vx*=.9;d.vy*=.9;mv(d,dt);continue}   /* v4.94 (#209): a QB juke made him miss */
   {const sp=PIQ.pace(p,r,d,q,r.b?Math.max(d.spd,G.wrS||8)*1.1:d.spd),tau=q.mv?Math.min(QRUSH.lead,dst(d,q)/sp):0;if(q.mv){const ax=q.x+(q.vx||0)*tau,ay=q.y+(q.vy||0)*tau,[ux,uy]=unit(ax-d.x,ay-d.y);steer(d,ax+ux*2,ay+uy*2,sp,45,dt)}else steer(d,q.x+.9,q.y+(r.off||0)*.4,sp,45,dt)}mv(d,dt);   /* #716: he runs THROUGH a QB on the move; aimed at the spot he braked and never got there */   /* v4.93 (#208): against a rolling QB he takes an angle (aims where the QB will be, up to QRUSH.lead s ahead) */k=1;if(dst(d,q)<1&&p.phase==='back'){hit=true;p.sk=d}continue}
  if(t<r.ta){ /* closing on the lineman */
   const u=clamp(t/r.ta,0,1),e=u*u*(3-2*u),ex=b.bx+RSH.lead,ey=b.by+r.off;d.x=d.x0+(ex-d.x0)*e;d.y=d.y0+(ey-d.y0)*e;d.vx=-4*(1-u);d.vy=0;continue}
  const prog=clamp((t-r.ta)/Math.max(.1,r.tb-r.ta),0,1),pg=prog*prog; /* share of the block already lost: the longer it lasts the closer he is */
  k=Math.max(k,pg);d.lock=1;d.vx=d.vy=0;d.ldir=-1;b.lock=1;b.ldir=1;b.pb=Math.max(b.pb||0,pg);
  const sh=Math.sin(G.t*11+r.ph)*(.07+.12*pg);
  d.x=b.bx+RSH.lead-RSH.push*pg+Math.sin(G.t*7+r.ph)*.05;d.y=b.by+r.off+sh;
  b.x=b.bx-RSH.push*b.pb*.85;b.y=b.by+r.off*.4-sh*.6}
 p.k=Math.min(1,k);return hit}
/* ---------- v1.88: interception return ---------- */
/* the defender who gets to the ball keeps it and runs it back toward your end zone on his own; your whole offense turns into defenders (the same boost, the same
   reaction delay) and chases him down. car: his speed as a share of his defender speed; tk: base chance a chaser wraps him up; blk: chance a teammate of his knocks a chaser
   off his path when they touch; pk: seconds of the pick animation before he is off and running */
const RET={car:1,tk:.62,blk:.3,pk:.5,w:[.3,.6],ch:{rec:1,qb:.8,ol:.72}};
const retChasers=()=>[...G.recs,G.qb,...G.ol];
function intercept(x,y){
 const p=G.play;
 if(G.pat||x>=100||!p||p.type!=='pass'){endPlay('int',x);return} /* a two-point try or a ball in the end zone is dead at once, as before */
 let car=null,bd=99;for(const d of G.defs){const q=Math.hypot(d.x-x,d.y-y);if(q<bd){bd=q;car=d}}
 if(!car){endPlay('int',x);return}

 p.phase='ret';p.ball=null;p.runner=null;
 for(const d of G.defs){d.lock=0;d.free=false;d.stun=0;d.cool=0;d.wait=0;d.inv=0;d.spd=d.spdFull||d.spd}
 for(const o of G.ol)o.lock=0;
 const wr=G.wrS||8;
 for(const e of retChasers()){e.lock=0;e.stun=0;e.cool=0;e.inv=0;e.blk=0;e.wait=grnd(RET.w[0],RET.w[1]);if(p.trks&&p.trks.includes(e))e.wait=0;   /* #874: the man the ball was meant for runs to it anyway: he sees the pick at once and goes for him */
 
  e.cspd=((e.k==='QB'?wr*RET.ch.qb:e.k==='OL'?wr*RET.ch.ol:(e.spd||wr))*RET.ch.rec)*DEF_BOOST} /* "offense acts as defenders so they get the speed boost" */
 car.pick=0;car.stumble=0;car.fall=null;car.dive=null;
 p.ret={car,x0:x,y0:clamp(y,.8,39.2),sx:car.x,sy:car.y,t:0,pk:RET.pk};
 engEmit('INT',{x,y})}
function retStep(dt){
 const p=G.play,R=p.ret,car=R.car;R.t+=dt;
 if(car.stumble>0)car.stumble-=dt;if(car.inv>0)car.inv-=dt;
 const picking=R.t<R.pk;
 if(picking){ /* he goes up for the ball and comes down with it */
  const u=clamp(R.t/R.pk,0,1),e=u*u*(3-2*u);car.x=R.sx+(R.x0-R.sx)*e;car.y=R.sy+(R.y0-R.sy)*e;car.vx=-2;car.vy=0}
 else{ /* he runs for the end zone, steering around the chasers and away from the sideline */
  let ax=0,ay=0;
  for(const e of retChasers()){const d=Math.hypot(e.x-car.x,e.y-car.y);if(d>9||d<.01)continue;
   const ahead=e.x<car.x+1.5?1:.35,w=Math.pow(1-d/9,2)*ahead;ay+=(car.y-(e.y+e.vy*.4))/d*w*2.4;ax+=(car.x-(e.x+e.vx*.4))/d*w*.6}
  if(car.y<5)ay+=(5-car.y)*.5;else if(car.y>35)ay-=(car.y-35)*.5;
  let dx=-1+ax*.4,dy=ay;const L=Math.hypot(dx,dy)||1;dx/=L;dy/=L;if(dx>-.35){dx=-.35;const m=Math.hypot(dx,dy)||1;dx/=m;dy=dy/m}
  const sp=(car.spdFull||8)*RET.car*(car.stumble>0?.5:1)*(1-.2*Math.abs(dy));
  steer(car,car.x+dx*10,car.y+dy*10,sp,28,dt);mv(car,dt)}
 /* everyone else on his team runs interference ahead of him */
 let k=0;for(const d of G.defs){if(d===car)continue;k++;d.stun=0;
  steer(d,car.x-3-(k%3)*1.1,car.y+((k%5)-2)*2.3,(d.spdFull||8)*.9,30,dt);mv(d,dt)}
 /* your offense: a reaction delay, then straight after him at defender speed */
 const esc=G.defs.filter(d=>d!==car);
 for(const e of retChasers()){
  if(e.cool>0)e.cool-=dt;if(e.blk>0)e.blk-=dt;
  if(e.stun>0){e.stun-=dt;e.vx*=.9;e.vy*=.9;mv(e,dt);continue}
  if(e.wait>0){e.wait-=dt;steer(e,e.x-.5,e.y+clamp(car.y-e.y,-1,1)*2,2.2,15,dt);mv(e,dt);continue}
  if(e.blk<=0)for(const d of esc)if(Math.abs(d.x-e.x)<1&&Math.abs(d.y-e.y)<1){e.blk=.8;if(grn()<RET.blk){e.stun=.45;e.vx*=.3;e.vy*=.3}break}
  const dd=dst(e,car),lead=Math.min(dd/e.cspd,.7)*.85;
  steer(e,car.x+car.vx*lead,car.y+car.vy*lead,e.cspd,32,dt);mv(e,dt)}
 p.ret.yd=R.x0-car.x;
 if(car.x<=0){endPlay('pick6',car.x);return}
 if(car.y<=.4||car.y>=39.6){endPlay('int',car.x);return}
 if(picking)return;
 if(retTackled(car)){engEmit('TACKLE',{ret:true,x:car.x});endPlay('int',car.x)}}
function retTackled(car){
 if(car.inv>0)return false;
 const cs=retChasers(),near=cs.filter(e=>e.stun<=0&&dst(e,car)<1.4).length;
 for(const e of cs)if(e.stun<=0&&e.cool<=0&&e.wait<=0){
  const dd=dst(e,car),behind=e.x>car.x+.15,reach=behind?2.0:1.0;
  if(dd>=reach)continue;
  let pt=clamp(RET.tk+(near-1)*.1-(G.opp.def-5)*.03,.3,.95);if(dd>=.95)pt*=.88;
  if(grn()<pt){car.fall=0;hitGo(car);car.fdir=Math.sign(car.x-e.x)||-1;for(const t of cs)if(t===e||(dst(t,car)<1.8&&t.stun<=0)){t.dive=0;t.ddir=Math.sign(car.x-t.x)||car.fdir}return true}
  e.cool=1;e.stun=dd>=.95?.7:.45;car.stumble=dd>=.95?0:.4;e.miss=0;e.mdir=Math.sign(car.x-e.x)||-1;if(dd<.95)engEmit('BROKEN_TACKLE',{mine:false,x:car.x,y:car.y})}
 return false}
function paStep(d,dt){steer(d,Math.max(G.los+1,d.x0-PA_STEP*.75),d.y,3,20,dt);mv(d,dt)}   /* v3.20: the freeze: a step toward the line instead of the drop */
/* v3.76: in the first SLANT.slideT s each slanting lineman slides toward his slant spot at SLANT.slide yd/s, then the spot is cleared */
function slSlide(p,dt){for(const d of G.dl){if(d.sly==null)continue;const dy=d.sly-d.y,s=SLANT.slide*dt;if(Math.abs(dy)<=s||p.t>SLANT.slideT){d.y+=clamp(dy,-s,s);d.sly=null}else d.y+=Math.sign(dy)*s}}
/* #749 contain: the QB is out of the pocket (past the tackle): the nearest underneath zone man on that side comes up and keeps outside of him; behind him it is open */
function containMan(p,q){const by=20+BD(),off=q.y-by,s=Math.sign(off);if(!p.sc&&!p.qp||Math.abs(off)<2*OL_SP+1)return null;
 if(p.ctn&&p.ctn.s===s)return p.ctn.d;let b=null,bd=99;for(const[d,z]of G.zone){if(z.dep>=15||(d.y-by)*s<-2)continue;const w=dst(d,{x:G.los+1,y:q.y+s*2});if(w<bd){bd=w;b=d}}
 if(!b)return null;p.ctn={s,d:b};return b}
function updateLive(dt){
 const p=G.play,R=RRT(),o=G.opp,l=G.los;
 p.t+=dt;
 if(p.t<=SLANT.slideT+.1)slSlide(p,dt);   /* v3.76: the slant step slides, never jumps */
 if(p.qt!=null&&p.phase==='back'&&p.t>=.3){const r=G.recs[p.qt];p.qt=null;if(r)try{throwTo(r)}catch(e){quiet('p2:updateLive',e)}}   /* v3.46: a tap on a receiver before the snap snaps it and throws to him as soon as the QB has the ball */
 if(!G.pat&&!G.hold&&!G.dfo){ /* v1.61: the clock stops at the end of a quarter (not the last one) for the rest of the play; before, it ran into the next quarter */
  const fl=G.ot?0:G.qLen*(Math.ceil(G.clock/G.qLen-1e-9)-1);let nc=G.clock-dt;
  if(fl>0&&nc<=fl){nc=fl;G.hold=true}
  G.clock=Math.max(0,nc)}
 if(p.t>25){endPlay('tackle',p.runner?p.runner.x:l);return}
 if(p.phase==='ret'){retStep(dt);return} /* v1.88: an interception is run back */
 if(p.dr&&!p.dr.hand&&p.t>=DRAW_T)drawHand(p);   /* v3.20: the DRAW's handoff */
 if(p.dr&&p.dr.hand&&!p.dr.rel&&p.t>=p.dr.hand+p.dr.rt){p.dr.rel=1;drawRelease(p)}   /* v3.23: the line keeps blocking (drawRelease) */
 if(p.phase==='jet'){jetStep(p,dt);if(p.phase==='jet')return}   /* v3.20: JET SWEEP, before the handoff */
 if(p.type==='pass'){
  /* v2.68: the nearest receiver and the nearest defender always steer to the landing spot (was only within 10 yards, so on a very deep throw nobody went to the ball) */
  if(p.phase==='air'&&!p.trkSet){p.trkSet=1;p.trks=[];let best=null,bd=1e9;for(const r of G.recs){const d=dst(r,p.land);if(d<bd){bd=d;best=r}}if(best)p.trks.push(best);for(const r of G.recs)if(r!==best&&dst(r,p.land)<4)p.trks.push(r)
   /* defenders break off their coverage and run to the landing spot too: the nearest one (v2.68: at any distance; was within 10 yds), plus any other within 4 */
   p.dtrks=[];{const cands=[...G.cover.map(c=>c[0]),...G.zone.map(z=>z[0])];let db=null,dd=1e9;for(const d of cands){const x=dst(d,p.land);if(x<dd){dd=x;db=d}}if(db)p.dtrks.push(db);for(const d of cands)if(d!==db&&dst(d,p.land)<4)p.dtrks.push(d)}}
  for(const r of G.recs){
   if(r===p.runner&&p.phase==='run')continue;
   if(p.dr&&r===p.dr.rb){r.vx=r.vy=0;continue}   /* v3.20: the DRAW's RB stays in until the handoff */
   if(p.pa&&r===G.recs[3]&&r.route==='block'&&p.t<PA_T){r.x=r.x0+PA_STEP*Math.min(1,p.t/PA_T);r.bx=r.x;r.vx=r.vy=0;continue}   /* #772: his spot as a blocker goes with him; he jumped back to where he lined up when his rusher came */   /* PLAY ACTION: the RB steps up for the fake, then blocks where he is */
   if(p.phase==='air'&&p.trks&&p.trks.includes(r)){const tl=Math.max(dt,p.ball?p.ball.dur-p.ball.t:dt),bx=p.land.x-r.x,by=p.land.y-r.y,bd=Math.hypot(bx,by)||1e-6,bs=Math.min(r.spd,bd/tl),ba=45*dt;r.vx+=clamp(bx/bd*bs-r.vx,-ba,ba);r.vy+=clamp(by/bd*bs-r.vy,-ba,ba);mv(r,dt)}   /* #874: he runs through the ball, there when it is, not slowing down as if he had to stop on the spot */else if(r.sbd){if(p.phase!=='run'){steer(r,Math.max(r.x0,r.sbd.x-1.2),r.sbd.y,r.spd*.5,30,dt);mv(r,dt)}}else routeStep(r,dt)}}
 else{if(p.blk)blockStep(p,dt);for(const r of G.recs)if(r!==G.recs[p.ci!=null?p.ci:3]&&!r.blk)routeStep(r,dt)}
 if(p.phase==='back'||p.phase==='air'||(p.dr&&p.dr.hand&&p.t<p.dr.hand+p.dr.rt)){   /* v3.20: a DRAW's rushers and coverage play the pass for DRAW_REACT more after the handoff */
  const q=G.qb;if(p.sc){if(p.phase==='back'){qsStep(p,q,dt);if(G.play!==p||p.phase!=='back')return}else{q.vx*=.85;q.vy*=.85;q.x+=q.vx*dt;q.y=clamp(q.y+q.vy*dt,.5,39.5)}}   /* v4.94 (#209): the scrambling QB (qs.js) */
  else if(p.qp&&!p.dr)qpStep(p,q,dt);else q.x=l-5-Math.min(p.t,.6)*3;   /* v4.93 (#208): a ROLL / BOOT play moves the QB (qpStep) */
  if(!p.dr)blockFree(p); /* v3.16: a man defender on a protecting blocker drops to a hole at 0.5 s (df.js); v3.20: not on a DRAW (the linebacker stays on the RB) */
  banjoStep(p); /* v3.07: BANJO re-matches at 0.5 s (df.js); nothing happens in the 14 original schemes */
  if(p.rs){if(rushStep(p,q,dt)&&p.phase==='back'){sackAnim(q);endPlay('sack',q.x-grnd(0,1.2));return}}
  else{const k=clamp((p.t-.35)/(p.T-.35),0,1),e=k*k*(3-2*k);p.k=k;
   G.rush.forEach((d,i)=>{d.x=d.x0+(q.x+.9-d.x0)*e;d.y=d.y0+(q.y+(i-(G.rush.length-1)/2)*.8-d.y0)*e;d.vx=k>0?-3:0})}
  const iq=PIQ.go(p,q,dt);
  if(!iq)for(const[d,r]of G.cover){
   if(p.fz&&p.t<p.fzT*PA_MAN&&p.fz.has(d)){paStep(d,dt)}   /* v4.29 (tuning Dec 13): PA_MAN 0 = a man defender keeps his eyes on his man; zone defenders still freeze */
   else if(p.t<d.delay){d.vx=2.5;d.vy=0;mv(d,dt)}
   else if(p.phase==='air'&&p.t-p.tt>=SEE_MAN*dReact()){const q=airAim(d,p,d.spd/COV_K);steer(d,q[0],q[1],d.spd/COV_K,45,dt);mv(d,dt)}   /* #726: a man defender has his back to the QB: he sees the ball SEE_MAN s after it leaves, then runs to it at his own full speed */
   else if(dmStep(d,r,p,dt)){}   /* v4.18: a man defender bites on a double move (dm.js) */
   else{let sp=d.spd;const li=d.chIn&&r.vy*Math.sign(d.chIn)>2?0:d.chIn||0;   /* #716: a corner who stands inside jumps the man who breaks in to him */
    /* v3.01: BAIL. While the receiver runs downfield (vx>3) and the DB is deeper than his aim point, he does not come forward: he runs with him (tx = the deeper of the aim point and his own spot plus half a second of the receiver's speed) at .8 of his man speed; the cushion closes by itself. A receiver who stops (vx<=3) is driven on as before. */
    /* v3.32: a man defender 2+ yards deeper than a receiver who is under 7 yards out and not running vertical drives downhill on him at full speed (a corner breaking on a hitch, a linebacker coming up on the back in the flat) */
    if(r.x-l<7&&r.vx<3&&d.x>r.x+2){steer(d,r.x+.6,r.y+li,sp,40,dt);mv(d,dt);continue}
    const bail=d.cl!=='T'&&r.vx>3&&d.x>r.x+1.1;   /* #716: a tight corner plays him from underneath, so he can be beaten deep */
    if(bail){/* #836: his cushion closes: he holds his ground until the receiver is cuOf away, then gives ground CU_CL yd/s slower than the receiver runs, down to CU_MIN. Before it stayed as it was for good (only a corner who stands off closed, by cuL), so an early ball came down in front of him */const c0=cuOf(d);if(d.cu==null)d.cu=c0;if(d.x-r.x<=d.cu+r.vx/6+.3)d.cu=Math.max(CU_MIN,d.cu-CU_CL*dt);steer(d,Math.min(DF_IN,Math.max(r.x+1.1,Math.min(dfDeep(2),Math.max(d.x,r.x+d.cu+r.vx/6)))),r.y+li,sp,36,dt);mv(d,dt);continue}   /* #716: he holds his ground until the receiver is a cushion away (cuOf), then runs with him; r.vx/6 only makes up for steer's lag */
    /* #776: the catch-up at full speed in the first 1.2 s (v2.93, v3.13) is gone: he runs at his own speed, wherever he starts */
    steer(d,Math.min(DF_IN,r.x+(d.cl==='T'?(r.vx>3?-.3+r.vx/6:.5):1.1)),r.y+li,sp,36,dt);mv(d,dt)}} /* v1.74: man coverage matches the covered receiver's speed */ /* v1.62: a linebacker covering the TE is a little slower than a corner on a wideout */
  const ctn=!iq&&p.phase==='back'&&containMan(p,q);
  if(!iq)for(const[d,z]of G.zone){if(d===ctn){const s=Math.sign(q.y-20-BD())||1;steer(d,Math.max(l+1,q.x+1),clamp(q.y+s*3,1,39),d.spd,36,dt);mv(d,dt)}else if(p.fz&&p.t<p.fzT&&p.fz.has(d))paStep(d,dt);else zoneStep(d,z,p,dt)}
  if(!p.rs&&p.phase==='back'&&p.k>=1){sackAnim(q);endPlay('sack',q.x-grnd(0,1.2));return}
  if(p.phase==='air')updateBall(dt)
  if(p.dr&&p.dr.hand)runnerStep(dt,p.dr.rb)   /* v3.23: the DRAW's RB runs from the handoff, he does not wait for DRAW_REACT */
 }else if(p.phase==='run'){
  if(p.opt&&!p.opt.done)optStep(p,dt);   /* v3.81 READ OPTION: the mesh */
  const r=p.runner,pz=p.pz!=null?p.pz:.3;   /* v3.20: pz = the handoff wait (.3 s; none on a TOSS, a JET SWEEP or a DRAW) */
  if(p.type==='run'&&p.t<pz){if(!(p.rn&&p.rn.k==='wing'))G.qb.x=l-4.5}   /* v4.08: SINGLE WING's tailback waits for the snap where he stands */
  else runnerStep(dt,r);
  if(p.blk&&(p.type==='run'||p.sb))blockStep(p,dt);
  if(!(p.dr&&p.dr.hand&&p.t<p.dr.hand+p.dr.rt))for(const d of G.defs)if(!(G.dfo&&G.dfo.hold===d)&&!d.blkd)pursue(d,r,dt); /* v2.58: the defender you steer is not moved by the game */
  if(r.x>=100){endPlay('td',r.x);return}
  if(r.y<=.4||r.y>=39.6||r.x<=EL_BACK){endPlay('oob',r.x);return}   /* #711: out of the back of his own end zone too (p3.js makes it a safety) */
  if(p.type==='run'&&p.t<pz)return;
  if(tackled(r)){engEmit('TACKLE',{x:r.x});if(grn()<.012&&FUM_ON){endPlay('fumble',r.x)}else endPlay('tackle',r.x)}
 }
}
const SEE_MAN=.25,   /* #726 */
 CT={on:.66,free:.98,r:3.6,lv:.012,cl:.14,first:.53},INT_OPEN=.80,INT_ON=.20,   /* #834; #893: on .53 -> .66 with the levels; first = how often the man who stood on the spot gets to the ball before the receiver (#885), .53 as it was */ /* v1.86: receivers catch more (base .60 to .70); a defender with no receiver near the ball picks it about 75% of the time (was ~20%); a contested ball ends as an interception about 10% of the time (was ~7%) */
BUL={spd:1.71,rng:.7,rad:.88,pc:.06,sg:1.8,sg0:.35}, /* v1.47 bullet pass: much faster ball, shorter range, smaller ring and a lower catch chance */
catchR=()=>clamp(1.02+.12*RO().qb.acc,.9,2.5)*(G&&G.bullet?BUL.rad:1); /* v1.46: the catch ring grows with the QB's accuracy (1.5 yards at 4) */
const maxThrow=()=>(28+3*RO().qb.arm)*(G&&G.bullet?BUL.rng:1); /* v1.46: how far the QB can throw (40 yards at arm 4) */
function limitThrow(x,y){const q=G.qb,m=maxThrow(),d=Math.hypot(x-q.x,y-q.y);return d>m?{x:q.x+(x-q.x)*m/d,y:q.y+(y-q.y)*m/d}:{x,y}} /* the landing ring and the catch radius in yards (v1.36, was 3.6); base of the catch chance (was .56) */
const CU_CL=2,CU_MIN=1.1;   /* #836 */
const FUM_ON=0;   /* #775 (owner, Dec 29: no more fumbles, in every mode): 0 = the tackle simply counts (the dice are still drawn, so every other play stays the same); 1 = fumbles as before. The computer's drives have the same switch: P.fumOn in lg-drive.js */
const RUN_BOOST=1.2,DEF_BOOST=1.19,COV_K=.9155; /* v1.90: RUSH_SPEED .72 to .78 (the sack timer is 8% longer) */  /* v1.59/1.60: sack timer longer (RUSH_SPEED .65 to .73, then .69 as the middle); v1.65: .72, a little slower again */ /* v1.57: defenders a tad slower (boost 1.25 to 1.19, tracking and pre-catch speed 3% lower) */ /* defenders are faster than the offense: about 10% over the boosted ball carrier at equal ratings */ /* the ball carrier moves at full speed even though the game runs at 0.75x */
function runnerStep(dt,r){
 if(r.stumble>0)r.stumble-=dt;if(r.inv>0)r.inv-=dt;if(r.jk>0)r.jk-=dt;if(r.jcd>0)r.jcd-=dt;
 let dvy=0;
 if(ctrl.dir)dvy=ctrl.dir*9;else if(ctrl.ptr){let sv=ctrl.sv||0; /* v1.59: swipes and keys steer about 20% harder */
  dvy=sv*9}   /* #824, #834: a held finger turns him like a key. Until now it was cut into short swipes (SW_ON, SW_OFF, v2.82, the owner), because sideways speed cost nothing; since #824 it does */
 {const rn=G&&G.play&&G.play.runner===r&&G.play.rn;   /* v3.20: a RUN play's carrier follows the hole until the player steers or jukes; then it is the old code */
  if(rn&&!rn.own){if(dvy!==0||r.jk>0)rn.own=true;else{runAuto(rn,r,dt);return}}}
 const qf=pwQB(r,G.play)*(r===(G.play&&G.play.runner)?runUp(G.play):1),dvx=r.spd*(r.stumble>0?.5:1)*(1-.2*Math.abs(dvy)/14.5)*qf;if(qf<1)dvy*=qf;
 /* #824: steering TURNS the runner, his speed stays his own. Before, 9 yd/s sideways (a finger 14.5) came on top of nearly full speed forward: about 1.3 times his speed in all, faster than every defender, so a run that was steered was never stopped. A finger and the keys ask for the same turn, about 45 degrees. */
 const tn=dvy?Math.min(1,r.spd*(r.stumble>0?.5:1)*qf/Math.hypot(dvx,dvy)):1;   /* v3.77: the steered QB on a SNEAK can't outrun the pile (nor slide sideways out of it) */
 r.vx+=(dvx*tn-r.vx)*Math.min(1,dt*8);r.vy+=(dvy*tn-r.vy)*Math.min(1,dt*18);
 const B=RUN_BOOST*dt;r.x+=r.vx*B;r.y+=r.vy*B}
function predictRec(r,t){
 let x=r.x,y=r.y,i=r.pi,left=r.spd*t;
 for(let g=0;g<20&&left>0;g++){
  const pt=r.path[i];
  if(!pt){if(r.cont){const a=r.path[r.path.length-1],b=r.path[r.path.length-2]||{x:r.x0,y:r.y0};const ux=a.x-b.x,uy=a.y-b.y,L=Math.hypot(ux,uy)||1;x+=ux/L*left;y+=uy/L*left}break}
  const tx=Math.min(pt.x,RT_IN),d=Math.hypot(tx-x,pt.y-y);   /* #712: where he will really be: routeStep stops him at RT_IN */
  if(d<=left){x=tx;y=pt.y;left-=d;i++}else{x+=(tx-x)/d*left;y+=(pt.y-y)/d*left;left=0}}
 return{x:x>RT_IN?RT_IN:x,y:clamp(y,.5,39.5)}}
const ballK=()=>1+(gameSpeed()-.61)*.6; /* v1.90: the faster the game speed step, the faster the ball flies (v2.30: slider 1 = .93, 3 = 1.0, 10 = 1.23) */
const throwSpd=()=>(G&&G.bullet?BUL.spd:1.2)*28.8*ballK();   /* #834: was 28.8 x .95 (THROW_K) x 1.15 x 1.1 (PASS_K); a bullet 28.8 x .95 x 1.8 */
/* v1.61: a pass to a spot more than 10 yards past the line floats: the ball slows up to 18% and the arc gets up to 90% higher (full effect at 25 yards; never on a bullet) */
const floatF=x=>G&&!G.bullet?clamp((x-G.los-10)/15,0,1):0,airSpd=x=>throwSpd()*(1-.18*floatF(x)); /* v2.62: ARM STRENGTH NO LONGER SPEEDS THE BALL (owner playtest: a stronger arm made the ball too fast to play); it only adds range, so every QB throws at the speed of an arm-4 QB. v1.49/1.50: normal passes are 15% faster (the bullet is unchanged) */
function toggleBullet(){if(!G||G.mode!=='live'||!G.play||G.play.phase!=='back'||G.play.type!=='pass'||G.play.dr)return;G.bullet=!G.bullet;updCtl()}
function leadPoint(r){const q=G.qb;let t=dst(q,r)/airSpd(r.x),p={x:r.x,y:r.y};for(let i=0;i<4;i++){p=predictRec(r,t);t=Math.max(.3,dst(q,p)/airSpd(p.x))}return p}
function throwTo(r){if(!G||G.mode!=='live'||!G.play||G.play.phase!=='back'||!r)return;const p=leadPoint(r);G.play.it=r;throwAt(p.x,p.y)}
/* v5.11 (#229, owner: 'at the sidelines, somehow the throw isn't matching with where the circle is showing ... maybe need to let the circle go out of bounds some, like throwing it away'):
   ONE AIM RULE. aimPoint is the only place the aim spot is decided: the ring (p4-play.js aimLanding, also BEHIND QB) and the throw (throwAt) both call it, so they clamp the same way, in the same order.
   The aim may go AIM_OOB yards past either sideline (it stopped at .4 / 39.6 for the ring, and the throw had its own -2..42 clamp). After the arm's reach (limitThrow), an aim still past
   the sideline (y < 0 or > 40) is a THROW-AWAY (t.away): the ball sails out of bounds, incomplete, the clock stops, no catch and no pick chance. Scatter never pulls it back in;
   an in-bounds aim scatters and stays in bounds as before. The end line cap (RT_END+2) and 'not more than 3 yd behind the QB' are now in the ring too. */
const CATCH_END=109.2;   /* v5.18: a catch at or past this x is out of bounds (the end line is 110; .8 yd for the feet, as at the sidelines) */
let AIM_OOB=3,AIM_SCAT=1;   /* AIM_SCAT: scatter multiplier (1 = the game; tests set 0 to compare ring and landing exactly) */
function aimPoint(x,y){const q=G.qb;x=Math.max(q.x-3,Math.min(+x||0,RT_END+2));y=clamp(+y||0,-AIM_OOB,40+AIM_OOB);const t=limitThrow(x,y);t.away=t.y<0||t.y>40;if(!t.away)t.y=clamp(t.y,.3,39.7);t.oob=t.away||t.y<=.8||t.y>=39.2||t.x>=CATCH_END;return t}   /* t.oob: also inside the .8-yd strip where a catch is ruled OUT OF BOUNDS (resolveCatch) */   /* in bounds: the landing's own edge (.3 / 39.7), so ring and landing agree to the inch */
try{if(typeof window!=='undefined'&&typeof queueMicrotask==='function')queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{aimPoint,aimRing:(dx,dy)=>aimLanding(dx,dy),aimScat:v=>{AIM_SCAT=v}})}catch(e){quiet('p2:start',e)}})}catch(e){quiet('p2:start',e)}   /* test hooks (v229aim.js) */
function throwAt(lx,ly){
 const p=G&&G.play;if(!p||G.mode!=='live'||p.phase!=='back')return;
 if(p.dr||(p.pa&&p.t<PA_T))return;   /* v3.20: no throw on a DRAW, none during the play-action fake */
    /* v4.76 (shake-out #169, the cap is now in aimPoint): a throw aimed past the end line lands just past it (an incomplete pass); before, a defender in man ran to x 130 after a ball thrown at the back of the stadium */
 const ax0=Math.min(lx,RT_END+2),ay0=clamp(ly,-AIM_OOB,40+AIM_OOB),aw=aimPoint(lx,ly);lx=aw.x;ly=aw.y;p.away=aw.away?1:0;p.aw={x:aw.x,y:aw.y,away:p.away};   /* v5.11 (#229): the one aim rule */
 const q=G.qb,d0=Math.max(1,Math.hypot(lx-q.x,ly-q.y)),sg0=(.2+(10-RO().qb.acc)*.06)*(.5+d0/30),sg1=G.bullet?sg0*BUL.sg+BUL.sg0:sg0,qmv=p.sc?q.mv:(p.qp&&p.t<p.qp.t1),qsd=p.sc?(Math.sign(q.vy)||1):(p.qp?p.qp.s:1),sg=sg1+(qmv?(Math.sign(ly-q.y)===-qsd?QMISS.cross:QMISS.run):0);   /* v4.94: the scrambling QB too (qs.js) */ /* v4.93 (#208): more scatter while the QB is still moving (QMISS) */ /* v2.62: a bullet pass is less accurate: the landing spot scatters 1.8 times as wide plus a third of a yard */
 const L={x:Math.max(q.x-3,lx+(grn()-.5)*2*sg*AIM_SCAT),y:ly+(grn()-.5)*2*sg*AIM_SCAT};L.y=p.away?(ly>40?Math.max(40.3,L.y):Math.min(-.3,L.y)):clamp(L.y,.3,39.7);   /* v5.11: a throw-away stays out of bounds; an in-bounds aim stays in, as before */
 const d=Math.max(1,Math.hypot(L.x-q.x,L.y-q.y));
 try{tutMove(p.it?'tap':'drag')}catch(e){quiet('p2:throwAt',e)}   /* v3.40: the guided drive watches for a drag throw and a quick throw */
 if(!p.it){let bd=6,bt=null;for(const r of G.recs){const dd=Math.hypot(r.x-ax0,r.y-ay0);if(dd<bd){bd=dd;bt=r}}p.it=bt}   /* v3.44: the intended receiver = the one nearest the aim point within 6 yards (the recorder's rule); none = null */
 p.wm=!!qmv;p.wr=p.it?p.it.k==='WR'||p.it.k==='TE'||p.it.k==='RB'?Math.min(...G.defs.map(d=>dst(d,p.it))):null:null;   /* #603: for WHY IT HAPPENED (p3.js rcWhy): was he moving, how much room had the receiver at the throw */
 p.phase='air';p.tt=p.t;updCtl();p.land=L;p.sg=sg*AIM_SCAT;   /* v5.18 (#257): the scatter, for the replay (rpf.js) */
 {const q2=r2g();q2.hs+=Math.max(0,p.tt||0);q2.hn++;if(L.x-G.los>=20){q2.da++;p.deep=1}}p.ball={x:q.x,y:q.y,z:0,sx:q.x,sy:q.y,d0:d,t:0,fl:floatF(L.x),dur:Math.max(.3,d/airSpd(L.x))};engEmit('THROW',{x:L.x,y:L.y,deep:L.x-G.los,bullet:!!G.bullet});clThrow(L);PIQ.saw(L,p.it)}
function updateBall(dt){
 const p=G.play,b=p.ball,L=p.land;b.t+=dt;const u=clamp(b.t/b.dur,0,1);
 b.x=b.sx+(L.x-b.sx)*u;b.y=b.sy+(L.y-b.sy)*u;b.z=Math.sin(Math.PI*u)*(.1*b.d0+1)*(1+.9*(b.fl||0));
 if(p.fd===undefined){if(p.it&&dst(p.it,L)<1)p.fd=null;else{const d=G.defs.find(d=>dst(d,L)<1);if(d){p.fd=d;p.ft=b.dur-b.t}}}   /* #885: who is at the spot first, the defender (fd, ft s before the ball) or the receiver (null) */
 if(u>=1)resolveCatch()}
/* v4.00 UNDERCUT PICKS (bulletin #36, Bots measured): a defender who comes from behind or over the top (more than INT_BEHIND_X yards deeper than the catch spot)
   gets INT_BEHIND_F of the pick chance, so it mostly becomes a breakup. The one who sits in front of the throw keeps the full chance. INT_BEHIND_F = 1 is the old game. */
let INT_BEHIND_X=.3,INT_BEHIND_F=.35;
const intBehind=(d,L)=>d&&L&&d.x>L.x+INT_BEHIND_X?INT_BEHIND_F:1;
function resolveCatch(){
 const p=G.play,L=p.land,R=RRT(),o=G.opp,b=p.ball,acc=RO().qb.acc;
 let r=null,rd=catchR();{const it=p.it,di=it?dst(it,L):1e9;if(it&&di<rd){r=it;rd=di}else for(const x of G.recs){const d=dst(x,L);if(d<rd){rd=d;r=x}}}   /* v3.44: the receiver you threw to makes the catch when he is within reach; otherwise the nearest, as before */
 let dd2=99,n2=null;for(const d of G.defs){const x=dst(d,L);if(x<dd2){dd2=x;n2=d}}   /* v4.00: n2 = the defender nearest the catch spot */
 const oob=L.y<=.8||L.y>=39.2||L.x>=CATCH_END;   /* v5.18: the end line's strip, the same .8 yd as the sidelines' */
 if(p.away){p.why='THROWN AWAY';p.wby=null;engEmit('INCOMPLETE',{x:L.x,y:L.y,away:1});endPlay('incomplete',L.x);return}   /* v5.11 (#229): a throw-away: no catch, no pick */
 const inc=(w,by)=>{p.why=w||null;p.wby=by||null;engEmit('INCOMPLETE',{x:L.x,y:L.y});endPlay('incomplete',L.x)}; /* v1.98: w = why it fell incomplete (only when the engine knows), by = the defender */
 if(!r){if(!oob&&dd2<1.8&&grn()<INT_OPEN+(o.def-5)*.03){intercept(L.x,L.y);return}inc(oob?'OUT OF BOUNDS':null);return}
 if(oob||r.y<=.8||r.y>=39.2||r.x>=CATCH_END){inc('OUT OF BOUNDS');return}   /* v5.18 (owner: 'send the catch fix'): past the end line too (a catch at x 110-112 used to score) */
 let dd=99,nd=null;for(const d of G.defs){const x=dst(d,r);if(x<dd){dd=x;nd=d}}
 if(dd2<rd-.5&&dd2<1.7&&grn()<(INT_ON+(o.def-5)*.03+(5-acc)*.01)*intBehind(n2,L)){intercept(L.x,L.y);return}
 /* #834: ONE line for the catch: from CT.on with the nearest defender on him to CT.free with nobody within CT.r yd; the level moves the lower end (CT.lv a level), and so does the look he can read before the snap (CT.cl): a corner who stands tight has the better place on a short ball, one who stands off on a long one (#782). Before, the same defender counted three times, and a fourth if he stood there first */
 const c0=CT.on-(clGame()?CT.lv*(clLv()-5):0)-(nd&&(nd.cl==='T'&&L.x-G.los<10||nd.cl==='O'&&L.x-G.los>=15)?CT.cl:0),pc=clamp(c0+(CT.free-c0)*Math.min(1,dd/CT.r)+(G.pat?.08:0)+.04*((r.cat!=null?r.cat:R.wr)-5)+.025*(acc-5)-Math.max(0,b.d0-22)*.01-(o.def-5)*.015-Math.max(0,rd-1.5)*.05-(G.bullet?BUL.pc:0),.1,.98);
 if(p.fd&&p.ft>=SEE_MAN&&dst(p.fd,L)<1&&grn()<CT.first){if(grn()<INT_ON+(o.def-5)*.03+(5-acc)*.01)intercept(L.x,L.y);else inc('BROKEN UP',p.fd);return}   /* #885: a defender who has stood on the spot plays the ball first; if he doesn't get it, the receiver has his try */
 if(grn()<pc){
  engEmit('CATCH',{x:r.x,y:r.y});G.st.comp++;if(p.deep)r2g().dc++;p.wc=dd;p.ct={x:r.x,y:r.y};for(const d of G.defs){d.spd=d.spdFull;d.lock=0}G.ol.forEach(o=>o.lock=0);p.ball=null;p.phase='run';p.runner=r;r.jk=0;r.rating=r.sr!=null?r.sr:R.wr;r.inv=0;   /* #893: whoever stands on him when he catches it may tackle him, on every ball; before, 8 to 12 yd deep against a zone he couldn't be touched for .25 s */
  for(const d of G.defs)d.wait=0;
  G.recs.forEach(x=>{if(x!==r)x.cont=false});updCtl();return}
 if(dd<1.9&&grn()<(INT_ON+(o.def-5)*.03+(5-acc)*.01)*intBehind(nd,L)){intercept(L.x,L.y);return}   /* #834: one chance, deep or short */
 if(dd<2.2)inc('BROKEN UP',nd);else inc('DROPPED')}
