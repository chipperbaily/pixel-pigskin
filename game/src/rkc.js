/* v5.24 (#263, RANKED v3 JOB A): the career line, rank protection, friend NEWS and a named rival team for each rank.
   Career (kept in the ranked save, and in the cloud profile as cr so it follows the account and friends see it): wins and losses (forfeits are losses),
   the best win (margin and score), the current streak (+wins / -losses), the best win streak, the last rank-up (rank and time), when the peak was set.
   Rank protection: a rank-up gives one shield; the first loss after it can't drop the rating below the new rank's floor, and uses the shield up
   (even when it would not have dropped). Placement gives none. NEWS on FRIENDS: from friends' cr (last 7 days, 5 lines, newest first).
   The rival: the ranked bot plays as a named team in its rank's colours (look only). */
const RK_RIVALS=['COPPER COYOTES','BRONZE BISON','SILVER STALLIONS','GOLD GRIZZLIES','PLATINUM PUMAS','EMERALD SERPENTS','DIAMOND DRAGONS','ALL-PRO ACES','LEGEND KNIGHTS','HOF MONARCHS'];
function rkRival(r){const i=rkRankIx(r==null?200:r),c=RK_RANKS[i];return{n:RK_RIVALS[i],col:{c:c[1],d:c[2]},ix:i}}
/* the career fields: a save from before v5.24 starts from its history (the last 20 games) */
function rkcInit(st){if(st.cw!=null&&st.cl!=null)return st;const h=st.hist||[];let w=0,l=0,bw=null;
 for(const g of h){const win=!g.ff&&g.me>g.op;if(win){w++;const m=g.me-g.op;if(!bw||m>bw.m)bw={m,me:g.me,op:g.op}}else l++}
 let ws=0;for(const g of h){const win=!g.ff&&g.me>g.op;if(ws===0)ws=win?1:-1;else if(ws>0&&win)ws++;else if(ws<0&&!win)ws--;else break}
 let bs=0,run=0;for(let i=h.length-1;i>=0;i--){const g=h[i];if(!g.ff&&g.me>g.op){run++;bs=Math.max(bs,run)}else run=0}
 st.cw=w;st.cl=l;st.bw=bw;st.ws=ws;st.bs=bs;if(!('sh' in st))st.sh=null;return st}
{const a0=rkApply;rkApply=function(me,op,how){const st=rkcInit(rkLoad()),sh=st.sh,pk0=Math.max(st.pk|0,st.r|0);const a=a0.apply(this,arguments);
 try{const win=how!=='ff'&&me>op;
  if(!a.pl&&!win&&Number.isInteger(sh)&&sh>=0){st.sh=null;const fl=(sh+1)*100;
   if(a.r1<fl){const h=st.hist[0];a.r1=fl;st.r=fl;if(h){h.r=fl;h.d=fl-a.r0;h.pr=1}a.down=rkRankIx(fl)<rkRankIx(a.r0);a.prot=1}}
  if(win){st.cw++;st.ws=st.ws>0?st.ws+1:1;st.bs=Math.max(st.bs|0,st.ws);const m=me-op;if(!st.bw||m>st.bw.m)st.bw={m,me,op}}
  else{st.cl++;st.ws=st.ws<0?st.ws-1:-1}
  if(a.up){const i=rkRankIx(a.r1);st.sh=i;st.ru={k:i,t:Date.now()}}
  if(!a.pl&&a.r1>pk0)st.pkt=Date.now();else if(a.pl)st.pkt=Date.now();
  st.pk=Math.max(st.pk|0,st.r|0);rkSave();rkcCloudSoon()}catch(e){quiet('rkc:rkApply',e)}return a}}
