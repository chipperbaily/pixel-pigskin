// RANKED stakes line (#286, v5.25: close wins worth more): the four numbers on the RANKED screen are the rating table's, at 100, 500, 800 and 1000+.
const want={100:[40,20,-5,-20],500:[31,15,-6,-24],800:[27,12,-7,-28],1000:[20,6,-7,-30],1300:[20,6,-7,-30]};
for(const r of [100,500,800,1000,1300]){const t=[pp.rkDelta(r,20,0),pp.rkDelta(r,1,0),pp.rkDelta(r,0,1),pp.rkDelta(r,0,20)];
 ok(JSON.stringify(t)===JSON.stringify(want[r]),'rating '+r+': win by 20+ / win by 1 / lose by 1 / lose by 20+ = '+t.join(' / '))}
localStorage.setItem('pixelPigskin.ranked',JSON.stringify({v:1,r:500,g:9,hist:[]}));pp.RKD.st=null;pp.rkOpen();await W(200);
const st=(document.querySelector('#rk .rkstk')||{textContent:''}).textContent.replace(/\s+/g,' ');
ok(/Win by 1\s*\+15/.test(st)&&/Win by 20\+\s*\+31/.test(st),'the RANKED screen at 500 shows those stakes: '+st);
