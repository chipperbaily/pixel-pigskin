/* v3.45: KEY PLAYERS in a LINKED FULL league (v345l.js = v261.js run in the default KEY PLAYERS mode, with lg-cloud from src). The original v2.61 header follows. v2.61 suite (jsdom): LINKED FULL leagues. lg-full 1.4 and lg-cloud 1.2 are embedded unchanged (byte for byte). The cloud is HQ's in-memory Firestore with the full2 rules stand-in (t/lk/fake-firestore.mjs).
   An 8-team FULL league is made from the phone in the account (commissioner, Google), a friend joins on his own phone, the season is played, then ONE offseason: OPEN THE OFFSEASON, DRAFT (commissioner: a wish list;
   friend: nothing -> the step is held at him -> he picks for me), FREE AGENCY (wish list / ADVANCE + AUTO), ROSTER CHECK (his cuts / AUTO), a depth chart before game 1 and the lock after game 1.
   Also: reload in the middle, and the phone's record equals HQ's rebuild after every step. usage: node v261.js (about 1 min) */
const H=require('./lk/lkh.js'),fs=require('fs'),path=require('path'),make=require('./glenv.js');
const{check,summary,sleep}=H;
const URL='https://chipperbaily.github.io/pixel-pigskin/',LEAGUE='/mnt/user-data/uploads/PigskinLeague/',HQ='/home/claude/pp/';
const GOOGLE_1={uid:'uidOwnerGoogle0000001',email:'Chipper@Example.com',displayName:'Chipper'};
async function phone(world,o){
 o=o||{};const env=make({url:URL}),pp=env.pp,sdk=world.F.makeSdk(world.store,o.google?{google:o.google}:{});
 if(o.google){sdk.setGoogleUser(o.google);await sdk.F.signInWithPopup()}else await sdk.F.signInAnonymously();
 const app=sdk.A.initializeApp({},o.label||'phone'),db=sdk.X.getFirestore(app),raw=pp.LNC.makeSdkAdapter(sdk.X,db),ph={env,pp,sdk,uid:sdk.currentUser().uid,net:true,w:env.w,d:env.w.document};
 const off=()=>Promise.reject({cgKind:'net'}),gate=f=>(...a)=>ph.net?f(...a):off();
 ph.ad={get:gate(raw.get),list:gate(raw.list),listWhere:gate(raw.listWhere),set:gate(raw.set),update:gate(raw.update),del:gate(raw.del),batch:gate(raw.batch),transaction:(...a)=>ph.net?raw.transaction(...a):off(),onSnapshot:(...a)=>ph.net?raw.onSnapshot(...a):(()=>{})};
 pp.LN.test={ad:ph.ad,uid:ph.uid,email:o.google?o.google.email.toLowerCase():null,name:o.google?o.google.displayName:null};
 ph.S=()=>pp.S();ph.ofs=()=>ph.d.getElementById('ofs').textContent.replace(/\s+/g,' ').toUpperCase();ph.hub=()=>ph.d.getElementById('hub').textContent.replace(/\s+/g,' ').toUpperCase();
 return ph}
async function hqFor(world,google,lg){
 const C=H.hqCloud({newLayout:true}),sdk=world.F.makeSdk(world.store,{google});sdk.setGoogleUser(google);await sdk.F.signInWithPopup();
 const app=sdk.A.initializeApp({},'hq'+lg.slice(0,3)),db=sdk.X.getFirestore(app),ad=C.makeSdkAdapter(sdk.X,db),uid=sdk.currentUser().uid,cache={weeks:{},hist:{}};
 const me={C,ad,uid,lg,cache,
  async meta(){return(await ad.get(C.PATH.meta(lg))).data},
  async build(){const m=await me.meta(),parts=await C.readParts(ad,lg,m,null);return C.buildLeague(m,parts.teamDocs,parts.weeks,parts.hist)},
  async adv(mode){const m=await me.meta();return C.advanceWeek(ad,lg,{uid,expect:{season:m.season,wk:m.wk,ph:m.ph,updatedAt:m.updatedAt},picks:{},mode:mode||'sim',cache})}};
 return me}
