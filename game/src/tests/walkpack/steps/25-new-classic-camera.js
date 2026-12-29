// GRIDIRON CAMERA: PIXEL VIEW (#420, v5.62; rewritten v6.29, #666, for today's MENU): MENU's Camera arrows go round BEHIND, PIXEL VIEW and SIDE, nothing of it is on the field, SETTINGS has it too, SETTINGS > CAMERA has DRIVE TO THE (which replaced FLIP FIELD), and a play runs in it. (SETTINGS by touch: tests/v660st.js.)
if(!pp.n3CanOffer()){ok(true,'GRIDIRON is not offered on this device: nothing to check');}else{
pp.HOME.tab='ex';pp.renderHome();await W(400);pp.setSet('engine','new');await W(200);document.querySelector('[data-xh="go"]').click();
for(let i=0;i<600;i++){const k=document.querySelector('[data-n3c="ok"]');if(k)k.click();const g=pp.G();if(g){try{if(g.mode==='kickoff')pp.kickDeep();if(g.mode==='pbp'){pp.pbpSkip();pp.pbpGo()}if(g.mode==='dcall')pp.dcAutoPick()}catch(e){}if(g.mode==='presnap'&&g.poss==='me'&&pp.N3.ready)break}await W(100)}
ok(!['n3cam','n3thr','n3flip'].some(i=>document.getElementById(i)),'no CAMERA, THROWS or FLIP FIELD button on the field');
pp.n3Cam('behind');pp.pzOpen();await W(300);const seen=[pp.N3.cam],nx=()=>document.querySelector('#gpz [data-gmn^="cam:"][data-gmd="1"]'),nm=()=>{const e=nx();return e?e.closest('.sgt').querySelector('.sgv').textContent:'-'},nms=[nm()];
for(let i=0;i<3&&nx();i++){nx().click();await W(300);seen.push(pp.N3.cam);nms.push(nm())}
ok(seen.join()==='behind,classic,side,behind'&&nms.join()==='BEHIND,PIXEL VIEW,SIDE,BEHIND','MENU\'s Camera arrow goes round all three ('+nms.join(' > ')+')');
ok(['d3','thr'].every(k=>document.querySelector('#gpz [data-gmn^="'+k+':"]')),'MENU has 3D players and Throwing too');if(nx())nx().click();await W(300);ok(pp.N3.cam==='classic','back to PIXEL VIEW');
const s=document.querySelector('[data-pz="set"]');s.click();await W(500);const cb=document.querySelector('#pzs [data-n3cs="classic"]');ok(!!cb&&cb.classList.contains('sel'),'SETTINGS opens with the camera on PIXEL VIEW');
{const t=document.querySelector('#pzs [data-setc="cam"]');if(t){t.click();await W(300)}}
const lf=()=>document.getElementById('app').classList.contains('n3lf'),dv=k=>document.querySelector('#pzs [data-drv="'+k+'"]'),l0=lf(),to=pp.setGet('drive')==='RIGHT'?'LEFT':'RIGHT',fr=to==='LEFT'?'RIGHT':'LEFT';
if(dv(to)){dv(to).click();await W(300)}const l1=lf();if(dv(fr)){dv(fr).click();await W(300)}ok(l0!==l1&&lf()===l0,'SETTINGS > CAMERA: DRIVE TO THE '+to+' turns the field round, '+fr+' turns it back');
pp.pzClose();await W(200);pp.snap('pass');let done=false;for(let i=0;i<400;i++){const g=pp.G();if(g&&g.mode==='banner'){done=true;break}await W(50)}ok(done,'GRIDIRON PIXEL: a play runs to its result');
document.querySelector('[data-n3cs="behind"]')?document.querySelector('[data-n3cs="behind"]').click():pp.setSet('n3cam','behind');await W(200)}
