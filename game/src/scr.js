/* ----- v3.90 SCREENS OF THE GAME'S EVENTS (refactor stage 2, claude/pixel-pigskin-refactor-plan.md). The engine decides and emits one event (eng.js engEmit); these listeners show exactly
   what the same functions showed before, in the same order and with the same timing: FINAL = the post screen (endGame), ASK_DEFENSE = THEIR BALL timeouts question (toAskDef),
   PLAY_RESULT = their drive's play-by-play (pbpShow, the whole pbp block moved here), HALF = halftime (showHalf). ----- */
/* what other files do with the final screen: the ONE list, see partList in p2.js. c = {d}; c.rk = a ranked game: its own screen comes after, so a fault in this one is only counted */
const ENDSHOW=partList(['protect',   /* rkc.js   RANK PROTECTED */
 'myteam',   /* rt.js    MAKE IT YOURS */
 'badge',    /* rkl.js   the big badge, the rank-up */
 'ranked',   /* rk.js    before: the result counts; after: RANKED's own screen */
 'stand']);  /* ssn.js   after, first of all: where you stand in the league */
const onEndShow=(name,part)=>ENDSHOW.add(name,part);
function endGameShow(d){const c={d};ENDSHOW.before(c);try{endGameShowCore(d)}catch(e){if(!c.rk)throw e;quiet('rk:endGameShow',e)}ENDSHOW.after(c)}
function endGameShowCore(d){const{win,tie,gm,go}=d;try{if(win&&!(G&&G.trn))musFan(d.title?'champ':'win')}catch(e){quiet('scr:endGameShow',e)}   /* v4.20: the win / title fanfare (mus.js) */
   /* v3.90: was the screen half of endGame (p3.js), same order */
 if(d.exh){const st=G.st,o=G.opp;
  $('post').innerHTML=`<div class="sm">${sc(n3Game()?`QUICK PLAY · ${N3.label} · DOES NOT COUNT`:`QUICK PLAY · DOES NOT COUNT`)}</div><h1 class="${win?'win':tie?'':'lose'}" style="font-size:2em;${win?'color:var(--c-good);text-shadow:none':''}">${win?'VICTORY!':tie?'TIE GAME':'DEFEAT'}${G.ot?' (OT)':''}</h1>
  <div style="font-size:1.4em">${hmEsc(S.name)} ${G.me} - ${G.op} ${hmEsc(o.name)}</div>
  <p>${sc(`PASSING ${st.comp}/${st.att} FOR ${st.pyd} YDS · RUSHING ${st.ryd} YDS · TURNOVERS ${st.to}`)}</p>${(p=>p?`<p class="awpog">${hmEsc(p)}</p>`:'')(awPog())}
  <div class="row pagn"><button class="btn" id="bAgain">PLAY AGAIN</button><button class="btn alt" id="bPostGo">HOME</button><button class="btn alt" id="bBox">BOX SCORE</button></div>`;
  $('bBox').onclick=()=>{$('half').innerHTML=boxHTML(true)+'<div class="row"><button class="btn" id="bBoxBack">BACK</button></div>';show('half');$('bBoxBack').onclick=()=>show('post')};
  $('bAgain').onclick=()=>n3Start(()=>{EXH={o,home:G.home,first:G.first==='me'?'opp':'me',psty:G.psty||null,eng:n3Eng(),coach:G.coach&&n3Eng()==='new'?1:0};startGame()});   /* v5.73 (#439): the ENGINE setting */ /* v2.40: REMATCH = same teams, site and opponent record; the other team gets the opening kick */$('bPostGo').onclick=()=>{if(S&&S.sbx){XH.fromHome=1;xhLeave()}else{gameReset();gameLand('league')}};   /* v4.88 (#199) */cnPost(win);recPost();hlPost();pdaPost();show('post');return}   /* v3.96: the COACH'S NOTE card (also after exhibitions and DEFENSE ONLY) */
 const{pt,lbl,cr,crW,pog,title,bxk}=d,st=G.st;
 $('post').innerHTML=`<div class="sm">${sc(`${lbl}`)}</div><h1 class="${win?'win':tie?'':'lose'}" style="font-size:2em;${win?'color:var(--c-good);text-shadow:none':''}">${win?'VICTORY!':tie?'TIE GAME':'DEFEAT'}${G.ot?' (OT)':''}</h1>
 <div style="font-size:1.4em">${S.name} ${gm} - ${go} ${G.opp.name}</div>${pt?`<p id="ptie">${sc(`TIED ${G.me}-${G.op} AFTER OVERTIME. ${pt.reg?'THIS LEAGUE HAS NO TIES':'A PLAYOFF GAME NEEDS A WINNER'}, SO THE LEAGUE ADDS 3 POINTS FOR ONE TEAM, CHOSEN AT RANDOM: ${pt.me?'THE 3 POINTS WENT TO YOUR TEAM.':'THE 3 POINTS WENT TO THE OTHER TEAM.'}`)}</p>`:''}
 <p>${sc(`PASSING ${st.comp}/${st.att} FOR ${st.pyd} YDS · RUSHING ${st.ryd} YDS · TURNOVERS ${st.to}`)}</p>
 ${awPostHtml(pog)}<p style="color:#ffd400">${sc(`+${cr} CREDITS EARNED`)+hmEsc(crW.toUpperCase())}</p>${fgPost()}<div class="row"><button class="btn alt" id="bBox">BOX SCORE</button>${awOn()?'<button class="btn alt" data-aws="game">SHARE</button>':''}<button class="btn" id="bPostGo">${S.over?'CONTINUE':'NEXT GAME'}</button></div>`;
 $('bBox').onclick=()=>{$('half').innerHTML=boxHTML(true)+'<div class="row"><button class="btn" id="bBoxBack">BACK</button></div>';show('half');$('bBoxBack').onclick=()=>show('post')};
 $('bPostGo').onclick=()=>{gameReset();if(S.over)showSeasonEnd();else gameLand('league')};   /* v4.88 (#199): one reset, one landing (rst.js) */
 rcpPost(gm,go,title,bxk);   /* v3.89: the RECAP card (ai.js) */
 cnPost(win);   /* v3.96: the COACH'S NOTE card under it (ai.js) */
 recPost();hlPost();pdaPost();show('post')}
