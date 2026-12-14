const PPV=require('./ver.js');
/* v2.83 suite: lg-std 1.7 (champion bids with PLAYOFFS BY RANK + CONFERENCE PLAYOFFS; CONSOLATION game in a 4-team playoff) on the phone. */
const make=require('./glenv.js');const fs=require('fs');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const seeded=(w,seed)=>{let a=seed>>>0;w.Math.random=()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}};
(async()=>{
 const page=fs.readFileSync('/home/claude/pp/index.html','utf8');
 ok(PPV.ver('2.82').test(page),'APP_VERSION is 2.82 or 2.83');
 ok(/lg-std 1\.7/.test(page),'lg-std 1.7 is embedded');
 const play=(o,seed)=>{const E=make({}),{w,pp}=E;seeded(w,seed||2830);const H=pp.HOME;H.lk=o.kind||'CUSTOM';
  if(H.lk==='CUSTOM')H.cs={teams:o.teams||8,conferences:o.conf||1,divisions:o.div||1,games:o.games||8,playoff:o.po||4,noTie:!!o.nt};
  H.rk=!!o.rk;H.cpo=!!o.cp;H.cpn=o.cp||4;pp.hmTab('new');pp.hmStart();E.S=pp.S();return E};
 const toPo=E=>{const S=E.S;let g=0;while(!S.over&&g++<80&&!(S.std.po&&S.std.wk>=S.std.sch.length))E.pp.lgSimMine()};
 /* 1: shape.co set for a custom 4-team playoff only */
 {const E=play({po:4});const sh=E.S.std.shape;ok(sh&&sh.co===1,'1: a custom league with a 4-team playoff has the consolation flag');E.w.close()}
 {const E=play({po:6,teams:12});ok(!E.S.std.shape.co,'1: a 6-team playoff has none');E.w.close()}
 {const E=play({kind:'NFL'});ok(!E.S.std.shape.co,'1: NFL has none');E.w.close()}
 /* 2: play the consolation by hand: lose the semifinal (force), then the CONSOLATION is my next game */
 for(let seed=2831;seed<2840;seed++){
  const E=play({po:4},seed),{pp,w,$}=E;let S=E.S;toPo(E);S=pp.S();
  if(S.over)continue;   /* missed the playoffs */
  const L=S.std,STD=pp.STD||null;
  ok(S.phase==='playoff'&&S.round===0,'2: seed '+seed+': I am in the semifinals');
  const lbl0=pp.lgLabel();ok(/SEMIFINAL/.test(lbl0),'2: label is a semifinal ('+lbl0+')');
  /* lose on purpose */
  const cr0=S.credits;pp.lgAfterGame(false,false,1,3,40,'hand');S=pp.S();
  ok(!S.over,'2: after losing the semifinal I am not out: the consolation is next');
  ok(pp.lgLabel()==='CONSOLATION','2: the label says CONSOLATION ('+pp.lgLabel()+')');
  ok(L.po.ch==null,'2: no champion yet');
  const ch0=S.champs|0;
  pp.lgAfterGame(true,false,3,35,10,'hand');S=pp.S();
  ok(S.over==='elim','2: after the consolation my season is over (not a champion)');
  ok((S.champs|0)===ch0,'2: winning the consolation is not a title');
  ok(L.po.ch!=null&&L.po.ru!=null,'2: the final was played and has a champion');
  ok(L.po.ch!==S.stm,'2: I am not the champion');
  const cons=L.res.filter(r=>r.wk===L.sch.length+1);ok(cons.length===2,'2: the last round has two games in the results ('+cons.length+')');
  ok(cons.some(r=>(r.h===S.stm||r.a===S.stm)&&r.src==='hand'),'2: my consolation result is stored as a hand game');
  w.close();break}
 /* 3: win the semifinal -> final -> champion unchanged by the extra game */
 for(let seed=2841;seed<2850;seed++){
  const E=play({po:4},seed),{pp,w}=E;let S=E.S;toPo(E);S=pp.S();if(S.over)continue;
  pp.lgAfterGame(true,false,3,35,10,'hand');S=pp.S();
  ok(!S.over&&/FINAL/.test(pp.lgLabel())&&pp.lgLabel()!=='CONSOLATION','3: after winning the semifinal the label is the final ('+pp.lgLabel()+')');
  const ch0=S.champs|0;pp.lgAfterGame(true,false,3,35,10,'hand');S=pp.S();
  ok(S.over==='champ'&&(S.champs|0)===ch0+1,'3: winning the final = champion');w.close();break}
 /* 4: SIM GAME through the consolation */
 {const E=play({po:4},2851),{pp,w}=E;toPo(E);let S=pp.S();let g=0;while(!pp.S().over&&g++<10)pp.lgSimMine();S=pp.S();
  ok(!!S.over,'4: SIM GAME all the way: the season ends ('+S.over+')');ok(S.std.po.ch!=null,'4: there is a champion');w.close()}
 /* 5: a league with 8 teams (the old one) and a 6-team custom are untouched */
 {const E=play({kind:'8'});toPo(E);let g=0;while(!E.pp.S().over&&g++<10)E.pp.lgSimMine();ok(!!E.pp.S().over,'5: the 8-team league still plays out');E.w.close()}
 /* 6: help text */
 {const E=play({kind:'COL',rk:1,cp:4});const t=E.pp.stdCfgOf?E.pp.stdCfgOf(E.S.std).poTxt:'';ok(!/AUTOMATIC SPOT/i.test(t)&&/THE NATIONAL PLAYOFF IS THE TOP \d+ OF THE RANKING AFTER THE CONFERENCE PLAYOFFS/i.test(t),'6: COLLEGE with rank + conference playoffs: the league text says the top N of the ranking (v3.87: no automatic spots) ('+t.slice(-120)+')');E.w.close()}
 {const E=play({po:4});const t=E.pp.stdCfgOf?E.pp.stdCfgOf(E.S.std).poTxt:'';ok(/CONSOLATION/i.test(t),'6: a 4-team playoff says it has a consolation');E.w.close()}
 console.log(n+' checks, '+fails+' failed');process.exit(fails?1:0)})();
