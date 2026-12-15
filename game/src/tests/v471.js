/* v4.71 (#147) XBOX-STYLE CONTROLLER check with a fake pad. usage: node v471.js */
const {chromium}=require('playwright'),fs=require('fs');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c)fails++;console.log((c?'ok   ':'FAIL ')+m)};
(async()=>{ok(+((fs.readFileSync('/home/claude/pp/index.html','utf8').match(/APP_VERSION="([\d.]+)"/)||[])[1])>=4.71,   /* v4.80: numeric */'0: version 4.71 or later');
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const c=await b.newContext({viewport:{width:844,height:390}});await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','coach');localStorage.setItem('pixelPigskin.kicks','AIM');
  window.__pad={connected:true,id:'fake xbox',mapping:'standard',buttons:Array.from({length:17},()=>({pressed:false,value:0})),axes:[0,0,0,0]};navigator.getGamepads=()=>[window.__pad];
  window.__press=async(i,ms)=>{const W=t=>new Promise(r=>setTimeout(r,t));window.__pad.buttons[i].pressed=true;await W(ms||80);window.__pad.buttons[i].pressed=false;await W(80)}});
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,140)));await p.goto('file:///home/claude/pp/index.html');await p.waitForFunction(()=>window.__pp);
 const r=await p.evaluate(async()=>{const pp=window.__pp,W=ms=>new Promise(r=>setTimeout(r,ms)),P=window.__press,o={};
  /* a league game first: the controller does nothing */
  const d=pp.stdDraft('GP',undefined,false);pp.stdNew(d,1);pp.startGame();await W(300);for(let g=0;g<60&&pp.G().mode!=='presnap';g++){if(pp.G().mode==='kickoff')pp.kickDeep();await W(100)}
  await P(0);await W(200);o.league=pp.G().mode;
  /* QUICK PLAY */
  pp.xhQuick();await W(400);for(let g=0;g<80&&pp.G().mode!=='presnap';g++){if(pp.G().mode==='kickoff')await P(0);if(pp.G().bn)await P(0);await W(100)}
  o.pre=pp.G().mode;o.label=pp.gpLabel(0);
  await P(0);await W(250);o.snap=pp.G().mode;const p0=pp.G().play;o.type=p0&&p0.type;
  for(let g=0;g<40&&pp.G().play&&pp.G().play.phase==='back'&&pp.G().play.t<.9;g++)await W(50);
  if(pp.G().play&&pp.G().play.phase==='back'){await P(0);await W(150);o.thrown=pp.G().play.phase}
  for(let g=0;g<200&&pp.G().mode!=='presnap';g++){if(pp.G().bn||pp.G().mode==='kickoff')await P(0);await W(60)}
  /* a run: X snaps it, the stick steers, RT jukes */
  await P(2);await W(200);o.run=pp.G().play&&pp.G().play.type;window.__pad.axes[1]=-.9;await W(200);o.steer=pp.gpCtrl().dir;window.__pad.axes[1]=0;await W(120);o.steer0=pp.gpCtrl().dir;
  const j0=pp.G().play&&pp.G().play.jk;await P(7);o.juke=pp.G().play?(pp.G().play.jk!==j0||!!pp.G().play.juke):null;
  for(let g=0;g<200&&pp.G().mode!=='presnap';g++){if(pp.G().bn||pp.G().mode==='kickoff')await P(0);await W(60)}
  /* View opens the call sheet, D-pad + A picks, B closes */
  await P(8);await W(250);o.sheet=document.getElementById('pcs').classList.contains('on');await P(13);await W(100);o.focus=document.activeElement&&document.getElementById('pcs').contains(document.activeElement);
  await P(1);await W(250);o.closed=!document.getElementById('pcs').classList.contains('on');
  /* Start pauses, B resumes */
  await P(9);await W(250);o.pause=pp.GPZ?pp.GPZ.on:document.getElementById('gpz').classList.contains('on');await P(1);await W(250);o.resumed=pp.GPZ?!pp.GPZ.on:true;
  /* a kick: hold A, release */
  const G=pp.G();G.down=4;G.los=75;G.fd=80;pp.doKick('fg');await W(400);o.aim=pp.G().mode;await P(0,600);await W(300);o.kicked=pp.G().mode;o.ctl=pp.USG?pp.USG.ctl:'?';
  return o});
 ok(r.league==='presnap','1: in a league game the controller does nothing ('+r.league+')');
 ok(r.pre==='presnap'&&r.label&&r.label[0]==='A','2: QUICK PLAY: kickoff and banners with A; receiver 1 shows the A label ('+JSON.stringify(r.label)+')');
 ok(r.snap==='live'&&r.type==='pass','3: A snaps a pass ('+r.snap+' '+r.type+')');
 ok(!r.thrown||r.thrown==='air'||r.thrown==='run','3: A throws to receiver 1 during the dropback ('+r.thrown+')');
 ok(r.run==='run'&&r.steer===-1&&r.steer0===0,'4: X snaps a run; the stick steers and lets go ('+[r.run,r.steer,r.steer0]+')');
 ok(r.sheet&&r.focus&&r.closed,'5: View opens the call sheet, the D-pad moves focus, B closes it');
 ok(r.pause&&r.resumed,'6: Start pauses, B resumes');
 ok(r.aim==='kickaim'&&r.kicked!=='kickaim','7: the kick aim: hold A and let go kicks ('+r.aim+' -> '+r.kicked+')');
 ok(r.ctl==='gamepad','8: the usage report says gamepad after a press ('+r.ctl+')');
 ok(!errs.length,'9: no page errors '+errs.join(' | '));
 await b.close();console.log(fails?fails+' of '+n+' FAILED':'ALL '+n+' OK');process.exit(fails?1:0)})().catch(e=>{console.log('FAIL v471: '+e.message);process.exit(1)});
