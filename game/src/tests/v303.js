const PPV=require('./ver.js');
/* v3.03 check (Dec 7, 2026): a league whose season is over for my team (eliminated, missed the playoffs, champion) opens on SEASON END from MY LEAGUES (hmPlay); before, the hub looked for a next opponent and threw, so the league card did nothing.
   usage: node v303.js   (PP_INDEX=<old index.html> prints what the build before does) */
const make=require('./glenv.js');const fs=require('fs');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const seeded=(w,seed)=>{let a=seed>>>0;w.Math.random=()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}};
const NEW=!process.env.PP_INDEX;
(async()=>{
 if(NEW)ok(PPV.ver('3.03').test(fs.readFileSync('/home/claude/pp/index.html','utf8'))&&PPV.sw('73').test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'0: version 3.03, sw.js pp-v73');
 const seen={};for(const [kind,seed] of [['COLLEGE',5001],['8',5001],...[5001,5002,5003,5004,5005,5006,5007,5008,5009,5010].map(x=>['NFL',x])]){
  if(seen.missed&&kind==='NFL'&&seed>5003)continue;
  const E=make({}),{w,pp,$}=E;seeded(w,seed);const H=pp.HOME;H.pl='STD';H.lk=kind;H.nm='Pixel';pp.hmTab('new');pp.hmStart();
  let g=0;while(!pp.S().over&&g++<400&&!(pp.S().std.po&&pp.S().std.wk>=pp.S().std.sch.length))pp.lgSimMine();
  let S=pp.S();const id=S.id;
  if(S.over!=='missed'){ /* in the playoffs: alive first, then out */
   let t=[];E.errs.length=0;let thr=null;try{pp.hmPlay(id)}catch(x){thr=x}
   ok(!thr&&!E.errs.length&&!S.over,kind+' '+seed+': in the playoffs and still alive: the league opens on the hub (no change)');
   let k=0;while(!pp.S().over&&k++<6&&pp.S().phase==='playoff')pp.lgAfterGame(false,false,1,3,40,'hand')}
  S=pp.S();
  const tag=kind+' '+seed+' ('+S.over+')';
  if(!S.over){w.close();continue}
  seen[S.over]=(seen[S.over]||0)+1;
  let thr=null;try{pp.hmPlay(id)}catch(x){thr=x}
  console.log('     '+tag+(thr?' THROWS '+String(thr.message).slice(0,60):' opens'));
  if(NEW){ok(!thr,tag+': tapping the card does not throw');
   ok($('season').classList.contains('on'),tag+': the open screen is SEASON END');
   ok(!$('hub').classList.contains('on'),tag+': the hub is not the open screen');
   ok(/ELIMINATED|MISSED|CHAMPION/i.test($('season').textContent),tag+': it says how the season ended');
   const b=$('season').querySelector('#bNext');ok(!!b,tag+': it has the next-season button');
   if(b){b.click();ok(pp.S().phase==='reg'&&!pp.S().over,tag+': the button starts the next season');
    let t2=null;try{pp.hmPlay(id)}catch(x){t2=x}ok(!t2&&$('hub').classList.contains('on'),tag+': and then the league opens on the hub')}}
  w.close()}

 if(NEW)ok(seen.missed>0&&seen.elim>0,'seasons covered: '+JSON.stringify(seen));
 console.log(fails?('FAILED '+fails+' of '+n):('ALL '+n+' CHECKS PASSED'));process.exit(fails?1:0)})();
