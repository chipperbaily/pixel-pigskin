/* v3.73 (Dec 11, 2026) PRIVACY PAGE: privacy.html fits a phone, loads nothing else, is in the sw.js cache and opens offline; the four links point to it.
   usage: NODE_PATH=/tmp/nm/node_modules node v373.js   (serves the game and sw.js on localhost:8196) */
const {chromium}=require('playwright');const fs=require('fs'),http=require('http'),path=require('path');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const ROOT='/home/claude/pp',PORT=8196,SW=['/home/claude/pwa/sw.js',path.join(__dirname,'..','..','sw.js')].find(f=>fs.existsSync(f));
const ty={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.woff2':'font/woff2'};
const srv=http.createServer((q,s)=>{const u=decodeURIComponent(q.url.split('?')[0]);const f=u==='/sw.js'?SW:path.join(ROOT,u==='/'?'index.html':u);
 fs.readFile(f,(e,d)=>{if(e&&/^\/(icons|fonts)\/|webmanifest$/.test(u)){s.writeHead(200,{'content-type':ty[path.extname(f)]||'application/octet-stream'});s.end('');return}if(e){s.writeHead(404);s.end();return}s.writeHead(200,{'content-type':ty[path.extname(f)]||'application/octet-stream'});s.end(d)})});
(async()=>{await new Promise(r=>srv.listen(PORT,r));const B='http://localhost:'+PORT+'/';
 const src=fs.readFileSync(ROOT+'/index.html','utf8'),pv=fs.readFileSync(ROOT+'/privacy.html','utf8'),sw=fs.readFileSync(SW,'utf8');
 ok(/APP_VERSION="(?:[4-9]\.\d\d|3\.(?:7[3-9]|[89]\d))"/.test(src),'0: version 3.73 or newer');
 ok(!/<script/i.test(pv)&&!/https?:\/\/(?!chipperbaily)/i.test(pv.replace(/<a [^>]*>/g,'')),'1: privacy.html has no scripts and no outside addresses');
 ok(/'\.\/privacy\.html'/.test(sw),'2: privacy.html is in the sw.js PRECACHE list');
 const br=(pv.match(/\[[^\]]+\]/g)||[]);ok(br.length<=1,'3: at most one bracket left for the owner (v3.78 trim): '+(br.length?br.join(', '):'none'));
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 {const c=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});const p=await c.newPage();const req=[];p.on('request',r=>req.push(r.url()));
  await p.goto(B+'privacy.html');await p.waitForTimeout(300);
  const r=await p.evaluate(()=>({sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth,fs:parseFloat(getComputedStyle(document.body).fontSize),font:document.fonts.check('16px Atk'),h1:document.querySelector('h1').textContent}));
  ok(r.sw<=r.cw,'4: 390 x 844: no sideways scroll ('+r.sw+' <= '+r.cw+')');
  ok(r.fs>=16&&r.font,'5: Atk text at '+r.fs+' px');
  {const t=await p.evaluate(()=>{const e=document.querySelector('.top .exit');if(!e)return null;const r=e.getBoundingClientRect();return{h:r.height,top:r.top,w:r.width,href:e.getAttribute('href'),txt:e.textContent}});ok(t&&t.h>=48&&t.top<80&&t.href==='./'&&/BACK TO THE GAME/.test(t.txt),'5b: v3.84: a big BACK TO THE GAME button at the top ('+JSON.stringify(t)+')');
  await p.evaluate(()=>window.scrollTo(0,9999));const t2=await p.evaluate(()=>{const e=document.querySelector('.top .exit');return e?e.getBoundingClientRect().top:-1});ok(t2>=0&&t2<80,'5c: it stays at the top while scrolling ('+t2+')')}
  ok(req.length===1&&req[0]===B+'privacy.html','6: no network requests but the page itself ('+req.length+')');
  await c.close()}
 {/* offline: the game installs the service worker, then privacy.html opens with the network off */
  const c=await b.newContext({viewport:{width:390,height:844}});await c.addInitScript(()=>{window.__TITLE=1;localStorage.setItem('pixelPigskin.tut','1')});const p=await c.newPage();
  await p.goto(B);const reg=await p.evaluate(async()=>{if(!navigator.serviceWorker)return'none';const r=await navigator.serviceWorker.register('sw.js');await Promise.race([navigator.serviceWorker.ready,new Promise(z=>setTimeout(z,8000))]);return'ok'});
  let cached=false;for(let i=0;i<40&&!cached;i++){await p.waitForTimeout(250);cached=await p.evaluate(async()=>{for(const k of await caches.keys()){const m=await(await caches.open(k)).match('privacy.html');if(m)return true}return false})}
  ok(reg==='ok'&&cached,'7: the service worker caches privacy.html');
  await c.setOffline(true);let off='';try{await p.goto(B+'privacy.html');off=await p.evaluate(()=>document.querySelector('h1')?document.querySelector('h1').textContent:'')}catch(e){off='ERR '+e.message.slice(0,60)}
  ok(/Privacy/.test(off),'8: privacy.html opens offline ('+off+')');await c.close()}
 {/* the four links */
  const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1')});const p=await c.newPage();
  await p.goto(B);await p.waitForFunction(()=>window.__pp);
  const r=await p.evaluate(async()=>{const pp=window.__pp,w=ms=>new Promise(r=>setTimeout(r,ms)),o={},href=e=>e?e.getAttribute('href'):null;
   pp.ttlShow(true);await w(300);o.home=href(document.querySelector('.hsa .pvl'));o.homeAny=!!document.querySelector('#menu a[href="privacy.html"]');o.homeBtn=!!document.querySelector('.hsa [data-ac="in"]');
   pp.lgNew(pp.lgMake('PVTEST','NFL'),5);await w(200);try{pp.openSet()}catch(e){}await w(150);try{pp.hsSetTab('dev')}catch(e){}await w(200);
   const hc=[...document.querySelectorAll('.stc')].find(x=>x.dataset.sg==='HELP');const pb=hc&&hc.querySelector('a.pvb');o.help=href(pb);o.helpBig=!!pb&&pb.getBoundingClientRect().height>=44&&!pb.target;
   const d=document.createElement('div');d.innerHTML=pp.hpCards('');o.how=href(d.querySelector('.pvl'));return o});
  ok(!r.home&&!r.homeAny,'9: v3.84: HOME has no Privacy link (it moved to SETTINGS)');
  ok(r.help==='privacy.html'&&r.helpBig,'10: SETTINGS > DEVICE > HELP: a PRIVACY button (44 px, same window)');
  ok(r.how==='privacy.html','11: HOW TO PLAY: the last line links Privacy');
  ok(/More: <a class=\\?"pvl\\?" href=\\?"privacy\.html\\?"/.test(fs.readFileSync(ROOT+'/pda.js','utf8')),'12: the one-time play-data notice says "More: Privacy."');
  await c.close()}
 await b.close();srv.close();console.log(fails?`${fails} of ${n} FAILED`:`all ${n} passed`);process.exit(fails?1:0)})();
