// ONE ENGINE SETTING (#439, v5.73): SETTINGS > PLAY > ENGINE; GRIDIRON shows its section, PIXEL hides it; an old league with GRIDIRON picked plays PIXEL and says so once (v5.80). (Touch, QUICK PLAY, REMATCH: tests/v573.js.)
if(!pp.n3CanOffer())ok(true,'GRIDIRON is not offered on this device: nothing to check');else{
localStorage.removeItem('pixelPigskin.n3ToldLg');pp.newFranchise('OF',0);pp.hsSetTab('play');await W(300);const tabs=()=>[...document.querySelectorAll('.setr button')].map(b=>b.textContent);
document.querySelector('[data-n3e="new"]').click();await W(200);ok(tabs().includes('GRIDIRON'),'ENGINE: GRIDIRON shows the GRIDIRON section');
pp.newFranchise('OF',0);pp.startGame();let s='';for(let i=0;i<60&&!s;i++){await W(100);const e=[...document.querySelectorAll('body *')].find(e=>!e.children.length&&/This league is on PIXEL/.test(e.textContent));s=e?e.textContent:''}
ok(!pp.G().eng&&!!s,'an old league plays PIXEL and says: '+s);pp.setSet('engine','classic');pp.hsSetTab('play');await W(200);ok(!tabs().includes('GRIDIRON'),'ENGINE: PIXEL hides the section')}
