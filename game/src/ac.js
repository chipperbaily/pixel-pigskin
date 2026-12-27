/* ---------- v2.43: ACCOUNT (src/ac.js). "You start a league, it does not matter where, and it is available both places."
   (1) SETTINGS row ACCOUNT: SIGN IN WITH GOOGLE / SIGNED IN AS <email> + SIGN OUT. The anonymous user the game already has is UPGRADED with linkWithPopup, so the user id stays the same.
       If that Google account already belongs to another id, the phone signs in to that one instead (one plain line says so). If the popup does not work (the installed iPhone app), a redirect sign-in is used.
       Firebase is loaded ONLY when this row or a cloud button is used (cgLoad); offline play and every league without an account never touch this file's network code.
   (2) NEW LEAGUE: SAVE TO MY ACCOUNT (a Standard league of any shape, default ON when signed in). START LEAGUE then creates the cloud league through lg-cloud.js (LNC.planOf + createLeague), takes the chosen team as the owner's slot
       (LNC.takeSlot) and plays it through the linked-league code in lk.js (lnEnter). Any failure on the way keeps the league as a normal phone-only league and says so.
   (3) MY LEAGUES: the phone's leagues AND the account's leagues (LNC.myCloudLeagues), each marked ON THIS PHONE / IN YOUR ACCOUNT; an account league that is not on this phone opens with one tap.
   What is kept on the device: one small record 'pixelPigskin.acct' = {v:1,email,uid,name,t} (a hint for the row; never part of a save, backup, export or cloud copy). ---------- */
const ACC_KEY='pixelPigskin.acct',ACC_REDIR='pixelPigskin.acct.redir';
const ACC={busy:false,msg:'',sure:false,list:null,listAt:0,listBusy:false,listErr:'',errAt:0};
function acHint(){try{const j=JSON.parse(localStorage.getItem(ACC_KEY)||'null');if(j&&j.v===1&&typeof j.email==='string'&&j.email)return j}catch(e){/*fine: storage*/}return null}
function acHintSet(u){try{if(u)localStorage.setItem(ACC_KEY,JSON.stringify({v:1,email:String(u.email).toLowerCase(),uid:u.uid,name:u.name||'',t:Date.now()}));else localStorage.removeItem(ACC_KEY)}catch(e){quiet('ac:acHintSet',e)}}
const acOk=()=>!!LNK.test||cgHostOK();
const acEmail=()=>{if(LNK.test)return LNK.test.email||null;const h=acHint();return h?h.email:null};
const acSaveOn=()=>HOME.sv!==false;                         /* default ON (only shown when signed in) */
const acNm=()=>{const h=acHint(),t=LNK.test;return lnName((t&&t.name)||(h&&h.name)||(acEmail()||'').split('@')[0])||'COMMISSIONER'};
/* ----- the ACCOUNT row (SETTINGS and the HOW TO PLAY tab) ----- */
function acRow(){try{acWarmSoon()}catch(e){quiet('ac:acRow',e)}   /* v3.54 */

 const em=acEmail();let btns='',note;
 if(!acOk())note='Signing in only works on the installed or GitHub version. Your leagues stay on this phone.';
 else if(em){
  btns=ACC.sure?`<button class="btn xs" data-ac="out2" ${ACC.busy?'disabled':''}>YES, SIGN OUT</button><button class="btn xs alt" data-ac="out0">NO</button>`:`${fdNickBtn('set')}<button class="btn xs alt" data-ac="out" ${ACC.busy?'disabled':''}>SIGN OUT</button>`;
  note='';}
 else{btns=`<button class="btn xs alt nock acb" data-ac="in" ${ACC.busy?'disabled':''}>SIGN IN WITH GOOGLE</button>`;note=ACC.msg?'':'Not signed in.'}   /* v4.35 (owner): SIGN IN here too, not only on HOME; one line, not two */
 /* v3.55: an e-mail address is never put through sc() (it capitalised "gmail.Com"); the signed-in line is written in sentence case by hand */
 const who=em&&!ACC.busy?acWho(em)+' '+sc('LEAGUES YOU SAVE TO YOUR ACCOUNT SHOW ON EVERY DEVICE YOU SIGN IN ON.'):'';
 return`<div class="stw acw">${btns?crow('ACCOUNT',btns):''}<div class="sm spdn" role="status">${ACC.busy?sc('WORKING...'):(ACC.msg?sc(hmEsc(ACC.msg))+' ':'')+(note?sc(note)+(em?'':' <span class="ac13">You must be 13 or older to sign in.</span>'):'')+who}</div>${em&&acOk()?wlRow():''}</div>`}   /* v5.17 (#254 6): the age line is a small footnote */
