/* own names hidden (#556): 49 names stay in this file, 34 are for the others. A new name another file needs: add it to the let line, and a function also to the f=f$ line. */
let CG,cgHostOK,cgFoot,cgNoNet,cgMake,cgRead,cgWrite,cgGet,cgPut,cgMovedMark,cgDrop,cgP2,cgReportLine,cgT,cgLoad,cgUid,cgWith,cgKind,cgUpload,cgShow,cgClose,cgOpen,sqRead,sqLines,sqMen,sqNote,sqKick,sqSet,sqDrop,sqReportLine,cgLiveGame,cgDirty,cgStatus,cgCheckNewer,cgNewerOnline;
{cgHostOK=cgHostOK$;cgFoot=cgFoot$;cgMake=cgMake$;cgRead=cgRead$;cgPut=cgPut$;cgMovedMark=cgMovedMark$;cgDrop=cgDrop$;cgReportLine=cgReportLine$;cgLoad=cgLoad$;cgUid=cgUid$;cgWith=cgWith$;cgKind=cgKind$;cgUpload=cgUpload$;cgShow=cgShow$;cgClose=cgClose$;cgOpen=cgOpen$;sqRead=sqRead$;sqLines=sqLines$;sqMen=sqMen$;sqNote=sqNote$;sqSet=sqSet$;sqDrop=sqDrop$;sqReportLine=sqReportLine$;cgLiveGame=cgLiveGame$;cgDirty=cgDirty$;cgStatus=cgStatus$;cgCheckNewer=cgCheckNewer$;cgNewerOnline=cgNewerOnline$;
/* ----- CLOUD SAVE (v1.78). Manual only: nothing here runs at startup, the Firebase SDK is loaded when the player taps a cloud button.
   One Firestore document per league: leagues/{recovery code} = {data: the PPSAVE1 export string, flag, updatedAt (ms), owner (anonymous uid), schema:1}.
   The slot -> code map lives ONLY in localStorage 'pixelPigskin.cloud' (never in a league save, an export code or a report).
   A recovery code is never logged, never put in an error message and never goes into REPORT A PROBLEM. ----- */
const CG_KEY='pixelPigskin.cloud',CG_ALPHA='ABCDEFGHJKMNPQRSTUVWXYZ23456789',CG_TMO=10000,CG_MAX=130000; /* data must be UNDER 130000 characters (the rules; v2.60: was 100000, a FULL COLLEGE league passes 100000 at about season 10) */
CG={sdk:null,sdkP:null,busy:false,view:'list',pend:null,seq:0};
function cgHostOK$(){try{const h=location.hostname;return h==='chipperbaily.github.io'||h==='localhost'}catch(e){return false}}
function cgFoot$(){try{const b=$('mcgr');if(b)b.hidden=!cgHostOK()}catch(e){quiet('cg:cgFoot$',e)}} /* the footer RESTORE FROM CODE shows only where cloud save works; a new device opens on the NEW LEAGUE tab, so it must be reachable from there */
cgNoNet='No connection. Try again later';

/* ---- recovery codes: same generator as cloud-test.html. 31-character alphabet (no 0 O 1 I L), 16 characters = about 79 random bits,
   crypto.getRandomValues only, rejection sampling (bytes >= 248 are dropped) so every character is equally likely ---- */
function cgMake$(){
 const ch=[];
 while(ch.length<16){const b=new Uint8Array(32);crypto.getRandomValues(b);for(const x of b){if(x<248&&ch.length<16)ch.push(CG_ALPHA[x%31])}}
 const s=ch.join('');return s.slice(0,4)+'-'+s.slice(4,8)+'-'+s.slice(8,12)+'-'+s.slice(12)}
function cgNorm(t){const s=String(t||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
 if(s.length!==16||[...s].some(c=>!CG_ALPHA.includes(c)))return null;return s.slice(0,4)+'-'+s.slice(4,8)+'-'+s.slice(8,12)+'-'+s.slice(12)}

/* ---- the slot -> code map (separate key) ---- */
function cgRead$(){try{const o=JSON.parse(localStorage.getItem(CG_KEY)||'null');if(o&&o.v===1&&o.m&&typeof o.m==='object')return o}catch(e){/*fine: storage*/}return{v:1,m:{}}}
cgWrite=o=>{try{localStorage.setItem(CG_KEY,JSON.stringify(o));return true}catch(e){return false}};
cgGet=id=>{const e=cgRead().m[id];return e&&typeof e.c==='string'&&cgNorm(e.c)?e:null};
function cgPut$(id,code,up,extra){const o=cgRead();o.m[id]=Object.assign({c:code,u:up},extra||{});return cgWrite(o)}
function cgSet(id,p){const o=cgRead();if(!o.m[id])return false;Object.assign(o.m[id],p);for(const k in p)if(p[k]==null)delete o.m[id][k];return cgWrite(o)}
/* v3.82: a league moved to the account. Its old online copy stops (no more uploads) and the entry keeps {moved: the account code, mnm: the team} so SAVES says where it went.
   #925: the old online copy gets flag 'moved' (cgFlagMoved), so another phone that still plays it is told and sends nothing more. Once, no retry: offline it stays unmarked. */
function cgFlagMoved(code){return cgWith(s=>s.X.runTransaction(s.db,async tx=>{const ref=s.X.doc(s.db,'leagues',code),sn=await tx.get(ref);if(!sn.exists()||sn.data().flag==='moved')return;tx.update(ref,{flag:'moved',updatedAt:Math.max(Date.now(),+sn.data().updatedAt||0)})})).catch(x=>quiet('cg:cgFlagMoved',x))}
function cgMovedMark$(id,code){const e=cgGet(id);if(!e)return false;let nm='';try{const ix=rdIdx().find(x=>x.id===id);nm=ix?String(ix.team||ix.name||''):''}catch(x){quiet('cg:cgMovedMark$',x)}cgFlagMoved(e.c);return cgSet(id,{moved:String(code||''),mnm:nm.slice(0,24),w:null})}
function cgDrop$(id){const o=cgRead();if(o.m[id]){delete o.m[id];cgWrite(o)}}
const cgWhen=ms=>{const d=new Date(+ms);if(!isFinite(d))return'';return d.toLocaleString([],{month:'short',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit'}).toUpperCase()};
cgP2=n=>String(n).padStart(2,'0');
/* the only cloud facts that may appear in REPORT A PROBLEM */
function cgReportLine$(){
 if(!cgHostOK())return'NOT AVAILABLE ON THIS ADDRESS';
 if(!S||!S.id)return'NO LEAGUE LOADED';
 const e=cgGet(S.id);if(!e)return'NO';
 const d=new Date(+e.u);return isFinite(d)?'YES, LAST UPLOADED '+d.getFullYear()+'-'+cgP2(d.getMonth()+1)+'-'+cgP2(d.getDate())+' '+cgP2(d.getHours())+':'+cgP2(d.getMinutes()):'YES'}

/* ---- Firebase, loaded lazily. Every cloud call has its own 10 second limit. A failure never throws out of this file. ---- */
cgT=(p,ms)=>new Promise((res,rej)=>{const t=setTimeout(()=>{CQ.note('timeout',ms||CG_TMO);rej({cgKind:'net',code:'timeout'})},ms||CG_TMO);Promise.resolve(p).then(v=>{clearTimeout(t);res(v)},e=>{clearTimeout(t);rej(e)})});
function cgLoad$(){
 if(CG.sdk)return Promise.resolve(CG.sdk);
 if(CG.stale){ /* an import() that failed is remembered by the browser until the page reloads; the game is saved, so reload and let the player tap again */
  try{saveNow()}catch(e){quiet('cg:cgLoad$',e)}cgMsg('Restarting the game to try again...',false);setTimeout(()=>{try{location.reload()}catch(e){quiet('cg:cgLoad$',e)}},300);return new Promise(()=>{})}
 if(!CG.sdkP){
  const base='https://www.gstatic.com/firebasejs/'+CLOUD_SDK+'/';
  CG.sdkP=(async()=>{
   try{await fetch(base+'firebase-app.js',{mode:'no-cors'})}catch(e){throw{cgKind:'net'}} /* probe first: a plain fetch leaves nothing behind when the network is down, so a later retry works */
   let A,F,X;
   try{[A,F,X]=await Promise.all([import(base+'firebase-app.js'),import(base+'firebase-auth.js'),import(base+'firebase-firestore.js')])}catch(e){CG.stale=true;throw{cgKind:'net'}}
   X=CQ.wrap(X);   /* v5.90 (#545): counts reads and writes, and knows when the day's allowance is used up (cq.js) */
   const app=A.initializeApp(CLOUD_CONFIG),auth=F.getAuth(app),db=CQ.webkit()&&X.initializeFirestore?X.initializeFirestore(app,{experimentalForceLongPolling:true}):X.getFirestore(app);   /* v5.97 (#615): Safari from 26.4 on (every browser on an iPhone or iPad) holds the end of a streamed answer back for up to 30 s (firebase-js-sdk #9789), and our calls give up after 10: short answers there */
   CQ.db=db;
   try{X.setLogLevel('silent')}catch(e){quiet('cg:cgLoad$',e)} /* the SDK's own console messages can contain document paths */
   try{ /* local testing only: ?cloudemu=<firestore port>:<auth port>, honoured on localhost and nowhere else */
    const q=location.hostname==='localhost'?new URLSearchParams(location.search).get('cloudemu'):null;
    if(q){const[fp,ap]=q.split(':');F.connectAuthEmulator(auth,'http://127.0.0.1:'+(+ap||9099),{disableWarnings:true});X.connectFirestoreEmulator(db,'127.0.0.1',+fp||8080)}
   }catch(e){quiet('cg:cgLoad$',e)}
   CG.sdk={A,F,X,app,auth,db};return CG.sdk
  })().catch(e=>{CG.sdkP=null;throw e})}
 return CG.sdkP}
async function cgUid$(s){
 if(s.auth.authStateReady)await s.auth.authStateReady();
 if(!s.auth.currentUser)await s.F.signInAnonymously(s.auth);
 return s.auth.currentUser.uid}
/* load + anonymous sign-in + one operation; each step has its own 10 s limit */
async function cgWith$(fn){const s=await cgT(cgLoad());const uid=await cgT(cgUid(s));return cgT(fn(s,uid))}
function cgKind$(e){return e&&e.cgKind?e.cgKind:CQ.is(e)?'quota':(e&&e.code==='permission-denied'?'denied':'net')}
const cgMsgFor=k=>k==='quota'?CQ.TXT:k==='moved'?'You moved this league to your account. Sign in to play it there.':k==='other'?'Another phone has saved this league since. Open it to choose which one to keep.':k==='newer'?'This league was saved by a newer version (BETA). Open it in BETA. Nothing was uploaded.':k==='denied'?'The cloud refused this. Check the date and time on your device, then try again.':k==='big'?'This league is too big for a cloud copy. Use EXPORT or BACK UP ALL LEAGUES instead.':navigator.onLine===false?cgNoNet:'The cloud did not answer. Try again in a minute.';

/* ---- operations ---- */
async function cgExport(id){
 try{if(S&&S.id===id)saveNow()}catch(e){quiet('cg:cgExport',e)}
 const t=await exportCode(id);if(t.length>=CG_MAX)throw{cgKind:'big'};return t}
async function cgCreate(id){
 const data=await cgExport(id);
 for(let i=0;i<4;i++){
  const c=cgMake();
  const r=await cgWith((s,uid)=>s.X.runTransaction(s.db,async tx=>{ /* a transaction: it needs a live connection, so nothing is queued offline */
   const ref=s.X.doc(s.db,'leagues',c),sn=await tx.get(ref);if(sn.exists())return'taken';
   tx.set(ref,{data,flag:'active',updatedAt:Date.now(),owner:uid,schema:1});return Date.now()}));
  if(r!=='taken')return{code:c,up:r}}
 throw{cgKind:'net'}}
async function cgUpload$(id,code,data0){
 const data=data0||await cgExport(id);
 return cgWith(s=>s.X.runTransaction(s.db,async tx=>{
  const ref=s.X.doc(s.db,'leagues',code),sn=await tx.get(ref);if(!sn.exists())throw{cgKind:'gone'};
  if(await cgNewerOnline(sn.data()))throw{cgKind:'newer'};   /* v3.75: a copy saved by a newer version (beta) is never written over */
  if(sn.data().flag==='moved')throw{cgKind:'moved'};
  const was=+sn.data().updatedAt||0,e=cgGet(id);
  if(!window.__CGOVER&&e&&was>Math.max(+e.u||0,+e.k||0,+e.t||0)+1000)throw{cgKind:'other'};   /* #925: another phone with this code has saved since: never written over without asking (cgCheckNewer asks) */
  const ts=Math.max(Date.now(),was);cgSet(id,{t:ts}); /* t: the time of my own last try, so an upload whose answer got lost isn't taken for another phone's */ /* updatedAt only ever moves forward (the rules refuse it going back) */
  tx.update(ref,{data,updatedAt:ts});return ts}))}
async function cgFetch(code){
 const d=await cgWith(s=>s.X.getDocFromServer(s.X.doc(s.db,'leagues',code)).then(sn=>sn.exists()?sn.data():null));
 if(!d)throw{cgKind:'wrong'};
 if(!d||typeof d.data!=='string'||d.schema!==1)throw{cgKind:'damaged'};
 const r=await bkUnpack(d.data); /* the existing checksum + decode + shape checks */
 if(!r.ok||r.items.length!==1)throw{cgKind:/NEWER VERSION/i.test(r.msg||'')?'newer':'damaged'};
 return{item:r.items[0],up:+d.updatedAt,mv:d.flag==='moved'}}

/* ---- panel ---- */
function cgMovedRows(){try{const m=cgRead().m;return Object.keys(m).filter(id=>m[id]&&m[id].moved).map(id=>`<div class="svr"><span class="svn"><b>${hmEsc(tn(m[id].mnm||'LEAGUE'))}</b><small class="g">Moved to your account, code ${hmEsc(m[id].moved)}</small></span>${SV_OK}</div>`).join('')}catch(e){return''}}
function cgPanel(){let e=$('cg');
 if(!e){e=scrOvMake('cg');   /* v4.89 (#205) */
  for(const ev of['keydown','keyup'])e.addEventListener(ev,x=>{if(ev==='keydown'&&x.key==='Escape'){const c=e.querySelector('.tmx[data-cg]')||e.querySelector('[data-cg=close]');if(c){x.preventDefault();c.click()}}if(!(/^Arrow/.test(x.key)&&x.target&&x.target.tagName==='BUTTON'))x.stopPropagation();if(ev==='keydown'&&x.key==='Enter'&&x.target&&x.target.id==='cgin'){x.preventDefault();cgFind()}}); /* typing never reaches the game keys */
  e.addEventListener('input',x=>{if(x.target&&x.target.id==='cgin')cgMsg('')})}
 return e}
const cgMsg=(t,bad)=>{const m=$('cgmsg');if(m){m.textContent=sc(t||'');m.className='sm '+(bad?'bad':'good')}};
function cgBusy(on,msg){CG.busy=on;document.querySelectorAll('#cg button').forEach(b=>{b.disabled=on&&b.dataset.cg!=='close'});if(msg!=null)cgMsg(msg,false)}
const cgSignedIn=()=>{try{return typeof acEmail==='function'&&!!acEmail()}catch(e){return false}};
const SV_OK='<svg class="svok" width="26" height="22" viewBox="0 0 26 22" role="img" aria-label="Safe"><path d="M3 12l7 7L23 3" stroke="currentColor" stroke-width="5" fill="none"/></svg>';
/* a question or a code over the page: title, body, buttons, where the X goes */
const cgBox=(t,b,f,x)=>`<div class="svx" role="dialog" aria-label="${t}">${x?`<button type="button" class="tmx" data-cg="${x}" aria-label="Close"><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M2 2l14 14M16 2L2 16" stroke="currentColor" stroke-width="4"/></svg></button>`:''}<h2>${t}</h2>${b}<p id="cgmsg" class="sm" role="status"></p><footer>${f}</footer></div>`;
function cgShow$(view,arg){
 const e=cgPanel();CG.view=view;
 let h='';
 if(view==='list'){try{const m=cgRead().m;if(Object.keys(m).some(id=>m[id]&&m[id].w&&!m[id].moved&&!(m[id].f>=3)))cgAutoSoon(600)}catch(x){quiet('cg:cgShow$',x)}}   /* v4.74 (#156): opening SAVES books an upload for a league still waiting, so its line moves on to 'Up to date online' */
 if(view==='list'||!cgHostOK()){   /* v6.12 (#623, clean-15 no. 63) SAVES: every league and where it is; a code, a file, the account at the right */
  const ix=rdVis(),host=cgHostOK();
  const row=x=>{const c=cgGet(x.id),acct=typeof bkSafe==='function'&&bkSafe(x.id)==='acct',out=acct&&!cgSignedIn(),mine=!x.lk||x.acct||acIsMine(x);
   const[w,k]=acct?[(mine?'In your account':'With friends, always online')+(out?', sign in to update it':''),'g']:c?c.mv?['Moved to your account, this old copy stays on this phone','g']:c.o?['Newer copy online, open to choose','y']:c.f>=3?['Not saved online','r']:c.w?['Saving online...','y']:['Online, saved '+cgAgo(+c.u||0),'g']:['Only on this phone','y'];
   return`<div class="svr"><span class="svh" data-hat="${hmEsc(x.id)}">${MLG.hat(x)}</span><span class="svn"><b>${hmEsc(x.team)}</b><small class="${k}">${hmEsc(w)}</small></span>${acct?SV_OK:c?`${c.f>=3?`<button type="button" class="btn" data-cg="up" data-id="${x.id}">TRY AGAIN</button>`:''}<button type="button" class="btn alt" data-cg="show" data-id="${x.id}">SHOW CODE</button>`:host?`<button type="button" class="btn w" data-cg="create" data-id="${x.id}">KEEP IT SAFE</button>`:''}</div>`};
  h=`<div class="rkpg svpg"><header class="rkh"><button type="button" class="kbt rkbk" data-cg="close"><i aria-hidden="true"></i>BACK</button><h1>SAVES</h1><span></span><button type="button" class="kbt y" data-cg="home">HOME</button></header>
  <div class="svg2"><section class="svl">${ix.map(row).join('')||'<p class="sv0">No leagues on this phone yet.</p>'}${cgMovedRows()}</section>
  <aside>${!host?'<p class="svno">League codes work on the installed or GitHub version.</p>':'<button type="button" class="svb" data-cg="restore"><b>OPEN WITH A CODE</b><small>A league from another phone</small></button>'}${ix.length?'<button type="button" class="svb" data-bk="allfile"><b>SAVE ALL TO A FILE</b><small>Every league, in one file</small></button>':''}<button type="button" class="svb" data-bk="import"><b>OPEN A FILE</b><small>Your leagues come back</small></button>${host&&acOk()&&!cgSignedIn()?'<div class="svi"><p>Sign in to keep leagues in your account.</p><button type="button" class="btn w" data-cg="signin">SIGN IN</button></div>':''}</aside></div><p id="cgmsg" class="sm" role="status"></p></div>`}
 else if(view==='code'){const e2=Object.entries(cgRead().m).find(([,m])=>m&&cgNorm(m.c)===cgNorm(arg)),x=e2&&rdIdx().find(q=>q.id===e2[0]);
  h=cgBox(x?hmEsc(x.team):'YOUR LEAGUE\'S CODE',`<div class="cgcode" id="cgcode"></div><p>This code opens the league on any phone. Keep it for yourself.</p>`,`<button type="button" class="stgo" data-cg="copy">COPY</button>${shgCan()?'<button type="button" class="stb" data-cg="send">SEND WITH AN APP</button>':''}`,CG.from==='offer'?'close':'list')}
 else if(view==='offer')h=cgBox('KEEP IT SAFE','<p>Keep this league safe online? You\'ll get a code to open it on any phone.</p>',`<button type="button" class="stgo" data-cg="create" data-id="${hmEsc(arg)}">YES</button><button type="button" class="stb" data-cg="notnow" data-id="${hmEsc(arg)}">NOT NOW</button>`);
 else if(view==='newer'){const it=CG.newer.item,o=it.obj,ph=o.phase==='reg'?'week '+((+o.week||0)+1):o.phase==='playoff'?'the playoffs':'the offseason';
  h=cgBox('A NEWER COPY',`<p>A newer copy of this league is online (season ${it.info.season}, ${ph}, saved ${hmEsc(cgWhen(CG.newer.up))}). Use it?</p>`,`<button type="button" class="stgo" data-cg="newer">USE NEWER</button><button type="button" class="stb" data-cg="keep">KEEP THIS ONE</button>`)}
 else if(view==='moved')h=cgBox('IT MOVED TO YOUR ACCOUNT',`<p>You moved this league to your account on another phone. ${cgSignedIn()?'Open it from MY LEAGUES.':'Sign in to play it there.'} This is the old copy: you can play on, but it stays on this phone.</p>`,`<button type="button" class="stgo" data-cg="close">OK</button>`,'close');
 else if(view==='mine'){const e=rdIdx().find(x=>x.id===arg)||{};
  h=cgBox('ALREADY ON THIS PHONE',`<p>You already have this league on this phone${e.team?' ('+hmEsc(tn(e.team))+', season '+(e.season|0)+')':''}.${CG.newer?' The online copy is newer (saved '+hmEsc(cgWhen(CG.newer.up))+').':''}</p>`,`<button type="button" class="stgo" data-cg="openmine" data-id="${hmEsc(arg)}">OPEN</button>${CG.newer?'<button type="button" class="stb" data-cg="newer">UPDATE FROM ONLINE</button>':''}`,'list')}
 else if(view==='restore')h=cgBox('OPEN WITH A CODE',`<p>Type the league's backup code. It comes in as a new league; nothing you have changes.</p><input id="cgin" placeholder="XXXX-XXXX-XXXX-XXXX" aria-label="League code" autocomplete="off" autocapitalize="characters" spellcheck="false" inputmode="text">`,`<button type="button" class="stgo" data-cg="find">OPEN</button>`,arg==='home'?'close':'list');
 else if(view==='confirm'){
  const it=CG.pend.item,o=it.obj,i=it.info,ph=o.phase==='reg'?'WEEK '+((+o.week||0)+1):o.phase==='playoff'?'PLAYOFFS':'OFFSEASON';
  h=cgBox('FOUND A LEAGUE',`<p><b>${hmEsc(tn(i.team))}</b><br>${hmEsc(i.name)}, season ${i.season}, ${hmEsc(ph.toLowerCase())}, ${hmEsc(i.rec)}${CG.pend.up?'<br>Saved '+hmEsc(cgWhen(CG.pend.up)):''}</p><p>${CG.pend.mv?'This is the old copy: the league was moved to your account. Sign in to play it there.':'It comes in as a new league. Nothing you have changes.'}</p>`,`<button type="button" class="stgo" data-cg="doit">BRING IT IN</button>`,CG.pend.from==='home'?'close':'list')}
 if(h.startsWith('<div class="rkpg'))CG.bg=h.replace(' id="cgmsg"','');else h=(CG.bg?`<div class="svbg" inert>${CG.bg}</div>`:'')+`<div class="svv">${h}</div>`;   /* a box stands over SAVES when it was opened there */
 e.innerHTML=h;scrOvShow('cg');CG.busy=false;
 if(view==='code'&&arg)$('cgcode').textContent=arg;
 if(view==='restore'){const i=$('cgin');if(i&&!coarse())i.focus()}}
function cgClose$(){scrOvHide('cg',true);CG.pend=CG.bg=null;CG.busy=false;CG.seq++}
function cgOpen$(view,from){CG.from=from||'';CG.pend=CG.bg=null;cgShow(view||'list',from)}

async function cgDo(kind,id){
 if(CG.busy)return;
 const sq=++CG.seq,live=()=>sq===CG.seq; /* if the player closes the panel meanwhile, the result is still stored but no screen pops up */
 try{
  if(kind==='create'){cgBusy(true,'WORKING...');
   const r=await cgCreate(id);const ok=cgPut(id,r.code,r.up);
   if(live()){cgShow('code',r.code);if(!ok)cgMsg('Could not store the code on this device. Write it down now.',true)}}
  else if(kind==='up'){const e=cgGet(id);if(!e)return;cgSet(id,{f:0});cgBusy(true,'UPLOADING...');const okU=await cgAutoUp(id,true);if(live()){cgShow('list');if(okU===true)cgMsg('UPLOADED');else if(okU&&okU.k)cgMsg(okU.k==='gone'?'The cloud copy was not found. Create a new one.':cgMsgFor(okU.k),true)}}
  else if(kind==='show'){const e=cgGet(id);if(e)cgShow('code',e.c)}
 }catch(x){
  const k=cgKind(x);
  if(k==='gone'){cgDrop(id);if(live()){cgShow('list');cgMsg('The cloud copy was not found, so this league now has no cloud copy. You can create a new one.',true)}return}
  if(live()){cgBusy(false);cgMsg(cgMsgFor(k),true)}}}
async function cgFind(){
 if(CG.busy)return;
 const i=$('cgin');if(!i)return;
 const code=cgNorm(i.value);
 if(!code){cgMsg('That does not look like a league code. It has 16 letters and numbers, like k7qm-4txp-92hd-wnfa.',true);return}
 const sq=++CG.seq,live=()=>sq===CG.seq;
 cgBusy(true,'LOOKING...');
 try{
  const r=await cgFetch(code);if(!live())return;
  if(!window.__CGDUPOK){const m=cgRead().m,have=rdIdx().map(x=>x.id).find(id=>m[id]&&!m[id].moved&&cgNorm(m[id].c)===code);   /* v4.74 (#156): this league is already on this phone: OPEN it (and UPDATE FROM ONLINE only when the online copy is newer), never a second copy. window.__CGDUPOK (tests only) restores the old add-as-new path */
   if(have){i.value='';const e=m[have];CG.pend=null;CG.newer=r.up>(+e.u||0)+1000?{id:have,code,item:r.item,up:r.up}:null;cgShow('mine',have);return}}
  CG.pend={item:r.item,up:r.up,mv:r.mv,from:CG.from,code};i.value='';cgShow('confirm')
 }catch(x){
  if(!live())return;cgBusy(false);const k=cgKind(x);
  cgMsg(k==='wrong'?'No league was found for that code. Check every character and try again.':k==='damaged'?'The cloud copy is damaged, so it was not restored. Nothing was changed.':k==='newer'?'This league was saved by a newer version (BETA). Open it in BETA.':cgMsgFor(k),true)}}
function cgRestore(){
 if(!CG.pend||CG.busy)return;
 const c=bkCommit([CG.pend.item]); /* the same path as IMPORT: always a new slot, never over an existing one */
 if(!c.ok){cgMsg(c.msg||"Couldn't save the league. Nothing existing was changed.",true);return}
 if(CG.pend.code&&c.ids&&c.ids[0])cgPut(c.ids[0],CG.pend.code,CG.pend.up||Date.now());   /* v3.60: the restored league IS that code's cloud copy on this device: its next upload updates the same copy */
 const nm=c.names.join(', ').slice(0,40);cgClose();
 try{HOME.tab='lg';HOME.del=null;if($('menu').classList.contains('on'))renderHome()}catch(e){quiet('cg:cgRestore',e)}
 notice('RESTORED '+nm)}
async function cgCopy(){
 const el=$('cgcode'),b=document.querySelector('#cg [data-cg=copy]');if(!el)return;const t=el.textContent;
 const ok=()=>{cgMsg('COPIED');if(b){b.textContent='COPIED';setTimeout(()=>{const x=document.querySelector('#cg [data-cg=copy]');if(x)x.textContent='COPY'},2000)}};
 try{if(navigator.clipboard&&navigator.clipboard.writeText){await navigator.clipboard.writeText(t);ok();return}}catch(e){quiet('cg:cgCopy',e)}
 try{const r=document.createRange();r.selectNodeContents(el);const s=getSelection();s.removeAllRanges();s.addRange(r);
  if(document.execCommand&&document.execCommand('copy')){ok();return}}catch(e){quiet('cg:cgCopy',e)}
 cgMsg('Copy was blocked. The code is selected: press and hold, then copy.',true)}
document.addEventListener('click',e=>{try{
 const b=e.target.closest&&e.target.closest('[data-cg]');if(!b||b.disabled)return;
 const a=b.dataset.cg;
 if(a==='open')cgOpen('list');else if(a==='restore')cgOpen('restore',$('cg')&&$('cg').classList.contains('on')?CG.from:'home');
 else if(a==='close')cgClose();else if(a==='notnow'){try{bkAskedSet(b.dataset.id||(S&&S.id))}catch(x){quiet('cg:on click',x)}cgClose()}   /* v3.80: NOT NOW on the new-league offer counts as the one ask: the hub does not ask again (KEEP IT ONLINE stays in SAVES) */
 else if(a==='list')cgShow('list');else if(a==='home'){cgClose();openHome()}else if(a==='signin'){const q=acSignIn(b);if(q)q.then(()=>{if(scrOvOn('cg'))cgShow('list')},()=>{})}
 else if(a==='send'){const c=$('cgcode');navigator.share({title:'Pixel Pigskin Football',text:'My league\'s backup code: '+(c?c.textContent:'')}).catch(()=>{})}
 else if(a==='create'||a==='up'||a==='show')cgDo(a,b.dataset.id);
 else if(a==='openmine'){const id=b.dataset.id;CG.newer=null;cgClose();try{hmPlay(id)}catch(x){quiet('cg:on click',x)}}
 else if(a==='find')cgFind();else if(a==='doit')cgRestore();else if(a==='copy')cgCopy();
 else if(a==='newer')cgUseNewer();else if(a==='keep')cgKeepMine();
 }catch(x){quiet('cg:on click',x)}});
queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{cloudInfo:()=>({allowed:cgHostOK(),copies:Object.keys(cgRead().m).length,loaded:!!CG.sdk,busy:CG.busy,view:CG.view}),cloudMake:cgMake,cloudNorm:cgNorm})}catch(e){quiet('cg:start',e)}});

/* ----- STATS UPLOAD (v2.16). Quiet, no screen, no setting. Every game played by hand (it is in S.gl) is sent ONCE as one document in gameStats:
   {r: the 31-number log record (opp = team id, or -1 in classic), v: APP_VERSION, f: n/c/k, l: a random 10-character league key kept on this device,
    u: the anonymous uid, t: server time, s: 1, x: upSpent() when the record was written, or -1}. Never a name, slot id, code, storage key or device detail.
   Device key pixelPigskin.statsq = {v:1,on:1,m:{slotId:{l,s:[sent keys],x:{key:n}}}} (a key = "season:week"). It is NEVER in a save, backup, cloud copy or report (the report shows counts only).
   Runs: after a hand-played game is saved, when a league is opened, when the page becomes visible, when the browser comes back online. Oldest first, at most 10 per run,
   one at a time, 10 s per step (cgWith), a record counts as sent only after the write is confirmed; after a failure nothing for 60 s. Only on the cloud save's hosts and only online;
   anywhere else, or with on=0, NO Firebase request at all. It reuses cgLoad/cgUid/cgWith; it never shows an error and never throws. window.__SQOFF=true switches it off (tests). ----- */
/* v2.26 STATS V2: a game with detail goes out in the new shape {d,v,f,l,u,t,s:2}: d is ONE JSON string (at most 30000 characters; the stored detail is kept under 8000) built when the record is written (sqNote -> sqDetail)
   and kept in the same device key next to x: e.d[key]. Everything about a game goes inside d, so a new stat never changes the rules or the export script. A record WITHOUT detail (older, back-filled, detail lost) goes out in the v2.16
   shape exactly as before. A Standard league (f = "s") sends only games with detail (the v2.16 shape does not know "s"). d holds names of players (cut to 24 characters), no league name, no team name, no slot id, no save text or code. ----- */
const SQ_KEY='pixelPigskin.statsq',SQ_GAP=60000,SQ_MAX=10,SQ_DMAX=8000,SQ_D30=30000;
const SQ={busy:0,next:0,ids:{},slow:{}};
function sqRead$(){try{const o=JSON.parse(localStorage.getItem(SQ_KEY)||'null');if(o&&o.v===1&&o.m&&typeof o.m==='object'&&!Array.isArray(o.m))return{v:1,on:(o.on===0||o.on===false)?0:1,m:o.m}}catch(e){/*fine: storage*/}return{v:1,on:1,m:{}}}
function sqWrite(o){try{localStorage.setItem(SQ_KEY,JSON.stringify(o));return true}catch(e){return false}}
function sqEnt(o,id){let e=o.m[id];if(!e||typeof e!=='object'||Array.isArray(e))e=o.m[id]={};
 if(typeof e.l!=='string'||e.l.length!==10){const A='abcdefghijklmnopqrstuvwxyz0123456789';let s='';try{const b=new Uint8Array(10);crypto.getRandomValues(b);for(let i=0;i<10;i++)s+=A[b[i]%36]}catch(x){s='';for(let i=0;i<10;i++)s+=A[Math.floor(Math.random()*36)]}e.l=s}
 if(!Array.isArray(e.s))e.s=[];if(!e.x||typeof e.x!=='object'||Array.isArray(e.x))e.x={};if(!e.d||typeof e.d!=='object'||Array.isArray(e.d))e.d={};return e}
const sqKey=r=>r[0]+':'+r[1];
function sqRec(r){if(!Array.isArray(r)||r.length!==31)return null;const q=r.slice();for(let i=0;i<31;i++){if(i===2){if(typeof q[i]!=='number')q[i]=-1}if(typeof q[i]!=='number'||!isFinite(q[i]))return null}return q}
function sqPrune(e,L){const ks=new Set(L.map(sqKey));e.s=e.s.filter(k=>ks.has(k));for(const k of Object.keys(e.x))if(!ks.has(k))delete e.x[k];for(const k of Object.keys(e.d))if(!ks.has(k))delete e.d[k]}
/* ----- v2.26: the detail of ONE game (d). Built from what the game already counts: G.st, G.pl, G.ost, G.qs, the ratings S.r/S.ro and the opponent's off and def. Nothing here counts anything new. ----- */
const SQ_G=['season','week','opp','home','pts_for','pts_against','overtime','level','speed_step','defense_on','first_downs','turnovers','sacks','completions','attempts','pass_yds','pass_td','interceptions','rush_att','rush_yds','rush_td','fg_made','fg_tried','rusher_slot','rusher_att','rusher_yds','rusher_td','receiver_slot','catches','rec_yds','rec_td'];
const sqN=(v,d)=>{v=+v;if(!isFinite(v))return 0;const m=Math.pow(10,d==null?3:d);return Math.round(v*m)/m};
const sqName=v=>String(v==null?'':v).replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029]/g,'').slice(0,24);
/* v2.27: a Standard starter's career so far, from the player record (p.cr = [season, games] for each finished season; the game never fills p.xp, it is always 0, so it is not sent). Nothing for a first-season player. */
function sqCr(l,p){try{const c=Array.isArray(p.cr)?p.cr:[];if(c.length){l.seasons=c.length;l.games_started=c.reduce((a,x)=>a+((x&&+x[1])||0),0)}}catch(e){quiet('cg:sqCr',e)}}
/* v6.76: who really played in the game in G, in slot order (QB RB WR1 WR2 WR3 TE K): a hurt starter's place is his backup's; null = a stand-in without a name, his numbers are nobody's. Kept with the game: after it the injury list has moved on already. */
const SQ_M=new WeakMap();
function sqMen$(){const h=G&&SQ_M.get(G);if(h)return h;const t=S.std&&S.std.teams&&S.std.teams[S.stm|0];if(!t||!Array.isArray(t.ro))return[];
 const f=stdFitTeam(t),by=(ps,n)=>[...Array(n)].map((_,i)=>stdBy(f,ps)[i]),m=[...by('QB',1),...by('RB',1),...by('WR',3),...by('TE',1),...by('K',1)].map(q=>{const p=q&&t.ro.find(x=>x.id===q.id);return p&&!p.ou?p:null});
 if(G)SQ_M.set(G,m);return m}
