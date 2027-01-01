/* #782 (Gameplay, Dec 29) A CORNER WHO STANDS OFF TAKES THE LONG BALL AWAY: a defender who waits at the spot before the receiver gets there makes the catch harder. Node only, about 30 s.  node v782off.js [engine.js]
   Every look put on by force, the same line-ups, man coverage, level 5, throws to WR1 and WR2: 1 LONG (17+ yd) is clearly harder against OFF than against the usual look and TIGHT; 2 SHORT stays easy against OFF and hard against TIGHT. */
const fs=require('fs'),path=require('path'),F=process.argv[2]||path.join(__dirname,'..','engine.js');let bad=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)bad++};
const src=fs.readFileSync(F,'utf8').replace('const o={on:1,','const o={on:0,')/* #984: this suite tells of the brain before; PIQ.on=0 */,T=src.replace('root.PPENGINE={',()=>'root.__ev=c=>eval(c);root.PPENGINE={');
let s=4321;const M=Object.create(Math);for(const k of Object.getOwnPropertyNames(Math))M[k]=Math[k];M.random=()=>{s=(s*16807)%2147483647;return(s-1)/2147483646};const g={};new Function('Math','console','globalThis',T)(M,{log(){},warn(){},error(){}},g);
const P=g.PPENGINE,E=v=>g.__ev(v);P.newGame({});P.S().dfx='advanced';E('G.eng=null;G.tut=null;G.pat=null;G.home=null;PERSONALITY=false;DB_ON=false;S.ro=S.ro||ensureRo()');
const IX=n=>E(`S.plays.findIndex(p=>p.name==='${n}')`),med=a=>a.slice().sort((x,y)=>x-y)[a.length>>1];
const L=E("S.plays.map((p,i)=>[p,i]).filter(([p])=>!p.run&&!p.qp&&!p.pa&&!p.trick&&!/HAIL|SCREEN/.test(p.name)).map(x=>x[1])");
const go=(o,tick,max=3)=>{E(`DEFFORCE='${o.def}';S.diff=${o.lv||5};SET_OV.speed=4.6;G.play=null;G.bn=null;G.mode='presnap';G.poss='me';G.pat=null;G.half=true;G.clock=G.qLen*1.6;G.me=G.op=0;G.sht=[];G.mot=null;G.bd=${o.bd||0};G.flip=${o.fl?'true':'false'};G.rs=${(o.k*7919+17)|0};G.los=${o.los||40};G.down=1;G.fd=${(o.los||40)+10};S.call=${o.call};formation();ctrl.ptr=false;ctrl.sv=0;ctrl.dir=0`);
 P.INP.snap(o.run?'run':'pass');const G=P.G(),p=G.play;let n=0;while(G.mode==='live'&&G.play===p&&p.t<max&&n++<1500){if(tick&&tick(G,p)===false)break;P.step(1/60)}return p};
const near=(G,r)=>Math.min(...G.defs.map(d=>Math.hypot(d.x-r.x,d.y-r.y))),LL=L.length;

E("globalThis.__look=null;{const c0=clPick;clPick=function(){const r=c0.apply(this,arguments);if(globalThis.__look!==null){const w=globalThis.__look||null;G.cl=[w,w,w]}return r}}{const e0=endPlay;endPlay=function(k,x){globalThis.__k=k;return e0.apply(this,arguments)}}");
const R={};for(const lk of['T','','O']){const S=R[lk]={S:[0,0],L:[0,0]};for(let n=0;n<5;n++)for(let k=0;k<LL;k++)for(const def of['c1','c0','b1'])for(const i of[0,1]){g.__look=lk;g.__k='';let th=0,dd=0;const T0=[.6,1,1.4][(n+k)%3];
 go({k:k+n*1000,def,call:L[k]},(G,p)=>{const r=G.recs[i];if(!th&&p.phase==='back'&&p.t>=T0){if(!r||r.route==='block')return false;P.INP.throw(r);th=1;if(p.land)dd=p.land.x-G.los}},9);
 if(!th||!g.__k||g.__k==='sack')continue;const b=dd<8?'S':dd<17?null:'L';if(!b)continue;S[b][0]++;if(/tackle|td|oob/.test(g.__k))S[b][1]++}}
const pc=(l,b)=>100*R[l][b][1]/R[l][b][0],w=b=>['T','','O'].map(l=>pc(l,b).toFixed(0)).join(' / ');
ok(pc('O','L')<pc('','L')-4&&pc('O','L')<pc('T','L')-12,`1 LONG caught, tight / usual / off: ${w('L')}% (${R.O.L[0]} throws each)`);
ok(pc('O','S')>pc('','S')+1&&   /* 4 before #893: every short ball is caught more often now */   /* 10 before #874: a corner who stands off ran backwards from the snap and gave up every early ball */pc('','S')>pc('T','S')+10,`2 SHORT caught, tight / usual / off: ${w('S')}% (${R.O.S[0]} each)`);
console.log(bad?bad+' FAILED':'ALL OK');process.exit(bad?1:0);
