/* v5.41 (#331) THE PLAY CONNECTION, step 1: the checks, one suite.
   usage:  node pe-same.js [new engine.js] [old engine.js] [games]
     new: default ../../engine.js (the build being checked).  old: the build before the connection (default $PE_OLD, else tests/pe-old-engine.js);
     with no old build the SAME GAME part is SKIP (the other parts still run).
   1 SAME GAME   N seeded engine games (default 20) and 3 DEFENSE ONLY, played on the old and the new build with the same inputs: after every event the score, clock, spot,
                 down, distance, hash, G.rs, stats, recap, run-off and the event list with its data must be identical. The inputs force the rare plays: READ OPTION (keep and
                 give), JET SWEEP, DRAW, a QB scramble, KNEEL, onside, two-point tries, a spot at the 1 (safeties) and at the 3 with deep throws (pick sixes). Kinds are counted.
   2 DUMMY       a test-only second engine (it moves no players; after 1 s it returns a scripted PLAY RESULT): one result of every kind. Down, distance, spot, clock, score,
                 stats and banner are right, and applyPlay runs with traps on G.play / defs / rush / recs / ol / qb that throw on any read.
   3 SETUP       the PLAY SETUP is plain data (JSON round trip), has every field, and making it draws nothing from G.rs.
   Exit 1 on any failure. */
const fs=require('fs'),path=require('path');
const NEW=process.argv[2]||[path.join(__dirname,'../../engine.js'),path.join(__dirname,'../engine.js')].find(p=>fs.existsSync(p));
const OLD=process.argv[3]||process.env.PE_OLD||path.join(__dirname,'pe-old-engine.js');
const NG=+(process.argv[4]||20);
let fails=0;const ok=(c,m)=>{if(!c)fails++;console.log((c?'ok   ':'FAIL ')+m)};
const TXT={};
function load(file,seed){if(!TXT[file])TXT[file]=fs.readFileSync(file,'utf8').replace('root.PPENGINE={',
  'root.__G=()=>G;root.__S=()=>S;root.__ENG=ENG;root.__x={setDiff:v=>{S.diff=v},engLoad:engLoad,applyCall:()=>applyCall(),PE:typeof PE!=="undefined"?PE:null,peAdd:typeof peAdd!=="undefined"?peAdd:null,pePlayEnd:typeof pePlayEnd!=="undefined"?pePlayEnd:null,applyPlay:typeof applyPlay!=="undefined"?applyPlay:null,grn,peSetup:typeof peSetup!=="undefined"?peSetup:null,setDef:id=>{DEFFORCE=id||null}};root.PPENGINE={');
 const M=Object.create(Math);let s=((seed>>>0)%2147483646)+1;M.random=()=>{s=(s*16807)%2147483647;return(s-1)/2147483646};
 const g={};new Function('Math','console','globalThis',TXT[file])(M,{log(){},warn(){},error(){}},g);return{E:g.PPENGINE,G:g.__G,S:g.__S,ENG:g.__ENG,X:g.__x,M}}
/* a safe, short copy of event data: numbers, strings, booleans, plain objects and arrays to depth 3; players and functions are left out */
function safe(v,d){if(v==null||typeof v==='number'||typeof v==='string'||typeof v==='boolean')return typeof v==='number'?Math.round(v*1e6)/1e6:v;
 if(typeof v==='function')return'fn';if(d>3)return'…';if(Array.isArray(v))return v.slice(0,40).map(x=>safe(x,d+1));
 if(typeof v==='object'){if('vx' in v&&'x' in v)return{player:v.k||'',nm:v.nm||''};const o={};for(const k of Object.keys(v).sort())o[k]=safe(v[k],d+1);return o}return String(v)}
const dig=G=>G?JSON.stringify(safe({me:G.me,op:G.op,clock:G.clock,los:G.los,down:G.down,fd:G.fd,bd:G.bd,rs:G.rs,mode:G.mode,poss:G.poss,pat:G.pat,ot:G.ot,half:G.half,
 st:G.st,ost:G.ost,recap:G.recap,r2:G.r2,ro:G.ro,roP:G.roP,hold:G.hold,bp:G.bp,qs:G.qs,bigp:G.bigp,rev:G.rev,tdP:G.tdP,to:G.to},0)):'null';
