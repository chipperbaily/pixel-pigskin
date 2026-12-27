/* ----- v4.35 (owner, Dec 13 playtest: "i button doesn't do anything. it should pop up a screen with the graphic and words all on one screen. well designed and easy to read.
   not just an afterthought. defense should also work the same way"). THE PLAY WINDOW: one dialog for an offensive play (BOOK at every level), an offensive concept (BOOK at BASIC,
   CALL A PLAY's i at BASIC and ADVANCED) and a defense (dc.js dciOpen). Layout: the name and a close X on top, the diagram big, one short line (what makes it worth calling),
   then short sections, then the buttons. It uses the old dialog shell (#dcip / .dcip, dciClose, Escape) so one window is ever open.
   Offense: FAVORITE (star), OPEN DESIGNER (opens THIS play; not for run plays, not where the designer is hidden), RESTORE ORIGINAL (an edited library play),
   DELETE (a play of your own, tap twice). Concept: the formations as plain buttons (they were the hard-to-read strip under BASIC cards): a tap shows that version and makes it the one the card uses. ----- */
const PDW={k:'',i:-1,del:false,msg:'',full:false};   /* v4.40: full = opened from the PLAYBOOK: a full screen with BACK, not a window */
/* the diagram drawn big: thumb() draws in its own 100 x 76 units, so a scaled context is handed to it */
/* v4.47 (bulletin #114): a big play picture is FITTED to the play itself, never cropped. thumb() draws in a fixed 100 x 76 frame (yards -9.5..23.8 by 0..40), so a player, route
   end or read badge near a sideline or deep could fall outside it. thumbBox draws the play once off screen with room all round and finds every mark that is not grass or the
   line of scrimmage; the picture is then scaled to hold that box plus a small margin (contain: never more than 1.5x the old scale, never cropped), centered, on grass. */
const TB_PAD=60;
const TB_C=new WeakMap();   /* a play's box, per play object and flip (the sheet redraws often) */
function thumbBox(p,flip){const m=TB_C.get(p),k=flip?'f':'n';if(m&&m[k])return m[k];const b=thumbBox0(p,flip);try{const o=m||{};o[k]=b;TB_C.set(p,o)}catch(e){quiet('pdw:thumbBox',e)}return b}
function thumbBox0(p,flip){try{const W0=100+TB_PAD*2,H0=76+TB_PAD*2,c=document.createElement('canvas');c.width=W0;c.height=H0;const x=c.getContext('2d',{willReadFrequently:true});
  x.setTransform(1,0,0,1,TB_PAD,TB_PAD);thumb({width:100,height:76,getContext:()=>x},p,flip);x.setTransform(1,0,0,1,0,0);
  const d=x.getImageData(0,0,W0,H0).data;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
  for(let j=0;j<H0;j++)for(let i=0;i<W0;i++){const o=(j*W0+i)*4;if(d[o+3]<40)continue;const r=d[o],g=d[o+1],b=d[o+2];
   if(g>100&&g<140&&r<60&&b<60)continue;   /* grass and its stripes */
   if(i>=TB_PAD+26&&i<=TB_PAD+31&&b>200&&r<120)continue;   /* the line of scrimmage (its own columns only: WR 2's route is the same blue) */
   if(i<x0)x0=i;if(i>x1)x1=i;if(j<y0)y0=j;if(j>y1)y1=j}
  if(x1<x0)return{x0:0,y0:0,x1:100,y1:76};return{x0:x0-TB_PAD,y0:y0-TB_PAD,x1:x1+1-TB_PAD,y1:y1+1-TB_PAD}}catch(e){return{x0:0,y0:0,x1:100,y1:76}}}
