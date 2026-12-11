/* ----- v3.45 KEY PLAYERS. A league setting of the game (S.kp, never in L.rules): 'all' = EVERYONE (the screens as before v3.45); missing = KEY PLAYERS (the default, new and old leagues).
   The KEY PLAYERS of my team are 10 starters: QB, RB, WR1, WR2, WR3, TE, K and the best DL, LB and DB starter (rating, ties by depth order). Worked out fresh every time; nothing stored.
   KEY PLAYERS mode changes only screens and, in a Full offseason, who makes the depth decisions (the computer's own rules, through the existing entries). ----- */
const kpOn=()=>!!(S&&S.std&&S.kp!=='all');
const KP_ONE=['QB','RB','WR','TE','K'],KP_BEST=['DL','LB','DB'];
/* items: [{id, ps, sl, ov}] (players, or snapshot rows) -> a Set of the 10 key ids */
function kpSet(items){const k=new Set(),st=items.filter(q=>q.sl<(STD_NS[q.ps]||1));
 for(const q of st)if(KP_ONE.includes(q.ps))k.add(q.id);
 for(const ps of KP_BEST){const b=st.filter(q=>q.ps===ps).sort((a,c)=>c.ov-a.ov||a.sl-c.sl)[0];if(b)k.add(b.id)}
 return k}
const kpOf=t=>kpSet(t.ro.map(p=>({id:p.id,ps:p.ps,sl:p.sl,ov:stdOv(p)})));
const kpSnap=snap=>kpSet(Object.keys(snap||{}).map(id=>{const r=snap[id];return{id,ps:r[0],sl:r[4]==null?0:r[4],ov:r[3]}}));
/* the setting rows: NEW LEAGUE (HOME.kp) and SETTINGS > LEAGUE (S.kp) */
const kpNoteT=all=>all?'Everyone: every player of your team on the roster, recap and offseason screens.':'Key players: you manage 10 players (QB, RB, the 3 WRs, TE, K, your best DL, LB and DB). The game handles the rest of the roster.';
const kpBtns=(attr,all)=>[['key','KEY PLAYERS'],['all','EVERYONE']].map(([v,t])=>`<button class="btn xs ${(v==='all')===all?'on':'alt'}" ${attr}="${v}" aria-pressed="${(v==='all')===all}">${t}</button>`).join('');
const hmKp=()=>crow('MANAGE',kpBtns('data-act2="kp" data-iv',HOME.kp==='all'))+`<div class="sm nlh">${kpNoteT(HOME.kp==='all')}</div>`;
const kpRow=s=>!s||!s.std?'':`<div class="stw kpw"><div class="row"><span class="sm">${sc('MANAGE')}</span>${kpBtns('data-kp',s.kp==='all')}</div><div class="sm spdn">${kpNoteT(s.kp==='all')}</div></div>`;
/* ----- the roster screen: key players first, the rest folded (the same rows as before, inside <details>) ----- */
function kpFold(label,n,inner){return`<details class="card hbw rrlist kpf"><summary class="rrw kps"><span class="rrp">${label}</span><span class="rrm"><b class="rrn">${n}</b></span><span class="kpg" aria-hidden="true">&#9656;</span></summary>${inner}</details>`}
const kpAvg=a=>a.length?(a.reduce((s,p)=>s+stdOv(p),0)/a.length):0;
/* ----- the offseason recap (YOUR PLAYERS on the hub): key changes, depth news, then "+ N other changes" ----- */
function kpRecap(y,row,nm){
 const t=rrMine();if(!t)return null;const kNow=kpOf(t),kWas=y.kw?new Set(y.kw):kNow;
 const up=[],dn=[],rt=[],star=[];let other=0;
 for(const x of y.up){if(x[3]!=null&&kNow.has(x[3]))up.push(x);else if(x[4]>=7&&x[4]-x[2]<7)star.push(x);else other++}
 for(const x of y.dn){if(x[3]!=null&&kNow.has(x[3]))dn.push(x);else other++}
 for(const x of y.rt){if(x[3]!=null&&kWas.has(x[3])||(x[4]||0)>=6)rt.push(x);else other++}
 other+=y.rk.length;
 const body=row('BETTER',up,x=>`${nm(x)} +${x[2].toFixed(1)}`)+row('WORSE',dn,x=>`${nm(x)} -${(-x[2]).toFixed(1)}`)+row('RETIRED',rt,x=>`${nm(x)} (${x[2]})`)+row('NEW STAR',star,x=>`${nm(x)} ${x[4].toFixed(1)}`);
 return{body,other}}
/* ----- Full offseason in KEY PLAYERS mode ----- */
/* the free agents worth asking about: they beat my key player at the same spot (for WR: the weakest of the three) */
function kpFaBetter(t,pool){const k=kpOf(t),key=t.ro.filter(p=>k.has(p.id));
 return pool.filter(p=>{const m=key.filter(q=>q.ps===p.ps);if(!m.length)return false;return stdOv(p)>Math.min(...m.map(stdOv))})}
/* the computer's own free-agency rule for my team, as a wish list: holes first (best value at the position), then up to `signs` more by gain */
function kpFaWish(t,L){const m=FULL.minOf(L.rules),F=L.rules.full.fa,pool=L.fa.slice(),out=[];
 for(const ps in m){let c=t.ro.filter(p=>p.ps===ps).length;while(c<m[ps]){const b=pool.filter(p=>p.ps===ps&&!out.includes(p.id)).sort((a,c2)=>xoV(c2)-xoV(a))[0];if(!b)break;out.push(b.id);c++}}
 const g=pool.filter(p=>!out.includes(p.id)).map(p=>({p,g:xoGain(t,p)})).filter(z=>z.g>0).sort((a,b)=>b.g-a.g).slice(0,F.signs|0);
 return out.concat(g.map(z=>z.p.id))}
/* AUTO CUT that never takes a key player */
function kpAutoCut(t){const L=S.std,m=FULL.minOf(L.rules),k=kpOf(t),left={},out=[];for(const ps in m)left[ps]=t.ro.filter(p=>p.ps===ps).length;
 for(let n=xoSurplus(t);n>0;n--){const c=t.ro.filter(p=>!k.has(p.id)&&left[p.ps]>m[p.ps]&&!out.includes(p)).sort((a,b)=>xoV(a)-xoV(b)||(a.id<b.id?-1:1))[0];if(!c)break;out.push(c);left[c.ps]--}
 return out.map(p=>p.id)}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-kp]');if(!b||!S||!S.std)return;if(b.dataset.kp==='all')S.kp='all';else delete S.kp;save();openSet()}catch(x){}});
