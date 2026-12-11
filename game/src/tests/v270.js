const PPV=require('./ver.js');
/* v2.70 suite: (1) a color picked on HOME, AWAY or WHITE (a style built from the team colors) is left alone: a team color change, the wardrobe and a league start do not wipe it, the worn style stays worn, RESET UNIFORM and RANDOM COLORS still start over; (2) the keep-the-place listener (sh.js) exists and acts only on a redrawn button. Hands-on scroll check in Chrome: node v270pw.js (not part of run.sh). */
const make=require('./glenv.js');const fs=require('fs');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const seeded=(w,seed)=>{let a=seed>>>0;w.Math.random=()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}};
const fresh=()=>{const E=make({}),{w,pp}=E;seeded(w,2700);const H=pp.HOME;H.pl='STD';H.lk='8';pp.openMenu();H.cz={src:'draft',team:0,step:'ward',cat:'jersey'};pp.hmTab('cz');E.L=H.drafts[H.fmt];E.t=E.L.teams[0];return E};
(async()=>{
 const page=fs.readFileSync('/home/claude/pp/index.html','utf8');
 ok(PPV.ver('2.70').test(page),'APP_VERSION 2.70');
 /* 1: picks survive a team color change */
 {const E=fresh(),{pp,t}=E;
  pp.czSetColor('w:main','#123456');pp.czSetColor('w:number','#abcdef');
  let wd=pp.czWd(t);ok(wd.jersey[0].main==='#123456'&&JSON.stringify(wd.jersey[0].e)==='["main","number"]','1: a picked jersey color is marked on the built HOME style');
  const trim0=wd.jersey[0].trim;
  pp.czSetColor('c','#aa0000');wd=pp.czWd(t);
  ok(wd.jersey[0].main==='#123456'&&wd.jersey[0].number==='#abcdef','1: after a primary color change the picked jersey colors stay');
  ok(wd.pants[0].main==='#aa0000'&&wd.helmet[0].shell==='#aa0000','1: the colors you did not pick follow the new team color');
  ok(wd.jersey[1].main===t.col.d,'1: AWAY is rebuilt from the colors');
  pp.czSetColor('d','#00aa00');wd=pp.czWd(t);ok(wd.jersey[0].main==='#123456'&&wd.jersey[0].trim==='#00aa00'&&trim0!=='#00aa00','1: a secondary color change moves the unpicked trim, not the picked main');
  /* a pick on AWAY and a worn AWAY */
  wd.sel.jersey=1;wd.sel.helmet=1;pp.HOME.cz.ui=1;pp.HOME.cz.cat='helmet';pp.hmTab('cz');pp.czSetColor('w:shell','#ff00ff');
  pp.czSetColor('c','#0000aa');wd=pp.czWd(t);
  ok(wd.helmet[1].shell==='#ff00ff'&&wd.sel.jersey===1&&wd.sel.helmet===1,'1: a pick on AWAY stays, and AWAY stays the worn style');
  ok(pp.czEditsOf(wd).length===2,'1: two picked pieces are remembered (HOME jersey, AWAY helmet)');
  /* reset starts over */
  pp.czRebuild(t,true);wd=pp.czWd(t);ok(wd.jersey[0].main===t.col.c&&wd.helmet[1].shell===t.col.d&&wd.sel.jersey===0&&pp.czEditsOf(wd).length===0,'1: RESET UNIFORM (and RANDOM COLORS) rebuild everything from the colors');
  E.w.close()}
 /* 2: SAME AS JERSEY unmarks the sleeve */
 {const E=fresh(),{pp,t}=E;pp.HOME.cz.ui=0;pp.czSetColor('w:sleeve','#112233');let x=pp.czWd(t).jersey[0];ok(x.sleeve==='#112233'&&x.e.includes('sleeve'),'2: a sleeve pick is marked');
  pp.czSleeveSame();x=pp.czWd(t).jersey[0];ok(!x.sleeve&&!(x.e||[]).includes('sleeve'),'2: SAME AS JERSEY removes the sleeve and its mark');E.w.close()}
 /* 3: a league start and a reload keep the picks; an untouched league stores no wardrobe */
 {const E=fresh(),{pp,t,L}=E;
  pp.czSetColor('w:main','#123456');pp.czSetColor('c','#aa0000');
  ok(!!L._std.teams[0].lo,'3: the league record keeps the wardrobe (a pick is the reason)');
  pp.HOME.nm='X';pp.hmStart();const S=pp.S();let w0=S.lg.teams[0].wd;
  ok(w0&&w0.jersey[0].main==='#123456','3: after START LEAGUE the team wears the picked jersey color');
  pp.stdSync(S);ok(S.lg.teams[0].wd.jersey[0].main==='#123456','3: it survives a rebuild of the league view');
  const back=pp.loadSlot(S.id);ok(back.lg.teams[0].wd.jersey[0].main==='#123456'&&back.lg.teams[0].wd.jersey[0].e.includes('main'),'3: and a reload from storage');
  ok(!(S.std.teams[1].lo),'3: a team nobody touched stores no wardrobe');E.w.close()}
 /* 3b: gloves and shoes (the old KNOWN BUG in lk.js: a Standard league dropped them on save) */
 {const E=fresh(),{pp,t}=E;pp.czSetColor('g:gloves','#ffd400');pp.czSetColor('c','#aa0000');ok(pp.czWd(t).gloves==='#ffd400','3b: gloves survive a team color change');
  pp.HOME.nm='G';pp.hmStart();const S=pp.S();ok(S.lg.teams[0].wd&&S.lg.teams[0].wd.gloves==='#ffd400','3b: and START LEAGUE');ok(pp.loadSlot(S.id).lg.teams[0].wd.gloves==='#ffd400','3b: and a reload');
  pp.czRebuild(S.lg.teams[0],true);ok(pp.czWd(S.lg.teams[0]).gloves!=='#ffd400','3b: RESET UNIFORM puts the gloves back');E.w.close()}
 /* 4: sanitizing */
 {const E=make({}),{pp}=E;const w={e:['gloves','x'],helmet:[{shell:'#000000',e:'main'}],jersey:[{main:'#000000',e:['main','NO WAY']},{main:'#111111',e:['main','trim']}],pants:[],socks:[],sel:{}};
  pp.wdFix(w);ok(!('e' in w)&&!('e' in w.helmet[0])&&!('e' in w.jersey[0])&&JSON.stringify(w.jersey[1].e)==='["main","trim"]','4: a bad e mark is dropped, a good one kept');E.w.close()}
 /* 5: the keep-the-place listener is built in and quiet when nothing was redrawn */
 {const E=make({}),{pp,w}=E;ok(typeof pp.kpPost==='function','5: kpPost exists');pp.KP.k=null;ok(pp.kpPost()===false,'5: with no tapped button it does nothing');
  const b=w.document.createElement('button');b.dataset.x='1';w.document.body.appendChild(b);pp.KP.k={b,sig:'button[data-x="1"]',idx:0,st:200,key:'zzz'};ok(pp.kpPost()===false,'5: a button that is still there (nothing redrawn) is left alone');E.w.close()}
 console.log(fails?'FAILS '+fails+' of '+n:'ALL OK '+n);process.exit(fails?1:0)})();
