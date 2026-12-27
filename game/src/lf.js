/* ---------- v2.61 LINKED FULL LEAGUES (src/lf.js). A Full league in the account (friends join it by code like any linked league) has the same season as before; its offseason runs
   in the cloud with lg-cloud 1.2 and lg-full 1.4. The commissioner runs ONE STEP at a time (OPEN THE OFFSEASON, DRAFT, FREE AGENCY, ROSTER CHECK, each with ADVANCE or ADVANCE + AUTO FOR ANYONE WAITING);
   every human makes his own entries on his own phone first: DRAFT = a wish list (best first, empty = pick for me), FREE AGENCY = a wish list (empty = SKIP), ROSTER CHECK = exactly his cuts (or AUTO CUT).
   An entry is saved into MY team document (LNC.saveEntries). Phones just refresh (SYNC NOW, and the listener on the league document). The depth chart is set before game 1 only (my team document, ro with the same players).
   The solo Full offseason (full.js) is untouched: it is used for every Full league without S.lnk. k.of = my entries as the cloud has them, k.es = who has made theirs (both come with every pull, lfEntries). ---------- */
const LF={s:null,st:null,sn:null,sel:[],flt:'ALL',n:30,busy:false,msg:'',com:'',keep:false,depth:false,dc:null};
const lfFull=()=>!!(S&&S.lnk&&S.std&&S.std.dp==='full');
const lfOn=()=>lfFull()&&(S.std.ph==='dr'||S.std.ph==='fa'||S.std.ph==='cut');
const lfMe=()=>S.stm|0;
const lfWord={dr:'DRAFT',fa:'FREE AGENCY',cut:'ROSTER CHECK'};
/* after every pull: my entries and everybody's state, from the documents just read */
function lfEntries(s,meta,L,parts){
 const k=s.lnk;
 if(!LNC.inOffseason(meta)){delete k.of;delete k.es;return}
 try{
  const d=parts.teamDocs[k.idx],of=d&&d.of&&d.of.s===meta.season?d.of:{},o={};
  ['dr','fa','cut'].forEach(f=>{if(Array.isArray(of[f]))o[f]=of[f].slice(0,200)});k.of=o;
  const es=LNC.entryStatus(meta,L,parts.teamDocs,parts.slots);
  k.es={stage:es.stage,label:es.label,waiting:es.waiting,rows:es.rows.map(r=>({t:r.t,nm:r.nm,pn:String((parts.slots[String(r.t)]||{}).nm||'').slice(0,40),state:r.state,n:r.n|0,bad:r.bad?1:0,sur:r.surplus|0}))}}
 catch(e){k.of=k.of||{};k.es=null}}
const lfIn=st=>!!(S.lnk.of&&Array.isArray(S.lnk.of[st]));
const lfCutNeed=()=>{try{return LNC.cutCheck(S.std,lfMe(),[]).surplus}catch(e){return 0}};
/* the screen cursor: the working list, kept while the phase and the season stay the same */
function lfInit(){
 const L=S.std;
 if(LF.s!==S||LF.st!==L.ph||LF.sn!==L.ssn){
  LF.s=S;LF.st=L.ph;LF.sn=L.ssn;LF.flt='ALL';LF.n=30;LF.msg='';LF.com='';LF.busy=false;
  const of=S.lnk.of&&S.lnk.of[L.ph];LF.sel=Array.isArray(of)?of.slice():[]}}
const lfSteps=cur=>`<div class="sm xost">${sc(['dr','fa','cut'].map(k=>k===cur?'['+lfWord[k]+']':lfWord[k]).join(' &gt; '))}</div>`;
const lfHead=(cur,title)=>`<h1 class="mh">${sc(title)}</h1><div class="sm">${sc(`${hmEsc(S.std.nm)} - SEASON ${S.std.ssn} OFFSEASON - ${hmEsc(S.name)} - LINKED LEAGUE`)}</div>${lfSteps(cur)}`;
const lfFilter=()=>`<div class="row xoflt">${['ALL',...STD_POS].map(k=>`<button type="button" class="btn xs ${LF.flt===k?'on':'alt'}" data-lff="${k}" aria-pressed="${LF.flt===k}">${k}</button>`).join('')}</div>`;
const lfBar=h=>`<div class="abar">${h}</div>`;
const lfBtn=(a,t,cls,x)=>`<button type="button" class="btn ${cls||''}" data-lf="${a}" ${x||''}>${t}</button>`;
const lfMine=()=>xoTeam();
/* what each person has done (the same rows HQ shows) */
function lfWhat(st,r){
 if(st==='dr')return r.state==='in'?(r.n?'WISH LIST OF '+r.n:'PICK FOR HIM EVERY TURN'):'NO WISH LIST YET';
 if(st==='fa')return r.state==='in'?(r.n?'WISH LIST OF '+r.n:'SIGNS NOBODY'):'NO WISH LIST YET';
 if(r.state==='none')return'NOTHING TO CUT';
 if(r.state==='in')return'CUTS '+r.n;
 return(r.bad?'The cut list does not fit. ':'')+'Must cut '+r.sur}
