/* v4.40 (#98 7): 'PICKED OFF BY S' read like a letter: the position in words */
const BYWHO={S:'THE SAFETY',FS:'THE FREE SAFETY',SS:'THE STRONG SAFETY',CB:'THE CORNER',NB:'THE NICKEL BACK',DB:'A DEFENSIVE BACK',LB:'A LINEBACKER',MLB:'THE MIDDLE LINEBACKER',OLB:'THE OUTSIDE LINEBACKER',DL:'A LINEMAN',DE:'THE END',DT:'THE TACKLE',NT:'THE NOSE TACKLE'};
const byWho=b=>BYWHO[String(b).toUpperCase()]||b;

/* ---------- play results & drives ---------- */
const ORD=['1ST','2ND','3RD','4TH'];
const togo=(g=G)=>g.fd>=100?'GOAL':Math.max(1,Math.round(g.fd-g.los));   /* v5.81 (#499): g = the replayed play (hl.js hlBoardG) */
/* v5.93 (#601): their ball after a turnover, a punt or a blocked kick, counted for the reader ('OPPONENT BALL · OWN 71' was right from their goal line, impossible to read): the defense screen's words */
const oppBall=st=>{st=Math.round(st);return'THEIR BALL AT '+(st>50?'YOUR '+(100-st):st<50?'THEIR '+st:'MIDFIELD')};
const myBall=n=>'YOUR BALL · '+(n>50?'THEIR '+(100-n):n<50?'OWN '+n:'MIDFIELD');
const spotTxt=x=>x<=50?'OWN '+Math.round(x):'OPP '+Math.round(100-x);
const qNow=()=>G.ot?5:clamp(Math.ceil((G.qLen*4-G.clock)/G.qLen+.0001),1,4);
function addSc(s,n){G[s]+=n;const q=qNow()-1;G.qs[s][q]=(G.qs[s][q]||0)+n;rcpScore(s,n)}   /* v3.89: the scoring log of the recap (ai.js) */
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
/* v5.41 (#331): the recap in two halves. rcFacts (CLASSIC, in classicResult) reads the live play into plain facts; rcFrom (in applyPlay) builds G.recap from them
   and the game fields: the same object, keys in the same order. null = no recap, {err:1} = a fault (no recap). */
/* v5.96 (#603, Gameplay) WHY IT HAPPENED IN PIXEL: G.rcw = {why:[codes, the strongest first], after:{missed}, thr:{open, moving} or null, sack:{pos, blitz, t} or null}, or null. The codes are the pack's own (PPNEW.explain),
   so xpl.js needs no new word. Only what PIXEL's play really measured: the nearest defender to the receiver at the throw and at the catch, the QB moving at the throw, who got to him, missed tackles, where the first
   defender reached the runner. Empty = nothing clearly explains it. Never saved, never sent online (ol.js sends its own list of keys). Draws no number. */
const RCW={step:2,open:3.5,long:3.4,lost:6,lostX:8};
function rcWhy(kind,x,p,pass){try{
 const why=[],l=G.los,m=p.mst|0,o={why,after:{missed:m},thr:null,sack:null},g=x-l,bl=d=>!!d&&!G.dl.includes(d),pos=RC_GRP;
 if(kind==='sack'){const d=p.sk;if(!d){if(p.t>=RCW.long)why.push('HELD_IT_TOO_LONG');return o}const r=(p.rs||[]).find(q=>q.d===d);o.sack={pos:pos(d),blitz:bl(d),t:Math.round(p.t*10)/10};
  why.push(r&&!r.b?bl(d)?'FREE_BLITZER':'NOBODY_BLOCKED_HIM':p.t>=RCW.long?'HELD_IT_TOO_LONG':bl(d)?'BLITZ_GOT_HIM':'BLOCK_BEATEN');return o}
 if(pass&&p.tt!=null){const rm=p.wr;o.thr={open:rm==null?null:rm>=RCW.open?'open':rm>=RCW.step?'step':'covered',moving:!!p.wm};
  if(kind==='incomplete'||kind==='int'||kind==='pick6'){if(p.away)return o;const by=kind==='incomplete'?p.why==='BROKEN UP'?p.wby:null:p.ret?p.ret.car:p.land&&rcNearDef(p.land);
   if(by&&pos(by)==='S'&&p.land&&p.land.x-l>=12)why.push('SAFETY_HELP');if(p.why==='DROPPED')why.push('DROPPED');if(rm!=null&&rm<RCW.step)why.push('INTO_COVERAGE');if(p.wm)why.push('ON_THE_RUN')}
  else if(p.ct){if(rm!=null&&rm>=RCW.lost&&p.wc>=RCW.lost&&p.ct.x-l>=RCW.lostX)why.push('LOST_YOUR_MAN');if(m>=2)why.push('BROKE_TACKLES')}
  return o}
 if(m>=2&&g>=5)why.push('BROKE_TACKLES');if(!pass&&g>=10&&(p.fcx===undefined||p.fcx-l>=5))why.push('BIG_HOLE');
 if(!pass&&(kind==='tackle'||kind==='fumble')&&g<0&&bl(p.tk)&&G.rush.includes(p.tk))why.push('BLITZ_GOT_HIM');
 return o}catch(e){quiet('p3:rcWhy',e);return null}}
function rcFacts(kind,x){
 try{
  const p=G.play;if(!p||!G.def)return null;
  const pass=p.type==='pass',rn=p.runner,f={pass,rn:!!rn};
  if(!pass&&p.sli)f.sli=p.sli;
  if(pass){
   let t=null;
   if(rn&&(kind==='tackle'||kind==='oob'||kind==='td'||kind==='fumble'))t=rn;
   else if(p.land&&(kind==='incomplete'||kind==='int'||kind==='pick6')){t=p.it||null;if(!t){let bd=catchR()+3;for(const r of G.recs){const q=dst(r,p.land);if(q<bd){bd=q;t=r}}}}
   if(t){f.tgt=PE_SLOT[plSlot(t)];   /* v5.52 (#338): PE_SLOT (pe.js), in both builds; GL_SLOT is page-only, so engine.js had no pass recap */ const rt=RTD[t.route];if(rt&&rt.t!=='block')f.route=rt.l}
   if(p.land)f.side=rcSide(p.ct?p.ct.y:t&&kind==='incomplete'?t.y:p.land.y);
   if(p.ct)f.ctx=p.ct.x;
   if(p.tt!=null)f.ttt=Math.round(p.tt*10)/10;
   if(kind==='sack'){f.st=Math.round(p.t*10)/10;f.by=RC_GRP(p.sk||G.rush.reduce((b,d)=>!b||dst(d,G.qb)<dst(b,G.qb)?d:b,null))}
   if(kind==='incomplete'){f.why=p.why||null;if(p.why==='BROKEN UP')f.by=RC_GRP(p.wby);f.over=!!(t&&p.land&&p.land.x>t.x+1.5)}
   if(kind==='int'||kind==='pick6'){f.by=RC_GRP(p.ret?p.ret.car:p.land&&rcNearDef(p.land));if(p.ret)f.ret0=p.ret.x0}
   if(kind==='tackle'||kind==='oob'||kind==='fumble')f.by=RC_GRP(p.tk);
  }else{
   if(rn)f.dir=RC_WD[rcSide(rn.y)];
   if(kind==='tackle'||kind==='oob'||kind==='fumble')f.by=RC_GRP(p.tk)}
  f.w=rcWhy(kind,x,p,pass);
  if(p.opt&&p.opt.done)f.opt=(p.opt.keep?'K':'G')+(p.opt.crash?'C':'H');   /* v3.81 READ OPTION: the read (v5.36: not sent online: ol.js keeps only the room's recap keys, OL_RCK) */
  return f
 }catch(e){return{err:1}}}
function rcFrom(kind,x,f){
 G.recap=null;G.rcw=null;RC_SHOW=false;
 try{
  if(!f||f.err||!G.def)return;
  const l=G.los,pass=!!f.pass,o={};
  o.kind=kind==='tackle'||kind==='oob'?(pass?'complete':'run'):kind==='td'?'td':kind==='pick6'?'pick6':kind;
  if(!pass&&f.sli)o.why=f.sli>0?'SLANT INTO':'SLANT AWAY';   /* v3.79: what the slant did to this run (rides in the online recap's why field, which a run never used: no rules change) */
  if(pass){const pl=callPlay(),nm=pl?pl.name:G.cpt?G.cpt.name:null;if(nm)o.play=String(nm).toUpperCase()}
  o.def=G.def.name;if(G.look&&G.look!==G.def)o.look=G.look.name;
  const gain=kind==='td'?Math.round(100-l):Math.round(x-l);
  if(kind==='tackle'||kind==='oob'||kind==='td'||kind==='sack'||kind==='fumble')o.gain=gain;
  if(pass){
   if('tgt' in f){o.tgt=f.tgt;if('route' in f)o.route=f.route}
   if('side' in f)o.side=f.side;
   if(f.ctx!=null&&f.rn&&(kind==='tackle'||kind==='oob'||kind==='td')){const a=Math.min(Math.round(f.ctx-l),gain);o.air=a;o.yac=gain-a}
   if(f.ttt!=null)o.ttt=f.ttt;
   if(kind==='sack'){o.ttt=f.st;if(f.by)o.by=f.by;delete o.side}
   if(kind==='incomplete'){
    if(f.why==='OUT OF BOUNDS'||f.why==='DROPPED')o.why=f.why;
    else if(f.why==='BROKEN UP'){o.why=f.why;if(f.by)o.by=f.by}
    else if(f.over)o.why='OVERTHROWN'}
   if(kind==='int'||kind==='pick6'){if(f.by)o.by=f.by;if(kind==='int'&&f.ret0!=null)o.ret=Math.max(0,Math.round(f.ret0-x));if(kind==='pick6'&&f.ret0!=null)o.ret=Math.round(f.ret0)}
   if(o.by===undefined&&(kind==='tackle'||kind==='oob'||kind==='fumble')&&f.by)o.by=f.by
  }else{
   if(f.dir)o.dir=f.dir;
   if((kind==='tackle'||kind==='oob'||kind==='fumble')&&f.by)o.by=f.by}
  if(f.opt)o.opt=f.opt;
  G.rcw=f.w||null;G.recap=o;RC_SHOW=true
 }catch(e){G.recap=null;RC_SHOW=false}}
function rcKick(k,l){
 try{G.recap={kind:k.type==='punt'?'punt':k.type,dist:Math.round(k.type==='punt'?k.land-l:k.dist)};if(k.type!=='punt')G.recap.ok=k.ok?1:0;RC_SHOW=true}catch(e){G.recap=null;RC_SHOW=false}}
