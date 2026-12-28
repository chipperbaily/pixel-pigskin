/* v2.33 Milestone 2: three friends (three game instances) in one linked league through full seasons.
   The cloud is HQ's in-memory Firestore with HQ's copy of the candidate rules; the commissioner is HQ's own cloud layer.
   Usage: node lk3.js [seeds]   (default 10 seeds; SEEDS=3 node lk3.js for fewer)  */
const H=require('./lk/lkh.js');const{check,summary,sleep}=H;
const SEEDS=+(process.argv[2]||process.env.SEEDS||10);
const rngOf=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const T=fr=>{const d=fr.env.w.document,h=d.getElementById('hub').textContent;if(!fr.pp.S()||!fr.pp.S().lnk)return h;fr.pp.MLG.toFriends();const s=d.getElementById('stand').textContent;fr.pp.renderHub();return h+' '+s};   /* v6.12: the league's news is LEAGUE > FRIENDS */
/* one game through the real screens: PLAY GAME (pull first, then the game starts), KICK OFF, a result put on the scoreboard, the end of the game */
async function play(fr,mp,op,o){
 o=o||{};const pp=fr.pp,w=fr.env.w;
 await pp.lnPlayGo();
 if(!pp.G())return{ok:false,why:'the game did not start ('+pp.UI.scr+')'};   /* v2.56: no locker room, PLAY GAME starts the game (foPlay) */
 const G=pp.G();G.me=mp;G.op=op;
 const before=pp.S().credits;pp.endGame();
 await sleep(5);return{ok:true,earned:pp.S().credits-before}}
async function flush(frs){for(const f of frs)await f.pp.lnFlush({retry:true});for(const f of frs)await f.pp.lnFlush({retry:true})}
const wkNoOf=(pp,c)=>c.wkNo;
const subDoc=async(cm,s,w,idx)=>(await cm.ad.get(cm.C.PATH.sub(cm.lg,s,w,idx)));
/* advance; a game two friends played against each other with different scores is settled for the home team's submission */
async function advAuto(cm){
 try{return await cm.adv('sim')}catch(e){
  if(!/different scores/i.test(e.message))throw e;
  const L=await cm.build(),n=cm.C.STD.nextGames(L),picks={};n.pairs.forEach((pr,gi)=>{picks[gi]=pr[0]});
  return cm.adv('sim',picks)}}
const idxs=seed=>{const a=seed%8,b=(seed+3)%8,c=(seed+5)%8;return[a,b,c]};

