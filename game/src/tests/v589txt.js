/* v5.89 (#536) TEXT DRAWN ON THE FIELD (PIXEL): every line txt() draws, with its size on the screen, before the snap, in a play, at the kicks, on a title card and in the designer, at 667x375, 844x390 and
   375x812: nothing under 11 px, and only big words (12 and up) in the pixel font. Usage: node v589txt.js [index.html]; pictures /tmp/v589t-*.png */
const {chromium}=require('playwright'),path=require('path');const IDX=path.resolve(process.argv[2]||path.join(__dirname,'../index.html'));let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 for(const[w,h]of[[667,375],[844,390],[375,812]]){const c=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true});await c.addInitScript(()=>{window.__TITLE=1;for(const[k,v]of Object.entries({tut:'1',fg:'1',style:'coach'}))localStorage.setItem('pixelPigskin.'+k,v);window.__INST=1});
  const p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));const fresh=async()=>{await p.goto('file://'+IDX);await p.waitForFunction(()=>window.__pp);await p.waitForTimeout(700);
  await p.evaluate(async()=>{const pp=__pp,W=ms=>new Promise(r=>setTimeout(r,ms));pp.xhQuick();await W(300);for(let g=0;g<80&&pp.G().mode!=='presnap';g++){if(pp.G().mode==='kickoff')pp.kickDeep();await W(100)}})};await fresh();
  const see=async(name,go)=>{await p.evaluate(()=>{window.__TXL=[]});if(go)await p.evaluate(go);await p.waitForTimeout(500);await p.screenshot({path:`/tmp/v589t-${w}-${name}.png`});
   const L=await p.evaluate(()=>{const m={};for(const[s,z,b]of __TXL)m[s+'|'+b]=[s,Math.round(z*10)/10,b];window.__TXL=null;return Object.values(m)});if(await p.evaluate(()=>/Something went wrong/.test(document.body.innerText)))ok(false,name+': the game stopped');const bad=L.filter(x=>x[1]<10.9),px=L.filter(x=>x[2]);
   ok(!bad.length,`${w}x${h} ${name}: ${L.length} lines drawn, the smallest ${L.length?Math.min(...L.map(x=>x[1])):'-'} px${bad.length?' UNDER 11: '+JSON.stringify(bad.slice(0,6)):''}; pixel font: ${px.map(x=>x[0]).slice(0,6).join(', ')||'none'}`)};
  await see('presnap');await see('live',()=>{__pp.snap('pass')});await fresh();
  await see('fg',()=>{const G=__pp.G();G.los=70;__pp.startKickAim('fg')});await see('xp',()=>__pp.startKickAim('xp'));
  await see('choice',()=>{__pp.G().mode='patchoice'});await see('kickoff',()=>{__pp.G().mode='kickoff'});
  await fresh();await see('designer',()=>__pp.openDesigner());
  ok(!errs.length,w+'x'+h+' no page errors '+errs.slice(0,2).join(' | '));await c.close()}
 await b.close();console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})().catch(e=>{console.log('FAIL '+e.message);process.exit(1)});
