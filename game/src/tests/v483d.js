/* v4.83 (#190): (1) the designer's buttons (class pdw) no longer hide the game buttons after the designer closes; (2) the designer draws with no game (uniOf null guard). */
const {chromium}=require('playwright');const URL='file:///home/claude/pp/index.html';let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const c=await b.newContext({viewport:{width:844,height:390}});
 await c.addInitScript(()=>{if(!sessionStorage.getItem('x')){localStorage.clear();sessionStorage.setItem('x',1)}localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','standard')});
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto(URL);await p.waitForFunction(()=>window.__pp);
 const toSnap=async()=>{for(let i=0;i<80;i++){const m=await p.evaluate(()=>{const G=window.__pp.G();if(G&&G.mode==='kickoff')window.__pp.kickDeep();if(G&&G.bn)G.bn.left=0;return G&&G.mode});if(m==='presnap')return true;await p.waitForTimeout(150)}return false};
 const hud=()=>p.evaluate(()=>({play:getComputedStyle(document.getElementById('bPlay')).display,chk:getComputedStyle(document.getElementById('bChk')).display,open:[...document.querySelectorAll('#gpl.on,#pcs.on,#dcs.on,#gpz.on,#pzs.on,.pdw,#xp.on')].map(e=>e.id||e.className).join(','),body:document.body.className}));
 await p.evaluate(()=>{const pp=window.__pp;const d=pp.stdDraft('A',undefined,false);pp.stdNew(d,1);pp.ttlShow(true)});await p.waitForTimeout(400);
 // 1: designer opened and closed (BACK), then a game: PLAY CALL at presnap, nothing of the designer left
 await p.evaluate(()=>window.__pp.openDesigner());await p.waitForTimeout(500);
 const inD=await p.evaluate(()=>document.querySelectorAll('#pdp .pdw').length);ok(inD>0,'1: the designer shows PREVIEW / CALL THIS PLAY ('+inD+')');
 await p.evaluate(()=>window.__pp.closeDesigner());await p.waitForTimeout(400);
 ok(await p.evaluate(()=>document.querySelectorAll('.pdw').length===0),'2: after BACK no designer button is left in the page');
 await p.evaluate(()=>window.__pp.ttlShow(true));await p.waitForTimeout(400);await p.evaluate(()=>{const b=[...document.querySelectorAll('[data-tt="qp"]')].find(x=>x.offsetParent);if(b)b.click();else{const k=[...document.querySelectorAll('button')].find(b=>b.offsetParent&&/KICK OFF|QUICK GAME/.test(b.textContent));k&&k.click()}});
 ok(await toSnap(),'3: the game reaches its first snap');const h=await hud();ok(h.play!=='none'&&h.chk!=='none','4: PLAY CALL and CHECK show after the designer '+JSON.stringify(h));
 // 5: the play window (#dcip) still hides the game buttons
 await p.evaluate(()=>window.__pp.dciOpen('c2'));await p.waitForTimeout(100);
 ok(await p.evaluate(()=>getComputedStyle(document.getElementById('bPlay')).display==='none'),'5: an open play window still hides PLAY CALL');
 await p.evaluate(()=>window.__pp.dciClose());await p.waitForTimeout(100);ok(await p.evaluate(()=>getComputedStyle(document.getElementById('bPlay')).display!=='none'),'5b: closing the play window brings PLAY CALL back');
 // 6: no game (G gone) but the last game's uniforms kept: the designer draws, no crash (#190 2)
 await p.click('#bMenu');await p.click('#gpz [data-pz=leave]');await p.click('[data-xp=yes]');await p.waitForTimeout(400);
 const st=await p.evaluate(()=>({g:!!window.__pp.G(),ru:!!window.__pp.RUNU()}));
 await p.evaluate(()=>window.__pp.openDesigner());await p.waitForTimeout(800);await p.evaluate(()=>window.__pp.closeDesigner());await p.waitForTimeout(200);
 ok(errs.length===0,'6: designer with no game ('+JSON.stringify(st)+'): no page errors '+errs.join('|'));
 ok(await p.evaluate(()=>!/Something went wrong/.test(document.body.innerText)),'7: no crash screen');
 await b.close();console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})();
