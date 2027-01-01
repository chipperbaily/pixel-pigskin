/* ----- v3.89 RECAPS ON SCREEN, AND THE AI WRITER (owner, Dec 11; bulletin #15; claude/pixel-pigskin-prompt-recaps.md).
   After every hand-played league, season or playoff game the post screen shows a RECAP card; SEASON END shows a SEASON RECAP card.
   The card is first the template recap (rcp.js): always there, offline, no sign-in. When the setting AI-WRITTEN RECAPS is on (default ON), the phone is online,
   AI_RECAPTCHA_KEY is set (the App Check site key: Firebase AI Logic refuses calls without App Check) and the day's count (AI_DAY, a device count) is not used up,
   the phone asks Gemini (Firebase AI Logic, Gemini Developer API free tier) to write it from the same fact sheet; a good answer within AI_WAIT ms replaces the card's text.
   Any failure keeps the template, says nothing, and never stops the game. The SDK loads only then, from gstatic (a separate app named pp-ai, a newer SDK than cg.js's).
   The recap of a game is kept on this phone (RC_KEYP + save id: the last RC_MAX games, the same week keys as the box scores) and rides with the result of a linked
   league game in the sub document as rc (lk.js; rules without rc refuse it, so it is sent again without). Never in a save, backup or report. ----- */
const AI_SDK='13.5.0',AI_MODEL='gemini-3.5-flash-lite',AI_RECAPTCHA_KEY='6LdT80UuAAAAAMbEmH4rohVPVa-f6oks0PNF545D',AI_DAY=20,AI_WAIT=8000,AI_DAYKEY='pixelPigskin.aiday',RC_KEYP='pixelPigskin.rc.',RC_MAXN=40;
const AI={m:null,p:null,last:'',n:0,fail:0,test:null};   /* test: a stand-in writer for the checks: async (sys, facts) => text */
const AI_SYS='You write short recaps for a retro pixel football video game. Use ONLY the facts in the JSON you are given: never invent players, numbers, quotes, injuries or records. '
 +'"me" is the player\'s team; only the player\'s own players have names. Write a headline in capital letters (at most 60 characters) on the first line, then 2 to 4 sentences '
 +'(at most 500 characters) in a lively sports-page voice. No markdown, no emoji, no hashtags. '
 +'If the JSON has a "coach" list, add one last line that starts with COACH: and gives that advice to the player in 1 or 2 short, friendly sentences in a coach\'s voice, using only those facts (under 250 characters).';   /* v3.96: the coach's note rides in the same call */
const aiOn=()=>{try{return v24On('cn')}catch(e){return true}};
const aiReady=()=>!!(AI.test||(AI_RECAPTCHA_KEY&&aiHost()));
/* v3.95: the reCAPTCHA key works only on the game's own site (stable and beta), so the writer is asked only there (a copy elsewhere, or a test page, keeps the template) */
const aiHost=()=>{try{return location.hostname==='chipperbaily.github.io'}catch(e){return false}};
function aiDayLeft(){try{const j=JSON.parse(localStorage.getItem(AI_DAYKEY)||'null'),d=aiToday();return j&&j.d===d?Math.max(0,AI_DAY-(j.n|0)):AI_DAY}catch(e){return AI_DAY}}
function aiDayUse(){try{const d=aiToday(),j=JSON.parse(localStorage.getItem(AI_DAYKEY)||'null'),n=j&&j.d===d?(j.n|0)+1:1;localStorage.setItem(AI_DAYKEY,JSON.stringify({d,n}))}catch(e){quiet('ai:aiDayUse',e)}}
const aiToday=()=>{const t=new Date();return t.getFullYear()+'-'+(t.getMonth()+1)+'-'+t.getDate()};
async function aiModel(){
 if(AI.m)return AI.m;if(AI.p)return AI.p;
 AI.p=(async()=>{const b='https://www.gstatic.com/firebasejs/'+AI_SDK+'/';
  const [A,I,C]=await Promise.all([import(b+'firebase-app.js'),import(b+'firebase-ai.js'),import(b+'firebase-app-check.js')]);
  const app=A.getApps().find(a=>a.name==='pp-ai')||A.initializeApp(CLOUD_CONFIG,'pp-ai');
  try{C.initializeAppCheck(app,{provider:new C.ReCaptchaEnterpriseProvider(AI_RECAPTCHA_KEY),isTokenAutoRefreshEnabled:true})   /* v3.95: the key is a reCAPTCHA Enterprise (Fraud Defense) site key, so the Enterprise provider (bulletin #21) */}catch(e){quiet('ai:aiModel',e)}
  const ai=I.getAI(app,{backend:new I.GoogleAIBackend()});
  AI.m=I.getGenerativeModel(ai,{model:AI_MODEL,systemInstruction:AI_SYS,generationConfig:{maxOutputTokens:250,temperature:.8}});return AI.m})();
 try{return await AI.p}catch(e){AI.p=null;throw e}}
