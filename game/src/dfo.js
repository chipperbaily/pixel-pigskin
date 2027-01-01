/* ---------- v2.58 DEFENSE ONLY (TEST): an exhibition mode where you only play defense.
   The computer's offense (brain.js 1.3, embedded unchanged as BRAIN) has the ball every possession from its own 25, with the OPPONENT team's ratings; your team is the defense (your DEFENSE rating).
   It runs on the game's own live play (snap, rush, coverage, catch contests, tackles, interceptions, fumbles) with the sides swapped; only the drive bookkeeping is here (dfoEnd). Kicks resolve by themselves.
   Before each snap you pick the defense on the CALL YOUR DEFENSE cards (dc.js), then the brain reads the lined-up defense and calls (offense), and snaps after DFO_PRE seconds.
   STAGE 2: one defender is yours (a ring). While your finger is down he runs toward it at his own speed; let go and he goes back to his job in the scheme. A tackle, a sack and the catch contests use the game's own rules.
   Never saved, never resumed, never sent as stats: it only runs in an EXHIBITION on a throwaway league copy (S.sbx), G.dfo marks it. Normal games never touch any of this (every hook is guarded by G.dfo). ---------- */
const DFO_N=8,DFO_PRE=1.6,DFO_MID=5;                                                  /* 8 possessions; seconds between your call and the snap; G.defs index of the middle linebacker */
const DFO_SK=['casual','casual','default','default','strong','strong','strong','strong','strong','strong']; /* the brain's preset by LEVEL: 1-2 casual, 3-4 default, 5-10 strong (waits, dodges; DFO_Q below). The `tester` preset is left out: against this defense it never waits and threw 4.9 interceptions a game */
/* #783, #804 (Check, Dec 29 and 30), by level: [he waits for his man, s; he lets go when a rusher is within, yd; he misses the spot by up to, yd]. So he is sacked on 4 to 8 passes in 100, and scores more the higher the level.
   Before: 5 to 7 waited for a pocket that no longer lasts so long; 8 to 10 (`bomber`) threw deep early and were easier to stop than 5; 1 to 4 threw so soon that nobody ever got to him. 1 and 2 (`casual`) also take longer to let go, so they wait less; 10 lets go a little quicker (RT) */
