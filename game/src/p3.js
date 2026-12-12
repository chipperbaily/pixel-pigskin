
/* ---------- play results & drives ---------- */
const ORD=['1ST','2ND','3RD','4TH'];
const togo=()=>G.fd>=100?'GOAL':Math.max(1,Math.round(G.fd-G.los));
const spotTxt=x=>x<=50?'OWN '+Math.round(x):'OPP '+Math.round(100-x);
const qNow=()=>G.ot?5:clamp(Math.ceil((G.qLen*4-G.clock)/G.qLen+.0001),1,4);
function addSc(s,n){G[s]+=n;const q=qNow()-1;G.qs[s][q]=(G.qs[s][q]||0)+n}
const PLR=n=>G.pl[n]||(G.pl[n]={rec:0,recy:0,att:0,ruy:0,td:0,pos:''});
/* v1.97: G.pl is keyed by the player's name, EXCEPT when two players on the roster share that name: those are keyed NAME#slot so they can never merge (slots as in the game log: 0 QB 1 RB 2-4 WR1-3 5 TE 6 K). All-different names: the key is the plain name, exactly as before. */
function plSlot(r){return r.k==='RB'?1:r.k==='TE'?5:r.k==='K'?6:r.k==='WR'?1+r.n:0}
function plKey(r){const n=S.names||{};let c=0;for(const x of[n.qb,n.rb,...(n.wr||[]),n.te,n.k])if(x===r.nm)c++;return c>1?r.nm+'#'+plSlot(r):r.nm}
function plShow(k){const m=/^(.*)#([0-6])$/.exec(k);return m?m[1]+' ('+GL_SLOT[+m[2]]+')':k}
/* ---------- v1.98 PLAY RECAP ----------
   G.recap: one tiny JSON-safe object (about 150-300 bytes) describing the play that just ended. Built in endPlay (kicks: updateKick), reset at every snap, and NEVER part of a save,
   snapshot, backup, cloud copy, report or game log (GS_PLAIN does not list it). Fields are left out when the engine does not know them (never guessed):
   kind complete|incomplete|sack|int|pick6|td|run|fumble|fg|xp|punt, play (pass call name), def (scheme that ran), look (what it showed, only if different), gain, tgt (WR1..TE/RB),
   side L|M|R (thirds of the width, offense's point of view), route, air, yac (air+yac=gain), by (DL|LB|CB|S), why (BROKEN UP|OVERTHROWN|DROPPED|OUT OF BOUNDS), ttt (seconds, 1 decimal),
   dir LEFT|MIDDLE|RIGHT (runs), ret (interception return), dist (kicks). RC_SHOW tells the next showBanner to attach the detail lines (only drawn with PLAY DETAIL ON, see hp.js). */
let RC_SHOW=false;
const RC_GRP=d=>!d||!G?null:G.dl.includes(d)?'DL':G.lb.includes(d)?'LB':G.db.indexOf(d)===3?'S':G.db.includes(d)?'CB':null;
const rcSide=y=>{const t=y<40/3?0:y>80/3?2:1;return t===1?'M':(t===0)===!!FLIP?'R':'L'}; /* y grows downward on screen; drive left (FLIP, the default): the offense's right hand is the top of the screen */
const RC_WD={L:'LEFT',M:'MIDDLE',R:'RIGHT'};
function rcNearDef(pt){let b=null,bd=99;for(const d of G.defs){const q=Math.hypot(d.x-pt.x,d.y-pt.y);if(q<bd){bd=q;b=d}}return b}
function rcBuild(kind,x){
 G.recap=null;RC_SHOW=false;
 try{
  const p=G.play,l=G.los;if(!p||!G.def)return;
  const pass=p.type==='pass',rn=p.runner,o={};
  o.kind=kind==='tackle'||kind==='oob'?(pass?'complete':'run'):kind==='td'?'td':kind==='pick6'?'pick6':kind;
  if(!pass&&p.sli)o.why=p.sli>0?'SLANT INTO':'SLANT AWAY';   /* v3.79: what the slant did to this run (rides in the online recap's why field, which a run never used: no rules change) */
  if(pass){const pl=callPlay(),nm=pl?pl.name:G.cpt?G.cpt.name:null;if(nm)o.play=String(nm).toUpperCase()}
  o.def=G.def.name;if(G.look&&G.look!==G.def)o.look=G.look.name;
  const gain=kind==='td'?Math.round(100-l):Math.round(x-l);
  if(kind==='tackle'||kind==='oob'||kind==='td'||kind==='sack'||kind==='fumble')o.gain=gain;
  if(pass){
   let t=null;
   if(rn&&(kind==='tackle'||kind==='oob'||kind==='td'||kind==='fumble'))t=rn;
   else if(p.land&&(kind==='incomplete'||kind==='int'||kind==='pick6')){t=p.it||null;if(!t){let bd=catchR()+3;for(const r of G.recs){const q=dst(r,p.land);if(q<bd){bd=q;t=r}}}}
   if(t){o.tgt=GL_SLOT[plSlot(t)];const rt=RTD[t.route];if(rt&&rt.t!=='block')o.route=rt.l}
   if(p.land)o.side=rcSide(p.ct?p.ct.y:t&&kind==='incomplete'?t.y:p.land.y);
   if(p.ct&&rn&&(kind==='tackle'||kind==='oob'||kind==='td')){const a=Math.min(Math.round(p.ct.x-l),gain);o.air=a;o.yac=gain-a}
   if(p.tt!=null)o.ttt=Math.round(p.tt*10)/10;
   if(kind==='sack'){o.ttt=Math.round(p.t*10)/10;const g=RC_GRP(p.sk||G.rush.reduce((b,d)=>!b||dst(d,G.qb)<dst(b,G.qb)?d:b,null));if(g)o.by=g;delete o.side}
   if(kind==='incomplete'){
    if(p.why==='OUT OF BOUNDS'||p.why==='DROPPED')o.why=p.why;
    else if(p.why==='BROKEN UP'){o.why=p.why;const g=RC_GRP(p.wby);if(g)o.by=g}
    else if(t&&p.land&&p.land.x>t.x+1.5)o.why='OVERTHROWN'}
   if(kind==='int'||kind==='pick6'){const g=RC_GRP(p.ret?p.ret.car:p.land&&rcNearDef(p.land));if(g)o.by=g;if(kind==='int'&&p.ret)o.ret=Math.max(0,Math.round(p.ret.x0-x));if(kind==='pick6'&&p.ret)o.ret=Math.round(p.ret.x0)}
   if(o.by===undefined&&(kind==='tackle'||kind==='oob'||kind==='fumble')){const g=RC_GRP(p.tk);if(g)o.by=g}
  }else{
   if(rn)o.dir=RC_WD[rcSide(rn.y)];
   if(kind==='tackle'||kind==='oob'||kind==='fumble'){const g=RC_GRP(p.tk);if(g)o.by=g}}
  if(p.opt&&p.opt.done&&!OL.on)o.opt=(p.opt.keep?'K':'G')+(p.opt.crash?'C':'H');   /* v3.81 READ OPTION: the read (offline only: the room's recap keys are a fixed list) */
  G.recap=o;RC_SHOW=true
 }catch(e){G.recap=null;RC_SHOW=false}}
function rcKick(k,l){
 try{G.recap={kind:k.type==='punt'?'punt':k.type,dist:Math.round(k.type==='punt'?k.land-l:k.dist)};if(k.type!=='punt')G.recap.ok=k.ok?1:0;RC_SHOW=true}catch(e){G.recap=null;RC_SHOW=false}}
/* the detail lines (at most three), all caps; never undefined, NaN or null */
const OPT_RC={KC:'QB KEPT IT: THE END CRASHED',GH:'HANDED OFF: THE END STAYED HOME',GC:'HANDED OFF INTO A CRASHING END',KH:'KEPT IT INTO A WAITING END'};
function rcLines(c){
 const L=[],has=v=>v!==undefined&&v!==null&&v!==''&&!(typeof v==='number'&&!isFinite(v)),yd=n=>n+(n===1?' YARD':' YARDS');
 if(!c)return L;
 const sd=c.side?RC_WD[c.side]:null,tg=c.tgt?'TO '+c.tgt+(sd?' ('+sd+')':''):sd?'BALL TO THE '+sd:'';
 if(c.kind==='fg'||c.kind==='xp'){if(has(c.dist))L.push(yd(c.dist)+(c.ok?' - GOOD':' - NO GOOD'))}
 else if(c.kind==='punt'){if(has(c.dist))L.push(yd(c.dist))}
 else{
  if(has(c.def))L.push('PLAY: '+(c.dir||c.kind==='run'?'RUN':c.play||'PASS')+' VS '+c.def+(c.look?' (SHOWED '+c.look+')':''));
  const gn=has(c.gain)?(c.gain>0?yd(c.gain):c.gain===0?'NO GAIN':'LOSS OF '+(-c.gain)):'';
  if(c.kind==='run'||c.kind==='fumble'&&!c.tgt){const dr=c.dir==='MIDDLE'?'UP THE MIDDLE':c.dir?'TO THE '+c.dir:'';L.push([dr,gn,c.by?(c.kind==='fumble'?'FORCED BY ':'TACKLED BY ')+c.by:c.kind==='td'?'TOUCHDOWN':'',c.kind==='fumble'?'FUMBLED':''].filter(Boolean).join(' - '))}
  else if(c.kind==='td'&&!c.tgt){L.push([c.dir==='MIDDLE'?'UP THE MIDDLE':c.dir?'TO THE '+c.dir:'',gn,'TOUCHDOWN'].filter(Boolean).join(' - '))}
  if(!c.tgt&&(c.kind==='run'||c.kind==='td'||c.kind==='fumble')){const s=slRecap(c.why,c.dview||(G&&G.dfo)?'def':'off');if(s){if(L.length>=3)L[2]=s;else L.push(s)}}
   /* v3.79: the slant's result; always shown (it is the play's result, not a tip). With 3 lines already, it takes the third */
  else if(c.kind==='sack'){L.push(['SACK'+(c.by?' BY '+c.by:''),has(c.ttt)?c.ttt.toFixed(1)+' SEC TO THROW':'',has(c.gain)?(c.gain<0?'LOSS OF '+(-c.gain):'NO LOSS'):''].filter(Boolean).join(' - '))}
  else if(c.kind==='int'||c.kind==='pick6'){L.push([c.by?'PICKED OFF BY '+c.by:'PICKED OFF',c.tgt?'TARGET '+c.tgt+(sd?' ('+sd+')':''):'',c.route,has(c.ret)&&c.ret>0?'RETURNED '+yd(c.ret):''].filter(Boolean).join(' - '))}
  else if(c.kind==='incomplete'){
   L.push([tg,c.route,c.why==='BROKEN UP'?'BROKEN UP'+(c.by?' BY '+c.by:''):c.why].filter(Boolean).join(' - '));
   if(has(c.ttt))L.push(c.ttt.toFixed(1)+' SEC TO THROW')}
  else{ /* complete, td pass, fumble after a catch */
   L.push([tg,c.route].filter(Boolean).join(' - '));
   if(has(c.air)&&has(c.yac)){const a=c.air<0?(-c.air)+' BEHIND THE LINE':c.air+' IN THE AIR',y=c.yac<0?', '+(-c.yac)+' LOST AFTER CATCH':' + '+c.yac+' AFTER CATCH';
    L.push((c.kind==='td'?yd(c.gain)+': ':'')+a+y+(c.by?(c.kind==='fumble'?' - FORCED BY ':' - TACKLED BY ')+c.by:'')+(c.kind==='fumble'?' - FUMBLED':''))}
   else if(has(c.gain)){L.push(gn+(c.by?(c.kind==='fumble'?' - FORCED BY ':' - TACKLED BY ')+c.by:'')+(c.kind==='td'?' - TOUCHDOWN':'')+(c.kind==='fumble'?' - FUMBLED':''))}}}
 if(c.opt&&OPT_RC[c.opt]){if(L.length>=3)L[1]=OPT_RC[c.opt];else L.push(OPT_RC[c.opt])}   /* v3.81 READ OPTION: the read, always shown (at most 3 lines) */
 return L.filter(s=>s&&!/UNDEFINED|NAN|NULL/i.test(s)).slice(0,3)}
function endPlay(kind,x){
 const p=G.play;if(!p||p.phase==='done')return;
 if(REC.cur){try{recEnd(kind,x)}catch(e){}}
 try{pcsEnd(kind,x)}catch(e){}   /* v3.48: play-call stats (pda.js) */
 if(HL.cur){try{hlEnd(kind,x)}catch(e){}}   /* v3.49: highlights (hl.js) */
 if(G.dfo)return dfoEnd(kind,x); /* v2.58: DEFENSE ONLY (TEST): the drive bookkeeping is dfo.js */
 if(OL.on)lkEndEv(); /* v2.12: tell the watching phone the play is over (a last frame, then END) */
 BN_PRE=(kind==='tackle'||kind==='sack'||kind==='fumble'||(kind==='int'&&p.ret))?.8:kind==='pick6'?.5:0;
 if(kind==='int'||kind==='pick6')G.st.ints++;if(kind==='sack')G.st.sacks++;
 if(G.def&&p.type)G.rev={n:G.def.name,l:G.look&&G.look!==G.def?G.look.name:null,d:1};   /* v3.57: d = it was THEIR defense call (on my snap) */
 rcBuild(kind,x);
 const wasPass=p.type==='pass'&&kind!=='sack'&&kind!=='incomplete'&&kind!=='int'&&kind!=='pick6';
 const rn=p.runner;p.phase='done';for(const d of G.defs)d.lock=0;for(const o of G.ol)o.lock=0;G.bp=p.ret?{x:p.ret.car.x,y:p.ret.car.y,z:0}:{x:rn?rn.x:G.qb.x,y:rn?rn.y:20+BD(),z:0};
 if(G.pat){patResult(kind==='td');return}
 const l=G.los;
 if(kind==='td'){const y=Math.round(100-l);G.st[p.type==='run'?'ryd':'pyd']+=y;if(p.type!=='run')r2Comp(y);G.st[p.type==='run'?'rtd':'ptd']++;if(rn){const q=PLR(plKey(rn));q.pos=rn.k;if(p.type==='run'){q.rtd=(q.rtd||0)+1;q.att++;q.ruy+=y}else{q.td++;q.rec++;q.recy+=y}}scoreTD();return}
 if(kind==='pick6'){buzz(60);G.st.to++;G.ost.td++;pickSix(Math.round(p.ret.x0));return}
 if(kind==='int'||kind==='fumble'){G.st.to++;sfx('bad');buzz(60);
  turnover(x,kind==='int'?'INTERCEPTED!':'FUMBLE!',kind==='int'&&p.ret?Math.max(0,Math.round(p.ret.x0-x)):0);return}
 let stop=false,gain=0,title;
 if(kind==='sack')buzz(60); /* v2.49 */
 if(kind==='incomplete'){stop=true;title='INCOMPLETE'}
 else{gain=Math.round(x-l);if(kind==='oob')stop=true}
 const nl=l+gain;
 if(gain>=20&&kind!=='incomplete')roar(); /* v2.49: a 20+ yard play */
 if(nl<=0&&kind!=='incomplete'){safety();return}
 if(kind!=='incomplete'){
  if(wasPass){G.st.pyd+=gain;r2Comp(gain)}else if(p.type==='run')G.st.ryd+=gain;
  if(rn&&kind!=='sack'){const q=PLR(plKey(rn));q.pos=rn.k;if(wasPass){q.rec++;q.recy+=gain}else if(p.type==='run'){q.att++;q.ruy+=gain}}
  const who=kind==='sack'?'SACKED!':(rn?rn.nm:'');
  title=kind==='sack'?'SACKED! '+gain+' YDS':(gain>0?who+' +'+gain:gain===0?who+' NO GAIN':who+' '+gain)}
 if(kind!=='incomplete')G.bd=hashBd(G.bp.y); /* v3.06: the next snap starts from the hash the play ended nearest to (an incomplete pass keeps the same side) */
 let sub;
 if(kind!=='incomplete'&&nl>=G.fd){G.down=1;G.los=nl;G.fd=Math.min(100,nl+10);G.st.fdn++;title='FIRST DOWN! '+(rn?rn.nm:'');sub=ORD[0]+' & '+togo()+' - '+spotTxt(nl);sfx('catch')}
 else{G.los=nl;G.down++;
  if(G.down>4){showBanner('TURNOVER ON DOWNS','',1.4,()=>oppPossession(100-nl),'#ff6b6b');sfx('bad');return}
  sub=ORD[G.down-1]+' & '+togo()+' - '+spotTxt(nl)}
 G.ro=0;G.roP=0;if(!stop&&!G.hold){const c0=G.clock,h=G.qLen*2,line=G.ot?0:(G.half||c0<=h?0:h);if(!G.online&&!OL.on&&c0-line<=120&&c0-5>line)G.roP=5;else{G.clock=Math.max(0,c0-5);G.ro=c0-G.clock}}   /* v3.60: in the last 2 minutes the 5 s run-off ticks on screen during the pre-snap (update in p4.js) and stops at the snap; a TIMEOUT stops it where it is, so the clock never goes up */ /* v2.62: a play that ends in bounds runs 5 seconds off the clock (was 3). v2.40: remember the run-off, a timeout before the next snap gives it back */
 showBanner(title,sub,1.0,continueDrive)}
function continueDrive(){if(G.clock<=0)timeUp();else setPresnap()}
function scoreTD(){
 addSc('me',6);sfx('td');roar();buzz([60,40,60]);try{confetti()}catch(e){}if(!G.ot)gsWrite({k:'pat'}); /* v2.46: the touchdown is saved at once */
 if(G.ot){showBanner('TOUCHDOWN!','',2,afterScore,myC().c);return}
 showBanner('TOUCHDOWN!','EXTRA POINT OR TWO?',1.6,showPatChoice,myC().c)}
function showPatChoice(){G.mode='patchoice';updCtl();if(OL.on)olPat()}
function goForTwo(){G.st.tp[1]++;G.pat=true;G.los=98;G.down=1;G.fd=100;G.bd=0;formation();showBanner('TWO-POINT TRY','ONE PLAY FROM THE 2',1.3,setPresnap,'#ffd400')}
function patResult(ok){
 G.pat=false;
 if(ok){G.st.tp[0]++;addSc('me',2);sfx('td');showBanner('TWO-POINT CONVERSION GOOD!','+2',1.8,afterScore,myC().c)}
 else{sfx('bad');showBanner('TWO-POINT TRY FAILED','',1.6,afterScore,'#ff6b6b')}}
function afterScore(){if(G.ot)endGame();else if(G.clock<=0)timeUp();else if(onsideOk())showKickoffChoice();else kickDeep()} /* v2.46: the score is saved before the kickoff. v3.29: KICK DEEP / ONSIDE first, where the game allows it */
/* v3.29: after a score of mine the kickoff is a choice. KICK DEEP is the old kickoff (their ball at the 25). ONSIDE: the recovery chance is 12% when they expect it (I trail or tie in the last quarter), 18% as a surprise (v3.31; was 35%), +1% per kicker accuracy point above 5, 5% to 40%. Recovered = my ball at my 46; not = their ball at my 46. 4 s off the clock either way. Not in overtime, not online, not in DEFENSE ONLY. */
const ONSIDE_X=46,ONSIDE_T=4;
const onsideOk=()=>!!G&&!G.ot&&!G.online&&!G.dfo&&!OL.on;
const onsideExp=()=>qLbl(G)==='Q4'&&G.me<=G.op;
function onsideP(){const b=onsideExp()?.12:.18,a=(RO().k&&gsNum(RO().k.acc))?RO().k.acc:5;return clamp(b+.01*(a-5),.05,.40)}
function showKickoffChoice(){G.mode='kickoff';gsWrite({k:'ko'});updCtl()}
function kickDeep(){G.rev=null;if(REC.arm){try{recKickRaw('kick',{deep:1})}catch(e){}}gpClose();gsWrite({k:'opp',x:25});oppPossession(25)}
function kickOnside(){gpClose();const ok=Math.random()<onsideP();if(REC.arm){try{recKickRaw('onside',{ok:ok?1:0})}catch(e){}}G.clock=Math.max(0,G.clock-ONSIDE_T);
 if(G.clock>0)gsWrite(ok?{k:'me',x:ONSIDE_X}:{k:'opp',x:100-ONSIDE_X}); /* the result is saved before the banner, so a resume cannot roll it again */
 const after=()=>{if(G.clock<=0){timeUp();return}if(ok){if(halfDue())showHalf(secondHalf);else startMyDrive(ONSIDE_X)}else oppPossession(100-ONSIDE_X)};
 G.rev={n:'ONSIDE KICK: '+(ok?'RECOVERED':'THEY HAVE IT'),l:null};
 if(ok){sfx('td');showBanner('ONSIDE KICK - RECOVERED!','YOUR BALL - OWN '+ONSIDE_X,2,after,'#3ddc84')}else{sfx('bad');showBanner('ONSIDE KICK - THEY HAVE IT','OPPONENT BALL - YOUR '+ONSIDE_X,2,after,'#ffb020')}}
function safety(){addSc('op',2);sfx('bad');showBanner('SAFETY!','OPPONENT +2',2,()=>{if(G.ot)endGame();else if(G.clock<=0)timeUp();else oppPossession(40)},'#ff6b6b')}
function turnover(x,label,ry){const st=x>=100?20:clamp(100-x,2,98);showBanner(label,(ry>0?'RETURNED '+ry+' YDS\n':'')+'OPPONENT BALL - OWN '+Math.round(st),1.8,()=>oppPossession(st),'#ff6b6b')}
/* v1.88: the interceptor got all the way to your end zone: six points for them, the extra point is simulated (93%), none in overtime where it ends the game */
function pickSix(from){
 const xp=!G.ot&&Math.random()<oppXp(),pts=G.ot?6:xp?7:6;addSc('op',pts);sfx('bad');if(!G.ot&&G.clock>0)gsWrite({k:'me',x:25});
 showBanner('PICK SIX!','RETURNED '+Math.round(from)+' YDS FOR A TOUCHDOWN\n'+(G.ot?'':xp?'EXTRA POINT IS GOOD':'EXTRA POINT MISSED'),2.4,()=>{
  if(G.ot){endGame();return}
  if(G.clock<=0){timeUp();return}
  startMyDrive(25)},'#ff6b6b')}

/* ---------- OPPONENT DRIVE REPORT (v2.13): the plays of a simulated opponent drive, and a clock that follows them ----------
   The OUTCOME of a drive is still rolled by simOpp exactly as before (pTD, pFG, pTO and the punt chance are untouched, so difficulty, ratings,
   CALL YOUR DEFENSE and the late-clock rule balance exactly as they did). odApply then WRITES the plays that lead to that outcome: down and distance,
   run or pass, yards, first downs, sacks, incompletions, and the final kick, interception or fumble. The clock cost of the drive is the sum of its plays
   (a touchdown drive takes longer than a three-and-out) instead of a flat random slice, scaled so the AVERAGE time per drive is what it was.
   Uses the game's own globals: clamp, ri, rnd. Nothing is stored; the log lives on the returned object. */
const OD_KT=.070;                       /* game seconds per clock unit, as a share of the quarter length (calibrated: mean drive = .335 of a quarter, as before) */
const od_g=a=>a[Math.floor(Math.random()*a.length)];
function odSample(type,ys,hot){          /* one play: {y, res} res = run | comp | inc | sack */
 if(type==='run'){const r=Math.random();let y=r<.12?ri(-2,0):r<.80?ri(1,5):r<.95?ri(6,11):ri(12,28);if(y>0)y=Math.round(y*ys);return{y,res:'run'}}
 const r=Math.random();if(r<(hot?.04:.06))return{y:-ri(3,9),res:'sack'};if(r<(hot?.30:.42))return{y:0,res:'inc'};
 const q=Math.random();let y=q<.45?ri(2,8):q<.85?ri(9,17):ri(18,40);return{y:Math.max(1,Math.round(y*ys)),res:'comp'}}
function odPassP(down,tg,c){let p=.55+(c.style==='PASS'?.15:c.style==='RUN'?-.15:0);if(c.late&&c.trail)p+=.2;if(c.late&&c.lead)p-=.2;if(down>=3&&tg>=7)p+=.25;if(tg<=2)p-=.3;return clamp(p,.12,.92)}
const odSpot=x=>x<=50?'OWN '+Math.round(x):'YOUR '+Math.round(100-x);
function odTry(o){
 const{start,kind,sub,c}=o,E=kind==='td'?100:o.E,ys=clamp(1+c.edge*.035+.02*c.k,.75,1.35),pl=[];
 let spot=start,down=1,tg=Math.min(10,100-spot),n=0,short=false;const hot=kind==='td'||sub==='fg'||sub==='fgm';
 const push=(ty,res,y,extra)=>{const p=Object.assign({dn:down,tg,sp:spot,ty,res,y,u:0},extra||{});pl.push(p);return p};
 while((kind==='td'?spot<100:spot<E)&&n++<26){
  const rem=(kind==='td'?100:E)-spot,type=Math.random()<odPassP(down,tg,c)?'pass':'run';
  if(down===4&&kind!=='td'&&rem<tg){short=true;break}                         /* the drive stops short of the rolled spot: they kick from here */
  let p=odSample(type,hot?ys*1.3:ys,hot);
  if(down>=3&&rem>=tg&&p.y<tg)p={y:tg+ri(0,6),res:type==='pass'?'comp':'run'}; /* a drive that goes on converts its 3rd and 4th downs */
  if(spot+p.y<1)p.y=1-spot;
  if(kind==='td'){if(spot+p.y>=100)p.y=100-spot}else if(p.y>rem)p.y=rem;
  if(down===4&&p.y<tg){short=true;break}
  const fd=p.y>=tg,td=kind==='td'&&spot+p.y>=100;
  const q=push(type,p.res,p.y,{fd:fd&&!td,td,u:p.res==='inc'?.2:p.res==='sack'?.8:p.res==='comp'?.8:.9});
  spot+=p.y;if(fd){down=1;tg=Math.min(10,100-spot)}else{down++;tg-=p.y}
  if(td)return{pl,spot:100,kind,sub}}
 if(kind==='td')return null;
 /* the stall: they run out of downs at (about) the rolled spot, or the turnover happens */
 let stalls=down>=4?0:(kind==='to'?(Math.random()<.7?0:ri(1,Math.max(1,3-down))):4-down);
 if(kind==='to'&&down>=4)stalls=0;
 for(let i=0;i<stalls&&down<4;i++){
  const last=down===3&&kind!=='to',inc=Math.random()<.5,ty=inc||Math.random()<.5?'pass':'run';
  let y=last?clamp(E-spot,Math.max(-6,1-spot),tg-1):(ty==='pass'&&inc?0:ri(-2,Math.max(-2,Math.min(tg-1,3))));
  if(y>=tg)y=tg-1;if(spot+y<1)y=1-spot;
  const res=ty==='run'?'run':inc&&!last?'inc':y===0&&ty==='pass'?'inc':y<0&&ty==='pass'?'sack':'comp';
  push(ty,res,y,{fd:false,u:res==='inc'?.2:.85});spot+=y;down++;tg-=y}
 if(pl.length>24)return null;
 const sc=pl.length;
 if(kind==='to'){
  const dn4=down>=4,r=Math.random();
  if(dn4)push(Math.random()<.5?'pass':'run','down',0,{u:.6});
  else if(r<.6)push('pass','int',0,{u:.4});else push(Math.random()<.5?'run':'pass','fum',0,{u:.5});
  return{pl,spot,kind,sub,scr:sc}}
 if(sub==='punt'){push('punt','punt',0,{u:.3});return{pl,spot,kind,sub,scr:sc}}
 push('fg','fg',0,{u:.3,dist:Math.max(18,Math.round(117-spot))});return{pl,spot,kind,sub,scr:sc}}
/* v2.15: the plain-words description of one play for the play-by-play screen (sentence case, never undefined) */
function odDesc(p,m){
 if(p.ty==='spike')return 'Spike, clock stopped';if(p.ty==='kneel')return 'Kneel down '+p.y; /* v2.59: lg-drive 1.5 */
 const go=p.go?'Go for it: ':'';
 if(p.ty==='punt')return m.land>=100?'Punt, touchback':'Punt '+m.pyd+' yds';
 if(p.ty==='fg')return 'Field goal '+p.dist+' yds, '+(m.fgok?'good':'no good');
 if(p.res==='int')return go+'Pass intercepted';if(p.res==='fum')return go+'Fumble, lost';if(p.res==='down')return p.go?'Go for it: stopped':'Stopped on 4th down';
 if(p.res==='inc')return go+'Pass incomplete';if(p.res==='sack')return go+'Sack '+p.y;
 return go+(p.ty==='run'?'Run ':'Pass ')+(p.y>0?'+':'')+p.y}
function odText(p,m){
 const h=p.dn+'&'+(100-p.sp<=p.tg?'GOAL':p.tg)+' '+odSpot(p.sp)+': ';
 if(p.ty==='spike')return h+'SPIKE - CLOCK STOPPED';if(p.ty==='kneel')return h+'KNEEL DOWN '+p.y;
 if(p.ty==='punt')return h+'PUNT'+(m.land>=100?' - TOUCHBACK':' '+m.pyd+' YDS');
 if(p.ty==='fg')return h+'FIELD GOAL '+p.dist+' YDS - '+(m.fgok?'GOOD':'NO GOOD');
 if(p.res==='int')return h+'PASS INTERCEPTED';if(p.res==='fum')return h+'FUMBLE - LOST';if(p.res==='down')return h+(p.go?'GO FOR IT: ':'')+'STOPPED ON 4TH DOWN';
 if(p.td)return h+(p.go?'GO FOR IT: ':'')+(p.ty==='run'?'RUN':'PASS')+' '+p.y+' YDS - TOUCHDOWN';
 if(p.res==='inc')return h+'PASS INCOMPLETE';if(p.res==='sack')return h+'SACK '+p.y;
 return h+(p.go?'GO FOR IT: ':'')+(p.ty==='run'?'RUN ':'PASS ')+(p.y>0?'+':'')+p.y+(p.fd?' - 1ST DOWN':'')}
/* odApply(out,c): out is simOpp's result (out.sub = 'td' | 'fg' | 'fgm' | 'punt' | 'to'); c = {start,edge,k,late,trail,lead,style}. Rewrites out.plays, out.time, out.yd (drive yards) and adds out.log (one string per play) and out.plt (game seconds per play). */
function odApply(out,c){
 const start=clamp(Math.round(c.start),1,99),sub=out.sub;
 let E;if(out.kind==='td')E=100;else if(sub==='fg')E=Math.max(start,117-out.yd);else if(sub==='fgm')E=Math.min(start+out.yd,85);else if(out.kind==='to')E=Math.min(start+out.yd,95);else E=Math.min(start+out.yd,92);
 let r=null;for(let i=0;i<30&&!r;i++)r=odTry({start,E,kind:out.kind,sub,c});
 if(!r)return out;                                                    /* never happens in tests; the old flat numbers stay */
 const L=r.pl,last=L[L.length-1],spot=r.spot,scr=L.filter(p=>p.ty!=='punt'&&p.ty!=='fg'&&p.res!=='int'&&p.res!=='fum').length;
 const m={land:0,pyd:0,fgok:out.pts===3};
 if(sub==='punt'){const line=Math.min(spot,92),land=line+ri(34,46);m.land=land;m.pyd=Math.round(land-line);out.next=land>=100?20:clamp(100-land+ri(0,8),5,60)}
 else if(sub==='fgm'){out.next=clamp(100-Math.min(spot,85)+7,20,70)}
 else if(out.kind==='to'){out.next=clamp(100-Math.min(spot,95)+ri(0,10),5,80)}
 const base=c.late&&c.lead?1.3:c.late&&c.trail?.8:1;let sum=0;
 L.forEach(p=>{p.t=rnd(.85,1.15)*p.u;sum+=p.t});
 const sec=clamp(sum*OD_KT*c.qLen*base,c.qLen*.10,c.qLen*.75);      /* floor and cap: no 5-second drives, none longer than three-quarters of a quarter */
 const fix=sec/(sum*OD_KT*c.qLen*base);out.plt=L.map(p=>+(p.t*OD_KT*c.qLen*base*fix).toFixed(1));
 out.log=L.map(p=>odText(p,m));
 out.pl=L.map(p=>({dn:p.dn,tg:p.tg,sp:p.sp,desc:odDesc(p,m),fd:!!p.fd,td:!!p.td,bad:p.res==='int'||p.res==='fum'||p.res==='down'}));out.spEnd=clamp(Math.round(spot),0,100); /* v2.15: one small object per play for the play-by-play screen, and where the ball ends up; out.log is unchanged */out.time=sec;out.plays=Math.max(1,scr);out.yd=Math.max(0,Math.round(Math.min(spot,100)-start));
 if(out.kind==='td'){const n=out.plays;out.text=n+' PLAYS, '+out.yd+' YDS - TOUCHDOWN! (+'+out.pts+')'}
 else if(sub==='fg')out.text=out.plays+' PLAYS - FIELD GOAL IS GOOD (+3)';
 else if(sub==='fgm')out.text=out.plays+' PLAYS - FIELD GOAL MISSED!';
 else if(out.kind==='to')out.text=out.plays+' PLAYS - TURNOVER! YOUR D DELIVERED';
 else out.text=out.plays+' PLAYS - PUNT TO YOUR '+out.next+'. YOUR D HELD';
 return out}
/* v2.21 odCut(out): AN OPPONENT DRIVE ENDS WHEN THE HALF OR THE GAME RUNS OUT. Called by oppDrive right after simOpp, before the drive's stats, score or clock are touched, so the report screen and the banner both get it.
   timeLeft = the seconds to the next hard stop: first half = G.clock minus the halftime line (qLen*2), second half = G.clock (the end of the game); the quarter lines are not stops. Overtime is not limited (as before).
   If the drive's plays (out.plt) fit in timeLeft nothing changes. Otherwise: play i starts at S_i = the sum of plt before it. The first play is always played in full. If the LAST play (the kick, the touchdown, the turnover) starts with time left (S_last < timeLeft) the drive counts as rolled and its clock cost is capped at timeLeft.
   Else the drive is CUT after the first play whose end S_i+plt_i reaches timeLeft: later plays are dropped (log, plt, pl, plays, yd, spEnd), the rolled result does not happen (out.pts=0, out.kind/sub 'cut': no touchdown, kick or turnover counted) and the clock cost is exactly timeLeft.
   out.stop = the clock value the drive ends on (the halftime line, or 0), so oppDrive lands on it exactly (no float drift) and the existing halfDue()/timeUp() paths take over. out.cut = 1 and out.endOf = 'half'|'game' only for a cut drive. */
function odCut(out){
 if(!G||G.ot||!Array.isArray(out.plt)||!Array.isArray(out.pl)||!out.pl.length||out.plt.length!==out.pl.length)return out; /* no plays (the __ODOFF switch, or odApply failed): the old numbers stay */
 const h=G.qLen*2,line=G.half||G.clock<=h?0:h,left=G.clock-line,P=out.plt,n=P.length;
 if(!(left>0))return out;
 let sum=0;for(let i=0;i<n;i++)sum+=P[i];
 if(sum<left)return out;                                            /* plenty of time: identical to before */
 const Sl=sum-P[n-1];
 if(Sl<left){P[n-1]=+(left-Sl).toFixed(2);out.time=left;out.stop=line;return out} /* the last play starts with time left: the drive counts, its clock cost is capped */
 let S=0,i=0;for(;i<n-1;i++){if(S+P[i]>=left)break;S+=P[i]}         /* the first play whose end reaches timeLeft */
 const pl0=out.pl[0].sp,spE=clamp(Math.round(out.pl[i+1].sp),0,100);
 out.log=out.log.slice(0,i+1);out.plt=P.slice(0,i+1);out.plt[i]=+(left-S).toFixed(2);out.pl=out.pl.slice(0,i+1);
 out.spEnd=spE;out.yd=Math.max(0,Math.round(Math.min(spE,100)-pl0));out.plays=Math.max(1,i+1);
 out.pts=0;out.kind='cut';out.sub='cut';out.next=25;out.time=left;out.stop=line;out.cut=1;out.endOf=line>0?'half':'game';
 out.text=out.plays+(out.plays===1?' PLAY':' PLAYS')+' - TIME EXPIRES. THE '+(line>0?'HALF':'GAME')+' IS OVER.';
 return out}
/* v2.14: UPGRADES MAKE THE OPPONENT'S DRIVES BEHAVE AS IF THE LEVEL WERE HIGHER. upSpent() = the credits spent on the ratings that decide the opponent's drives: RUNNING BK, O-LINE and DEFENSE (S.r.rb, S.r.ol, S.r.def) and the roster's QB arm and accuracy and WR1, WR2, WR3 speed and catching (S.ro, if it exists; it is never created here). TE and kicker are not counted. A rating v has cost the sum of upCost(r) for r = 4 .. v-1 (4 = 0, 5 = 3, 6 = 7, 7 = 12, 8 = 17, 9 = 23, 10 = 30); 4 or less counts 0. Worked out from the current ratings at every drive; nothing is saved. */
const UPSHIFT=4.5; /* levels of extra difficulty per 100 credits spent */
const UPCAP=6;     /* the most extra levels the upgrades can add */
/* v2.25 RELIEF (Standard league option S.stx.relief = 1, EASIER GAMES FOR A WEAK TEAM): teamPower() may go below 0 and the shift below 0. One place to tune: */
const RELIEF_SLOPE=10;  /* v2.28: was 4.5 (bots chat measurement).  levels of EASIER play per 100 credits-equivalent below the league average (the same as UPSHIFT to start) */
const RELIEF_CAP=-3;    /* the most extra levels of relief (a negative shift) */
function upSpent(){
 const one=v=>{let t=0;for(let r=4;r<v;r++)t+=upOld(r);return t},o=S.ro;let t=one(S.r.rb)+one(S.r.ol)+one(S.r.def);
 if(o){t+=one(o.qb.arm)+one(o.qb.acc);for(let i=0;i<3;i++)t+=one(o.wr[i].spd)+one(o.wr[i].cat)}
 return t}
/* v2.24: teamPower() = the ONE number the opponent's difficulty shift reads (credits-equivalent). Simple leagues (NFL, college, anything that is not Standard): exactly upSpent(), the same code as before (the AI teams sit at rating 4 = 0 credits, so "above the league" and "credits spent" are the same). Standard league: my team above the AVERAGE of the other 7 teams, in credits, never below 0 (std.js stdPower). Worked out fresh at every drive; nothing is saved. */
function teamPower(){return S&&S.std?stdPower():upSpent()}
/* v2.25: the opponent's shift in levels = the ONE place teamPower() is turned into levels. Zero or above: as in v2.24 (UPSHIFT x teamPower / 100, at most UPCAP). Below zero (only with RELIEF ON in a Standard league, otherwise teamPower is never negative): RELIEF_SLOPE x teamPower / 100, at least RELIEF_CAP. */
function upShift(){const t=teamPower();return t>=0?Math.min(UPCAP,UPSHIFT*t/100):Math.max(RELIEF_CAP,RELIEF_SLOPE*t/100)}
/* v1.59: the punt starts from where their drive stalled, so a short field for them means a long way back for you and the reverse (v3.27: a function, the field goal out of range punts too) */
function oppPunt(plays,start){const yd=ri(0,22),line=Math.min(start+yd,92),land=line+ri(34,46),next=land>=100?20:clamp(100-land+ri(0,8),5,60);
 return{pts:0,next,kind:'pt',sub:'punt',yd,text:plays+' PLAYS - PUNT TO YOUR '+next+'. YOUR D HELD'}}
function simOpp(start,call){
 const o=G.opp,edge=o.off-S.r.def,fb=(start-25)*(start>25?.0100:.0075),fbF=(start-25)*(start>25?.0033:.0025); /* v1.59: where the drive starts matters about twice as much for scoring; v1.95: a good start (past their own 25) is worth about a third more (.0100 TD and .0033 FG per yard); a bad start is unchanged */
 const k=DK()-EVEN; /* v1.53: difficulty also moves the opponent's scoring drives. v2.65: shifted by EVEN (df.js): level 5 is now even, not 'unchanged' */
 /* v1.55: a better opponent offense: higher base chances, a steeper rating edge, a two-minute drill when it trails late and clock-killing when it leads */
 const late=G.clock<=G.qLen*1.2,trail=G.op<G.me,lead=G.op>G.me;
 const ha=G.home===false?.025:G.home===true?-.025:0; /* v1.56: the opponent scores a little less on your field */
 const sh=upShift(); /* v2.25: upShift() (v2.24: min(UPCAP, UPSHIFT x teamPower / 100)); v2.24: teamPower() is the only input (was upSpent()); v2.14: upgrades count as extra levels in the opponent's touchdown chance (a default team has sh = 0) */
 let pTD=clamp(.32+edge*.052+fb+.03*(k+sh)+ha+(late&&trail?.06:0),.08,.75),pFG=clamp(.15+edge*.008+.006*k+fbF,.07,.3),pTO=clamp(.095-edge*.012-.008*k,.03,.2);
 if(call){const f=dcFactors(call.sch,call.style,late&&trail);pTD=clamp(pTD*f[0],.08,.75);pFG=clamp(pFG*f[1],.07,.3);pTO=clamp(pTO*f[2],.03,.2)} /* v1.83: CALL YOUR DEFENSE, only with a called scheme; the same clamps as above */
 /* v1.95: the clock. A scoring drive needs time: with less than TMIN seconds left in the half (or the game) the odds of a touchdown or field goal fall off fast (6 s left is about 1.2% of normal; 0 s is zero). Overtime has its own clock and is not limited. Applied after the clamps above on purpose so the .08 floor cannot bring the odds back. */
 {const left=G.ot?1e9:G.half||G.clock<=G.qLen*2?G.clock:G.clock-G.qLen*2,TMIN=Math.max(18,G.qLen*.176);
  if(left<TMIN){const f=Math.pow(Math.max(0,left)/TMIN,4);pTD*=f;pFG*=f}}
 const r=Math.random(),time=G.qLen*rnd(.22,.45)*(late&&lead?1.3:late&&trail?.8:1),plays=ri(3,9);let out;
 if(r<pTD){const pts=Math.random()<oppXp()?7:6;out={pts,next:25,kind:'td',sub:'td',yd:Math.round(100-start),text:plays+' PLAYS, '+Math.round(100-start)+' YDS - TOUCHDOWN! (+'+pts+')'}}
 else if(r<pTD+pFG){ /* v3.27: where the drive stalls (spot), the distance from there, and kMake with their kicker and their along wind (x.95: they aim a little worse than perfect); past their range the drive punts instead */
  const spot=Math.min(start+ri(20,55),90),dist=Math.max(18,117-spot),kk=oppK(),pm=kMake(dist,kk.acc,kk.rng,false,windAl(true))*.95;
  if(pm<=0)out=oppPunt(plays,start);
  else if(Math.random()<pm)out={pts:3,next:25,kind:'fg',sub:'fg',yd:spot-start,text:plays+' PLAYS - FIELD GOAL IS GOOD (+3)'};
  else out={pts:0,next:clamp(100-spot+7,20,70),kind:'pt',sub:'fgm',yd:spot-start,text:plays+' PLAYS - FIELD GOAL MISSED!'}}
 else if(r<pTD+pFG+pTO){const yd=ri(5,40),spot=Math.min(start+yd,95);out={pts:0,next:clamp(100-spot+ri(0,10),5,80),kind:'to',sub:'to',yd,text:plays+' PLAYS - TURNOVER! YOUR D DELIVERED'}}
 else out=oppPunt(plays,start);
 out.time=time;out.plays=plays;out.p=[pTD,pFG,pTO];
 /* v2.13: the plays behind the roll and a clock that follows them; the outcome above is untouched, and if this throws the old numbers stay */
 if(!window.__ODOFF)try{odApply(out,{start,edge,k,late,trail,lead,style:call?call.style:null,qLen:G.qLen})}catch(e){window.__oderr=(window.__oderr||[]).concat(String(e&&e.stack||e))}
 return out}
/* ---------- v2.29 NEW OPPONENT DRIVES (TEST): the lg-drive simulator plays the opponent's drives ----------
   OFF for every game unless S.stx.drv === 1 (SETTINGS, "NEW OPPONENT DRIVES (TEST)") or the harness sets window.__DRV = 1 (window.__DRV = 0 forces it off). With it OFF nothing here runs: simOpp, odApply and odCut are untouched.
   simOppDrv(start,call) builds ctx from the game, runs LGD.simDrive with a seeded stream and returns the same object simOpp + odApply + odCut return, so oppDrive, the play-by-play screen, the clock, G.ost and the cut tag work as before. */
/* v2.41: OPPONENT DRIVES NEW / CLASSIC. The mark lives on the save (S.stx.drv: 1 = NEW, 0 or missing = CLASSIC), set to 1 when a league, season or install starts from v2.41; a game remembers the mode it STARTED in (G.drv, rides in the snapshot) and keeps it until it ends. window.__DRV still overrides. */
const drvPref=()=>!!(S&&S.stx&&S.stx.drv===1);
function drvOn(){const v=window.__DRV;if(v===1||v===true)return true;if(v===0||v===false)return false;if(G&&(G.drv===0||G.drv===1))return G.drv===1;return drvPref()}
function drvSet(on){S.stx=Object.assign({},S.stx,{drv:on?1:0});try{save()}catch(e){}lnXMark(S);return S.stx.drv}
const drvSeedNew=()=>Math.floor(Math.random()*4294967296)>>>0;
/* the stream of ONE opponent drive: the game seed mixed with the drive number (G.ost.dr), so the same game position always gives the same drive */
function drvMix(seed,n){let h=((seed>>>0)^Math.imul((n|0)+1,0x9E3779B1))>>>0;h^=h>>>16;h=Math.imul(h,0x85ebca6b)>>>0;h^=h>>>13;h=Math.imul(h,0xc2b2ae35)>>>0;h^=h>>>16;return h>>>0}
function drvRng(){if(!(typeof G.dseed==='number'&&isFinite(G.dseed)))G.dseed=drvSeedNew(); /* a game that began with the switch off (or an old snapshot) gets its seed at the first new drive */
 return LGE.mulberry32(drvMix(G.dseed,G.ost.dr))}
/* ctx for LGD.simDrive, from the game's own numbers (the same ones simOpp reads) */
function drvCtx(start,call){
 const h=G.qLen*2,line=G.half||G.clock<=h?0:h;
 /* v2.37: team styles. offense.style = the opponent's record (null = default), defense.style = my team's (where blitz is read). With a call: the drive style comes from the record's `tend` (dcPickStyle already
    chose call.style) and the offense record goes in with pass:0, so the tendency is not counted twice; without a call the record's pass counts and driveStyle stays null. */
 const so=styOpp(),sd=styMine(),oSty=so?(call?Object.assign({},so,{pass:0}):so):null;
 return{offense:{off:G.opp.off,style:oSty},defense:{def:S.r.def,style:sd},  /* no-edge numbers of a hand-played game, as simOpp: edge = the opponent's off minus my def */
  start,qLen:G.qLen,clockGame:G.clock,clockHalf:G.ot?undefined:G.clock-line,diff:G.op-G.me,ot:!!G.ot,   /* v3.60: my timeouts in use = more clock for the drive */
  home:G.home===true?-1:G.home===false?1:0,                       /* home flag from the OPPONENT's side: simOpp's +.025 when G.home === false */
  timeouts:{off:0,def:(G.to&&toIsOn()&&!OL.on&&!G.online)?Math.max(0,G.to.me|0):0}, /* v2.59: lg-drive 1.5 reads MY timeouts (def) to decide whether the other side can kneel the game out */
  tilt:{k:DK()-EVEN,sh:upShift(),call:call?{id:DC_LIKE[defId(call.sch)]||defId(call.sch),family:DC_FAM[defId(call.sch)],style:call.style}:null},
  driveStyle:so&&call?call.style:null,keepPlays:true}}
function simOppDrv(start,call){
 const ctx=drvCtx(start,call),d=LGD.simDrive(ctx,drvRng()),L=d.plays||[],sub=d.sub,n0=L.length;
 const out={pts:d.pts,next:d.next,kind:d.kind,sub:sub,time:d.time,drv:1};
 if(d.tag){out.tag=d.tag;out.tags=d.tags}if(d.kneels)out.kneels=d.kneels; /* v2.59: lg-drive 1.5: TWO-MINUTE DRILL, KNEEL, GO FOR IT, FIELD GOAL TO TIE / TO TAKE THE LEAD, MILKING THE CLOCK */
 G.dsim=1;
 const last=L[n0-1],lostDowns=sub==='to'&&last&&last.res!=='int'&&last.res!=='fum';
 /* a punt's gross length is not returned by the simulator: it is inferred from where the ball goes to the other team (display text only; the result and the spot are the simulator's) */
 const m={land:0,pyd:0,fgok:sub==='fg'};
 if(sub==='punt'&&last){if(d.next===20&&last.sp>=54){m.land=100}else{const len=clamp(100-d.next+4-last.sp,34,46);m.land=last.sp+len;m.pyd=len}}
 const pl=L.map(p=>Object.assign({u:0,dist:p.ty==='fg'?Math.round(117-p.sp):0},p));
 out.log=pl.map((p,i)=>odText(p,m)+(lostDowns&&i===n0-1?' - TURNED OVER ON DOWNS':''));
 out.pl=pl.map((p,i)=>({dn:p.dn,tg:p.tg,sp:p.sp,desc:odDesc(p,m)+(lostDowns&&i===n0-1?' - turned over on downs':''),fd:!!p.fd,td:!!p.td,bad:p.res==='int'||p.res==='fum'||(lostDowns&&i===n0-1)}));
 /* game seconds per play: the simulator's own, the last one trimmed so they add up to the drive's clock cost (a play that is capped by the half or the game end) */
 const plt=pl.map(p=>+(+p.t||0).toFixed(2));
 if(n0){let s0=0;for(let i=0;i<n0-1;i++)s0+=plt[i];plt[n0-1]=+Math.max(.1,d.time-s0).toFixed(2)}
 out.plt=plt;out.spEnd=clamp(Math.round(d.endSpot),0,100);
 out.plays=Math.max(1,pl.filter(p=>p.ty!=='punt'&&p.ty!=='fg'&&p.res!=='int'&&p.res!=='fum').length);   /* the game's own count: kicks and turnover plays are not counted */
 out.yd=d.stats.yd;
 /* where the clock lands: a cut drive ends on the halftime line or 0 (d.stop); a drive whose last play was capped by the stop lands there too (as v2.21) */
 const h=G.qLen*2,line=G.half||G.clock<=h?0:h,left=G.clock-line;
 if(d.cut){out.cut=1;out.endOf=line>0?'half':'game';out.stop=line;out.pts=0;out.kind='cut';out.sub='cut';out.next=25;out.time=left}
 else if(!G.ot&&left>0&&d.time>=left-1e-9){out.stop=line;out.time=left}
 if(d.cut)out.text=out.plays+(out.plays===1?' PLAY':' PLAYS')+(d.kneels?' - KNEEL. ':' - ')+'TIME EXPIRES. THE '+(line>0?'HALF':'GAME')+' IS OVER.';
 else if(out.kind==='td'){
  if(d.try==='two'){out.try='two';out.tryGood=!!d.tryGood;out.text=out.plays+' PLAYS, '+out.yd+' YDS - TOUCHDOWN. TRY FOR TWO: '+(out.tryGood?'GOOD.':'NO GOOD.')+' (+'+out.pts+')'}   /* v2.37: lg-drive 1.4 can go for two: pts 8 (good) or 6 (no good) */
  else{if(d.try==='xp'){out.try='xp';out.tryGood=!!d.tryGood}out.text=out.plays+' PLAYS, '+out.yd+' YDS - TOUCHDOWN! (+'+out.pts+')'}}   /* the plain extra-point line exactly as before */
 else if(sub==='fg')out.text=out.plays+' PLAYS - FIELD GOAL IS GOOD (+3)';
 else if(sub==='fgm')out.text=out.plays+' PLAYS - FIELD GOAL MISSED!';
 else if(out.kind==='to')out.text=out.plays+' PLAYS - TURNOVER! YOUR D DELIVERED';
 else out.text=out.plays+' PLAYS - PUNT TO YOUR '+out.next+'. YOUR D HELD';
 if(out.tags&&!d.cut)out.text+=' '+out.tags.slice(0,3).join(', ')+'.'; /* v2.59: the drive's situation, in the banner and the result bar */
 return out}
function oppPossession(start){REC.fresh=null;
 G.ro=0;G.sn=1;
 if(OL.on)return olHand(start); /* v1.99 PLAY A FRIEND: the other phone gets the ball */
 if(G.clock<=0){timeUp();return}
 if(halfDue())return showHalf(secondHalf);
 if(toAskDef(start))return;   /* v3.60: trailing or tied late, with timeouts: use them on defense? */
 if(dcIsOn()){dcAsk(start);return} /* v1.83: CALL YOUR DEFENSE (setting ON) asks first, then oppDrive rolls the drive */
 oppDrive(start,null)}
/* v3.60 MY TIMEOUTS ON DEFENSE (light). In the last 2 minutes of the 4th quarter or overtime, trailing or tied, with timeouts left, one question before the opponent's drive is simulated.
   YES: the drive simulator (lg-drive, not changed) plays the drive as if there were n x 35 s more on the clock and none of my timeouts (they are being used), then that time comes off the drive's cost:
   the clock is stopped after the plays that would have run it. NO: as before. */
function toAskDef(start){try{
 if(G.toAsked===G.sn+':'+start||!G.to||!toIsOn()||OL.on||G.online||G.dfo||G.exh&&false)return false;
 const h=G.qLen*2,line=G.ot?0:(G.half||G.clock<=h?0:h),tl=G.clock-line,late=G.ot||(line===0&&tl<=120);
 if(!late||!(G.to.me>0)||G.me>G.op)return false;
 G.toAsked=G.sn+':'+start;G.mode='toask';updCtl();
 let e=document.getElementById('toask');if(!e){e=document.createElement('div');e.id='toask';e.className='screen ovp';document.getElementById('app').appendChild(e)}
 e.innerHTML=`<div class="xpc"><h1 class="mh">THEIR BALL</h1><p class="tqq">Use your timeouts to stop the clock? (${G.to.me} left)</p><div class="row"><button class="btn" data-toq="1">YES</button><button class="btn alt" data-toq="0">NO</button></div></div>`;
 e.classList.add('on');e.onclick=x=>{const b=x.target.closest&&x.target.closest('[data-toq]');if(!b)return;e.classList.remove('on');e.innerHTML='';G.useTo=b.dataset.toq==='1'?G.to.me:0;
  if(dcIsOn()){dcAsk(start);return}oppDrive(start,null)};
 return true}catch(x){return false}}
/* v2.40: the opponent's timeouts. Simplest version: only a drive that ends by itself (not one the half or the game cut) with the opponent TRAILING at its start, in the last 2 minutes of a half, with the setting ON.
   Each timeout it still has takes 35 s off the drive's clock cost (the drive keeps at least 10 s), so it needs fewer ticks to do the same plays. The plays, the score and the result are the simulator's, unchanged; the engine's own timeouts are not used (it saves only 2.5 s each).
   The drive screen gets a "TIMEOUT" line (amber tag) between plays, spread over the drive; the banner text gets "TIMEOUT x n". */
const TO_SAVE=35;
function myTimeouts(s){const n0=G.useTo|0;G.useTo=0;if(!n0||!s)return;   /* v3.60: the drive is the simulator's; each timeout used stops the clock once (35 s back, the drive keeps 6 s a play) */
 const h=G.qLen*2,line=G.ot?0:(G.half||G.clock<=h?0:h),left=G.clock-line,floor=Math.min(s.time,6*Math.max(1,s.plays||1));
 const used=Math.min(n0,Math.max(1,Math.ceil((s.time-floor)/TO_SAVE)));if(!(s.time>floor))return;
 const t1=Math.max(floor,s.time-used*TO_SAVE);
 if(s.cut&&t1<left-1e-9){s.cut=0;s.kind=s.sub='punt';s.next=20;s.stop=null;s.endOf=null;s.text=s.plays+(s.plays===1?' PLAY':' PLAYS')+' - YOUR TIMEOUTS STOPPED THE CLOCK. THEY PUNT.'}
 else if(s.stop!=null&&t1<left-1e-9)s.stop=null;
 s.time=Math.min(t1,left);G.to.me=Math.max(0,G.to.me-used);s.tags=(s.tags||[]).concat('YOU USED '+used+' TIMEOUT'+(used>1?'S':''));
 if(Array.isArray(s.plt)&&s.plt.length){const tot=s.plt.reduce((a,b)=>a+b,0)||1;s.plt=s.plt.map(x=>+(x*s.time/tot).toFixed(2))}}
function oppTimeouts(s){
 if(!s||!G||!G.to||!toIsOn()||OL.on||G.online||G.ot||s.cut||s.stop!=null||!(s.time>0))return;
 const h=G.qLen*2,line=G.half||G.clock<=h?0:h,tl=G.clock-line;
 if(!(tl>0&&tl<=120&&G.op<G.me))return;
 const n=Math.min(G.to.op,Math.max(0,Math.floor((s.time-10)/TO_SAVE)));if(n<1)return;
 const t0=s.time,t1=t0-TO_SAVE*n;G.to.op-=n;s.time=t1;s.tos=n;
 if(Array.isArray(s.plt)&&s.plt.length)s.plt=s.plt.map(x=>+(x*t1/t0).toFixed(2));
 if(Array.isArray(s.pl)&&s.pl.length>1){const pl=s.pl.slice(),plt=Array.isArray(s.plt)&&s.plt.length===pl.length?s.plt.slice():null;
  for(let k=n;k>=1;k--){const i=Math.max(1,Math.min(pl.length-1,Math.round(k*pl.length/(n+1)))),nx=pl[i];
   pl.splice(i,0,{dn:nx.dn,tg:nx.tg,sp:nx.sp,desc:'Clock stopped',fd:false,td:false,bad:false,to:1});if(plt)plt.splice(i,0,0)}
  s.pl=pl;if(plt)s.plt=plt}
 if(typeof s.text==='string')s.text+=' TIMEOUT'+(n>1?' X'+n:'')+'.';
 return n}
function oppDrive(start,call){
 G.poss='opp';const pk0=PS.openG===G;PS.openG=null;let s=null;
 if(drvOn()){try{s=simOppDrv(start,call)}catch(e){s=null;window.__drverr=(window.__drverr||[]).concat(String(e&&e.stack||e))}} /* v2.29: the new drive simulator, only with the switch on; if it ever throws the old simOpp plays this drive */
 if(!s)s=simOpp(start,call);try{myTimeouts(s)}catch(e){}if(!s.drv)try{odCut(s)}catch(e){window.__oderr=(window.__oderr||[]).concat(String(e&&e.stack||e))} /* v2.21: the drive ends when the half or the game runs out (the new simulator cuts its own drives) */
 try{oppTimeouts(s)}catch(e){window.__toerr=(window.__toerr||[]).concat(String(e&&e.stack||e))}
 {const o2=G.ost;o2.dr++;o2.pl+=s.plays;o2.yd+=s.yd;if(s.kind==='td')o2.td++;else if(s.kind==='fg')o2.fg++;else if(s.kind==='to')o2.to++;else if(s.kind==='pt')o2.pt++}
 const after=()=>{
  G.clock=s.stop!=null?s.stop:Math.max(0,G.clock-s.time);if(s.pts)addSc('op',s.pts);if(s.pts)sfx('bad');if(s.kind==='to'){roar();buzz(60)} /* v2.49: a takeaway */ /* v2.21: s.stop = the halftime line or 0 when the drive ran into it (set by odCut) */
  if(G.ot&&s.pts>0){endGame();return}
  if(G.clock<=0){timeUp();return}
  if(halfDue())return showHalf(secondHalf); /* v2.21: the same call oppPossession and setPresnap make when the clock is on the halftime line */
  gsWrite({k:'me',x:s.next}); /* v2.46: the drive is decided and saved */
  startMyDrive(s.next)};
 /* v2.15: with PLAY DETAIL ON the drive is shown as a quick play-by-play (about 2 s); otherwise, and if anything goes wrong, the 2.7 s banner as before. Either way `after` does exactly what it did. */
 let shown=false;if(pbpWant(s)){try{shown=pbpShow(s,after)}catch(e){try{pbpClear()}catch(x){}}}
 if(s.kind==='cut'&&s.endOf==='game'&&!G.ot&&G.me===G.op+(s.pts||0))s.text=String(s.text).replace('THE GAME IS OVER.','TIED: OVERTIME IS NEXT.');   /* v3.60 */
 if(!shown){const go=()=>showBanner('OPPONENT DRIVE',call?s.text+'\n'+dcLine(call):s.text,2.7,after,G.oc.c);
  /* v2.20: the park shot comes before this banner. When the play-by-play screen shows instead (above) there is no shot here: that screen covers the change of possession, and the shot runs after it, at startMyDrive. The opening drive of a game that starts on defense already had its shot (PS.openG). */
  if(pk0)go();else parkRun(go)}}
/* ---------- v2.15 PLAY-BY-PLAY: the opponent's drive as a quick list (a DOM overlay over the game screen; the numbers are simOpp's, it only shows them) ----------
   Shown only with PLAY DETAIL ON (hp.js), never online (olHand does not come here), never with window.__PBPOFF. PBP_MS = the whole screen in ms.
   Timing: n lines, one every step = clamp(PBP_MS*.75/n, 90, 300) ms, then the result stays until the player goes on. SKIP or a tap jumps to the end;
   reduced motion shows the end at once. v2.21: NOTHING goes on by itself: the screen stays on the result bar with CONTINUE until the player taps CONTINUE (or anywhere), also on a hidden page. Leaving the game removes it and clears the timers. Nothing here is saved. */
const PBP_MS=2000;
const PBP={on:0,g:null,s:null,done:null,i:0,fin:0,tm:0,wd:0,cum:0,n:0,dn:0};
const pbpWant=s=>!window.__PBPOFF&&!OL.on&&!!G&&!!GMD&&dtIsOn()&&!!s&&Array.isArray(s.pl)&&s.pl.length>0;
const pbpT=x=>{x=Math.max(0,Math.round(x));return Math.floor(x/60)+':'+String(x%60).padStart(2,'0')};
const pbpPl=n=>n+(n===1?' play':' plays');
function pbpClear(){clearTimeout(PBP.tm);clearInterval(PBP.wd);PBP.tm=0;PBP.wd=0;PBP.on=0;PBP.g=null;PBP.s=null;PBP.done=null;
 const e=document.getElementById('pbp');if(e){e.classList.remove('on','big');e.innerHTML=''}}
function pbpShow(s,done){
 pbpClear();const e=$('pbp');if(!e)return false;
 PBP.on=1;PBP.g=G;PBP.s=s;PBP.done=done;PBP.i=0;PBP.fin=0;PBP.cum=0;PBP.n=s.pl.length;G.mode='pbp';updCtl();
 const big=innerHeight>=640,me=S.name,op=G.opp.name,c1=myC().c,c2=G.oc.c,L=s.pl;
 e.classList.toggle('big',big);
 e.innerHTML=`<div class="ph" role="group" aria-label="Their drive"><span class="tm"><i style="background:${c1}"></i><b>${hmEsc(abbr(me))}</b><em class="us" id="pbS1">${G.me}</em></span><span class="tm"><i style="background:${c2}"></i><b>${hmEsc(abbr(op))}</b><em id="pbS2">${G.op}</em></span><span class="ptt">THEIR DRIVE</span><button type="button" class="pbtn" id="pbGo">SKIP</button></div>`+
  `<div class="pls" id="pbL" aria-live="off"></div>`+
  `<div class="ys" id="pbY"><span class="ez l" style="background:${c2}"><b>${hmEsc(abbr(op))}</b></span><span class="ez r" style="background:${c1}"><b>${hmEsc(abbr(me))}</b></span>${[...Array(11)].map((_,k)=>`<u style="left:${(10+k*10)/120*100}%"></u>`).join('')}<span class="yb" id="pbYB"></span><span class="dm" id="pbDM"></span></div>`+
  `<div class="rb" id="pbR"></div>`;
 e.classList.add('on');
 const l=$('pbL');l.style.flex='1 1 0';l.style.height='';const rh=big?44:28,h=l.clientHeight,k=Math.max(1,Math.min(Math.floor((h+2)/(rh+2)),L.length));l.style.flex='none';l.style.height=(k*(rh+2)-2)+'px'; /* as many whole rows as fit; v3.51: but no more than the drive has (on a tall screen the block stays centered) */
 pbpBall(-1);pbpBar();
 try{$('pbGo').focus({preventScroll:true})}catch(x){}
 PBP.wd=setInterval(pbpWatch,100);
 const rm=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
 if(rm)pbpAll(); /* v2.21: reduced motion shows the final state at once and waits for CONTINUE (no timer) */
 else{const n=L.length,step=clamp(PBP_MS*.75/n,90,300);PBP.step=step;PBP.tm=setTimeout(pbpLine,step)}
 return true}
function pbpRow(p,i,last){
 const chip=p.dn+'&'+(100-p.sp<=p.tg?'GOAL':p.tg),spot=p.sp<=50?'Own '+Math.round(p.sp):'Your '+Math.round(100-p.sp);
 const tag=p.to?'<span class="tg a">TIMEOUT</span>':p.td?'<span class="tg t">TOUCHDOWN</span>':p.bad?'<span class="tg b">TURNOVER</span>':p.fd?'<span class="tg f">1ST DOWN</span>':'';
 return`<div class="pr${last?' new':''}"><span class="dn">${chip}</span><span class="sp">${sc(hmEsc(spot))}</span><span class="ds">${sc(hmEsc(p.desc))}</span>${tag}</div>`}
function pbpBall(i){ /* i = the last line shown (-1 = none yet): the ball is where that play ended */
 const s=PBP.s,L=s.pl,st=L[0].sp;let x=st;if(i>=0)x=i+1<L.length?L[i+1].sp:(s.kind==='td'?100:s.spEnd);x=clamp(x,0,100);
 const yb=$('pbYB'),dm=$('pbDM');if(!yb||!dm)return;
 yb.style.left=(10+Math.min(st,x))/120*100+'%';yb.style.width=Math.abs(x-st)/120*100+'%';dm.style.left=(10+x)/120*100+'%'}
function pbpBar(){
 const e=$('pbR');if(!e)return;const s=PBP.s;
 if(!PBP.fin){const n=Math.min(PBP.i,s.plays);e.innerHTML=`<span class="ln">${sc('Drive time '+pbpT(PBP.cum)+' · '+pbpPl(n))}</span>`;return}
 const k=s.sub,t=pbpT(s.time),n=pbpPl(s.plays);let tag,col,line;
 if(k==='td'){tag='TOUCHDOWN +'+s.pts;col='g';line=n+', '+s.yd+' yds, drive time '+t+(s.try==='two'?(s.tryGood?'. Try for two: good':'. Try for two: no good'):'')}   /* v2.37: the try for two is told on the result bar */
 else if(k==='fg'){tag='FIELD GOAL +'+s.pts;col='g';line=n+', '+s.yd+' yds, drive time '+t}
 else if(k==='cut'){const tied=s.endOf==='game'&&!G.ot&&G.me===G.op+(s.pts||0),tt=s.tags&&s.tags.length&&!s.kneels?s.tags.slice(0,3).join(', ')+' · ':'';tag=tied?'TIED · OVERTIME':s.kneels?'KNEEL':'TIME EXPIRES';col='a';line=tt+n+', drive time '+pbpT(Math.ceil(s.time-1e-6))+'. '+(s.endOf==='half'?'The half is over.':tied?'Overtime is next.':'The game is over.')} /* v2.21: the drive ran out of clock; nothing scored. v3.60: a tie says OVERTIME; the label first, one period; the drive time is the time that was left */
 else if(k==='fgm'){tag='NO GOOD';col='a';line=n+', kick missed, your ball at your '+s.next+', drive time '+t}
 else if(k==='punt'){tag='YOUR D HELD';col='a';line=n+', punt to your '+s.next+', drive time '+t}
 else{tag='TURNOVER';col='a';line=n+', ball to you at your '+s.next+', drive time '+t}
if(s.tags&&s.tags.length&&k!=='cut')line+='. '+s.tags.slice(0,3).join(', '); /* v2.59 */
 e.innerHTML=`<span class="tg ${col}">${tag}</span><span class="ln">${hmEsc(line)}</span><span class="scl">${hmEsc(abbr(S.name))} ${G.me}, ${hmEsc(abbr(G.opp.name))} ${G.op+s.pts}</span>`}
function pbpLine(){
 if(!PBP.on||PBP.fin)return;const s=PBP.s,L=s.pl,i=PBP.i,l=$('pbL');if(!l)return;
 const old=l.querySelector('.new');if(old)old.classList.remove('new');
 l.insertAdjacentHTML('beforeend',pbpRow(L[i],i,true));while(l.children.length>60)l.removeChild(l.firstChild);
 PBP.cum+=(s.plt&&s.plt[i])||0;PBP.i=i+1;pbpBall(i);
 if(PBP.i<L.length){pbpBar();PBP.tm=setTimeout(pbpLine,PBP.step)}
 else pbpFinal()} /* v2.21: the last line is in: stay, result bar and CONTINUE, until the player taps */
function pbpFinal(){
 PBP.fin=1;const l=$('pbL');if(l){const o=l.querySelector('.new');if(o)o.classList.remove('new')}
 const b=$('pbGo');if(b)b.textContent='CONTINUE';
 const s=PBP.s;const e2=$('pbS2');if(e2)e2.textContent=''+(G.op+s.pts);pbpBar()}
function pbpAll(){ /* every line, the strip and the result at once */
 clearTimeout(PBP.tm);const s=PBP.s,L=s.pl,l=$('pbL');if(!l)return;
 l.innerHTML=L.map((p,i)=>pbpRow(p,i,false)).join('');PBP.i=L.length;PBP.cum=s.time;pbpBall(L.length-1);pbpFinal()}
function pbpSkip(){if(!PBP.on||PBP.fin)return;pbpAll()} /* v2.21: jumps to the final state and waits there */
function pbpGo(){
 if(!PBP.on)return;const fn=PBP.done,g=PBP.g;pbpClear();
 if(g!==G||!G)return;try{fn&&fn()}catch(e){window.__pbperr=(window.__pbperr||[]).concat(String(e&&e.stack||e));if(G&&G.mode==='pbp')G.mode='banner'}}
function pbpBtn(){if(!PBP.on)return;if(PBP.fin)pbpGo();else pbpSkip()}
function pbpWatch(){ /* left the game, or something else took over: remove the screen and go no further */
 if(!PBP.on)return;const ap=document.getElementById('app');
 if(G!==PBP.g||!G||G.mode!=='pbp'||!ap||!ap.classList.contains('gm'))pbpClear()}
(function(){const e=document.getElementById('pbp');if(!e)return;
 /* v2.21: a tap anywhere: while lines come it jumps to the end (on pointerdown); once the result shows, a tap (on click) goes on. The click that follows a skipping pointerdown is ignored, so one tap never does both. */
 e.addEventListener('pointerdown',x=>{PBP.dn=0;if(x.target.closest&&x.target.closest('button'))return;if(PBP.on&&!PBP.fin){PBP.dn=1;pbpSkip()}});
 e.addEventListener('click',x=>{if(x.target.closest&&x.target.closest('#pbGo')){pbpBtn();return}if(PBP.dn){PBP.dn=0;return}if(PBP.on&&PBP.fin)pbpGo()});
 document.addEventListener('keydown',x=>{if(!PBP.on)return;if(x.key==='Escape'||x.key==='Enter'||x.key===' '){x.preventDefault();x.stopImmediatePropagation();pbpBtn()}},true);
})(); /* v2.21: no visibilitychange handler any more: a hidden page no longer goes on by itself, the report is still there when the player comes back */
function startMyDrive(x){
 G.ro=0;G.los=x;G.down=1;G.fd=Math.min(100,x+10);G.bd=0;formation();G.poss='me';
 parkRun(()=>showBanner('YOUR BALL','OWN '+x,.9,setPresnap,null,true))} /* v2.20: the park shot, then the banner */
function timeUp(){if(G.me===G.op&&!G.ot)startOT();else endGame()}
function startOT(){if(OL.on&&olOT())return;G.ot=true;G.clock=60;G.los=25;G.down=1;G.fd=35;G.bd=0;G.rev=null;formation();showBanner('OVERTIME','SUDDEN DEATH: THE FIRST SCORE WINS. YOU GET THE BALL FIRST, AT YOUR 25.\n1:00 ON THE CLOCK. STILL TIED AFTER THAT: A TIE.',4,setPresnap,'#ffd400')}   /* v3.60: the real rules, said once */

/* ---------- kicks ---------- */
/* v1.60: field goal / extra point formation: nine blockers on the line (five linemen, a tight end on each side), a holder and the kicker behind them; the defense stacks the line with two gunners and two deep men */
function kickFormation(kl,blk){
 const cl=x=>Math.min(x,109),L=[-6,-4.5,-3,-1.5,0,1.5,3,4.5,6];
 G.ol=[-3,-1.5,0,1.5,3].map(o=>mk('OL',kl-1,20+o));
 G.qb=mk('QB',kl-7,20);
 G.recs=[mk('WR',kl-1.8,20-6,{n:1,nm:S.names.wr[0]}),mk('WR',kl-1.8,20+6,{n:2,nm:S.names.wr[1]}),mk('WR',kl-1,20+4.5,{n:3,nm:S.names.wr[2]}),mk('K',kl-8.5,21.5,{n:4,nm:S.names.k||'KICKER'}),mk('TE',kl-1,20-4.5,{n:5,nm:S.names.te||'TE'})];
 G.dl=[17.5,19.5,21.5,23.5].map(y=>mk('DL',cl(kl+1.2),y));
 G.lb=[14.5,20.5,25.5].map(y=>mk('LB',cl(kl+1.4),y));
 G.db=[mk('DB',cl(kl+1.8),12.5),mk('DB',cl(kl+1.8),27.5),mk('DB',cl(kl+17),18),mk('DB',cl(kl+17),22)];
 if(blk){G.db[2].x=cl(kl+1.5);G.db[2].y=9;G.db[3].x=cl(kl+1.5);G.db[3].y=31} /* v3.28: a BLOCK call: the two deep men come up on the line too (drawn after the snap only; the kick screen does not show the field) */
 G.ol.forEach((e,i)=>dress(e,'me',i));dress(G.qb,'me',0);G.recs.forEach((e,i)=>dress(e,'me',i));[G.dl,G.lb,G.db].forEach(a=>a.forEach((e,i)=>dress(e,'op',i)));
 G.defs=[...G.dl,...G.lb,...G.db];G.rush=[]}
/* ---------- v3.27 KICKING BATCH 1 ----------
   kMake(dist,acc,rng,xp,al) = the chance of a make with perfect aim, perfect wind correction and exactly the minimum power, from kickFire's own physics (maxR = 40 + 3.5*rng + al, al = the tail wind in yards; sigma as in kickFire; the miss spread g has sd 1; a kick is good when |off| <= 3.5, so the chance is 2*Phi(3.5/sigma)-1 = erf(3.5/(sigma*sqrt2))). 0 past the range. */
const kErf=x=>{const s=x<0?-1:1;x=Math.abs(x);const t=1/(1+.3275911*x),y=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-.284496736)*t+.254829592)*t*Math.exp(-x*x);return s*y};
function kMake(dist,acc,rng,xp,al){const R=40+3.5*rng+(al||0);if(dist>R)return 0;const sg=(.59+(10-acc)*.13)*(dist/30)*(1+.4*dist/R)*(xp?.5:1);return kErf(3.5/(sg*Math.SQRT2))}
/* THE GAME'S WIND: G.wind={c,a} set once at kickoff (c = crosswind, a = along the field), x1.5 in a rain game (c max 9, a max 6). It rides in the snapshot. Online games keep the old per-kick crosswind and no along wind. */
function windNew(){let c=Math.round(rnd(-6,6)*2)/2,a=Math.round(rnd(-4,4)*2)/2;if(wxRain()){c=clamp(Math.round(c*1.5*2)/2,-9,9);a=clamp(Math.round(a*1.5*2)/2,-6,6)}return{c,a}}
/* the along wind for a kick, + = at the back of the kicking team. Teams switch ends every quarter: +a in quarters 1 and 3 (and overtime), -a in 2 and 4, for MY kicks; the opponent's sign is the opposite. */
function windAl(opp){if(!G||!G.wind||OL.on||G.online)return 0;const q=qLbl(G),f=(q==='Q2'||q==='Q4')?-1:1;return(opp?-1:1)*f*G.wind.a}
const kRange=()=>40+3.5*RO().k.rng+windAl();
function windTxt(){if(!G||!G.wind||OL.on||G.online)return'';const c=G.wind.c,a=windAl(),p=[];
 if(c)p.push('WIND '+Math.round(Math.abs(c)*1.5)+' MPH '+(c<0?'LEFT':'RIGHT'));
 if(a)p.push(Math.round(Math.abs(a)*1.5)+' MPH '+(a>0?'AT YOUR BACK':'IN YOUR FACE'));return p.join(', ')}
