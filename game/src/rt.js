/* v5.21 (#271 4): MY RANKED TEAM. Looks only: both teams stay rated 5 and nothing here changes play.
   The team: name (16 characters, RANDOM), its colours and uniforms (LOOK's own editor since v5.66, rku.js), helmet stripe, gold trim,
   gold facemask, a helmet logo and its colour, the field (turf, midfield, end zones: the FIELD LOOK pictures), and the rank badge as a helmet decal and/or a sleeve patch.
   Unlocks go by the PEAK rank (rkPeak), so a later drop takes nothing away: START (name, colours, uniform, 6 logos, the helmet badge),
   GOLD (stripes, 3 logos, the sleeve patch), DIAMOND (the field patterns and end zone art, 2 logos), HALL OF FAME (gold trim, gold facemask, the crest).
   Stored on the phone (pixelPigskin.rkTeam) and, signed in, in the cloud profile (tm) so friends draw it. Shows in ranked games, on RANKED, on FRIENDS
   and in online games started from FRIENDS (the friend's phone gets it as the room's team). */
const RT_KEY='pixelPigskin.rkTeam';
const RT_TIER=[[0,'START'],[4,'GOLD'],[7,'DIAMOND'],[10,'HALL OF FAME']];   /* rank keys (rkKey): GOLD 4, DIAMOND 7, HALL OF FAME 10 */
/* the 12 helmet logos, drawn as paths around (0,0), radius about 10; need = the rank key that unlocks it */
const RT_LOGOS=[['M','Letter',0],['star','Star',0],['ball','Ball',0],['dia','Diamond',0],['plus','Plus',0],['peak','Peak',0],
 ['bolt','Bolt',4],['spark','Spark',4],['shield','Shield',4],['burst','Burst',7],['crown','Crown',7],['crest','Crest',10]];
const RT_MID=[['NONE',0],['PANTHER',7],['MONOGRAM',7],['STAR',0],['SHIELD',7]],RT_EZ=[['STRIPES',0],['SOLID',0],['SLASHES',7],['CHEVRONS',7],['CHECKER',7],['DIAMONDS',7]];
const RT_BD=[['HELMET',0],['SLEEVE',4],['BOTH',4],['OFF',0]];
const RT_HEX=/^#[0-9a-f]{6}$/;
const RTE={tab:'logo',fr:0};
function rtFix(o){o=o&&typeof o==='object'?o:{};const n=v=>Number.isInteger(v)?v:0,b=v=>v===true;
 return{n:rtNameFix(o.n)||'',c:RT_HEX.test(o.c)?o.c:'#7a1522',d:RT_HEX.test(o.d)?o.d:'#ffc324',u:clamp(n(o.u),0,2),lg:clamp(n(o.lg),0,RT_LOGOS.length-1),st:b(o.st),gt:b(o.gt),fm:b(o.fm),
  fl:clamp(n(o.fl),0,1),mid:clamp(Number.isInteger(o.mid)?o.mid:3,0,4),ez:clamp(n(o.ez),0,5),bd:clamp(n(o.bd),0,3),w:rkuFixW(o.w),em:o.em!==false}}   /* em (v5.69, #430): the season emblem at midfield; mid is what shows without it */
