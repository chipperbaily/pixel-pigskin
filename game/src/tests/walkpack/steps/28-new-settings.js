// SETTINGS > NEW (#405, for v5.54-v5.64): every NEW setting on one page; each choice is saved; QUALITY only with LOOK 3D. (THROWS shows only on a touch screen.)
if(!pp.n3CanOffer()){ok(true,'NEW is not offered on this device: nothing to check');}else{
pp.newFranchise('OF',0);pp.hsSetTab('new');await W(400);const body=()=>[...document.querySelectorAll('.setb')].filter(e=>e.offsetParent).map(e=>e.textContent).join(' ');
const miss=['Look','Camera','Flip field','QB type','Pocket'].filter(t=>!new RegExp(t,'i').test(body()));ok(!miss.length,'SETTINGS > NEW has LOOK, CAMERA, FLIP FIELD, QB TYPE and POCKET'+(miss.length?' (missing: '+miss.join(', ')+')':''));
for(const[id,a,b]of[['n3look','spr','3d'],['n3cam','classic','behind'],['n3pocket','EASY','NORMAL'],['n3pass','PULL','AUTO']]){pp.setSet(id,a);const x=pp.setGet(id);pp.setSet(id,b);ok(x===a&&pp.setGet(id)===b,'the choice is saved: '+id+' '+a+', then '+b)}
pp.setSet('n3look','spr');pp.hsSetTab('new');await W(200);const q=/Quality/i.test(body());pp.setSet('n3look','3d');ok(!q,'no QUALITY with SPRITES');await W(100)}
