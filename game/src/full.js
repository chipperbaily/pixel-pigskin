/* ---------- v2.60 FULL LEAGUE (a Standard league record with dp 'full': 40 players a team, a draft, free agency and a roster check every offseason; lg-full.js 1.3 does the work, this file is the screens).
   The league record S.std is the only thing that holds the offseason: L.ph is 'done' (season over), 'dr' (draft), 'fa' (free agency), 'cut' (roster check), then 'reg' again; L.dr holds the picks so far. The call is always hold mode (FULL.offseasonFull with humans [me], hold true):
   the other teams act by themselves up to my turn and the call stops at my turn. Every step saves, so closing the app goes on at the same turn.
   S.xo is the screen cursor (saved with the league): { st: 'ret' | 'dr' | 'fa' | 'cut' | 'depth', sn: the season just played, snap: my roster before, ret: the retirement report, sel, flt, n, last: what the other teams did in the last call, info, dc: my depth chart being edited }.
   While S.xo or an open phase exists the hub is this screen (renderHub). During the offseason a roster may have holes: the adapter (stdSync) is built tolerantly and the hub is never drawn. A linked (account) Full league runs its offseason in the cloud instead: lf.js (v2.61). ---------- */
const XO_STEPS=[['ret','RETIREMENTS'],['dr','DRAFT'],['fa','FREE AGENCY'],['cut','ROSTER CHECK'],['depth','DEPTH CHART']];
const xoFull=()=>!!(S&&S.std&&S.std.dp==='full'&&!S.lnk);
const xoOn=()=>lfOn()||xoFull()&&(!!S.xo||S.std.ph==='dr'||S.std.ph==='fa'||S.std.ph==='cut');
const xoMe=()=>S.stm|0;
const xoTeam=()=>S.std.teams[xoMe()];
const xoV=p=>FULL.value(p,S.std.rules);
const xoNm=i=>S.std.teams[i]?S.std.teams[i].nm:'';
/* a plain "does he help me" word for a prospect or free agent: what he would be on my team right now */
function xoHint(t,p){
 const L=S.std,min=FULL.minOf(L.rules)[p.ps]||1,ns=STD_NS[p.ps]||1,mine=t.ro.filter(q=>q.ps===p.ps).sort((a,b)=>a.sl-b.sl);
 if(mine.length<min)return'FILLS A HOLE';
 const last=mine[Math.min(ns,mine.length)-1],bk=mine[mine.length-1];
 if(last&&xoV(p)>xoV(last)+1e-9)return'WOULD START';
 if(bk&&xoV(p)>xoV(bk)+1e-9)return'GOOD BACKUP';
 return'NOT NEEDED'}
const xoGain=(t,p)=>{try{return FULL.gain(S.std,S.stm|0,p)}catch(e){return 0}};
const xoStars=p=>rrStars(stdStars(p.pt));
/* one player row (a 44 px tap): position, name, age and a word, stars for the potential, the rating */
function xoRow(p,o){o=o||{};
 const tag=o.tag?`<i class="rrout xotag">${o.tag}</i>`:'';
 return`<button type="button" class="rrw${o.sel?' sel':''}${o.dis?' xodis':''}" ${o.attr}="${hmEsc(p.id)}"${o.dis?' aria-disabled="true"':''}${o.pressed!=null?` aria-pressed="${o.pressed}"`:''}><span class="rrp">${p.ps}</span><span class="rrm"><b class="rrn">${hmEsc(p.nm)}</b><small>${sc(`AGE ${p.ag|0}${o.hint?' - '+o.hint:''}`)}</small><span class="rrx">${xoStars(p)}${tag}</span></span><span class="rro"><b>${stdR1(stdOv(p)).toFixed(1)}</b></span></button>`}
const xoSteps=cur=>`<div class="sm xost">${sc(XO_STEPS.map(([k,l])=>k===cur?'['+l+']':l).join(' &gt; '))}</div>`;
const xoHead=(cur,title)=>`<h1 class="mh">${sc(title)}</h1><div class="sm">${sc(`${hmEsc(S.std.nm)} · SEASON ${S.xo&&S.xo.sn?S.xo.sn:S.std.ssn} OFFSEASON · ${hmEsc(S.name)}`)}</div>${xoSteps(cur)}`;
const xoBar=h=>`<div class="abar">${h}</div>`;
const xoRoster='<button class="btn alt" data-xa="roster">MY ROSTER</button>';
/* ----- the offseason opens (NEXT SEASON on the season-end screen of a Full league) ----- */
function xoStart(){
 const L=S.std,me=xoMe();
 if(L.po&&L.po.ch==null)stdSimRestPo();
 if(L.ph==='done'&&!S.xo){
  bxFold(S); /* v2.86: box scores of the finished season go onto the careers (cs) */
  const t=xoTeam(),snap=stdSnap(t),sn=L.ssn,startIds=new Set(t.ro.filter(p=>p.sl<(STD_NS[p.ps]||1)).map(p=>p.id));
  if(!L.rules.up)S.upw=1;   /* v2.94: see stdNewSeason */
  const r=FULL.offseasonFull(L,{humans:[me],hold:true,ctx:STD.newCtx()});
  const rep=r.report||[],mine=(rep[me]&&rep[me].retired)||[],t2=L.teams[me];
  const top=[];let n=0;rep.forEach((e,i)=>e.retired.forEach(q=>{n++;top.push([i,q.ps,q.nm,q.ag,q.ov])}));top.sort((a,b)=>b[4]-a[4]);
  S.xo={st:'ret',sn,snap,sel:[],flt:'ALL',n:30,last:null,info:null,
   ret:{mine:mine.map(q=>[q.ps,q.nm,q.ag|0,stdR1(q.ov),q.sl<(STD_NS[q.ps]||1)?1:0]),ups:t2.ro.filter(p=>p.sl<(STD_NS[p.ps]||1)&&!startIds.has(p.id)).map(p=>[p.ps,p.nm,stdR1(stdOv(p))]),n,top:top.slice(0,8)}};
  xoRecord(r)}
 stdSync(S);save();renderHub()}
