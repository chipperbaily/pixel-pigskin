/* ---------- v6.03 (#614 clean-8, #621 clean-13, #627 96) THE RANKED PAGES ----------
   By Art's approved pictures. RANKED: you and the rival face to face (rmp.js RMP.face); the box in the middle has the badge, the rating, the way to the next rank and PLAY, which kicks off. Your name strip changes your uniform.
   The first time: "Find your rank". A game in progress: the score, RESUME, FORFEIT. A rank just won: "You're safe in GOLD". After a game the page is pst.js's; its middle row comes from here (RKP.result), and RANK UP! comes over it
   the first time a rank is reached in a season. ALL RANKS = rkall.js, MY STATS = rks.js, the days left = sea.js seaLeft. One name: RKP.
     RKP.html(msg)      RKP.result(a)  the row after a game      RKP.upSoon(a)  RANK UP! when there is one      RKP.rays(c)  the turning rays      RKP.head(title, tabs)  the top line of ALL RANKS and MY STATS ---------- */
const rkNum=n=>(n>0?'+':n<0?'−':'')+Math.abs(n);
const rkLv=v=>(Math.floor(v*10)/10).toFixed(1),rkLvN=v=>RK_RANKS[clamp(Math.floor(+v||1)-1,0,RK_RANKS.length-1)][0],rkBotT=v=>rkLvN(v)+' bot · '+rkLv(v);   /* the title card before a kickoff (sea.js): "BRONZE bot · 2.0" */
/* THE helmet (v5.68, #413: one drawing for my team, friends, rivals and DAILY): h = {shell, stripe, mask, line}, inner = what sits on the shell (a logo, the rank badge) */
/* v5.93 (#593): Art's new helmet (teamart.js PPTEAM.helmSide, 130 x 98). wing = the plain wing in this colour, for a team without a logo; inner sits on the shell: a logo's middle is 49 46 with a radius of 14, an emblem stands at 20 49 */
function rkHelmet(h,px,o){o=o||{};const st=h.stripe||h.shell,no=st===h.shell;let s='';try{s=PPTEAM.helmSide({c:[h.shell,no?h.mask||'#ffffff':st,h.mask||'#ffffff'],helm:{c:h.shell,st:h.st||'solid',stripe:h.band||{id:no?'none':'single',n:1,cs:[st,st,st]},mask:h.mask,logo:o.wing,nologo:!o.wing}},px)}catch(e){quiet('rkl:rkHelmet',e)}
 return s.replace(/^<svg [^>]*>/,`<svg class="rkhelm${o.cls?' '+o.cls:''}" width="${px}" height="${Math.round(px*.754)}" viewBox="0 0 130 98"${o.flip?' style="transform:scaleX(-1)"':''} ${o.lab?`role="img" aria-label="${hmEsc(o.lab)}"`:'aria-hidden="true"'}>`).replace(/<\/svg>$/,(o.inner||'')+'</svg>')}
/* a team that has no logo art (a rival, DAILY's team): the wing in its logo colour */
function rkHelm(c,px,flip,lab){c=c||{};const sh=c.sh||'#59606e',st=c.st||'#30353f';return rkHelmet({shell:sh,stripe:st,mask:c.fm||'#ffffff'},px,{flip,lab,wing:c.lg||st})}
/* the rival's helmet, on the title card */
const rkBotHelm=(r,px)=>{const c=rkCol(r==null?200:r),v=rkRival(r==null?200:r);return rkHelm(rkuRivalHelm(v)||{sh:c[1],st:c[3],fm:'#ffffff',lg:c[2]},px,true,v.n+' helmet')};
const rkStakes=r=>[['Win by 20',20,0],['Win by 1',1,0],['Lose by 1',0,1],['Lose by 20',0,20]].map(([l,a,b])=>[l,Math.max(100,r+rkDelta(r,a,b))-r]);   /* a rating never goes below 100 */
/* the saved game in progress: score, quarter and clock (what gsPeek can read) */
function rkProg(){try{const o=rkSaved();if(!o)return null;const p0=S;S=o.S;let g=null;try{g=gsPeek(RK_ID)}finally{S=p0}const G0=g&&g.g;if(!G0)return null;
 const ql=G0.qLen||90,n=clamp(Math.ceil((ql*4-G0.clock)/ql+.0001),1,4),cl=G0.ot?Math.max(0,G0.clock|0):Math.max(0,Math.round(G0.clock-ql*(4-n)));
 return{me:G0.me|0,op:G0.op|0,q:G0.ot?'Overtime':'Quarter '+n,clk:Math.floor(cl/60)+':'+String(cl%60).padStart(2,'0')}}catch(e){return null}}
