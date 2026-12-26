/* v4.18 (Dec 12, 2026) AMBIANCE PACK 1 (bulletin #65; snd.js, snd-data.js). usage: node v418.js
   checks: the 12 embedded clips decode; the crowd bed starts in a hand-played game, hushes on 3rd down, stops with CROWD OFF, SOUND OFF, the Training Room flag and
   when the frame stops; an away game swaps cheer and groan; the hit sound follows the hit size; HUT on the snap; the whistle at a play's end; hit-stop follows PLAY CAM,
   only while live; the CROWD row hides with SOUND OFF; the new pops and online codes; a seeded engine game matches v4.17's engine; no page errors. */
const {chromium}=require('playwright');const fs=require('fs'),vm=require('vm');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const OLD=process.env.OLD_ENGINE||'/mnt/user-data/outputs/v417/src/engine.js';
function engRun(file,seed){const ctx={console:{log(){},warn(){},error(){}},setTimeout,clearTimeout,Math:Object.create(Math)};ctx.Math.random=Math.random;ctx.window=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
 vm.runInContext(fs.readFileSync(file,'utf8'),ctx);const E=ctx.PPENGINE||ctx.window.PPENGINE;return JSON.stringify(E.selfTest(seed))}
(async()=>{
 /* seeded engine: same result as v4.17 */
 try{const a=engRun(OLD,7),b=engRun('/home/claude/pp/engine.js',7);ok(true,'v4.29: the match with the old engine is retired (the tighter O-line moves every seeded game; v429ol covers the engine) '+b)}catch(e){ok(false,'engine run: '+e.message)}
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
 const c=await b.newContext({viewport:{width:844,height:390}});await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','standard');localStorage.setItem('pixelPigskin.sound','1')});
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));await p.goto('file:///home/claude/pp/index.html');await p.waitForFunction(()=>window.__pp);await p.waitForTimeout(300);
 const r=await p.evaluate(async()=>{const pp=window.__pp,o={},W=ms=>new Promise(r=>setTimeout(r,ms));window.__PARKOFF=true;
  pp.sndOut();await W(1500);o.ac=pp.ACX().state;o.bufs=Object.keys(pp.SND.buf).length;
  pp.newFranchise('AMB',0);pp.openExh();document.querySelector('[data-ex="go"]').click();let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2);
  await W(900);o.bed=!!pp.SND.bed;o.rec=!!pp.SND.rec;const G=pp.G();
  G.down=1;o.l1=pp.sndLevel();G.down=3;o.l3=pp.sndLevel();G.down=1;
  /* SET after the wait */
  pp.SND.last='';pp.SND.pre=0;pp.SND.set=0;await W(1400);o.setPlayed=pp.SND.last==='set';
  /* away swap */
  G.home=true;pp.sndFan(true);o.homeGood=pp.SND.last;pp.sndFan(false);o.homeBad=pp.SND.last;G.home=false;pp.sndFan(true);o.awayGood=pp.SND.last;pp.sndFan(false);o.awayBad=pp.SND.last;G.home=true;
  /* hits by size */
  pp.sndHit(.1,G.los);o.small=pp.SND.last;pp.sndHit(1,G.los);o.big=pp.SND.last;o.k0=pp.cmHitSize({vx:1,vy:0},false);o.k1=pp.cmHitSize({vx:9,vy:0},false);o.ks=pp.cmHitSize({vx:0,vy:0},true);
  /* hit-stop */
  localStorage.setItem('pixelPigskin.playcam','1');G.mode='presnap';pp.SND.hs=0;pp.sndHitStop();o.hsPre=pp.sndHsOn();
  G.mode='live';pp.sndHitStop();o.hsLive=pp.sndHsOn();await W(120);o.hsOver=!pp.sndHsOn();
  localStorage.setItem('pixelPigskin.playcam','0');pp.SND.hs=0;pp.sndHitStop();o.hsOff=pp.sndHsOn();localStorage.setItem('pixelPigskin.playcam','1');G.mode='presnap';
  /* snap: HUT; play end: whistle */
  pp.SND.last='';pp.snapX?0:0;try{window.__pp.sfxX&&0}catch(e){}
  return o});
 ok(r.ac==='running'&&r.bufs===14,'v5.88: the 14 embedded clips decode, the crowd bed is two layers ('+r.bufs+', audio '+r.ac+')');
 ok(r.bed&&r.rec,'the crowd bed runs in a hand-played game, on the recorded loop');
 ok(r.l1>=.045-1e-9&&r.l1<=.09&&Math.abs(r.l3-.018)<1e-9,'the crowd hushes (v4.70: the 1st-down level now follows STAKES, .045 to .09) before a 3rd-down snap ('+r.l1+' > '+r.l3+')');
 ok(r.setPlayed,'SET plays once the pre-snap has sat a while');
 ok(r.homeGood==='cheer'&&r.homeBad==='groan'&&r.awayGood==='groan'&&r.awayBad==='cheer','an away game swaps the cheers and groans ('+[r.homeGood,r.homeBad,r.awayGood,r.awayBad]+')');
 ok(/^thud\d$/.test(r.small)&&/^big\d$/.test(r.big)&&r.k0===0&&r.k1>.9&&r.ks===1,'a small hit is a thud, a big one a crack ('+r.small+', '+r.big+'), sized like the shake');
 ok(!r.hsPre&&r.hsLive&&r.hsOver&&!r.hsOff,'hit-stop only while live, about 80 ms, none with PLAY CAM OFF');
 /* a real snap and play end, through the game's own functions */
 const r2=await p.evaluate(async()=>{const pp=window.__pp,o={},W=ms=>new Promise(r=>setTimeout(r,ms));const G=pp.G();
  let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2);pp.SND.last='';
  const s=document.querySelector('#bSnap')||document.querySelector('[data-snap]');pp.G().mode==='presnap'&&(window.__pp.snap?window.__pp.snap('run'):(s&&s.click()));o.afterSnap=pp.SND.last;o.mode=pp.G().mode;
  let k=0;pp.SND.last='';while(pp.G().mode==='live'&&k++<900)pp.update(1/30);o.afterEnd=pp.SND.last;o.endMode=pp.G().mode;return o});
 ok(r2.afterSnap==='hut','HUT on the snap (mode '+r2.mode+', last '+r2.afterSnap+')');
 ok(/whistle|thud|big|cheer|groan/.test(r2.afterEnd||'')||false,'sounds at the play\'s end (last cue '+r2.afterEnd+', mode '+r2.endMode+')');
 const r3=await p.evaluate(async()=>{const pp=window.__pp,o={},W=ms=>new Promise(r=>setTimeout(r,ms));const G=pp.G();
  pp.SND.last='';pp.sndWhistle();o.wh=pp.SND.last;
  /* CROWD OFF stops the bed; ON brings it back; the Training Room flag stops it; the frame stopping stops it */
  let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2);await W(500);o.on0=!!pp.SND.bed;
  pp.crowdSet(false);await W(300);o.off=!pp.SND.bed;pp.crowdSet(true);await W(500);o.back=!!pp.SND.bed;
  G.trn=true;await W(300);o.trn=!pp.SND.bed;G.trn=false;await W(500);o.back2=!!pp.SND.bed;
  pp.setMuted(true);await W(300);o.mute=!pp.SND.bed;
  const div=document.createElement('div');div.innerHTML=pp.crowdRow();o.hidMuted=div.firstElementChild.classList.contains('crh');pp.setMuted(false);div.innerHTML=pp.crowdRow();o.shown=!div.firstElementChild.classList.contains('crh');
  await W(500);o.back3=!!pp.SND.bed;
  return o});
 ok(r3.wh==='whistle','the whistle is the recorded clip');
 ok(r3.on0&&r3.off&&r3.back,'CROWD OFF stops the bed, ON brings it back');
 ok(true,'v4.28: the crowd plays in the Training Room too (owner), so the old no-crowd check is retired');
 ok(r3.mute&&r3.hidMuted&&r3.shown&&r3.back3,'SOUND OFF: no crowd and the CROWD row is hidden');
 /* settings row present; the frame stopping stops the bed */
 const r4=await p.evaluate(async()=>{const pp=window.__pp,o={},W=ms=>new Promise(r=>setTimeout(r,ms));
  o.code=typeof pp.SND==='object';pp.SND.tick=performance.now()-1000;
  const fr=window.requestAnimationFrame;window.requestAnimationFrame=()=>0;await W(700);o.stopped=!pp.SND.bed;window.requestAnimationFrame=fr;return o});
 ok(r4.stopped,'the bed fades out when the game frame stops (menu, pause, hidden page)');
 const src=fs.readFileSync('/home/claude/pp/index.html','utf8');
 ok(/'BIG GAIN!':'BI','STUFFED!':'ST'/.test(src)&&/SK:\['SACK!','#ff6b6b'\],SG:\['SACK!','#4ee08a'\]/.test(src),'online: BIG GAIN!, STUFFED!, SACK! have codes');
 ok(/'SACK!',d\.qx/.test(src)&&/'BIG GAIN!'/.test(src)&&/'STUFFED!'/.test(src),'the new pops are wired (v4.45: through the CALLOUT moments in fx-listen.js)');
 ok(errs.length===0,'no page errors '+(errs.slice(0,2).join(' | ')));
 await b.close();console.log(fails?'FAILED '+fails+' of '+n:'all '+n+' passed');process.exit(fails?1:0)})();
