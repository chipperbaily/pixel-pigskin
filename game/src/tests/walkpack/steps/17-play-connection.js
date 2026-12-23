// THE PLAY CONNECTION (v5.41 #331, step 1): nothing changes for the player. The game has one play engine, CLASSIC, and no setting for it.
ok(pp.peCur()==='classic'&&pp.peNames().join()==='classic','one play engine in the game: '+pp.peNames().join(', '));
ok(!/PLAY ENGINE|CLASSIC ENGINE/i.test(document.body.innerText),'no engine choice anywhere on the HOME screen');
ok(pp.peSplit(),'the play end is split: classicResult then applyPlay');
