/* ----- v4.35 (owner, Dec 13 playtest: "i button doesn't do anything. it should pop up a screen with the graphic and words all on one screen. well designed and easy to read.
   not just an afterthought. defense should also work the same way"). THE PLAY WINDOW: one dialog for an offensive play (BOOK at every level), an offensive concept (BOOK at BASIC,
   CALL A PLAY's i at BASIC and ADVANCED) and a defense (dc.js dciOpen). Layout: the name and a close X on top, the diagram big, one short line (what makes it worth calling),
   then short sections, then the buttons. It uses the old dialog shell (#dcip / .dcip, dciClose, Escape) so one window is ever open.
   Offense: FAVORITE (star), OPEN DESIGNER (opens THIS play; not for run plays, not where the designer is hidden), RESTORE ORIGINAL (an edited library play),
   DELETE (a play of your own, tap twice). Concept: the formations as plain buttons (they were the hard-to-read strip under BASIC cards): a tap shows that version and makes it the one the card uses. ----- */
const PDW={k:'',i:-1,del:false,msg:'',full:false};   /* v4.40: full = opened from the PLAYBOOK: a full screen with BACK, not a window */
/* the diagram drawn big: thumb() draws in its own 100 x 76 units, so a scaled context is handed to it */
function thumbBig(cv,p,flip){try{const k=cv.width/100,x=cv.getContext('2d');x.setTransform(k,0,0,k,0,0);thumb({width:100,height:76,getContext:()=>x},p,flip);x.setTransform(1,0,0,1,0,0)}catch(e){}}
/* one short line: the part of the play's note that says what it is good for ("Corner + post deep: beats Cover 3." -> "Beats Cover 3.") */
const pdwShort=s=>{s=String(s||'').trim();const i=s.indexOf(':');if(i>0&&i<s.length-3)s=s.slice(i+1).trim();return s?s[0].toUpperCase()+s.slice(1):''};
const pdwConceptOf=n=>{try{return OFF_CONCEPTS.find(c=>c.plays.includes(n))||null}catch(e){return null}};
function pdwShell(label,html){const fu=PDW.full;try{dciClose()}catch(e){}PDW.full=fu;
 const e=document.createElement('div');e.id='dcip';e.className='dcip pdw'+(PDW.full?' pdwfull':'');e.setAttribute('role','dialog');e.setAttribute('aria-modal','true');e.setAttribute('aria-label',label);
 e.innerHTML=`<div class="dcib pdwb">${html}</div>`;
 e.addEventListener('click',x=>{if(x.target===e||(x.target.closest&&x.target.closest('[data-dcic]')))dciClose()});
 document.body.appendChild(e);document.addEventListener('keydown',dciKey,true);try{(e.querySelector('[data-dcic]')||e).focus({preventScroll:true})}catch(x){}return e}
const pdwHead=t=>PDW.full?`<div class="pdwh pdwhf"><button type="button" class="btn alt pdwbk" data-dcic aria-label="Back to the playbook">BACK</button><h2>${hmEsc(t)}</h2></div>`:`<div class="pdwh"><h2>${hmEsc(t)}</h2><button type="button" class="pdwx" data-dcic aria-label="Close">×</button></div>`;   /* v4.40: the full screen's BACK sits top left */
const pdwSec=(h,t)=>t?`<div class="pdws"><h3>${sc(h)}</h3><p>${hmEsc(t)}</p></div>`:'';
const pdwFlip=()=>!!(typeof G!=='undefined'&&G&&G.flip&&PC&&PC.on);
/* an offensive play (by its index in S.plays) */
function pdwPlay(i,from){const p=S&&S.plays[i];if(!p)return;PDW.k='';PDW.i=i;PDW.del=false;PDW.msg='';
 try{if(typeof BOK!=='undefined')BOK.sel=i}catch(e){}pdwDrawPlay(from)}
function pdwDrawPlay(from){const i=PDW.i,p=S.plays[i];if(!p){try{dciClose()}catch(e){}return}
 const c=pdwConceptOf(p.name),ds=pcDs(p),f=favHas(p.name),mine=pbMine(p),lib=NFLC.find(q=>q.name===p.name);
 let ro='';try{const r=readOrder(p);ro=r&&r.line?String(r.line)+(r.blitz?' · '+r.blitz:''):''}catch(e){}
 const canDs=!styHidden('designer')&&!(typeof G!=='undefined'&&G&&PC&&PC.on);
 const tag=(()=>{try{return TYSH[playType(p)]+' · '+formGroup(p)+(playMax(p)?' · MAX PROTECT':'')+(p.pa?' · PLAY-ACTION':'')}catch(e){return''}})();
 const html=`${pdwHead(p.name)}<div class="pdwg"><div class="pdwpic"><canvas width="400" height="304" aria-hidden="true"></canvas></div><div class="pdwtx">
  <p class="pdwl">${hmEsc(pdwShort(ds)||(c?'Beats '+c.beat+'.':''))}</p>
  <div class="pdwt sm">${hmEsc(tag)}</div>
  ${pdwSec('WHAT IT DOES',ds)}${pdwSec('READ ORDER',ro)}${c?pdwSec('WHEN TO CALL IT',c.when):''}${c&&c.best?pdwSec('WORKS BEST VS',c.best):''}
  ${PDW.msg?`<div class="sm pdwm" role="status">${hmEsc(PDW.msg)}</div>`:''}</div></div>
  <div class="pdwa"><button type="button" class="btn alt" data-pw="fav" aria-pressed="${f}"><i class="star${f?' on':''}"></i> ${f?'FAVORITE':'ADD TO FAVORITES'}</button>
  ${canDs?`<button type="button" class="btn alt" data-pw="ds">${p.run?'OPEN IN DESIGNER (VIEW)':'OPEN IN DESIGNER'}</button>`:''}
  ${lib&&!pbLibSame(p,lib)?'<button type="button" class="btn alt" data-pw="rone">RESTORE ORIGINAL</button>':''}
  ${mine?`<button type="button" class="btn alt pdwdel${PDW.del?' on':''}" data-pw="del">${PDW.del?'TAP AGAIN TO DELETE':'DELETE THIS PLAY'}</button>`:''}
  <button type="button" class="btn" data-dcic>CLOSE</button></div>`;
 const e=pdwShell(p.name+' info',html);thumbBig(e.querySelector('canvas'),p,pdwFlip());try{dciFrom=from||dciFrom}catch(x){}}
