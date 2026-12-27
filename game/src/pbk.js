/* ---------- v2.53: ONE PLAYBOOK PER PLAYER (owner, Nov 25, 2026: "just have one playbook for a player"). The plays live in ONE device key, pixelPigskin.playbook = {v:1,libv,plays:[...]}, never in REPORT A PROBLEM. A league no longer owns plays: when a game is loaded or started, S.plays is made THE SAME ARRAY as the playbook (pbAttach), so the designer, BOOK and CALL A PLAY (pd.js, bo.js, pc.js) work on it unchanged and every edit is the one playbook. S.plays is still written into each save (old saves load, and the cloud copy keeps sending the same field, now filled from the one playbook); it is never read back from a save except by the merges below.
   First run (no key yet): every saved league's plays are merged once. Merge rule (pbMerge): the same name AND the same routes is one play; the same name with different routes keeps both, the second renamed with " 2" (" 3" ...). If the total passes MAXP (pd.js), MAXP is raised to fit (PBK.raised = the new number). An imported league code or file merges its plays the same way (bk.js bkCommit); BACK UP ALL LEAGUES also carries the playbook as its own field. ---------- */
const PB_KEY='pixelPigskin.playbook';
const pbMs=x=>isFinite(x)&&x>0?Math.floor(x):0;   /* v2.81: a time in ms is above 2^31, so never |0 */
const PBK={list:null,s:'',libv:0,raised:0,c:0,slim:null,t:0,st:0,au:'',by:'',cs:null,noT:false,sy:null,again:false,at:0,res:'',ask:null,tmr:0,on:null,tidyN:0,fav:[]};   /* v2.81: t = the time of the last edit (ms), st = the t last known equal to the account's book, au = which account (first 16 characters of its id; no e-mail), by = this phone's short id, cs = the content text last written (an edit is a change of THAT, not of the stamps) */
/* v2.78: the routes of a play compared the same way whoever wrote them: keys sorted (the cloud hands a map back with its keys in order d,f,t,x,y, the phone writes x,y,t,d,f; the old text compare called every pulled play new) */
const pbCan=v=>Array.isArray(v)?'['+v.map(pbCan).join(',')+']':(v&&typeof v==='object'?'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+pbCan(v[k])).join(',')+'}':JSON.stringify(v));
const pbSig=p=>{try{return pbCan(p.p)}catch(e){return''}};
const pbOk=p=>p&&typeof p==='object'&&typeof p.name==='string'&&Array.isArray(p.p)&&p.p.length>0&&p.p.every(s=>s&&typeof s==='object'&&typeof s.t==='string'&&isFinite(s.x)&&isFinite(s.y));
/* the name without a trailing " 2" ... " 99" (a copy made by a merge or by COPY); the designer's own "PLAY 7" names are whole names */
const pbBase=n=>{n=String(n);return /^PLAY \d+$/.test(n)?n:n.replace(/ \d{1,2}$/,'').trim()};
const PB_HARD=150;   /* v3.04: 150 (was 120), kept above the designer limit MAXP and PB_ACC (both 120) so a merge never stops exactly at the limit. v2.78: a merge never takes the book past this */
/* adds the plays of `inc` whose routes the list does not have under ANY name; a free name is made when the name is taken, with the " 2" kept inside the 14 characters; returns how many were added. Merging the same plays again adds nothing. */
function pbMergeInto(list,inc){let n=0;if(!Array.isArray(inc))return 0;
 const sigs=new Set(),names=new Set();for(const p of list){names.add(p.name);if(pbOk(p))sigs.add(pbSig(p))}
 for(const q of inc){if(!pbOk(q))continue;const sg=pbSig(q);if(sigs.has(sg))continue;
  if(list.length>=PB_HARD){PBK.full=(PBK.full|0)+1;break}
  let nm=String(q.name).slice(0,14);
  if(names.has(nm)){const b=pbBase(nm)||'PLAY';let k=2,c=null;for(;k<100;k++){const x=' '+k,t=b.slice(0,14-x.length).trimEnd()+x;if(!names.has(t)){c=t;break}}if(c==null)continue;nm=c}
  const c=JSON.parse(JSON.stringify(q));c.name=nm;list.push(c);names.add(nm);sigs.add(sg);n++}
 return n}
