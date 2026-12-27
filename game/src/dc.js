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
const dcName=id=>{const d=DEFD.find(x=>x.id===defId(id));return d?d.name:'AUTO'};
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
function dcCacheClear(){for(const k in dcCache)delete dcCache[k]}   /* v5.07: the theme's field colours (FPAL) are in the cached drawings, so a theme change clears them */
function dcSvg(d){if(dcCache[d.id])return dcCache[d.id];const q=dcSpots(d);
 return dcCache[d.id]=cardSvg({c:20,ol:FM.ol,r:FM.rc},q.rows,d.sy?3:null)}
function dcPaintCards(e){} /* the pictures are inline SVG now; nothing to paint */
/* v2.03: the legend for the defense pictures, shared by the BOOK gallery and the pick screen's KEY button */
const dcKeyHtml=()=>sc('<ul><li>DARK SQUARE = LINEMAN, PURPLE CIRCLE = LINEBACKER, BLUE DIAMOND = BACK</li><li>RED ARROW = RUSHER</li><li>TEAL BOX = ZONE, WITH A DOTTED LINE TO THE DEFENDER WHO DROPS INTO IT</li><li>ORANGE LINE = MAN COVERAGE, DASHED = THE AUTOMATIC PICKUP OF THE RB OR TE</li><li>PURPLE DOTS = BANJO (SWITCHES ON RELEASE)</li><li>GREY = THE OFFENSE: SQUARES THE LINE, RINGS THE RECEIVERS, DASHED RING THE QB</li><li>TAP THE I ON A CARD FOR WHAT IT DOES</li></ul>');
/* ----- the pick screen ----- */
const DC={on:false,sel:'auto',start:25,sl:0};
const dcTx=d=>d.nw?hmEsc(d.tx):sc(d.tx||'');   /* the new schemes' texts are already sentence case */
/* v5.04 (#200): ONE SOURCE for a defense's words. dcBest = the scheme's BEST AGAINST line (d.best: the classics' in df.js, the 4.3 schemes' in DEF43_SRC): the card line
   (one distinct line per call, v3.57) and the info screen's BEST AGAINST. dcGood = the verdict from the scheme's numbers (dcTags): the BOOK tag and the info screen's first line.
   The old card-only table DC_HINT and dcHint are gone. */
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
function dcCard(d,gt){const on=DC.sel===d.id,sg=dcSug===defId(d.id);   /* v3.65: gt = the group's name, a small tag on the first card of each group (shown on short landscape screens instead of the group heading) */
 return`<div class="dcx"><button class="btn alt dcc${on?' on':''}${sg?' sug':''}${gt?' gt':''}" data-dc="${d.id}" aria-pressed="${on}">${gt?'<em class="dcgt">'+gt+'</em>':''}<i class="dcpic" aria-hidden="true">${dcSvg(d)}</i><b title="${hmEsc(d.name)}">${d.name}</b><span class="dch" title="${hmEsc(dcBest(d))}">${hmEsc(dcBest(d))}</span><span class="dctg">${dcChips(d).map(t=>`<i>${t}</i>`).join('')}</span>${DC_ALSO[d.id]?`<span class="dcak">${DC_ALSO[d.id]}</span>`:''}</button><button type="button" class="dci" data-dci="${d.id}" aria-label="${hmEsc(d.name)}: what it does"><i aria-hidden="true">i</i></button><button type="button" class="btn dcgo2" data-dc="go" tabindex="-1">CALL IT</button></div>`}   /* v5.06: the tapped card's own CALL IT (CSS shows it on the selected card only; the bar's button stays for the keyboard) */
