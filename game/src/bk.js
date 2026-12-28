/* ----- league backup: export / import codes (v1.73). Format: PPSAVE1:<g|r>:<checksum>:<base64url data>, data = JSON, gzipped when the browser can ----- */
const BK_PRE='PPSAVE1:',BK_WEEK=7*864e5,BK_DIS={};
let BK={mode:'',id:null,code:'',items:null,seq:0};
const bkHash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return(h>>>0).toString(36)};
function bkB64(b){let s='';for(let i=0;i<b.length;i+=0x8000)s+=String.fromCharCode.apply(null,b.subarray(i,i+0x8000));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
function bkUn64(t){t=t.replace(/-/g,'+').replace(/_/g,'/');while(t.length%4)t+='=';const s=atob(t),b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);return b}
const bkCanZip=()=>typeof CompressionStream!=='undefined'&&typeof DecompressionStream!=='undefined'&&typeof Blob!=='undefined'&&typeof Response!=='undefined';
async function bkPipe(bytes,Cls,fmt){return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new Cls(fmt))).arrayBuffer())}
async function bkPack(obj,raw){
 const json=JSON.stringify(obj);let bytes=new TextEncoder().encode(json),flag='r';
 if(!raw&&bkCanZip()){try{bytes=await bkPipe(bytes,CompressionStream,'gzip');flag='g'}catch(e){bytes=new TextEncoder().encode(json);flag='r'}}
 const data=bkB64(bytes);return BK_PRE+flag+':'+bkHash(data)+':'+data}
const bkBad=msg=>({ok:false,msg});
/* v2.42: a league shape record (lg-std 1.3) is sane: team, conference, division, playoff and game counts in range, names short strings (the rest is STD.checkLeague) */
const bkShapeOK=H=>H===undefined||(!!H&&typeof H==='object'&&Number.isInteger(H.n)&&H.n>=4&&H.n<=64&&H.n%2===0&&Number.isInteger(H.nc)&&H.nc>=1&&H.nc<=8&&H.n%H.nc===0&&Number.isInteger(H.dv)&&H.dv>=0&&H.dv<=4&&Number.isInteger(H.per)&&H.per>=2&&Number.isInteger(H.games)&&H.games>=6&&H.games<=17&&Number.isInteger(H.po)&&H.po>=2&&H.po<=Math.min(16,H.n)&&(H.br===1||H.br===2)&&Number.isInteger(H.by)&&H.by>=0&&Number.isInteger(H.hr)&&H.hr>=0&&['NFL','COLLEGE','CUSTOM'].includes(H.k)&&Array.isArray(H.cn)&&H.cn.length===H.nc&&H.cn.every(x=>typeof x==='string'&&x.length<=16)&&Array.isArray(H.dn)&&H.dn.length===H.dv&&H.dn.every(x=>typeof x==='string'&&x.length<=16)&&(H.pr===undefined||H.pr===1)&&(H.cp===undefined||(Number.isInteger(H.cp)&&H.cp>=2&&H.cp<=8&&H.nc>=2)));   /* v2.64: pr (playoffs by rank, 1) and cp (conference playoff teams, 2 to 8) are the two new optional fields (lg-std 1.6) */
/* does the object look like one of our league saves? (teams, a season, a my-team id) */
function bkShape(d){
 if(!d||typeof d!=='object'||Array.isArray(d))return false;
 try{styFix(d)}catch(e){quiet('bk:bkShape',e)}   /* v2.37: team style records are normalized or dropped here too */
 if(!(+d.season>=1))return false;
 if(d.std){try{const L=d.std;return!!(L&&typeof L.rs==='number'&&L.rules&&Array.isArray(L.sch)&&bkShapeOK(L.shape)&&L.sch.length===(L.shape?L.shape.games:STD_CFG.games)&&L.sch.every(x=>Array.isArray(x)&&x.length===(L.shape?L.shape.n/2:4))&&Array.isArray(L.teams)&&L.teams.length===(L.shape?L.shape.n:8)&&Number.isInteger(d.stm)&&d.stm>=0&&d.stm<L.teams.length&&(d.stx===undefined||(!!d.stx&&typeof d.stx==='object'&&(d.stx.relief===0||d.stx.relief===1||(d.stx.relief===undefined&&(d.stx.drv===0||d.stx.drv===1)))&&(d.stx.drv===undefined||d.stx.drv===0||d.stx.drv===1)))&&(d.lnk===undefined||lnShape(d))&&typeof d.name==='string'&&(L.dp==='full'?FULL.checkFull(L):STD.checkLeague(L)).length===0&&stdView(d))}catch(e){return false}}   /* v2.23: a Standard league: 8 teams, 23 starters each, valid ratings */
 if(d.lg){const L=d.lg;return!!(L&&Array.isArray(L.teams)&&L.teams.length>=2&&Number.isInteger(L.me)&&L.teams[L.me]&&typeof L.teams[L.me]==='object')}
 return typeof d.name==='string'&&Array.isArray(d.sched)&&!!d.r&&typeof d.r==='object'}
