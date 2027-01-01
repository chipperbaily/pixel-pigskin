/* ---------- (#940, #942) THE WORDS OF WHY? AND OF THE COACHING ----------
   Words only: no page, no saving, nothing of the game is read by itself, so the game's WHY? page (xpl.js) and the PRACTICE packages say the same thing. Nothing is guessed: no fact, no line. One name: WHW.
     WHW.words({r, F, Q, read, seen, name, def, look, level, keys})  ->  {big, rows: [[LABEL, sentence] ...], phone: [the 3 most useful of them], stop: {t, say} | null, good: true | false | null}
         r     {kind, gain, tgt, route, ttt, dir, by}   as xpl.js has it today (the recap, or trnEnd's kind and gain)
         F     PPNEW.explain(events, state) on GRIDIRON, else null        Q     G.rcw on PIXEL, else null
         read  WHW.read(state) on a play where he reads a defender, else null        seen  WHW.openIn(frames), or null: who came open earlier in the play
         name  (slot) -> what stands on that man on the field: 'X', '5'        def / look  the names of their defense, and of what it looked like (or null)
     WHW.read(state, F) READ OPTION, RUN OR THROW, JET READ, SPEED OPTION, TRIPLE OPTION and, with F, PA POST (kept = he threw behind the man he read): {play, came, kept, right, bodyAt, at, x} or null (no read play, the QB read for himself, or it ended before the choice)
                    and LOOK (state.eyes, TEST 51) with F, on MAX SHOT, SPLIT SEAMS, WIDE CROSS and DBL WING DEEP: kept = he threw behind the man he looked off
     WHW.openIn([{t, men: [{slot, x, y}], defs: [{x, y}], qb: {x, y}, los}])    the man with the most room up to .5 s before the end: {slot, t, room} or null
     WHW.watch(set, play, key, name) the ONE line before the snap; set = 'read' 'motion' 'man' 'zone'
     WHW.setup(n)   the single wing FAKE: the line before the snap after n SINGLE WINGs in a row
     WHW.motion(followed, name)   after a man was sent, before the snap        WHW.score(right, reps)  'Reads: 7 of 10'
   .good is what the count adds up (true and false; null isn't counted): the choice, not the result. A dropped ball to an open man is right, a lucky catch in a crowd is not. */
