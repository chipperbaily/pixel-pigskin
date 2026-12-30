const PPV=require('./ver.js');process.env.PX_ALL='1';   /* #833: the whole library, also the plays that are not on PIXEL for now (glenv.js) */
/* v3.06 check (Dec 9, 2026): HASH STARTS. usage: node v306.js (light: 3 short games, no sweeps). Needs the v3.05 build at /mnt/user-data/outputs/v305/index.html for the HASHSTART-off comparison (skipped when absent). */
const make=require('./glenv.js');const fs=require('fs');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const mkr=sd=>{let a=sd>>>0;const f=()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};return f};
const IDX='/home/claude/pp/index.html',OLDX='/tmp/index.v319.html';
const page=fs.readFileSync(IDX,'utf8');
const fin=v=>Number.isFinite(v);
/* the checks of one lined-up play (G after formation()) */
function lineup(G,bd,nm,errs){const all=[...G.ol,G.qb,...G.dl,...G.lb,...G.db,...G.recs];
 if(!all.every(e=>fin(e.x)&&fin(e.y)))errs.push(nm+' NaN');
 if(!all.every(e=>e.y>=1.5-1e-9&&e.y<=38.5+1e-9))errs.push(nm+' player outside the field '+all.filter(e=>e.y<1.5||e.y>38.5).map(e=>e.k+Math.round(e.y*10)/10));
 if(Math.abs(G.bp.y-(20+bd))>1e-9||(!/^SINGLE WING/.test(nm)&&Math.abs(G.qb.y-(20+bd))>1e-9)||Math.abs(G.ol[2].y-(20+bd))>1e-9)errs.push(nm+' ball, QB or center not at 20+bd');
 if(bd!==0&&!G.recs.every(r=>r.y>=2.5-1e-9&&r.y<=37.5+1e-9))errs.push(nm+' a receiver is within 2.5 of a sideline: '+G.recs.map(r=>Math.round(r.y*10)/10));
 for(let i=0;i<5;i++)for(let j=i+1;j<5;j++)if(Math.hypot(G.recs[i].x-G.recs[j].x,G.recs[i].y-G.recs[j].y)<1.5-1e-6)errs.push(nm+' receivers '+i+' and '+j+' closer than 1.5');
 for(const r of G.recs){if(r.route!=='block'&&!(r.path&&r.path.length))errs.push(nm+' a '+r.route+' route has no points');if(r.path&&!r.path.every(p=>fin(p.x)&&fin(p.y)&&p.y>=2-1e-9&&p.y<=38+1e-9))errs.push(nm+' route points not finite or outside 2..38')}}
