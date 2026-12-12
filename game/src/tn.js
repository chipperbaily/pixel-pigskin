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
 if(s.los>=80)o.push('rz');if(s.hr!=null&&s.hr<=120)o.push('2m');return o}
/* the offense type of a play: kind = 'run' or playType's word (QUICK, MIDDLE, DEEP, SIDELINE, SCREEN, RUN) */
const tnOffType=(kind)=>kind==='run'||kind==='RUN'?'RUN':kind==='DEEP'?'LONG':kind==='MIDDLE'?'MIDDLE':kind==='SCREEN'?'SCREEN':'SHORT';
/* log one snap: book (G.tnO or G.tnD), sits, the types it counts as (an offense snap is one type, a defense call several features) */
function tnLog(book,sits,types){for(const k of sits){const e=book[k]||(book[k]={w:{},last:[],n:0,tw:0});for(const t in e.w)e.w[t]*=TN.fade;e.tw=(e.tw||0)*TN.fade+1;for(const t of types)e.w[t]=(e.w[t]||0)+1;e.n++;e.last.push(types[0]);if(e.last.length>3)e.last.shift()}}
/* the read in one situation: {type, share, w} or null. strong = the top two levels (2 of the last 3 also counts) */
function tnReadSit(e,strong,types){if(!e)return null;const W=e.tw||types.reduce((a,t)=>a+(e.w[t]||0),0);let best=null;   /* W = the snaps' total weight (a defense call has several features) */
 for(const t of types){const v=e.w[t]||0,sh=W?v/W:0;if(W>=TN.minW&&sh>=TN.share&&(!best||sh>best.share))best={type:t,share:sh,w:W}}
 if(!best&&strong&&e.last.length>=3){const c={};for(const t of e.last)c[t]=(c[t]||0)+1;for(const t in c)if(c[t]>=2&&types.includes(t)){best={type:t,share:c[t]/3,w:W,l3:1};break}}
 return best}
const TN_OFF=['SHORT','MIDDLE','LONG','SCREEN','RUN'];
/* the strongest read among the situations of the coming snap */
function tnRead(book,sits,strong,types){let b=null;for(const k of sits){const r=tnReadSit(book&&book[k],strong,types||TN_OFF);if(r&&(!b||r.share>b.share))b=Object.assign({sit:k},r)}return b}
/* how hard the computer reads, by level: 0 = not at all (levels 1 and 2: the old last-8 lean only), 1 = mild (3 to 8), 2 = strong (9 and 10) */
const tnLevel=lv=>lv<=2?0:lv>=9?2:1;
/* the share of the picks the counter may get: mild .40, strong .50 (never more than about half) */
const TN_CAP=[0,.40,.50];
/* the counter to an offense type, as a test on a defense scheme: (fam, hi, R, M) -> true. From the counter chart (claude/pixel-pigskin-counter-chart.md, the + cells):
   SHORT -> man (pressure LOSES to the quick game in the chart, so it is not the counter), MIDDLE -> pressure, LONG -> two-high and drop-8, SCREEN -> two-high zone,
   RUN -> one-high zone and the bear fronts. */
function tnCounterDef(type){return({SHORT:(f,hi,R,M)=>f==='M'&&R<=0,MIDDLE:(f,hi,R)=>R>0,LONG:(f,hi,R)=>hi>=2||R<0,SCREEN:(f,hi,R)=>hi>=2&&R<=0,RUN:(f,hi,R)=>f==='B'||(f==='Z'&&hi<2)})[type]||null}
/* the chance to call the counter outright so that the counter family ends near the cap: base = its share without the read */
const tnQ=(cap,base)=>base>=cap?0:clamp((cap-base)/(1-base),0,1);
/* the defense features of a scheme for the book: f = family, hi = two-high, R = rushers past 4, M = man defenders */
function tnDefTypes(f,hi,R,M){const o=[];if(R>0)o.push('BLITZ');if(f==='V')o.push('PREVENT');if(hi>=2)o.push('TWO');if(M>=3&&R>=0)o.push('MAN');else o.push('ZONE');return o}
const TN_DEF=['BLITZ','TWO','MAN','ZONE','PREVENT'];
/* the play type the computer's offense leans to against a defense read: man -> LONG, zone or two-high -> SHORT, a heavy blitz -> MAX (max protect), prevent -> SHORT */
const tnCounterOff=t=>({MAN:'LONG',ZONE:'SHORT',TWO:'SHORT',BLITZ:'MAX',PREVENT:'SHORT'})[t]||null;
/* the halftime line: a strong read in the player's book (weight 4+ and 60%+), or null. off = my offense book, def = my defense book (DEFENSE ONLY) */
const TN_WORD={SHORT:'SHORT',MIDDLE:'OVER THE MIDDLE',LONG:'DEEP',SCREEN:'SCREENS',RUN:'THE RUN'},TN_DWORD={BLITZ:'YOUR BLITZ',TWO:'YOUR TWO-DEEP SHELL',MAN:'YOUR MAN COVERAGE',ZONE:'YOUR ZONE',PREVENT:'YOUR PREVENT'};
function tnHalfLine(off,def,lvl){if(!lvl)return null;let best=null;
 const look=(book,types,side)=>{for(const k in book||{}){const e=book[k],W=e.tw||types.reduce((a,t)=>a+(e.w[t]||0),0);if(e.n<4||!W)continue;for(const t of types){const sh=(e.w[t]||0)/W;if(sh>=.6&&(!best||sh>best.sh))best={k,t,sh,n:e.n,side,c:Math.round(sh*e.n)}}}};
 look(off,TN_OFF,'o');look(def,TN_DEF,'d');if(!best)return null;
 const where=best.k==='1'?'ON 1ST DOWN':best.k==='2s'||best.k==='2l'?'ON '+TN_NAMES[best.k]:best.k==='3s'||best.k==='3l'?'ON '+TN_NAMES[best.k]:'IN '+TN_NAMES[best.k];
 return best.side==='o'?"THEY'RE READING YOU: "+TN_WORD[best.t]+' '+where+' '+Math.min(best.c,best.n)+' OF '+best.n+'.':'THEY SEE '+TN_DWORD[best.t]+' '+where+'.'}
