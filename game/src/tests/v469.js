/* v4.69 (#153) FIRST IMPRESSION check. usage: node v469.js
   20 QUICK PLAY starts on fresh devices (different seeds): the two jerseys as worn are 45+ apart (delta E, worst of normal / deutan / protan) or
   the opponent wears white; the share tags; PLAY UPRIGHT gone and an upright phone gets only TURN YOUR PHONE SIDEWAYS; a game saved with the old
   upright key on resumes sideways. */
const make=require('./glenv.js'),fs=require('fs');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c)fails++;console.log((c?'ok   ':'FAIL ')+m)};
(async()=>{const html=fs.readFileSync('/home/claude/pp/index.html','utf8');
 ok(/APP_VERSION="(?:[5-9]\.\d\d|4\.(69|[7-9]\d))"/.test(html),'0: version 4.69 or later');
 ok(/property="og:title" content="Pixel Pigskin Football"/.test(html)&&/property="og:image" content="https:\/\/chipperbaily\.github\.io\/pixel-pigskin\/icons\/share\.png"/.test(html)&&/name="twitter:card" content="summary_large_image"/.test(html)&&/og:description/.test(fs.readFileSync('/home/claude/pp/welcome.html','utf8')),'1: link preview tags in index.html and welcome.html (absolute share.png)');
 ok(!/id="tUp"|PLAY UPRIGHT<\/button>/.test(html),'2: no PLAY UPRIGHT button');
 const gaps=[];let white=0;
 for(let s=1;s<=20;s++){const E=make({fresh:true,pre:w=>{w.localStorage.clear();let k=s*7919;w.Math.random=()=>{k=(Math.imul(k,1664525)+1013904223)>>>0;return k/4294967296}}}),{pp}=E;
  pp.xhQuick();const G=pp.G(),me=pp.S().uni||pp.lgUni(pp.S().lg.teams[pp.S().lg.me]),op=G&&G.opp&&G.opp.uni;
  const d=op?pp.jClose(me.jersey.main,op.jersey.main):-1;gaps.push(Math.round(d));if(op&&/^#?f{3,6}$/i.test(String(op.jersey.main).replace('#','')))white++;E.w.close()}
 ok(gaps.every(g=>g>=45),'3: 20 QUICK PLAY starts: every pair 45+ apart as worn (gaps '+gaps.join(' ')+'; white looks '+white+')');
 /* upright */
 {const E=make({pre:w=>{w.localStorage.setItem('pixelPigskin.upright','{"v":1,"on":1}')}}),{pp}=E;ok(pp.upOn()===false,'4: the old UPRIGHT PLAY key is ignored (upOn false)');
  const rows=pp.hsSetBody?pp.hsSetBody('dev',false):'';ok(!/UPRIGHT PLAY/.test(rows),'4: SETTINGS > DEVICE has no UPRIGHT PLAY row');E.w.close()}
 const {chromium}=require('playwright');const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 for(const vp of[{width:390,height:844},{width:844,height:390}]){const c=await b.newContext({viewport:vp,isMobile:true,hasTouch:true});await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.upright','{"v":1,"on":1}')});
  const p=await c.newPage();await p.goto('file:///home/claude/pp/index.html');await p.waitForFunction(()=>window.__pp);
  const r=await p.evaluate(async()=>{const pp=window.__pp,W=ms=>new Promise(r=>setTimeout(r,ms));pp.xhQuick();await W(600);const t=document.getElementById('turn');const wr=document.getElementById('wrap');
   return{turn:!!t&&getComputedStyle(t).display!=='none'&&t.getAttribute('aria-hidden')!=='true',rot:wr?wr.style.transform||'':'',btns:t?[...t.querySelectorAll('button')].map(x=>x.textContent):[]}});
  if(vp.width<vp.height)ok(r.turn&&!/rotate/.test(r.rot)&&!r.btns.includes('PLAY UPRIGHT'),'5: upright phone (old upright key on): only TURN YOUR PHONE SIDEWAYS, no rotated game, buttons '+r.btns.join('/'));
  else ok(!r.turn&&!/rotate/.test(r.rot),'5: sideways phone: the game, unchanged');await c.close()}
 await b.close();console.log(fails?fails+' of '+n+' FAILED':'ALL '+n+' OK');process.exit(fails?1:0)})().catch(e=>{console.log('FAIL v469: '+e.message);process.exit(1)});
