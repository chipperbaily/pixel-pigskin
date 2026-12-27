/* v4.75 (#157 BUILD C: WORDS PASS). Screen side only.
   wdRev: the LAST PLAY label after a kick in words ("field goal (they tried to block it)").
   rtStars: a team rating as 1-5 stars against this league's own teams (COACH keeps the numbers out of 10). */
function wdRev(n){const m=/^(EXTRA POINT|FIELD GOAL)( VS A BLOCK TRY| VS A RUSH)?$/.exec(String(n||''));if(!m)return n;
 return m[1].toLowerCase()+(m[2]===' VS A BLOCK TRY'?' (they tried to block it)':m[2]===' VS A RUSH'?' (they rushed it)':'')}
function rtStarN(v,pool){try{v=+v;const a=(pool||[]).map(Number).filter(x=>isFinite(x));if(!a.length||!isFinite(v))return 3;const lo=Math.min(...a,v),hi=Math.max(...a,v);if(hi-lo<.05)return 3;
 return Math.max(1,Math.min(5,1+Math.round(4*(v-lo)/(hi-lo))))}catch(e){return 3}}
const rtStarsHtml=(n,cls)=>`<span class="rts${cls?' '+cls:''}" role="img" aria-label="${n} of 5 stars">${'★'.repeat(n)}<s>${'★'.repeat(5-n)}</s></span>`;
queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{wdRev,rtStarN,rtStarsHtml,hmNoDupCity:L=>hmNoDupCity(L),lgSubs:()=>lgSubs(),lgSubsAll:()=>lgSubsAll(),lgOpenStand:x=>lgOpenStand(x),lgTab:k=>lgTab(k)})}catch(e){quiet('wd:start',e)}});
