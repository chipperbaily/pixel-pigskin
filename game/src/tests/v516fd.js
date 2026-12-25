/* v5.16 (#248) RANKED v2 FRIENDS, against the in-memory cloud with a JS copy of the friends rules (tests/fd/fdstore.js): sign-in needed, "coming soon"
   when the rules refuse, nickname and code, request, accept, both lists sorted by rating, the HOME dot, invite (popup, HOME card, JOIN fills the room code),
   invite expiry, rating sync (more games wins; the rules refuse +60, g +2, placement 400), ranked results queued for gameStats, remove, delete my account.
   usage: node v516fd.js [index.html] */
const path=require('path'),make=require('./glenv.js'),FS=require('./fd/fdstore.js');
let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
const W=ms=>new Promise(r=>setTimeout(r,ms));
const IDX=process.argv[2]||'/home/claude/pp/index.html';
const st=FS.createStore();
function game(uid,email,ranked){const g=make({index:IDX,fresh:true,pre:w=>{w.__TITLE=1;w.__RKQTEST=1;if(ranked)w.localStorage.setItem('pixelPigskin.ranked',JSON.stringify(ranked))}});
 g.uid=uid;g.ready=W(5).then(()=>{if(uid)g.pp.LN.test={ad:FS.adapter(st,uid),uid,email}});return g}
