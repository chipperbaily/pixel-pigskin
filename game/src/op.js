/* ---------- v2.41 OPPONENTS: pick the opponent's personality, the scouting line ----------
   A personality is a team record `sty` (lg.js STY_CLS: the eight classes). A league sets it for its own teams (a hash of the team id). Where no league sets it (an exhibition, the classic season) the player may pick one for ONE game:
   the pick rides on the game as G.psty (a normalized record, never a team's own record, not stored for AUTO), is in the mid-game snapshot (gs.js) and is passed on by REMATCH. Nothing is written onto a league team.
   The pick button shows on the exhibition setups (the hub's EXHIBITION and the home EXHIBITION tab) and on the NEXT GAME card of the classic season only; never in a league, linked or online game, never during a game.
   SCOUTING LINE (SETTINGS > SCOUTING NOTE, default ON): at most two phrases, read from the opponent's record, shown on the NEXT GAME card and the exhibition setups; plain read-only text. */
const PERS_N=[
 ['GROUND AND POUND','Runs on about 65% of plays, short passes, rarely gambles, bleeds the clock, plays safe coverage.'],
 ['AIR RAID','Throws on about 72% of plays, deep and fast, hurries when behind.'],
 ['WEST COAST','A short passing game with a high completion rate and a balanced clock.'],
 ['GAMBLER','The boldest on 4th down, tries for two on most touchdowns, blitzes some.'],
 ['BLITZ HAPPY','An ordinary offense with a defense that sends extra rushers on most snaps.'],
 ['PASS HEAVY','Passes more than most teams.'],
 ['BALANCED','Runs and passes about evenly.'],
 ['RUN HEAVY','Runs more than most teams.']];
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
 ['Passes a lot',r=>r.pass>=.05||(typeof r.tend==='number'&&r.tend>=.7)],
 ['Runs a lot',r=>r.pass<=-.05||(typeof r.tend==='number'&&r.tend<=.3)],
 ['Goes for two',r=>r.two>=.3],
 ['Blitzes a lot',r=>r.blitz>=.3],
 ['Goes for it on 4th',r=>r.aggr>=.55],
 ['Throws deep',r=>r.depth>=.15],
 ['Throws short',r=>r.depth<=-.15],
 ['Fast offense',r=>r.tempo<=.92],
 ['Slow offense',r=>r.tempo>=1.08],
 ['Plays it safe on 4th',r=>r.aggr<=.42],
 ['Plays soft coverage',r=>r.blitz<=-.15]];
/* a record that is not the default but says nothing special (BALANCED) still gets a line */
function scoutPhrases(rec){const r=rec?styNorm(rec):null;if(!r)return[];
 const o=[];for(const[t,f]of SCOUT_T){if(f(r)){o.push(t);if(o.length===2)break}}
 return o.length?o:['Balanced offense']}
const scoutTxt=rec=>{try{const a=SCOUT_ON()?scoutPhrases(rec):[];return a.map((p,i)=>i?p[0].toLowerCase()+p.slice(1):p).join(', ')}catch(e){return''}};   /* v4.33: sentence case (one voice) */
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
 e.innerHTML=`<div class="xpc"><h1 class="mh">PERSONALITY</h1><div class="sm">${sc(`How the opponent plays this one game. It is not saved on any team.`)}</div>
 <div class="hbtd" style="width:100%;max-width:34em">${row('a','AUTO',"The usual: no special personality.",cur==null)}${PERS_N.map((p,i)=>row(i,p[0],p[1],cur===i)).join('')}</div>
 ${drvPref()?'':`<div class="sm">${sc(`Most of a personality shows with new drives.`)}</div>`}
 <button class="btn" data-pk="x">CLOSE</button></div>`;
 e.classList.add('on');e.scrollTop=0;try{e.focus()}catch(x){}}
function persClose(){const e=$('pers');if(e){e.classList.remove('on');if(e.contains(document.activeElement))document.activeElement.blur()}}
