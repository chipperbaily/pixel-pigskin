/* own names hidden (#556): 35 names stay in this file, 31 are for the others. A new name another file needs: add it to the let line, and a function also to the f=f$ line. */
let HS,devOn,hsInk,tmIsOn,tmTeam,tmSync,TM,hsVars,HS_C,hsInfo,hsLastIdx,hsBig,hsAcctInner,ttlShow,openHome,hmOpen,ttlGo,xexOpen,hsHasLg,setKey,hsSetTabs,hsSetWrap,AIT,aiLevel,aiRow,lgNameOf,stgRow,hsSetBody,openSetIf,openSet,hsSetTab;
{devOn=devOn$;tmTeam=tmTeam$;tmSync=tmSync$;hsInfo=hsInfo$;hsBig=hsBig$;ttlShow=ttlShow$;openHome=openHome$;hmOpen=hmOpen$;ttlGo=ttlGo$;xexOpen=xexOpen$;hsSetWrap=hsSetWrap$;stgRow=stgRow$;hsSetBody=hsSetBody$;openSetIf=openSetIf$;openSet=openSet$;hsSetTab=hsSetTab$;
/* ---------- v2.53 THE MENUS. HOME is the old title screen (#ttl) made permanent: v5.84 (#514): PLAY NOW, two tiles (RANKED, LEAGUES) and one small row (DAILY, PLAYBOOK, HOW TO PLAY, the gear); friends are inside RANKED. A tap closes it (show() hides it) and opens the screen; every home screen has a HOME button in its header (sh.js, data-shh). UI.hm = "the screen was opened from HOME" (no league menu, a plain header); inside a league the header is the team-color card and the league menu has seven items.
   This file holds: the team-color helpers, the league cards (MY LEAGUES and CONTINUE), SETTINGS with its four tabs (GAME, DISPLAY, DEVICE, LEAGUE), the openers for HOME and the home destinations. Nothing here writes a save except the LEAGUE tab (rename / delete) which uses the old calls. ---------- */
HS={set:'game',ren:false,del:false,home:false};
/* v3.37 DEVELOPER SWITCH: seven taps on the version number on HOME within about 3 seconds toggle DEVELOPER MODE (localStorage pp_dev, per device, default OFF). OFF hides the testing tools: DEFENSE ONLY (TEST), the difficulty detail rows, UPDATE SAVES. It touches no save, league or cloud data. */
const DEV_KEY='pp_dev',DEV_T={n:0,t:0};
function devOn$(){try{return localStorage.getItem(DEV_KEY)==='1'}catch(e){return false}}
function devTap(){const now=Date.now();if(!DEV_T.t||now-DEV_T.t>3000){DEV_T.t=now;DEV_T.n=0}DEV_T.n++;
 if(DEV_T.n>=7){DEV_T.n=0;DEV_T.t=0;const v=!devOn();try{localStorage.setItem(DEV_KEY,v?'1':'0')}catch(e){/*fine: storage*/}
  try{recToast('DEVELOPER MODE '+(v?'ON':'OFF'))}catch(e){quiet('hs:devTap',e)}try{ttlShow(true)}catch(e){quiet('hs:devTap',e)}return v}return null}
/* v3.37: a team name never breaks mid-word. It wraps at spaces (CSS); if one word is still wider than the card the text shrinks a step at a time (never below 9px). */
function hsFitAll(){try{document.querySelectorAll('#top .ttl b').forEach(el=>{if(!el.offsetParent)return;el.style.fontSize='';let n=0,fs=parseFloat(getComputedStyle(el).fontSize)||12;while(n++<6&&el.scrollWidth>el.clientWidth+1&&fs>10){fs-=1;el.style.fontSize=fs+'px'}})}catch(e){quiet('hs:hsFitAll',e)}   /* v3.46: a long league name shrinks (down to 10 px) before it is cut */
 try{document.querySelectorAll('#app .hsc .hst,#app .xps span').forEach(el=>{if(!el.offsetParent)return;el.style.fontSize='';let n=0,fs=parseFloat(getComputedStyle(el).fontSize)||12;while(n++<8&&el.scrollWidth>el.clientWidth+1&&fs>9){fs-=1;el.style.fontSize=fs+'px'}})}catch(x){quiet('hs:hsFitAll',x)}}
let hsFitT=0;try{new MutationObserver(()=>{clearTimeout(hsFitT);hsFitT=setTimeout(hsFitAll,30)}).observe(document.body||document.documentElement,{childList:true,subtree:true})}catch(x){quiet('hs:start',x)}
document.addEventListener('click',e=>{try{if(e.target.closest&&e.target.closest('#ttl .hsv'))devTap()}catch(x){quiet('hs:on click',x)}});   /* home = SETTINGS was opened from HOME (no LEAGUE tab) */
hsInk=c=>{try{return cRat(c,'#ffffff')>=cRat(c,'#10131c')?'#ffffff':'#10131c'}catch(e){return'#ffffff'}};   /* white or dark text, whichever reads better on the team's primary color */
/* v5.10 (#225 B) TEAM COLORS: an ON/OFF trim on top of any theme (SETTINGS > SCREEN, key pixelPigskin.teamcol, default OFF). When ON, the header bar and its accent stripe (HOME too), the yellow primary button, the selected-tab mark and the game scoreboard's bottom stripe take your team's colours. Every colour goes through tcPick (hb.js, the same function as tkS): text on it reaches 4.5:1, the scoreboard stripe 3:1; else the team's other colour; else the theme's own. Team: the league you are in; on HOME and in QUICK GAME the HOME league card's team; with no league your quick-game team; with none, off. */
tmIsOn=()=>{try{return !!setGet('teamcol')}catch(e){return false}};
function tmTeam$(){try{if(TM.over!==undefined)return TM.over;   /* the tests' sample team */
  const home=!S||!!(typeof UI!=='undefined'&&UI.hm),qg=!!(S&&S.sbx);
  if(S&&!home&&!qg)return myC();
  try{const l=hsLastIdx(rdVis());if(l){const i=hsInfo(l);if(i&&i.col&&(i.col.c||i.col.d))return i.col}}catch(e){quiet('hs:tmTeam$',e)}
  if(qg)return myC();
  return null}catch(e){return null}}
const TM_VARS=['--c-y','--c-btnsh','--kt-sel','--tm-sb'];
const tmHex=s=>{s=String(s).trim();if(/^#[0-9a-f]{3}$/i.test(s))return'#'+[...s.slice(1)].map(x=>x+x).join('');const m=s.match(/^rgba?\(([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)/);if(m)return'#'+[m[1],m[2],m[3]].map(v=>Math.round(+v).toString(16).padStart(2,'0')).join('');return/^#[0-9a-f]{6}$/i.test(s)?s:'#ffffff'};
const tmMix=(c,t)=>{try{const[r,g,b]=hexRGB(hx6(c));return'#'+[r,g,b].map(v=>Math.round(v*(1-t)).toString(16).padStart(2,'0')).join('')}catch(e){return c}};
function tmSync$(){try{const h=document.documentElement,col=tmIsOn()?tmTeam():null;
  TM_VARS.forEach(v=>h.style.removeProperty(v));
  if(!col){h.classList.remove('tm');TM.col=null;return}
  const cs=getComputedStyle(h),ink=(cs.getPropertyValue('--kt-selink')||'#ffffff').trim()||'#ffffff',set=(v,x)=>{if(x)h.style.setProperty(v,x)};
  const y=tcPick(col,'#111111',4.5,.4,null);set('--c-y',y);if(y)set('--c-btnsh',tmMix(y,.45));   /* the button's text is #111 */
  set('--kt-sel',tcPick(col,tmHex(ink),4.5,.4,null));   /* the selected tab's own ink stays */
  set('--tm-sb',tcPick(col,'#10131c',3,.4,null));      /* the stripe on the dark scoreboard */
  h.classList.add('tm');TM.col=col}catch(e){quiet('hs:tmSync$',e)}}
TM={col:null,over:undefined};
hsVars=col=>{const c=(col&&col.c)||'#3b7cff',d=(col&&col.d)||'#163a8c';const k=hsInk(c);return`--tcp:${c};--tcs:${d};--tci:${k};--tcb:${k==='#ffffff'?'rgba(0,0,0,.4)':'rgba(255,255,255,.62)'}`};   /* v3.80: --tcb backs the small buttons on the team color, so their text keeps 4.5 to 1 on a mid-tone color */
/* one league's card facts (team, league, week, record, kind, colors) from its index entry: the open league is read live, any other from its save (cached by the time it was written) */
HS_C={};
function hsInfo$(e){
 const k=e.id+'|'+(e.upd||0)+'|'+(S&&S.id===e.id?'live':'')+'|'+(poRecOn()?1:0);if(!(S&&S.id===e.id)&&HS_C[k])return HS_C[k];
 let d=S&&S.id===e.id?S:null;if(!d){try{d=parseSave(lsGet(SLOT+e.id))}catch(x){d=null}}
 let col=COLORS[0],wk='SEASON '+e.season;
 if(d){try{const L=d.lg||(d.std?stdView(d):null);col=L&&L.teams&&L.teams[L.me|0]?L.teams[L.me|0].col:(d.col||COLORS[d.ci|0]);if(L)wk=(L.champ!=null||d.over)?(L.champ!=null&&L.champ===(L.me|0)?'CHAMPIONS':'SEASON COMPLETE'):d.phase==='reg'||d.phase==null?'WEEK '+(((d.week|0)||0)+1):'PLAYOFFS'   /* v4.80 (#183 item 8): after the final the card says CHAMPIONS or SEASON COMPLETE until NEXT SEASON */}catch(x){quiet('hs:hsInfo$',x)}}
 let rec=e.w+'-'+e.l+(e.t?'-'+e.t:'');try{const L=d&&(d.lg||(d.std?stdView(d):null)),me=L?L.me|0:0,R=L&&L.rec&&L.rec[me];if(R){if(poRecOn())rec=hbRecP(L,me,R);else if(poMine(d)&&!d.over&&wk==='PLAYOFFS'){const p=poRecOf(L,me);wk='PLAYOFFS '+hbRec(p||{w:0,l:0,t:0})}}}catch(x){quiet('hs:hsInfo$',x)}   /* v5.13 (#232): ON = one record; OFF, during the playoffs, the week label carries the playoff record (the card is one line on a sideways phone) */
 const r={team:e.team,league:e.name,wk,rec,tag:e.lk?'LINKED':/CLASSIC/.test(e.fmt||'')?'SIMPLE':e.dp==='full'?'FULL':hsKind(d),col,id:e.id};
 if(!(S&&S.id===e.id))HS_C[k]=r;return r}
/* v4.74 (#156): a Standard league's tag is its own type (8 TEAMS, 32 TEAMS, COLLEGE), not STANDARD (that word is a play style) */
function hsKind(d){try{const L=d&&d.std;if(!L)return'LEAGUE';const sh=L.shape;if(!sh)return(L.teams?L.teams.length:8)+' TEAMS';if(sh.k==='COLLEGE')return'COLLEGE';return(L.teams?L.teams.length:0)+' TEAMS'}catch(e){return'LEAGUE'}}
const hsSub=i=>sc(hmEsc(i.league))+' · <span class="nwr">'+sc(i.wk+' · '+i.rec).replace(/ /g,'\u00a0')+'</span>';   /* v3.80: and no break inside the record either ("0-0" broke at the hyphen in the light theme at 390 px) */   /* v3.37: the week and the record stay together (no break inside "week 1 · 0-0") */
queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{hsKind,SET_REG,musFan:k=>musFan(k),hsInfo:e=>hsInfo(e)})}catch(e){quiet('hs:start',e)}});
hsLastIdx=ix=>(ix||rdVis()).slice().sort((p,q)=>(q.upd||0)-(p.upd||0))[0]||null;
/* a team-color league card; the tag is only for MY LEAGUES */
function hsCard(e,attr,tag){const i=hsInfo(e);
 return`<button type="button" class="hsc" ${attr}="${e.id}" style="${hsVars(i.col)}"><span class="hst">${hmEsc(i.team)}</span><span class="hsl">${hsSub(i)}</span>${tag?(acIsMine(e)?`<span class="hsg">IN YOUR ACCOUNT · ${acMark(e)}</span>`:`<span class="hsg">${i.tag}</span><span class="hsm">${acMark(e)}</span>`):''}</button>`}   /* the marker is the v2.43 one: ON THIS PHONE, or ON THIS PHONE - IN YOUR ACCOUNT for a linked league in the account */
