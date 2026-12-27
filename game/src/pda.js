/* ----- v3.48 PLAY DATA (src/pda.js): auto-sent play data, the after-game rating, play-call stats for the balance report.
   PART 1 AUTO-SENT PLAY DATA. SETTINGS > GAME: HELP IMPROVE THE GAME: SHARE PLAY DATA (device key pixelPigskin.pdshare, default ON; '0' = off). Shown only to a signed-in phone.
     The real control is the admin's document config/recs = {on: bool, every: int 1-20}, read once when a game starts (pdaStart); the last value read is cached
     (pixelPigskin.pdcfg). A failed read uses the cache, or OFF when there is none; a missing document is OFF. A game is collected when the setting is on, the phone is signed in,
     config.on is true and this is the Nth finished game since the last collected one (N = every; counter pixelPigskin.pdn, per phone). Online games: never.
     Collected = the game's replay (rec.js records every game not online in the replay format, rpf.js; v5.33 #304, before that the old REC format) is sent. At the end it waits
     on the final screen until the rating is given, skipped, or the player leaves the final screen (pdaFlush), then goes as ONE gameRecs doc (the same 8 fields; z = the gzipped
     replay, fmt 'pp-replay'; the rating is R.rate inside z).
     A send that fails is kept in a queue of at most 2 (pixelPigskin.pdq, the oldest dropped) and retried when the hub opens and the phone is online; a sent one is deleted.
     The first time a game is collected on this phone the final screen says what is sent, once (pixelPigskin.pdnote).
   PART 2 THE AFTER-GAME RATING: every finished hand-played game (league, quick, defense only) asks HOW DID THAT GAME FEEL? TOO EASY / ABOUT RIGHT / TOO HARD, SKIP,
     DON'T SHOW AGAIN (pixelPigskin.rateask = '0': a RATE THIS GAME chip instead; SETTINGS > GAME: ASK ME TO RATE GAMES brings it back). rate: 1 easy, 2 right, 3 hard, 0 not rated.
   PART 3 PLAY-CALL STATS (pixelPigskin.pcs, small totals since the last report sent): my calls, the defenses I faced, the suggested-play rate, the ratings. In the SEND REPORT text; reset after a report is sent. ----- */
const PDA_K={on:'pixelPigskin.pdshare',cfg:'pixelPigskin.pdcfg',n:'pixelPigskin.pdn',q:'pixelPigskin.pdq',note:'pixelPigskin.pdnote',ask:'pixelPigskin.rateask',pcs:'pixelPigskin.pcs'};
const PDA={want:false,auto:false,g:null,n:0,pending:null,line:'',busy:false,qmax:2,cfgP:null,rated:null};
const pdaOn=()=>sgv('pdshare',1)!==0;   /* v4.46: set.js */
const pdaSigned=()=>{try{return!!acHint()}catch(e){return false}};
const pdaOnline=()=>{try{return!!(OL.on||(G&&G.online))}catch(e){return false}};
const pdaRep=v=>Number.isInteger(v)&&v>=1&&v<=20?v:1;   /* v3.50: a missing or bad rep counts as 1 */
function pdaCfgCached(){try{const c=JSON.parse(lsGet(PDA_K.cfg)||'null');if(c&&typeof c.on==='boolean')return{on:c.on,every:Math.max(1,Math.min(20,c.every|0||1)),rep:pdaRep(c.rep),part:c.part===true}}catch(e){quiet('pda:pdaCfgCached',e)}return{on:false,every:1,rep:1,part:false}}
async function pdaCfgRead(){try{const c=await lnConn();if(!c||!c.google||!c.email)return null;const g=await c.ad.get('config/recs');
  const d=g&&g.exists&&g.data?g.data:null,v=d&&d.on===true&&Number.isInteger(d.every)&&d.every>=1&&d.every<=20?{on:true,every:d.every,rep:pdaRep(d.rep)}:{on:false,every:d&&Number.isInteger(d.every)?Math.max(1,Math.min(20,d.every)):1,rep:pdaRep(d&&d.rep)};
  v.part=!!(d&&d.part===true);   /* v4.34: config/recs.part (bool, optional, missing = off): a game left after a full quarter sends what it has (#85) */
  lsSet(PDA_K.cfg,JSON.stringify(v));return v}catch(e){return pdaCfgCached()}}
/* a game starts: decide (asynchronously) whether this game is collected (it is recorded anyway, rec.js) */
function pdaStart(){try{pdaPartSend();pdaFlushAll();PDA.want=false;PDA.auto=false;PDA.g=G;PDA.rated=null;PDA.part=false;PDA.gid='p'+Date.now().toString(36);
 if(!G||pdaOnline()||!pdaOn()||!pdaSigned())return;
 const g=G,n=(+lsGet(PDA_K.n)||0)+1;PDA.n=n;
 PDA.cfgP=pdaCfgRead().then(c=>{if(PDA.g!==g||G!==g||!c)return;PDA.want=!!c.on&&n>=c.every;PDA.part=PDA.want&&c.part===true;
  if(PDA.want)PDA.auto=true}).catch(()=>{})}catch(e){quiet('pda:pdaStart',e)}}
