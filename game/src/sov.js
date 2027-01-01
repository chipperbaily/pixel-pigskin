/* ---------- v6.07 (#617, clean-11) SEASON OVER, CHAMPIONS! and ALL AWARDS ----------
   By Art's approved pictures. The season's end: his player (head down, or cheering with the trophy), the record, how it ended in one line, the season recap in one line (MORE opens it), the team's MVP, NEXT SEASON.
   ALL AWARDS (an overlay, #aws): the MVP standing, his team's best at the left, the league's at the right. Everything comes from what the season already kept (aw.js awSeason, L.poRes, rcpBestWin); nothing is made up. One name: SOV.
     SOV.show()  draws and opens the season's end     SOV.awards()  the awards     SOV.text()  [the line under the record, how it ended] ---------- */
const SOV=(()=>{
const up=s=>hmEsc(String(s||'').toUpperCase()),fit=s=>s.replace('<svg ','<svg preserveAspectRatio="xMidYMax meet" '),num=s=>String(s).replace(/\d{4,}/g,v=>(+v).toLocaleString('en-US'));
const CUP='<svg viewBox="0 0 150 166" aria-hidden="true"><g stroke="#0b0b12" stroke-width="4" stroke-linejoin="round"><path d="M30 16H6v22c0 24 14 36 36 40M120 16h24v22c0 24-14 36-36 40" fill="none" stroke="#0b0b12" stroke-width="17"/><path d="M30 16H6v22c0 24 14 36 36 40M120 16h24v22c0 24-14 36-36 40" fill="none" stroke="#e0a400" stroke-width="9"/><path d="M26 4h98v40c0 36-16 56-36 66v24h16v28H46v-28h16v-24C42 100 26 80 26 44z" fill="#ffd400"/><path d="M106 4h18v40c0 36-16 56-36 66V98c12-12 18-30 18-54z" fill="#e0a400" stroke="none"/></g><ellipse cx="75" cy="44" rx="21" ry="13" fill="#8a4a1e" stroke="#0b0b12" stroke-width="3"/><path d="M64 44h22M69 40v8M75 40v8M81 40v8" stroke="#fff" stroke-width="2.500"/></svg>';
/* a team by its nickname, by its whole name when two share it */
function sovNick(L,id){const w=i=>L.teams[i].name.split(' ').pop();return L.teams.some((t,i)=>i!==id&&w(i)===w(id))?L.teams[id].name:w(id)}
/* my last playoff game that counted (the game for third place doesn't), and its round */
function sovLast(L){const R=L.poRes||[],me=L.me,cf=lgCfg(L),tot=S.std&&S.std.shape?stdRoundsOf(S.std.shape):cf.rnd.length;let o=null;for(const q of R)for(const g of q.games){if(g[0]!==me&&g[1]!==me)continue;if(q.r===tot-1&&q.games.length>1&&g[0]!==L.champ&&g[1]!==L.champ)continue;const i=g[0]===me?0:1;o={a:g[2+i],b:g[3-i],id:g[1-i],rn:q.r===tot-1?'final':q.r===tot-2?'semifinal':String(cf.rnd[q.r]||'round '+(q.r+1)).toLowerCase()}}return o}
function sovText(){const s='Season '+S.season,L=S.lg?LG():null;
 if(!L)return S.over==='champ'?[s+(S.champs>1?', title number '+S.champs:', your first title'),'You won the last game of the playoffs.']:S.over==='missed'?[s+', no playoffs','Five wins make the playoffs.']:[s+', out in the playoffs','You lost a playoff game.'];
 const g=sovLast(L),ch=L.champ!=null&&L.champ!==L.me?`The ${sovNick(L,L.champ)} won the title.`:'';
 if(S.over==='champ')return[s+(S.champs>1?', title number '+S.champs:', your first title'),g?`You beat the ${sovNick(L,g.id)} ${g.a}-${g.b} in the ${g.rn}.`:'You won the title.'];
 if(S.over==='missed'){const sd=L.po&&L.po.seeds,n=S.std&&S.std.shape?S.std.shape.po||0:sd?sd.reduce((a,x)=>a+x.length,0):0;return[s+', no playoffs',(ch+(n?` ${n} of ${L.teams.length} teams make the playoffs.`:'')).trim()]}
 if(g&&g.a>g.b){const n=S.std&&S.std.shape&&S.std.shape.po;return[s+', conference champions',(`You beat the ${sovNick(L,g.id)} ${g.a}-${g.b}, but only the top ${n||'teams'} of the ranking go on. `+ch).trim()]}   /* bundle 2 */
 return[s+', out in the '+(g?g.rn:'playoffs'),g&&g.id===L.champ&&g.rn==='final'?`You lost the title to the ${sovNick(L,g.id)} ${g.a}-${g.b}.`:((g?`You lost to the ${sovNick(L,g.id)} ${g.a}-${g.b}. `:'')+ch).trim()]}
const conf=t=>{const P=[t.c,t.d,'#ffffff'];let s='';for(let i=0;i<24;i++)s+=`<i style="left:${(i*37)%100}%;background:${P[i%3]};animation-delay:${(i*.17%2.2).toFixed(2)}s;animation-duration:${(2.6+i%5*.4).toFixed(2)}s"></i>`;return`<div class="sovc" aria-hidden="true">${s}</div>`};
const mvp=()=>{const r=S.lg?awSeason():null;return r&&r.mvp?r:null};
function sovShow(){const L=S.lg?LG():null,w=S.over==='champ',cf=L?lgCfg(L):null,r=L?L.rec[L.me]:S,t=MTE.mine(),x=sovText(),m=mvp(),own=w&&cf&&cf.champ&&!/^champions!?$/i.test(cf.champ)?cf.champ:'';
 const e=$('season');e.innerHTML=`<div class="sov${w?' w':''}">${MTE.stand(w?t.c:'#1b2440')}${w?conf(t):''}<div class="sovm" aria-hidden="true">${fit(MTE.man(t,w?'w':'l',300))}</div>${w?`<div class="sovk">${CUP}</div>`:''}
 <div class="sovr"><h1>${w?'CHAMPIONS!':'SEASON OVER'}</h1>
 <section class="sov1">${own?`<small>${hmEsc(own)}</small>`:''}<b>${up(S.name)}</b><p><strong>${(r.w|0)+'-'+(r.l|0)+(r.t?'-'+r.t:'')}</strong><span>${hmEsc(x[0])}</span></p><p class="sovh">${hmEsc(x[1])}</p><div class="sovn"></div></section>
 ${L?`<section class="sov2"><p>${m?`<b>${hmEsc(m.mvp)}</b><small>Your team's MVP</small>`:'<small>Play your games to earn awards.</small>'}</p>${awOn()?'<button type="button" class="stb" data-sov="aw">ALL AWARDS</button>':''}</section>`:''}
 <div class="sovb"><button type="button" class="stgo" id="bNext">NEXT SEASON</button>${w&&L&&awOn()?'<button type="button" class="stb" data-aws="season">SHARE</button>':''}${L?'<button type="button" class="stb" id="bSeaSt">STANDINGS</button>':''}</div></div>
 <button type="button" class="stb sovo" id="bSeaHome">HOME</button></div>`;
 $('bNext').onclick=newSeason;$('bSeaHome').onclick=()=>{try{save()}catch(x){quiet('sov:home',x)}openHome()};const st=$('bSeaSt');if(st)st.onclick=()=>lgOpenStand(true);rcpSeason();show('season');const b=$('bNext');try{b.focus({preventScroll:true})}catch(x){/*fine: focus*/}}
/* ----- ALL AWARDS ----- */
/* "R. DEAN · 1904 yds, 12 TD" -> [name, number] */
const cut=s=>{const i=String(s).lastIndexOf(' · ');return i<0?[s,'']:[s.slice(0,i),num(s.slice(i+3)).replace(/ yds\b/,' yards').replace(/ pts\b/,' points')]};
function sovAwHtml(){const L=LG(),r=awSeason()||{},g=r.lg||{},t=MTE.mine(),bw=rcpBestWin(Array.isArray(S.gl)?S.gl:[]),row=(k,s,v)=>s?`<li><p><small>${k}</small><b>${up(s)}</b></p><strong>${hmEsc(v)}</strong></li>`:'',of=(k,s,f)=>{if(!s)return'';const[a,b]=cut(s);return row(k,a,f?b.split(', ')[0]:b)};
 const line=[r.ps,r.ru,r.rc].filter(Boolean).map(cut).filter(x=>x[0]===r.mvp).map(x=>x[1].replace(/, (\d+) TD$/,(q,n)=>+n?`, ${n} touchdown${+n===1?'':'s'}`:'')),qb=r.ps&&cut(r.ps)[0]===r.mvp,ru=r.ru&&cut(r.ru)[0]===r.mvp,T=Object.assign({},t,{num:!r.mvp||qb?12:ru?25:84});
 const mine=of('Best passer',r.ps,1)+of('Best runner',r.ru,1)+of('Best receiver',r.rc,1)+(bw?row('Biggest win',bw.name,bw.score):'');
 return`<div class="rkpg awp"><header class="rkh"><button type="button" class="kbt rkbk" data-sov="back"><i aria-hidden="true"></i>BACK</button><h1>SEASON ${S.season} AWARDS</h1><b>${up(S.name)}</b><span></span><button type="button" class="kbt" data-aws="season">SHARE</button><button type="button" class="kbt y" data-sov="home">HOME</button></header>
 <div class="awg"><section class="awm"><div>${MTE.stand(t.c)}<div aria-hidden="true">${fit(MTE.man(T,r.mvp?'w':'b',260))}</div></div><p>${r.mvp?`<small>Your team's MVP</small><b>${hmEsc(r.mvp)}</b><span>${hmEsc(line[0]||'')}</span>`:'<span>Play your games to earn awards.</span>'}</p></section>
 <section><h2>Your team</h2><ul>${mine||'<li class="no"><p><small>Nobody yet: only games you play are counted.</small></p></li>'}</ul></section>
 <section><h2>The league</h2><ul>${L.champ!=null?row('Champion',sovNick(L,L.champ),L.champ===L.me?'You!':''):''}${of('Best record',g.best)}${of('Best offense',g.off)}${of('Best defense',g.def)}${of('Most improved',g.imp)}</ul></section></div></div>`}
function sovAwards(){const e=scrOvMake('aws');sovAwards.b=document.activeElement;scrOvShow('aws');e.innerHTML=sovAwHtml();const b=e.querySelector('[data-sov=back]');if(b)try{b.focus({preventScroll:true})}catch(x){/*fine: focus*/}}
function sovClose(){scrOvHide('aws');const b=sovAwards.b;if(b&&b.isConnected)try{b.focus({preventScroll:true})}catch(x){/*fine: focus*/}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-sov]');if(!b)return;const k=b.dataset.sov;try{if(k==='aw')sovAwards();else if(k==='back')sovClose();else if(k==='home'){sovClose();try{save()}catch(x){quiet('sov:save',x)}openHome()}else if(k==='more'){const c=b.closest('.rcpc'),o=c.classList.toggle('on');b.textContent=o?'CLOSE':'MORE';b.setAttribute('aria-expanded',o)}}catch(x){quiet('sov:on click',x)}});
queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{SOV})}catch(e){quiet('sov:start',e)}});
return{cup:CUP,show:sovShow,awards:sovAwards,text:sovText,close:sovClose}})();
