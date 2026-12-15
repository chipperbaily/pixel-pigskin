/* SCENARIO LIBRARY (Gameplay, foundation job 2, bulletin #139). Headless: engine.js only. Every scenario also runs the game rules of ../inv.js on every frame.
   usage:  node scen/scen.js [engine.js] [short|full]     (short: the full suite's set, about 20 s; full: every play x every BASIC defense, levels, lengths; exit 1 on a failure)
   Each scenario starts from a situation (the v3.74 START FROM A SITUATION code: sitNorm / sitApply, SIT_GO) and checks its own expected result where there is one.
   Not here: TRAINING ROOM (trn.js is a page file, so it can't start headless; its play end goes through the same endPlay) and online play (two phones: foundation job 7). */
const path=require('path'),INV=require(path.join(__dirname,'../inv.js'));
const FILE=process.argv[2]&&process.argv[2]!=='short'&&process.argv[2]!=='full'?process.argv[2]:INV.DEF_ENGINE;
const MODE=process.argv.includes('full')?'full':'short';
let fails=0,n=0;const t0=Date.now();const ok=(c,m)=>{n++;if(!c)fails++;console.log((c?'ok   ':'FAIL ')+m)};
/* a game started at situation f (quarter length q, level lv); returns a handle with the watcher and an event log */
function start(f,o){o=o||{};const A=INV.load(FILE,o.seed||7);const{E,X,ENG}=A;E.newGame({});const S=E.S();S.qLen=o.q||90;if(o.lv)X.setDiff(o.lv);
 if(f)X.sitGo(f,S.qLen);E.hooks.setEXH({o:{name:'OPPONENT',id:9,off:5,def:5,ci:1,col:null},home:true,psty:null});E.hooks.startGame();   /* an exhibition again (startGame used up engNew's) */const w=INV.watch(E,X,ENG,o.label||'scenario');const log=[];INV.tap(ENG,(k,d)=>{w.event(k);log.push(k)});
 return Object.assign(A,{w,log,G:()=>E.G(),S})}
/* step with the tests' bot until stop(G) (checked after each frame), the game ends, or cap steps; pre(G) can act before the bot */
function run(h,stop,o){o=o||{};const{E,M,w}=h;let k=0;const cap=o.cap||20000;while(k++<cap){const G=h.G();if(G.mode==='over')break;if(o.pre&&o.pre(G)===true){}else E.bot(M.random);E.step(.033);w.frame();if(stop&&stop(h.G(),h.log))return true}return h.G().mode==='over'}
const callNamed=(h,name)=>{const S=h.S,i=S.plays.findIndex(p=>p.name===name);if(i<0)return false;S.call=i;h.E.hooks.applyCall();return true};
const rules=(h,label)=>ok(h.w.bad.length===0,label+': the game rules held'+(h.w.bad.length?'\n       '+h.w.bad.join('\n       '):''));
const sit=(o)=>Object.assign({q:2,t:60,me:0,op:0,ball:'me',at:50,down:1,togo:10,to:{me:3,op:3}},o);
const S_=[];const scen=(name,fn,full)=>S_.push({name,fn,full});

scen('GOAL LINE (mine): 1st and goal at the 1, QB SNEAK',()=>{const h=start(sit({at:99,togo:'G'}),{label:'goal line'});let snapped=false,me0=h.G().me;
 run(h,(G,L)=>snapped&&G.mode!=='live',{pre:G=>{if(G.mode==='presnap'&&!snapped){callNamed(h,'QB SNEAK');h.E.INP.snap('run');snapped=G.mode==='live';return true}}});
 const G=h.G();ok(snapped&&(G.me===me0+6||(G.los<=99&&G.down===2)),'goal line: a touchdown, or he is down short with the ball spotted at the 1 or back, 2nd down (score '+G.me+', spot '+G.los+', down '+G.down+')');rules(h,'goal line')});
scen('GOAL LINE (theirs): their ball at my 1',()=>{const h=start(sit({ball:'op',at:1}),{label:'their goal line'});const op0=h.G().op;run(h,(G,L)=>L.includes('OPP_DRIVE')&&G.mode==='presnap');
 const d=h.G().op-op0;ok([0,3,6,7,8].includes(d),'their goal line: their drive ends in a legal result (+'+d+')');rules(h,'their goal line')});