/* the sign-in line on HOME and the ACCOUNT row in SETTINGS, drawn again (v5.76: also when the nickname comes in or changes, fd.js) */
function acPaint(){
 try{document.querySelectorAll('.hsa').forEach(e=>{e.innerHTML=hsAcctInner()})}catch(e){quiet('ac:acPaint',e)}   /* v2.67: the line on HOME */
 try{document.querySelectorAll('.acw').forEach(e=>{const t=document.createElement('div');t.innerHTML=acRow();e.replaceWith(t.firstChild)})}catch(e){quiet('ac:acPaint',e)}}
/* v3.55: "Signed in as <email>." (right after signing in, once: "... Your account's leagues and playbook are back.") */
/* v5.76 (#454, owner): HOME says the nickname (FRIENDS' one, fd.js fdMyNick), never the email or the Google name; SETTINGS says both, so the player knows which Google account it is */
function acWho(em,home){const n=fdMyNick();return(home?'Signed in'+(n?' as '+hmEsc(n):'')+'.':'Signed in as '+(n?hmEsc(n)+' ('+hmEsc(em)+')':hmEsc(em))+'.')+(ACC.hi&&Date.now()-ACC.hi<20000?" Your account's leagues and playbook are back.":'')}
/* v2.75: WHOSE LEAGUES (see rdVis, p1.js). Device list of the accounts that have signed in on this phone: pixelPigskin.owners = [fingerprints, ...] (never in a save, backup or report). The FIRST account ever adopts the leagues already on the phone (they get its stamp); an account the phone has not seen before gets none of them. */
const ACC_SEEN='pixelPigskin.owners';
function acAdopt(email){
 const who=acKey(email);if(!who)return;
 let seen=[];try{const a=JSON.parse(localStorage.getItem(ACC_SEEN)||'[]');if(Array.isArray(a))seen=a.filter(x=>typeof x==='string')}catch(e){/*fine: storage*/}
 if(seen.includes(who))return;
 if(!seen.length){const ix=rdIdx();let ch=false;ix.forEach(e=>{if(typeof e.ow!=='string'||e.ow===''){e.ow=who;ch=true}});if(ch)wrIdx(ix)}
 seen.push(who);try{localStorage.setItem(ACC_SEEN,JSON.stringify(seen.slice(-20)))}catch(e){/*fine: storage*/}}
function acRefresh(){
 try{const t=document.getElementById('ttl');if(t&&t.classList.contains('on'))ttlShow(true)}catch(e){quiet('ac:acRefresh',e)}   /* v2.75: HOME's CONTINUE card follows the account */
 acPaint();
 try{if(UI.scr==='menu'&&(HOME.tab==='lg'||HOME.tab==='new'))renderHome()}catch(e){quiet('ac:acRefresh',e)}
 try{daRefresh()}catch(e){quiet('ac:acRefresh',e)}}   /* v4.10: DELETE MY ACCOUNT follows the sign-in */
/* ----- sign in / out ----- */
const acErrText=e=>{const c=String(e&&e.code||'');
 if(c==='auth/popup-closed-by-user'||c==='auth/cancelled-popup-request'||c==='auth/user-cancelled')return'Sign-in was cancelled. Nothing changed.';
 if(c==='auth/network-request-failed'||(e&&e.cgKind==='net'))return'No connection. Try again when you are online.';
 if(c==='auth/unauthorized-domain')return'Google sign-in is not allowed for this address yet.';
 return'COULD NOT SIGN IN'+(c?' ('+c.replace('auth/','').toUpperCase()+')':'')+'.'};
/* v3.51 SIGN-IN LOG (owner, Dec 11, 2026: a redirect sign-in came back signed out with no message). One small device record pixelPigskin.authlog =
   {path:'popup'|'redirect', st:'started'|'ok'|'back-null'|'error', code, back:true when the page came back from a redirect, sa: standalone, t}. It goes in SEND REPORT (SIGN-IN line)
   and every failure is written to the problem log (errPush). ACC.fail = the HOME line after a redirect that came back without a signed-in user. */
