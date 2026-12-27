/* own names hidden (#556): 52 names stay in this file, 25 are for the others. A new name another file needs: add it to the let line, and a function also to the f=f$ line. */
let FD_BAD,FD,fdCache,fdCacheSet,fdNickWhy,fdConn,fdSync,onFdSync,fdRename,fdMyUid,fdMyNick,fdNickBtn,fdInvFrom,fdInvite,fdLobbyLine,fdInvList,fdOvOn,fdJoin,fdRow,fdHtml,fdDraw,fdOpen,fdDot,rkqAdd,rkqRun,fdWipe;
{fdCache=fdCache$;fdCacheSet=fdCacheSet$;fdNickWhy=fdNickWhy$;fdConn=fdConn$;fdSync=fdSync$;onFdSync=onFdSync$;fdRename=fdRename$;fdMyNick=fdMyNick$;fdInvite=fdInvite$;fdLobbyLine=fdLobbyLine$;fdInvList=fdInvList$;fdJoin=fdJoin$;fdRow=fdRow$;fdHtml=fdHtml$;fdDraw=fdDraw$;fdOpen=fdOpen$;rkqAdd=rkqAdd$;rkqRun=rkqRun$;fdWipe=fdWipe$;
/* ---------- v5.16 (#248) RANKED v2: FRIENDS. Design: claude/pixel-pigskin-prompt-ranked-v2.md ----------
   Needs a Google sign-in (the account sign-in, ac.js). Without one, ranked works exactly as v5.14 (the rating stays on the phone) and FRIENDS says so.
   CLOUD (rules: firestore.rules.friends-candidate):
     profiles/{uid}           {nick, r, g, code, t}  the rating on the account (r 0 / g 0 before placement). Read by me and by the friends I accepted.
     friendCodes/{code}       {u, n}                  6 characters, no 0 O 1 I L. Any signed-in player may GET one (never list): ADD FRIEND and the ?friend=CODE link.
     friendReqs/{from_to}     {from, to, n, tn, t}    a request; ACCEPT writes both friendships and deletes it in one batch; DECLINE deletes it.
     friends/{owner}/list/{f} {t}                     both sides; REMOVE deletes both.
     invites/{from_to}        {from, to, n, room, expires, t}  PLAY on a friend: a room like PLAY A FRIEND (ol.js) and this invite, 10 minutes.
   RATING SYNC (fdSync): the side with more ranked games wins. Cloud more: the phone takes it. Phone one more: one update (the rules check +1 game, at most 40 points).
   Phone more by two or more (games played signed out): the profile is written again (delete, then create) with the phone's numbers.
   RANKED RESULTS INTO THE STATS: each ranked result (game or forfeit) is queued on the phone (pixelPigskin.rkq) and sent to gameStats in the s:2 shape
   (f 'k', d.lg.type 'ranked', d.rk = rating before and after, bot level with the blend, team boost, margin, placement, forfeit). The SHARE GAME STATS switch
   (pixelPigskin.statsq on) covers it. No sign-in needed. No rules change (everything is inside d).
   Before the rules are published every friends read is refused: FRIENDS says "FRIENDS ARE COMING SOON" and ranked goes on on the phone. ---------- */
const FD_KEY='pixelPigskin.friends',RKQ_KEY='pixelPigskin.rkq',FD_POLL=20000,FD_INV_MS=10*60e3;
FD_BAD=['fuck','shit','bitch','cunt','dick','cock','puss','nigg','fag','slut','whore','porn','sex','rape','nazi','hitler','kkk','penis','vagin','anal','ass','tits','boob','cum','jizz','retard','kys'];
FD={st:'',msg:'',busy:false,me:null,list:null,reqs:[],out:[],invs:[],seen:{},look:null,edit:false,rm:'',nick:false,add:'',pre:'',poll:0,pollAt:0,dot:0,uid:''};
FD.refresh=()=>fdRun(()=>fdLoad());   /* v5.93 (#592): QUICK PLAY > PLAY A FRIEND shows the same list (qpt.js) */
/* stand-ins for the tests: the stats write (FD_IO.send) */
const FD_IO={create:()=>olCreate(),preview:c=>olPreview(c),leave:()=>olLeave(),send:async(id,doc)=>cgWith(async(s,uid)=>{const X=s.X;await X.setDoc(X.doc(s.db,'gameStats',id),Object.assign({},doc,{u:uid,t:X.serverTimestamp()}))})};
function fdCache$(){try{const o=JSON.parse(lsGet(FD_KEY)||'null');if(o&&o.v===1)return o}catch(e){/*fine: storage*/}return{v:1}}
function fdCacheSet$(o){try{lsSet(FD_KEY,JSON.stringify(Object.assign(fdCache(),o)))}catch(e){quiet('fd:fdCacheSet$',e)}}
/* nickname: 3 to 12 letters, digits and spaces, shown in capitals; a short blocked-words list (spaces ignored) */
function fdNickFix(t){return String(t||'').toUpperCase().replace(/\s+/g,' ').trim()}
function fdNickWhy$(t){const n=fdNickFix(t);if(!/^[A-Z0-9 ]{3,12}$/.test(n))return'3 to 12 letters, numbers and spaces.';if(fdBad(n))return'Pick another nickname.';return''}
/* v5.17 (#254): a friend code is 6 digits, 100000-999999 (never mixed up with PLAY A FRIEND's 5-digit room codes). A v5.16 letter code is swapped on the next FRIENDS (fdRecode). */
const FD_CODE=/^[1-9][0-9]{5}$/;
const fdCodeNorm=t=>{const c=String(t||'').replace(/[^0-9]/g,'');return FD_CODE.test(c)?c:null};
function fdCodeNew(){let n=0;try{const b=new Uint32Array(1);do{crypto.getRandomValues(b)}while(b[0]>=4294800000);n=b[0]%900000}catch(e){n=Math.floor(Math.random()*900000)}return String(100000+n)}
const fdKind=e=>e&&e.fdKind?e.fdKind:e&&e.code==='permission-denied'?'soon':'net';
async function fdConn$(){if(!acEmail())throw{fdKind:'out'};let c;try{c=await lnConn()}catch(e){throw{fdKind:'net'}}if(!c||!c.google)throw{fdKind:'out'};FD.uid=c.uid;return c}
const fdPhone=()=>{const st=rkLoad();return{r:st.r==null?0:Math.round(st.r),g:st.g|0}};
/* ---- the profile and the rating ---- */
async function fdProfile(c){const d=await c.ad.get('profiles/'+c.uid);return d&&d.exists?d.data:null}
/* what other files do after a sync: the ONE list, see partList in p2.js. c = {p}: the profile, or null */
const FSYNC=partList(['daily',   /* dl.js   the DAILY's result */
 'board',    /* wl.js   the WORLD board */
 'season',   /* sea.js   the seasons' best ranks */
 'stats',    /* rks.js   the career numbers */
 'career',   /* rkc.js   wins, streak, best win */
 'myteam']); /* rt.js    MY RANKED TEAM: first of all */
function onFdSync$(name,part){FSYNC.add(name,part)}
async function fdSync$(c){const p=await fdSyncCore(c);FSYNC.after({p});return p}
async function fdSyncCore(c){c=c||await fdConn();let p=await fdProfile(c);if(!p){fdCacheSet({u:c.uid,nick:'',code:''});fdNickPaint();return null}const ph=fdPhone(),st=rkLoad();
 const nr=seaHeld()?p.r:seaR(p);   /* v5.69 (#430): the account's rating in today's season */
 if(nr!==p.r&&p.g>=ph.g){const up=Object.assign({},p,{r:nr,t:Date.now()});try{await c.ad.update('profiles/'+c.uid,{r:nr,t:up.t})}catch(e){if(!(e&&e.code==='permission-denied'))throw e;await c.ad.del('profiles/'+c.uid);await c.ad.set('profiles/'+c.uid,up)}p=up;if(seaIx()>=0)st.sn=seaIx()}
 if(p.g>ph.g||(p.g===ph.g&&p.r!==ph.r)){st.r=p.g?p.r:null;st.g=p.g;rkSave()}
 else if(ph.g>p.g){const up={nick:p.nick,code:p.code,r:ph.r,g:ph.g,t:Date.now()};if('wl' in p)up.wl=p.wl;if(p.s0)up.s0=p.s0;   /* v5.77: the world board's switch stays (wl.js) */
 
  const one=ph.g===p.g+1&&(p.g===0?ph.r>=100&&ph.r<=300:Math.abs(ph.r-p.r)<=40&&ph.r>=100);
  if(one)await c.ad.set('profiles/'+c.uid,up);else{await c.ad.del('profiles/'+c.uid);await c.ad.set('profiles/'+c.uid,up)}p=up}
 if(!FD_CODE.test(String(p.code)))p=await fdRecode(c,p);
 FD.me=Object.assign({uid:c.uid},p);fdCacheSet({u:c.uid,nick:p.nick,code:p.code});fdNickPaint();return p}
/* v5.17 (#254 2): an old letter code: a new 6-digit code doc, the profile points at it, the old code doc goes (friendships are by uid, so none break) */
async function fdRecode(c,p){for(let i=0;i<6;i++){const code=fdCodeNew(),ex=await c.ad.get('friendCodes/'+code);if(ex&&ex.exists)continue;
  await c.ad.set('friendCodes/'+code,{u:c.uid,n:p.nick});await c.ad.update('profiles/'+c.uid,{code,t:Date.now()});const old=p.code;p=Object.assign({},p,{code});
  try{if(old)await c.ad.del('friendCodes/'+old)}catch(e){quiet('fd:fdRecode',e)}return p}
 return p}
async function fdCreate(c,nick){const ph=fdPhone();
 for(let i=0;i<6;i++){const code=fdCodeNew(),ex=await c.ad.get('friendCodes/'+code);if(ex&&ex.exists)continue;
  await c.ad.set('friendCodes/'+code,{u:c.uid,n:nick});const p={nick,r:ph.g?Math.max(100,ph.r):0,g:ph.g,code,t:Date.now()};if(p.g===1&&p.r>300)p.r=300;
  await c.ad.set('profiles/'+c.uid,p);FD.me=Object.assign({uid:c.uid},p);fdCacheSet({u:c.uid,nick,code});fdNickPaint();return p}
 throw{fdKind:'net'}}
async function fdRename$(c,nick){const p=FD.me;if(!p)return;await c.ad.batch([{op:'update',path:'profiles/'+c.uid,data:{nick,t:Date.now()}},{op:'set',path:'friendCodes/'+p.code,data:{u:c.uid,n:nick}}]);p.nick=nick;fdCacheSet({nick});fdNickPaint()}
/* ---- v5.76 (#454): the nickname outside FRIENDS. fdMyNick: the signed-in account's nickname; '' = none picked yet; null = not known (it is asked for once, and HOME draws again). One editor: FRIENDS' own, opened
   by fdNickOpen from HOME ('home') or SETTINGS ('set'); SAVE and CANCEL go back there. ---- */
fdMyUid=()=>{const t=LNK.test,h=acHint();return t?t.uid:h&&h.uid};
function fdMyNick$(){try{if(!acEmail())return null;const u=fdMyUid();if(FD.me&&FD.me.uid===u)return FD.me.nick;const c=fdCache();if(u&&c.u===u&&typeof c.nick==='string')return c.nick;fdNickAsk(u);return null}catch(e){return null}}
function fdNickAsk(u){if(!u||FD.nkA===u||!acOk()||navigator.onLine===false||LNK.test&&!LNK.test.ad)return;FD.nkA=u;setTimeout(()=>{fdConn().then(c=>fdSync(c)).catch(()=>{setTimeout(()=>{if(FD.nkA===u)FD.nkA=''},30000)})},300)}
let FD_NKP=null;function fdNickPaint(){const n=fdMyNick(),k=String(n);if(k===FD_NKP)return;FD_NKP=k;try{acPaint()}catch(e){quiet('fd:fdNickPaint',e)}}
fdNickBtn=from=>{const n=fdMyNick();return n===null&&from==='home'?'':`<button type="button" class="${from==='home'?'hsshr sm':'btn xs alt'}" data-fdn="${from}">${n?'CHANGE NICKNAME':n===null?'NICKNAME':'PICK A NICKNAME'}</button>`};
async function fdNickOpen(from){const go=()=>{FD.bk=from;FD.nick=true;FD.msg=''};if(FD.st==='ok'&&FD.me&&FD.me.uid===fdMyUid()&&!FD.busy){try{ttlHide()}catch(x){quiet('fd:fdNickOpen',x)}go();fdDraw();scrOvShow('fd')}else{const p=fdOpen();go();fdDraw();await p;if(FD.bk===from)fdDraw()}
 const v=$('fdnk');if(v)try{v.focus({preventScroll:true})}catch(x){quiet('fd:fdNickOpen',x)}}
function fdNickBack(){const b=FD.bk;FD.bk='';FD.nick=false;if(!b)return false;scrOvHide('fd');if(b==='home'){show('menu');ttlShow(true)}else try{acPaint()}catch(e){quiet('fd:fdNickBack',e)}return true}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-fdn]');if(b)fdNickOpen(b.dataset.fdn)}catch(x){quiet('fd:on click',x)}});
/* ---- the list, the requests ---- */
async function fdLoad(c){c=c||await fdConn();const uid=c.uid;
 const p=await fdSync(c);if(!p){FD.st='nick';return}
 const [fl,rin,rout]=await Promise.all([c.ad.list('friends/'+uid+'/list'),c.ad.listWhere('friendReqs','to',uid),c.ad.listWhere('friendReqs','from',uid)]);
 const rows=[];for(const f of fl){let d=null;try{d=await c.ad.get('profiles/'+f.id)}catch(e){d=null}if(d&&d.exists&&d.data)rows.push(Object.assign({uid:f.id},d.data,{r:seaR(d.data)}))}
 rows.push(Object.assign({uid,mine:1},FD.me));rows.sort((a,b)=>(b.r|0)-(a.r|0)||(b.g|0)-(a.g|0)||String(a.nick).localeCompare(String(b.nick)));
 FD.list=rows;FD.reqs=rin.map(d=>({uid:d.data.from,n:d.data.n}));FD.out=rout.filter(d=>!rows.some(r=>r.uid===d.data.to)).map(d=>({uid:d.data.to,n:d.data.tn}));
 FD.dot=FD.reqs.length;FD.st='ok'}
