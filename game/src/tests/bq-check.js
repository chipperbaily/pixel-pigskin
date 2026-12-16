/* v5.00 (#207): BEHIND QB cheap look fixes. usage: node bq-check.js [--shots] */
const {chromium}=require('playwright');const URL='file:///home/claude/pp/index.html';let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};const SH=process.argv.includes('--shots');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const errs=[];
 for(const vp of[{width:844,height:390},{width:1180,height:820}]){const W='BEHIND QB '+vp.width;
  const c=await b.newContext({viewport:vp});await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','standard');window.__TITLE=1});
  const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(URL);await p.waitForFunction(()=>window.__pp);
  await p.evaluate(()=>{const pp=window.__pp;pp.bqSet(true);pp.ttlShow(true);pp.xhQuick()});
  const toSnap=()=>p.evaluate(async()=>{const pp=window.__pp;for(let i=0;i<300;i++){const G=pp.G();if(G&&G.mode==='presnap'&&G.poss==='me'&&!(pp.BEAT&&pp.BEAT.on))return true;if(G&&G.mode==='kickoff')pp.kickDeep();if(G&&G.bn)G.bn.left=0;if(pp.BEAT)pp.BEAT.on=null;await new Promise(r=>setTimeout(r,50))}return false});
  await toSnap();await p.waitForTimeout(400);
  const r=await p.evaluate(()=>{const pp=window.__pp,BQ=pp.BQ,G=pp.G();const q=pp.bqP(G.los,0,0);const far=pp.bqP(G.los+30,0,0);return{on:pp.bqOn(),pitch:+BQ.pitch.toFixed(1),losY:q?+(q.y/BQ.ch).toFixed(2):null,farVis:!!far&&far.y>0,wideYd:+(BQ.cw/2/q.k).toFixed(1)}});
  ok(r.on&&r.losY>.55&&r.losY<.7&&r.farVis,W+' 1: camera: LOS '+r.losY+' down the screen, 30 yd past it visible, pitch '+r.pitch);
  ok(r.wideYd>=12&&r.wideYd<=18,W+' 1: about 14-16 yd each side at the line ('+r.wideYd+')');
  if(SH)await p.screenshot({path:'/tmp/sh/bq-'+vp.width+'.png'});
  /* a sideways mover gets the side figure; the hint names this view */
  await p.evaluate(()=>{const pp=window.__pp,S=pp.S(),i=S.plays.findIndex(q=>q.name==='SLANTS');if(i>=0)pp.callPlay(i)});await p.waitForTimeout(200);
  const hint=await p.evaluate(()=>{const pp=window.__pp;return pp.ovTest().hn.length});
  await p.evaluate(()=>window.__pp.INP.snap('pass'));await p.waitForTimeout(800);
  const s=await p.evaluate(()=>{const G=window.__pp.G();return [G.recs,G.defs].flat().some(e=>e.bqS)});ok(s,W+' 4: a player moving mostly across the field is drawn as a side figure');
  await c.close()}
 ok(errs.length===0,'no page errors '+errs.slice(0,2).join(' | '));
 await b.close();console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