/* ============================ the named scenarios (once) ============================ */
async function scenarios(){
 const world=await H.newWorld(),cm=await H.commissioner(world,'SCEN LEAGUE',777),f1=await H.friend(world,'s1'),f2=await H.friend(world,'s2'),f3=await H.friend(world,'s3');
 const L0=await cm.build(),p0=L0.sch[0];
 /* f1 and f2 take two teams that play each other in week 1; f3 a team of another game */
 const a=p0[0][0],b=p0[0][1],c=p0[1][0];
 await f1.join(cm.code,a,'ONE');await f2.join(cm.code,b,'TWO');await f3.join(cm.code,c,'THREE');
 const S1=()=>f1.S(),S2=()=>f2.S(),S3=()=>f3.S();
 check('S: three friends joined, each on their own team',S1().stm===a&&S2().stm===b&&S3().stm===c);
 check('S: PLAY GAME label before any result',/PLAY GAME/.test((f1.pp.renderHub(),T(f1))));
 /* ---- play, send, SENT ---- */
 let r=await play(f1,24,17);
 check('S: a game was played from PLAY GAME',r.ok,r.why);
 check('S: credits earned once (win by 7 = 4)',r.earned===4,r.earned);
 await f1.pp.lnFlush();
 let q=S1().lnk.queue.find(x=>x.k==='sub');
 check('S: result queued and SENT',!!q&&q.st==='sent'&&q.pa===24&&q.pb===17,JSON.stringify(q));
 let sd=await subDoc(cm,L0.ssn,0,a);
 check('S: sub document has exactly {a,b,pa,pb,uid,t,gi}',sd.exists&&JSON.stringify(Object.keys(sd.data).sort())==='["a","b","gi","pa","pb","t","uid"]'&&sd.data.a===a&&sd.data.b===b&&sd.data.pa===24&&sd.data.pb===17&&sd.data.uid===f1.uid&&sd.data.gi===0,JSON.stringify(sd.data));
 f1.pp.renderHub();check('S: hub says YOUR RESULT 24-17 IS SENT and PLAY AGAIN',/Won 24-17/.test(T(f1))&&/PLAY AGAIN/i.test(T(f1)),T(f1).slice(0,400));
 check('S: the league record is untouched by my own game (no result in the league yet)',S1().std.res.length===0&&S1().week===0);
 /* ---- corrected resend (same key, update), credits not given twice ---- */
 r=await play(f1,28,17);await f1.pp.lnFlush();
 sd=await subDoc(cm,L0.ssn,0,a);
 check('S: a corrected result replaces the first (same key, update)',sd.data.pa===28&&S1().lnk.queue.filter(x=>x.k==='sub').length===1);
 check('S: credits for one week are given once',r.earned===0&&S1().credits===3+4,[r.earned,S1().credits]);
 /* ---- conflict: f2 plays the same game and sends another score ---- */
 await play(f2,10,31);await f2.pp.lnFlush();
 let err=null;try{await cm.adv('sim')}catch(e){err=e}
 check('S: different scores for one game: the advance refuses (conflict)',!!err&&/different scores/i.test(err.message),err&&err.message);
 const advd=await cm.adv('sim',{0:a});   /* the commissioner picks the sub of team a */
 check('S: the commissioner chose f1: advanced',advd.kind==='advanced');
 await f1.pp.lnPull();await f2.pp.lnPull();await f3.pp.lnPull();
 check('S: all three copies equal the commissioner\'s league',f1.json()===await cm.buildJson()&&f2.json()===await cm.buildJson()&&f3.json()===await cm.buildJson());
 check('S: the chosen result stands for f1 (28-17), no note',S1().last.indexOf('28-17')>=0&&!S1().lnk.note,S1().last+' | '+S1().lnk.note);
 check('S: f2 sees the REAL score and THE COMMISSIONER\'S RESULT STANDS',/RESULT STANDS/i.test(S2().lnk.note)&&/17-28|WAS 17-28/.test(S2().lnk.note)&&S2().last.indexOf('17-28')>=0,S2().lnk.note+' | '+S2().last);
 f2.pp.renderHub();check('S: the note is on the hub',/RESULT STANDS/i.test(T(f2)));
 check('S: the queue is clean after the advance',S1().lnk.queue.length===0&&S2().lnk.queue.length===0);
 /* ---- f3 did not play: the commissioner simmed the missing game; f3 gets a SIM result with no queue ---- */
 check('S: f3 never played: simmed by the advance, queue empty',S3().lnk.queue.length===0&&S3().week===1);

 /* ---- SIM mark ---- */
 let L1=await cm.build(),n1=cm.C.STD.nextGames(L1),gi3=n1.pairs.findIndex(p=>p.includes(c));
 await cm.simMark(1,gi3,true);
 await f3.pp.lnPull({force:true});
 f3.pp.renderHub();
 check('S: SIM mark: SIMMED BY COMMISSIONER, NO NEED TO PLAY shows',/The computer plays this game/.test(T(f3)),T(f3).slice(0,500));
 check('S: SIM mark: label PLAY FOR FUN',/PLAY FOR FUN/i.test(T(f3)));
 const cr3=S3().credits;r=await play(f3,40,3);
 await f3.pp.lnFlush();
 check('S: a game for fun: nothing queued, no credits, nothing in the cloud',S3().lnk.queue.length===0&&S3().credits===cr3&&!(await subDoc(cm,L1.ssn,1,c)).exists,JSON.stringify(S3().lnk.queue));
 check('S: ...and it says it does not count',/FOR FUN/i.test(S3().lnk.note));
 /* the SIM mark arrives AFTER a result was queued offline: not sent, shown */
 f1.net=false;await f1.pp.lnPull();
 await play(f1,14,10);
 const gi1=n1.pairs.findIndex(p=>p.includes(a));
 f1.net=true;await cm.simMark(1,gi1,true);
 await f1.pp.lnFlush({retry:true});
 const q1=S1().lnk.queue.find(x=>x.k==='sub');
 check('S: SIM mark that came after the result: the result is not sent and is marked',!!q1&&q1.st==='void'&&/SIMMED/i.test(q1.e)&&!(await subDoc(cm,L1.ssn,1,a)).exists,JSON.stringify(q1));
 /* ---- void: the commissioner removes a sent result ---- */
 await cm.simMark(1,gi1,false);await f1.pp.lnPull({force:true});
 r=await play(f1,20,13);await f1.pp.lnFlush();
 check('S: result sent for week 2',(await subDoc(cm,L1.ssn,1,a)).exists);
 await cm.C.voidSub(cm.ad,cm.lg,L1.ssn,1,a);
 await f1.pp.lnPull();
 const qv=S1().lnk.queue.find(x=>x.k==='sub');
 check('S: void: the friend sees THE COMMISSIONER REMOVED YOUR RESULT',!!qv&&qv.st==='void'&&/REMOVED/i.test(qv.e),JSON.stringify(qv));
 f1.pp.renderHub();check('S: void: label back to PLAY GAME',/PLAY GAME/i.test(T(f1)));
 r=await play(f1,20,13);await f1.pp.lnFlush();
 check('S: void: playing again sends a new result',(await subDoc(cm,L1.ssn,1,a)).exists&&S1().lnk.queue[0].st==='sent');

 /* ---- offline queue ---- */
 f2.net=false;await play(f2,13,20);
 let q2=S2().lnk.queue.find(x=>x.k==='sub');
 check('S: offline: the result waits (WAITING TO SEND), nothing lost',!!q2&&q2.st==='wait'&&!(await subDoc(cm,L1.ssn,1,b)).exists,JSON.stringify(q2));
 f2.pp.renderHub();check('S: offline: FRIENDS says being sent',/being sent/i.test(T(f2)));
 await f2.pp.lnFlush();
 check('S: offline flush stays in the queue',S2().lnk.queue.find(x=>x.k==='sub').st==='wait');
 f2.pp.saveNow();
 f2.net=true;f2.env.w.dispatchEvent(new f2.env.w.Event('online'));
 for(let i=0;i<40&&S2().lnk.queue.find(x=>x.k==='sub'&&x.st!=='sent');i++)await sleep(25);
 q2=S2().lnk.queue.find(x=>x.k==='sub');
 check('S: back online: the queue is sent by itself',!!q2&&q2.st==='sent'&&(await subDoc(cm,L1.ssn,1,b)).exists,JSON.stringify(q2));

 /* ---- refused write: never dropped, FAILED + retry ---- */
 const okSet=f3.ad.set;let refuse=true;
 f3.ad.set=(p,d)=>refuse&&/\/subs\//.test(p)?Promise.reject(Object.assign(new Error('Missing or insufficient permissions.'),{code:'permission-denied'})):okSet(p,d);
 await cm.simMark(1,gi3,false);await f3.pp.lnPull({force:true});
 await play(f3,21,20);await f3.pp.lnFlush();
 let q3=S3().lnk.queue.find(x=>x.k==='sub');
 check('S: refused write: FAILED, kept in the queue with the reason',!!q3&&q3.st==='fail'&&q3.e.length>5,JSON.stringify(q3));
 f3.pp.renderHub();check('S: FAILED shows with a retry button',T(f3).includes('TRY AGAIN')&&/Your result was not sent/.test(T(f3)));
 await f3.pp.lnFlush();check('S: an automatic send does not hammer a refused result',S3().lnk.queue.find(x=>x.k==='sub').st==='fail');
 refuse=false;f3.pp.MLG.toFriends();f3.env.w.document.querySelector('#stand [data-ln="retry"]').click();
 for(let i=0;i<40&&S3().lnk.queue.find(x=>x.k==='sub'&&x.st!=='sent');i++)await sleep(25);
 check('S: retry after the cause is gone: SENT',S3().lnk.queue.find(x=>x.k==='sub').st==='sent'&&(await subDoc(cm,L1.ssn,1,c)).exists);
 f3.ad.set=okSet;

 /* ---- PLAY with a stale hub: the league moved on, PLAY pulls first and does not start the old game ---- */
 await advAuto(cm);
 const wkBefore=S1().week;f1.pp.renderHub();
 await f1.pp.lnPlayGo();
 check('S: PLAY after the commissioner moved on: pulled, no game started',S1().week===wkBefore+1&&f1.pp.UI.scr==='hub',[S1().week,wkBefore,f1.pp.UI.scr]);
 await f1.pp.lnPlayGo();
 check('S: the second press starts the game for the new week',!!f1.pp.G());
 f1.pp.renderHub();

 /* ---- upgrades: friend's own chunk, up lines, AUDIT ---- */
 await f1.pp.lnPull();const U=f1.S(),cr1=U.credits;
 const key='rb',cost=f1.pp.upCost(U.r[key]);
 const okb=f1.pp.stdBuy('up',key,cost);
 check('S: upgrade bought locally, credits taken',okb===true&&U.credits===cr1-cost,[okb,U.credits,cr1]);
 const qu=U.lnk.queue.find(x=>x.k==='up');
 check('S: queued as an up item with an `up` line {s,w,id,k,from,to}',!!qu&&qu.lines.length===1&&JSON.stringify(Object.keys(qu.lines[0]))==='["s","w","id","k","from","to"]'&&qu.lines[0].to>qu.lines[0].from,JSON.stringify(qu));
 await f1.pp.lnFlush();
 let ch=(await cm.ad.get(cm.C.PATH.team(cm.lg,a))).data;
 check('S: the chunk has the up line, the new rating and my credits',Array.isArray(ch.up)&&ch.up.length===1&&ch.up[0].id===qu.lines[0].id&&ch.cr===U.credits,JSON.stringify(ch.up));
 check('S: queue empty after the push',!U.lnk.queue.some(x=>x.k==='up'));
 let au=await cm.audit(a);
 check('S: HQ AUDIT: the change is EXPLAINED',au.changes.length===1&&au.changes.every(x=>x.explained)&&au.unmatched.length===0,JSON.stringify(au.changes));
 check('S: the local league equals the commissioner\'s after the push',f1.json()===await cm.buildJson());
 /* a team-wide upgrade (11 lines), then a player upgrade */
 const c2=f1.pp.upCost(U.r.def,true);U.credits=Math.max(U.credits,c2);   /* v2.94: a unit costs double, and the test gives the credits it needs */
 if(U.credits>=c2){f1.pp.stdBuy('up','def',c2)}
 await f1.pp.lnFlush();au=await cm.audit(a);
 check('S: a unit upgrade writes one line per player who rose; AUDIT still ALL EXPLAINED',au.changes.length>=2&&au.changes.every(x=>x.explained)&&au.unmatched.length===0,au.changes.length+' '+JSON.stringify(au.changes.filter(x=>!x.explained)));

 /* ---- offline upgrade, then the chunk is changed by the commissioner under it: stale push refused ---- */
 f1.net=false;await f1.pp.lnPull();
 const cr2=U.credits,k2='ol',cost2=f1.pp.upCost(U.r[k2]);
 if(U.credits<cost2)U.credits+=cost2;     /* top up credits for the test (local only) */
 const crB=U.credits;f1.pp.stdBuy('up',k2,cost2);
 const qo=U.lnk.queue.find(x=>x.k==='up');
 await f1.pp.lnFlush();
 check('S: offline upgrade: waits in the queue, chunk not written',!!qo&&U.lnk.queue.some(x=>x.k==='up')&&(await cm.ad.get(cm.C.PATH.team(cm.lg,a))).data.up.every(e=>e.id!==qo.lines[0].id||e.k!==qo.lines[0].k||e.to!==qo.lines[0].to));
 f1.pp.renderHub();check('S: hub says UPGRADE WAITING TO SEND',/upgrade.{0,8} waiting to be sent/i.test(T(f1)));
 /* the commissioner changes the same player's rating in the cloud (HQ may edit chunks) */
 const cur=(await cm.ad.get(cm.C.PATH.team(cm.lg,a))).data,ro=cur.ro.map(p=>p.id===qo.lines[0].id?Object.assign({},p,{rt:Object.assign({},p.rt,{[qo.lines[0].k]:qo.lines[0].from-0.5})}):p);
 await cm.ad.set(cm.C.PATH.team(cm.lg,a),Object.assign({},cur,{ro:ro}));
 f1.net=true;const chunkBefore=JSON.stringify((await cm.ad.get(cm.C.PATH.team(cm.lg,a))).data);
 const credBefore=U.credits;
 await f1.pp.lnFlush({retry:true});
 const chunkAfter=JSON.stringify((await cm.ad.get(cm.C.PATH.team(cm.lg,a))).data);
 check('S: stale upgrade: the chunk is NOT overwritten',chunkBefore===chunkAfter);
 check('S: stale upgrade: dropped, credits given back, the friend is told',!U.lnk.queue.some(x=>x.k==='up')&&U.credits===credBefore+cost2&&/COULD NOT BE KEPT/i.test(U.lnk.note),[U.credits,credBefore,cost2,U.lnk.note]);
 check('S: stale upgrade: local roster = the cloud\'s again',f1.json()===await cm.buildJson());

 /* ---- the season ends while an upgrade is unsent: discarded, refunded, nothing written ---- */
 f2.net=true;let guard=0;
 for(;;){const L=await cm.build(),n=cm.C.STD.nextGames(L);if(n.kind==='done'||guard++>30)break;await advAuto(cm)}
 f2.net=false;await f2.pp.lnPull();   /* offline: f2 still shows an old week */
 const U2=f2.S();U2.credits+=20;const cr2b=U2.credits;f2.pp.stdBuy('up','rb',f2.pp.upCost(U2.r.rb));
 const costU=cr2b-U2.credits;
 f2.net=true;
 await cm.off();
 const chunkOff=JSON.stringify((await cm.ad.get(cm.C.PATH.team(cm.lg,b))).data);
 await f2.pp.lnFlush({retry:true});
 check('S: offseason while an upgrade was unsent: the chunk of the new season was not touched',JSON.stringify((await cm.ad.get(cm.C.PATH.team(cm.lg,b))).data)===chunkOff);
 check('S: ...the upgrade was discarded, the credits came back (+3 for the new season), the friend is told',!U2.lnk.queue.some(x=>x.k==='up')&&U2.credits===cr2b+3&&/NEW SEASON/i.test(U2.lnk.note)&&/DISCARDED/i.test(U2.lnk.note),[U2.credits,cr2b,U2.lnk.note]);
 check('S: ...and the friend is in season 2 with the commissioner\'s league',U2.season===2&&f2.json()===await cm.buildJson(),U2.season);
 check('S: AUDIT of the new season: nothing to explain',(await cm.audit(b)).changes.length===0);
 for(const f of[f1,f2,f3])try{f.env.w.close()}catch(e){}
}

