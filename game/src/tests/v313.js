const PPV=require('./ver.js');
/* v3.13 check (Dec 10, 2026): BALANCE part 1. usage: node v313.js */
const make=require('./glenv.js');const fs=require('fs');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const IDX=process.env.PP_INDEX||'/home/claude/pp/index.html';
const src=fs.readFileSync(IDX,'utf8');
(async()=>{
 ok(PPV.ver('3.13').test(src)&&PPV.sw('83').test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'0: version 3.13, sw.js pp-v83');
 const E=make({index:IDX}),{pp,w,errs}=E,doc=w.document;pp.newFranchise('AUTOC',0);pp.openExh();doc.querySelector('[data-ex="go"]').click();
 const S=pp.S();const G=()=>pp.G?pp.G():null;
 /* find G */
 const g=pp.G?pp.G():null;ok(!!g,'0: the game object is reachable ('+typeof pp.G+')');
 if(!g){console.log(n-fails+'/'+n);process.exit(1)}
 /* 1 protT */
 const rush=k=>{g.rush=Array.from({length:k},()=>({}))};
 g.qb=g.qb||{y:20};g.qb.y=20;g.recs.forEach(r=>{r.route='go';r.y=20+3;delete r.yb});
 const near=Math.abs;
 rush(4);ok(Math.abs(pp.protT()-1)<1e-9,'1: 4 rushers, 5 linemen: 1.0 ('+pp.protT()+')');
 rush(5);ok(Math.abs(pp.protT()-.85)<1e-9,'1: 5 rushers: .85 ('+pp.protT()+')');
 rush(6);ok(Math.abs(pp.protT()-.85)<1e-9,'1: 6 rushers: .85, the sixth is not blocked (#732)');rush(7);ok(Math.abs(pp.protT()-.85)<1e-9,'1: 7 rushers: .85');
 rush(3);ok(Math.abs(pp.protT()-1.1)<1e-9,'1: 3 rushers: 1.1');
 rush(4);g.recs[3].route='block';g.recs[3].y=g.qb.y+2;ok(Math.abs(pp.protT()-1.1)<1e-9,'1: 4 rushers, one back blocking beside the QB: 1.1 ('+pp.protT()+')');
 g.recs[4].route='block';g.recs[4].y=g.qb.y-3;ok(Math.abs(pp.protT()-1.2)<1e-9,'1: back and tight end both block: 1.2 ('+pp.protT()+')');
 g.recs[3].y=g.qb.y+12;g.recs[4].y=g.qb.y-10;ok(Math.abs(pp.protT()-1)<1e-9,'1: blockers out wide (10+ yards; v3.15: the limit is 9.5) do not count ('+pp.protT()+')');
 g.recs.forEach(r=>{r.route='block';r.y=g.qb.y;delete r.yb});rush(1);ok(pp.protT()<=pp.PROT.max+1e-9&&Math.abs(pp.protT()-1.4)<1e-9,'1: capped at 1.4 ('+pp.protT()+')');
 ok(/p\.T\*=protT\(\)\*RUSH_SPEED/.test(src)&&/const RUSHT=\[/.test(src),'1: the snap uses protT, RUSHT is still there');
 /* 2 man coverage */
 ok(/if\(p\.t<1\.2&&Math\.hypot\(d\.x-\(r\.x\+1\.1\),d\.y-r\.y\)>4\)sp=Math\.max\(sp,\(d\.spdFull\|\|d\.spd\)\*PRE_DEF\)/.test(src),'2: the man catch-up only in the first 1.2 s');
 /* 3 catching */
 ok((/r\.inv=\(r\.x-G\.los>=12\|\|\(G\.def&&G\.def\.fam==='M'\)\?0:\.25\)/.test(src)||/r\.inv=\(r\.x-G\.los>=12\|\|r\.x-G\.los<QUICK_X\|\|G\.def&&G\.def\.fam==='M'\?0:\.25\)/.test(src))&&/CATCH_BASE=\.74,/.test(src)&&/BUL=\{spd:1\.8,rng:\.7,rad:\.88,pc:\.06,/.test(src)&&/Math\.max\(0,2\.2-dd\)\*\.1-/.test(src),'3: catch edits present (inv, base .74, bullet .06, a man right there .1 (#749); v3.21 added the man-coverage rule to inv; v3.38 the short-catch rule)');
 /* 4 defense calling */
 const body=['pickDef','pickWeighted','pickSit','defSit','dfCtx'].map(f=>pp[f].toString());
 ok(body.every(b=>!/playDepth/.test(b))&&!/depth:/.test(body[0]),'4: pickDef, pickWeighted, pickSit, defSit and dfCtx never mention playDepth');
 const seedRand=()=>{let k=918273;w.Math.random=()=>{k=(Math.imul(k,1664525)+1013904223)>>>0;return k/4294967296};if(pp.G())pp.G().rs=918273};   /* v3.93: the play code's rolls come from G.rs: reset it too */
 const ids=(f,N)=>{seedRand();const o=[];for(let i=0;i<N;i++)o.push(f().id);return o};
 const deepRecs=()=>g.recs.forEach(r=>{r.path=[{x:g.los+30,y:r.y}];r.x0=g.los});const shortRecs=()=>g.recs.forEach(r=>{r.path=[{x:g.los+3,y:r.y}];r.x0=g.los});
 g.down=2;g.fd=g.los+10;g.me=0;g.op=0;g.clock=g.qLen*3;g.ot=false;g.mem=[];
 const dsave=S.diff;S.dfx='advanced';
 for(const lv of [5,8]){S.diff=lv;deepRecs();const a=ids(()=>pp.pickDef(),150);shortRecs();const b=ids(()=>pp.pickDef(),150);ok(JSON.stringify(a)===JSON.stringify(b),'4: level '+lv+': the same 150 calls whatever the called routes (deep or short)')}
 S.diff=5;
 const frac=(f,N,pred)=>{seedRand();let c=0;for(let i=0;i<N;i++)if(pred(f()))c++;return c/N};
 const sch=d=>({R:pp.defRMZ(d).R,fam:d.fam||'',two:d.hi>=2,sy:!!d.sy,id:d.id});
 const prev=d=>(d.fam==='V'),press=d=>pp.defRMZ(d).R>0,drop8=d=>pp.defRMZ(d).R<0,two=d=>d.hi>=2;
 const base=(set)=>{g.dsty='off';g.down=1;g.fd=g.los+10;g.me=0;g.op=0;g.clock=g.qLen*3;g.mem=[];g.tnO={};set&&set()};   /* v4.17: no defensive style (ds.js), so the situation numbers are the game's own */
 base();const pB=frac(()=>pp.pickDef(),600,prev),prB=frac(()=>pp.pickDef(),600,press),d8B=frac(()=>pp.pickDef(),600,drop8),tB=frac(()=>pp.pickDef(),600,two);
 /* a lead late: the computer (op) leads by 5 with 40 s left in the half */
 base(()=>{g.op=12;g.me=7;g.clock=Math.round(g.qLen/3)-10});const pL=frac(()=>pp.pickDef(),600,prev),prL=frac(()=>pp.pickDef(),600,press);
 {const sh=d=>prev(d)||drop8(d);base();const a=frac(()=>pp.pickDef(),600,sh);base(()=>{g.op=12;g.me=7;g.clock=Math.round(g.qLen/3)-10});const b=frac(()=>pp.pickDef(),600,sh);console.log('     (prevent or drop-8: '+a.toFixed(2)+' to '+b.toFixed(2)+')');base(()=>{g.op=12;g.me=7;g.clock=Math.round(g.qLen/3)-10})}
 ok(pL>pB*2&&prL<prB*.6,'4: leading by 5 with qLen/3-10 s left (v4.42: late scales with the quarter): prevent '+pB.toFixed(2)+' to '+pL.toFixed(2)+', pressure '+prB.toFixed(2)+' to '+prL.toFixed(2));
 /* a lead by 9+ with 100 s: late too; with 200 s left in the half (qLen 90: the first-half clock) it is not */
 base(()=>{g.op=20;g.me=7;g.clock=Math.round(g.qLen*2/3)-10});const pL9=frac(()=>pp.pickDef(),600,prev);
 base(()=>{g.op=12;g.me=7;g.clock=150});const pEarly=frac(()=>pp.pickDef(),600,prev);
 ok(pL9>pB*2&&pEarly<pL*.7,'4: a 13 point lead with qLen*2/3-10 s left is late; a 5 point lead with 150 s left is not ('+pL9.toFixed(2)+', '+pEarly.toFixed(2)+')');
 /* trailing late: pressure up */
 base(()=>{g.op=7;g.me=14;g.clock=Math.round(g.qLen/3)-10});const prT=frac(()=>pp.pickDef(),600,press);ok(prT>prB*1.15,'4: trailing late: pressure '+prB.toFixed(2)+' to '+prT.toFixed(2));
 /* 3rd and 12 */
 base(()=>{g.down=3;g.fd=g.los+12});const tL=frac(()=>pp.pickDef(),600,two),d8L=frac(()=>pp.pickDef(),600,drop8),prL3=frac(()=>pp.pickDef(),600,press);
 ok(tL>tB&&d8L>d8B&&prL3>prB,'4: 3rd and 12: two-high '+tB.toFixed(2)+' to '+tL.toFixed(2)+', drop-8 '+d8B.toFixed(2)+' to '+d8L.toFixed(2)+', pressure '+prB.toFixed(2)+' to '+prL3.toFixed(2));
 /* goal line fronts on 3rd and 1 */
 base(()=>{g.down=3;g.fd=g.los+1});const sy1=frac(()=>pp.pickDef(),600,d=>!!d.sy);base(()=>{g.down=1});const sy0=frac(()=>pp.pickDef(),600,d=>!!d.sy);ok(sy1>sy0&&sy1>.1,'4: 3rd and 1: goal-line fronts '+sy0.toFixed(2)+' to '+sy1.toFixed(2));
 /* the last 8 calls */
 /* v3.88: from level 3 the tendency book (tn.js) reads the calls instead of the last-8 list: 8 calls of one kind in this situation */
 const book=t=>{g.tnO={};const st=pp.tnSits(pp.tnCtx());for(let i=0;i<8;i++)pp.tnLog(g.tnO,st,[t])};
 base(()=>book('LONG'));const tM=frac(()=>pp.pickDef(),600,two),d8M=frac(()=>pp.pickDef(),600,drop8);
 base(()=>book('SHORT'));const mS=frac(()=>pp.pickDef(),600,d=>pp.defRMZ(d).M>0&&pp.defRMZ(d).R<=0),prS=1;
 base(()=>{g.tnO={}});const mB=frac(()=>pp.pickDef(),600,d=>pp.defRMZ(d).M>0&&pp.defRMZ(d).R<=0);
 ok(tM+d8M>tB+d8B+.05,'4: 8 long throws in a row: two-high or drop-8 '+(tB+d8B).toFixed(2)+' to '+(tM+d8M).toFixed(2)+' (two-high '+tB.toFixed(2)+' to '+tM.toFixed(2)+', drop-8 '+d8B.toFixed(2)+' to '+d8M.toFixed(2)+'; v3.88: the book reads the counter family as one)');
 ok(mS>mB,'4: 8 short throws in a row: man coverage '+mB.toFixed(2)+' to '+mS.toFixed(2)+' (v3.88: the counter chart answer; pressure loses to the quick game)');
 /* still random: nothing forced */
 base(()=>{g.op=12;g.me=7;g.clock=Math.round(g.qLen/3)-10});seedRand();const ss=new Set();for(let i=0;i<300;i++)ss.add(pp.pickDef().id);ok(ss.size>=8,'4: with a lead late the call is still mixed ('+ss.size+' different defenses in 300)');
 S.diff=dsave;
 ok(errs.length===0,'5: no page errors '+JSON.stringify(errs.slice(0,3)));
 console.log(n-fails+'/'+n);process.exit(fails?1:0)})().catch(e=>{console.log('CRASH',e&&e.stack||e);process.exit(1)});
