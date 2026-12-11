const PPV=require('./ver.js');
/* v2.95 check (Dec 4, 2026): SEND REPORT goes to the admin. The button SEND TO ADMIN writes adminReports/{id} = {txt,t,v,by,from}, never users/{uid}/reports.
   Run: sh lkrun.sh v295.js   (jsdom + HQ's in-memory Firestore with the adminReports rule copied in) */
const H=require('./lk/lkh.js'),{check,summary,GOOGLE_A,sleep}=H;const fs=require('fs');
const INDEX=process.env.PP_INDEX||'/home/claude/pp/index.html';
const src=fs.readFileSync(INDEX,'utf8');
check('0: APP_VERSION 2.95 and sw.js pp-v65',PPV.ver('2.95').test(src)&&PPV.sw('65').test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')));
async function device(world,label,user){
 const env=H.make({index:INDEX}),pp=env.pp;env.w.__TITLE=true;
 if(user){const sdk=world.F.makeSdk(world.store,{google:user});sdk.setGoogleUser(user);await sdk.F.signInWithPopup();
  const app=sdk.A.initializeApp({},label),db=sdk.X.getFirestore(app),ad=pp.LNC.makeSdkAdapter(sdk.X,db),uid=sdk.currentUser().uid;
  pp.LN.test={ad,uid,email:user.email};return{env,pp,w:env.w,ad,uid,doc:env.w.document}}
 return{env,pp,w:env.w,doc:env.w.document}}
const $=(d,id)=>d.doc.getElementById(id);
async function send(d,words){const i=$(d,'rpin');i.value=words;i.dispatchEvent(new d.w.Event('input',{bubbles:true}));$(d,'rpsd').click();for(let k=0;k<60&&d.pp.RP.busy;k++)await sleep(20);await sleep(30);return $(d,'rpm').textContent}
const adminDocs=world=>[...world.store.docs.keys()].filter(k=>/^adminReports\/[^/]+$/.test(k));
const oldDocs=world=>[...world.store.docs.keys()].filter(k=>/^users\/[^/]+\/reports\//.test(k));
(async()=>{
 const world=await H.newWorld(),A=await device(world,'A',GOOGLE_A);
 A.pp.rpOpen();
 const btns=[...A.doc.querySelectorAll('#rp .row button')].map(b=>b.dataset.rp);
 check('1: buttons keep their order (send, copy, share, close) and the first says SEND TO ADMIN',btns.join()==='send,copy,share,close'&&$(A,'rpsd').textContent==='SEND TO ADMIN',btns.join()+' / '+$(A,'rpsd').textContent);
 check('1: the line under the buttons says the Google e-mail is sent',/SENT WITH YOUR GOOGLE E-MAIL SO THE ADMIN KNOWS WHO SENT IT\./i.test(A.doc.getElementById('rp').textContent));
 check('1: no SEND TO ME is left on the screen',!/SEND TO ME/i.test(A.doc.getElementById('rp').textContent));
 let m=await send(A,'The kicker froze on the 3rd play');
 let ks=adminDocs(world);
 check('2: one document in adminReports, none in users/{uid}/reports',ks.length===1&&oldDocs(world).length===0,ks.join()+' / '+oldDocs(world).join());
 const d=ks.length?world.store.docs.get(ks[0]).data:{};
 check('2: keys are by, from, t, txt, v',Object.keys(d).sort().join()==='by,from,t,txt,v',Object.keys(d).join());
 check('2: from is the signed-in Google e-mail',d.from===GOOGLE_A.email&&typeof d.from==='string',d.from);
 check('2: the text is the report the panel shows (no e-mail or uid inside it)',typeof d.txt==='string'&&d.txt.startsWith('PIXEL PIGSKIN PROBLEM REPORT')&&d.txt.includes('WHAT HAPPENED: The kicker froze on the 3rd play')&&!d.txt.includes(GOOGLE_A.email)&&!d.txt.includes(A.uid)&&d.txt.length<=20000);
 check('2: version is 2.95 and the time is now',/^2\.9[56]$/.test(d.v)&&Math.abs(Date.now()-d.t)<60000,d.v);
 check('2: the id is r + letters and digits',/^adminReports\/r[a-z0-9]{10,20}$/.test(ks[0]||''),ks[0]);
 check('2: the screen says SENT',/SENT/i.test(m),m);
 m=await send(A,'The kicker froze on the 3rd play');
 check('3: the same words are not sent twice',adminDocs(world).length===1&&/ALREADY SENT/i.test(m),m);
 m=await send(A,'It froze again on the 4th play');
 check('3: other words make a second document',adminDocs(world).length===2&&/SENT/i.test(m)&&!$(A,'rpsd').disabled);
 A.pp.LN.test={ad:A.ad,uid:A.uid,email:null};
 m=await send(A,'signed out try');
 check('4: not signed in with Google: the same note and nothing written',/SIGN IN WITH GOOGLE/i.test(m)&&/COPY REPORT/i.test(m)&&adminDocs(world).length===2,m);
 A.pp.LN.test={ad:{...A.ad,set:()=>Promise.reject({code:'permission-denied'})},uid:A.uid,email:GOOGLE_A.email};
 m=await send(A,'refused try');
 check('4: a refusal says the new rules may not be published yet',/REFUSED/i.test(m)&&/RULES MAY NOT BE PUBLISHED/i.test(m)&&!$(A,'rpsd').disabled,m);
 /* the fake rules (a copy of the candidate): the player cannot read, the admin can; update, delete, wrong from refused */
 {let denied=0;
  try{await A.ad.get(ks[0])}catch(e){denied++}
  try{await A.ad.update(ks[0],{txt:'changed'})}catch(e){denied++}
  try{await A.ad.set('adminReports/rmjx3k9a1abcde',{txt:'x',t:Date.now(),v:'2.95',by:'ab',from:'other@example.com'})}catch(e){denied++}
  check('5: the player cannot read, update, or send with another e-mail',denied===3,denied)}
 summary('v295');process.exit(0)
})().catch(e=>{console.log('FAIL crashed: '+(e&&e.stack||e));process.exit(1)});
