/* v3.61 (Dec 11, 2026) LEFTOVER BUTTONS: automatic save updates, SAVES AND CODES, file backups only, code names, SEND only, owner tools behind the developer switch.
   usage: NODE_PATH=/tmp/nm/node_modules NODE_OPTIONS="--require /home/claude/t/pbpoff.js" node v361.js */
const {chromium}=require('playwright');const fs=require('fs');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const FILE='file:///home/claude/pp/index.html';
(async()=>{
 ok(/APP_VERSION="(?:[4-9]\.\d\d|3\.(?:6[1-9]|[7-9]\d))"/.test(fs.readFileSync('/home/claude/pp/index.html','utf8')),'0: version 3.61 or newer');
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const page=async(W,H,ctx)=>{const c=ctx||await b.newContext({viewport:{width:W,height:H},hasTouch:true,isMobile:true,deviceScaleFactor:1});
  await c.addInitScript(()=>{try{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','coach')}catch(e){}});
  const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));await p.goto(FILE);await p.waitForFunction(()=>window.__pp);return{c,p,errs}};
 const league=p=>p.evaluate(async()=>{const pp=window.__pp;pp.openMenu();pp.HOME.tab='new';pp.renderHome();await new Promise(r=>setTimeout(r,300));[...document.querySelectorAll('#app button')].find(x=>x.textContent.trim()==='START LEAGUE').click();await new Promise(r=>setTimeout(r,2500))});
 /* 1 none of the leftover buttons on the normal screens */
 {const {c,p,errs}=await page(844,390);await league(p);
  const r=await p.evaluate(async()=>{const pp=window.__pp,W=t=>new Promise(r=>setTimeout(r,t)),txt=[];const grab=()=>txt.push(document.body.innerText);
   for(const t of ['game','disp','dev','lg']){pp.hsSetTab(t);await W(150);grab()}
   pp.openMenu();pp.HOME.tab='lg';pp.renderHome();await W(150);document.querySelector('[data-hm="bks"]').click();await W(200);grab();const sc=document.getElementById('cg').innerText;
   document.querySelector('#cg [data-bk="import"]').click();await W(200);grab();const imp={box:!document.getElementById('bkin')||document.getElementById('bkin').hidden,file:!!document.getElementById('bkfile')};
   try{document.querySelector('#bk [data-bk="close"]').click();document.querySelector('#cg [data-cg="close"]').click()}catch(e){}
   pp.glOpen();await W(150);for(const t of ['season','players','history','games']){pp.glSetTab(t);pp.glRender();await W(50);grab()}
   try{document.querySelector('#gl [data-gl="back"]').click()}catch(e){}
   const rp=(()=>{pp.openSet&&pp.openSet();return''})();
   return{all:txt.join('\n'),sc,imp}});
  const bad=['UPDATE SAVES','UPLOAD NOW','COPY CODE','COPY STATS','SAVE PLAY DATA','SAVE MAINTENANCE','BACK UP (CODE OR FILE)','RESTORE FROM CODE'].filter(w=>r.all.toUpperCase().includes(w));
  ok(!bad.length,'1: no leftover buttons on settings, saves and codes, file backups or stats '+JSON.stringify(bad));
  ok(/SAVES AND CODES/.test(r.sc)&&/OPEN A LEAGUE FROM A CODE|League codes work/.test(r.sc)&&/FILE BACKUPS/.test(r.sc)&&/Only on this device/.test(r.sc),'2: SAVES AND CODES: status per league, the code box (or its note off the game\'s address), folded FILE BACKUPS');
  ok(r.imp.box&&r.imp.file,'3: OPEN A BACKUP FILE has the file chooser and no paste box (developer switch off)');
  ok(/SAVE TO A FILE/.test(r.all)&&/SAVES AND CODES/.test(r.all),'4: league settings say SAVE TO A FILE; SETTINGS > DEVICE opens SAVES AND CODES');
  ok(!errs.length,'5: no page errors '+errs.slice(0,1));await c.close()}
 /* 2 an old save is brought up to date quietly on the first start of the new version, and still plays */
 {const c=await b.newContext({viewport:{width:844,height:390}});const {p}=await page(844,390,c);await league(p);
  await p.evaluate(()=>{const pp=window.__pp,id=pp.S().id;pp.saveNow();const k='pixelPigskin.slot.'+id;let key=null;for(let i=0;i<localStorage.length;i++){const q=localStorage.key(i);if(q&&q.indexOf(id)>=0&&!/\.bak|\.next/.test(q)&&!/^pixelPigskin\.(g|bx|statsq)/.test(q))key=q}
   const d=JSON.parse(localStorage.getItem(key));d.plays=[{name:'OLD',r:[]}];d.libv=1;d.sv=1;localStorage.setItem(key,JSON.stringify(d));localStorage.removeItem('pixelPigskin.svv');window.__k=key;localStorage.setItem('__k',key)});
  const p2=await c.newPage();await p2.goto(FILE);await p2.waitForFunction(()=>window.__pp);await sleep(5500);
  const r=await p2.evaluate(()=>{const k=localStorage.getItem('__k'),d=JSON.parse(localStorage.getItem(k));const pp=window.__pp;let plays=false;try{const id=pp.rdIdx()[0].id;pp.hmPlay(id);plays=!!pp.S()&&pp.S().id===id}catch(e){}
   return{pl:'plays' in d,libv:'libv' in d,sv:d.sv,svv:localStorage.getItem('pixelPigskin.svv'),log:localStorage.getItem('pixelPigskin.svlog'),plays,rep:(window.__pp.buildReport?window.__pp.buildReport(''):'').split('\n').find(l=>/SAVES UPDATED/.test(l))||''}});
  ok(!r.pl&&!r.libv&&r.sv>1&&/^(3\.[6-9]|[4-9]\.)/.test(r.svv||'')&&r.plays,'6: an old save was brought up to date by itself and still opens '+JSON.stringify({sv:r.sv,svv:r.svv}));
  ok(/SAVES UPDATED: ?1 UPDATED, 0 COULD NOT BE READ/.test(r.rep),'7: SEND REPORT has the line "'+r.rep+'"');await c.close()}
 /* 3 an old PPSAVE1 file opens through OPEN A BACKUP FILE; an old code pasted in the developer box still imports */
 {const {c,p}=await page(844,390);await league(p);
  const code=await p.evaluate(async()=>await window.__pp.exportCode(window.__pp.S().id));fs.writeFileSync('/tmp/old-backup.txt',code);
  await p.evaluate(async()=>{const pp=window.__pp;pp.openMenu();pp.HOME.tab='lg';pp.renderHome();await new Promise(r=>setTimeout(r,150));document.querySelector('[data-hm="bks"]').click();await new Promise(r=>setTimeout(r,150));document.querySelector('#cg [data-bk="import"]').click()});
  await p.setInputFiles('#bkfile','/tmp/old-backup.txt');await sleep(1500);
  const n0=await p.evaluate(()=>window.__pp.rdIdx().length);await p.evaluate(()=>document.getElementById('bkgo').click());await sleep(300);await p.evaluate(()=>{const g=document.getElementById('bkgo');if(g&&!g.disabled&&/SECOND/.test(g.textContent))g.click()});await sleep(300);
  const n1=await p.evaluate(()=>window.__pp.rdIdx().length);ok(n1===n0+1,'8: an old backup file opens through OPEN A BACKUP FILE ('+n0+' -> '+n1+' leagues)');
  const d=await p.evaluate(async code=>{const pp=window.__pp,W=t=>new Promise(r=>setTimeout(r,t));localStorage.setItem('pp_dev','1');try{document.querySelector('#bk [data-bk="close"]').click()}catch(e){}
   document.querySelector('[data-bk="import"]')||(pp.openMenu(),pp.HOME.tab='lg',pp.renderHome(),await W(100),document.querySelector('[data-hm="bks"]').click(),await W(150));document.querySelector('#cg [data-bk="import"]').click();await W(200);
   const ta=document.getElementById('bkin');const vis=!ta.hidden;ta.value=code;ta.dispatchEvent(new Event('input',{bubbles:true}));await W(1200);const n0=pp.rdIdx().length;document.getElementById('bkgo').click();await W(200);const g=document.getElementById('bkgo');if(g&&!g.disabled)g.click();await W(300);return{vis,n0,n1:pp.rdIdx().length}},code);
  ok(d.vis&&d.n1===d.n0+1,'9: with the developer switch the paste box is there and an old code still imports');await c.close()}
 /* 4 the hub banner: only for a league that is not safe, only once */
 {const {c,p}=await page(844,390);await league(p);
  const r=await p.evaluate(async()=>{const pp=window.__pp,W=t=>new Promise(r=>setTimeout(r,t));pp.renderHub();const a0=!!document.getElementById('bknag');
   pp.lgSimMine();pp.renderHub();await W(100);const e=document.getElementById('bknag'),t=e?e.innerText:'';if(e)e.querySelector('[data-bk="nodis"]').click();
   pp.lgSimMine();pp.renderHub();await W(100);const e2=document.getElementById('bknag'),again=!!e2&&!/Your season is only on this device/.test(e2.innerText);   /* v5.86 (#515): from the third week one more line, once (v586.js) */
   const id=pp.S().id;localStorage.removeItem('pixelPigskin.safeask');pp.cgPut(id,'ABCD-EFGH-JKMN-PQRS',Date.now());pp.lgSimMine();pp.renderHub();await W(100);const safe=!!document.getElementById('bknag');
   return{a0,t,again,safe}});
  ok(!r.a0&&/only on this device/i.test(r.t)&&!r.again,'10: after the first game the hub asks once ("'+r.t.replace(/\n/g,' ')+'"), NOT NOW ends it');
  ok(!r.safe,'11: a league with a cloud copy is never asked');await c.close()}
 /* 5 SEND REPORT: only SEND; COPY / SHARE after a failed send */
 {const {c,p}=await page(844,390);
  const r0=await p.evaluate(()=>{window.__pp.rpOpen?window.__pp.rpOpen():document.querySelector('[data-rp="open"]')&&document.querySelector('[data-rp="open"]').click();const v=s=>{const e=document.querySelector(s);return!!e&&!e.hidden&&e.getBoundingClientRect().width>0};return{send:v('#rp [data-rp="send"]'),copy:v('#rp [data-rp="copy"]'),txt:(document.querySelector('#rp [data-rp="send"]')||{}).textContent}});
  await c.setOffline(true);
  const r1=await p.evaluate(async()=>{document.querySelector('#rp [data-rp="send"]').click();await new Promise(r=>setTimeout(r,400));const v=s=>{const e=document.querySelector(s);return!!e&&!e.hidden&&e.getBoundingClientRect().width>0};return{copy:v('#rp [data-rp="copy"]'),m:document.getElementById('rpm').textContent}});
  ok(r0.send&&!r0.copy&&r0.txt==='SEND','12: SEND REPORT shows SEND only');
  ok(r1.copy&&/Couldn't send/i.test(r1.m),'13: offline, a failed send shows COPY ("'+r1.m+'")');await c.close()}
 await b.close();console.log(fails?'FAILED '+fails+' of '+n:'ALL '+n+' CHECKS PASSED');process.exit(fails?1:0)})().catch(e=>{console.log('CRASH',e&&e.stack||e);process.exit(1)});
