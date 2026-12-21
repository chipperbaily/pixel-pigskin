/* v5.33 (#304): ONE GAME RECORDER. Every game not online is recorded in the replay format (rpf.js); PLAY DATA sends that replay; the FEEDBACK button marks
   plays in it; the old recorder (RECORD NEXT GAME, SAVE / SEND PLAY DATA, COLLECT PLAY DATA) is gone; a game's rating no longer lands in MY RANKED TEAM
   (pda.js's rtSet had the same name as rt.js's since v5.21). usage: node v533.js */
const {chromium}=require('playwright');const fs=require('fs');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const html=fs.readFileSync('/home/claude/pp/index.html','utf8'),code=html.replace(/\/\*[\s\S]*?\*\//g,'');
 ok(!/SAVE PLAY DATA|COLLECT PLAY DATA|RECORD NEXT GAME/.test(code)&&!/function recSnap|REC_DT|recPzBtn|recRow/.test(code),'0: the old recorder\'s buttons and code are gone');
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const page=async(dev)=>{const ctx=await b.newContext({viewport:{width:844,height:390}}),p=await ctx.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(String(e)));
  await ctx.addInitScript(dev=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','standard');localStorage.setItem('pixelPigskin.fbk','1');if(dev)localStorage.setItem('pp_dev','1');
   localStorage.setItem('pixelPigskin.acct',JSON.stringify({v:1,email:'alice@example.com',uid:'u1',name:'',t:1}))},dev);
  await p.goto('file:///home/claude/pp/index.html');await p.waitForFunction(()=>window.__pp);
  await p.evaluate(()=>{const T=window.__T={docs:[],cfg:{on:true,every:1,rep:20}};window.__pp.LNK.test={uid:'u1',email:'alice@example.com',ad:{get:async path=>path==='config/recs'?{exists:true,data:T.cfg}:{exists:false,data:null},set:async(path,doc)=>{T.docs.push({path,doc})}}};window.__pp.ttlShow(true)});return p};
 const PRE=`const W=t=>new Promise(r=>setTimeout(r,t));const pp=window.__pp;const pre=async()=>{for(let i=0;i<400;i++){const G=pp.G();if(G&&G.mode==='presnap'&&G.poss!=='op'&&!(pp.BEAT&&pp.BEAT.on))return;if(G&&G.mode==='kickoff')pp.kickDeep();if(G&&G.bn)G.bn.left=0;if(pp.BEAT)pp.BEAT.on=null;await W(50)}};`;
 /* 1-6: a collected game, FEEDBACK, the rating */
 {const p=await page(false);
  const r=await p.evaluate('(async()=>{'+PRE+`
   localStorage.setItem('pixelPigskin.rkTeam',JSON.stringify({v:1,n:'MY TESTERS'}));const tm0=localStorage.getItem('pixelPigskin.rkTeam');
   pp.xhQuick();await pre();for(let i=0;i<40&&!pp.PDA.want;i++)await W(100);const o={rec:pp.RPR.g===pp.G()&&pp.RPF.on,want:pp.PDA.want};
   const S=pp.S(),i=S.plays.findIndex(q=>q.run);if(i>=0)pp.callPlay(i);pp.INP.snap('run');await pre();
   o.fb=pp.recFlagOk();o.btn=(document.getElementById('bFlag')||{}).textContent;pp.recFlagPick('bug');const g=pp.rpfNow();o.flags=JSON.stringify(g.flags);o.flag=g.plays[0]&&g.plays[0].flag&&g.plays[0].flag.why;
   pp.INP.snap('pass');await pre();pp.endGameNow();await W(800);o.pend=!!pp.PDA.pending;const r=document.querySelector('#post [data-rt="3"]');if(r)r.click();await W(1500);
   o.docs=window.__T.docs.length;const d=window.__T.docs[0]&&window.__T.docs[0].doc;if(d){o.keys=Object.keys(d).sort().join();o.mode=d.mode;o.snaps=d.snaps;o.flagsN=d.flags;
    const bin=Uint8Array.from(atob(d.z),c=>c.charCodeAt(0));const R=JSON.parse(await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream('gzip'))).text());
    o.fmt=R.fmt;o.plays=R.plays.length;o.rate=R.rate;o.done=R.done;o.rmode=R.mode;o.rflags=JSON.stringify(R.flags);o.rflag=R.plays[0].flag&&R.plays[0].flag.why}
   o.tm=localStorage.getItem('pixelPigskin.rkTeam')===tm0;o.post=document.getElementById('post').innerText;return o})()`);
  ok(r.rec,'1: a QUICK PLAY game is recorded in the replay format (rpf.js on, RPR.g is the game)');
  ok(r.want&&r.pend&&r.docs===1,'2: config/recs on: the game is collected, waits for the rating, and ONE gameRecs doc is sent ('+r.docs+')');
  ok((r.keys||'').replace('expires,','')==='flags,from,kb,mode,snaps,t,v,z'&&r.mode==='quick'&&r.snaps===r.plays&&r.flagsN===1,'3: the doc keeps its 8 keys (mode '+r.mode+', snaps '+r.snaps+', flags '+r.flagsN+')');
  ok(r.fmt==='pp-replay'&&r.plays>=2&&r.done===true&&r.rmode==='quick','4: z is the replay (fmt '+r.fmt+', '+r.plays+' plays, done '+r.done+')');
  ok(r.rate===3,'5: the rating TOO HARD is inside it (rate '+r.rate+')');
  ok(r.fb&&r.btn==='FEEDBACK'&&r.flags==='[0]'&&r.flag==='bug'&&r.rflags==='[0]'&&r.rflag==='bug','6: FEEDBACK marks the last play in the replay (flags '+r.flags+', why '+r.flag+')');
  ok(r.tm,'7: rating the game leaves MY RANKED TEAM alone (before v5.33 it reset it)');
  ok(!/SAVE PLAY DATA|SEND THIS GAME/.test(r.post)&&!p.errs.length,'8: no developer buttons on the final screen without the developer switch; no page errors '+p.errs.slice(0,2));
  await p.context().close()}
 /* 9-11: the developer switch */
 {const p=await page(true);
  const r=await p.evaluate('(async()=>{'+PRE+`
   pp.xhQuick();await pre();const S=pp.S(),i=S.plays.findIndex(q=>q.run);if(i>=0)pp.callPlay(i);pp.INP.snap('run');await pre();
   const o={};document.getElementById('bMenu').click();await W(300);const pz=document.getElementById('gpz');o.pz=pz?pz.innerText:'';const rs=pz&&pz.querySelector('[data-pz="resume"]');if(rs)rs.click();await W(200);
   o.tabs=[...document.querySelectorAll('[data-sett],[data-st-tab]')].map(e=>e.textContent).join(',');
   pp.endGameNow();await W(800);o.send=!!document.querySelector('#bRpuSend');o.save=!!document.querySelector('#bRpuSave');o.post=document.getElementById('post').innerText;o.last=!!pp.RPR.last&&pp.RPR.last.fmt;return o})()`);
  ok(/RESUME/.test(r.pz)&&!/SAVE PLAY DATA|SEND PLAY DATA/.test(r.pz),'9: MENU (pause) has no SAVE / SEND PLAY DATA ('+r.pz.replace(/\n+/g,' | ').slice(0,80)+')');
  ok(r.send&&r.save&&r.last==='pp-replay','10: developer: the final screen has SEND THIS GAME and SAVE REPLAY, from the one recording');
  ok(!p.errs.length,'11: no page errors '+p.errs.slice(0,2));
  await p.context().close()}
 /* 12: the online game is not recorded */
 {const src=fs.readFileSync('/home/claude/pp/rec.js','utf8');ok(/if\(G&&!recSkip\(\)&&typeof rpfStart==='function'\)/.test(src)&&/const recSkip=\(\)=>recOnline\(\)&&!devOn\(\)/.test(src),'12: online games are recorded only with the developer switch (v5.38: rec.js recSkip; olt.js OLT_DEV checks both ways)')}
 await b.close();console.log(fails?fails+' of '+n+' FAILED':'ALL OK ('+n+')');process.exit(fails?1:0)})().catch(e=>{console.log('FAIL crash',e);process.exit(1)});
