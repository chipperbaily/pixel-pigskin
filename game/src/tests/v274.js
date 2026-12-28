const PPV=require('./ver.js');
/* v2.74 check (Nov 30, 2026): PARK VIEW (the zoom-out at kickoff and change of possession) is OFF unless the owner turns it on. Real Chrome on file:///home/claude/pp/index.html. */
const {chromium}=require('playwright');let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
const URL=process.env.PP_INDEX||'file:///home/claude/pp/index.html';
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const run=async(val,fn)=>{const ctx=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
  await ctx.addInitScript('window.__PBPOFF=true;window.__SQOFF=true;window.__PARKOFF=false'+(val===undefined?'':";try{localStorage.setItem('pixelPigskin.parkview',"+JSON.stringify(val)+')}catch(e){}'));
  const p=await ctx.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.goto(URL);await p.waitForTimeout(400);await fn(p);ok(p.errs.length===0,'no page errors '+p.errs.join('|'));await ctx.close()};
 const first=p=>p.evaluate(()=>{const pp=window.__pp;pp.lgNew(pp.lgMake('PV74','NFL'),3);pp.startGame();return{on:pp.pvIsOn(),mode:pp.G().mode}});
 await run(undefined,async p=>{ok(await p.evaluate(()=>window.__pp.version)===PPV.cur(),'1: version 2.74');const r=await first(p);ok(!r.on&&r.mode==='banner','1: nothing saved: PARK VIEW off, the game opens on the banner (mode '+r.mode+')')});
 await run('{"v":1,"on":1}',async p=>{const r=await first(p);ok(r.on&&r.mode==='park','2: saved ON is kept: the zoom-out still plays (mode '+r.mode+')')});
 await run('{"v":1,"on":0}',async p=>{const r=await first(p);ok(!r.on&&r.mode==='banner','3: saved OFF stays off')});
 await run('not json',async p=>{const r=await first(p);ok(!r.on&&r.mode==='banner','4: unreadable value = off')});
 await run(undefined,async p=>{await p.evaluate(()=>{__pp.HS.more=true;__pp.setSet('pres','custom');const P=__pp.STP;P.D.sub='shows';const h=P.html('cam');window.TX=P.D.vals.parkview.full;P.D.sub='';const d=document.createElement('div');d.innerHTML=h;document.body.appendChild(d)});await p.waitForTimeout(300);
  const t=await p.evaluate(()=>{const d=document.querySelector('.pvw');return d?{sel:[...d.querySelectorAll('button.sel')].map(x=>x.textContent.trim()),txt:window.TX}:null});
  ok(!!t&&t.sel.length===1&&/^off$/i.test(t.sel[0]),'5: CAMERA > EACH SHOW has PARK VIEW with OFF selected ('+(t&&t.sel)+')');ok(!!t&&/OFF IS THE DEFAULT/i.test(t.txt),'5: the row says off is the default')});
 await b.close();console.log(fails?fails+' FAILED':'ALL PASS');process.exit(fails?1:0)})();
