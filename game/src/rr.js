/* ---------- v2.45 ROSTER (Standard leagues, every shape) and the injury lines. A screen of its own, TEAM > ROSTER: each starter of MY team with position, name, age, rating (one decimal), a scout's 1 to 5 star grade of his potential (never the exact number), XP this season and the change since last season; a tap opens his card with his career by season. Nothing here changes a league: it only reads S.std (and S.pv, S.yp, S.gl). Names are never put through sc() (it would lower-case them). ---------- */
const RR={sel:null};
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
 return h.slice(0,2).map(one).join('. ')+(h.length>2?'. AND '+(h.length-2)+' MORE ARE OUT':'')+'.'}
/* YOUR PLAYERS: shown on the hub from the offseason until the first game of the new season */
function rrDraftDay(){const y=S.yp;if(!S.std||S.std.dp!=='full'||!y||!(y.s<S.season)||S.week>0||S.phase!=='reg'||!(y.rk||[]).length)return'';   /* v3.56: FULL league, new season: who joined from the draft (stored data only) */
 return`<div class="card hbw hbd rrcard ddc"><h3>DRAFT DAY</h3><div class="sm">${sc('ROOKIES WHO JOINED YOUR TEAM')}</div>${y.rk.map(x=>`<div class="rry ddr"><b class="rryh">${hmEsc(x[0])}</b><span class="rryl"><b>${hmEsc(x[1])}</b> ${rrStars(+x[2]||0)}</span></div>`).join('')}</div>`}
function rrYours(){const y=S.yp;if(!S.std||!y||!(y.s<S.season)||S.week>0||S.phase!=='reg')return'';if(S.std.rules&&S.std.rules.age===false)return'';   /* v3.46: aging off: the hub's one SEASON line says it all */
 const cap=(a,f)=>a.slice(0,6).map(f).join(', ')+(a.length>6?' AND '+(a.length-6)+' MORE':'');
 const row=(h,a,f)=>a.length?`<div class="rry"><b class="rryh">${h}</b><span class="rryl">${cap(a,f)}</span></div>`:'';
 const nm=x=>`${x[0]} <b>${hmEsc(x[1])}</b>`;
 let body=row('BETTER',y.up,x=>`${nm(x)} +${x[2].toFixed(1)}`)+row('WORSE',y.dn,x=>`${nm(x)} -${(-x[2]).toFixed(1)}`)+row('RETIRED',y.rt,x=>`${nm(x)} (${x[2]})`)+row('ROOKIES',y.rk,x=>`${nm(x)} ${x[2]}/5`);
 if(kpOn()){const k=kpRecap(y,row,nm);if(k)body=k.body+(k.other?`<details class="kpo"><summary class="sm">+ ${k.other} other change${k.other>1?'s':''} &#9656;</summary>${body}</details>`:'')}   /* v3.45 KEY PLAYERS: key changes, new stars and notable retirements first */
 return`<div class="card hbw hbd rrcard"><h3>YOUR PLAYERS</h3>${body||`<div class="sm">${sc('NOBODY CHANGED MUCH THIS OFFSEASON.')}</div>`}<div class="sm hbnt">${sc('SEASON '+(y.s+1)+'. THE ROSTER SCREEN HAS EVERYONE.')}</div></div>`}
