/* v3.54 (Dec 11, 2026): one-tap sign-in (the popup is called inside the tap, nothing awaited before it). usage: NODE_PATH=/tmp/nm/node_modules NODE_OPTIONS="--require /home/claude/t/pbpoff.js" node v354.js */
const {chromium}=require('playwright');const fs=require('fs');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const html=fs.readFileSync('/home/claude/pp/index.html','utf8');
 ok(/APP_VERSION="(?:[4-9]\.\d\d|3\.(?:5[4-9]|[6-9]\d))"/.test(html)&&/pp-v1(2[4-9]|[3-9]\d)/.test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'0: version 3.54 or newer');
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 /* a fake Firebase: CG.sdk is set by the stub cgLoad delay; signInWithPopup records whether it was called inside the click (window.__inTap) */
 const page=async(loadMs,block)=>{const ctx=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true}),p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e)));
  await p.addInitScript(()=>{try{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','standard');localStorage.removeItem('pixelPigskin.acct');localStorage.removeItem('pixelPigskin.authlog')}catch(e){}});
  await p.goto('file:///home/claude/pp/index.html');await p.waitForFunction(()=>window.__pp);
  await p.evaluate(([loadMs,block])=>{const pp=window.__pp;pp.LNK.test={uid:'u1',email:null,ad:{}};const T=window.__T={calls:[],redir:0};
   const auth={currentUser:null,authStateReady:async()=>{}};function GP(){this.setCustomParameters=()=>{}}GP.credentialFromResult=()=>null;GP.credentialFromError=()=>null;
   const u={uid:'u1',isAnonymous:false,email:'alice@example.com',providerData:[{providerId:'google.com',email:'alice@example.com'}],getIdTokenResult:async()=>({signInProvider:'google.com'})};
   const pop=kind=>()=>{T.calls.push({kind,inTap:!!window.__inTap});if(block)return Promise.reject({code:'auth/popup-blocked'});auth.currentUser=u;return Promise.resolve({user:u})};
   const F={GoogleAuthProvider:GP,signInAnonymously:async()=>{await new Promise(r=>setTimeout(r,30));auth.currentUser={uid:'anon',isAnonymous:true}},signInWithPopup:pop('signIn'),linkWithPopup:pop('link'),
    signInWithRedirect:async()=>{T.redir++},linkWithRedirect:async()=>{T.redir++},signOut:async()=>{auth.currentUser=null}};
   const CG=pp.CGX();CG.sdk=null;CG.sdkP=new Promise(r=>setTimeout(()=>{CG.sdk={F,auth};r(CG.sdk)},loadMs));window.__S={F,auth};
   document.addEventListener('click',()=>{window.__inTap=true;Promise.resolve().then(()=>{window.__inTap=false})},true);   /* true only during the click's own synchronous run */
   pp.HS.sin=true;pp.ttlShow(true)},[loadMs,!!block]);return{p,ctx,errs}};
 const tap=p=>p.evaluate(()=>{const e=document.querySelector('#ttl [data-ac="in"]');if(!e)return'no button';e.click();return e.textContent});
 /* 1 fresh page: HOME warms up, the first tap calls the popup inside the tap */
 {const {p,ctx,errs}=await page(200);await sleep(600);
  const r0=await p.evaluate(()=>({ready:window.__pp.acReady()}));
  await tap(p);await sleep(200);const r=await p.evaluate(()=>({calls:window.__T.calls,redir:window.__T.redir,hint:JSON.parse(localStorage.getItem('pixelPigskin.acct')||'null'),log:window.__pp.acLogLine()}));
  ok(r0.ready,'1: HOME warmed sign-in up in the background (SDK and the anonymous user ready before the tap)');
  ok(r.calls.length===1&&r.calls[0].inTap&&r.calls[0].kind==='link'&&!r.redir&&r.hint&&r.hint.email==='alice@example.com','2: the first tap calls the popup inside the tap, and signs in '+JSON.stringify(r.calls)+' '+r.log);
  ok(/READY YES/.test(r.log),'3: the log has ready: '+r.log);
  /* 2 sign out, then one tap again */
  await p.evaluate(async()=>{const pp=window.__pp;await pp.acSignOut();window.__S.auth.currentUser=null;pp.ttlShow(true)});await sleep(500);
  const ready2=await p.evaluate(()=>window.__pp.acReady());await tap(p);await sleep(200);
  const r2=await p.evaluate(()=>window.__T.calls);
  ok(ready2&&r2.length===2&&r2[1].inTap,'4: after SIGN OUT a new anonymous user is made at once; the next first tap calls the popup inside the tap '+JSON.stringify(r2));
  ok(!errs.length,'5: no page errors '+errs.slice(0,1));await ctx.close()}
 /* 3 slow network: tap at once */
 {const {p,ctx}=await page(5000);await sleep(100);const t=await tap(p);await sleep(100);
  const r=await p.evaluate(()=>({calls:window.__T.calls.length,redir:window.__T.redir,flag:localStorage.getItem('pixelPigskin.acct.redir'),btn:(document.querySelector('#ttl [data-ac="in"]')||{}).textContent,log:window.__pp.acLogLine()}));
  ok(/Getting sign-in ready, tap again in a moment/.test(r.btn||t)&&r.calls===0&&r.redir===0&&!r.flag,'6: not ready yet: "'+(r.btn||t)+'", no popup and no redirect');
  ok(/RESULT NOT-READY/.test(r.log)&&/READY NO/.test(r.log),'7: logged: '+r.log);
  await sleep(5300);await tap(p);await sleep(200);const c=await p.evaluate(()=>window.__T.calls);ok(c.length===1&&c[0].inTap,'8: once ready, the next tap works in one go');await ctx.close()}
 /* 4 the popup itself is blocked although called in the tap: redirect still runs, logged */
 {const {p,ctx}=await page(100,true);await sleep(500);await tap(p);await sleep(200);
  const r=await p.evaluate(()=>({calls:window.__T.calls,redir:window.__T.redir,flag:localStorage.getItem('pixelPigskin.acct.redir'),log:window.__pp.acLogLine()}));
  ok(r.calls.length===1&&r.calls[0].inTap&&r.redir===1&&r.flag==='1'&&/PATH REDIRECT, RESULT STARTED, CODE POPUP-BLOCKED/.test(r.log),'9: a popup blocked when called at once falls back to redirect and logs it: '+r.log);await ctx.close()}
 await b.close();console.log(fails?'FAILED '+fails+' of '+n:'ALL '+n+' CHECKS PASSED');process.exit(fails?1:0)})();