/* #834, Dec 30: measured once more on the new coverage, blitz, catch and pick: points a drive at levels 1 to 10 about 1.1 1.3 1.5 1.7 2.0 2.1 2.3 2.5 2.6 2.8 since #846 (the NFL about 2; #904, Dec 31: 8, 9 and 10 had become one level, so 8 misses by more and 10 waits less: 5 to 10 about 1.8 2.0 2.15 2.3 2.45 2.6), sacked on 4 to 7 in 100, picked 15 to 7%. A LIST: measure it again when the play changes */
const DFO_Q=[[1,1.4,2.4],[1,1.4,1.6],[1.3,1.4,2.1],[1.3,1.4,1.9],[1.3,1.4,1.3],[1.3,1.4,1.1],[1.3,1.4,.8],[1.3,1.4,.6],[1.35,1.45,.2],[1.4,1.42,0]];
const dfoBrain=()=>{const l=DIFF()-1,q=DFO_Q[l],o={MINWAIT:q[0],FEEL:q[1],AIMERR:q[2]};if(l===9)o.RT='0.09,0.22';return BRAIN.makeBrain({skill:DFO_SK[l],rng:()=>grn(),params:o})};
const dfoSt0=()=>({poss:0,pts:0,stops:0,sacks:0,ints:0,fum:0,plays:0,yds:0,tds:0,fgs:0,fgm:0,punts:0,downs:0,defTD:0,tkl:0,first:0});
const dfoXy=d=>({x:d.x,y:d.y,vx:d.vx,vy:d.vy,k:d.k});
/* the brain's playbook: every concept except HAIL MARY, as bot10 builds it (the route end points as the game draws them) */
function dfoPbk(){return NFLR.filter(q=>q.name!=='HAIL MARY'&&!pxOut(q)).map(q=>({name:q.name,routes:q.p.filter(s=>s.t!=='block').map(s=>{let end;try{const r=routePath(s,s.x,s.y);end=r.pts&&r.pts.length?r.pts[r.pts.length-1]:{x:s.x+(s.d||0),y:s.y}}catch(e){end={x:(s.d||0),y:s.y}}return{t:s.t,d:s.d,y:s.y,end}})}))}
/* the offense's ratings are the opponent's single OFF number, the defense is yours: RO() and RR() (p1.js, p2.js) read these while G.dfo is set */
function dfoRatings(off,def){return{r:{qb:off,wr:off,rb:off,ol:off,def,k:off},ro:{qb:{arm:off,acc:off},wr:[0,1,2].map(()=>({spd:off,cat:off})),te:{spd:off,cat:off},k:{acc:off,rng:off}}}}
function dfoStart(auto){
 const ex=EXH;EXH=null;if(!ex||!S)return;
 const o=ex.o,off=+o.off||5,def=+S.r.def||5,rt=dfoRatings(off,def);
 const D={n:0,N:DFO_N,brain:null,pbk:null,cp:null,act:null,pref:DFO_MID,sel:null,hold:null,auto:auto!==false,tch:null,T:0,pre:null,sw:0,st:dfoSt0(),r:rt.r,ro:rt.ro,o,home:ex.home,last:null};
 G={opp:Object.assign({},o,{def}),oc:o.col||COLORS[o.ci],label:'DEFENSE ONLY (TEST)',exh:true,dfo:D,home:ex.home,qLen:S.qLen,clock:S.qLen*3,me:0,op:0,los:25,down:1,fd:35,mode:'banner',ot:false,play:null,bn:null,kick:null,t:0,poss:'opp',
  st:{att:0,comp:0,pyd:0,ryd:0,to:0,ints:0,sacks:0,fdn:0,ptd:0,rtd:0,xp:[0,0],fg:[0,0],tp:[0,0]},qs:{me:[0,0,0,0,0],op:[0,0,0,0,0]},pl:{},ost:{dr:0,pl:0,yd:0,td:0,fg:0,to:0,pt:0},half:false,first:'opp',bp:{x:25,y:20,z:0},ro:0,rs:rngSeed()}; /* v3.93: rs = the game's random stream (eng.js grn) */ /* no G.to: no timeouts */
 try{usgStart()}catch(e){quiet('dfo:dfoStart',e)}try{pdaStart()}catch(e){quiet('dfo:dfoStart',e)}D.pbk=dfoPbk();D.brain=dfoBrain();D.brain.newGame();
 if(S.lg){const _t=S.lg.teams[S.lg.me];S.uni=lgUni(_t)||defaultUni(_t.col)}else if(!S.uni)S.uni=defaultUni(myC());G.opp.uni=G.opp.uni||defaultUni(G.oc,true);unisSet();
 FLIP=driveL();show(null);formation();cam.x=camTarget();
 if(typeof TRN!=='undefined'&&TRN.on)showBanner('PRACTICE','YOU PLAY DEFENSE',1,dfoNext,'#ffd400',true);   /* v6.21: PRACTICE has no possessions */
 else showBanner('DEFENSE ONLY (TEST)',(ex.home===false?'AT ':'VS ')+o.name+'\nYOU DEFEND EVERY SNAP · '+DFO_N+' POSSESSIONS',2,dfoNext,'#ffd400',true)}
function dfoNext(){
 const D=G.dfo;if(G.trn){trnDfoSpot();return dfoUp()}   /* v4.13: TRAINING ROOM (trn.js) */
 if(D.n>=D.N){dfoOver();return}
 D.n++;G.los=25;G.down=1;G.fd=35;G.bd=0;D.cp=null;
 showBanner('POSSESSION '+D.n+' OF '+D.N,'THEIR BALL AT THEIR OWN 25',1,dfoUp,'#ffd400')}
/* the next snap: line up, then the CALL YOUR DEFENSE cards (AUTO is highlighted; CALL IT keeps it) */
function dfoUp(){
 const D=G.dfo;formation();G.poss='opp';D.sel=dfoSelFor();D.hold=null;D.tch=null;D.sw=0;
 DC.start=G.los;dcAsk(G.los)}