/* v4.83 (#193): CASUAL halftime is simple: the band picture and its short block (hlsHtml), HALFTIME, the score line, who gets the ball and START 2ND HALF. The quarter box, TEAM STATS, the player lists and the simulated-drives note are not built in CASUAL (STANDARD and COACH keep the full box score). */
const halfCas=()=>{try{return !styShows('fullHalftime')&&!G.online}catch(e){return false}};
const halfCasHead=()=>`<h1 class="mh">HALFTIME</h1><div class="sm">${sc(`${hmEsc(tn(S.name))} ${G.me} - ${G.op} ${hmEsc(tn(G.opp.name))}`)}</div>`;
function showHalfShow(d){const{tnl,tryl,cont}=d;   /* v3.90: was the screen half of showHalf (p3.js) */
 $('half').innerHTML=(typeof hlsHtml==='function'?hlsHtml():'')+(halfCas()?halfCasHead():boxHTML(false))+(tnl?'<div class="sm tnhl" role="status">'+sc(tnl)+'</div>':'')+(tryl?'<div class="sm tnhl cntry">'+sc(tryl)+'</div>':'')+'<div class="sm">'+sc((G.first==='me'?hmEsc(G.opp.name):'YOU')+' GET THE BALL TO START THE 2ND HALF')+'</div><div class="abar" role="group" aria-label="Halftime actions"><button class="btn" id="bHalf">START 2ND HALF</button></div>';
 show('half');try{musHype()}catch(e){quiet('scr:showHalfShow',e)}try{hlsStart()}catch(e){quiet('scr:showHalfShow',e)}$('bHalf').onclick=()=>{show('');cont()};}   /* v4.20: B STADIUM STOMP once at halftime */
function toAskShow(d){const{start,n}=d;   /* v3.90: was the screen half of toAskDef (p3.js) */
 const e=scrOvMake('toask');   /* v4.89 (#205) */
 e.innerHTML=`<div class="xpc"><h1 class="mh">THEIR BALL</h1><p class="tqq">Use your timeouts to stop the clock? (${n} left)</p><div class="row"><button class="btn" data-toq="1">YES</button><button class="btn alt" data-toq="0">NO</button></div></div>`;
 scrOvShow('toask');e.onclick=x=>{const b=x.target.closest&&x.target.closest('[data-toq]');if(!b)return;scrOvHide('toask',true);toAnswer(b.dataset.toq==='1',start)}}
