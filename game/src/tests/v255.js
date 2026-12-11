/* v2.55: a new Standard league starts with every quarterback at 3.0 or better in ARM and ACCURACY (stdDraft); nothing else of the league changes. Run: node v255.js */
const make=require('./glenv.js');let n=0,f=0;const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const env=make({}),pp=env.pp;
let seed=99;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
const SPECS=[['NFL','NFL'],['COLLEGE','COLLEGE'],['8 teams',undefined],['custom 12',{teams:12,conferences:2,divisions:2,games:11,playoff:6}]];
for(const[nm,spec]of SPECS){
 let bad=0,raised=0,qbs=0,same=0,tot=0,minArm=99,minAcc=99,potBad=0;
 for(let i=0;i<30;i++){
  const r=Math.random;Math.random=rnd;let L;try{L=pp.stdDraft('T',spec)}finally{Math.random=r}
  const std=L._std,ref=pp.STD.makeLeague(std.rs,pp.STD_RULES,undefined,spec);   /* the engine's own league for the same seed */
  std.teams.forEach((t,ti)=>t.ro.forEach((p,pi)=>{const q=ref.teams[ti].ro[pi];tot++;
   if(p.ps==='QB'){qbs++;minArm=Math.min(minArm,p.rt.arm);minAcc=Math.min(minAcc,p.rt.acc);if(p.rt.arm<3||p.rt.acc<3)bad++;if(p.pt<3)potBad++;if(q.rt.arm<3||q.rt.acc<3)raised++;
    for(const k of['arm','acc'])if(q.rt[k]>=3&&p.rt[k]!==q.rt[k])same--}
   else if(JSON.stringify(p)===JSON.stringify(q))same++}));
 }
 const nonQb=tot-qbs;
 ok(bad===0&&potBad===0,nm+': all '+qbs+' quarterbacks of 30 leagues are 3.0 or better in both ratings (lowest arm '+minArm+', accuracy '+minAcc+')');
 ok(same===nonQb,nm+': every other player and every QB that was fine is exactly the engine\'s ('+same+' of '+nonQb+')');
}
ok(env.errs.length===0,'no page error');
console.log('\nv2.55 QB floor: '+(n-f)+' passed, '+f+' failed');process.exit(f?1:0);