/* a game ended (after recGameEnd): count it; keep the collected recording for the final screen */
function pdaEnd(){try{usgFinish()}catch(e){quiet('pda:pdaEnd',e)}try{pdaPartDrop(PDA.gid)}catch(e){quiet('pda:pdaEnd',e)}try{if(!G||PDA.g!==G||pdaOnline())return;
 if(pdaOn()&&pdaSigned())lsSet(PDA_K.n,String(PDA.want?0:PDA.n));
 lsSet(RPN_K,String((+lsGet(RPN_K)||0)+1));PDA.repDue=repDueNow();PDA.rline='';   /* v3.50: one more finished game toward the next report */
 if(PDA.want&&RPR.last&&RPR.last.plays&&RPR.last.plays.length){PDA.pending=RPR.last;PDA.line=''}}catch(e){quiet('pda:pdaEnd',e)}}
/* the doc (the same keys SEND THIS GAME writes, rpu.js); from and t are set when it is sent */
async function pdaDoc(R){const txt=JSON.stringify(R),z=await recGz(txt);if(z.length>REC_ZMAX)return null;
 return{z,v:chV(),mode:recDocMode(R),snaps:Math.min(1000,(R.plays||[]).length),flags:Math.min(1000,(R.flags||[]).length),kb:Math.max(1,Math.min(20000,Math.round(txt.length/1024)))}}
const pdaQ=()=>{try{const a=JSON.parse(lsGet(PDA_K.q)||'[]');return Array.isArray(a)?a:[]}catch(e){return[]}};
function pdaQSet(a){while(a.length>PDA.qmax)a.shift();if(!a.length){try{localStorage.removeItem(PDA_K.q)}catch(e){/*fine: storage*/}return}if(!lsSet(PDA_K.q,JSON.stringify(a))&&a.length>1){a.shift();lsSet(PDA_K.q,JSON.stringify(a))}}
async function pdaPut(c,d){const p='gameRecs/'+recDocId();await ttlSet(x=>c.ad.set(p,x),Object.assign({},d,{t:Date.now(),from:String(c.email).slice(0,120)}),TTL_DAYS.rec)}   /* v4.10: expires in 90 days (da.js) */
/* send the waiting recording (the rating is in it by now) */
async function pdaFlush(){const R=PDA.pending;if(!R||PDA.busy)return;PDA.pending=null;PDA.busy=true;
 try{if(typeof CompressionStream!=='function')return;if(PDA.rated!=null)R.rate=PDA.rated;else if(R.rate==null)R.rate=0;
  const d=await pdaDoc(R);if(!d)return;let c=null;
  try{c=await lnConn()}catch(e){c=null}
  if(c&&(!c.google||!c.email))return;   /* signed out: nothing is sent, nothing kept */
  try{if(!c)throw{cgKind:'net'};await pdaPut(c,d);pdaLine('PLAY DATA SENT ('+Math.max(1,Math.round(d.z.length/1024))+' KB)')}
  catch(e){const q=pdaQ();q.push(d);pdaQSet(q);pdaLine('Play data will be sent when online')}
 }catch(e){quiet('pda:pdaFlush',e)}finally{PDA.busy=false}}
async function pdaRetry(){try{if(!G&&typeof pdaPartSend==='function')pdaPartSend()}catch(e){quiet('pda:pdaRetry',e)}try{const now=Date.now();if(!PDA.hubT||now-PDA.hubT>60000){PDA.hubT=now;repRetryHub()}}catch(e){quiet('pda:pdaRetry',e)}try{if(PDA.busy||!pdaQ().length||navigator.onLine===false||!pdaSigned())return 0;PDA.busy=true;
 const c=await lnConn();if(!c||!c.google||!c.email)return 0;let n=0;
 for(;;){const q=pdaQ();if(!q.length)break;await pdaPut(c,q[0]);const r=pdaQ();r.shift();pdaQSet(r);n++}
 return n}catch(e){return 0}finally{PDA.busy=false}}
function pdaLine(t){PDA.line=t;try{const e=document.getElementById('pdl');if(e)e.textContent=t}catch(e){quiet('pda:pdaLine',e)}}
/* ----- PART 2: the rating ----- */
const rtAsk=()=>sgv('rateask',1)!==0;
const RT_N=['NOT RATED','TOO EASY','ABOUT RIGHT','TOO HARD'];
function rtBtns(){return[1,2,3].map(v=>`<button class="btn xs alt" data-rt="${v}">${RT_N[v]}</button>`).join('')}
/* the final screen's extra lines: the one-time notice, the PLAY DATA line, the rating (pop-up or chip) */
function pdaPost(){try{const post=$('post');if(!post||!G||pdaOnline())return;let h='';
 pcsGame();
 if((PDA.pending||PDA.repDue)&&!lsGet(PDA_K.note)){h+=`<p class="sm pdn">${sc('PLAY DATA (PLAYS, PLAYER POSITIONS AND RESULTS) AND A SHORT BALANCE REPORT ARE SENT TO HELP BALANCE THE GAME. NO AUDIO OR VIDEO. TURN OFF IN SETTINGS.')} ${'More: <a class="pvl" href="privacy.html" target="_blank" rel="noopener">Privacy</a>.'}</p>`;lsSet(PDA_K.note,'1')}
 if(PDA.pending)h+=`<p class="sm" id="pdl">${PDA.line||''}</p>`;
 if(PDA.repDue)h+=`<p class="sm" id="pdr">${PDA.rline||''}</p>`;
 h+=rtAsk()?`<div class="rtp" id="rtp" role="dialog" aria-label="Rate this game"><b>HOW DID THAT GAME FEEL?</b><div class="row">${rtBtns()}</div><div class="row"><button class="btn xs alt" data-rt="skip">SKIP</button><button class="btn xs alt" data-rt="never">DON'T SHOW AGAIN</button></div></div>`
  :`<div class="rtp rtc" id="rtp"><button class="btn xs alt" data-rt="chip">RATE THIS GAME</button></div>`;
 const d=document.createElement('div');d.className='pdp';d.innerHTML=h;post.appendChild(d)}catch(e){quiet('pda:pdaPost',e)}}
