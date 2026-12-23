/* v4.12 (Dec 12, 2026) GAMEPLAY HAND-OFF + BUILD'S PARTS (bulletins #49, #52, #50; ds.js, tl.js, rob.js are Gameplay's; scout.js is Build's). usage: node v412.js
   checks: a team's style comes from its saved dsty or its name (stable, spread over the six); the league week screen shows the scouting line (and the CASUAL tip once);
   a league game puts the style on G.opp.dsty; an exhibition draws one at the start and shows the line; none in DEFENSE ONLY; the recap facts carry G.htFact;
   the CASUAL ! over G.tlD; no page errors. */
const fs=require('fs'),{chromium}=require('playwright');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const NEW='/home/claude/pp/index.html';
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const c=await b.newContext({viewport:{width:844,height:390}});await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','casual')});   /* v4.57: test 4 switches to STANDARD (no pregame scouting line in CASUAL) */
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));await p.goto('file://'+NEW);await p.waitForFunction(()=>window.__pp);await p.waitForTimeout(500);
 const r1=await p.evaluate(()=>{const pp=window.__pp,o={};const ks={};for(let i=0;i<300;i++){const k=pp.dsTeamKey({name:'TEAM '+i});ks[k]=(ks[k]||0)+1}o.ks=ks;
  o.same=pp.dsTeamKey({name:'HARBOR HAWKS'})===pp.dsTeamKey({nm:'HARBOR HAWKS'});o.saved=pp.dsTeamKey({name:'HARBOR HAWKS',dsty:'man'});o.bad=pp.dsTeamKey({name:'X',dsty:'zzz'})===pp.dsTeamKey({name:'X'});return o});
 const vals=Object.values(r1.ks);
 ok(Object.keys(r1.ks).length===6&&Math.min(...vals)>=25&&r1.same&&r1.saved==='man'&&r1.bad,'1: style by name (stable), all six used ('+JSON.stringify(r1.ks)+'), a saved dsty wins, a bad one is ignored');
 await p.evaluate(()=>window.__pp.styPick('standard',true));   /* v4.58 (#136): scouting on the GAME tab is STANDARD and up */
 await p.getByText('START LEAGUE').click();await p.waitForTimeout(1200);
 const r2=await p.evaluate(()=>{const e=document.querySelector('.dssc'),t=document.querySelector('.dstip');return{line:e?e.textContent:'',tip:t?t.textContent:'',key:localStorage.getItem('pixelPigskin.dstip')}});
 const opp=await p.evaluate(()=>{const pp=window.__pp;const S=pp.S();const L=S.lg;return null});
 ok(/^SCOUTING: .+ · (BLITZ-HAPPY|BEND-DON'T-BREAK|MAN PRESS|RUN-STOPPER|DISGUISE-HEAVY|BALANCED)\. /.test(r2.line)&&!r2.tip,'2: the league week screen shows the scouting line in STANDARD (v4.58: no CASUAL tip, CASUAL has no scouting): '+r2.line.slice(0,110));
 await p.getByText('PLAY GAME').first().click();await p.waitForTimeout(700);
 const r3=await p.evaluate(()=>{const pp=window.__pp,G=pp.G();return{d:G.opp&&G.opp.dsty,k:pp.dsOppKey({name:G.opp.name,id:G.opp.id}),g:pp.dsGame(),exh:G.exh}});
 ok(!r3.exh&&r3.d&&r3.d===r3.g,'3: a league game carries its team\'s style on G.opp.dsty ('+r3.d+') and plays it');
 const r4=await p.evaluate(async()=>{const pp=window.__pp;pp.styPick('standard',true);pp.openExh();document.querySelector('[data-ex="go"]').click();await new Promise(r=>setTimeout(r,200));const G=pp.G();
  const nm=pp.dsScout(G.dsty,[],G.opp.name).name;const notes=[...document.querySelectorAll('#app *')].filter(e=>e.children.length===0&&e.textContent.startsWith('SCOUTING: '+String(G.opp.name).toUpperCase()+' · '+nm)).map(e=>e.textContent);return{exh:G.exh,dsty:G.dsty,notes}});
 ok(r4.exh&&r4.dsty&&r4.notes.length>=1,'4: an exhibition draws its style at the start ('+r4.dsty+') and shows the line: '+(r4.notes[0]||'').slice(0,90));
 const r5=await p.evaluate(()=>{const pp=window.__pp;const f=pp.gameFacts({me:{name:'A'},op:{name:'B'},score:[7,3],half:'The defense adjusted at halftime: sitting on COMEBACKS with COVER 2.'});const f0=pp.gameFacts({me:{name:'A'},op:{name:'B'},score:[7,3]});return{h:f.half,h0:f0.half}});
 const ai=fs.readFileSync('/home/claude/pp/ai.js','utf8');
 ok(/COMEBACKS/.test(r5.h||'')&&r5.h0===null&&/half:typeof G\.htFact==='string'/.test(ai),'5: the recap facts carry the 2nd-half plan (G.htFact)');
 const src=['p4-draw','p4-park','p4-play','p4-bnr','p4-loop','p4'].map(f=>require('fs').readFileSync('/home/claude/pp/'+f+'.js','utf8')).join('')   /* v4.50: p4.js is six files */;
 ok(/G\.tlD&&(styCur\(\)==='casual'|styShows\('firstTips'\))&&!\(typeof gpKick==='function'&&gpKick\(\)\)\)\{const d=G\.tlD;txt\('!'/.test(src)&&/firstTips:\[1,0,0\]/.test(require('fs').readFileSync('/home/claude/pp/p1.js','utf8')),   /* v5.41: the style table (firstTips: CASUAL only) replaced styCur()==='casual' */'6: the CASUAL ! over the defender showing blitz, pre-snap, not on a kick choice');
 ok(!errs.length,'7: no page errors '+errs.join(' | ').slice(0,200));
 await b.close();console.log(fails?`FAILED ${fails} of ${n}`:`PASS ${n}/${n}`);process.exit(fails?1:0)})();
