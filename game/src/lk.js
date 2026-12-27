/* ---------- v2.33: LINKED LEAGUES, the PLAYER side (src/lk.js). A friend joins the commissioner's league by its 6-character code, plays his own team's games by hand,
   sends the results and spends credits on his team; the commissioner (HQ, a separate page) advances the weeks. The game stays fully playable alone, offline and with no login: nothing here runs
   for a league without S.lnk, and Simple and local Standard leagues never touch this file's code paths.
   The link lives in its OWN save field S.lnk = { lg, code, idx, uid, nm, lastMeta, lastSync, st, queue, cs, cw, note } (never inside the league record S.std), so the league record stays exactly what HQ's buildLeague makes.
   (1) LNC: lines copied UNCHANGED from HQ's cloud layer (D:\PigskinHQ\src\part-cloud.js, HQ 0.5): the errors, the Firestore adapter, the document <-> league functions (buildLeague with the shared lg-std),
       the paths, the code reader and the reader of all parts. A test compares the source text of every copied function with HQ's.
   (2) the player's own code: join, pull, derive the game's week state from the league, the screens, the hooks. Prefix ln / LNK; the old file ol.js already uses lk for the online link, so this file does not. ---------- */
/* (1) LNC: the cloud layer is the file lg-cloud.js (HQ's, embedded unchanged right before this file, see lc-head.js / lc-tail.js). */

/* ===================================================================================================================
   (2) the player's side
   =================================================================================================================== */
const LNK={ad:null,adDb:null,test:null,w:null,pp:null,busy:false,fun:false,sure:null,fl:null};   /* LNK.test = {ad, uid}: the tests hand in an adapter (HQ's in-memory store or the emulator) and a uid */
const lnPath=LNC.PATH;
const lnHostOK=()=>!!LNK.test||cgHostOK();
const lnKind=e=>e&&e.cgKind?e.cgKind:LNC.classify(e);
const lnLater=k=>k==='net'||k==='quota';   /* v5.90 (#545): not sent, still good: it waits and goes up later */
function lnMsg(e){const k=lnKind(e);
 if(e&&e.cloud&&e.kind!=='other'&&e.kind!=='net'&&e.kind!=='denied'&&e.message)return String(e.message).replace(/^hq: /,'').toUpperCase();
 return k==='denied'?'The cloud refused this. The rules for linked leagues may not be published yet.':k==='quota'?CQ.TXT:k==='net'?'No connection. Try again when you are online.':'The cloud reported a problem. Try again later.'}
/* the connection: the real SDK through the game's own loader and anonymous sign-in (each step has its 10 s limit), or the adapter a test handed in */
async function lnConn(){
 if(LNK.test)return{ad:LNK.test.ad,uid:LNK.test.uid,email:LNK.test.email||null,google:!!LNK.test.email};
 if(!cgHostOK())throw{cgKind:'net'};
 const s=await cgT(cgLoad()),uid=await cgT(cgUid(s));
 if(!LNK.ad||LNK.adDb!==s.db){const a=LNC.makeSdkAdapter(s.X,s.db),lim=f=>(...x)=>cgT(f(...x));
  LNK.ad={top:lim((p,f,n)=>s.X.getDocs(s.X.query(s.X.collection(s.db,p),s.X.orderBy(f,'desc'),s.X.limit(n))).then(q=>q.docs.map(d=>({id:d.id,data:d.data()})))),get:lim(a.get),list:lim(a.list),listWhere:lim(a.listWhere),set:lim(a.set),update:lim(a.update),del:lim(a.del),batch:lim(a.batch),transaction:(...x)=>cgT(a.transaction(...x),25000),onSnapshot:a.onSnapshot};LNK.adDb=s.db}
 const u=s.auth.currentUser,g=!!(u&&!u.isAnonymous&&(u.providerData||[]).some(p=>p&&p.providerId==='google.com'));
 return{ad:LNK.ad,uid,email:g&&u.emailVerified&&u.email?String(u.email).toLowerCase():null,google:g}}
const lnMetaOf=m=>({season:m.season,wk:m.wk,ph:m.ph,ovr:(m.ovr||[]).slice(),hold:!!m.hold,nm:m.nm,u:m.updatedAt||0,cm:typeof m.commish==='string'?m.commish:'',...(m.opts&&m.opts.eng==='new'?{eng:'new'}:{})});   /* v5.80 (#439): eng = the league's engine */   /* v2.44: cm = the commissioner's id, so the phone knows when the league is its own to advance */
const lnClock=ms=>{const d=new Date(ms);return isFinite(d)&&ms?cgP2(d.getHours())+':'+cgP2(d.getMinutes()):'NEVER'};
const lnNG=L=>L.sch.length;
const lnWkNo=(L,n)=>n.kind==='reg'?n.week:100+n.round;      /* the number in a week document's key: a regular week is its own number, the semifinals 100, the final 101 */

/* ---------- the week state of the game, worked out from the league record (nothing in the record is changed) ---------- */
function lnDerive(s){
 const L=s.std,me=s.stm|0,n=STD.nextGames(L),nG=lnNG(L),k=s.lnk||{cs:L.ssn};   /* a league that left the link counts no title again */
 s.season=L.ssn;
 if(n.kind==='reg'){s.phase='reg';s.week=L.wk;s.round=0;s.over=null}
 else{
  const sh=!!L.shape,sd=n.kind==='po'?n.seeds:L.po.seeds,seeds=sh?[].concat(...sd):sd;s.week=nG;   /* v2.43: a shaped league has one seed list per bracket */
  /* v2.64 (lg-std 1.6): with conference playoffs the plan's seeds are [] until the conference rounds are done; who is in what comes from the same replay the league screens use */
  const V=sh?stdPoReplay(L,L.po||{seeds:n.seeds,cs:n.cs,ch:null}):null,inF=V?[].concat(...V.seeds,...(V.cs||[])):seeds,alive=V?new Set([].concat(...V.alive,...(V.aliveC||[]))):null;
  if(n.kind==='done')s.over=L.po.ch===me?'champ':inF.includes(me)?'elim':'missed';
  else if(V&&V.stage==='conf'&&!inF.includes(me)){s.phase='playoff';s.round=n.round;s.over='bye'}   /* not in a conference bracket: waits for the national field */
  else if(!inF.includes(me)){s.phase='reg';s.round=0;s.over='missed'}
  else if(sh){s.phase='playoff';s.round=n.round;s.over=n.pairs.some(p=>p.includes(me))?null:alive.has(me)?'bye':'elim'}   /* v2.43: in a round, out after a loss, or sitting this round out (a bye) */
  else if(n.round===0){s.phase='playoff';s.round=0;s.over=null}
  else if(n.pairs[0].includes(me)){s.phase='playoff';s.round=1;s.over=null}
  else{s.phase='playoff';s.round=1;s.over='elim'}
  if(s.over==='champ'&&k.cs!==L.ssn){k.cs=L.ssn;s.champs=(s.champs|0)+1}}
 const r=L.teams[me].rc;s.w=r[0];s.l=r[1];s.t=r[2];
 return s}
/* my latest result of this season, as the hub's LAST line */
function lnLast(s){
 const L=s.std,me=s.stm|0;
 for(let i=L.res.length-1;i>=0;i--){const r=L.res[i];if(r.h!==me&&r.a!==me)continue;
  const mp=r.h===me?r.sc[0]:r.sc[1],op=r.h===me?r.sc[1]:r.sc[0],o=L.teams[r.h===me?r.a:r.h].nm;
  return(mp>op?'W ':mp<op?'L ':'T ')+mp+'-'+op+(r.h===me?' VS ':' AT ')+o+(r.src==='sim'?' (SIM)':'')}
 return''}
/* the game I play in the league's current week or round: {season, wkNo, gi, opp, home, label} or null (the season is over for me) */
function lnCur(s){
 s=s||S;const L=s.std,me=s.stm|0,n=STD.nextGames(L);
 if(n.kind==='done'||s.over)return null;
 const gi=n.pairs.findIndex(p=>p[0]===me||p[1]===me);if(gi<0)return null;
 const p=n.pairs[gi];
 return{season:L.ssn,wkNo:lnWkNo(L,n),gi:gi,opp:p[0]===me?p[1]:p[0],home:p[0]===me,po:n.kind==='po'}}
const lnSimMarked=(s,c)=>!!(c&&s.lnk&&s.lnk.lastMeta&&(s.lnk.lastMeta.ovr||[]).includes(LNC.ovrKey(c.season,c.wkNo,c.gi)));

/* ---------- JOIN ---------- */
/* a code -> what the join screen shows: the league, the teams with who has them */
async function lnFind(codeRaw){
 const{ad,uid}=await lnConn(),c=await LNC.readCode(ad,codeRaw);
 if(!c)throw LNC.CloudError('bad','There is no league with this code. '+LNC.CODE_HINT+'');
 const mg=await ad.get(lnPath.meta(c.lg));
 if(!mg.exists)throw LNC.CloudError('missing','This league is no longer in the cloud.');
 const meta=mg.data,n=LNC.teamCount(meta),lay2=LNC.layoutOf(meta)===2,rng=[...Array(n).keys()];
 /* v2.43: layout 2 (every league made since HQ 0.7, any size): a computer team's name is in the league document (ts), a person's team has its own document */
 const[sl,ts,hl]=await Promise.all([ad.list(lnPath.slots(c.lg)),lay2?Promise.resolve(null):Promise.all(rng.map(i=>ad.get(lnPath.team(c.lg,i)))),lay2?ad.list(LNC.PATH.teams(c.lg)):Promise.resolve(null)]);
 const slots={};sl.forEach(d=>{slots[d.id]=d.data});const hd={};if(hl)hl.forEach(d=>{hd[d.id]=d.data});
 const nmOf=i=>{const k=String(i);if(lay2){const d=slots[k]&&hd[k]?hd[k]:(meta.ts&&meta.ts[k])||hd[k];return d&&d.nm?d.nm:'TEAM '+(i+1)}const g=ts[i];return g.exists?g.data.nm:'TEAM '+(i+1)};
 const teams=rng.map(i=>({i:i,nm:nmOf(i),slot:slots[String(i)]||null,mine:!!(slots[String(i)]&&slots[String(i)].uid===uid)}));
 return{code:c.code,lg:c.lg,meta:meta,teams:teams,uid:uid}}
