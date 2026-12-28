/* v5.98 (#616) AN OLD LEAGUE GETS A 5-DIGIT CODE: the commissioner opens it, one line tells him, the old code goes; a friend stays in and his phone shows the new code after its next sync; no connection changes nothing.
   HQ's cloud layer on the in-memory store with the copied rules (not the real rules). usage: node v616cd.js */
const H=require('./lk/lkh.js');const{check,summary,sleep}=H;
(async()=>{for(const lay of[false,true]){const T=lay?'layout 2: ':'layout 1: ',world=await H.newWorld(),cm=await H.commissioner(world,'TEST LEAGUE',777,lay?{newLayout:true}:undefined),D=world.store.docs,cp=c=>cm.C.PATH.code(c);
 /* as a league made before Nov 28: its code has letters */
 const kk=[...D.keys()].find(k=>k===cp(cm.code)||k.endsWith('/'+cm.code));check(T+'the league has a code',!!kk);const old='VE8UPW',v=D.get(kk);D.delete(kk);D.set(kk.replace(cm.code,old),v);
 const boss=await H.friend(world,'boss'),f1=await H.friend(world,'f1');boss.pp.LN.test={ad:cm.ad,uid:cm.uid};
 await boss.join(old,2,'BOSS');await f1.join(old,3,'FRIEND');await sleep(30);
 await f1.pp.lnPull();await sleep(60);check(T+'a friend cannot change it',f1.S().lnk.code===old&&D.has(kk.replace(cm.code,old)));
 const bad=async()=>{throw{cgKind:'net'}};boss.pp.LN.test={ad:Object.assign({},cm.ad,{transaction:bad}),uid:cm.uid};await boss.pp.lnPull();await sleep(60);check(T+'the step fails: the old code goes on',boss.S().lnk.code===old&&D.has(kk.replace(cm.code,old)));
 boss.pp.LN.test={ad:cm.ad,uid:cm.uid};await boss.pp.lnPull();for(let i=0;i<40&&boss.S().lnk.code===old;i++)await sleep(25);const c=boss.S().lnk.code;
 check(T+'the commissioner has a new code of 5 numbers ('+c+')',/^[1-9]\d{4}$/.test(c));check(T+'he is told',new RegExp('new code: '+c).test(boss.env.w.document.body.textContent));check(T+'the old code is gone',!D.has(kk.replace(cm.code,old)));
 await f1.pp.lnPull();await sleep(60);check(T+'the friend is still in, and his phone shows the new code',f1.S().lnk.code===c&&!f1.S().lnk.st);
 const f2=await H.friend(world,'f2'),s=await f2.join(c,5,'NEW ONE');check(T+'a new friend joins with it',s.stm===5);await boss.pp.lnPull();await sleep(40);check(T+'a second opening changes nothing',boss.S().lnk.code===c)}
 process.exit(summary('v616cd')?0:1)})().catch(e=>{console.log('FAIL '+(e.stack||JSON.stringify(e)));process.exit(1)});
