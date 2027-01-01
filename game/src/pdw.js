/* ----- THE INFO PAGE of a play (v4.35; v5.98, #608: Art's approved picture). One full page: the picture and what the play does at the left, the choices at the right.
   From PLAY CALL (call): FLIP (this one call), the star, FORMATION (BASIC, kept per concept) or NEXT PLAY (ADVANCED), CALL IT. From the PLAYBOOK: RUN THIS PLAY, the star, FORMATION / NEXT PLAY and, in ADVANCED,
   OPEN IN DESIGNER, RESTORE ORIGINAL (an edited library play), DELETE THIS PLAY (a play of your own, tap twice). The dialog shell (#dcip, dciClose, Escape) is the defense info's too, so one is ever open. ----- */
const PDW={k:'',d:'',i:-1,del:false,msg:'',call:false,fl:false,L:[]};
/* the diagram drawn big: thumb() draws in its own 100 x 76 units, so a scaled context is handed to it */
/* v4.47 (bulletin #114): a big play picture is FITTED to the play itself, never cropped. thumb() draws in a fixed 100 x 76 frame (yards -9.5..23.8 by 0..40), so a player, route
   end or read badge near a sideline or deep could fall outside it. thumbBox draws the play once off screen with room all round and finds every mark that is not grass or the
   line of scrimmage; the picture is then scaled to hold that box plus a small margin (contain: never more than 1.5x the old scale, never cropped), centered, on grass. */
const TB_PAD=60;
const TB_C=new WeakMap();   /* a play's box, per play object and flip (the sheet redraws often) */
function thumbBox(p,flip){const m=TB_C.get(p),k=(flip?'f':'n')+(rtCard()==null||rtCard()>40?'':rtCard());if(m&&m[k])return m[k];const b=thumbBox0(p,flip);try{const o=m||{};o[k]=b;TB_C.set(p,o)}catch(e){quiet('pdw:thumbBox',e)}return b}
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
const pdwConceptOf=n=>{try{return OFF_CONCEPTS.find(c=>c.plays.includes(n))||null}catch(e){return null}};
function pdwShell(label,html){try{dciClose()}catch(e){quiet('pdw:pdwShell',e)}
 const e=document.createElement('div');e.id='dcip';e.className='dcip kin';e.setAttribute('role','dialog');e.setAttribute('aria-modal','true');e.setAttribute('aria-label',label);e.innerHTML=html;
 e.addEventListener('click',x=>{if(x.target.closest&&x.target.closest('[data-dcic]'))dciClose()});
 document.body.appendChild(e);document.addEventListener('keydown',dciKey,true);try{(e.querySelector('.kgo')||e.querySelector('[data-dcic]')).focus({preventScroll:true})}catch(x){quiet('pdw:pdwShell',x)}return e}