/* v3.07: the defender you steer is remembered by role and place (the middle linebacker at first), because the number of linemen follows the scheme */
function dfoSelFor(){const D=G.dfo,k=D.prefK||{k:'LB',i:1},a=G[k.k.toLowerCase()]||G.lb;return a[Math.min(k.i,a.length-1)]||G.lb[1]||G.defs[0]}
const dfoSpot=x=>x<=50?'THEIR '+Math.round(x):'YOUR '+Math.round(100-x);
const dfoDD=()=>ORD[Math.min(G.down,4)-1]+' & '+togo();
const dfoLine=()=>dfoDD()+' AT '+dfoSpot(G.los)+(G.trn?'':' · POSSESSION '+G.dfo.n+' OF '+G.dfo.N);
/* called by dcGo (dc.js) with the scheme id: the defense is set, the brain looks at it and calls, then the pre-snap seconds run (tap a defender to steer him) */
function dfoCalled(sch,sel){
 const D=G.dfo;G.dcLast=sel==='auto'?null:sel;
 G.def=dfVar(DEFD.find(d=>d.id===defId(sch))||G.def);G.look=G.def;   /* v4.05: a BASIC card plays its version */alignDef();D.sel=dfoSelFor(); /* v3.07: the roster follows the scheme, so the defender you steer is found again by role */
 D.act=D.brain.offense(dfoObsPre());
 try{dfoTn(D)}catch(e){quiet('dfo:dfoCalled',e)}   /* v3.88: the computer's offense reads my defense calls (tn.js), then my call goes in the book */
 if(D.act.type==='pass'){D.cp=D.act.play?(NFLC.find(q=>q.name===D.act.play)||null):null;G.flip=false;setRoutes();alignDef()}
 else if(D.act.type==='run'&&!D.act.runPlay){D.cp=dfoRunPlay();if(D.cp){G.flip=false;setRoutes();alignDef();if(gapComputer()==='flip'){G.flip=true;setRoutes();alignDef()}}}   /* v3.69: it picks a gap (inside) or flips the play (outside) by reading the box; G.flip is set the way the call sheet does, then the routes and the defense are set again */   /* v3.20: the computer's run is one of the 4 run plays */
 if(G.trn)try{trnDfoCall(D)}catch(e){quiet('dfo:dfoCalled',e)}   /* v4.13: TRAINING ROOM: the computer runs the chosen play (trn.js) */
 G.mode='presnap';D.T=DFO_PRE;updCtl()}
/* v3.20: THE COMPUTER'S RUN PLAY (DEFENSE ONLY's offense; the brain's run rate is unchanged, only what the run is). 3rd or 4th and 2 or less, or inside the 3: DIVE 60, TOSS 40. 2nd or 3rd and 7 or more: DRAW 50, TOSS 25, JET SWEEP 25. Otherwise DIVE 35, TOSS 30, JET SWEEP 25, DRAW 10. The bots and the balance harness call snap('run') themselves and keep the plain run. (The drive sim odTry only writes 'Run +N', so it has no play to pick.) */
function dfoRunPlay(){
 const tg=Math.max(1,G.fd>=100?100-G.los:G.fd-G.los),W=((G.down>=3&&tg<=1)||100-G.los<=1?[['sneak',45],['dive',30],['toss',25]]:(G.down>=3&&tg<=2)||100-G.los<=3?[['dive',30],['power',30],['toss',40]]:(G.down===2||G.down===3)&&tg>=7?[['draw',50],['toss',25],['jet',25]]:[['dive',17.5],['power',17.5],['toss',20],['read',10],['jet',25],['draw',10]]).filter(w=>!PX_OUTK.has(w[0]));   /* v3.81: TOSS gives 10 points to READ OPTION on normal downs */   /* v3.77: QB SNEAK at 1 yard (3rd/4th, or the goal line); POWER takes half of DIVE's share elsewhere */
 let x=grn()*W.reduce((a,w)=>a+w[1],0),k=W[0][0];for(const[n,w]of W){if(x<w){k=n;break}x-=w}
 return NFLC.find(q=>q.run&&q.run.k===k&&!pxOut(q))||null}
function dfoPreTick(dt){
 const D=G.dfo;D.T-=dt;if(D.T>0)return;
 const a=D.act;
 if(a.type==='fg'||a.type==='punt'){dfoKick(a.type);return}
 D.pre=G.defs.map(d=>({x:d.x,y:d.y,k:d.k}));
 ctrl.ptr=false;ctrl.sv=0;ctrl.dir=0;D.sw=0;D.hold=null;
 snap(a.type)}
