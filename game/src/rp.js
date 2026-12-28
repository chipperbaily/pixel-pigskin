/* ----- SEND REPORT (v1.76, named REPORT A PROBLEM until v2.81). Builds a plain-text report on the device; it goes anywhere only when the player taps SEND TO ADMIN (v2.95; v2.82 to v2.94 saved it in the player's own account) or copies or shares it. No team, league or player names, no saves. ----- */
const RP_SCR={menu:'HOME',look:'LOOK',help:'HELP',hub:'HUB',coach:'UPGRADES',gset:'SETTINGS',post:'POST-GAME',season:'SEASON END',stand:'STANDINGS',lock:'LOCKER ROOM',half:'HALFTIME',exh:'SCRIMMAGE',pd:'PLAY DESIGNER',pcs:'CALL SHEET'};
function rpUA(){const u=navigator.userAgent||'';let b='UNKNOWN BROWSER',o='UNKNOWN OS',m;
 if(m=/(?:Edg|EdgA|EdgiOS)\/(\d+)/.exec(u))b='EDGE '+m[1];
 else if(m=/OPR\/(\d+)/.exec(u))b='OPERA '+m[1];
 else if(m=/(?:Firefox|FxiOS)\/(\d+)/.exec(u))b='FIREFOX '+m[1];
 else if(m=/(?:Chrome|CriOS)\/(\d+)/.exec(u))b='CHROME '+m[1];
 else if((m=/Version\/(\d+(?:\.\d+)?)/.exec(u))&&/Safari/.test(u))b='SAFARI '+m[1];
 if(m=/Android (\d+(?:\.\d+)?)/.exec(u))o='ANDROID '+m[1];
 else if(m=/(?:iPhone|CPU) OS (\d+)[_.](\d+)/.exec(u))o='IOS '+m[1]+'.'+m[2];
 else if(/iPad|iPhone|iPod/.test(u))o='IOS';
 else if(m=/Windows NT (\d+(?:\.\d+)?)/.exec(u))o='WINDOWS NT '+m[1];
 else if(m=/Mac OS X (\d+)[_.](\d+)/.exec(u))o='MACOS '+m[1]+'.'+m[2];
 else if(/CrOS/.test(u))o='CHROMEOS';else if(/Linux/.test(u))o='LINUX';
 return b+' / '+o}
