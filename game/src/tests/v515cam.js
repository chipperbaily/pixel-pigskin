/* v5.15 RANKED camera, reworked in v5.17 (#255, #253): ranked has its OWN camera (pixelPigskin.rkcam, default SIDE), set in SETTINGS, not on the RANKED screen.
   Checks: no camera row on RANKED; a ranked game is SIDE even when QUICK PLAY uses BEHIND QB; SETTINGS in the ranked game shows CAMERA bound to the ranked camera
   (BEHIND QB there gives behind-QB at the next snap, and QUICK PLAY's setting stays); SETTINGS > SCREEN outside a game shows RANKED CAMERA; GAME SPEED is a fixed line
   and PLAY STYLE is hidden in a ranked game (#253 2); the CASUAL down box hides under SETTINGS (#253 1); HOW RANKED WORKS lists the 10 ranks and marks yours (#255 B).
   usage: node v515cam.js [index.html] */
const {chromium}=require('playwright');const URL='file://'+(process.argv[2]||'/home/claude/pp/index.html');let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const c=await b.newContext({viewport:{width:844,height:390}});await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','casual');localStorage.setItem('pixelPigskin.bqcam','behind');localStorage.setItem('pixelPigskin.ranked',JSON.stringify({v:1,r:437,g:5,hist:[]}));window.__TITLE=1});
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto(URL);await p.waitForFunction(()=>window.__pp&&window.__pp.rkOpen);
 const r=await p.evaluate(async()=>{const pp=window.__pp,W=ms=>new Promise(r=>setTimeout(r,ms)),o={},vis=e=>!!e&&!!e.offsetParent;pp.rkOpen();
  o.noRow=!document.querySelector('#rk .bqw')&&/90-second quarters/i.test(document.getElementById('rk').textContent);
  document.querySelector('#rk [data-rk="how"]').click();await W(100);const h=document.getElementById('rkh');
  o.ranks=h.querySelectorAll('.rkhr').length;o.me=[...h.querySelectorAll('.rkhme')].map(e=>e.textContent);o.tbl=h.querySelectorAll('.rkhx tbody tr').length;
  o.d500=[...h.querySelectorAll('.rkhx tbody tr')][1].textContent;o.exp=[pp.rkDelta(500,20,0),pp.rkDelta(500,0,20)];
  document.querySelector('#rkh [data-rk="howx"]').click();
  document.querySelector('#rk [data-rk="play"]').click();document.querySelector('#rku .rkgo').click();   /* v5.66 (#409): the two-team page's KICK OFF */
  
  for(let i=0;i<300;i++){const G=pp.G();if(G&&G.mode==='presnap'&&G.poss==='me'&&!(pp.BEAT&&pp.BEAT.on))break;if(G&&G.mode==='kickoff')pp.kickDeep();if(G&&G.bn)G.bn.left=0;if(pp.BEAT)pp.BEAT.on=null;await W(50)}
  o.rk=!!pp.G().rk;o.sideDefault=!pp.bqOn();const db=document.getElementById('dbox');o.boxBefore=!!db&&!db.hidden;
  pp.openSet();await W(300);const db2=document.getElementById('dbox');o.boxUnder=!db2||db2.hidden;
  const g=document.getElementById('gset');o.speed=(g.textContent.match(/Set by your rating: [0-9.]+/)||[''])[0];o.spd=pp.G().rk.spd;o.style=/PLAY STYLE/i.test(g.textContent);
  let t=[...g.querySelectorAll('button')].find(b=>/^\s*SCREEN\s*$/i.test(b.textContent));if(t&&!g.querySelector('[data-rkq]')){t.click();await W(200)}
  const rq=[...g.querySelectorAll('[data-rkq="1"]')].find(vis);o.dbg=[!!rq,!!g.querySelector('[data-bq]'),rq&&rq.closest('.stw').textContent.slice(0,60)];o.inGame=!!rq&&!g.querySelector('[data-bq]')&&/camera/i.test(rq.closest('.stw').textContent)&&!/ranked camera/i.test(rq.closest('.stw').textContent);if(rq)rq.click();
  o.saved=localStorage.getItem('pixelPigskin.rkcam');o.qp=localStorage.getItem('pixelPigskin.bqcam');const cb=[...g.querySelectorAll('button')].find(b=>/^\s*(BACK|CLOSE|RESUME|DONE)/i.test(b.textContent)&&b.offsetParent);o.cb=cb&&cb.textContent;if(cb)cb.click();else if(pp.show)pp.show(null);await W(300);pp.G().mode='presnap';o.gmd=[document.getElementById('gset').classList.contains('on')];o.behind=pp.bqOn();
  return o});
 ok(r.noRow,'the RANKED screen has no camera row (and says 90-second quarters)');
 ok(r.ranks===10&&r.me.length===1&&/GOLD/.test(r.me[0])&&/You are here/.test(r.me[0]),'HOW RANKED WORKS lists the 10 ranks and marks yours ('+r.me+')');
 ok(r.tbl===3&&r.d500.includes(String(Math.abs(r.exp[0])))&&r.d500.includes(String(Math.abs(r.exp[1]))),'the example table comes from rkDelta ('+r.d500+' vs '+r.exp+')');
 ok(r.rk&&r.sideDefault,'a ranked game is SIDE by default, though QUICK PLAY is set to BEHIND QB');
 ok(r.boxBefore&&r.boxUnder,'CASUAL: the down box hides under in-game SETTINGS '+JSON.stringify([r.boxBefore,r.boxUnder]));
 ok(r.speed==='Set by your rating: '+(Math.round(r.spd*10)/10).toFixed(1)&&!r.style,'ranked SETTINGS: GAME SPEED is a fixed line ('+r.speed+'), PLAY STYLE is hidden');
 ok(r.inGame&&r.saved==='behind'&&r.qp==='behind'&&r.behind,'SETTINGS in the ranked game: CAMERA sets the ranked camera; BEHIND QB at the next snap '+JSON.stringify([r.dbg,r.saved,r.qp,r.behind,r.cb,r.gmd]));
 /* outside a game: SETTINGS > SCREEN shows both rows; QUICK PLAY's camera does not move the ranked one */
 const s=await p.evaluate(async()=>{const pp=window.__pp,W=ms=>new Promise(r=>setTimeout(r,ms));localStorage.setItem('pixelPigskin.rkcam','side');localStorage.setItem('pixelPigskin.style','standard');
  try{pp.styReload&&pp.styReload()}catch(e){}const G=pp.G();if(G)G.mode='over';pp.openSet();await W(300);const g=document.getElementById('gset');
  const t=[...g.querySelectorAll('button')].find(b=>/^\s*SCREEN\s*$/i.test(b.textContent));if(t){t.click();await W(200)}
  return{rk:/RANKED CAMERA/i.test(g.textContent)&&!!g.querySelector('[data-rkq]'),qp:!!g.querySelector('[data-bq]'),side:g.querySelector('[data-rkq="0"]')&&g.querySelector('[data-rkq="0"]').classList.contains('sel')}});
 ok(s.rk&&s.qp&&s.side,'SETTINGS > SCREEN (no game): CAMERA and RANKED CAMERA '+JSON.stringify(s));
 ok(!errs.length,'no page errors '+errs.slice(0,2).join(' | '));
 await b.close();console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})();
