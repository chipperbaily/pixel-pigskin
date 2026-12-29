/* ----- EXIT GAME (v1.81). The panel opens at a pre-snap only (button in the corner, or Escape when nothing else is open).
   SAVE AND LEAVE uses the v1.77 snapshot writer (gsWrite) and records nothing; Give up this game uses gsClear. KEEP PLAYING touches no game data. ----- */
const XP={on:false,v:'main'};
function xpQ(g){if(g.trn&&g.dfo)return'';if(g.dfo)return'POSSESSION '+g.dfo.n+' OF '+g.dfo.N;try{const q=$('ghq'),t=$('ght');if(q&&t&&q.textContent&&t.textContent&&!G.online)return q.textContent+' '+t.textContent}catch(e){quiet('ex:xpQ',e)}   /* v4.68 (#151): the clock exactly as the banner shows it */const ql=qLbl(g),qn=/^Q[1-4]$/.test(ql)?+ql[1]:0,cq=qn?Math.ceil(Math.max(0,g.clock-(4-qn)*g.qLen)):Math.ceil(g.clock);return ql+' '+Math.floor(cq/60)+':'+String(cq%60).padStart(2,'0')} /* v3.37: the same quarter label and quarter clock as the scoreboard (it used to show the game clock) */
function xpPanel(){let e=$('xp');
 if(!e){e=scrOvMake('xp');   /* v4.89 (#205) */
  for(const ev of['keydown','keyup'])e.addEventListener(ev,x=>{x.stopPropagation();if(ev==='keydown'&&x.key==='Escape'){x.preventDefault();xpEsc()}}); /* keys typed here never reach the game */
  e.addEventListener('click',x=>{if(x.target===e){xpEsc();return} /* a tap outside the panel */
   const b=x.target.closest&&x.target.closest('[data-xp]');if(!b)return;const a=b.dataset.xp;
   if(a==='save')xpSave();else if(a==='abandon'){XP.v='ask';xpDraw()}else if(a==='no'){XP.v='main';xpDraw()}
   else if(a==='restart'){XP.v='rst';xpDraw()}else if(a==='rstyes')xpRestart();   /* v5.46 (owner): a quick game can be abandoned for a new one */
   else if(a==='yes')xpAbandon();else if(a==='keep')xpClose();else if(a==='olleave'){xpClose();olLeave()}})}
 return e}
/* v5.46 (owner, Dec 23: "need way to abandon quick game. so can start a new one"): a SCRIMMAGE game's LEAVE panel has START A NEW GAME: this game ends (it never counts) and
   a fresh one kicks off at once with the same teams, level and setup (and the ENGINE setting). Not online, not in the TRAINING ROOM, the tutorial, RANKED or the DAILY CHALLENGE. */
const xpCanRestart=()=>{try{return !!(G&&G.exh&&G.opp&&!G.online&&!OL.on&&!G.trn&&!G.tut&&!rkOf()&&!G.daily&&!G.dfo&&!(typeof TRN!=='undefined'&&TRN.on))}catch(e){return false}};
function xpRestart(){if(!xpCanRestart())return;const ex={o:G.opp,home:G.home,first:G.first,psty:G.psty||null,eng:null};   /* the same set-up REMATCH uses (scr.js), with the same team kicking off */
 xpClose();n3Start(()=>{try{pdaPartLeave()}catch(e){quiet('ex:xpRestart',e)}try{recLeave()}catch(e){quiet('ex:xpRestart',e)}try{usgQuit()}catch(e){quiet('ex:xpRestart',e)}gameReset();ex.eng=n3Eng();EXH=ex;startGame()})}   /* the pack loads first: CANCEL there leaves this game as it is */
/* v6.15 (#627, 97): one box (qbox.js), KEEP PLAYING first. XPK = what a kind of game changes: rk.js and dl.js put a function there that gives {p, b, link} or nothing */
const XPK=[];
function xpDraw(msg){const e=xpPanel();if(!G)return;const q=/^(\S+)\s*(.*)$/.exec(xpQ(G))||['','',''],when=/^Q\d$/.test(q[1])?'Quarter '+q[1][1]+', '+q[2]:q[1]==='OT'?'Overtime, '+q[2]:xpQ(G);
 let k=null;for(const f of XPK){try{k=k||f()}catch(x){quiet('ex:xpDraw',x)}}
 const can=xpCanSave(),no=S.sbx||can?'':' The game can\'t be saved right now.';
 k=k||(G.online?{b:['LEAVE GAME','data-xp="olleave"']}:G.exh?{b:['LEAVE','data-xp="yes"'],link:xpCanRestart()?['Start a new game','data-xp="restart"']:null}:S.sbx?{b:['LEAVE','data-xp="yes"']}:can?{b:['SAVE AND LEAVE','data-xp="save"'],link:['Give up this game','data-xp="abandon"']}:{b:['LEAVE','data-xp="abandon"'],p:no});
 e.innerHTML=XP.v==='ask'?QBOX.html({t:'Give up this game?',p:'It will not count.'+(S.sbx?'':' The saved game is deleted too.'),b:[['NO, GO BACK','data-xp="no"'],['YES, GIVE UP','data-xp="yes"','red']]})
  :XP.v==='rst'?QBOX.html({t:'Start a new game?',p:'This game ends and does not count. A new one kicks off with the same teams.',b:[['NO, GO BACK','data-xp="no"'],['YES, NEW GAME','data-xp="rstyes"','red']]})
  :QBOX.html({t:'Leave the game?',p:`${S.name} ${G.me}, ${G.opp.name} ${G.op}. ${when}.${k.p||''}`,x:msg?`<p id="xpm" class="bad" role="alert">${hmEsc(msg)}</p>`:'',b:[['KEEP PLAYING','data-xp="keep"'],k.b],link:k.link});
 xpFocus()}
