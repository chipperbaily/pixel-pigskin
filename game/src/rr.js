/* ---------- v2.45 ROSTER (Standard leagues, every shape) and the injury lines. A screen of its own, TEAM > ROSTER: each starter of MY team with position, name, age, rating (one decimal), a scout's 1 to 5 star grade of his potential (never the exact number), XP this season and the change since last season; a tap opens his card with his career by season. Nothing here changes a league: it only reads S.std (and S.pv, S.yp, S.gl). Names are never put through sc() (it would lower-case them). ---------- */
const RR_LB={arm:'ARM',acc:'ACCURACY',run:'RUNNING',spd:'SPEED',cat:'CATCHING',blk:'BLOCKING',def:'DEFENSE',rng:'RANGE'};
const RR_FULL={QB:'QUARTERBACK',RB:'RUNNING BACK',WR:'WIDE RECEIVER',TE:'TIGHT END',OL:'OFFENSIVE LINE',DL:'DEFENSIVE LINE',LB:'LINEBACKER',DB:'DEFENSIVE BACK',K:'KICKER'};
const rrMine=()=>S&&S.std&&S.std.teams?S.std.teams[S.stm|0]:null;
const rrSorted=t=>t.ro.slice().sort((a,b)=>STD_POS.indexOf(a.ps)-STD_POS.indexOf(b.ps)||a.sl-b.sl);
/* five little pixel stars: filled = the scout's grade, outlined = the rest. Drawn, not typed, so no font has to carry them. */
const rrStars=n=>`<span class="rrst" role="img" aria-label="${n} of 5 stars">${[1,2,3,4,5].map(i=>`<svg viewBox="0 0 8 8" shape-rendering="crispEdges" aria-hidden="true"><path d="M3 0h2v2h3v2H6v1h1v3H5V6H3v2H1V5h1V4H0V2h3z" class="${i<=n?'f':'e'}"/></svg>`).join('')}</span>`;
function rrChg(p){const pv=S.pv&&S.pv[p.id];if(pv==null)return'';const d=Math.round((stdOv(p)-pv)*10)/10;
 return d>0?`<i class="rrc u"><u></u>+${d.toFixed(1)}</i>`:d<0?`<i class="rrc d"><u></u>-${(-d).toFixed(1)}</i>`:`<i class="rrc z">0.0</i>`}
const rrWeeks=n=>n+' '+(n>1?'WEEKS':'WEEK');
/* v2.60 FULL: the man who plays for a hurt starter (the next fit backup), by name; '' in a Standard league (a stand-in plays) */
const rrFill=(t,p)=>{if(!S.std||S.std.dp!=='full'||!p.ou)return'';const q=stdFitTeam(t).ro.find(x=>x.fi===p.nm&&x.ps===p.ps);return q?q.nm:''};
const rrOutB=p=>stdOut(p)?`<i class="rrout">OUT ${rrWeeks(stdOut(p))}</i>`:'';
const rrXp=()=>{try{return STD.xpSoFar(S.std)[S.stm|0]|0}catch(e){return 0}};
/* the hub line: one sentence for each of MY starters who is out (the kicker is never hurt) */
function rrInjLine(){const t=rrMine();if(!t)return'';const h=rrSorted(t).filter(p=>stdOut(p));if(!h.length)return'';
 const fl=S.std.dp==='full',one=p=>'YOUR '+p.ps+' IS OUT '+stdOut(p)+' MORE '+(stdOut(p)>1?'WEEKS':'WEEK')+(fl&&rrFill(t,p)?'. '+rrFill(t,p)+' PLAYS FOR HIM':'');
 return h.slice(0,2).map(one).join('. ')+(h.length>2?'. AND '+(h.length-2)+' MORE '+(h.length>3?'ARE':'IS')+' OUT':'')+'.'}
