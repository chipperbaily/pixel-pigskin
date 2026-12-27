/* ---------- v5.78 (#477) SETTINGS THE PLAY PACK DECLARES ----------
   Owner, Dec 25: "any way to speed up the building, so everything is not waiting on build". The pack lists its own options and the game draws, saves and hands them back, so a new STADIUM option needs a pack move only:
     PPNEW.options(host) -> [{id, label, help, kind: 'choice' | 'switch' | 'slider', choices: ['A','B'], [[value, label], ...] or [{v, t}, ...], min, max, step, def, defBy: {casual: value, ...} (by play style), group, showIf: {id: value}, where: ['settings', 'more'], scope: 'stadium' | 'arcade' | 'fun'}]
   Shown under SETTINGS > STADIUM OPTIONS, a CAMERA group under SETTINGS > CAMERA (and on QUICK PLAY's MORE when where has 'more'), saved on the phone as pixelPigskin.pk.<id>, handed to the pack in every play setup (setup.opts = {id: value}) and to the view (view opts.opts, and
   v.options(opts) when it changes, if the view has that call). A switch's value is true / false, a slider's a number, a choice's the string of the choice.
   scope 'arcade' shows and counts only while the option id 'style' is 'arcade'; 'fun' only while 'fun' is on as well. showIf hides a row; a hidden option goes back to the pack as its default.
   Skipped: a kind this file doesn't know, a bad entry, an id listed twice, an id in PK_HIDE (the game's right to hide one). No pack yet or an older pack: no rows, and setup.opts is not there.
   RANKED and online games never send options: the pack's own defaults play. The list of the last pack is kept (pixelPigskin.pkList), so the rows are there before the first kickoff of a session. ---------- */
const PK_K='pixelPigskin.pk.',PK_LK='pixelPigskin.pkList',PK_HIDE=new Set(),PK_MAX=40,PKO={src:null,list:[]};
/* v5.80 (#487): a refused row says why in the console, once, so the pack's chat can see it. Ids may have a dot; a choice may have up to 10 */
const PK_NO=new Set();function pkoNo(o,why){try{const t='pack setting refused: '+String(o&&o.id)+' ('+why+')';if(PK_NO.has(t))return;PK_NO.add(t);console.warn(t)}catch(e){quiet('pk:pkoNo',e)}}
function pkoCheck(a){const out=[],seen=new Set();if(!Array.isArray(a))return out;
 for(const o of a){try{if(out.length>=PK_MAX||!o||typeof o!=='object'||typeof o.id!=='string'||!/^[A-Za-z][\w.-]{0,31}$/.test(o.id)||seen.has(o.id)||PK_HIDE.has(o.id)||typeof o.label!=='string'||!o.label.trim()){pkoNo(o,'a bad, repeated or hidden id, or no label');continue}
  const e={id:o.id,label:o.label.trim().slice(0,40),help:typeof o.help==='string'?o.help.trim().slice(0,240):'',kind:o.kind,group:typeof o.group==='string'?o.group.trim().slice(0,30):'',scope:/^(arcade|fun)$/.test(o.scope)?o.scope:'stadium',
   where:Array.isArray(o.where)&&o.where.length?o.where.filter(w=>w==='settings'||w==='more'):['settings'],showIf:o.showIf&&typeof o.showIf==='object'&&!Array.isArray(o.showIf)?Object.assign({},o.showIf):null};
  if(o.kind==='choice'){const c=(Array.isArray(o.choices)?o.choices:[]).map(x=>x&&typeof x==='object'&&!Array.isArray(x)?[x.v,x.t]:Array.isArray(x)?x:[x,x]).map(x=>[String(x[0]),String(x[1]==null?x[0]:x[1]).slice(0,20)]);if(c.length<2||c.length>10||new Set(c.map(x=>x[0])).size!==c.length){pkoNo(o,'2 to 10 different choices are needed');continue}e.choices=c;e.def=c.some(x=>x[0]===String(o.def))?String(o.def):c[0][0]}
  else if(o.kind==='switch')e.def=o.def===true;
  else if(o.kind==='slider'){const lo=+o.min,hi=+o.max;if(!isFinite(lo)||!isFinite(hi)||!(hi>lo)||o.min==null||o.max==null){pkoNo(o,'min and max');continue}e.min=lo;e.max=hi;e.step=+o.step>0?+o.step:(hi-lo)/20;e.def=pkoNum(e,o.def==null?lo:+o.def)}
  else{pkoNo(o,'an unknown kind');continue}
  if(o.defBy&&typeof o.defBy==='object')e.defBy=Object.assign({},o.defBy);   /* a default by play style: {casual: 'arcade'} */
  seen.add(e.id);out.push(e)}catch(x){quiet('pk:pkoCheck',x)}}
 return out}
