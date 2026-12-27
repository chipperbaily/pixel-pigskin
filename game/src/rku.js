/* ---------- v5.66 (#409): BEFORE A RANKED GAME, AND THE RANKED TEAM IN LOOK'S OWN EDITOR ----------
   PLAY RANKED opens one page (overlay rku) made of the parts a league game uses: the two-team picture and the uniform sheet (fo.js), YOU and the rival. EDIT COLORS AND UNIFORMS in the
   sheet opens LOOK (hm.js cz...) on that team: the same PICK A COLOR sheet with ANY COLOR. There is no second colour editor (rt.js lost its COLORS and UNIFORM tabs).
   HOW: rkuL() is a two-team league record (0 = my ranked team, 1 = the rival) that czTarget returns for HOME.cz.src 'rk'; czSave gives it back to rkuSave.
   SAVED: my team in pixelPigskin.rkTeam (w = the wardrobe: my own uniforms, the picked colours, what is worn), each rival's in pixelPigskin.rkRivals by rank. The cloud profile's
   team (tm) carries the wardrobe as one text, w (v5.68), so another phone and friends' lists show it.
   AUTO-PICK (set.js rkauto, off by default): PLAY RANKED skips the page and wears what was worn last. Looks only: nothing here changes play. */
const RKU_MAX=4000;   /* the longest wardrobe text on the account (firestore.rules fdTeamOK) */
const RKU={L:null,ix:-1,ret:''},RKU_K='pixelPigskin.rkRivals';
/* ----- a wardrobe, small: {own, ed, th, g, s, e, sel}; everything read back is checked ----- */
function rkuFixW(w){try{if(typeof w==='string')w=w.length<=RKU_MAX?JSON.parse(w):null;if(!w||typeof w!=='object')return null;const o={own:[],ed:[]},hx=v=>typeof v==='string'&&RT_HEX.test(v),pc=(k,x)=>{const q={};if(!x||typeof x!=='object')return null;for(const f of CZ_F[k])if(hx(x[f]))q[f]=x[f];q.n=String(x.n||'').toUpperCase().replace(/[^A-Z0-9 ]/g,'').slice(0,8);q.o=1;return CZ_F[k].every(f=>f==='sleeve'||q[f])?q:null};
  for(const u of(Array.isArray(w.own)?w.own:[]).slice(0,CZ_MAXU)){const s={};if(u&&u.s&&CZ_C.every(([k])=>(s[k]=pc(k,u.s[k]))))o.own.push({s,sel:[]})}
  for(const e of(Array.isArray(w.ed)?w.ed:[]).slice(0,20)){if(!e||!CZ_F[e.k]||!/^(HOME|AWAY|WHITE|THIRD)$/.test(e.n)||!e.f)continue;const f={};for(const n of CZ_F[e.k])if(hx(e.f[n]))f[n]=e.f[n];if(Object.keys(f).length)o.ed.push({n:e.n,k:e.k,f})}
  for(const k of['th','g','s'])if(hx(w[k]))o[k]=w[k];
  o.sel={};for(const[k]of CZ_C)o.sel[k]=w.sel&&Number.isInteger(w.sel[k])?clamp(w.sel[k],0,12):0;return o}catch(e){return null}}
/* v5.68 (#434): the wardrobe as one short text for the account (tm.w); too long: only the uniform that is worn of my own ones */
function rkuTxt(w){w=rkuFixW(w);if(!w)return null;let s=JSON.stringify(w);if(s.length>RKU_MAX){const b=czSetN(w);w.own=w.own.filter((u,i)=>CZ_C.some(([k])=>w.sel[k]===b+i)).slice(0,2);s=JSON.stringify(w)}return s.length<=RKU_MAX?s:null}
const czSetN=w=>3+(w.th?1:0);
function rkuW(t){const w=czWd(t),e=Array.isArray(w.e)?w.e:[],o={own:czOwnOf(w).map(u=>({s:u.s})),ed:czEditsOf(w),sel:Object.assign({},w.sel)};if(w.third)o.th=w.third;if(e.includes('gloves'))o.g=w.gloves;if(e.includes('shoes'))o.s=w.shoes;return o}
/* a team record with its wardrobe made from the saved one; u = the uniform worn when there is no saved one */
function rkuTeam(n,c,d,w,u){const t={name:n,col:{c,d},conf:0,div:0,id:0,off:5,def:5};w=rkuFixW(w);czWd(t,w?w.own:null,w&&w.th||null);const N=k=>t.wd[k].length-1;
 if(w){czApplyEd(t.wd,w.ed);if(w.g){t.wd.gloves=w.g;czMark(t.wd,'gloves')}if(w.s){t.wd.shoes=w.s;czMark(t.wd,'shoes')}for(const[k]of CZ_C)t.wd.sel[k]=Math.min(w.sel[k],N(k))}
 else for(const[k]of CZ_C)t.wd.sel[k]=Math.min(u|0,N(k));return t}