const rkPeak=()=>{const st=rkLoad();return st.r==null?null:Math.max(st.pk|0,st.r|0)};
/* the peak rating (MY TEAM's rewards go by it) */
onRankedResult('history',{after({a}){try{const st=rkLoad();st.pk=Math.max(st.pk|0,a.r0|0,a.r1|0);rkSave()}catch(e){quiet('rkl:rkApply',e)}}});
const RKP=(()=>{
const nx=ix=>ix>=0&&ix<9?RK_RANKS[ix+1][0]:'',badge=(k,px,o)=>rkBadgeK(k,px,Object.assign({ribbon:false,label:false},o));
const CAL='<svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true"><rect x="2" y="4" width="22" height="20" fill="#fff"/><rect x="2" y="4" width="22" height="7" fill="#d43a3a"/><path d="M8 1V7M18 1V7" stroke="#c8d0ea" stroke-width="3"/><path d="M6 15h3M12 15h3M18 15h3M6 20h3M12 20h3" stroke="#17191f" stroke-width="3"/></svg>';
const SHD='<svg width="26" height="30" viewBox="0 0 20 24" aria-hidden="true"><path d="M10 1L19 4V11C19 17 15 21 10 23C5 21 1 17 1 11V4Z" fill="#ffd400"/><path d="M6 12L9 15L14 8" fill="none" stroke="#0a4a2c" stroke-width="2.600"/></svg>';
/* the calendar: how long this season still runs; a tap says how seasons work */
function cal(){const l=seaLeft();return l?`<button type="button" class="rkcal${l.red?' red':''}" data-rka="how" aria-label="${l.t} in ${l.s}. How it works">${CAL}<b>${l.n}</b><span>${l.u.toUpperCase()} LEFT<small>in ${l.s}</small></span></button>`:''}
const top=pl=>`<header class="rkh"><h1>RANKED</h1>${cal()}<span></span><button type="button" class="kbt rktr" data-tro="open">${SOV.cup}TROPHIES</button><button type="button" class="kbt" data-rt="open">MY TEAM</button><button type="button" class="kbt" data-rka="o">RANKS</button>${pl?'':'<button type="button" class="kbt" data-rks="open">STATS</button>'}<button type="button" class="kbt y" data-rk="home">HOME</button></header>`;
/* the rival in the uniform he will wear against mine (the same call the kickoff makes, rt.js) */
const rkFoe=r=>{const v=rkRival(r),t=MTE.look('rk'),b=rkuRivalTeam(v);return{v,b,f:GSP.foe('rk','rk:'+v.ix,b,RTX.rtUni(rtGet()),rkuRivalUni(v,t.k.L[t.k.u].jc),{me:0,teams:[b,b]})}};
function foe(r){const{v,b,f}=rkFoe(r),lv=Math.floor(rkLevel(r)),m=GSP.figure(b,f.u);m.num=54;return{man:MTE.man(m,'b',300,true),c:v.col.c,name:v.n,l:f.n?hmEsc(f.n)+' UNIFORM':lvName(lv)+' '+lv,sw:'data-rk="ouni"'}}
const me=()=>{const t=MTE.look('rk');return{man:MTE.man(t,'b',300),c:t.c,name:t.n,l:hmEsc(t.k.L[t.k.u].n)+' UNIFORM',sw:t.k.L.length>1?'data-rk="uni"':''}};
/* the saved game doesn't count yet (lve.js) */
const early=()=>{const o=rkSaved();if(!o)return false;const p0=S;try{S=o.S;const g=gsPeek(RK_ID);return!!g&&LVE.free(g.g)}catch(e){return false}finally{S=p0}};
const bar=(p,n)=>`<div class="rkbr"><i style="width:${p}%"></i>${n||''}</div>`;
function mid(msg){const st=rkcInit(rkLoad()),r=st.r,pl=r==null,ix=rkRankIx(r),k=rkKey(r),sv=rkSaved(),note=msg?`<p class="rkmg" role="status">${hmEsc(msg)}</p>`:'';
 if(sv){const p=rkProg();return`<h2>Your game waits</h2>${p?`<div class="rksc2"><b>${p.me}</b><span>${p.q}<br>${p.clk}</span><b>${p.op}</b></div>`:''}${note||`<p class="rkln">${badge(k,34)} <b>${pl?'Not placed yet':`${RK_RANKS[ix][0]}, ${r}`}</b></p>`}<button type="button" class="stgo" data-rk="resume">RESUME</button>${early()?`<button type="button" class="stb" data-rk="free">${LVE.LINK}</button>`:'<button type="button" class="stb" data-rk="ff1">FORFEIT, a loss by 20</button>'}`}
 if(pl)return`<div class="rkq">${badge(0,68)}</div><h2>Find your rank</h2>${note||'<p>One game decides where you start.</p>'}<div class="rk3">${[1,2,3].map(i=>`<span>${badge(i,40)}<b>${RKBD.R[i][0]}</b></span>`).join('')}</div><div class="rkgo"><button type="button" class="stgo" data-rk="play">PLAY</button>${GSP.btn('rk','gsrk')}</div>`;
 const s=rkStakes(r),n=100-Math.round(r%100),sh=rkcShield(),L=st.hist.slice(0,5).reverse();
 return`<div class="rkme">${badge(k,104,{big:1})}<div><h3>${RK_RANKS[ix][0]}</h3><strong>${r}</strong><small>${st.cw|0} win${st.cw===1?'':'s'}, ${st.cl|0} loss${st.cl===1?'':'es'}</small></div></div>
 ${bar(ix>=9?100:Math.round(r%100))}<p class="rknx"><b>${ix>=9?'The top rank':`${n} point${n===1?'':'s'} to ${nx(ix)}`}</b>${ix<9?badge(k+1,30):''}</p>
 ${note||(sh!=null?`<div class="rksf">${SHD}<p><b>You're safe in ${RK_RANKS[sh][0]}.</b><br>One loss can't drop you.</p></div>`:L.length?`<p class="rkls"><b>Last games</b>${L.map(g=>!g.ff&&g.me>g.op?'<i class="w">W</i>':'<i>L</i>').join('')}</p>`:'')}
 <div class="rkgo"><button type="button" class="stgo" data-rk="play">PLAY<small>Up to ${rkNum(s[0][1])} or ${s[3][1]?rkNum(s[3][1]):'0'}</small></button>${GSP.btn('rk','gsrk')}</div>`}
function rankedPage(msg){const r=rkLoad().r,i=seaIx();if(i>=0)seaHas(i);return RMP.face(me(),foe(r==null?200:r),mid(msg),top(r==null),'rkx')}
/* ----- after a game: the badge, the new rating, the bar with the new part ----- */
function resultRow(a){const ix=rkRankIx(a.r1),k=ix+1,d=a.pl?0:a.r1-a.r0,p1=ix>=9?100:a.r1%100,p0=a.pl||a.up?0:ix>=9?100:a.down?100:a.r0%100,l=seaLeft(),lo=Math.min(p0,p1),n=100-a.r1%100;
 const say=a.pl?'You start at '+RK_RANKS[ix][0]:a.prot?'Still '+RK_RANKS[ix][0]:a.down?'Down to '+RK_RANKS[ix][0]:'';
 return`${badge(k,76,{big:1})}<div><p><b>${a.r1}</b>${a.pl?'':`<i class="${d>=0?'':'dn'}">${rkNum(d)||'0'}</i>`}<span>${ix<9?`${n} to ${nx(ix)}`:'The top rank'}</span></p>${bar(lo,`<u class="${d<0?'dn':''}" style="left:${lo}%;width:${Math.abs(p1-p0)}%"></u>`)}<small>${say?`<em>${a.prot?SHD:''}${say}</em> `:''}${l?`<span><b>${l.t}</b> in ${l.s}</span>`:''}</small></div>${ix<9?badge(k+1,38):''}`}
/* ----- RANK UP! (and YOU START AT, after the first game) ----- */
const rays=c=>`<div class="rkrw" aria-hidden="true"><div class="rkry" style="background:repeating-conic-gradient(${PPTEAM.mix(c,'#0b0b12',.62)} 0 10deg,${PPTEAM.mix(c,'#0b0b12',.76)} 10deg 20deg)"></div></div>`;
let UT=0;
function upSoon(a){clearTimeout(UT);if(!a||!(a.pl||a.first))return;const g=G;UT=setTimeout(()=>{if(G===g&&UI.scr==='post'&&!QBOX.on())up(a)},matchMedia('(prefers-reduced-motion:reduce)').matches?1200:2600)}
function up(a){const i=rkRankIx(a.r1),c=RKBD.R[i+1],s=seaIx(),G2=a.had?[]:MTE.gifts(i).filter(x=>x[1]!=='em').slice(0,s>=0?3:4),e=scrOvMake('rkup');
 const em=s>=0?(seaHas(s,()=>{if(scrOvOn('rkup'))up(a)})?seaImg(s,i,''):''):'',list=G2.map(x=>x[0]).concat(s>=0?[RK_RANKS[i][0]+' emblem']:[]);
 e.innerHTML=`${rays(c[1])}<div class="rkupl"><h1>${a.pl?'YOU START AT':'RANK UP!'}</h1>${badge(i+1,210,{big:1,shine:1})}<h2 style="color:${c[2]}">${c[0]}</h2></div>
 <div class="rkupr">${list.length?`<section><h2>New for MY TEAM</h2><div>${MTE.show(i,150)}<ul>${list.map(x=>`<li>${hmEsc(x)}</li>`).join('')}</ul>${em}</div><button type="button" class="stb" data-rkup="try">TRY THEM ON</button></section>`:''}<div class="rkupb"><button type="button" class="stgo" data-rkup="again">PLAY AGAIN</button><button type="button" class="stb" data-rkup="rk">RANKED</button></div></div><button type="button" class="kbt y rkuph" data-rkup="home">HOME</button>`;
 scrOvShow('rkup');try{sfx('td')}catch(x){quiet('rkl:up',x)}const b=e.querySelector('.stgo');if(b)try{b.focus({preventScroll:true})}catch(x){/*fine: focus*/}RKP.upK=i}
document.addEventListener('click',e=>{try{if(!scrOvOn('rkup'))return;const b=e.target.closest&&e.target.closest('[data-rkup]'),a=b?b.dataset.rkup:'';if(!b&&!(e.target.closest&&e.target.closest('#rkup')))return;scrOvHide('rkup',true);if(!a)return;rkLand();
 if(a==='again')rkGo();else if(a==='home'){scrOvHide('rk');openHome()}else if(a==='try'){scrOvHide('rk');MTE.open('rk');MTE.rewards(RKP.upK)}}catch(x){quiet('rkl:up click',x)}});
/* ----- the taps on RANKED ----- */
const lose=()=>{const r=rkLoad().r;return r==null?`You would start at ${rkPlace(0,20)}.`:`You lose ${-rkStakes(r)[3][1]} points.`};
const askFf=f=>QBOX.ask({t:'Forfeit?',p:'It counts as a loss by 20. '+lose(),b:[['KEEP THE GAME'],['YES, FORFEIT',f,'red']]});
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('button[data-rk]');if(!b)return;const a=b.dataset.rk;
 if(a==='uni'){MTE.next();rkOpen();const n=document.querySelector('#rk [data-rk=uni]');if(n)n.focus({preventScroll:true})}
 else if(a==='ff1')askFf(rkForfeit);else if(a==='free'&&early()){rkDrop();rkOpen(LVE.SAY)}}catch(x){quiet('rkl:on click',x)}});
