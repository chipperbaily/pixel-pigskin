/* ----- v3.90 SCREENS OF THE GAME'S EVENTS (refactor stage 2, claude/pixel-pigskin-refactor-plan.md). The engine decides and emits one event (eng.js engEmit); these listeners show exactly
   what the same functions showed before, in the same order and with the same timing: FINAL = the post screen (endGame), ASK_DEFENSE = THEIR BALL timeouts question (toAskDef),
   PLAY_RESULT = their drive's play-by-play (pbpShow, the whole pbp block moved here), HALF = halftime (showHalf). ----- */
/* what other files do with the final screen: the ONE list, see partList in p2.js. c = {d}; c.rk = a ranked game: its own screen comes after, so a fault in this one is only counted */
const ENDSHOW=partList(['page',   /* pst.js   after, last of all: the page's new top */
 'knockout', /* kop.js   before: the result counts; after: KNOCKOUT's own page */
 'ranked',   /* rk.js    before: the result counts; after: RANKED's own screen */
 'stand']);  /* ssn.js   after, first of all: where you stand in the league */
const onEndShow=(name,part)=>ENDSHOW.add(name,part);
function endGameShow(d){try{mqClear()}catch(e){quiet('scr:endGameShow',e)}const c={d};ENDSHOW.before(c);try{endGameShowCore(d)}catch(e){if(!c.rk)throw e;quiet('rk:endGameShow',e)}ENDSHOW.after(c)}
function endGameShowCore(d){const{win,tie,gm,go}=d;try{if(win&&!(G&&G.trn))musFan(d.title?'champ':'win')}catch(e){quiet('scr:endGameShow',e)}   /* v4.20: the win / title fanfare (mus.js) */
   /* v3.90: was the screen half of endGame (p3.js), same order */
 if(d.exh){const st=G.st,o=G.opp;
  $('post').innerHTML=`<div class="sm">${sc(n3Game()?`SCRIMMAGE · ${N3.label} · DOES NOT COUNT`:`SCRIMMAGE · DOES NOT COUNT`)}</div><h1 class="${win?'win':tie?'':'lose'}" style="font-size:2em;${win?'color:var(--c-good);text-shadow:none':''}">${win?'VICTORY!':tie?'TIE GAME':'DEFEAT'}${G.ot?' (OT)':''}</h1>
  <div style="font-size:1.4em">${hmEsc(S.name)} ${G.me} - ${G.op} ${hmEsc(o.name)}</div>
  <p>${sc(`PASSING ${st.comp}/${st.att} FOR ${st.pyd} YDS · RUSHING ${st.ryd} YDS · TURNOVERS ${st.to}`)}</p>${(p=>p?`<p class="awpog">${hmEsc(p)}</p>`:'')(awPog())}
  <div class="row pagn"><button class="btn" id="bAgain">PLAY AGAIN</button><button class="btn alt" id="bPostGo">HOME</button><button class="btn alt" id="bBox">GAME STATS</button></div>`;
  $('bBox').onclick=()=>GST.open(GST.now());
  $('bAgain').onclick=()=>n3Start(()=>{EXH={o,home:G.home,first:G.first==='me'?'opp':'me',psty:G.psty||null,eng:n3Eng(),coach:G.coach&&n3Eng()==='new'?1:0};startGame()});   /* v5.73 (#439): the ENGINE setting */ /* v2.40: REMATCH = same teams, site and opponent record; the other team gets the opening kick */$('bPostGo').onclick=()=>{if(S&&S.sbx){XH.fromHome=1;xhLeave()}else{gameReset();gameLand('league')}};   /* v4.88 (#199) */cnPost(win);recPost();hlPost();pdaPost();show('post');return}   /* v3.96: the COACH'S NOTE card (also after exhibitions and DEFENSE ONLY) */
 const{pt,lbl,cr,crW,pog,title,bxk}=d,st=G.st;
 $('post').innerHTML=`<div class="sm">${sc(`${lbl}`)}</div><h1 class="${win?'win':tie?'':'lose'}" style="font-size:2em;${win?'color:var(--c-good);text-shadow:none':''}">${win?'VICTORY!':tie?'TIE GAME':'DEFEAT'}${G.ot?' (OT)':''}</h1>
 <div style="font-size:1.4em">${S.name} ${gm} - ${go} ${G.opp.name}</div>${pt?`<p id="ptie">${sc(`TIED ${G.me}-${G.op} AFTER OVERTIME. ${pt.reg?'THIS LEAGUE HAS NO TIES':'A PLAYOFF GAME NEEDS A WINNER'}, SO THE LEAGUE ADDS 3 POINTS FOR ONE TEAM, CHOSEN AT RANDOM: ${pt.me?'THE 3 POINTS WENT TO YOUR TEAM.':'THE 3 POINTS WENT TO THE OTHER TEAM.'}`)}</p>`:''}
 <p>${sc(`PASSING ${st.comp}/${st.att} FOR ${st.pyd} YDS · RUSHING ${st.ryd} YDS · TURNOVERS ${st.to}`)}</p>
 ${awPostHtml(pog)}<p style="color:#ffd400">${sc(`+${cr} CREDITS EARNED`)+hmEsc(crW.toUpperCase())}</p>${fgPost()}<div class="row"><button class="btn alt" id="bBox">GAME STATS</button>${awOn()?'<button class="btn alt" data-aws="game">SHARE</button>':''}<button class="btn" id="bPostGo">${S.over?'CONTINUE':'NEXT GAME'}</button></div>`;
 $('bBox').onclick=()=>GST.open(GST.now());
 $('bPostGo').onclick=()=>{gameReset();if(S.over)showSeasonEnd();else gameLand('league')};   /* v4.88 (#199): one reset, one landing (rst.js) */
 rcpPost(gm,go,title,bxk);   /* v3.89: the RECAP card (ai.js) */
 cnPost(win);   /* v3.96: the COACH'S NOTE card under it (ai.js) */
 recPost();hlPost();pdaPost();show('post')}