function rpScreen(){for(const k in RP_SCR){const e=$(k);if(e&&e.classList.contains('on'))return RP_SCR[k]}return'GAME FIELD'}
/* v1.96: a recovery code typed into the free text (16 characters of the code alphabet, in groups of 4 with dashes, spaces or nothing between) becomes [CODE]; done before the 300 character cut */
function rpScrub(s){return s.replace(/(^|[^A-Za-z0-9])[A-HJKMNP-Z2-9]{4}(?:[\s-]*[A-HJKMNP-Z2-9]{4}){3}(?![A-Za-z0-9])/gi,'$1[CODE]')}
const RP_REPMAX=19500;
function buildReport(text){
 const L=[],add=(k,f)=>{let v;try{v=f()}catch(e){v='(UNAVAILABLE)'}L.push(k+': '+v)},yn=x=>x?'YES':'NO',p2=n=>String(n).padStart(2,'0');
 const t=rpScrub(String(text==null?'':text).replace(/\s+/g,' ').trim()).slice(0,300);
 L.push('PIXEL PIGSKIN PROBLEM REPORT');
 L.push('WHAT HAPPENED: '+(t||'(NOTHING WRITTEN)'));
 add('VERSION',()=>'V'+APP_VERSION);
 add('SAVES UPDATED',()=>{try{const o=JSON.parse(lsGet('pixelPigskin.svlog')||'null');return o?o.done+' UPDATED, '+o.bad+' COULD NOT BE READ (V'+o.v+')':'NOT RUN YET'}catch(e){return'NOT RUN YET'}});   /* v3.61 */
 add('SPEED',()=>spdName());
 add('TIME',()=>{const d=new Date(),o=-d.getTimezoneOffset(),a=Math.abs(o);return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())+' '+p2(d.getHours())+':'+p2(d.getMinutes())+':'+p2(d.getSeconds())+' (UTC'+(o<0?'-':'+')+p2(Math.floor(a/60))+':'+p2(a%60)+')'});
 add('HOST',()=>location.hostname||'(NONE)');
 add('INSTALLED APP',()=>yn(pwaStandalone()));
 add('SERVICE WORKER',()=>!('serviceWorker'in navigator)?'NOT SUPPORTED':'CONTROLLER '+yn(navigator.serviceWorker.controller));
 add('PLATFORM',()=>navigator.platform||'(UNKNOWN)');
 add('BROWSER / OS',rpUA);
 add('SCREEN',()=>screen.width+'x'+screen.height);
 add('WINDOW',()=>innerWidth+'x'+innerHeight);
 add('PIXEL RATIO',()=>devicePixelRatio);
 add('FRAMES IN GAME',()=>PERF.n?PERF.n+' FRAMES, AVERAGE '+(PERF.sum/PERF.n).toFixed(1)+' MS, '+Math.round(PERF.s25*100/PERF.n)+'% OVER 25 MS, '+PERF.s50+' OVER 50 MS, WORST '+Math.round(PERF.max)+' MS, ABOUT '+Math.round(PERF.sum/1000)+' SECONDS OF GAME SINCE THE APP WAS OPENED (ALL OF THEM, NOT JUST THE LATEST)':'NO GAME FRAMES YET'); /* v2.73 */
 add('SAVES',()=>SVS.n||SVS.same?SVS.n+' LEAGUE SAVES THIS SESSION, AVERAGE '+(SVS.n?(SVS.ms/SVS.n).toFixed(1):'0')+' MS, LONGEST '+Math.round(SVS.max)+' MS, LAST ONE '+SVS.bytes+' CHARACTERS, '+SVS.same+' MORE FOUND NOTHING CHANGED'+(SVS.lowRoom?', '+SVS.lowRoom+' SAVED WITH NO ROOM FOR A STAGED COPY':''):'NO LEAGUE SAVES THIS SESSION');   /* v2.76 */
 add('FIGURE DETAIL',()=>'CAP '+FIG.cap.toFixed(2)+', NOW '+FIG.R.toFixed(2)+', STEPPED DOWN '+FIG.down+' TIMES');
 add('SIGN-IN',acLogLine);   /* v3.51: how the last sign-in went (path, result, code, came back) */
 add('POINTER',()=>coarse()?'COARSE (TOUCH)':'FINE (MOUSE)');
 add('ORIENTATION',()=>(screen.orientation&&screen.orientation.type)||(innerHeight>innerWidth?'portrait':'landscape'));
 add('ROTATION',()=>'ROT '+ROT+', SETTING '+(rotPref()===-1?'FLIP':'AUTO')+', UPRIGHT PLAY '+(upOn()?'ON':'OFF')+', TURN PROMPT '+(TURN.on?'SHOWING':'NO'));
 add('SAFE-AREA INSETS (T R B L)',()=>{const i=insets();return[i.t,i.r,i.b,i.l].map(v=>Math.round(v)).join(' ')});
 add('NETWORK',()=>navigator.onLine===false?'OFFLINE':'ONLINE');
 add('LAST CLOUD ERROR',()=>{const l=CQ.last;return(l?l.code+', '+l.op+(l.on?' '+l.on:'')+', '+l.ms+' MS'+(l.cache?', FROM THE CACHE':'')+', '+Math.round((Date.now()-l.at)/1000)+' S AGO':'NONE')+'. SHORT ANSWERS (SAFARI) '+(CQ.webkit()?'ON':'OFF')});   /* v5.97 (#615) */
 add('STORAGE',()=>{const s=saveInfo(),b=Object.keys(s.bytesPerSlot).map(k=>s.bytesPerSlot[k]);return s.slotCount+' SLOT'+(s.slotCount===1?'':'S')+', BYTES PER SLOT '+(b.length?b.join(', '):'NONE')+', CACHED COPIES '+s.copies+' ('+s.copyChars+' CHARACTERS), OTHER DATA '+s.otherChars+' CHARACTERS, TOTAL USED '+s.totalChars+' CHARACTERS IN '+s.keys+' KEYS (ABOUT 5000000 ALLOWED), PERSISTED '+(s.persisted===true?'YES':s.persisted===false?'NO':'UNKNOWN')+', SAVE VERSION '+s.version});
 add('SLOTS',()=>{const ix=rdIdx();return ix.length?ix.map(e=>{const v=lsGet(SLOT+e.id);let pl='';try{if(v){const d=JSON.parse(v);pl=Array.isArray(d.plays)?', PLAYS '+d.plays.length+' ('+JSON.stringify(d.plays).length+')':', NO PLAYS COPY'}}catch(x){pl=', UNREADABLE'}return (e.lk?'LINKED ':'')+String(e.fmt||'').replace(/[^A-Z0-9 ()-]/gi,'')+(e.dp==='full'?' FULL':'')+' S'+(e.season|0)+' W'+(e.w|0)+'-'+(e.l|0)+(e.t?'-'+(e.t|0):'')+': '+(v?v.length:0)+pl}).join('; '):'NONE'});   /* v2.76: which league each slot is (format, season, record) and its characters; v2.78: and the plays copy in it (count, characters) */