/* v5.33: was rtSet, a name rt.js (v5.21, MY RANKED TEAM) also uses: its later definition won, so since v5.21 a rating went to the ranked team's save (reset to defaults) and never into play data */
function pdaRateSet(v){PDA.rated=v;try{pcsRate(v)}catch(e){quiet('pda:pdaRateSet',e)}try{if(RPR.last)RPR.last.rate=v}catch(e){quiet('pda:pdaRateSet',e)}if(PDA.pending)PDA.pending.rate=v}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-rt]');if(!b)return;const a=b.dataset.rt,box=$('rtp');
 if(a==='chip'){if(box)box.innerHTML=`<b>HOW DID THAT GAME FEEL?</b><div class="row">${rtBtns()}</div>`;return}
 if(a==='never'){ssv('rateask',0);if(box)box.innerHTML=`<button class="btn xs alt" data-rt="chip">RATE THIS GAME</button>`,box.classList.add('rtc');pdaFlushAll();return}
 if(a==='skip'){if(box)box.remove();pdaFlushAll();return}
 const v=+a;if(v>=1&&v<=3){pdaRateSet(v);if(box){box.style.minHeight=box.offsetHeight+'px';box.style.display='flex';box.style.alignItems='center';box.style.justifyContent='center'}   /* v4.53 (#126 7): the box keeps its height, so nothing on the final screen moves under the next tap */
 if(box)box.innerHTML=`<span class="sm">${sc('THANKS: '+RT_N[v])}</span>`;pdaFlushAll()}}catch(x){quiet('pda:on click',x)}});
/* leaving the final screen sends a waiting recording */
document.addEventListener('click',e=>{try{if(!PDA.pending&&!PDA.repDue)return;const b=e.target.closest&&e.target.closest('#post button');if(b&&!b.dataset.rt&&!b.dataset.aws&&!b.dataset.hl&&b.id!=='bRpuSend'&&b.id!=='bRpuSave'&&b.id!=='bBox')pdaFlushAll()}catch(x){quiet('pda:on click',x)}},true);
document.addEventListener('visibilitychange',()=>{try{if(document.visibilityState==='hidden'){pdaFlushAll();pdaPartSave()}}catch(e){quiet('pda:on visibilitychange',e)}});
try{addEventListener('pagehide',()=>{try{pdaPartSave()}catch(e){quiet('pda:on pagehide',e)}})}catch(e){quiet('pda:start',e)}
/* ----- v4.34 (#85) PLAY DATA FROM UNFINISHED GAMES. Only when the admin's config/recs.part is true (read at game start, like on / every) and this game is collected.
   A game counts once its first quarter is over (it is in Q2 or later). Its recording so far is kept on the phone (pixelPigskin.pdpart, the gzipped doc, as the queue keeps it)
   at every quarter end and whenever the app goes to the background or closes, so a phone that kills the app does not lose it. It is SENT (done: false, part: quarters played)
   when the game is left (LEAVE / ABANDON / SAVE AND EXIT), or, if the app was closed, when the next game starts or the hub opens. A game that is finished clears it and sends
   the whole recording as before, so one game never makes two documents. A partial game also counts toward the automatic report (rep), like a finished one. ----- */
PDA_K.part='pixelPigskin.pdpart';
function pdaPartRec(){try{if(!PDA.part||!G||PDA.g!==G||pdaOnline()||G.mode==='over')return null;const q=recQ();if(q<2)return null;const R=recSoFar();if(!R||!R.plays.length)return null;
 return Object.assign(R,{done:false,part:Math.min(4,q-1),rate:0,final:[G.me,G.op]})}catch(e){return null}}
async function pdaPartSave(R){try{R=R||pdaPartRec();if(!R||typeof CompressionStream!=='function')return false;const gid=PDA.gid,d=await pdaDoc(R);if(!d)return false;
 return lsSet(PDA_K.part,JSON.stringify({gid,q:R.part,d}))}catch(e){return false}}
