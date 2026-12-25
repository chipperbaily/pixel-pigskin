/* v5.66 (#409) FINGERS ONLY (CDP touch): PLAY RANKED shows both teams; the sheet picks a uniform; EDIT opens LOOK's editor; a palette colour and a HEX (ANY COLOR's box) are saved;
   the rival too; KICK OFF: the game wears both; AUTO-PICK skips the page and off brings it back; MY RANKED TEAM has no colour grid of its own; LOGO COLOR draws everywhere.
   Usage: node v566.js [root] */
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');const IDX=path.resolve(process.argv[2]||path.join(__dirname,'../index.html'));let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-gpu']});const errs=[];
 for(const[w,h]of[[844,390],[667,375]]){const T=w+'x'+h+': ';
  const c=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,deviceScaleFactor:2});
  await c.addInitScript(()=>{if(!sessionStorage.getItem('s')){localStorage.clear();sessionStorage.setItem('s','1');for(const[k,v]of[['tut','1'],['fg','1'],['style','standard'],['ranked',JSON.stringify({v:1,r:437,g:9,pk:512,hist:[]})]])localStorage.setItem('pixelPigskin.'+k,v)}});
  const p=await c.newPage();p.on('pageerror',e=>errs.push(T+e.message));const cdp=await c.newCDPSession(p);
  const tap=async(x,y)=>{await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await sleep(40);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})};
  const at=sel=>p.evaluate(sel=>{for(const e of document.querySelectorAll(sel)){if(e.closest('[hidden]')||e.disabled)continue;let r=e.getBoundingClientRect();if(r.width<2||r.height<2)continue;if(r.top<0||r.bottom>innerHeight){e.scrollIntoView({block:'center'});r=e.getBoundingClientRect()}const x=r.left+r.width/2,y=r.top+r.height/2,t=document.elementFromPoint(x,y);if(t&&(t===e||e.contains(t)))return{x,y}}return null},sel);
  const go=async(sel,why)=>{for(let i=0;i<20;i++){const q=await at(sel);if(q){await tap(q.x,q.y);await sleep(250);return true}await sleep(150)}ok(false,T+'could not tap '+sel+(why?' ('+why+')':''));await p.screenshot({path:'/tmp/v566-stuck.png'});return false};
  const shot=n=>p.screenshot({path:'/tmp/v566-'+n+'-'+w+'.png'});const ls=k=>p.evaluate(k=>JSON.parse(localStorage.getItem('pixelPigskin.'+k)||'null'),k);
  await p.goto('file://'+IDX);await p.waitForFunction(()=>window.__pp);await sleep(700);await p.evaluate(()=>__pp.ttlShow(true));await sleep(200);
  await go('[data-tt="rk"]');await go('[data-rk="play"]');
  ok(await at('#rku .rkgo')&&await at('#rku [data-fot="rku:0"]')&&await at('#rku [data-fot="rku:1"]')&&await at('#rku .rkuck'),T+'PLAY RANKED shows both teams, AUTO-PICK and KICK OFF on one screen');await shot('page');
  await go('#rku [data-fot="rku:0"]');await shot('sheet');await go('#fosh [data-fox="u:1"]');ok((await ls('rkTeam')).w.sel.jersey===1,T+'YOU > AWAY is picked and saved');
  await go('#fosh [data-fox="edit"]');ok(await at('#mbody .czsw[data-csw="c"]')&&!await at('[data-czs="team"]'),T+'EDIT COLORS AND UNIFORMS opens LOOK\'s editor on my team');await shot('editor');
  await go('.czsw[data-csw="c"]');await shot('color');ok(await at('#czany')||await at('.czany'),T+'the PICK A COLOR sheet has ANY COLOR');await go('[data-shc="#18b8a8"]');await go('#czsh [data-shx="1"]');
  await go('.czsw[data-csw="d"]');await go('#czhex');await p.keyboard.press('Control+A');await cdp.send('Input.insertText',{text:'#3A1F77'});await p.keyboard.press('Enter');await sleep(250);await go('#czsh [data-shx="1"]');
  let t=await ls('rkTeam');ok(t.c==='#18b8a8'&&t.d==='#3a1f77',T+'the new colors are my ranked team\'s ('+t.c+' '+t.d+')');
  await go('[data-czstep="ward"]');await go('[data-wcat="jersey"]');await go('.czsw[data-csw="w:sleeve"]');await go('[data-shc="#ffc324"]');await go('#czsh [data-shx="1"]');
  ok(/#ffc324/.test(JSON.stringify((await ls('rkTeam')).w.ed)),T+'one piece (the sleeves) has its own color, saved');
  await go('[data-ret]');ok(await at('#rku .rkgo'),T+'BACK returns to the ranked page');
  await go('#rku [data-fot="rku:1"]');await go('#fosh [data-fox="edit"]');await go('.czsw[data-csw="c"]');await go('[data-shc="#ff7a1a"]');await go('#czsh [data-shx="1"]');await go('[data-ret]');
  const rv=await ls('rkRivals');ok(rv&&/#ff7a1a/.test(JSON.stringify(rv)),T+'the rival\'s color is saved');await shot('page2');
  await go('#rku .rkgo');await sleep(700);const g=await p.evaluate(()=>{const S=__pp.S(),L=S.lg,m=L.teams[L.me],G=__pp.G();return{rk:!!(G&&G.rk),mj:m.wd.jersey[0].main,sl:m.wd.jersey[0].sleeve,mc:m.col.c,oj:G.opp.uni&&G.opp.uni.jersey.main,oc:G.opp.cobj&&G.opp.cobj.c||G.opp.col&&G.opp.col.c}});
  ok(g.rk&&g.mj==='#3a1f77'&&g.sl==='#ffc324'&&g.mc==='#18b8a8',T+'KICK OFF: my team wears it ('+JSON.stringify(g)+')');ok(!!g.oj&&(g.oj==='#ff7a1a'||g.oc==='#ff7a1a'),T+'the rival wears its new color');await sleep(500);await shot('game');
  /* AUTO-PICK */
  await p.evaluate(()=>{__pp.rkForfeit();});await sleep(300);await p.reload();await p.waitForFunction(()=>window.__pp);await sleep(700);await p.evaluate(()=>__pp.ttlShow(true));await sleep(200);await go('[data-tt="rk"]');await shot('ranked');await go('[data-rk="play"]');await go('#rku .rkuck');ok((await p.evaluate(()=>__pp.setGet('rkauto')))===1,T+'the AUTO-PICK box turns the setting on');
  await go('#rku [data-rku="back"]');await go('[data-rk="play"]');await sleep(600);ok(await p.evaluate(()=>!!(__pp.G()&&__pp.G().rk)&&!document.querySelector('#rku.on')),T+'AUTO-PICK on: PLAY RANKED kicks off at once');
  await p.evaluate(()=>__pp.rkForfeit());await sleep(300);await p.reload();await p.waitForFunction(()=>window.__pp);await sleep(700);await p.evaluate(()=>__pp.ttlShow(true));await sleep(200);await go('[data-tt="rk"]');await go('[data-rt="open"]');await shot('myteam');
  ok(await p.evaluate(()=>!document.querySelector('.rtsw,[data-rtc],[data-rtu]')&&![...document.querySelectorAll('[data-rtt]')].some(x=>/COLORS|UNIFORM/.test(x.textContent))),T+'MY RANKED TEAM has no color grid or uniform tab of its own');
  await go('#rt .rkuck');ok((await p.evaluate(()=>__pp.setGet('rkauto')))===0,T+'AUTO-PICK turned off on MY RANKED TEAM');
  await go('#rt [data-rt="lgc"]');await shot('logocolor');await go('[data-shc="#e23b4a"]');await go('#czsh [data-shx="1"]');
  ok(await p.evaluate(()=>/#e23b4a/i.test(document.querySelector('#rt .rtpv svg').outerHTML)),T+'LOGO COLOR shows on the helmet');await shot('myteam2');
  await go('#rt [data-rt="cz"]');ok(await at('.czsw[data-csw="c"]'),T+'COLORS AND UNIFORMS opens LOOK\'s editor');await go('[data-ret]');ok(await at('#rt [data-rt="back"]'),T+'BACK returns to MY RANKED TEAM');
  await go('#rt [data-rt="back"]');ok(await p.evaluate(()=>/#e23b4a/i.test(document.querySelector('#rk .rkedit svg').outerHTML)),T+'RANKED\'s helmet has the logo color');await go('[data-rk="play"]');ok(await at('#rku .rkgo'),T+'AUTO-PICK off: the page is back');
  await c.close()}
 ok(!errs.length,'no page errors '+errs.slice(0,3).join(' | '));await b.close();console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})().catch(e=>{console.log('FAIL '+e.message);process.exit(1)});
