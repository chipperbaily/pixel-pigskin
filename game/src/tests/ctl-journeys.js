/* v4.84 (#196) CONTROL JOURNEYS: the game controls (PLAY CALL, CHECK, MOTION, TIMEOUT, FEEDBACK, REPLAY, MENU, the scoreboard, ...) follow ONE switch
   (ctl.js: CTL_TABLE + each control's own want). After every step of each journey, in CASUAL, STANDARD and COACH:
   (a) what the page shows equals ctlState() for every control (nothing else hides or shows them), and
   (b) the step's own expectation (PLAY CALL back at the snap after the designer, gone under MENU / HOW TO PLAY / REPLAY / HIGHLIGHTS / the defense call ...).
   Also: no CSS rule other than the one [data-ctl-off] rule names these controls with display:none / visibility:hidden.
   Journeys: designer open/close -> game -> snap; MENU -> resume; HOW TO PLAY -> close; a play -> REPLAY -> close; defense call -> pick;
   leave -> new game; game over -> HIGHLIGHTS (when the game has one) -> next game; season end -> HOME -> HOME QUICK GAME. usage: node ctl-journeys.js */
const {chromium}=require('playwright'),fs=require('fs');const URL='file:///home/claude/pp/index.html';let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
const IDS=['gh','ghdd','bMenu','bPlay','bChk','ckm','bMot','hstrip','bRpl','bTo','bFlag','cc','trnt','saveNote','bHl'];
/* (static) no other hide rule on the controls */
{const css=['css-menus.css','css-game.css','css-light.css','css-later.css','css-kit.css'].map(f=>fs.readFileSync('/home/claude/pp/'+f,'utf8')).join('\n').replace(/\/\*[\s\S]*?\*\//g,'');
 const bad=[];for(const r of css.split('}')){const i=r.indexOf('{');if(i<0)continue;const sel=r.slice(0,i),body=r.slice(i+1);if(!/display:\s*none|visibility:\s*hidden/.test(body))continue;
  for(const id of IDS){const re=new RegExp('#'+id+'(?![-\\w])([^,]*)','g');let m;while((m=re.exec(sel))){const tail=m[1];if(/^\s*$|^[.:\[]/.test(tail)&&!/^(::before|::after|\s|\.nm \.bpb)/.test(tail)&&!/ /.test(tail.trim()))bad.push(sel.trim().slice(0,80))}}}
 ok(bad.length===0,'0: no CSS hide rule names a game control except the one switch rule '+JSON.stringify([...new Set(bad)].slice(0,5)))}
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const errs=[];
 for(const sty of['casual','standard','coach']){
  const c=await b.newContext({viewport:{width:844,height:390}});await c.addInitScript(s=>{if(!sessionStorage.getItem('x')){localStorage.clear();sessionStorage.setItem('x',1)}localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style',s);window.__TITLE=1},sty);
  const p=await c.newPage();p.on('pageerror',e=>errs.push(sty+': '+e.message));await p.goto(URL);await p.waitForFunction(()=>window.__pp);
  const T=x=>sty.toUpperCase()+' '+x;
  const vis=()=>p.evaluate(ids=>{const pp=window.__pp;pp.ctlApply();const st=pp.ctlState(),r={},bad=[];for(const id of ids){const e=document.getElementById(id);if(!e)continue;const cs=getComputedStyle(e);
    let v=cs.display!=='none'&&cs.visibility!=='hidden';for(let q=e.parentElement;v&&q&&q!==document.body;q=q.parentElement){if(getComputedStyle(q).display==='none')v=null}   /* null: inside a hidden screen (not the switch's to decide) */
    r[id]=v;if(v!==null&&v!==st.on[id])bad.push(id+(v?' shows':' hidden')+' but the switch says '+(st.on[id]?'on':'off'))}return{r,bad,ov:st.ov}},IDS);
  const step=async(name,exp)=>{await p.waitForTimeout(120);const s=await vis();ok(s.bad.length===0,T(name+': the page follows the switch '+(s.bad.join('; ')||'')+' ['+s.ov+']'));if(exp){const m=exp(s.r,s.ov);ok(m===true,T(name+': '+(m===true?'as expected':m)))}return s};
  const toSnap=()=>p.evaluate(async()=>{const pp=window.__pp;for(let i=0;i<200;i++){const G=pp.G();if(G&&G.mode==='presnap')return true;if(G&&G.mode==='kickoff')pp.kickDeep();if(G&&G.bn)G.bn.left=0;if(G&&G.mode==='dcall'){try{document.querySelector('#dcs .dcbar [data-dc=go]').click()}catch(e){}}await new Promise(r=>setTimeout(r,100))}return false});
  const snapExp=(r)=>r.bPlay&&r.gh&&(sty==='casual'?!r.bChk:r.bChk)?true:'PLAY CALL '+r.bPlay+', CHECK '+r.bChk+', scoreboard '+r.gh;
  const quick=async()=>{await p.evaluate(async()=>{const pp=window.__pp;pp.ttlHide&&pp.ttlHide();pp.HOME.tab='ex';pp.renderHome();pp.show('menu');await new Promise(r=>setTimeout(r,300));document.querySelector('[data-xh="go"]').click()});return toSnap()};   /* v5.47 (#359): a quick game from the QUICK PLAY set-up's KICK OFF, the way HOME's QUICK PLAY now goes */
  const leave=async()=>{await p.evaluate(()=>{const pp=window.__pp;pp.pzOpen()});await p.waitForTimeout(150);await p.evaluate(()=>{const l=document.querySelector('#gpz [data-pz=leave]');l&&l.click()});await p.waitForTimeout(150);await p.evaluate(()=>{const y=document.querySelector('[data-xp=yes]');y&&y.click()});await p.waitForTimeout(300)};
  await p.evaluate(()=>{const pp=window.__pp;const d=pp.stdDraft('A',undefined,false);pp.stdNew(d,1)});
  /* 1 designer -> game */
  await p.evaluate(()=>window.__pp.openDesigner());await step('1a designer open',r=>!r.bPlay&&!r.bChk?true:'game controls show over the designer');
  await p.evaluate(()=>window.__pp.closeDesigner());await step('1b designer closed');
  ok(await quick(),T('1c a quick game reaches the snap'));await step('1d snap after the designer',snapExp);
  /* 2 pause -> resume */
  await p.evaluate(()=>window.__pp.pzOpen());await step('2a MENU open',(r,ov)=>ov.includes('pause')&&!r.bPlay&&!r.bChk&&!r.bTo&&!r.bMenu?true:'under MENU: '+JSON.stringify(r));
  await p.evaluate(()=>window.__pp.pzSet&&window.__pp.pzSet());await step('2b MENU > SETTINGS',(r,ov)=>ov.includes('pauseSet')&&r.bMenu&&!r.bPlay?true:'settings: '+JSON.stringify(r)+' '+ov);
  await p.evaluate(()=>{const pp=window.__pp;pp.pzClose()});await step('2c resumed',snapExp);
  /* 3 help -> close */
  await p.evaluate(()=>window.__pp.helpOpen());await step('3a HOW TO PLAY',(r,ov)=>ov.includes('help')&&!r.bPlay&&!r.gh?true:'help: '+JSON.stringify(r));
  await p.evaluate(()=>window.__pp.helpClose());await step('3b help closed',snapExp);
  /* 4 a play -> REPLAY -> close */
  await p.evaluate(()=>{const pp=window.__pp;const L=pp.gpItems(),it=L.find(x=>/^RUN/.test(x[0]))||L.find(x=>/^PASS/.test(x[0]));it&&it[1]()});
  ok(await toSnap(),T('4a a play runs and the next snap comes'));await step('4b snap after a play',snapExp);
  const hasR=await p.evaluate(()=>{const pp=window.__pp;return !!pp.rplHas()});
  if(hasR){await p.evaluate(()=>window.__pp.rplOpen());await step('4c REPLAY open',(r,ov)=>ov.includes('rpl')&&r.bRpl&&!r.bPlay&&!r.bMenu?true:'replay: '+JSON.stringify(r));
   await p.evaluate(()=>window.__pp.rplClose());await step('4d REPLAY closed',snapExp)}else ok(true,T('4c no replay kept for that play (skipped)'));
  /* 6 the play window over the game */
  await p.evaluate(()=>window.__pp.dciOpen('c2'));await step('6a play window open',(r,ov)=>ov.includes('sheet')&&!r.bPlay?true:'window: '+JSON.stringify(r));
  await p.evaluate(()=>window.__pp.dciClose());await step('6b play window closed',snapExp);
  /* 5 defense call (last in this game: the sheet takes over the drive, then the game is left) */
  await p.evaluate(()=>{const pp=window.__pp;pp.setDefcall&&pp.setDefcall(true);pp.dcAsk(()=>{})});await step('5a CALL YOUR DEFENSE',(r,ov)=>(ov.includes('sheet')||ov.includes('out'))&&!r.bPlay&&!r.bChk?true:'defense call: '+JSON.stringify(r)+' '+ov);
  /* 7 leave -> new game */
  await leave();await step('7a left the game',(r,ov)=>ov.includes('out')&&!r.bPlay&&!r.gh?true:'after leaving: '+JSON.stringify(r));
  ok(await quick(),T('7b a new quick game reaches the snap'));await step('7c snap in the new game',snapExp);
  /* 8 game over -> HIGHLIGHTS (if any) -> next game */
  await p.evaluate(()=>{const pp=window.__pp,L=pp.gpItems(),it=L.find(x=>/^RUN/.test(x[0]))||L.find(x=>/^PASS/.test(x[0]));it&&it[1]()});await toSnap();
  await p.evaluate(()=>{const pp=window.__pp,G=pp.G(),H=pp.HL;try{if(H.last&&!H.top.length){H.g=G;H.top.push(Object.assign({},H.last,{s:5,top:true,cap:'Q1 · a play'}))}}catch(e){}G.clock=0;try{pp.endGame()}catch(e){}});   /* the play just run stands in as this game's highlight */await p.waitForTimeout(500);await step('8a game over',(r,ov)=>ov.includes('out')&&!r.bPlay?true:'post: '+JSON.stringify(r));
  const hl=await p.evaluate(()=>{const b=document.getElementById('bHl');if(b&&b.offsetParent){b.click();return true}return false});
  if(hl){await p.waitForTimeout(400);await step('8b HIGHLIGHTS',(r,ov)=>ov.includes('hl')&&!r.bPlay&&!r.ghdd&&!r.bChk?true:'highlights: '+JSON.stringify(r)+' '+ov);
   await p.evaluate(()=>{try{window.__pp.hlSkip()}catch(e){}try{window.__pp.hlClose()}catch(e){}});await step('8c highlights closed')}else ok(true,T('8b the game had no highlight (skipped)'));
  await p.evaluate(()=>{const b=document.getElementById('bPostGo');b&&b.click()});ok(await quick(),T('8d the next game reaches the snap'));await step('8e snap in the next game',snapExp);
  /* 9 season end -> HOME -> HOME QUICK GAME */
  await leave();await p.evaluate(()=>{const pp=window.__pp,S=pp.S();S.over='champ';if(S.lg&&S.lg.champ==null)S.lg.champ=S.lg.me;pp.ttlHide();pp.lgSeasonEnd()});await p.waitForTimeout(300);
  await step('9a season end',(r)=>!r.bPlay&&!r.gh?true:'season end: '+JSON.stringify(r));
  await p.evaluate(()=>{const b=document.getElementById('bSeaHome');b&&b.click()});await p.waitForTimeout(500);await step('9b season end > HOME',(r)=>!r.bPlay&&!r.gh?true:'HOME: '+JSON.stringify(r));   /* NEXT SEASON needs a really finished season; the forced one here has no playoff results */
  ok(await quick(),T('9c HOME QUICK GAME reaches the snap'));await step('9d snap after the season',snapExp);
  await c.close()}
 ok(errs.length===0,'no page errors '+errs.slice(0,3).join(' | '));
 await b.close();console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})().catch(e=>{console.log('FAIL crash '+e.stack);process.exit(1)});
