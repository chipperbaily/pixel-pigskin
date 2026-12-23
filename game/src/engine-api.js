/* ----- the engine's API (headless). The screen events go to the caller: HALF gives a cont() to go on, FINAL ends the game, ASK_DEFENSE is answered NO.
   PPENGINE.newGame(opts) makes a franchise and an exhibition game; PPENGINE.step(dt) moves it on; PPENGINE.INP is the input object; PPENGINE.G() / S() read the state.
   selfTest(seed) plays a whole game with a simple bot (the tests' bot: 40% runs, the most open receiver after 1.2 s) and returns the final score. ----- */
const HL0={half:null,over:false};
engOn('HALF',d=>{HL0.half=d.cont});engOn('FINAL',()=>{HL0.over=true});engOn('ASK_DEFENSE',d=>{toAnswer(false,d.start)});engOn('PLAY_RESULT',()=>false);
function engNew(o){o=o||{};HL0.half=null;HL0.over=false;newFranchise(o.name||'ENGINE',o.ci|0);S.dcall='KEEP';
 EXH={o:o.opp||{name:'OPPONENT',id:9,off:5,def:5,ci:1,col:null},home:true,psty:null,eng:o.eng||null};if(o.dfo){dfoStart(true);return G}startGame();return G}
function engBot(rn){const g=G;if(!g)return;
 if(g.mode==='half'&&HL0.half){const c=HL0.half;HL0.half=null;c();return}
 if(g.mode==='dcall'){dcSelect('auto');dcGo();return}
 if(g.dfo)return;
 if(g.mode==='kickoff')INP.call('deep');else if(g.mode==='patchoice')INP.call(rn()<.5?'two':'xp');
 else if(g.mode==='kickaim'){const a=g.ka;const pw=Math.min(1,a.dist/a.maxR*1.04);const ao=-a.wind*a.dist*.014;INP.kick(-ao*10,140*pw)}
 else if(g.mode==='presnap'){if(g.down===4){INP.call(g.los>=55?'fg':'punt')}else INP.snap(rn()<.4?'run':'pass')}
 else if(g.mode==='live'&&g.play&&g.play.phase==='back'&&g.play.type==='pass'&&g.play.t>1.2){let best=null,bd=-1;for(const r of g.recs){let dd=99;for(const d of g.defs)dd=Math.min(dd,Math.hypot(d.x-r.x,d.y-r.y));const sc=dd+(r.x-g.los)*.08;if(sc>bd){bd=sc;best=r}}INP.throw(best)}}
/* Dec 12 (bulletin #27): the bots' hooks, exported officially (the same list the Bots' engload.js patched in), so a rename in the game shows up here, in one place.
   setDef / setLook force the computer's next defense call and its look (an id, or null for its own pick); setHash: hash starts on/off; setEXH: the next exhibition's opponent;
   toAnswer(yes, start): the answer to THEIR BALL (late-game timeouts on their drive); the API answers NO by itself unless you replace on('ASK_DEFENSE'). */
const ENG_HOOKS={pbList,applyCall,closeCalls,throwAt,predictRec,airSpd,juke,NFLC,routePath,DEFD,kickDeep,doKick,startKickAim,goForTwo,kickFire,snap,formation,defCtx,alignDef,assignDef,
 engOn,newFranchise,gameStep,startGame,toAnswer,ctrl,window,
 setCtrl:c=>Object.assign(ctrl,c),setDef:id=>{DEFFORCE=id||null},setLook:id=>{LOOKFORCE=id||null},setHash:v=>{HASHSTART=!!v},setEXH:v=>{EXH=v}};
root.PPENGINE={version:APP_VERSION,newGame:engNew,step:gameStep,INP,G:()=>G,S:()=>S,on:engOn,bot:engBot,hooks:ENG_HOOKS,state:engState,load:engLoad,   /* v5.36: the between-plays state export / import (eng.js) */

 selfTest(seed,dfo){if(seed!=null){let s=(seed>>>0)%2147483647||1;Math.random=()=>(s=(s*48271)%2147483647)/2147483647}
  engNew({dfo:!!dfo});let n=0;while(G&&G.mode!=='over'&&n++<300000){engBot(Math.random);gameStep(.033)}
  return{over:!!G&&G.mode==='over',me:G&&G.me,op:G&&G.op,steps:n}}};
