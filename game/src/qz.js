/* v5.82 (#523, Gameplay) READ THE COVERAGE: a quiz in the TRAINING ROOM (the screen is Build's). Each round shows a defense lined up before the snap, from the
   game's own schemes (DEFD); 1) NAME IT: three or four big answers; 2) PICK THE THROW: tap the receiver who should be open, then the play runs so you see why.
   One line says why it was right or wrong, in the casual words. A streak count; no rating, no sign-in. PIXEL, and STADIUM with its own list (THS, #589).
   THE RIGHT THROW IS MEASURED, not guessed (v5.89, #523: a new list; the first one came from four plays, left interceptions out, and had WR1 right in 9 of 10):
   63 pass plays on PIXEL at level 5 against the 17 defenses, every receiver thrown to at 1.6 s. A round keeps a throw only where two separate seed sets (200
   throws a receiver each) name the same man, by 1.5 yd a throw or more in each with an interception counted as -45, he is picked at most 8% of the time, and he
   gains the most yards too. 63 of 1071 play-and-defense pairs pass; these 26 give each defense one or two and spread the right man over WR1, WR2, WR3 and RB.
   A play that is not in the player's book is left out (inBook), so the round never asks about a play that can't line up.
   STEPS: 1 = COVER 1 MAN, COVER 2, COVER 3, 0 BLITZ, COVER 1 BLITZ (answers MAN, COVER 2, COVER 3, BLITZ); 2 = also COVER 4, TAMPA 2, COVER 2 MAN, COVER 6;
   3 = also the looks that hide what they are: FIRE ZONE, SAFETY BLITZ, 4-3 UNDER, DIME DROP 8, COVER 3 SKY, MINT FRONT COVER 6, 2-MAN RAT, COVER 4 SOLO.
   A round with no measured throw (some defenses have none) is NAME IT only (throw: null).
   Follows #527: one name for the game, QZ; everything else stays inside.
   FOR BUILD:  QZ.round(step, i, eng)   round i of a step (wraps), or QZ.next(step, eng) for a fresh one (no repeat of the last 3); eng 'new' = STADIUM's throws, else PIXEL's:
                 {step, def: {id, name}, name: {choices: [labels], answer: label}, throw: null | {play, slot (0 WR1, 1 WR2, 2 WR3, 3 RB, 4 TE), route, gain, next}}
               Line up: start the TRAINING ROOM's play with def.id forced (pickDef) and throw.play called; draw before the snap as the game does.
               QZ.nameIt(round, label) -> {right, as (the name to show), why};   QZ.pickThrow(round, slot) -> {right, why}; then run the play (throw to the slot tapped) to show it.
               QZ.streak(n) keeps the phone's best streak and returns it; QZ.streak() reads it. */