/* YOUR PLAYERS: shown on the hub from the offseason until the first game of the new season */
/* bundle 2: a man who joined and is no rookie any more was signed, not drafted (his age tells it, in a friends' league too) */
const rrOldNew=x=>{const t=rrMine(),p=t&&t.ro.find(q=>q.ps===x[0]&&q.nm===x[1]),R=S.std&&S.std.rules&&S.std.rules.rookie;return!!p&&p.ag>(R&&R.ageMax||23)};
function rrDraftDay(){const y=S.yp;if(!S.std||S.std.dp!=='full'||!y||!(y.s<S.season)||S.week>0||S.phase!=='reg'||!(y.rk||[]).filter(x=>!rrOldNew(x)).length)return'';   /* v3.56: FULL league, new season: who joined from the draft (stored data only) */
 return`<div class="card hbw hbd rrcard ddc"><h3>DRAFT DAY</h3><div class="sm">${sc('ROOKIES WHO JOINED YOUR TEAM')}</div>${y.rk.filter(x=>!rrOldNew(x)).map(x=>`<div class="rry ddr"><b class="rryh">${hmEsc(x[0])}</b><span class="rryl"><b>${hmEsc(x[1])}</b> ${rrStars(+x[2]||0)}</span></div>`).join('')}</div>`}
function rrYours(){const y=S.yp;if(!S.std||!y||!(y.s<S.season)||S.week>0||S.phase!=='reg')return'';if(S.std.rules&&S.std.rules.age===false)return'';   /* v3.46: aging off: the hub's one SEASON line says it all */
 const cap=(a,f)=>a.slice(0,6).map(f).join(', ')+(a.length>6?' AND '+(a.length-6)+' MORE':'');
 const row=(h,a,f)=>a.length?`<div class="rry"><b class="rryh">${h}</b><span class="rryl">${cap(a,f)}</span></div>`:'';
 const nm=x=>`${x[0]} <b>${hmEsc(x[1])}</b>`;
 let body=row('BETTER',y.up,x=>`${nm(x)} +${x[2].toFixed(1)}`)+row('WORSE',y.dn,x=>`${nm(x)} -${(-x[2]).toFixed(1)}`)+row('RETIRED',y.rt.filter(x=>!x[5]),x=>`${nm(x)} (${x[2]})`)+row('CUT',y.rt.filter(x=>x[5]),x=>nm(x))+row('ROOKIES',y.rk.filter(x=>!rrOldNew(x)),x=>`${nm(x)} ${x[2]}/5`)+row('SIGNED',y.rk.filter(rrOldNew),x=>nm(x));
 if(kpOn()){const k=kpRecap(y,row,nm);if(k)body=k.body+(k.other?`<details class="kpo"><summary class="sm">+ ${k.other} other change${k.other>1?'s':''} &#9656;</summary>${body}</details>`:'')}   /* v3.45 KEY PLAYERS: key changes, new stars and notable retirements first */
 return`<div class="card hbw hbd rrcard"><h3>YOUR PLAYERS</h3>${body||`<div class="sm">${sc('NOBODY CHANGED MUCH THIS OFFSEASON.')}</div>`}<div class="sm hbnt">${sc('SEASON '+(y.s+1)+'. THE ROSTER SCREEN HAS EVERYONE.')}</div></div>`}
/* the hand-played numbers of one player for one season, from the game log (slot based, so only for a season he was on the team) */
function rrHand(p,season){
 if(season<(p.tj|0))return'';   /* v6.75: he played for another team then */
 const I=S.gi&&S.gi[season],id=String(p.id),sl={QB:0,RB:1,TE:5,K:6}[p.ps];if(sl==null&&p.ps!=='WR')return'';
 /* v6.76: his place in THAT game (S.gi, gl.js), so a backup who played for a hurt starter has his own numbers and a new depth chart changes nothing. A game from before that was kept: his place of today, but in a full league (sorted anew every year) no line for a receiver rather than another man's catches */
 if(!I&&(p.sl>(p.ps==='WR'?2:0)||(p.ps==='WR'&&S.std&&S.std.dp==='full'&&season!==S.std.ssn)))return'';
 const at=r=>I?((I.x&&I.x[r[1]])||I.b).indexOf(id):p.ps==='WR'?2+p.sl:sl,L=glList().filter(r=>r&&r[0]===season&&at(r)>=0);if(!L.length)return'';
 const sum=(i)=>L.reduce((a,r)=>a+(r[i]|0),0),g=k=>k+(k===1?' game':' games');
 if(p.ps==='QB')return'By hand, '+g(L.length)+': '+sum(13)+'/'+sum(14)+' passing, '+sum(15)+' yds, '+sum(16)+' TD, '+sum(17)+' INT';
 if(p.ps==='K')return'By hand, '+g(L.length)+': field goals '+sum(21)+'/'+sum(22);
 const rs=p.ps==='RB'?L.filter(r=>r[23]===1):L.filter(r=>r[27]===at(r));if(!rs.length)return'';
 const a=i=>rs.reduce((t,r)=>t+r[i],0);
 return p.ps==='RB'?'By hand, led the rushing in '+g(rs.length)+': '+a(24)+' carries, '+a(25)+' yds, '+a(26)+' TD'
  :'By hand, top receiver in '+g(rs.length)+': '+a(28)+' catches, '+a(29)+' yds, '+a(30)+' TD'}