async function fdAddLook(code){const c=await fdConn(),raw=String(code||'').toUpperCase().replace(/[^A-Z0-9]/g,''),k=fdCodeNorm(raw);
 if(!k){FD.msg=raw.length===6?'No player has that code.':'A friend code has 6 numbers.';return}   /* an old letter code (an old link) is simply not found */
 if(FD.me&&k===FD.me.code){FD.msg="That's your own code.";return}
 const d=await c.ad.get('friendCodes/'+k);if(!d||!d.exists||!d.data){FD.msg='No player has that code.';return}
 if((FD.list||[]).some(r=>r.uid===d.data.u)){FD.msg=d.data.n+' is already your friend.';return}
 FD.look={code:k,u:d.data.u,n:d.data.n};FD.msg=''}
async function fdSend(){const c=await fdConn(),l=FD.look;if(!l||!FD.me)return;
 if(FD.reqs.some(q=>q.uid===l.u)){await fdAccept(l.u);FD.look=null;return}   /* they asked me already: that is an accept */
 await c.ad.set('friendReqs/'+c.uid+'_'+l.u,{from:c.uid,to:l.u,n:FD.me.nick,tn:l.n,t:Date.now()});FD.look=null;FD.add='';FD.msg='Request sent to '+l.n+'. They must accept it.';await fdLoad(c)}
