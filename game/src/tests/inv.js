/* GAME RULES ON EVERY FRAME (Gameplay, foundation job 2, bulletin #139). Headless: engine.js only, no page.
   usage:  node inv.js [engine.js] [games]        (default: ../../engine.js, 8 games; exit 1 on any broken rule)
   As a library (scen/scen.js, Bots' shake-out):  const INV=require('./inv.js');
     INV.load(enginePath, seed)        -> {E, X, ENG, M}: a fresh engine with a seeded Math.random; X = internals for tests (sitGo, kneelOK, motCan, ...)
     INV.watch(E, X, ENG, label)       -> a checker: .frame() after every E.step, .end() when the game is over, .bad = [] the broken rules (first 20)
     INV.play(E, X, ENG, M, opts)      -> plays to the end with the tests' bot plus random-but-legal inputs (calls, timeouts, MOTION, KNEEL, onside, jukes);
                                          returns {over, me, op, steps, trace, bad}
   THE RULES (checked every frame):
     R1  11 a side in pre-snap and live play: 5 OL + QB + 5 receivers, 11 defenders.
     R2  pre-snap on my ball: down 1-4; the spot inside the field (0 < los < 100); the first-down line past the spot and no further than the goal line.
     R3  every player position and the ball state are finite numbers, players on the field (x -15..125, y -5..45; the end zones and a little run-out).
     R4  the score only goes up, by a legal amount: mine by 1, 2, 3 or 6; theirs by 1, 2, 3, 6, 7 or 8 (their drives are simmed: TD + try in one step).
     R5  the clock is a finite number, never below 0, and never runs backward (except the jump to the overtime clock, and the v3.60 rule: my timeout before the snap
         gives back the instant 5 s run-off of the last play, so the clock goes back up by up to 5 s).
     R6  possession changes only with a reason in the events since the last change (turnover, kick, half, their drive, downs, a score, a takeaway);
         before the first snap or kick of the game (the coin toss) it may change freely.
     R7  the game ends (mode 'over') within the step budget.
     R8  overtime is sudden death: after the first score in overtime there is no other snap before the game ends.
     R9  the same seed gives the same game (play() twice: same trace).  */
const fs=require('fs'),path=require('path');
const DEF_ENGINE=[path.join(__dirname,'../../engine.js'),path.join(__dirname,'../engine.js'),'/home/claude/pp/engine.js'].find(p=>fs.existsSync(p));
const EVK=['SNAP','THROW','CATCH','INCOMPLETE','INT','JUKE_TRY','JUKE','BROKEN_TACKLE','TACKLE','WHISTLE','PLAY_END','FIRST_DOWN','BIG_PLAY','SACK','TURNOVER','DOWNS','SAFETY',
 'TOUCHDOWN','TD_PARTY','TWO_PT','THEY_SCORE','OPP_DRIVE','KICK','KICK_RESULT','ONSIDE','D_SACK','D_TAKEAWAY','D_PICK_SIX','D_THEY_SCORE','BANNER','HALF','FINAL','ASK_DEFENSE','PLAY_RESULT','MOTION','MOTION_SET','TIP'];
const POSS_OK=new Set(['TURNOVER','DOWNS','SAFETY','TOUCHDOWN','TWO_PT','THEY_SCORE','OPP_DRIVE','KICK','KICK_RESULT','ONSIDE','D_TAKEAWAY','D_PICK_SIX','D_THEY_SCORE','HALF','FINAL','ASK_DEFENSE','INT']);
const TXT={};
function load(file,seed){file=file||DEF_ENGINE;if(!TXT[file])TXT[file]=fs.readFileSync(file,'utf8').replace('root.PPENGINE={',
  'root.__ENG=ENG;root.__x={sitGo:(o,q)=>{SIT_GO=sitNorm(o,q)},kneelOK,kneelSug,motCan,callPlay,startOT,DIFF,setDiff:v=>{S.diff=v},endPlay,DEF_BASIC_IDS};root.PPENGINE={');
 const M=Object.create(Math);let s=((seed>>>0)%2147483646)+1;M.random=()=>{s=(s*16807)%2147483647;return(s-1)/2147483646};
 const g={};new Function('Math','console','globalThis',TXT[file])(M,{log(){},warn(){},error(){}},g);return{E:g.PPENGINE,X:g.__x,ENG:g.__ENG,M}}
