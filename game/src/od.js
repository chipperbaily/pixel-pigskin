/* v5.82 (#525, Gameplay) ONE DRIVE: a two-minute drill a friend can finish in two minutes. QUICK PLAY's row GAME: FULL (default) / ONE DRIVE (the row and the end
   screen are Build's). Your ball at your own 25, first and 10, down 4 (17-21), 1:30 left in the 4th, 3 timeouts each; the late-game clock rules as they are, on either
   ENGINE. A TOUCHDOWN WINS. Anything else loses: a field goal, the ball going to them (punt, turnover, downs, missed field goal), their score, or time running out.
   The start is the v3.74 situation start (st.js SIT_GO / sitApply), as DAILY uses it; the end hooks the same places DAILY's does (afterScore, oppPossession,
   startMyDrive, timeUp, endGame), but only in a game started by OD.arm(), so every other game is untouched.
   Follows #527 (new files keep their own variables): everything is inside this one block, and the game gets ONE name, OD.
   FOR BUILD:  OD.arm()            right before QUICK PLAY's startGame() with GAME: ONE DRIVE (false when online: start a FULL game); never for RANKED or DEFENSE ONLY;
               OD.on()             true while a ONE DRIVE game is being played;
               OD.result()         {won, why, left (seconds left, whole), plays, best} once it is over, else null; why: 'td' | 'fg' | 'lost' | 'score' | 'time';
               OD.best()           this phone's best: {won, left, plays} or null (the most time left on a win; a win beats a loss; ties go to fewer plays);
               OD.onEnd = fn(res)  optional: the end screen; with none set, the game's own final screen shows (endGame);
               event 'ONE_DRIVE'   engEmit('ONE_DRIVE', result) when it ends, for the end screen and stats.
               OD.again()          the same start again (arm + startGame), for the AGAIN button. */
const OD=(()=>{
 const KEY='pixelPigskin.onedrive',SIT={q:4,t:90,me:17,op:21,ball:'me',at:25,down:1,togo:10,to:{me:3,op:3}};
 let armed=false;
 const live=()=>!!(G&&G.od&&!G.od.done);
 const ok=()=>!(typeof OL!=='undefined'&&OL.on);   /* QUICK PLAY only: Build calls arm() from QUICK PLAY's start, never for RANKED or DEFENSE ONLY */
 function best(){try{const o=JSON.parse(lsGet(KEY)||'null');return o&&o.v===1?o.b:null}catch(e){return null}}
 const better=(a,b)=>!b||(a.won!==b.won?a.won:a.won?(a.left!==b.left?a.left>b.left:a.plays<b.plays):a.plays>b.plays);
 function save(r){try{const b=best(),n={won:r.won,left:r.left,plays:r.plays};if(better(n,b))lsSet(KEY,JSON.stringify({v:1,b:n}))}catch(e){quiet('od:save',e)}}
 function end(why){const D=G.od;if(!D||D.done)return true;D.done=1;const won=why==='td';
  const r={won,why,left:Math.max(0,Math.ceil(G.clock||0)),plays:D.n};save(r);r.best=best();D.res=r;
  try{engEmit('ONE_DRIVE',r)}catch(e){quiet('od:end',e)}
  if(typeof api.onEnd==='function'){try{api.onEnd(r)}catch(e){try{endGame()}catch(x){quiet('od:end',x)}}}else{try{endGame()}catch(e){quiet('od:end',e)}}
  return true}
 /* the start */
 {const s0=startGame;startGame=function(){const a=armed;armed=false;if(a)SIT_GO=sitNorm(SIT,G&&G.qLen||(typeof S!=='undefined'&&S&&S.qLen)||90);const r=s0.apply(this,arguments);
  if(a&&G){G.od={n:0,me0:G.me|0,done:0,res:null}}return r}}
 /* the plays used: every snap of mine (a run or a pass, a spike or a kneel) */
 {const n0=continueDrive;continueDrive=function(){if(live())G.od.n++;return n0.apply(this,arguments)}}
 /* how it ends */
 {const a0=afterScore;afterScore=function(){if(live()){G.od.n++;return end(G.me-G.od.me0>=6?'td':'fg')}return a0.apply(this,arguments)}}
 {const o0=oppPossession;oppPossession=function(){if(live()){G.od.n++;return end('lost')}return o0.apply(this,arguments)}}
 {const m0=startMyDrive;startMyDrive=function(){if(live())return end(G.op>21?'score':'lost');return m0.apply(this,arguments)}}   /* the ball came back to me: they scored (a pick six, a return) or it changed hands twice */
 {const t0=timeUp;timeUp=function(){if(live())return end('time');return t0.apply(this,arguments)}}
 {const e0=endGame;endGame=function(){if(live())return end(G.me-G.od.me0>=6?'td':'time');return e0.apply(this,arguments)}}
 const api={
  arm(){if(!ok())return false;armed=true;return true},
  on:live,
  result(){return G&&G.od&&G.od.done?G.od.res:null},
  best,
  again(){if(!api.arm())return false;startGame();return true},
  onEnd:null,
  SIT};
 return api})();