function pdaPartDrop(gid){try{const o=JSON.parse(lsGet(PDA_K.part)||'null');if(o&&(!gid||o.gid===gid))localStorage.removeItem(PDA_K.part)}catch(e){/*fine: storage*/}}
/* send a kept partial game (not the one being played): it goes through the queue (pdq), so a phone offline now sends it later */
function pdaPartSend(){try{const o=JSON.parse(lsGet(PDA_K.part)||'null');if(!o||!o.d)return false;if(G&&o.gid===PDA.gid&&PDA.g===G&&G.mode!=='over')return false;
 localStorage.removeItem(PDA_K.part);if(!pdaOn()||!pdaSigned())return false;
 const q=pdaQ();q.push(o.d);pdaQSet(q);lsSet(PDA_K.n,'0');lsSet(RPN_K,String((+lsGet(RPN_K)||0)+1));
 const due=repDueNow();setTimeout(()=>{pdaRetry().then(()=>{if(due)repSend()}).catch(()=>{})},0);return true}catch(e){return false}}
/* LEAVE GAME / ABANDON / SAVE AND EXIT (ex.js xpLeave, before the recorder is dropped) */
function pdaPartLeave(){try{const R=pdaPartRec();if(!R)return;const gid=PDA.gid;pdaPartSave(R).then(ok=>{if(!ok)return;PDA.gid='x';try{const o=JSON.parse(lsGet(PDA_K.part)||'null');if(o&&o.gid===gid)pdaPartSend()}catch(e){quiet('pda:pdaPartLeave',e)}}).catch(()=>{})}catch(e){quiet('pda:pdaPartLeave',e)}}
/* a quarter just ended (rec.js: the first snap of a new quarter): keep what we have */
function pdaPartQ(){try{if(PDA.part)pdaPartSave()}catch(e){quiet('pda:pdaPartQ',e)}}
/* the app opens with a partial game kept from a closed app: send it (no game is being played) */
try{setTimeout(()=>{try{if(!G)pdaPartSend()}catch(e){quiet('pda:start',e)}},4000)}catch(e){quiet('pda:start',e)}
/* SETTINGS rows */
function pdaRow(){if(!pdaSigned())return'';const on=pdaOn();
 return stRow('pdaw','HELP IMPROVE THE GAME: SHARE PLAY DATA',[[0,'OFF'],[1,'ON']].map(x=>`<button class="btn xs ${(x[0]===1)===on?'sel':'alt'}" data-pda="${x[0]}" aria-pressed="${(x[0]===1)===on}">${x[1]}</button>`).join(''),'GAME DATA AND A SHORT BALANCE REPORT. SOME GAMES SEND PLAY DATA (PLAYS, PLAYER POSITIONS AND RESULTS) AND NOW AND THEN A SHORT REPORT, TO HELP BALANCE THE GAME. NO AUDIO OR VIDEO.')}
function rtRow(){const on=rtAsk();
 return stRow('rtw','ASK ME TO RATE GAMES',[[0,'OFF'],[1,'ON']].map(x=>`<button class="btn xs ${(x[0]===1)===on?'sel':'alt'}" data-rta="${x[0]}" aria-pressed="${(x[0]===1)===on}">${x[1]}</button>`).join(''),'AFTER EACH GAME: TOO EASY, ABOUT RIGHT OR TOO HARD?')}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-pda],[data-rta]');if(!b)return;
 if(b.dataset.pda!=null)ssv('pdshare',b.dataset.pda==='1'?1:0);else ssv('rateask',b.dataset.rta==='1'?1:0);
 const w=b.closest('.stw');if(w)w.querySelectorAll('button').forEach(x=>{const v=x===b;x.classList.toggle('sel',v);x.classList.toggle('alt',!v);x.setAttribute('aria-pressed',v?'true':'false')})}catch(x){quiet('pda:on click',x)}});
/* ----- PART 3: play-call stats ----- */
function pcsGet(){try{const o=JSON.parse(lsGet(PDA_K.pcs)||'null');if(o&&o.v===1)return o}catch(e){/*fine: storage*/}return{v:1,c:{},d:{},sn:0,sg:0,r:[0,0,0,0],rg:[]}}
const pcsPut=o=>lsSet(PDA_K.pcs,JSON.stringify(o));
/* at the snap (p2.js snap): what was called, and the defense that came */
function pcsSnap(type){try{if(!G||G.dfo||pdaOnline()||n3Game()||!G.play)return;
 G.play.pcs={n:String(REC_CP&&REC_CP.name||(type==='run'?'(RUN)':'(PASS)')).slice(0,24),sug:G.cs==='SUG'?1:0,d:G.def&&G.def.id||'?',dis:G.look&&G.def&&G.look.id!==G.def.id?1:0}}catch(e){quiet('pda:pcsSnap',e)}}
