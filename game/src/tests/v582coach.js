/* v5.82 (#530, Gameplay) COACH ONLY's snap. Node only, about 1 min. node v582coach.js <built engine.js> <pack engine.js (41+)>
   setup.opts.coach is put on as pk.js sends it. No finger at the line-up (the bot only answers 4th downs, kicks and the two-point choice):
   1 with COACH ONLY every play snaps by itself 1.25 s after the men are set (state.coach on every scrimmage play) and the game reaches its final;
   2 without it nothing snaps by itself (the line-up waits);
   3 SNAP still snaps at once with COACH ONLY; 4 PIXEL: nothing changes. */
const fs=require('fs');const[,,PHONE,PACK]=process.argv;const P0=require(require('path').resolve(PACK));
let bad=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)bad++};
if((+P0.pack||0)<41){console.log('SKIP: pack '+P0.pack+' has no COACH ONLY (41+)');process.exit(0)}
const SRC=fs.readFileSync(PHONE,'utf8').replace('root.PPENGINE={','root.__c={PEN,G:()=>G};root.PPENGINE={');
function boot(eng,coach,seed){const P=Object.create(P0);const op=su=>{if(su&&!su.kick&&coach)su.opts=Object.assign({},su.opts||{},{coach:'coach'});return su};
 if(P0.check)P.check=function(su,o){return P0.check(op(su),o)};P.play=function(su,o){return P0.play(op(su),o)};globalThis.PPNEW=P;
 const M=Object.create(Math);let s=seed;M.random=()=>{s=(s*16807)%2147483647;return(s-1)/2147483646};const g={};const errs=[];
 new Function('Math','console','globalThis',SRC)(M,{log(){},warn(){},error(e){errs.push(String(e))}},g);const E=g.PPENGINE;E.newGame({eng});return{E,X:g.__c,M,errs}}
function run(B,maxN){const{E,X,M}=B;let n=0,pre=0,waits=[],snaps=0,coachPlays=0,pm=null;
 while(E.G().mode!=='over'&&n++<(maxN||160000)){const G=E.G();if(G.mode==='presnap'&&G.poss==='me'){if(pm!=='presnap')pre=0;pre+=.033}
  if(G.mode==='live'&&pm==='presnap'&&G.poss==='me'){snaps++;waits.push(pre);if(X.PEN.p&&X.PEN.p.state&&X.PEN.p.state.coach)coachPlays++}
  const fourth=G.mode==='presnap'&&(G.down===4||G.pat);if(G.mode!=='presnap'||G.poss!=='me'||fourth)E.bot(M.random);pm=G.mode;E.step(.033)}
 return{over:E.G().mode==='over',snaps,coachPlays,waits,frames:n}}
/* 1 */
{const B=boot('new',true,11);const r=run(B);const w=r.waits.slice().sort((a,b)=>a-b),med=w[Math.floor(w.length/2)]||0;
 ok(r.over&&r.snaps>20&&r.coachPlays===r.snaps&&med>1.1&&med<1.6&&B.errs.length===0,'1 COACH ONLY: '+r.snaps+' snaps by themselves, all coach plays ('+r.coachPlays+'), wait median '+med.toFixed(2)+' s, final '+r.over+', errors '+B.errs.length)}
/* 2 */
{const B=boot('new',false,11);const r=run(B,3000);ok(r.snaps===0,'2 without it the line-up waits: '+r.snaps+' snaps in 100 s with no finger')}
/* 3 */
{const B=boot('new',true,12);const{E}=B;let n=0;while(n++<3000&&!(E.G().mode==='presnap'&&E.G().poss==='me'&&E.G().down<4)){E.bot(B.M.random);E.step(.033)}
 E.step(.033);E.INP.snap('pass');E.step(.033);ok(E.G().mode==='live','3 SNAP still snaps at once with COACH ONLY ('+E.G().mode+')')}
/* 4 */
{const B=boot(null,true,11);const r=run(B,3000);ok(r.snaps===0,'4 PIXEL: nothing snaps by itself ('+r.snaps+')')}
console.log(bad?bad+' FAILED':'ALL OK');process.exit(bad?1:0);