/* the detail lines (at most three), all caps; never undefined, NaN or null */
const OPT_RC={KC:'QB KEPT IT: THE END CRASHED',GH:'HANDED OFF: THE END STAYED HOME',GC:'HANDED OFF INTO A CRASHING END',KH:'KEPT IT INTO A WAITING END'};
function rcLines(c){
 const L=[],has=v=>v!==undefined&&v!==null&&v!==''&&!(typeof v==='number'&&!isFinite(v)),yd=n=>n+(n===1?' YARD':' YARDS');
 if(!c)return L;
 const sd=c.side?RC_WD[c.side]:null,tg=c.tgt?'TO '+c.tgt+(sd?' ('+sd+')':''):sd?'BALL TO THE '+sd:'';
 if(c.kind==='fg'||c.kind==='xp'){if(has(c.dist))L.push(yd(c.dist)+(c.ok?' · GOOD':' · NO GOOD'))}
 else if(c.kind==='punt'){if(has(c.dist))L.push(yd(c.dist))}
 else{
  if(has(c.def))L.push('PLAY: '+(c.dir||c.kind==='run'?'RUN':c.play||'PASS')+' VS '+c.def+(c.look?' (SHOWED '+c.look+')':''));
  const gn=has(c.gain)?(c.gain>0?yd(c.gain):c.gain===0?'NO GAIN':'LOSS OF '+(-c.gain)):'';
  if(c.kind==='run'||c.kind==='fumble'&&!c.tgt){const dr=c.dir==='MIDDLE'?'UP THE MIDDLE':c.dir?'TO THE '+c.dir:'';L.push([dr,gn,c.rsn&&c.kind==='run'?c.rsn:c.by?(c.kind==='fumble'?'FORCED BY ':'TACKLED BY ')+c.by:c.kind==='td'?'TOUCHDOWN':'',c.kind==='fumble'?'FUMBLED':''].filter(Boolean).join(' · '))}
  else if(c.kind==='td'&&!c.tgt){L.push([c.dir==='MIDDLE'?'UP THE MIDDLE':c.dir?'TO THE '+c.dir:'',gn,'TOUCHDOWN'].filter(Boolean).join(' · '))}
  if(!c.tgt&&(c.kind==='run'||c.kind==='td'||c.kind==='fumble')){const s=slRecap(c.why,c.dview||(G&&G.dfo)?'def':'off');if(s){if(L.length>=3)L[2]=s;else L.push(s)}}
   /* v3.79: the slant's result; always shown (it is the play's result, not a tip). With 3 lines already, it takes the third */
  else if(c.kind==='sack'){L.push(['SACK'+(c.by?' BY '+byWho(c.by):''),c.rsn||(has(c.ttt)?c.ttt.toFixed(1)+' SEC TO THROW':''),has(c.gain)?(c.gain<0?'LOSS OF '+(-c.gain):'NO LOSS'):''].filter(Boolean).join(' · '))}
  else if(c.kind==='int'||c.kind==='pick6'){L.push([c.by?'PICKED OFF BY '+byWho(c.by):'PICKED OFF',c.tgt?'TARGET '+c.tgt+(sd?' ('+sd+')':''):'',c.rsn||c.route].filter(Boolean).join(' · '))}   /* v4.40 (#98 6, 7): the banner already says the return; the defender's job in words */
  else if(c.kind==='incomplete'){
   L.push([tg,c.route,c.why==='BROKEN UP'?'BROKEN UP'+(c.by?' BY '+byWho(c.by):''):c.why].filter(Boolean).join(' · '));
   if(c.rsn)L.push(c.rsn);else if(has(c.ttt))L.push(c.ttt.toFixed(1)+' SEC TO THROW')}   /* v5.93 (#603): one reason (xpl.js) in the seconds' place */
  else{ /* complete, td pass, fumble after a catch */
   L.push([tg,c.route].filter(Boolean).join(' · '));
   if(has(c.air)&&has(c.yac)){const a=c.air<0?(-c.air)+' BEHIND THE LINE':c.air+' IN THE AIR',y=c.yac<0?', '+(-c.yac)+' LOST AFTER CATCH':' + '+c.yac+' AFTER CATCH';
    L.push((c.kind==='td'?yd(c.gain)+': ':'')+a+y+(c.rsn&&c.kind!=='fumble'?' · '+c.rsn:c.by?(c.kind==='fumble'?' · FORCED BY ':' · TACKLED BY ')+c.by:'')+(c.kind==='fumble'?' · FUMBLED':''))}
   else if(has(c.gain)){L.push(gn+(c.by?(c.kind==='fumble'?' · FORCED BY ':' · TACKLED BY ')+c.by:'')+(c.kind==='td'?' · TOUCHDOWN':'')+(c.kind==='fumble'?' · FUMBLED':''))}}}
 if(c.opt&&OPT_RC[c.opt]){if(L.length>=3)L[1]=OPT_RC[c.opt];else L.push(OPT_RC[c.opt])}   /* v3.81 READ OPTION: the read, always shown (at most 3 lines) */
 return L.filter(s=>s&&!/UNDEFINED|NAN|NULL/i.test(s)).slice(0,3)}
/* v5.41 (#331): endPlay keeps the guard, WHISTLE, the hooks and the TRAINING ROOM / DEFENSE ONLY exits, then classicResult (reads the live play), the link's
   last frame, closes the play, and applyPlay. Another engine ends through pePlayEnd (pe.js). Same events, order and draws as v5.40 (tests/pe-same.js). */
function endPlay(kind,x){
 const p=G.play;if(!p||p.phase==='done')return;
 engEmit('WHISTLE',{kind});   /* v4.18: the whistle, and the hit-stop on a forced fumble (snd.js) */

 try{pcsEnd(kind,x)}catch(e){quiet('p3:endPlay',e)}   /* v3.48: play-call stats (pda.js) */
 try{hlEnd(kind,x)}catch(e){quiet('p3:endPlay',e)}   /* v3.49: highlights and the last play (hl.js; v5.35: from the game recording) */
 cnEnd(kind,x);   /* v3.96: the coach's note log (cn.js) */
 if(G.trn)return trnEnd(kind,x);   /* v4.13: TRAINING ROOM: the play just ends (trn.js) */
 if(G.dfo)return dfoEnd(kind,x); /* v2.58: DEFENSE ONLY (TEST): the drive bookkeeping is dfo.js */
 const r=classicResult(kind,x);
 if(OL.on)lkEndEv(); /* v2.12: tell the watching phone the play is over (a last frame, then END) */
 p.phase='done';for(const d of G.defs)d.lock=0;for(const o of G.ol)o.lock=0;
 applyPlay(r)}
/* CLASSIC's PLAY RESULT: reads the play once, draws nothing, changes nothing */
function classicResult(kind,x){
 const p=G.play,rn=p.runner,c=(p.ret&&p.ret.car)||rn||null,bp=p.ret?{x:p.ret.car.x,y:p.ret.car.y}:{x:rn?rn.x:G.qb.x,y:rn?rn.y:20+BD()};
 let who=null;if(rn){who={nm:rn.nm,pos:rn.k,slot:PE_SLOT[plSlot(rn)],key:plKey(rn)}}
 return{kind,x,across:clamp((bp.y-20)/20,-1,1),type:p.type,run:p.type==='run',secs:p.t,clockDone:true,
  who,passer:'QB',ret:p.ret?{x0:p.ret.x0}:null,ctx:p.ct?p.ct.x:null,
  qx:G.qb.x,qy:G.qb.y,ry:rn?rn.y:20+BD(),bp,td:c?{x:c.x,y:c.y}:null,dep:p.land?Math.round(p.land.x-G.los):null,dbl:p.dbl&&p.dbl.on?p.dbl.who:null,rc:rcFacts(kind,x)}}   /* #694: dep, dbl: how far he threw, who had two men on him */
