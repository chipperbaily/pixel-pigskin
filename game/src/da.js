/* ---------- v4.10 PRIVACY AND DATA (bulletin #45, owner, Dec 12, 2026). src/da.js
   (1) DELETE MY ACCOUNT (SETTINGS > DEVICE > YOUR ACCOUNT, signed in only). Two steps: DELETE MY ACCOUNT, then YES, DELETE MY ACCOUNT. A second switch,
       ALSO CLEAR THIS PHONE (off by default), erases this phone's leagues, settings and playbook too; off, the phone's saves stay (linked ones become local).
       What goes, in this order (each step is tried on its own; a refusal is counted and the rest goes on):
         a. every league I am the commissioner of (leagueCodes where commish == me): when nobody else holds a team there, the whole league
            (subs, weeks, hist, teams, slots, then the league document, then its code); when friends hold teams, only MY team slot (and my team document
            when the league has none of mine left) and the league stays.
         b. the linked leagues on this phone that I joined (not commissioner): my team slot only.
         c. the league copies with codes (leagues/{code}) on this phone that this account made (owner == my uid).
         d. users/{uid}/playbook/book, users/{uid}/reports/*, userLinks/{uid}.
         e. the reports and play data I sent: adminReports and gameRecs where from == my e-mail.
         f. the Firebase sign-in itself (user.delete(); a sign-in that is too old only signs out) and the phone's account hint.
       Needs the rules candidate firestore.rules.privacy-candidate (deletes, and a list of my own reports and recordings); with the old rules the refused
       steps are counted and the screen says so.
   (3) OLD DATA CLEANUP: ttlSet() adds expires (a Date, stored as a timestamp) to reports and play data (90 days) and the online link (1 day). The owner's
       TTL policies on those fields delete the old documents. Old rules refuse the extra field: the write is sent again without it, once per session. ---------- */
const TTL_DAYS={rep:90,rec:90,link:1};
let TTL_OFF=false;
const ttlExp=d=>new Date(Date.now()+d*864e5);
async function ttlSet(set,doc,days,kindOf){
 if(!TTL_OFF){try{return await set(Object.assign({},doc,{expires:ttlExp(days)}))}
  catch(e){let k='';try{k=(kindOf||lnKind)(e)}catch(x){quiet('da:ttlSet',x)}if(k!=='denied')throw e;TTL_OFF=true}}
 return set(doc)}

const DA={st:0,clr:false,busy:false,msg:'',res:null};
/* the phone side, one object so the tests can stand in for it */
const DA_IO={vis:()=>rdVis(),load:id=>loadSlot(id),local:s=>lnLocalize(s),write:s=>writeSlot(s),cg:()=>cgRead().m,drop:id=>cgDrop(id)};
const DA_CONTACT='treavormorton@gmail.com';
function daRow(){
 if(!acEmail()||!acOk())return'';
 if(DA.busy)return`<div class="daw"><p class="sm" role="status">${sc(DA.msg||'DELETING...')}</p></div>`;
 if(DA.st===1){
  const clr=DA.clr;
  return`<div class="daw dask" role="group" aria-label="Delete my account">
<p class="sm"><b>${sc('DELETE MY ACCOUNT?')}</b> ${sc('This deletes what your account keeps online: your account playbook, your friends list and ranked rating online, the leagues you run on your own, the league copies with codes made here, and the reports and play data you sent. In a league with friends only your team is removed; the league stays for them. Then you are signed out. This cannot be undone.')}</p>
<div class="row"><button class="btn xs ${clr?'on':'alt'}" data-da="clr" aria-pressed="${clr}">${sc('ALSO CLEAR THIS PHONE')}: ${clr?'ON':'OFF'}</button></div>
<p class="sm">${sc(clr?'Every league, setting and playbook on this phone is erased too.':'The leagues on this phone stay on this phone.')}</p>
<div class="row"><button class="btn xs dax" data-da="go">${sc('YES, DELETE MY ACCOUNT')}</button><button class="btn xs alt" data-da="no">NO</button></div></div>`}
 return`<div class="daw"><div class="row"><button class="btn xs alt" data-da="ask">${sc('DELETE MY ACCOUNT')}</button></div>${DA.msg?`<p class="sm" role="status">${sc(hmEsc(DA.msg))}</p>`:''}</div>`}