/* v3.37 MY LEAGUES: a big team-color card per league: team, league, format and where it is saved, the record and the place in the division, the next game. Only what the save already stores. */
const hsOrd=n=>n+(['th','st','nd','rd'][(n%100>10&&n%100<14)?0:n%10<4?n%10:0]);
function hsMore(e){
 try{
  let d=S&&S.id===e.id?S:null;if(!d){try{d=parseSave(lsGet(SLOT+e.id))}catch(x){d=null}}
  if(!d)return{place:'',next:''};
  const L=d.lg||(d.std?stdView(d):null);if(!L||!L.teams)return{place:'',next:''};
  const me=L.me|0,t=L.teams[me],R=L.rec||[],g=r=>r?(r.w||0)+(r.l||0)+(r.t||0):0;
  let place='';
  if(R[me]&&g(R[me])>0){
   const multi=L.div&&L.div.length>1&&t.div!=null,same=L.teams.map((x,i)=>i).filter(i=>L.teams[i].conf===t.conf&&(!multi||L.teams[i].div===t.div));
   const pct=i=>{const r=R[i]||{};return g(r)?((r.w||0)+.5*(r.t||0))/g(r):0},df=i=>((R[i]||{}).pf||0)-((R[i]||{}).pa||0);
   same.sort((a,b)=>pct(b)-pct(a)||df(b)-df(a)||a-b);
   const nm=multi?L.div[t.div]:(L.conf&&L.conf[t.conf])||'';
   place=hsOrd(same.indexOf(me)+1)+(nm?' in '+String(nm).toLowerCase().replace(/(^|[ -])([a-z])/g,(m,a,b)=>a+b.toUpperCase()):'')}
  let next='';
  const chp=L&&L.champ!=null?L.champ:(L&&L.po&&L.po.champ!=null?L.po.champ:null);   /* v4.80 (#183 item 8): after the final, CHAMPIONS (or Season complete) until NEXT SEASON, not "Playoffs" */
  if(chp!=null&&!d.over)next=chp===me?'Champions':'Season complete';
  else if(d.over)next='Season complete';
  else if(d.phase==='playoff')next='Playoffs';
  else{
   let opp=-1,home=null;
   if(d.std){const c=lnCur(d);if(c){opp=c.opp;home=c.home;if(c.po)next='Playoffs'}}
   else if(d.lg&&d.lg.sched&&d.lg.sched[d.week|0]){for(const p of d.lg.sched[d.week|0]){if(p[0]===me){opp=p[1];home=true}else if(p[1]===me){opp=p[0];home=false}}}
   if(!next&&opp>=0&&L.teams[opp])next='Week '+(((d.week|0)||0)+1)+' · '+(home===false?'at ':'vs ')+L.teams[opp].name}
  return{place,next}
 }catch(x){return{place:'',next:''}}}
