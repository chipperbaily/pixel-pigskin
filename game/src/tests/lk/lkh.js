/* shared helpers of the linked-league tests (v2.33): HQ's own cloud layer as the COMMISSIONER, HQ's in-memory Firestore (with the candidate rules) as the cloud, and jsdom game instances as the friends. */
const vm=require('vm'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const HERE=__dirname,GAMEDIR=process.env.PP_DIR||(fs.existsSync(path.resolve(HERE,'..','..','lg-std.js'))?path.resolve(HERE,'..','..'):'/home/claude/pp');   /* D:\Pigskin\src when the tests sit in src\tests\lk */
const make=require(path.join(HERE,'..','glenv.js'));
let FS=null;const fake=async()=>FS||(FS=await import(path.join(HERE,'fake-firestore.mjs')));
let pass=0,fail=0;const fails=[];
function check(name,ok,detail){if(ok)pass++;else{fail++;fails.push(name)}console.log((ok?'ok   ':'FAIL ')+name+(detail!==undefined&&(!ok||process.env.VERBOSE)?'  ['+detail+']':''))}
function summary(label){console.log('\n'+label+': '+pass+' passed, '+fail+' failed'+(fail?'\nFAILED: '+fails.join(' | '):''));return fail===0}
/* HQ's cloud layer text, run in a plain context with the game's own lg-engine.js and lg-std.js (the same files HQ loads) */
function hqCloud(o){
 const ctx=vm.createContext({console});ctx.globalThis=ctx;ctx.crypto=crypto.webcrypto;
 vm.runInContext(fs.readFileSync(path.join(GAMEDIR,'lg-engine.js'),'utf8')+'\n;this.LGE=LGE;',ctx);
 vm.runInContext(fs.readFileSync(path.join(GAMEDIR,'lg-std.js'),'utf8')+'\n;this.LGSTD=LGSTD;',ctx);
 const m=fs.readFileSync(path.join(GAMEDIR,'std.js'),'utf8').match(/const STD_RULES=(\{.*\});?\n/);ctx.STD_RULES=JSON.parse(m[1]);
 vm.runInContext('this.STD=LGSTD.make(LGE);',ctx);
 vm.runInContext(fs.readFileSync(path.join(HERE,'lg-cloud.js'),'utf8')+'\n;this.__ok=true;',ctx);   /* v2.43: HQ's lg-cloud.js (HQ 0.7), the same file the game embeds */
 if(!o||!o.newLayout)vm.runInContext('var __pc=planCreate;planCreate=function(n,u,s,o){return __pc(n,u,s,o||{layout:1})};',ctx);   /* the older suites test the OLD layout (one document per team); the new ones pass {newLayout:true} */
 return ctx}
const GOOGLE_A={uid:'uidCommissionerAAAA1',email:'chipper@example.com',displayName:'Chipper'};
async function newWorld(){const F=await fake();return{F,store:F.createStore()}}
/* the commissioner: a Google user, HQ's adapter, a created league */
async function commissioner(world,name,seedRs,o){
 const C=hqCloud(o),sdk=world.F.makeSdk(world.store,{google:GOOGLE_A});sdk.setGoogleUser(GOOGLE_A);await sdk.F.signInWithPopup();
 const app=sdk.A.initializeApp({},'hq'),db=sdk.X.getFirestore(app),ad=C.makeSdkAdapter(sdk.X,db),uid=sdk.currentUser().uid;
 const plan=C.planCreate(name||'TEST LEAGUE',uid);
 if(seedRs!=null){const L=C.STD.makeLeague(seedRs,C.STD_RULES,undefined,o&&o.spec?C.STD.shapeOf(o.spec).shape:undefined);L.nm=plan.name;const p2=C.planOf(L,uid,plan.lg,Date.now(),o&&o.newLayout?2:1);await C.createLeague(ad,p2);Object.assign(plan,p2)}
 else await C.createLeague(ad,plan);
 const cache={weeks:{},hist:{}};
 const me={C,ad,uid,plan,lg:plan.lg,code:plan.code,cache,
  async meta(){return(await ad.get(C.PATH.meta(plan.lg))).data},
  async build(){const m=await me.meta(),parts=await C.readParts(ad,plan.lg,m,null);return C.buildLeague(m,parts.teamDocs,parts.weeks,parts.hist)},
  async buildJson(){return JSON.stringify(await me.build())},
  async adv(mode,picks){const m=await me.meta();return C.advanceWeek(ad,plan.lg,{uid,expect:{season:m.season,wk:m.wk,ph:m.ph,updatedAt:m.updatedAt},picks:picks||{},mode:mode||'sim',cache})},
  async off(){const m=await me.meta();return C.runOffseason(ad,plan.lg,{uid,expect:{season:m.season,wk:m.wk,ph:m.ph,updatedAt:m.updatedAt},cache})},
  async simMark(wkNo,gi,on){const m=await me.meta();return C.setSimMark(ad,plan.lg,{uid,expect:{season:m.season,wk:m.wk,ph:m.ph,updatedAt:m.updatedAt},wkNo:wkNo,gi:gi,on:on})},
  async audit(i){const m=await me.meta(),d=(await ad.get(C.PATH.team(plan.lg,i))).data;return C.auditTeam(d,C.rulesOf(m),d.bl)}};
 return me}
/* a friend: a game in jsdom whose cloud connection is an adapter on its OWN anonymous user (offline switch: fr.net=false) */
async function friend(world,label,opts){
 opts=opts||{};const env=make(opts),pp=env.pp,sdk=world.F.makeSdk(world.store);await sdk.F.signInAnonymously();
 const app=sdk.A.initializeApp({},label||'friend'),db=sdk.X.getFirestore(app),raw=pp.LNC.makeSdkAdapter(sdk.X,db),fr={env:env,pp:pp,sdk:sdk,uid:sdk.currentUser().uid,net:true,calls:0,label:label};
 const off=()=>Promise.reject({cgKind:'net'});
 const gate=f=>(...a)=>{fr.calls++;return fr.net?f(...a):off()};
 const ad={get:gate(raw.get),list:gate(raw.list),set:gate(raw.set),update:gate(raw.update),del:gate(raw.del),batch:gate(raw.batch),transaction:raw.transaction,onSnapshot:(...a)=>fr.net?raw.onSnapshot(...a):(()=>{})};
 fr.ad=ad;fr.raw=raw;pp.LN.test={ad:ad,uid:fr.uid};
 fr.S=()=>pp.S();fr.json=()=>JSON.stringify(pp.S().std);
 fr.join=async(code,idx,nm)=>{const info=await pp.lnFind(code);return pp.lnJoin(info,idx,nm||'FRIEND')};
 return fr}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
module.exports={check,summary,hqCloud,newWorld,commissioner,friend,sleep,GOOGLE_A,make};