const ACC_LOG='pixelPigskin.authlog',ACC_FAILTXT="Sign-in didn't finish. Try again, or open the game in Safari (or Chrome) and sign in there.";
function acLog(o){try{let a={};try{a=JSON.parse(localStorage.getItem(ACC_LOG)||'{}')||{}}catch(x){/*fine: storage*/}Object.assign(a,o,{t:Date.now()});try{a.sa=pwaStandalone()}catch(x){quiet('ac:acLog',x)}localStorage.setItem(ACC_LOG,JSON.stringify(a))}catch(e){quiet('ac:acLog',e)}}
function acLogLine(){try{const a=JSON.parse(localStorage.getItem(ACC_LOG)||'null');if(!a)return'No sign-in tried on this phone';const d=new Date(a.t);
 return'PATH '+String(a.path||'?').toUpperCase()+', RESULT '+String(a.st||'?').toUpperCase()+(a.code?', CODE '+String(a.code).replace('auth/','').toUpperCase():'')+(a.path==='redirect'?', CAME BACK '+(a.back?'YES':'NO'):'')+(a.ready!=null?', READY '+(a.ready?'YES':'NO'):'')+', '+(a.sa?'INSTALLED APP':'BROWSER')+', '+d.toISOString().slice(0,16).replace('T',' ')}catch(e){return'(UNAVAILABLE)'}}
const acPopupFail=c=>['auth/popup-blocked','auth/operation-not-supported-in-this-environment','auth/web-storage-unsupported','auth/internal-error'].includes(c);
/* what a sign-in left behind: a fresh token that says Google (the rules read it), the hint for the row. cred = the Google credential, used when the token still says anonymous. */
async function acDone(s,cred,kind){
 const F=s.F,auth=s.auth;let u=auth.currentUser;
 try{let tr=u.getIdTokenResult?await u.getIdTokenResult(true):null;
  if(tr&&tr.signInProvider&&tr.signInProvider!=='google.com'&&cred){await F.signInWithCredential(auth,cred);u=auth.currentUser;tr=await u.getIdTokenResult(true)}}catch(e){quiet('ac:acDone',e)}
 const gp=(u.providerData||[]).find(p=>p&&p.providerId==='google.com')||{},email=u.email||gp.email||'';
 if(!email)throw{code:'auth/no-email'};
 acHintSet({email:email,uid:u.uid,name:u.displayName||gp.displayName||''});try{acAdopt(email)}catch(e){quiet('ac:acDone',e)}
 ACC.msg='';ACC.hi=Date.now();try{noticeClear()}catch(x){quiet('ac:acDone',x)}   /* v3.55: one plain line, shown once (acWho) */ACC.list=null;ACC.listAt=0;LNK.lastNm=LNK.lastNm||'';
 try{pbSync('signin',true)}catch(e){quiet('ac:acDone',e)}   /* v2.81: the playbook goes with the account */
 return u}
/* v3.54 ONE-TAP SIGN-IN (owner, Dec 11, 2026: the first tap failed, the second worked). Safari opens a popup only straight after a tap, so NOTHING may be awaited
   between the tap and signInWithPopup / linkWithPopup. The SDK load and the anonymous user are made BEFORE the tap (acWarm: when HOME or the account row shows
   SIGN IN WITH GOOGLE, and right after SIGN OUT), kept in ACW.s. The tap then builds the provider and calls the popup function in the same synchronous call.
   Not ready yet (slow network): the button says "Getting sign-in ready, tap again in a moment" and the warm-up goes on; no redirect. A redirect only when the popup
   itself fails although it was called at once. pixelPigskin.authlog gets ready:true/false. The warm-up never blocks HOME: it runs after HOME is drawn, no spinner. */
const ACW={s:null,p:null,tries:0};
const acReady=()=>!!(ACW.s&&ACW.s.auth&&ACW.s.auth.currentUser);
function acWarm(){try{if(!acOk()||acReady()||ACW.p)return ACW.p;ACW.tries++;
 ACW.p=(async()=>{const s=await cgT(cgLoad());await cgT(cgUid(s));ACW.s=s;return s})().catch(()=>null).finally(()=>{ACW.p=null});return ACW.p}catch(e){return null}}
function acWarmSoon(){try{if(window.__NOWARM||acEmail()||!acOk()||acReady())return;setTimeout(()=>{try{acWarm()}catch(e){quiet('ac:acWarmSoon',e)}},0)}catch(e){quiet('ac:acWarmSoon',e)}}
function acSignIn(btn){
 if(ACC.busy)return;if(!acOk()){ACC.msg='Signing in only works on the installed or GitHub version.';acRefresh();return}
 if(!acReady()){   /* not warmed up yet: never a network wait before the popup, never a redirect for this */
  acLog({path:'popup',st:'not-ready',code:'',back:false,ready:false});acWarm();
  const t="Getting sign-in ready, tap again in a moment";ACC.wait=t;
  if(btn){try{const o=btn.textContent;btn.textContent=t;btn.classList.add('acw');setTimeout(()=>{try{if(btn.textContent===t){btn.textContent=o;btn.classList.remove('acw')}}catch(e){quiet('ac:acSignIn',e)}if(ACC.wait===t)ACC.wait=''},1200)}catch(e){quiet('ac:acSignIn',e)}}
  return}
 const s=ACW.s,F=s.F,auth=s.auth,prov=new F.GoogleAuthProvider();try{prov.setCustomParameters({prompt:'select_account'})}catch(e){quiet('ac:acSignIn',e)}
 const cur=auth.currentUser,anon=!!(cur&&cur.isAnonymous),t0=Date.now();
 acLog({path:'popup',st:'started',code:'',back:false,ready:true});
 let pop;try{pop=anon?F.linkWithPopup(cur,prov):F.signInWithPopup(auth,prov)}catch(e){pop=Promise.reject(e)}   /* called in the tap, nothing awaited before it */
 ACC.busy=true;ACC.msg='';ACC.sure=false;ACC.wait='';acRefresh();
 return acSignIn2(s,F,auth,prov,cur,anon,pop,t0)}
