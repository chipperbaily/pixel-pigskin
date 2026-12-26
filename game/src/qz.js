/* v5.82 (#523, Gameplay) READ THE COVERAGE: a quiz in the TRAINING ROOM (the screen is Build's). Each round shows a defense lined up before the snap, from the
   game's own schemes (DEFD); 1) NAME IT: three or four big answers; 2) PICK THE THROW: tap the receiver who should be open, then the play runs so you see why.
   One line says why it was right or wrong, in the casual words. A streak count; no rating, no sign-in. PIXEL (the TRAINING ROOM is PIXEL today).
   THE RIGHT THROW IS MEASURED, not guessed: on PIXEL at level 5, each round's play against its defense, every receiver thrown to at 1.6 s, 250 snaps each on
   two separate seed sets (Gameplay's lab, Dec 26 2026, v5.82 + pack 40). A round keeps a throw only where both sets name the same receiver, by 1.5 yd a throw or
   more in each, and he gains 8 or more. Only 10 of 68 play-and-defense pairs pass: in PIXEL the open man at 1.6 s seldom changes with the coverage.
   The plays: FLOOD, CURL COMEBACK, STICK NOD and SPLIT SLANTS (SMASH's and MESH's open man is the same against every coverage, so they teach nothing here).
   STEPS: 1 = COVER 1 MAN, COVER 2, COVER 3, 0 BLITZ, COVER 1 BLITZ (answers MAN, COVER 2, COVER 3, BLITZ); 2 = also COVER 4, TAMPA 2, COVER 2 MAN, COVER 6;
   3 = also the looks that hide what they are: FIRE ZONE, SAFETY BLITZ, 4-3 UNDER, DIME DROP 8, COVER 3 SKY, MINT FRONT COVER 6, 2-MAN RAT, COVER 4 SOLO.
   A round with no measured throw (some defenses have none) is NAME IT only (throw: null).
   Follows #527: one name for the game, QZ; everything else stays inside.
   FOR BUILD:  QZ.round(step, i)   round i of a step (wraps), or QZ.next(step) for a fresh one (no repeat of the last 3):
                 {step, def: {id, name}, name: {choices: [labels], answer: label}, throw: null | {play, slot (0 WR1, 1 WR2, 2 WR3, 3 RB, 4 TE), route, gain, next}}
               Line up: start the TRAINING ROOM's play with def.id forced (pickDef) and throw.play called; draw before the snap as the game does.
               QZ.nameIt(round, label) -> {right, why};   QZ.pickThrow(round, slot) -> {right, why}; then run the play (throw to the slot tapped) to show it.
               QZ.streak(n) keeps the phone's best streak and returns it; QZ.streak() reads it. */