function lfRows(){
 const es=S.lnk.es;if(!es||es.stage!==S.std.ph)return'';
 if(!es.rows.length)return`<div class="sm">${sc('NO TEAM BELONGS TO A PERSON YET: THE COMPUTER RUNS EVERY TEAM.')}</div>`;
 return es.rows.map(r=>`<div class="rry"><b class="rryh">${r.state==='in'?'IN':r.state==='none'?'OK':'...'}</b><span class="rryl"><b>${hmEsc(r.pn||r.nm)}</b> - ${sc(`${hmEsc(r.nm)} - ${lfWhat(es.stage,r)}`)}</span></div>`).join('')}
/* my own status and the others: "entries in" or "waiting for the commissioner" */
function lfStatus(){
 const L=S.std,k=S.lnk,st=L.ph,es=k.es&&k.es.stage===st?k.es:null,tot=es?es.rows.length:0,inn=es?es.rows.filter(r=>r.state==='in'||r.state==='none').length:0;
 let mine;
 if(st==='cut'&&!lfCutNeed())mine='Your roster is at its size. You have nothing to cut.';
 else if(lfIn(st))mine=st==='dr'?(k.of.dr.length?`Your wish list is in (${k.of.dr.length} players).`:'Your entry is in: the computer picks for you every turn.'):st==='fa'?(k.of.fa.length?`Your wish list is in (${k.of.fa.length} players).`:'Your entry is in: you sign nobody.'):`Your cuts are in (${k.of.cut.length} players).`;
 else mine=`You have not made your ${st==='cut'?'CUTS':'ENTRY'} yet. The ${lfWord[st]} stops at your team until you do, or until the commissioner uses auto for anyone waiting.`;
 const all=es&&es.waiting===0,wait=lnIsCommish(S)?'':all?'All entries are in. Waiting for the commissioner to run the '+lfWord[st]+'.':'Waiting for '+(es?es.waiting:'The other')+' entr'+(es&&es.waiting===1?'y':'ies')+' and for the commissioner.';
 const synced=`LAST SYNCED ${lnClock(k.lastSync)}${k.err?' - '+hmEsc(k.err):''}`;
 return`<div class="card hbw rrcard"><h3>${lfWord[st]} ENTRIES</h3><div class="sm" role="status">${sc(`${mine}`)}</div>
 ${es?`<div class="sm">${sc(`${inn} OF ${tot} ENTRIES ARE IN. ${wait}`)}</div>`:`<div class="sm">${sc(wait||'')}</div>`}
 ${lfRows()}
 ${LF.msg?`<div class="sm" style="color:var(--c-acc)" role="status">${sc(hmEsc(LF.msg))}</div>`:''}
 <div class="sm">${sc(synced)}</div>
 <div class="row">${lfBtn('sync','SYNC NOW','xs alt',LF.busy||LNK.busy?'disabled':'')}${lfIn(st)&&!(st==='cut'&&!lfCutNeed())?lfBtn('undo','TAKE BACK MY ENTRY','xs alt',LF.busy?'disabled':''):''}</div></div>`}
/* the commissioner's card: one step at a time */
function lfCom(){
 if(!lnIsCommish(S))return'';
 const st=S.std.ph,b=LNA.busy,d=b?'disabled':'';
 return`<div class="card hbw"><h3>COMMISSIONER: ${lfWord[st]}</h3><div class="sm">${sc(`ADVANCE RUNS THE ${lfWord[st]} WITH THE ENTRIES THERE ARE. IT STOPS AT A PERSON WITH NO ENTRY. ADVANCE + AUTO FOR ANYONE WAITING PICKS FOR THOSE TEAMS LIKE COMPUTER TEAMS. EVERYTHING IS SAVED TO THE CLOUD.`)}</div>
 ${b?`<p class="sm">${sc('WORKING...')}</p>`:''}${!b&&(LF.com||LNA.msg)?`<p class="sm" style="color:var(--c-acc)" role="status">${sc(hmEsc(LF.com||LNA.msg))}</p>`:''}
 <div class="row">${lfBtn('step','ADVANCE: '+lfWord[st],'',d)}${lfBtn('stepauto','ADVANCE + AUTO FOR ANYONE WAITING','alt',d)}</div></div>`}
