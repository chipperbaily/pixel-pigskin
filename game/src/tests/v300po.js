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
   /* v5.96 (#608): PLAYOFFS is the bracket (four teams: the drawing; more: one part at a time); a week's results stand in SCHEDULE */
   const champName=L.teams[L.po.ch].nm,cfg=pp.lgCfg(S.lg);const all=()=>pp.LGX.brackets(S.lg,cfg)||[];
   open();ok(click('po'),tag+': PLAYOFFS tab is there');const st=$('stand');
   ok(st.textContent.includes(champName)&&/won it all!/.test(st.textContent),tag+': the champion is named');ok(rounds.length>=2,tag+': more than one round was played ('+rounds.length+')');
   const b=all(),two=b.length>1&&b.every(x=>x.c>=0),played=b.reduce((a,x)=>a+x.k.flat().filter(g=>g.s).length,0)+(two&&b.fin?1:0)+(b.third?1:0);ok(b.every(x=>x.k.flat().every(g=>g.w!=null)),tag+': no open game left in the bracket');ok(played>=games.length,tag+': every game is in the bracket ('+played+' slots, '+games.length+' games)');
   if(st.querySelector('.lgpt')){const n=st.querySelectorAll('.lgpt strong').length;ok(n===4&&/FINAL/.test(st.textContent)&&(games.length<4||/Third place/.test(st.textContent)),tag+': four teams: both semifinals, the final'+(games.length>3?', third place':''))}
   else{const secs=b.length,seen=new Set();for(let i=0;i<secs;i++){seen.add(secs>1?st.querySelector('.lgcf b').textContent:'one');if(secs>1)click('cf+')}ok(seen.size===secs,tag+': the arrows show every part ('+[...seen].join(' / ')+')')}
   click('sc');const nw=st.querySelectorAll('.lgs').length;if(st.querySelector('[data-st=all]'))click('all');ok(nw===nG&&[...st.querySelectorAll('.lgg strong')].every(x=>/\d+ - \d+/.test(x.textContent)),tag+': SCHEDULE: the last week with its results');
   /* SEASON END */
   pp.showSeasonEnd();const bp=$('season').querySelector('#bSeaSt');ok(!!bp,tag+': SEASON END has a STANDINGS button');if(bp){bp.click();click('po');ok(/won it all!/.test($('stand').textContent),tag+': it opens PLAYOFFS with the champion')}
   w.close()}
  ok(done,name+': found a seeded league where I make the playoffs and lose')}
 console.log(fails?('FAILED '+fails+' of '+n):('ALL '+n+' CHECKS PASSED'));process.exit(fails?1:0)})();
