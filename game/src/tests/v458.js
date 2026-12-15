/* v4.58 (bulletin #136, simple game JOB B): HOME, QUICK PLAY, the CASUAL GAME tab. usage: node v458.js */
const {chromium}=require('playwright');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const page=async(vp,style)=>{const c=await b.newContext({viewport:vp});await c.addInitScript(st=>{if(!sessionStorage.getItem('clr')){localStorage.clear();sessionStorage.setItem('clr','1')}localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style',st);window.__TITLE=1;window.__INST=1},style);
  const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));await p.goto('file:///home/claude/pp/index.html');await p.waitForFunction(()=>window.__pp);return{c,p,errs}};
 for(const vp of [{width:390,height:844},{width:844,height:390},{width:1180,height:820}]){const t=vp.width+'x'+vp.height+': ';
  const {c,p,errs}=await page(vp,'casual');
  const r=await p.evaluate(async()=>{const pp=window.__pp,W=ms=>new Promise(r=>setTimeout(r,ms)),o={};pp.ttlShow(true);await W(300);const e=document.getElementById('ttl');
   const vis=[...e.querySelectorAll('button,a')].filter(x=>x.offsetParent);o.big=(e.querySelector('.ttnow')||{}).textContent;o.row=[...e.querySelectorAll('.hsrow .btn')].map(x=>x.textContent.trim()||x.getAttribute('aria-label'));
   o.newlg=vis.some(x=>/NEW LEAGUE/.test(x.textContent));o.ih=!!e.querySelector('.hsih');o.card=!!e.querySelector('.inst');o.scroll=e.scrollHeight>e.clientHeight+1;
   e.querySelector('[data-tt="qp"]').click();await W(400);o.mode=pp.G()&&pp.G().mode;o.exh=!!(pp.G()&&pp.G().exh);return o});
  ok(r.big==='QUICK PLAY'&&JSON.stringify(r.row)===JSON.stringify(['LEAGUES','PLAYBOOK','HOW TO PLAY','Settings'])&&!r.newlg,t+'HOME: one big QUICK PLAY and LEAGUES / PLAYBOOK / HOW TO PLAY / gear '+JSON.stringify(r.row));
  ok(r.ih&&!r.card,t+'INSTALL is a one-line hint, not a card');
  ok(!r.scroll,t+'HOME fits without scrolling');
  ok(r.exh&&r.mode&&r.mode!=='menu',t+'HOME QUICK PLAY goes straight into a game ('+r.mode+')');
  ok(!errs.length,t+'no page errors '+errs.join(' | '));await c.close()}
 {const {c,p}=await page({width:844,height:390},'casual');
  const r=await p.evaluate(async()=>{const pp=window.__pp,W=ms=>new Promise(r=>setTimeout(r,ms)),o={};const d=pp.stdDraft('T');pp.stdNew(d,3);pp.saveNow&&pp.saveNow();pp.ttlShow(true);await W(300);const e=document.getElementById('ttl');
   o.cont=!!e.querySelector('[data-tt="cont"]');o.qp=!!e.querySelector('.ttnow[data-tt="qp"]');   /* v4.76 (#170): QUICK GAME is a small link under CONTINUE, not a big button */
   pp.renderHub();await W(300);const h=document.getElementById('hub');o.line=(h.querySelector('.hbml')||{}).textContent;o.ratings=/out of 10|OFFENSE|DEFENSE/i.test(h.innerText);o.play=/PLAY GAME/.test(h.innerText)&&/SIM GAME/.test(h.innerText);
   pp.hmOpen('ex');await W(300);const m=document.getElementById('mbody')||document;o.kick=!!document.querySelector('[data-xh="go"]');o.sel=!!document.querySelector('#xhS');o.more=!!document.querySelector('[data-xh="more"]');
   document.querySelector('[data-xh="more"]').click();await W(300);o.sel2=!!document.querySelector('#xhS');o.trn=!!document.querySelector('[data-trn="open"][data-from="ex"]');
   const opts=[...document.querySelectorAll('#xhS option')].map(x=>x.textContent);o.dup=opts.length!==new Set(opts).size;return o});
  ok(r.cont&&!r.qp,'with a league: CONTINUE is the one big button');
  ok(/About even|favored|underdog/.test(r.line||'')&&!r.ratings&&r.play,'CASUAL GAME tab: matchup line "'+r.line+'", no ratings, PLAY / SIM');
  ok(r.kick&&!r.sel&&r.more&&r.sel2&&r.trn,'QUICK PLAY setup: two teams + KICK OFF; league, TRAINING ROOM and the rest under MORE '+JSON.stringify(r));
  ok(!r.dup,'each league listed once');await c.close()}
 {const {c,p}=await page({width:844,height:390},'standard');
  const r=await p.evaluate(async()=>{const pp=window.__pp,W=ms=>new Promise(r=>setTimeout(r,ms));const d=pp.stdDraft('T');pp.stdNew(d,3);pp.renderHub();await W(300);const h=document.getElementById('hub');return!!h.querySelector('.rts')&&/Stars compare the teams/.test(h.innerText)});   /* v4.75 (#157): STANDARD shows the ratings as stars */
  ok(r,'STANDARD GAME tab keeps the ratings');await c.close()}
 /* JOB C (#137) */
 {const {c,p}=await page({width:844,height:390},'coach');
  const r=await p.evaluate(async()=>{const pp=window.__pp,W=ms=>new Promise(r=>setTimeout(r,ms)),o={};pp.newFranchise('C',0);pp.startGame();let g=0;while(!(pp.G().mode==='presnap'&&pp.G().poss==='me')&&g++<4000)pp.update(.2);await W(300);
   const vis=id=>{const e=document.getElementById(id);return !!e&&e.offsetParent!==null&&getComputedStyle(e).display!=='none'};
   o.play0=vis('bPlay');pp.openCalls();await W(200);o.playSheet=vis('bPlay')||vis('bChk')||vis('hstrip');pp.closeCalls();await W(200);
   pp.pzOpen&&pp.pzOpen();await W(200);o.playMenu=vis('bPlay')||vis('bChk');pp.pzClose&&pp.pzClose();
   pp.dcAsk(25);await W(300);o.dcTop=[...document.querySelectorAll('#dcs .dchd button')].map(b=>b.textContent.trim());pp.renderHub&&0;
   return o});
  ok(r.play0&&!r.playSheet&&!r.playMenu,'C2 nothing on the field HUD shows over CALL A PLAY or MENU '+JSON.stringify(r));
  ok(r.dcTop.length===1&&/OPTIONS/.test(r.dcTop[0]),'C3 CALL YOUR DEFENSE: BASIC / ADVANCED / KEY sit under OPTIONS: '+r.dcTop);
  const f=await p.evaluate(async()=>{const pp=window.__pp;const d=pp.stdDraft('T');pp.stdNew(d,3);pp.renderHub();await new Promise(r=>setTimeout(r,300));const big=document.querySelector('#hub [data-act="play"]'),sec=document.querySelector('#hub [data-act="sim"]');return{big:getComputedStyle(big).fontFamily,sec:getComputedStyle(sec).fontFamily}});
  ok(/Press Start/.test(f.big)&&/Atk/.test(f.sec),'C1 the one big action keeps the pixel font, the secondary button is the regular font '+JSON.stringify(f));await c.close()}
 await b.close();console.log(fails?fails+' of '+n+' FAILED':'ALL OK ('+n+')');process.exit(fails?1:0)})();