/* the opponent's kicker: the game carries only the team's off and def numbers, so a kicker of 5 and 5 unless the opponent has his own */
/* v3.27: the opponent's extra point: .90 + .008 * kicker accuracy (5 = .94; it was a flat .93) */
const oppXp=()=>.90+.008*oppK().acc;
const oppK=()=>{const k=G&&G.opp&&G.opp.k;return k&&gsNum(k.acc)&&gsNum(k.rng)?k:{acc:5,rng:5}};
/* ---------- v3.28 KICKING BATCH 2, PART 1: THE RUSH METER and THE BLOCK CALL ----------
   The meter (G.ka.rt, seconds) runs while the finger is down on the kick screen. It is full after KRUSH_T seconds (FG 1.6, XP 2.0; a BLOCK call fills 30% faster). Each 0.1 s held past full adds 5% block chance (cap 40%); a BLOCK call adds a flat 6% even on a quick kick. The defense's call (SAFE or BLOCK) is made when the kick screen opens: 15%; 30% when the kick would tie or take the lead in the last half quarter; 25% when the kick is 45 yd or more; halved after a fake and again after a second one. */
const KRUSH_T={fg:1.6,xp:2.0},KBLK_FAST=1.3,KBLK_FLAT=.06,KBLK_CAP=.40;
function kBlockChance(type,dist){const q=G.qLen,pts=type==='xp'?1:3;let p=.15;
 if(!G.ot&&G.clock<=q/2&&G.me<=G.op&&G.me+pts>=G.op)p=Math.max(p,.30);
 if(type==='fg'&&dist>=45)p=Math.max(p,.25);
 return p*Math.pow(.5,Math.min(2,G.fakes|0))}
