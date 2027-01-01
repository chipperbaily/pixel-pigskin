/* v4.99 (#206 F): REPLAY's SIDE / BEHIND QB switch. usage: node rplbq-check.js [--shots] */
const {chromium}=require('playwright');const URL='file:///home/claude/pp/index.html';let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};const SH=process.argv.includes('--shots');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const errs=[];
 for(const[sty,vp]of[['standard',{width:844,height:390}],['casual',{width:1180,height:820}]]){const W=sty+' '+vp.width;
  const c=await b.newContext({viewport:vp});await c.addInitScript(s=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style',s);window.__TITLE=1},sty);
  const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(URL);await p.waitForFunction(()=>window.__pp);
  await p.evaluate(()=>{const pp=window.__pp;pp.ttlShow(true);pp.xhQuick()});
  const toSnap=()=>p.evaluate(async()=>{const pp=window.__pp;for(let i=0;i<300;i++){const G=pp.G();if(G&&G.mode==='presnap'&&G.poss==='me'&&!(pp.BEAT&&pp.BEAT.on))return true;if(G&&G.mode==='kickoff')pp.kickDeep();if(G&&G.bn)G.bn.left=0;if(pp.BEAT)pp.BEAT.on=null;await new Promise(r=>setTimeout(r,50))}return false});
  await toSnap();await p.evaluate(()=>{const pp=window.__pp,S=pp.S(),i=S.plays.findIndex(q=>q.name==='SLANTS');if(i>=0)pp.callPlay(i);pp.INP.snap('pass')});
  await p.waitForTimeout(900);await p.evaluate(()=>{const pp=window.__pp,G=pp.G();if(G.play&&G.play.phase==='back')pp.INP.throw(G.recs[0])});
  await p.evaluate(async()=>{const pp=window.__pp;for(let i=0;i<200;i++){const G=pp.G();if(G.mode!=='live')return;await new Promise(r=>setTimeout(r,50))}});
  const has=await p.evaluate(()=>window.__pp.rplHas());ok(has,W+' a play to replay');
  for(let k=0;k<3;k++){await p.evaluate(()=>{const pp=window.__pp;if(!document.querySelector('#rplov.on'))pp.rplOpen()});await p.waitForTimeout(400);if(await p.evaluate(()=>!!document.querySelector('#rplov.on [data-rpl="cam:bq"]')))break}   /* a banner can still be closing: try again */
  const v=await p.evaluate(()=>{const b=document.querySelector('#rplov [data-rpl="cam:bq"]');return b&&b.textContent});ok(v==='BEHIND QB',W+' 1: REPLAY has a BEHIND QB switch ('+v+')');
  const d0=await p.evaluate(()=>window.__pp.BQ.draws);await p.click('#rplov [data-rpl="cam:bq"]');await p.waitForTimeout(700);
  const r=await p.evaluate(()=>({draws:window.__pp.BQ.draws,on:window.__pp.bqOn(),lab:document.querySelector('.rplvw .sel').textContent}));
  ok(r.on&&r.draws>d0&&r.lab==='BEHIND QB',W+' 2: BEHIND QB draws the saved play with the behind camera ('+JSON.stringify(r)+')');
  if(SH)await p.screenshot({path:'/tmp/sh/rplbq-'+vp.width+'.png'});
  await p.click('#rplov [data-rpl="cam:side"]');await p.waitForTimeout(200);ok(!(await p.evaluate(()=>window.__pp.bqOn())),W+' 3: SIDE goes back to the side view');
  await p.click('#rplov [data-rpl="cam:bq"]');await p.evaluate(()=>window.__pp.rplClose());await p.waitForTimeout(200);
  const after=await p.evaluate(()=>({on:window.__pp.bqOn(),pref:window.__pp.bqPref()}));ok(after.on===after.pref||!after.pref,W+' 4: closing the replay leaves the game camera as set ('+JSON.stringify(after)+')');
  await c.close()}
 ok(errs.length===0,'no page errors '+errs.slice(0,2).join(' | '));
 await b.close();console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
