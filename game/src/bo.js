/* ---------- v2.03 UI step 3: the BOOK screen. A real screen inside the nav shell (SHD in p1.js): sub-tabs OFFENSE and DEFENSE, a card gallery for each, and the designer one tap away. Offense cards are the game's own thumb() pictures of S.plays (the same pictures CALL A PLAY shows); defense cards are the v2.02 cached card pictures (dcCardCanvas) and are display only. The designer is unchanged and still leaves the shell; DS.bk makes its BACK come back here (closeDesigner in pd.js). Pictures are 1x (100x76 and 120x128 canvas pixels); an iPad-sized window shows them at 2x. ---------- */
const BOK={sub:'bo',sel:-1,key:false,msg:'',rs:0};
const boSubs=()=>[['bo','OFFENSE'],['bd','DEFENSE']];
function openBook(){if(!S)return;pbUse();callPlay();BOK.sel=BOK.sel>=S.plays.length?-1:BOK.sel;boDraw();show('book')}
function boTab(k){if(k!=='bo'&&k!=='bd')return;BOK.sub=k;BOK.rs=0;BOK.msg='';boDraw();shDraw()}
function boBar(){const b=$('book').querySelector('.bkbar');if(!b)return;const p=BOK.sel>=0?S.plays[BOK.sel]:null;
 const lib=p?NFLC.find(q=>q.name===p.name):null,msg=BOK.msg||(BOK.note&&p&&p.run?'RUN PLAYS CAN\'T BE EDITED YET':'');   /* v3.22: COPY & EDIT makes a copy and opens the copy; RESTORE (an edited library play) puts the shipped version back */
 b.innerHTML=p?`<span class="bkn">${hmEsc(p.name)}${(d=>d?`<small class="bkbd"> · ${hmEsc(d)}</small>`:'')(pcDs(p))}</span>${msg?`<span class="sm" role="status">${hmEsc(msg)}</span>`:''}<span class="bkab">${lib&&!pbLibSame(p,lib)?'<button type="button" class="btn alt" data-bk="rone">RESTORE</button>':''}<button type="button" class="btn alt" data-bk="copy">COPY & EDIT</button><button type="button" class="btn" data-bk="edit">EDIT</button></span>`:`<span class="bkn dim">TAP A PLAY TO SELECT IT</span>${BOK.msg?`<span class="sm" role="status">${hmEsc(BOK.msg)}</span>`:''}`}
function boSel(i){BOK.sel=i;BOK.note=0;BOK.msg='';BOK.rs=0;$('book').querySelectorAll('[data-bp]').forEach(b=>{const on=+b.dataset.bp===i;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});boBar()}
function boDraw(){const e=$('book');if(!e||!S)return;
 const off=BOK.sub==='bo',tool=`<div class="bktool">${off?'':dfxSwitch()}${off?`${styShow('designer','<button type="button" class="btn alt" data-bk="open">OPEN DESIGNER</button>')}<button type="button" class="btn alt${BOK.rs?' on':''}" data-bk="rall">${BOK.rs==='all'?'TAP AGAIN: RESTORE ALL':'RESTORE DEFAULT'}</button>`:''}${off?'':`<button type="button" class="btn alt${BOK.key?' on':''}" data-bk="key" aria-expanded="${!!BOK.key}">KEY</button>`}</div>`;
 if(off){
  const L=[];S.plays.forEach((p,i)=>{if(pfMatch(p))L.push(i)});   /* v3.18: the same two filter rows as the call sheet (one shared state, pc.js PF); a filter only hides cards */
  e.innerHTML=`${tool}${pbLostHtml()}<div class="bkfl">${pfRows()}</div><div class="bkscroll" tabindex="0" role="region" aria-label="OFFENSIVE PLAYS"><div class="bkgrid">${L.length?L.map(i=>{const p=S.plays[i],f=favHas(p.name);return`<div class="bkw"><button type="button" class="btn alt bkc${i===BOK.sel?' on':''}" data-bp="${i}" aria-pressed="${i===BOK.sel}"><canvas width="100" height="76" aria-hidden="true"></canvas><b>${pcNm(p.name)}</b><span class="bkt">${hmEsc(playTag(p))}</span>${(d=>d?`<span class="bkds">${hmEsc(d)}</span>`:'')(pcDs(p))}</button><button type="button" class="bkf" data-fv="${i}" aria-pressed="${f}" aria-label="FAVORITE: ${hmEsc(p.name)}"><i class="star${f?' on':''}"></i></button></div>`}).join(''):'<div class="sm pfn">NO PLAYS - TAP ALL</div>'}</div></div><div class="bkbar"></div>`;
  e.querySelectorAll('.bkc').forEach(b=>thumb(b.querySelector('canvas'),S.plays[+b.dataset.bp]));nmFit(e);boBar()}
 else{
  e.innerHTML=`${tool}${pbLostHtml()}<div class="bkscroll" tabindex="0" role="region" aria-label="DEFENSES">${BOK.key?`<div class="dckey">${dcKeyHtml()}</div>`:''}<div class="bkdef">${DC_GRP.map(g=>{const L=DFA().filter(d=>g[1].includes(DC_FAM[d.id]||'?'));return L.length?`<h4>${g[0]}</h4><div class="bkgrid bkdg">${L.map(d=>{const t=dcTags(d.id);return`<div class="bkd dcx"><i class="dcpic" role="img" aria-label="${hmEsc(d.name)}">${dcSvg(d)}</i><b>${hmEsc(d.name)}</b><span>${sc(`BEST VS: ${t[0]}`)}</span><button type="button" class="dci" data-dci="${d.id}" aria-label="${hmEsc(d.name)}: what it does"><i aria-hidden="true">i</i></button></div>`}).join('')}</div>`:''}).join('')}</div></div>`;
  dcPaintCards(e)}}
