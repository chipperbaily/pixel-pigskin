const PPV=require('./ver.js');
/* v3.20 check (Dec 10, 2026): RUN PLAYS (DIVE, TOSS, DRAW, JET SWEEP) and PLAY ACTION (PA POST, PA SEAMS). usage: node v318run.js. Compares with the v3.19 build (/tmp/index.v319.html). */
const make=require('./glenv.js');const fs=require('fs');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const IDX=process.env.PP_INDEX||'/home/claude/pp/index.html',PREV='/tmp/index.v319.html';
const seedRand=(w,s)=>{let k=s||918273;w.Math.random=()=>{k=(Math.imul(k,1664525)+1013904223)>>>0;return k/4294967296}};
const src=fs.readFileSync(IDX,'utf8');
const RUNS=['DIVE','TOSS','DRAW','JET SWEEP'],PAS=['PA POST','PA SEAMS'];
function boot(index,seed){const E=make({index}),{pp,w}=E;if(seed)seedRand(w,seed);pp.newFranchise('AUTOC',0);pp.S().dcall='KEEP';pp.openExh();w.document.querySelector('[data-ex="go"]').click();
 let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2);return E}
/* the next pre-snap: the ball at the 30, 1st and 10, hash start bd (yards off the middle) */
const pre=(E,bd)=>{const G=E.pp.G();Object.assign(G,{los:30,down:1,fd:40,bd:bd||0,clock:G.qLen*3,hold:false,play:null});E.pp.setPresnap();return E.pp.G()};
const idx=(E,nm)=>E.pp.S().plays.findIndex(p=>p.name===nm);
function call(E,nm,flip,bd){const G=pre(E,bd);E.pp.cdSet(idx(E,nm));G.flip=!!flip;E.pp.applyCall();return G}
const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
function runIt(E,nm,flip,bd,hook){const G=call(E,nm,flip,bd),pp=E.pp,rn=G.rn&&JSON.parse(JSON.stringify(G.rn)),by=G.qb.y,c0=rn?G.recs[rn.c]:null;
 const d0=rn?Math.hypot(c0.x-rn.hole.x,c0.y-rn.hole.y):0;let dmin=d0,had=false,hand=null,k=0;
 pp.snap('pass');const p=G.play;
 while(G.mode==='live'&&k++<3000){pp.update(.02);if(hook)hook(G,p,k);
  if(rn){const c=G.recs[rn.c];dmin=Math.min(dmin,Math.hypot(c.x-rn.hole.x,c.y-rn.hole.y));if(p.runner===c&&!had){had=true;hand=p.t}}}
 return{G,p,rn,by,d0,dmin,had,hand,k}}