async function aiWrite(facts){
 if(AI.test)return AI.test(AI_SYS,facts);
 const m=await aiModel(),r=await m.generateContent(JSON.stringify(facts));return r&&r.response?r.response.text():''}
/* the AI's text, checked: {head, body} or null (empty, too long, a missing team name or the wrong score: the template stays) */
function aiCheck(t,f){if(typeof t!=='string')return null;t=t.replace(/[*#_`]/g,'').trim();if(!t)return null;
 const ls=t.split(/\n+/).map(s=>s.trim()).filter(Boolean);if(ls.length<2)return null;
 const head=ls[0].toUpperCase().slice(0,80),body=ls.slice(1).join(' ');if(body.length<20||head.length+body.length>RCP_MAX)return null;
 const all=(head+' '+body).toUpperCase();
 if(f&&f.score){const a=f.score[0],b=f.score[1];if(!all.includes(a+'-'+b)&&!all.includes(b+'-'+a)&&!(all.includes(String(a))&&all.includes(String(b))))return null}
 if(f&&f.me&&!all.includes(String(f.me).toUpperCase().split(' ')[0]))return null;
 if(f&&f.team&&!all.includes(String(f.team).toUpperCase().split(' ')[0]))return null;
 return{head,body}}
/* ask, with the day's count and the wait; the checked recap or null */
async function aiAsk(facts){
 if(!aiOn()||!aiReady()||aiDayLeft()<=0||(typeof navigator!=='undefined'&&navigator.onLine===false))return null;
 aiDayUse();AI.n++;
 try{let t=await Promise.race([aiWrite(facts),new Promise((_,j)=>setTimeout(()=>j(new Error('wait')),AI_WAIT))]);let cp=null;
  if(typeof t==='string'){const m=/\n\s*COACH:\s*/i.exec(t);if(m){cp=t.slice(m.index+m[0].length);t=t.slice(0,m.index)}}   /* v3.96: the two labeled parts */
  const c=aiCheck(t,facts);if(!c){AI.fail++;AI.last='checked out';return null}if(cp&&facts.cnN)c.coach=cnCheck(cp,facts.cnN);return c}
 catch(e){AI.fail++;AI.last=String(e&&e.message||e).slice(0,80);return null}}
/* ---------- the facts of the game just played (G and S, read only) ---------- */
function rcpRecOf(id,me){try{const L=S.lg;if(L&&L.rec){const r=L.rec[me?(S.std?S.stm:L.me):id];if(r)return r}if(me&&!S.lg)return{w:S.w|0,l:S.l|0,t:S.t|0}}catch(e){quiet('ai:rcpRecOf',e)}return null}
function rcpGameIn(gm,go,title){
 const o=G.opp||{},mr=rcpRecOf(null,true),orr=o.id!=null?rcpRecOf(o.id,false):null;
 const n=glNames(),po=S.phase==='playoff';
 return{me:Object.assign({name:S.name},mr||{}),op:Object.assign({name:o.name},orr||{}),score:[gm,go],qs:G.qs,ot:!!G.ot,slog:G.slog||[],st:G.st,ost:G.ost,pl:G.pl,qb:n.qb||'',
  big:G.bigp||[],playoff:po,title:!!title,round:po?'PLAYOFFS':null,half:typeof G.htFact==='string'?G.htFact:null}}   /* v4.12: the 2nd-half plan sentence (tl.js) */
/* rcBuild (p3.js) calls this after each of my snaps: the big plays (a touchdown, a turnover, a gain of 20 or more) */
function rcpNote(kind,o,nm){try{   /* v5.41 (#331): nm = the ball carrier's name from the PLAY RESULT (was read from the live play) */
 if(!G||!o)return;const g=o.gain|0;
 if(!(kind==='td'||kind==='int'||kind==='pick6'||kind==='fumble'||g>=20))return;
 if(!Array.isArray(G.bigp))G.bigp=[];if(G.bigp.length>=30)return;
 G.bigp.push({k:kind==='tackle'||kind==='oob'?'gain':kind,g,who:nm?rcpNm(nm):'',q:qNow()})}catch(e){quiet('ai:rcpNote',e)}}
/* addSc (p3.js) calls this on every score: [quarter, clock, side, points, my score, their score] */
function rcpScore(s,n){try{if(!G)return;if(!Array.isArray(G.slog))G.slog=[];if(G.slog.length<80)G.slog.push([qNow(),Math.round(G.clock||0),s,n,G.me|0,G.op|0])}catch(e){quiet('ai:rcpScore',e)}}
/* ---------- the card ---------- */
const RCPW_AI='Written by AI from the stats';   /* v4.80 (#183 item 6): one wording for every recap (game and season) */
const rcpCard=(id,lab,x)=>`<div class="card rcpc" id="${id}" aria-live="polite"><div class="rcpl">${lab}</div><div class="rcph">${hmEsc(x.head)}</div><p class="rcpb">${hmEsc(x.body)}</p><div class="rcpw">${x.ai?RCPW_AI:(typeof netOff==='function'&&netOff()?'Offline recap':'')}</div></div>`;
function rcpPaint(id,x){const c=document.getElementById(id);if(!c)return;c.querySelector('.rcph').textContent=x.head;c.querySelector('.rcpb').textContent=x.body;c.querySelector('.rcpw').textContent=x.ai?RCPW_AI:(typeof netOff==='function'&&netOff()?'Offline recap':'')}   /* v4.23: the built-in recap says so when offline */
/* endGame (p3.js) calls this right after the post screen is drawn (not for exhibitions). bxk = the week key of this game ([season, week, a, b, my points, their points]) or null */
function rcpPost(gm,go,title,bxk){try{
 const f=gameFacts(rcpGameIn(gm,go,title)),x=templateRecap(f);
 const n=cnSetOn()?coachNote(G,gm>go?true:gm<go?false:null):null;CNP.n=n;CNP.id=S.id;if(n){f.coach=n.f.map(q=>q.text);Object.defineProperty(f,'cnN',{value:n,enumerable:false})}   /* v3.96: the coach's note rides along (cnN is not enumerable, so not in the JSON sent) */
 const post=document.getElementById('post');if(!post)return;
 const at=post.querySelector('h1');const d=document.createElement('div');d.innerHTML=rcpCard('rcpg',f.playoff?(f.title?'TITLE GAME RECAP':'PLAYOFF RECAP'):'GAME RECAP',x);
 if(at&&at.nextElementSibling)at.nextElementSibling.after(d.firstChild);else post.appendChild(d.firstChild);
 if(bxk)rcPut(S.id,bxk,rcpText(x),n?n.text:null);
 const sid=S.id;aiAsk(f).then(a=>{if(!a)return;a.ai=1;rcpPaint('rcpg',a);if(a.coach){CNP.ai=a.coach;cnPaint(a.coach,1)}if(bxk)rcPut(sid,bxk,rcpText(a),a.coach||(n?n.text:null))})}catch(e){quiet('ai:rcpPost',e)}}
/* SEASON END (p1.js showSeasonEnd, lg.js lgSeasonEnd) calls this after drawing #season */
function rcpSeason(){try{
 let x0;const L=S.lg;
 if(L){const me=S.std?S.stm:L.me,r=L.rec[me]||{},ch=L.teams[L.champ];x0={team:S.name,w:r.w,l:r.l,t:r.t,over:S.over==='champ'?'champ':S.over==='elim'?'lost':'missed',champ:ch&&L.champ!==me?ch.name:'',season:S.season}}
 else x0={team:S.name,w:S.w,l:S.l,t:S.t,over:S.over==='champ'?'champ':S.over==='elim'?'lost':'missed',season:S.season};
 const gl=Array.isArray(S.gl)?S.gl:[];x0.best=rcpBestWin(gl);
 const f=seasonFacts(x0);try{const pf=L&&typeof ssPoFinish==='function'?ssPoFinish(L):null;f.kind='a recap of the WHOLE season (regular season and playoffs), not of one game';if(pf)f.playoffs=pf.txt;if(pf&&f.over==='lost'&&/^won the/.test(pf.txt))f.over='conf'}catch(e){quiet('ai:rcpSeason',e)}   /* v4.73 (#155) */
 const sea=document.getElementById('season');if(!sea)return;
 const kept=S.rcs&&S.rcs.s===S.season&&S.rcs.x?S.rcs.x:null,x=kept||seasonRecap(f);   /* v4.73 (#155): written once per season and kept (S.rcs), not rewritten each time the screen opens */
 const d=document.createElement('div');d.innerHTML=rcpCard('rcps','SEASON RECAP',x);const p=sea.querySelector('.sovn')||sea;p.appendChild(d.firstChild);{const m=document.createElement('button');m.type='button';m.className='sova';m.dataset.sov='more';m.textContent='MORE';m.setAttribute('aria-expanded','false');document.getElementById('rcps').appendChild(m)}   /* v6.07: one line on the page, MORE opens it (sov.js) */
 if(!kept){S.rcs={s:S.season,x:{head:x.head,body:x.body}};try{save()}catch(e){quiet('ai:rcpSeason',e)}}
 if(!kept||!kept.ai)aiAsk(f).then(a=>{if(!a)return;a.ai=1;rcpPaint('rcps',a);try{S.rcs={s:S.season,x:{head:a.head,body:a.body,ai:1}};save()}catch(e){quiet('ai:rcpSeason',e)}})}catch(e){quiet('ai:rcpSeason',e)}}
/* the best win of this season, from the game log, when its records say so (a record that doesn't fit is skipped) */
function rcpBestWin(gl){try{let b=null;
 const T=S.std;if(T&&T.teams&&Array.isArray(T.res)&&T.ssn===(S.season|0)){const me=S.stm|0;   /* v6.76: a league keeps every result, so a win he skipped counts too (the game log has only the games he played) */
  for(const r of T.res){const h=r.h===me;if(!h&&r.a!==me)continue;const p=r.sc[h?0:1],q=r.sc[h?1:0];if(p>q&&(!b||p-q>b.m))b={m:p-q,name:T.teams[h?r.a:r.h].nm,score:p+'-'+q}}
  if(b)return{name:b.name,score:b.score}}
 for(const r of gl){if(!Array.isArray(r)||r[0]!==(S.season|0)||!(r[4]>r[5]))continue;
  const nm=typeof r[2]==='string'?r[2]:S.lg&&S.lg.teams&&S.lg.teams[r[2]]?S.lg.teams[r[2]].name:'';if(!nm)continue;const m=r[4]-r[5];if(!b||m>b.m)b={m,name:nm,score:r[4]+'-'+r[5]}}
 return b?{name:b.name,score:b.score}:null}catch(e){return null}}
/* ---------- the recaps kept on this phone ---------- */
const rcKey=id=>RC_KEYP+id;
function rcRead(id){try{const a=JSON.parse(localStorage.getItem(rcKey(id))||'[]');return Array.isArray(a)?a.filter(r=>Array.isArray(r)&&(r.length===7||r.length===8)&&typeof r[6]==='string'):[]}catch(e){return[]}}   /* v3.96: r[7] = the coach's note (kept on this phone only; rcFor sends only r[6]) */
function rcPut(id,k,t,c){try{if(!id||!k||!t)return;const a=rcRead(id).filter(r=>!(r[0]===k[0]&&r[1]===k[1]&&r[2]===k[2]&&r[3]===k[3]));const r=[k[0],k[1],k[2],k[3],k[4],k[5],String(t).slice(0,RCP_MAX)];if(c)r.push(String(c).slice(0,400));a.push(r);
 while(a.length>RC_MAXN)a.shift();localStorage.setItem(rcKey(id),JSON.stringify(a))}catch(e){quiet('ai:rcPut',e)}}
/* lk.js: the recap of the result being sent (same season, week, teams and points), or null */
function rcFor(id,season,w,a,b,pa,pb){try{const r=rcRead(id).find(x=>x[0]===season&&x[1]===w&&x[2]===a&&x[3]===b&&x[4]===pa&&x[5]===pb);return r?r[6].slice(0,RCP_MAX):null}catch(e){return null}}
/* ---------- v3.96 THE COACH'S NOTE card (bulletin #24): under the RECAP card after every hand-played game (exhibitions and DEFENSE ONLY too), from cn.js coachNote.
   The setting COACH'S NOTES (SETTINGS > GAME, ON by default) turns it off. Kept on this phone with the recap (the 8th field of the kept record); never sent anywhere
   but inside the recap's one AI call (wording only), so no rules change. ---------- */
const CNP={n:null,ai:null,k:null,id:null};
const cnSetOn=()=>{try{return v24On('cn')}catch(e){return true}};
/* v4.53 (#126 23): defense and play names keep their capitals in the coach's note (an AI wording can write "cover 2") */
function cnCaps(t){try{t=String(t||'');const N=[];try{for(const d of DEFD)N.push(d.name)}catch(e){quiet('ai:cnCaps',e)}try{if(S&&S.plays)for(const p of S.plays)N.push(p.name)}catch(e){quiet('ai:cnCaps',e)}
 N.filter(n=>n&&n.length>3).sort((a,b)=>b.length-a.length).forEach(n=>{const re=new RegExp('(?<![A-Za-z0-9])'+n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![A-Za-z0-9])','gi');t=t.replace(re,n.toUpperCase())});return t}catch(e){return t}}
function cnPaint(t,ai){const c=document.getElementById('cnc');if(!c)return;c.querySelector('.rcpb').textContent=cnCaps(t);c.querySelector('.rcpw').textContent=ai?'Worded by AI from this game\'s plays':''}
/* endGameShow (scr.js) calls this right after the RECAP card; win = true / false / null */
function cnPost(win){try{if(!cnSetOn()||OL.on||!G)return;
 const n=CNP.n&&CNP.id===S.id&&!G.exh?CNP.n:coachNote(G,win);CNP.n=null;if(!n)return;
 const post=document.getElementById('post');if(!post)return;
 const d=document.createElement('div');d.innerHTML=`<div class="card rcpc cnc" id="cnc" aria-live="polite"><div class="rcpl">COACH'S NOTE</div><p class="rcpb">${hmEsc(cnCaps(n.text))}</p><div class="rcpw"></div></div>`;
 const r=document.getElementById('rcpg'),at=post.querySelector('h1');
 if(r)r.after(d.firstChild);else if(at&&at.nextElementSibling)at.nextElementSibling.after(d.firstChild);else post.appendChild(d.firstChild);
 if(CNP.ai){cnPaint(CNP.ai,1);CNP.ai=null}}catch(e){quiet('ai:cnPost',e)}}
