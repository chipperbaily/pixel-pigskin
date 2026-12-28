/* v5.91 (#439 stage C1): the TRAINING ROOM on GRIDIRON, by touch: RUN PLAYS plays the pack (SPRITES and 3D), the picked defense every snap, the tips and AGAIN, FORMATION, CHANGE; FLIP SIDES and the quiz stay PIXEL;
   DONE gives everything back; ENGINE: PIXEL is as before. Usage: node v591t.js [page dir with play3d] */
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const ROOT=path.resolve(process.argv[2]||path.join(__dirname,'..'));let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++;return !!c};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';let f=path.join(ROOT,u);for(const up of['..','../..'])if(!fs.existsSync(f)&&u.startsWith('/play3d'))f=path.join(ROOT,up,u);if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}
 r.writeHead(200,{'Content-Type':{'.html':'text/html','.js':'text/javascript','.json':'application/json'}[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)}).listen(0);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 for(const[eng,look]of[['new','spr'],['new','3d'],['classic','spr']]){const nm=eng==='new'?'GRIDIRON '+look:'PIXEL';
  const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});await c.addInitScript(([e,l])=>{window.__TITLE=1;for(const[k,v]of Object.entries({tut:'1',fg:'1',n3Card:'1',style:'standard',engine:e,n3Look:l,n3Pass:'PULL'}))localStorage.setItem('pixelPigskin.'+k,v)},[eng,look]);
  const p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));const ev=(f,a)=>p.evaluate(f,a);
  await p.goto('http://localhost:'+srv.address().port+'/');await p.waitForFunction(()=>window.__pp);await p.evaluate(()=>window.__pp.setSet("n3pass","BUTTONS"));/* v5.93 (#604): PULL has no SNAP and has a BULLET button: v604.js */await sleep(700);
  const st=()=>ev(()=>{const G=__pp.G(),T=__pp.TRN,N=__pp.N3;return{g:!!G,m:G&&G.mode,trn:!!(G&&G.trn),eng:G&&G.eng||'',dfo:!!(G&&G.dfo),def:G&&G.def&&G.def.id,play:T.play,fb:__pp.PEN.fb,why:JSON.stringify(__pp.PEN.why),r:N.ready,n:T.n,last:T.last,los:G&&G.los,dn:G&&G.down}});
  const until=async(f,ms=15000)=>{const t=Date.now();while(Date.now()-t<ms){const s=await st();if(f(s))return s;await sleep(80)}return null};
  const tap=async q=>{const h=await p.$(q);if(!h)return false;const b=await h.boundingBox();if(!b)return false;await p.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);await sleep(120);return true};
  const up=s=>s.trn&&s.m==='presnap'&&(s.eng!=='new'||s.r);
  await ev(()=>{const T=__pp.TRN;T.play='SUG';T.def='c3';T.vary=false;T.spot='25';T.flip=false;const n=__pp.pbList().find(q=>!q.run);T.play=n.name;__pp.trnOpen('ex')});await sleep(200);await tap('[data-trn="go"]');
  let s=await until(up,60000);if(!ok(s&&(s.eng==='new')===(eng==='new')&&(eng!=='new'||await ev(()=>__pp.N3.look)===look),`${nm}: RUN PLAYS lines up on the right engine (${s&&s.eng||'PIXEL'})`)){await p.screenshot({path:'/tmp/v591t-x.png'});await c.close();continue}
  ok(s.los===25&&s.dn===1,`${nm}: at the spot from the first snap, no kickoff first (${s.los})`);
  await sleep(1200);await p.screenshot({path:`/tmp/v591t-${eng}-${look}-line.png`});
  const snap=async()=>{const s0=await st();if(eng==='new')await tap('#n3snap');else await ev(()=>{const pp=__pp;pp.INP.snap('pass')});await until(x=>x.m==='live',3000);await sleep(1300);await p.keyboard.press('1');const e=await until(x=>x.m==='trnw',20000);return e&&e.n===s0.n+1?e:null};
  const defs=new Set();let runs=0;for(let i=0;i<4;i++){const e=await snap();if(!e)break;runs++;defs.add(e.def);if(!i){await sleep(700);await p.screenshot({path:`/tmp/v591t-${eng}-${look}-end.png`});const t=await ev(()=>(document.getElementById('trnb')||{}).textContent||'');ok(/AGAIN/.test(t)&&t.length>20,`${nm}: the tips: ${t.slice(0,110)}`)}
   await tap('[data-trn="again"]');const a=await until(up);if(!a||a.los!==25||a.dn!==1){ok(false,`${nm}: AGAIN goes back to the spot ${JSON.stringify(a)}`);break}}
  s=await st();ok(runs===4&&s.fb===0,`${nm}: four plays, each ends in the training bar, none fell back to PIXEL (${s.fb} ${s.why})`);ok(defs.size===1&&defs.has('c3'),`${nm}: the picked defense every time (${[...defs]})`);
  if(await p.$('[data-trn="fmx"]')){const a=(await st()).play;await tap('[data-trn="fmx"]');await sleep(300);const z=await st();ok(z.play!==a&&z.m==='presnap',`${nm}: FORMATION changes it on the line (${a} > ${z.play})`);ok(!!(await snap()),`${nm}: and it runs`);await tap('[data-trn="again"]');await until(up)}
  /* a run, and a defense that changes */
  await ev(()=>{__pp.TRN.play=__pp.pbList().find(q=>q.run&&!/READ|WING/.test(q.name)).name;__pp.TRN.def='c1';__pp.trnAgain()});await until(up);await sleep(300);if(eng==='new')await tap('#n3snap');else await ev(()=>__pp.INP.snap('run'));const rn=await until(x=>x.m==='trnw',20000);ok(rn&&rn.def==='c1',`${nm}: a run against another defense (${rn&&rn.def}, ${rn&&JSON.stringify(rn.last)})`);
  /* CHANGE > FLIP SIDES */
  await tap('[data-trn="chg"]');await sleep(150);await tap('[data-trn="flip"][data-v="1"]');await sleep(150);await tap('[data-trn="go"]');const f=await until(x=>x.dfo,8000);ok(f&&f.eng!=='new',`${nm}: FLIP SIDES plays on PIXEL`);if(eng==='new'&&look==='spr')ok(/FLIP SIDES/.test(await ev(()=>localStorage.getItem('pixelPigskin.n3Told')||'')),`${nm}: and says so once`);await sleep(300);await p.screenshot({path:`/tmp/v591t-${eng}-${look}-flip.png`});
  await ev(()=>__pp.trnLeave(false));await sleep(300);
  {await ev(()=>{__pp.TRN.flip=false;__pp.trnOpen('ex')});await sleep(150);const px=await ev(()=>document.querySelectorAll('.trp .dsgf svg *').length);ok(px>6,`${nm}: the play's picture is drawn with no league open (${px} parts)`);await ev(()=>{const e=document.getElementById('trno');if(e)e.remove()})}const l=await ev(()=>({g:!!__pp.G(),on:__pp.TRN.on,n3:document.getElementById('app').classList.contains('n3on'),q:__pp.qt&&__pp.qt()?JSON.stringify(__pp.qt().m):'{}'}));ok(!l.g&&!l.on&&!l.n3,`${nm}: DONE closes it, the field too`);console.log('     quiet: '+l.q);
  ok(!errs.length,`${nm}: no page errors ${errs.slice(0,2).join(' | ')}`);await c.close()}
 console.log(fails?fails+' FAILED':'ALL OK');await b.close();srv.close();process.exit(fails?1:0)})().catch(e=>{console.log('FAIL '+e.stack);process.exit(1)});