const lnName=x=>String(x==null?'':x).replace(/\s+/g,' ').trim().toUpperCase().slice(0,40);
const LN_CLOSED='The commissioner has closed joining for this league. Ask him to open it.';
const lnClosed=m=>!!(m&&m.opts&&m.opts.closed===true);
async function lnJoin(info,idx,nmRaw){
 const{ad,uid}=await lnConn(),nm=lnName(nmRaw);
 if(!nm)throw LNC.CloudError('bad','Type a name for yourself first.');
 const tm=info.teams[idx];if(!tm)throw LNC.CloudError('bad','Pick a team first.');
 const sp=lnPath.slot(info.lg,idx);
 let cur=await ad.get(sp);
 if(cur.exists&&cur.data.uid!==uid)throw LNC.CloudError('taken','Someone just took this team. The list is refreshed.');
 if(!cur.exists){
  /* v2.36: the commissioner can close joining (HQ 0.6: opts.closed === true in the main document). Only a NEW slot is refused; a player who already has his slot never gets here. A fresh read, not the one from lnFind, which may be old. */
  const m0=await ad.get(lnPath.meta(info.lg));if(m0.exists&&lnClosed(m0.data))throw LNC.CloudError('closed',LN_CLOSED);
  try{await LNC.takeSlot(ad,info.lg,idx,uid,nm)}
  catch(e){let g2=null;try{g2=await ad.get(sp)}catch(e2){quiet('lk:lnJoin',e2)}
   if(g2&&g2.exists&&g2.data.uid===uid){/* it was written; only the answer was lost */}
   else if(g2&&g2.exists)throw LNC.CloudError('taken','Someone just took this team. The list is refreshed.');
   else{/* the create was refused and there is no slot: when a fresh read says joining is closed, that is the reason */
    let m1=null;try{m1=await ad.get(lnPath.meta(info.lg))}catch(e3){quiet('lk:lnJoin',e3)}
    if(m1&&m1.exists&&lnClosed(m1.data))throw LNC.CloudError('closed',LN_CLOSED);
    if(e&&e.cloud&&e.kind==='exists')throw LNC.CloudError('taken','Someone just took this team. The list is refreshed.');
    throw e}}}
 return lnEnter(info.lg,info.code,idx,nm,uid,ad)}
/* the league as the cloud has it now, as a game save: used by JOIN and by the account's own leagues (v2.43) */
async function lnEnter(lg,code,idx,nm,uid,ad){
 const info={lg:lg,code:code};
 const mg=await ad.get(lnPath.meta(info.lg));if(!mg.exists)throw LNC.CloudError('missing','This league is no longer in the cloud.');
 const meta=mg.data,parts=await LNC.readParts(ad,info.lg,meta,null),L=LNC.buildLeague(meta,parts.teamDocs,parts.weeks,parts.hist),ch=parts.teamDocs[idx];
 const cr0=typeof ch.cr==='number'&&ch.cr>0?ch.cr:(Array.isArray(ch.up)&&ch.up.length?0:3);       /* a fresh team starts with 3 credits like a new local league; a team that already spent is not given them again */
 const s={name:L.teams[idx].nm,ci:0,season:L.ssn,week:0,w:0,l:0,t:0,credits:cr0,phase:'reg',round:0,over:null,champs:0,qLen:90,last:'',std:L,stm:idx,stx:{relief:1,drv:1},
  lnk:{lg:info.lg,code:info.code,idx:idx,uid:uid,nm:nm,lastMeta:lnMetaOf(meta),lastSync:Date.now(),st:null,queue:[],cs:0,cw:'',note:'',un:Array.isArray(ch.up)?ch.up.length:0,l2:LNC.layoutOf(meta)===2?1:0}};
 const ex=LNC.humanExtras(ch);if(ex.yp){s.yp=ex.yp;s.pv=ex.pv||{}}   /* v2.54: YOUR PLAYERS comes from my team document */
 stdSync(s);lnDerive(s);s.last=lnLast(s);
 if(s.lnk.l2)lnXApply(s,ch);
 lfEntries(s,meta,L,parts);
 S=s;saveNow();bxPull(s,parts.weeks);   /* v2.86: boxes of this team's games that are already in the week documents */
 if(s.lnk.xd)lnXSoon();return s}

/* ---------- PULL ---------- */
/* the weeks and rounds the local record already has, as the week documents readParts keeps in its cache (same keys, same rows) */
function lnWeeksOf(L){
 const w={},nG=lnNG(L);
 L.res.forEach(r=>{const k=LNC.weekKey(L.ssn,r.wk>=nG?100+(r.wk-nG):r.wk);(w[k]=w[k]||{games:[]}).games.push({a:r.h,b:r.a,pa:r.sc[0],pb:r.sc[1],src:r.src})});
 return w}
const lnHistOf=L=>{const h={};L.hist.forEach(x=>{h[x.s]=LNC.histDocOf(x,0)});return h};
function lnFail(s,e){const k=lnKind(e);if(s&&s.lnk&&!lnLater(k)&&k!=='denied')s.lnk.err=lnMsg(e);return{kind:'err',err:k,msg:lnMsg(e)}}
/* one pull: the meta, the slot, and, when the week or season moved (or force), the league rebuilt from the cloud. Never throws. */
function lnPull(o){
 o=o||{};const s=S;
 if(!s||!s.lnk)return Promise.resolve({kind:'none'});
 if(LNK.pp&&LNK.pp.s===s)return LNK.pp.p;
 const p=(async()=>{
  const k=s.lnk;let c;
  try{c=await lnConn()}catch(e){return lnFail(s,e)}
  const ad=c.ad,uid=c.uid;
  try{
   const mg=o.meta?{exists:true,data:o.meta}:await ad.get(lnPath.meta(k.lg));
   if(!mg.exists){k.st='gone';save();return{kind:'gone'}}
   const meta=mg.data,sg=await ad.get(lnPath.slot(k.lg,k.idx));
   try{k.nw=LNC.newerOf(meta)||''}catch(x){k.nw=''}   /* v3.82: saved by a newer version of the game: nothing of mine is sent (results, upgrades, team document) until this game is updated */
   if(!sg.exists){k.st='freed';save();return{kind:'freed'}}
   let sgd=sg.data;
   if(sgd.uid!==uid){   /* v2.43: this phone signed in with Google and has another id now: the slot comes over by the verified email on it (g), or the commissioner takes his own team back */
    sgd=await lnTakeover(ad,k,uid,c.email,meta,sgd);
    if(!sgd){k.st='claimed';save();return{kind:'claimed'}}}
   else if(c.email&&!sgd.g){try{await ad.update(lnPath.slot(k.lg,k.idx),{g:c.email})}catch(e){quiet('lk:lnPull',e)}}   /* v2.43: my verified email goes on my slot once, so another phone can take the team over after a Google sign-in */
   k.st=null;k.err='';
   const L=s.std;let same=meta.season===L.ssn&&meta.wk===L.wk&&meta.ph===L.ph;
   if(same&&L.wk>=lnNG(L)&&meta.updatedAt!==(k.lastMeta||{}).u){   /* the playoffs: the meta's week number does not change between the semifinals and the final, so look for the round's document itself (one read) */
    const n=STD.nextGames(L);
    if(n.kind==='po'){const g=await ad.get(lnPath.week(k.lg,L.ssn,lnWkNo(L,n)));if(g.exists)same=false}}
   if(same&&LNC.inOffseason(meta)&&meta.updatedAt!==(k.lastMeta||{}).u)same=false;   /* v2.61: a held step of the Full offseason changes the league without changing the phase */
   if(same&&!o.force){
    const q=lnSubItem(s);   /* my result of this week is in the cloud: look at it once, so a result the commissioner voided is seen */
    if(q&&q.st==='sent'){const sd=await ad.get(lnPath.sub(k.lg,q.s,q.w,k.idx));if(!sd.exists){q.st='void';q.e='The commissioner removed your result. PLAY AGAIN to send a new one.'}}
    k.lastMeta=lnMetaOf(meta);k.lastSync=Date.now();save();return{kind:'same'}}
   const seasonMoved=meta.season!==L.ssn,old={season:L.ssn,wk:L.wk,ph:L.ph},res0=L.res.length;
   const cache={weeks:seasonMoved?{}:lnWeeksOf(L),hist:lnHistOf(L)};
   const parts=await LNC.readParts(ad,k.lg,meta,cache),nL=LNC.buildLeague(meta,parts.teamDocs,parts.weeks,parts.hist);
   lnTake(s,nL,meta,old,seasonMoved,parts.teamDocs[k.idx]);
   bxPull(s,parts.weeks);   /* v2.86: the box scores in the week documents that have my team in them */
   lfEntries(s,meta,nL,parts);
   const fresh=nL.res.slice(seasonMoved?0:res0);
   k.lastMeta=lnMetaOf(meta);k.lastSync=Date.now();save();
   return{kind:seasonMoved?'season':'moved',weeks:fresh.length}}
  catch(e){return lnFail(s,e)}})();
 LNK.pp={s:s,p:p};p.then(()=>{if(LNK.pp&&LNK.pp.p===p)LNK.pp=null},()=>{if(LNK.pp&&LNK.pp.p===p)LNK.pp=null});
 return p}