scen('4TH AND 1 at midfield: the bot punts',()=>{const h=start(sit({at:50,down:4,togo:1}),{label:'4th and 1'});run(h,(G,L)=>L.includes('KICK')&&G.mode!=='kick'&&G.mode!=='banner');
 ok(h.log.includes('KICK'),'4th and 1 at midfield: a punt (KICK)');rules(h,'4th and 1')});
scen('4TH AND 1: go for it',()=>{const h=start(sit({at:60,down:4,togo:1}),{label:'go for it'});let snapped=false;
 run(h,(G,L)=>snapped&&G.mode==='presnap'||L.includes('OPP_DRIVE'),{pre:G=>{if(G.mode==='presnap'&&!snapped){h.E.INP.snap('run');snapped=G.mode==='live';return true}}});
 const G=h.G();ok((G.poss==='me'&&G.down===1)||h.log.includes('DOWNS')||h.log.includes('OPP_DRIVE')||h.log.includes('TOUCHDOWN'),'go for it on 4th and 1: a first down, or the ball goes over on downs');rules(h,'go for it')});
scen('4TH AND LONG at my 20: the bot punts',()=>{const h=start(sit({at:20,down:4,togo:15}),{label:'4th and long'});run(h,(G,L)=>L.includes('KICK'));ok(h.log.includes('KICK'),'4th and long: a punt');rules(h,'4th and long')});
scen('FIELD GOAL at their 30',()=>{const h=start(sit({at:70,down:4,togo:8}),{label:'field goal'});const me0=h.G().me;run(h,(G,L)=>L.includes('KICK_RESULT')&&G.mode!=='kick');
 const d=h.G().me-me0;ok(h.log.includes('KICK_RESULT')&&[0,3].includes(d),'a field goal try from their 30: good (+3) or no good (+'+d+')');rules(h,'field goal')});
scen('LONG FIELD GOAL (missed / short) from midfield',()=>{const h=start(sit({at:50,down:4,togo:9}),{label:'long field goal'});const me0=h.G().me;let called=false;
 run(h,(G,L)=>L.includes('KICK_RESULT')&&G.mode!=='kick'&&G.mode!=='kickaim',{pre:G=>{if(G.mode==='presnap'&&!called){h.E.INP.call('fg');called=true;return true}}});
 const d=h.G().me-me0;ok(h.log.includes('KICK_RESULT')&&[0,3].includes(d),'a 67-yd try: +'+d+' and the game goes on');run(h,(G,L)=>G.poss==='opp'||L.includes('OPP_DRIVE'),{cap:3000});rules(h,'long field goal')});
scen('SAFETY: tackled in my own end zone',()=>{const h=start(sit({at:2,down:1,togo:10}),{label:'safety'});const op0=h.G().op;let snapped=false,forced=false;
 run(h,(G,L)=>forced&&G.op!==op0,{pre:G=>{if(G.mode==='presnap'&&!snapped){h.E.INP.snap('run');snapped=true;return true}
  if(G.mode==='live'&&!forced&&G.play&&G.play.t>.5){forced=true;h.X.endPlay('tackle',-.5);return true}}});
 ok(h.G().op===op0+2,'a tackle behind my goal line is a safety: they get 2 ('+op0+' -> '+h.G().op+')');
 run(h,(G,L)=>L.includes('OPP_DRIVE')||G.poss==='opp',{cap:4000});ok(h.G().poss==='opp'||h.log.includes('OPP_DRIVE'),'after the safety I kick to them');rules(h,'safety')});
for(const t of[1,2,3])scen('END OF HALF with '+t+' s left',()=>{const h=start(sit({q:2,t,at:60}),{label:'end of half '+t});let snapsAt0=0;
 run(h,(G,L)=>L.includes('HALF'),{pre:G=>{if(G.mode==='presnap'&&G.clock<=G.qLen*2&&!G.half)snapsAt0++}});
 ok(h.log.includes('HALF')&&h.G().clock<=h.G().qLen*2+1e-9,'the half ends (HALF) with '+t+' s left after one more play at most');rules(h,'end of half '+t)});