/* at the end of the play (endPlay, before anything moves): yards, first down, TD, INT, sack */
function pcsEnd(kind,x){try{const p=G&&G.play,q=p&&p.pcs;if(!q||q.done)return;q.done=1;const l=G.los;
 const td=kind==='td'?1:0,it=kind==='int'||kind==='pick6'?1:0,sk=kind==='sack'?1:0,gain=td?Math.round(100-l):(kind==='incomplete'||it)?0:Math.round((+x||l)-l),fd=(!it&&kind!=='incomplete'&&(td||l+gain>=G.fd))?1:0;
 const o=pcsGet(),c=o.c[q.n]||(o.c[q.n]=[0,0,0,0,0,0,0]);c[0]++;c[1]+=gain;c[2]+=fd;c[3]+=td;c[4]+=it;c[5]+=sk;c[6]+=q.sug;
 const d=o.d[q.d]||(o.d[q.d]=[0,0,0,0,0]);d[0]++;d[1]+=gain;d[2]+=sk;d[3]+=it;d[4]+=q.dis;o.sn++;o.sg+=q.sug;pcsPut(o)}catch(e){quiet('pda:pcsEnd',e)}}
/* a finished game is counted NOT RATED until it is rated */
function pcsGame(){try{if(!G||G.pcsG)return;G.pcsG=1;const o=pcsGet();o.r[0]++;pcsPut(o)}catch(e){quiet('pda:pcsGame',e)}}
function pcsRate(v){try{if(!G||!G.pcsG||G.pcsR===v)return;const o=pcsGet(),lv=(()=>{try{return DIFF()}catch(e){return 0}})(),oo=G.opp||{};
 if(G.pcsR){o.r[G.pcsR]=Math.max(0,o.r[G.pcsR]-1);o.rg.pop()}else o.r[0]=Math.max(0,o.r[0]-1);
 o.r[v]++;o.rg.push([v,lv,Math.round((+oo.off||0)*10)/10,Math.round((+oo.def||0)*10)/10]);while(o.rg.length>40)o.rg.shift();G.pcsR=v;pcsPut(o)}catch(e){quiet('pda:pcsRate',e)}}
function pcsReset(){try{localStorage.removeItem(PDA_K.pcs)}catch(e){/*fine: storage*/}}
/* the report section: a few KB at most */
function pcsReport(){const o=pcsGet(),L=[],pc=(a,b)=>b?Math.round(a*100/b)+'%':'-';
 L.push('PLAY CALLS SINCE THE LAST REPORT: '+o.sn+' SNAPS, SUGGESTED PLAY TAKEN '+o.sg+' ('+pc(o.sg,o.sn)+')');
 const cs=Object.entries(o.c).sort((a,b)=>b[1][0]-a[1][0]),top=cs.slice(0,40),rest=cs.slice(40);
 L.push('MY CALLS (CALLS / YDS / 1ST DOWNS / TD / INT / SACKS / SUGGESTED):');
 top.forEach(([n,v])=>L.push(' '+n+': '+v.join(' / ')));
 if(rest.length){const s=[0,0,0,0,0,0,0];rest.forEach(([,v])=>v.forEach((x,i)=>s[i]+=x));L.push(' OTHER ('+rest.length+' PLAYS): '+s.join(' / '))}
 L.push('DEFENSES FACED (CALLS / YDS ALLOWED / SACKS / INT / SHOWN DISGUISED):');
 Object.entries(o.d).sort((a,b)=>b[1][0]-a[1][0]).slice(0,50).forEach(([n,v])=>L.push(' '+n+': '+v.join(' / ')));
 L.push('RATINGS: TOO EASY '+o.r[1]+', ABOUT RIGHT '+o.r[2]+', TOO HARD '+o.r[3]+', NOT RATED '+o.r[0]);
 if(o.rg.length)L.push('RATED GAMES (RATING, LEVEL, OPP OFF, OPP DEF): '+o.rg.map(g=>RT_N[g[0]]+' L'+g[1]+' '+g[2]+'/'+g[3]).join('; '));
 return L}
/* ----- v3.50 AUTO BALANCE REPORT + USAGE, ERRORS, DEVICE (owner, Dec 11, 2026).
   The same switch (SHARE PLAY DATA) and the same admin document: config/recs = {on, every, rep}; rep = 1 report every N finished games (missing: 1).
   After a finished hand-played game, at the moment play data would go (rated, skipped, or the final screen left), the SEND REPORT text goes as one adminReports doc
   (same collection and fields as SEND REPORT) when: the setting is on, the phone is signed in, the cached config.on is true, and at least rep games were finished
   since the last report sent (pixelPigskin.rpn). Sent: the totals reset (play calls, usage, errors) and the count goes to 0; SEND REPORT by hand does the same.
   Failed: the totals stay; one more try when the hub opens or after the next game (pixelPigskin.rpdue).
   USAGE (pixelPigskin.usg) and ERRORS (pixelPigskin.errs): small totals since the last report sent. No IDs, no location. ----- */