/* a slot that holds another id: take it over when its g is my verified email, or when I am the league's commissioner (the rules allow both). Returns the new slot data, or null. */
async function lnTakeover(ad,k,uid,email,meta,cur){
 const sp=lnPath.slot(k.lg,k.idx);
 try{
  if(email&&cur.g&&String(cur.g).toLowerCase()===email){await ad.update(sp,{uid:uid})}
  else if(meta&&meta.commish===uid){await LNC.saveSlot(ad,k.lg,k.idx,cur,{uid:uid,g:email||cur.g||null})}
  else return null;
  k.uid=uid;const g=await ad.get(sp);return g.exists&&g.data.uid===uid?g.data:null}
 catch(e){return null}}
/* the rebuilt league replaces the local one. A season change means the commissioner ran the offseason: the local offseason is never run in a linked league. */
function lnTake(s,nL,meta,old,seasonMoved,chunk){
 const k=s.lnk,ch0=s.champs|0,snap=seasonMoved&&s.std&&s.std.teams&&s.std.teams[s.stm|0]?stdSnap(s.std.teams[s.stm|0]):null,ps=s.std&&s.std.ssn;   /* v2.45: my roster before the commissioner's offseason, for YOUR PLAYERS */
 k.note='';
 let cs0=null;try{if(seasonMoved)bxFold(s);cs0=bxCsOf(s)}catch(e){quiet('lk:lnTake',e)}   /* v2.86: my players' by-hand career (cs) is not in the cloud: it is carried over to the rebuilt roster */
 if(seasonMoved){s.credits+=CR_EARN.season;lnSeasonMoved(s)}          /* the 3 credits the local offseason would have given; unsent results and upgrades of the old season are dropped here */
 const myLk=k.xl&&s.std&&s.std.teams&&s.std.teams[s.stm|0]?(x=>({nm:x.nm,lk:x.lk,lo:x.lo}))(s.std.teams[s.stm|0]):null;   /* v2.98: a look I changed that is not in my team document yet */
 s.std=nL;bxCsPut(s,cs0);
 if(myLk&&nL.teams&&nL.teams[s.stm|0]){const x=nL.teams[s.stm|0];if(myLk.nm)x.nm=myLk.nm;if(myLk.lk)x.lk=myLk.lk;if(myLk.lo)x.lo=myLk.lo;else delete x.lo}   /* the pull must not wipe it: it goes up first (lnFlush), and this keeps it if a pull comes before */
 k.un=chunk&&Array.isArray(chunk.up)?chunk.up.length:0;
 lnReapply(s,chunk);                                       /* my upgrades that are not in the cloud yet go back onto the pulled roster */
 {const ex=seasonMoved?LNC.humanExtras(chunk):null;if(ex&&ex.yp){s.yp=ex.yp;s.pv=ex.pv||{}}else if(snap)try{stdYourSet(s,snap,ps)}catch(e){quiet('lk:lnTake',e)}}   /* v2.54: YOUR PLAYERS is read from my team document (the commissioner's offseason wrote it); a league made before lg-cloud 1.1 works it out here as before */
 if(k.l2)lnXApply(s,chunk);
 stdSync(s);lnDerive(s);s.last=lnLast(s)||s.last;
 if((s.champs|0)>ch0)s.credits+=CR_EARN.title*((s.champs|0)-ch0);      /* the title bonus of a local league, given when the pulled season shows my team as the champion */
 lnReconcile(s,seasonMoved);
 if(seasonMoved)s.last='OFFSEASON - THE COMMISSIONER STARTED SEASON '+nL.ssn;
 return s}
const lnNote=(k,t)=>{k.note=(k.note?k.note+' | ':'')+t;if(k.note.length>300)k.note=k.note.slice(0,297)+'...'};
/* a new season: results and upgrades still waiting to be sent belong to the old season and are dropped (credits for the upgrades come back) */
function lnSeasonMoved(s){
 const k=s.lnk,q=k.queue||[];let ups=0,refund=0,subs=0;
 q.forEach(it=>{if(it.k==='up'){ups++;refund+=it.cost|0}else if(it.k==='sub'&&(it.st==='wait'||it.st==='fail'))subs++});
 s.credits+=refund;k.queue=[];
 if(ups)lnNote(k,'New season: UPGRADES you had not sent yet were discarded ('+ups+'). '+refund+' CREDITS given back.');
 if(subs)lnNote(k,'New season: a result you had not sent was discarded.')}
/* my upgrades that are still queued are put back onto the roster that was just pulled. A line whose player is not at its "from" value any more is stale: the whole purchase is dropped and its credits come back. A line the cloud already has (it was sent, only the answer was lost) is skipped. */
function lnReapply(s,chunk){
 const k=s.lnk,t=s.std.teams[s.stm|0],cu=chunk&&Array.isArray(chunk.up)?chunk.up:[],keep=[];let drop=0,refund=0;
 const same=(a,b)=>a&&b&&a.s===b.s&&a.id===b.id&&a.k===b.k&&a.from===b.from&&a.to===b.to;
 for(const it of k.queue||[]){
  if(it.k!=='up'){keep.push(it);continue}
  let ok=!it.bad&&it.s===s.std.ssn;const todo=[];
  if(ok)for(const ln of it.lines){
   const p=t.ro.find(x=>x.id===ln.id);
   if(!p){ok=false;break}
   if(p.rt[ln.k]===ln.from)todo.push([p,ln]);
   else if(p.rt[ln.k]===ln.to&&cu.some(e=>same(e,ln))){}          /* already in the cloud */
   else{ok=false;break}}
  if(!ok){drop++;refund+=it.cost|0;continue}
  if(!todo.length&&it.lines.length&&it.lines.every(ln=>cu.some(e=>same(e,ln))))continue;      /* sent; nothing is left to do for it */
  todo.forEach(([p,ln])=>{p.rt[ln.k]=ln.to});keep.push(it)}
 k.queue=keep;
 if(drop){s.credits+=refund;lnNote(k,'An upgrade could not be kept because your team changed in the cloud ('+drop+'). '+refund+' CREDITS given back.')}}
/* after a pull: what the commissioner made of the results I queued. A result that is now in the league is compared with mine; a difference shows the REAL score. */
function lnReconcile(s,seasonMoved){
 const k=s.lnk,L=s.std,me=s.stm|0,nG=lnNG(L),keep=[];
 for(const it of k.queue||[]){
  if(it.k!=='sub'){keep.push(it);continue}
  if(it.s!==L.ssn){continue}
  const wk=it.w>=100?nG+(it.w-100):it.w,r=L.res.find(x=>x.wk===wk&&(x.h===me||x.a===me));
  if(!r){keep.push(it);continue}
  const mp=r.h===me?r.sc[0]:r.sc[1],op=r.h===me?r.sc[1]:r.sc[0],real=mp+'-'+op;
  if(it.st==='sent'||it.st==='wait'||it.st==='fail'){
   if(!(it.pa===mp&&it.pb===op)||it.st!=='sent'){
    lnNote(k,it.st==='sent'?'The commissioner\'s result stands: '+(it.w>=100?'playoffs':'week '+(it.w+1))+' was '+real+' (you sent '+it.pa+'-'+it.pb+')':'The commissioner moved on before your result was sent. The real result: '+real)}}
  else if(it.st==='void'&&!(it.pa===mp&&it.pb===op))lnNote(k,'The commissioner\'s result stands: '+(it.w>=100?'playoffs':'week '+(it.w+1))+' was '+real)}
 k.queue=keep}

/* ---------- the listener on the meta document: only while the league screen or the standings are open ---------- */
function lnWatch(){
 const s=S;if(!s||!s.lnk||!lnHostOK())return lnUnwatch();
 if(LNK.w&&LNK.w.s===s)return;
 lnUnwatch();const w={s:s,off:null,dead:false};LNK.w=w;
 lnConn().then(c=>{if(w.dead)return;w.off=c.ad.onSnapshot(lnPath.meta(s.lnk.lg),sn=>{if(!w.dead&&sn&&sn.exists)lnOnMeta(s,sn.data)},()=>{})}).catch(()=>{})}
function lnUnwatch(){const w=LNK.w;LNK.w=null;if(w){w.dead=true;if(w.off)try{w.off()}catch(e){quiet('lk:lnUnwatch',e)}}}
async function lnOnMeta(s,meta){
 if(S!==s||!s.lnk)return;
 const L=s.std,m=s.lnk.lastMeta||{};
 if(meta.season!==L.ssn||meta.wk!==L.wk||meta.ph!==L.ph||((L.wk>=lnNG(L)||LNC.inOffseason(meta))&&meta.updatedAt!==m.u)){await lnPull({meta:meta});lnRefresh();return}
 const nm=lnMetaOf(meta);
 if(JSON.stringify(nm)!==JSON.stringify(m)){s.lnk.lastMeta=nm;s.lnk.lastSync=Date.now();save();lnRefresh()}}
/* the screens that show the league are drawn again after a pull (never while a game is on) */
function lnRefresh(){
 if(!S||!S.lnk)return;
 try{if(UI.scr==='hub'){$('hub').innerHTML=hbHub();hbPosPaint()}
  else if(UI.scr==='stand'){lgStand();shDraw()}
  else if(UI.scr==='ofs'){if(lfOn())lfDraw();else if(!LF.depth)renderHub()}
  else if(UI.scr==='gset'){openSet()}
  else if(UI.scr==='menu'&&HOME.tab==='lg'&&$('mbody'))renderHome()}catch(e){quiet('lk:lnRefresh',e)}}
function lnShown(el){if(S&&S.lnk&&(el==='hub'||el==='stand'||el==='ofs'))lnWatch();else if(LNK.w)lnUnwatch()}
/* opening a linked league from MY LEAGUES: pull now (the screen is drawn first, then updated) */
function lnOpen(){if(!S||!S.lnk)return;if(lnHostOK())lnPull().then(()=>{lnRefresh();const k=S&&S.lnk;if(k&&k.note)notice(k.note);if(lnPending(S))lnFlush()},()=>{})}

