const PPV=require('./ver.js');
/* v3.34 check (Dec 10, 2026): FLAG A PLAY (rec.js). usage: node v334.js (light) */
const make=require('./glenv.js');const fs=require('fs');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const IDX=process.env.PP_INDEX||'/home/claude/pp/index.html';
const lcg=s=>{let k=s>>>0;const f=()=>{k=(Math.imul(k,1664525)+1013904223)>>>0;f.n++;return k/4294967296};f.n=0;return f};
const realRandom=Math.random;
ok(PPV.ver('3.34').test(fs.readFileSync(IDX,'utf8'))&&PPV.sw('104').test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'0: version 3.34, sw.js pp-v104');
function boot(seed){const E=make({index:IDX}),{pp,w}=E;try{w.localStorage.setItem('pixelPigskin.fbk','1')}catch(e){}   /* v4.37: the FEEDBACK button is a DEVICE option, default OFF */ w.Math.random=lcg(seed);pp.newFranchise('AUTOC',0);pp.openExh();w.document.querySelector('[data-ex="go"]').click();let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2);return E}
const shown=(E)=>E.pp.recFlagOk(); /* the rule; the DOM button follows it in ghUpdate (checked in a real browser in v334b.js) */
/* one full seeded game; flagging every play (or none) */
function game(seed,flagAll){
 const E=make({index:IDX}),{pp,w}=E;try{w.localStorage.setItem('pixelPigskin.fbk','1')}catch(e){}const fw=lcg(seed),fo=lcg(seed+1000);w.Math.random=fw;Math.random=fo;
 pp.newFranchise('AUTOC',0);pp.openExh();w.document.querySelector('[data-ex="go"]').click();pp.recSet(true);
 let flagged=0;const u0=pp.update;if(flagAll)pp.update=function(dt){const r=u0.call(this,dt);try{if(pp.recFlagOk()&&!pp.REC.fresh.flag){pp.recFlagPick(['open','sack','dumb','mine','bug','other'][flagged%6]);flagged++}}catch(e){}return r};
 let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2);
 const fin=E.finish(.4);Math.random=realRandom;const G=pp.G();
 return{E,pp,fin,flagged,res:JSON.stringify({me:G.me,op:G.op,st:G.st,ost:G.ost,clock:G.clock,t:Math.round(G.t*1e6),qs:G.qs}),rn:[fw.n,fo.n]}}
