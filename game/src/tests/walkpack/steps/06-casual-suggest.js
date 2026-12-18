// CASUAL suggestions (#223, v5.05): no QB-path play (SPRINT OUT, ROLL SMASH, BOOTLEG) is ever suggested below level 8, over 1,440 situations.
localStorage.setItem('pixelPigskin.style','casual');pp.ttlShow(true);pp.xhQuick();await W(400);
const S=pp.S(),G=pp.G();ok(!!(S&&G),'a CASUAL quick game starts');
let n=0,bad=0;const seen={};
for(let k=0;k<1440;k++){G.down=1+(k%4);G.los=5+((k*37)%90);G.fd=Math.min(100,G.los+[1,2,3,5,7,10,12,15,20][k%9]);G.clock=((k*53)%(G.qLen*4))+1;G.me=(k*7)%35;G.op=(k*11)%35;
 const t=pp.sugTop3(S.plays)||[];n++;for(const c of t){const p=c.p||c;seen[p.name]=1;if(p.qp)bad++}}
ok(bad===0,'1,440 situations: no QB-path play suggested ('+bad+' found, '+Object.keys(seen).length+' different plays suggested)');