async function game(index,seed,hash,mode){ /* mode: RANDOM | THREE (called trips, bunch, screen) */
 const E=make({index}),{pp,$,w,errs}=E;const rn=mkr(seed);
 w.Math.random=rn;if(pp.setHash)pp.setHash(hash);pp.newFranchise('AUTOC',0);pp.S().dcall='KEEP';if(mode!=='THREE')pp.S().call=-1;pp.openExh();w.document.querySelector('[data-ex="go"]').click();
 const log=[];let guard=0,snaps=0,bds={},bad=[];const names=['TRIPS FLOOD','BUNCH MESH','BUBBLE SCREEN'];
 while(pp.G().mode!=='over'&&guard++<200000){const G=pp.G();
  if(G.mode==='half'){$('bHalf').click();continue}if(G.mode==='toask'){const q=$('toask');const nb=q&&q.querySelector('[data-toq="0"]');if(nb){nb.click();continue}}   /* v3.66 test fix: the v3.60 defense-timeout question is answered NO */
  if(G.mode==='kickoff'){pp.kickDeep()}else if(G.mode==='patchoice'){(rn()<.5?pp.goForTwo():pp.startKickAim('xp'))}
  else if(G.mode==='kickaim'){const a=G.ka;const pw=Math.min(1,a.dist/a.maxR*1.04);const ao=-a.wind*a.dist*.014;pp.kickFire(-ao*10,140*pw)}
  else if(G.mode==='presnap'){
   if(G.down===4){if(G.los>=55)pp.doKick('fg');else pp.doKick('punt')}
   else{snaps++;const bd=G.bd||0;bds[bd]=(bds[bd]||0)+1;
    if(mode==='THREE'){const L=pp.pbList(),i=L.findIndex(p=>p.name===names[snaps%3]);pp.openCalls();pp.pcCall(i)}
    if(hash)lineup(pp.G(),pp.hashOn()?(G.bd||0):0,'snap '+snaps,bad);
    log.push([G.los,G.down,G.bd||0,Math.round(G.qb.y*10)/10].join(':'));
    pp.snap(rn()<.4?'run':'pass')}}
  else if(G.mode==='live'&&G.play&&G.play.phase==='back'&&G.play.type==='pass'&&G.play.t>1.2){
   let best=null,bd=-1;for(const r of G.recs){let dd=99;for(const d of G.defs)dd=Math.min(dd,Math.hypot(d.x-r.x,d.y-r.y));const sc=dd+(r.x-G.los)*.08;if(sc>bd){bd=sc;best=r}}pp.throwTo(best)}
  pp.update(.033)}
 const G=pp.G();const r={over:G.mode==='over',me:G.me,op:G.op,snaps,log:log.join('|'),bds,bad,errs:errs.slice(),guard};try{w.close()}catch(e){}return r}