/* ---------- what the brain sees: the same fields bot10 builds (brain-interface.md), from the game state, as plain code ---------- */
/* v3.88 THE COMPUTER'S OFFENSE READS YOU (DEFENSE ONLY; the only mode with a live computer offense: the computer's drives in a normal game are simulated, and an online
   game is two people). Before my call goes in the book, the book of my earlier calls in this situation is read; with a read, a pass the brain picked is swapped, with the
   chance tnQ, for a play that beats it: LONG against man, SHORT against zone, two-high or prevent, a max-protect pass against a heavy blitz. Same level strengths and cap as the defense. */
function dfoTn(D){const lv=tnLv(),cx=tnCtx(),sits=tnSits(cx),d=G.def;
 if(lv&&D.act&&D.act.type==='pass'){const rd=tnRead(G.tnD,sits,lv===2,TN_DEF);G.tnR=rd;
  if(rd&&grn()<tnQ(TN_CAP[lv],.25)){const want=tnCounterOff(rd.type),L=want==='MAX'?NFLC.filter(q=>!q.run&&!q.pa&&!q.nai&&q.name!=='HAIL MARY'&&!pxOut(q)&&playMax(q)):NFLR.filter(q=>q.name!=='HAIL MARY'&&!pxOut(q)&&tnOffType(playType(q))===want);
   if(L.length){const q=L[Math.floor(grn()*L.length)];D.act=Object.assign({},D.act,{play:q.name});D.tnSwap=want}}}
 if(d){const{R,M}=defRMZ(d),ft=tnDefTypes(d.fam||DC_FAM[d.id],d.hi|0,R,M);tnLog(G.tnD||(G.tnD={}),sits,ft);
  try{const a=D.act||{},q=a.play&&NFLC.find(x=>x.name===a.play);cnSnapD(ft[0],a.type==='run'||q&&q.run?'RUN':q?tnOffType(playType(q)):'SHORT',sits)}catch(e){quiet('dfo:dfoTn',e)}}}   /* v3.96: the coach's note log (cn.js) */
function dfoObsPre(){return{mode:'presnap',down:G.down,los:G.los,fd:G.fd,clock:G.clock,qLen:G.qLen,pat:false,score:{me:G.op,op:G.me},playbook:G.dfo.pbk,defenders:G.defs.map(dfoXy),receivers:G.recs.map((r,i)=>({id:i,x:r.x,y:r.y,route:r.route}))}}
function dfoObsLive(){const p=G.play,D=G.dfo,q=p.runner;
 return{phase:p.phase==='run'?'run':'back',type:p.type,t:p.t,los:G.los,qb:{x:G.qb.x,y:G.qb.y,arm:RO().qb.arm},bullet:false,ballSpeed:airSpd(G.los),defenders:G.defs.map(dfoXy),preSnap:{defenders:D.pre},
  receivers:G.recs.map((r,i)=>{const pa=r.path||[],a=pa[pa.length-1],b=pa[pa.length-2]||{x:r.x0,y:r.y0};return{id:i,x:r.x,y:r.y,spd:r.spd,route:r.route,path:pa.slice(r.pi||0),cont:!!r.cont,lastLeg:[b,a]}}),
  runner:q?{x:q.x,y:q.y,vx:q.vx,vy:q.vy,spd:q.spd,jcd:q.jcd}:null,qp:p.qp?{k:p.qp.k,s:p.qp.s,set:p.t>=p.qp.t1,ids:p.qp.ids.slice()}:null,scrOk:SCR_BOT}}   /* v4.93 (#208): a ROLL / BOOT play: the side, whether the QB is set, the roll-side receivers (brain.js reads only those) */
