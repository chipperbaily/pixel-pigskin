/* v3.49 (Dec 11, 2026): GAME HIGHLIGHTS. usage: NODE_PATH=/tmp/nm/node_modules NODE_OPTIONS="--require /home/claude/t/pbpoff.js" node v349.js */
const {chromium}=require('playwright');const fs=require('fs');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const html=fs.readFileSync('/home/claude/pp/index.html','utf8');
 ok(/APP_VERSION="(?:[4-9]\.\d\d|3\.(?:49|[5-9]\d))"/.test(html)&&/pp-v1(19|[2-9]\d)/.test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'0: version 3.49 or newer');
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const page=async(hl,frz)=>{const ctx=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true}),p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e)));
  await p.addInitScript(([hl,frz])=>{if(frz){window.requestAnimationFrame=()=>0}let k=9,n=0;Math.random=()=>{n++;k=(Math.imul(k,1664525)+1013904223)>>>0;return k/4294967296};window.__RN=()=>n;
   try{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','standard');localStorage.setItem('pixelPigskin.hl',hl?'1':'0');localStorage.setItem('pixelPigskin.rateask','0')}catch(e){}},[hl,frz]);
  await p.goto('file:///home/claude/pp/index.html');await p.waitForFunction(()=>window.__pp);await p.evaluate(()=>{window.__PBPOFF=true});return{p,ctx,errs}};
 /* a scripted quick game: every snap a pass (or a run every third), stepped with update() only */
 const play=(p,o)=>p.evaluate(async o=>{const pp=window.__pp;pp.xhQuick();await new Promise(r=>setTimeout(r,200));const G=pp.G();/* v5.33 (#304): every game is recorded (rec.js) */let snaps=0,fr=0;const T=[];
  for(let k=0;k<60000&&G.mode!=='over';k++){
   if(G.mode==='presnap'&&G.poss==='me'){if(G.down===4)G.down=1;pp.snap(snaps%3===2?'run':'pass');snaps++;for(let i=0;i<14&&G.play&&G.play.phase==='back';i++)pp.update(.05);if(G.mode==='live'&&G.play.phase==='back')pp.throwTo(G.recs[snaps%3]);continue}
   if(G.mode==='patchoice'){pp.startKickAim&&0;}
   const t0=performance.now();pp.update(.05);if(o&&o.draw){pp.render();T.push(performance.now()-t0)}fr++;
   if(G.clock<=0&&G.mode==='presnap')break;if(snaps>=(o&&o.max||40))break}
  if(G.mode!=='over')pp.endGame();
  T.sort((a,b)=>a-b);const avg=T.length?T.reduce((s,x)=>s+x,0)/T.length:0;
  return{me:G.me,op:G.op,clock:Math.round(G.clock*100)/100,rn:window.__RN(),snaps,top:pp.HL.top.length,cur:!!pp.HL.cur,hlms:pp.HL.ms,avg,p95:T.length?T[Math.floor(T.length*.95)]:0,nf:T.length,btn:!!document.querySelector('#post #bHl'),
   rec:o&&o.rec&&(pp.RPR.last||pp.rpfNow())?JSON.stringify(pp.RPR.last||pp.rpfNow(),(k,v)=>k==='t0'||k==='id'?0:v):null}},o);
 /* 1 the same game, ON and OFF */
 const A=await page(true,true),B=await page(false,true);   /* no animation frames: the test drives the game, so real time cannot change it */
 const ra=await play(A.p,{rec:true,max:30}),rb=await play(B.p,{rec:true,max:30});
 ok(ra.me===rb.me&&ra.op===rb.op&&ra.clock===rb.clock&&ra.rn===rb.rn&&ra.snaps===rb.snaps,'1: a seeded game plays the same with HIGHLIGHTS ON and OFF ('+[ra.me,ra.op,ra.clock,ra.rn].join(',')+' / '+[rb.me,rb.op,rb.clock,rb.rn].join(',')+')');
 fs.writeFileSync('/tmp/ra.json',ra.rec||'');fs.writeFileSync('/tmp/rb.json',rb.rec||'');ok(ra.rec&&ra.rec===rb.rec,'2: the game recorder records the whole game, the same replay with highlights ON ('+(ra.rec||'').length+' chars)');
 ok(ra.top>=1&&ra.top<=3&&!ra.cur,'3: at most 3 plays are held after the game ('+ra.top+'), nothing half-captured');
 ok(ra.btn&&!rb.btn&&rb.top===0,'4: HIGHLIGHTS button with ON; OFF: no capture ('+rb.top+') and no button');
 /* 2 a TD, a long gain and an interception among small plays */
 const C=await page(true);
 const k3=await C.p.evaluate(async()=>{const pp=window.__pp;pp.xhQuick();await new Promise(r=>setTimeout(r,200));const G=pp.G(),HL=pp.HL;
  for(let k=0;k<3000&&!(G.mode==='presnap'&&G.poss==='me');k++)pp.update(.05);
  const fake=(kind,gain)=>{G.mode='presnap';G.poss='me';G.down=1;G.fd=G.los+10;pp.snap('pass');for(let i=0;i<12;i++)pp.update(.02);pp.hlEnd(kind,G.los+gain);G.play.phase='done'};
  fake('tackle',4);fake('td',40);fake('tackle',6);fake('tackle',30);fake('incomplete',0);fake('int',0);fake('tackle',8);fake('tackle',2);
  const L=HL.top.map(c=>c.cap);let maxFr=0;for(const c of HL.top)maxFr=Math.max(maxFr,c.fr.length);
  G.mode='over';pp.endGame();await new Promise(r=>setTimeout(r,50));return{L,n:HL.top.length,maxFr}});
 ok(k3.n===3&&k3.L.some(c=>/-yd TD/.test(c))&&k3.L.some(c=>/30-yd (pass|run)/.test(c))&&k3.L.some(c=>/INTERCEPTION/.test(c)),'5: a TD, a 30-yd gain and an interception are the three kept: '+k3.L.join(' | '));
 const rp=await C.p.evaluate(async()=>{const pp=window.__pp,G=pp.G(),x0=G.recs[0].x,me0=G.me,c0=[];document.querySelector('#post #bHl').click();await new Promise(r=>setTimeout(r,300));
  const ov=document.getElementById('hlov'),ovOn=ov.classList.contains('on'),post0=document.getElementById('post').classList.contains('on');c0.push(document.getElementById('hlcap').textContent);
  for(let i=0;i<5;i++){pp.render();await new Promise(r=>setTimeout(r,20))}
  const err=pp.HL.err||null;const same=G===pp.G()&&G.recs[0].x===x0&&G.me===me0&&G.mode==='over';
  document.querySelector('#hlov [data-hl="skip"]').click();c0.push(document.getElementById('hlcap').textContent);document.querySelector('#hlov [data-hl="skip"]').click();c0.push(document.getElementById('hlcap').textContent);
  document.querySelector('#hlov [data-hl="skip"]').click();await new Promise(r=>setTimeout(r,50));
  return{err,ov:ovOn,post0,caps:c0,same,back:document.getElementById('post').classList.contains('on'),ovOff:!ov.classList.contains('on')}});
 ok(rp.ov&&!rp.post0&&rp.caps.length===3&&rp.caps.every(c=>/^Q\d · .+\(\d of 3\)$/.test(c)),'6: the replay plays the plays in game order with captions: '+rp.caps.join(' | ')+JSON.stringify([rp.ov,rp.post0]));
 ok(rp.same,'7: the live game state is unchanged by the replay');ok(!rp.err,'7b: the replay frames draw with the game\'s own drawing, no error '+(rp.err||'').slice(0,300));
 ok(rp.back&&rp.ovOff,'8: at the end it returns to the final screen');
 const tm=await C.p.evaluate(async()=>{const pp=window.__pp;document.querySelector('#post #bHl').click();await new Promise(r=>setTimeout(r,5600));return document.getElementById('hlcap').textContent});
 ok(/\(2 of 3\)/.test(tm),'9: each play takes about 5 s ('+tm+')');
 await C.p.evaluate(()=>document.querySelector('#hlov [data-hl="close"]').click());
 const lv=await C.p.evaluate(async()=>{document.getElementById('bPostGo').click();await new Promise(r=>setTimeout(r,100));return window.__pp.HL.top.length});
 ok(lv===0,'10: leaving the final screen releases the highlights');
 /* 3 the setting row */
 const row=await C.p.evaluate(()=>window.__pp.hlRow());ok(/HIGHLIGHTS/i.test(row)&&/Keeps your 3 best plays to watch after the game\. Off saves a little phone work\./i.test(row.replace(/<[^>]+>/g,'')),'11: SETTINGS > DISPLAY has HIGHLIGHTS ON/OFF with its line '+row.replace(/<[^>]+>/g,'|'));
 /* 4 speed: draw frames ON vs OFF */
 const D1=await page(true),D2=await page(false);
 const f1=await play(D1.p,{draw:true,max:16}),f2=await play(D2.p,{draw:true,max:16}),f1b=await play(D1.p,{draw:true,max:16}),f2b=await play(D2.p,{draw:true,max:16});
 const on=(f1.avg+f1b.avg)/2,off=(f2.avg+f2b.avg)/2;
 console.log('   frames ON: avg '+on.toFixed(3)+' ms, p95 '+((f1.p95+f1b.p95)/2).toFixed(3)+' ms ('+(f1.nf+f1b.nf)+' frames); OFF: avg '+off.toFixed(3)+' ms, p95 '+((f2.p95+f2b.p95)/2).toFixed(3)+' ms; capture+scoring '+(f1.hlms+f1b.hlms).toFixed(2)+' ms in '+(f1.snaps+f1b.snaps)+' snaps');
 ok(on-off<.5,'12: ON adds less than 0.5 ms a frame on average ('+(on-off).toFixed(3)+' ms)');
 ok([A,B,C,D1,D2].every(x=>!x.errs.length),'13: no page errors '+[A,B,C,D1,D2].map(x=>x.errs.slice(0,1).join('')).join(''));
 await b.close();console.log(fails?'FAILED '+fails+' of '+n:'ALL '+n+' CHECKS PASSED');process.exit(fails?1:0)})();
