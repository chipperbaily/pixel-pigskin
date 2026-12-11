const PPV=require('./ver.js');
/* v3.39 check (Dec 10, 2026): LEAGUE TIES + AGING (lg-std 1.9 / lg-full 1.7, rules.aging 2). usage: node v339.js */
const make=require('./glenv.js');const fs=require('fs');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const IDX='/home/claude/pp/index.html',src=fs.readFileSync(IDX,'utf8');
ok(PPV.ver('3.39').test(src)&&PPV.sw('109').test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'0: version 3.39, sw.js pp-v109');
ok(/const stdGame=\(L,rt,wk,gi,h,a,po,hfa\)=>STD\.game\(L,rt,wk,gi,h,a,po,hfa===undefined\?true:hfa\)/.test(src),'1: stdGame calls STD.game (lg-std 1.9)');
const lcg=s=>{let k=s>>>0;return()=>{k=(Math.imul(k,1664525)+1013904223)>>>0;return k/4294967296}};
function season(seed){
 const E=make({index:IDX}),{pp,w}=E;w.Math.random=lcg(seed);
 const d=pp.stdDraft('T');pp.stdNew(d,3);
 let S=pp.S();const aging=S.std.rules&&S.std.rules.aging;
 let g=0;while(pp.S().phase==='reg'&&pp.S().week<pp.S().std.sch.length&&g++<40){const sc=pp.stdSimMy();pp.stdFinishWeek(pp.S().week,sc[0],sc[1],'sim')}
 const res=pp.S().std.res.filter(r=>r.wk<pp.S().std.sch.length);
 S=pp.S();return{aging,games:res.length,ties:res.filter(r=>r.sc[0]===r.sc[1]).length,wk:S.week}}
(async()=>{
 let games=0,ties=0,ag=true;
 for(let sd=3;sd<23;sd++){const r=season(sd);games+=r.games;ties+=r.ties;ag=ag&&r.aging===2}
 ok(ag,'2: a new Standard league carries rules.aging = 2');
 ok(games>=1000,'3: simulated regular-season games ('+games+')');
 ok(ties/games<.015,'4: level scores in sim games are rare: '+ties+' of '+games+' ('+(100*ties/games).toFixed(2)+'%; was about 4.5%)');
 console.log(fails?('FAILED '+fails+' of '+n):('ALL '+n+' CHECKS PASSED'));process.exit(fails?1:0)})();
