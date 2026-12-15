/* ----- EXIT GAME (v1.81). The panel opens at a pre-snap only (button in the corner, or Escape when nothing else is open).
   SAVE AND EXIT uses the v1.77 snapshot writer (gsWrite) and records nothing; ABANDON GAME uses gsClear. KEEP PLAYING touches no game data. ----- */
const XP={on:false,v:'main'};
function xpQ(g){if(g.dfo)return'POSSESSION '+g.dfo.n+' OF '+g.dfo.N;try{const q=$('ghq'),t=$('ght');if(q&&t&&q.textContent&&t.textContent&&!G.online)return q.textContent+' '+t.textContent}catch(e){}   /* v4.68 (#151): the clock exactly as the banner shows it */const ql=qLbl(g),qn=/^Q[1-4]$/.test(ql)?+ql[1]:0,cq=qn?Math.ceil(Math.max(0,g.clock-(4-qn)*g.qLen)):Math.ceil(g.clock);return ql+' '+Math.floor(cq/60)+':'+String(cq%60).padStart(2,'0')} /* v3.37: the same quarter label and quarter clock as the scoreboard (it used to show the game clock) */
function xpPanel(){let e=$('xp');
 if(!e){e=document.createElement('div');e.id='xp';e.className='screen ovp';e.style.background='rgba(4,7,16,.9)';$('app').appendChild(e);
  for(const ev of['keydown','keyup'])e.addEventListener(ev,x=>{x.stopPropagation();if(ev==='keydown'&&x.key==='Escape'){x.preventDefault();xpEsc()}}); /* keys typed here never reach the game */
  e.addEventListener('click',x=>{if(x.target===e){xpEsc();return} /* a tap outside the panel */
   const b=x.target.closest&&x.target.closest('[data-xp]');if(!b)return;const a=b.dataset.xp;
   if(a==='save')xpSave();else if(a==='abandon'){XP.v='ask';xpDraw()}else if(a==='no'){XP.v='main';xpDraw()}
   else if(a==='yes')xpAbandon();else if(a==='keep')xpClose();else if(a==='olleave'){xpClose();olLeave()}})}
 return e}
function xpDraw(msg){const e=xpPanel();if(!G)return;
 const m=msg?`<div class="sm" style="color:#ffd400" id="xpm">${sc(`${hmEsc(msg)}`)}</div>`:'<div id="xpm"></div>';
 e.innerHTML=XP.v==='ask'
  ?`<div class="xpc"><h1 class="mh">ABANDON GAME?</h1><div class="sm" style="line-height:1.7">${sc(`THIS GAME WILL NOT COUNT.${S.sbx?'':' THE SAVED GAME WILL BE DELETED.'}`)}</div><div class="row"><button class="btn" data-xp="no">NO</button><button class="btn alt" data-xp="yes">YES</button></div></div>`
  :`<div class="xpc"><h1 class="mh">LEAVE THIS GAME?</h1><div class="sm">${sc(`${G.home===false?'AT':'VS'} ${hmEsc(tn(G.opp.name))}`)}</div><div class="xps"><div><span>${hmEsc(S.name)}</span> <b>${G.me}</b></div><div><span>${hmEsc(G.opp.name)}</span> <b>${G.op}</b></div></div><div class="sm">${sc(`${xpQ(G)}`)}</div>${m}
  ${S.sbx||G.online||G.mode!=='presnap'?'':'<button class="btn" data-xp="save">SAVE AND EXIT</button>'}${G.online?'<button class="btn alt" data-xp="olleave">LEAVE GAME</button>':G.exh?'<button class="btn alt" data-xp="yes">LEAVE</button>':'<button class="btn alt" data-xp="abandon">ABANDON GAME</button>'}<button class="btn alt" data-xp="keep">KEEP PLAYING</button></div>`}
function xpOpen(viaPause){if(XP.on||HP.on||PC.on||DS.on||!G||(viaPause!==true&&G.mode!=='presnap')||document.querySelector('#app .screen.on'))return; /* v2.06: LEAVE GAME on the PAUSE sheet (or the turn prompt's EXIT) opens it at any moment; SAVE AND EXIT is offered at a pre-snap only */
 try{XP.v='main';XP.fromPz=viaPause===true&&GPZ.on;XP.on=true;xpDraw();const e=$('xp');e.classList.add('on');e.scrollTop=0}catch(x){XP.on=false}}
function xpClose(){if(!XP.on)return;XP.on=false;XP.v='main';const fp=XP.fromPz;XP.fromPz=false;turnXpEnd();if(fp)pzClose();try{const e=$('xp');if(e){e.classList.remove('on');if(e.contains(document.activeElement))document.activeElement.blur()}}catch(x){}}
function xpEsc(){if(XP.v==='ask'){XP.v='main';xpDraw()}else xpClose()}
/* back to where the game was started from: the exhibition entry, or the league / classic hub. G is dropped, so nothing keeps running. */
function xpLeave(){try{pdaPartLeave()}catch(e){}try{recLeave()}catch(e){}try{usgQuit()}catch(e){}const exh=!!(G&&G.exh),tutFrom=G&&G.tut&&typeof TUT!=='undefined'?(TUT.from||'home'):null;xpClose();ctrl.down=false;ctrl.aim=null;ctrl.kaim=null;ctrl.ptr=false;ctrl.dir=0;ctrl.sv=0;fx=[];EXH=null;G=null;
 if(exh){if(S&&S.sbx)xhLeave();else openExh()}else renderHub()
 if(tutFrom){try{if(TUT.on){TUT.on=false;TUT.soft=false;try{styEnsure()}catch(e){}tutDraw()}}catch(e){}try{if(tutFrom==='help')openHelp();else ttlShow(true)}catch(e){}}}   /* v4.68 (#151): the tutorial goes back where it was started from */
function xpSave(){if(!G||G.mode!=='presnap'||!S||!S.id)return;
 gsWrite(); /* the same function v1.77 calls at every pre-snap, so the snapshot is exactly current */
 let ok=false;try{const o=gsPeek();ok=!!o&&gsMatch(o)}catch(e){}
 if(!ok){xpDraw('Could not save the game on this device. KEEP PLAYING or try again.');return}
 xpLeave()}
function xpAbandon(){if(!G||!S)return;gsClear();xpLeave()}

