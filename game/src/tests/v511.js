/* v5.11: #231 (2-3) no input outlives its play: a stuck steer left from a scramble's move finger (ctrl.dir with no keyup) or a held arrow key
   is gone at the next snap, and the next run steers both ways with a swipe. #230: no HUT word on the snap (no speech), the snap sound marker stays. usage: node v511.js [index.html] */
const {chromium}=require('playwright');const URL='file://'+(process.argv[2]||'/home/claude/pp/index.html');let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
const W=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const c=await b.newContext({viewport:{width:844,height:390}});await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','standard');window.__TITLE=1;
  window.__said=[];try{const s0=speechSynthesis.speak.bind(speechSynthesis);speechSynthesis.speak=u=>{window.__said.push(u&&u.text);try{return s0(u)}catch(e){}}}catch(e){}});
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto(URL);await p.waitForFunction(()=>window.__pp);
 const toPresnap=()=>p.evaluate(async()=>{const pp=window.__pp;for(let i=0;i<400;i++){const G=pp.G();if(G&&G.mode==='presnap'&&G.poss==='me'&&!(pp.BEAT&&pp.BEAT.on))return true;if(G&&G.mode==='kickoff')pp.kickDeep();if(G&&G.bn)G.bn.left=0;if(pp.BEAT)pp.BEAT.on=null;if(G&&G.mode==='live'&&G.poss!=='me'){}await new Promise(r=>setTimeout(r,50))}return false});
 const runCall=()=>p.evaluate(()=>{const pp=window.__pp,S=pp.S(),i=S.plays.findIndex(q=>/INSIDE RUN|DIVE|INSIDE ZONE/.test(q.name));if(i>=0){pp.cdSet(i);pp.applyCall()}return i});
 const waitEnd=()=>p.evaluate(async()=>{const pp=window.__pp;for(let i=0;i<300;i++){const G=pp.G();if(!G||G.mode!=='live')return G&&G.mode;await new Promise(r=>setTimeout(r,50))}return 'still live'});
 await p.evaluate(()=>{const pp=window.__pp;pp.ttlShow(true);pp.xhQuick()});
 for(const how of['scramble move finger','arrow key held']){
  ok(await toPresnap(),how+': at a snap of mine');await runCall();await W(250);
  await p.evaluate(()=>window.__pp.INP.snap('run'));await W(400);
  /* the stuck state: what qs.js leaves behind after a scramble on a phone (no keyup), or an arrow key held through the whistle */
  if(how==='arrow key held')await p.keyboard.down('ArrowDown');else await p.evaluate(()=>{window.__pp.ctrl().dir=1});
  const before=await p.evaluate(()=>window.__pp.ctrl().dir);
  await waitEnd();if(how==='arrow key held'){/* the key is still down: no keyup comes */}
  const after=await p.evaluate(()=>window.__pp.ctrl().dir);
  ok(before!==0&&after===0,how+': the steer left over ('+before+') is cleared when the play ends ('+after+')');
  if(how==='arrow key held')await p.keyboard.up('ArrowDown');
  ok(await toPresnap(),how+': next snap');await runCall();await W(250);
  if(how!=='arrow key held')await p.evaluate(()=>{window.__pp.ctrl().dir=-1});   /* stuck again just before the snap: the snap clears it too */
  await p.evaluate(()=>window.__pp.INP.snap('run'));await W(80);
  ok(await p.evaluate(()=>window.__pp.ctrl().dir)===0,how+': nothing steers the new play at its snap');
  for(let i=0;i<30&&!(await p.evaluate(()=>{const G=window.__pp.G();return G&&G.play&&G.play.phase==='run'}));i++)await W(50);
  const box=await p.evaluate(()=>{const r=document.getElementById('c').getBoundingClientRect();return{x:r.left+r.width*.5,y:r.top+r.height*.5}});
  const yAt=()=>p.evaluate(()=>{const G=window.__pp.G();return G&&G.play&&G.play.runner?G.play.runner.y:null});
  await p.mouse.move(box.x,box.y);await p.mouse.down();const y0=await yAt();for(let k=1;k<=6;k++){await p.mouse.move(box.x,box.y-12*k);await W(40)}await W(250);const y1=await yAt();
  for(let k=1;k<=10;k++){await p.mouse.move(box.x,box.y-72+14*k);await W(40)}await W(300);const y2=await yAt();await p.mouse.up();
  ok(y0!=null&&y1<y0-.3&&y2>y1+.3,how+': the next run steers both ways with a swipe (y '+[y0,y1,y2].map(v=>v==null?'?':v.toFixed(1)).join(' -> ')+')');
  await waitEnd()}
 /* #230: no HUT word: nothing said 'hut' during the snaps above, and the switch is off in the page */
 const said=await p.evaluate(()=>window.__said.filter(t=>/hut/i.test(t||'')));
 ok(!said.length,'#230: no HUT spoken on the snaps ('+JSON.stringify(said)+')');
 const src=require('fs').readFileSync(URL.replace('file://',''),'utf8');
 ok(/const BEAT_HUT=false;/.test(src)&&/sndHut=function\(\)\{if\(!BEAT_HUT\)/.test(src),'#230: BEAT_HUT=false and the snap sound returns before any HUT (speech, clip or bark)');
 ok(!errs.length,'no page errors '+errs.slice(0,2).join(' | '));
 await b.close();console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})();
