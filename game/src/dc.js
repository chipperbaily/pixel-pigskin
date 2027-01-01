/* ----- CALL YOUR DEFENSE, stage 1 (v1.83). Only when the setting is ON (see hp.js): each time the opponent gets the ball you pick one of the DEFD schemes
   (or AUTO) before the simulated drive is rolled, and the pick shifts that drive's odds. OFF = exactly the old behavior (simOpp gets no call). v2.35: AUTO is a call too, the textbook table (dcAutoCall).
   Nothing here is stored in a save: the opponent's hidden tendency comes from a hash of its id (league) or name (classic, exhibition), and the
   only per-game state is G.dcStyles (the last three drive styles) and G.dcLast (the scheme called last), both plain values that ride in the snapshot. ----- */
/* families of the DEFD schemes. Z zone, M man, P pressure, B 46 BEAR (run stopper), V PREVENT */
const DC_FAM={c3:'Z',c2:'Z',t2:'Z',c4:'Z',c6:'Z',c1:'M',c2m:'M',c0:'P',b1:'P',fz:'P',six:'P',sb:'P',bear:'B',pv:'V'};
const DC_GRP=[['ZONE','Z'],['MAN','M'],['PRESSURE','P'],['SPECIAL','BV']];
/* factors on [pTD, pFG, pTO] by family and drive style */
const DC_F={
 Z:{PASS:[.95,1,1],RUN:[1.12,1,1]},
 M:{PASS:[.90,1,1.15],RUN:[1.10,1,.95]},
 P:{PASS:[1.10,.90,1.45],RUN:[.88,1,1.15]},
 B:{PASS:[1.07,1,1],RUN:[.85,1,1.20]}};
const DC_C4RUN=[1.18,1,1]; /* COVER 4 has a light box (the v2.33 family behavior; DC_T carries it per scheme) */
const DC_PV_LATE=[.60,1.40,.90],DC_PV_EARLY=[1.30,1.10,.80];
/* v2.34 CALL YOUR DEFENSE round 2: factors [pTD, pFG, pTO] for EACH scheme and drive style (claude/pixel-pigskin-scheme-tilt-spec.md). The family table DC_F stays: it is the exact v2.33 behavior when DC_TILT_V2 is false. PREVENT (pv) keeps DC_PV_*. */
const DC_T={
 c3:{PASS:[.76,1.46,1],RUN:[1.22,1.3,1.01]},
 c2:{PASS:[.8,1.52,1.03],RUN:[1.16,1.34,1]},
 t2:{PASS:[.68,1.5,1.02],RUN:[1.3,1.3,1]},
 c4:{PASS:[.64,1.5,.98],RUN:[1.35,1.28,.97]},
 c6:{PASS:[.72,1.48,.99],RUN:[1.26,1.32,1]},
 c1:{PASS:[.94,.97,1.19],RUN:[1.07,1,.97]},
 c2m:{PASS:[.86,1.03,1.11],RUN:[1.13,1,.93]},
 c0:{PASS:[1.17,.84,1.62],RUN:[.83,.97,1.21]},
 b1:{PASS:[1.04,.91,1.42],RUN:[.94,1,1.15]},
 fz:{PASS:[1.09,.95,1.34],RUN:[.88,1.01,1.11]},
 six:{PASS:[1.13,.88,1.52],RUN:[.85,1,1.17]},
 sb:{PASS:[1.07,.92,1.35],RUN:[.9,1.02,1.11]},
 bear:{PASS:[1.07,1,1],RUN:[.85,1,1.2]}};
let DC_TILT_V2=true; /* false = the v2.33 family table, exactly (the proof switch; tests flip it through __pp.tiltV2) */
function dcFactors(id,style,lateLead){
 const f=DC_FAM[id];if(!f)return[1,1,1];
 if(f==='V')return lateLead?DC_PV_LATE:DC_PV_EARLY;
 if(DC_TILT_V2){const s=DC_T[id];if(s)return s[style]||s.PASS}
 if(id==='c4'&&style==='RUN')return DC_C4RUN;
 return(DC_F[f][style]||DC_F[f].PASS)}
function dcHash(s){let h=2166136261>>>0;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0}
 h^=h>>>16;h=Math.imul(h,2246822507)>>>0;h^=h>>>13;h=Math.imul(h,3266489909)>>>0;h^=h>>>16;return h>>>0}
