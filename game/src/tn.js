/* ----- v3.88 THE COMPUTER READS YOUR TENDENCIES (owner, Dec 11; claude/pixel-pigskin-prompt-tendency-reading.md). Logic only: no drawing, no page, no storage.
   A per-game book of what the player calls, by situation. Kept on G only (G.tnO = my offense calls, G.tnD = my defense calls in DEFENSE ONLY); a new game starts it empty.
   SITUATIONS: 1st & 10 ('1'), 2nd & short 1-4 ('2s'), 2nd & long 7+ ('2l'), 3rd/4th & short 1-3 ('3s'), 3rd/4th & long 7+ ('3l'), red zone inside the 20 ('rz'),
   two-minute = the last 2:00 of a half ('2m'). One snap can be in two (red zone and 3rd & long): it is logged in both.
   EACH SITUATION: w[type] = weights (every new snap there multiplies the old ones by TN.fade and adds 1), last = the last 3 types. Break a habit and the read fades within 3 or 4 snaps.
   OFFENSE TYPES (the counter chart's rows): SHORT (quick game and sideline outs), MIDDLE, LONG, SCREEN, RUN; plus MAX (a max-protect pass), kept apart.
   DEFENSE FEATURES (DEFENSE ONLY): BLITZ (5+ rushers), TWO (two-high), MAN, ZONE, PREVENT.
   A READ: weight 3+ and one type 55%+; at the top two levels also 2 of the last 3 in the situation. ----- */
const TN={fade:.8,minW:3,share:.55,samp:60};
const TN_NAMES={'1':'1ST & 10','2s':'2ND & SHORT','2l':'2ND & LONG','3s':'3RD DOWN AND SHORT','3l':'3RD & LONG',rz:'THE RED ZONE','2m':'THE TWO-MINUTE DRILL'};
/* the situations of a snap. s = {down, togo, los, hr} (hr = seconds left in the half) */
function tnSits(s){const o=[],d=s.down|0,t=s.togo;
 if(d===1&&t>=10)o.push('1');else if(d===2&&t<=4)o.push('2s');else if(d===2&&t>=7)o.push('2l');else if(d>=3&&t<=3)o.push('3s');else if(d>=3&&t>=7)o.push('3l');
 if(s.los>=80)o.push('rz');if(s.hr!=null&&s.hr<=(s.qLen||90)*2/3)o.push('2m');   /* v4.42 (#101): the two-minute drill = the last 2/3 of a quarter */return o}
/* the offense type of a play: kind = 'run' or playType's word (QUICK, MIDDLE, DEEP, SIDELINE, SCREEN, RUN) */
const tnOffType=(kind)=>kind==='run'||kind==='RUN'?'RUN':kind==='DEEP'?'LONG':kind==='MIDDLE'?'MIDDLE':kind==='SCREEN'?'SCREEN':'SHORT';
/* log one snap: book (G.tnO or G.tnD), sits, the types it counts as (an offense snap is one type, a defense call several features) */
const tnFade=()=>{try{return TN.fade-RKB.fade*rkB()}catch(e){return TN.fade}},tnMinW=()=>{try{return TN.minW-RKB.minW*rkB()}catch(e){return TN.minW}};   /* v5.18 (#265): the ranked bot reads faster */
function tnLog(book,sits,types){const fd=tnFade();for(const k of sits){const e=book[k]||(book[k]={w:{},last:[],n:0,tw:0});for(const t in e.w)e.w[t]*=fd;e.tw=(e.tw||0)*fd+1;for(const t of types)e.w[t]=(e.w[t]||0)+1;e.n++;e.last.push(types[0]);if(e.last.length>3)e.last.shift()}}
/* the read in one situation: {type, share, w} or null. strong = the top two levels (2 of the last 3 also counts) */
function tnReadSit(e,strong,types){if(!e)return null;const W=e.tw||types.reduce((a,t)=>a+(e.w[t]||0),0);let best=null;   /* W = the snaps' total weight (a defense call has several features) */
 for(const t of types){const v=e.w[t]||0,sh=W?v/W:0;if(W>=tnMinW()&&sh>=TN.share&&(!best||sh>best.share))best={type:t,share:sh,w:W}}
 if(!best&&strong&&e.last.length>=3){const c={};for(const t of e.last)c[t]=(c[t]||0)+1;for(const t in c)if(c[t]>=2&&types.includes(t)){best={type:t,share:c[t]/3,w:W,l3:1};break}}
 return best}
