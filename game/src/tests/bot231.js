/* Pixel Pigskin headless bot, v2 ("smart" option).  TEST TOOLING ONLY: this file never touches index.html or the game source.
   BOT unset  -> the old bot (same decisions as test.js / dbs.js: throw at 1.2 s to the receiver with the most room, random run share, RANDOM call).
                 (test.js calls pp.render(), which currently throws in JSDOM; this script does not render.)
   BOT=smart  -> step 1 (throw timing) and, unless STEP=1, step 2 (play calling, run/pass, read the defense).
   The smart path only uses what a person can see: positions and velocities of the players, LOS, down and distance, score, clock, the alignment on the field,
   the routes, the QB's arm rating (roster screen).  It never reads G.def, G.rush, G.cover, G.zone, G.dtrks or the sack clock p.T for a decision.
   Those are read ONLY inside truthLog() to score the bot's read of the defense afterwards.

   usage: node bot.js [games=30] [runShare=0.35]       prints a human summary and one line "RESULT {json}" at the end
   env  : the old ones (LGT FMT FLIP CPT CALL DEF LOOK DL BUL), plus BOT=smart STEP=1|2 and every constant in K() below (OPEN MINWAIT PRESS MAXWAIT DEAD RT AIMERR ...) */
const {JSDOM}=require('jsdom');const fs=require('fs');
const raw=fs.readFileSync(process.env.INDEX||'/home/claude/pp/index.html','utf8');
const dom=new JSDOM(raw.replace(/<link[^>]*>/g,'').replace(/<script>\/\* font:[\s\S]*?<\/script>/,''),{runScripts:'outside-only',pretendToBeVisual:true,url:'https://x.test/',beforeParse(w){w.__PBPOFF=true;w.__PARKOFF=true}});
const w=dom.window;
const ctxStub=new Proxy({},{get:(t,k)=>k==='measureText'?(()=>({width:0})):(k in t?t[k]:(()=>{})),set:(t,k,v)=>{t[k]=v;return true}});
w.HTMLCanvasElement.prototype.getContext=()=>ctxStub;
let errs=[];w.console.error=e=>errs.push(e);
w.eval(raw.split('<script>').pop().split('</script>')[0]);
const pp=w.__pp;
const SMART=process.env.BOT==='smart',STEP=+(process.env.STEP||2);
/* ---------- tunable constants (env var with the same name overrides) ---------- */
const K=(n,d)=>process.env[n]!=null&&process.env[n]!==''?+process.env[n]:d;
const C={
 /* step 1: throw timing */
 OPEN:K('OPEN',2.2),          // yards of room (nearest defender to the landing spot at arrival) that makes a receiver "open"
 MINWAIT:K('MINWAIT',.55),    // never throw before this many seconds after the snap
 PRESS:K('PRESS',3.0),        // a defender this close to the QB (yards) means pressure: throw now
 MAXWAIT:K('MAXWAIT',2.6),    // longest the bot holds the ball
 DEAD:K('DEAD',.8),           // at a deadline, if even the best target has less room than this, throw it away
 AIMERR:K('AIMERR',.4),       // SD (yards) of the human aiming error on the landing spot
 TICK:K('TICK',.05),          // decision interval in game seconds
 PREDH:K('PREDH',.5),         // defenders are projected along their current velocity for at most this many seconds
 ARMPEN:K('ARMPEN',.5),       // score penalty per yard the landing spot is beyond the QB's arm
 YARDW:K('YARDW',.06),        // small bonus per yard gained
 OBPEN:K('OBPEN',3),          // penalty for a landing spot out of bounds
 TAX:K('TAX',4),              // throw-away spot: yards past the LOS (at the sideline)
 /* step 2c: reading the defense */
 TREAD:K('TREAD',.45),        // stage 1 of the read: who is rushing
 TMAN:K('TMAN',.8),            // stage 2: man or zone, rotation
 READWAIT:K('READWAIT',1),     // 1 = without a blitz read, hold until stage 2 is in (never earlier than MINWAIT)
 ROTYW:K('ROTYW',.08),         // a rotating deep man: favour the deeper target a bit more
         // when the post-snap read is taken (seconds after the snap; 0.4 to 0.8)
 RUSHK:K('RUSHK',1.3),        // a defender who has moved less than RUSHK*t yards by stage 1 (and what he moved was toward the QB) is rushing
 OLNEAR:K('OLNEAR',2.2),     // v1.87: a defender this close to a lineman (and not moving away from the QB) is rushing
 RUSHCL:K('RUSHCL',.8),       // ... and at least this share of his movement is toward the QB
 ZDROP:K('ZDROP',1),MANDROP:K('MANDROP',2),                     
 ROTMV:K('ROTMV',1.2),        // a deep defender who has come this many yards toward the line is rotating down
 DEEPD:K('DEEPD',8),          // a defender this many yards or more behind the LOS before the snap counts as deep (corner or safety)
 MLDIST:K('MLDIST',3),MLN:K('MLN',2),   // press look: at least MLN receivers have a defender (not a lineman) within 2.2 yards sideways and MLDIST yards of the line
 BLITZN:K('BLITZN',5),        // this many rushers or more = blitz
 B_MINWAIT:K('B_MINWAIT',.45), // vs blitz: shorter MINWAIT
 B_PRESS:K('B_PRESS',1.5),    // vs blitz: PRESS multiplied by this (react to pressure earlier)
 B_OPEN:K('B_OPEN',1.5),      // vs blitz: lower bar for "open"
 B_SHORT:K('B_SHORT',.15),    // vs blitz: score penalty per yard of depth past 6 (prefer the nearest short target)
 B_NEAR:K('B_NEAR',.03),      // vs blitz: plus a small bonus for a short throw (per yard the QB doesn't have to throw)
 M_YARDW:K('M_YARDW',0),      // vs man: ignore the yardage bonus, plain separation decides
 Z_YARDW:K('Z_YARDW',.16),    // vs zone: deeper wins a tie between soft spots
 /* step 2a/2b: calling the play and run or pass */
 PICKTOP:K('PICKTOP',3),      // choose at random among the best N concepts for the situation
 SHORTYD:K('SHORTYD',3),LONGYD:K('LONGYD',8),RZ:K('RZ',10),TWOFR:K('TWOFR',.3),
 LONG3:K('LONG3',7),SHORT3:K('SHORT3',3),RUNSHORT:K('RUNSHORT',1.6),RUN3SHORT:K('RUN3SHORT',1.8),SHARE_K:K('SHARE_K',.5)};
