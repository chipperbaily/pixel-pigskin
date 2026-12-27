/* ---------- v5.82 (#476, Build's half) ARCADE's EXTRAS THE GAME OWNS ----------
   The pack lists STYLE, SPEED, FUN and its own extras (pk.js). These rows are the game's and stand in the same list, so they are shown, saved and hidden the same way; the pack never gets them (PK_HOST):
     simpleCall  SIMPLE PLAY CALL (ARCADE, off): PLAY CALL opens big cards, SHORT, DEEP and RUN (and TRICK with FUN), each with the play the game suggests of that kind. ALL PLAYS is the usual sheet.
     funGoals    CHALLENGES (FUN): one small goal at a time in the corner; doing it earns a star. The game's stars show at the end, all of them are counted on the phone. DAILY is not touched.
     funReplay   AUTO REPLAY (FUN): your touchdowns and gains of 30+ yards play once more by themselves; a tap skips.
     funParty    BIG CELEBRATIONS (FUN): a touchdown of yours gets more confetti and a longer cheer.
      THE TRICK CARD (FUN with the pack's TRICK PLAYS on): Gameplay's penTricks() on both sheets; a tap calls it for this snap (penTrickCall, penew.js).
   Only STADIUM with STYLE ARCADE; never RANKED or online (pkoOpts is null there). */
const PK_HOST=new Set(['simpleCall','funGoals','funReplay','funParty']);
const FN_ROWS=[{id:'simpleCall',label:'SIMPLE PLAY CALL',help:'PLAY CALL shows three big cards: SHORT, DEEP and RUN.',kind:'switch',def:false,group:'STYLE',scope:'arcade',where:['settings','more']},
 {id:'funGoals',label:'CHALLENGES',help:'Small goals during a game, for stars.',kind:'switch',def:true,group:'FUN',scope:'fun'},
 {id:'funReplay',label:'AUTO REPLAY',help:'Your touchdowns and gains of 30 yards or more play again. Tap to skip.',kind:'switch',def:true,group:'FUN',scope:'fun'},
 {id:'funParty',label:'BIG CELEBRATIONS',help:'More confetti and a longer cheer for your touchdowns.',kind:'switch',def:true,group:'FUN',scope:'fun'}];
/* the pack's list with the game's rows behind their own group */
function fnRows(a){try{if(!Array.isArray(a)||!a.some(o=>o&&o.id==='style'))return a;const out=a.filter(o=>o&&!PK_HOST.has(o.id));for(const r of FN_ROWS){if(r.scope==='fun'&&!out.some(o=>o.id==='fun'))continue;let k=-1;out.forEach((o,i)=>{if(o.group===r.group)k=i});out.splice(k<0?out.length:k+1,0,r)}return out}catch(e){return a}}
const fnArc=()=>{try{const o=n3Game()&&pkoOpts();return o&&o.style==='arcade'?o:null}catch(e){return null}};
const fnOn=id=>{const o=fnArc();return!!(o&&o.fun===true&&o[id]===true)};
/* ----- SIMPLE PLAY CALL ----- */
const FN_KINDS=[['SHORT','A quick, safe throw',['QUICK','SCREEN','SIDELINE']],['DEEP','A shot down the field',['DEEP','MIDDLE']],['RUN','Hand it off',['RUN']]];
function fnPlay(kinds){const sh=sugSheet()||S.plays.map((p,i)=>i);for(const[from,k]of[[sh,kinds.slice(0,1)],[S.plays.map((p,i)=>i),kinds.slice(0,1)],[sh,kinds]]){const L=[...new Set(from)].filter(i=>{const p=S.plays[i];try{return p&&sitOk(p)&&k.includes(playType(p))&&!(k.includes('DEEP')&&/short|safe|quick/i.test(casLine(p)))}catch(e){return false}});if(!L.length)continue;
  if(L.length>=3)try{const t=sugTop3(L.map(i=>S.plays[i]));if(t.length)return L[t[0].i]}catch(e){quiet('n3f:fnPlay',e)}
  return L.find(i=>!PC.rec.slice(0,2).includes(S.plays[i].name))??L[0]}return-1}
