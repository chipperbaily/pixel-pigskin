const {chromium}=require('playwright');const URL='http://localhost:8140/index.html';
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 for(const [nm,spec] of [['std36',{teams:36,conferences:2,divisions:3,games:12,playoff:8}],['std60COL','COLLEGE'],['std32NFL','NFL']]){
  const c=await b.newContext();const p=await c.newPage();await p.goto(URL);await p.waitForTimeout(300);
  const r=await p.evaluate(([nm,spec])=>{const pp=window.__pp;pp.stdNew(pp.stdDraft(nm,spec),0);const S=pp.S();const out={};
   for(let s=1;s<=20;s++){let g=0;while(!S.over&&g++<40){const po=S.phase==='playoff';const [mp,op]=pp.lgSimMy(po);pp.lgAfterGame(mp>op,mp===op&&!po,2,mp,op,'sim')}
    if(s===1||s===5||s===10||s===20){pp.saveNow();out['end S'+s]=Math.round(localStorage.getItem('pixelPigskin.s.'+S.id).length/1000)}
    if(s<20)pp.stdNewSeason()}return out},[nm,spec]);
  console.log(nm,JSON.stringify(r),'KB (characters)');await c.close()}
 await b.close()})();