let RTLO=.1,RTHI=.25;if(process.env.RT){const a=process.env.RT.split(',').map(Number);RTLO=a[0];RTHI=a.length>1?a[1]:a[0]}
/* call table (tunable): weight per feature of a concept, added up for every situation that is true.  feats: quick/med/deep = share of routes with
   depth <=9 / 10-15 / >=16; side = share of out, corner, flat, comeback routes; gl = routes that finish near or in the end zone, plus stacked pairs; base = flat */
const CALLW={
 base:{quick:.5,med:1,deep:.5},
 short:{quick:3,med:0,deep:-2},            // short yardage (<= SHORTYD to go)
 long:{quick:-1.5,med:1.5,deep:1.5},       // long (>= LONGYD to go)
 rz:{gl:1.2,deep:-3,quick:.5},             // inside the RZ yard line
 twomin:{side:4},                          // end of a half, trailing or tied
 hi2:{deep:-.8,med:.5},                    // read before the snap: two deep safeties
 hi1:{deep:.8},                            // one or none deep
 manlook:{quick:.4,med:.3}};               // read before the snap: defenders across from receivers
const CONC=pp.NFLC.filter(q=>q.name!=='HAIL MARY');
const SIDE=new Set(['out','corner','flat','comeback']);
const FEAT=CONC.map(q=>{const rs=q.p.filter(s=>s.t!=='block');const n=rs.length||1;
 const ends=rs.map(s=>{try{const r=pp.routePath(s,s.x,s.y);const l=r.pts&&r.pts.length?r.pts[r.pts.length-1]:{x:s.x+(s.d||0),y:s.y};return l}catch(e){return{x:(s.d||0),y:s.y}}});
 return{q,n,rs,ends,quick:rs.filter(s=>(s.d||0)<=9).length/n,med:rs.filter(s=>(s.d||0)>=10&&(s.d||0)<=15).length/n,deep:rs.filter(s=>(s.d||0)>=16).length/n,side:rs.filter(s=>SIDE.has(s.t)&&(s.d||0)>=6).length/5}});
