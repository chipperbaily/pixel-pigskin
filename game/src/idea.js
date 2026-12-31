/* ---------- #860, #859 (the owner, Dec 30) THE IDEAS: GRIDIRON's ADVANCED playbook, one card per idea instead of one per play. Logic only, one object, IDEA; the screen is plc.js and pdw.js.
   Every play of the book stays; a play's other formations are behind the same card, on Y at the line (GPB.lineup) and on its info page. PIXEL, SIMPLE and BASIC don't use any of this (IDEA.on()).
     IDEA.on()              true = ADVANCED on GRIDIRON: use the cards below
     IDEA.cards(tab, inGame) -> [{k, w, tab, n, i, name, form, L, run}]   tab 'SHORT' | 'DEEP' | 'RUNS' ('' = all). k = the card's name, w = its line, i = the play a tap calls (its place in S.plays), name and form = that play and how it
                               lines up, n = how many formations the card has (1: don't show a number), L = all of them, [{i, name, form}], in Y's order. inGame: only what can be called now
     IDEA.of(name)          -> the idea a play belongs to, {k, w, tab, plays}, or null (a run, a red zone play, HAIL MARY, a play he drew)
     IDEA.vers(name)        -> the names Y steps through, in order (trnVers uses it)
     IDEA.cur(k)            -> the play a tap calls: the version he snapped last, else the first of the table that is in his book
     IDEA.list              the table below
     IDEA.use(name)         he used this one (by itself at every snap; also right when he picks a formation on the info page)
   The table: plays stand in Y's order, a play that is only a version of another one right behind it (SLUGGO, STUTTER GO); b = the one a tap calls first: the best of them on pack 75, level 5
   (594 throws a play against 11 defenses, thrown after .9, 1.5 and 2.1 s; yards less 45 a pick); where two are alike, the plain one the card is named after. Never a weak one there: BUNCH MESH, STUTTER GO. */
