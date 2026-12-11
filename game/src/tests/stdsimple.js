/* v2.23 (re-aimed at the previous build in v2.24): Simple leagues (NFL 32, college 60) play the same in this build as in v2.22 on the same start. jsdom twice, Math.random seeded identically; compare S (minus id and sv) after 2 seasons of SIM GAME + the offseason, and the saved slot. usage: node stdsimple.js [old index] */
const make=require('./glenv.js');
const OLD=process.argv[2]||'/home/claude/pp/index.pre_v229.html';
if(!require('fs').existsSync(OLD)){console.log('SKIPPED stdsimple: every check compares against the old baseline build '+OLD+', which is not in this workspace. Pass one as argv[2] to run it. (cleanup v2.71)');process.exit(0)}
/* v2.65: LEVEL 5 = EVEN changes the opponent's scoring on purpose (const EVEN=-1); the proof that nothing else changed runs the new build with EVEN = 0 */
const fsx=require('fs'),NEU='/home/claude/pp/index.even0.html';fsx.writeFileSync(NEU,fsx.readFileSync('/home/claude/pp/index.html','utf8').replace('const EVEN=-1;','const EVEN=0;'));
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const J=x=>JSON.stringify(x,(k,v)=>k==='col'?undefined:v); /* v2.52: team colors (the `col` key) are left out of the compare: lgCol now picks pairs that pass 3:1 and delta E 25, so generated colors differ from v2.29 for the hues that failed; everything else must stay identical */
const seeded=(w,seed)=>{let a=seed>>>0;w.Math.random=()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}};
const run=(index,fmt,seed)=>{const e=make({index});const {w,pp}=e;seeded(w,seed);pp.lgNew(pp.lgMake('SAME'+fmt,fmt),5);const out=[];
 for(let s=0;s<2;s++){let g=0;while(!pp.S().over&&g++<60)pp.lgSimMine();out.push(J(pp.S().lg));const d=w.document;d.getElementById('bPostGo').click();d.getElementById('bNext').click()}
 const S=JSON.parse(J(pp.S()));const id=S.id;delete S.id;delete S.sv;S.lg&&0;const slot=JSON.parse(J(pp.loadSlot(id)));delete slot.id;delete slot.sv;for(const o of[S,slot])if(o.stx){delete o.stx.drv;if(!Object.keys(o.stx).length)delete o.stx} /* v2.41: the new OPPONENT DRIVES mark (stx.drv) is the one new field */
 return{S:J(S),slot:J(slot),out,errs:e.errs.length}};
for(const[fmt,seed]of[['NFL',12345],['COL',777],['NFL',99]]){
 const a=run(OLD,fmt,seed),b=run(NEU,fmt,seed);
 ok(a.S.length>1000&&a.errs===0&&b.errs===0,fmt+' '+seed+': both builds ran 2 seasons without errors ('+a.S.length+' bytes)');
 ok(a.out.join('|')===b.out.join('|'),fmt+' '+seed+': the league after each season is identical to the previous build');
 ok(a.S===b.S,fmt+' '+seed+': the whole game state (S) after 2 seasons + offseason is identical to the previous build');
 ok(a.slot===b.slot,fmt+' '+seed+': the saved slot is identical (id and sv left out)')}

/* v2.24: the opponent's difficulty shift (upSh) and a whole simulated drive (simOpp, seeded) at several rating sets: identical in the previous build and this one */
const sets=[{r:{rb:4,ol:4,def:4},ro:null},{r:{rb:6,ol:5,def:7},ro:null},{r:{rb:10,ol:10,def:10},ro:{qb:{arm:10,acc:10},wr:[{spd:10,cat:10},{spd:10,cat:10},{spd:10,cat:10}]}},{r:{rb:5,ol:8,def:4},ro:{qb:{arm:6,acc:4},wr:[{spd:7,cat:4},{spd:5,cat:9},{spd:4,cat:6}]}},{r:{rb:3,ol:3,def:3},ro:{qb:{arm:2,acc:3},wr:[{spd:3,cat:3},{spd:3,cat:3},{spd:3,cat:3}]}}];
const drive=(index,fmt,set,seed)=>{const e=make({index});const {w,pp}=e;seeded(w,seed);pp.lgNew(pp.lgMake('SH'+fmt,fmt),5);const S=pp.S();Object.assign(S.r,set.r);if(set.ro)S.ro=JSON.parse(J(set.ro));else delete S.ro;
 pp.startGame();seeded(w,seed);const G=pp.G();G.clock=G.qLen*1.1;const out=[];for(const start of[25,50,80]){out.push(pp.upSpent(),pp.upSh(),J(pp.simOpp(start,null)))}return J(out)};
for(const fmt of['NFL','COL'])sets.forEach((set,i)=>{const a=drive(OLD,fmt,set,31+i),b=drive(NEU,fmt,set,31+i);ok(a===b&&a.length>50,fmt+' rating set '+(i+1)+': upSpent, upSh and three simulated drives are identical to the previous build')});

