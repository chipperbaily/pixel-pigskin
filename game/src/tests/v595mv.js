/* v5.95 (#588, Gameplay) WHO MOVES BEFORE THE SNAP (setup.def.move, pe.js peMoves). Node only, about 20 s. node v595mv.js [built engine.js] [pack engine.js]
   1 nobody moves without DEFENSE GAMBLES (1, PIXEL), on a run, a try, inside their 12, in prevent; 2 at 3 about a third of the pass plays, at 10 about twice as many; 3 the truth more often than a bluff
   at every level, bluffs grow with the level; 4 the next line-up, the line-up and a new call on the same down move the same men the same way; 5 it draws no game number; 6 the pack has every man named, at most two;
   7 the times and yards are in their bounds. */
const fs=require('fs'),path=require('path');const PHONE=process.argv[2]||path.join(__dirname,'..','engine.js'),D=[path.join(__dirname,'../play3d'),path.join(__dirname,'../../play3d')].find(d=>fs.existsSync(d+'/current.js'));
const PACK=process.argv[3]||path.join(D,(fs.readFileSync(D+'/current.js','utf8').match(/pack:(\d+)/)||[])[1],'engine.js');let bad=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)bad++};const P=globalThis.PPNEW=require(path.resolve(PACK));
const src=fs.readFileSync(PHONE,'utf8').replace('root.PPENGINE={','root.__ev=c=>eval(c);root.PPENGINE={');
const boot=(seed,gm,eng)=>{const M=Object.create(Math);let s=seed*7919+5;M.random=()=>{s=(s*48271)%2147483647;return(s-1)/2147483646};const g={};new Function('Math','console','globalThis','setGet',src)(M,{log(){},warn(){},error(){}},g,id=>id==='n3gamble'?gm:undefined);g.PPENGINE.newGame({eng:eng===undefined?'new':eng});g.M=M;return g};
/* line-ups of whole games: every new down of mine */
const play=(gm,lv,N,eng)=>{const o=[];let sd=1,g=boot(sd,gm,eng),E=g.PPENGINE,pm=null,k=0,nx=null;g.__ev(`S.diff=${lv};S.dfx='advanced'`);while(o.length<N&&k++<4e6){const G=E.G();if(!G||G.mode==='over'){g=boot(++sd,gm,eng);E=g.PPENGINE;g.__ev(`S.diff=${lv};S.dfx='advanced'`);pm=null;continue}
  if(G.mode==='presnap'&&pm!=='presnap'&&G.poss==='me'){const t=JSON.parse(g.__ev("JSON.stringify({a:peSetup('pass').def,r:peSetup('run').def,los:G.los,pat:!!G.pat,fam:G.def.fam,rs0:G.rs,rs1:(peSetup('pass'),G.rs),hot:(()=>{const c=S.call;S.call=(c+7)%S.plays.length;try{return peSetup('pass').def}finally{S.call=c}})()})"));if(nx&&!nx.run&&nx.los===t.los)t.nx=nx.d;nx=null;o.push(t)}
  if(pm==='live'&&G.mode!=='live'&&eng===undefined)nx=JSON.parse(g.__ev("(()=>{const x=penNextSetup();return JSON.stringify(x?{run:x.call.run,los:x.spot.los,d:x.def}:null)})()"));
  pm=G.mode;E.bot(g.M.random);E.step(.033)}return o};
const mv=a=>a.filter(t=>t.a.move),pc=(a,b)=>Math.round(100*a/Math.max(1,b)),A3=play(3,5,700),A10=play(10,5,500),open=a=>a.filter(t=>!t.pat&&t.los<88&&t.fam!=='V');
ok(!mv(play(1,5,120)).length&&!mv(play(7,5,120,null)).length,'1 GAMBLES 1 and PIXEL: nobody moves');ok(!A3.concat(A10).some(t=>t.r.move),'1 a run: nobody moves');ok(!A3.concat(A10).some(t=>t.a.move&&(t.pat||t.los>=88||t.fam==='V')),'1 a try, inside their 12, prevent: nobody');
{const g=boot(9,7);let k=0;while(!(g.PPENGINE.G().mode==='presnap'&&g.PPENGINE.G().poss==='me')&&k++<9999){g.PPENGINE.bot(g.M.random);g.PPENGINE.step(.033)}g.__ev('G.daily={c:{}}');let n=0;for(let d=0;d<60;d++)n+=g.__ev(`G.ost.dr=${d};peSetup('pass').def.move?1:0`);ok(n>0,'1 the DAILY: as at GAMBLES 3, for everybody (v6.29, #675): '+n+' of 60')}
const s3=pc(mv(A3).length,open(A3).length),s10=pc(mv(A10).length,open(A10).length);ok(s3>=27&&s3<=43&&s10>=58&&s10<=82,'2 somebody moves on '+s3+'% of the pass line-ups at 3, '+s10+'% at 10');
const bl=a=>pc(mv(a).filter(t=>t.a.move.list[0].bluff).length,mv(a).length),b1=bl(play(10,1,400)),b5=bl(A10),b9=bl(play(10,10,500));ok(b1<b9&&b9<50&&b1<=35,'3 bluffs: '+b1+'% of the moves at level 1, '+b5+'% at 5, '+b9+'% at 10');
const J=JSON.stringify,al=A3.concat(A10),nx=al.filter(t=>t.nx);ok(nx.length>100&&nx.every(t=>J(t.nx.move)===J(t.a.move)),'4 the next line-up has the same moves ('+nx.length+')');ok(al.every(t=>J(t.hot.move)===J(t.a.move)),'4 a new call on the same down keeps them');
ok(al.every(t=>t.rs0===t.rs1),'5 no game number is drawn');
{let n=0,miss=0;
 const g=boot(3,10);const E=g.PPENGINE;let pm=null,k=0;while(n<60&&k++<9e5){const G=E.G();if(G.mode==='over'){if(n>=20)break;E.newGame({eng:'new'});continue}if(G.mode==='presnap'&&pm!=='presnap'&&G.poss==='me'&&!G.pat){const su=JSON.parse(g.__ev("JSON.stringify(peSetup('pass'))"));if(su.def.move){const p=P.play(su,{});if(p&&p.supported){n++;for(const m of su.def.move.list)if(!p.state.players.some(q=>q.side==='def'&&q.role===m.who))miss++}}}pm=G.mode;E.bot(g.M.random);E.step(.033)}
 ok(n>=20&&!miss,'6 the pack has every man named ('+n+' plays, '+miss+' missing)')}
const L=mv(al).flatMap(t=>t.a.move.list);ok(mv(al).every(t=>t.a.move.list.length<=2&&new Set(t.a.move.list.map(m=>m.who)).size===t.a.move.list.length),'6 one or two men, never the same twice');
ok(L.every(m=>['HOME','FROM','SHOW','STEP'].includes(m.do)&&m.t>=.4&&m.t<=3&&m.hold<=1.6&&Math.abs(m.dx)<=8),'7 bounds: t '+Math.min(...L.map(m=>m.t))+' to '+Math.max(...L.map(m=>m.t))+' s');
console.log(bad?bad+' FAILED':'ALL OK');process.exit(bad?1:0);