const bkInfo=d=>{const rec=(d.w|0)+'-'+(d.l|0)+(d.t?'-'+(d.t|0):''),L=d.lg||(d.std?stdView(d):null);return{name:String(L?L.name:d.name),team:String(d.name),season:d.season,rec,fmt:L?lgCfg(L).tag:'CLASSIC 8 GAMES'}};
/* text -> {ok,items:[{obj,info}]} or {ok:false,msg}; never touches storage */
async function bkUnpack(text){
 try{
  text=String(text==null?'':text);
  const i=text.indexOf(BK_PRE);
  if(i<0)return bkBad(/PPSAVE\d/.test(text)?'This backup code is from a different version of the game.':'That is not a Pixel Pigskin backup code. It should start with ppsave1:');
  const code=text.slice(i).match(/^\S*/)[0],p=code.split(':');
  if(p.length<4||!p[3])return bkBad('The code is incomplete. Copy the whole code and try again.');
  if(p.length>4||(p[1]!=='g'&&p[1]!=='r')||!/^[A-Za-z0-9_-]+$/.test(p[3]))return bkBad('The code is damaged. Copy it again in full.');
  if(bkHash(p[3])!==p[2])return bkBad('The code was cut off or changed, so it does not match its checksum. Copy it again in full.');
  let bytes=bkUn64(p[3]);
  if(p[1]==='g'){if(!bkCanZip())return bkBad('This browser cannot open compressed codes. Try a newer browser.');bytes=await bkPipe(bytes,DecompressionStream,'gzip')}
  const obj=JSON.parse(new TextDecoder().decode(bytes));
  const list=obj&&obj.ppBackup==='all'&&Array.isArray(obj.slots)?obj.slots:[obj];
  if(!list.length)return bkBad('This backup has no leagues in it.');
  const items=[];
  for(let d of list){
   if(!d||typeof d!=='object')return bkBad('The backup data could not be read.');
   if((+d.sv||0)>SAVE_VERSION)return bkBad('This backup was made by a newer version of the game. Update the game first.');
   d=migrate(d);
   if(!bkShape(d))return bkBad('This code opened, but it is not a complete league (teams, season or your team is missing).');
   items.push({obj:d,info:bkInfo(d)})}
  return{ok:true,items,playbook:obj&&obj.ppBackup==='all'&&Array.isArray(obj.playbook)?obj.playbook:null}
 }catch(e){return bkBad('The code could not be read. It may be damaged or cut off. Copy it again in full.')}}
/* export: one league slot, or every slot ('all') in one code */
async function exportCode(id,opts){
 opts=opts||{};
 if(id==null||id==='all'){const slots=[];for(const e of rdVis()){const d=loadSlot(e.id);if(d)slots.push(d)}return bkPack({ppBackup:'all',slots,playbook:pbList()},opts.raw)}   /* v2.53: BACK UP ALL LEAGUES carries the one playbook as its own field */
 const d=loadSlot(id);if(!d)throw new Error('NO SUCH LEAGUE');return bkPack(d,opts.raw)}