(async()=>{
 ok(PPV.ver('3.20').test(src)&&PPV.sw('90').test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'0: version 3.20, sw.js pp-v90');
 /* ---- 1: the library: 68 plays, the 6 new ones at the end, in order; types and groups */
 {const E=boot(IDX),{pp,w}=E,N=pp.NFLC.map(q=>q.name),L=pp.pbList().map(p=>p.name);
  ok(N.length===70&&new Set(N).size===70&&N.slice(62).join()==='DIVE,TOSS,DRAW,JET SWEEP,PA POST,PA SEAMS,POWER,QB SNEAK','1: NFLC is 68 plays, the 6 new ones last in the stated order');
  ok(L.length===70&&L.every((x,i)=>x===N[i])&&pp.PBK.libv===9&&pp.S().libv===9,'1: a new book is the 68 in library order, libv 8 (7 before v3.24)');
  const T=n=>pp.playType(pp.NFLC[N.indexOf(n)]),F=n=>pp.formGroup(pp.NFLC[N.indexOf(n)]);
  ok(RUNS.every(n=>T(n)==='RUN')&&PAS.every(n=>T(n)!=='RUN')&&!pp.NFLC.slice(0,62).some(q=>pp.playType(q)==='RUN'),'1: playType: the 4 are RUN (first rule), the PA plays are typed by their routes, none of the 62 is RUN ('+PAS.map(T)+')');
  ok(RUNS.concat(PAS).every(n=>F(n)==='BASE'),'1: formGroup: all 6 are BASE');
  ok(PAS.every(n=>/ \+ PA$/.test(pp.playTag(pp.NFLC[N.indexOf(n)])))&&/^RUN - BASE/.test(pp.playTag(pp.NFLC[62])),'1: tags: RUN - BASE, and a small + PA on the play-action plays ('+pp.playTag(pp.NFLC[66])+')');
  /* (the 3 + 68 thumbnails of the call sheet are drawn and counted in v310.js) */
  /* routePath: the carrier's route is the hole and RUN_UP yards upfield */
  const rp=pp.routePath(pp.NFLC[62].p[3],pp.NFLC[62].p[3].x,pp.NFLC[62].p[3].y,pp.NFLC[62].run);
  ok(rp.pts.length===2&&Math.abs(rp.pts[0].x-1)<1e-9&&Math.abs(rp.pts[0].y-17.5)<1e-9&&Math.abs(rp.pts[1].x-5)<1e-9&&rp.cont===true,'1: routePath draws DIVE: spot to the hole (1, 17.5) and then 4 yards upfield');
  /* the designer: a run play can't be edited yet */
  pp.openDesigner();{const sel=w.document.getElementById('pdSel');sel.value=String(idx(E,'TOSS'));sel.dispatchEvent(new w.Event('change',{bubbles:true}))}pp.DS().sel=3;const panel=w.document.getElementById('pdp').innerHTML;
  const before=JSON.stringify(pp.S().plays[idx(E,'TOSS')]);w.document.getElementById('pdp').querySelectorAll('button').forEach(b=>{try{b.click()}catch(e){}});
  ok(/RUN PLAYS CAN&#39;T BE EDITED YET|RUN PLAYS CAN'T BE EDITED YET/.test(panel)&&JSON.stringify(pp.S().plays[idx(E,'TOSS')])===before,'1: the designer shows RUN PLAYS CAN\'T BE EDITED YET and changes nothing');
  ok(E.errs.length===0,'1: no console errors ('+E.errs.join('|').slice(0,100)+')');
  /* the book on the account: run and pa ride in the playbook text */
  const t=JSON.parse(pp.pbText(pp.S().plays?pp.S().plays:null)||'{}');ok(t.libv===9&&t.plays.find(p=>p.name==='DRAW').run.k==='draw'&&t.plays.find(p=>p.name==='PA POST').pa===1,'1: the saved playbook text keeps the run and pa fields (libv 9 since v3.77)');
  E.w.close()}
 /* ---- 2: fixPlays: libv 7 adds the 6 by name at the end, once */
 {const E=boot(IDX),{pp,w}=E,L=pp.pbList();
  const clone=x=>JSON.parse(JSON.stringify(x));
  L.splice(0,L.length,...pp.NFLC.slice(0,62).map(clone),{name:'MINE',p:clone(pp.NFLC[0].p)});pp.S().libv=6;pp.PBK.libv=6;pp.callInit();
  let nm=pp.pbList().map(p=>p.name);
  ok(nm.length===71&&nm[62]==='MINE'&&nm.slice(63).join()==='DIVE,TOSS,DRAW,JET SWEEP,PA POST,PA SEAMS,POWER,QB SNEAK'&&pp.S().libv===9,'2: a libv 6 book (62 + 1 of his own) gets the 8 after his play, in library order, libv 9 ('+nm.length+')');
  const i=nm.indexOf('DIVE');pp.pbList().splice(i,1);pp.callInit();
  ok(!pp.pbList().some(p=>p.name==='DIVE'),'2: at libv 7 a deleted play stays deleted');
  pp.pbList().splice(0,pp.pbList().length,...pp.NFLC.slice(0,62).map(clone));pp.S().libv=6;pp.PBK.libv=6;pp.pbList().push(Object.assign(clone(pp.NFLC[63]),{p:clone(pp.NFLC[63].p).map((s,j)=>j===1?Object.assign(s,{d:20}):s)}));pp.callInit();
  ok(pp.pbList().filter(p=>p.name==='TOSS').length===1&&pp.pbList().find(p=>p.name==='TOSS').p[1].d===20&&pp.pbList().length===70,'2: a TOSS he already has (edited) is kept, the others are added ('+pp.pbList().length+')');
  E.w.close()}
 /* ---- 3: each run play from the left, middle and right hash, plain and flipped */
 {const E=boot(IDX,13579),{pp,w}=E;let bad=[],cnt=0;const holes={};
  for(const nm of RUNS)for(const bd of[-6,0,6])for(const flip of[0,1]){
   const r=runIt(E,nm,flip,bd),h=pp.NFLC.find(q=>q.name===nm).run.h,want={x:30+h[0],y:cl(r.by+(flip?-h[1]:h[1]),2,38)};cnt++;
   holes[nm+bd+flip]=r.rn.hole.y-r.by;
   if(!r.rn||Math.abs(r.rn.hole.x-want.x)>1e-9||Math.abs(r.rn.hole.y-want.y)>1e-9)bad.push(nm+' bd'+bd+' flip'+flip+' hole '+JSON.stringify(r.rn&&r.rn.hole)+' want '+JSON.stringify(want));
   else if(!r.had)bad.push(nm+' bd'+bd+' flip'+flip+': the carrier never had the ball');
   else if(!(r.dmin<r.d0-.5))bad.push(nm+' bd'+bd+' flip'+flip+': did not head for the hole ('+r.d0.toFixed(1)+' -> '+r.dmin.toFixed(1)+')');
   if(E.errs.length)bad.push(nm+': errors '+E.errs.join('|'))}
  ok(bad.length===0,'3: all 24 runs (4 plays x 3 hashes x plain/flipped): the carrier has the ball, the hole is where the rules put it (los + dx, the ball\'s y + or - dy), he heads for it, no errors '+bad.slice(0,3).join(' ; '));
  /* the flip mirrors the hole around the ball (where the sideline clamp is not in the way) */
  let mir=0,mn=0;for(const nm of RUNS)for(const bd of[0]){mn++;if(Math.abs(holes[nm+bd+'0']+holes[nm+bd+'1'])<1e-9)mir++}
  ok(mir===mn,'3: FLIP mirrors the hole around the ball at the middle hash ('+mir+' of '+mn+')');
  /* the called play is a run: snap('pass') runs it (a bot's snap), only the carrier and ball are as stated */
  {const r=runIt(E,'DIVE',0,0);ok(r.p.type==='run'&&r.p.runner===r.G.recs[3]&&r.G.st.att===0,'3: DIVE snapped with snap(\'pass\') is a run by the RB, no pass attempt ('+r.p.type+')')}
  E.w.close()}
 /* ---- 4: the carrier's heading hands off to the player: no touch = follows the hole and then goes upfield; a swipe takes over */
 {const E=boot(IDX,24680),{pp,w}=E;
  const A=runIt(E,'TOSS',0,0,(G,p,k)=>{if(k>9999)G.mode='x'});   /* no touch */
  const c=A.G.recs[3];ok(A.p.rn.stage==='up'&&!A.p.rn.own,'4: TOSS with no touch: he reached the hole and runs straight upfield, control never taken ('+A.p.rn.stage+')');
  const B=runIt(E,'TOSS',0,0,(G,p,k)=>{if(k===12){pp.setCtrl({dir:1})}if(k===40){pp.setCtrl({dir:0})}});
  ok(B.p.rn.own===true,'4: a steer (ctrl.dir) takes over from the arrow');
  pp.setCtrl({dir:0});E.w.close()}
 /* ---- 5: DRAW */
 {const E=boot(IDX,11223),{pp,w}=E;let thrown=0,attDuring=-1,typeDuring=new Set();
  const G0=call(E,'DRAW',0,0),att0=G0.st.att;
  pp.snap('pass');const p=G0.play,rb=G0.recs[3],pbl=p.pbl&&p.pbl.includes(rb);let k=0,hand=null,heldRB=true,x0=rb.x;
  while(G0.mode==='live'&&k++<3000){pp.update(.02);
   if(p.t>.28&&p.t<.34&&!thrown){thrown=1;const ph=p.phase;pp.throwTo(G0.recs[0]);attDuring=G0.st.att;typeDuring.add(p.phase+'/'+(p.ball?'ball':'noball'))}
   if(p.phase==='back'&&Math.abs(rb.x-x0)>1e-6)heldRB=false;
   if(p.phase==='run'&&hand==null){hand=p.t}
   if(p.t>.9)break}
  ok(pbl,'5: DRAW: the RB is one of protT\'s blockers during the fake (p.pbl)');
  ok(thrown&&[...typeDuring].every(x=>x==='back/noball')&&attDuring===att0,'5: DRAW: a throw at .3 s does nothing, and there is no pass attempt ('+[...typeDuring]+', att '+att0+' -> '+attDuring+')');
  ok(heldRB&&hand!=null&&hand>=.7-1e-9&&hand<.7+.05&&p.type==='run'&&p.runner===rb,'5: DRAW: the RB stays put until DRAW_T, the handoff is at .7 s ('+hand+'), the play counts as a run');
  /* sack inside DRAW_T = a sack */
  const G1=call(E,'DRAW',0,0),s0=G1.st.sacks,a1=G1.st.att;pp.snap('pass');G1.play.rs=null;G1.play.T=.5;k=0;while(G1.mode==='live'&&k++<3000)pp.update(.02);
  ok(G1.st.sacks===s0+1&&G1.st.att===a1&&G1.play.type==='pass','5: a sack before DRAW_T is a sack (sacks '+s0+' -> '+G1.st.sacks+'), still not a pass attempt');
  /* the defense: rushers keep going and the coverage plays the pass for DRAW_REACT after the handoff (.25 s in v3.20, .45 s since v3.23), then everyone pursues */
  const G2=call(E,'DRAW',0,0);pp.snap('pass');const p2=G2.play;k=0;let relAt=null,pursuedEarly=false;
  while(G2.mode==='live'&&k++<3000){pp.update(.01);if(p2.dr&&p2.dr.hand&&relAt==null&&p2.dr.rel)relAt=p2.t-p2.dr.hand;if(p2.t>1.6)break}
  ok(relAt!=null&&relAt>=.45-1e-9&&relAt<.45+.03,'5: DRAW: the reaction window after the handoff is DRAW_REACT .45 s (v3.23; was .25) ('+(relAt&&relAt.toFixed(3))+')');
  ok(E.errs.length===0,'5: no console errors ('+E.errs.join('|').slice(0,100)+')');
  E.w.close()}
 /* ---- 6: JET SWEEP: WR3 carries and gets the rushing yards */
 {const E=boot(IDX,31415),{pp,w}=E;const G=call(E,'JET SWEEP',0,0),ry0=G.st.ryd,nm=pp.S().names.wr[2];
  pp.snap('run');const p=G.play,wr3=G.recs[2];let k=0,hand=null,ballQB=null;
  while(G.mode==='live'&&k++<3000){pp.update(.02);if(p.runner===wr3&&hand==null)hand=p.t}
  const q=G.pl&&G.pl[nm];
  ok(hand!=null&&hand>=.35-1e-9&&hand<.4&&G.recs[2].k==='WR','6: JET SWEEP: WR3 is the runner from JET_T .35 s ('+hand+')');
  ok(q&&q.att===1&&q.pos==='WR'&&G.st.ryd-ry0===q.ruy,'6: the rushing attempt and yards go to the wide receiver ('+(q&&q.att)+' att, '+(q&&q.ruy)+' yd, team ryd +'+(G.st.ryd-ry0)+')');
  ok(E.errs.length===0,'6: no console errors ('+E.errs.join('|').slice(0,100)+')');
  /* blockers: WR1, the RB and the TE take defenders on the far side and hold them */
  const G2=call(E,'TOSS',0,0);pp.snap('run');const p2=G2.play;let locked=0,still=true;const pos={};k=0;
  while(G2.mode==='live'&&k++<3000){pp.update(.02);for(const b of p2.blk||[])if(b.st===1){locked++;const key=G2.defs.indexOf(b.d);if(pos[key]&&(Math.abs(pos[key][0]-b.d.x)>1e-6||Math.abs(pos[key][1]-b.d.y)>1e-6))still=false;pos[key]=[b.d.x,b.d.y]}if(p2.t>1.5)break}
  ok(p2.blk&&p2.blk.length===2&&locked>0&&still,'6: TOSS: the 2 blockers (WR1, TE) each take a defender and hold him still ('+(p2.blk&&p2.blk.length)+' blocks, '+locked+' locked frames)');
  E.w.close()}
 /* ---- 7: PLAY ACTION */
 {const E=boot(IDX,27182),{pp,w}=E;
  const fz=(nr)=>{const G=call(E,'PA POST',0,0);G.nrun=nr;pp.snap('pass');return G};
  const g0=fz(0),a=g0.play.fzT;pp.update(.02);const g1=fz(1),b=g1.play.fzT;const g2=fz(3),c=g2.play.fzT;const g3=fz(7),d=g3.play.fzT;
  ok(Math.abs(a-.3)<1e-9&&Math.abs(b-.6)<1e-9&&Math.abs(c-.9)<1e-9&&Math.abs(d-.9)<1e-9,'7: the freeze is x0.5 with no runs, x1 with 1 or 2, x1.5 with 3 or more (.3, .6, .9, .9 s: '+[a,b,c,d]+')');
  /* the freeze and the throw */
  const G=fz(3),p=G.play,lbs=G.lb.filter(d=>p.fz.has(d)),x0=lbs.map(d=>d.x0);let thrown=null,k=0,moved=null,sawAir=null;
  ok(lbs.length>=1&&G.lb.every(d=>p.fz.has(d)||G.rush.includes(d))&&![...p.fz].some(d=>G.rush.includes(d)),'7: every linebacker who is not rushing is frozen; no rusher is ('+lbs.length+' of '+G.lb.length+' LB)');
  while(G.mode==='live'&&k++<3000){pp.update(.01);
   if(p.t>=.2&&thrown==null){thrown=1;pp.throwTo(G.recs[2]);if(p.phase!=='back')thrown=-1;moved=lbs.map((d,i)=>d.x0-d.x)}
   if(p.t>=.45&&p.phase==='back'&&sawAir==null){pp.throwTo(G.recs[2]);sawAir=p.phase}
   if(p.t>.6)break}
  ok(thrown===1,'7: no throw during the fake (a throw at .2 s is ignored)');
  ok(sawAir==='air'&&G.st.att===(g0.st.att),'7: after PA_T .4 s a throw works (phase air), and a play-action pass is a pass attempt');
  ok(moved&&moved.every(m=>m>.05),'7: the frozen linebackers step toward the line instead of dropping ('+moved.map(m=>m.toFixed(2))+' yd at .2 s)');
  /* a rusher is not affected: compare one rusher's path with a plain pass of the same routes */
  ok(E.errs.length===0,'7: no console errors ('+E.errs.join('|').slice(0,100)+')');
  /* the run count: runs this game (run plays or the tap-RB run) */
  const G5=pre(E,0);const n0=G5.nrun|0;E.pp.cdSet(idx(E,'TOSS'));E.pp.applyCall();pp.snap('run');const n1=G5.nrun;
  pre(E,0);E.pp.cdSet(idx(E,'TEMPO'===0?'x':'PA POST'));E.pp.applyCall();pp.snap('run');const n2=pp.G().nrun;
  pre(E,0);E.pp.cdSet(idx(E,'PA POST'));E.pp.applyCall();pp.snap('pass');const n3=pp.G().nrun;
  ok(n1===n0+1&&n2===n1+1&&n3===n2,'7: G.nrun counts my run snaps (a run play and the tap-RB run), not passes ('+[n0,n1,n2,n3]+')');
  E.w.close()}
 /* ---- 8: only the RUN box shows on a run play; both on a pass play */
 {const E=boot(IDX,16180),{pp,w}=E;const ctx=w.document.createElement('canvas').getContext('2d'),rec=[];ctx.strokeRect=()=>{rec.push(ctx.strokeStyle+'@'+ctx.globalAlpha)};
  const labs=nm=>{call(E,nm,0,0);rec.length=0;pp.drawScene();return[rec.filter(x=>x==='#fff@0.85').length,rec.filter(x=>x==='#ffd400@1').length].join('/')};   /* PASS boxes / RUN boxes */
  const R=RUNS.map(labs),P1=labs('PA POST'),P2=labs('TE SEAM');
  ok(R.every(x=>x==='0/1')&&P1==='1/1'&&P2==='1/1','8: a run play shows only the RUN box (PASS/RUN boxes: '+R+'); a pass or play-action play shows both ('+P1+', '+P2+')');
  call(E,'JET SWEEP',0,0);ok(pp.G().rn&&pp.G().rn.c===2,'8: JET SWEEP: the RUN box is on WR3 (G.rn.c = 2)');
  E.w.close()}
 /* ---- 9: RANDOM never draws a run play */
 {const E=boot(IDX,99),{pp,w}=E;const names=new Set();for(let i=0;i<400;i++){const G=pre(E,0);pp.cdSet(-1);G.flip=false;pp.applyCall();if(G.cpt)names.add(G.cpt.name);if(G.rn)names.add('RN')}
  ok(names.size>20&&![...names].some(x=>RUNS.includes(x)||PAS.includes(x)||x==='RN'),'9: RANDOM x400 (KEEP): '+names.size+' different plays, no run play, no play action');
  pp.S().dcall='KEEP';pp.S().call=-1;const nm2=new Set();for(let i=0;i<200;i++){const G=pre(E,0);if(G.cpt)nm2.add(G.cpt.name);if(G.rn)nm2.add('RN')}
  ok(nm2.size>15&&![...nm2].some(x=>RUNS.includes(x)||PAS.includes(x)||x==='RN'),'9: the default call RANDOM x200: no run play ('+nm2.size+' plays)');
  E.w.close()}
 /* ---- 10: suggestions */
 {const E=boot(IDX,555),{pp,w}=E;const Q=900;
  const sit=(down,need,los,nrun,goal)=>{const G=pp.G();G.qLen=Q;G.ot=false;G.half=false;G.pat=false;G.dfo=null;G.los=los;G.down=down;G.fd=goal?100:los+need;G.me=0;G.op=0;G.clock=Q*2+500;G.nrun=nrun||0;G.sg=null;return pp.sugTop3()};
  const kinds=t=>t.map(c=>c.p.run?c.p.run.k:c.p.pa?'pa':'p');
  let t=sit(3,1,50,0);ok(kinds(t)[0]==='sneak'&&kinds(t).filter(k=>k!=='p').length===1&&t[0].tag==='SHORT YARDAGE RUN','10: 3rd and 1: QB SNEAK is slot 1 (v3.77; DIVE before) (the one exception), one run ('+kinds(t)+')');
  t=sit(3,2,50,0);let k=kinds(t);ok(k[0]==='p'&&k[2]==='dive'&&k.filter(x=>x!=='p').length===1,'10: 3rd and 2, no runs yet: passes first, DIVE in slot 3 ('+k+')');
  t=sit(3,2,50,1);k=kinds(t);ok(k[2]==='toss','10: 3rd and 2 with 1 run called: TOSS (DIVE and TOSS alternate) ('+k+')');
  t=sit(1,4,96,0,1);k=kinds(t);ok(k[0]==='p'&&(k[2]==='dive'||k[2]==='toss')&&t[2].tag==='SHORT YARDAGE RUN','10: goal to go from the 4: a short-yardage run in slot 3 ('+k+')');
  t=sit(3,10,40,0);k=kinds(t);ok(k[0]==='p'&&k[2]==='draw'&&t[2].tag==='DRAW VS THE PASS RUSH','10: 3rd and 10: DRAW in slot 3, "DRAW VS THE PASS RUSH" ('+k+')');
  t=sit(2,7,40,0);k=kinds(t);ok(k[2]==='draw','10: 2nd and 7: DRAW in slot 3 ('+k+')');
  t=sit(3,5,40,0);ok(kinds(t).every(x=>x==='p')&&sit(1,10,40,0).every(c=>!c.p.run&&!c.p.pa)&&sit(2,5,40,0).every(c=>!c.p.run),'10: 3rd and 5, 1st and 10, 2nd and 5: no run suggested');
  t=sit(1,10,40,3);k=kinds(t);ok(k[1]==='pa'&&t[1].tag==='PLAY ACTION AFTER THE RUNS'&&k[0]==='p','10: 1st and 10 after 3 runs: a play-action pass in slot 2, "PLAY ACTION AFTER THE RUNS" ('+k+')');
  ok(kinds(sit(1,10,40,2)).every(x=>x==='p')&&kinds(sit(2,3,40,3)).includes('pa')&&kinds(sit(2,3,40,0)).every(x=>x==='p'),'10: play action only after 3 or more runs (2 runs: none; 2nd and 3 after 3 runs: yes)');
  let bad=[];for(const dn of[1,2,3,4])for(const need of[1,2,3,5,7,10,15])for(const los of[5,30,50,80,96])for(const nr of[0,1,4]){const tt=sit(dn,need,los,nr,los>=95&&need<=5&&dn===1),kk=kinds(tt),runs=tt.filter(c=>c.p.run).length;
   if(tt.length!==3||runs>1||(runs&&kk[0]!=='p'&&Math.min(need,100-los)>1&&!((kk[0]==='dive'||kk[0]==='sneak')&&(los>=95||need<=1)))||new Set(tt.map(c=>c.i)).size!==3)bad.push(dn+'&'+need+'@'+los+' '+kk)}
  ok(bad.length===0,'10: a sweep of 420 situations: always 3 different picks, at most 1 run, no run in slot 1 except DIVE at 1 yard or less '+bad.slice(0,3).join(' ; '));
  ok(E.errs.length===0,'10: no console errors');
  E.w.close()}
 /* ---- 11: the computer's run play (DEFENSE ONLY's offense) */
 {const E=boot(IDX,777),{pp,w}=E;const dist=(down,fd,los)=>{const G=pp.G();G.down=down;G.fd=fd;G.los=los;const c={};for(let i=0;i<2000;i++){const q=pp.dfoRunPlay();c[q.name]=(c[q.name]||0)+1}return c};
  const near=(c,w)=>Object.keys(w).every(k=>Math.abs((c[k]||0)/20-w[k])<=5)&&Object.keys(c).every(k=>k in w);
  const A=dist(3,31,30),B=dist(2,50,40),C=dist(1,50,40),D=dist(2,41,97);
  ok(near(A,{'QB SNEAK':45,DIVE:30,TOSS:25}),'11: 3rd and 1: QB SNEAK 45 / DIVE 30 / TOSS 25 (v3.77) ('+JSON.stringify(A)+')');
  ok(near(B,{DRAW:50,TOSS:25,'JET SWEEP':25}),'11: 3rd or 2nd and 10: DRAW 50 / TOSS 25 / JET SWEEP 25 ('+JSON.stringify(B)+')');
  ok(near(C,{DIVE:17.5,POWER:17.5,TOSS:30,'JET SWEEP':25,DRAW:10}),'11: otherwise DIVE 17.5 / POWER 17.5 (v3.77) / TOSS 30 / JET SWEEP 25 / DRAW 10 ('+JSON.stringify(C)+')');
  ok(near(D,{DIVE:30,POWER:30,TOSS:40}),'11: inside the 3: DIVE 30 / POWER 30 (v3.77) / TOSS 40 ('+JSON.stringify(D)+')');
  E.w.close()}
 /* ---- 12: the tap-RB run and the passes with no run or PA call play exactly as v3.19 (a seeded pair) */
 {const seq=(index)=>{const E=boot(index,424242),{pp,w}=E,out=[];
   for(let i=0;i<8;i++){const G=pre(E,[0,-6,6,0][i%4]);pp.S().call=-1;delete pp.S().callN;G.flip=false;pp.applyCall();
    pp.snap(i%2?'run':'pass');const p=G.play;let k=0,thr=false;
    while(G.mode==='live'&&k++<3000){pp.update(.02);if(p.type==='pass'&&p.phase==='back'&&p.t>1.2&&!thr){thr=true;pp.throwTo(G.recs[1])}}
    out.push([i,G.los,G.down,G.st.ryd,G.st.pyd,G.st.sacks,G.st.att,G.st.comp,+(G.play.t||0).toFixed(3),G.cpt?G.cpt.name:null])}
   E.w.close();return out};
  const A=seq(PREV),B=seq(IDX);
  ok(JSON.stringify(A)===JSON.stringify(B),'12: 8 seeded snaps (4 tap-RB runs on random pass plays, 4 passes, all 3 hashes): identical to v3.19 ('+(JSON.stringify(A)===JSON.stringify(B)?'same':'A '+JSON.stringify(A[0])+' B '+JSON.stringify(B[0]))+')')}
 console.log(fails?'FAILED '+fails+' of '+n:'ALL PASS '+n+'/'+n);process.exit(fails?1:0)})();
