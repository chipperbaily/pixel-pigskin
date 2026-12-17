/* v5.12 (#229 3): a drag that aims past the sideline shows the grey dashed ring with THROW AWAY (side view and BEHIND QB), and letting go throws it away. usage: node v512ring.js [index.html] [shotdir] */
const {chromium}=require('playwright');const URL='file://'+(process.argv[2]||'/home/claude/pp/index.html'),SHOT=process.argv[3]||'';let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
const W=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 for(const view of['side','behind'])for(const dir of[1,-1]){const T=view+(dir>0?' (toward the far sideline)':' (toward the near sideline)')+': ';
  const c=await b.newContext({viewport:{width:844,height:390}});await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','standard');window.__TITLE=1});
  const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto(URL);await p.waitForFunction(()=>window.__pp);
  await p.evaluate(v=>{const pp=window.__pp;pp.bqSet(v==='behind');pp.ttlShow(true);pp.xhQuick()},view);
  await p.evaluate(async()=>{const pp=window.__pp;for(let i=0;i<400;i++){const G=pp.G();if(G&&G.mode==='presnap'&&G.poss==='me'&&!(pp.BEAT&&pp.BEAT.on))return;if(G&&G.mode==='kickoff')pp.kickDeep();if(G&&G.bn)G.bn.left=0;if(pp.BEAT)pp.BEAT.on=null;await new Promise(r=>setTimeout(r,50))}});
  await p.evaluate(()=>{const pp=window.__pp,S=pp.S(),i=S.plays.findIndex(q=>q.name==='FOUR VERTS');if(i>=0){pp.cdSet(i);pp.applyCall()}});await W(300);
  await p.evaluate(()=>window.__pp.INP.snap('pass'));await W(400);
  const r=await p.evaluate(v=>{const pp=window.__pp,G=pp.G(),cv=document.getElementById('c'),R=cv.getBoundingClientRect();const k=R.width/cv.width;
   if(v==='behind'){const q=pp.bqP(G.qb.x,pp.bqLat(G.qb.y),1);return{x:R.left+q.x*k,y:R.top+q.y*k,k}}
   return{x:R.left+pp.sx(G.qb.x)*k,y:R.top+(pp.sy(G.qb.y)-6)*k,k}},view).catch(()=>null);
  if(!r){ok(false,T+'QB position');await c.close();continue}
  /* side view: the aim is a slingshot, so pulling UP aims toward the bottom sideline (y up); BEHIND QB: pulling right aims left */
  const tx=view==='side'?r.x-60:r.x+dir*260,ty=view==='side'?r.y-dir*150:r.y+60;
  await p.mouse.move(r.x,r.y);await p.mouse.down();for(let k=1;k<=10;k++){await p.mouse.move(r.x+(tx-r.x)*k/10,r.y+(ty-r.y)*k/10);await W(20)}await W(120);
  let L=await p.evaluate(()=>window.__pp.aimNow());
  if(L&&!L.away&&view==='behind'){/* try the other way: which screen side is past the sideline depends on where the QB stands */const tx2=r.x-dir*260;for(let k=1;k<=10;k++){await p.mouse.move(tx+(tx2-tx)*k/10,ty);await W(20)}await W(120);L=await p.evaluate(()=>window.__pp.aimNow())}
  if(SHOT)await p.screenshot({path:SHOT+'/ring-'+view+'-'+(dir>0?'a':'b')+'.png'});
  ok(L&&L.away,T+'the aim goes past the sideline and reads as a throw-away (y '+(L?L.y.toFixed(1):'?')+')');
  await p.mouse.up();
  const res=await p.evaluate(async()=>{const pp=window.__pp;for(let i=0;i<80;i++){const G=pp.G();if(G.play&&G.play.why)return G.play.why;if(G.mode!=='live')break;await new Promise(r=>setTimeout(r,50))}const G=pp.G();return G.play&&G.play.why||G.mode});
  ok(res==='THROWN AWAY',T+'letting go throws it away ('+res+')');
  ok(!errs.length,T+'no page errors '+errs.slice(0,2).join(' | '));
  await c.close()}
 await b.close();console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})();
