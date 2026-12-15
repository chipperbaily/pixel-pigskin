/* ---------- v4.17 OFFENSE PLAYBOOK BY CONCEPT (bulletin #64, prompt claude/pixel-pigskin-prompt-offense-concepts.md). src/ofx.js. Screens only: plays, calls and
   the sim are unchanged; a concept card always calls a real library play by name.
   SETTING: S.ofx 'SIMPLE' | 'BASIC' | 'ADVANCED' (SETTINGS > GAME > OFFENSE PLAYBOOK, under DEFENSE PLAYBOOK; the same switch on BOOK > OFFENSE and CALL A PLAY).
     Not set yet: the play style decides (CASUAL > SIMPLE, STANDARD > BASIC, COACH > ADVANCED).
   SIMPLE = the v4.07 views, unchanged. BASIC = 16 concept cards (+ QB SNEAK in short yardage), each with a formation strip of up to 4 library plays (default first;
     the choice per concept is kept on the phone, pixelPigskin.ofxs). ADVANCED = every play under the concept headings, then SITUATIONAL, OTHER and MY PLAYS.
   INFO (i): WHAT IT DOES, READ ORDER (ro.js readOrder of the card's play), WHEN TO CALL IT, BUILT TO BEAT, WORKS BEST VS (only the measured ones), ALSO CALLED.
   OFF_CONCEPTS is the one table (Bots tune it there). ---------- */
