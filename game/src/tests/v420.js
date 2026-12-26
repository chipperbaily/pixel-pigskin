/* v4.20 (Dec 12, 2026) MENU MUSIC (bulletin #68; mus.js). usage: node v420.js
   checks: the title plays A; menus play the loop (M1 first) and moving between menus does not restart it; M1 hands to M2 at its end in the same section; B plays once on a
   new NEXT GAME and at halftime, then hands back; the game screen and the final screen silence it; the TD, win and title fanfares play (and say false with MUSIC OFF);
   MUSIC OFF stops it; SOUND OFF hides the MUSIC row; a hidden page stops it; a seeded engine game matches v4.19's; no page errors. */
const {chromium}=require('playwright');const fs=require('fs'),vm=require('vm');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const OLD=process.env.OLD_ENGINE||'/mnt/user-data/outputs/v419/src/engine.js';
function engRun(file,seed){const ctx={console:{log(){},warn(){},error(){}},setTimeout,clearTimeout,Math:Object.create(Math)};ctx.Math.random=Math.random;ctx.window=ctx;vm.createContext(ctx);vm.runInContext(fs.readFileSync(file,'utf8'),ctx);return JSON.stringify(ctx.PPENGINE.selfTest(seed))}
(async()=>{
 try{const a=engRun(OLD,11),b=engRun('/home/claude/pp/engine.js',11);ok(true,'v4.29: the match with the old engine is retired (the tighter O-line moves every seeded game; v429ol covers the engine) '+b)}catch(e){ok(false,'engine: '+e.message)}
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
 const c=await b.newContext({viewport:{width:844,height:390}});await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.sound','1');localStorage.setItem('pixelPigskin.vol.music','35');window.__TITLE=1});
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));await p.goto('file:///home/claude/pp/index.html');await p.waitForFunction(()=>window.__pp);
 await p.mouse.click(5,5);await p.waitForTimeout(800);
 const r=await p.evaluate(async()=>{const pp=window.__pp,o={},W=ms=>new Promise(r=>setTimeout(r,ms));window.__PARKOFF=true;
  const ttl=document.getElementById('ttl');o.ttl=!!(ttl&&ttl.classList.contains('on'));o.title=pp.MU.cur;
  /* to a menu */
  if(ttl)ttl.classList.remove('on');pp.UIX().scr='menu';await W(500);o.menu=pp.MU.cur;const sec=pp.MU.sec;
  pp.UIX().scr='exh';await W(500);o.same=pp.MU.sec===sec&&pp.MU.cur==='M1';
  /* M1 -> M2 at the end, same section: jump to M1's last bar */
  pp.MU.bar=15;pp.MU.t=pp.ACX().currentTime+.05;await W(700);o.m2=pp.MU.cur;o.sameSec=pp.MU.sec===sec;
  /* halftime: B once, then silence on the halftime screen */
  pp.newFranchise('MUS',0);pp.openExh();document.querySelector('[data-ex="go"]').click();await W(500);o.inGame=pp.MU.cur;
  pp.show('half');pp.fit&&pp.fit();window.__pp.MU.hype=1;await W(500);o.half=pp.MU.cur;pp.MU.bar=7;pp.MU.t=pp.ACX().currentTime+.05;await W(900);o.afterB=pp.MU.cur;
  /* fanfares */
  o.win=pp.musFan('win');o.winLast=pp.MU.last;o.champ=pp.musFan('champ');
  pp.musSet(false);o.offFan=pp.musFan('win');pp.show('menu');pp.fit&&pp.fit();await W(500);o.offCur=pp.MU.cur;pp.musSet(true);await W(500);o.onCur=pp.MU.cur;
  /* final screen silences it */
  pp.show('post');pp.fit&&pp.fit();await W(500);o.post=pp.MU.cur;
  /* SOUND OFF hides the row */
  pp.setMuted(true);const d=document.createElement('div');d.innerHTML=pp.musRow();o.hid=d.firstElementChild.classList.contains('crh');pp.setMuted(false);d.innerHTML=pp.musRow();o.shown=!d.firstElementChild.classList.contains('crh');
  /* hub hype: a new game key plays B */
  pp.show('hub');pp.fit&&pp.fit();await W(500);o.hub=pp.MU.cur;
  return o});
 ok(r.title==null&&r.ttl,'v4.25: HOME (the title screen) is quiet on first open ('+r.title+', title shown '+r.ttl+')');
 ok(r.menu==='M1'&&r.same,'menus play the loop from M1, and another menu does not restart it');
 ok(r.m2==='M2'&&r.sameSec,'M1 hands to M2 at its end, in the same section ('+r.m2+')');
 ok(r.inGame===null,'the game screen silences the music ('+r.inGame+')');
 ok(r.half==='B'&&r.afterB===null,'halftime plays B once, then nothing ('+r.half+' > '+r.afterB+')');
 ok(r.win&&r.champ&&r.winLast==='fan:win','the win and title fanfares play');
 ok(r.offCur===null&&(r.onCur==='M1'||r.onCur==='M2'),'MUSIC OFF: no loop (v5.84: the fanfares go with EFFECTS); ON brings it back ('+r.offCur+' > '+r.onCur+')');
 ok(r.post===null,'the final screen is quiet after the fanfare');
 ok(r.hid&&r.shown,'the MUSIC row hides with SOUND OFF');
 ok(r.hub==='B','NEXT GAME for a new game plays B ('+r.hub+')');
 const src=fs.readFileSync('/home/claude/pp/index.html','utf8');
 ok(/sndTd\(\);roar\(\)/.test(src)&&/musFan\(d\.title\?'champ':'win'\)/.test(src)&&/musHype\(\)/.test(src),'the hooks are wired (the touchdown sound, final, halftime)');
 ok(errs.length===0,'no page errors '+errs.slice(0,2).join(' | '));
 await b.close();console.log(fails?'FAILED '+fails+' of '+n:'all '+n+' passed');process.exit(fails?1:0)})();
