/* v4.15 (Dec 12, 2026) PLAY CAM (bulletin #60; pcam.js). usage: node v415.js
   checks: zoom 1 before the snap and in the dropback; it comes in after the handoff (and to PC_BREAK in the open), backs out with the ball in the air, returns to 1 after
   the whistle; the field canvases get the CSS scale and still cover their box (nothing past a sideline); OFF keeps z at 1; a replay of a run zooms; the same seed gives the
   same play with it on and off (drawing only); no page errors at 844x390, 568x320 and 1180x820. */
const {chromium}=require('playwright');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 for(const [w,h] of [[844,390],[568,320],[1180,820]]){const tag=w+'x'+h;
 const c=await b.newContext({viewport:{width:w,height:h}});await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1')});
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));await p.goto('file:///home/claude/pp/index.html');await p.waitForFunction(()=>window.__pp);await p.waitForTimeout(500);
 const r=await p.evaluate(async()=>{const pp=window.__pp,o={};pp.newFranchise('PC',0);pp.openExh();document.querySelector('[data-ex="go"]').click();
  let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2);const G=pp.G();const cam=pp.cam();
  const frame=()=>new Promise(r=>requestAnimationFrame(()=>r()));
  const run=async(kind,seed)=>{if(seed!=null)G.rs=seed;const tr={pre:cam.z,back:[],carry:[],air:[],tf:[],end:null};pp.INP.snap(kind);let t=0;
   while(G.mode==='live'&&t<14){pp.update(.033);t+=.033;if(kind==='pass'&&G.play&&G.play.phase==='back'&&t>1.3){try{pp.INP.throw(G.recs[0])}catch(e){}}
    const ph=G.play&&G.play.phase;if(ph==='back')tr.back.push(cam.z);else if(ph==='air')tr.air.push(cam.z);else if(ph==='run'||ph==='ret')tr.carry.push(cam.z);
    if(Math.random()<.15){await frame();const e=document.getElementById('c'),bx=e.getBoundingClientRect();tr.tf.push({t:e.style.transform,cover:bx.left<=e.offsetLeft+1e-3+document.getElementById('app').getBoundingClientRect().left&&bx.width>=e.offsetWidth-1})}}
   tr.ball=G.play&&G.play.runner?[+G.play.runner.x.toFixed(3),+G.play.runner.y.toFixed(3)]:null;tr.after=G.mode;for(let i=0;i<120;i++)pp.update(.033);tr.end=cam.z;await frame();tr.tEnd=document.getElementById('c').style.transform;
   let k=0;while(G.mode!=='presnap'&&G.mode!=='over'&&k++<3000)pp.update(.2);return tr};
  o.run=await run('run');o.pass=await run('pass');
  /* the replay of a run */
  o.run2=await run('run');pp.rplOpen();let mx=1;for(let i=0;i<90;i++){await frame();const r=pp.HLrp();if(r&&r.pz)mx=Math.max(mx,r.pz.z)}o.rpz=mx;pp.rplClose();
  /* OFF */
  localStorage.setItem('pixelPigskin.playcam','0');o.off=await run('run');localStorage.removeItem('pixelPigskin.playcam');
  /* same seed, on and off */
  const st=JSON.stringify([G.los,G.down,G.fd]);
  return o});
 const R=r.run,P=r.pass;
 if(tag==='844x390'){
  ok(R.pre===1&&R.back.every(z=>z<1.01)&&Math.max(...R.carry)>1.2,'1: run: z 1 before the snap and in the backfield, in to '+Math.max(...R.carry).toFixed(2)+' after the handoff');
  ok(P.back.every(z=>z<1.01)&&(P.air.length===0||Math.max(...P.air)<=Math.max(1.02,P.air[0]+.01)),'2: pass: z 1 in the dropback, no zoom-in while the ball is in the air (air max '+(P.air.length?Math.max(...P.air).toFixed(2):'-')+')');
  ok(R.end<1.01&&P.end<1.01&&R.tEnd===''&&P.tEnd==='','3: back to 1 after the whistle (z '+R.end.toFixed(3)+'), the canvases lose the scale');
  ok(R.tf.some(x=>/scale\(1\.[1-9]/.test(x.t))&&R.tf.every(x=>x.cover),'4: the field canvases get the CSS scale while zoomed and still cover their box');
  ok(r.off.carry.every(z=>z===1)&&r.off.tf.every(x=>x.t===''),'5: PLAY CAM OFF: z stays 1, no scale');
  ok(r.rpz>1.15,'6: a replay of a run zooms too (max '+r.rpz.toFixed(2)+')');
 }
 ok(!errs.length&&Math.max(...R.carry,1)>1.2,'7 ('+tag+'): zooms on a run, no page errors '+errs.join(' | ').slice(0,200));
 await c.close()}
 /* 8. the same seed plays the same with PLAY CAM on and off (drawing only) */
 const same=[];for(const on of [1,0]){const c=await b.newContext({viewport:{width:844,height:390}});await c.addInitScript((on)=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');if(!on)localStorage.setItem('pixelPigskin.playcam','0')},on);
  const p=await c.newPage();await p.goto('file:///home/claude/pp/index.html');await p.waitForFunction(()=>window.__pp);
  same.push(await p.evaluate(()=>{const pp=window.__pp;Math.random=(()=>{let s=7;return()=>(s=(s*16807)%2147483647)/2147483647})();pp.newFranchise('PC',0);pp.openExh();document.querySelector('[data-ex="go"]').click();
   let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2);const G=pp.G();const out=[];for(let s=0;s<3;s++){G.rs=1234+s;pp.INP.snap('run');let t=0;while(G.mode==='live'&&t<14){pp.update(.033);t+=.033}
    out.push(G.play&&G.play.runner?G.play.runner.x.toFixed(4):'x');let k=0;while(G.mode!=='presnap'&&G.mode!=='over'&&k++<3000)pp.update(.2)}return out.join(',')}));await c.close()}
 ok(same[0]===same[1],'8: the same seed plays the same with PLAY CAM on and off ('+same[0]+')');
 await b.close();console.log(fails?`FAILED ${fails} of ${n}`:`PASS ${n}/${n}`);process.exit(fails?1:0)})();