/* ---------- v2.15 PLAY-BY-PLAY: the opponent's drive as a quick list (a DOM overlay over the game screen; the numbers are simOpp's, it only shows them) ----------
   Shown only with PLAY DETAIL ON (hp.js), never online (olHand does not come here), never with window.__PBPOFF. PBP_MS = the whole screen in ms.
   Timing: n lines, one every step = clamp(PBP_MS*.75/n, 90, 300) ms, then the result stays until the player goes on. SKIP or a tap jumps to the end;
   reduced motion shows the end at once. v2.21: NOTHING goes on by itself: the screen stays on the result bar with CONTINUE until the player taps CONTINUE (or anywhere), also on a hidden page. Leaving the game removes it and clears the timers. Nothing here is saved. */
const PBP_MS=2000;
const PBP={on:0,g:null,s:null,done:null,i:0,fin:0,tm:0,wd:0,cum:0,n:0,dn:0};
const pbpWant=s=>!window.__PBPOFF&&!OL.on&&!!G&&!!GMD&&(dtIsOn()||styShows('driveField'))&&!!s&&Array.isArray(s.pl)&&s.pl.length>0;   /* v4.97 (#206 D): CASUAL shows its drive on the field (drv.js) */
const pbpT=x=>{x=Math.max(0,Math.round(x));return Math.floor(x/60)+':'+String(x%60).padStart(2,'0')};
const pbpPl=n=>n+(n===1?' play':' plays');
function pbpClear(){clearTimeout(PBP.tm);clearInterval(PBP.wd);PBP.tm=0;PBP.wd=0;PBP.on=0;PBP.g=null;PBP.s=null;PBP.done=null;
 const e=document.getElementById('pbp');if(e){e.classList.remove('on','big');e.innerHTML=''}}
function pbpOpen(d){const{s,done}=d;   /* v3.90: the PLAY_RESULT listener (was pbpShow, p3.js): their drive's list; d.begin() is the engine's mode change, at the same moment */
 if(!d.full&&styShows('driveField'))return drvOpen(d);   /* v4.97 (#206 D): CASUAL: the panel over the field; its 'See their drive' comes back here with full */
 pbpClear();const e=$('pbp');if(!e)return false;
 PBP.on=1;PBP.g=G;PBP.s=s;PBP.done=done;PBP.i=0;PBP.fin=0;PBP.cum=0;PBP.n=s.pl.length;d.begin();
 const big=innerHeight>=640,me=S.name,op=G.opp.name,c1=myC().c,c2=G.oc.c,L=s.pl;
 e.classList.toggle('big',big);
 e.innerHTML=`<div class="ph" role="group" aria-label="Their drive"><span class="tm"><i style="background:${c1}"></i><b>${hmEsc(abPair(me,op)[0])}</b><em class="us" id="pbS1">${G.me}</em></span><span class="tm"><i style="background:${c2}"></i><b>${hmEsc(abPair(me,op)[1])}</b><em id="pbS2">${G.op}</em></span><span class="ptt">THEIR DRIVE</span><button type="button" class="pbtn" id="pbGo">SKIP</button></div>`+
  `<div class="pls" id="pbL" aria-live="off"></div>`+
  `<div class="ys" id="pbY"><span class="ez l" style="background:${c2}"><b>${hmEsc(abPair(me,op)[1])}</b></span><span class="ez r" style="background:${c1}"><b>${hmEsc(abPair(me,op)[0])}</b></span>${[...Array(11)].map((_,k)=>`<u style="left:${(10+k*10)/120*100}%"></u>`).join('')}<span class="yb" id="pbYB"></span><span class="dm" id="pbDM"></span></div>`+
  `<div class="rb" id="pbR"></div>`;
 e.classList.add('on');
 const l=$('pbL');l.style.flex='1 1 0';l.style.height='';const rh=big?44:28,h=l.clientHeight,k=Math.max(1,Math.min(Math.floor((h+2)/(rh+2)),L.length));l.style.flex='none';l.style.height=(k*(rh+2)-2)+'px'; /* as many whole rows as fit; v3.51: but no more than the drive has (on a tall screen the block stays centered) */
 pbpBall(-1);pbpBar();
 try{$('pbGo').focus({preventScroll:true})}catch(x){quiet('scr:pbpOpen',x)}
 PBP.wd=setInterval(pbpWatch,100);
 const rm=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
 if(rm||DCN.seen())pbpAll(); /* v2.21: reduced motion shows the final state at once and waits for CONTINUE (no timer) */
 else{const n=L.length,step=clamp(PBP_MS*.75/n,90,300);PBP.step=step;PBP.tm=setTimeout(pbpLine,step)}
 return true}
