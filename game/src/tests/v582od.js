/* v5.82 (#525, Gameplay) ONE DRIVE. Node only, about 1 min. node v582od.js <built engine.js with od.js> <pack engine.js>
   1 OD.arm() then a QUICK PLAY start: Q4 1:30, 17-21, my ball at my 25, 1st and 10, 3 timeouts each;
   2 on PIXEL and on GRIDIRON, 10 bot games each: every one ends with a result, won exactly when I scored a touchdown, the game is over, plays counted;
   3 a game without arm() is a full game (no G.od, a whole game's clock);
   4 the phone's best is kept (a win beats a loss; more time left beats less);
   5 OD.again() starts the same drive again. */
const fs=require('fs');const[,,PHONE,PACK]=process.argv;const P0=require(require('path').resolve(PACK));
let bad=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)bad++};
const mem={};globalThis.localStorage={getItem:k=>k in mem?mem[k]:null,setItem:(k,v)=>{mem[k]=String(v)},removeItem:k=>{delete mem[k]},key:()=>null,length:0};
const SRC=fs.readFileSync(PHONE,'utf8');if(!SRC.includes('const OD=(()=>{')){console.log('FAIL od.js is not in this engine');process.exit(1)}
const S2=SRC.replace('root.PPENGINE={','root.__o={OD,PEN,G:()=>G};root.PPENGINE={');
const RI={WR1:0,WR2:1,WR3:2,RB:3,TE:4};
function thr(E,X,g){const st=X.PEN.p.state;let b=null,bd=-1;for(const r of st.players)if(r.side==='off'&&RI[r.role]!==undefined&&r.rtype&&r.rtype!=='BLOCK'){let d=99;for(const q of st.players)if(q.side==='def')d=Math.min(d,Math.hypot(q.x-r.x,q.y-r.y));const sc=d+(r.x-st.los||0)*.05;if(sc>bd){bd=sc;b=r}}if(b)E.INP.throw(g.recs[RI[b.role]])}
function boot(seed){globalThis.PPNEW=P0;const M=Object.create(Math);let s=seed;M.random=()=>{s=(s*16807)%2147483647;return(s-1)/2147483646};const g={};const errs=[];
 new Function('Math','console','globalThis',S2)(M,{log(){},warn(){},error(e){errs.push(String(e&&e.message||e))}},g);const ev=[];g.PPENGINE.on('ONE_DRIVE',d=>ev.push(d));return{E:g.PPENGINE,X:g.__o,M,errs,ev}}
function run(B){const{E,X,M}=B;let n=0,tds=0;B.E.on('TOUCHDOWN',d=>{if(!d||d.team!=='op')tds++});while(E.G().mode!=='over'&&n++<40000){const G=E.G();const nw=G.eng==='new'&&G.mode==='live'&&X.PEN.p&&!X.PEN.cl;
  if(nw){const st=X.PEN.p.state;if(st.phase==='live'&&st.ball&&st.ball.state==='held'&&st.t>1.6)thr(E,X,G)}else E.bot(M.random);E.step(.033)}return{over:E.G().mode==='over',tds,frames:n}}
/* 1 */
{const B=boot(3);B.X.OD.arm();B.E.newGame({eng:null});const G=B.E.G();let n=0;while(n++<400&&G.mode!=='presnap')B.E.step(.033);
 ok(B.X.OD.on()&&Math.round(G.clock)===90&&G.me===17&&G.op===21&&G.los===25&&G.down===1&&G.fd===35&&G.poss==='me'&&G.half&&G.to.me===3,'1 the start: '+Math.round(G.clock)+' s left, '+G.me+'-'+G.op+', own '+G.los+', '+G.down+' and '+(G.fd-G.los)+', timeouts '+G.to.me)}
/* 2 */
for(const eng of[null,'new']){const tag=eng?'GRIDIRON':'PIXEL';let n=0,won=0,right=0,over=0,plays=0,errs=0,whys={};
 for(let i=0;i<10;i++){const B=boot(101+i*97);B.X.OD.arm();B.E.newGame({eng});const r=run(B);const res=B.X.OD.result();n++;if(r.over)over++;errs+=B.errs.length;
  if(res){plays+=res.plays;whys[res.why]=(whys[res.why]|0)+1;if(res.won)won++;if(res.won===(B.E.G().me-17>=6))right++;if(B.ev.length!==1)right--}}
 ok(over===10&&right===10&&errs===0&&plays>0,'2 '+tag+': 10 of 10 ended ('+over+' over), won exactly on a touchdown ('+right+' of 10), '+won+' won, ends '+JSON.stringify(whys)+', '+(plays/10).toFixed(1)+' plays a drive, errors '+errs)}
/* 3 */
{const B=boot(9);B.E.newGame({eng:null});const G=B.E.G();ok(!B.X.OD.on()&&!G.od&&G.clock>=G.qLen*4-1,'3 a game without arm() is a full game (clock '+Math.round(G.clock)+')')}
/* 4 and 5 */
{const B=boot(55);for(const k in mem)delete mem[k];B.X.OD.arm();B.E.newGame({eng:null});run(B);const a=B.X.OD.result(),b1=B.X.OD.best();
 ok(!!b1&&b1.won===a.won&&b1.left===a.left,'4 the first drive is the best ('+JSON.stringify(b1)+')');
 ok(B.X.OD.again()&&B.X.OD.on()&&B.E.G().me===17&&B.E.G().los===25,'5 AGAIN starts the same drive');run(B);const b2=B.X.OD.best(),c=B.X.OD.result();
 const want=(c.won!==a.won?(c.won?c:a):c.won?(c.left>a.left||(c.left===a.left&&c.plays<a.plays)?c:a):(c.plays>a.plays?c:a));
 ok(b2.won===want.won&&b2.left===want.left&&b2.plays===want.plays,'4 after two drives the best is the better one ('+JSON.stringify(b2)+')')}
console.log(bad?bad+' FAILED':'ALL OK');process.exit(bad?1:0);
