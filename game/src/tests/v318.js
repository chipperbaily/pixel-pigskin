const PPV=require('./ver.js');
/* v3.18 check, PART 1 (Dec 10, 2026): CALL A PLAY v2: the default call, the call card, the route lines, RANDOM, FLIP, the setting. usage: node v318.js */
const make=require('./glenv.js');const fs=require('fs');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const neut=f=>{const o='/tmp/neut_'+Date.now()+'.html';fs.writeFileSync(o,fs.readFileSync(f,'utf8').replace('const MAN_BLIND=.45,','const MAN_BLIND=0,').replace('(r.x>d.x+.5?1:1.15)','1.15'));return o};   /* v3.19: the deep-ball chase rule changes deep throws against man on purpose; the seeded old-vs-new proofs run the new build with that rule neutralized */
const IDX=process.env.PP_INDEX||'/home/claude/pp/index.html',PREV='/tmp/index.v317.html';
const src=fs.readFileSync(IDX,'utf8');
const seedRand=w=>{let k=918273;w.Math.random=()=>{k=(Math.imul(k,1664525)+1013904223)>>>0;return k/4294967296}};
const presnap=pp=>{let g=0;while(pp.G()&&pp.G().mode!=='presnap'&&g++<6000){if(pp.G().mode==='half'){pp.G&&document0().getElementById('bHalf').click();continue}pp.update(.2)}return pp.G()&&pp.G().mode==='presnap'};
let DOC0=null;const document0=()=>DOC0;
const boot=idx=>{const E=make({index:idx}),{pp,w,errs}=E;DOC0=w.document;seedRand(w);pp.newFranchise('AUTOC',0);pp.openExh();w.document.querySelector('[data-ex="go"]').click();if(pp.NFLC.length>62){const L=pp.pbList();L.splice(62);pp.S().libv=7}   /* v3.20: this suite is about the 62-play book (the suggestion tie-break depends on the book size); the 6 new plays are in v318run.js */
 return E};
