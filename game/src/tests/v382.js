/* v3.82 (Dec 11, 2026): MOVE A PLAYED LEAGUE TO MY ACCOUNT (lg-cloud 1.7) and the saving version. The game's screens before and after a move, a refused write
   halfway, the blocked cases, an old version refused. HQ's fake Firestore with the 'college' rules (the live feature set, as mv17). Run: NODE_PATH=/tmp/nm/node_modules node v382.js */
const H=require('./lk/lkh.js'),{check,summary,GOOGLE_A}=H;
const txt=e=>e?e.textContent.replace(/\s+/g,' ').trim():'';
(async()=>{
 const world=await H.newWorld();world.store.rules='college';
 const env=H.make({}),pp=env.pp,D=env.w.document,sdk=world.F.makeSdk(world.store,{google:GOOGLE_A});sdk.setGoogleUser(GOOGLE_A);await sdk.F.signInWithPopup();
 const app=sdk.A.initializeApp({},'A'),db=sdk.X.getFirestore(app),raw=pp.LNC.makeSdkAdapter(sdk.X,db),uid=sdk.currentUser().uid;
 let failAt=0,batches=0;const ad=Object.assign({},raw,{batch:async ops=>{batches++;if(failAt&&batches===failAt)throw{code:'unavailable',message:'test: the connection dropped'};return raw.batch(ops)}});
 pp.LN.test={ad,uid,email:GOOGLE_A.email};
 check('0: the game stamps its version on league writes ('+pp.LNC.ENV.av+')',(/^\d+\.\d\d$/.test(pp.LNC.ENV.av)&&parseFloat(pp.LNC.ENV.av)>=3.82)   /* v5.37 (#310): any version from 3.82 on (the old pin stopped at 4.99) */);
 const S=()=>pp.S();
 const newLeague=(nm,pl)=>{pp.HOME.qk=false;pp.HOME.lk='8';pp.HOME.pl=pl||'STD';pp.HOME.sv=false;pp.openMenu();pp.HOME.tab='new';pp.renderHome();pp.HOME.nm=nm;pp.hmStart();if(S().std)S().kp='all'};
 const simWeeks=n=>{for(let i=0;i<n&&S().phase==='reg';i++)pp.lgSimMine()};
 const simSeason=()=>{let g=0;while(!S().over&&g++<60)pp.lgSimMine()};
 const screens=()=>{const o={};pp.show('hub');pp.renderHub();{const n=D.getElementById('bknag');if(n)n.remove()}{const h=txt(D.getElementById('hub'));o.hub=[(h.match(/Week \d+ of \d+ · [a-z]+ · [a-z ]+/)||[''])[0],(h.match(/Record \d+-\d+(-\d+)?/)||[''])[0],(h.match(/\d+(st|nd|rd|th) in \w+/)||[''])[0],(h.match(/Last: [^)]*\)/)||[''])[0]].join(' | ')}
  try{pp.lgOpenStand();o.stand=txt(D.getElementById('stand')).replace(/Linked league - last synced [0-9:]+ ?SYNC NOW/,'')}catch(e){o.stand='ERR '+e.message}
  try{pp.openRoster();o.ros=txt(D.getElementById('ros'))}catch(e){o.ros='ERR '+e.message}
  o.sched=JSON.stringify(S().std.sch);o.res=JSON.stringify(S().std.res);o.hist=JSON.stringify(S().std.hist);o.rec=[S().w,S().l,S().t,S().credits,S().week,S().std.ssn].join('/');
  pp.show('hub');return o};
 /* ----- a Standard league at season 2 week 4 ----- */
 newLeague('VALLEY IBEX');const id0=S().id;simSeason();
 check('1a: season 1 played to its end ('+S().over+')',!!S().over);
 try{pp.stdNewSeason()}catch(e){}if(S().std.ssn<2){try{pp.lgSeasonEnd();pp.stdNewSeason()}catch(e){}}
 simWeeks(4);
 check('1b: season 2, 4 weeks played ('+S().std.ssn+', week '+S().week+')',S().std.ssn===2&&S().week===4);
 check('2: it can go to the account at season 2 week 4',pp.acCanMove(S())&&!pp.acMoveWhy(S()));
 const line=pp.acMoveLine(S());check('3: the question names the league, season, week and record',/^Move [A-Z0-9 ]+ to your account\? It will sync to your other devices\. Season 2, week 5, \d+-\d+/.test(line),line);
 /* the online copy that was kept before: it stops and says where the league went */
 pp.cgPut(id0,pp.cgMake(),Date.now());
 const before=screens();
 /* a refused write halfway (the second batch: the weeks) */
 failAt=2;batches=0;const r0=await pp.acMoveToAccount();failAt=0;
 const idx0=pp.rdIdx();
 check('4a: a refused write halfway: nothing moved, the message is the MOVE_FAIL text',!r0&&!S().lnk&&S().id===id0&&pp.HS.acMsg===pp.LNC.MOVE_FAIL,pp.HS.acMsg);
 check('4b: the phone league is unchanged and nothing is in MY LEAGUES from the account',JSON.stringify(screens())===JSON.stringify(before)&&!idx0.some(x=>x.lk)&&idx0.some(x=>x.id===id0));
 /* the real move */
 const s=await pp.acMoveToAccount();
 check('5: moved: an account league with a code',!!s&&!!S().lnk&&!!S().lnk.code&&S().lnk.acct===1&&!pp.rdIdx().some(x=>x.id===id0),JSON.stringify(pp.HS.acMsg));
 const after=screens();
 check('6a: the hub card parts were read ('+before.hub+')',/Week \d+ of \d+/.test(before.hub)&&/Record /.test(before.hub));
 for(const k of['hub','stand','ros','sched','res','hist','rec'])check('6: '+k+' reads the same after the move',before[k]===after[k],(()=>{const a=before[k],b=after[k];let i=0;while(i<a.length&&a[i]===b[i])i++;return a.slice(Math.max(0,i-60),i+80)+' || '+b.slice(Math.max(0,i-60),i+80)})());
 /* a second device reads the same league */
 {const m=(await raw.get(pp.LNC.PATH.meta(S().lnk.lg))).data,parts=await pp.LNC.readParts(raw,S().lnk.lg,m,null),L=pp.LNC.buildLeague(m,parts.teamDocs,parts.weeks,parts.hist);
  check('7: a second device builds the same league from the cloud',JSON.stringify(pp.LNC.moveView(L))===JSON.stringify(pp.LNC.moveView(S().std)));
  check('7b: the league document carries the saving version ('+(m.opts&&m.opts.av)+') and is live',m.opts&&m.opts.av===pp.LNC.ENV.av&&!m.opts.mv)}
 {const e=pp.cgGet(id0);check('8: the old online copy stopped and says where the league went',!!e&&e.moved===S().lnk.code&&!e.w,JSON.stringify(e));
  pp.cgOpen('list');check('8b: SAVES AND CODES: "This league moved to your account (code ...)."',/This league moved to your account \(code \d{5}\)/.test(txt(D.getElementById('cg'))));pp.cgClose&&pp.cgClose()}
 /* an old version is refused */
 {const av=pp.LNC.ENV.av;pp.LNC.ENV.av='3.70';const r=await pp.lnFlush({force:true});pp.LNC.ENV.av=av;
  check('9: an older game does not send: "saved by a newer version" ('+(r&&r.kind)+')',r&&r.kind==='newer'&&/NEWER VERSION/i.test(r.text||''),JSON.stringify(r))}
 /* ----- blocked cases ----- */
 newLeague('FULL LEAGUE','FULL');simSeason();try{pp.stdEndRegular()}catch(e){}try{pp.stdSimRestPo()}catch(e){}
 if(S().std.dp==='full'&&S().std.ph==='reg'){try{pp.xoStart()}catch(e){}}
 try{pp.stdNewSeason()}catch(e){}const why=pp.acMoveWhy(S());check('10: a Full league in its offseason says why ('+why+')',/^Finish the offseason first \(/.test(why)&&!pp.acCanMove(S()));
 newLeague('GAME ON');pp.startGame();const why2=pp.acMoveWhy(S());check('11: during a game: "Finish or leave the game first."',why2==='Finish or leave the game first.',why2);
 try{pp.G().mode='over'}catch(e){}
 /* ----- a Full league during its season (40-man rosters) ----- */
 newLeague('FULL TWO','FULL');const idF=S().id;simWeeks(4);
 const bF=screens();const sF=await pp.acMoveToAccount();const aF=screens();
 check('12: a Full league at week 4 moves and reads the same (roster, standings, schedule, scores)',!!sF&&!pp.rdIdx().some(x=>x.id===idF)&&['stand','ros','sched','res','rec'].every(k=>bF[k]===aF[k]),['stand','ros','sched','res','rec'].filter(k=>bF[k]!==aF[k]).join(','));
 /* the hub offer when signed in */
 newLeague('ASK ME');simWeeks(1);pp.show('hub');pp.renderHub();pp.bkNag();const nag=D.getElementById('bknag');
 check('13: the hub offer reads MOVE TO MY ACCOUNT when signed in',!!nag&&/Move it to your account\?/.test(txt(nag))&&/MOVE TO MY ACCOUNT/.test(txt(nag)),txt(nag));
 summary('v382')||process.exit(1);process.exit(0)})().catch(e=>{console.log('CRASH',e&&e.stack||e);process.exit(1)});
