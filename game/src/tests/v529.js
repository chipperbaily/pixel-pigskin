/* v5.29 suite (owner, Dec 18): who gets the ball first.
   A league's first game (season 1, week 0) is a coin toss like every other league game (it always gave you the ball).
   QUICK PLAY (an exhibition with no set side) still gives you the ball; REMATCH (ex.first) is kept; a friend game's
   host picks fp at random (ol.js olStartGame).
   usage: node v529.js */
const make=require('./glenv.js');
const fs=require('fs');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const seen={me:0,opp:0};let errs=0,wk=0;
for(let k=0;k<24;k++){
 const E=make({}),{w,pp}=E;let a=(1000+k*7919)>>>0;
 w.Math.random=()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};
 pp.stdNew(pp.stdDraft('TOSS'+k),k%8);const S=pp.S();if(S.season<=1&&S.week===0&&S.phase==='reg')wk++;
 w.eval('EXH=null');pp.startGame();const G=pp.G();seen[G.first]=(seen[G.first]||0)+1;errs+=E.errs.length}
ok(wk===24,'24 new leagues, each at season 1, week 0 ('+wk+')');
ok(seen.me>=4&&seen.opp>=4,"a league's first game is a coin toss: you received "+seen.me+', they received '+seen.opp);
ok(errs===0,'no errors ('+errs+')');
{const E=make({}),{w,pp}=E;let q={me:0,opp:0},rm=0;
 for(let k=0;k<12;k++){try{pp.xhQuick()}catch(e){}const G=pp.G();if(G&&G.first)q[G.first]++;try{pp.xhLeave&&pp.xhLeave()}catch(e){}}
 ok(q.me===12,'QUICK PLAY gives you the ball every time ('+q.me+' of 12, them '+q.opp+')')}
{const src=fs.readFileSync(__dirname+'/../scr.js','utf8');
 ok(/EXH=\{o,home:G\.home,first:G\.first==='me'\?'opp':'me'/.test(src),'REMATCH still gives the other team the opening kick')}
{const src=fs.readFileSync(__dirname+'/../ol.js','utf8');
 ok(/const fp=Math\.random\(\)<\.5\?'h':'g'/.test(src),"friend games: the host's phone flips the coin (fp = h or g) and both phones read it from the room")}
console.log(fails?fails+' of '+n+' FAILED':'ALL OK ('+n+')');process.exit(fails?1:0);