/* ----- the screens ----- */
function lfDraw(){
 if(!lfOn()&&LF.depth&&lfDepthOK())return lfDepthDraw();
 if(!lfOn())return;
 lfInit();
 const st=S.std.ph;let h;
 try{kpLfAuto(st)}catch(e){quiet('lf:lfDraw',e)}   /* v3.45 KEY PLAYERS: the auto entries (free agency when nobody beats a key player, AUTO CUT) */
 try{h=st==='dr'?lfDr():st==='fa'?lfFa():lfCut()}
 catch(e){h=`<h1 class="mh">OFFSEASON</h1><p class="sm">${sc('SOMETHING WENT WRONG DRAWING THIS SCREEN. YOUR LEAGUE IS SAVED. TAP SYNC NOW OR OPEN THE LEAGUE AGAIN.')}</p><div class="row">${lfBtn('sync','SYNC NOW','xs alt')}</div>`;console.error(e)}
 const o=$('ofs'),keep=o.scrollTop,same=LF.keep;o.innerHTML=h;show('ofs');o.scrollTop=same?keep:0;LF.keep=false}
const lfRank=id=>LF.sel.indexOf(id)+1;
function lfMyPicks(){
 const L=S.std,me=lfMe(),t=lfMine();
 if(!L.dr)return'';
 const got=L.dr.pk.filter(p=>p[0]===me).map(p=>{const q=t.ro.find(z=>z.id===p[1]);return q?q.ps+' '+q.nm:''}).filter(Boolean);
 return got.length?`<div class="sm">${sc('YOUR DRAFT PICKS: ')}${hmEsc(got.join(', '))}</div>`:''}
function lfDr(){
 if(kpOn())return kpLfDr();
 const L=S.std,t=lfMine(),N=L.teams.length,dr=L.dr,me=lfMe(),n=dr.pk.length;
 const mineN=[];dr.ord.forEach((ti,i)=>{if(ti===me)for(let r=0;r<3;r++)mineN.push(r*N+i+1)});
 let list=dr.cls.map(p=>({p,g:xoGain(t,p)})).sort((a,b)=>b.g-a.g||stdOv(b.p)-stdOv(a.p));
 if(LF.flt!=='ALL')list=list.filter(z=>z.p.ps===LF.flt);
 const shown=list.slice(0,LF.n),rows=shown.map(z=>xoRow(z.p,{attr:'data-lp',sel:LF.sel.includes(z.p.id),pressed:LF.sel.includes(z.p.id),hint:xoHint(t,z.p),tag:lfRank(z.p.id)?'#'+lfRank(z.p.id):''})).join('');
 const more=list.length>shown.length?`<button type="button" class="btn alt xomore" data-lf="more">SHOW MORE (${list.length-shown.length} LEFT)</button>`:'';
 const ordTxt=dr.ord.map((ti,i)=>`${i+1} ${hmEsc(xoNm(ti))}`).join(', ');
 return lfHead('dr','THE DRAFT')+lfStatus()+lfCom()+
 `<div class="card hbw rrcard"><h3>YOUR WISH LIST</h3><div class="sm">${sc(`TAP PLAYERS IN THE ORDER YOU WANT THEM, BEST FIRST. WHEN IT IS YOUR TURN YOU GET THE FIRST ONE ON YOUR LIST WHO IS STILL THERE. IF THE LIST RUNS OUT, OR IS EMPTY, THE COMPUTER PICKS FOR YOU. PICK ${n+1} IS NEXT OF ${N*3}. YOU PICK AT NUMBER ${mineN.join(', ')}. ${dr.cls.length} PLAYERS ARE ON THE BOARD, THE ONES THAT HELP YOU MOST FIRST.`)}</div>${lfMyPicks()}<div class="sm">${sc(`ON YOUR LIST: ${LF.sel.length}${LF.sel.length?'':' - NOBODY YET'}`)}</div></div>
 <div class="card hbw"><h3>THE BOARD</h3><div class="sm hbcr">${sc('THE BIG NUMBER IS HIS RATING NOW. THE STARS ARE HOW GOOD HE CAN GET. THE WORDS SAY WHAT HE WOULD BE ON YOUR TEAM. #1 IS YOUR FIRST CHOICE.')}</div>${lfFilter()}<div class="rrlist">${rows||`<div class="sm">${sc('NOBODY AT THIS POSITION IS LEFT.')}</div>`}${more}</div></div>
 <details class="card hbw xoord"><summary>${sc('THE DRAFT ORDER (WORST RECORD FIRST, EVERY ROUND)')}</summary><div class="sm">${ordTxt}</div></details>
 ${lfBar(`<button class="btn alt" data-lf="roster">MY ROSTER</button>${lfBtn('clear','CLEAR LIST','alt',LF.sel.length?'':'disabled')}${lfBtn('pfm','PICK FOR ME','alt',LF.busy?'disabled':'')}${lfBtn('savedr','SAVE MY WISH LIST ('+LF.sel.length+')','',LF.sel.length&&!LF.busy?'':'disabled')}`)}`}
