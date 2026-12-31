/* v5.41 (#331) THE PLAY CONNECTION, step 1. Logic only. The game talks to the engine that plays the snap through a PLAY SETUP (peSetup, at the snap; draws no number)
   and a PLAY RESULT (CLASSIC's: classicResult, p3.js; the bookkeeping: applyPlay). Field lists: the engine guide. Only CLASSIC is in the game; tests/pe-same.js adds DUMMY.
   DEFENSE ONLY (and the TRAINING ROOM's FLIP SIDES), the fake field goal and online always use CLASSIC (peNow); kicks and kneel never come here. */
const PE={list:{},cur:'classic',setup:null};
const PE_SLOT=['QB','RB','WR1','WR2','WR3','TE','K'];   /* = GL_SLOT (gl.js, page only) */
function peAdd(e){PE.list[e.id]=e}
const peNow=()=>{const e=PE.list[G&&G.eng==='new'&&penOn()?'new':PE.cur];return e&&!(G&&(G.dfo||G.trn&&!penOn()||G.online||G.fake||OL.on))?e:PE.list.classic};
function peStep(dt){peNow().step(dt)}
function peAct(a,b,c,d){const f=peNow().act[a];return f?f(b,c,d):undefined}
function peSnap(type){let s=null;try{s=peSetup(type)}catch(e){quiet('pe:peSnap',e)}PE.setup=s;const e=peNow();if(e.start)e.start(s)}
function pePlayEnd(r){if(!G||G.mode!=='live'||!r)return;engEmit('WHISTLE',{kind:r.kind});if(G.trn)return trnEnd(r.kind,r.x);applyPlay(r)}   /* v5.91: the TRAINING ROOM: the play just ends (trn.js), as in p3.js endPlay */
/* an engine that does not tick the clock live: updateLive's rule in one go (stops at the quarter line) */
function peClock(s){if(!(s>0)||G.pat||G.hold||G.dfo)return;const fl=G.ot?0:G.qLen*(Math.ceil(G.clock/G.qLen-1e-9)-1);let nc=G.clock-s;if(fl>0&&nc<=fl){nc=fl;G.hold=true}G.clock=Math.max(0,nc)}
/* v5.43 (#344): the CHECK hot route: i = the phone's receiver (G.recs: WR1 WR2 WR3 RB TE), slot, and the route it became (ors.js orsHotConvert) */
function peHot(){if(!G.ckHot||!G.recs)return null;const i=G.recs.findIndex(r=>r.hot);if(i<0)return null;const r=G.recs[i];return{i,slot:PE_SLOT[plSlot(r)],type:i===3?'flat':r.sitHot?'hitch':'slant'}}
let PE_CALL=null;   /* v5.60 (#400): set only while penNextSetup builds the next play's setup from the suggested call (penew.js) */
const pePlain=v=>v==null?null:JSON.parse(JSON.stringify(v));
/* v5.81 (#492, Gameplay): the level a STADIUM play is played at is the game's own DIFF(), as in PIXEL: the first league game (G.ez, tu.js ezDrop) plays one level lower, or two at 5 and below.
   A game without G.ez (every exhibition, every other league game) sends S.diff exactly as before. HELP FOR A WEAK TEAM (upShift) needs nothing here: in PIXEL it moves only the
   opponent's drives (simOpp and lg-drive's tilt), and on STADIUM their drives are those same simulators, so it already applies. */
const peLevel=()=>{try{return DIFF()}catch(e){return(S&&S.diff)|0}};
/* v5.95 (#588, Gameplay) DEFENSE GAMBLES (pack 55+, setup.def.gamble): how far STADIUM's corners go on a play: up tight or well off, and clearly inside or outside. 1 = as before,
   10 = the most; it reads the setting n3gamble (set.js, 1 to 10), 3 while that row isn't there. It is in EVERY setup (the next line-up and the shift too), so the men walk to where they play.
   No field at all (null) = the pack's plays as before: PIXEL, RANKED and online (penOn is false), and the quiz (its answers were measured without it). Older packs don't read it. */