/* ---------- leaving the link: the league stays on the device as a NORMAL local Standard league ---------- */
function lnLocalize(s){
 const L=s.std,nG=lnNG(L);
 delete s.lnk;
 if(L.wk>=nG&&!L.po){L.po={seeds:L.shape?STD.nextGames(L).seeds:STD.rank(L,0).slice(0,L.rules.league.playoffTeams),ch:null,ru:null};L.wk=nG}   /* the local flow opens the playoffs itself */
 stdSync(s);lnDerive(s);
 if(L.po&&L.po.ch==null&&(s.over==='missed'||s.over==='elim')){stdSimRestPo2(s);stdSync(s);lnDerive(s)}
 else if(L.shape&&L.po&&L.po.ch==null&&s.over==='bye'){const keep=S;S=s;try{let g=0;while(L.po.ch==null&&g++<8){const n=STD.nextGames(L);if(n.kind!=='po'||n.pairs.some(p=>p.includes(s.stm)))break;stdPoRound(null)}stdSync(s)}finally{S=keep}lnDerive(s)}   /* v2.43: a bye seed: the round it sits out is played at once, as the local flow does */   /* a team that is out plays no more: the local flow plays the rest at once */
 return s}
function stdSimRestPo2(s){const keep=S;S=s;try{stdSimRestPo()}finally{S=keep}}
function lnKeepLocal(){
 if(!S||!S.lnk)return;lnUnwatch();LNK.sure=null;
 lnLocalize(S);save();saveNow();renderHub()}

/* ===================================================================================================================
   the screens
   =================================================================================================================== */
const lnBtn=(act,txt,cls,extra)=>`<button class="btn ${cls||''}" data-ln="${act}" ${extra||''}>${txt}</button>`;
/* ----- JOIN LEAGUE on MY LEAGUES ----- */
function lnJoinHtml(){
 const J=HOME.join;
 if(J.step==='code')return`<h1 class="mh" style="font-size:1.3em">JOIN A LINKED LEAGUE</h1><p>${sc(`ENTER THE 5-DIGIT JOIN CODE YOUR FRIEND GAVE YOU (OLDER LEAGUES: 6 LETTERS AND DIGITS). YOU NEED AN INTERNET CONNECTION TO JOIN.`)}</p>
 <div class="row"><input id="lncode" maxlength="9" placeholder="12345" aria-label="Join code" value="${hmEsc(J.code||'')}" inputmode="${J.kb==='abc'?'text':'numeric'}" autocomplete="off" autocapitalize="characters" spellcheck="false" style="width:9em;text-transform:uppercase">${lnBtn('kbd',J.kb==='abc'?'123':'ABC','xs alt','aria-label="'+(J.kb==='abc'?'NUMBER KEYBOARD':'Letter keyboard, for an older 6-character code')+'"')}${lnBtn('find','FIND LEAGUE','',J.busy?'disabled':'')}${lnBtn('cancel','CANCEL','alt')}</div>
 <p class="sm" id="lnmsg" role="status">${sc(`${hmEsc(J.busy?'LOOKING...':J.msg||'')}`)}</p>`;
 const I=J.info,m=I.meta,pk=J.pick,wk=m.ph==='reg'&&m.wk<14?'WEEK '+(m.wk+1)+' OF 14':m.wk>=16?'SEASON OVER':'PLAYOFFS';
 return`<h1 class="mh" style="font-size:1.3em">${hmEsc(m.nm)}</h1><p class="sm">${sc(`JOIN CODE ${hmEsc(I.code)} - SEASON ${m.season} - ${wk}`)}</p>
 <p>${sc(`PICK AN OPEN TEAM:`)}</p><div class="tg">${I.teams.map(t=>{const st=t.mine?'YOURS':t.slot?'CLAIMED BY '+t.slot.nm:'OPEN',off=t.slot&&!t.mine;
  return`<button class="tb ${pk===t.i?'on':''}" data-ln="pick" data-i="${t.i}" ${off||J.busy?'disabled':''}>${hmEsc(t.nm)}<small style="display:block">${sc(`${hmEsc(st)}`)}</small></button>`}).join('')}</div>
 <div class="row"><span class="sm">${sc(`YOUR NAME`)}</span><input id="lnnm" maxlength="40" value="${hmEsc(J.nm||'')}" autocomplete="off" autocapitalize="characters" spellcheck="false" style="width:12em"></div>
 <div class="row">${lnBtn('go',pk!=null&&I.teams[pk]&&I.teams[pk].mine?'RESUME THIS TEAM':'JOIN THIS TEAM','',pk==null||J.busy?'disabled':'')}${lnBtn('refresh','REFRESH','alt',J.busy?'disabled':'')}${lnBtn('back','BACK','alt')}</div>
 <p class="sm" id="lnmsg" role="status">${sc(`${hmEsc(J.busy?'WORKING...':J.msg||'')}`)}</p>`}
function lnJoinRead(){const a=$('lncode'),b=$('lnnm'),J=HOME.join;if(a&&J)J.code=a.value;if(b&&J)J.nm=b.value}
async function lnMenu(act,b){
 if(act==='join'){if(!lnHostOK()){notice('Linked leagues only work on the installed or GitHub version');return}HOME.join={step:'code',code:'',busy:false,msg:'',nm:LNK.lastNm||''};renderHome();const e=$('lncode');if(e)try{e.focus()}catch(x){quiet('lk:lnMenu',x)};return}
 const J=HOME.join;if(!J||J.busy&&act!=='cancel')return;
 lnJoinRead();
 if(act==='cancel'){HOME.join=null;renderHome();return}
 if(act==='kbd'){lnJoinRead();const J=HOME.join;if(!J)return;J.kb=J.kb==='abc'?'num':'abc';renderHome();const e=$('lncode');if(e)try{e.focus()}catch(x){quiet('lk:lnMenu',x)};return}   /* v2.63: ABC / 123 beside the code field (number keyboard first) */
 if(act==='back'){HOME.join={step:'code',code:J.code||(J.info&&J.info.code)||'',busy:false,msg:'',nm:J.nm};renderHome();return}
 if(act==='pick'){J.pick=+b.dataset.i;J.msg='';renderHome();return}
 if(act==='find'||act==='refresh'){
  const code=act==='refresh'?J.info.code:J.code;J.busy=true;J.msg='';renderHome();
  try{const info=await lnFind(code);if(HOME.join!==J)return;J.info=info;J.step='teams';if(J.pick!=null&&(!info.teams[J.pick]||info.teams[J.pick].slot&&!info.teams[J.pick].mine))J.pick=null;J.busy=false}
  catch(e){if(HOME.join!==J)return;J.busy=false;J.msg=lnMsg(e)}
  renderHome();return}
 if(act==='go'){
  if(J.pick==null)return;J.busy=true;J.msg='';renderHome();
  try{const nm=lnName(J.nm);LNK.lastNm=nm;const s=await lnJoin(J.info,J.pick,nm);if(HOME.join!==J)return;HOME.join=null;hmPlay(s.id);return}
  catch(e){if(HOME.join!==J)return;J.busy=false;J.msg=lnMsg(e);
   if(e&&e.kind==='taken'){try{J.info=await lnFind(J.info.code);J.pick=null}catch(x){quiet('lk:lnMenu',x)}}}
  renderHome()}}

/* ----- the LINKED card on the hub ----- */
function lnSubItem(s){const c=lnCur(s);return c?(s.lnk.queue||[]).find(q=>q.k==='sub'&&q.s===c.season&&q.w===c.wkNo):null}
function lnPanel(){
 const s=S,k=s.lnk,m=k.lastMeta||{},st=k.st;let h='';
 const sync=`<div class="row">${lnBtn('sync','SYNC NOW','xs alt',LNK.busy?'disabled':'')}${LNK.sure==='leave'?lnBtn('leave2','SURE? LEAVE','xs alt')+lnBtn('leave0','NO','xs alt'):lnBtn('leave','LEAVE LEAGUE','xs alt')}</div>`;
 if(st==='claimed'||st==='freed'||st==='gone'){
  const t=st==='claimed'?'This team is claimed by another device':st==='freed'?'The commissioner gave your team away or freed it':'The commissioner\'s league is not in the cloud any more';
  h=`<p style="color:var(--c-acc)">${sc(`${t}`)}</p><p class="sm">${sc(`YOU CAN KEEP THE LEAGUE ON THIS DEVICE AS A NORMAL LOCAL LEAGUE. IT STAYS AS IT IS NOW.`)}</p><div class="row">${lnBtn('keep','KEEP AS A LOCAL LEAGUE','')}</div>`}
 else{
  const c=lnCur(s),q=lnSubItem(s),lines=[];
  lines.push(`PLAYING AS ${hmEsc(k.nm)}. ${lnIsCommish(s)?'You are the commissioner.':'The commissioner moves the league forward.'}`);
  lines.push(`LAST SYNCED ${lnClock(k.lastSync)}${k.err?' - '+hmEsc(k.err):''}`);
  if(c&&lnSimMarked(s,c))lines.push('Simmed by commissioner, no need to play. You may still play for fun, it will not count.');
  if(m.hold)lines.push(lnIsCommish(s)?'You are holding this week. Friends see it.':'The commissioner is holding this week.');
  if(q&&q.st!=='late'){const r=q.pa+'-'+q.pb;
   lines.push(q.st==='sent'?'YOUR RESULT '+r+' IS SENT':q.st==='fail'?'YOUR RESULT '+r+' FAILED TO SEND'+(q.e?' - '+hmEsc(q.e):''):q.st==='void'?hmEsc(q.e||'YOUR RESULT WAS REMOVED'):'YOUR RESULT '+r+' IS WAITING TO SEND')}
  const nu=(k.queue||[]).filter(x=>x.k==='up').length;
  if(nu)lines.push(nu+' UPGRADE'+(nu>1?'S':'')+' WAITING TO SEND');
  if(k.note)lines.push(hmEsc(k.note));
  const bad=(k.queue||[]).some(x=>x.st==='fail');
  if(LNK.sure==='leave')lines.push('Leaving frees your team for someone else. The league stays on this device as a local league. Results and UPGRADES not sent yet are lost.');
  h=`<div class="sm">${lines.map(x=>sc(`${x}`)).join('<br>')}</div>${lnAdvHtml(s)}${lfDepthBtn()}${bad?`<div class="row">${lnBtn('retry','TRY SENDING AGAIN','xs')}</div>`:''}${sync}`}
 return`<div class="card hbw"><h3>LINKED LEAGUE</h3>${h}</div>`}   /* v2.53: the code lives in SETTINGS > LEAGUE */
