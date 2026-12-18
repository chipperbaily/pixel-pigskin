// v5.17 (#255): ranked has its own camera setting. Default SIDE; choosing BEHIND QB gives the behind view in a ranked game. (Main, #297)
const go=async()=>{pp.rkGo();for(let i=0;i<200;i++){const G=pp.G();if(G&&G.mode==='presnap')break;if(G&&G.mode==='kickoff')pp.kickDeep();if(G&&G.bn)G.bn.left=0;await W(50)}return pp.G()};
let G=await go();ok(G&&G.rk&&pp.bqOn()===false,'ranked game, default camera: SIDE (behind QB on: '+pp.bqOn()+')');
pp.leaveNow?pp.leaveNow():0;pp.bqSet(true,'rk');G=await go();ok(G&&G.rk&&pp.bqOn()===true,'ranked camera set to BEHIND QB: the ranked game is behind the QB ('+pp.bqOn()+')');
