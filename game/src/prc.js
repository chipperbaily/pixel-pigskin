/* ---------- v6.21 (#639) PRACTICE ON THE FIELD ----------
   By Art's approved pictures (ready\practice, 01 to 13). The row stands where the scoreboard is: the play, its formation, the defense, the spot, TUNE. A change lines up at once. After a play one line says what happened
   and how it goes, and after a second the next rep lines up by itself; a tap anywhere skips the wait, ? tells more and stops it. REDO stops a play and lines up again, uncounted. trn.js runs the reps, the PLAYBOOK picks (trnPick).
   TUNE: PRACTICE's own values, TRN.tune = {lv, speed, 'pk.speed', n3pocket, n3gamble, n3cam, 'pk.cam_preset', n3pass}. While PRACTICE runs they answer in place of the saved settings (p1.js SET_OV, set.js setOwn); the level is the throwaway league's own.
   Nothing of it reaches a normal game. They count from the next rep: closing TUNE lines up again.
   One name: PRC.
     PRC.draw()  the row as it should be now      PRC.arm()  a rep lines up      PRC.end(tips)  a rep is over      PRC.stop()  no wait, no words      PRC.change(f)  f changes TRN's choices: the count starts again, line up
     PRC.step('play' | 'def', -1 | 1)      PRC.skip()  the next rep now      PRC.ready()  the D-pad and the arrows are PRACTICE's      PRC.own(on)  TUNE's values on, off      PRC.zero()  the count from zero ---------- */
