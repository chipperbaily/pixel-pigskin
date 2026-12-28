/* ---------- v5.86 (#543), v6.03 (#614, #621): ALL RANKS, two tabs. RANKS: ten badges, yours green, the higher ones dimmer; a tap shows its points, what it opens in MY TEAM and this season's emblem below; it opens on the next rank.
   HOW IT WORKS: five short rules (text.js rank.*, a text pack may change them) and what your next game can bring (rkDelta). What a rank opens comes from MY TEAM's list (mte.js gifts), the days left from sea.js. One name: RKA. ---------- */
const RKA=(()=>{
 let tab='r',pick=0;
 const cell=(k,me)=>`<button type="button" class="${k===me?'me':me>=0&&k>me?'hi':''}${k===pick?' on':''}" data-rka="k:${k}" aria-pressed="${k===pick}">${rkBadgeK(k+1,62,{label:false})}<b>${k===me?'YOU: ':''}${RK_RANKS[k][0]}</b></button>`;
 function ranks(me){const i=seaIx(),l=seaLeft(),g=MTE.gifts(pick).filter(x=>x[1]!=='em').map(x=>x[0]);
  return`<div class="rkag">${RK_RANKS.map((r,k)=>cell(k,me)).join('')}</div><section class="rkaf" role="status"><div><h2>${RK_RANKS[pick][0]}</h2><b>${pick<9?`${(pick+1)*100} to ${pick*100+199} points`:'1000 points and up'}</b></div><p>${g.length?`<b>Opens:</b> ${hmEsc(g.join(', '))}`:''}</p>${i>=0?`<span>${l?`${l.s} emblem<br><b>${l.t}</b>`:''}</span>${seaHas(i,()=>{if(scrOvOn('rkall')&&tab==='r')draw()})?seaImg(i,pick,''):''}`:''}</section>`}
 function how(r){const l=seaLeft(),V={cut:500},L=['up','down','rivals','leave'].map(k=>txh('rank.'+k,V).split('|'));if(l)L.push([`${l.s}: ${l.t}, to ${l.to}`,txh('rank.end',V)]);
  return`<div class="rkhw2"><section>${L.map(x=>`<div><h3>${x[0]}</h3><p>${x[1]||''}</p></div>`).join('')}</section><section><h2>Your next game</h2>${rkStakes(r==null?200:r).map(s=>`<p class="rkst2"><b>${s[0]}</b><i class="${s[1]>=0?'':'ng'}">${s[1]?rkNum(s[1]):'0'}</i></p>`).join('')}</section></div>`}
 function html(){const st=rkLoad(),me=st.r==null?-1:rkRankIx(st.r),T=(k,t)=>`<button type="button" class="frt${tab===k?' on':''}" data-rka="t:${k}" aria-pressed="${tab===k}">${t}</button>`;
  return`<div class="rkpg">${RKP.head('ALL RANKS',T('r','RANKS')+T('h','HOW IT WORKS'))}${tab==='r'?ranks(me):how(st.r)}</div>`}
 function draw(sel){const e=scrOvMake('rkall');e.innerHTML=html();const f=sel&&e.querySelector(sel);if(f)try{f.focus({preventScroll:true})}catch(x){/*fine: focus*/}return e}
 function open(t){const r=rkLoad().r;tab=t==='how'?'h':'r';pick=r==null?0:Math.min(9,rkRankIx(r)+1);draw();scrOvShow('rkall');const b=document.querySelector('#rkall .on');if(b)try{b.focus({preventScroll:true})}catch(x){/*fine: focus*/}}
 document.addEventListener('click',e=>{try{const t=e.target.closest&&e.target.closest('[data-rka],[data-rk="how"]');if(!t)return;const a=t.dataset.rka||'how';if(a[1]!==':'){open(a);return}if(a[0]==='t')tab=a.slice(2);else pick=+a.slice(2);draw(`[data-rka="${a}"]`)}catch(x){quiet('rkall:on click',x)}});
 queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{RKA})}catch(e){quiet('rkall:start',e)}});
 return{open,html}})();