const head=(t,tabs)=>`<header class="rkh"><button type="button" class="kbt rkbk" data-rkbk="1"><i aria-hidden="true"></i>BACK</button><h1>${t}</h1><span></span>${tabs}<button type="button" class="kbt y" data-rkbk="home">HOME</button></header>`;
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-rkbk]');if(!b)return;const o=['rkall','rkst'].find(scrOvOn);if(o)scrOvHide(o,true);if(b.dataset.rkbk==='home'){scrOvHide('rk');try{hpClose()}catch(x){/*fine: not open*/}openHome()}else{const q=document.querySelector('#rk.on .stgo');if(q)q.focus({preventScroll:true})}}catch(x){quiet('rkl:back',x)}});
queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{RKP,RKBD,rkBadgeK,rkKey,rkHelm,rkProg,rkPeak,rkStakes})}catch(e){quiet('rkl:start',e)}});
/* v6.67 (#892, 9): on an upright phone the players stand below the box, however tall it is; where that leaves them too small, the box gets tighter first */
function rkFit(){const e=document.querySelector('#rk.on .rkx'),x=e&&e.querySelector('.rmx');if(!x)return;const M=e.querySelectorAll('.rmm');e.classList.remove('tight');M.forEach(m=>m.style.height='');if(innerWidth>700||innerWidth>innerHeight)return;
 const room=()=>e.getBoundingClientRect().bottom-x.getBoundingClientRect().bottom-parseFloat(getComputedStyle(M[0]).bottom)-8;if(room()<190)e.classList.add('tight');const h=Math.max(130,Math.floor(room()));M.forEach(m=>{if(m.getBoundingClientRect().height>h)m.style.setProperty('height',h+'px')})}
{const s0=scrOvShow;scrOvShow=function(id){const r=s0.apply(this,arguments);if(id==='rk')try{rkFit()}catch(e){quiet('rkl:fit',e)}return r}}addEventListener('resize',()=>{try{rkFit()}catch(e){quiet('rkl:fit',e)}});
return{foe:rkFoe,askFf,html:rankedPage,result:resultRow,upSoon,up,rays,head,upK:0}})();
