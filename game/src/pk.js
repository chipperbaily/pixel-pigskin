/* ---------- v5.78 (#477) SETTINGS THE PLAY PACK DECLARES ----------
   Owner, Dec 25: "any way to speed up the building, so everything is not waiting on build". The pack lists its own options and the game draws, saves and hands them back, so a new STADIUM option needs a pack move only:
     PPNEW.options(host) -> [{id, label, help, kind: 'choice' | 'switch' | 'slider', choices: ['A','B'], [[value, label], ...] or [{v, t}, ...], min, max, step, def, defBy: {casual: value, ...} (by play style), group, showIf: {id: value}, where: ['settings', 'more'], scope: 'stadium' | 'arcade' | 'fun'}]
   Shown under SETTINGS > STADIUM OPTIONS, a CAMERA group under SETTINGS > CAMERA (and on QUICK PLAY's MORE when where has 'more'), saved on the phone as pixelPigskin.pk.<id>, handed to the pack in every play setup (setup.opts = {id: value}) and to the view (view opts.opts, and
   v.options(opts) when it changes, if the view has that call). A switch's value is true / false, a slider's a number, a choice's the string of the choice.
   scope 'arcade' shows and counts only while the option id 'style' is 'arcade'; 'fun' only while 'fun' is on as well. showIf hides a row; a hidden option goes back to the pack as its default.
   Skipped: a kind this file doesn't know, a bad entry, an id listed twice, an id in PK_HIDE (the game's right to hide one). No pack yet or an older pack: no rows, and setup.opts is not there.
   RANKED and online games never send options: the pack's own defaults play. The list of the last pack is kept (pixelPigskin.pkList), so the rows are there before the first kickoff of a session. ---------- */
