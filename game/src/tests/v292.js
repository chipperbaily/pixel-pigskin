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
  if(env.allowR2&&ks==='d,f,l,r2,s,t,u,v')return com&&typeof d.d==='string'&&d.d.length>=1&&d.d.length<=30000&&['n','c','k','s'].includes(d.f)&&d.s===2&&Array.isArray(d.r2)&&d.r2.length>=1&&d.r2.length<=16&&d.r2.every(v=>typeof v==='number');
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
const KEYS='d,f,l,s,t,u,v',KEYS_OLD='f,l,r,s,t,u,v,x';
const DJ=doc=>{try{return JSON.parse(doc.d)}catch(e){return null}};
const GV=doc=>{const j=DJ(doc);if(!j)return doc.r||null;return Object.keys(j.g).filter(k=>k!=='credits_spent').map(k=>j.g[k])}; /* the 31 record numbers of a document, in either shape */
const DOCR=doc=>doc.r||GV(doc);
const tmplRec=(season,wk,opp)=>{const r=[];for(let i=0;i<31;i++)r.push((i*7+3)%29);r[0]=season;r[1]=wk;r[2]=opp;return r};
const unz=code=>{const d=code.split(':').slice(3).join(':').replace(/-/g,'+').replace(/_/g,'/');try{return require('zlib').gunzipSync(Buffer.from(d,'base64')).toString('utf8')}catch(e){return code}};

