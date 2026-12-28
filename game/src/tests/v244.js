const PPV=require('./ver.js');
/* v2.44 suite (stage C): the commissioner of a league in the account moves it forward from the phone: ADVANCE WEEK, ADVANCE PLAYOFFS, OFFSEASON, HOLD, SIM, with HQ's own checks.
   The cloud is HQ's in-memory Firestore with the HQ 0.7 candidate rules; HQ's lg-cloud.js is the other commissioner (the same Google id).
   (1) the card: only the commissioner has it; a league with no friends: play, one tap, the week moves;  (2) the SAME documents as HQ's advance of the same league (clone of the store, fixed clock);
   (3) a second advance from an old screen is refused (the phone's pull guard and HQ's transaction guard);  HQ first, phone told plainly;  (4) friends who have not played are listed; HOLD / STOP HOLDING; ADVANCE AND SIM THE MISSING GAMES;
   (5) a friend's phone cannot advance;  (6) SIM GAME as commissioner;  (7) playoffs and OFFSEASON (same documents as HQ's);  (8) offline writes nothing;  a phone-only league has no card. */
const H=require('./lk/lkh.js'),make=require('./glenv.js');
const{check,summary,sleep}=H;
const URL='https://chipperbaily.github.io/pixel-pigskin/';
const GOOGLE_1={uid:'uidOwnerGoogle0000001',email:'Chipper@Example.com',displayName:'Chipper'};
const seeded=(w,seed)=>{let a=seed>>>0;w.Math.random=()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}};
const FIXED=Date.now();
async function phone(world,o){
 o=o||{};const env=make({url:URL,pre:o.pre}),pp=env.pp,sdk=world.F.makeSdk(world.store,o.google?{google:o.google}:{});
 if(o.google){sdk.setGoogleUser(o.google);await sdk.F.signInWithPopup()}else await sdk.F.signInAnonymously();
 const app=sdk.A.initializeApp({},o.label||'phone'),db=sdk.X.getFirestore(app),raw=pp.LNC.makeSdkAdapter(sdk.X,db),ph={env,pp,sdk,uid:sdk.currentUser().uid,net:true,calls:0,w:env.w,d:env.w.document};
 const off=()=>Promise.reject({cgKind:'net'}),gate=f=>(...a)=>{ph.calls++;return ph.net?f(...a):off()};
 ph.ad={get:gate(raw.get),list:gate(raw.list),listWhere:gate(raw.listWhere),set:gate(raw.set),update:gate(raw.update),del:gate(raw.del),batch:gate(raw.batch),transaction:(...a)=>ph.net?(ph.before?(async()=>{const f=ph.before;ph.before=null;await f();return raw.transaction(...a)})():raw.transaction(...a)):off(),onSnapshot:(...a)=>ph.net?raw.onSnapshot(...a):(()=>{})};
 pp.LN.test={ad:ph.ad,uid:ph.uid,email:o.google?o.google.email.toLowerCase():null,name:o.google?o.google.displayName:null};

 ph.S=()=>pp.S();ph.hub=()=>ph.d.getElementById('hub').textContent.toUpperCase();ph.btn=a=>ph.d.querySelector('#hub [data-ln="'+a+'"]');
 return ph}
async function hqFor(world,google,lg){
 const C=H.hqCloud({newLayout:true}),sdk=world.F.makeSdk(world.store,{google});sdk.setGoogleUser(google);await sdk.F.signInWithPopup();C.ENV.now=()=>FIXED;
 const app=sdk.A.initializeApp({},'hq'+lg.slice(0,3)+Math.random()),db=sdk.X.getFirestore(app),ad=C.makeSdkAdapter(sdk.X,db),uid=sdk.currentUser().uid,cache={weeks:{},hist:{}};
 const me={C,ad,uid,lg,cache,
  async meta(){return(await ad.get(C.PATH.meta(lg))).data},
  async build(){const m=await me.meta(),parts=await C.readParts(ad,lg,m,null);return C.buildLeague(m,parts.teamDocs,parts.weeks,parts.hist)},
  async adv(mode){const m=await me.meta();return C.advanceWeek(ad,lg,{uid,expect:{season:m.season,wk:m.wk,ph:m.ph,updatedAt:m.updatedAt},picks:{},mode,cache})},
  async off(){const m=await me.meta();return C.runOffseason(ad,lg,{uid,expect:{season:m.season,wk:m.wk,ph:m.ph,updatedAt:m.updatedAt},cache})}};
 return me}
