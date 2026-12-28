const PPV=require('./ver.js');
/* v2.82 suite (Dec 1, 2026): SEND REPORT (SEND TO ME), LOCK ZOOM, a held swipe is a row of short swipes, a linked result keeps up to 80 points, COPY TEAMS on NEW LEAGUE.
   1 labels (SEND REPORT, no REPORT A PROBLEM)   2 SEND TO ME: the document, once, signed out / not Google / refused / online   3 LOCK ZOOM: meta, key, gestures, wheel, pinch, DEVICE row
   4 swipe pulses (runnerStep)   5 linked result 70-60, 95-10 (80-10), a level 60-60 stays level; the cloud takes 80   6 COPY TEAMS: pick, tick, select all, copy in order, room left, reroll starts over
   Run: sh lkrun.sh v282.js   (jsdom + HQ's in-memory Firestore with the reports rule and the 80-point cap) */
const H=require('./lk/lkh.js'),{check,summary,GOOGLE_A,sleep}=H;const fs=require('fs');
const INDEX=process.env.PP_INDEX||'/home/claude/pp/index.html';
const src=fs.readFileSync(INDEX,'utf8');
check('0: APP_VERSION 2.82',PPV.ver('2.82').test(src));check('0: sw.js pp-v52',PPV.sw('52').test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')));

async function device(world,label,user){
 const env=H.make({index:INDEX}),pp=env.pp;env.w.__TITLE=true;
 if(user){const sdk=world.F.makeSdk(world.store,{google:user});sdk.setGoogleUser(user);await sdk.F.signInWithPopup();
  const app=sdk.A.initializeApp({},label),db=sdk.X.getFirestore(app),ad=pp.LNC.makeSdkAdapter(sdk.X,db),uid=sdk.currentUser().uid;
  pp.LN.test={ad,uid,email:user.email};return{env,pp,w:env.w,ad,uid,doc:env.w.document}}
 return{env,pp,w:env.w,doc:env.w.document}}
const $=(d,id)=>d.doc.getElementById(id);
async function send(d,words){const i=$(d,'rpin');i.value=words;i.dispatchEvent(new d.w.Event('input',{bubbles:true}));$(d,'rpsd').click();for(let k=0;k<60&&d.pp.RP.busy;k++)await sleep(20);await sleep(30);return $(d,'rpm').textContent}
const reports=(world,uid)=>[...world.store.docs.keys()].filter(k=>/^adminReports\/[^/]+$/.test(k));  /* v2.95: the report goes to adminReports/{id} (see v295.js) */

(async()=>{
 /* ---------- 1. labels ---------- */
 check('1: the SETTINGS > DEVICE button says SEND REPORT',src.includes('data-rp="open">SEND REPORT</button>')&&!src.includes('data-rp="open">REPORT A PROBLEM'));
 check('1: the panel title is SEND REPORT',src.includes('<h1 class="mh">SEND REPORT</h1>')&&!src.includes('<h1 class="mh">REPORT A PROBLEM</h1>'));
 check('1: the HELP card names SEND REPORT',src.includes('SETTINGS, DEVICE, SEND REPORT.')&&!src.includes('SETTINGS, DEVICE, REPORT A PROBLEM.'));

 /* ---------- 2. SEND TO ME ---------- */
 const world=await H.newWorld(),A=await device(world,'A',GOOGLE_A);
 A.pp.rpOpen();
 const btns=[...A.doc.querySelectorAll('#rp .row button')].map(b=>b.dataset.rp);
 check('2: the panel has SEND TO ME, COPY REPORT, SHARE, CLOSE in that order',btns.join()==='send,copy,share,close',btns.join());
 check('2: the first button says SEND TO ADMIN (v2.95)',$(A,'rpsd').textContent==='SEND TO ADMIN');
 check('2: the title in the panel is SEND REPORT',A.doc.querySelector('#rp h1').textContent==='SEND REPORT');
 let m=await send(A,'The kicker froze on the 3rd play');
 let ks=reports(world,A.uid);
 check('2: one document was written under adminReports/',ks.length===1,ks.join());
 const d1=ks.length?world.store.docs.get(ks[0]).data:{};
 check('2: the document has txt, t, v, by, from and nothing else',Object.keys(d1).sort().join()==='by,from,t,txt,v',Object.keys(d1).join());
 check('2: the text is the report the panel shows',typeof d1.txt==='string'&&d1.txt.startsWith('PIXEL PIGSKIN PROBLEM REPORT')&&d1.txt.includes('WHAT HAPPENED: The kicker froze on the 3rd play')&&/VERSION: V(2\.(8[23456789]|9\d)|3\.\d\d)/.test(d1.txt));
 check('2: the version field is the app version and the time is now',/^(2\.(8[23456789]|9\d)|3\.\d\d)$/.test(d1.v)&&Math.abs(Date.now()-d1.t)<60000);
 check('2: the text is at most 20000 characters and holds no uid or e-mail',d1.txt&&d1.txt.length<=20000&&!d1.txt.includes(A.uid)&&!/example\.com/.test(d1.txt),d1.txt&&d1.txt.length);
 check('2: the id looks like r + letters and digits',/^adminReports\/r[a-z0-9]{10,20}$/.test(ks[0]||''),ks[0]);
 check('2: the screen says SENT',/SENT/i.test(m),m);
 m=await send(A,'The kicker froze on the 3rd play');
 check('2: the same words are not sent twice',reports(world,A.uid).length===1&&/ALREADY SENT/i.test(m),m);
 m=await send(A,'It froze again on the 4th play');
 check('2: other words make a second document',reports(world,A.uid).length===2&&/SENT/i.test(m),m);
 check('2: the button works again afterwards',!$(A,'rpsd').disabled&&!A.pp.RP.busy);
 /* not signed in with Google */
 A.pp.LN.test={ad:A.ad,uid:A.uid,email:null};
 m=await send(A,'anonymous try');
 check('2: a phone not signed in with Google says so and writes nothing',/SIGN IN WITH GOOGLE/i.test(m)&&reports(world,A.uid).length===2,m);
 /* the cloud refuses */
 A.pp.LN.test={ad:{...A.ad,set:()=>Promise.reject({code:'permission-denied'})},uid:A.uid,email:GOOGLE_A.email};
 m=await send(A,'refused try');
 check('2: a refusal says the rules may not be published and leaves COPY REPORT',/REFUSED/i.test(m)&&/COPY REPORT/i.test(m)&&!$(A,'rpsd').disabled,m);
 /* offline */
 A.pp.LN.test={ad:{...A.ad,set:()=>Promise.reject({cgKind:'net'})},uid:A.uid,email:GOOGLE_A.email};
 m=await send(A,'offline try');
 check('2: offline says NO CONNECTION',/NO CONNECTION|DID NOT ANSWER/i.test(m),m);
 /* a phone with no cloud at all (not the game\'s own address) */
 const B=await device(world,'B',null);B.pp.rpOpen();m=await send(B,'no cloud');
 check('2: a phone with no connection writes nothing and says why',reports(world,A.uid).length===2&&/NO CONNECTION|DID NOT ANSWER|COULD NOT SEND/i.test(m),m);
 /* the fake rules themselves: another account, update and read are refused */
 {const sdkB=world.F.makeSdk(world.store,{google:{uid:'uidBobBBBBBBBBBBBBBB2',email:'bob@example.com',displayName:'Bob'}});sdkB.setGoogleUser({uid:'uidBobBBBBBBBBBBBBBB2',email:'bob@example.com',displayName:'Bob'});await sdkB.F.signInWithPopup();
  const adB=A.pp.LNC.makeSdkAdapter(sdkB.X,sdkB.X.getFirestore(sdkB.A.initializeApp({},'Bob')));let denied=0;
  try{await adB.set('adminReports/rmjx3k9a1abcde',{txt:'x',t:Date.now(),v:'2.82',by:'ab',from:'someone@else.com'})}catch(e){denied++}
  try{await A.ad.update(ks[0],{txt:'changed'})}catch(e){denied++}
  try{await A.ad.get(ks[0])}catch(e){denied++}
  check('2: another account cannot write, and the owner cannot update or read a report from a phone',denied===3,denied)}

 /* ---------- 3. LOCK ZOOM ---------- */
 {const Z=H.make({index:INDEX}),zp=Z.pp,zd=Z.w.document,meta=()=>zd.querySelector('meta[name=viewport]').getAttribute('content');
  check('3: the default is OFF and the viewport allows zoom',zp.zlOn()===false&&!/user-scalable|maximum-scale/.test(meta()),meta());
  const gs=(on)=>{const e=new Z.w.Event('gesturestart',{bubbles:true,cancelable:true});zd.body.dispatchEvent(e);return e.defaultPrevented};
  const wh=()=>{const e=new Z.w.Event('wheel',{bubbles:true,cancelable:true});e.ctrlKey=true;zd.body.dispatchEvent(e);return e.defaultPrevented};
  const pinch=(n,sc)=>{const e=new Z.w.Event('touchmove',{bubbles:true,cancelable:true});e.touches=new Array(n).fill({});e.scale=sc;zd.body.dispatchEvent(e);return e.defaultPrevented};
  check('3: OFF: a gesture, ctrl + wheel and a pinch are left alone',!gs()&&!wh()&&!pinch(2,1.5));
  zp.zlSet(true);
  check('3: ON: the viewport gets maximum-scale=1 and user-scalable=no',/maximum-scale=1/.test(meta())&&/user-scalable=no/.test(meta())&&/width=device-width/.test(meta()),meta());
  check('3: ON: saved on this device only (pixelPigskin.zoomlock = {v:1,on:1})',Z.w.localStorage.getItem('pixelPigskin.zoomlock')==='{"v":1,"on":1}');
  check('3: ON: a gesture, ctrl + wheel and a pinch are cancelled',gs()&&wh()&&pinch(2,1.5));
  check('3: ON: one finger, two fingers with no scale change, and a scale of 1 are not touched',!pinch(1,1.5)&&!pinch(2,1)&&!pinch(2,undefined));
  zp.zlSet(false);
  check('3: OFF again: the viewport is back and nothing is cancelled',!/user-scalable|maximum-scale/.test(meta())&&!gs()&&!wh()&&!pinch(2,1.5),meta());
  const Z2=H.make({index:INDEX,pre:w=>w.localStorage.setItem('pixelPigskin.zoomlock','{"v":1,"on":1}')});
  check('3: a phone that saved ON starts locked',Z2.pp.zlOn()===true&&/user-scalable=no/.test(Z2.w.document.querySelector('meta[name=viewport]').getAttribute('content')));
  const Z3=H.make({index:INDEX,pre:w=>w.localStorage.setItem('pixelPigskin.zoomlock','garbage')});
  check('3: an unreadable value means OFF',Z3.pp.zlOn()===false);
  /* the DEVICE row */
  zp.HS.set='dev';zp.openSet();const row=zd.querySelector('#gset .zlw');
  check('3: SETTINGS > DEVICE has a LOCK ZOOM row with OFF and ON',!!row&&/LOCK ZOOM/i.test(row.textContent)&&row.querySelectorAll('[data-zl]').length===2,row&&row.textContent);
  if(row){row.querySelector('[data-zl="1"]').click();check('3: tapping ON locks it and the row shows it',zp.zlOn()&&zd.querySelector('#gset .zlw [data-zl="1"]').getAttribute('aria-pressed')==='true');
   zd.querySelector('#gset .zlw [data-zl="0"]').click();check('3: tapping OFF unlocks it',!zp.zlOn()&&zd.querySelector('#gset .zlw [data-zl="0"]').getAttribute('aria-pressed')==='true')}
  check('3: the device key is not in a save or in the report',!/zoomlock/i.test(zp.buildReport('')))}

 /* ---------- 4. swipe pulses ---------- */
 {const Y=H.make({index:INDEX}),yp=Y.pp,ctrl=yp.ctrl();
  const run=(swp,sv,secs,dt)=>{Object.assign(ctrl,{dir:0,ptr:true,swp,sv,swg:0,swt:0});const r={x:0,y:20,vx:0,vy:0,spd:8},path=[];const n=Math.round(secs/dt);for(let i=0;i<n;i++){yp.runnerStep(dt,r);path.push(r.y)}return{r,path}};
  const full=run(0,1,3,.01),fing=run(1,1,3,.01);
  const tf=full.r.y-20,tg=fing.r.y-20,ratio=tg/tf;
  check('4: the brain/keys path (no finger flag) keeps its full sideways speed',tf>40,tf.toFixed(1));
  check('4: a held finger now moves about half as far in 3 seconds ('+ratio.toFixed(2)+' of the old distance)',ratio>.3&&ratio<.65,ratio);
  const first=fing.path[9]-20;check('4: the first swipe answers at once (moved within 0.1 s)',first>.5,first);
  let still=0,moving=0;for(let i=1;i<fing.path.length;i++){const v=(fing.path[i]-fing.path[i-1])/.01;if(v<4)still++;else if(v>9)moving++}
  check('4: the held swipe has gaps (a row of swipes), not one long move',still>40&&moving>40,still+' still, '+moving+' moving');
  const rev=run(1,-1,.2,.01);check('4: swiping the other way works the same (up)',rev.r.y<20-.5,rev.r.y);
  /* releasing: ptr false clears the flag, so the next brain steer is not gated */
  Object.assign(ctrl,{ptr:false,swp:1,sv:0});yp.runnerStep(.01,{x:0,y:20,vx:0,vy:0,spd:8});
  check('4: with no finger down the flag is cleared',ctrl.swp===0&&ctrl.swg===0);
  const keys=(()=>{Object.assign(ctrl,{dir:1,ptr:false,swp:0,sv:0});const r={x:0,y:20,vx:0,vy:0,spd:8};for(let i=0;i<300;i++)yp.runnerStep(.01,r);ctrl.dir=0;return r.y-20})();
  check('4: the arrow keys are not changed',keys>20,keys);
  Object.assign(ctrl,{dir:0,ptr:false,swp:0,sv:0})}

 /* ---------- 5. a linked result keeps up to 80 points ---------- */
 {const cm=await H.commissioner(world,'BIG SCORES',777),f=await H.friend(world,'big');await f.join(cm.code,0,'F0');await f.pp.lnPull();
  const play=async(mp,op)=>{await f.pp.lnPlayGo();if(!f.pp.G())return false;const G=f.pp.G();G.me=mp;G.op=op;f.pp.endGame();await sleep(5);return true};
  const q=()=>f.S().lnk.queue.find(x=>x.k==='sub');
  check('5: 70-60 is queued as played (it was cut to 56 before)',await play(70,60)&&q()&&q().pa===70&&q().pb===60,q()&&[q().pa,q().pb]);
  check('5: 95-10 is queued as 80-10 (the cap is 80)',await play(95,10)&&q().pa===80&&q().pb===10,q()&&[q().pa,q().pb]);
  check('5: 95-90 stays a win for the higher score (80-79)',await play(95,90)&&q().pa===80&&q().pb===79,q()&&[q().pa,q().pb]);
  check('5: a level game is queued as a tie (60-60)',await play(60,60)&&q().pa===60&&q().pb===60,q()&&[q().pa,q().pb]);
  check('5: the queued row passes the saved-queue check (0 to 80)',await play(80,3)&&q().pa===80);
  await f.pp.lnFlush({retry:true});await f.pp.lnFlush({retry:true});
  const c=f.pp.lnCur();const sd=await cm.ad.get(cm.C.PATH.sub(cm.lg,c.season,c.wkNo,f.S().stm));
  check('5: the cloud received 80-3 (the rule accepts 0 to 80)',sd.exists&&sd.data.pa===80&&sd.data.pb===3,sd.exists&&sd.data);
  check('5: no failed result in the queue',!(f.S().lnk.queue||[]).some(x=>x.k==='sub'&&x.st==='fail'));
  /* an old phone that still cut at 56 is still accepted (56 is below the new cap) */
  let tooBig=false;try{await cm.ad.set(cm.C.PATH.sub(cm.lg,c.season,c.wkNo,f.S().stm),{a:0,b:1,pa:81,pb:3,uid:f.uid,t:Date.now(),gi:0})}catch(e){tooBig=true}
  check('5: 81 is still refused by the rule',tooBig)}

 /* ---------- 6. COPY TEAMS ---------- */
 {const T=H.make({index:INDEX}),tp=T.pp,td=T.w.document,$$=s=>td.querySelector(s);
  tp.openMenu();tp.HOME.lk='8';tp.HOME.tab='new';tp.renderHome();
  check('6: with no saved league the list says so',(()=>{$$('[data-act2=cty]').click();return/NO SAVED LEAGUES/i.test($$('#ctpn').textContent)})());
  $$('[data-ctx]').click();check('6: CLOSE hides the panel',$$('#ctpn').textContent.trim()==='');
  /* a source league: 8 teams, and a second, so the list has two */
  tp.HOME.nm='SOURCE ONE';tp.hmStart();const s1=tp.S(),id1=s1.id,names1=s1.lg.teams.map(t=>t.name),cols1=s1.lg.teams.map(t=>t.col.c+t.col.d);
  tp.openMenu();tp.HOME.lk='8';tp.HOME.tab='new';tp.renderHome();tp.HOME.nm='SOURCE TWO';tp.hmStart();const s2=tp.S(),id2=s2.id,names2=s2.lg.teams.map(t=>t.name);
  tp.openMenu();tp.HOME.lk='8';tp.HOME.tab='new';tp.renderHome();tp.HOME.nm='NEWBIE';
  const draft=tp.hmDraft(),dn0=draft.teams.map(t=>t.name);
  check('6: the NEW LEAGUE screen has a COPY TEAMS button',!!$$('[data-act2=cty]')&&/COPY TEAMS/i.test($$('[data-act2=cty]').textContent)&&$$('[data-act2=cty]').getAttribute('aria-expanded')==='false');
  $$('[data-act2=cty]').click();
  const lb=[...td.querySelectorAll('#ctpn [data-ctl]')];
  check('6: both saved leagues are listed',lb.length===2&&lb.some(b=>b.dataset.ctl===id1)&&lb.some(b=>b.dataset.ctl===id2),lb.map(b=>b.textContent));
  check('6: the copy button is off until something is ticked',$$('[data-ctc]').disabled);
  $$('#ctpn [data-ctl="'+id1+'"]').click();
  const tb=()=>[...td.querySelectorAll('#ctpn [data-ctt]')];
  check('6: the 8 teams of that league are listed with their names',tb().length===8&&tb().every((b,i)=>b.textContent.trim()===names1[i]),tb().map(b=>b.textContent));
  tb()[2].click();tb()[4].click();tb()[5].click();
  check('6: ticking marks them and the button counts them (COPY 3 TEAMS)',[2,4,5].every(i=>tb()[i].getAttribute('aria-pressed')==='true')&&/COPY 3 TEAMS/i.test($$('[data-ctc]').textContent)&&!$$('[data-ctc]').disabled,$$('[data-ctc]').textContent);
  tb()[4].click();check('6: ticking again unticks (COPY 2 TEAMS)',/COPY 2 TEAMS/i.test($$('[data-ctc]').textContent));tb()[4].click();
  const scroll0=td.querySelector('#menu').scrollTop;
  $$('[data-ctc]').click();
  const dr=tp.hmDraft();
  check('6: the copied teams fill the first three teams in order (names)',dr.teams[0].name===names1[2]&&dr.teams[1].name===names1[4]&&dr.teams[2].name===names1[5]&&dr.teams[3].name===dn0[3],dr.teams.slice(0,4).map(t=>t.name));
  check('6: and their colors',[2,4,5].every((si,k)=>dr.teams[k].col.c+dr.teams[k].col.d===cols1[si]));
  check('6: the league record (the Standard league) has the same names',!dr._std||[2,4,5].every((si,k)=>dr._std.teams[k].nm===names1[si].slice(0,15)));
  check('6: the team buttons show the new names without leaving the screen',[...td.querySelectorAll('#mbody .tg .tb[data-pick]')].slice(0,3).map(b=>(b.querySelector('.tbn')||b).textContent.trim()).join('|')===[2,4,5].map(i=>names1[i]).join('|'));
  check('6: the message says 3 teams were copied and nothing is ticked any more',/3 TEAMS COPIED/i.test($$('#ctpn').textContent)&&tb().every(b=>b.getAttribute('aria-pressed')==='false'));
  check('6: the page did not jump',td.querySelector('#menu').scrollTop===scroll0);
  /* a second league, SELECT ALL: only 5 fit */
  $$('#ctpn [data-ctl="'+id2+'"]').click();$$('[data-cta="all"]').click();
  check('6: SELECT ALL ticks every team of that league',tb().length===8&&tb().every(b=>b.getAttribute('aria-pressed')==='true')&&/COPY 8 TEAMS/i.test($$('[data-ctc]').textContent));
  $$('[data-cta="none"]').click();check('6: CLEAR unticks them all',tb().every(b=>b.getAttribute('aria-pressed')==='false')&&$$('[data-ctc]').disabled);
  $$('[data-cta="all"]').click();$$('[data-ctc]').click();
  const d2=tp.hmDraft();
  check('6: the next copy carries on after the first three (teams 4 to 8 are the first five of league two)',[0,1,2,3,4].every(k=>d2.teams[3+k].name===names2[k]),d2.teams.slice(3).map(t=>t.name));
  check('6: the three before are untouched',d2.teams[0].name===names1[2]&&d2.teams[2].name===names1[5]);
  check('6: it says 3 were left out for lack of room, and the button says NO ROOM LEFT',/3 LEFT OUT/i.test($$('#ctpn').textContent)&&/NO ROOM LEFT/i.test($$('[data-ctc]').textContent)&&$$('[data-ctc]').disabled);
  check('6: your own team pick is still a valid team',tp.HOME.pick>=0&&tp.HOME.pick<d2.teams.length);
  /* start the league: the copied names are in the saved league */
  tp.hmStart();const ns=tp.S();
  check('6: START LEAGUE keeps the copied teams in the saved league',ns.lg.teams[0].name===names1[2]&&ns.lg.teams[7].name===names2[4]&&ns.name!=null,ns.lg.teams.map(t=>t.name));
  check('6: the source leagues are unchanged',tp.loadSlot(id1).lg.teams.map(t=>t.name).join()===names1.join()&&tp.loadSlot(id2).lg.teams.map(t=>t.name).join()===names2.join());
  /* NEW RANDOM starts over */
  tp.openMenu();tp.HOME.lk='8';tp.HOME.tab='new';tp.renderHome();$$('[data-act2=cty]').click();$$('#ctpn [data-ctl="'+id1+'"]').click();tb()[0].click();$$('[data-ctc]').click();
  const before=tp.hmDraft();check('6: a fresh draft copies from its first team again',before.teams[0].name===names1[0]);
  $$('[data-act2=reroll]').click();$$('[data-act2=cty]').click();$$('[data-act2=cty]').click();$$('#ctpn [data-ctl="'+id1+'"]').click();tb()[1].click();$$('[data-ctc]').click();
  check('6: after NEW RANDOM TEAMS the copy starts at team 1 again',tp.hmDraft().teams[0].name===names1[1]&&tp.hmDraft()!==before)}
 process.exit(summary('v282')?0:1)})().catch(e=>{console.log('FAIL crashed: '+(e&&e.stack||e));process.exit(1)});