/* the bookkeeping, from the result and G's game fields only: never G.play / defs / rush / recs / ol / qb. clockDone false: the seconds come off here */
function applyPlay(r){
 const kind=r.kind,x=r.x,w=r.who;
 dbLog(r);   /* #694: who he throws to (rob.js) */
 if(!r.clockDone)peClock(r.secs);
 BN_PRE=(kind==='tackle'||kind==='sack'||kind==='fumble'||(kind==='int'&&r.ret))?.8:kind==='pick6'?.5:0;
 if(kind==='td'||kind==='pick6'){try{BN_PRE=Math.max(BN_PRE,cmTdHold(r.td))}catch(e){quiet('p3:applyPlay',e)}}   /* v4.16: the touchdown push-in holds the banner (cm.js; page only, drawing only) */
 if(kind==='int'||kind==='pick6')G.st.ints++;if(kind==='sack')G.st.sacks++;
 if(G.def&&r.type)G.rev={n:(()=>{try{const a=!G.def.card&&!dfxAdv()&&typeof DC_ALSO!=='undefined'&&DC_ALSO[G.def.id];if(a&&((Math.round(G.los)+(G.down|0)*2+Math.round(G.clock/7))%3===0)){const b=a.split(',')[0].trim();if(b.toUpperCase()!==String(G.def.name).toUpperCase())return G.def.name+' · "'+b+'"'}}catch(e){quiet('p3:applyPlay',e)}return G.def.name})(),   /* v4.06: a card with no variant uses one of its coach names about a third of the time (from the spot and clock, not G.rs) */l:G.look&&G.look!==G.def?G.look.name:null,d:1};   /* v3.57: d = it was THEIR defense call (on my snap) */
 rcFrom(kind,x,r.rc);rcpNote(kind,G.recap,w&&w.nm);   /* v3.89: the big plays of the recap (ai.js) */
 const wasPass=r.type==='pass'&&kind!=='sack'&&kind!=='incomplete'&&kind!=='int'&&kind!=='pick6';
 if(!r.clockDone&&wasPass&&w&&w.pos!=='QB')G.st.comp++;   /* v5.43: CLASSIC counts a completion at the catch (live); another engine's is counted here, from its result */
 G.bp={x:r.bp.x,y:r.bp.y,z:0};
 if(G.pat){patResult(kind==='td');return}
 const l=G.los;
 if(kind==='td'){const y=Math.round(100-l);G.st[r.type==='run'?'ryd':'pyd']+=y;if(r.type!=='run')r2Comp(y,r.ctx);G.st[r.type==='run'?'rtd':'ptd']++;if(w){const q=PLR(w.key);q.pos=w.pos;if(r.type==='run'){q.rtd=(q.rtd||0)+1;q.att++;q.ruy+=y}else{q.td++;q.rec++;q.recy+=y}}scoreTD();return}
 if(kind==='pick6'){engEmit('TURNOVER',{kind,x,pick6:true});G.st.to++;G.ost.td++;pickSix(Math.round(r.ret.x0));return}
 if(kind==='int'||kind==='fumble'){G.st.to++;engEmit('TURNOVER',{kind,x});
  turnover(x,kind==='int'?'INTERCEPTED!':'FUMBLE!',kind==='int'&&r.ret?Math.max(0,Math.round(r.ret.x0-x)):0);return}
 let stop=false,gain=0,title;
 if(kind==='sack')engEmit('SACK',{x}); /* v2.49 */
 if(kind==='incomplete'){stop=true;title='INCOMPLETE'}
 else{gain=Math.round(x-l);if(kind==='oob')stop=true;if(l+gain>=100)gain=99-l}   /* v4.57 (inv.js R2, foundation #139): a runner down short of the goal line (x 99.5-99.99) rounded to a spot ON the goal line (first and goal at 100, fd = los); he is down at the 1 */
 const nl=l+gain;
 engEmit('PLAY_END',{kind,gain,x,yds:gain,run:r.type==='run',qx:r.qx,qy:r.qy,ry:r.ry});   /* v4.18: one new pop at most, and the crowd groans a sack */
 if(gain>=20&&kind!=='incomplete')engEmit('BIG_PLAY',{yds:gain}); /* v2.49: a 20+ yard play */
 if(nl<=0&&kind!=='incomplete'){safety();return}
 if(kind!=='incomplete'){
  if(wasPass){G.st.pyd+=gain;r2Comp(gain,r.ctx)}else if(r.type==='run')G.st.ryd+=gain;
  if(w&&kind!=='sack'){const q=PLR(w.key);q.pos=w.pos;if(wasPass){q.rec++;q.recy+=gain}else if(r.type==='run'){q.att++;q.ruy+=gain}}
  const who=kind==='sack'?'SACKED!':(w?w.nm:'');
  title=kind==='sack'?'SACKED! '+gain+' YDS':(gain>0?who+' +'+gain:gain===0?who+' NO GAIN':who+' '+gain)}
 if(kind!=='incomplete')G.bd=hashBd(G.bp.y); /* v3.06: the next snap starts from the hash the play ended nearest to (an incomplete pass keeps the same side) */
 let sub;
 if(kind!=='incomplete'&&nl>=G.fd){G.down=1;G.los=nl;G.fd=Math.min(100,nl+10);G.st.fdn++;title='FIRST DOWN! '+(w?w.nm:'');sub=ORD[0]+' & '+togo()+' · '+spotTxt(nl);engEmit('FIRST_DOWN',{yds:gain})}
 else{G.los=nl;G.down++;
  if(G.down>4){showBanner('TURNOVER ON DOWNS','',1.4,()=>oppPossession(100-nl),'#ff6b6b');engEmit('DOWNS');return}
  sub=ORD[G.down-1]+' & '+togo()+' · '+spotTxt(nl)}
 G.ro=0;G.roP=0;if(!stop&&!G.hold){const c0=G.clock,h=G.qLen*2,line=G.ot?0:(G.half||c0<=h?0:h);if(oppToDef(c0-line)){G.to.op--;G.toUsed=1;sub+='\nTHEIR TIMEOUT, '+(G.to.op||'NONE')+' LEFT';engEmit('TIMEOUT',{team:'op',left:G.to.op})}   /* COACH IQ: he stops the clock */
 else if(!G.online&&!OL.on&&c0-line<=G.qLen*2/3&&c0-5>line)G.roP=5;else{G.clock=Math.max(0,c0-5);G.ro=c0-G.clock}}   /* v3.60: in the last 2 minutes the 5 s run-off ticks on screen during the pre-snap (update in p4.js) and stops at the snap; a TIMEOUT stops it where it is, so the clock never goes up */ /* v2.62: a play that ends in bounds runs 5 seconds off the clock (was 3). v2.40: remember the run-off, a timeout before the next snap gives it back */
 showBanner(title,sub,1.0,continueDrive)}
function continueDrive(){if(G.clock<=0)timeUp();else setPresnap()}
function scoreTD(){
 addSc('me',6);engEmit('TOUCHDOWN',{team:'me'});   /* v4.20: the TD fanfare (mus.js); MUSIC OFF keeps the old td notes */
 engEmit('TD_PARTY');if(!G.ot)gsWrite({k:'pat'}); /* v2.46: the touchdown is saved at once */
 if(G.ot){showBanner('TOUCHDOWN!','',2,afterScore,myC().c);return}
 showBanner('TOUCHDOWN!','EXTRA POINT OR TWO?',1.6,showPatChoice,myC().c)}
function showPatChoice(){G.mode='patchoice';updCtl();if(OL.on)olPat()}
function goForTwo(){G.st.tp[1]++;G.pat=true;G.los=98;G.down=1;G.fd=100;G.bd=0;formation();showBanner('TWO-POINT TRY','ONE PLAY FROM THE 2',1.3,setPresnap,'#ffd400')}
function patResult(ok){
 G.pat=false;
 if(ok){G.st.tp[0]++;addSc('me',2);engEmit('TWO_PT',{good:true});showBanner('TWO-POINT CONVERSION GOOD!','+2',1.8,afterScore,myC().c)}
 else{engEmit('TWO_PT',{good:false});showBanner('TWO-POINT TRY FAILED','',1.6,afterScore,'#ff6b6b')}}
function afterScore(){if(G.ot)endGame();else if(G.clock<=0)timeUp();else if(onsideOk())showKickoffChoice();else kickDeep()} /* v2.46: the score is saved before the kickoff. v3.29: KICK DEEP / ONSIDE first, where the game allows it */
/* v3.29: after a score of mine the kickoff is a choice. KICK DEEP is the old kickoff (their ball at the 25). ONSIDE: the recovery chance is 12% when they expect it (I trail or tie in the last quarter), 18% as a surprise (v3.31; was 35%), +1% per kicker accuracy point above 5, 5% to 40%. Recovered = my ball at my 46; not = their ball at my 46. 4 s off the clock either way. Not in overtime, not online, not in DEFENSE ONLY. */
const ONSIDE_X=46,ONSIDE_T=4;
const onsideOk=()=>!!G&&!G.ot&&!G.online&&!G.dfo&&!OL.on;
const onsideExp=()=>qLbl(G)==='Q4'&&G.me<=G.op;
function onsideP(){const b=onsideExp()?.12:.18,a=(RO().k&&gsNum(RO().k.acc))?RO().k.acc:5;return clamp(b+.01*(a-5),.05,.40)}
function showKickoffChoice(){G.mode='kickoff';gsWrite({k:'ko'});updCtl()}
function kickDeep(){G.rev=null;gpClose();gsWrite({k:'opp',x:25});oppPossession(25)}
function kickOnside(){gpClose();const ok=grn()<onsideP();G.clock=Math.max(0,G.clock-ONSIDE_T);
 if(G.clock>0)gsWrite(ok?{k:'me',x:ONSIDE_X}:{k:'opp',x:100-ONSIDE_X}); /* the result is saved before the banner, so a resume cannot roll it again */
 const after=()=>{if(G.clock<=0){timeUp();return}if(ok){if(halfDue())showHalf(secondHalf);else startMyDrive(ONSIDE_X)}else oppPossession(100-ONSIDE_X)};
 G.rev={n:'ONSIDE KICK: '+(ok?'RECOVERED':'THEY HAVE IT'),l:null};
 if(ok){engEmit('ONSIDE',{ok:true});showBanner('ONSIDE KICK · RECOVERED!','YOUR BALL · OWN '+ONSIDE_X,2,after,'#3ddc84')}else{engEmit('ONSIDE',{ok:false});showBanner('ONSIDE KICK · THEY HAVE IT',oppBall(100-ONSIDE_X),2,after,'#ffb020')}}
function safety(){addSc('op',2);engEmit('SAFETY');showBanner('SAFETY!','OPPONENT +2',2,()=>{if(G.ot)endGame();else if(G.clock<=0)timeUp();else oppPossession(40)},'#ff6b6b')}
function turnover(x,label,ry){const st=x>=100?20:clamp(100-x,2,98);showBanner(label,(ry>0?'RETURNED '+ry+' YDS\n':'')+oppBall(Math.round(st)),1.8,()=>oppPossession(st),'#ff6b6b')}
/* v1.88: the interceptor got all the way to your end zone: six points for them, the extra point is simulated (93%), none in overtime where it ends the game */
function pickSix(from){
 const two=!G.ot&&COACH.two&&LGD.twoWant(G.op+6-G.me,G.clock,G.qLen),xp=!G.ot&&grn()<(two?LGD.P.twoP:oppXp()),pts=G.ot?6:xp?(two?8:7):6;addSc('op',pts);engEmit('THEY_SCORE',{pts,how:'pick6'});if(!G.ot&&G.clock>0)gsWrite({k:'me',x:25});
 showBanner('PICK SIX!','RETURNED '+Math.round(from)+' YDS FOR A TOUCHDOWN\n'+(G.ot?'':two?(xp?'THEY GO FOR TWO: GOOD':'THEY GO FOR TWO: NO GOOD'):xp?'EXTRA POINT IS GOOD':'EXTRA POINT MISSED'),2.4,()=>{
  if(G.ot){endGame();return}
  if(G.clock<=0){timeUp();return}
  oppKickoff(()=>startMyDrive(25))},'#ff6b6b')}

/* ---------- OPPONENT DRIVE REPORT (v2.13): the plays of a simulated opponent drive, and a clock that follows them ----------
   The OUTCOME of a drive is still rolled by simOpp exactly as before (pTD, pFG, pTO and the punt chance are untouched, so difficulty, ratings,
   CALL YOUR DEFENSE and the late-clock rule balance exactly as they did). odApply then WRITES the plays that lead to that outcome: down and distance,
   run or pass, yards, first downs, sacks, incompletions, and the final kick, interception or fumble. The clock cost of the drive is the sum of its plays
   (a touchdown drive takes longer than a three-and-out) instead of a flat random slice, scaled so the AVERAGE time per drive is what it was.
   Uses the game's own globals: clamp, gri, grnd (the game stream, eng.js). Nothing is stored; the log lives on the returned object. */
const OD_KT=.070;                       /* game seconds per clock unit, as a share of the quarter length (calibrated: mean drive = .335 of a quarter, as before) */
function odSample(type,ys,hot){          /* one play: {y, res} res = run | comp | inc | sack */
 if(type==='run'){const r=grn();let y=r<.12?gri(-2,0):r<.80?gri(1,5):r<.95?gri(6,11):gri(12,28);if(y>0)y=Math.round(y*ys);return{y,res:'run'}}
 const r=grn();if(r<(hot?.04:.06))return{y:-gri(3,9),res:'sack'};if(r<(hot?.30:.42))return{y:0,res:'inc'};
 const q=grn();let y=q<.45?gri(2,8):q<.85?gri(9,17):gri(18,40);return{y:Math.max(1,Math.round(y*ys)),res:'comp'}}