const kRushT=a=>KRUSH_T[a.type==='xp'?'xp':'fg']/(a.kd==='BLOCK'?KBLK_FAST:1);
const kBlockP=a=>Math.min(KBLK_CAP,Math.max(0,(a.rt||0)-kRushT(a))/.1*.05)+(a.kd==='BLOCK'?KBLK_FLAT:0);
/* ---------- v3.28 FAKE FIELD GOAL: one live snap from the kick formation. The holder (QB at los-7) has the ball; the TE runs a flat (4 yd to his side), WR3 an out at 5; the other receivers and the kicker block. The defense is the block call, drawn on this snap: SAFE = the two gunners cover the TE and WR3 man to man, the two deep men stay deep, the other seven rush; BLOCK = all eleven rush. Tap the holder to run with him (the DRAW's runner code). ---------- */
function fakeAssign(){
 const kd=G.fake.kd,te=G.recs[4],w3=G.recs[2];G.cover=[];G.zone=[];G.rush=[];G.bjs=null;
 if(kd==='BLOCK'){G.rush=G.defs.slice();return}
 const gs=[G.db[0],G.db[1]].sort((a,b)=>a.y-b.y),rs=[te,w3].sort((a,b)=>a.y-b.y);
 G.cover.push([gs[0],rs[0]],[gs[1],rs[1]]);
 G.zone.push([G.db[2],{dep:16,y:10,w:10}],[G.db[3],{dep:16,y:30,w:10}]);
 G.rush=[...G.dl,...G.lb]}
