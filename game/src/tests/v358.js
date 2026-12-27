/* v3.58 (Dec 11, 2026) ONLINE FIXES: the live link comes back after a reload + REJOIN (host or guest, during a pick), FRIEND LEFT (link up and down, pick and play),
   the guest's uniform on a color clash (both phones agree), the HOME rejoin card, the LIVE pill, small fixes.
   Two real Chrome pages on localhost:8166, the Firebase stand-in olstub.js on :8150 (NOT the real Firestore, NOT the real rules, NOT real phones: WebRTC runs between two tabs on one machine with no STUN).
   usage: NODE_PATH=/tmp/nm/node_modules node v358.js */
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');const {startStub,installFake}=require('./olstub');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const ROOT='/home/claude/pp',URL='http://localhost:8166/index.html',SP=8167;
(async()=>{
 const web=http.createServer((q,r)=>{const u=decodeURIComponent((q.url||'/').split('?')[0]),f=path.join(ROOT,u==='/'?'index.html':u);if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':f.endsWith('.html')?'text/html':'text/javascript'});fs.createReadStream(f).pipe(r)});
 await new Promise(r=>web.listen(8166,r));const {srv,S}=await startStub(SP);
 ok(/APP_VERSION="(?:[4-9]\.\d\d|3\.(?:5[8-9]|[6-9]\d))"/.test(fs.readFileSync(ROOT+'/index.html','utf8')),'0: version 3.58 or newer');
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const mk=async(nolink)=>{const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:1});await installFake(c,SP);
  await c.addInitScript(nl=>{window.__ppIce=[];if(nl)window.__ppNoLink=true;try{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1')}catch(e){}},!!nolink);
  const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));await p.goto(URL);await p.waitForFunction(()=>window.__pp);return{c,p,errs}};
 const exTab=p=>p.evaluate(()=>{const pp=window.__pp;pp.openMenu();pp.HOME.tab='ex';pp.XH.on=true;if(pp.QPT)pp.QPT.open('fr');pp.renderHome()});
 const pair=async(nolink,same)=>{const A=await mk(nolink),B=await mk(nolink);await exTab(A.p);await A.p.click('[data-ol=create]');await A.p.waitForFunction(()=>window.__pp.OL.on&&window.__pp.OL.code,null,{timeout:10000});
  const code=await A.p.evaluate(()=>window.__pp.OL.code);
  if(same){const d=S.docs.get('rooms/'+code);d.data.teams.h.c={c:'#2e8b3a',d:'#1a5022'};d.data.teams.h.u=null}
  await exTab(B.p);await B.p.fill('#olin',code);await B.p.click('[data-ol=join]');await B.p.waitForSelector('[data-ol=joingo]',{timeout:8000});
  if(same)await B.p.evaluate(()=>{const pp=window.__pp;const o=pp.OL.pv;});
  await B.p.click('[data-ol=joingo]');await B.p.waitForFunction(()=>window.__pp.OL.on,null,{timeout:10000});
  if(same){const d=S.docs.get('rooms/'+code);d.data.teams.g.c={c:'#2f8d3c',d:'#1b5124'};d.data.teams.g.u=null;d.v++;}
  return{A,B,code}};
 const up=p=>p.evaluate(()=>window.__pp.lkUp());
 const waitUp=async(P,ms)=>{const t=Date.now();while(Date.now()-t<ms){if(await up(P.A.p)&&await up(P.B.p))return Date.now()-t;await sleep(250)}return -1};
 const start=async P=>{await P.A.p.waitForFunction(()=>{const b=document.querySelector('[data-ol=start]');return b&&!b.disabled},null,{timeout:10000});await P.A.p.click('[data-ol=start]');
  for(const X of [P.A,P.B])await X.p.waitForFunction(()=>{const d=window.__pp.OL.room;return d&&d.phase!=='lobby'},null,{timeout:10000})};
 const phase=p=>p.evaluate(()=>{const d=window.__pp.OL.room;return d&&d.phase});
 const close=async P=>{for(const X of [P.A,P.B])try{await X.c.close()}catch(e){}};

 /* 1 the link comes back after a reload + REJOIN: guest, then host, then during the defense pick */
 {const P=await pair(false);
  const lob=await P.A.p.evaluate(()=>(document.querySelector('#ol .oljn')||{}).textContent||'');ok(/JOINED/.test(lob),'1: the host sees who joined: "'+lob+'"');
  const t0=await waitUp(P,15000);ok(t0>=0,'2: the first link comes up in the lobby ('+t0+' ms)');
  await start(P);
  for(const [who,label] of [['B','guest'],['A','host']]){const X=P[who];await X.p.reload();await X.p.waitForFunction(()=>window.__pp);await sleep(300);
   const card=await X.p.evaluate(()=>{window.__pp.ttlShow&&window.__pp.ttlShow(true);const c=document.querySelector('.olhc');return c?c.textContent:''});
   ok(/Online game in progress, code \d{5}/.test(card)&&/REJOIN/.test(card),'3: after a reload ('+label+') HOME shows "'+card.slice(0,60)+'"');
   await X.p.click('.olhc [data-ol=hrj]');await X.p.waitForFunction(()=>window.__pp.OL.on,null,{timeout:10000});
   const t=await waitUp(P,20000);ok(t>=0,'4: '+label+' reloaded and rejoined: the link is back on both within 20 s ('+t+' ms)');
   const bar=await P.A.p.evaluate(()=>{window.__pp.olBarSync();const m=window.__pp.olBarModel();return m&&m.k});ok(bar==='live','5: the strip says LIVE again ('+bar+')')}
  /* during the defense pick: whoever is defending reloads */
  const def=await P.A.p.evaluate(()=>{const d=window.__pp.OL.room;return d.phase==='pick'&&d.st.po!==window.__pp.OL.seat?'A':'B'});const X=P[def];
  await X.p.reload();await X.p.waitForFunction(()=>window.__pp);await X.p.evaluate(()=>{const pp=window.__pp;pp.openMenu();pp.HOME.tab='ex';pp.XH.on=true;if(pp.QPT)pp.QPT.open('fr');pp.renderHome()});await X.p.click('[data-ol=rejoin]');await X.p.waitForFunction(()=>window.__pp.OL.on,null,{timeout:10000});
  const t=await waitUp(P,20000);ok(t>=0,'6: reload during the defense pick: the link is back within 20 s ('+t+' ms)');
  /* TRY AGAIN: drop the link on one side; the button starts a new try at once */
  await P.B.p.evaluate(()=>{const pp=window.__pp;pp.lkDrop();pp.LK.was=true;pp.LK.nextAt=Date.now()+60000;pp.olBarSync()});await P.A.p.evaluate(()=>{const pp=window.__pp;pp.lkDrop();pp.LK.nextAt=Date.now()+60000;pp.olBarSync()});await sleep(200);
  const btn=await P.B.p.evaluate(()=>{const b=document.getElementById('olsbr');return b&&b.className==='on'?Math.round(b.getBoundingClientRect().height):0});
  ok(btn>=44,'7: the red strip has a TRY AGAIN button, '+btn+' px tall');
  await P.B.p.evaluate(()=>document.getElementById('olsbr').click());const t2=await waitUp(P,20000);ok(t2>=0,'8: TRY AGAIN brings the link back ('+t2+' ms)');
  /* out of tries: the plain wording */
  const gave=await P.A.p.evaluate(()=>{const pp=window.__pp;pp.LK.gave=true;pp.lkDrop();pp.LK.was=true;const m=pp.olBarModel();pp.LK.gave=false;return m.s});
  ok(/LIVE VIEW IS OFF FOR THIS GAME\. PLAYS STILL COUNT; YOU SEE EACH RESULT WHEN THE PLAY ENDS\./i.test(gave),'9: after the tries run out: "'+gave+'"');
  await close(P)}
 /* 2 FRIEND LEFT: host and guest leave, link up and down, in the pick and in the play */
 for(const [nolink,leaver,ph] of [[false,'A','pick'],[false,'B','pick'],[true,'A','pick'],[true,'B','pick'],[false,'A','play'],[true,'B','play']]){
  const P=await pair(nolink);if(!nolink)await waitUp(P,15000);await start(P);
  if(ph==='play'){const off=await P.A.p.evaluate(()=>window.__pp.OL.room.st.po===window.__pp.OL.seat?'A':'B'),D=off==='A'?P.B:P.A;
   await D.p.evaluate(()=>{const pp=window.__pp;if(pp.dc().on){pp.dcSelect('auto');pp.dcGo()}});await P.A.p.waitForFunction(()=>window.__pp.OL.room.phase==='play',null,{timeout:8000}).catch(()=>{})}
  const L=P[leaver],O=leaver==='A'?P.B:P.A,phNow=await phase(O.p);
  await L.p.evaluate(()=>window.__pp.olLeave());const t=Date.now();let seen=-1;
  while(Date.now()-t<5000){const r=await O.p.evaluate(()=>{const pp=window.__pp,m=pp.olBarModel();return{fin:pp.OL.fin,left:pp.OL.left,ok:!!document.querySelector('#ol [data-ol=exit]'),txt:(document.getElementById('ol')||{}).textContent||''}});if(r.fin&&r.left&&r.ok&&/\d+ - \d+/.test(r.txt)){seen=Date.now()-t;break}await sleep(150)}
  ok(seen>=0,'10: '+(leaver==='A'?'host':'guest')+' leaves (link '+(nolink?'down':'up')+', phase '+phNow+'): the other side shows FRIEND LEFT with the score and OK in '+seen+' ms');
  const key=await O.p.evaluate(()=>!!window.__pp.olKeyGet());await O.p.evaluate(()=>document.querySelector('#ol [data-ol=exit]').click());await sleep(300);
  const back=await O.p.evaluate(()=>window.__pp.HOME.tab==='ex'&&!window.__pp.OL.on&&!window.__pp.olKeyGet());ok(!key&&back,'11: the room key is dropped; OK goes back to EXHIBITION');
  await close(P)}
 /* 3 MAY HAVE LEFT after a minute of nothing */
 {const P=await pair(true);await start(P);const D=await P.A.p.evaluate(()=>window.__pp.OL.room.st.po===window.__pp.OL.seat?'A':'B'),W=P[D];
  const r=await W.p.evaluate(()=>{const pp=window.__pp;pp.OL.seen.at=Date.now()-61000;pp.OL.pAt=Date.now()-61000;pp.OL.vAt=Date.now()-61000;pp.olBarSync();const m=pp.olBarModel();return{w:m&&m.w,wait:(document.getElementById('olsbwt')||{}).className,lv:(document.getElementById('olsbl')||{}).className}});
  ok(r.w==='YOUR FRIEND MAY HAVE LEFT'&&/on/.test(r.wait||'')&&/on/.test(r.lv||''),'12: a minute with nothing heard: YOUR FRIEND MAY HAVE LEFT, with WAIT and LEAVE '+JSON.stringify(r));
  const r2=await W.p.evaluate(()=>{document.getElementById('olsbwt').click();const m=window.__pp.olBarModel();return m&&m.w});ok(r2!=='YOUR FRIEND MAY HAVE LEFT','13: WAIT hides it for another minute');
  await close(P)}
 /* 4 colors: the same green for both teams: the guest wears its other uniform, on both phones */
 {const P=await pair(true,true);await start(P);await sleep(500);
  const a=await P.A.p.evaluate(()=>{const pp=window.__pp;return{h:pp.olTeam('h').uni.jersey.main,g:pp.olTeam('g').uni.jersey.main,gc:pp.olTeam('g').col.c}}),bb=await P.B.p.evaluate(()=>{const pp=window.__pp;return{h:pp.olTeam('h').uni.jersey.main,g:pp.olTeam('g').uni.jersey.main,gc:pp.olTeam('g').col.c}});
  ok(JSON.stringify(a)===JSON.stringify(bb)&&a.g.toLowerCase()!=='#2f8d3c'&&a.h.toLowerCase()==='#2e8b3a','14: same colors: the guest wears '+a.g+' (chip '+a.gc+') on both phones, the host keeps '+a.h);
  await close(P)}
 /* 5 the LIVE pill does not cover the top banner; small fixes */
 {const P=await pair(false);await waitUp(P,15000);await start(P);await sleep(800);
  const off=await P.A.p.evaluate(()=>window.__pp.OL.room.st.po===window.__pp.OL.seat?'A':'B'),O=P[off];await sleep(3500);
  let r;for(let i=0;i<12;i++){r=await O.p.evaluate(()=>{const pp=window.__pp;pp.olBarSync();const s=document.getElementById('olsb'),q=document.querySelector('#olsb .olsbw').getBoundingClientRect(),gh=document.getElementById('gh').getBoundingClientRect();return{cls:s.className,top:Math.round(q.top),bot:Math.round(q.bottom),l:Math.round(q.left),r:Math.round(q.right),gh:Math.round(gh.bottom),W:innerWidth}});if(!/lnn/.test(r.cls))break;await sleep(500)}
  ok(/mini/.test(r.cls)&&r.bot<=r.gh+2&&(r.r<r.W/2-120||r.l>r.W/2+120),'15: at 844x390 with the link LIVE the strip is a small LIVE pill in the top bar, clear of the center banner (v3.68: the pill; the whose-turn line hangs under it) '+JSON.stringify(r));
  await close(P)}
 {const A=await mk(true);await exTab(A.p);await A.p.click('[data-ol=join]');await sleep(200);const t=await A.p.evaluate(()=>document.getElementById('olmsg').textContent);ok(/Type your friend's 5-number code first/i.test(t),'16: JOIN with an empty box: "'+t+'"');try{await A.c.close()}catch(e){}}
 await b.close();srv.close();web.close();console.log(fails?'FAILED '+fails+' of '+n:'ALL '+n+' CHECKS PASSED');process.exit(fails?1:0)})().catch(e=>{console.log('CRASH',e&&e.stack||e);process.exit(1)});
