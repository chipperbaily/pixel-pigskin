/* v2.49 once-through in each theme at 844x390: open app, title, CONTINUE, hub, play to the first touchdown (confetti, roar), halftime, FINAL. */
const {chromium}=require('playwright');let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 for(const th of['dark','light']){
  const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript('window.__PBPOFF=true;window.__TITLE=true');await p.addInitScript(`localStorage.setItem('pixelPigskin.theme','{"v":1,"t":"${th}"}')`);
  await p.addInitScript(()=>{window.__aud=0;const A=()=>new Proxy({},{get(t,k){if(k==='currentTime')return 0;if(k==='sampleRate')return 44100;return(...a)=>{if(k==='createBufferSource')window.__aud++;return A()}},set(){return true}});window.AudioContext=function(){return A()}});
  await p.goto('http://localhost:8140/index.html');await p.waitForTimeout(400);
  ok(await p.evaluate(()=>document.getElementById('ttl').classList.contains('on')&&document.querySelector('#ttl [data-tt=quick]')!==null),`[${th}] title on open (no leagues: QUICK GAME)`);
  await p.evaluate(()=>{window.__TITLE=false;const pp=window.__pp;document.getElementById('ttl').classList.remove('on');pp.hmTab('new');document.querySelector('[data-act2="start"]').click()});await p.waitForTimeout(300);
  await p.evaluate(()=>{window.__TITLE=true;window.__pp.ttlShow()});
  await p.screenshot({path:`p49_${th}_title2.png`});
  await p.click('#ttl [data-tt=lg]');await p.waitForTimeout(250);await p.click('#menu [data-play]');await p.waitForTimeout(400);
  ok(await p.evaluate(()=>window.__pp.UI.scr==='hub'),`[${th}] CONTINUE -> hub`);
  await p.screenshot({path:`p49_${th}_hub.png`});
  await p.evaluate(()=>window.__pp.startGame());await p.waitForTimeout(300);
  // play to presnap, then score
  const toPre=()=>p.evaluate(()=>{const pp=window.__pp;for(let i=0;i<3000&&pp.G().mode!=='presnap';i++)pp.update(.05);return pp.G().mode});
  ok(await toPre()==='presnap',`[${th}] first snap reached`);
  await p.evaluate(()=>{const g=window.__pp.G();g.los=96;g.down=1;g.fd=100;window.__pp.updCtl()});
  const td=await p.evaluate(()=>{const pp=window.__pp;pp.scoreTD();const g=pp.G();return g.mode==='banner'&&/^TOUCHDOWN/.test(g.bn.t)});
  ok(td,`[${th}] a touchdown was scored`);
  if(td){ok(await p.evaluate(()=>document.querySelectorAll('#cf i').length)>0,`[${th}] confetti on the touchdown`);ok(await p.evaluate(()=>window.__aud)>=1,`[${th}] crowd roar played`);await p.screenshot({path:`p49_${th}_td.png`})}
  // halftime
  const half=await p.evaluate(()=>{const pp=window.__pp;pp.afterScore&&0;const g=pp.G();g.bn=null;g.mode='presnap';pp.showHalf(()=>{});return document.getElementById('half')&&document.getElementById('half').classList.contains('on')});
  ok(half,`[${th}] halftime screen shown`);
  if(half)await p.screenshot({path:`p49_${th}_half.png`});
  await p.evaluate(()=>{const pp=window.__pp;const h=document.getElementById('half');if(h)h.querySelectorAll('button').forEach(x=>x.click())});await p.waitForTimeout(200);
  await p.evaluate(()=>{const pp=window.__pp;pp.endGame()});await p.waitForTimeout(400);
  ok(await p.evaluate(()=>/(VICTORY|DEFEAT|TIE GAME|FINAL)/i.test(document.body.innerText)),`[${th}] FINAL screen`);
  await p.screenshot({path:`p49_${th}_final.png`});
  ok(errs.length===0,`[${th}] no page errors (${errs.join('|')})`);
  await c.close()}
 await b.close();process.exit(fails?1:0)})();