const rkcShield=()=>{const st=rkLoad();return st.r!=null&&Number.isInteger(st.sh)&&st.sh>=0?st.sh:null};
/* the career tiles on RANKED */
function rkcHtml(){const st=rkcInit(rkLoad());if(st.r==null)return'';const pk=rkPeak(),k=rkKey(pk),b=st.bw,ws=st.ws|0;
 const t=(lab,val,sub)=>`<div class="rkct"><small>${lab}</small><b>${val}</b>${sub?`<span>${sub}</span>`:''}</div>`;
 return`<div class="rkcar" aria-label="Career">${t('PEAK',`${rkBadgeK(k,20)}${pk}`,hmEsc(RKBD.R[k][0]))}${t('RECORD',(st.cw|0)+'-'+(st.cl|0),'W-L')}${t('BEST WIN',b?'+'+b.m:'—',b?b.me+'-'+b.op:'no win yet')}${t('STREAK',ws>0?'W'+ws:ws<0?'<i class="rkql">L'+(-ws)+'</i>':'—','best W'+(st.bs|0))}</div>`}
const RKC_SHD='<svg class="rkshd" viewBox="0 0 20 24" width="22" height="26" aria-hidden="true"><path d="M10 1 L19 4 V11 C19 17 15 21 10 23 C5 21 1 17 1 11 V4 Z" fill="var(--rk-gold)" stroke="var(--rk-ln)" stroke-width="1.5"/><path d="M6 12 L9 15 L14 8" fill="none" stroke="var(--rk-card)" stroke-width="2.4"/></svg>';
{const h0=rkHtml;rkHtml=function(msg){let s=h0.apply(this,arguments);try{const st=rkLoad();if(st.r==null)return s;
 const sh=rkcShield();if(sh!=null&&!rkSaved())s=s.replace('<div class="rkrat">',`<div class="rkprot" role="note">${RKC_SHD}<span>RANK PROTECTED: your next loss can't drop you below ${hmEsc(RK_RANKS[sh][0])}.</span></div><div class="rkrat">`);
 s=s.replace('<div class="rklab">LAST GAMES</div>',`${rkcHtml()}<div class="rklab">LAST GAMES</div>`)}catch(e){quiet('rkc:rkHtml',e)}return s}}
/* the post screen: RANK PROTECTED */
{const p0=endGameShow;endGameShow=function(d){const out=p0.apply(this,arguments);try{const a=G&&G.rk&&G.rkDone;if(a&&a.prot){const e=$('post')&&$('post').querySelector('.rkpost .sm');
 if(e)e.innerHTML=`<span class="rkprot rkprp">${RKC_SHD}${sc('RANK PROTECTED: STILL '+rkRankName(a.r1))}</span>`}}catch(e){quiet('rkc:endGameShow',e)}return out}}
/* the rival team: the ranked bot's name and colours (look only; set before MY RANKED TEAM checks the jerseys don't clash) */
{const g0=startGame;startGame=function(){try{if(RKD.arm&&S&&S.sbx&&EXH&&EXH.o){const v=rkRival(RKD.arm.pl?200:RKD.arm.r);EXH.o.name=v.n;EXH.o.col=v.col;EXH.o.uni=null}}catch(e){quiet('rkc:startGame',e)}return g0.apply(this,arguments)}}
/* ---- the cloud: cr on the profile (kept on every whole-profile write, like tm and pk) ---- */
function rkcCloudOf(){const st=rkcInit(rkLoad());if(st.r==null)return null;const n=v=>Math.max(0,Math.min(100000,v|0));
 const o={w:n(st.cw),l:n(st.cl),ws:Math.max(-100000,Math.min(100000,st.ws|0)),bs:n(st.bs),bm:n(st.bw?st.bw.m:0)};
 if(st.ru&&Number.isInteger(st.ru.k)){o.ru=st.ru.k;o.rut=Math.max(0,Math.round(st.ru.t||0))}if(st.pkt)o.pkt=Math.max(0,Math.round(st.pkt));return o}