function pkoNum(e,v){v=isFinite(v)?v:e.def==null?e.min:e.def;return Math.max(e.min,Math.min(e.max,+(e.min+Math.round((v-e.min)/e.step)*e.step).toFixed(4)))}
/* the list: the loaded pack's, or (before the first kickoff) the one kept from the last pack this phone played */
function pkoList(){const P=typeof PPNEW!=='undefined'&&PPNEW&&typeof PPNEW.play==='function'?PPNEW:null,src=P||'kept';if(PKO.src===src)return PKO.list;PKO.src=src;let a=null;
 try{if(P){a=typeof P.options==='function'?fnRows(P.options({trick:1})):[];try{lsSet(PK_LK,JSON.stringify(pkoCheck(a)))}catch(e){quiet('pk:pkoList',e)}}else a=fnRows(JSON.parse(lsGet(PK_LK)||'null')||PK_DEF)}catch(e){a=[]}
 return PKO.list=pkoCheck(a)}
/* the default: the play style's own, if the pack gives one, else def */
function pkoDef(e){try{if(e.id==='style'&&e.choices&&e.choices.some(c=>c[0]==='arcade'))return'arcade';   /* v5.83 (#521): STADIUM's own default in every play style */
 const v=e.defBy&&e.defBy[styCur()];if(v==null)return e.def;return e.kind==='switch'?v===true:e.kind==='slider'?pkoNum(e,+v):e.choices.some(c=>c[0]===String(v))?String(v):e.def}catch(x){return e.def}}
/* v5.84 (#514): the pack's CAMERA groups are drawn on SETTINGS > CAMERA ('cam'), the rest under STADIUM OPTIONS ('settings') */
const pkoCam=e=>/^CAMERA/i.test(e.group);
function pkoReset(w){for(const e of pkoList().filter(e=>!w||pkoCam(e)===(w==='cam')))try{localStorage.removeItem(PK_K+e.id)}catch(x){/*fine: storage*/}pkoTell()}
function pkoGet(e){let r=null;try{r=localStorage.getItem(PK_K+e.id)}catch(x){/*fine: storage*/}if(r==null)return pkoDef(e);if(e.kind==='switch')return r==='1'?true:r==='0'?false:pkoDef(e);if(e.kind==='slider')return r===''||!isFinite(+r)?pkoDef(e):pkoNum(e,+r);return e.choices.some(c=>c[0]===r)?r:pkoDef(e)}
/* a change counts from the next snap (the play waiting at the line is made again), and at once in the view */
function pkoTell(){try{if(G&&G.mode==='presnap')PEN.sig=''}catch(x){quiet('pk:pkoTell',x)}try{if(N3.v&&typeof N3.v.options==='function'){const o=pkoOpts();if(o)N3.v.options(o)}}catch(x){quiet('pk:pkoTell',x)}}
function pkoSet(id,v){const e=pkoList().find(x=>x.id===id);if(!e)return;try{localStorage.setItem(PK_K+id,e.kind==='switch'?(v===true||v==='1'?'1':'0'):e.kind==='slider'?String(pkoNum(e,+v)):String(v))}catch(x){quiet('pk:pkoSet',x)}
 pkoTell()}
function pkoOn(e,L,dep){if((dep|0)>6)return false;const val=id=>{const o=L.find(x=>x.id===id);return o?(pkoOn(o,L,(dep|0)+1)?pkoGet(o):o.def):undefined},is=(id,v)=>{const g=val(id);return g!==undefined&&String(g)===String(v)};
 if(e.scope!=='stadium'&&e.id!=='style'&&!is('style','arcade'))return false;if(e.scope==='fun'&&e.id!=='fun'&&!is('fun',true))return false;
 if(e.showIf)for(const k in e.showIf)if(!is(k,e.showIf[k]))return false;return true}
