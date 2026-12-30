/* #813 (Gameplay, Dec 30) BOOTLEG'S FAKE IS WORTH WHAT YOU HAVE RUN BEFORE. Node only, about 20 s.  node v813boot.js [engine.js]
   1 the QB holds the ball on BOOTLEG: sacked by 1.6 s of play time less often after 3 runs in the game than after none, at levels 1, 5 and 10 together; 2 SPRINT OUT and ROLL SMASH don't care about runs: every play ends the same. */
const fs=require('fs'),path=require('path'),F=process.argv[2]||path.join(__dirname,'..','engine.js');let bad=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)bad++};
const src=fs.readFileSync(F,'utf8'),T=src.replace('root.PPENGINE={',()=>'root.__ev=c=>eval(c);root.PPENGINE={');
let s=4321;const M=Object.create(Math);for(const k of Object.getOwnPropertyNames(Math))M[k]=Math[k];M.random=()=>{s=(s*16807)%2147483647;return(s-1)/2147483646};const g={};new Function('Math','console','globalThis',T)(M,{log(){},warn(){},error(){}},g);
const P=g.PPENGINE,E=v=>g.__ev(v);P.newGame({});P.S().dfx='advanced';E('G.eng=null;G.tut=null;G.pat=null;G.home=null;PERSONALITY=false;DB_ON=false;S.ro=S.ro||ensureRo()');
const IX=n=>E(`S.plays.findIndex(p=>p.name==='${n}')`),med=a=>a.slice().sort((x,y)=>x-y)[a.length>>1];
const L=E("S.plays.map((p,i)=>[p,i]).filter(([p])=>!p.run&&!p.qp&&!p.pa&&!p.trick&&!/HAIL|SCREEN/.test(p.name)).map(x=>x[1])");
const go=(o,tick,max=3)=>{E(`DEFFORCE='${o.def}';S.diff=${o.lv||5};SET_OV.speed=4.6;G.play=null;G.bn=null;G.mode='presnap';G.poss='me';G.pat=null;G.half=true;G.clock=G.qLen*1.6;G.me=G.op=0;G.sht=[];G.mot=null;G.bd=${o.bd||0};G.flip=${o.fl?'true':'false'};G.rs=${(o.k*7919+17)|0};G.los=${o.los||40};G.down=1;G.fd=${(o.los||40)+10};S.call=${o.call};formation();ctrl.ptr=false;ctrl.sv=0;ctrl.dir=0`);
 P.INP.snap(o.run?'run':'pass');const G=P.G(),p=G.play;let n=0;while(G.mode==='live'&&G.play===p&&p.t<max&&n++<1500){if(tick&&tick(G,p)===false)break;P.step(1/60)}return p};
const near=(G,r)=>Math.min(...G.defs.map(d=>Math.hypot(d.x-r.x,d.y-r.y))),LL=L.length;


E("{const e0=endPlay;endPlay=function(k,x){globalThis.__k=k+':'+(+x).toFixed(3);return e0.apply(this,arguments)}}");
const DF=['c3','c1','c2','fz','under','b1','c4','c6','t2'].filter(d=>E(`!!DEFD.find(x=>x.id==='${d}')`));
const run=(nm,runs)=>{s=4321;P.newGame({});P.S().dfx='advanced';E('G.eng=null;G.tut=null;G.pat=null;G.home=null;S.ro=S.ro||ensureRo()');let n=0,sk=0;const all=[];for(const lv of[1,5,10])for(let k=0;k<25;k++)for(const def of DF){g.__k='';let t=0,f=0;go({k,def,lv,call:IX(nm),fl:k%2},(G,p)=>{if(!f){f=1}if(p.phase!=='back')return false;t=p.t},2.4);n++;if(/^sack/.test(g.__k)&&t<=1.6)sk++;all.push(g.__k+t.toFixed(2))}return{n,s:sk,all}};
const setR=r=>E('{const f0=globalThis.__f0||(globalThis.__f0=rushInit);rushInit=function(){G.nrun='+r+';return f0.apply(this,arguments)}}');
const R={};for(const r of[0,1,4]){setR(r);R[r]=run('BOOTLEG',r)}
ok(R[4].s<R[0].s*.8,`1 BOOTLEG sacked by 1.6 s after 0 / 1 / 4 runs: ${R[0].s} / ${R[1].s} / ${R[4].s} of ${R[0].n}`);
for(const nm of['SPRINT OUT','ROLL SMASH']){setR(0);const a=run(nm);setR(4);const b=run(nm);let d=0;a.all.forEach((x,i)=>{if(x!==b.all[i])d++});ok(!d,`2 ${nm}: ${d} of ${a.n} differ after 4 runs`)}
console.log(bad?bad+' FAILED':'ALL OK');process.exit(bad?1:0);
