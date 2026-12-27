/* ----- EXIT GAME (v1.81). The panel opens at a pre-snap only (button in the corner, or Escape when nothing else is open).
   SAVE AND EXIT uses the v1.77 snapshot writer (gsWrite) and records nothing; ABANDON GAME uses gsClear. KEEP PLAYING touches no game data. ----- */
const XP={on:false,v:'main'};
function xpQ(g){if(g.dfo)return'POSSESSION '+g.dfo.n+' OF '+g.dfo.N;try{const q=$('ghq'),t=$('ght');if(q&&t&&q.textContent&&t.textContent&&!G.online)return q.textContent+' '+t.textContent}catch(e){quiet('ex:xpQ',e)}   /* v4.68 (#151): the clock exactly as the banner shows it */const ql=qLbl(g),qn=/^Q[1-4]$/.test(ql)?+ql[1]:0,cq=qn?Math.ceil(Math.max(0,g.clock-(4-qn)*g.qLen)):Math.ceil(g.clock);return ql+' '+Math.floor(cq/60)+':'+String(cq%60).padStart(2,'0')} /* v3.37: the same quarter label and quarter clock as the scoreboard (it used to show the game clock) */
function xpPanel(){let e=$('xp');
 if(!e){e=scrOvMake('xp');   /* v4.89 (#205) */
  for(const ev of['keydown','keyup'])e.addEventListener(ev,x=>{x.stopPropagation();if(ev==='keydown'&&x.key==='Escape'){x.preventDefault();xpEsc()}}); /* keys typed here never reach the game */
  e.addEventListener('click',x=>{if(x.target===e){xpEsc();return} /* a tap outside the panel */
   const b=x.target.closest&&x.target.closest('[data-xp]');if(!b)return;const a=b.dataset.xp;
   if(a==='save')xpSave();else if(a==='abandon'){XP.v='ask';xpDraw()}else if(a==='no'){XP.v='main';xpDraw()}
   else if(a==='restart'){XP.v='rst';xpDraw()}else if(a==='rstyes')xpRestart();   /* v5.46 (owner): a quick game can be abandoned for a new one */
   else if(a==='yes')xpAbandon();else if(a==='keep')xpClose();else if(a==='olleave'){xpClose();olLeave()}})}
 return e}
/* v5.46 (owner, Dec 23: "need way to abandon quick game. so can start a new one"): a QUICK PLAY game's LEAVE panel has START A NEW GAME: this game ends (it never counts) and
   a fresh one kicks off at once with the same teams, level and setup (and the ENGINE setting). Not online, not in the TRAINING ROOM, the tutorial, RANKED or the DAILY CHALLENGE. */
const xpCanRestart=()=>{try{return !!(G&&G.exh&&G.opp&&!G.online&&!OL.on&&!G.trn&&!G.tut&&!G.rk&&!G.daily&&!G.dfo&&!(typeof TRN!=='undefined'&&TRN.on))}catch(e){return false}};
function xpRestart(){if(!xpCanRestart())return;const ex={o:G.opp,home:G.home,first:G.first,psty:G.psty||null,eng:null};   /* the same set-up REMATCH uses (scr.js), with the same team kicking off */
 xpClose();n3Start(()=>{try{pdaPartLeave()}catch(e){quiet('ex:xpRestart',e)}try{recLeave()}catch(e){quiet('ex:xpRestart',e)}try{usgQuit()}catch(e){quiet('ex:xpRestart',e)}gameReset();ex.eng=n3Eng();EXH=ex;startGame()})}   /* the pack loads first: CANCEL there leaves this game as it is */
