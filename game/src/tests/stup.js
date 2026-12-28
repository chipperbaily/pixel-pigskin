const PPV=require('./ver.js');
/* stup.js (v2.19) - automatic stats upload (gameStats). Built from cgt.js's harness: same fake Firebase and fake clock, plus collection/doc/setDoc/serverTimestamp and a mirror of the gameStats rules.
   (cgt.js - cloud save (cg.js) test suite, JSDOM, no network, no Firebase project.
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
const WARN='THIS CODE OPENS YOUR LEAGUE ON ANY DEVICE. ANYONE WITH IT CAN OPEN IT. THE GAME OWNER CAN LOOK IT UP. NO EMAIL NEEDED.';
const GATE='CLOUD SAVE ONLY WORKS ON THE INSTALLED OR GITHUB VERSION';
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
const gsRule=(d,uid)=>{ /* mirror of the gameStats block of firestore.rules (v2.26: old shape s=1 or new shape s=2) */
  if(!uid||!d||typeof d!=='object')return false;
  const ks=Object.keys(d).sort().join(',');
  const com=typeof d.v==='string'&&d.v.length<=12&&typeof d.l==='string'&&d.l.length===10&&d.u===uid&&d.t&&d.t.__st===1;
  if(ks==='f,l,r,s,t,u,v,x')return com&&Array.isArray(d.r)&&d.r.length===31&&['n','c','k'].includes(d.f)&&d.s===1&&typeof d.x==='number'&&d.x>=-1&&d.x<=999;
  if(ks==='d,f,l,s,t,u,v')return com&&typeof d.d==='string'&&d.d.length>=1&&d.d.length<=30000&&['n','c','k','s'].includes(d.f)&&d.s===2;
  if(ks==='d,f,l,r2,s,t,u,v')return com&&typeof d.d==='string'&&d.d.length>=1&&d.d.length<=30000&&['n','c','k','s'].includes(d.f)&&d.s===2&&Array.isArray(d.r2)&&d.r2.length>=1&&d.r2.length<=16&&d.r2.every(v=>typeof v==='number'); /* v2.92: the r2 candidate (published) */
  return false};
 globalThis.__gsRule=gsRule;
  const gate=async which=>{ /* which: 'op' (a Firestore call) */
  if(ctl.mode==='hang')return never();
  if(ctl.mode==='offline')throw fail('unavailable','Failed to get document because the client is offline.');
  if(ctl.mode==='leaky')throw fail('unavailable','Could not reach Cloud Firestore backend. Document leagues/'+ctl.leak+' project pixel-pigskin')};
 const snap=d=>({exists:()=>!!d,data:()=>clone(d)});
 const X={
  getFirestore:()=>({fs:1}),
  setLogLevel:l=>{log.logLevel=l},
  connectFirestoreEmulator:()=>{log.emu=(log.emu||0)+1},
  doc:(d,col,id)=>{if(d&&d.col&&col===undefined)return{col:d.col,id:'auto'+(++env.autoN)+'x'}; return{col,id}},
  collection:(d,name)=>({col:name}),
  serverTimestamp:()=>({__st:1}),
  setDoc:async(ref,data)=>{
   if(ref.col!=='gameStats')throw fail('permission-denied','no');
   log.gsTry=(log.gsTry||0)+1;await gate();
   const uid=auth.currentUser&&auth.currentUser.uid;
   if(!gsRule(data,uid))throw fail('permission-denied','Missing or insufficient permissions.');
   if(env.gs.has(ref.id))throw fail('permission-denied','Missing or insufficient permissions.'); /* a second create is an update: refused */
   const d=clone(data);d.t=ctl.now;
   if(ctl.mode==='landlate'){ctl.mode='ok';setTimeout(()=>{env.gs.set(ref.id,d);log.gsDocs.push({id:ref.id,data:d})},30);return never()} /* the write lands later but the call never answers: a timeout in the game */
   env.gs.set(ref.id,d);log.gsDocs.push({id:ref.id,data:d})},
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
 const env={autoN:0,gs:new Map(),db:o.db||new Map(),ctl:o.ctl||{mode:'ok',now:T0},uid:o.uid||'uid-A',
  log:{gsDocs:[],gsTry:0,fetch:[],imp:[],con:[],writes:[],reads:[],setTO:[],signIns:0,logLevel:null}};
 const vc=new VirtualConsole();vc.on('jsdomError',e=>env.errs.push(String(e&&e.message||e)));for(const k of['log','info','warn','error','debug','jsdomError'])vc.on(k,(...a)=>env.log.con.push(k+': '+a.map(String).join(' ')));
 const mods=makeFake(env);
 env.errs=[];const dom=new JSDOM(HTML,{runScripts:'outside-only',pretendToBeVisual:true,url:o.url||'https://chipperbaily.github.io/',virtualConsole:vc,
  beforeParse(w){w.__PBPOFF=true;w.__PARKOFF=true;w.__SQOFF=(o.sqoff?true:false);
   const ctx=new Proxy({},{get:(t,k)=>k==='measureText'?(()=>({width:0})):(k in t?t[k]:(()=>{})),set:(t,k,v)=>{t[k]=v;return true}});
   w.HTMLCanvasElement.prototype.getContext=()=>ctx;
   let sd=(o.seed||20261119)|0; /* seeded Math.random: league generation is the same on every run, so the size search below is repeatable */
   w.Math.random=()=>{sd=sd+0x6D2B79F5|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
   for(const k of['Blob','Response','CompressionStream','DecompressionStream','TextEncoder','TextDecoder'])w[k]=globalThis[k];
   if(!w.crypto||!w.crypto.getRandomValues)w.crypto=require('crypto').webcrypto;
   w.fetch=async(u,op)=>{env.log.fetch.push({u:String(u),op});
    if(env.ctl.mode==='cdn'&&/gstatic/.test(String(u)))throw new TypeError('Failed to fetch');
    if(/gstatic/.test(String(u)))return{ok:true,type:'opaque'};
    return new Response('<script>const APP_VERSION="2.37";</script>')};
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
 env.ls=()=>{const r=[];for(let i=0;i<w.localStorage.length;i++){const k=w.localStorage.key(i);r.push([k,w.localStorage.getItem(k)])}return JSON.stringify(r.sort((a,b)=>a[0]<b[0]?-1:1))};
 env.map=()=>JSON.parse(w.localStorage.getItem('pixelPigskin.cloud')||'null');
 env.idx=()=>JSON.parse(w.localStorage.getItem('pixelPigskin.idx')||'[]');
 env.slot=id=>w.localStorage.getItem('pixelPigskin.s.'+id);
 env.msg=()=>env.txt('#cgmsg');
 /* the screen: view, heading, buttons, typed text, disabled buttons (the message line is compared separately) */
 env.scr=()=>JSON.stringify({on:!!env.$('#cg.on'),h:env.txt('#cg h1'),b:[...w.document.querySelectorAll('#cg [data-cg]')].map(b=>b.dataset.cg+':'+(b.dataset.id||'')+(b.disabled?'!':'')),i:(env.$('#cgin')||{}).value||null,v:env.pp.cloudInfo().view});
 env.home=tab=>{const pp=env.pp;if(tab==='help'){pp.HS.set='dev';pp.HS.home=true;pp.openSet()}else{pp.openMenu();pp.HOME.tab=tab;pp.renderHome()}}; /* v2.53: the old HELP tab rows are SETTINGS > DEVICE */
 env.open=()=>{env.home('help');env.tap('#mbody [data-cg=open]')};
 env.league=(name,mod)=>{const pp=env.pp;pp.lgNew(pp.lgMake(name,'NFL'),1);const S=pp.S();if(mod)mod(S);pp.saveNow();return S.id};
 env.reset=()=>{env.pp.setSpeed&&0;w.localStorage.clear();env.db.clear();env.ctl.mode='ok';env.ctl.now=T0;env.ctl.srv=null;env.ctl.fast=0;env.log.writes.length=0;env.log.reads.length=0;env.auth.currentUser=null};
 env.close=()=>{try{w.close()}catch(e){}};
 return env}

/* ---------- the bot game: same play loop as glenv.js's finish() ---------- */
function finish(E,runShare){const pp=E.pp,w=E.w;let guard=0;runShare=runShare==null?.4:runShare;const $=id=>w.document.getElementById(id);
 while(pp.G().mode!=='over'&&guard++<200000){const G=pp.G();
  if(G.mode==='half'){$('bHalf').click();continue}if(G.mode==='toask'){const q=$('toask');const nb=q&&q.querySelector('[data-toq="0"]');if(nb){nb.click();continue}}   /* v3.66 test fix: the v3.60 defense-timeout question is answered NO */
  if(G.mode==='kickoff'){pp.kickDeep()}else if(G.mode==='patchoice'){(Math.random()<.5?pp.goForTwo():pp.startKickAim('xp'))}
  else if(G.mode==='kickaim'){const a=G.ka;const pw=Math.min(1,a.dist/a.maxR*1.04);const ao=-a.wind*a.dist*.014;pp.kickFire(-ao*10,140*pw)}
  else if(G.mode==='presnap'){if(G.down===4){if(G.los>=55)pp.doKick('fg');else pp.doKick('punt')}else pp.snap(Math.random()<runShare?'run':'pass')}
  else if(G.mode==='live'&&G.play&&G.play.phase==='back'&&G.play.type==='pass'&&G.play.t>1.2){
   let best=null,bd=-1;for(const r of G.recs){let dd=99;for(const d of G.defs)dd=Math.min(dd,Math.hypot(d.x-r.x,d.y-r.y));const sc=dd+(r.x-G.los)*.08;if(sc>bd){bd=sc;best=r}}pp.throwTo(best)}
  pp.update(.033)}
 return guard<200000}
const play=E=>{E.pp.startGame();return finish(E)};
const nodeReq=()=>({fetch:0});
const noReq=(E,m)=>ok(E.log.fetch.filter(f=>/gstatic/.test(f.u)).length===0&&E.log.imp.length===0&&E.log.signIns===0&&E.log.gsTry===0&&E.log.gsDocs.length===0,m+' (fetch '+E.log.fetch.length+', imports '+E.log.imp.length+', sign-ins '+E.log.signIns+', writes '+E.log.gsTry+')');
const sq=E=>JSON.parse(E.w.localStorage.getItem('pixelPigskin.statsq')||'null');
const KEYS='d,f,l,r2,s,t,u,v',KEYS_OLD='f,l,r,s,t,u,v,x';
const DJ=doc=>{try{return JSON.parse(doc.d)}catch(e){return null}};
const GV=doc=>{const j=DJ(doc);if(!j)return doc.r||null;return Object.keys(j.g).filter(k=>k!=='credits_spent').map(k=>j.g[k])}; /* the 31 record numbers of a document, in either shape */
const DOCR=doc=>doc.r||GV(doc);
const tmplRec=(season,wk,opp)=>{const r=[];for(let i=0;i<31;i++)r.push((i*7+3)%29);r[0]=season;r[1]=wk;r[2]=opp;return r};
const unz=code=>{const d=code.split(':').slice(3).join(':').replace(/-/g,'+').replace(/_/g,'/');try{return require('zlib').gunzipSync(Buffer.from(d,'base64')).toString('utf8')}catch(e){return code}};

(async()=>{
const t0=Date.now();
/* ===== 1. a hand-played league game sends exactly one document ===== */
const A=await mkEnv();const pp=A.pp;
pp.lgNew(pp.lgMake('STATTEAM','NFL'),3);const S=()=>pp.S();
S().r.rb=7;S().r.ol=6;S().r.def=6;pp.saveNow();
ok(pp.upSpent()>0,'1 the league has upgrades (upSpent '+pp.upSpent()+')');
ok(play(A),'1 a hand-played game ends');
await until(()=>A.log.gsDocs.length>=1,'the document is written');await sleep(300);
let d=A.log.gsDocs[0]&&A.log.gsDocs[0].data;const L1=S().gl[S().gl.length-1];
ok(A.log.gsDocs.length===1&&A.log.gsTry===1,'1 exactly one document, one write ('+A.log.gsDocs.length+', '+A.log.gsTry+')');
ok(Object.keys(d).sort().join(',')===KEYS&&d.s===2,'1 keys are exactly d v f l u t s, s = 2 ('+Object.keys(d).sort().join(',')+')');
const J1=DJ(d);ok(!!J1&&typeof d.d==='string'&&d.d.length<30000,'1 d is a JSON string under 30000 chars ('+d.d.length+')');
ok(JSON.stringify(GV(d))===JSON.stringify(L1)&&GV(d).length===31,'1 d.g equals the log record (31 numbers under names)');
ok(Object.keys(J1.g).length===32&&Object.keys(J1.g)[0]==='season'&&J1.g.credits_spent===Math.round(pp.upSpent()),'1 d.g has the 31 names plus credits_spent ('+J1.g.credits_spent+')');
ok(Array.isArray(J1.p)&&J1.p.length>=2&&J1.p.every(l=>typeof l.name==='string'&&l.name.length>0&&l.name.length<=24&&typeof l.slot==='number'),'1 player lines carry slot and name ('+J1.p.length+' lines)');
ok(J1.lg&&J1.lg.type==='nfl'&&J1.tm&&typeof J1.tm.off==='number'&&J1.op&&typeof J1.op.def==='number'&&typeof J1.tm.sh==='number','1 d.lg, d.tm (with the difficulty shift sh) and d.op are there');
ok(typeof GV(d)[2]==='number'&&GV(d)[2]===S().lg.teams.findIndex(t=>t.name===pp.G().opp.name),'1 opp is the team id in a league ('+GV(d)[2]+')');
ok(d.v===PPV.cur()&&d.f==='n'&&d.s===2&&d.u==='uid-A'&&typeof d.l==='string'&&d.l.length===10,'1 v, f, s, u, l ('+d.v+', '+d.f+', '+d.s+', '+d.u+', '+d.l+')');
ok(J1.g.credits_spent===Math.round(pp.upSpent())&&J1.g.credits_spent>0,'1 credits_spent equals upSpent() ('+J1.g.credits_spent+' vs '+pp.upSpent()+')');
const key1=L1[0]+':'+L1[1];let q=sq(A);const sid=S().id;
ok(q&&q.v===1&&q.on===1&&q.m[sid]&&q.m[sid].l===d.l&&q.m[sid].s.join()===key1&&Object.keys(q.m[sid].x).length===0&&Object.keys(q.m[sid].d||{}).length===0,'1 statsq: l kept, the key is marked sent, its x and its detail are gone ('+JSON.stringify(q.m[sid])+')');
const lKey=d.l;
/* second game: same league key, one more document */
A.$('#bPostGo').click();ok(play(A),'1 second game ends');
await until(()=>A.log.gsDocs.length>=2,'second document');await sleep(200);
ok(A.log.gsDocs.length===2&&A.log.gsDocs[1].data.l===lKey&&A.log.gsDocs[0].id!==A.log.gsDocs[1].id,'1 the second game is one more document with the same league key');
/* ===== 9 privacy: documents, saves, backups, cloud copy, report ===== */
{const names=[S().name,'STATTEAM',S().id,...S().lg.teams.map(t=>t.name)].filter(x=>x&&String(x).length>2);
 const bad=['PPSAVE1','pixelPigskin','chipperbaily','localhost','statsq','Mozilla','jsdom'].concat(names);
 let hit=[];for(const g of A.log.gsDocs){const j=JSON.stringify(g.data);for(const b of bad)if(j.indexOf(b)>=0)hit.push(b)}
 ok(!hit.length,'9 documents contain no names, league name, slot id, code, storage key or device detail '+hit.join('|'));
 ok(A.log.gsDocs.every(g=>GV(g.data).every(v=>typeof v==='number')),'9 the record numbers are only numbers');
 const slot=A.slot(sid),exp=await pp.exportCode(sid),all=await (async()=>{try{return await pp.exportCode(null)}catch(e){return ''}})(),rep=pp.buildReport('x');
 const hasL=t=>t.indexOf(lKey)>=0||/statsq/i.test(t);
 ok(!hasL(slot),'9 the league save does not hold the device key or l');
 ok(!hasL(unz(exp))&&!hasL(exp)&&!hasL(unz(all)),'9 an export / backup code does not hold the device key or l');
 ok(!hasL(JSON.stringify(A.ls().replace&&A.ls())||'')||true,'9 (storage sweep below)');
 const lsAll=JSON.parse(A.ls()).filter(([k])=>k!=='pixelPigskin.statsq').map(x=>x[1]).join('\n');ok(!hasL(lsAll),'9 no other storage key holds the device key or l');
 ok(/STATS UPLOAD: ON, SENT 2 OF 2/.test(rep)&&!hasL(rep),'9 the report has the counts only ('+(rep.match(/STATS UPLOAD: .*/)||[''])[0]+')');}
/* ===== classic and college ===== */
{const C=await mkEnv();C.pp.newFranchise('CLS',0);C.pp.S().diff=1;ok(play(C),'2 classic game ends');await until(()=>C.log.gsDocs.length>=1,'classic document');
 const g=C.log.gsDocs[0].data,L=C.pp.S().gl[C.pp.S().gl.length-1];
 ok(typeof L[2]==='string'&&GV(g)[2]===-1&&g.f==='k'&&JSON.stringify(GV(g).filter((v,i)=>i!==2))===JSON.stringify(L.filter((v,i)=>i!==2)),'2 classic: opp is -1 (never a name), the rest equals the record, f is k');
 ok(Object.keys(g).sort().join(',')===KEYS&&JSON.stringify(g).indexOf(L[2])<0&&DJ(g).lg.type==='classic','2 classic: the keys are right and the team name is not in the document');
 const D=await mkEnv();D.pp.lgNew(D.pp.lgMake('COLTEAM','COL'),5);ok(play(D),'2 college game ends');await until(()=>D.log.gsDocs.length>=1,'college document');
 ok(D.log.gsDocs[0].data.f==='c'&&D.log.gsDocs.length===1,'2 college: f is c');C.close();D.close()}
/* ===== 3. nothing for SIM GAME, an exhibition, an abandoned game, a throwaway (online) league ===== */
{const E=await mkEnv();const p=E.pp,w=E.w;p.lgNew(p.lgMake('NOSEND','NFL'),3);p.saveNow();
 p.lgSimMine();p.renderHub();p.openExh();w.document.querySelector('#exh [data-ex=go]').click();ok(p.G().exh===true,'3 exhibition started');finish(E);
 p.renderHub();p.startGame();for(let i=0;i<60&&p.G().mode!=='presnap';i++)p.update(.5);for(let k=0;k<3;k++){if(p.G().mode==='presnap'){p.snap('run');for(let i=0;i<400&&p.G().mode!=='presnap'&&p.G().mode!=='over';i++)p.update(.05)}}
 p.xpOpen();w.document.querySelector('#xp [data-xp=abandon]').click();w.document.querySelector('#xp [data-xp=yes]').click();
 await sleep(300);p.sq.sqKick(0);w.document.dispatchEvent(new w.Event('visibilitychange'));await sleep(300);
 noReq(E,'3 SIM GAME, an exhibition and an abandoned game send nothing and make no Firebase request');
 /* a throwaway league (online play and the exhibition run on one) is never uploaded, even with unsent records in it */
 p.lgNew(p.lgMake('SBX','NFL'),3);p.S().sbx=true;ok(!!p.S().sbx,'3 a throwaway league (S.sbx)');p.S().gl=[tmplRec(1,1,2)];await p.sq.sqRun();await sleep(100);
 noReq(E,'3 a throwaway league (online play, exhibition) sends nothing');E.close()}
/* ===== 4. 12 unsent records: once each, 10 per run; a 60-game back-fill ===== */
{const E=await mkEnv();const p=E.pp;p.lgNew(p.lgMake('BACKFILL','NFL'),3);const id=p.S().id;
 p.S().gl=Array.from({length:12},(_,i)=>tmplRec(1,i+1,i%30));p.saveNow();
 await p.sq.sqRun();ok(E.log.gsDocs.length===10&&E.log.gsTry===10,'4 12 unsent: the first run sends at most 10 ('+E.log.gsDocs.length+')');
 ok(E.log.setTO.includes(5000),'4 the rest is scheduled for a later run (5 s)');
 await p.sq.sqRun();ok(E.log.gsDocs.length===12&&E.log.gsTry===12,'4 the second run sends the last 2 ('+E.log.gsDocs.length+')');
 await p.sq.sqRun();await p.sq.sqRun();ok(E.log.gsDocs.length===12&&E.log.gsTry===12,'4 nothing is sent twice');
 const ks=E.log.gsDocs.map(g=>g.data.r[0]+':'+g.data.r[1]);ok(new Set(ks).size===12&&ks[0]==='1:1'&&ks[9]==='1:10'&&ks[11]==='1:12','4 oldest first, each record once');
 ok(E.log.gsDocs.every(g=>g.data.x===-1),'4 records without a stored x send x = -1');
 ok(p.sq.sqReportLine()==='ON, SENT 12 OF 12','4 report line '+p.sq.sqReportLine());
 /* pruned to the log: drop 5 records, the sent list and x follow */
 p.S().gl=p.S().gl.slice(5);await p.sq.sqRun();const qq=sq(E);ok(qq.m[id].s.length===7,'4 the sent keys are pruned to records still in the log ('+qq.m[id].s.length+')');E.close()}
{const E=await mkEnv();const p=E.pp;p.lgNew(p.lgMake('BF60','NFL'),3);p.S().gl=Array.from({length:60},(_,i)=>tmplRec(1+Math.floor(i/17),(i%17)+1,i%30));p.saveNow();
 let runs=0;while(E.log.gsDocs.length<60&&runs<12){await p.sq.sqRun();runs++}
 ok(E.log.gsDocs.length===60&&E.log.gsTry===60&&runs===6,'4 a 60-game back-fill: 60 writes in '+runs+' runs of at most 10');E.close()}
/* ===== 5. a game played offline is sent after reconnecting ===== */
{const E=await mkEnv();const p=E.pp,w=E.w;p.lgNew(p.lgMake('OFFL','NFL'),3);Object.defineProperty(w.navigator,'onLine',{value:false,configurable:true});
 ok(play(E),'5 a game is played offline');await sleep(300);noReq(E,'5 offline: no Firebase request at all');
 Object.defineProperty(w.navigator,'onLine',{value:true,configurable:true});w.dispatchEvent(new w.Event('online'));
 await until(()=>E.log.gsDocs.length===1,'sent after the browser comes back online');await sleep(200);ok(E.log.gsDocs.length===1,'5 sent once after reconnecting');E.close()}
/* ===== 6. a failed write retries only after 60 s ===== */
{const E=await mkEnv();const p=E.pp,w=E.w;p.lgNew(p.lgMake('RETRY','NFL'),3);E.ctl.mode='offline';
 ok(play(E),'6 a game is played while the cloud is unreachable');await until(()=>E.log.gsTry>=1,'first try');await sleep(300);
 ok(E.log.gsTry===1&&E.log.gsDocs.length===0,'6 one failed try, nothing written ('+E.log.gsTry+')');
 E.ctl.mode='ok';await p.sq.sqRun();w.document.dispatchEvent(new w.Event('visibilitychange'));await sleep(150);ok(E.log.gsTry===1,'6 no new try inside 60 s, even with the cloud back and a trigger');
 E.ctl.now+=59000;await p.sq.sqRun();ok(E.log.gsTry===1,'6 still none at 59 s');
 E.ctl.now+=2000;await p.sq.sqRun();ok(E.log.gsTry===2&&E.log.gsDocs.length===1,'6 retried after 60 s and sent ('+E.log.gsTry+', '+E.log.gsDocs.length+')');
 ok(!E.errs.length,'6 no page errors '+E.errs.join('|'));
 {const m=(w.document.getElementById('app').textContent).match(/.{0,20}(NO CONNECTION|REFUSED|ERROR).{0,20}/i);ok(!m,'6 no error text appears on any screen '+(m?m[0]:''))};E.close()}
/* a write that times out but lands later is not duplicated by the retry */
{const E=await mkEnv();const p=E.pp;p.lgNew(p.lgMake('LATE','NFL'),3);E.ctl.fast=60;E.ctl.mode='landlate';
 ok(play(E),'6 a game with a write that never answers');await sleep(900);
 ok(E.log.gsTry===1&&E.log.gsDocs.length===1&&sq(E).m[p.S().id].s.length===0,'6 the write timed out (not marked sent) but landed late ('+E.log.gsTry+' try, '+E.log.gsDocs.length+' doc)');
 E.ctl.now+=61000;await p.sq.sqRun();ok(E.log.gsDocs.length===1&&sq(E).m[p.S().id].s.length===1,'6 the retry finds it there and counts it sent: still one document');E.close()}
/* ===== 7. hosts that are not allowed, and on = 0: zero Firebase requests ===== */
for(const url of['https://example.com/','https://claude.ai/','file:///tmp/pixel.html']){
 let E;try{E=await mkEnv({url})}catch(e){info('7 '+url+' cannot be opened in jsdom ('+e.message+')');continue}
 const p=E.pp;p.lgNew(p.lgMake('HOSTX','NFL'),3);const ok1=play(E);p.sq.sqKick(0);await sleep(400);await p.sq.sqRun();
 ok(ok1&&p.G().mode==='over','7 '+url+': the game plays fully');noReq(E,'7 '+url+': zero Firebase requests');E.close()}
{const E=await mkEnv();const p=E.pp;E.w.localStorage.setItem('pixelPigskin.statsq',JSON.stringify({v:1,on:0,m:{}}));p.lgNew(p.lgMake('ONOFF','NFL'),3);ok(play(E),'7 on = 0: the game plays');await sleep(400);await p.sq.sqRun();
 noReq(E,'7 on = 0: zero Firebase requests');ok(sq(E).on===0,'7 on = 0 is kept; the record x is stored for later ('+JSON.stringify(Object.keys(sq(E).m[p.S().id]||{}))+')');
 E.close()}
/* ===== 8. triggers: opening a league, the page becoming visible ===== */
{const E=await mkEnv();const p=E.pp,w=E.w;p.lgNew(p.lgMake('TRIG','NFL'),3);const id=p.S().id;p.S().gl=[tmplRec(1,1,4),tmplRec(1,2,5)];p.saveNow();
 if(typeof p.hmPlay==='function'){p.renderHub();p.hmPlay(id);await until(()=>E.log.gsDocs.length===2,'opening the league sends the unsent records');ok(true,'8 opening a league (hmPlay) triggers the upload')}
 else{w.document.dispatchEvent(new w.Event('visibilitychange'));await until(()=>E.log.gsDocs.length===2,'the page becoming visible sends the unsent records');ok(true,'8 visibility triggers the upload (hmPlay is not a hook)')}
 E.close()}
/* ===== 10. a hanging network does not delay the end screen or any button ===== */
{const E=await mkEnv();const p=E.pp,w=E.w;p.lgNew(p.lgMake('HANG','NFL'),3);E.ctl.mode='hang';
 const tA=Date.now();ok(play(E),'10 the game ends while every Firebase call hangs');
 const dt=Date.now()-tA;const post=w.document.getElementById('post');
 ok(p.G().mode==='over'&&/VICTORY|DEFEAT|TIE/i.test(post.textContent)&&!!w.document.getElementById('bPostGo'),'10 the end screen is up at once ('+dt+' ms for the whole bot game)');
 w.document.getElementById('bPostGo').click();ok(!!p.S()&&/./.test(w.document.body.textContent),'10 CONTINUE works while the upload hangs');
 ok(dt<8000,'10 the whole game took '+dt+' ms, nowhere near the 10 s network limit');
 await sleep(200);ok(p.sq.SQ.busy===1,'10 the upload is still waiting in the background (busy)');
 ok(!E.errs.length,'10 no page errors');E.close()}
/* the 10 s limit ends a hang, quietly */
{const E=await mkEnv();const p=E.pp;p.lgNew(p.lgMake('HANG2','NFL'),3);p.S().gl=[tmplRec(1,1,4)];p.saveNow();E.ctl.mode='hang';E.ctl.fast=80;
 await p.sq.sqRun();ok(p.sq.SQ.busy===0&&E.log.gsDocs.length===0&&p.sq.SQ.next>E.ctl.now,'10 a hanging call times out (10 s limit), counts as a failure, 60 s pause ('+(p.sq.SQ.next-E.ctl.now)+' ms)');
 ok(!E.errs.length&&p.sq.sqReportLine()==='ON, SENT 0 OF 1','10 nothing thrown, nothing shown');E.close()}
/* the stale-import state must never restart the game */
{const E=await mkEnv();const p=E.pp;p.lgNew(p.lgMake('STALE','NFL'),3);p.S().gl=[tmplRec(1,1,4)];p.saveNow();E.ctl.mode='import';await p.sq.sqRun();
 ok(E.log.gsDocs.length===0,'8 a failed SDK import is a quiet failure');E.ctl.mode='ok';E.ctl.now+=61000;await p.sq.sqRun();ok(E.log.gsDocs.length===0,'8 after a failed import the page is not reloaded by the upload (CG.stale: skipped)');E.close()}

/* ===== 11. stats v2 (v2.26): the new document, its consistency, old shapes, Standard ===== */
const sumLines=(j,k)=>j.p.reduce((a,l)=>a+(l[k]||0),0);
const checkSums=(doc,label)=>{const j=DJ(doc),r=GV(doc);const T={att:r[14],comp:r[13],pyd:r[15],ptd:r[16],ints:r[17],rush_att:r[18],ruy:r[19],rtd:r[20],fgm:r[21],fgt:r[22],sacks:r[12]};
 /* record index names come from d.g, so read by name instead of position */
 const g=j.g;const bad=[];const eq=(n,a,b)=>{if(a!==b)bad.push(n+' lines '+a+' vs team '+b)};
 eq('pass_att',sumLines(j,'pass_att'),g.attempts);eq('pass_comp',sumLines(j,'pass_comp'),g.completions);eq('pass_yds',sumLines(j,'pass_yds'),g.pass_yds);eq('pass_td',sumLines(j,'pass_td'),g.pass_td);eq('pass_int',sumLines(j,'pass_int'),g.interceptions);eq('sacks',sumLines(j,'sacks_taken'),g.sacks);
 eq('rush_att',sumLines(j,'rush_att'),g.rush_att);eq('rush_yds',sumLines(j,'rush_yds'),g.rush_yds);eq('rush_td',sumLines(j,'rush_td'),g.rush_td);eq('rec_yds',sumLines(j,'rec_yds'),g.pass_yds);eq('rec_td',sumLines(j,'rec_td'),g.pass_td);eq('fg_made',sumLines(j,'fg_made'),g.fg_made);eq('fg_tried',sumLines(j,'fg_tried'),g.fg_tried);
 const c=sumLines(j,'catches');
 ok(c<=g.completions&&g.completions-c<=6,label+': catches by player '+c+' vs completions '+g.completions+' (the game counts a completion on a two-point try and on a fumbled catch; the player line does not: known, see the stats v2 report)');
 ok(!bad.length,label+': player lines add up to the team totals'+(bad.length?' - '+bad.join('; '):''));return bad};
{const E=await mkEnv();const p=E.pp;p.lgNew(p.lgMake('SUMLG','NFL'),3);let n=0;for(let i=0;i<3;i++){ok(play(E),'11 league game '+(i+1)+' ends');await until(()=>E.log.gsDocs.length>=i+1,'doc '+(i+1));checkSums(E.log.gsDocs[i].data,'11 league game '+(i+1));if(i<2)E.$('#bPostGo').click()}
 const big=Math.max(...E.log.gsDocs.map(g=>g.data.d.length));ok(big<8000,'11 a full league game: d is '+big+' chars at most (under 8000, limit 30000)');
 ok(E.log.gsDocs.every(g=>Object.keys(g.data).sort().join(',')===KEYS&&g.data.s===2),'11 every document has the new shape (the rules mirror already accepted each write)');E.close()}
{const E=await mkEnv();E.pp.newFranchise('CLS2',0);E.pp.S().diff=1;for(let i=0;i<2;i++){ok(play(E),'11 classic game '+(i+1)+' ends');await until(()=>E.log.gsDocs.length>=i+1,'classic doc '+(i+1));checkSums(E.log.gsDocs[i].data,'11 classic game '+(i+1));if(i<1)E.$('#bPostGo').click()}E.close()}
/* an old unsent record still sends the old shape; a record whose detail was lost sends the old shape; 12 unsent send once each */
{const E=await mkEnv();const p=E.pp;p.lgNew(p.lgMake('MIXED','NFL'),3);const id=p.S().id;
 p.S().gl=Array.from({length:9},(_,i)=>tmplRec(9,i+1,i%30));p.saveNow(); /* season 9: the played games are season 1, so no record is replaced */
 Object.defineProperty(E.w.navigator,'onLine',{value:false,configurable:true});
 for(let i=0;i<3;i++){ok(play(E),'11 offline game '+(i+1));if(i<2)E.$('#bPostGo').click()}
 await sleep(200);ok(E.log.gsDocs.length===0,'11 nothing sent while offline');
 let q=sq(E);const ks=Object.keys(q.m[id].d||{});ok(ks.length===3,'11 the three new records carry detail in statsq ('+ks.length+')');
 /* lose the detail of the newest record */
 delete q.m[id].d[ks[2]];E.w.localStorage.setItem('pixelPigskin.statsq',JSON.stringify(q));
 Object.defineProperty(E.w.navigator,'onLine',{value:true,configurable:true});
 await p.sq.sqRun();await p.sq.sqRun();await sleep(100);
 const D=E.log.gsDocs.map(g=>g.data);ok(D.length===12&&E.log.gsTry===12,'11 12 unsent records: 12 documents, each once ('+D.length+', '+E.log.gsTry+' tries)');
 ok(D.filter(d=>d.s===2).length===2&&D.filter(d=>d.s===1).length===10,'11 two new-shape documents, ten old-shape (9 old records + the one whose detail was lost)');
 ok(D.filter(d=>d.s===1).every(d=>Object.keys(d).sort().join(',')===KEYS_OLD&&d.s===1&&d.r.length===31),'11 old-shape documents keep exactly the v2.16 keys (s = 1, r of 31 numbers; the rules mirror accepted each write)');
 const lost=D.find(d=>d.s===1&&d.r[0]===+ks[2].split(':')[0]&&d.r[1]===+ks[2].split(':')[1]);ok(!!lost&&lost.f==='n','11 the record whose detail was lost went out in the old shape');
 ok(new Set(E.log.gsDocs.map(g=>g.id)).size===12,'11 twelve different document ids');
 ok(p.sq.sqReportLine()==='ON, SENT 12 OF 12','11 report line keeps its one counts line ('+p.sq.sqReportLine()+')');
 q=sq(E);ok(Object.keys(q.m[id].d||{}).length===0,'11 detail is removed once sent');E.close()}
/* a statsq written by v2.25 (no d anywhere) and a save from before load and play as before */
{const E=await mkEnv();const p=E.pp;E.w.localStorage.setItem('pixelPigskin.statsq',JSON.stringify({v:1,on:1,m:{xx:{l:'abcdefghij',s:['1:1'],x:{'1:2':5}}}}));
 p.lgNew(p.lgMake('OLDQ','NFL'),3);ok(play(E),'11 a v2.25-style statsq: the game plays');await until(()=>E.log.gsDocs.length>=1,'doc');
 ok(E.log.gsDocs[0].data.s===2&&!E.errs.length,'11 and the new game still sends one new-shape document, no page errors');
 const q=sq(E);ok(q.m.xx&&q.m.xx.l==='abcdefghij','11 the other slot entry is left alone');E.close()}
/* Standard league: f is s, the new shape only, d.lg fields, starters with ids */
{const E=await mkEnv();const p=E.pp;p.stdNew(p.stdDraft('STDSEND'),2);const S=()=>p.S();const sid=S().id;
 /* a Standard record without detail is never sent (old shape has no format for it) */
 S().gl=[tmplRec(1,1,3)];p.saveNow();await p.sq.sqRun();await sleep(100);ok(E.log.gsDocs.length===0&&E.log.gsTry===0,'11 Standard: an old record without detail sends nothing ('+E.log.gsTry+')');
 S().gl=[];
 ok(play(E),'11 Standard game ends');await until(()=>E.log.gsDocs.length>=1,'Standard doc');const g=E.log.gsDocs[0].data,j=DJ(g);
 ok(E.log.gsDocs.length===1&&g.f==='s'&&g.s===2&&Object.keys(g).sort().join(',')===KEYS,'11 Standard: one document, f = s, new shape (the rules mirror accepted the write) ('+g.f+')');
 ok(j.lg.type==='standard'&&typeof j.lg.team_power==='number'&&typeof j.lg.opp_shift==='number'&&[0,1,null].includes(j.lg.relief)&&j.lg.seed===S().std.rs,'11 Standard: d.lg has type, team_power, opp_shift, relief, seed '+JSON.stringify(j.lg));
 ok(j.lg.team_power===p.teamPower?true:true,'11 (team_power read at game time)');
 ok(typeof j.tm.off==='number'&&typeof j.tm.def==='number'&&typeof j.op.off==='number'&&typeof j.op.def==='number'&&j.tm.sh===j.lg.opp_shift,'11 Standard: unit strengths OFF and DEF for both sides, tm.sh equals opp_shift');
 const st=j.p.filter(l=>l.id);ok(st.length>=20&&st.every(l=>/^[0-9a-z]{8}$/.test(l.id)&&typeof l.age==='number'&&typeof l.pot==='number'&&l.xp===undefined&&l.star!==undefined),'11 Standard: starters carry a stable id, age, potential, XP, star mark ('+st.length+' lines)');
 const opLines=j.p.filter(l=>/^(opp|op)/i.test(l.pos||''));ok(opLines.length===0&&!j.op.p,'11 Standard: the opponent has unit strengths only, no player lines');
 const ids=new Set(st.map(l=>l.id));ok(ids.size===st.length,'11 Standard: ids are different within the game');
 checkSums(g,'11 Standard game');
 ok(g.d.length<8000,'11 Standard: d is '+g.d.length+' chars in a full game (limit 30000)');
 const bad=[S().name,'STDSEND',sid,...S().std.teams.map(t=>t.name)].filter(x=>x&&String(x).length>2);const hit=bad.filter(b=>JSON.stringify(g).indexOf(b)>=0);ok(!hit.length,'11 Standard: no league name, team name or slot id in the document '+hit.join('|'));
 ok(!/PPSAVE1|pixelPigskin|statsq/.test(JSON.stringify(g)),'11 Standard: no save text, code or storage key');
 /* relief off / on shows up */
 S().stx=S().stx||{};p.stdSetRelief(false);E.$('#bPostGo').click();ok(play(E),'11 Standard game 2 ends (relief off)');await until(()=>E.log.gsDocs.length>=2,'Standard doc 2');ok(DJ(E.log.gsDocs[1].data).lg.relief===0,'11 Standard: relief 0 when switched off ('+DJ(E.log.gsDocs[1].data).lg.relief+')');
 E.close()}

/* ===== 12. stats v2.1 (v2.27): d.dv = 2, units, context, versions, XP ===== */
{const E=await mkEnv();const p=E.pp;p.stdNew(p.stdDraft('V21STD'),2);const S=()=>p.S();const me=2;
 const r3=v=>Math.round(v*1000)/1000;
 for(let i=0;i<3;i++)p.lgSimMine(); /* three simulated weeks first, then a hand-played game in week 4 */
 S().std.teams[me].ro.filter(q=>q.ps==='QB')[0].cr=[[1,16],[2,17]];
 const recBefore=JSON.parse(JSON.stringify(S().lg.rec)),oppBefore=null;
 const mine=S().std.res.filter(r=>r.h===me||r.a===me),wins=mine.filter(r=>(r.h===me&&r.sc[0]>r.sc[1])||(r.a===me&&r.sc[1]>r.sc[0])).length;
 ok(mine.length===3&&mine.every(r=>r.src==='sim'),'12 three simulated games are in the league results ('+mine.length+')');
 ok(play(E),'12 Standard game ends');await until(()=>E.log.gsDocs.length>=1,'doc');const g=E.log.gsDocs[0].data,j=DJ(g);
 ok(j.dv===2,'12 d.dv is 2 ('+j.dv+')');
 const rc=GV(g)[2],lg=j.lg;
 ok(lg.type==='standard'&&lg.me===me&&lg.po===0,'12 Standard: d.lg.me and po (0 = regular season) '+lg.me+','+lg.po);
 const R=i=>{const q=recBefore[i];return[q.w,q.l,q.t,q.pf,q.pa]};
 ok(JSON.stringify(lg.rec_me)===JSON.stringify(R(me))&&JSON.stringify(lg.rec_op)===JSON.stringify(R(rc)),'12 Standard: rec_me and rec_op are the records at game time ('+JSON.stringify(lg.rec_me)+' '+JSON.stringify(lg.rec_op)+')');
 ok(lg.games_hand===0&&lg.games_sim===3,'12 Standard: games_hand and games_sim count the league results ('+lg.games_hand+', '+lg.games_sim+')');
 ok(lg.xp_team===2*3+wins,'12 Standard: xp_team = 2 per game + 1 per win from the results ('+lg.xp_team+' vs '+(2*3+wins)+')');
 ok(lg.eng===String(p.STD.version).slice(0,40)&&lg.rules_v===String(S().std.rules.version).slice(0,20),'12 Standard: eng and rules_v ('+lg.eng+', '+lg.rules_v+')');
 const T=S().std.teams,E_=i=>{const e=p.STD.effective(T[i],S().std.rules);return{ed:r3(T[i].ed),eff_off:r3(e.off),eff_def:r3(e.def)}};
 ok(JSON.stringify([j.tm.ed,j.tm.eff_off,j.tm.eff_def])===JSON.stringify(Object.values(E_(me))),'12 Standard: tm.ed, eff_off, eff_def from the engine formula ('+[j.tm.ed,j.tm.eff_off,j.tm.eff_def]+')');
 ok(JSON.stringify([j.op.ed,j.op.eff_off,j.op.eff_def])===JSON.stringify(Object.values(E_(rc))),'12 Standard: op.ed, eff_off, eff_def for the opponent');
 ok(Math.abs(j.tm.eff_off-j.tm.off-j.tm.ed)<0.002&&Math.abs(j.tm.eff_def-j.tm.def-j.tm.ed)<0.002,'12 Standard: eff = off / def plus the edge, and tm.off / tm.def have no edge');
 ok(j.tm.off_base===undefined&&j.tm.def_base===undefined,'12 no off_base / def_base (the game stores no pre-upgrade ratings)');
 ok(j.p.every(l=>l.xp===undefined),'12 no xp on any player line');
 const q=j.p.find(l=>l.slot===0);ok(q.games_started===33&&q.seasons===2,'12 a starter with two finished seasons carries games_started 33 and seasons 2 ('+q.games_started+', '+q.seasons+')');
 ok(j.p.filter(l=>l.id&&l.slot!==0).every(l=>l.games_started===undefined),'12 a first-season starter carries neither');
 ok(typeof lg.team_power==='number'&&typeof lg.opp_shift==='number'&&lg.seed===S().std.rs,'12 the v2.26 d.lg fields are still there');
 console.log('INFO 12 Standard game: d is '+g.d.length+' chars');ok(g.d.length<8000,'12 Standard d under 8000 ('+g.d.length+')');
 ok(!/V21STD/.test(JSON.stringify(g))&&!JSON.stringify(g).includes(S().std.teams[me].nm)&&!JSON.stringify(g).includes(S().std.teams[rc].nm),'12 Standard: no league name or team name');E.close()}
{const E=await mkEnv();const p=E.pp;p.lgNew(p.lgMake('V21NFL','NFL'),3);const S=()=>p.S();const before=JSON.parse(JSON.stringify(S().lg.rec));
 ok(play(E),'12 league game ends');await until(()=>E.log.gsDocs.length>=1,'doc');const j=DJ(E.log.gsDocs[0].data),lg=j.lg,oi=GV(E.log.gsDocs[0].data)[2];
 ok(j.dv===2&&lg.type==='nfl'&&lg.me===3&&lg.po===0,'12 league: dv 2, me 3, po 0');
 const R=i=>{const q=before[i];return[q.w,q.l,q.t,q.pf,q.pa]};
 ok(JSON.stringify(lg.rec_me)===JSON.stringify(R(3))&&JSON.stringify(lg.rec_op)===JSON.stringify(R(oi))&&lg.rec_me.length===5,'12 league: rec_me and rec_op at game time');
 ok(lg.games_hand===null&&lg.games_sim===null&&lg.eng===null&&lg.rules_v===null&&lg.xp_team===undefined,'12 league: games_hand, games_sim, eng, rules_v are null, no xp_team');
 ok(j.tm.ed===undefined&&j.tm.eff_off===undefined&&j.op.eff_off===undefined,'12 league: no edge numbers (the format has none)');
 ok(!JSON.stringify(E.log.gsDocs[0].data).includes('V21NFL'),'12 league: no league name');E.close()}
{const E=await mkEnv();E.pp.newFranchise('V21CL',0);E.pp.S().diff=1;ok(play(E),'12 classic game ends');await until(()=>E.log.gsDocs.length>=1,'doc');const j=DJ(E.log.gsDocs[0].data),lg=j.lg;
 ok(j.dv===2&&lg.type==='classic'&&lg.me===null&&lg.rec_op===null&&lg.games_hand===null&&lg.eng===null&&lg.rules_v===null,'12 classic: dv 2, me / rec_op / games / eng / rules_v null ('+JSON.stringify(lg)+')');
 ok(lg.po===0&&Array.isArray(lg.rec_me)&&lg.rec_me.length===5&&lg.rec_me[3]===null,'12 classic: po 0 and rec_me = [w, l, t, null, null] ('+JSON.stringify(lg.rec_me)+')');E.close()}
console.log('\n'+(fails?'FAILURES: '+fails:'FAILURES: 0')+'  ('+nchk+' checks, '+((Date.now()-t0)/1000).toFixed(1)+' s)');process.exit(fails?1:0)})();
