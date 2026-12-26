// ARCADE'S EXTRAS (#476, v5.82): the game's own rows sit in the pack's list (needs the pack once, else skipped); SIMPLE PLAY CALL, CHALLENGES, AUTO REPLAY by touch and the FLEA FLICKER: tests/v582.js.
const L=pp.fnRows([{id:'style',group:'STYLE'},{id:'fun',group:'FUN'},{id:'cam_preset',group:'CAMERA'}]).map(o=>o.id).join();
ok(L==='style,simpleCall,fun,funGoals,funReplay,funParty,cam_preset','the game\'s rows behind their own group: '+L);
ok(pp.fnRows([{id:'x'}]).length===1,'a pack without STYLE gets none');
pp.newFranchise('OF',0);pp.startGame();for(let i=0;i<200&&pp.G().mode!=='presnap';i++){await W(100);const g=pp.G();if(g.bn)g.bn.left=0;try{if(g.mode==='pbp'){pp.pbpSkip();pp.pbpGo()}if(g.mode==='kickoff')pp.kickDeep()}catch(e){}}
ok(!pp.fnOn('funGoals')&&!(e=>e&&!e.hasAttribute('data-ctl-off'))(document.getElementById('fngo')),'PIXEL: no CHALLENGE line');