/* v3.22: a card shows only the name, the picture and one line (BEST VS); the rest (BEST VS / WEAK VS, what it does, best and weak against) is here. */ /* v3.07: the info panel of a card (name, family, personnel, rush count, then WHAT, BEST AGAINST, WEAK AGAINST). A real button on each card opens it; CLOSE or Escape shuts it. The 14 originals show their one-line text and their BEST VS / WEAK VS tags. */
const DC_FN={Z:'ZONE',M:'MAN',P:'PRESSURE',B:'BEAR / GOAL LINE',V:'PREVENT'};
let dciFrom=null;
function dciClose(){const e=document.getElementById('dcip');if(e)e.remove();try{PDW.full=false}catch(x){quiet('dc:dciClose',x)}document.removeEventListener('keydown',dciKey,true);try{dciFrom&&dciFrom.focus&&dciFrom.focus({preventScroll:true})}catch(x){quiet('dc:dciClose',x)}dciFrom=null}
function dciKey(e){if(e.key==='Escape'||e.key==='Esc'){e.preventDefault();e.stopPropagation();dciClose()}}
function dciOpen(id,from){const d=DEFD.find(x=>x.id===defId(id));if(!d)return;const fu=!!(typeof PDW!=='undefined'&&PDW.full)||!!(from&&from.closest&&from.closest('#dcs'));dciClose();   /* v4.80 (#186 item 6): from the defense pick it is the full info screen, like offense (BACK top left, no second close) */try{PDW.full=fu}catch(x){quiet('dc:dciOpen',x)}dciFrom=from||null;
 const t=dcTags(d.id),gd=d.p.some(s=>s.as&&s.as.gd!=null),r=dfRush(d),what=d.nw?d.what:(d.tx||''),best=dcBest(d),weak=d.nw?d.weak:t[1];   /* v5.04 (#200): BEST AGAINST is the card's own line (dcBest) */
 const row=(a,b)=>`<div class="dcir"><span>${sc(a)}</span><b>${sc(b)}</b></div>`;
 const e=document.createElement('div');e.id='dcip';e.className='dcip pdw'+(fu?' pdwfull':'');e.setAttribute('role','dialog');e.setAttribute('aria-modal','true');e.setAttribute('aria-label',d.name+' info');
 e.innerHTML=`<div class="dcib pdwb">${pdwHead(d.name)}<div class="pdwg"><div class="pdwpic pdwsvg" role="img" aria-label="${hmEsc(d.name)}">${dcSvg(d)}</div><div class="pdwtx"><p class="pdwl">${hmEsc(dcGood(d))}</p><p class="dctg dcitg">${dcChips(d).map(x=>`<i>${x}</i>`).join('')}</p>${row('FAMILY',DC_FN[d.fam]||'')}${row('PERSONNEL',dfPers(d)+': '+d.p.filter(s=>s.r==='DL').length+' LINE, '+d.p.filter(s=>s.r==='LB').length+' LINEBACKERS, '+d.p.filter(s=>s.r==='DB').length+' BACKS')}${row('RUSH',gd?r+' OR '+(r+1):String(r))}${d.nw?row('BEST VS',t[0])+row('WEAK VS',t[1]):''}<div class="dcit"><h3>${sc('WHAT IT DOES')}</h3><p>${d.nw?hmEsc(what):sc(what)}</p>${!dfxAdv()&&DC_FLAVOR[d.id]?`<p class="dcfl">${hmEsc(DC_FLAVOR[d.id])}</p>`:''}${DC_ALSO[d.id]?`<p class="dcak">${sc('ALSO CALLED')}: ${hmEsc(DC_ALSO[d.id])}</p>`:''}<h3>${sc('BEST AGAINST')}</h3><p>${hmEsc(best)}</p><h3>${sc('WEAK AGAINST')}</h3><p>${d.nw?hmEsc(weak):sc(weak)}</p></div></div></div><div class="pdwa"><button type="button" class="btn alt dcic" data-dcic>CLOSE</button></div></div>`;   /* v4.83 (#192 4): the chips and ALSO CALLED show once (they were also repeated under WHAT IT DOES) */   /* v4.35: the same play window as offense (pdw.js): name and X, the picture big, one line, then the details */
 e.addEventListener('click',x=>{if(x.target===e||(x.target.closest&&x.target.closest('[data-dcic]')))dciClose()});
 document.body.appendChild(e);document.addEventListener('keydown',dciKey,true);
 try{e.querySelector('[data-dcic]').focus({preventScroll:true})}catch(x){quiet('dc:dciOpen',x)}}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-dci]');if(b){e.preventDefault();e.stopPropagation();dciOpen(b.dataset.dci,b)}}catch(x){quiet('dc:on click',x)}},true);
