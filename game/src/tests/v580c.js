/* v5.80 (#439) a league's ENGINE in the cloud: an account league made on GRIDIRON keeps it in opts.eng, every phone reads it, weeks and a new season keep it, MOVE TO MY ACCOUNT takes it along,
   the commissioner can switch it only before a season's first week, a member can't. The strict fake cloud rules (as v382). Run: NODE_PATH=/tmp/nm/node_modules node v580c.js */
const H=require('./lk/lkh.js'),{check,summary,GOOGLE_A}=H;
(async()=>{const world=await H.newWorld();world.store.rules='college';
 const env=H.make({}),pp=env.pp,w=env.w,sdk=world.F.makeSdk(world.store,{google:GOOGLE_A});sdk.setGoogleUser(GOOGLE_A);await sdk.F.signInWithPopup();
 const app=sdk.A.initializeApp({},'A'),db=sdk.X.getFirestore(app),ad=pp.LNC.makeSdkAdapter(sdk.X,db),uid=sdk.currentUser().uid;pp.LN.test={ad,uid,email:GOOGLE_A.email};
 w.matchMedia=q=>({matches:/coarse/.test(q),media:q,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}});check('0 GRIDIRON is offered',pp.n3CanOffer());
 const S=()=>pp.S(),meta=async()=>(await ad.get('lgs/'+S().lnk.lg)).data,mk=(nm,eng,sv)=>{pp.HOME.qk=false;pp.HOME.lk='8';pp.HOME.pl='STD';pp.HOME.sv=!!sv;pp.openMenu();pp.HOME.tab='new';pp.HOME.eng=eng;pp.renderHome();pp.HOME.nm=nm;pp.hmStart()};
 const wait=async f=>{for(let i=0;i<200;i++){if(f())return true;await H.sleep(20)}return false};
 mk('PIXEL ONE','classic');check('1 a PIXEL league: no eng key',!('eng'in S())&&pp.lgEngOf(S())==='classic');
 mk('STAD ONE','new');check('1 a GRIDIRON league: S.eng new',S().eng==='new'&&pp.lgEngOf(S())==='new');
 for(let i=0;i<3;i++)pp.lgSimMine();check('2 in week 4 it cannot be switched',!pp.lgEngCan(S()));await pp.lgEngSet('classic');check('2 and a try changes nothing',S().eng==='new');
 const m=await pp.acMoveToAccount();check('3 moved to the account: the engine went along',!!m&&S().lnk&&pp.lgEngOf(S())==='new'&&(await meta()).opts.eng==='new',pp.HS.acMsg);
 const L=pp.stdDraft('ACCT','8');Object.defineProperty(L,'_eng',{value:'new',configurable:true});const s=await pp.acCreate(L,1);if(s&&S()!==s)check('4 open',false);
 let d=await meta();check('4 an account league made on GRIDIRON: opts.eng new, read back',d.opts.eng==='new'&&pp.lgEngOf(S())==='new');check('5 before week 1 its commissioner can switch',pp.lgEngCan(S()));
 await pp.lgEngSet('classic');d=await meta();check('5 switched to PIXEL in the cloud',!('eng'in d.opts)&&pp.lgEngOf(S())==='classic');await pp.lgEngSet('new');d=await meta();check('5 and back',d.opts.eng==='new'&&pp.lgEngOf(S())==='new'&&!!d.opts.av);
 const code=S().lnk.code,f=await H.friend(world,'f1');await f.join(code,3,'PAL');check('6 a friend who joins gets GRIDIRON',f.pp.lgEngOf(f.S())==='new');check('6 the friend cannot switch it',!f.pp.lgEngCan(f.S()));
 await f.pp.lnPull({force:true});check('6 still after a pull',f.pp.lgEngOf(f.S())==='new');
 const C=pp.LNC,cache={weeks:{},hist:{}},step=async()=>{const m=await meta(),e={season:m.season,wk:m.wk,ph:m.ph,updatedAt:m.updatedAt};return{e,m}};let n=0;
 for(;n<40;n++){const{e,m}=await step();if(m.season>1)break;try{await C.advanceWeek(ad,S().lnk.lg,{uid,expect:e,picks:{},mode:'sim',cache})}catch(x){await C.runOffseason(ad,S().lnk.lg,{uid,expect:e,cache})}if(n===1){await pp.lnPull({force:true});check('7 after two weeks: kept, and locked',pp.lgEngOf(S())==='new'&&!pp.lgEngCan(S()));await pp.lgEngSet('classic');check('7 a try changes nothing',(await meta()).opts.eng==='new')}}
 d=await meta();await pp.lnPull({force:true});check('8 a new season ('+d.season+'): kept, and open to a switch again',d.season===2&&d.opts.eng==='new'&&pp.lgEngOf(S())==='new'&&pp.lgEngCan(S()));
 await f.pp.lnPull({force:true});await pp.lgEngSet('classic');await f.pp.lnPull();check('9 the commissioner switches: the friend sees PIXEL after the next pull',f.pp.lgEngOf(f.S())==='classic');
 process.exit(summary('v580c')?0:1)})().catch(e=>{console.log('FAIL '+e.stack);process.exit(1)});
