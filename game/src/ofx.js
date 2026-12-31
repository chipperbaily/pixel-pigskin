/* ---------- v4.17 OFFENSE PLAYBOOK BY CONCEPT (bulletin #64, prompt claude/pixel-pigskin-prompt-offense-concepts.md). src/ofx.js. Screens only: plays, calls and
   the sim are unchanged; a concept card always calls a real library play by name.
   SETTING: S.ofx 'SIMPLE' | 'BASIC' | 'ADVANCED' (SETTINGS > GAME > OFFENSE PLAYBOOK, under DEFENSE PLAYBOOK; the same switch on BOOK > OFFENSE and CALL A PLAY).
     Not set yet: the play style decides (CASUAL > SIMPLE, STANDARD > BASIC, COACH > ADVANCED).
   SIMPLE = the v4.07 views, unchanged. BASIC = 16 concept cards (+ QB SNEAK in short yardage), each with a formation strip of up to 4 library plays (default first;
     the choice per concept is kept on the phone, pixelPigskin.ofxs). ADVANCED = every play under the concept headings, then SITUATIONAL, OTHER and MY PLAYS.
   INFO (i, pdw.js): the card's play line, WHAT IT DOES, READ ORDER, WHEN TO CALL IT, WORKS BEST VS (the card's play's own playBeats, v5.04 #200), ALSO CALLED.
   OFF_CONCEPTS is the one table (Bots tune it there). ---------- */
