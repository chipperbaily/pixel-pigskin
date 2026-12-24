/* v4.80 (#184): two QUICK GAMEs in one session. v5.37 (#310): HOME says QUICK PLAY now. HOME > QUICK GAME > MENU > LEAVE GAME > LEAVE > KICK OFF: the second game still has PLAY CALL and CHECK,
   the pause sheet is closed and nothing is left marked open. */
const {chromium}=require('playwright');const URL='file:///home/claude/pp/index.html';let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const c=await b.newContext({viewport:{width:844,height:390}});
 await c.addInitScript(()=>{if(!sessionStorage.getItem('x')){localStorage.clear();sessionStorage.setItem('x',1)}localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','standard')});
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto(URL);await p.waitForFunction(()=>window.__pp);
 const toSnap=async()=>{for(let i=0;i<80;i++){const m=await p.evaluate(()=>{const G=window.__pp.G();if(G&&G.mode==='kickoff')window.__pp.kickDeep();if(G&&G.bn)G.bn.left=0;return G&&G.mode});if(m==='presnap')return true;await p.waitForTimeout(150)}return false};
 const hud=()=>p.evaluate(()=>({play:getComputedStyle(document.getElementById('bPlay')).display,chk:getComputedStyle(document.getElementById('bChk')).display,open:[...document.querySelectorAll('#gpl.on,#pcs.on,#dcs.on,#gpz.on,#pzs.on,.pdw,#xp.on')].map(e=>e.id||e.className).join(','),body:document.body.className}));
 await p.evaluate(()=>{const pp=window.__pp;const d=pp.stdDraft('A',undefined,false);pp.stdNew(d,1);pp.ttlShow(true)});await p.waitForTimeout(400);
 await p.evaluate(async()=>{[...document.querySelectorAll('[data-tt="qp"]')].find(x=>x.offsetParent).click();if(!window.__pp.G()){await new Promise(r=>setTimeout(r,300));const g=document.querySelector('[data-xh="go"]');if(g&&g.offsetParent!==null)g.click()}});
 ok(await toSnap(),'1: game 1 reaches its first snap');const h1=await hud();ok(h1.play!=='none'&&h1.chk!=='none','1: PLAY CALL and CHECK show in game 1 '+JSON.stringify(h1));
 await p.click('#bMenu');await p.click('#gpz [data-pz=leave]');await p.click('[data-xp=yes]');await p.waitForTimeout(400);
 const left=await p.evaluate(()=>({gpz:document.getElementById('gpz').classList.contains('on'),xp:!!document.querySelector('#xp.on'),body:document.body.className}));
 ok(!left.gpz&&!left.xp&&!/pzon|hpon|rplon/.test(left.body),'2: leaving closes the pause sheet and the confirm '+JSON.stringify(left));
 const ko=await p.evaluate(()=>{const bs=[...document.querySelectorAll('button')].filter(b=>b.offsetParent);const b=bs.find(b=>/KICK OFF/.test(b.textContent))||bs.find(b=>/QUICK GAME|QUICK PLAY|PLAY NOW/.test(b.textContent));if(b){b.click();return b.textContent.trim()}return ''});await p.waitForTimeout(300);await p.evaluate(()=>{if(!window.__pp.G()){const g=[...document.querySelectorAll('[data-xh="go"]')].find(x=>x.offsetParent);if(g)g.click()}});   /* v5.47 (#359): HOME's QUICK PLAY opens the set-up after the first quick game */
 ok(!!ko,'3: a second game starts ('+ko+')');
 ok(await toSnap(),'3: game 2 reaches its first snap');const h2=await hud();ok(h2.play!=='none'&&h2.chk!=='none'&&!h2.open,'4: PLAY CALL and CHECK show in game 2, nothing marked open '+JSON.stringify(h2));
 ok(errs.length===0,'5: no page errors '+errs.join('|'));await b.close();console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})();