/* v6.04 (#614): HALFTIME is one page for every style (gst.js) */
function showHalfShow(d){if(!d.sb&&SBD.half(()=>showHalfShow(Object.assign({},d,{sb:1}))))return;$('half').innerHTML=GST.half(d);show('half');try{musHype()}catch(e){quiet('scr:showHalfShow',e)}const b=$('bHalf');b.onclick=()=>{show('');d.cont()};try{b.focus({preventScroll:true})}catch(e){/*fine: focus*/}}   /* v4.20: B STADIUM STOMP once at halftime */
function toAskShow(d){const{start,n}=d;   /* v3.90: was the screen half of toAskDef (p3.js) */
 const e=scrOvMake('toask');   /* v4.89 (#205) */
 e.innerHTML=QBOX.html({t:'Their ball. Stop the clock?',x:`<p class="qbt">${'<i></i>'.repeat(n)}You have ${n} timeout${n===1?'':'s'}</p>`,b:[[n===1?'YES, USE IT':'YES, USE THEM','data-toq="1"'],[n===1?'NO, SAVE IT':'NO, SAVE THEM','data-toq="0"']]});
 scrOvShow('toask');try{e.querySelector('.y').focus({preventScroll:true})}catch(x){/*fine: focus*/}e.onclick=x=>{const b=x.target.closest&&x.target.closest('[data-toq]');if(!b)return;scrOvHide('toask',true);toAnswer(b.dataset.toq==='1',start)}}
/* ---------- v6.75 (#916, ART's picture; v2.15 before): THEIR DRIVE is ONE result page for every style ----------
   It took the place of the list that came in line by line (STANDARD, COACH), the small box over the field (CASUAL) and the OPPONENT DRIVE banner (PLAY DETAIL off). Everything is there at once; drv.js draws it.
   Never online (olHand does not come here), never with window.__PBPOFF. Here: when it opens, what goes on, and what takes it away. The engine's done() runs once.
   STANDARD and COACH wait for a tap (anywhere, YOUR BALL, A, Enter, Space). CASUAL goes on after PBP_CAS ms, not while PLAYS is open, not under MENU, not on a hidden page. B, Esc: BACK from PLAYS, else MENU. */
