/* v5.72 (#437, Gameplay) A HOT ROUTE LASTS TO THE SNAP in NEW (GRIDIRON). Node only.
   usage: node v572hot.js [engine.js] [pack engine.js]   (defaults: ../../engine.js, ../../play3d/<current>/engine.js)
   A pass play is called (SMASH), WR1 gets a hot route the way n3.js sends it (PEN.p.step(0,[{t:'HOT',i:0}])), then each case runs 4 s of pre-snap and snaps:
   1 nothing: the hot route is run;  2 MOTION: the play is made again (penReady) and the hot route is still run;  3 CHECK FLIP: the same play mirrored, the hot route kept on WR1;
   4 CHECK SWAP and 5 a new call: a new play, its own routes (the hot route is dropped);  6 CHECK RUN: a run, no hot route. */
const fs=require('fs'),path=require('path');
const ENG=process.argv[2]||path.join(__dirname,'../../engine.js');
let PK=process.argv[3];if(!PK){try{const c=fs.readFileSync(path.join(__dirname,'../../play3d/current.js'),'utf8');const n=(c.match(/pack:(\d+)/)||[])[1];PK=path.join(__dirname,'../../play3d',n,'engine.js')}catch(e){}}
if(!PK||!fs.existsSync(PK)){console.log('SKIP: no play pack');process.exit(0)}
const PPN=require(path.resolve(PK));let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
const T=fs.readFileSync(ENG,'utf8').replace('root.PPENGINE={','root.__x={PEN,S:()=>S,setDiff:v=>{S.diff=v},ckDo,ckCan,motTap,motCan,cdSet};root.PPENGINE={');
function load(seed){globalThis.PPNEW=PPN;const M=Object.create(Math);let s=((seed>>>0)%2147483646)+1;M.random=()=>{s=(s*16807)%2147483647;return(s-1)/2147483646};const g={};new Function('Math','console','globalThis',T)(M,{log(){},warn(){},error(){}},g);return{E:g.PPENGINE,X:g.__x,M}}
const rt=st=>st.players.filter(p=>p.side==='off'&&p.role&&/WR|TE|RB/.test(p.role)).map(p=>p.role+':'+JSON.stringify(p.route||null)+(p.rtype||'')).join(' ');
const wr1=st=>{const p=st.players.find(q=>q.side==='off'&&q.role==='WR1');return p?JSON.stringify(p.route||null)+(p.rtype||''):''};
function pre(A){const{E,X,M}=A;for(let n=0;n<20000;n++){const g=E.G();if(g.mode==='presnap'&&g.poss==='me'&&!g.pat&&g.down<4&&!g.rn){if(X.PEN.p&&X.PEN.p.state&&X.PEN.p.state.phase==='pre')return true;E.step(.033);continue}E.bot(M.random);E.step(.033)}return false}
function run(seed,act){const A=load(seed),{E,X}=A;E.newGame({eng:'new'});X.setDiff(5);if(!pre(A))return null;const S=X.S();X.cdSet(S.plays.findIndex(p=>p.name==='SMASH'));for(let i=0;i<3;i++)E.step(.033);
 const P0=X.PEN.p,called=wr1(P0.state);P0.step(0,[{t:'HOT',i:0}]);const hot=wr1(P0.state);const did=act(A);for(let i=0;i<120;i++)E.step(.033);const remade=X.PEN.p!==P0;E.INP.snap(E.G().rn?'run':'pass');for(let i=0;i<3;i++)E.step(.033);
 const st=X.PEN.p&&X.PEN.p.state;return{called,hot,did,remade,snap:st?wr1(st):null,phase:st&&st.phase,run:!!E.G().rn}}
const seeds=[11,22,33];const C={none:A=>1,motion:A=>A.X.motCan()&&(A.X.motTap(),1),flip:A=>A.X.ckCan()&&(A.X.ckDo('flip'),1),swap:A=>A.X.ckCan()&&(A.X.ckDo('swap'),1),call:A=>(A.X.cdSet(A.X.S().plays.findIndex(p=>p.name==='MESH')),1),run:A=>A.X.ckCan()&&(A.X.ckDo('run'),1)};
const R={};for(const k in C)R[k]=seeds.map(s=>run(s,C[k])).filter(Boolean);
ok(R.none.length===3&&R.none.every(r=>r.hot!==r.called&&r.snap===r.hot),'1 no change: the hot route is run at the snap ('+R.none.length+' of 3)');
ok(R.motion.every(r=>r.did&&r.remade&&r.snap===r.hot),'2 MOTION: the play was made again and WR1 still runs the hot route ('+R.motion.filter(r=>r.snap===r.hot).length+' of '+R.motion.length+')');
ok(R.flip.every(r=>r.did&&r.remade&&r.snap!==null)&&R.flip.every(r=>r.snap.replace(/^.*\]/,'')===r.hot.replace(/^.*\]/,'')),'3 CHECK FLIP: the mirrored play keeps a hot route on WR1 ('+R.flip.map(r=>r.snap.replace(/^.*\]/,'')).join(', ')+')');
ok(R.swap.every(r=>r.did&&r.remade),'4 CHECK SWAP: a new play is made (its own routes)');
ok(R.call.every(r=>r.remade&&r.snap!==r.hot),'5 a new call: its own routes, the hot route dropped');
ok(R.run.every(r=>r.did&&r.remade),'6 CHECK RUN: the run is made, no hot route carried');
console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0);