/* v2.78: the same play under the same name or a " 2" copy of the name, with the same routes, is one play. The first one stays (with the plainest name); the list array itself is kept (the open league points at it). Plays that look odd are never touched. Returns how many were removed. */
function pbClean(list){const seen=new Map(),out=[];let rm=0;
 for(const p of list){if(!pbOk(p)){out.push(p);continue}
  const k=pbSig(p)+'\u0001'+pbBase(p.name),h=seen.get(k);
  if(h){rm++;if(h.name!==pbBase(h.name)&&p.name===pbBase(p.name))h.name=p.name;continue}
  seen.set(k,p);out.push(p)}
 if(rm)list.splice(0,list.length,...out);return rm}
function pbFit(){if(PBK.list&&PBK.list.length>MAXP){MAXP=PBK.list.length;PBK.raised=MAXP}}
function pbRead(){const t=lsGet(PB_KEY);if(t==null)return false;try{const o=JSON.parse(t);if(o&&Array.isArray(o.plays)&&o.plays.length){PBK.list=o.plays;PBK.libv=o.libv|0;PBK.s=t;PBK.c=o.c|0;PBK.t=pbMs(o.t);PBK.st=pbMs(o.st);PBK.au=typeof o.au==='string'?o.au.slice(0,16):'';PBK.by=typeof o.by==='string'?o.by.slice(0,12):'';PBK.on=Array.isArray(o.on)?o.on.slice(0,400).map(x=>typeof x==='string'?x:''):null;PBK.fav=Array.isArray(o.fav)?o.fav.filter(x=>typeof x==='string').slice(0,PB_HARD):[];if(!PB_OLDW&&lsGet(PB_OLD)!=null)lsDel(PB_OLD);PBK.cs=pbText();if(PBK.c<PB_CLEAN)pbSlim();pbFit();return true}}catch(e){quiet('pbk:pbRead',e)}return false}
/* v2.78: ONCE per phone, the first time the playbook is read after this update: (1) the copies made by the old merge go (same routes and the same name or a " 2" copy of it); (2) any play that only a league save has (never in the book) is added, so no play the owner made is lost; (3) the book is written (it is smaller, so it always fits) and then every league save gets the clean book in place of its own old copy (the slot's own key only, its index entry and time stay); a league's old .bak is dropped, the open league makes a new one with its next change. The stamp c=278 in the key says it was done. */
const PB_CLEAN=278;
function pbSlim(){const l=PBK.list,n0=l.length,ch0=(PBK.s||'').length,r={before:n0,beforeChars:ch0,removed:0,added:0,slots:0,freed:0,ms:0};const t0=performance.now();
 try{r.removed=pbClean(l);
  const ix=rdIdx(),raws={};
  for(const e of ix){const raw=lsGet(SLOT+e.id);if(!raw||raw.indexOf('"plays"')<0)continue;let d=null;try{d=JSON.parse(raw)}catch(x){quiet('pbk:pbSlim',x)}
   if(d&&Array.isArray(d.plays)){raws[e.id]=d;r.removed+=pbClean(d.plays);r.added+=pbMergeInto(l,d.plays);PBK.libv=Math.max(PBK.libv,d.libv|0)}}
  PBK.c=PB_CLEAN;PBK.s='';pbFlush();
  if(PBK.s&&PBK.s===lsGet(PB_KEY)){
   for(const e of ix){const d=raws[e.id];if(!d)continue;const k=SLOT+e.id,old=lsGet(k);delete d.plays;delete d.libv;let j;try{j=JSON.stringify(d)}catch(x){continue}
    if(j.length<old.length&&lsSet(k,j)){r.slots++;r.freed+=old.length-j.length;lsDel(k+'.bak')}}}
 }catch(e){r.err=String(e&&e.message||e).slice(0,60)}
 r.after=l.length;r.afterChars=(lsGet(PB_KEY)||'').length;r.ms=Math.round(performance.now()-t0);PBK.slim=r}