function sqLines$(){
 const st=G.st,nm=S.names||{},ro=S.ro||null,r=S.r||{},L={},line=s=>L[s]||(L[s]={slot:s,pos:GL_SLOT[s],name:sqName(glSlotName(s,glNames()))});
 const rt=s=>{const q=s===0?ro&&ro.qb:s===1?{run:r.rb}:s>=2&&s<=4?ro&&ro.wr&&ro.wr[s-2]:s===5?ro&&ro.te:ro&&ro.k;if(!q)return null;const o={};for(const k of Object.keys(q))o[k]=sqN(q[k],2);return o};
 const add=(s,k,v)=>{v=Math.round(+v)||0;if(v){const l=line(s);l[k]=(l[k]||0)+v}};
 line(0);const hb=st.hb||null,ps=(s,q)=>{add(s,'pass_att',q.att);add(s,'pass_comp',q.comp);add(s,'pass_yds',q.yd);add(s,'pass_td',q.td);add(s,'pass_int',q.ints)};ps(0,hb?penQbLine():{att:st.att,comp:st.comp,yd:st.pyd,td:st.ptd,ints:st.ints});if(hb)ps(1,hb);   /* v5.85 (#542): the halfback pass is the back's */
 add(0,'sacks_taken',st.sacks);
 for(const[k,v]of Object.entries(G.pl||{})){const s=glSlotOf(k,v.pos);add(s,'rush_att',v.att);add(s,'rush_yds',v.ruy);add(s,'rush_td',v.rtd);add(s,'catches',v.rec);add(s,'rec_yds',v.recy);add(s,'rec_td',v.td)}
 add(6,'fg_made',st.fg&&st.fg[0]);add(6,'fg_tried',st.fg&&st.fg[1]);add(6,'xp_made',st.xp&&st.xp[0]);add(6,'xp_tried',st.xp&&st.xp[1]);
 const out=[];
 for(let s=0;s<=6;s++){const l=L[s];if(!l&&!S.std)continue;const l2=line(s);const q=rt(s);if(q)l2.rt=q;out.push(l2)}
 if(S.std&&S.std.teams){ /* Standard: my starters carry their stable id, age, potential, XP and the star mark; the 16 linemen and defenders are listed with their ratings only */
  const t=S.std.teams[S.stm|0];
  if(t&&Array.isArray(t.ro)){
   const by=(ps,n)=>stdBy(t,ps).slice(0,n),sk=sqMen();
   sk.forEach((p,i)=>{const l=out[i];if(p&&l){l.id=String(p.id);l.age=p.ag;l.pot=sqN(p.pt,1);l.star=p.st?1:0;sqCr(l,p)}});
   for(const[ps,n]of[['OL',5],['DL',4],['LB',3],['DB',4]])by(ps,n).forEach((p,i)=>{const l={pos:ps+(i+1),name:sqName(p.nm),id:String(p.id),age:p.ag,pot:sqN(p.pt,1),star:p.st?1:0,rt:Object.fromEntries(Object.keys(p.rt).map(k=>[k,sqN(p.rt[k],2)]))};sqCr(l,p);out.push(l)})}}
 return out}