function odPassP(down,tg,c){let p=.55+(c.style==='PASS'?.15:c.style==='RUN'?-.15:0);if(c.late&&c.trail)p+=.2;if(c.late&&c.lead)p-=.2;if(down>=3&&tg>=7)p+=.25;if(tg<=2)p-=.3;return clamp(p,.12,.92)}
const puntSpot=n=>n>50?'THEIR '+(100-n):n<50?'YOUR '+n:'MIDFIELD';   /* #892: a punt out past the middle comes down at THEIR 49, not YOUR 51 */
const odSpot=x=>x<=50?'OWN '+Math.round(x):'YOUR '+Math.round(100-x);
function odTry(o){
 const{start,kind,sub,c}=o,E=kind==='td'?100:o.E,ys=clamp(1+c.edge*.035+.02*c.k,.75,1.35),pl=[];
 let spot=start,down=1,tg=Math.min(10,100-spot),n=0,short=false;const hot=kind==='td'||sub==='fg'||sub==='fgm';
 const push=(ty,res,y,extra)=>{const p=Object.assign({dn:down,tg,sp:spot,ty,res,y,u:0},extra||{});pl.push(p);return p};
 while((kind==='td'?spot<100:spot<E)&&n++<26){
  const rem=(kind==='td'?100:E)-spot,type=grn()<odPassP(down,tg,c)?'pass':'run';
  if(down===4&&kind!=='td'&&rem<tg){short=true;break}                         /* the drive stops short of the rolled spot: they kick from here */
  let p=odSample(type,hot?ys*1.3:ys,hot);
  if(down>=3&&rem>=tg&&p.y<tg)p={y:tg+gri(0,6),res:type==='pass'?'comp':'run'}; /* a drive that goes on converts its 3rd and 4th downs */
  if(spot+p.y<1)p.y=1-spot;
  if(kind==='td'){if(spot+p.y>=100)p.y=100-spot}else if(p.y>rem)p.y=rem;
  if(down===4&&p.y<tg){short=true;break}
  const fd=p.y>=tg,td=kind==='td'&&spot+p.y>=100;
  const q=push(type,p.res,p.y,{fd:fd&&!td,td,u:p.res==='inc'?.2:p.res==='sack'?.8:p.res==='comp'?.8:.9});
  spot+=p.y;if(fd){down=1;tg=Math.min(10,100-spot)}else{down++;tg-=p.y}
  if(td)return{pl,spot:100,kind,sub}}
 if(kind==='td')return null;
 /* the stall: they run out of downs at (about) the rolled spot, or the turnover happens */
 let stalls=down>=4?0:(kind==='to'?(grn()<.7?0:gri(1,Math.max(1,3-down))):4-down);
 if(kind==='to'&&down>=4)stalls=0;
 for(let i=0;i<stalls&&down<4;i++){
  const last=down===3&&kind!=='to',inc=grn()<.5,ty=inc||grn()<.5?'pass':'run';
  let y=last?clamp(E-spot,Math.max(-6,1-spot),tg-1):(ty==='pass'&&inc?0:gri(-2,Math.max(-2,Math.min(tg-1,3))));
  if(y>=tg)y=tg-1;if(spot+y<1)y=1-spot;
  const res=ty==='run'?'run':inc&&!last?'inc':y===0&&ty==='pass'?'inc':y<0&&ty==='pass'?'sack':'comp';
  push(ty,res,y,{fd:false,u:res==='inc'?.2:.85});spot+=y;down++;tg-=y}
 if(pl.length>24)return null;
 const sc=pl.length;
 if(kind==='to'){
  const dn4=down>=4,r=grn();
  if(dn4)push(grn()<.5?'pass':'run','down',0,{u:.6});
  else if(r<.6||!FUM_ON)push('pass','int',0,{u:.4});else push(grn()<.5?'run':'pass','fum',0,{u:.5});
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
 if(p.ty==='spike')return h+'SPIKE · CLOCK STOPPED';if(p.ty==='kneel')return h+'KNEEL DOWN '+p.y;
 if(p.ty==='punt')return h+'PUNT'+(m.land>=100?' · TOUCHBACK':' '+m.pyd+' YDS');
 if(p.ty==='fg')return h+'FIELD GOAL '+p.dist+' YDS · '+(m.fgok?'GOOD':'NO GOOD');
 if(p.res==='int')return h+'PASS INTERCEPTED';if(p.res==='fum')return h+'FUMBLE · LOST';if(p.res==='down')return h+(p.go?'GO FOR IT: ':'')+'STOPPED ON 4TH DOWN';
 if(p.td)return h+(p.go?'GO FOR IT: ':'')+(p.ty==='run'?'RUN':'PASS')+' '+p.y+' YDS · TOUCHDOWN';
 if(p.res==='inc')return h+'PASS INCOMPLETE';if(p.res==='sack')return h+'SACK '+p.y;
 return h+(p.go?'GO FOR IT: ':'')+(p.ty==='run'?'RUN ':'PASS ')+(p.y>0?'+':'')+p.y+(p.fd?' · 1ST DOWN':'')}
/* odApply(out,c): out is simOpp's result (out.sub = 'td' | 'fg' | 'fgm' | 'punt' | 'to'); c = {start,edge,k,late,trail,lead,style}. Rewrites out.plays, out.time, out.yd (drive yards) and adds out.log (one string per play) and out.plt (game seconds per play). */
function odApply(out,c){
 const start=clamp(Math.round(c.start),1,99),sub=out.sub;
 let E;if(out.kind==='td')E=100;else if(sub==='fg')E=Math.max(start,117-out.yd);else if(sub==='fgm')E=Math.min(start+out.yd,85);else if(out.kind==='to')E=Math.min(start+out.yd,95);else E=Math.min(start+out.yd,92);
 let r=null;for(let i=0;i<30&&!r;i++)r=odTry({start,E,kind:out.kind,sub,c});
 if(!r)return out;                                                    /* never happens in tests; the old flat numbers stay */
 const L=r.pl,last=L[L.length-1],spot=r.spot,scr=L.filter(p=>p.ty!=='punt'&&p.ty!=='fg'&&p.res!=='int'&&p.res!=='fum').length;
 const m={land:0,pyd:0,fgok:out.pts===3};
 if(sub==='punt'){const line=Math.min(spot,92),land=line+gri(34,46);m.land=land;m.pyd=Math.round(land-line);out.next=land>=100?20:clamp(100-land+gri(0,8),5,60)}
 else if(sub==='fgm'){out.next=clamp(100-Math.min(spot,85)+7,20,70)}
 else if(out.kind==='to'){out.next=clamp(100-Math.min(spot,95)+gri(0,10),5,80)}
 const base=c.late&&c.lead?1.3:c.late&&c.trail?.8:1;let sum=0;
 L.forEach(p=>{p.t=grnd(.85,1.15)*p.u;sum+=p.t});
 const sec=clamp(sum*OD_KT*c.qLen*base,c.qLen*.10,c.qLen*.75);      /* floor and cap: no 5-second drives, none longer than three-quarters of a quarter */
 const fix=sec/(sum*OD_KT*c.qLen*base);out.plt=L.map(p=>+(p.t*OD_KT*c.qLen*base*fix).toFixed(1));
 out.log=L.map(p=>odText(p,m));
 out.pl=L.map(p=>({dn:p.dn,tg:p.tg,sp:p.sp,desc:odDesc(p,m),fd:!!p.fd,td:!!p.td,bad:p.res==='int'||p.res==='fum'||p.res==='down'}));out.spEnd=clamp(Math.round(spot),0,100); /* v2.15: one small object per play for the play-by-play screen, and where the ball ends up; out.log is unchanged */out.time=sec;out.plays=Math.max(1,scr);out.yd=Math.max(0,Math.round(Math.min(spot,100)-start));
 if(out.kind==='td'){const n=out.plays;out.text=n+' PLAYS, '+out.yd+' YDS · TOUCHDOWN! (+'+out.pts+')'}
 else if(sub==='fg')out.text=out.plays+' PLAYS · FIELD GOAL IS GOOD (+3)';
 else if(sub==='fgm')out.text=out.plays+' PLAYS · FIELD GOAL MISSED!';
 else if(out.kind==='to')out.text=out.plays+' PLAYS · TURNOVER! YOUR D DELIVERED';
 else out.text=out.plays+' PLAYS · PUNT TO '+puntSpot(out.next)+'. YOUR D HELD';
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
 out.text=out.plays+(out.plays===1?' PLAY':' PLAYS')+' · TIME EXPIRES. THE '+(line>0?'HALF':'GAME')+' IS OVER.';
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
function teamPower(){if(S&&S.std&&!S.ro)ensureRo();return S&&S.std?stdPower():upSpent()}   /* v6.01: a team without its own players (MY TEAM, another team, RANKED, DAILY) in a copy of a Standard league: the single ratings come first, or their drive stopped */
/* v2.25: the opponent's shift in levels = the ONE place teamPower() is turned into levels. Zero or above: as in v2.24 (UPSHIFT x teamPower / 100, at most UPCAP). Below zero (only with RELIEF ON in a Standard league, otherwise teamPower is never negative): RELIEF_SLOPE x teamPower / 100, at least RELIEF_CAP. */
function upShift(){const t=teamPower();return t>=0?Math.min(UPCAP,UPSHIFT*t/100):Math.max(RELIEF_CAP,RELIEF_SLOPE*t/100)}
/* v1.59: the punt starts from where their drive stalled, so a short field for them means a long way back for you and the reverse (v3.27: a function, the field goal out of range punts too) */
function oppPunt(plays,start){const yd=gri(0,22),line=Math.min(start+yd,92),land=line+gri(34,46),next=land>=100?20:clamp(100-land+gri(0,8),5,60);
 return{pts:0,next,kind:'pt',sub:'punt',yd,text:plays+' PLAYS · PUNT TO '+puntSpot(next)+'. YOUR D HELD'}}
function simOpp(start,call){
 const o=G.opp,edge=o.off-S.r.def,fb=(start-25)*(start>25?.0100:.0075),fbF=(start-25)*(start>25?.0033:.0025); /* v1.59: where the drive starts matters about twice as much for scoring; v1.95: a good start (past their own 25) is worth about a third more (.0100 TD and .0033 FG per yard); a bad start is unchanged */
 const k=DKO()-EVEN; /* v5.18 (#265): DKO = DK less the ranked brains' trade (df.js); v1.53: difficulty also moves the opponent's scoring drives. v2.65: shifted by EVEN (df.js): level 5 is now even, not 'unchanged' */
 /* v1.55: a better opponent offense: higher base chances, a steeper rating edge, a two-minute drill when it trails late and clock-killing when it leads */
 const late=G.clock<=G.qLen*1.2,trail=G.op<G.me,lead=G.op>G.me;
 const ha=G.home===false?.025:G.home===true?-.025:0; /* v1.56: the opponent scores a little less on your field */
 const sh=upShift(); /* v2.25: upShift() (v2.24: min(UPCAP, UPSHIFT x teamPower / 100)); v2.24: teamPower() is the only input (was upSpent()); v2.14: upgrades count as extra levels in the opponent's touchdown chance (a default team has sh = 0) */
 let pTD=clamp(.32+edge*.052+fb+.03*(k+sh)+ha+(late&&trail?.06:0),.08,.75),pFG=clamp(.15+edge*.008+.006*k+fbF,.07,.3),pTO=clamp(.095-edge*.012-.008*k,.03,.2);
 if(call){const f=dcFactors(call.sch,call.style,late&&trail);pTD=clamp(pTD*f[0],.08,.75);pFG=clamp(pFG*f[1],.07,.3);pTO=clamp(pTO*f[2],.03,.2)} /* v1.83: CALL YOUR DEFENSE, only with a called scheme; the same clamps as above */
 /* v1.95: the clock. A scoring drive needs time: with less than TMIN seconds left in the half (or the game) the odds of a touchdown or field goal fall off fast (6 s left is about 1.2% of normal; 0 s is zero). Overtime has its own clock and is not limited. Applied after the clamps above on purpose so the .08 floor cannot bring the odds back. */
 {const left=G.ot?1e9:G.half||G.clock<=G.qLen*2?G.clock:G.clock-G.qLen*2,TMIN=Math.max(18,G.qLen*.176);
  if(left<TMIN){const f=Math.pow(Math.max(0,left)/TMIN,4);pTD*=f;pFG*=f}}
 if(!FUM_ON)pTO*=.6;   /* #775: 4 in 10 of these turnovers were fumbles; the drive goes on and ends in a punt */
 const r=grn(),time=G.qLen*grnd(.22,.45)*(late&&lead?1.3:late&&trail?.8:1),plays=gri(3,9);let out;
 if(r<pTD){const pts=grn()<oppXp()?7:6;out={pts,next:25,kind:'td',sub:'td',yd:Math.round(100-start),text:plays+' PLAYS, '+Math.round(100-start)+' YDS · TOUCHDOWN! (+'+pts+')'}}
 else if(r<pTD+pFG){ /* v3.27: where the drive stalls (spot), the distance from there, and kMake with their kicker and their along wind (x.95: they aim a little worse than perfect); past their range the drive punts instead */
  const spot=Math.min(start+gri(20,55),90),dist=Math.max(18,117-spot),kk=oppK(),pm=kMake(dist,kk.acc,kk.rng,false,windAl(true))*.95;
  if(pm<=0)out=oppPunt(plays,start);
  else if(grn()<pm)out={pts:3,next:25,kind:'fg',sub:'fg',yd:spot-start,text:plays+' PLAYS · FIELD GOAL IS GOOD (+3)'};
  else out={pts:0,next:clamp(100-spot+7,20,70),kind:'pt',sub:'fgm',yd:spot-start,text:plays+' PLAYS · FIELD GOAL MISSED!'}}
 else if(r<pTD+pFG+pTO){const yd=gri(5,40),spot=Math.min(start+yd,95);out={pts:0,next:clamp(100-spot+gri(0,10),5,80),kind:'to',sub:'to',yd,text:plays+' PLAYS · TURNOVER! YOUR D DELIVERED'}}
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
const drvSeedNew=()=>Math.floor(grn()*4294967296)>>>0;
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
  tilt:{k:DKO()-EVEN,sh:upShift(),call:call?{id:DC_NUMS[defId(call.sch)]||defId(call.sch),family:DC_FAM[defId(call.sch)],style:call.style}:null},
  driveStyle:so&&call?call.style:null,keepPlays:true,coach:coachCtx(),...(ddHooks()||toHooks())}}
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
 out.log=pl.map((p,i)=>odText(p,m)+(lostDowns&&i===n0-1?' · TURNED OVER ON DOWNS':''));
 out.pl=pl.map((p,i)=>({dn:p.dn,tg:p.tg,sp:p.sp,desc:odDesc(p,m)+(lostDowns&&i===n0-1?' · turned over on downs':''),fd:!!p.fd,td:!!p.td,bad:p.res==='int'||p.res==='fum'||(lostDowns&&i===n0-1)}));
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
 if(d.cut)out.text=out.plays+(out.plays===1?' PLAY':' PLAYS')+(d.kneels?' · KNEEL. ':' · ')+'TIME EXPIRES. THE '+(line>0?'HALF':'GAME')+' IS OVER.';
 else if(out.kind==='td'){
  if(d.try==='two'){out.try='two';out.tryGood=!!d.tryGood;out.text=out.plays+' PLAYS, '+out.yd+' YDS · TOUCHDOWN. TRY FOR TWO: '+(out.tryGood?'GOOD.':'NO GOOD.')+' (+'+out.pts+')'}   /* v2.37: lg-drive 1.4 can go for two: pts 8 (good) or 6 (no good) */
  else{if(d.try==='xp'){out.try='xp';out.tryGood=!!d.tryGood}out.text=out.plays+' PLAYS, '+out.yd+' YDS · TOUCHDOWN! (+'+out.pts+')'}}   /* the plain extra-point line exactly as before */
 else if(sub==='fg')out.text=out.plays+' PLAYS · FIELD GOAL IS GOOD (+3)';
 else if(sub==='fgm')out.text=out.plays+' PLAYS · FIELD GOAL MISSED!';
 else if(out.kind==='to')out.text=out.plays+' PLAYS · TURNOVER! YOUR D DELIVERED';
 else out.text=out.plays+' PLAYS · PUNT TO '+puntSpot(out.next)+'. YOUR D HELD';
 if(out.tags&&!d.cut)out.text+=' '+out.tags.slice(0,3).join(', ')+'.'; /* v2.59: the drive's situation, in the banner and the result bar */
 return out}