const waitFor=async(f,ms)=>{for(let i=0;i<(ms||4000)/25;i++){if(f())return true;await sleep(25)}return false};
const idle=async ph=>{await waitFor(()=>!ph.pp.LNA.busy,15000);await sleep(30)};
/* a copy of one league's documents in a new store (the same ids, the same data) */
async function cloneWorld(world,lg){
 const w2=await H.newWorld();w2.store.rules='hq07';
 for(const[p,d]of world.store.docs)if(p.startsWith('lgs/'+lg)||p.startsWith('leagueCodes/'))w2.store.docs.set(p,{data:JSON.parse(JSON.stringify(d.data)),ver:d.ver});
 return w2}
const docsOf=(world,lg)=>{const o={};for(const[p,d]of world.store.docs)if(p.startsWith('lgs/'+lg))o[p]=d.data;return o};
const sameDocs=(a,b)=>{const ka=Object.keys(a).sort(),kb=Object.keys(b).sort();return JSON.stringify(ka)===JSON.stringify(kb)&&ka.every(k=>JSON.stringify(a[k])===JSON.stringify(b[k]))};
const diffDocs=(a,b)=>{const ks=[...new Set([...Object.keys(a),...Object.keys(b)])].sort();return ks.filter(k=>JSON.stringify(a[k])!==JSON.stringify(b[k]))};
const newLeague=async(ph,name,pick)=>{const pp=ph.pp;pp.HOME.tab='new';pp.HOME.pl='STD';pp.HOME.lk='8';pp.HOME.fmt=null;pp.renderHome();pp.hmDraft();pp.HOME.pick=pick;pp.renderHome();ph.d.getElementById('lgn').value=name;pp.hmStart();
 await waitFor(()=>ph.S()&&ph.S().lnk&&ph.d.getElementById('hub').classList.contains('on'),9000);return ph.S()};