/* v2.92: r2 = 11 whole numbers about my passing game, built from G.r2 (p2.js) and kept INSIDE d (d.r2), and also sent as the top-level field r2 of the document when the rules allow it (a refused write is sent again without the top-level r2, so nothing is lost):
   0 r2_v (1), 1 air_yds, 2 yac, 3 deep_att (landing spot 20+ yards past the line), 4 deep_comp, 5 big20, 6 big40, 7 long, 8 miss_tk (tackles a defender had a try at and missed), 9 hold_ms (average snap to throw, game time, -1 when no pass was thrown),
   10 opp_rt (the opponent's offense plus defense rating, divided by 2 and times 10, rounded; -1 when missing). -1 = not counted. */
function sqR2(){const q=G.r2||{},n=v=>Math.round(+v||0),o=G.opp||{};
 return[1,n(q.air),n(q.yac),n(q.da),n(q.dc),n(q.b20),n(q.b40),n(q.lg),G.r2?n(q.mt):-1,q.hn>0?Math.round(q.hs/q.hn*1000):-1,isFinite(o.off)&&isFinite(o.def)?Math.round((+o.off+ +o.def)*5):-1]}
function sqR2of(ds){try{const q=JSON.parse(ds).r2;return Array.isArray(q)&&q.length>=1&&q.length<=16&&q.every(v=>typeof v==='number'&&isFinite(v))?q:null}catch(e){return null}}
function sqDetail(rec,x){
 const r=S.r||{},ro=S.ro||null,o=G.opp||{},g={};SQ_G.forEach((k,i)=>g[k]=rec[i]);g.credits_spent=typeof x==='number'?x:-1;
 const tm={off:sqN(hbOff(),3),def:sqN(r.def,3),qb:sqN(r.qb,3),wr:sqN(r.wr,3),rb:sqN(r.rb,3),ol:sqN(r.ol,3),k:sqN(r.k,3),sh:sqN(upShift(),3)};
 if(ro){tm.qb_arm=sqN(ro.qb.arm,2);tm.qb_acc=sqN(ro.qb.acc,2);(ro.wr||[]).forEach((w,i)=>{tm['wr'+(i+1)+'_spd']=sqN(w.spd,2);tm['wr'+(i+1)+'_cat']=sqN(w.cat,2)});if(ro.te){tm.te_spd=sqN(ro.te.spd,2);tm.te_cat=sqN(ro.te.cat,2)}if(ro.k){tm.k_acc=sqN(ro.k.acc,2);tm.k_rng=sqN(ro.k.rng,2)}}
 const ob=G.ost||{},st=G.st||{},op={off:sqN(o.off,3),def:sqN(o.def,3)},lg={type:S.std?'standard':S.lg?((S.lg.fmt||'NFL')==='COL'?'college':'nfl'):'classic'};
 if(n3Game())lg.pe='stadium';   /* v5.80 (#439): played on STADIUM (key absent on PIXEL) */
 if(S.std){lg.team_power=sqN(teamPower(),2);lg.opp_shift=sqN(upShift(),3);lg.relief=S.stx&&(S.stx.relief===0||S.stx.relief===1)?S.stx.relief:null;lg.seed=+S.std.rs||0}
 /* v2.27 (dv 2): context and units, all read from what the league already holds. tm.off / tm.def and every rating on a player line are the CURRENT ratings, upgrades included (a credit upgrade raises the player's own rating; no pre-upgrade number is stored, so there is no off_base / def_base). The hand-played game uses these no-edge numbers; ed / eff_off / eff_def are what the engine uses for a SIMULATED game (strength plus edge). */
 const LGo=S.lg&&S.lg.rec?S.lg:null,oi=rec[2],rc=i=>{const q=LGo&&typeof i==='number'&&i>=0?LGo.rec[i]:null;return q?[q.w|0,q.l|0,q.t|0,q.pf|0,q.pa|0]:null};
 lg.me=LGo&&typeof LGo.me==='number'?LGo.me:null;
 lg.po=S.phase==='playoff'?(S.round|0)+1:S.phase==='reg'?0:null;
 lg.rec_me=LGo?rc(LGo.me):(typeof S.w==='number'?[S.w|0,S.l|0,S.t|0,null,null]:null);
 lg.rec_op=LGo?rc(oi):null;
 lg.games_hand=null;lg.games_sim=null;lg.eng=null;lg.rules_v=null;
 if(!spdLoaded)spdLoad();lg.speed_n=spdN; /* v2.30: the exact slider number 1..10 (g.speed_step stays the nearest old step 0..4) */
 if(G.dsim)lg.drv=String(LGD.version||'').replace(/ \(.*\)$/,'').slice(0,40); /* v2.29: the opponent's drives came from the new drive simulator in this game (key absent otherwise) */
 {const so=G.exh?null:styOpp();if(so){const r2=v=>typeof v==='number'?Math.round(v*100)/100:v;lg.opp_sty={v:1,pass:r2(so.pass),tend:r2(so.tend),depth:r2(so.depth),aggr:r2(so.aggr),two:r2(so.two),tempo:r2(so.tempo),hurry:r2(so.hurry),blitz:r2(so.blitz)}}}   /* v2.37: the opponent's team style, ONLY when it is not the default (key absent otherwise); inside d, so the rules need no change */
 if(S.std&&S.std.teams){
  const L=S.std,me=S.stm|0,ed=i=>{const t=L.teams[i];if(!t)return null;const e=STD.effective(t,L.rules);return{ed:sqN(t.ed,3),eff_off:sqN(e.off,3),eff_def:sqN(e.def,3)}};
  Object.assign(tm,ed(me)||{});if(typeof oi==='number'&&oi>=0)Object.assign(op,ed(oi)||{});
  let gm=0,w=0,h=0,sm=0;for(const q of L.res||[]){if(q.h!==me&&q.a!==me)continue;gm++;if(q.sc&&((q.h===me&&q.sc[0]>q.sc[1])||(q.a===me&&q.sc[1]>q.sc[0])))w++;if(q.src==='hand')h++;else if(q.src==='sim')sm++}
  lg.xp_team=(L.rules.xp.perGame*gm+L.rules.xp.perWin*w)||0;lg.games_hand=h;lg.games_sim=sm;lg.eng=String(STD.version||'').slice(0,40)||null;lg.rules_v=String(L.rules.version||'').slice(0,20)||null}
 const d={dv:2,g,tm,op,od:{drives:ob.dr|0,plays:ob.pl|0,yds:ob.yd|0,td:ob.td|0,fg:ob.fg|0,turnovers:ob.to|0,punt_or_miss:ob.pt|0},
  qs:{me:(G.qs&&G.qs.me||[]).map(v=>v|0),op:(G.qs&&G.qs.op||[]).map(v=>v|0)},
  sit:{xp_made:st.xp&&st.xp[0]|0,xp_tried:st.xp&&st.xp[1]|0,two_made:st.tp&&st.tp[0]|0,two_tried:st.tp&&st.tp[1]|0},lg,r2:sqR2(),p:sqLines()};
 let t=JSON.stringify(d);if(t.length>SQ_DMAX){d.p=d.p.filter(l=>l.slot!=null);t=JSON.stringify(d)}
 return t.length<=SQ_DMAX?t:null}
