/* ---------- v5.82 (#476, Build's half) ARCADE's EXTRAS THE GAME OWNS ----------
   The pack lists STYLE, SPEED, FUN and its own extras (pk.js). These rows are the game's and stand in the same list, so they are shown, saved and hidden the same way; the pack never gets them (PK_HOST):
     funGoals    CHALLENGES (FUN): one small goal at a time in the corner; doing it earns a star. The game's stars show at the end, all of them are counted on the phone. DAILY is not touched.
     funReplay   AUTO REPLAY (FUN): your touchdowns and gains of 30+ yards play once more by themselves; a tap skips.
     funParty    BIG CELEBRATIONS (FUN): a touchdown of yours gets more confetti and a longer cheer.
      THE TRICK CARD (FUN with the pack's TRICK PLAYS on): Gameplay's penTricks() on both sheets; a tap calls it for this snap (penTrickCall, penew.js).
   Only STADIUM with STYLE ARCADE; never RANKED or online (pkoOpts is null there). */
const PK_HOST=new Set(['funGoals','funReplay','funParty']);
const FN_ROWS=[{id:'funGoals',label:'CHALLENGES',help:'Small goals during a game, for stars.',kind:'switch',def:true,group:'FUN',scope:'fun'},
 {id:'funReplay',label:'AUTO REPLAY',help:'Your touchdowns and gains of 30 yards or more play again. Tap to skip.',kind:'switch',def:true,group:'FUN',scope:'fun'},
 {id:'funParty',label:'BIG CELEBRATIONS',help:'More confetti and a longer cheer for your touchdowns.',kind:'switch',def:true,group:'FUN',scope:'fun'}];
/* v6.68 (#890): the words no longer say ARCADE only; MOVES names the dive and leap only where they happen */
const FN_HELP={fun:()=>fnCan('funTrick')?'Trick plays, spins, stiff arms and more. Turn off any you do not like.':'Extras for ARCADE. Turn off any you do not like.',funTrick:()=>'Adds the flea flicker, the halfback pass and the hook and lateral to your play call.',
 funMoves:()=>'Swipe on a run: forward is a stiff arm, back is a spin, sideways is a juke.'+(fnCan('funGrab')?' Tap while a pass is in the air to dive or leap for it.':fnCan('funMoves')?' In ARCADE, tap while a pass is in the air to dive or leap for it.':' Tap while a pass is in the air to dive or leap for it.')};
/* the pack's list with the game's rows behind their own group */
function fnRows(a){try{if(!Array.isArray(a)||!a.some(o=>o&&o.id==='style'))return a;const out=a.filter(o=>o&&!PK_HOST.has(o.id));for(const r of FN_ROWS){if(r.scope==='fun'&&!out.some(o=>o.id==='fun'))continue;let k=-1;out.forEach((o,i)=>{if(o.group===r.group)k=i});out.splice(k<0?out.length:k+1,0,r)}return out.map(o=>o.id!=='fun'&&o.scope!=='fun'?o:Object.assign({},o,{sim:!fnPk()&&typeof o.sim==='boolean'?o.sim:fnCan(o.id)},FN_HELP[o.id]?{help:FN_HELP[o.id]()}:null))}catch(e){return a}}
/* v6.68 (#890, owner): FUN works on GRIDIRON without ARCADE too. In SIM each extra shows and counts only if the pack can do it: its own flag. Before a pack is loaded the kept list knows (sim, saved with it, pk.js); no list yet: pack 76 has tricks and moves.
   fnSim(e) = this row doesn't need ARCADE. The setup then asks for each by name (trickOk, movesOk, grabOk, hotOk, slowOk); ARCADE goes on reading setup.opts */
