/* v5.15: RANKED lets the player choose the camera. The RANKED screen has the CAMERA row (the one bqcam setting, shared with QUICK PLAY); picking
   BEHIND QB there gives a behind-QB ranked game; SETTINGS > SCREEN in the game switches it back for the next snap. usage: node v515cam.js [index.html] */
const {chromium}=require('playwright');const URL='file://'+(process.argv[2]||'/home/claude/pp/index.html');let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const c=await b.newContext({viewport:{width:844,height:390}});await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','standard');window.__TITLE=1});
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto(URL);await p.waitForFunction(()=>window.__pp&&window.__pp.rkOpen);
 const r=await p.evaluate(async()=>{const pp=window.__pp,W=ms=>new Promise(r=>setTimeout(r,ms)),o={};pp.rkOpen();
  o.row=!!document.querySelector('#rk .bqw');o.words=/90-second quarters/i.test(document.getElementById('rk').textContent);
  document.querySelector('#rk .bqw [data-bq="1"]').click();o.pref=localStorage.getItem('pixelPigskin.bqcam');
  document.querySelector('#rk [data-rk="play"]').click();
  for(let i=0;i<300;i++){const G=pp.G();if(G&&G.mode==='presnap'&&G.poss==='me'&&!(pp.BEAT&&pp.BEAT.on))break;if(G&&G.mode==='kickoff')pp.kickDeep();if(G&&G.bn)G.bn.left=0;if(pp.BEAT)pp.BEAT.on=null;await W(50)}
  o.rk=!!pp.G().rk;o.behind=pp.bqOn();
  pp.openSet();await W(200);const t=[...document.querySelectorAll('.setr button')].find(b=>/SCREEN/i.test(b.textContent));if(t)t.click();await W(200);
  const s=[...document.querySelectorAll('.bqw [data-bq="0"]')].find(e=>e.offsetParent);o.inGame=!!s;if(s)s.click();
  pp.closeSet?pp.closeSet():0;pp.G().mode='presnap';o.side=!pp.bqOn();return o});
 ok(r.row&&r.words,'the RANKED screen has the CAMERA row and says 90-second quarters');
 ok(r.pref==='behind'&&r.rk&&r.behind,'BEHIND QB picked on the RANKED screen: the ranked game is behind the QB '+JSON.stringify(r));
 ok(r.inGame&&r.side,'SETTINGS > SCREEN in the ranked game has CAMERA, and SIDE takes effect at the next snap');
 ok(!errs.length,'no page errors '+errs.slice(0,2).join(' | '));
 await b.close();console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})();
