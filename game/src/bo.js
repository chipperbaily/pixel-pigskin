/* ---------- v2.03 UI step 3: the BOOK screen. A real screen inside the nav shell (SHD in p1.js): sub-tabs OFFENSE and DEFENSE, a card gallery for each, and the designer one tap away. Offense cards are the game's own thumb() pictures of S.plays (the same pictures CALL A PLAY shows); defense cards are the v2.02 cached card pictures (dcCardCanvas) and are display only. The designer is unchanged and still leaves the shell; DS.bk makes its BACK come back here (closeDesigner in pd.js). Pictures are 1x (100x76 and 120x128 canvas pixels); an iPad-sized window shows them at 2x. ---------- */
const BOK={sub:'bo',sel:-1,key:false,msg:'',rs:0,all:false,del:-1,fold:null};
/* v4.07 (bulletin #42): CASUAL (styHidden('designer')) gets the basic OFFENSE view, like DEFENSE: picture, name, one line and an i button; STARTER plays first with an ALL PLAYS tab;
   no OPEN DESIGNER, RESTORE, COPY & EDIT or EDIT. STANDARD and COACH are unchanged. */
const boBasic=()=>styHidden('designer')||(typeof ofxLv==='function'&&ofxLv()!=='ADVANCED');   /* v4.17: editing is ADVANCED's */
const boSubs=()=>[['bo','OFFENSE'],['bd','DEFENSE']];
function openBook(){if(!S)return;pbUse();callPlay();BOK.sel=BOK.sel>=S.plays.length?-1:BOK.sel;boDraw();show('book')}
function boTab(k){if(k!=='bo'&&k!=='bd')return;BOK.sub=k;BOK.rs=0;BOK.msg='';boDraw();shDraw()}
function boBar(){const b=$('book').querySelector('.bkbar');if(!b)return;const p=BOK.sel>=0?S.plays[BOK.sel]:null;
 const lib=p?NFLC.find(q=>q.name===p.name):null,msg=BOK.msg||(BOK.note&&p&&p.run?'RUN PLAYS CAN\'T BE EDITED YET':'');   /* v3.22: COPY & EDIT makes a copy and opens the copy; RESTORE (an edited library play) puts the shipped version back */
 b.innerHTML=p?`<span class="bkn">${hmEsc(p.name)}${(d=>d?`<small class="bkbd"> · ${hmEsc(d)}</small>`:'')(pcDs(p))}</span>${msg?`<span class="sm" role="status">${hmEsc(msg)}</span>`:''}<span class="bkab">${lib&&!pbLibSame(p,lib)&&!boBasic()?'<button type="button" class="btn alt" data-bk="rone">RESTORE</button>':''}${boBasic()?'':'<button type="button" class="btn alt" data-bk="copy">COPY & EDIT</button><button type="button" class="btn" data-bk="edit">EDIT</button>'}</span>${boBasic()&&typeof roLineHtml==='function'?roLineHtml(p):''}`:`<span class="bkn dim">TAP A PLAY TO SELECT IT</span>${BOK.msg?`<span class="sm" role="status">${hmEsc(BOK.msg)}</span>`:''}`}
function boSel(i){BOK.sel=i;BOK.note=0;BOK.msg='';BOK.rs=0;$('book').querySelectorAll('[data-bp]').forEach(b=>{const on=+b.dataset.bp===i;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});boBar()}
/* v4.35 (owner, Dec 13 playtest): ONE card for every level: the diagram, the name and ONE short line (no yellow type / formation line), a star on every card (favorite),
   an X on a play of your own (tap twice to delete); a tap on the card or its i opens the play window (pdw.js). No bottom bar (COPY & EDIT / EDIT are gone: the designer has COPY);
   SIMPLE shows the starter plays (no STARTER / ALL PLAYS tabs); BASIC shows its concept cards the same way, their formations in the window; RESTORE DEFAULT is in SETTINGS. */
/* v4.40 (bulletin #96, owner: "make the diagrams bigger on a phone... the point is the pics... don't have star on every card... the whole card click to the info screen"):
   a card is the diagram, edge to edge, and two small lines (the name, one Beats line). No star, x or i: they live on the play's info screen. */
const boNm=n=>`<b class="bkn1"><i class="nw">${hmEsc(n)}</i></b>`;
function boCard(i){const p=S.plays[i];if(!p)return'';
 return`<div class="bkw"><button type="button" class="btn alt bkc${i===BOK.sel?' on':''}" data-bpi="${i}" aria-label="${hmEsc(p.name)}: open"><canvas width="400" height="304" data-bkc="${i}" aria-hidden="true"></canvas>${boNm(p.name)}<span class="bkds">${hmEsc(lvCas()?casLine(p):pdwShort(pcDs(p)))}</span></button></div>`}