/* 0 pass-heavy, 1 balanced, 2 run-heavy: derived, never stored */
const dcTend=o=>dcHash('dc'+(o&&o.id!=null?'i'+o.id:'n'+((o&&o.name)||'')))%3; /* the 'dc' salt gives an even split on real league sizes (8 to 60 teams) and the classic names */
function dcPickStyle(){
 const late=G.clock<=G.qLen*1.2;let p=[.7,.5,.3][dcTend(G.opp)];
 {const st=styOpp();if(st&&typeof st.tend==='number')p=st.tend}   /* v2.37: a team style record's own tend (.1 to .9); 'hash' or no record = today's .7 / .5 / .3 */
 if(late&&G.op<G.me)p=.85;else if(late&&G.op>G.me)p=.25;
 return Math.random()<p?'PASS':'RUN'}
function dcTags(id){
 const f=DC_FAM[id];if(f==='V')return['ANY CALL, WHEN YOU LEAD LATE','ANY CALL, EARLY IN THE GAME'];
 const a=dcFactors(id,'PASS')[0],b=dcFactors(id,'RUN')[0];
 return a<=b?['PASS','RUN']:['RUN','PASS']}
const dcName=id=>{const d=DEFD.find(x=>x.id===IQS.fold(defId(id)));return d?d.name:'AUTO'};
/* ----- v3.07: defense cards, new pictures. One inline SVG per scheme (smooth vector drawing on a light background, the canvas style in claude/pixel-pigskin-defense-card-style.md), drawn from the game's own alignment code: the default offense (FM), the ball in the middle, every spot from the scheme's al() and as. The old pixel card art (drawDefCard and the dd* helpers) is gone. ----- */
const DCS={S:9},dcPX=y=>+(y*DCS.S).toFixed(1),dcPY=x=>+((28-x)*DCS.S).toFixed(1);
const DCC={red:'#C73A3A',cor:'#C4511F',teal:'#12805F',pur:'#6B5FD0',blu:'#2A6FBF',ink:'#2B2A27',gr:'#8A8678'};
/* every defender's spot and job on a card: [role L|B|D, x, y, job] with job r (rush), m<i> (man on receiver i), M<i> (the automatic RB or TE pickup, dashed), b<i> (banjo), z<depth>,<y>,<half width> */
function dcSpots(d){
 const R=FM.rc.map(q=>({x:q[0],y:q[1]})),X=defCtx(R,0,0,d),P=d.p.map(s=>{const q=s.al(0,R,0,X);return{s,x:q.x,y:clamp(q.y,1.5,38.5)}});
 if(d.nw)sepDef(P);
 const J=dcJobs(P,X,R,0);return{R,rows:P.map((o,k)=>[o.s.r==='DL'?'L':o.s.r==='LB'?'B':'D',o.x,o.y,J[k]])}}
/* v3.63: every defender's job, shared by the cards and the online pre-snap overlay (ol.js drawDefOv). P = [{s: the scheme's spot, x, y}], bd = the ball's hash offset (0 on a card) */
function dcJobs(P,X,R,bd){
 const jobs=P.map(o=>{const a=o.s.as;if(!a)return'r';
  if(a.m!=null)return'm'+a.m;if(a.mn!=null)return'm'+X.ix(a.mn);if(a.gd!=null)return'm'+X.ix(a.gd);if(a.bj!=null)return'b'+X.ix(a.bj);
  if(a.z)return'z'+[a.z[0],bd?clamp(a.z[1]+bd,2,38):a.z[1],a.z[2]];if(a.zr)return'z'+[a.zr[0],clamp(X.by+X.dir*a.zr[1],2,38),a.zr[2]];if(a.dp)return'z'+[a.dp[0],X.dir>0?a.dp[1]:40-a.dp[1],a.dp[2]];return'r'});
 /* the same pickups as assignDef: a linebacker in a zone drops onto an uncovered RB, then TE */
 for(const i of[3,4]){if(jobs.some(j=>j[0]!=='z'&&j[0]!=='r'&&+j.slice(1)===i))continue;
  let best=-1,bd=99;P.forEach((o,k)=>{if(o.s.r!=='LB'||jobs[k][0]!=='z')return;const q=Math.abs(o.y-R[i].y);if(q<bd){bd=q;best=k}});
  if(best>=0)jobs[best]='M'+i;
  else if(i===4&&jobs.filter(j=>j==='r').length>=5){bd=99;P.forEach((o,k)=>{if(o.s.r!=='LB'||jobs[k]!=='r')return;const q=Math.abs(o.y-R[i].y);if(q<bd){bd=q;best=k}});if(best>=0)jobs[best]='M'+i}}
 return jobs}