function fakeKeep(){ /* a tap on the holder: he runs (the DRAW's handoff code, with the holder as the runner) */
 const p=G.play;if(!G.fake||!p||p.phase!=='back'||p.dr||p.thrown)return;
 p.rn={name:'FAKE FG',k:'dive',c:3,hole:{x:G.los+4,y:G.qb.y},stage:'hole'};p.dr={rb:G.qb,hand:0};p.ci=3;drawHand(p)}
function doFake(){
 const l=G.los,kd=Math.random()<kBlockChance('fg',fgDist())?'BLOCK':'SAFE';G.fakes=(G.fakes|0)+1; /* the first fake still faces the full chance; later calls are halved */
 kickFormation(l,kd==='BLOCK');
 for(const r of G.recs){r.x0=r.x;r.y0=r.y;delete r.yb;r.pi=0;r.cont=false;r.route='block';r.path=[]}
 const te=G.recs[4],w3=G.recs[2];
 te.route='flat';te.path=[{x:te.x+1.5,y:te.y-4}];
 w3.route='out';w3.path=[{x:w3.x+6,y:w3.y},{x:w3.x+6,y:w3.y+6}];
 G.fake={kd};G.rn=null;G.def=G.look={id:'kfk',name:'FAKE FG - KICK D: '+kd,fam:'P',hi:1,lbw:0,dbw:0,p:[],lb:[],db:[],names:[]};
 snap('pass')}
