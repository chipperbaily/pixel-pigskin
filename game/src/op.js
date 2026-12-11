/* ---------- v2.41 OPPONENTS: pick the opponent's personality, the scouting line ----------
   A personality is a team record `sty` (lg.js STY_CLS: the eight classes). A league sets it for its own teams (a hash of the team id). Where no league sets it (an exhibition, the classic season) the player may pick one for ONE game:
   the pick rides on the game as G.psty (a normalized record, never a team's own record, not stored for AUTO), is in the mid-game snapshot (gs.js) and is passed on by REMATCH. Nothing is written onto a league team.
   The pick button shows on the exhibition setups (the hub's EXHIBITION and the home EXHIBITION tab) and on the NEXT GAME card of the classic season only; never in a league, linked or online game, never during a game.
   SCOUTING LINE (SETTINGS > SCOUTING NOTE, default ON): at most two phrases, read from the opponent's record, shown on the NEXT GAME card and the exhibition setups; plain read-only text. */
const PERS_N=[
 ['GROUND AND POUND','RUNS ON ABOUT 65% OF PLAYS, SHORT PASSES, RARELY GAMBLES, BLEEDS THE CLOCK, PLAYS SAFE COVERAGE.'],
 ['AIR RAID','THROWS ON ABOUT 72% OF PLAYS, DEEP AND FAST, HURRIES WHEN BEHIND.'],
 ['WEST COAST','A SHORT PASSING GAME WITH A HIGH COMPLETION RATE AND A BALANCED CLOCK.'],
 ['GAMBLER','THE BOLDEST ON 4TH DOWN, TRIES FOR TWO ON MOST TOUCHDOWNS, BLITZES SOME.'],
 ['BLITZ HAPPY','AN ORDINARY OFFENSE WITH A DEFENSE THAT SENDS EXTRA RUSHERS ON MOST SNAPS.'],
 ['PASS HEAVY','PASSES MORE THAN MOST TEAMS.'],
 ['BALANCED','RUNS AND PASSES ABOUT EVENLY.'],
 ['RUN HEAVY','RUNS MORE THAN MOST TEAMS.']];
const PERS={ex:null,cl:null,fn:null}; /* ex = class index picked on an exhibition setup; cl = {key,i} picked on the classic NEXT GAME card; both forgotten when the game starts */
const persKey=()=>S?(S.id||'')+'|'+S.season+'|'+S.week:'';
const persRec=i=>i==null||!STY_CLS[i]?null:styNorm(STY_CLS[i]);
/* the pick that belongs to this setup: 'ex' (an exhibition setup) or 'cl' (the classic NEXT GAME card) */
const persCur=k=>k==='ex'?PERS.ex:(PERS.cl&&PERS.cl.key===persKey()?PERS.cl.i:null);
const persName=i=>i==null?'AUTO':PERS_N[i][0];
/* can this screen offer the pick? exhibitions always; the NEXT GAME card only in the classic season (no league, not linked) */
const persHubOK=()=>!!S&&!S.lg&&!S.std&&!S.lnk;
/* the game takes its pick: from an exhibition setup (ex.psty, set by the setup or by REMATCH) or from the classic card */
function persTake(ex){let rec=null;
 if(ex){if(ex.psty)rec=styNorm(ex.psty)}
 else if(S&&!S.lg&&!S.std&&!S.lnk){const i=persCur('cl');if(i!=null)rec=persRec(i)}
 PERS.ex=null;PERS.cl=null;return rec||null}
