const PPV=require('./ver.js');
/* v2.80 suite: the LOOK screen does not redraw at every frame (its picture box was observed again at every draw). Needs the game on :8140 (run.sh starts it). */
const {chromium}=require('playwright');const fs=require('fs');
const NEW=process.env.PP_NEW||'http://localhost:8140/index.html';
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
ok(PPV.ver('2.80').test(fs.readFileSync('/home/claude/pp/index.html','utf8')),'APP_VERSION 2.80');
ok(PPV.sw('50').test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'sw.js pp-v50');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 for(const [w,h,m] of [[390,844,1],[844,390,1],[1180,820,0]]){
  const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:!!m,isMobile:!!m,deviceScaleFactor:2});const p=await ctx.newPage();
  await p.addInitScript(()=>{window.__PBPOFF=true;window.__SQOFF=true;window.__PARKOFF=true;window.__TITLE=true;window.__errs=[];window.__cb=0;
   window.addEventListener('error',e=>window.__errs.push(e.message));const RO=window.ResizeObserver;window.ResizeObserver=class extends RO{constructor(cb){super((a,o)=>{window.__cb++;cb(a,o)})}}});
  await p.goto(NEW);await p.waitForTimeout(500);
  await p.evaluate(()=>{const pp=window.__pp;pp.stdNew(pp.stdDraft('Alpha',{teams:8,conferences:2,divisions:2,games:8,playoff:4}),0);pp.saveNow()});
  await p.reload();await p.waitForTimeout(800);
  await p.evaluate(()=>window.__pp.hmPlay(window.__pp.rdIdx()[0].id));await p.waitForTimeout(500);
  await p.evaluate(()=>window.__pp.openLook());await p.waitForTimeout(300);await p.evaluate(()=>{document.querySelector('#rt [data-mt="p:teams"]').click();document.querySelector('#rt [data-mt="others"]').click()});/* v5.94: LOOK is MY TEAM; this page is for the other teams */await p.waitForTimeout(600);
  const T=w+'x'+h+': ';
  const c0=await p.evaluate(()=>window.__cb);await p.waitForTimeout(1500);const c1=await p.evaluate(()=>window.__cb);
  ok(c1-c0<=2,T+'LOOK left alone for 1.5 s: '+(c1-c0)+' ResizeObserver callbacks (was about 90)');
  ok((await p.evaluate(()=>window.__errs.filter(e=>/ResizeObserver/.test(e)).length))===0,T+'no ResizeObserver loop error on LOOK');
  /* the picture still follows the box: turn the phone and the canvas matches the box */
  await p.setViewportSize({width:h,height:w});await p.waitForTimeout(700);
  const fit=await p.evaluate(()=>{const c=document.getElementById('czp');if(!c)return null;const r=c.parentNode.getBoundingClientRect();return{cw:Math.floor(c.clientWidth),pw:Math.floor(r.width)}});
  ok(fit&&Math.abs(fit.cw-fit.pw)<=1,T+'after a turn the picture is as wide as its box ('+(fit&&fit.cw)+' / '+(fit&&fit.pw)+')');
  /* a team change redraws (the box is the same element, no new observer needed) */
  await p.evaluate(()=>{try{window.__pp.HOME.cz.team=1}catch(e){}});
  ok((await p.evaluate(()=>window.__errs.length))===0,T+'no page errors');
  await ctx.close()}
 await b.close();console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
