/* ---------- v4.11 PRESENTATION (bulletin #46). src/pres.js
   CRASH: the start-up and crash screens live in head.html (they must work before this script runs). Here: crFatal (a frame that keeps failing, p4.js),
     ppCrashSend (the automatic report, only for a signed-in player with HELP IMPROVE THE GAME on: one adminReports doc, like SEND REPORT, with expires),
     crKept (a crash kept from last time goes into the error list, so the next report carries it).
   INSTALL CARD: a one-time card on HOME when the game runs in a browser tab on the GitHub site (not the installed app): INSTALL (Android / desktop Chrome,
     the browser's own prompt), HOW TO INSTALL (welcome.html#install), NOT NOW. Any of the three closes it for good (pixelPigskin.instcard = '1'). ---------- */
const CR_KEY='pixelPigskin.crash',INST_KEY='pixelPigskin.instcard';
function crFatal(m){try{errPush('FATAL: '+String(m||'?'))}catch(e){quiet('pres:crFatal',e)}try{if(window.ppBoot)window.ppBoot.crash(m)}catch(e){quiet('pres:crFatal',e)}}
async function crSend(m){
 const say=t=>{try{const e=document.getElementById('crashS');if(e)e.textContent=t}catch(x){quiet('pres:say',x)}};
 try{if(!pdaOn()||!pdaSigned()||navigator.onLine===false)return false;
  const c=await lnConn();if(!c||!c.google||!c.email)return false;say('SENDING A REPORT...');
  const txt=buildReport('(CRASH) '+String(m||'').slice(0,160)).slice(0,RP_MAXTXT),p='adminReports/'+rpDocId();
  await ttlSet(d=>c.ad.set(p,d),{txt,t:Date.now(),v:chV(),by:pbBy(),from:String(c.email).slice(0,120)},TTL_DAYS.rep);
  say('A REPORT WAS SENT.');return true}
 catch(e){say('');return false}}
try{window.ppCrashSend=m=>{crSend(m)}}catch(e){quiet('pres:start',e)}
function crKept(){try{const raw=localStorage.getItem(CR_KEY);if(!raw)return null;localStorage.removeItem(CR_KEY);const o=JSON.parse(raw);
 if(o&&o.m!=null){errPush('CRASH LAST TIME'+(o.boot?' (AT START)':'')+': '+String(o.m).slice(0,120));return o}}catch(e){quiet('pres:crKept',e)}return null}

const instOn=()=>{try{return!!((PWA_ON||window.__INST)&&!pwaStandalone()&&localStorage.getItem(INST_KEY)!=='1')}catch(e){return false}};
function instCardHtml(){if(!instOn())return'';
 const ios=pwaIOS();
 const act=pwaEv?`<button class="btn xs" data-inst="go">INSTALL</button>`:`<a class="btn xs" href="welcome.html#install" target="_blank" rel="noopener" data-inst="how">HOW TO INSTALL</a>`;
 return`<div class="inst" role="region" aria-label="Install this game"><b>${sc('INSTALL THIS GAME')}</b><span class="sm">${ios?'On iPhone or iPad: tap Share, then Add to Home Screen. ':''}It opens full screen and works offline.</span><div class="row">${act}<button class="btn xs alt" data-inst="no">NOT NOW</button></div></div>`}
function instClick(a){try{localStorage.setItem(INST_KEY,'1')}catch(e){/*fine: storage*/}
 if(a==='go'&&pwaEv){const ev=pwaEv;pwaEv=null;try{ev.prompt()}catch(e){quiet('pres:instClick',e)}}
 try{document.querySelectorAll('.inst').forEach(e=>e.remove());if($('ttl')&&$('ttl').classList.contains('on'))ttlShow(true)}catch(e){quiet('pres:instClick',e)}}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-inst]');if(b)instClick(b.dataset.inst)}catch(x){quiet('pres:on click',x)}});
