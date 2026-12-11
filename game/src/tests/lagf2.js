const {chromium}=require('playwright');
const URL=process.argv[2]||'http://localhost:8140/index.html';
const INIT=`(()=>{const raf=window.requestAnimationFrame.bind(window);window.__F={d:[],on:false};window.requestAnimationFrame=cb=>raf(ts=>{const t=performance.now();cb(ts);if(window.__F.on)window.__F.d.push(performance.now()-t)})})()`;
const BOT=`window.__bot=()=>{const pp=window.__pp;let prev='';return setInterval(()=>{const G=pp.G();if(!G)return;const m=G.mode;prev=m;
     if(m==='half'){const b=document.getElementById('bHalf');b&&b.click()}
     else if(m==='patchoice')pp.startKickAim('xp');
     else if(m==='kickaim'){const a=G.ka;pp.kickFire(0,140*Math.min(1,a.dist/a.maxR*1.04))}
     else if(m==='presnap'){if(G.down===4){if(G.los>=55)pp.doKick('fg');else pp.doKick('punt')}else pp.snap(Math.random()<.35?'run':'pass')}
     else if(m==='live'&&G.play&&G.play.phase==='back'&&G.play.type==='pass'&&G.play.t>1.2){let best=null,bd=-1;for(const r of G.recs){let dd=99;for(const d of G.defs)dd=Math.min(dd,Math.hypot(d.x-r.x,d.y-r.y));const sc=dd+(r.x-G.los)*.08;if(sc>bd){bd=sc;best=r}}pp.throwTo(best)}},25)}`;
const st=a=>{a=a.slice().sort((x,y)=>x-y);const n=a.length;return n?{n,avg:+(a.reduce((s,x)=>s+x,0)/n).toFixed(2),p95:+a[Math.floor(n*.95)].toFixed(1),max:+a[n-1].toFixed(1)}:{n:0}};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const run=async(nm,setup,game,secs,left)=>{const c=await b.newContext({viewport:{width:390,height:780},deviceScaleFactor:3,isMobile:true,hasTouch:true});const p=await c.newPage();await p.addInitScript(INIT);await p.goto(URL);await p.waitForTimeout(400);await p.evaluate(BOT);
  await p.evaluate(setup);if(left){await p.evaluate(()=>{const pp=window.__pp;pp.startGame();pp.renderHub()});}const cdp=await c.newCDPSession(p);await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});await p.waitForTimeout(500);
  const d=await p.evaluate(async([game,secs])=>{let iv=0;if(game){window.__pp.startGame();iv=window.__bot()}await new Promise(r=>setTimeout(r,2500));window.__F.d=[];window.__F.on=true;await new Promise(r=>setTimeout(r,secs*1000));window.__F.on=false;clearInterval(iv);return window.__F.d},[game,secs]);
  console.log(nm,JSON.stringify(st(d)));await c.close()};
 const LG=`(()=>{const pp=window.__pp;pp.stdNew(pp.stdDraft('G',{teams:36,conferences:2,divisions:3,games:12,playoff:8}),0);for(let g=0;g<6;g++){const [mp,op]=pp.lgSimMy(false);pp.lgAfterGame(mp>op,mp===op,2,mp,op,'sim')}pp.saveNow();pp.renderHub()})()`;
 const L8=`(()=>{const pp=window.__pp;pp.stdNew(pp.stdDraft('G'),0);pp.renderHub()})()`;
 const NOL=`(()=>{const pp=window.__pp;pp.newFranchise('EX',0);pp.renderHub()})()`;
 await run('league36 hub idle',LG,false,8);
 await run('league36 hub AFTER a game left (G kept)',LG+';0',false,8,true);

 await b.close()})();
