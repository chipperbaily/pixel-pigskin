// SEND LAST PLAY (#374, v5.53): in a NEW game, after a play, MENU has SEND LAST PLAY; a tap answers in one line (Sent / Copied / Saved as a file). CLASSIC's MENU never has it. (Fingers-only phone check: tests/v553.js.)
if(!pp.n3CanOffer()){ok(true,'NEW is not offered on this device: nothing to check');}else{
pp.HOME.tab='ex';pp.renderHome();await W(400);document.querySelector('[data-xh="engN"]').click();await W(200);document.querySelector('[data-xh="go"]').click();
for(let i=0;i<600;i++){const k=document.querySelector('[data-n3c="ok"]');if(k)k.click();const g=pp.G();if(g){try{if(g.mode==='kickoff')pp.kickDeep();if(g.mode==='pbp'){pp.pbpSkip();pp.pbpGo()}if(g.mode==='dcall')pp.dcAutoPick()}catch(e){}if(g.mode==='presnap'&&g.poss==='me'&&pp.N3.ready)break}await W(100)}
pp.snap('pass');for(let i=0;i<400;i++){const g=pp.G();if(g&&g.mode==='presnap'&&g.poss==='me'&&!g.bn)break;await W(50)}
pp.pzOpen();await W(300);const b=document.querySelector('[data-pz="film"]');ok(!!b&&!!pp.PEN.film,'NEW: MENU after a play has SEND LAST PLAY (film '+(pp.PEN.film?Math.round(pp.PEN.film.txt.length/1024)+' KB, pack '+pp.PEN.film.pack:'none')+')');
if(b){b.click();for(let i=0;i<30;i++){const t=(document.getElementById('pzfm')||{}).textContent||'';if(t&&t!=='Sending...')break;await W(100)}const t=(document.getElementById('pzfm')||{}).textContent||'';ok(/^(Sent|Copied|Saved as a file|Not sent)/.test(t),'SEND LAST PLAY answers in one line: '+t)}
pp.pzClose();await W(200)}