async function fdAccept(f){const c=await fdConn(),now=Date.now(),ops=[{op:'set',path:'friends/'+c.uid+'/list/'+f,data:{t:now}},{op:'set',path:'friends/'+f+'/list/'+c.uid,data:{t:now}},{op:'delete',path:'friendReqs/'+f+'_'+c.uid}];
 await c.ad.batch(ops);try{if(FD.out.some(q=>q.uid===f))await c.ad.del('friendReqs/'+c.uid+'_'+f)}catch(e){quiet('fd:fdAccept',e)}FD.msg='';await fdLoad(c)}
async function fdDecline(f){const c=await fdConn();await c.ad.del('friendReqs/'+f+'_'+c.uid);await fdLoad(c)}
async function fdRemove(f){const c=await fdConn();await c.ad.batch([{op:'delete',path:'friends/'+c.uid+'/list/'+f},{op:'delete',path:'friends/'+f+'/list/'+c.uid}]);FD.rm='';await fdLoad(c)}
/* ---- invites ---- */
/* ---- invites. v5.18 (#261): FD.sent = the invite I sent {id,to,n,room,t,x,no}; a crossed pair ends in ONE room (the older invite wins);
   stale invites are checked against their room and dropped; NO writes no:true, which the host sees; a live listener on invites and requests ---- */
FD.sent=null;FD.rq=[];FD.rqNew={};FD.rc={};
FD_IO.roomOk=async(c,room)=>{try{const d=await c.ad.get('rooms/'+room);if(!d||!d.exists||!d.data)return false;const r=d.data,x=r.expires&&r.expires.toMillis?r.expires.toMillis():0;
 return r.phase==='lobby'&&!(r.seats&&r.seats.g&&r.seats.g.u)&&(!x||x>Date.now())}catch(e){return null}};   /* null = can't tell (offline, refused): keep it */
fdInvFrom=u=>fdInvList().find(v=>v.from===u);
async function fdSendInvite(c,f,nick,room){const now=Date.now(),id=c.uid+'_'+f;
 if(FD.sent&&FD.sent.id!==id){const o=FD.sent;c.ad.del('invites/'+o.id).catch(()=>{})}   /* one invite out at a time */
 await c.ad.set('invites/'+id,{from:c.uid,to:f,n:FD.me.nick,room,expires:new Date(now+FD_INV_MS),t:now});
 FD.sent={id,to:f,n:nick,room,t:now,x:now+FD_INV_MS,no:false};fdLobbyPaint()}
async function fdInvite$(f){const row=(FD.list||[]).find(r=>r.uid===f);if(!row||!FD.me)return;
 const v=fdInvFrom(f);if(v)return fdJoin(v.room,v.id);   /* A1: they invited me already: join theirs, never a second room */
 scrOvHide('fd');try{hmOpen('ex')}catch(e){quiet('fd:fdInvite$',e)}await FD_IO.create();if(!(OL.on&&OL.seat==='h'&&OL.code)){return}
 try{const c=await fdConn();await fdSendInvite(c,f,row.nick,OL.code)}
 catch(e){olMsg(fdKind(e)==='soon'?'Invites are coming soon. Share the code instead.':'The invite was not sent. Share the code instead.',true)}}
function fdCancelSent(){const s=FD.sent;if(!s)return;FD.sent=null;try{fdConn().then(c=>c.ad.del('invites/'+s.id)).catch(()=>{})}catch(e){quiet('fd:fdCancelSent',e)}}   /* G1 */
/* C, H2, H3: the line in the WAITING FOR FRIEND bar */
function fdLobbyLine$(){const s=FD.sent;if(!s||!OL.on||s.room!==OL.code)return'';
 return s.no?s.n+' said not now.':Date.now()>s.x?s.n+" didn't answer.":'Invite sent to '+s.n+'. Waiting for them to join.'}