function startKickAim(type){
 const dist=type==='xp'?33:fgDist(),wind=(G.wind&&!OL.on&&!G.online)?G.wind.c+Math.round(rnd(-1,1)*2)/2:Math.round(rnd(-6,6)*2)/2,al=windAl();
 const kd=Math.random()<kBlockChance(type,dist)?'BLOCK':'SAFE';
 kickFormation(type==='xp'?110-dist+7:G.los,kd==='BLOCK');
 G.ka={type,dist,wind,al,kd,rt:0,maxR:40+RO().k.rng*3.5+al};G.mode='kickaim';ctrl.kaim=null;updCtl();
 if(kicksAuto()&&!(G.tut&&TUT.on))autoKick()}   /* v3.41: KICKS AUTO (a setting): the kick goes at once with a fair pull; the guided drive still teaches the kick */
function kickFire(dx,dy){
 const a=G.ka;if(!a||G.mode!=='kickaim')return;
 const power=clamp(dy/140,.05,1),reach=power*a.maxR,aimOff=clamp(-dx/100,-1,1)*10;
 const g=(Math.random()+Math.random()+Math.random()-1.5)*2;
 const xpE=a.type==='xp'?.5:1; /* v1.45: extra points are easier: half the miss spread and half the wind */
 const sigma=(.59+(10-RO().k.acc)*.13)*(a.dist/30)*(1+.4*power)*xpE;
 const off=aimOff+a.wind*a.dist*.006*xpE+g*sigma;
 const short=reach<a.dist,ok=!short&&Math.abs(off)<=3.5;
 const sxk=a.type==='xp'?110-a.dist:G.los-7;
 const pb=kBlockP(a),blk=pb>0&&Math.random()<pb; /* v3.28: a blocked kick (no draw when the chance is 0, so a quick kick against SAFE is the same stream as before) */
 G.st[a.type==='xp'?'xp':'fg'][1]++;if(ok&&!blk)G.st[a.type==='xp'?'xp':'fg'][0]++;
 G.rev={n:(a.type==='xp'?'EXTRA POINT':'FIELD GOAL')+({SAFE:'',BLOCK:' VS A BLOCK TRY',RUSH:' VS A RUSH'}[a.kd]||''),l:null}; /* the LAST PLAY label after a kick; v3.60: in words, never the code name (KICK D: SAFE) */
 G.kick=blk?{type:a.type,dist:a.dist,t:0,dur:.7,ok:false,blk:1,sx:sxk,fx:sxk+2.5,fy:20+rnd(-1.5,1.5)}:{type:a.type,dist:a.dist,t:0,dur:1.5,ok,sx:sxk,fx:short?sxk+reach:110,fy:20+(short?off*reach/a.dist:off)};
 G.ka=null;ctrl.kaim=null;G.mode='kick';if(a.type==='fg'){const fl=G.fgl==='half'?G.qLen*2:0;G.clock=Math.max(fl,G.clock-5);G.fgl=null}sfx('throw')} /* v2.62: a field goal runs 5 seconds off the clock; a late kick no longer ends the half or the game by itself (the half stops at the halftime line, the game at 0) */
