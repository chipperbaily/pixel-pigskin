/* v3.51 (Dec 11, 2026): sign-in that fails silently + iPad layout. usage: NODE_PATH=/tmp/nm/node_modules NODE_OPTIONS="--require /home/claude/t/pbpoff.js" node v351.js */
const {chromium}=require('playwright');const fs=require('fs');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const html=fs.readFileSync('/home/claude/pp/index.html','utf8');
 ok(/APP_VERSION="(?:[4-9]\.\d\d|3\.(?:5[1-9]|[6-9]\d))"/.test(html)&&/pp-v1(2[1-9]|[3-9]\d)/.test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'0: version 3.51 or newer');
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const page=async(W,H,ua)=>{const ctx=await b.newContext({viewport:{width:W,height:H},hasTouch:true,isMobile:true,deviceScaleFactor:1,userAgent:ua}),p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e)));
  await p.addInitScript(()=>{try{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','standard');localStorage.removeItem('pixelPigskin.acct')}catch(e){}});
  await p.goto('file:///home/claude/pp/index.html');await p.waitForFunction(()=>window.__pp);await sleep(300);return{p,ctx,errs}};
 const click=(p,t)=>p.evaluate(t=>{const e=[...document.querySelectorAll('#nav button,#app button')].find(x=>x.textContent.trim()===t&&x.getBoundingClientRect().width);if(e)e.click();return!!e},t);
 /* 1 a redirect that comes back with no user */
 {const {p,ctx,errs}=await page(844,390);
  const r=await p.evaluate(async()=>{const pp=window.__pp;pp.LNK.test={uid:'u1',email:null,ad:{}};const CG=pp.CGX();
   CG.sdk={F:{getRedirectResult:async()=>null,GoogleAuthProvider:{}},auth:{currentUser:{isAnonymous:true,uid:'u1'},authStateReady:async()=>{}}};
   localStorage.setItem('pixelPigskin.acct.redir','1');localStorage.setItem('pixelPigskin.authlog',JSON.stringify({path:'redirect',st:'started',back:false,t:Date.now()}));
   await pp.acFinishRedirect();pp.ttlShow(true);await new Promise(r=>setTimeout(r,100));
   const t=(document.querySelector('#ttl .hsaf .hsafl')||document.querySelector('#ttl .hsaf')||{}).textContent||'';   /* v3.52: the full sentence (sideways screens show a short one) */return{t,log:pp.acLogLine(),errs:pp.ERRSX().slice(),flag:localStorage.getItem('pixelPigskin.acct.redir')}});
  ok(r.t==="Sign-in didn't finish. Try again, or open the game in Safari (or Chrome) and sign in there.",'1: a redirect that comes back signed out says so on HOME: "'+r.t+'"');
  ok(/^PATH REDIRECT, RESULT BACK-NULL, CAME BACK YES/.test(r.log),'2: the sign-in log has the path and the result: '+r.log);
  ok(r.errs.some(e=>/SIGN-IN \(REDIRECT\) DID NOT FINISH: BACK-NULL/.test(e)),'3: and the problem log has it: '+r.errs.join(' | '));
  const rep=await p.evaluate(()=>window.__pp.buildReport('x'));ok(/SIGN-IN: PATH REDIRECT, RESULT BACK-NULL/.test(rep),'4: SEND REPORT has the SIGN-IN line');
  /* a popup that works */
  const pop=await p.evaluate(async()=>{const pp=window.__pp;pp.LNK.test={uid:'u1',email:null,ad:{}};const u={uid:'u1',isAnonymous:false,email:'alice@example.com',providerData:[{providerId:'google.com',email:'alice@example.com'}],getIdTokenResult:async()=>({signInProvider:'google.com'})};
   function GP(){this.setCustomParameters=()=>{}}GP.credentialFromResult=()=>null;const auth={currentUser:null,authStateReady:async()=>{}};
   pp.CGX().sdk={F:{GoogleAuthProvider:GP,signInAnonymously:async()=>{auth.currentUser={uid:'u1',isAnonymous:false}},signInWithPopup:async()=>{auth.currentUser=u;return{user:u}},signInWithRedirect:async()=>{throw new Error('no redirect expected')}},auth};
   pp.ACC.fail=true;pp.ACW.s=null;await pp.acWarm();await pp.acSignIn();   /* v3.54: sign-in is warmed up before the tap */pp.ttlShow(true);await new Promise(r=>setTimeout(r,100));
   return{hint:JSON.parse(localStorage.getItem('pixelPigskin.acct')||'null'),log:pp.acLogLine(),fail:!!document.querySelector('#ttl .hsaf'),msg:pp.ACC.msg}});
  ok(pop.hint&&pop.hint.email==='alice@example.com'&&/^PATH POPUP, RESULT OK/.test(pop.log)&&!pop.fail,'5: a popup sign-in still works and clears the message ('+pop.log+')');
  ok(!errs.length,'6: no page errors '+errs.slice(0,2).join(' | '));await ctx.close()}
 /* 2 iPad HOME upright and sideways; phones as before */
 const homeBtns=p=>p.evaluate(()=>[...document.querySelectorAll('#ttl .ttb .btn,#ttl .ttnow')].filter(x=>x.getBoundingClientRect().width).map(x=>({t:x.textContent,w:Math.round(x.getBoundingClientRect().width),h:Math.round(x.getBoundingClientRect().height),lines:Math.round(x.getBoundingClientRect().height/parseFloat(getComputedStyle(x).lineHeight||'20'))})));
 for(const [W,H] of [[820,1180],[1180,820]]){const {p,ctx}=await page(W,H);await p.evaluate(()=>window.__pp.ttlShow(true));await sleep(250);
  const bs=await homeBtns(p),wrap=await p.evaluate(()=>[...document.querySelectorAll('#ttl .ttb .btn')].filter(x=>x.getBoundingClientRect().width).filter(x=>{const r=document.createRange();r.selectNodeContents(x);return r.getClientRects().length>1}).map(x=>x.textContent));
  ok(bs.length>=5&&bs.every(x=>x.h>=44)&&!wrap.length,'7 (v4.58: one big PLAY + the small row): iPad HOME '+W+'x'+H+': no label wraps; upright buttons 240 px or wider ('+bs.map(x=>x.w).join(',')+(wrap.length?' wraps: '+wrap:'')+')');await ctx.close()}
 for(const [W,H,w0] of [[390,844,104],[844,390,125]]){const {p,ctx}=await page(W,H);await p.evaluate(()=>window.__pp.ttlShow(true));await sleep(250);const bs=await homeBtns(p);
  ok(bs.length===5&&bs.every(x=>x.h>=44),'8 (v4.58: one big PLAY + the small row): phone HOME '+W+'x'+H+' ('+bs.map(x=>x.w+'x'+x.h).join(',')+')');await ctx.close()}
 /* 3 the backup banner's X inside the banner */
 {const {p,ctx}=await page(820,1180);await p.evaluate(()=>window.__pp.ttlShow(true));await sleep(200);await click(p,'NEW LEAGUE');await sleep(400);await click(p,'START LEAGUE');await sleep(2500);
  const r=await p.evaluate(()=>{const pp=window.__pp,S=pp.S();S.w=3;S.l=2;pp.renderHub();const n=document.getElementById('bknag');if(!n)return null;const R=n.getBoundingClientRect(),x=n.querySelector('[data-bk="nodis"]').getBoundingClientRect(),m=n.querySelector('[data-bk="hubexp"]').getBoundingClientRect();
   return{inside:x.left>=R.left-1&&x.right<=R.right+1&&x.top>=R.top-1&&x.bottom<=R.bottom+1,sameRow:Math.abs(x.top-m.top)<2,right:x.left>=m.right-1,w:Math.round(x.width),h:Math.round(x.height),hdr:getComputedStyle(document.querySelector('#top .hcb')).fontSize}});
  ok(r&&r.inside&&r.sameRow&&r.right&&r.w>=44&&r.h>=44,'9: the banner\'s X sits inside it, on the right ('+JSON.stringify(r)+')');
  ok(r&&parseFloat(r.hdr)>=15,'10: the league header uses the tablet size ('+(r&&r.hdr)+')');
  /* 4 THEIR DRIVE on an iPad sideways is centered */
  await ctx.close()}
 {const {p,ctx}=await page(1180,820);await p.evaluate(()=>window.__pp.ttlShow(true));await sleep(200);await click(p,'NEW LEAGUE');await sleep(400);await click(p,'START LEAGUE');await sleep(2500);await click(p,'PLAY GAME');await sleep(500);
  await p.evaluate(()=>{window.__PBPOFF=false;const pp=window.__pp,G=pp.G();G.mode='presnap';pp.oppPossession(25)});await sleep(1500);
  const d=await p.evaluate(()=>{const e=document.getElementById('pbp');if(!e||!e.classList.contains('on'))return null;const k=[...e.children].map(c=>c.getBoundingClientRect());return{top:Math.round(k[0].top),bot:Math.round(innerHeight-k[k.length-1].bottom),H:innerHeight}});
  ok(d&&Math.abs(d.top-d.bot)<=60,'11: THEIR DRIVE at 1180x820 sits in the middle, not stuck to the bottom ('+JSON.stringify(d)+')');await ctx.close()}
 /* 5 the turn screen on an iPad */
 {const {p,ctx}=await page(820,1180,'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1');
  const t=await p.evaluate(()=>{window.__pp.turnWord();return document.getElementById('turnh').textContent});ok(t==='TURN YOUR IPAD SIDEWAYS','12: an iPad reads "'+t+'"');await ctx.close()}
 {const {p,ctx}=await page(390,844);const t=await p.evaluate(()=>{window.__pp.turnWord();return document.getElementById('turnh').textContent});ok(t==='TURN YOUR PHONE SIDEWAYS','13: a phone still reads "'+t+'"');await ctx.close()}
 await b.close();console.log(fails?'FAILED '+fails+' of '+n:'ALL '+n+' CHECKS PASSED');process.exit(fails?1:0)})();