function boConcept(c){const n=ofxCur(c),i=ofxIdx(n);if(i<0)return'';
 return`<div class="bkw"><button type="button" class="btn alt bkc" data-bpc="${hmEsc(c.k)}" aria-label="${hmEsc(c.k)}: open"><canvas width="400" height="304" data-bkc="${i}" aria-hidden="true"></canvas>${boNm(c.k)}<span class="bkds">${hmEsc('Beats '+c.beat+'.')}</span></button></div>`}
/* v4.38 (bulletin #93, owner: "have offense and defense buttons be able to unfold with (+/-) to show simple, basic, advanced, designer"): the top bar.
   OFFENSE · <level> + and DEFENSE · <level> +; a tap opens that side and unfolds its levels (offense SIMPLE / BASIC / ADVANCED / DESIGNER, defense BASIC / ADVANCED); - folds;
   a level pick sets the same setting as SETTINGS > PLAY CALLING and folds the row. Only one side unfolds at a time. The OFFENSE / DEFENSE sub-tabs above the screen are gone. */
/* v4.40 (bulletin #96, owner: "offense and defense buttons: back to basic button. add an options button beside that unfold the simple-base-advanced type options"):
   OFFENSE, DEFENSE (plain, the open side selected) and OPTIONS, which unfolds the open side's choices: offense SIMPLE / BASIC / ADVANCED / DESIGNER, defense BASIC / ADVANCED / KEY. */
/* v4.47 (#111): no check mark on the three top buttons (the selected side is shown by its color; the check pushed DEFENSE into its edge at 375 px), and OPTIONS is a
   plain button with + / − instead of a selected style */
function boTop(){const off=BOK.sub==='bo',ol=ofxLv(),dl=S&&S.dfx==='advanced'?'ADVANCED':'BASIC',f=!!BOK.fold;
 const side=(k,t)=>`<button type="button" class="btn bks nock ${BOK.sub===k?'sel':'alt'}" data-bkside="${k}" aria-pressed="${BOK.sub===k}">${t}</button>`;
 const row=!f?'':off?`<div class="bkfold" role="group" aria-label="Offense playbook">${OFX_LV.map(v=>`<button type="button" class="btn xs ${ol===v?'sel':'alt'}" data-ofx="${v}" aria-pressed="${ol===v}">${v}</button>`).join('')}${styShow('designer','<button type="button" class="btn xs alt" data-bk="open">DESIGNER</button>')}</div>`
  :`<div class="bkfold dfxs" role="group" aria-label="Defense playbook">${[['basic','BASIC'],['advanced','ADVANCED']].map(([k,t])=>`<button type="button" class="btn xs ${(dl==='ADVANCED')===(k==='advanced')?'sel':'alt'}" data-dfx="${k}" aria-pressed="${(dl==='ADVANCED')===(k==='advanced')}">${t}</button>`).join('')}<button type="button" class="btn xs ${BOK.key?'sel':'alt'}" data-bk="key" aria-pressed="${!!BOK.key}">KEY</button></div>`;
 return`<div class="bktop">${side('bo','OFFENSE')}${side('bd','DEFENSE')}${lvCas()?'':`<button type="button" class="btn bks bkopt nock alt" data-bkopt="1" aria-expanded="${f}">OPTIONS ${f?'−':'+'}</button>`}</div>${lvCas()?'':row}`}   /* v4.57/4.59: CASUAL has no playbook levels, so no OPTIONS */
document.addEventListener('click',e=>{try{const t=e.target;if(t&&t.closest&&t.closest('#book [data-ofx],#book [data-dfx]'))BOK.fold=null}catch(x){}},true);   /* registered before ofx.js / hp.js handle the pick, so the redraw is folded */
function boDraw(){const e=$('book');if(!e||!S)return;
 const off=BOK.sub==='bo',tool=boTop();
 if(off){
  const lv=ofxLv();let body='';
  if(lv==='BASIC')body=`<div class="bkgrid">${ofxCards(false).map(boConcept).join('')}</div>`;
  else{let L=[],HD={};
   if(lv==='ADVANCED'&&!styHidden('designer')){ofxGroups().forEach(([h,I])=>{const L0=I.filter(i=>pfMatch(S.plays[i]));if(L0.length){HD[L.length]=h;L.push(...L0)}})}
   else{L=(()=>{try{return starterIdx()}catch(x){return[]}})();if(!L.length)L=S.plays.map((p,i)=>i)}   /* SIMPLE: the starter plays only */
   const adv=lv==='ADVANCED'&&!styHidden('designer');
   body=`${adv?`<div class="bkfl">${pfRows()}</div>`:''}<div class="bkgrid">${L.length?L.map((i,k)=>`${HD[k]?`<h4 class="ofh">${hmEsc(HD[k])}</h4>`:''}${boCard(i)}`).join(''):'<div class="sm pfn">No plays. Tap ALL.</div>'}</div>`}
  e.innerHTML=`${tool}${pbLostHtml()}<div class="bkscroll" tabindex="0" role="region" aria-label="OFFENSIVE PLAYS">${body}</div>`;
  e.querySelectorAll('canvas[data-bkc]').forEach(cv=>{const p=S.plays[+cv.dataset.bkc];if(p)thumbBig(cv,p)});nmFit(e);return}
 else{
  e.innerHTML=`${tool}${pbLostHtml()}<div class="bkscroll" tabindex="0" role="region" aria-label="DEFENSES">${BOK.key?`<div class="dckey">${dcKeyHtml()}</div>`:''}<div class="bkdef">${DC_GRP.map(g=>{const L=DFA().filter(d=>g[1].includes(DC_FAM[d.id]||'?'));return L.length?`<h4>${g[0]}</h4><div class="bkgrid">${L.map(d=>{const t=dcTags(d.id);return`<button type="button" class="bkd dcx bkdb" data-bdi="${d.id}" aria-label="${hmEsc(d.name)}: open"><i class="dcpic" aria-hidden="true">${dcSvg(d)}</i><b class="bkn1"><i class="nw">${hmEsc(d.name)}</i></b><span class="bkds">${hmEsc(t[0]==='PASS'?'Good vs the pass':t[0]==='RUN'?'Good vs the run':sc(t[0]))}</span></button>`   /* v4.40: the whole card opens the defense's info screen */}).join('')}</div>`:''}).join('')}</div></div>`;
  dcPaintCards(e);nmFit(e)}}