/* the hand-played numbers of one player for one season, from the game log (slot based, so only for a season he was on the team) */
function rrHand(p,season){
 const sl={QB:0,RB:1,TE:5,K:6}[p.ps],slot=p.ps==='WR'?2+p.sl:sl;if(slot==null||p.sl>(p.ps==='WR'?2:0))return'';
 const L=glList().filter(r=>r&&r[0]===season);if(!L.length)return'';
 const sum=(i)=>L.reduce((a,r)=>a+(r[i]|0),0),g=k=>k+(k===1?' game':' games');
 if(p.ps==='QB')return'By hand, '+g(L.length)+': '+sum(13)+'/'+sum(14)+' passing, '+sum(15)+' yds, '+sum(16)+' TD, '+sum(17)+' INT';
 if(p.ps==='K')return'By hand, '+g(L.length)+': field goals '+sum(21)+'/'+sum(22);
 const rs=p.ps==='RB'?L.filter(r=>r[23]===1):L.filter(r=>r[27]===slot);if(!rs.length)return'';
 const a=i=>rs.reduce((t,r)=>t+r[i],0);
 return p.ps==='RB'?'By hand, led the rushing in '+g(rs.length)+': '+a(24)+' carries, '+a(25)+' yds, '+a(26)+' TD'
  :'By hand, top receiver in '+g(rs.length)+': '+a(28)+' catches, '+a(29)+' yds, '+a(30)+' TD'}
function rrList(t){
 const L=S.std,hurt=rrSorted(t).filter(p=>stdOut(p)),xp=rrXp();let last='';
 const full=L.dp==='full',isSt=p=>p.sl<(STD_NS[p.ps]||1);
 const rowOf=(p,sep)=>{const fi=rrFill(t,p),bk=full&&!isSt(p),pl=bk&&stdFitTeam(t).ro.find(x=>x.id===p.id&&x.fi);
  return`<button type="button" class="rrw${sep}${stdOut(p)?' hurt':''}" data-rp="${hmEsc(p.id)}"><span class="rrp">${p.ps}</span><span class="rrm"><b class="rrn">${hmEsc(p.nm)}</b><small>${sc(`AGE ${p.ag|0}${bk||!xp?'':' - XP '+xp}`)}</small><span class="rrx">${rrStars(stdStars(p.pt))}${rrOutB(p)}${fi?`<i class="rrfi">${sc('FILLED IN BY '+hmEsc(fi))}</i>`:''}${pl?`<i class="rrfi">${sc('PLAYING FOR '+hmEsc(pl.fi))}</i>`:''}</span></span><span class="rro"><b>${stdR1(stdOv(p)).toFixed(1)}</b>${rrChg(p)}</span></button>`};
 const list=a=>{let lp='';return a.map(p=>{const sep=p.ps!==lp?' rrsp':'';lp=p.ps;return rowOf(p,sep)}).join('')};
 const rows=full?'':list(rrSorted(t));
 if(kpOn()){const k=kpOf(t),srt=rrSorted(t),key=srt.filter(p=>k.has(p.id)),rest=srt.filter(p=>!k.has(p.id)),ol=rest.filter(p=>p.ps==='OL'&&isSt(p)),df=rest.filter(p=>['DL','LB','DB'].includes(p.ps)&&isSt(p)),bk=rest.filter(p=>!isSt(p)),f1=x=>stdR1(kpAvg(x)).toFixed(1);
  return`<details class="kti"><summary aria-label="About the roster"></summary><div class="kti-b">Your 10 key players. The big number is his rating, the arrow the change since last season, the stars how good he can get. Tap a player to see his career. The line, the rest of the defense${full?' and the backups':''} are below.</div></details>${hurt.length?`<div class="card hbw rrhurt"><h3>HURT</h3>${hurt.map(p=>`<div class="rry"><b class="rryh">${p.ps}</b><span class="rryl"><b>${hmEsc(p.nm)}</b> - ${sc('OUT '+rrWeeks(stdOut(p))+(rrFill(t,p)?' - '+rrFill(t,p)+' PLAYS FOR HIM':''))}</span></div>`).join('')}</div>`:''}<div class="card hbw rrcard"><h3>KEY PLAYERS</h3></div><div class="card hbw rrlist">${list(key)}</div>${kpFold('O-LINE',f1(ol),list(ol))}${kpFold('DEFENSE',f1(df),list(df))}${full&&bk.length?kpFold('BACKUPS',`(${bk.length})`,list(bk)):''}`}   /* v3.45 KEY PLAYERS: the same rows, the rest folded */
 const inj=L.inj?`Injuries are ${L.inj.toLowerCase()}. A hurt starter misses 1 to 4 games and ${L.dp==='full'?'his backup plays for him.':'a weaker stand-in plays for him.'}`:'';
 return`<details class="kti"><summary aria-label="About the roster"></summary><div class="kti-b">The big number is his rating. The arrow is the change since last season. The stars are a scout's grade of how good he can get. XP is this season's. Tap a player to see his career.${inj?'<br>'+inj:''}</div></details>
 ${hurt.length?`<div class="card hbw rrhurt"><h3>HURT</h3>${hurt.map(p=>`<div class="rry"><b class="rryh">${p.ps}</b><span class="rryl"><b>${hmEsc(p.nm)}</b> - ${sc('OUT '+rrWeeks(stdOut(p))+(rrFill(t,p)?' - '+rrFill(t,p)+' PLAYS FOR HIM':''))}</span></div>`).join('')}</div>`:''}
 ${full?`<div class="card hbw rrcard"><h3>STARTERS</h3><div class="sm">${sc('CREDITS AND XP GO TO STARTERS ONLY. IF YOU MOVE AN UPGRADED STARTER DOWN THE DEPTH CHART (IN THE OFFSEASON), THE CREDITS YOU SPENT ON HIM HELP NOBODY.')}</div></div><div class="card hbw rrlist">${list(rrSorted(t).filter(isSt))}</div><div class="card hbw rrcard"><h3>BACKUPS</h3><div class="sm">${sc('A BACKUP PLAYS WHEN THE STARTER AT HIS POSITION IS HURT. YOUR TEAM KEEPS '+t.ro.length+' PLAYERS.')}</div></div><div class="card hbw rrlist">${list(rrSorted(t).filter(p=>!isSt(p)))}</div>`:`<div class="card hbw rrlist">${rows}</div>`}`}
