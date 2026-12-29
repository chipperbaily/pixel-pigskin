/* v2.73 check (Nov 30, 2026): the lag fixes. Real Chrome on file:///home/claude/pp/index.html, 844 x 390 at pixel ratio 3 (a modern phone).
   (1) the figure layer is capped at 3 device pixels per game unit (it was 4.05 here: a 2.8 million pixel layer redrawn every frame)
   (2) slow play steps the layer down (15% of 120 frames over 25 ms: 3/4 resolution, at most 3 times, never below 1.5); fast play and non-measurements (over 250 ms) do nothing
   (3) with no game on the screen the blank canvas is painted once, not every frame
   (4) the REPORT has FRAMES IN GAME and FIGURE DETAIL lines
   usage: node v273.js */
const {chromium}=require('playwright');
let pass=0,fail=0;const check=(n,ok,x)=>{if(ok)pass++;else{fail++;console.log('FAIL',n,x===undefined?'':JSON.stringify(x))}};
const FONT="@font-face{font-family:'Press Start 2P';font-weight:400;src:url(file:///home/claude/pwa/fonts/press-start-2p-latin-400-normal.woff2) format('woff2')}";
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const page=async()=>{const ctx=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:3});const p=await ctx.newPage();p.on('pageerror',e=>{fail++;console.log('PAGEERR',e.message)});
  await p.addInitScript(()=>{window.__PBPOFF=true;window.__fr=0;const f=CanvasRenderingContext2D.prototype.fillRect;CanvasRenderingContext2D.prototype.fillRect=function(...a){if(this.canvas&&this.canvas.id==='c')window.__fr++;return f.apply(this,a)}});
  await p.goto('file:///home/claude/pp/index.html');await p.addStyleTag({content:FONT});await p.waitForTimeout(500);p.ctx=ctx;return p};
 const p=await page();
 /* (3) no game: the blank is painted once */
 {await p.waitForTimeout(300);const a=await p.evaluate(()=>window.__fr);await p.waitForTimeout(700);const c=await p.evaluate(()=>window.__fr);
  check('no game: the main canvas is not refilled every frame ('+(c-a)+' fills in 0.7 s)',c-a<=2,{a,c});
  const g=await p.evaluate(()=>!!__pp.G());check('no game is on the screen in this check',!g)}
 /* (1) the cap */
 await p.evaluate(()=>{const pp=__pp;pp.lgNew(pp.lgMake('SPD','NFL'),1);pp.startGame();for(let i=0;i<400&&pp.G().mode!=='presnap';i++)pp.update(.5)});await p.waitForTimeout(700);
 const r1=await p.evaluate(()=>({cap:__pp.FIG.cap,R:__pp.FIG.R,down:__pp.FIG.down}));
 check('the figure layer cap starts at 3',r1.cap===3,r1);check('the figure layer is at most 3 device pixels per game unit (was 4.05 at this size)',r1.R<=3.001&&r1.R>=1,r1);
 /* (2) the step down */
 /* v6.29 (#666): the smaller size waits for the next frame outside a live play (FIG.due, ps.js figTick), so the test lets frames run before it reads R */
 const tick=l=>p.evaluate(l=>{const pp=__pp;if(l.rs){pp.PERF.w=0;pp.PERF.ws=0;pp.PERF.settle=0}for(let i=0;i<l.n;i++)pp.perfTick(l.every?(i%l.every===0?40:16.7):l.ms);return{down:pp.FIG.down,R:pp.FIG.R,cap:pp.FIG.cap}},l),shown=async d=>{await p.waitForFunction(()=>!__pp.FIG.due,null,{timeout:5000}).catch(()=>{});return{down:d.down,...await p.evaluate(()=>({R:__pp.FIG.R,cap:__pp.FIG.cap}))}};
 const r2={};r2.fast=await shown(await tick({rs:1,n:600,ms:16.7}));r2.paused=await shown(await tick({rs:1,n:200,ms:400}));   /* 400 ms frames are not measurements */
 r2.R0=r2.paused.R;r2.few=await shown(await tick({rs:1,n:121,every:5}));   /* 20% over 25 ms: slow */
 r2.settled=await tick({n:30,ms:40});   /* settling frames after a step are skipped */
 for(let k=0;k<6;k++)r2.end=await shown(await tick({n:200,ms:40}));
 check('fast frames do not change anything',r2.fast.down===0&&Math.abs(r2.fast.R-r1.R)<.001,r2.fast);
 check('frames over 250 ms (tab switch, pause) are not counted',r2.paused.down===0,r2.paused);
 check('20% slow frames step the layer down once, to about 3/4 of the resolution',r2.few.down===1&&r2.few.R<r2.R0*.8&&r2.few.R>r2.R0*.7,r2);
 check('settling frames after a step are skipped',r2.settled.down===1,r2.settled);
 check('it steps down at most 3 times and never below 1.5',r2.end.down<=3&&r2.end.R>=1.499,r2.end);
 /* (4) report */
 const rep=await p.evaluate(()=>__pp.buildReport());
 check('REPORT has FRAMES IN GAME',/FRAMES IN GAME: \d+ FRAMES, AVERAGE [\d.]+ MS/.test(rep),rep.slice(0,200));
 check('REPORT has FIGURE DETAIL with the steps',/FIGURE DETAIL: CAP [\d.]+, NOW [\d.]+, STEPPED DOWN \d TIMES/.test(rep));
 await p.ctx.close();await b.close();console.log(fail?'v273: '+fail+' FAIL, '+pass+' pass':'v273: all '+pass+' checks pass');process.exit(fail?1:0)})();
