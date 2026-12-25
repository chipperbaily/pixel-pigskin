// BEFORE A RANKED GAME (#409, v5.66): PLAY RANKED shows both teams; a tap opens the uniform sheet; EDIT opens LOOK's editor; the picks are worn in the game; AUTO-PICK skips the page. (Fingers-only phone check: tests/v566.js.)
localStorage.setItem('pixelPigskin.ranked',JSON.stringify({v:1,r:437,g:9,pk:512,hist:[]}));pp.RKD.st=null;pp.setSet('rkauto',0);pp.rkOpen();await W(200);
const T=s=>document.querySelector(s);T('[data-rk="play"]').click();await W(400);
ok(!!T('#rku.on .rkgo')&&document.querySelectorAll('#rku [data-fot]').length===2&&!!T('#rku .rkuck'),'PLAY RANKED shows YOU and the RIVAL, AUTO-PICK and KICK OFF');
T('#rku [data-fot="rku:0"]').click();await W(200);T('#fosh [data-fox="u:1"]').click();await W(150);T('#fosh [data-fox="edit"]').click();await W(400);
ok(!!T('#mbody [data-csw="c"]'),'EDIT COLORS AND UNIFORMS opens the same editor a league team uses');T('#mbody [data-csw="c"]').click();await W(150);ok(!!T('#czany'),'with the full color picker (ANY COLOR)');
T('[data-shc="#18b8a8"]').click();T('#czsh [data-shx="1"]').click();await W(150);T('[data-ret]').click();await W(400);T('#rku .rkgo').click();await W(600);
const S=pp.S(),me=S.lg.teams[S.lg.me];ok(pp.G()&&pp.G().rk&&me.col.c==='#18b8a8'&&me.wd.jersey[0].main===pp.rtGet().d,'KICK OFF: my team wears the AWAY uniform in the new colors');
pp.rkForfeit();await W(300);pp.setSet('rkauto',1);T('[data-rk="play"]').click();await W(500);ok(pp.G()&&pp.G().rk&&!T('#rku.on'),'AUTO-PICK on: PLAY RANKED kicks off right away');pp.setSet('rkauto',0);