/* the engine keeps one handler per event (engOn replaces): wrap whatever is there so the game's own handlers (HALF, FINAL, ASK_DEFENSE) still run */
function tap(ENG,fn){for(const k of EVK){const o=ENG.on[k];if(o&&o.__inv)continue;const f=function(d){fn(k,d);return o?o(d):undefined};f.__inv=1;ENG.on[k]=f}}
const fin=v=>typeof v==='number'&&isFinite(v);
function watch(E,X,ENG,label){const G0=()=>E.G();const c={bad:[],evs:[],label:label||'',n:0};let p=null,otScored=false;
 const fail=(r,m)=>{if(c.bad.length<20)c.bad.push(r+' '+m+' (step '+c.n+', '+(c.label)+')')};
 c.event=k=>{c.evs.push(k);if(k==='SNAP'||k==='KICK')c.snapped=true;if(k==='SNAP'&&otScored)fail('R8','a snap after the first overtime score')};
 c.frame=()=>{const G=G0();c.n++;if(!G)return;
  /* re-wrap: newGame / a situation start can replace the handlers */
  tap(ENG,c.event);
  const live=G.mode==='presnap'||G.mode==='live';
  if(live){
   if(!G.qb||(G.ol||[]).length!==5||(G.recs||[]).length!==5||(G.defs||[]).length!==11)fail('R1','not 11 a side: ol '+(G.ol||[]).length+' recs '+(G.recs||[]).length+' defs '+(G.defs||[]).length);
   for(const q of[G.qb,...(G.ol||[]),...(G.recs||[]),...(G.defs||[])]){if(!q)continue;if(!fin(q.x)||!fin(q.y)){fail('R3','a player at NaN ('+q.x+','+q.y+') mode '+G.mode);break}
    if(q.x<-15||q.x>125||q.y<-5||q.y>45){fail('R3','a player off the field ('+q.x.toFixed(1)+','+q.y.toFixed(1)+') mode '+G.mode);break}}}
  if(G.mode==='presnap'&&G.poss==='me'&&!G.pat&&!G.dfo){if(!(G.down>=1&&G.down<=4))fail('R2','down '+G.down);if(!(G.los>0&&G.los<100))fail('R2','spot '+G.los);
   if(!(G.fd>G.los&&G.fd<=100))fail('R2','first-down line '+G.fd+' with the spot at '+G.los)}
  if(!fin(G.me)||!fin(G.op))fail('R4','score not a number '+G.me+'-'+G.op);
  if(!fin(G.clock)||G.clock<0)fail('R5','clock '+G.clock);
  if(p){const dm=G.me-p.me,dop=G.op-p.op;if(dm&&![1,2,3,6].includes(dm))fail('R4','my score moved by '+dm);if(dop&&![1,2,3,6,7,8].includes(dop))fail('R4','their score moved by '+dop);
   if(p.ot&&(dm||dop))otScored=true;
   const toBack=G.to&&p.tome!=null&&G.to.me<p.tome&&G.clock-p.clock<=5.01;   /* v3.60 design: a timeout before the snap gives back the instant 5 s run-off */
   if(fin(G.clock)&&fin(p.clock)&&G.clock>p.clock+1e-9&&!(G.ot&&!p.ot)&&!toBack)fail('R5','the clock ran backward '+p.clock.toFixed(2)+' -> '+G.clock.toFixed(2)+' (mode '+G.mode+')');
   if(G.poss!==p.poss){if(c.snapped&&!c.evs.some(k=>POSS_OK.has(k)))fail('R6','possession '+p.poss+' -> '+G.poss+' with only '+(c.evs.slice(-6).join('/')||'no events'));c.evs.length=0}}
  p={me:G.me,op:G.op,clock:G.clock,poss:G.poss,ot:!!G.ot,tome:G.to?G.to.me:null}};
 c.end=(over)=>{if(!over)fail('R7','the game did not end in '+c.n+' steps (mode '+(G0()&&G0().mode)+')')};
 return c}
/* the tests' bot (engine-api engBot) plus random-but-legal inputs */
function play(E,X,ENG,M,o){o=o||{};const G0=()=>E.G();if(!o.noNew)E.newGame(o.dfo?{dfo:true}:{});if(o.diff&&X.setDiff)X.setDiff(o.diff);const G=G0();if(o.seedRs!=null)G.rs=o.seedRs;
 const w=watch(E,X,ENG,o.label);tap(ENG,w.event);const trace=[];const H=E.hooks,S=E.S(),rn=M.random,cap=o.cap||60000;let pm=null,n=0;
 while(G0().mode!=='over'&&n++<cap){const g=G0();
  if(o.mash&&g.mode!==pm){   /* once per new pre-snap / kickoff: the odd legal input */
   if(g.mode==='presnap'&&g.poss==='me'&&!g.dfo){const r=rn();
    if(r<.25&&S.plays&&S.plays.length){S.call=Math.floor(rn()*S.plays.length);try{H.applyCall()}catch(e){}}
    else if(r<.32)E.INP.timeout();else if(r<.45)E.INP.motion();else if(r<.55)E.INP.call('kneel')}
   if(g.mode==='kickoff'&&rn()<.15)E.INP.call('onside')}
  if(o.mash&&g.mode==='live'&&rn()<.01){const r=rn();if(r<.5)E.INP.juke();else E.INP.bullet()}
  pm=g.mode;E.bot(rn);E.step(.033);w.frame();
  if(o.trace&&g.mode!==pm)trace.push(g.mode+':'+g.me+'-'+g.op+':'+(g.clock|0))}
 const g=G0();w.end(g.mode==='over');return{over:g.mode==='over',me:g.me,op:g.op,steps:n,trace:trace.join('|'),bad:w.bad}}
module.exports={load,watch,play,tap,DEF_ENGINE};
if(require.main===module){const file=process.argv[2]||DEF_ENGINE,N=+(process.argv[3]||8);let fails=0,t0=Date.now();
 const ok=(c,m)=>{if(!c)fails++;console.log((c?'ok   ':'FAIL ')+m)};
 for(let i=0;i<N;i++){const seed=1000+i*7919,o={mash:i%2===1,dfo:i%4===3,diff:[1,5,10][i%3],trace:true,label:'seed '+seed};
  const A=load(file,seed),a=play(A.E,A.X,A.ENG,A.M,o);const B=load(file,seed),b=play(B.E,B.X,B.ENG,B.M,o);
  const what=(o.dfo?'DEFENSE ONLY':'exhibition')+(o.mash?' + random inputs':'')+', L'+o.diff+', seed '+seed;
  ok(a.bad.length===0,what+': '+a.me+'-'+a.op+' in '+a.steps+' steps, every rule held'+(a.bad.length?'\n       '+a.bad.join('\n       '):''));
  ok(a.trace===b.trace&&a.steps===b.steps,what+': the same seed gives the same game (R9)')}
 console.log((fails?fails+' FAILED':'ALL OK')+' ('+((Date.now()-t0)/1000).toFixed(1)+' s)');process.exit(fails?1:0)}
