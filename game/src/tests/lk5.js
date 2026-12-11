/* v2.33 Milestone 3: a LOCAL Standard league saved by v2.32 restores in this build and plays on byte for byte like v2.32 (nothing in it is linked).
   usage: node lk5.js [path of the v2.32 index.html]  (default ../../backups/index.pre_v2.33.html from src\tests, or /tmp/o232/index.html) */
const fs=require('fs'),path=require('path');
const make=require(fs.existsSync(path.join(__dirname,'glenv.js'))?'./glenv.js':'../glenv.js');
const OLD=process.argv[2]||[path.resolve(__dirname,'..','..','backups','index.pre_v2.33.html'),'/tmp/o232/index.html'].find(f=>fs.existsSync(f));
const NEW=process.env.PP_INDEX||[path.resolve(__dirname,'..','..','index.html'),'/home/claude/pp/index.html'].find(f=>fs.existsSync(f));
let fails=0;const ok=(c,m)=>{if(!c)fails++;console.log((c?'ok   ':'FAIL ')+m)};
const J=JSON.stringify;
const seeded=(w,seed)=>{let a=seed>>>0;w.Math.random=()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}};
const RSS=918273;
const strip=o=>{o=JSON.parse(J(o));delete o.id;delete o.sv;delete o.app;delete o.pv;delete o.yp;return J(o)};
for(const me of[0,3,6]){
 const a=make({index:OLD});const o=a.w.Math.random;a.w.Math.random=()=>RSS/4294967296;const d=a.pp.stdDraft('PROOF 8');a.pp.stdNew(d,me);a.w.Math.random=o;seeded(a.w,70+me);
 for(let k=0;k<5;k++){a.pp.lgSimMine();a.w.document.getElementById('bPostGo').click()}
 const Sx=a.pp.S();Sx.credits+=9;a.pp.stdBuy('up','rb',a.pp.upCost(Sx.r.rb));a.pp.saveNow();
 const id=Sx.id,dump={};for(let i=0;i<a.w.localStorage.length;i++){const k=a.w.localStorage.key(i);dump[k]=a.w.localStorage.getItem(k)}
 const run=(index)=>{const e=make({index});for(const k of Object.keys(dump))e.w.localStorage.setItem(k,dump[k]);e.pp.lgNew(e.pp.lgMake('TMP','NFL'),1);for(const k of Object.keys(dump))e.w.localStorage.setItem(k,dump[k]);{const cur=e.pp.S(),ld=e.pp.loadSlot(id);for(const k of Object.keys(cur))delete cur[k];Object.assign(cur,ld);e.pp.stdAttach(cur)}const S0=strip(e.pp.S());seeded(e.w,500+me);const pp=e.pp,out=[];
  for(let s=0;s<2;s++){let g=0;while(!pp.S().over&&g++<60){pp.lgSimMine();e.w.document.getElementById('bPostGo').click()}out.push(J(pp.S().std));e.w.document.getElementById('bNext')&&0;pp.showSeasonEnd();e.w.document.getElementById('bNext').click()}
  const slot=strip(pp.loadSlot(id));return{S0,out,S:strip(pp.S()),slot,errs:e.errs.length,link:!!pp.S().lnk,ix:J(pp.rdIdx().map(e=>{const c=Object.assign({},e);delete c.upd;return c}))}};
 const x=run(OLD),y=run(NEW);if(process.env.DBG){console.log(x.ix);console.log(y.ix)}
 ok(x.S0===y.S0,'team '+me+': the v2.32 save opens in this build as exactly the same state');
 ok(x.errs===0&&y.errs===0&&x.S.length>5000&&!y.link,'team '+me+': both builds play two seasons without errors, nothing linked ('+x.S.length+' bytes)');
 ok(x.out.join('|')===y.out.join('|'),'team '+me+': the league after each season is identical');
 ok(x.S===y.S&&x.slot===y.slot,'team '+me+': the whole state and the saved slot after two seasons are identical');
 ok(x.ix===y.ix,'team '+me+': the list entry (MY LEAGUES) is identical, no LINKED mark on a local league')}
process.exit(fails?1:0);