/* the hub of a season that is over for my team (or for the whole league) while the commissioner has not moved on */
function lnWaitHub(){
 const s=S,L=s.std,k=s.lnk,mc=myC().c,n=STD.nextGames(L),ch=L.po&&L.po.ch!=null?L.teams[L.po.ch].nm:null,
  txt=s.over==='champ'?'You won the Pigskin Bowl!':s.over==='missed'?'YOUR TEAM MISSED THE PLAYOFFS':s.over==='bye'?'YOU HAVE A BYE THIS ROUND':'YOUR PLAYOFF RUN IS OVER',
  sub2=s.over==='bye'?'Your team sits this round out. Waiting for the commissioner to play the round.':n.kind==='done'?'The season is over. The champion: '+hmEsc(ch||'')+'. Waiting for the commissioner to '+(L.dp==='full'?'OPEN THE OFFSEASON (the draft, FREE AGENCY and the ROSTER CHECK).':'Start the NEXT SEASON.'):'The playoffs are still on. Watch them in the standings.';
 const row=(go,name,t)=>`<button type="button" class="btn alt hbli" data-go="${go}"><span class="hbln"><b>${name}</b><small>${sc(`${t}`)}</small></span><span class="hbgo" aria-hidden="true">&gt;</span></button>`;
 return`<div class="hbh" style="border-color:${mc}"><div style="text-align:left"><div class="hbt tkc" style="${tkS(mc)}">${hmEsc(s.name)}</div><div class="sm">${sc(`${hmEsc(L.nm)} - SEASON ${s.season}${s.champs?' - TITLES '+s.champs:''}`)}</div></div><div class="hbc"><span class="sm">${sc(`CREDITS`)}</span><b>${s.credits}</b></div></div>
 <div class="hbr">RECORD ${hbRec(s)}</div>
 <div class="card hbn"><h3>${txt}</h3><p class="sm">${sc(`${sub2}`)}</p>${s.last?`<p>${sc(`LAST: ${hmEsc(s.last)}`)}</p>`:''}</div>
 ${lnPanel()}<div class="card hbw"><h3>TO DO</h3><div class="hbtd">${row('up','UPGRADES','CREDITS TO SPEND')}${row('book','PLAYBOOK','DESIGN YOUR PLAYS')}${row('stand','STANDINGS','SCHEDULE AND PLAYOFFS')}</div></div>`}
function lnTag(){return S&&S.lnk?`<div class="row" style="color:var(--c-acc);margin-bottom:.4em;align-items:center"><span class="sm" style="flex:1">${sc(`LINKED LEAGUE - LAST SYNCED ${lnClock(S.lnk.lastSync)}`)}</span>${lnBtn('sync',LNK.busy?'SYNCING...':'SYNC NOW','xs alt',LNK.busy?'disabled':'')}</div>`:''}   /* v2.62: a SYNC NOW button next to the time of the last sync, on the standings page */
/* clicks on the hub card */
async function lnHubClick(act){
 const s=S;if(!s||!s.lnk)return;
 if(act==='retry'){if(LNK.busy)return;LNK.busy=true;lnRefresh();const r=await lnFlush({retry:true});LNK.busy=false;lnRefresh();notice(r.kind==='offline'?'Offline. Your result stays in the queue':r.kind==='failed'?'THE CLOUD REFUSED IT AGAIN':'SENT');return}
 if(act==='sync'){if(LNK.busy)return;LNK.busy=true;lnRefresh();const r0=lnPending(s)?await lnFlush({retry:true}):null,r=r0&&r0.kind!=='none'&&r0.kind!=='done'&&r0.kind!=='failed'&&r0.kind!=='offline'?r0:await lnPull({force:true});LNK.busy=false;lnRefresh();
  if(r0&&r0.kind==='offline')notice('Offline. Your league and your queue are kept on this device');else if(r0&&r0.kind==='failed')notice('SOME THINGS COULD NOT BE SENT');else
  if(r.kind==='err')notice(r.err==='quota'?CQ.TXT:r.err==='net'?'Offline. Your league is kept on this device':'SYNC FAILED');else if(r.kind==='season')notice('NEW SEASON FROM THE COMMISSIONER');else if(r.kind==='moved')notice('LEAGUE UPDATED');else if(r.kind==='same')notice('ALREADY UP TO DATE');return}
 if(act==='fopen')return lfStep('open');
 if(act==='fdepth')return lfDepthOpen();
 if(act==='adv'||act==='advsim'||act==='hold'||act==='unhold'||act==='advx')return lnAdv(act);
 if(act==='keep')return lnKeepLocal();
 if(act==='leave'){LNK.sure='leave';lnRefresh();return}
 if(act==='leave0'){LNK.sure=null;lnRefresh();return}
 if(act==='leave2')return lnLeave()}
/* ===================================================================================================================
   v2.44: the commissioner of a league in the account moves it forward from the phone (the same lg-cloud.js calls and checks as HQ)
   =================================================================================================================== */
const LNA={busy:false,msg:'',sit:null};   /* sit = {names:[who has not played], conflict:bool}; lives only while the screen is open */
const lnIsCommish=s=>!!(s&&s.lnk&&!s.lnk.st&&s.lnk.lastMeta&&s.lnk.lastMeta.cm&&s.lnk.lastMeta.cm===s.lnk.uid);
const lnT=(p,ms)=>LNK.test?p:cgT(p,ms||30000);
function lnAdvHtml(s){
 if(!lnIsCommish(s))return'';
 const L=s.std,n=STD.nextGames(L),m=s.lnk.lastMeta||{},b=LNA.busy,d=b?'disabled':'';
 const step=n.kind==='done'?(L.dp==='full'?'The season is over. OPEN THE OFFSEASON: the draft, FREE AGENCY and the ROSTER CHECK come next, one step at a time.':'The season is over. The offseason is next.'):LNC.roundName(n,L.shape);
 const fu=L.dp==='full'&&n.kind==='done',main=n.kind==='reg'?'ADVANCE WEEK':n.kind==='po'?'ADVANCE PLAYOFFS':fu?'OPEN THE OFFSEASON':'OFFSEASON';
 let h=`<div class="sm" style="margin-top:.6em">${sc(`${hmEsc(step)}`)}</div>`;
 if(b)h+=`<p class="sm">${sc(`WORKING...`)}</p>`;
 else if(LNA.msg)h+=`<p class="sm" style="color:var(--c-acc)" role="status">${sc(`${hmEsc(LNA.msg)}`)}</p>`;
 const sit=LNA.sit;
 if(sit&&!b&&sit.names.length)h+=`<p class="sm">${sc(`NOT PLAYED YET: ${hmEsc(sit.names.join(', '))}`)}</p>`;
 let btns=lnBtn(fu?'fopen':'adv',main,'',d);
 if(sit&&sit.names.length&&!b)btns+=lnBtn('advsim','ADVANCE AND SIM THE MISSING GAMES','alt',d)+(m.hold?'':lnBtn('hold','HOLD THE WEEK','alt',d))+lnBtn('advx','WAIT','alt',d);
 if(m.hold&&!b)btns+=lnBtn('unhold','STOP HOLDING','alt',d);
 return`${h}<div class="row">${btns}</div>`}
/* a fresh look before anything is written: pending results go first, then a plain pull. Returns {c, m} or null (the reason is in LNA.msg) */
async function lnAdvFresh(s){
 let c;try{c=await lnConn()}catch(e){LNA.msg=lnMsg(e);return null}
 if(!c.google){LNA.msg='SIGN IN WITH GOOGLE (HOME screen) to move a league in your account.';return null}
 const n0=s.std.res.length,ssn0=s.std.ssn;   /* what this screen shows: sending my result first pulls too, so the change is measured against the screen, not against the pull */
 if(lnPending(s)){await lnFlush({retry:true});if(S!==s)return null}
 const r=await lnPull();if(S!==s)return null;
 if(r.kind==='err'){LNA.msg=r.msg;return null}
 if(r.kind==='claimed'||r.kind==='freed'||r.kind==='gone')return null;
 if(r.kind==='moved'||r.kind==='season'||s.std.res.length!==n0||s.std.ssn!==ssn0){LNA.msg='The league changed, reload: HQ or another device moved it on. This phone has been updated. Look at it and tap again.';return null}
 return{c:c,m:s.lnk.lastMeta}}