/* v2.25: a STANDARD league with RELIEF OFF plays exactly as v2.24: sample league rs 918273, every team as "me": teamPower, upSh, three seeded drives; then two seasons of SIM GAME and the saved slot (only the new field stx left out) */
const RSS=918273;
/* v2.55: the QB floor (3.0 in ARM and ACCURACY) is part of league creation now: the reference leagues get it too */
const floorQb=L=>{const S=L._std||L;for(const t of S.teams)for(const p of t.ro)if(p.ps==='QB'){for(const k of['arm','acc'])if(p.rt[k]<3)p.rt[k]=3;if(p.pt<3)p.pt=3}return L};

const stdRun=(index,me,off)=>{const e=make({index});const {w,pp}=e;const o=w.Math.random;w.Math.random=()=>RSS/4294967296;const d=pp.stdDraft('PROOF 8');floorQb(d);pp.stdNew(d,me);w.Math.random=o;
 if(off&&pp.stdSetRelief)pp.stdSetRelief(false);seeded(w,500+me);const S0=pp.S();const out=[pp.teamPower(),pp.upSh()];
 pp.startGame();seeded(w,500+me);const G=pp.G();G.clock=G.qLen*1.1;for(const st of[25,50,80])out.push(J(pp.simOpp(st,null)));
 return{out:J(out),e}};
let sameAll=true,cnt=0;for(let me=0;me<8;me++){const a=stdRun(OLD,me,true),b=stdRun(NEU,me,true);cnt++;if(a.out!==b.out){sameAll=false;console.log('DIFF me '+me+'\n'+a.out.slice(0,200)+'\n'+b.out.slice(0,200))}}
ok(sameAll&&cnt===8,'Standard, RELIEF OFF: teamPower, upSh and three seeded drives are identical to v2.24 at all 8 teams as "me"');
for(const[me,seed]of[[0,41],[3,42],[6,43]]){const go=(index,off)=>{const e=make({index});const {w,pp}=e;const o=w.Math.random;w.Math.random=()=>RSS/4294967296;const d=pp.stdDraft('PROOF 8');floorQb(d);pp.stdNew(d,me);w.Math.random=o;if(off&&pp.stdSetRelief)pp.stdSetRelief(false);seeded(w,seed);const out=[];
  for(let k=0;k<2;k++){let g=0;while(!pp.S().over&&g++<60)pp.lgSimMine();out.push(J(pp.S().std));const dd=w.document;dd.getElementById('bPostGo').click();dd.getElementById('bNext').click()}
  const S=JSON.parse(J(pp.S()));const id=S.id;delete S.id;delete S.sv;delete S.stx;delete S.pv;delete S.yp;const slot=JSON.parse(J(pp.loadSlot(id)));delete slot.id;delete slot.sv;delete slot.stx;delete slot.pv;delete slot.yp;return{out,S:J(S),slot:J(slot),errs:e.errs.length}};
 const a=go(OLD,true),b=go(NEU,true);
 ok(a.errs===0&&b.errs===0&&a.S.length>1000,'Standard me '+me+': both builds ran 2 seasons without errors ('+a.S.length+' bytes)');
 ok(a.out.join('|')===b.out.join('|'),'Standard me '+me+', RELIEF OFF: the league after each season is identical to v2.24');
 ok(a.S===b.S&&a.slot===b.slot,'Standard me '+me+', RELIEF OFF: the whole state S and the saved slot are identical to v2.24 (stx, id and sv left out)')}
/* an old v2.24 Standard save (no field) opened in this build: loads OFF and plays like v2.24 */
{const a=make({index:OLD});const o=a.w.Math.random;a.w.Math.random=()=>RSS/4294967296;const d=a.pp.stdDraft('PROOF 8');a.pp.stdNew(d,2);a.w.Math.random=o;a.pp.saveNow();const id=a.pp.S().id;
 let raw=a.w.localStorage.getItem('pixelPigskin.s.'+id);try{const x=JSON.parse(raw);delete x.stx;raw=JSON.stringify(x)}catch(e){} /* v2.29: the baseline is v2.28, which writes stx; the old save is made by dropping it */
 const b=make();b.pp.lgNew(b.pp.lgMake('TMP','NFL'),1);b.w.localStorage.setItem('pixelPigskin.s.'+id,raw);const ld=b.pp.loadSlot(id);ok(ld&&ld.std&&ld.stx===undefined,'a v2.24 Standard save loads in this build with no stx field');
 const cur=b.pp.S();for(const k of Object.keys(cur))delete cur[k];Object.assign(cur,ld);b.pp.stdAttach(cur);ok(b.pp.stdRelief()===false&&b.pp.upSh()>=0,'it is OFF (RELIEF = '+b.pp.stdRelief()+')')}
const nw=make();const sp=nw.pp;sp.lgNew(sp.lgMake('TP','NFL'),3);sp.S().r.def=7;sp.S().r.ol=6;ok(sp.teamPower()===sp.upSpent()&&sp.teamPower()===12+7,'a Simple league: teamPower() is upSpent() exactly ('+sp.teamPower()+')');
console.log((fails?'FAIL':'PASS')+' stdsimple: '+(n-fails)+'/'+n);process.exit(fails?1:0)
