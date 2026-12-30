/* ---------- v5.93 (#603) WHY IT HAPPENED ----------
   The facts are measured: STADIUM's from the pack (PPNEW.explain(events, state), pack 55+: src/explain.js lists them), PIXEL's from the play recap (p3.js G.recap). The words are here. One name: XPL.
     XPL.last()   the last play of this game explained: {rows:[[label, sentence]...]} or null        XPL.open() / XPL.close()   the WHY? page (MENU, beside REPLAY)
   G.recap.rsn = one short reason for the result banner (p3.js rcLines puts it in the place of the seconds or the tackler: never one more line). Nothing is guessed: no fact, no words. */
const XPL=(()=>{
let L=null;
const BAN={HIT_AS_HE_THREW:'HIT AS HE THREW',BATTED:'BATTED AT THE LINE',SAFETY_HELP:'SAFETY HELP',INTO_COVERAGE:'THROWN INTO COVERAGE',ON_THE_RUN:'THROWN ON THE RUN',DROPPED:'DROPPED',FREE_BLITZER:'A BLITZER CAME FREE',NOBODY_BLOCKED_HIM:'NOBODY BLOCKED HIM',HELD_IT_TOO_LONG:'HELD IT TOO LONG',BLITZ_GOT_HIM:'THE BLITZ GOT HIM',BLOCK_BEATEN:'A BLOCKER GOT BEAT',SEEN_IT:'THEY KNEW THIS PLAY',LOST_YOUR_MAN:'THEY LOST YOUR MAN',BIT_ON_THE_FAKE:'THEY BIT ON THE FAKE',BIG_HOLE:'BIG HOLE'};
const TIP={INTO_COVERAGE:'Look for a man with more room, or throw it away.',ON_THE_RUN:'Stop your feet before you throw.',HIT_AS_HE_THREW:'Throw a little sooner, or move away from the rush.',HELD_IT_TOO_LONG:'Throw sooner. A short route is open first.',FREE_BLITZER:'Against a blitz, throw short and fast. CHECK, HOT does that.',BLITZ_GOT_HIM:'Against a blitz, throw short and fast. CHECK, HOT does that.',SAFETY_HELP:'A safety stood deep there. Try the other side or a shorter throw.',SEEN_IT:'Mix your calls. They have seen this one too often.'};
const POS={DL:'a lineman',LB:'a linebacker',CB:'a cornerback',S:'a safety',OL:'a blocker',RB:'the back',TE:'the tight end',WR:'a receiver'},who=w=>w?POS[w.pos]||'a defender':'a defender',cap=s=>s?s[0].toUpperCase()+s.slice(1):'';
const sec=t=>t.toFixed(1)+(t.toFixed(1)==='1.0'?' second':' seconds'),yd=n=>Math.abs(n)+(Math.abs(n)===1?' yard':' yards'),ROOM={open:'open',step:'a step of room',covered:'covered'};
/* v6.59 (#838, 6): on GRIDIRON the man's name on the field: X, Y, B, A, RB, or his number for a keyboard */
const tag=n=>{try{const i=n3Game()?['WR1','WR2','WR3','TE','RB'].indexOf(n):-1,g=i<0?'':String(n3Glyphs()[i]||'');return g?(/^\d$/.test(g)?'number '+g:g):n}catch(e){return n}};
const END={BROKEN_UP:'broken up',OVERTHROWN:'overthrown',UNDERTHROWN:'too short',DROPPED:'dropped',OUT_OF_BOUNDS:'out of bounds'};
/* the reason for the banner: the strongest one that the line doesn't say already */
function reason(F,r){for(const w of F.why){if(w==='BROKE_TACKLES')return`BROKE ${F.after?F.after.missed:2} TACKLES`;if(BAN[w]&&BAN[w]!==r.why&&!(w==='SAFETY_HELP'&&r.kind!=='incomplete'&&r.kind!=='int'&&r.kind!=='pick6'))return BAN[w]}return''}
function gainW(k,g){return k==='sack'?`A sack${g<0?', '+yd(g)+' lost':''}.`:k==='td'?'Touchdown!':g>0?`${yd(g)} gained.`:g<0?`${yd(g)} lost.`:'No gain.'}
function result(r,F){const k=r.kind;let s=k==='incomplete'?'Incomplete'+(r.why?', '+r.why.toLowerCase():'')+'.':k==='int'||k==='pick6'?`Picked off${r.by?' by '+byWho(r.by).toLowerCase():''}${k==='pick6'?' and run back for a touchdown':''}.`:cap(gainW(k,r.gain|0));if(k==='fumble')s='Fumbled. '+s;
 if(F&&F.after&&F.after.missed>=2)s+=` You broke ${F.after.missed} tackles.`;return s}
/* the facts of one play -> at most six short lines */
function xplRows(r,F,call,Q){const o=[],run=F?F.call.run:!r.play&&!r.tgt&&r.kind!=='sack'&&r.kind!=='incomplete';
 if(call)o.push(['YOU CALLED',`${plTitle(call)}, a ${run?'run':'pass'}.`]);else if(run)o.push(['YOU CALLED','A run.']);
 if(r.def)o.push(['THEY RAN',`${plTitle(r.def)}.${r.look?` It looked like ${plTitle(r.look)}.`:''}${F&&F.they.blitz&&F.they.rush?` ${F.they.rush} men rushed.`:''}`]);
 if(F&&F.thr){const t=F.thr,a=[t.to?'to '+tag(t.to):'',t.t!=null?'after '+sec(t.t):'',t.moving?'on the run':'feet set'].filter(Boolean).join(', ');let s=cap(a)+'.';if(t.open)s+=` He was ${t.open==='step'?'a step open':t.open}${t.openAt&&t.openAt!==t.open?', then '+(t.openAt==='step'?'a step open':t.openAt)+' when it got there':''}.`;o.push(['THE THROW',s])}
 else if(F&&F.kind==='run'&&F.run){const u=F.run,w={hole:'Through the hole.',outside:'Outside.',cutback:'Cut back.'}[u.where]||'';o.push(['THE RUN',`${w} ${u.first?`First hit by ${who({pos:u.first.pos})} ${u.first.x>=.5?yd(Math.round(u.first.x)||1)+' past the line':u.first.x<=-.5?yd(Math.round(-u.first.x)||1)+' behind the line':'at the line'}.`:'Nobody touched you.'}`.trim()])}
 else if(!F&&r.tgt)o.push(['THE THROW',`To ${r.tgt}${r.route?', '+r.route.toLowerCase():''}${r.ttt!=null?', after '+sec(r.ttt):''}${Q&&Q.thr&&Q.thr.moving?', on the run':''}.${Q&&Q.thr&&Q.thr.open?` He was ${Q.thr.open==='step'?'a step open':Q.thr.open}.`:''}`]);else if(!F&&r.dir)o.push(['THE RUN',r.dir==='MIDDLE'?'Up the middle.':`To the ${r.dir.toLowerCase()}.`]);
 if(F&&!F.call.run){const s=F.sack,q=F.rush;o.push(['THE RUSH',s?`${cap(who(s.by))} got him${s.t!=null?' after '+sec(s.t):''}. ${s.beat?cap(who(s.beat))+' lost his block.':'Nobody blocked him.'}`:q?`${cap(who(q.by))} got free${q.t!=null?' after '+sec(q.t):''}.`:'Your line held.'])}
 if(!F&&Q&&Q.sack)o.push(['THE RUSH',`${cap(who(Q.sack))} got him after ${sec(Q.sack.t)}.`]);
 o.push(['THE RESULT',result(r,F||Q)]);
 if(!F&&Q)for(const w of Q.why)if(TIP[w]){o.push(['NEXT TIME',TIP[w]]);break}
 if(F){let t='';for(const w of F.why)if(TIP[w]){t=TIP[w];break}const c=F.corner;if(!t&&c&&F.kind==='pass'&&F.out!=='COMPLETE')t=c.depth==='off'?'His cornerback played off: a short throw to him is easier.':c.depth==='tight'?'His cornerback was up close: a deep throw to him is easier.':'';if(t)o.push(['NEXT TIME',t])}
 return o.slice(0,6)}
function note(){try{const r=G&&G.recap;if(!r||G.poss==='opp'||G.dfo){return}let F=null;const st=n3Game()&&N3.st;if(st&&THR.has(55)&&typeof PPNEW!=='undefined'&&PPNEW.explain&&st.phase==='dead'){F=PPNEW.explain(N3.evs,st)}
  const Q=F||!n3Game()&&!G.online&&G.rcw||null;if(Q){const w=reason(Q,r);if(w)r.rsn=w}   /* PIXEL's own reasons (p3.js rcWhy) */
  const cp=callPlay(),rn=r.kind==='run'||!!r.dir,call=G.ckRun?'DIVE':rn&&cp&&!cp.run&&!cp.trick?'':cp?cp.name:F&&F.call.name||'';   /* a run tapped on a called pass is just a run */
  L={g:G,rows:xplRows(r,F,call,F?null:Q),F}}catch(e){L=null;quiet('xpl:note',e)}}
{const r0=rcFrom;rcFrom=function(){const v=r0.apply(this,arguments);note();return v}}
const last=()=>L&&L.g===G?L:null;
function xplOpen(){if(!last())return;const e=scrOvMake('xpl');e.innerHTML=`<div class="hph"><h1 class="mh">WHY?</h1><span class="ctn">The last play</span></div><dl class="xpll">${L.rows.map(x=>`<div${x[0]==='NEXT TIME'?' class="xpn"':''}><dt>${x[0]}</dt><dd>${hmEsc(x[1])}</dd></div>`).join('')}</dl><div class="row xplb"><button type="button" class="btn alt" data-xpl="back">BACK</button><button type="button" class="btn alt" data-xpl="rpl"${GMN.canRpl()?'':' disabled'}>REPLAY</button><button type="button" class="btn" data-xpl="resume">RESUME</button></div>`;
 scrOvShow('xpl');ctlApply();const b=e.querySelector('[data-xpl=resume]');if(b)b.focus({preventScroll:true})}
function xplClose(){scrOvHide('xpl',true);ctlApply();const f=document.querySelector('#gpz [data-pz=xpl]');if(f)f.focus({preventScroll:true})}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-xpl]');if(!b||b.disabled)return;const a=b.dataset.xpl;xplClose();if(a==='resume')pzClose();else if(a==='rpl'){if(GPZ.on)GMN.replay();else rplOpen()}}   /* opened from PRACTICE's row (prc.js) there is no MENU to go back to */catch(x){quiet('xpl:click',x)}});
addEventListener('keydown',e=>{if(e.key==='Escape'&&scrOvOn('xpl')){e.preventDefault();e.stopImmediatePropagation();xplClose()}},true);
queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{XPL})}catch(e){quiet('xpl:start',e)}});
/* v6.54 (#800, the owner: 'seems like Why is always greyed out'): a PRACTICE rep on GRIDIRON has no recap, so its facts come straight from the pack */
/* v6.57 (#812): on PIXEL the recap is made for the words alone, and goes again: no banner, no box score */
const trnWhyPx=(kind,x)=>{L=null;if(G.dfo)return;try{rcFrom(kind,x,rcFacts(kind,x))}finally{G.recap=null;RC_SHOW=false}};
const trnWhy=(kind,g,x)=>{try{if(!n3Game())return trnWhyPx(kind,x);L=null;const st=n3Game()&&N3.st;if(G.dfo||!st||!THR.has(55)||typeof PPNEW==='undefined'||!PPNEW.explain)return;const F=PPNEW.explain(N3.evs,st);if(!F)return;const r={kind,gain:g,def:G.def&&G.def.name,look:G.look&&G.def&&G.look.id!==G.def.id?G.look.name:null};L={g:G,rows:xplRows(r,F,F.call.name||'',null),F}}catch(e){L=null;quiet('xpl:trn',e)}};
return{last,open:xplOpen,close:xplClose,trn:trnWhy}})();
