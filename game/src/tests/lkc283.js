/* v2.83: a linked league with a 4-team playoff: the last round stores TWO rows (final + consolation), a friend's phone pulls the same league, and the labels name the consolation. */
const H=require('./lk/lkh.js');const{check,summary}=H;
(async()=>{
 const world=await H.newWorld();
 const cm=await H.commissioner(world,'CONS LEAGUE',4242,{newLayout:true,spec:{k:'CUSTOM',teams:8,conferences:1,divisions:1,games:6,playoff:4}});
 const fr=await H.friend(world,'f1');
 let L=await cm.build();
 check('the league has a 4-team shape with the consolation flag',!!(L.shape&&L.shape.co===1&&L.shape.po===4),JSON.stringify(L.shape));
 let guard=0,sawCons=false,rows2=0,lbls=[];
 while(guard++<30){
  L=await cm.build();const n=cm.C.STD.nextGames(L);
  if(n.kind==='done')break;
  if(n.kind==='po'){lbls.push(fr.pp.LNC.roundName(n,L.shape));if(n.cons){sawCons=true;check('the last round plan has two pairs',n.pairs.length===2,n.pairs.length)}}
  await cm.adv('sim');
 }
 L=await cm.build();
 check('the plan said consolation once',sawCons);
 check('the label names the consolation: '+lbls.join(' | '),lbls.some(x=>/FINAL AND CONSOLATION/.test(x))&&lbls.some(x=>/SEMIFINAL/.test(x)));
 const nG=L.sch.length,last=L.res.filter(r=>r.wk===nG+1);
 check('the last round has two games in the league record',last.length===2,last.length);
 check('there is a champion and a runner-up',L.po.ch!=null&&L.po.ru!=null);
 const wkDoc=await cm.ad.get(cm.C.PATH.week(cm.lg,L.ssn,101));
 check('the stored week document of the last round has two rows',wkDoc.exists&&(wkDoc.data.games||[]).length===2,wkDoc.exists?JSON.stringify(Object.keys(wkDoc.data)):'none');
 /* the friend's phone: join as team 0, pull, and see the same league */
 const info=await fr.pp.lnFind(cm.code);await fr.pp.lnJoin(info,0,'FRIEND');
 await fr.pp.lnPull&&await fr.pp.lnPull({force:true});
 const mine=JSON.stringify(L.res.filter(r=>r.wk>=nG).map(r=>[r.h,r.a,r.sc,r.wk]));
 const theirs=JSON.stringify(fr.pp.S().std.res.filter(r=>r.wk>=nG).map(r=>[r.h,r.a,r.sc,r.wk]));
 check('the friend pulled the same playoff results (both last-round games)',mine===theirs,mine.slice(0,200)+' vs '+theirs.slice(0,200));

 /* a friend in the consolation: a semifinal loser still has a game to play (gi 1), is not "eliminated", and the label names it */
 {const w2=await H.newWorld(),c2=await H.commissioner(w2,'CONS 2',4243,{newLayout:true,spec:{k:'CUSTOM',teams:8,conferences:1,divisions:1,games:6,playoff:4}}),f2=await H.friend(w2,'f2');
  let g=0,Lx;while(g++<30){Lx=await c2.build();const n=c2.C.STD.nextGames(Lx);if(n.kind==='po'&&n.cons)break;if(n.kind==='done')break;await c2.adv('sim')}
  const n=c2.C.STD.nextGames(Lx),loser=n.pairs[1][0];
  const info2=await f2.pp.lnFind(c2.code);await f2.pp.lnJoin(info2,loser,'LOSER');await f2.pp.lnPull&&await f2.pp.lnPull({force:true});
  const s2=f2.pp.S();f2.pp.lnDerive&&f2.pp.lnDerive(s2);const cur=f2.pp.lnCur?f2.pp.lnCur(s2):null;
  check('a semifinal loser is not out: he has the consolation to play',!s2.over,String(s2.over));
  check('his current game is game 1 of the last round',!!cur&&cur.gi===1&&cur.po===true,JSON.stringify(cur));
  check('the hub step names the consolation',/CONSOLATION/.test(f2.pp.LNC.roundName(n,Lx.shape)));
 }
 const ok=summary('lkc283');process.exit(ok?0:1)})();