/* ---------- the live play: before updateLive the brain throws / steers / jukes and your defender moves; after it your defender's own step is undone and the tackle, sack and AUTO SWITCH are checked ---------- */
/* v6.81 (#938, 16) the stick, the D-pad and the arrows (or WASD) move your man, as a finger held on the field does; let go and he goes for the QB. Only a mouse or a finger could steer him */
const DFK=new Set(),DFKY={arrowleft:[-1,0],a:[-1,0],arrowright:[1,0],d:[1,0],arrowup:[0,-1],w:[0,-1],arrowdown:[0,1],s:[0,1]};
addEventListener('keydown',e=>{const k=String(e.key).toLowerCase();if(DFKY[k]&&G&&G.dfo&&!e.ctrlKey&&!e.metaKey&&!e.altKey)DFK.add(k)});addEventListener('keyup',e=>DFK.delete(String(e.key).toLowerCase()));addEventListener('blur',()=>DFK.clear());
function dfoHand(D,m){try{let x=0,y=0;const p=gpPad();if(p){const on=i=>!!(p.buttons[i]&&(p.buttons[i].pressed||p.buttons[i].value>.5));x=on(14)?-1:on(15)?1:gpAx(p.axes[0]);y=on(12)?-1:on(13)?1:gpAx(p.axes[1])}for(const k of DFK){x+=DFKY[k][0];y+=DFKY[k][1]}
 x=clamp(x,-1,1);y=clamp(y,-1,1);if(!x&&!y){if(D.byHand){D.byHand=false;D.tch=null}return}D.byHand=true;D.tch=dfoField({x:sx(m.x)+x*90,y:sy(m.y)-6+y*90})}catch(e){quiet('dfo:hand',e)}}
function dfoBefore(dt){
 const D=G.dfo,p=G.play;if(!p||p.phase==='done')return;
 const b=D.brain;
 if(p.type==='pass'&&p.phase==='back'){const a=b.tick(dfoObsLive());if(a&&a.throw)throwAt(a.throw.x,a.throw.y);else if(a&&a.scr&&SCR_BOT)qsMove(a.scr.x,a.scr.y,false)}
 else if(p.phase==='run'&&p.runner){const a=b.tick(dfoObsLive());if(a){ctrl.ptr=true;ctrl.sv=clamp(+a.steer||0,-1,1);if(a.juke)juke()}}
 D.m0=null;D.hold=null;
 const m=D.sel;if(m&&(p.phase==='back'||p.phase==='air'||p.phase==='run'))dfoHand(D,m);
 if(m&&D.tch&&(p.phase==='back'||p.phase==='air'||p.phase==='run')){
  dfoFree(m,p);m.wait=0;m.delay=0;D.hold=m;
  if(m.stun>0){m.stun-=dt;m.vx*=.9;m.vy*=.9;mv(m,dt)}
  else{steer(m,D.tch.x,D.tch.y,m.spd||8,32,dt);mv(m,dt)}
  D.m0={x:m.x,y:m.y,vx:m.vx,vy:m.vy}}}
/* a rusher you take over has beaten his block as of now (he is a free rusher, the game's own rule); when you let go he goes straight for the QB */
function dfoFree(m,p){if(p.rs&&p.phase==='back')for(const r of p.rs)if(r.d===m&&!m.free)r.tb=Math.min(r.tb,p.t)}
function dfoAfter(dt){
 const D=G.dfo,p=G.play,m=D.sel;if(!p)return;
 if(D.m0&&m){m.x=D.m0.x;m.y=D.m0.y;m.vx=D.m0.vx;m.vy=D.m0.vy;D.m0=null}
 if(p.phase==='done')return;
 /* a sack by your defender: he reaches the QB before the throw */
 if(m&&D.tch&&p.phase==='back'&&p.type==='pass'&&dst(m,G.qb)<1){sackAnim(G.qb);endPlay('sack',G.qb.x-grnd(0,1.2));return}
 /* AUTO SWITCH: after the throw or the handoff, control goes to the defender nearest the ball */
 if(D.auto&&!D.sw){let at=null;
  if(p.phase==='air'&&p.land)at=p.land;else if(p.type==='run'&&p.t>=.3&&p.runner)at=p.runner;
  if(at){let nd=null,bd=1e9;for(const d of G.defs){const q=dst(d,at);if(q<bd){bd=q;nd=d}}if(nd){D.sel=nd;D.sw=1}}}}
