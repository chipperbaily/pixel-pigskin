/* v6.28 (#673, Gameplay) PIXEL'S CORNERS TIGHT OR OFF (rob.js). Node only, seconds.  node v673cl.js [engine.js]
   1 it draws nothing: the game's random state is the same with it on or off; 2 the shares of tight and off, more tight on 3rd and short, more off on 3rd and long, level 1 tight less often;
   3 a tight corner stands 2 yd off, an off corner 9.5, nobody within 1.4 yd of a teammate; 4 the same when the men line up again (CHECK); 5 off on GRIDIRON, DEFENSE ONLY, the guided drive, online and PRACTICE without changes;
   6 a short catch with a man on him is harder at level 10 than at 5 and 1, an open one never; the deep ball's number doesn't change. */
const fs=require('fs'),path=require('path'),F=process.argv[2]||path.join(__dirname,'..','engine.js');let bad=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)bad++};
const T=fs.readFileSync(F,'utf8').replace('const o={on:1,','const o={on:0,')/* #984: this suite tells of the brain before; PIQ.on=0 */.replace('root.PPENGINE={',()=>'root.__ev=c=>eval(c);root.PPENGINE={');
const boot=seed=>{let s=seed;const M=Object.create(Math);for(const k of Object.getOwnPropertyNames(Math))M[k]=Math[k];M.random=()=>{s=(s*16807)%2147483647;return(s-1)/2147483646};const g={};new Function('Math','console','globalThis',T)(M,{log(){},warn(){},error(){}},g);g.PPENGINE.newGame({});g.PPENGINE.S().dfx='advanced';return g};
const g=boot(4321),E=v=>g.__ev(v);E('G.eng=null;G.tut=null;G.pat=null');
const set=(lv,down,tg)=>E(`S.diff=${lv};G.los=40;G.down=${down};G.fd=40+${tg};G.sht=[]`);
const many=(lv,down,tg,n=1500)=>{set(lv,down,tg);let t=0,o=0,N=0,near=0,wrong=0;for(let i=0;i<n;i++){E(`S.call=${i}%S.plays.length;formation()`);const r=E("({cl:G.cl,d:G.defs.filter(d=>d.cl).map(d=>[d.cl,d.x-G.los]),m:Math.min(...G.defs.filter(d=>d.clr).map(d=>Math.min(...G.defs.filter(e=>e!==d).map(e=>Math.hypot(e.x-d.x,e.y-d.y)))),99)})");
  if(r.cl)for(const c of r.cl.slice(0,2)){N++;if(c==='T')t++;if(c==='O')o++}for(const[c,x]of r.d)if(Math.abs(x-(c==='T'?2:9.5))>.01)wrong++;if(r.m<1.4)near++}return{t:t/N,o:o/N,near,wrong}};
{set(5,1,10);let d=0;for(let i=0;i<300;i++){const a=E('(()=>{const r=G.rs;clPick();return r===G.rs})()');if(!a)d++;E('formation()')}ok(!d,'1 no draw from the game')}
const n=many(5,1,10),sh=many(5,3,2),lg=many(5,3,12),l1=many(1,1,10);const pc=x=>`tight ${(x.t*100).toFixed(0)}%, off ${(x.o*100).toFixed(0)}%`;
ok(n.t>.3&&n.t<.6&&n.o>.1&&n.o<.45,'2 1st and 10: '+pc(n));ok(sh.t>n.t+.12&&sh.o<n.o,'2 3rd and 2: '+pc(sh));ok(lg.t<n.t&&lg.o>n.o+.1,'2 3rd and 12: '+pc(lg));ok(l1.t<n.t*.7,'2 level 1: '+pc(l1));
ok(!n.wrong&&!sh.wrong&&!lg.wrong,'3 tight = 2 yd, off = 9.5 yd');ok(n.near+sh.near+lg.near===0,'3 nobody on a teammate ('+(n.near+sh.near+lg.near)+')');
{set(5,1,10);let d=0;for(let i=0;i<200;i++){E('formation()');const a=E('JSON.stringify(G.defs.map(d=>[d.x,d.y,d.cl]))');E('alignDef()');if(a!==E('JSON.stringify(G.defs.map(d=>[d.x,d.y,d.cl]))'))d++}ok(!d,'4 the same when they line up again')}
{const off=(a,b)=>{E(a);const r=E('(()=>{clPick();return[G.cl]})()');E(b);return r[0]===null},L=[['G.dfo={}','G.dfo=null'],['G.tut=1','G.tut=null'],['G.online=1','G.online=null'],["G.eng='new'",'G.eng=null']];ok(L.every(x=>off(...x)),'5 off in DEFENSE ONLY, the guided drive, online, GRIDIRON');
 E('G.__c=CHEAT_K;CHEAT_K=0;clPick()');ok(E('G.cl')===null,'5 off in PRACTICE without changes');E('CHEAT_K=G.__c');E("G.eng='new'");ok(!E('clGame()'),'5 GRIDIRON: no level in the catch line');E('G.eng=null')}
{const src=require('fs').readFileSync(process.argv[2]||require('path').join(__dirname,'..','engine.js'),'utf8');ok(E('CT.lv')>0&&E('CT.cl')>0&&/nd\.cl==='T'&&L\.x-G\.los<10\|\|nd\.cl==='O'&&L\.x-G\.los>=15/.test(src),'6 #834: the level and the look move the lower end of the one catch line (measured in v782off.js)')}
console.log(bad?bad+' FAILED':'ALL OK');process.exit(bad?1:0);