let RKC_CT=0;function rkcCloudSoon(){clearTimeout(RKC_CT);RKC_CT=setTimeout(()=>{rkcCloud().catch(()=>{})},2500)}
async function rkcCloud(){if(!(typeof acEmail==='function'&&acEmail())||!FD.me)return;const cr=rkcCloudOf();if(!cr)return;if(JSON.stringify(FD.me.cr||null)===JSON.stringify(cr))return;
 const c=await fdConn();await c.ad.update('profiles/'+c.uid,{cr,t:Date.now()});FD.me.cr=cr}
{const s0=fdSync;fdSync=async function(c){const p=await s0.apply(this,arguments);try{if(p){const st=rkLoad();
  if(p.cr&&typeof p.cr==='object'&&(st.cw==null||(p.g|0)>=(st.g|0)&&((p.cr.w|0)+(p.cr.l|0))>((st.cw|0)+(st.cl|0)))){   /* a new phone takes the career from the account */
   const q=p.cr;st.cw=q.w|0;st.cl=q.l|0;st.ws=q.ws|0;st.bs=q.bs|0;if(q.bm&&(!st.bw||st.bw.m<q.bm))st.bw={m:q.bm,me:null,op:null};if(Number.isInteger(q.ru))st.ru={k:q.ru,t:q.rut|0};if(q.pkt)st.pkt=q.pkt;if(!('sh' in st))st.sh=null;rkSave()}
  else if(JSON.stringify(p.cr||null)!==JSON.stringify(rkcCloudOf()))rkcCloudSoon()}}catch(e){quiet('rkc:fdSync',e)}return p}}
/* ---- NEWS on FRIENDS: from the friends' career fields, the last 7 days, at most 5, newest first ---- */
function fdNews(ls,now){now=now||Date.now();const wk=7*864e5,out=[];
 for(const f of ls||[]){if(f.mine||!f.cr||typeof f.cr!=='object')continue;const q=f.cr,nm=hmEsc(f.nick||'');
  if(Number.isInteger(q.ru)&&q.ru>=0&&q.ru<=9&&q.rut&&now-q.rut<wk)out.push({t:q.rut,k:q.ru+1,h:`<b>${nm}</b> reached ${hmEsc(RK_RANKS[q.ru][0])}`});
  if(q.pkt&&now-q.pkt<wk&&f.pk&&!(Number.isInteger(q.ru)&&q.rut&&Math.abs(q.rut-q.pkt)<6e4))out.push({t:q.pkt,k:rkKey(f.pk),h:`<b>${nm}</b> set a new peak: ${f.pk|0}`});
  if((q.ws|0)>=3&&f.t&&now-f.t<wk)out.push({t:f.t-1,k:rkKey(f.g?f.r:null),h:`<b>${nm}</b> is on a ${q.ws|0}-game win streak`})}
 return out.sort((a,b)=>b.t-a.t).slice(0,5)}
function fdNewsHtml(ls){const n=fdNews(ls);if(!n.length)return'';
 return`<div class="rklab fdnwh">NEWS</div><ul class="fdnews">${n.map(x=>`<li>${rkBadgeK(x.k,22)}<span>${x.h}</span><small>${fdAgo(x.t)}</small></li>`).join('')}</ul>`}
const fdAgo=t=>{const m=Math.max(0,Math.round((Date.now()-t)/6e4));return m<60?(m<2?'just now':m+' min ago'):m<1440?Math.round(m/60)+' h ago':Math.round(m/1440)+' d ago'};
{const h0=fdHtml;fdHtml=function(){let s=h0.apply(this,arguments);try{if(FD.st==='ok'&&FD.list&&FD.list.length>1){const nh=fdNewsHtml(FD.list);if(nh)s=s.replace(/(<\/ol>)/,'$1'+nh)}}catch(e){quiet('rkc:fdHtml',e)}return s}}
try{queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{RK_RIVALS,rkRival,rkcInit,rkcHtml,rkcShield,rkcCloudOf,rkcCloud,fdNews,fdNewsHtml,rkApplyNow:(a,b,h)=>rkApply(a,b,h)})}catch(e){quiet('rkc:start',e)}})}catch(e){quiet('rkc:start',e)}
