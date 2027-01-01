/* ---------- v4.88 (#199): ONE RESET AFTER A GAME, ONE LANDING ----------
   gameReset(): the one place that clears the game's state when a game is left or a season moves on: input, effects, the exhibition setup,
   G, the last game's uniforms (RUNU), the play window, sprites. (Before: xpLeave and xhLeave each cleared their own subset, and RUNU was never
   cleared, so the designer drew the last game's uniforms with no game: the #190 crash.)
   gameLand(from): the one place that decides where the player lands: HOME when the quick game was started from HOME (XH.fromHome), the QUICK
   setup for a quick game from MY LEAGUES, the exhibition screen, or the league hub. (Before: xhLeave picked from UI.hm, and hs.js wrapped it to
   go to HOME; after a season end UI.hm could point the other way, #192 item 2.)
   Called by: xpLeave (LEAVE GAME), xhLeave (a quick game ends or is left), the post screen's BACK, NEXT SEASON (newSeason). */
function gameReset(){try{if(typeof n3Drop==='function')n3Drop()}catch(e){quiet('rst:gameReset',e)}   /* v5.45 (#353): a NEW game's 3D view is freed with the game */
 try{Object.assign(ctrl,{down:false,aim:null,kaim:null,ptr:false,dir:0,sv:0})}catch(e){quiet('rst:gameReset',e)}
 try{mqClear()}catch(e){quiet('rst:gameReset',e)}   /* v6.03: a note of the game (SCOUTING) stood over the menus */
 fx=[];EXH=null;G=null;RUNU=null;
 try{dciClose()}catch(e){quiet('rst:gameReset',e)}try{if(typeof CTL!=='undefined')CTL.win=false}catch(e){quiet('rst:gameReset',e)}
 try{resetSprites()}catch(e){quiet('rst:gameReset',e)}}
function gameLand(from){
 if(from==='quick'||from==='home'){const h=XH.fromHome;XH.fromHome=0;HOME.tab='ex';HOME.del=null;renderHome();
  if(h){hmHold(()=>{show('menu');try{ttlShow(true)}catch(e){quiet('rst:gameLand',e)}});return}show(UI.hm||!S?'menu':'xex');return}
 if(from==='exh'){openExh();return}
 renderHub()}
try{queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{gameReset,gameLand})}catch(e){quiet('rst:start',e)}})}catch(e){quiet('rst:start',e)}