function thumbBig(cv,p,flip){try{const x=cv.getContext('2d'),W=cv.width,H=cv.height,b=thumbBox(p,flip),m=4;
  let bx0=b.x0-m,by0=b.y0-m,bx1=b.x1+m,by1=b.y1+m;if(bx1-bx0<40){const c=(bx0+bx1)/2;bx0=c-20;bx1=c+20}if(by1-by0<30){const c=(by0+by1)/2;by0=c-15;by1=c+15}
  const k=Math.min(W/(bx1-bx0),H/(by1-by0),W/100*1.5),ox=(W-k*(bx1-bx0))/2-k*bx0,oy=(H-k*(by1-by0))/2-k*by0;
  x.setTransform(1,0,0,1,0,0);x.fillStyle=FPAL.turf;x.fillRect(0,0,W,H);x.fillStyle=FPAL.turf2;for(let q=-11;q<25;q+=2)x.fillRect(ox+k*(q*15+.5),0,15*k,H);x.fillStyle=FPAL.losDiag;x.fillRect(ox+k*27.5,0,2*k,H);   /* grass, its 5-yard stripes and the line of scrimmage over the whole picture (thumb draws the same inside its frame) */
  x.setTransform(k,0,0,k,ox,oy);thumb({width:100,height:76,getContext:()=>x},p,flip);x.setTransform(1,0,0,1,0,0)}catch(e){quiet('pdw:thumbBig',e)}}
/* v5.04 (#200): the play window and the concept window read the play's own words (playLine / playBeats, pd.js); the concept's WORKS BEST VS and BUILT TO BEAT text is gone. */
/* v5.04 (#200): the play's short line is playLine (pd.js); pdwShort is gone */
const pdwCap=t=>{t=String(t||'');return t?t[0].toUpperCase()+t.slice(1):''};
const pdwConceptOf=n=>{try{return OFF_CONCEPTS.find(c=>c.plays.includes(n))||null}catch(e){return null}};
function pdwShell(label,html){const fu=PDW.full;try{dciClose()}catch(e){quiet('pdw:pdwShell',e)}PDW.full=fu;
 const e=document.createElement('div');e.id='dcip';e.className='dcip pdw'+(PDW.full?' pdwfull':'');e.setAttribute('role','dialog');e.setAttribute('aria-modal','true');e.setAttribute('aria-label',label);
 e.innerHTML=`<div class="dcib pdwb">${html}</div>`;
 e.addEventListener('click',x=>{if(x.target===e||(x.target.closest&&x.target.closest('[data-dcic]')))dciClose()});
 document.body.appendChild(e);document.addEventListener('keydown',dciKey,true);try{(e.querySelector('[data-dcic]')||e).focus({preventScroll:true})}catch(x){quiet('pdw:pdwShell',x)}return e}
const pdwHead=t=>PDW.full?`<div class="pdwh pdwhf"><button type="button" class="btn alt pdwbk" data-dcic aria-label="Back">BACK</button><h2>${hmEsc(t)}</h2></div>`:`<div class="pdwh"><h2>${hmEsc(t)}</h2><button type="button" class="pdwx" data-dcic aria-label="Close">×</button></div>`;   /* v4.40: the full screen's BACK sits top left */
const pdwSec=(h,t)=>t?`<div class="pdws"><h3>${sc(h)}</h3><p>${hmEsc(t)}</p></div>`:'';
const pdwFlip=()=>!!(typeof G!=='undefined'&&G&&G.flip&&PC&&PC.on);
/* an offensive play (by its index in S.plays) */
function pdwPlay(i,from){const p=S&&S.plays[i];if(!p)return;PDW.k='';PDW.i=i;PDW.del=false;PDW.msg='';
 try{if(typeof BOK!=='undefined')BOK.sel=i}catch(e){quiet('pdw:pdwPlay',e)}pdwDrawPlay(from)}