const OFF_CONCEPTS=[
 {k:'RED ZONE',tag:'QUICK',sit:'rz',plays:['BACK LINE','STACK SPLIT','BACK SHOULDER','TE POP','SWITCH','RUB SLANT','BACK ANGLE','DOUBLE CROSS'],strip:['STACK SPLIT','RUB SLANT','BACK LINE','TE POP'],also:'',what:'Plays drawn for the short field: men at different depths, rubs, quick turns.',when:'inside the 10'},   /* #706: on the call sheet only inside the 10 (rzNow, pc.js) */
 {k:'SLANTS',tag:'QUICK',plays:['SPLIT SLANTS','TIGHT L QUICKS','EMPTY TOSSER','TIGHT RUBS'],strip:['SPLIT SLANTS','TIGHT RUBS','EMPTY TOSSER'],also:'QUICK GAME',what:'Quick inside breaks; the ball is out fast.',when:'vs blitz, 3rd and short, red zone'},
 {k:'STICK',tag:'QUICK',plays:['STICK NOD','TRIPS STICK','EMPTY SPACING'],strip:['STICK NOD','EMPTY SPACING','TRIPS STICK'],also:'SPACING',what:'The slot plants at 5 and reads: sit in zone, break away from man.',when:'3rd and medium, vs soft cushions'},
 {k:'SMASH',tag:'MIDDLE',plays:['SMASH','SPREAD SPOT','TRIPS SNAG','ROLL SMASH'],strip:['SMASH','SPREAD SPOT','TRIPS SNAG'],also:'HI-LO CORNER',what:'A short hitch under a corner route; the corner defender has to pick one.',when:'vs two deep safeties'},
 {k:'FLOOD',tag:'SIDELINE',plays:['TRIPS FLOOD','FLOOD','SAIL','BUNCH CORNER','SPRINT OUT'],strip:['TRIPS FLOOD','FLOOD','BUNCH CORNER'],also:'3-LEVEL',what:'Three receivers at three depths to one side.',when:'vs one deep safety'},
 {k:'CURL-FLAT',tag:'MIDDLE',plays:['COMEBACKS','CURL COMEBACK','SPLIT FLARE'],strip:['COMEBACKS','SPLIT FLARE'],also:'HOOK-FLAT',what:'Curls or comebacks with a flat route under them.',when:'2nd and medium, vs zone'},
 {k:'MESH',tag:'QUICK',plays:['2TE MESH','MESH','BUNCH MESH','STACKS MESH','DBL WING MESH','TE SHALLOW'],strip:['2TE MESH','STACKS MESH','TE SHALLOW','BUNCH MESH'],also:'DRIVE',what:'Two shallow crossers rub past each other.',when:'vs man and blitz'},
 {k:'LEVELS',tag:'MIDDLE',plays:['EMPTY DIG','LEVELS','MAX LEVELS','SPREAD MILLS','TWINS MILLS','MAX POST DIG','DAGGER'],strip:['EMPTY DIG','SPREAD MILLS','TWINS MILLS','DAGGER'],also:'DIG',what:'In-breaking routes at two depths across the middle.',when:'vs Cover 4, open middle'},
 {k:'Y-CROSS',tag:'MIDDLE',plays:['Y-OVER','DEEP CROSS','TRIPS Y-CROSS','TIGHT CROSSERS','TIGHT L OVER','WING CROSS','BUNCH L HILO'],strip:['Y-OVER','TIGHT CROSSERS','TRIPS Y-CROSS','BUNCH L HILO'],also:'961',what:'A deep crosser behind short routes.',when:'vs Cover 2 / under'},
 {k:'FOUR VERTS',tag:'DEEP',plays:['SPLIT SEAMS','FOUR VERTS','HEAVY SEAMS','TIGHT VERTS','STACKS VERTS'],strip:['SPLIT SEAMS','FOUR VERTS','TIGHT VERTS','HEAVY SEAMS'],also:'989 / ALL GO',what:'Everyone goes deep; find the open seam.',when:'2nd and long, vs one high safety'},
 {k:'SHOT',tag:'DEEP',plays:['SLUGGO','STUTTER GO','OUT AND UP','DBL WING DEEP','DOUBLE POST','2TE POSTS','STACK SHOT','HEAVY SHOT','CORNER POST','MAX SHOT','BUNCH L SHOT','TRIPS WHEEL','WIDE CROSS'],strip:['DBL WING DEEP','STACK SHOT','2TE POSTS','MAX SHOT'],also:'POST-CORNER',what:'Deep posts and corners for a big play.',when:'after the defense creeps up'},
 {k:'SCREEN',tag:'SCREEN',plays:['2TE RB SCREEN','BUBBLE SCREEN','BUNCH SCREEN','SPLIT SCREEN','WIDE SWING'],strip:['2TE RB SCREEN','WIDE SWING','BUNCH SCREEN','SPLIT SCREEN'],also:'',what:'Let the rush come, throw behind it with blockers.',when:'vs blitz, long yardage'},
 {k:'PLAY-ACTION',tag:'DEEP',plays:['PA POST','PA SEAMS','BOOTLEG'],strip:['PA POST','PA SEAMS'],also:'PA',what:'Fake the run, throw behind the defenders who bite.',when:'after runs work, vs loaded boxes'},
 {k:'INSIDE RUN',tag:'RUN',plays:['DIVE','POWER','INSIDE ZONE'],strip:['DIVE','POWER','INSIDE ZONE'],also:'',what:'Hit it between the tackles.',when:'short yardage, vs light boxes'},
 {k:'OUTSIDE RUN',tag:'RUN',plays:['TOSS','JET SWEEP','STRETCH'],strip:['TOSS','JET SWEEP','STRETCH'],also:'',what:'Get to the edge.',when:'vs a crowded middle'},
 {k:'OPTION',tag:'RUN',plays:['READ OPTION'],strip:['READ OPTION'],also:'ZONE READ',what:'The QB reads an end: keep it or hand it off.',when:'vs ends who crash'},
 {k:'DRAW',tag:'RUN',plays:['DRAW'],strip:['DRAW'],also:'',what:'Show pass, then hand off behind the rush.',when:'vs heavy rush, Drop 8'},
 {k:'SITUATIONAL',tag:'RUN',sit:true,plays:['QB SNEAK'],strip:['QB SNEAK'],also:'',what:'The QB pushes behind the center for a yard.',when:'3rd/4th and inches, goal line'},
 {k:'HAIL MARY',tag:'DEEP',sit:'end',plays:['HAIL MARY'],strip:['HAIL MARY'],also:'',what:'Everyone runs deep; throw it up and hope.',when:'the last play of a half'}];   /* v4.19 (#69): the new plays; HAIL MARY shows on the call sheet only in the last 0:10 of a half (sitEndNow, pc.js) */
const OFX_FORMS=['DBL WING','SPLIT','TIGHT','EMPTY','TRIPS','BUNCH','2TE','STACKS','STACK','WIDE','MAX','TWINS','SPREAD','HEAVY','WING'];
const OFX_K='pixelPigskin.ofxs',OFX_LV=['SIMPLE','BASIC','ADVANCED'];
function ofxLv(){try{if(!styShows('bookLevels'))return'SIMPLE';   /* v4.57 (#135): CASUAL sees only SIMPLE, everywhere */
 if(S&&OFX_LV.includes(S.ofx))return S.ofx;const lv=ofxPick()._lv;if(OFX_LV.includes(lv))return lv;const st=typeof styCur==='function'?styCur():'standard';return st==='casual'?'SIMPLE':st==='coach'?'ADVANCED':'BASIC'}catch(e){return'SIMPLE'}}
