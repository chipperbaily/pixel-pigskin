/* v5.43 (#344, step 2 job C) THE NEW ENGINE in whole games, Node only, no picture.
   usage: node pe-new.js [phone engine.js] [pack engine.js] [games]
     phone engine: default ../../engine.js.  pack: $PE_PACK, else D:/PigskinPC/pack/engine.js, else ../../../PigskinPC/pack/engine.js, else /home/claude/ne/pack/engine.js
     (no pack: SKIP). games: default 20.
   1 NEW GAMES: N exhibitions with G.eng 'new', a simple bot (throws at 1.2-2.4 s to the most open man, scrambles now and then). Every game reaches a final,
     inv.js's rules hold after every frame, the score adds up (my points = 6 TD + tries + 3 FG + 2 safeties by the events) and the box stats add up.
     Forced: a pick-six try (spot at my 3, throw into coverage), a safety try (spot at my 1), two-point tries, overtime (a tie late in the 4th). Counted: CLASSIC used as
     the safety net (aim 0), defenses swapped to their card, and the halves that ended in the middle of my drive.
   2 CLOCK: snaps a game, CLASSIC against NEW at the same quarter length, with PEN.clockK as built.
   3 NEW BESIDE CLASSIC at levels 1, 5 and 10 (the same bot, 10 games a level each): points, completion %, sacks and interceptions a game. Numbers only.
   4 CLASSIC is untouched: a CLASSIC game never calls the pack (PPNEW is a trap). */
const fs=require('fs'),path=require('path'),INV=require('./inv.js');
const PHONE=process.argv[2]||path.join(__dirname,'../../engine.js');
const PACK=[process.argv[3],process.env.PE_PACK,'D:/PigskinPC/pack/engine.js',path.join(__dirname,'../../../PigskinPC/pack/engine.js'),'/home/claude/ne/pack/engine.js'].find(p=>p&&fs.existsSync(p));
const NG=+(process.argv[4]||20);let fails=0;const ok=(c,m)=>{if(!c)fails++;console.log((c?'ok   ':'FAIL ')+m)};
if(!PACK){console.log('SKIP: no play pack (set PE_PACK=<pack engine.js>)');process.exit(0)}
const PPN=require(path.resolve(PACK));
const T=fs.readFileSync(PHONE,'utf8').replace('root.PPENGINE={','root.__x={PEN,penOn,peNow,PE,engLoad,gsWrite,gsRead,penFilmShare,penNextSetup,penSetupFor,setDiff:v=>{S.diff=v}};root.__ENG=ENG;root.PPENGINE={');
function load(seed,pack){globalThis.PPNEW=pack;const M=Object.create(Math);let s=((seed>>>0)%2147483646)+1;M.random=()=>{s=(s*16807)%2147483647;return(s-1)/2147483646};
 const g={};new Function('Math','console','globalThis',T)(M,{log(){},warn(){},error(){}},g);return{E:g.PPENGINE,X:g.__x,ENG:g.__ENG,M}}
/* the NEW bot's throw: the man with the most room (the pack's own state), phone order WR1 WR2 WR3 RB TE */
const ROLE_I={WR1:0,WR2:1,WR3:2,RB:3,TE:4};
function newThrow(A,G){const st=A.X.PEN.p&&A.X.PEN.p.state;if(!st)return;const off=st.players.filter(p=>p.side==='off'&&ROLE_I[p.role]!==undefined&&p.rtype&&p.rtype!=='BLOCK'),def=st.players.filter(p=>p.side==='def');
 let best=null,bd=-1;for(const r of off){let d=99;for(const q of def)d=Math.min(d,Math.hypot(q.x-r.x,q.y-r.y));const sc=d+(r.x-st.los||0)*.05;if(sc>bd){bd=sc;best=r}}if(best)A.E.INP.throw(G.recs[ROLE_I[best.role]])}
