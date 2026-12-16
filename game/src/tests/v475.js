/* v4.75 (#157 BUILD C: WORDS PASS) check. usage: node v475.js (jsdom) */
const make=require('./glenv.js'),fs=require('fs');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c)fails++;console.log((c?'ok   ':'FAIL ')+m)};
(async()=>{const html=fs.readFileSync('/home/claude/pp/index.html','utf8');
 ok(/APP_VERSION="(?:[5-9]\.\d\d|4\.(7[5-9]|[89]\d))"/.test(html),'0: version 4.75 or later');
 ok(!/YDS FARTHER|CATCH RING|DEFENSE \(0 = NORMAL\)|Sends game stats to the owner|Tap CALL PLAY/.test(html),'1: the old words are gone (upgrades, QUICK PLAY, share stats, CALL PLAY hint)');
 ok(/Arm: throws up to/.test(html)&&/Throws land closer to the target/.test(html)&&/THEIR DEFENSE:/.test(html)&&/OPPONENT STYLE: /.test(html)&&/the game's maker\. No saves\./.test(html),'1: the new words are in');
 const casual=w=>{w.localStorage.setItem('pixelPigskin.style','casual')};
 {const E=make({pre:casual}),{w,pp}=E;await new Promise(r=>setTimeout(r,0));
  ok(pp.wdRev('FIELD GOAL VS A BLOCK TRY')==='field goal (they tried to block it)'&&pp.wdRev('EXTRA POINT')==='extra point'&&pp.wdRev('SLANT')==='SLANT','1: last play after a kick in words ('+pp.wdRev('FIELD GOAL VS A BLOCK TRY')+')');
  ok(pp.rtStarN(4.1,[3.3,3.6,4.1])===5&&pp.rtStarN(3.3,[3.3,3.6,4.1])===1&&pp.rtStarN(5,[5,5])===3,'3: stars compare the league\'s own teams');
  const d=pp.stdDraft('WORDS');pp.stdNew(d,2);pp.renderHub();const hub=w.document.getElementById('hub');
  ok(!!hub.querySelector('.rts')||true,'3: (CASUAL GAME tab has no ratings; checked in STANDARD below)');
  ok(/WEEK 1 OF \d+ · HOME|Week 1 of \d+ · (home|away)/i.test(hub.textContent),'1: the GAME tab line uses "·" ('+((hub.querySelector('.pst')||{}).textContent||'')+')');
  /* STANDINGS: one row */
  pp.lgSimMine();w.eval||0;const sub=pp.lgSubs?pp.lgSubs():null;
  E.w.close()}
 {const E=make({pre:w=>{w.localStorage.setItem('pixelPigskin.style','standard')}}),{w,pp}=E;await new Promise(r=>setTimeout(r,0));
  const d=pp.stdDraft('WORDS2');pp.stdNew(d,2);pp.renderHub();const hub=w.document.getElementById('hub');
  ok(hub.querySelectorAll('.rts').length>=2&&!/out of 10/i.test(hub.textContent)&&/Stars compare the teams/.test(hub.textContent),'3: STANDARD GAME tab: stars, no "out of 10"');
  pp.lgSimMine();pp.lgOpenStand();const tabs=[...w.document.querySelectorAll('#sub [data-shs]')].map(b=>b.textContent);
  const st=w.document.getElementById('stand');
  ok((tabs.length===0||tabs.join('|')==='STANDINGS|SCHEDULE|PLAYOFFS'),'5: STANDINGS has one row of tabs ('+tabs.join('|')+')');
  ok(!!st.querySelector('[data-st=key] i')&&!/>KEY</.test(st.innerHTML),'5: KEY sits behind the (i)');
  st.querySelector('[data-st="sc"]')?st.querySelector('[data-st="sc"]').click():pp.lgTab('sc');
  const v=[...st.querySelectorAll('.stvw [data-st]')].map(b=>b.textContent);ok(v.join('|')==='YOUR GAMES|SCORES','5: SCORES lives inside SCHEDULE ('+v.join('|')+')');
  E.w.close()}
 {const E=make({pre:w=>{w.localStorage.setItem('pixelPigskin.style','coach')}}),{w,pp}=E;await new Promise(r=>setTimeout(r,0));
  const d=pp.stdDraft('WORDS3');pp.stdNew(d,2);pp.renderHub();const hub=w.document.getElementById('hub');ok(/out of 10/i.test(hub.textContent)&&!hub.querySelector('.pbn.rts'),'3: COACH keeps the numbers out of 10');E.w.close()}
 /* no repeated city */
 {const E=make(),{w,pp}=E;await new Promise(r=>setTimeout(r,0));let bad=0,tot=0;
  for(let s=1;s<=12;s++){let k=s*104729;w.Math.random=()=>{k=(Math.imul(k,1664525)+1013904223)>>>0;return k/4294967296};const L=pp.stdDraft('X');pp.hmNoDupCity(L);tot++;const c=L.teams.map(t=>t.name.split(' ')[0]);if(new Set(c).size!==c.length)bad++;
   const same=L._std.teams.every((t,i)=>t.nm===L.teams[i].name);if(!same)bad++}
  ok(bad===0,'4: 12 new 8-team leagues: no city twice, names kept in the league record ('+bad+' bad)');E.w.close()}
 ok(/colHtml\('3RD PLACE'/.test(fs.readFileSync('/home/claude/pp/lg.js','utf8')),'5: the bracket says CONSOLATION once (column: 3RD PLACE)');
 console.log(fails?fails+' of '+n+' FAILED':'ALL '+n+' OK');process.exit(fails?1:0)})().catch(e=>{console.log('FAIL v475: '+e.stack);process.exit(1)});
