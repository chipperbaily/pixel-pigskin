/* v5.89 (#526) RUN WALK STEPS ALONE: node walkstep.js <index.html> <step.js> [more steps]. Each step gets a fresh page as walkpack.py gives it (844x390, STANDARD, dark, first-run notes done; a touch
   screen when it asks n3CanOffer). About 10 s a step. dropin.js runs the ones a drop brings; walkpack.py needs Python, this doesn't. Red when a step fails, throws, or says nothing at all. */
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');const[,,IDX,...L]=process.argv;let fails=0;
(async()=>{const b=await chromium.launch({executablePath:fs.existsSync('/usr/bin/google-chrome')?'/usr/bin/google-chrome':undefined,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 for(const f of L){const body=fs.readFileSync(f,'utf8'),t=body.includes('n3CanOffer'),c=await b.newContext({viewport:{width:844,height:390},hasTouch:t,isMobile:t}),errs=[];
  await c.addInitScript(()=>{const set=(k,v)=>localStorage.setItem('pixelPigskin.'+k,v);localStorage.clear();set('tut','1');set('fg','1');set('style','standard');set('theme','dark')});
  const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));let R=[];
  try{await p.goto('file://'+path.resolve(IDX));await p.waitForFunction(()=>window.__pp);await p.waitForTimeout(500);
   R=await p.evaluate('(async()=>{const pp=window.__pp,W=ms=>new Promise(r=>setTimeout(r,ms));const R=[];const ok=(c,m)=>R.push([!!c,String(m)]);\n'+body+'\nreturn R})()')}catch(e){R.push([false,'STEP ERROR '+String(e.message).split('\n')[0].slice(0,200)])}
  if(!R.length)R.push([false,'the step checked nothing']);errs.forEach(e=>R.push([false,'page error: '+e]));
  for(const[k,m]of R){if(!k)fails++;console.log((k?'ok   ':'FAIL ')+path.basename(f)+': '+m)}await c.close()}
 await b.close();console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})().catch(e=>{console.log('FAIL '+e.message);process.exit(1)});
