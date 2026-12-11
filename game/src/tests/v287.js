const PPV=require('./ver.js');
/* v2.87 suite (Release A, the playbook stays out of the league): a linked push sends no pb, an old pb is dropped from MY team document once, a changed playbook no longer marks the team document, a league with pb in the cloud loads and the plays on the phone are untouched. */
const fs=require('fs');const H=require('./lk/lkh.js');
let n=0,bad=0;const ok=(c,m,d)=>{n++;if(!c)bad++;console.log((c?'PASS ':'FAIL ')+m+(!c&&d!==undefined?'  ['+d+']':''))};
const tick=()=>new Promise(r=>setTimeout(r,60));
(async()=>{
 const page=fs.readFileSync(process.env.PP_INDEX||'/home/claude/pp/index.html','utf8');
 ok(PPV.ver('2.87').test(page),'0: APP_VERSION is 2.87');
 ok(PPV.sw('57').test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'0: sw.js is pp-v57');
 const world=await H.newWorld(),cm=await H.commissioner(world,'PB LEAGUE',9191,{newLayout:true});
 const f1=await H.friend(world,'f1');await f1.join(cm.code,0,'ONE');await f1.pp.lnPull({force:true});await tick();
 const pp=f1.pp,s=pp.S(),k=s.lnk,tp=pp.LNC.PATH.team(k.lg,k.idx);
 ok(!!k&&k.l2,'the friend is in a layout 2 linked league');
 const names0=pp.pbList().map(p=>p.name);ok(names0.length>0,'the phone has a playbook ('+names0.length+' plays)');
 /* A. his own team document holds no pb after he joined and pushed */
 pp.lnXMark&&0;k.xd=1;await pp.lnFlush({force:true});await tick();
 let d=(await cm.ad.get(tp)).data;ok(d&&d.pb===undefined,'A: a push sends no pb (team document keys: '+Object.keys(d||{}).sort().join()+')');
 ok(d.nm&&d.lk,'A: the other fields are still sent (nm, lk)');
 /* B. a changed playbook no longer marks the team document for a push */
 k.xd=0;const pl=JSON.parse(JSON.stringify(pp.pbList()[0]));pl.name='V287 NEW PLAY';pl.p[0].x=(pl.p[0].x||0)+1;
 pp.pbMerge([pl]);pp.pbFlush();await tick();
 ok(pp.pbList().some(p=>p.name==='V287 NEW PLAY'),'B: the new play is in the device playbook');
 ok(!k.xd,'B: changing the playbook does not mark the team document (xd '+k.xd+')');
 /* C. an older cloud copy: the document still holds pb (a phone that has not pushed since the upgrade: no pbd yet) */
 delete pp.S().lnk.pbd;
 const oldPb={plays:[{name:'THEIR OLD PLAY',p:[0,1,2,3,4].map(i=>({x:i,y:1,t:'go',d:10,f:0}))}],libv:3};
 await cm.ad.update(tp,{pb:oldPb});await tick();
 const before=pp.pbList().map(p=>p.name).join('|'),errs0=f1.env.errs.length;
 await pp.lnPull({force:true});await tick();
 ok(f1.env.errs.length===errs0,'C: a league whose team document still holds pb loads without an error',f1.env.errs.slice(errs0).join(' / '));
 ok(pp.pbList().map(p=>p.name).join('|')===before&&!pp.pbList().some(p=>p.name==='THEIR OLD PLAY'),'C: the pulled pb is not merged into the phone (the plays are the same)');
 ok(!!pp.S().lnk&&pp.S().std&&pp.S().std.teams.length>=8,'C: the league is intact');
 await pp.lnFlush({force:true});await tick();
 d=(await cm.ad.get(tp)).data;ok(d.pb===undefined,'C: one push dropped the old pb from MY team document');
 ok(pp.S().lnk.pbd===1,'C: the clean-up is remembered (pbd)');
 ok(d.ro&&d.nm,'C: the rest of the document is untouched (ro, nm)');
 /* D. an older phone writes pb back: this phone does not clear it again (no ping-pong) */
 await cm.ad.update(tp,{pb:oldPb});await tick();
 await pp.lnPull({force:true});await tick();
 ok(!pp.S().lnk.xd,'D: a pb that comes back does not mark the document again (xd '+pp.S().lnk.xd+')');
 d=(await cm.ad.get(tp)).data;ok(d.pb!==undefined,'D: and it is left alone');
 /* E. the lock: lnPushMine source has no encPlaybook */
 ok(!/encPlaybook\(pbList/.test(page),'E: nothing in the game encodes the playbook for the league any more');
 console.log('\nv287: '+(n-bad)+' of '+n+' passed');process.exit(bad?1:0)})().catch(e=>{console.log('CRASH',e&&e.stack||e);process.exit(2)});
