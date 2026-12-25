/* v5.54 (#383) SETTINGS > NEW, fingers only on a phone in CASUAL: SETTINGS shows a NEW part with THROWS, CAMERA, FLIP FIELD, QB TYPE and QUALITY; GAME SPEED reads
   CLASSIC: GAME SPEED. THROWS = PULL and CAMERA = SIDE set there show on the field's buttons in a NEW game; a tap on the field's CAMERA button shows back in
   MENU > SETTINGS. Usage: node v554s.js [root] */
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const ROOT=path.resolve(process.argv[2]||path.join(__dirname,'..'));let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
const TY={'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css','.png':'image/png','.woff2':'font/woff2'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';let f=path.join(ROOT,u);for(const up of['..','../..'])if(!fs.existsSync(f)&&u.startsWith('/play3d/'))f=path.join(ROOT,up,u);
 if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':TY[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)}).listen(0);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const errs=[];
 const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:2});
 await c.addInitScript(()=>{if(!sessionStorage.getItem('s1')){localStorage.setItem('pixelPigskin.style','casual');localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.qs','1');localStorage.setItem('pixelPigskin.n3Card','1');sessionStorage.setItem('s1','1')}});
 const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));const cdp=await c.newCDPSession(p);
 const tap=async(x,y)=>{await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await sleep(40);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})};
 const at=(sel,txt)=>p.evaluate(([sel,txt])=>{for(const e of document.querySelectorAll(sel)){if(txt&&!new RegExp(txt).test(e.textContent))continue;const r=e.getBoundingClientRect();if(r.width<2||r.height<2||e.closest('[hidden],[data-ctl-off]'))continue;const cs=getComputedStyle(e);if(cs.display==='none'||cs.visibility==='hidden')continue;
   if(r.top<0||r.bottom>innerHeight){e.scrollIntoView({block:'center'});const r2=e.getBoundingClientRect();return{x:r2.left+r2.width/2,y:r2.top+r2.height/2,scroll:1}}const x=r.left+r.width/2,y=r.top+r.height/2,t=document.elementFromPoint(x,y);if(t&&!(t===e||e.contains(t)))continue;return{x,y}}return null},[sel,txt||'']);
 const tapEl=async(sel,txt)=>{for(let i=0;i<30;i++){let q=await at(sel,txt);if(q&&q.scroll){await sleep(250);q=await at(sel,txt)}if(q){await tap(q.x,q.y);return true}await sleep(250)}return false};
 await p.goto('http://localhost:'+srv.address().port+'/');await p.waitForFunction(()=>window.__pp);await sleep(800);await p.evaluate(()=>{__pp.newFranchise('OF',0);__pp.openHome()});await sleep(500);
 /* 1. HOME > SETTINGS (CASUAL's short page) */
 ok(await tapEl('[data-tt="set"]'),'HOME: SETTINGS');await sleep(500);ok(await tapEl('[data-n3e="new"]'),'ENGINE: STADIUM');await sleep(300);
 const pg=await p.evaluate(()=>{const n=document.querySelector('.n3sg');return{nw:!!n,rows:n?[...n.querySelectorAll('.stl,.lab,b,label,h4')].map(e=>e.textContent.trim()).filter(Boolean).slice(0,12):[],txt:n?n.textContent.replace(/\s+/g,' ').slice(0,3000):'',spd:/PIXEL: GAME SPEED/i.test(document.body.innerText)}});
 ok(pg.nw&&/THROWS/i.test(pg.txt)&&/CAMERA/i.test(pg.txt)&&/FLIP FIELD/i.test(pg.txt)&&/QB TYPE/i.test(pg.txt)&&/QUALITY/i.test(pg.txt)&&/POCKET/i.test(pg.txt),'SETTINGS has a NEW part with THROWS, CAMERA, FLIP FIELD, QB TYPE, POCKET, QUALITY: '+pg.txt.slice(0,160));
 ok(pg.spd,'GAME SPEED reads CLASSIC: GAME SPEED');
 ok(await tapEl('.n3sg [data-n3p="PULL"]'),'tap THROWS: PULL');await sleep(300);ok(await tapEl('.n3sg [data-n3cs="side"]'),'tap CAMERA: SIDE');await sleep(300);ok(await tapEl('.n3sg [data-n3pk="NFL"]'),'tap POCKET: NFL');await sleep(300);
 const st=await p.evaluate(()=>({p:localStorage.getItem('pixelPigskin.n3Pass'),c:localStorage.getItem('pixelPigskin.n3Cam'),pSel:!!document.querySelector('.n3sg [data-n3p="PULL"].sel'),cSel:!!document.querySelector('.n3sg [data-n3cs="side"].sel')}));
 ok(st.p==='PULL'&&st.c==='side'&&st.pSel&&st.cSel,'saved and marked: '+JSON.stringify(st));
 /* 2. a NEW game: the field's buttons say the same */
 await p.evaluate(()=>__pp.openHome());await sleep(400);ok(await tapEl('[data-tt="qp"]'),'HOME: QUICK PLAY');await sleep(500);await p.evaluate(()=>{__pp.setSet('engine','new');__pp.setSet('style','standard');/* v5.78 (#462): CASUAL shows no chips on the field */if(__pp.HOME)__pp.renderHome()});await sleep(200);await tapEl('[data-xh="go"]');
 let ready=false;for(let i=0;i<500&&!ready;i++){const g=await p.evaluate(()=>{const g=__pp.G();return g?{m:g.mode,poss:g.poss,r:__pp.N3.ready,bn:!!g.bn}:null});if(g&&g.m==='kickoff'){await tapEl('#bPlay');continue}ready=!!(g&&g.m==='presnap'&&g.poss==='me'&&g.r&&!g.bn);await sleep(250)}
 await sleep(800);const ch=await p.evaluate(()=>({cam:(document.getElementById('n3cam')||{}).textContent,thr:(document.getElementById('n3thr')||{}).textContent,flip:!!document.getElementById('n3flip')&&!document.getElementById('n3flip').hidden}));
 ok(ready&&ch.cam==='CAMERA: SIDE'&&ch.thr==='THROWS: PULL','the field\'s buttons match SETTINGS: '+JSON.stringify(ch));
 ok(ch.flip,'with SIDE, FLIP FIELD shows on the field');
 const pk=await p.evaluate(()=>{const q=__pp.PEN.p,su=q&&q.setup;return su&&su.moment?su.moment.pocket:'(no setup)'});ok(pk==='NFL','POCKET NFL reaches the pack\'s play setup (moment.pocket '+pk+')');
 /* 3. the reverse: CAMERA on the field, then MENU > SETTINGS > NEW shows it */
 ok(await tapEl('#n3cam'),'tap the field\'s CAMERA');await sleep(300);await p.evaluate(()=>__pp.setSet('style','casual'));ok(await tapEl('#bMenu'),'MENU');await sleep(300);ok(await tapEl('[data-pz="set"]'),'MENU > SETTINGS');await sleep(500);
 const ig=await p.evaluate(()=>({beh:!!document.querySelector('#pzs .n3sg [data-n3cs="classic"].sel'),txt:((document.querySelector('#pzs .n3sg')||{}).textContent||'').replace(/\s+/g,' ').slice(0,80)}));
 ok(ig.beh,'MENU > SETTINGS > NEW shows CAMERA: CLASSIC after the field\'s tap from SIDE (v5.62: BEHIND > SIDE > CLASSIC) '+JSON.stringify(ig));
 ok(errs.length===0,'no page errors '+errs.slice(0,3).join(' | '));
 await b.close();srv.close();console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})().catch(e=>{console.log('FAIL '+e.message);process.exit(1)});
