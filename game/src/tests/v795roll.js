/* #795 (Gameplay, Dec 30) THE THREE ROLLOUTS BUY TIME AGAIN: the end on the roll side is blocked, he only beats his man sooner. Node only, about 20 s.  node v795roll.js [engine.js]
   1 still holding the ball after 1.4 s of play time (about 2 s for the player): the QB is sacked on fewer than 3 in 10 at every level, before nearly always; 2 holding it is still punished, more the higher the level. */
const fs=require('fs'),path=require('path'),F=process.argv[2]||path.join(__dirname,'..','engine.js');let bad=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)bad++};
const src=fs.readFileSync(F,'utf8'),T=src.replace('root.PPENGINE={',()=>'root.__ev=c=>eval(c);root.PPENGINE={');
let s=4321;const M=Object.create(Math);for(const k of Object.getOwnPropertyNames(Math))M[k]=Math[k];M.random=()=>{s=(s*16807)%2147483647;return(s-1)/2147483646};const g={};new Function('Math','console','globalThis',T)(M,{log(){},warn(){},error(){}},g);
const P=g.PPENGINE,E=v=>g.__ev(v);P.newGame({});P.S().dfx='advanced';E('G.eng=null;G.tut=null;G.pat=null;G.home=null;PERSONALITY=false;DB_ON=false;S.ro=S.ro||ensureRo()');
const IX=n=>E(`S.plays.findIndex(p=>p.name==='${n}')`),med=a=>a.slice().sort((x,y)=>x-y)[a.length>>1];
const L=E("S.plays.map((p,i)=>[p,i]).filter(([p])=>!p.run&&!p.qp&&!p.pa&&!p.trick&&!/HAIL|SCREEN/.test(p.name)).map(x=>x[1])");
const go=(o,tick,max=3)=>{E(`DEFFORCE='${o.def}';S.diff=${o.lv||5};SET_OV.speed=4.6;G.play=null;G.bn=null;G.mode='presnap';G.poss='me';G.pat=null;G.half=true;G.clock=G.qLen*1.6;G.me=G.op=0;G.sht=[];G.mot=null;G.bd=${o.bd||0};G.flip=${o.fl?'true':'false'};G.rs=${(o.k*7919+17)|0};G.los=${o.los||40};G.down=1;G.fd=${(o.los||40)+10};S.call=${o.call};formation();ctrl.ptr=false;ctrl.sv=0;ctrl.dir=0`);
 P.INP.snap(o.run?'run':'pass');const G=P.G(),p=G.play;let n=0;while(G.mode==='live'&&G.play===p&&p.t<max&&n++<1500){if(tick&&tick(G,p)===false)break;P.step(1/60)}return p};
const near=(G,r)=>Math.min(...G.defs.map(d=>Math.hypot(d.x-r.x,d.y-r.y))),LL=L.length;

E("{const e0=endPlay;endPlay=function(k,x){globalThis.__k=k;return e0.apply(this,arguments)}}");
const R3=['SPRINT OUT','ROLL SMASH','BOOTLEG'].map(IX),DF=['c3','c1','c2','fz','under','b1','c4'].filter(d=>E(`!!DEFD.find(x=>x.id==='${d}')`)),W={};
const TT=[1.2,1.4,2.2];for(const lv of[1,5,10]){W[lv]=[0,0,0];let n=0;const S=[];for(let k=0;k<30;k++)for(const c of R3)for(const def of DF){n++;g.__k='';let t=99;go({k,def,lv,call:c,fl:k%2},(G,p)=>{if(p.phase!=='back')return false;t=p.t},3.5);const sk=g.__k==='sack'?t:99;TT.forEach((T,i)=>{if(sk<=T)W[lv][i]++})}W[lv]=W[lv].map(x=>100*x/n);W.n=n}
const f=i=>[1,5,10].map(l=>W[l][i].toFixed(0)).join(' / ');
ok(R3.every(i=>i>=0)&&[1,5,10].every(l=>W[l][1]<30),`1 sacked by ${TT[0]} s ${f(0)}%, by ${TT[1]} s ${f(1)}% at levels 1 / 5 / 10 (${W.n} each)`);
ok(W[1][2]<W[5][2]&&W[5][2]<W[10][2]&&W[10][2]>25,`2 held to ${TT[2]} s: ${f(2)}%`);
console.log(bad?bad+' FAILED':'ALL OK');process.exit(bad?1:0);
