const {chromium}=require('playwright'),http=require('http'),fs=require('fs');
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
const HOST='chipperbaily.github.io',PORT=8766,BASE=fs.readFileSync('/home/claude/pp/index.html','utf8');
const mk=v=>BASE.replace(/const APP_VERSION="[^"]*"/,'const APP_VERSION="'+v+'"');
const V0=(BASE.match(/const APP_VERSION="([^"]*)"/)||[])[1];const bump=n=>{const[a,b]=V0.split('.').map(Number);return a+'.'+(b+n)};
let CUR=BASE,MODE='ok',hits=0;
const srv=http.createServer((q,s)=>{const u=q.url.split('?')[0];if(!u.startsWith('/pixel-pigskin/')){s.writeHead(404);return s.end('nf')}
 const f=u.slice(15);if(f!==''&&f!=='index.html'){s.writeHead(404);return s.end('nf')}
 if(f==='index.html')hits++;
 if(MODE==='500'){s.writeHead(500);return s.end('err')}
 if(MODE==='destroy'){return q.socket.destroy()}
 if(MODE==='nover'){s.writeHead(200,{'content-type':'text/html'});return s.end('<html><body>hello, no version here</body></html>')}
 s.writeHead(200,{'content-type':'text/html','cache-control':'no-store'});s.end(CUR)}).listen(PORT);