/* endGame() calls this right after glAdd(): lb = the last log record before glAdd. If a new record was added, keep its x (credits spent on upgrades) and its detail d on this device. */
function sqNote$(lb){try{
 if(!S||!G||G.exh||!S.id)return;const L=glList(),r=L[L.length-1];if(!r||r===lb)return;
 let x=-1;try{x=Math.round(upSpent());x=isFinite(x)?Math.max(0,Math.min(999,x)):-1}catch(e){x=-1}
 const st=sqRead(),e=sqEnt(st,S.id);const k=sqKey(r);
 if(!(k in e.x)&&e.s.indexOf(k)<0){e.x[k]=x;try{const rc=sqRec(r),ds=rc&&sqDetail(rc,x);if(ds)e.d[k]=ds}catch(e2){quiet('cg:sqNote$',e2)}}
 sqPrune(e,L);sqWrite(st)}catch(e){quiet('cg:sqNote$',e)}}
sqKick=ms=>{try{if(window.__SQOFF)return;setTimeout(()=>{try{sqRun().catch(()=>{})}catch(e){quiet('cg:sqKick',e)}},ms==null?30:ms)}catch(e){quiet('cg:sqKick',e)}};
async function sqRun(){
 if(SQ.busy||window.__SQOFF)return;
 try{
  if(!cgHostOK()||navigator.onLine===false||CG.stale||Date.now()<SQ.next)return; /* CG.stale would make cgLoad restart the game: never from here */
  let st=sqRead();if(!st.on)return;
  if(!S||!S.id||S.sbx)return;
  const id=S.id,f=S.std?'s':S.lg?((S.lg.fmt||'NFL')==='COL'?'c':'n'):'k',L=glList().filter(r=>sqRec(r));   /* v2.26: a Standard league sends f = "s", and only games that have detail (v2.23 to v2.25 sent nothing for Standard) */
  {const e=sqEnt(st,id);sqPrune(e,L);sqWrite(st)}
  const sent=new Set(st.m[id].s),dd=st.m[id].d,todo=L.filter(r=>!sent.has(sqKey(r))&&(!S.std||typeof dd[sqKey(r)]==='string'));if(!todo.length)return;
  SQ.busy=1;let failed=false;
  try{
   for(const r of todo.slice(0,SQ_MAX)){
    const key=sqKey(r),fk=id+'|'+key,e0=sqEnt(sqRead(),id),x=typeof e0.x[key]==='number'?e0.x[key]:-1,rr=sqRec(r),ds=typeof e0.d[key]==='string'&&e0.d[key].length<=SQ_D30?e0.d[key]:null;
    let ok=false;
    try{
     await cgWith(async(s,uid)=>{
      const X=s.X;let did=SQ.ids[fk];if(!did)did=SQ.ids[fk]=X.doc(X.collection(s.db,'gameStats')).id; /* the same document id on a retry, so a write that timed out and lands later cannot make a second document */
      const dr=X.doc(s.db,'gameStats',did),doc=ds?{d:ds,v:String(APP_VERSION),f,l:e0.l,u:uid,t:X.serverTimestamp(),s:2}:{r:rr,v:String(APP_VERSION),f,l:e0.l,u:uid,t:X.serverTimestamp(),s:1,x},r2=ds?sqR2of(ds):null;
      if(r2){try{await X.setDoc(dr,Object.assign({r2},doc))}catch(e1){if(e1&&e1.code==='permission-denied')await X.setDoc(dr,doc);else throw e1}}   /* v2.92: the rules that allow r2 may not be published yet: the same document goes out without it (d still holds r2) */
      else await X.setDoc(dr,doc);ok=true});
    }catch(e){ok=false;if(e&&e.code==='permission-denied'&&SQ.slow[fk])ok=true /* an earlier try timed out and the document is there now (a second create is an update, which the rules refuse) */;else if(cgKind(e)==='net')SQ.slow[fk]=1}
    if(!ok){failed=true;SQ.next=Date.now()+SQ_GAP;break}
    {const st2=sqRead(),e=sqEnt(st2,id);if(e.s.indexOf(key)<0)e.s.push(key);delete e.x[key];delete e.d[key];sqWrite(st2)}
    delete SQ.ids[fk];delete SQ.slow[fk]}
  }finally{SQ.busy=0}
  if(!failed&&todo.length>SQ_MAX)sqKick(5000) /* a long back-fill goes on in runs of 10, 5 s apart */
 }catch(e){SQ.busy=0}}