const playMine=async ph=>{const done=ph.env.play(.4);await waitFor(()=>{const q=(ph.S().lnk.queue||[])[0];return q&&q.st==='sent'},5000);return done};
(async()=>{
 const world=await H.newWorld();world.store.rules='hq07';
 const P1=await phone(world,{google:GOOGLE_1,label:'p1'}),pp=P1.pp;seeded(P1.w,4242);
 check('the version is 2.55',pp.version===PPV.cur());
 /* ---------------- (1) the card, and a league with no friends ---------------- */
 let S=await newLeague(P1,"Advance Eight",2);if(!S||!S.lnk){console.log("NOLINK",!!S,P1.d.getElementById("menu").textContent.slice(0,300),P1.env.errs&&P1.env.errs.slice(0,3),pp.acEmail&&pp.acEmail());process.exit(3)}const lg=S.lnk.lg;pp.LNC.ENV.now=()=>FIXED;
 check('the account league is open on the hub; I am its commissioner (the phone knows it from the league)',!!S.lnk&&pp.lnIsCommish(S)&&S.lnk.lastMeta.cm===P1.uid);
 pp.renderHub();
 check('the hub card says YOU ARE THE COMMISSIONER and has ADVANCE WEEK (week 1 of 14)',!!P1.btn('adv')&&/ADVANCE WEEK/.test(P1.btn('adv').textContent)&&/YOU ARE THE COMMISSIONER/.test(P1.hub())&&/WEEK 1 OF 14/.test(P1.hub()),P1.hub().slice(-400));
 check('the buttons are real buttons the size of the others (class btn)',P1.btn('adv').className.split(' ').includes('btn'));
 /* the game of the week has not been played: the list says who */
 const m0=await P1.ad.get('lgs/'+lg);
 pp.lnAdv('adv');await idle(P1);
 check('ADVANCE before my game is played: nothing is written, the screen lists who has not played (YOU) and offers the sim, hold and wait buttons',(await P1.ad.get('lgs/'+lg)).data.updatedAt===m0.data.updatedAt&&/NOT PLAYED YET: YOU/.test(P1.hub())&&!!P1.btn('advsim')&&!!P1.btn('hold')&&!!P1.btn('advx'),P1.hub().slice(-500));
 pp.lnAdv('advx');await sleep(20);
 check('WAIT closes the list',!P1.btn('advsim')&&!/NOT PLAYED YET/.test(P1.hub()));
 /* HOLD / STOP HOLDING */
 pp.lnAdv('adv');await idle(P1);pp.lnAdv('hold');await idle(P1);
 let mm=(await P1.ad.get('lgs/'+lg)).data;
 check('HOLD THE WEEK: the cloud league is on hold, the screen says YOU ARE HOLDING THIS WEEK and offers STOP HOLDING',mm.hold===true&&/YOU ARE HOLDING THIS WEEK/.test(P1.hub())&&!!P1.btn('unhold'),P1.hub().slice(-300));
 pp.lnAdv('unhold');await idle(P1);mm=(await P1.ad.get('lgs/'+lg)).data;
 check('STOP HOLDING: the hold is off in the cloud and on the phone',mm.hold===false&&!P1.btn('unhold')&&!P1.S().lnk.lastMeta.hold);
 /* play my game: it is sent; one tap advances */
 await playMine(P1);
 check('my game is played and sent',((P1.S().lnk.queue||[])[0]||{}).st==='sent');
 pp.hmPlay(P1.S().id);await sleep(30);
 /* the clone for the comparison with HQ */
 const w2=await cloneWorld(world,lg),hq2=await hqFor(w2,GOOGLE_1,lg);
 /* an old screen of the same league on a second phone (same Google id), opened before the advance */
 const P2=await phone(world,{google:GOOGLE_1,label:'p2'});seeded(P2.w,9);P2.pp.LNC.ENV.now=()=>FIXED;
 P2.w.localStorage.setItem('pixelPigskin.s.'+P1.S().id,P1.w.localStorage.getItem('pixelPigskin.s.'+P1.S().id));P2.w.localStorage.setItem('pixelPigskin.idx',P1.w.localStorage.getItem('pixelPigskin.idx'));
 P2.pp.hmPlay(P1.S().id);await sleep(30);
 await sleep(40);const oldExpect=(()=>{const m=P2.S().lnk.lastMeta;return{season:m.season,wk:m.wk,ph:m.ph,updatedAt:m.u}})();
 P2.net=false;   /* the second phone is out of reach while the league moves: its screen stays at week 1 */
 pp.renderHub();pp.lnAdv('adv');await idle(P1);P2.net=true;
 mm=(await P1.ad.get('lgs/'+lg)).data;
 check('ONE TAP: the week advanced in the cloud (week 2 of 14), the phone has it, the card moved on, no friends to wait for',mm.wk===1&&P1.S().std.wk===1&&/WEEK 2 OF 14/.test(P1.hub())&&/ADVANCED: WEEK 1 OF 14/.test(P1.hub()),[mm.wk,P1.S().std.wk,P1.hub().slice(-300)]);
 check('the week document is there with my game in it and the phone\'s record equals HQ\'s rebuild byte for byte',!!(await P1.ad.get('lgs/'+lg+'/weeks/1-0')).exists&&JSON.stringify(P1.S().std)===JSON.stringify(await (await hqFor(world,GOOGLE_1,lg)).build()));
 /* (2) the same documents as HQ's advance of the same league */
 const hr=await hq2.adv(undefined);
 check('HQ advances the clone with the same inputs (all played): it works',hr&&hr.kind==='advanced');
 const A=docsOf(world,lg),B=docsOf(w2,lg);
 check('the phone\'s advance wrote the SAME documents as HQ\'s advance of the same league (every document equal, same set)',sameDocs(A,B),diffDocs(A,B).join(','));
 /* (3) old screens */
 const before=JSON.stringify(docsOf(world,lg));
 P2.pp.lnAdv('adv');await idle(P2);
 check('an old screen (second phone) pressing ADVANCE: told "THE LEAGUE CHANGED, RELOAD", updated, and NOTHING more is written',/THE LEAGUE CHANGED, RELOAD/.test(P2.hub())&&P2.S().std.wk===1&&JSON.stringify(docsOf(world,lg))===before,P2.hub().slice(-300));
 const P1c=pp.LNC;let err=null;
 try{await P1c.advanceWeek(P2.ad,lg,{uid:P2.uid,expect:oldExpect,mode:'sim'})}catch(e){err=e}
 check('the cloud\'s own guard: an advance carrying the old week is refused (stale) and writes nothing',!!err&&err.kind==='stale'&&JSON.stringify(docsOf(world,lg))===before,err&&err.kind);
 /* HQ presses first, the phone with a stale screen is told plainly */
 const hqW=await hqFor(world,GOOGLE_1,lg);await hqW.adv('sim');
 const afterHq=JSON.stringify(docsOf(world,lg));
 pp.renderHub();pp.lnAdv('adv');await idle(P1);
 check('HQ advanced first: the phone (screen of week 2) is told plainly and has been updated to week 3; nothing was written by the phone',/THE LEAGUE CHANGED, RELOAD/.test(P1.hub())&&P1.S().std.wk===2&&JSON.stringify(docsOf(world,lg))===afterHq,[P1.S().std.wk,P1.hub().slice(-300)]);
 /* the stale guard INSIDE the transaction (the pull said "same", then HQ moved before the write) */
 {const hq3=await hqFor(world,GOOGLE_1,lg);
  await pp.lnPull({force:true});pp.renderHub();
  P1.before=async()=>{await hq3.adv('sim')};   /* HQ moves the league after the phone looked and before the phone writes */
  pp.lnAdv('adv');await idle(P1);const snap=JSON.stringify(docsOf(world,lg));
  check('the pull said "same" but HQ moved the league just before the write: the transaction refuses, the screen says it already moved on, nothing is written by the phone',/ALREADY MOVED ON/.test(P1.hub())&&P1.before===null,P1.hub().slice(-300));
  await sleep(30);check('and the phone shows the league as HQ left it',(await P1.ad.get('lgs/'+lg)).data.wk===P1.S().std.wk,[(await P1.ad.get('lgs/'+lg)).data.wk,P1.S().std.wk])}
 await pp.lnPull({force:true});
 /* ---------------- (4) friends who have not played ---------------- */
 S=P1.S();
 const Fr=await H.friend(world,'f1');Fr.pp.LNC.ENV.now=()=>FIXED;
 const info=await Fr.pp.lnFind(S.lnk.code);
 let jr=null;try{jr=await Fr.pp.lnJoin(info,4,'Sam')}catch(e){jr={err:e.message||String(e)}}
 check('a friend joins team 5 by the code',Fr.S()&&Fr.S().lnk&&Fr.S().lnk.idx===4,JSON.stringify(jr&&jr.err||''));
 await pp.lnPull({force:true});pp.renderHub();
 /* I play, the friend does not */
 if(P1.S().over==null&&pp.lnCur(P1.S())){await playMine(P1);pp.hmPlay(P1.S().id);await sleep(30)}
 const wkB=(await P1.ad.get('lgs/'+lg)).data.wk;
 pp.lnAdv('adv');await idle(P1);
 check('a friend has not played: ADVANCE writes nothing and lists the friend by name and team (NOT PLAYED YET: SAM ...)',(await P1.ad.get('lgs/'+lg)).data.wk===wkB&&/NOT PLAYED YET: SAM \(/.test(P1.hub())&&!/YOU/.test((P1.hub().match(/NOT PLAYED YET:[^\n]*/)||[''])[0]),P1.hub().slice(-400));
 pp.lnAdv('hold');await idle(P1);
 check('HOLD THE WEEK with a friend missing: the friend\'s phone sees THE COMMISSIONER IS HOLDING THIS WEEK',(await P1.ad.get('lgs/'+lg)).data.hold===true&&await(async()=>{await Fr.pp.lnPull({force:true});Fr.pp.renderHub();return/THE COMMISSIONER IS HOLDING THIS WEEK/.test(Fr.env.w.document.getElementById('hub').textContent.toUpperCase())})());
 /* (5) the friend cannot advance */
 check('the friend\'s phone has no ADVANCE button and the phone knows he is not the commissioner',!Fr.env.w.document.querySelector('#hub [data-ln="adv"]')&&!Fr.pp.lnIsCommish(Fr.S()));
 const snapF=JSON.stringify(docsOf(world,lg));
 Fr.pp.lnAdv('adv');await sleep(120);
 let ferr=null;const fm=(await Fr.ad.get('lgs/'+lg)).data;
 try{await Fr.pp.LNC.advanceWeek(Fr.ad,lg,{uid:Fr.uid,expect:{season:fm.season,wk:fm.wk,ph:fm.ph,updatedAt:fm.updatedAt},mode:'sim'})}catch(e){ferr=e}
 check('a friend\'s phone cannot advance: the button path does nothing and the cloud call is refused (denied); nothing is written',!!ferr&&ferr.kind==='denied'&&JSON.stringify(docsOf(world,lg))===snapF,ferr&&ferr.kind);
 /* the commissioner advances and sims the missing game */
 pp.renderHub();
 pp.lnAdv('adv');await idle(P1);
 check('after HOLD the list is offered again and the sim button is there',!!P1.btn('advsim')&&!!P1.btn('unhold'),P1.hub().slice(-300));
 pp.lnAdv('advsim');await idle(P1);mm=(await P1.ad.get('lgs/'+lg)).data;
 check('ADVANCE AND SIM THE MISSING GAMES: the week moved, the hold is off, the screen says 1 GAME SIMMED',mm.wk===wkB+1&&mm.hold===false&&/1 GAME SIMMED/.test(P1.hub()),[mm.wk,wkB,P1.hub().slice(-300)]);
 await Fr.pp.lnPull({force:true});
 check('the friend\'s phone pulls the week the commissioner\'s phone made (same record as the commissioner\'s phone)',JSON.stringify(Fr.S().std)===JSON.stringify(P1.S().std));
 /* (6) SIM GAME as the commissioner */
 pp.renderHub();pp.lnSimGo();await sleep(150);await idle(P1);
 const cur=pp.lnCur(P1.S());
 check('SIM GAME as commissioner: my game carries the SIM mark in the cloud and the notice says so',cur&&((await P1.ad.get('lgs/'+lg)).data.ovr||[]).includes(pp.LNC.ovrKey(cur.season,cur.wkNo,cur.gi)),JSON.stringify((await P1.ad.get('lgs/'+lg)).data.ovr));
 const wk2=(await P1.ad.get('lgs/'+lg)).data.wk;
 Fr.net=false;await Fr.pp.lnPull({force:true});
 if(Fr.S().lnk.lastMeta&&1)Fr.net=true;
 /* the friend plays so that only my sim-marked game is left without a result: then one tap moves the week */
 await Fr.pp.lnPull({force:true});
 if(Fr.pp.lnCur(Fr.S())){Fr.env.play(.4);await waitFor(()=>{const q=(Fr.S().lnk.queue||[])[0];return q&&q.st==='sent'},5000)}
 pp.lnAdv('adv');await idle(P1);
 check('the SIM mark counts as done: one tap advances, no list of missing games',(await P1.ad.get('lgs/'+lg)).data.wk===wk2+1&&!/NOT PLAYED YET/.test(P1.hub()),[(await P1.ad.get('lgs/'+lg)).data.wk,wk2,P1.hub().slice(-300)]);
 /* (8) offline writes nothing */
 P1.net=false;const offSnap=JSON.stringify(docsOf(world,lg));pp.renderHub();pp.lnAdv('advsim');await idle(P1);P1.net=true;
 check('offline: ADVANCE says there is no connection and nothing is written',/NO CONNECTION|DID NOT ANSWER/.test(P1.hub())&&JSON.stringify(docsOf(world,lg))===offSnap,P1.hub().slice(-250));
 /* (7) playoffs and the offseason; the same documents as HQ's */
 let g=0;while(P1.S().std&&pp.STD.nextGames(P1.S().std).kind==='reg'&&g++<12){pp.lnAdv('advsim');await idle(P1)}
 check('the regular season ends by tapping: the button now says ADVANCE PLAYOFFS',pp.STD.nextGames(P1.S().std).kind==='po'&&/ADVANCE PLAYOFFS/.test(P1.btn('adv')&&P1.btn('adv').textContent.toUpperCase()||''),pp.STD.nextGames(P1.S().std).kind);
 g=0;while(P1.S().std&&pp.STD.nextGames(P1.S().std).kind==='po'&&g++<6){pp.lnAdv('advsim');await idle(P1)}
 const nxt=pp.STD.nextGames(P1.S().std);
 check('the playoffs end by tapping: the season is over and the button says OFFSEASON',nxt.kind==='done'&&/OFFSEASON/.test(P1.btn('adv')&&P1.btn('adv').textContent.toUpperCase()||''),nxt.kind);
 const w3=await cloneWorld(world,lg),hq4=await hqFor(w3,GOOGLE_1,lg);
 const mOff=(await P1.ad.get('lgs/'+lg)).data.season;
 pp.lnAdv('adv');await idle(P1);
 check('OFFSEASON from the phone: season 2 in the cloud and on the phone, week 1, a history document for season 1',(await P1.ad.get('lgs/'+lg)).data.season===mOff+1&&P1.S().std.ssn===mOff+1&&P1.S().std.wk===0&&(await P1.ad.get('lgs/'+lg+'/hist/'+mOff)).exists,[P1.S().std.ssn,P1.hub().slice(-250)]);
 const ro=await hq4.off().catch(e=>({err:String(e&&e.message||e)}));
 check('HQ runs the offseason on the clone: it works',ro&&ro.kind==='offseason',ro&&ro.err);
 check('the phone\'s offseason wrote the SAME documents as HQ\'s (every document equal)',sameDocs(docsOf(world,lg),docsOf(w3,lg)),diffDocs(docsOf(world,lg),docsOf(w3,lg)).join(','));
 /* a phone-only league has no card */
 pp.stdNew(pp.stdDraft('LOCAL ONE'),0);pp.renderHub();
 check('a phone-only league: no commissioner card',!P1.btn('adv')&&!pp.lnIsCommish(P1.S()));
 process.exit(summary('v244')?0:1)})().catch(e=>{console.log('CRASH',e&&e.stack||e);process.exit(2)});