const QZ=(()=>{
 const KEY='pixelPigskin.quiz';
 /* [defense id, play, open slot, yd a throw to him, yd to the next best] */
  const TH=[["b1","STICK NOD",1,10.9,9.2],["c4solo","CURL COMEBACK",0,11.7,8.6],["c4solo","FLOOD",0,10.9,8.8],["c4solo","SPLIT SLANTS",0,11.3,9.1],["drop8","CURL COMEBACK",0,11.3,9.0],["fz","SPLIT SLANTS",0,11.3,8.0],["mint6","CURL COMEBACK",0,11.2,8.7],["mint6","FLOOD",0,11.0,8.6],["mint6","STICK NOD",0,13.7,9.0],["sky","CURL COMEBACK",0,10.6,8.6]];
 const STEP=[null,['c1','c2','c3','c0','b1'],['c1','c2','c3','c0','b1','c4','t2','c2m','c6'],['c1','c2','c3','c0','b1','c4','t2','c2m','c6','fz','sb','under','drop8','sky','mint6','2mrat','c4solo']];
 const SLOT=['WR1','WR2','WR3','RB','TE'];
 const WHY={
  'MAN':'Every receiver has a man on him and one safety sits deep. Beat your man: a route that breaks away from him.',
  '2-MAN':'Man coverage under two deep safeties. The deep ball is covered, so win underneath where a man breaks away.',
  'COVER 2':'Two safeties split the deep field. The holes are outside, behind the corners and in front of the safeties.',
  'COVER 3':'Three deep, four under. The flats and the spots between the underneath men are open.',
  'COVER 4':'Four men deep take the long ball away. Throw short, in front of them.',
  'COVER 6':'Cover 4 on one side, Cover 2 on the other. The Cover 2 side has the open spot outside.',
  'BLITZ':'More rushers than blockers, so someone is left alone. Throw quick to him.'};
 const ROUTE={post:'post',go:'go route',in:'in route',dig:'dig',out:'out route',flat:'flat',curl:'curl',corner:'corner',slant:'slant',hitch:'hitch',comeback:'comeback',seam:'seam',wheel:'wheel',drag:'drag',cross:'crosser',stick:'stick',block:'block',swing:'swing'};
 function dOf(id){try{return DEFD.find(d=>d.id===id)||null}catch(e){return null}}
 /* the coverage's family, from the scheme itself: 5+ rushers = BLITZ; man under one safety = MAN, under two = 2-MAN; zones by deep men */
 /* the coverage's family, from the scheme's own fields: fam P (pressure) = BLITZ; fam M (man) = MAN under one safety, 2-MAN under two; a zone by what it is
    built like (like / its own id: c3 COVER 3, c4 COVER 4, c6 COVER 6, c2 and t2 COVER 2), else by its deep men (one = COVER 3, two = COVER 2) */
 function fam(d){if(!d)return null;const all=d.p||[...(d.lb||[]),...(d.db||[])],rush=all.filter(x=>!x.as).length;
  const f=d.fam||(rush>=5?'P':(d.db||[]).some(x=>x.as&&(x.as.m!=null||x.as.mn))?'M':'Z');
  if(f==='P')return'BLITZ';if(f==='M')return d.hi>=2?'2-MAN':'MAN';const b=d.like||d.id;
  return b==='c3'?'COVER 3':b==='c4'?'COVER 4':b==='c6'?'COVER 6':b==='c2'||b==='t2'?'COVER 2':d.hi<=1?'COVER 3':'COVER 2'}
 function labels(step){return[...new Set(STEP[step].map(id=>fam(dOf(id))).filter(Boolean))]}
 function playOf(name){try{return(S&&S.plays||[]).find(p=>p.name===name)||(typeof NFLC!=='undefined'?NFLC.find(p=>p.name===name):null)||null}catch(e){return null}}
 function routeOf(play,slot){const p=playOf(play),t=p&&p.p&&p.p[slot]?String(p.p[slot].t||''):'';return ROUTE[t]||t||'route'}
 function rng(seed){let a=seed>>>0||1;return()=>{a=(a*1664525+1013904223)>>>0;return a/4294967296}}
 function round(step,i){step=Math.max(1,Math.min(3,step|0||1));const ids=STEP[step],L=labels(step);
  /* each defense once with each of its measured throws, then the ones with none (NAME IT only) */
  const list=[];for(const id of ids){const t=TH.filter(r=>r[0]===id);if(t.length)t.forEach(r=>list.push([id,r]));else list.push([id,null])}
  const k=((i|0)%list.length+list.length)%list.length,[id,r]=list[k],d=dOf(id),ans=fam(d),R=rng(step*7919+k*104729);
  const others=L.filter(x=>x!==ans).sort(()=>R()-.5).slice(0,step===1?3:3),ch=[ans,...others].sort(()=>R()-.5);
  return{step,i:k,of:list.length,def:{id,name:d?d.name:id},name:{choices:ch,answer:ans},
   throw:r?{play:r[1],slot:r[2],route:routeOf(r[1],r[2]),gain:r[3],next:r[4]}:null}}
 const last=[];function next(step){const n=round(step,0).of;let i=0,t=0;do{i=Math.floor(Math.random()*n);t++}while(last.includes(step+':'+i)&&t<20);last.push(step+':'+i);if(last.length>3)last.shift();return round(step,i)}
 function nameIt(r,label){const right=label===r.name.answer,w=WHY[r.name.answer]||'';
  return{right,why:(right?'Right: '+r.name.answer+'. ':'It was '+r.name.answer+' ('+r.def.name+'). ')+w}}
 function pickThrow(r,slot){const t=r.throw;if(!t)return{right:false,why:''};const right=(slot|0)===t.slot,who=SLOT[t.slot]+"'s "+t.route;
  return{right,why:(right?'Right: '+who+'. ':'The open man was '+who+'. ')+'Against '+r.def.name+' he gains about '+Math.round(t.gain)+' yd a throw; the next best about '+Math.round(t.next)+'.'}}
 function streak(n){let b=0;try{b=+lsGet(KEY)||0}catch(e){}if(n!=null&&n>b){b=n|0;try{lsSet(KEY,String(b))}catch(e){}}return b}
 return{round,next,nameIt,pickThrow,streak,labels,fam:id=>fam(dOf(id)),SLOT}})();