const rnd=(a,b)=>a+Math.random()*(b-a),gauss=()=>{let u=0,v=0;while(!u)u=Math.random();while(!v)v=Math.random();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)},dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const glFeat=(f,gd)=>{ /* routes that end within [goal-2, goal+8] yards past the LOS (done in the end zone), plus .25 per stacked pair (ends within 5 yards of each other sideways) */
 const e=f.rs.map((s,i)=>(s.d||0)); let c=0;e.forEach(d=>{if(d>=gd-2&&d<=gd+8)c++});
 let pr=0;for(let i=0;i<f.rs.length;i++)for(let j=i+1;j<f.rs.length;j++){const a=e[i],b=e[j];if(a>=gd-2&&b>=gd-2&&a<=gd+8&&b<=gd+8&&Math.abs(f.ends[i].y-f.ends[j].y)<=5)pr++}
 return c+.25*pr};
let FORCE=null;if(process.env.CALL!=null&&process.env.CALL!==''){if(isNaN(+process.env.CALL)){const nm=process.env.CALL.toUpperCase();FORCE=nm==='RANDOM'?'random':pp.NFLC.find(q=>q.name===nm)||null;if(!FORCE)throw new Error('unknown CALL '+process.env.CALL)}}
/* ---------- game setup (as in test.js) ---------- */
if(process.env.STDL){const d=pp.stdDraft('T');pp.stdNew(d,3)}else if(process.env.LGT)pp.lgNew(pp.lgMake("T",process.env.FMT||'NFL'),3);else pp.newFranchise("TEST",0);if(process.env.FLIP)pp.S().flip=true;
if(process.env.CPT!=null){pp.S().plays=[pp.NFLC[+process.env.CPT]];pp.S().call=0}
if(process.env.CALL!=null&&process.env.CALL!==''&&!isNaN(+process.env.CALL))pp.S().call=+process.env.CALL;
if(process.env.DEF)pp.setDef(process.env.DEF);if(process.env.LOOK)pp.setLook(process.env.LOOK);
/* ---------- bookkeeping ---------- */
const T1={n:0,tsum:0,OPEN:0,PRESS:0,MAXWAIT:0,away:0,lost:0,bytype:{}};   // throws by trigger, throw-aways, decided-but-sacked
const CALLS={},CALLCNT={run:0,pass:0},SIT={};
const READS=[],FT=[];                                                              // per snap: what the bot concluded vs the real scheme (logging only)
let errsBox=[];
/* ---------- step 1 helpers ---------- */
const arm=()=>{const s=pp.S();return s.ro&&s.ro.qb?s.ro.qb.arm:4};
const maxThrow=G=>(28+3*arm())*(G.bullet?.7:1);
function lead(G,r,extra){ /* where a thrown ball would meet r: same iteration the game's auto-lead uses (leadPoint), but also looking `extra` seconds ahead (the QB's reaction time) */
 const q=G.qb;let p={x:r.x,y:r.y},tf=dist(q,r)/pp.airSpd(r.x);
 for(let i=0;i<4;i++){p=pp.predictRec(r,extra+tf);tf=Math.max(.3,dist(q,p)/pp.airSpd(p.x))}
 return{p,tf}}
function scoreRec(G,r,ctx){
 const q=G.qb,{p,tf}=lead(G,r,ctx.rtMean),arr=ctx.rtMean+tf,h=Math.min(arr,C.PREDH);let sep=12;
 for(const d of G.defs){const dx=d.x+d.vx*h,dy=d.y+d.vy*h;const s=Math.hypot(dx-p.x,dy-p.y);if(s<sep)sep=s}
 const over=Math.max(0,dist(q,p)-maxThrow(G));
 let s=sep-C.ARMPEN*over+ctx.yardw*(p.x-G.los)-((p.y<=.8||p.y>=39.2)?C.OBPEN:0);
 if(ctx.blitz)s+=C.B_NEAR*Math.max(0,12-(p.x-G.los))-C.B_SHORT*Math.max(0,p.x-G.los-6); // vs a blitz: the short throw first
 return{r,s,sep,p}}
function throwAway(G){const q=G.qb;let best=null,bd=-1;for(const y of[.3,39.7]){const x=G.los+C.TAX;let m=99;for(const d of G.defs)m=Math.min(m,Math.hypot(d.x-x,d.y-y));if(m>bd){bd=m;best={x,y}}}
 pp.throwAt(best.x,best.y)}
