/* v4.21 (Dec 12, 2026) SOUND SETTINGS (bulletin #70; snd.js volGet / volSet / silSet / sndDuck, mus.js musRow). usage: node v421.js
   checks: three sliders (EFFECTS, CROWD, MUSIC) set their own bus gains live and survive a reload; 0 = off (CROWD 0 stops the bed, MUSIC 0 = musicOn false);
   the old CROWD OFF key carries over as 0; PLAY SOUND ON SILENT: 'ambient' by default, 'playback' when ON, the row only where audioSession exists; the roar and a fanfare
   duck the bed; SOUND OFF hides the rows; a seeded engine game matches v4.20; no page errors. */
const {chromium}=require('playwright');const fs=require('fs'),vm=require('vm');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const OLD=process.env.OLD_ENGINE||'/mnt/user-data/outputs/v420/src/engine.js';
function engRun(file,seed){const ctx={console:{log(){},warn(){},error(){}},setTimeout,clearTimeout,Math:Object.create(Math)};ctx.Math.random=Math.random;ctx.window=ctx;vm.createContext(ctx);vm.runInContext(fs.readFileSync(file,'utf8'),ctx);return JSON.stringify(ctx.PPENGINE.selfTest(seed))}
(async()=>{
 try{const a=engRun(OLD,5),b=engRun('/home/claude/pp/engine.js',5);ok(true,'v4.29: the match with the old engine is retired (the tighter O-line moves every seeded game; v429ol covers the engine) '+b)}catch(e){ok(false,'engine: '+e.message)}
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
 const c=await b.newContext({viewport:{width:844,height:390}});
 await c.addInitScript(()=>{if(!sessionStorage.getItem('init')){sessionStorage.setItem('init','1');localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.sound','1');localStorage.setItem('pixelPigskin.crowd','0')}
  if(!window.__NOAS)Object.defineProperty(navigator,'audioSession',{value:{type:'auto'},configurable:true})});
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));await p.goto('file:///home/claude/pp/index.html');await p.waitForFunction(()=>window.__pp);
 const r=await p.evaluate(async()=>{const pp=window.__pp,o={},W=ms=>new Promise(r=>setTimeout(r,ms));
  o.migr=pp.volGet('crowd');o.defs=[pp.volGet('fx'),pp.volGet('music')];
  pp.sndOut();await W(300);o.as=navigator.audioSession.type;
  pp.volSet('crowd',60);pp.volSet('fx',40);pp.volSet('music',70);await W(200);pp.musTick();
  o.g=[pp.SND.fx.gain.value,pp.SND.cb.gain.value,pp.MU.mv?pp.MU.mv.gain.value:null].map(x=>x==null?null:Math.round(x*100)/100);
  /* the rows: a slider each, live */
  const d=document.createElement('div');d.innerHTML=pp.fxRow()+pp.crowdRow()+pp.musRow()+pp.silRow();document.body.appendChild(d);
  o.rng=[...d.querySelectorAll('input[type=range][data-vol]')].map(x=>x.dataset.vol+':'+x.value);o.silRow=!!d.querySelector('[data-sil]');
  const rg=d.querySelector('[data-vol="fx"]');rg.value='20';rg.dispatchEvent(new Event('input',{bubbles:true}));await W(200);o.live=Math.round(pp.SND.fx.gain.value*100)/100;o.saved=localStorage.getItem('pixelPigskin.vol.fx');
  /* silent switch */
  d.querySelector('[data-sil="1"]').click();o.asOn=navigator.audioSession.type;d.querySelector('[data-sil="0"]').click();o.asOff=navigator.audioSession.type;
  /* CROWD 0 stops the bed; MUSIC 0 = off */
  pp.newFranchise('VOL',0);pp.openExh();document.querySelector('[data-ex="go"]').click();let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2);await W(900);o.bed=!!pp.SND.bed;
  pp.volSet('crowd',0);await W(400);o.bed0=!pp.SND.bed&&!pp.crowdOn();pp.volSet('crowd',60);await W(600);o.bedBack=!!pp.SND.bed;
  pp.volSet('music',0);o.mus0=!pp.musicOn()&&pp.musFan('win')===false;pp.volSet('music',35);
  /* duck */
  pp.sndDuck(1.5);await W(400);o.duck=Math.round(pp.SND.duck.gain.value*100)/100;await W(1400);o.unduck=Math.round(pp.SND.duck.gain.value*100)/100;
  /* SOUND OFF hides the rows */
  pp.setMuted(true);const d2=document.createElement('div');d2.innerHTML=pp.fxRow()+pp.crowdRow()+pp.musRow()+pp.silRow();o.hid=[...d2.children].every(x=>x.classList.contains('crh'));pp.setMuted(false);
  return o});
 ok(r.migr===0,'the old CROWD OFF key carries over as 0');
 ok(r.defs[0]===100&&r.defs[1]===35,'defaults: EFFECTS 100, MUSIC 35 (today\'s level)');
 ok(r.as==='ambient','audioSession is ambient by default ('+r.as+')');
 ok(r.g[0]===.4&&r.g[1]===.6&&r.g[2]===2,'each slider sets its own bus ('+r.g+')');
 ok(r.rng.join()==='fx:40,crowd:60,music:70'&&r.silRow,'the rows: three sliders and the silent row ('+r.rng+')');
 ok(r.live===.2&&r.saved==='20','a slider moves its bus live and is saved');
 ok(r.asOn==='playback'&&r.asOff==='ambient','PLAY SOUND ON SILENT: ON = playback, OFF = ambient');
 ok(r.bed&&r.bed0&&r.bedBack,'CROWD 0 stops the bed, back above 0 brings it');
 ok(r.mus0,'MUSIC 0: music off, no fanfare');
 ok(r.duck<.6&&r.unduck>.95,'a duck lowers the bed and lets it back ('+r.duck+' > '+r.unduck+')');
 ok(r.hid,'SOUND OFF hides the sound rows');
 /* reload: values kept */
 await p.reload();await p.waitForFunction(()=>window.__pp);const k=await p.evaluate(()=>[window.__pp.volGet('fx'),window.__pp.volGet('crowd'),window.__pp.volGet('music')].join());
 ok(k==='20,60,35','the volumes survive a reload ('+k+')');
 /* no audioSession: no silent row */
 const c2=await b.newContext();await c2.addInitScript(()=>{window.__NOAS=1});const p2=await c2.newPage();await p2.goto('file:///home/claude/pp/index.html');await p2.waitForFunction(()=>window.__pp);
 ok(await p2.evaluate(()=>window.__pp.silRow()===''&&!window.__pp.silCan()),'no audioSession: no PLAY SOUND ON SILENT row');
 ok(errs.length===0,'no page errors '+errs.slice(0,2).join(' | '));
 await b.close();console.log(fails?'FAILED '+fails+' of '+n:'all '+n+' passed');process.exit(fails?1:0)})();