/* v2.22-t4: down and distance for the pick screen (dcDD), from this phone's own copy of the game (G, set by olApply / olHand), never from the room doc. v4.80 (#178): the old situation bar (dcBar) and dcSpot had no callers and are gone. */
function dcDn(){if(G.pat)return'TWO-POINT TRY';return ORD[clamp(G.down||1,1,4)-1]+' & '+(G.fd>=100?'GOAL':Math.max(1,Math.round(G.fd-G.los)))}
/* v3.08: the BASIC / ADVANCED switch on CALL YOUR DEFENSE and BOOK > DEFENSE. It flips the one setting S.dfx (SETTINGS > DEFENSE PLAYBOOK is the same value). Online it is not a switch: the words ONLINE: BASIC. */
function dfxSwitch(){if(OL.on)return'<div class="dfxs"><span class="dfxo">Online uses the '+DEF_BASIC.length+' basic calls</span></div>';const adv=!!S&&S.dfx==='advanced';
 return`<div class="dfxs" role="group" aria-label="DEFENSE PLAYBOOK">${[['basic','BASIC'],['advanced','ADVANCED']].map(x=>`<button type="button" class="btn xs ${(x[0]==='advanced')===adv?'sel':'alt'}" data-dfx="${x[0]}" aria-pressed="${(x[0]==='advanced')===adv}">${x[1]}</button>`).join('')}</div>`}
function dfxApply(){try{const v=dfxAdv()?'advanced':'basic',foc=()=>{const b=document.querySelector('.screen.on .dfxs [data-dfx="'+v+'"]');if(b)try{b.focus({preventScroll:true})}catch(x){quiet('dc:foc',x)}};
 const d=$('dcs');if(d&&d.classList.contains('on')&&DC.on&&G){if(DC.sel!=='auto'&&!DFA().some(x=>x.id===DC.sel))DC.sel='auto';
  const t=d.scrollTop,ko=!!d.querySelector('.dckey:not([hidden])');dcPaint();d.scrollTop=t;if(ko){const k=d.querySelector('.dckey');if(k){k.hidden=false;const kb=d.querySelector('[data-dckey]');if(kb)kb.setAttribute('aria-expanded','true')}}foc()}
 const b=$('book');if(b&&b.classList.contains('on')&&BOK.sub==='bd'){const y=b.querySelector('.bkscroll'),t=y?y.scrollTop:0;boDraw();const z=b.querySelector('.bkscroll');if(z)z.scrollTop=t;foc()}}catch(e){quiet('dc:dfxApply',e)}}
/* v3.57: where their drive starts, in the drive log's words (start = yards from THEIR goal line) */
const dcWhere=st=>{st=Math.round(st);return st>50?'your '+(100-st):st<50?'their '+st:'midfield'};
/* v3.59: the situation is the biggest thing on the pick screen: down and distance in the large pixel font, then one line "at your 30 · down 7 0-7 · Q1 1:29" (online: and PICK IN n).
   AUTO shows what it will call: the pick is decided when the screen opens (offline the rules call dcAutoCall, as before; online the same weighted draw pickSit() that the pick used to make at CALL IT),
   kept in DC.auto and used by CALL IT and by the 30 s timer, so the defense shown is the defense played. */