/* ---------- step 2c: reading the defense ---------- */
function preRead(G){ /* before the snap, from the alignment on the field */
 const los=G.los;let deep=0,man=0;
 for(const d of G.defs)if(d.x-los>=C.DEEPD)deep++;
 const eligible=G.recs.filter(r=>r.route!=='block');
 for(const r of eligible){for(const d of G.defs){if(d.k==='DL')continue;if(Math.abs(d.y-r.y)<=2.2&&d.x-los>=0&&d.x-los<=C.MLDIST){man++;break}}}
 return{deep,man,manLook:man>=C.MLN}}
function readRush(G,P){ /* stage 1 (TREAD): who is rushing.  In this game the rushers stand still for the first 0.35 s while every cover defender backpedals or runs at once,
   so "has hardly moved, and what little he did was toward the QB" picks them out. */
 const t=G.play.t,q=G.qb;let rush=0;const set=new Set();
 G.defs.forEach((d,i)=>{const p0=P.pre.snap[i],disp=Math.hypot(d.x-p0.x,d.y-p0.y),cl=dist(p0,q)-dist(d,q);
  let nol=99;for(const o of G.ol)nol=Math.min(nol,dist(d,o)); /* v1.87: rushers now run into the line at once, so a defender who is up on a lineman and has not backed away from the QB also counts */
  if((disp<C.RUSHK*t&&cl>=C.RUSHCL*disp)||(nol<C.OLNEAR&&cl>=0)){rush++;set.add(i)}});
 return{rush,set}}
function readCover(G,P){ /* stage 2 (TMAN): man or zone, and is a deep man rotating down.  By 0.8 s a zone defender has dropped downfield to his spot; a man defender is still
   with his receiver, near where he started or closer to the line (he has not run deeper than ZDROP yards).  Few droppers = man. */
 let drop=0,rot=0,cov=0;
 G.defs.forEach((d,i)=>{if(P.rushSet.has(i))return;cov++;const p0=P.pre.snap[i],dx=d.x-p0.x;
  if(p0.x-G.los>=C.DEEPD&&dx<=-C.ROTMV)rot++;
  if(dx>=C.ZDROP)drop++});
 return{mir:cov-drop,drop,rot,cov,man:drop<=C.MANDROP}}
function truthLog(G,P,rec,stage){ /* LOGGING ONLY: the real scheme, to score the read afterwards.  Nothing here feeds a decision. */
 try{if(stage===1){P.log={def:G.def.id,rush:rec.rush,tr:G.rush.length,cv:G.cover.length,zn:G.zone.length,tm:G.cover.length>G.zone.length,deep:P.pre.deep,ml:P.pre.man,look:G.look?G.look.id:null,man:null,rot:null,mir:null};READS.push(P.log)}
  else if(P.log){Object.assign(P.log,{man:rec.man,mir:rec.mir,rot:rec.rot,cov:rec.cov})}}catch(e){errsBox.push('truthLog '+e.message)}}
/* ---------- step 2a: call a play ---------- */
function pickConcept(G,P){
 const dist1=Math.max(.5,Math.min(G.fd,100)-G.los),gd=100-G.los;
 const half1End=G.clock>G.qLen*2&&G.clock<=G.qLen*2+G.qLen*C.TWOFR,gameEnd=G.clock<=G.qLen*C.TWOFR;
 const sit=['base'];if(dist1<=C.SHORTYD)sit.push('short');if(dist1>=C.LONGYD)sit.push('long');if(gd<=C.RZ)sit.push('rz');
 if((half1End||(gameEnd&&G.me<=G.op))&&!G.pat)sit.push('twomin');
 if(P.pre.deep>=2)sit.push('hi2');else sit.push('hi1');if(P.pre.manLook)sit.push('manlook');
 const sc=FEAT.map(f=>{let s=0;for(const k of sit){const w=CALLW[k];for(const n in w){s+=w[n]*(n==='gl'?glFeat(f,gd):f[n])}}return{f,s:s+Math.random()*.01}}).sort((a,b)=>b.s-a.s);
 const top=sc.slice(0,Math.max(1,C.PICKTOP)),pk=top[Math.floor(Math.random()*top.length)];
 const key=sit.filter(x=>x!=='base'&&x!=='hi1'&&x!=='hi2'&&x!=='manlook').join('+')||'plain';SIT[key]=SIT[key]||{};SIT[key][pk.f.q.name]=(SIT[key][pk.f.q.name]||0)+1;
 return pk.f.q}
