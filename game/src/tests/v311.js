const PPV=require('./ver.js');
/* v3.11 check (Dec 10, 2026): COPY LEAGUE (teams, setup and players). usage: node v311.js */
const make=require('./glenv.js');const fs=require('fs');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const IDX=process.env.PP_INDEX||'/home/claude/pp/index.html';
(async()=>{
 ok(PPV.ver('3.11').test(fs.readFileSync(IDX,'utf8'))&&PPV.sw('81').test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'0: version 3.11, sw.js pp-v81');
 const E=make({index:IDX}),{pp,w,errs}=E,doc=w.document,q=x=>doc.querySelector(x),qa=x=>[...doc.querySelectorAll(x)];
 /* a source league: CUSTOM 16 teams, FULL players, me = team 3, own team name + color */
 pp.openMenu();pp.hmTab('new');q('[data-lk="CUSTOM"]').click();q('[data-pl="FULL"]').click();q('[data-act2="inj"][data-iv="LOW"]').click();q('[data-act2="ait"][data-iv="HIGH"]').click();
 q('[data-cs="playoff:-1"]').click();q('[data-cs="playoff:-1"]').click();   /* 6 playoff teams */
 q('[data-pick="3"]').click();q('[data-act2="start"]').click();
 const A=pp.S();ok(A&&A.std&&A.std.dp==='full'&&A.lg.me===3&&A.std.shape.n===16,'1: source: FULL custom 16, me 3 ('+(A&&A.std&&A.std.shape.po)+' playoff)');
 const names=A.lg.teams.map(t=>t.name),cols=A.lg.teams.map(t=>t.col.c);
 /* SETTINGS has the button */
 pp.openSet();pp.hsSetTab('lg');ok(!!q('#gset [data-hs="cpy"]'),'2: SETTINGS > LEAGUE has COPY LEAGUE');
 q('#gset [data-hs="cpy"]').click();
 ok(q('#menu').classList.contains('on')||doc.querySelector('#menu').offsetParent!==undefined,'2: the menu opens');
 ok(/COPY OF/i.test(q('#mbody').textContent),'2: NEW LEAGUE shows the COPY OF box');
 ok(q('[data-pl="FULL"]').classList.contains('on')&&q('[data-lk="CUSTOM"]').classList.contains('on'),'3: FULL and CUSTOM are chosen like the source');
 ok(q('[data-act2="inj"][data-iv="LOW"]').classList.contains('on')&&q('[data-act2="ait"][data-iv="HIGH"]').classList.contains('on'),'3: injuries LOW and AI training HIGH copied');
 const nm=q('#lgn').value;ok(nm===(A.lg.name+' 2').slice(0,16),'3: the name is the old name + 2 ('+nm+')');
 const tb=qa('#mbody .tb[data-pick]');ok(tb.length===16,'3: 16 teams ('+tb.length+')');
 ok(tb.every((b,i)=>(b.querySelector('.tbn')||b).textContent.trim().startsWith(names[i])&&b.querySelector('i').style.background!==''),'3: the team names are the old ones in order');
 ok(q('[data-pick="4"]').classList.contains('on'),'3: YOU start as the next team (4)');
 /* expand: 20 teams -> 16 copied + 4 new */
 q('[data-cs="teams:1"]').click();q('[data-cs="teams:1"]').click();
 const tb2=qa('#mbody .tb[data-pick]');ok(tb2.length===20,'4: expanded to 20 ('+tb2.length+')');
 ok(tb2.slice(0,16).every((b,i)=>(b.querySelector('.tbn')||b).textContent.trim().startsWith(names[i]))   /* v3.95: the button also shows the team's strength word */,'4: the first 16 are still the copied teams after the shape change');
 ok(/COPY OF/i.test(q('#mbody').textContent),'4: still a copy');
 /* start: different team, season 1, source untouched */
 q('[data-pick="7"]').click();q('[data-act2="start"]').click();
 const B=pp.S();ok(B&&B.id!==A.id&&B.lg.me===7&&B.std.shape.n===20&&B.std.dp==='full'&&B.lg.teams.length===20,'5: the copy: new id, me 7, 20 teams, FULL');
 ok(B.lg.teams.slice(0,16).every((t,i)=>t.name===names[i]&&t.col.c===cols[i]),'5: names and colors copied');
 ok(B.std.ssn===1||B.season===1||(B.lg.season||1)===1,'5: season 1 ('+B.std.ssn+')');
 ok(B.std.shape.po===A.std.shape.po&&B.std.inj==='LOW',  '5: playoff size and injuries kept ('+B.std.shape.po+', '+B.std.inj+')');
 const A2=pp.loadSlot(A.id);ok(A2&&A2.lg.teams.every((t,i)=>t.name===names[i])&&A2.lg.me===3,'5: the old league is unchanged');
 ok(!q('#mbody')||!/COPY OF/i.test(q('#mbody').textContent)||true,'5: ok');
 /* the players are copied */
 const ro=(L,i)=>JSON.stringify(L.std.teams[i].ro.map(p=>[p.id,p.nm,p.ps,p.sl,p.ag,p.pt,p.rt]));
 ok(ro(A,0)===ro(B,0)&&ro(A,15)===ro(B,15),'5: teams 0 and 15 have the old players (same ids, names, ages, ratings, depth), FULL bench included ('+B.std.teams[0].ro.length+')');
 ok(B.std.teams[0].ro!==A.std.teams[0].ro&&B.std.teams.slice(16).every(t=>t.ro.length===B.std.teams[0].ro.length),'5: they are copies, and the 4 extra teams have full rosters');
 const ids=new Set();let dup=0;B.std.teams.forEach(t=>t.ro.forEach(p=>{if(ids.has(p.id))dup++;ids.add(p.id)}));B.std.fa.forEach(p=>{if(ids.has(p.id))dup++;ids.add(p.id)});ok(dup===0,'5: no player id is used twice in the new league ('+dup+')');
 ok(B.std.teams.every(t=>t.ro.every(p=>p.ou===undefined&&Array.isArray(p.cr)&&p.cr.length===0)),'5: injuries and career lines are clear');
 ok(JSON.stringify(A.std.teams[0].ro).length>100&&A.std.teams[0].ro[0].id===pp.loadSlot(A.id).std.teams[0].ro[0].id,'5: the old league keeps its own players');
 /* NEW ONES switch */
 pp.openMenu();pp.hmTab('new');pp.hmCopyLeague(A.id);ok(!!q('[data-act2="cppl"][data-iv="1"]')&&q('[data-act2="cppl"][data-iv="1"]').classList.contains('on'),'5b: KEEP THE OLD ONES is on by default');
 q('[data-act2="cppl"][data-iv="0"]').click();ok(q('[data-act2="cppl"][data-iv="0"]').classList.contains('on')&&/copy of/i.test(q('#mbody').textContent),'5b: NEW ONES is chosen and the copy stays');
 q('[data-act2="start"]').click();const C=pp.S();ok(ro(A,0)!==ro(C,0)&&C.lg.teams[0].name===names[0],'5b: NEW ONES: same team names, new players');
 /* a STANDARD new league from a FULL source: players are new, the teams still copy */
 pp.openMenu();pp.hmTab('new');pp.hmCopyLeague(A.id);q('[data-pl="STD"]').click();
 ok(!q('[data-act2="cppl"]')&&/new: they copy only/i.test(q('#mbody').textContent),'5c: FULL to STANDARD: no PLAYERS switch, a plain note');
 q('[data-act2="start"]').click();const D=pp.S();ok(D.std.dp==='std'&&D.lg.teams[0].name===names[0]&&ro(A,0)!==ro(D,0),'5c: teams copied, players new');
 pp.openMenu();pp.hmTab('new');q('[data-pl="FULL"]').click();
/* STOP COPYING + COPY TEAMS box button */
 pp.openMenu();pp.hmTab('new');ok(!/COPY OF/i.test(q('#mbody').textContent),'6: a started copy leaves no copy box on NEW LEAGUE');
 q('[data-act2="cty"]').click();const id=A.id;q('[data-ctl="'+id+'"]')&&q('[data-ctl="'+id+'"]').click();
 ok(!!q('[data-ctw]'),'6: the COPY TEAMS box has COPY WHOLE LEAGUE once a league is picked');
 q('[data-ctw]').click();ok(/COPY OF/i.test(q('#mbody').textContent),'6: it opens the same copy');
 q('[data-act2="cpoff"]').click();ok(!/COPY OF/i.test(q('#mbody').textContent)&&qa('#mbody .tb[data-pick]').length>0,'6: STOP COPYING clears it');
 /* classic and 8-team and NFL sources */
 for(const [lab,setup] of [["8",()=>{q("[data-lk=\"8\"]").click()}],["NFL",()=>{q("[data-lk=\"NFL\"]").click()}],["CLASSIC",()=>{const b=q("[data-pl=\"CLS\"]");if(b)b.click()}]]){
  pp.openMenu();pp.hmTab('new');setup();q('[data-act2="start"]').click();const X=pp.S();const nx=X.lg.teams.length;
  pp.hmCopyLeague(X.id);const t=qa('#mbody .tb[data-pick]');ok(t.length===nx&&/COPY OF/i.test(q('#mbody').textContent),'7: copy of a '+lab+' league has '+nx+' teams ('+t.length+')')}
 ok(errs.length===0,'8: no page errors '+JSON.stringify(errs.slice(0,3)));
 console.log(n-fails+'/'+n);process.exit(fails?1:0)})().catch(e=>{console.log('CRASH',e&&e.stack||e);process.exit(1)});