function oppPossession(start){
 G.ro=0;G.sn=1;
 if(G.clock<=0){timeUp();return}
 if(halfDue())return showHalf(secondHalf);
 if(OL.on)return olHand(start); /* v1.99 PLAY A FRIEND: the other phone gets the ball. v5.36 (#300 stage 2): below the time-up and halftime checks, so ol.js keeps no copy of them */
 if(ddLive(start))return ddStep();   /* #578: a saved game goes on in the middle of their drive, with the calls made so far */
 if(toAskDef(start))return;   /* v3.60: trailing or tied late, with timeouts: use them on defense? */
 if(ddWant()){ddBegin(start);return} /* v1.83: CALL YOUR DEFENSE (setting ON) asks first, then oppDrive rolls the drive; #578: on every down */
 oppDrive(start,null)}
/* v3.60 MY TIMEOUTS ON DEFENSE (light). In the last 2 minutes of the 4th quarter or overtime, trailing or tied, with timeouts left, one question before the opponent's drive is simulated.
   YES: the drive simulator (lg-drive, not changed) plays the drive as if there were n x 35 s more on the clock and none of my timeouts (they are being used), then that time comes off the drive's cost:
   the clock is stopped after the plays that would have run it. NO: as before. */
const toHelps=(behind,left)=>left>=20+40*Math.max(0,Math.ceil(behind/8)-1);
function toAskDef(start){try{
 if(G.toAsked===G.sn+':'+start||!G.to||!toIsOn()||OL.on||G.online||G.dfo||G.exh&&false)return false;
 const h=G.qLen*2,line=G.ot?0:(G.half||G.clock<=h?0:h),tl=G.clock-line,late=G.ot||(line===0&&tl<=G.qLen*2/3);   /* v4.42 (#101): the last 2/3 of a quarter (was 120 s) */
 if(!late||!(G.to.me>0)||G.me>G.op)return false;
 /* #838: only when a stop still helps: they need about 20 s for three plays, and each score more he is behind (8 points at best) about 40 s. Not at 0-61 with 0:23, not with 0:01 left */
 if(!toHelps(G.op-G.me,tl))return false;
 G.toAsked=G.sn+':'+start;G.mode='toask';updCtl();
 engEmit('ASK_DEFENSE',{start,n:G.to.me});   /* v3.90 stage 2: the question is the ASK_DEFENSE listener (scr.js); the answer comes back through toAnswer */
 return true}catch(x){return false}}
/* v3.90: the answer to THEIR BALL (YES = use my timeouts on their drive) */
function toAnswer(yes,start){G.useTo=yes?G.to.me:0;if(ddWant()){ddBegin(start);return}oppDrive(start,null)}
/* v2.40: the opponent's timeouts. Simplest version: only a drive that ends by itself (not one the half or the game cut) with the opponent TRAILING at its start, in the last 2 minutes of a half, with the setting ON.
   Each timeout it still has takes 35 s off the drive's clock cost (the drive keeps at least 10 s), so it needs fewer ticks to do the same plays. The plays, the score and the result are the simulator's, unchanged; the engine's own timeouts are not used (it saves only 2.5 s each).
   The drive screen gets a "TIMEOUT" line (amber tag) between plays, spread over the drive; the banner text gets "TIMEOUT x n". */
const TO_SAVE=35;
/* ---------- COACH IQ (#982, Dec 31, 2026): the computer coach's late-game rules, each with its own switch ----------
   to      he calls timeouts while I run out the clock, and on his own drives right after a play (five seconds each, as mine before a snap)
   onside  after a score, still behind and short of time, he kicks onside
   fourth, two, hurry  4th downs, two-point tries, tied or before the half (lg-drive 1.8, ctx.coach)
   pv      no PREVENT when a field goal beats him, and none outside a late lead (df.js) */
const COACH={to:true,onside:true,fourth:true,two:true,hurry:true,pv:true,dc:true};   /* dc: his defense when the clock decides (df.js coachDef) */
queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{COACH,oppOnside})}catch(e){quiet('p3:coach',e)}});   /* the tests' switch */
const CO_RUN=5;   /* the run-off after a play that ends in bounds (applyPlay) */
/* he trails by two scores at most, it is the last .5 quarter (one score) or .65 (two), and I could not run it all out even against the timeouts he has left. After = the down I have next.
   Before the half: only when I have to punt next and he gets enough time to do something with it. */
function oppToDef(left){if(!COACH.to||!G||G.ot||G.online||OL.on||G.dfo||G.pat||G.trn||G.tut||!G.to||!toIsOn()||!(G.to.op>0))return false;const q=G.qLen,d=G.me-G.op,h2=G.half||G.clock<=q*2;
 if(!h2)return G.down===4&&G.los<55&&left>=CO_RUN+5&&left<=q/3;
 if(d<1||d>16||left>q*(d>8?.65:.5))return false;
 return left-CO_RUN*Math.max(0,(4-G.down)-(G.to.op-1))>3}
/* how many of my kneels' run-offs he can still stop (kn.js) */
function oppToKneel(){return COACH.to&&G&&G.to&&toIsOn()&&!G.trn&&!G.tut&&(G.half||G.clock<=G.qLen*2)&&G.me-G.op<=16?G.to.op|0:0}
/* his own drive: a timeout right after this play? left = seconds left in the half when the ball is down, before the run-off */
function oppToOwn(left,st){if(!COACH.to||st.over||!(left>0))return false;const q=G.qLen,d=G.op-G.me,h2=G.half||G.clock<=q*2,close=st.spot>=72;
 if(!h2)return left<=q*.25&&st.spot>=35;
 if(d>0)return false;
 if(d>=-2&&close)return left<=q*.1;   /* he wins with a kick from here: let it run down */
 if(d===0)return left<=q*.25&&st.spot>=45;
 return left<=q*(d<-8?.5:.33)}
