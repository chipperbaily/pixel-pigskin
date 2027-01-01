/* ---------- v2.61 LINKED FULL LEAGUES (src/lf.js). A Full league in the account (friends join it by code like any linked league) has the same season as before; its offseason runs
   in the cloud with lg-cloud 1.2 and lg-full 1.4. The commissioner runs ONE STEP at a time (OPEN THE OFFSEASON, DRAFT, FREE AGENCY, ROSTER CHECK, each with ADVANCE or ADVANCE + AUTO FOR ANYONE WAITING);
   every human makes his own entries on his own phone first: DRAFT = a wish list (best first, empty = pick for me), FREE AGENCY = a wish list (empty = SKIP), ROSTER CHECK = exactly his cuts (or AUTO CUT).
   An entry is saved into MY team document (LNC.saveEntries). Phones just refresh (SYNC NOW, and the listener on the league document). The depth chart is set before game 1 only (my team document, ro with the same players).
   The solo Full offseason (full.js) is untouched: it is used for every Full league without S.lnk. k.of = my entries as the cloud has them, k.es = who has made theirs (both come with every pull, lfEntries). ---------- */
const LF={s:null,st:null,sn:null,sel:[],flt:'ALL',busy:false,msg:'',com:'',cutI:0,depth:false,dc:null};
const lfFull=()=>!!(S&&S.lnk&&S.std&&S.std.dp==='full');
const lfOn=()=>lfFull()&&(S.std.ph==='dr'||S.std.ph==='fa'||S.std.ph==='cut');
const lfMe=()=>S.stm|0;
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
  LF.s=S;LF.st=L.ph;LF.sn=L.ssn;LF.flt='ALL';LF.cutI=0;LF.msg='';LF.com='';LF.busy=false;
  const of=S.lnk.of&&S.lnk.of[L.ph];LF.sel=Array.isArray(of)?of.slice():[]}}
/* ----- the screens ----- */
function lfDraw(){
 if(!lfOn()&&LF.depth&&lfDepthOK())return lfDepthDraw();
 if(!lfOn())return;
 lfInit();
 const st=S.std.ph;
 try{kpLfAuto(st)}catch(e){quiet('lf:lfDraw',e)}   /* v3.45 KEY PLAYERS: the auto entries (free agency when nobody beats a key player, the best cuts) */
 try{XOP.linked(st)}catch(e){console.error(e);try{errPush('OFFSEASON PAGE linked '+st+': '+String(e&&e.message||e).slice(0,90))}catch(x){quiet('lf:lfDraw',x)}XOP.msg('Something went wrong drawing this page. Your league is saved. Tap UPDATE, or go HOME and open it again.')}}   /* v6.11: the pages are xop.js */
function lfSync(){if(LNK.busy||LF.busy)return;LNK.busy=true;LF.msg='';lfDraw();
 lnPull({force:true}).then(r=>{LNK.busy=false;if(S&&lfOn()){LF.msg=r.kind==='err'?(r.err==='net'?'Offline. Your league is kept on this phone.':'The update failed.'):'Up to date.';lfDraw()}else if(S&&S.lnk&&!LF.depth)renderHub()},()=>{LNK.busy=false})}
/* ----- saving an entry into my team document ----- */
async function lfSave(patch,msg){
 const s=S,k=s.lnk;if(LF.busy||!k||k.st)return;
 LF.busy=true;LF.msg='SAVING...';if(lfOn())lfDraw();
 try{
  const c=await lnConn(),season=(k.lastMeta||{}).season,of=await lnT(LNC.saveEntries(c.ad,k.lg,{idx:k.idx,season:season},patch));
  if(S!==s)return;
  const o={};['dr','fa','cut'].forEach(f=>{if(of&&Array.isArray(of[f]))o[f]=of[f].slice()});k.of=o;
  if(k.es&&k.es.rows){const r=k.es.rows.find(x=>x.t===lfMe());if(r){const f=k.es.stage,had=r.state==='in',now=Array.isArray(o[f]);r.state=now?'in':r.state==='none'?'none':'waiting';r.n=now?o[f].length:0;r.bad=0;k.es.waiting=k.es.rows.filter(x=>x.state==='waiting').length;void had}}
  save();LF.msg=msg||'Saved to the cloud.'}
 catch(e){if(S!==s)return;LF.msg=lnKind(e)==='net'?CQ.off()+' Your entry was not saved. Try again when you are online.':lnMsg(e)}
 finally{LF.busy=false;if(S===s&&lfOn()){lfDraw()}}}
