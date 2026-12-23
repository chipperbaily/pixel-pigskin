/* v4.62 (#142) PERFORMANCE BUDGET. usage: node perf.js [index.html] [--set]
   Measures (1) the size of index.html and engine.js, (2) start time: from page start to the start-up screen going away (ppBoot.done), in
   headless Chrome with the CPU slowed 4x, median of 7 cold loads (v4.86; was 3), (3) frame time: a QUICK PLAY driven for 10 s (runs, kicks), the game's own
   frame counter (PERF: average ms and % of frames over 25 ms). The budget (perf-budget.json) is the Dec 14 numbers + 10%. Over budget prints
   WARN (the release report shows it); it never fails the run. --set writes today's numbers + 10% as the new budget (only when the owner agrees). */
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
/* v5.43 (#337): by default it measures the RELEASE copy (../rel/index.html, what a phone downloads) when there is one, else the full page. The budget is on
   downKB, the gzip size of the page a phone fetches to start (the sounds come after start, in their own file: sndKB, reported, not budgeted), on start and on frames. */
const REL=path.join(__dirname,'..','rel','index.html');
const IDX=(process.argv[2]&&!/^--/.test(process.argv[2]))?process.argv[2]:(fs.existsSync(REL)?REL:'/home/claude/pp/index.html'),SET=process.argv.includes('--set');
const BUD=path.join(__dirname,'perf-budget.json');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const fresh=async(slow)=>{const c=await b.newContext({viewport:{width:844,height:390}});
  await c.addInitScript(()=>{try{localStorage.clear()}catch(e){}localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');
   Object.defineProperty(window,'ppBoot',{configurable:true,get(){return this.__pb},set(v){const d=v.done;v.done=function(){if(!window.__bootMs)window.__bootMs=performance.now();return d.apply(this,arguments)};this.__pb=v}})});
  const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));
  if(slow){const s=await c.newCDPSession(p);await s.send('Emulation.setCPUThrottlingRate',{rate:4})}
  await p.goto('file://'+IDX);await p.waitForFunction(()=>window.__bootMs,null,{timeout:120000});return{c,p,errs}};
 const ENG=[path.join(path.dirname(IDX),'engine.js'),path.join(__dirname,'..','engine.js')].find(f=>fs.existsSync(f)),gzK=f=>Math.round(require('zlib').gzipSync(fs.readFileSync(f),{level:9}).length/1024);
 const SNDF=fs.readdirSync(path.dirname(IDX)).find(f=>/^snd-[0-9a-f]{8}\.json$/.test(f));
 const out={sizeKB:Math.round(fs.statSync(IDX).size/1024),downKB:gzK(IDX),sndKB:SNDF?gzK(path.join(path.dirname(IDX),SNDF)):0,engineKB:ENG?Math.round(fs.statSync(ENG).size/1024):0};
 const st=[];for(let i=0;i<7;i++){const{c,p}=await fresh(true);st.push(Math.round(await p.evaluate(()=>window.__bootMs)));await c.close()}
 st.sort((a,b)=>a-b);out.startMs=st[3];   /* v4.86 (#204): median of 7 (was 3) */
 {const{c,p,errs}=await fresh(false);
  const r=await p.evaluate(async()=>{const pp=window.__pp,W=ms=>new Promise(r=>setTimeout(r,ms));pp.xhQuick();await W(500);
   const P=pp.PERF;let t0=performance.now();P.n=0;P.sum=0;P.max=0;P.s25=0;P.s50=0;
   while(performance.now()-t0<10000){const G=pp.G();if(!G)break;
    try{if(G.mode==='kickoff')pp.kickDeep();else if(G.mode==='presnap')pp.snap(G.down===4?'pass':'run');else if(G.mode==='patchoice')pp.startKickAim('xp');
     else if(G.mode==='kickaim')pp.kickFire(0,120);else if(G.mode==='half'){const h=document.getElementById('bHalf');if(h)h.click()}}catch(e){}
    await W(120)}
   return{n:P.n,avg:P.n?P.sum/P.n:0,s25:P.n?P.s25/P.n:0,max:P.max}});
  out.frameMs=Math.round(r.avg*10)/10;out.over25=Math.round(r.s25*1000)/10;out.frames=r.n;out.errors=errs.length;await c.close()}
 await b.close();
 console.log('PERF: '+path.relative(path.join(__dirname,'..','..'),IDX)+' '+out.sizeKB+' KB, download '+out.downKB+' KB gzip (+ sounds '+out.sndKB+' KB after start), engine.js '+out.engineKB+' KB, start '+out.startMs+' ms (CPU 4x slower, median of '+st.join('/')+'), frame '+out.frameMs+' ms average ('+out.over25+'% over 25 ms, '+out.frames+' frames), page errors '+out.errors);
 if(SET||!fs.existsSync(BUD)){const B={made:new Date(Date.now()-5*3600e3).toISOString().slice(0,10),from:out,downKB:Math.ceil(out.downKB*1.1),startMs:Math.ceil(out.startMs*1.1),frameMs:Math.ceil(out.frameMs*11)/10};fs.writeFileSync(BUD,JSON.stringify(B,null,1)+'\n');console.log('budget written: '+JSON.stringify(B))}
 const B=JSON.parse(fs.readFileSync(BUD,'utf8'));let warn=0;
 for(const[k,u]of[['downKB','KB'],['sizeKB','KB'],['startMs','ms'],['frameMs','ms']]){if(B[k]==null)continue;const over=out[k]>B[k];if(over)warn++;console.log((over?'WARN ':'ok   ')+k+' '+out[k]+' '+u+' (budget '+B[k]+')')}
 if(out.errors){warn++;console.log('WARN page errors during the frame test: '+out.errors)}
 console.log(warn?'PERF BUDGET: '+warn+' WARN':'PERF BUDGET OK');process.exit(0)})().catch(e=>{console.log('FAIL perf: '+e.message);process.exit(1)});