const PE_GAMBLE=3;
function peGamble(){if(!penOn()||typeof QPX!=='undefined'&&QPX.quizOn())return null;if(G.ko||G.daily||S&&S.id==='daily')return PE_GAMBLE;   /* #622, #675: KNOCKOUT and DAILY are the same game for everybody */
 const n=Math.round(Number(typeof setGet==='function'?setGet('n3gamble'):PE_GAMBLE));return n>=1?Math.min(10,n):PE_GAMBLE}
/* v5.95 (#588, Gameplay; the owner's "players moving before the snap to disguise too") WHO MOVES BEFORE THE SNAP, setup.def.move (a pack that knows it; older ones don't read it).
   MEASURED on pack 58: a man out of place at the snap costs the defense nearly nothing (he runs back), and a disguise is worth under .5 yd a throw. So moving isn't a trade of yards; it is
   something to READ: wait a moment and part of the disguise comes off, but some moves are bluffs. At every level a man who moves tells the truth more often than not.
   {key, list:[{who, do, t, hold, dx, bluff}]}; who = the pack's role (LB1.., DB1.., in the scheme's own order), t = seconds after they are lined up, dx = yards (+ = away from the ball):
     HOME  on a disguised play: from t on he walks from the look's place to the place he really plays from
     FROM  he lines up dx yards off his real place and walks to it from t on (a safety who comes down or drops, a blitzer who comes up late)
     SHOW  a linebacker walks up to the line at t, stays hold s, walks back; STEP the same for a safety, dx yards (bluffs)
   key = the same number for the whole down: a new call (CHECK, PLAY CALL) must not start the walk again. DEFENSE GAMBLES sets how often and how far, the level how late and how often a bluff.
   null = nobody moves: GAMBLES 1 or not sent, a run, a try, a kick, inside their 12, prevent. Draws no game number (its own hash). Corners don't: they have their own looks. */
function peMoves(gm,type,lv){if(!(gm>1)||type==='run'||G.pat||G.los>=88||G.mode==='kick')return null;const D=G.def;if(!D||!D.p||D.fam==='V')return null;
 let h=2166136261;for(const c of[gameSeed()|0,G.op,G.me,G.st&&G.st.att|0,G.ost&&G.ost.dr|0,G.ost&&G.ost.pl|0,G.los,G.down,D.id,G.look&&G.look.id].join('|'))h=Math.imul(h^c.charCodeAt(0),16777619);const key=h>>>0;
 const u=()=>{h=Math.imul(h^h>>>15,2246822507);h^=h>>>13;h=Math.imul(h,3266489909);h^=h>>>16;return(h>>>0)/4294967296},one=a=>a[Math.min(a.length-1,Math.floor(u()*a.length))];u();
 const k=Math.sqrt((gm-1)/9),L=clamp(lv||5,1,10);if(u()>=.75*k)return null;
 const n={},M=D.p.map(s=>{const r=s.r+(n[s.r]=(n[s.r]|0)+1),a=s.as,z=a&&(a.dp||a.zr||a.z);return{r,pos:s.r,rush:!a,deep:!!z&&z[0]>=15,zone:!!z}});
 const dis=!!(G.look&&G.look!==D&&G.look.id!==D.id),S=M.filter(m=>m.pos==='DB'&&m.deep),mid=S.slice(-(D.hi>=2?2:1)),B=M.filter(m=>m.rush&&m.pos!=='DL'),Z=M.filter(m=>m.pos==='LB'&&m.zone&&!m.deep);   /* a scheme lists its safeties last */
 const r1=x=>Math.round(x*10)/10,t=r1(.5+.15*L+.8*u()),far=r1(4+4*k),list=[],bl=u()<.2+.025*(L-1);
 if(bl){const c=(Z.length?['SHOW']:[]).concat(mid.length?['STEP']:[]);if(!c.length)return null;const d=one(c);list.push(d==='SHOW'?{who:one(Z).r,do:d,t:r1(.4+.4*u()),hold:r1(.8+.8*u()),dx:0,bluff:1}:{who:one(mid).r,do:d,t:r1(.4+.4*u()),hold:r1(.8+.8*u()),dx:-far,bluff:1})}
 else if(dis){if(!mid.length)return null;list.push({who:one(mid).r,do:'HOME',t,hold:0,dx:0,bluff:0});if(B.length&&u()<.5)list.push({who:one(B).r,do:'HOME',t:r1(t+.3),hold:0,dx:0,bluff:0})}
 else{const c=(B.length?['B']:[]).concat(mid.length?['S']:[]);if(!c.length)return null;list.push(one(c)==='B'?{who:one(B).r,do:'FROM',t,hold:0,dx:4,bluff:0}:{who:one(mid).r,do:'FROM',t,hold:0,dx:-far,bluff:0})}
 return{key,list}}