/* the timeouts of a drive that isn't called down by down */
function toHooks(){const on=!!G.to&&toIsOn()&&!G.online&&!OL.on&&!G.ot;G.dT=null;if(!COACH.to||!on)return null;
 const h=G.qLen*2,line=G.half||G.clock<=h?0:h,T=G.dT={me:0,op:0,at:[]};
 return{tick:(dt,st)=>{const left=G.clock-line-st.t-dt*.2;if(G.to.op>T.op&&oppToOwn(left,st)){T.op++;T.at.push([st.n,0]);return dt*.2}return dt}}}
const coachCtx=()=>({fourth:COACH.fourth?1:0,two:COACH.two?1:0,hurry:COACH.hurry?1:0});
/* ONSIDE: still behind after his score. s seconds are left: he needs the ball back with time to use it, and my three downs take 15 s less what his timeouts stop. Two scores behind he needs it sooner. Under ONSIDE_T there is nothing to win. */
function oppOnside(){if(!COACH.onside||!G||G.ot||G.online||OL.on||G.dfo||!(G.half||G.clock<=G.qLen*2))return false;const d=G.me-G.op,s=G.clock;if(d<1||d>16||s<=ONSIDE_T+1)return false;
 const to=COACH.to&&G.to&&toIsOn()?G.to.op|0:0;return s<=G.qLen*(d>8?.55:.3)-CO_RUN*Math.min(3,to)}
function oppOnsideP(){return clamp(.12+.01*(oppK().acc-5),.05,.4)}
/* his kickoff after a score: then() is the ordinary one */
function oppKickoff(then){if(!oppOnside())return then();const ok=grn()<oppOnsideP();G.clock=Math.max(0,G.clock-ONSIDE_T);if(G.clock>0)gsWrite(ok?{k:'opp',x:ONSIDE_X}:{k:'me',x:100-ONSIDE_X});
 const after=()=>{if(G.clock<=0){timeUp();return}if(ok)oppPossession(ONSIDE_X);else startMyDrive(100-ONSIDE_X)};
 if(ok){engEmit('ONSIDE',{ok:false,team:'op'});showBanner('THEY KICK IT ONSIDE',oppBall(ONSIDE_X)+'\nTHEY GOT IT BACK',2.2,after,'#ff6b6b')}
 else{engEmit('ONSIDE',{ok:true,team:'op'});showBanner('THEY KICK IT ONSIDE','YOU RECOVER IT, AT THEIR '+ONSIDE_X,2.2,after,'#3ddc84')}}
function myTimeouts(s){const n0=G.useTo|0;G.useTo=0;if(!n0||!s)return;   /* v3.60: the drive is the simulator's; each timeout used stops the clock once (35 s back, the drive keeps 6 s a play) */
 const h=G.qLen*2,line=G.ot?0:(G.half||G.clock<=h?0:h),left=G.clock-line,floor=Math.min(s.time,6*Math.max(1,s.plays||1));
 const used=Math.min(n0,Math.max(1,Math.ceil((s.time-floor)/TO_SAVE)));if(!(s.time>floor))return;
 const t1=Math.max(floor,s.time-used*TO_SAVE);
 if(s.cut&&t1<left-1e-9){s.cut=0;s.kind=s.sub='punt';s.next=20;s.stop=null;s.endOf=null;s.text=s.plays+(s.plays===1?' PLAY':' PLAYS')+' · YOUR TIMEOUTS STOPPED THE CLOCK. THEY PUNT.'}
 else if(s.stop!=null&&t1<left-1e-9)s.stop=null;
 s.time=Math.min(t1,left);G.to.me=Math.max(0,G.to.me-used);s.tags=(s.tags||[]).concat('YOU USED '+used+' TIMEOUT'+(used>1?'S':''));
 if(Array.isArray(s.plt)&&s.plt.length){const tot=s.plt.reduce((a,b)=>a+b,0)||1;s.plt=s.plt.map(x=>+(x*s.time/tot).toFixed(2))}}
function oppTimeouts(s){
 if(!s||!G||!G.to||!toIsOn()||OL.on||G.online||G.ot||s.cut||s.stop!=null||!(s.time>0))return;
 const h=G.qLen*2,line=G.half||G.clock<=h?0:h,tl=G.clock-line;
 if(!(tl>0&&tl<=G.qLen*2/3&&G.op<G.me))return;
 const n=Math.min(G.to.op,Math.max(0,Math.floor((s.time-10)/TO_SAVE)));if(n<1)return;
 const t0=s.time,t1=t0-TO_SAVE*n;G.to.op-=n;s.time=t1;s.tos=n;
 if(Array.isArray(s.plt)&&s.plt.length)s.plt=s.plt.map(x=>+(x*t1/t0).toFixed(2));
 if(Array.isArray(s.pl)&&s.pl.length>1){const pl=s.pl.slice(),plt=Array.isArray(s.plt)&&s.plt.length===pl.length?s.plt.slice():null;
  for(let k=n;k>=1;k--){const i=Math.max(1,Math.min(pl.length-1,Math.round(k*pl.length/(n+1)))),nx=pl[i];
   pl.splice(i,0,{dn:nx.dn,tg:nx.tg,sp:nx.sp,desc:'Clock stopped',fd:false,td:false,bad:false,to:1});if(plt)plt.splice(i,0,0)}
  s.pl=pl;if(plt)s.plt=plt}
 if(typeof s.text==='string')s.text+=' TIMEOUT'+(n>1?' X'+n:'')+'.';
 return n}
/* ---------- #578 CALL YOUR DEFENSE ON EACH DOWN (owner, Dec 27, 2026) ----------
   The drive simulator plays their drive from its seed with the calls made so far (G.dd.calls) and stops at the first down that has none. The same seed and calls always give the same plays, so nothing but the calls is
   saved (gs.js), and leaving the game never undoes a play. The screen is the DEF_CALL listener (d below); without one the game asks once a drive, as before (dcAsk).
   The listener gets {start, down, tg (or 'GOAL'), sp (yards from THEIR goal line), clock (game seconds left), first, last (null or the newest play {txt, call: my id or null for AUTO, + its PBP row}), drv {p, r, yd}, go(id),
   and more: pl (this drive's PBP rows), togo (tg as a number), plays, time, ids (the calls so far), prev (my last call or null), sug (the suggested id), lean ('PASS' or 'RUN' when three calls of one kind in a row
   made them lean, else null), to {me, op}}. It answers once with go('c3'), go('auto') (this down) or go('rest') (no more questions this drive); the same as ddCall(id) and ddRest().
   Not in RANKED (rk.js), DAILY (everyone plays the same challenge), online or DEFENSE ONLY. */
const ddWant=()=>dcIsOn()&&!(G&&G.daily);
const ddFam=id=>DC_FAM[id]||'Z';   /* the id as it was called: switching BASIC / ADVANCED in the middle of a drive changes nothing behind you */
const ddKnown=id=>DEFD.some(d=>d.id===id);
/* the calls of the drive being played, or null (no down-by-down drive, or AUTO from its first snap: then it is the plain drive) */
function ddCalls(){const d=G&&G.dd;return d&&Array.isArray(d.calls)&&d.calls.length?d.calls:null}
function ddLive(start){const d=G.dd;if(!d)return false;
 if(d.start===start&&d.dr===G.ost.dr&&Array.isArray(d.calls)&&d.calls.every(ddKnown)&&(d.calls.length||d.rest))return true;delete G.dd;return false}
function ddBegin(start){if(!(ENG.on&&ENG.on.DEF_CALL)){dcAsk(start);return}
 G.dd={start,dr:G.ost.dr,calls:[],rest:0,use:G.useTo|0};G.useTo=0;ddStep()}
/* what drvCtx adds for LGD.simDrive: the calls, and the timeouts right after a play (mine if I said YES, theirs when they trail in the last 2/3 of a quarter of a half): such a play takes a fifth of its time, as an incompletion */
function ddHooks(peek){const d=G.dd,C=ddCalls();if(!d||(!C&&!peek))return null;
 const h=G.qLen*2,line=G.half||G.clock<=h?0:h,T=d.tos={me:0,op:0,at:[]},lean=k=>LGD.downLean((C||[]).slice(0,k).map(ddFam)),on=!!G.to&&toIsOn()&&!G.online;let k=0;
 return{snap:()=>{const i=k++,id=C&&C[i];if(id)return{id:LGD.downTable().T[id]?id:DC_NUMS[id]||id,family:ddFam(id),lean:lean(i)};return peek&&!d.rest?'stop':null},
  tick:(dt,st)=>{if(!on)return dt;const left=G.clock-line-st.t-dt;
   if(d.use>T.me&&G.to.me>T.me){T.me++;T.at.push([st.n,1]);return dt*.2}
   if(!G.ot&&G.to.op>T.op&&(COACH.to?oppToOwn(G.clock-line-st.t-dt*.2,st):G.op<G.me&&left>0&&left<=G.qLen*2/3)){T.op++;T.at.push([st.n,0]);return dt*.2}
   return dt}}}
function ddTimeouts(s,T){if(!T||!T.at.length)return;
 G.to.me=Math.max(0,G.to.me-T.me);G.to.op=Math.max(0,G.to.op-T.op);if(T.op)s.tos=T.op;
 if(Array.isArray(s.pl)){const pl=s.pl.slice(),pt=Array.isArray(s.plt)&&s.plt.length===pl.length?s.plt.slice():null;
  for(const[n]of T.at.slice().reverse()){const nx=pl[n+1];if(!nx)continue;pl.splice(n+1,0,{dn:nx.dn,tg:nx.tg,sp:nx.sp,desc:'Clock stopped',fd:false,td:false,bad:false,to:1});if(pt)pt.splice(n+1,0,0)}
  s.pl=pl;if(pt)s.plt=pt}
 if(T.me)s.tags=(s.tags||[]).concat('YOU USED '+T.me+' TIMEOUT'+(T.me>1?'S':''));
 if(T.op&&typeof s.text==='string')s.text+=' TIMEOUT'+(T.op>1?' X'+T.op:'')+'.'}
