// NEW CAMERA: CLASSIC (#420, v5.62): the field's CAMERA chip steps BEHIND > SIDE > CLASSIC, CLASSIC shows FLIP FIELD, SETTINGS > NEW has the CLASSIC button, and a play runs in it. (Fingers-only phone check: tests/v562.js.)
if(!pp.n3CanOffer()){ok(true,'NEW is not offered on this device: nothing to check');}else{
pp.HOME.tab='ex';pp.renderHome();await W(400);document.querySelector('[data-xh="engN"]').click();await W(200);document.querySelector('[data-xh="go"]').click();
for(let i=0;i<600;i++){const k=document.querySelector('[data-n3c="ok"]');if(k)k.click();const g=pp.G();if(g){try{if(g.mode==='kickoff')pp.kickDeep();if(g.mode==='pbp'){pp.pbpSkip();pp.pbpGo()}if(g.mode==='dcall')pp.dcAutoPick()}catch(e){}if(g.mode==='presnap'&&g.poss==='me'&&pp.N3.ready)break}await W(100)}
const chip=document.getElementById('n3cam'),seen=[];for(let i=0;i<3&&chip;i++){seen.push(pp.N3.cam);if(pp.N3.cam==='classic')break;chip.click();await W(300)}seen.push(pp.N3.cam);
ok(pp.N3.cam==='classic'&&/CAMERA: CLASSIC/.test(chip?chip.textContent:''),'NEW: the CAMERA chip steps to CLASSIC ('+seen.join(' > ')+')');
const fl=document.getElementById('n3flip');ok(!!fl&&!fl.hidden,'NEW CLASSIC: FLIP FIELD shows on the field');
pp.pzOpen();await W(300);const s=document.querySelector('[data-pz="set"]');if(s){s.click();await W(500);const t=document.querySelector('[data-pzt="new"]');if(t){t.click();await W(300)}}const cb=document.querySelector('#pzs [data-n3cs="classic"]');ok(!!cb&&cb.classList.contains('sel'),'SETTINGS > NEW: CAMERA has CLASSIC, selected');
pp.pzClose();await W(200);pp.snap('pass');let done=false;for(let i=0;i<400;i++){const g=pp.G();if(g&&g.mode==='banner'){done=true;break}await W(50)}ok(done,'NEW CLASSIC: a play runs to its result');
document.querySelector('[data-n3cs="behind"]')?document.querySelector('[data-n3cs="behind"]').click():pp.setSet('n3cam','behind');await W(200)}
