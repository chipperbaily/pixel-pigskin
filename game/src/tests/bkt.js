const {chromium}=require('playwright');
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const ctx=await b.newContext({viewport:{width:1100,height:640},permissions:['clipboard-read','clipboard-write'],acceptDownloads:true});
 await ctx.addInitScript(()=>{window.__SVUOFF=true});   /* v3.61: the automatic save update would change slots under the test */
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file:///home/claude/pp/index.html');await p.waitForTimeout(300);
 const E=(f,a)=>p.evaluate(f,a);
 // helper in page: dump all localStorage, normalized slot read
 await E(()=>{window.dump=()=>{const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);o[k]=localStorage.getItem(k)}return JSON.stringify(Object.keys(o).sort().map(k=>[k,o[k]]))};
  window.slot=id=>{const pp=window.__pp;const d=pp.loadSlot(id);return d};
  window.norm=d=>{const c=JSON.parse(JSON.stringify(d));c.id='X';if(c.lg)c.lg.name='N';return JSON.stringify(c)}});
 // ---- A. NFL fresh round trip
 const A=await E(async()=>{const pp=window.__pp;pp.lgNew(pp.lgMake('NFLRT','NFL'),3);const id=pp.S().id;pp.renderHub();
  const orig=window.norm(window.slot(id));const code=await pp.exportCode(id),raw=await pp.exportCode(id,{raw:true});
  pp.delSlot(id);const r=await pp.importCode(code);const back=window.norm(window.slot(r.ids[0]));
  return{ok:r.ok,same:orig===back,gz:code.length,raw:raw.length,json:orig.length,name:r.names[0],head:code.slice(0,12),ix:pp.rdIdx().map(e=>e.name)}});
 ok(A.ok&&A.same,'NFL league round trip deep-equal ('+A.name+')');
 ok(/^PPSAVE1:g:[a-z0-9]+:[A-Za-z0-9_-]+$/.test(A.head+'x')||A.head.startsWith('PPSAVE1:g:'),'code starts PPSAVE1:g: '+A.head);
 // ---- B. college league after 2 seasons
 await p.evaluate(()=>{const pp=window.__pp;pp.lgNew(pp.lgMake('COLRT','COL'),5)});
 for(let s=0;s<2;s++){await p.evaluate(()=>{const pp=window.__pp;let g=0;while(!pp.S().over&&g++<40)pp.lgSimMine();const d=document;const nb=d.getElementById('bPostGo');nb&&nb.click();const nx=d.getElementById('bNext');nx&&nx.click()})}
 const B=await E(async()=>{const pp=window.__pp;const id=pp.S().id;const season=pp.S().season;window.slot(pp.S().id);
  const orig=window.norm(window.slot(id));const code=await pp.exportCode(id),raw=await pp.exportCode(id,{raw:true});
  pp.delSlot(id);const r=await pp.importCode(code);const back=window.norm(window.slot(r.ids[0]));
  return{ok:r.ok,same:orig===back,season,gz:code.length,raw:raw.length,json:orig.length,id:r.ids[0]}});
 ok(B.ok&&B.same&&B.season===3,'college league after 2 seasons round trip deep-equal (now season '+B.season+')');
 // ---- C. version-0 save
 const C=await E(async()=>{const pp=window.__pp;pp.lgNew(pp.lgMake('V0','NFL'),2);const id=pp.S().id;window.slot(pp.S().id);
  const key='pixelPigskin.s.'+id,o=JSON.parse(localStorage.getItem(key));delete o.sv;localStorage.setItem(key,JSON.stringify(o));
  const code=await pp.exportCode(id);const dec=await pp.decodeCode(code);pp.delSlot(id);const r=await pp.importCode(code);const d=window.slot(r.ids[0]);
  const a=JSON.parse(JSON.stringify(o));a.id='X';a.sv=2;const n=JSON.parse(JSON.stringify(d));n.id='X';for(const z of [a,n]){delete z.plays;delete z.libv;delete z.fav}   /* v4.76: favorites come from the phone's playbook too (like plays), not from the league */   /* v2.53: the plays are the one playbook now, not the league's own */
  return{v0:o.sv===undefined,decSv:dec.items[0].obj.sv,newSv:d.sv,same:JSON.stringify(a)===JSON.stringify(n),diff:Object.keys(Object.assign({},a,n)).filter(k=>JSON.stringify(a[k])!==JSON.stringify(n[k])).join(',')}});
 ok(C.v0&&C.decSv===2&&C.newSv===2&&C.same,'version-0 save exports and imports upgraded to sv 2 with no field lost'+(C.same?'':' (differs: '+C.diff+')'));
 // ---- D. rejects don't touch storage
 const D=await E(async()=>{const pp=window.__pp;const ids=pp.rdIdx();const id=ids[0].id;const code=await pp.exportCode(id);
  const before=window.dump();const out={};
  const tr=code.slice(0,Math.floor(code.length*.6)),wp='PPSAVEX'+code.slice(7),pre2='PPSAVE2:'+code.slice(8);
  const mid=Math.floor(code.length/2),ed=code.slice(0,mid)+(code[mid]==='A'?'B':'A')+code.slice(mid+1);
  const inc='PPSAVE1:g:abc',junk='hello world',empty='';
  const res={};for(const[k,v]of Object.entries({tr,wp,pre2,ed,inc,junk,empty,json:'{"a":1}'})){const r=await pp.importCode(v);res[k]=[r.ok,r.msg||'']}
  return{res,same:before===window.dump()}});
 for(const k of Object.keys(D.res))ok(D.res[k][0]===false&&D.res[k][1].length>10,'rejected '+k+': '+D.res[k][1].slice(0,70));
 ok(D.same,'rejected imports left every localStorage key untouched');
 // ---- E. same code twice
 const Ee=await E(async()=>{const pp=window.__pp;const id=pp.rdIdx()[0].id;const code=await pp.exportCode(id);const n0=pp.rdIdx().length;
  const orig=window.norm(window.slot(id));const r1=await pp.importCode(code),r2=await pp.importCode(code);
  const n1=pp.rdIdx().length;return{n0,n1,ids:[id,r1.ids[0],r2.ids[0]],names:[pp.rdIdx().find(e=>e.id===id).name,r1.names[0],r2.names[0]],orig:window.norm(window.slot(id))===orig,
   eq:window.norm(window.slot(r1.ids[0]))===orig&&window.norm(window.slot(r2.ids[0]))===orig}});
 ok(Ee.n1===Ee.n0+2&&new Set(Ee.ids).size===3,'importing the same code twice made two new separate slots');
 ok(Ee.names[1]===Ee.names[0]+' (2)'&&Ee.names[2]===Ee.names[0]+' (3)','duplicate names get (2), (3): '+Ee.names.join(' | '));
 ok(Ee.orig&&Ee.eq,'original unchanged, copies deep-equal');
 // ---- F. back up all round trip
 const F=await E(async()=>{const pp=window.__pp;window.slot(pp.S().id);const ix=pp.rdIdx();const before=ix.map(e=>window.norm(window.slot(e.id))).sort();const names=ix.map(e=>e.name).sort();
  const code=await pp.exportCode('all'),rawc=await pp.exportCode('all',{raw:true});ix.forEach(e=>pp.delSlot(e.id));const left=pp.rdIdx().length;
  const r=await pp.importCode(code);const after=pp.rdIdx().map(e=>window.norm(window.slot(e.id))).sort();
  return{n:ix.length,left,imp:r.ids.length,same:JSON.stringify(before)===JSON.stringify(after),names:JSON.stringify(names)===JSON.stringify(pp.rdIdx().map(e=>e.name).sort()),gz:code.length,raw:rawc.length}});
 ok(F.n>=5&&F.left===0&&F.imp===F.n&&F.same&&F.names,'BACK UP ALL round trips all '+F.n+' slots (names kept)');
 // ---- G. lengths
 console.log('LENGTHS (characters): NFL fresh gzip',A.gz,'raw',A.raw,'| college after 2 seasons gzip',B.gz,'raw',B.raw,'| all '+F.n+' leagues gzip',F.gz,'raw',F.raw);
 console.log('JSON sizes: NFL',A.json,'college',B.json);
 // ---- H. UI
 await p.evaluate(()=>{window.__pp.openMenu();window.__pp.HOME.tab='lg';window.__pp.renderHome()});await p.waitForTimeout(200);
 await p.screenshot({path:'bk_list.png'});
 const nEx=await p.locator('[data-bk=export]').count();ok(nEx===0&&(await p.locator('[data-play]').count())===(await E(()=>window.__pp.rdIdx().length)),'v2.53: MY LEAGUES has a card per league and no EXPORT button ('+nEx+')');
 await p.click('[data-hm=bks]');ok(await p.locator('#cg [data-bk=import]').count()===1&&await p.locator('#cg [data-bk=allfile]').count()===1,'OPEN A BACKUP FILE and SAVE ALL TO A FILE present (v3.61: in SAVES AND CODES)');await p.click('#cg [data-cg=close]');
 await E(()=>localStorage.setItem('pp_dev','1'));   /* v3.61: the code export and the paste box are owner tools now */
 await E(()=>{const pp=window.__pp;pp.hmPlay(pp.rdIdx()[0].id);pp.HS.set='lg';pp.HS.home=false;pp.openSet();document.querySelector('#gset [data-stp="s:lg"]').click()});await p.waitForTimeout(80);await p.locator('#gset [data-bk=hubexp]').click();await p.waitForSelector('#bkst:has-text("CODE READY")');await p.screenshot({path:'bk_export.png'});
 ok(await p.locator('[data-bk=share]').count()===(await E(()=>navigator.share?1:0)),'SHARE shown only when navigator.share exists');
 await p.click('[data-bk=copy]');await p.waitForTimeout(200);
 const clip=await E(()=>navigator.clipboard.readText());ok(/^PPSAVE1:g:/.test(clip),'COPY CODE puts the code on the clipboard');ok(await p.locator('#bk [data-bk=copy]').textContent()==='COPIED','COPIED confirmation shown');
 const exp1=await E(()=>Math.max(...window.__pp.rdIdx().map(e=>+e.exp||0)));ok(exp1>0,'export time stored in the index entry');
 // clipboard blocked fallback
 await E(()=>{Object.defineProperty(navigator,'clipboard',{value:{writeText:()=>Promise.reject(new Error('blocked'))},configurable:true})});
 await p.click('[data-bk=copy]');await p.waitForTimeout(250);
 const fb=await E(()=>{const t=document.getElementById('bkbox');return{vis:t.style.display,sel:t.selectionEnd-t.selectionStart,len:t.value.length,ro:t.readOnly}});
 ok(fb.vis==='block'&&fb.ro&&fb.sel===fb.len&&fb.len>100,'clipboard blocked: code shown selected in a read-only box');
 const [dl]=await Promise.all([p.waitForEvent('download'),p.click('[data-bk=file]')]);
 const fn=dl.suggestedFilename();const txt=require('fs').readFileSync(await dl.path(),'utf8');ok(/^pixel-pigskin-.+\.txt$/.test(fn)&&txt.startsWith('PPSAVE1:'),'SAVE FILE downloads '+fn);
 await p.click('[data-bk=close]');
 // import via paste + preview
 await E(()=>{window.__pp.rdIdx().forEach(e=>window.__pp.delSlot(e.id));window.__pp.renderHome()});
 await E(async()=>{const pp=window.__pp;pp.lgNew(pp.lgMake('UIRT','NFL'),4);window.__code=await pp.exportCode(pp.S().id);pp.delSlot(pp.S().id);pp.renderHome()});
 await E(()=>{const c=document.getElementById('cg');if(c)c.classList.remove('on');window.__pp.hmOpen('lg')});await p.click('[data-hm=bks]');/* v4.76 (#170): FILE BACKUPS is open, no fold to tap */await p.click('#cg [data-bk=import]');await p.fill('#bkin',await E(()=>window.__code));await p.waitForFunction(()=>/FOUND/i.test(document.getElementById("bkprev").textContent));
 const prev=await p.locator('#bkprev').textContent();ok(/UIRT/i.test(prev)&&/SEASON 1/i.test(prev),'preview line: '+prev);await p.screenshot({path:'bk_import.png'});
 await p.click('#bkgo');await p.waitForTimeout(300);
 ok((await E(()=>window.__pp.rdIdx().map(e=>e.name))).join()==='UIRT','IMPORT button adds the league');
 // truncated in the UI
 await E(()=>{const c=document.getElementById('cg');if(c)c.classList.remove('on');window.__pp.hmOpen('lg')});await p.click('[data-hm=bks]');/* v4.76 (#170): FILE BACKUPS is open, no fold to tap */await p.click('#cg [data-bk=import]');await p.fill('#bkin',(await E(()=>window.__code)).slice(0,500));await p.waitForFunction(()=>document.getElementById('bkprev').textContent.length>5&&!/CHECKING/.test(document.getElementById('bkprev').textContent));
 ok(/CUT OFF|DAMAGED|INCOMPLETE/i.test(await p.locator('#bkprev').textContent())&&await p.locator('#bkgo').isDisabled(),'truncated code: clear message, IMPORT disabled');
 // file picker
 await E(()=>{document.getElementById('bkin').value=''});
 require('fs').writeFileSync('/tmp/code.txt','my backup:\n'+await E(()=>window.__code)+'\nthanks');
 await p.setInputFiles('#bkfile','/tmp/code.txt');await p.waitForFunction(()=>/FOUND/i.test(document.getElementById("bkprev").textContent));ok(true,'CHOOSE FILE reads a code (even with text around it)');
 await p.click('[data-bk=close]');
 // ---- I. hub question (v3.61): after the first game, once, only for a league that is not safe online (the old 5-game backup reminder is gone)
 const N=await E(async()=>{const pp=window.__pp;pp.rdIdx().forEach(e=>pp.delSlot(e.id));pp.lgNew(pp.lgMake('NAG','NFL'),1);pp.renderHub();const a0=!!document.getElementById('bknag');
  pp.lgSimMine();pp.renderHub();const a1=!!document.getElementById('bknag');document.querySelector('#bknag [data-bk=nodis]').click();pp.lgSimMine();pp.renderHub();const q2=document.getElementById('bknag'),a2=!!q2&&!/Your season is only/.test(q2.textContent)/* the one reminder after two games is fr.js keep() */;return{a0,a1,a2}});
 ok(!N.a0&&N.a1&&!N.a2,'the hub asks once after the first game; NOT NOW ends it '+JSON.stringify(N));
 // existing keys unchanged
 const keys=await E(()=>Object.keys(localStorage).map(k=>k.replace(/L[a-z0-9]+/,'<id>')).filter((v,i,a)=>a.indexOf(v)===i).sort());console.log('keys:',keys.join(' '));
 ok(keys.every(k=>/^pixelPigskin\.(idx|playbook|s\.<id>(\.bak)?|safeask|style|usg|fg|tut|lastv|pres|lvseen|keep3|tutOld)$/.test(k)||k==='pp_dev'),'only the existing storage keys are used (v3.61: + safeask, pp_dev set by this test)');
 ok(errs.length===0,'no page errors '+errs.join('|'));
 await b.close();console.log(fails?'FAILED '+fails:'ALL PASS');process.exit(fails?1:0)})();