/* an offensive concept (BASIC): its formations as buttons */
function pdwConcept(k,from){const c=OFF_CONCEPTS.find(x=>x.k===k);if(!c)return;PDW.k=k;PDW.i=-1;PDW.del=false;PDW.msg='';pdwDrawConcept(from)}
function pdwDrawConcept(from){const c=OFF_CONCEPTS.find(x=>x.k===PDW.k);if(!c)return;const n=ofxCur(c),i=ofxIdx(n),p=i>=0?S.plays[i]:null,st=ofxStrip(c);
 let ro='';try{const r=p&&readOrder(p);ro=r&&r.line?String(r.line):''}catch(e){}
 const fm=st.length>1?`<div class="pdws"><h3>${sc('FORMATIONS')}</h3><div class="pdwf" role="group" aria-label="${hmEsc(c.k)} formations">${st.map(x=>`<button type="button" class="btn ${x===n?'sel':'alt'}" data-pwf="${hmEsc(x)}" aria-pressed="${x===n}">${hmEsc(x)}</button>`).join('')}</div><p class="sm">${sc('THE ONE YOU PICK IS THE ONE THE CARD CALLS.')}</p></div>`:'';
 const html=`${pdwHead(c.k)}<div class="pdwg"><div class="pdwpic"><canvas width="400" height="304" aria-hidden="true"></canvas></div><div class="pdwtx">
  <p class="pdwl">${hmEsc('Beats '+c.beat+'.')}</p>${fm}
  ${pdwSec('WHAT IT DOES',c.what)}${p&&ro?pdwSec('READ ORDER',ro):''}${pdwSec('WHEN TO CALL IT',c.when)}${c.best?pdwSec('WORKS BEST VS',c.best):''}${c.also?pdwSec('ALSO CALLED',c.also):''}</div></div>
  <div class="pdwa"><button type="button" class="btn" data-dcic>CLOSE</button></div>`;
 const e=pdwShell(c.k+' info',html);if(p)thumbBig(e.querySelector('canvas'),p,pdwFlip());try{dciFrom=from||dciFrom}catch(x){}}
function pdwDelete(i){const pl=S.plays;if(!pl[i]||pl.length<=1)return false;
 if(S.call===i){S.call=-1;delete S.callN}else if(S.call>i)S.call--;
 const gone=pl[i].name;pl.splice(i,1);favDrop(gone);try{if(BOK.sel>=pl.length)BOK.sel=-1}catch(e){}save();try{pbCallFix()}catch(e){}return true}
function pdwAfter(){try{if(UI.scr==='book')boRe()}catch(e){}try{if(PC.on)pcsDraw()}catch(e){}}
document.addEventListener('click',e=>{try{const t=e.target;if(!t||!t.closest)return;
 const f=t.closest('[data-pwf]');if(f&&PDW.k){e.preventDefault();e.stopPropagation();ofxPickSet(PDW.k,f.dataset.pwf);pdwDrawConcept();try{ofxRedraw()}catch(x){}pdwAfter();return}
 const b=t.closest('[data-pw]');if(!b||PDW.i<0)return;e.preventDefault();e.stopPropagation();const a=b.dataset.pw,p=S.plays[PDW.i];if(!p)return;
 if(a==='fav'){favToggle(p.name);pdwDrawPlay();pdwAfter()}
 else if(a==='ds'){const i=PDW.i;dciClose();DS.i=i;DS.bk=UI.scr==='book';openDesigner()}
 else if(a==='rone'){const n=pbLibRestore(S.plays,p.name);if(n)save();PDW.msg=n?'Restored to the original.':'';pdwDrawPlay();pdwAfter()}
 else if(a==='del'){if(!PDW.del){PDW.del=true;pdwDrawPlay();return}dciClose();pdwDelete(PDW.i);PDW.i=-1;pdwAfter()}}catch(x){}},true);
