/* ---------- v5.67 (#411): RANKED CAREER STATS ----------
   Every finished ranked game (placement too) adds MY team's totals from the game's own box score (G.st, G.pl, G.ost) to one record; nothing is counted twice or worked out again here.
   A forfeit is a game and a loss, with no stats. The longest pass and run are the biggest jump of the box score's yards in one play (applyPlay, both engines).
   SAVED: with the ranked record on this phone (st.cs = career, st.sl = the last 10 games) and, signed in, in the cloud profile as rs (one short line of whole numbers).
   rs is written by itself: until those rules are published the write is refused and nothing else is touched (it tries once a session). SHOWS: the STATS bar on RANKED, the RANKED STATS sheet. */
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
{const a0=rkApply;rkApply=function(me,op,how){const a=a0.apply(this,arguments);try{rksAdd(me,op,how==='ff'||!(G&&G.rk&&G.st))}catch(e){quiet('rks:rkApply',e)}return a}}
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
{const s0=fdSync;fdSync=async function(c){const p=await s0.apply(this,arguments);try{if(p){const s=rkLoad(),q=rksRead(p.rs);
  if(q&&q.g>rksGet().g){s.cs=q;rkSave()}   /* a new phone takes the career from the account; the last 10 games stay on the phone that played them */
  else if(s.cs)rksCloudSoon()}}catch(e){quiet('rks:fdSync',e)}return p}}
/* ----- what is shown ----- */
const rksPct=(a,b)=>b>0?glF(a/b*100,1)+'%':'—',rksPer=(a,b,d)=>b>0?glF(a/b,d==null?1:d):'—';
function rksBar(){const c=rksGet(),n=c.g-c.ff;return`<button type="button" class="rksb" data-rks="open" aria-haspopup="dialog"><b>STATS</b>${n>0?`<span>${[rksPct(c.cp,c.at),c.pt+' pass TD',c.in+' INT',rksPer(c.pf,n)+' pts a game'].map(x=>`<em>${x}</em>`).join(' ')}</span>`:'<span>They start with your next game.</span>'}<i aria-hidden="true">›</i></button>`}
{const h0=rkcHtml;rkcHtml=function(){const s=h0.apply(this,arguments);return s?s+rksBar():s}}
function rksSum(L){const o={};for(const k of RKS_K)o[k]=0;for(const g of L){for(const k of['pf','pa','cp','at','py','pt','in','sk','ra','ry','rt','oy','tk'])o[k]+=g[k]|0;for(const k of['lp','lr'])o[k]=Math.max(o[k],g[k]|0);o.bp=Math.max(o.bp,g.pf|0);g.w?o.w++:o.l++}return o}
function rksHtml(){const s=rkLoad(),c=rksGet(),n=c.g-c.ff,L=Array.isArray(s.sl)?s.sl:[],m=L.length,x=rksSum(L),N=v=>v.toLocaleString('en-US'),r=(lab,k)=>[lab,N(c[k]),rksPer(c[k],n),rksPer(x[k],m)],rate=(lab,f)=>[lab,f(c),'',f(x)];
 const sec=(t,rows)=>`<tbody><tr class="rksh"><th colspan="4">${t}</th></tr>${rows.map(q=>`<tr><th>${q[0]}</th>${q.slice(1).map(v=>`<td>${v}</td>`).join('')}</tr>`).join('')}</tbody>`;
 const body=n>0?`<table class="rkstt"><thead><tr><th>${n} game${n===1?'':'s'}</th><th>Career</th><th>Per game</th><th>Last ${Math.min(10,Math.max(1,m))}, per game</th></tr></thead>
 ${sec('PASSING',[rate('Completion %',q=>rksPct(q.cp,q.at)),r('Completions','cp'),r('Attempts','at'),r('Yards','py'),rate('Yards an attempt',q=>rksPer(q.py,q.at)),r('Touchdowns','pt'),r('Interceptions','in'),r('Sacked','sk')])}
 ${sec('RUSHING',[r('Carries','ra'),r('Yards','ry'),rate('Yards a carry',q=>rksPer(q.ry,q.ra)),r('Touchdowns','rt')])}
 ${sec('SCORING AND DEFENSE',[r('Points scored','pf'),r('Points allowed','pa'),r('Yards allowed','oy'),r('Takeaways','tk')])}
 ${sec('BESTS',[['Most points',c.bp,'',m?x.bp:'—'],['Longest pass',c.lp,'',m?x.lp:'—'],['Longest run',c.lr,'',m?x.lr:'—']])}</table>`:'<p class="rksub">Finish a ranked game and its numbers show here.</p>';
 return`<div class="rks rkss"><div class="rktop"><button class="btn alt rktb" data-rks="x">BACK</button><h1 class="mh">RANKED STATS</h1><span class="rkfill"></span><div class="rksr"><b>${c.w}-${c.l}</b><span>W-L</span></div></div>
 ${body}<p class="rksub">Counted since v${hmEsc(c.v)}. Earlier games are not in here.${c.ff?` ${c.ff} forfeit${c.ff===1?'':'s'} count${c.ff===1?'s':''} as a loss with no stats.`:''} The computer plays its own drives, so your defense has yards, points and takeaways only.</p></div>`}
function rksOpen(){const e=scrOvMake('rkst');e.innerHTML=rksHtml();scrOvShow('rkst');const b=e.querySelector('.btn');if(b)try{b.focus({preventScroll:true})}catch(x){quiet('rks:rksOpen',x)}}
function rksClose(){scrOvHide('rkst');const b=document.querySelector('#rk [data-rks="open"]');if(b)try{b.focus({preventScroll:true})}catch(x){quiet('rks:rksClose',x)}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-rks]');if(!b)return;if(b.dataset.rks==='open')rksOpen();else rksClose()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&scrOvOn('rkst')){e.preventDefault();e.stopPropagation();rksClose()}},true);
try{queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{RKS,rksGet,rksAdd,rksHtml,rksOpen,rksCloudOf,rksRead,rksCloud})}catch(e){quiet('rks:start',e)}})}catch(e){quiet('rks:start',e)}