function pbpRow(p,i,last){
 const chip=p.dn+'&'+(100-p.sp<=p.tg?'GOAL':p.tg),spot=p.sp<=50?'Own '+Math.round(p.sp):'Your '+Math.round(100-p.sp);
 const tag=p.to?'<span class="tg a">TIMEOUT</span>':p.td?'<span class="tg t">TOUCHDOWN</span>':p.bad?'<span class="tg b">TURNOVER</span>':p.fd?'<span class="tg f">1ST DOWN</span>':'';
 return`<div class="pr${last?' new':''}"><span class="dn">${chip}</span><span class="sp">${sc(hmEsc(spot))}</span><span class="ds">${sc(hmEsc(p.desc))}</span>${tag}</div>`}
function pbpBall(i){ /* i = the last line shown (-1 = none yet): the ball is where that play ended */
 const s=PBP.s,L=s.pl,st=L[0].sp;let x=st;if(i>=0)x=i+1<L.length?L[i+1].sp:(s.kind==='td'?100:s.spEnd);x=clamp(x,0,100);
 const yb=$('pbYB'),dm=$('pbDM');if(!yb||!dm)return;
 yb.style.left=(10+Math.min(st,x))/120*100+'%';yb.style.width=Math.abs(x-st)/120*100+'%';dm.style.left=(10+x)/120*100+'%'}
function pbpBar(){
 const e=$('pbR');if(!e)return;const s=PBP.s;
 if(!PBP.fin){const n=Math.min(PBP.i,s.plays);e.innerHTML=`<span class="ln">${sc('Drive time '+pbpT(PBP.cum)+' · '+pbpPl(n))}</span>`;return}
 const k=s.sub,t=pbpT(s.time),n=pbpPl(s.plays);let tag,col,line;
 if(k==='td'){tag='TOUCHDOWN +'+s.pts;col='g';line=n+', '+s.yd+' yds, drive time '+t+(s.try==='two'?(s.tryGood?'. Try for two: good':'. Try for two: no good'):'')}   /* v2.37: the try for two is told on the result bar */
 else if(k==='fg'){tag='FIELD GOAL +'+s.pts;col='g';line=n+', '+s.yd+' yds, drive time '+t}
 else if(k==='cut'){const tied=s.endOf==='game'&&!G.ot&&G.me===G.op+(s.pts||0),tt=s.tags&&s.tags.length&&!s.kneels?s.tags.slice(0,3).join(', ')+' · ':'';tag=tied?'TIED · OVERTIME':s.kneels?'KNEEL':'TIME EXPIRES';col='a';line=tt+n+', drive time '+pbpT(Math.ceil(s.time-1e-6))+'. '+(s.endOf==='half'?'The half is over.':tied?'Overtime is next.':'The game is over.')} /* v2.21: the drive ran out of clock; nothing scored. v3.60: a tie says OVERTIME; the label first, one period; the drive time is the time that was left */
 else if(k==='fgm'){tag='NO GOOD';col='a';line=n+', kick missed, your ball at your '+s.next+', drive time '+t}
 else if(k==='punt'){tag='YOUR D HELD';col='a';line=n+', punt to your '+s.next+', drive time '+t}
 else{tag='TURNOVER';col='a';line=n+', ball to you at your '+s.next+', drive time '+t}
if(s.tags&&s.tags.length&&k!=='cut')line+='. '+s.tags.slice(0,3).join(', '); /* v2.59 */
 e.innerHTML=`<span class="tg ${col}">${tag}</span><span class="ln">${hmEsc(line)}</span><span class="scl">${hmEsc(abPair(S.name,G.opp.name)[0])} ${G.me}, ${hmEsc(abPair(S.name,G.opp.name)[1])} ${G.op+s.pts}</span>`}