function fdLobbyPaint(){try{if(OL.on&&OL.room&&OL.room.phase==='lobby'&&UI.scr==='ol')olLobby();olBarSync()}catch(e){quiet('fd:fdLobbyPaint',e)}}
async function fdPoll(){if(FD.poll||!acEmail()||!acOk())return;FD.poll=1;FD.pollAt=Date.now();
 try{const c=await fdConn(),l=await c.ad.listWhere('invites','to',c.uid),now=Date.now();
  let iv=l.map(d=>Object.assign({id:d.id},d.data)).filter(v=>{const x=v.expires&&v.expires.toMillis?v.expires.toMillis():+new Date(v.expires);v.x=x;return x>now&&v.no!==true&&/^[1-9][0-9]{4}$/.test(v.room)});
  const keep=[];for(const v of iv){const k=v.id+'|'+v.room,ch=FD.rc[k];let ok=ch&&now-ch.at<20000?ch.ok:await FD_IO.roomOk(c,v.room);FD.rc[k]={ok,at:now};
   if(ok===false){c.ad.del('invites/'+v.id).catch(()=>{});continue}keep.push(v)}   /* G2: a closed or full room's invite is dropped */
  FD.invs=keep;
  try{const r=await c.ad.listWhere('friendReqs','to',c.uid);FD.rq=r.map(d=>({uid:d.data.from,n:d.data.n}));FD.dot=r.length}catch(e){quiet('fd:fdPoll',e)}
  if(FD.sent){try{const d=await c.ad.get('invites/'+FD.sent.id);if(d&&d.exists&&d.data&&d.data.no===true&&!FD.sent.no){FD.sent.no=true;fdLobbyPaint()}}catch(e){quiet('fd:fdPoll',e)}}   /* H2 */
  fdCacheSet({iv:FD.invs.map(v=>({id:v.id,n:v.n,room:v.room,x:v.x,from:v.from,t:v.t})),rq:FD.dot});
  fdCrossed(c);fdReqToast();fdPaint();fdLobbyPaint();fdFriendsLive()}
 catch(e){quiet('fd:fdPoll',e)}finally{FD.poll=0}}
/* A2: in my own lobby, waiting, and the friend I invited has invited me too: the OLDER invite wins on both phones (equal: the lower uid's) */
function fdCrossed(c){try{const s=FD.sent;if(!s||!OL.on||OL.seat!=='h'||!OL.room||OL.room.phase!=='lobby'||(OL.room.seats&&OL.room.seats.g&&OL.room.seats.g.u)||s.room!==OL.code)return;
 const v=FD.invs.find(v=>v.from===s.to);if(!v)return;if(v.t<s.t||(v.t===s.t&&v.from<c.uid))fdJoin(v.room,v.id)}catch(e){quiet('fd:fdCrossed',e)}}
const fdBusyGame=()=>{try{return!!(OL.on||(G&&G.mode&&G.mode!=='over'&&!G.ended&&UI.scr!=='menu'))}catch(e){return false}};
function fdInvList$(){const now=Date.now();let l=FD.invs&&FD.invs.length?FD.invs:(fdCache().iv||[]);return l.filter(v=>v.x>now)}
/* the popup (never over a game: it waits for the next poll after the game screen closes) and the HOME card */
function fdPaint(){try{const t=$('ttl');if(t&&t.classList.contains('on'))ttlShow(true)}catch(e){quiet('fd:fdPaint',e)}
 try{const v=fdInvList().find(v=>!FD.seen[v.id]);if(v&&!fdBusyGame()&&!fdOvOn('fdi'))fdPopup(v)}catch(e){quiet('fd:fdPaint',e)}}
fdOvOn=id=>{const e=$(id);return!!(e&&e.classList.contains('on'))};
function fdPopup(v){const e=scrOvMake('fdi');FD.seen[v.id]=1;
 e.innerHTML=`<div class="fdpop" role="dialog" aria-label="Invite to play"><div class="fdpt">${hmEsc(v.n)} WANTS TO PLAY</div><div class="sm">${sc('AN ONLINE GAME, NOTHING SAVED OR COUNTED.')}</div>
 <div class="row"><button class="btn" data-fd="join" data-room="${hmEsc(v.room)}" data-id="${hmEsc(v.id)}">JOIN</button><button class="btn alt" data-fd="later">NOT NOW</button></div></div>`;
 scrOvShow('fdi');const b=e.querySelector('.btn');if(b)try{b.focus({preventScroll:true})}catch(x){quiet('fd:fdPopup',x)}}
function fdHomeCard(){try{if(OL.on)return'';const v=fdInvList()[0];if(!v)return'';
 return`<div class="olhc fdhc" role="region" aria-label="Invite to play"><span class="olhct">${hmEsc(v.n)} wants to play</span><span class="olhcb"><button class="btn" data-fd="join" data-room="${hmEsc(v.room)}" data-id="${hmEsc(v.id)}">JOIN</button><button class="btn xs alt" data-fd="nope" data-id="${hmEsc(v.id)}">NO</button></span></div>`}catch(e){return''}}
function fdDropInv(id){FD.invs=(FD.invs||[]).filter(v=>v.id!==id);fdCacheSet({iv:fdInvList().filter(v=>v.id!==id)});FD.seen[id]=1}
/* B, G3: JOIN checks the room first (stays put with a message if it is gone), leaves my own waiting room, then opens JOIN GAME with the code itself */
async function fdJoin$(room,id){const v=fdInvList().find(x=>x.id===id)||{};try{scrOvHide('fdi')}catch(e){quiet('fd:fdJoin$',e)}
 let ok=null,c=null;try{c=await fdConn();ok=await FD_IO.roomOk(c,room)}catch(e){ok=null}
 fdDropInv(id);if(c)c.ad.del('invites/'+id).catch(()=>{});
 if(ok===false){fdToast(`That game has ended. ${v.n||'Your friend'} isn't waiting any more.`);fdPaint();if(fdOvOn('fd'))fdDraw();return false}
 if(OL.on){fdCancelSent();try{await FD_IO.leave()}catch(e){quiet('fd:fdJoin$',e)}}   /* A2: my own room closes first */
 try{scrOvHide('fd')}catch(e){quiet('fd:fdJoin$',e)}
 OL.pre=room;try{hmOpen('ex')}catch(e){HOME.tab='ex';renderHome();show('menu')}
 OL.pre='';try{await FD_IO.preview(room)}catch(e){quiet('fd:fdJoin$',e)}return true}