const OFF_CONCEPTS=[
 {k:'SLANTS',tag:'QUICK',plays:['SPLIT SLANTS','TIGHT L QUICKS','EMPTY TOSSER','TIGHT RUBS'],strip:['SPLIT SLANTS','TIGHT RUBS','EMPTY TOSSER'],also:'QUICK GAME',what:'Quick inside breaks; the ball is out fast.',when:'vs blitz, 3rd and short, red zone',beat:'man, blitz',best:'man, blitz, Cover 2'},
 {k:'STICK',tag:'QUICK',plays:['STICK NOD','TRIPS STICK','EMPTY SPACING'],strip:['STICK NOD','EMPTY SPACING','TRIPS STICK'],also:'SPACING',what:'The slot plants at 5 and reads: sit in zone, break away from man.',when:'3rd and medium, vs soft cushions',beat:'zone, soft coverage'},
 {k:'SMASH',tag:'MIDDLE',plays:['SMASH','SPREAD SPOT','TRIPS SNAG'],strip:['SMASH','SPREAD SPOT','TRIPS SNAG'],also:'HI-LO CORNER',what:'A short hitch under a corner route; the corner defender has to pick one.',when:'vs two deep safeties',beat:'Cover 2',best:'Cover 2, man'},
 {k:'FLOOD',tag:'SIDELINE',plays:['TRIPS FLOOD','FLOOD','SAIL','BUNCH CORNER'],strip:['TRIPS FLOOD','FLOOD','BUNCH CORNER'],also:'3-LEVEL',what:'Three receivers at three depths to one side.',when:'vs one deep safety',beat:'Cover 3'},
 {k:'CURL-FLAT',tag:'MIDDLE',plays:['COMEBACKS','CURL COMEBACK','SPLIT FLARE'],strip:['COMEBACKS','SPLIT FLARE'],also:'HOOK-FLAT',what:'Curls or comebacks with a flat route under them.',when:'2nd and medium, vs zone',beat:'Cover 3, Cover 4',best:'Cover 3 / 4, fire zones, prevent'},
 {k:'MESH',tag:'QUICK',plays:['2TE MESH','MESH','BUNCH MESH','STACKS MESH','DBL WING MESH','TE SHALLOW'],strip:['2TE MESH','STACKS MESH','TE SHALLOW','BUNCH MESH'],also:'DRIVE',what:'Two shallow crossers rub past each other.',when:'vs man and blitz',beat:'man',best:'C1 blitz'},
 {k:'LEVELS',tag:'MIDDLE',plays:['EMPTY DIG','LEVELS','MAX LEVELS','SPREAD MILLS','TWINS MILLS','MAX POST DIG','DAGGER'],strip:['EMPTY DIG','SPREAD MILLS','TWINS MILLS','DAGGER'],also:'DIG',what:'In-breaking routes at two depths across the middle.',when:'vs Cover 4, open middle',beat:'Cover 4'},
 {k:'Y-CROSS',tag:'MIDDLE',plays:['Y-OVER','DEEP CROSS','TRIPS Y-CROSS','TIGHT CROSSERS','TIGHT L OVER','WING CROSS','BUNCH L HILO'],strip:['Y-OVER','TIGHT CROSSERS','TRIPS Y-CROSS','BUNCH L HILO'],also:'961',what:'A deep crosser behind short routes.',when:'vs Cover 2 / under',beat:'Cover 2, under'},
 {k:'FOUR VERTS',tag:'DEEP',plays:['SPLIT SEAMS','FOUR VERTS','HEAVY SEAMS','TIGHT VERTS','STACKS VERTS'],strip:['SPLIT SEAMS','FOUR VERTS','TIGHT VERTS','HEAVY SEAMS'],also:'989 / ALL GO',what:'Everyone goes deep; find the open seam.',when:'2nd and long, vs one high safety',beat:'Cover 3, one-high'},
 {k:'SHOT',tag:'DEEP',plays:['SLUGGO','STUTTER GO','OUT AND UP','DBL WING DEEP','DOUBLE POST','2TE POSTS','STACK SHOT','HEAVY SHOT','CORNER POST','MAX SHOT','BUNCH L SHOT','TRIPS WHEEL','WIDE CROSS'],strip:['DBL WING DEEP','STACK SHOT','2TE POSTS','MAX SHOT'],also:'POST-CORNER',what:'Deep posts and corners for a big play.',when:'after the defense creeps up',beat:'two-high, cheating safeties'},
 {k:'SCREEN',tag:'SCREEN',plays:['2TE RB SCREEN','BUBBLE SCREEN','BUNCH SCREEN','SPLIT SCREEN','WIDE SWING'],strip:['2TE RB SCREEN','WIDE SWING','BUNCH SCREEN','SPLIT SCREEN'],also:'',what:'Let the rush come, throw behind it with blockers.',when:'vs blitz, long yardage',beat:'blitz',best:'blitz, BEAR'},
 {k:'PLAY-ACTION',tag:'DEEP',plays:['PA POST','PA SEAMS'],strip:['PA POST','PA SEAMS'],also:'PA',what:'Fake the run, throw behind the defenders who bite.',when:'after runs work, vs loaded boxes',beat:'run-stopping fronts'},
 {k:'INSIDE RUN',tag:'RUN',plays:['DIVE','POWER','INSIDE ZONE'],strip:['DIVE','POWER','INSIDE ZONE'],also:'',what:'Hit it between the tackles.',when:'short yardage, vs light boxes',beat:'light boxes'},
 {k:'OUTSIDE RUN',tag:'RUN',plays:['TOSS','JET SWEEP','STRETCH'],strip:['TOSS','JET SWEEP','STRETCH'],also:'',what:'Get to the edge.',when:'vs a crowded middle',beat:'crowded middle'},
 {k:'OPTION',tag:'RUN',plays:['READ OPTION'],strip:['READ OPTION'],also:'ZONE READ',what:'The QB reads an end: keep it or hand it off.',when:'vs ends who crash',beat:'defenders who crash or sit'},
 {k:'DRAW',tag:'RUN',plays:['DRAW'],strip:['DRAW'],also:'',what:'Show pass, then hand off behind the rush.',when:'vs heavy rush, Drop 8',beat:'pass rush, Drop 8'},
 {k:'SITUATIONAL',tag:'RUN',sit:true,plays:['QB SNEAK'],strip:['QB SNEAK'],also:'',what:'The QB pushes behind the center for a yard.',when:'3rd/4th and inches, goal line',beat:'short yardage'},
 {k:'HAIL MARY',tag:'DEEP',sit:'end',plays:['HAIL MARY'],strip:['HAIL MARY'],also:'',what:'Everyone runs deep; throw it up and hope.',when:'the last play of a half',beat:'nothing: a last chance'}];   /* v4.19 (#69): the new plays; HAIL MARY shows on the call sheet only in the last 0:10 of a half (sitEndNow, pc.js) */
