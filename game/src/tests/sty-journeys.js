/* v4.90 (#201) STYLE JOURNEYS: one table (p1.js STY_TABLE: feature x CASUAL / STANDARD / COACH) decides what each play style shows.
   (0) no screen file checks the style itself any more (lvCas / lvStd / lvCoach / styHidden / styShow / styCur()==='...' are gone, except the
   style cards (sy.js styCards: the first pick and SETTINGS, v5.84) and the settings screen that sets the style);
   (1) for each style, styShows(f) gives the table's column for every feature;
   (2) a short scripted game in each style, checked against the table on the screens it reaches: HOME's league hub (simple GAME tab, the 0-10
   numbers), PLAYBOOK (OPTIONS, DESIGNER), SETTINGS (the simple page), the snap (CHECK, the last-call strip, the beats line on PLAY CALL), CHECK's
   MOTION, and halftime (the full box score, the TRY tips). usage: node sty-journeys.js */
const {chromium}=require('playwright'),fs=require('fs');const URL='file:///home/claude/pp/index.html';let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
{const src=fs.readdirSync('/home/claude/pp').filter(f=>/\.js$/.test(f)&&!/^(engine|engine-check|engine-api|full|snd-data)\.js$/.test(f)).map(f=>[f,fs.readFileSync('/home/claude/pp/'+f,'utf8')]);
 const bad=[];for(const[f,s]of src){const t=s.replace(/\/\*[\s\S]*?\*\//g,'');for(const re of[/\blvCas\(|\blvStd\(|\blvCoach\(/g,/\bstyHidden\(|\bstyShow\(/g,/styCur\(\)\s*[!=]==/g,/lyNow\(\)\s*[!=]==/g]){let m;while((m=re.exec(t))){if(f==='tu.js'||f==='sy.js'&&/setRaw\('style'\)&&$/.test(t.slice(0,m.index))||f==='p1.js'&&/STY_COL/.test(t.slice(m.index-80,m.index+80)))continue;bad.push(f+': '+t.slice(Math.max(0,m.index-30),m.index+30).replace(/\s+/g,' '))}}}
 ok(bad.length===0,'0: no screen file checks the style itself '+JSON.stringify(bad.slice(0,5)))}
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const errs=[];
 for(const sty of['casual','standard','coach']){const col={casual:0,standard:1,coach:2}[sty],T=x=>sty.toUpperCase()+' '+x;
  const c=await b.newContext({viewport:{width:844,height:390}});await c.addInitScript(s=>{if(!sessionStorage.getItem('x')){localStorage.clear();sessionStorage.setItem('x',1)}localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style',s);window.__TITLE=1},sty);
  const p=await c.newPage();p.on('pageerror',e=>errs.push(sty+': '+e.message));await p.goto(URL);await p.waitForFunction(()=>window.__pp);
  const want=f=>p.evaluate(([f,col])=>!!window.__pp.STY_TABLE[f][col],[f,col]);
  /* 1 the table and styShows agree */
  const m=await p.evaluate(col=>{const pp=window.__pp;return Object.keys(pp.STY_TABLE).filter(f=>pp.styShows(f)!==!!pp.STY_TABLE[f][col])},col);ok(m.length===0,T('1: styShows follows the table for all '+(await p.evaluate(()=>Object.keys(window.__pp.STY_TABLE).length))+' features '+m));
  await p.evaluate(()=>{const pp=window.__pp;const d=pp.stdDraft('A',undefined,false);pp.stdNew(d,1);pp.ttlHide();pp.renderHub()});await p.waitForTimeout(300);
  /* 2 hub */
  {const r=await p.evaluate(()=>({cas:!!document.querySelector('#hub .hbcas, #hub [class*=cas]'),num:/out of 10/i.test(document.getElementById('hub').textContent)}));
   const sh=await want('simpleHub');ok(r.cas===sh||!sh&&!r.cas,T('2a: league hub simple GAME tab '+(sh?'shown':'not shown')+' '+JSON.stringify(r)));}
  /* 3 playbook */
  await p.evaluate(()=>window.__pp.openBook());await p.waitForTimeout(300);
  {const r=await p.evaluate(()=>({opt:!!document.querySelector('#book [data-bkopt]')}));ok(r.opt===await want('bookOptions'),T('3a: PLAYBOOK OPTIONS '+JSON.stringify(r)));
   await p.evaluate(()=>{const b=document.querySelector('#book [data-bkopt]');b&&b.click()});await p.waitForTimeout(200);
   const d=await p.evaluate(()=>!!document.querySelector('#book [data-bk=open]'));ok(d===(await want('designer'))&&(await want('bookOptions'))||!d&&!(await want('designer')),T('3b: DESIGNER button '+d))}
  /* 4 settings */
  await p.evaluate(()=>window.__pp.openSet());await p.waitForTimeout(300);
  {const s=await p.evaluate(()=>!!document.querySelector('.setcas'));ok(s===await want('simpleSettings'),T('4: the simple settings page '+s))}
  /* 5 the snap */
  await p.evaluate(()=>{const pp=window.__pp;pp.ttlShow(true);pp.xhQuick()});
  const toSnap=()=>p.evaluate(async()=>{const pp=window.__pp;for(let i=0;i<150;i++){const G=pp.G();if(G&&G.mode==='presnap')return true;if(G&&G.mode==='kickoff')pp.kickDeep();if(G&&G.bn)G.bn.left=0;if(G&&G.mode==='dcall'){try{document.querySelector('#dcs .dcbar [data-dc=go]').click()}catch(e){}}await new Promise(r=>setTimeout(r,100))}return false});
  ok(await toSnap(),T('5a: a quick game reaches the snap'));await p.waitForTimeout(200);
  {const r=await p.evaluate(()=>{const v=id=>{const e=document.getElementById(id);return!!e&&getComputedStyle(e).display!=='none'};return{chk:v('bChk'),bpb:!!document.querySelector('#bPlay .bpb')}});
   ok(r.chk===await want('check'),T('5b: CHECK '+r.chk));ok(!r.bpb||await want('beatsLine')||await want('plainWords'),T('5c: a line under the play name on PLAY CALL only where the table has one (beats line, or CASUAL plain words, v4.91) '+r.bpb))}
  /* 5e (v5.02, #216): the SUGGESTED plays and the PLAY CALL default come only from the plays on this style's own CALL A PLAY sheet; CASUAL's first snap is a plain drop-back pass */
  {const r=await p.evaluate(()=>{const pp=window.__pp,S=pp.S(),L=pp.sugSheet(),sg=pp.sugCached().map(c=>c.i),cp=pp.callPlay(),ci=cp?S.plays.indexOf(cp):-1;return{L,sg,ci,name:cp&&cp.name,qp:!!(cp&&cp.qp),run:!!(cp&&cp.run),pa:!!(cp&&cp.pa)}});
   ok(!r.L||(r.sg.every(i=>r.L.includes(i))&&r.L.includes(r.ci)),T('5e: the suggestion and the default call are plays on its own sheet '+r.name+' '+JSON.stringify(r.sg)));
   if(sty==='casual')ok(r.name&&!r.qp&&!r.run&&!r.pa&&!/SCREEN|SPRINT|ROLL|BOOT/.test(r.name),T('5f: the first snap suggests a plain drop-back pass ('+r.name+')'))}
  if(await want('check')){await p.evaluate(()=>document.getElementById('bChk').click());await p.waitForTimeout(200);const mo=await p.evaluate(()=>!!document.querySelector('#ckm [data-ck=motion]'));ok(!mo||await want('motion'),T('5d: MOTION in CHECK only where the table has it '+mo));await p.evaluate(()=>{const b=document.getElementById('bChk');b&&b.click()})}
  /* 6 a play, then the last-call strip */
  await p.evaluate(()=>{const pp=window.__pp,L=pp.gpItems(),it=L.find(x=>/^RUN/.test(x[0]))||L.find(x=>/^PASS/.test(x[0]));it&&it[1]()});ok(await toSnap(),T('6a: the next snap'));
  {const s=await p.evaluate(()=>{const e=document.getElementById('hstrip');return!!e&&getComputedStyle(e).display!=='none'});ok(!s||await want('lastCallStrip'),T('6b: the last-call strip only where the table has it '+s))}
  /* 7 halftime */
  await p.evaluate(()=>{const pp=window.__pp;pp.engEmit('HALF',{tnl:'Plan line. TRY: play-action.',tryl:'TRY: play-action when the linebackers crowd.',cont:()=>{}})});await p.waitForTimeout(300);
  {const h=await p.evaluate(()=>document.getElementById('half').textContent);const full=/TEAM STATS/.test(h),tip=/TRY:/i.test(h);
   ok(full===await want('fullHalftime'),T('7a: the full halftime box score '+full));ok(tip===await want('halfTips'),T('7b: the TRY tips at halftime '+tip))}
  await c.close()}
 ok(errs.length===0,'no page errors '+errs.slice(0,3).join(' | '));
 await b.close();console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})().catch(e=>{console.log('FAIL crash '+e.stack);process.exit(1)});
