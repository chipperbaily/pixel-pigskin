/* Gameplay #154 (shake-out) + #152 (KNEEL 1st half). usage: node v458fix.js [engine.js] [engine before]
   (1) a route never runs past the end line (x 109.5), on my offense and in DEFENSE ONLY near the goal line;
   (2) INP.call: kickoff choices only at the kickoff, try choices only at the try; INP.snap in DEFENSE ONLY does nothing (no throw);
   (3) KNEEL in the 1st half only when suggested; the 2nd half unchanged; (4) 60 DEFENSE ONLY games with random inputs: every rule (inv.js) holds. */
const fs=require('fs'),path=require('path');const NEW=process.argv[2]||'/home/claude/pp/engine.js';let fails=0;const ok=(c,m)=>{if(!c)fails++;console.log((c?'ok   ':'FAIL ')+m)};
const INV=require(fs.existsSync(path.join(__dirname,'inv.js'))?path.join(__dirname,'inv.js'):'/home/claude/pp/tests2/inv.js');
const T=fs.readFileSync(NEW,'utf8').replace('root.PPENGINE={','root.__y={routeStep,kneelOK,kneelSug,G:()=>G};root.PPENGINE={');
function load(seed){const M=Object.create(Math);let s=seed||3;M.random=()=>{s=(s*16807)%2147483647;return(s-1)/2147483646};const g={};new Function('Math','console','globalThis',T)(M,{log(){},warn(){},error(){}},g);return g}
/* 1 */{const g=load(3),Y=g.__y;g.PPENGINE.newGame({});const r={x:96,y:20,x0:96,y0:20,vx:0,vy:0,spd:8,pi:0,cont:true,route:'go',path:[{x:104,y:20},{x:120,y:20}]};
 let mx=0;for(let i=0;i<600;i++){Y.routeStep(r,1/60);r.x+=r.vx/60;r.y+=r.vy/60;mx=Math.max(mx,r.x)}ok(mx<=111,'a go route from the 4 with its last point at x 120 stops at the end line, within his last step (max x '+mx.toFixed(2)+')')}
{let worst=0;for(let s=1;s<=60;s++){const A=INV.load(NEW,s*7);const r=INV.play(A.E,A.X,A.ENG,A.M,{dfo:true,mash:true,label:'dfo '+s*7,cap:60000});if(r.bad.length){worst++;if(worst<=3)console.log('     '+r.bad[0])}}ok(worst===0,'60 DEFENSE ONLY games with random inputs: every rule held (R3: nobody past x 125)')}
/* 2 */{const A=INV.load(NEW,11);const{E}=A;E.newGame({});const G=E.G();let k=0;while(!(G.mode==='presnap'&&G.poss==='me')&&k++<20000){E.bot(A.M.random);E.step(.033)}
 const m0=G.mode,p0=G.poss;ok(E.INP.call('deep')===false&&E.INP.call('onside')===false&&E.INP.call('two')===false&&E.INP.call('xp')===false&&G.mode===m0&&G.poss===p0,'pre-snap: deep / onside / two / xp do nothing');
 E.INP.snap('pass');ok(G.mode==='live'&&E.INP.call('deep')===false&&E.INP.call('xp')===false&&G.mode==='live','during a live play: deep / xp do nothing')}
{const A=INV.load(NEW,13);const{E}=A;E.newGame({dfo:true});const G=E.G();let k=0,thr=null;while(G.mode!=='presnap'&&k++<20000){E.bot(A.M.random);E.step(.033)}
 try{ok(E.INP.snap('pass')===false,'DEFENSE ONLY pre-snap: INP.snap does nothing (mode '+G.mode+')')}catch(e){ok(false,'DEFENSE ONLY: INP.snap threw '+e.message)}}
/* 3 */{const set=(o)=>{const g=load(5),E=g.PPENGINE,Y=g.__y;E.newGame({});const G=Y.G();let k=0;while(!(G.mode==='presnap'&&G.poss==='me')&&k++<20000){E.bot(()=>.5);E.step(.033)}
  Object.assign(G,{roP:0,ro:0,me:14,op:7,down:1,fd:Math.min(100,o.los+10)},o);G.to.op=3;return{Y,G}};
 const a=set({half:false,clock:180+20,los:60});ok(!a.Y.kneelOK(),'1st half, 0:20 left at their 40, up 7: no KNEEL (a field goal try is still on)');
 const b=set({half:false,clock:180+15,los:30});ok(b.Y.kneelOK()&&b.Y.kneelSug(),'1st half, 0:15 left inside my own 40: KNEEL, suggested');
 const c=set({half:false,clock:180+20,los:30});ok(!c.Y.kneelOK(),'1st half, 0:20 left inside my own 40 (not enough downs to run it out): no KNEEL');
 const d=set({half:true,clock:25,los:60});ok(d.Y.kneelOK()&&!d.Y.kneelSug(),'2nd half, 0:25 left at their 40: KNEEL shown (qLen/3), not suggested, as before');
 const e=set({half:true,clock:25,los:60,down:4});ok(!e.Y.kneelOK(),'never on 4th down')}
console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)