/* what the other teams did in the last call, in a short form */
function xoRecord(r){const x=S.xo,me=xoMe();
 x.last={picks:(r.picks||[]).map(p=>[p.n,p.t,p.ps,p.nm,stdR1(p.ov)]),signed:(r.signed||[]).map(s=>[s.t,s.ps,s.nm]),cut:(r.cut||[]).filter(c=>c.t!==me).length,mine:(r.picks||[]).filter(p=>p.t===me).map(p=>[p.n,p.ps,p.nm,stdR1(p.ov)])};x.kpPk=(x.kpPk||[]).concat(x.last.mine)}   /* v3.45: every pick of mine this offseason, for the KEY PLAYERS summary line */
/* one call into the league tool; entries = {picks, signs, cuts}; returns false when the tool refused (nothing changed) */
function xoCall(ent){
 const L=S.std,x=S.xo;let r;
 try{r=FULL.offseasonFull(L,Object.assign({humans:[xoMe()],hold:true,ctx:STD.newCtx()},ent||{}))}
 catch(e){notice('THAT DID NOT WORK: '+String(e&&e.message||e).replace(/^lg-full:\s*/,'').slice(0,90));return false}
 xoRecord(r);x.sel=[];x.n=30;x.flt='ALL';
 if(r.held)x.st=r.stage;else xoDone(r);
 stdSync(S);save();xoDraw();return true}
/* the offseason is over: the new season starts, the depth chart screen is the last step */
function xoDone(r){
 const L=S.std,x=S.xo,me=xoMe();
 x.info={cut:(r.cut||[]).filter(c=>c.t===me).map(c=>[c.ps,c.nm]),filled:(r.filled||[]).filter(f=>f.t===me).map(f=>[f.ps,f.nm,f.from])};
 S.season=L.ssn;S.week=0;S.w=S.l=S.t=0;S.phase='reg';S.round=0;S.over=null;S.credits+=CR_EARN.season;
 S.last='OFFSEASON - SEASON '+L.ssn+' IS READY';
 if(x.snap){stdYourSet(S,x.snap,x.sn);if(S.yp)S.yp.f=1}
 x.snap=null;x.st='depth';x.dc=null}
/* ----- the screens ----- */
function xoDraw(){
 if(lfOn())return lfDraw();   /* v2.61: a linked Full league: lf.js */
 const L=S.std;let x=S.xo;
 if(!x)x=S.xo={st:L.ph,sn:L.ssn,snap:null,sel:[],flt:'ALL',n:30,last:null,info:null,ret:{mine:[],ups:[],n:0,top:[]}};   /* an open phase with no cursor: start at the phase */
 const st=L.ph==='reg'?'depth':(x.st==='ret'&&L.ph==='dr')?'ret':L.ph;
 if(kpOn()&&(x.kpN|0)<6&&kpAuto(st))return;   /* v3.45 KEY PLAYERS: the computer's rules make the depth decisions */
 const body={ret:xoRet,dr:xoDr,fa:xoFa,cut:xoCut,depth:xoDepth}[st];
 let h;try{h=body()}catch(e){h=`<h1 class="mh">OFFSEASON</h1><p class="sm">${sc('SOMETHING WENT WRONG DRAWING THIS SCREEN. YOUR LEAGUE IS SAVED. GO BACK AND OPEN IT AGAIN.')}</p>`;console.error(e)}
 const o=$('ofs'),keep=o.scrollTop;o.innerHTML=h;show('ofs');o.scrollTop=x.keepTop?keep:0;x.keepTop=false}
