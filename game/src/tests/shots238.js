const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const ctx=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>{window.__PBPOFF=true;window.__SQOFF=true;window.__PARKOFF=true;try{localStorage.setItem('pixelPigskin.upright','{"v":1,"on":1}')}catch(e){}});
 await p.goto('file:///home/claude/pp/index.html');await p.waitForTimeout(300);
 /* a maroon/gold team that has a WHITE uniform, with sleeves set on its HOME jersey */
 await p.evaluate(()=>{const pp=window.__pp;pp.lgNew(pp.lgMake('SHOT','NFL'),1);const S=pp.S(),L=S.lg,t=L.teams[L.me];t.name='COUGARS';t.col={c:'#7f1d1d',d:'#ffd400'};t.two=false;t.wd=null;t.uni=null;pp.czWd(t);
  t.wd.jersey[0].sleeve='#ffd400';
  const o=L.teams[(L.me+1)%L.teams.length];o.col={c:'#2b66ff',d:'#ffffff'};o.wd=null;o.uni=null;pp.czWd(o);pp.saveNow()});
 /* 1. the field before a snap */
 await p.evaluate(()=>{const pp=window.__pp;pp.startGame();for(let i=0;i<400&&pp.G().mode!=='presnap';i++)pp.update(.5)});await p.waitForTimeout(500);
 await p.screenshot({path:'/home/claude/shots/1_field.png'});
 /* 2. LOOK, TEAM step */
 await p.evaluate(()=>{const pp=window.__pp;const S=pp.S();pp.HOME.cz={src:S.id,team:S.lg.me,cat:'jersey',step:'team'};pp.HOME.tab='cz';pp.renderHome();pp.show('menu')});
 await p.waitForTimeout(500);
 const vis=await p.evaluate(()=>({menu:getComputedStyle(document.getElementById('menu')).display,rows:document.querySelectorAll('canvas[data-czr]').length}));console.log(JSON.stringify(vis));
 await p.screenshot({path:'/home/claude/shots/2_look_team.png'});
 await p.evaluate(()=>{const e=document.getElementById('czrows');if(e)e.scrollIntoView({block:'start'})});await p.waitForTimeout(300);
 await p.screenshot({path:'/home/claude/shots/2b_look_team_rows.png'});
 /* 3. LOOK, WARDROBE step with SLEEVES */
 await p.evaluate(()=>{const pp=window.__pp;pp.HOME.cz.step='ward';pp.renderHome();pp.show('menu')});await p.waitForTimeout(400);
 await p.evaluate(()=>{const e=document.querySelector('[data-csw="w:sleeve"]');if(e)e.scrollIntoView({block:'center'})});await p.waitForTimeout(300);
 await p.screenshot({path:'/home/claude/shots/3_look_wardrobe.png'});
 console.log('errs',errs.length,errs.slice(0,2).join('|'));await b.close()})();
