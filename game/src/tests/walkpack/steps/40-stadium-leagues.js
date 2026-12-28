// GRIDIRON IN LEAGUES (#439, v5.80): NEW LEAGUE's ENGINE switch, the league keeps it, the LEAGUE settings row is locked once the season has started. (Playing, resuming, no pack: tests/v580.js; the cloud: tests/v580c.js.)
if(!pp.n3CanOffer())ok(true,'GRIDIRON is not offered on this device: nothing to check');else{
pp.setSet('engine','classic');pp.openMenu();pp.HOME.tab='new';pp.HOME.qk=false;pp.HOME.lk='8';pp.HOME.sv=false;pp.renderHome();await W(300);
const b=document.querySelector('[data-lge="new"]');ok(!!b&&document.querySelector('[data-lge="classic"]').getAttribute('aria-pressed')==='true','NEW LEAGUE has ENGINE, on PIXEL as in SETTINGS');b.click();await W(200);
document.querySelector('[data-act2="start"]').click();await W(500);ok(pp.lgEngOf(pp.S())==='new','the new league is on GRIDIRON');
pp.hsSetTab('lg');await W(300);ok(!!document.querySelector('.lgew [data-lgs]'),'before its first game: the switch is there');pp.lgSimMine();pp.hsSetTab('lg');await W(300);ok(!document.querySelector('.lgew [data-lgs]')&&/GRIDIRON/.test(document.querySelector('.lgew').textContent),'after a game: GRIDIRON, no switch')}