const USG_K='pixelPigskin.usg',ERR_K='pixelPigskin.errs',RPN_K='pixelPigskin.rpn',RPD_K='pixelPigskin.rpdue';
const USG={live:0,ctl:'touch',q:0,mode:null,fin:false};
function usgGet(){try{const o=JSON.parse(lsGet(USG_K)||'null');if(o&&o.v===1)return o}catch(e){/*fine: storage*/}return{v:1,g:{},set:{},lg:{se:0,sim:0,pl:0},up:{},pb:{nw:0,ed:0,own:0,lib:0},scr:{},ses:{open:0,min:0}}}
function usgEdit(f){try{const o=usgGet();f(o);lsSet(USG_K,JSON.stringify(o))}catch(e){quiet('pda:usgEdit',e)}}
const usgInc=(o,k,n)=>{o[k]=(o[k]||0)+(n==null?1:n)};
function usgMode(){try{if(OL.on||(G&&G.online))return'online';if(n3Game())return'new';if(G&&G.dfo)return'dfo';if(G&&G.tut)return'tutorial';if(G&&G.exh)return USG.q?'quick':'exhibition';
 if(S&&S.lnk)return'league linked';if(S&&S.std)return S.std.dp==='full'?'league full':'league standard';return'league classic'}catch(e){return'?'}}
function usgStart(){try{usgFlush();const m=usgMode();USG.mode=m;USG.fin=false;USG.q=0;usgEdit(o=>{const a=o.g[m]||(o.g[m]=[0,0,0]);a[0]++})}catch(e){quiet('pda:usgStart',e)}}
function usgFinish(){try{usgFlush();if(!USG.mode||USG.fin)return;USG.fin=true;const m=USG.mode;
 const lv=(()=>{try{return DIFF()}catch(e){return'?'}})(),sp=(()=>{try{return spdName()}catch(e){return'?'}})(),dfx=(S&&S.dfx)||'basic',dc=(()=>{try{return dcIsOn()?'on':'off'}catch(e){return'?'}})(),cm=(()=>{try{return cdMode()}catch(e){return'?'}})();
 usgEdit(o=>{const a=o.g[m]||(o.g[m]=[0,0,0]);a[1]++;const s=o.set;[['level '+lv],['speed '+sp],['controls '+USG.ctl],['defense calls '+dfx],['defense cards '+dc],['default call '+cm]].forEach(([k])=>usgInc(s,k));usgInc(o.ses,'min',Math.round(USG.live/6)/10);USG.live=0})}catch(e){quiet('pda:usgFinish',e)}}
