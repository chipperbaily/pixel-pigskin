/* v5.77 (#457, #459, Gameplay) GRIDIRON FIELD GOALS, EXTRA POINTS, PUNTS AND PUNT RETURNS through the pack (pack 28+; punts 29+). Node only, about 40 s.
   usage: node v577kick.js [engine.js] [pack engine.js]   (defaults ../../engine.js and the pack in ../../play3d/current.js)
   1 every field goal and extra point the bot tries in GRIDIRON games is a pack kick play (no PIXEL kick, no fallback), and the made / tried counts match the pack's results;
   2 each kick books as PIXEL's: +3 / +1 on a good kick, a missed field goal gives the ball over, a field goal takes 5 s off the clock, an extra point none;
   3 make rates beside PIXEL's on the same seeds (a note);  4 a pack that breaks mid-kick: that kick is PIXEL's and the game goes on;  5 PIXEL games never call the pack;
   6 (pack 29+) every punt of mine is a pack punt and every opponent drive that ends in a punt hands over to a pack PUNT RETURN; after a return my drive starts at the result's x. */
const fs=require('fs'),path=require('path');const ENG=process.argv[2]||path.join(__dirname,'../../engine.js');
let PK=process.argv[3];if(!PK){try{const c=fs.readFileSync(path.join(__dirname,'../../play3d/current.js'),'utf8');PK=path.join(__dirname,'../../play3d',(c.match(/pack:(\d+)/)||[])[1],'engine.js')}catch(e){}}
if(!PK||!fs.existsSync(PK)){console.log('SKIP: no play pack');process.exit(0)}
const PPN=require(path.resolve(PK));if((+PPN.pack||0)<28){console.log('SKIP: pack '+PPN.pack+' has no kick play (28+)');process.exit(0)}let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
const T=fs.readFileSync(ENG,'utf8').replace('root.PPENGINE={','root.__x={PEN,S:()=>S,setDiff:v=>{S.diff=v}};root.ENG__=ENG;{const q1=startMyDrive;startMyDrive=function(){if(PEN.od&&PEN.od.sub==="punt")root.__pt=(root.__pt|0)+1;return q1.apply(this,arguments)}}root.PPENGINE={');
function load(seed,pack){const kp={n:0,res:[],brk:0};const P=Object.create(pack);P.play=function(su,o){const p=pack.play(su,o);if(su&&su.kick&&p&&p.supported){kp.n++;const r0=p.result;p.result=function(){const r=r0.apply(this,arguments);if(r)kp.res.push({type:su.kick.type,r});return r};if(kp.brk&&kp.n===kp.brk){const s0=p.step;let k=0;p.step=function(){if(++k>5)throw new Error('test break');return s0.apply(this,arguments)}}}return p};
 globalThis.PPNEW=P;const M=Object.create(Math);let s=((seed>>>0)%2147483646)+1;M.random=()=>{s=(s*16807)%2147483647;return(s-1)/2147483646};const g={};new Function('Math','console','globalThis',T)(M,{log(){},warn(){},error(){}},g);return{E:g.PPENGINE,X:g.__x,ENG:g.ENG__,M,kp,g}}
const RI={WR1:0,WR2:1,WR3:2,RB:3,TE:4};
function thr(E,X,g){const st=X.PEN.p.state;let b=null,bd=-1;for(const r of st.players)if(r.side==='off'&&RI[r.role]!==undefined&&r.rtype&&r.rtype!=='BLOCK'){let d=99;for(const q of st.players)if(q.side==='def')d=Math.min(d,Math.hypot(q.x-r.x,q.y-r.y));const sc=d+(r.x-st.los||0)*.05;if(sc>bd){bd=sc;b=r}}if(b)E.INP.throw(g.recs[RI[b.role]])}   /* pe-new's QB */
function game(seed,eng,o){o=o||{};const A=load(seed,PPN);if(o.brk)A.kp.brk=o.brk;const{E,X,ENG,M}=A,rn=M.random;const ev={fgClock:[],xpClock:[],res:[],kick:0};
 ev.retOk=0;ev.retN=0;let pendRet=null;const k0=ENG.on.KICK_RESULT;ENG.on.KICK_RESULT=d=>{ev.res.push(d);return k0?k0(d):undefined};
 E.newGame(eng?{eng}:{});X.setDiff(5);let n=0,pm=null,c0=null,ty=null;
 while(E.G().mode!=='over'&&n++<90000){const g=E.G();
  if(g.mode==='kickaim'&&pm!=='kickaim'){c0=g.clock;ty=g.ka&&g.ka.type;ev.kick++;if(g.ka&&eng==='new'&&!g.ka.pen)ev.pix=(ev.pix|0)+1}
  if(ty&&g.mode!=='kickaim'&&g.mode!=='kick'){if(ty==='fg'||ty==='xp')(ty==='fg'?ev.fgClock:ev.xpClock).push(+(c0-g.clock).toFixed(2));ty=null}
  if(eng==='new'&&X.PEN.kick&&X.PEN.kick!==ev.lk){ev.lk=X.PEN.kick;if(X.PEN.kick.kind==='puntret'&&!X.PEN.kick.td){pendRet=Math.round(X.PEN.kick.x);ev.retN++}}
  if(pendRet!=null&&g.mode==='presnap'&&g.poss==='me'){if(g.los===Math.min(99,Math.max(1,pendRet)))ev.retOk++;pendRet=null}
  if(g.mode==='live'&&eng==='new'&&X.PEN.p&&!X.PEN.cl){const st=X.PEN.p.state;if(st.phase==='live'&&st.ball&&st.ball.state==='held'&&st.t>1.6)thr(E,X,g)}
  pm=g.mode;if(!(eng==='new'&&g.mode==='live'))E.bot(rn);else if(X.PEN.cl)E.bot(rn);E.step(.033)}
 const g=E.G();return{over:g.mode==='over',st:g.st,kp:A.kp,ev,err:X.PEN.err|0,me:g.me,ost:g.ost,pt:A.g.__pt|0}}