function game(o){const A=load(o.seed,o.pack===undefined?PPN:o.pack),{E,X,ENG,M}=A,rn=M.random,ev={},score={td:0,fg:0,saf:0,tp:0,xp:0},log={half:0,halfMid:0,ot:false,snaps:0,pick6:0,saf:0};
 if(process.env.PEN_K)X.PEN.clockK=+process.env.PEN_K;E.newGame(o.eng?{eng:o.eng}:{});X.setDiff(o.diff||5);let w=INV.watch(E,X,ENG,'seed '+o.seed);
 const mine=(k,d)=>{ev[k]=(ev[k]|0)+1;
   if(k==='TOUCHDOWN'&&d&&d.team==='me')score.td++;if(k==='TWO_PT'&&d&&d.good)score.tp++;if(k==='KICK_RESULT'&&d)(d.type==='fg'&&d.ok?score.fg++:d.type==='xp'&&d.ok?score.xp++:0);
   if(k==='SNAP')log.snaps++;if(k==='WHISTLE'){const g=E.G();const t=o.eng==='new'?X.PEN.el:g&&g.play&&g.play.t;if(t>0&&!(g&&g.pat))(log.pt=log.pt||[]).push(t)}if(k==='HALF'){log.half++;const g=E.G();if(g&&g.poss==='me'&&g.down>1)log.halfMid++}if(k==='THEY_SCORE'&&d&&d.how==='pick6')log.pick6++;if(k==='SAFETY')log.saf++;if(k==='TOUCHDOWN'&&d&&d.team==='me')log.td=(log.td|0)+1;if(k==='WHISTLE'&&d&&(d.kind==='int'||d.kind==='pick6'))log.int=(log.int|0)+1;
   };
 const EVK=['SNAP','THROW','CATCH','INCOMPLETE','INT','JUKE_TRY','JUKE','BROKEN_TACKLE','TACKLE','WHISTLE','PLAY_END','FIRST_DOWN','BIG_PLAY','SACK','TURNOVER','DOWNS','SAFETY','TOUCHDOWN','TD_PARTY','TWO_PT','THEY_SCORE','OPP_DRIVE','KICK','KICK_RESULT','ONSIDE','D_SACK','D_TAKEAWAY','D_PICK_SIX','D_THEY_SCORE','BANNER','HALF','FINAL','ASK_DEFENSE','PLAY_RESULT','MOTION','MOTION_SET','TIP'];
 const tapAll=()=>{for(const k of EVK){const o=ENG.on[k];if(o&&o.__inv)continue;const f=d=>{w.event(k);mine(k,d);return o?o(d):undefined};f.__inv=1;ENG.on[k]=f}};tapAll();   /* one wrapper per event: inv.js's checks and the counts (inv.js's own tap then skips) */
 let pm=null,n=0,ps=0,mode=null,thT=0,scr=false;const G0=()=>E.G();
 while(G0()&&G0().mode!=='over'&&n++<80000){const g=G0();
  if(g.mode!==pm&&g.mode==='presnap'&&g.poss==='me'&&!g.pat){ps++;mode=null;thT=1.2+rn()*1.2;scr=rn()<.08;
   if(o.force&&ps%11===0&&g.down<4){const s=E.state();s.los=95;s.fd=100;s.down=1;const c=g.clock;E.load(s);g.clock=c}   /* goal to go: touchdowns, then tries */
   else if(o.force&&ps%5===0&&g.down<4){const s=E.state();s.los=3;s.fd=13;s.down=1;const c=g.clock;E.load(s);g.clock=c;mode='pick'}
   else if(o.force&&ps%17===0&&g.down<4){const s=E.state();s.los=1;s.fd=11;s.down=1;const c=g.clock;E.load(s);g.clock=c;mode='hold'}
   else if(o.force&&o.ot&&!g.ot&&g.half&&g.clock<g.qLen*.2&&!log.otSet){const s=E.state();s.op=s.me;const c=g.clock;E.load(s);g.clock=c;log.otSet=1;w=INV.watch(E,X,ENG,'seed '+o.seed+' (after the tie)')}}   /* the forced tie moves a score by hand: the rules watch starts over from it */
  if(g.mode==='patchoice')E.INP.call(o.force&&rn()<.6?'two':'xp');
  if(g.mode==='live'&&o.eng==='new'&&X.PEN.p){const st=X.PEN.p.state;
   if(st.phase==='live'&&st.ball&&st.ball.state==='held'){
    if(mode==='pick'&&st.t>.9){let wr=null,wd=1e9;const def=st.players.filter(p=>p.side==='def');for(const r of st.players.filter(p=>p.side==='off'&&ROLE_I[p.role]!==undefined)){let d=99;for(const q of def)d=Math.min(d,Math.hypot(q.x-r.x,q.y-r.y));if(d<wd){wd=d;wr=r}}if(wr)E.INP.throw(g.recs[ROLE_I[wr.role]])}
    else if(mode==='hold'){}else if(scr&&st.t>.5&&st.t<thT+.6)E.INP.stick(0,rn()<.5?1:-1);else if(st.t>thT+(scr?.6:0))newThrow(A,g)}}
  pm=g.mode;if(!(o.eng==='new'&&g.mode==='live'))E.bot(rn);else if(g.mode==='live'&&X.PEN.cl)E.bot(rn);E.step(.033);tapAll();w.frame()}
 const g=G0();w.end(g&&g.mode==='over');log.ot=!!(g&&g.ot);
 const pts=score.td*6+score.xp+score.tp*2+score.fg*3;
 return{err:X.PEN.err|0,last:X.PEN.last||null,over:g&&g.mode==='over',me:g&&g.me,op:g&&g.op,pts,score,st:g&&g.st,bad:w.bad,fb:X.PEN.fb,why:X.PEN.why,nd:X.PEN.nd,log,ev}}