function boRe(){const y=$('book').querySelector('.bkscroll'),t=y?y.scrollTop:0;boDraw();const s=$('book').querySelector('.bkscroll');if(s)s.scrollTop=t}
$('book').onclick=e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.bp!=null){boSel(+b.dataset.bp);return}
 if(b.dataset.pf!=null){pfTap(b.dataset.pf);boRe();return}
 if(b.dataset.fv!=null){const q=S.plays[+b.dataset.fv];if(q){favToggle(q.name);boRe()}return}
 const a=b.dataset.bk;
 if(a==='open'){DS.bk=true;openDesigner()}
 else if(a==='edit'&&BOK.sel>=0){if(S.plays[BOK.sel]&&S.plays[BOK.sel].run){BOK.note=1;boBar();return}   /* v3.20: a run play is not editable yet: a short message, no designer */
  DS.i=BOK.sel;DS.bk=true;openDesigner()}
 else if(a==='copy'&&BOK.sel>=0){const src=S.plays[BOK.sel];if(!src)return;
  if(S.plays.length>=MAXP){BOK.msg='THE BOOK IS FULL ('+MAXP+')';boBar();return}
  const c=JSON.parse(JSON.stringify(src)),nm=new Set(S.plays.map(p=>p&&p.name));let k=2,t;do{t=(src.name.slice(0,12)+' '+k).slice(0,14);k++}while(nm.has(t)&&k<100);c.name=t;
  S.plays.push(c);BOK.sel=S.plays.length-1;BOK.msg='';BOK.rs=0;save();
  if(c.run){BOK.note=1;boRe();return}   /* a run play can be copied but not edited yet */
  DS.i=BOK.sel;DS.bk=true;openDesigner()}
 else if(a==='rone'&&BOK.sel>=0){const p=S.plays[BOK.sel];if(!p)return;const n=pbLibRestore(S.plays,p.name);if(n)save();BOK.msg=n?'RESTORED':'';boRe()}
 else if(a==='rall'){if(BOK.rs!=='all'){BOK.rs='all';BOK.msg='';boRe();return}
  BOK.rs=0;const n=pbLibRestore(S.plays);if(n){save();try{pbCallFix()}catch(x){}}BOK.msg=n?n+' PLAY'+(n===1?'':'S')+' RESTORED':'ALREADY THE DEFAULT';BOK.sel=BOK.sel>=S.plays.length?-1:BOK.sel;boRe()}
 else if(a==='key'){BOK.key=!BOK.key;const y=$('book').querySelector('.bkscroll');const t=y?y.scrollTop:0;boDraw();const s=$('book').querySelector('.bkscroll');if(s)s.scrollTop=t;const k=$('book').querySelector('[data-bk=key]');if(k)try{k.focus({preventScroll:true})}catch(x){}}};
