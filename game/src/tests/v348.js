/* v3.48 (Dec 11, 2026): PLAY DATA (auto-sent), the after-game rating, play-call stats. usage: NODE_PATH=/tmp/nm/node_modules NODE_OPTIONS="--require /home/claude/t/pbpoff.js" node v348.js */
const {chromium}=require('playwright');const fs=require('fs');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const SEED=`let k=9;Math.random=()=>{k=(Math.imul(k,1664525)+1013904223)>>>0;return k/4294967296};`;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const html=fs.readFileSync('/home/claude/pp/index.html','utf8');
 ok(/APP_VERSION="(?:[4-9]\.\d\d|3\.(?:4[8-9]|[5-9]\d))"/.test(html)&&/pp-v1(1[8-9]|[2-9]\d)/.test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'0: version 3.48 or newer');
 /* wording: no player-visible RECORDING string (quoted strings and text between tags; comments are not shown) */
 const code=html.replace(/\/\*[\s\S]*?\*\//g,'');
 const vis=(code.match(/(['"`>])[^'"`<>\n]{0,200}RECORDING[^'"`<>\n]{0,200}\1?/g)||[]).filter(s=>!/^['"`]?(rec|gameRecs)/.test(s));
 ok(!vis.length,'1: no player-visible "RECORDING" text is left ('+vis.slice(0,3).join(' | ')+')');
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
 const docs=()=>p.evaluate(()=>window.__T.docs.filter(d=>/^gameRecs\//.test(d.path)).length);
 /* 1 config missing: nothing sent */
 let g=await game(3);await rate(2);
 ok(g.rtp&&!g.want&&!g.pend&&await docs()===0,'2: SHARE PLAY DATA is on by default, but with config/recs missing nothing is collected or sent');
 ok(await p.evaluate(()=>{const o=window.__pp.pcsGet();return o.r[2]===1&&o.rg.length===1}),'3: the rating ABOUT RIGHT is in the play-call totals');
 /* 2 on, every 3 */
 await p.evaluate(()=>{window.__T.cfg={on:true,every:3,rep:20};localStorage.removeItem('pixelPigskin.pdn')});
 const sent=[];
 for(let i=1;i<=3;i++){g=await game(3);sent.push(g.want);if(i===3)ok(g.note,'4: the one-time notice shows on the first collected game');await rate(i===3?3:2)}
 ok(sent.join()==='false,false,true'&&await docs()===1,'5: with every = 3 only the third game is sent ('+sent+')');
 const d0=await p.evaluate(async()=>{const d=window.__T.docs[0].doc,bin=Uint8Array.from(atob(d.z),c=>c.charCodeAt(0));const ds=new DecompressionStream('gzip'),t=await new Response(new Blob([bin]).stream().pipeThrough(ds)).text(),R=JSON.parse(t);
  return{keys:Object.keys(d).sort().join(),path:window.__T.docs[0].path,rate:R.rate,from:d.from,line:(document.getElementById('pdl')||{}).textContent}});
 ok(d0.keys.replace('expires,','')==='flags,from,kb,mode,snaps,t,v,z'&&/^gameRecs\/g[a-z0-9]{14}$/.test(d0.path)&&d0.from==='alice@example.com','6: the doc is the same 8 fields as SEND PLAY DATA');
 ok(d0.rate===3&&/^PLAY DATA SENT \(\d+ KB\)$/.test(d0.line),'7: it waited for the rating (rec.rate = 3) and the final screen says '+d0.line);
 for(let i=1;i<=3;i++){g=await game(2);if(i===3)ok(!g.note&&g.want,'8: the notice does not show again');await rate('skip')}
 ok(await docs()===2,'9: SKIP sends it too');
 /* 3 signed out */
 await p.evaluate(()=>{localStorage.removeItem('pixelPigskin.acct');localStorage.setItem('pixelPigskin.pdn','2')});
 g=await game(2);await rate(2);
 ok(!g.want&&await docs()===2,'10: signed out, nothing is sent');
 ok(await p.evaluate(()=>!/SHARE PLAY DATA/.test(window.__pp.pdaRow())),'10b: signed out, no SHARE PLAY DATA row');
 /* 4 offline: queue of 2, then sent when the hub opens online */
 await p.evaluate(()=>{localStorage.setItem('pixelPigskin.acct',JSON.stringify({v:1,email:'alice@example.com',uid:'u1',name:'',t:1}));window.__T.cfg={on:true,every:1,rep:20};window.__T.off=true});
 for(let i=0;i<3;i++){await game(2);await rate(2)}
 const q=await p.evaluate(()=>window.__pp.pdaQ().length);
 ok(q===2&&await docs()===2,'11: offline: the queue holds at most 2 ('+q+')');
 await p.evaluate(()=>{window.__T.off=false});const sentN=await p.evaluate(async()=>{const n=await window.__pp.pdaRetry();return[n,window.__pp.pdaQ().length,localStorage.getItem('pixelPigskin.pdq')]});
 ok(sentN[0]===2&&sentN[1]===0&&sentN[2]===null&&await docs()===4,'12: online again: both sent and the queue cleared '+JSON.stringify(sentN));
 /* 5 the rating: DON'T SHOW AGAIN, the chip, the setting */
 await p.evaluate(()=>{window.__T.cfg={on:false,every:1,rep:20}});
 g=await game(1);await rate('never');
 ok(await p.evaluate(()=>!!document.querySelector('#post [data-rt="chip"]')&&localStorage.getItem('pixelPigskin.rateask')==='0'),'13: DON\'T SHOW AGAIN: a RATE THIS GAME chip instead');
 g=await game(1);ok(!g.rtp&&g.chip,'14: the next game shows the chip, not the pop-up');
 const ch=await p.evaluate(async()=>{document.querySelector('#post [data-rt="chip"]').click();await new Promise(r=>setTimeout(r,50));return !!document.querySelector('#post [data-rt="1"]')});
 ok(ch,'15: the chip opens the three choices');await rate(1);
 await p.evaluate(()=>{const d=document.createElement('div');d.innerHTML=window.__pp.rtRow();document.body.appendChild(d);d.querySelector('[data-rta="1"]').click();d.remove()});
 g=await game(1);ok(g.rtp,'16: ASK ME TO RATE GAMES ON brings the pop-up back');await rate(2);
 /* 6 play-call stats: a scripted game */
 await p.evaluate(()=>window.__pp.pcsReset());
 g=await game(6);
 const pc=await p.evaluate(()=>{const o=window.__pp.pcsGet(),cs=Object.values(o.c),ds=Object.values(o.d),sum=(a,i)=>a.reduce((t,v)=>t+v[i],0);return{sn:o.sn,c:sum(cs,0),d:sum(ds,0),y1:sum(cs,1),y2:sum(ds,1),sug:sum(cs,6),sg:o.sg,L:window.__pp.pcsReport()}});
 ok(pc.sn>=g.done&&pc.c===pc.sn&&pc.d===pc.sn&&pc.y1===pc.y2&&pc.sug===pc.sg,'17: the totals match the scripted game ('+pc.sn+' snaps, '+g.done+' played by the script, '+pc.y1+' yds)');
 await rate(2);
 const rp=await p.evaluate(async()=>{const pp=window.__pp;pp.rpOpen();await new Promise(r=>setTimeout(r,100));const t=document.getElementById('rpout').value;document.getElementById('rpin').value='balance test';await pp.rpSend();return{t,after:pp.pcsGet().sn,sent:window.__T.docs.some(d=>/^adminReports\//.test(d.path))}});
 ok(/PLAY CALLS SINCE THE LAST REPORT: \d+ SNAPS, SUGGESTED PLAY TAKEN/.test(rp.t)&&/MY CALLS \(CALLS/.test(rp.t)&&/DEFENSES FACED/.test(rp.t)&&/RATINGS: TOO EASY \d+, ABOUT RIGHT [1-9]/.test(rp.t),'18: the balance report has the new section');
 ok(rp.sent&&rp.after===0,'19: the totals reset after the report is sent');
 ok(errs.length===0,'20: no page errors '+errs.slice(0,2).join(' | '));
 await b.close();console.log(fails?'FAILED '+fails+' of '+n:'ALL '+n+' CHECKS PASSED');process.exit(fails?1:0)})();
