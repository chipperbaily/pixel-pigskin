/* v5.08 (#227): BEHIND QB, a pull from the QB to 24 px above the bottom edge throws the longest pass; a short pull is still a short pass. usage: node v508drag.js [index.html] */
const {chromium}=require('playwright');const URL='file://'+(process.argv[2]||'/home/claude/pp/index.html');let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 for(const vp of[{width:844,height:390},{width:375,height:812},{width:1180,height:820}]){const W='BEHIND QB '+vp.width+'x'+vp.height;
  for(const pull of['long','short']){
  const c=await b.newContext({viewport:vp,hasTouch:false});await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','standard');window.__TITLE=1});
  const p=await c.newPage();await p.goto(URL);await p.waitForFunction(()=>window.__pp);
  await p.evaluate(()=>{const pp=window.__pp;pp.bqSet(true);pp.ttlShow(true);pp.xhQuick()});
  await p.evaluate(async()=>{const pp=window.__pp;for(let i=0;i<300;i++){const G=pp.G();if(G&&G.mode==='presnap'&&G.poss==='me'&&!(pp.BEAT&&pp.BEAT.on))return;if(G&&G.mode==='kickoff')pp.kickDeep();if(G&&G.bn)G.bn.left=0;if(pp.BEAT)pp.BEAT.on=null;await new Promise(r=>setTimeout(r,50))}});
  await p.evaluate(()=>{const pp=window.__pp,S=pp.S(),i=S.plays.findIndex(q=>q.name==='FOUR VERTS');if(i>=0){pp.cdSet(i);pp.applyCall()}});await p.waitForTimeout(300);
  await p.evaluate(()=>window.__pp.INP.snap('pass'));await p.waitForTimeout(450);
  const r=await p.evaluate(()=>{const pp=window.__pp,G=pp.G(),BQ=pp.BQ,cv=document.getElementById('c');const q=pp.bqP(G.qb.x,pp.bqLat(G.qb.y),1);const R=cv.getBoundingClientRect(),CW=cv.width,CH=cv.height,rot=R.height>R.width&&CW>CH?1:0;
   /* canvas units -> page (the inverse of pt() in p4-loop.js; ROT 1 = the canvas turned for an upright phone: canvas down = page left) */
   const pg=(u,v)=>rot?{x:R.left+R.width-v/CH*R.width,y:R.top+u/CW*R.height}:{x:R.left+u*R.width/CW,y:R.top+v*R.height/CH};const a=pg(q.x,q.y),bt=pg(q.x,CH-24*(rot?CH/R.width:CH/R.height));
   window.__th=null;const t0=pp.INP.throw;pp.INP.throw=(x,y)=>{window.__th={x,y,qx:G.qb.x,qy:G.qb.y,max:typeof maxThrow==='function'?maxThrow():null};return t0(x,y)};
   const k=rot?CH/R.width:CH/R.height,yb=CH-24*k,sp=pg(q.x,q.y+40*k),roomPx=(yb-q.y)/k;   /* the short pull: 40 CSS px, just past LET GO HERE TO CANCEL (30 px) */return{x:a.x,y:a.y,lx:bt.x,ly:bt.y,sx:sp.x,sy:sp.y,rot,roomPx}});
  const x2=pull==='long'?r.lx:r.sx,y2=pull==='long'?r.ly:r.sy;
  await p.mouse.move(r.x,r.y);await p.mouse.down();for(let k=1;k<=8;k++){await p.mouse.move(r.x+(x2-r.x)*k/8,r.y+(y2-r.y)*k/8);await p.waitForTimeout(15)}await p.mouse.up();await p.waitForTimeout(200);
  const th=await p.evaluate(()=>{const t=window.__th;const pp=window.__pp;return t?Object.assign(t,{d:Math.hypot(t.x-t.qx,t.y-t.qy),mx:pp.maxThrowNow?pp.maxThrowNow():null}):null});
  const top=th&&Math.min(th.mx,140*3.4/12);if(pull==='long')ok(th&&th.mx&&th.d>=top*.97,W+': a pull to 24 px above the bottom throws the longest pass '+(th?th.d.toFixed(1)+' of '+top.toFixed(1)+' yd (the arm\'s '+th.mx.toFixed(1)+', the drag\'s 39.7)':'(no throw)'));
  else if(r.roomPx<100)console.log('skip '+W+': only '+r.roomPx.toFixed(0)+' px under the QB, too little for a short-pull check');else ok(th&&th.d<16,W+': a 40 px pull is a short pass '+(th?th.d.toFixed(1)+' yd':'(no throw)'));
  await c.close()}}
 await b.close();console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})();