const persEx=()=>{const r=persRec(PERS.ex);PERS.ex=null;return r}; /* for the exhibition setups' EXH object */
/* the button, one row */
const persBtn=(k,at)=>`<button class="btn alt" style="min-height:52px" ${at||'data-pers="'+k+'"'} title="Pick the opponent's personality">${sc(`PERSONALITY: ${persName(persCur(k))}`)}</button>`;
/* ----- the scouting line ----- */
const SCOUT_ON=()=>v24On('sn');
/* thresholds (the record's own fields; default = nothing). Order = which two win when more are true. */
const SCOUT_T=[
 ['PASSES A LOT',r=>r.pass>=.05||(typeof r.tend==='number'&&r.tend>=.7)],
 ['RUNS A LOT',r=>r.pass<=-.05||(typeof r.tend==='number'&&r.tend<=.3)],
 ['GOES FOR TWO',r=>r.two>=.3],
 ['BLITZES A LOT',r=>r.blitz>=.3],
 ['GOES FOR IT ON 4TH',r=>r.aggr>=.55],
 ['THROWS DEEP',r=>r.depth>=.15],
 ['THROWS SHORT',r=>r.depth<=-.15],
 ['FAST OFFENSE',r=>r.tempo<=.92],
 ['SLOW OFFENSE',r=>r.tempo>=1.08],
 ['PLAYS IT SAFE ON 4TH',r=>r.aggr<=.42],
 ['PLAYS SOFT COVERAGE',r=>r.blitz<=-.15]];
/* a record that is not the default but says nothing special (BALANCED) still gets a line */
function scoutPhrases(rec){const r=rec?styNorm(rec):null;if(!r)return[];
 const o=[];for(const[t,f]of SCOUT_T){if(f(r)){o.push(t);if(o.length===2)break}}
 return o.length?o:['BALANCED OFFENSE']}
const scoutTxt=rec=>{try{const a=SCOUT_ON()?scoutPhrases(rec):[];return a.join(', ')}catch(e){return''}};
const scoutHtml=rec=>{const t=scoutTxt(rec);return t?`<div class="sm scout">${sc(`${t}`)}</div>`:''};
/* ----- the sheet ----- */
function persOpen(k,fn){
 let e=$('pers');if(!e){e=document.createElement('div');e.id='pers';e.className='screen ovp';e.style.background='rgba(4,7,16,.94)';e.tabIndex=-1;$('app').appendChild(e);
  e.addEventListener('keydown',x=>{x.stopPropagation();if(x.key==='Escape'){x.preventDefault();persClose()}});
  e.addEventListener('click',x=>{const b=x.target.closest&&x.target.closest('[data-pk]');
   if(!b){if(x.target===e)persClose();return}
   const v=b.dataset.pk;if(v==='x'){persClose();return}
   const i=v==='a'?null:+v,kk=PERS.k;
   if(kk==='ex')PERS.ex=i;else PERS.cl=i==null?null:{key:persKey(),i};
   persClose();if(PERS.fn)try{PERS.fn()}catch(e2){}})}
 PERS.k=k;PERS.fn=fn||null;
 const cur=persCur(k),row=(v,n,t,on)=>`<button type="button" class="btn ${on?'sel':'alt'} hbli" data-pk="${v}" aria-pressed="${on}"><span class="hbln"><b>${n}</b><small>${sc(`${t}`)}</small></span>${on?'<i class="hbbd">PICKED</i>':''}</button>`;
 e.innerHTML=`<div class="xpc"><h1 class="mh">PERSONALITY</h1><div class="sm">${sc(`HOW THE OPPONENT PLAYS THIS ONE GAME. IT IS NOT SAVED ON ANY TEAM.`)}</div>
 <div class="hbtd" style="width:100%;max-width:34em">${row('a','AUTO',"THE USUAL: NO SPECIAL PERSONALITY.",cur==null)}${PERS_N.map((p,i)=>row(i,p[0],p[1],cur===i)).join('')}</div>
 ${drvPref()?'':`<div class="sm">${sc(`MOST OF A PERSONALITY SHOWS WITH NEW DRIVES.`)}</div>`}
 <button class="btn" data-pk="x">CLOSE</button></div>`;
 e.classList.add('on');e.scrollTop=0;try{e.focus()}catch(x){}}
function persClose(){const e=$('pers');if(e){e.classList.remove('on');if(e.contains(document.activeElement))document.activeElement.blur()}}