const rkuMine=t=>rkuTeam(t.n,t.c,t.d,t.w,t.u);
/* what is drawn: the ranked unlocks on top of the picked uniform (rt.js rtDress); any other team's uniform as it is */
const rkuU=(t,u)=>t&&t._rt&&u?rtDress(czJs(u),rtGet()):u;
/* ----- the rival ----- */
const rkuRr=()=>{const r=rkLoad().r;return rkRival(r==null?200:r)};
function rkuRivals(){try{const o=JSON.parse(lsGet(RKU_K)||'null');if(o&&o.v===1)return o}catch(e){/*fine: storage*/}return{v:1}}
function rkuRivalTeam(v){const o=rkuRivals()[v.ix]||{},h=(x,d)=>RT_HEX.test(x)?x:d;return rkuTeam(v.n,h(o.c,v.col.c),h(o.d,v.col.d),o.w,1)}   /* no pick yet: AWAY */
/* THE COLOUR GUARD: a rival whose jersey is too close to mine wears the uniform of his that is furthest from it (only for this game; his pick is kept) */
function rkuGuard(o,mj){let u=lgUni(o);try{if(jClose(mj,u.jersey.main)>=XQ_DE)return u;let b=null,bd=-1;for(const x of czUnis(o.wd)){const q=czUniK(o,x.i),d=jClose(mj,q.jersey.main);if(d>bd){bd=d;b=q}}
  if(bd<XQ_DE){for(const c of['#ffffff','#101820']){const d=jClose(mj,c);if(d>bd){bd=d;b=czMk(c,o.col.c,'WHITE');b=Object.assign(czJs(u),{helmet:b.helmet,jersey:b.jersey,pants:b.pants,socks:b.socks})}}}return b||u}catch(e){return u}}
/* no pick for this rival yet: he starts in AWAY, or in the built uniform furthest from mine when AWAY is close to it (the same one the game then uses) */
function rkuApart(a,b){try{const mj=lgUni(a).jersey.main,d=i=>jClose(mj,czUniK(b,i).jersey.main),L=czUnis(b.wd).map(x=>x.i);if(d(1)>=XQ_DE)return;const i=L.sort((x,y)=>d(y)-d(x))[0];for(const[k]of CZ_C)b.wd.sel[k]=i}catch(e){quiet('rku:rkuApart',e)}}
const rkuRivalUni=(v,mj)=>{const b=rkuRivalTeam(v);if(!rkuRivals()[v.ix])rkuApart(rkuMine(rtGet()),b);return rkuGuard(b,mj)};
/* the rival's helmet on RANKED: his picked colours, else the rank's (rkl.js) */
function rkuRivalHelm(v){try{const o=rkuRivals()[v.ix];if(!o)return null;const h=lgUni(rkuRivalTeam(v)).helmet;return{sh:h.shell,st:h.stripe,fm:h.mask,lg:h.logo}}catch(e){return null}}
/* ----- the two-team record the editor and the sheet work on ----- */
function rkuL(fresh){const v=rkuRr();if(fresh||!RKU.L||RKU.ix!==v.ix){const a=rkuMine(rtGet()),b=rkuRivalTeam(v);a._rt=1;b.id=1;if(!rkuRivals()[v.ix])rkuApart(a,b);RKU.ix=v.ix;RKU.L={_rk:1,name:'RANKED',me:0,conf:['RANKED'],div:[''],teams:[a,b]}}return RKU.L}
function rkuSave(L){try{const a=L.teams[0],b=L.teams[1],t=rtGet(),wa=rkuW(a),s=wa.sel,j=s.jersey;t.c=a.col.c;t.d=a.col.d;t.w=wa;if(j<=2&&CZ_C.every(([k])=>s[k]===j))t.u=j;rtSet(t);
  const o=rkuRivals(),v=rkuRr(),was=o[v.ix],q={c:b.col.c,d:b.col.d,w:rkuW(b)};if(was||JSON.stringify(q)!==RKU.b0){o[v.ix]=q;lsSet(RKU_K,JSON.stringify(o))}}catch(e){quiet('rku:rkuSave',e)}resetSprites()}
/* ----- the page ----- */
const rkuAuto=()=>{try{return setGet('rkauto')===1}catch(e){return false}};
function rkuAutoBtn(){const on=rkuAuto();return`<button type="button" class="rkuck${on?' on':''}" role="checkbox" aria-checked="${on}" data-rku="auto"><i aria-hidden="true">${on?'✓':''}</i><span>AUTO-PICK UNIFORMS (don't ask again)</span></button>`}
function rkuRow(){const on=rkuAuto();return`<div class="stw rkaw">${crow('RANKED UNIFORMS',[['0','PICK'],['1','AUTO']].map(x=>`<button class="btn xs ${(x[0]==='1')===on?'sel':'alt'}" data-rkas="${x[0]}" aria-pressed="${(x[0]==='1')===on}">${x[1]}</button>`).join(''))}<div class="sm spdn">PICK: PLAY RANKED shows both teams first. AUTO: it kicks off right away in the uniforms worn last.</div></div>`}
function rkuHtml(){const L=rkuL(),v=rkuRr(),pl=rkLoad().r==null,T=(i,role,who)=>({kind:'rk',t:L.teams[i],away:!!i,name:L.teams[i].name,role,who,sub:'RANKED'});
 return`<div class="rks rkus"><div class="rktop"><button class="btn alt rktb" data-rku="back">BACK</button><h1 class="mh">${pl?'PLACEMENT GAME':'RANKED GAME'}</h1><span class="rkfill"></span><button class="btn alt rktb" data-rku="team">MY TEAM</button></div>
 ${foHtml('rku',T(0,'YOU','YOUR TEAM.'),T(1,'RIVAL','THE RIVAL.'),true)}
 <p class="rksub rkuh">Tap a team to change its uniform or colors.</p><div id="rkuw" role="status">${rkuWarn(L)}</div>${rkuAutoBtn()}
 <div class="rkplay"><button class="btn rkgo" data-rku="go">KICK OFF</button></div></div>`}