function rrCard(t,p){
 const L=S.std,me=S.stm|0,ov=stdR1(stdOv(p)).toFixed(1),hurt=stdOut(p);
 const rates=Object.keys(p.rt).map(k=>`<div class="up"><b>${RR_LB[k]||k.toUpperCase()}</b>${pips(p.rt[k])}<span class="sm" style="width:3em;text-align:right">${stdR1(p.rt[k])}/10</span></div>`).join('');
 const games=r=>L.res.filter(x=>x.h===me||x.a===me).length;
 const cr=(p.cr||[]).filter(c=>c[0]>=1).sort((a,b)=>a[0]-b[0]),early=(p.cr||[]).filter(c=>c[0]<1).reduce((a,c)=>a+(c[1]|0),0);
 const rec=s=>{const h=L.hist.find(x=>x.s===s),r=h&&h.st&&h.st[me];return r?r[0]+'-'+r[1]+(r[2]?'-'+r[2]:''):''};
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
function openRoster(){
 const t=rrMine();if(!t){return}
 const p=RR.sel&&t.ro.find(x=>x.id===RR.sel);if(!p)RR.sel=null;
 $('ros').innerHTML=p?rrCard(t,p):rrList(t);
 show('ros');const v=$('view');if(v)v.scrollTop=0}
$('ros').onclick=e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.rp){const k=b.dataset.rp,v=$('view'),st=v?v.scrollTop:0;RR.sel=k;RR.last=k;RR.back=st;openRoster();const c=$('ros').querySelector('[data-rb]');if(c)try{c.focus({preventScroll:true})}catch(x){quiet('rr:onclick',x)}}
 else if(b.dataset.rb){RR.sel=null;openRoster();const v=$('view');if(v&&RR.back)v.scrollTop=RR.back;const r=RR.last&&$('ros').querySelector('[data-rp="'+RR.last+'"]');if(r)try{r.focus({preventScroll:true})}catch(x){quiet('rr:onclick',x)}}};
