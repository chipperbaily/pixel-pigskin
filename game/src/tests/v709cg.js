/* #925 */

const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');
let fails=0,nchk=0;const ok=(c,m)=>{nchk++;console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
const info=m=>console.log('INFO '+m);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function until(f,m,ms){const t0=Date.now();ms=ms||4000;for(;;){let v;try{v=f()}catch(e){v=false}if(v)return true;if(Date.now()-t0>ms){ok(false,'TIMEOUT waiting for: '+m);return false}await sleep(3)}}

const INDEX=process.env.PP_INDEX||'/home/claude/pp/index.html'; /* PP_INDEX lets the suite be run against a modified COPY (mutation checks) */
const RAW=fs.readFileSync(INDEX,'utf8');
const HTML=RAW.replace(/<link[^>]*>/g,'').replace(/<script>\/\* font:[\s\S]*?<\/script>/,'');
let SCRIPT=RAW.split('<script>').pop().split('</script>')[0];
const nImp=SCRIPT.split('import(base+').length-1;
SCRIPT=SCRIPT.split('import(base+').join('__cgImp(base+');

const ALPHA='ABCDEFGHJKMNPQRSTUVWXYZ23456789'; /* the 31-character alphabet from the spec (no 0 O 1 I L) */
const CODE_RE=/(?:[A-HJKMNP-Z2-9]{4}-){3}[A-HJKMNP-Z2-9]{4}/i;
const OWN_RE=/^[A-HJKMNP-Z2-9]{4}(?:-[A-HJKMNP-Z2-9]{4}){3}$/;
const CLOUDKEY=/"(cloud|cg|recovery|code|owner|uid)[A-Za-z]*"\s*:|pixelPigskin\.cloud/i; /* a cloud FIELD (league names such as CLOUDY are fine) */
const WARN='THIS CODE OPENS THE LEAGUE ON ANY PHONE. KEEP IT FOR YOURSELF.';   /* v4.74 (#156): plain words */
const GATE='LEAGUE CODES WORK ON THE INSTALLED OR GITHUB VERSION';   /* v3.61: SAVES AND CODES still shows file backups off the game's address */
const NONET='THE CLOUD DID NOT ANSWER. TRY AGAIN IN A MINUTE';
const T0=1900000000000; /* fixed fake clock (ms) */
const MAXLEN=130000;

/* ---------- the fake Firebase (modules, Firestore with rules, anonymous sign-in) ---------- */
function makeFake(env){
 const {db,ctl,log}=env;
 const clone=o=>o==null?o:JSON.parse(JSON.stringify(o));
 const never=()=>new Promise(()=>{});
 const auth={currentUser:null,authStateReady:async()=>{}};
 env.auth=auth;
 const fail=(code,msg)=>{const e={code,message:msg};return e};
 /* the rules = firestore.rules as supplied (leagues/{code}): signed in; code is 4x4 of the code alphabet; keys exactly data/flag/updatedAt/owner/schema;
    data a PPSAVE1: string, 1..129999 chars; flag a string up to 64 chars or a bool; updatedAt a positive int not more than 5 minutes after SERVER time;
    create: owner==uid; update: owner unchanged and updatedAt never lower; get only (no list), no delete */
 const CODE_OK=/^[A-HJKMNP-Z2-9]{4}(-[A-HJKMNP-Z2-9]{4}){3}$/;
 const srvNow=()=>ctl.srv!=null?ctl.srv:ctl.now; /* the server clock; follows the device clock unless a test sets ctl.srv */
 const rule=(op,old,nu,uid,id)=>{
  if(!uid||!CODE_OK.test(id||''))return false;
  if(!nu||typeof nu!=='object')return false;
  const k=Object.keys(nu).sort().join(',');if(k!=='data,flag,owner,schema,updatedAt')return false;
  if(typeof nu.data!=='string'||nu.data.length<1||nu.data.length>=MAXLEN||!/^PPSAVE1:/.test(nu.data))return false;
  if(!((typeof nu.flag==='string'&&nu.flag.length<=64)||typeof nu.flag==='boolean'))return false;
  if(!Number.isInteger(nu.updatedAt)||nu.updatedAt<=0||nu.updatedAt>srvNow()+300000)return false;
  if(typeof nu.owner!=='string'||nu.schema!==1)return false;
  if(op==='set')return !old&&nu.owner===uid;
  return !!old&&nu.owner===old.owner&&nu.updatedAt>=old.updatedAt};
 const gate=async which=>{ /* which: 'op' (a Firestore call) */
  if(ctl.mode==='hang')return never();
  if(ctl.mode==='offline')throw fail('unavailable','Failed to get document because the client is offline.');
  if(ctl.mode==='leaky')throw fail('unavailable','Could not reach Cloud Firestore backend. Document leagues/'+ctl.leak+' project pixel-pigskin')};
 const snap=d=>({exists:()=>!!d,data:()=>clone(d)});
 const X={
  getFirestore:()=>({fs:1}),
  setLogLevel:l=>{log.logLevel=l},
  connectFirestoreEmulator:()=>{log.emu=(log.emu||0)+1},
  doc:(d,col,id)=>({col,id}),
  getDocFromServer:async ref=>{log.reads.push(ref.id);await gate();if(!CODE_OK.test(ref.id))throw fail('permission-denied','Missing or insufficient permissions.');return snap(db.get(ref.id))},
  runTransaction:async(d,fn)=>{
   await gate();const ws=[];
   const tx={get:async ref=>{log.reads.push(ref.id);return snap(db.get(ref.id))},set:(ref,o)=>ws.push(['set',ref.id,clone(o)]),update:(ref,o)=>ws.push(['update',ref.id,clone(o)])};
   const r=await fn(tx);
   if(ctl.mode==='refuse')throw fail('permission-denied','Missing or insufficient permissions. leagues/'+(ws[0]&&ws[0][1]));
   const uid=auth.currentUser&&auth.currentUser.uid;
   for(const [op,id,o] of ws){
    const old=db.get(id),nu=op==='set'?o:Object.assign({},old,o);
    if(!rule(op,old,nu,uid,id))throw fail('permission-denied','Missing or insufficient permissions. leagues/'+id)}
   for(const [op,id,o] of ws){const old=db.get(id);db.set(id,op==='set'?o:Object.assign({},old,o));log.writes.push({op,id,fields:Object.keys(o)})}
   return r}};
 const F={
  getAuth:()=>auth,
  connectAuthEmulator:()=>{log.emuAuth=(log.emuAuth||0)+1},
  signInAnonymously:async a=>{
   log.signIns++;
   if(ctl.mode==='hangauth')return never();
   if(ctl.mode==='signin')throw fail('auth/network-request-failed','Firebase: Error (auth/network-request-failed). key pixel-pigskin');
   a.currentUser={uid:env.uid};return{user:a.currentUser}}};
 const A={initializeApp:c=>{log.cfg=c;return{app:1}}};
 return{A,F,X}}

/* ---------- one game page (a "device") ---------- */
async function mkEnv(o){o=o||{};
 const env={db:o.db||new Map(),ctl:o.ctl||{mode:'ok',now:T0},uid:o.uid||'uid-A',
  log:{fetch:[],imp:[],con:[],writes:[],reads:[],setTO:[],signIns:0,logLevel:null}};
 const vc=new VirtualConsole();for(const k of['log','info','warn','error','debug','jsdomError'])vc.on(k,(...a)=>env.log.con.push(k+': '+a.map(String).join(' ')));
 const mods=makeFake(env);
 const dom=new JSDOM(HTML,{runScripts:'outside-only',pretendToBeVisual:true,url:o.url||'https://chipperbaily.github.io/',virtualConsole:vc,
  beforeParse(w){w.__PBPOFF=true;if(o.nowarm)w.__NOWARM=true;   /* v3.54: no sign-in warm-up (it would load the SDK before the import-failure case) */
   w.__PARKOFF=true;w.__SQOFF=true;w.__SVUOFF=true;w.__CGDUPOK=false;   /* v4.74 (#156): the restore-as-new checks below use a code that is on this phone; section 8 turns the same-phone answer back on */   /* v3.60: the automatic upload is tested in v360.js */
   const ctx=new Proxy({},{get:(t,k)=>k==='measureText'?(()=>({width:0})):(k in t?t[k]:(()=>{})),set:(t,k,v)=>{t[k]=v;return true}});
   w.HTMLCanvasElement.prototype.getContext=()=>ctx;
   let sd=(o.seed||20261119)|0; /* seeded Math.random: league generation is the same on every run, so the size search below is repeatable */
   w.Math.random=()=>{sd=sd+0x6D2B79F5|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
   for(const k of['Blob','Response','CompressionStream','DecompressionStream','TextEncoder','TextDecoder'])w[k]=globalThis[k];
   if(!w.crypto||!w.crypto.getRandomValues)w.crypto=require('crypto').webcrypto;
   w.fetch=async(u,op)=>{env.log.fetch.push({u:String(u),op});
    if(env.ctl.mode==='cdn'&&/gstatic/.test(String(u)))throw new TypeError('Failed to fetch');
    if(/gstatic/.test(String(u)))return{ok:true,type:'opaque'};
    return new Response('<script>const APP_VERSION="2.32";</script>')};
   w.__cgImp=async u=>{env.log.imp.push(String(u));
    if(env.ctl.mode==='import')throw new Error('Failed to fetch dynamically imported module '+u);
    return /firebase-app/.test(u)?mods.A:/firebase-auth/.test(u)?mods.F:mods.X}}});
 const w=dom.window;env.dom=dom;env.w=w;
 const realST=w.setTimeout.bind(w);
 w.setTimeout=(f,ms,...a)=>{env.log.setTO.push(ms);return realST(f,env.ctl.fast&&ms===10000?env.ctl.fast:ms,...a)};
 w.Date.now=()=>env.ctl.now;
 w.eval(SCRIPT);
 await sleep(5);
 env.pp=w.__pp;env.$=s=>w.document.querySelector(s);env.txt=s=>{const e=w.document.querySelector(s);return e?e.textContent.toUpperCase():''}; /* v2.11: menu text is sentence case since v2.08 ("No connection. Try again later"); these checks compare the words, so the text is read in caps. The case itself is checked by the sc() lines near the end of section 1 */
 env.tap=s=>{const b=w.document.querySelector(s);if(!b)throw new Error('no element '+s);b.click()};
 env.ls=()=>{const r=[];for(let i=0;i<w.localStorage.length;i++){const k=w.localStorage.key(i);let v=w.localStorage.getItem(k);if(k==='pixelPigskin.cloud'){try{const o=JSON.parse(v);for(const id in o.m){for(const f of ['w','f','ef','t'])delete o.m[id][f]}v=JSON.stringify(o)}catch(e){}}r.push([k,v])}return JSON.stringify(r.sort((a,b)=>a[0]<b[0]?-1:1))};   /* v3.60: the upload status fields (w, f, ef) of the cloud map may change on a failed upload */
 env.map=()=>JSON.parse(w.localStorage.getItem('pixelPigskin.cloud')||'null');
 env.idx=()=>JSON.parse(w.localStorage.getItem('pixelPigskin.idx')||'[]');
 env.slot=id=>w.localStorage.getItem('pixelPigskin.s.'+id);
 env.msg=()=>env.txt('#cgmsg');
 /* the screen: view, heading, buttons, typed text, disabled buttons (the message line is compared separately) */
 env.scr=()=>JSON.stringify({on:!!env.$('#cg.on'),h:env.txt('#cg h1'),b:[...w.document.querySelectorAll('#cg [data-cg]')].map(b=>b.dataset.cg+':'+(b.dataset.id||'')+(b.disabled?'!':'')),i:(env.$('#cgin')||{}).value||null,v:env.pp.cloudInfo().view});
 env.home=tab=>{env.pp.openMenu();if(tab==='help'){env.pp.HS.set='acct';env.pp.HS.home=true;env.pp.HS.more=true;env.pp.openSet()}else{env.pp.HOME.tab=tab;env.pp.renderHome()}};   /* v2.53: the CLOUD SAVE button is in SETTINGS > DEVICE */
 env.open=()=>{env.home('help');env.tap('#gset [data-cg=open]')};
 env.league=(name,mod)=>{const pp=env.pp;pp.lgNew(pp.lgMake(name,'NFL'),1);const S=pp.S();if(mod)mod(S);pp.saveNow();return S.id};
 env.reset=()=>{env.pp.setSpeed&&0;w.localStorage.clear();env.db.clear();env.ctl.mode='ok';env.ctl.now=T0;env.ctl.srv=null;env.ctl.fast=0;env.log.writes.length=0;env.log.reads.length=0;env.auth.currentUser=null};
 env.close=()=>{try{w.close()}catch(e){}};
 return env}

/* #925: one league with a backup code on two phones. A save from one phone must never quietly write over the weeks the other one played. Red with the old cg.js. */
(async()=>{const db=new Map(),ctl={mode:'ok',now:T0};const A=await mkEnv({db,ctl,uid:'uid-A'}),B=await mkEnv({db,ctl:{mode:'ok',now:T0},uid:'uid-B'});
const on=async code=>(await A.pp.decodeCode(db.get(code).data)).items[0].obj.season,tick=ms=>{A.ctl.now+=ms;B.ctl.now+=ms},played=(X,id,n)=>{if(X.pp.S().id!==id)X.pp.hmPlay(id);X.pp.S().season=n;X.pp.saveNow()},run=async X=>{await X.pp.cgAutoRun(true);await sleep(30)};
const idA=A.league('TWO PHONES',S=>{S.season=1});A.open();A.tap('#cg [data-cg=create][data-id="'+idA+'"]');await until(()=>A.txt('#cgcode'),'code');const code=A.txt('#cgcode');A.pp.cgShow('list');A.tap('#cg [data-cg=close]');
const d=(await B.pp.decodeCode(db.get(code).data));B.open();B.tap('#cg [data-cg=restore]');await until(()=>B.$('#cgin'),'box');B.$('#cgin').value=code;B.tap('#cg [data-cg=find]');await until(()=>B.$('#cg [data-cg=doit]'),'found');B.tap('#cg [data-cg=doit]');const idB=B.idx()[0].id;B.pp.hmPlay(idB);await sleep(30);
ok(B.pp.S().season===1,'phone B has the league by its code');
/* A plays on, B stays open and plays one game */
tick(3600000);played(A,idA,6);await run(A);ok(await on(code)===6,'phone A plays to season 6, its copy is online');
tick(3600000);played(B,idB,2);await run(B);
ok(await on(code)===6,'phone B, open all the time, plays a game: the season 6 online are still there ('+await on(code)+')');
ok(/A NEWER COPY/.test(B.txt('#cg')),'phone B is asked which one to keep');
ok(/choose/.test((B.pp.cgStatus(idB)||{}).t||''),'the status line says so');
const n=B.log.writes.length,rd=B.log.reads.length;tick(600000);B.pp.S().l=1;B.pp.saveNow();await run(B);ok(B.log.writes.length===n&&B.log.reads.length===rd,'while he has not chosen nothing is asked or written again');
/* USE NEWER */
if(B.$('#cg [data-cg=newer]'))B.tap('#cg [data-cg=newer]');await sleep(30);ok(B.pp.S().season===6,'USE NEWER: phone B goes on with season 6');const idB2=B.pp.S().id;
tick(600000);played(B,idB2,7);await run(B);ok(await on(code)===7,'... and its next game goes online');
/* the other way: KEEP THIS ONE */
tick(600000);played(A,idA,8);await run(A);ok(await on(code)===7&&/A NEWER COPY/.test(A.txt('#cg')),'phone A, behind by now, is asked too');
if(A.$('#cg [data-cg=keep]'))A.tap('#cg [data-cg=keep]');await run(A);ok(await on(code)===8,'KEEP THIS ONE: now its own copy goes online');ok(!/choose/.test(A.pp.cgStatus(idA).t),'the status line is normal again');
/* an answer that got lost is not another phone */
tick(600000);{const m=A.map();m.m[idA].u-=900000;A.w.localStorage.setItem('pixelPigskin.cloud',JSON.stringify(m))}played(A,idA,9);await run(A);ok(await on(code)===9,'my own upload whose answer was lost is no other phone');
/* A moves the league to his account: the old online copy says so, B is told and sends nothing more */
tick(600000);{const e=A.pp.cgGet(idA);A.pp.cgMovedMark(idA,'ABC234');await sleep(30);ok(db.get(code).flag==='moved','the old online copy is marked as moved')}
const seas=await on(code);tick(600000);B.pp.S().season=12;B.pp.saveNow();await run(B);ok(await on(code)===seas,'phone B sends nothing more');ok(/MOVED TO YOUR ACCOUNT/.test(B.txt('#cg')),'phone B is told');B.$('#cg [data-cg=close]')&&B.tap('#cg [data-cg=close]');
{const n=B.log.reads.length;B.pp.S().season=13;B.pp.saveNow();await run(B);ok(B.log.reads.length===n&&!/MOVED/.test(B.$('#cg.on')?B.txt('#cg'):''),'... once, and it plays on alone')}B.open();ok(/OLD COPY STAYS/.test(B.txt('#cg')),'SAVES says it too');
ok(!A.log.con.some(x=>/Error/.test(x))&&!B.log.con.some(x=>/Error/.test(x)),'no page errors');
console.log(fails?fails+' FAILED':'ALL PASS ('+nchk+' checks)');process.exit(fails?1:0)})().catch(e=>{console.log('FAIL CRASH',e.stack);process.exit(1)});