function applyCall(q){const S=pp.S();S.plays=[q];S.call=0;pp.openCalls();const b=w.document.querySelector('#pcs [data-p="0"]');if(b){b.click();const b2=w.document.querySelector('#pcs [data-p="0"]');if(b2&&pp.PC.on)b2.click()}else errsBox.push('call button missing');CALLS[q.name]=(CALLS[q.name]||0)+1}
function runOrPass(G,run){
 const dist1=Math.max(.5,Math.min(G.fd,100)-G.los),tot=CALLCNT.run+CALLCNT.pass,share=tot?CALLCNT.run/tot:run;
 let p=Math.min(.9,Math.max(.05,run+C.SHARE_K*(run-share)));
 if(G.down===3&&dist1>=C.LONG3)p=0;else if(G.down===3&&dist1<=C.SHORT3)p=Math.min(.9,p*C.RUN3SHORT);else if(dist1<=C.SHORTYD)p=Math.min(.9,p*C.RUNSHORT);
 return Math.random()<p?'run':'pass'}
/* ---------- the per-tick smart passer ---------- */
function smartTick(G,P){
 const p=G.play,t=p.t;
 if(!P.rt)P.rt=rnd(RTLO,RTHI);
 /* the read, once, at TREAD */
 if(STEP>=2&&!P.read&&t>=C.TREAD){const r=readRush(G,P);P.read=r;P.rushSet=r.set;P.blitz=r.rush>=C.BLITZN;truthLog(G,P,r,1)}
 if(STEP>=2&&P.read&&!P.cover&&t>=C.TMAN){const c=readCover(G,P);P.cover=c;P.man=c.man;P.zone=!c.man;P.rot=c.rot>0;truthLog(G,P,c,2)}
 if(P.pending){if(t>=P.pending.at)fire(G,P);return}
 if(t<P.next)return;P.next=t+C.TICK;
 const blitz=!!P.blitz,minwait=blitz?C.B_MINWAIT:(STEP>=2&&C.READWAIT?Math.max(C.MINWAIT,C.TMAN):C.MINWAIT),open=blitz?C.B_OPEN:C.OPEN,press=C.PRESS*(blitz?C.B_PRESS:1);
 if(t<minwait)return;
 const ctx={rtMean:(RTLO+RTHI)/2,blitz,yardw:(P.man?C.M_YARDW:P.zone?C.Z_YARDW:C.YARDW)+(P.rot?C.ROTYW:0)};
 let best=null;for(const r of G.recs){if(r.route==='block')continue;const sr=scoreRec(G,r,ctx);if(!best||sr.s>best.s)best=sr}
 if(!best)return;
 const q=G.qb;let dq=99;for(const d of G.defs){const s=dist(d,q);if(s<dq)dq=s}
 let why=null;if(best.s>=open)why='OPEN';else if(dq<=press)why='PRESS';else if(t>=C.MAXWAIT)why='MAXWAIT';
 if(why)P.pending={at:t+P.rt,why,r:best.r}}
function fire(G,P){
 const why=P.pending.why;let r=P.pending.r,away=false;
 if(why!=='OPEN'){ /* deadline: look again as the ball comes out */
  const ctx={rtMean:0,blitz:!!P.blitz,yardw:(P.man?C.M_YARDW:P.zone?C.Z_YARDW:C.YARDW)+(P.rot?C.ROTYW:0)};let best=null;
  for(const x of G.recs){if(x.route==='block')continue;const sr=scoreRec(G,x,ctx);if(!best||sr.s>best.s)best=sr}
  if(!best||best.sep<C.DEAD)away=true;else r=best.r}
 const t=G.play.t;T1.n++;T1.tsum+=t;
 if(away){T1.away++;T1[why]++;throwAway(G);return}
 T1[why]++;
 const {p}=lead(G,r,0);
 pp.throwAt(p.x+gauss()*C.AIMERR,p.y+gauss()*C.AIMERR)}