function daRefresh(){try{document.querySelectorAll('.daw').forEach(e=>{const t=document.createElement('div');t.innerHTML=daRow()||'<div class="daw"></div>';e.replaceWith(t.firstChild)})}catch(e){quiet('da:daRefresh',e)}}
function daClick(a){
 if(DA.busy)return;
 if(a==='ask'){try{if(cgLiveGame()){DA.msg='Finish or leave the game first.';daRefresh();return}}catch(e){quiet('da:daClick',e)}DA.st=1;DA.clr=false;DA.msg='';daRefresh()}
 else if(a==='no'){DA.st=0;DA.clr=false;daRefresh()}
 else if(a==='clr'){DA.clr=!DA.clr;daRefresh()}
 else if(a==='go'){DA.st=0;daDelete({clear:DA.clr})}}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-da]');if(b)daClick(b.dataset.da)}catch(x){quiet('da:on click',x)}});

/* one step: never throws; counts what went and what was refused */
async function daTry(r,fn){try{await fn();r.ok++;return true}catch(e){r.bad++;let k='';try{k=lnKind(e)}catch(x){quiet('da:daTry',x)}if(k==='net')r.net=true;return false}}
async function daList(ad,p){try{return await ad.list(p)}catch(e){return null}}
/* a whole league I run alone: children first (the rules read the league document to know I am the commissioner), then the league, then its code */
async function daWholeLeague(ad,lg,code,r){
 const P=LNC.PATH;
 for(const sub of['subs','weeks','hist','teams','slots']){const l=await daList(ad,P.meta(lg)+'/'+sub);if(!l){r.bad++;continue}
  for(const d of l)await daTry(r,()=>ad.del(P.meta(lg)+'/'+sub+'/'+d.id))}
 await daTry(r,()=>ad.del(P.meta(lg)));
 if(code)await daTry(r,()=>ad.del(P.code(code)));
 r.lg++}
/* my team slot only (a league with friends) */
async function daMySlot(ad,lg,uid,r){
 const l=await daList(ad,LNC.PATH.slots(lg));if(!l){r.bad++;return}
 for(const d of l)if(d.data&&d.data.uid===uid)await daTry(r,()=>ad.del(LNC.PATH.slot(lg,d.id)));
 r.left++}
