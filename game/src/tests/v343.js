const PPV=require('./ver.js');
/* v3.43 check (Dec 10, 2026): AGING ON / OFF (lg-std 1.10, lg-full 1.8). usage: node v343.js */
const make=require('./glenv.js');const fs=require('fs');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const IDX='/home/claude/pp/index.html',src=fs.readFileSync(IDX,'utf8');
ok(PPV.ver('3.43').test(src)&&PPV.sw('113').test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'0: version 3.43, sw.js pp-v113');
ok(/lg-std 1\.10/.test(src)&&/lg-full 1\.8/.test(src),'0b: lg-std 1.10 and lg-full 1.8 are in the build');
const lcg=s=>{let k=s>>>0;return()=>{k=(Math.imul(k,1664525)+1013904223)>>>0;return k/4294967296}};
function league(quick,seed){const E=make({index:IDX}),{pp,w}=E;w.Math.random=lcg(seed);
 pp.HOME.qk=null;pp.hmQuickApply(!!quick);if(!quick){pp.HOME.qk=false}pp.hmStart();return{E,pp,w}}
function season(pp){const S=()=>pp.S();let g=0;while(S().phase==='reg'&&S().week<S().std.sch.length&&g++<40){const sc=pp.stdSimMy();pp.stdFinishWeek(S().week,sc[0],sc[1],'sim')}
 const snap=S().std.teams[S().stm].ro.map(p=>[p.id,p.ag,JSON.stringify(p.rt)]);const all=S().std.teams.flatMap(t=>t.ro.map(p=>p.id+':'+p.ag));
 try{pp.stdEndRegular()}catch(e){}pp.stdSimRestPo();pp.stdNewSeason();const after=S().std.teams[S().stm].ro.map(p=>[p.id,p.ag,JSON.stringify(p.rt)]);const all2=S().std.teams.flatMap(t=>t.ro.map(p=>p.id+':'+p.ag));return{snap,after,all,all2,last:S().last,season:S().season}}
{const {pp}=league(true,3);const L=pp.S().std;
 ok(L.rules.age===false&&L.teams.length===8&&L.sch.length===7,'1: QUICK LEAGUE starts with aging OFF (rules.age false), 8 teams, 7 games');
 const r=season(pp);
 ok(r.season===2,'2: the QUICK LEAGUE reaches season 2');
 ok(JSON.stringify(r.snap)===JSON.stringify(r.after),'3: aging OFF: my starters keep their ages and ratings (no upgrades bought)');
 ok(r.all.join()===r.all2.join(),'3b: aging OFF: nobody in the league retired or aged');
 ok(/^SEASON 2 · NO AGING IN THIS LEAGUE, YOUR ROSTER IS UNCHANGED\./i.test(r.last),'4: the season-2 hub line: '+r.last)}
{const {pp}=league(false,4);const L=pp.S().std;
 ok(!('age' in L.rules),'5: a FULL SEASON league with the defaults has no aging key (ON, as before)');
 const r=season(pp);const aged=r.after.filter((p,i)=>p[0]===r.snap[i][0]&&p[1]===r.snap[i][1]+1).length,gone=r.snap.filter(p=>!r.after.some(q=>q[0]===p[0])).length;
 ok(aged+gone===r.snap.length,'6: aging ON: every starter aged a year or retired ('+aged+' aged, '+gone+' retired)')}
{const {pp,w}=league(true,5);w.document.body.insertAdjacentHTML('beforeend','');pp.openSet();
 const h=()=>w.document.getElementById('gset').innerHTML;pp.hsSetTab&&0;
 pp.HS.home=false;pp.HS.set='lg';pp.openSet();const body=h();ok(/data-ag="1"/.test(body)&&/data-ag="0"/.test(body),'7: SETTINGS > LEAGUE shows AGING ON / OFF before the first game');
 const sc=pp.stdSimMy();pp.stdFinishWeek(0,sc[0],sc[1],'sim');pp.HS.set='lg';pp.openSet();const b2=h();ok(!/data-ag=/.test(b2)&&/change it between seasons/i.test(Object.values(pp.STP.D.vals).map(v=>v.full).join()),'7b: mid-season it is shown, not changeable')}
console.log(fails?('FAILED '+fails+' of '+n):('ALL '+n+' CHECKS PASSED'));process.exit(fails?1:0)