function pdwDrawPlay(from){const i=PDW.i,p=S.plays[i];if(!p){try{dciClose()}catch(e){quiet('pdw:pdwDrawPlay',e)}return}
 const c=pdwConceptOf(p.name),ds=pcDs(p),f=favHas(p.name),mine=pbMine(p),lib=NFLC.find(q=>q.name===p.name);
 let ro='';try{const r=readOrder(p);ro=r&&r.line?String(r.line)+(r.blitz?' · '+r.blitz:''):''}catch(e){quiet('pdw:pdwDrawPlay',e)}
 const canDs=!!styShows('designer')&&!(typeof G!=='undefined'&&G&&PC&&PC.on);
 const tag=(()=>{try{return TYSH[playType(p)]+' · '+formGroup(p)+(playMax(p)?' · MAX PROTECT':'')+(p.pa?' · PLAY-ACTION':'')}catch(e){return''}})();
 const html=`${pdwHead(p.name)}<div class="pdwg"><div class="pdwpic"><canvas width="400" height="304" aria-hidden="true"></canvas></div><div class="pdwtx">
  ${styShows('plainWords')?`<p class="pdwl">${hmEsc(casLine(p))}</p><p class="sm pdwcs">${hmEsc(casInfo(p))}</p>`:`<p class="pdwl">${hmEsc(playLine(p))}</p>
  <div class="pdwt sm">${hmEsc(tag)}</div>
  ${pdwSec('WHAT IT DOES',ds)}${pdwSec('READ ORDER',ro)}${c?pdwSec('WHEN TO CALL IT',c.when):''}${pdwSec('WORKS BEST VS',pdwCap(playBeats(p)))}`}   ${''/* v4.57 (#135): CASUAL: the plain line only */}
  ${PDW.msg?`<div class="sm pdwm" role="status">${hmEsc(PDW.msg)}</div>`:''}</div></div>
  <div class="pdwa">${pdwRun(p.name,'')}<button type="button" class="btn alt" data-pw="fav" aria-pressed="${f}"><i class="star${f?' on':''}"></i> ${f?'FAVORITE':'ADD TO FAVORITES'}</button>
  ${canDs?`<button type="button" class="btn alt" data-pw="ds">${p.run?'OPEN IN DESIGNER (VIEW)':'OPEN IN DESIGNER'}</button>`:''}
  ${lib&&!pbLibSame(p,lib)?'<button type="button" class="btn alt" data-pw="rone">RESTORE ORIGINAL</button>':''}
  ${mine?`<button type="button" class="btn alt pdwdel${PDW.del?' on':''}" data-pw="del">${PDW.del?'TAP AGAIN TO DELETE':'DELETE THIS PLAY'}</button>`:''}
  <button type="button" class="btn alt" data-dcic>CLOSE</button></div>`;
 const e=pdwShell(p.name+' info',html);thumbBig(e.querySelector('canvas'),p,pdwFlip());try{dciFrom=from||dciFrom}catch(x){quiet('pdw:pdwDrawPlay',x)}}
/* an offensive concept (BASIC): its formations as buttons */
function pdwConcept(k,from){const c=OFF_CONCEPTS.find(x=>x.k===k);if(!c)return;PDW.k=k;PDW.i=-1;PDW.del=false;PDW.msg='';pdwDrawConcept(from)}
function pdwDrawConcept(from){const c=OFF_CONCEPTS.find(x=>x.k===PDW.k);if(!c)return;const n=ofxCur(c),i=ofxIdx(n),p=i>=0?S.plays[i]:null,st=ofxStrip(c);
 let ro='';try{const r=p&&readOrder(p);ro=r&&r.line?String(r.line):''}catch(e){quiet('pdw:pdwDrawConcept',e)}
 const fm=st.length>1?`<div class="pdws"><h3>${sc('FORMATIONS')}</h3><div class="pdwf" role="group" aria-label="${hmEsc(c.k)} formations">${st.map(x=>`<button type="button" class="btn ${x===n?'sel':'alt'}" data-pwf="${hmEsc(x)}" aria-pressed="${x===n}">${hmEsc(x)}</button>`).join('')}</div><p class="sm">${sc('THE ONE YOU PICK IS THE ONE THE CARD CALLS.')}</p></div>`:'';
 const html=`${pdwHead(c.k)}<div class="pdwg"><div class="pdwpic"><canvas width="400" height="304" aria-hidden="true"></canvas></div><div class="pdwtx">
  <p class="pdwl">${hmEsc(p?playLine(p):'')}</p>${fm}
  ${pdwSec('WHAT IT DOES',c.what)}${p&&ro?pdwSec('READ ORDER',ro):''}${pdwSec('WHEN TO CALL IT',c.when)}${p?pdwSec('WORKS BEST VS',pdwCap(playBeats(p))):''}${c.also?pdwSec('ALSO CALLED',c.also):''}</div></div>
  ${PDW.msg?`<div class="sm pdwm" role="status">${hmEsc(PDW.msg)}</div>`:''}<div class="pdwa">${n?pdwRun(n,c.k):''}<button type="button" class="btn alt" data-dcic>CLOSE</button></div>`;
 const e=pdwShell(c.k+' info',html);if(p)thumbBig(e.querySelector('canvas'),p,pdwFlip());try{dciFrom=from||dciFrom}catch(x){quiet('pdw:pdwDrawConcept',x)}}
