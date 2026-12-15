/* v4.70 (#146) AMBIANCE PACK 3 check. usage: node v470.js */
const {chromium}=require('playwright'),fs=require('fs');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c)fails++;console.log((c?'ok   ':'FAIL ')+m)};
(async()=>{const html=fs.readFileSync('/home/claude/pp/index.html','utf8');ok(+((html.match(/APP_VERSION="([\d.]+)"/)||[])[1])>=4.70,   /* v4.80: numeric, so 4.80+ passes */
 '0: version 4.70 or later');
 ok(!/stkOf|STK_BUILD/.test(fs.readFileSync('/home/claude/pp/engine.js','utf8')),'0: the ambiance is screen code only (not in engine.js)');
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
 const page=async(wx)=>{const c=await b.newContext({viewport:{width:844,height:390}});await c.addInitScript(wx=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','coach');if(wx)localStorage.setItem('pixelPigskin.fieldlook',JSON.stringify({v:2,look:0,mid:0,ez:0,wx}))},wx);
  const p=await c.newPage();await p.goto('file:///home/claude/pp/index.html');await p.waitForFunction(()=>window.__pp);await p.mouse.click(5,5);return{c,p}};
 {const{c,p}=await page(0);
  const r=await p.evaluate(async()=>{const pp=window.__pp,W=ms=>new Promise(r=>setTimeout(r,ms)),o={};const f=pp.stkOf;
   o.t={blow:f({q:1,qLeft:500,me:21,op:0,down:1,los:30,pre:true,kind:'reg'}),blow4:f({q:4,qLeft:300,me:28,op:7,down:3,los:85,pre:true,kind:'reg'}),
    early:f({q:1,qLeft:800,me:0,op:0,down:1,los:25,pre:true,kind:'reg'}),close4:f({q:4,qLeft:400,me:14,op:10,down:2,los:50,pre:true,kind:'reg'}),
    clutch:f({q:4,qLeft:60,me:17,op:17,down:3,los:80,pre:true,kind:'reg'}),po:f({q:4,qLeft:60,me:17,op:17,down:3,los:80,pre:true,kind:'po'}),
    title:f({q:4,qLeft:60,me:17,op:17,down:3,los:80,pre:true,kind:'title'}),ot:f({q:5,qLeft:300,me:20,op:20,down:1,los:40,pre:true,kind:'reg'}),
    titleEarly:f({q:1,qLeft:800,me:0,op:0,down:1,los:25,pre:true,kind:'title'})};
   pp.xhQuick();await W(400);for(let g=0;g<60&&pp.G().mode!=='presnap';g++){if(pp.G().mode==='kickoff')pp.kickDeep();await W(100)}
   const G=pp.G();o.calm=pp.stkBuildWanted();Object.assign(G,{clock:60,me:17,op:17,down:3,fd:G.los+5,los:80});G.los=80;G.fd=85;o.v=pp.stkNow();o.big=pp.stkBuildWanted();
   await W(600);o.beats=pp.STK.beat;pp.snap('pass');await W(200);o.afterSnap=pp.stkBuildWanted();const b0=pp.STK.beat;await W(400);o.beatsAfter=pp.STK.beat-b0;
   localStorage.setItem('pixelPigskin.pres',JSON.stringify({v:1,m:'quick'}));o.quickNote='set';return o});
  const t=r.t;ok(t.blow<.25&&t.early<.25&&t.blow4<=.1,'1: low early or in a blowout ('+[t.blow,t.early,t.blow4].map(x=>x.toFixed(2))+')');
  ok(t.close4>t.early&&t.clutch>=.7&&t.ot>=.7,'1: rising in a close 4th, high in the clutch and OT ('+[t.close4,t.clutch,t.ot].map(x=>x.toFixed(2))+')');
  ok(t.po>t.clutch-1e-9&&t.title>=t.po&&t.titleEarly>t.early+.25,'1: playoffs higher, the title game highest ('+[t.po,t.title,t.titleEarly].map(x=>x.toFixed(2))+')');
  ok(r.calm===null,'2: an early 1st down gets no build');ok(r.big==='off'&&r.v>=.55&&r.beats>0,'2: a tied late 3rd down: the drumline builds ('+r.big+', '+r.v.toFixed(2)+', '+r.beats+' beats)');
  ok(r.afterSnap===null&&r.beatsAfter===0,'2: it stops at the snap');await c.close()}
 /* weather */
 for(const[wx,name]of[[1,'rain'],[0,'clear']]){const{c,p}=await page(wx);
  const r=await p.evaluate(async()=>{const pp=window.__pp,W=ms=>new Promise(r=>setTimeout(r,ms));pp.xhQuick();await W(400);for(let g=0;g<60&&pp.G().mode!=='presnap';g++){if(pp.G().mode==='kickoff')pp.kickDeep();await W(100)}await W(1200);return{wx:pp.wxLook?pp.wxLook():'?',rain:!!pp.STK.rain}});
  ok(name==='rain'?r.wx==='rain'&&r.rain:!r.rain,'3: '+name+' game: rain hiss '+(r.rain?'on':'off')+' (weather '+r.wx+')');await c.close()}
 await b.close();console.log(fails?fails+' of '+n+' FAILED':'ALL '+n+' OK');process.exit(fails?1:0)})().catch(e=>{console.log('FAIL v470: '+e.message);process.exit(1)});
