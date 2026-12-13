/* ---------- v4.23 CLEAR OFFLINE / ONLINE STATES (bulletin #72). src/net.js. Screens only; nothing about play changes.
   WHAT ALREADY WORKED OFFLINE (checked before this build): every game mode but PLAY A FRIEND (the page and its sounds are one file, cached by sw.js); saves are on the
   phone first; the cloud copy (cg.js) waits and sends on 'online'; a linked league (lk.js) keeps its queue and flushes on 'online'; shared stats (sqKick), play data
   (pdaRetry) and the version check skip while offline; the account list says it cannot load; REPORT A PROBLEM says it could not send; AI recaps fall back to the
   built-in one. What was missing is below.
   1 DETECT: offline = navigator.onLine is false, OR the last network call failed for a network reason (fetch threw / XHR error or timeout: a phone can say online with
     no real signal). Back online on the 'online' event or the next call that gets any answer from a server.
   2 SHOW: a small OFFLINE tag (#nett) on menu screens only, never on the game screen; with anything waiting to go up it adds "Will sync when you're back online".
   3 ONLINE-ONLY BUTTONS (NET_SEL: PLAY A FRIEND, JOIN / SYNC a linked league, MOVE TO MY ACCOUNT, sign-in, delete account, share the game, share a room) are greyed
     with "Needs internet" (class netx, aria-disabled) and a tap says so instead of failing quietly.
   4 Things waiting to go online sync by themselves when the connection returns (the old listeners, plus play data); AI recaps say OFFLINE RECAP when they use the
     built-in one. ---------- */
const NET_SEL=['[data-xh="ol"]','[data-ln="join"]','[data-ln="sync"]','[data-ln="retry"]','[data-hs="acsv"]','[data-bk="safe"]','[data-ac="in"]','[data-ac="fx"]','[data-da="ask"]','[data-da="go"]','[data-shr="go"]','[data-ol="share"]'].join(',');
const NET={fail:false,at:0,why:'',calls:0};
const netAuto=()=>{try{return(!!navigator.webdriver||/jsdom/i.test(navigator.userAgent))&&!window.__NETTEST}catch(e){return false}};   /* under automation a blocked call is not "offline" (like the title screen) */
const netOff=()=>{try{return navigator.onLine===false||(NET.fail&&!netAuto())}catch(e){return false}};
const netOurs=u=>{try{const s=String(u&&u.url||u||'');return !/^https?:/i.test(s)||/googleapis\.com|firebase|firestore|cloudfunctions|github\.io|pixel-pigskin/i.test(s)||(!!location.host&&s.indexOf(location.host)>=0)}catch(e){return true}};   /* only our own servers count, not a font or a CDN */
function netMark(ok,why){const was=netOff();if(ok){NET.fail=false}else{NET.fail=true;NET.at=Date.now();NET.why=why||'net'}if(was!==netOff())netPaint()}
/* every fetch and XHR tells us whether the network answered (any HTTP answer = online; a thrown fetch or an XHR error / timeout = offline) */
(()=>{try{const f0=window.fetch;if(typeof f0==='function'&&!f0.__net){const f1=function(u){NET.calls++;const ours=netOurs(u);let p;try{p=f0.apply(this,arguments)}catch(e){throw e}
  return p.then(r=>{if(ours)netMark(true);return r},e=>{if(ours&&!(e&&e.name==='AbortError'))netMark(false,'fetch');throw e})};f1.__net=1;window.fetch=f1}}catch(e){}
 try{const X=window.XMLHttpRequest;if(X&&X.prototype&&!X.prototype.__net){const s0=X.prototype.send,o0=X.prototype.open;X.prototype.open=function(m,u){try{this.__nu=u}catch(e){}return o0.apply(this,arguments)};X.prototype.send=function(){try{if(!netOurs(this.__nu)){NET.calls++;return s0.apply(this,arguments)}this.addEventListener('load',()=>netMark(true));this.addEventListener('error',()=>netMark(false,'xhr'));this.addEventListener('timeout',()=>netMark(false,'timeout'))}catch(e){}NET.calls++;return s0.apply(this,arguments)};X.prototype.__net=1}}catch(e){}})();
try{addEventListener('online',()=>{NET.fail=false;netPaint();try{pdaRetry()}catch(e){}});addEventListener('offline',()=>netPaint())}catch(e){}
/* is anything waiting to go up? (the cloud copy, a linked league's queue, play data) */
function netPending(){try{if(S){if(S.lnk&&typeof lnPending==='function'&&lnPending(S))return true;if(typeof cgStatus==='function'){const c=cgStatus(S.id);if(c&&c.k==='wait')return true}}}catch(e){}
 try{if(typeof pdaQ==='function'&&pdaQ().length)return true}catch(e){}return false}
/* the tag and the greyed buttons */
function netPaint(){try{let t=document.getElementById('nett');
 const off=netOff(),show=off&&!(typeof GMD!=='undefined'&&GMD);   /* menus only: never on the game screen */
 if(!t){t=document.createElement('div');t.id='nett';t.setAttribute('role','status');t.setAttribute('aria-live','polite');(document.getElementById('app')||document.body).appendChild(t)}
 const txt=show?'OFFLINE'+(netPending()?" · Will sync when you're back online":''):'';if(t.textContent!==txt)t.textContent=txt;t.classList.toggle('on',show);
 document.querySelectorAll(NET_SEL).forEach(b=>{const was=b.classList.contains('netx');if(was===off)return;b.classList.toggle('netx',off);if(off){b.setAttribute('aria-disabled','true');b.dataset.nettitle=b.title||'';b.title='Needs internet'}else{b.removeAttribute('aria-disabled');b.title=b.dataset.nettitle||'';delete b.dataset.nettitle}})}catch(e){}}
setInterval(netPaint,800);
/* a tap on an online-only button while offline: say so, do nothing else */
document.addEventListener('click',e=>{try{if(!netOff())return;const b=e.target.closest&&e.target.closest(NET_SEL);if(!b)return;e.preventDefault();e.stopImmediatePropagation();netPaint();
 try{notice('NEEDS INTERNET. TRY AGAIN WHEN YOU ARE BACK ONLINE')}catch(x){}}catch(x){}},true);
