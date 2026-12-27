/* v4.37 (Dec 13, 2026; owner playtest): HOW TO PLAY over a game hides the game buttons; REPLAY turns into a yellow CLOSE and the others go; DISPLAY and SOUND tabs;
   FEEDBACK BUTTON is a DEVICE option (default off); CAMERA in SETTINGS > DISPLAY; after a REPLAY, BEHIND QB / crowd / music are not stuck off. usage: as v417.js */
const {chromium}=require('playwright');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const c=await b.newContext({viewport:{width:844,height:390}});await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','standard');localStorage.setItem('pixelPigskin.bqcam','behind')});
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));await p.goto('file:///home/claude/pp/index.html');await p.waitForFunction(()=>window.__pp);await p.waitForTimeout(300);
 const r=await p.evaluate(async()=>{const pp=window.__pp,o={},W=ms=>new Promise(r=>setTimeout(r,ms)),vis=id=>{const e=document.getElementById(id);return!!e&&getComputedStyle(e).display!=='none'};
  o.tabs=pp.hsSetTabs().map(x=>x[1]).join();
  const d=document.createElement('div');d.innerHTML=pp.hsSetBody('cam');o.dispCam=!!d.querySelector('[data-bq]');d.innerHTML=pp.hsSetBody('disp');o.dispSnd=!!d.querySelector('[data-vmu],[data-snd]');d.innerHTML=pp.hsSetBody('snd');o.sndRows=d.querySelectorAll('.stw').length;o.sndMute=!!d.querySelector('[data-vmu]');d.innerHTML=pp.hsSetBody('dev');o.fbRow=!!d.querySelector('[data-fbk]');o.fbOff=!!d.querySelector('[data-fbk="0"].sel,[data-fbk="0"][aria-pressed="true"]');
  pp.newFranchise('OF',0);pp.openExh();document.querySelector('[data-ex="go"]').click();let k=0;while(pp.G().mode!=='presnap'&&k++<5000)pp.update(.1);const G=pp.G();
  o.bq0=pp.bqOn();pp.snap('run');for(let i=0;i<400&&G.mode!=='presnap';i++)pp.update(.05);for(let i=0;i<20;i++)pp.update(.05);await W(100);
  o.chip=vis('bRpl');pp.pzOpen();await W(80);o.inMenu=!document.querySelector('#gpz [data-pz=rpl]').disabled;document.querySelector('#gpz [data-pz=rpl]').click();await W(200);
  o.rpl={txt:document.getElementById('bRpl').textContent,chip:vis('bRpl'),menu:vis('bMenu'),play:vis('bPlay'),chk:vis('bChk'),bottomClose:!!document.querySelector('#rplov [data-rpl="close"]')};
  document.getElementById('bRpl').click();await W(200);{const r=document.querySelector('#gpz.on [data-pz=resume]');r&&r.click()}await W(80);for(let i=0;i<5;i++)pp.update(.05);
  o.after={txt:document.getElementById('bRpl').textContent,menu:vis('bMenu'),bq:pp.bqOn(),cls:document.body.classList.contains('rplon')};
  /* HOW TO PLAY from the game menu */
  document.getElementById('bMenu').click();await W(100);document.querySelector('[data-pz="help"]').click();await W(200);
  o.help={hpon:document.body.classList.contains('hpon'),gh:vis('gh'),play:vis('bPlay'),chk:vis('bChk'),rpl:vis('bRpl')};
  document.querySelector('#hp [data-hp="close"]').click();await W(50);o.helpOff=!document.body.classList.contains('hpon');
  /* FEEDBACK: off by default, on with the option while play data is collected */
  o.fb0=localStorage.getItem('pixelPigskin.fbk');
  return o});
 ok(/^PLAY,CAMERA,(LEAGUE,)?LOOK,SOUND,ACCOUNT,DEVICE/.test(r.tabs),'1: SETTINGS categories (v4.38 rail: PLAY ... DEVICE; was GAME / DISPLAY / SOUND / DEVICE) ('+r.tabs+')');
 ok(r.dispCam&&!r.dispSnd&&r.sndRows>=4&&r.sndMute,'2: CAMERA has the camera, LOOK no sound rows; SOUND has the sound rows with MUTE');
 ok(r.fbRow&&r.fbOff,'3: DEVICE has FEEDBACK BUTTON, OFF by default');
 ok(r.bq0,'4: BEHIND QB on at the first snap');
 ok(!r.chip&&r.inMenu&&r.rpl.txt==='CLOSE'&&r.rpl.chip&&!r.rpl.menu&&!r.rpl.play&&!r.rpl.chk&&!r.rpl.bottomClose,'5: during REPLAY the chip is CLOSE and MENU, CALL PLAY and CHECK are gone '+JSON.stringify(r.rpl));
 ok(r.after.txt!=='CLOSE'&&r.after.menu&&!r.after.cls&&r.after.bq,'6: after CLOSE the buttons are back and BEHIND QB is still on (it went off for good before) '+JSON.stringify(r.after));
 ok(r.help.hpon&&!r.help.gh&&!r.help.play&&!r.help.chk&&!r.help.rpl&&r.helpOff,'7: HOW TO PLAY from the game menu hides the game buttons '+JSON.stringify(r.help));
 ok(!errs.length,'8: no page errors '+errs.slice(0,2).join(' | '));
 await b.close();console.log(fails?'v437: '+fails+' FAIL of '+n:'v437: ALL OK ('+n+')');process.exit(fails?1:0)})().catch(e=>{console.log('FAIL crash '+e.stack);process.exit(1)});