const RUNS=['READ OPTION','JET SWEEP','DRAW','DIVE','TOSS','POWER','QB SNEAK','SINGLE WING','INSIDE ZONE','STRETCH'];
function play(file,seed,o){const A=load(file,seed),{E,M}=A,log=[],kinds={},extra={spot95:0,scramble:0,keep:0,read:0,jet:0,draw:0,kneel:0,two:0,onside:0,spot1:0,spot3:0};
 const ENG=A.ENG;ENG.on=new Proxy(ENG.on,{get(t,k){const f=t[k];return d=>{log.push(k+' '+JSON.stringify(safe(d,0))+' | '+dig(A.G()));if(k==='WHISTLE'&&d&&!o.dfo)kinds[d.kind]=(kinds[d.kind]|0)+1;if(k==='TWO_PT')extra.two++;if(k==='SAFETY')extra.safety=(extra.safety|0)+1;return f?f(d):undefined}}});
 E.newGame(o.dfo?{dfo:true}:{});A.X.setDiff(o.diff);const S=A.S(),rn=M.random;let pm=null,n=0,ps=0,scr=false;
 const pick=nm=>{const i=(S.plays||[]).findIndex(p=>p.name===nm);if(i>=0){S.call=i;try{A.X.applyCall()}catch(e){}return true}return false};
 while(A.G()&&A.G().mode!=='over'&&n++<60000){const g=A.G();
  if(g.mode!==pm&&g.mode==='presnap'&&g.poss==='me'&&!g.dfo&&!g.pat){ps++;const r=rn();scr=false;
   if(ps%41===0&&g.down<4){const st=E.state();st.clock=Math.min(st.clock,g.qLen*0.25);st.me=Math.max(st.me,st.op+3);st.half=true;E.load(st);E.INP.call('kneel');if(A.G().play&&A.G().play.kneel)extra.kneel++}   /* late, ahead: KNEEL */
   else if(ps%17===0&&g.down<4){const st=E.state();st.los=1;st.fd=11;st.down=1;E.load(st);extra.spot1++;try{A.X.applyCall()}catch(e){}}
   else if(ps%11===0&&g.down<4){const st=E.state();st.los=95;st.fd=100;st.down=1;E.load(st);extra.spot95=(extra.spot95|0)+1;try{A.X.applyCall()}catch(e){}}
   else if(ps%13===0&&g.down<4){const st=E.state();st.los=3;st.fd=13;st.down=1;E.load(st);extra.spot3++;pick('FOUR VERTS');scr='pick'}
   else if(r<.10){if(pick('READ OPTION'))extra.read++}else if(r<.16){if(pick('JET SWEEP'))extra.jet++}else if(r<.22){if(pick('DRAW'))extra.draw++}
   else if(r<.30)pick(RUNS[Math.floor(rn()*RUNS.length)]);else if(r<.38){S.call=Math.floor(rn()*S.plays.length);try{A.X.applyCall()}catch(e){}}
   else if(r<.43)scr=true;else if(r<.47)scr='hold';else if(r<.48)E.INP.timeout();else if(r<.53)E.INP.motion()}
  if(g.mode!==pm&&g.mode==='kickoff'&&rn()<.2){E.INP.call('onside');extra.onside++}
  if(g.mode==='patchoice')E.INP.call('two');   /* every try is a two-point try (a play through endPlay's try branch) */
  if(g.mode==='live'&&g.play){const p=g.play;
   if(p.opt&&!p.opt.done&&p.t>.25&&rn()<.05){E.INP.keep();extra.keep++}
   if(scr==='hold'){}   /* the QB holds the ball (no bot throw): sacks */
   else if(scr==='pick'){if(p.type==='pass'&&p.phase==='back'&&p.t>.9){let w=null,wd=1e9;for(const r of g.recs){let dd=99;for(const d of g.defs)dd=Math.min(dd,Math.hypot(d.x-r.x,d.y-r.y));if(dd<wd){wd=dd;w=r}}E.INP.throw(w)}}   /* from the 3: throw into the tightest coverage (pick sixes) */
   else if(scr&&p.type==='pass'&&p.phase==='back'){E.INP.qbMove(ps%2?.3:0,(ps>>1)%2?1:-1,false);if(p.t>.4&&!p.__pes){p.__pes=1;extra.scramble++}}
   else if(rn()<.004)E.INP.juke()}
  pm=g.mode;if(!(scr&&g.mode==='live'&&g.play&&g.play.phase==='back'&&(scr==='pick'||scr==='hold'||ps%2===0)))E.bot(rn);E.step(.033);   /* a sideline scramble (every other one): no bot throw, he runs to the sideline */if(n%30===0)log.push('t '+dig(A.G()))}
 const g=A.G();return{log,kinds,extra,over:!!g&&g.mode==='over',me:g&&g.me,op:g&&g.op,n}}
