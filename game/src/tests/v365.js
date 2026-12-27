/* v3.65 (Dec 11, 2026) FIXES FROM THE LIVE v3.64 CHECK: CALL YOUR DEFENSE fits a sideways phone (real pixel font loaded), SAVES AND CODES leads with the team,
   an account league signed out says "In your account (sign in to sync)" with no KEEP IT ONLINE.
   usage: NODE_PATH=/tmp/nm/node_modules node v365.js   (serves the game on localhost:8195; the pixel font from ../fonts or /home/claude/pp/fonts) */
const {chromium}=require('playwright');const fs=require('fs'),http=require('http'),path=require('path');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const ROOT='/home/claude/pp',PORT=8195;
const FONT=[path.join(ROOT,'fonts/press-start-2p-latin-400-normal.woff2'),path.join(__dirname,'fonts/press-start-2p-latin-400-normal.woff2')].find(f=>fs.existsSync(f));
const srv=http.createServer((q,s)=>{const u=decodeURIComponent(q.url.split('?')[0]);const f=u.startsWith('/fonts/')&&FONT?FONT:path.join(ROOT,u==='/'?'index.html':u);
 fs.readFile(f,(e,b)=>{if(e){s.writeHead(404);s.end();return}s.writeHead(200,{'content-type':f.endsWith('.html')?'text/html':f.endsWith('.woff2')?'font/woff2':'application/octet-stream'});s.end(b)})}).listen(PORT);