const WHW=(()=>{
const POS={DL:'a lineman',LB:'a linebacker',CB:'a cornerback',S:'a safety',DB:'a defensive back',OL:'a blocker',RB:'your back',TE:'your tight end',WR:'a receiver'},who=w=>w&&POS[w.pos]||'a defender',cap=s=>s?s[0].toUpperCase()+s.slice(1):'';
const sec=t=>t.toFixed(1)+(t.toFixed(1)==='1.0'?' second':' seconds'),yd=n=>{n=Math.abs(Math.round(n));return n+(n===1?' yard':' yards')};
const PLAY={'READ OPTION':{man:'the end',keep:'keep it',see:.15,show:.25,gave:'You handed it off',go:'Keep it and run outside.',stay:'Hand it off.',up:'turned and ran at your back',down:'stopped and waited for you'},
 'RUN OR THROW':{man:'the linebacker',keep:'keep it and throw',see:.3,show:.6,gave:'You handed it off',go:'Keep it and throw over him, to the tight end.',stay:'Hand it off.',up:'came up at your back',down:'backed up to your tight end'},
 'JET READ':{man:'the end',w1:'runs out',w0:'stays inside',keep:'keep it',see:.3,show:.4,gave:'You handed it off',go:'Keep it and run up the middle.',stay:'Hand it off.',up:'ran out after your jet man',down:'stayed inside, at you',right1:'You kept it. He had left the middle open.',right0:'You handed it off. He was too far inside to catch your man.',say1:'He runs out. Keep it!',say0:'He stays inside. Hand it off!'},
 'SPEED OPTION':{man:'the end',giveW:'pitch it',w1:'comes at you',w0:'runs out',see:.4,show:.55,gave:'You pitched it',go:'Pitch it to your back.',stay:'Keep it and run inside.',up:'came at you',down:'ran out with your back',right1:'You pitched it. He could not get both of you.',right0:'You kept it. He had left you the inside.',say1:'He comes at you. Pitch it!',say0:'He runs out. Keep it!'},
 'TRIPLE OPTION':{man:'the end',see:.15,show:.25,gave:'You handed it off',go:'Keep it and run outside.',stay:'Hand it off.',up:'turned and ran at your back',down:'stopped and waited for you',right1:'You kept it. He was too far inside to get you.',right0:'You handed it off. That left him out of the run.',say1:'He comes. Keep it!',say0:'He stays. Hand it off!'},
 'LOOK':{man:'the deep man',see:.5,show:.8,up:'went with your eyes',down:'was not fooled',pass:true},
 'PA POST':{man:'the linebacker',see:.55,show:.6,up:'came up for the fake',down:'dropped back and did not believe it',pass:true}};
/* WORTH: yards a play, measured by GAMEPLAY on TEST 46, SPEED OPTION on TEST 47 (Dec 31 2026), equal teams, ten defenses, 1,600 plays a level, each run both ways: [he comes: keep, give], [he stays: keep, give]. A new engine that changes these plays: measure again (worth46.js, real47.js) or empty the table, then the line is gone. SPEED: give = pitch. LOOK: TEST 51 (look51.js), its four plays, six zone defenses, thrown at 2.1 s, a pick counts 0: [he goes: behind him, to the man looked at], [he doesn't: the same]. RUN OR THROW has none: there it hangs on their defense more than on the read. TRIPLE has none: two choices */
const WORTH={'READ OPTION':{1:[[4.4,2.1],[0.3,5.9]],3:[[3.6,1.7],[0.4,4.9]],5:[[3.1,1.2],[0.1,3.4]],8:[[2.1,1.1],[0.1,2.8]],10:[[1.6,1],[-0.1,2.4]]},'JET READ':{1:[[3.1,1.9],[1,4.3]],3:[[2.8,1.4],[0.9,3.9]],5:[[2.5,1.1],[0.7,3.3]],8:[[2.1,0.7],[0.6,2.4]],10:[[2,0.6],[0.6,1.8]]},'SPEED OPTION':{1:[[1.7,8.4],[6.8,3.6]],3:[[1.2,7.5],[6.2,3.3]],5:[[1.3,6.9],[5.7,3.3]],8:[[1.1,6.4],[4.9,3.2]],10:[[0.9,5.8],[4.6,3]]},'LOOK':{1:[[13,9.6],[7.9,10.4]],3:[[12.1,7.9],[9.1,9.7]],5:[[10.5,6.1],[7.6,9.8]],8:[[9.5,3.9],[6,8.4]],10:[[8.6,3.5],[4.9,7.7]]}};
/* LOOK HIM OFF (#960, his yes Dec 31, 5:04 PM ET, TEST 51): the four plays where reading him was measured: [the man to look at, the man behind the defender]. Any other play or look: no read, the pass has its plain words */
const LOOKS={'MAX SHOT':['WR2','TE'],'SPLIT SEAMS':['WR2','TE'],'WIDE CROSS':['WR1','TE'],'DBL WING DEEP':['WR3','WR2']},SLOT=['WR1','WR2','WR3','TE','RB'];
const worth=(play,came,level)=>{const T=WORTH[play];if(!T||!(level>0))return null;let b=null;for(const k in T)if(b===null||Math.abs(k-level)<Math.abs(b-level))b=k;return T[b]?T[b][came?0:1]:null};

function read(st,F){if(!st)return null;const A=st.pa&&st.pa.body&&st.pa.key?st.pa:null;if(A){const to=F&&F.kind==='pass'&&F.thr&&F.thr.to;if(!to||F.out==='THROWN_AWAY'||F.call.name!=='PA POST')return null;const came=A.body==='flip',deep=to==='WR3'||came&&to==='WR1';return{play:'PA POST',came,kept:deep,right:came===deep,bodyAt:A.bodyAt>0?A.bodyAt:.42,at:null,id:A.key,to}}
 const E=st.eyes&&st.eyes.body&&F&&F.call?st.eyes:null;if(E){const p=LOOKS[F.call.name],t=F.kind==='pass'&&F.thr,to=t&&t.to;
  if(!p||SLOT[E.tg]!==p[0]||!to||F.out==='THROWN_AWAY'||t.end==='THROWN_AWAY'||t.t!=null&&t.t<E.at||!p.includes(to))return null;   /* another man looked at, a third man thrown to, or thrown before he chose: nothing to say */
  const came=!!E.up;return{play:'LOOK',came,kept:to===p[1],right:came===(to===p[1]),bodyAt:E.at,at:null,id:E.key,to,look:p[0],deep:p[1]}}
 const R=st.read,T=st.trick&&st.trick.id==='rpo'?st.trick:null;
 if(R&&R.speed){const p=R.pitched>0;if(R.auto||R.crash==null||!p&&(!R.kept||R.pit&&R.pit.hold===false))return null;   /* neither pitched nor A: he was tackled before the choice */
  return{play:'SPEED OPTION',came:!!R.crash,kept:!p,right:!!R.crash===p,bodyAt:R.bodyAt>0?R.bodyAt:null,at:p?R.pitched:null,id:R.end}}
 if(R&&R.pit){if(R.auto||R.crash==null||R.kept==null)return null;const a=!!R.crash===!!R.kept,p=R.pitched>0,two=R.kept&&R.crash&&R.k2&&R.come!=null&&(p||R.pit.hold!==false)?{came:!!R.come,pitched:p,wrong:!!R.come&&!p}:null;
  return{play:'TRIPLE OPTION',came:!!R.crash,kept:!!R.kept,right:a&&!(two&&two.wrong),first:a,two,bodyAt:R.bodyAt>0?R.bodyAt:null,at:R.at>0?R.at:null,id:R.end}}
 if(R){if(R.auto||R.crash==null||R.kept==null)return null;return{play:R.jr?'JET READ':'READ OPTION',came:!!R.crash,kept:!!R.kept,right:!!R.crash===!!R.kept,bodyAt:R.bodyAt>0?R.bodyAt:R.pg&&R.pg.at>0?R.pg.at:null,at:R.at>0?R.at:null,id:R.end}}
 if(T){if(T.up==null||!T.done)return null;const kept=T.phase==='pull'||T.pullAt!=null;return{play:'RUN OR THROW',came:!!T.up,kept,right:!!T.up===kept,bodyAt:T.bodyAt>0?T.bodyAt:null,at:kept?T.pullAt>0?T.pullAt:null:T.hand>0?T.hand:null,id:T.key}}
 return null}
function openIn(fr){let b=null;if(!fr||!fr.length)return null;const end=fr[fr.length-1].t-.5;
 for(const f of fr){if(f.t<1.3||f.t>end||!f.qb)continue;for(const m of f.men){if(m.x<f.los)continue;const dx=m.x-f.qb.x,dy=m.y-f.qb.y,L=dx*dx+dy*dy||1;let room=99,lane=99;for(const d of f.defs){room=Math.min(room,Math.hypot(d.x-m.x,d.y-m.y));const u=((d.x-f.qb.x)*dx+(d.y-f.qb.y)*dy)/L;if(u>.15&&u<1)lane=Math.min(lane,Math.hypot(f.qb.x+u*dx-d.x,f.qb.y+u*dy-d.y))}
  const s=Math.min(room,lane+.5);if(room>=3&&lane>=2.5&&(!b||s>b.s+.25))b={slot:m.slot,t:f.t,room,s}}}
 return b?{slot:b.slot,t:b.t,room:b.room}:null}
/* the right man? open himself = right; covered while somebody else was open = wrong; a step open, or nobody open = can't say, but throwing it away then is right */
function choice(F){if(!F||F.call.run)return null;const o=F.open;if(F.kind==='sack')return o&&o.best!=null?false:null;if(F.kind!=='pass'||!F.thr)return null;if(F.out==='THROWN_AWAY'||F.thr.end==='THROWN_AWAY')return!(o&&o.best!=null);
 if(F.thr.open==='open'||o&&o.toOpen)return true;return F.thr.open==='covered'&&o&&o.best!=null?false:null}

const ended=(k,g)=>k==='td'?'a touchdown':g>0?yd(g):g<0?'a loss of '+Math.abs(Math.round(g)):'no gain';
const FELL={DROPPED:'Dropped',NO_RECEIVER:'It landed where nobody was',OOB:'Out of bounds',REACHED:'He got a hand on it, no more',BATTED:'Batted down at the line',TIPPED:'Tipped',LOW:'Too low',BROKEN_UP:'Broken up',OVERTHROWN:'Overthrown',UNDERTHROWN:'Too short',OUT_OF_BOUNDS:'Out of bounds','BROKEN UP':'Broken up',OVERTHREW:'Overthrown'};
const TIP={HIT_AS_HE_THREW:'Throw a little sooner.',ON_THE_RUN:'Stop your feet, then throw.',FREE_BLITZER:'When a blitzer comes, throw short and fast.',BLITZ_GOT_HIM:'When a blitzer comes, throw short and fast.',HELD_IT_TOO_LONG:'Throw sooner. The short routes open first.',
 SAFETY_HELP:'Look where the deep man stands, and throw away from him.',INTO_COVERAGE:'Wait for more room, or throw it away.',SEEN_IT:'Call something else. They have seen this one too often.',BATTED:'Step to the side before you throw.'};

function readWords(o){const{r,F,read:R}=o,P=PLAY[R.play],g=r.gain|0,k=r.kind,rows=[],man=cap(P.man),thrown=P.pass||R.kept&&R.play==='RUN OR THROW',to=P.pass?o.name(R.to):'',deep=P.pass?o.name(R.deep||'WR3'):'',eye=R.look?o.name(R.look):'';
 const res=k==='td'?'Touchdown!':k==='int'||k==='pick6'?'but it was picked off.':k==='incomplete'?'but the pass fell.':k==='fumble'?'but the ball came loose.':k==='sack'?'but you were sacked.':'';   /* PA POST: never a sack here, without a throw there is no read */
 const did=P.pass?`You threw to ${to}`:R.two&&R.two.pitched?'You kept it, then pitched it':R.kept?'You kept it':P.gave;let big;
 if(R.right)big='Right read. '+(res==='Touchdown!'?res:res?did+', '+res:g>0?did+' for '+yd(g)+'.':g<0?`It lost ${Math.abs(g)} anyway.`:'This time it gained nothing.');
 else big='Wrong read. '+(res==='Touchdown!'?'Touchdown anyway!':res?did+(res[0]==='b'?' and '+res.slice(4):''):g>0?did+' and still got '+yd(g)+'.':g<0?did+' and lost '+Math.abs(g)+'.':did+' for no gain.');
 rows.push(['THE READ',`${man} ${R.came?P.up:P.down}.`]);
 if(eye)rows.push(R.right?['RIGHT',R.came?`You threw to ${to}, behind him.`:`You threw to ${to}. The deep man had gone the other way.`]:['BETTER',R.came?`Throw to ${deep}, behind him.`:`Throw to ${eye}, the man you looked at. The deep man leaves him alone.`]);
 else if(P.pass)rows.push(R.right?['RIGHT',R.came?`You threw to ${to}, behind him.`:`You threw to ${to}. He was too deep to get there.`]:['BETTER',R.came?`Throw to ${deep}, behind him.`:`Not ${deep}, he is right there. Throw shorter.`]);
 else if(R.right)rows.push(['RIGHT',P.right1?R.came?P.right1:P.right0:R.came?R.play==='READ OPTION'?'You kept it. He was too far inside to get you.':'You kept it. He left your tight end alone.':'You handed it off. That left him out of the run.']);
 else if(R.first)rows.push(['RIGHT','The first choice was right: you kept it.']);
 else rows.push(['BETTER',R.came?P.go:P.stay]);
 if(R.two)rows.push(['SECOND MAN',R.two.came?R.two.pitched?'He came at you, and you pitched it. Right.':'He came at you. Pitch it to your outside man.':`He ran out with your outside man. You ${R.two.pitched?'pitched it':'kept it'}, and both are fine.`]);
 if(R.bodyAt!=null){const c=R.bodyAt+P.see+1e-6,w=R.at!=null&&(!R.kept||R.play!=='RUN OR THROW')?R.at-c:null;rows.push(['WHEN',`You can tell after about ${sec(c)}.${w>.15?` Then you have ${sec(w)}.`:''}`])}
 const W=worth(R.play,R.came,o.level);if(W)rows.push(['WORTH',eye?`When he ${R.came?'goes':'is not fooled'}: ${deep} gains ${W[0].toFixed(1)} yards, ${eye} ${W[1].toFixed(1)}, on average.`:`When he ${R.came?P.w1||'comes':P.w0||'stays'}: keep it ${W[0].toFixed(1)} yards, ${P.giveW||'hand it off'} ${W[1].toFixed(1)}, on average.`]);
 if(thrown&&F&&F.thr&&!(eye&&W&&(!res||k==='td')))rows.push(['THE THROW',thrLine(o)]);else if(!W&&F&&F.run&&F.run.first&&k!=='td')rows.push(['THE RUN',runLine(F.run)]);
 return{big,rows,stop:R.bodyAt!=null?{t:Math.round((R.bodyAt+P.show)*100)/100,say:eye?R.came?`He goes with your eyes. Throw behind him, to ${deep}!`:`He is not fooled. Throw to ${eye}!`:P.pass?R.came?`He bites. Throw behind him, to ${deep}!`:'He drops back. Throw shorter!':P.say1?R.came?P.say1:P.say0:R.came?`He comes. ${P.keep==='keep it'?'Keep it!':'Keep it and throw!'}`:'He stays. Hand it off!'}:null,good:R.right}}

const roomW={open:'open',step:'a step open',covered:'covered'};
function runLine(u){const f=u.first,w={hole:'Through the hole.',outside:'Outside.',cutback:'You cut back.'}[u.where]||'';if(!f)return(w+' Nobody touched you.').trim();const x=Math.round(f.x);
 return`${w} First hit by ${who(f)} ${x>0?yd(x)+' past the line':x<0?yd(x)+' behind the line':'at the line'}${f.free&&x<=0?'. Nobody blocked him':''}.`.trim()}
function thrLine(o){const t=o.F.thr,n=t.to?o.name(t.to):'';let s=(n?`To ${n}`:'Thrown')+(t.t!=null?' after '+sec(t.t):'')+(t.moving?', on the run':'')+'.';
 if(t.open)s+=t.openAt&&t.openAt!==t.open?` He was ${roomW[t.open]}, then ${roomW[t.openAt]} when it got there.`:` He was ${roomW[t.open]}.`;return s}
/* who was on the ball, and from where (the engine's own word: his own man, somebody from deep, a man in his zone, a lineman) */
function byLine(b){if(!b)return'';const w=cap(who(b.who));return b.help==='MAN'?w+' was covering him.':b.help==='SAFETY'?w+' came over from deep.':b.help==='LINEMAN'?w+' got his hands on it.':b.help==='ZONE'?w+' was waiting there.':w+' got there.'}

function passWords(o){const{r,F,Q}=o,k=r.kind,g=r.gain|0,rows=[],why=(F||Q||{}).why||[],has=c=>why.includes(c),t=F&&F.thr,op=F&&F.open,pick=k==='int'||k==='pick6',sack=k==='sack',away=F&&(F.out==='THROWN_AWAY'||t&&t.end==='THROWN_AWAY'),scr=F?F.kind==='scramble':false;
 const caught=!pick&&!sack&&!scr&&k!=='incomplete'&&k!=='safety',to=t&&t.to?o.name(t.to):!F&&r.tgt?o.name(r.tgt):'',meant=t&&t.to||null;
 /* somebody else who was open: at the throw or just before the sack, or earlier in the film */
 let b=op&&op.best!=null&&!op.toOpen&&op.bestSlot&&op.bestSlot!==meant?{slot:op.bestSlot,room:(op.men.find(m=>m.id===op.best)||{}).room,t:op.t}:null;const sn=o.seen&&o.seen.slot!==meant?o.seen:null;if(sn&&(sack||scr||(t&&t.open!=='open'))&&(!b||sn.room>b.room+1))b=sn;
 let good=F?choice(F):Q&&Q.thr&&Q.thr.open==='open'?true:null;if(good===true||caught&&good!==false)b=null;if(sack&&b)good=false;const bn=b?o.name(b.slot):'';
 let big;
 if(sack){const T=F&&F.sack&&F.sack.t!=null?F.sack.t:Q&&Q.sack?Q.sack.t:null;big='Sacked'+(T!=null?' after '+sec(T):'')+'. '+(b?`${bn} was open.`:has('FREE_BLITZER')?'A blitzer came free.':has('NOBODY_BLOCKED_HIM')?'Nobody blocked him.':has('HELD_IT_TOO_LONG')?'You held it too long.':has('BLITZ_GOT_HIM')?'The blitz got you.':has('BLOCK_BEATEN')?'A blocker got beat.':'')}
 else if(pick)big=`Picked off${k==='pick6'?', touchdown for them':''}. `+(t&&t.by?byLine(t.by):has('INTO_COVERAGE')?`${to||'He'} was covered.`:'');
 else if(away)big='Thrown away. '+(b?`${bn} was open.`:'Nobody was open. Good choice.');
 else if(k==='incomplete'){const e=t&&t.end||r.why;big=(FELL[e]||'Incomplete')+'. '+(e==='DROPPED'?good?'The throw was right.':'':has('HIT_AS_HE_THREW')?'You were hit as you threw.':b?`${bn} was open.`:t&&t.by&&(!e||/^(BROKEN_UP|TIPPED)$/.test(e))?byLine(t.by):has('ON_THE_RUN')?'You threw on the run.':has('INTO_COVERAGE')?`${to||'He'} was covered.`:'')}
 else if(scr)big=(k==='td'?'Touchdown! You ran it in.':`You ran for ${ended(k,g)}.`)+(b?` ${bn} was open.`:'');
 else if(k==='fumble')big='Fumbled after the catch.';else if(k==='safety')big='Safety. They got you in your own end zone.';
 else big=(k==='td'?`Touchdown${to?' to '+to:''}!`:g>0?`${yd(g)}${to?' to '+to:''}.`:`${to||'He'} caught it for ${ended(k,g)}.`)+(has('LOST_YOUR_MAN')&&(g>=5||k==='td')?' They lost him.':has('BIT_ON_THE_FAKE')?' They bit on the fake.':has('BROKE_TACKLES')?` ${(F||Q).after.missed} missed tackles.`:'');
 if(b&&caught&&g>0)rows.push(['SAFER',`${bn} had ${b.room>=1?yd(Math.min(b.room,15))+' of room':'room'}. ${to||'He'} was covered, so this one was lucky.`]);
 else if(b)rows.push(['OPEN',`${bn} had ${b.room>=1?yd(Math.min(b.room,15))+' of room':'room'}${b.t!=null?' at '+sec(b.t):''}.`]);
 else if(op&&op.men.length&&op.best==null&&!caught&&!(t&&t.open==='open'))rows.push(['OPEN',sack?'Nobody, just before the sack.':scr?'Nobody.':'Nobody, when you threw.']);
 if(t&&!away){rows.push(['THE THROW',thrLine(o)]);if(!pick&&k==='incomplete'&&t.by&&/^(BROKEN_UP|TIPPED)$/.test(t.end)&&!big.includes(byLine(t.by)))rows.push(['THE BALL',byLine(t.by)])}
 else if(!F&&r.tgt)rows.push(['THE THROW',`To ${to}${r.route?', '+r.route.toLowerCase():''}${r.ttt!=null?', after '+sec(r.ttt):''}${Q&&Q.thr&&Q.thr.moving?', on the run':''}.${Q&&Q.thr&&Q.thr.open?` He was ${roomW[Q.thr.open]}.`:''}`]);
 const s=F&&F.sack||null,q=F&&F.rush,sp=!F&&Q&&Q.sack;if(sack||q||F){const n=F&&F.they.blitz&&F.they.rush>4?` ${F.they.rush} men came.`:'';
  if(s&&s.by)rows.push(['THE RUSH',`${cap(who(s.by))} got you. ${s.beat?cap(who(s.beat))+' lost his block.':'Nobody blocked him.'}${n}`]);else if(sp)rows.push(['THE RUSH',`${cap(who(sp))} got you.`]);
  else if(q&&!sack)rows.push(['THE RUSH',`${cap(who(q.by))} got free after ${sec(q.t)}.${n}`]);else if(F&&!sack)rows.push(['THE RUSH','Your line held.'+n])}
 let tip='';const e0=t&&t.end||r.why;
 if(caught)tip='';else if(b&&b===sn&&b.t!=null)tip=`Throw to ${bn} at about ${sec(b.t)}.`;else if(sack&&b)tip=`Look for ${bn}, and throw sooner.`;else if(b)tip=`Look for ${bn} on this play.`;
 else if(!caught&&good===true&&!pick&&!away)tip=has('ON_THE_RUN')?TIP.ON_THE_RUN:has('HIT_AS_HE_THREW')?TIP.HIT_AS_HE_THREW:t&&t.openAt==='covered'&&t.by?'The right man. They closed on him, so throw sooner or harder.':e0==='DROPPED'?'The same throw again. It was the right man.':'The right man. This one just missed him, so throw it again.';
 else if(pick&&good===true)tip=t&&t.by&&(t.by.help==='SAFETY'||t.by.help==='ZONE')?'He was open, but look at who stands on the way to him.':'';
 else if(!caught&&!away&&!scr)for(const w of why)if(TIP[w]){tip=TIP[w];break}
 const c=F&&F.corner;if(!tip&&c&&t&&!caught&&!away)tip=c.depth==='off'?'His cornerback stood far off. A short throw to him is easier.':c.depth==='tight'?'His cornerback stood close. A deep throw to him is easier.':'';
 if(tip)rows.push(['NEXT TIME',tip]);
 const T=b&&!caught?b.t:op?op.t:t?t.t:null;let say='';if(b&&!caught)say=`${bn} is open here.`;else if(sack)say=s&&s.by?`${cap(who(s.by))} is through.`:'';else if(t&&t.open)say=`${to||'He'} is ${roomW[t.open]}.`;
 return{big:big.trim(),rows,stop:T!=null&&say?{t:Math.round(T*100)/100,say}:null,good}}

function runWords(o){const{r,F,Q}=o,k=r.kind,g=r.gain|0,why=(F||Q||{}).why||[],has=c=>why.includes(c),u=F&&F.run,f=u&&u.first,rows=[];
 let big=k==='td'?'Touchdown!':k==='fumble'?'Fumbled.':k==='safety'?'Safety. They got you in your own end zone.':g>0?`${yd(g)}.`:g<0?`Lost ${yd(g)}.`:'No gain.';
 if(k!=='fumble'&&k!=='safety')big+=has('BIG_HOLE')?' A big hole.':has('BROKE_TACKLES')?` You broke ${(F||Q).after.missed} tackles.`:has('BLITZ_GOT_HIM')?' The blitz got you.':has('NOBODY_BLOCKED_HIM')?` Nobody blocked ${who(f).replace('a ','the ')}.`:has('BLOCK_BEATEN')?' A blocker got beat.':'';
 if(u)rows.push(['THE RUN',runLine(u)]);else if(r.dir)rows.push(['THE RUN',r.dir==='MIDDLE'?'Up the middle.':`To the ${r.dir.toLowerCase()}.`]);
 const a=F&&F.after;if(a&&a.contact>=1&&k!=='td')rows.push(['AFTER THE HIT',`${yd(a.contact)} more${a.missed>=1?`, ${a.missed} missed ${a.missed===1?'tackle':'tackles'}`:''}.`]);
 let tip='';if(g<=2&&k!=='td'&&u){if(has('BLITZ_GOT_HIM'))tip='They blitzed. A short throw beats that.';else if(u.where==='cutback'&&f&&f.x<1)tip='Follow your blockers longer before you cut.';else if(u.where==='outside'&&f&&f.x<1)tip='Try the hole first. Outside takes longer.'}
 if(tip)rows.push(['NEXT TIME',tip]);
 return{big,rows,stop:f&&f.t!=null&&k!=='td'?{t:Math.round(Math.max(.2,f.t-.3)*100)/100,say:`${cap(who(f))} hits you first.`}:null,good:null}}

const RANK=['THE READ','BETTER','SECOND MAN','RIGHT','OPEN','SAFER','NEXT TIME','THE THROW','WHEN','THE RUN','THE RUSH','THE BALL','WORTH','AFTER THE HIT','THEY RAN'];
function words(o){o=Object.assign({name:s=>s},o);const F=o.F||null,r=o.r,run=F?F.call.run||F.kind==='run':!r.tgt&&r.kind!=='sack'&&r.kind!=='incomplete'&&r.kind!=='int'&&r.kind!=='pick6'&&!r.play;
 const w=o.read?readWords(o):run?runWords(o):passWords(o);if(o.def)w.rows.push(['THEY RAN',o.def+'.'+(o.look?` It looked like ${o.look}.`:'')]);
 /* five lines at most; a sack's rush is worth more than its tip's place on a phone */
 const rk=l=>{let i=RANK.indexOf(l);if(l==='THE RUSH'&&r.kind==='sack')i=3.5;return i};while(w.rows.length>5){let j=-1;w.rows.forEach((x,i)=>{if(x[0]!=='THEY RAN'&&(j<0||rk(x[0])>rk(w.rows[j][0])))j=i});w.rows.splice(j,1)}
 const top=w.rows.slice().sort((a,b)=>rk(a[0])-rk(b[0])).slice(0,3);w.phone=w.rows.filter(x=>top.includes(x));return w}

/* ---------- the coaching ---------- */
const lookLine=p=>(k,n)=>`Look at ${n(p[0])} and watch the deep man. If he goes that way too, throw to ${n(p[1])} behind him. If not, throw to ${n(p[0])}.`;
const WATCH={read:{'READ OPTION':k=>`Watch the end nobody blocks. If he runs at your back, press ${k} and keep it.`,'RUN OR THROW':k=>`Watch the marked linebacker. If he comes up, press ${k} and throw over him.`,
  'SPEED OPTION':k=>`Watch the end nobody blocks. If he runs out with your back, press ${k} and keep it. If he comes at you, do nothing: it is pitched.`,'TRIPLE OPTION':k=>`First the end: if he runs at your back, press ${k} and keep it. Then the outside man: if he comes at you, do nothing: it is pitched.`,
  'JET READ':k=>`Watch the end your jet man runs at. If he runs out with him, press ${k} and keep it.`,'PA POST':(k,n)=>`Watch the marked linebacker. If he comes up, throw to ${n('WR3')} behind him. If he drops, throw shorter.`},
 motion:'Send your man and watch the defense. Does somebody run with him?',man:'They play man: each has his own receiver. Throw to the one who gets away from his.',zone:'They play zone: each guards a spot. Throw to the gap between two of them.'};
for(const p in LOOKS)WATCH.read[p]=lookLine(LOOKS[p]);
const watch=(set,play,key,name)=>{const w=WATCH[set];if(!w)return'';if(typeof w==='string')return w;const f=w[play];return f?f(key||'A',name||(s=>s)):''};
/* the single wing FAKE is no read, SINGLE WING sets it up: n = how many of them in a row came before it, in this game */
const setup=n=>n>=3?'They have seen SINGLE WING often enough. Now the FAKE!':n>0?`${n} SINGLE WING${n>1?'s':''} so far. ${n>1?'One more makes':'One or two more make'} the FAKE better.`:'Call SINGLE WING first. The more they chase it, the better the FAKE.';
const motion=(f,n)=>f==null?'':f?`Somebody ran with ${n||'him'}: that looks like man.`:`Nobody ran with ${n||'him'}: that looks like zone.`;
const score=(a,n,w)=>n>0?`${w||'Reads'}: ${a} of ${n}`:'';
return{words,read,openIn,choice,watch,setup,motion,score,WORTH}})();
if(typeof module==='object'&&module.exports)module.exports=WHW;