/* the game's suggestion: a sound call for the down, not always the best one, so thinking for yourself pays more. No random number is drawn: it hangs on the game's seed, the drive and the play. */
function ddSuggest(a){const r=(LGD.dcHash((G.dseed|0)+':'+G.dd.dr+':'+a.n)%1000)/1000,h=G.qLen*2,left=a.clock-(a.clock>h?h:0),pick=L=>L[Math.min(L.length-1,Math.floor(r*L.length))];
 if(!G.ot&&G.me>G.op&&a.clock<=G.qLen*.25&&a.sp<80&&!(COACH.pv&&G.me-G.op<=3&&a.sp>=45))return'pv';   /* #716, #913: no PREVENT inside the 20, there is no field behind it */
 if(a.togo<=2)return a.sp>=97?pick(['gl62','bear','c1']):pick(['bear','c1','b1',a.sp>=90?'c2m':'c3']);
 if(a.sp>=90)return pick(['c1','c2m','bear','b1','c2','c1']);   /* #913: inside the 10 nothing is deep any more: mostly man, no COVER 3 or COVER 4 (NFL: half man from the 6 to the 10) */
 if(a.down>=3&&a.togo>=7||a.down===2&&a.togo>=9||left<=G.qLen*.15)return pick(['c4','fz','c2','c1','b1','c2m']);
 if(a.down===3)return pick(['c1','b1','2mrat','c3']);
 return pick(['c3','c1','under','c2','bear','fz','c1'])}
/* plays what is called; stops and asks, or ends the drive through oppDrive as any drive */
function ddStep(){const d=G.dd,start=d.start;G.poss='opp';let r=null;
 if(!d.rest)try{r=LGD.simDrive(Object.assign(drvCtx(start,null),ddHooks(true)),drvRng())}catch(e){quiet('p3:ddStep',e);d.rest=1}
 if(!r||!r.stopped||!ddWant()||!(ENG.on&&ENG.on.DEF_CALL)){d.rest=1;if(!d.calls.length)G.useTo=d.use|0;gsWrite({k:'opp',x:start});oppDrive(start,null);return}
 const a=r.at,T=d.tos,pl=r.plays.map(p=>({dn:p.dn,tg:p.tg,sp:p.sp,desc:odDesc(Object.assign({u:0,dist:0},p),{land:0,pyd:0}),fd:!!p.fd,td:false,bad:false,ty:p.ty,y:p.y,res:p.res,t:p.t}));
 for(const[n]of T.at)if(pl[n])pl[n].to=1;
 const L=pl[pl.length-1],nc=d.calls.length,run=pl.filter(p=>p.ty==='run').length,pas=pl.filter(p=>p.ty==='pass').length;
 const o={start,down:a.down,tg:a.spot+a.tg>=100?'GOAL':a.tg,togo:a.tg,sp:a.spot,clock:Math.max(0,G.clock-a.t),n:a.n,first:!nc,pl,last:L?Object.assign({},L,{txt:L.desc,call:nc&&!(d.au||[])[nc-1]?d.calls[nc-1]:null}):null,drv:{p:pas,r:run,yd:a.spot-start},plays:a.n,time:a.t,ids:d.calls.slice(),prev:nc?d.calls[nc-1]:null,
  go:id=>id==='rest'?ddRest():ddCall(id),
  to:{me:Math.max(0,(G.to?G.to.me:0)-T.me),op:Math.max(0,(G.to?G.to.op:0)-T.op)}};
 const ln=LGD.downLean(d.calls.map(ddFam));o.lean=ln>0?'PASS':ln<0?'RUN':null;o.sug=d.sug=ddSuggest(o);
 G.mode='dcall';gsWrite({k:'opp',x:start});updCtl();engEmit('DEF_CALL',o)}
/* the answers. false = not now, or not a defense */
function ddAsking(){return!!(G&&G.dd&&!G.dd.rest&&G.mode==='dcall')}
function ddCall(id){if(!ddAsking())return false;const au=id==='auto'?1:0;id=au?G.dd.sug:defId(id);if(!ddKnown(id))return false;if(!au)G.dcLast=id;G.dd.calls.push(id);(G.dd.au=G.dd.au||[]).push(au);ddStep();return true}
function ddRest(){if(!ddAsking())return false;G.dd.rest=1;ddStep();return true}   /* AUTO, REST OF DRIVE. ALWAYS AUTO = dcSet(0), then this */
function oppDrive(start,call){
 G.poss='opp';const pk0=PS.openG===G;PS.openG=null;let s=null;
 const dd=ddCalls();   /* #578: they were called down by down: always the drive simulator, and the timeouts are already in it */
 if(drvOn()||dd){try{s=simOppDrv(start,call)}catch(e){s=null;window.__drverr=(window.__drverr||[]).concat(String(e&&e.stack||e))}} /* v2.29: the new drive simulator, only with the switch on; if it ever throws the old simOpp plays this drive */
 if(!s)s=simOpp(start,call);if(dd&&s.drv)try{ddTimeouts(s,G.dd.tos)}catch(e){quiet('p3:oppDrive',e)}else try{myTimeouts(s)}catch(e){quiet('p3:oppDrive',e)}if(!s.drv)try{odCut(s)}catch(e){window.__oderr=(window.__oderr||[]).concat(String(e&&e.stack||e))} /* v2.21: the drive ends when the half or the game runs out (the new simulator cuts its own drives) */
 if(!dd&&s.drv&&COACH.to){try{ddTimeouts(s,G.dT)}catch(e){quiet('p3:oppDrive',e)}G.dT=null}else if(!(dd&&s.drv))try{oppTimeouts(s)}catch(e){window.__toerr=(window.__toerr||[]).concat(String(e&&e.stack||e))}
 {const o2=G.ost;o2.dr++;o2.pl+=s.plays;o2.yd+=s.yd;if(s.kind==='td')o2.td++;else if(s.kind==='fg')o2.fg++;else if(s.kind==='to')o2.to++;else if(s.kind==='pt')o2.pt++}
 const after=()=>{delete G.dd;
  G.clock=s.stop!=null?s.stop:Math.max(0,G.clock-s.time);if(s.pts)addSc('op',s.pts);engEmit('OPP_DRIVE',{pts:s.pts||0,kind:s.kind}) /* v2.49: a takeaway */ /* v2.21: s.stop = the halftime line or 0 when the drive ran into it (set by odCut) */
  if(G.ot&&s.pts>0){endGame();return}
  if(G.clock<=0){timeUp();return}
  if(halfDue())return showHalf(secondHalf); /* v2.21: the same call oppPossession and setPresnap make when the clock is on the halftime line */
  const mine=()=>{gsWrite({k:'me',x:s.next}); /* v2.46: the drive is decided and saved */
  startMyDrive(s.next)};if(s.pts>0)oppKickoff(mine);else mine()};
 /* v2.15: with PLAY DETAIL ON the drive is shown as a quick play-by-play (about 2 s); otherwise, and if anything goes wrong, the 2.7 s banner as before. Either way `after` does exactly what it did. */
 let shown=false;if(pbpWant(s)){try{shown=pbpShow(s,after)}catch(e){try{pbpClear()}catch(x){quiet('p3:oppDrive',x)}}}
 if(s.kind==='cut'&&s.endOf==='game'&&!G.ot&&G.me===G.op+(s.pts||0))s.text=String(s.text).replace('THE GAME IS OVER.','TIED: OVERTIME IS NEXT.');   /* v3.60 */
 if(!shown){const go=()=>showBanner('OPPONENT DRIVE',call?s.text+'\n'+dcLine(call):s.text,2.7,after,G.oc.c);
  /* v2.20: the park shot comes before this banner. When the play-by-play screen shows instead (above) there is no shot here: that screen covers the change of possession, and the shot runs after it, at startMyDrive. The opening drive of a game that starts on defense already had its shot (PS.openG). */
  if(pk0)go();else parkRun(go)}}
/* v3.90 stage 2: their drive's play-by-play screen is the PLAY_RESULT listener (scr.js, pbpOpen); the engine asks for it here and owns the mode change */
function pbpShow(s,done){return engEmit('PLAY_RESULT',{s,done,begin:()=>{G.mode='pbp';updCtl()}})===true}
/* v5.36 (#300 stage 2): ONE new series at spot x (own yards), used by startMyDrive, startOT and the online hand-off (ol.js olHand), so the three can't drift */
function newSeries(x){G.los=x;G.down=1;G.fd=Math.min(100,x+10);G.bd=0;G.pat=false}
function startMyDrive(x){
 G.rev=null;   /* v4.40 (bulletin #97): the last-call line only describes your last snap before their drive */
 G.ro=0;newSeries(x);formation();G.poss='me';
 parkRun(()=>showBanner('YOUR BALL','OWN '+x,.9,setPresnap,null,true))} /* v2.20: the park shot, then the banner */
function timeUp(){if(G.me===G.op&&!G.ot)startOT(otToss());else endGame()}
/* v5.36 (#300 stage 2): who gets the ball first in overtime. Offline: always you (v3.60). Online: a toss from the game's own random stream on the phone where time ran out;
   the winner is the room state's po when the OT state is written (both phones then know it: engState's otf). */
function otToss(){return OL.on?(grn()<.5?'me':'opp'):'me'}
function startOT(first){G.ot=true;G.clock=60;G.otf=first==='opp'?'opp':'me';G.rev=null;G.ro=0;newSeries(25);
 const R='\n1:00 ON THE CLOCK. STILL TIED AFTER THAT: A TIE.';
 if(G.otf==='opp'){showBanner('OVERTIME','SUDDEN DEATH: THE FIRST SCORE WINS. '+G.opp.name+' GET THE BALL FIRST, AT THEIR 25.'+R,4,()=>oppPossession(25),'#ffd400');return}
 formation();showBanner('OVERTIME','SUDDEN DEATH: THE FIRST SCORE WINS. YOU GET THE BALL FIRST, AT YOUR 25.'+R,4,setPresnap,'#ffd400')}   /* v3.60: the real rules, said once */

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
function windNew(){let c=Math.round(grnd(-6,6)*2)/2,a=Math.round(grnd(-4,4)*2)/2;if(wxRain()){c=clamp(Math.round(c*1.5*2)/2,-9,9);a=clamp(Math.round(a*1.5*2)/2,-6,6)}return{c,a}}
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
 const l=G.los,kd=grn()<kBlockChance('fg',fgDist())?'BLOCK':'SAFE';G.fakes=(G.fakes|0)+1; /* the first fake still faces the full chance; later calls are halved */
 kickFormation(l,kd==='BLOCK');
 for(const r of G.recs){r.x0=r.x;r.y0=r.y;delete r.yb;r.pi=0;r.cont=false;r.route='block';r.path=[]}
 const te=G.recs[4],w3=G.recs[2];
 te.route='flat';te.path=[{x:te.x+1.5,y:te.y-4}];
 w3.route='out';w3.path=[{x:w3.x+6,y:w3.y},{x:w3.x+6,y:w3.y+6}];
 G.fake={kd};G.rn=null;G.def=G.look={id:'kfk',name:'FAKE FG · KICK D: '+kd,fam:'P',hi:1,lbw:0,dbw:0,p:[],lb:[],db:[],names:[]};
 snap('pass')}