async function acSignIn2(s,F,auth,prov,cur,anon,pop,t0){let redirected=false;
 try{let res=null,cred=null,kind='linked';
  const viaCredential=async e=>{cred=F.GoogleAuthProvider.credentialFromError?F.GoogleAuthProvider.credentialFromError(e):null;if(!cred)throw e;res=await F.signInWithCredential(auth,cred);kind='existing'};
  try{res=await pop;if(!anon)kind='signin'}
  catch(e){const c=String(e&&e.code||'');
   if(c==='auth/credential-already-in-use'||c==='auth/email-already-in-use'){await viaCredential(e)}
   else if(acPopupFail(c)||(c==='auth/popup-closed-by-user'&&Date.now()-t0<1500)){   /* the popup itself could not open although it was called at once: a redirect sign-in */
    try{localStorage.setItem(ACC_REDIR,'1')}catch(x){/*fine: storage*/}acLog({path:'redirect',st:'started',code:c,back:false,ready:true});ACC.fail=false;
    redirected=true;if(anon)await F.linkWithRedirect(cur,prov);else await F.signInWithRedirect(auth,prov);return}
   else throw e}
  if(!cred&&F.GoogleAuthProvider.credentialFromResult&&res){try{cred=F.GoogleAuthProvider.credentialFromResult(res)}catch(e){quiet('ac:acSignIn2',e)}}
  await acDone(s,cred,kind);acLog({st:'ok',code:''});ACC.fail=false}
 catch(e){ACC.msg=acErrText(e);acLog({st:'error',code:String(e&&e.code||e&&e.cgKind||'')});try{errPush('SIGN-IN (POPUP) FAILED: '+String(e&&e.code||e&&e.cgKind||'?'))}catch(x){quiet('ac:acSignIn2',x)}}
 finally{ACC.busy=false;if(!redirected)acRefresh()}}
/* back from a redirect sign-in (the page was reloaded): finish it. Runs once after the game started, only when a redirect was begun. */
async function acFinishRedirect(){
 let on=false;try{on=localStorage.getItem(ACC_REDIR)==='1'}catch(e){/*fine: storage*/}
 if(!on||!acOk())return;try{localStorage.removeItem(ACC_REDIR)}catch(e){/*fine: storage*/}
 ACC.busy=true;acRefresh();
 try{
  const s=await cgT(cgLoad()),F=s.F;let res=null,cred=null,kind='linked';
  try{res=await cgT(F.getRedirectResult(s.auth))}
  catch(e){if(String(e&&e.code||'')==='auth/credential-already-in-use'||String(e&&e.code||'')==='auth/email-already-in-use'){cred=F.GoogleAuthProvider.credentialFromError?F.GoogleAuthProvider.credentialFromError(e):null;if(!cred)throw e;res=await F.signInWithCredential(s.auth,cred);kind='existing'}else throw e}
  if(!res&&!(s.auth.currentUser&&!s.auth.currentUser.isAnonymous)){acRedirFail('back-null','')}   /* v3.51: never silent: Google sent the page back but Firebase has no result (on a phone this is usually the browser's storage partitioning between this site and the sign-in domain) */
  else{if(!cred&&res&&F.GoogleAuthProvider.credentialFromResult){try{cred=F.GoogleAuthProvider.credentialFromResult(res)}catch(e){quiet('ac:acFinishRedirect',e)}}await acDone(s,cred,kind);acLog({st:'ok',code:'',back:true});ACC.fail=false}}
 catch(e){acRedirFail('error',String(e&&e.code||e&&e.cgKind||''))}
 finally{ACC.busy=false;acRefresh()}}