/* ----- the commissioner's step ----- */
async function lfStep(act,auto){
 const s=S;if(!s||!s.lnk||LNA.busy||!lnIsCommish(s)||!lfFull())return;
 const k=s.lnk;LNA.busy=true;LNA.msg='';LF.com='';let note='';
 if(lfOn()){lfDraw()}else lnRefresh();
 try{
  const f=await lnAdvFresh(s);if(S!==s)return;
  if(!f)return;
  const c=f.c,exp=lnExpect(f.m);let r=null;
  try{r=await lnT(LNC.runFullStep(c.ad,k.lg,{uid:c.uid,expect:exp,cache:{weeks:lnWeeksOf(s.std),hist:lnHistOf(s.std)},auto:!!auto}),60000)}
  catch(e){
   if(S!==s)return;
   const kd=lnKind(e);
   if(kd==='stale'||(e&&e.cloud&&e.kind==='stale')){await lnPull({force:true});LNA.msg='The league already moved on: HQ or another device ran this step first. Nothing was changed. This phone has been updated.';return}
   if(kd==='net'){const p=await lnPull();if(S!==s)return;LNA.msg=p.kind==='moved'||p.kind==='season'?'The league moved on. This phone has been updated.':CQ.off()+' Nothing was changed. Try again when you are online.';return}
   LNA.msg=lnMsg(e);return}
  if(S!==s)return;
  await lnPull({force:true,meta:r.meta});if(S!==s)return;
  const nm=i=>{const t=s.std.teams[i],p=k.es&&k.es.rows?k.es.rows.find(x=>x.t===i):null;return String((p&&p.pn)||(t&&t.nm)||'A TEAM').toUpperCase()},w=r.res&&r.res.pending&&r.res.pending[0];
  const W={open:'THE DRAFT',dr:'THE DRAFT',fa:'FREE AGENCY',cut:'THE CUTS'},nx={open:'The draft is next.',dr:'FREE AGENCY is next.',fa:'THE CUTS are next.',cut:'SEASON '+s.std.ssn+' STARTS.'};
  let label=r.stage==='open'?'The offseason is open. '+nx.open:r.held?W[r.stage]+' stopped at '+(w?nm(w.t):'a team')+': no '+(r.stage==='cut'?'cut list':'wish list')+' yet.'+(r.stage==='dr'&&r.res.picks?' '+r.res.picks.length+' picks were made.':''):W[r.stage]+(r.stage==='cut'?' are':' is')+' done. '+nx[r.stage];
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
function lfDepthDraw(){XOP.linked('who')}
async function lfDepthSave(){
 const s=S,k=s.lnk;if(LF.busy||!lfDepthOK()){notice('The depth chart can only be set before game 1');return}
 const t=xoTeam(),cur=xoDcOf(t),o={};for(const ps of STD_POS)if(LF.dc[ps].join()!==cur[ps].join())o[ps]=LF.dc[ps].slice();
 if(!Object.keys(o).length)return;
 LF.busy=true;LF.msg='SAVING...';lfDepthDraw();let out='ok';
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
  else{LF.msg=out==='late'?'The season has started, so the depth chart is locked.':out==='stale'?'Your team changed in the cloud. Tap BACK, update the league, then try again.':'The cloud did not take it ('+out+').'}}
 catch(e){if(S!==s)return;LF.msg=lnKind(e)==='net'?CQ.off()+' Your order was not saved.':lnMsg(e)}
 finally{LF.busy=false;if(S===s&&LF.depth){lfDepthDraw()}}}
/* ----- v3.45 KEY PLAYERS in a linked Full offseason: the same entries as always, written for me where the game decides ----- */
const KPLF={};
function kpLfAuto(st){if(!kpOn()||LF.busy||!S.lnk||lfIn(st))return;const L=S.std,t=xoTeam(),key=st+':'+L.ssn+':'+(S.lnk.lg||'');if(KPLF[key])return;
 if(st==='fa'&&!kpFaBetter(t,L.fa).length){KPLF[key]=1;lfSave({fa:kpFaWish(t,L)},'No free agent beats your key players. Saved: the computer signs your depth.')}
 else if(st==='cut'&&xoSurplus(t)>0){KPLF[key]=1;const ids=kpAutoCut(t);LF.sel=ids.slice();lfSave({cut:ids},'Saved: the computer cut the players your team needs least. No key player is cut.')}}