function doKick(type){
 if(OL.on&&OL.wd)return; /* t2: early on the field, waiting for the defense's pick */
 if(!G||G.mode!=='presnap')return;
 hnKick();
 if(type==='fg'){G.fgl=lateKick();startKickAim('fg');return}
 if(type==='fake'){if(G.down===4)doFake();return}
 const l=G.los,k={type:'punt',t:0,dur:1.8};
 if(type==='short'&&l>=50){ /* v3.27 PUNT SHORT: lands at 100 - rnd(3,14), no return; 10% (rng 7+: 7%, rng 3-: 14%) it rolls into the end zone */
  const rg=RO().k.rng,pTb=rg>=7?.07:rg<=3?.14:.10;k.sx=l-6;k.short=1;k.tb=Math.random()<pTb;k.land=k.tb?100+rnd(1,6):100-rnd(3,14);k.fx=Math.min(k.land,108);k.fy=20+rnd(-5,5);
  G.kick=k;G.mode='kick';G.clock=Math.max(0,G.clock-4);updCtl();sfx('throw');return}
 const net=clamp(34+RO().k.rng*1.7+windAl()*1.5+rnd(-5,7),24,64);
 k.sx=l-6;k.land=l+net;k.tb=k.land>=100;k.fx=Math.min(k.land,108);k.fy=20+rnd(-5,5);
 G.kick=k;G.mode='kick';G.clock=Math.max(0,G.clock-4);updCtl();sfx('throw')}