function hsBig$(e,attr){const i=hsInfo(e),m=hsMore(e);
 return`<button type="button" class="hsc hsb" ${attr}="${e.id}" style="${hsVars(i.col)}"><span class="hst">${hmEsc(i.team)}</span><span class="hsl">${sc(hmEsc(i.league))}</span><span class="hsr">${hmEsc(i.rec)}${m.place?' · '+hmEsc(m.place):''}</span>${m.next?`<span class="hsn">${hmEsc(m.next)}</span>`:''}<span class="hsm">${acIsMine(e)?'IN YOUR ACCOUNT':i.tag} · ${acMark(e)}</span></button>`}
/* ----- HOME ----- */
/* v2.67: HOME shows who is signed in (or a SIGN IN button, only where signing in works) and the version */
hsAcctInner=()=>{try{const em=acEmail();if(ACC.busy)return`<span class="sm">${sc('WORKING...')}</span>`;if(em)return`<span class="sm">${acWho(em,true)}</span>${fdMyNick()===''?fdNickBtn('home'):''}`;if(acOk())return`${ACC.fail?`<span class="hsaf" role="alert"><span class="hsafl">${hmEsc(ACC_FAILTXT)}</span><span class="hsafs">Sign-in didn't finish. Try Safari or Chrome.</span><button class="hsax" data-ac="fx" aria-label="Close this message">X</button></span>`:''}${HS.sin?`<span class="sm ac13">You must be 13 or older to sign in.</span><button class="btn xs alt" data-ac="in">SIGN IN WITH GOOGLE</button><button type="button" class="hsshr sm" data-hsin="0">Cancel</button>`:`<button type="button" class="hsshr sm" data-hsin="1">Sign in</button>`}`}catch(e){quiet('hs:hsAcctInner',e)}return''};   /* v4.58 (#136): sign-in is a small link; the age line is in the sign-in step */
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-hsin]');if(!b)return;HS.sin=b.dataset.hsin==='1';ttlShow(true)}catch(x){quiet('hs:on click',x)}});
/* v4.58 (#136): INSTALL is a one-line hint on HOME, shown in 3 sessions at most, then never (INSTALL or the x ends it at once) */
const HINST_K='pixelPigskin.insthint';
function hsInstHint(){try{if(!instOn())return'';let n=+(lsGet(HINST_K)||0);if(!sessionStorage.getItem('pp.ih')){if(n>=3)return'';n++;lsSet(HINST_K,String(n));sessionStorage.setItem('pp.ih','1')}
 const act=pwaEv?`<button type="button" class="hsshr sm" data-inst="go">Install</button>`:`<a class="hsshr sm" href="welcome.html#install" target="_blank" rel="noopener" data-inst="how">How to install</a>`;
 return`<div class="sm hsih" role="note">Add it to your home screen: full screen, works offline. ${act}<button type="button" class="hsihx" data-inst="no" aria-label="Hide this hint">×</button></div>`}catch(e){return''}}   /* v4.10: the 13+ line under the sign-in button (#45) */   /* v3.51: a redirect sign-in that came back signed out says so on HOME */
/* v4.31: the level PLAY NOW really plays at (tu.js ezDrop: two levels below at 5 and under), in the same words as the league screen (df.js lvNext) */
const hsFirstLv=()=>{try{const d=Math.round(XH.diff||5);return lvTxt(Math.max(1,d-(d<=5?2:1)))}catch(e){return'AMATEUR · 3'}};
/* v5.84 (#514): the line under PLAY NOW: the level and the engine */
const hsPnSub=pn=>(pn?(setRaw('style')?hsFirstLv()+' (first game)':'Your first game'):lvTxt(XH.diff))+' · '+(!pn&&n3Pick()==='new'?N3.label:N3.old);
function ttlShow$(force){try{if(OL.pre)return;try{tmSync()}catch(e){quiet('hs:ttlShow$',e)}if(!force&&(navigator.webdriver||/jsdom/i.test(navigator.userAgent))&&!window.__TITLE)return;
  const e=ttlEl(),ix=rdVis(),last=hsLastIdx(ix),pn=tutPlayNow();   /* v3.40: PLAY NOW on a phone with no leagues until the tutorial was done or skipped */
  const ci=last?hsInfo(last):null;
  e.innerHTML=`<div class="ttw">${olHomeCard()}<h1 class="ttn">PIXEL PIGSKIN</h1><div class="tts">FOOTBALL</div>${foHomeHtml()}
  <button class="btn ttnow" data-tt="${pn?'now':'qp'}"><span>PLAY NOW</span><small class="lvpn">${hsPnSub(pn)}</small></button>
  <div class="hstls">${rkHomeBtn()}<button type="button" class="btn alt hstl hslg" data-tt="lg"><svg viewBox="0 0 34 30" width="30" height="27" aria-hidden="true"><path d="M5 26V12M13 26V6M21 26V15M29 26V9" stroke="currentColor" stroke-width="4" stroke-linecap="round" fill="none"/></svg><span>LEAGUES</span><small>${ci?sc(ci.wk+' · '+ci.rec):'Start a season'}</small></button></div>
  <div class="hsbar"><div class="hsnav">${dlHomeBtn()}${!styShows('book')?'':'<button class="btn alt" data-tt="pb">PLAYBOOK</button>'}<button class="btn alt" data-tt="help">HOW TO PLAY</button><button class="btn alt hsgear" data-tt="set" aria-label="Settings"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M19.4 13a7.5 7.5 0 0 0 0-2l2.1-1.6-2-3.5-2.5 1a7.6 7.6 0 0 0-1.7-1L15 3h-4l-.4 2.7a7.6 7.6 0 0 0-1.7 1l-2.5-1-2 3.5L6.6 11a7.5 7.5 0 0 0 0 2l-2.1 1.6 2 3.5 2.5-1a7.6 7.6 0 0 0 1.7 1L11 21h4l.4-2.7a7.6 7.6 0 0 0 1.7-1l2.5 1 2-3.5zM13 15.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7z"/></svg></button></div>
  <div class="hsf"><span class="hsa">${hsAcctInner()}</span><span class="hsv sm">${sc('V'+APP_VERSION)}${IS_BETA?' <b class="betat">BETA</b>':''}${devOn()?' <b class="devm">DEV</b>':''}</span><button type="button" class="hsshr sm" data-shr="go">Share the game</button></div></div>${hsInstHint()}${pbAskHtml()}</div>`;   /* v4.25: SHARE is a small link by the version (no QR button on HOME) */
  e.classList.add('on');foPaintAll(e);try{acWarmSoon()}catch(x){quiet('hs:ttlShow$',x)}try{nvBar()}catch(x){quiet('hs:ttlShow$',x)}   /* v3.54: get sign-in ready after HOME is drawn */
  const b=e.querySelector('.btn');if(b)try{b.focus({preventScroll:true})}catch(x){quiet('hs:ttlShow$',x)}}catch(x){quiet('hs:ttlShow$',x)}}
function openHome$(){try{if(S&&!S.sbx)save()}catch(e){quiet('hs:openHome$',e)}UI.hm=true;HOME.tab=rdVis().length?'lg':'new';HOME.del=null;HOME.join=null;HOME.ret=null;renderHome();show('menu');ttlShow(true)}
/* the home destinations: each one hides HOME (show() does), marks the screen as a home screen (UI.hm) and opens the same screen the league menu uses */
function hmOpen$(k){ttlHide();UI.hm=true;HOME.del=null;HOME.join=null;HOME.ret=null;
 if(k==='lg'||k==='new'){HOME.tab=k;renderHome();show('menu')}
 else if(k==='ex')xexOpen();
 else if(k==='pb'){hsEnsureS();BOK.sub='bo';openBook()}
 else if(k==='help')openHelp();
 else if(k==='set'){HS.set='play';HS.home=true;openSet()}
 try{const b=document.querySelector('#top button[data-shh]');if(b)b.focus({preventScroll:true})}catch(e){quiet('hs:hmOpen$',e)}}
function ttlGo$(a){try{
 if(a==='now'){styFirst(tutGo);return}   /* v3.40 */
 if(a==='ex'){try{lsSet(QS_KEY,'1')}catch(x){/*fine: storage*/}}   /* the first-launch pulse stops after the first tap */
 if(a==='qp'){if(xhQsDone()){hmOpen('ex');return}ttlHide();UI.hm=true;XH.fromHome=1;xhQuick();return}   /* v5.47 (#359, owner: "not getting options for exhibition game"): after the first quick game, HOME's QUICK PLAY opens the QUICK PLAY set-up (KICK OFF, the opponent, level, CLASSIC / NEW), and leaving a game lands back there; only the very first quick game still kicks off at once */
 if(a==='rk'){rkOpen();return}   /* v5.16 (#248) */   /* v5.14 (#245) */   /* v4.58 (#136): HOME's QUICK PLAY goes straight to kickoff (random opponent, today's settings) */
 hmOpen(a)}catch(x){try{openMenu()}catch(y){quiet('hs:ttlGo$',y)}}}
/* the PLAYBOOK on HOME needs a league object to hang the designer on when no league is open: a throwaway one (never saved), like the exhibition's */
function hsEnsureS(){if(S)return;try{S=lgNew(lgMake('PLAYBOOK','NFL'),0,true);S.sbx=1}catch(e){quiet('hs:hsEnsureS',e)}}
/* EXHIBITION: from a league it is set to that league, from HOME to the league last played (or a built-in set with no league) */
function xexOpen$(){
 try{const sv=xhSaved();if(!UI.hm&&S&&S.id&&sv.some(e=>e.id===S.id)){if(XH.src!==S.id){XH.src=S.id;XH.me=null;XH.opp=null}}
  else if(UI.hm){const l=hsLastIdx(sv);if(l&&sv.some(e=>e.id===l.id)&&XH.src!==l.id){XH.src=l.id;XH.me=null;XH.opp=null}else if(!l&&XH.src!=='NFL'&&XH.src!=='COL'){XH.src='NFL';XH.me=null;XH.opp=null}}}catch(e){quiet('hs:xexOpen$',e)}
 HOME.tab='ex';HOME.del=null;show('xex');renderHome()}
/* ----- SETTINGS: GAME, DISPLAY, DEVICE and (inside a league) LEAGUE ----- */
hsHasLg=()=>!HS.home&&!!(S&&!S.sbx);
/* v4.38 (bulletin #93, owner: "maybe it would be better to have the categories running on the left, like league screen... display/sound is a bad title"): SETTINGS categories,
   shown as a rail on the left (hsSetWrap). Old keys still work: game -> PLAY, disp -> SCREEN. In a game ACCOUNT and LEAGUE are left out. */
/* v5.84 (#514): by topic. CAMERA holds every camera; STADIUM OPTIONS shows with STADIUM, LEAGUE once you have a league */
const SET_CATS=[['play','PLAY'],['cam','CAMERA'],['new','STADIUM OPTIONS'],['lg','LEAGUE'],['scr','LOOK'],['snd','SOUND'],['acct','ACCOUNT'],['dev','DEVICE'],['dvp','DEVELOPER']],SET_OLD={game:'play',disp:'scr',call:'play'};
setKey=k=>SET_OLD[k]||k;
hsSetTabs=inGame=>SET_CATS.filter(([k])=>(k!=='new'||n3SetOn())&&(k!=='lg'||hsHasLg()||(!rkInGame()&&rdVis().length>0))&&(k!=='dvp'||devOn()&&(!inGame||!!setRows('dvp')))&&!(inGame&&k==='acct'));
/* v4.40: label | control | (i); a control that doesn't fit goes under the label, the (i) stays up (.cw) */
function crowFit(root){try{(root||document).querySelectorAll('.setw .crow').forEach(r=>{r.classList.remove('cw');r.classList.add('cmz');const c=[...r.children].find(x=>!x.classList.contains('stl')&&!x.classList.contains('stI')),l=r.querySelector('.stl');
 const need=c?c.scrollWidth:0,lw=l?Math.min(l.scrollWidth,120):0;r.classList.remove('cmz');if(need>r.clientWidth-52-lw)r.classList.add('cw')})}catch(e){quiet('hs:crowFit',e)}}
new MutationObserver(()=>{if(crowFit.t)return;crowFit.t=requestAnimationFrame(()=>{crowFit.t=0;crowFit(document.getElementById('gset'));crowFit(document.getElementById('pzs'))})}).observe(document.body,{childList:true,subtree:true});
window.addEventListener('resize',()=>{crowFit()});
/* v4.57 (#135), v5.84 (#514): CASUAL settings = one short page; MORE OPTIONS opens the topics */
const CAS_SET=['style','engine','level','sound','vol.music'];
function hsCasBody(inGame){const rows=(rkInGame()?['speed','rkcam','sound','vol.music']:CAS_SET).map(id=>{const e=SET_REG.find(x=>x.id===id);if(!e||!e.row||(e.if&&!e.if()))return'';try{return e.row()}catch(x){return''}});
 return stgPretty(`<div class="stg">${rows.join('')}</div>${rsdRow('play')}`,'cas',inGame)+`<div class="stk"><button type="button" class="btn alt" data-hsmore="1">MORE OPTIONS</button><p class="sm stmore">Cameras, kicks, play calling, looks, sign-in and more.</p></div>`}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-hsmore]');if(!b)return;HS.more=b.dataset.hsmore==='1';
 if(document.getElementById('pzs')&&document.getElementById('pzs').classList.contains('on'))pzSetDraw();else openSet();const s=$('gset');if(s)s.scrollTop=0}catch(x){quiet('hs:on click',x)}});
