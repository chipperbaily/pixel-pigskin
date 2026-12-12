/* v3.85 (Dec 11, 2026): every SETTINGS card is the same width and left edge on every tab (the DEVICE and LEAGUE cards outside .stgs were the whole iPad width). usage: NODE_PATH=/tmp/nm/node_modules node v385.js */
const {chromium}=require('playwright');const fs=require('fs');const PPV=require('./ver.js');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
(async()=>{ok(PPV.ver('3.85').test(fs.readFileSync('/home/claude/pp/index.html','utf8')),'0: version 3.85');
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 for(const [W,H] of [[1180,820],[820,1180],[844,390],[390,844]]){const c=await b.newContext({viewport:{width:W,height:H},hasTouch:true,isMobile:true});await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','coach');localStorage.setItem('pixelPigskin.upright',JSON.stringify({v:1,on:1}))});
  const p=await c.newPage();await p.goto('file:///home/claude/pp/index.html');await p.waitForFunction(()=>window.__pp);
  const r=await p.evaluate(async()=>{const pp=window.__pp,w=ms=>new Promise(r=>setTimeout(r,ms)),o=[];pp.lgNew(pp.lgMake('W','NFL'),5);await w(200);
   for(const t of['game','disp','dev','lg']){pp.HS.home=false;pp.HS.set=t;pp.openSet();await w(150);for(const e of document.querySelectorAll('#gset .card.stc')){const b=e.getBoundingClientRect();o.push([t,e.dataset.sg,Math.round(b.width),Math.round(b.left)])}}return o});
  const ws=new Set(r.map(x=>x[2])),ls=new Set(r.map(x=>x[3]));
  ok(r.length>=10&&ws.size===1&&ls.size===1,`1: ${W} x ${H}: all ${r.length} SETTINGS cards on the 4 tabs are ${[...ws].join('/')} px wide at x ${[...ls].join('/')}`);await c.close()}
 await b.close();console.log(fails?`${fails} of ${n} FAILED`:`all ${n} passed`);process.exit(fails?1:0)})();
