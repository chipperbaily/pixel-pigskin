/* v3.87 (Dec 11, 2026) PLAYOFFS BY RANK = TOP N (lg-std 1.11): the NEW LEAGUE lines, "(CC)" spelled out, the in-season national line = the top N of the RANKING. usage: NODE_PATH=/tmp/nm/node_modules node v387.js */
const {chromium}=require('playwright');const fs=require('fs');const PPV=require('./ver.js');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
(async()=>{const src=fs.readFileSync('/home/claude/pp/index.html','utf8');ok(PPV.ver('3.87').test(src)&&/lg-std 1\.11/.test(src),'0: version 3.87 with lg-std 1.11');
 ok(['hm.js','std.js','lg.js'].every(f=>!/AUTOMATIC SPOT/.test(fs.readFileSync('/home/claude/pp/'+f,'utf8'))),'1: no "automatic spot" text is left on any screen');
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','coach')});
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));await p.goto('file:///home/claude/pp/index.html');await p.waitForFunction(()=>window.__pp);
 const r=await p.evaluate(async()=>{const pp=window.__pp,w=ms=>new Promise(r=>setTimeout(r,ms)),o={},T=e=>e?e.textContent.replace(/\s+/g,' '):'';
  pp.HOME.qk=false;pp.HOME.pl='STD';pp.HOME.lk='COL';pp.HOME.rk=true;pp.HOME.cpo=true;pp.HOME.cpn=4;pp.openMenu();pp.HOME.tab='new';pp.renderHome();await w(100);
  o.nl=T(document.getElementById('mbody')||document.getElementById('menu'));
  pp.HOME.nm='RANKS';pp.hmStart();await w(200);const S=pp.S();o.pr=!!S.std.shape.pr;o.cp=S.std.shape.cp;o.po=S.std.shape.po;
  for(let i=0;i<5;i++)pp.lgSimMine();
  pp.lgOpenStand();pp.lgTab('po');await w(100);o.po5=T(document.querySelector('#stand .natl'));{const v0=pp.stdView(S)||{};o.dbg=[pp.ST.tab,T(document.getElementById('stand')).slice(0,300),!!v0.t25,!!v0.po,!!v0.pv,S.std.shape.pr]}
  const L=pp.LG?pp.LG():null;const view=pp.stdView?pp.stdView(S):null;const t=(view&&view.t25)||{};o.top=(t.r||[]).slice(0,o.po).map(id=>view.teams[id].name);
  let g=0;while(!S.over&&g++<80){pp.lgSimMine();const P=(pp.stdView(S)||{}).po;if(P&&P.stage==='nat'&&!o.ccSeen){pp.lgOpenStand();pp.lgTab('po');await w(50);const st=T(document.getElementById('stand'));if(/CHAMPION/.test(st)){o.ccSeen=st.match(/[A-Z ]+ CHAMPION/)[0];o.cc=/\(CC\)/.test(st)}}}
  return o});
 ok(/THE PLAYOFF TEAMS ARE THE TOP \d+ OF THE TOP 25 RANKING, NOT THE CONFERENCE STANDINGS/i.test(r.nl),'2: PLAYOFFS BY RANK line: "the top N of the ranking"');
 ok(/THE RESULTS COUNT IN THE RANKING\. THE NATIONAL PLAYOFF IS THE TOP \d+ OF THE RANKING AFTER THE CONFERENCE PLAYOFFS/i.test(r.nl),'3: CONFERENCE PLAYOFFS line: "the results count in the ranking..."');
 ok(r.pr&&r.cp===4,'4: the league has both options (field '+r.po+')');
 const want='NATIONAL PLAYOFF IF THE SEASON ENDED NOW: '+r.top.map((nm,i)=>(i+1)+' '+nm).join(', ');
 ok(r.top.length===r.po&&r.po5.trim().toUpperCase()===want.toUpperCase(),'5: in season: the national line lists the top '+r.po+' of the RANKING ['+r.po5.slice(0,120)+']');
 ok(!r.ccSeen||!r.cc,'6: no "(CC)" left; the champion label is spelled out'+(r.ccSeen?' ("'+r.ccSeen.trim()+'")':' (no conference champion shown this run)'));
 ok(!errs.length,'7: no page errors '+errs.slice(0,2));
 await b.close();console.log(fails?`${fails} of ${n} FAILED`:`all ${n} passed`);process.exit(fails?1:0)})();