function pbFirstRun(){const list=[];let libv=0;
 try{for(const e of rdIdx()){const d=parseSave(lsGet(SLOT+e.id));if(d&&Array.isArray(d.plays)){pbMergeInto(list,d.plays);libv=Math.max(libv,d.libv|0)}}}catch(e){quiet('pbk:pbFirstRun',e)}
 if(!list.length)list.push(...seedPlays());
 PBK.list=list;PBK.libv=libv;PBK.s='';PBK.c=PB_CLEAN;PBK.cs=null;pbFit();   /* a new key is born clean */
 /* the concept library goes in once, here, so the first game or exhibition never changes the key afterwards (a stand-in league object that is never saved) */
 {const keep=S;S={plays:list,libv,sbx:1};try{fixPlays();PBK.libv=Math.max(PBK.libv,S.libv|0)}catch(e){quiet('pbk:pbFirstRun',e)}finally{S=keep}}
 pbFlush()}
function pbList(){if(!PBK.list&&!pbRead())pbFirstRun();return PBK.list}
/* write the key when the playbook changed (called from save(), so every edit in the designer is stored) */
function pbText(){const o={v:1,libv:PBK.libv};if(PBK.c)o.c=PBK.c;if(Array.isArray(PBK.on))o.on=PBK.on;{const f=(PBK.fav||[]).filter(n=>PBK.list.some(p=>p.name===n));if(f.length)o.fav=f}o.plays=PBK.list;return JSON.stringify(o)}   /* v3.18: fav = the favorite play names (S.fav is this same array) */   /* v3.14: on = the play names in the order the book had at its first tidy (pbCallFix reads old saves through it) */
/* v2.81: an EDIT is a change of the content (plays, libv). It sets the edit time t (never lower than before, and above the time last synced). The account stamps (st, au, by) are written with the same key text but are not edits (PBK.noT). */
function pbFlush(){if(!PBK.list)return;try{if(S&&S.plays===PBK.list)PBK.libv=Math.max(PBK.libv,S.libv|0);
 const cs=pbText(),ed=PBK.cs!=null&&cs!==PBK.cs&&!PBK.noT,t0=PBK.t;
 if(ed)PBK.t=Math.max(Date.now(),PBK.t+1,PBK.st+1);
 const ex=(PBK.t||PBK.st||PBK.au||PBK.by)?',"t":'+PBK.t+',"st":'+PBK.st+',"au":'+JSON.stringify(PBK.au||'')+',"by":'+JSON.stringify(PBK.by||''):'';
 const t=cs.slice(0,-1)+ex+'}';
 if(t!==PBK.s){if(lsSet(PB_KEY,t)){PBK.s=t;PBK.cs=cs;if(ed)pbSyncSoon()}else if(ed)PBK.t=t0}   /* v2.54 to v2.86: a changed playbook also went to my team document in a linked league; v2.87 stops that (the account copy is the only one) */
 else PBK.cs=cs}catch(e){quiet('pbk:pbFlush',e)}}
/* make the game's plays THE playbook */
function pbAttach(s,soft){if(!s)return;if(soft&&!Array.isArray(s.plays))return;   /* v2.79: loadSlot attaches always (a save has no plays copy any more); soft is kept for callers that pass it */
    /* soft (a league just loaded): a save with no plays stays as it is, the designer, BOOK and CALL A PLAY attach it when they open */
 const l=pbList();s.plays=l;s.fav=PBK.fav||(PBK.fav=[]);if((s.libv|0)<PBK.libv)s.libv=PBK.libv;else PBK.libv=Math.max(PBK.libv,s.libv|0);return l}
function pbUse(){if(S&&S.plays!==PBK.list)pbAttach(S)}
/* an imported league or a playbook field of a backup: merge, store, say how many came in */
function pbMerge(inc){const l=pbList(),n=pbMergeInto(l,inc),t=pbTidy(l,1);if(n||t){pbFit();pbFlush()}return n}   /* v3.14: a merge from an imported league can bring the old plays back; they go again */