const fnSimple=()=>{const o=fnArc();return!!(o&&o.simpleCall===true&&G&&!G.pat&&!PC.all)};
/* the TRICK card(s): drawn like any big play card */
const fnTricks=()=>{try{return fnOn('funTrick')&&typeof penTricks==='function'?penTricks():[]}catch(e){return[]}};
const fnTrickCard=t=>`<button type="button" class="btn alt pc pcb" data-fnt="${hmEsc(t.id)}" data-g="1"><canvas width="400" height="304" data-fntc="${hmEsc(t.id)}" aria-hidden="true"></canvas><b class="bkn1"><i class="nw">${hmEsc(t.name)}</i></b><span class="bkds">${hmEsc(t.ds||'')}</span></button>`;
const fnTrkOn=()=>{try{return!!(typeof PEN!=='undefined'&&PEN.trk&&n3Game()&&callPlay()===PEN.trk)}catch(e){return false}};
{const n0=ccName;ccName=function(){return fnTrkOn()?plTitle(PEN.trk.name):n0.apply(this,arguments)}}   /* the PLAY CALL button names the trick */
function fnTrickPaint(e,T,fl){e.querySelectorAll('canvas[data-fntc]').forEach(c=>{const t=T.find(x=>x.id===c.dataset.fntc);if(t)try{thumbBig(c,t,fl)}catch(x){quiet('n3f:fnTrickPaint',x)}})}
{const d0=pcsDraw;pcsDraw=function(){const T=fnTricks();if(!fnSimple()){const r=d0.apply(this,arguments);try{if(T.length){const e=$('pcs'),h=e.querySelector('.pch');if(h){const d=document.createElement('div');d.className='fntr';d.innerHTML=`<h4 class="sugh">TRICK</h4><div class="pgrid pcbig">${T.map(fnTrickCard).join('')}</div>`;const l=e.querySelector('.row:last-child');if(l)l.before(d);else e.append(d);fnTrickPaint(d,T,!!(G&&G.flip));nmFit(d)}}}catch(x){quiet('n3f:pcsDraw',x)}return r}
  const e=$('pcs'),fl=!!(G&&G.flip),cp=callPlay(),cur=cp?S.plays.indexOf(cp):-1;if(!PC.fn||PC.fnk!==G.sn+'|'+G.down+'|'+G.los){PC.fnk=G.sn+'|'+G.down+'|'+G.los;PC.fn=FN_KINDS.map(k=>fnPlay(k[2]))}
  e.innerHTML=`<div class="pch"><h3>PLAY CALL</h3><button class="btn alt" data-a="close">CLOSE</button></div><div class="fnc${T.length?' f4':''}">${FN_KINDS.map((k,n)=>PC.fn[n]<0?'':`<div class="fnk"><h4>${k[0]}</h4><small>${k[1]}</small>${pcBig(PC.fn[n],cur)}</div>`).join('')}${T.length?`<div class="fnk"><h4>TRICK</h4><small>Just for fun</small>${fnTrickCard(T[0])}</div>`:''}</div><div class="row"><button type="button" class="btn alt" data-fnall="1">ALL PLAYS</button></div>`;
  try{pcBigPaint(e,fl)}catch(x){quiet('n3f:pcsDraw',x)}fnTrickPaint(e,T,fl);e.scrollTop=0;nmFit(e)}}
{const o0=openCalls;openCalls=function(){PC.all=false;return o0.apply(this,arguments)}}
document.addEventListener('click',e=>{try{if(!PC.on||!e.target.closest)return;const t=e.target.closest('[data-fnt]');if(t){penTrickCall(t.dataset.fnt);closeCalls();try{updCtl()}catch(x){quiet('n3f:on click',x)}return}if(e.target.closest('[data-fnall]')){PC.all=true;pcsDraw()}}catch(x){quiet('n3f:on click',x)}});
/* ----- CHALLENGES ----- */
const FN_K='pixelPigskin.funStars',FUNG={g:null,i:-1,n:0,bag:[],str:0,dr:0,yd:0,fd:0,flash:0,txt:''};
/* p = the play that just ended: {pass, gain, td, comp, sack, inc, bad, first, down}; c = the drive so far {n plays, fd first downs} ; true = done */
const FN_GOALS=[['Complete a 20-yard pass',p=>p.pass&&p.comp&&p.gain>=20],['Hit a 40-yard bomb',p=>p.pass&&p.comp&&p.gain>=40],['Complete 3 passes in a row',p=>FUNG.str>=3],['Run for 10 yards',p=>!p.pass&&p.gain>=10],
 ['Convert a 3rd down',p=>p.down===3&&(p.first||p.td)],['Score in 4 plays',(p,c)=>p.td&&c.n<=4],['Get 3 first downs in one drive',(p,c)=>c.fd>=3],['Throw a touchdown',p=>p.pass&&p.td],['Run in a touchdown',p=>!p.pass&&p.td],['Gain 50 yards in one drive',(p,c)=>c.yd>=50]];
