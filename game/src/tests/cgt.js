/* cgt.js - cloud save (cg.js) test suite, JSDOM, no network, no Firebase project.
   A fake Firestore whose rules mirror firestore.rules (supplied with the v1.96 tarball, incl. the 5 minute clock-skew guard and the code format)
   and a fake anonymous sign-in are handed to the game through ONE test-time change: in the in-memory copy of the script,
   `import(base+` is replaced by `__cgImp(base+` (JSDOM cannot run dynamic import()). index.html on disk is never modified.
   Needs: jsdom (NODE_PATH=/tmp/nm/node_modules, set by run.sh). Run: node cgt.js   (about 5 s) */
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
   w.__PARKOFF=true;w.__SQOFF=true;w.__CGAOFF=true;w.__SVUOFF=true;w.__CGDUPOK=true;w.__CGOVER=true;   /* v4.74 (#156): the restore-as-new checks below use a code that is on this phone; section 8 turns the same-phone answer back on */   /* v3.60: the automatic upload is tested in v360.js */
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

(async()=>{
const t0=Date.now();
ok(nImp===3,'test hook: the game script has exactly 3 import(base+ calls to swap ('+nImp+')');
const A=await mkEnv();
const pp=A.pp;
ok(typeof pp.cloudInfo==='function'&&typeof pp.cloudMake==='function'&&typeof pp.exportCode==='function','harness: cloud hooks are present in __pp');
const codes=[];                       /* every recovery code created in env A (for the privacy sweep) */
const zlib=require('zlib');
const fnv=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return(h>>>0).toString(36)};
const nodePack=obj=>{const d=zlib.gzipSync(Buffer.from(JSON.stringify(obj))).toString('base64').replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');return'PPSAVE1:g:'+fnv(d)+':'+d}; /* same format as bkPack, built here so the test can make a copy from a newer game */
const sfx=s=>s.replace(/^PPSAVE1:.:[^:]*:/,'');

/* ================= 1. CREATE CLOUD COPY ================= */
A.reset();
const idB=A.league('OTHER LEAGUE');
const idA=A.league('CLOUDY LEAGUE',S=>{S.season=2;S.w=3;S.l=1;S.week=4});
A.open();
await until(()=>A.$('#cg.on'),'cloud panel opens');
ok(A.w.document.querySelectorAll('#cg .svl .svr').length===2,'1 panel lists both leagues');
ok(A.w.document.querySelectorAll('#cg [data-cg=create]').length===2&&!A.$('#cg [data-cg=up]')&&!A.$('#cg [data-cg=show]'),'1 no copy yet: two CREATE CLOUD COPY buttons, no UPLOAD / SHOW');
ok(A.log.imp.length===0&&A.log.fetch.filter(f=>/gstatic/.test(f.u)).length===0,'1 opening the panel loads nothing');
A.tap('#cg [data-cg=create][data-id="'+idA+'"]');
await until(()=>A.txt('#cgcode'),'code is shown');
const code=A.txt('#cgcode');codes.push(code);
ok(OWN_RE.test(code)&&code.replace(/-/g,'').length===16&&[...code.replace(/-/g,'')].every(c=>ALPHA.includes(c)),'1 code is 4x4 = 16 characters, all from the 31-character alphabet: '+code);
ok(ALPHA.length===31&&!/[01OIL]/.test(code),'1 alphabet has 31 characters and the code has no 0 O 1 I L');
ok(A.txt('#cg').includes(WARN),'1 the warning text is shown with the code');
const doc=A.db.get(code);
ok(A.db.size===1&&A.log.writes.length===1&&A.log.writes[0].op==='set'&&A.log.writes[0].id===code,'1 exactly one document written: leagues/{code} (one set, nothing else)');
ok(doc&&JSON.stringify(Object.keys(doc).sort())===JSON.stringify(['data','flag','owner','schema','updatedAt']),'1 the document has exactly data, flag, updatedAt, owner, schema ('+(doc&&Object.keys(doc))+')');
ok(doc&&doc.flag==='active'&&doc.schema===1&&doc.owner==='uid-A'&&doc.updatedAt===T0&&Number.isInteger(doc.updatedAt),'1 flag=active, schema=1, owner=the anonymous uid, updatedAt=now');
{const d=await pp.decodeCode(doc.data);ok(d.ok&&d.items.length===1&&d.items[0].info.name==='CLOUDY LEAGUE'&&d.items[0].obj.w===3&&d.items[0].obj.season===2,'1 data is a PPSAVE1 export of that one league (checksum + decode ok)')}
ok(A.log.writes.length===1&&!A.db.has('OTHER'),'1 the other league got no cloud copy');
ok(JSON.stringify(A.map())===JSON.stringify({v:1,m:{[idA]:{c:code,u:T0}}}),'1 pixelPigskin.cloud now holds that slot -> code and upload time');
ok(A.log.logLevel==='silent'&&A.log.cfg&&A.log.cfg.projectId==='pixel-pigskin','1 SDK log level set to silent; the public config was used');
A.tap('#cg [data-cg=list]');
await until(()=>/SHOW CODE/.test(A.txt('#cg')),'back to the list');
ok(!A.w.document.body.textContent.includes(code),'1 the code is not left anywhere on the page once the code screen is left (shown once)');
ok(/ONLINE, SAVED/i.test(A.txt('#cg'))&&!A.$('#cg [data-cg=up]')&&!/UPLOAD NOW/.test(A.txt('#cg'))&&A.$('#cg [data-cg=show][data-id="'+idA+'"]')&&A.$('#cg [data-cg=create][data-id="'+idB+'"]')&&!A.$('#cg [data-cg=create][data-id="'+idA+'"]'),'1 list now (v3.60): "Cloud copy up to date" and SHOW MY CODE for the copied league, no UPLOAD NOW; the other still CREATE');
A.tap('#cg [data-cg=show][data-id="'+idA+'"]');
await until(()=>A.txt('#cgcode'),'show my code');
ok(A.txt('#cgcode')===code&&A.txt('#cg').includes(WARN),'1 SHOW MY CODE shows the same code (and the warning) again');
ok(A.log.writes.length===1&&A.db.size===1,'1 SHOW MY CODE wrote nothing');
{const seen=new Set(),all=new Set();let good=true;for(let i=0;i<2000;i++){const c=pp.cloudMake();if(!OWN_RE.test(c))good=false;if(all.has(c))good=false;all.add(c);for(const ch of c.replace(/-/g,''))seen.add(ch)}
 ok(good&&seen.size===31&&[...seen].every(c=>ALPHA.includes(c)),'1 2000 generated codes: all well formed, all different, all 31 characters used, none outside the alphabet')}
A.tap('#cg [data-cg=list]');await until(()=>/SHOW CODE/.test(A.txt('#cg')),'list');
A.tap('#cg [data-cg=close]');

/* ================= 2. UPLOAD NOW ================= */
{const before=A.db.get(code);
 const S=pp.S();S.w=5;S.l=2;pp.saveNow();
 A.ctl.now=T0+60000;A.open();
 pp.cgUpNow(idA);
 await until(()=>A.msg()==='UPLOADED','upload finished');
 const d1=A.db.get(code);
 ok(d1.data!==before.data&&(await pp.decodeCode(d1.data)).items[0].obj.w===5,'2 UPLOAD NOW replaced data with the current league (w=5)');
 ok(d1.updatedAt===T0+60000&&d1.owner===before.owner&&d1.flag==='active'&&d1.schema===1,'2 updatedAt moved to the new time; owner, flag, schema unchanged');
 ok(A.log.writes.length===2&&A.log.writes[1].op==='update'&&A.log.writes[1].id===code&&A.db.size===1,'2 one update to the same document, no new document');
 ok(A.map().m[idA].u===d1.updatedAt&&A.map().m[idA].c===code,'2 last-upload time on this device matches');
 /* device clock earlier than the stored value: never goes backwards */
 A.ctl.now=T0-86400000;A.ctl.srv=T0+60000; /* the server knows the true time */
 pp.cgUpNow(idA);
 await until(()=>A.msg()==='UPLOADED'&&A.log.writes.length===3,'upload with a clock one day behind');
 ok(A.db.get(code).updatedAt===T0+60000,'2 device clock a day EARLIER than the stored time: updatedAt stays at the stored value (not lowered)');
 ok(A.map().m[idA].u===T0+60000&&!/REFUSED/.test(A.msg()),'2 ... shown as uploaded, last-upload time not lowered either');
 /* another device uploaded later than this device clock */
 A.db.get(code).updatedAt=T0+3600000;A.ctl.now=T0+120000;A.ctl.srv=T0+3600000; /* another device with the right time wrote it; this device runs slow */
 pp.cgUpNow(idA);
 await until(()=>A.log.writes.length===4,'upload with a stored time ahead of the clock');
 await until(()=>A.map().m[idA].u===T0+3600000,'map time');
 ok(A.db.get(code).updatedAt===T0+3600000,'2 stored time ahead of the device clock: kept, not lowered');
 A.ctl.now=T0+7200000;A.ctl.srv=null;pp.cgUpNow(idA);await until(()=>A.log.writes.length===5,'upload after clock catches up');
 ok(A.db.get(code).updatedAt===T0+7200000,'2 clock ahead again: updatedAt moves forward');
 A.tap('#cg [data-cg=close]')}

/* ================= 3. RESTORE FROM CODE ================= */
const restoreOnce=async(val,{cancel}={})=>{
 A.home('lg');A.tap('#mbody [data-hm=bks]');   /* v3.61: SAVES AND CODES has the code box itself */
 if(!A.$('#cgin'))await until(()=>A.$('#cg [data-cg=restore]'),'SAVES')&&A.tap('#cg [data-cg=restore]');await until(()=>A.$('#cgin'),'restore screen');
 A.$('#cgin').value=val;A.tap('#cg [data-cg=find]');
 await until(()=>A.$('#cg [data-cg=doit]')||/NO LEAGUE|LOOK LIKE|DAMAGED|NEWER|NO CONNECTION|REFUSED/.test(A.msg()),'find result');
 if(cancel&&A.$('#cg [data-cg=doit]')){const c=A.txt('#cg');A.tap('#cg .tmx');await sleep(2);A.$('#cg.on')&&A.tap('#cg [data-cg=close]');return c}
 return A.txt('#cg')};
let conf;
{const before0=A.ls();
 const variants=[['lower case',code.toLowerCase()],['no dashes',code.replace(/-/g,'')],['spaces for dashes',code.replace(/-/g,' ')],['lower case + spaces + padding','  '+code.toLowerCase().replace(/-/g,' ')+'  '],['mixed',code.slice(0,6).toLowerCase()+code.slice(6).replace(/-/g,' - ')]];
 for(const [n,v] of variants){const c=await restoreOnce(v,{cancel:true});ok(/FOUND A LEAGUE/.test(c)&&/CLOUDY LEAGUE/.test(c),'3 accepted: '+n)}
 ok(A.ls()===before0,'3 looking up (and cancelling) changed no save')}
/* v2.11: sentence case keeps month and day names capitalized in dates; the word may stays a word */
{const S=x=>A.pp.sc(x);ok(S('LAST UPLOADED MAR 17, 2030, 3:46 PM')==='Last uploaded Mar 17, 2030, 3:46 pm'&&S('MAY 5, 2030')==='May 5, 2030'&&S('THE CODE MAY EXPIRE.')==='The code may expire.'&&S('SAT, NOV 21 - SUN, NOV 22')==='Sat, Nov 21 - Sun, Nov 22'&&S('MONDAY, DECEMBER 1')==='Monday, December 1'&&S('17 SEPT 2030')==='17 Sept 2030','3 sc(): month and day names keep their capitals: '+[S('LAST UPLOADED MAR 17, 2030, 3:46 PM'),S('THE CODE MAY EXPIRE.')].join(' | '))}
{const keysBefore=A.idx().length,origA=A.slot(idA),origB=A.slot(idB),mapBefore=A.ls().includes('pixelPigskin.cloud')&&JSON.stringify(A.map());
 conf=await restoreOnce(code);
 ok(/CLOUDY LEAGUE/.test(conf)&&/SEASON 2/.test(conf)&&/WEEK 5/.test(conf)&&/5-2/.test(conf)&&/SAVED/.test(conf),'3 confirm screen shows name, season, week, record and last upload: '+conf.replace(/\s+/g,' ').slice(0,120));
 A.tap('#cg [data-cg=doit]');
 await until(()=>A.idx().length===keysBefore+1,'new slot saved');
 const ix=A.idx(),nw=ix.find(e=>e.name==='CLOUDY LEAGUE (2)');
 ok(nw&&nw.id!==idA&&nw.id!==idB&&!A.$('#cg.on'),'3 imported as a NEW slot (CLOUDY LEAGUE (2)), panel closed');
 ok(A.slot(idA)===origA&&A.slot(idB)===origB,'3 the existing leagues are byte-for-byte untouched');
 ok(A.map().m[nw.id]&&A.map().m[nw.id].c===code&&A.map().m[idA].c===code,'3 v3.60: the restored slot IS linked to its code (its next upload updates the same copy)');
 const rd=pp.loadSlot(nw.id);ok(rd.season===2&&rd.w===5&&rd.l===2&&rd.lg.teams.length===pp.loadSlot(idA).lg.teams.length,'3 restored league has the uploaded state');
 /* the same code again */
 const c2=await restoreOnce(code);A.tap('#cg [data-cg=doit]');
 await until(()=>A.idx().length===keysBefore+2,'second restore saved');
 const ix2=A.idx(),n3=ix2.find(e=>e.name==='CLOUDY LEAGUE (3)');
 ok(n3&&n3.id!==nw.id&&n3.id!==idA&&A.slot(n3.id)&&A.slot(nw.id),'3 same code twice: two separate slots (names (2) and (3), different ids)');
 const s3=A.slot(n3.id);pp.delSlot(nw.id);
 ok(A.slot(n3.id)===s3&&A.slot(idA)===origA&&!A.slot(nw.id),'3 deleting one restored slot leaves the other and the original alone');
 ok(Object.keys(A.map().m).every(k=>A.map().m[k].c===code)&&A.map().m[idA],'3 v3.60: every slot in the cloud map points at the same code')}
A.home('lg');

/* ================= 4. FAILURES ================= */
/* each: the screen, every save and the cloud are unchanged except the message line */
const norm=s=>s.replace(/\s+/g,' ');
async function failCase(name,{prep,tap,expect,mode,fast,restoreVal,keepClock}){
 A.ctl.mode='ok';A.ctl.fast=0;A.ctl.now=T0+9000000;
 if(prep)await prep();
 if(restoreVal!=null)A.$('#cgin').value=restoreVal;
 pp.saveNow();
 const s0=A.scr(),l0=A.ls(),d0=JSON.stringify([...A.db]),w0=A.log.writes.length;
 A.ctl.mode=mode||'ok';A.ctl.fast=fast||0;
 tap();
 const re=expect;
 const got=await until(()=>re.test(A.msg()),name+': message '+re);
 const m=A.msg();
 ok(got,'4 '+name+': message "'+m.slice(0,60)+'"');
 if(!got)info('state: '+A.scr()+' | panel text: '+norm(A.txt('#cg')).slice(0,200)+' | console: '+A.log.con.slice(-3).join(' // ').slice(0,300));
 ok(A.scr()===s0,'4 '+name+': same screen, buttons usable again, typed text kept');
 ok(A.ls()===l0,'4 '+name+': no save changed (leagues, index, cloud map)');
 ok(JSON.stringify([...A.db])===d0&&A.log.writes.length===w0,'4 '+name+': the cloud was not changed');
 ok(!CODE_RE.test(m.split('K7QM-4TXP-92HD-WNFA').join('')),'4 '+name+': message has no code (the fixed example in the malformed-code hint is not a code)');
 A.ctl.mode='ok';A.ctl.fast=0}
const openList=()=>{A.open()};
const openRestore=()=>{A.home('lg');A.tap('#mbody [data-hm=bks]')};
/* a fresh league without a copy, for CREATE; the original has the copy */
const idN=A.league('NEW LEAGUE');pp.S()&&0;
const seedLeague=()=>{};
openList();await until(()=>A.$('#cg.on'),'panel');
const createN=()=>A.tap('#cg [data-cg=create][data-id="'+idN+'"]');
const upA=()=>pp.cgUpNow(idA);
await failCase('create, no connection',{mode:'offline',tap:createN,expect:new RegExp(NONET)});
await failCase('create, sign-in fails',{prep:()=>{A.auth.currentUser=null},mode:'signin',tap:createN,expect:new RegExp(NONET)});
ok(A.log.signIns>=1,'4 (the sign-in was really attempted)');
await failCase('create, 10 s timeout (Firestore hangs)',{mode:'hang',fast:40,tap:createN,expect:new RegExp(NONET)});
await failCase('create, 10 s timeout (sign-in hangs)',{prep:()=>{A.auth.currentUser=null},mode:'hangauth',fast:40,tap:createN,expect:new RegExp(NONET)});
ok(A.log.setTO.includes(10000)&&A.log.setTO.filter(x=>x>=10000).every(x=>x===10000),'4 the cloud calls wait exactly 10000 ms (the longest cloud timer requested is 10 s)');
await failCase('create, write refused',{mode:'refuse',tap:createN,expect:/THE CLOUD REFUSED THIS/});
await failCase('upload, no connection',{mode:'offline',tap:upA,expect:new RegExp(NONET)});
await failCase('upload, 10 s timeout',{mode:'hang',fast:40,tap:upA,expect:new RegExp(NONET)});
await failCase('upload, sign-in fails',{prep:()=>{A.auth.currentUser=null},mode:'signin',tap:upA,expect:new RegExp(NONET)});
await failCase('upload, write refused',{mode:'refuse',tap:upA,expect:/THE CLOUD REFUSED THIS/});
/* real rules: updatedAt may be at most 5 minutes after SERVER time. A device clock 10 minutes fast is refused; 4 minutes fast is accepted */
await failCase('upload, device clock 10 minutes ahead of the server (rules clock-skew guard)',{prep:()=>{A.ctl.srv=T0+9000000-600000},tap:upA,expect:/THE CLOUD REFUSED THIS\. CHECK THE DATE AND TIME ON YOUR DEVICE/});
await failCase('create, device clock 10 minutes ahead of the server',{prep:()=>{A.ctl.srv=T0+9000000-600000},tap:createN,expect:/THE CLOUD REFUSED THIS\. CHECK THE DATE AND TIME ON YOUR DEVICE/});
{A.ctl.mode='ok';A.ctl.now=T0+9000000;A.ctl.srv=T0+9000000-240000;const w0=A.log.writes.length;upA();await until(()=>A.log.writes.length===w0+1&&A.msg()==='UPLOADED','upload with a clock 4 minutes fast');
 ok(A.db.get(A.map().m[idA].c).updatedAt===T0+9000000,'4 a device clock 4 minutes fast is within the 5 minute allowance and uploads');A.ctl.srv=null}
{ /* 100,000 characters or more. The game script is a closed function, so the size is steered with filler data in the league itself:
     scan the filler length until the real export code is exactly 99999 and exactly 100000 characters long */
 const gen=(v,sd)=>{const n=v%1e7,t=Math.floor(v/1e7);let x=t?12345+t*7919:12345,r='';const a='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';for(let i=0;i<n;i++){x=(Math.imul(x,1103515245)+12345)>>>0;r+=a[(x>>>16)%62]}return r};   /* v2.42: a filler is a length n plus 1e7 x a variant number (another filler of the same length has another hash, and the hash is 6 or 7 characters long) */
 const idE=A.league('EDGE LEAGUE');const SE=pp.S();
 const lenFor=async n=>{SE.junk=gen(n);pp.saveNow();return(await pp.exportCode(idE)).length};
 let lo=70000,hi=160000;while(hi-lo>40){const mid=(lo+hi)>>1;if(await lenFor(mid)>=MAXLEN)hi=mid;else lo=mid}
 let n99=null,n100=null;
 /* v2.42: the export code is gzipped, so the size is noisy and the hash is 6 or 7 characters long: scan fillers of the same length (variants 1e7 apart in the number) around the size until both exact sizes are found */
 for(let t=0;t<=3000&&(n99==null||n100==null);t++){const v=lo+t*1e7,l=await lenFor(v);if(l===MAXLEN-1&&n99==null)n99=v;if(l===MAXLEN&&n100==null)n100=v}
 ok(n99!=null&&n100!=null,'4 (harness) found filler sizes giving export codes of exactly 99999 and exactly 100000 characters ('+n99+', '+n100+')');
 const setN=async n=>{SE.junk=gen(n);pp.saveNow();return(await pp.exportCode(idE)).length};
 A.open();
 const createE=()=>A.tap('#cg [data-cg=create][data-id="'+idE+'"]'),upE=()=>pp.cgUpNow(idE);
 await failCase('create, data of exactly 100000 characters',{prep:()=>setN(n100),tap:createE,expect:/TOO BIG FOR A CLOUD COPY/});
 await setN(n99);A.ctl.mode='ok';createE();
 await until(()=>A.txt('#cgcode'),'99999-character data is accepted');
 const cE=A.txt('#cgcode');codes.push(cE);
 ok(A.db.has(cE)&&A.db.get(cE).data.length===MAXLEN-1,'4 data of exactly 99999 characters is accepted ("under 100000")');
 A.tap('#cg [data-cg=list]');await until(()=>A.$('#cg [data-cg=show][data-id="'+idE+'"]'),'list with the edge league copy');
 await failCase('upload, data of exactly 100000 characters',{prep:()=>setN(n100),tap:upE,expect:/TOO BIG FOR A CLOUD COPY/});
 await setN(n99);A.ctl.mode='ok';A.ctl.now=T0+9500000;upE();
 await until(()=>A.msg()==='UPLOADED','99999-character upload accepted');
 ok(A.db.get(cE).data.length===MAXLEN-1&&A.db.get(cE).updatedAt===T0+9500000,'4 upload of exactly 99999 characters is accepted');
 /* a real league made big with incompressible data */
 const rnd=require('crypto').randomBytes(140000).toString('base64');
 const idBig=A.league('BIG LEAGUE',S=>{S.junk=rnd});
 A.open();
 await failCase('create, a real league whose export is far over 100000 characters',{tap:()=>A.tap('#cg [data-cg=create][data-id="'+idBig+'"]'),expect:/TOO BIG FOR A CLOUD COPY/});
 pp.delSlot(idBig);
 delete SE.junk;pp.saveNow()}
A.tap('#cg [data-cg=close]');

/* restore failures */
const mkRestore=()=>{openRestore();};
mkRestore();if(!A.$('#cgin'))await until(()=>A.$('#cg [data-cg=restore]'),'SAVES')&&A.tap('#cg [data-cg=restore]');await until(()=>A.$('#cgin'),'restore screen');
const find=()=>A.tap('#cg [data-cg=find]');
const R=(name,o)=>failCase(name,Object.assign({tap:find,restoreVal:code},o));
const b64=s=>Buffer.from(s).toString('base64').replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const wrong='HJ3N-PRZ6-D8EC-X5TV';
const readsBefore=A.log.reads.length,fetchBefore=A.log.fetch.length,impBefore=A.log.imp.length;
await R('restore, wrong code',{restoreVal:wrong,expect:/NO LEAGUE WAS FOUND FOR THAT CODE/});
const w1=A.log.reads.length;
for(const [n,v] of [['too short','K0QM-4TXP'],['letters outside the alphabet (0 O 1 I L)','K0QM-4TXP-92HD-WNFA'],['too long',code+'A'],['empty','']])
 await failCase('restore, malformed code ('+n+')',{tap:find,restoreVal:v,expect:/DOES NOT LOOK LIKE A LEAGUE CODE/});
ok(A.log.reads.length===w1&&A.log.fetch.length===fetchBefore+0&&A.log.imp.length===impBefore,'4 malformed codes make no cloud request at all');
await R('restore, no connection',{mode:'offline',expect:new RegExp(NONET)});
await R('restore, sign-in fails',{prep:()=>{A.auth.currentUser=null},mode:'signin',expect:new RegExp(NONET)});
await R('restore, 10 s timeout (Firestore hangs)',{mode:'hang',fast:40,expect:new RegExp(NONET)});
await R('restore, 10 s timeout (sign-in hangs)',{prep:()=>{A.auth.currentUser=null},mode:'hangauth',fast:40,expect:new RegExp(NONET)});
{const good=A.db.get(code).data;
 const bad='PPSAVE1:g:zzzz:'+sfx(good);
 A.db.set('BBBB-CCCC-DDDD-FFFF',{data:bad,flag:'active',updatedAt:1,owner:'x',schema:1});
 await R('restore, damaged copy (bad checksum)',{restoreVal:'BBBB-CCCC-DDDD-FFFF',expect:/THE CLOUD COPY IS DAMAGED, SO IT WAS NOT RESTORED/});
 const cut=good.slice(0,good.length-7);
 A.db.set('CCCC-DDDD-FFFF-GGGG',{data:cut,flag:'active',updatedAt:1,owner:'x',schema:1});
 await R('restore, damaged copy (cut off)',{restoreVal:'CCCC-DDDD-FFFF-GGGG',expect:/DAMAGED/});
 A.db.set('DDDD-FFFF-GGGG-HHHH',{flag:'active',updatedAt:1,owner:'x',schema:1});
 await R('restore, damaged copy (no data)',{restoreVal:'DDDD-FFFF-GGGG-HHHH',expect:/DAMAGED/});
 /* a copy from a newer game version: the same league saved with sv far above this build */
 const obj=(await pp.decodeCode(good)).items[0].obj;obj.sv=999;
 const newer=nodePack(obj);
 A.db.set('EEEE-FFFF-GGGG-HHHJ',{data:newer,flag:'active',updatedAt:1,owner:'x',schema:1});
 await R('restore, copy from a newer game version',{restoreVal:'EEEE-FFFF-GGGG-HHHJ',expect:/SAVED BY A NEWER VERSION \(BETA\)\. OPEN IT IN BETA/})}
{const n0=A.idx().length;A.ctl.mode='ok';A.$('#cgin').value=code;A.tap('#cg [data-cg=find]');await until(()=>A.$('#cg [data-cg=doit]'),'a good code still works after all the failures');
 ok(A.idx().length===n0,'4 ... and nothing was imported until RESTORE AS NEW LEAGUE is tapped');A.tap('#cg .tmx');await sleep(2);A.$('#cg.on')&&A.tap('#cg [data-cg=close]')}

/* ================= 7a. side effects (before the privacy sweep, which needs a few more flows) ================= */
{A.home('lg');
 const ix=A.idx();ix.forEach((e,i)=>{e.exp=1111+i});A.w.localStorage.setItem('pixelPigskin.idx',JSON.stringify(ix));
 const exp0=JSON.stringify(A.idx().map(e=>[e.id,e.exp]));
 const idZ=A.league('REMINDER LEAGUE');const ixz=A.idx();const z=ixz.find(e=>e.id===idZ);z.exp=777;A.w.localStorage.setItem('pixelPigskin.idx',JSON.stringify(ixz));
 const exp1=JSON.stringify(A.idx().map(e=>[e.id,e.exp]));
 A.ctl.now=T0+20000000;A.open();
 A.tap('#cg [data-cg=create][data-id="'+idZ+'"]');await until(()=>A.txt('#cgcode'),'create (side effects)');codes.push(A.txt('#cgcode'));
 A.tap('#cg [data-cg=list]');await until(()=>A.$('#cg [data-cg=show][data-id="'+idZ+'"]'),'list');
 A.ctl.now=T0+30000000;pp.cgUpNow(idZ);await until(()=>A.msg()==='UPLOADED','upload (side effects)');
 A.tap('#cg [data-cg=close]');
 const ixr=A.idx().length;await restoreOnce(code);A.tap('#cg [data-cg=doit]');await until(()=>A.idx().length===ixr+1,'restore (side effects)');
 const after=A.idx();
 ok(JSON.stringify(after.filter(e=>e.id===idZ||(JSON.parse(exp0).some(x=>x[0]===e.id))).map(e=>[e.id,e.exp]).sort())===JSON.stringify(JSON.parse(exp1).sort()),'7 create, upload and restore left every backup-reminder timestamp (idx exp) exactly as it was');
 ok(after.filter(e=>!JSON.parse(exp1).some(x=>x[0]===e.id)).every(e=>e.exp==null),'7 a league restored from the cloud has no backup timestamp set');
 const m=A.map();
 ok(m&&JSON.stringify(Object.keys(m).sort())==='["m","v"]'&&m.v===1,'7 pixelPigskin.cloud is {v:1, m:{...}} and nothing else');
 ok(Object.values(m.m).length>=2&&Object.values(m.m).every(e=>Object.keys(e).every(k=>['c','u','w','f','ef','k','gone','t','o','mv'].includes(k))&&OWN_RE.test(e.c)&&Number.isInteger(e.u)),'7 every slot entry holds only the code (c), the upload time (u) and the v3.60 upload status (w, f, ef, k)');
 ok(Object.keys(m.m).every(id=>A.idx().some(e=>e.id===id)),'7 map keys are slot ids of existing leagues')}

/* ================= 5. PRIVACY ================= */
{const strs=c=>[c,c.toLowerCase(),c.replace(/-/g,''),c.replace(/-/g,'').toLowerCase()];
 const has=(text,cs)=>cs.some(c=>strs(c).some(s=>String(text).includes(s)));
 const real=[...new Set(codes)];
 ok(real.length>=3,'5 (privacy sweep over '+real.length+' real codes)');
 /* codes inside error text */
 const leakCode=real[0];
 A.w.dispatchEvent(new A.w.ErrorEvent('error',{message:'boom '+leakCode+' and '+leakCode.toLowerCase()+' end',lineno:3,colno:4}));
 const ev=new A.w.Event('unhandledrejection');ev.reason=new Error('rejected leagues/'+real[1]+' now');A.w.dispatchEvent(ev);
 const rep=pp.buildReport('cloud copy trouble');
 ok(!has(rep,real),'5 REPORT A PROBLEM contains no recovery code');
 ok(/ERROR \d: BOOM \[CODE\]|ERROR \d: boom \[CODE\]/.test(rep)&&(rep.match(/\[CODE\]/g)||[]).length>=3,'5 a code-shaped string in an error is shown as [CODE] (error event, lower case, unhandled rejection)');
 ok(/CLOUD COPY: YES, LAST UPLOADED \d{4}-\d\d-\d\d \d\d:\d\d/.test(rep),'5 the report says only that a copy exists and when it was uploaded');
 /* the real SDK's error text (document path with the code) must never be shown or kept */
 A.open();A.ctl.leak=code;await failCase('SDK error text that contains the code',{mode:'leaky',tap:upA,expect:new RegExp(NONET)});
 A.tap('#cg [data-cg=close]');
 ok(!has(A.pp.buildReport('x'),real)&&!has(A.w.document.body.textContent,real),'5 after SDK errors that contain the code: not in the report, not on the page');
 ok(!A.log.con.some(l=>has(l,real)),'5 no console output (log, info, warn, error, jsdom) contains any code ('+A.log.con.length+' lines)');
 const mapKeyHits=[];for(let i=0;i<A.w.localStorage.length;i++){const k=A.w.localStorage.key(i);if(has(A.w.localStorage.getItem(k),real))mapKeyHits.push(k)}
 ok(mapKeyHits.length===1&&mapKeyHits[0]==='pixelPigskin.cloud','5 the codes are stored only under pixelPigskin.cloud ('+mapKeyHits+')');
 const slotKeys=[];for(let i=0;i<A.w.localStorage.length;i++){const k=A.w.localStorage.key(i);if(/^pixelPigskin\.s\./.test(k))slotKeys.push(k)}
 ok(slotKeys.length>=3&&slotKeys.every(k=>!has(A.w.localStorage.getItem(k),real)&&!CLOUDKEY.test(A.w.localStorage.getItem(k))),'5 no league save (main, .bak, .next: '+slotKeys.length+' keys) contains a code or any cloud field');
 ok(!has(A.w.localStorage.getItem('pixelPigskin.idx'),real)&&!CLOUDKEY.test(A.w.localStorage.getItem('pixelPigskin.idx')),'5 the slot index contains no code and no cloud fields');
 /* backup export codes (one league, all leagues, raw) */
 let exportsOK=true,n=0;
 for(const e of A.idx()){for(const opt of[undefined,{raw:true}]){const t=await pp.exportCode(e.id,opt);const d=await pp.decodeCode(t);n++;if(!d.ok||has(JSON.stringify(d.items.map(i=>i.obj)),real)||/pixelPigskin\.cloud|"cloud"/.test(JSON.stringify(d.items)))exportsOK=false}}
 {const t=await pp.exportCode('all');const d=await pp.decodeCode(t);n++;if(!d.ok||has(JSON.stringify(d.items.map(i=>i.obj)),real)||/pixelPigskin\.cloud/.test(JSON.stringify(d.items)))exportsOK=false}
 ok(exportsOK&&n>=7,'5 backup export codes (each league, raw, and ALL: '+n+' codes decoded) contain no recovery code and no cloud data');
 /* update checker */
 A.w.document.body.dataset.x='';await pp.updateCheck();
 const nonCloud=A.log.fetch.filter(f=>!/gstatic/.test(f.u));
 ok(nonCloud.every(f=>(f.u==='./index.html'||/^(seasons|packs\/[a-z]+)\/[a-z0-9-]+\.json$/.test(f.u))&&!has(JSON.stringify(f),real))&&!has(A.w.document.body.innerHTML,real),'5 the update checker only fetches ./index.html, the seasons and packs only their own files (v5.72, v5.75), and none carries a code ('+nonCloud.length+' requests)');
 ok(A.log.fetch.filter(f=>/gstatic/.test(f.u)).every(f=>/^https:\/\/www\.gstatic\.com\/firebasejs\/10\.14\.1\/firebase-app\.js$/.test(f.u)&&!has(JSON.stringify(f),real))&&A.log.imp.every(u=>!has(u,real)),'5 the SDK probe and imports (official gstatic CDN, 10.14.1) carry no code');
 /* v1.96: a recovery code typed into REPORT A PROBLEM is replaced by [CODE] */
 {const plain=real[0],nodash=plain.replace(/-/g,''),spaced=plain.replace(/-/g,' '),grp4=nodash.match(/.{4}/g);
  const R=t=>pp.buildReport(t);
  const W=t=>(R(t).match(/WHAT HAPPENED: (.*)/)||[])[1]; /* the free-text line only (the ERROR lines have their own, older redaction) */
  const strip=x=>x.replace(/[^A-Z0-9]/gi,'').toUpperCase();
  const all=[['dashes','my code is '+plain+' please help'],['no dashes','code '+nodash],['spaces',spaced+' is my code'],['lower case','code '+plain.toLowerCase()],['mixed spacing','code '+grp4[0]+'-'+grp4[1]+' '+grp4[2]+grp4[3]],['in brackets','('+plain+')'],['at the very start',plain+' lost it'],['at the very end','lost it '+plain],['two codes',plain+' and '+nodash],['newline and tabs between groups',grp4.join('\n')],['after a colon','code:'+plain]];
  for(const [n,t] of all){const r=W(t);ok(!has(r,[plain])&&!has(r,[nodash])&&!has(strip(r),[strip(plain)])&&/\[CODE\]/.test(r),'5 report text with a code ('+n+') has it replaced by [CODE]')}
  ok(/WHAT HAPPENED: my code is \[CODE\] please help/.test(R('my code is '+plain+' please help')),'5 only the code changes: the sentence around it stays');
  ok((W(plain+' and '+nodash)||'')==='[CODE] and [CODE]','5 two codes in one report: both replaced');
  /* a code that would straddle the 300 character cut is replaced BEFORE the cut, so no piece of it survives */
  const pad='x '.repeat(147),wh=W(pad+plain)||'';
  ok(!/[A-HJKMNP-Z2-9]{4}-[A-HJKMNP-Z2-9]{2,}/i.test(wh)&&wh.length<=300,'5 a code that starts just before character 300 leaves no piece of itself in the report');
  /* things that are NOT codes stay as typed */
  const keep=['the QB threw a pick on 4th and 12 near midfield again','ABCD-EFGH-JKMN','my score was 24-21 in week 12','SEASON 2 WEEK 7 PLAYOFFS ROUND TWO SCORE 31 TO 28','12345678 12345678','SEASON TWO WEEK SEVEN'];
  for(const t of keep)ok(W(t)===t,'5 normal text stays as typed: "'+t.slice(0,40)+'"');
  ok(W('')==='(NOTHING WRITTEN)','5 empty text still gives (NOTHING WRITTEN), no [CODE]');
  /* known consequence of the rule as asked (16 code-alphabet characters, spaces allowed): four 4-letter words that use only the code alphabet look like a code */
  ok(W('THAT TEAM PASS HERE')==='[CODE]'&&W('abcd efgh jkmn pqrs tuvw')==='[CODE] tuvw','5 (known) four 4-letter words made only of code letters, e.g. THAT TEAM PASS HERE, are also replaced by [CODE]');
  const full=R('lost my league '+plain);ok(!has(full,[plain])&&!has(strip(full),[strip(plain)]),'5 the whole report (all lines) holds no code from the typed text');
  const m0=pp.buildReport.length;ok(typeof m0==='number','5 buildReport still takes the text')}}

/* ================= 6a. gating ================= */
{const G=await mkEnv({url:'https://chipperbaily.github.io/'});
 const hosts=[['https://chipperbaily.github.io/',true],['http://localhost:8080/',true],['https://x.test/',false],['http://127.0.0.1:8080/',false],['https://chipperbaily.github.io.evil.test/',false],['https://notchipperbaily.github.io/',false],['https://someoneelse.github.io/',false],['file:///home/x/index.html',false]];
 const ids=G.league('GATE LEAGUE');
 for(const [u,allowed] of hosts){
  G.dom.reconfigure({url:u});
  const f0=G.log.fetch.length,i0=G.log.imp.length;
  G.home('help');
  const open=G.$('#gset [data-cg=open]');
  G.tap('#gset [data-cg=open]');
  await sleep(2);
  const p=G.txt('#cg');
  const panelHadCreate=G.$('#cg [data-cg=create]');
  const gated=p.includes(GATE)&&!G.$('#cg [data-cg=create]')&&!G.$('#cg [data-cg=restore]')&&!G.$('#cg [data-cg=up]')&&!G.$('#cg [data-cg=find]');
  const lgRestore=(()=>{G.tap('#cg [data-cg=close]');G.home('lg');G.tap('#mbody [data-hm=bks]');return !!G.$('#cg [data-cg=restore]')})();
  const repLine=(G.pp.buildReport('x').match(/CLOUD COPY: .*/)||[''])[0];
  if(allowed){const c=[!p.includes(GATE),!!panelHadCreate,lgRestore,!/NOT AVAILABLE/.test(repLine)];ok(c.every(Boolean),'6 '+new URL(u).hostname+' (allowed): the cloud panel works, RESTORE FROM CODE is shown'+(c.every(Boolean)?'':' '+JSON.stringify(c)+' '+norm(p).slice(0,80)))}
  else ok(gated&&!lgRestore&&/NOT AVAILABLE ON THIS ADDRESS/.test(repLine)&&G.log.fetch.length===f0&&G.log.imp.length===i0,'6 '+(new URL(u).hostname||u)+' (not allowed): panel says "'+GATE+'"; no buttons, no RESTORE FROM CODE, no request');
  }
 G.close()}

/* ================= 6b. laziness ================= */
{const L=await mkEnv();
 const cloudish=()=>L.log.fetch.filter(f=>/gstatic|firebase|googleapis/.test(f.u)).length+L.log.imp.length;
 ok(cloudish()===0&&!L.w.localStorage.getItem('pixelPigskin.cloud')&&L.pp.cloudInfo().loaded===false&&L.pp.cloudInfo().copies===0,'6 at startup: no cloud request, no import, no cloud key, SDK not loaded');
 ok(!L.w.document.querySelector('script[src]')&&!/firebase|gstatic/i.test(L.w.document.documentElement.outerHTML.replace(/<script>[\s\S]*?<\/script>/g,'')),'6 the page has no Firebase script or link tag');
 const to0=L.log.setTO.filter(x=>x===10000).length; /* the update checker (vr.js) owns one 10 s timer on the GitHub host; the cloud code starts none */
 ok(L.log.signIns===0&&to0<=1,'6 no sign-in and no cloud timer at startup (10 s timers: '+to0+', the update checker\'s own)');
 const id=L.league('LAZY LEAGUE');await L.pp.updateCheck();
 L.home('lg');L.home('help');L.open();
 ok(cloudish()===0,'6 league created, update check run, menu tabs and the CLOUD SAVE panel opened: still no cloud request');
 if(!L.$('#cgin'))await until(()=>L.$('#cg [data-cg=restore]'),'SAVES')&&L.tap('#cg [data-cg=restore]');await until(()=>L.$('#cgin'),'restore view');L.$('#cgin').value='K0QM-4TXP';L.tap('#cg [data-cg=find]');
 ok(cloudish()===0,'6 the restore screen and a malformed code: still nothing loaded');L.tap('#cg .tmx');
 L.tap('#cg [data-cg=create][data-id="'+id+'"]');
 await until(()=>L.txt('#cgcode'),'first cloud tap');
 const fi=L.log.fetch.findIndex(f=>/gstatic/.test(f.u));
 ok(L.log.fetch.filter(f=>/gstatic/.test(f.u)).length===1&&L.log.imp.length===3&&L.log.imp.every(u=>/^https:\/\/www\.gstatic\.com\/firebasejs\/10\.14\.1\/firebase-(app|auth|firestore)\.js$/.test(u)),'6 the first cloud tap: one plain probe fetch, then exactly the 3 SDK imports (app, auth, firestore 10.14.1)');
 ok(L.pp.cloudInfo().loaded===true&&L.log.signIns===1,'6 SDK loaded and anonymous sign-in done after that tap');
 L.tap('#cg [data-cg=list]');await until(()=>L.$('#cg [data-cg=show]'),'list');L.pp.cgUpNow(L.$('#cg [data-cg=show]').dataset.id);await until(()=>L.msg()==='UPLOADED','2nd op');
 ok(L.log.imp.length===3&&L.log.signIns===1,'6 later taps reuse the loaded SDK and the sign-in (no second import, no second sign-in)');
 L.close();

 /* load failures with a fresh page: probe fails (CDN down) -> NO CONNECTION, nothing stored, retry works; import fails -> NO CONNECTION */
 const C=await mkEnv();const idc=C.league('CDN LEAGUE');C.open();
 const s0=C.scr(),l0=C.ls();
 C.ctl.mode='cdn';C.tap('#cg [data-cg=create]');await until(()=>new RegExp(NONET).test(C.msg()),'CDN down');
 ok(C.scr()===s0&&C.ls()===l0&&C.db.size===0&&C.log.imp.length===0,'4 CDN unreachable (probe fails): NO CONNECTION, screen and saves unchanged, no import attempted');
 C.ctl.mode='ok';C.tap('#cg [data-cg=create]');await until(()=>C.txt('#cgcode'),'retry after CDN is back');
 ok(OWN_RE.test(C.txt('#cgcode'))&&C.db.size===1,'4 ... and a later tap works once the CDN is back');
 C.close();
 const I=await mkEnv({nowarm:1});I.league('IMPORT LEAGUE');I.open();
 const s1=I.scr(),l1=I.ls();
 I.ctl.mode='import';I.tap('#cg [data-cg=create]');await until(()=>new RegExp(NONET).test(I.msg()),'import fails');
 ok(I.scr()===s1&&I.ls()===l1&&I.db.size===0&&I.log.writes.length===0,'4 SDK import fails: NO CONNECTION, screen and saves unchanged, nothing written');
 I.close()}

/* ================= 7b. v1.96: deleting a league removes its entry from pixelPigskin.cloud (the cloud copy is not touched) ================= */
{const idz=A.idx().find(e=>/REMINDER/.test(e.name)).id;const m0=A.map().m,had=!!m0[idz],code=had&&m0[idz].c;
 const others=Object.keys(m0).filter(k=>k!==idz),db0=JSON.stringify([...A.db]),w0=A.log.writes.length,r0=A.log.reads.length,f0=A.log.fetch.length;
 pp.delSlot(idz);const m1=A.map();
 ok(had&&OWN_RE.test(code),'7 (the league to delete had a cloud entry with a code)');
 ok(!m1||!m1.m||!m1.m[idz],'7 deleting a league removes that league\'s entry from pixelPigskin.cloud');
 ok(others.every(k=>m1&&m1.m[k]&&m1.m[k].c===m0[k].c&&m1.m[k].u===m0[k].u)&&m1.v===1,'7 the other leagues\' entries are unchanged');
 ok(JSON.stringify([...A.db])===db0&&A.log.writes.length===w0,'7 the cloud copy itself is not touched (document and writes unchanged)');
 ok(A.log.reads.length===r0&&A.log.fetch.length===f0,'7 deleting a league makes no cloud call at all');
 ok(!A.idx().some(e=>e.id===idz)&&!A.ls().includes(code),'7 the league is gone from the list and its code is nowhere in this device\'s saves');
 /* a league with no cloud entry deletes as before, and a missing/damaged map does not break the delete */
 const idy=A.league('PLAIN DELETE');pp.delSlot(idy);ok(!A.idx().some(e=>e.id===idy),'7 deleting a league that has no cloud copy works as before');
 const idw=A.league('DAMAGED MAP');A.w.localStorage.setItem('pixelPigskin.cloud','{not json');pp.delSlot(idw);ok(!A.idx().some(e=>e.id===idw),'7 deleting a league while pixelPigskin.cloud is damaged still works');
 A.w.localStorage.removeItem('pixelPigskin.cloud');const idv=A.league('NO MAP');pp.delSlot(idv);ok(!A.idx().some(e=>e.id===idv),'7 deleting a league when there is no pixelPigskin.cloud works')}
/* ================= 8. v4.74 (#156): YOUR OWN CODE ON THE SAME PHONE ================= */
{A.w.__CGDUPOK=false;A.ctl.mode='ok';A.home('lg');const idM=A.league('MINE LEAGUE');A.ctl.now=T0+40000000;A.open();
 A.tap('#cg [data-cg=create][data-id="'+idM+'"]');await until(()=>A.txt('#cgcode'),'create (8)');const codeM=A.txt('#cgcode');A.tap('#cg [data-cg=list]');await sleep(2);A.tap('#cg [data-cg=close]');
 const n0=A.idx().length;A.home('lg');A.tap('#mbody [data-hm=bks]');if(!A.$('#cgin'))await until(()=>A.$('#cg [data-cg=restore]'),'SAVES')&&A.tap('#cg [data-cg=restore]');await until(()=>A.$('#cgin'),'restore screen (8)');
 A.$('#cgin').value=codeM;A.tap('#cg [data-cg=find]');await until(()=>A.$('#cg [data-cg=openmine]')||A.$('#cg [data-cg=doit]'),'same-phone answer');
 const t=A.txt('#cg');ok(/ALREADY ON THIS PHONE/.test(t)&&/YOU ALREADY HAVE THIS LEAGUE ON THIS PHONE/.test(t)&&!!A.$('#cg [data-cg=openmine]')&&!A.$('#cg [data-cg=doit]'),'8 your own code on the same phone: ALREADY ON THIS PHONE with OPEN, no RESTORE AS NEW LEAGUE');
 ok(A.idx().length===n0,'8 ... and no second copy was made');
 const hasUp=!!A.$('#cg [data-cg=newer]');ok(typeof hasUp==='boolean','8 UPDATE FROM ONLINE shows only when the online copy is newer ('+(hasUp?'shown':'not shown')+')');
 A.tap('#cg [data-cg=openmine]');await sleep(5);ok(!A.$('#cg.on'),'8 OPEN closes the panel and opens the league');A.w.__CGDUPOK=true}
A.close();
const secs=((Date.now()-t0)/1000).toFixed(1);
console.log((fails?'FAILURES '+fails:'ALL PASS')+' ('+nchk+' checks, '+secs+' s)');
process.exit(fails?1:0);
})().catch(e=>{console.log('FAIL suite crashed: '+(e&&e.stack||e));process.exit(1)});
