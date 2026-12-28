/* ---------- v5.90 (bulletin #545) THE CLOUD'S DAILY ALLOWANCE. The free plan gives 50,000 reads and 20,000 writes a day for everybody together; past it every call is refused until the reset
   (about midnight Pacific). cgLoad (cg.js) hands every Firestore function through cqWrap, so all cloud code (saves, friends, ranked, WORLD, linked leagues, stats) gets this without a line of its own.
   WHAT THE SDK DOES WHEN IT IS FULL (10.14.1, tried against a server that answers 429): only a transaction says 'resource-exhausted' (after 5 tries, 8 s). getDocs and getDoc answer from an empty cache
   (it looks as if you had no friends), a listener hands over "no such document" (a friend game looked expired), and setDoc never answers at all. So:
   1 any call that says it, or that comes from the cache or gives no answer in 6 s while the phone is online, is checked with ONE transaction (one read, or the same write again), at most one check a minute;
   2 full = one plain line, once, and every call of that kind is turned away on the phone for 15 minutes, then one is let through again: nothing keeps knocking;
   3 a listener never reports an empty cache as a missing document.
   4 (v5.97, #615) no answer, or one from the empty cache, while the phone is online and the cloud isn't full = the connection hangs (an iPad that slept): it is started again once and the server itself is asked;
   5 a write that gets a real refusal says so; CQ.last = the last error, for SEND REPORT (no names, no codes of leagues).
   CQ.n counts reads and writes since the page opened, as the plan bills them (a query that finds nothing is one read); the rules' own look-ups are not in it. ---------- */