const rtNameFix=t=>String(t||'').toUpperCase().replace(/[^A-Z0-9 ']/g,'').replace(/\s+/g,' ').trim().slice(0,16);
function rtNameWhy(t){const n=rtNameFix(t);if(n.length<3)return'3 to 16 letters, numbers, spaces and \'.';const q=n.toLowerCase().replace(/[ ']/g,'');if(FD_BAD.some(w=>q.includes(w)))return'Pick a different name.';return''}
function rtGet(){try{const o=JSON.parse(lsGet(RT_KEY)||'null');if(o&&o.v===1)return Object.assign(rtFix(o),{set:1})}catch(e){}return rtFix({n:rtDefName()})}
function rtSet(t){const o=Object.assign(rtFix(t),{v:1});try{lsSet(RT_KEY,JSON.stringify(o))}catch(e){}rtCloudSoon()}
const rtOn=()=>{try{return!!lsGet(RT_KEY)}catch(e){return false}};
/* v5.22 (#277 3): one default from the first time a nickname is known, kept (pixelPigskin.rkTeamDef); it always fits 16 and is never cut mid-word */
function rtDefName(){try{const k='pixelPigskin.rkTeamDef',s=lsGet(k);if(s)return s;const n=(FD.me&&FD.me.nick)||fdCache().nick;if(!n)return'MY RANKED TEAM';
 const b=rtNameFix(n),w=['MAULERS','BISON','HAWKS','CREW','TEAM'].map(x=>b+"'S "+x).find(x=>x.length<=16)||(b.length<=16?b:b.split(' ')[0]).slice(0,16);lsSet(k,w);return w}catch(e){}return'MY RANKED TEAM'}
function rtRandName(){let n,g=0;do{n=rtNameFix(pick(LG_CITY)+' '+pick(LG_MASC))}while(n.length>16&&g++<200);return n}
/* what the peak rank unlocks */
const rtKey=()=>{const p=rkPeak();return p==null?0:rkKey(p)};
const rtOpen=need=>rtKey()>=need;
const rtTierName=need=>(RT_TIER.find(x=>x[0]===need)||[0,''])[1];
/* the uniform: LOOK's wardrobe for the team (rku.js), what is worn, then the ranked unlocks on top: helmet stripe, gold trim and the gold facemask */
function rtUni(t){t=t||rtGet();let u;try{u=czJs(lgUni(rkuMine(t)))}catch(e){u=defaultUni({c:t.c,d:t.d})}return rtDress(u,t)}
function rtDress(u,t){const k=rtKeyOf(t),G='#f2c230';if(!(t.st&&k>=4))u.helmet.stripe=u.helmet.shell;
 if(t.gt&&k>=10){u.jersey.trim=G;u.pants.stripe=G;u.socks.stripe=G;if(t.st)u.helmet.stripe=G}if(t.fm&&k>=10)u.helmet.mask=G;
 u.gloves=u.gloves||'#f4f4f8';u.shoes=u.shoes||'#16161c';u.outline=u.outline||'#0b0b12';return u}
const rtKeyOf=t=>t&&t.pk!=null?rkKey(t.pk):rtKey();   /* a friend's team carries their own peak */
/* a logo as SVG at (x,y), r = radius */
function rtLogo(i,x,y,r,c,t){const s=r/10,k=(RT_LOGOS[i]||RT_LOGOS[0])[0],tr=`transform="translate(${x} ${y}) scale(${s})"`;
 const P={star:'M0 -10 L2.9 -3.1 L9.5 -3.1 L4.3 1.2 L5.9 8.1 L0 4.2 L-5.9 8.1 L-4.3 1.2 L-9.5 -3.1 L-2.9 -3.1 Z',dia:'M0 -10 L8 0 L0 10 L-8 0 Z',plus:'M-3 -10 H3 V-3 H10 V3 H3 V10 H-3 V3 H-10 V-3 H-3 Z',peak:'M-10 8 L0 -9 L10 8 Z',
  bolt:'M2 -10 L-7 2 H-1 L-3 10 L7 -3 H1 Z',spark:'M0 -10 L2.5 -2.5 L10 0 L2.5 2.5 L0 10 L-2.5 2.5 L-10 0 L-2.5 -2.5 Z',shield:'M0 -10 L8 -7 V0 C8 5 4 8 0 10 C-4 8 -8 5 -8 0 V-7 Z',
  burst:'M0 -10 L2 -4 L7 -7 L4 -2 L10 0 L4 2 L7 7 L2 4 L0 10 L-2 4 L-7 7 L-4 2 L-10 0 L-4 -2 L-7 -7 L-2 -4 Z',crown:'M-9 6 L-10 -6 L-5 -1 L0 -9 L5 -1 L10 -6 L9 6 Z'};
 if(k==='M'){const L=String((t&&t.n)||'M').replace(/[^A-Z0-9]/g,'')[0]||'M';return`<text ${tr} x="0" y="5" text-anchor="middle" style="font:bold 15px 'Atk',sans-serif!important" fill="${c}">${L}</text>`}
 if(k==='ball')return`<g ${tr}><ellipse cx="0" cy="0" rx="10" ry="6.5" fill="${c}" transform="rotate(-25)"/><path d="M-4 2 L4 -2 M-2 -1.5 L-1 1.5 M1 -2.5 L2 .5" stroke="#000" stroke-opacity=".45" stroke-width="1.4" fill="none"/></g>`;
 if(k==='crest')return`<g ${tr}><circle r="10" fill="#f2c230" stroke="#7d5a05" stroke-width="1.5"/><polygon points="0,-7 6,-2 4,6 -4,6 -6,-2" fill="#e33333" stroke="#6e0f0f" stroke-width="1"/></g>`;
 return`<path ${tr} d="${P[k]}" fill="${c}"/>`}
/* the helmet (rkHelm's shape) with the logo and the rank badge decal; px wide; t = a team (default mine) */
function rtHelmSvg(t,px,o){o=o||{};const u=rtUni(t),k=rtKeyOf(t),bd=t.bd,decal=(bd===0||bd===2)&&!o.nob,lab=o.lab||((t.n||'Team')+' helmet');
 const badge=decal?(()=>{const sv=rkBadgeK(o.bk!=null?o.bk:k,22,{label:false});return sv.replace('<svg ',`<svg x="14" y="30" `)})():'';
 return rkHelmet({shell:u.helmet.shell,stripe:u.helmet.stripe,mask:u.helmet.mask},px,{cls:'rthelm',flip:o.flip,lab,inner:rtLogo(t.lg,60,30,10,u.helmet.logo,t)+badge})}
/* used by rkl.js (RANKED) and fdl.js (FRIENDS) */
function rtHelm(px){return rtHelmSvg(rtGet(),px,{lab:'My ranked team helmet'})}
function rtHelmOf(tm,px){try{if(!tm||typeof tm!=='object')return'';const t=rtFix(tm);if(!t.n)return'';t.pk=Number.isInteger(tm.pk)?tm.pk:null;return rtHelmSvg(t,px,{lab:t.n+' helmet'})}catch(e){return''}}
function rtBtn(){return`<button class="btn alt rktb" data-rt="open">MY TEAM</button>`}
function rtLine(){return`<div class="rkplas">You play as <b>${hmEsc(rtGet().n)}</b></div>`}
/* ---- the editor (overlay rt): BACK to RANKED, HOME top right; the preview and the name on the left, the tabs on the right ---- */
const RT_TABS=[['logo','LOGO'],['xt','UNLOCKS'],['fld','FIELD'],['bd','RANK BADGE']];
const rtLock=need=>`<span class="rtlk"><svg width="12" height="14" viewBox="0 0 12 14" aria-hidden="true"><rect x="1" y="6" width="10" height="8" rx="1" fill="currentColor"/><path d="M3 6 V4 C3 0 9 0 9 4 V6" fill="none" stroke="currentColor" stroke-width="2"/></svg>${rtTierName(need)}</span>`;
function rtChoice(att,i,label,on,need,inner){const ok=rtOpen(need);return`<button type="button" class="rtch${on?' on':''}${ok?'':' rtlkd'}" data-${att}="${i}" aria-pressed="${on}"${ok?'':` aria-disabled="true" aria-label="${hmEsc(label)}, unlocks at ${rtTierName(need)}"`}>${inner||''}<span>${hmEsc(label)}</span>${ok?'':rtLock(need)}</button>`}
function rtTabHtml(t){const k=rtKey();
 if(RTE.tab==='xt')return`<div class="rkgrid">${rtChoice('rtx','st','Helmet stripe',t.st,4)}${rtChoice('rtx','gt','Gold trim',t.gt,10)}${rtChoice('rtx','fm','Gold facemask',t.fm,10)}</div><p class="rksub">These go on top of the uniform you wear.</p>`;
 if(RTE.tab==='logo')return`<button type="button" class="btn alt rtlgc" data-rt="lgc" aria-haspopup="dialog"><i style="background:${rtUni(t).helmet.logo}"></i>LOGO COLOR</button>${(h=>cRat(h.logo,h.shell)<1.6?'<p class="czp czwr"><b class="czwi" aria-hidden="true">!</b><span>The logo is hard to see on this helmet.</span></p>':'')(rtUni(t).helmet)}<div class="rkgrid rtlogos">${RT_LOGOS.map((l,i)=>rtChoice('rtl',i,l[1],t.lg===i,l[2],rtOpen(l[2])?`<svg width="30" height="30" viewBox="-12 -12 24 24" aria-hidden="true">${rtLogo(i,0,0,10,'currentColor',t)}</svg>`:'')).join('')}</div>`;
 if(RTE.tab==='fld')return`<div class="rklab">TURF</div><div class="rkgrid">${['CLEAN','WORN'].map((n,i)=>rtChoice('rtf',i,n,t.fl===i,0)).join('')}</div>
  <div class="rklab">MIDFIELD</div><div class="rkgrid">${seaIx()>=0?rtChoice('rtm',9,'SEASON EMBLEM',t.em,0):''}${RT_MID.map((m,i)=>rtChoice('rtm',i,m[0],t.mid===i&&!(t.em&&seaIx()>=0),m[1])).join('')}</div>
  <div class="rklab">END ZONES</div><div class="rkgrid">${RT_EZ.map((m,i)=>rtChoice('rte',i,m[0],t.ez===i,m[1])).join('')}</div><p class="rksub">Your end zones carry your team name and colors.</p>`;
 return`<div class="rkgrid">${RT_BD.map((m,i)=>rtChoice('rtb',i,m[0],t.bd===i,m[1])).join('')}</div><p class="rksub">Your current rank's badge, on the helmet, the sleeve or both.</p>`}
function rtHtml(msg){const t=rtGet(),k=rtKey(),u=rtUni(t),sleeve=(t.bd===1||t.bd===2)&&k>=4;
 const tiers=RT_TIER.map(([need,name],i)=>`<div class="rttier${k>=need?' on':''}">${rkBadgeK(need===0?1:need,26)}<span><b>${name}</b><small>${['Name, colors, uniform, 6 logos, helmet badge','Stripes, 3 logos, sleeve patch','Field patterns, end zones, 2 logos','Gold trim, gold facemask, crest'][i]}</small></span></div>`).join('');
 return`<div class="rks rts"><div class="rktop"><button class="btn alt rktb" data-rt="back">BACK</button><h1 class="mh">MY RANKED TEAM</h1><span class="rkfill"></span><button class="btn alt rktb rkhome" data-rt="home">HOME</button></div>
 ${msg?`<div class="rkmsg" role="status">${hmEsc(msg)}</div>`:''}
 <div class="rkg"><section class="rkc rtprev"><div class="rtpv">${rtHelmSvg(t,96)}<div class="rtjer" aria-hidden="true"><i style="background:${u.jersey.main};border-color:${u.jersey.trim};color:${u.jersey.number}">${String((FD.me&&FD.me.nick)||'1').length%9+1}</i>${sleeve?`<span class="rtslv">${rkBadgeK(k,20)}</span>`:''}</div></div>
   <label class="rklab" for="rtnm">TEAM NAME</label><div class="rtname"><input id="rtnm" maxlength="16" autocomplete="off" spellcheck="false" value="${hmEsc(t.n)}" aria-label="Team name"><button class="btn alt" data-rt="rname">RANDOM</button></div>
   <button class="btn rtczb" data-rt="cz">COLORS AND UNIFORMS</button>${rkuAutoBtn()}<p class="rksub">Looks only: both teams are still rated 5.</p></section>
  <section class="rkc rttabs"><div class="rttb" role="tablist">${RT_TABS.map(([id,n])=>`<button type="button" class="btn xs ${RTE.tab===id?'sel':'alt'}" role="tab" aria-selected="${RTE.tab===id}" data-rtt="${id}">${n}</button>`).join('')}</div>
   <div class="rtbody" role="tabpanel">${rtTabHtml(t)}</div>
   <div class="rklab">UNLOCKS AS YOU CLIMB</div><div class="rttiers">${tiers}</div></section></div></div>`}
function rtDraw(msg){const e=scrOvMake('rt');const f=document.activeElement&&document.activeElement.id;e.innerHTML=rtHtml(msg);if(f){const x=document.getElementById(f);if(x)try{x.focus({preventScroll:true})}catch(y){}}return e}
function rtOpenEd(){try{ttlHide()}catch(x){}try{scrOvHide('rk')}catch(x){}rtDraw();scrOvShow('rt');const b=$('rt').querySelector('.btn');if(b)try{b.focus({preventScroll:true})}catch(x){}}
function rtNameSave(){const v=$('rtnm');if(!v)return true;const n=rtNameFix(v.value),why=rtNameWhy(n);if(why){rtDraw(why);return false}const t=rtGet();if(n!==t.n||!t.set){t.n=n;rtSet(t)}return true}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-rt],[data-rtt],[data-rtx],[data-rtl],[data-rtf],[data-rtm],[data-rte],[data-rtb]');if(!b)return;
 if(b.classList.contains('rtlkd'))return;   /* a locked item can't be picked */
 const d=b.dataset,t=rtGet();
 if(d.rt==='open'){try{if(G&&G.rk&&G.rkDone&&UI.scr==='post')rkLand()}catch(x){}rtOpenEd();return}   /* from the post screen: land first (the sandbox goes, as RANKED does) */
 if(d.rt==='back'){if(!rtNameSave())return;scrOvHide('rt');rkOpen();return}
 if(d.rt==='home'){if(!rtNameSave())return;scrOvHide('rt');show('menu');ttlShow(true);return}
 if(!rtNameSave())return;const t2=rtGet();
 if(d.rt==='rname')t2.n=rtRandName();
 else if(d.rt==='cz'){rkuL(true);rkuEdit(0,'rt');return}
 else if(d.rt==='lgc'){rkuLogo(b);return}
 else if(d.rtt){RTE.tab=d.rtt;rtDraw();return}
 else if(d.rtx)t2[d.rtx]=!t2[d.rtx];else if(d.rtl!=null)t2.lg=+d.rtl;else if(d.rtf!=null)t2.fl=+d.rtf;else if(d.rtm!=null){if(+d.rtm===9)t2.em=true;else{t2.mid=+d.rtm;t2.em=false}}else if(d.rte!=null)t2.ez=+d.rte;else if(d.rtb!=null)t2.bd=+d.rtb;
 else return;rtSet(t2);rtDraw()}catch(x){}});
/* ---- in a ranked game: my side is the ranked team (name, colours, uniform) and the field is its field ---- */
{const g0=startGame;startGame=function(){try{if(RKD.arm&&S&&S.sbx&&S.lg){const t=rtGet(),u=rtUni(t);S.lg=Object.assign({},S.lg,{teams:S.lg.teams.slice()});const L=S.lg;const me=L.teams[L.me]=Object.assign({},L.teams[L.me]);   /* a copy: the quick-play league the sandbox came from keeps its team */
  me.name=t.n;me.col={c:t.c,d:t.d};me.uni=null;me.wd={helmet:[u.helmet],jersey:[u.jersey],pants:[u.pants],socks:[u.socks],sel:{helmet:0,jersey:0,pants:0,socks:0},gloves:u.gloves,shoes:u.shoes};S.name=t.n;
  try{const o=EXH&&EXH.o;if(o)o.uni=rkuRivalUni(rkRival(RKD.arm.pl?200:RKD.arm.r),u.jersey.main);if(o&&o.uni)o.col=Object.assign({},rkuRivalTeam(rkRival(RKD.arm.pl?200:RKD.arm.r)).col)}catch(e){}}}catch(e){}
 return g0.apply(this,arguments)}}
{const f0=flGet,m0=flMidGet,z0=flEzGet,inRk=()=>{try{return!!(G&&G.rk&&rtOn())}catch(e){return false}};
 flGet=function(){return inRk()?rtGet().fl:f0()};flMidGet=function(){if(!inRk())return m0();const t=rtGet();return rtOpen(RT_MID[t.mid][1])?t.mid:3};flEzGet=function(){if(!inRk())return z0();const t=rtGet();return rtOpen(RT_EZ[t.ez][1])?t.ez:0}}
/* ---- an online game started from FRIENDS: my side is the ranked team, so the friend's phone draws it ---- */
{const i0=fdInvite;fdInvite=function(){RTE.fr=1;return i0.apply(this,arguments)}}
{const j0=fdJoin;fdJoin=function(){RTE.fr=1;return j0.apply(this,arguments)}}
{const m0=olMe;olMe=function(){if(RTE.fr&&rtOn()){const t=rtGet(),c=olCol({c:t.c,d:t.d});return{n:olNm(t.n),c,u:olUni(rtUni(t),c)}}return m0.apply(this,arguments)}}
{const x0=olExit;olExit=function(){RTE.fr=0;return x0.apply(this,arguments)}}
/* ---- the cloud profile carries the team (tm) and the peak (pk), so it follows the account and friends can draw it ---- */
let RT_CT=0;function rtCloudSoon(){clearTimeout(RT_CT);RT_CT=setTimeout(()=>{rtCloud().catch(()=>{})},1500)}
function rtCloudOf(){if(!rtOn())return null;const t=rtGet(),o={n:t.n,c:t.c,d:t.d,u:t.u,lg:t.lg,st:t.st,gt:t.gt,fm:t.fm,fl:t.fl,mid:t.mid,ez:t.ez,bd:t.bd},w=RTE.now?null:rkuTxt(t.w);if(w)o.w=w;if(!RTE.now&&t.em===false)o.em=false;return o}   /* v5.68 (#434): w = the wardrobe (pieces, my own uniforms, the logo colour) */
async function rtCloud(){if(!acEmail()||!FD.me)return;const c=await fdConn(),pk=rkPeak();let tm=rtCloudOf();if(!tm)return;
 try{await c.ad.update('profiles/'+c.uid,{tm,pk:pk==null?0:pk,t:Date.now()})}catch(e){if(!tm.w&&!('em' in tm))throw e;RTE.now=1;tm=rtCloudOf();await c.ad.update('profiles/'+c.uid,{tm,pk:pk==null?0:pk,t:Date.now()})}   /* the rules without tm.w (not published yet) refuse it: the team goes up without it, as before */
 FD.me.tm=tm;FD.me.pk=pk}
/* every profile write keeps tm and pk (fdSync / fdCreate / fdRename write the whole profile) */
{const s0=fdSync;fdSync=async function(c){const p=await s0.apply(this,arguments);try{if(p&&!rtOn()&&p.tm&&typeof p.tm==='object'){rtSet(p.tm)}
  else if(p&&rtOn()&&JSON.stringify(p.tm||null)!==JSON.stringify(rtCloudOf())){rtCloudSoon()}}catch(e){}return p}}   /* a new phone takes the team from the account */
/* the post screen after the placement game: a one-time "Make it yours" */
{const p0=endGameShow;endGameShow=function(d){const out=p0.apply(this,arguments);try{if(G&&G.rk&&G.rkDone&&G.rkDone.pl&&!rtOn()){const r=$('post')&&$('post').querySelector('.row');
 if(r)r.insertAdjacentHTML('afterbegin','<button class="btn alt" data-rt="open">MAKE IT YOURS: NAME YOUR TEAM</button>')}}catch(e){}return out}}
try{queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{RTE,rtCloud,rtHelmOf,rtGet,rtSet,rtFix,rtUni,rtOn,rtKey,rtOpenEd,rtHelmSvg,rtCloudOf,rtNameWhy,rtLogo,RT_LOGOS,olMeNow:()=>olMe()})}catch(e){}})}catch(e){}