/* ---------- the end of a play: the drive bookkeeping that endPlay (p3.js) does for your offense ---------- */
function dfoEnd(kind,x){
 const D=G.dfo,p=G.play,l=G.los,S0=D.st;if(!p||p.phase==='done')return;
 if(kind==='sack')engEmit('D_SACK',{x:G.qb.x,y:G.qb.y});   /* v4.18: the user's defense gets the sack pop */
 BN_PRE=(kind==='tackle'||kind==='sack'||kind==='fumble'||(kind==='int'&&p.ret))?.8:kind==='pick6'?.5:0;
 const rn=p.runner;p.phase='done';for(const d of G.defs)d.lock=0;for(const o of G.ol)o.lock=0;
 G.bp=p.ret?{x:p.ret.car.x,y:p.ret.car.y,z:0}:{x:rn?rn.x:G.qb.x,y:rn?rn.y:20+BD(),z:0};
 ctrl.ptr=false;ctrl.sv=0;D.hold=null;D.m0=null;
 S0.plays++;if(p.tk&&p.tk===D.sel)S0.tkl++;
 if(kind==='td'){const y=Math.round(100-l),xp=grn()<oppXp();S0.yds+=y;S0.tds++;S0.pts+=xp?7:6;G.op+=xp?7:6;engEmit('D_THEY_SCORE',{pts:xp?7:6});
  dfoDrive('TOUCHDOWN · THEY SCORE',xp?'EXTRA POINT IS GOOD':'EXTRA POINT MISSED','#ff6b6b',true);return}
 if(kind==='pick6'){S0.ints++;S0.defTD++;G.me+=6;engEmit('D_PICK_SIX');
  dfoDrive('PICK SIX!','YOUR DEFENSE SCORES 6','#4ee08a',false);return}
 if(kind==='int'){S0.ints++;engEmit('D_TAKEAWAY',{kind});dfoDrive('INTERCEPTED!','THEY LOSE THE BALL','#4ee08a',false);return}
 if(kind==='fumble'){S0.fum++;engEmit('D_TAKEAWAY',{kind});dfoDrive('FUMBLE!','THEY LOSE THE BALL','#4ee08a',false);return}
 let gain=0,title;
 if(kind==='incomplete'){title='INCOMPLETE'}
 else{gain=Math.round(x-l);if(kind==='sack')S0.sacks++;S0.yds+=gain}
 const nl=l+gain;
 if(nl<=0&&kind!=='incomplete'){G.me+=2;dfoDrive('SAFETY!','YOUR DEFENSE SCORES 2','#4ee08a',false);return}
 if(kind!=='incomplete')title=kind==='sack'?'SACK! '+gain+' YDS':gain>0?'+'+gain+' YDS':gain===0?'NO GAIN':gain+' YDS';
 let sub;
 if(kind!=='incomplete')G.bd=hashBd(G.bp.y); /* v3.06: same hash rule as p3.js endPlay */
 if(kind!=='incomplete'&&nl>=G.fd){G.down=1;G.los=nl;G.fd=Math.min(100,nl+10);S0.first++;title='FIRST DOWN! '+(gain>0?'+'+gain:gain);sub=ORD[0]+' & '+togo()+' · '+dfoSpot(nl)}
 else{G.los=nl;G.down++;
  if(G.down>4){S0.downs++;dfoDrive('TURNOVER ON DOWNS','YOUR DEFENSE HOLDS','#4ee08a',false);return}
  sub=ORD[G.down-1]+' & '+togo()+' · '+dfoSpot(nl)}
 showBanner(title,sub,.9,dfoUp)}
/* a possession is over: points for them (or not), a stop when they did not score, then the next one */
function dfoDrive(title,sub,col,scored){
 const D=G.dfo;D.st.poss++;if(!scored)D.st.stops++;
 D.last={title,scored};
 showBanner(title,sub,1.7,dfoNext,col)}
/* kicks resolve by themselves: a punt ends the possession; a field goal is good by the game's own chance (kMake, the offense's kicker, v3.27) */
function dfoKick(type){
 const D=G.dfo,S0=D.st;
 if(type==='punt'){S0.punts++;dfoDrive('THEY PUNT','POSSESSION OVER','#4ee08a',false);return}
 if(grn()<kMake(fgDist(),RO().k.acc,RO().k.rng,false,windAl(true))){S0.fgs++;S0.pts+=3;G.op+=3;engEmit('D_THEY_SCORE',{pts:3});dfoDrive('FIELD GOAL IS GOOD',fgDist().toFixed(0)+' YARDS · THEY SCORE 3','#ff6b6b',true)}
 else{S0.fgm++;dfoDrive('FIELD GOAL MISSED',fgDist().toFixed(0)+' YARDS · NO GOOD','#4ee08a',false)}}
