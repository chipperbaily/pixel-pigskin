/* v3.40 (Dec 10, 2026): FIRST FIVE MINUTES in a real browser. usage: node v340b.js (NODE_PATH=/tmp/nm/node_modules, NODE_OPTIONS unset) */
const {chromium}=require('playwright');const fs=require('fs');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const SEED=`let k=9;Math.random=()=>{k=(Math.imul(k,1664525)+1013904223)>>>0;return k/4294967296};`;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const html=fs.readFileSync('/home/claude/pp/index.html','utf8');
 ok(/APP_VERSION="(?:[4-9]\.\d\d|3\.(?:4\d|[5-9]\d))"/.test(html)&&/pp-v1(1\d|[2-9]\d)/.test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'0: version 3.40 or newer');
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const page=async(w,h)=>{const ctx=await b.newContext({viewport:{width:w||844,height:h||390},hasTouch:true,isMobile:true}),p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e)));
  await p.goto('file:///home/claude/pp/index.html');await p.waitForFunction(()=>window.__pp);await p.evaluate(()=>{if(!window.__KEEPSTY){localStorage.removeItem('pixelPigskin.style');localStorage.removeItem('pixelPigskin.tut');localStorage.removeItem('pixelPigskin.fg')}window.__pp.HOME.qk=null});   /* v5.37 (#310): HOME.fsv is kept: a fresh phone opens on NEW LEAGUE, so QUICK LEAGUE is already applied at boot and fsv holds the FULL SEASON defaults */await p.evaluate(SEED=>{eval(SEED);window.__PBPOFF=true;window.__pp.ttlShow(true)},SEED);await sleep(200);return{p,ctx,errs}};
 const tutText=p=>p.evaluate(()=>{const e=document.getElementById('tut');return e&&e.classList.contains('on')?e.innerText.replace(/\n+/g,' | '):''});
 const toMyPre=p=>p.evaluate(()=>{const pp=window.__pp;for(let i=0;i<6000;i++){const G=pp.G();if(G.mode==='presnap'&&G.poss==='me'&&G.down<4)break;if(G.mode==='presnap'&&G.poss==='me'&&G.down===4){G.down=1;continue}if(G.mode==='kickoff'||G.mode==='patchoice'){return G.mode}pp.update(.1)}return pp.G().mode});
 /* ---- 1 fresh phone: PLAY NOW and the whole guided drive ---- */
 {const {p,ctx,errs}=await page();
  const btn=await p.evaluate(()=>{const e=document.querySelector('[data-tt="now"]');return e?{t:e.textContent,h:Math.round(e.getBoundingClientRect().height),y:e.classList.contains('alt')}:null});
  ok(btn&&/^PLAY NOW/.test(btn.t)&&btn.h>=44&&!btn.y,'1: a fresh phone shows a large PLAY NOW on HOME ('+JSON.stringify(btn)+')');
  await p.evaluate(()=>{document.querySelector('[data-tt="now"]').click();const b=document.querySelector('#styp.on [data-styp="casual"]');if(b)b.click()});await sleep(300);
  const g0=await p.evaluate(()=>{const G=window.__pp.G();return{first:G.first,tut:G.tut,exh:G.exh,d:window.__pp.DIFF(),d0:window.__pp.DIFF0()}});
  ok(g0.first==='me'&&g0.tut&&g0.exh,'1b: PLAY NOW starts a quick game in which the player receives');
  ok(g0.d===1&&g0.d0===2,'1c: the guided drive plays easy (level '+g0.d+'), the saved setting stays '+g0.d0);
  await toMyPre(p);await sleep(150);
  let t=await tutText(p);ok(/Drag the QB back and let go\./.test(t)&&(await p.evaluate(()=>(document.getElementById("tutx")||{}).textContent))==="EXIT TUTORIAL","2: step 1 PASS shows with EXIT TUTORIAL: "+t);
  const c0=await p.evaluate(()=>{const pp=window.__pp,c=pp.G().clock;for(let i=0;i<50;i++)pp.update(.1);return[c,pp.G().clock,pp.G().mode]});
  ok(c0[0]===c0[1]&&c0[2]==='presnap','2b: the clock does not run while a step waits');
  const hand=await p.evaluate(()=>{const h=document.querySelector('.tuh');return h?h.className:''});ok(/tuh-pass/.test(hand),'2c: an animated hand shows the move');
  /* a run first does not move the pass step on */
  await p.evaluate(()=>{const pp=window.__pp;pp.snap('run');for(let i=0;i<400&&pp.G().mode==='live';i++)pp.update(.05)});await toMyPre(p);await sleep(120);
  ok(/Drag the QB back/.test(await tutText(p)),'2d: the step waits for the actual move (a run does not count)');
  await p.evaluate(()=>{const pp=window.__pp,G=pp.G();pp.snap('pass');for(let i=0;i<40&&G.play.phase!=='back';i++)pp.update(.05);for(let i=0;i<12;i++)pp.update(.05);pp.throwAt(G.los+8,20)});await sleep(150);
  ok(/Green is open, yellow is tight, red is covered\./.test(await tutText(p)),'3: after the first throw the ring line shows');
  await p.evaluate(()=>{const pp=window.__pp;for(let i=0;i<400&&pp.G().mode==='live';i++)pp.update(.05)});await toMyPre(p);await p.evaluate(()=>{window.__pp.TUT.ring=0});await sleep(150);
  t=await tutText(p);ok(/Or tap a receiver to throw right away\./.test(t),'4: step 2 QUICK THROW: '+t);
  await p.evaluate(()=>{const pp=window.__pp,G=pp.G();pp.snap('pass');for(let i=0;i<40&&G.play.phase!=='back';i++)pp.update(.05);for(let i=0;i<8;i++)pp.update(.05);pp.throwTo(G.recs[0]);for(let i=0;i<400&&pp.G().mode==='live';i++)pp.update(.05)});
  await toMyPre(p);await sleep(150);t=await tutText(p);ok(/Tap the running back, then swipe up or down to steer\./.test(t),'5: step 3 RUN: '+t);
  await p.evaluate(()=>{const pp=window.__pp;pp.snap('run');for(let i=0;i<400&&pp.G().mode==='live';i++)pp.update(.05)});await toMyPre(p);await sleep(150);
  t=await tutText(p);ok(/Tap PLAY CALL to pick a play, or just snap and the suggested play runs\./.test(t),'6: step 4 CALL A PLAY: '+t);
  await p.evaluate(()=>{const pp=window.__pp;pp.openCalls();pp.closeCalls()});await sleep(150);
  ok((await tutText(p))==='','6b: after CALL PLAY the score part has no teaching (soft defense on: '+(await p.evaluate(()=>window.__pp.TUT.soft))+')');
  /* drive to the end zone */
  const m=await p.evaluate(()=>{const pp=window.__pp;const L=[];pp.G().clock=pp.G().qLen*4-20;for(let k=0;k<30;k++){const G=pp.G();if(G.mode==='patchoice')return'pat';L.push(G.mode+':'+G.poss+':'+Math.round(G.clock)+':'+G.los);if(G.mode==='presnap'&&G.poss==='me'){G.los=107;G.down=1;G.fd=110;pp.setPresnap();pp.snap('run')}pp.update(.05);for(let i=0;i<600&&pp.G().mode!=='presnap'&&pp.G().mode!=='patchoice';i++)pp.update(.05)}return pp.G().mode+' '+L.slice(0,6).join(' ')});
  ok(m==='pat','7: the drive reaches the end zone ('+m+')');
  await p.evaluate(()=>window.__pp.startKickAim('xp'));await sleep(150);
  t=await tutText(p);ok(/Pull down to kick\. Pull sideways to aim\./.test(t),'8: the extra point step: '+t);
  await p.evaluate(()=>{const pp=window.__pp;pp.kickFire(0,100);for(let i=0;i<200&&pp.G().mode==='kick';i++)pp.update(.05);pp.update(.05)});await sleep(200);
  t=await tutText(p);ok(/You're ready\./.test(t)&&/FINISH THIS GAME/.test(t)&&/START A LEAGUE/.test(t),'9: the "You\'re ready" card follows: '+t);
  ok(await p.evaluate(()=>localStorage.getItem('pixelPigskin.tut'))==='1','9b: the tutorial is marked done');
  await p.evaluate(()=>document.querySelector('[data-tu="lg"]').click());await sleep(400);
  const nl=await p.evaluate(()=>({t:document.querySelector('#app').innerText,qk:window.__pp.HOME.qk}));
  ok(nl.qk===true&&/QUICK LEAGUE|More league types/.test(nl.t)&&/8 teams · 7 games · top 4 make the playoffs\./.test(nl.t),'10: START A LEAGUE opens NEW LEAGUE with QUICK LEAGUE picked');
  ok(errs.length===0,'10b: no page errors '+errs.slice(0,2));await ctx.close()}
 /* ---- 2 skipping at step 2 ---- */
 {const {p,ctx,errs}=await page();
  await p.evaluate(()=>window.__pp.tutGo());await toMyPre(p);
  await p.evaluate(()=>{const pp=window.__pp,G=pp.G();pp.snap('pass');for(let i=0;i<40&&G.play.phase!=='back';i++)pp.update(.05);for(let i=0;i<12;i++)pp.update(.05);pp.throwAt(G.los+8,20);for(let i=0;i<400&&pp.G().mode==='live';i++)pp.update(.05)});
  await toMyPre(p);await sleep(150);ok(/Or tap a receiver/.test(await tutText(p)),'11: at step 2');
  await p.evaluate(()=>document.getElementById('tutx').click());await sleep(400);
  ok((await tutText(p))===''&&!(await p.evaluate(()=>window.__pp.TUT.on||!!window.__pp.G()))&&await p.evaluate(()=>!!document.querySelector('[data-xh="go"]')&&localStorage.getItem('pixelPigskin.tut')==='1'),'11b: EXIT TUTORIAL (v5.78, #468): the tutorial is done and the QUICK PLAY set-up opens');
  ok(errs.length===0,'11e: no page errors '+errs.slice(0,2));await ctx.close()}
 /* ---- 3 QUICK LEAGUE, existing player, first league game ---- */
 {const {p,ctx,errs}=await page(390,800);await p.evaluate(()=>localStorage.setItem('pixelPigskin.style','standard'));   /* v3.41: CASUAL shows QUICK LEAGUE only */
  const click=t=>p.evaluate(t=>{const e=[...document.querySelectorAll('#nav button,#app button')].find(x=>x.textContent.trim()===t&&x.getBoundingClientRect().width);if(e)e.click();return !!e},t);
  if(!await click('NEW LEAGUE')){await p.evaluate(()=>{const b=document.querySelector('#ttl [data-tt=lg]');if(b)b.click()});await sleep(300);if(!await click('NEW LEAGUE'))await click('+ NEW LEAGUE')}await sleep(300);   /* v5.37 (#310): HOME has LEAGUES since v4.58; NEW LEAGUE is behind it */
  const q=await p.evaluate(()=>({t:document.querySelector('#app').innerText,b:[...document.querySelectorAll('#app button')].filter(x=>x.getBoundingClientRect().width).map(x=>x.textContent.trim())}));
  ok(q.b.includes('QUICK LEAGUE')&&q.b.includes('FULL SEASON')&&!q.b.includes('PRO 32')&&!q.b.includes('MORE OPTIONS')&&!q.b.includes('NEW RANDOM PLAYERS'),'12: QUICK LEAGUE is first: name, team pick and START only');
  await click('FULL SEASON');await sleep(250);
  const f=await p.evaluate(()=>({b:[...document.querySelectorAll('#app button,#app summary')].filter(x=>x.getBoundingClientRect().width).map(x=>x.textContent.trim()),open:document.getElementById('nlmo')&&document.getElementById('nlmo').open,H:(({lk,pl,inj,ait,tp})=>({lk,pl,inj,ait,tp}))(window.__pp.HOME)}));
  ok(['PRO 32','COLLEGE 60','8 TEAMS','CUSTOM','MORE OPTIONS','START LEAGUE'].every(x=>f.b.includes(x))&&f.open===false,'13: FULL SEASON shows the sizes and a closed MORE OPTIONS');
  ok(f.H.lk==='NFL'&&f.H.pl==='STD'&&f.H.inj==='OFF'&&(f.H.ait||'NORMAL')==='NORMAL'&&f.H.tp!==false,'13b: FULL SEASON keeps today\'s defaults '+JSON.stringify(f.H));
  await p.evaluate(()=>{const d=document.getElementById('nlmo');d.open=true;d.dispatchEvent(new Event('toggle'))});await sleep(100);
  ok(await p.evaluate(()=>localStorage.getItem('pixelPigskin.nlmo'))==='1','13c: MORE OPTIONS remembers it was left open');
  await click('QUICK LEAGUE');await sleep(250);await click('START LEAGUE');await sleep(2500);
  const L=await p.evaluate(()=>{const S=window.__pp.S(),L=S.std;return{n:L.teams.length,g:L.sch.length,po:L.shape&&L.shape.po,nt:L.shape&&!!L.shape.noTie,inj:L.inj||'OFF',sty:L.teams.filter(t=>t.sty||t.ps||t.st).length,ait:L.rules.up&&L.rules.up.aiPct}});
  ok(L.n===8&&L.g===7&&L.po===4&&L.nt&&L.inj==='OFF','14: QUICK LEAGUE = 8 teams, 7 games, 4-team playoff, no ties, no injuries '+JSON.stringify(L));
  await p.evaluate(()=>window.__pp.ttlShow(true));await sleep(200);
  ok(!(await p.evaluate(()=>!!document.querySelector('[data-tt="now"]'))),'15: a phone with a league never shows PLAY NOW');
  await p.evaluate(()=>{document.querySelector('#ttl [data-tt=lg]').click();document.querySelector('#menu [data-play]').click()});await sleep(600);
  await click('PLAY GAME');await sleep(600);
  const d=await p.evaluate(()=>({d:window.__pp.DIFF(),d0:window.__pp.DIFF0(),tut:!!window.__pp.G().tut}));
  ok(d.d<d.d0&&!d.tut,'16: the first league game plays below the setting (level '+d.d+', setting '+d.d0+'), no guided steps');
  await p.evaluate(()=>{const pp=window.__pp;pp.G().me=21;pp.endGame()});await sleep(500);console.log('   post',await p.evaluate(()=>window.__pp.G().mode+' '+(document.querySelector('#app .screen.on')||{}).id+' ez='+window.__pp.G().ezLg));
  const fq=await p.evaluate(()=>{const e=document.getElementById('fgq');return e?e.innerText.replace(/\n+/g,' | '):''});
  ok(/Want it harder\?/.test(fq)&&/KEEP IT/.test(fq)&&/HARDER/.test(fq),'17: the final screen asks once: '+fq);
  await p.evaluate(()=>document.querySelector('[data-fg="up"]').click());await sleep(100);
  ok(await p.evaluate(()=>window.__pp.S().diff)===6&&!(await p.evaluate(()=>!!document.getElementById('fgq'))),'17b: HARDER sets the level one step up');
  /* sim the rest of the season and into season 2 */
  await p.evaluate(()=>document.getElementById('bPostGo').click());await sleep(400);
  for(let i=0;i<40;i++){const r=await p.evaluate(()=>{const f=t=>[...document.querySelectorAll('#app button')].find(x=>x.textContent.trim()===t&&x.getBoundingClientRect().width);const e=f('CONTINUE')||f('NEXT GAME')||f('SIM GAME')||f('NEXT SEASON');if(e){e.click();return e.textContent.trim()}return 'none'});await sleep(120);if(r==='NEXT SEASON'||r==='none')break}
  await sleep(400);
  const s2=await p.evaluate(()=>({s:window.__pp.S().season,w:window.__pp.S().week,scr:(document.querySelector('#app .screen.on')||{}).id}));
  ok(s2.s===2&&s2.w===0,'18: a QUICK LEAGUE sims to the playoffs and into season 2 ('+JSON.stringify(s2)+')');
  ok(errs.length===0,'18b: no page errors '+errs.slice(0,2));await ctx.close()}
 /* ---- 4 HOW TO PLAY and replay ---- */
 {const {p,ctx,errs}=await page(390,800);
  await p.evaluate(()=>localStorage.setItem('pixelPigskin.tut','1'));await p.evaluate(()=>window.__pp.ttlShow(true));await sleep(150);
  ok(!(await p.evaluate(()=>!!document.querySelector('[data-tt="now"]'))),'19: PLAY NOW goes away once the tutorial was done');
  await p.evaluate(()=>document.querySelector('[data-tt="help"]').click());await sleep(300);
  const h=await p.evaluate(()=>({rows:[...document.querySelectorAll('.hqi h4')].map(x=>x.textContent),pics:document.querySelectorAll('.hqi svg').length,det:document.querySelector('details.hqm')&&!document.querySelector('details.hqm').open,btn:!!document.querySelector('[data-hm="tut"]')}));
  ok(h.btn&&h.rows.join()==='PASS,QUICK THROW,RUN,PLAY CALL,KICK,4TH DOWN'&&h.pics===6&&h.det,'20: HOW TO PLAY: REPLAY TUTORIAL, six picture lines, MORE DETAILS closed');
  await p.evaluate(()=>document.querySelector('[data-hn="reset"]').click());await sleep(100);
  ok(await p.evaluate(()=>localStorage.getItem('pixelPigskin.tut'))===null&&await p.evaluate(()=>window.__pp.tutPlayNow()),'21: SHOW TIPS AGAIN brings the tutorial back');
  await p.evaluate(()=>document.querySelector('[data-hm="tut"]').click());await sleep(300);await p.evaluate(()=>{const c=document.querySelector('#styp .stpc');if(c&&c.offsetWidth)c.click()});await sleep(500);   /* v5.84: no style yet: the first pick comes first */
  ok(await p.evaluate(()=>!!(window.__pp.G()&&window.__pp.G().tut&&window.__pp.TUT.on)),'22: REPLAY TUTORIAL starts the guided game');
  ok(errs.length===0,'22b: no page errors '+errs.slice(0,2));await ctx.close()}
 await b.close();console.log(fails?('FAILED '+fails+' of '+n):('ALL '+n+' CHECKS PASSED'));process.exit(fails?1:0)})();
