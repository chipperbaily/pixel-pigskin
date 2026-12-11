const {chromium}=require('playwright');
const URL=process.env.URL||'http://localhost:8140/index.html',N=+process.env.N||20000;
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const p=await (await b.newContext()).newPage();p.on('pageerror',e=>console.log('ERR',e.message));
 await p.goto(URL);await p.waitForTimeout(250);
 await p.evaluate(()=>{const pp=window.__pp;pp.lgNew(pp.lgMake('SIM','NFL'),1);pp.startGame()});
 const R=await p.evaluate(N=>{const pp=window.__pp,G=pp.G();G.opp.off=5;pp.S().r.def=5;pp.S().diff=5;G.home=null;G.me=7;G.op=7;G.clock=G.qLen*2.5; /* mid game, tied: neutral */
  const ids=pp.DEFD.filter(d=>!d.nw).map(d=>d.id),out={};
  const run=(call)=>{const c={td:0,fg:0,to:0,pt:0};let p0=null;for(let i=0;i<N;i++){const o=pp.simOpp(25,call);p0=o.p;c[o.kind==='td'?'td':o.kind==='fg'?'fg':o.kind==='to'?'to':(o.text.indexOf('FIELD GOAL MISSED')>=0?'fg':'pt')]++}
   return{rates:Object.fromEntries(Object.entries(c).map(([k,v])=>[k,v/N])),p:p0}};
  out.auto=run(null);for(const id of ids)for(const st of['PASS','RUN'])out[id+'/'+st]=run({sch:id,style:st});
  G.clock=G.qLen*.8;G.me=21;G.op=14;out['pv/LATELEAD']=run({sch:'pv',style:'PASS'});out['auto/LATELEAD']=run(null);
  return out},N);
 const A=R.auto.p;console.log('AUTO probabilities pTD pFG pTO: '+A.map(x=>x.toFixed(4)).join(' '));
 const fam=await p.evaluate(()=>window.__pp.dcFam);
 const f=(id,st)=>R[id+'/'+st].p[0]/A[0];
 console.log('\nscheme       style  pTD(x)  pFG(x)  pTO(x) | rolled % TD  FG(att)  TO  PUNT');
 for(const id of Object.keys(fam).filter(k=>R[k+'/PASS']))for(const st of['PASS','RUN']){const r=R[id+'/'+st];console.log(id.padEnd(5),String(fam[id]).padEnd(2),st.padEnd(5),(r.p[0]/A[0]).toFixed(3),(r.p[1]/A[1]).toFixed(3),(r.p[2]/A[2]).toFixed(3),'|',(r.rates.td*100).toFixed(1).padStart(5),(r.rates.fg*100).toFixed(1).padStart(5),(r.rates.to*100).toFixed(1).padStart(5),(r.rates.pt*100).toFixed(1).padStart(5))}
 console.log('AUTO rolled',JSON.stringify(R.auto.rates));
 // expected opponent points per drive (TD 6.93 points, FG 85% x 3), 50/50 average vs AUTO
 const ep=p=>p[0]*6.93+p[1]*.85*3,EA=ep(A);console.log('\nEXPECTED POINTS PER DRIVE vs AUTO, 50/50 styles');for(const id of Object.keys(fam).filter(k=>R[k+'/PASS'])){const e=(ep(R[id+'/PASS'].p)+ep(R[id+'/RUN'].p))/2/EA;console.log('  '+id.padEnd(5)+e.toFixed(3));if(id!=='pv')ok(Math.abs(e-1)<=.08,id+': 50/50 expected points per drive '+e.toFixed(3)+' of AUTO (within 8%)')}
 // goals
 const ex=['pv'];
 for(const id of Object.keys(fam).filter(k=>R[k+'/PASS'])){if(ex.includes(id))continue;const avg=(f(id,'PASS')+f(id,'RUN'))/2,sw=Math.max(f(id,'PASS'),f(id,'RUN'))/Math.min(f(id,'PASS'),f(id,'RUN'))-1;
  ok(Math.abs(avg-1)<=.08,id+': 50/50 average pTD '+avg.toFixed(3)+' of AUTO (within 8%)');ok(sw<=(['c3','c2','t2','c4','c6'].includes(id)?1.12:.42),id+': matched vs mismatched swing '+(sw*100).toFixed(1)+'% (v2.37: the five zone cards were given a job (zone-card spec): up to 111% (COVER 4); the others go up to 41% (0 BLITZ))')}
 ok(Math.abs((f('pv','PASS')+f('pv','RUN'))/2-1.3)<.001,'pv (not late): pTD x1.30 as specified (a deliberately bad call, listed as the exception to the 8% average)');
 const swings=Object.keys(fam).filter(k=>R[k+'/PASS']).filter(i=>!ex.includes(i)).map(id=>Math.max(f(id,'PASS'),f(id,'RUN'))/Math.min(f(id,'PASS'),f(id,'RUN'))-1);
 console.log('swings',swings.map(x=>(x*100).toFixed(0)).join(' '));
 ok(swings.every(s=>s>=.10&&s<=1.12),'every scheme swings pTD between about 10% and 112% (v2.37: the zone cards 45% to 111%, the others 10% to 42%)');
 const pl=R['pv/LATELEAD'].p[0]/R['auto/LATELEAD'].p[0];console.log('PREVENT late+lead pTD x',pl.toFixed(3));
 await b.close();console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})();