function xoRet(){
 const R=S.xo.ret,mine=R.mine,sl=a=>a.map(q=>`<div class="rry"><b class="rryh">${q[0]}</b><span class="rryl"><b>${hmEsc(q[1])}</b> · ${sc(`AGE ${q[2]} · RATING ${q[3].toFixed(1)}${q[4]?' - A STARTER':' - A BACKUP'}`)}</span></div>`).join('');
 const ups=R.ups.length?`<div class="card hbw rrcard"><h3>BACKUPS MOVE UP</h3>${R.ups.map(q=>`<div class="rry"><b class="rryh">${q[0]}</b><span class="rryl"><b>${hmEsc(q[1])}</b> - ${sc(`NOW A STARTER - RATING ${q[2].toFixed(1)}`)}</span></div>`).join('')}</div>`:'';
 const all=R.top.length?`<div class="card hbw"><h3>AROUND THE LEAGUE</h3><div class="sm">${sc(`${R.n} PLAYERS RETIRED IN ALL. THE BEST OF THEM:`)}</div>${R.top.map(q=>`<div class="rry"><b class="rryh">${q[1]}</b><span class="rryl"><b>${hmEsc(q[2])}</b> - ${sc(`${hmEsc(xoNm(q[0]))} - AGE ${q[3]} - RATING ${stdR1(q[4]).toFixed(1)}`)}</span></div>`).join('')}</div>`:'';
 return xoHead('ret','RETIREMENTS')+`<div class="card hbw ${mine.length?'rrhurt':'rrcard'}"><h3>YOUR TEAM</h3>${mine.length?sl(mine):`<div class="sm">${sc('NOBODY ON YOUR TEAM RETIRED.')}</div>`}</div>${ups}${all}
 <div class="sm hbnt">${sc('NEXT IS THE DRAFT. YOU PICK WHEN IT IS YOUR TURN. THE OTHER TEAMS PICK BY THEMSELVES. YOUR LEAGUE IS SAVED AT EVERY STEP, SO YOU CAN CLOSE THE APP AND COME BACK TO THE SAME PLACE.')}</div>
 ${xoBar(`${xoRoster}<button class="btn alt" data-xa="auto">AUTO: DO THE WHOLE OFFSEASON</button><button class="btn" data-xa="next">GO TO THE DRAFT</button>`)}`}
/* v3.80: the draft's explanations fold behind (i): open on a tall screen, folded when the screen is short (a phone held sideways) so the board starts on screen */
const xoTall=()=>{try{return innerHeight>=500}catch(e){return true}};
function xoIB(){return`<button type="button" class="stI xoiB" data-xa="xoi" aria-expanded="${xoTall()?'true':'false'}" aria-controls="xoiT" aria-label="About this step"><i aria-hidden="true">i</i></button>`}
function xoI(h){return`<div class="sm xoiT" id="xoiT"${xoTall()?'':' hidden'}>${h}</div>`}
/* the other teams' picks since my last turn, as one short list */
/* v3.80: the other teams' picks since my last pick, read from the league's own draft list (dr.pk), so the list is there after a reload too (the beta check saw it empty in rounds 2 and 3) */
function xoDrOthers(){try{const L=S.std,dr=L.dr,me=xoMe();if(!dr||!dr.pk)return[];let k=-1;dr.pk.forEach((p,i)=>{if(p[0]===me)k=i});
 return dr.pk.slice(k+1).map((p,j)=>{const q=L.teams[p[0]]&&L.teams[p[0]].ro.find(z=>z.id===p[1]);return q?[k+1+j,p[0],q.ps,q.nm,stdR1(stdOv(q))]:null}).filter(Boolean)}catch(e){return[]}}
function xoLast(kind){
 const x=S.xo,l=x.last||{picks:[],signed:[]};if(kind!=='dr'&&!x.last)return'';
 const rows=kind==='dr'?xoDrOthers().map(p=>`#${p[0]+1} ${hmEsc(xoNm(p[1]))}: ${p[2]} ${hmEsc(p[3])} ${p[4].toFixed(1)}`):l.signed.filter(s=>s[0]!==xoMe()).map(s=>`${hmEsc(xoNm(s[0]))}: ${s[1]} ${hmEsc(s[2])}`);
 if(!rows.length)return'';
 const cap=rows.slice(0,12).join('<br>')+(rows.length>12?`<br>${sc('AND '+(rows.length-12)+' MORE')}`:'');
 return`<div class="card hbw"><h3>${kind==='dr'?'THE OTHER TEAMS PICKED':'THE OTHER TEAMS SIGNED'}</h3><div class="sm xolast">${cap}</div></div>`}
function xoFilter(){
 const x=S.xo;return`<div class="row xoflt">${['ALL',...STD_POS].map(k=>`<button type="button" class="btn xs ${x.flt===k?'on':'alt'}" data-xf="${k}" aria-pressed="${x.flt===k}">${k}</button>`).join('')}</div>`}
