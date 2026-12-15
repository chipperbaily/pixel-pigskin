/* #141 (Dec 14, 2026) SAVE-SAFETY PACK. usage: node saves.js [index.html]
   Each sample in tests/saves/*.json is one phone's storage made by an OLD build (saves/mksaves.js). The current build must:
   list every league, open each one with the same team, season, week, record, phase and teams; save it again in the current form with
   nothing lost; resume the game in progress; keep the custom play in the playbook; import the old BACK UP ALL code on an empty phone.
   Then the PREVIOUS build (PP_PREV, default /home/claude/prev/index.html) opens the re-saved leagues when the save version didn't change. */
const make=require('./glenv.js'),fs=require('fs'),path=require('path');
const NEW=process.argv[2]||'/home/claude/pp/index.html',PREV=process.env.PP_PREV||'/home/claude/prev/index.html';
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c)fails++;console.log((c?'ok   ':'FAIL ')+m)};
const facts=d=>{if(!d)return null;const L=d.std,lg=d.lg&&!d.std?d.lg:null;
 return JSON.stringify({name:d.name,season:d.season,week:d.week,rec:[d.w|0,d.l|0,d.t|0],phase:d.phase,over:d.over||null,credits:d.credits,
  teams:L?L.teams.map(t=>t.nm):lg?lg.teams.map(t=>t.name):null,stm:d.stm,me:lg?lg.me:null,
  sph:L?L.ph:null,dp:L?L.dp:null,ssn:L?L.ssn:null,wk:L?L.wk:null,res:L?(L.res||[]).length:lg?(lg.res||[]).length:null,xo:d.xo?d.xo.st:null,
  ro:L?L.teams[d.stm|0].ro.map(p=>p.id).sort().join(','):null})};
const DIR=path.join(__dirname,'saves'),files=fs.readdirSync(DIR).filter(f=>/^v[\d]+\.json$/.test(f)).sort();
ok(files.length>=2,'0: the pack has samples ('+files.join(', ')+')');
(async()=>{
for(const f of files){const P=JSON.parse(fs.readFileSync(path.join(DIR,f),'utf8')),tag=f+' (made by v'+P.build+')';
 const E=make({index:NEW,pre:w=>{w.localStorage.clear();for(const[k,v]of Object.entries(P.ls))w.localStorage.setItem(k,v)}}),{w,pp}=E;
 const ix=pp.rdIdx().map(e=>e.id),ids=Object.entries(P.ids);
 ok(ids.every(([,id])=>ix.includes(id)),tag+' 1: every league is listed ('+ids.length+')');
 for(const[kind,id]of ids){const old=JSON.parse(P.ls['pixelPigskin.s.'+id]),want=facts(old),got=facts(pp.loadSlot(id));
  ok(got===want,tag+' 2: '+kind+' opens with the same team, season, week, record, phase and teams'+(got===want?'':'\n   was '+want+'\n   now '+got))}
 /* the game in progress resumes on its league */
 if(P.ids.std8&&P.ls['pixelPigskin.g.'+P.ids.std8]){pp.hmPlay(P.ids.std8);const g=pp.gsRead();ok(!!g&&g.g&&g.g.opp,tag+' 3: the game in progress is still offered (GAME IN PROGRESS)')}
 /* open each, save it again in the current form, nothing lost */
 for(const[kind,id]of ids){if(kind==='midgame')continue;let err='';try{pp.hmPlay(id);pp.saveNow()}catch(e){err=String(e&&e.message||e)}
  const raw=w.localStorage.getItem('pixelPigskin.s.'+id),d=raw&&JSON.parse(raw);
  ok(!err&&d&&d.sv===pp.SAVE_VERSION&&facts(d)===facts(JSON.parse(P.ls['pixelPigskin.s.'+id])),tag+' 4: '+kind+' saves again (save version '+(d&&d.sv)+') with nothing lost'+(err?' ERROR '+err:''))}
 ok(pp.pbList().some(p=>p&&p.name==='MY OLD PLAY'),tag+' 5: the custom play is still in the playbook');
 let herr='';try{pp.openMenu()}catch(e){herr=e.message}ok(!herr&&!E.errs.length,tag+' 6: HOME opens with no error'+(herr||E.errs.slice(0,2).join(' | ')));
 const after={};for(let i=0;i<w.localStorage.length;i++){const k=w.localStorage.key(i);after[k]=w.localStorage.getItem(k)}
 /* the old backup code on an empty phone */
 if(P.backup){const F=make({index:NEW,pre:w=>w.localStorage.clear()});await new Promise(r=>setTimeout(r,0));const r=await F.pp.importCode(P.backup);
  const got=r&&r.ok?r.ids.map(id=>facts(F.pp.loadSlot(id))).map(s=>{const o=JSON.parse(s);delete o.name;return JSON.stringify(o)}).sort():[];
  const want=ids.filter(([k])=>k!=='midgame').map(([,id])=>{const o=JSON.parse(facts(JSON.parse(P.ls['pixelPigskin.s.'+id])));delete o.name;return JSON.stringify(o)}).sort();
  ok(r&&r.ok&&JSON.stringify(got)===JSON.stringify(want)&&F.pp.pbList().some(p=>p&&p.name==='MY OLD PLAY'),tag+' 7: the old BACK UP ALL code imports every league and the playbook on an empty phone ('+(r&&r.ok?r.ids.length:r&&r.msg)+')')}
 /* the previous build reads what this build saved, when the save version is the same */
 if(fs.existsSync(PREV)){const pv=(fs.readFileSync(PREV,'utf8').match(/SAVE_VERSION=(\d+)/)||[])[1];
  if(+pv===pp.SAVE_VERSION){const Q=make({index:PREV,pre:w=>{w.localStorage.clear();for(const[k,v]of Object.entries(after))w.localStorage.setItem(k,v)}});
   const bad=ids.filter(([k,id])=>k!=='midgame'&&facts(Q.pp.loadSlot(id))!==facts(JSON.parse(after['pixelPigskin.s.'+id]))).map(([k])=>k);
   ok(!bad.length,tag+' 8: the previous build ('+(fs.readFileSync(PREV,'utf8').match(/APP_VERSION="([0-9.]+)"/)||[])[1]+') opens what this build saved'+(bad.length?' BAD '+bad:''))}
  else console.log('skip 8: the save version changed ('+pv+' -> '+pp.SAVE_VERSION+'): the previous build is not expected to read it')}
 else console.log('skip 8: no previous build at '+PREV)}
console.log(fails?fails+' of '+n+' FAILED':'ALL '+n+' OK');process.exit(fails?1:0)})();
