/* v4.68 (#151) COHESION LEFTOVERS check. usage: node v468.js
   play-style words; the tutorial in the CASUAL view at COACH, leaving it goes back where it started (HOME / HOW TO PLAY); the LEAVE dialog clock
   is the banner's; wide screens 1.15x; the phone's bottom rail: every label shown and not cut, TEAM's icon is not the SETTINGS gear. */
const {chromium}=require('playwright'),fs=require('fs');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c)fails++;console.log((c?'ok   ':'FAIL ')+m)};
(async()=>{const html=fs.readFileSync('/home/claude/pp/index.html','utf8');ok(/APP_VERSION="(?:[5-9]\.\d\d|4\.(6[89]|[7-9]\d))"/.test(html),'0: version 4.68 or later');
 ok(/Standard: your own plays from the BASIC book, at PRO, plus CHECK, timeouts and scouting\./.test(html)&&!/you kick, call timeouts and spend your upgrades/.test(html),'1: STANDARD says what it adds in football terms');
 ok((html.match(/Your play style sets the starting value; change it any time\./g)||[]).length>=1&&/The 4th-down choice stays yours/.test(html),'1: UPGRADES says the play style only sets its starting value (v5.84: a style now sets KICKS)');
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const page=async(vp,sty,mob)=>{const c=await b.newContext(Object.assign({viewport:vp},mob?{isMobile:true,hasTouch:true}:{}));await c.addInitScript(s=>{if(!sessionStorage.getItem('clr')){localStorage.clear();sessionStorage.setItem('clr','1')}localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style',s);localStorage.setItem('pixelPigskin.upright','1');window.__INST=1},sty);
  const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,140)));await p.goto('file:///home/claude/pp/index.html');await p.waitForFunction(()=>window.__pp);return{c,p,errs}};
 /* tutorial at COACH, from HOME and from HOW TO PLAY */
 for(const from of['home','help']){const{c,p,errs}=await page({width:844,height:390},'coach');
  const r=await p.evaluate(async from=>{const pp=window.__pp,W=ms=>new Promise(r=>setTimeout(r,ms)),o={};if(from==='help')pp.openHelp();else pp.ttlShow(true);await W(200);
   localStorage.removeItem('pixelPigskin.tut');pp.tutGo();await W(500);for(let g=0;g<60&&pp.G()&&pp.G().mode!=='presnap';g++){if(pp.G().mode==='kickoff')pp.kickDeep();await W(100)}
   o.ly=pp.lyNow?pp.lyNow():'?';const vis=id=>{const e=document.getElementById(id);return!!(e&&e.offsetParent&&getComputedStyle(e).display!=='none'&&getComputedStyle(e).visibility!=='hidden')};o.coachBits=['bMot','bChk','hstrip'].filter(vis);
   pp.xpOpen(true);await W(200);const x=document.getElementById('xp');o.xpTxt=x?x.innerText.replace(/\s+/g,' '):'';o.banner=(document.getElementById('ghq')||{}).textContent+' '+(document.getElementById('ght')||{}).textContent;
   const yes=x&&[...x.querySelectorAll('[data-xp]')].find(b=>/^(yes|abandon)$/.test(b.dataset.xp));if(yes)yes.click();await W(300);if(document.querySelector('#xp [data-xp="yes"]'))document.querySelector('#xp [data-xp="yes"]').click();await W(400);
   o.after={xh:!!document.querySelector('[data-xh="go"]'),ttl:!!document.querySelector('#ttl.on'),help:!!(document.querySelector('.screen.on')&&/HOW TO PLAY|REPLAY TUTORIAL/.test(document.querySelector('.screen.on').innerText)),scr:[...document.querySelectorAll('.screen.on')].map(e=>e.id).join(',')};o.tutOn=pp.TUT?pp.TUT.on:null;o.lyAfter=pp.lyNow();return o},from);
  ok(r.ly==='casual'&&!r.coachBits.length,'2 ('+from+'): at COACH the tutorial shows the CASUAL view (layer '+r.ly+', coach bits on screen: '+r.coachBits.join(',')+')');
  ok(r.xpTxt.includes(r.banner.trim()),'3 ('+from+'): the LEAVE dialog shows the banner clock "'+r.banner+'"');
  ok(from==='home'?r.after.xh:r.after.help,'4 ('+from+'): leaving goes back to '+(from==='home'?'the QUICK PLAY set-up (v5.52 #373: from HOME the first game ends on the set-up, not HOME)':'HOW TO PLAY')+' '+JSON.stringify(r.after));
  ok(r.lyAfter==='coach','4 ('+from+'): after leaving, the saved style is back ('+r.lyAfter+')');
  ok(!errs.length,'5 ('+from+'): no page errors '+errs.join(' | '));await c.close()}
 /* wide screen 1.15x, phone no zoom */
 for(const vp of[{width:1180,height:820},{width:844,height:390}]){const{c,p}=await page(vp,'coach');
  const z=await p.evaluate(async()=>{const pp=window.__pp,W=ms=>new Promise(r=>setTimeout(r,ms));pp.ttlShow(true);await W(200);const t=document.querySelector('#ttl.on>*');const home=t?getComputedStyle(t).zoom:'none';
   const d=pp.stdDraft('Z',undefined,false);pp.stdNew(d,1);pp.hmPlay(pp.S().id);await W(200);const h=document.querySelector('#hub.on>*:not(.abar)');return{home,hub:h?getComputedStyle(h).zoom:'none'}});
  const want=vp.width>1000?'1.15':'1';ok(z.home===want&&z.hub===want,'6 '+vp.width+'x'+vp.height+': menu content zoom '+want+' ('+JSON.stringify(z)+')');await c.close()}
 /* the phone's bottom rail */
 {const{c,p}=await page({width:390,height:844},'coach',true);
  const r=await p.evaluate(async()=>{const pp=window.__pp,W=ms=>new Promise(r=>setTimeout(r,ms));const d=pp.stdDraft('RAIL',undefined,false);pp.stdNew(d,1);pp.hmPlay(pp.S().id);await W(300);
   const bs=[...document.querySelectorAll('#nav button')];const lab=bs.map(b=>{const s=b.querySelector('.s');return{t:s&&s.textContent,shown:!!s&&getComputedStyle(s).display!=='none',cut:!!s&&s.getBoundingClientRect().width>b.getBoundingClientRect().width+1,fs:s?parseFloat(getComputedStyle(s).fontSize):0}});
   const ic=k=>{const b=document.querySelector('#nav [data-shn="'+k+'"]');const sv=b&&b.querySelector('svg,i,canvas,span:not(.s):not(.l)');return sv?sv.outerHTML:''};return{lab,team:ic('team'),gear:ic('set')}});
  ok(r.lab.length>=5&&r.lab.every(x=>x.shown&&!x.cut&&x.fs>=9),'7: 390x844: every rail tab shows its label, none cut, 9 px or larger '+JSON.stringify(r.lab.map(x=>x.t+':'+x.fs)));
  ok(r.team&&r.team!==r.gear,'7: TEAM has its own icon (not the SETTINGS gear)');await c.close()}
 await b.close();console.log(fails?fails+' of '+n+' FAILED':'ALL '+n+' OK');process.exit(fails?1:0)})().catch(e=>{console.log('FAIL v468: '+e.message);process.exit(1)});
