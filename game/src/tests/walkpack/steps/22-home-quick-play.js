// HOME's QUICK PLAY (#359, v5.47): after the first quick game it opens the QUICK PLAY set-up (KICK OFF and the options), not an instant kickoff; leaving a game lands back on the set-up.
localStorage.setItem('pixelPigskin.qs','1');pp.newFranchise('OF',0);pp.openHome();await W(400);
const q=document.querySelector('[data-tt="qp"]');ok(!!q,'HOME has QUICK PLAY');if(q)q.click();await W(400);
ok(!pp.G()&&!!document.querySelector('[data-xh="go"]'),'QUICK PLAY opens the set-up with KICK OFF (no game started yet)');
document.querySelector('[data-xh="go"]').click();await W(500);ok(!!pp.G(),'KICK OFF starts the game');
pp.xpOpen(true);await W(150);const y=document.querySelector('#xp [data-xp="yes"]');if(y)y.click();await W(400);
ok(!pp.G()&&!!document.querySelector('[data-xh="go"]'),'LEAVE lands back on the set-up, ready for a different game');
