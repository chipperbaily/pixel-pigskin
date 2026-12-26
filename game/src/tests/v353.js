/* v3.53 (Dec 11, 2026): tablets: a solid top band clear of the iPadOS fade, comfortable margins, the field not enlarged; phones unchanged.
   usage: NODE_PATH=/tmp/nm/node_modules NODE_OPTIONS="--require /home/claude/t/pbpoff.js" node v353.js [index.html]   (OLD=/path/to/v3.52 index for the before/after numbers) */
const {chromium}=require('playwright');const fs=require('fs');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const NEW='file:///home/claude/pp/index.html',OLD=process.env.OLD?'file://'+process.env.OLD:null;
(async()=>{
 const html=fs.readFileSync('/home/claude/pp/index.html','utf8');
 ok(/APP_VERSION="(?:[4-9]\.\d\d|3\.(?:5[3-9]|[6-9]\d))"/.test(html)&&/pp-v1(2[3-9]|[3-9]\d)/.test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'0: version 3.53 or newer');
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const page=async(W,H,url)=>{const ctx=await b.newContext({viewport:{width:W,height:H},hasTouch:true,isMobile:true,deviceScaleFactor:1}),p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e)));
  await p.addInitScript(()=>{try{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','standard')}catch(e){}});
  await p.goto(url||NEW);await p.waitForFunction(()=>window.__pp);await sleep(250);return{p,ctx,errs}};
 const click=(p,t)=>p.evaluate(t=>{const e=[...document.querySelectorAll('#nav button,#app button')].find(x=>x.textContent.trim()===t&&x.getBoundingClientRect().width);if(e)e.click();return!!e},t);
 const nlOpen=async p=>{if(await click(p,'NEW LEAGUE'))return;await p.evaluate(()=>{const b=document.querySelector('#ttl [data-tt=lg]');if(b)b.click()});await sleep(300);await click(p,'NEW LEAGUE')};   /* v5.37 (#310): NEW LEAGUE is behind LEAGUES on HOME since v4.58 */
 const league=async p=>{await p.evaluate(()=>window.__pp.ttlShow(true));await sleep(150);await nlOpen(p);await sleep(350);await click(p,'START LEAGUE');await sleep(2500)};
 /* every visible clickable element and the score/clock text: its box */
 const boxes=p=>p.evaluate(()=>{const vis=e=>{const r=e.getBoundingClientRect();if(r.width<2||r.height<2)return false;const s=getComputedStyle(e);if(s.visibility==='hidden'||s.display==='none'||+s.opacity===0)return false;
   const x=Math.min(innerWidth-1,Math.max(0,r.left+r.width/2)),y=Math.min(innerHeight-1,Math.max(0,r.top+r.height/2)),t=document.elementFromPoint(x,y);return!!t&&(t===e||e.contains(t)||t.contains(e))};
  const L=[...document.querySelectorAll('button,a,input,select,summary,[data-tt],#gh .ab,#gh [id^=ghs],#ghq,#ghc,#ghd')].filter(vis).filter(e=>{const r=e.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight});   /* in view (a list scrolled past the edge is not sitting at the edge) */
  return L.map(e=>{const r=e.getBoundingClientRect();return{t:(e.id||e.textContent||'').trim().slice(0,18),l:Math.round(r.left),r:Math.round(innerWidth-r.right),tp:Math.round(r.top),b:Math.round(innerHeight-r.bottom)}})});
 const band=async p=>{const W=p.viewportSize().width,buf=await p.screenshot({clip:{x:0,y:0,width:W,height:40}});   /* real pixels: a pseudo-element band is not seen by elementFromPoint */
  return p.evaluate(async b64=>{const im=new Image();im.src='data:image/png;base64,'+b64;await im.decode();const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d');x.drawImage(im,0,0);
   const out=[];for(const fx of [0.02,0.1,0.3,0.5,0.7,0.9,0.98])for(const y of [4,20,36]){const d=x.getImageData(Math.floor(im.width*fx),y,1,1).data;out.push('rgb('+d[0]+','+d[1]+','+d[2]+')')}return out},buf.toString('base64'))};
 const check=(bx,H,tag)=>{const bad=[];for(const e of bx){if(e.tp<44)bad.push(tag+' top '+e.t+' '+e.tp);if(e.l<20||e.r<20||e.b<20)bad.push(tag+' edge '+e.t+' '+[e.l,e.r,e.b].join('/'))}return bad};
 for(const [W,H] of [[1024,768],[1180,820],[820,1180],[1366,1024]]){const {p,ctx,errs}=await page(W,H);const bad=[],bands=[];
  await p.evaluate(()=>window.__pp.ttlShow(true));await sleep(250);bad.push(...check(await boxes(p),H,'HOME'));bands.push(await band(p));
  await league(p);bad.push(...check(await boxes(p),H,'LEAGUE'));bands.push(await band(p));
  await click(p,'SETTINGS');await sleep(400);bad.push(...check(await boxes(p),H,'SETTINGS'));bands.push(await band(p));
  await click(p,'NEXT GAME');await sleep(300);await click(p,'PLAY GAME');await sleep(300);
  await p.evaluate(()=>{const pp=window.__pp,G=pp.G();for(let k=0;k<4000&&!(G.mode==='presnap'&&G.poss==='me');k++)pp.update(.05);pp.render()});await sleep(400);
  bad.push(...check(await boxes(p),H,'GAME'));bands.push(await band(p));
  const solid=bands.every(c=>c.every(x=>x===c[0]));   /* each screen: one opaque color across the band (the screen's own top color) */
  ok(!bad.length,'1: '+W+'x'+H+': nothing clickable and no score or clock in the top 44 px, nothing closer than 20 px to the left, right or bottom '+bad.slice(0,6).join(' | '));
  ok(solid,'2: '+W+'x'+H+': the top band is one solid color on HOME, a league screen, SETTINGS and the game '+JSON.stringify(bands));
  ok(!errs.length,'3: no page errors '+errs.slice(0,1));await ctx.close()}
 /* the field: its shape and size, before (v3.52) and after */
 const field=async(W,H,url)=>{const {p,ctx}=await page(W,H,url);await league(p);await click(p,'PLAY GAME');await sleep(300);
  const r=await p.evaluate(()=>{const pp=window.__pp,G=pp.G();for(let k=0;k<4000&&!(G.mode==='presnap'&&G.poss==='me');k++)pp.update(.05);const c=document.getElementById('c').getBoundingClientRect(),gh=document.getElementById('gh').getBoundingClientRect();
   return{w:Math.round(c.width),h:Math.round(c.height),top:Math.round(c.top),bot:Math.round(innerHeight-c.bottom),ghb:Math.round(gh.bottom),k:+(c.width/document.getElementById('c').width).toFixed(3)}});await ctx.close();return r};
 for(const [W,H] of [[1024,768],[1180,820]]){const a=await field(W,H);const o=OLD?await field(W,H,OLD):null;
  console.log('   field '+W+'x'+H+': now '+a.w+'x'+a.h+' px (scale '+a.k+'), top '+a.top+', bottom gap '+a.bot+(o?'; v3.52 '+o.w+'x'+o.h+' (scale '+o.k+'), top '+o.top+', bottom gap '+o.bot:''));
  ok(a.top>=a.ghb&&a.bot>=0&&(!o||a.k>=o.k-1e-6),'4: '+W+'x'+H+': the field sits under the banner, keeps its shape, players not smaller than v3.52')}
 /* phones: positions as v3.52 */
 if(OLD)for(const [W,H] of [[390,844],[844,390],[667,375]]){const pos=async url=>{const {p,ctx}=await page(W,H,url);await p.evaluate(()=>window.__pp.ttlShow(true));await sleep(250);const pz=a=>a.map(e=>[e.l,e.r,e.tp,e.b]);const h=pz(await boxes(p));await league(p);const l=pz(await boxes(p));await ctx.close();return JSON.stringify([h,l])};   /* positions only (team names are random) */
  const a=await pos(NEW),o=await pos(OLD);ok(a===o,'5: phone '+W+'x'+H+': HOME and the league screen match v3.52 button for button')}
 await b.close();console.log(fails?'FAILED '+fails+' of '+n:'ALL '+n+' CHECKS PASSED');process.exit(fails?1:0)})();
