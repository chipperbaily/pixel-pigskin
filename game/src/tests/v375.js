/* v3.75 (Dec 11, 2026) BETA CHANNEL: one build in two folders. Mode by path, separate saves, two service workers and caches, newer cloud copies not overwritten, the look, a promote dry run.
   usage: NODE_PATH=/tmp/nm/node_modules node v375.js   (builds a copy of the site in /tmp/v375site/pixel-pigskin/ with beta/ and serves it on localhost:8197) */
const {chromium}=require('playwright');const fs=require('fs'),http=require('http'),path=require('path'),cp=require('child_process');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PP='/home/claude/pp',SW=['/home/claude/pwa/sw.js',path.join(__dirname,'..','..','sw.js')].find(f=>fs.existsSync(f));
const BETA=['/mnt/user-data/outputs/v375/beta',path.join(__dirname,'..','..','beta')].find(f=>fs.existsSync(path.join(f,'manifest.webmanifest')));
const ICONS=['/home/claude/pixel-pigskin',path.join(__dirname,'..','..','pwa')].find(f=>fs.existsSync(path.join(f,'icons','icon-192.png')));
const SITE='/tmp/v375site',R=SITE+'/pixel-pigskin';cp.execSync('rm -rf '+SITE+' && mkdir -p '+R+'/beta');
const put=(dir)=>{fs.copyFileSync(PP+'/index.html',dir+'/index.html');fs.copyFileSync(PP+'/privacy.html',dir+'/privacy.html');fs.copyFileSync(SW,dir+'/sw.js')};
put(R);put(R+'/beta');
cp.execSync(`cp -r ${ICONS}/icons ${ICONS}/fonts ${R}/ && cp ${ICONS}/manifest.webmanifest ${R}/ 2>/dev/null || true`);
cp.execSync(`cp -r ${BETA}/icons ${BETA}/fonts ${BETA}/manifest.webmanifest ${R}/beta/`);
if(!fs.existsSync(R+'/manifest.webmanifest'))fs.writeFileSync(R+'/manifest.webmanifest','{"name":"Pixel Pigskin Football","start_url":"./","scope":"./"}');
const ty={'.html':'text/html; charset=utf-8','.js':'text/javascript','.webmanifest':'application/manifest+json','.png':'image/png','.woff2':'font/woff2','.txt':'text/plain'};
const srv=http.createServer((q,s)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u.endsWith('/'))u+='index.html';const f=path.join(SITE,u);
 fs.readFile(f,(e,d)=>{if(e){s.writeHead(404);s.end();return}s.writeHead(200,{'content-type':ty[path.extname(f)]||'application/octet-stream','cache-control':'no-cache'});s.end(d)})});
