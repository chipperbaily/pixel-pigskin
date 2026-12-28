/* v5.24 (#257 items 4-5): with the developer switch on, a game is recorded in the replay format; the final screen has SEND THIS GAME and SAVE REPLAY;
   the gameRecs document keeps the eight keys the rules allow; with the switch off nothing is recorded; leaving drops the recording; tools/replay.html loads a replay. usage: node v524rp.js */
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');const IDX=process.argv[2]||'/home/claude/pp/index.html',URL='file://'+IDX;let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const toPresnap=p=>p.evaluate(async()=>{const pp=window.__pp;for(let i=0;i<400;i++){const G=pp.G();if(G&&G.mode==='presnap'&&!(pp.BEAT&&pp.BEAT.on))return true;if(G&&G.mode==='kickoff')pp.kickDeep();if(G&&G.bn)G.bn.left=0;if(pp.BEAT)pp.BEAT.on=null;await new Promise(r=>setTimeout(r,50))}return false});
 let replay=null;
 for(const dev of[true,false]){const c=await b.newContext({viewport:{width:844,height:390}});
  await c.addInitScript(d=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','standard');window.__TITLE=1;window.__TAPHOLDOFF=1;if(d)localStorage.setItem('pp_dev','1')},dev);
  const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto(URL);await p.waitForFunction(()=>window.__pp);
  await p.evaluate(()=>{const pp=window.__pp;pp.ttlShow(true);pp.xhQuick()});await toPresnap(p);
  const on=await p.evaluate(()=>window.__pp.RPF.on);ok(on===true,(dev?'switch on':'switch off')+': the game is recorded from its start (v5.33 #304: every game not online is; the switch only shows the buttons)');
  if(dev){
   for(let k=0;k<2;k++){await p.evaluate(()=>{const pp=window.__pp,S=pp.S(),G=pp.G();G.down=1;G.fd=G.los+10;const i=S.plays.findIndex(q=>q.run);if(i>=0)pp.callPlay(i);pp.INP.snap('run')});await toPresnap(p)}
   await p.evaluate(()=>window.__pp.endGameNow());await p.waitForTimeout(800);
   const r=await p.evaluate(()=>{const pp=window.__pp,R=pp.RPU.last,post=document.getElementById('post');return{plays:R&&R.plays.length,fmt:R&&R.fmt,on:pp.RPF.on,send:!!(post&&post.querySelector('#bRpuSend')),save:!!(post&&post.querySelector('#bRpuSave')),
     doc:R?Object.keys(pp.rpuDoc(R,'eA==','x@y.z',1000)).sort().join(','):'',json:R?JSON.stringify(R):''}});
   ok(r.fmt==='pp-replay'&&r.plays>=2&&!r.on,'the final keeps the game\'s replay ('+r.plays+' plays) and the recorder stops');
   ok(r.send&&r.save,'the final screen has SEND THIS GAME and SAVE REPLAY');
   ok(r.doc==='flags,from,kb,mode,snaps,t,v,z','the gameRecs document has the same eight keys as SEND PLAY DATA (rules unchanged): '+r.doc);
   replay=r.json;
   const s=await p.evaluate(async()=>{const b=document.getElementById('bRpuSend');b.click();for(let i=0;i<40&&/SENDING/.test(b.textContent);i++)await new Promise(r=>setTimeout(r,100));return b.textContent});
   ok(/SIGN IN|Could not|No connection|did not answer/.test(s),'signed out, SEND THIS GAME says what to do: '+s);
   await p.evaluate(()=>{const pp=window.__pp;pp.ttlShow(true);pp.xhQuick()});await toPresnap(p);await p.evaluate(()=>window.__pp.xpOpenNow());await p.waitForTimeout(100);
   await p.evaluate(()=>{const b=document.querySelector('[data-xp="yes"],[data-xp="abandon"]');if(b)b.click()});await p.waitForTimeout(300);
   ok(await p.evaluate(()=>!window.__pp.RPF.on&&!window.__pp.RPU.last),'leaving a game drops its recording')}
  else ok(await p.evaluate(()=>!document.querySelector('#bRpuSend')),'switch off: no SEND THIS GAME');
  ok(!errs.length,'no page errors '+errs.slice(0,2).join(' | '));await c.close()}
 /* the viewer loads it */
 const V=path.join(path.dirname(IDX),'tools','replay.html');
 if(fs.existsSync(V)&&replay){const p=await (await b.newContext({viewport:{width:1000,height:700}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto('file://'+V);
  await p.evaluate(t=>window.rvLoad(JSON.parse(t)),replay);await p.waitForTimeout(300);
  const v=await p.evaluate(()=>({plays:document.querySelectorAll('#plays option').length,ev:document.querySelectorAll('#tl li').length,head:document.getElementById('head').textContent}));
  await p.evaluate(()=>window.rvSeek(0.5));await p.waitForTimeout(100);
  ok(v.plays>=2&&v.ev>0&&/DOWN|&/.test(v.head.toUpperCase()),'tools/replay.html loads the replay: '+v.plays+' plays, '+v.ev+' timeline lines, "'+v.head.slice(0,60)+'"');
  ok(!errs.length,'viewer: no page errors '+errs.slice(0,2).join(' | '))}
 else ok(false,'tools/replay.html is there');
 await b.close();console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})();