add('SAVES NOT UP TO DATE',()=>{const a=saveAudit(true);return a.old+' OF '+a.n+' SAVES, '+a.extra+' EXTRA COPIES, '+a.orphan+' LEFT-OVER GAME SNAPSHOTS'+(a.bad?', '+a.bad+' UNREADABLE':'')+(SVU.last?'. LAST UPDATE: '+SVU.last:'')});
add('PLAYBOOK',()=>{const l=pbList(),sl=PBK.slim;return l.length+' PLAYS, '+JSON.stringify(l).length+' CHARACTERS IN THE DEVICE KEY ('+(lsGet(PB_KEY)||'').length+'), NAMES TWICE '+(l.length-new Set(l.map(p=>p.name)).size)+', SAME ROUTES TWICE '+(l.length-new Set(l.map(pbSig)).size)+', LIMIT '+MAXP+(PBK.full?', MERGE STOPPED AT '+PB_HARD+' '+PBK.full+' TIMES':'')+(sl?'; CLEANED THIS SESSION: '+sl.before+' TO '+sl.after+' PLAYS ('+sl.beforeChars+' TO '+sl.afterChars+' CHARACTERS), '+sl.removed+' COPIES REMOVED, '+sl.added+' PLAYS ONLY A SAVE HAD KEPT, '+sl.slots+' SAVES REWRITTEN, '+sl.freed+' CHARACTERS FREED, '+sl.ms+' MS'+(sl.err?', ERROR '+sl.err:''):'')});   /* v2.78 */
add('ACCOUNT PLAYBOOK',()=>{const lo=pbLost();let sg='NO';try{sg=acEmail()?'YES':'NO'}catch(e){quiet('rp:buildReport',e)}return'SIGNED IN '+sg+', LAST EDIT '+(PBK.t?new Date(PBK.t).toISOString().slice(0,19)+'Z':'NONE')+', LAST SYNCED '+(PBK.st?new Date(PBK.st).toISOString().slice(0,19)+'Z':'NEVER')+', TIED TO AN ACCOUNT '+(PBK.au?'YES':'NO')+', PHONE ID '+(PBK.by||'NONE')+', LAST RESULT '+(PBK.res||'NONE')+(PBK.ask?', QUESTION WAITING ('+PBK.ask.nL+' ON THE PHONE, '+PBK.ask.nA+' IN THE ACCOUNT)':'')+(lo?', ONE SAVED BOOK OF '+lo.n+' PLAYS ('+lo.why+')':'')});   /* v2.81 */
add('KEYS',()=>{const a=[];let on=0,oc=0;try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i),n=k.length+(localStorage.getItem(k)||'').length;if(/^pixelPigskin\.(s|g)\./.test(k)||/^pixelPigskin\.(playbook|idx|cloud)$/.test(k))a.push([k.replace(/^(pixelPigskin\.[sg]\.)(.{0,4}).*?((\.bak|\.next)?)$/,'$1$2..$3'),n]);else{on+=n;oc++}}}catch(e){quiet('rp:buildReport',e)}a.sort((x,y)=>y[1]-x[1]);return a.slice(0,12).map(x=>x[0].replace(/^pixelPigskin\./,'')+' '+x[1]).join(', ')+', ALL OTHER KEYS ('+oc+') '+on});   /* v2.78: the keys that hold saves and the book, by size (the ids of leagues cut to 4 characters; no values); device preference keys are only counted together, never named */
add('OPEN LEAGUE PARTS',()=>{if(!S||S.sbx)return'NONE OPEN';const sz=o=>{const a=[];for(const k of Object.keys(o||{})){try{a.push([k,JSON.stringify(o[k]).length])}catch(e){quiet('rp:sz',e)}}return a.sort((x,y)=>y[1]-x[1]).slice(0,5).map(([k,n])=>k+' '+n).join(', ')};return sz(S)+(S.std?' | INSIDE STD: '+sz(S.std):'')});   /* v2.76: the biggest parts of the open league, in characters (names of fields only), so a slot that is far bigger than it should be shows what fills it */
 add('CLOUD COPY',cgReportLine); /* v1.78: only whether a copy exists and when it was last uploaded; never a code */
 add('STATS UPLOAD',sqReportLine); /* v2.16: counts only (n of m sent), never a key or id */
 add('SCREEN NOW',rpScreen);
 add('GAME MODE',()=>G&&G.mode?G.mode:'NONE');
 add('LEAGUE',()=>{if(!S)return'NONE LOADED';const f=S.std?'STANDARD '+(S.std.shape?S.std.shape.n:8)+'-TEAM'+(S.std.shape?' ('+S.std.shape.k+')':''):S.lg?((S.lg.fmt||'NFL')==='COL'?'COLLEGE':'NFL'):'NONE (CLASSIC FRANCHISE)';return f+', SEASON '+S.season+', WEEK '+((+S.week||0)+1)+', PHASE '+S.phase});
 if(!ERRS.length)L.push('ERRORS: NONE');else ERRS.forEach((e,i)=>L.push('ERROR '+(i+1)+': '+e));
 try{L.push('KEY SETTINGS: '+crumbSettings());L.push(tapLine());crumbLines().forEach(x=>L.push(x))}catch(e){L.push('LAST EVENTS: (UNAVAILABLE)')}   /* v4.62 (#142): crash breadcrumbs (crumb.js) */
 try{pcsReport().forEach(x=>L.push(x))}catch(e){L.push('PLAY CALLS: (UNAVAILABLE)')}
 try{usgReport().forEach(x=>L.push(x))}catch(e){L.push('USAGE: (UNAVAILABLE)')}   /* v3.50: usage, errors, device (pda.js) */   /* v3.48: play-call stats since the last report sent (pda.js) */
 /* v2.96: the online room, after every existing line (device key pixelPigskin.onlog; see ol.js). The whole report stays under 20000 characters: the log is cut from its oldest end. */
 try{const ob=typeof olgReport==='function'?olgReport():null;
  if(!ob)L.push('ONLINE ROOM: NONE');
  else{L.push(ob.head);const base=L.join('\n').length+'\nONLINE LOG:'.length+1;let ln=ob.lines.slice();
   while(ln.length>1&&base+ln.join('\n').length+ln.length>RP_REPMAX)ln.shift();
   L.push('ONLINE LOG: '+(ln.length<ob.lines.length?'(OLDEST '+(ob.lines.length-ln.length)+' LEFT OUT)':''));ln.forEach(x=>L.push(x))}
 }catch(e){L.push('ONLINE ROOM: (UNAVAILABLE)')}
 return L.join('\n')}