function usgQuit(){try{if(!USG.mode||USG.fin)return;const m=USG.mode;USG.fin=true;usgEdit(o=>{const a=o.g[m]||(o.g[m]=[0,0,0]);a[2]++;usgInc(o.ses,'min',Math.round(USG.live/6)/10);USG.live=0})}catch(e){quiet('pda:usgQuit',e)}}
/* screens are counted in memory and written with the next game start or end (or when the app is hidden), so opening a screen never writes storage */
function usgScr(id){try{if(!id)return;usgInc(USG.scr||(USG.scr={}),String(id).slice(0,16))}catch(e){quiet('pda:usgScr',e)}}
function usgFlush(){try{const m=USG.scr||{};if(!Object.keys(m).length&&!Object.keys(PFM.m).length&&!(QT&&Object.keys(QT.n).length))return;USG.scr={};usgEdit(o=>{for(const k in m)usgInc(o.scr,k,m[k]);pfAdd(o);quietAdd(o)});PFM.m={};if(QT)QT.n={}}catch(e){quiet('pda:usgFlush',e)}}
try{document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')usgFlush()})}catch(e){quiet('pda:start',e)}
function usgUp(kind,cost,before,after){usgEdit(o=>{const k=String(kind).slice(0,24),a=o.up[k]||(o.up[k]=[0,0,0,0]);a[0]++;a[1]+=cost|0;a[2]+=+before||0;a[3]+=+after||0})}
function usgSlant(){try{if(G&&!G.tut&&G.slant)usgEdit(o=>{const r=o.sl||(o.sl={n:0,m:0});r.n++;if(G.dfo)r.m++})}catch(e){quiet('pda:usgSlant',e)}}   /* v3.76: slants called (MINE = mine in DEFENSE ONLY) */
function usgSnapOwn(){try{if(G&&!G.dfo&&!G.tut&&G.rn&&G.play&&(G.play.type==='run'||G.play.type==='pass'&&G.rn.k==='draw'))usgEdit(o=>{const r=o.rg||(o.rg={n:0,g:0});r.n++;if(G.rn.g!=null)r.g++});   /* v3.69: run snaps, and how many had a gap picked */
 const cp=REC_CP;if(!cp||!G||G.dfo||G.tut)return;const own=pbMine(cp);usgEdit(o=>usgInc(o.pb,own?'own':'lib'))}catch(e){quiet('pda:usgSnapOwn',e)}}
try{addEventListener('keydown',e=>{if(e.isTrusted)USG.ctl='keyboard'},true);addEventListener('pointerdown',e=>{USG.ctl=e.pointerType==='mouse'?'mouse':'touch'},true);0/* v4.71 (#147): USG.ctl='gamepad' is set on a real button press (gp.js), not on connect */}catch(e){quiet('pda:start',e)}
try{usgEdit(o=>usgInc(o.ses,'open'))}catch(e){quiet('pda:start',e)}
/* ERRORS: message, file:line, version, count; the 20 most frequent, messages cut to 200 characters */
function errNote(m){try{const k=String(m||'?').slice(0,200)+' v'+APP_VERSION;   /* m comes cleaned from errPush (p1.js): codes and URLs out, (line:col) added */
 let o={};try{o=JSON.parse(lsGet(ERR_K)||'{}')||{}}catch(e){/*fine: storage*/}o[k]=(o[k]||0)+1;const ks=Object.keys(o).sort((a,b)=>o[b]-o[a]);if(ks.length>20)for(const x of ks.slice(20))delete o[x];lsSet(ERR_K,JSON.stringify(o))}catch(e){quiet('pda:errNote',e)}}
/* v5.90 (#538 2) SPEED BY ENGINE AND PHONE. Frames of play that were meant to be full speed (p4-loop.js perfTick), counted in memory by what drew them (PIXEL, STADIUM SPRITES, STADIUM 3D) and added to the
   totals above with the screens (usgFlush): [frames, ms, over 25 ms, over 50 ms, steps down in quality, switches to SPRITES by itself]. The report ends with one SPEED line for the admin page:
   SPEED {"v":1,"ph":phone,"d":[screen w, h, ratio],"g":{what:[the six numbers]}}. The phone = the model the browser gives (Android; an iPhone only says iPhone). No new field in the cloud, no rules change. */
const PFM={m:{},ph:'',dn:0,st:0};
const pfKey=()=>n3Game()?(N3.look==='3d'?'STADIUM 3D':'STADIUM SPRITES'):'PIXEL';
const pfOf=k=>PFM.m[k]||(PFM.m[k]=[0,0,0,0,0,0]);
function pfTick(ms){const a=pfOf(pfKey());a[0]++;a[1]+=ms;if(ms>25)a[2]++;if(ms>50)a[3]++;if(FIG.down>PFM.dn){a[4]+=FIG.down-PFM.dn;PFM.dn=FIG.down}
 if(a[0]%60===0&&N3.look==='3d'&&N3.v&&N3.v.perf&&n3Game()){const t=N3.v.perf().step|0;if(t>PFM.st)a[4]+=t-PFM.st;PFM.st=t}}   /* the 3D view's own steps (HIGH, LOW, lowest) */
function pfAdd(o){const p=o.pf||(o.pf={});for(const k in PFM.m){const a=p[k]||(p[k]=[0,0,0,0,0,0]);PFM.m[k].forEach((x,i)=>a[i]=(a[i]||0)+Math.round(x))}return p}
/* the phone's model, as the browser tells it: cut to letters, digits and a few signs */
const pfClean=t=>String(t||'').replace(/[^A-Za-z0-9 .,()+_\-]/g,'').trim().slice(0,40);
function pfPhone(){if(PFM.ph)return PFM.ph;const u=navigator.userAgent||'',m=/Android[^;)]*;\s*([^;)]+?)(?:\s+Build\/|[;)])/.exec(u);return/iPhone/.test(u)?'iPhone':/iPad/.test(u)||/Macintosh/.test(u)&&navigator.maxTouchPoints>1?'iPad':m&&m[1]!=='K'&&!/^(Mobile|Tablet|wv|rv:)/.test(m[1])?pfClean(m[1]):/Android/.test(u)?'Android':'computer'}
try{const h=navigator.userAgentData;if(h&&h.mobile&&h.getHighEntropyValues)h.getHighEntropyValues(['model']).then(v=>{if(v&&v.model)PFM.ph=pfClean(v.model)}).catch(()=>{})}catch(e){quiet('pda:start',e)}
function pfReport(o){const p=pfAdd(o),L=[],g={};for(const k in p){const a=p[k];if(!a[0])continue;g[k]=a;L.push(' '+k+': '+a[0]+' FRAMES, '+Math.round(a[0]*1000/Math.max(1,a[1]))+' A SECOND, '+Math.round(a[2]*100/a[0])+'% OVER 25 MS, '+a[3]+' OVER 50 MS'+(a[4]?', STEPPED DOWN '+a[4]:'')+(a[5]?', WENT TO SPRITES BY ITSELF '+a[5]:''))}
 if(L.length)L.unshift('SPEED SINCE THE LAST REPORT, '+pfPhone()+':');L.push('SPEED '+JSON.stringify({v:1,ph:pfPhone(),d:[screen.width,screen.height,Math.round(devicePixelRatio*100)/100],g}));return L}
function usgDevice(){const u=navigator.userAgent||'',fam=/iPhone|iPad|iPod/.test(u)?(/CriOS/.test(u)?'iOS Chrome':'iOS Safari'):/Android/.test(u)?(/Firefox/.test(u)?'Android Firefox':/SamsungBrowser/.test(u)?'Android Samsung':'Android Chrome'):/Edg\//.test(u)?'desktop Edge':/Firefox/.test(u)?'desktop Firefox':/Chrome/.test(u)?'desktop Chrome':/Safari/.test(u)?'desktop Safari':'other';
 let st=false;try{st=pwaStandalone()}catch(e){quiet('pda:usgDevice',e)}let touch=false;try{touch=coarse()}catch(e){quiet('pda:usgDevice',e)}
 return screen.width+'x'+screen.height+', ratio '+devicePixelRatio+', '+(touch?'touch':'no touch')+', '+(st?'installed app':'browser')+', '+fam}