function dcRushTo(x,y,qx,qy){const dx=qx-x,dy=qy-y,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,ex=qx-ux*9,ey=qy-uy*9,bx=ex-ux*8,by=ey-uy*8,C='#ff7070';
 return`<line x1="${x}" y1="${y}" x2="${bx.toFixed(1)}" y2="${by.toFixed(1)}" stroke="${C}" stroke-width="2" stroke-opacity=".85"/><polygon points="${ex.toFixed(1)},${ey.toFixed(1)} ${(bx-uy*4.5).toFixed(1)},${(by+ux*4.5).toFixed(1)} ${(bx+uy*4.5).toFixed(1)},${(by-ux*4.5).toFixed(1)}" fill="${C}"/>`}
/* O = {c: ball y, ol: [5 y], r: [[x,y] x5 receivers]}, D = the rows of dcSpots, gl = the goal line's yard past the line of scrimmage (or null) */
function cardSvg(O,D,gl){const S=DCS.S,PX=dcPX,PY=dcPY,R=O.r,c=O.c,C=DCC;let s=`<rect x="-300" width="960" height="330" fill="${FPAL.turf}"/>`;for(let k=0;k<6;k+=2)s+=`<rect x="-300" y="${PY(25-k*5)}" width="960" height="${5*S}" fill="${FPAL.turf2}"/>`;   /* v4.83 (#192 3): the field runs past both sides of the 360-wide picture; on the defense pick card (#dcs) the picture may draw outside its box (overflow visible, clipped by the card), so the field fills the card like the offense cards (it showed cream bars each side). Elsewhere the svg clips to its box as before. */ /* v4.80 (#186 item 5): the offense cards' look: field green with stripes, white lines, bigger players in bright colors (it was pale zones and small dots on cream) */
 if(gl)s+=`<rect x="-300" y="${PY(gl+10)}" width="960" height="${10*S}" fill="${C.red}" fill-opacity=".07"/><line x1="-300" x2="660" y1="${PY(gl)}" y2="${PY(gl)}" stroke="${C.ink}" stroke-width="2"/><line x1="-300" x2="660" y1="${PY(gl+10)}" y2="${PY(gl+10)}" stroke="${C.ink}" stroke-width="1.5"/>`;
 else for(const yd of[10,20])s+=`<line x1="-300" x2="660" y1="${PY(yd)}" y2="${PY(yd)}" stroke="#ffffff" stroke-opacity=".45" stroke-width="1.5"/><text x="4" y="${PY(yd)-4}" font-size="12" font-weight="700" fill="#e8f5e9">${yd}</text>`;
 for(let x=-5;x<=25;x+=5)for(const h of[20-HASH_Y,20+HASH_Y])   /* v5.39: the hashes, HASH_Y (p2.js) */s+=`<line x1="${PX(h)-4}" x2="${PX(h)+4}" y1="${PY(x)}" y2="${PY(x)}" stroke="#ffffff" stroke-opacity=".55" stroke-width="1.5"/>`;
 s+=`<line x1="-300" x2="660" y1="${PY(0)}" y2="${PY(0)}" stroke="${FPAL.losDiag}" stroke-width="3"/>`;
 O.ol.forEach(y=>s+=`<rect x="${PX(y)-4}" y="${PY(-1)-4}" width="9" height="9" fill="#f4f4f8"/>`);
 s+=`<ellipse cx="${PX(c)}" cy="${PY(.3)}" rx="5" ry="3.2" fill="#8B5A2B" stroke="#fff" stroke-width="1"/><rect x="${PX(c)-5}" y="${PY(-5)-5}" width="10" height="10" fill="#f4f4f8"/>`;
 R.forEach(r=>s+=`<circle cx="${PX(r[1])}" cy="${PY(r[0])}" r="6.5" fill="#f4f4f8" stroke="#0b1220" stroke-width="1"/>`);
 for(const[ro,x0,y0,a]of D){const x=PX(y0),y=PY(x0);
  if(a[0]==='z'){const[dp,zy,w]=a.slice(1).split(',').map(Number),y1=clamp(zy-w,0,40),y2=clamp(zy+w,0,40);
   s+=`<rect x="${PX(y1)}" y="${PY(dp+2)}" width="${(PX(y2)-PX(y1)).toFixed(1)}" height="${4*S}" rx="4" fill="#7ff0d0" fill-opacity=".22" stroke="#7ff0d0" stroke-width="2" stroke-dasharray="5 3"/>`;
   s+=`<line x1="${x}" y1="${y}" x2="${PX(zy)}" y2="${PY(dp)+6}" stroke="#7ff0d0" stroke-width="2" stroke-dasharray="1 4" stroke-linecap="round"/>`}
  else if(a[0]==='m'||a[0]==='M'||a[0]==='b'){const r=R[+a.slice(1)];s+=`<line x1="${x}" y1="${y}" x2="${PX(r[1])}" y2="${PY(r[0])}" stroke="${a[0]==='b'?'#d0b4ff':'#ffb066'}" stroke-width="2.5"${a[0]==='b'?' stroke-dasharray="2 3"':a[0]==='M'?' stroke-dasharray="5 4"':''}/>`}
  else s+=dcRushTo(x,y,PX(c),PY(-5))}
 for(const[ro,x0,y0]of D){const x=PX(y0),y=PY(x0);
  if(ro==='L')s+=`<rect x="${x-7}" y="${y-7}" width="14" height="14" fill="#ff5a5a" stroke="#0b1220" stroke-width="1.5"/>`;
  else if(ro==='B')s+=`<circle cx="${x}" cy="${y}" r="9" fill="#c9a0ff" stroke="#0b1220" stroke-width="1.5"/>`;
  else s+=`<polygon points="${x},${y-11} ${x+11},${y} ${x},${y+11} ${x-11},${y}" fill="#5fb6ff" stroke="#0b1220" stroke-width="1.5"/>`}
 return`<svg viewBox="0 0 360 330" width="100%" aria-hidden="true" style="display:block;font-family:sans-serif">${s}</svg>`}
