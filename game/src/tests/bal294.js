/* v2.94 balance look (not a suite): 3 leagues x 8 seasons x AI TRAINING LOW/NORMAL/HIGH. SIM GAME every season; my team spends every credit cheapest-first
   (before the season and before each offseason). Prints, per season, my 11 counted ratings (RB, O-LINE, DEFENSE, QB arm and acc, WR1-3 speed and catching: the ones the
   difficulty shift reads) against the average of the other 7 teams, averaged over the 3 leagues. Does not tune anything. */
const make=require('./glenv.js');
const SEEDS=[918273,5550123,271828],ME=[4,1,6],LV=[['LOW',.5],['NORMAL',.8],['HIGH',1]],YEARS=8;
const OPTS=[['up','rb'],['up','ol'],['up','def'],['ru','qb.arm'],['ru','qb.acc'],...[0,1,2].flatMap(i=>[['ru','wr.'+i+'.spd'],['ru','wr.'+i+'.cat']]),['ru','te.spd'],['ru','te.cat'],['ru','k.acc'],['ru','k.rng']];
const mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
(async()=>{
 const res={};
 for(const [lv,pct] of LV){res[lv]=[];for(let y=0;y<=YEARS;y++)res[lv].push({me:[],lg:[],ov:[],ovLg:[],cr:[],buys:[]})}
 for(const [lv,pct] of LV)for(let si=0;si<SEEDS.length;si++){
  const env=make({}),{w,pp}=env;
  const old=w.Math.random;w.Math.random=()=>SEEDS[si]/4294967296;const d=pp.stdDraft('BAL');pp.stdNew(d,ME[si]);w.Math.random=old;
  pp.stdSetRelief(false);const S=pp.S();S.std.rules.up.aiPct=pct;
  const eleven=x=>[x.r.rb,x.r.ol,x.r.def,x.ro.qb.arm,x.ro.qb.acc,...[0,1,2].flatMap(i=>[x.ro.wr[i].spd,x.ro.wr[i].cat])];
  const allr=x=>{const t=[];for(const p of x.ro)for(const v of Object.values(p.rt))t.push(v);return t};
  const snap=y=>{const L=S.std,me=S.stm,mine=mean(eleven(pp.stdRatingsOf(L.teams[me])));const oth=L.teams.map((t,i)=>i).filter(i=>i!==me);
   const lg=mean(oth.map(i=>mean(eleven(pp.stdRatingsOf(L.teams[i])))));
   const ov=mean(allr(L.teams[me])),ovLg=mean(oth.map(i=>mean(allr(L.teams[i]))));
   const r=res[lv][y];r.me.push(mine);r.lg.push(lg);r.ov.push(ov);r.ovLg.push(ovLg)};
  const spend=y=>{let n=0,guard=0;while(guard++<400){let best=null;
    for(const [k,key] of OPTS){if(!pp.stdCanUp(k,key))continue;const x=pp.stdTarget(k,key);const v=mean(x.ps.map(p=>p.rt[x.rk])),unit=k==='up'&&(key==='ol'||key==='def'),c=pp.upCost(v,unit);
     if(c<=S.credits&&(!best||c<best.c))best={k,key,c}}
    if(!best)break;if(!pp.stdBuy(best.k,best.key,best.c))break;n++}
   res[lv][y].buys.push(n);res[lv][y].cr.push(S.credits)};
  snap(0);
  for(let y=1;y<=YEARS;y++){spend(y-1);let g=0;while(!S.over&&g++<60)pp.lgSimMine();spend(y-1);pp.newSeason();snap(y)}
  env.w.close&&env.w.close()}
 const f=x=>x.toFixed(2);
 for(const [lv] of LV){console.log('AI TRAINING '+lv+' (aiPct '+LV.find(x=>x[0]===lv)[1]+'): my 11 counted ratings / league avg of the same 11 / gap | whole roster: mine / league');
  res[lv].forEach((r,y)=>console.log('  '+(y===0?'start   ':'after s'+y)+'  '+f(mean(r.me))+' / '+f(mean(r.lg))+' / '+(mean(r.me)-mean(r.lg)>=0?'+':'')+f(mean(r.me)-mean(r.lg))+'   |  '+f(mean(r.ov))+' / '+f(mean(r.ovLg))+(y?'   upgrades bought '+f(mean(r.buys)):'')))}
 process.exit(0)})().catch(e=>{console.log('CRASH',e&&e.stack||e);process.exit(1)});