function lfFa(){
 const L=S.std,t=lfMine(),mx=(L.rules.full.fa.signs|0)+xoHoles(t);
 let list=(kpOn()?kpFaBetter(t,L.fa):L.fa).map(p=>({p,g:xoGain(t,p)})).sort((a,b)=>b.g-a.g||stdOv(b.p)-stdOv(a.p));
 if(LF.flt!=='ALL')list=list.filter(z=>z.p.ps===LF.flt);
 const rows=list.map(z=>xoRow(z.p,{attr:'data-lw',sel:LF.sel.includes(z.p.id),pressed:LF.sel.includes(z.p.id),hint:xoHint(t,z.p),tag:lfRank(z.p.id)?'#'+lfRank(z.p.id):''})).join('');
 return lfHead('fa','FREE AGENCY')+lfStatus()+lfCom()+
 `<div class="card hbw rrcard"><h3>YOUR WISH LIST: UP TO ${mx} SIGN</h3><div class="sm">${sc(`THESE ${L.fa.length} PLAYERS HAVE NO TEAM. THERE IS NO MONEY: YOU JUST SIGN THEM. TAP PLAYERS IN THE ORDER YOU WANT THEM. YOU SIGN THE FIRST ONES ON YOUR LIST WHO ARE STILL FREE, UP TO ${mx} (YOU HAVE ${t.ro.length} PLAYERS${xoHoles(t)?' AND '+xoHoles(t)+' EMPTY SPOT'+(xoHoles(t)>1?'S':''):''}). LIST A FEW EXTRA, IN CASE OTHER TEAMS TAKE YOUR FIRST CHOICES. SKIP SIGNS NOBODY. IF YOU END UP OVER 40 YOU CUT THE EXTRA ONES NEXT.`)}</div>${lfMyPicks()}<div class="sm">${sc(`ON YOUR LIST: ${LF.sel.length}`)}</div></div>
 <div class="card hbw"><h3>THE POOL</h3>${lfFilter()}<div class="rrlist">${rows||`<div class="sm">${sc('NOBODY AT THIS POSITION.')}</div>`}</div></div>
 ${lfBar(`<button class="btn alt" data-lf="roster">MY ROSTER</button>${lfBtn('clear','CLEAR LIST','alt',LF.sel.length?'':'disabled')}${lfBtn('skip','SKIP','alt',LF.busy?'disabled':'')}${lfBtn('savefa','SAVE MY WISH LIST ('+LF.sel.length+')','',LF.sel.length&&!LF.busy?'':'disabled')}`)}`}
function lfCut(){
 const L=S.std,t=lfMine(),size=FULL.rosterSize(L.rules),sur=xoSurplus(t);
 if(!sur)return lfHead('cut','ROSTER CHECK')+lfStatus()+lfCom()+`<div class="card hbw rrcard"><h3>NOTHING TO CUT</h3><div class="sm">${sc(`YOU HAVE ${t.ro.length} PLAYERS AND A TEAM KEEPS ${size}. WAIT FOR THE COMMISSIONER TO FINISH THE ROSTER CHECK.`)}</div>${lfMyPicks()}</div>${lfBar(`<button class="btn alt" data-lf="roster">MY ROSTER</button>`)}`;
 const rows=STD_POS.map(ps=>{const l=t.ro.filter(p=>p.ps===ps).sort((a,b)=>a.sl-b.sl);
  return`<div class="sm xogrp">${sc(ps)}</div>`+l.map(p=>{const ok=xoCutOK(t,p,LF.sel);return xoRow(p,{attr:'data-lc',sel:LF.sel.includes(p.id),pressed:LF.sel.includes(p.id),dis:!ok,tag:p.sl<(STD_NS[p.ps]||1)?'STARTER':'BACKUP'})}).join('')}).join('');
 const fits=LF.sel.length===sur&&LNC.cutCheck(L,lfMe(),LF.sel).ok;
 return lfHead('cut','ROSTER CHECK')+lfStatus()+lfCom()+
 `<div class="card hbw rrcard"><h3>CUT ${sur} PLAYER${sur>1?'S':''}</h3><div class="sm">${sc(`YOU HAVE ${t.ro.length} PLAYERS AND A TEAM KEEPS ${size}. TAP EXACTLY ${sur} PLAYER${sur>1?'S':''} TO CUT. EVERY POSITION KEEPS ITS MINIMUM, SO SOME PLAYERS CANNOT BE PICKED. CUT PLAYERS GO BACK TO THE FREE AGENT POOL. AUTO CUT TAKES THE ONES THE TEAM NEEDS LEAST.`)}</div>${lfMyPicks()}<div class="sm">${sc(`SELECTED ${LF.sel.length} OF ${sur}`)}</div></div>
 <div class="card hbw"><div class="rrlist">${rows}</div></div>
 ${lfBar(`<button class="btn alt" data-lf="roster">MY ROSTER</button>${lfBtn('autocut','AUTO CUT','alt',LF.busy?'disabled':'')}${lfBtn('savecut','SAVE MY CUTS ('+LF.sel.length+')','',fits&&!LF.busy?'':'disabled')}`)}`}