const IDEA=(()=>{const IDEAS=[
 {k:'SLANTS',tab:'SHORT',w:'Quick breaks inside.',b:'SPLIT SLANTS',plays:['SPLIT SLANTS','TIGHT RUBS','TIGHT L QUICKS','EMPTY TOSSER']},
 {k:'STICK',tab:'SHORT',w:'Sit in a zone, break from man.',b:'TRIPS STICK',plays:['STICK NOD','TRIPS STICK','EMPTY SPACING']},
 {k:'SMASH',tab:'SHORT',w:'A short route under a corner route.',b:'SMASH',plays:['SMASH','SPREAD SPOT','TRIPS SNAG']},
 {k:'CURL-FLAT',tab:'SHORT',w:'A flat route under the curls.',b:'COMEBACKS',plays:['COMEBACKS','CURL COMEBACK','SPLIT FLARE','WING FLAT']},
 {k:'MESH',tab:'SHORT',w:'Two crossers rub past each other.',b:'2TE MESH',plays:['2TE MESH','MESH','BUNCH MESH','STACKS MESH','DBL WING MESH','TE SHALLOW']},
 {k:'ROLLOUT',tab:'SHORT',w:'The QB leaves the pocket to throw.',b:'SPRINT OUT',plays:['SPRINT OUT','ROLL SMASH','BOOTLEG']},
 {k:'SCREEN',tab:'SHORT',w:'Throw it behind the rush.',b:'WIDE SWING',plays:['2TE RB SCREEN','WIDE SWING','BUNCH SCREEN','SPLIT SCREEN','BUBBLE SCREEN']},
 {k:'FLOOD',tab:'DEEP',w:'Three men, one side, three depths.',b:'TRIPS FLOOD',plays:['TRIPS FLOOD','BUNCH CORNER','FLOOD','SAIL']},
 {k:'LEVELS',tab:'DEEP',w:'Two depths across the middle.',b:'TWINS MILLS',plays:['EMPTY DIG','LEVELS','MAX LEVELS','SPREAD MILLS','TWINS MILLS','MAX POST DIG','DAGGER']},
 {k:'Y-CROSS',tab:'DEEP',w:'A deep crosser behind short routes.',b:'WING CROSS',plays:['Y-OVER','DEEP CROSS','TRIPS Y-CROSS','TIGHT CROSSERS','TIGHT L OVER','WING CROSS','BUNCH L HILO']},
 {k:'FOUR VERTS',tab:'DEEP',w:'Everyone goes deep.',b:'FOUR VERTS',plays:['SPLIT SEAMS','FOUR VERTS','HEAVY SEAMS','TIGHT VERTS','STACKS VERTS','TE SEAM']},
 {k:'POSTS',tab:'DEEP',w:'Deep routes that break to the middle.',b:'DBL WING DEEP',plays:['DOUBLE POST','2TE POSTS','DBL WING DEEP','WIDE CROSS','CORNER POST']},
 {k:'SHOT',tab:'DEEP',w:'One deep ball, the rest hold them.',b:'HEAVY SHOT',plays:['STACK SHOT','MAX SHOT','HEAVY SHOT','BUNCH L SHOT']},
 {k:'DOUBLE MOVE',tab:'DEEP',w:'Fake the short break, then go.',b:'SLUGGO',plays:['SLUGGO','STUTTER GO','OUT AND UP']},
 {k:'WHEEL',tab:'DEEP',w:'A back or a slot turns up the sideline.',b:'TRIPS WHEEL',plays:['TRIPS WHEEL','WHEEL']},
 {k:'SWITCHES',tab:'DEEP',w:'Two men swap lanes at the start.',b:'STACK SWITCH',plays:['STACK SWITCH','TWINS SWITCH']},
 {k:'PLAY-ACTION',tab:'DEEP',w:'Fake the run, throw behind them.',b:'PA POST',plays:['PA POST','PA SEAMS']}];
const K='pixelPigskin.idea',BY=new Map();for(const d of IDEAS)for(const n of d.plays)BY.set(n,d);
 const on=()=>{try{return pxNew()&&ofxLv()==='ADVANCED'}catch(e){return false}},of=n=>BY.get(n)||null,own=n=>ofxIdx(n);
 const seen=()=>{try{return JSON.parse(lsGet(K)||'{}')||{}}catch(e){return{}}};
 const call=(i,g)=>{const p=i>=0?S.plays[i]:null;return!!p&&!pxOut(p)&&(!g||sitOk(p)&&penCallOk(p))};
 /* the play a tap calls, of those that may be called (L = names) */
 const pick=(d,L)=>{const u=seen()[d.k];return L.includes(u)?u:L.includes(d.b)?d.b:L.find(n=>!SUG_VER.has(n))||L[0]};
 const names=(d,g)=>d.plays.filter(n=>call(own(n),g));
 const cur=k=>{const d=IDEAS.find(x=>x.k===k),L=d?names(d):[];return L.length?pick(d,L):null};
 const item=n=>({i:own(n),name:n,form:ofxFull(ofxForm(n))});
 function cards(tab,g){const out=[];if(!S||!S.plays)return out;
  for(const d of IDEAS){if(tab&&d.tab!==tab)continue;const L=names(d,g);if(!L.length)continue;const c=item(pick(d,L));out.push({k:d.k,w:d.w,tab:d.tab,n:L.length,...c,L:L.map(item)})}
  /* every run has its own card; COUNTER, TRAP, SPLIT ZONE and the tricks come from penRuns / penTricks, as today */
  if(!tab||tab==='RUNS')S.plays.forEach((p,i)=>{if(p&&p.run&&call(i,g)&&!(pbMine(p)))out.push({k:p.name,w:'',tab:'RUNS',n:1,...item(p.name),i,L:[{...item(p.name),i}],run:1})});
  return out}
 const vers=n=>{const d=of(n);return d?names(d):[]};
 function use(n){const d=of(n);if(!d)return;const o=seen();if(o[d.k]===n)return;o[d.k]=n;lsSet(K,JSON.stringify(o))}
 return{on,of,cards,vers,cur,use,list:IDEAS}})();
{const s0=snap;snap=function(){try{if(G&&G.mode==='presnap'&&G.poss==='me'&&!G.trn&&IDEA.on()&&!PEN.trk){const p=callPlay();if(p)IDEA.use(p.name)}}catch(e){quiet('idea:snap',e)}return s0.apply(this,arguments)}}