function xpDraw(msg){const e=xpPanel();if(!G)return;
 const m=msg?`<div class="sm" style="color:#ffd400" id="xpm">${sc(`${hmEsc(msg)}`)}</div>`:'<div id="xpm"></div>';
 e.innerHTML=XP.v==='ask'
  ?`<div class="xpc"><h1 class="mh">ABANDON GAME?</h1><div class="sm" style="line-height:1.7">${sc(`THIS GAME WILL NOT COUNT.${S.sbx?'':' THE SAVED GAME WILL BE DELETED.'}`)}</div><div class="row"><button class="btn" data-xp="no">NO</button><button class="btn alt" data-xp="yes">YES</button></div></div>`
  :XP.v==='rst'?`<div class="xpc"><h1 class="mh">START A NEW GAME?</h1><div class="sm" style="line-height:1.7">${sc(`THIS GAME ENDS AND DOES NOT COUNT. A NEW ONE KICKS OFF WITH THE SAME TEAMS.`)}</div><div class="row"><button class="btn" data-xp="no">NO</button><button class="btn alt" data-xp="rstyes">YES, NEW GAME</button></div></div>`
  :`<div class="xpc"><h1 class="mh">LEAVE THIS GAME?</h1><div class="sm">${sc(`${G.home===false?'AT':'VS'} ${hmEsc(tn(G.opp.name))}`)}</div><div class="xps"><div><span>${hmEsc(S.name)}</span> <b>${G.me}</b></div><div><span>${hmEsc(G.opp.name)}</span> <b>${G.op}</b></div></div><div class="sm">${sc(`${xpQ(G)}`)}</div>${m}
  ${S.sbx||G.online||!xpCanSave()?'':'<button class="btn" data-xp="save">SAVE AND EXIT</button>'}${G.online?'<button class="btn alt" data-xp="olleave">LEAVE GAME</button>':G.exh?(xpCanRestart()?'<button class="btn alt" data-xp="restart">START A NEW GAME</button>':'')+'<button class="btn alt" data-xp="yes">LEAVE</button>':'<button class="btn alt" data-xp="abandon">ABANDON GAME</button>'}<button class="btn${S.sbx||G.online||!xpCanSave()?'':' alt'}" data-xp="keep">KEEP PLAYING</button></div>`}
function xpOpen(viaPause){if(XP.on||HP.on||PC.on||DS.on||!G||(viaPause!==true&&G.mode!=='presnap')||document.querySelector('#app .screen.on'))return; /* v2.06: LEAVE GAME on the PAUSE sheet (or the turn prompt's EXIT) opens it at any moment; SAVE AND EXIT is offered at a pre-snap only */
 try{XP.v='main';XP.fromPz=viaPause===true&&GPZ.on;XP.on=true;xpDraw();scrOvShow('xp')}catch(x){XP.on=false}}
function xpClose(){if(!XP.on)return;XP.on=false;XP.v='main';const fp=XP.fromPz;XP.fromPz=false;turnXpEnd();if(fp)pzClose();try{scrOvHide('xp')}catch(x){quiet('ex:xpClose',x)}}   /* v4.89 (#205) */
function xpEsc(){if(XP.v==='ask'){XP.v='main';xpDraw()}else{if(GPZ.on)XP.fromPz=false;xpClose()}}   /* v5.92 (#575): Escape and B go one screen back, to the menu; KEEP PLAYING goes back to the game */
/* back to where the game was started from: the exhibition entry, or the league / classic hub. G is dropped, so nothing keeps running. */
function xpLeave(){try{pdaPartLeave()}catch(e){quiet('ex:xpLeave',e)}try{recLeave()}catch(e){quiet('ex:xpLeave',e)}try{usgQuit()}catch(e){quiet('ex:xpLeave',e)}const exh=!!(G&&G.exh),tutFrom=G&&G.tut&&typeof TUT!=='undefined'?(TUT.from||'home'):null;xpClose();gameReset();   /* v4.88 (#199): one reset and one landing (rst.js) */
 if(exh){if(S&&S.sbx)xhLeave();else gameLand('exh')}else gameLand('league')
 if(tutFrom){try{if(TUT.on){TUT.on=false;TUT.soft=false;try{styEnsure()}catch(e){quiet('ex:xpLeave',e)}tutDraw()}}catch(e){quiet('ex:xpLeave',e)}try{tuSet(TUT_KEY);lsSet(QS_KEY,'1')}catch(e){quiet('ex:xpLeave',e)}   /* v5.52 (#373): leaving the first game marks it done, so HOME's PLAY NOW doesn't start the same guided game again; QUICK PLAY opens the set-up from then on */
  try{if(tutFrom==='help')openHelp();else{ttlShow(true);hmOpen('ex')}}catch(e){try{ttlShow(true)}catch(x){quiet('ex:xpLeave',x)}}}}   /* from HOME: land on the QUICK PLAY set-up set-up */   /* v4.68 (#151): the tutorial goes back where it was started from */
const xpCanSave=()=>G.mode==='presnap'||G.mode==='dcall'&&!!G.dd;   /* v5.92 (#578): between two of their downs the game is saved too (p3.js ddStep) */
function xpSave(){if(!G||!xpCanSave()||!S||!S.id)return;
 gsWrite(G.mode==='dcall'?{k:'opp',x:G.dd.start}:undefined); /* the same function v1.77 calls at every pre-snap, so the snapshot is exactly current */
 let ok=false;try{const o=gsPeek();ok=!!o&&gsMatch(o)}catch(e){quiet('ex:xpSave',e)}
 if(!ok){xpDraw('Could not save the game on this device. KEEP PLAYING or try again.');return}
 xpLeave()}
function xpAbandon(){if(!G||!S)return;gsClear();xpLeave()}

