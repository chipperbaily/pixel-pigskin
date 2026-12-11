/* v1.95: opponent field position and the clock in simOpp (JSDOM, deterministic: reads the odds simOpp returns in .p). usage: node fpclk.js */
const make=require('./glenv.js');let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
const e=make({index:process.env.INDEX});const pp=e.pp;pp.lgNew(pp.lgMake('FC','NFL'),1);pp.startGame();
const G=pp.G(),S=pp.S();const near=(a,b,t)=>Math.abs(a-b)<=t;
const odds=(st,o)=>{o=o||{};S.diff=5;S.r.def=5;G.opp.off=5;G.home=null;G.me=7;G.op=7;G.ot=!!o.ot;G.half=o.half!==false;G.clock=o.clock==null?G.qLen*3:o.clock;return pp.simOpp(st,null).p};
const base=odds(25);
ok(near(base[0],.354,.005),'start 25: normal touchdown odds (v2.65: level 5 is shifted by EVEN = -1, was .32) '+base[0].toFixed(3));
const p55=odds(55),p5=odds(5),p45=odds(45);
ok(near(p55[0]-base[0],30*.0100,1e-6),'a start at their 55 adds .0100 per yard to the touchdown odds ('+(p55[0]-base[0]).toFixed(3)+')');
ok(near(p55[1]-base[1],30*.0033,1e-6),'and .0033 per yard to the field goal odds ('+(p55[1]-base[1]).toFixed(3)+')');
ok(near(base[0]-p5[0],20*.0075,1e-6)&&near(base[1]-p5[1],20*.0025,1e-6),'a start behind their own 25 is unchanged (.0075 and .0025 per yard)');
ok(p45[0]>base[0]&&p55[0]>p45[0],'the better the field position, the higher the touchdown odds');
const full=odds(25,{clock:G.qLen*3});
for(const [t,max] of [[30,1],[18,1],[12,.2],[9,.07],[6,.02],[3,.002],[0,0]]){const p=odds(25,{half:true,clock:t});
 ok(t>=18?(p[0]===full[0]&&p[1]===full[1]):(p[0]<=full[0]*max+1e-12&&p[1]<=full[1]*max+1e-12),'2nd half, '+t+' s left: touchdown odds '+(p[0]*100).toFixed(2)+'%, field goal odds '+(p[1]*100).toFixed(2)+'%'+(t<18?' (at most '+max*100+'% of normal)':' (normal)'))}
const o0=odds(25,{half:true,clock:0});ok(o0[0]===0&&o0[1]===0,'no time left: no touchdown and no field goal');
const f6=odds(25,{half:false,clock:G.qLen*2+6});ok(f6[0]<=full[0]*.02,'first half, 6 s before the half: odds are very low too ('+(f6[0]*100).toFixed(2)+'%)');
const ot=odds(25,{ot:true,half:true,clock:6});ok(ot[0]===full[0]&&ot[1]===full[1],'overtime is not limited by its clock');
const hi=odds(95,{half:true,clock:5});ok(hi[0]<.02,'even on a goal-line start, 5 s left is very low ('+(hi[0]*100).toFixed(2)+'%)');
ok(odds(25,{half:true,clock:6})[2]===full[2],'the turnover odds do not change');
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0);
