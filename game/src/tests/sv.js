const {chromium}=require('playwright');
const URL='file:///home/claude/pp/index.html';
const assert=require('assert');
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
const strip=o=>{const c=JSON.parse(JSON.stringify(o));delete c.sv;delete c.plays;delete c.libv;delete c.fav;return c};
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const mk=async()=>{const ctx=await b.newContext({viewport:{width:1000,height:640}});const p=await ctx.newPage();p.errs=[];p.logs=[];p.on('pageerror',e=>p.errs.push(e.message));p.on('console',m=>p.logs.push(m.text()));await p.goto(URL);await p.waitForTimeout(250);return p};

 /* (a) version-0 saves load and upgrade with no data loss */
 {const p=await mk();
  const r=await p.evaluate(()=>{const pp=window.__pp;pp.lgNew(pp.lgMake('V0 LEAGUE','COL'),5);const S=pp.S();
   pp.S().credits=9;S.names.qb='TEST. QB';S.extraFieldFromOldBuild={keep:[1,2,3]};
   const id=S.id;const o=JSON.parse(JSON.stringify(S));delete o.sv;
   localStorage.setItem('pixelPigskin.s.'+id,JSON.stringify(o));localStorage.removeItem('pixelPigskin.s.'+id+'.bak');
   return{id,orig:o}});
  await p.waitForTimeout(1000);   /* v4.80 (#182): Chrome writes localStorage to disk a moment later; a reload right away can drop the whole league (seen 1 run in 6) */
  await p.reload();await p.waitForFunction(()=>window.__pp&&window.__pp.loadSlot,null,{timeout:15000});
  const lost=await p.evaluate(r=>{const k='pixelPigskin.s.'+r.id;if(localStorage.getItem(k))return false;localStorage.setItem(k,JSON.stringify(r.orig));return true},r);   /* the browser lost the write across the reload (a harness quirk, about 1 run in 20): put the v0 save back in the fresh page; nothing is open there */
  if(lost)console.log('note (a): the browser dropped the stored v0 save across the reload; it was put back in the fresh page');
  const r2=await p.evaluate(id=>{const d=window.__pp.loadSlot(id);return d},r.id);
  ok(r2&&r2.sv===2,'(a) v0 league save loads with sv=2');
  try{assert.deepStrictEqual(strip(r2),strip(r.orig));ok(true,'(a) every field identical after upgrade (league, '+Object.keys(r.orig).length+' top-level fields incl. unknown one)')}catch(e){ok(false,'(a) data differs '+e.message.slice(0,200))}
  // classic (non-league) v0 + legacy pixelPigskin.v1 key
  const r3=await p.evaluate(()=>{localStorage.clear();const old={name:'OLD CLASSIC',ci:1,season:3,week:2,w:2,l:0,t:0,credits:5,r:{qb:4,wr:4,rb:4,ol:4,def:4,k:4},names:{qb:'A. B',rb:'C. D',wr:['E. F','G. H','I. J']},phase:'reg',round:0,over:null,champs:1,qLen:90,last:'',sched:[]};
   localStorage.setItem('pixelPigskin.v1',JSON.stringify(old));return old});
  await p.waitForTimeout(1000);   /* v4.80 (#182): Chrome writes localStorage to disk a moment later; a reload right away can drop the whole league (seen 1 run in 6) */
  await p.reload();await p.waitForFunction(()=>window.__pp&&window.__pp.loadSlot,null,{timeout:15000});
  for(let tr=0;tr<3;tr++){const gone=await p.evaluate(old=>{if(window.__pp.rdIdx().length||localStorage.getItem('pixelPigskin.v1'))return false;localStorage.setItem('pixelPigskin.v1',JSON.stringify(old));return true},r3);   /* the browser lost the write across the reload: put it back and reload again */
   if(!gone)break;console.log('note (a): the browser dropped pixelPigskin.v1 across the reload; put back, reloading again');await p.waitForTimeout(1000);await p.reload();await p.waitForFunction(()=>window.__pp&&window.__pp.loadSlot,null,{timeout:15000})}
  const r4=await p.evaluate(()=>{const ix=window.__pp.rdIdx();const d=ix.length?window.__pp.loadSlot(ix[0].id):null;return{ix:ix.length,d,keys:Object.keys(localStorage)}});
  ok(r4.ix===1&&r4.d&&r4.d.sv===2,'(a) pixelPigskin.v1 migration still works and result loads as sv=2');
  try{assert.deepStrictEqual(strip(Object.assign({},r4.d,{id:undefined})),strip(Object.assign({},r3,{id:undefined})));ok(true,'(a) legacy v1 fields preserved')}catch(e){ok(false,'(a) legacy differs '+e.message.slice(0,200))}
  ok(r4.keys.some(k=>k==='pixelPigskin.idx')&&r4.keys.some(k=>/^pixelPigskin\.s\.L/.test(k)),'(a) key names unchanged (idx, s.<id>)');
  ok(p.errs.length===0,'(a) no page errors '+p.errs.join('|'));await p.context().close()}

 /* (b) corrupted main falls back to .bak */
 {const p=await mk();
  const r=await p.evaluate(async()=>{const pp=window.__pp;pp.lgNew(pp.lgMake('B','NFL'),2);const id=pp.S().id,K='pixelPigskin.s.'+id;
   const wait=ms=>new Promise(r=>setTimeout(r,ms));
   const first=localStorage.getItem(K);pp.S().credits+=5;await wait(1100);
   // trigger a second real write through the UI-free path: hide event
   Object.defineProperty(document,'visibilityState',{get:()=>'hidden',configurable:true});document.dispatchEvent(new Event('visibilitychange'));
   const main2=localStorage.getItem(K),bak=localStorage.getItem(K+'.bak');
   return{id,K,first,main2,bak,hasNext:localStorage.getItem(K+'.next')!==null}});
  ok(r.bak===r.first,'(b) after a second write .bak holds the previous good value');
  ok(!r.hasNext,'(b) .next staging key is cleaned up');
  const r2=await p.evaluate(({id,K})=>{localStorage.setItem(K,'{"name":"trunc');const d=window.__pp.loadSlot(id);
   const note=document.getElementById('saveNote');return{d,restoredMain:localStorage.getItem(K),note:note&&note.textContent,vis:note&&note.style.opacity}},r);
  ok(r2.d&&r2.d.sv===2&&JSON.stringify(strip(r2.d))===JSON.stringify(strip(JSON.parse(r.first))),'(b) corrupted main -> loaded from .bak (credits from previous good write)');
  ok(r2.restoredMain===r.first,'(b) main key was restored from backup');
  ok(r2.note==='RESTORED FROM BACKUP'&&r2.vis==='1','(b) "Restored from backup" notice shown: '+r2.note);
  const r3=await p.evaluate(({id,K})=>{localStorage.removeItem(K);return window.__pp.loadSlot(id)!==null},r);
  ok(r3,'(b) missing main also falls back to .bak');
  const r4=await p.evaluate(({id,K})=>{localStorage.setItem(K,'garbage');localStorage.setItem(K+'.bak','also garbage');return window.__pp.loadSlot(id)},r);
  ok(r4===null,'(b) both corrupt -> null, like before');
  // corrupt main must not overwrite a good bak
  const r5=await p.evaluate(async({id,K})=>{localStorage.setItem(K,'garbage');const good=JSON.stringify({id,name:'GOOD',season:1,sv:1});localStorage.setItem(K+'.bak',good);
   const pp=window.__pp;pp.lgNew(pp.lgMake('B2','NFL'),1);return{good,bak:localStorage.getItem(K+'.bak')}},r);
  ok(r5.bak===r5.good,'(b) a corrupt main is never copied over a good .bak');
  // corrupt index rebuilds from slots
  const r6=await p.evaluate(()=>{const n=window.__pp.rdIdx().length;localStorage.setItem('pixelPigskin.idx','{{oops');const m=window.__pp.rdIdx();return{n,m:m.length,names:m.map(e=>e.name)}});
  ok(r6.m>=1,'(b+) corrupt index is rebuilt from the slots ('+r6.m+' found)');
  ok(p.errs.length===0,'(b) no page errors '+p.errs.join('|'));await p.context().close()}

 /* (c) quota error: notice shows, game keeps running */
 {const p=await mk();
  await p.evaluate(()=>{const pp=window.__pp;pp.lgNew(pp.lgMake('Q','NFL'),4);pp.renderHub()});
  const before=await p.evaluate(()=>({credits:window.__pp.S().credits,week:window.__pp.S().week,main:localStorage.getItem('pixelPigskin.s.'+window.__pp.S().id)}));
  await p.evaluate(()=>{const orig=Storage.prototype.setItem;window.__setOrig=orig;Storage.prototype.setItem=function(k,v){if(/pixelPigskin\.s\./.test(k))throw new DOMException('quota','QuotaExceededError');return orig.call(this,k,v)}});
  await p.waitForFunction(()=>{const k='pixelPigskin.s.'+window.__pp.S().id,v=localStorage.getItem(k);return v&&JSON.parse(v).credits===window.__pp.S().credits},null,{timeout:15000});await p.waitForTimeout(1100);
  await p.click('#nav [data-shn=team]');await p.click('#coach [data-ug=rb]');/* v5.95: UPGRADES shows one at a time */await p.click('[data-up=rb]');await p.waitForFunction(()=>{const e=document.getElementById('saveNote');return e&&e.style.opacity==='1'},null,{timeout:15000}).catch(()=>{});
  const n=await p.evaluate(()=>{const e=document.getElementById('saveNote');const r=e&&e.getBoundingClientRect();return{t:e&&e.textContent,op:e&&e.style.opacity,pe:e&&getComputedStyle(e).pointerEvents,inApp:e&&e.parentNode.id}});
  ok(n.t==="COULDN'T SAVE"&&n.op==='1','(c) "Couldn\'t save" notice shown ('+JSON.stringify(n)+')');
  ok(n.pe==='none','(c) notice does not take clicks');
  const afterUp=await p.evaluate(()=>window.__pp.S().credits);ok(afterUp<before.credits,'(c) the upgrade still applied in memory (credits '+before.credits+' -> '+afterUp+')');
  // keep playing: sim a game through the UI
  await p.click('#nav [data-shn=game]');await p.click('[data-act=sim]');await p.waitForFunction(()=>document.getElementById('bPostGo')||window.__pp.S().week>=1,null,{timeout:15000}).catch(()=>{});
  const g=await p.evaluate(()=>{const b=document.getElementById('bPostGo');if(b)b.click();return window.__pp.S().week});
  ok(g===1,'(c) game keeps running: simmed week 1 (week='+g+')');
  const stor=await p.evaluate(()=>{const o=window.__setOrig;return localStorage.getItem('pixelPigskin.s.'+window.__pp.S().id)});
  ok(stor===before.main,'(c) the old stored value is untouched (no half-written data)');
  // storage recovers
  await p.evaluate(()=>{Storage.prototype.setItem=window.__setOrig});
  await p.evaluate(()=>{const b=document.querySelector('[data-up=ol]');b&&b.click()});await p.waitForFunction(()=>{const v=localStorage.getItem('pixelPigskin.s.'+window.__pp.S().id);return v&&JSON.parse(v).week===1},null,{timeout:8000}).catch(()=>{});
  const rec=await p.evaluate(()=>{const d=JSON.parse(localStorage.getItem('pixelPigskin.s.'+window.__pp.S().id));return d.week});
  ok(rec===1,'(c) saving works again once storage recovers (stored week='+rec+')');
  // private mode style: every storage call throws
  const p2=await b.newContext().then(c=>c.newPage());p2.errs=[];p2.on('pageerror',e=>p2.errs.push(e.message));
  await p2.addInitScript(()=>{const t=()=>{throw new DOMException('denied','SecurityError')};Storage.prototype.setItem=t;Storage.prototype.getItem=t;Storage.prototype.removeItem=t;});
  await p2.goto(URL);await p2.waitForFunction(()=>window.__pp,null,{timeout:15000});
  const pm=await p2.evaluate(()=>{const pp=window.__pp;pp.lgNew(pp.lgMake('PM','NFL'),1);pp.renderHub();pp.lgSimMine();return{w:pp.S().week,info:pp.saveInfo()}});
  ok(pm.w===1&&p2.errs.length===0,'(c) storage that throws on every call: still plays, no page errors '+JSON.stringify(pm.info));
  ok(p.errs.length===0,'(c) no page errors '+p.errs.join('|'));await p.context().close();await p2.context().close()}

 /* (d) hiding the page saves; plus debounce */
 {const p=await mk();
  await p.evaluate(()=>{window.__cnt={};const o=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(/^pixelPigskin\.s\.[^.]+$/.test(k)){window.__cnt[k]=(window.__cnt[k]||0)+1}return o.call(this,k,v)};const pp=window.__pp;pp.lgNew(pp.lgMake('D','NFL'),4);pp.renderHub()});
  const id=await p.evaluate(()=>window.__pp.S().id);
  // 6 quick upgrades (credits 3 only buys some) -> use direct credits so every click lands
  await p.evaluate(()=>{window.__pp.S().credits=60});
  await p.click('#nav [data-shn=team]');await p.evaluate(()=>{for(let i=0;i<6;i++){const a=document.querySelector('[data-up=rb]');a&&a.click();const b=document.querySelector('[data-up=ol]');b&&b.click()}});   /* v4.80 (#182): one tick, no fixed wait */
  let c1=await p.evaluate(()=>Object.values(window.__cnt).reduce((a,b)=>a+b,0));
  const stored1=await p.evaluate(id=>JSON.parse(localStorage.getItem('pixelPigskin.s.'+id)).credits,id);
  const mem1=await p.evaluate(()=>window.__pp.S().credits);
  ok(c1<=2,'(d) debounce: '+c1+' real writes for ~12 rapid saves right after creation (leading write, rest merged)');
  ok(stored1>mem1,'(d) merged edits are pending, not yet stored (stored credits '+stored1+', in memory '+mem1+')');
  await p.waitForFunction(m=>{const v=localStorage.getItem('pixelPigskin.s.'+window.__pp.S().id);return v&&JSON.parse(v).credits===m},mem1,{timeout:8000}).catch(()=>{});
  const stored2=await p.evaluate(id=>JSON.parse(localStorage.getItem('pixelPigskin.s.'+id)).credits,id);
  ok(stored2===mem1,'(d) trailing write lands about 1 second later (stored '+stored2+')');
  // now pending edit + hide: two quick clicks, the first writes at once, the second is merged and waits
  await p.waitForTimeout(1100);await p.click('#nav [data-shn=game]');await p.evaluate(()=>window.__pp.hsSetTab('lg'));await p.waitForTimeout(1100);await p.evaluate(()=>{document.querySelector('[data-q="60"]').click();document.querySelector('[data-q="150"]').click()});   /* v4.80 (#182): the debounce window is clear, then both edits in one tick */
  const q=()=>p.evaluate(id=>JSON.parse(localStorage.getItem('pixelPigskin.s.'+id)).qLen,id);
  const memQ=await p.evaluate(()=>window.__pp.S().qLen),pre=await q();
  await p.evaluate(()=>{Object.defineProperty(document,'visibilityState',{get:()=>'hidden',configurable:true});document.dispatchEvent(new Event('visibilitychange'))});
  const post=await q();
  ok(memQ===150&&pre===60,'(d) before hiding the second edit is only pending (stored qLen '+pre+', memory '+memQ+')');
  ok(post===150,'(d) visibilitychange(hidden) saved the pending change at once (stored '+pre+' -> '+post+')');
  // pagehide
  await p.evaluate(()=>{window.__pp.S().credits=777;window.dispatchEvent(new Event('pagehide'))});
  const ph=await p.evaluate(id=>JSON.parse(localStorage.getItem('pixelPigskin.s.'+id)).credits,id);
  ok(ph===777,'(d) pagehide saves too (stored '+ph+')');
  // visible again must not write
  const cA=await p.evaluate(()=>Object.values(window.__cnt).reduce((a,b)=>a+b,0));
  await p.evaluate(()=>{Object.defineProperty(document,'visibilityState',{get:()=>'visible',configurable:true});document.dispatchEvent(new Event('visibilitychange'))});
  const cB=await p.evaluate(()=>Object.values(window.__cnt).reduce((a,b)=>a+b,0));
  ok(cA===cB,'(d) becoming visible does not trigger a write');
  // end of game / league creation save immediately (leading edge)
  const lc=await p.evaluate(()=>{const pp=window.__pp;const before=Object.keys(localStorage).length;pp.lgNew(pp.lgMake('E','COL'),3);const id=pp.S().id;return{has:localStorage.getItem('pixelPigskin.s.'+id)!==null,idx:pp.rdIdx().some(e=>e.id===id)}});
  ok(lc.has&&lc.idx,'(d) creating a league writes the slot and index immediately');
  ok(p.errs.length===0,'(d) no page errors '+p.errs.join('|'));await p.context().close()}

 /* persist + saveInfo + sizes */
 {const p=await mk();await p.waitForTimeout(300);
  const lg=p.logs.filter(t=>/persist/.test(t));
  ok(lg.length>=1,'(e) navigator.storage.persist() result logged to console: '+JSON.stringify(lg));
  const sizes=await p.evaluate(()=>{const pp=window.__pp,out={};
   const meas=(label)=>{const i=pp.saveInfo();out[label]=Object.values(i.bytesPerSlot)[0]};
   pp.lgNew(pp.lgMake('NFL SIZE','NFL'),0);meas('NFL fresh');
   let g=0;for(let s=0;s<3;s++){while(!pp.S().over&&g++<60)pp.lgSimMine();const b=document.getElementById('bPostGo');b&&b.click();const nx=document.getElementById('bNext');nx&&nx.click();g=0}
   window.dispatchEvent(new Event('pagehide'));meas('NFL after 3 seasons');
   const idN=pp.S().id;
   pp.lgNew(pp.lgMake('COL SIZE','COL'),0);const idC=pp.S().id;
   const iF=pp.saveInfo();out['COL fresh']=iF.bytesPerSlot[idC];
   g=0;for(let s=0;s<3;s++){while(!pp.S().over&&g++<60)pp.lgSimMine();const b=document.getElementById('bPostGo');b&&b.click();const nx=document.getElementById('bNext');nx&&nx.click();g=0}
   window.dispatchEvent(new Event('pagehide'));const i2=pp.saveInfo();out['COL after 3 seasons']=i2.bytesPerSlot[idC];
   const tot=Object.keys(localStorage).reduce((a,k)=>a+k.length+localStorage.getItem(k).length,0);
   return{out,info:i2,totalChars:tot,keys:Object.keys(localStorage).filter(k=>/pixelPigskin\.s\./.test(k)).sort()}});
  console.log(JSON.stringify(sizes,null,1));
  ok(sizes.info.version===2&&sizes.info.slotCount===2&&'persisted' in sizes.info,'(e) saveInfo() shape ok');
  ok(!sizes.keys.some(k=>/\.next$/.test(k)),'(e) no leftover .next keys');
  ok(p.errs.length===0,'(e) no page errors '+p.errs.join('|'));await p.context().close()}
 await b.close();console.log(fails?('FAILED '+fails):'ALL PASS');process.exit(fails?1:0)})();
