/* #726 (Gameplay, Dec 29) PIXEL: HE SEES THE BALL BEFORE HE RUNS TO IT, AND THE MEN UNDERNEATH GUARD THE LINE THAT COUNTS. Node only, seconds.  node v726ball.js [engine.js]
   (Dec 31, #904: part 1 asks for 6 points more, not 15: since #874 a man defender holds his man, and that man is on his way to the spot himself, so both often run the same way; v6.68 had 58 and 48)
   1 after a throw a man defender goes on with his man for SEE_MAN s, a zone man turns to the ball at once; 2 nobody runs to it faster than his own full speed; 3 on 3rd and 11 the men underneath stand near the sticks, on 1st and 10 where they always stood; 4 so too in front of the goal line. */
const fs=require('fs'),path=require('path'),F=process.argv[2]||path.join(__dirname,'..','engine.js');let bad=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)bad++};
const T=fs.readFileSync(F,'utf8').replace('const o={on:1,','const o={on:0,')/* #984: this suite tells of the brain before; PIQ.on=0 */.replace('root.PPENGINE={',()=>'root.__ev=c=>eval(c);root.PPENGINE={');
let s=4321;const M=Object.create(Math);for(const k of Object.getOwnPropertyNames(Math))M[k]=Math[k];M.random=()=>{s=(s*16807)%2147483647;return(s-1)/2147483646};const g={};new Function('Math','console','globalThis',T)(M,{log(){},warn(){},error(){}},g);
const P=g.PPENGINE,E=v=>g.__ev(v);P.newGame({});P.S().dfx='advanced';E('G.eng=null;G.tut=null;G.pat=null;G.home=null;PERSONALITY=false;DB_ON=false;S.ro=S.ro||ensureRo()');
const med=a=>a.slice().sort((x,y)=>x-y)[a.length>>1],L=E("S.plays.map((p,i)=>[p,i]).filter(([p])=>!p.run&&!p.qp&&!p.pa&&!p.trick&&!/HAIL|SCREEN/.test(p.name)).map(x=>x[1])");
/* one line-up and the snap; tick(G,p) every frame until the play ends or max s */
const go=(o,tick,max=3)=>{E(`DEFFORCE=${o.def?`'${o.def}'`:'null'};S.diff=${o.lv||5};SET_OV.speed=4.6;G.play=null;G.bn=null;G.mode='presnap';G.poss='me';G.pat=null;G.half=true;G.clock=G.qLen*1.6;G.me=G.op=0;G.sht=[];G.mot=null;G.rs=${(o.k*7919+17)|0};G.los=${o.los||40};G.down=${o.dn||1};G.fd=${Math.min(100,(o.los||40)+(o.tg||10))};S.call=${L[o.k%L.length]};formation()`);
 if(o.cl)E(`G.cl=['${o.cl}','${o.cl}','${o.cl}'];if('${o.cl}'==='n')G.cl=[null,null,null];alignDef()`);P.INP.snap('pass');const G=P.G(),p=G.play;let n=0;while(G.mode==='live'&&G.play===p&&p.t<max&&n++<1500){if(tick&&tick(G,p)===false)break;P.step(1/60)}return p};

const zs=c=>new Set(c.zone.map(z=>z[0]));
{let zq=0,zn=0,mq=0,mn=0,fast=0;for(let k=0;k<240;k++){let v0=null,t0=0;go({k,def:k%2?'c1':'c3'},(G,p)=>{if(p.phase==='back'){if(p.t>1.3){const r=G.recs[k%3];if(r.route!=='block')P.INP.throw(r);else return false}return}if(p.phase!=='air')return false;
   if(!v0){t0=p.tt;const Z=zs(G);v0=(p.dtrks||[]).map(d=>({d,z:Z.has(d),n:0,b:0}))}
   for(const q of v0){const d=q.d,to=Math.hypot(p.land.x-d.x,p.land.y-d.y);if(Math.hypot(d.vx,d.vy)>d.spdFull*1.04+.3)fast=Math.max(fast,Math.hypot(d.vx,d.vy)/d.spdFull);if(p.t-t0<.2){q.n++;const v=Math.hypot(d.vx,d.vy);if(to>1&&v>2&&(d.vx*(p.land.x-d.x)+d.vy*(p.land.y-d.y))/(v*to)>.97)q.b++}else if(!q.c){q.c=1;if(q.n>5){if(q.z){zn++;if(q.b>q.n*.4)zq++}else{mn++;if(q.b>q.n*.4)mq++}}}}},6)}
 ok(zn>20&&mn>20&&zq/zn>mq/mn+.06,`1 in the first .2 s ${Math.round(100*zq/zn)}% of the zone men run at the spot, ${Math.round(100*mq/mn)}% of the man defenders (${zn}, ${mn})`);ok(!fast,'2 nobody runs to it faster than his own full speed'+(fast?' ('+fast.toFixed(2)+' x)':''))}
{const at=(o)=>{const A=[];for(let k=0;k<120;k++)go({k,def:['c3','c2','c4'][k%3],...o},(G,p)=>{if(p.phase!=='back')return false;if(p.t>=1.4){for(const[d,z]of G.zone)if(z.dep<13&&!d.cl)A.push(d.x-G.los);return false}},2);return med(A)};
 const a=at({dn:1,tg:10}),b=at({dn:3,tg:11}),c=at({dn:3,tg:20}),d=at({dn:1,los:88,tg:10});ok(b>a+1.5&&Math.abs(c-a)<1,`3 1.4 s after the snap: 1st and 10 ${a.toFixed(1)} yd, 3rd and 11 ${b.toFixed(1)}, 3rd and 20 ${c.toFixed(1)}`);ok(d>a+1,`4 from their 12: ${d.toFixed(1)}`)}
console.log(bad?bad+' FAILED':'ALL OK');process.exit(bad?1:0);