function acRedirFail(st,code){ACC.msg=ACC_FAILTXT;ACC.fail=true;acLog({st,code,back:true});try{errPush('SIGN-IN (REDIRECT) DID NOT FINISH: '+st.toUpperCase()+(code?' '+code:''))}catch(e){quiet('ac:acRedirFail',e)}}
async function acSignOut(){
 if(ACC.busy)return;ACC.busy=true;ACC.sure=false;ACC.msg='';acRefresh();
 try{if(LNK.test){LNK.test.email=null}else{const s=await cgT(cgLoad());await cgT(s.F.signOut(s.auth))}
  acHintSet(null);ACC.list=null;ACC.listAt=0;ACC.hi=0;try{noticeClear()}catch(x){quiet('ac:acSignOut',x)}ACC.msg='Signed out. Your leagues on this phone stay on this phone.';setTimeout(()=>{try{acWarm()}catch(e){quiet('ac:acSignOut',e)}},0)}   /* v3.54: the next sign-in is one tap */
 catch(e){ACC.msg=acErrText(e)}
 finally{ACC.busy=false;acRefresh()}}
function acClick(act,b){
 if(act==='in')acSignIn(b);
 else if(act==='fx'){ACC.fail=false;acRefresh()}   /* v3.52: the X on the sign-in message */
 else if(act==='out'){ACC.sure=true;acRefresh()}
 else if(act==='out0'){ACC.sure=false;acRefresh()}
 else if(act==='out2')acSignOut();
 else if(act==='svt'){hmName();HOME.sv=!acSaveOn();renderHome()}
 else if(act==='open')acOpenCloud(b.dataset.lg,b.dataset.code,b.dataset.nm)
 else if(act==='rm'){const code=b.dataset.code;if(ACC.rm===code){ACC.rm=null;acDropCloud(code)}else{ACC.rm=code;try{renderHome()}catch(e){quiet('ac:acClick',e)}}}}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-ac]');if(b)acClick(b.dataset.ac,b)}catch(x){quiet('ac:on click',x)}});
try{const em0=acEmail();if(em0)acAdopt(em0)}catch(e){quiet('ac:start',e)}   /* v2.75: a phone that is already signed in when it gets this version: that account keeps the leagues that are here */
setTimeout(()=>{try{acFinishRedirect()}catch(e){quiet('ac:start',e)}},1200);
/* ----- NEW LEAGUE: the SAVE TO MY ACCOUNT row and START LEAGUE ----- */
function acSaveRow(cls){
 const lbl=`<span class="sm acl">${sc(`SAVE TO MY ACCOUNT`)}</span>`;   /* v2.71 B6c: the label on its own line, the note under it */
 if(cls)return`<div class="acs">${lbl}<span class="sm">${sc(`CLASSIC LEAGUES STAY ON THIS PHONE.`)}</span></div>`;
 if(!acEmail())return`<div class="acs">${lbl}<span class="sm">${sc(`This league is saved on this phone. To also save it to your account, sign in from the HOME screen first.`)}</span></div>`;   /* v2.71 B9: no sign-in button here */
 const on=acSaveOn();
 return`<div class="acs">${lbl}<div class="row"><button class="btn xs ${on?'on':'alt'}" data-ac="svt" aria-pressed="${on}">${on?'ON':'OFF'}</button></div><span class="sm">${sc(on?`THE LEAGUE LIVES IN YOUR ACCOUNT AND PLAYS ON EVERY DEVICE YOU SIGN IN ON.`:`THE LEAGUE STAYS ON THIS PHONE ONLY.`)}</span></div>`}
const acWantsCloud=L=>!!(L&&L._std&&HOME.pl!=='CLS'&&acEmail()&&acOk()&&acSaveOn());   /* v2.61: a FULL league can live in the account too (lg-cloud 1.2) */
/* the new league, in the account: create (league document + code), take my team, enter it like any linked league. Throws; the caller falls back to a phone-only league. */
async function acCreate(L,pick){
 const std=L._std;stdLookBack(std,L);std.nm=L.name||'PIXEL LEAGUE';
 const c=await lnConn();if(!c.google)throw LNC.CloudError('denied','Sign in with Google first.');
 const step=m=>{HOME.svMsg=m;try{if(UI.scr==='menu'&&HOME.tab==='new'&&HOME.saving)renderHome()}catch(e){quiet('ac:step',e)}};   /* v2.75: the screen says which step it is on */
 const plan=LNC.planOf(std,c.uid,LNC.ENV.lg(),LNC.ENV.now(),2);if(L._eng==='new')plan.meta.opts=Object.assign({},plan.meta.opts,{eng:'new'});   /* v5.80 (#439) */
 step('Saving to your account: 1 of 3, making the league...');
 await LNC.createLeague(c.ad,plan);
 const nm=acNm();
 step('Saving to your account: 2 of 3, taking your team...');
 try{await LNC.takeSlot(c.ad,plan.lg,pick,c.uid,nm)}catch(e){const x=LNC.CloudError(LNC.classify(e)==='other'?'other':LNC.classify(e),LNC.cloudMsg(e),e);x.half=true;throw x}
 step('Saving to your account: 3 of 3, opening it...');
 const s=await lnEnter(plan.lg,plan.code,pick,nm,c.uid,c.ad);
 /* v2.54: my wardrobe, playbook and options go into my team document at once. v2.75: sent directly. The old call pulled the whole league a second time first (the league had been read a moment before), which doubled the wait on a slow connection. */
 try{if(s.lnk&&s.lnk.xd){await lnPushMine(s,c);s.lnk.xd=0;save()}}catch(e){quiet('ac:acCreate',e)}
 return s}
