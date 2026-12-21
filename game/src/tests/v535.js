/* v5.35 (#312, owner: option B): HIGHLIGHTS and REPLAY LAST PLAY draw from THE game recording (rec.js / rpf.js). hl.js keeps no frames of its own;
   play.vis (what the drawing needs) is on the recorded play, not enumerable (never in the replay JSON), and only on the kept plays. usage: node v535.js */
const {chromium}=require('playwright');const fs=require('fs');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
(async()=>{
 const code=fs.readFileSync('/home/claude/pp/index.html','utf8').replace(/\/\*[\s\S]*?\*\//g,'');
 ok(!/function hlSnap\b|function hlTick\b|function hlFrame\b|HL\.cur\b/.test(code),'0: hl.js\'s own frame capture is gone (hlSnap, hlTick, hlFrame, HL.cur)');
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const ctx=await b.newContext({viewport:{width:844,height:390}});await ctx.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','standard')});
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));await p.goto('file:///home/claude/pp/index.html');await p.waitForFunction(()=>window.__pp);
 const r=await p.evaluate(async()=>{const W=t=>new Promise(r=>setTimeout(r,t)),pp=window.__pp;
  const pre=async()=>{for(let i=0;i<400;i++){const G=pp.G();if(G&&G.mode==='presnap'&&G.poss!=='op'&&!(pp.BEAT&&pp.BEAT.on))return;if(G&&G.mode==='kickoff')pp.kickDeep();if(G&&G.bn)G.bn.left=0;if(pp.BEAT)pp.BEAT.on=null;await W(40)}};
  pp.ttlShow(true);pp.xhQuick();await pre();const o={};
  for(let k=0;k<6;k++){const S=pp.S(),i=S.plays.findIndex(q=>k%2?q.run:!q.run);if(i>=0)pp.callPlay(i);pp.INP.snap(k%2?'run':'pass');await pre()}
  const g=pp.rpfNow(),L=pp.HL.last;o.plays=g.plays.length;o.vis=g.plays.filter(q=>q.vis).length;o.json=JSON.stringify(g).includes('"vis"');
  o.last=!!L&&L.rp===g.plays[g.plays.length-1]&&L.fr.length>1&&L.fr[0].length===7+2*(L.recs.length+L.defs.length+L.ol.length);o.cap=L&&L.cap;o.dbg=JSON.stringify({isLast:!!L&&L.rp===g.plays[g.plays.length-1],idx:L?g.plays.indexOf(L.rp):-2,fr:L?L.fr.length:-1,w:L&&L.fr[0]?L.fr[0].length:-1,want:L?7+2*(L.recs.length+L.defs.length+L.ol.length):-1,ends:g.plays.map(q=>q.end&&q.end.kind)});
  o.chip=getComputedStyle(document.getElementById('bRpl')).display!=='none';
  document.getElementById('bRpl').click();await W(600);o.open=!!pp.HL.rp&&pp.HL.rp.mode==='last';o.fx=(()=>{try{const gg=pp.hlG();return gg.qb.x}catch(e){return 'ERR '+e}})();
  document.getElementById('bRpl').click();await W(200);o.closed=!pp.HL.rp;
  pp.endGameNow();await W(800);o.top=pp.HL.top.length;o.hlBtn=!!document.getElementById('bHl');o.lastBtn=!!document.getElementById('bRplP');
  o.vis2=pp.RPR.last?pp.RPR.last.plays.filter(q=>q.vis).length:-1;
  if(o.hlBtn){document.getElementById('bHl').click();await W(500);o.hlrun=!!pp.HL.rp&&pp.HL.rp.L.length===o.top;try{o.hx=pp.hlG().qb.x}catch(e){o.hx='ERR '+e}document.querySelector('[data-hl=close]').click();await W(200)}
  return o});
 ok(r.plays>=4&&r.last,'1: the last play is the recording\'s last play, its frames in the drawing\'s layout ('+r.plays+' plays; '+r.cap+') '+r.dbg);
 ok(!r.json,'2: play.vis never goes into the replay JSON');
 ok(r.vis<=5&&r.vis2<=5,'3: only the kept plays (3 best + the last + the current) hold the drawing copy ('+r.vis+' during, '+r.vis2+' at the end)');
 ok(r.open&&typeof r.fx==='number'&&r.closed,'4: the REPLAY chip opens REPLAY LAST PLAY and it draws (QB x '+r.fx+'), CLOSE shuts it '+[r.chip,r.open,r.closed]);
 ok(r.lastBtn&&(r.top===0||(r.hlBtn&&r.hlrun&&typeof r.hx==='number')),'5: the final screen: REPLAY LAST PLAY, and HIGHLIGHTS with '+r.top+' plays that draw (QB x '+r.hx+')');
 ok(!errs.length,'6: no page errors '+errs.slice(0,2));
 /* DEFENSE ONLY and a resumed game are recorded too */
 const r2=await p.evaluate(async()=>{const W=t=>new Promise(r=>setTimeout(r,t)),pp=window.__pp;const o={};try{pp.dfoStart(true);await W(300);o.dfo=pp.RPR.g===pp.G()&&pp.RPF.on}catch(e){o.dfo='ERR '+e}return o});
 ok(r2.dfo===true,'7: DEFENSE ONLY is recorded (its last play can be replayed)');
 await b.close();console.log(fails?fails+' of '+n+' FAILED':'ALL OK ('+n+')');process.exit(fails?1:0)})().catch(e=>{console.log('FAIL crash',e);process.exit(1)});