const OFX_FORMS=['DBL WING','SPLIT','TIGHT','EMPTY','TRIPS','BUNCH','2TE','STACKS','STACK','WIDE','MAX','TWINS','SPREAD','HEAVY','WING'];
const OFX_K='pixelPigskin.ofxs',OFX_TIP='pixelPigskin.offtip',OFX_LV=['SIMPLE','BASIC','ADVANCED'];
function ofxLv(){try{if(lvCas())return'SIMPLE';   /* v4.57 (#135): CASUAL sees only SIMPLE, everywhere */
 if(S&&OFX_LV.includes(S.ofx))return S.ofx;const st=typeof styCur==='function'?styCur():'standard';return st==='casual'?'SIMPLE':st==='coach'?'ADVANCED':'BASIC'}catch(e){return'SIMPLE'}}
function ofxSet(v){if(!S||!OFX_LV.includes(v))return;S.ofx=v;try{save()}catch(e){}ofxRedraw()}
const ofxForm=n=>{const s=String(n||'').toUpperCase();for(const f of OFX_FORMS)if(s.startsWith(f+' '))return f==='STACKS'?'STACK':f;return'BASE'};
function ofxPick(){try{return JSON.parse(lsGet(OFX_K)||'{}')||{}}catch(e){return{}}}
function ofxPickSet(k,n){const o=ofxPick();o[k]=n;lsSet(OFX_K,JSON.stringify(o))}
const ofxIdx=n=>S&&S.plays?S.plays.findIndex(p=>p&&p.name===n):-1;
/* the strip plays the player still has, and the card's current play */
const ofxStrip=c=>c.strip.filter(n=>ofxIdx(n)>=0);
function ofxCur(c){const st=ofxStrip(c);if(!st.length){const any=c.plays.find(n=>ofxIdx(n)>=0);return any||null}const p=ofxPick()[c.k];return st.includes(p)?p:st[0]}
const ofxShort=()=>{try{if(!G)return false;const tg=G.fd>=100?100-G.los:G.fd-G.los;return(G.down>=3&&tg<=2)||100-G.los<=3}catch(e){return false}};
/* the BASIC cards: concepts with a play in the book; SITUATIONAL only in short yardage (or with no game: the book shows it) */
const ofxCards=inGame=>OFF_CONCEPTS.filter(c=>ofxCur(c)&&(!c.sit||!inGame||(c.sit==='end'?sitEndNow():ofxShort())));
/* ADVANCED: the book in concept order, then OTHER (library plays not in the table) and MY PLAYS (designed or edited copies) */
function ofxGroups(inGame){const used=new Set(),out=[];   /* inGame: the call sheet hides HAIL MARY outside the last 0:10 */
 for(const c of OFF_CONCEPTS){const L=c.plays.map(ofxIdx).filter(i=>i>=0);L.forEach(i=>used.add(i));if(inGame){const L2=L.filter(i=>sitOk(S.plays[i]));L.length=0;L.push(...L2)}L.forEach(i=>used.add(i));if(L.length)out.push([c.k,L])}
 const lib=new Set(NFLC.map(p=>p.name)),oth=[],mine=[];S.plays.forEach((p,i)=>{if(used.has(i)||!p)return;(lib.has(p.name)&&!(typeof pbMine==='function'&&pbMine(p))?oth:mine).push(i)});
 if(oth.length)out.push(['OTHER',oth]);if(mine.length)out.push(['MY PLAYS',mine]);return out}
