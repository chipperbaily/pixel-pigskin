// THE PLAY CONNECTION (v5.41 #331, v5.43 #344): nothing changes for the player. A normal game plays every snap with CLASSIC; NEW (the PC engine) is plugged in but used only
// when a Quick Play on a computer asks for it (job D), so HOME offers no engine choice.
ok(pp.peCur()==='classic'&&pp.peNames().join()==='classic,new','the engines: '+pp.peNames().join(', ')+'; a normal game uses '+pp.peCur());
ok(!/PLAY ENGINE|CLASSIC ENGINE/i.test(document.body.innerText),'no engine choice anywhere on the HOME screen');
ok(pp.peSplit(),'the play end is split: classicResult then applyPlay');
