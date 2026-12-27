/* v5.41 (#331) THE PLAY CONNECTION, step 1. Logic only. The game talks to the engine that plays the snap through a PLAY SETUP (peSetup, at the snap; draws no number)
   and a PLAY RESULT (CLASSIC's: classicResult, p3.js; the bookkeeping: applyPlay). Field lists: the engine guide. Only CLASSIC is in the game; tests/pe-same.js adds DUMMY.
   DEFENSE ONLY (and the TRAINING ROOM's FLIP SIDES), the fake field goal and online always use CLASSIC (peNow); kicks and kneel never come here. */
const PE={list:{},cur:'classic',setup:null};
const PE_SLOT=['QB','RB','WR1','WR2','WR3','TE','K'];   /* = GL_SLOT (gl.js, page only) */
function peAdd(e){PE.list[e.id]=e}
const peNow=()=>{const e=PE.list[G&&G.eng==='new'&&penOn()?'new':PE.cur];return e&&!(G&&(G.dfo||G.trn&&!penOn()||G.online||G.fake||OL.on))?e:PE.list.classic};
function peStep(dt){peNow().step(dt)}
function peAct(a,b,c,d){const f=peNow().act[a];return f?f(b,c,d):undefined}
function peSnap(type){let s=null;try{s=peSetup(type)}catch(e){quiet('pe:peSnap',e)}PE.setup=s;const e=peNow();if(e.start)e.start(s)}
function pePlayEnd(r){if(!G||G.mode!=='live'||!r)return;engEmit('WHISTLE',{kind:r.kind});if(G.trn)return trnEnd(r.kind,r.x);applyPlay(r)}   /* v5.91: the TRAINING ROOM: the play just ends (trn.js), as in p3.js endPlay */
/* an engine that does not tick the clock live: updateLive's rule in one go (stops at the quarter line) */
function peClock(s){if(!(s>0)||G.pat||G.hold||G.dfo)return;const fl=G.ot?0:G.qLen*(Math.ceil(G.clock/G.qLen-1e-9)-1);let nc=G.clock-s;if(fl>0&&nc<=fl){nc=fl;G.hold=true}G.clock=Math.max(0,nc)}
/* v5.43 (#344): the CHECK hot route: i = the phone's receiver (G.recs: WR1 WR2 WR3 RB TE), slot, and the route it became (ors.js orsHotConvert) */
function peHot(){if(!G.ckHot||!G.recs)return null;const i=G.recs.findIndex(r=>r.hot);if(i<0)return null;const r=G.recs[i];return{i,slot:PE_SLOT[plSlot(r)],type:i===3?'flat':r.sitHot?'hitch':'slant'}}
let PE_CALL=null;   /* v5.60 (#400): set only while penNextSetup builds the next play's setup from the suggested call (penew.js) */
const pePlain=v=>v==null?null:JSON.parse(JSON.stringify(v));
/* v5.81 (#492, Gameplay): the level a STADIUM play is played at is the game's own DIFF(), as in PIXEL: the first league game (G.ez, tu.js ezDrop) plays one level lower, or two at 5 and below.
   A game without G.ez (every exhibition, every other league game) sends S.diff exactly as before. HELP FOR A WEAK TEAM (upShift) needs nothing here: in PIXEL it moves only the
   opponent's drives (simOpp and lg-drive's tilt), and on STADIUM their drives are those same simulators, so it already applies. */
const peLevel=()=>{try{return DIFF()}catch(e){return(S&&S.diff)|0}};
function peSetup(type){
 const l=G.los,o=G.opp||{},q=G.qLen||1,cp=PE_CALL||(G.mode==='presnap'?callPlay():typeof REC_CP!=='undefined'?REC_CP:null)||G.cpt||null,rn=G.rn||null,sp=e=>e?{x:Math.round((e.x-l)*10)/10,y:Math.round(e.y*10)/10}:null;
 const them={name:o.name,id:o.id,off:o.off,def:o.def,ci:o.ci};if(o.ro)them.ro=pePlain(o.ro);
 const rs=typeof G.rs==='number'?G.rs:0;let h=Math.imul(rs^0x2545f491,0x9e3779b1);h^=h>>>15;
 return{v:1,engine:peNow().id,type,
  teams:{me:pePlain(RRT()),them,roster:pePlain(RO()),names:pePlain(S&&S.names)},
  call:{name:cp?cp.name:null,trick:cp&&cp.trick||null,run:type==='run',kind:PE_CALL?(cp.run&&cp.run.k)||null:rn?rn.k||null:null,pa:PE_CALL?!!cp.pa:!!(G.play&&G.play.pa),draw:PE_CALL?!!(cp.run&&cp.run.k==='draw'):!!(G.play&&G.play.dr),flip:!!G.flip,motion:G.mot?G.mot.i:null,check:G.ckRun?'run':G.ckHot?'hot':G.ckFlip?'flip':null,swap:(G.ckSw|0)>=0,hot:peHot(),   /* v5.43: G.ckAlt is SWAP's list cache and G.ckOpen is never set, so neither is a check; a SWAP is simply the new call */
   spots:{qb:sp(G.qb),ol:(G.ol||[]).map(sp),recs:(G.recs||[]).map((r,i)=>Object.assign(sp(r),{slot:PE_SLOT[plSlot(r)],route:r.route||null}))}},
  def:{id:G.def?G.def.id:null,name:G.def?G.def.name:null,look:G.look?G.look.id:null,slant:G.slant0|0},
  spot:{los:l,down:G.down,togo:G.fd-l,fd:G.fd,pat:!!G.pat,hash:HASH_Y?clamp((+G.bd||0)/HASH_Y,-1,1):0},
  moment:{clock:G.clock,toQ:G.ot?G.clock:G.clock-q*(Math.ceil(G.clock/q-1e-9)-1),me:G.me,op:G.op,home:G.home,level:G&&G.ez?peLevel():(S&&S.diff)|0,ot:!!G.ot,half:!!G.half,seed:h>>>0}}}
/* CLASSIC: what gameStep's live branch and the INP actions called before */
peAdd({id:'classic',
 step:dt=>{if(G.dfo){const d2=dt*gameSpeed();dfoBefore(d2);updateLive(d2);if(G&&G.dfo)dfoAfter(d2)}else{updateLive(dt*gameSpeed());if(OL.on)lkTick(dt)}},
 act:{throw:(a,b)=>typeof a==='number'?throwAt(a,b):throwTo(a),juke:()=>juke(),bullet:()=>toggleBullet(),keep:()=>optTap(),qbMove:(mx,my,aim)=>qsMove(mx,my,aim),qbJuke:(dx,dy)=>qsJuke(dx,dy)}});