/* one picture per scheme, made once (it never depends on the team colors) */
const dcCache={};
function dcCacheClear(){for(const C of[dcCache,dcSideC])for(const k in C)delete C[k]}   /* v5.07: the theme's field colours (FPAL) are in the cached drawings, so a theme change clears them */
function dcSvg(d){if(dcCache[d.id])return dcCache[d.id];const q=dcSpots(d);
 return dcCache[d.id]=cardSvg({c:20,ol:FM.ol,r:FM.rc},q.rows,d.sy?3:null)}
/* v5.98 (#608): the defense as a card shows it: sideways like the play cards, the offense at the left (Art's drawing, ready\\clean-4). From the same spots and jobs as dcSvg */
const dcSideC={};
function dcSide(d){if(dcSideC[d.id])return dcSideC[d.id];const X=v=>64+v*8.8,Y=v=>5+v*2.95,R=FM.rc,n=v=>+v.toFixed(1);let s=`<rect x="-400" y="-300" width="1100" height="726" fill="${FPAL.turf}"/>`,z='',m='',p='';for(let i=-4;i<8;i++)s+=`<rect x="${n(X(-5)+i*88)}" y="-300" width="44" height="726" fill="${FPAL.turf2}"/>`;s+=`<path d="M${X(0)}-300V426" stroke="${FPAL.losDiag}" stroke-width="3"/>`;
 for(const[ro,dx,dy,j]of dcSpots(d).rows){const x=n(X(dx)),y=n(Y(dy)),t=j[0];
  if(t==='z'){const[dp,c,w]=j.slice(1).split(',').map(Number),a=Math.max(0,c-w),b=Math.min(40,c+w);z+=`<rect x="${n(X(dp-1.7))}" y="${n(Y(a)+1)}" width="30" height="${n((b-a)*2.95-2)}" rx="4" fill="#7ff0d0" fill-opacity=".3" stroke="#7ff0d0" stroke-width="1.5"/>`;m+=`<path d="M${x} ${y}L${n(X(dp-1.7))} ${n(Y(c))}" stroke="#7ff0d0" stroke-width="1.5" stroke-dasharray="2 3"/>`}
  else if(t==='r')m+=`<path d="M${x} ${y}L${n(X(-3.6))} ${n(62+(y-62)*.25)}" stroke="#ff7a7a" stroke-width="2.2"/>`;
  else{const r=R[+j.slice(1)];m+=`<path d="M${x} ${y}L${n(X(r[0]))} ${n(Y(r[1]))}" stroke="#ffb066" stroke-width="2.2"${t==='M'?' stroke-dasharray="4 3"':''}/>`}
  p+=ro==='L'?`<rect x="${n(x-4.5)}" y="${n(y-4.5)}" width="9" height="9" fill="#ff5a5a" stroke="#0b1220"/>`:ro==='B'?`<circle cx="${x}" cy="${y}" r="5.5" fill="#c9a0ff" stroke="#0b1220"/>`:`<path d="M${x} ${n(y-7)}l7 7l-7 7l-7-7Z" fill="#5fb6ff" stroke="#0b1220"/>`}
 let o='';for(const y of FM.ol)o+=`<rect x="${n(X(-1)-3)}" y="${n(Y(y)-2.2)}" width="6" height="4.4" fill="#f4f4f8"/>`;for(const r of R)o+=`<circle cx="${n(X(r[0]))}" cy="${n(Y(r[1]))}" r="4" fill="#f4f4f8" stroke="#0b1220"/>`;
 let W=284;for(const r of dcSpots(d).rows)if(r[3][0]==='z')W=Math.max(W,X(+r[3].slice(1).split(',')[0]-1.7)+36);   /* a zone deeper than the picture: the whole picture gets smaller */
 return dcSideC[d.id]=`<svg viewBox="0 0 ${n(W)} 126" preserveAspectRatio="xMidYMid meet">${s}${z}${m}${o}<path d="M${n(X(-3.6)-7)} 62l9-5v10Z" fill="#ff7a7a"/><rect x="${n(X(-5.4)-4)}" y="60" width="8" height="8" fill="#f4f4f8"/>${p}</svg>`}