/* import: always new slots with fresh ids, never overwrites; a repeated name gets " (2)", " (3)" ... */
function bkCommit(items,pbk){
 const ids=[],names=[];
 try{
  const taken=new Set(rdIdx().map(e=>e.name));
  for(const it of items){
   const d=JSON.parse(JSON.stringify(it.obj));let id,g=0;
   do{id=newId()}while((lsGet(SLOT+id)||rdIdx().some(e=>e.id===id))&&g++<50);
   let base=String(d.std?d.std.nm:d.lg?d.lg.name:d.name),n=base,k=2;while(taken.has(n))n=base+' ('+(k++)+')';
   taken.add(n);if(d.std)d.std.nm=n;else if(d.lg)d.lg.name=n;else d.name=n;
   d.id=id;
   try{pbMerge(d.plays);if(pbk)pbMerge(pbk);pbk=null}catch(e){quiet('bk:bkCommit',e)}   /* v2.53: the plays of an imported league join the one playbook (same name and routes = one play; same name, other routes = both) */
   if(!writeSlot(d))return{ok:false,msg:"Couldn't save the league (storage may be full). Nothing existing was changed.",ids,names};
   ids.push(id);names.push(n)}
  return{ok:true,ids,names}
 }catch(e){return{ok:false,msg:"Couldn't save the league. Nothing existing was changed.",ids,names}}}
async function importCode(text){
 const r=await bkUnpack(text);if(!r.ok)return r;
 const c=bkCommit(r.items,r.playbook);if(c.ok){try{if(typeof HOME!=='undefined'&&$('menu').classList.contains('on'))renderHome()}catch(e){quiet('bk:importCode',e)}}return c}
function bkMark(ids){try{const ix=rdIdx(),now=Date.now();let ch=false;ix.forEach(e=>{if(ids==='all'||ids.includes(e.id)){e.exp=now;ch=true}});if(ch)wrIdx(ix)}catch(e){quiet('bk:bkMark',e)}}
queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{exportCode,importCode,decodeCode:bkUnpack})}catch(e){quiet('bk:start',e)}});

/* ----- panels (shown over whatever screen is open, so they work from the home page and the hub) ----- */
function bkPanel(html){let e=$('bk');if(!e){e=scrOvMake('bk');e.addEventListener('input',bkInput)}   /* v4.89 (#205): built, shown and hidden by the screen manager (scrm.js) */
 e.innerHTML=html;scrOvShow('bk');return e}
function bkClose(){scrOvHide('bk');BK.seq++;BK.code='';BK.items=null;try{if($('menu').classList.contains('on'))renderHome()}catch(x){quiet('bk:bkClose',x)}}
const bkSet=(id,t)=>{const e=$(id);if(e)e.textContent=sc(t)};
async function bkOpenExport(id){
 try{
  const all=id==='all',ix=rdIdx(),e=all?null:ix.find(x=>x.id===id),seq=++BK.seq;
  BK.mode='export';BK.id=id;BK.code='';
  bkPanel(`<h1 class="mh">${all?'BACK UP ALL LEAGUES':'EXPORT LEAGUE'}</h1><div class="sm">${sc(`${all?ix.length+' LEAGUE'+(ix.length===1?'':'S')+' IN ONE CODE':hmEsc(e?e.name:'')}`)}</div>
  <div class="sm" id="bkst">${sc(`BUILDING CODE...`)}</div>
  <div class="row"><button class="btn" data-bk="copy" disabled>COPY CODE</button>${navigator.share?'<button class="btn alt" data-bk="share" disabled>SHARE</button>':''}<button class="btn alt" data-bk="file" disabled>SAVE FILE</button></div>
  <div class="sm">${sc(`KEEP THE CODE SOMEWHERE SAFE (NOTES, EMAIL OR A FILE). TO RESTORE IT, USE IMPORT ON THE HOME PAGE.`)}</div>
  <textarea id="bkbox" readonly style="display:none;width:100%;max-width:44em;height:7em;font:inherit;font-size:.55em;background:#16213a;color:#fff;border:.15em solid #3a4d78"></textarea>
  <div class="row"><button class="btn alt" data-bk="close">CLOSE</button></div>`);
  const code=await exportCode(id);if(seq!==BK.seq)return;
  BK.code=code;
  bkSet('bkst','CODE READY - '+code.length+' CHARACTERS ('+(code.charAt(8)==='g'?'COMPRESSED':'NOT COMPRESSED')+')');
  document.querySelectorAll('#bk [data-bk=copy],#bk [data-bk=share],#bk [data-bk=file]').forEach(b=>b.disabled=false)
 }catch(x){bkSet('bkst',"Couldn't build the code. "+(x&&x.message?x.message:''))}}
