/* ---------- v5.66 (#409): THE RANKED TEAM AND THE RIVALS AS TEAM RECORDS ----------
   rkuL() is a two-team record (0 = my ranked team, 1 = the rival) for the uniform sheet (fo.js) and the game; rkuSave gives a pick back. v6.03 (#614): the page before a ranked kickoff and AUTO-PICK are gone; PLAY on RANKED kicks off.
   SAVED: my team in pixelPigskin.rkTeam (w = the wardrobe: my own uniforms, the picked colours, what is worn), a rival's picked look in pixelPigskin.rkRivals by rank (from before v6.03; still worn). The cloud profile's
   team (tm) carries the wardrobe as one text, w (v5.68), so another phone and friends' lists show it. Looks only: nothing here changes play. */
const RKU_MAX=4000;   /* the longest wardrobe text on the account (firestore.rules fdTeamOK) */
const RKU={L:null,ix:-1},RKU_K='pixelPigskin.rkRivals';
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
const rkuB0=()=>JSON.stringify({c:RKU.L.teams[1].col.c,d:RKU.L.teams[1].col.d,w:rkuW(RKU.L.teams[1])});
/* MY TEAM as a team record, for SCRIMMAGE and a friend game: a uniform picked there is worn everywhere outside leagues */
function rkuMyT(){if(!RKU.L){rkuL(false);RKU.b0=rkuB0()}return RKU.L.teams[0]}
function rkuSave(L){try{const a=L.teams[0],b=L.teams[1],t=rtGet(),wa=rkuW(a),s=wa.sel,j=s.jersey;t.c=a.col.c;t.d=a.col.d;t.w=wa;const b0=MTE.own0(t);if(j<=2&&CZ_C.every(([k])=>s[k]===j))t.u=j;if(t.k&&j>=b0&&j-b0<t.k.L.length&&CZ_C.every(([k])=>s[k]===j))t.k.u=j-b0;rtSet(t);
  const o=rkuRivals(),v=rkuRr(),was=o[v.ix],q={c:b.col.c,d:b.col.d,w:rkuW(b)};if(was||JSON.stringify(q)!==RKU.b0){o[v.ix]=q;lsSet(RKU_K,JSON.stringify(o))}}catch(e){quiet('rku:rkuSave',e)}resetSprites()}
try{queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{RKU,rkuL,rkuSave,rkuFixW,rkuW,rkuTeam,rkuRivals,rkuRivalUni})}catch(e){quiet('rku:start',e)}})}catch(e){quiet('rku:start',e)}