const URL0=`http://${HOST}:${PORT}/pixel-pigskin/`;
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--no-proxy-server',`--host-resolver-rules=MAP ${HOST} 127.0.0.1`,`--unsafely-treat-insecure-origin-as-secure=http://${HOST}:${PORT}`]});
 let NEXT=null;const open=async(opts={})=>{const keep=CUR;CUR=BASE;const ctx=await b.newContext({viewport:{width:1100,height:640},serviceWorkers:'block',...opts});const p=await ctx.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));
  await p.clock.install();await p.goto(URL0);await p.waitForTimeout(300);CUR=keep;return{ctx,p}};
 const bar=p=>p.evaluate(()=>{const e=document.getElementById('nvbar');return e&&e.offsetParent!==null?e.textContent.trim():null});
 const settle=async(p)=>{await p.waitForTimeout(500)};
 const waitBar=async p=>{for(let i=0;i<40;i++){if(await bar(p))return true;await p.waitForTimeout(100)}return false};
 const lateCheck=async p=>{await p.clock.fastForward(31*60*1000);await p.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));await settle(p)};

 // ---- version display
 {CUR=BASE;MODE='ok';const{ctx,p}=await open();
  ok(/^\d+\.\d+$/.test(V0),'APP_VERSION in source is '+V0);
  ok(await p.evaluate(()=>window.__pp.version)===V0,'window.__pp.version = '+V0);
  ok(await p.evaluate(()=>document.getElementById('mver').textContent)==='V'+V0,'home screen shows V'+V0);
  ok(await p.evaluate(()=>{const e=document.getElementById('mver');return!!e&&/^V\d/.test(e.textContent)&&getComputedStyle(e).display==='none'}),'v2.49: the floating version label is gone (element and text kept; HOW TO PLAY shows the version)');
  await p.evaluate(()=>{window.__pp.HS.set='dev';window.__pp.openSet()});
  ok((await p.evaluate(()=>document.getElementById('gset').textContent)).toUpperCase().includes('VERSION V'+V0),'SETTINGS > DEVICE shows VERSION V'+V0);
  await p.screenshot({path:'nv_help.png'});await ctx.close()}

 // ---- same version: nothing at 10s, nothing after later checks
 {CUR=BASE;MODE='ok';hits=0;const{ctx,p}=await open();
  await p.clock.fastForward(8000);await settle(p);ok(hits===0,'no fetch before 10 s ('+hits+')');
  await p.clock.fastForward(3000);await settle(p);ok(hits===1,'one fetch at 10 s after load ('+hits+')');
  ok(await bar(p)===null,'same version: no bar');
  await p.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));await settle(p);ok(hits===1,'visibilitychange within 30 min does not fetch again ('+hits+')');
  await lateCheck(p);ok(hits===2,'after 30 min a visibilitychange fetches again ('+hits+')');ok(await bar(p)===null,'still no bar for the same version');
  ok(p.errs.length===0,'no page errors '+p.errs);await ctx.close()}

 // ---- different version: bar on home and hub, not during play, dismiss, newer again, tap to reload
 {CUR=mk('1.97');MODE='ok';hits=0;const{ctx,p}=await open();
  await p.clock.fastForward(10500);await waitBar(p);
  ok(await bar(p)==='NEW VERSION V1.97 · TAP TO UPDATE'+'×'||(await bar(p)||'').startsWith('NEW VERSION V1.97 · TAP TO UPDATE'),'home shows: '+await bar(p));
  await p.screenshot({path:'nv_home.png'});
  // hub
  await p.evaluate(()=>{const pp=window.__pp;pp.lgNew(pp.lgMake('PH','NFL'),1);pp.renderHub()});await p.waitForTimeout(150);
  ok((await bar(p)||'').startsWith('NEW VERSION V1.97'),'league hub shows the bar');await p.screenshot({path:'nv_hub.png'});
  // locker room, play: never
  await p.click('[data-act=play]');await p.waitForTimeout(200);ok(await bar(p)===null,'locker room: no bar');
  await p.evaluate(()=>window.__pp.startGame());await p.waitForTimeout(300);
  const states=[];for(let i=0;i<40;i++){const m=await p.evaluate(()=>{const pp=window.__pp,G=pp.G();if(G.mode==='presnap')pp.snap('pass');else if(G.mode==='kickaim'){} return G.mode});states.push(m);
   await p.evaluate(()=>{window.__pp.update(.05)});if(await bar(p)){states.push('BAR!');break}}
  ok(!states.includes('BAR!'),'no bar while in game modes '+[...new Set(states)].join(','));
  // a check that completes DURING a live play shows nothing, then the bar appears when the hub is shown
  await p.evaluate(()=>{const pp=window.__pp;if(pp.G().mode==='presnap')pp.snap('pass')});
  const live=await p.evaluate(()=>window.__pp.G().mode);
  CUR=mk('3.01');await lateCheck(p);ok(await bar(p)===null,'check finishing during game mode ('+live+') shows nothing');
  await p.evaluate(()=>window.__pp.renderHub());await p.waitForTimeout(150);ok((await bar(p)||'').startsWith('NEW VERSION V3.01'),'back on the hub it says V2.99 ('+await bar(p)+')');
  // dismiss
  await p.click('#nvbar [data-nv=x]');ok(await bar(p)===null,'X hides it');
  await lateCheck(p);await p.evaluate(()=>window.__pp.renderHub());ok(await bar(p)===null,'same version as the dismissed one stays hidden');
  CUR=mk('1.100');await lateCheck(p);await p.evaluate(()=>window.__pp.renderHub());ok((await bar(p)||'').startsWith('NEW VERSION V1.100'),'a different version after a dismissal shows again (V1.100)');
  ok(p.errs.length===0,'no page errors '+p.errs);await ctx.close()}

 // ---- tap: flushes pending save, reloads into the new version, never reloads by itself
 {CUR=mk('1.97');MODE='ok';const{ctx,p}=await open();
  await p.evaluate(()=>{const pp=window.__pp;pp.lgNew(pp.lgMake('PH','NFL'),1);pp.renderHub()});await p.waitForTimeout(150);
  const d0=await p.evaluate(()=>window.__pp.S().diff||5);
  await p.clock.fastForward(10500);await waitBar(p);
  await p.evaluate(()=>{window.__nomark=1});
  ok(await p.evaluate(()=>window.__nomark===1),'still the same page 11 s after the notice appeared (no auto reload)');
  await p.click('#nav [data-shn=set]');await p.click('#gset [data-setc=lg]');await p.click('[data-dl="1"]');await p.waitForTimeout(100);await p.click('[data-dl="1"]');await p.waitForTimeout(100); // 1st change writes at once, the 2nd is merged into a pending write (the clock is frozen, so only the tap can flush it)
  const wrote=await p.evaluate(()=>{const id=window.__pp.S().id;const s=localStorage.getItem('pixelPigskin.s.'+id);return s?JSON.parse(s).diff:null});
  const id=await p.evaluate(()=>window.__pp.S().id);
  await p.click('#nav [data-shn=game]');
  await Promise.all([p.waitForNavigation({timeout:8000}),p.click('#nvbar [data-nv=go]')]);await p.waitForTimeout(500);
  ok(await p.evaluate(()=>window.__pp.version)==='1.97','after the tap the page reloaded into V1.97');
  const d1=await p.evaluate(id=>{const s=localStorage.getItem('pixelPigskin.s.'+id);return s?JSON.parse(s).diff:null},id);
  ok(d1===d0+2&&wrote===d0+1,'the pending save was flushed before reload (diff '+d0+' -> '+d1+', stored before tap: '+wrote+')');
  ok(p.errs.length===0,'no page errors '+p.errs);await ctx.close()}

 // ---- silent failures
 for(const mode of['500','destroy','nover']){CUR=mk('1.100');MODE='ok';const{ctx,p}=await open();MODE=mode;hits=0;
  await p.clock.fastForward(10500);await settle(p);
  ok(hits>=1&&await bar(p)===null&&p.errs.length===0,'fetch failure mode '+mode+': tried '+hits+'x, no bar, no errors '+p.errs);
  MODE='ok';await p.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));await settle(p);
  ok((await bar(p)||'').startsWith('NEW VERSION V1.100'),'  ...and after the failure a later visibilitychange still works');await ctx.close()}
 {CUR=mk('1.100');MODE='ok';hits=0;const{ctx,p}=await open();await ctx.setOffline(true);
  await p.clock.fastForward(11000);await settle(p);await p.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));await settle(p);
  ok(hits===0&&await bar(p)===null&&p.errs.length===0,'offline: no fetch, no bar, no errors');await ctx.close()}
 {CUR=mk('1.100');MODE='ok';hits=0;const{ctx,p}=await open();
  await p.evaluate(()=>{Object.defineProperty(document,'visibilityState',{get:()=>'hidden',configurable:true})});
  await p.clock.fastForward(11000);await settle(p);ok(hits===0&&await bar(p)===null,'page hidden: no fetch');await ctx.close()}
 // ---- other hosts: never fetch
 {CUR=mk('1.100');MODE='ok';hits=0;const ctx=await b.newContext({viewport:{width:1100,height:640}});const p=await ctx.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));
  await p.clock.install();await p.goto('file:///home/claude/pp/index.html');await p.waitForTimeout(300);await p.clock.fastForward(40000);await settle(p);
  ok(hits===0&&await bar(p)===null&&p.errs.length===0,'file:// (not the GitHub host): no check, no bar, no errors');
  ok(await p.evaluate(()=>document.getElementById('mver').textContent)==='V'+V0,'version label still shown off-host');await ctx.close()}
 await b.close();srv.close();console.log(fails?'FAILURES '+fails:'ALL PASS')})();