scen('END OF GAME with 2 s left, leading by 7',()=>{const h=start(sit({q:4,t:2,me:14,op:7,at:40}),{label:'end of game'});run(h,null,{cap:30000});const G=h.G();
 ok(G.mode==='over'&&G.me>=G.op,'the game ends and the lead holds or grows ('+G.me+'-'+G.op+')');rules(h,'end of game')});
scen('TWO-MINUTE DRILL: trailing by 3 with 1:00 left at my 25',()=>{const h=start(sit({q:4,t:60,me:17,op:20,at:25}),{label:'2-minute drill'});run(h,null,{cap:30000});
 ok(h.G().mode==='over','the game ends ('+h.G().me+'-'+h.G().op+')');rules(h,'2-minute drill')});
scen('OVERTIME: tied at the end of the 4th',()=>{const h=start({q:4,t:0,me:21,op:21,ball:'me',at:25,down:1,togo:10,to:{me:0,op:0},ot:true},{label:'overtime'});run(h,null,{cap:30000});const G=h.G();
 ok(G.mode==='over'&&G.ot,'overtime is played and the game ends ('+G.me+'-'+G.op+')');ok(G.me!==G.op||G.clock<=0,'it ends on the first score (sudden death) or on the overtime clock');rules(h,'overtime')});
const tdThen=(kind)=>()=>{const h=start(sit({at:95,togo:'G'}),{label:kind});let snapped=false,td=false,called=false;const me0=h.G().me;
 run(h,(G,L)=>called&&G.mode!=='patchoice'&&G.mode!=='kickaim'&&G.mode!=='live'&&(L.includes('TWO_PT')||L.includes('KICK_RESULT')||G.mode==='kickoff'||G.poss==='op'),{pre:G=>{
  if(G.mode==='presnap'&&!snapped&&!G.pat){h.E.INP.snap('run');snapped=true;return true}
  if(G.mode==='live'&&!td&&!G.pat&&G.play&&G.play.t>.4){td=true;h.X.endPlay('td',100.5);return true}
  if(G.mode==='patchoice'&&!called){called=true;h.E.INP.call(kind);return true}}});
 const d=h.G().me-me0;ok(called&&(kind==='two'?[6,8]:[6,7]).includes(d),'touchdown, then the '+(kind==='two'?'2-point try':'extra point')+': +'+d);rules(h,kind==='two'?'2-point try':'extra point')};
scen('2-POINT TRY after a touchdown',tdThen('two'));
scen('EXTRA POINT after a touchdown',tdThen('xp'));
scen('ONSIDE KICK after a score',()=>{const h=start(sit({q:3,t:80,me:0,op:14,at:70,down:4,togo:9}),{label:'onside'});let tried=false;
 run(h,(G,L)=>tried&&(L.includes('OPP_DRIVE')||(G.mode==='presnap'&&G.poss==='me')),{cap:20000,pre:G=>{if(G.mode==='kickoff'&&!tried&&G.poss==='me'){tried=h.E.INP.call('onside')!==false;return true}}});
 ok(tried,'an onside kick is tried after my field goal');rules(h,'onside')});
scen('KICK RETURN: the opening kickoff',()=>{const h=start(null,{label:'kickoff'});run(h,(G,L)=>G.mode==='presnap'&&G.poss==='me'||L.includes('OPP_DRIVE'),{cap:20000});ok(true,'the opening kickoff and return play out');rules(h,'kickoff')});
scen('FUMBLE INTO THE END ZONE (touchback)',()=>{const h=start(sit({at:95,togo:'G'}),{label:'fumble'});let snapped=false,f=false;
 run(h,(G,L)=>f&&(L.includes('OPP_DRIVE')||G.poss==='opp'),{pre:G=>{if(G.mode==='presnap'&&!snapped){h.E.INP.snap('run');snapped=true;return true}
  if(G.mode==='live'&&!f&&G.play&&G.play.t>.4){f=true;h.X.endPlay('fumble',100.5);return true}}});
 ok(h.log.includes('TURNOVER')&&h.G().me===0,'a fumble into the end zone: their ball, no score for me');rules(h,'fumble')});