/* ============================ one full season for one seed ============================ */
async function oneSeed(seed){
 const rnd=rngOf(seed*7919+13),world=await H.newWorld(),cm=await H.commissioner(world,'SEED '+seed,1000+seed);
 const ix=idxs(seed),frs=[];
 for(let i=0;i<3;i++){const f=await H.friend(world,'f'+i);await f.join(cm.code,ix[i],'FR'+i);frs.push(f)}
 const bad=[],note=m=>{if(bad.length<6)bad.push(m)};
 const real={played:0,subs:0,ups:0,skipped:0,po:0,out:0};
 let weeks=0,g=0;
 const season=async(label,maxW)=>{
  for(let step=0;step<maxW+4;step++){
   const L=await cm.build(),n=cm.C.STD.nextGames(L);if(n.kind==='done')return true;
   const wkNo=n.kind==='reg'?n.week:100+n.round;
   for(const f of frs){
    await f.pp.lnPull();const S=f.S(),c=f.pp.lnCur(S);
    if(!c){real.out++;if(n.kind==='po'&&!n.pairs.some(p=>p.includes(S.stm))){/* out of the playoffs: only watches */
      f.pp.renderHub();if(/PLAY GAME|PLAY AGAIN/.test(T(f)))note(label+' out of the playoffs but PLAY is offered')}continue}
    if(n.kind==='po')real.po++;
    if(rnd()<.12){real.skipped++;continue}                       /* a friend who does not play this week: the commissioner sims the game */
    const po=n.kind==='po';let mp=Math.floor(rnd()*38),op=Math.floor(rnd()*38);if(po&&mp===op)mp++;
    const r=await play(f,mp,op);if(!r.ok){note(label+' wk'+wkNo+' '+r.why);continue}
    real.played++;
    if(rnd()<.45){const ks=['rb','ol','def'],k=ks[Math.floor(rnd()*3)],cost=f.pp.upCost(S.r[k]);if(S.credits>=cost&&f.pp.stdCanUp('up',k)&&f.pp.stdBuy('up',k,cost))real.ups++}
    if(rnd()<.25){const ks=['qb.arm','qb.acc','wr.0.spd','wr.1.cat'],k=ks[Math.floor(rnd()*4)],t=k.split('.').reduce((a,x)=>a[x],S.ro),cost=f.pp.upCost(t);if(S.credits>=cost&&t<10&&f.pp.stdCanUp('ru',k)&&f.pp.stdBuy('ru',k,cost))real.ups++}
   }
   await flush(frs);
   for(const f of frs){const q=f.S().lnk.queue;if(q.some(x=>x.st==='wait'||x.st==='fail'||x.k==='up'))note(label+' wk'+wkNo+' queue not empty after a send: '+JSON.stringify(q).slice(0,160))}
   /* what is in the cloud for this week: one correct sub per played game */
   for(const f of frs){const q=f.S().lnk.queue.find(x=>x.k==='sub'&&x.w===wkNo);if(q){const d=await subDoc(cm,L.ssn,wkNo,f.S().stm);
     if(!d.exists||d.data.pa!==q.pa||d.data.pb!==q.pb||d.data.a!==f.S().stm||d.data.uid!==f.uid)note(label+' wk'+wkNo+' cloud sub wrong');else real.subs++}}
   if(wkNo<100){}
   let adv;try{adv=await advAuto(cm)}catch(e){note(label+' wk'+wkNo+' advance refused: '+e.message);return false}
   weeks++;
   for(const f of frs){await f.pp.lnPull();}
   const cj=await cm.buildJson();
   for(const f of frs)if(f.json()!==cj)note(label+' wk'+wkNo+' '+f.label+' copy differs from the commissioner\'s');
   /* a played game's real result: mine, or the commissioner's */
   for(const f of frs){const S=f.S();if(S.lnk.queue.some(x=>x.k==='sub'))note(label+' wk'+wkNo+' sub still queued after the advance')}
  }
  return false};
 const done1=await season('s1',20);
 const phs=frs.map(f=>f.S().over);
 if(!done1)note('season 1 did not finish');
 for(let i=0;i<3;i++){const au=await cm.audit(ix[i]);if(au.changes.some(c=>!c.explained)||au.unmatched.length)note('AUDIT of '+frs[i].label+' not all explained: '+JSON.stringify(au.changes.filter(c=>!c.explained)).slice(0,200))}
 const upsCloud=[];for(let i=0;i<3;i++){const au=await cm.audit(ix[i]);upsCloud.push(au.entries.length)}
 /* the season over: friends wait, the commissioner runs the offseason */
 for(const f of frs){f.pp.renderHub();if(!/WAITING FOR THE COMMISSIONER|MISSED THE PLAYOFFS|PLAYOFF RUN IS OVER|YOU WON/i.test(T(f)))note('season over hub of '+f.label+' not the waiting screen: '+T(f).slice(0,120))}
 const off=await cm.off();
 for(const f of frs){await f.pp.lnPull();if(f.S().season!==2||f.json()!==await cm.buildJson())note(f.label+' did not follow the offseason')}
 for(let i=0;i<3;i++){const au=await cm.audit(ix[i]);if(au.entries.length||au.changes.length)note('after the offseason the audit still shows changes for '+i)}
 const done2=await season('s2',5);   /* a few weeks of season 2 with upgrades again, then audit */
 for(let i=0;i<3;i++){const au=await cm.audit(ix[i]);if(au.changes.some(c=>!c.explained)||au.unmatched.length)note('s2 AUDIT of '+frs[i].label+' not all explained')}
 const cj2=await cm.buildJson();for(const f of frs)if(f.json()!==cj2)note('end: '+f.label+' differs');
 for(const f of frs)try{f.env.w.close()}catch(e){}
 return{seed:seed,bad:bad,real:real,weeks:weeks,ups:upsCloud,champ:phs.join('/')}}

(async()=>{
 await scenarios();
 for(let seed=1;seed<=SEEDS;seed++){
  const t0=Date.now(),r=await oneSeed(seed);
  check('seed '+seed+': full season + playoffs + offseason + season 2, three friends, every copy = the commissioner\'s ('+r.real.played+' games sent, '+r.real.ups+' upgrades, audits '+r.ups.join('/')+')',r.bad.length===0,r.bad.join(' || '));
  if(process.env.VERBOSE)console.log('   ',JSON.stringify(r.real),(Date.now()-t0)+' ms',r.champ)}
 process.exit(summary('lk3')?0:1)})().catch(e=>{console.error('CRASH',e&&e.stack||e);process.exit(2)});
