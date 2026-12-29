/* v5.95 (#612) STADIUM IS CALLED GRIDIRON. Real taps on every screen where the engine's name stands: no STADIUM left, GRIDIRON is there; the saved values are the old ones; an old save with the old values opens as before.
   Also every text in the page: STADIUM only in the code names that stay (a recording's eng, the frame-time keys) and in the one What's new line. */
const {chromium}=require('playwright'),fs=require('fs');const X='/home/claude/pp/index.html';let bad=0;const ok=(c,t)=>{if(!c)bad++;console.log((c?'ok   ':'FAIL ')+t)},sleep=n=>new Promise(r=>setTimeout(r,n));
(async()=>{
 const src=fs.readFileSync('/home/claude/pp/vr.js','utf8');ok((src.match(/STADIUM/g)||[]).length===1,'What\'s new names STADIUM once, to say it has a new name');
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--enable-unsafe-swiftshader']}),errs=[];
 for(const [W,H] of [[844,390],[1180,820]]){
  const c=await b.newContext({viewport:{width:W,height:H},hasTouch:true,isMobile:W<900});
  await c.addInitScript(()=>{if(localStorage.getItem('t.seed'))return;localStorage.setItem('t.seed','1');for(const[k,v]of Object.entries({tut:'1',fg:'1',qs:'1',style:'standard',engine:'new',n3Look:'spr'}))localStorage.setItem('pixelPigskin.'+k,v)});
  const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto('file://'+X);await sleep(1500);
  const T=W+'x'+H+' ',see=async n=>{const t=await p.evaluate(()=>document.body.innerText);ok(!/STADIUM/i.test(t.replace(/STADIUM has a new name/i,'')),T+n+': no STADIUM');return t};
  await see('HOME');
  ok(await p.evaluate(()=>__pp.n3Pick()==='new'&&__pp.N3.label==='GRIDIRON'),T+'an old phone that picked STADIUM is on GRIDIRON');
  for(const t of['play','ctl','gfx','cam','disp','snd','acct']){await p.evaluate(t=>{__pp.openSet();__pp.hsSetTab(t)},t);await sleep(180);const x=await see('SETTINGS '+t);if(t==='gfx')ok(/GRIDIRON/i.test(x),T+'SETTINGS says GRIDIRON')}
  await p.evaluate(()=>{__pp.setSet('style','standard');__pp.openHome&&__pp.openHome()});
  for(const t of['help','ex','new']){await p.evaluate(t=>__pp.hmOpen(t),t);await sleep(300);const x=await see('HOME '+t);if(t==='ex')ok(/GRIDIRON/i.test(x)&&!/3D/.test(x),T+'SCRIMMAGE has PIXEL and GRIDIRON')}
  ok(await p.evaluate(()=>localStorage.getItem('pixelPigskin.engine'))==='new',T+'the saved value stays "new"');
  await c.close()}
 ok(!errs.length,'no page errors '+errs.slice(0,2).join(' | '));await b.close();console.log(bad?'FAILURES '+bad:'ALL OK');process.exit(bad?1:0)})();