const bkDone=()=>bkMark(BK.id==='all'?'all':[BK.id]);
async function bkCopy(){
 const c=BK.code,b=document.querySelector('#bk [data-bk=copy]');if(!c)return;
 const fallback=()=>{const t=$('bkbox');if(!t)return;t.style.display='block';t.value=c;t.focus();t.select();try{t.setSelectionRange(0,c.length)}catch(e){quiet('bk:fallback',e)}
  let done=false;try{done=document.execCommand&&document.execCommand('copy')}catch(e){quiet('bk:fallback',e)}
  if(done){bkDone();bkSet('bkst','COPIED');if(b){b.textContent='COPIED';setTimeout(()=>{b.textContent='COPY CODE'},2000)}}
  else{bkDone();bkSet('bkst','Copy was blocked. The code is selected below: press and hold, then copy.')}};
 try{if(navigator.clipboard&&navigator.clipboard.writeText){await navigator.clipboard.writeText(c);bkDone();bkSet('bkst','COPIED');if(b){b.textContent='COPIED';setTimeout(()=>{b.textContent='COPY CODE'},2000)};return}}catch(e){quiet('bk:bkCopy',e)}
 fallback()}
async function bkShare(){try{await navigator.share({title:'Pixel Pigskin backup',text:BK.code});bkDone();bkSet('bkst','SHARED')}catch(e){if(!e||e.name!=='AbortError')bkSet('bkst','Sharing failed. Use COPY CODE or SAVE FILE.')}}
function bkFile(){try{
 const ix=rdIdx(),e=ix.find(x=>x.id===BK.id),nm=BK.id==='all'?'all-leagues':String(e?e.name:'league').replace(/[^A-Za-z0-9_-]+/g,'-').replace(/^-+|-+$/g,'')||'league';
 const a=document.createElement('a'),u=URL.createObjectURL(new Blob([BK.code],{type:'text/plain'}));a.href=u;a.download='pixel-pigskin-'+nm+'.txt';a.style.display='none';document.body.appendChild(a);a.click();
 setTimeout(()=>{URL.revokeObjectURL(u);a.remove()},1500);bkDone();bkSet('bkst','FILE SAVED')}catch(x){bkSet('bkst',"Couldn't save the file. Use COPY CODE.")}}
