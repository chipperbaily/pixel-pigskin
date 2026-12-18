// RANKED has no ties (v5.14): a tie at the end goes to OVERTIME, a tied overtime to another one.
localStorage.setItem('pixelPigskin.ranked',JSON.stringify({v:1,r:437,g:9,hist:[]}));pp.RKD.st=null;pp.rkOpen();await W(100);pp.rkGo();
for(let i=0;i<200;i++){const G=pp.G();if(G&&G.mode==='presnap')break;if(G&&G.mode==='kickoff')pp.kickDeep();if(G&&G.bn)G.bn.left=0;await W(50)}
const G=pp.G();ok(G&&G.rk,'a ranked game starts');G.me=G.op=17;pp.endGameNow();await W(100);const a=[pp.G().ot,pp.G().mode];
pp.G().me=17;pp.G().op=17;pp.endGameNow();await W(100);
ok(a[0]===true&&a[1]!=='over','a tie at the end: OVERTIME, not a final ('+a.join(', ')+')');ok(pp.G().rkOt===2&&pp.G().mode!=='over','a tied overtime: OVERTIME 2 ('+pp.G().rkOt+', '+pp.G().mode+')');