/* ---------- game loop ---------- */
const HALFS={n:0};var PAT={},KS={};let guard0=0;
function playGame(strategy){
 if(process.env.DL)pp.S().diff=+process.env.DL;pp.startGame();let guard=0;let P=null;const g0={n:T1.n,t:T1.tsum,op:T1.OPEN,pr:T1.PRESS,mx:T1.MAXWAIT,aw:T1.away};
 while(pp.G().mode!=='over'&&guard++<200000){
  const G=pp.G();
  if(G.mode==='half'){HALFS.n++;w.document.getElementById('bHalf').click();continue}
  if(G.mode==='patchoice'){const two=Math.random()<.5;PAT.pending={two,me0:G.me};(two?w.__pp.goForTwo():w.__pp.startKickAim('xp'));}
  else if(G.mode==='banner'&&G.bn&&G.bn.t==='OPPONENT DRIVE'&&PAT.pending){const k=PAT.pending.two?'two':'xp';PAT[k]=PAT[k]||[0,0];PAT[k][0]++;PAT[k][1]+=(G.me-PAT.pending.me0);PAT.pending=null}
  if(G.mode==='kickaim'){const a=G.ka;const pw=Math.min(1,a.dist/a.maxR*1.04);const ao=-a.wind*a.dist*.014;pp.kickFire(-ao*10,140*pw);}
  else if(G.mode==='presnap'){
   P=null;
   if(G.down===4){ if(G.los>=55)pp.doKick('fg');else pp.doKick('punt'); }   // as the old bot (it never goes for it)
   else if(!SMART){pp.snap(Math.random()<strategy.run?'run':'pass')}
   else{
    const pre=preRead(G);let type;
    if(STEP>=2){type=runOrPass(G,strategy.run);CALLCNT[type]++}
    else type=Math.random()<strategy.run?'run':'pass';
    if(type==='pass'){if(FORCE&&FORCE!=='random')applyCall(FORCE);else if(!FORCE&&STEP>=2)applyCall(pickConcept(G,{pre}))}
    const G2=pp.G();pre.snap=G2.defs.map(d=>({x:d.x,y:d.y,k:d.k}));pre.recs0=G2.recs.map(r=>({x:r.x,y:r.y}));   // positions at the snap, after the call is in
    P={pre,next:0,pending:null,read:null,cover:null,rushSet:new Set(),blitz:false,man:false,zone:false,rot:false,log:null};
    pp.snap(type);
   }
  }else if(G.mode==='live'&&G.play&&G.play.phase==='back'){
   if(!SMART){if(G.play.t>strategy.wait){
     let best=null,bd=-1;for(const r of G.recs){let dd=99;for(const d of G.defs)dd=Math.min(dd,Math.hypot(d.x-r.x,d.y-r.y));const sc=dd+(r.x-G.los)*0.08;if(sc>bd){bd=sc;best=r}}
     if(process.env.BUL&&Math.random()<+process.env.BUL){pp.G().bullet=true}
     T1.n++;T1.tsum+=G.play.t;pp.throwTo(best)}}
   else if(P&&G.play.type==='pass')smartTick(G,P);
  }
  pp.update(0.033);
 }
 const G=pp.G();return {me:G.me,op:G.op,st:G.st,thr:T1.n-g0.n,tt:T1.tsum-g0.t,open:T1.OPEN-g0.op,press:T1.PRESS-g0.pr,mx:T1.MAXWAIT-g0.mx,aw:T1.away-g0.aw}}
const out=[];const t0=Date.now();
for(let i=0;i<(+process.argv[2]||30);i++){ if(pp.S().over){break}
 const r=playGame({run:+(process.argv[3]||0.35),wait:1.2});out.push(r);
 if(pp.S().over){if(process.env.STDL){const d=pp.stdDraft('T');pp.stdNew(d,3)}else if(process.env.LGT)pp.lgNew(pp.lgMake('T',process.env.FMT||'NFL'),3);else pp.newFranchise('TEST',0);if(process.env.CALL!=null&&process.env.CALL!==''&&!isNaN(+process.env.CALL))pp.S().call=+process.env.CALL}
}
/* ---------- report ---------- */
const N=out.length,sum=f=>out.reduce((a,o)=>a+f(o),0);
const tot=out.reduce((a,o)=>{a.comp+=o.st.comp;a.att+=o.st.att;a.pyd+=o.st.pyd;a.ryd+=o.st.ryd;a.to+=o.st.to;a.ints+=o.st.ints||0;a.sacks+=o.st.sacks||0;return a},{comp:0,att:0,pyd:0,ryd:0,to:0,ints:0,sacks:0});
const wins=out.filter(o=>o.me>o.op).length;
const RES={bot:SMART?'smart'+(STEP>=2?'12':'1'):'old',games:N,wins,pf:sum(o=>o.me)/N,pa:sum(o=>o.op)/N,comp:tot.comp,att:tot.att,cp:tot.comp/Math.max(1,tot.att)*100,ints:tot.ints,intp:tot.ints/Math.max(1,tot.att)*100,
 pyd:tot.pyd/N,ryd:tot.ryd/N,sacks:tot.sacks,sacksPG:tot.sacks/N,to:tot.to,
 throws:T1.n,ttt:T1.n?T1.tsum/T1.n:0,open:T1.OPEN,press:T1.PRESS,maxwait:T1.MAXWAIT,away:T1.away,scrambles:0,
 secs:(Date.now()-t0)/1000,errors:errs.length+errsBox.length};
