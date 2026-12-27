/* ---------- v5.86 (#543) ALL RANKS: one screen from RANKED (tap the big badge, or ALL RANKS) with every rank, lowest first: its badge, this season's emblem and the rating that reaches it. Your rank is lit, the ones above it dimmed, the best of this
   season tagged. The season's name, dates and emblems come from the seasons folder (sea.js), so new art needs no game version; with no season on, the badges stand alone. One name: RKA. ---------- */
const RKA=(()=>{
 const day=t=>new Date(t).toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'America/New_York'});
 const end=i=>{const L=seaTab().L,n=L.length-1;return i<n?L[i+1].t0:L[n].t0+(i-n+1)*SEA_MS};
 function html(){const st=rkLoad(),i=seaIx(),on=i>=0,art=on&&seaHas(i,()=>{if(scrOvOn('rkall'))draw()}),me=st.r==null?-1:rkRankIx(st.r),bs=on&&st.sb&&st.sb[i]!=null?st.sb[i]:-1;
  let sub='Every 100 points is a new rank.';if(on){const e=end(i),n=Math.max(0,Math.ceil((e-seaT())/864e5));sub=`${seaFull(i)} · ${day(e-(i<seaTab().L.length?e-seaTab().L[i].t0:SEA_MS))} to ${day(e)} · ${n} day${n===1?'':'s'} left`}
  const row=(r,k)=>`<li class="rka${k===me?' me':me>=0&&k>me?' hi':''}"${k===me?' aria-current="true"':''}>${rkBadgeK(k+1,52)}<div class="rkat"><b>${hmEsc(RKBD.R[k+1][0])}</b><span>${k<9?(k+1)*100+'–'+((k+1)*100+99):'1000+'}${k===me?' · You: '+st.r:''}</span>${k===bs?'<em>BEST</em>':''}</div>${art?seaImg(i,k,'rkae'):''}</li>`;
  return`<div class="rks"><div class="rktop"><h1 class="mh">ALL RANKS</h1><span class="rkfill"></span><button class="btn alt rktb" data-rka="x">BACK</button></div><p class="rksub rkas">${hmEsc(sub)}</p><ol class="rkal">${RK_RANKS.map(row).join('')}</ol></div>`}
 function draw(){const e=scrOvMake('rkall'),y=e.scrollTop;e.innerHTML=html();e.scrollTop=y;return e}
 function open(){const e=draw();scrOvShow('rkall');const m=e.querySelector('.rka.me');if(m)e.scrollTop=Math.max(0,m.offsetTop-e.clientHeight/2);const b=e.querySelector('.btn');if(b)try{b.focus({preventScroll:true})}catch(x){quiet('rkall:open',x)}}
 {const h0=rkHtml;rkHtml=function(){return h0.apply(this,arguments).replace('data-rk="how">HOW RANKED WORKS</button>',m=>m+' <button type="button" class="rklink" data-rka="o">ALL RANKS</button>')}}
 document.addEventListener('click',e=>{try{const t=e.target.closest&&e.target.closest('[data-rka],#rk .rkhero>svg,#rk .rkhero>.rkbdg');if(!t)return;if(t.dataset&&t.dataset.rka==='x')scrOvHide('rkall',true);else open()}catch(x){quiet('rkall:on click',x)}});
 return{open,html}})();
try{queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{RKA})}catch(e){quiet('rkall:start',e)}})}catch(e){quiet('rkall:start',e)}