/* ----- the pick screen ----- */
const DC={on:false,sel:'auto',start:25,sl:0};
/* v5.04 (#200): ONE SOURCE for a defense's words. dcBest = the scheme's BEST AGAINST line (d.best: the classics' in df.js, the 4.3 schemes' in DEF43_SRC): the card line
   (one distinct line per call, v3.57) and the info screen's BEST AGAINST. dcGood = the verdict from the scheme's numbers (dcTags): the BOOK tag and the info screen's first line.
   The old card-only table DC_HINT and dcHint are gone. */
/* v5.92 (#582): these cards' line says what the defense is, not what it beats: the info says PASSES or RUNS, from the game's own numbers (dcTags) */
const DC_DESC=new Set(['c1','c2m','c6','c0','b1','fz','six','sb']);
const dcBest=d=>String((d&&d.best)||'').replace(/\.$/,'');
const dcGood=d=>{const t=dcTags(d.id)[0];return t==='PASS'?'Good vs the pass':t==='RUN'?'Good vs the run':'Any call, when you lead late'};
let dcSug=null;
/* v4.05: three tags on every card, computed from the scheme: DEEP (safeties deep at the snap, d.hi), MAN / ZONE / MIX (the underneath coverers, deep zones not counted: twice as many of one kind names it, else MIX), RUSH 3 / 4 / 5 / 6+ */
function dcChips(d){try{let man=0,zon=0;for(const s of d.p){const a=s.as;if(!a)continue;if(a.m!=null||a.mn!=null||a.bj!=null||a.gd!=null)man++;else{const z=a.z||a.zr||a.dp;if(z&&z[0]<15)zon++}}
 const r=dfRush(d);return['DEEP '+(d.hi|0),man>=2*zon?'MAN':zon>=2*man?'ZONE':'MIX','RUSH '+(r>=6?'6+':r)]   /* a lone rat or robber in man, or one man defender in zone, keeps the main name */}catch(e){return[]}}
const DC_FLAVOR={c2:'Sometimes they play it as TAMPA 2: the middle linebacker runs down the deep middle.',fz:'Sometimes it comes as a SAFETY BLITZ off the edge.',
 c1:'Sometimes: COVER 1 RAT, NOSE RAT, a ROBBER, OKIE.',c6:'Sometimes it follows the hash, or comes from a MINT front.',b1:'Sometimes the ends drop into coverage.',c0:'Sometimes two linebackers MUG the A gaps.',gl62:'Sometimes a GAP-8 front.'};
