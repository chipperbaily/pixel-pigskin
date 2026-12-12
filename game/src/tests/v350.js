/* v3.50 (Dec 11, 2026): the automatic balance report, usage, errors, device. usage: NODE_PATH=/tmp/nm/node_modules NODE_OPTIONS="--require /home/claude/t/pbpoff.js" node v350.js */
const {chromium}=require('playwright');const fs=require('fs');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const SEED=`let k=9;Math.random=()=>{k=(Math.imul(k,1664525)+1013904223)>>>0;return k/4294967296};`;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const html=fs.readFileSync('/home/claude/pp/index.html','utf8');
 ok(/APP_VERSION="(?:[4-9]\.\d\d|3\.(?:[5-9]\d))"/.test(html)&&/pp-v1([2-9]\d)/.test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'0: version 3.50 or newer');
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const ctx=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true}),p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e)));
 await p.goto('file:///home/claude/pp/index.html');await p.waitForFunction(()=>window.__pp);
 await p.evaluate(SEED=>{eval(SEED);window.__PBPOFF=true;['pdshare','pdcfg','pdn','pdq','pdnote','rateask','pcs'].forEach(k=>localStorage.removeItem('pixelPigskin.'+k));
  localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');window.__pp.styPick('standard');
  localStorage.setItem('pixelPigskin.acct',JSON.stringify({v:1,email:'alice@example.com',uid:'u1',name:'',t:1}));
  const T=window.__T={docs:[],cfg:null,off:false,email:'alice@example.com'};
  window.__pp.LNK.test={uid:'u1',get email(){return T.email},ad:{get:async path=>path==='config/recs'&&T.cfg?{exists:true,data:T.cfg}:{exists:false,data:null},set:async(path,doc)=>{if(T.off)throw{cgKind:'net'};T.docs.push({path,doc})}}};
  window.__pp.ttlShow(true)},SEED);await sleep(200);
 /* one quick game: PLAY NOW, a few real snaps, the end */
 const game=async(snaps)=>{await p.evaluate(()=>{const pp=window.__pp;try{const S=pp.S();if(S&&S.sbx)pp.xhLeave()}catch(e){}pp.ttlShow(true)});await sleep(150);
  await p.evaluate(()=>window.__pp.xhQuick());await sleep(300);
  return p.evaluate(async snaps=>{const pp=window.__pp;let done=0;
   for(let k=0;k<20000&&done<snaps;k++){const G=pp.G();if(G.mode==='presnap'&&G.poss==='me'){if(G.down===4)G.down=1;pp.snap(k%3?'pass':'run');for(let i=0;i<30&&G.play&&G.play.phase==='back'&&G.play.t<.6;i++)pp.update(.05);if(G.mode==='live'&&G.play.phase==='back')pp.throwTo(G.recs[k%3]);for(let i=0;i<400&&G.mode==='live';i++)pp.update(.05);done++;continue}
    if(G.mode==='patchoice'||G.mode==='kickoff'){pp.update(.1);continue}pp.update(.1)}
   pp.endGame();await new Promise(r=>setTimeout(r,60));
   return{done,rtp:!!document.querySelector('#post .rtp:not(.rtc) [data-rt="2"]'),chip:!!document.querySelector('#post [data-rt="chip"]'),note:!!document.querySelector('#post .pdn'),pend:!!pp.PDA.pending,want:pp.PDA.want}},snaps)};
 const rate=v=>p.evaluate(async v=>{const e=document.querySelector('#post [data-rt="'+v+'"]');if(e)e.click();await new Promise(r=>setTimeout(r,400));return !!e},v);
 const docs=()=>p.evaluate(()=>window.__T.docs.length);

 const reps=()=>p.evaluate(()=>window.__T.docs.filter(d=>/^adminReports\//.test(d.path)).length);
 const lastRep=()=>p.evaluate(()=>{const r=window.__T.docs.filter(d=>/^adminReports\//.test(d.path));return r.length?r[r.length-1].doc.txt:''});
 /* 1 setting off, or config off: nothing */
 await p.evaluate(()=>{window.__T.cfg={on:true,every:20,rep:1};localStorage.setItem('pixelPigskin.pdshare','0')});
 await game(2);await rate(2);await game(2);await rate(2);
 ok(await reps()===0,'1: SHARE PLAY DATA off: no report is sent');
 await p.evaluate(()=>{window.__T.cfg={on:false,every:20,rep:1};localStorage.setItem('pixelPigskin.pdshare','1')});
 await game(2);await rate(2);await game(2);await rate(2);
 ok(await reps()===0,'2: config/recs.on false: no report is sent');
 /* 2 rep 1, 3, missing */
 await p.evaluate(()=>{window.__T.cfg={on:true,every:20,rep:1};localStorage.setItem('pixelPigskin.pdn','0')});
 await game(1);await rate(2);   /* the cached config is read at this game's start */
 const r0=await reps();await game(1);await rate(2);const r1=await reps();await game(1);await rate('skip');const r2=await reps();
 ok(r1-r0===1&&r2-r1===1,'3: rep = 1: a report after every game ('+[r0,r1,r2]+')');
 ok(await p.evaluate(()=>/BALANCE REPORT SENT/.test((document.getElementById('pdr')||{}).textContent||'')),'3b: the final screen says BALANCE REPORT SENT');
 await p.evaluate(()=>{window.__T.cfg={on:true,every:20,rep:3}});
 const seq=[];for(let i=0;i<6;i++){const a=await reps();await game(1);await rate(2);seq.push(await reps()-a)}
 ok(seq.join('')==='100100'||seq.join('')==='001001'||seq.join('')==='010010','4: rep = 3: a report every third game ('+seq.join('')+')');
 await p.evaluate(()=>{window.__T.cfg={on:true,every:20}});
 const s2=[];for(let i=0;i<3;i++){const a=await reps();await game(1);await rate(2);s2.push(await reps()-a)}
 ok(s2.join('')==='111'||s2.join('')==='011','5: a missing rep counts as 1 ('+s2.join('')+')');
 /* 3 a failed send keeps the totals */
 await p.evaluate(()=>{window.__T.cfg={on:true,every:20,rep:1};window.__T.off=true});
 await game(3);await rate(2);const sn1=await p.evaluate(()=>window.__pp.pcsGet().sn);
 ok(sn1>=3&&await p.evaluate(()=>localStorage.getItem('pixelPigskin.rpdue')==='1'),'6: a failed send keeps the totals ('+sn1+' snaps) and marks a retry');
 await p.evaluate(()=>{window.__T.off=false});await game(2);await rate(2);
 const t1=await lastRep(),m=/PLAY CALLS SINCE THE LAST REPORT: (\d+) SNAPS/.exec(t1);
 ok(m&&+m[1]>=sn1+2&&await p.evaluate(()=>window.__pp.pcsGet().sn===0),'7: the next report includes them ('+(m&&m[1])+' snaps) and the totals reset');
 /* 4 the usage, error and device sections */
 await p.evaluate(async()=>{for(let i=0;i<2;i++)setTimeout(()=>{throw new Error('v350 test error')},0);await new Promise(r=>setTimeout(r,80));window.__pp.openCoach&&0});
 await game(2);await rate(2);
 const t2=await lastRep();
 ok(/USAGE SINCE THE LAST REPORT:/.test(t2)&&/GAMES \(STARTED \/ FINISHED \/ QUIT EARLY\): .*quick \d+\/\d+\/\d+/.test(t2)&&/SETTINGS AT FINISHED GAMES: .*level \d/.test(t2)&&/SESSIONS: APP OPENS \d+, MINUTES PLAYED/.test(t2),'8: the USAGE section fills in');
 ok((t2.match(/^ 2x [^\n]*v350 test error/gm)||[]).length===1,'9: a thrown test error shows once with its count ('+((t2.match(/.*v350 test error.*/)||[''])[0])+')');
 ok(/DEVICE: \d+x\d+, ratio [\d.]+, (touch|no touch), (installed app|browser), /.test(t2),'10: the DEVICE line');
 /* 5 size after 1 game and after 10 games */
 await p.evaluate(()=>{window.__T.cfg={on:true,every:20,rep:10}});await game(1);await rate(2);   /* a game to read rep = 10 */
 await p.evaluate(()=>{window.__T.cfg={on:true,every:20,rep:1}});const a1=await reps();await game(3);await rate(2);const sz1=(await lastRep()).length;
 await p.evaluate(()=>{window.__T.cfg={on:true,every:20,rep:10}});await game(1);await rate(2);
 const a2=await reps();for(let i=0;i<10;i++){await game(4);await rate(1+i%3)}const sz10=(await lastRep()).length,a3=await reps();
 console.log('   report size: after 1 game '+sz1+' characters, after 10 games '+sz10+' characters (limit 20000)');
 ok(a3-a2===1&&sz10<20000&&sz1<20000,'11: rep = 10: one report after 10 games; both under the 20000 limit');
 /* 6 SEND REPORT by hand */
 await game(2);await rate(2);
 const man=await p.evaluate(async()=>{const pp=window.__pp;const n0=+localStorage.getItem('pixelPigskin.rpn');pp.rpOpen();await new Promise(r=>setTimeout(r,100));document.getElementById('rpin').value='hand test';await pp.rpSend();return[n0,+localStorage.getItem('pixelPigskin.rpn'),pp.pcsGet().sn,localStorage.getItem('pixelPigskin.usg')]});
 ok(man[0]>=1&&man[1]===0&&man[2]===0&&man[3]===null,'12: SEND REPORT by hand still works and resets the count and totals '+JSON.stringify(man.slice(0,3)));
 const row=await p.evaluate(()=>window.__pp.pdaRow());ok(/Game data and a short balance report\./i.test(row.replace(/<[^>]+>/g,' ')),'13: the setting line says GAME DATA AND A SHORT BALANCE REPORT.');
 ok(errs.filter(e=>!/v350 test error/.test(e)).length===0,'14: no other page errors '+errs.filter(e=>!/v350 test error/.test(e)).slice(0,2).join(' | '));
 await b.close();console.log(fails?'FAILED '+fails+' of '+n:'ALL '+n+' CHECKS PASSED');process.exit(fails?1:0)})();
