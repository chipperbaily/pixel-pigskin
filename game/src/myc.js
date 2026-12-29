/* ---------- v6.29 (#674) MY COLORS AND MY COLOR SETS. src/myc.js, one name: MYC.
   They belong to the player, not to a team: the last six colors made with ANY COLOR, newest first, and up to six color sets of his own, [name, color 1, 2, 3].
   SAVED on the phone, pixelPigskin.mycol = {t the last change (ms), c, s, b the t both the phone and the account had}, and on the Google account inside the ranked team's text (rt.js rtWx: tm.w, `my`), so no rule changes.
   Two phones: the account's list is taken when this phone changed nothing since; when both changed, both are kept as far as six allow, this phone's first.
     MYC.cols()  MYC.sets()  MYC.add(c)  MYC.put(sets)  MYC.name() the next free MY SET name, '' = six already  MYC.out() for the account  MYC.fromAc(tm) the account's team came in  MYC.up() something changed: rt.js sends it */
const MYC=(()=>{
const KEY='pixelPigskin.mycol',MAX=6,hx=v=>typeof v==='string'&&/^#[0-9a-f]{6}$/.test(v),ms=x=>Number.isFinite(x)&&x>0?Math.floor(x):0;
const fix=o=>{o=o&&typeof o==='object'?o:{};return{t:ms(o.t),b:ms(o.b),c:(Array.isArray(o.c)?o.c:[]).filter(hx).slice(0,MAX),s:(Array.isArray(o.s)?o.s:[]).filter(x=>Array.isArray(x)&&/^MY SET \d{1,2}$/.test(x[0])&&x.slice(1,4).length===3&&x.slice(1,4).every(hx)).map(x=>x.slice(0,4)).slice(0,MAX)}};
const get=()=>{try{return fix(JSON.parse(lsGet(KEY)||'null'))}catch(e){return fix()}},keep=o=>lsSet(KEY,JSON.stringify(o)),save=o=>{o.t=Math.max(Date.now(),o.t+1);keep(o);api.up()};
const free=L=>{let n=1;while(L.some(x=>x[0]==='MY SET '+n))n++;return'MY SET '+n};
const add=c=>{if(!hx(c)||CZ_PAL.includes(c))return;const o=get();o.c=[c,...o.c.filter(x=>x!==c)].slice(0,MAX);save(o)},put=L=>{const o=get();o.s=L.slice(0,MAX);save(o)};
const out=()=>{const o=get();return o.t?{t:o.t,c:o.c,s:o.s}:null};
function fromAc(tm){try{let a=null;try{a=fix(JSON.parse(tm&&tm.w||'null').my)}catch(e){a=null}if(!a||!a.t)return;const o=get();
 if(a.t===o.t){if(o.b!==o.t){o.b=o.t;keep(o)}return}
 if(a.t===o.b)return;   /* only this phone changed: it goes up */
 if(o.t===o.b){a.b=a.t;keep(a);return}   /* only the account changed */
 o.c=[...new Set(o.c.concat(a.c))].slice(0,MAX);for(const x of a.s)if(o.s.length<MAX&&!o.s.some(y=>y.slice(1).join()===x.slice(1).join()))o.s.push([o.s.some(y=>y[0]===x[0])?free(o.s):x[0],...x.slice(1)]);o.b=a.t;o.t=Math.max(Date.now(),a.t+1,o.t+1);keep(o)}catch(e){quiet('myc:fromAc',e)}}
const api={cols:()=>get().c,sets:()=>get().s,add,put,name:()=>{const L=get().s;return L.length<MAX?free(L):''},out,fromAc,up(){}};return api})();
queueMicrotask(()=>{if(window.__pp)window.__pp.MYC=MYC});
