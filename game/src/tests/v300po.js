const PPV=require('./ver.js');
/* v3.00 check (Dec 6, 2026): after my team is OUT of the playoffs (lost a game), the rest of the playoffs is played and PLAYOFFS (TABLE and BRACKET) and SCORES show every game of every round and the champion; SEASON END has a PLAYOFFS button. Local leagues; seeded; no bot sweeps.
   usage: node v300po.js   (run with PP_INDEX=<old index.html> to print what the same leagues show on the build before) */
const make=require('./glenv.js');const fs=require('fs');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const seeded=(w,seed)=>{let a=seed>>>0;w.Math.random=()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}};
const NEW=!process.env.PP_INDEX;
const play=(o,seed)=>{const E=make({}),{w,pp}=E;seeded(w,seed);const H=pp.HOME;H.pl='STD';H.lk=o.kind;
 if(H.lk==='CUSTOM')H.cs={teams:o.teams||8,conferences:o.conf||1,divisions:o.div||1,games:o.games||8,playoff:o.po||4,noTie:!!o.nt};
 H.nm='Pixel';pp.hmTab('new');pp.hmStart();E.S=pp.S();return E};
const toPo=E=>{let g=0;while(!E.pp.S().over&&g++<400&&!(E.pp.S().std.po&&E.pp.S().std.wk>=E.pp.S().std.sch.length))E.pp.lgSimMine()};
const SH=[['8 TEAMS',{kind:'8'}],['NFL',{kind:'NFL'}],['COLLEGE',{kind:'COLLEGE'}],['CUSTOM 4-team playoff with a consolation',{kind:'CUSTOM',po:4}],['CUSTOM 6-team playoff, 12 teams',{kind:'CUSTOM',po:6,teams:12}]];
(async()=>{
 if(NEW){const page=fs.readFileSync(process.env.PP_NEW||'/home/claude/pp/index.html','utf8');ok(PPV.ver('3.00').test(page)&&PPV.sw('70').test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'0: version 3.00, sw.js pp-v70')}
 for(const [name,o] of SH){let done=false;
  for(let seed=3001;seed<3016&&!done;seed++){
   const E=play(o,seed),{pp,w,$}=E;toPo(E);let S=pp.S();if(S.over){w.close();continue}   /* missed the playoffs: next seed */
   /* lose until I am out */
   let g=0;while(!S.over&&g++<6&&S.phase==='playoff'){pp.lgAfterGame(false,false,1,3,40,'hand');S=pp.S()}
   if(S.over!=='elim'){w.close();continue}
   done=true;const L=S.std,nG=L.sch.length,tag=name+' (seed '+seed+')';
   ok(L.po.ch!=null&&L.po.ru!=null,tag+': I am out and the league has a champion and a runner-up');
   const games=L.res.filter(r=>r.wk>=nG),rounds=[...new Set(games.map(r=>r.wk))].sort((a,b)=>a-b);
   const open=()=>{pp.lgOpenStand(true)};const click=k=>{const b=$('stand').querySelector('[data-st="'+k+'"]');if(!b)return false;b.click();return true};
   const tbl=()=>{const t=$('stand').textContent;return{rows:$('stand').querySelectorAll('.gmt tr').length,champ:/CHAMPION: /i.test(t),tbd:/TO BE DECIDED/.test(t),txt:t}};
   const champName=L.teams[L.po.ch].nm;
   /* PLAYOFFS table */
   open();ok(click('po'),tag+': PLAYOFFS tab is there');if(pp.lgPvSet)pp.lgPvSet('t');click('pvt');
   let r=tbl();console.log('     '+tag+' TABLE shows '+r.rows+' result rows of '+games.length+' games, champion line '+r.champ);
   if(NEW){ok(r.rows===games.length,tag+': PLAYOFFS table lists every playoff game ('+r.rows+' of '+games.length+')');
    ok(r.champ&&new RegExp('CHAMPION: '+champName.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'i').test(r.txt),tag+': the champion is named');
    ok(rounds.length>=2,tag+': more than one round was played ('+rounds.length+')');
    const hs=[...$('stand').querySelectorAll('.sdt h3')].map(h=>h.textContent);
    ok(rounds.every(k=>hs.length>=rounds.length),tag+': one heading per round ('+hs.join(' / ')+')')}
   /* BRACKET */
   click('pvb');const b=$('stand'),bt=b.textContent;
   const played=b.querySelectorAll('.bdm:not(.tbd):not(.bye)').length;
   console.log('     '+tag+' BRACKET: played slots '+played+', TO BE DECIDED '+/TO BE DECIDED/.test(bt));
   if(NEW){ok(!/TO BE DECIDED/.test(bt),tag+': the bracket has no TO BE DECIDED box left');ok(played>=games.length,tag+': every game is in the bracket ('+played+' slots, '+games.length+' games)')}
   click('pvt');
   /* SCORES */
   click('sc');const sc=click('gm');   /* v4.75 (#157): SCORES is a view inside SCHEDULE */const rs=tbl();
   console.log('     '+tag+' SCORES shows '+rs.rows+' rows (a week of regular games plus '+games.length+' playoff games would be '+(rs.rows)+')');
   if(NEW){ok(sc,tag+': SCORES tab is there');
    const wk=$('stand').querySelectorAll('.sdt').length;
    ok(rs.rows>=games.length+1&&rs.champ,tag+': SCORES lists the playoff games, the champion line and the last week ('+rs.rows+' rows)');
    ok(/RESULTS/.test(rs.txt),tag+': the last regular week is still there')}
   /* SEASON END */
   pp.showSeasonEnd();const bp=$('season').querySelector('#bSeaPo');
   console.log('     '+tag+' SEASON END has a PLAYOFFS button: '+!!bp);
   if(NEW){ok(!!bp,tag+': SEASON END has a PLAYOFFS button');if(bp){bp.click();const t=tbl();ok(t.champ&&t.rows===games.length,tag+': it opens PLAYOFFS with every game and the champion ('+t.rows+')')}}
   w.close()}
  ok(done,name+': found a seeded league where I make the playoffs and lose')}
 console.log(fails?('FAILED '+fails+' of '+n):('ALL '+n+' CHECKS PASSED'));process.exit(fails?1:0)})();
