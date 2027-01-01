/* #913 (Gameplay, Dec 31): 4TH-DOWN HELP leaves time for every score he needs, and no deep zone is suggested with their ball inside the 10. Node only: node v913ff.js [engine.js] */
const fs=require('fs'),path=require('path'),F=process.argv[2]||path.join(__dirname,'..','engine.js');let bad=0;const ok=(c,t)=>{console.log((c?'ok   ':'FAIL ')+t);if(!c)bad++};
const g={};new Function('window','globalThis',fs.readFileSync(F,'utf8').replace('root.PPENGINE={','root.__ev=c=>eval(c);root.PPENGINE={'))(g,g);g.PPENGINE.newGame({});const ev=g.__ev;
/* 1 on 4th down: [my points, theirs, seconds left, spot, to go, what it says] with 90 s quarters */
const S=[[0,10,70,32,3,'go'],[0,10,155,32,3,'go'],[0,10,175,32,3,'punt'],[0,7,100,20,9,'go'],[0,7,115,20,9,'punt'],[0,14,80,30,8,'go'],[0,17,200,30,8,'go'],[0,3,60,85,6,'fg'],[0,10,100,85,6,'fg'],[0,7,60,85,6,'go'],[0,14,100,85,6,'go'],[7,7,300,20,8,'punt'],[7,7,40,20,8,'punt'],[7,0,60,20,8,'punt'],[7,7,300,75,6,'fg'],[0,7,300,75,6,'fg'],[7,7,300,60,1,'go']];
const src=fs.readFileSync(path.join(__dirname,'..','sy.js'),'utf8'),fn=/function fourthSug\(\)\{[\s\S]*?return'punt'\}/.exec(src)[0];   /* sy.js isn't in engine.js */
const say=(m,o,c,l,t,q)=>ev(`G.eng=null;G.half=1;G.ot=false;G.qLen=${q||90};G.me=${m};G.op=${o};G.clock=${c};G.down=4;G.los=${l};G.fd=${l+t};(()=>{const fgInRange=()=>G.los>=65,togo=()=>G.fd-G.los;${fn};return fourthSug()})()`);
for(const[m,o,c,l,t,w]of S){const r=say(m,o,c,l,t);ok(r===w,`1 ${m}-${o}, ${c} s left, own ${l}, 4th and ${t}: ${r}`+(r===w?'':' and not '+w))}
ok(say(0,10,140,32,3,180)==='go'&&say(0,10,350,32,3,180)==='punt','1 the same in 180 s quarters');
/* 2 the defense it suggests on each down */
ev('G.dseed=99;G.me=7;G.op=0');const at=(sp,down,togo,clock)=>{const o={};for(let i=0;i<300;i++){ev('G.dd={dr:'+i+'}');const id=ev('ddSuggest('+JSON.stringify({down,togo,sp,n:i%7,clock})+')');o[id]=(o[id]||0)+1}return Object.keys(o)};
const DEEP=['c3','c4','c6','pv','under','t2','drop8'];for(const[sp,d,t,c]of[[94,1,6,200],[91,3,8,200],[95,2,2,200],[93,1,7,15],[99,1,1,200]]){const L=at(sp,d,t,c);ok(L.length>1&&!L.some(x=>DEEP.includes(x)),`2 their ball at my ${100-sp}, down ${d} and ${t}, ${c} s: ${L.join(' ')}`)}
ok(at(60,1,10,15).join()==='pv','2 a late lead with the field behind it: still PREVENT');ok(at(40,1,10,200).includes('c3'),'2 in the open field COVER 3 as before');
/* 3 the call for a whole drive */
const D=(st,me,op,c)=>ev(`G.ot=false;G.half=1;G.qLen=90;G.me=${me};G.op=${op};G.clock=${c};dcAutoCall(${st})`);ok(!['pv','c4'].includes(D(92,7,0,30))&&!['pv','c4'].includes(D(92,7,7,30)),'3 a drive that starts at my 8, late: '+D(92,7,0,30)+' '+D(92,7,7,30));ok(D(25,7,0,30)==='pv'&&D(25,7,7,30)==='c4','3 from their 25 as before');
console.log(bad?bad+' FAILED':'ALL OK');process.exit(bad?1:0);
