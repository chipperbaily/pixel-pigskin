/* v2.75 check (Nov 30, 2026): four things the owner hit on a phone signed in to an account.
   1 SAVE TO MY ACCOUNT: the screen always ends on the league (also when the phone has no room for its own copy), and the three steps show.
   2 DELETE LEAGUE on an account league also takes it out of the account list; REMOVE on a league that exists only in the account does the same.
   3 a uniform picked on the face-off sheet is kept (a league on this phone: after the league is loaded again; an account league: a forced pull no longer wipes it).
   Run: sh lkrun.sh v275.js   (jsdom + HQ's fake Firestore with the hq09 rules) */
const H=require('./lk/lkh.js'),{check,summary,GOOGLE_A}=H;
const INDEX=process.env.PP_INDEX||'/home/claude/pp/index.html';
async function device(world,label){
 const env=H.make({index:INDEX}),pp=env.pp,sdk=world.F.makeSdk(world.store,{google:GOOGLE_A});sdk.setGoogleUser(GOOGLE_A);await sdk.F.signInWithPopup();
 const app=sdk.A.initializeApp({},label),db=sdk.X.getFirestore(app),ad=pp.LNC.makeSdkAdapter(sdk.X,db),uid=sdk.currentUser().uid;
 pp.LN.test={ad:ad,uid:uid,email:GOOGLE_A.email};return{env,pp,ad,uid,doc:env.w.document}}
