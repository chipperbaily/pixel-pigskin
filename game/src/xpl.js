/* ---------- v5.93 (#603) WHY IT HAPPENED ----------
   The facts are measured: STADIUM's from the pack (PPNEW.explain(events, state), pack 55+: src/explain.js lists them), PIXEL's from the play recap (p3.js G.recap). The words are in whw.js (v6.78, #940), the picture in whp.js. One name: XPL.
     XPL.last()   the last play of this game explained: {rows:[[label, sentence]...], w (WHW's words), F (the pack's facts), read (a READ OPTION: right or wrong)} or null        XPL.open() / XPL.close()   the WHY? page (MENU, beside REPLAY; in PRACTICE beside LAST PLAY and after a rep)
   G.recap.rsn = one short reason for the result banner (p3.js rcLines puts it in the place of the seconds or the tackler: never one more line). Nothing is guessed: no fact, no words. */
const XPL=(()=>{
let L=null;
const BAN={HIT_AS_HE_THREW:'HIT AS HE THREW',BATTED:'BATTED AT THE LINE',SAFETY_HELP:'SAFETY HELP',INTO_COVERAGE:'THROWN INTO COVERAGE',ON_THE_RUN:'THROWN ON THE RUN',DROPPED:'DROPPED',FREE_BLITZER:'A BLITZER CAME FREE',NOBODY_BLOCKED_HIM:'NOBODY BLOCKED HIM',HELD_IT_TOO_LONG:'HELD IT TOO LONG',BLITZ_GOT_HIM:'THE BLITZ GOT HIM',BLOCK_BEATEN:'A BLOCKER GOT BEAT',SEEN_IT:'THEY KNEW THIS PLAY',LOST_YOUR_MAN:'THEY LOST YOUR MAN',BIT_ON_THE_FAKE:'THEY BIT ON THE FAKE',BIG_HOLE:'BIG HOLE'};
/* v6.59 (#838, 6): on GRIDIRON the man's name on the field: X, Y, B, A, RB, or his number for a keyboard */
const tag=n=>{try{const i=n3Game()?['WR1','WR2','WR3','TE','RB'].indexOf(n):-1;return i<0?n:String(n3Glyphs()[i]||n)}catch(e){return n}};
/* the reason for the banner: the strongest one that the line doesn't say already */
function reason(F,r){for(const w of F.why){if(w==='BROKE_TACKLES')return`BROKE ${F.after?F.after.missed:2} TACKLES`;if(BAN[w]&&BAN[w]!==r.why&&!(w==='SAFETY_HELP'&&r.kind!=='incomplete'&&r.kind!=='int'&&r.kind!=='pick6'))return BAN[w]}return''}
/* one play explained. v6.78: seen = who came open earlier (out of the film, only made for the page: WHP.seen) */
const xplWords=(L,seen)=>stopOf(WHW.words({r:L.r,F:L.F,Q:L.F?null:L.Q,read:L.read,seen:seen||null,name:L.name,def:L.def?plTitle(L.def):null,look:L.look?plTitle(L.look):null,level:S&&S.diff||5}),L);
function keep(r,F,Q,call,st){const n3=n3Game(),N={};for(const s of['WR1','WR2','WR3','TE','RB'])N[s]=tag(s);const l={g:G,nw:n3,hn:n3?HL.last&&HL.last.n:HL.n,r:Object.assign({},r),F,Q,call,def:r.def,look:r.look,read:n3&&st&&WHW.read(st,F)||null,name:s=>N[s]||s,dn:G.down,fd:G.fd,los:G.los};l.w=xplWords(l);l.rows=l.w.rows;L=l}
/* where the picture stops when the words don't say it: a pack that doesn't tell when the end turned (before TEST 40): .8 s, when he is clearly on his way (measured .5 to .8); PIXEL: the throw, or .3 s before the sack */
function stopOf(w,l){if(w.stop)return w;const r=l.r,q=l.Q,d=l.read;let s=null;if(d&&d.play==='READ OPTION')s={t:.8,say:d.came?'He comes. Keep it!':'He stays. Hand it off!'};else if(q&&q.thr&&q.thr.open&&r.tgt&&r.ttt!=null)s={t:r.ttt,say:`${l.name(r.tgt)} is ${q.thr.open==='step'?'a step open':q.thr.open}.`};else if(q&&q.sack&&q.sack.t>.5)s={t:q.sack.t-.3,say:'He is through.'};w.stop=s;return w}
function note(){try{const r=G&&G.recap;if(!r||G.poss==='opp'||G.dfo){return}let F=null;const st=n3Game()&&N3.st;if(st&&THR.has(55)&&typeof PPNEW!=='undefined'&&PPNEW.explain&&st.phase==='dead'){F=PPNEW.explain(N3.evs,st)}
  const Q=F||!n3Game()&&!G.online&&G.rcw||null;if(Q){const w=reason(Q,r);if(w)r.rsn=w}   /* PIXEL's own reasons (p3.js rcWhy) */
  const cp=callPlay(),rn=r.kind==='run'||!!r.dir,call=G.ckRun?'DIVE':rn&&cp&&!cp.run&&!cp.trick?'':cp?cp.name:F&&F.call.name||'';   /* a run tapped on a called pass is just a run */
  keep(r,F,Q,call,st)}catch(e){L=null;quiet('xpl:note',e)}}
{const r0=rcFrom;rcFrom=function(){const v=r0.apply(this,arguments);note();return v}}
const last=()=>L&&L.g===G?L:null;
/* ----- the page (v6.78, #940 part 3): on a big screen the play at the left and the words at the right; on a phone the words first, and MAP or REPLAY opens the play over the whole screen -----
   In PRACTICE the count, the last defense, REDO, FULL REPLAY, SAVE and NEXT REP; out of a game's MENU: BACK, FULL REPLAY, RESUME */
let O=null;
const wide=()=>innerWidth>=760&&innerHeight>=600,prac=()=>!!(TRN.on&&G&&G.trn&&!QPX.quizOn()),B=(k,t,x)=>`<button type="button" class="btn ${x||'alt'}" data-xpl="${k}">${t}</button>`,P=(k,t,on)=>`<button type="button" class="btn xs ${on?'sel':'alt'}" data-xpl="p:${k}"${on===undefined?'':` aria-pressed="${on}"`}>${t}</button>`;
function sit(){const l=Math.round(L.los),t=L.fd>=100?'goal':Math.max(1,Math.round(L.fd-L.los));return`${['1st','2nd','3rd','4th'][Math.min(4,Math.max(1,L.dn|0))-1]} & ${t}, ${l===50?'midfield':l<50?'own '+Math.max(1,l):'their '+Math.max(1,100-l)}${L.call?'. '+plTitle(L.call):''}`}
const box=()=>`<div class="whb"><div class="whpic"><canvas role="img" aria-label="The last play"></canvas><p class="whcap" role="status" hidden></p></div>${ctlRow()}</div>`;
function ctlRow(){const s=WHP.st();return`<div class="row whc">${P('map','MAP',s.pic==='map')}${s.rep?P('rep','REPLAY',s.pic==='rep'):''}${s.alt?P('alt','IF YOU '+s.alt,s.pic==='alt'):''}${P('slow','SLOW',s.slow)}${P('go',s.go?'PAUSE':'PLAY')}${O&&O.full?P('x','CLOSE'):''}</div>`}
function xplPage(){const w=O.w,W=O.wide,f=O.film,p=prac(),row=x=>`<div><dt>${x[0]}</dt><dd>${hmEsc(x[1])}</dd></div>`;
 return`<div class="whin${W?' wd':''}${f?'':' nof'}"${O.full?' inert':''}><div class="hph"><h1 class="mh">WHY?</h1><span class="ctn">${hmEsc(sit())}</span></div><div class="whg">${W&&f?box():''}<div class="whw"><p class="whbig">${hmEsc(w.big)}</p><dl class="xpll">${(W?w.rows:w.phone).map(row).join('')}</dl>${p?`<p class="whn">${hmEsc(PRC.count(L))}</p>`:''}</div></div>
 <div class="row xplb">${!W&&f?B('map','MAP')+(WHP.st().rep?B('rep','REPLAY'):''):''}${p?B('redo','REDO')+(W&&f?B('rpl','FULL REPLAY'):'')+(f?B('save','SAVE'):''):B('back','BACK')+(GMN.canRpl()?B('rpl',W?'FULL REPLAY':'REPLAY'):'')}<i></i>${p?B('next','NEXT REP',' '):B('resume','RESUME',' ')}</div></div>${O.full?`<div class="whf" role="dialog" aria-label="The last play">${box()}</div>`:''}`}
function xplDraw(foc){const e=scrOvMake('xpl'),a=document.activeElement,k=foc||(a&&e.contains(a)&&a.dataset.xpl?`[data-xpl="${a.dataset.xpl}"]`:'');WHP.stop();e.innerHTML=xplPage();const q=e.querySelector(k||(prac()?'[data-xpl=next]':'[data-xpl=resume]'));if(q)q.focus({preventScroll:true});const b=e.querySelector('.whb');if(b)WHP.start(b,L,O.w,ctls)}
function ctls(){const e=document.querySelector('#xpl .whc');if(!e)return;const a=document.activeElement,k=a&&e.contains(a)?a.dataset.xpl:'';e.outerHTML=ctlRow();if(k){const q=document.querySelector(`#xpl [data-xpl="${k}"]`);if(q)q.focus({preventScroll:true})}}
function xplOpen(){if(!last()||HL.rp)return;WHP.fresh();O={w:L.w,wide:wide(),film:WHP.has(L),full:false};WHP.alt(L);scrOvMake('xpl');scrOvShow('xpl');ctlApply();xplDraw();const l=L;
 if(O.film)setTimeout(()=>{if(!O||L!==l||l.sn)return;l.sn=1;const s=WHP.seen(l);if(!s)return;const w=xplWords(l,s);if(w.big===l.w.big&&JSON.stringify(w.rows)===JSON.stringify(l.w.rows))return;l.w=O.w=w;l.rows=w.rows;xplDraw()},60)}
addEventListener('resize',()=>{if(O&&scrOvOn('xpl')&&wide()!==O.wide){O.wide=wide();O.full=false;xplDraw()}});
function xplClose(){if(O&&O.full){const k=O.full;O.full=false;xplDraw(`[data-xpl="${k}"]`);return}WHP.stop();O=null;scrOvHide('xpl',true);ctlApply();const f=document.querySelector('#gpz [data-pz=xpl]');if(f)f.focus({preventScroll:true})}
/* the big replay, out of PRACTICE's page and back to it; out of MENU it is MENU's own */
function xplBig(save){const p=prac()&&!GPZ.on;xplClose();if(!p&&!save){GMN.replay();return}if(GPZ.on)pzClose();rplOpen();if(!HL.rp)return;RPL.from.pz=()=>{if(last())xplOpen()};if(save)rplPanel(true)}
function xplTap(a){if(a.startsWith('p:')){const k=a.slice(2);if(k==='x')xplClose();else{WHP.set(k);ctls()}return}
 if(a==='map'||a==='rep'){O.full=a;WHP.set(a);xplDraw('.whf [data-xpl="p:x"]');return}
 if(a==='rpl'||a==='save')return xplBig(a==='save');O.full=false;xplClose();if(a==='back')return;pzClose();if(a==='redo')PRC.redo();else if(a==='next')PRC.skip()}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-xpl]');if(b&&!b.disabled&&O)xplTap(b.dataset.xpl)}catch(x){quiet('xpl:click',x)}});
addEventListener('keydown',e=>{if(e.key==='Escape'&&scrOvOn('xpl')){e.preventDefault();e.stopImmediatePropagation();xplClose()}},true);
queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{XPL})}catch(e){quiet('xpl:start',e)}});
/* v6.54 (#800, the owner: 'seems like Why is always greyed out'): a PRACTICE rep on GRIDIRON has no recap, so its facts come straight from the pack */
/* v6.57 (#812): on PIXEL the recap is made for the words alone, and goes again: no banner, no box score */
const trnWhyPx=(kind,x)=>{L=null;if(G.dfo)return;try{rcFrom(kind,x,rcFacts(kind,x))}finally{G.recap=null;RC_SHOW=false}};
const trnWhy=(kind,g,x)=>{try{if(!n3Game())return trnWhyPx(kind,x);L=null;const st=n3Game()&&N3.st;if(G.dfo||!st||!THR.has(55)||typeof PPNEW==='undefined'||!PPNEW.explain)return;const F=PPNEW.explain(N3.evs,st);if(!F)return;const r={kind,gain:g,def:G.def&&G.def.name,look:G.look&&G.def&&G.look.id!==G.def.id?G.look.name:null};keep(r,F,null,F.call.name||'',st)}catch(e){L=null;quiet('xpl:trn',e)}};
return{last,open:xplOpen,close:xplClose,trn:trnWhy}})();
