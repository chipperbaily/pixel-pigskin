/* own names hidden (#556): 24 names stay in this file, 5 are for the others. A new name another file needs: add it to the let line, and a function also to the f=f$ line. */
let WL,fdBad,wlTabs,wlHtml,wlRow;
{fdBad=fdBad$;wlHtml=wlHtml$;wlRow=wlRow$;
/* ---------- v5.77 (#456): THE WORLD LEADERBOARD ----------
   FRIENDS' leaderboard card has two tabs, FRIENDS and WORLD; WORLD has THIS SEASON (the season's rating, starts again with each ranked season) and ALL TIME (the best rating ever, never resets).
   OPT-IN, off by default: "Show me on the world board" on the WORLD tab and in SETTINGS > YOUR ACCOUNT (the profile's wl). Any signed-in player may look. Off = my entries are deleted.
   CLOUD (rules: firestore.rules #456): leaderboard/{season}/e/{uid} and leaderboardAll/{uid} = {n, r, g, t}: nickname, rating, ranked games, time. Written by my own phone after the rating is on the profile
   (wlPush), from WL_MIN ranked games on (this season's for THIS SEASON). s0 on the profile = "season:my ranked games before it", so the rules can check this season's count.
   nameReports/{from_to} = REPORT NAME, read by the admin. The season numbers are se's (sea.js): from 1, plus 50 for each restart.
   KNOWN LIMIT: results are worked out on the phone; the rules only hold an entry to the player's own profile. No PLAY for strangers. A board that was read is kept for 5 minutes (100 reads a look). ---------- */
const WL_MIN=10,WL_TOP=100,WL_KEEP=3e5;
WL={tab:'f',sub:'s',d:{},busy:'',msg:'',sure:'',ct:0,uid:''};
/* names strangers see: a longer blocked list than FRIENDS' first one, also with numbers for letters (1 = i or l) and letters repeated */
FD_BAD.push('fuk','fck','fvck','phuck','biatch','btch','wank','twat','bastard','prick','piss','thot','milf','dildo','orgasm','horny','boner','blowjob','handjob','clit','semen','vulva','scrotum','testic','bollock','hentai','xxx','pedo','molest','incest','negro','chink','gook','kike','wetback','tranny','dyke','beaner','jihad','isis','gestapo','swastik','holocaust','suicid','killyour','stfu','wtf');
const WL_SAFE=/therapist|basement|assassin|cassidy|bassett/g;
function fdBad$(t){const q=String(t||'').toLowerCase().replace(/[^a-z0-9]/g,'').replace(WL_SAFE,''),L={0:'o',3:'e',4:'a',5:'s',7:'t',8:'b',9:'g'},a=q.replace(/[03457-9]/g,c=>L[c]),all=[q,a.replace(/1/g,'i'),a.replace(/1/g,'l')];
 return FD_BAD.some(w=>all.some(x=>x.includes(w)||!/(.)\1/.test(w)&&x.replace(/(.)\1+/g,'$1').includes(w)))}
/* ----- my numbers ----- */
const wlKey=()=>{const i=seaIx();return i<0?0:50*(seaRs()-1)+1+i};
function wlT0(i){const L=seaTab().L,k=Math.min(i,L.length-1);return L[k].t0+(i-k)*SEA_MS}
/* this season's ranked games: all of them minus those before it. The account's s0 counts when it is about this season; else the phone's; else the history says how many are since the season began */
function wlS0(st,p){const k=wlKey();if(!k)return null;const q=/^(\d+):(\d+)$/.exec(p&&p.s0||'');let o=q&&+q[1]===k?+q[2]:st.s0&&st.s0.k===k?st.s0.g:null;
 if(o==null||o>(st.g|0)){const t0=wlT0(seaIx());o=Math.max(0,(st.g|0)-(st.hist||[]).filter(h=>h.t>=t0).length)}
 if(!st.s0||st.s0.k!==k||st.s0.g!==o){st.s0={k,g:o};rkSave()}return o}
const wlGames=()=>{const st=rkLoad(),o=wlS0(st,FD.me);return{s:o==null?0:(st.g|0)-o,a:st.g|0}};
const wlOn=()=>!!(FD.me?FD.me.wl===true:fdCache().u===fdMyUid()&&fdCache().wl===true);
{const a0=rkApply;rkApply=function(){try{wlS0(rkLoad(),FD.me)}catch(e){quiet('wl:rkApply',e)}return a0.apply(this,arguments)}}   /* before the game counts */
/* ----- writing my entries ----- */
const wlDeny=e=>!!e&&e.code==='permission-denied';
async function wlPut(c,path,d){const k=JSON.stringify([d.n,d.r,d.g]),w=fdCache().wlp||{};if(w[path]===k)return;
 try{await c.ad.set(path,d)}catch(e){if(!wlDeny(e))throw e;try{await c.ad.del(path)}catch(x){quiet('wl:wlPut',x)}await c.ad.set(path,d)}   /* e.g. games played signed out: more than one game's step, so the entry is written anew */
 const n=fdCache().wlp||{};n[path]=k;fdCacheSet({wlp:n})}
async function wlPush(c){const me=FD.me;if(!me||me.wl!==true||seaHeld()||fdNickWhy(me.nick))return;c=c||await fdConn();if(c.uid!==me.uid)return;
 const st=rkLoad();if(!me.g||me.g!==(st.g|0))return;const up={},k=wlKey(),o=wlS0(st,me),pk=Math.max(me.pk|0,rkPeak()|0),se=seaTxt(st);
 if(me.pk!==pk)up.pk=pk;if(k&&se){if(me.se!==se)up.se=se;if(me.s0!==k+':'+o)up.s0=k+':'+o}
 if(Object.keys(up).length){await c.ad.update('profiles/'+c.uid,Object.assign({},up,{t:Date.now()}));Object.assign(me,up)}
 const e=(r,g)=>({n:me.nick,r,g,t:Date.now()});
 if(k&&se&&se.startsWith(k+';')&&me.g-o>=WL_MIN){await wlPut(c,'leaderboard/'+k+'/e/'+c.uid,e(me.r,me.g-o));wlMine('s',me.r,me.g-o)}
 if(me.g>=WL_MIN){await wlPut(c,'leaderboardAll/'+c.uid,e(pk,me.g));wlMine('a',pk,me.g)}}
function wlSoon(){clearTimeout(WL.ct);WL.ct=setTimeout(()=>{wlPush().then(()=>{if(WL.tab==='w'&&fdOvOn('fd')&&!FD.nick&&!FD.busy)fdDraw()}).catch(()=>{})},1500)}
{const s0=fdSync;fdSync=async function(c){const p=await s0.apply(this,arguments);try{if(p){fdCacheSet({wl:p.wl===true});if(p.wl===true)wlSoon()}}catch(e){quiet('wl:fdSync',e)}return p}}
{const r0=fdRename;fdRename=async function(){const r=await r0.apply(this,arguments);wlSoon();return r}}
/* every entry of mine goes: all the seasons there have been, and ALL TIME */
async function wlClear(c){const L=['leaderboardAll/'+c.uid];for(let k=Math.max(1,wlKey());k>=1;k--)L.push('leaderboard/'+k+'/e/'+c.uid);
 for(const p of L){const d=await c.ad.get(p);if(d&&d.exists)await c.ad.del(p)}fdCacheSet({wlp:{}});for(const s in WL.d)WL.d[s].rows=WL.d[s].rows.filter(x=>x.uid!==c.uid)}
async function wlSet(on){if(WL.busy)return;WL.busy='set';WL.msg='';wlPaint();
 try{const c=await fdConn();if(!FD.me||FD.me.uid!==c.uid)await fdSync(c);const me=FD.me;if(!me)WL.msg='Pick a nickname first.';
  else if(on&&fdNickWhy(me.nick))WL.msg='Change your nickname first. Everyone sees it here.';
  else{if(!on)await wlClear(c);await c.ad.update('profiles/'+c.uid,{wl:on,t:Date.now()});me.wl=on;fdCacheSet({wl:on});if(on)await wlPush(c)}}
 catch(e){WL.msg=wlDeny(e)?'The world board is coming soon.':'No connection. Try again when you are online.'}
 WL.busy='';wlPaint()}
/* ----- reading ----- */
const wlSub=()=>WL.sub==='s'&&wlKey()?'s':'a';
const wlSort=L=>L.sort((a,b)=>b.r-a.r||b.g-a.g||a.n.localeCompare(b.n));
function wlMine(s,r,g){const D=WL.d[s],u=FD.me.uid;if(!D||!D.rows||s==='s'&&D.k!==wlKey())return;const full=D.rows.length>=WL_TOP&&!D.rows.some(x=>x.uid===u);if(full&&r<=D.rows[D.rows.length-1].r)return;D.rows=wlSort(D.rows.filter(x=>x.uid!==u).concat({uid:u,n:FD.me.nick,r,g})).slice(0,WL_TOP)}
async function wlLoad(force){const s=wlSub(),k=wlKey(),D=WL.d[s];if(D&&!force&&D.k===k&&Date.now()-D.at<WL_KEEP)return;if(WL.rd)return;WL.rd=1;WL.err='';wlPaint();
 try{const c=await fdConn(),I=Number.isInteger,l=await c.ad.top(s==='s'?'leaderboard/'+k+'/e':'leaderboardAll','r',WL_TOP);
  WL.d[s]={k,at:Date.now(),rows:wlSort(l.map(d=>({uid:d.id,n:d.data.n,r:d.data.r,g:d.data.g})).filter(x=>typeof x.n==='string'&&I(x.r)&&I(x.g)))}}
 catch(e){WL.err=wlDeny(e)?'soon':'net'}
 WL.rd=0;wlPaint();if(!WL.err&&wlSub()!==s)wlLoad()}
/* ----- REPORT NAME ----- */
async function wlReport(uid){const D=WL.d[wlSub()],x=D&&D.rows.find(q=>q.uid===uid);WL.sure='';if(!x)return;
 try{const c=await fdConn();await c.ad.set('nameReports/'+c.uid+'_'+uid,{from:c.uid,to:uid,n:x.n,t:Date.now()});fdCacheSet({wr:(fdCache().wr||[]).concat(uid).slice(-200)});WL.msg='Reported. Thank you.'}
 catch(e){WL.msg=wlDeny(e)?'You have reported this player before, or the name has changed.':'No connection. The report was not sent.'}wlPaint()}
/* ----- what is shown ----- */
const wlSeg=(lab,k,L,v)=>`<div class="seg wlseg" role="group" aria-label="${lab}">${L.map(([a,t])=>`<button type="button" class="${a===v?'on':''}" data-wl="${k}" data-v="${a}" aria-pressed="${a===v}">${t}</button>`).join('')}</div>`;
wlTabs=()=>wlSeg('Leaderboard','tab',[['f','FRIENDS'],['w','WORLD']],WL.tab);
const wlOnOff=()=>wlSeg('Show me on the world board','on',[['1','ON'],['0','OFF']],wlOn()?'1':'0');
function wlYou(){const s=wlSub(),n=wlGames()[s],D=WL.d[s],me=FD.me;if(!me)return'Pick a nickname to be on it.';if(!wlOn())return"You're not on it.";
 if(n<WL_MIN)return`You show after ${WL_MIN} ranked games${s==='s'?' this season':''}. You have ${n}.`;
 const i=D?D.rows.findIndex(x=>x.uid===me.uid):-1,T=D?D.rows.length:0;return i>=0?`YOU: ${fdOrd(i+1)} of ${T>=WL_TOP?'the top '+WL_TOP:T}`:T>=WL_TOP?`YOU: below the top ${WL_TOP}`:'You show after your next ranked game.'}
function wlHtml$(){const s=wlSub(),D=WL.d[s],me=FD.me&&FD.me.uid,rep=new Set(fdCache().wr||[]);
 const row=(x,i)=>{const mine=x.uid===me,k=rkKey(x.r),col=RKBD.R[k],n=!mine&&fdBad(x.n)?'PLAYER':x.n;
  return`<li class="fdr${mine?' fdme':''}" style="--rkh:${col[2]};--rkd:${col[3]}"><span class="fdn fdp${i<3?i+1:''}">${i+1}</span>${rkBadgeK(k,40)}<span class="fdt"><b>${hmEsc(n)}</b><small class="rknm">${fdRankLine(1,x.r)} · ${x.g} games</small></span>${mine?'<span class="fdyou">YOU</span>':rep.has(x.uid)?'<span class="wlrp">Reported</span>':WL.sure===x.uid?`<button class="btn xs dax" data-wl="rep2" data-u="${hmEsc(x.uid)}">REPORT NAME?</button>`:`<button type="button" class="rklink wlr" data-wl="rep" data-u="${hmEsc(x.uid)}" aria-label="Report the name ${hmEsc(n)}">Report</button>`}</li>`};
 const body=WL.err==='soon'?'<p class="fdsoon">The world board is coming soon.</p>':WL.err?'<p class="rksub">'+(CQ.shut('r')?CQ.TXT:'Needs internet.')+'</p><div class="row"><button class="btn alt" data-wl="again">TRY AGAIN</button></div>':!D||D.k!==wlKey()?'<p class="rksub">Loading...</p>'
  :D.rows.length?`<ul class="fdl">${D.rows.map(row).join('')}</ul>`:`<p class="rksub">Nobody is on it yet. Players show after ${WL_MIN} ranked games${s==='s'?' this season':''}.</p>`;
 return`<section class="rkc fdlb wlc"><div class="wltop">${wlTabs()}${wlKey()?wlSeg('Time','sub',[['s','THIS SEASON'],['a','ALL TIME']],s):''}</div>
  <div class="wlme"><b>${wlYou()}</b>${FD.me?`<span class="wlsh"><span>Show me on the world board</span>${wlOnOff()}</span>`:''}</div>${WL.msg?`<div class="rkmsg" role="status">${hmEsc(WL.msg)}</div>`:''}${FD.me&&!wlOn()?'<small class="wlnt">When it is on, everyone who is signed in sees your nickname, rank, rating and games. Never your email.</small>':''}${body}</section>`}
/* SETTINGS > YOUR ACCOUNT: the same switch (once there is a nickname) */
function wlRow$(){try{if(!fdMyNick())return'';const on=wlOn(),b=(v,t,x)=>`<button type="button" class="btn xs ${x?'sel':'alt'}" data-wl="on" data-v="${v}">${t}</button>`;
 return`<div class="wlset"><span>Show me on the world board</span><span class="tgo" hidden>${b(1,'ON',on)}${b(0,'OFF',!on)}</span><button type="button" class="tgl" role="switch" aria-checked="${on}" aria-label="Show me on the world board"><i></i></button></div><div class="sm spdn" role="status">${WL.msg?hmEsc(WL.msg):'Everyone who is signed in sees your nickname, rank, rating and games. Never your email.'}</div>`}catch(e){return''}}
function wlPaint(){try{if(fdOvOn('fd')&&!FD.nick&&(FD.st==='ok'||FD.st==='nick')&&WL.tab==='w'){const e=document.querySelector('#fd .wlc .fdl'),c=document.querySelector('#fd .wlc'),y=e?e.scrollTop:0,z=c?c.scrollTop:0;const i=$('fdin');if(i)FD.add=i.value;const q=$('fdnk'),qv=q&&q.value;fdDraw();
  if(q&&$('fdnk'))$('fdnk').value=qv;const f=document.querySelector('#fd .wlc .fdl'),d=document.querySelector('#fd .wlc');if(f)f.scrollTop=y;if(d)d.scrollTop=z}}catch(e){quiet('wl:wlPaint',e)}try{acPaint()}catch(e){quiet('wl:wlPaint',e)}}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-wl]');if(!b)return;const a=b.dataset.wl,v=b.dataset.v;
 if(a==='tab'){if(v===WL.tab)return;WL.tab=v;WL.msg='';WL.sure='';const i=$('fdin');if(i)FD.add=i.value;fdDraw();if(v==='w')wlLoad();const f=document.querySelector('#fd [data-wl="tab"].on');if(f)f.focus({preventScroll:true})}
 else if(a==='sub'){WL.sub=v;WL.msg='';WL.sure='';wlPaint();wlLoad()}
 else if(a==='on'){if((v==='1')!==wlOn())wlSet(v==='1')}
 else if(a==='again')wlLoad(true);
 else if(a==='rep'){WL.sure=b.dataset.u;WL.msg='';wlPaint()}else if(a==='rep2')wlReport(b.dataset.u)}catch(x){quiet('wl:on click',x)}});
{const o0=fdOpen;fdOpen=function(){WL.msg='';WL.sure='';const r=o0.apply(this,arguments);if(WL.tab==='w')Promise.resolve(r).then(()=>{if(FD.st==='ok'||FD.st==='nick')wlLoad()});return r}}
{const a0=acRefresh;acRefresh=function(){if(!acEmail()){WL.d={};WL.msg='';WL.tab='f'}return a0.apply(this,arguments)}}
/* DELETE MY ACCOUNT: my entries and my reports, before the profile goes (the rules without #456 know neither: only when I was ever on the board, and quietly for the reports) */
{const w0=fdWipe;fdWipe=async function(ad,uid,r){const c={ad,uid};let p=null;try{const g=await ad.get('profiles/'+uid);p=g&&g.exists?g.data:null}catch(e){quiet('wl:fdWipe',e)}
 if(p&&'wl' in p)await daTry(r,()=>wlClear(c));let l=[];try{l=await ad.listWhere('nameReports','from',uid)}catch(e){quiet('wl:fdWipe',e)}for(const d of l)await daTry(r,()=>ad.del('nameReports/'+d.id));WL.d={};return w0.apply(this,arguments)}}
try{queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{WL,fdBad,wlKey,wlS0,wlGames,wlOn,wlPush,wlSet,wlLoad,wlClear,wlHtml,wlReport})}catch(e){quiet('wl:start',e)}})}catch(e){quiet('wl:start',e)}
}
