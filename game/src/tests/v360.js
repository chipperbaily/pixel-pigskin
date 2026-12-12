/* v3.60 (Dec 11, 2026) LATE-GAME CLOCK, OVERTIME, SAVES, iPHONE TEXT ZOOM.
   usage: NODE_PATH=/tmp/nm/node_modules NODE_OPTIONS="--require /home/claude/t/pbpoff.js" node v360.js
   The cloud part uses the Firebase stand-in olstub.js on :8187 and serves the game on :8186 (NOT the real Firestore or rules; anonymous uids only). */
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');const {startStub,installFake}=require('./olstub');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const ROOT='/home/claude/pp',FILE='file:///home/claude/pp/index.html',URL='http://localhost:8186/index.html',SP=8187;
(async()=>{
 const html=fs.readFileSync(ROOT+'/index.html','utf8');
 ok(/APP_VERSION="(?:[4-9]\.\d\d|3\.(?:[6-9]\d))"/.test(html),'0: version 3.60 or newer');
 ok(!/maximum-scale|user-scalable=no/.test(html.match(/<meta name="viewport"[^>]*>/)[0]),'1: the viewport meta has no maximum-scale / user-scalable=no');
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const page=async(W,H,url,ctxo,init)=>{const c=ctxo||await b.newContext({viewport:{width:W,height:H},hasTouch:true,isMobile:true,deviceScaleFactor:1});
  await c.addInitScript(i=>{try{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','coach')}catch(e){}if(i)window.__CGAOFF=true},!!init);
  const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));await p.goto(url||FILE);await p.waitForFunction(()=>window.__pp);return{c,p,errs}};
 const league=p=>p.evaluate(async()=>{const pp=window.__pp;pp.openMenu();pp.HOME.tab='new';pp.renderHome();await new Promise(r=>setTimeout(r,300));[...document.querySelectorAll('#app button')].find(x=>x.textContent.trim()==='START LEAGUE').click();await new Promise(r=>setTimeout(r,2500))});
 /* 1 iPhone: no input, textarea or select under 16 px on the screens that have them */
 {const {c,p}=await page(390,844);await league(p);
  const r=await p.evaluate(async()=>{const pp=window.__pp,W=t=>new Promise(r=>setTimeout(r,t)),small=new Set(),seen=new Set();
   const scan=tag=>{document.querySelectorAll('input:not([type=range]):not([type=checkbox]):not([type=radio]):not([type=file]),textarea,select').forEach(e=>{const z=parseFloat(getComputedStyle(e).fontSize);const k=tag+':'+(e.id||e.tagName);seen.add(k);if(z<16)small.add(k+' '+z)})};
   for(const t of ['new','ex','cz','lg']){pp.openMenu();pp.HOME.tab=t;if(t==='ex')pp.XH.on=true;pp.renderHome();await W(250);scan(t)}
   pp.openMenu();pp.HOME.tab='lg';pp.renderHome();await W(150);const bk=document.querySelector('[data-hm="bks"]');if(bk){bk.click();await W(200);const im=document.querySelector('[data-bk="import"]');if(im){im.click();await W(200)}scan('import')}
   try{document.querySelector('[data-bk="close"]').click()}catch(e){}
   pp.openDesigner();await W(300);scan('designer');pp.openMenu();
   return{small:[...small],seen:[...seen]}});
  ok(!r.small.length&&r.seen.length>=4,'2: '+r.seen.length+' text boxes checked, none under 16 px '+JSON.stringify(r.small));await c.close()}
 /* 2 late game: the clock never goes up; a TIMEOUT stops the visible run-off */
 {const {c,p}=await page(844,390);await league(p);
  const r=await p.evaluate(async()=>{const pp=window.__pp;[...document.querySelectorAll('#nav button,#app button')].find(x=>x.textContent.trim()==='PLAY GAME'&&x.getBoundingClientRect().width).click();await new Promise(r=>setTimeout(r,300));
   let g=0;while(pp.G().mode!=='presnap'&&g++<4000)pp.update(.05);const G=pp.G();G.clock=40;G.half=true;G.to={me:2,op:2};G.me=0;G.op=3;G.down=1;
   let up=0,last=G.clock;const watch=()=>{if(G.clock>last+1e-6)up++;last=G.clock};
   pp.snap('run');let k=0;while(!(G.mode==='presnap')&&k++<3000){pp.update(.05);watch()}const roP=G.roP,c0=G.clock;
   for(let i=0;i<20;i++){pp.update(.05);watch()}const c1=G.clock;const to0=G.to.me;const t=pp.doTimeout();watch();const c2=G.clock;for(let i=0;i<40;i++){pp.update(.05);watch()}
   return{roP,c0,c1,c2,c3:G.clock,to0,to1:G.to.me,t,up}});
  ok(r.roP>0&&r.c1<r.c0,'3: after a run at Q4 0:40 the run-off ticks on screen ('+r.c0.toFixed(1)+' -> '+r.c1.toFixed(1)+')');
  ok(r.t&&r.c2<=r.c1+1e-6&&Math.abs(r.c3-r.c2)<1e-6&&r.to1===r.to0-1,'4: TIMEOUT stops the clock where it is ('+r.c2.toFixed(1)+', still '+r.c3.toFixed(1)+'), timeouts '+r.to0+' -> '+r.to1);
  ok(r.up===0,'5: the clock never went up');await c.close()}
 /* 3 defense timeouts: asked only when trailing or tied late with timeouts; YES leaves more time than NO on the same seed */
 {const {c,p}=await page(844,390);await league(p);
  const r=await p.evaluate(async()=>{const pp=window.__pp;[...document.querySelectorAll('#nav button,#app button')].find(x=>x.textContent.trim()==='PLAY GAME'&&x.getBoundingClientRect().width).click();await new Promise(r=>setTimeout(r,300));
   let g=0;while(pp.G().mode!=='presnap'&&g++<4000)pp.update(.05);const G=pp.G(),seed=s=>{let k=s;Math.random=()=>{k=(Math.imul(k,1664525)+1013904223)>>>0;return k/4294967296}};
   const set=(me,op,clk,to)=>{G.half=true;G.clock=clk;G.me=me;G.op=op;G.to={me:to,op:3};G.toAsked=null;G.mode='presnap';const e=document.getElementById('toask');if(e){e.classList.remove('on');e.innerHTML=''}};
   const asked=(me,op,clk,to)=>{set(me,op,clk,to);return pp.toAskDef(30)};
   const out={lead:asked(10,3,90,2),early:asked(0,3,500,2),none:asked(0,3,90,0),trail:asked(0,3,90,2),tied:asked(3,3,90,2)};
   const run=yes=>{set(0,3,90,2);G.useTo=yes?2:0;seed(77);const s=pp.simOppDrv(30,null);pp.myTimeouts(s);return{time:s.time,to:G.to.me,tags:s.tags}};
   const no=run(false),ys=run(true);out.no=no;out.yes=ys;return out});
  ok(r.trail&&r.tied&&!r.lead&&!r.early&&!r.none,'6: the question comes only when trailing or tied, in the last 2 minutes, with timeouts '+JSON.stringify({trail:r.trail,tied:r.tied,lead:r.lead,early:r.early,none:r.none}));
  ok(r.yes.time<r.no.time&&r.yes.to<2,'7: YES leaves more time than NO on the same seed (drive '+r.no.time.toFixed(1)+' s -> '+r.yes.time.toFixed(1)+' s, timeouts left '+r.yes.to+')');await c.close()}
 /* 4 tie at the end of regulation; overtime; (OT) on the final screen; wording */
 {const {c,p}=await page(844,390);await league(p);
  const r=await p.evaluate(async()=>{const pp=window.__pp;[...document.querySelectorAll('#nav button,#app button')].find(x=>x.textContent.trim()==='PLAY GAME'&&x.getBoundingClientRect().width).click();await new Promise(r=>setTimeout(r,300));
   let g=0;while(pp.G().mode!=='presnap'&&g++<4000)pp.update(.05);const G=pp.G();G.me=3;G.op=3;
   const P=pp.PBP;P.s={sub:'cut',kind:'cut',endOf:'game',plays:6,time:22.6,tags:['MILKING THE CLOCK'],pts:0,yd:20};P.fin=true;P.i=6;
   let el=document.getElementById('pbR');if(!el){el=document.createElement('div');el.id='pbR';document.body.appendChild(el)}pp.pbpBar();const t1=el.textContent;
   G.me=3;G.op=0;pp.pbpBar();const t2=el.textContent;
   G.me=G.op=3;G.clock=0;G.mode='presnap';pp.timeUp&&pp.timeUp();const ot=JSON.stringify(G.bn||{});
   return{t1,t2,ot,isot:!!G.ot}});
  ok(/TIED · OVERTIME/.test(r.t1)&&/MILKING THE CLOCK · 6 plays, drive time 0:23\. Overtime is next\./.test(r.t1)&&!/\.\./.test(r.t1),'8: a tie at the end: "'+r.t1+'"');
  ok(/TIME EXPIRES/.test(r.t2)&&/MILKING THE CLOCK · 6 plays, drive time 0:23\. The game is over\./.test(r.t2),'9: not tied: "'+r.t2+'"');
  ok(!r.ot||/OVERTIME/.test(r.ot),'10: the overtime card '+r.ot.slice(0,160));
  const fin=await p.evaluate(async()=>{const pp=window.__pp,G=pp.G();G.ot=true;G.me=3;G.op=6;pp.endGame&&pp.endGame();await new Promise(r=>setTimeout(r,500));return(document.getElementById('post')||{}).textContent||''});
  ok(/DEFEAT \(OT\)/.test(fin),'11: the final screen says DEFEAT (OT)');await c.close()}
 /* 5 kick screen hints and KICK D; exhibition leave */
 {const {c,p}=await page(844,390);
  const r=await p.evaluate(async()=>{const pp=window.__pp;pp.newFranchise('AUTOC',0);pp.openExh();document.querySelector('[data-ex="go"]').click();let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2);
   const tap=new PointerEvent('pointerdown',{pointerType:'touch',bubbles:true});document.body.dispatchEvent(tap);const k1=pp.kh('1');
   document.dispatchEvent(new KeyboardEvent('keydown',{key:'x',bubbles:true}));const k2=pp.kh('1');document.body.dispatchEvent(new PointerEvent('pointerdown',{pointerType:'touch',bubbles:true}));const k3=pp.kh('1');
   pp.xpOpen(true);await new Promise(r=>setTimeout(r,150));const x=document.getElementById('xp');const bs=[...x.querySelectorAll('button')].map(b=>b.dataset.xp+':'+b.textContent.trim());
   return{k1,k2,k3,bs}});
  ok(r.k1===''&&r.k3==='','12: no [1] / [2] key hints after a touch ('+JSON.stringify([r.k1,r.k2,r.k3])+')');
  ok(r.bs.some(x=>x==='yes:LEAVE')&&!r.bs.some(x=>/abandon/.test(x)),'13: an exhibition leaves with one confirm '+JSON.stringify(r.bs));
  ok(!/KICK D: /.test(fs.readFileSync(ROOT+'/p3.js','utf8').match(/G\.rev=\{n:[^}]*\}/g).join(' ')),'14: no "KICK D:" in the LAST PLAY strip');await c.close()}
 /* 6 small save screens */
 {const {c,p}=await page(390,844);
  const r=await p.evaluate(async()=>{const pp=window.__pp,W=t=>new Promise(r=>setTimeout(r,t));pp.openMenu();pp.HOME.tab='lg';pp.renderHome();await W(200);const empty=document.getElementById('mbody').innerText;
   document.querySelector('[data-hm="bks"]').click();await W(200);document.querySelector('[data-bk="import"]').click();await W(200);
   const ta=document.getElementById('bkin');ta.value='hello';ta.dispatchEvent(new Event('input',{bubbles:true}));await W(700);const bad=document.getElementById('bkprev').textContent;
   return{empty,bad}});
  ok(/No leagues yet\. Start one, or restore one from a code\./.test(r.empty),'15: empty MY LEAGUES says what to do');
  ok(/PPSAVE1:/.test(r.bad),'16: the wrong-code message says PPSAVE1: ("'+r.bad+'")');
  await league(p);
  const d=await p.evaluate(async()=>{const pp=window.__pp,W=t=>new Promise(r=>setTimeout(r,t));const t=await pp.exportCode(pp.S().id);pp.openMenu();pp.HOME.tab='lg';pp.renderHome();await W(150);document.querySelector('[data-hm="bks"]').click();await W(200);document.querySelector('[data-bk="import"]').click();await W(200);
   const ta=document.getElementById('bkin');ta.value=t;ta.dispatchEvent(new Event('input',{bubbles:true}));await W(1200);const n0=pp.rdIdx().length;document.getElementById('bkgo').click();await W(200);const ask=document.getElementById('bkprev').textContent,n1=pp.rdIdx().length;
   document.getElementById('bkgo').click();await W(300);return{ask,n0,n1,n2:pp.rdIdx().length}});
  ok(/already have this league\. Import a second copy\?/i.test(d.ask)&&d.n1===d.n0&&d.n2===d.n0+1,'17: importing the same league again asks first, then imports '+JSON.stringify(d));
  await c.close()}
 /* 7 cloud copy: automatic, offline wait, restore keeps the code, newer copy, no UPLOAD NOW (not signed in: anonymous uids on both sides) */
 {const web=http.createServer((q,r)=>{const u=decodeURIComponent((q.url||'/').split('?')[0]),f=path.join(ROOT,u==='/'?'index.html':u);if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':f.endsWith('.html')?'text/html':'text/javascript'});fs.createReadStream(f).pipe(r)});
  await new Promise(r=>web.listen(8186,r));const {srv,S}=await startStub(SP);
  const mk=async()=>{const c=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:1});await installFake(c,SP);return page(390,844,URL,c)};
  const A=await mk();await league(A.p);await sleep(800);
  const off=await A.p.evaluate(()=>{const e=document.getElementById('cg');return e&&e.classList.contains('on')?e.innerText:''});
  ok(/Keep this league safe online\?/.test(off)&&/NOT NOW/.test(off),'18: after START LEAGUE (not signed in) the cloud copy is offered');
  await A.p.evaluate(()=>document.querySelector('#cg [data-cg="create"]').click());await A.p.waitForFunction(()=>{const e=document.getElementById('cgcode');return e&&e.textContent.length>10},null,{timeout:10000});
  const code=await A.p.evaluate(()=>document.getElementById('cgcode').textContent);const above=await A.p.evaluate(()=>{const e=document.getElementById('cg'),w=e.querySelector('.cgw'),r=e.querySelector('.row');return w.getBoundingClientRect().top<r.getBoundingClientRect().top});
  ok(/^[A-Z0-9]{4}-/.test(code)&&above,'19: the code, with its words above COPY / DONE');
  await A.p.evaluate(()=>document.querySelector('#cg [data-cg="close"],#cg [data-cg="list"]').click());
  const id=await A.p.evaluate(()=>window.__pp.S().id),u0=S.docs.get('leagues/'+code).data.updatedAt;
  await A.p.evaluate(()=>{const pp=window.__pp;pp.lgSimMine();pp.renderHub()});await sleep(1500);await A.p.evaluate(()=>window.__pp.cgAutoRun(true));await sleep(1500);
  const u1=S.docs.get('leagues/'+code).data.updatedAt,st1=await A.p.evaluate(id=>window.__pp.cgStatus(id),id);
  ok(u1>u0&&st1&&st1.k==='ok'&&/up to date/i.test(st1.t),'20: a simmed game uploads by itself, no tap ("'+(st1&&st1.t)+'")');
  await A.c.setOffline(true);await A.p.evaluate(()=>{const pp=window.__pp;pp.CGA.last={};pp.lgSimMine();pp.renderHub()});await sleep(2500);
  const st2=await A.p.evaluate(id=>window.__pp.cgStatus(id),id);ok(st2&&st2.k==='wait'&&/Will upload when online/.test(st2.t),'21: offline: "'+(st2&&st2.t)+'"');
  await A.c.setOffline(false);await A.p.evaluate(()=>{window.__pp.CGA.last={};dispatchEvent(new Event('online'))});await sleep(3000);
  const u2=S.docs.get('leagues/'+code).data.updatedAt,st3=await A.p.evaluate(id=>window.__pp.cgStatus(id),id);ok(u2>u1&&st3.k==='ok','22: back online it uploads ("'+st3.t+'")');
  const list=await A.p.evaluate(()=>{window.__pp.cgShow('list');return document.getElementById('cg').innerText});ok(!/UPLOAD NOW/.test(list)&&/Signed in\? Your account keeps/.test(list),'23: CLOUD SAVE has no UPLOAD NOW and says how the account and the code relate');
  await A.p.evaluate(()=>{document.getElementById('cg').classList.remove('on')});
  /* restore on a fresh device (a new anonymous uid) */
  const B=await mk();const uA=await A.p.evaluate(()=>localStorage.getItem('__fakeuid')),
   rb=await B.p.evaluate(async code=>{const pp=window.__pp,W=t=>new Promise(r=>setTimeout(r,t));pp.cgShow('restore','home');document.getElementById('cgin').value=code;document.querySelector('[data-cg="find"]').click();
    for(let i=0;i<40&&!document.querySelector('[data-cg="doit"]');i++)await W(150);document.querySelector('[data-cg="doit"]').click();await W(300);const id=pp.rdIdx()[0].id,e=pp.cgGet(id);return{id,c:e&&e.c}},code);
  const uB=await B.p.evaluate(()=>localStorage.getItem('__fakeuid'));
  ok(rb.c===code&&uB!==uA,'24: restored on a new device (another anonymous uid): it keeps the same code');
  await B.p.evaluate(async id=>{const pp=window.__pp;pp.hmPlay(id);await new Promise(r=>setTimeout(r,500));try{document.getElementById('cg').classList.remove('on')}catch(e){}pp.lgSimMine();pp.renderHub();pp.CGA.last={};await new Promise(r=>setTimeout(r,800));await pp.cgAutoRun(true)},rb.id);await sleep(1500);
  const u3=S.docs.get('leagues/'+code).data.updatedAt;ok(u3>u2,'25: the next game there updates the same copy (no owner change needed: the rules let anyone with the code update it)');
  const nq=await A.p.evaluate(async id=>{const pp=window.__pp;pp.CGA.chk={};pp.hmPlay(id);for(let i=0;i<40;i++){await new Promise(r=>setTimeout(r,150));const e=document.getElementById('cg');if(e&&e.classList.contains('on')&&/newer copy/i.test(e.innerText))return e.innerText}return''},id);
  ok(/A newer copy of this league is online/.test(nq)&&/USE NEWER/.test(nq)&&/KEEP THIS ONE/.test(nq),'26: the older device is asked about the newer copy');
  for(const X of [A,B])await X.c.close();srv.close();web.close()}
 await b.close();console.log(fails?'FAILED '+fails+' of '+n:'ALL '+n+' CHECKS PASSED');process.exit(fails?1:0)})().catch(e=>{console.log('CRASH',e&&e.stack||e);process.exit(1)});
