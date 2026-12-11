const PPV=require('./ver.js');
/* v2.81 suite (Dec 1, 2026): THE PLAYBOOK GOES WITH THE ACCOUNT (plan claude/pixel-pigskin-account-playbook-plan.md section 8).
   1 a new account: the phone's book goes up once    2 a second phone with the same routes: nothing asked    3 a different book: the question, both answers, the other one kept for RESTORE MINE
   4 an edit on A shows on B (the same array)    5 offline edits on both: the later wins, the other is restorable    6 no " 2" copy over 50 rounds    7 signed out: as before
   8 a league pull does not change the phone book    9 the league pb equals the account book    10 40 plays stay under 20 KB    11 migration of a v2.78 phone
   plus: a book that cannot be read is left alone, a busy screen waits, a change made meanwhile is never overwritten blind.
   Run: sh lkrun.sh v281.js   (jsdom + HQ's in-memory Firestore with the account-playbook rule) */
const H=require('./lk/lkh.js'),{check,summary,GOOGLE_A}=H;const fs=require('fs');
const INDEX=process.env.PP_INDEX||'/home/claude/pp/index.html';
const GOOGLE_B={uid:'uidBobBBBBBBBBBBBBBB2',email:'bob@example.com',displayName:'Bob'};
const src=fs.readFileSync(INDEX,'utf8');
check('0: APP_VERSION 2.81',PPV.ver('2.81').test(src));check('0: sw.js pp-v51',PPV.sw('51').test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')));
const mkp=(name,x)=>({name,p:[0,1,2,3,4].map(k=>({x:x+k,y:2,t:'r',d:1,f:0}))});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function device(world,label,user,o){
 o=o||{};const env=H.make({index:INDEX}),pp=env.pp;env.w.__TITLE=true;
 if(user){const sdk=world.F.makeSdk(world.store,{google:user});sdk.setGoogleUser(user);await sdk.F.signInWithPopup();
  const app=sdk.A.initializeApp({},label),db=sdk.X.getFirestore(app),ad=pp.LNC.makeSdkAdapter(sdk.X,db),uid=sdk.currentUser().uid;
  pp.LN.test={ad,uid,email:user.email};return{env,pp,w:env.w,ad,uid,doc:env.w.document}}
 return{env,pp,w:env.w,doc:env.w.document}}
const path=uid=>'users/'+uid+'/playbook/book';
const names=pp=>pp.pbList().map(p=>p.name);
const edit=(pp,play)=>{pp.pbList().push(play);pp.pbFlush()};
const setBook=(pp,plays)=>{const l=pp.pbList();l.splice(0,l.length,...plays);pp.pbFlush()};
const loadKey=(dev,o)=>{dev.w.localStorage.setItem('pixelPigskin.playbook',JSON.stringify(o));const P=dev.pp.PBK;P.list=null;P.s='';P.cs=null;P.t=0;P.st=0;P.au='';P.by='';dev.pp.pbList()};
const sig=l=>JSON.stringify(l.map(p=>JSON.stringify(p.p.map(s=>[s.x,s.y,s.t,s.d,s.f]))).sort());
(async()=>{
 /* 1. a new account: the phone's book goes up once */
 const world=await H.newWorld(),A=await device(world,'A',GOOGLE_A),pp=A.pp,P=path(A.uid);
 edit(pp,mkp('ZED ONE',10));const t1=pp.PBK.t;
 check('1: an edit sets the edit time',t1>0);
 let w0=world.store.writes;await pp.pbSync('x',true);
 let d=await A.ad.get(P);
 check('1: the account has the book (n='+(d.data&&d.data.n)+')',d.exists&&d.data.n===pp.pbList().length&&d.data.plays.length===pp.pbList().length&&d.data.t===t1,JSON.stringify([d.exists,d.data&&d.data.n,d.data&&d.data.t,t1,pp.pbList().length,pp.PBK.res]));
 check('1: the doc has only the five fields',d.exists&&Object.keys(d.data).sort().join()==='by,libv,n,plays,t');
 check('1: one write, and the phone is tied to the account (st=t)',world.store.writes-w0===1&&pp.PBK.st===t1&&pp.PBK.au===A.uid.slice(0,16),JSON.stringify([world.store.writes-w0,pp.PBK.st,t1,pp.PBK.au]));
 w0=world.store.writes;await pp.pbSync('x',true);await pp.pbSync('x',true);
 check('1: syncing again writes nothing',world.store.writes===w0);
 const stored=JSON.parse(A.w.localStorage.getItem('pixelPigskin.playbook'));
 check('1: the device key holds t, st, au and by next to the plays',stored.t===t1&&stored.st===t1&&stored.au===A.uid.slice(0,16)&&/^[a-z0-9]{8}$/.test(stored.by)&&Array.isArray(stored.plays));
 /* 2. a second phone with the same routes (other names, other order): nothing is asked */
 const B=await device(world,'B',GOOGLE_A);
 {const l=A.pp.pbList().map(p=>JSON.parse(JSON.stringify(p))).reverse();l.forEach((p,i)=>p.name='B'+i);loadKey(B,{v:1,libv:A.pp.PBK.libv,c:278,plays:l})}
 await B.pp.pbSync('x',true);
 check('2: same routes: no question',!B.pp.PBK.ask&&!B.pp.pbAskHtml());
 check('2: the phone now has the account\'s book and is tied to it',sig(B.pp.pbList())===sig(pp.pbList())&&B.pp.PBK.au===A.uid.slice(0,16)&&B.pp.PBK.st===t1);
 /* 2b. a NEW phone (only the built-in plays) takes the account's book without a question */
 const N=await device(world,'N',GOOGLE_A);
 const nSeed=N.pp.pbList().length;await N.pp.pbSync('x',true);
 check('2b: a new phone takes the account\'s book silently ('+nSeed+' to '+N.pp.pbList().length+')',!N.pp.PBK.ask&&sig(N.pp.pbList())===sig(pp.pbList())&&!N.pp.pbLost());
 /* 3. a different book: the question (phone C, own plays, edited) */
 const C=await device(world,'C',GOOGLE_A);
 setBook(C.pp,[mkp('MINE A',200),mkp('MINE B',300)]);const cOld=sig(C.pp.pbList()),aBook=sig(pp.pbList());
 await C.pp.pbSync('x',true);
 check('3: different books: the question waits, nothing changed yet',!!C.pp.PBK.ask&&sig(C.pp.pbList())===cOld&&C.pp.PBK.res==='ASKING THE OWNER');
 C.pp.ttlShow(true);const ttl=()=>C.doc.getElementById('ttl').textContent.replace(/\s+/g,' ');
 check('3: HOME shows the question with both counts',/DIFFERENT PLAYBOOKS/i.test(ttl())&&/KEEP THE ACCOUNT'S \(\d+ PLAYS\)/i.test(ttl())&&/KEEP THIS PHONE'S \(2 PLAYS\)/i.test(ttl()));
 C.doc.querySelector('#ttl [data-pb=acct]').click();await sleep(50);
 check('3: KEEP THE ACCOUNT\'S: the phone has the account\'s book',sig(C.pp.pbList())===aBook&&!C.pp.PBK.ask);
 check('3: and its own book is kept once',!!C.pp.pbLost()&&sig(C.pp.pbLost().plays)===cOld);
 C.pp.openBook?0:0;C.pp.hsEnsureS&&C.pp.hsEnsureS();
 check('3: the BOOK screen offers RESTORE MINE',/restore mine/i.test(C.pp.pbLostHtml()),C.pp.pbLostHtml().slice(0,300));
 C.doc.body.insertAdjacentHTML('beforeend',C.pp.pbLostHtml());C.doc.querySelector('[data-pb=restore]').click();await sleep(20);
 check('3: RESTORE MINE brings the phone\'s old book back as the newest edit',sig(C.pp.pbList())===cOld&&!C.pp.pbLost()&&C.pp.PBK.t>C.pp.PBK.st);
 await C.pp.pbSync('x',true);d=await C.ad.get(P);
 check('3: and it goes up to the account',sig(d.data.plays)===cOld&&C.pp.PBK.st===C.pp.PBK.t);
 /* 3b. the other answer: KEEP THIS PHONE'S (phone D with its own book) */
 const D=await device(world,'D',GOOGLE_A);
 setBook(D.pp,[mkp('DEE ONE',500),mkp('DEE TWO',600),mkp('DEE THREE',700)]);const dBook=sig(D.pp.pbList());
 await D.pp.pbSync('x',true);D.pp.ttlShow(true);
 D.doc.querySelector('#ttl [data-pb=phone]').click();await sleep(120);
 d=await D.ad.get(P);
 check('3b: KEEP THIS PHONE\'S: the account now has D\'s book',sig(d.data.plays)===dBook&&D.pp.PBK.st===d.data.t&&!D.pp.PBK.ask);
 check('3b: the account\'s old book is kept once on D',!!D.pp.pbLost()&&sig(D.pp.pbLost().plays)===cOld);
 /* 4. an edit on one phone shows on the other (the same array) */
 const Bref=B.pp.pbList();await B.pp.pbSync('x',true);   /* B takes D's book */
 check('4: B has D\'s book',sig(B.pp.pbList())===dBook);
 edit(D.pp,mkp('DEE FOUR',800));await D.pp.pbSync('edit');
 await B.pp.pbSync('front',true);
 check('4: the edit on D shows on B after the app comes to the front',names(B.pp).includes('DEE FOUR')&&sig(B.pp.pbList())===sig(D.pp.pbList()));
 check('4: B\'s book is the same array object (the open league keeps pointing at it)',B.pp.pbList()===Bref);
 check('4: a take is not an edit (B\'s t is the account\'s t, no unsent edit)',B.pp.PBK.t===B.pp.PBK.st);
 /* 5. offline edits on both: the later wins, the other is restorable */
 D.pp.pbLostOk();B.pp.pbLostOk();
 /* 5a. the phone that edited earlier syncs first: its book is in the account, the later one replaces it (and keeps the replaced one once) */
 await sleep(5);edit(D.pp,mkp('FROM D',900));const tD=D.pp.PBK.t;await sleep(5);edit(B.pp,mkp('FROM B',1000));const tB=B.pp.PBK.t;
 check('5: B\'s edit is later than D\'s',tB>tD);
 await D.pp.pbSync('x',true);await B.pp.pbSync('x',true);d=await B.ad.get(P);
 check('5: B edited later and wins: the account has B\'s book',d.data.plays.some(p=>p.name==='FROM B')&&!d.data.plays.some(p=>p.name==='FROM D')&&d.data.t===tB);
 check('5: the book B replaced (D\'s) is kept once on B, not lost',!!B.pp.pbLost()&&B.pp.pbLost().plays.some(p=>p.name==='FROM D')&&/replaced a different one/i.test(B.pp.pbLostHtml())&&/restore it/i.test(B.pp.pbLostHtml()));
 await D.pp.pbSync('x',true);
 check('5: D (nothing unsent) takes B\'s book',names(D.pp).includes('FROM B')&&!names(D.pp).includes('FROM D')&&!D.pp.pbLost());
 check('5: nothing is merged: FROM B once, no play from both',names(D.pp).filter(n=>n==='FROM B').length===1&&!names(D.pp).includes('FROM D'));
 B.pp.pbRestore();await B.pp.pbSync('x',true);await D.pp.pbSync('front',true);
 check('5: RESTORE IT on B: D\'s old book is the newest, D gets it',names(D.pp).includes('FROM D')&&!names(D.pp).includes('FROM B'));
 /* 5b. the later phone syncs first: the earlier one, syncing second, loses and keeps its own book once */
 await B.pp.pbSync('front',true);
 await sleep(5);edit(D.pp,mkp('D EARLY',1100));await sleep(5);edit(B.pp,mkp('B LATE',1200));
 await B.pp.pbSync('x',true);await D.pp.pbSync('x',true);
 check('5b: D lost: it has B\'s book',names(D.pp).includes('B LATE')&&!names(D.pp).includes('D EARLY'));
 check('5b: D\'s own book is kept (with D EARLY) and the BOOK line offers RESTORE MINE',!!D.pp.pbLost()&&D.pp.pbLost().plays.some(p=>p.name==='D EARLY')&&/another phone changed your playbook/i.test(D.pp.pbLostHtml())&&/restore mine/i.test(D.pp.pbLostHtml()));
 D.pp.pbRestore();await D.pp.pbSync('x',true);await B.pp.pbSync('front',true);
 check('5b: RESTORE MINE on D: D\'s book is the newest and B gets it',names(B.pp).includes('D EARLY')&&!names(B.pp).includes('B LATE'));
 /* 6. no " 2" copy is ever made by sync over 50 rounds */
 let bad=0;for(let i=0;i<50;i++){const X=i%2?B:D,Y=i%2?D:B;edit(X.pp,mkp('R'+i,2000+i*10));await sleep(2);await X.pp.pbSync('x',true);await Y.pp.pbSync('x',true);
  if(i%7===3){const l=X.pp.pbList();if(l.length>6){l.splice(2,1);X.pp.pbFlush();await X.pp.pbSync('x',true);await Y.pp.pbSync('x',true)}}}
 for(const X of[B,D]){const n=names(X.pp);if(n.some(s=>/ \d$/.test(s)&&!/^R\d+$/.test(s)&&!/^PLAY \d+$/.test(s)))bad++;if(new Set(n).size!==n.length)bad++}
 check('6: 50 rounds: no " 2" copies and no repeated name ('+bad+' bad)',bad===0);
 await B.pp.pbSync('x',true);await D.pp.pbSync('x',true);
 check('6: both phones end equal to the account',sig(B.pp.pbList().slice(0,120))===sig(D.pp.pbList().slice(0,120)));
 /* 7. signed out: the book works as before, nothing is sent, nothing is lost */
 const O=await device(world,'O',null);const r0=world.store.reads,w1=world.store.writes;
 edit(O.pp,mkp('OFFLINE ONE',3000));await O.pp.pbSync('x',true);
 check('7: signed out: no cloud call at all, the edit is stored on the phone',world.store.reads===r0&&world.store.writes===w1&&JSON.parse(O.w.localStorage.getItem('pixelPigskin.playbook')).plays.some(p=>p.name==='OFFLINE ONE'));
 {const lsK=JSON.parse(O.w.localStorage.getItem('pixelPigskin.playbook'));check('7: the key is the old shape plus the edit time only (no au)',lsK.t>0&&lsK.au===''&&lsK.st===0)}
 /* sign out after being signed in loses nothing: C keeps its book when the sign-in hint goes */
 {const nb=sig(C.pp.pbList());C.pp.LN.test=null;await C.pp.pbSync('x',true);check('7: sign-out keeps the phone\'s book',sig(C.pp.pbList())===nb)}
 /* 8. a league pull does not change the phone book */
 {const E=await device(world,'E',GOOGLE_A);await E.pp.pbSync('x',true);const before=sig(E.pp.pbList()),n0=E.pp.pbList().length;
  E.pp.lnXApply({lnk:{}},{pb:{plays:[mkp('FRIEND PLAY',7000),mkp('FRIEND TWO',7100)],libv:99},stx:{relief:1}});
  check('8: a pulled pb (a friend\'s plays) is not merged ('+n0+' plays before, '+E.pp.pbList().length+' after)',E.pp.pbList().length===n0&&sig(E.pp.pbList())===before)}
 /* 9. the league pb equals the account book (the first 120, v3.04) */
 {d=await A.ad.get(P);await pp.pbSync('x',true);d=await A.ad.get(P);const enc={plays:pp.pbList().slice(0,120)};  /* v2.88: encPlaybook is gone; the account book holds the same first 120 (v3.04) */
  check('9: the account book is the same plays as the device playbook',sig(enc.plays)===sig(d.data.plays.slice(0,120)))}
 /* 10. 120 plays stay under 32 KB (v3.04: the limit is 120; it was 80 plays under 24 KB) */
 {const F=await device(world,'F',GOOGLE_B),Fp=path(F.uid);setBook(F.pp,Array.from({length:120},(_,i)=>mkp('PLAY '+(i+1),i*10)));await F.pp.pbSync('x',true);d=await F.ad.get(Fp);
  check('10: 120 plays in the account: '+JSON.stringify(d.data).length+' characters (under 32000)',d.data.n===120&&JSON.stringify(d.data).length<32000);
  /* a book with more than 120 plays sends the first 120 */
  edit(F.pp,mkp('PLAY 121',999));await F.pp.pbSync('edit');d=await F.ad.get(Fp);check('10: the account never holds more than 120 plays ('+d.data.plays.length+')',d.data.plays.length===120&&d.data.n===120)}
 /* 11. migration: a v2.78 phone (old key, no stamps) and no account document */
 {const GOOGLE_C={uid:'uidCarolCCCCCCCCCCCC3',email:'carol@example.com',displayName:'Carol'};const G=await device(world,'G',GOOGLE_C);
  const old={v:1,libv:3,c:278,plays:[mkp('OLD ONE',4000),mkp('OLD TWO',4100)]};loadKey(G,old);
  const Gp=path(G.uid);d=await G.ad.get(Gp);const had=d.exists;
  check('11: the phone loads an old key with t=0',G.pp.pbList().length===2&&G.pp.PBK.t===0&&G.pp.PBK.st===0&&G.pp.PBK.au==='');
  await G.pp.pbSync('x',true);d=await G.ad.get(Gp);
  check('11: it goes up (t made once), the key now has the stamps and keeps its old fields',(!had||d.exists)&&d.exists&&d.data.n===2&&d.data.t>0&&JSON.parse(G.w.localStorage.getItem('pixelPigskin.playbook')).c===278&&G.pp.PBK.st===d.data.t)}
 /* 12. a book in the account that cannot be read is left alone */
 {const H2=await device(world,'H',GOOGLE_B);setBook(H2.pp,[mkp('H ONE',5000)]);const hp=path(H2.uid);
  world.store.docs.set(hp,{data:{plays:'oops',t:'x'}});const keep=JSON.stringify(world.store.docs.get(hp).data),was=sig(H2.pp.pbList());
  await H2.pp.pbSync('x',true);
  check('12: an unreadable account book is left alone, the phone keeps its own',JSON.stringify(world.store.docs.get(hp).data)===keep&&sig(H2.pp.pbList())===was&&/NOT READABLE/.test(H2.pp.PBK.res))}
 /* 13. a busy screen waits: the designer is open, the account's book is applied when the screen is safe */
 {const J=await device(world,'J',GOOGLE_A);await J.pp.pbSync('x',true);   /* tied, same as the account */
  {const l=D.pp.pbList();l.splice(0,l.length-30);D.pp.pbFlush()}edit(D.pp,mkp('WHILE BUSY',6000));await sleep(3);await D.pp.pbSync('x',true);
  J.pp.UI.scr='pd';const jn=names(J.pp).length;await J.pp.pbSync('x',true);
  check('13: with the designer open the book does not change ('+J.pp.PBK.res+')',names(J.pp).length===jn&&!names(J.pp).includes('WHILE BUSY'));
  J.pp.UI.scr='menu';await J.pp.pbSync('x',true);
  check('13: back on a safe screen it is applied',names(J.pp).includes('WHILE BUSY'),JSON.stringify([J.pp.PBK.res,J.pp.PBK.t,J.pp.PBK.st,names(J.pp).slice(-3),(await J.ad.get(path(J.uid))).data.plays.slice(-3).map(p=>p.name)]))}
 /* 14. a change made meanwhile is never overwritten blind: A has an unsent edit, another phone writes a NEWER book between A's read and A's write */
 {const K=await device(world,'K',GOOGLE_A),Kp=path(K.uid);await K.pp.pbSync('x',true);
  edit(K.pp,mkp('K EDIT',8000));const orig=K.pp.LN.test.ad.transaction;let hit=0;
  K.pp.LN.test.ad.transaction=async fn=>{if(!hit++){const cur=(await K.ad.get(Kp)).data;await K.ad.set(Kp,Object.assign({},cur,{t:Date.now()+100000,by:'other',plays:cur.plays.slice(0,cur.plays.length-1).concat([mkp('NEWER ELSEWHERE',8100)]),n:cur.n}))}return orig(fn)};
  await K.pp.pbSync('x',true);d=await K.ad.get(Kp);
  check('14: the newer book in the account was not overwritten blind',d.data.plays.some(p=>p.name==='NEWER ELSEWHERE')&&d.data.by==='other');
  check('14: the phone took it and kept its own edit once for RESTORE MINE',names(K.pp).includes('NEWER ELSEWHERE')&&!!K.pp.pbLost()&&K.pp.pbLost().plays.some(p=>p.name==='K EDIT'))}
 /* 15. REPORT has the new line, with no account id in it */
 {const r=A.pp.buildReport('');const l=(r.split('\n').find(x=>/^ACCOUNT PLAYBOOK/.test(x))||'');
  check('15: REPORT has an ACCOUNT PLAYBOOK line ('+l.slice(0,120)+')',/SIGNED IN YES/.test(l)&&/LAST EDIT 20\d\d-/.test(l)&&/LAST RESULT/.test(l));
  check('15: and it holds no account id and no e-mail',!r.includes(A.uid)&&!/chipper@example/i.test(r)&&!r.includes(A.uid.slice(0,16)))}
 const ok=summary('v281');process.exit(ok?0:1)
})().catch(e=>{console.log('CRASH',e&&e.stack||e);process.exit(2)});
