/* v5.18 (#257): the replay recorder (rpf.js) in the page. A real drag throw and a run with a swipe, recorded, then checked: frames every 0.1 s for 22 players,
   the THROW event with the circle (ring) and the landing, the inputs as they reached INP, the steering in the frames, BEHIND QB's camera column, and nothing recorded when off.
   usage: node v257rpf.js */
const {chromium}=require('playwright');const URL='file:///home/claude/pp/index.html';let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const errs=[];
 const toPresnap=p=>p.evaluate(async()=>{const pp=window.__pp;for(let i=0;i<400;i++){const G=pp.G();if(G&&G.mode==='presnap'&&!(pp.BEAT&&pp.BEAT.on))return true;if(G&&G.mode==='kickoff')pp.kickDeep();if(G&&G.bn)G.bn.left=0;if(pp.BEAT)pp.BEAT.on=null;await new Promise(r=>setTimeout(r,50))}return false});
 const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true});
 await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','standard');window.__TITLE=1;window.__TAPHOLDOFF=1});
 const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(URL);await p.waitForFunction(()=>window.__pp);
 await p.evaluate(()=>{const pp=window.__pp;pp.ttlShow(true);pp.xhQuick()});await toPresnap(p);
 const ev=(type,id,x,y)=>p.evaluate(([type,id,x,y])=>{const e=new PointerEvent(type,{bubbles:true,cancelable:true,pointerId:id,clientX:x,clientY:y,pointerType:'touch',isPrimary:true});(type==='pointerup'?window:document.getElementById('c')).dispatchEvent(e)},[type,id,x,y]);
 ok(await p.evaluate(()=>typeof window.__pp.rpfStart==='function'&&window.__pp.RPF.on&&window.__pp.RPR.g===window.__pp.G()),'the recorder is there and records the game (v5.33 #304: every game not online)');
 await p.evaluate(()=>window.__pp.rpfStart({src:'v257rpf'}));
 /* 1 a pass by a real drag on the QB */
 await p.evaluate(()=>{const pp=window.__pp,S=pp.S(),G=pp.G();G.down=1;G.fd=G.los+10;const i=S.plays.findIndex(q=>q.name==='FOUR VERTS');if(i>=0)pp.callPlay(i);pp.INP.snap('pass');for(const d of G.defs)d.x+=30});
 await p.waitForTimeout(150);
 const Q=await p.evaluate(()=>{const pp=window.__pp,G=pp.G(),cv=document.getElementById('c'),r=cv.getBoundingClientRect(),k=r.width/cv.width;return{x:r.left+pp.sx(G.qb.x)*k,y:r.top+(pp.sy(G.qb.y)-6)*k,k,ddx:(pp.sx(G.qb.x)-pp.sx(G.qb.x+1))/3.4,ddy:(pp.sy(G.qb.y)-pp.sy(G.qb.y+1))/1.5,qy:G.qb.y}});
 await ev('pointerdown',41,Q.x,Q.y);for(let s=1;s<=5;s++){await ev('pointermove',41,Q.x+Q.ddx*12*Q.k*s/5,Q.y+Q.ddy*(30-Q.qy)*Q.k*s/5);await p.waitForTimeout(16)}await ev('pointerup',41,Q.x+Q.ddx*12*Q.k,Q.y+Q.ddy*(30-Q.qy)*Q.k);
 await toPresnap(p);
 /* 2 a run with a swipe */
 await p.evaluate(()=>{const pp=window.__pp,S=pp.S(),G=pp.G();G.down=1;G.fd=G.los+10;const i=S.plays.findIndex(q=>q.run&&(q.name==='DIVE'||q.name==='INSIDE ZONE'));if(i>=0)pp.callPlay(i);pp.INP.snap('run')});
 await p.waitForTimeout(400);const x=400,y=200;await ev('pointerdown',42,x,y);for(let k=1;k<=4;k++){await ev('pointermove',42,x,y+12*k);await p.waitForTimeout(30)}await p.waitForTimeout(150);await ev('pointerup',42,x,y+48);
 await toPresnap(p);
 const g=await p.evaluate(()=>window.__pp.rpfStop());
 ok(g&&g.fmt==='pp-replay'&&g.plays.length>=2,'two plays recorded ('+(g&&g.plays.length)+')');
 const P1=g.plays[0],th=P1.ev.find(r=>r[1]==='THROW');
 ok(P1.who.length===22&&P1.f.length>=5&&P1.f[0][1].length===44,'pass play: 22 players, '+P1.f.length+' frames');
 ok(Math.abs(P1.f[1][0]-P1.f[0][0]-.1)<.06,'frames every 0.1 s of play time ('+P1.f[0][0]+', '+P1.f[1][0]+')');
 ok(P1.h.play&&P1.h.def&&P1.h.def.id,'header: '+P1.h.play+' vs '+(P1.h.def&&P1.h.def.id));
 ok(th&&th[2].ring&&th[2].land&&Math.hypot(th[2].ring.x-th[2].land.x,th[2].ring.y-th[2].land.y)<=th[2].sg*1.5+.05,'THROW: circle '+(th&&JSON.stringify(th[2].ring))+' landing '+(th&&JSON.stringify(th[2].land))+' scatter '+(th&&th[2].sg));
 ok(P1.inp.some(r=>r[1]==='throw'&&typeof r[2][0]==='number')&&P1.inp.some(r=>r[1]==='snap'),'inputs: the snap and the drag throw as they reached INP');
 const P2=g.plays.find(q=>q.h.run);ok(P2&&P2.f.some(f=>f[3][1]!=null&&f[3][1]!==0),'run play: the swipe shows in the frames\' steering column');
 ok(P2&&P2.f.every(f=>f[4]===null),'side view: no camera column');
 let AZ=null;for(const f of[process.env.PP_ANALYZE,'/home/claude/bc/replay/analyze.js','D:/PigskinBots/replay/analyze.js'].filter(Boolean)){try{AZ=require(f);break}catch(e){}}   /* v5.24: the analyzer lives in D:\\PigskinBots (Gameplay's); skipped where it isn't */
 if(AZ){const r=AZ.analyze(g);ok(r.flags.length===0,'the analyzer finds nothing odd ('+r.flags.map(f=>f.code)+')');console.log('   '+r.lines.join('\n   '))}else console.log('skip the analyzer (D:\\PigskinBots\\replay\\analyze.js not here)');
 /* 3 BEHIND QB: the camera column */
 await p.evaluate(()=>{window.__pp.bqSet(true);window.__pp.rpfStart({src:'v257rpf bq'})});await p.waitForTimeout(300);await toPresnap(p);
 await p.evaluate(()=>{const pp=window.__pp,G=pp.G();G.down=1;G.fd=G.los+10;pp.INP.snap('pass');for(const d of G.defs)d.x+=30});await p.waitForTimeout(700);
 const g2=await p.evaluate(()=>{const g=window.__pp.rpfStop();window.__pp.bqSet(false);return g});
 const B=g2&&g2.plays[0];ok(B&&B.h.bq===1&&B.f.some(f=>f[4]===1),'BEHIND QB: header bq 1 and the QB on the screen in the frames ('+(B&&B.f.map(f=>f[4]).join(''))+')');
 /* off: nothing recorded */
 ok(await p.evaluate(()=>!window.__pp.RPF.on&&window.__pp.rpfNow()===null),'after rpfStop the recorder is off');
 ok(errs.length===0,'no page errors '+errs.slice(0,2).join(' | '));
 await b.close();console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
