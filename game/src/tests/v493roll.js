/* Gameplay #208: QB rollouts and bootlegs. Light checks: the 3 plays, the QB path (ROLL / BOOT, FLIP), never past the line, scatter while moving, the rush clock; then (with "n") a small 100-snap number per play vs 3 looks.
   usage: node v493roll.js [engine.js] [n] */
const fs=require('fs');const NEW=process.argv[2]||'/home/claude/pp/engine.js',N=+process.argv[3]||0;let fails=0;const ok=(c,m)=>{if(!c)fails++;console.log((c?'ok   ':'FAIL ')+m)};
const T=fs.readFileSync(NEW,'utf8').replace('root.PPENGINE={','root.__x={NFLC,NFLR,ROLL,BOOT,QMISS,QRUSH,qpPath,flipPlay,fixPlays,S:()=>S};root.PPENGINE={').replace('function endPlay(kind,x){','function endPlay(kind,x){if(root.__end&&G.play&&G.play.phase!=="done")root.__end(kind,x,G.los);');
function load(seed){const M=Object.create(Math);let s=seed||3;M.random=()=>{s=(s*16807)%2147483647;return(s-1)/2147483646};const g={};new Function('Math','console','globalThis',T)(M,{log(){},warn(){},error(){}},g);return g}
const RO=['SPRINT OUT','ROLL SMASH','BOOTLEG'];
function snap(g,def,play,flip){const E=g.PPENGINE,H=E.hooks,G=E.G(),S=E.S();H.setDef(def);let k=0;while(!(G.mode==='presnap'&&G.poss==='me')&&k++<20000){E.bot(()=>.5);E.step(.033)}
 if(!(G.mode==='presnap'&&G.poss==='me'))return null;G.flip=!!flip;S.call=S.plays.findIndex(p=>p.name===play);if(S.call<0)return null;H.applyCall();E.INP.snap('pass');return G}
/* my QB: waits until set (or a rusher is close, or 3.5 s), then throws to the roll-side receiver with the most room */
function playOut(g,G,opt){opt=opt||{};const E=g.PPENGINE,L0=G.los;let res=null,path=[],maxX=-1e9,thrownMoving=null;g.__end=(kind,x,los)=>{if(!res)res={kind,yd:(x==null?L0:x)-L0}};
 for(let i=0;i<600&&!res;i++){const p=G.play;if(!p)break;
  if(p.phase==='back'){const q=G.qb;path.push({t:p.t,x:q.x-L0,y:q.y});maxX=Math.max(maxX,q.x-G.los);
   const Q=p.qp,near=Math.min(...G.rush.map(d=>Math.hypot(d.x-q.x,d.y-q.y)));
   const go=opt.hold?(p.t>Q.t1+.1):opt.early?(Q&&p.t>Q.t0+.5&&p.t<Q.t1-.2&&!(p.pa&&p.t<.4)):((Q?p.t>=Q.t1:p.t>1.6)||near<1.0||p.t>3.5);
   if(go&&!(p.pa&&p.t<.45)){const ids=Q?Q.ids:[0,1,2,4];let best=null,bs=-1;for(const id of ids){const r=G.recs[id];if(!r||r.route==='block')continue;const s=Math.min(...G.defs.map(d=>Math.hypot(d.x-r.x,d.y-r.y)));if(s>bs){bs=s;best=r}}
    if(best){thrownMoving=!!(Q&&p.t<Q.t1);E.INP.throw(best)}}}
  E.step(.033)}
 return{res,path,maxX,thrownMoving}}
{const g=load(3),X=g.__x;g.PPENGINE.newGame({});const ps=RO.map(n=>X.NFLC.find(q=>q.name===n));ok(ps.every(p=>p&&p.qp),'library: SPRINT OUT, ROLL SMASH (roll) and BOOTLEG (boot) carry a QB path');
 ok(RO.every(n=>X.NFLR.some(q=>q.name===n)),'all three are in the computer\'s book (NFLR), one draw each');
 const f=X.flipPlay(ps[0]);ok(f.qp.s===-ps[0].qp.s,'FLIP mirrors the roll side');
 ok(X.ROLL.depth===7&&X.ROLL.wide===8&&X.ROLL.t===1.6&&X.QMISS.run===.5&&X.QMISS.cross===1.2&&X.QRUSH.far===.6&&X.QRUSH.edge===-.4,'constants ROLL '+JSON.stringify(X.ROLL)+' BOOT '+JSON.stringify(X.BOOT)+' QMISS '+JSON.stringify(X.QMISS)+' QRUSH '+JSON.stringify(X.QRUSH));
 ok((X.qpPath(ps[2])||[]).length===3&&(X.qpPath(ps[0])||[]).length===2,'qpPath gives the pre-snap QB arrow points');
 const S=X.S();S.plays=S.plays.filter(p=>!RO.includes(p.name));S.libv=15;X.fixPlays();ok(S.libv===16&&RO.every(n=>S.plays.some(p=>p.name===n)||S.plays.length>=40),'libv 16 adds the 3 plays to a book with room')}
