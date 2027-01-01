/* LEAGUE LOOP, bundle 2, part C: a STANDARD league in the account: a team with a person gets no free training in the offseason, the computer teams do, two devices agree. node v684ft.js. covers 'lg-cloud.js' */
const H=require('./lk/lkh.js');const{check,summary}=H;
(async()=>{for(const seed of[4242,4343]){const w=await H.newWorld(),cm=await H.commissioner(w,'TRAIN',seed,{newLayout:true,spec:{k:'CUSTOM',teams:8,conferences:1,divisions:1,games:6,playoff:4}}),f=await H.friend(w,'f'+seed);await f.join(cm.code,2,'FRIEND');
 for(let g=0;g<30;g++){const L=await cm.build();if(cm.C.STD.nextGames(L).kind==='done')break;await cm.adv('sim')}
 const L=await cm.build(),run=o=>{const x=cm.C.STD,M=JSON.parse(JSON.stringify(L));x.offseason(M,x.newCtx(),o);return M.teams.map(t=>JSON.stringify(t.ro.map(p=>[p.id,p.rt])))},no=run({humans:[2]}),all=run({});
 await cm.off();const N=await cm.build(),now=N.teams.map(t=>JSON.stringify(t.ro.map(p=>[p.id,p.rt])));
 check(seed+': with the free training his men would be better than they are now',all[2]!==now[2]);check(seed+': his team is what a league on one phone makes of it',no[2]===now[2]);check(seed+': the seven computer teams train as before',[0,1,3,4,5,6,7].every(i=>all[i]===now[i]));
 await f.pp.lnPull({force:true});check(seed+': his phone has the same league',JSON.stringify(f.S().std.teams.map(t=>t.ro.map(p=>[p.id,p.rt])))===JSON.stringify(N.teams.map(t=>t.ro.map(p=>[p.id,p.rt]))))}
 const ok=summary('v684ft');process.exit(ok?0:1)})();