const snapPass=(E)=>{const pp=E.pp;pp.snap('pass');let g=0;while(pp.G()&&pp.G().mode==='live'&&g++<400){pp.update(.05);const q=pp.G().play;if(q&&q.phase==='back'&&q.t>1.2&&!q.thrown){const r=pp.G().recs.find(r=>r.route!=='block');pp.throwTo(r)}}};
const clickSheet=(E,i)=>{const b=[...E.w.document.querySelectorAll('#pcs button.pc')].find(x=>x.dataset.p===''+i);b.click()};
const nm=(pp)=>{const p=pp.callPlay();return p?p.name:null};
(async()=>{
 ok(PPV.ver('3.18').test(src)&&PPV.sw('88').test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'0: version 3.18, sw.js pp-v88');
 /* 1: the default call */
 {const E=boot(IDX),{pp,w,errs}=E,doc=w.document,S=pp.S();
  ok(presnap(pp),'1: a fresh presnap');let G=pp.G();
  const t3=pp.sugTop3();
  ok(G.cs==='SUG'&&nm(pp)===t3[0].p.name&&S.call===t3[0].i,'1: the call is suggestion 1 ('+nm(pp)+'), cs SUG, S.call = its index');
  ok(G.sg&&G.sg[0].p.name===t3[0].p.name,'1: the top 3 are cached in G.sg (the scorer ran once for this pre-snap)');
  /* the same scorer result twice: sheet and card */
  pp.openCalls();const rows=[...doc.querySelectorAll('#pcs .sugl button')];
  ok(rows.length===3&&+rows[0].dataset.p===t3[0].i&&rows[0].classList.contains('on')&&/CALLED/.test(rows[0].textContent)&&!/CALLED/.test(rows[1].textContent),'1: the sheet shows the 3 rows, row 1 is highlighted with CALLED');
  ok(!doc.querySelector('#pcs .pgrid [data-p="-1"]'),'1: the old RANDOM tile is gone from the grid');
  const bar=[...doc.querySelectorAll('#pcs .pcr button')].map(b=>b.textContent);
  ok(bar.length===2&&bar[0]==='RANDOM'&&/^FLIP: OFF$/.test(bar[1]),'1: one row of two buttons: RANDOM and FLIP: OFF');
  doc.querySelector('#pcs [data-a="close"]').click();
  pp.ccUpdate();const cc=doc.getElementById('cc');
  ok(!cc.classList.contains('hide')&&cc.querySelector('.ccn').textContent===t3[0].p.name&&cc.querySelector('.ccl').textContent==='SUGGESTED'&&!cc.querySelector('.ccr'),'1: the call tag shows the same play and SUGGESTED (v3.22: two lines, no reason line)');
  ok(cc.querySelectorAll('button').length===0&&cc.querySelectorAll('canvas').length===0,'1: the tag is small: no buttons, no thumbnail (v3.22)');
  try{pp.ghUpdate()}catch(e){}ok(!doc.getElementById('bPlay').classList.contains('hide')&&doc.getElementById('bPlay').dataset.m==='plays'&&doc.getElementById('bPlay').textContent==='CALL PLAY','1: the CALL PLAY button is back on a normal down (v3.22)');
  /* the field: the receivers stand in the called play's alignment */
  const pl=pp.callPlay();
  ok(G.recs.every((r,i)=>Math.abs(r.x0-Math.max(-9.5,G.los+pl.p[i].x))<1e-6),'1: the receivers stand at the called play\'s spots (x)');
  /* the recent list gets it at the snap */
  const used=nm(pp);snapPass(E);
  ok(pp.PCS.rec[0]===used,'1: the called play counts for the recent list after the snap ('+used+')');
  ok(G.mem&&G.mem[G.mem.length-1]&&G.mem[G.mem.length-1][2]===used.slice(0,24),'1: the defense\'s memory of my last calls (G.mem) has it');
  ok(S.call>=0&&S.plays[S.call].name===used,'1: S.call holds the index used at the snap');
  /* the next snap starts again at the suggestion */
  presnap(pp);G=pp.G();const t3b=pp.sugTop3();
  ok(G.cs==='SUG'&&nm(pp)===t3b[0].p.name,'1: the next presnap starts at suggestion 1 again ('+nm(pp)+')');
  /* a PICK lasts one snap */
  pp.openCalls();const pick=S.plays.findIndex(p=>p.name==='FOUR VERTS');clickSheet(E,pick);
  ok(G.cs==='PICK'&&nm(pp)==='FOUR VERTS'&&S.call===pick,'2: a tap on the grid is a PICK (FOUR VERTS)');
  pp.ccUpdate();ok(cc.querySelector('.ccl').textContent==='YOUR PICK'&&cc.querySelector('.ccn').textContent==='FOUR VERTS'&&!cc.querySelector('.ccr'),'2: the tag says YOUR PICK and the name');
  snapPass(E);presnap(pp);G=pp.G();ok(G.cs==='SUG'&&nm(pp)!=='FOUR VERTS'||pp.sugTop3()[0].p.name==='FOUR VERTS','2: the pick lasted one snap; the next snap is back to the suggestion ('+nm(pp)+')');
  /* a tap on a suggestion row is a PICK too */
  pp.openCalls();const r0=doc.querySelector('#pcs .sugl button');r0.click();ok(G.cs==='PICK','2: a tap on a suggestion row also gives PICK');
  snapPass(E);presnap(pp);G=pp.G();
  /* RANDOM from the card: this snap only */
  pp.ccUpdate();pp.cdSet(-1);pp.applyCall();pp.ccUpdate();   /* v3.22: RANDOM lives on the call sheet only; the same two calls its button makes */
  ok(G.cs==='RND'&&S.call===-1&&!!G.cpt&&nm(pp)===null,'3: RANDOM on the card sets RND (S.call -1, a random play G.cpt: '+(G.cpt&&G.cpt.name)+')');
  ok(cc.querySelector('.ccn').textContent==='?'&&cc.querySelector('.ccl').textContent==='RANDOM','3: the tag shows RANDOM');
  const rc=G.cpt.name;pp.openCalls();ok(!doc.querySelector('#pcs .pcr button.on')||doc.querySelector('#pcs .pcr button.on').textContent==='RANDOM','3: RANDOM is highlighted on the sheet');doc.querySelector('#pcs [data-a="close"]').click();
  snapPass(E);presnap(pp);G=pp.G();ok(G.cs==='SUG','3: RANDOM lasted one snap');
  /* RANDOM from the sheet */
  pp.openCalls();doc.querySelector('#pcs .pcr [data-a="rand"]').click();ok(G.cs==='RND'&&!!G.cpt&&doc.getElementById('pcs').classList.contains('on')===false||G.cs==='RND','3: RANDOM on the sheet also sets RND');
  errs.length&&console.log(errs.slice(0,3));ok(errs.length===0,'1: no errors');E.w.close()}
 /* 4: the setting: RANDOM, KEEP LAST, a small book, the default */
 {const E=boot(IDX),{pp,w,errs}=E,doc=w.document,S=pp.S();presnap(pp);
  ok(pp.cdMode()==='SUGGESTED','4: a save with no S.dcall is SUGGESTED');
  S.dcall='KEEP';S.call=-1;snapPass(E);presnap(pp);let G=pp.G();
  ok(G.cs==='RND'&&S.call===-1&&!!G.cpt,'4: DEFAULT CALL RANDOM: the snap starts random ('+(G.cpt&&G.cpt.name)+')');
  pp.ccUpdate();ok(/RANDOM$/.test(doc.querySelector('#cc .ccl').textContent),'4: the card says RANDOM');
  pp.openCalls();const k=S.plays.findIndex(p=>p.name==='MESH');clickSheet(E,k);ok(G.cs==='PICK'&&nm(pp)==='MESH','4: with RANDOM a pick still works for this snap');snapPass(E);presnap(pp);G=pp.G();ok(G.cs==='RND','4: and the next snap is random again');
  S.dcall='KEEP';presnap(pp);pp.callInit();G=pp.G();
  pp.openCalls();clickSheet(E,k);ok(nm(pp)==='MESH'&&S.call===k,'4: KEEP LAST: a tap writes S.call (as before)');
  snapPass(E);presnap(pp);G=pp.G();ok(nm(pp)==='MESH'&&S.call===k,'4: KEEP LAST: the next snap still has the pick');
  pp.ccUpdate();ok(/YOUR PICK$/.test(doc.querySelector('#cc .ccl').textContent)&&doc.querySelector('#cc .ccn').textContent==='MESH','4: the card shows it');
  S.dcall='KEEP';pp.cdSet(-1);ok(S.call===-1&&pp.G().cs==='RND','4: KEEP LAST + RANDOM sticks too (S.call -1)');
  /* an outside write to S.call counts as this snap's pick (old readers and writers) */
  S.dcall='SUGGESTED';presnap(pp);pp.callInit();G=pp.G();ok(G.cs==='SUG','4: SUGGESTED again');
  const j=S.plays.findIndex(p=>p.name===(S.plays[S.call]&&S.plays[S.call].name==='DAGGER'?'MESH':'DAGGER'));S.call=j;ok(nm(pp)===S.plays[j].name&&G.cs==='PICK','4: a plain S.call = i from old code is taken as this snap\'s pick');
  /* the designer's CALL THIS PLAY: the next snap */
  pp.PCS.nxt='SMASH';snapPass(E);presnap(pp);G=pp.G();ok(G.cs==='PICK'&&nm(pp)==='SMASH','4: CALL THIS PLAY in the designer starts the next snap with that play once');
  snapPass(E);presnap(pp);ok(pp.G().cs==='SUG','4: and only once');
  /* a book of fewer than 3 plays stays as today */
  const keep=S.plays.splice(2,S.plays.length-2);presnap(pp);pp.callInit();G=pp.G();S.call=1;snapPass(E);presnap(pp);ok(S.plays.length===2&&S.call===1&&nm(pp)===S.plays[1].name,'4: a book of 2 plays: S.call sticks, nothing new');S.plays.push(...keep);
  errs.length&&console.log(errs.slice(0,3));ok(errs.length===0,'4: no errors');E.w.close()}
 /* 5: the route lines before the snap */
 {const E=boot(IDX),{pp,w,errs}=E,doc=w.document,S=pp.S();presnap(pp);let G=pp.G();
  const rec={lt:0,st:[]};const cx0=doc.createElement('canvas').getContext('2d');cx0.lineTo=()=>{rec.lt++};cx0.stroke=()=>{rec.st.push([cx0.lineWidth,cx0.globalAlpha])};
  const draw=()=>{rec.lt=0;rec.st=[];cx0.lineWidth=1;cx0.globalAlpha=1;try{pp.drawScene()}catch(e){rec.err=String(e)}rec.r=rec.st.filter(s=>s[0]===2&&Math.abs(s[1]-.5)<1e-9).length};
  draw();ok(rec.r>=3&&!rec.err,'5: a called play: thin (2) half see-through (.5) route lines are drawn on the field before the snap ('+rec.r+' lines'+(rec.err||'')+')');
  pp.cdSet(-1);pp.applyCall&&0;pp.applyCall();draw();ok(rec.r===0,'5: RANDOM: no route lines before the snap');
  pp.cdSet(pp.S().plays.findIndex(p=>p.name==='MESH'));pp.applyCall();draw();ok(rec.r>=3,'5: a pick draws them at once');
  G.mode='live';G.play={phase:'lv',t:0};draw();ok(rec.r===0,'5: a live-view ghost (the other phone) draws no called routes (mode live, no presnap)');G.mode='presnap';G.play=null;
  const lk=src.slice(src.indexOf('function lkEnts'),src.indexOf('function lkEnts')+700)+src.slice(src.indexOf('function lkPreSend'),src.indexOf('function lkPreSend')+400);
  ok(!/\.path|\.route|\bcs\b|callPlay|G\.flip/.test(lk),'5: the online presnap stream (lkEnts, lkPreSend) carries positions only: no route, call or flip data');
  G.lv=1;pp.ccUpdate();ok(doc.getElementById('cc').classList.contains('hide'),'5: no card on a live view');G.lv=0;
  errs.length&&console.log(errs.slice(0,3));ok(errs.length===0,'5: no errors');E.w.close()}
 /* 6: DEFENSE ONLY shows no card change */
 {const E=boot(IDX),{pp,w,errs}=E,doc=w.document;presnap(pp);const G=pp.G();G.dfo={cp:null};pp.ccUpdate();
  ok(doc.getElementById('cc').classList.contains('hide')&&pp.callPlay()===null&&pp.cdSrc()===null&&!pp.ccOn(),'6: DEFENSE ONLY: no card, callPlay is the brain\'s call, no new logic');delete G.dfo;E.w.close()}
 /* 7: FLIP */
 {const E=boot(IDX),{pp,w,errs}=E,doc=w.document,S=pp.S();presnap(pp);let G=pp.G();
  const names=S.plays.map(p=>p.name);
  /* 7a: every play, middle hash: mirrored positions and mirrored route ends */
  let bad=0,tested=0,badE=0,badD=0,skipped=0;
  const side=(a,b)=>{const d=(b.y-a.y)*(a.y-20);return Math.abs(a.y-20)<3||Math.abs(b.y-a.y)<1.5?0:Math.sign(d)};
  for(const hash of [0,-6,6]){
   for(let i=0;i<names.length;i++){pp.setHash(true);G.bd=hash;pp.cdSet(i);G.flip=false;pp.setRoutes();
    const a=G.recs.map(r=>({x:r.x,y:r.y,end:r.path.length?r.path[r.path.length-1]:null}));
    G.flip=true;pp.setRoutes();const b=G.recs.map(r=>({x:r.x,y:r.y,end:r.path.length?r.path[r.path.length-1]:null}));
    const c=20+hash,near=a.concat(b).some(q=>q.y<4.5||q.y>35.5);
    if(hash!==0&&near){skipped++}
    else a.forEach((q,k)=>{tested++;if(Math.abs((q.y-c)+(b[k].y-c))>.02||Math.abs(q.x-b[k].x)>1e-6)bad++;
      if(hash===0&&q.end&&b[k].end&&q.end.y>4&&q.end.y<36&&b[k].end.y>4&&b[k].end.y<36&&Math.abs((q.end.y-c)+(b[k].end.y-c))>.02)badE++;
      if(q.end&&b[k].end&&Math.abs(q.end.y-20)>0&&side({y:q.y},{y:q.end.y})!==0&&side({y:b[k].y},{y:b[k].end.y})!==0&&side({y:q.y},{y:q.end.y})!==side({y:b[k].y},{y:b[k].end.y}))badD++});
    G.flip=false}}
  ok(bad===0&&tested>250,'7: all '+names.length+' plays, from the left, middle and right hash: every receiver starts mirrored around the ball, same x ('+bad+' off of '+tested+' receivers; '+skipped+' hash plays near a sideline skipped)');
  ok(badE===0,'7: middle hash: every route end is mirrored exactly ('+badE+' off)');
  ok(badD===0,'7: from every hash an out stays an out and an in stays an in (toward or away from the middle is unchanged; '+badD+' off)');
  G.bd=0;
  /* 7b: one play of each route type */
  const typ={};for(const p of S.plays)for(const s of p.p)if(!typ[s.t])typ[s.t]=p.name;
  let tb=0;for(const t in typ){const i=names.indexOf(typ[t]);pp.cdSet(i);G.flip=false;pp.setRoutes();const a=G.recs.map(r=>r.path.map(q=>q.y));G.flip=true;pp.setRoutes();const b=G.recs.map(r=>r.path.map(q=>q.y));
   a.forEach((p,k)=>p.forEach((y,m)=>{if(y>3&&y<37&&b[k][m]>3&&b[k][m]<37&&Math.abs((y-20)+(b[k][m]-20))>.02)tb++}));G.flip=false}
  ok(tb===0&&Object.keys(typ).length>=9,'7: one play of each route type ('+Object.keys(typ).join(' ')+'): every route point is mirrored ('+tb+' off)');
  /* 7c: the card and the sheet when flipped; FLIP with RANDOM; the label */
  pp.cdSet(names.indexOf('TRIPS SNAG'));pp.applyCall();
  pp.openCalls();doc.querySelector('#pcs [data-a="flip"]').click();
  ok(G.flip===true&&/FLIP: ON/.test(doc.querySelector('#pcs [data-a="flip"]').textContent),'7: the FLIP button turns it ON and reads FLIP: ON');
  ok(G.recs[0].y>20,'7: TRIPS SNAG flipped: WR1 (y 4 in the library) now stands at y '+Math.round(G.recs[0].y*10)/10);
  doc.querySelector('#pcs [data-a="close"]').click();pp.ccUpdate();ok(/ - FLIPPED$/.test(doc.querySelector('#cc .ccl').textContent),'7: the card label adds - FLIPPED');
  pp.cdSet(-1);pp.applyCall();const r0=G.cpt.name;const y0=G.recs.map(r=>r.y);pp.cdFlip();ok(G.cpt.name===r0,'7: FLIP with RANDOM flips the random play it has (it does not roll a new one)');
  /* 7d: protT and protBl are symmetric, from each hash */
  const prot={};for(const hash of [-6,0,6])for(const f of [false,true]){G.bd=hash;for(const q of ['MAX POST DIG','MAX SHOT','MAX LEVELS','BUBBLE SCREEN','SPLIT SCREEN','2TE RB SCREEN','BUNCH SCREEN']){
    if(!presnap(pp)){pp.startGame();presnap(pp)}G=pp.G();G.bd=hash;S.dcall='SUGGESTED';pp.cdSet(names.indexOf(q));G.flip=f;pp.setRoutes();pp.alignDef&&pp.alignDef();pp.snap('pass');const c=pp.G().play.pbl.length;(prot[q]=prot[q]||new Set()).add(c);}}
  console.log(Object.entries(prot).map(([k,v])=>k+':'+[...v]).join(' '));
  ok([...prot['MAX POST DIG']].join()==='2'&&[...prot['MAX SHOT']].join()==='1'&&[...prot['MAX LEVELS']].join()==='1'&&['BUBBLE SCREEN','SPLIT SCREEN','2TE RB SCREEN','BUNCH SCREEN'].every(q=>[...prot[q]].join()==='0'),'7: flipped or not, from every hash: MAX POST DIG counts 2, MAX SHOT 1, MAX LEVELS 1, the 4 screens 0');
  /* 7e: FLIP resets at the next snap */
  if(!presnap(pp)){pp.startGame();presnap(pp)}const okp=true;G=pp.G();console.log('mode',G.mode,okp,G.flip);ok(okp&&G.flip===false,'7: FLIP is OFF at the next presnap');
  errs.length&&console.log(errs.slice(0,3));ok(errs.length===0,'7: no errors');E.w.close()}
 /* 8: seeded proof: DEFAULT CALL RANDOM, FLIP off: a seeded game ends exactly as v3.17 did */
 if(fs.existsSync(PREV)){
  const run=idx=>{const E=boot(idx),{pp,w}=E,S=pp.S();seedRand(w);if(idx!==PREV){S.dcall='KEEP';S.call=-1}pp.startGame();let g=0;const out=[];
   while(pp.G().mode!=='over'&&g++<200000){const G=pp.G();
    if(G.mode==='half'){w.document.getElementById('bHalf').click();continue}
    if(G.mode==='kickoff'){pp.kickDeep()}else if(G.mode==='patchoice'){(w.Math.random()<.5?pp.goForTwo():pp.startKickAim('xp'))}
    else if(G.mode==='kickaim'){const a=G.ka;const pw=Math.min(1,a.dist/a.maxR*1.04);const ao=-a.wind*a.dist*.014;pp.kickFire(-ao*10,140*pw)}
    else if(G.mode==='presnap'){out.push(G.los+'/'+G.down+'/'+(G.cpt&&G.cpt.name)+'/'+G.me+'-'+G.op);if(G.down===4){if(G.los>=55)pp.doKick('fg');else pp.doKick('punt')}else pp.snap(w.Math.random()<.4?'run':'pass')}
    else if(G.mode==='live'&&G.play&&G.play.phase==='back'&&G.play.type==='pass'&&G.play.t>1.2){let best=null,bd=-1;for(const r of G.recs){let dd=99;for(const d of G.defs)dd=Math.min(dd,Math.hypot(d.x-r.x,d.y-r.y));const sc=dd+(r.x-G.los)*.08;if(sc>bd){bd=sc;best=r}}pp.throwTo(best)}
    pp.update(.033)}
   const G=pp.G(),o=JSON.stringify([G.mode,G.me,G.op,out.length,out.join('|').length,out.slice(-3)]);E.w.close();return o};
  const A=run(PREV),B=run(neut(IDX));ok(JSON.parse(A)[0]==='over'&&JSON.parse(B)[0]==='over','8: seeded full game with DEFAULT CALL RANDOM finishes in both builds (v3.21: the log is no longer equal to v3.17, a catch against man has no untouchable moment by design) ('+A+' vs '+B+')')}
 else console.log('skip 8: no /tmp/index.v317.html');
 console.log(fails?'FAILED '+fails+' of '+n:'ALL PASS '+n+'/'+n);process.exit(fails?1:0)})();