/* the arrows row: at = the attribute both arrows carry (-1 / 1) */
const pdwStep=(at,a,b)=>`<div class="kst"><button type="button" ${at}="-1" aria-label="Back one">${KC.L}</button><span>${a?`<small>${a}</small>`:''}${hmEsc(b)}</span><button type="button" ${at}="1" aria-label="Next one">${KC.R}</button></div>`;
/* i = the play's place in S.plays, k = its concept when the card is a concept's; o = {call: from PLAY CALL, L: the cards the arrows go through [{i, k}]} */
function pdwOpen(i,k,from,o){o=o||{};if(!S||!S.plays[i])return;Object.assign(PDW,{i,k:k||'',d:o.d||'',del:false,msg:'',call:!!o.call,L:o.L||[],fl:!!(o.call&&G&&G.flip&&cdIdx()===i)});pdwDraw(from)}
function pdwPlay(i,from){pdwOpen(i,'',from,{call:PC.on})}
function pdwConcept(k,from){const c=OFF_CONCEPTS.find(x=>x.k===k),i=c?ofxIdx(ofxCur(c)):-1;if(i>=0)pdwOpen(i,k,from,{call:PC.on})}
function pdwDraw(from){const p=S.plays[PDW.i];if(!p){try{dciClose()}catch(e){quiet('pdw:pdwDraw',e)}return}
 const cas=!!styShows('plainWords'),lv=ofxLv(),c=PDW.k?OFF_CONCEPTS.find(x=>x.k===PDW.k):null,st=c?ofxStrip(c):[],f=favHas(p.name),sf=dciFrom,D=PDW.d?IDEA.cards('',PDW.call).find(x=>x.k===PDW.d):null,ID=D&&D.n>1?D:null,nm=ID?ID.k:c?(c.sit?p.name:c.k):p.name;   /* v6.69 (#860): ID = an idea's page: all its formations as pictures, one tap calls one */
 let r=null;try{r=roOn()&&!p.run?readOrder(p):null}catch(e){quiet('pdw:pdwDraw',e)}
 const c2=c||pdwConceptOf(p.name),what=cas?casInfo(p):c2?c2.what:pcDs(p),j=PDW.L.findIndex(x=>x.i===PDW.i&&(x.k||'')===PDW.k),adv=lv==='ADVANCED'&&!!styShows('designer')&&!PDW.call,lib=NFLC.find(q=>q.name===p.name);
 const step=ID?'':st.length>1?pdwStep('data-pwf','FORMATION',(()=>{const g=ofxForm(p.name),same=st.filter(x=>ofxForm(x)===g);return ofxFull(g)+(same.length>1?' '+(same.indexOf(p.name)+1):'')})()):!c&&lv==='ADVANCED'&&j>=0&&PDW.L.length>1?pdwStep('data-pwn','NEXT PLAY',(j+1)+' of '+PDW.L.length):'';
 const sm=adv?`<div class="ksm"><button type="button" data-pw="ds">OPEN IN DESIGNER</button>${lib&&!pbLibSame(p,lib)?'<button type="button" data-pw="rone">RESTORE ORIGINAL</button>':''}${pbMine(p)?`<button type="button" class="${PDW.del?'on':''}" data-pw="del">${PDW.del?'TAP AGAIN TO DELETE':'DELETE THIS PLAY'}</button>`:''}</div>`:'';
 const go=PDW.call?'<button type="button" class="kgo" data-pw="call">CALL IT</button>':trnRunOk()?`<button type="button" class="kgo" data-pwrun="${hmEsc(p.name)}" data-pwk="${hmEsc(PDW.k)}">RUN THIS PLAY</button>`:'';
 const e=pdwShell(nm+' info',`<div class="kil${ID?' kid':''}">${ID?`<div class="kiv" style="--n:${ID.L.length<3?ID.L.length:ID.L.length<5?2:ID.L.length<7?3:4}" role="group" aria-label="Formations">${ID.L.map(x=>`<button type="button" class="${x.i===PDW.i?'on':''}" data-pwv="${x.i}" aria-label="${PDW.call?'Call ':''}${hmEsc(x.name)}"${x.i===PDW.i?' aria-current="true"':''}><canvas aria-hidden="true"></canvas><b>${hmEsc(x.name)}</b></button>`).join('')}</div>`:'<canvas aria-hidden="true"></canvas>'}<div class="kit"><p>${hmEsc(ID?PDW.call?'Tap a formation to call it.':'Tap a formation to pick it.':what)}</p>${r&&!ID?`<p class="kir"><b class="y">Look at 1 first,</b> then the others in order.${/CK/.test(r.line)?' CK is the safe throw.':''}</p>${r.blitz?'<p class="kir"><b class="o">Orange:</b> throw it there fast if they blitz.</p>':''}`:''}</div></div>
  <div class="kiq"><div class="kih">${PDW.call&&lv!=='SIMPLE'?`<button type="button" class="kbt${PDW.fl?' on':''}" data-pw="flip" aria-pressed="${PDW.fl}">FLIP</button>`:''}<i class="ksp"></i><button type="button" class="kx" data-pw="fav" aria-pressed="${f}" aria-label="${f?'A favorite. Take the star away':'Make it a favorite'}">${KC.STAR(f)}</button><button type="button" class="kx" data-dcic aria-label="Close">${KC.X}</button></div>
  <h2>${hmEsc(nm)}</h2>${ID?`<p class="kiw">${hmEsc(ID.w)}</p>${p.name===ID.k?'':`<p class="kis">${hmEsc(p.name)}</p>`}`:PLC.line(p)===what?'':`<p class="kiw">${hmEsc(PLC.line(p))}</p>`}${PDW.msg?`<p class="kim" role="status">${hmEsc(PDW.msg)}</p>`:''}<i class="ksp"></i>${sm}${step}${go}</div>`);
 dciFrom=from||sf;if(ID){e.querySelectorAll('[data-pwv]').forEach(b=>{const v=b.firstChild,q=S.plays[+b.dataset.pwv];v.width=Math.round(v.clientWidth*2);v.height=Math.round(v.clientHeight*2);thumbBig(v,q,PDW.fl)});return}const v=e.querySelector('canvas');v.width=Math.round(v.clientWidth*2);v.height=Math.round(v.clientHeight*2);thumbBig(v,p,PDW.fl)}
/* v6.76 (#913, 3) the info page of a run only GRIDIRON can block (penew.js PEN_RUNS): it is not in S.plays, so no star, no formations, no designer. call = 1: from PLAY CALL */
function pdwRun(id,from,call){const t=PLC.runs().find(x=>x.id===id);if(!t)return;Object.assign(PDW,{i:-1,k:'',d:'',L:[],msg:'',call:!!call});
 const go=call?`<button type="button" class="kgo" data-pwc="${id}">CALL IT</button>`:trnRunOk()?`<button type="button" class="kgo" data-pwrun="${hmEsc(t.name)}">RUN THIS PLAY</button>`:'';
 const e=pdwShell(t.name+' info',`<div class="kil"><canvas aria-hidden="true"></canvas><div class="kit"><p>${hmEsc(t.how||t.ds)}</p></div></div><div class="kiq"><div class="kih"><i class="ksp"></i><button type="button" class="kx" data-dcic aria-label="Close">${KC.X}</button></div><h2>${hmEsc(t.name)}</h2><p class="kiw">Only on GRIDIRON.</p><i class="ksp"></i>${go}</div>`);
 dciFrom=from||dciFrom;const v=e.querySelector('canvas');v.width=Math.round(v.clientWidth*2);v.height=Math.round(v.clientHeight*2);thumbBig(v,t,false)}
