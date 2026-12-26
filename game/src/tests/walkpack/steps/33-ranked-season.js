// RANKED SEASONS (#430, v5.69): the season's name on RANKED, the title card before the kickoff (a tap goes on), the painted emblem at midfield. The season is switched on for this step only. (Resets, the account: tests/v569.js, v569b.js.)
window.__SEASTART='2020-01-06T05:00:00Z';window.__SEANOW=Date.parse('2020-01-08T05:00:00Z');window.__RKFIRST='opp';
localStorage.setItem('pixelPigskin.ranked',JSON.stringify({v:1,r:437,g:9,pk:512,hist:[],sn:0}));pp.RKD.st=null;pp.setSet('rkauto',1);pp.rkOpen();await W(250);
ok(!document.querySelector('#rk .seaem')&&!!document.querySelector('#rk .rkhero .rkbig svg,#rk .rkhero svg.rkbig')&&/S01 · OPENING DRIVE/.test(document.querySelector('#rk .rkhero').textContent),'RANKED shows the rank badge and the season\'s name (v5.80, #495)');
document.querySelector('#rk [data-rk="play"]').click();let e=null;for(let i=0;i<120&&!e;i++){await W(50);e=document.getElementById('seac')}
ok(!!e&&/GOLD 437/.test(e.textContent)&&/Receives the opening kick/.test(e.textContent),'the title card: teams, rank and who receives');
if(e){e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true}));await W(500)}ok(!document.getElementById('seac'),'a tap goes on');
const m=pp.seaMid(),pc=m&&pp.seaPic(m[0],m[1]);ok(!!pc&&pp.flMidGetNow()===5,'the Gold emblem is painted at midfield');
window.__SEASTART=null;window.__SEANOW=0;window.__RKFIRST=null;pp.setSet('rkauto',0);
