// GRIDIRON CAMERA: PIXEL (#420, v5.62): MENU's CAMERA steps BEHIND > SIDE > PIXEL, PIXEL has FLIP FIELD there, SETTINGS > GRIDIRON has the PIXEL button, and a play runs in it. (Fingers-only phone check: tests/v562.js.)
if(!pp.n3CanOffer()){ok(true,'GRIDIRON is not offered on this device: nothing to check');}else{
pp.HOME.tab='ex';pp.renderHome();await W(400);pp.setSet('engine','new');await W(200);document.querySelector('[data-xh="go"]').click();
for(let i=0;i<600;i++){const k=document.querySelector('[data-n3c="ok"]');if(k)k.click();const g=pp.G();if(g){try{if(g.mode==='kickoff')pp.kickDeep();if(g.mode==='pbp'){pp.pbpSkip();pp.pbpGo()}if(g.mode==='dcall')pp.dcAutoPick()}catch(e){}if(g.mode==='presnap'&&g.poss==='me'&&pp.N3.ready)break}await W(100)}
pp.pzOpen();await W(300);const seen=[],mb=k=>document.querySelector('#gpz [data-n3m="'+k+'"]');for(let i=0;i<3&&mb('cam');i++){seen.push(pp.N3.cam);if(pp.N3.cam==='classic')break;mb('cam').click();await W(300)}seen.push(pp.N3.cam);
ok(pp.N3.cam==='classic'&&/PIXEL/.test(mb('cam')?mb('cam').textContent:''),'GRIDIRON: MENU\'s CAMERA steps to PIXEL ('+seen.join(' > ')+')');
ok(!!mb('flip')&&!document.getElementById('n3flip'),'GRIDIRON PIXEL: FLIP FIELD is in MENU, not on the field');
const s=document.querySelector('[data-pz="set"]');if(s){s.click();await W(500);const t=document.querySelector('[data-pzt="cam"]');if(t){t.click();await W(300)}}const cb=document.querySelector('#pzs [data-n3cs="classic"]');ok(!!cb&&cb.classList.contains('sel'),'SETTINGS > CAMERA has PIXEL, selected');
pp.pzClose();await W(200);pp.snap('pass');let done=false;for(let i=0;i<400;i++){const g=pp.G();if(g&&g.mode==='banner'){done=true;break}await W(50)}ok(done,'GRIDIRON PIXEL: a play runs to its result');
document.querySelector('[data-n3cs="behind"]')?document.querySelector('[data-n3cs="behind"]').click():pp.setSet('n3cam','behind');await W(200)}