function xoDr(){
 if(kpOn())return kpDr();
 const L=S.std,x=S.xo,me=xoMe(),t=xoTeam(),N=L.teams.length,dr=L.dr,n=dr.pk.length,round=Math.floor(n/N)+1;
 const mineN=[];dr.ord.forEach((ti,i)=>{if(ti===me)for(let r=0;r<3;r++)mineN.push(r*N+i+1)});
 const done=dr.pk.filter(p=>p[0]===me).map(p=>{const q=L.teams[me].ro.find(z=>z.id===p[1]);return q?q.ps+' '+q.nm:''}).filter(Boolean);
 let list=dr.cls.map(p=>({p,g:xoGain(t,p)})).sort((a,b)=>b.g-a.g||stdOv(b.p)-stdOv(a.p));
 if(x.flt!=='ALL')list=list.filter(z=>z.p.ps===x.flt);
 const shown=list.slice(0,x.n),sel=x.sel[0];
 const rows=shown.map(z=>xoRow(z.p,{attr:'data-xp',sel:z.p.id===sel,pressed:z.p.id===sel,hint:xoHint(t,z.p)})).join('');
 const more=list.length>shown.length?`<button type="button" class="btn alt xomore" data-xa="more">SHOW MORE (${list.length-shown.length} LEFT)</button>`:'';
 const ordTxt=dr.ord.map((ti,i)=>`${i+1} ${hmEsc(xoNm(ti))}`).join(', ');
 const pick=sel&&dr.cls.find(p=>p.id===sel);
 return xoHead('dr','THE DRAFT')+`<div class="card hbw rrcard"><h3>YOUR PICK - ROUND ${round} OF 3 ${xoIB()}</h3><div class="sm">${sc(`PICK ${n+1} OF ${N*3}.`)}</div>${xoI(sc(`YOU PICK AT NUMBER ${mineN.join(', ')}. ${dr.cls.length} PLAYERS ARE LEFT ON THE BOARD, THE ONES THAT HELP YOU MOST FIRST.`)+'<br>'+sc('TAP A PLAYER, THEN PICK. THE BIG NUMBER IS HIS RATING NOW. THE STARS ARE HOW GOOD HE CAN GET. THE WORDS SAY WHAT HE WOULD BE ON YOUR TEAM.'))}${done.length?`<div class="sm">${sc('YOUR PICKS SO FAR: ')}${hmEsc(done.join(', '))}</div>`:''}</div>
 ${xoLast('dr')}
 <div class="card hbw"><h3>THE BOARD</h3>${xoFilter()}<div class="rrlist">${rows||`<div class="sm">${sc('NOBODY AT THIS POSITION IS LEFT.')}</div>`}${more}</div></div>
 <details class="card hbw xoord"><summary>${sc('THE DRAFT ORDER (WORST RECORD FIRST, EVERY ROUND)')}</summary><div class="sm">${ordTxt}</div></details>
 ${xoBar(`${xoRoster}<button class="btn alt" data-xa="auto">AUTO PICK</button><button class="btn" data-xa="pick" ${pick?'':'disabled'}>${pick?'PICK '+hmEsc(pick.nm):'PICK A PLAYER'}</button>`)}`}