const t0=Date.now();
/* 1 */
{let over=0,rules=0,adds=0,stat=0,fb=0,nd=0,p6=0,saf=0,two=0,ot=0,half=0,halfMid=0;const why={},bad=[];let tds=0,ints=0,errs=0,lastErr=null;
 for(let i=0;i<NG;i++){const r=game({seed:7000+i*7919,eng:'new',diff:[1,5,10,3,7][i%5],force:true,ot:i%3===0});
  if(r.over)over++;if(!r.bad.length)rules++;else bad.push('seed '+(7000+i*7919)+': '+r.bad[0]);
  /* my score from the events; safeties for me come only from a defense, which my side never plays here */
  if(r.pts===r.me)adds++;else bad.push('seed '+(7000+i*7919)+': my score '+r.me+' vs the events '+r.pts+' '+JSON.stringify(r.score));
  const s=r.st;if(s&&s.comp<=s.att&&s.ints<=s.att&&s.sacks>=0&&s.pyd>-200)stat++;else bad.push('seed '+(7000+i*7919)+': box stats '+JSON.stringify(s));
  fb+=r.fb;nd+=r.nd;for(const k in r.why)why[k]=(why[k]|0)+r.why[k];p6+=r.log.pick6;saf+=r.log.saf;two+=(r.ev.TWO_PT|0);ot+=r.log.ot?1:0;half+=r.log.half;halfMid+=r.log.halfMid;tds+=r.log.td|0;ints+=r.log.int|0;errs+=r.err;if(r.last&&!lastErr)lastErr=r.last}
 ok(over===NG,'NEW: '+over+' of '+NG+' games reach a final');
 ok(rules===NG,'NEW: inv.js rules hold after every frame in '+rules+' of '+NG+(bad.length?'\n       '+bad.slice(0,6).join('\n       '):''));
 ok(adds===NG,'NEW: my score adds up from the events in '+adds+' of '+NG);
 ok(stat===NG,'NEW: the box stats add up in '+stat+' of '+NG);
 console.log('     NOTE pick-sixes seen: '+p6+' in '+NG+' games (about 1 in 8 games, so 20 games often show none: a note, not a check; #357)');ok(saf>0,'NEW: a safety happened ('+saf+')');ok(two>0,'NEW: two-point tries ('+two+')');ok(ot>0,'NEW: overtime ('+ot+' games)');
 ok(halfMid>0,'NEW: a half ended in the middle of my drive ('+halfMid+' of '+half+' halves)');
 const fbc=fb-(why['pack error']|0);ok(fbc===0,'NEW: CLASSIC used as the safety net for a call or defense the pack refused: '+fbc+' times'+(fbc?' '+JSON.stringify(why):''));
 console.log('     WATCH (the pack\'s own bug, for PC engine): pack errors caught mid-play, that snap went to CLASSIC: '+errs+(lastErr?' (first: '+lastErr.msg+'; setup in /tmp/pe-new-err.json)':''));if(lastErr)fs.writeFileSync('/tmp/pe-new-err.json',JSON.stringify(lastErr,null,1));
 console.log('     defenses swapped to their card: '+nd+'; my TDs '+tds+', picks '+ints)}