/* ---------- v2.81: THE PLAYBOOK GOES WITH THE ACCOUNT (plan claude/pixel-pigskin-account-playbook-plan.md; the rules users/{uid}/playbook/book are published).
   One document per signed-in account: users/{uid}/playbook/book = {plays (at most 120, v3.04; 80 from v2.84), libv, t (edit time, ms), by (this phone's short id), n}. The phone and the account are kept equal by REPLACE, never by merge: the newest edit wins.
   t = the last edit on this phone; st = the t last known equal to the account's book (so t > st is an unsent edit, and an account t > st is an edit made elsewhere); au = which account the phone is tied to.
   pbPlan decides (pure, tested): none | send | take | lose (a conflict this phone loses: its own book is kept once in PB_LOST for RESTORE MINE) | ask (first sign-in, the books differ: the owner chooses on HOME).
   Sync runs at start, at sign-in, when the app comes to the front (at most once a minute) and a few seconds after an edit; it never runs while signed out or offline and never creates " 2" copies or calls the merge. A league's pb copy is made from the phone's book as before and a pulled pb is no longer merged back (lk.js). ---------- */
const PB_LOST='pixelPigskin.playbook.lost',PB_ACC=120;
const pbClone=x=>JSON.parse(JSON.stringify(x));
const pbSigSet=l=>{const s=new Set();for(const p of Array.isArray(l)?l:[])if(pbOk(p))s.add(pbSig(p));return s};
const pbSameSet=(a,b)=>{const x=pbSigSet(a),y=pbSigSet(b);if(x.size!==y.size)return false;for(const k of x)if(!y.has(k))return false;return true};
/* a book the owner never touched on this phone: no edit time and exactly the built-in plays (a new phone has nothing to lose by taking the account's) */
/* the built-in book as pbFirstRun makes it: the seed plays plus the concept library (libv 0), made on a stand-in that is never saved */
function pbSeedList(){const list=[...seedPlays()],keep=S;S={plays:list,libv:0,sbx:1};try{fixPlays()}catch(e){quiet('pbk:pbSeedList',e)}finally{S=keep}return list}
function pbIsSeed(){try{return !PBK.t&&pbSameSet(PBK.list,pbSeedList())}catch(e){return false}}
function pbBy(){if(!PBK.by){let b='';const a='abcdefghjkmnpqrstuvwxyz23456789';for(let i=0;i<8;i++)b+=a[Math.floor(Math.random()*a.length)];PBK.by=b}return PBK.by}
/* L = {t, st, linked, same, seed} the phone; A = null (no book in the account) or {t}. */
function pbPlan(L,A){
 if(!A)return'send';
 if(!L.linked){if(L.same)return A.t>=L.t?'take':'send';return L.seed?'take':'ask'}
 const dirty=L.t>L.st,fresh=A.t>L.st;
 if(!dirty&&!fresh)return'none';if(!dirty)return'take';if(!fresh)return'send';
 return A.t>L.t?'lose':'send'}
/* the account's document, checked: only a well-formed book is ever used (anything else is left alone, never overwritten) */
function pbDocOk(d){if(!d||typeof d!=='object'||!Array.isArray(d.plays)||!isFinite(d.t))return null;
 return{plays:d.plays,libv:d.libv|0,t:pbMs(d.t),by:typeof d.by==='string'?d.by:'',n:d.n|0}}
/* screens where the playbook must not change under the player's hands (the designer, call-a-play and the game); a change waits and is tried again */
const PB_SAFE=['menu','hub','book','look','help','gset','stand','season','xex','exh','ofs','post','ros'];
const pbBusy=()=>{try{return!PB_SAFE.includes(UI.scr)}catch(e){return false}};
function pbRedraw(){try{if(UI.scr==='book'&&S){BOK.sel=BOK.sel>=S.plays.length?-1:BOK.sel;boDraw()}}catch(e){quiet('pbk:pbRedraw',e)}try{const t=document.getElementById('ttl');if(t&&t.classList.contains('on'))ttlShow(true)}catch(e){quiet('pbk:pbRedraw',e)}}
function pbSaveLost(plays,why){try{const l=(plays||[]).filter(pbOk);if(!l.length)return;lsSet(PB_LOST,JSON.stringify({v:1,libv:PBK.libv|0,t:PBK.t,at:Date.now(),why:why||'',n:l.length,plays:l}))}catch(e){quiet('pbk:pbSaveLost',e)}}
function pbLost(){try{const o=JSON.parse(lsGet(PB_LOST)||'null');if(o&&Array.isArray(o.plays)&&o.plays.some(pbOk))return o}catch(e){quiet('pbk:pbLost',e)}return null}
/* the phone takes the account's book: the SAME array is kept (the open league points at it), the stamps are written, and it is not an edit */
function pbTake(A,au){
 const inc=A.plays.filter(pbOk).slice(0,PB_ACC);if(!inc.length)return false;
 const l=pbList();l.splice(0,l.length,...pbClone(inc));pbTidy(l,1);PBK.libv=Math.max(PBK.libv,A.libv|0);PBK.t=A.t;PBK.st=A.t;PBK.au=au;pbBy();
 PBK.noT=true;try{pbFlush()}finally{PBK.noT=false}pbFit();pbRedraw();return true}