/* v2.50: the SHARE GAME STATS row (hp.js) turns the upload on or off in the same device key (on). Off sends nothing more and deletes nothing; on sends whatever is unsent (sqRun, for the league that is open). */
function sqSet$(on){try{const o=sqRead();o.on=on?1:0;sqWrite(o);if(on)sqKick(200)}catch(e){quiet('cg:sqSet$',e)}}
function sqDrop$(id){try{const o=sqRead();if(o.m[id]){delete o.m[id];sqWrite(o)}}catch(e){quiet('cg:sqDrop$',e)}}
function sqReportLine$(){
 if(!cgHostOK())return'NOT AVAILABLE HERE';
 if(!S||!S.id)return'NO LEAGUE LOADED';
 const st=sqRead(),L=glList().filter(r=>sqRec(r)),e=st.m[S.id],ks=new Set(e&&Array.isArray(e.s)?e.s:[]);
 const n=L.filter(r=>ks.has(sqKey(r))).length;return(st.on?'ON':'OFF')+', SENT '+n+' OF '+L.length}   /* v2.50: on / off / not available here, then sent n of m */
try{document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')sqKick()});addEventListener('online',()=>sqKick())}catch(e){quiet('cg:start',e)}
queueMicrotask(()=>{try{if(window.__pp)window.__pp.sq={SQ,sqSet,sqRun,sqRead,sqKick,sqKey,sqReportLine,sqDetail,sqRec};window.__pp.hmPlay=hmPlay}catch(e){quiet('cg:start',e)}});

/* ----- v3.60 AUTOMATIC CLOUD COPY. A league with a code uploads by itself: after any save of that league (a game played or simmed, upgrades, roster moves, the season end)
   once nothing is being played (never in the middle of a game), at most once every 30 s, and at once when the app is hidden. Quiet: no message during play.
   Offline or a failed upload: the map entry gets w (waiting) and f (fails); it is tried again on the next save, when the browser is back online, and when the app is shown again.
   The status is one line in CLOUD SAVE: up to date / will upload when online / couldn't upload (TRY AGAIN only after 3 failed tries).
   It uses the anonymous sign-in the game already makes; no Google sign-in is needed. The rules let anyone who has the code update its copy (owner and updatedAt stay as they are).
   window.__CGAOFF = true switches it off (tests). ----- */
const CGA={gen:{},busy:{},last:{},t:0,chk:{}},CGA_GAP=30000;
function cgLiveGame$(){try{return!!(typeof GMD!=='undefined'&&GMD&&G&&G.mode&&G.mode!=='over'&&!G.exh&&S&&!S.sbx)}catch(e){return false}}
function cgDirty$(id){try{if(window.__CGAOFF||!id)return;const e=cgGet(id);if(!e)return;CGA.gen[id]=(CGA.gen[id]||0)+1;if(!e.w)cgSet(id,{w:1});cgAutoSoon()}catch(x){quiet('cg:cgDirty$',x)}}
function cgAutoSoon(ms){try{if(window.__CGAOFF)return;clearTimeout(CGA.t);CGA.t=setTimeout(cgAutoRun,ms==null?2000:ms)}catch(e){quiet('cg:cgAutoSoon',e)}}
async function cgAutoRun(force){
 try{if(window.__CGAOFF||!cgHostOK())return;const m=cgRead().m;let again=0;
  for(const id of Object.keys(m)){const e=m[id];if(!e||!e.w||e.moved||e.o||e.mv)continue;if(CGA.busy[id]){again=Math.max(again,3000);continue}   /* v4.74 (#156): busy now = look again soon */
   if(!force&&cgLiveGame()){again=Math.max(again,10000);continue}
   const wait=(CGA.last[id]||0)+CGA_GAP-Date.now();if(!force&&wait>0){again=Math.max(again,wait+50);continue}
   if(navigator.onLine===false)continue;
   await cgAutoUp(id)}
  if(again)cgAutoSoon(again)}catch(e){quiet('cg:cgAutoRun',e)}}
async function cgAutoUp(id,manual){
 const e=cgGet(id);if(!e||CGA.busy[id]||e.moved||e.mv)return false;CGA.busy[id]=1;CGA.last[id]=Date.now();
 try{if(!rdIdx().some(x=>x.id===id)){cgDrop(id);return false}
  const data=await cgExport(id),g0=CGA.gen[id]||0;
  const ts=await cgUpload(id,e.c,data);
  const now=cgGet(id);if(now&&now.c===e.c){const p={u:ts,f:0,ef:null};if((CGA.gen[id]||0)===g0)p.w=null;else cgAutoSoon(CGA_GAP+100);cgSet(id,p)}   /* v4.74 (#156): saved again during the upload: one more upload is booked (it was left waiting until the next save) */
  return true}
 catch(x){const k=cgKind(x),now=cgGet(id);if(now){if(k==='gone')cgSet(id,{f:9,gone:1});else if(k==='moved')cgTellMoved(id);else if(k==='other'){cgSet(id,{o:1,f:0,w:1});CGA.chk[id]=0;cgCheckNewer(id)}else cgSet(id,{f:(now.f||0)+(navigator.onLine===false||k==='quota'?0:1),w:1,ef:Date.now()})}
  return manual?{k}:false}
 finally{CGA.busy[id]=0}}
function cgTellMoved(id){cgSet(id,{mv:1,w:null,f:0,o:null});if(S&&S.id===id&&!cgLiveGame()){CG.from='newer';cgShow('moved')}}
function cgAgo(t){const m=Math.round((Date.now()-t)/60000);return!t?'':m<1?'just now':m<60?m+' minute'+(m>1?'s':'')+' ago':m<1440?(h=>h+' hour'+(h>1?'s':'')+' ago')(Math.round(m/60)):m<10080?(d=>d+' day'+(d>1?'s':'')+' ago')(Math.round(m/1440)):cgWhen(t).split(',')[0].toLowerCase().replace(/^./,x=>x.toUpperCase())};
function cgStatus$(id){const e=cgGet(id);if(!e)return null;if(e.mv)return{k:'ok',t:'Moved to your account'};if(e.o)return{k:'bad',t:'Another phone has a newer copy. Open the league to choose'};if(e.gone)return{k:'bad',t:"Couldn't upload: the cloud copy is gone"};if(e.f>=3)return{k:'bad',t:"Couldn't upload"};if(e.w&&CQ.shut('w'))return{k:'wait',t:'The cloud is full for today. Will sync tomorrow'};
 if(e.w)return navigator.onLine===false||e.f||(typeof NET!=='undefined'&&NET.fail)?{k:'wait',t:"Will sync when you're back online"}:{k:'wait',t:'Uploading soon'};return{k:'ok',t:'Up to date online · '+cgAgo(e.u)}}
/* after START LEAGUE (not signed in, on the game's own address): offer the cloud copy once */
function cgOffer(id){try{if(window.__CGAOFF||!cgHostOK()||!id||cgGet(id))return;if(acEmail())return;if(typeof TUT!=='undefined'&&TUT.on)return;CG.from='offer';CG.pend=null;cgShow('offer',id)}catch(e){quiet('cg:cgOffer',e)}}
/* opening a league with a code: is a newer copy online (another device uploaded later)? asked once per opening */
async function cgCheckNewer$(id){
 try{if(window.__CGAOFF||!cgHostOK()||navigator.onLine===false)return;const e=cgGet(id);if(!e||e.mv||CGA.chk[id]&&Date.now()-CGA.chk[id]<60000)return;CGA.chk[id]=Date.now();
  const r=await cgFetch(e.c);const e2=cgGet(id);if(!e2)return;if(r.mv){cgTellMoved(id);return}if(!(r.up>Math.max(+e2.u||0,+e2.t||0)+1000)||r.up<=(+e2.k||0)){if(e2.o){cgSet(id,{o:null});cgAutoSoon(500)}return}
  if(!S||S.id!==id||cgLiveGame())return;CG.newer={id,code:e.c,item:r.item,up:r.up};CG.from='newer';cgShow('newer')}catch(x){quiet('cg:cgCheckNewer$',x)}}
function cgUseNewer(){const n=CG.newer;if(!n)return;const c=bkCommit([n.item]);if(!c.ok){cgMsg(c.msg||"Couldn't save the league. Nothing was changed.",true);return}
 const nid=c.ids[0];cgPut(nid,n.code,n.up);cgDrop(n.id);try{delSlot(n.id)}catch(e){quiet('cg:cgUseNewer',e)}CG.newer=null;cgClose();try{hmPlay(nid)}catch(e){quiet('cg:cgUseNewer',e)}notice('USING THE NEWER COPY')}
function cgKeepMine(){const n=CG.newer;if(n){cgSet(n.id,{k:n.up,w:1,o:null});cgAutoSoon(500)}CG.newer=null;cgClose()}
try{addEventListener('online',()=>cgAutoSoon(500));document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'){try{saveNow()}catch(e){quiet('cg:on visibilitychange',e)}cgAutoRun(true)}else cgAutoSoon(1000)});addEventListener('pagehide',()=>{try{cgAutoRun(true)}catch(e){quiet('cg:on pagehide',e)}})}catch(e){quiet('cg:start',e)}
queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{cgUpNow:id=>cgDo('up',id),cgRead,cgGet,cgPut,cgDirty,cgAutoRun,cgStatus,cgOffer,cgCheckNewer,CGA,cgShow,cgMovedMark})}catch(e){quiet('cg:start',e)}});

/* v3.75: is the online copy from a newer save version (a beta)? The packed copy's own check (bkUnpack) says so; anything else counts as not newer. */
async function cgNewerOnline$(d){try{if(!d||typeof d.data!=='string')return false;const r=await bkUnpack(d.data);return!r.ok&&/NEWER VERSION/i.test(r.msg||'')}catch(e){return false}}
}