/* ----- saving an entry into my team document ----- */
async function lfSave(patch,msg){
 const s=S,k=s.lnk;if(LF.busy||!k||k.st)return;
 LF.busy=true;LF.msg='SAVING...';LF.keep=true;if(lfOn())lfDraw();
 try{
  const c=await lnConn(),season=(k.lastMeta||{}).season,of=await lnT(LNC.saveEntries(c.ad,k.lg,{idx:k.idx,season:season},patch));
  if(S!==s)return;
  const o={};['dr','fa','cut'].forEach(f=>{if(of&&Array.isArray(of[f]))o[f]=of[f].slice()});k.of=o;
  if(k.es&&k.es.rows){const r=k.es.rows.find(x=>x.t===lfMe());if(r){const f=k.es.stage,had=r.state==='in',now=Array.isArray(o[f]);r.state=now?'in':r.state==='none'?'none':'waiting';r.n=now?o[f].length:0;r.bad=0;k.es.waiting=k.es.rows.filter(x=>x.state==='waiting').length;void had}}
  save();LF.msg=msg||'Saved to the cloud.'}
 catch(e){if(S!==s)return;LF.msg=lnKind(e)==='net'?'No connection. Your entry was not saved. Try again when you are online.':lnMsg(e)}
 finally{LF.busy=false;if(S===s&&lfOn()){LF.keep=true;lfDraw()}}}
/* ----- the commissioner's step ----- */
async function lfStep(act,auto){
 const s=S;if(!s||!s.lnk||LNA.busy||!lnIsCommish(s)||!lfFull())return;
 const k=s.lnk;LNA.busy=true;LNA.msg='';LF.com='';let note='';
 if(lfOn()){LF.keep=true;lfDraw()}else lnRefresh();
 try{
  const f=await lnAdvFresh(s);if(S!==s)return;
  if(!f)return;
  const c=f.c,exp=lnExpect(f.m);let r=null;
  try{r=await lnT(LNC.runFullStep(c.ad,k.lg,{uid:c.uid,expect:exp,cache:{weeks:lnWeeksOf(s.std),hist:lnHistOf(s.std)},auto:!!auto}),60000)}
  catch(e){
   if(S!==s)return;
   const kd=lnKind(e);
   if(kd==='stale'||(e&&e.cloud&&e.kind==='stale')){await lnPull({force:true});LNA.msg='The league already moved on: HQ or another device ran this step first. Nothing was changed. This phone has been updated.';return}
   if(kd==='net'){const p=await lnPull();if(S!==s)return;LNA.msg=p.kind==='moved'||p.kind==='season'?'The league moved on. This phone has been updated.':'No connection. Nothing was changed. Try again when you are online.';return}
   LNA.msg=lnMsg(e);return}
  if(S!==s)return;
  await lnPull({force:true,meta:r.meta});if(S!==s)return;
  const nm=i=>{const t=s.std.teams[i],p=k.es&&k.es.rows?k.es.rows.find(x=>x.t===i):null;return String((p&&p.pn)||(t&&t.nm)||'A TEAM').toUpperCase()},w=r.res&&r.res.pending&&r.res.pending[0];
  const W={open:'THE DRAFT',dr:'THE DRAFT',fa:'FREE AGENCY',cut:'THE ROSTER CHECK'},nx={open:'The draft is next.',dr:'FREE AGENCY is next.',fa:'The ROSTER CHECK is next.',cut:'SEASON '+s.std.ssn+' STARTS.'};
  let label=r.stage==='open'?'The offseason is open. '+nx.open:r.held?W[r.stage]+' stopped at '+(w?nm(w.t):'a team')+': no '+(r.stage==='cut'?'cut list':'wish list')+' yet.'+(r.stage==='dr'&&r.res.picks?' '+r.res.picks.length+' picks were made.':''):W[r.stage]+' is done. '+nx[r.stage];
  if(r.held&&k.es&&k.es.waiting>1)label+=' '+k.es.waiting+' TEAMS ARE WAITING.';
  (r.ignored||[]).forEach(g=>{label+=' '+nm(g.t)+': the cut list did not fit, so it was not used.'});
  LNA.msg=label;LF.com=label;note=label}
 finally{LNA.busy=false;if(S===s){try{if(lfOn())lfDraw();else if(UI.scr==='ofs')renderHub();else lnRefresh()}catch(e){quiet('lf:lfStep',e)}if(note)notice(note)}}}
