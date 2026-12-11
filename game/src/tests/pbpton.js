/* v2.15/v2.21: opponent-drive play-by-play screen (v2.21: it waits for CONTINUE, nothing goes on by itself). usage: node pbpt.js   (needs the build in /home/claude/pp; real Chrome, 844x390)
   Checks: lines stream in about 2 s for 11 and 4 plays then it STAYS until CONTINUE (6 s, SKIP, tap, reduced motion, hidden page all wait), the numbers after the screen equal the old banner path (__PBPOFF),
   PLAY DETAIL OFF keeps the banner, reduced motion shows the final state, leaving the game / a hidden page removes the screen. SHOTS=1 also writes screenshots. */
const {chromium}=require('playwright');const fs=require('fs');
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
const MB='window.__mb=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};';
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const open=async(o,off)=>{const ctx=await b.newContext(Object.assign({viewport:{width:844,height:390},hasTouch:true,isMobile:true},o||{}));await ctx.addInitScript(MB+'window.__DRV=1;window.__PBPOFF='+(off?'true':'false'));
  const p=await ctx.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.goto('file:///home/claude/pp/index.html');await p.waitForTimeout(300);
  await p.evaluate(()=>{Math.random=window.__mb(7);const pp=window.__pp;pp.lgNew(pp.lgMake('TN','NFL'),3);pp.startGame();let g=0;while(pp.G().mode!=='presnap'&&g++<4000)pp.update(.2)});
  /* a game can open with the opponent's drive (kick-off); since v2.21 its report waits for CONTINUE, so press it */
  for(let k=0;k<400;k++){const st=await p.evaluate(()=>{const pp=window.__pp;return pp.G().mode==='presnap'&&!pp.PBP.on?2:(pp.PBP.on&&pp.PBP.fin?1:0)});if(st===2)break;if(st===1)await p.click('#pbGo');await p.waitForTimeout(50)}
  await p.waitForFunction(()=>window.__pp.G().mode==='presnap'&&!window.__pp.PBP.on,null,{timeout:12000,polling:50});
  await p.evaluate(()=>{const pp=window.__pp;const G=pp.G(),S=pp.S();S.diff=5;S.r.def=3;G.opp.off=6;G.me=0;G.op=0;G.home=true;G.ot=false;G.clock=G.qLen*3+40});
  return{ctx,p}};
 const seedFor=(p,n,kind)=>p.evaluate(([n,kind])=>{const pp=window.__pp;for(let sd=1;sd<20000;sd++){pp.G().dseed=sd;const s=pp.simOppDrv(25,null);if((n===0||(s.plays===n&&s.pl.length===n))&&s.pl.length>=3&&(!kind||s.sub===kind))return sd}return -1},[n,kind]);
 /* runs one drive; returns timing + the state after it */
 const run=async(p,sd,act)=>{await p.evaluate(sd=>{const pp=window.__pp;window.__t0=performance.now();window.__t1=0;window.__max=0;window.__sawpbp=0;window.__si=setInterval(()=>{const G=pp.G();if(pp.PBP.on){window.__sawpbp=1;(window.__lg=window.__lg||[]).push(Math.round(performance.now()-window.__t0)+':'+G.mode+':'+pp.dtIsOn())}if(!window.__t1&&G&&G.poss!=='opp')window.__t1=performance.now()},5);
   pp.G().dseed=sd;window.__DRV=1;pp.oppDrive(25,null);window.__after=null},sd);
  if(act)await act(p);
  await p.waitForFunction(()=>window.__t1||(performance.now()-window.__t0>6000),null,{timeout:9000,polling:20});
  await p.waitForTimeout(1600);
  return p.evaluate(()=>{const pp=window.__pp,G=pp.G();clearInterval(window.__si);return{ms:window.__t1?window.__t1-window.__t0:-1,seen:!!window.__sawpbp,lg:(window.__lg||[]).slice(0,3),clock:G.clock,me:G.me,op:G.op,mode:G.mode,poss:G.poss,los:G.los,dn:G.down,pbp:document.getElementById('pbp').classList.contains('on'),pbpon:window.__pp.PBP.on,err:window.__pbperr||null}})};
 const cases=[['11-play',11,'td'],['4-play',4,'punt']];
 const st0=p=>p.evaluate(()=>{const pp=window.__pp,G=pp.G();return{on:pp.PBP.on,fin:pp.PBP.fin,mode:G.mode,poss:G.poss,btn:(document.getElementById('pbGo')||{}).textContent,n:document.querySelectorAll('#pbL .pr').length,cls:document.getElementById('pbp').classList.contains('on'),clock:G.clock,op:G.op,me:G.me,los:G.los}});
 /* start a drive and return at once (no waiting for it to end) */
 const start=(p,sd)=>p.evaluate(sd=>{window.__pp.G().dseed=sd;window.__t0=performance.now();window.__pp.oppDrive(25,null)},sd);
 /* after the screen goes on: wait for the next state and read it */
 const after=async p=>{await p.waitForFunction(()=>!window.__pp.PBP.on&&window.__pp.G().poss!=='opp',null,{timeout:6000,polling:20});await p.waitForTimeout(1600);return st0(p)};
 for(const [nm,n,kind] of cases){
  let sd;
  {const{ctx,p}=await open(null,false);sd=await seedFor(p,n,kind);if(sd<0)sd=await seedFor(p,n,null);ok(sd>0,nm+': found a drive with '+n+' plays (seed '+sd+')');await ctx.close()}
  /* old banner path */
  let base;{const{ctx,p}=await open(null,true);base=await run(p,sd);ok(base.ms>2400&&base.ms<3300&&!base.seen,nm+': __PBPOFF uses the old banner ('+Math.round(base.ms)+' ms, no pbp)');ctx.close()}
  const same=(r,t)=>ok(r.clock===base.clock&&r.me===base.me&&r.op===base.op&&r.los===base.los&&r.poss===base.poss&&r.mode===base.mode,nm+': '+t+': clock/score/next spot equal the banner run ('+[r.clock,r.me,r.op,r.los,r.poss,r.mode]+' vs '+[base.clock,base.me,base.op,base.los,base.poss,base.mode]+')');
  /* left alone: the lines stream, then it STAYS (nothing goes on by itself), CONTINUE goes on */
  {const{ctx,p}=await open(null,false);await start(p,sd);
   await p.waitForFunction(()=>window.__pp.PBP.fin===1,null,{timeout:4000,polling:10});const tf=await p.evaluate(()=>performance.now()-window.__t0);
   ok(tf>=1100&&tf<=2300,nm+': the last line is in after '+Math.round(tf)+' ms (1100 to 2300)');
   await p.waitForTimeout(6000);let s1=await st0(p);
   ok(s1.on===1&&s1.fin===1&&s1.mode==='pbp'&&s1.poss==='opp'&&s1.cls&&s1.btn==='CONTINUE'&&s1.n===n,nm+': 6 s later the screen is still up, CONTINUE, all '+n+' rows ('+JSON.stringify(s1)+')');
   const res=await p.evaluate(()=>document.getElementById('pbR').textContent);ok(res.length>10,nm+': the result bar is showing ('+res.slice(0,60)+')');
   await p.click('#pbGo');const r=await after(p);same(r,'CONTINUE');ok(!r.cls&&!p.errs.length&&!(await p.evaluate(()=>window.__pbperr)),nm+': overlay gone, no errors '+p.errs.join('|'));await ctx.close()}
  /* SKIP: jumps to the final state and WAITS there */
  {const{ctx,p}=await open(null,false);await start(p,sd);await p.waitForTimeout(250);
   ok((await st0(p)).btn==='SKIP',nm+': button reads SKIP while lines run');
   await p.click('#pbGo');await p.waitForTimeout(60);let s1=await st0(p);ok(s1.fin===1&&s1.btn==='CONTINUE'&&s1.n===n,nm+': SKIP jumps to the final state ('+s1.n+' rows, '+s1.btn+')');
   await p.waitForTimeout(3000);s1=await st0(p);ok(s1.on===1&&s1.mode==='pbp'&&s1.poss==='opp',nm+': after SKIP it waits (3 s later still up)');
   await p.click('#pbGo');const r=await after(p);same(r,'SKIP then CONTINUE');await ctx.close()}
  /* tap anywhere: skips while lines come, then waits; a second tap goes on */
  {const{ctx,p}=await open(null,false);await start(p,sd);await p.waitForTimeout(250);
   await p.touchscreen.tap(400,200);await p.waitForTimeout(80);let s1=await st0(p);ok(s1.fin===1&&s1.on===1,nm+': a tap anywhere jumps to the end');
   await p.waitForTimeout(3000);s1=await st0(p);ok(s1.on===1&&s1.mode==='pbp'&&s1.poss==='opp',nm+': that tap did not also go on (3 s later still up)');
   await p.touchscreen.tap(400,200);const r=await after(p);same(r,'second tap');await ctx.close()}
  /* reduced motion: final state at once, waits */
  {const{ctx,p}=await open({reducedMotion:'reduce'},false);await start(p,sd);await p.waitForTimeout(120);let s1=await st0(p);
   ok(s1.fin===1&&s1.n===n&&s1.btn==='CONTINUE',nm+': reduced motion shows the final state at once ('+s1.n+' of '+n+' rows)');
   await p.waitForTimeout(3500);s1=await st0(p);ok(s1.on===1&&s1.mode==='pbp'&&s1.poss==='opp',nm+': reduced motion waits (3.5 s later still up, no 1.2 s timer)');
   await p.click('#pbGo');const r=await after(p);same(r,'reduced motion CONTINUE');await ctx.close()}
  /* a hidden page does not go on by itself, the report is there when the player comes back */
  {const{ctx,p}=await open(null,false);await start(p,sd);await p.waitForTimeout(300);
   await p.evaluate(()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'))});
   await p.waitForTimeout(3500);let s1=await st0(p);ok(s1.on===1&&s1.poss==='opp'&&s1.mode==='pbp',nm+': a hidden page does not go on by itself ('+JSON.stringify(s1)+')');
   await p.evaluate(()=>{Object.defineProperty(document,'hidden',{value:false,configurable:true});document.dispatchEvent(new Event('visibilitychange'))});await p.waitForTimeout(300);
   s1=await st0(p);ok(s1.on===1&&s1.cls&&s1.fin===1&&s1.n===n,nm+': back on the page the report is still there, complete ('+s1.n+' rows)');
   await p.click('#pbGo');const r=await after(p);same(r,'after the hidden page');await ctx.close()}
 }
 /* PLAY DETAIL off keeps the banner (it goes on by itself) */
 {const{ctx,p}=await open(null,false);await p.evaluate(()=>window.__pp.dtSet(false));const sd=await seedFor(p,4,null);const r=await run(p,sd);ok(!r.seen&&r.ms>2400&&r.ms<3300,'PLAY DETAIL OFF: old banner that goes on by itself, no screen ('+Math.round(r.ms)+' ms, seen '+r.seen+')');await ctx.close()}
 /* leaving the game */
 {const{ctx,p}=await open(null,false);const sd=await seedFor(p,11,null);
  await start(p,sd);await p.waitForTimeout(300);
  ok(await p.evaluate(()=>window.__pp.PBP.on===1&&document.getElementById('pbp').classList.contains('on')),'screen is up mid-drive');
  await p.evaluate(()=>window.__pp.renderHub());await p.waitForTimeout(400);
  const st=await p.evaluate(()=>({on:window.__pp.PBP.on,cls:document.getElementById('pbp').classList.contains('on'),vis:getComputedStyle(document.getElementById('pbp')).display,html:document.getElementById('pbp').innerHTML.length}));
  ok(!st.on&&!st.cls&&st.vis==='none'&&st.html===0,'leaving the game removes the screen and its timers ('+JSON.stringify(st)+')');
  await p.waitForTimeout(2500);ok(!p.errs.length&&!(await p.evaluate(()=>window.__pbperr)),'nothing fires after leaving, no errors');await ctx.close()}
 /* leaving the game while the finished report waits */
 {const{ctx,p}=await open(null,false);const sd=await seedFor(p,4,null);
  await start(p,sd);await p.waitForFunction(()=>window.__pp.PBP.fin===1,null,{timeout:4000,polling:10});await p.waitForTimeout(500);
  await p.evaluate(()=>window.__pp.renderHub());await p.waitForTimeout(400);
  const st=await p.evaluate(()=>({on:window.__pp.PBP.on,cls:document.getElementById('pbp').classList.contains('on'),html:document.getElementById('pbp').innerHTML.length}));
  ok(!st.on&&!st.cls&&st.html===0,'leaving the game while the report waits removes it ('+JSON.stringify(st)+')');
  await p.waitForTimeout(1500);ok(!p.errs.length&&!(await p.evaluate(()=>window.__pbperr)),'nothing fires after leaving, no errors');await ctx.close()}
 /* screenshots (SHOTS=1) */
 if(process.env.SHOTS){fs.mkdirSync('/tmp/pbp',{recursive:true});
  for(const [nm,n,kind,when] of [['mid',11,'td',900],['td',11,'td',-1],['punt',0,'punt',-1]]){
   const{ctx,p}=await open(null,false);let sd=await seedFor(p,n,kind);if(sd<0)sd=await seedFor(p,n,null);
   await p.evaluate(sd=>{window.__pp.G().dseed=sd;window.__pp.oppDrive(25,null)},sd);
   if(when>0)await p.waitForTimeout(when);else{await p.waitForFunction(()=>window.__pp.PBP.fin===1,null,{timeout:4000,polling:10});await p.waitForTimeout(250)}
   await p.screenshot({path:'/tmp/pbp/'+nm+'.png'});await ctx.close()}}
 await b.close();console.log(fails?'FAILURES: '+fails:'FAILURES: 0');process.exit(fails?1:0)})();