const PK_K='pixelPigskin.pk.',PK_LK='pixelPigskin.pkList',PK_HIDE=new Set(),PK_MAX=40,PKO={src:null,list:[]};
const PK_CAMN={today:'NORMAL',tight:'CLOSE',low:'LOW CLOSE',lowwide:'LOW WIDE',fish:'FISHEYE',high:'HIGH',coach:'WIDE',arcade:'ARCADE'};   /* v6.26 (#660): CAMERA STYLE, the five a player can pick; a style that isn't here any more plays as NORMAL */
/* v5.80 (#487): a refused row says why in the console, once, so the pack's chat can see it. Ids may have a dot; a choice may have up to 10 */
const PK_NO=new Set();function pkoNo(o,why){try{const t='pack setting refused: '+String(o&&o.id)+' ('+why+')';if(PK_NO.has(t))return;PK_NO.add(t);console.warn(t)}catch(e){quiet('pk:pkoNo',e)}}
function pkoCheck(a){const out=[],seen=new Set();if(!Array.isArray(a))return out;
 for(const o of a){try{if(out.length>=PK_MAX||!o||typeof o!=='object'||typeof o.id!=='string'||!/^[A-Za-z][\w.-]{0,31}$/.test(o.id)||seen.has(o.id)||PK_HIDE.has(o.id)||typeof o.label!=='string'||!o.label.trim()){pkoNo(o,'a bad, repeated or hidden id, or no label');continue}
  const e={id:o.id,label:o.label.trim().slice(0,40),help:typeof o.help==='string'?o.help.trim().slice(0,240):'',kind:o.kind,group:typeof o.group==='string'?o.group.trim().slice(0,30):'',scope:/^(arcade|fun)$/.test(o.scope)?o.scope:'stadium',
   where:Array.isArray(o.where)&&o.where.length?o.where.filter(w=>w==='settings'||w==='more'):['settings'],showIf:o.showIf&&typeof o.showIf==='object'&&!Array.isArray(o.showIf)?Object.assign({},o.showIf):null};
  if(o.sim!=null)e.sim=o.sim===true;   /* v6.68 (#890): this ARCADE row works in SIM too (n3f.js) */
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
 PKO.list=pkoCheck(a);const e=PKO.list.find(x=>x.id==='cam_preset');if(e)e.all=e.choices.map(c=>c[0]),e.choices=e.choices.filter(c=>PK_CAMN[c[0]]).map(c=>[c[0],PK_CAMN[c[0]]]);return PKO.list}
/* the default: the play style's own, if the pack gives one, else def */
function pkoDef(e){try{if(e.id==='style'&&e.choices&&e.choices.some(c=>c[0]==='arcade'))return e.choices.some(c=>c[0]==='sim')?'sim':e.def;   /* v6.39 (#708, owner): GRIDIRON is SIM in every play style, also where a pack's own list says ARCADE for CASUAL. Who picked ARCADE himself keeps it (it is saved). Until v6.38 it was ARCADE (v5.83, #521) */
 const v=e.defBy&&e.defBy[styCur()];if(v==null)return e.def;return e.kind==='switch'?v===true:e.kind==='slider'?pkoNum(e,+v):e.choices.some(c=>c[0]===String(v))?String(v):e.def}catch(x){return e.def}}
/* the pack's CAMERA groups are drawn on SETTINGS > CAMERA, the rest under PLAY (stp.js) */
const pkoCam=e=>/^CAMERA/i.test(e.group);
function pkoReset(f){for(const e of pkoList().filter(f)){if(e.id==='cam_preset')CSTY.reset();try{localStorage.removeItem(PK_K+e.id)}catch(x){/*fine: storage*/}}pkoTell()}
function pkoGet(e){if(e.id==='cam_preset'&&!(devOn()&&setGet('camx')!=='OFF')){const v=CSTY.get();if(v)return v}const w=SET_OV['pk.'+e.id];if(w!=null)return w;
 if(e.id==='cam_tryout'&&!devOn())return false;if(e.id==='cam_preset'&&devOn()){const x={TV:'broadcast',OWN:'custom'}[setGet('camx')];if(x&&e.all.includes(x))return x}   /* v6.26 (#655): test tools, DEVELOPER only */
 let r=null;try{r=localStorage.getItem(PK_K+e.id)}catch(x){/*fine: storage*/}if(r==null)return pkoDef(e);if(e.kind==='switch')return r==='1'?true:r==='0'?false:pkoDef(e);if(e.kind==='slider')return r===''||!isFinite(+r)?pkoDef(e):pkoNum(e,+r);return e.choices.some(c=>c[0]===r)?r:pkoDef(e)}
/* a change counts from the next snap (the play waiting at the line is made again), and at once in the view */
function pkoTell(){try{if(G&&G.mode==='presnap')PEN.sig=''}catch(x){quiet('pk:pkoTell',x)}try{if(N3.v&&typeof N3.v.options==='function'){const o=pkoOpts();if(o)N3.v.options(o)}}catch(x){quiet('pk:pkoTell',x)}}
function pkoSet(id,v){const e=pkoList().find(x=>x.id===id);if(!e)return;delete SET_OV['pk.'+id];if(id==='cam_preset'&&CSTY.put(v)){pkoTell();return}try{localStorage.setItem(PK_K+id,e.kind==='switch'?(v===true||v==='1'?'1':'0'):e.kind==='slider'?String(pkoNum(e,+v)):String(v))}catch(x){quiet('pk:pkoSet',x)}
 pkoTell()}
function pkoOn(e,L,dep){if((dep|0)>6)return false;const val=id=>{const o=L.find(x=>x.id===id);return o?(pkoOn(o,L,(dep|0)+1)?pkoGet(o):o.def):undefined},is=(id,v)=>{const g=val(id);return g!==undefined&&String(g)===String(v)};
 const sim=fnSim(e);if(e.scope!=='stadium'&&e.id!=='style'&&!sim&&!is('style','arcade'))return false;if(e.scope==='fun'&&e.id!=='fun'&&!is('fun',true))return false;
 if(e.showIf)for(const k in e.showIf)if(!(sim&&k==='style')&&!is(k,e.showIf[k]))return false;return true}
const pkoFair=()=>{try{return!!(G&&(G.online||rkOf()||G.daily))||!!(typeof OL!=='undefined'&&OL.on)||rkInGame()}catch(e){return true}};
/* what the pack gets; null = nothing (no options, RANKED, online). v6.29 (#675): KNOCKOUT and DAILY are the same game for everybody: SIM (#891), the rest as the pack has it; only the camera is the player's own.
   (Nothing at all, as KNOCKOUT had it until then, is the pack's SIM) */
function pkoOpts(){try{const L=pkoList();if(!L.length)return null;const o={};if(G&&(G.ko||G.daily)){for(const e of L)o[e.id]=e.id==='style'?'sim':pkoCam(e)&&pkoOn(e,L)?pkoGet(e):e.def;return o}if(pkoFair())return null;for(const e of L)o[e.id]=pkoOn(e,L)?pkoGet(e):e.def;return o}catch(e){return null}}
/* host = what the game can do for an option that needs it: {trick:1} (n3f.js). Not quarter: the length is QUICK PLAY > MORE's own row (v5.83). The game's own rows (PK_HOST) stay out of the setup */
{const s0=peSetup;peSetup=function(){const r=s0.apply(this,arguments);try{const o=r&&pkoOpts();if(o){for(const k of PK_HOST)delete o[k];r.opts=o}}catch(e){quiet('pk:peSetup',e)}return r}}
/* one option in the shared row look (stp.js makes the tile) */
/* v6.54 (#766): in PIXEL VIEW only NORMAL, HIGH and WIDE change the picture (pack 73+); the others would do nothing there, so they aren't offered and play as NORMAL */
const pkCamL=e=>e.id==='cam_preset'&&CSTY.list()||(e.id==='cam_preset'&&n3CamNow()==='classic'?e.choices.filter(c=>/^(today|high|coach)$/.test(c[0])):e.choices),pkCamV=(e,L)=>{const v=pkoGet(e);return e.id!=='cam_preset'||!L.length||L.some(c=>c[0]===v)?v:L[0][0]};
function pkoRow(e){const E=e;if(e.kind==='choice')e=Object.assign({},e,{choices:pkCamL(E)});const v=e.kind==='choice'?pkCamV(E,e.choices):pkoGet(e),at=`data-pko="${hmEsc(e.id)}"`;
 const c=e.kind==='switch'?[['0','OFF'],['1','ON']].map(([k,t])=>`<button class="btn xs ${v===(k==='1')?'sel':'alt'}" ${at} data-pkv="${k}" aria-pressed="${v===(k==='1')}">${t}</button>`).join('')
  :e.kind==='choice'?e.choices.map(([k,t])=>`<button class="btn xs ${v===k?'sel':'alt'}" ${at} data-pkv="${hmEsc(k)}" aria-pressed="${v===k}">${hmEsc(t)}</button>`).join('')
  :`<span class="pks"><input type="range" ${at} min="${e.min}" max="${e.max}" step="${e.step}" value="${v}" aria-label="${hmEsc(e.label)}"><output>${v}</output></span>`;
 return n3Row('pkw',hmEsc(e.label),c,hmEsc(e.help))}
/* the options of one place: 'settings' (without the camera ones), 'cam', or 'more' (QUICK PLAY > GAME OPTIONS) */
function pkoRows(where){try{if(pkoFair())return'';const L=pkoList();return L.filter(e=>(where==='more'?e.where.includes('more'):e.where.includes('settings')&&pkoCam(e)===(where==='cam'))&&pkoOn(e,L)).map(pkoRow).join('')}catch(e){return''}}
const pkoRedraw=()=>{try{styRedraw()}catch(x){quiet('pk:pkoRedraw',x)}try{if(UI.scr==='menu'||UI.scr==='xex')renderHome()}catch(x){quiet('pk:pkoRedraw',x)}};
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('button[data-pko]');if(!b)return;pkoSet(b.dataset.pko,b.dataset.pkv);pkoRedraw()}catch(x){quiet('pk:on click',x)}});
document.addEventListener('input',e=>{try{const b=e.target;if(!b||!b.matches||!b.matches('input[data-pko]'))return;pkoSet(b.dataset.pko,b.value);const o=b.parentNode&&b.parentNode.querySelector('output');if(o)o.textContent=b.value}catch(x){quiet('pk:on input',x)}});
document.addEventListener('change',e=>{try{const b=e.target;if(b&&b.matches&&b.matches('input[data-pko]'))pkoRedraw()}catch(x){quiet('pk:on change',x)}});   /* let go: rows that depend on it (showIf) */
try{queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{pkoCheck,pkoList,pkoGet,pkoSet,pkoOpts,pkoRows,PKO,peSetup:function(t){return peSetup(t)}})}catch(e){quiet('pk:start',e)}})}catch(e){quiet('pk:start',e)}
/* v6.56 (#808): SINGLE WING runs on a pack that says it has it (PPNEW.wing, pack 74+); an older pack leaves it to PIXEL (penew.js PEN_NO) */
{const k0=penCallOk;penCallOk=function(pl){try{if(pl&&pl.run&&pl.run.k==='wing'&&penOn()&&penPack().wing||pl&&pl.run&&pl.run.k==='read'&&RDO.ok())return true}catch(e){quiet('pk:penCallOk',e)}return k0.apply(this,arguments)}}