const lnExpect=m=>({season:m.season,wk:m.wk,ph:m.ph,updatedAt:m.u});
/* who has not played this week, worked out with HQ's own weekSituation */
async function lnWho(s,c){
 const k=s.lnk,mg=await c.ad.get(lnPath.meta(k.lg));if(!mg.exists)return null;
 const meta=mg.data,L0=s.std,parts=await LNC.readForAdvance(c.ad,k.lg,meta,{weeks:lnWeeksOf(L0),hist:lnHistOf(L0)}),L=LNC.buildLeague(meta,parts.teamDocs,parts.weeks,parts.hist),plan=STD.nextGames(L);
 if(plan.kind==='done')return null;
 const wkNo=LNC.planWeekNo(plan),humans=LNC.humansOf(parts.slots),subs=await LNC.readSubs(c.ad,k.lg,meta.season,wkNo,plan,LNC.layoutOf(meta)===2?humans:null),sit=LNC.weekSituation(L,plan,subs,humans,meta.ovr,meta.season,wkNo,LNC.picksFromMeta(meta,meta.season,wkNo));
 const who=i=>i===(s.stm|0)?'YOU':String((parts.slots[String(i)]&&parts.slots[String(i)].nm)||L.teams[i].nm).toUpperCase()+' ('+String(L.teams[i].nm).toUpperCase()+')';
 const names=[];sit.missing.forEach(gi=>{const g=sit.games[gi];[g.h,g.a].forEach(i=>{if(parts.slots[String(i)])names.push(who(i))})});
 const cf=sit.conflicts.map(gi=>{const g=sit.games[gi];return L.teams[g.h].nm+' VS '+L.teams[g.a].nm});
 return{names:names,conflicts:cf,ties:sit.ties.length}}
/* ADVANCE WEEK / ADVANCE PLAYOFFS / OFFSEASON and the buttons around them */
async function lnAdv(act){
 const s=S;if(!s||!s.lnk||LNA.busy||!lnIsCommish(s))return;
 if(act==='advx'){LNA.sit=null;LNA.msg='';lnRefresh();return}
 LNA.busy=true;LNA.msg='';if(act==='adv'||act==='advsim')LNA.sit=null;lnRefresh();
 const k=s.lnk;let note='';
 try{
  const f=await lnAdvFresh(s);if(S!==s)return;
  if(!f)return;
  const c=f.c,exp=lnExpect(f.m),n=STD.nextGames(s.std);
  let res=null;
  try{
   if(act==='unhold'||act==='hold'){res=await lnT(LNC.advanceWeek(c.ad,k.lg,{uid:c.uid,expect:exp,mode:act}))}
   else if(n.kind==='done'){
    if(act!=='adv')return;
    res=await lnT(LNC.runOffseason(c.ad,k.lg,{uid:c.uid,expect:exp,cache:{weeks:lnWeeksOf(s.std),hist:lnHistOf(s.std)}}),45000)}
   else res=await lnT(LNC.advanceWeek(c.ad,k.lg,{uid:c.uid,expect:exp,mode:act==='advsim'?'sim':undefined,cache:{weeks:lnWeeksOf(s.std),hist:lnHistOf(s.std)}}),45000)}
  catch(e){
   if(S!==s)return;
   const kd=lnKind(e);
   if(kd==='stale'||(e&&e.cloud&&e.kind==='stale')){await lnPull({force:true});LNA.msg='The league already moved on: HQ or another device advanced it first. Nothing was changed. This phone has been updated.';return}
   if(e&&e.cloud&&e.kind==='bad'&&n.kind!=='done'){
    let w=null;try{w=await lnWho(s,c)}catch(e2){quiet('lk:lnAdv',e2)}
    if(w&&w.conflicts.length){LNA.msg='Two players sent different scores for '+w.conflicts[0].toUpperCase()+'. Choose which one counts in HQ, or ask one of them to PLAY AGAIN.';return}
    if(w&&w.ties){LNA.msg=lnMsg(e);return}
    if(w&&w.names.length){LNA.sit={names:w.names};LNA.msg='Some games with a person in them have not been played.';return}}
   if(kd==='net'){   /* the answer was lost: look whether it went through */
    const r=await lnPull();if(S!==s)return;
    LNA.msg=r.kind==='moved'||r.kind==='season'?'The league moved on. This phone has been updated.':'No connection. Nothing was changed. Try again when you are online.';return}
   LNA.msg=lnMsg(e);return}
  if(S!==s)return;
  if(res.kind==='held'||res.kind==='unheld'){k.lastMeta=lnMetaOf(res.meta);save();LNA.sit=null;LNA.msg=res.kind==='held'?'The week is on hold. Friends see it.':'The hold is off.';return}
  const sm=res.autoSim&&res.autoSim.length?' '+res.autoSim.length+' GAME'+(res.autoSim.length>1?'S':'')+' SIMMED.':'';
  const label=res.kind==='offseason'?'Offseason done. Season '+res.meta.season+' starts.':'Advanced: '+LNC.roundName(res.plan,s.std.shape)+'.'+sm+(res.done?' The season is over.':'');
  const pr=await lnPull({force:true,meta:res.meta});if(S!==s)return;
  LNA.sit=null;LNA.msg=label;note=label}
 finally{LNA.busy=false;if(S===s){try{lnRefresh()}catch(e){quiet('lk:lnAdv',e)}if(note)notice(note)}}}
/* SIM GAME as the commissioner: his own game is marked SIM (like HQ's SIM mark), so one tap on ADVANCE moves the week */
async function lnSimMine(c){
 const s=S;if(LNA.busy)return;LNA.busy=true;LNA.msg='';lnRefresh();let note='';
 try{
  const f=await lnAdvFresh(s);if(S!==s||!f)return;
  const cur=lnCur(s);if(!cur)return;
  try{const m=await lnT(LNC.setSimMark(f.c.ad,s.lnk.lg,{uid:f.c.uid,expect:lnExpect(f.m),wkNo:cur.wkNo,gi:cur.gi,on:true}));s.lnk.lastMeta=lnMetaOf(m);save();LNA.msg='Your game is simmed. Tap ADVANCE WEEK when the others are done.';note=LNA.msg}
  catch(e){if(S!==s)return;if(e&&e.cloud&&e.kind==='stale'){await lnPull({force:true});LNA.msg='The league already moved on. This phone has been updated.'}else LNA.msg=lnMsg(e)}}
 finally{LNA.busy=false;if(S===s){try{lnRefresh()}catch(e){quiet('lk:lnSimMine',e)}notice(note||LNA.msg||'DONE')}}}
/* LEAVE LEAGUE (asked first): my slot is deleted (the team is OPEN again for someone else), the league stays on this device as a NORMAL local Standard league. Needs a connection; what is still waiting to be sent is tried once first and is lost if it cannot be sent. */
async function lnLeave(){
 const s=S;LNK.sure=null;if(!s||!s.lnk||LNK.busy){lnRefresh();return}
 LNK.busy=true;lnRefresh();
 try{
  const k=s.lnk;let c=null;
  if(!k.st){
   try{c=await lnConn()}catch(e){notice('You need a connection to leave, so your team can be freed');return}
   if(lnPending(s)){try{await lnFlush({retry:true})}catch(e){quiet('lk:lnLeave',e)}}
   if(S!==s||!s.lnk)return;
   try{const sp=lnPath.slot(k.lg,k.idx),sg=await c.ad.get(sp);if(sg.exists&&sg.data.uid===c.uid)await c.ad.del(sp)}
   catch(e){notice(lnKind(e)==='net'?'No connection. You are still in the league.':'The cloud refused this. You are still in the league.');return}}
  lnUnwatch();lnLocalize(s);save();saveNow();LNK.game=null;renderHub();
  notice(k.st?'The league stays on this device as a local league':'You left. The league stays on this device as a local league.')}
 finally{LNK.busy=false;if(S&&S.lnk)lnRefresh()}}
/* ===================================================================================================================
   PLAY, SEND, CREDITS (Milestone 2)
   =================================================================================================================== */
const lnWait=ms=>new Promise(r=>setTimeout(()=>r({kind:'wait'}),ms));
const lnTx=(c,fn)=>LNK.test?c.ad.transaction(fn):cgT(c.ad.transaction(fn));
const lnPending=s=>!!(s&&s.lnk&&((s.lnk.queue||[]).some(x=>x.k==='up'||x.st==='wait'||x.st==='fail')||s.lnk.xd));
function lnPlayLabel(){
 const c=lnCur(S);if(!c)return'PLAY GAME';
 if(lnSimMarked(S,c))return'PLAY FOR FUN';
 const q=lnSubItem(S);return q&&q.st!=='void'&&q.st!=='late'?'PLAY AGAIN':'PLAY GAME'}
/* PLAY GAME: only the cloud's CURRENT week is played. A short pull first; when the league moved on, the new week is shown instead of the old one. Offline, the local week is played and its result waits in the queue. */
async function lnPlayGo(){
 const s=S;if(!s||!s.lnk||LNK.go)return;
 if(s.lnk.st){lnRefresh();notice('THIS LEAGUE NEEDS YOUR ATTENTION FIRST');return}
 LNK.go=true;
 try{
  if(lnHostOK()){
   const r=await Promise.race([lnPull(),lnWait(5000)]);
   if(S!==s)return;
   if(r&&(r.kind==='moved'||r.kind==='season')){lnRefresh();notice(r.kind==='season'?'NEW SEASON FROM THE COMMISSIONER':'The commissioner moved the league on. Check your new game');return}
   if(r&&(r.kind==='claimed'||r.kind==='freed'||r.kind==='gone')){lnRefresh();return}}
  const c=lnCur(s);
  if(!c){lnRefresh();notice('NO GAME TO PLAY RIGHT NOW');return}
  LNK.game={s:c.season,w:c.wkNo,gi:c.gi,opp:c.opp,fun:lnSimMarked(s,c)};
  foPlay()}
 finally{LNK.go=false}}