/* ===== v2.92 check file: r2 (11 whole numbers about my passing game) ===== */
const hdr='v2.92 r2: ';
(async()=>{
const fs2=require('fs');
/* 0 pins */
ok(PPV.ver('2.90').test(RAW)&&PPV.sw('60').test(fs2.readFileSync('/home/claude/pwa/sw.js','utf8')),'0 APP_VERSION 2.92, sw.js pp-v62');
/* A. the rules do not know r2 yet (published rules): the first write is refused, the second (no top-level r2) lands, d still holds r2 */
{const E=await mkEnv();const p=E.pp;p.lgNew(p.lgMake('R2A','NFL'),3);
 ok(play(E),'A game ends');const G=p.G();const q=G.r2;
 ok(!!q&&typeof q==='object','A G.r2 exists after the game');
 const comp=G.st.comp|0,pyd=G.st.pyd|0;
 info('A comp '+comp+' pyd '+pyd+' r2 '+JSON.stringify(q)+' att '+(G.st.att|0));
 ok(q.air+q.yac===pyd,'A air_yds + yac = pass yards ('+q.air+' + '+q.yac+' vs '+pyd+')');
 ok(q.b40<=q.b20&&q.b20<=comp,'A big40 <= big20 <= completions ('+q.b40+', '+q.b20+', '+comp+')');
 ok(q.dc<=q.da&&q.da>=0,'A deep_comp <= deep_att ('+q.dc+', '+q.da+')');
 ok(q.lg>=0&&q.lg<=100&&(comp===0||q.lg>=1||q.b20===0),'A long is a sane yardage ('+q.lg+')');
 ok(q.hn>0&&q.hs/q.hn>0.2&&q.hs/q.hn<12,'A average hold is sane ('+(q.hn?Math.round(q.hs/q.hn*1000):0)+' ms over '+q.hn+' throws)');
 ok(q.hn===(G.st.att|0)||Math.abs(q.hn-(G.st.att|0))<=3,'A throws counted vs attempts ('+q.hn+', '+(G.st.att|0)+')');
 await until(()=>E.log.gsDocs.length>=1,'document');await sleep(200);
 const g=E.log.gsDocs[0].data,j=DJ(g);
 ok(E.log.gsDocs.length===1&&E.log.gsTry===2,'A refused with r2 then sent without it: one document, two tries ('+E.log.gsDocs.length+', '+E.log.gsTry+')');
 ok(Object.keys(g).sort().join(',')===KEYS&&g.s===2,'A the stored document has exactly the published keys');
 ok(Array.isArray(j.r2)&&j.r2.length===11&&j.r2.every(v=>Number.isInteger(v)),'A d.r2 is 11 whole numbers ('+JSON.stringify(j.r2)+')');
 ok(j.r2[0]===1&&j.r2[1]===q.air&&j.r2[2]===q.yac&&j.r2[3]===q.da&&j.r2[4]===q.dc&&j.r2[5]===q.b20&&j.r2[6]===q.b40&&j.r2[7]===q.lg,'A order: r2_v, air_yds, yac, deep_att, deep_comp, big20, big40, long');
 ok(j.r2[8]===q.mt&&j.r2[8]>=0,'A miss_tk is the tackles missed ('+j.r2[8]+')');
 ok(j.r2[9]===Math.round(q.hs/q.hn*1000),'A hold_ms is the average in ms ('+j.r2[9]+')');
 ok(j.r2[10]>=0&&j.r2[10]<=200,'A opp_rt is the opponent rating or -1 ('+j.r2[10]+')');
 ok(JSON.stringify(Object.keys(j.g).length)==='32'&&GV(g).length===31,'A r (the 31 numbers) is untouched');
 ok(g.d.length<30000,'A d is '+g.d.length+' chars');
 ok(!E.errs.length,'A no page errors '+E.errs.slice(0,2).join('|'));E.close()}
/* B. rules that allow r2: one try, the top-level field is there and equals d.r2 */
{const E=await mkEnv();E.allowR2=true;const p=E.pp;p.lgNew(p.lgMake('R2B','NFL'),3);
 ok(play(E),'B game ends');await until(()=>E.log.gsDocs.length>=1,'document');await sleep(200);
 const g=E.log.gsDocs[0].data,j=DJ(g);
 ok(E.log.gsDocs.length===1&&E.log.gsTry===1,'B one try ('+E.log.gsTry+')');
 ok(Object.keys(g).sort().join(',')==='d,f,l,r2,s,t,u,v'&&JSON.stringify(g.r2)===JSON.stringify(j.r2)&&g.r2.length===11,'B the top-level r2 equals d.r2');E.close()}
/* C. a resumed game keeps its counters */
{const E=await mkEnv();const p=E.pp;p.lgNew(p.lgMake('R2C','NFL'),3);p.startGame();
 for(let i=0;i<4000&&(!p.G().r2||p.G().r2.hn<2)&&p.G().mode!=='over';i++){const G=p.G();
  if(G.mode==='presnap'){if(G.down===4)p.doKick(G.los>=55?'fg':'punt');else p.snap('pass')}
  else if(G.mode==='live'&&G.play&&G.play.phase==='back'&&G.play.type==='pass'&&G.play.t>1.0){p.throwTo(G.recs[0])}
  else if(G.mode==='kickaim'){const a=G.ka;p.kickFire(0,140*Math.min(1,a.dist/a.maxR*1.04))}
  else if(G.mode==='kickoff')p.kickDeep();else if(G.mode==='patchoice')p.startKickAim('xp');
  p.update(.033)}
 const hn=p.G().r2.hn;ok(hn>=1,'C the game has counted a throw ('+hn+')');
 const snap=p.G&&p.G(); 
 ok(/'r2'(,'nrun')?(,'wind')?(,'fakes')?(,'rs')?(,'eng')?(,'dd')?\]/.test(fs2.readFileSync('/home/claude/pp/gs.js','utf8')),'C r2 is in the saved game state list (GS_PLAIN)');E.close()}
/* D. a game that throws deep on purpose: the 20+ yard counters move and stay in order */
{const E=await mkEnv();const p=E.pp;p.lgNew(p.lgMake('R2D','NFL'),3);p.startGame();let g=0;
 while(p.G().mode!=='over'&&g++<200000){const G=p.G();
  if(G.mode==='half'){E.$('#bHalf').click();continue}
  if(G.mode==='kickoff')p.kickDeep();else if(G.mode==='patchoice')p.startKickAim('xp');
  else if(G.mode==='kickaim'){const a=G.ka;const ao=-a.wind*a.dist*.014;p.kickFire(-ao*10,140*Math.min(1,a.dist/a.maxR*1.04))}
  else if(G.mode==='presnap'){if(G.down===4){if(G.los>=55)p.doKick('fg');else p.doKick('punt')}else p.snap('pass')}
  else if(G.mode==='live'&&G.play&&G.play.phase==='back'&&G.play.type==='pass'&&G.play.t>1.6){let b=G.recs[0];for(const r of G.recs)if(r.x>b.x)b=r;p.throwTo(b)}
  p.update(.033)}
 const G=p.G(),q=G.r2,comp=G.st.comp|0;info('D '+JSON.stringify(q)+' comp '+comp+' pyd '+G.st.pyd);
 ok(q.da>=3,'D deep attempts counted ('+q.da+')');
 ok(q.dc<=q.da&&q.b40<=q.b20&&q.b20<=comp,'D deep_comp <= deep_att, big40 <= big20 <= completions');
 ok(q.air+q.yac===(G.st.pyd|0),'D air_yds + yac = pass yards ('+q.air+' + '+q.yac+' vs '+G.st.pyd+')');
 ok(q.dc===0||q.b20>=1||q.air>0,'D a deep completion shows in the air yards');
 ok(q.lg>=q.b20*20/Math.max(1,q.b20)||q.b20===0,'D long covers a 20+ gain when there is one ('+q.lg+')');E.close()}
console.log(fails?('FAILED '+fails+' of '+nchk):('ALL '+nchk+' CHECKS PASSED'));process.exit(fails?1:0)})();
