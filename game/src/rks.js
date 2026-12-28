/* ---------- v5.67 (#411): RANKED CAREER STATS ----------
   Every finished ranked game (placement too) adds MY team's totals from the game's own box score (G.st, G.pl, G.ost) to one record; nothing is counted twice or worked out again here.
   A forfeit is a game and a loss, with no stats. The longest pass and run are the biggest jump of the box score's yards in one play (applyPlay, both engines).
   SAVED: with the ranked record on this phone (st.cs = career, st.sl = the last 10 games) and, signed in, in the cloud profile as rs (one short line of whole numbers).
   rs is written by itself: until those rules are published the write is refused and nothing else is touched (it tries once a session). SHOWS: MY STATS. */
const RKS={no:0,ct:0},RKS_L='pixelPigskin.rkLong';
const RKS_K=['g','ff','w','l','pf','pa','cp','at','py','pt','in','sk','ra','ry','rt','oy','tk','bp','lp','lr'];   /* games, forfeits, won, lost, points for / against, completions, attempts, yards, TDs, INTs, sacks taken, carries, yards, TDs, yards allowed, takeaways, most points, longest pass / run */
const rksNew=()=>{const o={v:String(APP_VERSION)};for(const k of RKS_K)o[k]=0;return o};
function rksGet(){const s=rkLoad();if(!s.cs||typeof s.cs!=='object')return rksNew();const o=rksNew();for(const k of RKS_K)o[k]=Math.round(+s.cs[k])||0;o.v=String(s.cs.v||o.v).slice(0,8);return o}
const rksLong=()=>{try{const o=JSON.parse(lsGet(RKS_L)||'null');if(o)return{lp:o.lp|0,lr:o.lr|0}}catch(e){/*fine: storage*/}return{lp:0,lr:0}};
/* one game's numbers, from the box score */
function rksBox(me,op){const n=x=>Math.round(+x)||0,t=G.st,o=G.ost||{},L=rksLong(),ra=Object.values(G.pl||{}).reduce((a,v)=>a+n(v.att),0);
 return{pf:n(me),pa:n(op),cp:n(t.comp),at:n(t.att),py:n(t.pyd),pt:n(t.ptd),in:n(t.ints),sk:n(t.sacks),ra,ry:n(t.ryd),rt:n(t.rtd),oy:n(o.yd),tk:n(o.to),lp:L.lp,lr:L.lr}}
function rksAdd(me,op,ff){const s=rkLoad(),c=rksGet(),win=!ff&&me>op;c.g++;win?c.w++:c.l++;if(ff)c.ff++;
 else{const b=rksBox(me,op);for(const k of['pf','pa','cp','at','py','pt','in','sk','ra','ry','rt','oy','tk'])c[k]+=b[k];c.bp=Math.max(c.bp,b.pf);c.lp=Math.max(c.lp,b.lp);c.lr=Math.max(c.lr,b.lr);
  s.sl=[Object.assign({w:win?1:0},b)].concat(Array.isArray(s.sl)?s.sl:[]).slice(0,10)}
 s.cs=c;rkSave();try{lsDel(RKS_L)}catch(e){/*fine: storage*/}rksCloudSoon()}
onRankedResult('stats',{after({me,op,how}){try{rksAdd(me,op,how==='ff'||!(G&&G.rk&&G.st))}catch(e){quiet('rks:rkApply',e)}}});
/* the longest pass and run of the game going on (kept beside the saved game, so RESUME keeps them) */
{const p0=applyPlay;applyPlay=function(r){const g=G,k=g&&g.rk&&!g.pat&&g.st,p=k?g.st.pyd:0,q=k?g.st.ryd:0,out=p0.apply(this,arguments);
 try{if(k){const L=rksLong(),a=Math.round(g.st.pyd-p),b=Math.round(g.st.ryd-q);if(a>L.lp||b>L.lr)lsSet(RKS_L,JSON.stringify({lp:Math.max(a,L.lp),lr:Math.max(b,L.lr)}))}}catch(e){quiet('rks:applyPlay',e)}return out}}
{const g0=rkGo;rkGo=function(){try{if(!rkSaved())lsDel(RKS_L)}catch(e){quiet('rks:rkGo',e)}return g0.apply(this,arguments)}}
/* ----- the cloud: rs on the profile ----- */
function rksCloudOf(){const s=rkLoad();if(!s.cs)return null;const c=rksGet(),p=c.v.split('.');return RKS_K.map(k=>k==='g'?clamp(c.g,0,999999):clamp(c[k],-9999999,9999999)).concat(clamp((p[0]|0)*1000+(p[1]|0),0,999999)).join(',')}   /* one line of 21 whole numbers in RKS_K's order, then the version it counts from: one check in the rules (21 fields went over Firestore's limit of 1000 checks a write) */
function rksRead(t){if(typeof t!=='string'||!/^\d{1,6}(,-?\d{1,8}){20}$/.test(t))return null;const a=t.split(',').map(Number),o=rksNew();RKS_K.forEach((k,i)=>{o[k]=a[i]});const v=a[20];if(v)o.v=Math.floor(v/1000)+'.'+(v%1000);return o}
function rksCloudSoon(){clearTimeout(RKS.ct);RKS.ct=setTimeout(()=>{rksCloud().catch(()=>{RKS.no=1})},3500)}
async function rksCloud(){if(RKS.no||!(typeof acEmail==='function'&&acEmail())||!FD.me)return;const rs=rksCloudOf();if(!rs||FD.me.rs===rs)return;
 const c=await fdConn();await c.ad.update('profiles/'+c.uid,{rs,t:Date.now()});FD.me.rs=rs}
