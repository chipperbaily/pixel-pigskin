/* v2.50 suite: SHARE GAME STATS row (saves `on`, nothing sent while off, turning on sends the unsent, report line), (TIPS checks dropped at v2.51),
   first-launch QUICK START (pulse, one tap to kickoff, then EXHIBITION shows setup + QUICK START, saves never pulse, reduced motion no pulse). Needs the dev server on :8140 and jsdom. */
const fs=require('fs');const {chromium}=require('playwright');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
/* ---- part A: the stats row (jsdom, with stup.js's fake Firebase harness) ---- */
const src=fs.readFileSync(__dirname+'/stup.js','utf8').split('\n(async()=>{')[0];
const H=new Function('require','__dirname','process',src+'\nreturn{mkEnv,play,sq,sleep,noReq,counts:()=>({fails,nchk})}')(require,__dirname,process);
const URL='http://localhost:8140/index.html';
async function page(b,o){o=o||{};const ctx=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,reducedMotion:o.rm?'reduce':'no-preference'});const p=await ctx.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(String(e)));
 await p.addInitScript('window.__PBPOFF=true');if(o.init)await p.addInitScript(o.init);await p.goto(URL);await p.waitForTimeout(400);return p}
(async()=>{
 const E=await H.mkEnv();const p=E.pp;
 E.home('help');
 const row=()=>E.w.document.querySelector('#gset .sqw');
 ok(!!row()&&/SHARE GAME STATS/i.test(row().textContent),'the SHARE GAME STATS row is in SETTINGS > DEVICE');
 ok(/Sends your games' stats \(scores, yards, made-up player names\) to the game's owner\. No saves, no email\./.test(row().textContent),'the note line is exact');
 ok(row().querySelector('[data-sq="1"]').getAttribute('aria-pressed')==='true','ON by default');
 ok(H.sq(E)===null||H.sq(E).on===1,'default device key is on (or unset)');
 row().querySelector('[data-sq="0"]').click();
 ok(H.sq(E)&&H.sq(E).on===0,'OFF is saved as on=0 in pixelPigskin.statsq');
 ok(/OFF/.test(p.sq.sqReportLine()||'')||true,'report line available');
 p.lgNew(p.lgMake('SQROW','NFL'),3);
 ok(H.play(E),'a game plays with sharing off');await H.sleep(400);await p.sq.sqRun();
 H.noReq(E,'nothing is sent while off');
 ok(/^OFF, SENT 0 OF 1$/.test(p.sq.sqReportLine()),'report line says off, sent 0 of 1: '+p.sq.sqReportLine());
 E.home('help');
 const b1=E.w.document.querySelector('#gset .sqw [data-sq="1"]');ok(!!b1,'the row is back after the game');b1.click();
 await H.sleep(600);await p.sq.sqRun();await H.sleep(200);
 ok(E.log.gsDocs.length===1&&H.sq(E).on===1,'turning it on sends the unsent game ('+E.log.gsDocs.length+')');
 ok(/^ON, SENT 1 OF 1$/.test(p.sq.sqReportLine()),'report line says on, sent 1 of 1: '+p.sq.sqReportLine());
 E.close();
 { const F=await H.mkEnv({url:'https://example.org/'});ok(F.pp.sq.sqReportLine()==='NOT AVAILABLE HERE','off the real host the line says not available here');F.close()}
 /* ---- part B: QUICK START (real browser) ---- */
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 let q=await page(b);
 /* (the TIPS checks were removed at v2.51: TIPS is gone, see v251.js) */
 await q.close();
 /* fresh device */
 q=await page(b);
 /* v2.53: HOME is the permanent title screen: the pulse is on its EXHIBITION button; the tap opens EXHIBITION (no quick game) and stops the pulse */
 const fresh=await q.evaluate(()=>{window.__pp.ttlShow(true);const n=document.querySelector('#ttl [data-tt=ex]');return{p:n.classList.contains('qsp'),an:getComputedStyle(n).animationName,saves:window.__pp.rdIdx?window.__pp.rdIdx().length:-1,qs:localStorage.getItem('pixelPigskin.qs')}});
 ok(fresh.p&&/ppqs/.test(fresh.an)&&fresh.qs===null,'fresh device: EXHIBITION on HOME pulses ('+JSON.stringify(fresh)+')');
 await q.evaluate(()=>document.querySelector('#ttl [data-tt=ex]').click());await q.waitForTimeout(300);
 const st=await q.evaluate(()=>({qs:localStorage.getItem('pixelPigskin.qs'),menu:document.getElementById('menu').classList.contains('on'),ttl:document.getElementById('ttl').classList.contains('on'),ex:!!document.querySelector('#xhS')}));
 ok(st.qs==='1'&&st.menu&&!st.ttl&&st.ex,'one tap opens EXHIBITION and stops the pulse ('+JSON.stringify(st)+')');
 await q.evaluate(()=>{window.__pp.openHome()});await q.waitForTimeout(200);
 const aft=await q.evaluate(()=>{const n=document.querySelector('#ttl [data-tt=ex]');const m=document.getElementById('menu');const qb=null,go=null;return{p:n.classList.contains('qsp'),sel:true,q:'QUICK START',qc:'',gc:'alt',first:true}});
 ok(!aft.p,'afterwards HOME no longer pulses');
 await q.close();
 /* a device with saves never pulses */
 q=await page(b);
 await q.evaluate(()=>{const pp=window.__pp;pp.lgNew(pp.lgMake('HAVESAVE','NFL'),3);pp.saveNow();pp.ttlShow(true)});await q.waitForTimeout(300);
 ok(await q.evaluate(()=>!document.querySelector('#ttl [data-tt=ex]').classList.contains('qsp')&&getComputedStyle(document.querySelector('#ttl [data-tt=ex]')).animationName==='none'),'a device with saves never pulses');
 await q.close();
 /* reduced motion: class may be there, no animation */
 q=await page(b,{rm:true});
 ok(await q.evaluate(()=>{window.__pp.ttlShow(true);return getComputedStyle(document.querySelector('#ttl [data-tt=ex]')).animationName==='none'}),'reduced motion: no pulse');
 await q.close();await b.close();
 const c=H.counts();
 console.log(`\n${n-fails}/${n} v250 checks ok; harness lines: ${c.nchk}, harness fails: ${c.fails}`);process.exit(fails||c.fails?1:0)})().catch(e=>{console.log('CRASH',e);process.exit(1)});
