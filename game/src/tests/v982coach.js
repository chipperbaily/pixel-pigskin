// #982 COACH IQ: the computer coach in single situations. node v982coach.js [engine.js]
const fs=require('fs'),path=require('path');const F=process.argv[2]||[path.join(__dirname,'../../engine.js'),'/home/claude/pp/engine.js'].find(f=>fs.existsSync(f));let t=fs.readFileSync(F,'utf8'),bad=0;
const ok=(c,m)=>{if(!c)bad++;console.log((c?'ok   ':'FAIL ')+m)};
/* engine.js before #983 lacks the league engine and the two style readers */
if(!/LGE=\(function/.test(t))t=t.replace("'use strict';",()=>"'use strict';\n"+(/const styOpp=/.test(t)?'':'const styOpp=()=>null,styMine=()=>null;\n')+fs.readFileSync(path.join(__dirname,'../lg-engine.js'),'utf8'));
t=t.replace('const ENG_HOOKS={','const ENG_HOOKS={COACH,LGD,simOppDrv,drvCtx,oppDrive,pickDef,kneelSug,newSeries,setPresnap,oppPossession,pickSix,toTl,');
let s=1;const M=Object.create(Math);Object.getOwnPropertyNames(Math).forEach(k=>M[k]=Math[k]);M.random=()=>(s=(s*48271)%2147483647)/2147483647;const g={};new Function('Math','console','globalThis',t)(M,console,g);const E=g.PPENGINE,H=E.hooks;
function sit(q,tm,lead,o={}){s=77;const G=E.newGame({opp:{name:'OPP',id:9,off:4,def:4,ci:1,col:null,dsty:'bal'}});E.S().diff=o.lv||5;G.rs=o.seed||5;G.dseed=(o.seed||5)*40503;G.qLen=90;G.clock=o.ot?60:(4-q)*90+tm;G.half=q>2||!!o.ot;G.ot=!!o.ot;G.op=30+lead;G.me=30;G.to=o.to?Object.assign({},o.to):{me:3,op:3};G.bn=null;return G}
const R=i=>{let k=i*977+5;const r=()=>(k=(k*48271)%2147483647)/2147483647;r();r();return r};
/* what he does on a 4th down that comes up by itself in a drive from his own 25: f(play, seconds left) says which ones count */
function fourth(q,tm,lead,f,o){const c={};sit(q,tm,lead,o);for(let i=0;i<12000;i++){const x=H.LGD.simDrive(H.drvCtx(25,null),R(i));let u=0;for(const p of x.plays){if(p.dn===4&&f(p,tm-u)){const k=p.ty==='fg'?'kick':p.ty==='punt'?'punt':'go';c[k]=(c[k]||0)+1}u+=p.t}}return c}
const only=(c,k)=>Object.keys(c).length===1&&c[k]>5;
function kneel(tm,to){const G=sit(4,tm,-1,{to:{me:3,op:to}});G.poss='me';H.newSeries(40);H.formation();H.setPresnap();let n=0;const sug=H.kneelSug();while(G.mode!=='over'&&G.poss==='me'&&G.down<4&&G.clock>0&&n++<3000){if(G.mode==='presnap'&&E.INP.call('kneel')===false)break;E.step(.05)}return{sug,left:G.clock,to:G.to.op}}
let k=kneel(14,3);ok(k.left>12&&k.to===0&&!k.sug,'I lead by 1, 0:14, three kneels: he uses all three timeouts ('+k.left.toFixed(1)+' s left), and KNEEL is not suggested');
k=kneel(14,0);ok(k.left===0&&k.sug,'no timeouts left: the kneels end it, and KNEEL is suggested');
{let cut=0,u=0;for(let i=1;i<=300;i++){const G=sit(4,30,-7,{seed:i});const d=H.simOppDrv(35,null);if(d.cut&&G.dT.op<3)cut++;if(G.dT.op)u++}ok(u>270&&cut===0,'behind by 7 with 0:30: he uses them on his own drive ('+u+' of 300), and never runs out of time with one in hand')}
{let sp=0,run=0,last=0;for(let i=1;i<=400;i++){sit(4,20,-5,{seed:i});const d=H.simOppDrv(45,null);let u=0;d.pl.forEach((p,j)=>{if(/^Spike/.test(p.desc)&&j&&d.pl[j-1]&&H.oppDrive&&E.G().dT.at.some(z=>z[0]===j-1))sp++;if(20-u<=6&&p.dn<=4&&/^(Go for it: )?(Run|Pass|Sack)/.test(p.desc)){last++;if(/Run/.test(p.desc))run++}u+=d.plt[j]||0})}ok(sp===0,'no spike right after his own timeout');ok(run<last*.1,'behind by 5, the last seconds: he throws ('+run+' runs in '+last+' plays)')}
{const G=sit(1,80,-7);H.simOppDrv(25,null);ok(G.dT.op===0,'first quarter: no timeout')}
ok(only(fourth(4,80,-1,(p,l)=>p.sp<=34&&l>30&&l<=72),'punt'),'behind by 1, over 0:30 left, deep in his own half: he punts');
ok(only(fourth(4,80,-3,(p,l)=>p.sp>=72&&l>=5&&l<=72),'kick'),'behind by 3 in good kick range: he ties it');
ok(only(fourth(4,40,-7,(p,l)=>l<=22),'go'),'behind by 7, last chance: never a punt, never three points');
ok(only(fourth(4,0,0,p=>p.sp>=72,{ot:1}),'kick'),'overtime, good kick range: he kicks to win');
ok(only(fourth(1,80,0,p=>p.sp>=98&&p.tg<=1),'go'),'early, 4th and goal at the 1: he goes');
{const two=[-10,-5,-2,1,5,12],L=[];for(let d=-16;d<=16;d++)if(H.LGD.twoWant(d,30,90))L.push(d);ok(L.join()===two.join(),'late, he goes for two when that changes the next score: '+L.join(' '));ok(H.LGD.twoWant(-2,0,90)&&!H.LGD.twoWant(1,0,90),'no time left: only when down 2')}
{let on=0,n=0,stuck=0;E.on('ONSIDE',d=>{if(d.team==='op')on++});for(let i=1;i<=150;i++){const G=sit(4,25,-10,{seed:i,to:{me:3,op:0}});const o0=G.op;H.oppDrive(60,null);let k=0;while(k++<4000&&G.mode!=='over'&&G.mode!=='presnap'){if(G.mode==='toask')H.toAnswer(false,25);E.step(.1)}if(G.mode!=='over'&&G.mode!=='presnap')stuck++;if(G.op>o0)n++}ok(on>50&&stuck===0,'still behind after his score with little time: '+on+' onside kicks in '+n+' scores, the game always goes on')}
function pv(q,tm,lead,los,lv){const G=sit(q,tm,lead,{lv});G.poss='me';H.newSeries(los);H.formation();let c=0;for(let i=0;i<500;i++){G.down=1;G.fd=los+10;G.rs=(i*2654435761)|0;const d=H.pickDef();if((d.card||d.id)==='pv'||/PREVENT/.test(d.name))c++   /* the new PIXEL brain (#984) calls it COVER 4 (PREVENT) */
 }return c}
ok([1,5,9].every(l=>pv(4,25,2,66,l)===0),'ahead by 2 with me near kick range: no PREVENT');ok([1,5,9].every(l=>pv(1,60,7,30,l)===0&&pv(3,27,14,40,l)===0),'first and third quarter: no PREVENT');ok(pv(4,25,6,30,9)>100,'ahead by 6 late with field behind it: PREVENT as before');
{for(const x in H.COACH)H.COACH[x]=false;k=kneel(14,3);ok(k.left===0&&k.sug,'switches off: the old coach');}
console.log(bad?'FAILURES '+bad:'ALL OK');process.exit(bad?1:0);