/* v5.98 (#620, Gameplay) MOTION. call.motion is the pack's receiver number (WR1 WR2 WR3 TE RB); before v5.98 the phone's own number went out, so a tight end in motion came out as the back.
   call.mo = {who, dy, out, all, bluff, calm, key}: how it looks (a pack that knows it, PPNEW.motion >= 2): who jogs dy yd (+ = down the screen's y) for out s and is back in his own spot at all s; the man who has him goes with him, in a zone
   the near ones only lean; bluff = the other way round, decided here; calm = the quiz: nobody is late because of it, the play is the one without motion. key = the same for this one run. */
function peMot(){const M=G.mot;return{who:PE_SLOT[plSlot(G.recs[M.i])],dy:Math.round((M.ty-M.y0)*10)/10,out:M.out||MOT_OUT,all:M.T||MOT_T,bluff:M.bluff?1:0,calm:M.calm?1:0,key:M.n|0}}
/* #862 (the owner, Dec 30: 'so everything doesn't seem the same') A LEAGUE GAME ON GRIDIRON: all 22 starters of both teams go out by name and rating, linemen too; a hurt man's place has the man who plays for him (stdFitTeam).
   Only to a pack that reads both teams (PPNEW.ro): pack 75 reads the opponent's alone, that would be unfair. what the game adds to the opponent's two numbers (the team's edge) goes on each of his men, so he is as strong as before. Any other game: null, nothing is sent. */
function peMen(){try{const P=penOn()&&penPack(),L=S&&S.lg&&S.std,o=G.opp;if(!P||!P.ro||!L||!L.teams||!o||G.exh||G.ko||G.daily||G.dfo)return null;const A=L.teams[S.stm|0],B=L.teams[o.id];if(!A||!B||A===B||!A.ro||!B.ro||o.name&&B.name&&o.name!==B.name)return null;
 const men=(t,f)=>t.ro.filter(q=>q.sl<(STD.STARTERS[q.ps]||1)).map(q=>{const d=f?f(q.ps):0,rt={};for(const k in q.rt)rt[k]=d?clamp(Math.round((q.rt[k]+d)*10)/10,1,10):q.rt[k];return{id:q.id,nm:q.nm,ps:q.ps,sl:q.sl,st:0,rt}});
 const b=stdFitTeam(B),e=STD.derive(b),dO=Number.isFinite(o.off)?o.off-e.off:0,dD=Number.isFinite(o.def)?o.def-e.def:0;return{me:men(stdFitTeam(A)),them:men(b,p=>p==='K'?0:/^(DL|LB|DB)$/.test(p)?dD:dO)}}catch(e){quiet('pe:peMen',e);return null}}