const FN_SIM={funTrick:['trickAny',76],funMoves:['movesAny',76],funHot:['hotAny'],funSlow:['slowAny'],funGrab:['grabAny']};
const fnPk=()=>typeof PPNEW!=='undefined'&&!!PPNEW&&typeof PPNEW.play==='function';
const fnCan=id=>{try{const c=FN_SIM[id];if(!c)return(id==='fun'||PK_HOST.has(id))&&fnCan('funTrick');return fnPk()?!!PPNEW[c[0]]:!!c[1]&&THR.has(c[1])}catch(e){return false}};
const fnSim=e=>!!e&&e.sim===true;
const fnOn=id=>{try{const o=n3Game()&&pkoOpts();return!!(o&&o.fun===true&&o[id]===true&&(o.style==='arcade'||fnCan(id)))}catch(e){return false}};
/* he can dive or leap for the ball: ARCADE's MOVES, in SIM from the pack that says grabAny on */
const fnGrab=()=>{try{if(trnMvOk()&&!G.dfo&&fnCan('funGrab'))return true;const o=pkoOpts();return!!(o&&o.fun===true&&o.funMoves===true&&(o.style==='arcade'||fnCan('funGrab')))}catch(e){return false}};
{const s0=peSetup;peSetup=function(){const r=s0.apply(this,arguments);try{if(r&&!r.kick&&G&&G.poss==='me'&&!G.dfo&&r.opts&&r.opts.style!=='arcade'){if(fnOn('funTrick')&&!G.pat)r.trickOk=true;if(fnOn('funMoves')){r.movesOk=true;if(fnCan('funGrab'))r.grabOk=true}if(fnOn('funHot'))r.hotOk=true;if(fnOn('funSlow'))r.slowOk=true}}catch(e){quiet('n3f:peSetup',e)}return r}}
/* the TRICK plays (a tab of their own on the sheet, plc.js) */
const fnTricks=()=>{try{return(fnOn('funTrick')||trnArc()||trnTkOk())&&typeof penTricks==='function'?penTricks():[]}catch(e){return[]}};
const fnTrkOn=()=>{try{return!!(typeof PEN!=='undefined'&&PEN.trk&&n3Game()&&callPlay()===PEN.trk)}catch(e){return false}};
{const n0=ccName;ccName=function(){return fnTrkOn()?plTitle(PEN.trk.name):n0.apply(this,arguments)}}   /* the PLAY CALL button names the trick */
document.addEventListener('click',e=>{try{if(!PC.on||!e.target.closest)return;const t=e.target.closest('[data-fnt]');if(t){penTrickCall(t.dataset.fnt);closeCalls();try{updCtl()}catch(x){quiet('n3f:on click',x)}}}catch(x){quiet('n3f:on click',x)}});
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
   FUNG.hold={bn:G.bn,left:G.bn.left};G.bn.left=1e9;rplOpen();if(!HL.rp){fnRplEnd();return}document.body.classList.add('fnrp');document.body.style.setProperty('--skw',"'  ·  "+goW()+" TO SKIP'");FUNG.rp=HL.rp;FUNG.t1=performance.now()+20000;FUNG.rt=setTimeout(fnRplTick,100)}catch(e){fnRplEnd()}};FUNG.rt=setTimeout(go,900)}
function fnRplTick(){try{if(!FUNG.rp)return;if(HL.rp!==FUNG.rp){fnRplEnd();return}if(HL.rp.t>=rplLen()+.4||performance.now()>FUNG.t1){rplClose();fnRplEnd();return}}catch(e){fnRplEnd();return}FUNG.rt=setTimeout(fnRplTick,60)}
function fnRplEnd(){clearTimeout(FUNG.rt);FUNG.rp=null;document.body.classList.remove('fnrp');const h=FUNG.hold;FUNG.hold=null;if(h&&G&&G.bn===h.bn)G.bn.left=Math.min(h.left,.5)}
function fnSkip(e){if(!FUNG.rp)return;e.preventDefault();e.stopPropagation();if(e.stopImmediatePropagation)e.stopImmediatePropagation();try{rplClose()}catch(x){quiet('n3f:fnSkip',x)}fnRplEnd()}
addEventListener('pointerdown',fnSkip,true);addEventListener('keydown',e=>{if(FUNG.rp&&!e.repeat)fnSkip(e)},true);
try{queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{FUNG,FN_GOALS,fnOn,fnRows,fnStars,fnPlayed,fnReplay})}catch(e){quiet('n3f:start',e)}})}catch(e){quiet('n3f:start',e)}