/* the switch (BOOK > OFFENSE, CALL A PLAY) and the settings row */
function ofxSwitch(){if(lvCas())return'';const lv=ofxLv();return`<div class="ofxs dfxs" role="group" aria-label="OFFENSE PLAYBOOK">${OFX_LV.map(v=>`<button type="button" class="btn xs ${lv===v?'sel':'alt'}" data-ofx="${v}" aria-pressed="${lv===v}">${v}</button>`).join('')}</div>`}
function ofxRow(){const lv=ofxLv();return stRow('ofxw','OFFENSE PLAYBOOK',OFX_LV.map(v=>`<button class="btn xs ${lv===v?'sel':'alt'}" data-ofx="${v}" aria-pressed="${lv===v}">${v}</button>`).join(''),'Simple: the starter plays. Basic: 16 concept cards, each with a few formations. Advanced: every play, grouped by concept, with the designer.')}
function ofxRedraw(){try{document.querySelectorAll('[data-ofx]').forEach(b=>{const v=b.dataset.ofx===ofxLv();b.classList.toggle('sel',v);b.classList.toggle('alt',!v);b.setAttribute('aria-pressed',v?'true':'false')})}catch(e){}
 try{if(PC.on)pcsDraw()}catch(e){}try{if(UI.scr==='book')boRe()}catch(e){}}
/* the tip, once, at BASIC or ADVANCED */
function ofxTipHtml(){try{if(ofxLv()==='SIMPLE'||lsGet(OFX_TIP)==='1')return'';lsSet(OFX_TIP,'1');return`<p class="sm ofxtip">${sc('PLAYS ARE GROUPED BY WHAT THEY DO. TAP i TO SEE WHAT EACH ONE BEATS.')}</p>`}catch(e){return''}}
/* one card (call sheet: data-p calls it; book: data-bp selects it) */
/* v4.28 (owner): the card IS the diagram, the name on top, the i in its corner, the formations on ONE line under it in short form; every card the same size */
const OFX_AB={'DBL WING':'DBLW',SPLIT:'SPLT',TIGHT:'TGHT',EMPTY:'EMPT',TRIPS:'TRPS',BUNCH:'BNCH',STACK:'STK',WIDE:'WIDE',MAX:'MAX',TWINS:'TWNS',SPREAD:'SPRD',HEAVY:'HVY',WING:'WING',BASE:'BASE','2TE':'2TE'};
const OFX_FULL={'DBL WING':'DOUBLE WING'},ofxFull=f=>OFX_FULL[f]||String(f);   /* v4.76 (#170): the Formation button says the whole word */
function ofxCardHtml(c,cur,mode,sel,sug){const n=ofxCur(c),i=ofxIdx(n),st=ofxStrip(c),seen={},k={};
 st.forEach(x=>{const f=ofxForm(x);seen[f]=(seen[f]||0)+1});
 /* v4.65 (#148 KIT): no chip row under the card: ONE Formation choice that steps to the concept's next formation (remembered per concept, as before) */
 const lab=x=>{const f=ofxForm(x),j=st.filter(y=>ofxForm(y)===f).indexOf(x);return ofxFull(f)+(seen[f]>1?' '+(j+1):'')},nx=st[(st.indexOf(n)+1)%st.length];
 const strip=st.length>1?`<div class="ofst ofcy"><button type="button" class="btn xs alt nock" data-ofs="${hmEsc(c.k)}|${hmEsc(nx)}" aria-label="${hmEsc(c.k)} formation: ${hmEsc(n)}. Tap for ${hmEsc(nx)}" title="${hmEsc(n)}"><span class="ofcl">Formation</span> ${hmEsc(lab(n))} <span aria-hidden="true">▸</span></button></div>`:`<div class="ofst ofst0"><span class="sm">${hmEsc(ofxFull(ofxForm(n)))}</span></div>`;
 const act=`data-p="${i}" aria-pressed="${cur===i}"`,p=S.plays[i];   /* v4.78 (#172): only the kit PLAY CARD; the small card (and its BOOK mode, which nothing used) is gone */
 {   /* v4.76 (#170): CALL A PLAY at BASIC uses the kit PLAY CARD (the playbook's big picture, the name under it shrunk to fit, the (i) on the picture, SUGGESTED in the same card) */
  return`<div class="ofc ofbig"><button type="button" class="btn alt pc pcb ofb${cur===i?' on':''}${sel===i?' sel':''}${sug?' pcsug':''}" ${act} aria-label="${hmEsc(c.k)}: ${hmEsc(n)}">${sug?'<em class="pcsgt">SUGGESTED</em>':''}<canvas width="400" height="304" data-gb="${i}" aria-hidden="true"></canvas><b class="bkn1"><i class="nw">${hmEsc(c.k)}</i></b><span class="bkds">${hmEsc(p?(lvCas()?casLine(p):pdwShort(pcDs(p))):'')}</span></button><button type="button" class="dci ofi" data-ofi="${hmEsc(c.k)}" aria-label="${hmEsc(c.k)}: what it does"><i aria-hidden="true">i</i></button>${strip}</div>`}}