const PRC=(()=>{
const R={n:0,c:0,a:0,y:0,t:0,res:'',tips:[],why:false,tune:false,was:null,eat:0,last:null,lp:null},WAIT=1000,W=(n,s)=>n+' '+s+(n===1?'':'s');
const on=()=>!!(TRN.on&&G&&G.trn&&!QPX.quizOn()),over=()=>{try{return!!(document.getElementById('trno')||GPZ.on||HP.on||PC.on||GPL.on||scrOpenOv().length)}catch(e){return false}};
const zero=()=>{R.n=R.c=R.a=R.y=0},stop=()=>{clearTimeout(R.t);R.t=0;R.why=false};
/* ----- TUNE ----- */
const NAMES={EASY:'EASY',NORMAL:'NORMAL',NFL:'PRO',AUTO:'BY CAMERA',PULL:'PULL',BUTTONS:'BUTTONS',classic:'PIXEL VIEW',side:'SIDE',behind:'BEHIND'},seq=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
const spk=()=>{try{const A=pkoList(),e=A.find(x=>x.id==='speed');return e&&pkoOn(e,A)?e:null}catch(e){return null}};
/* v6.50 (#769, the owner's ask): CAMERA STYLE. Only when the pack's view takes a style at once (N3.v.options, after pack 72), and not in PIXEL VIEW, where the styles do nothing (#766) */
const cst=()=>{try{if(!N3.v||typeof N3.v.options!=='function'||n3SetCam()==='classic'&&!THR.has(73))return null;const A=pkoList(),e=A.find(x=>x.id==='cam_preset');return e&&pkoOn(e,A)?e:null}catch(e){return null}};
/* id -> [name, the values, the one now, its word] ; what the graphics or the style he plays doesn't have is left out */
function prTiles(){const g=n3Game(),o=[['flip','You play',[false,true],TRN.flip,TRN.flip?'DEFENSE':'OFFENSE'],['vary','The defense',[true,false],TRN.vary,TRN.vary?'CHANGES':'THE SAME'],['lv','Level',seq(1,10),S.diff,lvName(S.diff)+' '+S.diff]],s=(id,n,L)=>{const v=setGet(id);o.push([id,n,L,v,NAMES[v]||String(v)])};
 if(!g)s('speed','Game speed',seq(1,10));else{const e=spk();if(e)o.push(['pk.speed','Game speed',seq(e.min,e.max),pkoGet(e),String(pkoGet(e))]);s('n3pocket','Time to throw',['EASY','NORMAL','NFL']);if(n3GamOk())s('n3gamble','Defense gambles',seq(1,10));s('n3cam','Camera',['classic','side','behind']);const c=cst();if(c){const K=pkCamL(c),v=pkCamV(c,K),w=K.find(x=>x[0]===v);o.push(['pk.cam_preset','Camera style',K.map(x=>x[0]),v,w?w[1]:'NORMAL'])}s('n3pass','Passing',['AUTO','PULL','BUTTONS']);
  if(pkoList().some(x=>x.id==='style')){const v=trnX('style');o.splice(3,0,['x.style','Game style',['sim','arcade'],v,v==='arcade'?'ARCADE':'SIM'])}
  if(!TRN.flip){const v=trnX('mot');o.push(['x.mot','Motion',['OFF','SOME','ALL'],v,{OFF:'OFF',SOME:'SOME',ALL:'EVERY PASS'}[v]])}
  if(PRMAP.fits()&&setGet('n3cam')!=='classic'){const v=trnX('map');o.push(['x.map','Map view',[true,false],v,v?'ON':'OFF'])}}return o}
const put=(k,v)=>{if(k==='lv'){if(S&&S.sbx)S.diff=v==null?trnLevel():v}else{setOwn(k,v);if(k==='n3cam'&&N3.v&&n3Game())n3CamTo(n3SetCam());if(k==='pk.cam_preset')pkoTell()}};
function prOwn(yes){if(yes&&QPX.quizOn())return;trnStyPut(yes);if(yes)for(const k in TRN.tune)put(k,TRN.tune[k]);else{const cs='pk.cam_preset'in SET_OV;for(const k of Object.keys(SET_OV))setOwn(k,null);if(cs)pkoTell();stop();zero();R.tune=false;R.lp=R.rd=R.re=TRN.re=null}}
function prTurn(k,d){const q=prTiles().find(x=>x[0]===k);if(!q)return;const L=q[2],i=L.indexOf(typeof q[3]==='number'?Math.round(q[3]):q[3]),n=typeof L[0]==='number'?Math.max(0,Math.min(L.length-1,i+d)):(i+d+L.length)%L.length,v=L[n];
 if(k==='flip'||k==='vary')TRN[k]=v;else if(k.startsWith('x.'))trnXSet(k.slice(2),v);else{TRN.tune[k]=v;put(k,v)}trnSave();prDraw()}
function prTune(){if(!R.tune){clearTimeout(R.t);R.t=0;R.why=false;R.was={flip:TRN.flip,vary:TRN.vary};R.tune=true;prDraw();return}R.tune=false;if(R.was.flip!==TRN.flip)zero();trnLine(R.was)}
function prTuneHtml(){return`<div class="prtune" role="dialog" aria-label="Tune"><div class="prth"><b>TUNE</b><span>Only for practice. Counts from the next rep.</span><i></i><button type="button" class="kbt" data-prc="norm">MY NORMAL SETTINGS</button><button type="button" class="kbt y" data-prc="tune">CLOSE</button></div><div class="prtg">${prTiles().map(([k,n,,,w])=>`<div class="prtt" role="group" aria-label="${n}"><span>${n}</span><div><button type="button" data-prc="t:${k}" data-v="-1" aria-label="${n}: back">${STP.AR(-1)}</button><b>${hmEsc(w)}</b><button type="button" data-prc="t:${k}" data-v="1" aria-label="${n}: next">${STP.AR(1)}</button></div></div>`).join('')}</div></div>`}
/* ----- the row ----- */
/* v6.56 (#808): PICKED FOR YOU says which play it picked */
const sugN=()=>{try{const p=callPlay();return p&&p.name||''}catch(e){return''}};
const cell=(k,n,s,c,o)=>`<div class="prc ${c}"><button type="button" class="pra" data-prc="${k}" data-v="-1" aria-label="${n}: the one before">${STP.AR(-1)}</button><button type="button" class="prn" data-prc="${k}pick" aria-label="${n}: ${hmEsc(s)}. Pick one">${o?`<small>${o}</small>`:''}<b>${hmEsc(s)}</b></button><button type="button" class="pra" data-prc="${k}" data-v="1" aria-label="${n}: the next one">${STP.AR(1)}</button></div>`;
const one=(k,n,s,off)=>`<button type="button" class="prc pr1${s.length>10?' long':''}" data-prc="${k}" aria-label="${n}: ${hmEsc(s)}. The next one"${off?' disabled':''}><small>${n}</small><b>${hmEsc(s)}</b></button>`;
const count=()=>`<b>${W(R.n,'rep')}</b>${R.a?`<span>${R.c} of ${R.a}</span>`:''}${R.n?`<span>${W(R.y,'yard')}</span>`:''}`;
const REDO='<svg width="20" height="20" viewBox="0 0 34 34" fill="none" stroke="currentColor" stroke-width="4.4" aria-hidden="true"><path d="M10 8A12 12 0 1 1 5 17M4 3V11H12"/></svg>REDO';
/* the count stands on the defense's side of the field, where it covers no receiver's number */
const right=()=>{try{return!(n3Game()&&N3.cam==='behind')&&!driveL()}catch(e){return false}};
/* v6.44 (#750, the owner's ask; v6.50: on defense there is no curPlay(), asking for it stopped the rep's end on PIXEL): LAST PLAY, how the last rep ended, under the count; it stays through the next line-up and the next play, until the next rep ends. The play's name stands in it once he has picked another one */
/* v6.58 (#820, owner: 'add a little why button beside Last Play'): WHY? in front of the two lines, while there is an answer; away during the play */
const whyB=()=>{try{return G.mode!=='live'&&XPL.last()?'<button type="button" class="prwy" data-prc="whypg" aria-label="Why did the last play end like that?">WHY?</button>':''}catch(e){return''}};
const lastP=()=>{const p=R.lp;return p&&p.df===!!G.dfo?whyB()+`<div class="prlp"><b>LAST PLAY</b><span>${hmEsc(p.t+(p.sel!==TRN.play&&p.nm?' · '+plTitle(p.nm):''))}</span></div>${p.dn?`<div class="prlp prld"><b>LAST DEFENSE</b><span>${hmEsc(p.dn)}</span></div>`:''}`:''};   /* v6.53 (#794): and the defense, with what it showed when that was another */
function lastT(l,type,qb,nm){const k=l.kind,g=l.g,y=Math.abs(g)===1?'yard':'yards',a=g>0?'+'+g:String(g).replace('-','−'),t=type==='pass'&&!qb?g+'-yard catch'+(nm?', '+nm:''):a+' '+y+', run';
 return k==='incomplete'?'INCOMPLETE':k==='int'||k==='pick6'?'PICKED OFF':k==='fumble'?'FUMBLE':k==='sack'?'SACKED, '+a+' '+y:k==='td'?'TOUCHDOWN, '+t:t}
const lastN=(r,p)=>{try{if(G.dfo)return'';if(r){const q=r.who?PE_SLOT.indexOf(r.who.slot):-1;return q>0?String(glSlotName(q)).toUpperCase():''}return hlName(p.runner||null)}catch(e){return''}};
const redoB=()=>`<button type="button" class="prr" data-prc="redo" aria-label="Redo: the same play against the same defense">${REDO}</button>`;
/* v6.57 (#814): SHOW beside RANDOM DEFENSE says which one it is, now and after every line-up, until HIDE */
const dNow=()=>{try{return G.def&&G.def.name||trnDefName(TRN.cur)||''}catch(e){return''}};
function defCell(){const rnd=TRN.def==='RND',sh=rnd&&!G.dfo,o=sh&&!!TRN.x.sd,nm=o?dNow():'',h=cell('def',G.dfo?'Your defense':'Their defense',nm||(rnd?'RANDOM DEFENSE':trnDefName(TRN.def)),'prd'+(sh?' prds':''));if(!sh)return h;
 const i=h.lastIndexOf('<button');return h.slice(0,i)+`<button type="button" class="prs${o?' on':''}" data-prc="defshow" aria-pressed="${o}" aria-label="Show which defense it is">${o?'HIDE':'SHOW'}</button>`+h.slice(i)}
function prHtml(){const m=G.mode,V=trnVers(TRN.play);if(m==='live')return lastP()+redoB()+`<div class="prk">${count()}</div>`;
 return`<div class="prw">${TRN.play==='SUG'&&!G.dfo&&sugN()?cell('play','Your play',sugN(),'prp','Picked for you'):cell('play',G.dfo?'Their play':'Your play',TRN.play==='SUG'?'PICKED FOR YOU':TRN.play,'prp')}${G.dfo?'':one('form','Formation',V.length>1?trnVerLab(TRN.play,V):V.length?ofxFull(ofxForm(TRN.play)):'ANY',V.length<2)}${defCell()}${one('spot','Ball on',{25:'OWN 25',50:'MIDFIELD',RZ:'THEIR 15',GL:'GOAL LINE'}[TRN.spot]||'OWN 25')}<button type="button" class="prc prt${R.tune?' on':''}" data-prc="tune" aria-expanded="${R.tune}">TUNE</button></div>`
 +(m==='trnw'?redoB()+`<div class="pres" role="status"><b class="prg">${R.res}</b><div class="prk">${count()}</div>${R.t?'<i class="prl"></i>':''}<button type="button" class="prq" data-prc="why" aria-label="What happened?" aria-expanded="${R.why}">?</button></div>${R.why?`<div class="prwhy">${R.tips.map(t=>`<p>${hmEsc(t)}</p>`).join('')||'<p>Nothing more to say about this one.</p>'}<button type="button" class="kbt y" data-prc="next">NEXT REP</button></div>`:''}`
 :lastP()+(R.rd?redoB():'')+`${TRN.miss?`<div class="prk prk0"><span>${hmEsc(TRN.play)} is not ${pxOut(TRN.play)?'on '+N3.old+' for now':'in your playbook'}</span></div>`:R.n?`<div class="prk prk0">${count()}</div>`:''}<button type="button" class="prx" data-trn="done">${TRN.from==='bk'?'PLAYBOOK':'DONE'}</button>`)+(R.tune?prTuneHtml():'')}
function prDraw(){try{let e=document.getElementById('prcb');const B=document.body.classList,o=on();B.toggle('prcon',o);B.toggle('prclive',o&&G.mode==='live');if(!o){if(e)e.remove();return}
 const app=document.getElementById('app');if(!e){e=document.createElement('div');e.id='prcb';e.setAttribute('role','group');e.setAttribute('aria-label','Practice');app.appendChild(e)}
 const m=document.getElementById('bMenu'),r=m&&m.getBoundingClientRect();if(r&&r.width){const a=app.getBoundingClientRect();e.style.setProperty('--prl',Math.round(r.left-a.left)+'px');e.style.setProperty('--prm',Math.round(r.width+8)+'px');e.style.top=Math.max(0,Math.round(r.top-a.top-8))+'px'}
 e.className=(G.mode==='live'?'live':'')+(right()?' rt':'');const h=prHtml();if(e.dataset.h===h)return;const f=document.activeElement,k=f&&e.contains(f)?`[data-prc="${f.dataset.prc}"]${f.dataset.v?`[data-v="${f.dataset.v}"]`:''}`:'';e.dataset.h=h;e.innerHTML=h;const q=k&&e.querySelector(k);if(q)q.focus({preventScroll:true})}catch(x){quiet('prc:draw',x)}}
/* ----- the reps ----- */
/* a pass: thrown and caught, dropped or picked; a sack, a run and a QB who keeps it are reps only */
const SAY=(k,g)=>k==='td'?'TOUCHDOWN':k==='int'||k==='pick6'?'PICKED OFF':k==='sack'?'SACKED, '+g:k==='incomplete'?'INCOMPLETE':k==='fumble'?'FUMBLE':g>0?'+'+W(g,'YARD').toUpperCase():g<0?W(g,'YARD').toUpperCase():'NO GAIN';
function prEnd(tips){const l=TRN.last,r=R.last,p=G.play||{},type=r?r.type:p.type,who=r?r.who&&r.who.pos:p.runner&&p.runner.k,miss=l.kind==='incomplete'||l.kind==='int'||l.kind==='pick6';R.last=null;R.tips=tips.slice(1);if(TRN.def==='RND'&&!G.dfo&&G.def)R.tips.unshift(`They played ${G.def.name}.`);
 {const qb=who==='QB'||!r&&p.runner===G.qb||!!(r&&r.who&&r.who.slot==='QB');R.lp={t:lastT(l,type,qb,lastN(r,p)),sel:TRN.play,nm:TRN.play==='SUG'?(p.name||(G.dfo?'':(curPlay()||{}).name)||''):TRN.play,df:!!G.dfo,dn:G.def?G.def.name+(G.look&&G.look.id!==G.def.id?', showed '+G.look.name:''):''}}
 R.re=null;if(!G.dfo&&TRN.play==='SUG'&&REC_CP&&REC_CP.name)R.lp.nm=REC_CP.name;R.rd={cur:TRN.cur,nm:G.dfo?null:R.lp.nm,d:G.def,l:G.look};TRN.re=null;R.res=SAY(l.kind,l.g);R.n++;R.y+=l.g;if(type==='pass'&&l.kind!=='sack'&&(miss||who&&who!=='QB')){R.a++;if(!miss)R.c++}
 clearTimeout(R.t);R.t=setTimeout(prNext,WAIT);prDraw()}
function prNext(){R.t=0;if(!on()||G.mode!=='trnw'||R.why||R.tune)return;if(over()||document.hidden){R.t=setTimeout(prNext,300);return}trnAgain()}
function prSkip(){if(!on()||G.mode!=='trnw'||over())return false;R.tune=false;trnAgain();return true}
const ready=()=>on()&&(G.mode==='presnap'||G.mode==='trnw')&&!R.tune&&!R.why&&!over();
/* v6.57 (#814, owner: 'practice has redo during play, but disappears before you can use it'): REDO stays through the result and the next line-up: the same play (R.re, trnArm asks PRC.re) against the same defense. R.rd = the rep it would repeat */
function prRedo(){const d=R.rd;let nm=null;try{nm=G.mode==='live'?REC_CP&&REC_CP.name||G.play&&G.play.name||null:d&&d.nm}catch(e){quiet('prc:redo',e)}if(G.mode==='presnap'&&d&&d.cur&&TRN.def==='RND')TRN.cur=d.cur;R.re=G.dfo?null:nm||null;{const q=G.mode==='live'?{d:G.def,l:G.look}:d;TRN.re=!G.dfo&&q&&q.d?{d:q.d,l:q.l||q.d}:null}R.tune=false;trnAgain(true);prDraw()}
function prChange(f){R.re=R.rd=TRN.re=null;const was={flip:TRN.flip,vary:TRN.vary};f();zero();stop();trnLine(was);prDraw()}
function prStep(k,v){const L=k==='play'?['SUG',...trnTricks().map(t=>t.name),...trnBook().map(p=>p.name)]:['RND',...trnDefList().map(d=>d.id)];prChange(()=>{TRN[k]=L[(Math.max(0,L.indexOf(TRN[k]))+v+L.length)%L.length]})}
function prTap(k,v){if(k==='play'||k==='def')prStep(k,v);else if(k==='playpick'&&!G.dfo&&(G.mode==='presnap'||G.mode==='trnw')){stop();R.tune=false;if(G.mode==='trnw')trnAgain();openCalls()}   /* v6.56 (#808): the play's name opens PLAY CALL, as B does */
 else if(k==='playpick'||k==='defpick'){stop();trnPick(k==='defpick')}else if(k==='form')prChange(()=>{const V=trnVers(TRN.play);TRN.play=V[(V.indexOf(TRN.play)+1)%V.length]})
 else if(k==='spot'){R.re=R.rd=TRN.re=null;const L=['25','50','RZ','GL'];TRN.spot=L[(L.indexOf(TRN.spot)+1)%4];trnSave();trnAgain(true)}else if(k==='tune')prTune();else if(k==='norm'){for(const x of Object.keys(TRN.tune))put(x,null);TRN.tune={};TRN.x={};trnStyPut(true);if(!trnBook().some(p=>p.name===TRN.play)&&!trnTrick(TRN.play))TRN.play='SUG';trnSave();prDraw()}
 else if(k.startsWith('t:'))prTurn(k.slice(2),v);else if(k==='why'){if(R.why){R.why=false;trnAgain()}else{stop();R.why=true;prDraw()}}else if(k==='whypg'){R.tune=false;XPL.open()}else if(k==='next')trnAgain();else if(k==='redo')prRedo();else if(k==='defshow'){TRN.x.sd=!TRN.x.sd;trnSave();prDraw()}}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-prc]');if(!b||b.disabled||!on())return;e.preventDefault();e.stopPropagation();prTap(b.dataset.prc,+b.dataset.v)}catch(x){quiet('prc:click',x)}});
/* a tap anywhere skips the wait; that same tap does nothing else */
document.addEventListener('pointerdown',e=>{try{R.eat=0;if(!on()||G.mode!=='trnw'||R.why||R.tune||over()||e.target.closest('button,a,.prwhy,.prtune'))return;R.eat=performance.now();e.preventDefault();e.stopPropagation();prSkip()}catch(x){quiet('prc:down',x)}},true);
for(const t of['pointermove','pointerup','click'])document.addEventListener(t,e=>{if(R.eat&&performance.now()-R.eat<900){e.preventDefault();e.stopPropagation();if(t==='click')R.eat=0}},true);
document.addEventListener('keydown',e=>{try{if(!on()||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;const f=document.activeElement,btn=f&&/^(BUTTON|INPUT)$/.test(f.tagName);if(e.key==='Escape'&&(R.tune||R.why)&&!over()){prTap(R.tune?'tune':'why')}
 else if(!ready())return;else if(/^Arrow/.test(e.key))prStep(/Left|Right/.test(e.key)?'play':'def',/Left|Up/.test(e.key)?-1:1);else if((e.key==='Enter'||e.key===' ')&&!btn&&G.mode==='trnw')prSkip();else return;e.preventDefault();e.stopImmediatePropagation()}catch(x){quiet('prc:key',x)}},true);
{const u0=updCtl;updCtl=function(){const r=u0.apply(this,arguments);prDraw();return r}}
{const e0=pePlayEnd;pePlayEnd=function(r){R.last=on()?r:null;return e0.apply(this,arguments)}}
addEventListener('resize',()=>requestAnimationFrame(prDraw));
queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{PRC})}catch(e){quiet('prc:start',e)}});
return{draw:prDraw,re:()=>R.re||null,arm(){R.why=false},end:prEnd,stop,change:prChange,step:prStep,skip:prSkip,ready,own:prOwn,zero,say:lastT,_r:R}})();