/* v5.46 (#343): RUN THIS PLAY, the screen's one yellow button, first in the row: the PLAYBOOK's full info screen only, no game open, not online (trn.js trnRunOk / trnFromBook) */
const pdwRun=(n,k)=>{try{return typeof trnRunOk==='function'&&trnRunOk()?`<button type="button" class="btn pdwrun" data-pwrun="${hmEsc(n)}" data-pwk="${hmEsc(k||'')}">RUN THIS PLAY</button>`:''}catch(e){return''}};
function pdwDelete(i){const pl=S.plays;if(!pl[i]||pl.length<=1)return false;
 if(S.call===i){S.call=-1;delete S.callN}else if(S.call>i)S.call--;
 const gone=pl[i].name;pl.splice(i,1);favDrop(gone);try{if(BOK.sel>=pl.length)BOK.sel=-1}catch(e){quiet('pdw:pdwDelete',e)}save();try{pbCallFix()}catch(e){quiet('pdw:pdwDelete',e)}return true}
function pdwAfter(){try{if(UI.scr==='book')boRe()}catch(e){quiet('pdw:pdwAfter',e)}try{if(PC.on)pcsDraw()}catch(e){quiet('pdw:pdwAfter',e)}}
document.addEventListener('click',e=>{try{const t=e.target;if(!t||!t.closest)return;
 const r=t.closest('[data-pwrun]');if(r){e.preventDefault();e.stopPropagation();trnFromBook({name:r.dataset.pwrun,k:r.dataset.pwk||''});return}
 const f=t.closest('[data-pwf]');if(f&&PDW.k){e.preventDefault();e.stopPropagation();ofxPickSet(PDW.k,f.dataset.pwf);pdwDrawConcept();try{ofxRedraw()}catch(x){quiet('pdw:on click',x)}pdwAfter();return}
 const b=t.closest('[data-pw]');if(!b||PDW.i<0)return;e.preventDefault();e.stopPropagation();const a=b.dataset.pw,p=S.plays[PDW.i];if(!p)return;
 if(a==='fav'){favToggle(p.name);pdwDrawPlay();pdwAfter()}
 else if(a==='ds'){const i=PDW.i,fu=PDW.full;dciClose();DS.i=i;DS.bk=UI.scr==='book';DS.info={i,fu};openDesigner()}   /* v4.80 (#186 item 4): DS.info = BACK returns to this info screen */
 else if(a==='rone'){const n=pbLibRestore(S.plays,p.name);if(n)save();PDW.msg=n?'Restored to the original.':'';pdwDrawPlay();pdwAfter()}
 else if(a==='del'){if(!PDW.del){PDW.del=true;pdwDrawPlay();return}dciClose();pdwDelete(PDW.i);PDW.i=-1;pdwAfter()}}catch(x){quiet('pdw:on click',x)}},true);

/* v4.80 (#186 item 4): the designer's BACK returns to the play's info screen when it was opened from there (it went to the playbook list) */
{const c0=closeDesigner;closeDesigner=function(){const inf=DS.info;DS.info=null;const r=c0.apply(this,arguments);try{const pp=document.getElementById('pdp');if(pp)pp.innerHTML=''}catch(e){quiet('pdw:closeDesigner',e)}if(inf&&S&&S.plays[inf.i]){try{PDW.full=inf.fu;pdwPlay(inf.i)}catch(e){quiet('pdw:closeDesigner',e)}}return r}}

/* v4.83 (#190 1): the designer's panel (PREVIEW PLAY / CALL THIS PLAY) is emptied on close, above, so nothing of it is left in the page. (2): after a finished season G is null while the last game's uniforms (RUNU) are still kept; the designer's players then crashed every frame in uniOf (G.lvr). With no game, the designer's players wear the team's own uniform. */
{const u0=uniOf;uniOf=function(side){if(!G||!G.opp)return S.uni||defaultUni(myC());return u0(side)}}