function dcSit(){const d=G.me-G.op,on=OL.on&&!G.dfo,st=on?G.los:DC.start;return`${G.pat&&on?'':'at '+dcWhere(st)+' · '}${d>0?'up':d<0?'down':'tied'} ${G.me}-${G.op} · ${xpQ(G)}`}
function dcDD(){return OL.on&&!G.dfo?dcDn():'1ST & 10'}
function dcAutoPick(){try{if(!DC.auto||!DFA().some(x=>x.id===DC.auto))DC.auto=OL.on&&!G.dfo?pickSit().id:dcAutoCall(DC.start)}catch(e){DC.auto=dcAutoCall(DC.start)}return DC.auto}
const dcGoTxt=id=>'CALL IT: '+(id==='auto'?'AUTO ('+dcName(dcAutoPick())+')':dcName(id));
function dcPaint(){const e=$('dcs');if(!e)return;
 const sd=G.dcStyles||[],off=!OL.on&&!G.dfo,ap=dcAutoPick(),ad=DEFD.find(x=>x.id===defId(ap));dcSug=ap;
 const auto=`<div class="dcxa"><button class="btn alt dcc dca${DC.sel==='auto'?' on':''}" data-dc="auto" aria-pressed="${DC.sel==='auto'}"><i class="dcpic" aria-hidden="true">${ad?dcSvg(ad):''}</i><b>AUTO: ${hmEsc(dcName(ap))}</b><span class="dch">The game's call for this down</span></button><button type="button" class="btn dcgo2" data-dc="go" tabindex="-1">CALL IT</button></div>`;
 const hot=OL.on&&!G.dfo&&!G.pat&&G.down>=4;
 e.innerHTML=`<div class="dchd${off?' off':''}"><h1 class="mh">CALL YOUR DEFENSE</h1>
${G.dfo?`<div class="sm" style="color:#ffd400">${sc(`${dfoLine()}`)}</div><div class="sm">${sc('CALL IT KEEPS THE HIGHLIGHTED ONE')}</div>`:`<div class="dcdd${hot?' hot':''}">${dcDD()}</div><div class="sm dcsit">${dcSit()}${OL.on?' · <span id="olcd">Pick in '+OL_PICK+'</span>':''}</div>`}
<div class="dckw"><button type="button" class="btn alt xs" data-dcopt aria-expanded="${!!DC.opt}">OPTIONS ${DC.opt?'−':'+'}</button></div></div>${DC.opt?`<div class="dckw dcopt">${dfxSwitch()}<button type="button" class="btn alt xs" data-dckey aria-expanded="false">KEY</button></div>`:''}
${(()=>{const nt=off?`You call it once; their whole drive plays out.${sd.length?' Their last drives: '+hmEsc(sd.join(', ').toLowerCase())+'.':''}`:OL.on?'No pick in time = the AUTO call shown.':'';return`<p class="dcnote">${nt}</p><div class="dckey" hidden>${nt?'<p class="dckn">'+nt+'</p>':''}${dcKeyHtml()}</div>`})()}
<div class="dcl">${
 DC_GRP.map((g,k)=>{const L=DFA().filter(d=>g[1].includes(DC_FAM[d.id]||'?'));return L.length||!k?`<h4>${k?g[0]:'AUTO · '+g[0]}</h4><div class="dcg dcgc">${k?'':auto}${L.map((d,j)=>dcCard(d,j?'':g[0])).join('')}</div>`:''}).join('')}</div>
<div class="dcbar">${dcSlChip()}<button class="btn dcgo" data-dc="go">${hmEsc(dcGoTxt(DC.sel))}</button></div>${OL.on?'<div class="dclv">'+olLeaveBtn+'</div>':''}`;dcPaintCards(e);try{if(OL.on)olBarSync()}catch(x){quiet('dc:dcPaint',x)}}
function dcAsk(start){
 G.poss='opp';G.mode='dcall';DC.on=true;DC.start=start;DC.auto=null;DC.sl=0;DC.sel=S&&S.dcall==='KEEP'&&G.dcLast&&DFA().some(d=>d.id===defId(G.dcLast))?defId(G.dcLast):'auto';   /* v4.53 (#126 21): AUTO's call is selected each drive unless DEFAULT CALL is KEEP LAST */
 updCtl();dcPaint();show('dcs');const e=$('dcs');e.scrollTop=0;
 try{const b=e.querySelector('.dcbar [data-dc=go]');b&&b.focus({preventScroll:true})}catch(x){quiet('dc:dcAsk',x)}}
function dcSelect(id){if(!DC.on)return;if(id!=='auto'&&!DFA().some(d=>d.id===id))return;DC.sel=id;
 const e=$('dcs');e.querySelectorAll('[data-dc]').forEach(b=>{const k=b.dataset.dc;if(k==='go'){if(!b.classList.contains('dcgo2'))b.textContent=dcGoTxt(id);return}const on=k===id;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on?'true':'false')})}
/* v2.35: AUTO calls by the textbook table, the `rules` policy of the defense brain (def-brain.js, BOTS chat B), ported as it is. It sees only what the player sees on the pick screen:
   where their drive starts, the score, the clock and the quarter, whether the opponent trails or leads late. It never reads the hidden tendency (dcTend) or the style drawn for the coming drive.
   It draws no random number (the style draw in dcGo happens for AUTO exactly as before). */
function dcAutoCall(start,g){
 g=g||G;const q=g.qLen,c=g.clock,los=Math.max(1,Math.min(99,Math.round(start)));
 const halfClock=g.ot?c:(g.half||c<=2*q?c:c-2*q),late=!g.ot&&c<=1.2*q,diff=g.op-g.me,oppTrail=diff<0,oppLead=diff>0,twoMin=halfClock<=.5*q&&!oppLead,yardsToGoal=100-los;
 if(late&&oppTrail)return'pv';
 if(twoMin)return'c4';
 if(yardsToGoal<=25)return'six';
 if(yardsToGoal<=40)return'bear';
 if(los<=20)return'c3';
 if(late&&oppLead)return'bear';
 return'c2'}