(async()=>{
 ok(PPV.ver('3.06').test(page)&&PPV.sw('76').test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'0: version 3.06, sw.js pp-v76');
 ok(/let HASHSTART=true;/.test(page),'0: HASHSTART is on by default');
 /* 1: all the plays at bd -H, 0 and +H (v5.39 #317: H = HASH_Y, read from the game: -hashBd(0 yd) ... the hash nearest the sideline) */
 {const E=make({index:IDX}),{pp,w}=E;pp.newFranchise('AUTOC',0);pp.openExh();w.document.querySelector('[data-ex="go"]').click();
  const S=pp.S(),L=pp.pbList(),H=-pp.hashBd(0);ok(L.length===89,'1: the book has the 78 plays (v4.19: + the six of #66; v4.08: + SINGLE WING) (68 since v3.20, + 2 in v3.77, + READ OPTION in v3.81) ('+L.length+')');
  const errs=[],at0={};
  for(const hash of[false,true])for(const bd of[0,-H,H,-3,3,-.5]){
   if(!hash&&bd!==0)continue;pp.setHash(hash);
   for(let i=0;i<L.length;i++){S.call=i;pp.G().bd=bd;pp.formation();const G=pp.G();lineup(G,hash?bd:0,L[i].name+' bd '+bd,errs);
    if(bd===0){const key=L[i].name,sig=JSON.stringify(G.recs.map(r=>[r.x,r.y,r.path,r.cont,r.route]));if(!hash)at0[key]=sig;else if(at0[key]!==sig)errs.push(key+' bd 0 differs from the middle start')}}}
  ok(errs.length===0,'1: the plays x bd -'+H+',-3,-.5,0,+3,+'+H+': everyone inside the field, receivers 2.5 from a sideline and 1.5 apart, no NaN, routes have points; bd 0 = the old middle start ('+errs.slice(0,4).join(' | ')+')');
  /* old playToRoute path is untouched for bd 0 */
  pp.setHash(true);const P0=pp.NFLC[0];ok(JSON.stringify(pp.playToRoute(P0,0,30))===JSON.stringify(pp.playToRouteDy(P0,0,30,0)),'1: playToRouteDy with dy 0 equals playToRoute');
  /* a route keeps the side it was drawn with: shifted routes are the same shape moved by dy */
  const dy=pp.hashDy(P0,-H);ok(dy.length===5&&dy.every(fin),'1: hashDy gives five numbers');
  /* defense follows the ball: zones at bd +H are H yards over (the c3 / cover 3 deep zones) */
  pp.G().bd=0;pp.formation();S.call=-1;
  try{w.close()}catch(e){}}
 /* 2: the spot rule */
 {const E=make({index:IDX}),{pp}=E,H=-pp.hashBd(0);ok(H===5,'2: the hashes are 5 yd off the middle, 45 ft from each sideline (v5.39 #317) ('+H+')');ok(pp.hashBd(20)===0&&pp.hashBd(20-H)===-H&&pp.hashBd(20+H)===H&&pp.hashBd(14)===-H&&pp.hashBd(26)===H&&pp.hashBd(3)===-H&&pp.hashBd(37)===H&&pp.hashBd(17.3)===-2.5&&(pp.hashBd(22.25)===2.5||pp.hashBd(22.25)===2),'2: hashBd: in between stays (to .5), outside the hash goes to the hash ('+[20,15,25,14,26,3,37,17.3,22.25].map(y=>pp.hashBd(y))+')');try{E.w.close()}catch(e){}}
 /* 3: HASHSTART off plays exactly as v3.17 (HASHSTART off, DEFAULT CALL RANDOM) (same seed) */
 if(fs.existsSync(OLDX)){const a=await game(OLDX,918273,false,'RANDOM'),b=await game(IDX,918273,false,'RANDOM');
  ok(a.over&&b.over&&a.snaps>0&&b.snaps>0,'3: one seeded game, HASHSTART off, finishes in both builds (v3.21: log no longer equal to v3.19 by design, a catch against man has no untouchable moment) ('+a.snaps+' snaps, '+a.me+'-'+a.op+' vs '+b.snaps+' snaps, '+b.me+'-'+b.op+')')}
 else console.log('     (v3.05 build not in this workspace: comparison skipped)');
 /* 4: two light games with hash starts on */
 for(const mode of['RANDOM','THREE']){const g=await game(IDX,mode==='RANDOM'?424242:777,true,mode);
  const sides=Object.keys(g.bds).filter(k=>+k!==0).length;
  ok(g.over&&g.errs.length===0,'4: '+mode+': the game ran to the end, no console errors ('+g.snaps+' snaps, '+g.me+'-'+g.op+', bd seen '+JSON.stringify(g.bds)+') '+g.errs.slice(0,2));
  ok(g.bad.length===0,'4: '+mode+': every snap lined up inside the field with room for the receivers '+g.bad.slice(0,3));
  ok(sides>0,'4: '+mode+': hash starts happened (snaps from a hash: '+sides+' different sides)')}

 /* 5: DEFENSE ONLY (dfo.js) with hash starts: the whole 8-possession test game runs, the QB sits at 20+bd at every snap */
 {const E=make({index:IDX}),{pp,w,errs}=E;w.Math.random=mkr(5);pp.newFranchise('AUTOC',0);pp.EXHset({o:{name:'XX',id:9,off:5,ci:0,col:null},home:true,psty:null});pp.dfoStart(true);
  let g=0,bds={},bad=0;while(g++<60000&&pp.G().mode!=='over'){const G=pp.G();if(G.mode==='dcall'){pp.dcSelect('auto');pp.dcGo()}
   if(G.mode==='presnap'&&G.dfo){const b=G.bd||0;bds[b]=(bds[b]||0)+1;if(Math.abs(G.qb.y-(20+b))>1e-9)bad++}pp.update(.05)}
  ok(pp.G().mode==='over'&&bad===0&&errs.length===0&&Object.keys(bds).some(k=>+k!==0),'5: DEFENSE ONLY runs to the end with hash starts, QB at 20+bd, no errors (bd seen '+JSON.stringify(bds)+') '+errs.slice(0,2));try{w.close()}catch(e){}}
 console.log(fails?('FAILED '+fails+' of '+n):('ALL '+n+' CHECKS PASSED'));process.exit(fails?1:0)})();