async function fdNope(id){fdDropInv(id);try{const c=await fdConn();try{await c.ad.update('invites/'+id,{no:true})}catch(e){await c.ad.del('invites/'+id)}}catch(e){quiet('fd:fdNope',e)}fdPaint()}   /* H1: the host is told */
/* a small note at the bottom of a menu screen (never during a game) */
function fdToast(t,act,fn){try{let e=$('fdtoast');if(!e){e=document.createElement('div');e.id='fdtoast';e.setAttribute('role','status');(document.getElementById('app')||document.body).appendChild(e)}
 e.innerHTML=`<span>${hmEsc(t)}</span>${act?`<button class="btn xs" data-fdt="go">${hmEsc(act)}</button>`:''}<button class="fdtx" data-fdt="x" aria-label="Close">×</button>`;e.className='on';FD.tfn=fn||null;
 clearTimeout(FD.tt);FD.tt=setTimeout(()=>{try{e.className=''}catch(x){quiet('fd:fdToast',x)}},7000)}catch(e){quiet('fd:fdToast',e)}}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-fdt]');if(!b)return;const t=$('fdtoast');if(t)t.className='';if(b.dataset.fdt==='go'&&FD.tfn)FD.tfn()}catch(x){quiet('fd:on click',x)}});
/* E3: "NAME sent you a friend request · VIEW", once per request, on a menu screen; on FRIENDS the request is shown and marked new instead */
function fdReqToast(){try{const c=fdCache(),seen=new Set(c.rs||[]);let ch=false;for(const q of FD.rq){if(seen.has(q.uid))continue;seen.add(q.uid);ch=true;FD.rqNew[q.uid]=Date.now();
  if(!fdOvOn('fd')&&!fdBusyGame())fdToast(q.n+' sent you a friend request','VIEW',()=>fdOpen())}if(ch)fdCacheSet({rs:[...seen].slice(-100)})}catch(e){quiet('fd:fdReqToast',e)}}
/* E1, E4: FRIENDS open: refresh quietly, redraw only when something changed (a typed code is kept) */
async function fdFriendsLive(){if(!fdOvOn('fd')||FD.busy||FD.st!=='ok'||FD.look||FD.nick||FD.edit)return;const sig=()=>JSON.stringify([FD.list,FD.reqs,FD.out,fdInvList().map(v=>v.id)]);const s0=sig();
 try{FD.busy=true;await fdLoad()}catch(e){quiet('fd:fdFriendsLive',e)}finally{FD.busy=false}
 if(sig()!==s0&&fdOvOn('fd')){const i=$('fdin');if(i)FD.add=i.value;fdDraw()}}
/* the live listener (the real cloud only): invites and requests to me; any change runs the poll at once.
   v5.90 (#545): while it is up (FD.live) nothing else asks all the time: one full look every 5 minutes (FRIENDS open: every minute, 15 s while a request of mine is out), and the invite I sent alone every 10 s.
   Before, a signed-in phone asked every 20 s (360 reads an hour), and FRIENDS left open read every friend every 8 s. Not up (no answer, an error): the old times, and it is tried again after a minute. */
const FD_GAPS={old:()=>(FD.sent&&OL.on)?5000:fdOvOn('fd')?8000:FD_POLL,live:()=>fdOvOn('fd')?(FD.out&&FD.out.length?15000:60000):300000};
function fdTick(){try{if(document.hidden||!acEmail()||CQ.shut('r'))return;fdListen();const now=Date.now();if(now-FD.pollAt>=(FD.live?FD_GAPS.live():FD_GAPS.old())-200)return fdPoll();
  const s=FD.sent;if(FD.live&&s&&OL.on&&!s.no&&now<s.x&&now-(FD.sentAt||0)>=9800){FD.sentAt=now;fdConn().then(c=>c.ad.get('invites/'+s.id)).then(d=>{if(d&&d.exists&&d.data&&d.data.no===true&&FD.sent===s&&!s.no){s.no=true;fdLobbyPaint()}}).catch(()=>{})}}catch(e){quiet('fd:fdTick',e)}}
async function fdListen(){if(FD.lis||Date.now()-(FD.lisAt||0)<60000||LNK.test||!acEmail()||!acOk()||!cgHostOK())return;FD.lis=1;FD.lisAt=Date.now();FD.live=0;
 try{const s=await cgT(cgLoad()),uid=await cgT(cgUid(s)),X=s.X,off=()=>{FD.live=0;FD.lis=0;try{(FD.unl||[]).forEach(u=>u())}catch(e){quiet('fd:off',e)}FD.unl=null},kick=()=>{FD.live=1;clearTimeout(FD.lk);FD.lk=setTimeout(()=>{FD.pollAt=0;fdPoll()},300)};
  FD.unl=[X.onSnapshot(X.query(X.collection(s.db,'invites'),X.where('to','==',uid)),kick,off),X.onSnapshot(X.query(X.collection(s.db,'friendReqs'),X.where('to','==',uid)),kick,off)]}
 catch(e){FD.lis=0}}
/* ---- the FRIENDS screen ---- */
function fdRow$(r,i){const mine=r.mine,rk=r.g?rkRankName(r.r)+' '+r.r:'PLACEMENT';
 const iv=mine?null:fdInvFrom(r.uid);   /* A1: a friend who invited me shows JOIN, never PLAY */
 const act=mine?'<span class="fdyou">YOU</span>':iv&&!FD.edit?`<span class="fdinv">INVITED YOU</span><button class="btn xs" data-fd="join" data-room="${hmEsc(iv.room)}" data-id="${hmEsc(iv.id)}">JOIN</button><button class="btn xs alt" data-fd="nope" data-id="${hmEsc(iv.id)}">NO</button>`:FD.edit?(FD.rm===r.uid?`<button class="btn xs dax" data-fd="rm2" data-u="${hmEsc(r.uid)}">YES, REMOVE</button>`:`<button class="btn xs alt" data-fd="rm" data-u="${hmEsc(r.uid)}">REMOVE</button>`):`<button class="btn xs" data-fd="play" data-u="${hmEsc(r.uid)}">PLAY</button>`;
 return`<li class="fdr${mine?' fdme':''}"><span class="fdn">${i+1}</span>${rkBadge(r.g?r.r:null,30)}<span class="fdt"><b>${hmEsc(r.nick)}</b><small>${hmEsc(rk)}</small></span>${act}</li>`}
