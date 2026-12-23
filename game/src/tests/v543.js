/* v5.43 (#337) THE RELEASE COPY ('rel.js'): rel/index.html (no comments) + rel/snd-<hash>.json (the sounds in their own file, kept by sw.js across releases).
   Serves rel/ with sw.js on localhost (PWA forced on in a temp copy), then: the first visit fetches the sounds once and decodes them on a tap; the sounds sit in
   their own cache (not the game's versioned one); offline after that the game starts and the sounds play from the cache; a visit that can't get the file
   plays without them and shows nothing about it; the copy has no comments left and no #snddata; the full page still has #snddata and never fetches.
   usage: node v543.js   (needs sh build.sh first) */
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');
const SRC=path.resolve(__dirname,'..'),REL=path.join(SRC,'rel'),SW=['/home/claude/pwa/sw.js',path.join(SRC,'..','sw.js')].find(f=>fs.existsSync(f));let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
const T=fs.mkdtempSync('/tmp/v543-'),G=path.join(T,'g');fs.mkdirSync(G);
for(const f of fs.readdirSync(REL))if(fs.statSync(path.join(REL,f)).isFile())fs.copyFileSync(path.join(REL,f),path.join(G,f));fs.copyFileSync(SW,path.join(G,'sw.js'));
/* sw.js precaches the site's other files (icons, font, manifest, privacy page): copy them from the release clone when it is here, else a stand-in, so it installs */
const PRE=(fs.readFileSync(path.join(G,'sw.js'),'utf8').match(/const PRECACHE = \[([\s\S]*?)\]/)||[,''])[1].match(/'\.\/([^']+)'/g)||[];
for(const q of PRE){const f=q.slice(3,-1);const to=path.join(G,f);if(fs.existsSync(to))continue;fs.mkdirSync(path.dirname(to),{recursive:true});
 const from=['/home/claude/pixel-pigskin/'+f,path.join(SRC,'..',f),path.join(SRC,'..','pwa',f)].find(x=>fs.existsSync(x));if(from)fs.copyFileSync(from,to);else fs.writeFileSync(to,'x')}
const idx=path.join(G,'index.html');let h=fs.readFileSync(idx,'utf8');
const sf=(h.match(/var SND_FILE="(snd-[0-9a-f]{8}\.json)"/)||[])[1];ok(!!sf&&fs.existsSync(path.join(G,sf)),'release copy names its sound file: '+sf);
ok(!/id="snddata"/.test(h),'release copy has no #snddata block');
const gs=h.slice(h.lastIndexOf('<script>'));ok(!/\/\*[\s\S]{40,}?\*\//.test(gs.replace(/`[^`]*`|'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"/g,'')),'game script: no comment blocks left');
const full=fs.readFileSync(path.join(SRC,'index.html'),'utf8');ok(/id="snddata"/.test(full)&&!/var SND_FILE=/.test(full),'full page keeps #snddata and has no SND_FILE');
h=h.replace(/location\.hostname===["']chipperbaily\.github\.io["']/g,'true');fs.writeFileSync(idx,h);
const TY={'.html':'text/html','.js':'text/javascript','.json':'application/json','.png':'image/png','.webmanifest':'application/manifest+json','.woff2':'font/woff2'};
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]).replace(/^\/g\/?/,'')||'index.html',f=path.join(G,u);if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':TY[path.extname(f)]||'application/octet-stream'});r.end(fs.readFileSync(f))}).listen(0);
const URL=()=>'http://localhost:'+srv.address().port+'/g/';
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
 const c=await b.newContext({viewport:{width:844,height:390}});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));let n=0;p.on('request',r=>{if(/snd-[0-9a-f]{8}\.json/.test(r.url()))n++});
 await p.goto(URL());await p.waitForFunction(()=>window.__pp);await p.waitForTimeout(2500);await p.mouse.click(400,200);await p.waitForTimeout(2500);
 const a=await p.evaluate(async()=>({ext:!!__pp.SND.ext,buf:Object.keys(__pp.SND.buf).length,ks:await caches.keys(),sn:await caches.open('pixel-pigskin-snd').then(c=>c.keys()).then(k=>k.map(x=>x.url.split('/').pop()))}));
 ok(a.ext&&a.buf>=8,'first visit: the sound file loads and decodes on a tap ('+a.buf+' clips)');ok(n===1,'the sound file is fetched once ('+n+')');
 ok(a.sn.length===1&&a.sn[0]===sf,'the sounds sit in their own cache: '+a.sn.join());ok(a.ks.some(k=>/^pixel-pigskin-pp-v\d+$/.test(k)),'the game cache is there too: '+a.ks.join(', '));
 await p.reload();await p.waitForFunction(()=>window.__pp);await p.waitForTimeout(2000);ok(await p.evaluate(()=>!!navigator.serviceWorker.controller),'the service worker controls the page');
 await c.setOffline(true);await p.reload();await p.waitForFunction(()=>window.__pp);await p.waitForTimeout(1500);await p.mouse.click(400,200);await p.waitForTimeout(2000);
 const o=await p.evaluate(()=>({ext:!!__pp.SND.ext,buf:Object.keys(__pp.SND.buf).length}));ok(o.ext&&o.buf>=8,'offline: the game starts and the sounds come from the cache ('+o.buf+' clips)');
 const c2=await b.newContext({serviceWorkers:'block'});const p2=await c2.newPage();p2.on('pageerror',e=>errs.push(e.message));await p2.route('**/snd-*.json',r=>r.abort());
 await p2.goto(URL());await p2.waitForFunction(()=>window.__pp);await p2.waitForTimeout(2000);await p2.mouse.click(300,200);await p2.waitForTimeout(800);
 const q=await p2.evaluate(()=>({ext:!!__pp.SND.ext,txt:/sound|failed|error/i.test(document.body.innerText)}));ok(!q.ext&&!q.txt,'no sound file: the game runs without the clips and says nothing about it');
 ok(errs.length===0,'no page errors '+errs.slice(0,2).join(' | '));
 await b.close();srv.close();fs.rmSync(T,{recursive:true,force:true});console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})().catch(e=>{console.log('FAIL '+e.message);process.exit(1)});