function startKickAim(type){
 const dist=type==='xp'?33:fgDist(),wind=(G.wind&&!OL.on&&!G.online)?G.wind.c+Math.round(grnd(-1,1)*2)/2:Math.round(grnd(-6,6)*2)/2,al=windAl();
 const kd=grn()<kBlockChance(type,dist)?'BLOCK':'SAFE';
 kickFormation(type==='xp'?110-dist+7:G.los,kd==='BLOCK');
 G.ka={type,dist,wind,al,kd,rt:0,maxR:40+RO().k.rng*3.5+al};G.mode='kickaim';ctrl.kaim=null;updCtl();
 if(kicksAuto()&&!(G.tut&&TUT.on))autoKick()}   /* v3.41: KICKS AUTO (a setting): the kick goes at once with a fair pull; the guided drive still teaches the kick */
function kickFire(dx,dy){
 const a=G.ka;if(!a||G.mode!=='kickaim')return;
 const power=clamp(dy/140,.05,1),reach=power*a.maxR,aimOff=clamp(-dx/100,-1,1)*10;
 const g=(grn()+grn()+grn()-1.5)*2;
 const xpE=a.type==='xp'?.5:1; /* v1.45: extra points are easier: half the miss spread and half the wind */
 const sigma=(.59+(10-RO().k.acc)*.13)*(a.dist/30)*(1+.4*power)*xpE;
 const off=aimOff+a.wind*a.dist*.006*xpE+g*sigma;
 const short=reach<a.dist,ok=!short&&Math.abs(off)<=3.5;
 const sxk=a.type==='xp'?110-a.dist:G.los-7;
 const pb=kBlockP(a),blk=pb>0&&grn()<pb; /* v3.28: a blocked kick (no draw when the chance is 0, so a quick kick against SAFE is the same stream as before) */
 G.st[a.type==='xp'?'xp':'fg'][1]++;if(ok&&!blk)G.st[a.type==='xp'?'xp':'fg'][0]++;
 G.rev={n:(a.type==='xp'?'EXTRA POINT':'FIELD GOAL')+({SAFE:'',BLOCK:' VS A BLOCK TRY',RUSH:' VS A RUSH'}[a.kd]||''),l:null}; /* the LAST PLAY label after a kick; v3.60: in words, never the code name (KICK D: SAFE) */
 G.kick=blk?{type:a.type,dist:a.dist,t:0,dur:.7,ok:false,blk:1,sx:sxk,fx:sxk+2.5,fy:20+grnd(-1.5,1.5)}:{type:a.type,dist:a.dist,t:0,dur:1.5,ok,sx:sxk,fx:short?sxk+reach:110,fy:20+(short?off*reach/a.dist:off)};
 G.ka=null;ctrl.kaim=null;G.mode='kick';if(a.type==='fg'){const fl=G.fgl==='half'?G.qLen*2:0;G.clock=Math.max(fl,G.clock-5);G.fgl=null}engEmit('KICK',{type:'fg'})} /* v2.62: a field goal runs 5 seconds off the clock; a late kick no longer ends the half or the game by itself (the half stops at the halftime line, the game at 0) */
function doKick(type){
 if(OL.on&&OL.wd)return; /* t2: early on the field, waiting for the defense's pick */
 if(!G||G.mode!=='presnap')return;
 hnKick();
 if(type==='fg'){G.fgl=lateKick();startKickAim('fg');return}
 if(type==='fake'){if(G.down===4)doFake();return}
 const l=G.los,k={type:'punt',t:0,dur:1.8};
 if(type==='short'&&l>=50){ /* v3.27 PUNT SHORT: lands at 100 - grnd(3,14), no return; 10% (rng 7+: 7%, rng 3-: 14%) it rolls into the end zone */
  const rg=RO().k.rng,pTb=rg>=7?.07:rg<=3?.14:.10;k.sx=l-6;k.short=1;k.tb=grn()<pTb;k.land=k.tb?100+grnd(1,6):100-grnd(3,14);k.fx=Math.min(k.land,108);k.fy=20+grnd(-5,5);
  G.kick=k;G.mode='kick';G.clock=Math.max(0,G.clock-4);updCtl();engEmit('KICK',{type:k.type});return}
 const net=clamp(34+RO().k.rng*1.7+windAl()*1.5+grnd(-5,7),24,64);
 k.sx=l-6;k.land=l+net;k.tb=k.land>=100;k.fx=Math.min(k.land,108);k.fy=20+grnd(-5,5);
 G.kick=k;G.mode='kick';G.clock=Math.max(0,G.clock-4);updCtl();engEmit('KICK',{type:k.type})}
function updateKick(dt){
 const k=G.kick;k.t+=dt;const u=clamp(k.t/k.dur,0,1);
 G.bp={x:k.sx+(k.fx-k.sx)*u,y:20+(k.fy-20)*u,z:Math.sin(Math.PI*u)*(k.type==='punt'?14:7)};
 if(k.t<k.dur)return;
 G.mode='banner';G.kick=null;const l=G.los;rcKick(k,l);
 if(k.blk){engEmit('KICK_RESULT',{type:k.type,ok:false,blk:true});if(k.type==='xp')showBanner('KICK IS BLOCKED!','NO GOOD',1.7,afterScore,'#ff6b6b');else{const st=Math.max(20,107-l);gsWrite({k:'opp',x:st});showBanner('KICK IS BLOCKED!',oppBall(Math.round(st)),1.8,()=>oppPossession(st),'#ff6b6b')}return} /* v3.28: no return touchdowns; a field goal gives the ball over at the spot of the kick (100 - (los - 7), at least their 20) */
 if(k.type==='xp'){
  if(k.ok){addSc('me',1);engEmit('KICK_RESULT',{type:'xp',ok:true});showBanner('EXTRA POINT IS GOOD!','+1',1.6,afterScore,myC().c)}
  else{engEmit('KICK_RESULT',{type:'xp',ok:false});showBanner('EXTRA POINT NO GOOD','',1.5,afterScore,'#ff6b6b')}
 }else if(k.type==='fg'){
  if(k.ok){addSc('me',3);engEmit('KICK_RESULT',{type:'fg',ok:true});showBanner('FIELD GOAL IS GOOD!','+3',2,afterScore,myC().c)}
  else{engEmit('KICK_RESULT',{type:'fg',ok:false});gsWrite({k:'opp',x:Math.max(20,100-l)});showBanner('NO GOOD!','',1.6,()=>oppPossession(Math.max(20,100-l)),'#ff6b6b')}
 }else{
  const st=k.tb?20:clamp(100-k.land,3,98);gsWrite({k:'opp',x:st});
  showBanner(k.tb?'PUNT · TOUCHBACK':k.short?'PUNT · DOWNED AT THE '+Math.round(100-k.land):'PUNT '+Math.round(k.land-l)+' YDS',oppBall(Math.round(st)),1.6,()=>oppPossession(st))}}

/* ---------- game over ---------- */
function endGame(){
 if(OL.on)return olEnd(); /* v1.99: an online game ends on both phones with the same score, no log, no credits */
 G.mode='over';updCtl();try{recGameEnd()}catch(e){quiet('p3:endGame',e)}try{pdaEnd()}catch(e){quiet('p3:endGame',e)}
 let win=G.me>G.op,tie=G.me===G.op,gm=G.me,go=G.op;
 const pt=G.exh?null:lgPoTie(G.me,G.op); /* v2.35: a tied playoff game of a local league: the engine's rule decides it (lg.js lgPoTie) */
 if(pt){win=pt.me;tie=false;if(pt.me)gm+=3;else go+=3}
 if(G.exh){gsClear();engEmit('FINAL',{exh:true,win,tie,gm,go});return}   /* v3.90 stage 2: the post screen is the FINAL listener (scr.js) */
 const crB=crGame(win,tie,S.phase==='playoff',null,G.me-G.op);let cr=crB.cr;   /* v3.72: the credits table (cl.js CR_EARN), same values */
 const lbl=G.label;
 const lb0=glList().slice(-1)[0];glAdd();sqNote(lb0);bxAdd(gm,go);const bxk=(r=>r?r.slice(0,6):null)(OL.on?null:bxBuild(gm,go)); /* v3.89: the week key of the recap kept on this phone */ /* v2.86: the box score of this hand-played game, in its own device key (bx.js) */ /* v2.16: if a record was added, keep the credits spent on upgrades for the stats upload (device key, not the save) */
 /* v1.84: the game log record goes in S right before the result is recorded, so the same save writes both */
 const ov0=S.over;cr=afterGameRecord(win,tie&&S.phase==='reg',cr);const crW=crWhy(cr,crB,[[ 'TITLE',S.over==='champ'&&ov0!=='champ'?CR_EARN.title:0],['RIVALRY WIN',(typeof AW!=='undefined'&&AW.rv&&AW.rv.win)?CR_EARN.rival:0]]);
 S.last=(win?'W ':tie?'T ':'L ')+gm+'-'+go+(G.home===false?' AT ':' VS ')+G.opp.name;save();try{saveNow()}catch(e){quiet('p3:endGame',e)}gsClear(); sqKick(); /* v2.16: stats upload, after the save, never waits */ /* v1.77: the result is on disk, so the saved game goes */
 const pog=awPog();awNoteGame(G.opp,gm,go,win,tie,pog);   /* v3.47 */
 engEmit('FINAL',{exh:false,win,tie,gm,go,pt,lbl,cr,crW,pog,title:S.over==='champ'&&ov0!=='champ',bxk})}   /* v3.90 stage 2: everything decided; the post screen is the FINAL listener (scr.js) */

/* ---------- halftime and box score (v1.45) ---------- */
function secondHalf(){if(G.first==='me')showBanner('2ND HALF KICKOFF',G.opp.name+' RECEIVE THE BALL',2,()=>oppPossession(25),G.oc.c);else showBanner('2ND HALF KICKOFF','YOU RECEIVE THE BALL',1.6,()=>startMyDrive(25),'#ffd400')}
const halfDue=()=>G&&!G.ot&&!G.half&&G.clock>0&&G.clock<=G.qLen*2;
function showHalf(cont){
 G.half=true;if(G.to){G.to.me=3;G.to.op=3} /* v2.40: back to 3 each at halftime */
 for(const s of['me','op']){G.qs[s][1]+=G.qs[s][2];G.qs[s][2]=0}
 G.mode='half';updCtl();
 let tnl=(()=>{try{return G.online||OL.on?null:tnHalfLine(G.tnO,G.tnD,tnLv())}catch(e){return null}})();   /* v3.88: one line when the computer has a strong read on you (middle and top levels) */
 let tryl=(()=>{try{return OL.on||!cnSetOn()?null:cnTryLine(G)}catch(e){return null}})();   /* v3.96: the coach's TRY: line (cn.js) */
 try{const h=htPlan();if(h){tnl=tnl?tnl+' '+h.line:h.line;if(h.try){if(!tryl)tryl='TRY: '+h.try+'.';else tnl+=' TRY: '+h.try+'.'}}}catch(e){quiet('p3:showHalf',e)}   /* v4.11: the 2nd-half plan (tl.js) */
 engEmit('HALF',{tnl,tryl,cont});   /* v3.90 stage 2: the halftime screen is the HALF listener (scr.js) */
 if(OL.on&&!OL.quiet)olHalfW()}