function xpFocus(){const y=document.querySelector('#xp.on .y');if(y)try{y.focus({preventScroll:true})}catch(x){/*fine: focus*/}}
function xpOpen(viaPause){if(XP.on||HP.on||PC.on||DS.on||!G||(viaPause!==true&&G.mode!=='presnap')||document.querySelector('#app .screen.on'))return; /* v2.06: LEAVE GAME on the PAUSE sheet (or the turn prompt's EXIT) opens it at any moment; SAVE AND EXIT is offered at a pre-snap only */
 try{XP.v='main';XP.fromPz=viaPause===true&&GPZ.on;XP.on=true;xpDraw();scrOvShow('xp');xpFocus()}catch(x){XP.on=false}}
function xpClose(){if(!XP.on)return;XP.on=false;XP.v='main';const fp=XP.fromPz;XP.fromPz=false;turnXpEnd();if(fp)pzClose();try{scrOvHide('xp')}catch(x){quiet('ex:xpClose',x)}}   /* v4.89 (#205) */
function xpEsc(){if(XP.v!=='main'){XP.v='main';xpDraw()}else{if(GPZ.on)XP.fromPz=false;xpClose()}}   /* v5.92 (#575): Escape and B go one screen back, to the menu; KEEP PLAYING goes back to the game */
/* back to where the game was started from: the exhibition entry, or the league / classic hub. G is dropped, so nothing keeps running. */
function xpLeave(){try{pdaPartLeave()}catch(e){quiet('ex:xpLeave',e)}try{recLeave()}catch(e){quiet('ex:xpLeave',e)}try{usgQuit()}catch(e){quiet('ex:xpLeave',e)}const exh=!!(G&&G.exh),tutFrom=G&&G.tut&&typeof TUT!=='undefined'?(TUT.from||'home'):null;xpClose();gameReset();   /* v4.88 (#199): one reset and one landing (rst.js) */
 if(exh){if(S&&S.sbx)xhLeave();else gameLand('exh')}else gameLand('league')
 if(tutFrom){try{if(TUT.on){TUT.on=false;TUT.soft=false;try{styEnsure()}catch(e){quiet('ex:xpLeave',e)}tutDraw()}}catch(e){quiet('ex:xpLeave',e)}try{tuSet(TUT_KEY);lsSet(QS_KEY,'1')}catch(e){quiet('ex:xpLeave',e)}   /* v5.52 (#373): leaving the first game marks it done, so HOME's PLAY NOW doesn't start the same guided game again; SCRIMMAGE opens the set-up from then on */
  try{if(tutFrom==='help')openHelp();else{ttlShow(true);hmOpen('ex')}}catch(e){try{ttlShow(true)}catch(x){quiet('ex:xpLeave',x)}}}}   /* from HOME: land on the SCRIMMAGE set-up set-up */   /* v4.68 (#151): the tutorial goes back where it was started from */
const xpCanSave=()=>G.mode==='presnap'||G.mode==='dcall'&&!!G.dd;   /* v5.92 (#578): between two of their downs the game is saved too (p3.js ddStep) */
function xpSave(){if(!G||!xpCanSave()||!S||!S.id)return;
 gsWrite(G.mode==='dcall'?{k:'opp',x:G.dd.start}:undefined); /* the same function v1.77 calls at every pre-snap, so the snapshot is exactly current */
 let ok=false;try{const o=gsPeek();ok=!!o&&gsMatch(o)}catch(e){quiet('ex:xpSave',e)}
 if(!ok){xpDraw('Could not save the game on this device. KEEP PLAYING or try again.');return}
 xpLeave()}
function xpAbandon(){if(!G||!S)return;gsClear();xpLeave()}