function xoFa(){
 const L=S.std,x=S.xo,t=xoTeam(),me=xoMe(),mx=(L.rules.full.fa.signs|0)+xoHoles(t);
 let list=(kpOn()?kpFaBetter(t,L.fa):L.fa).map(p=>({p,g:xoGain(t,p)})).sort((a,b)=>b.g-a.g||stdOv(b.p)-stdOv(a.p));   /* v3.45 KEY PLAYERS: only the free agents who beat a key player */
 if(x.flt!=='ALL')list=list.filter(z=>z.p.ps===x.flt);
 const rows=list.map(z=>xoRow(z.p,{attr:'data-xs',sel:x.sel.includes(z.p.id),pressed:x.sel.includes(z.p.id),hint:xoHint(t,z.p)})).join('');
 return xoHead('fa','FREE AGENCY')+kpXoLines()+`<div class="card hbw rrcard"><h3>SIGN UP TO ${mx}</h3>${kpOn()?`<div class="sm">Only the free agents who are better than one of your key players are listed. The rest of your roster is filled by the computer's rules.</div>`:''}<div class="sm">${sc(`THESE ${L.fa.length} PLAYERS HAVE NO TEAM. THERE IS NO MONEY: YOU JUST SIGN THEM. THE WORSE TEAMS PICK FIRST. YOU HAVE ${t.ro.length} PLAYERS NOW AND MAY SIGN UP TO ${mx}${xoHoles(t)?' (YOU HAVE '+xoHoleList(t).join(', ')+(xoHoles(t)>1?': SIGN THEM, OR WALK-ONS FILL THE SPOTS)':': SIGN ONE, OR A WALK-ON FILLS THE SPOT)'):''}. IF YOU END UP OVER ${FULL.rosterSize(L.rules)} YOU CUT THE EXTRA ONES NEXT.`)}</div></div>
 ${xoLast('fa')}
 <div class="card hbw"><h3>THE POOL</h3>${xoFilter()}<div class="rrlist">${rows||`<div class="sm">${sc('NOBODY AT THIS POSITION.')}</div>`}</div></div>
 ${xoBar(`${xoRoster}<button class="btn alt" data-xa="skip">SKIP</button><button class="btn" data-xa="sign" ${x.sel.length?'':'disabled'}>SIGN ${x.sel.length} SELECTED</button>`)}`}
/* empty spots: how far each position is under its minimum */
/* v3.80: the empty spots by position, in words: "NO KICKER", "1 DB SHORT" */
const XO_PN={QB:'QUARTERBACK',RB:'RUNNING BACK',WR:'RECEIVER',TE:'TIGHT END',OL:'LINEMAN',DL:'DEFENSIVE LINEMAN',LB:'LINEBACKER',DB:'DEFENSIVE BACK',K:'KICKER'};
function xoHoleList(t){const m=FULL.minOf(S.std.rules),out=[];for(const ps in m){const c=t.ro.filter(p=>p.ps===ps).length,h=m[ps]-c;if(h>0)out.push(c===0?'NO '+(XO_PN[ps]||ps)+(h>1?'S ('+h+' NEEDED)':''):h+' '+ps+' SHORT')}return out}
function xoHoles(t){const m=FULL.minOf(S.std.rules);let h=0;for(const ps in m)h+=Math.max(0,m[ps]-t.ro.filter(p=>p.ps===ps).length);return h}
/* how many players the roster check takes off: every position counts at least at its minimum (the tool's own rule) */
function xoSurplus(t){const m=FULL.minOf(S.std.rules);let n=-FULL.rosterSize(S.std.rules);for(const ps in m)n+=Math.max(t.ro.filter(p=>p.ps===ps).length,m[ps]);return n}
/* AUTO CUT = the computer teams' rule: the lowest value above the position's minimum, one at a time */
function xoAutoCut(t){const L=S.std,m=FULL.minOf(L.rules),left={},out=[];for(const ps in m)left[ps]=t.ro.filter(p=>p.ps===ps).length;
 for(let k=xoSurplus(t);k>0;k--){const c=t.ro.filter(p=>left[p.ps]>m[p.ps]&&!out.includes(p)).sort((a,b)=>xoV(a)-xoV(b)||(a.id<b.id?-1:1))[0];if(!c)break;out.push(c);left[c.ps]--}
 return out.map(p=>p.id)}
function xoCutOK(t,p,sel){const m=FULL.minOf(S.std.rules)[p.ps],c=t.ro.filter(q=>q.ps===p.ps).length,s=sel.filter(id=>t.ro.find(q=>q.id===id&&q.ps===p.ps)).length;return sel.includes(p.id)||c-s>m}
function xoCut(){
 const L=S.std,x=S.xo,t=xoTeam(),size=FULL.rosterSize(L.rules),sur=xoSurplus(t);
 const rows=STD_POS.map(ps=>{const l=t.ro.filter(p=>p.ps===ps).sort((a,b)=>a.sl-b.sl);
  return`<div class="sm xogrp">${sc(ps)}</div>`+l.map(p=>{const ok=xoCutOK(t,p,x.sel);return xoRow(p,{attr:'data-xc',sel:x.sel.includes(p.id),pressed:x.sel.includes(p.id),dis:!ok,tag:p.sl<(STD_NS[p.ps]||1)?'STARTER':'BACKUP'})}).join('')}).join('');
 return xoHead('cut','ROSTER CHECK')+`<div class="card hbw rrcard"><h3>CUT ${sur} PLAYER${sur>1?'S':''}</h3>${xoHoles(t)?`<div class="sm">${sc(`YOU HAVE ${xoHoleList(t).join(', ')}. ${xoHoles(t)>1?'WALK-ONS FILL THOSE SPOTS':'A WALK-ON FILLS THAT SPOT'}, SO ${sur>1?'CUT '+sur+' PLAYERS':'CUT 1 PLAYER'} TO MAKE ROOM.`)}</div>`:''}<div class="sm">${sc(`YOU HAVE ${t.ro.length} PLAYERS AND A TEAM KEEPS ${size}${xoHoles(t)?', COUNTING THE WALK-ON'+(xoHoles(t)>1?'S':''):''}. TAP THE ${sur} PLAYER${sur>1?'S':''} TO CUT. EVERY POSITION KEEPS ITS MINIMUM, SO SOME PLAYERS CANNOT BE PICKED. CUT PLAYERS GO BACK TO THE FREE AGENT POOL. AUTO CUTS THE ONES THE TEAM NEEDS LEAST.`)}</div><div class="sm">${sc(`SELECTED ${x.sel.length} OF ${sur}`)}</div></div>
 ${xoLast('fa')}
 <div class="card hbw"><div class="rrlist">${rows}</div></div>
 ${xoBar(`${xoRoster}<button class="btn alt" data-xa="autocut">AUTO CUT</button><button class="btn" data-xa="cut" ${x.sel.length===sur?'':'disabled'}>CUT ${x.sel.length} SELECTED</button>`)}`}
/* the depth chart: my own order for each position (the first ones start). Kept in S.xo.dc until I save it. */
function xoDcOf(t){const o={};for(const ps of STD_POS)o[ps]=t.ro.filter(p=>p.ps===ps).sort((a,b)=>a.sl-b.sl).map(p=>p.id);return o}
const xoDcSame=(a,b)=>STD_POS.every(ps=>a[ps].join()===b[ps].join());
function xoDepth(){
 const L=S.std,x=S.xo,t=xoTeam(),cur=xoDcOf(t);if(!x.dc)x.dc=cur;const dc=x.dc,ch=!xoDcSame(dc,cur),info=x.info||{cut:[],filled:[]};
 const byId={};for(const p of t.ro)byId[p.id]=p;
 const grp=STD_POS.filter(ps=>!kpOn()||KP_ONE.includes(ps)).map(ps=>{const ids=dc[ps],ns=STD_NS[ps]||1;   /* v3.45 KEY PLAYERS: the key positions only; the line and the defense are best first */
  return`<div class="card hbw"><h3>${RR_FULL[ps]}${ns>1?'S':''}</h3>`+ids.map((id,i)=>{const p=byId[id];if(!p)return'';
   return`${i===ns?`<div class="sm xogrp">${sc('BACKUPS')}</div>`:''}<div class="xodr"><span class="xomvb"><button type="button" class="btn xs alt xomv" data-xm="${ps}:${i}:-1" aria-label="MOVE ${hmEsc(p.nm)} UP" ${i?'':'disabled'}>^</button><button type="button" class="btn xs alt xomv" data-xm="${ps}:${i}:1" aria-label="MOVE ${hmEsc(p.nm)} DOWN" ${i<ids.length-1?'':'disabled'}>v</button></span><span class="rrw xodrp"><span class="rrp">${ps}</span><span class="rrm"><b class="rrn">${hmEsc(p.nm)}</b><small>${sc(`AGE ${p.ag|0} - ${i<ns?'STARTS':'BACKUP'}`)}</small><span class="rrx">${xoStars(p)}</span></span><span class="rro"><b>${stdR1(stdOv(p)).toFixed(1)}</b></span></span></div>`}).join('')+'</div>'}).join('');
 const walk=info.filled.length?`<div class="sm">${sc('ADDED TO FILL EMPTY SPOTS: ')}${hmEsc(info.filled.map(f=>f[0]+' '+f[1]+(f[2]==='walkon'?' (WALK-ON)':'')).join(', '))}</div>`:'';
 const cuts=info.cut.length?`<div class="sm">${sc('YOU CUT: ')}${hmEsc(info.cut.map(c=>c[0]+' '+c[1]).join(', '))}${info.filled.some(f=>f[2]==='walkon')?sc(' (TO MAKE ROOM FOR THE WALK-ON)'):''}</div>`:`<div class="sm">${sc('ROSTER CHECK: NOBODY HAD TO BE CUT.')}</div>`;
 return xoHead('depth','DEPTH CHART')+kpXoLines()+`<div class="card hbw rrcard"><h3>SEASON ${L.ssn} STARTS NEXT</h3><div class="sm">${sc(`YOUR ROSTER IS SET AT ${t.ro.length} PLAYERS. THE BEST PLAYER AT EACH POSITION STARTS. YOU CAN CHANGE WHO STARTS (^ MOVES A PLAYER UP, v DOWN), OR KEEP BEST FIRST. YOU CAN ONLY DO THIS NOW, BEFORE GAME 1.`)}</div>${cuts}${walk}
 <div class="sm hbnt">${sc('CREDITS ONLY HELP STARTERS. IF YOU MOVE A PLAYER YOU UPGRADED DOWN TO THE BENCH, THE CREDITS YOU SPENT ON HIM HELP NOBODY. EXPERIENCE (XP) IS ONLY EARNED BY STARTERS.')}</div></div>
 ${grp}
 ${xoBar(`${xoRoster}<button class="btn alt" data-xa="best">${ch?'BEST FIRST: START SEASON '+L.ssn:'KEEP BEST FIRST'}</button>${ch?`<button class="btn" data-xa="savedc">SAVE MY ORDER: START SEASON ${L.ssn}</button>`:`<button class="btn" data-xa="best2">START SEASON ${L.ssn}</button>`}`)}`}
/* the depth chart is final: nothing more to do, the season starts */
function xoFinish(order){
 const L=S.std,me=xoMe();
 if(order&&kpOn()){try{FULL.depthWith(L,[{t:me,auto:true}])}catch(e){quiet('full:xoFinish',e)}}   /* v3.45: the line and the defense best first, then my order for the key positions */
 if(order){try{FULL.depthWith(L,[{t:me,order}])}catch(e){notice('THAT ORDER DID NOT WORK: '+String(e&&e.message||e).replace(/^lg-full:\s*/,'').slice(0,80));return}}
 else{try{FULL.depthWith(L,[{t:me,auto:true}])}catch(e){quiet('full:xoFinish',e)}}
 S.xo=null;stdSync(S);save();renderHub()}
/* ----- taps ----- */
$('ofs').onclick=e=>{
 if(lfFull()||LF.depth)return lfTap(e);   /* v2.61: a linked Full league */
 const b=e.target.closest('button');if(!b||b.disabled||!xoFull())return;const d=b.dataset,x=S.xo,L=S.std,me=xoMe();if(!x)return;
 const redraw=()=>{x.keepTop=true;xoDraw()};
 if(d.xa==='roster'){openRoster();return}
 if(d.xa==='next'){x.st='dr';save();xoDraw();return}
 if(d.xa==='auto'&&L.ph==='dr'&&x.st==='ret'||d.xa==='auto'&&x.st==='ret'){   /* the whole offseason by itself, my team included */
  let r;try{r=FULL.offseasonFull(L,{ctx:STD.newCtx()})}catch(er){notice('THAT DID NOT WORK');return}
  xoRecord(r);xoDone(r);stdSync(S);save();xoDraw();return}
 if(d.xa==='auto'){xoCall({picks:kpOn()?[{t:me,id:null},{t:me,id:null},{t:me,id:null}]:[{t:me,id:null}]});return}   /* AUTO PICK (v3.45 KEY PLAYERS: PICK FOR ME, all three rounds) */
 if(d.xa==='pick'){const id=x.sel[0];if(id)xoCall({picks:kpOn()?[{t:me,id},{t:me,id:null},{t:me,id:null}]:[{t:me,id}]});return}   /* v3.45 KEY PLAYERS: rounds 2 and 3 picked for me */
 if(d.xa==='xoi'){const t=$('xoiT');if(t){t.hidden=!t.hidden;b.setAttribute('aria-expanded',t.hidden?'false':'true')}return}
 if(d.xa==='more'){x.n+=40;redraw();return}
 if(d.xa==='skip'){xoCall({signs:[{t:me,ids:[]}]});return}
 if(d.xa==='sign'){if(x.sel.length)xoCall({signs:[{t:me,ids:x.sel.slice()}]});return}
 if(d.xa==='autocut'){xoCall({cuts:[{t:me,ids:xoAutoCut(xoTeam())}]});return}
 if(d.xa==='cut'){xoCall({cuts:[{t:me,ids:x.sel.slice()}]});return}
 if(d.xa==='best'||d.xa==='best2'){xoFinish(null);return}
 if(d.xa==='savedc'){const o={};for(const ps of STD_POS)if(x.dc[ps].join()!==xoDcOf(xoTeam())[ps].join())o[ps]=x.dc[ps];xoFinish(o);return}
 if(d.xf){x.flt=d.xf;x.n=30;redraw();return}
 if(d.xp){x.sel=[d.xp];redraw();return}
 if(d.xs){const i=x.sel.indexOf(d.xs),mx=(L.rules.full.fa.signs|0)+xoHoles(xoTeam());if(i>=0)x.sel.splice(i,1);else if(x.sel.length<mx)x.sel.push(d.xs);else notice('YOU CAN SIGN UP TO '+mx);save();redraw();return}
 if(d.xc){const t=xoTeam(),p=t.ro.find(q=>q.id===d.xc),sur=xoSurplus(t),i=x.sel.indexOf(d.xc);
  if(i>=0)x.sel.splice(i,1);else if(p&&x.sel.length<sur&&xoCutOK(t,p,x.sel))x.sel.push(d.xc);else if(p&&x.sel.length>=sur)notice('CUT '+sur+' PLAYERS, NO MORE');else notice('THAT POSITION IS AT ITS MINIMUM');
  save();redraw();return}
 if(d.xm){const[ps,i,s]=d.xm.split(':'),k=+i,j=k+ +s,a=x.dc[ps];if(a&&j>=0&&j<a.length){[a[k],a[j]]=[a[j],a[k]];save();redraw()}return}
}

/* ----- UPGRADE TO FULL (SETTINGS > LEAGUE of a Standard league): one way, only when the season is over or before game 1 ----- */
const xoCanUp=L=>!!L&&L.dp==='std'&&(L.ph==='done'||(L.ph==='reg'&&!L.wk&&!(L.res&&L.res.length)&&!L.po));
function xoUpCard(){
 const L=S.std,ok=xoCanUp(L),ask=HS.upg&&ok;
 return`<div class="card hbw"><h3>FULL LEAGUE</h3><div class="sm">${sc('A FULL LEAGUE HAS 40 PLAYERS A TEAM: BACKUPS FOR EVERY STARTER, A DRAFT AND FREE AGENCY EVERY OFFSEASON. YOUR TEAMS, RECORDS, HISTORY AND PLAYERS STAY AS THEY ARE.')}</div>
 ${ask?`<p class="sm" role="alert">${sc('THIS ADDS BACKUPS TO EVERY TEAM AND TURNS ON THE DRAFT AND FREE AGENCY. IT CANNOT BE UNDONE.')}</p><div class="row"><button class="btn" data-hs="upgyes">YES, UPGRADE</button><button class="btn alt" data-hs="upgno">NO</button></div>`
  :`<div class="row"><button class="btn alt" data-hs="upg" ${ok?'':'disabled'}>UPGRADE TO FULL</button></div>${ok?'':`<div class="sm spdn">${sc('YOU CAN UPGRADE BEFORE GAME 1 OR WHEN THE SEASON IS OVER.')}</div>`}`}</div>`}
function xoUpTap(a){
 if(a==='upg'){HS.upg=true;openSet();return}
 if(a==='upgno'){HS.upg=false;openSet();return}
 const L=S.std;HS.upg=false;
 if(!xoCanUp(L)){notice('You can upgrade before game 1 or when the season is over');openSet();return}
 const up0=L.rules&&L.rules.up?JSON.parse(JSON.stringify(L.rules.up)):null;   /* v2.94: the league keeps its own upgrade rules (and its AI TRAINING level); one without rules.up stays on the old ones until its next offseason */
 try{FULL.upgradeToFull(L,{rules:FULL_RULES,ctx:STD.newCtx()});if(up0)L.rules.up=up0;else delete L.rules.up}catch(e){notice('COULD NOT UPGRADE: '+String(e&&e.message||e).replace(/^lg-full:\s*/,'').slice(0,80));openSet();return}
 stdSync(S);save();try{saveNow()}catch(e){quiet('full:xoUpTap',e)}openSet();notice('Your league is a full league now. Every team has 40 players.')}

/* ----- v3.45 KEY PLAYERS in a solo Full offseason ----- */
/* round 1: a short board (the 5 prospects who help most) and PICK FOR ME; rounds 2 and 3 go to the computer's pick-for-me (one summary line later) */
function kpDr(){
 const L=S.std,x=S.xo,me=xoMe(),t=xoTeam(),dr=L.dr,sel=x.sel[0];
 const list=dr.cls.map(p=>({p,g:xoGain(t,p)})).sort((a,b)=>b.g-a.g||stdOv(b.p)-stdOv(a.p)).slice(0,5);
 const rows=list.map(z=>xoRow(z.p,{attr:'data-xp',sel:z.p.id===sel,pressed:z.p.id===sel,hint:xoHint(t,z.p)})).join('');
 const pick=sel&&dr.cls.find(p=>p.id===sel);
 return xoHead('dr','THE DRAFT')+`<div class="card hbw rrcard"><h3>YOUR FIRST-ROUND PICK</h3><div class="sm">The 5 players who would help your team most. Pick one, or let the computer pick. Rounds 2 and 3 are picked for you.</div></div>
 ${xoLast('dr')}<div class="card hbw"><div class="rrlist">${rows}</div></div>
 ${xoBar(`${xoRoster}<button class="btn alt" data-xa="auto">PICK FOR ME</button><button class="btn" data-xa="pick" ${pick?'':'disabled'}>${pick?'PICK '+hmEsc(pick.nm):'PICK A PLAYER'}</button>`)}`}
/* the steps the game takes by itself; returns true when it moved on (xoCall draws again) */
function kpAuto(st){const L=S.std,x=S.xo,me=xoMe(),t=xoTeam();x.kpN=(x.kpN|0)+1;   /* a guard: at most a few steps in a row */
 try{
  if(st==='dr'){const N=L.teams.length,round=Math.floor(L.dr.pk.length/N)+1;if(round>=2)return xoCall({picks:[{t:me,id:null},{t:me,id:null}]})}
  if(st==='fa'&&!kpFaBetter(t,L.fa).length){x.kpFa='No free agent beats your key players. The computer signed your depth.';return xoCall({signs:[{t:me,wish:kpFaWish(t,L)}]})}
  if(st==='cut'){x.kpCut=1;return xoCall({cuts:[{t:me,ids:kpAutoCut(t)}]})}
 }finally{x.kpN=Math.max(0,(x.kpN|0)-1)}
 return false}
/* what the game did for me, as short lines on the next screens */
function kpXoLines(){if(!kpOn()||!S.xo)return'';const x=S.xo,me=xoMe(),L=S.std,a=[];
 const mine=(x.kpPk||[]).slice().sort((a,b)=>a[0]-b[0]).map(p=>p[1]+' '+p[2]);
 if(mine.length>1)a.push('Draft: '+mine[0]+'. Rounds 2 and 3, picked for you: '+mine.slice(1).join(', ')+'.');
 if(x.kpFa)a.push(x.kpFa);if(x.kpCut)a.push('Roster check: the computer cut the players your team needs least. No key player was cut.');
 return a.length?`<div class="card hbw rrcard">${a.map(s=>`<div class="sm">${hmEsc(s)}</div>`).join('')}</div>`:''}
