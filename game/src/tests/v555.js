/* v5.55 (#386, the owner's iPhone photo) NEW on a notched phone, fingers only: at 667x375, 844x390, 852x393 and 932x430 with a 59 px notch on the left, in CASUAL and COACH:
   SNAP overlaps no other button (RUN, PLAY CALL, CHECK, MENU, CAMERA, THROWS), the top is one slim row (the DOWN BOX inside the bar), the 3D field and every button sit inside
   the safe area, and one tap on SNAP snaps. Pictures: /tmp/v555-<style>-<w>.png. Usage: node v555.js [root] */
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const ROOT=path.resolve(process.argv[2]||path.join(__dirname,'..'));let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
const TY={'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css','.png':'image/png','.woff2':'font/woff2'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';let f=path.join(ROOT,u);for(const up of['..','../..'])if(!fs.existsSync(f)&&u.startsWith('/play3d/'))f=path.join(ROOT,up,u);
 if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':TY[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)}).listen(0);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));const NOTCH=59;
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const errs=[];
 const sizes=process.env.SIZES?process.env.SIZES.split(',').map(x=>x.split('x').map(Number)):[[667,375],[844,390],[852,393],[932,430]];const styles=(process.env.STYLES||'casual,coach').split(',');
 for(const sty of styles)for(const [w,h] of sizes){const T=sty+' '+w+'x'+h+': ';
  const c=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,deviceScaleFactor:2});
  await c.addInitScript(s=>{if(!sessionStorage.getItem('s1')){localStorage.setItem('pixelPigskin.style',s);localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.qs','1');localStorage.setItem('pixelPigskin.n3Card','1');sessionStorage.setItem('s1','1')}},sty);
  const p=await c.newPage();p.on('pageerror',e=>errs.push(T+e.message));const cdp=await c.newCDPSession(p);
  const tap=async(x,y)=>{await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await sleep(40);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})};
  const at=sel=>p.evaluate(sel=>{for(const e of document.querySelectorAll(sel)){const r=e.getBoundingClientRect();if(r.width<2||r.height<2||e.closest('[hidden],[data-ctl-off]'))continue;const cs=getComputedStyle(e);if(cs.display==='none'||cs.visibility==='hidden')continue;const x=r.left+r.width/2,y=r.top+r.height/2,t=document.elementFromPoint(x,y);if(t&&!(t===e||e.contains(t)))continue;return{x,y}}return null},sel);
  const tapEl=async sel=>{for(let i=0;i<30;i++){const q=await at(sel);if(q){await tap(q.x,q.y);return true}await sleep(250)}return false};
  await p.goto('http://localhost:'+srv.address().port+'/');await p.waitForFunction(()=>window.__pp);await sleep(800);
  await p.evaluate(n=>{__pp.setInsets({t:0,r:0,b:21,l:n});__pp.newFranchise('OF',0);__pp.openHome()},NOTCH);await sleep(500);   /* the device: a notch and a league */
  await tapEl('[data-tt="qp"]');await sleep(400);await p.evaluate(()=>{__pp.setSet('engine','new');if(__pp.HOME)__pp.renderHome()});await sleep(200);await tapEl('[data-xh="go"]');
  let ready=false;for(let i=0;i<500&&!ready;i++){const g=await p.evaluate(()=>{const g=__pp.G();return g?{m:g.mode,poss:g.poss,r:__pp.N3.ready,bn:!!g.bn}:null});if(g&&(g.m==='kickoff'||g.m==='kickaim')){if(await at('#bPlay'))await tapEl('#bPlay');await sleep(300);continue}ready=!!(g&&g.m==='presnap'&&g.poss==='me'&&g.r&&!g.bn);if(!ready)await sleep(250)}
  await sleep(1500);
  const L=await p.evaluate(()=>{const R=id=>{const e=document.getElementById(id);if(!e||e.hidden||e.closest('[hidden],[data-ctl-off]')||getComputedStyle(e).display==='none'||getComputedStyle(e).visibility==='hidden')return null;const r=e.getBoundingClientRect();return r.width>1?{l:r.left,t:r.top,r:r.right,b:r.bottom}:null};
   const o={};for(const id of['n3snap','bRun','bPlay','bChk','bMenu','n3cam','n3thr','n3flip','gh','dbox','n3gl','bMot','hstrip'])o[id]=R(id);o.W=innerWidth;o.H=innerHeight;o.bh=parseFloat(getComputedStyle(document.getElementById('app')).getPropertyValue('--bh'));return o});
  const over=(a,c2)=>a&&c2&&a.l<c2.r-1&&a.r>c2.l+1&&a.t<c2.b-1&&a.b>c2.t+1;
  ok(ready&&!!L.n3snap,T+'NEW before the snap: SNAP on screen');
  const hits=['bRun','bPlay','bChk','bMenu','n3cam','n3thr','n3flip','bMot','hstrip'].filter(k=>over(L.n3snap,L[k]));
  ok(L.n3snap&&!hits.length&&(L.n3snap.r-L.n3snap.l)>=44&&(L.n3snap.b-L.n3snap.t)>=44,T+'SNAP covers no other button and is 44 px or more ('+(hits.join(',')||'none')+')');
  ok(!L.dbox||L.dbox.b<=L.bh+1,T+'the top is one row: the DOWN BOX sits inside the bar (bar '+L.bh+' px, box bottom '+(L.dbox?Math.round(L.dbox.b):'-')+')');
  ok(L.n3gl&&L.n3gl.l>=NOTCH-1&&Math.abs(L.n3gl.t-L.bh)<=1,T+'the 3D field starts right under the bar and clear of the notch (left '+(L.n3gl&&Math.round(L.n3gl.l))+', top '+(L.n3gl&&Math.round(L.n3gl.t))+')');
  const outs=['n3snap','n3cam','n3thr','bPlay','bRun','bMenu'].filter(k=>L[k]&&(L[k].l<NOTCH-1||L[k].r>L.W+1));ok(!outs.length,T+'every button inside the safe area ('+(outs.join(',')||'all in')+')');
  const tags=await p.evaluate(n=>{const N=__pp.N3,st=N.st;if(!st)return null;const r=N.cv.getBoundingClientRect(),k=N.ov.width/(r.width||1);let out=0,all=0;for(const id of st.targets||[]){const q=st.players.find(x=>x.id===(id&&id.id||id));if(!q)continue;const s=N.v.project(q.x,q.y,2.2);if(!s)continue;all++;const x=r.left+s.x/k;if(x<n)out++}return{out,all}},NOTCH);
  ok(tags&&tags.out===0,T+'no receiver tag sits under the notch ('+JSON.stringify(tags)+')');
  await p.screenshot({path:'/tmp/v555-'+sty+'-'+w+'.png'});
  if(L.n3snap){await tap((L.n3snap.l+L.n3snap.r)/2,(L.n3snap.t+L.n3snap.b)/2);let live=false;for(let i=0;i<40;i++){if(await p.evaluate(()=>__pp.G().mode==='live')){live=true;break}await sleep(100)}ok(live,T+'one tap on SNAP snapped')}
  await c.close()}
 ok(errs.length===0,'no page errors '+errs.slice(0,3).join(' | '));
 await b.close();srv.close();console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})().catch(e=>{console.log('FAIL '+e.message);process.exit(1)});