const LN_MAXSC=80;   /* v2.82: the most points a linked-league result can carry (the cloud rules accept 0 to 80, as a finished week's rows already did) */
/* the game that just ended: queue the result (a result of the commissioner's SIM week or a game for fun is not queued) */
function lnAfterGame(win,tie,cr,mp,op,src){
 const s=S,k=s.lnk;let g=LNK.game;LNK.game=null;
 if(g&&(g.s!==s.std.ssn))g=null;
 const c=g||(()=>{const x=lnCur(s);return x?{s:x.season,w:x.wkNo,gi:x.gi,opp:x.opp,fun:lnSimMarked(s,x)}:null})();
 if(!c)return 0;
 if(c.fun){k.note='This game was for fun. It does not count.';save();return 0}
 const me=s.stm|0;let pa=Math.max(0,Math.min(LN_MAXSC,mp|0)),pb=Math.max(0,Math.min(LN_MAXSC,op|0));   /* v2.82: the cap is LN_MAXSC (80, the same as a finished week's rows); it was 56 and cut a bigger score down */
 if((mp|0)!==(op|0)&&pa===pb){if(mp>op)pb=LN_MAXSC-1;else pa=LN_MAXSC-1}
 let tieNote='';
 if((mp|0)===(op|0)&&c.w>=100){   /* v2.37: a LEVEL playoff game is decided here, by the same seeded coin as a hand-played one (lgPoCoin: +3 to one side), so the cloud never receives a tied playoff result. A regular-season tie stays a tie. */
  try{const x=lnCur(s);
   if(x&&x.po&&x.season===c.s&&x.wkNo===c.w&&x.gi===c.gi){
    const mine=lgPoCoin(s.std.rs,c.s,c.w,c.gi,x.home);
    if(mine){pa+=3;if(pa>LN_MAXSC){pb-=pa-LN_MAXSC;pa=LN_MAXSC}}else{pb+=3;if(pb>LN_MAXSC){pa-=pb-LN_MAXSC;pb=LN_MAXSC}}
    tieNote=mine?'The playoff game was level. The coin gave the extra 3 points to you: you win.':'The playoff game was level. The coin gave the extra 3 points to them: you lose.'}}catch(e){quiet('lk:lnAfterGame',e)}}
 const q=(k.queue=k.queue||[]).filter(x=>!(x.k==='sub'&&x.s===c.s&&x.w===c.w));
 q.push({k:'sub',s:c.s,w:c.w,gi:c.gi,a:me,b:c.opp,pa:pa,pb:pb,t:Date.now(),st:'wait',n:0,e:''});
 k.queue=q;k.note=tieNote;
 const key=c.s+'-'+c.w;
 if(k.cw!==key){k.cw=key;s.credits+=cr}else cr=0;           /* the credits of a week are given once, however often the game is played again */
 save();Promise.resolve().then(()=>lnFlush());return cr}
/* UPGRADES: the same rise as in a local league, written down as `up` lines; the chunk goes to the cloud when it can */
function lnBuy(kind,key,cost){
 const s=S,k=s.lnk;
 if(k.st){notice('THIS LEAGUE NEEDS YOUR ATTENTION FIRST');return false}
 const x=stdTarget(kind,key);
 if(!stdCanUp(kind,key)){const w=upNew()?'TRAINING LIMIT':'POTENTIAL';notice(x&&x.ps.length>1?'ALL THESE PLAYERS ARE AT THEIR '+w:'THIS PLAYER IS AT HIS '+w);return false}
 const L=s.std,lines=[],qn=(k.queue||[]).filter(q=>q.k==='up');
 if(qn.length>=40){notice('Too many UPGRADES are waiting to send. Tap SYNC NOW first.');return false}
 const had=qn.reduce((n,q)=>n+q.lines.length,0),want=x.ps.filter(p=>p.rt[x.rk]<stdCap(p)-1e-9).length;
 if((k.un|0)+had+want>200){notice('The upgrade limit of this season is reached');return false}
 for(const p of x.ps){const old=p.rt[x.rk],nw=Math.max(old,Math.min(10,stdR1(Math.min(stdCap(p),old+1))));
  if(nw!==old){lines.push({s:L.ssn,w:L.wk,id:p.id,k:x.rk,from:old,to:nw});p.rt[x.rk]=nw}}
 s.credits-=cost;
 (k.queue=k.queue||[]).push({k:'up',s:L.ssn,w:L.wk,cost:cost,lines:lines});
 stdSync(s);save();Promise.resolve().then(()=>lnFlush());return true}
/* ---------- v2.54 (lg-cloud 1.1): the extras of MY team go into MY team document: nm, lk, lo (the wardrobe with sleeves and my own uniforms), pb (the playbook, at most 80 plays) and stx (relief, drives). Never ro, cr or up (lnPushUps, above) and never yp or pv (the commissioner's offseason writes those). k.l2 = the league is layout 2 (older leagues are left alone); k.xd = something changed that is not in the cloud yet. A refusal by the rules (not published yet) is silent: nothing is shown, nothing is retried until the next change. ---------- */
function lnXMark(s){if(s&&s.lnk&&s.lnk.l2){s.lnk.xd=1;lnXSoon()}}
function lnXSoon(){if(LNK.test||LNK.xt)return;LNK.xt=setTimeout(()=>{LNK.xt=null;if(S&&S.lnk&&S.lnk.xd&&!S.lnk.st)lnFlush({force:true})},4000)}
const lnStxOf=s=>{const o={},x=s.stx||{};if(x.relief===0||x.relief===1)o.relief=x.relief;if(x.drv===0||x.drv===1)o.drv=x.drv;if(s.qLen===60||s.qLen===90||s.qLen===150)o.q=s.qLen;if(typeof s.diff==='number'&&s.diff>=1&&s.diff<=10)o.lv=Math.round(s.diff);if(typeof s.flip==='boolean')o.fl=s.flip?1:0;return o};   /* v2.62: the quarter length, the level and the drive direction travel too (5 keys; the rules allow 6) */
async function lnPushMine(s,c){
 const k=s.lnk,pt=lnPath.team(k.lg,k.idx),t=s.std.teams[s.stm|0],lo=LNC.lookOf(t).lo,stx=lnStxOf(s);let out='ok';
 await lnTx(c,async tx=>{
  out='ok';
  const mg=await tx.get(lnPath.meta(k.lg));if(!mg.exists){out='gone';return}
  const sg=await tx.get(lnPath.slot(k.lg,k.idx));if(!sg.exists||sg.data.uid!==c.uid){out='slot';return}
  const cg=await tx.get(pt);if(!cg.exists){out='gone';return}
  const nd=Object.assign({},cg.data,{nm:t.nm,lk:{c:t.lk.c,d:t.lk.d}});
  if(lo)nd.lo=lo;else delete nd.lo;
  delete nd.pb;   /* v2.87: the playbook goes with the account (users/{uid}/playbook/book), not into the league: no pb is sent, and a pb written by an older version is dropped from MY team document (one update of my own document; the rules already allow pb among the owner's keys) */
  if(Object.keys(stx).length)nd.stx=stx;
  if(JSON.stringify(nd)===JSON.stringify(cg.data)){out='same';return}
  tx.set(pt,nd)});
 if(out==='ok'||out==='same'){k.pbd=1;k.xl=0}   /* v2.98: my look is in the cloud now */
   /* v2.87: the old pb is cleared once per phone and league (two phones of one owner never trade it back and forth) */
 return out}
/* what my team document holds goes onto this phone: the options (when nothing of mine waits to be sent) (v2.81: no playbook any more, see below). No pb or stx in the document yet: it is mine to send. */
function lnXApply(s,ch){
 if(!s||!s.lnk||!ch)return;const k=s.lnk,x=LNC.humanExtras(ch);
 if(!k.xd){if(x.stx){const r=x.stx.relief===0||x.stx.relief===1?x.stx.relief:null,d=x.stx.drv===0||x.stx.drv===1?x.stx.drv:null;s.stx=Object.assign({},s.stx);if(r!=null)s.stx.relief=r;if(d!=null)s.stx.drv=d;if(x.stx.q===60||x.stx.q===90||x.stx.q===150)s.qLen=x.stx.q;if(typeof x.stx.lv==='number'&&x.stx.lv>=1&&x.stx.lv<=10)s.diff=Math.round(x.stx.lv);if(x.stx.fl===0||x.stx.fl===1)s.flip=x.stx.fl===1}}
 /* v2.81: a pulled pb (mine or a friend's) is NOT merged into the phone any more: the playbook goes with the account (pbk.js pbSync), a friend's plays come only by league file or backup code */
 if(!ch.stx||(ch.pb&&!k.pbd))k.xd=1}   /* v2.87: no pb is expected any more; a pb still in my document is dropped by one push */
/* write my queued upgrades into MY team chunk: ro, cr and up only, in one transaction that re-reads the chunk (so a chunk is never overwritten with a stale copy) and refuses during a season change */
async function lnPushUps(s,c){
 const k=s.lnk,items=(k.queue||[]).filter(q=>q.k==='up');
 if(!items.length)return{kind:'none'};
 const season=items[0].s,pt=lnPath.team(k.lg,k.idx);let out=null;
 await lnTx(c,async tx=>{
  out=null;
  const mg=await tx.get(lnPath.meta(k.lg));
  if(!mg.exists){out={kind:'gone'};return}
  if(mg.data.season!==season){out={kind:'season'};return}
  const sg=await tx.get(lnPath.slot(k.lg,k.idx));
  if(!sg.exists||sg.data.uid!==c.uid){out={kind:'slot'};return}
  const cg=await tx.get(pt);if(!cg.exists){out={kind:'gone'};return}
  const d=cg.data,ro=d.ro.map(p=>Object.assign({},p,{rt:Object.assign({},p.rt)})),cu=Array.isArray(d.up)?d.up:[],add=[];
  const same=(a,b)=>a&&b&&a.s===b.s&&a.id===b.id&&a.k===b.k&&a.from===b.from&&a.to===b.to;
  for(const it of items)for(const ln of it.lines){
   const p=ro.find(z=>z.id===ln.id);
   if(!p){out={kind:'stale'};return}
   if(p.rt[ln.k]===ln.from){p.rt[ln.k]=ln.to;add.push(ln)}
   else if(p.rt[ln.k]===ln.to&&cu.some(e=>same(e,ln))){}      /* it is there already: only the answer was lost */
   else{out={kind:'stale'};return}}
  if(!add.length){out={kind:'ok',n:cu.length,cr:d.cr};return}
  const up=cu.concat(add);if(up.length>200){out={kind:'full'};return}
  tx.set(pt,Object.assign({},d,{ro:ro,cr:s.credits,up:up}));
  out={kind:'ok',n:up.length,cr:s.credits}});
 return out}
