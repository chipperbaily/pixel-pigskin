/* v6.45 (owner, Dec 29): one step back in the TRAINING ROOM. PLAYBOOK and CONTROLS: Escape (and a controller's B) goes back to the TRAINING ROOM with the ring on that door, the next one to HOME; an open play closes first; HOME's own button still goes HOME;
   from HOME, SETTINGS and a league's PLAYBOOK are as before; PRACTICE, QUIZ and TUTORIAL: MENU > LEAVE lands in the TRAINING ROOM. usage: node v645tr.js [root] */
const{chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),ROOT=path.resolve(process.argv[2]||path.join(__dirname,'..')),sleep=ms=>new Promise(r=>setTimeout(r,ms));
let bad=0;const ok=(c,m)=>{if(!c)bad++;console.log((c?'ok   ':'FAIL ')+m)};
(async()=>{const srv=http.createServer((q,a)=>{const u=decodeURIComponent(q.url.split('?')[0]),f=path.join(ROOT,u==='/'?'index.html':u);if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){a.writeHead(404);return a.end()}let t=fs.readFileSync(f);if(u==='/')t=t.toString().replace('if(window.__pp)Object.assign(window.__pp,{HTP})','if(window.__pp)Object.assign(window.__pp,{HTP});window.__ev=f=>eval("("+f+")()")');a.writeHead(200,{'content-type':f.endsWith('.js')?'text/javascript':'text/html'});a.end(t)}).listen(0);
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']}),errs=[];
 for(const[W,H]of[[1180,720],[844,390]]){const T=`${W}x${H} `;
  const c=await b.newContext({viewport:{width:W,height:H}});await c.addInitScript(()=>{window.__TITLE=1;for(const k of['tut','fg','qs'])localStorage.setItem('pixelPigskin.'+k,'1')});
  const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
  const load=async()=>{await p.goto('http://localhost:'+srv.address().port+'/');await p.waitForFunction(()=>window.__pp&&window.__ev);await sleep(700)};const E=f=>p.evaluate(f=>window.__ev(f),String(f));
  const at=()=>E(()=>document.getElementById('ttl').classList.contains('on')?'HOME':G?'GAME':UI.scr==='help'||UI.scr==='menu'&&HOME.tab==='help'?document.querySelector('.htp h1').textContent:UI.scr+(document.getElementById('dcip')?'+play':''));
  const room=async()=>{await p.click('[data-tt=help]');await sleep(250)},esc=async()=>{await p.keyboard.press('Escape');await sleep(350)},B=async()=>{await E(()=>{PNAV.pad(1)});await sleep(350)},foc=()=>E(()=>{const a=document.activeElement;return a.dataset.htp||('ctrp'in a.dataset?'ctl':'')});
  await load();
  for(const[n,q,scr,f]of[['PLAYBOOK','[data-htp=book]','book','book'],['CONTROLS','[data-ctrp]','gset','ctl']])for(const[bn,back]of[['Escape',esc],['B',B]]){await room();await p.click('.htd '+q);await sleep(350);ok(await at()===scr,T+n+' opens');await back();const a=await at();ok(a==='TRAINING ROOM',`${T}${n}, ${bn}: the TRAINING ROOM (${a})`);ok(await foc()===f,T+'the ring is on '+n);await back();ok(await at()==='HOME',T+'once more: HOME')}
  await room();await p.click('.htd [data-htp=book]');await sleep(350);const path=[];for(let i=0;i<4&&await at()!=='book+play';i++){await p.click('#book .kcb');await sleep(400);path.push(await at())}ok(path[path.length-1]==='book+play',T+'down to a play: '+path.length+' taps');
  for(let i=1;i<path.length;i++){await esc();ok(await at()==='book',T+'Escape '+i+': still in the PLAYBOOK')}await esc();ok(await at()==='book',T+'the first page of the PLAYBOOK');await esc();ok(await at()==='TRAINING ROOM',T+'then the TRAINING ROOM');
  await p.click('.htd [data-htp=book]');await sleep(350);await p.locator('#book [data-shh=home]:visible, #top [data-shh=home]:visible').first().click();await sleep(300);ok(await at()==='HOME',T+'the HOME button still goes HOME');
  await E(()=>{hmOpen('set')});await sleep(300);ok(await at()==='gset',T+'SETTINGS from HOME');await esc();ok(await at()==='HOME',T+'Escape there: HOME, as before');
  await E(()=>{hmOpen('pb')});await sleep(300);await esc();ok(await at()==='HOME',T+'a PLAYBOOK not opened from the TRAINING ROOM: HOME');
  for(const[n,q]of[['PRACTICE','[data-trn]'],['QUIZ','[data-qpz=go]'],['TUTORIAL','[data-hm=tut]']]){await load();await room();await p.click('.htd '+q);await p.waitForFunction(()=>window.__ev('()=>!!G'),null,{timeout:30000});await sleep(1500);await esc();ok(await E(()=>GPZ.on),`${T}${n}: Escape opens MENU`);
   await E(()=>{xpLeave()});await sleep(600);const a=await at();ok(a==='TRAINING ROOM',`${T}${n}: LEAVE lands in the TRAINING ROOM (${a})`)}
  await c.close()}
 ok(!errs.length,'no page errors '+errs.slice(0,3).join(' | '));await b.close();srv.close();console.log(bad?bad+' FAILED':'ALL OK');process.exit(bad?1:0)})().catch(e=>{console.error(e);process.exit(1)});
