/* ----- v4.11 (Gameplay job #52) BLITZ TELLS (and bluffs) + the 2ND-HALF PLAN (owner, Dec 12; claude/pixel-pigskin-prompt-tells-halftime.md). Logic only: no drawing, no page, no storage
   (the one-time CASUAL tip uses ors.js's tip line: G.tipTxt + G.hotMsg; the "!" over the walked-up defender is Build's: G.tlD pre-snap).
   1. TELLS, rolled once per snap's set-up (tlPick, after chPick) from G.rs, shown in alignDef (tlAlign):
      - a REAL BLITZ (an LB or DB rusher, 5+ rushers): with TELL_P[level] that rusher walks up: an LB to TELL_LB yd off the ball in his gap, a DB to TELL_DB yd.
        The simulated-pressure schemes (FAKE_BLITZ: CREEPER and the DROP versions) always show it.
      - a COVERAGE snap: with BLUFF_P[level] one off-ball LB (else a nickel) walks up the same way and bails at the snap to his own job (he starts closer, so he's late).
      - the CLUE: on a real MAN blitz the middle deep defender walks down TELL_SDN yd with TELL_CLUE; on a bluff he stays deep with TELL_CLUE (walks down 1 - TELL_CLUE).
      Not on: bear / goal-line fronts, prevent, DEFENSE ONLY, online, the guided drive. TELL_ON=false: no draws, the old game.
   2. THE 2ND-HALF PLAN (htPlan, at halftime; levels 3+ where the read is on): from the 1st-half coach's log (cn.js G.cnL, e.h = 1):
      - the shipped pass play with the most yards (HT_MIN+ calls, HT_YD+ yd): in the 2nd half its answer gets +HT_CAP on the read's cap when the play read fires on it (G.htP);
      - if the area that gained the most was DEEP (20+ yd in the air, HT_DYD+ yd): two-high calls weigh HT_DEEP more in the 2nd half (G.htA = 'deep').
      The halftime line says it (tnl / tryl) and G.htFact is the recap's one fact. HT_ON=false: nothing. ----- */
let TELL_ON=true,HT_ON=true;
const TELL_P=[.85,.78,.70,.62,.55,.50,.45,.42,.38,.35],BLUFF_P=[.05,.075,.10,.125,.15,.175,.20,.217,.233,.25],TELL_CLUE=.75,TELL_LB=1.5,TELL_DB=3,TELL_SDN=4;
const HT_CAP=.10,HT_DEEP=1.2,HT_MIN=3,HT_YD=30,HT_DYD=40;
const TELL_TIP=()=>tx('tip.blitz');   /* v4.57 (#135): CASUAL words (CASUAL has no CHECK) */
const tlOff=()=>!TELL_ON||!G||G.dfo||G.tut||G.online||(typeof OL!=='undefined'&&OL.on)||!G.recs;
/* the real scheme's walk-up candidates: LB / DB players who rush (or green-dog) */
const tlRushers=D=>(D.p||[]).map((s,i)=>({s,i})).filter(o=>o.s.r!=='DL'&&(!o.s.as||o.s.as.gd!=null)).map(o=>o.i);
/* p2.js formation, after chPick: G.tl = {k:'T' (a tell) | 'B' (a bluff), i (the real rusher's slot, for 'T'), real (a real blitz, not simulated), man (a man blitz), clue (the safety walks down)} or null */
function tlPick(){if(!G)return;G.tl=null;G.tlD=null;if(tlOff())return;const D=G.def;if(!D||!D.p)return;const f=D.fam||DC_FAM[D.id];if(f==='B'||f==='V')return;
 const lv=clamp(DIFF(),1,10)-1,{R,M}=defRMZ(D),ix=tlRushers(D),fake=FAKE_BLITZ.includes(D.id);
 if(ix.length&&(R>0||fake)){if(grn()>=(fake?1:TELL_P[lv]))return;const man=!fake&&M>=3;G.tl={k:'T',i:ix[0],real:!fake,man,clue:man?grn()<TELL_CLUE:false,def:D}}
 else if(R<=0&&!ix.length){if(grn()>=BLUFF_P[lv])return;G.tl={k:'B',real:false,man:false,clue:grn()>=TELL_CLUE,def:D}}}