function ofxSet(v){if(!OFX_LV.includes(v))return;ofxPickSet('_lv',v);if(!S)return;S.ofx=v;   /* v6.67 (#892, 8): picked in the TRAINING ROOM's book it counted nowhere else: the last pick on this phone is what a new game or league starts with */try{save()}catch(e){quiet('ofx:ofxSet',e)}ofxRedraw()}
const ofxForm=n=>{const s=String(n||'').toUpperCase();for(const f of OFX_FORMS)if(s.startsWith(f+' '))return f==='STACKS'?'STACK':f;return'BASE'};
function ofxPick(){try{return JSON.parse(lsGet(OFX_K)||'{}')||{}}catch(e){return{}}}
function ofxPickSet(k,n){const o=ofxPick();o[k]=n;lsSet(OFX_K,JSON.stringify(o))}
const OFX_FULL={'DBL WING':'DOUBLE WING'},ofxFull=f=>OFX_FULL[f]||String(f);
const ofxIdx=n=>S&&S.plays?S.plays.findIndex(p=>p&&p.name===n):-1;
const ofxHas=n=>{const i=ofxIdx(n);return i>=0&&!pxOut(S.plays[i])};   /* #833: in his book, and on this engine */
/* the strip plays the player still has, and the card's current play */
const ofxStrip=c=>[...new Set(c.strip.map(pxTwin).filter(n=>c.plays.includes(n)&&ofxHas(n)))];   /* #839: the twin stands in, if it is a play of this card */
function ofxCur(c){const st=ofxStrip(c);if(!st.length){const any=c.plays.find(ofxHas);return any||null}const p=pxTwin(ofxPick()[c.k]);return st.includes(p)?p:st[0]}
const ofxShort=()=>{try{if(!G)return false;const tg=G.fd>=100?100-G.los:G.fd-G.los;return(G.down>=3&&tg<=2)||100-G.los<=3}catch(e){return false}};
/* the BASIC cards: concepts with a play in the book; SITUATIONAL only in short yardage (or with no game: the book shows it) */
const ofxCards=inGame=>OFF_CONCEPTS.filter(c=>ofxCur(c)&&(!inGame||(c.sit?c.sit==='end'?sitEndNow():c.sit==='rz'?rzNow():ofxShort():sitOk(S.plays[ofxIdx(ofxCur(c))]))));
/* ADVANCED: the book in concept order, then OTHER (library plays not in the table) and MY PLAYS (designed or edited copies) */
function ofxGroups(inGame){const used=new Set(),out=[];   /* inGame: the call sheet hides HAIL MARY outside the last 0:10 */
 for(const c of OFF_CONCEPTS){const L=c.plays.filter(ofxHas).map(ofxIdx);L.forEach(i=>used.add(i));if(inGame){const L2=L.filter(i=>sitOk(S.plays[i]));L.length=0;L.push(...L2)}L.forEach(i=>used.add(i));if(L.length)out.push([c.k,L])}
 const lib=new Set(NFLC.map(p=>p.name)),oth=[],mine=[];S.plays.forEach((p,i)=>{if(used.has(i)||!p||pxOut(p))return;(lib.has(p.name)&&!(typeof pbMine==='function'&&pbMine(p))?oth:mine).push(i)});
 if(oth.length)out.push(['OTHER',oth]);if(mine.length)out.push(['MY PLAYS',mine]);return out}
function ofxRow(){const lv=ofxLv();return stRow('ofxw','OFFENSE PLAYBOOK',OFX_LV.map(v=>`<button class="btn xs ${lv===v?'sel':'alt'}" data-ofx="${v}" aria-pressed="${lv===v}">${v}</button>`).join(''),'Simple: the starter plays. Basic: one card for each kind of play, most with a few formations. Advanced: every play, grouped by concept, with the designer.')}
function ofxRedraw(){try{document.querySelectorAll('[data-ofx]').forEach(b=>{const v=b.dataset.ofx===ofxLv();b.classList.toggle('sel',v);b.classList.toggle('alt',!v);b.setAttribute('aria-pressed',v?'true':'false')})}catch(e){quiet('ofx:ofxRedraw',e)}
 try{if(PC.on)PLC.paint()}catch(e){quiet('ofx:ofxRedraw',e)}try{if(UI.scr==='book')boDraw()}catch(e){quiet('ofx:ofxRedraw',e)}}
document.addEventListener('click',e=>{try{const t=e.target;if(!t||!t.closest)return;
 const x=t.closest('[data-ofx]');if(x){e.preventDefault();e.stopPropagation();ofxSet(x.dataset.ofx);return}
}catch(x){quiet('ofx:on click',x)}},true);