/* ----- the depth chart (before game 1 only) ----- */
const lfDepthOK=()=>{
 if(!lfFull()||S.lnk.st)return false;const L=S.std,m=S.lnk.lastMeta||{};
 return L.ph==='reg'&&!L.wk&&!(L.res&&L.res.length)&&!L.po&&m.wk===0&&!(S.lnk.queue||[]).some(q=>q.k==='sub')};
const lfDepthBtn=()=>lfDepthOK()?`<div class="row">${lnBtn('fdepth','DEPTH CHART','xs alt')}</div>`:'';
function lfDepthOpen(){if(!lfDepthOK()){notice('The depth chart can only be set before game 1');return}LF.depth=true;LF.dc=null;LF.s=S;lfDepthDraw()}
function lfDepthDraw(){
 const L=S.std,t=lfMine(),cur=xoDcOf(t);if(!LF.dc)LF.dc=cur;const dc=LF.dc,ch=!xoDcSame(dc,cur),byId={};for(const p of t.ro)byId[p.id]=p;
 const grp=STD_POS.map(ps=>{const ids=dc[ps],ns=STD_NS[ps]||1;
  return`<div class="card hbw"><h3>${RR_FULL[ps]}${ns>1?'S':''}</h3>`+ids.map((id,i)=>{const p=byId[id];if(!p)return'';
   return`${i===ns?`<div class="sm xogrp">${sc('BACKUPS')}</div>`:''}<div class="xodr"><span class="xomvb"><button type="button" class="btn xs alt xomv" data-lm="${ps}:${i}:-1" aria-label="MOVE ${hmEsc(p.nm)} UP" ${i?'':'disabled'}>^</button><button type="button" class="btn xs alt xomv" data-lm="${ps}:${i}:1" aria-label="MOVE ${hmEsc(p.nm)} DOWN" ${i<ids.length-1?'':'disabled'}>v</button></span><span class="rrw xodrp"><span class="rrp">${ps}</span><span class="rrm"><b class="rrn">${hmEsc(p.nm)}</b><small>${sc(`AGE ${p.ag|0} - ${i<ns?'STARTS':'BACKUP'}`)}</small><span class="rrx">${xoStars(p)}</span></span><span class="rro"><b>${stdR1(stdOv(p)).toFixed(1)}</b></span></span></div>`}).join('')+'</div>'}).join('');
 const h=`<h1 class="mh">${sc('DEPTH CHART')}</h1><div class="sm">${sc(`${hmEsc(L.nm)} - SEASON ${L.ssn} - ${hmEsc(S.name)} - LINKED LEAGUE`)}</div>
 <div class="card hbw rrcard"><h3>SEASON ${L.ssn} STARTS NEXT</h3><div class="sm">${sc(`THE BEST PLAYER AT EACH POSITION STARTS. YOU CAN CHANGE WHO STARTS (^ MOVES A PLAYER UP, v DOWN). YOU CAN ONLY DO THIS BEFORE GAME 1. IT IS SAVED TO THE CLOUD SO YOUR FRIENDS AND HQ SEE IT.`)}</div>
 ${LF.msg?`<div class="sm" style="color:var(--c-acc)" role="status">${sc(hmEsc(LF.msg))}</div>`:''}
 <div class="sm hbnt">${sc('CREDITS ONLY HELP STARTERS. IF YOU MOVE A PLAYER YOU UPGRADED DOWN TO THE BENCH, THE CREDITS YOU SPENT ON HIM HELP NOBODY. EXPERIENCE (XP) IS ONLY EARNED BY STARTERS.')}</div></div>
 ${grp}
 ${lfBar(`<button class="btn alt" data-lf="dback">BACK</button>${ch?lfBtn('dbest','BEST FIRST AGAIN','alt',LF.busy?'disabled':''):''}${lfBtn('dsave','SAVE MY ORDER','',ch&&!LF.busy?'':'disabled')}`)}`;
 const o=$('ofs'),keep=o.scrollTop,same=LF.keep;o.innerHTML=h;show('ofs');o.scrollTop=same?keep:0;LF.keep=false}