/* ----- panel (an overlay like the backup panels; it does not touch the game) ----- */
const RP={msg:''};
function rpPanel(){let e=$('rp');
 if(!e){e=scrOvMake('rp');   /* v4.89 (#205) */
  e.addEventListener('input',()=>rpRebuild());
  for(const ev of['keydown','keyup'])e.addEventListener(ev,x=>x.stopPropagation()); /* typing must never reach the game's key controls */
  e.innerHTML=`<h1 class="mh">SEND REPORT</h1>
  <div class="rpg">
   <div class="rpc"><div class="sm">${sc(`WHAT HAPPENED?`)}</div>
    <textarea id="rpin" maxlength="300" rows="5" placeholder="TYPE HERE" autocomplete="off" autocapitalize="sentences"></textarea>
    <div class="sm" id="rpn">${sc(`0 / 300`)}</div>
    <div class="row"><button class="btn" data-rp="send" id="rpsd">SEND</button><button class="btn alt rpfb" data-rp="copy" hidden>COPY REPORT</button><button class="btn alt rpfb" data-rp="share" id="rpsh" hidden>SHARE</button><button class="btn alt" data-rp="close">CLOSE</button></div>
    <div class="sm" id="rpm"></div>
    <div class="sm">${sc(`SENT WITH YOUR GOOGLE E-MAIL SO THE ADMIN KNOWS WHO SENT IT.`)}</div>
    <div class="sm">${sc(`SEND NEEDS A GOOGLE SIGN-IN. NOTHING GOES ANYWHERE ELSE.`)}</div></div>
   <div class="rpc"><div class="sm">${sc(`THE REPORT`)}</div><textarea id="rpout" readonly rows="22"></textarea></div>
  </div>`}
 return e}
function rpRebuild(){try{const i=$('rpin'),o=$('rpout');if(!i||!o)return;o.value=buildReport(i.value);const n=$('rpn');if(n)n.textContent=i.value.length+' / 300'}catch(e){quiet('rp:rpRebuild',e)}}
function rpOpen(){try{usgScr('report')}catch(e){quiet('rp:rpOpen',e)}try{const e=rpPanel();try{if($('app').lastElementChild!==e)$('app').appendChild(e)}catch(x){quiet('rp:rpOpen',x)} /* v2.96: always on top of any panel that was opened after it (the in-game SETTINGS panel) */
 rpFb(false);$('rpm').textContent='';rpRebuild();scrOvShow('rp')}catch(x){quiet('rp:rpOpen',x)}}