function bkOpenImport(){
 BK.mode='import';BK.items=null;BK.seq++;
 bkPanel(`<h1 class="mh">OPEN A BACKUP FILE</h1><div class="sm">${sc(devOn()?`CHOOSE A SAVED FILE, OR PASTE AN OLD BACKUP CODE BELOW (DEVELOPER)`:`CHOOSE A BACKUP FILE YOU SAVED`)}</div>
 <textarea id="bkin" placeholder="PPSAVE1:..." autocapitalize="off" autocomplete="off" spellcheck="false" ${devOn()?'':'hidden'} style="width:100%;max-width:44em;height:10em;font:inherit;font-size:.6em;background:#16213a;color:#fff;border:.15em solid #3a4d78"></textarea>
 <div class="row"><label class="btn alt">CHOOSE FILE<input type="file" id="bkfile" accept=".txt,text/plain" style="display:none"></label></div>
 <div class="sm" id="bkprev"></div>
 <div class="row"><button class="btn" data-bk="doimport" id="bkgo" disabled>IMPORT</button><button class="btn alt" data-bk="close">CLOSE</button></div>`);
 $('bkfile').onchange=async ev=>{try{const f=ev.target.files&&ev.target.files[0];if(!f)return;const t=await f.text();if(!String(t||'').trim()){$('bkin').value='';bkPrev('That file is empty.',false);return}$('bkin').value=t;bkCheck()}catch(e){bkPrev('Couldn\'t read that file.',false)}}}
function bkPrev(msg,good){const p=$('bkprev'),g=$('bkgo');if(p){p.textContent=sc(msg).replace(/ppsave1/gi,'PPSAVE1');p.style.color=good?'#7dff9a':'#ffd400'}if(g)g.disabled=!good}
let bkTimer=0;
function bkInput(e){if(e.target&&e.target.id==='bkin'){clearTimeout(bkTimer);bkTimer=setTimeout(bkCheck,250)}}
async function bkCheck(){
 const seq=++BK.seq,t=($('bkin')||{}).value||'';BK.items=null;BK.dupOk=0;
 if(!t.trim()){bkPrev('',false);return}
 bkPrev('CHECKING...',false);
 const r=await bkUnpack(t);if(seq!==BK.seq)return;
 if(!r.ok){bkPrev(r.msg,false);return}
 BK.items=r.items;
 const line=i=>tn(i.name)+' ('+tn(i.team)+') · SEASON '+i.season+' · '+i.rec;
 const n=r.items.length;
 bkPrev(n===1?'FOUND: '+line(r.items[0].info):'FOUND '+n+' LEAGUES: '+r.items.slice(0,4).map(x=>tn(x.info.name)+' S'+x.info.season).join(', ')+(n>4?' AND '+(n-4)+' MORE':''),true);
 const g=$('bkgo');if(g)g.textContent=n===1?'IMPORT':'IMPORT '+n+' LEAGUES'}
function bkDup(items){try{const ix=rdIdx(),U=v=>String(v||'').toUpperCase();return items.some(it=>{const i=it.info||{};return ix.some(e=>U(e.team)===U(i.team)&&U(e.name)===U(i.name)&&+e.season===+i.season)})}catch(e){return false}}
function bkDoImport(){
 if(!BK.items)return;
 if(!BK.dupOk&&bkDup(BK.items)){BK.dupOk=1;bkPrev('You already have this league. IMPORT a second copy?',true);const g=$('bkgo');if(g)g.textContent='IMPORT A SECOND COPY';return}   /* v3.60 */
 BK.dupOk=0;const c=bkCommit(BK.items);
 if(!c.ok){bkPrev(c.msg,false);return}
 BK.items=null;notice('IMPORTED '+c.names.join(', ').slice(0,40));bkClose()}
/* hub reminder: after a season and after every 5th game, only if there was no export in the last week */
/* v3.61: the hub asks ONCE per league, and only for a league that is not safe: not in the account, no cloud copy. YES makes the cloud copy (or moves it into the account when signed in and allowed).
   Off the game's own address (no cloud), it offers SAVE TO A FILE instead, once. */