const TN_OFF=['SHORT','MIDDLE','LONG','SCREEN','RUN'];
/* v4.00 PLAY-LEVEL COUNTERS (bulletin #34; claude/pixel-pigskin-prompt-play-counters.md). The tables come from the Bots chat's play matrix
   (claude/pixel-pigskin-play-matrix.md, people-calibrated bot, about 480 dropbacks a cell); Bots regenerates them when plays or defenses change.
   PLAY_HURTS = the 2 defenses each shipped pass play gains the most against (the coach's note and his TRY line only; no defense is called from it). PLAY_COUNTER is out (#893). */
/* v4.71 (Bots #166): SMASH, SPREAD SPOT, TRIPS SNAG, EMPTY SPACING re-measured (16 defenses x 300 games; tite / six not in the 16, dropped for these four) */
/* #706: the red zone plays, measured inside the 10 only (from the 8, 5 and 3, level 5: 300 snaps a defense on PIXEL, 150 on GRIDIRON) */
const tnGr=()=>{try{return typeof pxNew==='function'&&pxNew()}catch(e){return false}};
/* #870, #893 (Dec 30): THERE IS NO LIST OF ANSWERS, on neither engine. A play called again and again is answered by its KIND (tnCounterDef: every call that is good against that kind), so a new or changed play needs no line and no measuring.
   PLAY_COUNTER (78 plays, 3 defenses each) is out: whole games with it, by kind and with no play read at all came out the same, on PIXEL and on GRIDIRON (claude/pixel-pigskin-levels-893.md). */
const tnHasC=nm=>!!tnPlType(nm);
const tnPlType=nm=>{const p=(S&&S.plays||[]).find(q=>q&&q.name===nm)||NFLC.find(q=>q.name===nm);return p&&!p.run&&p.sit!=='end'?tnOffType(playType(p)):null};
const tnPlTest=nm=>tnCounterDef(tnPlType(nm));   /* the test on a scheme, or null */
const tnPlFirst=nm=>{const t=tnPlTest(nm),d=t&&DEF_BASIC.find(s=>{const{R,M}=defRMZ(s);return t(s.fam||DC_FAM[s.id],s.hi|0,R,M)});return d?d.id:'c2'};
const PLAY_HURTS={"2TE MESH":["six","b1"],"2TE POSTS":["c2","t2"],"2TE RB SCREEN":["c0","b1"],"BUBBLE SCREEN":["c0","c1"],"BUNCH CORNER":["b1","six"],"BUNCH L HILO":["c0","six"],"BUNCH L SHOT":["c3","six"],"BUNCH MESH":["c1","six"],"BUNCH SCREEN":["b1","c1"],"COMEBACKS":["under","c3"],"CORNER POST":["c1","t2"],"CURL COMEBACK":["six","b1"],"DAGGER":["c0","six"],"DBL WING DEEP":["c4","c3"],"DBL WING MESH":["under","c0"],"DEEP CROSS":["six","c3"],"DOUBLE POST":["tite","under"],"EMPTY DIG":["six","c1"],"EMPTY SPACING":["c0","c1"],"EMPTY TOSSER":["six","c0"],"FLOOD":["under","t2"],"FOUR VERTS":["tite","c3"],"HEAVY SEAMS":["c1","b1"],"HEAVY SHOT":["under","tite"],"LEVELS":["c1","six"],"MAX LEVELS":["c0","b1"],"MAX POST DIG":["six","c0"],"MAX SHOT":["c2","t2"],"MESH":["under","c0"],"SAIL":["under","c0"],"SMASH":["c1","c2m"],"SPLIT FLARE":["c4","c3"],"SPLIT SCREEN":["b1","c0"],"SPLIT SEAMS":["t2","c2"],"SPLIT SLANTS":["c2","t2"],"SPREAD MILLS":["b1","c0"],"SPREAD SPOT":["b1","c1"],"STACK SHOT":["six","c1"],"STACK SWITCH":["under","tite"],"STACKS MESH":["b1","c1"],"STACKS VERTS":["c4","c0"],"STICK NOD":["c1","b1"],"TE SEAM":["c3","c0"],"TE SHALLOW":["c0","b1"],"TIGHT CROSSERS":["c0","six"],"TIGHT L OVER":["c0","six"],"TIGHT L QUICKS":["2mrat","c0"],"TIGHT RUBS":["c1","c0"],"TIGHT VERTS":["b1","c2"],"TRIPS FLOOD":["c0","t2"],"TRIPS SNAG":["fz","c3"],"TRIPS STICK":["six","c3"],"TRIPS WHEEL":["under","c3"],"TRIPS Y-CROSS":["under","t2"],"TWINS MILLS":["c0","drop8"],"TWINS SWITCH":["under","c0"],"WHEEL":["drop8","c0"],"WIDE CROSS":["drop8","c0"],"WIDE SWING":["c2","c4"],"WING CROSS":["t2","c2"],"WING FLAT":["c0","c2"],"Y-OVER":["t2","drop8"]};
const TN_P={share:.35,min:4};
/* log the play's name beside the type (e.p = calls by name in the situation, e.pn = the calls counted; saved with the book) */
function tnLogP(book,sits,name){if(!name)return;for(const k of sits){const e=book[k];if(!e)continue;const p=e.p||(e.p={});p[name]=(p[name]||0)+1;e.pn=(e.pn||0)+1}}
/* the play read for the coming snap: {play, share, n, sit} — a shipped pass play at 35%+ of my calls in a situation with 4+ calls — or null */
function tnReadPlay(book,sits){let b=null;for(const k of sits){const e=book&&book[k];if(!e||!e.p||(e.pn|0)<TN_P.min)continue;
 for(const nm in e.p){if(!tnHasC(nm))continue;const sh=e.p[nm]/e.pn;if(sh>=TN_P.share&&(!b||sh>b.share))b={play:nm,share:sh,n:e.pn,sit:k}}}return b}
