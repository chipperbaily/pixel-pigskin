const PPV=require('./ver.js');
/* v3.28 check (Dec 10, 2026): KICKING BATCH 2 part 1: the RUSH meter, the block call, blocked kicks, the fake field goal. usage: node v328.js (light) */
const make=require('./glenv.js');const fs=require('fs');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const IDX=process.env.PP_INDEX||'/home/claude/pp/index.html';
const seedRand=(w,s)=>{let k=s;const f=()=>{k=(Math.imul(k,1664525)+1013904223)>>>0;return k/4294967296};w.Math.random=f;return f};
ok(PPV.ver('3.28').test(fs.readFileSync(IDX,'utf8'))&&PPV.sw('98').test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'0: version 3.28, sw.js pp-v98');
function boot(seed){const E=make({index:IDX}),{pp,w}=E;E.f=seedRand(w,seed);pp.newFranchise('AUTOC',0);pp.openExh();w.document.querySelector('[data-ex="go"]').click();let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2);return E}
const near=(a,b,e)=>Math.abs(a-b)<=e;
(async()=>{
 const E=boot(9),{pp,w}=E,G=pp.G();G.wind={c:0,a:0};
 /* 1: the RUSH meter */
 Object.assign(G,{los:75,down:4,fd:85,mode:'presnap',hold:false});pp.startKickAim('fg');const a=G.ka;a.kd='SAFE';
 for(let i=0;i<50;i++)pp.update(.02);ok(a.rt===0,'1: the meter does not run until the finger is down (screen open 1 s: rt '+a.rt+')');
 pp.ctrl().kaim={px:0,py:0,cx:0,cy:0};a.rt=0;for(let i=0;i<80;i++)pp.update(.02);
 ok(near(a.rt,1.6,.001)&&near(pp.kRushT(a),1.6,1e-9),'1: with the finger down it runs and is full at 1.6 s for a field goal (rt '+a.rt.toFixed(2)+', full at '+pp.kRushT(a)+')');
 pp.ctrl().kaim=null;pp.startKickAim('xp');ok(near(pp.kRushT(G.ka),2.0,1e-9),'1: an extra point is full at 2.0 s');
 const b=Object.assign({},a,{kd:'BLOCK'});ok(near(pp.kRushT(b),1.6/1.3,1e-9),'1: a BLOCK call fills 30% faster ('+pp.kRushT(b).toFixed(3)+' s)');
 /* 2: the block chance from the meter */
 const bp=(rt,kd)=>pp.kBlockP({type:'fg',rt,kd});
 ok(bp(1.0,'SAFE')===0&&bp(1.6,'SAFE')===0,'2: let go before it fills: no block from the meter');
 ok(near(bp(2.1,'SAFE'),.25,1e-9),'2: holding 0.5 s past full gives 25% ('+bp(2.1,'SAFE')+')');
 ok(bp(9,'SAFE')===.40&&near(bp(9,'BLOCK'),.46,1e-9),'2: the meter caps at 40%');
 ok(near(bp(0,'BLOCK'),.06,1e-9)&&bp(0,'SAFE')===0,'2: a BLOCK call adds a flat 6% even on a quick kick');
 /* 3: the block call chance */
 const bc=(t,d)=>pp.kBlockChance(t,d);
 Object.assign(G,{clock:G.qLen*2,me:0,op:10,ot:false,fakes:0});
 ok(near(bc('fg',30),.15,1e-9)&&near(bc('xp',33),.15,1e-9),'3: 15% normally');
 ok(near(bc('fg',50),.25,1e-9),'3: 25% for a kick of 45 yards or more');
 G.clock=G.qLen*.4;G.me=7;G.op=10;ok(near(bc('fg',30),.30,1e-9),'3: 30% when the kick ties in the last half quarter');
 G.me=10;G.op=10;ok(near(bc('xp',33),.30,1e-9),'3: 30% when an extra point would take the lead');G.me=0;G.op=20;ok(near(bc('fg',30),.15,1e-9),'3: but not when it would not tie (down 20)');
 G.clock=G.qLen*2;G.fakes=1;ok(near(bc('fg',30),.075,1e-9),'3: halved after one fake');G.fakes=2;ok(near(bc('fg',30),.0375,1e-9),'3: and again after a second');G.fakes=0;
 {let blk=0,N=600;for(let i=0;i<N;i++){Object.assign(G,{los:80,down:4,mode:'presnap'});pp.startKickAim('fg');if(G.ka.kd==='BLOCK')blk++}console.log('BLOCK calls at 37 yd: '+blk+' of '+N);ok(blk/N>.10&&blk/N<.20,'3: the computer calls BLOCK about 15% of the time ('+(100*blk/N).toFixed(1)+'%)');
  blk=0;for(let i=0;i<N;i++){Object.assign(G,{los:60,down:4,mode:'presnap'});pp.startKickAim('fg');if(G.ka.kd==='BLOCK')blk++}ok(blk/N>.20&&blk/N<.31,'3: about 25% at 57 yards ('+(100*blk/N).toFixed(1)+'%)')}
 /* 4: formation drawn after the call */
 {let seenB=false,seenS=false;for(let i=0;i<80&&!(seenB&&seenS);i++){Object.assign(G,{los:60,down:4,mode:'presnap'});pp.startKickAim('fg');const kd=G.ka.kd,kl=G.los;const deep=G.db.slice(2);const on=deep.every(d=>d.x<=kl+2.5);if(kd==='BLOCK'){seenB=true;ok(on,'4: BLOCK: the two deep men are up on the line (x '+deep.map(d=>(d.x-kl).toFixed(1)).join(',')+' from the ball)')}else{seenS=true;ok(deep.every(d=>d.x>=kl+15),'4: SAFE: the two deep men stay deep')}}}
 /* 5: a blocked kick */
 {const stats=()=>G.st.fg.slice();
  Object.assign(G,{los:70,down:4,mode:'presnap',clock:G.qLen*2,me:0,op:0});pp.startKickAim('fg');G.ka.kd='SAFE';G.ka.rt=1.6+2;const s0=stats();
  const f=E.f;w.Math.random=()=>0.0001;pp.kickFire(0,140);w.Math.random=f;
  ok(G.kick&&G.kick.blk&&!G.kick.ok&&G.rev&&/^(KICK D: SAFE|FIELD GOAL)$/.test(G.rev.n),'5: a blocked field goal is flagged, no good, LAST PLAY reads KICK D: SAFE (v3.60: FIELD GOAL) ('+(G.rev&&G.rev.n)+')');
  let k=0;while(G.mode==='kick'&&k++<400)pp.update(.02);
  ok(G.bn&&G.bn.t==='KICK IS BLOCKED!'&&/OWN 37$/.test(G.bn.sub)&&G.bn.col==='#ff6b6b','5: banner KICK IS BLOCKED! and the ball goes to them at their 37 (100 - (70 - 7) = 37): '+(G.bn&&G.bn.sub));
  ok(stats()[1]===s0[1]+1&&stats()[0]===s0[0],'5: the box score counts an attempt and no make');
  Object.assign(G,{los:96,down:4,mode:'presnap'});pp.startKickAim('fg');G.ka.rt=9;w.Math.random=()=>0.0001;pp.kickFire(0,140);w.Math.random=f;k=0;while(G.mode==='kick'&&k++<400)pp.update(.02);
  ok(/OWN 20$/.test(G.bn&&G.bn.sub),'5: a blocked kick near their goal line gives them at least their 20 ('+(G.bn&&G.bn.sub)+')');
  Object.assign(G,{los:80,down:1,mode:'presnap'});pp.startKickAim('xp');G.ka.kd='SAFE';G.ka.rt=9;const x0=G.st.xp.slice(),me0=G.me;w.Math.random=()=>0.0001;pp.kickFire(0,140);w.Math.random=f;k=0;while(G.mode==='kick'&&k++<400)pp.update(.02);
  ok(G.bn&&G.bn.t==='KICK IS BLOCKED!'&&G.me===me0&&G.st.xp[1]===x0[1]+1&&G.st.xp[0]===x0[0],'5: a blocked extra point is simply no good, no points, an attempt counted')}
 /* 6: how often a held kick is blocked: 0.5 s past full = 25%; a quick kick against SAFE never */
 {const f=E.f;let b1=0,b2=0,N=400;for(let i=0;i<N;i++){for(const[rt,tag]of[[2.1,1],[0.3,2]]){Object.assign(G,{los:70,down:4,mode:'presnap'});pp.startKickAim('fg');G.ka.kd='SAFE';G.ka.rt=rt;pp.kickFire(0,140);if(G.kick.blk){if(tag===1)b1++;else b2++}G.kick=null;G.mode='presnap'}}
  ok(b1/N>.19&&b1/N<.31&&b2===0,'6: a kick held 0.5 s past full is blocked '+(100*b1/N).toFixed(1)+'% (want 25), a quick kick against SAFE '+b2+' times')}
 /* 7: the fake field goal */
 {const items=(los,down)=>{Object.assign(G,{los,down,fd:Math.min(100,los+8),mode:'presnap',clock:G.qLen*3.5});return pp.gpItems().map(x=>x[0])};
  let it=items(80,4);ok(it.some(x=>/^FIELD GOAL/.test(x))&&it.indexOf('FAKE')===it.findIndex(x=>/^FIELD GOAL/.test(x))+1,'7: FAKE comes right after FIELD GOAL on 4th down ('+it.slice(0,4).join(' / ')+')');
  it=items(40,4);ok(!it.some(x=>/^FIELD GOAL/.test(x))&&!it.includes('FAKE'),'7: no FAKE when FIELD GOAL does not show (out of range)');
  G.down=1;G.clock=G.qLen*.1;G.half=true;it=items(85,1);ok(!it.includes('FAKE'),'7: no FAKE in the late-kick case on 1st down');G.half=false;
  const outs=[];
  for(const kd of['SAFE','BLOCK']){const e=boot(321),p2=e.pp,g=p2.G(),f=e.f;Object.assign(g,{los:80,down:4,fd:90,hold:false,wind:{c:0,a:0},fakes:0,mode:'presnap'});
   e.w.Math.random=()=>{e.w.Math.random=f;return kd==='BLOCK'?0:.99};const st0=Object.assign({},g.st);p2.doKick('fake');
   ok(g.mode==='live'&&g.fake&&g.fake.kd===kd&&g.play.type==='pass'&&g.qb.x<g.los-6&&g.recs[3].x<g.los-8&&g.fakes===1,'7: '+kd+': a live pass snap from the kick formation (holder at los-7, kicker behind) , G.fakes 1');
   const te=g.recs[4],w3=g.recs[2];
   if(kd==='SAFE')ok(g.cover.length===2&&g.cover.some(c=>c[1]===te)&&g.cover.some(c=>c[1]===w3)&&g.rush.length===7&&g.zone.length===2,'7: SAFE: the two gunners cover the TE and WR3 man to man, two deep men, seven rush');
   else ok(g.cover.length===0&&g.rush.length===11&&g.zone.length===0,'7: BLOCK: everyone rushes, the TE and WR3 are uncovered');
   let t=0,k=0,thrown=false;while(g.mode==='live'&&k++<2000){p2.update(.02);t+=.02;if(!thrown&&t>.8&&g.play.phase==='back'){p2.throwTo(te);thrown=true}}
   outs.push(kd+': '+(g.st.comp>st0.comp?'completed to the TE':'not completed')+' ('+g.st.att+' att)');
   ok(g.st.att===st0.att+1&&g.rev&&g.rev.n==='FAKE FG - KICK D: '+kd,'7: '+kd+': counts as a pass attempt, LAST PLAY reads '+(g.rev&&g.rev.n));
   if(kd==='BLOCK')ok(g.st.comp===st0.comp+1,'7: BLOCK: the uncovered TE catches it');
   ok(e.errs.length===0,'7: '+kd+': no errors');
   try{e.w.close()}catch(x){}}
  console.log(outs.join(' | '));
  /* the holder runs on a tap */
  {const e=boot(41),p2=e.pp,g=p2.G();Object.assign(g,{los:80,down:4,fd:90,hold:false,wind:{c:0,a:0},fakes:0,mode:'presnap'});p2.doKick('fake');for(let i=0;i<10;i++)p2.update(.02);p2.fakeKeep();let k=0;while(g.mode==='live'&&k++<2000)p2.update(.02);
   ok(g.play.type==='run'&&e.errs.length===0&&g.mode!=='live','7: a tap on the holder runs him, the play ends normally, no errors ('+e.errs.slice(0,1)+')');try{e.w.close()}catch(x){}}
  /* the memory and the picker ignore a fake */
  {const e=boot(77),p2=e.pp,g=p2.G();Object.assign(g,{los:80,down:4,fd:90,hold:false,wind:{c:0,a:0},fakes:0,mode:'presnap'});const m0=JSON.stringify(g.mem||null),n0=g.nrun|0;p2.doKick('fake');ok(JSON.stringify(g.mem||null)===m0&&(g.nrun|0)===n0,'7: a fake is not in the defense memory or the run count');try{e.w.close()}catch(x){}}}
 /* 8: G.fakes rides in the snapshot */
 {const e=boot(5),p2=e.pp,g=p2.G();g.fakes=2;g.mode='presnap';p2.gsWrite();p2.gsResume();ok(p2.G().fakes===2,'8: G.fakes survives save and resume');try{e.w.close()}catch(x){}}
 /* 9: seeded exhibitions with a bot-style player (quick kicks, deep, never holds the pull) run to the end */
 for(const seed of[3,4]){const e=boot(seed),pp2=e.pp,$=id=>e.w.document.getElementById(id);let guard=0,snaps=0,fgs=0,blocked=0;const rn=(()=>{let k=seed*977;return()=>{k=(Math.imul(k,1664525)+1013904223)>>>0;return k/4294967296}})();
  while(pp2.G().mode!=='over'&&guard++<200000){const G=pp2.G();
   if(G.mode==='half'){$('bHalf').click();continue}if(G.mode==='toask'){const q=$('toask');const nb=q&&q.querySelector('[data-toq="0"]');if(nb){nb.click();continue}}   /* v3.66 test fix: the v3.60 defense-timeout question is answered NO */
   if(G.mode==='kickoff'){pp2.kickDeep()}
   else if(G.mode==='patchoice'){pp2.startKickAim('xp')}
   else if(G.mode==='kickaim'){const a=G.ka;const pw=Math.min(1,a.dist/a.maxR*1.04);const ao=-a.wind*a.dist*.014;pp2.kickFire(-ao*10,140*pw);if(G.kick&&G.kick.blk)blocked++}
   else if(G.mode==='presnap'){if(G.down===4){if(pp2.fgInRange()&&G.los>=55){fgs++;pp2.doKick('fg')}else pp2.doKick('punt')}else{snaps++;pp2.snap(rn()<.4?'run':'pass')}}
   else if(G.mode==='live'&&G.play&&G.play.phase==='back'&&G.play.type==='pass'&&G.play.t>1.2){let best=null,bd=-1;for(const r of G.recs){let dd=99;for(const d of G.defs)dd=Math.min(dd,Math.hypot(d.x-r.x,d.y-r.y));const sc=dd+(r.x-G.los)*.08;if(sc>bd){bd=sc;best=r}}pp2.throwTo(best)}
   pp2.update(.033)}
  ok(pp2.G().mode==='over'&&e.errs.length===0,'9: seeded exhibition '+seed+' ran to the end, no errors ('+snaps+' snaps, '+fgs+' FG tries, '+blocked+' blocked by the BLOCK call) '+e.errs.slice(0,2));try{e.w.close()}catch(x){}}
 console.log(fails?'FAILED '+fails+' of '+n:'ALL PASS '+n+'/'+n);process.exit(fails?1:0)})();