/* v4.06: the names coaches use (BASIC and ADVANCED cards) */
const DC_ALSO={c1:'MAN FREE',c0:'ZERO, ALL-OUT',c3:'THREE DEEP',c4:'QUARTERS',c6:'QUARTER-QUARTER-HALF',fz:'ZONE BLITZ, FIRE 3',drop8:'RUSH 3, DIME DROP',c2m:'2-MAN UNDER',bear:'46 BEAR',pv:'DIME PREVENT'};
/* v5.98: the card's one line where the BEST line is too long for it (Art) */
const DC_W={c2:'Short throws outside, two deep.',c6:'Cover 4 one side, Cover 2 the other.',mint6:'Trips and deep shots.',lurk:'Crossers and digs in the middle.',creep:'Quick throws against the blitz.',firex:'Short-side throws, inside runs.',mug:'Runs. The QB has to guess who comes.',bfire:'Runs, and trips to the wide side.',gap8:'Runs with one yard to go.',sky:'Two receivers on each side.',c0mug:'Runs and slow-developing throws.',b1drop:'Runs. Forces turnovers.',sixrb:'Runs, and extra blockers.',sbdrop:'Runs and trips. Forces turnovers.',bear2:'Heavy lines and power runs.'};
const dcCard=d=>DC_W[d.id]||(dcBest(d)?dcBest(d)+'.':dcGood(d)+'.');
/* THE INFO PAGE of a defense (v5.98, #608): the picture, what it does, what it stops, the arrows through the cards it came from. o = {L: their ids, call(id): from the defense call} */
let dciFrom=null;const DCI={id:'',L:[],call:null};
function dciClose(){const e=document.getElementById('dcip');if(e)e.remove();document.removeEventListener('keydown',dciKey,true);const f=dciFrom;dciFrom=null;try{if(f){const g=f.isConnected?f:document.querySelector(f.dataset&&f.dataset.dci?`[data-dci="${f.dataset.dci}"]`:f.dataset&&f.dataset.kin?`[data-kin="${f.dataset.kin}"]`:'#none');if(g)g.focus({preventScroll:true})}}catch(x){quiet('dc:dciClose',x)}}
function dciKey(e){if(e.key==='Escape'||e.key==='Esc'){e.preventDefault();e.stopPropagation();dciClose()}}
function dciOpen(id,from,o){const d=DEFD.find(x=>x.id===defId(id));if(!d)return;if(o)Object.assign(DCI,{L:o.L||[],call:o.call||null});DCI.id=d.id;
 const t=dcTags(d.id),V=d.fam==='V',zm='ZM'.includes(d.fam),ch=dcChips(d),dp=['No safety deep','1 safety deep','2 safeties deep'][d.hi|0]||d.hi+' safeties deep',what=d.nw?d.what:d.tx||'',j=DCI.L.indexOf(d.id);
 const best=d.weak&&!DC_DESC.has(d.id)?dcBest(d):V?'A late lead':t[0]==='RUN'?'Runs':'Passes',weak=d.weak||(V?'Everything early in the game':t[0]==='RUN'?'Passes':'Runs'),dot=x=>hmEsc(String(x).replace(/\.$/,''))+'.';
 const e=pdwShell(d.name+' info',`<div class="kil"><i class="kcd" aria-hidden="true">${dcSide(d)}</i><div class="kit"><p>${d.nw?hmEsc(what):sc(what)}${!dfxAdv()&&DC_FLAVOR[d.id]?' '+hmEsc(DC_FLAVOR[d.id]):''}</p><p class="kir"><b class="r">Red</b> rushes. <b class="g">Green</b> guards a zone. <b class="o">Orange</b> follows his man.</p></div></div>
  <div class="kiq"><div class="kih"><i class="ksp"></i><button type="button" class="kx" data-dcic aria-label="Close">${KC.X}</button></div><h2>${hmEsc(d.name)}</h2><p class="kiw">${dp}, ${(ch[1]||'').toLowerCase()}, ${(ch[2]||'').replace('RUSH ','')} rush${DC_ALSO[d.id]?'. Also called '+hmEsc(DC_ALSO[d.id])+'.':''}</p>
  <p class="kis"><b class="s">Stops:</b> ${dot(best)}<br><b class="o">Watch out:</b> ${dot(weak)}</p><i class="ksp"></i>${j>=0&&DCI.L.length>1?pdwStep('data-dcin','',(j+1)+' of '+DCI.L.length):''}${DCI.call?'<button type="button" class="kgo" data-dcig>CALL IT</button>':''}</div>`);
 dciFrom=from||null;
 e.addEventListener('click',x=>{const b=x.target.closest&&x.target.closest('button');if(!b)return;if(b.dataset.dcin){const L=DCI.L,k=L.indexOf(DCI.id);dciOpen(L[(k+ +b.dataset.dcin+L.length)%L.length],from);const f=document.querySelector(`#dcip [data-dcin="${b.dataset.dcin}"]`);if(f)f.focus({preventScroll:true})}else if(b.dataset.dcig!=null){const c=DCI.call;dciFrom=null;dciClose();c(DCI.id)}})}