async function lfDepthSave(){
 const s=S,k=s.lnk;if(LF.busy||!lfDepthOK()){notice('The depth chart can only be set before game 1');return}
 const t=lfMine(),cur=xoDcOf(t),o={};for(const ps of STD_POS)if(LF.dc[ps].join()!==cur[ps].join())o[ps]=LF.dc[ps].slice();
 if(!Object.keys(o).length)return;
 LF.busy=true;LF.msg='SAVING...';LF.keep=true;lfDepthDraw();let out='ok';
 try{
  const c=await lnConn();
  await lnTx(c,async tx=>{
   out='ok';
   const mg=await tx.get(lnPath.meta(k.lg));if(!mg.exists){out='gone';return}
   if(mg.data.ph!=='reg'||mg.data.wk!==0||mg.data.season!==s.std.ssn){out='late';return}
   const sg=await tx.get(lnPath.slot(k.lg,k.idx));if(!sg.exists||sg.data.uid!==c.uid){out='slot';return}
   const cg=await tx.get(lnPath.team(k.lg,k.idx));if(!cg.exists){out='gone';return}
   const ro=cg.data.ro.map(p=>Object.assign({},p,{rt:Object.assign({},p.rt)}));
   for(const ps in o){const mine=ro.filter(p=>p.ps===ps);
    if(mine.length!==o[ps].length||!o[ps].every(id=>mine.some(p=>p.id===id))){out='stale';return}
    o[ps].forEach((id,i)=>{ro.find(p=>p.id===id).sl=i})}
   tx.set(lnPath.team(k.lg,k.idx),Object.assign({},cg.data,{ro:ro}))});
  if(S!==s)return;
  if(out==='ok'){FULL.depthWith(s.std,[{t:lfMe(),order:o}]);stdSync(s);save();LF.dc=null;LF.msg='Saved. Your depth chart is in the cloud.'}
  else{LF.msg=out==='late'?'The season has started, so the depth chart is locked.':out==='stale'?'Your team changed in the cloud. Tap back and SYNC NOW, then try again.':'The cloud did not take it ('+out+').'}}
 catch(e){if(S!==s)return;LF.msg=lnKind(e)==='net'?'No connection. Your order was not saved.':lnMsg(e)}
 finally{LF.busy=false;if(S===s&&LF.depth){LF.keep=true;lfDepthDraw()}}}
