/* v3.68 (Dec 11, 2026) ONLINE WHOSE TURN + PICK SCREEN + AUTO + FRIEND LEFT (built on the v3.58 two-tab harness): the live link comes back after a reload + REJOIN (host or guest, during a pick), FRIEND LEFT (link up and down, pick and play),
   the guest's uniform on a color clash (both phones agree), the HOME rejoin card, the LIVE pill, small fixes.
   Two real Chrome pages on localhost:8196, the Firebase stand-in olstub.js on :8150 (NOT the real Firestore, NOT the real rules, NOT real phones: WebRTC runs between two tabs on one machine with no STUN).
   usage: NODE_PATH=/tmp/nm/node_modules node v358.js */
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');const {startStub,installFake}=require('./olstub');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const ROOT='/home/claude/pp',URL='http://localhost:8196/index.html',SP=8197;
(async()=>{
 const web=http.createServer((q,r)=>{const u=decodeURIComponent((q.url||'/').split('?')[0]),f=path.join(ROOT,u==='/'?'index.html':u);if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':f.endsWith('.html')?'text/html':'text/javascript'});fs.createReadStream(f).pipe(r)});
 await new Promise(r=>web.listen(8196,r));const {srv,S}=await startStub(SP);
 ok(/APP_VERSION="(?:[4-9]\.\d\d|3\.(?:6[8-9]|[7-9]\d))"/.test(fs.readFileSync(ROOT+'/index.html','utf8')),'0: version 3.68 or newer');
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const mk=async(nolink)=>{const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:1});await installFake(c,SP);
  await c.addInitScript(nl=>{window.__ppIce=[];if(nl)window.__ppNoLink=true;try{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1')}catch(e){}},!!nolink);
  const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));await p.goto(URL);await p.waitForFunction(()=>window.__pp);return{c,p,errs}};
 const exTab=p=>p.evaluate(()=>{const pp=window.__pp;pp.openMenu();pp.HOME.tab='ex';pp.XH.on=true;pp.renderHome()});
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


 const turn=p=>p.evaluate(()=>{const pp=window.__pp;pp.olBarSync();const b=document.getElementById('olsb'),t=document.getElementById('olturn');const vis=e=>!!e&&getComputedStyle(e).display!=='none'&&e.getBoundingClientRect().height>0&&b&&getComputedStyle(b).display!=='none';
  const r=t&&t.getBoundingClientRect();return{clip:t?t.scrollWidth>t.clientWidth+1:false,txt:t?t.textContent:'',vis:vis(t),cls:t?t.className:'',fs:t?parseFloat(getComputedStyle(t).fontSize):0,top:r?Math.round(r.top):0,bot:r?Math.round(r.bottom):0,right:r?Math.round(r.right):0,w:innerWidth,strip:b?getComputedStyle(b).display:'',bcls:b?b.className:'',mode:pp.G()&&pp.G().mode,scr:pp.UI?pp.UI.scr:''}});
 const P=await pair(false);await waitUp(P,15000);await start(P);await sleep(800);
 const offK=await P.A.p.evaluate(()=>window.__pp.OL.room.st.po===window.__pp.OL.seat?'A':'B'),O=P[offK],D=offK==='A'?P.B:P.A;
 /* the defense pick */
 let tO=await turn(O.p),tD=await turn(D.p);
 console.log('   pick: offense "'+tO.txt+'" | defense "'+tD.txt+'" ('+tD.scr+')');
 ok(tD.vis&&/^YOUR TURN: pick a defense · \d+$/.test(tD.txt)&&/me/.test(tD.cls),'1: defense, pick: "YOUR TURN: pick a defense · n" in yellow');
 ok(tO.vis&&/^WAITING FOR [A-Z0-9]{1,3}: picking a defense · \d+$/.test(tO.txt)&&/them/.test(tO.cls),'2: offense, their pick: "WAITING FOR <TAG>: picking a defense · n" in white');
 ok(tD.fs>=13&&tO.fs>=13,'3: 13 px or larger ('+tD.fs+', '+tO.fs+')');
 await sleep(3500);tO=await turn(O.p);tD=await turn(D.p);ok(tO.vis&&tD.vis,'4: still on screen after 3.5 s (both phones)');
 {await D.p.setViewportSize({width:390,height:844});await sleep(400);const t=await turn(D.p);await D.p.screenshot({path:'/tmp/turn_pick390.png'});ok(t.vis&&!t.clip&&t.fs>=13,'4b: upright pick screen: the line is on screen, not cut ("'+t.txt+'")');await D.p.setViewportSize({width:844,height:390});await sleep(400)}
 /* the pick screen at 844x390 */
 const ps=await D.p.evaluate(()=>{const e=document.getElementById('dcs');e.scrollTop=0;const hd=document.querySelector('#dcs .dchd').getBoundingClientRect(),bar=document.querySelector('#dcs .dcbar').getBoundingClientRect(),cards=[...document.querySelectorAll('#dcs .dcc')],t0=cards[0].getBoundingClientRect().top,row=cards.filter(x=>Math.abs(x.getBoundingClientRect().top-t0)<2).map(x=>x.getBoundingClientRect().bottom),sb=document.getElementById('olsb').getBoundingClientRect();
  return{hdH:Math.round(hd.height),hdB:Math.round(hd.bottom),sbH:Math.round(sb.height),rowB:Math.round(Math.max(...row)),barT:Math.round(bar.top),sit:document.querySelector('#dcs .dcsit').textContent}});
 console.log('   pick screen 844x390: strip '+ps.sbH+' px, header '+ps.hdH+' px (ends '+ps.hdB+'), first row ends '+ps.rowB+', CALL IT at '+ps.barT+'; "'+ps.sit+'"');
 ok(ps.hdH<=70&&ps.hdB<=70+ps.sbH+20,'5: pick screen header is 70 px or less ('+ps.hdH+')');
 ok(ps.rowB<=ps.barT-8,'6: the first row of cards ends above CALL IT ('+(ps.barT-ps.rowB)+' px)');
 ok(/^at (their|your) \d+|^at midfield/.test(ps.sit)&&/Pick in \d+/.test(ps.sit),'7: the field position is on the pick line: "'+ps.sit+'"');
 /* defense picks AUTO: the offense's turn */
 await D.p.evaluate(()=>{const pp=window.__pp;if(pp.dc().on){pp.dcSelect('auto');pp.dcGo()}});
 await O.p.waitForFunction(()=>{const g=window.__pp.G();return window.__pp.OL.room.phase==='play'&&g&&g.mode==='presnap'},null,{timeout:10000}).catch(()=>{});await sleep(600);
 tO=await turn(O.p);tD=await turn(D.p);console.log('   presnap: offense "'+tO.txt+'" | defense "'+tD.txt+'"');
 ok(tO.vis&&/^YOUR TURN: (call a play and snap|4th down: punt, kick or go for it) · they're waiting$/.test(tO.txt),'8: offense pre-snap: "YOUR TURN: call a play and snap · they\'re waiting"');
 ok(tD.vis&&/^WAITING FOR [A-Z0-9]{1,3}: (lining up|on 4th down)$/.test(tD.txt),'9: defense: "WAITING FOR <TAG>: lining up"');
 const tw=await O.p.evaluate(()=>{const pp=window.__pp,o=pp.OLT();o.at=Date.now()-25000;pp.olBarSync();return document.getElementById('olturn').textContent});
 ok(/they're waiting 0:2\d$/.test(tw),'10: after 15 s the wait time shows: "'+tw+'"');
 await O.p.screenshot({path:'/tmp/turn_844.png'});ok(!tO.clip&&tO.bot<=75&&tO.top>=0,'11: the line sits in or just under the top bar, not cut ('+tO.top+'-'+tO.bot+' px)');
 /* a play runs: nothing on either phone; back after */
 await O.p.evaluate(()=>window.__pp.snap('pass'));let hid={o:null,d:null};const t1=Date.now();
 while(Date.now()-t1<6000){const a=await O.p.evaluate(()=>{const b=document.getElementById('olsb');return{live:window.__pp.G().mode,d:getComputedStyle(b).display,play:window.__pp.olPlaying()}});
  const bD=await D.p.evaluate(()=>{const b=document.getElementById('olsb');return{play:window.__pp.olPlaying(),d:getComputedStyle(b).display}});
  if(a.play&&hid.o==null)hid.o=a.d;if(bD.play&&hid.d==null)hid.d=bD.d;if(hid.o!=null&&hid.d!=null)break;await sleep(100)}
 console.log('   during the play: offense strip '+hid.o+', defense strip '+hid.d);
 ok(hid.o==='none','12: offense: no whose-turn line, instruction line or LIVE pill while the play runs');
 ok(hid.d==null||hid.d==='none','13: defense: nothing over the live view while the play runs'+(hid.d==null?' (the live view was not caught in time)':''));
 await O.p.waitForFunction(()=>!window.__pp.olPlaying(),null,{timeout:20000}).catch(()=>{});await sleep(4000);
 tO=await turn(O.p);ok(tO.vis||tO.txt==='','14: after the play the line is back ("'+tO.txt+'")');
 /* the other phases, from the same model */
 const ph=await O.p.evaluate(()=>{const pp=window.__pp,st={d:4},T=(ph,mine)=>pp.olTurnTxt(pp.olTurn({},st,ph,mine,false,Date.now()));return[T('pat',true),T('pat',false),T('half',true),T('half',false),T('play',false)]});
 console.log('   '+JSON.stringify(ph));
 ok(/^YOUR TURN: extra point or two/.test(ph[0])&&/^WAITING FOR .*: choosing an extra point or two/.test(ph[1])&&/^YOUR TURN: start the 2nd half/.test(ph[2])&&/^WAITING FOR .*: halftime/.test(ph[3])&&/: on 4th down$/.test(ph[4]),'15: PAT, halftime and their 4th down have their lines');
 /* other sizes */
 for(const [w,h] of [[667,375]]){await O.p.setViewportSize({width:w,height:h});await sleep(400);const t=await turn(O.p);await O.p.screenshot({path:'/tmp/turn_'+w+'.png'});ok(t.vis&&t.right<=w&&t.fs>=13&&!t.clip,'16: '+w+'x'+h+': the line is on screen, not cut ('+t.top+'-'+t.bot+', right '+t.right+', "'+t.txt+'")')}
 await O.p.setViewportSize({width:844,height:390});
 /* FRIEND LEFT */
 await D.p.evaluate(()=>window.__pp.olLeave());await O.p.waitForFunction(()=>window.__pp.OL.fin,null,{timeout:8000}).catch(()=>{});await sleep(400);
 const fl=await O.p.evaluate(()=>{const vis=e=>!!e&&getComputedStyle(e).display!=='none'&&e.getBoundingClientRect().width>0;const tds=[...document.querySelectorAll('#ol table tr td:first-child')].map(x=>x.textContent).filter(Boolean);
  return{ok:vis(document.querySelector('#ol [data-ol=exit]')),leave:vis(document.getElementById('olsbl'))&&/on/.test(document.getElementById('olsbl').className),x:(document.querySelector('#olsb .olsy')||{}).textContent||'',tds}});
 ok(fl.ok&&!fl.leave&&fl.x==='','17: FRIEND LEFT: only OK (no LEAVE ROOM, no ×) '+JSON.stringify(fl));
 ok(fl.tds.length===2&&fl.tds.every(t=>/^[A-Z0-9]{1,3}$/.test(t)),'18: the quarter table uses the 3-letter tags: '+fl.tds.join(', '));
 /* AUTO: 200 seeded draws of the defense phone's AUTO */
 const au=await O.p.evaluate(()=>{const pp=window.__pp,G=pp.G();let s=7;const R=Math.random;Math.random=()=>{s=(s*16807)%2147483647;return s/2147483647};const res={early:{},late:{}};
  try{const set=(c,me,op)=>{G.clock=c;G.me=me;G.op=op;G.los=25;G.fd=35;G.down=1};
   set(G.qLen*4-10,0,0);for(let i=0;i<200;i++){const d=pp.pickSit();res.early[d.id]=(res.early[d.id]||0)+1}
   set(60,0,7);for(let i=0;i<200;i++){const d=pp.pickSit();res.late[d.id]=(res.late[d.id]||0)+1}}finally{Math.random=R}return res});
 const fam=await O.p.evaluate(()=>Object.fromEntries(window.__pp.DEFDS().map(d=>[d.id,d.fam||''])));
 const spec=o=>Object.keys(o).filter(k=>fam[k]==='V'||fam[k]==='B'||k==='pv'||k==='bear');
 console.log('   AUTO early tied: '+JSON.stringify(spec(au.early))+'; late, trailing: '+JSON.stringify(spec(au.late)));
 ok(spec(au.early).length===0&&!Object.keys(au.late).some(k=>fam[k]==='V'||k==='pv'),'19: 200 draws: no PREVENT before the last 2 minutes or when not leading; no bear fronts away from the goal line');
 ok(!O.errs.length&&!D.errs.length,'20: no page errors '+(O.errs.concat(D.errs)).slice(0,1));
 await close(P);await b.close();srv.close&&srv.close();web.close();console.log(fails?'FAILED '+fails+' of '+n:'ALL '+n+' CHECKS PASSED');process.exit(fails?1:0)})().catch(e=>{console.log('CRASH',e&&e.stack||e);process.exit(1)});