/* the strongest read among the situations of the coming snap */
function tnRead(book,sits,strong,types){let b=null;for(const k of sits){const r=tnReadSit(book&&book[k],strong,types||TN_OFF);if(r&&(!b||r.share>b.share))b=Object.assign({sit:k},r)}return b}
/* how hard the computer reads, by level: 0 = not at all (levels 1 and 2: the old last-8 lean only), 1 = mild (3 to 8), 2 = strong (9 and 10) */
const tnLevel=lv=>lv<=2?0:lv>=9?2:1;
/* the share of the picks the counter may get: mild .40, strong .50 (never more than about half) */
const TN_CAP=[0,.40,.50];
/* the counter to an offense type, as a test on a defense scheme: (fam, hi, R, M) -> true. From the counter chart (claude/pixel-pigskin-counter-chart.md, the + cells):
   SHORT -> man (pressure LOSES to the quick game in the chart, so it is not the counter), MIDDLE -> pressure, LONG -> two-high and drop-8, SCREEN -> two-high zone,
   RUN -> one-high zone and the bear fronts. */
/* v3.96: THE COUNTER TABLE, in one place (bulletin #24). pickDef (df.js), DEFENSE ONLY's swap (dfo.js) and the coach's note (cn.js) all read it, so a re-measured chart
   changes only this table. v3.99 (bulletin #33): the counters the Bots chat measured with the people-calibrated bot on v3.96 (claude/pixel-pigskin-bot-calibration.md):
   SHORT -> drop-8 (fewer than 4 rushers, R<0), MIDDLE and LONG -> man without extra rushers, SCREEN -> zone without extra rushers, RUN unchanged (v3.88 values before).
   def[offense type] = the test on a defense scheme (fam, hi, R, M) that beats that type; fam[offense type] = that counter as one defense feature, for words;
   off[defense feature] = the offense type that beats that feature; DW / OW = the words. */
const TN_COUNTER={
 def:{SHORT:(f,hi,R)=>R<0,MIDDLE:(f,hi,R,M)=>f==='M'&&R<=0,LONG:(f,hi,R,M)=>f==='M'&&R<=0,SCREEN:(f,hi,R)=>f==='Z'&&R<=0,RUN:(f,hi,R)=>f==='B'||(f==='Z'&&hi<2)},
 fam:{SHORT:'ZONE',MIDDLE:'MAN',LONG:'MAN',SCREEN:'ZONE',RUN:'ZONE'},
 off:{MAN:'SHORT',ZONE:'LONG',TWO:'MIDDLE',BLITZ:'SCREEN',PREVENT:'SHORT'},
 DW:{BLITZ:'the blitz',TWO:'a two-deep shell',MAN:'man coverage',ZONE:'zone',PREVENT:'prevent'},
 OW:{SHORT:'quick throws',MIDDLE:'throws over the middle',LONG:'deep shots',SCREEN:'screens',RUN:'runs',MAX:'max-protect passes'}};
