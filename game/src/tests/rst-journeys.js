/* v4.88 (#199) RESET JOURNEYS: every way out of a game goes through gameReset + gameLand (rst.js). For each exit path:
   the exit, then PLAYBOOK > designer > BACK (draws with no game: no error, no crash screen), then HOME > QUICK GAME > LEAVE, which must land on HOME.
   Paths: LEAVE a quick game from HOME; LEAVE a league game; a league game over > BACK; LEAVE a quick game from MY LEAGUES (lands on its QUICK setup);
   season end > HOME. usage: node rst-journeys.js */
const {chromium}=require('playwright');const URL='file:///home/claude/pp/index.html';let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const errs=[];
 const c=await b.newContext({viewport:{width:844,height:390}});await c.addInitScript(()=>{if(!sessionStorage.getItem('x')){localStorage.clear();sessionStorage.setItem('x',1)}localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','standard');window.__TITLE=1});
 const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(URL);await p.waitForFunction(()=>window.__pp);
 const toSnap=()=>p.evaluate(async()=>{const pp=window.__pp;for(let i=0;i<150;i++){const G=pp.G();if(G&&G.mode==='presnap')return true;if(G&&G.mode==='kickoff')pp.kickDeep();if(G&&G.bn)G.bn.left=0;if(G&&G.mode==='pbp'){const g=document.getElementById('pbGo');g&&g.offsetParent&&g.click()}if(G&&G.mode==='toask'){const n=[...document.querySelectorAll('#toask button')].pop();n&&n.click()}if(G&&G.mode==='dcall'){try{window.__pp.DCN.auto()}catch(e){}}await new Promise(r=>setTimeout(r,100))}return false});
 const leave=async()=>{await p.evaluate(()=>window.__pp.pzOpen());await p.waitForTimeout(150);await p.evaluate(()=>{const l=document.querySelector('#gpz [data-pz=leave]');l&&l.click()});await p.waitForTimeout(150);await p.evaluate(()=>{const a=document.querySelector('[data-xp=abandon]');if(a&&a.offsetParent)a.click()});await p.waitForTimeout(150);await p.evaluate(()=>{const y=document.querySelector('[data-xp=yes]');y&&y.click()});await p.waitForTimeout(400)};   /* a league game asks SAVE AND EXIT / ABANDON first */
 const state=()=>p.evaluate(()=>{const pp=window.__pp;return{g:!!pp.G(),runu:!!pp.RUNU(),ttl:document.getElementById('ttl')?.classList.contains('on')||false,scr:[...document.querySelectorAll('.screen.on')].map(e=>e.id).join(','),crash:/Something went wrong/.test(document.body.innerText)}});
 const after=async(name)=>{const s=await state();ok(!s.g&&!s.runu&&!s.crash,name+': the game state is cleared '+JSON.stringify(s));
  const e0=errs.length;await p.evaluate(()=>{window.__pp.ttlHide();window.__pp.openDesigner()});await p.waitForTimeout(500);await p.evaluate(()=>window.__pp.closeDesigner());await p.waitForTimeout(200);
  ok(errs.length===e0&&!(await state()).crash,name+': then PLAYBOOK > designer > BACK draws with no error '+errs.slice(e0).join('|'));
  await p.evaluate(()=>{const pp=window.__pp;pp.show('menu');pp.ttlShow(true)});await p.waitForTimeout(300);await p.evaluate(async()=>{const b=[...document.querySelectorAll('#ttl [data-tt="qp"]')].find(x=>x.offsetParent);b&&b.click();if(!window.__pp.G()){await new Promise(r=>setTimeout(r,300));const g=document.querySelector('[data-xh="go"]');if(g&&g.offsetParent!==null)g.click()}});
  ok(await toSnap(),name+': then HOME > QUICK GAME reaches the snap');await leave();const s2=await state();ok(!s2.g&&(s2.ttl||await p.evaluate(()=>!!document.querySelector('[data-xh="go"]'))),name+': and LEAVE lands on HOME or, after the first quick game, back on the QUICK PLAY set-up (v5.47, #359) '+JSON.stringify(s2))};
 await p.evaluate(()=>{const pp=window.__pp;const d=pp.stdDraft('A',undefined,false);pp.stdNew(d,1)});
 /* 1 LEAVE a quick game from HOME */
 await p.evaluate(()=>{const pp=window.__pp;pp.show('menu');pp.ttlShow(true)});await p.waitForTimeout(300);await p.evaluate(async()=>{const b=[...document.querySelectorAll('#ttl [data-tt="qp"]')].find(x=>x.offsetParent);b&&b.click();if(!window.__pp.G()){await new Promise(r=>setTimeout(r,300));const g=document.querySelector('[data-xh="go"]');if(g&&g.offsetParent!==null)g.click()}});
 ok(await toSnap(),'1 a quick game from HOME reaches the snap');await leave();{const s=await state();ok(!s.ttl&&/menu/.test(s.scr),'1 LEAVE lands on the SCRIMMAGE set-up (v6.01) '+JSON.stringify(s))}await after('1');
 /* 2 LEAVE a league game */
 await p.evaluate(()=>{const pp=window.__pp;pp.ttlHide();pp.renderHub();pp.startGame()});ok(await toSnap(),'2 a league game reaches the snap');await leave();{const s=await state();ok(!s.ttl&&/hub/.test(s.scr),'2 LEAVE lands on the league '+JSON.stringify(s))}await after('2');
 /* 3 a league game over > BACK */
 await p.evaluate(()=>{const pp=window.__pp;pp.ttlHide();pp.renderHub();pp.startGame()});ok(await toSnap(),'3 a league game reaches the snap');
 await p.evaluate(()=>{const pp=window.__pp,G=pp.G();G.clock=0;try{pp.endGame()}catch(e){}});await p.waitForTimeout(600);await p.evaluate(()=>{const b=[...document.querySelectorAll('#post button')].find(b=>b.offsetParent&&/BACK|CONTINUE|DONE|NEXT GAME/.test(b.textContent));b&&b.click()});await p.waitForTimeout(500);
 {const s=await state();ok(!/post/.test(s.scr),'3 after the game the post screen is left '+JSON.stringify(s))}
 await p.evaluate(()=>{const pp=window.__pp;if(pp.G())pp.gameReset()});await after('3');
 /* 4 LEAVE a quick game from MY LEAGUES */
 await p.evaluate(()=>{const pp=window.__pp;pp.ttlHide();pp.HOME.tab='ex';pp.renderHome();pp.show('menu')});await p.waitForTimeout(300);
 const ko=await p.evaluate(()=>{const b=[...document.querySelectorAll('#menu button')].find(b=>b.offsetParent&&/KICK OFF/.test(b.textContent));if(b){b.click();return true}return false});ok(ko,'4 MY LEAGUES QUICK setup has KICK OFF');
 ok(await toSnap(),'4 the quick game reaches the snap');await leave();{const s=await state();ok(!s.ttl&&/menu/.test(s.scr),'4 LEAVE lands on the QUICK setup (MY LEAGUES) '+JSON.stringify(s))}await after('4');
 /* 5 season end > HOME */
 await p.evaluate(()=>{const pp=window.__pp,S=pp.S();S.over='champ';if(S.lg&&S.lg.champ==null)S.lg.champ=S.lg.me;pp.ttlHide();pp.lgSeasonEnd()});await p.waitForTimeout(300);await p.evaluate(()=>{const b=document.getElementById('bSeaHome');b&&b.click()});await p.waitForTimeout(400);
 await after('5');
 ok(errs.length===0,'no page errors '+errs.slice(0,3).join(' | '));
 await b.close();console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})().catch(e=>{console.log('FAIL crash '+e.stack);process.exit(1)});