function fdHtml$(){const st=FD.st,msg=FD.msg?`<div class="sm fdmsg" role="status">${hmEsc(FD.msg)}</div>`:'';let body='';
 if(FD.busy&&!FD.list&&st!=='nick')body=`<p class="sm">${sc('LOADING...')}</p>`;
 else if(st==='out')body=`<p class="sm">Friends need a Google sign-in. Ranked still works without one: your rating stays on this phone.</p>${acOk()?'<div class="row"><button class="btn nock acb" data-ac="in">SIGN IN WITH GOOGLE</button></div><span class="ac13">You must be 13 or older to sign in.</span>':''}`;   /* v5.17 (#253 4): written by hand so Google keeps its capital; (#254 6) the age line is a small footnote */
 else if(st==='soon')body=`<p class="fdsoon">${sc('FRIENDS ARE COMING SOON.')}</p><p class="sm">${sc('RANKED WORKS AS ALWAYS: YOUR RATING IS KEPT ON THIS PHONE.')}</p>`;
 else if(st==='net')body=`<p class="sm">${CQ.shut('r')?CQ.TXT:sc('NEEDS INTERNET. FRIENDS COME BACK WHEN YOU ARE ONLINE.')}</p><div class="row"><button class="btn alt" data-fd="retry">TRY AGAIN</button></div>`;
 else if(st==='nick'||FD.nick){const re=st!=='nick';body=`<h3>${sc(re?'CHANGE NICKNAME':'PICK A NICKNAME')}</h3><p class="sm">${sc('YOUR FRIENDS SEE THIS NAME, YOUR RANK AND YOUR RATING. NEVER YOUR E-MAIL.')}</p>
  <div class="row"><input id="fdnk" aria-label="Nickname" maxlength="12" autocomplete="off" spellcheck="false" value="${hmEsc(re&&FD.me?FD.me.nick:'')}" placeholder="NICKNAME"><button class="btn" data-fd="nk">SAVE</button>${re?'<button class="btn alt" data-fd="nk0">CANCEL</button>':''}</div><p class="sm">${sc('3 TO 12 LETTERS, NUMBERS AND SPACES.')}</p>`}
 else if(st==='ok'&&FD.me){const me=FD.me,r=me.g?me.r:null;
  const top=`<div class="fdtop">${rkBadge(r,56)}<div class="fdtt"><b>${hmEsc(me.nick)}</b><small>${hmEsc(r==null?'PLACEMENT':rkRankName(r)+' '+r)}</small><small>${sc('YOUR CODE')} <b class="fdcode">${hmEsc(me.code)}</b></small></div></div>
  <div class="row"><button class="btn alt xs" data-fd="share">SHARE CODE</button><button class="btn alt xs" data-fd="nkc">CHANGE NICKNAME</button></div>`;
  const add=FD.look?`<div class="fdlook"><div>${sc('SEND A FRIEND REQUEST TO')} <b>${hmEsc(FD.look.n)}</b>?</div><div class="row"><button class="btn" data-fd="send">SEND REQUEST</button><button class="btn alt" data-fd="look0">CANCEL</button></div></div>`
   :`<div class="row fdadd"><input id="fdin" aria-label="Friend code" inputmode="numeric" pattern="[0-9]*" maxlength="6" autocomplete="off" spellcheck="false" placeholder="123456" value="${hmEsc(String(FD.add||'').replace(/[^0-9]/g,'').slice(0,6))}"><button class="btn alt" data-fd="add">ADD FRIEND</button></div>`;
  const rq=FD.reqs.length?`<h3>${sc('REQUESTS')}</h3><ul class="fdl">${FD.reqs.map(q=>{const nw=FD.rqNew[q.uid]&&Date.now()-FD.rqNew[q.uid]<90000;return`<li class="fdr${nw?' fdnew':''}"><span class="fdt"><b>${hmEsc(q.n)}</b><small>${nw?hmEsc(q.n)+' sent you a friend request':sc('WANTS TO BE FRIENDS')}</small></span><button class="btn xs" data-fd="acc" data-u="${hmEsc(q.uid)}">ACCEPT</button><button class="btn xs alt" data-fd="dec" data-u="${hmEsc(q.uid)}">DECLINE</button></li>`}).join('')}</ul>`:'';
  const ls=FD.list||[];const lst=`<h3>${sc('LEADERBOARD')}</h3><ol class="fdl">${ls.map(fdRow).join('')}</ol>${ls.length<2?`<p class="sm">${sc('NO FRIENDS YET. SHARE YOUR LINK OR YOUR CODE, OR TYPE A FRIEND\'S CODE ABOVE.')}</p>`:`<div class="row"><button class="btn alt xs" data-fd="edit">${FD.edit?'DONE':'EDIT LIST'}</button></div>`}`;
  const out=FD.out.length?`<p class="sm">${sc('WAITING FOR')} ${FD.out.map(q=>hmEsc(q.n)).join(', ')}.</p>`:'';
  body=top+add+rq+lst+out}
 return`<div class="fdw"><h1 class="mh">FRIENDS</h1>${msg}${body}<div class="row"><button class="btn alt" data-fd="rk">RANKED</button><button class="btn alt" data-fd="home">HOME</button></div></div>`}
function fdDraw$(){const e=scrOvMake('fd');e.innerHTML=fdHtml();return e}
function fdShow(){try{ttlHide()}catch(x){quiet('fd:fdShow',x)}fdDraw();scrOvShow('fd')}   /* draw what FD holds, no cloud (the look pictures) */
async function fdOpen$(msg){try{seaLoad()}catch(x){quiet('fd:fdOpen$',x)}FD.msg=msg||'';FD.edit=false;FD.rm='';FD.nick=false;FD.bk='';FD.look=null;try{ttlHide()}catch(x){quiet('fd:fdOpen$',x)}try{scrOvHide('rk')}catch(x){quiet('fd:fdOpen$',x)}
 const e=fdDraw();scrOvShow('fd');const b=e.querySelector('.btn');if(b)try{b.focus({preventScroll:true})}catch(x){quiet('fd:fdOpen$',x)}
 await fdRun(async()=>{await fdLoad();if(FD.pre&&FD.st==='ok'){const k=FD.pre;FD.pre='';FD.add=k;await fdAddLook(k)}})}
/* every cloud step goes through here: busy, the error line, a redraw */
async function fdRun(fn){if(FD.busy)return;FD.busy=true;if(fdOvOn('fd'))fdDraw();
 try{await fn()}catch(e){const k=fdKind(e);FD.st=k==='out'?'out':k==='soon'?'soon':(FD.st==='ok'?'ok':'net');if(k==='net'&&FD.st==='ok')FD.msg=CQ.is(e)?CQ.TXT:'No connection. Try again when you are online.';if(k==='soon'&&FD.list)FD.st='soon'}
 finally{FD.busy=false;if(fdOvOn('fd'))fdDraw()}}