function hsSetWrap$(t,inGame,attr){t=setKey(t);const cats=hsSetTabs(inGame);if(!cats.some(x=>x[0]===t))t=cats[0][0];
 if(styShows('simpleSettings')&&!HS.more)return`<div class="setw setcas"><div class="setb">${hsCasBody(inGame)}</div></div>`;
 return`<div class="setw"><nav class="setr" aria-label="Settings categories">${cats.map(([k,l])=>`<button type="button" class="${k===t?'on':''}" ${attr}="${k}" aria-current="${k===t?'page':'false'}">${l}</button>`).join('')}</nav><div class="setb">${hsSetBody(t,inGame)}${styShows('simpleSettings')?`<div class="stk"><button type="button" class="btn alt" data-hsmore="0">FEWER OPTIONS</button></div>`:''}</div></div>`}
/* v2.94 AI TRAINING: how fast the other teams improve = rules.up.aiPct (LOW 0.5, NORMAL 0.8, HIGH 1.0). A local league can change it; a linked or account league shows it (its rules live in the cloud copy). */
AIT=[['LOW',0.5],['NORMAL',0.8],['HIGH',1]];
aiLevel=s=>{const u=s&&s.std&&s.std.rules&&s.std.rules.up;if(!u)return null;return(AIT.reduce((b,x)=>Math.abs(x[1]-u.aiPct)<Math.abs(b[1]-u.aiPct)?x:b,AIT[1]))[0]};
aiRow=s=>{const lv=aiLevel(s);if(!lv)return'';const hint=`<div class="sm spdn">${sc(`HOW FAST THE OTHER TEAMS IMPROVE.${s.lnk?' SET WHEN THE LEAGUE WAS MADE.':''}`)}</div>`;
 return`<div class="stw"><div class="row"><span class="sm">${sc(`COMPUTER TEAMS IMPROVE`)}</span>${s.lnk?`<span class="sm">${sc(lv)}</span>`:AIT.map(x=>`<button class="btn xs ${lv===x[0]?'sel':'alt'}" data-ai="${x[0]}" aria-pressed="${lv===x[0]}">${x[0]}</button>`).join('')}</div>${hint}</div>`};