/* v3.82 MOVE A PLAYED LEAGUE TO MY ACCOUNT (lg-cloud 1.7, League chat note claude/pixel-pigskin-account-move-note.md). Any Standard or Full league on this phone, at any
   season and week, signed in: the cloud gets the league as it stands, every week played this season and every finished season (LNC.planPlayed checks that the
   documents give back this exact league before anything is written; LNC.movePlayed is all or nothing). Blocked during a game, and in a Full league's offseason.
   On success the account copy is opened, the save's own extras (stats, game log, quarter length, options, uniforms, ...) are carried over, and the phone-only copy is removed. */
try{LNC.ENV.av=chV()}catch(e){quiet('ac:start',e)}   /* the saving version: every league-document write carries it; an older program is refused */
const acMoveBase=s=>!!(s&&s.std&&!s.lnk&&acEmail()&&acOk());
function acMoveWhy(s){if(!acMoveBase(s))return'';try{if(cgLiveGame())return'Finish or leave the game first.'}catch(e){quiet('ac:acMoveWhy',e)}try{return LNC.moveBlock(s.std)||''}catch(e){return'This league cannot be read.'}}
const acCanMove=s=>acMoveBase(s)&&!acMoveWhy(s);
function acMoveAsk(){if(!acCanMove(S))return;HS.acSure=true;try{HS.home=false;HS.set='lg'}catch(e){quiet('ac:acMoveAsk',e)}openSet()}
function acMoveLine(s){try{const L=s.lg||stdView(s),r=(s.w|0)+'-'+(s.l|0)+((s.t|0)?'-'+(s.t|0):'');
 return'Move '+String(L.name||s.name||'this league').toUpperCase()+' to your account? It will sync to your other devices. Season '+((s.std.ssn|0)||1)+', '+(s.phase==='reg'||s.phase==null?'week '+((s.week|0)+1):'playoffs')+', '+r+'.'}catch(e){return'Move this league to your account? It will sync to your other devices.'}}
async function acMoveToAccount(){if(!acCanMove(S)||ACC.mv)return;ACC.mv=1;HS.acMsg='Moving to your account...';try{openSet()}catch(e){quiet('ac:acMoveToAccount',e)}
 const old=S,oldId=S.id;let s=null,err=null;
 try{saveNow()}catch(e){quiet('ac:acMoveToAccount',e)}
 try{
  const c=await lnConn();if(!c.google)throw LNC.CloudError('denied','Sign in with Google first.');
  const view=Object.assign({},S.lg||stdView(S));view.name=lgNameOf(S)||'PIXEL LEAGUE';
  stdLookBack(S.std,view);S.std.nm=view.name.slice(0,16);
  S.std.teams[S.stm|0].cr=S.credits|0;   /* the save's credits go on my team */
  let bx;try{bx=typeof bxWeeksOf==='function'?bxWeeksOf(S):undefined}catch(e){quiet('ac:acMoveToAccount',e)}
  const plan=LNC.planPlayed(S.std,c.uid,LNC.ENV.lg(),LNC.ENV.now(),S.stm|0,bx?{bx}:undefined);if(lgEngOf(S)==='new')plan.meta.opts=Object.assign({},plan.meta.opts,{eng:'new'});   /* v5.80 (#439): the league's engine goes along */
  await LNC.movePlayed(c.ad,plan,acNm());
  s=await lnEnter(plan.lg,plan.code,S.stm|0,acNm(),c.uid,c.ad);
  for(const k of Object.keys(old))if(!(k in s))s[k]=JSON.parse(JSON.stringify(old[k]));   /* every top-level key the account copy lacks (stats, game log, uniforms, options, ...) */
  for(const k of['qLen','stx','champs','credits','yp','pv'])if(k in old)s[k]=JSON.parse(JSON.stringify(old[k]));
  try{s.lnk.xd=1;await lnPushMine(s,c);s.lnk.xd=0}catch(e){quiet('ac:acMoveToAccount',e)}
  try{s.lnk.acct=1}catch(x){quiet('ac:acMoveToAccount',x)}
  try{cgMovedMark(oldId,plan.code)}catch(e){quiet('ac:acMoveToAccount',e)}   /* the old online copy: stop it, and its code screen says where the league went */
 }catch(e){err=e}
 ACC.mv=0;
 if(!s){if(S!==old){S=old}HS.acMsg=String(err&&err.move?LNC.MOVE_FAIL:lnMsg(err)).slice(0,140);try{if(S===old)openSet()}catch(e){quiet('ac:acMoveToAccount',e)}return null}
 HS.acMsg='';ACC.list=null;ACC.listAt=0;
 try{S=s;save()}catch(e){quiet('ac:acMoveToAccount',e)}
 const kept=!!(s.id&&loadSlot(s.id));
 if(kept){const mvE=(()=>{try{return cgGet(oldId)}catch(e){return null}})();try{delSlot(oldId)}catch(e){quiet('ac:acMoveToAccount',e)}if(mvE&&mvE.moved){try{const o=cgRead();o.m[oldId]=mvE;cgWrite(o)}catch(e){quiet('ac:acMoveToAccount',e)}}hmPlay(s.id)}   /* delSlot drops the cg entry: the moved mark is put back */else{S=s;try{stdAttach(S)}catch(e){quiet('ac:acMoveToAccount',e)}renderHub()}
 notice('Moved to your account. Code '+s.lnk.code);return s}