async function fdShare(){const c=FD.me&&FD.me.code;if(!c)return;const link=olUrl()+'?friend='+c,text='Be my friend on Pixel Pigskin Football. My friend code is '+c+' - ';
 try{if(navigator.share){await navigator.share({title:'Pixel Pigskin Football',text,url:link});return}}catch(e){if(e&&e.name==='AbortError')return}
 try{await navigator.clipboard.writeText(text+link);FD.msg='Link copied.'}catch(e){FD.msg='Your link: '+link}fdDraw()}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-fd]');if(!b)return;const a=b.dataset.fd,u=b.dataset.u;
 if(a==='home'){scrOvHide('fd');show('menu');ttlShow(true)}
 else if(a==='rk'){scrOvHide('fd');rkOpen()}
 else if(a==='retry')fdOpen();
 else if(a==='nk'){const v=$('fdnk'),n=fdNickFix(v&&v.value),why=fdNickWhy(n);if(why){FD.msg=why;fdDraw();return}FD.msg='';
  fdRun(async()=>{const c=await fdConn();if(FD.st==='nick'){await fdCreate(c,n);await fdLoad(c)}else{await fdRename(c,n);FD.nick=false;await fdLoad(c)}if(FD.st==='ok')fdNickBack()})}
 else if(a==='nkc'){FD.nick=true;FD.msg='';fdDraw()}else if(a==='nk0'){if(!fdNickBack()){FD.nick=false;fdDraw()}}
 else if(a==='add'){const v=$('fdin');FD.add=v?v.value:'';fdRun(()=>fdAddLook(FD.add))}
 else if(a==='look0'){FD.look=null;fdDraw()}
 else if(a==='send')fdRun(fdSend);
 else if(a==='acc')fdRun(()=>fdAccept(u));else if(a==='dec')fdRun(()=>fdDecline(u));
 else if(a==='edit'){FD.edit=!FD.edit;FD.rm='';fdDraw()}
 else if(a==='rm'){FD.rm=u;fdDraw()}else if(a==='rm2')fdRun(()=>fdRemove(u));
 else if(a==='play')fdInvite(u);
 else if(a==='share')fdShare();
 else if(a==='join')fdJoin(b.dataset.room,b.dataset.id);
 else if(a==='later'){scrOvHide('fdi');fdPaint()}
 else if(a==='nope'){fdNope(b.dataset.id).then(()=>{if(fdOvOn('fd'))fdDraw()})}
 else if(a==='again'){const s=FD.sent;if(s&&OL.on)fdConn().then(c=>fdSendInvite(c,s.to,s.n,OL.code)).catch(()=>{})}}catch(x){quiet('fd:on click',x)}});
/* v5.18 (#261): the lobby: INVITE AGAIN after a NO or no answer; a different friend's invite shows here (A2: JOIN THEIR GAME); G1: leaving, starting or closing cancels my invite */
function fdLobbyHtml(){if(!OL.on||OL.seat!=='h')return'';let h='';
 const s=FD.sent;if(s&&s.room===OL.code&&(s.no||Date.now()>s.x))h+=`<div class="row fdag"><button class="btn" data-fd="again">INVITE AGAIN</button></div>`;
 const v=fdInvList().find(v=>!s||v.from!==s.to);if(v)h+=`<div class="oljn fdinvl" role="status">${hmEsc(v.n)} invited you too · <button class="btn xs" data-fd="join" data-room="${hmEsc(v.room)}" data-id="${hmEsc(v.id)}">JOIN THEIR GAME</button></div>`;
 return h}
{const l0=olLobby;olLobby=function(){l0.apply(this,arguments);try{const e=$('ol');if(!e)return;const h=fdLobbyHtml();
  if(h){const t=e.querySelector('h1');if(t)t.insertAdjacentHTML('afterend',h);else e.insertAdjacentHTML('afterbegin',h)}}catch(x){quiet('fd:olLobby',x)}}}
{const x0=olExit;olExit=function(){fdCancelSent();return x0.apply(this,arguments)}}
{const s0=olStartGame;olStartGame=function(){const r=s0.apply(this,arguments);try{if(OL.room&&OL.room.teams&&OL.room.teams.g)fdCancelSent()}catch(e){quiet('fd:olStartGame',e)}return r}}
try{addEventListener('pagehide',()=>{try{if(FD.sent&&OL.on&&OL.room&&OL.room.phase==='lobby')fdCancelSent()}catch(e){quiet('fd:on pagehide',e)}})}catch(e){quiet('fd:start',e)}
/* I: a red dot on MENU in a game while something waits; a line at the top of the MENU sheet says what */
function fdWaiting(){try{if(!acEmail())return[];const a=fdInvList().map(v=>v.n+' wants to play');for(const q of FD.rq||[])a.push(q.n+' sent a friend request');return a}catch(e){return[]}}
setInterval(()=>{try{const b=$('bMenu');if(b)b.classList.toggle('mdot',fdWaiting().length>0&&!!GMD)}catch(e){quiet('fd:start',e)}},1500);
{const p0=pzDraw;pzDraw=function(){p0.apply(this,arguments);try{const w=fdWaiting();if(!w.length)return;const l=$('gpz').querySelector('.lab');if(l)l.insertAdjacentHTML('afterend',`<div class="sm pzfd" role="status">${w.slice(0,2).map(hmEsc).join(' · ')}${w.length>2?' · and more':''}. Answer after the game.</div>`)}catch(e){quiet('fd:pzDraw',e)}}}
document.addEventListener('input',e=>{try{const t=e.target;if(t&&t.id==='fdin'){const v=t.value.replace(/[^0-9]/g,'').slice(0,6);if(v!==t.value)t.value=v}}catch(x){quiet('fd:on input',x)}});   /* v5.17 (#254 4): digits only */
document.addEventListener('keydown',e=>{try{if(e.key!=='Enter')return;const t=e.target;if(t&&t.id==='fdin'){const b=document.querySelector('[data-fd="add"]');if(b)b.click()}else if(t&&t.id==='fdnk'){const b=document.querySelector('[data-fd="nk"]');if(b)b.click()}}catch(x){quiet('fd:on keydown',x)}});
/* ---- HOME: a red dot on the RANKED tile (and on RANKED's own FRIENDS button) for requests or invites (v5.84, #514), the invite card above everything ---- */
fdDot=()=>{try{const c=fdCache();return acEmail()&&((FD.dot||c.rq|0)>0||fdInvList().length>0)?'<i class="fddot" aria-hidden="true"></i>':''}catch(e){return''}};
{const c0=olHomeCard;olHomeCard=function(){return c0()+fdHomeCard()}}
/* ---- after every ranked result: the rating to the account, the result to the stats ---- */
function rkqRead(){try{const o=JSON.parse(lsGet(RKQ_KEY)||'null');if(o&&o.v===1&&Array.isArray(o.q)&&typeof o.l==='string')return o}catch(e){/*fine: storage*/}
 const A='abcdefghijklmnopqrstuvwxyz0123456789';let l='';for(let i=0;i<10;i++)l+=A[Math.floor(Math.random()*36)];return{v:1,l,q:[]}}
