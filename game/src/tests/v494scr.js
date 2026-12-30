/* Gameplay #209: the QB scramble (qs.js). Light engine checks with the input calls the move finger / juke use (INP.qbMove / INP.qbJuke).
   usage: node v494scr.js [engine.js] */
const fs=require('fs');const NEW=process.argv[2]||'/home/claude/pp/engine.js';let fails=0;const ok=(c,m)=>{if(!c)fails++;console.log((c?'ok   ':'FAIL ')+m)};
const T=fs.readFileSync(NEW,'utf8').replace('root.PPENGINE={','root.__x={SCR,QS,SCR_DRILL,getBot:()=>SCR_BOT};root.PPENGINE={').replace('function endPlay(kind,x){','function endPlay(kind,x){if(root.__end&&G.play&&G.play.phase!=="done")root.__end(kind,x,G.los);');
function load(seed){const M=Object.create(Math);let s=seed||3;M.random=()=>{s=(s*16807)%2147483647;return(s-1)/2147483646};const g={};new Function('Math','console','globalThis',T)(M,{log(){},warn(){},error(){}},g);return g}
function snap(seed,def,play){const g=load(seed),E=g.PPENGINE,H=E.hooks;E.newGame({});const G=E.G(),S=E.S();H.setDef(def||'c3');let k=0;while(!(G.mode==='presnap'&&G.poss==='me')&&k++<20000){E.bot(()=>.5);E.step(.033)}
 S.call=S.plays.findIndex(p=>p.name===(play||'SLANTS'));H.applyCall();const L0=G.los;let res=null;g.__end=(kind,x)=>{if(!res)res={kind,yd:x-L0}};E.INP.snap('pass');return{g,E,G,L0,res:()=>res}}
const run=(o,s,f)=>{const p=o.G.play,t0=p?p.t:0;for(let i=0;i<2000&&o.G.play===p&&p&&p.phase!=='done'&&p.t-t0<s;i++){if(f)f(i);o.E.step(.033)}};   /* s = game seconds (the engine steps at most 0.02 s) */
{const g=load(1),X=g.__x;ok(JSON.stringify(X.SCR)&&X.SCR_DRILL===true&&X.getBot()===false,'constants SCR '+JSON.stringify(X.SCR)+', SCR_DRILL on, SCR_BOT off')}
{/* 1 aim + hold-move: he runs toward the finger, 85% while aiming; a throw leaves from where he is */
 const o=snap(5,'c3');const q=o.G.qb,y0=q.y,x0=q.x;run(o,.15);const y1=q.y;o.E.INP.qbMove(0,1,false);run(o,.5);run(o,.3);const vFree=Math.abs(q.vy);o.E.INP.qbMove(0,1,true);run(o,.6);const vAim=Math.abs(q.vy);
 ok(q.y>y1+3&&o.G.play.phase==='back','hold-move: the QB ran '+(q.y-y1).toFixed(1)+' yd across while still holding the ball');const top=g=>(o.g.__x.SCR.spd0+o.g.__x.SCR.spdK*4);ok(Math.abs(vAim/vFree-.85)<.05,'aiming: '+vAim.toFixed(1)+' vs '+vFree.toFixed(1)+' yd/s (85%)');
 const qy=q.y,qx=q.x;o.E.INP.throw(o.G.los+12,qy);ok(o.G.play.phase==='air'&&Math.abs(o.G.play.ball.y0!=null?o.G.play.ball.y0-qy:(o.G.play.ball.y-qy))<1.5,'the throw leaves from where he is (phase '+o.G.play.phase+')');
 o.E.INP.qbMove(0,0,false)}
{/* 2 let go: he slows and sets */
 const o=snap(6,'c3');run(o,.15);o.E.INP.qbMove(0,-1,false);run(o,.4);o.E.INP.qbMove(0,0,false);run(o,.35);const v=Math.hypot(o.G.qb.vx,o.G.qb.vy);ok(v<1&&!o.G.qb.mv,'let go: he sets in about 0.2 s ('+v.toFixed(2)+' yd/s after 0.35 s)')}
{/* 3 juke: a burst, cooldown; a close free rusher can miss */
 const o=snap(7,'c3');run(o,.2);const q=o.G.qb,y0=q.y;ok(o.E.INP.qbJuke(0,1)===true,'a flick jukes');ok(o.E.INP.qbJuke(0,1)===false,'a second flick inside the cooldown does nothing');run(o,.25);ok(q.y-y0>1.4&&q.y-y0<2.6,'the juke moves him about 2 yd ('+(q.y-y0).toFixed(2)+')');
 let missed=0,tried=0;for(let s=1;s<=60&&tried<25;s++){const o2=snap(100+s,'c0');let hit=false;run(o2,2.5,()=>{const p=o2.G.play;if(hit||!p||p.phase!=='back')return;const q2=o2.G.qb;for(const r of p.rs||[]){const d=r.d;if(d.free&&Math.hypot(d.x-q2.x,d.y-q2.y)<1.4){hit=true;tried++;o2.E.INP.qbJuke(0,q2.y>d.y?1:-1);if(d.qsh>0)missed++;return}}});}
 ok(tried>0&&missed>0&&missed<tried,'a juke past a close rusher: he missed '+missed+' of '+tried+' times')}
{/* 4 past the line: a runner, no throw */
 const o=snap(20,'c3');run(o,.2);o.E.INP.qbMove(1,0,false);let ph=null;run(o,3,()=>{if(o.G.play.phase==='run'&&!ph)ph='run'});const p=o.G.play;
 ok(ph==='run'||(o.res()&&o.res().kind!=='sack'),'past the line he becomes a runner ('+(ph||'')+' '+(o.res()?o.res().kind+' '+o.res().yd.toFixed(1):'')+')');ok(!o.res()||!['inc','incomplete','int'].includes(o.res().kind),'no throw once he is a runner')}
{/* 5 out of bounds behind the line: a short loss, not a sack */
 let done=null;for(let s=1;s<=20&&!done;s++){const o=snap(200+s,'drop8');run(o,.1);o.E.INP.qbMove(-.15,1,false);run(o,4);const r=o.res();if(r&&r.kind==='oob')done=r}
 ok(done&&done.yd<0,'out of bounds behind the line ends the play there ('+(done?done.kind+' '+done.yd.toFixed(1):'none')+')')}
{/* 6 the scramble drill */
 const o=snap(9,'drop8','FOUR VERTS');run(o,.2);const p=o.G.play,paths0=o.G.recs.map(r=>JSON.stringify(r.path));o.E.INP.qbMove(-.1,1,false);run(o,1.5);
 const kinds=o.G.recs.map(r=>r.dk||'-');ok(p.sc&&p.sc.drill,'scrambling for 0.4 s starts the drill ('+kinds.join(',')+')');ok(!o.G.recs.some(r=>r.drill&&r.dn==null),'#721: who has not finished his route keeps it ('+o.G.recs.filter(r=>r.dn==null&&r.route!=='block').length+' of them)');
 ok(o.G.recs.some((r,i)=>r.drill&&JSON.stringify(r.path)!==paths0[i]),'who has finished works with the QB and gets a new path (the route lines redraw from r.path)')}
{/* 7 a rollout play, then a scramble off it */
 const o=snap(10,'c3','SPRINT OUT');run(o,.5);o.E.INP.qbMove(0,-1,false);run(o,.4);ok(o.G.play.sc&&o.G.play.qp.t1<=o.G.play.t,'a scramble takes over a rollout path')}
console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0);
