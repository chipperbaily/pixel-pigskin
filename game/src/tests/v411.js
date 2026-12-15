/* v4.11 (Dec 12, 2026) PRESENTATION (bulletin #46; pres.js, head.html, welcome.html). usage: node v411.js
   checks: the start-up screen shows at load and is gone once the game is ready; a start-up error shows the crash screen, keeps the message, and the next start puts it in
   the error list; crFatal shows the crash screen and sends a crash report only with sharing on and a Google sign-in (with expires); RELOAD reloads; the frame counts
   failures; the one-time install card (HOW TO INSTALL / NOT NOW) only in a browser tab; CHECK is hidden on a kickoff, under CALL A PLAY and in live play, shown pre-snap;
   welcome.html has PLAY NOW, four screenshots, iPhone and Android steps. */
const fs=require('fs'),{chromium}=require('playwright');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const NEW='/home/claude/pp/index.html',W='/home/claude/pp/welcome.html';
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const init=()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','standard');window.__TITLE=1};
 /* 1. start-up screen */
 let c=await b.newContext({viewport:{width:844,height:390}});await c.addInitScript(init);let p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));
 const html=fs.readFileSync(NEW,'utf8');
 ok(/<div id="boot"[^>]*>.*LOADING/.test(html)&&html.indexOf('id="boot"')<html.lastIndexOf('<script>'),'1: the start-up screen is in the page before the game script');
 await p.goto('file://'+NEW);await p.waitForFunction(()=>window.__pp);await p.waitForTimeout(700);
 ok(await p.evaluate(()=>window.ppBoot.ready&&!document.getElementById('boot')&&document.getElementById('crash').hidden),'2: once the game is ready the start-up screen is gone, no crash screen');
 /* 3. a start-up error */
 const bad=html.replace(/<script>(?![\s\S]*<script>)/,'<script>throw new Error("BOOM AT START");');fs.writeFileSync('/tmp/v411bad.html',bad);
 const p2=await c.newPage();await p2.goto('file:///tmp/v411bad.html');await p2.waitForTimeout(500);
 const r3=await p2.evaluate(()=>({vis:!document.getElementById('crash').hidden,boot:!!document.getElementById('boot'),txt:document.getElementById('crash').innerText,kept:localStorage.getItem('pixelPigskin.crash')}));
 ok(r3.vis&&!r3.boot&&/Something went wrong\.\s*Your saves are safe\.\s*RELOAD/i.test(r3.txt)&&/BOOM AT START/.test(r3.kept||''),'3: a start-up error shows "Something went wrong. Your saves are safe." with RELOAD, and keeps the message');
 await p2.close();
 const p3=await c.newPage();await p3.goto('file://'+NEW);await p3.waitForFunction(()=>window.__pp);await p3.waitForTimeout(300);
 const r4=await p3.evaluate(()=>({e:window.__pp.ERRSX().join('|'),kept:localStorage.getItem('pixelPigskin.crash')}));
 ok(/CRASH LAST TIME \(AT START\): .*BOOM AT START/.test(r4.e)&&r4.kept===null,'4: the next start puts it in the error list (for the next report) and forgets it');
 /* 5. RELOAD */
 const nav=p3.waitForEvent('load',{timeout:5000}).then(()=>true).catch(()=>false);
 await p3.evaluate(()=>{window.__pp.crFatal('TEST');});const vis5=await p3.evaluate(()=>!document.getElementById('crash').hidden);await p3.click('#crashR');
 ok(vis5&&await nav,'5: crFatal shows the crash screen; RELOAD reloads the page');
 await p3.close();
 /* 6. the crash report */
 const rep=await p.evaluate(async()=>{const pp=window.__pp,o={};const db={};const ad={set:async(q,d)=>{db[q]=d},get:async()=>({exists:false})};
  localStorage.setItem('pixelPigskin.acct',JSON.stringify({v:1,email:'me@example.com',uid:'u1',name:'ME',t:Date.now()}));pp.LNK.test={ad,uid:'u1',email:'me@example.com',name:'ME'};
  localStorage.setItem('pixelPigskin.pdshare','0');window.ppCrashSend('OFF CASE');await new Promise(r=>setTimeout(r,300));o.off=Object.keys(db).length;
  localStorage.removeItem('pixelPigskin.pdshare');window.ppCrashSend('FRAME KEPT FAILING');await new Promise(r=>setTimeout(r,500));
  const k=Object.keys(db);o.n=k.length;o.key=k[0]||'';const d=db[k[0]]||{};o.txt=/\(CRASH\) FRAME KEPT FAILING/.test(d.txt||'');o.exp=d.expires instanceof Date;o.from=d.from;o.line=document.getElementById('crashS').textContent;
  return o});
 ok(rep.off===0&&rep.n===1&&/^adminReports\/r/.test(rep.key)&&rep.txt&&rep.exp&&rep.from==='me@example.com','6: a crash report goes as one adminReports doc (with expires) only with sharing on and a Google sign-in');
 const src=['p4-draw','p4-park','p4-play','p4-bnr','p4-loop','p4'].map(f=>require('fs').readFileSync('/home/claude/pp/'+f+'.js','utf8')).join('')   /* v4.50: p4.js is six files */;
 ok(/FRERR=0\}catch\(e\)\{[^}]*if\(\+\+FRERR>=FRERR_MAX\)crFatal/.test(src)&&/const FRERR_MAX=30/.test(src),'7: the frame resets its failure count on a good frame and shows the crash screen after 30 failures in a row');
 /* 8. install card */
 const inst=await p.evaluate(async()=>{const pp=window.__pp,o={};localStorage.removeItem('pixelPigskin.instcard');
  o.off=pp.instCardHtml();window.__INST=1;pp.ttlShow(true);await new Promise(r=>setTimeout(r,100));const card=document.querySelector('#ttl .hsih');o.card=!!card;o.how=!!(card&&card.querySelector('a[href="welcome.html#install"]'));   /* v4.58 (#136): a one-line hint */
  o.vis=card?card.getBoundingClientRect().height>20:false;card&&card.querySelector('[data-inst="no"]').click();await new Promise(r=>setTimeout(r,50));
  o.gone=!document.querySelector('.inst,.hsih');o.key=localStorage.getItem('pixelPigskin.instcard');pp.ttlShow(true);await new Promise(r=>setTimeout(r,50));o.again=!!document.querySelector('#ttl .inst,#ttl .hsih');window.__INST=0;return o});
 ok(inst.off===''&&inst.card&&inst.how&&inst.vis&&inst.gone&&inst.key==='1'&&!inst.again,'8: the install hint shows in a browser tab (How to install), x closes it for good, and never on a local page');
 /* 9. CHECK */
 const ck=await p.evaluate(async()=>{const pp=window.__pp,o={};const d=()=>getComputedStyle(document.getElementById('bChk')).display;
  pp.newFranchise('CK',0);pp.openExh();document.querySelector('[data-ex="go"]').click();await new Promise(r=>setTimeout(r,150));o.kick=pp.G().mode+':'+d();
  let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2);await new Promise(r=>setTimeout(r,150));o.pre=d();
  pp.openCalls();await new Promise(r=>setTimeout(r,150));o.calls=d();pp.closeCalls();await new Promise(r=>setTimeout(r,150));o.pre2=d();
  pp.INP.snap('pass');await new Promise(r=>setTimeout(r,150));o.live=d();return o});
 ok(/none$/.test(ck.kick)&&ck.pre!=='none'&&ck.calls==='none'&&ck.pre2!=='none'&&ck.live==='none','9: CHECK hidden on a kickoff ('+ck.kick+'), under CALL A PLAY and in live play; shown pre-snap');
 ok(!errs.length,'10: no page errors '+errs.join(' | ').slice(0,200));
 await c.close();
 /* 11. welcome.html */
 c=await b.newContext({viewport:{width:390,height:844}});p=await c.newPage();const we=[];p.on('pageerror',e=>we.push(String(e)));await p.goto('file://'+W);
 const w=await p.evaluate(()=>({play:[...document.querySelectorAll('a.play')].map(a=>a.getAttribute('href')),imgs:[...document.querySelectorAll('.shots img')].filter(i=>i.naturalWidth>800&&i.alt).length,
  ios:/Add to Home Screen/.test(document.body.innerText),and:/Install app/.test(document.body.innerText),inst:!!document.getElementById('install'),priv:!!document.querySelector('a[href="privacy.html"]'),wide:document.documentElement.scrollWidth<=391}));
 ok(w.play.length>=1&&w.play.every(h=>h==='./')&&w.imgs===4&&w.ios&&w.and&&w.inst&&w.priv&&w.wide&&!we.length,'11: welcome.html: PLAY NOW, 4 screenshots with alt text, iPhone and Android steps, #install, privacy link, no sideways scroll');
 await b.close();console.log(fails?`FAILED ${fails} of ${n}`:`PASS ${n}/${n}`);process.exit(fails?1:0)})();