/* 2 + 3 */
{const lv={},sn={classic:[],new:[]},pt={};
 for(const L of[1,5,10])for(const eng of['classic','new']){const a={g:0,pts:0,opp:0,att:0,comp:0,sacks:0,ints:0,snaps:0};
  for(let i=0;i<10;i++){const r=game({seed:31000+L*1009+i*7919,eng:eng==='new'?'new':null,diff:L});a.g++;a.pts+=r.me;a.opp+=r.op;a.att+=r.st.att;a.comp+=r.st.comp;a.sacks+=r.st.sacks;a.ints+=r.st.ints;a.snaps+=r.log.snaps;sn[eng].push(r.log.snaps);(pt[eng]=pt[eng]||[]).push(...(r.log.pt||[]))}
  lv[L+eng]=a}
 const avg=a=>a.reduce((x,y)=>x+y,0)/a.length,c=avg(sn.classic),nw=avg(sn.new);
 console.log('     CLOCK (clockK '+(process.env.PEN_K||load(1,PPN).X.PEN.clockK)+'): snaps a game CLASSIC '+c.toFixed(1)+', NEW '+nw.toFixed(1)+' (ratio '+(nw/c).toFixed(2)+')');
 {const pc=avg(pt.classic),pn=avg(pt.new),K=+(process.env.PEN_K||load(1,PPN).X.PEN.clockK);console.log('     PLAY LENGTH: CLASSIC '+pc.toFixed(2)+' game s a play (it ticks live), NEW '+pn.toFixed(2)+' real s a play; the even clockK is '+(pc/pn).toFixed(2)+'; built with '+K+' (NEW charges '+(pn*K).toFixed(2)+' a play)');
  ok(Math.abs(pn*K/pc-1)<.1,'CLOCK: a NEW play costs the clock about what a CLASSIC play does (within 10%)')}
 ok(Math.abs(nw/c-1)<.15,'CLOCK: NEW has about as many snaps a game as CLASSIC (within 15%)');
 console.log('     level  engine   my pts  their pts  comp %  att  sacks  ints   (a game, 10 games each)');
 for(const L of[1,5,10])for(const eng of['classic','new']){const a=lv[L+eng];console.log('     L'+String(L).padEnd(5)+eng.padEnd(8)+(a.pts/a.g).toFixed(1).padStart(7)+(a.opp/a.g).toFixed(1).padStart(10)+(100*a.comp/Math.max(1,a.att)).toFixed(1).padStart(8)+(a.att/a.g).toFixed(1).padStart(6)+(a.sacks/a.g).toFixed(1).padStart(7)+(a.ints/a.g).toFixed(1).padStart(6))}}
/* 5 the save keeps the engine */
{const A=load(4242,PPN),{E}=A;const T2=T;void T2;E.newGame({eng:'new'});let n=0;while(E.G().mode!=='presnap'&&n++<3000){E.bot(A.M.random);E.step(.033)}
 A.X.gsWrite();const o=A.X.gsRead();ok(E.G().eng==='new'&&o&&o.g&&o.g.eng==='new','SAVE: a NEW Quick Play has G.eng new and its mid-game save keeps it (a missing eng is CLASSIC)');
 const B=load(4243,PPN);B.E.newGame({});ok(!B.E.G().eng,'SAVE: a CLASSIC game has no eng field (its save is as before)');}
/* 6 SEND LAST PLAY (#374, pack 11+): the last NEW play's film is kept, and PPNEW.replay plays it back to the same result */
{const P=PPN;if(typeof P.replay!=='function'){console.log('SKIP SEND LAST PLAY: this pack has no film (pack 11+)')}else{const A=load(5151,PPN),{E,X}=A;E.newGame({eng:'new'});let n=0,plays=0,same=0,kept=0;
 let lastKind=null;const w0=A.ENG.on.WHISTLE;A.ENG.on.WHISTLE=d=>{lastKind=d&&d.kind;return w0?w0(d):undefined};
 while(E.G().mode!=='over'&&plays<12&&n++<40000){const g=E.G();const was=g.mode;if(g.mode==='live'&&X.PEN.p){const st=X.PEN.p.state;if(st.phase==='live'&&st.ball&&st.ball.state==='held'&&st.t>1.6)newThrow(A,g)}
  if(!(g.mode==='live'))E.bot(A.M.random);const f0=X.PEN.film,k0=X.PEN.kick;E.step(.033);const f1=X.PEN.film;if(X.PEN.kick&&X.PEN.kick!==k0)lastKind=X.PEN.kick.kind;   /* v5.77: a GRIDIRON kick has no WHISTLE; its result is PEN.kick */
  if(f1&&f1!==f0){plays++;if(f1.txt&&f1.txt.length>200)kept++;try{const r=P.replay(f1.txt);const rr=r&&r.result&&r.result();if(rr&&rr.kind===lastKind)same++}catch(e){}}}
 ok(plays>=8&&kept===plays,'SEND LAST PLAY: a film is kept after every NEW play ('+kept+' of '+plays+')');
 ok(same===plays,'SEND LAST PLAY: every kept film replays to the same kind of play end as the game saw ('+same+' of '+plays+')');
 ok(typeof X.penFilmShare==='function','SEND LAST PLAY: penFilmShare is there for the button')}}