/* CALL A PLAY at BASIC (cards) and ADVANCED (groups). Returns the sheet's middle part, or null for SIMPLE */
/* v4.47 (bulletin #111): the CALL A PLAY sheet's play cards have the playbook card look: the picture edge to edge (fitted to the play, thumbBig), the name on one line
   (shrunk to fit, never cut) and one Beats line; about 3 across on a sideways phone. The filter row (FORMATION / CONCEPT / FAVS / MINE) is on the sheet at ADVANCED too. */
function pcBig(i,cur,sug){const p=S.plays[i];if(!p)return'';
 return`<button class="btn alt pc pcb${cur===i?' on':''}${PC.sel===i?' sel':''}${sug?' pcsug':''}" data-p="${i}" data-g="1" aria-pressed="${PC.sel===i}">${sug?'<em class="pcsgt">SUGGESTED</em>':''}<canvas width="400" height="304" data-gb="${i}" aria-hidden="true"></canvas><b class="bkn1"><i class="nw">${hmEsc(p.name)}</i>${favHas(p.name)?' <i class="star on"></i>':''}</b><span class="bkds">${hmEsc(lvCas()?(sug?casSugWhy(p):casLine(p)):pdwShort(pcDs(p)))}</span></button>`}   /* v4.57: CASUAL's plain line (sy.js casLine) */
function pcBigPaint(root,fl){try{root.querySelectorAll('canvas[data-gb]').forEach(c=>{const p=S.plays[+c.dataset.gb];if(p)thumbBig(c,p,fl)})}catch(e){}}
function ofxSheet(cur){const lv=ofxLv();if(lv==='SIMPLE')return null;
 if(lv==='BASIC'){const cards=ofxCards(true);return`${ofxTipHtml()}<div class="ofgrid">${cards.map(c=>ofxCardHtml(c,cur,'call',PC.sel)).join('')}</div>`}
 const G2=ofxGroups(true).map(([h,L])=>[h,L.filter(i=>pfMatch(S.plays[i]))]).filter(([h,L])=>L.length);
 return`${ofxTipHtml()}${pfRows()}${G2.length?'':`<div class="sm pfn">${sc('NO PLAYS. TAP ALL.')}</div>`}${G2.map(([h,L])=>`<h4 class="ofh">${hmEsc(h)}${OFF_CONCEPTS.some(c=>c.k===h)?` <button type="button" class="dci ofi" data-ofi="${hmEsc(h)}" aria-label="${hmEsc(h)}: what it does"><i aria-hidden="true">i</i></button>`:''}</h4><div class="pgrid pcbig">${L.map(i=>pcBig(i,cur)).join('')}</div>`).join('')}`}