/* alignDef (df.js), after the cheats: the walk-up and the clue on the shown look's players (no draws: the same every time it's called) */
function tlAlign(D,all,l,bd){const T=G.tl;G.tlD=null;if(!T||T.def!==G.def||tlOff())return;   /* only for the scheme it was rolled for */const by=20+bd,free=(d,x,y)=>all.every(e=>e===d||Math.hypot(e.x-x,e.y-y)>=1.5);
 const put=(d,x,y)=>{for(const dx of[0,1])for(const dy of[0,1,-1,2,-2,3,-3]){const ny=clamp(y+dy,1.5,38.5);if(free(d,x+dx,ny)){d.x=d.x0=x+dx;d.y=d.y0=ny;return true}}return false};   /* v4.25: 1.5 yd from every teammate (BALANCE CHECK v4.24 pile-ups); a step deeper or 3 yd over if he must, else no walk-up */
 let d=null,x=0,y=0;
 if(T.k==='T'){const R=G.def,s=R.p[T.i];if(!s)return;const sp=s.al(l,G.recs,bd,defCtx(G.recs,l,bd,R));let b=99;
  D.p.forEach((q,j)=>{const e=all[j];if(!e||q.r!==s.r)return;const k=Math.hypot(e.x-sp.x,e.y-sp.y);if(k<b){b=k;d=e}});
  if(d){x=l+(s.r==='LB'?TELL_LB:TELL_DB);y=sp.y}}
 else{let b=99;D.p.forEach((q,j)=>{const e=all[j];if(!e||q.r!=='LB'||e.x-l<2.5)return;const k=Math.abs(e.y-by);if(k<b){b=k;d=e}});
  if(d){x=l+TELL_LB;y=d.y}else{D.p.forEach((q,j)=>{const e=all[j];if(!e||q.r!=='DB'||e.x-l>=8||e.x-l<TELL_DB)return;const k=Math.abs(e.y-by);if(k<b){b=k;d=e}});if(d){x=l+TELL_DB;y=d.y}}}
 if(!d||!put(d,Math.min(d.x,x),y))return;G.tlD=d;
 if(T.clue){let s=null,b=99;for(const j of chDeep(D)){const e=all[j];if(!e||e===d)continue;const k=Math.abs(e.y-by);if(k<b){b=k;s=e}}if(s)put(s,Math.max(l+5,s.x-TELL_SDN),s.y)}}   /* #892: the tip (tlTip) comes when the line-up is ready, not here: here the new down's play isn't known yet */
/* #892: the tip says what works against extra rushers, a quick throw or a screen; it waits (the key stays) until he has a play of that kind called. Over a DIVE or a CORNER POST it told a new player the opposite of his own call */
function tlTipFits(){const p=callPlay()||G&&G.cpt;return !!p&&!p.run&&['QUICK','SCREEN'].includes(playType(p))}
function tlTip(){try{if(!styShows('firstTips')||!tlTipFits()||lsGet('pixelPigskin.telltip')==='1')return;lsSet('pixelPigskin.telltip','1');G.tipTxt=TELL_TIP();G.hotMsg=performance.now()}catch(e){quiet('tl:tlTip',e)}}
/* cn.js cnEnd: the coach's note flags (e.tl: 'o' = you read a real blitz and gained 8+, 'i' = a real tell you didn't answer ended in a sack or a pick,
   'b' = you checked against a bluff and lost yards), plus the area (e.ar) and the half (e.h) for the halftime plan */
function tlNote(e,kind,x){try{const p=G.play;if(!p)return;e.h=G.half?2:1;const yd=kind==='td'?100-e.los:(+x||e.los)-e.los,pk=kind==='int'||kind==='pick6';
 if(p.type==='run'||p.dr)e.ar='run';else if(p.land){e.ar=p.land.x-e.los>=20?'deep':Math.abs(p.land.y-(20+BD()))>=9?'out':'mid'}
 const T=G.tl;if(!T||!G.tlD)return;const pl=G.plUsed,scr=!!(pl&&/SCREEN/i.test(pl.name||'')),hot=p.hotI!=null&&p.it&&G.recs[p.hotI]===p.it,ans=!!(G.ckHot||G.ckRun||scr||hot);
 if(T.k==='T'&&T.real){if(ans&&yd>=8&&!pk&&kind!=='fumble')e.tl='o';else if(!ans&&(pk||kind==='sack'))e.tl='i'}
 else if(ans&&(G.ckHot||G.ckRun)&&yd<0)e.tl='b'}catch(e2){quiet('tl:tlNote',e2)}}
/* p3.js showHalf: the plan, or null. {line, try} */
function htPlan(){try{G.htP=null;G.htA=null;G.htFact=null;if(!HT_ON||!G||G.dfo||G.tut||G.online||(typeof OL!=='undefined'&&OL.on)||!tnLv())return null;
 const L=(G.cnL||[]).filter(e=>e.s==='o'&&e.h===1);if(!L.length)return null;
 const by={},ar={};for(const e of L){if(e.pn&&tnHasC(e.pn)){const q=by[e.pn]||(by[e.pn]={n:0,y:0});q.n++;q.y+=e.y|0}if(e.ar)ar[e.ar]=(ar[e.ar]||0)+(e.y|0)}
 let P=null;for(const k in by){const q=by[k];if(q.n>=HT_MIN&&q.y>=HT_YD&&(!P||q.y>by[P].y))P=k}
 const top=Object.keys(ar).sort((a,b)=>ar[b]-ar[a])[0],deep=top==='deep'&&ar.deep>=HT_DYD;
 if(!P&&!deep)return null;const parts=[];let tr=null,fact=[];
 if(P){G.htP=P;const id=defId(tnPlFirst(P)),dn=cnDefName(id),alt=cnBeats(id,P);
  parts.push(`THEY'LL SIT ON YOUR ${P} (${by[P].y} YD IN THE 1ST HALF) WITH ${dn}`);if(alt.length)tr=alt.join(' OR ');fact.push(`sitting on ${P} with ${dn}`)}
 if(deep){G.htA='deep';parts.push(P?'AND GIVE MORE SAFETY HELP DEEP':'MORE SAFETY HELP DEEP');if(!tr)tr='UNDERNEATH THROWS';fact.push('more safety help deep')}
 G.htFact='The defense adjusted at halftime: '+fact.join(' and ')+'.';
 return{line:'2ND HALF: '+parts.join(', ')+'.',try:tr}}catch(e){return null}}
