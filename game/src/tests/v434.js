/* v4.34 (Dec 13, 2026; bulletin #85): play data from unfinished games. config/recs.part = true: a collected game left after its first quarter sends what it has (done false). usage: as v348.js */
const {chromium}=require('playwright');const fs=require('fs');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const SEED=`let k=9;Math.random=()=>{k=(Math.imul(k,1664525)+1013904223)>>>0;return k/4294967296};`;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const STUB=SEED=>{eval(SEED);window.__PBPOFF=true;localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');window.__pp.styPick('standard');
  localStorage.setItem('pixelPigskin.acct',JSON.stringify({v:1,email:'alice@example.com',uid:'u1',name:'',t:1}));
  const T=window.__T={docs:[],cfg:JSON.parse(localStorage.getItem('__tcfg')||'null'),off:false,email:'alice@example.com'};
  window.__pp.LNK.test={uid:'u1',get email(){return T.email},ad:{get:async path=>path==='config/recs'&&T.cfg?{exists:true,data:T.cfg}:{exists:false,data:null},set:async(path,doc)=>{if(T.off)throw{cgKind:'net'};T.docs.push({path,doc})}}};
  window.__pp.ttlShow(true)};
(async()=>{
 const html=fs.readFileSync('/home/claude/pp/index.html','utf8');
 ok(/APP_VERSION="(?:[5-9]\.\d\d|4\.(3[4-9]|[4-9]\d))"/.test(html)&&/pp-v(20[4-9]|2[1-9]\d)/.test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'0: version 4.34 or newer');
 ok(/v\.part=!!\(d&&d\.part===true\)/.test(html),'0b: config/recs.part is read (bool, missing = off)');
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const ctx=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true}),p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e)));
 await p.goto('file:///home/claude/pp/index.html');await p.waitForFunction(()=>window.__pp);
 await p.evaluate(()=>{['pdshare','pdcfg','pdn','pdq','pdnote','rateask','pcs','pdpart','rpn','rpdue'].forEach(k=>localStorage.removeItem('pixelPigskin.'+k))});
 await p.evaluate(STUB,SEED);await sleep(200);
 const setCfg=c=>p.evaluate(c=>{window.__T.cfg=c;localStorage.setItem('__tcfg',JSON.stringify(c))},c);
 /* start a quick game, play n snaps; q2: move the clock into the 2nd quarter first, then play n more */
 const play=(n,q2)=>p.evaluate(async([n,q2])=>{const pp=window.__pp;let done=0;
   const run=async m=>{let d=0;for(let k=0;k<20000&&d<m;k++){const G=pp.G();if(!G)break;if(G.mode==='presnap'&&G.poss==='me'){if(G.down===4)G.down=1;pp.snap(k%2?'pass':'run');for(let i=0;i<30&&G.play&&G.play.phase==='back'&&G.play.t<.6;i++)pp.update(.05);if(G.mode==='live'&&G.play.phase==='back')pp.throwTo(G.recs[k%3]);for(let i=0;i<400&&G.mode==='live';i++)pp.update(.05);d++;continue}
     if(G.mode==='patchoice'||G.mode==='kickoff'){pp.update(.1);continue}pp.update(.1)}return d};
   done+=await run(n);if(q2){const G=pp.G();G.clock=Math.min(G.clock,G.qLen*3-5);done+=await run(n)}
   await new Promise(r=>setTimeout(r,300));
   const G=pp.G();return{done,q:G?pp.qLbl?pp.qLbl(G):null:null,part:pp.PDA.part,want:pp.PDA.want,kept:!!localStorage.getItem('pixelPigskin.pdpart')}},[n,q2]);
 const start=async()=>{await p.evaluate(()=>{const pp=window.__pp;try{const S=pp.S();if(S&&S.sbx)pp.xhLeave()}catch(e){}pp.ttlShow(true)});await sleep(150);await p.evaluate(()=>window.__pp.xhQuick());await sleep(400)};
 const leave=async()=>{await p.evaluate(()=>window.__pp.xpLeave());await sleep(800)};
 const docs=()=>p.evaluate(()=>window.__T.docs.filter(d=>/^gameRecs\//.test(d.path)).length);
 const last=()=>p.evaluate(async()=>{const a=window.__T.docs.filter(d=>/^gameRecs\//.test(d.path)),d=a[a.length-1].doc,bin=Uint8Array.from(atob(d.z),c=>c.charCodeAt(0));
   const t=await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream('gzip'))).text(),R=JSON.parse(t);return{keys:Object.keys(d).sort().join(),done:R.done,part:R.part,snaps:R.plays.length,fmt:R.fmt,maxq:Math.max(...R.plays.map(p=>Math.min(4,1+Math.floor((p.h.qLen*4-p.h.clock)/p.h.qLen))))}   /* v5.33 (#304): the replay format (plays; the quarter from each play's clock) */});

 await setCfg({on:true,every:1,rep:20,part:true});
 /* 1: left in the 1st quarter: nothing */
 await start();let g=await play(3,false);
 ok(g.part&&g.want&&!g.kept,'1: part on, the game is collected; in Q1 nothing is kept yet ('+JSON.stringify(g)+')');
 await leave();ok(await docs()===0,'2: left in the 1st quarter: nothing is sent');
 /* 2: left in the 2nd quarter: one doc, done false */
 await start();g=await play(3,true);
 ok(g.kept,'3: the 1st quarter ended: the recording so far is kept on the phone (pixelPigskin.pdpart)');
 await leave();
 ok(await docs()===1,'4: left after a full quarter: ONE play data doc is sent');
 let L=await last();
 ok(L.keys.replace('expires,','')==='flags,from,kb,mode,snaps,t,v,z'&&L.fmt==='pp-replay'&&L.done===false&&L.part===1&&L.maxq>=2,'5: same 8 fields (+ expires); inside, done false, part 1 (quarters played), snaps into Q2 ('+JSON.stringify(L)+')');
 ok(!(await p.evaluate(()=>localStorage.getItem('pixelPigskin.pdpart'))),'6: the kept copy is cleared once sent');
 /* 3: part off: as before */
 await setCfg({on:true,every:1,rep:20});
 await start();g=await play(3,true);ok(!g.part&&!g.kept,'7: part missing = off: nothing kept');
 await leave();ok(await docs()===1,'8: part off: a left game sends nothing (as before)');
 /* 4: part on, the game is finished: only the whole game is sent */
 await setCfg({on:true,every:1,rep:20,part:true});
 await start();g=await play(3,true);ok(g.kept,'9: kept at the quarter end');
 await p.evaluate(async()=>{window.__pp.endGame();await new Promise(r=>setTimeout(r,100));const e=document.querySelector('#post [data-rt="skip"]')||document.querySelector('#post [data-rt="2"]');if(e)e.click()});await sleep(800);
 L=await last();
 ok(await docs()===2&&L.done===true&&!(await p.evaluate(()=>localStorage.getItem('pixelPigskin.pdpart'))),'10: a finished game sends one whole recording (done true) and clears the kept copy: no second doc ('+JSON.stringify(L)+')');
 /* 5: background: kept; app closed and opened again: sent */
 await start();g=await play(2,true);
 await p.evaluate(()=>localStorage.removeItem('pixelPigskin.pdpart'));
 await p.evaluate(async()=>{Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>'hidden'});document.dispatchEvent(new Event('visibilitychange'));await new Promise(r=>setTimeout(r,300));delete document.visibilityState});
 ok(!!(await p.evaluate(()=>localStorage.getItem('pixelPigskin.pdpart'))),'11: the app goes to the background: the game so far is kept');
 ok(await docs()===2,'12: going to the background sends nothing (the game may go on)');
 await p.reload();await p.waitForFunction(()=>window.__pp);await p.evaluate(STUB,SEED);await sleep(5000);
 await p.evaluate(async()=>{if(!window.__T.docs.length){await window.__pp.pdaRetry()}});await sleep(300);   /* if the start-up send ran before the test's cloud stub was in, it waits in the queue (pdq) for the next hub: send it now */
 ok(await p.evaluate(()=>window.__T.docs.filter(d=>/^gameRecs\//.test(d.path)).length)===1&&!(await p.evaluate(()=>localStorage.getItem('pixelPigskin.pdpart'))),'13: the app was closed: the next start sends the kept game (one doc) and clears it '+JSON.stringify(await p.evaluate(()=>({q:(JSON.parse(localStorage.getItem('pixelPigskin.pdq')||'[]')).length,busy:window.__pp.PDA.busy,part:!!localStorage.getItem('pixelPigskin.pdpart'),acct:!!localStorage.getItem('pixelPigskin.acct')}))));
 L=await last();ok(L.done===false&&L.part>=1,'14: it is marked unfinished ('+JSON.stringify(L)+')');
 /* 6: signed out: nothing is sent, the copy is dropped */
 await p.evaluate(()=>{localStorage.setItem('pixelPigskin.pdpart',JSON.stringify({gid:'old',q:1,d:{z:'x',v:'4.34',mode:'quick',snaps:1,flags:0,kb:1}}));localStorage.removeItem('pixelPigskin.acct')});
 await p.evaluate(()=>window.__pp.pdaPartSend());await sleep(300);
 ok(await p.evaluate(()=>window.__T.docs.filter(d=>/^gameRecs\//.test(d.path)).length)===1&&!(await p.evaluate(()=>localStorage.getItem('pixelPigskin.pdpart'))),'15: signed out: a kept game is dropped, not sent');
 ok(!errs.length,'16: no page errors ('+errs.slice(0,2).join(' | ')+')');
 await b.close();console.log(fails?'v434: '+fails+' FAIL of '+n:'v434: ALL OK ('+n+')');process.exit(fails?1:0)})().catch(e=>{console.log('FAIL crash '+e.stack);process.exit(1)});
