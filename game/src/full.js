/* ---------- v2.60 FULL LEAGUE (a Standard league record with dp 'full': 40 players a team, a draft, free agency and a roster check every offseason; lg-full.js 1.3 does the work, this file is the screens).
   The league record S.std is the only thing that holds the offseason: L.ph is 'done' (season over), 'dr' (draft), 'fa' (free agency), 'cut' (roster check), then 'reg' again; L.dr holds the picks so far. The call is always hold mode (FULL.offseasonFull with humans [me], hold true):
   the other teams act by themselves up to my turn and the call stops at my turn. Every step saves, so closing the app goes on at the same turn.
   S.xo is the screen cursor (saved with the league): { st: 'ret' | 'dr' | 'fa' | 'cut' | 'depth', sn: the season just played, snap: my roster before, ret: the retirement report, sel, flt, n, last: what the other teams did in the last call, info, dc: my depth chart being edited }.
   While S.xo or an open phase exists the hub is this screen (renderHub). During the offseason a roster may have holes: the adapter (stdSync) is built tolerantly and the hub is never drawn. A linked (account) Full league runs its offseason in the cloud instead: lf.js (v2.61). ---------- */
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
/* v6.20 (#641): the order of the draft page and of PICK FOR ME: who would start, then who would be a good backup, each by what he brings; then the others by what they can become, where the team has room. A kicker only when one is missing */
const xoTier=(t,p)=>{const h=xoHint(t,p);return h==='FILLS A HOLE'?0:p.ps==='K'?9:h==='WOULD START'?1:h==='GOOD BACKUP'?2:3};
const xoDraftOrder=(t,a)=>{const n=ps=>t.ro.filter(q=>q.ps===ps).length-(FULL.minOf(S.std.rules)[ps]||1);return a.map(p=>({p,k:xoTier(t,p),g:xoGain(t,p),r:n(p.ps)})).sort((x,y)=>x.k-y.k||(x.k===3?stdStars(y.p.pt)-stdStars(x.p.pt)||x.r-y.r:y.g-x.g)||stdOv(y.p)-stdOv(x.p)||(x.p.id<y.p.id?-1:1)).map(z=>z.p)};
/* what a man on the bench is worth keeping for: his rating and half of what he can still become; the spots that count more stay out of it. A kicker too many is worth nothing */
const xoKeep=p=>{const o=stdOv(p);return o+.5*Math.max(0,p.pt-o)};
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
 x.last={picks:(r.picks||[]).map(p=>[p.n,p.t,p.ps,p.nm,stdR1(p.ov)]),signed:(r.signed||[]).map(s=>[s.t,s.ps,s.nm]),cut:(r.cut||[]).filter(c=>c.t!==me).length,mine:(r.picks||[]).filter(p=>p.t===me).map(p=>[p.n,p.ps,p.nm,stdR1(p.ov)])};x.kpPk=(x.kpPk||[]).concat(x.last.mine);x.sgn=(x.sgn||[]).concat((r.signed||[]).filter(s=>s.t===me).map(s=>[s.ps,s.nm]))}   /* v3.45: every pick of mine this offseason, for the KEY PLAYERS summary line */
/* one call into the league tool; entries = {picks, signs, cuts}; returns false when the tool refused (nothing changed) */
function xoCall(ent){
 const L=S.std,x=S.xo,ov=xoOvs();let r;
 try{r=FULL.offseasonFull(L,Object.assign({humans:[xoMe()],hold:true,ctx:STD.newCtx()},ent||{}))}
 catch(e){notice('THAT DID NOT WORK: '+String(e&&e.message||e).replace(/^lg-full:\s*/,'').slice(0,90));return false}
 xoRecord(r);x.sel=[];x.n=30;x.flt='ALL';
 if(r.held)x.st=r.stage;else xoDone(r,ov);
 stdSync(S);save();xoDraw();return true}
/* the offseason is over: the new season starts, the depth chart screen is the last step */
const xoOvs=()=>{const o={};for(const p of xoTeam().ro)o[p.id]=stdR1(stdOv(p));return o};   /* v6.11: the ratings before the call, for the men who are cut (YOUR NEW TEAM) */
function xoDone(r,ov){
 const L=S.std,x=S.xo,me=xoMe();
 x.info={cut:(r.cut||[]).filter(c=>c.t===me).map(c=>[c.ps,c.nm,ov&&ov[c.id]!=null?ov[c.id]:null]),filled:(r.filled||[]).filter(f=>f.t===me).map(f=>[f.ps,f.nm,f.from])};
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
 try{XOP.solo(st)}catch(e){console.error(e);try{errPush('OFFSEASON PAGE '+st+': '+String(e&&e.message||e).slice(0,90))}catch(x2){quiet('full:xoDraw',x2)}XOP.msg('Something went wrong drawing this page. Your league is saved. Go HOME and open it again.')}}   /* v6.11: the pages are xop.js */