function pdwDelete(i){const pl=S.plays;if(!pl[i]||pl.length<=1)return false;
 if(S.call===i){S.call=-1;delete S.callN}else if(S.call>i)S.call--;
 const gone=pl[i].name;pl.splice(i,1);favDrop(gone);save();try{pbCallFix()}catch(e){quiet('pdw:pdwDelete',e)}return true}
function pdwAfter(){try{if(UI.scr==='book')boDraw()}catch(e){quiet('pdw:pdwAfter',e)}try{if(PC.on)PLC.paint()}catch(e){quiet('pdw:pdwAfter',e)}}
document.addEventListener('click',e=>{try{const t=e.target;if(!t||!t.closest||!t.closest('#dcip'))return;const b=t.closest('button');if(!b)return;const d=b.dataset,p=S&&S.plays[PDW.i];
 if(d.pwc){dciClose();penTrickCall(d.pwc);closeCalls();updCtl();return}
 if(d.pwrun){trnFromBook({name:d.pwrun,k:d.pwk||''});return}if(!p)return;const again=q=>{const f=document.querySelector('#dcip '+q);if(f)f.focus({preventScroll:true})};
 if(d.pwf){const c=OFF_CONCEPTS.find(x=>x.k===PDW.k),st=ofxStrip(c),n=st[(st.indexOf(p.name)+ +d.pwf+st.length)%st.length];ofxPickSet(PDW.k,n);const j=PDW.L.find(x=>x.k===PDW.k);PDW.i=ofxIdx(n);if(j)j.i=PDW.i;pdwAfter();pdwDraw();again(`[data-pwf="${d.pwf}"]`);return}
 if(d.pwv!=null){const i=+d.pwv,fl=PDW.fl;IDEA.use(S.plays[i].name);if(PDW.call){dciClose();pcCall(i,fl);return}PDW.i=i;pdwAfter();pdwDraw();again(`[data-pwv="${i}"]`);return}
 if(d.pwn){const L=PDW.L,j=L.findIndex(x=>x.i===PDW.i),x=L[(j+ +d.pwn+L.length)%L.length];Object.assign(PDW,{i:x.i,k:x.k||'',d:x.d||'',del:false,msg:'',fl:false});pdwDraw();again(`[data-pwn="${d.pwn}"]`);return}
 const a=d.pw;if(!a)return;
 if(a==='call'){const i=PDW.i,fl=PDW.fl;dciClose();pcCall(i,fl)}
 else if(a==='flip'){PDW.fl=!PDW.fl;pdwDraw();again('[data-pw=flip]')}
 else if(a==='fav'){favToggle(p.name);pdwAfter();pdwDraw();again('[data-pw=fav]')}
 else if(a==='ds'){const o={i:PDW.i,k:PDW.k,d:PDW.d,L:PDW.L};dciClose();DS.i=o.i;DS.bk=UI.scr==='book';DS.info=o;openDesigner()}   /* v4.80 (#186 item 4): DS.info = BACK returns to this info page */
 else if(a==='rone'){const n=pbLibRestore(S.plays,p.name);if(n)save();PDW.msg=n?'Restored to the original.':'';pdwAfter();pdwDraw()}
 else if(a==='del'){if(!PDW.del){PDW.del=true;pdwDraw();again('[data-pw=del]');return}dciClose();pdwDelete(PDW.i);PDW.i=-1;pdwAfter()}}catch(x){quiet('pdw:on click',x)}});

/* v4.80 (#186 item 4): the designer's BACK returns to the play's info screen when it was opened from there (it went to the playbook list) */
{const c0=closeDesigner;closeDesigner=function(){const inf=DS.info;DS.info=null;const r=c0.apply(this,arguments);try{const pp=document.getElementById('pdp');if(pp)pp.innerHTML=''}catch(e){quiet('pdw:closeDesigner',e)}if(inf&&S&&S.plays[inf.i]){try{pdwOpen(inf.i,inf.k,null,{L:inf.L,d:inf.d})}catch(e){quiet('pdw:closeDesigner',e)}}return r}}

/* v4.83 (#190 1): the designer's panel (PREVIEW PLAY / CALL THIS PLAY) is emptied on close, above, so nothing of it is left in the page. (2): after a finished season G is null while the last game's uniforms (RUNU) are still kept; the designer's players then crashed every frame in uniOf (G.lvr). With no game, the designer's players wear the team's own uniform. */
{const u0=uniOf;uniOf=function(side){if(!G||!G.opp)return S.uni||defaultUni(myC());return u0(side)}}