function pbStamp(t,au){PBK.t=t;PBK.st=t;PBK.au=au;pbBy();PBK.noT=true;try{pbFlush()}finally{PBK.noT=false}}
/* send the phone's book (the first 120 plays) in a transaction that re-reads the account's t: a book that changed meanwhile is never overwritten blind. over = the owner chose the phone's book over a newer one: t goes above it. */
async function pbSend(c,path,A,au,over){
 const l=pbList().slice(0,PB_ACC);if(!l.length)return true;
 let t=PBK.t;if(!t||over)t=Math.max(Date.now(),over&&A?A.t+1:0,t);
 const doc={plays:pbClone(l),libv:PBK.libv|0,t,by:pbBy(),n:l.length};let stale=false;
 await c.ad.transaction(async tx=>{const cur=await tx.get(path);if(cur.exists&&cur.data&&pbMs(cur.data.t)>(A?A.t:-1)){stale=true;return}tx.set(path,doc)});
 if(stale)return false;PBK.t=t;pbStamp(t,au);return true}
async function pbSyncRun(why){
 const c=await lnConn();if(!c.google){PBK.res='NOT SIGNED IN WITH GOOGLE';return}
 const path='users/'+c.uid+'/playbook/book',au=String(c.uid).slice(0,16);
 for(let n=0;n<3;n++){
  const snap=await c.ad.get(path);let A=snap.exists?pbDocOk(snap.data):null;
  if(snap.exists&&!A){PBK.res='ACCOUNT BOOK NOT READABLE, LEFT ALONE';return}
  if(A&&!A.plays.some(pbOk)&&A.plays.length===0){A.empty=true}   /* an empty book in the account never replaces a phone's plays: the phone's goes up over it */
  pbList();
  const L={t:PBK.t,st:PBK.st,linked:PBK.au===au,same:A&&!A.empty?pbSameSet(PBK.list.slice(0,PB_ACC),A.plays):false,seed:pbIsSeed()};
  const act=A&&A.empty?'send':pbPlan(L,A);PBK.res=act.toUpperCase();
  if(act==='none')return;
  if(act==='ask'){PBK.ask={A,au,nL:PBK.list.length,nA:A.plays.filter(pbOk).length};PBK.res='ASKING THE OWNER';pbRedraw();return}
  if(act==='take'||act==='lose'){
   if(pbBusy()){PBK.res=act.toUpperCase()+' WAITING FOR A SAFE SCREEN';clearTimeout(PBK.tmr);PBK.tmr=setTimeout(()=>pbSync('later',true),15000);return}
   if(act==='lose')pbSaveLost(pbClone(PBK.list),'conflict');
   if(!pbTake(A,au))PBK.res='ACCOUNT BOOK HAS NO USABLE PLAYS, LEFT ALONE';return}
  if(act==='send'){const both=!!(A&&!A.empty&&L.linked&&L.t>L.st&&A.t>L.st);   /* both phones edited since the last sync and this one is the newer: the account's book is replaced, so it is kept once on this phone */
   if(await pbSend(c,path,A,au,false)){if(both)pbSaveLost(A.plays,'theirs');return}PBK.res='RETRYING (CHANGED MEANWHILE)'}}}
