/* Gameplay #128 KNEEL (kn.js) + v4.56 gates (#133). usage: node v456kneel.js [engine.js] [engine before]
   (1) a kneel: QB down at the line - 1, no random draw, a QB rush of -1, the clock runs as an in-bounds run (5 s);
   (2) kneelOK only when leading (and late or suggested), never trailing / tied / early;
   (3) whenever kneelSug() is true (downs 1-4, 0-3 opposing timeouts, any time left), kneeling every down ends the half with the ball still mine;
       and a state just outside the gate (5 s more) does not (the gate is tight, it never wastes the call);
   (4) KNEEL_T measured: clock used per kneel; (5) no kneel = the engine before (seeded). */
const fs=require('fs');const NEW=process.argv[2]||'/home/claude/pp/engine.js',OLD=process.argv[3]||'/tmp/eng454b.js';let fails=0;const ok=(c,m)=>{if(!c)fails++;console.log((c?'ok   ':'FAIL ')+m)};
const T=fs.readFileSync(NEW,'utf8').replace('root.PPENGINE={','root.__x={kneelOK,kneelSug,G:()=>G};root.PPENGINE={');
function load(seed){const M=Object.create(Math);let s=seed||3;M.random=()=>{s=(s*16807)%2147483647;return(s-1)/2147483646};const g={};new Function('Math','console','globalThis',T)(M,{log(){},warn(){},error(){}},g);return g}
function setup(o){const g=load(o.seed),E=g.PPENGINE,X=g.__x;E.newGame({});const G=X.G();let k=0;while(!(G.mode==='presnap'&&G.poss==='me')&&k++<20000){E.bot(()=>.5);E.step(.033)}
 Object.assign(G,{half:o.half!==false,clock:o.clock,me:o.me,op:o.op,down:o.down||1,los:50,fd:60,roP:0,ro:0});G.to.op=o.to|0;if(G.qLen==null)G.qLen=90;return{g,E,X,G}}
/* 1. one kneel */
{const{E,X,G}=setup({clock:25,me:14,op:7});const rs0=G.rs,c0=G.clock,ry=G.st.ryd;ok(X.kneelOK(),'leading by 7 with 0:25 left in the 4th: KNEEL is offered');
 ok(E.INP.call('kneel')===true&&G.mode==='live'&&G.play.kneel,'INP.call(\'kneel\') snaps the kneel');let n=0;while(G.mode==='live'&&n++<200)E.step(.033);
 ok(G.rs===rs0,'no random draw on a kneel');ok(G.los===49&&G.down===2,'the ball is spotted at the line - 1, 2nd down (los '+G.los+', down '+G.down+')');ok(G.st.ryd===ry-1,'it counts as a rush of -1');
 while(G.mode!=='presnap'&&n++<2000)E.step(.033);const used=c0-G.clock+(G.roP||0);ok(Math.abs(used-5)<.05,'the clock runs like an in-bounds run: '+used.toFixed(2)+' s per kneel (KNEEL_T 5; the live kneel runs no clock)')}
/* 2. the show gate */
{const t=[[{clock:40,me:7,op:14},false,'trailing'],[{clock:40,me:7,op:7},false,'tied'],[{clock:150,me:14,op:7},false,'leading with 2:30 left (outside qLen/3 and the kneel math)'],[{clock:25,me:14,op:7},true,'leading with 0:25 left (<= qLen/3 at 90 s quarters)']];
 for(const[o,want,m]of t){const{X}=setup(o);ok(X.kneelOK()===want,'KNEEL '+(want?'offered':'not offered')+': '+m)}}
/* 3. the suggested gate never hands the ball back with time left; and it's tight */
{let sug=0,bad=0,tight=0,miss=0;
 for(let down=1;down<=4;down++)for(let to=0;to<=3;to++)for(let cl=1;cl<=30;cl+=1){
  const run=(clock)=>{const{E,X,G}=setup({clock,me:14,op:7,down,to});const s=X.kneelSug();if(!s)return{s};let n=0,ok2=true;
   while(n++<20000){if(G.mode==='over'||G.clock<=0||G.half===false)break;if(G.poss!=='me'){ok2=false;break}
    if(G.mode==='presnap'){if(!X.kneelOK()){ok2=false;break}E.INP.call('kneel')}E.step(.033);if(G.mode==='toask'){try{E.INP.skip&&E.INP.skip()}catch(e){}}}
   return{s,ok:ok2&&(G.clock<=0||G.mode==='over'),clock:G.clock,poss:G.poss}};
  const a=run(cl);if(a.s){sug++;if(!a.ok){bad++;if(bad<=3)console.log('     bad: down '+down+' to '+to+' clock '+cl+' -> clock '+a.clock+' poss '+a.poss)}}}
 ok(sug>20&&bad===0,'every suggested kneel ends the half with my ball, their timeouts 0-3 in hand ('+sug+' states tried over downs 1-4, their timeouts 0-3, 1-30 s left; '+bad+' bad)')}
{const{X}=setup({clock:16,me:14,op:7,down:1,to:0});const a=X.kneelSug();const b=setup({clock:15,me:14,op:7,down:1,to:0}).X.kneelSug();ok(b&&!a,'1st down, no timeouts: suggested at 0:15 (3 x 5 s), not at 0:16')}
{const{X}=setup({clock:15,me:14,op:7,down:1,to:3});ok(!X.kneelSug(),'#982: he calls his timeouts now, so they count (3 left, 1st down, 0:15: not suggested)')}
{const{X}=setup({clock:10,me:14,op:7,down:4,to:0});ok(!X.kneelOK()&&!X.kneelSug(),'v4.56: never on 4th down')}
{const a=setup({clock:180+10,me:14,op:7,down:1,half:false});a.G.los=50;const b=setup({clock:180+10,me:14,op:7,down:1,half:false});b.G.los=30;
 ok(!a.X.kneelSug()&&b.X.kneelSug(),'v4.56: 1st half, 0:10 left: not suggested at midfield (a field goal try is likely), suggested inside my own 40')}
/* 5. no kneel = before */
if(fs.existsSync(OLD)){const g=(t,sd)=>{const M=Object.create(Math);let s=3;M.random=()=>{s=(s*16807)%2147483647;return(s-1)/2147483646};const o={};new Function('Math','console','globalThis',t)(M,{log(){},warn(){},error(){}},o);const E=o.PPENGINE;E.newGame({});E.G().rs=sd;let n=0;while(E.G().mode!=='over'&&n++<40000){E.bot(()=>.4);E.step(.033)}const G=E.G();return[G.me,G.op,n].join(',')};
 for(const sd of[8,21]){const x=g(fs.readFileSync(NEW,'utf8'),sd),y=g(fs.readFileSync(OLD,'utf8'),sd);ok(x===y,'no KNEEL tapped: the same game as before, seed '+sd+' ('+x+' / '+y+')')}}
console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)