const BK_ASK='pixelPigskin.safeask';
function bkSafe(id){try{const e=rdIdx().find(x=>x.id===id);if(S&&S.id===id&&S.lnk)return'acct';if(e&&e.lk)return'acct';   /* v3.65: a league with a link code (in the account, or linked with friends) is already online; signed out the account's code list is empty, so the saved code alone says so. No cloud copy is made for it. */if(cgGet(id))return'cloud';return''}catch(x){return''}}
function bkAsked(id){try{const o=JSON.parse(lsGet(BK_ASK)||'{}')||{};return!!o[id]}catch(e){return false}}
function bkAskedSet(id){try{const o=JSON.parse(lsGet(BK_ASK)||'{}')||{};o[id]=1;lsSet(BK_ASK,JSON.stringify(o))}catch(e){/*fine: storage*/}}
function bkNag(){try{
 const h=$('hub');if(!h||!S||!S.id||S.sbx||S.phase!=='reg'||$('bknag'))return;
 const g=(+S.w||0)+(+S.l||0)+(+S.t||0);if(g<1)return;   /* after the first game, so a brand-new league is not asked twice (START LEAGUE already offered it) */
 if(bkSafe(S.id)||bkAsked(S.id))return;
 const cloud=cgHostOK(),mv=(()=>{try{return acEmail()&&acCanMove(S)}catch(e){return false}})();   /* v3.82: signed in, the offer is MOVE TO MY ACCOUNT */
 (h.querySelector('.nxs')||h).insertAdjacentHTML('beforeend',`<div class="row bkask" id="bknag"><span class="bkq">${mv?'This league is only on this device. Move it to your account?':cloud?'This league is only on this device. Keep it safe online?':'This league is only on this device. Save it to a file?'}</span><button class="btn xs" data-bk="${mv||cloud?'safe':'hubfile'}">${mv?'MOVE TO MY ACCOUNT':cloud?'YES':'SAVE TO A FILE'}</button><button class="btn xs alt" data-bk="nodis">NOT NOW</button></div>`)}catch(e){quiet('bk:bkNag',e)}}
/* one file for one league (or all), no code on screen */
async function bkSaveFile(id){try{try{if(S&&S.id===id)saveNow()}catch(x){quiet('bk:bkSaveFile',x)}const code=await exportCode(id),ix=rdIdx(),e=ix.find(x=>x.id===id),nm=id==='all'?'all-leagues':String(e?e.name:'league').replace(/[^A-Za-z0-9_-]+/g,'-').replace(/^-+|-+$/g,'')||'league';
 const a=document.createElement('a'),u=URL.createObjectURL(new Blob([code],{type:'text/plain'}));a.href=u;a.download='pixel-pigskin-'+nm+'.txt';a.style.display='none';document.body.appendChild(a);a.click();
 setTimeout(()=>{URL.revokeObjectURL(u);a.remove()},1500);bkMark(id==='all'?'all':[id]);notice('FILE SAVED')}catch(x){notice("COULDN'T SAVE THE FILE")}}
document.addEventListener('click',e=>{try{
 const b=e.target.closest&&e.target.closest('[data-bk]');if(!b||b.disabled)return;
 const a=b.dataset.bk;
 if(a==='export')bkOpenExport(b.dataset.id);else if(a==='all')bkOpenExport('all');else if(a==='import')bkOpenImport();
 else if(a==='close')bkClose();else if(a==='copy')bkCopy();else if(a==='share')bkShare();else if(a==='file')bkFile();else if(a==='doimport')bkDoImport();
 else if(a==='hubexp'){if(S&&S.id){try{saveNow()}catch(x){quiet('bk:on click',x)}bkOpenExport(S.id)}}   /* owner tool (developer switch): the code export */
 else if(a==='hubfile'){if(S&&S.id){bkAskedSet(S.id);const n=$('bknag');if(n)n.remove();bkSaveFile(S.id)}}
 else if(a==='allfile')bkSaveFile('all');
 else if(a==='safe'){if(S&&S.id){bkAskedSet(S.id);const n=$('bknag');if(n)n.remove();if(acEmail()&&acCanMove(S))acMoveAsk();else{CG.from='offer';cgShow('offer',S.id);const y=document.querySelector('#cg [data-cg="create"]');if(y)y.click()}}}
 else if(a==='nodis'){if(S&&S.id)bkAskedSet(S.id);const n=$('bknag');if(n)n.remove()}
 }catch(x){quiet('bk:on click',x)}});