/* why: start | signin | front | edit | later. Everything but an edit or a sign-in waits a minute between runs. */
function pbSync(why,force){
 if(PBK.sy){PBK.again=true;return PBK.sy}
 let ok=false;try{ok=!!acEmail()&&acOk()}catch(e){quiet('pbk:pbSync',e)}if(!ok)return Promise.resolve();
 const nw=Date.now();if(!force&&why!=='edit'&&PBK.at&&nw-PBK.at<60000)return Promise.resolve();
 PBK.at=nw;
 PBK.sy=pbSyncRun(why).catch(e=>{PBK.res='NO SYNC ('+String(e&&(e.cgKind||e.code||e.kind)||'ERROR').toUpperCase().slice(0,24)+')'}).then(()=>{PBK.sy=null;if(PBK.again){PBK.again=false;pbSync('again',true)}});
 return PBK.sy}
function pbSyncSoon(){try{if(!acEmail())return;clearTimeout(PBK.sTmr);PBK.sTmr=setTimeout(()=>pbSync('edit'),4000)}catch(e){quiet('pbk:pbSyncSoon',e)}}
/* the owner's answer to the first-sign-in question (on HOME): k = 'acct' keeps the account's book, 'phone' keeps this phone's. The book that is not kept is saved once for RESTORE MINE. */
async function pbAskDo(k){const a=PBK.ask;if(!a)return;
 if(k==='acct'){pbSaveLost(pbClone(PBK.list),'choice');if(pbTake(a.A,a.au)){PBK.ask=null;PBK.res='KEPT THE ACCOUNT\'S'}else PBK.res='ACCOUNT BOOK HAS NO USABLE PLAYS, LEFT ALONE'}
 else{try{const c=await lnConn(),path='users/'+c.uid+'/playbook/book';
   if(await pbSend(c,path,a.A,a.au,true)){pbSaveLost(a.A.plays,'choice');PBK.ask=null;PBK.res='KEPT THIS PHONE\'S'}else PBK.res='CHANGED MEANWHILE, ASKING AGAIN'}catch(e){PBK.res='NO SYNC, ASKING AGAIN'}}
 pbRedraw();if(PBK.ask)pbSync('later',true)}
/* RESTORE MINE: the saved book comes back as the newest edit and goes up to the account. OK: it is let go. */
function pbRestore(){const o=pbLost();if(!o)return false;const inc=o.plays.filter(pbOk).slice(0,Math.max(PB_ACC,MAXP));if(!inc.length)return false;
 const l=pbList();l.splice(0,l.length,...pbClone(inc));pbTidy(l,1);PBK.libv=Math.max(PBK.libv,o.libv|0);pbFit();pbFlush();lsDel(PB_LOST);pbRedraw();return true}
function pbLostOk(){lsDel(PB_LOST);pbRedraw()}
/* the two lines of text */
const pbAskHtml=()=>{const a=PBK.ask;if(!a)return'';return`<div class="hsq" role="alert"><div class="sm">${sc('THIS PHONE AND YOUR ACCOUNT HAVE DIFFERENT PLAYBOOKS.')}</div><div class="hsqb"><button type="button" class="btn xs" data-pb="acct">${sc('KEEP THE ACCOUNT\'S ('+a.nA+' PLAYS)')}</button><button type="button" class="btn xs alt" data-pb="phone">${sc('KEEP THIS PHONE\'S ('+a.nL+' PLAYS)')}</button></div></div>`};
const pbLostHtml=()=>{const o=pbLost();if(!o||o.why==='choice')return'';const th=o.why==='theirs';   /* v4.35 (owner: "i just answered the question... it's still asking. what does restore mine mean?"): no second question after the owner chose on HOME (the other book is still kept quietly); plain words and plain buttons */
 return`<div class="pbl" role="status"><span class="sm">${th?'This device\'s playbook replaced a different one from another device. That other playbook is saved.':'Your playbook was changed on another device, so this device now uses that one. Your earlier playbook is saved.'}</span><span class="pblb"><button type="button" class="btn xs" data-pb="restore">${th?'USE THE OTHER ONE':'USE MY EARLIER ONE'}</button><button type="button" class="btn xs alt" data-pb="ok">KEEP THIS ONE</button></span></div>`};
try{document.addEventListener('click',e=>{const b=e.target&&e.target.closest&&e.target.closest('[data-pb]');if(!b)return;const a=b.dataset.pb;
 if(a==='acct'||a==='phone')pbAskDo(a);else if(a==='restore')pbRestore();else if(a==='ok')pbLostOk()});
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')pbSync('front')})}catch(e){quiet('pbk:start',e)}
