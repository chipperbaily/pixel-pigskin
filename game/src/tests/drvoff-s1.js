/* v2.35 copy of drvoff.js: the reference is the stage 1 build itself (no speed patch needed), the game under test the stage 2 build; same seeded games. v2.29: with the switch OFF the game is bit-for-bit v2.28: the same seeded hand-played games (Simple league, Standard league with relief ON and OFF, classic) in v2.28 and in this build give the same
   final game state G (score, quarters, stats, ost), the same saved league state S, the same mid-game snapshots (no new keys), and the same Math.random draw count. usage: node drvoff.js [old-index.html] */
const make=require('./glenv.js');
const OLDF=process.argv[2]||'/home/claude/v235/index.stage1.html',NEW=process.argv[3]||'/home/claude/pp/index.html';const fs=require('fs');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const J=JSON.stringify;
const mk=seed=>{let a=seed>>>0;const f=()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);f.n++;return((t^t>>>14)>>>0)/4294967296};f.n=0;return f};
const run=(index,kind,seed,games)=>{const nodeR=Math.random,rn=mk(seed);Math.random=rn;
 const e=make({index,pre:w=>{if(process.env.DRVON&&index===NEW)w.__DRV=1}});const {w,pp,$}=e;w.Math.random=rn;
 if(kind==='simple')pp.lgNew(pp.lgMake('SAMEX','NFL'),3);else if(kind==='classic')pp.newFranchise('SAMEC',0);
 else{const d=pp.stdDraft('PROOF 8');pp.stdNew(d,2);if(kind==='std0'&&pp.stdSetRelief)pp.stdSetRelief(false)}
 const out=[],snaps=[];
 for(let g=0;g<games;g++){pp.startGame();let guard=0;
  /* the same hand-play bot as glenv.finish, on the seeded generator; a snapshot is taken at the first pre-snap after each opponent drive */
  let lastDr=-1;
  while(pp.G().mode!=='over'&&guard++<200000){const G=pp.G();
   if(G.mode==='half'){$('bHalf').click();continue}if(G.mode==='toask'){const q=$('toask');const nb=q&&q.querySelector('[data-toq="0"]');if(nb){nb.click();continue}}   /* v3.66 test fix: the v3.60 defense-timeout question is answered NO */
   if(G.mode==='patchoice'){(Math.random()<.5?pp.goForTwo():pp.startKickAim('xp'))}
   else if(G.mode==='kickaim'){const a=G.ka;const pw=Math.min(1,a.dist/a.maxR*1.04);const ao=-a.wind*a.dist*.014;pp.kickFire(-ao*10,140*pw)}
   else if(G.mode==='presnap'){if(G.ost.dr!==lastDr){lastDr=G.ost.dr;pp.gsWrite();const k='pixelPigskin.g.'+pp.S().id;snaps.push(w.localStorage.getItem(k))}
    if(G.down===4){if(G.los>=55)pp.doKick('fg');else pp.doKick('punt')}else pp.snap(Math.random()<.4?'run':'pass')}
   else if(G.mode==='live'&&G.play&&G.play.phase==='back'&&G.play.type==='pass'&&G.play.t>1.2){
    let best=null,bd=-1;for(const r of G.recs){let dd=99;for(const d of G.defs)dd=Math.min(dd,Math.hypot(d.x-r.x,d.y-r.y));const sc=dd+(r.x-G.los)*.08;if(sc>bd){bd=sc;best=r}}pp.throwTo(best)}
   pp.update(.033)}
  const G=pp.G();out.push(J({me:G.me,op:G.op,qs:G.qs,st:G.st,ost:G.ost,ot:G.ot,clock:G.clock,pl:G.pl}));
  try{E2(w,e)}catch(x){}
  const d=w.document;const pg=d.getElementById('bPostGo');if(pg)pg.click();const nx=d.getElementById('bNext');if(nx)nx.click()}
 const S=JSON.parse(J(pp.S()));delete S.id;delete S.sv;
 const r={out:out.join('|'),S:J(S),snaps:snaps.map(s=>s&&s.replace(/"id":"[^"]*"/,'').replace(/"app":"[^"]*"/,'')),draws:rn.n,errs:e.errs.length,hasDseed:snaps.some(s=>s&&/dseed|dsim/.test(s))};Math.random=nodeR;return r};
const E2=()=>{};
for(const[kind,seed]of[['simple',4242],['std1',77],['std0',78],['classic',99],['simple',31337]]){
 const a=run(OLDF,kind,seed,2),b=run(NEW,kind,seed,2);
 ok(a.errs===0&&b.errs===0&&a.out.length>200,kind+' '+seed+': both builds played 2 seeded games without errors ('+a.snaps.length+' snapshots)');
 ok(a.out===b.out,kind+' '+seed+': the finished games (score, quarters, stats, ost, clock) are identical');
 ok(a.S===b.S,kind+' '+seed+': the saved state S after the games is identical ('+a.S.length+' bytes)');
 ok(a.snaps.length===b.snaps.length&&a.snaps.every((s,i)=>s===b.snaps[i])&&!b.hasDseed,kind+' '+seed+': every mid-game snapshot is identical and has no seed field');
 ok(a.draws===b.draws,kind+' '+seed+': the same number of Math.random draws ('+a.draws+')')}
console.log((fails?'FAILED ':'ALL OK ')+fails+' failed of '+n);process.exit(fails?1:0);
