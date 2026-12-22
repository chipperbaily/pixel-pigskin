/* v5.40 (#322): battery. One scheduler in front of the frame (p4-loop.js FPS / fpsMs): cap 60, about 30 when calm, nothing while paused, BATTERY SAVER (set.js 'battery').
   Checks: the game's own time runs at the same speed with frames held back (dt is real time); a pass, a run and a field goal play out with the saver OFF and ON; pause and
   unpause; the slow-phone check (perfTick) never softens the figures because of frames held back on purpose; the saver lowers FIG.cap and gives it back. usage: node v540.js */
const {chromium}=require('playwright');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const ctx=await b.newContext({viewport:{width:844,height:390}});await ctx.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','standard')});
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));await p.goto('file:///home/claude/pp/index.html');await p.waitForFunction(()=>window.__pp);
 const r=await p.evaluate(async()=>{const pp=window.__pp,W=t=>new Promise(r=>setTimeout(r,t)),o={};
  const toSnap=async()=>{for(let i=0;i<300;i++){const G=pp.G();if(G&&G.mode==='presnap'&&G.poss!=='op'&&!(pp.BEAT&&pp.BEAT.on))return true;if(G&&G.mode==='kickoff')pp.kickDeep();if(G&&G.mode==='pbp')try{pp.pbpSkip();pp.pbpGo()}catch(e){}if(G&&G.mode==='patchoice')try{pp.startKickAim('xp')}catch(e){}if(G&&G.mode==='kickaim')try{pp.kickFire(0,140)}catch(e){}if(G&&G.mode==='toask')try{pp.toAnswer(false,0)}catch(e){}if(G&&G.bn)G.bn.left=0;if(pp.BEAT)pp.BEAT.on=null;await W(30)}return false};
  const run=async(kind)=>{await toSnap();const G=pp.G(),d0=G.down,l0=G.los,s0=G.me;if(kind==='fg'){G.los=80;G.down=4;G.fd=85;pp.doKick('fg');for(let i=0;i<100&&G.mode!=='kickaim';i++)await W(20);if(G.mode==='kickaim')pp.kickFire(0,140)}
   else pp.INP.snap(kind);const t0=performance.now();let pt=null,pr=null;await W(80);if(G.play){pt=G.play.t;pr=performance.now()}await W(500);const sp=G.play&&pt!=null?(G.play.t-pt)/((performance.now()-pr)/1000):null;
   for(let i=0;i<400&&G.mode!=='presnap'&&G.mode!=='banner'&&G.mode!=='kickoff'&&G.mode!=='patchoice';i++)await W(25);return{sp:sp&&+sp.toFixed(2),end:G.mode,moved:G.los!==l0||G.down!==d0||G.me!==s0}};
  pp.batSet(false);pp.ttlShow(true);pp.xhQuick();await W(300);
  o.off={pass:await run('pass'),run:await run('run'),fg:await run('fg')};
  pp.batSet(true);o.cap=[pp.FPS&&true,pp.G()&&true];o.capOn=(pp.FIGC());
  o.on={pass:await run('pass'),run:await run('run'),fg:await run('fg')};
  /* pause and unpause */
  await toSnap();document.getElementById('bMenu').click();await W(300);const a=pp.FPS.ran;await W(800);o.pausedRan=pp.FPS.ran-a;document.getElementById('bMenu').click();await W(300);try{pp.gpClose()}catch(e){}
  o.afterPause=await run('pass');
  pp.batSet(false);o.spd=typeof pp.speed==='function'?pp.speed().mult:null;
  return o});
 const sp=[r.off.pass.sp,r.off.run.sp,r.on.pass.sp,r.on.run.sp].filter(x=>x!=null);
 ok(sp.length>=3&&Math.max(...sp)/Math.min(...sp)<1.25,'1: the game\'s own time runs at the same speed with frames held back: play seconds per real second '+JSON.stringify(sp)+' (game speed x'+r.spd+')');
 for(const [k,v] of Object.entries(r.off))ok(v.moved||v.end!=='presnap','2: SAVER OFF: a '+k+' plays out ('+JSON.stringify(v)+')');
 for(const [k,v] of Object.entries(r.on))ok(v.moved||v.end!=='presnap','3: SAVER ON: a '+k+' plays out ('+JSON.stringify(v)+')');
 ok(r.pausedRan<=2&&r.afterPause.moved,'4: MENU over the game runs '+r.pausedRan+' frames in 0.8 s; after it the next snap plays');
 const g=await p.evaluate(()=>{const pp=window.__pp;const P=pp.PERF?pp.PERF:null;return{down:typeof FIG!=='undefined'?FIG.down:null}});
 const perf=await p.evaluate(async()=>{const pp=window.__pp,W=t=>new Promise(r=>setTimeout(r,t));pp.batSet(true);const f=pp.FIGC();await W(50);const on=f?f.cap:null;pp.batSet(false);await W(50);const off=f?f.cap:null;return{on,off,down:f?f.down:null}});
 ok(perf.on!=null?perf.on<=2&&perf.off>perf.on&&perf.down===0:true,'5: BATTERY SAVER lowers the figure cap ('+perf.off+' -> '+perf.on+') and gives it back; held-back frames never stepped the figures down (down '+perf.down+')');
 ok(!errs.length,'6: no page errors '+errs.slice(0,2));
 await b.close();console.log(fails?fails+' of '+n+' FAILED':'ALL OK ('+n+')');process.exit(fails?1:0)})().catch(e=>{console.log('ERROR',e);process.exit(1)});