async function gm(...a){const g=game(...a);await g.ready;return g}
const cd=c=>new RegExp(String(c).slice(0,3)+'\\s?'+String(c).slice(3));   /* v5.20 (#271): the code shows as 263 451 */
const txt=(g,id)=>{const e=g.$(id);return e?e.textContent:''};
const on=(g,id)=>{const e=g.$(id);return!!(e&&e.classList.contains('on'))};
async function settle(g){for(let i=0;i<100;i++){await W(10);if(!g.pp.FD.busy)break}await W(20)}
const clickFd=(g,a,u)=>{const b=[...g.w.document.querySelectorAll('[data-fd="'+a+'"]')].find(x=>!u||x.dataset.u===u);if(b)b.click();return!!b};
(async()=>{
 /* 1. not signed in */
 const N=game(null,null);await W(5);if(N.errs.length)console.log('ERRS',N.errs.slice(0,3));await N.pp.fdOpen();await settle(N);
 ok(on(N,'fd')&&/GOOGLE SIGN-IN/i.test(txt(N,'fd')),'not signed in: FRIENDS says friends need a Google sign-in, with SIGN IN WITH GOOGLE');
 const a0=N.pp.rkApply(14,7,'game');ok(a0&&a0.pl&&N.pp.rkLoad().g===1,'not signed in: a ranked result still counts on the phone (placed '+a0.r1+', 1 game)');
 /* 2. the rules not published: every read refused */
 const P=await gm('uidPPPPPPPPPPPPPPPP9','p@example.com');P.pp.LN.test.ad=Object.assign({},P.pp.LN.test.ad,{get:async()=>{throw Object.assign(new Error('x'),{code:'permission-denied'})}});
 await P.pp.fdOpen();await settle(P);ok(/FRIENDS ARE COMING SOON/i.test(txt(P,'fd')),'rules not published: FRIENDS ARE COMING SOON');
 /* 3. A: signed in, a phone rating of 437 after 3 games; picks a nickname */
 const A=await gm('uidAliceAAAAAAAAAAAA1','alice@example.com',{v:1,r:437,hist:[{me:21,op:7},{me:14,op:10},{me:7,op:3}]});
 const sent=[];A.pp.FD_IO.send=async(id,doc)=>{sent.push(doc)};
 await A.pp.fdOpen();await settle(A);ok(/PICK A NICKNAME/i.test(txt(A,'fd')),'first time: PICK A NICKNAME');
 A.$('fdnk').value='fu ck';clickFd(A,'nk');await settle(A);ok(/another nickname/i.test(txt(A,'fd')),'a blocked word is refused');
 A.$('fdnk').value='  chip  ';clickFd(A,'nk');await settle(A);
 const pa=st.docs.get('profiles/'+A.uid);ok(pa&&pa.nick==='CHIP'&&pa.r===437&&pa.g===3&&/^[1-9][0-9]{5}$/.test(pa.code),'profile made from the phone: CHIP, 437, 3 games, code '+(pa&&pa.code));
 ok(st.docs.get('friendCodes/'+pa.code).u===A.uid,'the friend code points at A');
 ok(/CHIP/.test(txt(A,'fd'))&&cd(pa.code).test(txt(A,'fd'))&&/YOUR FRIEND CODE/i.test(txt(A,'fd')),'the FRIENDS screen shows nickname and the code (no friends yet: the empty state)');   /* v5.20: the code shows as 263 451; one player = no friends yet, so no leaderboard */
 /* 4. B: no rating yet, nickname BOB, adds A by code */
 const B=await gm('uidBobBBBBBBBBBBBBBB2','bob@example.com');await B.pp.fdOpen();await settle(B);B.$('fdnk').value='Bob';clickFd(B,'nk');await settle(B);
 const pb=st.docs.get('profiles/'+B.uid);ok(pb&&pb.r===0&&pb.g===0,'B before placement: r 0, g 0');
 B.$('fdin').value=pa.code;clickFd(B,'add');await settle(B);ok(/SEND A FRIEND REQUEST TO\s*CHIP/i.test(txt(B,'fd')),'ADD FRIEND by code shows the nickname first');
 B.$('fdin')&&0;await B.pp.fdAddLook('999998');ok(/No player/.test(B.pp.FD.msg),'a code nobody has: "No player has that code."');
 await B.pp.fdAddLook(pa.code);clickFd(B,'send');await settle(B);ok(st.docs.has('friendReqs/'+B.uid+'_'+A.uid)&&/WAITING FOR\s*CHIP/i.test(txt(B,'fd')),'request sent; B sees WAITING FOR CHIP');
 ok(!FS.allow(st,'uidCarlCCCCCCCCCCCCC3','get','profiles/'+A.uid,null,pa),'a stranger cannot read A');
 /* 5. A: the dot on HOME, then ACCEPT */
 await A.pp.fdPoll();ok(/fddot/.test(A.pp.fdHomeBtn()),'HOME: FRIENDS has a dot for the request');
 A.w.document.querySelector('[data-fd="home"]').click();await W(20);ok(!!A.w.document.querySelector('#ttl .hsrkw .hsfd'),'HOME shows FRIENDS beside RANKED');
 await A.pp.fdOpen();await settle(A);ok(/REQUESTS/i.test(txt(A,'fd'))&&/BOB/.test(txt(A,'fd')),'A sees the request from BOB');
 clickFd(A,'acc',B.uid);await settle(A);
 ok(st.docs.has('friends/'+A.uid+'/list/'+B.uid)&&st.docs.has('friends/'+B.uid+'/list/'+A.uid)&&!st.docs.has('friendReqs/'+B.uid+'_'+A.uid),'ACCEPT: both sides, the request gone');
 const la=A.pp.FD.list.map(r=>r.nick).join(',');await B.pp.fdOpen();await settle(B);const lb=B.pp.FD.list.map(r=>r.nick).join(',');
 ok(la==='CHIP,BOB'&&lb==='CHIP,BOB','both lists show each other, sorted by rating ('+la+' / '+lb+')');
 ok(/1\s*.*CHIP[\s\S]*GOLD\W*437/i.test(txt(B,'fd'))&&/FRIENDS\s*WORLD/.test(txt(B,'fd'))&&!!B.w.document.querySelector('#fd .fdme')&&/Not placed yet/i.test(txt(B,'fd')),'the list: rank number, badge, nickname, rank and rating; me highlighted');
 /* 6. invite: B plays A */
 B.pp.FD_IO.create=async()=>{Object.assign(B.pp.OL,{on:true,seat:'h',code:'54321'})};
 clickFd(B,'play',A.uid);for(let i=0;i<50&&!st.docs.has('invites/'+B.uid+'_'+A.uid);i++)await W(10);
 const iv=st.docs.get('invites/'+B.uid+'_'+A.uid);ok(iv&&iv.room==='54321'&&iv.n==='BOB'&&iv.expires.toMillis()-Date.now()>9*60e3,'PLAY: a room and an invite for 10 minutes');B.pp.OL.on=false;
 A.pp.FD.seen={};await A.pp.fdPoll();await W(20);ok(on(A,'fdi')&&/BOB WANTS TO PLAY/i.test(txt(A,'fdi')),'A (on a menu screen) gets the popup: BOB WANTS TO PLAY');
 ok(/BOB wants to play/.test(A.pp.fdHomeCard())&&/data-fd="join"/.test(A.pp.fdHomeCard()),'and the HOME card while it lasts');
 let pv=null;A.pp.FD_IO.preview=async()=>{pv=A.$('olin')&&A.$('olin').value};
 A.w.document.querySelector('#fdi [data-fd="join"]').click();for(let i=0;i<50&&pv==null;i++)await W(10);
 ok(String(pv).replace(/\D/g,'')==='54321'&&!st.docs.has('invites/'+B.uid+'_'+A.uid),'JOIN: the room code is filled in and the join starts, the invite is gone ('+pv+')');
 /* popup never over a game */
 await B.pp.fdOpen();await settle(B);B.pp.FD_IO.create=async()=>{Object.assign(B.pp.OL,{on:true,seat:'h',code:'60606'})};await B.pp.fdInvite(A.uid);B.pp.OL.on=false;
 A.pp.OL.on=true;A.pp.FD.seen={};try{A.pp.scrOvHide('fdi')}catch(e){}await A.pp.fdPoll();await W(20);ok(!on(A,'fdi'),'no popup during an online game');A.pp.OL.on=false;
 /* expiry */
 st.docs.set('invites/'+B.uid+'_'+A.uid,Object.assign({},st.docs.get('invites/'+B.uid+'_'+A.uid),{expires:{toMillis:()=>Date.now()-1000}}));A.pp.FD.invs=[];A.pp.fdCacheSet({iv:[]});
 await A.pp.fdPoll();ok(A.pp.FD.invs.length===0&&!/wants to play/.test(A.pp.fdHomeCard()),'an expired invite shows nowhere');
 /* 7. rating sync */
 const r0=A.pp.rkLoad().r;A.pp.rkApply(21,14,'game');await W(150);const p2=st.docs.get('profiles/'+A.uid);
 ok(p2.g===4&&p2.r===A.pp.rkLoad().r&&p2.r!==r0,'a ranked game: the account gets g + 1 and the new rating ('+r0+' -> '+p2.r+')');
 st.docs.set('profiles/'+A.uid,Object.assign({},p2,{g:10,r:600}));await A.pp.fdSync();ok(A.pp.rkLoad().r===600&&A.pp.rkLoad().g===10,'the cloud has more games: the phone takes 600 / 10');
 const s2=A.pp.rkLoad();s2.g=15;s2.r=700;A.pp.rkSave();await A.pp.fdSync();const p3=st.docs.get('profiles/'+A.uid);ok(p3.g===15&&p3.r===700&&p3.nick==='CHIP'&&p3.code===pa.code,'the phone has more games (signed out): the account is written again, 700 / 15');
 const old=st.docs.get('profiles/'+A.uid),t=Date.now();
 ok(!FS.allow(st,A.uid,'update','profiles/'+A.uid,Object.assign({},old,{r:old.r+60,g:old.g+1,t}),old),'rules: +60 refused');
 ok(!FS.allow(st,A.uid,'update','profiles/'+A.uid,Object.assign({},old,{r:old.r+10,g:old.g+2,t}),old),'rules: g + 2 refused');
 ok(!FS.allow(st,B.uid,'update','profiles/'+B.uid,Object.assign({},pb,{r:400,g:1,t}),pb)&&FS.allow(st,B.uid,'update','profiles/'+B.uid,Object.assign({},pb,{r:300,g:1,t}),pb),'rules: placement 400 refused, 300 allowed');
 /* 8. ranked results into the stats */
 await A.pp.rkqRun();
 const d=sent.length?JSON.parse(sent[sent.length-1].d):null;
 ok(sent.length>=1&&sent[0].s===2&&sent[0].f==='k'&&sent[0].l.length===10&&d&&d.lg.type==='ranked'&&d.rk.ranked===true&&typeof d.rk.r1==='number'&&'r0'in d.rk&&'lv'in d.rk&&d.rk.margin===7,'ranked results go to gameStats (s 2, inside d: ranked, rating before/after, level, margin) '+(d&&JSON.stringify(d.rk)));
 ok(A.pp.rkqRead().q.length===0,'the queue empties once sent');
 const ff=A.pp.rkApply(0,20,'ff');await A.pp.rkqRun();ok(JSON.parse(sent[sent.length-1].d).rk.ff===1,'a forfeit is sent too (ff 1)');
 /* v5.17 (#254): digits-only box, SHARE CODE, an old letter code swapped on the next FRIENDS, an old letter link not found */
 {await A.pp.fdOpen();await settle(A);const i=A.$('fdin');i.value='ab12c3x4';i.dispatchEvent(new A.w.Event('input',{bubbles:true}));
  ok(i.value==='1234'&&i.getAttribute('inputmode')==='numeric'&&i.maxLength===6,'the FRIEND CODE box takes digits only, numeric keypad, 6 long ('+i.value+')');
  ok(/SHARE CODE/.test(txt(A,'fd'))&&!/SHARE LINK/.test(txt(A,'fd')),'the button says SHARE CODE');
  const cur=st.docs.get('profiles/'+A.uid);st.docs.delete('friendCodes/'+cur.code);st.docs.set('friendCodes/K7M2QX',{u:A.uid,n:cur.nick});st.docs.set('profiles/'+A.uid,Object.assign({},cur,{code:'K7M2QX'}));
  await A.pp.fdOpen();await settle(A);const np=st.docs.get('profiles/'+A.uid);
  ok(/^[1-9][0-9]{5}$/.test(np.code)&&st.docs.get('friendCodes/'+np.code).u===A.uid&&!st.docs.has('friendCodes/K7M2QX')&&cd(np.code).test(txt(A,'fd')),'an old letter code becomes a 6-digit code: new code doc, profile updated, old doc gone ('+np.code+')');
  ok(st.docs.has('friends/'+A.uid+'/list/'+B.uid)&&A.pp.FD.list.some(r=>r.uid===B.uid),'friendships stay after the new code (stored by uid)');
  await B.pp.fdAddLook('K7M2QX');ok(/No player has that code/.test(B.pp.FD.msg),'an old letter code (old link) is simply not found');
  ok(!/google sign-in/.test(txt(N,'fd'))&&/Google sign-in/.test(txt(N,'fd'))&&!!N.w.document.querySelector('#fd .ac13, #fd p'),'signed out: "Google" keeps its capital');}
 /* v5.18 (#261) */
 {const C=await gm('uidCarlCCCCCCCCCCCCC3','carl@example.com');await C.pp.fdOpen();await settle(C);C.$('fdnk').value='CARL';clickFd(C,'nk');await settle(C);
  const cA=A.pp.LN.test.ad,cB=B.pp.LN.test.ad,mk=g=>({ad:g.pp.LN.test.ad,uid:g.uid});
  const calls={A:[],B:[]};for(const[g,k]of[[A,'A'],[B,'B']]){g.pp.FD_IO.preview=async c=>{calls[k].push(c)};g.pp.FD_IO.create=async()=>{calls[k].push('create')};g.pp.FD_IO.leave=async()=>{g.pp.OL.on=false};g.pp.FD_IO.roomOk=async()=>true}
  const lob=(g,code)=>Object.assign(g.pp.OL,{on:true,seat:'h',code,room:{phase:'lobby',seats:{h:{u:g.uid},g:{u:''}},teams:{}}});
  /* A1: B invites A; A taps PLAY on B: joins B's room, no second room; no #olin needed (the code is passed) */
  await B.pp.fdOpen();await settle(B);lob(B,'54321');await B.pp.fdSendInvite(mk(B),A.uid,'CHIP','54321');B.pp.OL.on=false;
  await A.pp.fdPoll();await A.pp.fdOpen();await settle(A);ok(/INVITED YOU/.test(txt(A,'fd'))&&!!A.w.document.querySelector('#fd [data-fd="join"][data-room="54321"]')&&!!A.w.document.querySelector('#fd .fdr [data-fd="nope"]'),'A1: FRIENDS shows INVITED YOU · JOIN, with a NO beside it (#270 3), on a friend who invited you');
  if(A.$('olin'))A.$('olin').remove();await A.pp.fdInvite(B.uid);ok(calls.A.join()==='54321'&&!st.docs.has('invites/'+B.uid+'_'+A.uid),'A1/B: PLAY on an inviting friend joins their room by its code (no #olin, no new room) '+calls.A);calls.A.length=0;
  /* A2: crossed invites end in one room: A invited first (older), B invites A from its own lobby; B's poll joins A's room, A stays */
  lob(A,'11111');await A.pp.fdSendInvite(mk(A),B.uid,'BOB','11111');await W(5);lob(B,'22222');await B.pp.fdSendInvite(mk(B),A.uid,'CHIP','22222');
  await A.pp.fdPoll();await W(20);ok(calls.A.length===0&&A.pp.OL.on,'A2: the phone whose invite is older stays in its room');
  await B.pp.fdPoll();for(let i=0;i<50&&!calls.B.length;i++)await W(10);ok(calls.B.join()==='11111'&&!st.docs.has('invites/'+B.uid+'_'+A.uid),'A2: the other phone leaves its room and joins the older one ('+calls.B+')');calls.B.length=0;
  /* A2: a different friend's invite shows in my lobby */
  await C.pp.fdAccept?0:0;
  /* C, H: the host's bar: sent, then NO */
  await A.pp.fdSendInvite(mk(A),B.uid,'BOB','11111');
  ok(A.pp.fdLobbyLine()==='Invite sent to BOB. Waiting for them to join.','C: the waiting bar says the invite went, nickname as written');
  const iid=A.uid+'_'+B.uid;await B.pp.fdPoll();await B.pp.fdNope(iid);ok(st.docs.get('invites/'+iid).no===true,'H1: NO writes no:true on the invite');
  await A.pp.fdPoll();ok(A.pp.fdLobbyLine()==='BOB said not now.'&&/INVITE AGAIN/.test(A.pp.fdLobbyHtml()),'H2: the host sees "BOB said not now." with INVITE AGAIN');
  A.pp.FD.sent.no=false;A.pp.FD.sent.x=Date.now()-1;ok(A.pp.fdLobbyLine()==="BOB didn't answer.",'H3: no answer in time: "BOB didn\'t answer."');
  await B.pp.fdPoll();ok(!B.pp.fdInvList().some(v=>v.id===iid),'H: a declined invite no longer shows to the friend');
  /* G1: leaving cancels my invite */
  await A.pp.fdSendInvite(mk(A),B.uid,'BOB','11111');ok(st.docs.has('invites/'+iid),'(invite out again)');A.pp.fdCancelSent();await W(30);ok(!st.docs.has('invites/'+iid),'G1: leaving the room deletes its invite');A.pp.OL.on=false;
  /* G2, G3: a closed room's invite is dropped; JOIN on a closed room says so and stays */
  lob(A,'33333');await A.pp.fdSendInvite(mk(A),B.uid,'BOB','33333');A.pp.OL.on=false;A.pp.FD.sent=null;B.pp.FD_IO.roomOk=async()=>false;B.pp.FD.rc={};
  const was=B.pp.FD.invs.length;await B.pp.fdPoll();ok(!B.pp.fdInvList().some(v=>v.room==='33333')&&!st.docs.has('invites/'+iid),'G2: an invite whose room is closed is dropped (popup, card, row)');
  B.pp.FD.invs=[{id:iid,n:'CHIP',room:'33333',x:Date.now()+60000,from:A.uid,t:Date.now()}];await B.pp.fdJoin('33333',iid);
  ok(calls.B.length===0&&/That game has ended. CHIP isn't waiting any more./.test(txt(B,'fdtoast')),'G3: JOIN on a closed room says so and stays put');B.pp.FD_IO.roomOk=async()=>true;
  /* I: the MENU dot's list and the line */
  lob(A,'44444');await A.pp.fdSendInvite(mk(A),B.uid,'BOB','44444');A.pp.OL.on=false;A.pp.FD.sent=null;B.pp.FD.rc={};await B.pp.fdPoll();
  ok(B.pp.fdWaiting().some(w=>/CHIP wants to play/.test(w)),'I: something waiting during a game: "CHIP wants to play"');
  /* E: a request arriving while FRIENDS is open shows there; on another menu it is a toast, once */
  await A.pp.fdOpen();await settle(A);await C.pp.fdAddLook(st.docs.get('profiles/'+A.uid).code);await C.pp.fdSend();
  await A.pp.fdPoll();for(let i=0;i<40&&!/CARL/.test(txt(A,'fd'));i++)await W(10);ok(/CARL/.test(txt(A,'fd'))&&!!A.w.document.querySelector('#fd .fdnew'),'E1/E2: a request arriving while FRIENDS is open shows at once, marked new');
  ok(!/sent you a friend request/.test(txt(A,'fdtoast')||''),'E: no toast while FRIENDS is open');
  A.w.document.querySelector('[data-fd="home"]').click();await C.pp.fdAddLook?0:0;
  const D=await gm('uidDanaDDDDDDDDDDDDD4','dana@example.com');await D.pp.fdOpen();await settle(D);D.$('fdnk').value='DANA';clickFd(D,'nk');await settle(D);
  await D.pp.fdAddLook(st.docs.get('profiles/'+A.uid).code);await D.pp.fdSend();await A.pp.fdPoll();ok(/DANA sent you a friend request/.test(txt(A,'fdtoast')),'E3: on HOME a new request is a toast with VIEW');
  A.$('fdtoast').className='';await A.pp.fdPoll();ok(!/on/.test(A.$('fdtoast').className),'E3: once per request');
  st.docs.delete('friendReqs/'+C.uid+'_'+A.uid);st.docs.delete('friendReqs/'+D.uid+'_'+A.uid);for(const k of [...st.docs.keys()])if(k.startsWith('invites/'))st.docs.delete(k)}
 /* v5.21 (#271 4): MY RANKED TEAM goes to the cloud profile; a friend's FRIENDS list draws it; a new phone takes it from the account */
 {B.w.localStorage.setItem('pixelPigskin.rkTeam',JSON.stringify({v:1,n:"BOB'S BISON",c:'#163a8c',d:'#ffffff',u:0,lg:2,st:false,gt:false,fm:false,fl:0,mid:3,ez:0,bd:0}));
  await B.pp.fdLoad();await B.pp.rtCloud();const pb=st.docs.get('profiles/'+B.uid);ok(pb&&pb.tm&&pb.tm.n==="BOB'S BISON"&&Number.isInteger(pb.pk),'MY RANKED TEAM is saved in the cloud profile (tm, pk)');
  ok(!FS.allow(st,B.uid,'update','profiles/'+B.uid,Object.assign({},pb,{tm:Object.assign({},pb.tm,{n:'<b>X</b>'}),t:Date.now()}),pb),'the rules copy refuses a team name that is not letters, numbers, spaces or \'');
  await A.pp.fdOpen();await settle(A);const rowB=[...A.w.document.querySelectorAll('#fd .fdr')].find(e=>/BOB/.test(e.textContent));ok(!!rowB&&!!rowB.querySelector('.rthelm[aria-label*="BOB\'S BISON"]'),'A\'s FRIENDS draws BOB\'s ranked team helmet');
  const B2=await gm(B.uid,'bob@example.com');await B2.pp.fdLoad();ok(B2.pp.rtOn()&&B2.pp.rtGet().n==="BOB'S BISON",'a new phone takes MY RANKED TEAM from the account')}
 /* 9. remove */
 await B.pp.fdOpen();await settle(B);clickFd(B,'edit');clickFd(B,'rm',A.uid);ok(/YES, REMOVE/i.test(txt(B,'fd')),'REMOVE asks again');clickFd(B,'rm2',A.uid);await settle(B);
 ok(!st.docs.has('friends/'+A.uid+'/list/'+B.uid)&&!st.docs.has('friends/'+B.uid+'/list/'+A.uid)&&B.pp.FD.list.length===1,'REMOVE: both sides go');
 ok(!FS.allow(st,B.uid,'get','profiles/'+A.uid,null,st.docs.get('profiles/'+A.uid)),'after REMOVE B cannot read A');
 /* 10. delete my account (B asks A again first, so there is something on every side) */
 const ac=st.docs.get('profiles/'+A.uid).code;await B.pp.fdAddLook(ac);await B.pp.fdSend();await A.pp.fdOpen();await settle(A);await A.pp.fdAccept(B.uid);
 await A.pp.fdOpen();await settle(A);A.pp.FD_IO.create=async()=>{Object.assign(A.pp.OL,{on:true,seat:'h',code:'77777'})};await A.pp.fdInvite(B.uid);A.pp.OL.on=false;
 ok(st.docs.has('invites/'+A.uid+'_'+B.uid),'(A has an invite out, a friendship, a code, a profile)');
 A.w.__NORELOAD=true;await A.pp.daDelete({});
 const left=[...st.docs.keys()].filter(k=>k.includes(A.uid)||k==='friendCodes/'+ac);
 ok(left.length===0,'DELETE MY ACCOUNT clears profile, code, both sides of the friendship and the invite'+(left.length?' LEFT: '+left.join(' '):''));
 ok(B.pp.FD&&(await B.pp.fdLoad(),B.pp.FD.list.length===1),'B\'s list no longer has A');
 const errs=[N,P,A,B].map(g=>g.errs.filter(e=>!/Not implemented|navigation/i.test(e))).flat();ok(!errs.length,'no errors '+errs.slice(0,3).join(' | '));
 console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})().catch(e=>{console.log('FAIL crash',e&&e.stack);process.exit(1)});