/* empty spots: how far each position is under its minimum */
const XO_PN={QB:'QUARTERBACK',RB:'RUNNING BACK',WR:'RECEIVER',TE:'TIGHT END',OL:'LINEMAN',DL:'DEFENSIVE LINEMAN',LB:'LINEBACKER',DB:'DEFENSIVE BACK',K:'KICKER'};
function xoHoles(t){const m=FULL.minOf(S.std.rules);let h=0;for(const ps in m)h+=Math.max(0,m[ps]-t.ro.filter(p=>p.ps===ps).length);return h}
/* how many players the roster check takes off: every position counts at least at its minimum (the tool's own rule) */
function xoSurplus(t){const m=FULL.minOf(S.std.rules);let n=-FULL.rosterSize(S.std.rules);for(const ps in m)n+=Math.max(t.ro.filter(p=>p.ps===ps).length,m[ps]);return n}
/* AUTO CUT = the computer teams' rule: the lowest value above the position's minimum, one at a time */
function xoAutoCut(t){const L=S.std,m=FULL.minOf(L.rules),left={},out=[];for(const ps in m)left[ps]=t.ro.filter(p=>p.ps===ps).length;
 for(let k=xoSurplus(t);k>0;k--){const K=p=>p.ps==='K'?0:p.sl<(STD_NS[p.ps]||1)?2:1,c=t.ro.filter(p=>left[p.ps]>m[p.ps]&&!out.includes(p)).sort((a,b)=>K(a)-K(b)||xoKeep(a)-xoKeep(b)||(a.id<b.id?-1:1))[0];if(!c)break;out.push(c);left[c.ps]--}
 return out.map(p=>p.id)}
function xoCutOK(t,p,sel){const m=FULL.minOf(S.std.rules)[p.ps],c=t.ro.filter(q=>q.ps===p.ps).length,s=sel.filter(id=>t.ro.find(q=>q.id===id&&q.ps===p.ps)).length;return sel.includes(p.id)||c-s>m}
/* the depth chart: my own order for each position (the first ones start). Kept in S.xo.dc until the season starts. */
function xoDcOf(t){const o={};for(const ps of STD_POS)o[ps]=t.ro.filter(p=>p.ps===ps).sort((a,b)=>a.sl-b.sl).map(p=>p.id);return o}
const xoDcSame=(a,b)=>STD_POS.every(ps=>a[ps].join()===b[ps].join());
/* the depth chart is final: nothing more to do, the season starts */
function xoFinish(order){
 const L=S.std,me=xoMe();
 if(order&&kpOn()){try{FULL.depthWith(L,[{t:me,auto:true}])}catch(e){quiet('full:xoFinish',e)}}   /* v3.45: the line and the defense best first, then my order for the key positions */
 if(order){try{FULL.depthWith(L,[{t:me,order}])}catch(e){notice('THAT ORDER DID NOT WORK: '+String(e&&e.message||e).replace(/^lg-full:\s*/,'').slice(0,80));return}}
 else{try{FULL.depthWith(L,[{t:me,auto:true}])}catch(e){quiet('full:xoFinish',e)}}
 S.xo=null;stdSync(S);save();renderHub()}
$('ofs').onclick=e=>{if(xoFull()||lfFull())XOP.tap(e)};

/* ----- UPGRADE TO FULL (SETTINGS > LEAGUE of a Standard league): one way, only when the season is over or before game 1 ----- */
const xoCanUp=L=>!!L&&L.dp==='std'&&(L.ph==='done'||(L.ph==='reg'&&!L.wk&&!(L.res&&L.res.length)&&!L.po));
function xoUpTap(){const L=S.std;
 if(!xoCanUp(L)){notice('You can upgrade before game 1 or when the season is over');openSet();return}
 const up0=L.rules&&L.rules.up?JSON.parse(JSON.stringify(L.rules.up)):null;   /* v2.94: the league keeps its own upgrade rules (and its AI TRAINING level); one without rules.up stays on the old ones until its next offseason */
 try{FULL.upgradeToFull(L,{rules:FULL_RULES,ctx:STD.newCtx()});if(up0)L.rules.up=up0;else delete L.rules.up}catch(e){notice('COULD NOT UPGRADE: '+String(e&&e.message||e).replace(/^lg-full:\s*/,'').slice(0,80));openSet();return}
 stdSync(S);save();try{saveNow()}catch(e){quiet('full:xoUpTap',e)}openSet();notice('Your league is a full league now. Every team has 40 players.')}

/* ----- v3.45 KEY PLAYERS in a solo Full offseason ----- */
/* the steps the game takes by itself; returns true when it moved on (xoCall draws again) */
function kpAuto(st){const L=S.std,x=S.xo,me=xoMe(),t=xoTeam();x.kpN=(x.kpN|0)+1;   /* a guard: at most a few steps in a row */
 try{
  if(st==='dr'){const N=L.teams.length,round=Math.floor(L.dr.pk.length/N)+1;if(round>=2)return xoCall({picks:[{t:me,id:null},{t:me,id:null}]})}
  if(st==='fa'&&!kpFaBetter(t,L.fa).length)return xoCall({signs:[{t:me,wish:kpFaWish(t,L)}]})
  if(st==='cut')return xoCall({cuts:[{t:me,ids:kpAutoCut(t)}]})
 }finally{x.kpN=Math.max(0,(x.kpN|0)-1)}
 return false}