function rkuWarn(L){try{return jClose(rkuU(L.teams[0],lgUni(L.teams[0])).jersey.main,lgUni(L.teams[1]).jersey.main)<XQ_DE?'<p class="czp czwr"><b class="czwi" aria-hidden="true">!</b><span>The jerseys are close. The rival will wear another uniform in the game.</span></p>':''}catch(e){return''}}
function rkuOpen(fresh){if(rkSaved()){rkOpen();return}rkuL(fresh!==false);RKU.b0=JSON.stringify({c:RKU.L.teams[1].col.c,d:RKU.L.teams[1].col.d,w:rkuW(RKU.L.teams[1])});try{ttlHide()}catch(x){quiet('rku:rkuOpen',x)}try{scrOvHide('rk')}catch(x){quiet('rku:rkuOpen',x)}try{scrOvHide('rt')}catch(x){quiet('rku:rkuOpen',x)}
 const e=scrOvMake('rku');const h=$('fosh');if(h&&e.contains(h))$('view').appendChild(h);e.innerHTML=rkuHtml();scrOvShow('rku');foPaintAll(e);const b=e.querySelector('.rkgo');if(b)try{b.focus({preventScroll:true})}catch(x){quiet('rku:rkuOpen',x)}}
/* PLAY RANKED: the page, or straight to the kickoff with AUTO-PICK */
function rkuPlay(){if(rkSaved())return;if(rkuAuto())rkGo();else rkuOpen()}
/* LOOK's editor on team i; ret = where BACK goes ('rku' this page, 'rt' MY RANKED TEAM) */
function rkuEdit(i,ret){if(!RKU.L)rkuL(true);if(RKU.b0==null)RKU.b0=JSON.stringify({c:RKU.L.teams[1].col.c,d:RKU.L.teams[1].col.d,w:rkuW(RKU.L.teams[1])});try{ttlHide()}catch(x){quiet('rku:rkuEdit',x)}for(const k of['rk','rku','rt'])try{scrOvHide(k)}catch(x){quiet('rku:rkuEdit',x)}
 HOME.cz={src:'rk',team:i,cat:'helmet',step:'team'};HOME.tab='cz';HOME.ret=ret;HOME.del=null;UI.hm=true;show('menu');renderHome()}
/* BACK in LOOK (fo.js foBack) */
function rkuBack(r){HOME.cz={src:'draft',team:0};HOME.tab='lg';renderHome();if(r==='rt')rtOpenEd();else rkuOpen(false)}
/* LOGO COLOR on MY RANKED TEAM: the same PICK A COLOR sheet, on the worn helmet */
function rkuLogo(op){rkuL(true);const L=RKU.L;RKU.b0=JSON.stringify({c:L.teams[1].col.c,d:L.teams[1].col.d,w:rkuW(L.teams[1])});HOME.ret='rt';HOME.cz={src:'rk',team:0,cat:'helmet',ut:0,ui:L.teams[0].wd.sel.helmet};$('rt').appendChild(czShHost());czShOpen({t:'color',p:'w:logo'},op)}
{const c0=czShClose;czShClose=function(){const h=$('czsh'),in_=h&&h.parentNode&&h.parentNode.id==='rt',r=c0.apply(this,arguments);if(in_){$('view').appendChild(h);HOME.ret=null;HOME.cz={src:'draft',team:0};rtDraw()}return r}}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-rku],[data-rkas]');if(!b)return;const a=b.dataset.rku;
 if(b.dataset.rkas!=null){setSet('rkauto',b.dataset.rkas==='1'?1:0);const w=b.closest('.rkaw');if(w)w.outerHTML=rkuRow();return}
 if(a==='auto'){setSet('rkauto',rkuAuto()?0:1);const n=document.createElement('div');n.innerHTML=rkuAutoBtn();const x=n.firstChild;b.replaceWith(x);x.focus({preventScroll:true})}
 else if(a==='back'){scrOvHide('rku');rkOpen()}else if(a==='team'){scrOvHide('rku');rtOpenEd()}else if(a==='go'){scrOvHide('rku');rkGo()}}catch(x){quiet('rku:on click',x)}});
try{queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{RKU,rkuOpen,rkuPlay,rkuEdit,rkuL,rkuSave,rkuFixW,rkuW,rkuTeam,rkuRivals,rkuRivalUni,rkuLogo})}catch(e){quiet('rku:start',e)}})}catch(e){quiet('rku:start',e)}