function rrCard(t,p){
 const L=S.std,me=S.stm|0,ov=stdR1(stdOv(p)).toFixed(1),hurt=stdOut(p);
 const rates=Object.keys(p.rt).map(k=>`<div class="up"><b>${RR_LB[k]||k.toUpperCase()}</b>${pips(p.rt[k])}<span class="sm" style="width:3em;text-align:right">${stdR1(p.rt[k])}/10</span></div>`).join('');
 const games=r=>L.res.filter(x=>x.h===me||x.a===me).length;
 const cr=(p.cr||[]).filter(c=>c[0]>=1).sort((a,b)=>a[0]-b[0]),early=(p.cr||[]).filter(c=>c[0]<1).reduce((a,c)=>a+(c[1]|0),0);
 const rec=s=>{if(s<(p.tj|0))return'other team';const h=L.hist.find(x=>x.s===s),r=h&&h.st&&h.st[me];return r?r[0]+'-'+r[1]+(r[2]?'-'+r[2]:''):''};
 const line=(s,g,r,h)=>`<div class="rrcr"><b>${s}</b><span>${g}</span><span>${r}</span>${h?`<small class="rrh">${h}</small>`:''}</div>`;
 const cur=games(),t0=L.teams[me].rc,tot=cr.reduce((a,c)=>a+(c[1]|0),0)+early+cur;
 const body=cr.map(c=>line('SEASON '+c[0],c[1],rec(c[0]),rrHand(p,c[0]))).join('')
  +line('SEASON '+L.ssn,cur,t0[0]+'-'+t0[1]+(t0[2]?'-'+t0[2]:''),rrHand(p,L.ssn))
  +(early?line('EARLIER',early,'',''):'')
  +line('TOTAL',tot,'','');
 const nostat=['OL','DL','LB','DB'].includes(p.ps)?`<div class="sm hbnt">The game keeps no numbers for linemen and defenders, so his career is games and the team record.</div>`:`<div class="sm hbnt">The by hand lines count only the games you played yourself. Simmed games keep no numbers.</div>`;
 return`<div class="rrbk"><button type="button" class="btn alt" data-rb="1">&lt; ROSTER</button></div>
 <div class="card hbw rrcd"><h3>${p.ps} <span class="rrn">${hmEsc(p.nm)}</span></h3><div class="sm">${RR_FULL[p.ps].charAt(0)+RR_FULL[p.ps].slice(1).toLowerCase()}</div>
 <div class="rrbig"><b>${ov}</b>${rrChg(p)}</div>
 <div class="rrkv"><span>${sc('AGE')}</span><b>${p.ag|0}</b></div>
 <div class="rrkv"><span>${sc('POTENTIAL')}</span>${rrStars(stdStars(p.pt))}</div>
 ${L.dp==='full'&&p.sl>=(STD_NS[p.ps]||1)?`<div class="rrkv"><span>${sc('BACKUP')}</span><b>NO XP</b></div>`:`<div class="rrkv"><span>${sc('XP THIS SEASON')}</span><b>${rrXp()}</b></div>`}
 ${hurt?`<div class="rrkv"><span>Hurt</span>${rrOutB(p)}</div><div class="sm hbnt">${L.dp==='full'?(rrFill(t,p)?rrFill(t,p)+' plays for him until he is back.':'A stand-in plays for him until he is back.'):'A weaker stand-in plays for him until he is back. The stand-in has his ratings minus 2.'}</div>`:''}
 <div class="rrrt">${rates}</div></div>
 ${bxCard(p)}
 <div class="card hbw rrcd"><h3>CAREER</h3><div class="rrcr rrch"><b>${sc('SEASON')}</b><span>${sc('GAMES')}</span><span>${sc('TEAM')}</span></div>${body}${nostat}</div>`}
const openRoster=()=>TMS.roster();   /* v6.08: the page is tms.js */