function pbpLine(){
 if(!PBP.on||PBP.fin)return;if(gpFrozen()){PBP.tm=setTimeout(pbpLine,150);return}   /* v5.92 (#575): their drive waits under MENU */const s=PBP.s,L=s.pl,i=PBP.i,l=$('pbL');if(!l)return;
 const old=l.querySelector('.new');if(old)old.classList.remove('new');
 l.insertAdjacentHTML('beforeend',pbpRow(L[i],i,true));while(l.children.length>60)l.removeChild(l.firstChild);
 PBP.cum+=(s.plt&&s.plt[i])||0;PBP.i=i+1;pbpBall(i);
 if(PBP.i<L.length){pbpBar();PBP.tm=setTimeout(pbpLine,PBP.step)}
 else pbpFinal()} /* v2.21: the last line is in: stay, result bar and CONTINUE, until the player taps */
function pbpFinal(){
 PBP.fin=1;const l=$('pbL');if(l){const o=l.querySelector('.new');if(o)o.classList.remove('new')}
 const b=$('pbGo');if(b)b.textContent='CONTINUE';
 const s=PBP.s;const e2=$('pbS2');if(e2)e2.textContent=''+(G.op+s.pts);pbpBar()}
function pbpAll(){ /* every line, the strip and the result at once */
 clearTimeout(PBP.tm);const s=PBP.s,L=s.pl,l=$('pbL');if(!l)return;
 l.innerHTML=L.map((p,i)=>pbpRow(p,i,false)).join('');PBP.i=L.length;PBP.cum=s.time;pbpBall(L.length-1);pbpFinal()}
function pbpSkip(){if(!PBP.on||PBP.fin)return;pbpAll()} /* v2.21: jumps to the final state and waits there */
function pbpGo(){
 if(!PBP.on)return;const fn=PBP.done,g=PBP.g;pbpClear();
 if(g!==G||!G)return;try{fn&&fn()}catch(e){window.__pbperr=(window.__pbperr||[]).concat(String(e&&e.stack||e));if(G&&G.mode==='pbp')G.mode='banner'}}
function pbpBtn(){if(!PBP.on)return;if(PBP.fin)pbpGo();else pbpSkip()}
function pbpWatch(){ /* left the game, or something else took over: remove the screen and go no further */
 if(!PBP.on)return;const ap=document.getElementById('app');
 if(G!==PBP.g||!G||G.mode!=='pbp'||!ap||!ap.classList.contains('gm'))pbpClear()}
(function(){const e=document.getElementById('pbp');if(!e)return;
 /* v2.21: a tap anywhere: while lines come it jumps to the end (on pointerdown); once the result shows, a tap (on click) goes on. The click that follows a skipping pointerdown is ignored, so one tap never does both. */
 e.addEventListener('pointerdown',x=>{PBP.dn=0;if(x.target.closest&&x.target.closest('button'))return;if(PBP.on&&!PBP.fin){PBP.dn=1;pbpSkip()}});
 e.addEventListener('click',x=>{if(x.target.closest&&x.target.closest('#pbGo')){pbpBtn();return}if(PBP.dn){PBP.dn=0;return}if(PBP.on&&PBP.fin)pbpGo()});
 document.addEventListener('keydown',x=>{if(!PBP.on||GPZ.on)return;if(x.key==='Escape'){x.preventDefault();x.stopImmediatePropagation();pzOpen();return}   /* v5.92 (#575) */if(x.key==='Enter'||x.key===' '){x.preventDefault();x.stopImmediatePropagation();pbpBtn()}},true);
})(); /* v2.21: no visibilitychange handler any more: a hidden page no longer goes on by itself, the report is still there when the player comes back */
engOn('FINAL',d=>{try{cmFinal(d)}catch(e){endGameShow(d)}});   /* v4.16: the final whistle pull-out first (cm.js) */engOn('HALF',showHalfShow);engOn('ASK_DEFENSE',toAskShow);engOn('PLAY_RESULT',pbpOpen);engOn('RECAP',olRecapEv);   /* v5.36: my play's recap goes to the online room (ol.js); offline nobody takes it */