const QZ=(()=>{
 const KEY='pixelPigskin.quiz';
 /* [defense id, play, open slot, yd a throw to him, yd to the next best] (an interception = 0 yd here) */
  /* #839, #834 (Dec 30): the old list was right in 14 of 26, the plays had changed under it. New: all 658 pairs of a pass that is on PIXEL and a defense that is asked here, 40 throws a receiver at 1.6 s, level 5; the best 151 again with 250, the best 45 again with 400, fresh throws each time. #893 (Dec 30): measured again on the new levels, the same way (40, 300, 500 throws a receiver). #904 (Dec 31): once more, the same way, after everybody goes to a ball in the air; the right man gains 5 yd more than the next, a pick counted as -45. #984 (Jan 1): new again, for the new brain and the nine calls it asks: 414 pairs with 20 throws a receiver, the best 99 with 150, the best 45 with 400, the same right man each time. A LIST: measure it again when coverage or the catch changes (tests/v582qz.js says so) */
  const TH=[["c1","TRIPS Y-CROSS",4,8.6,6.8],["c1","RUB SLANT",1,7.6,6.1],["c2","TIGHT CROSSERS",0,17.6,8.1],["c2","WIDE SWING",0,15.5,6.3],["c3","MAX POST DIG",2,10.1,4.0],["c3","BACK ANGLE",4,7.5,4.6],["c0","STACK SPLIT",4,11.6,8.3],["c0","DOUBLE POST",2,9.4,6.9],["b1","MAX POST DIG",2,8.6,7.1],["b1","TRIPS WHEEL",4,8.4,6.6],["c4","DOUBLE POST",3,6.2,4.0],["c4","SPRINT OUT",2,6.4,5.3],["c2m","DBL WING MESH",0,11.1,5.6],["c2m","TE SHALLOW",1,12.1,5.9],["fz","ROLL SMASH",2,12.6,6.5],["fz","STACK SPLIT",4,11.5,5.6],["fz","WIDE SWING",3,8.2,5.9],["drop8","ROLL SMASH",2,10.4,4.6]];
 /* the same for GRIDIRON, on SIM (#891, Dec 31, TEST 37, whose coverage closed the holes of #908): all 1,207 pairs of play and defense, 12 line-ups each, the best 170 again with 40, the best 85 twice with 90. Level 5, thrown at 2.1 s (at 1.6 s a deep man
    isn't open yet), an interception = -45, a sack = -7. These 24 held up both times, and on pack 79 (Dec 31) all but TRIPS WHEEL against UNDER, where WR1 is the better throw now: CORNER POST in its place, right on both packs. The two lists share few plays: the engines' right man is not the same. A LIST: test tests/v594qzs.js; run it again after a pack that changes coverage. */
  const THS=[["c1","TRIPS STICK",0,17.0,4.3],["c1","EMPTY TOSSER",2,18.6,4.7],["c2","SWITCH",1,20.2,9.4],["c2","SPLIT SEAMS",1,16.3,11.0],["c3","WHEEL",3,17.5,6.0],["c3","Y-OVER",4,15.5,10.7],["c0","TIGHT L QUICKS",2,19.3,9.8],["b1","WING FLAT",1,19.0,9.5],["b1","STACKS VERTS",4,10.3,6.4],["c4","BACK ANGLE",3,20.4,7.4],["c4","DOUBLE CROSS",4,19.2,8.3],["t2","MAX POST DIG",1,12.3,6.9],["t2","SPLIT FLARE",4,10.4,5.5],["c2m","TIGHT RUBS",2,13.8,4.7],["c6","STACK SPLIT",1,18.2,11.2],["fz","COMEBACKS",0,11.4,3.5],["fz","DEEP CROSS",0,11.2,4.4],["sb","TRIPS FLOOD",1,10.2,8.0],["under","CORNER POST",4,9.8,5.6],["drop8","SWITCH",1,17.6,10.4],["sky","WHEEL",3,21.5,7.3],["mint6","TRIPS Y-CROSS",4,17.2,6.7],["2mrat","SPREAD MILLS",2,12.6,6.3],["c4solo","SPLIT SEAMS",0,21.1,7.0]];
 const STEP=[null,['c1','c2','c3','c0','b1'],['c1','c2','c3','c0','b1','c4','t2','c2m','c6'],['c1','c2','c3','c0','b1','c4','t2','c2m','c6','fz','sb','under','drop8','sky','mint6','2mrat','c4solo']];
 /* #984: on PIXEL the computer plays seven defenses now, by these names (iq.js FOLD); the quiz asks no other there. COVER 1 BLITZ and DROP 8 are versions of COVER 1 and COVER 3 that look their own way */
 const PXQ=new Set(['c1','c2','c3','c4','c2m','fz','c0','b1','drop8']),asked=(st,nw)=>STEP[st].filter(id=>nw||PXQ.has(id)&&!PX_DEF.has(id));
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
 function labels(step,eng){return[...new Set(asked(step,eng==='new').map(id=>fam(dOf(id))).filter(Boolean))]}
 function playOf(name){try{return(S&&S.plays||[]).find(p=>p.name===name)||(typeof NFLC!=='undefined'?NFLC.find(p=>p.name===name):null)||null}catch(e){return null}}
 function inBook(name){try{return!(S&&S.plays)||S.plays.some(p=>p.name===name)}catch(e){return true}}
 function routeOf(play,slot){const p=playOf(play),t=p&&p.p&&p.p[slot]?String(p.p[slot].t||''):'';return ROUTE[t]||t||'route'}
 function rng(seed){let a=seed>>>0||1;return()=>{a=(a*1664525+1013904223)>>>0;return a/4294967296}}
 function round(step,i,eng){step=Math.max(1,Math.min(3,step|0||1));const nw=eng==='new',ids=asked(step,nw),L=labels(step,eng);
  /* each defense once with each of its measured throws, then the ones with none (NAME IT only) */
  const list=[],TB=(nw?THS:TH).filter(r=>nw||!PX_OUT.has(r[1]));for(const id of ids){const t=TB.filter(r=>r[0]===id&&inBook(r[1]));if(t.length)t.forEach(r=>list.push([id,r]));else list.push([id,null])}
  const k=((i|0)%list.length+list.length)%list.length,[id,r]=list[k],d=dOf(id),ans=fam(d),R=rng(step*7919+k*104729);
  const others=L.filter(x=>x!==ans).sort(()=>R()-.5).slice(0,step===1?3:3),ch=[ans,...others].sort(()=>R()-.5);
  return{step,i:k,of:list.length,def:{id,name:d?d.name:id},name:{choices:ch,answer:ans},
   throw:r?{play:r[1],slot:r[2],route:routeOf(r[1],r[2]),gain:r[3],next:r[4]}:null}}
 const last=[];function next(step,eng){const n=round(step,0,eng).of;let i=0,t=0;do{i=Math.floor(Math.random()*n);t++}while(last.includes(step+':'+i)&&t<20);last.push(step+':'+i);if(last.length>3)last.shift();return round(step,i,eng)}
 /* v5.98 (#620, owner: 'on quiz, be able to motion to help identify defense') MOTION before he answers: WR1 (else WR2) jogs up to 7 yd over and back (3 in a game: here he should see it) and he watches who follows. Not WR3, whom the game's own motion sends: in 2-MAN nobody has him
    man to man, so he would say zone. Steps 1 and 2 never bluff; in step 3 a round bluffs or not by its number, as often as the game does, and always the same way however often he runs it.
      QZ.motion.can(round)   may he (grey the button when false)      QZ.motion.go(round)   run it, also again; true = started      QZ.motion.busy()   wait with the answers' snap until he is set
      QZ.motion.say(round)   one line about what it showed, '' when he didn't use it; nameIt() puts it into its why */
 let mUse=null;const mKey=r=>r.step+':'+r.i+':'+r.def.id+':'+(r.throw?r.throw.play:'');
 function mWho(){const R=G&&G.recs||[],J=motJobs();let b=-1;for(const i of[0,1]){const r=R[i];if(!r||r.route==='block'||r.route==='run')continue;if(b<0)b=i;const c=J&&J.cover.find(c=>c[1]===r);if(!c||J.rush.includes(c[0])||Math.abs(c[0].y-r.y)<=5)return i}return b}   /* not one whose man lines up far from him: that would look like a bluff */
 const mPack=()=>typeof penOn!=='function'||!penOn()||typeof PPNEW!=='undefined'&&PPNEW&&PPNEW.motion>=2;
 function mCan(){try{return !!(G&&G.mode==='presnap'&&(!G.mot||G.mot.done&&G.mot.calm)&&mPack()&&mWho()>=0)}catch(e){return false}}
 const mBluff=r=>r.step>=3&&rng(r.i*6151+r.def.id.length*97+13)()<motBluffP();
 function mGo(r){if(!mCan())return false;motUndo();const k=motTap({who:mWho(),dy:7,out:1.3,T:2.6,bluff:mBluff(r)});if(k)mUse={k:mKey(r),M:G.mot};return k}
 /* what it showed: GRIDIRON's own men when they played it, else PIXEL's */
 function mSay(r){if(!mUse||mUse.k!==mKey(r))return'';let ran=mUse.M.shown==='man',man=mUse.M.honest==='man';try{const s=penOn()&&PEN.p&&PEN.p.state.motion;if(s){ran=s.tell==='MAN';man=s.truth==='MAN'}}catch(e){quiet('qz:mSay',e)}
  const D=dOf(r.def.id),f=D&&D.fam;if(ran!==man)return ran?'A defender ran with him, but that was a bluff: he plays a zone.':'Nobody ran with him, but that was a bluff: he has a man on him.';
  if(ran)return f==='Z'?'A defender ran with him: only he has a man on him, the rest is zone.':'A defender ran with him: man.';return f==='P'?'Nobody ran with him: zone behind the blitz.':'Nobody ran with him: zone.'}
 const motion={can:mCan,go:mGo,busy:()=>motBusy(),say:mSay};
 /* v6.21 (owner, Dec 28: 'yes'): a blitz with man coverage behind it (0 BLITZ, COVER 1 BLITZ) is MAN too, so both answers are right; a zone blitz is not. as = what he got right, for the screen */
 const manToo=id=>{const d=dOf(id);return fam(d)==='BLITZ'&&(d.p||d.db||[]).filter(x=>x.as&&(x.as.m!=null||x.as.mn)).length>=3};
 function nameIt(r,label){const alt=label==='MAN'&&manToo(r.def.id),right=alt||label===r.name.answer,m=mSay(r),as=alt?'MAN, and a BLITZ':r.name.answer,
   w=(m?m+' ':'')+(alt?(dOf(r.def.id).hi?'Every receiver has a man on him, one safety sits deep, and the rest blitz.':'Every receiver has a man on him, and everybody else blitzes.')+' Throw quick to the man who breaks away.':WHY[r.name.answer]||'');
  return{right,as,why:(right?'Right: '+as+'. ':'It was '+r.name.answer+' ('+r.def.name+'). ')+w}}
 function pickThrow(r,slot){const t=r.throw;if(!t)return{right:false,why:''};const right=(slot|0)===t.slot,who=SLOT[t.slot]+"'s "+t.route;
  return{right,why:(right?'Right: '+who+'. ':'The open man was '+who+'. ')+'Against '+r.def.name+' he gains about '+Math.round(t.gain)+' yd a throw; the next best about '+Math.round(t.next)+'.'}}
 function streak(n){let b=0;try{b=+lsGet(KEY)||0}catch(e){/*fine: storage*/}if(n!=null&&n>b){b=n|0;try{lsSet(KEY,String(b))}catch(e){quiet('qz:streak',e)}}return b}
 return{round,next,nameIt,pickThrow,motion,streak,labels,fam:id=>fam(dOf(id)),SLOT}})();