/* 7 THE NEXT PLAY'S LINE-UP (#400): penNextSetup at every whistle the drive goes on from. The setup it gives matches the snap's own (spot, down, distance,
   hash, the CPU's defense and look; the call is the suggested one), and a whole game is identical with or without it (the same work, sooner: no extra draws). */
{const run=(prev,seed)=>{const A=load(seed,PPN),{E,X}=A;E.newGame({eng:'new'});X.setDiff(5);let n=0,pm=null,pend=null,made=0,match=0,nul=0,kicked=0,chk=0,bad=[];const log=[];
  const w0=A.ENG.on.WHISTLE;A.ENG.on.WHISTLE=d=>{log.push((d&&d.kind)+' '+E.G().rs);return w0?w0(d):undefined};
  const k0=A.ENG.on.KICK;A.ENG.on.KICK=d=>{if(pend){pend=null;kicked++}return k0?k0(d):undefined};   /* a 4th down kicked instead: that line-up was for a snap that never came */
  const s0=A.ENG.on.SNAP;A.ENG.on.SNAP=d=>{const g=E.G();log.push('snap '+g.los+' '+g.down+' '+(g.def&&g.def.id)+' '+(g.look&&g.look.id)+' '+g.rs);if(pend){const hs=Math.max(-1,Math.min(1,(+g.bd||0)/5));const now={los:g.los,down:g.down,togo:g.fd-g.los,hash:hs,def:g.def&&g.def.id,look:g.look?g.look.id:null};const ok=now.los===pend.spot.los&&now.down===pend.spot.down&&now.togo===pend.spot.togo&&Math.abs(now.hash-pend.spot.hash)<1e-9&&now.def===pend.def.id&&now.look===pend.def.look;if(ok)match++;else bad.push(JSON.stringify([pend.spot,pend.def,now]).slice(0,300));pend=null}return s0?s0(d):undefined};
  while(E.G().mode!=='over'&&n++<60000){const g=E.G();
   if(prev&&g.mode==='banner'&&pm!=='banner'){const su=X.penNextSetup();if(su){made++;pend=su;try{if(PPN.check(su).supported)chk++;else bad.push('check refused: '+PPN.check(su).reason)}catch(e){bad.push('check threw: '+e.message)}if(X.penNextSetup()!==su)bad.push('second call not the same')}else nul++}
   if(g.mode==='live'&&X.PEN.p){const st=X.PEN.p.state;if(st.phase==='live'&&st.ball&&st.ball.state==='held'&&st.t>1.6)newThrow(A,g)}
   pm=g.mode;if(g.mode!=='live')E.bot(A.M.random);E.step(.033)}
  return{log,made,match,nul,kicked,chk,bad,over:E.G().mode==='over',me:E.G().me,op:E.G().op}};
 let made=0,match=0,nul=0,kicked=0,chk=0,same=0,bad=[];const G7=5;
 for(let i=0;i<G7;i++){const a=run(false,8100+i*977),b=run(true,8100+i*977);made+=b.made;match+=b.match;nul+=b.nul;kicked+=b.kicked;chk+=b.chk;bad.push(...b.bad);if(JSON.stringify(a.log)===JSON.stringify(b.log)&&a.over&&b.over)same++}
 ok(made>20&&match+kicked===made,'NEXT PLAY: penNextSetup made '+made+' line-ups; '+match+' match the snap (spot, down, distance, hash, the CPU defense and look), '+kicked+' were 4th downs the bot kicked instead; '+nul+' whistles had none (scores, turnovers, kicks, half ends)'+(bad.length?'\n       '+bad.slice(0,3).join('\n       '):''));
 ok(chk===made,'NEXT PLAY: the pack accepts every line-up setup (PPNEW.check: '+chk+' of '+made+')');
 ok(same===G7,'NEXT PLAY: '+same+' of '+G7+' whole NEW games identical with and without it (every whistle and snap, G.rs included)')}
/* 4 */
{const trap=new Proxy({},{get(){throw new Error('a CLASSIC game touched the pack')}});let err=null;try{const r=game({seed:99,eng:null,diff:5,pack:trap});if(!r.over)err='did not finish'}catch(e){err=e.message}
 ok(!err,'CLASSIC: a whole game never touches the pack'+(err?' ('+err+')':''))}
console.log((fails?fails+' FAILED':'ALL OK')+' ('+((Date.now()-t0)/1000).toFixed(1)+' s)');process.exit(fails?1:0)