/* v3.43 AGING ON / OFF for the open league (lg-std 1.10 setAging). Changed between seasons only (before the season's first game); a linked league shows it. */
const ageRow=s=>{if(!s||!s.std||!s.std.rules)return'';const on=s.std.rules.age!==false,can=!s.lnk&&s.phase==='reg'&&(s.week|0)===0&&!s.over;
 return`<div class="stw agw"><div class="row"><span class="sm">${sc(`AGING`)}</span>${can?[[1,'ON'],[0,'OFF']].map(([v,t])=>`<button class="btn xs ${on===!!v?'sel':'alt'}" data-ag="${v}" aria-pressed="${on===!!v}">${t}</button>`).join(''):`<span class="sm">${on?'ON':'OFF'}</span>`}</div><div class="sm spdn">${on?'Players grow, peak, decline and retire.':'Players keep their age and ratings every season and nobody retires.'}${can?'':s.lnk?' Set when the league was made.':' You can change it between seasons.'}</div></div>`};
function hsLgBody(){
 const s=S;let h=`<div class="card hbw"><h3>THIS LEAGUE</h3>
 <div class="stw"><div class="row"><span class="sm">${sc(`DRIVE`)}</span><button class="btn xs ${s.flip!==false?'alt':'sel'}" data-dir="0">RIGHT &gt;</button><button class="btn xs ${s.flip!==false?'sel':'alt'}" data-dir="1">&lt; LEFT</button></div><div class="sm spdn">${sc(`WHICH WAY YOUR OFFENSE DRIVES ON SCREEN.`)}</div></div>
 <div class="stw"><div class="row"><span class="sm">${sc(`LEVEL`)}</span><button class="btn xs alt" data-dl="-1">-</button><span class="sm lvnm">${lvLab(dName())}</span><button class="btn xs alt" data-dl="1">+</button></div><div class="sm spdn lvwhat">${hmEsc(LV_WHAT+' '+lvLab(dName())+': '+(LV_LINE[dName()]||''))}</div></div>
 ${devOn()?`<div class="stw"><div class="row"><span class="sm">${sc(`DEFENSE`)}</span><button class="btn xs alt" data-dd="-1">-</button><span class="sm">${sc(DD()>0?'+'+DD():DD()===0?'0 NORMAL':String(DD()))}</span><button class="btn xs alt" data-dd="1">+</button></div><div class="sm spdn">${sc(`HOW GOOD YOUR DEFENDERS ARE, -5 TO +5. + MAKES THEM FASTER, QUICKER TO REACT AND BETTER AT THE PASS RUSH. - MAKES THEM WORSE. 0 IS THE NORMAL GAME. IT DOES NOT CHANGE HOW MUCH THE OTHER TEAM SCORES.`)}</div></div>`:''}   ${''/* v3.55: DEFENSE and OPPONENT DRIVES are tuning rows: developer switch only */}
 ${s.std?`<div class="stw"><div class="row"><span class="sm">${sc(`HELP FOR A WEAK TEAM`)}</span><button class="btn xs ${stdRelief()?'sel':'alt'}" data-rl="1">ON</button><button class="btn xs ${stdRelief()?'alt':'sel'}" data-rl="0">OFF</button></div><div class="sm spdn">${sc(`IF YOUR TEAM IS WEAKER THAN THE LEAGUE AVERAGE, OPPONENTS PLAY A LITTLE SOFTER. TAKES EFFECT NEXT DRIVE.`)}</div></div>`:''}
 ${aiRow(s)}
 ${ageRow(s)}
 ${lgEngRow(s)}
 ${kpRow(s)}
 ${devOn()?`<div class="stw"><div class="row"><span class="sm">${sc(`OPPONENT DRIVES`)}</span><button class="btn xs ${drvPref()?'sel':'alt'}" data-dv="1" aria-pressed="${drvPref()}">NEW</button><button class="btn xs ${drvPref()?'alt':'sel'}" data-dv="0" aria-pressed="${!drvPref()}">CLASSIC</button></div><div class="sm spdn">${sc(`NEW PLAYS THE OPPONENT LIKE A REAL TEAM: A PASSING TEAM THROWS, A RUNNING TEAM RUNS. CLASSIC IS THE OLD WAY. STARTS WITH YOUR NEXT GAME.`)}</div></div>`:''}
 <div class="stw"><div class="row"><span class="sm">${sc(`QUARTER`)}</span>${[60,90,150].map(q=>`<button class="btn xs ${s.qLen===q?'sel':'alt'}" data-q="${q}">${q} s</button>`).join('')}</div><div class="sm spdn">${sc(`HOW LONG EACH QUARTER RUNS.`)}</div></div></div>`;
 if(s.lnk)h+=`<div class="card hbw"><h3>LINKED LEAGUE</h3><p class="sm">${sc(`JOIN CODE ${hmEsc(s.lnk.code)}`)}</p><p class="sm">${sc(`LAST SYNCED ${lnClock(s.lnk.lastSync)}`)}</p><div class="row">${lnBtn('sync','SYNC NOW','xs alt',LNK.busy?'disabled':'')}${LNK.sure==='leave'?lnBtn('leave2','SURE? LEAVE','xs alt')+lnBtn('leave0','NO','xs alt'):lnBtn('leave','LEAVE LEAGUE','xs alt')}</div></div>`;
 if(s.std&&s.std.dp==='std'&&!s.lnk)h+=xoUpCard();   /* v2.60: UPGRADE TO FULL */
 const rn=HS.ren&&!s.lnk;
 h+=`<div class="card hbw"><h3>THIS LEAGUE'S SAVE</h3>${rn?`<div class="row"><span class="sm">${sc(`NEW NAME`)}</span><input id="rnn" maxlength="16" value="${hmEsc(lgNameOf(s))}" style="width:13em" aria-label="League name"><button class="btn xs" data-hs="rensave">SAVE</button><button class="btn xs alt" data-hs="rencancel">CANCEL</button></div>`
  :`<div class="row">${s.lnk?'':'<button class="btn alt" data-hs="ren">RENAME</button>'}${s.lnk||!(s.lg&&s.lg.teams)?'':'<button class="btn alt" data-hs="cpy">COPY LEAGUE</button>'}<button class="btn alt" data-bk="hubfile">SAVE TO A FILE</button>${devOn()?'<button class="btn alt" data-bk="hubexp">BACK UP (CODE OR FILE)</button>':''}<button class="btn alt" data-hs="del">${HS.del?'SURE? DELETE LEAGUE':'DELETE LEAGUE'}</button>${HS.del?'<button class="btn alt" data-hs="delno">NO</button>':''}${acCanMove(s)&&!HS.acSure?`<button class="btn alt" data-hs="acsv" ${ACC.mv?'disabled':''}>MOVE TO MY ACCOUNT</button>`:''}</div>${acCanMove(s)&&HS.acSure?`<div class="card acmv" role="group" aria-label="Move to my account"><div class="sm">${hmEsc(acMoveLine(s))}</div><div class="row"><button class="btn" data-hs="acsv" ${ACC.mv?'disabled':''}>MOVE</button><button class="btn alt" data-hs="acno">NOT NOW</button></div></div>`:''}${HS.acMsg?`<div class="sm spdn" role="status">${sc(hmEsc(HS.acMsg))}</div>`:''}${!s.lnk&&s.std&&acEmail()&&acMoveWhy(s)?`<div class="sm spdn">${hmEsc(acMoveWhy(s))}</div>`:''}<div class="sm spdn">${sc(`A FILE BACKUP HOLDS THIS LEAGUE. DELETING IT CANNOT BE UNDONE.${s.lnk&&s.lnk.code&&lnIsCommish(s)?' IT IS ALSO REMOVED FROM YOUR ACCOUNT, AND ITS JOIN CODE STOPS WORKING.':''}`)}</div>`}</div>`;
 return h}
