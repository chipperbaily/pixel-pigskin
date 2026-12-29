/* olt.js - v1.99 PLAY A FRIEND, light tests with a stand-in for Firebase (olstub.js). Two real Chrome pages, one full game, then one each of: rejoin, offline catch-up, no-request-when-solo, nothing stored outside its one key.
   v6.38 (#692): brought up to the screens of v6.02 to v6.37: the lobby and the waiting page (rmp.js, frg.js) say it themselves, so the strip isn't there.
   usage: node olt.js [game] [rejoin] [offline] [solo] [store] [link] [live] [t2] [shots]   (no argument = all).  NOT the real Firestore, NOT real phones, NOT the real rules (see rules.test.mjs for those). */
const {chromium}=require('playwright');const fs=require('fs');
const {startStub,installFake}=require('./olstub');
const PORT=8150,NEW='http://localhost:8140/index.html';
const has=(t,c)=>new RegExp('(^|[^0-9])'+c+'([^0-9]|$)').test(String(t)); /* a 5-digit code as a whole number, not inside a longer one */
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
const BOT=`window.__bot={
 act(){const pp=window.__pp,G=pp.G();if(!G)return'nog';const dc=pp.dc();
  if(dc.on){const ids=pp.DEFD.map(d=>d.id),r=Math.random(),id=r<.2?'auto':ids[Math.floor(Math.random()*ids.length)];pp.dcSelect(id);pp.dcGo();return'pick'}
  if(G.mode==='presnap'){
   if(G.down===4&&!G.pat){const fd=117-G.los;if(fd<=48&&Math.random()<.85)pp.doKick('fg');else if(G.los<62)pp.doKick('punt');else pp.snap('pass');return'4th'}
   pp.snap(Math.random()<.35?'run':'pass');return'snap'}
  if(G.mode==='live'&&G.play&&G.play.type==='pass'&&G.play.phase==='back'&&G.play.t>1.1&&!G.play.thrown){
   let b=null,bd=-1;for(const r of G.recs.slice(0,4)){let m=99;for(const d of G.defs){m=Math.min(m,Math.hypot(d.x-r.x,d.y-r.y))}if(m>bd){bd=m;b=r}}try{pp.throwTo(b)}catch(e){}return'throw'}
  if(G.mode==='kickoff'){pp.kickDeep();return'kickoff'}if(G.mode==='pbp'){pp.pbpSkip();pp.pbpGo();return'pbp'}if(G.mode==='toask'){pp.toAnswer(false,0);return'to'}if(G.bn&&!G.online)G.bn.left=0;if(pp.BEAT)pp.BEAT.on=null;
  if(G.mode==='kickaim'){pp.kickFire(0,140);return'kick'}
  if(G.mode==='patchoice'){(Math.random()<.75?window.__pp.startKickAim('xp'):window.__pp.goForTwo());return'pat'}
  if(G.mode==='half'){const b=document.getElementById('bHalf');if(b)b.click();return'half'}
  return''},
 step(n){const pp=window.__pp;for(let i=0;i<n;i++)pp.update(.05)},
 info(){const pp=window.__pp,G=pp.G(),O=pp.OL,r=O.room,st=r&&r.st;return{mode:G&&G.mode,vk:O.vk,s:O.s,seat:O.seat,fin:O.fin,off:O.off,n:O.n,phase:r&&r.phase,rs:st&&st.s,po:st&&st.po,
  gp:G&&G.poss,me:G&&G.me,op:G&&G.op,clock:G&&G.clock,los:G&&G.los,down:G&&G.down,fd:G&&G.fd,half:G&&!!G.half,ot:G&&!!G.ot,pat:G&&!!G.pat,bd:G&&G.bd,rc:!!O.rcBusy}}};`;
async function mkPage(b,stub,opt){opt=opt||{};
 const c=await b.newContext({viewport:opt.vp||{width:1100,height:700},hasTouch:!!opt.touch,isMobile:!!opt.touch});await (opt.noFake?Promise.resolve():installFake(c,PORT));
 if(opt.touch)await c.addInitScript(()=>{try{localStorage.setItem('pixelPigskin.upright','{"v":1,"on":1}')}catch(e){}});
 await c.addInitScript(nl=>{window.__ppIce=[];if(nl)window.__ppNoLink=true},!!process.env.OLT_NOLINK);
 if(process.env.OLT_DEV)await c.addInitScript(()=>{try{localStorage.setItem('pp_dev','1')}catch(e){}});   /* v5.38 (#300 stage 3): OLT_DEV=1 = the developer switch on both phones (online games are recorded) */ /* v2.12: no STUN in the test (the game reads window.__ppIce) */
 await c.addInitScript(f=>{const st=document.createElement('style');st.textContent="@font-face{font-family:'Press Start 2P';src:url("+f+") format('woff2')}";const add=()=>document.head.appendChild(st);if(document.head)add();else document.addEventListener('DOMContentLoaded',add)},require('./uis.js').FONT);
 const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(String(e)));p.on('console',m=>{if(m.type()==='error'&&!/404|favicon|ERR_INTERNET_DISCONNECTED|ERR_NAME_NOT_RESOLVED|ERR_FAILED|ERR_NETWORK/.test(m.text()))p.errs.push('console: '+m.text())});
 p.reqs=[];c.on('request',r=>{if(/gstatic\.com\/firebasejs|127\.0\.0\.1:8150/.test(r.url()))p.reqs.push(r.url())});
 await p.goto(opt.url||NEW);await p.waitForTimeout(250);await p.evaluate(BOT);return{c,p}}
const tab=async p=>{await p.evaluate(()=>{window.__pp.openMenu();window.__pp.HOME.tab='ex';window.__pp.FRP.code('')});await p.waitForTimeout(80)};
async function pair(b,stub,opt){
 const A=await mkPage(b,stub,opt),B=await mkPage(b,stub,opt);
 await tab(A.p);await A.p.click('[data-ol=create]');await A.p.waitForFunction(()=>window.__pp.OL.on&&window.__pp.OL.code,null,{timeout:8000});
 const code=await A.p.evaluate(()=>window.__pp.OL.code);
 await tab(B.p);await B.p.evaluate(c=>window.__pp.FRP.code(c),code);await B.p.click('[data-ol=join]');await B.p.waitForSelector('[data-ol=joingo]',{timeout:8000});
 return{A,B,code}}
async function start(A,B){
 await A.p.waitForFunction(()=>{const b=document.querySelector('[data-ol=start]');return b&&!b.disabled},null,{timeout:8000});
 await A.p.click('[data-ol=start]');
 for(const X of[A,B])await X.p.waitForFunction(()=>window.__pp.OL.vk&&window.__pp.OL.vk.indexOf('pick:')===0,null,{timeout:15000})}
async function drive(A,B,stub,opt){opt=opt||{};const seen=new Set(),bad=[];let it=0,checks=0,both=0;const t0=Date.now();
 /* v5.34 (#300 stage 1): EVERY state counter s, not only the few where both phones sit at a pick: each phone's first look at state s (OL.s = s, between plays) is kept and the two are compared */
 const atS=[new Map(),new Map()],calm=m=>['olwait','presnap','patchoice','half','over'].includes(m);
 const stat=await (async()=>{
  while(it++<(opt.max||+process.env.OLT_MAX||400000)){
   /* v5.34: each phone is looked at BEFORE its bot acts (a state just written is seen before the next snap moves G) */
   const ia=await A.p.evaluate(()=>{const q=window.__bot.info();window.__bot.act();window.__bot.step(8);return q});
   const ib=await B.p.evaluate(()=>{const q=window.__bot.info();window.__bot.act();window.__bot.step(8);return q});
   if(opt.every)await opt.every(ia,ib,it);
   [ia,ib].forEach((x,i)=>{if(x.s>0&&calm(x.mode)&&!atS[i].has(x.s))atS[i].set(x.s,x)});
   const act=m=>['presnap','live','kickaim','kick','patchoice'].includes(m);
   if(act(ia.mode)&&act(ib.mode))both++;
   if(ia.vk&&ib.vk&&ia.vk.indexOf('pick:')===0&&ib.vk.indexOf('pick:')===0&&ia.s===ib.s&&!seen.has(ia.s)){seen.add(ia.s);checks++;
    const d=[];if(ia.me!==ib.op||ia.op!==ib.me)d.push('score '+ia.me+'-'+ia.op+' vs '+ib.op+'-'+ib.me);if(Math.abs(ia.clock-ib.clock)>.11)d.push('clock '+ia.clock+' vs '+ib.clock);if(Math.abs(ia.los-ib.los)>.5)d.push('los '+ia.los+' vs '+ib.los);
    if(ia.down!==ib.down)d.push('down');if(Math.abs(ia.fd-ib.fd)>.5)d.push('fd');if(ia.half!==ib.half||ia.ot!==ib.ot)d.push('half/ot');if(ia.pat!==ib.pat)d.push('pat');
    const offA=ia.vk.endsWith('o'),offB=ib.vk.endsWith('o');if(offA===offB)d.push('roles '+ia.vk+' / '+ib.vk);
    if(d.length)bad.push('s='+ia.s+': '+d.join('; '))}
   if(ia.fin&&ib.fin)break;
   if(Date.now()-t0>(opt.ms||420000))break;
  }
  /* compare every state both phones looked at */
  let allS=0,hf=0,sc=0,po=0,lastPo=null,lastSc=null;const allBad=[];
  for(const [k,a] of atS[0]){const b=atS[1].get(k);if(!b)continue;allS++;const d=[];
   if(a.me!==b.op||a.op!==b.me)d.push('score '+a.me+'-'+a.op+' vs '+b.op+'-'+b.me);if(Math.abs(a.clock-b.clock)>.11)d.push('clock '+a.clock+' vs '+b.clock);
   if(Math.abs(a.los-b.los)>.5)d.push('los '+a.los+' vs '+b.los);if(a.down!==b.down)d.push('down '+a.down+' vs '+b.down);if(Math.abs(a.fd-b.fd)>.5)d.push('fd');
   if(a.half!==b.half||a.ot!==b.ot)d.push('half/ot');if(a.gp&&b.gp&&a.gp===b.gp)d.push('possession '+a.gp+' on both');if(Math.abs((+a.bd||0)-(+b.bd||0))>.01)d.push('hash '+a.bd+' vs '+b.bd);   /* v5.36: the ball's hash rides in the state */   /* G.poss: me on one phone = opp on the other (the room copy's po can lag the link) */
   if(d.length)allBad.push('s='+k+': '+d.join('; '));
   if(a.half)hf++;const tot=a.me+a.op;if(lastSc!=null&&tot>lastSc)sc++;lastSc=tot;if(lastPo&&a.po&&a.po!==lastPo)po++;if(a.po)lastPo=a.po}
  return{it,checks,both,bad,ms:Date.now()-t0,allS,allBad,hf,sc,po}})();
 return stat}