/* #870, #874 (Dec 30) PIXEL'S OWN ANSWERS TO A HABIT, measured after the receivers run through the ball and man holds again (level 5, 1st and 2nd down, about 660 games, a throw's worth: yards, a pick -20):
     quick throws     COVER 1 4.2, 2-MAN 3.3, drop-8 4.6, two deep in zone 4.5, one deep in zone 5.7   -> man, no extra rushers
     over the middle  COVER 1 4.2, 2-MAN 3.6, drop-8 3.9, two deep in zone 4.7, one deep in zone 6.1   -> man, no extra rushers
     deep             COVER 1 5.0, 2-MAN 4.1, drop-8 3.4, two deep in zone 4.7, one deep in zone 5.1   -> two deep in zone (2-MAN stays the answer to the other two; together they are 40% of all calls already, so a habit would change nothing)
   SCREEN and RUN as in TN_COUNTER. off = what the coach's words name against a coverage (cn.js only). GRIDIRON keeps TN_COUNTER: measured there, 2-MAN is the best answer to deep plays. */
const TN_MAN=(f,hi,R)=>f==='M'&&R<=0,TN_TWO=(f,hi,R)=>f==='Z'&&hi>=2&&R<=0;
const TN_COUNTER_PX=Object.assign({},TN_COUNTER,{def:Object.assign({},TN_COUNTER.def,{SHORT:TN_MAN,MIDDLE:TN_MAN,LONG:TN_TWO}),fam:Object.assign({},TN_COUNTER.fam,{SHORT:'MAN',MIDDLE:'MAN',LONG:'TWO'}),off:Object.assign({},TN_COUNTER.off,{MAN:'LONG',ZONE:'MIDDLE',TWO:'MIDDLE'})});
const tnC=()=>tnGr()?TN_COUNTER:TN_COUNTER_PX;
function tnCounterDef(type){return tnC().def[type]||null}
/* the chance to call the counter outright so that the counter family ends near the cap: base = its share without the read */
const tnQ=(cap,base)=>base>=cap?0:clamp((cap-base)/(1-base),0,1);
/* the defense features of a scheme for the book: f = family, hi = two-high, R = rushers past 4, M = man defenders */
function tnDefTypes(f,hi,R,M){const o=[];if(R>0)o.push('BLITZ');if(f==='V')o.push('PREVENT');if(hi>=2)o.push('TWO');if(M>=3&&R>=0)o.push('MAN');else o.push('ZONE');return o}
const TN_DEF=['BLITZ','TWO','MAN','ZONE','PREVENT'];
/* the play type the computer's offense leans to against a defense read: man -> LONG, zone or two-high -> SHORT, a heavy blitz -> MAX (max protect), prevent -> SHORT */
const tnCounterOff=t=>TN_COUNTER.off[t]||null;   /* v3.96: from TN_COUNTER */
/* the halftime line: a strong read in the player's book (weight 4+ and 60%+), or null. off = my offense book, def = my defense book (DEFENSE ONLY) */
const TN_WORD={SHORT:'SHORT',MIDDLE:'OVER THE MIDDLE',LONG:'DEEP',SCREEN:'SCREENS',RUN:'THE RUN'},TN_DWORD={BLITZ:'YOUR BLITZ',TWO:'YOUR TWO-DEEP SHELL',MAN:'YOUR MAN COVERAGE',ZONE:'YOUR ZONE',PREVENT:'YOUR PREVENT'};
function tnHalfLine(off,def,lvl){if(!lvl)return null;let best=null;
 const look=(book,types,side)=>{for(const k in book||{}){const e=book[k],W=e.tw||types.reduce((a,t)=>a+(e.w[t]||0),0);if(e.n<4||!W)continue;for(const t of types){const sh=(e.w[t]||0)/W;if(sh>=.6&&(!best||sh>best.sh))best={k,t,sh,n:e.n,side,c:Math.round(sh*e.n)}}}};
 look(off,TN_OFF,'o');look(def,TN_DEF,'d');if(!best)return null;
 const where=best.k==='1'?'ON 1ST DOWN':best.k==='2s'||best.k==='2l'?'ON '+TN_NAMES[best.k]:best.k==='3s'||best.k==='3l'?'ON '+TN_NAMES[best.k]:'IN '+TN_NAMES[best.k];
 return best.side==='o'?"THEY'RE READING YOU: "+TN_WORD[best.t]+' '+where+' '+Math.min(best.c,best.n)+' OF '+best.n+'.':'THEY SEE '+TN_DWORD[best.t]+' '+where+'.'}