/* BASIC's SUGGESTED: the top cards by their strip play's score */
function ofxSug(cur){try{if(ofxLv()!=='BASIC'||window.__NOSUG||!G||G.dfo)return null;const cards=ofxCards(true),book=cards.map(c=>S.plays[ofxIdx(ofxCur(c))]).filter(Boolean);if(book.length<3)return null;
 let pick;if(PC.sugK&&PC.sugG===G){pick=PC.sugK.map(k=>cards.find(c=>c.k===k)).filter(Boolean)}else{const t=sugTop3(book);if(!t.length)return null;pick=t.map(x=>cards.find(c=>ofxCur(c)===x.p.name)).filter(Boolean);PC.sugK=pick.map(c=>c.k);PC.sugG=G}   /* v4.28: the SUGGESTED cards keep their order while the sheet is open */
 return`<div class="sm sugs">${sc(sugLine())}</div><h4 class="sugh">SUGGESTED</h4><div class="ofgrid ofsug">${pick.map(c=>ofxCardHtml(c,cur,'call',PC.sel,1)).join('')}</div>`}catch(e){return null}}
/* BOOK > OFFENSE at BASIC */
function ofxPaint(root){try{root.querySelectorAll('canvas[data-ofi-c]').forEach(cv=>{const p=S.plays[+cv.dataset.ofiC];if(p)thumb(cv,p,!!(G&&G.flip))})}catch(e){}}   /* v4.78: nothing draws a small card now; kept because pc.js (Gameplay) calls it */
/* the info sheet */
function ofxInfo(k,from){const c=OFF_CONCEPTS.find(x=>x.k===k);if(!c)return;try{dciClose()}catch(e){}
 const n=ofxCur(c),p=n?S.plays[ofxIdx(n)]:null;let ro='';try{if(p&&typeof readOrder==='function'){const r=readOrder(p);ro=r&&r.line?String(r.line):''}}catch(e){ro=''}
 const row=(a,b)=>b?`<h3>${sc(a)}</h3><p>${hmEsc(b)}</p>`:'';
 const e=document.createElement('div');e.id='dcip';e.className='dcip';e.setAttribute('role','dialog');e.setAttribute('aria-modal','true');e.setAttribute('aria-label',c.k+' info');
 e.innerHTML=`<div class="dcib"><h2>${hmEsc(c.k)}</h2><div class="dcit">${row('WHAT IT DOES',c.what)}${p&&ro?row('READ ORDER ('+p.name+')',ro):''}${row('WHEN TO CALL IT',c.when)}${row('BUILT TO BEAT',c.beat)}${c.best?row('WORKS BEST VS',c.best):''}${c.also?row('ALSO CALLED',c.also):''}</div><button type="button" class="btn dcic" data-dcic>CLOSE</button></div>`;
 e.addEventListener('click',x=>{if(x.target===e||(x.target.closest&&x.target.closest('[data-dcic]')))dciClose()});document.body.appendChild(e);document.addEventListener('keydown',dciKey,true);try{e.querySelector('[data-dcic]').focus({preventScroll:true})}catch(x){}}
document.addEventListener('click',e=>{try{const t=e.target;if(!t||!t.closest)return;
 const x=t.closest('[data-ofx]');if(x){e.preventDefault();e.stopPropagation();ofxSet(x.dataset.ofx);return}
 const s=t.closest('[data-ofs]');if(s){e.preventDefault();e.stopPropagation();const[k,n]=s.dataset.ofs.split('|');ofxPickSet(k,n);ofxRedraw();return}
 const i=t.closest('[data-ofi]');if(i){e.preventDefault();e.stopPropagation();pdwConcept(i.dataset.ofi,i);return}   /* v4.35: the play window (pdw.js) */}catch(x){}},true);
