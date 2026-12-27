/* own names hidden (#556): 131 names stay in this file, 79 are for the others. A new name another file needs: add it to the let line, and a function also to the f=f$ line. */
let OL_PICK,OL_AWAY,OL_CONN,OL,OLG,olgLoad,olLog,olgStart,olgSt,olgChk,olgPing,olgWrite,olgReport,olUrl,olKeyGet,olNm,olCol,olUni,olMe,olTeam,olMsg,olSend,olGone,olCreate,olPreview,olIn,olApply,olSt,olRecapEv,olRoute,olSnap,olHand,olPat,olHalfW,olEnd,olPicked,olLeaveBtn,olLobby,olMyV,olVerState,olVerHtml,olFin,olLeave,olHomeCard,olExit,olTick,olCard,olStartGame,olBoot,LK,LV,lkEnc,lkDec,lkUp,lkDrop,lkTryAgain,lkEnts,lkSnapEv,lkTick,lkEndEv,lkRxEv,lvGhost,lvStep,lvDraw,lvHold,lkBN,lkFxSend,lkSfx,lkPreTick,olLinkK,OLT,olTurn,olTurnTxt,olPlaying,olBarModel,olBarSync,lkTagSync,lkStatus,drawDefOv;
{olgLoad=olgLoad$;olLog=olLog$;olgStart=olgStart$;olgSt=olgSt$;olgChk=olgChk$;olgPing=olgPing$;olgWrite=olgWrite$;olgReport=olgReport$;olUrl=olUrl$;olKeyGet=olKeyGet$;olUni=olUni$;olMe=olMe$;olMsg=olMsg$;olSend=olSend$;olGone=olGone$;olCreate=olCreate$;olPreview=olPreview$;olIn=olIn$;olApply=olApply$;olSt=olSt$;olRecapEv=olRecapEv$;olRoute=olRoute$;olSnap=olSnap$;olHand=olHand$;olPat=olPat$;olHalfW=olHalfW$;olEnd=olEnd$;olPicked=olPicked$;olLobby=olLobby$;olVerState=olVerState$;olVerHtml=olVerHtml$;olFin=olFin$;olLeave=olLeave$;olHomeCard=olHomeCard$;olExit=olExit$;olTick=olTick$;olCard=olCard$;olStartGame=olStartGame$;olBoot=olBoot$;lkEnc=lkEnc$;lkDec=lkDec$;lkDrop=lkDrop$;lkTryAgain=lkTryAgain$;lkEnts=lkEnts$;lkSnapEv=lkSnapEv$;lkTick=lkTick$;lkEndEv=lkEndEv$;lkRxEv=lkRxEv$;lvGhost=lvGhost$;lvStep=lvStep$;lvDraw=lvDraw$;lvHold=lvHold$;lkBN=lkBN$;lkFxSend=lkFxSend$;lkSfx=lkSfx$;lkPreTick=lkPreTick$;olLinkK=olLinkK$;olTurn=olTurn$;olTurnTxt=olTurnTxt$;olPlaying=olPlaying$;olBarModel=olBarModel$;olBarSync=olBarSync$;lkTagSync=lkTagSync$;lkStatus=lkStatus$;drawDefOv=drawDefOv$;
/* ---------- v1.99 PLAY A FRIEND (online exhibition, step 1) ----------
   Two phones, one room (Firestore doc rooms/{code}), turn based: the DEFENSE phone picks a DEFD scheme (the v1.83 pick screen), the OFFENSE phone then plays the snap live with the
   normal engine, writes the new state + recap in ONE write, and the roles swap whenever the ball changes hands. Nothing here touches leagues, saves, scoring, the game log, backup codes,
   cloud save or the mid-game snapshot: the game runs on a throwaway league (S.sbx) exactly like the v1.92 exhibition. The firebase SDK is only loaded when a button on the
   PLAY A FRIEND card is tapped. Every hook in the rest of the game is guarded by OL.on, so solo play is unchanged.
   Codes are 5 digits since v2.12. Room doc (about 1.3 KB): schema, created, expires, settings{lv,dr,q}, teams{h,g}{n,c,u}, seats{h,g}{u,t}, n (+1 on every state write), phase (lobby|pick|pat|play|half|over),
   st (game state, s = write counter), pk{s,d} (defense pick), rc (latest recap), lv (who left).
   phase meaning: pick = the defense (st.po is the OFFENSE) must pick; play = the pick is in, the offense is playing the snap; pat = offense chooses XP or two; half = halftime shown by st.po. ---------- */
const OL_GONE=60000;   /* v3.58: one minute of nothing heard: YOUR FRIEND MAY HAVE LEFT (WAIT / LEAVE) */
const OL_KEY='pixelPigskin.room',OL_URL='https://chipperbaily.github.io/pixel-pigskin/',OL_TTL=11.8*3600e3;OL_PICK=30;const OL_PING=20000;OL_AWAY=30000;const OL_NOPICK=45000;OL_CONN=10000; /* v2.97: OL_AWAY is the one 'nothing heard from the other phone' limit (the STILL WAITING line); OL_CONN is how long CONNECTING may show */
OL={sl:0,on:false,code:'',seat:'',uid:'',exp:0,room:null,n:-1,s:0,snap:0,fp:'h',q:[],pumping:false,unsub:null,seq:0,off:false,rcSeen:0,rcPend:null,rcBusy:false,force:false,go:false,
 vk:'',vAt:0,pickAt:0,seen:{t:0,at:0},hbAt:0,tm:null,busy:false,pre:'',lc:0,over:false,fin:false,routed:false,wcount:0,early:0,wd:false,bk:0,bnSeen:'',ap:{}}; /* t2: early = the snap counter I went to the field for before the pick; wd = still waiting for the defense's pick (snap locked); bk = banner counter; bnSeen = last link banner shown (s:k) */
const olO=()=>OL.seat==='h'?'g':'h';
/* ---------- v2.96 ONLINE LOG (for the problem report; no game behavior changes) ----------
   A ring buffer of the last 60 events of the online room (mm:ss since the room opened, a tag, a short detail), mirrored into ONE device key (pixelPigskin.onlog, at most 6000 characters,
   newest kept) so it survives a reload. Cleared when a NEW room is created or joined, not when a room is left and not on a rejoin of the same room. Room code, versions, scores, states and
   error codes only: no names, no ids, no tokens, no SDP, no ICE candidates. The report (rp.js) prints it as ONLINE ROOM and ONLINE LOG. Never part of a save, backup, export, cloud copy or stats upload. */
const OLG_KEY='pixelPigskin.onlog',OLG_N=60,OLG_CH=6000;
OLG={m:null,sc:{},dd:{},oj:false,q:false,wf:false,lk:'',pt:'',nopick:'',pcd:''};
function olgLoad$(){if(OLG.m)return OLG.m;try{const o=JSON.parse(lsGet(OLG_KEY)||'null');if(o&&o.v===1&&typeof o.c==='string'&&Array.isArray(o.l))OLG.m=o}catch(e){/*fine: storage*/}return OLG.m}
function olgSave(){try{const m=OLG.m;if(!m)return;let t=JSON.stringify(m);while(t.length>OLG_CH&&m.l.length>1){m.l.shift();t=JSON.stringify(m)}lsSet(OLG_KEY,t)}catch(e){quiet('ol:olgSave',e)}}
const olgT=ms=>{const t=Math.max(0,Math.round(ms/1000));return String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')};
const olgC=v=>String(v==null?'':v).toUpperCase().replace(/[^A-Z0-9 +\-.:()\/=,&]/g,'').slice(0,90);
function olLog$(tag,det){try{const m=olgLoad();if(!m)return;m.l.push(olgT(Date.now()-m.t0)+' '+olgC(tag)+(det?' '+olgC(det):''));while(m.l.length>OLG_N)m.l.shift();olgSave()}catch(e){quiet('ol:olLog$',e)}}
function olgStart$(code,seat,how){try{let m=olgLoad();const role=seat==='h'?'HOST':'GUEST';
  if(how==='REJOIN'&&m&&m.c===String(code))m.r=role;
  else m=OLG.m={v:1,c:String(code),r:role,t0:Date.now(),mv:String(APP_VERSION),ov:'',sn:0,sd:0,rf:0,gp:0,ls:'',l:[]};
  OLG.sc={};OLG.dd={};OLG.oj=false;OLG.q=false;OLG.wf=false;OLG.lk='';OLG.pt='';OLG.nopick='';OLG.pcd='';OLG.lv='';
  olLog(how==='REJOIN'?'ROOM REJOIN':how==='JOINED'?'ROOM JOINED':'ROOM CREATED','CODE '+code+' '+role);olLog('VERSION','MINE '+APP_VERSION)}catch(e){quiet('ol:olgStart$',e)}}
const olgP=(h,g)=>{const mh=OL.seat==='h';return mh?h+'-'+g:g+'-'+h};  /* a score as mine-theirs */
function olgIce(){try{const pc=LK.pc;return(pc?'ICE '+pc.iceConnectionState+' CONN '+pc.connectionState:'NO PC')+' ST '+(LK.st?LK.st.readyState:'NONE')+' EV '+(LK.ev?LK.ev.readyState:'NONE')}catch(e){return'UNKNOWN'}}
function olgSt$(st,how,ph){try{const m=olgLoad();if(!m||!st||typeof st.s!=='number')return;OLG.sc[st.s]=[st.h,st.g];if(st.s>m.sn)m.sn=st.s;
  let q='';try{q=qLbl(G)}catch(e){quiet('ol:olgSt$',e)}
  const dn=st.pt?'TRY':st.d+' & '+(st.f>=100?'GOAL':Math.max(1,Math.round(st.f-st.l)));
  olLog('SNAP '+st.s,how+' '+(ph||'')+' '+(st.po===OL.seat?'OFFENSE':'DEFENSE')+' '+dn+' SCORE '+olgP(st.h,st.g)+' '+q+' '+Math.round(st.q)+'S')}catch(e){quiet('ol:olgSt$',e)}}
function olgChk$(st,src){try{const m=olgLoad();if(!m||!st||typeof st.s!=='number')return;const mine=OLG.sc[st.s];
  if(mine&&(mine[0]!==st.h||mine[1]!==st.g)){const k=st.s+src+st.h+'-'+st.g;if(OLG.dd[k])return;OLG.dd[k]=1;m.sd++;olLog('SCORE DIFF','SNAP '+st.s+' MINE '+olgP(mine[0],mine[1])+' OTHER '+olgP(st.h,st.g)+' VIA '+src)}}catch(e){quiet('ol:olgChk$',e)}}
function olgPing$(){try{if(!olgLoad()||!OL.s||!OLG.sc[OL.s])return{};const p=OLG.sc[OL.s];return{s:OL.s,h:p[0],g:p[1]}}catch(e){return{}}}  /* the ping carries the state score I hold for my newest snap */
function olgPingIn(e){try{if(typeof e.s==='number'&&typeof e.h==='number'&&typeof e.g==='number')olgChk({s:e.s,h:e.h,g:e.g},'PING')}catch(x){quiet('ol:olgPingIn',x)}}
function olgLink(){try{if(!OL.on||OL.fin||!olgLoad())return;const up=lkUp(),k=up?'UP':LK.was?'LOST':'NONE';if(k===OLG.lk)return;const was=OLG.lk;OLG.lk=k;const m=OLG.m;m.ls=k==='UP'?'LIVE':k==='LOST'?'LOST':'NOT UP';
  if(k==='UP')olLog(was==='LOST'?'LINK BACK UP':'LINK UP','LIVE');else if(k==='LOST')olLog('LINK LOST',olgIce())}catch(e){quiet('ol:olgLink',e)}}
function olgWrite$(ok,e,w){try{if(!olgLoad())return;if(ok){if(OLG.wf){OLG.wf=false;olLog('WRITE OK AGAIN')}return}
  const c=olgC((e&&(e.code||e.cgKind))||(cgKind?cgKind(e):'')||'ERROR').replace(/ /g,'-'),den=cgKind(e)==='denied';if(den)OLG.m.rf++;
  if(OLG.wf)return;OLG.wf=true;olLog(den?'WRITE REFUSED':'WRITE FAILED',c+' ('+(w||'ROOM')+')')}catch(x){quiet('ol:olgWrite$',x)}}
function olgReport$(){try{const m=olgLoad();if(!m)return null;let ln='NOT UP';
  if(OL.on&&!OL.fin)ln=lkUp()?'LIVE':LK.was?'LOST':'NOT UP';else ln=(m.ls||'NOT UP')+' (ROOM ENDED)';
  const head='ONLINE ROOM: CODE '+m.c+', ROLE '+m.r+', LINK STATE NOW '+ln+', MY VERSION '+m.mv+', OTHER VERSION '+(m.ov||'UNKNOWN')+', SNAPS PLAYED '+m.sn+', SCORE DIFFS '+m.sd+', REFUSED WRITES '+m.rf+', SNAP JUMPS '+m.gp;
  return{head,lines:m.l.slice()}}catch(e){return null}}
for(const ev of['online','offline'])window.addEventListener(ev,()=>{if(OL.on)olLog('PAGE',ev.toUpperCase())});
document.addEventListener('visibilitychange',()=>{if(OL.on)olLog('PAGE',document.hidden?'HIDDEN':'VISIBLE')});
window.addEventListener('pagehide',e=>{if(OL.on)olLog('PAGE','PAGEHIDE'+(e&&e.persisted?' (KEPT)':''))});
window.addEventListener('pageshow',e=>{if(OL.on)olLog('PAGE','PAGESHOW'+(e&&e.persisted?' (RESTORED)':''))});
const olWaitMs=ms=>new Promise(r=>setTimeout(r,ms));
/* ----- codes (v2.12): 5 digits, the first 1 to 9 (90,000 codes), shown as typed with no dash. Old 6-character codes (v1.99 to v2.11) are no longer made or accepted by the game; the Firestore rule still accepts both patterns. ----- */
function olMake(){const d=[];while(d.length<5){const b=new Uint8Array(16);crypto.getRandomValues(b);for(const x of b){if(d.length>=5)break;if(!d.length){if(x<243)d.push(1+x%9)}else if(x<250)d.push(x%10)}}return d.join('')} /* no modulo bias: 243 = 27 x 9, 250 = 25 x 10 */
/* v5.18 (#261 C): the link to this page (beta shares /beta/); off the game's own hosts it is the live address */
function olUrl$(){try{if(cgHostOK()&&/^https?:$/.test(location.protocol))return location.origin+location.pathname.replace(/[^/]*$/,'')}catch(e){quiet('ol:olUrl$',e)}return OL_URL}
function olNorm(t){const s=String(t||'').replace(/[^0-9]/g,'');return/^[1-9][0-9]{4}$/.test(s)?s:null}
const olFmt=c=>String(c);
/* the one device-wide key. It is NOT part of any save, backup, export, cloud copy or problem report. */
function olKeyGet$(){try{const o=JSON.parse(lsGet(OL_KEY)||'null');if(o&&o.v===1&&olNorm(o.c)&&(o.s==='h'||o.s==='g')&&o.x>Date.now())return o;if(o)lsDel(OL_KEY)}catch(e){quiet('ol:olKeyGet$',e)}return null}
const olKeyPut=()=>{lsSet(OL_KEY,JSON.stringify({v:1,c:OL.code,s:OL.seat,x:OL.exp}))};
const olKeyDrop=()=>lsDel(OL_KEY);
/* ----- team identity from the room (anything that arrives from the other phone is cleaned before use) ----- */
const olHex=v=>typeof v==='string'&&/^#[0-9a-fA-F]{6}$/.test(v);
olNm=v=>String(v==null?'':v).replace(/[^\x20-\x7e]/g,'').replace(/[<>&"]/g,'').trim().slice(0,22)||'TEAM';
const olTxt=(v,n)=>String(v==null?'':v).toUpperCase().replace(/[^A-Z0-9 +\-.'!?:,()\/\n]/g,'').slice(0,n||90);
olCol=c=>c&&olHex(c.c)&&olHex(c.d)?{c:c.c,d:c.d}:{c:'#3b6fd8',d:'#1c3877'};
function olUni$(u,col){const d=defaultUni(col),o={};
 for(const k of['helmet','jersey','pants','socks']){o[k]={};for(const f in d[k])o[k][f]=u&&u[k]&&olHex(u[k][f])?u[k][f]:d[k][f]}
 for(const k of['shoes','gloves','outline'])o[k]=u&&olHex(u[k])?u[k]:d[k];return o}
function olMe$(){const sel=xhLeague();xhTeams(sel);const t=sel.L.teams[XH.me],c=olCol(t.col);return{n:olNm(t.name),c,u:olUni(lgUni(t),c)}}
const olTeam0=k=>{const t=OL.room&&OL.room.teams&&OL.room.teams[k];return t?{name:olNm(t.n),col:olCol(t.c),uni:olUni(t.u,olCol(t.c))}:{name:'FRIEND',col:olCol(null),uni:olUni(null,olCol(null))}};
/* v3.58: when the two teams look too alike (jerseys or team colors under delta E 25, the TEAM COLOR AUTO-FIX test), the GUEST wears its second uniform (or white, if that is still too close).
   It is worked out from the room's two teams only, so both phones always agree; the per-phone AUTO-FIX setting does not apply online. */
let OLCC={k:'',v:null};
function olGuestAlt(){try{const T=OL.room&&OL.room.teams;if(!T||!T.h||!T.g)return null;const key=JSON.stringify([T.h,T.g]);if(OLCC.k===key)return OLCC.v;
 const h=olTeam0('h'),g=olTeam0('g'),close=(a,b)=>jClose(a,b)<25;let v=null;
 if(close(h.uni.jersey.main,g.uni.jersey.main)||close(h.col.c,g.col.c)){let u=awayUni(g.uni,g.col);
  if(close(h.uni.jersey.main,u.jersey.main)||close(h.col.c,u.jersey.main)){const m=czMk('#ffffff',g.col.c,'WHITE');u={helmet:m.helmet,jersey:m.jersey,pants:m.pants,socks:m.socks,gloves:g.uni.gloves,shoes:g.uni.shoes,outline:g.uni.outline}}
  v={uni:u,col:{c:u.jersey.main,d:u.jersey.trim||g.col.c}}}
 OLCC={k:key,v};return v}catch(e){return null}}
olTeam=k=>{const t=olTeam0(k);if(k==='g'){const a=olGuestAlt();if(a){t.uni=a.uni;t.col=a.col}}return t};
/* ----- the firebase calls (all through the v1.78 loader: lazy SDK, anonymous sign-in, 10 s limits) ----- */
async function olSdk(){if(!cgHostOK())throw{cgKind:'host'};const s=await cgT(cgLoad());OL.uid=await cgT(cgUid(s));return s}
function olErr(e){const k=cgKind(e);olMsg(k==='host'?'Online play only works on the game\'s own web address':e&&e.olText?e.olText:k==='quota'?CQ.TXT:k==='denied'?'The cloud refused this. Check the date and time on your device, then try again.':cgNoNet,true)}
function olMsg$(t,bad){const m=$('olmsg');if(m){m.textContent=sc(t||'');m.className='sm '+(bad?'bad':'good')}}
async function olFetch(code){const s=await olSdk();const sn=await cgT((s.X.getDocFromServer||s.X.getDoc)(s.X.doc(s.db,'rooms',code)));return sn.exists()?sn.data():null}
async function olTx(fn){const s=await olSdk(),ref=s.X.doc(s.db,'rooms',OL.code);
 return cgT(s.X.runTransaction(s.db,async tx=>{const sn=await tx.get(ref);if(!sn.exists())return{r:'gone'};
  const cur=sn.data(),o=fn(cur);if(o.r)return o;const up=Object.assign({},o.up);if(!o.hb)up.n=cur.n+1;tx.update(ref,up);return{r:'ok'}}),12000)}
/* the write queue: a snap never waits for the network. A result that cannot be written is kept and retried every few seconds (small OFFLINE chip). */
function olSend$(job){OL.q.push(job);olPump()}
async function olPump(){
 if(OL.pumping)return;OL.pumping=true;
 try{while(OL.q.length&&OL.on){
  try{const r=await olTx(OL.q[0].fn);
   if(r.r==='gone'){olGone();break}
   OL.q.shift();OL.wcount++;olChip(false);olgWrite(true)}
  catch(e){olgWrite(false,e,OL.q[0]&&OL.q[0].w);if(cgKind(e)==='denied'){OL.q.shift();olGone();break}olChip(true);await olWaitMs(3000)}}}
 finally{OL.pumping=false}}
async function olFlush(ms){const t=Date.now();while(OL.q.length&&Date.now()-t<ms){olPump();await olWaitMs(100)}}
function olChip(on){OL.off=!!on;try{const c=$('olchip');if(c)c.style.display=on&&OL.on?'block':'none'}catch(e){quiet('ol:olChip',e)}}
function olGone$(){if(OL.fin)return;OL.gone=1;olLog('ROOM GONE','DOCUMENT MISSING, EXPIRED OR WRITE REFUSED');olKeyDrop();OL.q=[];olFin('This game is no longer available (it may have expired).')}
async function olSub(){
 const q=++OL.seq;if(OL.unsub){try{OL.unsub()}catch(e){quiet('ol:olSub',e)}OL.unsub=null}
 const retry=()=>setTimeout(()=>{if(OL.on&&q===OL.seq)olSub()},4000);
 try{const s=await olSdk();if(q!==OL.seq||!OL.on)return;
  olLog('LISTENER','START');OL.unsub=s.X.onSnapshot(s.X.doc(s.db,'rooms',OL.code),sn=>{if(q!==OL.seq)return;olChip(false);if(sn.exists())olIn(sn.data());else olGone()},er=>{if(q!==OL.seq)return;OL.unsub=null;olChip(true);olLog('LISTENER','ERROR '+olgC((er&&er.code)||'UNKNOWN').replace(/ /g,'-'));retry()})
 }catch(e){olChip(true);retry()}}
function olStop(){OL.seq++;if(OL.unsub){olLog('LISTENER','STOP');try{OL.unsub()}catch(e){quiet('ol:olStop',e)}OL.unsub=null}if(OL.tm){clearInterval(OL.tm);OL.tm=null}}
function olResume(){if(!OL.on||document.hidden||OL.fin)return;
 olFetch(OL.code).then(d=>{if(d)olIn(d)}).catch(()=>{});olSub();olPump()}
document.addEventListener('visibilitychange',olResume);window.addEventListener('pageshow',olResume);
/* ----- create / join / rejoin ----- */
async function olCreate$(){
 if(OL.busy||OL.on)return;OL.busy=true;olMsg('CONNECTING...');
 try{const me=olMe(),s=await olSdk(),now=Date.now(),exp=now+OL_TTL;
  for(let i=0;i<5;i++){
   const code=olMake(),ref=s.X.doc(s.db,'rooms',code);
   const doc={schema:1,created:now,expires:s.X.Timestamp.fromMillis(exp),settings:{lv:XH.diff,dr:!!XH.flip,q:XH.q},teams:{h:me},seats:{h:{u:OL.uid,t:now},g:{u:'',t:0}},n:0,phase:'lobby'};
   if(!OL.noV)doc.seats.h.v=olMyV();   /* v3.97: my version in the room (rules without seats.*.v refuse it: then sent without, and nobody is blocked) */
   let ok;try{ok=await cgT(s.X.runTransaction(s.db,async tx=>{const sn=await tx.get(ref);if(sn.exists())return false;tx.set(ref,doc);return true}))}
   catch(e0){if(!doc.seats.h.v)throw e0;OL.noV=true;delete doc.seats.h.v;olLog('VERSION','ROOM REFUSED THE VERSION FIELD, SENT WITHOUT');ok=await cgT(s.X.runTransaction(s.db,async tx=>{const sn=await tx.get(ref);if(sn.exists())return false;tx.set(ref,doc);return true}))}
   if(ok){olEnter(code,'h',exp,doc,'CREATED');return}}
  throw{cgKind:'net'}
 }catch(e){olErr(e)}finally{OL.busy=false}}
function olEnter(code,seat,exp,doc,how){
 Object.assign(OL,{on:true,code,seat,exp,room:doc,n:-1,s:0,snap:0,fp:'h',q:[],rcSeen:0,rcPend:null,rcBusy:false,vk:'',over:false,fin:false,routed:false,wcount:0,hbAt:0,seen:{t:0,at:Date.now()},lc:0,early:0,wd:false,bk:0,bnSeen:'',bothAt:0,left:0,gone:0,ov:'',pAt:0});
 olgStart(code,seat,how||'REJOIN');OL.ap={};LK.was=false;LK.t0=0;LK.code='';LK.gave=false;LK.tries=0;LK.trying=0;LK.pingAt=0;lvStop();LV.deadS=-1;LV.s=-1;LV.preDead=-1;olKeyPut();olSub();if(!OL.tm)OL.tm=setInterval(olTick,1000);olIn(doc)}
async function olPreview$(code0){ /* JOIN GAME: look at the room, show the host's team, let the guest pick their own. v5.18 (#261 B): an invite passes the code itself (no #olin needed) */
 if(OL.busy||OL.on)return;const inp=$('olin'),code=olNorm(code0!=null?code0:inp&&inp.value);
 if(!code){olMsg(inp&&!String(inp.value||'').replace(/\s/g,'')?"Type your friend's 5-number code first.":'That code looks wrong. It has 5 numbers.',true);return}
 OL.busy=true;olMsg('CONNECTING...');
 try{const d=await olFetch(code);
  if(!d||!d.teams||!d.seats||(d.expires&&d.expires.toMillis&&d.expires.toMillis()<Date.now()))throw{olText:'No game with that code, or it has expired.'};
  if(d.seats.h.u===OL.uid||d.seats.g.u===OL.uid){olEnter(code,d.seats.h.u===OL.uid?'h':'g',d.expires.toMillis(),d,'REJOIN');return} /* your own room: that is a rejoin */
  if(d.phase!=='lobby'||d.seats.g.u)throw{olText:d.seats.g.u?'That game already has two players.':'That game has already started.'};
  OL.pv={code,d};olJoinView()
 }catch(e){olErr(e)}finally{OL.busy=false}}
async function olJoin(){
 const pv=OL.pv;if(!pv||OL.busy||OL.on)return;OL.busy=true;olMsg('JOINING...');
 try{const me=olMe();OL.code=pv.code;const now=Date.now();
  const seat=()=>{const g={u:OL.uid,t:now};if(!OL.noV)g.v=olMyV();return g};   /* v3.97: my version in the room */
  let r;try{r=await olTx(cur=>{if(cur.phase!=='lobby'||cur.seats.g.u)return{r:'taken'};return{up:{'teams.g':me,'seats.g':seat()}}})}
  catch(e0){if(OL.noV)throw e0;OL.noV=true;olLog('VERSION','ROOM REFUSED THE VERSION FIELD, SENT WITHOUT');r=await olTx(cur=>{if(cur.phase!=='lobby'||cur.seats.g.u)return{r:'taken'};return{up:{'teams.g':me,'seats.g':seat()}}})}
  if(r.r==='gone')throw{olText:'No game with that code, or it has expired.'};
  if(r.r!=='ok')throw{olText:'That game already has two players.'};
  const d=await olFetch(pv.code);OL.pv=null;olEnter(pv.code,'g',d.expires.toMillis(),d,'JOINED')
 }catch(e){OL.code='';olErr(e)}finally{OL.busy=false}}
async function olRejoin(){
 const k=olKeyGet();if(OL.busy||OL.on)return;if(!k){olMsg('No game to rejoin.',true);renderHome();return}
 OL.busy=true;olMsg('CONNECTING...');
 try{OL.code=k.c;const d=await olFetch(k.c);
  if(!d||!d.seats||!d.seats[k.s]||d.seats[k.s].u!==OL.uid||(d.expires&&d.expires.toMillis()<Date.now())){olKeyDrop();OL.code='';renderHome();olMsg('That game is gone.',true);return}
  olEnter(k.c,k.s,k.x,d,'REJOIN')
 }catch(e){OL.code='';olErr(e)}finally{OL.busy=false}}
/* ----- a new snapshot of the room */
function olIn$(d){
 if(!OL.on||!d||typeof d.n!=='number')return;
 if(d.expires&&d.expires.toMillis&&d.expires.toMillis()<Date.now()&&!OL.fin){olGone();return}   /* v3.58: an expired room ends the game */
 if(d.phase==='over'&&d.lv&&d.lv!==OL.seat&&!OL.fin){OL.room=d;OL.n=d.n;OL.left=1;olLog('OPPONENT LEFT','ROOM SAYS SO (LV)');olFin('YOUR FRIEND LEFT.');return}   /* v3.58: the leave ends the game at once, whatever screen is up */
 if(d.phase==='lobby'&&d.seats&&d.seats.g&&d.seats.g.u&&LK.code!==OL.code)lkStart();
 else if(d.phase!=='lobby'&&d.phase!=='over'&&d.seats&&d.seats.g&&d.seats.g.u&&LK.code!==OL.code&&lkCan()){OL.room=OL.room||d;lkAttach()}   /* v3.58: a game already under way (REJOIN): listen for the link, lkHeal tries at once */ /* v2.12: both seats are taken and the game has not started: set up the live link in the background, once per game */
 if(d.seats&&d.seats.g&&d.seats.g.u&&!OL.bothAt)OL.bothAt=Date.now();
 const o=d.seats&&d.seats[olO()];if(o&&o.t!==OL.seen.t){OL.seen={t:o.t,at:Date.now()};OLG.q=false}
 if(o&&o.u&&!OLG.oj){OLG.oj=true;olLog('OPPONENT','IN ROOM')}
 if(d.lv&&d.lv!==OL.seat&&OLG.lv!==d.lv){OLG.lv=d.lv;olLog('OPPONENT LEFT','ROOM SAYS SO (LV)')}
 if(d.st&&d.phase!=='lobby')olgChk(d.st,'ROOM');
 if(d.n<OL.n)return;
 const same=d.n===OL.n;OL.room=d;OL.n=d.n;if(same&&OL.routed)return;
 OL.routed=true;olRoute();olBarSync()}
/* ----- the game state <-> the engine ----- */
/* v5.36 (#300 stage 2): the room state is the engine's between-plays state (eng.js engState / engLoad) with the seats mapped: h / g = host / guest, po = who has the ball, fp = who had the
   first possession, b = the ball's hash (new in v5.36, optional in the rules: an old phone's state without it loads as the middle). In overtime the first state written carries
   the toss winner as po, so otf (who had the ball first) is taken from it when this phone enters overtime. */
function olApply$(st){
 const me=OL.seat,mh=me==='h',was=!!G.ot;
 engLoad({me:mh?st.h:st.g,op:mh?st.g:st.h,qme:mh?st.qh:st.qg,qop:mh?st.qg:st.qh,clock:st.q,los:st.l,down:st.d,fd:st.f,half:!!st.hf,ot:!!st.ot,pat:!!st.pt,
  first:st.fp===me?'me':'opp',poss:st.po===me?'me':'opp',bd:st.b,otf:st.ot?(was&&G.otf?G.otf:st.po===me?'me':'opp'):null});OL.fp=st.fp}
function olSt$(po){const e=engState(),mh=OL.seat==='h';
 return{s:++OL.s,po,h:mh?e.me:e.op,g:mh?e.op:e.me,qh:mh?e.qme:e.qop,qg:mh?e.qop:e.qme,q:e.clock,l:e.los,d:e.down,f:e.fd,hf:e.half?1:0,ot:e.ot?1:0,pt:e.pat?1:0,fp:OL.fp,b:e.bd}}
/* the recap that rides in the room doc: the engine's RECAP event (showBanner, right after a play of mine: G.recap + the banner's title, sub and color). The room's recap keys are a
   fixed short list (rules rcOK), so only real numbers and strings go in, and offline-only lines stay out. Firestore refuses undefined. v5.36: an engine event, not a call from showBanner. */
const OL_RCK=['k','kind','play','def','look','gain','tgt','route','side','air','yac','by','why','ttt','dir','ret','dist','ok'];   /* the rules' rcOK list (firestore.rules), minus s / bt / bs / bc */
function olRecapEv$(d){if(!OL.on||OL.force||!d||!d.rc)return false;const c=d.rc,o={};
 for(const k of OL_RCK){const v=c[k];if(typeof v==='number'?isFinite(v):typeof v==='string')o[k]=typeof v==='string'?v.slice(0,48):v}o.bt=String(d.t||'').slice(0,40);o.bs=String(d.sub||'').slice(0,90);if(olHex(d.col))o.bc=d.col;
 OL.rcPend=o;return true}
function olRcOut(s){const p=OL.rcPend;OL.rcPend=null;return p?Object.assign({s},p):null}
function olJob(phase,st){
 const up={phase,st},rc=olRcOut(st.s);if(rc)up.rc=rc;up['seats.'+OL.seat+'.t']=Date.now();OL.rcSeen=Math.max(OL.rcSeen,st.s);OL.hbAt=Date.now();lkSt(phase,st,rc); /* t2: the same state goes over the link at the same moment (the room write is queued as before) */
  olgSt(st,'WRITE',phase);return{w:'PHASE ST'+(rc?' RC':''),fn:cur=>cur.phase==='over'||(cur.st&&cur.st.s>=st.s)?{r:'done'}:{up}}}
function olBuildS(d){
 const s=lgNew(lgMake('QUICK PLAY','NFL'),0,true),t=s.lg.teams[0],me=olTeam(OL.seat),st=d.settings||{};
 t.name=me.name;t.col=me.col;delete t.wd;t.uni=me.uni;
 s.name=me.name;s.r={qb:4,wr:4,rb:4,ol:4,def:4,k:4};delete s.ro;delete s.uni;s.names=nmRoster(); /* the same standard ratings for both teams: every position 4 (the league average team is about 3.7) */
 delete s.id;s.sbx=1;s.qLen=[60,90,150].includes(st.q)?st.q:90;s.flip=st.dr!==false;s.diff=clamp(Math.round(+st.lv)||5,1,10);return s}
function olStart(d){ /* build the throwaway league and the game, with no banner chain: the room decides who has the ball */
 const me=OL.seat,ot=olO(),o=olTeam(ot),s=olBuildS(d);
 if(!XH.prev)XH.prev=S;S=s;resetSprites();
 EXH={o:{name:o.name,off:4,def:4,col:o.col,uni:o.uni,id:null},home:null};
 startGame();G.bn=null;G.online=true;try{unisSet();resetSprites()}catch(x){quiet('ol:olStart',x)}   /* v3.58: the uniforms again, now that the game is online (the room decides a clash) */
 G.label='PLAY A FRIEND';G.mode='olwait';DC.on=false;OL.s=0;OL.snap=0;OL.over=false;OL.fin=false;OL.fp=d.st.fp;
 OL.rcSeen=d.st.s>1&&d.rc?d.rc.s:0;updCtl();olChip(OL.off)}
function olSnapGo(d){ /* I have the ball and the pick is in: apply the state and play it as a normal pre-snap */
 const st=d.st;OL.wd=false;OL.snap=st.s;if(st.s>OL.s){olApply(st);OL.s=st.s;olgSt(st,'APPLY',d.phase)}
 {const pd=slDec(d.pk&&d.pk.s===st.s&&typeof d.pk.d==='string'?d.pk.d:'');DEFFORCE=pd.id||null;OL.sl=pd.sl}   /* v3.76: the pick may carry the slant (one letter after the scheme id) */
 OL.vk='';show(null);OL.go=true;try{setPresnap()}finally{OL.go=false;DEFFORCE=null}}
/* ----- routing ----- */
function olRoute$(){
 if(OL.rcBusy)return;
 if(lvHold())return; /* v2.12: a live view on screen holds the new state (and its banner) until the play has been drawn, 3 s at most */
 const d=OL.room;if(!d)return;
 if(d.phase!=='lobby'&&d.phase!=='over'&&d.st&&d.st.s<OL.s)return; /* t2: a room copy older than the state already applied (a state that came by the link first): ignore it */
 if(d.phase==='lobby'){olLobby();return}
 if(d.phase==='over'&&!d.st){olFin(d.lv&&d.lv!==OL.seat?'YOUR FRIEND LEFT.':'');return}
 const st=d.st;if(!st)return;
 if(!G||!G.online){if(d.phase==='over'){olFin();return}olStart(d)}
 if(d.phase==='over'&&OL.over)return;
 const me=OL.seat,mine=st.po===me,rd=st.s>OL.s;
 if(rd){if(OL.s>0&&st.s>OL.s+1){const mm=olgLoad();if(mm){mm.gp++;olLog('SNAP JUMP','FROM '+OL.s+' TO '+st.s)}}olApply(st);OL.s=st.s;olgSt(st,'APPLY',d.phase)}
 const rc=d.rc;
 if(rd&&rc&&rc.s===st.s&&rc.s>OL.rcSeen){OL.rcSeen=rc.s;olRecap(rc,d);return}
 olView(d,rd)}
function olView(d,rd){
 const st=d.st,me=OL.seat,mine=st.po===me,key=d.phase+':'+st.s+(mine?'o':'d');
 if(d.phase==='over'){olFin();return}
 if(d.phase==='pick'){if(OL.snap===st.s)return; /* t2: already picked (defense) or already on the field (offense) for this state: the room copy is a no-op */
  if(mine){if(OL.vk!==key&&lkUp()&&olEarly(st,key))return;olWaitView(key)}else olPickView(key)}
 else if(d.phase==='pat'){if(mine){if(rd&&G.mode==='olwait'){G.pat=false;OL.vk='';show(null);G.mode='patchoice';updCtl()}}else olWatchView(key,'Is choosing an extra point or two')}
 else if(d.phase==='play'){if(mine){if(OL.early===st.s){if(OL.wd)olEarlyPk(d.pk&&d.pk.s===st.s&&typeof d.pk.d==='string'?d.pk.d:'',st.s)}else if(OL.snap!==st.s)olSnapGo(d)}else{OL.snap=st.s;olWatchView(key,'IS RUNNING THE PLAY')}}
 else if(d.phase==='half'){if(mine){if(rd&&G.mode!=='half'){OL.vk='';show(null);OL.quiet=true;try{showHalf(secondHalf)}finally{OL.quiet=false}}}else olWatchView(key,'HALFTIME',true)}}
/* the recap of the play the OTHER phone just ran: the same banner renderer, always with the detail lines */
function olRecap(rc,d){
 olAp('rc',d.st.s);const st=d.st;let t='',sb='';
 try{
  if(rc.k==='toss'){t='COIN TOSS';sb=(st.fp===OL.seat?'YOU':G.opp.name)+' RECEIVE'+(st.fp===OL.seat?'':'S')+' THE OPENING KICK'}
  else{const c=Object.assign({},rc);t=olTxt(c.bt,40);sb=olTxt(c.bs,90).replace(/THEIR BALL AT (YOUR|THEIR|MIDFIELD)/,(m,w)=>'YOUR BALL AT '+(w==='YOUR'?'THEIR':w==='THEIR'?'YOUR':w)).replace(/OPPONENT BALL/g,'YOUR BALL').replace(/OPPONENT \+2/g,'YOUR TEAM +2');
   if(c.kind!=='pick6'&&!/YOUR/.test(sb)&&sb.indexOf('\n')<0)sb=G.opp.name.slice(0,16)+(sb?' - '+sb:'');
   for(const k of['s','bt','bs','bc','k'])delete c[k];c.dview=1;G.recap=c;RC_SHOW=true;OL.force=true}   /* v3.79: dview = the defense phone reads it (YOUR SLANT GUESSED ...) */
 }catch(e){quiet('ol:olRecap',e)}
 OL.rcBusy=true;OL.vk='';show(null);try{formation();cam.x=camTarget()}catch(e){quiet('ol:olRecap',e)}
 showBanner(t||'NEXT PLAY',sb,1.4,()=>{OL.rcBusy=false;OL.force=false;G.recap=null;olRoute()},olHex(rc.bc)?rc.bc:'#ffd400')}
/* ----- boundaries written by the phone that has the ball ----- */
function olSnap$(){ /* a pre-snap is due on my side: write the state, then wait for the pick. t2: with the link up I do not wait on a text screen: I go to the field at once (olEarly). */
 const st=olSt(OL.seat);G.mode='olwait';G.poss='me';updCtl();olSend(olJob('pick',st));const key='pick:'+st.s+'o';if(!(lkUp()&&olEarly(st,key)))olWaitView(key,st)}
function olHand$(start){ /* the engine says the other team gets the ball (oppPossession, after its own time-up and halftime checks): the roles swap and I become the defense.
   v5.36: the new series is the engine's (p3.js newSeries); this only writes the state and shows the pick view. */
 newSeries(Math.round(start));G.mode='olwait';G.poss='opp';updCtl();const st=olSt(olO());olSend(olJob('pick',st));olPickView('pick:'+st.s+'d',st)}
function olPat$(){olSend(olJob('pat',olSt(OL.seat)))}
function olHalfW$(){olSend(olJob('half',olSt(OL.seat)))}
function olEnd$(){if(OL.over)return;OL.over=true;G.mode='over';updCtl();const st=olSt(OL.seat);OL.room=Object.assign({},OL.room,{phase:'over',st}); /* the final screen shows the state I am writing, not the last one I received */
 olSend(olJob('over',st));olFin()}
/* the defense phone's pick (the v1.83 pick screen; AUTO = the game picks) */
function olPicked$(){
 if(!DC.on)return;DC.on=false;const sel=DC.sel,vm=/^pick:(\d+)d$/.exec(OL.vk||''),s=vm?+vm[1]:OL.room.st.s,d0=sel==='auto'?dcAutoPick():String(sel).slice(0,8),d=slEnc(d0,DC.sl|0);DC.sl=0;   /* v3.76: the slant goes with the call */   /* v3.59: the AUTO pick shown on the screen (drawn when it opened), also when the 30 s timer runs out */ /* t3: AUTO is decided on this phone (a weighted random scheme), so the pick is always a real scheme and this phone can show it */
 
 G.dcLast=sel==='auto'?null:sel;show(null);G.mode='olwait';
 olSend({w:'PK',fn:cur=>{if(!cur.st||cur.phase==='over'||cur.st.s>s||cur.phase==='play')return{r:'done'};if(cur.st.s<s||cur.phase!=='pick')return{r:'stale'};
  const up={phase:'play',pk:{s,d}};up['seats.'+OL.seat+'.t']=Date.now();return{up}}});
 OL.snap=s;OL.hbAt=Date.now();OL.pAt=Date.now();lkEvSend({n:'PK',s,d}); /* t2: the pick goes over the link at the same moment as the room write */
 if(lkUp()&&lvPre(s)){lvDefOv(d0);return} /* t2: the field (pre-snap stream) instead of the text frame */
 olWatchView('play:'+s+'d','IS RUNNING THE PLAY')}
function olPickFor(){ /* offense side, after 45 s of no pick: play it with AUTO, nothing is written for the other phone */
 const d=OL.room;if(!d||d.phase!=='pick'||d.st.po!==OL.seat)return;olLog('PICK FOR THEM','USED, SNAP '+d.st.s);
 if(OL.early===d.st.s){olEarlyPk('',d.st.s);return} /* t2: already on the field: AUTO for them */
 OL.wd=false;OL.snap=d.st.s;DEFFORCE=null;OL.vk='';show(null);OL.go=true;try{setPresnap()}finally{OL.go=false}}
/* ----- views ----- */
function olFrame(h){const e=$('ol');if(!e)return;lvStop();e.innerHTML=h;show('ol')}
olLeaveBtn='<button class="oltl" data-ol="leave">LEAVE ROOM</button>';
const olHomeBtn='<button class="btn alt trb" data-ol="home">HOME</button>';   /* v5.24 (#262): the top-right HOME of the lobby and JOIN GAME; the same code as LEAVE ROOM / BACK */
function olHomeTap(){if(!OL.room){OL.pv=null;OL.code='';renderHome();show('menu');return}   /* JOIN GAME: BACK */
 const both=!!(OL.room.teams&&OL.room.teams.g);if(!both){olLeave();return}   /* waiting alone: leave straight away (cancels the invite, as LEAVE ROOM) */
 const m=$('olmsg');if(m){m.innerHTML=`<div class="olhq" role="alert">${sc('LEAVE THIS GAME?')}<div class="row"><button class="btn" data-ol="homey">LEAVE</button><button class="btn alt" data-ol="homen">STAY</button></div></div>`;m.style.color=''}}   /* v3.58: a small text button, away from CALL IT */
function olScore(st){const me=OL.seat,mh=me==='h',a=mh?st.h:st.g,b=mh?st.g:st.h,mn=olTeam(me).name,on=olTeam(olO()).name;
 return`<div class="olsc"><span>${hmEsc(mn)}</span> <b>${a} - ${b}</b> <span>${hmEsc(on)}</span></div><div class="sm">${sc(`${xpQ({ot:!!st.ot,qLen:G.qLen,clock:st.q})}`)}</div>`}
function olDown(st){if(st.pt)return'TWO-POINT TRY';const tg=st.f>=100?'GOAL':Math.max(1,Math.round(st.f-st.l));return ORD[st.d-1]+' & '+tg+' - '+(st.po===OL.seat?'YOUR':'THEIR')+' BALL AT '+spotTxt(st.l)}
function olNew(key){if(OL.vk===key)return false;OL.vk=key;OL.vAt=Date.now();OL.lc=0;OL.lastSt=null;OL.lastBt=null;return true}
function olWaitView(key,st0){
 const st=st0||OL.room.st;   /* v3.58: the state just written (the room copy may still be the one before the play) */if(!olNew(key))return;G.mode='olwait';updCtl();
 olFrame(`<h1 class="mh">YOUR BALL</h1>${olScore(st)}<div class="sm" style="color:var(--c-acc)">${sc(`${hmEsc(olDown(st))}`)}</div>
 ${olLeaveBtn}`)}
function olWatchView(key,what,half){
 const st=OL.room.st;if(!olNew(key))return;G.mode='olwait';updCtl();olLog('WATCHING','SNAP '+st.s+(half?' HALFTIME':' AS DEFENSE')+', LINK '+(lkUp()?'UP':'NOT UP'));
 olFrame(`<h1 class="mh">${half?'HALFTIME':'YOUR DEFENSE'}</h1>${olScore(st)}<div class="sm" style="color:var(--c-acc)">${sc(`${hmEsc(olDown(st))}`)}</div>
 ${olLeaveBtn}`)}
function olPickView(key,st0){
 const st=st0||OL.room.st;if(!olNew(key))return;olAp('pv',st.s);OL.pickAt=Date.now();
 G.dcStyles=null;dcAsk(st.l)}
function olLobby$(){
 const d=OL.room,host=OL.seat==='h',h=olTeam('h'),g=d.teams&&d.teams.g?olTeam('g'):null,link=olUrl()+'?room='+OL.code;
 const sw=t=>`<span style="display:inline-block;width:.9em;height:.9em;background:${t.col.c};border:.12em solid ${t.col.d};vertical-align:-.1em;margin-right:.35em"></span>${hmEsc(String(t.name).toUpperCase())}`;   /* v5.26 (#291 2): team names in capitals as everywhere else, outside the sentence-case call */
 olFrame(`${olHomeBtn}<h1 class="mh">PLAY A FRIEND</h1>
 ${host?`<div class="row"><button class="btn" data-ol="share">SHARE</button></div><div class="sm ollink">${olLinkHtml(link)}</div>`:''}
 <div class="sm">${sw(h)}${host?' (you)':' (host)'}</div>${g?`<div class="sm">${sw(g)}${host?'':' (you)'}</div>`:''}
 ${host&&g?`<div class="oljn" role="status"><i style="background:${g.col.c};border-color:${g.col.d}"></i>${hmEsc(g.name)} JOINED</div>`:''}
 <div class="sm">${sc(`${hmEsc('EQUAL TEAMS - LEVEL '+((d.settings&&d.settings.lv)||5)+' - '+((d.settings&&d.settings.q)||90)+'S QUARTERS')}`)}</div>
 ${olVerHtml(d)}
 <div class="row">${host?`<button class="btn" data-ol="start" ${g&&!olVerState(d)?'':'disabled'}>START GAME</button>`:''}</div><div class="sm" id="olmsg"></div>${g?olLeaveBtn:''}`)}
/* ----- v3.97 ONLINE VERSION CHECK (bulletin #29). Each phone writes its version and play-library size into its seat as v ('3.97|71'). In the lobby, when both seats are taken and
   the versions differ, both phones say so and START is blocked: the newer phone asks the friend to update, the older one gets TAP TO UPDATE. A friend with no v (a version
   before 3.97) counts as older. If my own seat has no v (the room rules refused it), the check is off: nobody is blocked. Beta and stable count only by version. */
olMyV=()=>String(APP_VERSION)+'|'+((typeof NFLC!=='undefined'&&NFLC.length)|0);
function olVerState$(d){try{d=d||OL.room;const S2=d&&d.seats,me=S2&&S2[OL.seat],o=S2&&S2[olO()];if(!me||!o||!o.u||!me.v)return null;
 if(o.v===me.v)return null;const[mv,ml]=String(me.v).split('|'),[ov,ol]=String(o.v||'0|0').split('|');
 let c=o.v?nvCmp(ov,mv):-1;if(!c)c=(+ol||0)>(+ml||0)?1:(+ol||0)<(+ml||0)?-1:0;if(!c)return null;
 return{ov:o.v?ov:'',newer:c<0}}catch(e){return null}}   /* newer = mine is the newer one */
function olVerHtml$(d){const v=olVerState(d);if(!v)return'';
 const who=v.ov?'YOUR FRIEND IS ON V'+hmEsc(v.ov)+'.':'Your friend is on an older version.';
 return `<div class="oljn olver" role="alert">${sc(who+' BOTH PHONES NEED THE SAME VERSION.')}</div>`
  +(v.newer?`<div class="sm">${sc('ASK YOUR FRIEND TO UPDATE: CLOSE AND REOPEN THE GAME, THEN TAP THE UPDATE BAR.')}</div>`
   :`<div class="row"><button class="btn" data-ol="upd">TAP TO UPDATE</button></div><div class="sm">${sc('YOUR SPOT IN THE GAME IS KEPT: AFTER THE UPDATE, TAP REJOIN.')}</div>`)}
function olJoinView(){
 const pv=OL.pv,h=pv.d.teams.h,hc=olCol(h.c),sel=xhLeague();xhTeams(sel);
 olFrame(`${olHomeBtn}<h1 class="mh">JOIN GAME ${olFmt(pv.code)}</h1><div class="sm">${sc('HOST:')} <span style="display:inline-block;width:.9em;height:.9em;background:${hc.c};border:.12em solid ${hc.d};vertical-align:-.1em;margin-right:.35em"></span>${hmEsc(String(olNm(h.n)).toUpperCase())}</div>
 <div class="sm">${sc(`PICK YOUR TEAM (FROM THE LEAGUE ON THE QUICK PLAY SCREEN)`)}</div><div class="row"><select id="olT" style="min-width:20em;max-width:100%">${xhOpts(sel,XH.me,-1)}</select></div>
 <div class="row"><button class="btn" data-ol="joingo">JOIN THIS GAME</button><button class="btn xs alt" data-ol="back">BACK</button></div><div class="sm" id="olmsg"></div>`)}
function olFin$(why){
 if(OL.fin&&!why)return;olLog('GAME ENDED',why?olgC(why).slice(0,40):'FINAL SCREEN');OL.fin=true;{const d0=OL.room;if(d0&&d0.lv&&d0.lv!==OL.seat)OL.left=1;else if(OL.gone)OL.left=2}try{if(DC.on){DC.on=false}}catch(x){quiet('ol:olFin$',x)} /* v2.97: the strip says FRIEND LEFT */OL.wd=false;lvStop();lkClose();olKeyDrop();lkTagSync();OL.vk='fin';if(G){G.mode='over';try{updCtl()}catch(e){quiet('ol:olFin$',e)}}
 const d=OL.room,st=d&&d.st;let h='';
 if(st){const me=OL.seat,mh=me==='h',a=mh?st.h:st.g,b=mh?st.g:st.h,win=a>b,tie=a===b,left=!!OL.left;
  const qa=mh?st.qh:st.qg,qb=mh?st.qg:st.qh,nq=st.ot?5:4,qn=['Q1','Q2','Q3','Q4','OT'].slice(0,nq);
  h=`<div class="sm">${sc(`PLAY A FRIEND · DOES NOT COUNT`)}</div><h1 class="${win?'win':tie?'':'lose'}" style="font-size:2em;${win?'color:var(--c-good);text-shadow:none':''}">${left?'GAME OVER':win?'VICTORY!':tie?'TIE GAME':'DEFEAT'}</h1>
  <div style="font-size:1.4em">${hmEsc(olTeam(me).name)} ${a} - ${b} ${hmEsc(olTeam(olO()).name)}</div>
  <div class="dv" style="width:100%;max-width:34em"><table><tr><td></td>${qn.map(q=>`<td>${q}</td>`).join('')}<td>T</td></tr><tr class="me"><td>${hmEsc(abPair(olTeam(me).name,olTeam(olO()).name)[0])}</td>${qn.map((q,i)=>`<td>${(qa||[])[i]||0}</td>`).join('')}<td><b>${a}</b></td></tr><tr><td>${hmEsc(abPair(olTeam(me).name,olTeam(olO()).name)[1])}</td>${qn.map((q,i)=>`<td>${(qb||[])[i]||0}</td>`).join('')}<td><b>${b}</b></td></tr></table></div>`}
 else h=`<div class="sm">${sc(`PLAY A FRIEND`)}</div><h1 class="mh">GAME OVER</h1>`;
 if(why&&!OL.left)h+=`<div class="sm" style="color:var(--c-acc)">${sc(`${hmEsc(why)}`)}</div>`;
 olFrame(h+(OL.left?`<div class="sm">${sc(OL.left===2?'THE ROOM IS CLOSED OR HAS EXPIRED. THE SCORE ABOVE IS FINAL.':'YOUR FRIEND LEFT. THE SCORE ABOVE IS FINAL.')}</div><div class="row"><button class="btn" data-ol="exit">OK</button></div>`:'<div class="row"><button class="btn" data-ol="exit">LEAVE</button></div>'))}   /* v3.58: OK back to EXHIBITION */
/* leaving: tells the other phone, forgets the room, goes back to the EXHIBITION tab. No snapshot, log, credits or league change. */
async function olLeave$(){ /* v3.58: the leave is written to the room FIRST, straight away (not behind other queued writes), whether or not the link is up; it also goes over the link when the link is up */
 if(!OL.on||OL.leaving)return;OL.leaving=1;olLog('I LEFT','LEAVE GAME BUTTON'+(OL.fin||(OL.room&&OL.room.phase==='over')?' (GAME ALREADY OVER)':' (ROOM CLOSE SENT)'));
 try{if(!OL.fin&&OL.room&&OL.room.phase!=='over'){const me=OL.seat,job={w:'PHASE LV',fn:cur=>cur.phase==='over'?{r:'done'}:{up:{phase:'over',lv:me}}};
  lkEvSend({n:'LV',who:me});
  let done=false;try{const r=await cgT(olTx(job.fn),6000);done=!!r;olLog('I LEFT','ROOM CLOSE WRITTEN')}catch(e){olLog('I LEFT','ROOM CLOSE FAILED, QUEUED')}
  if(!done){OL.q.unshift(job);olPump();await olFlush(3000)}}}finally{OL.leaving=0}
 olExit()}
/* v3.58: a game in progress is never hidden: a card on HOME and MY LEAGUES while a live room key is kept */
function olHomeCard$(){try{if(OL.on)return'';const k=olKeyGet();if(!k)return'';
 return`<div class="olhc" role="region" aria-label="Online game in progress"><span class="olhct">Online game in progress, code ${olFmt(k.c)}</span><span class="olhcb"><button class="btn" data-ol="hrj">REJOIN</button><button class="btn xs alt" data-ol="hlv">${OL.hlc&&Date.now()-OL.hlc<4000?'TAP AGAIN TO LEAVE':'LEAVE'}</button></span></div>`}catch(e){return''}}
/* v3.58: LEAVE from the HOME card (no room open on this phone): write the leave, forget the key */
async function olLeaveKey(){const k=olKeyGet();if(!k){renderHome();return}
 try{const s=await olSdk(),ref=s.X.doc(s.db,'rooms',k.c);await cgT(s.X.runTransaction(s.db,async tx=>{const sn=await tx.get(ref);if(!sn.exists())return;const cur=sn.data();if(cur.phase==='over'||!cur.seats||!cur.seats[k.s]||cur.seats[k.s].u!==OL.uid)return;tx.update(ref,{phase:'over',lv:k.s,n:cur.n+1})}),8000)}catch(e){quiet('ol:olLeaveKey',e)}
 olKeyDrop();OL.hlc=0;try{const t=$('ttl');if(t&&t.classList.contains('on'))ttlShow(true);else renderHome()}catch(x){quiet('ol:olLeaveKey',x)}}
function olExit$(){
 olLog('I LEFT','BACK TO MENU');olStop();lvStop();lkClose();olKeyDrop();const was=OL.on;OL.on=false;OL.fin=true;OL.wd=false;OL.early=0;OL.q=[];OL.room=null;OL.pv=null;olChip(false);lkTagSync();lkStatus();
 try{xpClose()}catch(e){quiet('ol:olExit$',e)}
 try{xhLeave()}catch(e){HOME.tab='ex';renderHome();show('menu')}}
/* ----- one tick a second: the pick countdown, the other phone's last-seen, the heartbeat ----- */
function olTick$(){
 if(!OL.on||OL.fin)return;const now=Date.now(),d=OL.room;if(!d)return;
 if(OL.vk.indexOf('pick:')===0&&DC.on){const left=Math.max(0,OL_PICK-Math.floor((now-OL.pickAt)/1000)),e=$('olcd');if(e)e.textContent='Pick in '+left;if(left<=0){if(OLG.pcd!==OL.vk){OLG.pcd=OL.vk;olLog('PICK TIMER','30S UP, AUTO CALLED')}dcGo()}}
 const st=d.st,me=OL.seat,hid=document.hidden;
 try{lkHeal(now)}catch(x){quiet('ol:olTick$',x)}   /* v3.58: get the live link back */
 lkTagSync();if(!hid&&lkUp()&&now-LK.pingAt>=LK_PING){LK.pingAt=now;lkEvSend(Object.assign({n:'PG'},olgPing()))} /* t2: quiet mode: a tiny ping on the link stands in for the room heartbeat */
 const expectMe=d.phase==='pick'?st.po!==me:d.phase==='play'?st.po===me:(d.phase==='pat'||d.phase==='half')?st.po===me:false;
 if(!hid&&expectMe&&!OL.q.length&&!lkUp()&&now-OL.hbAt>=OL_PING){OL.hbAt=now;const t=now;OL.q.push({w:'SEATS HB',fn:cur=>cur.phase==='over'?{r:'done'}:{hb:true,up:{['seats.'+me+'.t']:t}}});olPump()}
 lkStatus();
 if(!hid&&d.phase!=='lobby'&&!expectMe&&now-OL.seen.at>=OL_AWAY&&!OLG.q){OLG.q=true;olLog('OPPONENT QUIET',Math.round((now-OL.seen.at)/1000)+'S, NOTHING HEARD')}
 if(!hid&&d.phase==='pick'&&st&&st.po===me&&now-OL.vAt>=OL_NOPICK&&OLG.nopick!==OL.vk){OLG.nopick=OL.vk;olLog('NO PICK YET','45S, PICK FOR THEM BUTTON SHOWN SNAP '+st.s)}}
/* ----- the card on the EXHIBITION tab, and the clicks ----- */
function olCard$(){
 const k=olKeyGet(),pre=OL.pre||'',card='style="flex:none;width:100%;max-width:40em"';
 return`<div class="card" ${card}><h3>PLAY A FRIEND (ONLINE)</h3><div class="sm">${sc(`ONE GAME OVER THE INTERNET, NO ACCOUNT NEEDED. EQUAL TEAMS: ONLY YOUR TEAM'S NAME AND COLORS TRAVEL. NOTHING IS SAVED OR COUNTED.`)}</div>
 <div class="row"><button class="btn" data-ol="create">CREATE GAME</button>${k?`<button class="btn alt" data-ol="rejoin">REJOIN ${olFmt(k.c)}</button>`:''}</div>
 <div class="sm">${sc('GAME CODE')}</div><div class="row"><input id="olin" aria-label="Game code" inputmode="numeric" pattern="[0-9]*" maxlength="5" placeholder="12345" value="${pre?olFmt(pre):''}" autocomplete="off" spellcheck="false" style="width:9em;letter-spacing:.1em"><button class="btn alt" data-ol="join">JOIN GAME</button></div><div class="sm" id="olmsg"></div></div>`}
/* v5.25 (#281 4): the room link under SHARE, without https:// and split only before ?room= (it was broken mid-word at 375 px) */
const olLinkHtml=l=>{const t=String(l).replace(/^https?:\/\//,''),i=t.indexOf('?');return i<0?`<span style="white-space:nowrap">${hmEsc(t)}</span>`:`<span style="white-space:nowrap">${hmEsc(t.slice(0,i))}</span><wbr><span style="white-space:nowrap">${hmEsc(t.slice(i))}</span>`};
async function olShare(){
 const link=olUrl()+'?room='+OL.code,text='Play Pixel Pigskin Football with me. Game code '+olFmt(OL.code)+' - ';
 try{if(navigator.share){await navigator.share({title:'Pixel Pigskin Football',text,url:link});return}}catch(e){if(e&&e.name==='AbortError')return}
 try{await navigator.clipboard.writeText(text+link);olMsg('LINK COPIED',false)}catch(e){olMsg('Could not copy. The link is shown above.',true)}}
function olStartGame$(){
 const d=OL.room;if(!d||d.phase!=='lobby'||!d.teams.g||OL.seat!=='h')return;
 const fp=Math.random()<.5?'h':'g',q=[60,90,150].includes(d.settings.q)?d.settings.q:90;
 const st={s:1,po:fp,h:0,g:0,qh:[0,0,0,0,0],qg:[0,0,0,0,0],q:q*4,l:25,d:1,f:35,hf:0,ot:0,pt:0,fp};
 olSend({fn:cur=>cur.phase!=='lobby'?{r:'done'}:{up:{phase:'pick',st,rc:{s:1,k:'toss',bt:'COIN TOSS'},'seats.h.t':Date.now()}}});lkSt('pick',st,{s:1,k:'toss',bt:'COIN TOSS'});olMsg('STARTING...')}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-ol]');if(!b)return;const a=b.dataset.ol;
 if(a==='create')olCreate();else if(a==='join')olPreview();else if(a==='rejoin')olRejoin();
 else if(a==='joingo'){const s=$('olT');if(s)XH.me=+s.value;olJoin()}
 else if(a==='back'){OL.pv=null;OL.code='';renderHome();show('menu')}
 else if(a==='home')olHomeTap();else if(a==='homey')olLeave();else if(a==='homen'){const m=$('olmsg');if(m)m.innerHTML=''}
 else if(a==='share')olShare();else if(a==='start'){if(olVerState()){olMsg('Both phones need the same version.',true);return}olStartGame()}
 else if(a==='upd'){try{saveNow()}catch(x){quiet('ol:on click',x)}try{(window.__nvReload||(()=>location.reload()))()}catch(x){quiet('ol:on click',x)}}   /* v3.97: the older phone updates from the lobby */else if(a==='exit')olExit();
 else if(a==='pickfor')olPickFor();
 else if(a==='lkretry')lkTryAgain();
 else if(a==='olwait'){OL.mayW=Date.now()+OL_GONE;olBarSync()}
 else if(a==='hlv'){if(!OL.hlc||Date.now()-OL.hlc>4000){OL.hlc=Date.now();b.textContent='TAP AGAIN TO LEAVE'}else olLeaveKey()}
 else if(a==='hrj'){try{hmOpen('ex')}catch(x){HOME.tab='ex';renderHome();show('menu')}olRejoin()}
 else if(a==='leaveg'){try{xpOpen(true)}catch(x){quiet('ol:on click',x)}if(!(typeof XP!=='undefined'&&XP.on)){if(!OL.lc||Date.now()-OL.lc>4000){OL.lc=Date.now();b.textContent='TAP AGAIN TO LEAVE'}else olLeave()}}   /* v5.19 (#270 4): MENU > LEAVE GAME's confirm */
 else if(a==='leave'){if(!OL.lc||Date.now()-OL.lc>4000){OL.lc=Date.now();b.textContent='TAP AGAIN TO LEAVE'}else olLeave()}});
document.addEventListener('change',e=>{if(e.target&&e.target.id==='olT')XH.me=+e.target.value});
document.addEventListener('input',e=>{const t=e.target;if(t&&t.id==='olin'){const v=t.value.replace(/[^0-9]/g,'').slice(0,5);if(v!==t.value)t.value=v}}); /* v2.12: the code box takes digits only */
/* ?room=CODE opens JOIN with the code filled in (never joins by itself); the query is then removed from the address */
function olBoot$(){
 try{const q=new URLSearchParams(location.search),c=olNorm(q.get('room'));
  if(q.has('room')){q.delete('room');const s=q.toString();history.replaceState(null,'',location.pathname+(s?'?'+s:'')+location.hash)}
  if(c){OL.pre=c;HOME.tab='ex';renderHome()}}catch(e){quiet('ol:olBoot$',e)}}

/* ---------- v2.12 LIVE LINK + LIVE VIEW ----------
   One WebRTC link per game between the two phones, set up in the background while the room is still in the lobby (handshake through Firestore rtclink/{code}: 2 writes, no trickle ICE, STUN only).
   The phone with the ball is still the referee: while it plays a snap it sends the position of the 22 players and the ball about 20 times a second on an unreliable data channel (id 0, one 105-byte frame),
   and SNAP / END as JSON on a reliable one (id 1). The DEFENSE phone draws that stream on the real game screen (show(null), render(), the DOM banner) through a ghost object (LV.g: Object.create of the real G, with its own players);
   the real G of the defense phone is never written. If the link is missing, drops, or goes quiet for 1.5 s, the old still frame is shown (nothing else changes). Nothing here is saved or sent anywhere else.
   Frame (little endian): u8 type=1 | u16 seq | u32 host ms | u16 state counter (OL.snap) | 22 x (int16 x*10, int16 y*10) in the order 5 OL, QB, WR1 WR2 WR3 RB TE, 4 DL, 3 LB, 4 DB | ball int16 x*10, y*10, z*10 | u16 clock*10.
   Defender steering later: add a second frame type in lkRxSt/lkEnc below.
   t2 (v2.22-t2): the link is the fast path for what the players see and do; the room stays the official record and the fallback and nothing waits for it. More messages on 'ev' (JSON, each with the snap counter s):
   PK (the defense's pick), ST (the offense's next state + recap, the same objects it writes to the room), BN (the result banner, with the detail lines the offense shows, and its duration), FX (floating word), SF (sound), PG (ping, every 5 s, replaces the room heartbeat),
   SNAP / END as before. A second frame type (type byte 2) is the PRE-SNAP stream: the same layout, about 4 a second while the offense is lined up (and at once when a defender or the formation moves), 20 a second from the snap (type 1) as before.
   Double apply is prevented by the checks the room path already has (st.s against OL.s, rc.s against OL.rcSeen, the view key OL.vk, OL.snap) plus two new ones: a room copy older than the applied state is ignored (olRoute), and a 'pick' room copy is ignored once I have picked / gone to the field for that state (olView). ---------- */
const LK_BUF=100,LK_N=22,LK_HZ=20,LK_STALE=1500,LK_GIVEUP=25000,LK_HDR=9,LK_LEN=LK_HDR+LK_N*4+6+2,LK_PREHZ=4,LK_PRESTALE=6000,LK_PING=5000; /* t2: pre-snap frames come 4 a second, so the no-frames limit before the snap is 6 s (the live limit stays 1.5 s) */
LK={t0:0,code:'',pc:null,st:null,ev:null,unsub:null,ans:0,tm:null,seq:0,acc:0,snapOn:false,was:false,pingAt:0,preAcc:1,preSig:null,mute:0};
LV={on:false,s:-1,snaps:[],offs:[],g:null,last:0,endT:null,drawnAt:0,holdAt:0,ht:0,deadS:-1,f:null,real:null,pre:false,preF:false,preAt:0,preSince:0,preDead:-1,bn:null,bnEnd:0};
/* --- the frame --- */
function lkEnc$(ents,ball,clock,s,ty){
 const b=new ArrayBuffer(LK_LEN),v=new DataView(b);
 v.setUint8(0,ty||1);v.setUint16(1,LK.seq=(LK.seq+1)&0xffff,true);v.setUint32(3,Math.round(performance.now())>>>0,true);v.setUint16(7,s&0xffff,true);
 let o=LK_HDR;for(let i=0;i<LK_N;i++){v.setInt16(o,Math.round(ents[i].x*10),true);v.setInt16(o+2,Math.round(ents[i].y*10),true);o+=4}
 v.setInt16(o,Math.round(ball.x*10),true);v.setInt16(o+2,Math.round(ball.y*10),true);v.setInt16(o+4,Math.round((ball.z||0)*10),true);o+=6;
 v.setUint16(o,Math.max(0,Math.min(65535,Math.round(clock*10))),true);return b}
function lkDec$(buf){
 if(!buf||buf.byteLength!==LK_LEN)return null;const v=new DataView(buf),ty=v.getUint8(0);if(ty!==1&&ty!==2)return null;
 const pos=new Float32Array(LK_N*2);let o=LK_HDR;for(let i=0;i<LK_N*2;i++){pos[i]=v.getInt16(o,true)/10;o+=2}
 const ball=[v.getInt16(o,true)/10,v.getInt16(o+2,true)/10,v.getInt16(o+4,true)/10];o+=6;
 return{ty,seq:v.getUint16(1,true),ht:v.getUint32(3,true),s:v.getUint16(7,true),pos,ball,clock:v.getUint16(o,true)/10}}
/* --- the link --- */
lkUp=()=>!!(LK.st&&LK.st.readyState==='open'&&LK.ev&&LK.ev.readyState==='open');
function lkPC(){
 const o=window.__ppIce,pc=new RTCPeerConnection({iceServers:Array.isArray(o)?o:[{urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302']}]}); /* window.__ppIce = [] is a test hook (no STUN) */
 const st=pc.createDataChannel('st',{negotiated:true,id:0,ordered:false,maxRetransmits:0}),ev=pc.createDataChannel('ev',{negotiated:true,id:1});
 st.binaryType='arraybuffer';st.onmessage=e=>{try{lkRxSt(e.data)}catch(x){quiet('ol:onmessage',x)}};ev.onmessage=e=>{try{lkRxEv(e.data)}catch(x){quiet('ol:onmessage',x)}};
 st.onopen=()=>{try{LK.pingAt=0;olLog('LINK','CHANNEL ST OPEN');lkTagSync()}catch(x){quiet('ol:onopen',x)}};ev.onopen=()=>{try{LK.pingAt=0;olLog('LINK','CHANNEL EV OPEN');lkEvSend({n:'HI',v:String(APP_VERSION)});lkTagSync()}catch(x){quiet('ol:onopen',x)}};
 st.onclose=()=>{try{olLog('LINK','CHANNEL ST CLOSED');lkTagSync()}catch(x){quiet('ol:onclose',x)}};ev.onclose=()=>{try{olLog('LINK','CHANNEL EV CLOSED');lkTagSync()}catch(x){quiet('ol:onclose',x)}};
 pc.oniceconnectionstatechange=()=>{try{olLog('ICE',pc.iceConnectionState)}catch(x){quiet('ol:oniceconnectionstatechange',x)}};pc.onconnectionstatechange=()=>{try{olLog('CONNECTION',pc.connectionState)}catch(x){quiet('ol:onconnectionstatechange',x)}};
 LK.pc=pc;LK.st=st;LK.ev=ev;return pc}
const lkGather=(pc,ms)=>new Promise(res=>{if(pc.iceGatheringState==='complete')return res();const f=()=>{if(pc.iceGatheringState==='complete'){pc.removeEventListener('icegatheringstatechange',f);res()}};pc.addEventListener('icegatheringstatechange',f);setTimeout(res,ms)});
function lkUnsub(){if(LK.unsub){try{LK.unsub()}catch(e){quiet('ol:lkUnsub',e)}LK.unsub=null}}
/* v3.58 LINK RECOVERY. Until v3.57 the link was set up once, in the lobby (LK.code === OL.code blocked any second try, and rtclink/{code} only let the guest answer once).
   A phone that reloaded and rejoined never started a handshake (lkStart ran only in the lobby), and the phone that stayed would not accept one, so both showed NO LIVE LINK for the rest of the game.
   Now: one rtclink listener stays open for the whole game on both phones. The host makes offer number gen (0 = the lobby one, written exactly as before); the guest answers the newest
   offer it has not answered (agen = the gen it answers; not written for gen 0, so the published rules keep working for the first link). The guest asks for a new offer by writing want.
   While a game is on, both seats are taken and the link is down, each phone tries again right away after a REJOIN, then every 15 s, 8 tries at most (TRY AGAIN on the strip starts over).
   The game never waits on any of this: picks, results and the clock keep going through the room document. */
const LK_RETRY=15000,LK_TRIES=8,LK_TRYMS=12000;
Object.assign(LK,{gen:0,agen:-1,docGen:0,wantSeen:0,tries:0,nextAt:0,trying:0,gave:false,wcode:''});
function lkDrop$(){ /* closes the peer connection and its channels only; the rtclink listener stays */
 if(LK.pc)olLog('LINK','CLOSED '+olgIce());if(LK.tm){clearTimeout(LK.tm);LK.tm=null}LK.snapOn=false;
 try{if(LK.st)LK.st.onmessage=null;if(LK.ev)LK.ev.onmessage=null;if(LK.st)LK.st.close();if(LK.ev)LK.ev.close();if(LK.pc)LK.pc.close()}catch(e){quiet('ol:lkDrop$',e)}
 LK.pc=LK.st=LK.ev=null;LK.ans=0;try{lkTagSync()}catch(x){quiet('ol:lkDrop$',x)}}
function lkClose(){lkDrop();lkUnsub();LK.wcode='';LK.trying=0} /* the game is over or left: the listener goes too */
const lkCan=()=>typeof RTCPeerConnection!=='undefined'&&!window.__ppNoLink;
function lkInGame(){const d=OL.room;return!!(OL.on&&!OL.fin&&d&&d.phase!=='lobby'&&d.phase!=='over'&&d.seats&&d.seats.h&&d.seats.h.u&&d.seats.g&&d.seats.g.u)}
function lkInit(){LK.code=OL.code;LK.t0=Date.now();LK.gen=0;LK.agen=-1;LK.docGen=0;LK.wantSeen=Date.now();LK.tries=0;LK.nextAt=0;LK.trying=0;LK.gave=false}
function lkStart(){ /* the lobby, both seats taken: the first link, as before */
 if(LK.code===OL.code||!lkCan())return;
 lkClose();lkInit();const code=OL.code;olLog('LINK','START AS '+(OL.seat==='h'?'OFFER SIDE':'ANSWER SIDE'));
 lkWatch(code);if(OL.seat==='h')lkOffer(code,0).catch(()=>{if(LK.code===code)lkDrop()});
 LK.tm=setTimeout(()=>{LK.tm=null;if(!lkUp())lkDrop()},LK_GIVEUP)}
function lkAttach(){ /* a game already under way (after REJOIN, or a reload): listen, then try at once */
 if(LK.code===OL.code||!lkCan())return;lkClose();lkInit();olLog('LINK','ATTACH IN GAME AS '+(OL.seat==='h'?'OFFER SIDE':'ANSWER SIDE'));lkWatch(OL.code)}
async function lkWatch(code){
 if(LK.wcode===code&&LK.unsub)return;lkUnsub();LK.wcode=code;
 try{const s=await olSdk();if(LK.code!==code)return;const ref=s.X.doc(s.db,'rtclink',code);
  LK.unsub=s.X.onSnapshot(ref,sn=>{try{const d=sn.exists()?sn.data():null;if(!d||LK.code!==code||!OL.on)return;LK.docGen=+d.gen||0;
   if(OL.seat==='h'){
    if(d.answer&&LK.pc&&!LK.ans&&(+d.agen||0)===LK.gen&&(+d.gen||0)===LK.gen){const pc=LK.pc;LK.ans=1;olLog('LINK','ANSWER RECEIVED'+(LK.gen?' (TRY '+LK.gen+')':''));pc.setRemoteDescription(JSON.parse(d.answer)).catch(()=>{if(LK.pc===pc)lkDrop()})}
    if(+d.want>LK.wantSeen){LK.wantSeen=+d.want;olLog('LINK','FRIEND ASKS FOR A NEW LINK');if(!lkUp()&&lkInGame()&&!(LK.trying&&LK.pc)){if(LK.tries>=LK_TRIES)LK.tries=LK_TRIES-1;lkRetry('ASKED')}}}
   else if(d.offer&&!d.answer&&(+d.gen||0)>LK.agen){LK.agen=+d.gen||0;lkAnswer(code,d)}
  }catch(x){quiet('ol:lkWatch',x)}},()=>{if(LK.wcode===code){LK.unsub=null;LK.wcode=''}})}catch(e){if(LK.wcode===code)LK.wcode=''}}
async function lkOffer(code,gen){ /* the host: a new offer (gen 0 = the lobby create, written as before) */
 const s=await olSdk();lkDrop();LK.gen=gen;const pc=lkPC();
 await pc.setLocalDescription(await pc.createOffer());await lkGather(pc,4000);if(LK.pc!==pc)return;
 const ref=s.X.doc(s.db,'rtclink',code),offer=JSON.stringify({type:pc.localDescription.type,sdp:pc.localDescription.sdp});
 if(!gen)await ttlSet(d=>cgT(s.X.setDoc(ref,d)),{schema:1,created:Date.now(),host:OL.uid,offer,guest:null,answer:null},TTL_DAYS.link,cgKind);   /* v4.10: expires in 1 day (da.js) */
 else{try{await cgT(s.X.updateDoc(ref,{offer,answer:null,guest:null,gen,created:Date.now()}))}catch(e){if(cgKind(e)==='denied')throw e;await cgT(s.X.setDoc(ref,{schema:1,created:Date.now(),host:OL.uid,offer,guest:null,answer:null,gen}))}}
 if(LK.pc!==pc)return;olLog('LINK','OFFER SENT'+(gen?' (TRY '+gen+')':''))}
async function lkAnswer(code,d){ /* the guest: answer this offer (any older link is dropped first) */
 const gen=+d.gen||0;olLog('LINK','OFFER RECEIVED'+(gen?' (TRY '+gen+')':''));
 try{const s=await olSdk();lkDrop();if(gen){LK.trying=Date.now();LK.t0=Date.now()}const pc=lkPC();await pc.setRemoteDescription(JSON.parse(d.offer));await pc.setLocalDescription(await pc.createAnswer());await lkGather(pc,4000);if(LK.pc!==pc)return;
  const up={guest:OL.uid,answer:JSON.stringify({type:pc.localDescription.type,sdp:pc.localDescription.sdp})};if(gen)up.agen=gen;
  await cgT(s.X.updateDoc(s.X.doc(s.db,'rtclink',code),up));olLog('LINK','ANSWER SENT'+(gen?' (TRY '+gen+')':''));
  if(gen)setTimeout(()=>{if(LK.pc===pc&&!lkUp()){LK.trying=0;lkDrop()}},LK_TRYMS)}
 catch(e){olLog('LINK','ANSWER FAILED '+olgC((e&&(e.code||e.cgKind))||'ERROR').replace(/ /g,'-'));if(LK.code===code){LK.trying=0;lkDrop()}}}
function lkRetry(why){ /* one new attempt; the host offers, the guest asks for an offer */
 if(!lkInGame()||!lkCan()||lkUp())return false;if(LK.code!==OL.code)lkAttach();
 if(LK.tries>=LK_TRIES){if(!LK.gave){LK.gave=true;olLog('LINK','GAVE UP AFTER '+LK_TRIES+' TRIES')}return false}
 LK.tries++;LK.gave=false;LK.trying=Date.now();LK.t0=Date.now();LK.nextAt=Date.now()+LK_RETRY;const code=OL.code,n=LK.tries;olLog('LINK','TRY '+n+' OF '+LK_TRIES+' ('+why+')');
 lkWatch(code);
 (async()=>{const s=await olSdk();if(OL.seat==='h')await lkOffer(code,Math.max(LK.docGen,LK.gen)+1);
  else{LK.wantSeen=Date.now();await cgT(s.X.updateDoc(s.X.doc(s.db,'rtclink',code),{want:Date.now()}));olLog('LINK','ASKED FOR A NEW OFFER')}})()
  .catch(e=>{olLog('LINK','TRY '+n+' FAILED '+olgC((e&&(e.code||e.cgKind))||'ERROR').replace(/ /g,'-'))});
 setTimeout(()=>{if(LK.tries===n&&LK.trying&&!lkUp()){LK.trying=0;if(OL.seat==='h')lkDrop();lkTagSync()}},LK_TRYMS);
 try{lkTagSync()}catch(x){quiet('ol:lkRetry',x)}return true}
function lkTryAgain$(){LK.tries=0;LK.gave=false;LK.nextAt=0;if(!lkRetry('BUTTON'))lkTagSync()}
function lkHeal(now){ /* from olTick, once a second */
 if(!lkInGame()||!lkCan())return;if(LK.code!==OL.code){lkAttach();LK.nextAt=0}
 if(lkUp()){if(LK.tries||LK.trying||LK.gave){LK.tries=0;LK.trying=0;LK.gave=false}return}
 if(LK.trying&&now-LK.trying>LK_TRYMS+1000)LK.trying=0;
 if(!LK.trying&&!LK.gave&&now>=LK.nextAt)lkRetry(LK.tries?'TIMER':'REJOIN OR LINK LOST')}
/* --- the offense phone: stream the snap --- */
function lkEnts$(){return[...G.ol,G.qb,...G.recs,...G.dl,...G.lb,...G.db]}
function lkSendSt(){try{if(LK.st&&LK.st.readyState==='open'&&OL.on&&G&&G.online){const e=lkEnts();if(e.length===LK_N)LK.st.send(lkEnc(e,curBall(),G.clock,OL.snap))}}catch(x){quiet('ol:lkSendSt',x)}}
function lkEvSend(o){try{if(LK.ev&&LK.ev.readyState==='open')LK.ev.send(JSON.stringify(o))}catch(x){quiet('ol:lkEvSend',x)}}
function lkSnapEv$(){try{if(!OL.on||!G||!G.online||!lkUp())return;LK.snapOn=true;LK.acc=0;LK.preSig=null;lkEvSend({n:'SNAP',s:OL.snap,t:Math.round(performance.now())});lkSendSt()}catch(x){quiet('ol:lkSnapEv$',x)}} /* called by snap() in p2.js */
function lkTick$(dt){if(!LK.snapOn)return;LK.acc+=dt;if(LK.acc<1/LK_HZ)return;LK.acc%=1/LK_HZ;lkSendSt()} /* called by update() in p4.js while G.mode is live (real time, not GAME SPEED) */
function lkEndEv$(){try{if(!LK.snapOn)return;LK.snapOn=false;lkSendSt();lkEvSend({n:'END',s:OL.snap,t:Math.round(performance.now())})}catch(x){quiet('ol:lkEndEv$',x)}} /* called at the top of endPlay() in p3.js */
/* --- the defense phone: receive --- */
function lvReset(s){LV.s=s;LV.snaps=[];LV.offs=[];LV.endT=null;LV.drawnAt=0;LV.holdAt=0;LV.last=0}
function lkRxSt(buf){
 const f=lkDec(buf);if(!f||!OL.on||!G||!G.online)return;
 const d=OL.room,st=d&&d.st;if(!st||st.po===OL.seat||(st.s&0xffff)!==f.s)return; /* only the snap I am watching */
 if(!(d.phase==='play'||(d.phase==='pick'&&OL.snap===st.s)))return; /* t2: also right after my own pick, before the room copy of it has come back */
 if(f.ty===2){lvPreFrame(f,st);return}
 if(LV.deadS===st.s)return;
 if(LV.s!==st.s||LV.pre){const wasPre=LV.pre&&LV.on&&LV.s===st.s;lvReset(st.s);if(wasPre){LV.pre=false;LV.preF=false;if(LV.g){LV.g.lvPre=false;LV.g.hold=false}}} /* the first live frame ends the pre-snap view */
 const last=LV.snaps[LV.snaps.length-1];if(last&&f.ht<=last.ht)return; /* a late or duplicate frame */
 const T=performance.now();f.arr=T;LV.last=T;LV.snaps.push(f);if(LV.snaps.length>40)LV.snaps.shift();
 LV.offs.push(T-f.ht);if(LV.offs.length>100)LV.offs.shift();
 if(!LV.on)lvStart()}
function lkRxEv$(txt){
 const e=JSON.parse(txt);if(!e||!OL.on)return;
 OL.seen.at=Date.now(); /* t2: anything from the other phone over the link shows it is there (the ping stands in for the room heartbeat) */
 const n=e.n;
 if(n==='PG'){olgPingIn(e);return}
 if(n==='LV'){if(!OL.fin){OL.left=1;olLog('OPPONENT LEFT','LINK SAYS SO');olFin('YOUR FRIEND LEFT.')}return}   /* v3.58 */
 if(n==='HI'){try{const v=String(e.v||'').replace(/[^0-9.]/g,'').slice(0,12),m=olgLoad();OL.ov=v;if(m&&v&&m.ov!==v){m.ov=v;olLog('VERSION','OTHER '+v+(v!==String(APP_VERSION)?' (DIFFERENT FROM MINE)':''))}}catch(x){quiet('ol:lkRxEv$',x)}return}
 if(n==='PK'){olLinkPk(e);return}
 if(n==='ST'){olLinkSt(e);return}
 if(n==='BN'){olLinkBn(e);return}
 if(n==='FX'){lvFx(e);return}
 if(n==='SF'){lvSf(e);return}
 const d=OL.room,st=d&&d.st;if(!st||st.s!==e.s)return;
 if(n==='END'&&LV.s===e.s&&typeof e.t==='number')LV.endT=e.t}
/* --- the ghost: the same entities the engine has, dressed for the defense phone's view. The offense is the OTHER team (side op: G.opp's uniform, after the v2.09 swap and outline rule), my defenders are side me. Frame of the offense: it drives the same way on both phones (FLIP is one room setting). --- */
function lvGhost$(){
 const g=Object.create(G),mkp=(k,i,side,fc)=>{const e=mk(k,0,20);dress(e,side,i);e.fc=fc;return e};
 g.ol=[0,1,2,3,4].map(i=>mkp('OL',i,'op',1));g.qb=mkp('QB',0,'op',1);
 g.recs=['WR','WR','WR','RB','TE'].map((k,i)=>{const e=mkp(k,i,'op',1);e.n=i+1;return e});
 g.dl=[0,1,2,3].map(i=>mkp('DL',i,'me',-1));g.lb=[0,1,2].map(i=>mkp('LB',i,'me',-1));g.db=[0,1,2,3].map(i=>mkp('DB',i,'me',-1));
 g.defs=[...g.dl,...g.lb,...g.db];g.play={phase:'lv'};g.mode='live';g.lv=1;g.lvr=G;g.hold=false;g.rev=null;g.lvPre=false;g.bp={x:G.los,y:20,z:0};g.clock=G.clock;return g}
const lvEnts=g=>[...g.ol,g.qb,...g.recs,...g.dl,...g.lb,...g.db];
/* t2: the tag is no longer the live view's; it follows the link (lkTagSync below) */
function lvStart(){
 if(LV.on||!G||!G.online||!OL.on||!LV.snaps.length)return;
 olLog('LIVE VIEW','START SNAP '+LV.s);LV.real=G;LV.g=lvGhost();LV.on=true;LV.f=null;LV.drawnAt=0;LV.holdAt=0;LV.pre=false;LV.preF=false;LV.bn=null;LV.bnEnd=0;
 show(null);lvStep();cam.x=camTarget();lkTagSync()}
function lvStop(){LV.on=false;LV.g=null;LV.f=null;LV.real=null;LV.pre=false;LV.preF=false;LV.bn=null;LV.bnEnd=0;if(LV.ht){clearTimeout(LV.ht);LV.ht=0}try{lkTagSync();lkStatus()}catch(e){quiet('ol:lvStop',e)}}
function lvFall(){ /* back to the still frame, silently; this snap is not tried again */
 olLog('LIVE VIEW','FELL BACK TO STILL FRAME SNAP '+LV.s+', LINK '+(lkUp()?'UP':'NOT UP'));LV.deadS=LV.s;lvStop();lvBack()}
function lvPreFall(){ /* the pre-snap stream is missing or the link is gone: the old text frame (a later live frame may still start the live view) */
 olLog('LIVE VIEW','PRE-SNAP STREAM FELL BACK SNAP '+LV.s+', LINK '+(lkUp()?'UP':'NOT UP'));LV.preDead=LV.s;lvStop();lvBack()}
function lvBack(){ /* t2: show what t1 showed for the snap I picked for; if my own pick has not come back in the room copy yet, never show the pick screen again */
 const d=OL.room;if(!OL.on||!d||!d.st)return;OL.vk='';
 if(d.st.po!==OL.seat&&OL.snap===d.st.s&&(d.phase==='play'||d.phase==='pick'))olWatchView('play:'+d.st.s+'d','IS RUNNING THE PLAY');else olRoute()}
/* the camera: the engine's own follow rules, guessed from where the ball is (the stream has no phase) */
function lvCamF(g,b){
 const near=(e,r)=>Math.hypot(e.x-b.x,e.y-b.y)<r;
 if(b.z<.4){const car=g.recs.find(r=>near(r,1.4));if(car&&!near(g.qb,1.6))return car.x+9;if(near(g.qb,1.6))return g.qb.x+16;const d=g.defs.find(e=>near(e,1.4));if(d)return d.x-5}
 return b.z>=.4?b.x+6:b.x+9}
/* one step per frame (called by update() in p4.js while the live view is on) */
function lvStep$(){
 const g=LV.g,sn=LV.snaps;if(!g)return;
 const T=performance.now();lvBanner(T);lkStatus();
 const rs=OL.room&&OL.room.st&&OL.room.st.s;
 if(LV.bnEnd&&!LV.bn&&rs===LV.s&&T-LV.bnEnd>15000){lvFall();return} /* t2: the banner is over and the next state never came: the waiting screen with its WAIT / LEAVE buttons */
 if(LV.pre){LV.f=G.los+9; /* the normal pre-snap camera */
  if(!LV.bn&&!lkUp()||!LV.bn&&!LV.bnEnd&&T-(LV.preAt||LV.preSince)>LK_PRESTALE)lvPreFall();return}
 if(!lkUp()&&!LV.bnEnd&&!(LV.bn&&LV.bn.on)){lvFall();return} /* t2: the link is gone in the middle of a play: the still frame at once (a banner already on the screen finishes) */
 if(!sn.length)return;
 const pt=T-Math.min(...LV.offs)-LK_BUF;
 let a=sn[0],b=sn[sn.length-1];
 if(pt>=b.ht)a=b;else if(pt>a.ht){for(let i=sn.length-1;i>0;i--){if(sn[i-1].ht<=pt){a=sn[i-1];b=sn[i];break}}}
 const span=b.ht-a.ht,f=span>0?Math.max(0,Math.min(1,(pt-a.ht)/span)):0,mvg=span>0&&pt<b.ht&&!LV.drawnAt?1000/span:0,es=lvEnts(g);
 for(let i=0;i<LK_N;i++){const e=es[i],ax=a.pos[i*2],ay=a.pos[i*2+1],bx=b.pos[i*2],by=b.pos[i*2+1];e.x=ax+(bx-ax)*f;e.y=ay+(by-ay)*f;e.vx=(bx-ax)*mvg;e.vy=(by-ay)*mvg}
 const bl={x:a.ball[0]+(b.ball[0]-a.ball[0])*f,y:a.ball[1]+(b.ball[1]-a.ball[1])*f,z:Math.max(0,a.ball[2]+(b.ball[2]-a.ball[2])*f)};
 g.bp=bl;g.clock=a.clock+(b.clock-a.clock)*f;
 if(!LV.drawnAt){LV.f=lvCamF(g,bl);if(LV.endT!=null&&pt>=LV.endT){LV.drawnAt=T;g.play.phase='done';g.hold=true;if(LV.holdAt){if(LV.ht)clearTimeout(LV.ht);LV.ht=setTimeout(()=>{LV.ht=0;if(OL.on)olRoute()},510)}}} /* the END is on screen: a held banner may go half a second later */
 if(!LV.drawnAt&&T-LV.last>LK_STALE)lvFall(); /* the stream went quiet */
 else if(LV.drawnAt&&!LV.bn&&!LV.bnEnd&&T-LV.drawnAt>6000&&rs===LV.s)lvFall()} /* the play is over but the result never came: show the waiting screen with its WAIT / LEAVE buttons */
/* the real G is swapped for the ghost for the length of one render + banner update, and nothing else (p4.js frame) */
function lvDraw$(){const real=G;G=LV.g;try{render();ghUpdate()}finally{G=real}}
/* the banner waits for the live play: when the new state arrives while the ghost is on, hold it (and the apply that goes with it) until the END has been drawn + 0.5 s, never longer than 3 s after the state arrived. Called at the top of olRoute. */
function lvHold$(){
 if(!LV.on)return false;const d=OL.room,now=Date.now();
 if(!d||!d.st||d.st.s<=LV.s)return false; /* the room still says: this snap is being played */
 const T=performance.now(),hold=ms=>{if(!LV.ht)LV.ht=setTimeout(()=>{LV.ht=0;if(OL.on)olRoute()},ms+10);return true};
 if(LV.bn||LV.bnEnd){ /* t2: the banner came over the link: the new state waits only for that banner to finish (it ends when the offense phone's banner ends) */
  if(LV.bn){const left=(LV.bn.on?LV.bn.end:LV.bn.rdy+LV.bn.secs*1000+1200)-T;if(left>0)return hold(left)}
  lvStop();return false}
 if(LV.pre||!LV.snaps.length||!lkUp()){lvStop();return false} /* t2: nothing was played live (a kick, a punt): nothing to wait for */
 if(!LV.holdAt)LV.holdAt=now; /* fallback (no link banner): the t1 rule, until the END has been drawn + 0.5 s, never longer than 3 s after the state arrived */
 const t=LV.drawnAt?Math.min(LV.holdAt+3000,Date.now()-(performance.now()-LV.drawnAt)+500):LV.holdAt+3000; /* LV.drawnAt is performance time: turn it into a wall-clock time */
 const left=t-now;
 if(left>0)return hold(left);
 lvStop();return false}

/* ---------- t2 (v2.22-t2): the link as the fast path ---------- */
const olNum=v=>typeof v==='number'&&isFinite(v);
const olAp=(k,s)=>{try{const a=OL.ap[s]||(OL.ap[s]={});a[k]=(a[k]||0)+1}catch(e){quiet('ol:olAp',e)}}; /* how many times each screen or state was applied per snap (the tests read OL.ap; nothing is stored or sent) */
/* --- sending (the phone that acts; every send is at the same moment the room write is queued, never instead of it) --- */
function lkSt(ph,st,rc){lkEvSend({n:'ST',ph,st,rc:rc||null})}
function lkBN$(b){ /* the offense phone shows its result banner: the other phone gets the same one now. ns = the counter of the state that will carry the recap in the room (so the room copy is recognised as already shown). */
 try{if(!OL.on||!G||!G.online||!lkUp())return;
  lkEvSend({n:'BN',s:OL.snap,k:++OL.bk,ns:OL.s+1,t:String(b.t||'').slice(0,40),sub:String(b.sub||'').slice(0,90),secs:Math.round(b.left*100)/100,pre:Math.round((b.pre||0)*100)/100,col:olHex(b.col)?b.col:'',kd:G.recap&&G.recap.kind?String(G.recap.kind).slice(0,12):'',dl:Array.isArray(b.dl)?b.dl.slice(0,5).map(x=>String(x).slice(0,80)):null})}catch(x){quiet('ol:lkBN$',x)}}
const LK_FXK={'INTERCEPTED!':'IN','INCOMPLETE':'IC','JUKE!':'JK','BIG GAIN!':'BI','STUFFED!':'ST'};   /* v4.18: BIG GAIN! and STUFFED!; SACK! goes by its colour like BROKEN! */
const LK_FXD={IN:['INTERCEPTED!','#ff6b6b'],IC:['INCOMPLETE','#ff6b6b'],JK:['JUKE!','#ffd400'],BG:['BROKEN!','#4ee08a'],BR:['BROKEN!','#ff6b6b'],BI:['BIG GAIN!','#ffd400'],ST:['STUFFED!','#ff6b6b'],SK:['SACK!','#ff6b6b'],SG:['SACK!','#4ee08a']}; /* the word and its colour are decided here on each phone, only the code and the spot travel */
function lkFxSend$(t,x,y,c){ /* every pop() of a live play */
 if(!LK.snapOn||!OL.on||!G||!G.online||!lkUp())return;
 const k=t==='BROKEN!'?(c==='#4ee08a'?'BG':'BR'):t==='SACK!'?(c==='#4ee08a'?'SG':'SK'):LK_FXK[t];if(!k)return;
 lkEvSend({n:'FX',k,x:Math.round(x*10)/10,y:Math.round(y*10)/10})}
const LK_SFX=['snap','throw','catch','tackle','td','bad','juke'];
function lkSfx$(n){ /* every sound the offense phone makes (the other phone plays it if it is watching and not muted) */
 if(LK.mute||!OL.on||!G||!G.online||G.poss!=='me'||!lkUp()||LK_SFX.indexOf(n)<0)return;
 lkEvSend({n:'SF',k:n})}
/* --- the pre-snap stream (offense phone) --- */
function lkPreSend(){try{if(LK.st&&LK.st.readyState==='open'&&OL.on&&G&&G.online&&G.mode==='presnap'){const e=lkEnts();if(e.length===LK_N){LK.st.send(lkEnc(e,{x:G.los,y:20+BD(),z:0},G.clock,OL.snap,2));return true}}}catch(x){quiet('ol:lkPreSend',x)}return false}
function lkPreSig(){const e=lkEnts();let h=7;for(let i=0;i<e.length;i++)h=(Math.imul(h,31)+Math.round(e[i].x*10)*7+Math.round(e[i].y*10))|0;return h}
function lkPreTick$(dt){ /* called every frame by update(): 4 a second while lined up, and at once whenever someone moves (a new formation, the play call, the defense's look rebuilt after the pick) */
 if(!G||!G.online||G.mode!=='presnap'||!lkUp()){LK.preSig=null;LK.preAcc=1;return}
 LK.preAcc+=dt;const sg=lkPreSig();
 if(sg!==LK.preSig||LK.preAcc>=1/LK_PREHZ){if(lkPreSend()){LK.preSig=sg;LK.preAcc=0}}}
/* --- the offense goes to the field before the pick (link up only) --- */
function olEarly(st,key){
 if(OL.early===st.s)return true;
 if(!lkUp()||!G||!G.online||OL.fin)return false;
 const ps=OL.snap;OL.early=st.s;OL.wd=true;OL.snap=st.s;OL.vk=key;OL.vAt=Date.now();OL.lc=0;OL.lastSt=null;OL.lastBt=null;
 DEFFORCE=null;show(null);OL.go=true;try{setPresnap()}finally{OL.go=false}
 if(G.mode!=='presnap'){OL.early=0;OL.wd=false;OL.snap=ps;OL.vk='';return false} /* not a pre-snap after all: the old waiting screen */
 G.look=DEFD.find(x=>x.id==='c3')||DEFD[0];alignDef(); /* a plain base look: no scheme information until the pick is in */
 LK.preSig=null;LK.preAcc=1;lkStatus();return true}
function olEarlyPk(d,s){ /* the pick is in (link or room): the real defense, its look with the usual disguise rules; the offense and the play it chose stay as they are */
 if(!(OL.wd&&OL.early===s&&G&&G.online&&G.mode==='presnap'))return false;
 OL.wd=false;{const pd=slDec(d?String(d).replace(/[^a-zA-Z0-9]/g,'').slice(0,8):'');DEFFORCE=pd.id||null;OL.sl=pd.sl}
 try{G.def=pickDef();G.look=pickLook(G.def);alignDef()}finally{DEFFORCE=null}
 LK.preSig=null;LK.preAcc=1;updCtl();lkStatus();return true}
/* --- applying what comes over the link, as a room update that does not touch the room counter n; the real room copy arriving later finds everything already done --- */
function olStOK(st){return!!st&&olNum(st.s)&&st.s>0&&(st.po==='h'||st.po==='g')&&(st.fp==='h'||st.fp==='g')&&olNum(st.h)&&olNum(st.g)&&['q','l','d','f','hf','ot','pt'].every(k=>olNum(st[k]))&&[st.qh,st.qg].every(a=>Array.isArray(a)&&a.length>=5&&a.slice(0,5).every(olNum))}
function olRcLink(rc,s){if(!rc||typeof rc!=='object'||rc.s!==s)return null;const o={};for(const k in rc){const v=rc[k];if(typeof v==='number'?isFinite(v):typeof v==='string')o[k]=typeof v==='string'?v.slice(0,100):v}if(!olHex(o.bc))delete o.bc;return o}
function olLinkSt(m){
 const d=OL.room;if(!OL.on||OL.fin||!d||!m||!olStOK(m.st))return;
 const st=m.st,ph=m.ph;if(ph!=='pick'&&ph!=='pat'&&ph!=='half'&&ph!=='over')return;olgChk(st,'LINK');
 if(d.phase==='over'||(d.st&&d.st.s>=st.s)||st.s<=OL.s)return; /* the room copy came first (or this is old): nothing to do */
 const nd=Object.assign({},d,{phase:ph,st}),rc=olRcLink(m.rc,st.s);if(rc)nd.rc=rc;
 olAp('st',st.s);OL.room=nd;OL.routed=true;olRoute()}
function olLinkPk(m){
 const d=OL.room;if(!OL.on||OL.fin||!d||!d.st||!m)return;const s=+m.s;
 if(d.phase!=='pick'||d.st.po!==OL.seat||d.st.s!==s)return;
 olAp('pk',s);OL.room=Object.assign({},d,{phase:'play',pk:{s,d:typeof m.d==='string'?m.d.replace(/[^a-zA-Z0-9]/g,'').slice(0,8):''}});OL.routed=true;olRoute()}
function olLinkBn(m){ /* the result banner of the play I am watching, shown at once on the ghost view, same renderer and duration as on the offense phone */
 if(!OL.on||OL.fin||!LV.on||!LV.g||!G||!G.online||!m||m.s!==LV.s||LV.bn)return;
 const key=m.s+':'+m.k,ns=+m.ns;if(OL.bnSeen===key||!(ns>0)||ns<=OL.rcSeen)return; /* already shown (room copy first) */
 const secs=Math.max(.3,Math.min(8,+m.secs||1.4)),pre=Math.max(0,Math.min(2,+m.pre||0));
 let sb=olTxt(m.sub,90).replace(/THEIR BALL AT (YOUR|THEIR|MIDFIELD)/,(m,w)=>'YOUR BALL AT '+(w==='YOUR'?'THEIR':w==='THEIR'?'YOUR':w)).replace(/OPPONENT BALL/g,'YOUR BALL').replace(/OPPONENT \+2/g,'YOUR TEAM +2');
 if(m.kd!=='pick6'&&!/YOUR/.test(sb)&&sb.indexOf('\n')<0)sb=G.opp.name.slice(0,16)+(sb?' - '+sb:'');
 const dl=Array.isArray(m.dl)?m.dl.slice(0,5).map(x=>olTxt(x,80)).filter(Boolean):null;
 OL.bnSeen=key;OL.rcSeen=Math.max(OL.rcSeen,ns);
 LV.bn={ns,t:olTxt(m.t,40)||'NEXT PLAY',sb,secs,col:olHex(m.col)?m.col:'#ffd400',dl:dl&&dl.length?dl:null,rdy:performance.now()+pre*1000,on:false,end:0}}
/* --- the defense phone: the field after it picks (pre-snap stream), then the live play, then the banner --- */
function lvPre(s){
 if(LV.on)lvStop();
 if(!lkUp()||!OL.on||!G||!G.online||LV.deadS===s||LV.preDead===s)return false;
 olLog('LIVE VIEW','PRE-SNAP START SNAP '+s);LV.real=G;LV.g=lvGhost();LV.on=true;LV.pre=true;LV.preF=false;LV.preAt=0;LV.preSince=performance.now();LV.s=s;LV.snaps=[];LV.offs=[];LV.endT=null;LV.drawnAt=0;LV.holdAt=0;LV.last=0;LV.bn=null;LV.bnEnd=0;
 const g=LV.g;g.lvPre=true;g.hold=true;lvEnts(g).forEach(e=>{e.x=-60;e.y=20});g.bp={x:G.los,y:20,z:0};g.clock=G.clock;LV.f=G.los+9;
 OL.vk='play:'+s+'d';show(null);cam.x=camTarget();lkTagSync();lkStatus();return true}
function lvPreFrame(f,st){
 if(!LV.on||!LV.pre||!LV.g||LV.s!==st.s)return;
 const g=LV.g,es=lvEnts(g);
 for(let i=0;i<LK_N;i++){es[i].x=f.pos[i*2];es[i].y=f.pos[i*2+1];es[i].vx=es[i].vy=0}
 g.bp={x:f.ball[0],y:f.ball[1],z:0};g.clock=f.clock;LV.preAt=performance.now();LV.preF=true}
function lvBanner(T){ /* the link banner on the ghost: starts at its time (+ the wait for the END to be drawn, at most 1.2 s), lasts as long as on the offense phone */
 const b=LV.bn,g=LV.g;if(!b||!g)return;
 if(!b.on){
  if(T<b.rdy||(!LV.pre&&!LV.drawnAt&&LV.snaps.length&&T<b.rdy+1200))return;
  olAp('bn',+b.ns);b.on=true;b.end=T+b.secs*1000;g.mode='banner';g.hold=true;g.bn={t:b.t,sub:b.sb,left:b.secs,fn:null,col:b.col,pre:0,dl:b.dl};lkStatus()}
 if(g.bn)g.bn.left=Math.max(0,(b.end-T)/1000);
 if(T>=b.end){LV.bnEnd=T;LV.bn=null;g.bn=null;g.mode='live';g.hold=true;if(g.play)g.play.phase='done';lkStatus()}}
function lvFx(e){if(!LV.on||!LV.g||!e)return;const m=LK_FXD[e.k];if(!m||!olNum(e.x)||!olNum(e.y))return;pop(m[0],clamp(e.x,-20,140),clamp(e.y,-5,45),m[1])}
function lvSf(e){if(!LV.on||!e||LK_SFX.indexOf(e.k)<0)return;LK.mute=1;try{sfx(e.k)}finally{LK.mute=0}}
/* --- v2.97 THE ONLINE STATUS STRIP: one strip, on both phones, on every online screen (room, pick, field, halftime). It REPLACES the old LIVE / LINK LOST tag and the old status line.
   A state word with a color and a symbol (yellow = wait, green = good, red = problem), then ONE plain instruction line. It reads only what the game already has (the room phase, the link, when the other phone was last heard);
   nothing is saved or sent. States: WAITING FOR FRIEND, FRIEND JOINED. CONNECTING... (10 s at most), LIVE. CONNECTED, NO LIVE LINK (never connected, or lost), FRIEND LEFT (the room says over, or the room is gone). --- */
let OLB=null,OLBK='',OLBS='';const OLBL={ln:'',at:0,t:0};
function olLinkK$(){ /* 'live' | 'conn' | 'none' */
 if(lkUp())return'live';
 if(LK.trying&&lkCan()&&!OL.fin)return'conn';   /* v3.58: a new try is under way */
 if(LK.was||typeof RTCPeerConnection==='undefined'||window.__ppNoLink)return'none';
 const d=OL.room,both=!!(d&&d.seats&&d.seats.g&&d.seats.g.u),t0=(LK.code===OL.code&&LK.t0)||OL.bothAt||0;
 if(!(LK.pc||(d&&d.phase==='lobby'&&both)))return'none';
 return !t0||Date.now()-t0<OL_CONN?'conn':'none'}
function olDefLine(play){ /* the defense phone, its pick is in, the result is not */
 if(LV.on&&LV.g){
  if(LV.bn&&LV.bn.on)return'';
  if(LV.pre&&!LV.bnEnd)return LV.preF?'They are lined up. Waiting for the snap.':'Defense locked in. Waiting for the snap.';
  if(LV.drawnAt||LV.bnEnd)return"Waiting for your friend's phone.";
  return''}
 if(play&&!lkUp())return'No live view. The result shows when the play ends.';
 return'Defense locked in. Waiting for the snap.'}
/* v3.68 WHOSE TURN: one line between plays, always one of YOUR TURN (yellow: what to do) or WAITING FOR <TAG> (white: what they are doing).
   A timer shows its seconds (the defense pick, 30 s); with no timer (my snap, 4th down, PAT, halftime) the time they have waited shows after 15 s. Hidden while a play runs (olPlaying). */
OLT={k:'',at:0};
function olTurnT(t,now){if(!t)return t;const k=t.me+'|'+t.b;if(k!==OLT.k){OLT.k=k;OLT.at=now}t.el=now-OLT.at;return t}
function olTurn$(d,st,ph,mine,picked,now){
 const g=typeof G!=='undefined'&&G&&G.online?G:null;let t=null;
 if(ph==='pick'){if(mine)t={me:0,b:'picking a defense',tp:1};
  else if(picked)t={me:0,b:st.d===4?'on 4th down':'lining up'};
  else t={me:1,b:'pick a defense',cd:Math.max(0,OL_PICK-Math.floor((now-(OL.pickAt||now))/1000))}}
 else if(ph==='play'){if(mine){const m=g&&g.mode;t=m==='kickoff'||m==='kickaim'?{me:1,b:'kick off'}:g&&g.down===4&&m==='presnap'?{me:1,b:'4th down: punt, kick or go for it',w:1}:{me:1,b:'call a play and snap',w:1}}
  else t={me:0,b:st.d===4?'on 4th down':'lining up'}}
 else if(ph==='pat')t=mine?{me:1,b:'extra point or two'}:{me:0,b:'choosing an extra point or two'};
 else if(ph==='half')t=mine?{me:1,b:'start the 2nd half'}:{me:0,b:'halftime'};
 t=olTurnT(t,now);if(t&&t.tp)t.cd=Math.max(0,OL_PICK-Math.floor(t.el/1000));   /* their pick: counted from when it started here */
 return t}
function olTurnTxt$(t){if(!t)return'';const tag=String(abbr(olTeam(olO()).name)).toUpperCase();
 let s=t.me?'YOUR TURN: '+t.b:'WAITING FOR '+tag+': '+t.b;
 if(t.cd!=null)s+=' · '+t.cd;
 else if(t.me&&t.el>=15000){const e=Math.floor(t.el/1000);s+=(t.w?" · they're waiting ":' · ')+Math.floor(e/60)+':'+String(e%60).padStart(2,'0')}
 else if(t.me&&t.w)s+=" · they're waiting";
 return s}
/* a play is running: from the snap until the result banner (offense: my live play; defense: the live view after the snap) */
function olPlaying$(){try{if(!OL.on||OL.fin)return false;if(G&&G.online&&(G.mode==='live'||G.mode==='kick'))return true;
 if(LV.on&&LV.g&&!LV.pre&&!(LV.bn&&LV.bn.on)&&!LV.bnEnd&&LV.drawnAt)return true;return false}catch(e){return false}}
function olBarModel$(){
 if(!OL.on)return null;
 const d=OL.room,me=OL.seat,now=Date.now();
 if(OL.fin)return OL.left?{k:'left',w:'FRIEND LEFT',s:OL.left===2?'The room is closed or has expired. The game is over.':'Your friend left the room. The game is over.',code:'',ln:'',x:'',wn:0,pk:0,v:''}:null;
 if(!d)return null;
 const lobby=d.phase==='lobby',both=!!(d.seats&&d.seats.g&&d.seats.g.u);
 if(lobby&&!both){const fs=typeof fdLobbyLine==='function'?fdLobbyLine():'';return{k:'wait',w:'WAITING FOR FRIEND',s:fs||'TELL YOUR FRIEND THIS GAME CODE',raw:!!fs,code:olFmt(OL.code),ln:'',x:'leave',wn:0,pk:0,v:''}}   /* v5.19 (#270 5): waiting alone, the bar's LEAVE ROOM is the one way out (the frame's link goes) */   /* v5.18 (#261 C, H): the invite's line, nickname as written */
 const lk=olLinkK(),m=lk==='live'?{k:'live',w:'LIVE. CONNECTED',s:''}:lk==='conn'?{k:'conn',w:lobby?'FRIEND JOINED. CONNECTING...':'CONNECTING...',s:''}:{k:'none',w:'NO LIVE LINK',s:LK.gave?'Live view is off for this game. Plays still count; you see each result when the play ends.':'You will not see their plays live. You get each result after the play.'};
 m.rt=lk==='none'&&lkInGame()&&lkCan()?1:0;   /* v3.58: TRY AGAIN */
 m.code='';m.ln='';m.x='';m.wn=0;m.pk=0;m.v=OL.ov&&OL.ov!==String(APP_VERSION)?'Friend is on version '+OL.ov+'. Close and reopen both apps.':'';
 if(lobby){m.ln=me==='h'?'Tap START GAME when you are ready.':'Waiting for the host to start the game.';m.tn=me==='h'?{me:1,b:'start the game'}:{me:0,b:'starting the game'};olTurnT(m.tn,now);return m}
 const st=d.st;if(!st)return m;
 const ph=d.phase,mine=st.po===me,expectMe=ph==='pick'?!mine:ph==='play'?mine:(ph==='pat'||ph==='half')?mine:false,picked=ph==='pick'&&!mine&&OL.snap===st.s&&OL.pAt>0,
  quiet=now-OL.seen.at,still=(!expectMe||picked)&&quiet>=OL_AWAY&&(!picked||now-OL.pAt>=OL_AWAY);
 if(ph==='pick'){
  if(mine){m.ln=OL.early===st.s?(OL.wd?'They are picking their defense. You can choose your PLAY NOW.':'Your ball. Choose a play and snap it.'):'They are picking their defense. Please wait.';
   m.pk=(OL.early!==st.s||OL.wd)&&now-OL.vAt>=OL_NOPICK?1:0}
  else m.ln=picked?olDefLine(false):'They have the ball. Pick your defense.'}
 else if(ph==='play'){if(mine){if(G&&G.online&&G.mode==='presnap')m.ln='Your ball. Choose a play and snap it.'}else m.ln=olDefLine(true)}
 else if(ph==='pat'){if(!mine)m.ln='They are choosing an extra point or two.'}
 else if(ph==='half'){if(!mine)m.ln='Halftime. Waiting for the 2nd half to start.'}
 m.tn=olTurn(d,st,ph,mine,picked,now);
 if(still){m.ln='Still waiting. Your friend may have left the app.';m.wn=1;m.x='leave'}
 if(still&&quiet>=OL_GONE&&now>=(OL.mayW||0)){m.k='none';m.w='YOUR FRIEND MAY HAVE LEFT';m.s='Nothing heard from their phone for a minute.';m.ln='';m.wn=0;m.x='leave';m.wt=1}   /* v3.58: never stuck: WAIT or LEAVE */
 return m}
const olBarEl=()=>OLB||(OLB=document.getElementById('olsb'));
const OL_FL=['ol','dcs','half']; /* the screens that carry the strip inside them (above their own content); everywhere else it floats under the game banner */
function olBarPlace(){
 const b=olBarEl();if(!b)return;const id=UI.scr,fl=OL_FL.indexOf(id)>=0,host=document.getElementById(fl?id:'app');if(!host)return;
 if(fl){if(b.parentNode!==host||host.firstChild!==b)host.insertBefore(b,host.firstChild)}else if(b.parentNode!==host)host.appendChild(b);
 b.classList.toggle('fl',fl)}
function olBarSync$(){
 try{
  const b=olBarEl();if(!b)return;const m=olBarModel();
  if(!m){if(OLBK){OLBK='';b.className='';b.dataset.k='';if(OLBS){OLBS='';olLog('STRIP','HIDDEN')}}if(!b.isConnected){const a=document.getElementById('app');if(a)a.appendChild(b)}return}
  olBarPlace();
  const fl0=b.classList.contains('fl');let lv=m.x==='exit'||(m.x==='leave'&&(!fl0||m.wt||m.k==='wait'))?m.x:'';
  try{if(!lv&&!OL.fin&&!olPlaying()&&(UI.scr==='dcs'||(G&&G.online&&G.mode==='olwait'&&!ctlOn('bMenu'))))lv='leave'}catch(e){quiet('ol:olBarSync$',e)}   /* v5.18 (#261 D): a way out on the defense pick and while waiting */
  const fl=fl0;
  /* v3.58: LIVE with nothing to do = a small green LIVE pill in the top bar; a new instruction line shows for about 3 s */
  const now=Date.now();if(m.ln!==OLBL.ln){OLBL.ln=m.ln;OLBL.at=now;if(m.ln){clearTimeout(OLBL.t);OLBL.t=setTimeout(olBarSync,3100)}}
  const pk=UI.scr==='dcs',mini=m.k==='live'&&(!fl||pk)&&!m.wn&&!m.pk&&!m.v&&!lv&&!m.s,fresh=false,tt=olTurnTxt(m.tn),play=olPlaying(),dot=play&&(m.k!=='live'||m.wn);   /* v3.68: the whose-turn line replaces the 3 s instruction line; the pick screen gets the small pill too; nothing (or a dot for a link problem) while a play runs */
  const key=m.k+'|'+m.w+'|'+m.s+'|'+m.code+'|'+m.ln+'|'+m.v+'|'+m.wn+'|'+m.pk+'|'+lv+'|'+(fl?1:0)+'|'+(m.rt?1:0)+'|'+(m.wt?1:0)+'|'+(mini?1:0)+'|'+tt+'|'+(play?1:0)+'|'+(dot?1:0);
  if(key===OLBK)return;OLBK=key;
  const q=s=>b.querySelector(s);
  b.className='on k-'+m.k+(fl?' fl':'')+(mini?' mini':'')+(play?' play':'')+(dot?' dot':'');b.dataset.k=m.k;
  {let t=q('#olturn');if(!t){t=document.createElement('div');t.id='olturn';q('#olsbw').after(t)}t.textContent=tt;t.className=tt?'on '+(m.tn&&m.tn.me?'me':'them'):''}
  q('#olsbw').innerHTML='<i class="olsy">'+(m.k==='none'?'!':'')+'</i><b>'+(mini?'LIVE':m.w)+'</b>';
  const kk=q('#olsbk');kk.textContent=m.code;kk.className='olsbk'+(m.code?' on':'');
  const xx=q('#olsbx');xx.innerHTML=m.s?(m.raw?hmEsc(m.s):sc(m.s)):'';xx.className='olsbx'+(m.s?' on':'');
  const vv=q('#olsbv');vv.textContent=m.v;vv.className='olsbv'+(m.v?' on':'');
  const ln=q('#lkst');ln.innerHTML=m.ln?sc(m.ln):'';ln.className=(m.ln?'on':'')+(m.wn?' warn':'');
  q('#lkbtn').className=m.pk?'on':'';
  const lb=q('#olsbl'),inG=!!(OL.room&&OL.room.phase!=='lobby'&&!OL.fin);lb.dataset.ol=lv==='exit'?'exit':inG?'leaveg':'leave';lb.textContent=inG&&lv!=='exit'?'LEAVE GAME':'LEAVE ROOM';   /* v5.19 (#270 4) */lb.className=(lv?'on':'')+(lv==='exit'?' big':'');
  {let r=q('#olsbr');if(!r){r=document.createElement('button');r.id='olsbr';r.dataset.ol='lkretry';r.textContent='TRY AGAIN';q('#olsbb').insertBefore(r,q('#olsbb').firstChild)}r.className=m.rt&&!m.wt?'on':''}
  {let w=q('#olsbwt');if(!w){w=document.createElement('button');w.id='olsbwt';w.dataset.ol='olwait';w.textContent='WAIT';q('#olsbb').insertBefore(w,q('#olsbb').firstChild)}w.className=m.wt?'on':''}
  q('#olsbb').className='olsbb'+(m.pk||lv||m.rt||m.wt?' on':'');
  if(OLBS!==m.k){OLBS=m.k;olLog('STRIP',m.w)}
 }catch(e){quiet('ol:olBarSync$',e)}}
function lkTagSync$(){if(OL.on&&!OL.fin&&lkUp()){LK.was=true;LK.trying=0;LK.tries=0;LK.gave=false}olgLink();olBarSync()} /* the one call every link event makes (v2.97: it redraws the strip) */
function lkStatus$(){olBarSync()}
setInterval(()=>{try{if(OL.on)olBarSync()}catch(e){quiet('ol:start',e)}},1000);   /* v3.68: the whose-turn countdown and wait time */

/* ---------- t3 (v2.22-t3): the defense phone sees its own call on the field before the snap ----------
   The same symbols as the defense cards (dc.js): ring = zone, dashed line = man on that receiver, arrow = extra rusher. It comes from the scheme this phone picked (nothing is
   sent for it, so the offense phone never has it). AUTO has no overlay: the offense phone chooses that one. It stops at the first live frame (g.lvPre is false from then on). */
function lvDefOv(id){try{const g=LV.g;if(!g)return;g.dfOv=id?(DEFD.find(x=>x.id===defId(id))||null):null}catch(e){quiet('ol:lvDefOv',e)}}
function drawDefOv$(){   /* v3.63: the same pictures as the defense cards (dc.js cardSvg): drawn with the card's shapes and colors on the field, not pasted as an image. Zone = teal dashed box 4 yards deep + a dotted teal line to it; man = coral line (the automatic RB/TE pickup dashed); banjo = purple dotted; rusher = red arrow to the QB. The jobs come from dc.js dcJobs, the same as the cards. */
 const g=G,d=g.dfOv;if(!d||!d.p||!g.defs||!g.recs||!g.qb)return;
 let J;try{const bd=BD(),X=defCtx(g.recs,g.los,bd,d),P=d.p.map((s,i)=>{const e=g.defs[i]||{x:g.los+4,y:20};return{s,x:e.x,y:e.y}});J=dcJobs(P,X,g.recs,bd)}catch(e){return}
 const C=DCC,los=g.los,halo=(w,f)=>{cx.strokeStyle='rgba(11,15,26,.55)';cx.lineWidth=w+2;f();cx.stroke()};
 const qx=sx(g.qb.x),qy=sy(g.qb.y)-3;
 cx.save();cx.lineJoin='round';cx.lineCap='round';
 d.p.forEach((s,i)=>{const e=g.defs[i],a=J[i];if(!e||!a)return;const ex=sx(e.x),ey=sy(e.y)-3;
  if(a[0]==='z'){const[dp,zy,w]=a.slice(1).split(',').map(Number),xa=sx(los+dp-2),xb=sx(los+dp+2),ya=sy(clamp(zy-w,0,40)),yb=sy(clamp(zy+w,0,40)),X0=Math.min(xa,xb),Y0=Math.min(ya,yb),W=Math.abs(xb-xa),H=Math.abs(yb-ya);
   const box=()=>{cx.beginPath();if(cx.roundRect)cx.roundRect(X0,Y0,W,H,4);else cx.rect(X0,Y0,W,H)};
   /* v3.67: on the field the zones are a light sky blue, because the card teal (#12805F) is too dark on grass and reads as grey; the cards keep their teal */
   box();cx.fillStyle='rgba(110,225,255,.30)';cx.fill();cx.setLineDash([6,3]);cx.strokeStyle='rgba(11,15,26,.7)';cx.lineWidth=2.2+2;box();cx.stroke();cx.strokeStyle='#7FE6FF';cx.lineWidth=2.2;box();cx.stroke();
   const fx=sx(los+dp-2),fy=sy(zy);cx.setLineDash([2,4]);const ln=()=>{cx.beginPath();cx.moveTo(ex,ey);cx.lineTo(fx,fy)};halo(2,ln);cx.strokeStyle='#7FE6FF';cx.lineWidth=2;ln();cx.stroke()}
  else if(a[0]==='m'||a[0]==='M'||a[0]==='b'){const t=g.recs[+a.slice(1)];if(!t)return;const tx=sx(t.x),ty=sy(t.y)-3;
   cx.setLineDash(a[0]==='b'?[2,3]:a[0]==='M'?[5,4]:[]);const ln=()=>{cx.beginPath();cx.moveTo(ex,ey);cx.lineTo(tx,ty)};halo(2,ln);cx.strokeStyle=a[0]==='b'?C.pur:C.cor;cx.lineWidth=2;ln();cx.stroke()}
  else{const L=Math.hypot(qx-ex,qy-ey)||1,ux=(qx-ex)/L,uy=(qy-ey)/L,tx=qx-ux*9,ty=qy-uy*9,bx=tx-ux*8,by=ty-uy*8;cx.setLineDash([]);
   const ln=()=>{cx.beginPath();cx.moveTo(ex+ux*6,ey+uy*6);cx.lineTo(bx,by)};halo(2,ln);cx.strokeStyle=C.red;cx.lineWidth=2;ln();cx.stroke();
   cx.beginPath();cx.moveTo(tx,ty);cx.lineTo(bx-uy*4.5,by+ux*4.5);cx.lineTo(bx+uy*4.5,by-ux*4.5);cx.closePath();cx.fillStyle=C.red;cx.fill();cx.strokeStyle='rgba(11,15,26,.55)';cx.lineWidth=1;cx.stroke()}});
 cx.setLineDash([]);cx.restore()}
try{queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{olJoinView,olHomeTap,olLinkHtml})}catch(e){quiet('ol:start',e)}})}catch(e){quiet('ol:start',e)}   /* v5.24 (#262): for the tests */
}