const t0=Date.now();
/* ---------- 1 SAME GAME ---------- */
if(!fs.existsSync(OLD))console.log('SKIP SAME GAME: no old build at '+OLD);
else{const tot={},ex={};let games=0,same=0;
 const list=[];for(let i=0;i<NG;i++)list.push({seed:5000+i*7919,diff:[1,4,7,10][i%4],dfo:false});for(let i=0;i<3;i++)list.push({seed:91000+i*104729,diff:[3,6,9][i],dfo:true});
 for(const c of list){const a=play(OLD,c.seed,c),b=play(NEW,c.seed,c);games++;
  let d=-1;const L=Math.max(a.log.length,b.log.length);for(let i=0;i<L;i++)if(a.log[i]!==b.log[i]){d=i;break}
  const what=(c.dfo?'DEFENSE ONLY':'game')+' seed '+c.seed+' L'+c.diff+': '+b.me+'-'+b.op+', '+b.log.length+' log lines';
  if(d<0&&a.over&&b.over){same++;ok(true,what+' identical')}else ok(false,what+(d<0?' did not finish':' differs at line '+d+'\n  old: '+(a.log[d]||'(end)').slice(0,600)+'\n  new: '+(b.log[d]||'(end)').slice(0,600)));
  for(const k in b.kinds)tot[k]=(tot[k]|0)+b.kinds[k];for(const k in b.extra)ex[k]=(ex[k]|0)+b.extra[k]}
 console.log('     play ends (my offense, not DEFENSE ONLY): '+Object.keys(tot).sort().map(k=>k+' '+tot[k]).join(', '));
 console.log('     forced: '+Object.keys(ex).map(k=>k+' '+ex[k]).join(', '));
 for(const k of['tackle','oob','td','sack','incomplete','int','pick6','fumble'])ok((tot[k]|0)>0,'SAME GAME covered a '+k);
 for(const k of['scramble','keep','read','jet','draw','kneel','two','spot1','safety'])ok((ex[k]|0)>0,'SAME GAME forced '+k);
 ok(same===games,'SAME GAME: '+same+' of '+games+' games identical, event for event')}