function updateKick(dt){
 const k=G.kick;k.t+=dt;const u=clamp(k.t/k.dur,0,1);
 G.bp={x:k.sx+(k.fx-k.sx)*u,y:20+(k.fy-20)*u,z:Math.sin(Math.PI*u)*(k.type==='punt'?14:7)};
 if(k.t<k.dur)return;
 G.mode='banner';G.kick=null;const l=G.los;rcKick(k,l);if(REC.arm){try{recKickEnt(k,l)}catch(e){}}
 if(k.blk){sfx('bad');if(k.type==='xp')showBanner('KICK IS BLOCKED!','NO GOOD',1.7,afterScore,'#ff6b6b');else{const st=Math.max(20,107-l);gsWrite({k:'opp',x:st});showBanner('KICK IS BLOCKED!','OPPONENT BALL - OWN '+Math.round(st),1.8,()=>oppPossession(st),'#ff6b6b')}return} /* v3.28: no return touchdowns; a field goal gives the ball over at the spot of the kick (100 - (los - 7), at least their 20) */
 if(k.type==='xp'){
  if(k.ok){addSc('me',1);sfx('td');showBanner('EXTRA POINT IS GOOD!','+1',1.6,afterScore,myC().c)}
  else{sfx('bad');showBanner('EXTRA POINT NO GOOD','',1.5,afterScore,'#ff6b6b')}
 }else if(k.type==='fg'){
  if(k.ok){addSc('me',3);sfx('td');showBanner('FIELD GOAL IS GOOD!','+3',2,afterScore,myC().c)}
  else{sfx('bad');gsWrite({k:'opp',x:Math.max(20,100-l)});showBanner('NO GOOD!','',1.6,()=>oppPossession(Math.max(20,100-l)),'#ff6b6b')}
 }else{
  const st=k.tb?20:clamp(100-k.land,3,98);gsWrite({k:'opp',x:st});
  showBanner(k.tb?'PUNT - TOUCHBACK':k.short?'PUNT - DOWNED AT THE '+Math.round(100-k.land):'PUNT '+Math.round(k.land-l)+' YDS','OPPONENT BALL - OWN '+Math.round(st),1.6,()=>oppPossession(st))}}

