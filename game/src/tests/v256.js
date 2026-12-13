const PPV=require('./ver.js');
/* v3.88: the last-8 lean (G.mem, memLean) is the computer's reader only at levels 1 and 2 now (from level 3 the tendency book in tn.js reads instead, v388.js), so these checks run at level 2, where the lean is about half as strong as at level 5: the thresholds are halved. */
/* v2.56 suite (real Chrome): THE DEFENSE NOTICES HOW YOU PLAY. my last 8 snaps (G.mem) lean pickWeighted; a hint line when the lean is strong.
   usage: node v256.js   (about 20 s) */
const {chromium}=require('playwright');
const NEW=process.env.PP_NEW||'file:///home/claude/pp/index.html';
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
const MB='window.__mb=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};';
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const ctx=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:2});
 await ctx.addInitScript(MB+'window.__PBPOFF=true;window.__SQOFF=true;window.__PARKOFF=true;try{localStorage.setItem("pixelPigskin.upright",\'{"v":1,"on":1}\')}catch(e){}');
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto(NEW);await p.waitForTimeout(300);
 ok(await p.evaluate(()=>window.__pp.version)===PPV.cur(),'APP_VERSION is 2.56');
 const R=await p.evaluate(()=>{const pp=window.__pp;pp.lgNew(pp.lgMake('MEM','NFL'),1);pp.S().dcall='KEEP';pp.startGame();
  let g=0;while(pp.G().mode!=='presnap'&&g++<4000)pp.update(.2);
  const G=pp.G(),S=pp.S(),o={};S.diff=2;   /* v3.88: the last-8 lean (G.mem) is the reader only at levels 1 and 2; from level 3 the tendency book reads (v388.js) */
  const ZONE=['c3','c2','t2','c4','c6'],RUNSTOP=['bear','c0','b1','fz','six','sb'],DEEP=['t2','c4','c2','c2m','c6','pv'];
  const share=(ids,seed,N)=>{Math.random=window.__mb(seed);G.rs=seed;const rs=G.recs;G.recs=null;let n=0;for(let i=0;i<N;i++)if(ids.includes(pp.pickWeighted().id))n++;G.recs=rs;return n/N};   /* v3.18 test fix: since v3.13 pickWeighted also leans by the situation (defSit); G.recs null turns that off so this suite measures the memory lean alone */
  const seq=(f,seed)=>{Math.random=window.__mb(seed);G.rs=seed;const r=[];for(let i=0;i<200;i++)r.push(f().id);return r.join(',')};
  const D=(pp.DEF_BASIC||pp.DEFD.filter(d=>!d.nw)).filter(d=>!d.sy),old=()=>{let t=0;for(const s of D)t+=s.w||1;let r=pp.grn()*t;for(const s of D){r-=s.w||1;if(r<=0)return s}return D[0]};   /* v3.93: from the game stream, like pickWeighted */
  const mem=(n,f)=>{G.mem=[];for(let i=0;i<n;i++)G.mem.push(f(i))};
  const P=(d,n)=>['p',d,n||'PLAY '+d],Rn=n=>['r',0,n||'DIVE'];
  const N=6000;
  /* 1. the first snaps of a game: no memory, exactly the old draws (one seeded pair), also with 1 or 2 snaps kept */
  G.mem=undefined;o.firstSame=seq(old,77)===seq(pp.pickWeighted,77);o.firstHint=G.lh;
  mem(2,()=>P(0,'A'));o.twoSame=seq(old,31)===seq(pp.pickWeighted,31);
  /* 2. a mixed caller: no change, no hint */
  mem(8,i=>i%2?Rn('R'+i):P(i%4===1?1:0,'P'+i));o.mixSame=seq(old,5)===seq(pp.pickWeighted,5);o.mixHint=G.lh;
  /* 3. eight passes: the zone share goes up on the ninth */
  G.mem=[];const z0=share(ZONE,9,N);
  mem(8,i=>P(0,'S'+i));const z8=share(ZONE,9,N);o.zone=[z0,z8];o.passHint=G.lh;
  /* 4. eight runs: the run-stopping share goes up */
  const r0=share(RUNSTOP,9,N);mem(8,i=>Rn('D'+i));const r8=share(RUNSTOP,9,N);o.run=[r0,r8];o.runHint=G.lh;
  /* 5. eight deep passes: two-deep share up, sitting-deep hint */
  const d0=share(DEEP,9,N);mem(8,i=>P(1,'B'+i));const d8=share(DEEP,9,N);o.deep=[d0,d8];o.deepHint=G.lh;
  /* 6. the same play 3 of the last 4: the hint, and a strong lean to the best card (a deep pass play: COVER 4) */
  mem(4,i=>i<3?P(1,'BOMB'):Rn('X'));share(['c4'],9,10);o.sameHint=G.lh;const c40=(()=>{G.mem=[];return share(['c4','c6'],9,N)})();mem(4,i=>i<3?P(1,'BOMB'):Rn('X'));const c43=share(['c4','c6'],9,N);o.same=[c40,c43];
  mem(4,i=>i<3?Rn('DIVE'):P(0,'Z'));share(['c4'],9,10);o.sameRunHint=G.lh;const b0=(()=>{G.mem=[];return share(['c0','bear','six'],9,N)})();mem(4,i=>i<3?Rn('DIVE'):P(0,'Z'));const b3=share(['c0','bear','six'],9,N);o.sameRun=[b0,b3];
  /* 7. the hint thresholds: 5 of 8 leans but says nothing; 6 of 8 says it */
  mem(8,i=>i<5?P(0,'Q'+i):Rn('W'+i));share(['c3'],1,10);o.h5=G.lh;
  mem(8,i=>i<6?P(0,'Q'+i):Rn('W'+i));share(['c3'],1,10);o.h6=G.lh;
  mem(8,i=>i<6?Rn('Q'+i):P(0,'W'+i));share(['c3'],1,10);o.h6r=G.lh;
  /* 8. level 1 leans less than level 10 (eight passes) */
  mem(8,i=>P(0,'S'+i));const lv={};for(const L of[1,2]){S.diff=L;lv[L]=share(ZONE,9,N)}S.diff=2;o.level=lv;
  /* 9. stacks with the v2.41 blitz lean (BLITZ HAPPY opponent + eight runs: more pressure than either alone) */
  const press=ids=>share(ids,9,N);const PR=['c0','b1','fz','six','sb','bear'];
  G.mem=[];G.psty=pp.persRec(4);const bl0=press(PR);mem(8,i=>Rn('D'+i));const bl8=press(PR);G.psty=undefined;G.mem=[];const pl0=press(PR);o.blitz=[pl0,bl0,bl8];
  G.mem=[];
  return o});
 const f=x=>x.toFixed(3);
 ok(R.firstSame&&R.firstHint===null,'the first snap of a game (no memory) draws exactly as before: the same 200 picks from one seed, no hint');
 ok(R.twoSame,'with only 2 snaps kept the draws are still exactly as before');
 ok(R.mixSame&&R.mixHint===null,'a mixed caller (run, pass, short, deep, different plays) sees no change and no hint');
 ok(R.zone[1]>R.zone[0]+.005,   /* v4.05: the BASIC 15 already holds more zone cards, so the lean moves the share less (+.011 measured) */'eight passes in a row raise the zone share against the ninth: '+f(R.zone[0])+' -> '+f(R.zone[1]));
 ok(R.run[1]>R.run[0]+.04,'eight runs in a row raise the run-stopping share (46 BEAR + pressure): '+f(R.run[0])+' -> '+f(R.run[1]));
 ok(R.deep[1]>R.deep[0]+.04,'eight deep passes raise the two-deep share: '+f(R.deep[0])+' -> '+f(R.deep[1]));
 ok(R.passHint==="THEY'RE EXPECTING THE PASS"&&R.runHint==="THEY'RE EXPECTING THE RUN"&&R.deepHint==="THEY'RE SITTING DEEP",'hints: '+[R.passHint,R.runHint,R.deepHint].join(' | '));
 ok(R.sameHint==="THEY'VE SEEN THAT PLAY"&&R.sameRunHint==="THEY'VE SEEN THAT PLAY",'the same play 3 of the last 4 triggers "THEY\'VE SEEN THAT PLAY" (pass play and run play)');
 ok(R.same[1]>R.same[0]+.035,'the same deep pass play 3 of 4 leans hard to COVER 4 / COVER 6: '+f(R.same[0])+' -> '+f(R.same[1]));
 ok(R.sameRun[1]>R.sameRun[0]+.035,'the same run play 3 of 4 leans hard to 0 BLITZ / 46 BEAR / 6-MAN: '+f(R.sameRun[0])+' -> '+f(R.sameRun[1]));
 ok(R.h5===null&&R.h6==="THEY'RE EXPECTING THE PASS"&&R.h6r==="THEY'RE EXPECTING THE RUN",'5 of 8 leans but says nothing; 6 of 8 says it ('+[R.h5,R.h6,R.h6r].join(' | ')+')');
 ok(R.level[1]<R.level[2],'level 1 leans less than level 2 (zone share after eight passes '+f(R.level[1])+' / '+f(R.level[2])+'; v3.88: from level 3 the tendency book reads instead)');
 ok(R.blitz[2]>R.blitz[1]+.03&&R.blitz[1]>R.blitz[0]+.03,'stacks with the v2.41 blitz lean: pressure share no memory '+f(R.blitz[0])+', BLITZ HAPPY '+f(R.blitz[1])+', BLITZ HAPPY + eight runs '+f(R.blitz[2]));
 /* real snaps: memory is written at the snap, the hint is gone at the snap, resets with a new game, rides in the snapshot, never in the save, never online */
 const S2=await p.evaluate(()=>{const pp=window.__pp,o={};pp.lgNew(pp.lgMake('REAL','NFL'),1);pp.startGame();let g=0;while(pp.G().mode!=='presnap'&&g++<4000)pp.update(.2);
  const G=pp.G();o.new=G.mem===undefined||G.mem.length===0;
  G.mem=[['p',1,'A'],['p',1,'A'],['p',1,'A']];G.lh="THEY'VE SEEN THAT PLAY";
  pp.snap('pass');o.afterSnap=[G.mem.length,G.mem[3]&&G.mem[3][0],G.lh];
  const raw=JSON.stringify(G.mem);
  for(let i=0;i<12;i++)pp.memAdd('run');o.cap=G.mem.length;
  pp.saveNow();const sl=pp.loadSlot(pp.S().id);o.inSave=JSON.stringify(sl).includes('"mem"');
  /* the snapshot */
  G.mode='presnap';pp.setPresnap();const si=pp.snapInfo();o.snap=si&&si.usable?JSON.stringify(si.g&&si.g.mem||null):'none';
  pp.startGame();o.reset=(pp.G().mem||[]).length;
  /* online: not kept, no lean */
  let g2=0;while(pp.G().mode!=='presnap'&&g2++<4000)pp.update(.2);
  pp.OL.on=true;pp.G().mem=[['p',0,'A'],['p',0,'A'],['p',0,'A'],['p',0,'A'],['p',0,'A'],['p',0,'A']];const l=pp.memLean();pp.memAdd('pass');o.online=[l,pp.G().mem.length];pp.OL.on=false;
  /* draw: the presnap overlay draws with a hint without an error */
  pp.S().diff=2;pp.G().mem=[['p',0,'A'],['p',0,'B'],['p',0,'C'],['p',0,'D'],['p',0,'E'],['p',0,'F'],['p',0,'G'],['p',0,'H']];for(let t=0;t<12;t++){pp.setPresnap();if(pp.G().lh)break}o.lh=pp.G().lh;   /* v4.02: level 2 sometimes makes a plain bad call first (pickDefBase), which has no hint; the stream moves with each gameplay build, so a few snaps are tried */pp.render();pp.render();
  return o});
 ok(S2.new,'a new game starts with an empty memory');
 ok(S2.afterSnap[0]===4&&S2.afterSnap[1]==='p'&&S2.afterSnap[2]===null,'a snap adds itself to the memory and the hint is gone ('+JSON.stringify(S2.afterSnap)+')');
 ok(S2.cap===8,'the memory keeps the last 8 snaps ('+S2.cap+')');
 ok(S2.inSave===false,'the memory is not in the league save');
 ok(S2.snap!=='none'&&JSON.parse(S2.snap).length===8,'the memory rides in the mid-game snapshot ('+S2.snap.slice(0,60)+'...)');
 ok(S2.reset===0,'a new game resets it');
 ok(S2.online[0]===null&&S2.online[1]===6,'online (OL.on): no lean, no hint, nothing remembered');
 ok(S2.lh==="THEY'RE EXPECTING THE PASS",'a real pre-snap with eight passes sets the hint line ('+S2.lh+') and draws without an error');
 ok(errs.length===0,'no page errors '+errs.join('|'));
 await b.close();console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})();