lgNameOf=s=>{try{const L=s.lg||(s.std?stdView(s):null);return L?L.name:s.name}catch(e){return s.name}};
/* v3.57 SETTINGS MADE FRIENDLY: presentation only. The rows are built as before (every key, value and handler unchanged); stgPretty then groups them into cards,
   gives each row one short line (the full text behind (i)), turns OFF/ON rows into switches (the original buttons stay, hidden, and the switch clicks them),
   puts labels in sentence case, drops "Takes effect at once." and the per-tab "saved on this phone" note (one "Saved on this device." line at the bottom). */
const lvLab=t=>String(t||'').toLowerCase().replace(/(^|[\s-])[a-z]/g,c=>c.toUpperCase());   /* v4.54: ALL-PRO -> All-Pro */
const STG_SHORT={n3e:'PIXEL: the game as you know it. STADIUM: a 3D field.',lvs:'1 is the easiest, 10 the hardest.',n3bw:'QUICK: straight to the next play. WATCH: it waits for a tap.',n3kk:v=>v==='AUTO'?'Kicks and returns play by themselves.':'You kick, and run the returns.',
 n3cs:'Also in the game\'s MENU.',n3fs:'Watch from the other sideline.',n3p:'How you throw on a touch screen.',n3pk:'How long your line holds. NORMAL follows the level.',n3lk:'3D players, or SPRITES as in PIXEL.',n3ql:'LOW is smoother. HIGH adds shadows.',pres:v=>v==='quick'?'Skips the shows.':v==='custom'?'You pick each show below.':'Every show and replay moment.',
 sty:v=>({casual:'Just play: kicks and upgrades are automatic.',standard:'Adds your own plays, timeouts, CHECK and scouting.',coach:'Everything: every playbook, MOTION and the numbers.'})[v],
 spd:'Slower also makes quarters take longer.',kk:v=>v==='AUTO'?'Extra points and field goals kick themselves.':'You aim every kick.',ua:v=>v==='AUTO'?'The coach spends your credits after each game.':'You spend your credits on upgrades.',
 ct:'Starter is a short list. All plays is the whole book.',dcs:'You pick a defense when they get the ball.',dfx:'Advanced: more choices, not stronger.',ofx:'Simple: starter plays. Advanced: every play.'   /* v4.53 (#127 17): the offense playbook row gets its (i) like every other row */,dcall:'Suggested = the top play for the down.',
 to:'3 timeouts a half, called from the MENU.',dt:'The banner names the play and the tackler.',rec:'Records one game of play data, then turns off.',rta:'After each game: too easy, right or too hard?',
 sn:'A line on how the opponent likes to play.',hlo:'Keeps your 3 best plays to watch after the game.',sq:"Sends game stats to the game's maker. No saves.",
 fl:'Clean turf, or worn grass down the middle.',fm:'What is painted faintly at midfield.',fe:'The pattern in the end zones.',fx:'Rain only changes the look.',pv:'A short zoomed-out look at the park.',
 hx:'A tackled player flashes and the field shakes.',af:'Fixes a jersey clash, from the next kickoff.',cb:'Red-green help: a white ring on your helmets.',th:'Menus only. Phone follows your phone.',snd:'Off mutes every sound in the game.',bz:'A little buzz on big plays.',fbk:'A button that marks a play while play data is collected.',rdp:'Library plays back as shipped. Yours stay.',bq:'Quick play: your snaps seen from behind the QB.',rkq:'Ranked games: side or behind the QB.',
 up:'Plays sideways while the phone is upright.',zl:'Stops pinch zoom on the game.',dir:'Which way you drive on screen.',dd:'Your defenders, -5 to +5. 0 is normal.',
 rl:'Weaker than average? Opponents go softer.',ai:'How fast the other teams improve.',ar:'A short write-up after each game. Needs the internet.',cn:'After each game: what beat you and what to try.',ro:'1, 2, 3, HOT and CK on the play cards.',ag:v=>v==='0'?'Ages and ratings stay. Nobody retires.':'Players grow, peak, decline and retire.',
 kp:v=>v==='all'?'You manage the whole roster.':'You manage 10; the game does the rest.',dv:'New: opponents play to their style. Next game on.',q:'Length of each quarter.',dl:v=>'How hard the games are. '+lvLab(typeof dName==='function'?dName():'')+(typeof LV_LINE!=='undefined'&&LV_LINE[dName()]?': '+LV_LINE[dName()]:'')};   /* v4.54 (#127 15): LEVEL, QUARTER and DRIVE get the (i) like the other categories */