/* one send: pull first (the league moves, stale things are dropped), then my queued results, then my queued upgrades. Never throws. o.retry also tries the results that were refused before. */
function lnFlush(o){
 o=o||{};const s=S;
 if(!s||!s.lnk)return Promise.resolve({kind:'none'});
 if(LNK.fl&&LNK.fl.s===s)return LNK.fl.p;
 const p=(async()=>{
  const k=s.lnk;
  if(!lnPending(s)&&!o.force)return{kind:'none'};
  if(k.st)return{kind:'blocked'};
  let c;try{c=await lnConn()}catch(e){return lnFail(s,e)}
  let xnet=false;
  if(k.nw&&!o.force){const r0=await lnPull({});if(S!==s||!s.lnk)return r0;if(k.nw){if(!String(k.note||'').includes(k.nw))lnNote(k,k.nw);save();return{kind:'newer',text:k.nw}}}   /* v3.82: a league saved by a newer version: look again, then keep everything queued */
  if(k.xd&&!k.st){   /* v2.75: MY look (uniforms, playbook, options) goes up BEFORE the league is pulled. A forced pull rebuilds the league from the cloud and used to wipe a uniform picked a few seconds ago, and then the old look was sent back up. */
   try{const r0=await lnPushMine(s,c);k.xd=0;if(r0==='gone'||r0==='slot')k.xd=0}
   catch(e){const kd=lnKind(e);if(lnLater(kd))xnet=true;else k.xd=0}
   if(S!==s||!s.lnk)return{kind:'none'}}
  if(xnet){const sc0=()=>{if(!LNK.test&&!LNK.rt)LNK.rt=setTimeout(()=>{LNK.rt=null;if(lnPending(S))lnFlush()},45000)};sc0();return{kind:'offline'}}   /* not sent: do not pull over it, try again soon */
  const r=await lnPull(o.force?{force:true}:{});
  if(S!==s||!s.lnk)return r;
  const sched=()=>{if(!LNK.test&&!LNK.rt)LNK.rt=setTimeout(()=>{LNK.rt=null;if(lnPending(S))lnFlush()},45000)};
  if(r.kind==='err'&&lnLater(r.err)){sched();return{kind:'offline'}}
  if(r.kind==='err'||r.kind==='claimed'||r.kind==='freed'||r.kind==='gone')return r;
  if(k.nw){if(!String(k.note||'').includes(k.nw))lnNote(k,k.nw);save();return{kind:'newer',text:k.nw}}   /* v3.82: the league was saved by a newer version: results, upgrades and my team document stay queued */
  let net=false,fails=0;
  for(const it of k.queue.slice()){
   if(it.k!=='sub'||!(it.st==='wait'||(o.retry&&it.st==='fail')))continue;
   const cur=lnCur(s);
   if(!cur||cur.season!==it.s||cur.wkNo!==it.w||cur.gi!==it.gi){it.st='late';lnNote(k,'The commissioner moved on before your result was sent. It was not sent.');continue}
   if(lnSimMarked(s,cur)){it.st='void';it.e='SIMMED BY COMMISSIONER';continue}
   if(net)continue;
   try{const doc={a:it.a,b:it.b,pa:it.pa,pb:it.pb,uid:c.uid,t:it.t,gi:it.gi},bj=bxFor(s.id,it.s,it.w,it.a,it.b,it.pa,it.pb),sp=lnPath.sub(k.lg,it.s,it.w,k.idx);   /* v2.86: the box of this game rides in the same document (one JSON string); rules without bx refuse it, so it is sent again without */
    if(bj)doc.bx=bj;const rj=typeof rcFor==='function'?rcFor(s.id,it.s,it.w,it.a,it.b,it.pa,it.pb):null;if(rj)doc.rc=rj;   /* v3.89: the recap of this game rides along too (rules without rc refuse it: sent again without it, then without the box) */
    try{await c.ad.set(sp,doc)}catch(e0){if(lnKind(e0)!=='denied'||!(rj||bj))throw e0;
     if(rj){delete doc.rc;try{await c.ad.set(sp,doc)}catch(e1){if(bj&&lnKind(e1)==='denied'){delete doc.bx;await c.ad.set(sp,doc)}else throw e1}}
     else{delete doc.bx;await c.ad.set(sp,doc)}}
    it.st='sent';it.e='';it.n=(it.n|0)+1}
   catch(e){it.n=(it.n|0)+1;if(lnLater(lnKind(e))){net=true;it.st='wait'}else{it.st='fail';it.e=lnMsg(e);fails++}}}
  k.queue=k.queue.filter(it=>!(it.k==='sub'&&it.st==='late'));   /* a late result is told once (in the note), then gone */
  let up=null;
  if(!net&&(k.queue||[]).some(q=>q.k==='up')){
   for(let tries=0;tries<2;tries++){
    if(!k.queue.some(q=>q.k==='up'))break;
    try{up=await lnPushUps(s,c)}catch(e){if(lnLater(lnKind(e)))net=true;else{k.err=lnMsg(e);fails++}break}
    if(up.kind==='ok'){k.queue=k.queue.filter(q=>q.k!=='up');k.un=up.n;k.err='';if(up.cr!=null)s.std.teams[s.stm|0].cr=up.cr;break}
    if(up.kind==='stale'||up.kind==='full'||up.kind==='season'){
     if(up.kind==='full')k.queue.forEach(q=>{if(q.k==='up')q.bad=1});
     const r2=await lnPull({force:true});if(S!==s)break;if(r2.kind==='err'){net=lnLater(r2.err);break}
     continue}
    break}}
  if(!net&&k.xd&&!k.st){
   try{const r=await lnPushMine(s,c);k.xd=0;if(r==='gone'||r==='slot')k.xd=0}
   catch(e){const kd=lnKind(e);if(lnLater(kd))net=true;else k.xd=0}}   /* denied or any other refusal: silent, tried again at the next change */
  save();
  if(net)sched();
  return{kind:net?'offline':fails?'failed':'done',up:up&&up.kind}})();
 LNK.fl={s:s,p:p};
 const done=()=>{if(LNK.fl&&LNK.fl.p===p)LNK.fl=null;try{lnRefresh()}catch(e){quiet('lk:done',e)}};
 p.then(done,done);return p}
try{window.addEventListener('online',()=>{if(S&&S.lnk&&lnPending(S))lnFlush({retry:true})})}catch(e){quiet('lk:start',e)}
/* a saved link must be well formed before a backup or a cloud copy is accepted (bkShape); a save without the field is valid as it always was */
function lnShape(d){
 const k=d.lnk;if(!k||typeof k!=='object'||Array.isArray(k)||!d.std)return false;
 const str=(v,a,b)=>typeof v==='string'&&v.length>=a&&v.length<=b;
 if(!str(k.lg,1,64)||typeof k.code!=='string'||!LNC.CODE_RULE.test(k.code)||k.idx!==d.stm||!str(k.uid,1,128)||!str(k.nm,1,40))return false;
 if(k.lastSync!==undefined&&!(typeof k.lastSync==='number'&&isFinite(k.lastSync)))return false;
 if(k.st!=null&&!['claimed','freed','gone'].includes(k.st))return false;
 const m=k.lastMeta;
 if(m!=null&&(typeof m!=='object'||!Number.isInteger(m.season)||!Number.isInteger(m.wk)||typeof m.ph!=='string'||!Array.isArray(m.ovr)||m.ovr.length>20||!m.ovr.every(x=>typeof x==='string'&&x.length<=20)))return false;
 if(!Array.isArray(k.queue)||k.queue.length>60)return false;
 const ix=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;
 for(const q of k.queue){
  if(!q||typeof q!=='object'||Array.isArray(q)||(q.k!=='sub'&&q.k!=='up')||!Number.isInteger(q.s))return false;
  if(q.k==='sub'){if(!ix(q.w,0,101)||!ix(q.gi,0,31)||!ix(q.a,0,63)||!ix(q.b,0,63)||!ix(q.pa,0,LN_MAXSC)||!ix(q.pb,0,LN_MAXSC)||!['wait','sent','fail','void'].includes(q.st)||typeof q.t!=='number'||!isFinite(q.t))return false}
  else{if(!Array.isArray(q.lines)||q.lines.length>12||!ix(q.cost,0,99)||!ix(q.w,0,101))return false;
   for(const l of q.lines)if(!l||typeof l.id!=='string'||l.id.length>40||typeof l.k!=='string'||l.k.length>12||typeof l.from!=='number'||typeof l.to!=='number'||!isFinite(l.from)||!isFinite(l.to))return false}}
 if(k.un!==undefined&&!ix(k.un,0,200))return false;
 for(const f of['cw','note','err'])if(k[f]!==undefined&&!str(k[f],0,300))return false;
 if(k.cs!==undefined&&!Number.isInteger(k.cs))return false;
 return true}
function lnSimGo(){const c=lnCur(S);if(lnIsCommish(S)&&c&&!lnSimMarked(S,c)&&!S.lnk.st)return lnSimMine(c);notice(c&&lnSimMarked(S,c)?'The commissioner simmed this game. No need to play.':'The commissioner sims games in a LINKED LEAGUE. Play your game to send a result.')}