const CQ=(()=>{
const Q={n:{r:0,w:0},til:{r:0,w:0},ck:0,told:0,by:{},last:null,db:null,re:0,X:null},WAIT=6000,SHUT=15*60e3;
const TXT="The game's cloud is full for today. It works again tomorrow; your game is safe on this phone.";
const cqErr=()=>({code:'resource-exhausted',cgKind:'quota',message:'quota'});
const cqIs=e=>!!e&&(e.cgKind==='quota'||e.code==='resource-exhausted'||e.code==='firestore/resource-exhausted');
const cqNote=(code,ms,op,ref,cache)=>{Q.last={at:Date.now(),code:String(code||'?').slice(0,40),ms:Math.round(ms||0),op:op||'',on:ref?cqPlace(ref):'',cache:!!cache}};
/* WebKit: every browser on an iPhone or iPad (an iPad says 'Macintosh') and Safari on a Mac */
const cqWebkit=u=>{u=u||navigator.userAgent||'';return/AppleWebKit/.test(u)&&!/Chrome\/|Chromium|Edg\/|OPR\/|Android/.test(u)};
/* a fresh connection: at most once in 20 s unless asked for */
async function cqRestart(force){const X=Q.X;if(!Q.db||!X||!X.disableNetwork||!force&&Date.now()-Q.re<20000)return false;Q.re=Date.now();try{await X.disableNetwork(Q.db);await X.enableNetwork(Q.db);return true}catch(e){quiet('cq:cqRestart',e);return false}}
const cqShut=k=>Date.now()<Q.til[k];
const cqPlace=r=>{try{return String(r&&(r.path||r.p||r._query&&r._query.path&&r._query.path.toString())||'?').split('/')[0]}catch(e){return'?'}};
function cqAdd(k,n,ref){Q.n[k]+=n;try{const p=cqPlace(ref),o=Q.by[p]||(Q.by[p]={r:0,w:0});o[k]+=n}catch(e){quiet('cq:cqAdd',e)}}
function cqFull(k){Q.til[k]=Date.now()+SHUT;cqTell()}
/* the line: once a day on this page, on a menu or between plays, never over a play */
function cqTell(){if(Q.told&&Date.now()-Q.told<12*3600e3)return;let live=false;try{live=!!(G&&(G.mode==='live'||G.mode==='kick'))}catch(e){quiet('cq:cqTell',e)}if(live){setTimeout(cqTell,2000);return}Q.told=Date.now();try{notice(TXT)}catch(e){quiet('cq:cqTell',e)}}
function cqWrap(X){Q.X=X;
 const on=()=>navigator.onLine!==false,bad=(k,e)=>{if(cqIs(e)){cqFull(k);return cqErr()}return e};
 /* is it full? one read in a transaction; a refusal by the rules or a missing document means no */
 const probe=(db,ref)=>{if(cqShut('r'))return Promise.resolve(true);if(!db||!ref||Date.now()-Q.ck<60000)return Promise.resolve(false);Q.ck=Date.now();cqAdd('r',1,ref);
  return X.runTransaction(db,t=>t.get(ref),{maxAttempts:1}).then(()=>false,e=>{if(cqIs(e)){cqFull('r');return true}return false})};
 const dbOf=r=>r&&r.firestore,anyDoc=q=>{try{return X.doc(dbOf(q),'config','up')}catch(e){return null}};
 const read=(f,isQ)=>ref=>{if(cqShut('r'))return Promise.reject(cqErr());
  return new Promise((res,rej)=>{let end=false;const t=setTimeout(()=>{if(on())probe(dbOf(ref),isQ?anyDoc(ref):ref).then(x=>{if(end)return;if(x){end=true;rej(cqErr())}else{cqNote('no answer',WAIT,'read',ref);cqRestart()}})},WAIT),sv=isQ?X.getDocsFromServer:X.getDocFromServer,t0=Date.now(),empty=s=>s.docs?!s.docs.length:typeof s.exists==='function'&&!s.exists();
   f(ref).then(s=>{clearTimeout(t);if(end)return;const c=!!(s&&s.metadata&&s.metadata.fromCache);if(!c||!on()){cqAdd('r',isQ?Math.max(1,s&&s.docs?s.docs.length:1):1,ref);end=true;return res(s)}
     probe(dbOf(ref),isQ?anyDoc(ref):ref).then(async x=>{if(end)return;if(x||!sv){end=true;return x?rej(cqErr()):res(s)}
      cqNote('from the cache',Date.now()-t0,'read',ref,true);await cqRestart();
      sv(ref).then(v=>{if(!end){end=true;cqAdd('r',isQ?Math.max(1,v.docs?v.docs.length:1):1,ref);res(v)}},e=>{if(end)return;end=true;if(!cqIs(e)&&!empty(s))return res(s);cqNote(e&&e.code,Date.now()-t0,'read',ref);rej(bad('r',e))})})},
    e=>{clearTimeout(t);if(end)return;if(cqIs(e)||!e||e.code!=='unavailable'||!on()){end=true;cqNote(e&&e.code,Date.now()-t0,'read',ref);return rej(bad('r',e))}
     probe(dbOf(ref),isQ?anyDoc(ref):ref).then(x=>{if(end)return;end=true;cqNote(e.code,Date.now()-t0,'read',ref);rej(x?cqErr():e)})})})};
 /* a write: the SDK's own way first; no answer in 6 s = the same write once more as a transaction, which does answer */
 const write=(db,ops,go)=>{if(cqShut('w'))return Promise.reject(cqErr());for(const o of ops)cqAdd('w',1,o.a[0]);
  return new Promise((res,rej)=>{let end=false;const t0=Date.now(),fin=(f,v)=>{if(!end){end=true;clearTimeout(t);f(v)}},t=setTimeout(()=>{if(!on())return;
    X.runTransaction(db,async tx=>{for(const o of ops)tx[o.k](...o.a)},{maxAttempts:1}).then(()=>fin(res),e=>{if(cqIs(e)){cqFull('w');return fin(rej,cqErr())}
     cqNote(e&&e.code,Date.now()-t0,'write',ops[0]&&ops[0].a[0]);if(e&&/denied|not-found|invalid|exists|precondition/.test(String(e.code)))setTimeout(()=>fin(rej,e),1500);else cqRestart()})},WAIT);   /* v5.97: a refusal is an answer (a moment for the first try, which may have landed); anything else: wait for the first one */
   go().then(v=>fin(res,v),e=>{cqNote(e&&e.code,Date.now()-t0,'write',ops[0]&&ops[0].a[0]);fin(rej,bad('w',e))})})};
 const one=(k,f)=>(...a)=>write(dbOf(a[0]),[{k,a}],()=>f(...a));
 const o={getDoc:read(X.getDoc),setDoc:one('set',X.setDoc),updateDoc:one('update',X.updateDoc),deleteDoc:one('delete',X.deleteDoc),
  writeBatch:db=>{const b=X.writeBatch(db),ops=[],w={commit:()=>write(db,ops,()=>b.commit())};for(const k of['set','update','delete'])w[k]=(...a)=>{b[k](...a);ops.push({k,a});return w};return w},
  runTransaction:(db,fn,opt)=>{if(cqShut('r')||cqShut('w'))return Promise.reject(cqErr());
   return X.runTransaction(db,async t=>{const w={get:async r=>{let s;try{s=await t.get(r)}catch(e){if(cqIs(e)){cqFull('r');throw cqErr()}throw e}cqAdd('r',1,r);return s}};   /* cqErr is not the SDK's own error, so it is not tried 5 times */
     for(const k of['set','update','delete'])w[k]=(...a)=>{t[k](...a);cqAdd('w',1,a[0]);return w};return fn(w)},opt).catch(e=>{if(e&&e.cgKind==='quota')throw e;if(e&&e.code)cqNote(e.code,0,'transaction');throw bad('w',e)})},
  onSnapshot:(ref,cb,er)=>{let dead=false,un=()=>{};const no=()=>{if(dead)return;dead=true;try{un()}catch(e){quiet('cq:no',e)}if(er)er(cqErr())},ck=()=>{if(!dead&&on())probe(dbOf(ref),ref&&ref.type==='document'?ref:anyDoc(ref)).then(x=>{if(x)no()})};
   if(cqShut('r')){setTimeout(no,0);return()=>{dead=true}}
   const t=setTimeout(ck,WAIT);
   un=X.onSnapshot(ref,s=>{if(dead)return;const c=!!(s&&s.metadata&&s.metadata.fromCache),none=typeof(s&&s.exists)==='function'?!s.exists():!(s&&s.docs&&s.docs.length);if(c&&none){ck();return}   /* an empty cache is not an answer */
     clearTimeout(t);if(!c)cqAdd('r',s&&s.docs?Math.max(1,s.docChanges?s.docChanges().length:s.docs.length):1,ref);cb(s)},e=>{if(dead)return;clearTimeout(t);e=bad('r',e);if(er)er(e)});
   return()=>{dead=true;clearTimeout(t);try{un()}catch(e){quiet('cq:onSnapshot',e)}}}};
 if(X.getDocs)o.getDocs=read(X.getDocs,true);if(X.getDocFromServer)o.getDocFromServer=read(X.getDocFromServer);
 for(const k of['updateDoc','deleteDoc','writeBatch'])if(!X[k])delete o[k];
 return Object.assign({},X,o)}
return Object.assign(Q,{TXT,is:cqIs,shut:cqShut,tell:cqTell,wrap:cqWrap,note:cqNote,webkit:cqWebkit,restart:cqRestart,off:()=>navigator.onLine===false?'No connection.':'The cloud did not answer.'})})();
/* back after half a minute or more in the background: a fresh connection before the next call (a friend game's listeners join it by themselves) */
{let hid=0;document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')hid=Date.now();else if(hid&&Date.now()-hid>30000){hid=0;CQ.restart(true)}})}
queueMicrotask(()=>{try{if(window.__pp)window.__pp.CQ=CQ}catch(e){quiet('cq:start',e)}});
