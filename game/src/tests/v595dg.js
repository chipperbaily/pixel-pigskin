/* v5.95 (#588, Gameplay) DEFENSE GAMBLES REACHES GRIDIRON. Node only, seconds. node v595dg.js [built engine.js] [pack engine.js]
   1 which games send setup.def.gamble, and which number; 2 the next line-up (penNextSetup) sends the same number as the snap; 3 nothing else in the setup changes;
   4 the pack takes it, and a pack before 55 plays the same with and without it; pack 55+: 1 = the plays without it, 10 lines corners up elsewhere. */
const fs=require('fs'),path=require('path');const PHONE=process.argv[2]||path.join(__dirname,'..','engine.js'),PD=path.join(__dirname,'..','play3d'),PD2=path.join(__dirname,'../..','play3d'),D=fs.existsSync(PD+'/current.js')?PD:PD2;
const PACK=process.argv[3]||path.join(D,(fs.readFileSync(D+'/current.js','utf8').match(/pack:(\d+)/)||[])[1],'engine.js');
let bad=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)bad++};const P=globalThis.PPNEW=require(path.resolve(PACK));
const src=fs.readFileSync(PHONE,'utf8').replace('root.PPENGINE={','root.__ev=c=>eval(c);root.PPENGINE={');
const boot=(seed,o)=>{const M=Object.create(Math);let s=seed*7919+5;M.random=()=>{s=(s*48271)%2147483647;return(s-1)/2147483646};const g={};o=o||{};
 new Function('Math','console','globalThis','setGet','QPX',src)(M,{log(){},warn(){},error(){}},g,o.set,o.qpx);g.PPENGINE.newGame({eng:'eng'in o?o.eng:'new'});g.M=M;
 const E=g.PPENGINE;let k=0;while(!(E.G().mode==='presnap'&&E.G().poss==='me'&&!E.G().pat)&&k++<20000){E.bot(M.random);E.step(.033)}return g};
const set=v=>id=>id==='n3gamble'?v:undefined,sent=(g,pre)=>g.__ev((pre||'')+";JSON.stringify(peSetup('pass').def.gamble===undefined?'none':peSetup('pass').def.gamble)").replace(/"/g,'');
const T=[['no setting row yet',boot(1),'','3'],['a row that is not filled',boot(1,{set:set(undefined)}),'','3'],['the player\'s 7',boot(1,{set:set(7)}),'','7'],['the same as text',boot(1,{set:set('7')}),'','7'],['1',boot(1,{set:set(1)}),'','1'],
 ['too much, 40',boot(1,{set:set(40)}),'','10'],['nonsense',boot(1,{set:set('abc')}),'','3'],['PIXEL',boot(1,{eng:null,set:set(7)}),'','none'],['RANKED',boot(1,{set:set(7)}),'G.rk={r:500}','none'],['online',boot(1,{set:set(7)}),'G.online=true','none'],
 ['the DAILY',boot(1,{set:set(7)}),'G.daily={c:{}}','none'],['the DAILY\'s team',boot(1,{set:set(7)}),"S.id='daily'",'none'],['the quiz',boot(1,{set:set(7),qpx:{quizOn:()=>({step:1})}}),'','none'],['the TRAINING ROOM without the quiz',boot(1,{set:set(7),qpx:{quizOn:()=>null}}),'','7']];
for(const[n,g,pre,w]of T){const r=sent(g,pre);ok(r===w,'1 '+n+': '+r)}
{let n=0,same=0;const g=boot(3,{set:set(6)}),E=g.PPENGINE;for(let i=0;i<60000&&n<12;i++){const a=g.__ev("(()=>{const x=penSetupFor();return x?JSON.stringify(x):''})()");if(a){n++;const x=JSON.parse(a);if(x.def.gamble===6)same++;let z=0;while(E.G().mode==='presnap'&&z++<300){E.bot(g.M.random);E.step(.033)}}E.bot(g.M.random);E.step(.033)}
 ok(n>=12&&same===n,'2 the setup of a line-up carries it too ('+same+' of '+n+')')}
{const a=JSON.parse(boot(5,{set:set(9)}).__ev("JSON.stringify(peSetup('pass'))")),b=JSON.parse(boot(5,{set:set(9)}).__ev("G.daily={c:{}};JSON.stringify(peSetup('pass'))"));delete a.def.gamble;ok(JSON.stringify(a)===JSON.stringify(b),'3 nothing else in the setup changes')}
{let n=0,one=0,diff=0,sup=0;const run=su=>{const p=P.play(JSON.parse(JSON.stringify(su)),{});p.step(1/60,[{t:'SNAP'}]);let i=0,t=0;while(!p.done()&&i++<1500){const a=[];if(!t&&p.state.t>=1.6){a.push({t:'THROW',target:0});t=1}p.step(1/60,a)}return JSON.stringify(p.result())};
 for(let i=0;i<30;i++){const su=JSON.parse(boot(i+20).__ev("JSON.stringify(peSetup('pass'))"));delete su.def.gamble;su.learn=null;const w=v=>{const s=JSON.parse(JSON.stringify(su));if(v)s.def.gamble=v;return s};n++;if(P.check(w(3)).supported)sup++;const a=run(w(0));if(run(w(1))===a)one++;if(run(w(10))!==a)diff++}
 ok(sup===n,'4 pack '+P.pack+' takes the setup ('+sup+' of '+n+')');ok(one===n,'4 gamble 1 = the plays without it ('+one+' of '+n+')');ok(P.pack>=55?diff>0:diff===0,'4 gamble 10 changes '+diff+' of '+n+' plays'+(P.pack>=55?'':' (this pack does not know it)'))}
console.log(bad?bad+' FAILED':'ALL OK');process.exit(bad?1:0);
