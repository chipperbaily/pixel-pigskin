/* v3.59 (Dec 11, 2026) DEFENSE PICK (down & distance first, AUTO shows its call) + CALL PLAY with the play name on the button.
   usage: NODE_PATH=/tmp/nm/node_modules node v359.js   (the online part uses olstub.js on :8177 and serves the game on :8176) */
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');const {startStub,installFake}=require('./olstub');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const ROOT='/home/claude/pp',FILE='file:///home/claude/pp/index.html',URL='http://localhost:8176/index.html',SP=8177;
(async()=>{
 ok(/APP_VERSION="(?:[4-9]\.\d\d|3\.(?:59|[6-9]\d))"/.test(fs.readFileSync(ROOT+'/index.html','utf8')),'0: version 3.59 or newer');
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const page=async(W,H,url,ctxo)=>{const c=ctxo||await b.newContext({viewport:{width:W,height:H},hasTouch:true,isMobile:true,deviceScaleFactor:1});
  await c.addInitScript(()=>{window.__ppIce=[];try{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','coach')}catch(e){}});
  const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));await p.goto(url||FILE);await p.waitForFunction(()=>window.__pp);return{c,p,errs}};
 const game=p=>p.evaluate(()=>{const pp=window.__pp;pp.newFranchise('AUTOC',0);pp.S().dfx='basic';pp.openExh();document.querySelector('[data-ex="go"]').click();let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2)});
 const biggest=p=>p.evaluate(()=>{const e=document.getElementById('dcs');let best=null,bz=0;for(const x of e.querySelectorAll('*')){if(!x.childNodes.length||![...x.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))continue;const q=x.getBoundingClientRect();if(!q.width||q.bottom<0||q.top>innerHeight)continue;const z=parseFloat(getComputedStyle(x).fontSize);if(z>bz||(z===bz&&x.classList.contains('dcdd'))){bz=z;best=x}}
  return{cls:best&&best.className,txt:best&&best.textContent.trim(),z:bz,sit:(e.querySelector('.dcsit')||{}).textContent||''}});
 /* 1 Coach: down & distance is the largest text; your / their wording; AUTO shows its call and CALL IT matches */
 for(const [W,H] of [[844,390],[390,844]]){const {c,p,errs}=await page(W,H);await game(p);
  await p.evaluate(()=>{const pp=window.__pp;pp.G().me=0;pp.G().op=7;pp.dcAsk(70)});await sleep(250);
  const r=await biggest(p);ok(/dcdd/.test(r.cls||'')&&/1ST & 10/.test(r.txt),W+'x'+H+' coach: the largest text is the down & distance "'+r.txt+'" ('+r.z+' px)');
  ok(/^at your 30 · down 7/.test(r.sit),W+'x'+H+' the line under it: "'+r.sit+'"');
  const a=await p.evaluate(()=>{const e=document.getElementById('dcs'),au=e.querySelector('[data-dc=auto]');return{card:au.textContent,svg:!!au.querySelector('svg'),go:e.querySelector('.dcbar [data-dc=go]').textContent,tag:[...e.querySelectorAll('.dcsg')].map(x=>x.closest('[data-dc]').dataset.dc),id:window.__pp.dcAutoPick()}});
  ok(/AUTO: [A-Z0-9]/.test(a.card)&&a.svg&&/CALL IT: AUTO \(.+\)/.test(a.go)&&a.tag.length===1&&a.tag[0]===a.id,W+'x'+H+' AUTO card "'+a.card.slice(0,30)+'" with its diagram; "'+a.go+'"; AUTO PICK tag on '+a.tag);
  ok(!errs.length,W+'x'+H+' no page errors '+errs.slice(0,1));await c.close()}
 /* 2 Coach: 50 snaps, the AUTO call shown is the call played */
 {const {c,p}=await page(844,390);await game(p);
  const r=await p.evaluate(async()=>{const pp=window.__pp,G=pp.G,bad=[];let k=0;
   for(let i=0;i<50;i++){const g=G();g.me=(i*3)%28;g.op=(i*5)%31;g.half=false;g.ot=false;g.clock=g.qLen*4-5-(i%5)*20;pp.dcAsk(10+(i*13)%80);const shown=document.querySelector('#dcs [data-dc=auto] b').textContent.replace('AUTO: ','');
    pp.dcGo();let t=0,txt='';while(t++<400){const g2=G();txt=(g2&&g2.bn&&(g2.bn.sub||''))+' '+(document.getElementById('pbp')||{}).textContent;if(/YOU CALLED /.test(txt))break;pp.update(.05)}
    const m=/YOU CALLED (.+?) - THEY/.exec(txt);if(m){k++;if(m[1]!==shown)bad.push([shown,m[1]])}
    let q=0;while(G().mode!=='presnap'&&G().mode!=='over'&&q++<3000)pp.update(.2);if(G().mode==='over')break}
   return{k,bad}});
  ok(r.k>=50&&!r.bad.length,'2: coach: over '+r.k+' drives the AUTO call shown is the call played '+JSON.stringify(r.bad.slice(0,3)));await c.close()}
 /* 3 CALL PLAY: the name on the button, no SUGGESTED box, never over a player; banners stacked */
 for(const [W,H] of [[844,390],[667,375],[1180,820]])for(const flip of [false,true]){const {c,p}=await page(W,H);
  await p.evaluate(f=>{localStorage.setItem('pixelPigskin.style','coach')},flip);await game(p);
  const r=await p.evaluate(async flip=>{const pp=window.__pp,G=pp.G();if(!!G.flip!==flip){pp.S().flip=flip}pp.setPresnap&&pp.setPresnap();await new Promise(r=>setTimeout(r,300));pp.update(.01);
   const b=document.getElementById('bPlay'),cc=document.getElementById('cc'),o=pp.ovTest();
   return{txt:b.innerText.replace(/\n/g,' | '),lines:b.querySelector('.bpn')?Math.round(b.querySelector('.bpn').getBoundingClientRect().height/parseFloat(getComputedStyle(b.querySelector('.bpn')).lineHeight)):0,cc:cc.classList.contains('hide')||getComputedStyle(cc).display==='none',side:o.cbs,hits:o[o.cbs],flip:!!pp.G().flip,
    fit:b.getBoundingClientRect().right<=innerWidth&&b.getBoundingClientRect().bottom<=innerHeight}},flip);
  ok(/^CALL PLAY \| [A-Z]/.test(r.txt)&&!/SUGGESTED/.test(r.txt)&&r.cc&&r.lines<=2&&r.fit,W+'x'+H+(r.flip?' flipped':'')+': the button reads "'+r.txt+'", no SUGGESTED box');
  ok(r.hits===0,W+'x'+H+(r.flip?' flipped':'')+': the button ('+r.side+') covers no player\'s starting spot');
  await c.close()}
 {const {c,p}=await page(844,390);await game(p);
  const r=await p.evaluate(()=>{const pp=window.__pp,G=pp.G();G.down=4;G.rev={n:'0 BLITZ',l:null,d:1};const out=[];
   for(const yy of [null,0,4,8,32,36,40,44,48,52]){if(yy!=null)[...G.recs,G.qb,...G.ol,...G.defs].forEach((e,i)=>{e.y=yy+(i%3)});pp.render();const o=pp.ovTest(),top=o.hn.some(q=>q[1]<o.ft+30);out.push({yy,top,rev:o.rev})}return out});
  ok(r.every(x=>!(x.top&&x.rev))&&r.some(x=>x.top)&&r.some(x=>x.rev),'4: the 4th-down tip and THEIR LAST CALL never share the top line (the tip wins) '+JSON.stringify(r));await c.close()}
 /* 5 online: the pick screen and the AUTO pick (link off: the room path) */
 {const web=http.createServer((q,r)=>{const u=decodeURIComponent((q.url||'/').split('?')[0]),f=path.join(ROOT,u==='/'?'index.html':u);if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':f.endsWith('.html')?'text/html':'text/javascript'});fs.createReadStream(f).pipe(r)});
  await new Promise(r=>web.listen(8176,r));const {srv,S}=await startStub(SP);
  const mk=async(W,H)=>{const c=await b.newContext({viewport:{width:W,height:H},hasTouch:true,isMobile:true,deviceScaleFactor:1});await installFake(c,SP);await c.addInitScript(()=>{window.__ppNoLink=true});return page(W,H,URL,c)};
  for(const [W,H,timeout] of [[844,390,false],[667,375,false],[844,390,true]]){
   const A=await mk(W,H),B=await mk(W,H);for(const X of [A,B])await X.p.evaluate(()=>{const pp=window.__pp;pp.openMenu();pp.HOME.tab='ex';pp.XH.on=true;pp.renderHome()});
   await A.p.click('[data-ol=create]');await A.p.waitForFunction(()=>window.__pp.OL.on&&window.__pp.OL.code,null,{timeout:10000});const code=await A.p.evaluate(()=>window.__pp.OL.code);
   await B.p.fill('#olin',code);await B.p.click('[data-ol=join]');await B.p.waitForSelector('[data-ol=joingo]');await B.p.click('[data-ol=joingo]');await B.p.waitForFunction(()=>window.__pp.OL.on,null,{timeout:10000});
   await A.p.waitForFunction(()=>{const b=document.querySelector('[data-ol=start]');return b&&!b.disabled},null,{timeout:10000});await A.p.click('[data-ol=start]');
   for(const X of [A,B])await X.p.waitForFunction(()=>{const d=window.__pp.OL.room;return d&&d.phase==='pick'},null,{timeout:10000});
   const def=await A.p.evaluate(()=>window.__pp.OL.room.st.po===window.__pp.OL.seat)?B:A;await def.p.waitForFunction(()=>window.__pp.dc().on,null,{timeout:8000}).catch(async e=>{console.log('DBG',await def.p.evaluate(()=>{const pp=window.__pp;return JSON.stringify({vk:pp.OL.vk,mode:pp.G()&&pp.G().mode,scr:pp.UI&&pp.UI.scr,turn:document.body.className,ol:(document.getElementById('ol')||{}).innerText})}));throw e});await sleep(300);
   const r=await biggest(def.p);ok(/dcdd/.test(r.cls||'')&&/1ST & 10/.test(r.txt)&&/^at (your|their) \d+/.test(r.sit)&&/Pick in \d+/.test(r.sit),W+'x'+H+' online: "'+r.txt+'" is the largest text; "'+r.sit+'"');
   const shown=await def.p.evaluate(()=>({id:window.__pp.dcAutoPick(),card:document.querySelector('#dcs [data-dc=auto] b').textContent}));
   if(timeout)await def.p.evaluate(()=>{const pp=window.__pp;pp.OL.pickAt=Date.now()-31000;pp.olTick()});else await def.p.evaluate(()=>window.__pp.dcGo());
   let pk=null;for(let i=0;i<40&&!pk;i++){await sleep(150);const d=S.docs.get('rooms/'+code);pk=d&&d.data&&d.data.pk}
   ok(pk&&pk.d===shown.id,W+'x'+H+' online'+(timeout?' (the 30 s timer ran out)':'')+': the defense sent is the AUTO call shown ('+shown.card+' = '+(pk&&pk.d)+')');
   for(const X of [A,B])await X.c.close()}
  srv.close();web.close()}
 await b.close();console.log(fails?'FAILED '+fails+' of '+n:'ALL '+n+' CHECKS PASSED');process.exit(fails?1:0)})().catch(e=>{console.log('CRASH',e&&e.stack||e);process.exit(1)});