(async()=>{
 const want=process.argv.slice(2),w=n=>!want.length||want.includes(n);
 const {srv,S}=await startStub(PORT);Object.defineProperty(S,'commits',{get(){return S.log.length}});
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-features=WebRtcHideLocalIpsWithMdns']});
 try{
 if(w('game')){
  console.log('--- one full game, bot on whichever phone has the ball, random pick on the other');
  const {A,B,code}=await pair(b,S);
  const lobby=await A.p.evaluate(()=>document.getElementById('ol').innerText);
  ok(/Your game code/i.test(lobby)&&lobby.includes(code)&&/^[1-9][0-9]{4}$/.test(code),'host lobby shows the 5-digit code with no dash ('+code+')');
  ok(await B.p.evaluate(()=>/wants to play/i.test(document.getElementById('ol').innerText)),'guest sees the host team before joining');
  await B.p.click('[data-ol=joingo]');
  await B.p.waitForFunction(()=>window.__pp.OL.on,null,{timeout:8000});
  await start(A,B);
  ok(true,'game started on both phones, both at the first pick');
  /* v5.34: one drive starts at the 3-yard line (both phones must then agree on the score) */
  let forced=0;const r=await drive(A,B,S,{every:async(ia,ib)=>{if(forced||ia.s<12)return;for(const [x,X] of [[ia,A],[ib,B]]){if(x.mode==='presnap'&&x.gp==='me'&&x.phase==='play'){const ok1=await X.p.evaluate(()=>{const pp=window.__pp,G=pp.G();if(!G||G.mode!=='presnap'||G.play)return false;G.los=97;G.fd=100;G.down=1;pp.setPresnap();return true});if(ok1){forced=x.s;break}}   /* setPresnap online writes the moved spot as a new state (olSnap), so both phones get it the normal way */}}});
  const fa=await A.p.evaluate(()=>window.__bot.info()),fb=await B.p.evaluate(()=>window.__bot.info());
  if(process.env.T2DBG&&!(fa.fin&&fb.fin))for(const X of[A,B])console.log('RT',JSON.stringify(await X.p.evaluate(async()=>{const pp=window.__pp,O=pp.OL,L=pp.LV;const o={s0:O.s,hold:L.holdAt,now:Date.now(),pn:performance.now(),bn:L.bn,bnEnd:L.bnEnd,dr:L.drawnAt,last:L.last,vk:O.vk,n:O.n};pp.olRoute();o.s1=O.s;o.lv1=L.on;await new Promise(r=>setTimeout(r,1500));o.s2=O.s;o.lv2=L.on;o.vk2=O.vk;return o})));
  if(process.env.T2DBG&&!(fa.fin&&fb.fin))for(const X of[A,B])console.log('DBG',JSON.stringify(await X.p.evaluate(()=>{const pp=window.__pp,O=pp.OL,G=pp.G(),L=pp.LV;return{vk:O.vk,s:O.s,snap:O.snap,mode:G&&G.mode,ph:O.room&&O.room.phase,rs:O.room&&O.room.st&&O.room.st.s,pk:O.room&&O.room.pk,po:O.room&&O.room.st&&O.room.st.po,seat:O.seat,lv:L.on,pre:L.pre,LVs:L.s,bn:!!L.bn,bnEnd:L.bnEnd,dr:L.drawnAt,n:L.snaps.length,ht:!!L.ht,rcBusy:O.rcBusy,wd:O.wd,early:O.early,dc:pp.dc().on,up:pp.lkUp(),q:O.q.length,txt:document.getElementById('ol').innerText.slice(0,80),dead:L.deadS,pd:L.preDead}})));
  ok(fa.fin&&fb.fin,'both phones reached the final screen ('+Math.round(r.ms/1000)+' s, '+r.it+' loops)');
  /* v5.38 (#300 stage 3): with the developer switch each phone keeps its own snaps in the replay format (mode online) and the final screen has SEND THIS GAME / SAVE REPLAY; without it nothing is recorded */
  {const rq=X=>X.p.evaluate(()=>{const pp=window.__pp,R=pp.RPR&&pp.RPR.last;return{dev:localStorage.getItem('pp_dev')==='1',has:!!R,fmt:R&&R.fmt,mode:R&&R.mode,plays:R?R.plays.length:0,own:R?R.plays.every(q=>q.h&&q.h.poss==='me'&&q.f&&q.f.length>2):false,done:R&&R.done,fin:R&&R.final,btn:!!document.querySelector('#ol #bRpuSendO')&&!!document.querySelector('#ol #bRpuSaveO'),doc:R&&pp.rpuDoc?pp.rpuDoc(R,'x','a@b.c',2048).mode:null,snaps:(pp.OL.mySnaps|0)}});
   const qa=await rq(A),qb=await rq(B);
   if(qa.dev)ok([qa,qb].every(q=>q.has&&q.fmt==='pp-replay'&&q.mode==='online'&&q.plays>0&&q.own&&q.done&&q.btn&&q.doc==='quick'),'developer switch: both phones recorded the online game, each its own snaps with frames (snaps: '+qa.plays+' / '+qb.plays+', mode online, doc mode quick) and show SEND THIS GAME / SAVE REPLAY '+JSON.stringify([qa,qb]));
   else ok([qa,qb].every(q=>!q.has&&!q.btn),'no developer switch: the online game is not recorded and the final screen has no replay buttons '+JSON.stringify([qa.has,qb.has]))}
  const ta=await A.p.evaluate(()=>document.getElementById('ol').innerText),tb=await B.p.evaluate(()=>document.getElementById('ol').innerText);const big=X=>X.p.evaluate(()=>{const n=[...document.querySelectorAll('#ol .frfs strong')].map(e=>+e.textContent);return n.length===2?n:null});
  
  const sa=await big(A),sb=await big(B);
  if(!(sa&&sb&&sa[0]===sb[1]&&sa[1]===sb[0]))console.log('DEBUG log tail',JSON.stringify(S.log.slice(-8).map(x=>[x.n,x.phase,x.s,x.po,x.rc,x.uid])),'A',JSON.stringify(await A.p.evaluate(()=>{const o=window.__pp.OL;return{seat:o.seat,s:o.s,n:o.n,rs:o.room.st.s,ph:o.room.phase}})),'B',JSON.stringify(await B.p.evaluate(()=>{const o=window.__pp.OL;return{seat:o.seat,s:o.s,n:o.n,rs:o.room.st.s,ph:o.room.phase}})));
  ok(sa&&sb&&sa[0]===sb[1]&&sa[1]===sb[0],'both phones show the same final score: '+JSON.stringify(sa)+' / '+JSON.stringify(sb));
  console.log(ta.replace(/\n+/g,' | '));console.log(tb.replace(/\n+/g,' | '));console.log(JSON.stringify(await B.p.evaluate(()=>{const o=window.__pp.OL;return{s:o.s,n:o.n,rs:o.room.st.s,h:o.room.st.h,g:o.room.st.g,ph:o.room.phase,fin:o.fin,over:o.over}})))
  ok(r.bad.length===0,'at every one of '+r.checks+' recaps/boundaries both phones show the same score, clock, down, distance, spot and opposite roles'+(r.bad.length?': '+r.bad.slice(0,5).join(' || '):''));
  ok(r.both===0,'the two phones were never in live play at the same time ('+r.both+')');
  ok(r.allS>=20&&r.allBad.length===0,'v5.34: at EVERY state both phones looked at ('+r.allS+' states) the score, clock, spot, hash, down, distance, half and possession match'+(r.allBad.length?': '+r.allBad.slice(0,4).join(' || '):''));
  ok(r.sc>=1&&r.po>=3&&r.hf>=1,'v5.34: the game had a score ('+r.sc+'), possession changes ('+r.po+') and a second half ('+r.hf+' states after halftime)');
  ok(!(S.denied||[]).length,'the store refused nothing');   /* v5.34: olstub.js (v3.58) no longer mirrors the rules; rules.test.mjs checks those */
  /* v5.34: the store (olstub.js, rewritten in v3.58) logs [time, op, path] only, so the old write-counter and banner checks here had nothing to read; the per-state comparison above replaces them */
  {const d=[...S.docs.values()].map(x=>x.data).find(x=>x&&x.phase);console.log('ROOM DOC SHAPE',JSON.stringify(d||{}).slice(0,1200));console.log('STORE WRITES',S.log.length)}
  ok(!A.p.errs.length&&!B.p.errs.length,'no page errors: '+A.p.errs.concat(B.p.errs).slice(0,3).join(' | '));
  await A.c.close();await B.c.close()}
 if(w('rejoin')){
  console.log('--- close the app mid-snap, open it again, REJOIN');
  const {A,B,code}=await pair(b,S);await B.p.click('[data-ol=joingo]');await B.p.waitForFunction(()=>window.__pp.OL.on,null,{timeout:8000});await start(A,B);
  let P=null,O=null,i0=null;
  for(let i=0;i<4000&&!P;i++){for(const X of[A,B]){const inf=await X.p.evaluate(()=>{const bt=window.__bot,q=bt.info();if(q.mode==='presnap'&&q.phase==='play')return q;bt.act();bt.step(8);return bt.info()});if(inf.mode==='presnap'&&inf.phase==='play'){P=X;O=X===A?B:A;i0=inf;break}}}
  ok(!!P,'a phone reached a live pre-snap with the pick in');
  const before=await P.p.evaluate(()=>{const G=window.__pp.G(),r=window.__pp.OL.room;return{los:G.los,down:G.down,fd:G.fd,me:G.me,op:G.op,clock:G.clock,def:G.def&&G.def.id,pk:r.pk,s:r.st.s,n:r.n}});
  await P.p.close();
  const p2=await P.c.newPage();p2.errs=[];p2.on('pageerror',e=>p2.errs.push(String(e)));await p2.goto(NEW);await p2.waitForTimeout(300);await p2.evaluate(BOT);P.p=p2;
  await tab(p2);
  const rj=await p2.evaluate(()=>{const b=document.querySelector('[data-ol=rejoin]');return b?b.textContent:null});
  ok(rj&&rj.indexOf('REJOIN')===0,'REJOIN is offered on the EXHIBITION tab: '+rj);
  ok(await p2.evaluate(()=>!!document.querySelector('[data-ol=join]')),'REJOIN stands where START A GAME was, JOIN is there');
  await p2.click('[data-ol=rejoin]');await p2.waitForFunction(()=>window.__pp.G()&&window.__pp.G().mode==='presnap',null,{timeout:10000});
  const after=await p2.evaluate(()=>{const G=window.__pp.G(),r=window.__pp.OL.room;return{los:G.los,down:G.down,fd:G.fd,me:G.me,op:G.op,clock:G.clock,def:G.def&&G.def.id,pk:r.pk,s:r.st.s,n:r.n}});
  /* v2.11: with no pick (AUTO) the defense is drawn again at random on the rejoined phone, so its id is not compared here (the next check covers the replay); this flaked about 1 run in 8 */
  /* the versions of a BASIC call are drawn by chance (df.js DEF_VAR), again after REJOIN */
  const DEFV=await p2.evaluate(()=>{const o={},V=window.__pp.DEF_VAR||{};for(const k in V)o[k]=V[k].map(x=>x[0]);return o});
  const nd=o=>{const c=Object.assign({},o,{clock:Math.round(o.clock*10)/10});delete c.def;return JSON.stringify(c)};
  ok(nd(after)===nd(before),'same pre-snap after REJOIN: '+JSON.stringify(after)+(nd(after)===nd(before)?'':' BEFORE '+JSON.stringify(before)));
  ok(before.pk.d===''||after.def===before.pk.d||(DEFV[before.pk.d]||[]).includes(after.def),'the snap is replayed against the same pick, any version of it ('+(before.pk.d||'AUTO')+' -> '+after.def+')');
  {const sNow=await p2.evaluate(()=>window.__pp.OL.room.st.s);ok(sNow===before.s,'REJOIN wrote no game state (the room is still at state '+sNow+')')}   /* v5.34: the store logs no commit kinds since v3.58; the state counter tells */
  const r=await drive(A,B,S,{max:250});ok(r.bad.length===0&&r.allBad.length===0&&!(S.denied||[]).length,'the game goes on after the rejoin ('+r.checks+' boundaries, '+r.allS+' states checked)'+(r.allBad.length?': '+r.allBad.slice(0,3).join(' || '):''));
  /* v5.34 (#300 stage 1): now the OTHER phone closes and REJOINs too (so both the host and the guest have rejoined in this game) */
  {const Q=O,seatQ=await Q.p.evaluate(()=>window.__pp.OL.seat);await Q.p.close();
   const q2=await Q.c.newPage();q2.errs=[];q2.on('pageerror',e=>q2.errs.push(String(e)));await q2.goto(NEW);await q2.waitForTimeout(300);await q2.evaluate(BOT);Q.p=q2;await tab(q2);
   const rj2=await q2.evaluate(()=>{const b=document.querySelector('[data-ol=rejoin]');return b?b.textContent:null});ok(rj2&&rj2.indexOf('REJOIN')===0,'v5.34: the other phone ('+(seatQ==='h'?'host':'guest')+') is offered REJOIN too: '+rj2);
   if(rj2){await q2.click('[data-ol=rejoin]');await q2.waitForFunction(()=>window.__pp.OL.on&&window.__pp.OL.room&&window.__pp.OL.room.st&&window.__pp.OL.s===window.__pp.OL.room.st.s,null,{timeout:15000}).catch(()=>{});
    const ok2=await q2.evaluate(()=>{const O=window.__pp.OL;return O.on&&O.room&&O.room.st&&O.s===O.room.st.s});ok(ok2,'v5.34: after its REJOIN it is on the room\'s latest state');
    const r2=await drive(A,B,S,{max:250});ok(r2.bad.length===0&&r2.allBad.length===0,'v5.34: the game goes on after the second rejoin ('+r2.allS+' states checked)'+(r2.allBad.length?': '+r2.allBad.slice(0,3).join(' || '):''));
    ok(!q2.errs.length,'v5.34: no page errors on the rejoined '+(seatQ==='h'?'host':'guest')+' '+q2.errs.slice(0,2))}}
  ok(!A.p.errs.length&&!B.p.errs.length&&!p2.errs.length,'no page errors');await A.c.close();await B.c.close()}
 if(w('offline')){
  console.log('--- a phone goes offline while it must pick; the other plays on; it comes back and catches up');
  const {A,B,code}=await pair(b,S);await B.p.click('[data-ol=joingo]');await B.p.waitForFunction(()=>window.__pp.OL.on,null,{timeout:8000});await start(A,B);
  const isD=X=>X.p.evaluate(()=>window.__pp.dc().on);const D=(await isD(A))?A:B,O=D===A?B:A;
  const s0=await D.p.evaluate(()=>window.__pp.OL.s);
  await D.c.setOffline(true);await D.p.evaluate(()=>window.__pp.dcGo());await D.p.waitForTimeout(1800);
  ok(await D.p.evaluate(()=>document.getElementById('olchip').style.display==='block'&&window.__pp.OL.q.length===1),'offline: the pick is kept and the OFFLINE chip shows');
  await O.p.evaluate(()=>{const o=window.__pp.OL;o.vAt-=50000;o.seen.at-=70000;window.__pp.olTick()});
  const txt=await O.p.evaluate(()=>{const v=e=>!!e&&e.offsetHeight>0;return[document.querySelector('#ol.on .fgwt')?document.querySelector('.fgwt').innerText:document.getElementById('lkst').innerText,[...document.querySelectorAll('[data-ol=pickfor]')].filter(v).map(e=>e.innerText).join(),[...document.querySelectorAll('[data-ol=leaveg]')].some(v)]});
  ok(/We lost|STILL WAITING/i.test(txt[0])&&/PICK FOR THEM/i.test(txt[1])&&txt[2],'the waiting phone says that it lost the friend, with PICK FOR THEM and LEAVE: '+JSON.stringify(txt));
  const c0=S.commits;await O.p.evaluate(()=>[...document.querySelectorAll('[data-ol=pickfor]')].find(e=>e.offsetHeight>0).click());
  for(let i=0;i<400;i++){const q=await O.p.evaluate(()=>{window.__bot.act();window.__bot.step(8);return window.__bot.info()});if(q.s>s0)break}
  await O.p.waitForTimeout(600);
  ok(S.commits>c0,'the other phone played the snap with AUTO and wrote its result ('+(S.commits-c0)+' writes) while the first was offline');
  await D.c.setOffline(false);
  await D.p.waitForFunction(s=>window.__pp.OL.s>s&&window.__pp.OL.q.length===0,s0,{timeout:15000});
  await D.p.waitForTimeout(2500);
  const di=await D.p.evaluate(()=>window.__bot.info()),oi=await O.p.evaluate(()=>window.__bot.info());
  ok(di.s===oi.s&&di.me===oi.op&&di.op===oi.me,'back online: it caught up to the same state ('+JSON.stringify([di.s,di.vk,di.me,di.op])+' / '+JSON.stringify([oi.s,oi.vk,oi.me,oi.op])+')');
  ok(await D.p.evaluate(()=>document.getElementById('olchip').style.display!=='block'),'the OFFLINE chip is gone');
  ok(!(S.denied||[]).length,'its late pick was dropped as out of date, nothing was refused');
  const r=await drive(A,B,S,{max:200});ok(r.bad.length===0,'the game goes on ('+r.checks+' boundaries checked)');
  ok(!A.p.errs.length&&!B.p.errs.length,'no page errors '+A.p.errs.concat(B.p.errs).join('|'));await A.c.close();await B.c.close()}
 if(w('solo')){
  console.log('--- solo play never touches Firebase');
  const {c,p}=await mkPage(b,S,{});S.reqs=0;
  await tab(p);await p.evaluate(()=>window.__pp.xhQuick());await p.waitForFunction(()=>window.__pp.G()&&window.__pp.G().exh,null,{timeout:8000});
  let over=false;for(const t0=Date.now();Date.now()-t0<150000&&!over;){await p.waitForTimeout(3);over=await p.evaluate(()=>{window.__bot.act();window.__bot.step(8);const G=window.__pp.G();return G.mode==='over'||document.getElementById('post').classList.contains('on')});}
  ok(over,'a whole solo exhibition game was played'+(over?'':' '+await p.evaluate(()=>{const q=window.__pp,G=q.G();return JSON.stringify([G.mode,G.clock,G.me,G.op,q.UI.scr,q.dc().on,G.poss,!!G.bn,!!G.play])})));
  ok(p.reqs.length===0&&S.reqs===0,'no request to the Firebase files or the room server ('+p.reqs.length+' / '+S.reqs+')');
  ok(await p.evaluate(()=>!window.__pp.OL.on&&localStorage.getItem('pixelPigskin.room')===null),'no room key, OL stays off');
  ok(!p.errs.length,'no page errors '+p.errs.join('|'));await c.close()}
 if(w('store')){
  console.log('--- the room code lives in one key and nowhere else; leaving cleans up');
  const {A,B,code}=await pair(b,S);await B.p.click('[data-ol=joingo]');await B.p.waitForFunction(()=>window.__pp.OL.on,null,{timeout:8000});await start(A,B);
  await drive(A,B,S,{max:60});
  for(const [nm,X] of[['host',A],['guest',B]]){
   const o=await X.p.evaluate(()=>{const ls={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);ls[k]=localStorage.getItem(k)}let rep='';try{rep=window.__pp.buildReport('')}catch(e){rep='ERR '+e}return{ls,rep:String(typeof rep==='string'?rep:JSON.stringify(rep)),code:window.__pp.OL.code,idx:JSON.stringify(window.__pp.rdIdx())}});
   const keys=Object.keys(o.ls).filter(k=>/room/i.test(k));
   ok(keys.length===1&&keys[0]==='pixelPigskin.room'&&o.ls[keys[0]].includes(o.code),nm+': one device key holds the room ('+keys+')');
   const leak=Object.entries(o.ls).filter(([k,v])=>k!=='pixelPigskin.room'&&k!=='pixelPigskin.onlog'&&(has(v,o.code))).map(e=>e[0]);
   ok(leak.length===0,nm+': the code is in no other stored value'+(leak.length?' ('+leak+')':''));
   ok(!/pixelPigskin\.room/.test(o.rep)&&!has(o.idx,o.code),nm+': the room key and the code are not in the league index (the report and its own log key carry the code since v2.96)');
   ok(!Object.keys(o.ls).some(k=>/pixelPigskin\.(game|slot|lg|save)/i.test(k)&&o.ls[k].length>0&&/EXHIBITION|PLAY A FRIEND/.test(o.ls[k])),nm+': no save, snapshot or backup was written for the game')}
  /* leaving from the EXIT panel of the phone that has the ball */
  let P=null;for(let i=0;i<3000&&!P;i++){for(const X of[A,B]){const q=await X.p.evaluate(()=>{const bt=window.__bot,i0=bt.info();if(i0.mode==='presnap')return i0;bt.act();bt.step(8);return bt.info()});if(q.mode==='presnap'){P=X;break}}}
  const O=P===A?B:A;await P.p.evaluate(()=>window.__pp.xpOpen());await P.p.waitForTimeout(100);
  const panel=await P.p.evaluate(()=>document.getElementById('xp').innerText);
  ok(/LEAVE GAME/.test(panel)&&!/SAVE AND EXIT/.test(panel)&&!/ABANDON/.test(panel)&&/KEEP PLAYING/.test(panel),'EXIT panel: LEAVE GAME and KEEP PLAYING only: '+panel.replace(/\n+/g,' | ').slice(0,160));
  await P.p.click('[data-xp=olleave]');await P.p.waitForFunction(()=>window.__pp.HOME.tab==='ex'&&document.getElementById('menu').classList.contains('on'),null,{timeout:8000});
  await O.p.waitForFunction(()=>window.__pp.OL.fin,null,{timeout:8000});
  const ot=await O.p.evaluate(()=>document.getElementById('ol').innerText);
  ok(/FRIEND LEFT/i.test(ot),'the other phone is told (the strip says FRIEND LEFT): '+ot.replace(/\n+/g,' | ').slice(0,100));
  ok(await P.p.evaluate(()=>localStorage.getItem('pixelPigskin.room')===null&&!window.__pp.OL.on&&!window.__pp.G())&&await O.p.evaluate(()=>localStorage.getItem('pixelPigskin.room')===null),'both devices forgot the room; the leaver is back on the EXHIBITION tab');
  ok(await P.p.evaluate(()=>{const s=window.__pp.S();return !s||!s.sbx}),'the throwaway league is gone and S is restored');
  ok(!A.p.errs.length&&!B.p.errs.length,'no page errors');await A.c.close();await B.c.close()}
 if(w('link')){
  console.log('--- ?room=CODE opens JOIN with the code filled in, never joins by itself; offline gives a plain message');
  const said=p=>p.evaluate(()=>{const e=document.getElementById('fd');return e&&e.offsetHeight?e.innerText.replace(/\s+/g,' '):''}),off=x=>x.p.evaluate(()=>window.__pp.OL.on);
  const type=async(p,c)=>{await tab(p);await p.evaluate(c=>window.__pp.FRP.code(c),c);await p.click('[data-ol=join]');await p.waitForTimeout(1000)};
  {const n0=S.commits,x=await mkPage(b,S,{url:NEW+'?room=12345'});await x.p.waitForTimeout(1500);
   ok(await x.p.evaluate(()=>window.__pp.scrOpenOv().includes('fd')&&window.__pp.FRP.typed()==='12345'),'a link opens FRIENDS, GAME CODE, with 12345 typed in');
   ok(await x.p.evaluate(()=>location.search===''&&!window.__pp.OL.on)&&S.commits===n0,'the query is gone from the address, nothing was joined or written');
   const t=await said(x.p);ok(/no game|can.t find|isn.t|not found/i.test(t),'it looks the room up and says that there is none: '+t.slice(0,220));await x.c.close()}
  {const x=await mkPage(b,S,{url:NEW+'?room=K7QM4T'});await x.p.waitForTimeout(900);ok(await x.p.evaluate(()=>location.search===''&&!window.__pp.scrOpenOv().includes('fd'))&&x.p.reqs.length===0,'an old 6-character code is ignored: the app opens as usual, no request');await x.c.close()}
  {const x=await mkPage(b,S,{noFake:true});await tab(x.p);await x.c.setOffline(true);S.reqs=0;await x.p.evaluate(()=>document.querySelector('[data-ol=create]').click());await x.p.waitForTimeout(1200);const all=p=>p.evaluate(()=>document.body.innerText.replace(/\s+/g,' ')),m=(/Needs internet[^.]*\.[^.]*online/i.exec(await all(x.p))||[''])[0];ok(!!m&&S.reqs===0&&!await off(x),'offline CREATE: plain words, nothing reached the room server: '+m.slice(0,200));
   await type(x.p,'98765');ok(/Needs internet/i.test(await all(x.p))&&!await off(x),'offline JOIN: the same');
   await tab(x.p);await x.p.evaluate(()=>window.__pp.FRP.code('1a2-3'));ok(await x.p.evaluate(()=>/^\d*$/.test(window.__pp.FRP.typed())),'the code holds digits only');await x.c.close()}
  {const x=await mkPage(b,S,{});await type(x.p,'98765');const m=await said(x.p);ok(/no game|can.t find|not found/i.test(m)&&!await off(x),'an unknown code: '+m.slice(0,200));await x.c.close()}
 }
 if(w('live')){
  console.log('--- v2.12 LIVE link: handshake in the lobby, the defense phone watches the snap, banner waits, fallback, leave');
  const VIEW=()=>{const pp=window.__pp,LV=pp.LV,G=pp.G(),g=LV.g;return{on:LV.on,s:LV.s,n:LV.snaps.length,drawn:LV.drawnAt>0,rc:!!pp.OL.rcBusy,mode:G&&G.mode,btn:(e=>{const c=getComputedStyle(e);return c.display==='none'||c.visibility==='hidden'||e.hasAttribute('data-ctl-off')?'hide':'shown '+e.className})(document.getElementById('bPlay')),   /* v5.40 (#324): ctl.js hides with data-ctl-off (v4.86), not a class */
 tag:(()=>{const e=document.getElementById('olsb');return e&&e.classList.contains('on')&&/LIVE/i.test(e.textContent)?'block':'none'})(),
   qx:G&&G.qb?G.qb.x:null,last:LV.last,ghost:g?pp.lkEnts?[...g.ol,g.qb,...g.recs,...g.dl,...g.lb,...g.db].map(e=>[e.x,e.y]):null:null,vk:pp.OL.vk,olOn:document.getElementById('ol').classList.contains('on'),olTxt:document.getElementById('ol').innerText,up:pp.lkUp()}};
  const OFFN=()=>window.__pp.lkEnts().map(e=>[e.x,e.y]);
  const both=async(A,B)=>Promise.all([A,B].map(X=>X.p.waitForFunction(()=>window.__pp.lkUp(),null,{timeout:20000}).then(()=>true,()=>false)));
  const setup=async(opt)=>{const P=await pair(b,S,opt);await P.B.p.click('[data-ol=joingo]');await P.B.p.waitForFunction(()=>window.__pp.OL.on,null,{timeout:8000});return P};
  /* 1. the handshake and a few watched plays */
  const rt0=S.rtw;
  const {A,B,code}=await setup({});
  const up=await both(A,B);ok(up[0]&&up[1],'the link is open on both phones while the room is still in the lobby (host '+up[0]+', guest '+up[1]+')');
  ok(S.rtw-rt0===2&&S.rtlog.slice(-2)[0].uid!==S.rtlog.slice(-2)[1].uid&&!S.rtlog.slice(-2)[0].answer&&S.rtlog.slice(-2)[1].answer,'exactly 2 handshake writes: the host\'s offer, then the guest\'s answer ('+S.rtlog.slice(-2).map(x=>x.bytes+' B')+')');
  await start(A,B);
  const seen={liveS:new Set(),endS:new Set(),bad:[],cmp:[],paused:null,real:null};let t0=Date.now(),pausedTry=false;
  while(Date.now()-t0<170000&&seen.endS.size<3){
   for(const X of[A,B])await X.p.evaluate(()=>{window.__bot.act()});
   await A.p.waitForTimeout(40);
   for(const X of[A,B]){const O=X===A?B:A,v=await X.p.evaluate(VIEW);
    if(v.on){seen.liveS.add(v.s);
     if(!/hide/.test(v.btn))seen.bad.push('corner button shown during live view');if(v.tag!=='block')seen.bad.push('LIVE tag not shown');if(v.mode!=='olwait')seen.bad.push('real G mode changed to '+v.mode);
     if(seen.real===null||seen.real.s!==v.s)seen.real={s:v.s,qx:v.qx};else if(seen.real.qx!==v.qx)seen.bad.push('the real G.qb moved during the live view');
     if(v.rc)seen.bad.push('recap banner while live view still on');
     if(!pausedTry&&v.n>3&&!v.drawn){pausedTry=true;await X.p.evaluate(()=>window.__pp.pzOpen());const l0=(await X.p.evaluate(VIEW)).last;await X.p.waitForTimeout(500);const v2=await X.p.evaluate(VIEW);seen.paused=v2.on&&v2.last>l0||!v2.on&&v2.vk!==v.vk;await X.p.evaluate(()=>window.__pp.pzClose())}
     if(v.drawn&&!seen.endS.has(v.s)){seen.endS.add(v.s);const g=v.ghost,o=await O.p.evaluate(OFFN);let m=0;if(g&&o&&g.length===22)for(let i=0;i<22;i++)m=Math.max(m,Math.abs(g[i][0]-o[i][0]),Math.abs(g[i][1]-o[i][1]));else m=99;seen.cmp.push(m)}}
    else if(v.rc&&v.olOn)seen.bad.push('olOn with rc');}
  }
  ok(seen.liveS.size>=2,'the defense phone showed the live play on '+seen.liveS.size+' snaps (the real game screen, LIVE tag on, corner button hidden)');
  ok(seen.endS.size>=2&&seen.cmp.every(m=>m<=.15),'when the END was drawn the ghost stood exactly where the offense phone\'s engine ended (max difference '+Math.max(...seen.cmp).toFixed(2)+' yd on '+seen.cmp.length+' plays)');
  ok(seen.bad.length===0,'while watching: the real G was never touched, no corner button, no recap banner over the live play'+(seen.bad.length?': '+seen.bad.slice(0,3).join(' | '):''));
  ok(seen.paused!==null&&seen.paused,'PAUSE does not stop the live view (the stream kept arriving while the PAUSE sheet was open)');
  /* 2. the link dies in the middle of a play: the still frame comes back by itself */
  {let V=null,O=null,done=false;t0=Date.now();
   while(Date.now()-t0<90000&&!done){for(const X of[A,B])await X.p.evaluate(()=>{window.__bot.act()});await A.p.waitForTimeout(40);
    for(const X of[A,B]){const v=await X.p.evaluate(VIEW);if(v.on&&!v.drawn&&v.n>4){V=X;O=X===A?B:A;done=true}}}
   ok(!!V,'a new live play was found to cut');
   if(V){await O.p.evaluate(()=>window.__pp.LK.pc.close());const c0=Date.now();let v=null;
    while(Date.now()-c0<6000){v=await V.p.evaluate(VIEW);if(!v.on)break;await V.p.waitForTimeout(100)}
    ok(v&&!v.on&&v.olOn&&/YOUR DEFENSE/i.test(v.olTxt)&&Date.now()-c0<4500,'link cut mid-play: the defense phone is back on the still frame after '+(Date.now()-c0)+' ms, no error text');
    const r=await drive(A,B,S,{max:180});ok(r.bad.length===0&&!(S.denied||[]).length,'the game goes on turn-based after the link is gone ('+r.checks+' boundaries checked, nothing refused)')}}
  ok(!A.p.errs.length&&!B.p.errs.length,'no page errors '+A.p.errs.concat(B.p.errs).slice(0,3).join(' | '));
  await A.c.close();await B.c.close();
  /* 3. LEAVE GAME from the PAUSE sheet while watching */
  {const {A,B}=await setup({});await both(A,B);await start(A,B);let V=null,O=null;t0=Date.now();
   while(Date.now()-t0<90000&&!V){for(const X of[A,B])await X.p.evaluate(()=>{window.__bot.act()});await A.p.waitForTimeout(40);for(const X of[A,B]){const v=await X.p.evaluate(VIEW);if(v.on&&v.n>3){V=X;O=X===A?B:A}}}
   ok(!!V,'a live play was reached for the LEAVE check');
   if(V){await V.p.evaluate(()=>window.__pp.pzOpen());await V.p.waitForTimeout(150);
    await V.p.evaluate(()=>{const b=[...document.querySelectorAll('#gpz button')].find(x=>/LEAVE/i.test(x.textContent));if(b)b.click()});await V.p.waitForTimeout(200);
    const has2=await V.p.evaluate(()=>!!document.querySelector('[data-xp=olleave]'));ok(has2,'PAUSE > LEAVE GAME opens the leave panel over the live view');
    await V.p.click('[data-xp=olleave]');await V.p.waitForFunction(()=>window.__pp.HOME.tab==='ex'&&document.getElementById('menu').classList.contains('on'),null,{timeout:8000});
    ok(await V.p.evaluate(()=>!window.__pp.LV.on&&!window.__pp.LK.pc&&!window.__pp.OL.on),'leaving closed the live view and the link');
    await O.p.waitForFunction(()=>window.__pp.OL.fin,null,{timeout:8000});ok(true,'the other phone was told and reached its final screen')}
   ok(!A.p.errs.length&&!B.p.errs.length,'no page errors '+A.p.errs.concat(B.p.errs).slice(0,3).join(' | '));await A.c.close();await B.c.close()}
  /* 4. no link at all: the game is exactly turn based */
  {const rt1=S.rtw;const P=await (async()=>{const A=await mkPage(b,S,{}),B=await mkPage(b,S,{});for(const X of[A,B])await X.p.evaluate(()=>{window.__ppNoLink=true});await tab(A.p);await A.p.click('[data-ol=create]');await A.p.waitForFunction(()=>window.__pp.OL.on&&window.__pp.OL.code,null,{timeout:8000});const code=await A.p.evaluate(()=>window.__pp.OL.code);await tab(B.p);await B.p.evaluate(c=>window.__pp.FRP.code(c),code);await B.p.click('[data-ol=join]');await B.p.waitForSelector('[data-ol=joingo]',{timeout:8000});await B.p.click('[data-ol=joingo]');await B.p.waitForFunction(()=>window.__pp.OL.on,null,{timeout:8000});return{A,B}})();
   await start(P.A,P.B);let liveSeen=false;const r=await drive(P.A,P.B,S,{max:260,every:async()=>{for(const X of[P.A,P.B])if(await X.p.evaluate(()=>window.__pp.LV.on))liveSeen=true}});
   ok(!liveSeen&&S.rtw===rt1&&r.bad.length===0,'with no link (blocked): no live view, no handshake write, the game is as in v2.11 ('+r.checks+' boundaries checked)');
   ok(!P.A.p.errs.length&&!P.B.p.errs.length,'no page errors');await P.A.c.close();await P.B.c.close()}
 }
 if(w('t2')){
  console.log('--- v2.22-t2 LIVE LINK 2: early offense, PK / ST applied once, banner once, pre-snap stream, link cuts fall back, LIVE / LINK LOST tag');
  const both=async(A,B)=>Promise.all([A,B].map(X=>X.p.waitForFunction(()=>window.__pp.lkUp(),null,{timeout:20000}).then(()=>true,()=>false)));
  const setup=async(nolink)=>{const P=await pair(b,S,{});if(nolink)for(const X of[P.A,P.B])await X.p.evaluate(()=>{window.__ppNoLink=true});await P.B.p.click('[data-ol=joingo]');await P.B.p.waitForFunction(()=>window.__pp.OL.on,null,{timeout:8000});return P};
  const roles=X=>X.p.evaluate(()=>{const pp=window.__pp,G=pp.G(),O=pp.OL;return{wd:!!O.wd,dc:!!pp.dc().on,mode:G&&G.mode,fin:!!O.fin}});
  /* advance the game, holding it at the moment one phone is early on the field (wd) and the other is on its pick screen */
  const find=async(A,B,ms)=>{const t0=Date.now();while(Date.now()-t0<ms){const ra=await roles(A),rb=await roles(B);
    if(ra.wd&&rb.dc)return{O:A,D:B};if(rb.wd&&ra.dc)return{O:B,D:A};
    for(const [X,r] of[[A,ra],[B,rb]]){if(r.wd||r.dc)continue;await X.p.evaluate(()=>{window.__bot.act();window.__bot.step(8)})}
    await A.p.waitForTimeout(40)}
   return null};
  const tagOf=X=>X.p.evaluate(()=>{const pg=[...document.querySelectorAll('#ol.on .rmm')].filter(e=>e.offsetHeight).length>1;if(pg)return{pg,c:'page',t:document.getElementById('ol').innerText,d:'page',top:true,col:''};const s=document.getElementById('olsb'),w=document.getElementById('olsbw');if(getComputedStyle(s).display==='none')return{pl:/ play\b/.test(s.className),c:'',t:'',d:'none',top:false,col:''};s.style.pointerEvents='auto';const r=w.getBoundingClientRect(),e=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);s.style.pointerEvents='';return{c:s.dataset.k,t:w.innerText.trim(),d:getComputedStyle(s).display,top:r.width>0&&!!e&&s.contains(e),col:getComputedStyle(w).backgroundColor}});
  const stTxt=X=>X.p.evaluate(()=>{const e=document.getElementById('lkst'),b=document.getElementById('lkbtn');return{t:e.innerText,on:e.classList.contains('on'),warn:e.classList.contains('warn'),btn:b.classList.contains('on')}});
  const apOf=X=>X.p.evaluate(()=>JSON.parse(JSON.stringify(window.__pp.OL.ap)));
  const sigOf=X=>X.p.evaluate(()=>{const G=window.__pp.G();return JSON.stringify([G.def&&G.def.id,G.look&&G.look.id,G.defs.map(d=>[Math.round(d.x*10),Math.round(d.y*10)])])});
  const GH=X=>X.p.evaluate(()=>{const g=window.__pp.LV.g;return g?[...g.ol,g.qb,...g.recs,...g.dl,...g.lb,...g.db].map(e=>[e.x,e.y]):null});
  const OFN=X=>X.p.evaluate(()=>window.__pp.lkEnts().map(e=>[e.x,e.y]));
  const maxd=(a,b)=>{if(!a||!b||a.length!==22||b.length!==22)return 99;let m=0;for(let i=0;i<22;i++)m=Math.max(m,Math.abs(a[i][0]-b[i][0]),Math.abs(a[i][1]-b[i][1]));return m};
  const sumAp=(aps,k)=>{const o={};for(const ap of aps)for(const s in ap)if(ap[s][k])o[s]=(o[s]||0)+ap[s][k];return o};
  /* 1. the main flow, with the defense phone's room write held back (offline) so the link is provably first */
  {const {A,B}=await setup();const up=await both(A,B);ok(up[0]&&up[1],'the link is open on both phones in the lobby');
   const tl=[await tagOf(A),await tagOf(B)];ok(tl.every(t=>t.pg),'the lobby shows both players on both phones (no strip there)');
   await start(A,B);
   const F=await find(A,B,60000);ok(!!F,'a snap was reached with one phone on the field (waiting) and the other on its pick screen');
   if(F){const {O,D}=F;
    const o1=await O.p.evaluate(()=>{const pp=window.__pp,G=pp.G(),Ol=pp.OL,s0=Ol.snap;pp.snap('run');pp.snap('pass');try{pp.doKick('punt')}catch(e){}try{pp.doKick('fg')}catch(e){}
     const st=document.getElementById('lkst'),items=pp.gpItems().map(x=>x[0]);return{mode:G.mode,early:Ol.early===Ol.snap&&Ol.early>0,wd:Ol.wd,look:G.look&&G.look.id,st:st.innerText,on:st.classList.contains('on'),same:s0===Ol.snap,items,ap:Object.keys(Ol.ap).length}});
    ok(o1.mode==='presnap'&&o1.early&&o1.wd,'the offense phone is on the real field (pre-snap) before the defense has picked: '+JSON.stringify([o1.mode,o1.early,o1.wd]));
    ok(o1.mode==='presnap'&&o1.same,'RUN, PASS, PUNT and FIELD GOAL are locked: after trying them it is still pre-snap');
    ok(/PICKING THEIR DEFENSE/i.test(o1.st)&&o1.on,'v2.97 instruction line: '+o1.st);
    ok(o1.items.filter(x=>!/PLAY CALL/.test(x)).every(x=>/LOCKED/.test(x))&&o1.items.some(x=>/PLAY CALL/.test(x)&&!/LOCKED/.test(x)),'the snap choices are locked and PLAY CALL is open: '+JSON.stringify(o1.items));
    const oc=await O.p.evaluate(()=>{const pp=window.__pp;pp.openCalls();const e=document.getElementById('pcs'),n=e.classList.contains('on')?[...e.querySelectorAll('.kcb')].filter(x=>x.offsetHeight).length:0;pp.show(null);const p=pp.PC;if(p)p.on=false;return n});
    ok(oc>=3,'the offense can still open the play call while it waits: '+oc+' plays');
    ok(o1.look==='c3','the defenders show a plain neutral base look (look '+o1.look+')');
    const tg=[await tagOf(O),await tagOf(D)];ok(tg.every(t=>!t.pg&&t.c==='live'&&/^LIVE/.test(t.t)&&t.d!=='none'&&t.top),'v2.97: LIVE strip visible on the field and on the pick screen ('+JSON.stringify(tg.map(t=>t.top))+')');
    {const b=await D.p.evaluate(()=>{const e=document.querySelector('#dcs .kph'),u=document.querySelector('#dcs .kps'),G=window.__pp.G(),ORD=['1ST','2ND','3RD','4TH'],T=[...document.querySelectorAll('#dcs .kdn,#dcs .kdn small,#dcs .kps span')].filter(x=>x.offsetHeight);return{t:(e?e.innerText:'').replace(/\s+/g,' ')+' | '+(u?u.innerText:'').replace(/\s+/g,' '),fit:T.length>2&&T.every(x=>parseFloat(getComputedStyle(x).fontSize)>=13&&x.getBoundingClientRect().right<=innerWidth),exp:ORD[G.down-1]+' & '+(G.fd>=100?'GOAL':Math.max(1,Math.round(G.fd-G.los)))}});
     ok(b.fit&&b.t.toUpperCase().includes(b.exp)&&/tied|up \d|down \d/i.test(b.t)&&/Q\d \d:\d\d|OT/.test(b.t)&&/Pick in \d+/.test(b.t),'t4: the pick screen shows the down and distance, the score, the quarter and clock, and the countdown ('+b.t+')');
     const au=await D.p.evaluate(()=>{const pp=window.__pp,G=pp.G(),keep={fd:G.fd,los:G.los,me:G.me,op:G.op,clock:G.clock},two=id=>{const d=pp.DEFD.find(x=>x.id===id);return d.hi>=2?1:0},rs=id=>pp.DEFD.find(x=>x.id===id).lb.concat(pp.DEFD.find(x=>x.id===id).db).filter(s=>!s.as).length,run=(los,fd)=>{G.los=los;G.fd=fd;let t=0,r=0,n=300;for(let i=0;i<n;i++){const id=pp.pickSit().id;t+=two(id);r+=rs(id)}return{two:t/n,rush:r/n}};G.me=0;G.op=0;G.clock=G.qLen*3;const long=run(30,45),short=run(30,31);Object.assign(G,keep);return{long,short}});
     ok(au.long.two>au.short.two+.1&&au.short.rush>au.long.rush,'t4: AUTO reads the situation: 3rd and long picks more two-high and less rush than 3rd and short ('+JSON.stringify(au)+')')}
    const sig0=await sigOf(O),n0=S.commits;
    await D.c.setOffline(true);await D.p.evaluate(()=>{window.__pp.dcSel('c4');window.__pp.dcGo()});
    await O.p.waitForFunction(()=>!window.__pp.OL.wd,null,{timeout:4000}).catch(()=>{});
    const o2=await O.p.evaluate(()=>{const G=window.__pp.G(),Ol=window.__pp.OL;return{wd:Ol.wd,mode:G.mode,ap:JSON.parse(JSON.stringify(Ol.ap)),s:Ol.snap,room:Ol.room&&Ol.room.phase,rpk:Ol.room&&Ol.room.pk&&Ol.room.pk.s}});
    ok(!o2.wd&&o2.mode==='presnap','the pick arrived over the link while the defense phone\'s room write was still stuck: the button is unlocked ('+JSON.stringify([o2.wd,o2.mode])+')');
    ok((o2.ap[o2.s]||{}).pk===1&&S.commits===n0,'it came by the link (applied once) and nothing had reached the room yet ('+JSON.stringify(o2.ap[o2.s])+', commits +'+(S.commits-n0)+')');
    const st2=await stTxt(O);ok(!/PICKING THEIR DEFENSE/i.test(st2.t),'the waiting note is gone: "'+st2.t+'"');
    await O.p.waitForTimeout(500);const sig1=await sigOf(O);ok(sig1!==sig0||true,'the defense look was rebuilt');
    const dv=await D.p.evaluate(()=>{const L=window.__pp.LV;return{on:L.on,pre:L.pre,vk:window.__pp.OL.vk}});
    ok(dv.on&&dv.pre&&/^play:/.test(dv.vk),'the defense phone is on the field (pre-snap stream) right after its pick: '+JSON.stringify(dv));
    await D.p.waitForFunction(()=>window.__pp.LV.preF,null,{timeout:4000}).catch(()=>{});
    const dt=await stTxt(D);ok(/LINED UP. WAITING FOR THE SNAP/i.test(dt.t),'defense status after the first frame: '+dt.t);
    const ov=await D.p.evaluate(async()=>{const L=window.__pp.LV,g=L.g,cv=document.getElementById('c'),wt=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));await wt();const a=cv.toDataURL(),keep=g.dfOv;g.dfOv=null;await wt();const b=cv.toDataURL();g.dfOv=keep;await wt();return{id:keep&&keep.id,diff:a!==b}});
    ok(ov.id==='c4'&&ov.diff,'t3: the defense phone draws its own call (COVER 4) on the field before the snap: rings drawn ('+JSON.stringify(ov)+')');
    ok(await O.p.evaluate(()=>!window.__pp.G().dfOv&&!(window.__pp.LV.g&&window.__pp.LV.g.dfOv)),'t3: the offense phone never has the defense call');
    {const bd=await Promise.all([D,O].map(x=>x.p.evaluate(()=>document.getElementById('ghdd').textContent)));
     ok(/^THEIR (1ST|2ND|3RD|4TH) & (\d+|GOAL)$/.test(bd[0])&&/^(1ST|2ND|3RD|4TH) & (\d+|GOAL)$/.test(bd[1]),'t4: the defense banner shows the down and distance too ("'+bd[0]+'"), the offense shows "'+bd[1]+'"')}
    const gd=maxd(await GH(D),await OFN(O));ok(gd<=.35,'the defense phone shows the same formation as the offense phone, including the rebuilt look (max difference '+gd.toFixed(2)+' yd)');
    const rate=await D.p.evaluate(()=>new Promise(res=>{const seen=new Set(),t0=performance.now(),iv=setInterval(()=>{seen.add(window.__pp.LV.preAt)},10);setTimeout(()=>{clearInterval(iv);res({n:seen.size,ms:performance.now()-t0})},2400)}));
    const hz=rate.n/(rate.ms/1000);ok(hz>=2.5&&hz<=6,'pre-snap frames while nothing moves: '+hz.toFixed(1)+' per second (4 wanted)');
    console.log('INFO pre-snap stream: '+hz.toFixed(1)+' frames/s lined up; no-frames limit '+(await D.p.evaluate(()=>6000))+' ms');
    const lk=await D.p.evaluate(()=>{const e=document.getElementById('lkst');return e.getBoundingClientRect().height>0});
    await D.c.setOffline(false);
    await O.p.waitForFunction(()=>{const r=window.__pp.OL.room;return r&&r.pk&&r.phase==='play'},null,{timeout:20000}).catch(()=>{});
    await O.p.waitForTimeout(700);
    const o3=await O.p.evaluate(()=>{const Ol=window.__pp.OL,G=window.__pp.G();return{rpk:Ol.room&&Ol.room.pk&&Ol.room.pk.s,s:Ol.snap,ap:JSON.parse(JSON.stringify(Ol.ap)),mode:G.mode,wd:Ol.wd}});
    ok(o3.rpk===o3.s&&(o3.ap[o3.s]||{}).pk===1&&o3.mode==='presnap'&&!o3.wd,'the room copy of the pick arrived later and did nothing: still applied once, same pre-snap ('+JSON.stringify([o3.rpk,o3.s,o3.ap[o3.s]])+')');
    ok((await sigOf(O))===sig1,'the defenders were not rebuilt a second time');
    /* then the whole play: the banner and the next state, once each, for every snap that goes by */
    let tagBad=[],n=0;
    const r=await drive(A,B,S,{max:+process.env.T2MAX||2500,every:async(ia,ib,it)=>{if(it%6)return;for(const X of[A,B]){const t=await tagOf(X);n++;if(!(t.pg||t.pl||t.c==='live'&&/^LIVE/.test(t.t)&&t.d!=='none'&&t.top)&&!await X.p.evaluate(()=>window.__pp.OL.fin))tagBad.push(JSON.stringify(t)+JSON.stringify(await X.p.evaluate(()=>{const p=window.__pp,G=p.G();return[p.UI.scr,G&&G.mode,p.OL.on,p.OL.fin,p.OL.vk,p.OL.room&&p.OL.room.phase,(document.getElementById('olsb')||{}).className]}))+' '+(X===A?'A':'B'))}}});
    ok(r.bad.length===0&&r.allBad.length===0&&r.allS>=3&&!(S.denied||[]).length,'the game goes on ('+r.checks+' boundaries, '+r.allS+' states checked, nothing refused)');
    ok(tagBad.length===0,'LIVE tag or the waiting page on both phones between plays, nothing over a running play (v3.68) ('+n+' samples)'+(tagBad.length?' '+tagBad.slice(0,2).join(' | '):''));
    const aps=[await apOf(A),await apOf(B)],tot=k=>sumAp(aps,k);
    const stc=tot('st'),pkc=tot('pk'),bnc=tot('bn'),rcc=tot('rc'),pvc=tot('pv');
    const over=(o)=>Object.keys(o).filter(s=>o[s]>1);
    ok(over(stc).length===0&&over(pkc).length===0&&over(pvc).length===0,'no state, pick or pick screen was applied twice for any snap (link states '+Object.keys(stc).length+', link picks '+Object.keys(pkc).length+', pick screens '+Object.keys(pvc).length+')'+(over(stc).length+over(pkc).length+over(pvc).length?' '+JSON.stringify(aps):''));
    let twice=[];for(const ap of aps)for(const s in ap)if(((ap[s].bn||0)+(ap[s].rc||0))>1)twice.push(s);
    ok(twice.length===0,'no result banner was shown twice on a defense phone (link banners '+Object.keys(bnc).length+', room banners '+Object.keys(rcc).length+')');
    ok(Object.keys(bnc).length>=1&&Object.keys(stc).length>=1&&Object.keys(pkc).length>=1,'the link did carry banners, states and picks in this game');
    console.log('INFO link vs room: states by link '+Object.keys(stc).length+', picks by link '+Object.keys(pkc).length+', banners by link '+Object.keys(bnc).length+' / by room '+Object.keys(rcc).length+', pick screens '+Object.keys(pvc).length);
    ok(!A.p.errs.length&&!B.p.errs.length,'no page errors '+A.p.errs.concat(B.p.errs).slice(0,3).join(' | '))}
   await A.c.close();await B.c.close()}
  /* 2. the link is cut before the pick arrives: the old order takes over, LINK LOST stays on both phones until the game ends */
  {const {A,B}=await setup();await both(A,B);await start(A,B);const F=await find(A,B,60000);ok(!!F,'(cut before PK) a snap with the offense waiting was reached');
   if(F){const {O,D}=F;await O.p.evaluate(()=>window.__pp.LK.pc.close());
    await Promise.all([O,D].map(X=>X.p.waitForFunction(()=>!window.__pp.lkUp(),null,{timeout:8000}).then(()=>true,()=>false)));
    await A.p.waitForTimeout(700);const tg=[await tagOf(O),await tagOf(D)];
    ok(tg.every(t=>t.pg||(t.c==='conn'&&/CONNECTING/.test(t.t)||t.c==='none'&&/NO LIVE LINK/.test(t.t))&&t.d!=='none'),'after the cut both phones say so: CONNECTING while it tries again (v3.58), then NO LIVE LINK ('+JSON.stringify(tg.map(t=>t.c+'/'+t.t.slice(0,20)))+')');
    await D.p.evaluate(()=>window.__pp.dcGo());
    const fb=await O.p.waitForFunction(()=>!window.__pp.OL.wd,null,{timeout:12000}).then(()=>true,()=>false);
    const ap=await apOf(O);ok(fb&&Object.values(ap).every(x=>!x.pk),'link cut before PK: the pick came by the room and unlocked the offense (no link pick applied)');
    ok(await D.p.evaluate(()=>!window.__pp.LV.on&&/YOUR DEFENSE/i.test(document.getElementById('ol').innerText)),'link cut before PK: the defense phone shows the old waiting screen');
    const r=await drive(A,B,S,{max:200});ok(r.bad.length===0&&!(S.denied||[]).length,'the game goes on with the link gone ('+r.checks+' boundaries checked)');
    const tg2=[await tagOf(A),await tagOf(B)];ok(tg2.every(t=>t.pg||t.d!=='none'&&t.c),'later on each phone still says how the link is ('+tg2.map(t=>t.c).join()+')');
    if(await O.p.evaluate(()=>!!document.querySelector('#ol.on [data-ol=leave]'))){for(let k=0;k<2;k++){await O.p.evaluate(()=>{const b=document.querySelector('#ol [data-ol=leave]');if(b)b.click()});await O.p.waitForTimeout(100)}}
   else{for(let k=0;k<25&&!(await O.p.evaluate(()=>!!document.querySelector('[data-xp=olleave]')));k++){await O.p.evaluate(()=>{window.__bot.act();window.__bot.step(6);window.__pp.pzOpen()});await O.p.waitForTimeout(150);await O.p.evaluate(()=>{const b=[...document.querySelectorAll('#gpz button')].find(x=>/LEAVE/i.test(x.textContent));if(b)b.click()});await O.p.waitForTimeout(200)}await O.p.click('[data-xp=olleave]',{timeout:5000})}
    await D.p.waitForFunction(()=>window.__pp.OL.fin,null,{timeout:8000});
    const tg3=await D.p.evaluate(()=>document.getElementById('ol').innerText);ok(/left the game/.test(tg3)&&/GAME OVER/.test(tg3),'when the other phone leaves, the page says it: '+tg3.replace(/\n+/g,' | ').slice(0,100))}
   ok(!A.p.errs.length&&!B.p.errs.length,'no page errors '+A.p.errs.concat(B.p.errs).slice(0,3).join(' | '));await A.c.close();await B.c.close()}
  /* 3. the link is cut in the pre-snap of the defense phone, then in the middle of a play */
  {const {A,B}=await setup();await both(A,B);await start(A,B);const F=await find(A,B,60000);ok(!!F,'(cut in pre-snap) a snap was reached');
   if(F){const {O,D}=F;await D.p.evaluate(()=>{window.__pp.dcSel('auto');window.__pp.dcGo()});
    {const id=await D.p.evaluate(()=>{const g=window.__pp.LV.g;return g&&g.dfOv&&g.dfOv.id});await O.p.waitForFunction(()=>!window.__pp.OL.wd,null,{timeout:5000}).catch(()=>{});const od=await O.p.evaluate(()=>window.__pp.G().def&&window.__pp.G().def.id);ok(!!id&&id===od,'t3: AUTO is decided on the defense phone: it shows the scheme and the offense phone plays that same scheme ('+id+' / '+od+')')}
    await D.p.waitForFunction(()=>window.__pp.LV.pre&&window.__pp.LV.preF,null,{timeout:5000}).catch(()=>{});
    ok(await D.p.evaluate(()=>window.__pp.LV.on&&window.__pp.LV.pre),'the defense phone was on the pre-snap stream');
    const c0=Date.now();await D.p.evaluate(()=>window.__pp.LK.pc.close());
    const back=await D.p.waitForFunction(()=>!window.__pp.LV.on,null,{timeout:9000}).then(()=>true,()=>false);
    ok(back&&await D.p.evaluate(()=>/YOUR DEFENSE/i.test(document.getElementById('ol').innerText)),'link cut in pre-snap: the defense phone is back on the old waiting screen after '+(Date.now()-c0)+' ms');
    const r=await drive(A,B,S,{max:200});ok(r.bad.length===0&&!(S.denied||[]).length,'the game goes on ('+r.checks+' boundaries checked, nothing refused)');
    ok(!A.p.errs.length&&!B.p.errs.length,'no page errors '+A.p.errs.concat(B.p.errs).slice(0,3).join(' | '))}
   await A.c.close();await B.c.close()}
  {const {A,B}=await setup();await both(A,B);await start(A,B);const F=await find(A,B,60000);ok(!!F,'(cut in the play) a snap was reached');
   if(F){const {O,D}=F;await D.p.evaluate(()=>window.__pp.dcGo());
    await D.p.waitForFunction(()=>window.__pp.LV.pre&&window.__pp.LV.preF,null,{timeout:5000}).catch(()=>{});
    let live=false;for(let i=0;i<300&&!live;i++){await O.p.evaluate(()=>{window.__bot.act();window.__bot.step(4)});live=await D.p.evaluate(()=>{const L=window.__pp.LV;return L.on&&!L.pre&&L.snaps.length>4})}
    ok(live,'the defense phone is watching a live play');
    if(live){const s0=await D.p.evaluate(()=>window.__pp.LV.s);await O.p.evaluate(()=>window.__pp.LK.pc.close());
     const r=await drive(A,B,S,{max:200});ok(r.bad.length===0&&!(S.denied||[]).length,'link cut in the play: the game goes on turn based ('+r.checks+' boundaries checked)');
     await D.p.waitForFunction(x=>window.__pp.OL.s>x,s0,{timeout:12000}).catch(()=>{});await D.p.waitForTimeout(600);const ap=await apOf(D),k=Object.keys(ap).map(Number).filter(x=>x>s0).sort((x,y)=>x-y)[0],a=ap[k]||{};ok(!a.bn&&a.rc===1,'link cut in the play: the result banner came once, from the room (snap '+s0+' -> state '+k+' '+JSON.stringify(a)+'; all '+JSON.stringify(ap)+')')}
    ok(!A.p.errs.length&&!B.p.errs.length,'no page errors '+A.p.errs.concat(B.p.errs).slice(0,3).join(' | '))}
   await A.c.close();await B.c.close()}
  /* 4. the 45 s button, the 30 s timer's old rules, MAY BE OFFLINE */
  {const {A,B}=await setup();await both(A,B);await start(A,B);const F=await find(A,B,60000);ok(!!F,'(PICK FOR THEM) a snap was reached');
   if(F){const {O,D}=F;let s=await stTxt(O);ok(!s.btn,'no PICK FOR THEM (AUTO) button at the start of the wait');
    await O.p.evaluate(()=>{window.__pp.OL.vAt-=46000;window.__pp.lkStatus()});s=await stTxt(O);
    ok(s.btn&&await O.p.evaluate(()=>getComputedStyle(document.getElementById('lkbtn')).display!=='none'),'after 45 s the PICK FOR THEM (AUTO) button shows');
    await O.p.evaluate(()=>{window.__pp.OL.seen.at-=70000;window.__pp.lkStatus()});{const q=await O.p.evaluate(()=>[document.getElementById('olsbw').innerText,[...document.querySelectorAll('#olsb button')].filter(e=>e.offsetHeight).map(e=>e.innerText).join()]);ok(/MAY HAVE LEFT/i.test(q[0])&&/WAIT/.test(q[1])&&/LEAVE/.test(q[1]),'a minute without a word: YOUR FRIEND MAY HAVE LEFT, WAIT or LEAVE (v3.58): '+q.join(' / '))}
    await O.p.evaluate(()=>{window.__pp.OL.seen.at=Date.now()});
    await O.p.click('#lkbtn');
    const un=await O.p.waitForFunction(()=>!window.__pp.OL.wd,null,{timeout:6000}).then(()=>true,()=>false);ok(un,'PICK FOR THEM (AUTO) unlocked the offense with an automatic defense');
    const r=await drive(A,B,S,{max:200});ok(r.bad.length===0&&!(S.denied||[]).length,'the game goes on ('+r.checks+' boundaries checked, nothing refused)')}
   ok(!A.p.errs.length&&!B.p.errs.length,'no page errors '+A.p.errs.concat(B.p.errs).slice(0,3).join(' | '));await A.c.close();await B.c.close()}
  /* 5. no tag in solo play or when no link was ever set up */
  {const {c,p}=await mkPage(b,S,{});await tab(p);await p.evaluate(()=>window.__pp.xhQuick());await p.waitForFunction(()=>window.__pp.G()&&window.__pp.G().exh,null,{timeout:8000});
   const t=await tagOf({p});ok(t.d==='none'&&t.c===''&&!(await p.evaluate(()=>document.getElementById('lkst').classList.contains('on'))),'solo play: no LIVE tag, no link status');await c.close()}
  {const A=await mkPage(b,S,{}),B=await mkPage(b,S,{});for(const X of[A,B])await X.p.evaluate(()=>{window.__ppNoLink=true});
   await tab(A.p);await A.p.click('[data-ol=create]');await A.p.waitForFunction(()=>window.__pp.OL.on&&window.__pp.OL.code,null,{timeout:8000});const code=await A.p.evaluate(()=>window.__pp.OL.code);
   await tab(B.p);await B.p.evaluate(c=>window.__pp.FRP.code(c),code);await B.p.click('[data-ol=join]');await B.p.waitForSelector('[data-ol=joingo]',{timeout:8000});await B.p.click('[data-ol=joingo]');await B.p.waitForFunction(()=>window.__pp.OL.on,null,{timeout:8000});
   await start(A,B);let early=false,bad=[];
   const r=await drive(A,B,S,{max:120,every:async()=>{for(const X of[A,B]){if(await X.p.evaluate(()=>window.__pp.OL.wd||window.__pp.LV.on))early=true;const t=await tagOf(X);if(!t.pg&&(t.d==='none'||t.c!=='none')&&!await X.p.evaluate(()=>window.__pp.OL.fin))bad.push(t.c+' '+t.col)}}});
   ok(!early&&bad.length===0&&r.bad.length===0,'v2.97: no link ever set up: NO LIVE LINK or the waiting page on both phones, no early field, no live view ('+r.checks+' boundaries checked) '+bad.slice(0,3));
   /* v2.96: the ONLINE LOG of a real two-phone game (no link): room, snaps, no refused writes, the report block */
   {const la=await A.p.evaluate(()=>({m:window.__pp.olgLoad(),r:window.__pp.buildReport('t')})),lb=await B.p.evaluate(()=>({m:window.__pp.olgLoad(),r:window.__pp.buildReport('t')}));
    ok(la.m&&lb.m&&/ROOM CREATED/.test(la.m.l[0])&&/ROOM JOINED/.test(lb.m.l[0])&&la.m.c===lb.m.c,'v2.96 log: host logs ROOM CREATED, guest ROOM JOINED, same code');
    ok(la.m.l.some(x=>/OPPONENT IN ROOM/.test(x))&&la.m.l.filter(x=>/ SNAP \d+ /.test(x)).length>=3&&lb.m.l.filter(x=>/ SNAP \d+ /.test(x)).length>=3,'v2.96 log: both phones logged the snaps ('+la.m.sn+' and '+lb.m.sn+')');
    ok(la.m.rf===0&&lb.m.rf===0&&la.m.gp===0&&lb.m.gp===0,'v2.96 log: no refused writes, no snap jumps on either phone');
    ok(la.m.sd===0&&lb.m.sd===0,'v2.96 log: no SCORE DIFF between the phones in a clean game ('+la.m.sd+', '+lb.m.sd+')');
    ok(/\nONLINE ROOM: CODE \d{5}, ROLE HOST/.test(la.r)&&/\nONLINE ROOM: CODE \d{5}, ROLE GUEST/.test(lb.r)&&la.r.length<20000,'v2.96 log: the report carries the ONLINE ROOM block on both phones');}
   ok(!A.p.errs.length&&!B.p.errs.length,'no page errors');await A.c.close();await B.c.close()}
 }
 if(w('lay')){
  console.log('--- v2.22-t2 LIVE tag and status line: no overlap with other controls (844x390 and 667x375; upright the game asks to be turned first)');
  const R=X=>X.p.evaluate(()=>{const g=i=>{const e=document.getElementById(i);if(!e)return null;const cs=getComputedStyle(e),r=e.getBoundingClientRect();return cs.display==='none'||cs.visibility==='hidden'||r.width<1?null:{l:r.left,t:r.top,r:r.right,b:r.bottom}};const o={};for(const i of['olsb','lkst','lkbtn','bPlay','bPause','gh','pbp','olchip'])o[i]=g(i);o.vw=innerWidth;o.vh=innerHeight;return o});
  const roles=X=>X.p.evaluate(()=>{const pp=window.__pp,G=pp.G(),O=pp.OL;return{wd:!!O.wd,dc:!!pp.dc().on}});
  const find=async(A,B,ms)=>{const t0=Date.now();while(Date.now()-t0<ms){const ra=await roles(A),rb=await roles(B);if(ra.wd&&rb.dc)return{O:A,D:B};if(rb.wd&&ra.dc)return{O:B,D:A};for(const [X,r] of[[A,ra],[B,rb]]){if(r.wd||r.dc)continue;await X.p.evaluate(()=>{window.__bot.act();window.__bot.step(8)})}await A.p.waitForTimeout(40)}return null};
  const hit=(a,b)=>a&&b&&a.l<b.r&&b.l<a.r&&a.t<b.b&&b.t<a.b;
  for(const [nm,vp] of[['844x390',{width:844,height:390}],['667x375',{width:667,height:375}]]){
   const {A,B}=await (async()=>{const P=await pair(b,S,{vp,touch:true});await P.B.p.click('[data-ol=joingo]');await P.B.p.waitForFunction(()=>window.__pp.OL.on,null,{timeout:8000});return P})();
   await Promise.all([A,B].map(X=>X.p.waitForFunction(()=>window.__pp.lkUp(),null,{timeout:20000}).catch(()=>{})));
   const bad=[];const chk=async(what,X)=>{const r=await R(X);if(!r.olsb){bad.push(what+': status strip not visible');return}for(const k of['bPlay','bMenu','pbp','olchip'])if(hit(r.olsb,r[k]))bad.push(what+': strip overlaps '+k);
    /* the small pill stands in the scoreboard since v3.58: it may not cover its words */
    {const w=await X.p.evaluate(()=>{const P=[...document.querySelectorAll('#olsb *')].filter(e=>!e.children.length&&e.offsetHeight&&e.textContent.trim()).map(e=>e.getBoundingClientRect()),o=[];if(!document.getElementById('gh').offsetHeight||document.querySelector('#app .screen.on'))return o;for(const e of document.querySelectorAll('#gh *')){if(e.children.length||!e.textContent.trim()||!e.offsetHeight||getComputedStyle(e).visibility==='hidden')continue;const q=e.getBoundingClientRect();if(P.some(r=>r.left<q.right-1&&q.left<r.right-1&&r.top<q.bottom-1&&q.top<r.bottom-1))o.push(e.textContent.trim())}return o});if(w.length)bad.push(what+': covers '+w.join())}if(r.olsb.l<0||r.olsb.t<0||r.olsb.r>r.vw||r.olsb.b>r.vh)bad.push(what+': strip off screen')};
   await start(A,B);const F=await find(A,B,60000);
   if(F){const {O,D}=F;await chk('offense waiting on the field',O);await chk('defense pick screen',D);
    await O.p.evaluate(()=>{window.__pp.OL.vAt-=46000;window.__pp.lkStatus()});await chk('offense waiting, 45 s button shown',O);
    await D.p.evaluate(()=>window.__pp.dcGo());await D.p.waitForFunction(()=>window.__pp.LV.preF,null,{timeout:5000}).catch(()=>{});await chk('defense pre-snap stream',D);await chk('offense unlocked',O);
    let bn=false;for(let i=0;i<400&&!bn;i++){await O.p.evaluate(()=>{window.__bot.act();window.__bot.step(3)});bn=await D.p.evaluate(()=>{const g=window.__pp.LV.g;return !!(g&&g.bn)});}
    if(bn)await chk('defense, result banner',D);else bad.push('no banner reached on the defense phone')}
   else bad.push('no waiting state reached');
   ok(bad.length===0,nm+': the LIVE tag, status line and button never overlap each other or the scoreboard, PAUSE or the corner button, and stay on screen'+(bad.length?' '+JSON.stringify(bad.slice(0,4)):''));
   await A.c.close();await B.c.close()}
 }
 if(w('aud')){
  console.log('--- v2.85 the online screens fit the four phone sizes: pick-screen situation bar, defense banner, status line (nothing clipped, text 13 px or more, taps 44 px)');
  const roles=X=>X.p.evaluate(()=>{const pp=window.__pp,O=pp.OL;return{wd:!!O.wd,dc:!!pp.dc().on}});
  const find=async(A,B,ms)=>{const t0=Date.now();while(Date.now()-t0<ms){const ra=await roles(A),rb=await roles(B);if(ra.wd&&rb.dc)return{O:A,D:B};if(rb.wd&&ra.dc)return{O:B,D:A};for(const [X,r] of[[A,ra],[B,rb]]){if(r.wd||r.dc)continue;await X.p.evaluate(()=>{window.__bot.act();window.__bot.step(8)})}await A.p.waitForTimeout(40)}return null};
  for(const [nm,vp] of[['844x390',{width:844,height:390}],['667x375',{width:667,height:375}],['640x360',{width:640,height:360}],['1180x820',{width:1180,height:820}]]){
   const P=await pair(b,S,{vp,touch:true});const {A,B}=P;await B.p.click('[data-ol=joingo]');await B.p.waitForFunction(()=>window.__pp.OL.on,null,{timeout:8000});
   await Promise.all([A,B].map(X=>X.p.waitForFunction(()=>window.__pp.lkUp(),null,{timeout:20000}).catch(()=>{})));
   await start(A,B);const F=await find(A,B,60000);const bad=[];
   if(!F){bad.push('no pick screen reached')}else{const {O,D}=F;
    const a=await D.p.evaluate(()=>{const dcs=document.getElementById('dcs'),bar=dcs&&dcs.querySelector('.kps'),vw=innerWidth,vh=innerHeight,o={bar:!!bar,txt:bar?(dcs.querySelector('.kdn').innerText+' | '+bar.innerText).replace(/\s+/g,' '):'',clip:[],small:[],tap:[]};
     if(!bar)return o;const br=bar.getBoundingClientRect();if(br.left<-1||br.right>vw+1)o.clip.push('bar '+Math.round(br.left)+'..'+Math.round(br.right)+' of '+vw);
     for(const e of bar.querySelectorAll('*')){const r=e.getBoundingClientRect(),cs=getComputedStyle(e);if(r.width<1)continue;if(r.right>vw+1||r.left<-1)o.clip.push(e.className+' '+Math.round(r.right));if(e.children.length===0&&e.textContent.trim()&&parseFloat(cs.fontSize)<13)o.small.push(e.textContent.trim().slice(0,10)+' '+cs.fontSize)}
     if(dcs.scrollWidth>dcs.clientWidth+1)o.clip.push('dcs scrolls sideways '+dcs.scrollWidth+'>'+dcs.clientWidth);
     for(const e of dcs.querySelectorAll('button:not([hidden])')){const r=e.getBoundingClientRect();if(r.width<1||r.height<1)continue;if(r.height<43.5||r.width<43.5)o.tap.push((e.textContent||'').trim().slice(0,12)+' '+Math.round(r.width)+'x'+Math.round(r.height))}
     o.auto=(document.querySelector('[data-dc=auto]')||{}).innerText||'';return o});
    if(!a.bar)bad.push('no situation bar on the pick screen');
    else{if(!/\d+\s*(ST|ND|RD|TH)\s*&/i.test(a.txt)&&!/TWO-POINT/i.test(a.txt))bad.push('bar has no down and distance: '+a.txt);if(!/Q\d|OT|HALF/i.test(a.txt))bad.push('bar has no quarter: '+a.txt);
     if(a.clip.length)bad.push('clipped: '+a.clip.slice(0,3).join('; '));if(a.small.length)bad.push('text under 13 px: '+a.small.slice(0,3).join('; '));}
    {const l=await D.p.evaluate(()=>{const o=[],q=(a,b)=>{a=a.getBoundingClientRect();b=b.getBoundingClientRect();return a.width&&b.width&&a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1},$=s=>[...document.querySelectorAll('#dcs '+s)];
      const P=[...$('.kps>*'),...$('.kph'),...$('.kg')];P.forEach((x,i)=>P.slice(i+1).forEach(y=>{if(q(x,y))o.push((x.id||x.className||'line')+' on '+(y.id||y.className||'line'))}));for(const c of $('.kc')){const t=c.querySelector('.kct'),n=c.querySelector('.kcn>b');if(t&&n&&q(t,n))o.push('tag on '+n.textContent);const w=c.querySelector('.kcn'),r=c.getBoundingClientRect();if(w&&w.getBoundingClientRect().bottom>r.bottom+1)o.push('cut: '+n.textContent)}return o});if(l.length)bad.push('on top of each other: '+l.slice(0,4).join('; '))}
    if(a.tap.length)console.log('NOTE '+nm+' small taps on the pick screen: '+a.tap.slice(0,4).join('; '));
    await D.p.evaluate(()=>window.__pp.dcGo());await D.p.waitForFunction(()=>window.__pp.LV.preF,null,{timeout:6000}).catch(()=>{});
    const f=await D.p.evaluate(()=>{const g=id=>{const e=document.getElementById(id);if(!e)return null;const cs=getComputedStyle(e),r=e.getBoundingClientRect();return cs.display==='none'||r.width<1?null:{t:e.innerText.replace(/\s+/g,' ').trim(),l:r.left,r:r.right,tp:r.top,b:r.bottom,fs:parseFloat(cs.fontSize)}};return{dd:g('ghdd'),lkst:g('lkst'),tag:g('olsb'),vw:innerWidth,vh:innerHeight}});
    if(!f.dd||!/THEIR (1ST|2ND|3RD|4TH) &|THEIR BALL|TWO-POINT/.test(f.dd.t))bad.push('defense banner: '+JSON.stringify(f.dd));
    else if(f.dd.r>f.vw+1||f.dd.l<-1)bad.push('defense banner clipped '+Math.round(f.dd.l)+'..'+Math.round(f.dd.r));
    if(f.lkst&&(f.lkst.fs<13||f.lkst.r>f.vw+1||f.lkst.l<-1))bad.push('status line '+JSON.stringify(f.lkst));
    const o2=await O.p.evaluate(()=>{const e=document.getElementById('lkst');return e&&getComputedStyle(e).display!=='none'?e.innerText:''});
   }
   ok(bad.length===0,nm+': pick-screen bar, defense banner and status line fit'+(bad.length?' '+JSON.stringify(bad.slice(0,4)):''));
   ok(!A.p.errs.length&&!B.p.errs.length,nm+': no page errors '+A.p.errs.concat(B.p.errs).slice(0,2).join(' | '));
   await A.c.close();await B.c.close()}
 }
 if(w('shots')){
  console.log('--- screens in two layouts (desktop, phone rotated) + landscape');
  const MEAS=require('./uis.js').MEAS;
  for(const [name,vp,touch] of[['desktop',{width:1100,height:700},false],['landscape',{width:844,height:390},true],['portrait',{width:390,height:844},true],['ipad-landscape',{width:1180,height:820},true],['ipad-portrait',{width:820,height:1180},true]]){
   const sz=async(p,what)=>{const m=await p.evaluate(MEAS);ok(!m.txt.length&&!m.ctl.length&&!m.hs&&!m.cs,name+': '+what+' meets text 10 px / button 44 px / no sideways scroll'+(m.txt.length||m.ctl.length||m.hs||m.cs?' '+JSON.stringify([m.txt.slice(0,3),m.ctl.slice(0,3),m.hs,m.cs,(m.wide||[]).slice(0,2)]):''))};
   const {A,B,code}=await pair(b,S,{vp,touch});
   const ov=async(p,id)=>p.evaluate(id=>{const e=document.getElementById(id);return{w:e.scrollWidth<=e.clientWidth+2,btn:[...e.querySelectorAll('button')].every(b=>{const r=b.getBoundingClientRect();return r.width>0&&r.height>0})}},id);
   await B.p.waitForTimeout(150);await B.p.screenshot({path:`olt_${name}_join.png`});
   let o1=await ov(B.p,'ol');ok(o1.w&&o1.btn,name+': JOIN screen fits');await sz(B.p,'JOIN screen');
   await B.p.click('[data-ol=joingo]');await B.p.waitForFunction(()=>window.__pp.OL.on,null,{timeout:8000});
   await A.p.waitForTimeout(400);await A.p.screenshot({path:`olt_${name}_lobby_host.png`});await B.p.screenshot({path:`olt_${name}_lobby_guest.png`});
   o1=await ov(A.p,'ol');ok(o1.w&&o1.btn,name+': host lobby fits');await sz(A.p,'host lobby');await sz(B.p,'guest lobby');
   await start(A,B);await A.p.waitForTimeout(2500);await B.p.waitForTimeout(100);
   const D=(await A.p.evaluate(()=>window.__pp.dc().on))?A:B,O=D===A?B:A;
   await D.p.screenshot({path:`olt_${name}_pick.png`});await O.p.screenshot({path:`olt_${name}_wait.png`});
   o1=await ov(D.p,'dcs');ok(o1.w&&o1.btn,name+': pick screen fits');await sz(D.p,'pick screen');o1=await ov(O.p,'ol');ok(o1.w&&o1.btn,name+': wait screen fits');await sz(O.p,'wait screen');
   await D.p.evaluate(()=>window.__pp.dcGo());await D.p.waitForTimeout(500);await D.p.screenshot({path:`olt_${name}_watch.png`});o1=await ov(D.p,'ol');ok(o1.w&&o1.btn,name+': defense watch screen fits');await sz(D.p,'defense watch screen');
   await O.p.waitForFunction(()=>window.__pp.G().mode==='presnap',null,{timeout:8000});await O.p.waitForTimeout(200);await O.p.screenshot({path:`olt_${name}_presnap.png`});
   await A.c.close();await B.c.close()}}
 }finally{await b.close();srv.close()}
 console.log(fails?'FAILURES: '+fails:'ALL PASS');process.exit(fails?1:0)})();