function fnNext(){if(!FUNG.bag.length){FUNG.bag=FN_GOALS.map((x,i)=>i).filter(i=>i!==FUNG.i);for(let i=FUNG.bag.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[FUNG.bag[i],FUNG.bag[j]]=[FUNG.bag[j],FUNG.bag[i]]}}FUNG.i=FUNG.bag.pop();FUNG.dr=FUNG.yd=FUNG.fd=FUNG.str=0}
const fnStars=()=>Math.max(0,parseInt(lsGet(FN_K)||'0',10)||0);
function fnPlayed(p){if(FUNG.g!==G){FUNG.g=G;FUNG.n=0;FUNG.bag=[];FUNG.i=-1}if(FUNG.i<0)fnNext();
 FUNG.dr++;FUNG.yd+=p.gain;if(p.first)FUNG.fd++;if(p.pass)FUNG.str=p.comp?FUNG.str+1:0;
 if(FN_GOALS[FUNG.i][1](p,{n:FUNG.dr,fd:FUNG.fd,yd:FUNG.yd})){FUNG.n++;try{lsSet(FN_K,String(fnStars()+1))}catch(e){quiet('n3f:fnPlayed',e)}FUNG.txt='★ '+FN_GOALS[FUNG.i][0];FUNG.flash=performance.now()+3000;fnNext()}
 else if(p.bad||p.td)FUNG.dr=FUNG.yd=FUNG.fd=FUNG.str=0}
{const s0=startMyDrive;startMyDrive=function(){FUNG.dr=FUNG.yd=FUNG.fd=0;return s0.apply(this,arguments)}}
{const a0=applyPlay;applyPlay=function(r){let q=null;try{if(r&&n3Game()&&G.poss==='me'&&!G.pat)q={los:G.los,down:G.down,fd:G.fd}}catch(e){quiet('n3f:applyPlay',e)}const out=a0.apply(this,arguments);
  try{if(q){const k=r.kind,td=k==='td',bad=/^(int|pick6|fumble)$/.test(k),pass=r.type!=='run',gain=td?Math.round(100-q.los):bad||k==='incomplete'?0:Math.round(r.x-q.los),p={pass,gain,td,bad,sack:k==='sack',comp:pass&&(td||k==='tackle'||k==='oob'),down:q.down,first:!bad&&!td&&k!=='incomplete'&&q.los+gain>=q.fd};
   if(p.comp&&r.who&&r.who.pos==='QB')p.pass=p.comp=false;   /* a scramble is a run */
   FUNG.last=p;if(fnOn('funGoals'))fnPlayed(p);if(td&&fnOn('funParty'))fnParty();if((td||!bad&&gain>=30)&&fnOn('funReplay'))fnReplay()}}catch(e){FUNG.err=String(e&&e.message||e)}return out}}
