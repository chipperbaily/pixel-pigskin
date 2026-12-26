/* v3.71 (Dec 11, 2026) DIFFICULTY YOU CAN SEE: five level names, "Level: X" on the GAME card, PLAY NOW and the MENU, plain words in SETTINGS, the blowout question with its limits.
   usage: NODE_PATH=/tmp/nm/node_modules node v371.js */
const {chromium}=require('playwright');const fs=require('fs');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
(async()=>{
 const src=fs.readFileSync('/home/claude/pp/index.html','utf8');ok(/APP_VERSION="(?:[4-9]\.\d\d|3\.(?:7[1-9]|[89]\d))"/.test(src),'0: version 3.71 or newer');
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.style','standard');localStorage.removeItem('pixelPigskin.fg')   /* v4.58: the level link is STANDARD and up */});
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));await p.goto('file:///home/claude/pp/index.html');await p.waitForFunction(()=>window.__pp);
 const r=await p.evaluate(async()=>{const pp=window.__pp,o={},T=s=>{const e=document.querySelector(s);return e?e.textContent.replace(/\s+/g,' ').trim():null},w=ms=>new Promise(r=>setTimeout(r,ms));
  o.names=[1,2,3,4,5,6,7,8,9,10].map(pp.lvName);
  /* a new league at level 5: the GAME card shows the first-game level */
  pp.lgNew(pp.lgMake('LVTEST','NFL'),5);await w(200);pp.renderHub();pp.show&&pp.show("hub");await w(200);
  o.card=T('#hub .lvgo');document.querySelector('#hub .lvgo').click();await w(200);
  o.set={on:document.getElementById('gset').classList.contains('on'),nm:T('#gset .lvnm'),what:T('#gset .lvwhat'),line:T('#gset [data-sk="dl"] .stfull')};   /* v4.54 (#127 15): the short line shows, the long one is behind the (i) */
  for(let i=0;i<2;i++){document.querySelector('#gset [data-dl="1"]').click();await w(120)}
  o.set7={nm:T('#gset .lvnm'),line:T('#gset .lvwhat')};
  for(let i=0;i<2;i++){document.querySelector('#gset [data-dl="-1"]').click();await w(120)}
  /* the first game: MENU shows the easier level honestly */
  pp.startGame();await w(300);pp.pzOpen();await w(100);o.menu=T('#gpz .pzlv');pp.pzClose&&pp.pzClose();
  /* blowouts (the post screen's question) */
  const G=pp.G(),S=pp.S();S.adj={};const ask=(me,op)=>{G.me=me;G.op=op;G.exh=false;G.tut=false;return pp.fgPost()};
  o.q1=/Want it easier\?/.test(ask(0,28));
  {const h=document.createElement('div');h.innerHTML=ask.last||'';document.body.appendChild(h)}
  const d0=S.diff;S.adj={};const html=ask(0,28),h=document.createElement('div');h.innerHTML=html;document.body.appendChild(h);h.querySelector('[data-fg=down]').click();await w(50);o.drop=[d0,S.diff];
  o.next2=[ask(0,28),ask(0,35)];o.third=/Want it easier/.test(ask(0,28));
  /* KEEP IT twice: stops for the season */
  S.adj={};S.diff=5;const k1=ask(0,28),h1=document.createElement('div');h1.innerHTML=k1;document.body.appendChild(h1);h1.querySelector('[data-fg=keep]').click();
  ask(0,0);ask(0,0);const k2=ask(0,28),h2=document.createElement('div');h2.innerHTML=k2;document.body.appendChild(h2);if(h2.querySelector('[data-fg=keep]'))h2.querySelector('[data-fg=keep]').click();
  ask(0,0);ask(0,0);o.afterKeep2=ask(0,28);
  /* a win by 21: harder */
  S.adj={};o.up=/Want it harder\?/.test(ask(28,0));
  /* two losses by 14 in a row */
  S.adj={};o.two=[ask(0,14),/Want it easier/.test(ask(3,17))];
  /* COACH never */
  localStorage.setItem('pixelPigskin.style','coach');S.adj={};o.coach=ask(0,35);localStorage.setItem('pixelPigskin.style','casual');
  return o});
 ok(JSON.stringify(r.names)==='["ROOKIE","ROOKIE","AMATEUR","AMATEUR","PRO","PRO","ALL-PRO","ALL-PRO","LEGEND","LEGEND"]','1: five names over the ten levels');
 ok(r.card==='Level: AMATEUR · 3 (first game)','2: the GAME card of a new level-5 league: "'+r.card+'"');
 ok(r.set.on&&r.set.nm==='Pro','3: tapping it opens SETTINGS with the level row "'+r.set.nm+'"');
 ok(r.set.what==='How hard the games are. Pro: The normal game.'&&/^Higher levels: defenders are faster/.test(r.set.line||'')&&/Your own players don't change\. Pro: The normal game\.$/.test(r.set.line||''),'4: the plain sentence: "'+r.set.what+'"');
 ok(r.set7.nm==='All-Pro'&&r.set7.line==='How hard the games are. All-Pro: Tight coverage and more pressure.','5: the level line follows the level ("'+r.set.line+'" -> "'+r.set7.line+'")');
 ok(r.menu==='Level: AMATEUR · 3 (first game)','6: the in-game MENU during the first game: "'+r.menu+'"');
 ok(r.q1,'7: a 0-28 hand-played loss in CASUAL asks "Want it easier?"');
 ok(r.drop[1]===r.drop[0]-1,'8: EASIER drops one level ('+r.drop.join(' -> ')+')');
 ok(r.next2.every(x=>x==='')&&r.third,'9: the next two games do not ask; the third one may');
 ok(r.afterKeep2==='','10: after KEEP IT twice in a row it stops for the season');
 ok(r.up,'11: a 28-0 win asks "Want it harder?"');
 ok(r.two[0]===''&&r.two[1],'12: two losses by 14 in a row ask');
 ok(r.coach==='','13: a COACH player is never asked');
 ok(/Only hand-played league games reach this screen \(simmed games never ask\)/.test(src),'14: simmed games never ask (only the hand-played post screen calls it)');
 ok(!errs.length,'15: no page errors '+errs.slice(0,1));
 await b.close();console.log(fails?'FAILED '+fails+' of '+n:'ALL '+n+' CHECKS PASSED');process.exit(fails?1:0)})().catch(e=>{console.log('CRASH',e&&e.stack||e);process.exit(1)});