async function hmStartCloud(L){
 if(HOME.saving)return;const pick=HOME.pick;HOME.saving=true;HOME.svMsg='Saving to your account...';renderHome();let s=null,err=null;
 try{s=await acCreate(L,pick)}catch(e){err=e}
 HOME.saving=false;HOME.svMsg='';
 if(s){HOME.eng=null;ACC.list=null;ACC.listAt=0;HOME.inj='OFF';HOME.ait='NORMAL';HOME.drafts[HOME.fmt]=null;HOME.ct=null;HOME.ctU=null;HOME.nm='';HOME.pick=0;HOME.cz={src:'draft',team:0};resetSprites();
  const kept=!!(s.id&&loadSlot(s.id));   /* v2.75: when this phone could not keep its own copy (storage full), the league is still opened from memory instead of the screen staying on SAVING... */
  try{s.lnk.acct=1}catch(x){quiet('ac:hmStartCloud',x)}   /* v3.55: a league in MY account (not one joined with friends) */
  if(kept)hmPlay(s.id);else{S=s;try{stdAttach(S)}catch(e){quiet('ac:hmStartCloud',e)}resetSprites();renderHub();try{sqKick()}catch(e){quiet('ac:hmStartCloud',e)}}
  notice(kept?'Saved to your account. Code '+s.lnk.code:'Saved to your account. Code '+s.lnk.code+'. This phone has no room for a copy. Open it from MY LEAGUES after freeing space.');return s}
 /* never lose a league: the same league, made on this phone only */
 stdNew(L,pick);lgEngNew(L._eng);HOME.inj='OFF';HOME.ait='NORMAL';HOME.drafts[HOME.fmt]=null;HOME.ct=null;HOME.ctU=null;HOME.nm='';HOME.pick=0;HOME.cz={src:'draft',team:0};resetSprites();renderHub();
 notice('Could not save to your account ('+String(lnMsg(err)).slice(0,90)+'). The league is on this phone only.');return null}
/* ----- MY LEAGUES: the account's leagues ----- */
const acAccountOn=()=>!!(acEmail()&&acOk());
async function acLoadList(force){
 if(!acAccountOn()||ACC.listBusy)return;
 if(!force&&ACC.list&&Date.now()-ACC.listAt<60000)return;
 if(typeof navigator!=='undefined'&&navigator.onLine===false&&!LNK.test){ACC.listErr='net';ACC.errAt=Date.now();return}
 ACC.listBusy=true;
 try{const c=await lnConn();if(!c.google){ACC.list=[];ACC.listErr='';return}
  ACC.list=await LNC.myCloudLeagues(c.ad,c.uid);ACC.listAt=Date.now();ACC.listErr=''}
 catch(e){ACC.listErr=lnKind(e)==='net'?'net':lnKind(e)==='denied'?'denied':'err';ACC.errAt=Date.now()}
 finally{ACC.listBusy=false;try{if(UI.scr==='menu'&&HOME.tab==='lg'&&!HOME.join&&$('mbody'))renderHome()}catch(e){quiet('ac:acLoadList',e)}}}