/* ---------- game over ---------- */
function endGame(){
 if(OL.on)return olEnd(); /* v1.99: an online game ends on both phones with the same score, no log, no credits */
 G.mode='over';updCtl();try{recGameEnd()}catch(e){}try{pdaEnd()}catch(e){}
 let win=G.me>G.op,tie=G.me===G.op,gm=G.me,go=G.op;
 const pt=G.exh?null:lgPoTie(G.me,G.op); /* v2.35: a tied playoff game of a local league: the engine's rule decides it (lg.js lgPoTie) */
 if(pt){win=pt.me;tie=false;if(pt.me)gm+=3;else go+=3}
 if(G.exh){gsClear();const st=G.st,o=G.opp;
  $('post').innerHTML=`<div class="sm">${sc(`EXHIBITION - DOES NOT COUNT`)}</div><h1 class="${win?'win':tie?'':'lose'}" style="font-size:2em;${win?'color:#4ee08a;text-shadow:none':''}">${win?'VICTORY!':tie?'TIE GAME':'DEFEAT'}${G.ot?' (OT)':''}</h1>
  <div style="font-size:1.4em">${hmEsc(S.name)} ${G.me} - ${G.op} ${hmEsc(o.name)}</div>
  <p>${sc(`PASSING ${st.comp}/${st.att} FOR ${st.pyd} YDS - RUSHING ${st.ryd} YDS - TURNOVERS ${st.to}`)}</p>${(p=>p?`<p class="awpog">${hmEsc(p)}</p>`:'')(awPog())}
  <div class="row"><button class="btn alt" id="bBox">BOX SCORE</button><button class="btn" id="bAgain">REMATCH</button><button class="btn xs alt" id="bPostGo">BACK</button></div>`;
  $('bBox').onclick=()=>{$('half').innerHTML=boxHTML(true)+'<div class="row"><button class="btn" id="bBoxBack">BACK</button></div>';show('half');$('bBoxBack').onclick=()=>show('post')};
  $('bAgain').onclick=()=>{EXH={o,home:G.home,first:G.first==='me'?'opp':'me',psty:G.psty||null};startGame()}; /* v2.40: REMATCH = same teams, site and opponent record; the other team gets the opening kick */$('bPostGo').onclick=()=>{if(S&&S.sbx)xhLeave();else renderHub()};recPost();hlPost();pdaPost();show('post');return}
 const crB=crGame(win,tie,S.phase==='playoff',null,G.me-G.op);let cr=crB.cr;   /* v3.72: the credits table (cl.js CR_EARN), same values */
 const lbl=G.label;
 const lb0=glList().slice(-1)[0];glAdd();sqNote(lb0);bxAdd(gm,go); /* v2.86: the box score of this hand-played game, in its own device key (bx.js) */ /* v2.16: if a record was added, keep the credits spent on upgrades for the stats upload (device key, not the save) */
 /* v1.84: the game log record goes in S right before the result is recorded, so the same save writes both */
 const ov0=S.over;cr=afterGameRecord(win,tie&&S.phase==='reg',cr);const crW=crWhy(cr,crB,[[ 'TITLE',S.over==='champ'&&ov0!=='champ'?CR_EARN.title:0],['RIVALRY WIN',(typeof AW!=='undefined'&&AW.rv&&AW.rv.win)?CR_EARN.rival:0]]);
 S.last=(win?'W ':tie?'T ':'L ')+gm+'-'+go+(G.home===false?' AT ':' VS ')+G.opp.name;save();try{saveNow()}catch(e){}gsClear(); sqKick(); /* v2.16: stats upload, after the save, never waits */ /* v1.77: the result is on disk, so the saved game goes */
 const st=G.st,pog=awPog();awNoteGame(G.opp,gm,go,win,tie,pog);   /* v3.47 */
 $('post').innerHTML=`<div class="sm">${sc(`${lbl}`)}</div><h1 class="${win?'win':tie?'':'lose'}" style="font-size:2em;${win?'color:#4ee08a;text-shadow:none':''}">${win?'VICTORY!':tie?'TIE GAME':'DEFEAT'}${G.ot?' (OT)':''}</h1>
 <div style="font-size:1.4em">${S.name} ${gm} - ${go} ${G.opp.name}</div>${pt?`<p id="ptie">${sc(`TIED ${G.me}-${G.op} AFTER OVERTIME. ${pt.reg?'THIS LEAGUE HAS NO TIES':'A PLAYOFF GAME NEEDS A WINNER'}, SO THE LEAGUE ADDS 3 POINTS FOR ONE TEAM, CHOSEN AT RANDOM: ${pt.me?'THE 3 POINTS WENT TO YOUR TEAM.':'THE 3 POINTS WENT TO THE OTHER TEAM.'}`)}</p>`:''}
 <p>${sc(`PASSING ${st.comp}/${st.att} FOR ${st.pyd} YDS - RUSHING ${st.ryd} YDS - TURNOVERS ${st.to}`)}</p>
 ${awPostHtml(pog)}<p style="color:#ffd400">${sc(`+${cr} CREDITS EARNED`)+hmEsc(crW.toUpperCase())}</p>${fgPost()}<div class="row"><button class="btn alt" id="bBox">BOX SCORE</button>${awOn()?'<button class="btn alt" data-aws="game">SHARE</button>':''}<button class="btn" id="bPostGo">${S.over?'CONTINUE':'NEXT GAME'}</button></div>`;
 $('bBox').onclick=()=>{$('half').innerHTML=boxHTML(true)+'<div class="row"><button class="btn" id="bBoxBack">BACK</button></div>';show('half');$('bBoxBack').onclick=()=>show('post')};
 $('bPostGo').onclick=()=>{if(S.over)showSeasonEnd();else renderHub()};
 recPost();hlPost();pdaPost();show('post')}

/* ---------- halftime and box score (v1.45) ---------- */
function secondHalf(){if(G.first==='me')showBanner('2ND HALF KICKOFF',G.opp.name+' RECEIVE THE BALL',2,()=>oppPossession(25),G.oc.c);else showBanner('2ND HALF KICKOFF','YOU RECEIVE THE BALL',1.6,()=>startMyDrive(25),'#ffd400')}
const halfDue=()=>G&&!G.ot&&!G.half&&G.clock>0&&G.clock<=G.qLen*2;
function boxHTML(fin){
 const st=G.st,o=G.ost,nq=fin?(G.ot?5:4):2,qh=['Q1','Q2','Q3','Q4','OT'].slice(0,nq);
 const pls=Object.entries(G.pl),att=pls.reduce((a,[,v])=>a+v.att,0);
 const line=(n,a)=>`<tr><td>${n}</td>${a.slice(0,nq).map(v=>`<td>${v||0}</td>`).join('')}`;
 const score=`<div class="dv dvs" style="width:100%;max-width:34em"><table><tr><td></td>${qh.map(q=>`<td>${q}</td>`).join('')}<td>T</td></tr>
  <tr class="me">${line(abbr(S.name),G.qs.me).slice(4)}<td><b>${G.me}</b></td></tr><tr>${line(abbr(G.opp.name),G.qs.op).slice(4)}<td><b>${G.op}</b></td></tr></table></div>`;
 const ts=[['TOTAL YARDS',st.pyd+st.ryd,o.yd],['FIRST DOWNS',st.fdn,'-'],['PASSING',st.comp+'/'+st.att+' - '+st.pyd,'-'],['RUSHING',att+' - '+st.ryd,'-'],['TOUCHDOWNS',st.ptd+st.rtd,o.td],
  ['FIELD GOALS',st.fg[0]+'/'+st.fg[1],o.fg],['EXTRA PTS',st.xp[0]+'/'+st.xp[1],'-'],['2-PT TRIES',st.tp[0]+'/'+st.tp[1],'-'],['TURNOVERS',st.to,o.to],['SACKS TAKEN',st.sacks,'-'],['DRIVES / PLAYS','-',o.dr+' / '+o.pl]];
 const team=`<div class="dv"><h4>TEAM STATS</h4><table><tr><td></td><td>${hmEsc(abbr(S.name))}</td><td>${hmEsc(abbr(G.opp.name))}</td></tr>${ts.map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</table></div>`;
 const R=pls.filter(([,v])=>v.att>0).sort((a,b)=>b[1].ruy-a[1].ruy),C=pls.filter(([,v])=>v.rec>0).sort((a,b)=>b[1].recy-a[1].recy);
 const tb=(h,rows)=>`<h4 style="margin-top:.6em">${h}</h4><table>${rows||'<tr><td>-</td></tr>'}</table>`;
 const play=`<div class="dv">${tb('PASSING',`<tr><td>${hmEsc(S.names.qb||'QB')}</td><td>${st.comp}/${st.att}</td><td>${st.pyd} YDS</td><td>${st.ptd} TD</td><td>${st.ints} INT</td></tr>`)}
  ${tb('RUSHING',R.map(([n,v])=>`<tr><td>${hmEsc(plShow(n))}</td><td>${v.att} CAR</td><td>${v.ruy} YDS</td><td>${v.rtd?v.rtd+' TD':''}</td></tr>`).join(''))}
  ${tb('RECEIVING',C.map(([n,v])=>`<tr><td>${hmEsc(plShow(n))}</td><td>${v.rec} REC</td><td>${v.recy} YDS</td><td>${v.td?v.td+' TD':''}</td></tr>`).join(''))}</div>`;
 return`<h1 class="mh">${fin?'FINAL BOX SCORE':'HALFTIME'}</h1><div class="sm">${sc(`${hmEsc(tn(S.name))} ${G.me} - ${G.op} ${hmEsc(tn(G.opp.name))}`)}</div>${score}<div class="dvg">${team}${play}</div><div class="sm">${sc(`${G.online?'ONLY YOUR OWN OFFENSE IS TRACKED IN THIS BOX SCORE.':"THE OPPONENT'S DRIVES ARE SIMULATED, SO ONLY ITS SCORING, YARDS AND TURNOVERS ARE TRACKED."}`)}</div>`}
function showHalf(cont){
 G.half=true;if(G.to){G.to.me=3;G.to.op=3} /* v2.40: back to 3 each at halftime */
 for(const s of['me','op']){G.qs[s][1]+=G.qs[s][2];G.qs[s][2]=0}
 G.mode='half';updCtl();
 $('half').innerHTML=boxHTML(false)+'<div class="sm">'+sc((G.first==='me'?hmEsc(G.opp.name):'YOU')+' GET THE BALL TO START THE 2ND HALF')+'</div><div class="abar" role="group" aria-label="Halftime actions"><button class="btn" id="bHalf">START 2ND HALF</button></div>';
 show('half');$('bHalf').onclick=()=>{show('');cont()};if(OL.on&&!OL.quiet)olHalfW()}