/* v2.22-t4: down and distance for the pick screen (dcDD), from this phone's own copy of the game (G, set by olApply / olHand), never from the room doc. v4.80 (#178): the old situation bar (dcBar) and dcSpot had no callers and are gone. */
function dcDn(){if(G.pat)return'TWO-POINT TRY';return ORD[clamp(G.down||1,1,4)-1]+' & '+(G.fd>=100?'GOAL':Math.max(1,Math.round(G.fd-G.los)))}
function dfxApply(){try{if(DC.on&&UI.scr==='dcs'){if(DC.sel!=='auto'&&!DFA().some(x=>x.id===DC.sel))DC.sel='auto';dcPaint()}if(UI.scr==='book')boDraw()}catch(e){quiet('dc:dfxApply',e)}}   /* S.dfx changed: the cards again */
/* v3.57: where their drive starts, in the drive log's words (start = yards from THEIR goal line) */
const dcWhere=st=>{st=Math.round(st);return st>50?'your '+(100-st):st<50?'their '+st:'midfield'};
/* v3.59: the situation is the biggest thing on the pick screen: down and distance in the large pixel font, then one line "at your 30 · down 7 0-7 · Q1 1:29" (online: and PICK IN n).
   AUTO shows what it will call: the pick is decided when the screen opens (offline the rules call dcAutoCall, as before; online the same weighted draw pickSit() that the pick used to make at CALL IT),
   kept in DC.auto and used by CALL IT and by the 30 s timer, so the defense shown is the defense played. */
function dcDD(){return OL.on&&!G.dfo?dcDn():'1ST & 10'}
function dcAutoPick(){try{if(!DC.auto||!DFA().some(x=>x.id===DC.auto))DC.auto=OL.on&&!G.dfo?pickSit().id:dcAutoCall(DC.start)}catch(e){DC.auto=dcAutoCall(DC.start)}return DC.auto}
/* v5.92 (#578): the screen itself is dcn.js */
function dcPaint(){const e=$('dcs');if(e)DCN.paint(e)}
/* D (v5.92, #578): their drive one down at a time: {down, tg (yards to go or 'GOAL'), sp (yards from their goal line), first, sug (a defense id, optional), last:{txt,call}, drv:{p,r,yd}, go(id)}.
   The screen answers once: D.go(a defense id), D.go('auto') or D.go('rest'). Without D: one call for the drive (oppDrive), DEFENSE ONLY's snap or the friend's snap. */
function dcAsk(start,D){
 const own=D?!D.first:S&&S.dcall==='KEEP',last=D&&D.prev?defId(D.prev):G.dcLast&&defId(G.dcLast);
 G.poss='opp';G.mode='dcall';DC.on=true;DC.start=start;DC.D=D||null;DC.n=(DC.n|0)+1;DC.auto=D&&D.sug?defId(D.sug):null;DC.sl=0;DC.sel=own&&last&&DFA().some(d=>d.id===last)?last:'auto';   /* v4.53 (#126 21): the suggestion is where a drive starts, unless DEFAULT CALL is KEEP LAST */
 updCtl();if(DCN.ask()){DC.sel='auto';dcGo();return}   /* online: AUTO for the rest of this drive */
 show('dcs');dcPaint();const e=$('dcs');e.scrollTop=0;   /* on the screen first: the cards fit their words to the size they have */
 try{const b=DCN.first(e);b&&b.focus({preventScroll:true})}catch(x){quiet('dc:dcAsk',x)}}
function dcSelect(id){if(!DC.on||id!=='auto'&&!DFA().some(d=>d.id===id))return;DC.sel=id;dcPaint()}
/* v2.35: AUTO calls by the textbook table, the `rules` policy of the defense brain (def-brain.js, BOTS chat B), ported as it is. It sees only what the player sees on the pick screen:
   where their drive starts, the score, the clock and the quarter, whether the opponent trails or leads late. It never reads the hidden tendency (dcTend) or the style drawn for the coming drive.
   It draws no random number (the style draw in dcGo happens for AUTO exactly as before). */
function dcAutoCall(start,g){
 g=g||G;const q=g.qLen,c=g.clock,los=Math.max(1,Math.min(99,Math.round(start)));
 const halfClock=g.ot?c:(g.half||c<=2*q?c:c-2*q),late=!g.ot&&c<=1.2*q,diff=g.op-g.me,oppTrail=diff<0,oppLead=diff>0,twoMin=halfClock<=.5*q&&!oppLead,yardsToGoal=100-los;
 if(late&&oppTrail&&yardsToGoal>20)return'pv';   /* #913: close to the goal nothing deep is left to guard */
 if(twoMin&&yardsToGoal>20)return'c4';
 if(yardsToGoal<=25)return'six';
 if(yardsToGoal<=40)return'bear';
 if(los<=20)return'c3';
 if(late&&oppLead)return'bear';
 return'c2'}