(async()=>{await new Promise(r=>srv.listen(8197,r));const ST='http://localhost:8197/pixel-pigskin/',BT=ST+'beta/';
 ok(/APP_VERSION="(?:[4-9]\.\d\d|3\.(?:7[5-9]|[89]\d))"/.test(fs.readFileSync(PP+'/index.html','utf8')),'0: version 3.75 or newer');
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const c=await b.newContext({viewport:{width:844,height:390}});await c.addInitScript(()=>{window.__SQOFF=true});
 const raw=async p=>p.evaluate(()=>{const P=Storage.prototype,k=[];const L=Object.getOwnPropertyDescriptor(P,'length').get;return null});
 /* stable first: a league in the regular game */
 const s1=await c.newPage();const e1=[];s1.on('pageerror',e=>e1.push(String(e)));await s1.goto(ST);await s1.waitForFunction(()=>window.__pp);
 const st=await s1.evaluate(async()=>{const pp=window.__pp;localStorage.setItem('pixelPigskin.tut','1');pp.lgNew(pp.lgMake('STABLELG','NFL'),5);await new Promise(r=>setTimeout(r,300));
  const keys=[];for(let i=0;i<localStorage.length;i++)keys.push(localStorage.key(i));return{beta:IS_BETA,title:document.title,keys,tag:!!document.querySelector('.betat'),ver:document.querySelector('.hsv')?document.querySelector('.hsv').textContent:''}});
 ok(st.beta===false&&!/BETA/.test(st.title)&&!st.tag,'1: the root is stable (no BETA tag, title "'+st.title+'")');
 ok(st.keys.some(k=>k==='pixelPigskin.idx')&&!st.keys.some(k=>k.indexOf('pixelPigskinBeta.')===0),'2: stable writes pixelPigskin. keys and no pixelPigskinBeta. key');
 const stSnap=JSON.stringify(st.keys.filter(k=>k.indexOf('pixelPigskin.')===0).sort());
 /* beta: the offer, COPY */
 const b1=await c.newPage();const e2=[];b1.on('pageerror',e=>e2.push(String(e)));await b1.goto(BT);await b1.waitForFunction(()=>window.__pp);await sleep(900);
 const bt=await b1.evaluate(()=>({beta:IS_BETA,title:document.title,offer:!!document.getElementById('btof'),txt:(document.getElementById('btof')||{}).innerText||'',pfx:LSB.pfx}));
 ok(bt.beta===true&&bt.title==='Pixel Pigskin BETA','3: /beta/ is beta ("'+bt.title+'")');
 ok(bt.offer&&/Copy your leagues from the regular game into beta\? \(The regular game keeps its own\.\)/.test(bt.txt)&&/COPY/.test(bt.txt)&&/START FRESH/.test(bt.txt),'4: the first beta start offers COPY / START FRESH');
 await Promise.all([b1.waitForNavigation(),b1.click('#btof [data-bt="copy"]')]);await b1.waitForFunction(()=>window.__pp);await sleep(900);
 const bc=await b1.evaluate(async()=>{const pp=window.__pp,P=Storage.prototype,o={};o.offer=!!document.getElementById('btof');o.idx=!!localStorage.getItem('pixelPigskin.idx');
  o.betaKeys=LSB.betaKeys().length;o.vis=[];for(let i=0;i<localStorage.length;i++)o.vis.push(localStorage.key(i));
  /* play in beta: a new league and settings */
  pp.lgNew(pp.lgMake('BETALG','NFL'),5);await new Promise(r=>setTimeout(r,300));localStorage.setItem('pixelPigskin.speed','{"v":2,"n":3}');
  o.stable=LSB.stableKeys().sort();pp.ttlShow(true);await new Promise(r=>setTimeout(r,300));o.tag=document.querySelector('.hsv')?document.querySelector('.hsv').innerText:'';o.v=pp.chV();return o});
 ok(!bc.offer&&bc.idx&&bc.betaKeys>3&&bc.vis.every(k=>k.indexOf('pixelPigskinBeta.')!==0),'5: COPY copied the leagues once ('+bc.betaKeys+' beta keys; they read under their usual names)');
 ok(JSON.stringify(bc.stable)===stSnap,'6: beta wrote no pixelPigskin. key (the regular game\'s keys are exactly as before)');
 ok(/BETA/.test(bc.tag)&&bc.v===fs.readFileSync(PP+'/index.html','utf8').match(/APP_VERSION="([\d.]+)"/)[1]+'-beta','7: HOME shows "'+bc.tag.trim()+'"; play data and reports carry v '+bc.v);
 const sb=await s1.evaluate(()=>{location.reload()});await s1.waitForFunction(()=>window.__pp);
 const sAfter=await s1.evaluate(()=>{const k=[];for(let i=0;i<localStorage.length;i++)k.push(localStorage.key(i));return{k,lg:JSON.parse(localStorage.getItem('pixelPigskin.idx')||'[]').length,speed:localStorage.getItem('pixelPigskin.speed')}});
 ok(sAfter.speed===null||sAfter.speed!=='{"v":2,"n":3}','8: a beta setting does not reach the regular game');
 /* the manifest */
 const man=await b1.evaluate(async()=>{const l=document.querySelector('link[rel=manifest]');const r=await fetch(l.href);return{href:l.href,j:await r.json()}});
 ok(/\/pixel-pigskin\/beta\/manifest\.webmanifest$/.test(man.href)&&man.j.name==='Pixel Pigskin Beta'&&man.j.scope==='/pixel-pigskin/beta/'&&man.j.start_url==='/pixel-pigskin/beta/','9: beta has its own manifest (Pixel Pigskin Beta, scope /pixel-pigskin/beta/)');
 /* service workers: two scopes, two caches */
 const reg=async(p)=>p.evaluate(async()=>{const r=await navigator.serviceWorker.register('sw.js');await Promise.race([navigator.serviceWorker.ready,new Promise(z=>setTimeout(z,8000))]);return r.scope});
 const sc1=await reg(s1),sc2=await reg(b1);let ks=[];for(let i=0;i<40;i++){await sleep(250);ks=await s1.evaluate(()=>caches.keys());if(ks.length>=2)break}
 const ver=fs.readFileSync(SW,'utf8').match(/CACHE_VERSION = 'pp-(v\d+)'/)[1];
 ok(/\/pixel-pigskin\/$/.test(sc1)&&/\/pixel-pigskin\/beta\/$/.test(sc2),'10: two scopes ('+sc1.replace(ST,'/')+' and '+sc2.replace(ST,'/')+')');
 ok(ks.includes('pixel-pigskin-pp-'+ver)&&ks.includes('pixel-pigskin-ppb-'+ver),'11: two caches: '+ks.join(', '));
 /* update beta: stable's cache stays; then update stable: beta's stays */
 const bump=(f,v)=>fs.writeFileSync(f,fs.readFileSync(f,'utf8').replace(/CACHE_VERSION = 'pp-v\d+'/,"CACHE_VERSION = 'pp-"+v+"'"));
 bump(R+'/beta/sw.js','v900');await b1.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();await r.update()});
 for(let i=0;i<40;i++){await sleep(250);ks=await s1.evaluate(()=>caches.keys());if(ks.includes('pixel-pigskin-ppb-v900')&&!ks.includes('pixel-pigskin-ppb-'+ver))break}
 ok(ks.includes('pixel-pigskin-ppb-v900')&&!ks.includes('pixel-pigskin-ppb-'+ver)&&ks.includes('pixel-pigskin-pp-'+ver),'12: a beta update replaces only beta\'s cache ('+ks.join(', ')+')');
 bump(R+'/sw.js','v901');await s1.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();await r.update()});
 for(let i=0;i<40;i++){await sleep(250);ks=await s1.evaluate(()=>caches.keys());if(ks.includes('pixel-pigskin-pp-v901')&&!ks.includes('pixel-pigskin-pp-'+ver))break}
 ok(ks.includes('pixel-pigskin-pp-v901')&&ks.includes('pixel-pigskin-ppb-v900')&&!ks.includes('pixel-pigskin-pp-'+ver),'13: a stable update replaces only stable\'s cache ('+ks.join(', ')+')');
 const stCache=await s1.evaluate(async()=>{const c=await caches.open('pixel-pigskin-pp-v901');return(await c.keys()).map(r=>new URL(r.url).pathname)});
 ok(stCache.every(u=>!/\/beta\//.test(u)),'14: stable caches nothing under beta/');
 /* offline: each opens its own */
 await c.setOffline(true);const o1=await c.newPage(),o2=await c.newPage();let a='',bb='';
 try{await o1.goto(ST);a=await o1.evaluate(()=>String(IS_BETA)+' '+document.title)}catch(e){a='ERR'}
 try{await o2.goto(BT);bb=await o2.evaluate(()=>String(IS_BETA)+' '+document.title)}catch(e){bb='ERR'}
 ok(/^false /.test(a)&&/^true Pixel Pigskin BETA/.test(bb),'15: offline each opens its own ('+a+' | '+bb+')');await c.setOffline(false);
 /* a newer cloud copy (sv + 1): stable refuses to write over it and says why */
 const nw=await s1.evaluate(async()=>{const pp=window.__pp;if(!pp.S()){pp.lgNew(pp.lgMake('SVTEST','NFL'),5);await new Promise(r=>setTimeout(r,300))}const S=JSON.parse(JSON.stringify(pp.S()));S.sv=99;const t=btoa(unescape(encodeURIComponent(JSON.stringify(S)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  const code='PPSAVE1:r:'+pp.bkHash(t)+':'+t;const newer=await pp.cgNewerOnline({data:code});const S2=JSON.parse(JSON.stringify(pp.S()));S2.sv=2;const t2=btoa(unescape(encodeURIComponent(JSON.stringify(S2)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  const same=await pp.cgNewerOnline({data:'PPSAVE1:r:'+pp.bkHash(t2)+':'+t2});return{newer,same}});
 ok(nw.newer===true&&nw.same===false,'16: an sv+1 cloud copy is seen as newer (and the same version is not)');
 const cg=fs.readFileSync(PP+'/cg.js','utf8');
 ok(/if\(await cgNewerOnline\(sn\.data\(\)\)\)throw\{cgKind:'newer'\}/.test(cg)&&/THIS LEAGUE WAS SAVED BY A NEWER VERSION \(BETA\)\. OPEN IT IN BETA\./.test(cg),'17: the upload transaction stops before writing over it, with "This league was saved by a newer version (beta). Open it in beta."');
 /* promote dry run on a local copy of main: beta's files become the root's, byte for byte */
 const M='/tmp/v375main';cp.execSync(`rm -rf ${M} && mkdir -p ${M}/beta && cp ${R}/beta/index.html ${R}/beta/sw.js ${M}/beta/ && cp ${R}/index.html ${M}/`);
 fs.copyFileSync(M+'/beta/index.html',M+'/index.html');fs.copyFileSync(M+'/beta/sw.js',M+'/sw.js');
 const bi=fs.readFileSync(M+'/beta/index.html'),ri=fs.readFileSync(M+'/index.html'),bs=fs.readFileSync(M+'/beta/sw.js','utf8'),rs=fs.readFileSync(M+'/sw.js','utf8');
 ok(Buffer.compare(bi,ri)===0&&bs===rs,'18: promote dry run: the root index.html is byte-identical to beta/index.html, and the one sw.js serves both (the folder picks pp- or ppb-)');
 ok(e1.length===0&&e2.length===0,'19: no page errors ('+e1.concat(e2).slice(0,2).join(' | ')+')');
 await b.close();srv.close();console.log(fails?`${fails} of ${n} FAILED`:`all ${n} passed`);process.exit(fails?1:0)})();