const PS2P="@font-face{font-family:'Press Start 2P';src:url(/fonts/press-start-2p-latin-400-normal.woff2) format('woff2')}";   /* off the game's address the page asks Google Fonts, which tests cannot reach: load the same file the live site serves */
(async()=>{
 ok(/APP_VERSION="(?:[4-9]\.\d\d|3\.(?:6[5-9]|[7-9]\d))"/.test(fs.readFileSync(ROOT+'/index.html','utf8')),'0: version 3.65 or newer');
 ok(!!FONT,'the real pixel font file is here (sizes measured with it)');
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 for(const [w,h] of [[844,390],[667,375]]){
  const c=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true});await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','standard');window.__CGAOFF=1;window.__SVUOFF=1});
  const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));await p.goto('http://localhost:'+PORT+'/index.html');await p.waitForFunction(()=>window.__pp);
  await p.addStyleTag({content:PS2P});await p.evaluate(async()=>{await document.fonts.load('10px "Press Start 2P"')});
  const r=await p.evaluate(async()=>{const pp=window.__pp;pp.newFranchise('AUTOC',0);pp.S().dfx='advanced';pp.openExh();document.querySelector('[data-ex="go"]').click();let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2);
   pp.dcAsk(34);await new Promise(r=>setTimeout(r,150));const e=document.getElementById('dcs');e.scrollTop=0;
   const hd=document.querySelector('#dcs .dchd').getBoundingClientRect(),bar=document.querySelector('#dcs .dcbar').getBoundingClientRect(),cards=[...document.querySelectorAll('#dcs .dcc')];
   const t0=cards[0].getBoundingClientRect().top,row=cards.filter(x=>Math.abs(x.getBoundingClientRect().top-t0)<2).map(x=>x.getBoundingClientRect());
   const ab=document.querySelector('#dcs .dca b');
   return{font:document.fonts.check('10px "Press Start 2P"'),hdB:Math.round(hd.bottom),barT:Math.round(bar.top),rowB:Math.round(Math.max(...row.map(q=>q.bottom))),n:row.length,maxH:Math.round(Math.max(...cards.map(x=>x.getBoundingClientRect().height))),
    autoLines:Math.round(ab.getBoundingClientRect().height/14),hint:getComputedStyle(document.querySelector('#dcs .dcc .dch')).whiteSpace,tag:!!document.querySelector('#dcs .dcgt')&&getComputedStyle(document.querySelector('#dcs .dcgt')).display!=='none',
    h4:getComputedStyle(document.querySelector('#dcs .dcl h4')).display,keyNote:/whole drive plays out/.test(document.querySelector('#dcs .dckey').textContent)}});
  console.log('   '+w+'x'+h+': header bottom '+r.hdB+', first row '+r.n+' cards ending at '+r.rowB+', CALL IT bar at '+r.barT+', tallest card '+r.maxH);
  ok(r.font,w+'x'+h+': the pixel font is in use');
  ok(r.hdB<=70,w+'x'+h+': the header ends at '+r.hdB+' px (70 or less)');
  ok(r.rowB<=r.barT-8,w+'x'+h+': the first row of cards ends '+(r.barT-r.rowB)+' px above the CALL IT bar (8 or more)');
  {const q=await p.evaluate(()=>{const b=[...document.querySelectorAll('#dcs button')].filter(x=>/^CALL IT/i.test(x.textContent.trim())&&x.offsetWidth).map(x=>x.getBoundingClientRect())[0];return b?[Math.round(b.top),Math.round(b.bottom)]:null});ok(!!q&&q[0]>=0&&q[1]<=h,w+'x'+h+': CALL IT is on the screen without scrolling '+q)}   /* v5.90 (#516): was "every card is 150 px or less": the cards are big pictures now, with CALL IT on the picked one */
  ok(r.autoLines===1&&r.hint==='nowrap','AUTO: X is one line, the hint is one line');
  ok(r.tag&&r.h4==='none'&&r.keyNote,'group names are tags on the cards; the drive note is in KEY');
  ok(!errs.length,'no page errors '+errs.slice(0,1));await c.close()}
 /* SAVES AND CODES: the team first; an account league signed out */
 {const c=await b.newContext({viewport:{width:390,height:844}});await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','standard');window.__CGAOFF=1;window.__SVUOFF=1});
  const p=await c.newPage();await p.goto('http://localhost:'+PORT+'/index.html');await p.waitForFunction(()=>window.__pp&&window.__pp.cgShow);
  const r=await p.evaluate(async()=>{const pp=window.__pp;pp.newFranchise('VALLEY IBEX',0);pp.save&&pp.save();pp.newFranchise('IRON SHARKS',0);pp.save&&pp.save();await new Promise(r=>setTimeout(r,100));
   const K='pixelPigskin.idx',a=JSON.parse(localStorage.getItem(K));const sh=a.find(e=>/SHARKS/i.test(e.team));if(sh){sh.lk='72270';sh.acct=1}localStorage.setItem(K,JSON.stringify(a));
   pp.openMenu&&pp.openMenu();pp.cgShow('list');await new Promise(r=>setTimeout(r,100));
   const slots=[...document.querySelectorAll('#cg .cgl .slot')].map(s=>({first:s.querySelector('.nm b').textContent,sm:s.querySelector('.nm .sm').textContent,st:(s.querySelector('.cgst')||{}).textContent||'',keep:!!s.querySelector('[data-cg="create"]')}));
   return{slots,teams:a.map(e=>e.team)}});
  console.log('   '+JSON.stringify(r.slots));
  ok(r.slots.length>=2&&r.slots.every(s=>r.teams.some(t=>t.toUpperCase()===s.first.toUpperCase())),'SAVES AND CODES: the team name is the bold first line of every card');
  ok(r.slots.every(s=>/season \d+/.test(s.sm)),'the small line is "league name · season N"');
  const shk=r.slots.find(s=>/SHARKS/i.test(s.first)),vib=r.slots.find(s=>/IBEX/i.test(s.first));
  ok(shk&&/In your account \(sign in to sync\)/.test(shk.st)&&!shk.keep,'the account league signed out: "In your account (sign in to sync)", no KEEP IT ONLINE ('+(shk&&shk.st)+')');
  ok(vib&&/Only on this device/.test(vib.st)&&vib.keep,'a league only on this device still offers KEEP IT ONLINE');
  await c.close()}
 await b.close();srv.close();console.log(fails?'FAILED '+fails+' of '+n:'ALL '+n+' CHECKS PASSED');process.exit(fails?1:0)})().catch(e=>{console.log('CRASH',e&&e.stack||e);srv.close();process.exit(1)});
