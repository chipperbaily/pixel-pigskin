/* v3.91 REFACTOR stage 2: decide vs show. endGame, toAskDef, pbpShow and showHalf (p3.js) decide and emit FINAL, ASK_DEFENSE, PLAY_RESULT, HALF (eng.js engEmit); scr.js listens and shows the same screens.
   A seeded pair vs v3.89 with the play-by-play screen ON and TIMEOUTS ON (the question answered YES and NO in turn): identical games and identical screen text. usage: node v391.js */
const fs=require('fs');process.env.PAIR_PBP='1';process.env.PAIR_TO='1';const one=require('./pair.js');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const NEW='/home/claude/pp/index.html',OLD=process.env.OLD||'/home/claude/base/v389.html';
const p3=fs.readFileSync('/home/claude/pp/p3.js','utf8').replace(/\/\*[\s\S]*?\*\//g,''),scr=fs.readFileSync('/home/claude/pp/scr.js','utf8');
ok(!/innerHTML|document\.|\$\('|[^\w]show\(/.test(p3),'0: p3.js no longer touches the page (no innerHTML, document, $(), show())');
ok(['FINAL','HALF','ASK_DEFENSE','PLAY_RESULT'].every(e=>new RegExp("engOn\\('"+e+"'").test(scr)&&new RegExp("engEmit\\('"+e+"'").test(p3)),'1: the four events are emitted by p3.js and listened to in scr.js');
let seen={H:0,T:0,P:0,F:0};
const VER=(/APP_VERSION="([\d.]+)"/.exec(fs.readFileSync(NEW,'utf8'))||[])[1],PAIRV=+VER<3.93||!!process.env.OLD;   /* v3.93 changed every play roll on purpose (seeded stream): the pair against v3.89 holds for v3.90-v3.92; give OLD= to pair two builds of v3.93+ */
if(!PAIRV)ok(true,'(the seeded pair vs v3.89 is retired in v3.93, which changed the rolls on purpose; v393.js checks the stream)');
if(PAIRV)for(const seed of[20261211,99]){for(const k of['league','exh']){const a=one(OLD,seed,k),b=one(NEW,seed,k);const d=['over','me','op','qs','st','ost','snaps','log','draws','scr'].filter(f=>a[f]!==b[f]);
 for(const l of b.scr.split('\n'))if(seen[l[0]]!=null)seen[l[0]]++;ok(a.over&&!d.length,'2: seed '+seed+' '+k+' identical game and screens: '+b.me+'-'+b.op+(d.length?' DIFF '+d:''))}}
if(!PAIRV)for(const k of['league','exh']){const b=one(NEW,20261211,k);for(const l of b.scr.split('\n'))if(seen[l[0]]!=null)seen[l[0]]++}   /* v3.93+: the screens of the new build alone */
ok(seen.H>=2&&seen.T>=1&&seen.P>=4&&seen.F>=(PAIRV?4:2),'3: every event was shown during the pairs '+JSON.stringify(seen));
if(PAIRV){const a=one(OLD,5,'dfo'),b=one(NEW,5,'dfo');ok(a.over&&a.log===b.log&&a.me===b.me&&a.draws===b.draws,'4: DEFENSE ONLY kickoff to final identical '+b.me+'-'+b.op)}
console.log(fails?fails+' of '+n+' FAILED':'all '+n+' passed');process.exit(fails?1:0);
