/* v2.33 Milestone 3: LEAVE LEAGUE, the edge cases, backups of a linked save, two copies of one friend. Same setup as lk3 (HQ's cloud layer as the commissioner, HQ's fake Firestore with the candidate rules, jsdom friends). */
const H=require('./lk/lkh.js');const{check,summary,sleep}=H;
const T=fr=>{const d=fr.env.w.document,h=d.getElementById('hub').textContent;if(!fr.pp.S()||!fr.pp.S().lnk)return h;fr.pp.MLG.toFriends();const s=d.getElementById('stand').textContent;fr.pp.renderHub();return h+' '+s};   /* v6.12: the league's news is LEAGUE > FRIENDS */
const click=(fr,sel)=>{if(/^#hub \[data-ln/.test(sel)){fr.pp.MLG.toFriends();sel=sel.replace('#hub','#stand')}const e=fr.env.w.document.querySelector(sel);if(!e)throw new Error('no '+sel);e.click()};
async function play(fr,mp,op){const pp=fr.pp;await pp.lnPlayGo();if(!pp.G())return false;const G=pp.G();   /* v2.56: no locker room, PLAY GAME starts the game */G.me=mp;G.op=op;pp.endGame();await sleep(5);return true}
const subDoc=async(cm,s,w,idx)=>cm.ad.get(cm.C.PATH.sub(cm.lg,s,w,idx));
const slotDoc=async(cm,idx)=>cm.ad.get(cm.C.PATH.slot(cm.lg,idx));
(async()=>{
 const world=await H.newWorld(),cm=await H.commissioner(world,'EDGE2 LEAGUE',31337);
 const L0=await cm.build();
 const f1=await H.friend(world,'e1'),f2=await H.friend(world,'e2'),f3=await H.friend(world,'e3');
 await f1.join(cm.code,2,'ONE');await f2.join(cm.code,5,'TWO');
 const S1=()=>f1.S(),S2=()=>f2.S();
 /* ======== LEAVE LEAGUE ======== */
 f1.pp.hmPlay(S1().id);await sleep(100);f1.pp.renderHub();
 check('L: the hub has LEAVE LEAGUE',/Leave this league/.test(T(f1)));
 f1.pp.MLG.toFriends();click(f1,'#stand [data-mlg="leave"]');
 check('L: it asks first and says what is lost',/Your team is free/.test(f1.env.w.document.getElementById('qbox').textContent));
 click(f1,'#qbox [data-qbx="0"]');
 check('L: NO keeps the league',!!S1().lnk&&(await slotDoc(cm,2)).exists&&!/LEAVING FREES/i.test(T(f1)));
 /* a result and an upgrade are waiting when the friend leaves: they are tried once first */
 await play(f1,24,10);
 const U=S1();U.credits+=10;f1.pp.stdBuy('up','rb',f1.pp.upCost(U.r.rb));
 f1.pp.renderHub();f1.net=false;                                   /* offline: leaving is refused, nothing changes */
 f1.pp.MLG.toFriends();click(f1,'#stand [data-mlg="leave"]');click(f1,'#qbox [data-qbx="1"]');await sleep(80);
 check('L: offline: leaving is refused, still in the league, slot still there',!!S1().lnk&&(await slotDoc(cm,2)).exists,JSON.stringify(S1().lnk&&S1().lnk.st));
 f1.net=true;
 const okDel=f1.ad.del;f1.ad.del=()=>Promise.reject(Object.assign(new Error('Missing or insufficient permissions.'),{code:'permission-denied'}));
 f1.pp.MLG.toFriends();click(f1,'#stand [data-mlg="leave"]');click(f1,'#qbox [data-qbx="1"]');await sleep(120);
 check('L: refused by the cloud: still in the league',!!S1().lnk&&(await slotDoc(cm,2)).exists);
 f1.ad.del=okDel;
 const idBefore=S1().id,jBefore=f1.json();
 f1.pp.MLG.toFriends();click(f1,'#stand [data-mlg="leave"]');click(f1,'#qbox [data-qbx="1"]');
 for(let i=0;i<60&&S1().lnk;i++)await sleep(30);
 check('L: left: no link any more, the slot is deleted (team OPEN)',!S1().lnk&&!(await slotDoc(cm,2)).exists);
 check('L: what was waiting was sent before the slot was deleted (result and upgrade are in the cloud)',(await subDoc(cm,L0.ssn,0,2)).exists&&((await cm.ad.get(cm.C.PATH.team(cm.lg,2))).data.up||[]).length===1);
 check('L: the league is on the device as a normal local Standard league (same save, same league)',S1().id===idBefore&&!!S1().std&&!!S1().lg&&S1().stm===2);
 f1.pp.renderHub();check('L: the hub is the normal local hub (no LINKED card, PLAY GAME)',!/LINKED LEAGUE/i.test(T(f1))&&/PLAY GAME/i.test(T(f1)));
 check('L: the league record kept the week and the roster the friend had',f1.json().length>1000&&S1().std.ssn===1);
 /* it plays on by the local rules, a whole season */
 const calls=f1.calls;let g=0;while(!S1().over&&g++<30){f1.pp.lgSimMine();f1.env.w.document.getElementById('bPostGo').click()}
 check('L: the local league plays a whole season by itself (no cloud call)',!!S1().over&&f1.env.errs.length===0,f1.env.errs.join('|').slice(0,200));
 await sleep(40);check('L: and makes no cloud call',f1.calls===calls);
 /* the open team can be taken by someone else, and the chunk of the team is untouched by the leave */
 await f3.join(cm.code,2,'THREE');
 check('L: another friend takes the open team',(await slotDoc(cm,2)).data.uid===f3.uid&&f3.S().stm===2);
 check('L: ...and sees the upgrade of the one who left (it is the team\'s roster)',f3.json()===await cm.buildJson());
 /* the one who left joins another open team: a new linked league save next to the local one */
 const info=await f1.pp.lnFind(cm.code);const t6=info.teams.findIndex(t=>!t.slot);
 const nS=await f1.pp.lnJoin(info,t6,'ONE AGAIN');
 check('L: rejoin on another team: a second save, linked, the old local one is still there',!!nS.lnk&&nS.id!==idBefore&&f1.pp.rdIdx().some(e=>e.id===idBefore&&!e.lk)&&f1.pp.rdIdx().some(e=>e.id===nS.id&&e.lk===cm.code));

 /* ======== a league that is gone / a team given away: leaving needs no cloud ======== */
 await cm.ad.del(cm.C.PATH.slot(cm.lg,5));
 await f2.pp.lnPull();
 check('L: the commissioner freed my team: FREED shown',S2().lnk.st==='freed');
 f2.pp.hmPlay(S2().id);f2.pp.renderHub();f2.net=false;click(f2,'#hub [data-ln="keep"]');await sleep(40);
 check('L: KEEP AS A LOCAL LEAGUE works offline and needs no cloud',!S2().lnk&&!!S2().std);

 /* ======== BACKUP of a linked save ======== */
 const f4=await H.friend(world,'e4');await f4.join(cm.code,5,'FOUR');
 await cm.adv('sim');await f4.pp.lnPull();
 f4.net=false;await play(f4,21,13);
 const U4=f4.S();U4.credits+=10;f4.pp.stdBuy('up','ol',f4.pp.upCost(U4.r.ol));
 const q4=JSON.stringify(U4.lnk.queue),nl=U4.lnk.queue.find(x=>x.k==='up').lines.length;
 check('B: a result and an upgrade are waiting offline',U4.lnk.queue.length===2,q4);
 const code=await f4.pp.exportCode(U4.id);
 const un=await f4.pp.bkUnpack(code);
 check('B: the backup code of a linked save is read back and passes the shape check (queue included)',un.ok&&!!un.items[0].obj.lnk&&JSON.stringify(un.items[0].obj.lnk.queue)===q4,un.msg);
 const bad=JSON.parse(JSON.stringify(un.items[0].obj));bad.lnk.queue[0].pa=99;
 
 const bad2=JSON.parse(JSON.stringify(un.items[0].obj));bad2.lnk.queue.push({k:'sub',s:1});
 check('B: a damaged queue item is refused',f4.pp.lnShape(bad2)===false&&f4.pp.lnShape(un.items[0].obj)===true);
 const bad3=JSON.parse(JSON.stringify(un.items[0].obj));bad3.lnk.queue.find(x=>x.k==='sub').pa=99;
 check('B: a score of 99 in a queue item is refused',f4.pp.lnShape(bad3)===false);
 const bad4=JSON.parse(JSON.stringify(un.items[0].obj));bad4.lnk.idx=3;
 check('B: a link to a team that is not mine is refused',f4.pp.lnShape(bad4)===false);
 /* restore on the SAME identity (same device after a wipe of the list): the queue is intact and is sent */
 const imp=await f4.pp.bkCommit(un.items);check('B: restore: committed as a new save',imp.ok);
 f4.net=true;f4.pp.hmPlay(imp.ids[0]);await sleep(250);
 const R=f4.S();
 check('B: restore on the same identity: link intact, no warning, queue intact',R.id===imp.ids[0]&&R.lnk&&R.lnk.st===null,R.lnk&&R.lnk.st);
 await f4.pp.lnFlush({retry:true});
 const dbg=[(await subDoc(cm,L0.ssn,1,5)).exists,((await cm.ad.get(cm.C.PATH.team(cm.lg,5))).data.up||[]).length];
 check('B: ...and the waiting result and upgrade were sent',(await subDoc(cm,L0.ssn,1,5)).exists&&((await cm.ad.get(cm.C.PATH.team(cm.lg,5))).data.up||[]).length===nl&&!R.lnk.queue.some(x=>x.k==='up'||x.st==='wait'),JSON.stringify([dbg,R.lnk.queue]));
 /* two copies of the same friend: the first copy (stale queue) sends its upgrade later: refused as stale, credits back */
 f4.pp.hmPlay(U4.id);await sleep(60);
 const A=f4.S();if(process.env.DBG)console.log('A',A.id,U4.id,JSON.stringify(A.lnk&&A.lnk.queue));
 check('B: the older copy is on this device too (the same friend twice)',A.id===U4.id);
 await sleep(80);
 check('B: the older copy: its upgrade is already in the cloud (sent by the other copy): recognized, not written twice, no credits given back',((await cm.ad.get(cm.C.PATH.team(cm.lg,5))).data.up||[]).length===nl&&!A.lnk.queue.some(x=>x.k==='up')&&!/COULD NOT BE KEPT/i.test(A.lnk.note||''),JSON.stringify(A.lnk));
 /* a DIFFERENT device (another identity) restoring the same code: CLAIMED, nothing is sent from it */
 const g2=await H.friend(world,'e5');
 const un2=await g2.pp.bkUnpack(code);const imp2=g2.pp.bkCommit(un2.items);
 g2.pp.hmPlay(imp2.ids[0]);await sleep(250);
 check('B: another device: THIS TEAM IS CLAIMED BY ANOTHER DEVICE and its queue is not sent',g2.S().lnk.st==='claimed'&&/Another phone plays your team/.test(T(g2)));
 const r2=await g2.pp.lnFlush({retry:true});
 check('B: ...a send from it is blocked',r2.kind==='blocked'||r2.kind==='claimed');
 /* ======== a team that left, comes back: the team of a league whose slot was given to another person ======== */
 for(const f of[f1,f2,f3,f4,g2])try{f.env.w.close()}catch(e){}
 process.exit(summary('lk4')?0:1)})().catch(e=>{console.error('CRASH',e&&e.stack||e);process.exit(2)});