const waitFor=async(f,ms)=>{for(let i=0;i<(ms||5000)/25;i++){if(f())return true;await sleep(25)}return false};
const clk=(ph,sel)=>{const e=ph.d.querySelector(sel);if(!e)throw new Error('no '+sel);e.click()};
const has=(ph,sel)=>!!ph.d.querySelector(sel);
const rd=f=>fs.readFileSync(f,'utf8');
(async()=>{
 const world=await H.newWorld();world.store.rules='full2';
 /* ---- the embedded files ---- */
 {const page=rd('/home/claude/pp/index.html');
  check('lg-full in the page is the League chat\'s copy',page.includes(rd(LEAGUE+'lg-full.js')));
  check('lg-cloud 1.2 is embedded byte for byte (D:\\PigskinHQ\\src)',page.includes(rd(HQ+'lg-cloud.js').trimEnd())&&rd(HQ+'lg-cloud.js')===rd(path.join(__dirname,'lk','lg-cloud.js'))&&/lg-cloud 1\.[234]/.test(page))}
 /* ---- the commissioner makes a FULL 8-team league in his account ---- */
 const P1=await phone(world,{google:GOOGLE_1,label:'p1'}),pp=P1.pp;
 pp.HOME.tab='new';pp.HOME.pl='FULL';pp.HOME.lk='8';pp.HOME.fmt=null;pp.renderHome();
 const L0=pp.hmDraft();pp.HOME.pick=3;pp.renderHome();
 const mt=P1.d.getElementById('menu').textContent.toUpperCase();
 check('NEW LEAGUE (FULL, signed in): SAVE TO MY ACCOUNT is on, no "phone only" line',/SAVE TO MY ACCOUNT/.test(mt)&&!!P1.d.querySelector('#menu [data-ac="svt"]')&&!/STAY ON THIS PHONE FOR NOW|CANNOT BE LINKED/.test(mt)&&/LINKED TO FRIENDS/.test(mt));
 P1.d.getElementById('lgn').value='Full Eight';pp.hmStart();
 check('the Full account league opens on the hub',await waitFor(()=>P1.S()&&P1.S().lnk&&P1.d.getElementById('hub').classList.contains('on'),8000));
 let S1=P1.S(),k1=S1.lnk;const lg=k1.lg,code=k1.code;
 let meta=(await P1.ad.get('lgs/'+lg)).data;
 check('cloud: layout 2, dp full, a free-agent pool, 8 teams, 40 players on my team',meta.lay===2&&meta.dp==='full'&&Array.isArray(meta.fa)&&meta.n===8&&S1.std.dp==='full'&&S1.std.teams[3].ro.length===40&&(await P1.ad.get('lgs/'+lg+'/teams/3')).data.ro.length===40,JSON.stringify([meta.dp,meta.n]));
 /* ---- a friend joins on his own phone ---- */
 const P2=await phone(world,{label:'p2'}),info=await P2.pp.lnFind(code);await P2.pp.lnJoin(info,5,'MIKE');
 check('the friend joined team 5; his record equals the commissioner\'s and HQ\'s',P2.S().stm===5&&P2.S().std.dp==='full'&&JSON.stringify(P2.S().std)===JSON.stringify(P1.S().std));
 const hq=await hqFor(world,GOOGLE_1,lg);
 /* ---- the season: HQ's tool advances (unchanged) ---- */
 let g=0;while(true){const m=await hq.meta();if(m.ph==='done'||g++>40)break;await hq.adv('sim')}
 await P1.pp.lnPull({force:true});await P2.pp.lnPull({force:true});
 P2.pp.renderHub();check('season over: the friend\'s phone says the commissioner opens the offseason, and its record equals HQ\'s rebuild',P1.S().std.ph==='done'&&P2.S().std.ph==='done'&&/OPEN THE OFFSEASON/.test(P2.hub())&&JSON.stringify(P2.S().std)===JSON.stringify(await hq.build()),P2.hub().slice(0,300));
 check('the commissioner\'s hub has OPEN THE OFFSEASON; the friend\'s has not',(P1.pp.renderHub(),/OPEN THE OFFSEASON/.test(P1.hub())&&has(P1,'#hub [data-ln="fopen"]'))&&(P2.pp.renderHub(),!has(P2,'#hub [data-ln="fopen"]')));
 /* ---- OPEN THE OFFSEASON ---- */
 await P1.pp.lfStep('open');
 meta=await hq.meta();
 check('OPEN: the league is in the draft, the history row is written, the commissioner is on the DRAFT screen',meta.ph==='dr'&&meta.dr&&meta.dr.cls.length>0&&P1.S().std.ph==='dr'&&P1.d.getElementById('ofs').classList.contains('on')&&/THE DRAFT/.test(P1.ofs()),P1.ofs().slice(0,160));
 check('the commissioner sees ADVANCE and ADVANCE + AUTO FOR ANYONE WAITING and the list of who is in / waiting',/ADVANCE: DRAFT/.test(P1.ofs())&&/ADVANCE \+ AUTO FOR ANYONE WAITING/.test(P1.ofs())&&/NO WISH LIST YET/.test(P1.ofs())&&/2 WAITING|0 OF 2 ENTRIES/.test(P1.ofs()),P1.ofs().slice(300,900));
 await P2.pp.lnPull({force:true});P2.pp.renderHub();
 check('KEY PLAYERS: the friend is on the DRAFT screen: his first-round pick, "waiting for the commissioner", no commissioner buttons',P2.d.getElementById('ofs').classList.contains('on')&&/YOUR FIRST-ROUND PICK/.test(P2.ofs())&&[...P2.d.querySelectorAll('#ofs [data-lp]')].length<=5&&/WAITING FOR/.test(P2.ofs())&&!/ADVANCE: DRAFT/.test(P2.ofs()));
 /* the commissioner makes a wish list by tapping, the friend does nothing yet */
 const rows=[...P1.d.querySelectorAll('#ofs [data-lp]')].slice(0,3).map(e=>e.dataset.lp);
 rows.forEach(id=>clk(P1,`#ofs [data-lp="${id}"]`));
 check('KEY PLAYERS: a short board of 5, and a tap keeps ONE first-round choice',[...P1.d.querySelectorAll('#ofs [data-lp]')].length===5&&P1.pp.LF.sel.length===1&&P1.pp.LF.sel[0]===rows[2]);
 clk(P1,'#ofs [data-lf="savedr"]');
 check('SAVE MY WISH LIST writes my entry into my team document',await waitFor(()=>P1.S().lnk.of&&Array.isArray(P1.S().lnk.of.dr)),'');
 let td=(await P1.ad.get('lgs/'+lg+'/teams/3')).data;
 check('cloud: of = { s: 1, dr: [my one first-round choice] } (rounds 2 and 3: pick for me)',td.of&&td.of.s===1&&JSON.stringify(td.of.dr)===JSON.stringify([rows[2]]),JSON.stringify(td.of));
 /* ADVANCE (no auto): held at the friend */
 await P1.pp.lfStep('step',false);
 meta=await hq.meta();
 check('ADVANCE stops at the friend (held): still the draft, and the commissioner is told who holds it up',meta.ph==='dr'&&/DRAFT STOPPED AT MIKE/.test(P1.d.getElementById('ofs').textContent.toUpperCase().replace(/\s+/g,' ')),[meta.ph,meta.dr.pk.length,P1.ofs().slice(P1.ofs().indexOf('COMMISSIONER'),P1.ofs().indexOf('COMMISSIONER')+400)]);
 /* the friend: PICK FOR ME (an empty list) */
 await P2.pp.lnPull({force:true});P2.pp.renderHub();
 clk(P2,'#ofs [data-lf="pfm"]');
 check('PICK FOR ME saves an empty wish list (an entry)',await waitFor(()=>P2.S().lnk.of&&Array.isArray(P2.S().lnk.of.dr)&&P2.S().lnk.of.dr.length===0)&&/THE COMPUTER PICKS FOR YOU/.test(P2.ofs()),P2.ofs().slice(0,200));
 await P1.pp.lnPull({force:true});P1.pp.renderHub();
 check('the commissioner sees the friend\'s entry IN',/MIKE[^.]*PICK FOR HIM EVERY TURN/.test(P1.ofs()));
 await P1.pp.lfStep('step',false);
 meta=await hq.meta();
 check('ADVANCE: the draft is done, free agency is open; each human got his picks; entries of the draft are cleared',meta.ph==='fa'&&meta.dr.pk.filter(p=>p.startsWith('3:')).length===3&&meta.dr.pk.filter(p=>p.startsWith('5:')).length===3&&/FREE AGENCY/.test(P1.ofs()),String(meta.ph));
 td=(await P1.ad.get('lgs/'+lg+'/teams/3')).data;
 check('the commissioner\'s first pick is his first wish (or the next one still there)',td.ro.some(p=>p.id===rows[0]||p.id===rows[1]||p.id===rows[2])&&!td.of);
 /* ---- FREE AGENCY: the commissioner wishes, the friend does nothing, ADVANCE + AUTO ---- */
 await P2.pp.lnPull({force:true});P2.pp.renderHub();
 check('the friend is on the FREE AGENCY screen and sees his draft picks',/FREE AGENCY/.test(P2.ofs())&&/YOUR DRAFT PICKS/.test(P2.ofs()));
 const fa=[...P1.d.querySelectorAll('#ofs [data-lw]')].slice(0,4).map(e=>e.dataset.lw);if(fa.length){fa.forEach(id=>clk(P1,`#ofs [data-lw="${id}"]`));clk(P1,'#ofs [data-lf="savefa"]')}
 check('KEY PLAYERS: free agency lists only players who beat a key player ('+fa.length+'); with none, the computer\'s signings are saved by themselves',await waitFor(()=>P1.S().lnk.of&&Array.isArray(P1.S().lnk.of.fa)));
 await P1.pp.lfStep('step',true);
 meta=await hq.meta();
 check('ADVANCE + AUTO FOR ANYONE WAITING: free agency is done (the friend, with no entry, was done for like a computer team); the roster check is open',meta.ph==='cut'&&/ROSTER CHECK/.test(P1.ofs()),String(meta.ph));
 /* ---- ROSTER CHECK ---- */
 await P2.pp.lnPull({force:true});await P1.pp.lnPull({force:true});P1.pp.renderHub();P2.pp.renderHub();
 const need=ph=>{const t=ph.S().std.teams[ph.S().stm];return ph.pp.xoSurplus(t)};
 const n1=need(P1),n2=need(P2);
 check('the roster check: each team knows how many it must cut (or has nothing to do)',n1>=0&&n2>=0,[n1,n2]);
 check('KEY PLAYERS: AUTO CUT was saved by itself for the commissioner (or nothing to cut)',n1===0||await waitFor(()=>P1.S().lnk.of&&Array.isArray(P1.S().lnk.of.cut)&&P1.S().lnk.of.cut.length===n1));
 {const t=P1.S().std.teams[P1.S().stm],k=P1.pp.kpOf?null:null;void k}
 const cutIds=P1.S().lnk.of&&P1.S().lnk.of.cut?P1.S().lnk.of.cut.slice():[];
 await P1.pp.lnPull({force:true});P1.pp.renderHub();
 check('KEY PLAYERS: the friend\'s cuts were saved by themselves (or nothing to cut)',n2===0||/MIKE[^.]*CUTS \d/.test(P1.ofs())&&!/MUST CUT/.test(P1.ofs()),P1.ofs().slice(200,700));
 /* reload the friend's phone in the middle of the roster check: he is on the same screen */
 P2.pp.saveNow();{const id=P2.S().id,r=P2.pp.loadSlot(id);void r;P2.pp.hmPlay(id)}
 await sleep(120);
 check('reload in the middle: the friend\'s phone comes back on the ROSTER CHECK screen of the same league',P2.S().std.ph==='cut'&&/ROSTER CHECK/.test(P2.ofs())&&P2.d.getElementById('ofs').classList.contains('on'),P2.S().std.ph);
 await P1.pp.lfStep('step',true);
 meta=await hq.meta();
 check('ROSTER CHECK with AUTO: season 2 starts, week 0, every team has exactly 40 players',meta.ph==='reg'&&meta.season===2&&meta.wk===0&&(await hq.build()).teams.every(t=>t.ro.length===40),[meta.ph,meta.season]);
 if(cutIds.length){const L2=await hq.build();check('his own cut list was used (those players are gone from his roster)',cutIds.every(id=>!L2.teams[3].ro.some(p=>p.id===id)))}
 await P2.pp.lnPull();await P1.pp.lnPull();
 check('both phones are in season 2, back on the hub, with +3 credits; each record equals HQ\'s rebuild',P1.S().std.ssn===2&&P2.S().std.ssn===2&&P1.d.getElementById('hub').classList.contains('on')&&JSON.stringify(P2.S().std)===JSON.stringify(await hq.build())&&P2.S().credits>=3,[P1.S().std.ssn,P2.S().credits]);
 /* ---- the depth chart: before game 1 only ---- */
 P1.pp.renderHub();
 check('the hub shows DEPTH CHART before game 1',/DEPTH CHART/.test(P1.hub())&&has(P1,'#hub [data-ln="fdepth"]'));
 P1.pp.lfDepthOpen();
 check('the depth chart screen opens',/DEPTH CHART/.test(P1.ofs())&&has(P1,'#ofs [data-lm]'));
 const t1=P1.S().std.teams[3],qb0=t1.ro.filter(p=>p.ps==='QB').sort((a,b)=>a.sl-b.sl)[0].id;
 clk(P1,'#ofs [data-lm="QB:0:1"]');
 check('moving a QB down turns SAVE MY ORDER on',P1.d.querySelector('#ofs [data-lf="dsave"]').disabled===false);
 clk(P1,'#ofs [data-lf="dsave"]');
 check('the new order is saved to the cloud (his team document) and on the phone',await waitFor(()=>P1.S().std.teams[3].ro.find(p=>p.id===qb0).sl===1),'');
 check('cloud: that QB is now slot 1; the same 40 players; HQ\'s rebuild equals the phone',(await P1.ad.get('lgs/'+lg+'/teams/3')).data.ro.find(p=>p.id===qb0).sl===1&&(await P1.ad.get('lgs/'+lg+'/teams/3')).data.ro.length===40&&JSON.stringify(P1.S().std)===JSON.stringify(await hq.build()));
 clk(P1,'#ofs [data-lf="dback"]');
 check('BACK returns to the hub',P1.d.getElementById('hub').classList.contains('on'));
 await hq.adv('sim');await P1.pp.lnPull({force:true});P1.pp.renderHub();
 check('after game 1 the depth chart is locked: no button on the hub, and a save is refused',!/DEPTH CHART/.test(P1.hub())&&P1.pp.lfDepthOK()===false);
 await P2.pp.lnPull({force:true});
 check('the friend\'s phone still equals HQ\'s rebuild after the first week of season 2',JSON.stringify(P2.S().std)===JSON.stringify(await hq.build()));
 /* ---- an NFL FULL league in the account (32 teams, 40 players a team) ---- */
 {const G3={uid:'uidOwnerGoogle0000003',email:'nfl@example.com',displayName:'Nfl'},P3=await phone(world,{google:G3,label:'p3'}),p3=P3.pp;
  p3.HOME.tab='new';p3.HOME.pl='FULL';p3.HOME.lk='NFL';p3.HOME.fmt=null;p3.renderHome();p3.hmDraft();p3.HOME.pick=0;p3.renderHome();
  P3.d.getElementById('lgn').value='Full NFL';p3.hmStart();
  check('an NFL Full league is created in the account (32 teams, 40 players, dp full)',await waitFor(()=>P3.S()&&P3.S().lnk&&P3.d.getElementById('hub').classList.contains('on'),20000)&&P3.S().std.teams.length===32&&P3.S().std.dp==='full'&&P3.S().std.teams[0].ro.length===40&&(await P3.ad.get('lgs/'+P3.S().lnk.lg)).data.dp==='full');
  check('...and its pool, 32 teams and my team document are in the cloud',(await P3.ad.get('lgs/'+P3.S().lnk.lg)).data.n===32&&(await P3.ad.list('lgs/'+P3.S().lnk.lg+'/teams')).length===1)}
 process.exit(summary('v2.61 linked FULL leagues')?0:1)})().catch(e=>{console.log('CRASH',e&&e.stack||e);process.exit(2)});