/* ---------- 2 DUMMY ---------- */
{const A=load(NEW,4242),{E,X}=A;
 ok(!!(X.PE&&X.peAdd&&X.pePlayEnd&&X.applyPlay),'the new build has the play connection (PE, peAdd, pePlayEnd, applyPlay)');
 if(X.PE){let script=null,setup=null,trapHit=[];const evs=[];
  const ENG=A.ENG;ENG.on=new Proxy(ENG.on,{get(t,k){const f=t[k];return d=>{evs.push([k,d]);return f?f(d):undefined}}});
  const TRAPS=['play','defs','rush','recs','ol','qb'];
  X.peAdd({id:'dummy',start:s=>{setup=s;A.t=0},step:dt=>{A.t+=dt;if(A.t<1)return;const G=A.G(),keep={};
    const box={};for(const k of TRAPS){keep[k]=G[k];const b=box[k]={set:false,val:undefined};Object.defineProperty(G,k,{configurable:true,enumerable:true,get(){if(b.set)return b.val;trapHit.push(k);throw new Error('applyPlay read G.'+k)},set(v){b.set=true;b.val=v}})}
    try{X.pePlayEnd(script)}catch(e){trapHit.push('threw: '+e.message)}
    for(const k of TRAPS){const b=box[k];delete G[k];G[k]=b.set?b.val:keep[k]}
    if(G.play&&G.play.phase!=='done')G.play.phase='done'},act:{}});
  X.PE.cur='dummy';E.newGame({});X.setDiff(5);
  const G=()=>A.G(),go=(cap)=>{let n=0;while(n++<(cap||4000)){const g=G();if(g.mode==='presnap'&&g.poss==='me')return true;if(g.mode==='over')return false;if(g.mode==='patchoice'){E.INP.call('xp');}else E.bot(A.M.random);E.step(.033)}return false};
  const snapOne=(r,type)=>{script=r;evs.length=0;trapHit=[];const g=G(),pre={los:g.los,down:g.down,fd:g.fd,clock:g.clock,me:g.me,op:g.op,att:g.st.att,pyd:g.st.pyd,ryd:g.st.ryd,ints:g.st.ints,sacks:g.st.sacks,to:g.st.to,fdn:g.st.fdn,rs:g.rs};
   E.INP.snap(type||'pass');let n=0;while(G().mode==='live'&&n++<200)E.step(.033);return{pre,ev:evs.map(e=>e[0]),ban:G().bn?G().bn.t||G().bn.title||'':'',g:G()}};
  const R=(kind,o)=>Object.assign({kind,x:0,across:0,type:'pass',run:false,secs:6,clockDone:false,who:{nm:'DUMMY RB',pos:'RB',slot:'RB',key:'DUMMY RB'},passer:'QB',ret:null,ctx:null,qx:0,qy:20,ry:20,bp:{x:0,y:20},td:null,rc:{pass:true,rn:true,tgt:'RB',side:'M',by:'LB'}},o);
  const bTitle=g=>JSON.stringify(g.bn||{});
  /* set a known spot before each scripted play */
  const at=(los,down,fd)=>{const st=E.state();st.los=los;st.down=down;st.fd=fd;st.clock=Math.max(st.clock,300);E.load(st);try{X.applyCall()}catch(e){}};
  go();
  // tackle: a 7-yard catch, 2nd & 3
  at(40,1,50);let s=snapOne(R('tackle',{x:47,bp:{x:47,y:24},ctx:44}));let g=s.g;
  ok(g.los===47&&g.down===2&&g.fd===50&&g.st.pyd===s.pre.pyd+7&&/\+7/.test(bTitle(g))&&s.ev.includes('WHISTLE')&&s.ev.includes('PLAY_END'),'DUMMY tackle: 7 yards, 2nd & 3 at the 47, pass yards +7, banner +7 (los '+g.los+' down '+g.down+' fd '+g.fd+')');
  ok(Math.abs((s.pre.clock-6-5)-g.clock)<1e-6||Math.abs((s.pre.clock-6)-g.clock)<1e-6||g.roP===5,'DUMMY tackle: 6 s from the result plus the in-bounds run-off (clock '+s.pre.clock.toFixed(1)+' -> '+g.clock.toFixed(1)+')');
  ok(trapHit.length===0,'DUMMY tackle: applyPlay read none of G.play / defs / rush / recs / ol / qb'+(trapHit.length?' (read: '+trapHit.join(', ')+')':''));
  ok(!!setup&&setup.spot&&setup.spot.los===40&&setup.spot.down===1&&setup.spot.togo===10,'DUMMY got the PLAY SETUP at the snap (spot 40, 1st & 10)');
  go();
  // first down by a run
  at(30,3,35);s=snapOne(R('tackle',{x:42,type:'run',run:true,bp:{x:42,y:18},rc:{pass:false,rn:true,dir:'LEFT',by:'S'}}),'run');g=s.g;
  ok(g.los===42&&g.down===1&&g.fd===52&&g.st.ryd===s.pre.ryd+12&&g.st.fdn===s.pre.fdn+1&&s.ev.includes('FIRST_DOWN')&&g.recap&&g.recap.kind==='run'&&g.recap.by==='S','DUMMY run: 12 yards, FIRST DOWN, 1st & 10 at the 42, rush yards +12, recap run by S');
  ok(trapHit.length===0,'DUMMY run: no trap hit'+(trapHit.length?' ('+trapHit.join(', ')+')':''));
  go();
  // out of bounds: clock stops (no run-off)
  at(50,1,60);s=snapOne(R('oob',{x:54,bp:{x:54,y:.3}}));g=s.g;
  ok(g.los===54&&g.down===2&&Math.abs(g.clock-(s.pre.clock-6))<1e-6&&g.ro===0&&g.roP===0,'DUMMY oob: 4 yards, 2nd & 6, only the 6 s of the play come off (no run-off)');
  go();
  // incomplete: same spot, next down, the clock only loses the play's seconds
  at(50,2,60);s=snapOne(R('incomplete',{x:50,rc:{pass:true,rn:false,tgt:'WR1',side:'L',why:'DROPPED'}}));g=s.g;
  ok(g.los===50&&g.down===3&&Math.abs(g.clock-(s.pre.clock-6))<1e-6&&/INCOMPLETE/.test(bTitle(g))&&g.recap&&g.recap.why==='DROPPED','DUMMY incomplete: 3rd & 10 at the 50, INCOMPLETE banner, recap DROPPED');
  ok(trapHit.length===0,'DUMMY incomplete: no trap hit');
  go();
  // sack
  at(60,1,70);s=snapOne(R('sack',{x:53,bp:{x:53,y:20},who:null,rc:{pass:true,rn:false,st:2.9,by:'DL'}}));g=s.g;
  ok(g.los===53&&g.down===2&&g.fd===70&&g.st.sacks===s.pre.sacks+1&&/SACKED! -7/.test(bTitle(g))&&s.ev.includes('SACK')&&g.recap&&g.recap.by==='DL'&&g.recap.ttt===2.9,'DUMMY sack: -7, 2nd & 17, sacks +1, banner SACKED! -7 YDS, recap by DL in 2.9 s');
  go();
  // touchdown
  at(80,1,90);const me0=G().me;s=snapOne(R('td',{x:100.5,bp:{x:101,y:12},td:{x:101,y:12}}));g=s.g;
  ok(g.me===me0+6&&g.st.ptd>=1&&s.ev.includes('TOUCHDOWN')&&/TOUCHDOWN/.test(bTitle(g)),'DUMMY td: +6, pass TD counted, TOUCHDOWN banner and event');
  ok(trapHit.length===0,'DUMMY td: no trap hit');
  /* the try: a dummy two-point try */
  {let n=0;while(G().mode!=='patchoice'&&n++<400)E.step(.033);E.INP.call('two');n=0;while(G().mode!=='presnap'&&n++<400)E.step(.033);
   const m0=G().me;s=snapOne(R('td',{x:100.5,bp:{x:101,y:20},td:{x:101,y:20}}));g=s.g;ok(g.me===m0+2&&s.ev.includes('TWO_PT')&&!g.pat,'DUMMY two-point try: +2, TWO_PT event, the try is over')}
  go();
  // fumble
  at(45,1,55);const op0=G().op;s=snapOne(R('fumble',{x:48,bp:{x:48,y:20}}));g=s.g;
  ok(g.st.to===s.pre.to+1&&s.ev.includes('TURNOVER')&&/FUMBLE/.test(bTitle(g)),'DUMMY fumble: turnovers +1, TURNOVER event, FUMBLE! banner');
  go();
  // interception with a return
  at(45,2,55);s=snapOne(R('int',{x:60,ret:{x0:70},bp:{x:60,y:10},rc:{pass:true,rn:false,tgt:'WR2',side:'R',by:'CB',ret0:70}}));g=s.g;
  ok(g.st.ints===s.pre.ints+1&&g.st.to===s.pre.to+1&&/INTERCEPTED/.test(bTitle(g))&&/RETURNED 10 YDS/.test(bTitle(g))&&g.recap&&g.recap.ret===10&&g.recap.by==='CB','DUMMY int: ints +1, INTERCEPTED! returned 10 yds, recap by CB');
  ok(trapHit.length===0,'DUMMY int: no trap hit');
  go();
  // pick six
  at(30,1,40);const op1=G().op;s=snapOne(R('pick6',{x:-.5,ret:{x0:35},bp:{x:-1,y:20},td:{x:-1,y:20},rc:{pass:true,rn:false,by:'S',ret0:35}}));g=s.g;
  ok(g.op>=op1+6&&g.st.ints===s.pre.ints+1&&/PICK SIX/.test(bTitle(g))&&s.ev.includes('THEY_SCORE'),'DUMMY pick6: they score 6 or 7, ints +1, PICK SIX! banner');
  go();
  // safety
  at(3,1,13);const op2=G().op;s=snapOne(R('tackle',{x:-1,type:'run',run:true,bp:{x:-1,y:20},rc:{pass:false,rn:true,dir:'MIDDLE',by:'DL'}}),'run');g=s.g;
  ok(g.op===op2+2&&s.ev.includes('SAFETY')&&/SAFETY/.test(bTitle(g)),'DUMMY safety: they get 2, SAFETY event and banner');
  go();
  // turnover on downs
  at(50,4,55);s=snapOne(R('tackle',{x:52,type:'run',run:true,bp:{x:52,y:20},rc:{pass:false,rn:true}}),'run');g=s.g;
  ok(s.ev.includes('DOWNS')&&/TURNOVER ON DOWNS/.test(bTitle(g)),'DUMMY 4th down short: TURNOVER ON DOWNS');
  go();
  // the quarter line: a play that would run past the end of the quarter stops the clock at the line
  {const st=E.state();const q=A.G().qLen;st.clock=q*3+3;st.los=40;st.down=1;st.fd=50;E.load(st);try{X.applyCall()}catch(e){}
   s=snapOne(R('tackle',{x:44,bp:{x:44,y:20},secs:8}));g=s.g;ok(Math.abs(g.clock-q*3)<1e-6&&g.hold===true,'DUMMY clock: 8 s with 3 s left in the quarter stop at the quarter line (clock '+g.clock+')')}
  ok(trapHit.length===0,'DUMMY: no trap hit in any scripted play');
  X.PE.cur='classic'}}