const STG_GROUPS={play:[['',['*']],['PLAY CALLING',['dcs','dfx','ofx','rdp','dcall','ro','sn']],['AFTER THE GAME',['ar','cn']]],dev:[['THIS DEVICE',['up','zl','fbk']],['HELP IMPROVE THE GAME',['rta','pda','sq','*'],'You can turn these off.']],lg:[['EVERY LEAGUE',['ua','pr']],["THIS LEAGUE'S GAMES",['dl','lgs','q','dir','dd']],['TEAMS',['kp','ag','ai','rl','dv','*']]]};   /* v4.38: one plain list per category; DEVICE has two small headings */
const stgKey=w=>{if(w.classList.contains('acw'))return'ac';if(w.classList.contains('lgew'))return'lgs';for(const c of w.querySelectorAll('button,input,select'))for(const a of c.attributes)if(a.name.startsWith('data-')){const k=a.name.slice(5);return k==='v24'?String(a.value).replace(/\d$/,''):k}return''};
const stgLabel=t=>{t=String(t||'').trim();const w=t.split(' ').map(x=>/^(AI|QB|RB|WR|TE|MENU|DL|LB|DB|XP|PIXEL:?|STADIUM:?)$/.test(x)?x:x.toLowerCase()).join(' ');return w.charAt(0).toUpperCase()+w.slice(1)};
const stgSel=w=>{const b=[...w.querySelectorAll('button')].find(x=>!x.classList.contains('alt')&&x.dataset&&Object.keys(x.dataset).length);if(!b)return'';const k=Object.keys(b.dataset)[0];return String(b.dataset[k]).replace(/^(to|sn|hx|cb)/,'')};
const stgTx=x=>String(x.textContent||'').replace(/[^A-Z]/g,'');
function stgRow$(w){const key=stgKey(w),row=w.querySelector('.row'),lab=row&&row.querySelector('.sm');w.dataset.sk=key;
 if(lab&&!lab.classList.contains('stl')){lab.textContent=stgLabel(lab.textContent);lab.classList.add('stl')}
 const d=w.querySelector('.spdn');
 if(d){const full=d.textContent.replace(/\s*Takes effect at once\.?/gi,'').trim();let sh=STG_SHORT[key];if(typeof sh==='function')sh=sh(stgSel(w));
  if(sh&&sh!==full&&row){d.textContent=sh;const f=document.createElement('div');f.className='sm spdn stfull';f.hidden=true;f.textContent=full;d.after(f);
   const i=document.createElement('button');i.type='button';i.className='stI';i.setAttribute('aria-expanded','false');i.setAttribute('aria-label','More about '+(lab?lab.textContent:key));i.innerHTML='<i>i</i>';(lab||row.firstChild).after(i)}
  else d.textContent=full;if(!d.textContent)d.remove()}
 const bs=row?[...row.querySelectorAll('button:not(.stI)')]:[];
 if(bs.length===2&&bs.every(x=>/^(ON|OFF)$/.test(stgTx(x)))){const on=bs.find(x=>stgTx(x)==='ON'),sp=document.createElement('span');sp.className='tgo';sp.hidden=true;bs[0].before(sp);bs.forEach(x=>sp.appendChild(x));
  const t=document.createElement('button');t.type='button';t.className='tgl';t.setAttribute('role','switch');t.setAttribute('aria-checked',String(!on.classList.contains('alt')));t.setAttribute('aria-label',lab?lab.textContent:key);t.innerHTML='<i></i>';sp.after(t)}}
function stgPretty(html,t,inGame){try{if(typeof document==='undefined')return html;const T=document.createElement('template');T.innerHTML=html;const R=T.content;
 R.querySelectorAll('.tabnote').forEach(x=>x.remove());
 R.querySelectorAll('.stw').forEach(stgRow);
 if(t==='lg')R.querySelectorAll('.stw>.row:not(.crow)').forEach(r=>{if(r.querySelector('.cc'))return;const lab=r.querySelector('.stl');if(!lab)return;const cc=document.createElement('div');cc.className='cc';[...r.children].filter(x=>x!==lab&&!x.classList.contains('stI')).forEach(x=>cc.appendChild(x));r.appendChild(cc);r.classList.add('crow');if(cc.querySelectorAll('button:not(.tgl)').length>2)r.classList.add('cw')});   /* v4.54 (#127 15): LEAGUE rows use the same label / (i) / controls layout as the other categories */
 const G=STG_GROUPS[t];
 if(G){const rows=[...R.querySelectorAll('.stw')].filter(w=>w.dataset.sk!=='ac'),used=new Set(),cards=[];
  const anchor=document.createElement('div');anchor.className='stgs';
  const first=rows[0];if(first){const host=first.closest('.card')||first.closest('.stg')||first;host.before(anchor)}else R.appendChild(anchor);
  for(const [title,keys,note] of G){const mine=[];for(const k of keys){if(k==='*')rows.forEach(w=>{if(!used.has(w)&&!G.some(g=>g[1].includes(w.dataset.sk))){used.add(w);mine.push(w)}});else rows.forEach(w=>{if(!used.has(w)&&w.dataset.sk===k){used.add(w);mine.push(w)}})}
   if(!mine.length)continue;const c=document.createElement('div');c.className='card hbw stc';c.dataset.sg=title;c.innerHTML=`${title?`<h3 class="sth">${title}</h3>`:''}${note?`<div class="sm stn">${note}</div>`:''}`;mine.forEach(w=>c.appendChild(w));anchor.appendChild(c)}
  R.querySelectorAll('.stg').forEach(x=>{if(!x.querySelector('.stw')&&!x.textContent.trim())x.remove()});
  R.querySelectorAll('.card').forEach(x=>{if(!x.classList.contains('stc')&&x.querySelector('h3')&&!x.querySelector('.stw,.row,.stk,p,.sm:not(h3)')&&x.children.length===1)x.remove()})}
 if(t==='acct'||t==='dev'){const ac=[...R.querySelectorAll('.card h3')].find(h=>/YOUR ACCOUNT/.test(h.textContent));if(ac){ac.textContent='ACCOUNT';ac.classList.add('sth');ac.parentNode.classList.add('stc');ac.parentNode.dataset.sg='ACCOUNT'}
  const st=R.querySelector('.stgs');if(st&&ac){ac.parentNode.after(st)}
  const hk=[...R.querySelectorAll('.stk')].find(x=>x.querySelector('[data-hs="help"],[data-rp="open"]'));
  if(hk){const c=document.createElement('div');c.className='card hbw stc';c.dataset.sg='HELP AND SHARING';c.innerHTML='<h3 class="sth">HELP AND SHARING</h3>';const v=[...R.querySelectorAll('p.sm')].find(p=>/^Version|^VERSION/i.test(p.textContent.trim()));(st||hk).after(c);c.appendChild(hk);if(v)c.appendChild(v);const pv=document.createElement('p');pv.className='sm pvp';pv.innerHTML='<a class="btn alt pvb" href="privacy.html" data-pv="1">PRIVACY</a>'+(IS_BETA?' <a class="pvl chl" href="../">Go to the regular game</a>':devOn()?' <a class="pvl chl" href="beta/">Try the beta</a>':'');   /* v3.75 */c.appendChild(pv)}}   /* v3.73: the privacy page */
 if(t==='lg'){const sv=[...R.querySelectorAll('.card h3')].find(h=>/SAVE$/.test(h.textContent.trim()));if(sv){const c=sv.parentNode,row=c.querySelector('.row');c.classList.add('stc');c.dataset.sg="THIS LEAGUE'S SAVE";sv.classList.add('sth');
   if(row&&!row.querySelector('input')){const by=s=>row.querySelector(s);const order=['[data-hs="acsv"]','[data-hs="ren"]','[data-hs="cpy"]','[data-bk="hubexp"]','[data-hs="del"]','[data-hs="delno"]'];order.forEach(s=>{const b=by(s);if(b)row.appendChild(b)});const del=by('[data-hs="del"]');if(del)del.classList.add('dgr')}}
  const up=R.querySelector('[data-hs="upg"]');const uc=up&&up.closest('.card');if(uc)R.appendChild(uc)}
 if(t!=='lg'){const n=document.createElement('p');n.className='sm stsv';n.textContent='Saved on this device.';R.appendChild(n)}
 const o=document.createElement('div');o.appendChild(R);return o.innerHTML}catch(e){try{errPush&&errPush('stgPretty '+e)}catch(x){quiet('hs:stgPretty',x)}return html}}