async function daDelete(o){
 o=o||{};if(DA.busy)return null;DA.busy=true;DA.msg='Deleting your account data...';daRefresh();
 const r={ok:0,bad:0,lg:0,left:0,net:false,signedOut:false};
 try{
  let c=null;try{c=await lnConn()}catch(e){c=null}
  if(!c||!c.google){DA.msg=c?'Sign in with Google first.':'No connection. Nothing was deleted. Try again when you are online.';return null}
  const ad=c.ad,uid=c.uid,em=c.email,say=m=>{DA.msg=m;daRefresh()};
  /* a. the leagues I run */
  say('DELETING: YOUR LEAGUES...');
  let mine=[];try{mine=await ad.listWhere('leagueCodes','commish',uid)}catch(e){r.bad++}
  const done={};
  for(const d of mine){const x=d.data||{};if(typeof x.lg!=='string'||done[x.lg])continue;done[x.lg]=1;
   const sl=await daList(ad,LNC.PATH.slots(x.lg));
   if(sl&&sl.every(s=>!s.data||s.data.uid===uid))await daWholeLeague(ad,x.lg,d.id,r);
   else{await daMySlot(ad,x.lg,uid,r);await daTry(r,()=>ad.del(LNC.PATH.code(d.id)))}}   /* friends keep the league; its code stops listing it as mine. Friends already in it are not affected. */
  /* b. the linked leagues on this phone that I only joined */
  const local=[];try{for(const e of DA_IO.vis()){const s=DA_IO.load(e.id);if(s&&s.lnk&&s.lnk.lg)local.push(s)}}catch(e){quiet('da:daDelete',e)}
  for(const s of local){if(done[s.lnk.lg])continue;done[s.lnk.lg]=1;await daMySlot(ad,s.lnk.lg,uid,r)}
  /* c. league copies with codes made by this account */
  say('DELETING: LEAGUE COPIES...');
  try{const m=DA_IO.cg();for(const id of Object.keys(m)){const code=m[id]&&m[id].c;if(typeof code!=='string')continue;
   let g=null;try{g=await ad.get('leagues/'+code)}catch(e){g=null}
   if(g&&g.exists&&g.data&&g.data.owner===uid){if(await daTry(r,()=>ad.del('leagues/'+code)))try{DA_IO.drop(id)}catch(e){quiet('da:daDelete',e)}}}}catch(e){quiet('da:daDelete',e)}
  /* d. the account's own documents */
  say('Deleting: PLAYBOOK and reports...');
  await daTry(r,()=>ad.del('users/'+uid+'/playbook/book'));
  const rep=await daList(ad,'users/'+uid+'/reports');if(rep)for(const d of rep)await daTry(r,()=>ad.del('users/'+uid+'/reports/'+d.id));
  await daTry(r,()=>ad.del('userLinks/'+uid));
  /* e. what I sent the admin */
  if(em)for(const col of['adminReports','gameRecs']){let l=null;try{l=await ad.listWhere(col,'from',em)}catch(e){r.bad++}
   if(l)for(const d of l)await daTry(r,()=>ad.del(col+'/'+d.id))}
  /* v5.16 (#248): friends: invites, requests, both sides of each friendship, the friend code, the profile */
  say('DELETING: FRIENDS...');try{await fdWipe(ad,uid,r)}catch(e){r.bad++}
  /* the phone: linked leagues become local leagues (or everything goes, with ALSO CLEAR THIS PHONE) */
  try{lnUnwatch()}catch(e){quiet('da:daDelete',e)}
  let wasOpen=false;if(!o.clear){for(const s of local){try{DA_IO.local(s);DA_IO.write(s)}catch(e){quiet('da:daDelete',e)}}try{if(S&&S.lnk){S=null;wasOpen=true}}catch(e){quiet('da:daDelete',e)}}
  /* f. the sign-in */
  say('SIGNING OUT...');
  try{if(LNK.test){LNK.test.email=null}else{const s=await cgT(cgLoad());const u=s.auth.currentUser;let gone=false;try{if(u&&u.delete){await cgT(u.delete());gone=true}}catch(e){quiet('da:daDelete',e)}if(!gone)await cgT(s.F.signOut(s.auth))}r.signedOut=true}catch(e){quiet('da:daDelete',e)}
  try{acHintSet(null);ACC.list=null;ACC.listAt=0;ACC.hi=0;ACC.msg=''}catch(e){quiet('da:daDelete',e)}
  DA.res=r;
  if(o.clear){daClearPhone();return r}
  DA.msg=r.bad?`Done, but ${r.bad} item${r.bad>1?'S':''} could not be deleted${r.net?' (CONNECTION)':''}. SIGN IN and try again, or e-mail ${DA_CONTACT}.`:'Your account data is deleted and you are signed out. The leagues on this phone stay on this phone.';
  if(wasOpen)try{openMenu()}catch(e){quiet('da:daDelete',e)}
  return r}
 finally{DA.busy=false;try{acRefresh()}catch(e){quiet('da:daDelete',e)}daRefresh()}}
/* ALSO CLEAR THIS PHONE: every key of this game (in beta, beta's own keys; the shared Firebase keys go with the sign-out), then a fresh start */
function daClearPhone(){
 try{const ks=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&/^pixelPigskin/.test(k))ks.push(k)}ks.forEach(k=>{try{localStorage.removeItem(k)}catch(e){/*fine: storage*/}})}catch(e){quiet('da:daClearPhone',e)}
 try{for(const k of Object.keys(PEND))delete PEND[k]}catch(e){quiet('da:daClearPhone',e)}
 try{S=null}catch(e){quiet('da:daClearPhone',e)}
 try{if(!window.__NORELOAD)location.reload()}catch(e){quiet('da:daClearPhone',e)}}
