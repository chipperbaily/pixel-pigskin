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
function buildReport(text,kind){
 const L=[],add=(k,f)=>{let v;try{v=f()}catch(e){v='(UNAVAILABLE)'}L.push(k+': '+v)},yn=x=>x?'YES':'NO',p2=n=>String(n).padStart(2,'0');
 const t=rpScrub(String(text==null?'':text).replace(/\s+/g,' ').trim()).slice(0,300);
 L.push('PIXEL PIGSKIN PROBLEM REPORT');
 L.push('WHAT HAPPENED: '+(t||'(NOTHING WRITTEN)'));
 if(kind)L.push('ABOUT: '+kind);   /* v6.10 (#617): which of the five he picked; only in a report he writes himself */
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
/* ----- v6.10 (#617, clean-11 no. 43) THE PAGE, by Art's approved pictures: five kinds, each with its own question, one box of 300 letters, SEND; SEE IT ALL = the whole technical text, to read and to COPY; the thank-you page.
   RP = {pg 'form' | 'all' | 'sent', k the kind, busy, sentIn}. #rpout holds the text that is sent (off the screen; SEE IT ALL draws its lines). ----- */
const RP={pg:'form',k:'',txt:''};
const RP_K=[['froze','It froze','What were you doing when it froze?','<path d="M17 5v24M6.600 11l20.800 12M27.400 11L6.600 23"/>'],
 ['play','A play was off','What happened, and what should have happened?','<path d="M7 20l8 8M15 20l-8 8M9 15C10 8 17 7 23 9M20 4l5 5-6 4"/><circle cx="26" cy="24" r="4.500"/>'],
 ['look','It looks wrong','What looks wrong, and on which page?','<path d="M3 17C9 8 25 8 31 17C25 26 9 26 3 17Z"/><circle cx="17" cy="17" r="4"/>'],
 ['net',"Can't connect",'What were you trying to open or join?','<path d="M5 15C12 8 22 8 29 15M10 21C14 17 20 17 24 21M28 5L7 29"/><circle cx="17" cy="26" r="1.500"/>'],
 ['idea','I have an idea','What would make the game better?','<path d="M12 23C6 18 8 6 17 6S28 18 22 23ZM13 28H21"/>']];
const rpKind=()=>RP_K.find(k=>k[0]===RP.k)||RP_K[2],rpGm=()=>{try{return!!GMD}catch(e){return false}};
const rpIn=()=>{try{return!!acEmail()||!acOk()}catch(e){return true}};   /* signed in, or a copy of the game where nobody can: then SEND says why */
const rpHead=()=>`<header class="rkh"><button type="button" class="kbt rkbk" data-rp="back"><i aria-hidden="true"></i>BACK</button><h1>SEND REPORT</h1><span></span>${rpGm()?'':'<button type="button" class="kbt y" data-rp="home">HOME</button>'}</header>`;
const rpFbs=on=>`<button type="button" class="stb rpfb" data-rp="copy"${on?'':' hidden'}>COPY</button><button type="button" class="stb rpfb" data-rp="share" id="rpsh"${on&&navigator.share?'':' hidden'}>SHARE</button>`;
function rpForm(){const k=rpKind();return rpHead()+`<div class="rpk" role="group" aria-label="What is it about?">${RP_K.map(x=>`<button type="button" class="${x===k?'on':''}" data-rp="k:${x[0]}" aria-pressed="${x===k}"><svg width="34" height="34" viewBox="0 0 34 34" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${x[3]}</svg><b>${x[1]}</b></button>`).join('')}</div>
 <label class="rpq"><b id="rpqq">${k[2]}</b><textarea id="rpin" maxlength="300" placeholder="A few words are enough" autocomplete="off" autocapitalize="sentences">${hmEsc(RP.txt)}</textarea><small id="rpn"></small></label>
 <footer class="rpf"><p><span id="rpm" role="status"></span><span id="rps">Sent with your Google e-mail, the game's version, your device and your last plays.</span> <button type="button" class="rpl" data-rp="all">See it all</button></p>${rpFbs(false)}<button type="button" class="stgo" data-rp="send" id="rpsd">${rpIn()?'SEND':'SIGN IN AND SEND'}</button></footer>`}
/* a line 'KEY: value' of the report as a row; the rest as it is */
function rpAll(){return rpHead()+`<div class="rpa" tabindex="0" role="region" aria-label="Everything in the report">${$('rpout').value.split('\n').map(l=>{const m=/^([A-Z0-9][A-Z0-9 ,/()-]{1,40}): (.*)$/.exec(l);return m?`<div><span>${sc(hmEsc(m[1]))}</span><b>${hmEsc(m[2])}</b></div>`:`<div><b class="w">${hmEsc(l)}</b></div>`}).join('')}</div>
 <footer class="rpf"><p><span id="rpm" role="status"></span></p><button type="button" class="stb" data-rp="copy">COPY</button><button type="button" class="stgo w" data-rp="form">BACK TO MY REPORT</button></footer>`}
const rpSent=()=>rpHead()+`<div class="rpt"><h2>THANK YOU!</h2><p id="rpm" role="status">Your report was sent.</p><button type="button" class="stgo" data-rp="close">BACK TO THE GAME</button></div>`;
function rpDraw(sel){const e=scrOvMake('rp');if(!$('rpout'))e.innerHTML='<div class="rkpg rppg"></div><textarea id="rpout" readonly tabindex="-1" aria-hidden="true"></textarea>';
 if(RP.pg==='all')rpRebuild();const g=e.querySelector('.rppg');g.className='rkpg rppg '+RP.pg;g.innerHTML=(RP.pg==='all'?rpAll:RP.pg==='sent'?rpSent:rpForm)();e.scrollTop=0;if(RP.pg==='form')rpRebuild();rpKb();const f=sel&&e.querySelector(sel);if(f)try{f.focus({preventScroll:true})}catch(x){/*fine: focus*/}}
function rpRebuild(){try{const i=$('rpin'),o=$('rpout');if(!o)return;if(i)RP.txt=i.value;o.value=buildReport(RP.txt,rpKind()[1].toUpperCase());const n=$('rpn'),q=RP.txt.length;if(n)n.textContent=q>=240?q+' / 300':'';try{sessionStorage.setItem('pixelPigskin.rpd',JSON.stringify([RP.k,RP.txt]))}catch(e){/*fine: storage*/}}catch(e){quiet('rp:rpRebuild',e)}}
/* the phone's keyboard: the question, the box and SEND stay above it (h = the height that is left; tests pass it) */
function rpKb(h){try{const e=$('rp'),g=e&&e.querySelector('.rppg');if(!g)return;const v=window.visualViewport,H=h||(v?v.height:innerHeight),on=RP.pg==='form'&&document.activeElement===$('rpin')&&H<innerHeight*.8&&H<420;g.classList.toggle('kb',on);g.style.height=on?Math.round(H)+'px':'';if(on)e.scrollTop=0}catch(x){quiet('rp:rpKb',x)}}
try{if(window.visualViewport)visualViewport.addEventListener('resize',()=>{if($('rp')&&scrOvOn('rp'))rpKb()})}catch(e){quiet('rp:start',e)}
document.addEventListener('focusout',e=>{if(e.target&&e.target.id==='rpin')rpKb()});
function rpOpen(){try{usgScr('report')}catch(e){quiet('rp:rpOpen',e)}try{const was=$('rp'),e=scrOvMake('rp');
 if(!was){e.addEventListener('input',()=>rpRebuild());for(const ev of['keydown','keyup'])e.addEventListener(ev,x=>{if(ev==='keydown'&&x.key==='Escape'){x.preventDefault();rpBack()}x.stopPropagation()})}   /* typing must never reach the game's key controls */
 try{if($('app').lastElementChild!==e)$('app').appendChild(e)}catch(x){quiet('rp:rpOpen',x)} /* v2.96: always on top of any panel that was opened after it (the in-game SETTINGS panel) */
 if(RP.pg==='sent'){RP.txt='';RP.sentIn=undefined}RP.pg='form';
 if(!RP.k){RP.k=G?'play':'look';try{const d=JSON.parse(sessionStorage.getItem('pixelPigskin.rpd')||'null');if(d&&d[1]&&RP_K.some(k=>k[0]===d[0])){RP.k=d[0];RP.txt=String(d[1]).slice(0,300)}}catch(x){/*fine: storage*/}}   /* the words are still there after a sign-in that reloads the page */
 rpDraw();scrOvShow('rp');acWarmSoon()}catch(x){quiet('rp:rpOpen',x)}}
function rpClose(){try{scrOvHide('rp')}catch(x){quiet('rp:rpClose',x)}}
function rpBack(){if(RP.pg==='all'){RP.pg='form';rpDraw('[data-rp=all]')}else rpClose()}
const rpSay=t=>{const m=$('rpm');if(!m)return;m.textContent=t?sc(t):'';const s=$('rps');if(s)s.hidden=!!t};
/* v3.60 (leftover buttons): COPY / SHARE on the form appear only after sending failed */
function rpFb(on){try{document.querySelectorAll('#rp .rpfb').forEach(b=>{b.hidden=!on||(b.id==='rpsh'&&!navigator.share)})}catch(e){quiet('rp:rpFb',e)}}
const rpFail=t=>{rpSay(t);rpFb(true)};
async function rpCopy(){
 try{rpRebuild();const o=$('rpout'),t=o.value,b=document.querySelector('#rp [data-rp=copy]:not([hidden])');
  const ok=()=>{rpSay('COPIED');if(b){b.textContent='COPIED';setTimeout(()=>{b.textContent='COPY'},2000)}};
  try{if(navigator.clipboard&&navigator.clipboard.writeText){await navigator.clipboard.writeText(t);ok();return}}catch(e){quiet('rp:rpCopy',e)}
  o.focus();o.select();try{o.setSelectionRange(0,t.length)}catch(e){quiet('rp:rpCopy',e)}
  let done=false;try{done=document.execCommand&&document.execCommand('copy')}catch(e){quiet('rp:rpCopy',e)}
  if(done)ok();else rpSay('Copy was blocked. SEE IT ALL shows the report: press and hold to select it.')
 }catch(e){quiet('rp:rpCopy',e)}}
async function rpShare(){try{rpRebuild();await navigator.share({title:'Pixel Pigskin problem report',text:$('rpout').value});rpSay('SHARED')}catch(e){if(!e||e.name!=='AbortError')rpSay('Sharing failed. Use COPY.')}}
/* v2.95: SEND TO ADMIN (was SEND TO ME, which saved the report under users/{uid}/reports/). One tap writes the report text to the top-level collection adminReports/{id} = {txt, t, v, by, from} (create only; the rules are in firestore.rules.admin-reports-candidate,
   which only the admin may read). from = the signed-in Google e-mail (verified), so the admin knows who sent it. The text is the same one COPY REPORT copies (no team, league or player names, no saves, no uid or e-mail inside it). The same words are not sent twice. A phone that is not signed in with Google, offline, or refused by the rules says so and leaves COPY REPORT. */
const RP_MAXTXT=20000;
function rpDocId(){let r='';for(let i=0;i<5;i++)r+=Math.floor(Math.random()*36).toString(36);return'r'+Date.now().toString(36)+r}
async function rpSend(){
 const b=$('rpsd');if(!b||RP.busy)return;const lab=b.textContent;
 try{rpRebuild();const inp=RP.k+'|'+RP.txt,txt=$('rpout').value.slice(0,RP_MAXTXT);
  if(RP.sentIn!==undefined&&RP.sentIn===inp){rpSay('This report was already sent. Change the words to send another.');return}
  if(navigator.onLine===false){rpFail("Couldn't send (no connection). Copy it and send it to the owner yourself.");return}
  if(!RP.txt.trim()&&RP.k!=='froze'){rpSay('Type a few words first.');$('rpin').focus();return}
  if(!rpIn()){const q=acSignIn(b);if(!q)return;RP.busy=true;b.disabled=true;rpSay('SIGNING IN...');await q;RP.busy=false;b.disabled=false;b.textContent=rpIn()?'SEND':lab;if(!acEmail()){rpSay(ACC.msg||'Not signed in, so nothing was sent.');rpFb(true);return}}   /* the sign-in window opens in the tap itself */
  RP.busy=true;b.disabled=true;rpSay('SENDING...');
  const c=await lnConn();
  if(!c.google||!c.email){rpFail("Couldn't send: it needs a Google sign-in. Copy it and send it to the owner yourself.");return}
  {const p='adminReports/'+rpDocId();await ttlSet(d=>c.ad.set(p,d),{txt,t:Date.now(),v:chV(),by:pbBy(),from:String(c.email).slice(0,120)},TTL_DAYS.rep)}   /* v4.10: expires in 90 days (da.js) */
  RP.sentIn=inp;repReset();try{sessionStorage.removeItem('pixelPigskin.rpd')}catch(e){/*fine: storage*/}if(scrOvOn('rp')){RP.pg='sent';rpDraw('.stgo')}
 }catch(e){let k='';try{k=lnKind(e)}catch(x){quiet('rp:rpSend',x)}
  rpFail("Couldn't send. Copy it and send it to the owner yourself.")}
 finally{RP.busy=false;if(b)b.disabled=false}}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-rp]');if(!b)return;const a=b.dataset.rp;
 if(a==='open')rpOpen();else if(a==='close')rpClose();else if(a==='back')rpBack();else if(a==='home'){rpClose();openHome()}else if(a==='all'||a==='form'){RP.pg=a;rpDraw(a==='all'?'.rpa':'#rpsd')}else if(a.startsWith('k:')){RP.k=a.slice(2);rpDraw(`[data-rp="${a}"]`)}
 else if(a==='copy')rpCopy();else if(a==='share')rpShare();else if(a==='send')rpSend()}catch(x){quiet('rp:on click',x)}});
