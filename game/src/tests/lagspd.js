/* v2.76 speed guard: a 36-team Standard league (week 6, Chrome at 4x CPU slowdown). Each number is divided by a fixed bench run in the same page, so a slower machine does not fail it. It fails when a number is more than 25% above lagbase.json (written by: node lagspd.js --write). Median of 5 runs. */
const {chromium}=require('playwright');const fs=require('fs');
const URL=process.env.LAG_URL||'http://localhost:8140/index.html';const BASE=__dirname+'/lagbase.json';
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
const med=a=>{a=a.slice().sort((x,y)=>x-y);return a[Math.floor(a.length/2)]};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const c=await b.newContext({viewport:{width:390,height:780},hasTouch:true,isMobile:true,deviceScaleFactor:3});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto(URL);await p.waitForTimeout(500);
 await p.evaluate(()=>{const pp=window.__pp;let x=36;const o=Math.random;Math.random=()=>{x=(x*1664525+1013904223)>>>0;return x/4294967296};
  pp.stdNew(pp.stdDraft('SPD36',{teams:36,conferences:2,divisions:3,games:12,playoff:8}),0);for(let g=0;g<6;g++){const [mp,op]=pp.lgSimMy(false);pp.lgAfterGame(mp>op,mp===op,2,mp,op,'sim')}Math.random=o;pp.saveNow();pp.renderHub()});
 const cdp=await c.newCDPSession(p);await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});await p.waitForTimeout(300);
 const R={bench:[],saveChanged:[],saveSame:[],look:[],league:[],team:[],game:[]};
 for(let i=0;i<5;i++){
  R.bench.push(await p.evaluate(()=>{const o={a:Array.from({length:3000},(_,i)=>({id:i,n:'PLAYER '+i,r:[i%10,i%7,i%5],s:'x'.repeat(10)}))};const t=performance.now();for(let k=0;k<12;k++)JSON.parse(JSON.stringify(o));return performance.now()-t}));
  R.saveChanged.push(await p.evaluate(()=>{const pp=window.__pp;pp.S().credits++;const t=performance.now();pp.saveNow();return performance.now()-t}));
  R.saveSame.push(await p.evaluate(()=>{const pp=window.__pp;pp.saveNow();const t=performance.now();pp.saveNow();return performance.now()-t}));
  for(const [k,sel] of [['league','[data-shn=league]'],['team','[data-shn=team]'],['game','[data-shn=game]'],['look','[data-shn=look]']]){
   await p.waitForTimeout(1100);
   R[k].push(await p.evaluate(async sel=>{const e=document.querySelector(sel);const t=performance.now();e.click();await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));return performance.now()-t},sel))}
  await p.evaluate(()=>window.__pp.renderHub())}
 await b.close();
 const M={};for(const k of Object.keys(R))M[k]=med(R[k]);const N={};for(const k of Object.keys(R))if(k!=='bench')N[k]=+(M[k]/M.bench).toFixed(3);
 console.log('median ms',JSON.stringify(M),'\nper bench',JSON.stringify(N));
 ok(errs.length===0,'no page errors '+errs.join('|').slice(0,200));
 if(process.argv.includes('--write')){fs.writeFileSync(BASE,JSON.stringify({note:'v2.76 36-team week 6, 4x CPU, median of 5, ms divided by bench',N},null,1));console.log('baseline written')}
 else{const B=JSON.parse(fs.readFileSync(BASE,'utf8')).N;
  for(const k of Object.keys(B)){if(k==='saveSame')continue;const slack=k==='saveChanged'?0.05:0.15;ok(N[k]<=B[k]*1.25+slack,k+': '+N[k]+' per bench, baseline '+B[k]+' (limit '+(B[k]*1.25+slack).toFixed(3)+')')}
  ok(N.saveSame<=N.saveChanged*0.75+0.02,'a save with nothing changed costs well under a real save ('+N.saveSame+' vs '+N.saveChanged+' per bench)')}
 console.log(fails?fails+' FAILED':'all passed');process.exit(fails?1:0)})();