/* ---------- 3 SETUP ---------- */
{const A=load(NEW,777),{E,X}=A;if(X.PE){E.newGame({});let n=0;while(n++<3000&&!(A.G().mode==='presnap'&&A.G().poss==='me')){E.bot(A.M.random);E.step(.033)}
  const g=A.G(),rs0=g.rs;E.INP.snap('pass');const s=X.PE.setup;
  ok(!!s&&JSON.stringify(JSON.parse(JSON.stringify(s)))===JSON.stringify(s),'SETUP: made at the snap and plain data (JSON round trip)');
  const need={teams:['me','them','roster'],call:['name','run','kind','pa','draw','flip','motion','check','spots'],def:['id','name','look','slant'],spot:['los','down','togo','fd','pat','hash'],moment:['clock','toQ','me','op','home','level','ot','half','seed']};
  const miss=[];for(const k in need)for(const f of need[k])if(!s||!s[k]||!(f in s[k]))miss.push(k+'.'+f);ok(miss.length===0,'SETUP: every field is there'+(miss.length?' (missing '+miss.join(', ')+')':''));
  ok(!!s&&s.call.spots.recs.length===5&&s.call.spots.ol.length===5&&Math.abs(s.spot.hash)<=1,'SETUP: 5 linemen, 5 receivers with routes, hash as a share -1..1');
  /* making a setup draws nothing: G.rs is the same before and after one more */
  let mr=0;const mr0=A.M.random;A.M.random=()=>{mr++;return mr0()};const before=A.G().rs;const s2=X.peSetup('pass');A.M.random=mr0;ok(!!s2&&before===A.G().rs&&mr===0,'SETUP: making it draws no number from G.rs or Math.random');}}
console.log((fails?fails+' FAILED':'ALL OK')+' ('+((Date.now()-t0)/1000).toFixed(1)+' s)');process.exit(fails?1:0)
