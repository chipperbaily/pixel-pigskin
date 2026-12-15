/* v4.62 (#142, bulletin #159) OFFLINE CHECK (part of the release gate). usage: node offline.js [index.html] [sw.js]
   The game only registers its service worker on chipperbaily.github.io (pw.js), so the check serves a copy of the site from this machine
   under that name (Chrome maps the name to 127.0.0.1 and treats it as secure). Load once online and wait until the service worker controls
   the page; make a league; go offline; reload. Pass: the page comes back (no blank screen, no page error), HOME opens, a QUICK PLAY game
   snaps once, a league's PLAY GAME starts a game, SAVES AND CODES opens, and the network-only parts say so instead of failing silently.
   Static files (manifest, icons, fonts, privacy.html) come from the last release copy (/tmp/rmain) when there, else are made empty. */
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http'),os=require('os');
const IDX=process.argv[2]||'/home/claude/pp/index.html',SW=process.argv[3]||'/home/claude/pwa/sw.js',PORT=8765,HOST='chipperbaily.github.io';
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c)fails++;console.log((c?'ok   ':'FAIL ')+m)};
const site=fs.mkdtempSync(path.join(os.tmpdir(),'offl-')),root=path.join(site,'pixel-pigskin');fs.mkdirSync(path.join(root,'icons'),{recursive:true});fs.mkdirSync(path.join(root,'fonts'),{recursive:true});
const REL='/tmp/rmain',cp=(f,src)=>{const d=path.join(root,f);if(src&&fs.existsSync(src))fs.copyFileSync(src,d);else if(!fs.existsSync(d))fs.writeFileSync(d,f.endsWith('.webmanifest')?'{"name":"Pixel Pigskin","start_url":"./","display":"standalone"}':'')};
cp('index.html',IDX);cp('sw.js',SW);cp('privacy.html',fs.existsSync('/home/claude/pp/privacy.html')?'/home/claude/pp/privacy.html':path.join(REL,'privacy.html'));
for(const f of['manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','icons/icon-512-maskable.png','icons/apple-touch-icon.png','fonts/press-start-2p-latin-400-normal.woff2'])cp(f,path.join(REL,f));
const TYPES={'.html':'text/html','.js':'text/javascript','.webmanifest':'application/manifest+json','.png':'image/png','.woff2':'font/woff2'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u.endsWith('/'))u+='index.html';const f=path.join(site,u);
 if(!f.startsWith(site)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':TYPES[path.extname(f)]||'application/octet-stream','Cache-Control':'no-cache'});fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(r=>srv.listen(PORT,'127.0.0.1',r));const URL='http://'+HOST+':'+PORT+'/pixel-pigskin/';
 const ud=fs.mkdtempSync(path.join(os.tmpdir(),'offl-ud-'));
 const c=await chromium.launchPersistentContext(ud,{executablePath:'/usr/bin/google-chrome',headless:true,viewport:{width:844,height:390},
  args:['--no-sandbox','--host-resolver-rules=MAP '+HOST+' 127.0.0.1','--unsafely-treat-insecure-origin-as-secure=http://'+HOST+':'+PORT]});
 const p=c.pages()[0]||await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,160)));
 await c.addInitScript(()=>{try{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','coach')}catch(e){}window.__INST=1});
 await p.goto(URL);await p.waitForFunction(()=>window.__pp,null,{timeout:60000});
 const reg=await p.evaluate(async()=>{if(!('serviceWorker'in navigator))return'no serviceWorker in navigator';try{await Promise.race([navigator.serviceWorker.ready,new Promise((_,j)=>setTimeout(()=>j(new Error('not ready after 20 s')),20000))]);return'ready'}catch(e){return e.message}});
 ok(reg==='ready',"1: the service worker registers and gets ready ("+reg+")");
 await p.reload();await p.waitForFunction(()=>window.__pp,null,{timeout:60000});
 const ctl=await p.evaluate(()=>!!(navigator.serviceWorker&&navigator.serviceWorker.controller));ok(ctl,'2: after a reload the service worker controls the page');
 await p.evaluate(()=>{const pp=window.__pp;const d=pp.stdDraft('AWAY LEAGUE',undefined,false);pp.stdNew(d,1);pp.saveNow();localStorage.setItem('__offid',pp.S().id)});
 await c.setOffline(true);const e0=errs.length;
 let blank='';try{await p.reload({timeout:30000});await p.waitForFunction(()=>window.__pp,null,{timeout:30000})}catch(e){blank=e.message.slice(0,120)}
 const st=await p.evaluate(()=>({online:navigator.onLine,txt:(document.body&&document.body.innerText||'').length,boot:!!(window.ppBoot&&window.ppBoot.ready)})).catch(e=>({err:e.message}));
 ok(!blank&&st.txt>20&&st.boot&&st.online===false,'3: offline, a reload brings the game back, no blank screen ('+(blank||JSON.stringify(st))+')');
 const step=async(name,fn,chk)=>{const e1=errs.length;let r=null,err='';try{r=await p.evaluate(fn)}catch(e){err=e.message.slice(0,160)}await p.waitForTimeout(400);ok(!err&&errs.length===e1&&(!chk||chk(r)),name+(err?' ERROR '+err:'')+(errs.length>e1?' PAGE ERROR '+errs[e1]:'')+(r!=null?' '+JSON.stringify(r).slice(0,200):''))};
 await step('4: HOME opens offline',()=>{window.__pp.ttlShow(true);const t=document.getElementById('ttl');return{on:t.classList.contains('on'),btns:t.querySelectorAll('button').length}},r=>r.on&&r.btns>2);
 await step('5: a QUICK PLAY game snaps once offline',async()=>{const pp=window.__pp,W=ms=>new Promise(r=>setTimeout(r,ms));pp.xhQuick();await W(400);let g=0;
  while(g++<80){const G=pp.G();if(!G)return{noGame:true};if(G.mode==='kickoff')pp.kickDeep();else if(G.mode==='presnap'){pp.snap('run');await W(300);return{mode:pp.G().mode}}await W(150)}return{stuck:pp.G().mode}},r=>r&&r.mode&&r.mode!=='presnap');
 await step("6: a league's PLAY GAME starts a game offline",async()=>{const pp=window.__pp,W=ms=>new Promise(r=>setTimeout(r,ms));pp.hmPlay(localStorage.getItem('__offid'));await W(300);
  const b=document.querySelector('#hub [data-act="play"]');if(!b)return{noButton:true};b.click();await W(500);
  for(let i=0;i<6&&!(pp.G()&&!pp.G().exh);i++){const go=[...document.querySelectorAll('.screen.on button')].find(x=>/PLAY|KICK OFF|START/.test(x.textContent)&&x.offsetParent);if(go)go.click();await W(400)}
  return{game:!!(pp.G()&&!pp.G().exh),mode:pp.G()&&pp.G().mode}},r=>r&&r.game);
 await step('7: SAVES AND CODES opens offline; KEEP IT ONLINE tapped offline says it needs a connection',async()=>{const pp=window.__pp,W=ms=>new Promise(r=>setTimeout(r,ms));pp.ttlShow(true);pp.openSet();await W(300);
  let b=[...document.querySelectorAll('[data-cg="open"]')].find(x=>x.offsetParent);if(!b){try{pp.hsSetTab('acct')}catch(e){}await W(300);b=[...document.querySelectorAll('[data-cg="open"]')].find(x=>x.offsetParent)}
  if(!b)return{noButton:true};b.click();await W(800);const cg=document.getElementById('cg');if(!cg||!cg.classList.contains('on'))return{notOpen:true};const shown=cg.innerText.length>20;
  const k=cg.querySelector('[data-cg="create"],[data-cg="up"]');let said='';if(k){k.click();for(let i=0;i<12&&!said;i++){await W(250);const t=(cg.innerText||'').replace(/\s+/g,' ');const m=/[^.]{0,30}(no connection|not connected|back online|internet)[^.]{0,30}/i.exec(t);if(m)said=m[0]}}
  return{shown,network:!!k,said:said.slice(0,110)}},r=>r&&r.shown&&(!r.network||r.said));   /* a network-only button (KEEP IT ONLINE) tapped offline must say it needs a connection */
 ok(errs.length===e0||errs.slice(e0).every(e=>!/TypeError|ReferenceError/.test(e)),'8: no JS errors while offline'+(errs.length>e0?' ('+errs.slice(e0).join(' | ').slice(0,200)+')':''));
 await c.close();srv.close();try{fs.rmSync(site,{recursive:true,force:true});fs.rmSync(ud,{recursive:true,force:true})}catch(e){}
 console.log(fails?fails+' of '+n+' FAILED':'ALL '+n+' OK');process.exit(fails?1:0)})().catch(e=>{console.log('FAIL offline: '+e.message);process.exit(1)});