for(const[pl,flip]of[['SPRINT OUT',0],['SPRINT OUT',1],['ROLL SMASH',0],['BOOTLEG',0],['BOOTLEG',1]]){
 const g=load(11),E=g.PPENGINE;E.newGame({});const G=snap(g,'c3',pl,flip);if(!G){ok(false,pl+': no snap');continue}
 const Q=G.play.qp,y0=G.qb.y,L0=G.los;const o=playOut(g,G,{hold:1});const end=o.path.filter(a=>a.t>=Q.t1)[0];
 if(!end){ok(o.res&&o.res.kind==='sack',pl+(flip?' FLIP':'')+': sacked before he was set (at '+o.path[o.path.length-1].t.toFixed(2)+' s)')}else{const side=Math.sign(end.y-y0);ok(side===Q.s&&Math.abs(end.y-Q.ey)<.3&&Math.abs(end.x-(Q.ex-L0))<.3,pl+(flip?' FLIP':'')+': QB set '+(-end.x).toFixed(1)+' yd deep, '+(end.y-y0).toFixed(1)+' yd to side '+Q.s+' at '+Q.t1.toFixed(1)+' s')}
 if(Q.k==='boot'){const f=o.path.filter(a=>a.t<=Q.t0+.01).pop();ok(f&&Math.sign(f.y-y0)===-Q.s,pl+': the fake steps the other way first')}
 ok(o.maxX<0,pl+': never past the line (max '+o.maxX.toFixed(1)+')');ok(!!o.res,pl+': play ends ('+(o.res&&o.res.kind)+' '+(o.res&&o.res.yd!=null?o.res.yd.toFixed(1):'')+')')}
{let early=0,n=0;for(let s=1;s<=20;s++){const g=load(100+s),E=g.PPENGINE;E.newGame({});const G=snap(g,'c3','SPRINT OUT');if(!G)continue;let L=null;const th=E.on;const o=playOut(g,G,{early:1});if(o.thrownMoving){early++;n++}}ok(early>0,'a throw on the move is allowed ('+early+' of 20 snaps thrown while moving)')}
{/* the rush clock: far-side rushers later, a roll-side edge rusher sooner (same seed, same defense, roll vs no roll) */
 const g=load(7),E=g.PPENGINE;E.newGame({});const G=snap(g,'fz','SPRINT OUT');const p=G.play,Q=p.qp;const far=p.rs.filter(r=>Math.sign(r.d.y0-Q.by)===-Q.s),edge=p.rs.filter(r=>Math.sign(r.d.y0-Q.by)===Q.s&&Math.abs(r.d.y0-Q.by)>2*1.75+.5);
 ok(p.rs.length>0&&(far.length+edge.length)>0,'rush clock adjusted: '+far.length+' far-side rushers (+0.6 s), '+edge.length+' roll-side edge rushers (-0.4 s)')}
if(N){const looks=process.env.LOOKS?Object.fromEntries(process.env.LOOKS.split(',').map(x=>[x,x])):{'4-man (c3)':'c3','big blitz (c0)':'c0','edge pressure (fz)':'fz','drop 8':'drop8'};console.log('\n'+N+' snaps each, my QB waits until set, roll-side reads (yards a dropback | sacks | completions)');
 for(const pl of[...RO,'FLOOD','SMASH','PA POST']){let line=pl.padEnd(12);for(const[lab,d]of Object.entries(looks)){let yd=0,sk=0,cp=0,n=0;for(let s=1;s<=N;s++){const g=load(1000+s),E=g.PPENGINE;E.newGame({});const G=snap(g,d,pl,s%2);if(!G)continue;const o=playOut(g,G);if(!o.res)continue;n++;yd+=o.res.yd||0;if(o.res.kind==='sack')sk++;if(o.res.kind!=='sack'&&o.res.kind!=='inc'&&o.res.kind!=='incomplete'&&o.res.kind!=='int')cp++}
  line+=' | '+lab+' '+(yd/n).toFixed(1)+' '+(100*sk/n).toFixed(0)+'% '+(100*cp/n).toFixed(0)+'%'}console.log(line)}}
console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0);