const pkoFair=()=>{try{return!!(G&&(G.online||G.rk))||!!(typeof OL!=='undefined'&&OL.on)||rkInGame()}catch(e){return true}};
/* what the pack gets; null = nothing (no options, RANKED, online) */
function pkoOpts(){try{const L=pkoList();if(!L.length||pkoFair())return null;const o={};for(const e of L)o[e.id]=pkoOn(e,L)?pkoGet(e):e.def;return o}catch(e){return null}}
/* host = what the game can do for an option that needs it: {trick:1} (n3f.js). Not quarter: the length is QUICK PLAY > MORE's own row (v5.83). The game's own rows (PK_HOST) stay out of the setup */
{const s0=peSetup;peSetup=function(){const r=s0.apply(this,arguments);try{const o=r&&pkoOpts();if(o){for(const k of PK_HOST)delete o[k];r.opts=o}}catch(e){quiet('pk:peSetup',e)}return r}}
/* the rows, in the shared row look; the group's name stands on its first row */
function pkoRows(where){try{if(pkoFair())return'';const L=pkoList();let g='',sub='';const R=L.filter(e=>(where==='more'?e.where.includes('more'):e.where.includes('settings')&&pkoCam(e)===(where==='cam'))&&pkoOn(e,L)).map(e=>{const v=pkoGet(e),id=hmEsc(e.id),at=`data-pko="${id}"`,h=e.group&&e.group!==g?`<h4 class="sth pkg">${hmEsc(e.group)}</h4>`:'';g=e.group;
  const c=e.kind==='switch'?[['0','OFF'],['1','ON']].map(([k,t])=>`<button class="btn xs ${v===(k==='1')?'sel':'alt'}" ${at} data-pkv="${k}" aria-pressed="${v===(k==='1')}">${t}</button>`).join('')
   :e.kind==='choice'?e.choices.map(([k,t])=>`<button class="btn xs ${v===k?'sel':'alt'}" ${at} data-pkv="${hmEsc(k)}" aria-pressed="${v===k}">${hmEsc(t)}</button>`).join('')
   :`<span class="pks"><input type="range" ${at} min="${e.min}" max="${e.max}" step="${e.step}" value="${v}" aria-label="${hmEsc(e.label)}"><output>${v}</output></span>`;
  const k=Object.keys(e.showIf||{}).filter(x=>x!=='style').pop()||'',o=k===sub?'':(sub?'</div>':'')+(k?`<div class="pksub" role="group" aria-label="${hmEsc((L.find(x=>x.id===k)||{}).label||'')}">`:'');sub=k;   /* v5.92 (#576): the rows another row opens (FUN, CAMERA > CUSTOM) stand in an outlined box under it */
  return o+h+n3Row(e.kind==='choice'&&e.choices.length>5?'pkw pkm':'pkw',hmEsc(e.label),c,hmEsc(e.help))});return R.join('')+(sub?'</div>':'')}catch(e){return''}}
const pkoRedraw=()=>{try{styRedraw()}catch(x){quiet('pk:pkoRedraw',x)}try{if(typeof GPZ!=='undefined'&&GPZ.on)pzSetDraw()}catch(x){quiet('pk:pkoRedraw',x)}try{if(UI.scr==='menu'||UI.scr==='xex')renderHome()}catch(x){quiet('pk:pkoRedraw',x)}};
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('button[data-pko]');if(!b)return;pkoSet(b.dataset.pko,b.dataset.pkv);pkoRedraw()}catch(x){quiet('pk:on click',x)}});
document.addEventListener('input',e=>{try{const b=e.target;if(!b||!b.matches||!b.matches('input[data-pko]'))return;pkoSet(b.dataset.pko,b.value);const o=b.parentNode.querySelector('output');if(o)o.textContent=b.value}catch(x){quiet('pk:on input',x)}});
document.addEventListener('change',e=>{try{const b=e.target;if(b&&b.matches&&b.matches('input[data-pko]'))pkoRedraw()}catch(x){quiet('pk:on change',x)}});   /* let go: rows that depend on it (showIf) */
try{queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{pkoCheck,pkoList,pkoGet,pkoSet,pkoOpts,pkoRows,PKO,peSetup:function(t){return peSetup(t)}})}catch(e){quiet('pk:start',e)}})}catch(e){quiet('pk:start',e)}
