/* v4.16 (Dec 12, 2026) CAMERA MOMENTS (bulletin #63; cm.js). usage: node v416.js
   checks: hit size (a sack full, a slow arm tackle small) and the shake amplitude follow it; a touchdown holds the banner TD_MS while the zoom pushes in toward TD_ZOOM,
   and a tap skips it; the lean goes toward the side with more room and is capped; the final whistle runs the park shot with the score, then the final screen (PARK VIEW OFF:
   none); PLAY CAM OFF: the old 2 px shake, no hold; the same seed plays the same with PLAY CAM on and off; no page errors. */
const {chromium}=require('playwright');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const mk=async(init)=>{const c=await b.newContext({viewport:{width:844,height:390}});await c.addInitScript(init||(()=>{}));await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1')});
  const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));await p.goto('file:///home/claude/pp/index.html');await p.waitForFunction(()=>window.__pp);await p.waitForTimeout(400);return{c,p,errs}};
 let {c,p,errs}=await mk();
 const r1=await p.evaluate(()=>{const pp=window.__pp;return{sack:pp.cmHitSize({},true),slow:pp.cmHitSize({vx:1,vy:.5}),fast:pp.cmHitSize({vx:7,vy:1}),
  up:pp.cmLead({defs:[{x:53,y:15},{x:55,y:14}],qb:{},recs:[],ol:[]},{x:50,y:20},1),dn:pp.cmLead({defs:[{x:53,y:25}],qb:{},recs:[],ol:[]},{x:50,y:20},1),
  cap:pp.cmLead({defs:[{x:50.5,y:0}],qb:{},recs:[],ol:[]},{x:50,y:20},1),none:pp.cmLead({defs:[{x:40,y:15}],qb:{},recs:[],ol:[]},{x:50,y:20},1)}});
 ok(r1.sack===1&&r1.slow===0&&r1.fast===1,'1: hit size: a sack 1, a slow arm tackle 0, a hard hit 1');
 ok(r1.up>0&&r1.dn<0&&Math.abs(r1.cap)<=4&&r1.none===0,'2: the lean goes away from the defenders ahead ('+r1.up.toFixed(2)+' / '+r1.dn.toFixed(2)+'), at most 4 yd, none with nobody ahead');
 const r3=await p.evaluate(async()=>{const pp=window.__pp,o={};pp.newFranchise('CM',0);pp.openExh();document.querySelector('[data-ex="go"]').click();let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2);
  const G=pp.G(),cam=pp.cam(),H=pp.HITX();o.amps=[];
  /* a run to the goal line until a touchdown, max 12 tries */
  for(let k=0;k<12&&!o.td;k++){G.los=98;G.fd=100;G.down=1;pp.formation();pp.INP.snap('run');let t=0;while(G.mode==='live'&&t<12){pp.update(.033);t+=.033;if(H.sh>0)o.amps.push(H.amp)}
   if(G.mode==='banner'&&G.bn&&G.bn.pre>0&&G.tdP){o.td=1;o.pre=G.bn.pre;let mx=1;for(let i=0;i<15;i++){pp.update(.033);mx=Math.max(mx,cam.z)}o.zmax=mx;
    document.getElementById('c').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientX:300,clientY:200,pointerId:1}));o.skip=G.bn?G.bn.pre:0}
   let j=0;while(G.mode!=='presnap'&&G.mode!=='over'&&j++<3000)pp.update(.2)}
  return o});
 ok(r3.td&&r3.pre>0.7&&r3.zmax>1.3&&r3.skip===0,'3: a touchdown holds the banner '+(r3.pre||0).toFixed(2)+' s while the zoom pushes in (to '+(r3.zmax||0).toFixed(2)+'), a tap skips it');
 ok(r3.amps.length===0||r3.amps.every(a=>a>=.6&&a<=4),'4: shake amplitudes within 0.6-4 px ('+[...new Set(r3.amps.map(a=>a.toFixed(1)))].join(',')+')');
 /* 5. the final whistle with PARK VIEW on */
 const r5=await p.evaluate(async()=>{const pp=window.__pp,o={};pp.pvSetX(1);window.__PARKOFF=false;const G=pp.G();G.clock=0;G.mode='live';pp.endGame();await new Promise(r=>setTimeout(r,50));
  const e=document.getElementById('cmfin');o.fin=e?e.textContent:'';o.park=pp.PSX().on;let g=0;while(pp.PSX().on&&g++<400){pp.update(.033);await new Promise(r=>setTimeout(r,2))}
  await new Promise(r=>setTimeout(r,80));o.post=document.getElementById('post').classList.contains('on');o.gone=!document.getElementById('cmfin');return o});
 ok(/^FINAL/.test(r5.fin)&&/\d+.*\d+/.test(r5.fin)&&r5.park&&r5.post&&r5.gone,'5: the final whistle runs the park shot with "'+r5.fin+'", then the final screen');
 await c.close();
 ({c,p,errs}=await mk());
 const r6=await p.evaluate(async()=>{const pp=window.__pp,o={};pp.pvSetX(0);pp.newFranchise('CM',0);pp.openExh();document.querySelector('[data-ex="go"]').click();let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2);
  const G=pp.G();G.clock=0;G.mode='live';pp.endGame();await new Promise(r=>setTimeout(r,80));o.fin=!!document.getElementById('cmfin');o.post=document.getElementById('post').classList.contains('on');return o});
 ok(!r6.fin&&r6.post,'6: PARK VIEW OFF: no pull-out, the final screen at once');
 await c.close();
 ({c,p,errs}=await mk(()=>{localStorage.setItem('pixelPigskin.playcam','0')}));
 const r7=await p.evaluate(async()=>{const pp=window.__pp,o={amps:[]};pp.newFranchise('CM',0);pp.openExh();document.querySelector('[data-ex="go"]').click();let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2);
  const G=pp.G(),H=pp.HITX();for(let k=0;k<6;k++){G.los=98;G.fd=100;pp.formation();pp.INP.snap('run');let t=0;while(G.mode==='live'&&t<12){pp.update(.033);t+=.033;if(H.sh>0)o.amps.push(H.amp)}if(G.mode==='banner'&&G.bn&&G.tdP)o.hold=1;let j=0;while(G.mode!=='presnap'&&G.mode!=='over'&&j++<3000)pp.update(.2)}
  return o});
 ok(!r7.hold&&r7.amps.every(a=>a===2),'7: PLAY CAM OFF: no touchdown hold, the old 2 px shake');
 await c.close();
 const same=[];for(const on of [1,0]){const x=await mk(on?null:(()=>{localStorage.setItem('pixelPigskin.playcam','0')}));
  same.push(await x.p.evaluate(()=>{const pp=window.__pp;Math.random=(()=>{let s=7;return()=>(s=(s*16807)%2147483647)/2147483647})();pp.newFranchise('CM',0);pp.openExh();document.querySelector('[data-ex="go"]').click();let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2);
   const G=pp.G(),out=[];for(let s=0;s<4;s++){G.rs=500+s;G.los=90;G.fd=100;G.down=1;pp.formation();pp.INP.snap('run');let t=0;while(G.mode==='live'&&t<14){pp.update(.033);t+=.033}out.push(G.play&&G.play.runner?G.play.runner.x.toFixed(3):'-');let k=0;while(G.mode!=='presnap'&&G.mode!=='over'&&k++<3000)pp.update(.2)}return out.join(',')}));await x.c.close()}
 ok(same[0]===same[1],'8: the same seed plays the same with PLAY CAM on and off ('+same[0]+')');
 ok(!errs.length,'9: no page errors '+errs.join('|').slice(0,200));
 await b.close();console.log(fails?`FAILED ${fails} of ${n}`:`PASS ${n}/${n}`);process.exit(fails?1:0)})();
