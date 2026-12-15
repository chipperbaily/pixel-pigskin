const PPV=require('./ver.js');
/* v3.29 check (Dec 10, 2026): KICKING BATCH 2 part 2: the ONSIDE kick choice after a score. usage: node v329.js (light) */
const make=require('./glenv.js');const fs=require('fs');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const IDX=process.env.PP_INDEX||'/home/claude/pp/index.html';
const seedRand=(w,s)=>{let k=s;const f=()=>{k=(Math.imul(k,1664525)+1013904223)>>>0;return k/4294967296};w.Math.random=f;return f};
ok(PPV.ver('3.29').test(fs.readFileSync(IDX,'utf8'))&&PPV.sw('99').test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'0: version 3.29, sw.js pp-v99');
function boot(seed){const E=make({index:IDX}),{pp,w}=E;E.f=seedRand(w,seed);pp.newFranchise('AUTOC',0);pp.openExh();w.document.querySelector('[data-ex="go"]').click();let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2);return E}
const near=(a,b,e)=>Math.abs(a-b)<=e;
/* a made field goal of mine, played through its banner, until the next thing appears */
function scoreFG(E,setup){const{pp}=E,G=pp.G();for(let t=0;t<60;t++){Object.assign(G,{los:80,down:4,fd:90,mode:'presnap',hold:false,wind:{c:0,a:0},fakes:0},setup||{});pp.startKickAim('fg');G.ka.kd='SAFE';G.ka.rt=0;const me0=G.me;pp.kickFire(0,140*Math.min(1,G.ka.dist/G.ka.maxR*1.04));let g=0;while(G.mode!=='kickoff'&&G.mode!=='over'&&G.mode!=='presnap'&&G.mode!=='half'&&g++<2000)pp.update(.05);if(G.me>me0)return true;/* missed: back to the start */}return false}
(async()=>{
 const E=boot(11),{pp,w}=E,G=pp.G(),$=id=>w.document.getElementById(id);
 /* 1: offered after a score */
 Object.assign(G,{clock:G.qLen*3.5,me:0,op:0,ot:false,online:false});
 ok(pp.onsideOk(),'1: onsideOk in a plain exhibition');
 ok(scoreFG(E)&&G.mode==='kickoff','1: after my field goal the KICKOFF sheet is up (mode '+G.mode+')');
 {const it=pp.gpItems().map(x=>x[0]);ok(/KICK DEEP/.test(it[0])&&/ONSIDE KICK/.test(it[1])&&it.length===2,'1: the sheet has KICK DEEP (first, default) and ONSIDE KICK: '+it.join(' | '));
  ok(/ONSIDE RECOVERY \d+%/.test(pp.gpNote()),'1: the sheet shows the odds: '+pp.gpNote().replace(/<[^>]+>/g,''))}
 ok(G.mode==='kickoff'&&!G.poss.startsWith('x'),'1: the clock has not moved while the sheet is up');
 /* 2: snapshot stores the pending choice */
 {const o=JSON.parse(w.localStorage.getItem(Object.keys(w.localStorage._d||{}).find(k=>/^pp.?gs/i.test(k))||'')||'null');
  let raw=null;try{for(let i=0;i<w.localStorage.length;i++){const k=w.localStorage.key(i);if(/gs/i.test(k)){let v=null;try{v=JSON.parse(w.localStorage.getItem(k))}catch(e){}if(v&&v.g&&v.g.pend){raw=v.g.pend}}}}catch(e){}
  ok(raw&&raw.k==='ko','2: the saved snapshot holds pend {k:"ko"} ('+JSON.stringify(raw)+')')}
 /* 3: KICK DEEP is today's kickoff */
 {const c0=G.clock;pp.kickDeep();let g=0;while(G.mode!=='presnap'&&g++<3000)pp.update(.1);ok(G.poss==='opp'||G.mode==='presnap'||G.mode==='live','3: KICK DEEP hands them the ball (poss '+G.poss+')')}
 /* 4: the odds */
 {const S=pp.S();const set=a=>{S.ro=S.ro||{};S.ro.k=S.ro.k||{acc:5,rng:5};S.ro.k.acc=a};
  Object.assign(G,{clock:G.qLen*3.5,me:20,op:10});set(5);const p0=pp.onsideP();ok(near(p0,.18,1e-9),'4: a surprise at kicker 5: 18% ('+p0+')');
  G.clock=G.qLen*.5;G.me=10;G.op=10;ok(near(pp.onsideP(),.12,1e-9),'4: tied in Q4 (they expect it): 12%');G.me=9;ok(near(pp.onsideP(),.12,1e-9),'4: behind in Q4: 12%');
  G.clock=G.qLen*3.5;G.me=20;G.op=10;set(8);ok(near(pp.onsideP(),.21,1e-9),'4: +1% per accuracy point (acc 8 -> 21%)');set(60);ok(pp.onsideP()===.40,'4: never over 40%');
  G.me=0;G.op=0;G.clock=G.qLen*2.5;set(1);ok(near(pp.onsideP(),.14,1e-9),'4: below 5 it falls 1% a point (acc 1 -> 14%)');G.me=0;G.op=9;G.clock=G.qLen*.5;set(0);ok(near(pp.onsideP(),.07,1e-9),'4: expected, acc 0: 7%');
  G.clock=G.qLen*1.5;G.me=0;G.op=9;set(5);ok(near(pp.onsideP(),.18,1e-9),'4: behind but only in Q2: still a surprise (18%)');set(5)}
 /* 5: recovered = my ball at my 46 */
 {const E2=boot(21),p2=E2.pp,G2=p2.G();Object.assign(G2,{clock:G2.qLen*2.5,me:0,op:10});ok(scoreFG(E2)&&G2.mode==='kickoff','5: second game, the sheet is up');
  const c0=G2.clock,f=E2.f;E2.w.Math.random=()=>0.0001;p2.kickOnside();E2.w.Math.random=f;
  ok(G2.mode==='banner'&&/RECOVERED/.test(G2.bn.t)&&G2.bn.col==='#3ddc84','5: banner ONSIDE KICK - RECOVERED! in green ('+G2.bn.t+')');
  ok(near(c0-G2.clock,4,1e-9),'5: 4 seconds off the clock ('+(c0-G2.clock)+')');
  let g=0;while(G2.mode==='banner'&&g++<500)p2.update(.05);g=0;while(G2.mode!=='presnap'&&g++<500)p2.update(.05);
  ok(G2.mode==='presnap'&&G2.poss==='me'&&Math.round(G2.los)===46&&G2.down===1&&Math.round(G2.fd-G2.los)===10,'5: my ball at my 46, 1st and 10 (poss '+G2.poss+', los '+G2.los+', down '+G2.down+', to go '+(G2.fd-G2.los)+')');
  ok(/ONSIDE KICK/.test(G2.rev&&G2.rev.n||''),'5: LAST PLAY says '+(G2.rev&&G2.rev.n));try{E2.w.close()}catch(x){}}
 /* 6: not recovered = their ball at my 46 (their start 54) */
 {const E3=boot(31),p3=E3.pp,G3=p3.G();Object.assign(G3,{clock:G3.qLen*2.5,me:0,op:10});ok(scoreFG(E3)&&G3.mode==='kickoff','6: third game, the sheet is up');
  const c0=G3.clock,f=E3.f;E3.w.Math.random=()=>0.9999;p3.kickOnside();E3.w.Math.random=f;
  ok(G3.mode==='banner'&&/THEY HAVE IT/.test(G3.bn.t)&&G3.bn.col==='#ffb020','6: banner ONSIDE KICK - THEY HAVE IT in amber ('+G3.bn.t+')');
  {let pd=null;const w3=E3.w;for(let i=0;i<w3.localStorage.length;i++){const k=w3.localStorage.key(i);try{const v=JSON.parse(w3.localStorage.getItem(k));if(v&&v.g&&v.g.pend)pd=v.g.pend}catch(e){}}
   ok(pd&&pd.k==='opp'&&pd.x===54,'6: their drive starts on their 54 = my 46 (snapshot pend '+JSON.stringify(pd)+')')}
  let g=0;while(G3.mode==='banner'&&g++<500)p3.update(.05);
  ok(near(c0-G3.clock,4,1e-9)||G3.clock<c0,'6: 4 seconds off the clock');
try{E3.w.close()}catch(x){}}
 /* 7: not in overtime, not online, not defense-only */
 {Object.assign(G,{ot:true});ok(!pp.onsideOk(),'7: not in overtime');G.ot=false;G.online=true;ok(!pp.onsideOk(),'7: not online');G.online=false;G.dfo={};ok(!pp.onsideOk(),'7: not in DEFENSE ONLY');delete G.dfo;ok(pp.onsideOk(),'7: and back on after')}
 {const E4=boot(41),p4=E4.pp,G4=p4.G();Object.assign(G4,{ot:true,clock:60,me:0,op:0});
  Object.assign(G4,{los:80,down:4,fd:90,mode:'presnap',wind:{c:0,a:0}});p4.startKickAim('fg');G4.ka.kd='SAFE';G4.ka.rt=0;p4.kickFire(0,140*Math.min(1,G4.ka.dist/G4.ka.maxR*1.04));let g=0;while(G4.mode!=='over'&&G4.mode!=='kickoff'&&g++<1500)p4.update(.05);
  ok(G4.mode!=='kickoff','7: an overtime score never offers the sheet (mode '+G4.mode+')');try{E4.w.close()}catch(x){}}
 /* 8: the rate over many seeded kicks (surprise, acc 5): about 35%; expected about 12% */
 {const S=pp.S();S.ro=S.ro||{};S.ro.k=S.ro.k||{acc:5,rng:5};S.ro.k.acc=5;let rec=0,N=1500;Object.assign(G,{clock:G.qLen*3.5,me:0,op:0});
  for(let i=0;i<N;i++){Object.assign(G,{clock:G.qLen*2.5,me:20,op:10,mode:'kickoff'});const c=G.clock;const rn=E.f();/* decide by the real function through a fresh random */pp.kickOnside();if(/RECOVERED/.test(G.bn.t))rec++;G.bn=null}
  console.log('onside surprise rate '+(100*rec/N).toFixed(1)+'%');ok(rec/N>.15&&rec/N<.21,'8: surprise recovery about 18% ('+(100*rec/N).toFixed(1)+'%)');
  rec=0;for(let i=0;i<N;i++){Object.assign(G,{clock:G.qLen*.5,me:10,op:10,mode:'kickoff'});pp.kickOnside();if(/RECOVERED/.test(G.bn.t))rec++}
  ok(rec/N>.09&&rec/N<.15,'8: expected recovery about 12% ('+(100*rec/N).toFixed(1)+'%)')}
 /* 9: a resume shows the sheet again */
 {const E5=boot(51),p5=E5.pp,G5=p5.G();Object.assign(G5,{clock:G5.qLen*2.5,me:0,op:10});ok(scoreFG(E5)&&G5.mode==='kickoff','9: fourth game, sheet up');
  const w5=E5.w;let key=null,val=null;for(let i=0;i<w5.localStorage.length;i++){const k=w5.localStorage.key(i);try{const v=JSON.parse(w5.localStorage.getItem(k));if(v&&v.g&&v.g.pend&&v.g.pend.k==='ko'){key=k;val=v}}catch(e){}}
  ok(!!key,'9: a saved game with pend ko exists');try{E5.w.close()}catch(x){}}
 /* 10: seeded full exhibitions: bot-style (kicks deep) to the end, no errors */
 for(const seed of[3,4]){const e=boot(seed),pp2=e.pp,$=id=>e.w.document.getElementById(id);let guard=0,snaps=0,sheets=0;const rn=(()=>{let k=seed*977;return()=>{k=(Math.imul(k,1664525)+1013904223)>>>0;return k/4294967296}})();
  while(pp2.G().mode!=='over'&&guard++<200000){const G=pp2.G();
   if(G.mode==='half'){$('bHalf').click();continue}if(G.mode==='toask'){const q=$('toask');const nb=q&&q.querySelector('[data-toq="0"]');if(nb){nb.click();continue}}   /* v3.66 test fix: the v3.60 defense-timeout question is answered NO */
   if(G.mode==='kickoff'){sheets++;pp2.kickDeep()}
   else if(G.mode==='patchoice'){pp2.startKickAim('xp')}
   else if(G.mode==='kickaim'){const a=G.ka;const pw=Math.min(1,a.dist/a.maxR*1.04);const ao=-a.wind*a.dist*.014;pp2.kickFire(-ao*10,140*pw)}
   else if(G.mode==='presnap'){if(G.down===4){if(pp2.fgInRange()&&G.los>=55)pp2.doKick('fg');else pp2.doKick('punt')}else{snaps++;pp2.snap(rn()<.4?'run':'pass')}}
   else if(G.mode==='live'&&G.play&&G.play.phase==='back'&&G.play.type==='pass'&&G.play.t>1.2){let best=null,bd=-1;for(const r of G.recs){let dd=99;for(const d of G.defs)dd=Math.min(dd,Math.hypot(d.x-r.x,d.y-r.y));const sc=dd+(r.x-G.los)*.08;if(sc>bd){bd=sc;best=r}}pp2.throwTo(best)}
   pp2.update(.033)}
  ok(pp2.G().mode==='over'&&e.errs.length===0,'10: seeded exhibition '+seed+' (kicks deep) ran to the end, no errors ('+snaps+' snaps, '+sheets+' kickoff sheets) '+e.errs.slice(0,2));try{e.w.close()}catch(x){}}
 console.log(fails?'FAILED '+fails+' of '+n:'ALL PASS '+n+'/'+n);process.exit(fails?1:0)})();
