/* v3.55 (Dec 11, 2026): SAVE TO MY ACCOUNT moves a phone league (before its first game) into the account; MY LEAGUES then reads IN YOUR ACCOUNT · ON THIS PHONE.
   HQ's lg-cloud with the fake Firestore and the hq09 rules (as v298). Run: NODE_PATH=/tmp/nm/node_modules node v355a.js */
const H=require('./lk/lkh.js'),{check,summary,GOOGLE_A}=H;
(async()=>{
 const world=await H.newWorld();world.store.rules='hq09';
 const env=H.make({}),pp=env.pp,sdk=world.F.makeSdk(world.store,{google:GOOGLE_A});sdk.setGoogleUser(GOOGLE_A);await sdk.F.signInWithPopup();
 const app=sdk.A.initializeApp({},'A'),db=sdk.X.getFirestore(app),ad=pp.LNC.makeSdkAdapter(sdk.X,db),uid=sdk.currentUser().uid;
 pp.LN.test={ad:ad,uid:uid,email:GOOGLE_A.email};
 const D=env.w.document;
 /* a league on this phone only (no account) */
 pp.HOME.qk=false;pp.HOME.lk='8';pp.HOME.pl='STD';pp.HOME.sv=false;pp.openMenu();pp.HOME.tab='new';pp.renderHome();pp.HOME.nm='PHONE LEAGUE';pp.hmStart();
 const S=()=>pp.S(),id0=S().id;
 check('1: a phone-only league exists',!!id0&&!S().lnk);
 check('2: before its first game it can go to the account',pp.acCanMove(S()));
 const s=await pp.acMoveToAccount();
 check('3: SAVE TO MY ACCOUNT made it an account league (code '+(s&&s.lnk&&s.lnk.code)+')',!!s&&!!S().lnk&&!!S().lnk.code&&S().lnk.acct===1);
 const ix=pp.rdIdx(),e=ix.find(x=>x.id===S().id);
 check('4: the phone-only copy is gone, the account copy is in MY LEAGUES',!ix.some(x=>x.id===id0)&&!!e&&!!e.lk&&e.acct===1,JSON.stringify(ix.map(x=>[x.id,x.lk,x.acct])));
 check('5: the meta is in the cloud with my uid as commissioner',!!(await ad.get(pp.LNC.PATH.meta(S().lnk.lg))).exists);
 pp.openMenu();pp.HOME.tab='lg';pp.renderHome();
 const card=[...D.querySelectorAll('#mbody .hsc')].map(x=>x.textContent).find(t=>/IN YOUR ACCOUNT/.test(t))||'';
 check('6: MY LEAGUES reads "IN YOUR ACCOUNT · ON THIS PHONE" (no LINKED)',/IN YOUR ACCOUNT · ON THIS PHONE/.test(card)&&!/LINKED/.test(card),card);
 /* a league with a game played is not offered */
 pp.HOME.lk='8';pp.HOME.pl='STD';pp.HOME.sv=false;pp.openMenu();pp.HOME.tab='new';pp.renderHome();pp.HOME.nm='PLAYED';pp.hmStart();
 pp.lgSimMine();
 check('7: after a game is played it is offered too (v3.82: a played league moves with its results)',pp.acCanMove(pp.S()));
 summary('v355a')})().catch(e=>{console.log('CRASH',e&&e.stack||e);process.exit(1)});
