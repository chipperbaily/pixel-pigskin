/* v2.98 check (Dec 6, 2026): a LINKED league (layout 2, an account league) can dress MY team.
   The cloud is HQ's lg-cloud with HQ's fake Firestore and the hq09 rules (they refuse what the rules refuse); two devices of one account.
   Run: NODE_PATH=/tmp/nm/node_modules node v298.js */
const H=require('./lk/lkh.js'),{check,summary,sleep,GOOGLE_A}=H;
const jj=x=>JSON.stringify(x===undefined?null:x);
async function device(world,label){
 const env=H.make({}),pp=env.pp,sdk=world.F.makeSdk(world.store,{google:GOOGLE_A});sdk.setGoogleUser(GOOGLE_A);await sdk.F.signInWithPopup();
 const app=sdk.A.initializeApp({},label),db=sdk.X.getFirestore(app),ad=pp.LNC.makeSdkAdapter(sdk.X,db),uid=sdk.currentUser().uid;
 pp.LN.test={ad:ad,uid:uid,email:GOOGLE_A.email};return{env,pp,ad,uid,label}}
(async()=>{
 const world=await H.newWorld();world.store.rules='hq09';
 const A=await device(world,'A'),pp=A.pp,me=2,other=5,D=A.env.w.document,$=id=>D.getElementById(id);
 const L=pp.stdDraft('LOOK LEAGUE','NFL');
 await pp.acCreate(L,me);
 const S=()=>pp.S(),lg=S().lnk.lg,code=S().lnk.code,P=pp.LNC.PATH;
 check('1: the account league is layout 2 (l2)',!!S().lnk.l2);
 const otherNm0=S().std.teams[other].nm,otherLk0=jj(S().std.teams[other].lk),meNm0=S().std.teams[me].nm;
 /* v5.94 (#593): LOOK opens MY TEAM (mte.js) on my team */
 pp.openLook();const tap=a=>{const e=D.querySelector('#rt [data-mt="'+a+'"]');if(!e)throw new Error('no '+a);e.click()},any=(i,v)=>{tap('pal:'+i);const e=$('mtany');e.value=v;e.dispatchEvent(new A.env.w.Event('change',{bubbles:true}));tap('palx')};
 tap('p:colors');check('2: LOOK opens MY TEAM on my team in a linked league',!!D.querySelector('#rt.on .mte')&&D.querySelector('#rt .mtnb b').textContent===S().lg.teams[me].name);
 tap('p:teams');check('3: TEAMS has no way to the other teams of a linked league',!D.querySelector('#rt [data-mt="others"]')&&/LOOK LEAGUE/.test($('rt').textContent),$('rt').textContent.slice(-160));
 tap('back');tap('p:colors');
 tap('name');$('rtnm').value='look test fc';tap('nameok');
 check('6: the new team name is in my team of the league record, nothing else changed',S().std.teams[me].nm==='LOOK TEST FC'&&S().std.teams[other].nm===otherNm0&&jj(S().std.teams[other].lk)===otherLk0,S().std.teams[me].nm);
 any(0,'#123abc');any(1,'#ffcc00');
 check('7: the colors went into the record (lk) for my team only',jj(S().std.teams[me].lk)===jj({c:'#123abc',d:'#ffcc00'})&&jj(S().std.teams[other].lk)===otherLk0,jj(S().std.teams[me].lk));
 tap('back');tap('s:sp:1');tap('p:uniforms');tap('new');
 const lo=S().std.teams[me].lo;
 check('9: my own uniform is in the record (lo) and the league marks it to send (xd, xl)',!!lo&&lo.wd.jersey.some(j=>j.o)&&!!lo.wd.k&&S().lnk.xd===1&&S().lnk.xl===1,jj(lo&&lo.wd.sel)+' '+S().lnk.xd+' '+S().lnk.xl);
 /* a pull BEFORE the push must not wipe the look */
 const cl0=(await A.ad.get(P.team(lg,me))).data;
 await pp.lnPull({force:true});
 check('11: a pull before the push keeps the look (name, colors, own uniform)',S().std.teams[me].nm==='LOOK TEST FC'&&jj(S().std.teams[me].lk)===jj({c:'#123abc',d:'#ffcc00'})&&!!S().std.teams[me].lo&&S().std.teams[me].lo.wd.jersey.some(j=>j.o),S().std.teams[me].nm);
 check('12: nothing is in the cloud yet',(await A.ad.get(P.team(lg,me))).data.nm===cl0.nm);
 /* the push */
 await pp.lnFlush({force:true});
 const td=(await A.ad.get(P.team(lg,me))).data;
 check('13: MY team document now has the name, colors and wardrobe (the rules took it)',td.nm==='LOOK TEST FC'&&jj(td.lk)===jj({c:'#123abc',d:'#ffcc00'})&&!!td.lo&&td.lo.wd.jersey.some(j=>j.o),td.nm+' '+jj(td.lk));
 check('14: the send marks are cleared (xd, xl)',!S().lnk.xd&&!S().lnk.xl,S().lnk.xd+' '+S().lnk.xl);
 const od=(await A.ad.get(P.meta(lg))).data;
 check('15: the other teams in the cloud are unchanged (name of team '+other+')',(od.ts&&od.ts[other]?od.ts[other].nm:otherNm0)===otherNm0);
 /* a second device of the same account sees it */
 const B=await device(world,'B');await B.pp.lnEnter(lg,code,me,'CHIPPER',B.uid,B.ad);
 const tb=B.pp.S().std.teams[me];
 check('16: a second device enters and has the same name, colors and own uniform',tb.nm==='LOOK TEST FC'&&jj(tb.lk)===jj({c:'#123abc',d:'#ffcc00'})&&!!tb.lo&&tb.lo.wd.jersey.some(j=>j.o)&&jj(tb.lo)===jj(S().std.teams[me].lo),tb.nm);
 /* an older linked league (layout 1) stays closed */
 S().lnk.l2=0;pp.HOME.tab='';pp.HOME.cz=null;D.getElementById('rt').classList.remove('on');pp.openLook();
 check('18: a layout 1 linked league keeps LOOK closed',!D.querySelector('#rt.on'));
 S().lnk.l2=1;
 process.exit(summary('v298')?0:1)})().catch(e=>{console.log('CRASH',e&&e.stack||e);process.exit(1)});
