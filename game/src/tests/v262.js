const PPV=require('./ver.js');
/* v2.64 suite (jsdom, glenv): the playtest round. arm strength = range only; bullet scatter; FG and in-bounds 5 s; no CLASSIC on NEW LEAGUE; DIFFICULTY IN THIS GAME card; dTrk used; league options travel; SYNC NOW on the standings page. usage: node v262.js */
const make=require('./glenv.js');const fs=require('fs');
let fails=0,n=0;const ok=(c,m)=>{n++;console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
const page=fs.readFileSync('/home/claude/pp/index.html','utf8');
(async()=>{
 ok(PPV.ver('2.62').test(page),'APP_VERSION 2.62 or later');
 ok(!/data-pl="CLS"/.test(page),'NEW LEAGUE has no CLASSIC button');
 ok(/const throwSpd=\(\)=>\(20\+4\*2\.2\)/.test(page),'the ball speed no longer reads the QB arm');
 ok(/sg:1\.8/.test(page)&&/sg1?=G\.bullet\?sg0\*BUL\.sg\+BUL\.sg0:sg0/.test(page),'a bullet pass scatters wider (v4.94: sg1, + the rollout miss)');
 ok(/G\.clock=Math\.max\(0,c0-5\)/.test(page),'an in-bounds play runs 5 s');
 ok(/PRE_DEF\*dTrk\(\)|MAN_UND:1\.15\)\*dTrk\(\)/.test(page),'dTrk is used by the defenders closing on the ball');   /* v4.85 (#203): no PRE_DEF once the ball is in the air */
 ok(/lnBtn\('sync'/.test(page.slice(page.indexOf('function lnTag'),page.indexOf('function lnTag')+900)),'the standings tag has a SYNC NOW button');
 ok(/o\.q=s\.qLen/.test(page)&&/o\.lv=Math\.round\(s\.diff\)/.test(page)&&/x\.stx\.q===60/.test(page),'quarter length, level and drive direction travel in the options (stx)');
 {const env=make({pre:w=>{try{w.localStorage.setItem('pp_dev','1')}catch(e){}}});const {w,pp}=env;
  pp.stdNew(pp.stdDraft('V262',undefined,false),2);pp.startGame();
  let g=0;while(pp.G().mode!=='presnap'&&g++<4000)pp.update(.2);
  const S=pp.S(),G=pp.G();
  S.ro.qb.arm=1;const a1=pp.airSpd(G.los+10);S.ro.qb.arm=10;const a10=pp.airSpd(G.los+10);
  ok(Math.abs(a1-a10)<1e-9,'a weak arm and a strong arm throw the ball at the same speed ('+a1.toFixed(2)+')');
  G.half=true;G.clock=20;G.mode='presnap';G.down=2;G.los=60;
  ok(pp.lateKick()==='end','with 20 s left in the second half a kick is a late kick');
  const c0=G.clock;try{pp.doKick('fg')}catch(e){}
  ok(G.clock===c0||G.clock>=c0-5,'the kick does not zero the clock ('+G.clock+')');
  ok(G.clock>0,'the game is not over by the kick call: clock '+G.clock);
  S.diff=7;const h=pp.dfCard();
  /* RETIRED v3.95 (the DIFFICULTY IN THIS GAME card no longer lists the factors (simpler card)): ok(/difficulty in this game/i.test(h)&&/7 hard/i.test(h)&&/defender speed/i.test(h)&&/closing on the ball/i.test(h),'DIFFICULTY IN THIS GAME lists the factors at level 7'); */
  S.diff=5;const h5=pp.dfCard();/* RETIRED v3.95 (the DIFFICULTY IN THIS GAME card no longer lists the factors (simpler card)): ok(/5 pro/i.test(h5)&&/defender speed<\/span><b>\+0%/i.test(h5),'level 5 changes nothing (+0%)'); */
  env.w.close()}
 console.log(n+' checks, '+fails+' failed');process.exit(fails?1:0)})().catch(e=>{console.log('CRASH',e&&e.stack||e);process.exit(2)});
