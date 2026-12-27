/* ---------- v5.80 (#439 stage B, #485) STADIUM IN LEAGUES ----------
   A league has ONE engine, picked when it is made: S.eng 'new' (STADIUM) or missing (PIXEL; every league made before v5.80). An account or linked league keeps it in the cloud's
   league document, opts.eng (the league's free map: no rules change), so every member and every phone plays the same one; here it is read from lnk.lastMeta.eng.
   It can be switched only before the first game of a season (a linked league: by its commissioner). PLAY GAME and RESUME GAME load the play pack first; if it can't load, or this
   screen can't show STADIUM, that game is played on PIXEL and says so. SIM GAME and the other teams' games never use either engine. */
const lgEngOf=s=>{try{return!!s&&!s.sbx&&(s.lnk?(s.lnk.lastMeta||{}).eng:s.eng)==='new'?'new':'classic'}catch(e){return'classic'}};
const lgEngNm=v=>v==='new'?N3.label:N3.old;
/* startGame (p2.js) asks: does this league game run on STADIUM? */
const lgEngGame=()=>{try{return lgEngOf(S)==='new'&&!OL.on&&!TRN.on&&n3CanOffer()&&n3PackOk()}catch(e){return false}};
/* PLAY GAME: the pack first */
function lgEngGo(go){if(lgEngOf(S)==='new'&&n3CanOffer())n3Load(()=>go());else go()}
/* RESUME GAME (a league or QUICK PLAY): the engine it was saved on, its pack first. PLAY PIXEL there, or a screen without STADIUM, goes on as PIXEL from the same spot */
function n3Resume(){let o=null;try{o=gsRead()}catch(e){quiet('n3l:n3Resume',e)}
 if(!o||o.g.eng!=='new'||n3PackOk()&&n3CanOffer()){gsResume();return}
 const old=()=>{gsNoEng();gsResume();notice(`This game goes on as ${N3.old}`)};
 if(!n3CanOffer()){old();return}
 n3Load(c=>{if(c)old();else gsResume()})}
function gsNoEng(){try{const k=GSK+S.id,o=JSON.parse(lsGet(k));delete o.g.eng;lsSet(k,JSON.stringify(o))}catch(e){/*fine: storage*/}}
/* ----- NEW LEAGUE: the ENGINE row. It starts on the ENGINE setting; a copy of a league starts on that league's */
const hmEng=()=>!n3CanOffer()?'classic':HOME.eng||n3Pick();
function hmEngRow(){if(!n3CanOffer())return'';const v=hmEng();
 return`${crow('ENGINE',[['classic',N3.old],['new',N3.label]].map(([k,t])=>`<button type="button" class="btn xs ${v===k?'on':'alt'}" data-lge="${k}" aria-pressed="${v===k}">${t}</button>`).join(''))}
 <div class="sm nlh">${v==='new'&&!n3PackOk()&&!lsGet(N3_CURK)?'A one-time download. ':''}You can change it between seasons.</div>`}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-lge]');if(!b)return;hmName();HOME.eng=b.dataset.lge;renderHome()}catch(x){quiet('n3l:on click',x)}});
/* the league was just made on this phone */
function lgEngNew(v){try{if(v==='new'&&S&&!S.lnk){S.eng='new';save()}}catch(e){quiet('n3l:lgEngNew',e)}HOME.eng=null}
/* ----- LEAGUE settings: the ENGINE row */
const lgEngCan=s=>!!(s&&s.phase==='reg'&&(s.week|0)===0&&!s.over&&(!s.lnk||lnIsCommish(s)));
const LGSW={busy:false};
function lgEngRow(s){const v=lgEngOf(s);if(!s||!n3CanOffer()&&v!=='new')return'';const can=lgEngCan(s);
 return`<div class="stw lgew"><div class="row"><span class="sm">ENGINE</span>${can?[['classic',N3.old],['new',N3.label]].map(([k,t])=>`<button class="btn xs ${v===k?'sel':'alt'}" data-lgs="${k}" aria-pressed="${v===k}" ${LGSW.busy?'disabled':''}>${t}</button>`).join(''):`<span class="sm">${lgEngNm(v)}</span>`}</div><div class="sm spdn">${s.lnk&&!lnIsCommish(s)?'What this league is played on. The commissioner picks it.':can?'What your league games are played on. You can change it until the first game of the season.':'What your league games are played on. You can change it between seasons.'}</div></div>`}
async function lgEngSet(v){const s=S;if(!lgEngCan(s)||LGSW.busy||lgEngOf(s)===v)return;
 if(!s.lnk){if(v==='new')s.eng='new';else delete s.eng;save();openSet();return}
 LGSW.busy=true;openSet();let msg='';
 try{const c=await lnConn();let nm=null;
  await lnTx(c,async tx=>{const mg=await tx.get(lnPath.meta(s.lnk.lg));if(!mg.exists)throw LNC.CloudError('missing','This league is no longer in the cloud.');const m=mg.data;
   if(m.commish!==c.uid)throw LNC.CloudError('denied','Only the commissioner can do this.');
   const nw=LNC.newerOf(m);if(nw)throw LNC.CloudError('newer',nw);
   if(m.ph!=='reg'||m.wk!==0)throw LNC.CloudError('stale','The season has started. You can change it between seasons.');
   const o=Object.assign({},m.opts||{});if(v==='new')o.eng='new';else delete o.eng;if(LNC.ENV.av)o.av=LNC.ENV.av;
   nm=Object.assign({},m,{opts:o,updatedAt:Math.max(LNC.ENV.now(),(m.updatedAt||0)+1)});tx.set(lnPath.meta(s.lnk.lg),nm)});
  if(nm){s.lnk.lastMeta=lnMetaOf(nm);if(S===s)save()}}
 catch(e){msg=String(lnMsg(e)).slice(0,120)}
 LGSW.busy=false;if(S===s&&UI.scr==='gset')openSet();if(msg)notice(msg)}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-lgs]');if(b)lgEngSet(b.dataset.lgs)}catch(x){quiet('n3l:on click',x)}});
try{queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{lgEngOf,lgEngCan,lgEngSet,lgEngGo,n3Resume,hmEng})}catch(e){quiet('n3l:start',e)}})}catch(e){quiet('n3l:start',e)}
