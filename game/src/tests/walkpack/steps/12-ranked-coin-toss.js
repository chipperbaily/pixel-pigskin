// RANKED coin toss (#299, v5.28): either team can receive the opening kickoff (it was always the player); the other team receives the 2nd half (secondHalf reads G.first).
const go=async()=>{for(const k of ['pixelPigskin.rkS','pixelPigskinBeta.rkS'])localStorage.removeItem(k);pp.rkGo();
 for(let i=0;i<200;i++){const G=pp.G();if(G&&G.rk&&(G.mode==='presnap'||G.mode==='kickoff'||G.mode==='live'||G.mode==='dpick'))return G;await W(25)}return pp.G()};
const seen={me:0,opp:0};let n=0,firstBall=0;
for(let k=0;k<20;k++){const G=await go();if(!G||!G.rk)break;n++;seen[G.first]=(seen[G.first]||0)+1;
 if((G.first==='me')===(G.poss==='me'||G.mode==='presnap'&&G.poss!=='op'))firstBall++;
 pp.xpOpenNow&&0}
ok(n===20,'20 ranked games started headless ('+n+')');
ok(seen.me>=1&&seen.opp>=1,'both sides received the opening kick at least once (you '+seen.me+', them '+seen.opp+')');
ok(firstBall>=n-2,'the team that won the toss has the ball first ('+firstBall+' of '+n+'); the 2nd half kickoff goes to the other team (G.first)');
