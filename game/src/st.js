/* ----- v3.74 START FROM A SITUATION (developer tool; logic only: no drawing, no page, no storage).
   A situation = {q:1-4|5 (5 = OT), t: seconds left in the quarter, me, op, ball:'me'|'op', at: the ball spot in yards from MY goal line (my 25 = 25, their 25 = 75),
   down:1-4, togo:1-20|'G' (goal), to:{me:0-3,op:0-3}, ot: true = tied at the end of the 4th, so the game goes to overtime}.
   sitNorm clamps it; sitApply writes every field the late-game code reads onto a freshly started game G (clock, half, quarter scores, possession, spot, down, first-down line, timeouts);
   sitStartSpot says how the game resumes. The screen (xh.js) and the start (p2.js startGame) call these. ----- */
let SIT_GO=null;   /* set by the form (or __pp.startSit) right before startGame; startGame takes it and clears it */
const SIT_PRESETS=[
 ['2MIN','TWO-MINUTE DRILL',{q:4,t:120,me:17,op:20,ball:'me',at:25,down:1,togo:10,to:{me:3,op:3}}],
 ['LASTFG','LAST PLAY FG',{q:4,t:5,me:20,op:22,ball:'me',at:75,down:4,togo:5,to:{me:0,op:0}}],
 ['GOAL','GOAL LINE',{q:2,t:30,me:7,op:7,ball:'me',at:98,down:3,togo:'G',to:{me:1,op:1}}],
 ['HOLD','HOLD THE LEAD',{q:4,t:60,me:24,op:20,ball:'op',at:70,down:1,togo:10,to:{me:2,op:3}}],
 ['OT','OVERTIME',{q:4,t:0,me:21,op:21,ball:'me',at:25,down:1,togo:10,to:{me:0,op:0},ot:true}]];
const sitCl=(v,a,b,d)=>{v=Math.round(+v);return isFinite(v)?Math.max(a,Math.min(b,v)):d};
function sitNorm(o,qLen){o=o||{};const ql=Math.max(5,qLen|0||90),q=sitCl(o.q,1,5,4),ot=!!o.ot,at=sitCl(o.at,1,99,25),goal=o.togo==='G'||o.togo==='GOAL';
 const to=o.to||{};
 return{q,t:ot?0:sitCl(o.t,q===5?0:5,q===5?60:ql,Math.min(120,ql)),me:sitCl(o.me,0,99,0),op:sitCl(o.op,0,99,0),ball:o.ball==='op'?'op':'me',at,down:sitCl(o.down,1,4,1),
  togo:goal?'G':Math.min(sitCl(o.togo,1,20,10),100-at),to:{me:sitCl(to.me,0,3,3),op:sitCl(to.op,0,3,3)},ot}}
/* the game clock (seconds left in the game) for quarter q with t left; OT has its own 60 s */
const sitClock=(f,ql)=>f.q===5?f.t:(4-f.q)*ql+f.t;
function sitApply(G,f){const ql=G.qLen;
 G.clock=sitClock(f,ql);G.ot=f.q===5;G.half=f.q>=3;
 G.me=f.me;G.op=f.op;G.qs={me:[0,0,0,0,0],op:[0,0,0,0,0]};G.qs.me[0]=f.me;G.qs.op[0]=f.op;   /* all the points in the 1st quarter, so the box score adds up */
 G.to={me:f.to.me,op:f.to.op};G.ro=0;G.roP=0;G.bd=0;G.rev=null;G.toAsked=null;G.sit=1;
 if(f.ball==='me'){G.los=f.at;G.down=f.down;G.fd=f.togo==='G'?100:Math.min(100,f.at+f.togo);G.poss='me'}else{G.poss='opp'}   /* v4.57 (inv.js R6): 'opp', the value the rest of the game uses (was 'op') */
 return G}
/* how the game goes on: {k:'me'} a snap of mine, {k:'op',start} their drive from their own yard line, {k:'ot'} time is up and tied: overtime */
function sitStartSpot(f){if(f.ot)return{k:'ot'};return f.ball==='me'?{k:'me'}:{k:'op',start:100-f.at}}
/* the spot as the form shows it: "MY 25" / "THEIR 35" / "50" */
const sitSpot=at=>at===50?'50':at<50?'MY '+at:'THEIR '+(100-at);
const sitClk=t=>Math.floor(t/60)+':'+String(t%60).padStart(2,'0');