function dcGo(rest){
 if(!DC.on)return;if(OL.on){DCN.picked(DC.sel==='auto'?dcAutoPick():DC.sel);return olPicked()} /* v1.99: online, the pick goes to the other phone */
 DC.on=false;const sel=defId(DC.sel);show(null);
 if(G.dfo){G.slant=DC.sl|0;DC.sl=0;return dfoCalled(sel==='auto'?dcAutoPick():sel,sel)}   /* v3.76: my slant for this snap */ /* v2.58: DEFENSE ONLY (TEST): the call goes to the brain's offense (dfo.js) */
 if(DC.D){const D=DC.D;DC.D=null;return D.go(rest?'rest':sel)}   /* v5.92 (#578): this down only */
 const style=dcPickStyle(),sch=sel==='auto'?dcAutoPick():sel;   /* v3.59: the AUTO call shown on the screen */ /* v2.35: AUTO is the rules call (below), the same drive path as a player's pick */
 G.dcStyles=(G.dcStyles||[]).concat(style).slice(-3);G.dcLast=sel==='auto'?null:sel; /* dcLast stays null for AUTO, so the pick screen keeps AUTO highlighted; a call of the player's own is remembered as before */
 oppDrive(DC.start,{sch,style})}
const dcLine=c=>'YOU CALLED '+dcName(c.sch)+' · THEY '+(c.style==='RUN'?'RAN':'PASSED')+' IT';
/* v5.93 (#599): MENU on the defense screen (a touch screen has no Escape). On an upright phone the game asks to turn it first; MENU opens when it is turned */
function dcMenu(){pzOpen();if(GPZ.on)return;const g=G,t=setInterval(()=>{if(GPZ.on||!G||G!==g||!DC.on||UI.scr==='dcs'){clearInterval(t);return}if(!TURN.on){clearInterval(t);pzOpen()}},150)}
document.addEventListener('click',e=>{try{if(!DC.on)return;if(e.target.closest&&e.target.closest('#dcs [data-dcmn]')){dcMenu();return}const sb=e.target.closest&&e.target.closest('#dcs [data-dsl]');if(sb){dcSlSet(+sb.dataset.dsl);return}const b=e.target.closest&&e.target.closest('#dcs [data-dc]');if(!b)return;
 DC.sel=b.dataset.dc;dcGo()}catch(x){quiet('dc:on click',x)}});
(function(){const e=document.getElementById('dcs');if(e)for(const ev of['keydown','keyup'])e.addEventListener(ev,x=>{x.stopPropagation();if(ev==='keydown'&&x.key==='Escape'&&!document.getElementById('dcip')){x.preventDefault();if(!DCN.esc())pzOpen()}else if(ev==='keydown'&&(x.key==='x'||x.key==='X')&&!x.repeat)DCN.auto()})})(); /* keys typed here never reach the game; v5.92 (#575): Escape opens MENU (it meant AUTO) */

/* ----- v3.76 the SLANT chip (DEFENSE ONLY and the online defense phone: the snaps I defend for real; a simulated drive has no snaps, so no chip). NONE is the default and it resets after each snap.
   The arrows point the way the line moves on the screen: up/down on the field as drawn, left/right when the field is turned upright. ----- */
const dcSlOn=()=>!!(G&&(G.dfo||OL.on));
function dcSlArrow(v){let r=0;try{r=ROT|0}catch(e){quiet('dc:dcSlArrow',e)}return r===1?(v>0?'◀':'▶'):r===-1?(v>0?'▶':'◀'):(v>0?'▼':'▲')}
function dcSlChip(){if(!dcSlOn())return'';const B=(v,t,l)=>`<button type="button" class="btn xs ${(DC.sl|0)===v?'sel':'alt'}" data-dsl="${v}" aria-pressed="${(DC.sl|0)===v}" aria-label="${l}">${t}</button>`;
 return`<div class="dcsl" role="group" aria-label="Slant the line"><span class="sm">SLANT</span>${B(-1,dcSlArrow(-1),'Slant '+(dcSlArrow(-1)==='▲'?'up':dcSlArrow(-1)==='◀'?'left':'right'))}${B(0,'NONE','No slant')}${B(1,dcSlArrow(1),'Slant '+(dcSlArrow(1)==='▼'?'down':dcSlArrow(1)==='◀'?'left':'right'))}</div>`}
function dcSlSet(v){if(!DC.on||!dcSlOn())return;DC.sl=v<0?-1:v>0?1:0;const e=$('dcs');if(!e)return;e.querySelectorAll('[data-dsl]').forEach(b=>{const on=+b.dataset.dsl===DC.sl;b.classList.toggle('sel',on);b.classList.toggle('alt',!on);b.setAttribute('aria-pressed',on?'true':'false')})}