(async()=>{
 /* 1: shown only with REC on and only between plays */
 {const E=boot(7),{pp,w}=E,$=id=>w.document.getElementById(id);E.$=$;
  ok(!shown(E),'1: REC off: no FLAG button');
  pp.recSet(true);ok(!shown(E),'1: REC on, before any play: no FLAG button (nothing to flag yet)');
  pp.snap('pass');pp.update(.05);ok(pp.G().mode==='live'&&!shown(E),'1: during the play: hidden');
  for(let i=0;i<600&&pp.G().mode==='live';i++)pp.update(.05);
  ok(['banner','presnap'].includes(pp.G().mode)&&shown(E)&&true,'1: after the whistle: FLAG shows ('+pp.G().mode+')');
  let g=0;while(pp.G().mode==='banner'&&g++<500)pp.update(.05);ok(pp.G().mode==='presnap'&&shown(E),'1: pre-snap: still there, it flags the play that just ended');
  pp.snap('pass');pp.update(.05);ok(!shown(E),'1: the next snap: hidden again');
  for(let i=0;i<600&&pp.G().mode==='live';i++)pp.update(.05);g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.1);
  pp.recSet(false);ok(!shown(E),'1: REC turned off: hidden');
  pp.recSet(true);
  const G=pp.G();G.online=true;ok(!shown(E)&&!pp.recFlagOk(),'1: online: no FLAG');
  ok(E.errs.length===0,'1: no page errors '+E.errs.slice(0,2))}
 /* 2: the sheet, the reasons, FLAGGED, change the reason, the file */
 {const E=boot(8),{pp,w}=E,$=id=>w.document.getElementById(id);E.$=$;pp.recSet(true);
  for(const t of ['pass','pass']){pp.snap(t);for(let i=0;i<600&&pp.G().mode==='live';i++)pp.update(.05);let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.1);if(t==='pass')break}
  ok(shown(E),'2: FLAG is up between plays');
  const R=pp.REC.rec,sn1=R.snaps[0];
  $('bFlag').click();
  const sheet=$('gpz').textContent.toUpperCase();
  ok(['TOO OPEN','UNFAIR SACK','DEFENSE DID SOMETHING DUMB','MY PLAYER DID SOMETHING WRONG','LOOKED LIKE A BUG','OTHER','CANCEL'].every(x=>sheet.indexOf(x)>=0),'2: the sheet has the six reasons and CANCEL');
  w.document.querySelector('#gpz [data-pz="fl:x"]').click();ok(!sn1.flag&&R.flags.length===0,'2: CANCEL flags nothing');
  $('bFlag').click();w.document.querySelector('#gpz [data-pz="fl:open"]').click();pp.update(.01);
  ok(sn1.flag&&sn1.flag.why==='open'&&/^\d{4}-\d\d-\d\dT/.test(sn1.flag.at)&&R.flags.join()===String(sn1.n),'2: TOO OPEN writes why=open and an ISO time into the snap and its number into flags ('+JSON.stringify(sn1.flag)+' '+R.flags+')');
  ok(!!sn1.flag&&(/FLAGGED|NOTED/.test($('flt')&&$('flt').textContent)||/NOTED/.test(($('bFlag')||{}).textContent||'')),'2: a FLAGGED toast shows (the button reads FLAGGED: v334b.js)');
  $('bFlag').click();ok(!!w.document.querySelector('#gpz [data-pz="fl:open"].sel'),'2: a second tap opens the sheet with the current reason marked');
  w.document.querySelector('#gpz [data-pz="fl:sack"]').click();
  ok(sn1.flag.why==='sack'&&R.flags.length===1,'2: changing the reason overwrites it (flags list has no duplicate)');
  /* second play + a kick entry */
  pp.snap('pass');for(let i=0;i<600&&pp.G().mode==='live';i++)pp.update(.05);
  ok(shown(E),'2: the next play starts with an unflagged FLAG');
  $('bFlag').click();w.document.querySelector('#gpz [data-pz="fl:bug"]').click();
  ok(R.flags.length===2&&R.flags[1]===R.snaps[1].n&&R.snaps[1].flag.why==='bug','2: a second flag adds the second play number ('+R.flags+')');
  JSON.parse(JSON.stringify(R));
  /* a punt can be flagged */
  const G=pp.G();let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.1);
  Object.assign(G,{down:4,los:40,fd:50,hold:false});pp.doKick('punt');for(let i=0;i<600&&pp.G().mode==='kick';i++)pp.update(.05);
  const last=R.snaps[R.snaps.length-1];
  ok(last.k==='punt'&&shown(E),'2: after a punt the FLAG button shows ('+last.k+')');
  $('bFlag').click();w.document.querySelector('#gpz [data-pz="fl:other"]').click();ok(last.flag&&last.flag.why==='other'&&R.flags.includes(last.n),'2: a kick entry can be flagged ('+R.flags+')');
  ok(R.snaps.every((s,i)=>s.n===i+1),'2: n is the play number in order (live snaps and kick entries share it)');
  /* the opponent's drive takes the flag away */
  let guard=0;while(pp.G().mode!=='over'&&guard++<400000&&pp.G().poss!=='opp')pp.update(.05);
  ok(pp.G().poss==='opp'?!shown(E):true,'2: once the other team has the ball the flag is gone');
  ok(E.errs.length===0,'2: no page errors '+E.errs.slice(0,2))}
 /* 3: a seeded game plays identically whether or not every play is flagged */
 for(const seed of [5,6]){
  const a=game(seed,false),b=game(seed,true);
  ok(a.fin&&b.fin&&b.flagged>10,'3: seed '+seed+': both finish, '+b.flagged+' plays flagged');
  ok(a.res===b.res&&a.rn[0]===b.rn[0]&&a.rn[1]===b.rn[1],'3: seed '+seed+': same result, clock, game time and random draws with every play flagged or none ('+a.rn+' vs '+b.rn+')');
  const R=b.pp.REC.rec;ok(R.flags.length===b.flagged&&R.snaps.filter(s=>s.flag).length===b.flagged&&R.flags.every(x=>R.snaps[x-1].flag),'3: seed '+seed+': flags list matches the flagged entries');
  ok(R.snaps.filter(s=>s.flag).every(s=>['open','sack','dumb','mine','bug','other'].includes(s.flag.why)),'3: seed '+seed+': every reason is one of open|sack|dumb|mine|bug|other')}
 /* 4: roles: one BASIC scheme and ADVANCED schemes with 5 or more linemen */
 for(const dfx of ['basic','advanced']){
  const E=make({index:IDX}),{pp,w}=E;w.Math.random=lcg(31);pp.newFranchise('AUTOC',0);pp.S().dfx=dfx;pp.S().dcall='KEEP';
  pp.openExh();w.document.querySelector('[data-ex="go"]').click();let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2);pp.recSet(true);
  const cnt=d=>d.p?d.p.filter(x=>x.r==='DL').length:0;
  const picks=dfx==='advanced'?[pp.DEFD.find(d=>cnt(d)>=5),pp.DEFD.find(d=>cnt(d)===7),pp.DEFD.find(d=>cnt(d)===3)].filter(Boolean):[pp.DEFD.find(d=>d.id==='c3')||pp.DEFD[0]];
  const seen=[];let good=0;
  for(const d of picks){pp.setDef(d.id);const G=pp.G();Object.assign(G,{los:30,down:1,fd:40,hold:false,play:null,mode:'presnap'});pp.setPresnap();pp.snap('pass');
   const sn=pp.REC.rec.snaps[pp.REC.rec.snaps.length-1];for(let i=0;i<400&&pp.G().mode==='live';i++)pp.update(.05);
   const want=pp.G().defs.map(x=>x.k),have=sn.roles;seen.push(d.id+':'+(have&&have.filter(x=>x==='DL').length)+'DL');
   if(have&&have.length===11&&JSON.stringify(have)===JSON.stringify(want)&&sn.frames[0].length===38)good++;
   g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2)}
  ok(picks.length>=1&&good===picks.length,'4: '+dfx+': every snap has 11 roles matching G.defs ('+seen.join(', ')+')')}
 console.log(fails?('FAILED '+fails+' of '+n):('ALL '+n+' CHECKS PASSED'));process.exit(fails?1:0)})();