function rpClose(){try{scrOvHide('rp')}catch(x){quiet('rp:rpClose',x)}}
const rpSay=t=>{const m=$('rpm');if(m)m.textContent=sc(t)};
/* v3.60 (leftover buttons): only SEND; COPY / SHARE appear only after sending failed */
function rpFb(on){try{document.querySelectorAll('#rp .rpfb').forEach(b=>{b.hidden=!on||(b.id==='rpsh'&&!navigator.share)})}catch(e){quiet('rp:rpFb',e)}}
const rpFail=t=>{rpSay(t);rpFb(true)};
async function rpCopy(){
 try{rpRebuild();const o=$('rpout'),t=o.value,b=document.querySelector('#rp [data-rp=copy]');
  const ok=()=>{rpSay('COPIED');if(b){b.textContent='COPIED';setTimeout(()=>{b.textContent='COPY REPORT'},2000)}};
  try{if(navigator.clipboard&&navigator.clipboard.writeText){await navigator.clipboard.writeText(t);ok();return}}catch(e){quiet('rp:rpCopy',e)}
  o.focus();o.select();try{o.setSelectionRange(0,t.length)}catch(e){quiet('rp:rpCopy',e)}
  let done=false;try{done=document.execCommand&&document.execCommand('copy')}catch(e){quiet('rp:rpCopy',e)}
  if(done)ok();else rpSay('Copy was blocked. The report is selected: press and hold, then copy.')
 }catch(e){quiet('rp:rpCopy',e)}}
async function rpShare(){try{rpRebuild();await navigator.share({title:'Pixel Pigskin problem report',text:$('rpout').value});rpSay('SHARED')}catch(e){if(!e||e.name!=='AbortError')rpSay('Sharing failed. Use COPY REPORT.')}}
/* v2.95: SEND TO ADMIN (was SEND TO ME, which saved the report under users/{uid}/reports/). One tap writes the report text to the top-level collection adminReports/{id} = {txt, t, v, by, from} (create only; the rules are in firestore.rules.admin-reports-candidate,
   which only the admin may read). from = the signed-in Google e-mail (verified), so the admin knows who sent it. The text is the same one COPY REPORT copies (no team, league or player names, no saves, no uid or e-mail inside it). The same words are not sent twice. A phone that is not signed in with Google, offline, or refused by the rules says so and leaves COPY REPORT. */
const RP_MAXTXT=20000;
function rpDocId(){let r='';for(let i=0;i<5;i++)r+=Math.floor(Math.random()*36).toString(36);return'r'+Date.now().toString(36)+r}
async function rpSend(){
 const b=$('rpsd');if(!b||RP.busy)return;
 try{rpRebuild();const inp=$('rpin').value,txt=$('rpout').value.slice(0,RP_MAXTXT);
  if(RP.sentIn!==undefined&&RP.sentIn===inp){rpSay('This report was already sent. Change the words to send another.');return}
  if(navigator.onLine===false){rpFail("Couldn't send (no connection). Copy it and send it to the owner yourself.");return}
  RP.busy=true;b.disabled=true;rpSay('SENDING...');
  const c=await lnConn();
  if(!c.google||!c.email){rpFail("Couldn't send: send needs a Google sign-in (SETTINGS, device). Copy it and send it to the owner yourself.");return}
  {const p='adminReports/'+rpDocId();await ttlSet(d=>c.ad.set(p,d),{txt,t:Date.now(),v:chV(),by:pbBy(),from:String(c.email).slice(0,120)},TTL_DAYS.rep)}   /* v4.10: expires in 90 days (da.js) */
  RP.sentIn=inp;repReset();rpSay('Sent to the admin.');b.textContent='SENT';setTimeout(()=>{b.textContent='SEND'},2500)
 }catch(e){let k='';try{k=lnKind(e)}catch(x){quiet('rp:rpSend',x)}
  rpFail("Couldn't send. Copy it and send it to the owner yourself.")}
 finally{RP.busy=false;if(b)b.disabled=false}}
document.addEventListener('input',e=>{try{if(e.target&&e.target.id==='rpin'&&RP.sentIn!==undefined&&RP.sentIn!==e.target.value)RP.sentIn=undefined}catch(x){quiet('rp:on input',x)}});
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-rp]');if(!b)return;const a=b.dataset.rp;
 if(a==='open')rpOpen();else if(a==='close')rpClose();else if(a==='copy')rpCopy();else if(a==='share')rpShare();else if(a==='send')rpSend()}catch(x){quiet('rp:on click',x)}});