/* called by hmLeagues() each time MY LEAGUES is drawn: at most one request a minute, and after a failure not again for 20 seconds (so a screen that is drawn again never makes a request loop) */
function acKick(){
 if(!acAccountOn()||ACC.listBusy)return;
 if(ACC.listErr){if(Date.now()-ACC.errAt<20000)return;ACC.listErr=''}
 if(ACC.list&&Date.now()-ACC.listAt<60000)return;
 acLoadList()}
const acCodes=()=>{const o={};(ACC.list||[]).forEach(r=>{o[r.code]=1});return o};
/* the rows of the account's leagues that are not on this phone, and the one line under the list */
function acRows(ix){
 if(!acAccountOn())return{rows:'',line:''};
 const local=ix.map(e=>({lg:e.lg||'',code:e.lk||null})),cloud=(ACC.list||[]).length?LNC.mergeMine(local,ACC.list).filter(r=>r.cloud):[];
 const rows=cloud.map(r=>`<div class="slot"><div style="flex:1;text-align:left"><b>${hmEsc(r.nm)}</b><div class="sm">${sc(`IN YOUR ACCOUNT - CODE ${hmEsc(r.code)}`)}</div></div><button class="btn xs alt nock" data-ac="open" data-lg="${hmEsc(r.lg)}" data-code="${hmEsc(r.code)}" data-nm="${hmEsc(r.nm)}" ${ACC.busy?'disabled':''}>OPEN</button><button class="btn xs alt" data-ac="rm" data-code="${hmEsc(r.code)}" ${ACC.busy?'disabled':''}>${ACC.rm===r.code?'SURE? REMOVE':'REMOVE'}</button></div>`).join('');   /* v2.75: REMOVE takes a league out of the account list (the join code stops working); the league's data stays in the cloud */
 const line=ACC.listBusy&&!ACC.list?'Looking for the leagues in your account...':ACC.listErr==='net'||(typeof navigator!=='undefined'&&navigator.onLine===false&&!LNK.test)?'The list of leagues in your account needs a connection. The leagues on this phone are shown.':ACC.listErr==='denied'?'The cloud refused the list of your account leagues. The leagues on this phone are shown.':ACC.listErr?'The list of your account leagues could not be loaded.':'';
 return{rows:rows,line:line?`<p class="sm" role="status">${sc(`${line}`)}</p>`:''}}
/* v2.75: take a league out of MY account list. The rules let the commissioner delete the league's code document (leagueCodes/<code>); that is what the list is built from, and the code stops working. The league's own documents stay in the cloud (the rules allow no client delete of them). Never throws; tells the person what happened. */
async function acDropCloud(code){
 if(!code||ACC.busy)return false;ACC.busy=true;
 try{const c=await lnConn();if(!c.google)throw LNC.CloudError('denied','Sign in with Google first.');
  await c.ad.del(LNC.PATH.code(code));
  ACC.list=(ACC.list||[]).filter(r=>r.code!==code);ACC.busy=false;
  try{if(UI.scr==='menu'&&HOME.tab==='lg')renderHome()}catch(e){quiet('ac:acDropCloud',e)}
  notice('Removed from your account. Code '+code+' no longer works.');acLoadList(true);return true}
 catch(e){ACC.busy=false;try{if(UI.scr==='menu'&&HOME.tab==='lg')renderHome()}catch(x){quiet('ac:acDropCloud',x)}
  notice(('Could not remove it from your account ('+String(lnMsg(e)).slice(0,70)+'). It still shows in MY LEAGUES.').slice(0,160));return false}}
/* the mark under a league on the phone */
const acMark=e=>'ON THIS PHONE';   /* v3.55: an account league says IN YOUR ACCOUNT in its tag (hsCard), so the mark is just where the copy is */
const acIsMine=e=>!!(e&&e.lk&&(acCodes()[e.lk]||e.acct));   /* v3.55: a league in MY account (made or saved there by me), not one joined with friends */
/* one tap on an account league that is not on this phone: if I already have a team in it I am in; otherwise the usual team list (the join screen) opens */
async function acOpenCloud(lg,code,nm){
 if(ACC.busy)return;ACC.busy=true;acRefresh();
 try{
  const c=await lnConn(),sl=await c.ad.list(lnPath.slots(lg)),mine=sl.filter(d=>d.data&&d.data.uid===c.uid).sort((a,b)=>+a.id-+b.id)[0];
  if(mine){const s=await lnEnter(lg,code,+mine.id,mine.data.nm||acNm(),c.uid,c.ad);ACC.busy=false;hmPlay(s.id);return}
  const info=await lnFind(code);HOME.join={step:'teams',code:code,info:info,pick:null,busy:false,msg:'',nm:acNm()};ACC.busy=false;renderHome()}
 catch(e){ACC.busy=false;notice(lnMsg(e).slice(0,120));acRefresh()}}