const N=12;let pk29=(+PPN.pack||0)>=29,myPunt=0,ret=0,oppPt=0,retN=0,retOk=0,pres=[];let tried=0,packN=0,pix=0,mFG=0,aFG=0,mXP=0,aXP=0,match=0,fgc=[],xpc=[],over=0;const PX={mFG:0,aFG:0,mXP:0,aXP:0};
for(let i=0;i<N;i++){const r=game(5100+i*7919,'new');if(r.over)over++;const fx=r.kp.res.filter(x=>x.type==='fg'||x.type==='xp');tried+=r.st.fg[1]+r.st.xp[1];packN+=fx.length;myPunt+=r.kp.res.filter(x=>x.type==='punt').length;ret+=r.kp.res.filter(x=>x.type==='puntret').length;oppPt+=r.pt;retN+=r.ev.retN;retOk+=r.ev.retOk;pres.push(...r.kp.res.filter(x=>x.type==='punt'||x.type==='puntret').map(x=>x.r));pix+=r.ev.pix|0;mFG+=r.st.fg[0];aFG+=r.st.fg[1];mXP+=r.st.xp[0];aXP+=r.st.xp[1];
 const good=fx.filter(x=>x.r.good&&!x.r.blocked);const fgG=good.filter(x=>x.type==='fg').length,xpG=good.filter(x=>x.type==='xp').length;if(fgG===r.st.fg[0]&&xpG===r.st.xp[0])match++;fgc.push(...r.ev.fgClock);xpc.push(...r.ev.xpClock);
 const c=game(5100+i*7919,null);PX.mFG+=c.st.fg[0];PX.aFG+=c.st.fg[1];PX.mXP+=c.st.xp[0];PX.aXP+=c.st.xp[1];if(c.kp.n)ok(false,'PIXEL game '+i+' called the pack for a kick')}
ok(over===N,'GRIDIRON: '+over+' of '+N+' games reach a final');
ok(tried>=10&&packN===tried&&pix===0,'1 every field goal and extra point is a pack kick: '+packN+' pack kicks for '+tried+' tries, PIXEL kicks '+pix);
ok(match===N,'1 the made counts match the pack\'s results in '+match+' of '+N+' games');
ok(fgc.length>0&&fgc.every(v=>Math.abs(v-5)<.05||v<5),'2 a field goal takes 5 s off the clock ('+fgc.length+' kicks: '+[...new Set(fgc)].slice(0,6).join(', ')+')');
ok(xpc.every(v=>Math.abs(v)<.05),'2 an extra point takes none ('+xpc.length+' kicks'+(xpc.length?'':'; none this run')+')');
if(pk29){ok(myPunt>5&&ret>5,'6 punts in the pack: '+myPunt+' of mine, '+ret+' returns of theirs');ok(ret===oppPt,'6 every opponent drive that ended in a punt (not a missed field goal, not one that ran into the half) was a pack return ('+ret+' returns for '+oppPt+' punts)');ok(retN>0&&retOk===retN,'6 after a return my drive starts at its x ('+retOk+' of '+retN+')');
 {const m=pres.filter(r=>r.kind==='punt'),t=pres.filter(r=>r.kind==='puntret'),av=(a,f)=>a.length?(a.reduce((x,y)=>x+(+f(y)||0),0)/a.length).toFixed(1):'-',pc=(a,f)=>a.length?Math.round(100*a.filter(f).length/a.length)+'%':'-';console.log('     NOTE my punts: net '+av(m,r=>r.net)+', returned '+pc(m,r=>r.returned)+', fair catch '+pc(m,r=>r.end==='FAIR_CATCH')+', TDs against '+m.filter(r=>r.td).length+'; their punts: net '+av(t,r=>r.net)+', my return yd '+av(t.filter(r=>r.returned),r=>r.retYds)+', my TDs '+t.filter(r=>r.td).length)}}
console.log('     NOTE make rates, the bot\'s pull: GRIDIRON FG '+mFG+'/'+aFG+', XP '+mXP+'/'+aXP+'; PIXEL FG '+PX.mFG+'/'+PX.aFG+', XP '+PX.mXP+'/'+PX.aXP);
{const r=game(5100+7919,'new',{brk:1});ok(r.over&&r.err>=1,'4 a pack that breaks mid-kick: that kick is PIXEL\'s, the game reaches a final (pack errors caught: '+r.err+')')}
console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0);