function rkqWrite(o){try{lsSet(RKQ_KEY,JSON.stringify(o))}catch(e){/*fine: storage*/}}
function rkStatOf(a,me,op,how){const rk=(G&&G.rk)||{},d={dv:2,lg:{type:'ranked'},g:{pts_for:me|0,pts_against:op|0,overtime:G&&G.ot?1:0},
 rk:{ranked:true,r0:a.r0==null?null:a.r0,r1:a.r1,pl:a.pl?1:0,ff:how==='ff'?1:0,lv:Math.round(a.lv*100)/100,boost:Math.round((rk.boost||0)*100)/100,margin:clamp((me|0)-(op|0),-20,20),spd:Math.round((rk.spd||0)*100)/100,ot:G&&G.rkOt?G.rkOt:0}};
 try{if(how!=='ff'&&G&&G.st){const s=G.st;d.st={att:s.att|0,comp:s.comp|0,pyd:s.pyd|0,ryd:s.ryd|0,to:s.to|0,sacks:s.sacks|0}}}catch(e){quiet('fd:rkStatOf',e)}
 return JSON.stringify(d)}
function rkqAdd$(dj){const o=rkqRead();const A='abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';let id='';for(let i=0;i<20;i++)id+=A[Math.floor(Math.random()*62)];o.q.push({id,d:dj});o.q=o.q.slice(-30);rkqWrite(o)}
const RKQ={busy:0,next:0};
async function rkqRun$(){if(RKQ.busy||window.__SQOFF||Date.now()<RKQ.next)return;
 try{if(!sqRead().on)return}catch(e){quiet('fd:rkqRun$',e)}
 if(!(window.__RKQTEST||(cgHostOK()&&navigator.onLine!==false&&!CG.stale)))return;
 RKQ.busy=1;try{let o=rkqRead();for(const it of o.q.slice(0,10)){
   try{await FD_IO.send(it.id,{d:it.d,v:String(APP_VERSION),f:'k',l:o.l,s:2})}catch(e){if(!(e&&e.code==='permission-denied'&&it.tr)){it.tr=1;rkqWrite(o);RKQ.next=Date.now()+60000;break}}   /* a refused second try: the first one landed */
   o=rkqRead();o.q=o.q.filter(x=>x.id!==it.id);rkqWrite(o)}}
 finally{RKQ.busy=0}}
onRankedResult('send',{after({a,me,op,how}){
 try{rkqAdd(rkStatOf(a,me,op,how));setTimeout(()=>{rkqRun().catch(()=>{})},50)}catch(e){quiet('fd:rkApply',e)}
 try{if(acEmail())setTimeout(()=>{fdConn().then(c=>fdSync(c)).catch(()=>{})},60)}catch(e){quiet('fd:rkApply',e)}}});
/* the RANKED screen syncs the rating first when signed in (quietly; nothing changes when the cloud can't be read) */
{const o0=rkOpen;rkOpen=function(msg){o0.apply(this,arguments);try{if(acEmail()&&acOk()&&!FD.busy){const r0=rkLoad().r;fdConn().then(c=>fdSync(c)).then(()=>{if(fdOvOn('rk')&&rkLoad().r!==r0){const e=$('rk');if(e)e.innerHTML=rkHtml(msg)}}).catch(()=>{})}}catch(e){quiet('fd:rkOpen',e)}}}
/* signing in on the FRIENDS screen opens the list; signing out forgets it */
{const a0=acRefresh;acRefresh=function(){a0.apply(this,arguments);try{if(!acEmail()){FD.me=null;FD.list=null;FD.invs=[];FD.dot=0;if(FD.st==='ok')FD.st='out'}else if(fdOvOn('fd')&&FD.st==='out'&&!FD.busy)fdOpen()}catch(e){quiet('fd:acRefresh',e)}}}
/* ---- start-up: ?friend=CODE opens FRIENDS with the code ready; invites are looked for now and then on a menu screen ---- */
function fdBoot(){try{const q=new URLSearchParams(location.search),c=String(q.get('friend')||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,8)||null;   /* a 6-digit code; an old letter code says "not found" */
  if(q.has('friend')){q.delete('friend');const s=q.toString();history.replaceState(null,'',location.pathname+(s?'?'+s:'')+location.hash)}
  if(c){FD.pre=c;setTimeout(()=>{try{fdOpen()}catch(e){quiet('fd:fdBoot',e)}},400)}}catch(e){quiet('fd:fdBoot',e)}}
try{fdBoot()}catch(e){quiet('fd:start',e)}
try{setInterval(fdTick,2500);   /* v5.18 (#261 E, H) */
 document.addEventListener('visibilitychange',()=>{try{if(!document.hidden&&acEmail())fdPoll()}catch(e){quiet('fd:on visibilitychange',e)}});
 addEventListener('online',()=>{try{rkqRun().catch(()=>{})}catch(e){quiet('fd:on online',e)}});setTimeout(()=>{try{rkqRun().catch(()=>{})}catch(e){quiet('fd:start',e)}},4000)}catch(e){quiet('fd:start',e)}
/* ---- DELETE MY ACCOUNT: everything above, my side and the friends' sides that point at me (da.js calls this) ---- */
async function fdWipe$(ad,uid,r){const T=(fn)=>daTry(r,fn),L=async(c,f)=>{try{return await ad.listWhere(c,f,uid)}catch(e){return[]}};
 for(const col of['invites','friendReqs'])for(const f of['from','to'])for(const d of await L(col,f))await T(()=>ad.del(col+'/'+d.id));
 let fl=[];try{fl=await ad.list('friends/'+uid+'/list')}catch(e){fl=[]}
 for(const d of fl){await T(()=>ad.del('friends/'+d.id+'/list/'+uid));await T(()=>ad.del('friends/'+uid+'/list/'+d.id))}
 let p=null;try{const g=await ad.get('profiles/'+uid);p=g&&g.exists?g.data:null}catch(e){p=null}
 if(p){if(p.code)await T(()=>ad.del('friendCodes/'+p.code));await T(()=>ad.del('profiles/'+uid))}
 FD.me=null;FD.list=null;FD.st='';try{lsDel(FD_KEY)}catch(e){/*fine: storage*/}}
try{queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{FD,FD_IO,fdShow,fdSendInvite,fdLobbyLine,fdLobbyHtml,fdCrossed,fdInvList,fdWaiting,fdCancelSent,fdToast,fdFriendsLive,fdInvFrom,fdLoad,fdSync,fdCreate,fdRename,fdAddLook,fdSend,fdAccept,fdDecline,fdRemove,fdInvite,fdPoll,fdJoin,fdNope,fdOpen,fdHtml,fdHomeCard,fdDot,fdWipe,fdTick,fdNickWhy,fdCodeNorm,fdCodeNew,rkqRead,rkqRun,rkStatOf,fdPaint,fdPopup,fdCacheSet})}catch(e){quiet('fd:start',e)}})}catch(e){quiet('fd:start',e)}
}