/* ----- taps ----- */
function lfTap(e){
 const b=e.target.closest('button');if(!b||b.disabled||!lfFull())return;const d=b.dataset,L=S.std,t=lfMine(),redraw=()=>{LF.keep=true;LF.depth&&!lfOn()?lfDepthDraw():lfDraw()};
 if(d.lf==='roster'){openRoster();return}
 if(d.lf==='sync'){if(LNK.busy||LF.busy)return;LNK.busy=true;LF.msg='';LF.keep=true;lfDraw();
  lnPull({force:true}).then(r=>{LNK.busy=false;if(S&&lfOn()){LF.msg=r.kind==='err'?(r.err==='net'?'Offline. Your league is kept on this phone.':'SYNC FAILED.'):'UP TO DATE.';LF.keep=true;lfDraw()}else if(S&&S.lnk&&!LF.depth)renderHub()},()=>{LNK.busy=false});return}
 if(d.lf==='step'||d.lf==='stepauto'){lfStep('step',d.lf==='stepauto');return}
 if(d.lf==='dback'){LF.depth=false;LF.dc=null;LF.msg='';renderHub();return}
 if(d.lf==='dsave'){lfDepthSave();return}
 if(d.lf==='dbest'){LF.dc=xoDcOf(t);const best={};for(const ps of STD_POS)best[ps]=t.ro.filter(p=>p.ps===ps).sort((a,c)=>xoV(c)-xoV(a)||(a.id<c.id?-1:1)).map(p=>p.id);LF.dc=best;redraw();return}
 if(d.lm){const[ps,i,s]=d.lm.split(':'),k=+i,j=k+ +s,a=LF.dc&&LF.dc[ps];if(a&&j>=0&&j<a.length){[a[k],a[j]]=[a[j],a[k]];redraw()}return}
 if(!lfOn())return;
 const st=L.ph;
 if(d.lf==='more'){LF.n+=40;redraw();return}
 if(d.lf==='clear'){LF.sel=[];redraw();return}
 if(d.lff){LF.flt=d.lff;LF.n=30;redraw();return}
 if(d.lf==='undo'){lfSave({[st]:null},'Your entry is taken back. The step waits for you again.');LF.sel=[];return}
 if(d.lf==='pfm'){lfSave({dr:[]},'Saved: the computer picks for you every turn.');LF.sel=[];return}
 if(d.lf==='savedr'){lfSave({dr:LF.sel.slice()});return}
 if(d.lf==='skip'){lfSave({fa:[]},'Saved: you sign nobody.');LF.sel=[];return}
 if(d.lf==='savefa'){lfSave({fa:LF.sel.slice()});return}
 if(d.lf==='autocut'){const ids=xoAutoCut(t);LF.sel=ids.slice();lfSave({cut:ids},'Saved: the team needs these players least.');return}
 if(d.lf==='savecut'){if(LF.sel.length&&LNC.cutCheck(L,lfMe(),LF.sel).ok)lfSave({cut:LF.sel.slice()});else notice('CUT EXACTLY '+xoSurplus(t)+' PLAYERS');return}
 const wish=(id,max)=>{const i=LF.sel.indexOf(id);if(i>=0)LF.sel.splice(i,1);else if(LF.sel.length<max)LF.sel.push(id);else notice('YOUR LIST CAN HAVE UP TO '+max+' PLAYERS');redraw()};
 if(d.lp){if(kpOn()){LF.sel=LF.sel[0]===d.lp?[]:[d.lp];redraw();return}wish(d.lp,60);return}   /* v3.45 KEY PLAYERS: one first-round choice */
 if(d.lw){wish(d.lw,30);return}
 if(d.lc){const p=t.ro.find(q=>q.id===d.lc),sur=xoSurplus(t),i=LF.sel.indexOf(d.lc);
  if(i>=0)LF.sel.splice(i,1);else if(p&&LF.sel.length<sur&&xoCutOK(t,p,LF.sel))LF.sel.push(d.lc);else if(p&&LF.sel.length>=sur)notice('CUT '+sur+' PLAYERS, NO MORE');else notice('THAT POSITION IS AT ITS MINIMUM');
  redraw();return}}

/* ----- v3.45 KEY PLAYERS in a linked Full offseason: the same entries as always, written for me where the game decides ----- */
function kpLfDr(){
 const L=S.std,t=lfMine(),dr=L.dr,list=dr.cls.map(p=>({p,g:xoGain(t,p)})).sort((a,b)=>b.g-a.g||stdOv(b.p)-stdOv(a.p)).slice(0,5);
 const rows=list.map(z=>xoRow(z.p,{attr:'data-lp',sel:LF.sel.includes(z.p.id),pressed:LF.sel.includes(z.p.id),hint:xoHint(t,z.p)})).join('');
 return lfHead('dr','THE DRAFT')+lfStatus()+lfCom()+`<div class="card hbw rrcard"><h3>YOUR FIRST-ROUND PICK</h3><div class="sm">The 5 players who would help your team most. Pick one (you get him if he is still there at your turn), or let the computer pick. Rounds 2 and 3 are picked for you.</div>${lfMyPicks()}</div>
 <div class="card hbw"><div class="rrlist">${rows}</div></div>
 ${lfBar(`<button class="btn alt" data-lf="roster">MY ROSTER</button>${lfBtn('pfm','PICK FOR ME','alt',LF.busy?'disabled':'')}${lfBtn('savedr','SAVE MY PICK','',LF.sel.length&&!LF.busy?'':'disabled')}`)}`}
const KPLF={};
function kpLfAuto(st){if(!kpOn()||LF.busy||!S.lnk||lfIn(st))return;const L=S.std,t=lfMine(),key=st+':'+L.ssn+':'+(S.lnk.lg||'');if(KPLF[key])return;
 if(st==='fa'&&!kpFaBetter(t,L.fa).length){KPLF[key]=1;lfSave({fa:kpFaWish(t,L)},'No free agent beats your key players. Saved: the computer signs your depth.')}
 else if(st==='cut'&&xoSurplus(t)>0){KPLF[key]=1;const ids=kpAutoCut(t);LF.sel=ids.slice();lfSave({cut:ids},'Saved: the computer cut the players your team needs least. No key player is cut.')}}
