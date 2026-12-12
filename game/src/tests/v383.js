/* v3.83 (Dec 11, 2026) THE NEW-VERSION BAR: checked every 20 minutes, shown on every menu screen once known, never in a game; x hides it until a newer one;
   "Updated to V..." and What's new after an update. usage: NODE_PATH=/tmp/nm/node_modules node v383.js */
const {chromium}=require('playwright');const fs=require('fs');const PPV=require('./ver.js');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
(async()=>{
 const src=fs.readFileSync('/home/claude/pp/index.html','utf8');ok(PPV.ver('3.83').test(src)&&PPV.sw('153').test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'0: version 3.83, sw.js pp-v153');
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const page=async(init)=>{const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
  await c.addInitScript(`window.__nvOn=true;window.__nvCalls=0;window.__nvV='9.99';window.__nvFetch=async()=>{window.__nvCalls++;return window.__nvV};window.__nvReloads=0;window.__nvReload=()=>{window.__nvReloads++};localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','coach');`+(init||''));
  const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));await p.goto('file:///home/claude/pp/index.html');await p.waitForFunction(()=>window.__pp);return{p,c,errs}};
 {const{p,c,errs}=await page();
  const r=await p.evaluate(async()=>{const pp=window.__pp,w=ms=>new Promise(r=>setTimeout(r,ms)),o={};
   o.before=window.__nvCalls;await pp.nvCheck();o.first=window.__nvCalls;o.latest=pp.NV.latest;
   await pp.nvCheck();o.gap=window.__nvCalls;   /* within 20 minutes: no second fetch */
   pp.NV.last=Date.now()-20*60*1000-1;await pp.nvCheck();o.after20=window.__nvCalls;
   const bar=()=>!!document.getElementById('nvbar');
   pp.show('menu');pp.hmTab('lg');o.home=bar();o.txt=(document.getElementById('nvbar')||{}).textContent||'';
   pp.lgNew(pp.lgMake('NV','NFL'),5);await w(150);pp.show('hub');pp.renderHub();o.hub=bar();
   pp.HS.home=false;pp.HS.set='disp';pp.openSet();o.set=bar();
   pp.lgOpenStand();o.stand=bar();
   pp.cgOpen('list');o.cg=bar();pp.cgClose();
   pp.startGame();let g=0;while(pp.G().mode!=='presnap'&&g++<4000)pp.update(.2);pp.nvBar();o.game=bar();
   pp.openCalls();pp.nvBar();o.calls=bar();pp.closeCalls();
   o.busyCall=window.__nvCalls;pp.NV.last=0;await pp.nvCheck();o.inGameFetch=window.__nvCalls>o.busyCall;   /* a direct check still fetches; the 60 s timer skips game screens */
   pp.G().mode='over';pp.show('hub');pp.renderHub();o.backHub=bar();
   /* x hides until a newer version */
   document.querySelector('#nvbar [data-nv="x"]').click();o.hidden=!bar()&&localStorage.getItem('pixelPigskin.nvx')==='9.99';
   pp.show('menu');pp.hmTab('lg');o.hiddenHome=!bar();
   window.__nvV='9.100';pp.NV.last=0;await pp.nvCheck();pp.show('menu');pp.hmTab('lg');o.newer=bar();
   document.querySelector('#nvbar [data-nv="go"]').click();document.querySelector('#nvbar [data-nv="go"]').click();o.reloads=window.__nvReloads;
   /* same version: no bar */
   window.__nvV=document.querySelector('#mver')?document.querySelector('#mver').textContent.replace(/^V/,''):'';pp.NV.last=0;await pp.nvCheck();pp.show('menu');pp.hmTab('lg');o.same=!bar();
   return o});
  ok(r.before===0&&r.first===1&&r.latest==='9.99'&&r.gap===1&&r.after20===2,'1: checks, then not again within 20 minutes, then again after 20 ('+[r.first,r.gap,r.after20].join(',')+')');
  ok(r.home&&/NEW VERSION V9\.99 · TAP TO UPDATE/.test(r.txt),'2: HOME shows "NEW VERSION V9.99 · TAP TO UPDATE"');
  ok(r.hub&&r.set&&r.stand&&r.cg,'3: once known, the bar shows on the hub, SETTINGS, the standings and SAVES AND CODES right away');
  ok(!r.game&&!r.calls&&r.backHub,'4: never in a game or the call sheet; back on the hub it shows again');
  ok(r.hidden&&r.hiddenHome&&r.newer,'5: x hides it until a newer version (stored), and a newer one shows again');
  ok(r.reloads===1,'6: tapping it saves and reloads once ('+r.reloads+')');
  ok(r.same,'7: the same version shows no bar');
  ok(!errs.length,'8: no page errors '+errs.slice(0,2));await c.close()}
 /* the 60 s timer: no checks in a game */
 {const src2=fs.readFileSync('/home/claude/pp/vr.js','utf8');ok(/setInterval\(\(\)=>\{if\(!nvBusyScreen\(\)\)nvCheck\(\)\},60000\)/.test(src2)&&/NV_GAP=20\*60\*1000/.test(src2),'9: a 60 s timer runs the 20-minute check only off the game screens')}
 /* after an update */
 {const{p,c,errs}=await page(`localStorage.setItem('pixelPigskin.lastv','3.79');`);
  const r=await p.evaluate(async()=>{const pp=window.__pp,o={};pp.show('menu');pp.hmTab('lg');const u=document.getElementById('nvupd');o.note=u?u.textContent:'';o.seen=localStorage.getItem('pixelPigskin.lastv');
   if(u)u.querySelector('[data-nv="new"]').click();const w=document.getElementById('nvnew');o.wn=w?w.textContent:'';o.list=pp.nvNotesSince('3.79').map(x=>x[0]);return o});
  ok(/UPDATED TO V3\.[89]\d · WHAT'S NEW/.test(r.note)&&/^3\.[89]\d$/.test(r.seen),'10: first start of a new version: "Updated to V..." on HOME ('+r.note+')');
  ok(/READ OPTION/.test(r.wn)&&r.list.includes('3.80')&&!r.list.includes('3.79')&&!r.list.includes('3.77'),"11: What's new lists the notes since 3.79 ("+r.list.join(', ')+')');
  ok(!errs.length,'12: no page errors '+errs.slice(0,2));await c.close()}
 {const{p,c}=await page(`localStorage.setItem('pixelPigskin.lastv','99.0');`);const r=await p.evaluate(()=>{const pp=window.__pp;pp.show('menu');pp.hmTab('lg');return!document.getElementById('nvupd')});ok(r,'13: no note when the stored version is not older');await c.close()}
 {const{p,c}=await page();const r=await p.evaluate(()=>{const pp=window.__pp;pp.show('menu');pp.hmTab('lg');return!document.getElementById('nvupd')});ok(r,'14: no note on the very first start');await c.close()}
 ok(/fetch\('\.\/index\.html'/.test(fs.readFileSync('/home/claude/pp/vr.js','utf8')),'15: each channel reads its own folder\'s index.html (beta/ reads beta/index.html)');
 await b.close();console.log(fails?`${fails} of ${n} FAILED`:`all ${n} passed`);process.exit(fails?1:0)})();