const PBP_CAS=3000,PBP_HOLD=400;
const PBP={on:0,g:null,s:null,done:null,fin:0,list:0,wd:0,left:0,t0:0};
const pbpWant=s=>!window.__PBPOFF&&!OL.on&&!!G&&!!GMD&&!!s&&Array.isArray(s.pl)&&s.pl.length>0;
function pbpClear(){clearInterval(PBP.wd);PBP.wd=0;PBP.on=0;PBP.fin=0;PBP.list=0;PBP.g=null;PBP.s=null;PBP.done=null;
 const e=document.getElementById('pbp');if(e){e.classList.remove('on');e.innerHTML=''}}
function pbpDraw(){const e=$('pbp');if(!e||!PBP.on)return;e.innerHTML=PBP.list?TDR.list(PBP.s):TDR.page(PBP.s);const b=e.querySelector(PBP.list?'#pbPl':'#pbGo');if(b)try{b.focus({preventScroll:true})}catch(x){/*fine: focus*/}}
function pbpOpen(d){const{s,done}=d;   /* the PLAY_RESULT listener (was pbpShow, p3.js); d.begin() is the engine's mode change, at the same moment */
 pbpClear();const e=$('pbp');if(!e)return false;
 PBP.on=1;PBP.g=G;PBP.s=s;PBP.done=done;PBP.fin=1;PBP.left=styShows('driveField')?PBP_CAS:0;PBP.t0=performance.now();d.begin();
 pbpDraw();e.classList.add('on');mqPump();PBP.wd=setInterval(pbpWatch,100);return true}
function pbpList(on){if(!PBP.on)return;PBP.list=on?1:0;if(PBP.left)PBP.left=PBP_CAS;pbpDraw()}
function pbpSkip(){}   /* nothing comes in any more, so nothing to skip (tests and the PC pages still call it) */
function pbpGo(){
 if(!PBP.on)return;const fn=PBP.done,g=PBP.g;pbpClear();
 if(g!==G||!G)return;try{fn&&fn()}catch(e){window.__pbperr=(window.__pbperr||[]).concat(String(e&&e.stack||e));if(G&&G.mode==='pbp')G.mode='banner'}}
function pbpWatch(){ /* left the game, or something else took over: remove the page and go no further; CASUAL: count down */
 if(!PBP.on)return;const ap=document.getElementById('app');
 if(G!==PBP.g||!G||G.mode!=='pbp'||!ap||!ap.classList.contains('gm')){pbpClear();return}
 if(PBP.left&&!PBP.list&&!gpFrozen()&&!document.hidden&&(PBP.left-=100)<=0)pbpGo()}
(function(){const e=document.getElementById('pbp');if(!e)return;const early=()=>!window.__TAPHOLDOFF&&performance.now()-PBP.t0<PBP_HOLD;   /* a tap meant for the field, just as the page came */
 e.addEventListener('click',x=>{if(!PBP.on||early())return;if(x.target.closest('#pbPl')){pbpList(!PBP.list);return}if(!PBP.list)pbpGo()});
 document.addEventListener('keydown',x=>{if(!PBP.on||GPZ.on)return;const k=x.key,a=document.activeElement,stop=()=>{x.preventDefault();x.stopImmediatePropagation()};
  if(k==='Escape'){stop();if(PBP.list)pbpList(false);else pzOpen();return}   /* v5.92 (#575) */
  if(k==='Enter'||k===' '){stop();if(x.repeat||early())return;if(PBP.list||a&&a.id==='pbPl')pbpList(!PBP.list);else pbpGo();return}
  if(/^Arrow/.test(k)){stop();if(PBP.list){const l=e.querySelector('.tdl');if(l)l.scrollBy(0,/Up|Left/.test(k)?-90:90)}else{const b=e.querySelector(a&&a.id==='pbPl'?'#pbGo':'#pbPl');if(b)b.focus({preventScroll:true})}}},true);
})();
engOn('FINAL',d=>{try{if(!SBD.final(d,()=>endGameShow(d)))cmFinal(d)}catch(e){endGameShow(d)}});   /* v4.16: the final whistle pull-out first (cm.js) */engOn('HALF',showHalfShow);engOn('ASK_DEFENSE',toAskShow);engOn('PLAY_RESULT',pbpOpen);engOn('RECAP',olRecapEv);   /* v5.36: my play's recap goes to the online room (ol.js); offline nobody takes it */