function usgReport(){const o=usgGet(),L=[];{const m=USG.scr||{};for(const k in m)usgInc(o.scr,k,m[k])}   /* the screens counted in memory too; nothing is written here */
 const kv=x=>Object.entries(x).sort((a,b)=>b[1]-a[1]).map(([k,v])=>k+' '+v).join(', ')||'NONE';
 L.push('USAGE SINCE THE LAST REPORT:');
 L.push(' GAMES (STARTED / FINISHED / QUIT EARLY): '+(Object.entries(o.g).map(([k,v])=>k+' '+v.join('/')).join(', ')||'NONE'));
 L.push(' SETTINGS AT FINISHED GAMES: '+kv(o.set));
 L.push(' LEAGUE: SEASONS FINISHED '+o.lg.se+', WEEKS PLAYED '+o.lg.pl+', WEEKS SIMMED '+o.lg.sim);
 L.push(' UPGRADES (BOUGHT / CREDITS / RATING BEFORE / AFTER, SUMS): '+(Object.entries(o.up).map(([k,v])=>k+' '+v.map(x=>Math.round(x*10)/10).join('/')).join(', ')||'NONE'));
 let nb='?';try{nb=S&&S.plays?S.plays.length:pbList().length}catch(e){quiet('pda:usgReport',e)}
 const sn=o.pb.own+o.pb.lib;L.push(' PLAYBOOK: DESIGNED '+o.pb.nw+', EDITS '+o.pb.ed+', PLAYS IN THE BOOK '+nb+', SNAPS FROM OWN PLAYS '+o.pb.own+' OF '+sn+(sn?' ('+Math.round(o.pb.own*100/sn)+'%)':''));
 {const r=o.rg||{n:0,g:0};L.push(' RUN PLAYS: SNAPS '+r.n+', WITH A GAP PICKED (runGap) '+r.g)}   /* v3.69 */
 {const r=o.sl||{n:0,m:0};L.push(' SLANTS: CALLED '+r.n+' (MINE '+r.m+')')}   /* v3.76 */
 L.push(' SCREENS OPENED: '+kv(o.scr));
 L.push(' SESSIONS: APP OPENS '+(o.ses.open|0)+', MINUTES PLAYED '+Math.round((o.ses.min||0)*10)/10);
 let er={};try{er=JSON.parse(lsGet(ERR_K)||'{}')||{}}catch(e){/*fine: storage*/}const ek=Object.keys(er).sort((a,b)=>er[b]-er[a]).slice(0,20);
 L.push('ERRORS SINCE THE LAST REPORT: '+(ek.length?'':'NONE'));ek.forEach(k=>L.push(' '+er[k]+'x '+k));
 L.push('DEVICE: '+usgDevice());try{pfReport(o).forEach(x=>L.push(x))}catch(e){quiet('pda:usgReport',e)}
 try{quietReport(o).forEach(x=>L.push(x))}catch(e){quiet('pda:usgReport',e)}
 return L}
function repReset(){pcsReset();USG.scr={};PFM.m={};if(QT)QT.n={};try{localStorage.removeItem(USG_K);localStorage.removeItem(ERR_K);localStorage.removeItem(RPD_K)}catch(e){/*fine: storage*/}lsSet(RPN_K,'0')}
/* the automatic report: decided at the game's end (pdaEnd), sent with the play data (pdaFlushAll) */
function repDueNow(){try{if(!pdaOn()||!pdaSigned())return false;const c=pdaCfgCached();if(!c.on)return false;return(+lsGet(RPN_K)||0)>=(c.rep||1)}catch(e){return false}}
async function repSend(){if(PDA.rbusy)return false;PDA.rbusy=true;
 try{let c=null;try{c=await lnConn()}catch(e){c=null}
  if(c&&(!c.google||!c.email))return false;
  const txt=buildReport('(AUTOMATIC BALANCE REPORT)').slice(0,RP_MAXTXT);PDA.rlen=txt.length;
  try{if(!c)throw{cgKind:'net'};{const p='adminReports/'+rpDocId();await ttlSet(x=>c.ad.set(p,x),{txt,t:Date.now(),v:chV(),by:pbBy(),from:String(c.email).slice(0,120)},TTL_DAYS.rep)}
   repReset();repLine('BALANCE REPORT SENT');return true}
  catch(e){lsSet(RPD_K,'1');repLine('BALANCE REPORT WILL BE SENT LATER');return false}
 }catch(e){return false}finally{PDA.rbusy=false}}
function repLine(t){PDA.rline=t;try{const e=document.getElementById('pdr');if(e)e.textContent=t}catch(e){quiet('pda:repLine',e)}}
async function pdaFlushAll(){const due=PDA.repDue;PDA.repDue=false;await pdaFlush();if(due)await repSend()}
async function repRetryHub(){try{if(lsGet(RPD_K)!=='1'||navigator.onLine===false||!repDueNow())return false;return await repSend()}catch(e){return false}}
queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{PFM,pfTick,pfPhone,pfReport,usgReport,usgFlush,usgGet,repReset})}catch(e){quiet('pda:start',e)}});