function dcGo(){
 if(!DC.on)return;if(OL.on)return olPicked(); /* v1.99: online, the pick goes to the other phone */
 DC.on=false;const sel=defId(DC.sel);show(null);
 if(G.dfo){G.slant=DC.sl|0;DC.sl=0;return dfoCalled(sel==='auto'?dcAutoPick():sel,sel)}   /* v3.76: my slant for this snap */ /* v2.58: DEFENSE ONLY (TEST): the call goes to the brain's offense (dfo.js) */
 const style=dcPickStyle(),sch=sel==='auto'?dcAutoPick():sel;   /* v3.59: the AUTO call shown on the screen */ /* v2.35: AUTO is the rules call (below), the same drive path as a player's pick */
 G.dcStyles=(G.dcStyles||[]).concat(style).slice(-3);G.dcLast=sel==='auto'?null:sel; /* dcLast stays null for AUTO, so the pick screen keeps AUTO highlighted; a call of the player's own is remembered as before */
 oppDrive(DC.start,{sch,style})}
function dcEsc(){if(!DC.on)return;DC.sel='auto';dcGo()}
const dcLine=c=>'YOU CALLED '+dcName(c.sch)+' · THEY '+(c.style==='RUN'?'RAN':'PASSED')+' IT';
document.addEventListener('click',e=>{try{if(!DC.on)return;const ob=e.target.closest&&e.target.closest('#dcs [data-dcopt]');if(ob){DC.opt=!DC.opt;dcPaint();return}   /* v4.59 (#137): BASIC / ADVANCED / KEY under OPTIONS */
 const kb=e.target.closest&&e.target.closest('#dcs [data-dckey]');if(kb){const k=$('dcs').querySelector('.dckey');k.hidden=!k.hidden;kb.setAttribute('aria-expanded',!k.hidden);return}const sb=e.target.closest&&e.target.closest('#dcs [data-dsl]');if(sb){dcSlSet(+sb.dataset.dsl);return}const b=e.target.closest&&e.target.closest('#dcs [data-dc]');if(!b)return;
 if(b.dataset.dc==='go')dcGo();else dcSelect(b.dataset.dc)}catch(x){quiet('dc:on click',x)}});
(function(){const e=document.getElementById('dcs');if(e)for(const ev of['keydown','keyup'])e.addEventListener(ev,x=>{x.stopPropagation();if(ev==='keydown'&&x.key==='Escape'&&!document.getElementById('dcip')){x.preventDefault();dcEsc()}})})(); /* keys typed here never reach the game; Escape means AUTO */

/* ----- v3.76 the SLANT chip (DEFENSE ONLY and the online defense phone: the snaps I defend for real; a simulated drive has no snaps, so no chip). NONE is the default and it resets after each snap.
   The arrows point the way the line moves on the screen: up/down on the field as drawn, left/right when the field is turned upright. ----- */
const dcSlOn=()=>!!(G&&(G.dfo||OL.on));
function dcSlArrow(v){let r=0;try{r=ROT|0}catch(e){quiet('dc:dcSlArrow',e)}return r===1?(v>0?'◀':'▶'):r===-1?(v>0?'▶':'◀'):(v>0?'▼':'▲')}
function dcSlChip(){if(!dcSlOn())return'';const B=(v,t,l)=>`<button type="button" class="btn xs ${(DC.sl|0)===v?'sel':'alt'}" data-dsl="${v}" aria-pressed="${(DC.sl|0)===v}" aria-label="${l}">${t}</button>`;
 return`<div class="dcsl" role="group" aria-label="Slant the line"><span class="sm">SLANT</span>${B(-1,dcSlArrow(-1),'Slant '+(dcSlArrow(-1)==='▲'?'up':dcSlArrow(-1)==='◀'?'left':'right'))}${B(0,'NONE','No slant')}${B(1,dcSlArrow(1),'Slant '+(dcSlArrow(1)==='▼'?'down':dcSlArrow(1)==='◀'?'left':'right'))}</div>`}
function dcSlSet(v){if(!DC.on||!dcSlOn())return;DC.sl=v<0?-1:v>0?1:0;const e=$('dcs');if(!e)return;e.querySelectorAll('[data-dsl]').forEach(b=>{const on=+b.dataset.dsl===DC.sl;b.classList.toggle('sel',on);b.classList.toggle('alt',!on);b.setAttribute('aria-pressed',on?'true':'false')})}