function fnEl(id,h){let e=$(id);if(!e){e=document.createElement('div');e.id=id;$('app').appendChild(e)}if(e.dataset.k!==h){e.dataset.k=h;e.innerHTML=h}}
function fnTick(){try{const on=fnOn('funGoals')&&!HL.rp;if(on&&(FUNG.g!==G||FUNG.i<0)){FUNG.g=G;FUNG.n=0;FUNG.bag=[];FUNG.i=-1;fnNext()}const fl=on&&performance.now()<FUNG.flash,sh=on&&(fl||G.mode==='presnap'&&G.poss==='me'&&!(MQ.cur.top&&MQ.cur.top.kind==='TIP'));
 if(sh)fnEl('fngo',fl?`<b class="fnd">${hmEsc(FUNG.txt)}</b>`:`<small>CHALLENGE${FUNG.n?' · '+'★'.repeat(Math.min(FUNG.n,5))+(FUNG.n>5?' '+FUNG.n:''):''}</small><span>${hmEsc(FN_GOALS[FUNG.i][0])}</span>`);ctlWant('fngo',sh)}catch(e){quiet('n3f:fnTick',e)}}
{const a0=ctlApply;ctlApply=function(){fnTick();return a0.apply(this,arguments)}}
/* the final screen: this game's stars and all of them */
{const h0=hlPost;hlPost=function(){const r=h0.apply(this,arguments);try{const post=$('post');if(FUNG.g===G&&FUNG.n>0&&!post.querySelector('.fnps')){const d=document.createElement('p');d.className='sm fnps';d.textContent=`★ ${FUNG.n} challenge${FUNG.n===1?'':'s'} done · ${fnStars()} star${fnStars()===1?'':'s'} in all`;const h=post.querySelector('h1');if(h)h.after(d)}}catch(e){quiet('n3f:hlPost',e)}return r}}
/* ----- BIG CELEBRATIONS ----- */
function fnParty(){if(RM())return;[500,1100,1700].forEach(t=>setTimeout(()=>{try{if(GMD&&!HL.rp)confetti()}catch(e){quiet('n3f:fnParty',e)}},t));setTimeout(()=>{try{sndFan(true,true)}catch(e){quiet('n3f:fnParty',e)}},1500)}
/* ----- AUTO REPLAY: once the result stands, the replay viewer opens by itself without its buttons and closes at the play's end or at a tap; the result's timer waits ----- */
function fnReplay(){const g=G;clearTimeout(FUNG.rt);let n=0;const go=()=>{try{if(G!==g||G.mode!=='banner'||!G.bn||HL.rp||UI.scr)return;if(G.bn.pre>0||!rplHas()||!N3.ready){if(n++<40)FUNG.rt=setTimeout(go,100);return}
   FUNG.hold={bn:G.bn,left:G.bn.left};G.bn.left=1e9;rplOpen();if(!HL.rp){fnRplEnd();return}document.body.classList.add('fnrp');FUNG.rp=HL.rp;FUNG.t1=performance.now()+20000;FUNG.rt=setTimeout(fnRplTick,100)}catch(e){fnRplEnd()}};FUNG.rt=setTimeout(go,900)}
function fnRplTick(){try{if(!FUNG.rp)return;if(HL.rp!==FUNG.rp){fnRplEnd();return}if(HL.rp.t>=rplLen()+.4||performance.now()>FUNG.t1){rplClose();fnRplEnd();return}}catch(e){fnRplEnd();return}FUNG.rt=setTimeout(fnRplTick,60)}
function fnRplEnd(){clearTimeout(FUNG.rt);FUNG.rp=null;document.body.classList.remove('fnrp');const h=FUNG.hold;FUNG.hold=null;if(h&&G&&G.bn===h.bn)G.bn.left=Math.min(h.left,.5)}
function fnSkip(e){if(!FUNG.rp)return;e.preventDefault();e.stopPropagation();if(e.stopImmediatePropagation)e.stopImmediatePropagation();try{rplClose()}catch(x){quiet('n3f:fnSkip',x)}fnRplEnd()}
addEventListener('pointerdown',fnSkip,true);addEventListener('keydown',e=>{if(FUNG.rp&&!e.repeat)fnSkip(e)},true);
try{queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{FUNG,FN_GOALS,fnOn,fnRows,fnStars,fnPlayed,fnPlay,fnReplay})}catch(e){quiet('n3f:start',e)}})}catch(e){quiet('n3f:start',e)}
