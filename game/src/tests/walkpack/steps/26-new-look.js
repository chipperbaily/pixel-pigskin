// GRIDIRON LOOK and THROWS (#420 step 3, #417, v5.64): QUICK PLAY > GRIDIRON > MORE has LOOK (3D / SPRITES) and CAMERA; a GRIDIRON game in SPRITES lines up and a play runs; the THROWS row reads BY CAMERA / PULL / BUTTONS. (Fingers-only phone check: tests/v564.js.)
if(!pp.n3CanOffer()){ok(true,'GRIDIRON is not offered on this device: nothing to check');}else{
const was=pp.setGet('n3look');pp.HOME.tab='ex';pp.renderHome();await W(400);pp.setSet('engine','new');await W(200);const m=document.querySelector('[data-xh="more"]');if(m&&m.getAttribute('aria-expanded')!=='true')m.click();await W(300);
const lk=[...document.querySelectorAll('[data-n3lk]')].map(e=>e.textContent),th=[...document.querySelectorAll('[data-n3p]')].map(e=>e.textContent);
ok(lk.join()==='3D,SPRITES'&&document.querySelectorAll('[data-n3cs]').length===3,'QUICK PLAY > GRIDIRON > MORE: LOOK '+lk.join(' / ')+' and the three CAMERA buttons');
ok(!th.length||th.join()==='BY CAMERA,PULL,BUTTONS','THROWS choices: '+(th.join(' / ')||'(not a touch screen)'));
document.querySelector('[data-n3lk="spr"]').click();await W(200);document.querySelector('[data-xh="go"]').click();
for(let i=0;i<600;i++){const k=document.querySelector('[data-n3c="ok"]');if(k)k.click();const g=pp.G();if(g){try{if(g.mode==='kickoff')pp.kickDeep();if(g.mode==='pbp'){pp.pbpSkip();pp.pbpGo()}if(g.mode==='dcall')pp.dcAutoPick()}catch(e){}if(g.mode==='presnap'&&g.poss==='me'&&pp.N3.ready)break}await W(100)}
ok(pp.N3.look==='spr'&&!!pp.N3.v,'GRIDIRON SPRITES: my first line-up is drawn');pp.snap('pass');let done=false;for(let i=0;i<600;i++){const g=pp.G();if(g&&g.mode==='banner'){done=true;break}await W(50)}ok(done,'GRIDIRON SPRITES: a play runs to its result');
pp.setSet('n3look',was||'3d');await W(200)}