function peSetup(type){
 const l=G.los,o=G.opp||{},q=G.qLen||1,cp=PE_CALL||(G.mode==='presnap'?callPlay():typeof REC_CP!=='undefined'?REC_CP:null)||G.cpt||null,rn=G.rn||null,sp=e=>e?{x:Math.round((e.x-l)*10)/10,y:Math.round(e.y*10)/10}:null;
 const them={name:o.name,id:o.id,off:o.off,def:o.def,ci:o.ci};if(o.ro)them.ro=pePlain(o.ro);const men=peMen();if(men)them.ro=men.them;
 const mt=G.mot||G.motUsed,rs=mt&&typeof mt.rs0==='number'?mt.rs0:typeof G.rs==='number'?G.rs:0;   /* v5.98 (#620): a tap on MOTION draws a number; the line-up keeps its own, so nobody shifts because of it */
 let h=Math.imul(rs^0x2545f491,0x9e3779b1);h^=h>>>15;
 const gm=peGamble(),mv=peMoves(gm,type,peLevel()),db=dbSend(type);
 return{v:1,engine:peNow().id,type,
  teams:{me:men?Object.assign(pePlain(RRT()),{ro:men.me}):pePlain(RRT()),them,roster:pePlain(RO()),names:pePlain(S&&S.names)},
  call:{name:cp?cp.name:null,trick:cp&&cp.trick||null,...(type!=='run'&&isRz(cp)?{play:{name:cp.name,...(cp.pa?{pa:1}:{}),p:cp.p.map(s=>({x:s.x,y:s.y,t:s.t,d:s.d,f:s.f}))}}:{}),   /* #706: the red zone plays go out as data, the pack's own list doesn't have them */
   run:type==='run',kind:PE_CALL?(cp.run&&cp.run.k)||null:rn?rn.k||null:null,pa:PE_CALL?!!cp.pa:!!(G.play&&G.play.pa),draw:PE_CALL?!!(cp.run&&cp.run.k==='draw'):!!(G.play&&G.play.dr),flip:!!G.flip,motion:G.mot?(G.mot.i===4?3:G.mot.i===3?4:G.mot.i):null,...(G.mot?{mo:peMot()}:GPB.on()?{motion:GPB.who()===4?3:GPB.who(),mo:GPB.mo()}:{}),   /* #850: a real motion, all the way across (pack with PPNEW.motion 3): the pack does all of it */check:G.ckRun?'run':G.ckHot?'hot':G.ckFlip?'flip':null,swap:(G.ckSw|0)>=0,hot:peHot(),   /* v5.43: G.ckAlt is SWAP's list cache and G.ckOpen is never set, so neither is a check; a SWAP is simply the new call */
   spots:{qb:sp(G.qb),ol:(G.ol||[]).map(sp),recs:(G.recs||[]).map((r,i)=>Object.assign(sp(r),{slot:PE_SLOT[plSlot(r)],route:r.route||null}))}},
  def:{id:G.def?G.def.id:null,name:G.def?G.def.name:null,look:G.look?G.look.id:null,slant:G.slant0|0,...(gm?{gamble:gm}:{}),...(mv?{move:mv}:{}),...(db?{dbl:db}:{}),...penShift(type)},   /* #853: shift = he has done something on this down (penew.js) */   /* #694: dbl = two men on the favorite receiver (rob.js dbPick) */
  spot:{los:l,down:G.down,togo:G.fd-l,fd:G.fd,pat:!!G.pat,hash:HASH_Y?clamp((+G.bd||0)/HASH_Y,-1,1):0},
  moment:{clock:G.clock,toQ:G.ot?G.clock:G.clock-q*(Math.ceil(G.clock/q-1e-9)-1),me:G.me,op:G.op,home:G.home,level:G&&G.ez?peLevel():G&&G.ko?clamp(G.ko.lv+(G.ko.frac||0),1,10):G&&G.daily?G.daily.c.lv:(S&&S.diff)|0,ot:!!G.ot,half:!!G.half,seed:h>>>0}}}
/* CLASSIC: what gameStep's live branch and the INP actions called before */
peAdd({id:'classic',
 step:dt=>{if(G.dfo){const d2=dt*gameSpeed();dfoBefore(d2);updateLive(d2);if(G&&G.dfo)dfoAfter(d2)}else{updateLive(dt*gameSpeed());if(OL.on)lkTick(dt)}},
 act:{throw:(a,b)=>typeof a==='number'?throwAt(a,b):throwTo(a),juke:()=>juke(),bullet:()=>toggleBullet(),keep:()=>optTap(),qbMove:(mx,my,aim)=>qsMove(mx,my,aim),qbJuke:(dx,dy)=>qsJuke(dx,dy)}});