/* ---------- the end card ---------- */
function dfoOver(){
 const D=G.dfo,s=D.st;G.mode='over';updCtl();show(null);try{recGameEnd()}catch(e){quiet('dfo:dfoOver',e)}try{pdaEnd()}catch(e){quiet('dfo:dfoOver',e)}
 const ypp=s.plays?(s.yds/s.plays).toFixed(1):'0.0',o=G.opp;
 $('post').innerHTML=`<div class="sm">${sc(`DEFENSE ONLY (TEST) · DOES NOT COUNT`)}</div><h1 style="font-size:1.6em">${sc(`THEY SCORED ${G.op}`)}</h1>
  <div class="sm">${sc(`${hmEsc(tn(S.name.slice(0,12)))} DEFENSE VS ${hmEsc(tn(o.name.slice(0,12)))} OFFENSE · LEVEL ${DIFF()}`)}</div>
  <p>${sc(`POINTS ALLOWED ${G.op} · STOPS ${s.stops} OF ${s.poss}`)}</p>
  <p>${sc(`SACKS ${s.sacks} · INTERCEPTIONS ${s.ints}${s.fum?' · FUMBLES '+s.fum:''} · TACKLES BY YOUR DEFENDER ${s.tkl}`)}</p>
  <p>${sc(`YARDS ALLOWED A PLAY ${ypp} (${s.yds} YDS ON ${s.plays} PLAYS)`)}</p>
  ${G.me?`<p style="color:#4ee08a">${sc(`YOUR DEFENSE SCORED ${G.me}`)}</p>`:''}
  <div class="row"><button class="btn" id="bAgain">PLAY AGAIN</button><button class="btn xs alt" id="bPostGo">BACK</button></div>`;
 $('bAgain').onclick=()=>{EXH={o:D.o,home:D.home};dfoStart(D.auto)};
 $('bPostGo').onclick=()=>{if(S&&S.sbx)xhLeave();else renderHub()};
 try{cnPost(G.op<=7)}catch(e){quiet('dfo:dfoOver',e)}   /* v3.96: the COACH'S NOTE card (cn.js) */
 recPost();pdaPost();show('post')}
/* ---------- your finger: tap a defender before the snap to switch the ring; while it is down in the live play he runs toward it ---------- */
const dfoField=q=>({x:FLIP?cam.x+(W-q.x)/PPY:cam.x+q.x/PPY,y:clamp((q.y-FT)/UNIT,.3,39.7)});
function dfoPtr(e,k){
 const D=G&&G.dfo;if(!D)return;
 if(k===2){D.tch=null;D.dn=false;return}
 if(k===1&&!D.dn)return;
 const q=pt(e);
 if(G.mode==='presnap'){if(k!==0)return;D.dn=true;let bd=1e9,bi=-1;
  G.defs.forEach((d,i)=>{const dd=Math.hypot(sx(d.x)-q.x,sy(d.y)-6-q.y);if(dd<bd){bd=dd;bi=i}});
  if(bi>=0&&bd<56){D.pref=bi;{const e=G.defs[bi],a=G[e.k.toLowerCase()];D.prefK={k:e.k,i:a.indexOf(e)}}D.sel=G.defs[bi]}
  return}
 if(G.mode!=='live')return;
 D.dn=true;D.tch=dfoField(q);
 if(k===0){try{cv.setPointerCapture(e.pointerId)}catch(_){/*fine: pointer gone*/}}}
/* the ring under your defender (and a dot where your finger is), drawn on the top layer */
function dfoDraw(){
 const D=G&&G.dfo,m=D&&D.sel;if(!m||G.mode==='banner'||G.mode==='dcall'||G.mode==='over')return;
 const x=Math.round(sx(m.x)),y=Math.round(sy(m.y)),pu=1+Math.sin(G.t*6)*.08;
 cx.save();cx.strokeStyle='#000';cx.lineWidth=4.5;cx.beginPath();cx.ellipse(x,y+1,15*pu,7*pu,0,0,6.2832);cx.stroke();
 cx.strokeStyle=D.tch?'#4ee08a':'#ffd400';cx.lineWidth=2.5;cx.beginPath();cx.ellipse(x,y+1,15*pu,7*pu,0,0,6.2832);cx.stroke();
 if(D.tch&&G.mode==='live'){const fx0=sx(D.tch.x),fy0=sy(D.tch.y);cx.fillStyle='rgba(78,224,138,.55)';cx.beginPath();cx.arc(fx0,fy0,6,0,6.2832);cx.fill();cx.strokeStyle='#fff';cx.lineWidth=1.5;cx.stroke()}
 cx.restore()}
