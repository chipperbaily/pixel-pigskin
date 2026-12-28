/* v5.22 (#277): the v5.21 walk misses. Stakes respect the 100 floor; a forfeited placement reads FORFEIT / placed 100 (neutral); the default team name
   is set once from the nickname and fits 16 without a cut word; big badges (88 px+) have the ribbon; RANKED's top bar stays one line upright; the
   team name box shows 16 capitals sideways. usage: node v522.js [index.html] */
const {chromium}=require('playwright');const URL='file://'+(process.argv[2]||'/home/claude/pp/index.html');let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 for(const vp of[{width:844,height:390},{width:375,height:812}]){const W=vp.width+'x'+vp.height;
  const c=await b.newContext({viewport:vp});await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','standard');localStorage.setItem('pixelPigskin.friends',JSON.stringify({v:1,nick:'TREAVOR'}));window.__INST=1});
  const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto(URL);await p.waitForFunction(()=>window.__pp);
  const r=await p.evaluate(async()=>{const pp=window.__pp,Wt=ms=>new Promise(r=>setTimeout(r,ms)),o={},q=s=>document.querySelector(s);
   localStorage.setItem('pixelPigskin.ranked',JSON.stringify({v:1,r:100,g:1,hist:[{me:0,op:20,lv:2,d:null,r:100,pl:1,ff:1}]}));pp.RKD.st=null;pp.rkOpen();await Wt(80);
   o.stk=q('#rk .rkstk').textContent.replace(/\s+/g,' ');o.row=q('#rk .rkgm').textContent;o.rowCls=q('#rk .rkgm .rkd').className;
   o.name=pp.rtGet().n;o.ribbon=/letter-spacing="1"/.test(q('#rk .rkhero').innerHTML);
   const bar=[...document.querySelectorAll('#rk .rktop .rktb')].map(e=>Math.round(e.getBoundingClientRect().height));o.bar=bar;
   o.hero=Math.round(q('#rk .rkhero .rkbdg').getBoundingClientRect().width);
   pp.rtOpenEd();await Wt(60);q('#rt [data-mt="p:colors"]').click();q('#rt [data-mt="name"]').click();const i=q('#rtnm');i.value="HALL OF FAME KIN";o.nameFits=i.scrollWidth<=i.clientWidth+1;return o});
  ok(/Lose by 1 0/.test(r.stk)&&/Lose by 20\+ 0/.test(r.stk),W+' #277 1: at 100 a loss costs 0 '+r.stk);
  ok(/FORFEIT/.test(r.row)&&/placed 100/.test(r.row)&&/rkneu/.test(r.rowCls),W+' #277 2: a forfeited placement reads FORFEIT · placed 100 (neutral) '+r.row);
  ok(r.name==="TREAVOR'S BISON",W+' #277 3: the default name fits 16 with a whole word: '+r.name);
  ok(r.ribbon&&r.hero>=100,W+' #277 4: the hero badge has its ribbon and is about 110 px ('+r.hero+')');
  ok(r.bar.every(h=>h<=48),W+' #277 5: the top bar buttons are one line '+JSON.stringify(r.bar));
  if(vp.width===844)ok(r.nameFits,W+' #277 6: the team name box shows a 16-capital name');
  ok(!errs.length,W+' no page errors '+errs.slice(0,2).join(' | '));await c.close()}
 await b.close();console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})();