console.log(`bot=${RES.bot} games ${N} wins ${wins} pf ${RES.pf.toFixed(1)} pa ${RES.pa.toFixed(1)} | comp ${tot.comp}/${tot.att} ${RES.cp.toFixed(0)}% | ints ${tot.ints} (${RES.intp.toFixed(1)}%) | pass yd/g ${RES.pyd.toFixed(0)} rush yd/g ${RES.ryd.toFixed(0)} | sacks ${tot.sacks} (${RES.sacksPG.toFixed(2)}/g) | time to throw ${RES.ttt.toFixed(2)}s | throws OPEN ${T1.OPEN} PRESS ${T1.PRESS} MAXWAIT ${T1.MAXWAIT} away ${T1.away} | ${RES.secs.toFixed(0)}s`);
console.log('errors',errs.slice(0,3),errsBox.slice(0,3));
if(SMART&&STEP>=2){
 const n=READS.length;if(n){const R2=READS.filter(r=>r.man!==null),ex=READS.filter(r=>r.rush===r.tr).length,w1=READS.filter(r=>Math.abs(r.rush-r.tr)<=1).length;
  const bl=READS.filter(r=>r.tr>=C.BLITZN),nb=READS.filter(r=>r.tr<C.BLITZN);
  const mn=R2.filter(r=>r.tm),zn=R2.filter(r=>!r.tm);
  RES.read={n,rushExact:ex/n,rushWithin1:w1/n,blitzRecall:bl.length?bl.filter(r=>r.rush>=C.BLITZN).length/bl.length:null,blitzFalse:nb.length?nb.filter(r=>r.rush>=C.BLITZN).length/nb.length:null,
   meanSeen:READS.reduce((a,r)=>a+r.rush,0)/n,meanTrue:READS.reduce((a,r)=>a+r.tr,0)/n,
   n2:R2.length,manAcc:R2.length?R2.filter(r=>r.man===r.tm).length/R2.length:null,manRecall:mn.length?mn.filter(r=>r.man).length/mn.length:null,zoneRecall:zn.length?zn.filter(r=>!r.man).length/zn.length:null,
   pressLookTrueMan:(()=>{const p=READS.filter(r=>r.ml>=C.MLN);return p.length?p.filter(r=>r.tm).length/p.length:null})(),rotRate:R2.length?R2.filter(r=>r.rot>0).length/R2.length:null,twoHigh:READS.filter(r=>r.deep>=2).length/n,manLook:READS.filter(r=>r.ml>=C.MLN).length/n};
  const bs={};for(const r of READS){const b=bs[r.def]=bs[r.def]||{n:0,rs:0,rt:0,exact:0,n2:0,man:0,tm:0,ok:0,rot:0};b.n++;b.rs+=r.rush;b.rt+=r.tr;b.exact+=r.rush===r.tr?1:0;if(r.man!==null){b.n2++;b.man+=r.man?1:0;b.tm+=r.tm?1:0;b.ok+=r.man===r.tm?1:0;b.rot+=r.rot>0?1:0}}
  RES.readByScheme=bs;console.log('READ',JSON.stringify(RES.read))}
 RES.calls=CALLS;RES.sit=SIT;RES.runShare=CALLCNT.run/Math.max(1,CALLCNT.run+CALLCNT.pass);
 if(process.env.DUMPFT)fs.writeFileSync(process.env.DUMPFT,JSON.stringify(FT));if(process.env.DUMPREADS)fs.writeFileSync(process.env.DUMPREADS,JSON.stringify(READS))}
console.log('RESULT '+JSON.stringify(RES));
process.exit(0)