const txt=d=>{const b=d.getElementById('mbody');return b?b.textContent.replace(/\s+/g,' '):''};
(async()=>{
 /* 1. SAVE TO MY ACCOUNT, room on the phone */
 {const world=await H.newWorld();world.store.rules='hq09';const A=await device(world,'A'),pp=A.pp;
  pp.openMenu();pp.HOME.tab='new';pp.renderHome();const L=pp.stdDraft('PIXEL LEAGUE','NFL');pp.styGive(L._std.teams);pp.HOME.pick=2;
  const seen=[];const orig=pp.HOME;
  const r=await pp.hmStartCloud(L);
  check('1: the league is made in the account and opened (screen '+pp.UI.scr+')',!!r&&pp.UI.scr==='hub'&&!pp.HOME.saving);
  check('1: this phone has its own copy and the league is in the list as a colored card',pp.rdIdx().length===1&&!!pp.loadSlot(pp.rdIdx()[0].id));
  pp.openMenu();pp.HOME.tab='lg';pp.renderHome();const h=A.doc.getElementById('mbody').innerHTML;
  check('1: MY LEAGUES shows the new league as a team-color card (class mlgp, no plain account row)',/class="mlgp"/.test(h)&&!/data-ac="open"/.test(h));
 }
 /* 1b. SAVE TO MY ACCOUNT, no room on the phone: the old build stayed on the form with SAVING... */
 {const world=await H.newWorld();world.store.rules='hq09';const A=await device(world,'A'),pp=A.pp,ls=A.env.w.localStorage;
  try{const c='x'.repeat(100000);for(let i=0;i<200;i++)ls.setItem('junk'+i,c)}catch(e){}try{const c='x'.repeat(1000);for(let i=0;i<5000;i++)ls.setItem('jk'+i,c)}catch(e){}
  pp.openMenu();pp.HOME.tab='new';pp.renderHome();const L=pp.stdDraft('PIXEL LEAGUE','NFL');pp.styGive(L._std.teams);pp.HOME.pick=2;
  const r=await pp.hmStartCloud(L);
  check('1b: no room for a copy: the league still opens from memory (screen '+pp.UI.scr+', saving '+pp.HOME.saving+')',!!r&&pp.UI.scr==='hub'&&!pp.HOME.saving&&!!pp.S()&&!!pp.S().lnk);
 }
 /* 2. delete */
 {const world=await H.newWorld();world.store.rules='hq09';const A=await device(world,'A'),pp=A.pp,P=pp.LNC.PATH;
  const L=pp.stdDraft('MINE','NFL');pp.styGive(L._std.teams);pp.HOME.pick=2;const s=await pp.hmStartCloud(L);const code=pp.S().lnk.code,lg=pp.S().lnk.lg;
  pp.openSet();pp.hsSetTab('lg');A.doc.querySelector('#gset [data-stp="s:lg"]').click();await new Promise(r=>setTimeout(r,20));
  const b=()=>A.doc.querySelector('#gset [data-hs=del]');
  check('2: the delete confirmation says it also leaves the account',(b().click(),/Its code stops working/.test(A.doc.getElementById('qbox').textContent)));
  A.doc.querySelector('#qbox [data-qbx="1"]').click();await new Promise(r=>setTimeout(r,400));
  check('2: DELETE LEAGUE: gone from this phone',pp.rdIdx().length===0);
  const cg=await A.ad.get(P.code(code));
  check('2: DELETE LEAGUE: the code document in the account is gone',!cg.exists);
  await pp.acLoadList(true);
  check('2: the account list no longer has it ('+(pp.ACC.list||[]).length+' left)',(pp.ACC.list||[]).length===0);
  pp.openMenu();const t=txt(A.doc);check('2: MY LEAGUES does not bring it back as IN YOUR ACCOUNT',!/IN YOUR ACCOUNT - CODE/i.test(t));
 }
 /* 2b. a league that exists only in the account: REMOVE */
 {const world=await H.newWorld();world.store.rules='hq09';const A=await device(world,'A'),pp=A.pp,P=pp.LNC.PATH;
  const L=pp.stdDraft('ORPHAN','NFL');pp.styGive(L._std.teams);pp.HOME.pick=2;await pp.hmStartCloud(L);const code=pp.S().lnk.code,id=pp.S().id;
  pp.delSlot(id);pp.S=pp.S;   /* this phone forgets it, the account still has it */
  pp.ACC.list=null;pp.ACC.listAt=0;await pp.acLoadList(true);pp.openMenu();pp.HOME.tab='lg';pp.renderHome();
  const rm=()=>A.doc.querySelector('#mbody [data-mlg^="rm:"]');
  check('2b: a league only in the account has OPEN and REMOVE',!!rm()&&!!A.doc.querySelector('#mbody [data-ac=open]'));
  rm().click();check('2b: it asks first',/Remove/.test(A.doc.getElementById('qbox').textContent));
  A.doc.querySelector('#qbox [data-qbx="1"]').click();await new Promise(r=>setTimeout(r,500));
  const cg=await A.ad.get(P.code(code));check('2b: REMOVE deletes the code document',!cg.exists);
  check('2b: and the row is gone',!A.doc.querySelector('#mbody [data-mlg^="rm:"]'));
 }
 /* 3. uniforms */
 {const env=H.make({index:INDEX}),pp=env.pp;
  const L=pp.stdDraft('UNI','NFL');pp.styGive(L._std.teams);pp.stdNew(L,2);pp.saveNow();
  const me=()=>pp.S().lg.teams[pp.S().lg.me];pp.foDressT(me(),false);
  pp.foSetSel({kind:'lg',t:me(),away:false},(s,wd)=>{s.jersey=1;s.helmet=0;s.pants=1;s.socks=0});pp.saveNow();
  const re=pp.loadSlot(pp.S().id),t2=re.lg.teams[re.lg.me];
  check('3: a league on this phone: the mixed uniform is still there after the league is loaded again ('+JSON.stringify(t2.wd&&t2.wd.sel)+')',!!t2.wd&&t2.wd.sel.jersey===1&&t2.wd.sel.pants===1&&t2.wd.sel.helmet===0);
  pp.foPlay();check('3: and the game uses it',pp.S().uni.jersey.main===pp.lgUni(me()).jersey.main);
 }
 {const world=await H.newWorld();world.store.rules='hq09';const A=await device(world,'A'),pp=A.pp,P=pp.LNC.PATH;
  const L=pp.stdDraft('UNI2','NFL');pp.styGive(L._std.teams);pp.HOME.pick=2;await pp.hmStartCloud(L);
  const me=()=>pp.S().lg.teams[pp.S().lg.me];pp.foDressT(me(),false);
  pp.foSetSel({kind:'lg',t:me(),away:false},(s,wd)=>{s.jersey=1;s.helmet=0;s.pants=1;s.socks=0});
  await pp.lnFlush({force:true});
  check('3: an account league: a forced pull right after the pick keeps it ('+JSON.stringify(me().wd&&me().wd.sel)+')',!!me().wd&&me().wd.sel.jersey===1&&me().wd.sel.pants===1);
  const td=(await A.ad.get(P.team(pp.S().lnk.lg,pp.S().lnk.idx))).data;
  check('3: and it is in my team document in the account',!!(td.lo&&td.lo.wd&&td.lo.wd.sel&&td.lo.wd.sel.jersey===1));
 }
 /* 4. whose leagues */
 {const world=await H.newWorld();world.store.rules='hq09';const A=await device(world,'A'),pp=A.pp,T=pp.LN.test;
  T.email=null;   /* signed out: two leagues made on the phone */
  for(const n of['ONE','TWO']){const L=pp.stdDraft(n,'NFL');pp.styGive(L._std.teams);pp.stdNew(L,1);pp.saveNow()}
  check('4: signed out: both leagues show ('+pp.rdVis().length+')',pp.rdVis().length===2);
  T.email='first@example.com';pp.acAdopt(T.email);check('4: the index holds no e-mail address',!JSON.stringify(pp.rdIdx()).includes('@')&&!A.env.w.localStorage.getItem('pixelPigskin.owners').includes('@'));
  check('4: the FIRST account on the phone adopts the leagues that are there ('+pp.rdVis().length+')',pp.rdVis().length===2);
  T.email='henry@example.com';pp.acAdopt(T.email);
  check('4: a NEW account does not get them ('+pp.rdVis().length+' shown, '+pp.rdIdx().length+' still on the phone)',pp.rdVis().length===0&&pp.rdIdx().length===2);
  pp.openMenu();pp.HOME.tab='lg';pp.renderHome();const t0=txt(A.doc);check('4: its MY LEAGUES says there are none yet',/No leagues yet/i.test(t0)&&!/ONE|TWO/.test(t0));
  const L=pp.stdDraft('HENRYS','NFL');pp.styGive(L._std.teams);pp.stdNew(L,3);pp.saveNow();
  check('4: a league made by the new account shows for it and only it ('+pp.rdVis().map(e=>e.name).join()+')',pp.rdVis().length===1&&pp.rdVis()[0].name==='HENRYS');
  T.email='first@example.com';check('4: back on the first account: its two leagues, not Henry\'s ('+pp.rdVis().map(e=>e.name).join()+')',pp.rdVis().length===2&&!pp.rdVis().some(e=>e.name==='HENRYS'));
  T.email=null;check('4: signed out: everything on the phone shows again ('+pp.rdVis().length+')',pp.rdVis().length===3);
  const si=pp.saveInfo();check('4: REPORT storage: cached copies and total space are counted ('+si.copies+' copies, '+si.totalChars+' characters)',si.copies>=3&&si.totalChars>si.copyChars&&si.keys>0);
 }
 summary();process.exit(0)})().catch(e=>{console.log('ERR',e.stack);process.exit(1)});