function boRe(){const y=$('book').querySelector('.bkscroll'),t=y?y.scrollTop:0;boDraw();const s=$('book').querySelector('.bkscroll');if(s)s.scrollTop=t}
$('book').onclick=e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.bkside!=null){const k=b.dataset.bkside;if(BOK.sub!==k){BOK.sub=k;BOK.rs=0;BOK.msg='';if(BOK.fold)BOK.fold=k}boDraw();try{shDraw()}catch(x){}return}
 if(b.dataset.bkopt!=null){BOK.fold=BOK.fold?null:BOK.sub;boDraw();return}
 if(b.dataset.bpi!=null){BOK.del=-1;PDW.full=true;pdwPlay(+b.dataset.bpi,b);return}   /* v4.40: the play's full info screen (BACK returns here) */
 if(b.dataset.bpc!=null){PDW.full=true;pdwConcept(b.dataset.bpc,b);return}
 if(b.dataset.bdi!=null){PDW.full=true;dciOpen(b.dataset.bdi,b);return}
 if(b.dataset.bdel!=null){const i=+b.dataset.bdel;if(BOK.del===i){BOK.del=-1;pdwDelete(i)}else BOK.del=i;boRe();return}   /* the X on a play of your own: tap twice */
 if(b.dataset.pf!=null){pfTap(b.dataset.pf);boRe();return}
 if(b.dataset.fv!=null){const q=S.plays[+b.dataset.fv];if(q){favToggle(q.name);boRe()}return}
 const a=b.dataset.bk;
 if(a==='open'){if(styHidden('designer'))return;DS.i=BOK.sel>=0&&BOK.sel<S.plays.length?BOK.sel:Math.max(0,S.call|0);DS.bk=true;openDesigner()}   /* v4.35: the play you last opened */
 else if(a==='key'){BOK.key=!BOK.key;BOK.fold=BOK.sub;const y=$('book').querySelector('.bkscroll');const t=y?y.scrollTop:0;boDraw();const s=$('book').querySelector('.bkscroll');if(s)s.scrollTop=t;const k=$('book').querySelector('[data-bk=key]');if(k)try{k.focus({preventScroll:true})}catch(x){}}};
/* v4.35 (owner: "no need for RESTORE DEFAULT in advanced screen. put that in settings"): SETTINGS > GAME row, tap twice. Library plays go back as shipped; plays of your own stay. */
const BORS={ask:false,msg:''};
function rdRow(){if(!S||styHidden('designer'))return'';return stRow('rdw','DEFAULT PLAYBOOK',`<button type="button" class="btn xs alt${BORS.ask?' on':''}" data-rdp="1">${BORS.ask?'TAP AGAIN: RESTORE':'RESTORE'}</button>`,BORS.msg||'Puts every library play back the way it shipped. Plays of your own stay.')}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-rdp]');if(!b||!S)return;
 if(!BORS.ask){BORS.ask=true;BORS.msg=''}else{BORS.ask=false;const n=pbLibRestore(S.plays);if(n){save();try{pbCallFix()}catch(x){}}BORS.msg=n?n+' play'+(n===1?'':'s')+' restored.':'Already the default.'}
 const w=document.querySelector('.rdw');if(w){const t=document.createElement('div');t.innerHTML=rdRow();if(t.firstElementChild)w.replaceWith(t.firstElementChild)}}catch(x){}});
