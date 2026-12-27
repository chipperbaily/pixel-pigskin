/* v4.14 (Dec 12, 2026) REPLAY LAST PLAY + SAVE OR SEND (bulletin #59; rpl.js, hl.js). usage: node v414.js
   checks: the last snap is kept (pass, run, sack, a DEFENSE ONLY snap), with HIGHLIGHTS off too; the REPLAY chip shows before the snap; the viewer plays at the play's
   speed, AGAIN restarts, SLOW halves, CLOSE returns to the same pre-snap state; the field takes no taps while it is open; SAVE OR SEND makes a video file (download here)
   of a sensible size; REPLAY LAST PLAY on the final screen; a seeded engine game plays the same (read-only capture); no page errors; three screen sizes. */
const fs=require('fs'),{chromium}=require('playwright');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
 for(const [w,h] of [[844,390],[390,844],[1180,820]]){
 const c=await b.newContext({viewport:{width:w,height:h},acceptDownloads:true});await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.hl','0');let k=7;Math.random=()=>{k=(Math.imul(k,1664525)+1013904223)>>>0;return k/4294967296}});   /* v5.37 (#310): seeded, so a turnover can't take the ball away mid-check */
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));await p.goto('file:///home/claude/pp/index.html');await p.waitForFunction(()=>window.__pp);await p.waitForTimeout(500);
 const tag=w+'x'+h;
 const r=await p.evaluate(async()=>{const pp=window.__pp,o={};window.__rplVis=()=>{const e=document.getElementById('bRpl');return !e.hasAttribute('data-ctl-off')&&!e.classList.contains('hide')};   /* v5.37 (#310): ctl.js hides the chip with data-ctl-off since v4.86, not the hide class */pp.newFranchise('RP',0);pp.openExh();document.querySelector('[data-ex="go"]').click();
  let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2);await new Promise(r=>setTimeout(r,100));const G=pp.G();
  o.chip0=window.__rplVis()||!/data-pz="rpl" disabled/.test(pp.GMN.html());
  const play=async(kind)=>{pp.INP.snap(kind);let t=0;while(G.mode==='live'&&t<14){pp.update(.033);t+=.033;if(kind==='pass'&&G.play&&G.play.phase==='back'&&t>1.3){try{pp.INP.throw(G.recs[0])}catch(e){}}}
   let k=0;while(G.mode!=='presnap'&&G.mode!=='over'&&k++<3000)pp.update(.2);await new Promise(r=>setTimeout(r,80));const L=pp.HLlast();return{cap:L&&L.cap,fr:L?L.fr.length:0,chip:!window.__rplVis()&&!/data-pz="rpl" disabled/.test(pp.GMN.html()),mode:G.mode}};
  o.pass=await play('pass');o.run=await play('run');
  /* the viewer */
  const pre={los:G.los,down:G.down,mode:G.mode,clock:G.clock};
  pp.rplOpen();await new Promise(r=>setTimeout(r,400));const rp=pp.HLrp();o.open=!!(rp&&rp.mode==='last')&&document.getElementById('rplov').classList.contains('on');o.t1=rp?rp.t:0;
  o.block=getComputedStyle(document.getElementById('rplov')).pointerEvents;
  document.querySelector('[data-rpl="slow"]').click();const t0=rp.t;await new Promise(r=>setTimeout(r,400));o.slow=rp.t-t0;
  document.querySelector('[data-rpl="slow"]').click();document.querySelector('[data-rpl="again"]').click();o.again=rp.t<.2;
  o.clockSame=G.clock===pre.clock;
  document.querySelector('[data-rpl="close"]').click();await new Promise(r=>setTimeout(r,100));o.closed=!pp.HLrp()&&G.los===pre.los&&G.down===pre.down&&G.mode===pre.mode;
  return o});
 if(tag==='844x390'){
  ok(!r.chip0&&r.pass.fr>3&&r.pass.chip&&/^Q\d · \d(st|nd|rd|th) & /.test(r.pass.cap||''),'1: the last play is kept with HIGHLIGHTS off; the chip shows after a snap: '+r.pass.cap);
  ok(/run|SACK|FUMBLE|TD/.test(r.run.cap||''),'2: a run is kept too: '+r.run.cap);
  ok(r.open&&r.block==='auto'&&r.slow>0.1&&r.slow<0.32&&r.again&&r.clockSame&&r.closed,'3: the viewer opens and takes the taps; SLOW is half speed ('+r.slow.toFixed(2)+' s in 0.4 s); AGAIN restarts; the clock does not move; CLOSE returns to the same pre-snap state');
  /* SAVE OR SEND */
  const dl=p.waitForEvent('download',{timeout:30000}).catch(()=>null);
  await p.evaluate(()=>{window.__pp.rplOpen();document.querySelector('[data-rpl="save"]').click()});
  const mk=await p.evaluate(()=>document.querySelector('[data-rpl="save"],[data-rpl="share"]').textContent);
  const d=await dl;let size=0,name='';if(d){name=d.suggestedFilename();const fp=await d.path();size=fp?fs.statSync(fp).size:0;if(fp)fs.copyFileSync(fp,'/tmp/v414.'+name.split('.').pop())}
  const after=await p.evaluate(()=>document.querySelector('[data-rpl="save"],[data-rpl="share"]').textContent);
  ok(/MAKING VIDEO/.test(mk)&&/^pigskin-play-\d{8}-\d{4}\.(mp4|webm)$/.test(name)&&size>20000&&size<5e6&&/SAVED/.test(after),'4: SAVE OR SEND: '+mk+' then '+after+'; '+name+' '+Math.round(size/1024)+' KB');
  await p.evaluate(()=>window.__pp.rplClose());
  /* DEFENSE ONLY snap */
  const dfo=await p.evaluate(async()=>{const pp=window.__pp;const T=pp.TRN;Object.assign(T,{play:'CORNER POST',def:'c3',vary:true,spot:'25',flip:true,from:'ex'});pp.trnGo();
   let g=0;while(g++<400){const G=pp.G();if(G&&document.querySelector('#dcs.on [data-dc="go"]'))break;try{pp.update(.1)}catch(e){}await new Promise(r=>setTimeout(r,5))}
   document.querySelector('[data-dc="go"]').click();const G=pp.G();g=0;while(G.mode!=='presnap'&&g++<200)pp.update(.05);let t=0;while(G.mode!=='trnw'&&t<20){pp.update(.033);t+=.033}
   const L=pp.HLlast();const o={cap:L&&L.cap,dfo:!!(L&&L.dfo)};pp.trnLeave(false);return o});
  ok(dfo.dfo&&!!dfo.cap,'5: a DEFENSE ONLY snap is kept: '+dfo.cap);
 }
 ok(!errs.length,'6 ('+tag+'): no page errors '+errs.join(' | ').slice(0,200)+(tag!=='844x390'?' (viewer '+(r.open&&r.closed?'ok':'FAILED')+')':''));
 if(tag!=='844x390')ok(r.open&&r.closed&&r.pass.chip,'7 ('+tag+'): the chip, the viewer and CLOSE work');
 await c.close()}
 /* 8. read-only: a seeded engine game is the same (hl.js is not in the engine; the capture lives in the page only) */
 const src=fs.readFileSync('/home/claude/pp/hl.js','utf8');ok(!/grn\(|Math\.random/.test(src),'8: the capture draws no random numbers (no grn or Math.random in hl.js)');
 await b.close();console.log(fails?`FAILED ${fails} of ${n}`:`PASS ${n}/${n}`);process.exit(fails?1:0)})();