document.addEventListener('click',e=>{try{const i=e.target.closest&&e.target.closest('.stI');if(i){const w=i.closest('.stw'),f=w&&w.querySelector('.stfull');if(f){f.hidden=!f.hidden;i.setAttribute('aria-expanded',String(!f.hidden))}return}
 const t=e.target.closest&&e.target.closest('.tgl');if(!t)return;const sp=t.previousElementSibling;if(!sp||!sp.classList.contains('tgo'))return;const bs=[...sp.children],on=bs.find(x=>stgTx(x)==='ON'),off=bs.find(x=>stgTx(x)==='OFF');
 const isOn=!on.classList.contains('alt');(isOn?off:on).click();const sync=()=>{try{if(t.isConnected)t.setAttribute('aria-checked',String(!on.classList.contains('alt')))}catch(x){quiet('hs:sync',x)}};sync();setTimeout(sync,0);setTimeout(sync,150)}catch(x){quiet('hs:on click',x)}});
function hsSetBody$(t,inGame){t=setKey(t);return stgPretty(hsSetBody0(t,inGame),t,inGame)}
function hsSetBody0(t,inGame){t=setKey(t);
 const st=a=>`<div class="stg">${a.join('')}</div>`;
 if(t==='new')return st(setRows('new'))+rsdRow('new');
 if(t==='cam')return st(setRows('cam'))+rsdRow('cam');   /* v5.54 (#383): every NEW setting in one place */
 if(t==='play')return st(setRows('play'))+(S||!styShows('bookLevels')?'':`<p class="sm stnote">The playbook levels and the default call are saved with each league. Open a league or a game to change them.</p>`)+(inGame?dfCard():'')+(CTRP.has()?`<div class="stk">${CTRP.btn('btn alt')}</div>`:'')+rsdRow('play');   /* v4.46 (#109): every category's rows come from the registry (set.js setRows) */
 if(t==='scr')return st(setRows('scr'))+rsdRow('scr');
 if(t==='snd')return st(setRows('snd'))+rsdRow('snd');
 if(t==='acct')return`<div class="card hbw"><h3>YOUR ACCOUNT</h3>${acRow()}${daRow()}<div class="row"><button class="btn xs alt" data-cg="open">SAVES AND CODES</button></div></div>`;
 if(t==='dev')return st(setRows('dev'))+rsdRow('dev')+(inGame?(OL.on&&G&&G.online?`<div class="stk"><button class="btn alt" data-rp="open">SEND REPORT</button></div>`:''):`<div class="stk">${shgBtns()}<div class="sm shgl">${sc('SEND A FRIEND THE LINK TO THE GAME.')}</div><button class="btn alt" data-hs="help">HOW TO PLAY</button><button class="btn alt" data-rp="open">SEND REPORT</button></div><p class="sm">${sc(`VERSION V${APP_VERSION}`)}</p>`);
 if(t==='dvp')return st(setRows('dvp'))+(inGame?'':svuCard());
 return st(setRows('lg'))+rsdRow('lg')+(hsHasLg()&&!inGame?hsLgBody():'')}
/* v2.79: UPDATE SAVES card (SETTINGS > DEVICE) */
function svuCard(){let a;try{a=saveAudit()}catch(e){return''}
 const kb=Math.round(a.chars/1000),n=a.old+a.extra+a.orphan;
 let t;if(SVU.busy)t=SVU.msg||'UPDATING';
 else if(SVU.last&&!n)t=SVU.last;
 else if(!n&&!a.bad)t='ALL '+a.n+' SAVE'+(a.n===1?' IS':'S ARE')+' UP TO DATE.';
 else t=(a.old?a.old+' of '+a.n+' saves':'Extra copies')+' can be brought up to date'+(kb>0?' (about '+kb+' kb freed)':'')+'. Same leagues, same teams, same records. Nothing about how a league plays changes.'+(a.bad?' '+a.bad+' save'+(a.bad===1?' cannot':'s cannot')+' be read and are left alone.':'');
 return`<div class="card hbw"><h3>SAVE MAINTENANCE</h3><p class="sm">${sc(t)}</p><div class="stk"><button class="btn alt" data-hs="svup"${SVU.busy||(!n)?' disabled':''}>UPDATE SAVES</button></div></div>`}
function openSetIf$(){try{if($('gset').classList.contains('on')&&(HS.set==='dev'||HS.set==='acct'))$('gset').innerHTML=hsSetWrap(HS.set,false,'data-setc')}catch(e){quiet('hs:openSetIf$',e)}}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-setc]');if(b){hsSetTab(b.dataset.setc);try{const s=$('gset');if(s)s.scrollTop=0}catch(x){quiet('hs:on click',x)}}}catch(x){quiet('hs:on click',x)}});
function openSet$(){
 try{if(!setRaw('style')&&!setRaw('kicks')&&!rdIdx().length)styEnsure()}catch(e){quiet('hs:openSet$',e)}   /* v5.81 (#499): a fresh phone: CASUAL's own values are set before the page shows them */
 HS.set=setKey(HS.set||'play');if(!hsSetTabs().some(x=>x[0]===HS.set))HS.set='play';
 $('gset').innerHTML=hsSetWrap(HS.set,false,'data-setc');   /* v4.38: the category rail */
 show('gset')}
function hsSetTab$(k){k=setKey(k);if(!hsSetTabs().some(x=>x[0]===k))return;HS.set=k;HS.more=true;   /* v4.57: asking for a category (the GAME tab's level link, a tab tap) opens the full settings */HS.ren=false;HS.del=false;HS.upg=false;openSet()}
/* v3.84: PRIVACY is in SETTINGS > DEVICE > HELP (not on HOME). It opens in the same window (its big BACK TO THE GAME button at the top comes back); the league is saved first. */
document.addEventListener('click',e=>{try{const a=e.target.closest&&e.target.closest('[data-pv]');if(a){try{saveNow()}catch(x){quiet('hs:on click',x)}}}catch(x){quiet('hs:on click',x)}},true);

/* v4.88 (#199): leaving a QUICK GAME that HOME started goes back to HOME: now decided in gameLand (rst.js); the xhLeave wrapper that was here is gone */
try{queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{abPair,ttlHide,hsInfo})}catch(e){quiet('hs:start',e)}})}catch(e){quiet('hs:start',e)}   /* v4.80: for tests (v480rc) */
}
