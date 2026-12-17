/* #229 item 3: BEHIND QB, the sideways part of the aim is the same with FLIP off and on. The aim is a slingshot in both views (side view: aimLanding px = QB - dx, py = QB - dy; BEHIND QB: bqMap 'right = to the left'), so a pull to the right puts the ring to the LEFT on screen, whichever way the drive goes. usage: node v229dir.js [index.html] */
const {chromium}=require('playwright');const URL='file://'+(process.argv[2]||'/home/claude/pp/index.html');let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 for(const vp of[{width:844,height:390},{width:375,height:812}])for(const flip of[false,true]){const W='BEHIND QB '+vp.width+' FLIP '+(flip?'on':'off')+': ';const sx={};
  for(const side of['right','left']){
   const c=await b.newContext({viewport:vp,hasTouch:false});await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','standard');window.__TITLE=1});
  const p=await c.newPage();await p.goto(URL);await p.waitForFunction(()=>window.__pp);
  await p.evaluate(()=>{const pp=window.__pp;pp.bqSet(true);pp.ttlShow(true);pp.xhQuick()});
  await p.evaluate(async()=>{const pp=window.__pp;for(let i=0;i<300;i++){const G=pp.G();if(G&&G.mode==='presnap'&&G.poss==='me'&&!(pp.BEAT&&pp.BEAT.on))return;if(G&&G.mode==='kickoff')pp.kickDeep();if(G&&G.bn)G.bn.left=0;if(pp.BEAT)pp.BEAT.on=null;await new Promise(r=>setTimeout(r,50))}});
  await p.evaluate(()=>{const pp=window.__pp,S=pp.S(),i=S.plays.findIndex(q=>q.name==='FOUR VERTS');if(i>=0){pp.cdSet(i);pp.applyCall()}});await p.waitForTimeout(300);
   await p.evaluate(f=>{const pp=window.__pp;pp.FLIPset(f);try{pp.bqSet(true)}catch(e){}},flip);await p.waitForTimeout(150);
   await p.evaluate(()=>window.__pp.INP.snap('pass'));await p.waitForTimeout(450);
   const r=await p.evaluate(()=>{const pp=window.__pp,G=pp.G(),cv=document.getElementById('c'),R=cv.getBoundingClientRect(),CW=cv.width,CH=cv.height,rot=R.height>R.width&&CW>CH?1:0;const q=pp.bqP(G.qb.x,pp.bqLat(G.qb.y),1);
    const pg=(u,v)=>rot?{x:R.left+R.width-v/CH*R.width,y:R.top+u/CW*R.height}:{x:R.left+u*R.width/CW,y:R.top+v*R.height/CH};const a=pg(q.x,q.y);
    window.__th=null;const t0=pp.INP.throw;pp.INP.throw=(x,y)=>{window.__th={x,y};return t0(x,y)};return{x:a.x,y:a.y,rot}});
   const dx=(side==='right'?1:-1)*50,dy=Math.min(70,vp.height-r.y-30);
   await p.mouse.move(r.x,r.y);await p.mouse.down();for(let k=1;k<=6;k++){await p.mouse.move(r.x,r.y+dy*k/6);await p.waitForTimeout(15)}for(let k=1;k<=6;k++){await p.mouse.move(r.x+dx*k/6,r.y+dy);await p.waitForTimeout(15)}
   /* the ring as drawn: the aim's landing projected into the behind view, in page pixels */
   const ring=await p.evaluate(()=>{const pp=window.__pp,cv=document.getElementById('c'),R=cv.getBoundingClientRect();const t=pp.aimNow?pp.aimNow():null;return t?{x:R.left+pp.bqP(t.x,pp.bqLat(t.y),0).x*R.width/cv.width}:null});
   await p.mouse.up();await p.waitForTimeout(200);
   const th=await p.evaluate(()=>{const pp=window.__pp,t=window.__th,cv=document.getElementById('c'),R=cv.getBoundingClientRect();if(!t)return null;const q=pp.bqP(t.x,pp.bqLat(t.y),0);return q?{x:R.left+q.x*R.width/cv.width}:null});
   sx[side]=ring||th;await c.close()}
  ok(sx.right&&sx.left&&sx.right.x<sx.left.x-40,W+'a pull to the right puts the ring to the left on screen, a pull to the left to the right (slingshot): right-pull ring '+(sx.right?sx.right.x.toFixed(0):'?')+' px, left-pull ring '+(sx.left?sx.left.x.toFixed(0):'?')+' px')}
 await b.close();console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})();