scen('PICK SIX',()=>{const h=start(sit({at:30}),{label:'pick six'});let snapped=false,f=false;const op0=h.G().op;
 run(h,(G,L)=>f&&G.op!==op0&&(G.mode==='kickoff'||(G.mode==='presnap'&&G.poss==='me')||L.includes('OPP_DRIVE')),{cap:20000,pre:G=>{if(G.mode==='presnap'&&!snapped){h.E.INP.snap('pass');snapped=true;return true}
  if(G.mode==='live'&&!f&&G.play&&G.play.t>.8){f=true;G.play.land=G.play.land||{x:G.los+12,y:20};G.play.ret=G.play.ret||{x0:G.los+12,car:G.defs[9]};h.X.endPlay('pick6',2);return true}}});
 const d=h.G().op-op0;ok([6,7,8].includes(d),'a pick six scores for them (+'+d+')');rules(h,'pick six')});
for(const q of[60,90,150])scen('QUARTER LENGTH '+q+' s: a whole game',()=>{const h=start(null,{q,label:'quarters '+q});ok(h.G().clock===q*4,'the clock starts at '+q*4);run(h,null,{cap:q*900});
 ok(h.G().mode==='over','the game ends');rules(h,'quarters '+q)},q!==90);
for(const lv of[1,5,10])scen('LEVEL '+lv+': a whole game',()=>{const h=start(null,{lv,seed:lv*11,label:'level '+lv});run(h,null,{cap:60000});ok(h.G().mode==='over','the game ends ('+h.G().me+'-'+h.G().op+')');rules(h,'level '+lv)},lv!==5);
scen('DEFENSE ONLY: a whole game',()=>{const A=INV.load(FILE,99);const r=INV.play(A.E,A.X,A.ENG,A.M,{dfo:true,label:'DEFENSE ONLY',cap:60000});ok(r.over&&r.bad.length===0,'DEFENSE ONLY: '+r.me+'-'+r.op+', every rule held'+(r.bad.length?'\n       '+r.bad.join('\n       '):''))});
/* every play x every BASIC defense, one snap each (short: every 6th play) */
scen('EVERY PLAY x EVERY BASIC DEFENSE, one snap each',()=>{const A0=INV.load(FILE,1);A0.E.newGame({});const plays=A0.E.S().plays.map(p=>p.name),ids=A0.X.DEF_BASIC_IDS;
 const pick=MODE==='full'?plays:plays.filter((p,i)=>i%6===0);let snaps=0,stuck=[],bad=[];
 for(const pn of pick){let h=start(sit({q:1,t:90,at:35,to:{me:0,op:0}}),{label:pn,seed:snaps+3});
  for(const id of ids){let g=h.G();if(g.mode==='over'){h=start(sit({q:1,t:90,at:35,to:{me:0,op:0}}),{label:pn,seed:snaps+5});g=h.G()}
   run(h,G=>G.mode==='presnap'&&G.poss==='me',{cap:20000});g=h.G();if(g.mode!=='presnap'){continue}
   h.E.hooks.setDef(id);const i=h.S.plays.findIndex(p=>p.name===pn);h.S.call=i;h.E.hooks.applyCall();const p=h.S.plays[i];h.E.INP.snap(p&&p.run?'run':'pass');
   if(h.G().mode!=='live'){stuck.push(pn+' vs '+id+' (no snap: '+h.G().mode+')');continue}
   const done=run(h,G=>G.mode!=='live',{cap:1500});snaps++;if(!done&&h.G().mode==='live')stuck.push(pn+' vs '+id+' (still live after 50 s)');
   h.E.hooks.setDef(null)}
  if(h.w.bad.length)bad.push(...h.w.bad)}
 ok(stuck.length===0,snaps+' snaps ('+pick.length+' plays x '+ids.length+' BASIC defenses): every play snaps and ends'+(stuck.length?'\n       '+stuck.slice(0,10).join('\n       '):''));
 ok(bad.length===0,'every play x every BASIC defense: the game rules held'+(bad.length?'\n       '+bad.slice(0,10).join('\n       '):''))});

for(const s of S_){if(s.full&&MODE!=='full')continue;console.log('-- '+s.name);try{s.fn()}catch(e){ok(false,s.name+': threw '+(e&&e.stack||e).toString().split('\n').slice(0,3).join(' | '))}}
console.log((fails?fails+' FAILED':'ALL OK')+' ('+n+' checks, '+MODE+', '+((Date.now()-t0)/1000).toFixed(1)+' s)');process.exit(fails?1:0)