onFdSync('stats',{after({p}){try{if(p){const s=rkLoad(),q=rksRead(p.rs);
  if(q&&q.g>rksGet().g){s.cs=q;rkSave()}   /* a new phone takes the career from the account; the last 10 games stay on the phone that played them */
  else if(s.cs)rksCloudSoon()}}catch(e){quiet('rks:fdSync',e)}}});
/* ----- what is shown ----- */
const rksPct=(a,b)=>b>0?glF(a/b*100,1)+'%':'—',rksPer=(a,b,d)=>b>0?glF(a/b,d==null?1:d):'—';
/* MY STATS (v6.03, #614): four big numbers, then PASSING, RUNNING, DEFENSE and RECORDS; ALL GAMES or PER GAME. The record is RANKED's own (st.cw, st.cl) */
let rksTab='p',rksPg=0;
function rksHtml(){const s=rkcInit(rkLoad()),c=rksGet(),n=c.g-c.ff,N=v=>v.toLocaleString('en-US'),ws=s.ws|0,tot=(s.cw|0)+(s.cl|0),x=k=>rksPg?rksPer(c[k],n):N(c[k]),b=s.bw,T=(v,l)=>`<div><b>${v}</b><small>${l}</small></div>`,
 P={p:[[rksPct(c.cp,c.at),'Completions'],[x('py'),'Yards'],[x('pt'),'Touchdowns'],[x('in'),'Interceptions'],[rksPer(c.py,c.at),'Yards a throw'],[x('sk'),'Sacks taken']],
  r:[[x('ra'),'Runs'],[x('ry'),'Yards'],[x('rt'),'Touchdowns'],[rksPer(c.ry,c.ra),'Yards a run']],
  d:[[x('pa'),'Points allowed'],[x('oy'),'Yards allowed'],[x('tk'),'Takeaways']],
  b:[[c.bp,'Most points'],[c.lp,'Longest pass'],[c.lr,'Longest run'],[b?b.me+'-'+b.op:'—','Best win'],['W'+(s.bs|0),'Best streak'],[N(c.pf),'Points in all']]},
 tabs=[[0,'ALL GAMES'],[1,'PER GAME']].map(([v,t])=>`<button type="button" class="frt${rksPg===v?' on':''}" data-rks="g:${v}" aria-pressed="${rksPg===v}">${t}</button>`).join('');
 return`<div class="rkpg">${RKP.head('MY STATS',tabs)}<div class="rks4">${T((s.cw|0)+'-'+(s.cl|0),'Record')}${T(ws>0?'W'+ws:ws<0?'L'+-ws:'—','Streak')}${T(rkPeak()==null?'—':rkPeak(),'Best rating')}${T(rksPer(c.pf,n),'Points a game')}</div>
 ${n>0?`<div class="rksb2"><nav>${[['p','PASSING'],['r','RUNNING'],['d','DEFENSE'],['b','RECORDS']].map(([k,t])=>`<button type="button" class="frt${rksTab===k?' on':''}" data-rks="t:${k}" aria-pressed="${rksTab===k}">${t}</button>`).join('')}</nav><div class="rks6${P[rksTab].length===4?' two':''}">${P[rksTab].map(q=>T(q[0],q[1])).join('')}</div></div>${c.g<tot?`<p class="rksn">Counted since v${hmEsc(c.v)}. The record has every game.</p>`:''}`:'<p class="rkse">Finish a ranked game and its numbers show here.</p>'}</div>`}
function rksOpen(sel){const e=scrOvMake('rkst');e.innerHTML=rksHtml();scrOvShow('rkst');const b=e.querySelector(sel||'.rksb2 .on,.rkbk');if(b)try{b.focus({preventScroll:true})}catch(x){/*fine: focus*/}}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-rks]');if(!b)return;const a=b.dataset.rks;if(a[0]==='t')rksTab=a[2];else if(a[0]==='g')rksPg=+a[2];else{rksTab='p';rksPg=0}rksOpen(a==='open'?'':`[data-rks="${a}"]`)}catch(x){quiet('rks:click',x)}});
try{queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{RKS,rksGet,rksAdd,rksHtml,rksOpen,rksCloudOf,rksRead,rksCloud})}catch(e){quiet('rks:start',e)}})}catch(e){quiet('rks:start',e)}
