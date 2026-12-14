/* v3.90+ REFACTOR CHECK: one seeded game pair, old build vs new build. Math.random is a counting seeded stream in both runs; the same bot plays.
   Compared: final score, quarter scores, every snap (spot, down, distance, clock, QB y), the game stats, and the number of random draws.
   Games: a hand-played league game, an exhibition, and DEFENSE ONLY kickoff to final. usage: node pair.js OLD.html NEW.html [seed] */
const make=require('./glenv.js');
const mkr=(seed,cnt)=>{let s=seed%2147483647||1;return()=>{cnt.n++;s=(s*48271)%2147483647;return s/2147483647}};
function one(index,seed,kind){const cnt={n:0};const X=process.env;const E=make({index,pre:w=>{w.__PAIR=1;if(X.PAIR_PBP)w.__PBPOFF=false;if(X.PAIR_TO)w.localStorage.setItem('pixelPigskin.timeouts','{"v":1,"on":1}')}});const scr=[];let ny=0;const{pp,$,w,errs}=E;const rn=mkr(seed,cnt);w.Math.random=rn;
 if(kind==='league'){pp.lgNew(pp.lgMake('PAIR','NFL'),1);pp.startGame()}
 else if(kind==='exh'){pp.newFranchise('PAIRX',0);pp.openExh();w.document.querySelector('[data-ex="go"]').click()}
 else{pp.newFranchise('PAIRD',0);pp.EXHset({o:{name:'XX',id:9,off:5,ci:0,col:null},home:true,psty:null});pp.dfoStart(true)}
 const log=[];let guard=0;const I=X.PAIR_INP&&pp.INP;const A={kickDeep:()=>I?I.call('deep'):pp.kickDeep(),two:()=>I?I.call('two'):pp.goForTwo(),xp:()=>I?I.call('xp'):pp.startKickAim('xp'),kickFire:(a,b)=>I?I.kick(a,b):pp.kickFire(a,b),doKick:k=>I?I.call(k):pp.doKick(k),snap:k=>I?I.snap(k):pp.snap(k),throwTo:r=>I?I.throw(r):pp.throwTo(r)};
 while(pp.G()&&pp.G().mode!=='over'&&guard++<200000){const G=pp.G();
  if(G.mode==='half'){scr.push('H:'+$('half').textContent);$('bHalf').click();continue}if(G.mode==='toask'){const q=$('toask');scr.push('T:'+q.textContent);const nb=q&&q.querySelector('[data-toq="'+((ny++)%2)+'"]');if(nb){nb.click();continue}}
  if(G.mode==='pbp'){const e=$('pbp');scr.push('P0:'+e.textContent);const b=$('pbGo');b.click();scr.push('P1:'+e.textContent);b.click();continue}
  if(G.mode==='dcall'){pp.dcSelect('auto');pp.dcGo()}
  else if(G.dfo){if(G.mode==='presnap')log.push(['d',G.los,G.down,G.fd,Math.round(G.clock*100)].join(':'))}
  else if(G.mode==='kickoff'){A.kickDeep()}else if(G.mode==='patchoice'){(rn()<.5?A.two():A.xp())}
  else if(G.mode==='kickaim'){const a=G.ka;const pw=Math.min(1,a.dist/a.maxR*1.04);const ao=-a.wind*a.dist*.014;A.kickFire(-ao*10,140*pw)}
  else if(G.mode==='presnap'){log.push([G.los,G.down,G.fd,Math.round(G.clock*100),Math.round(G.qb.y*100)].join(':'));
   if(G.down===4){if(G.los>=55)A.doKick('fg');else A.doKick('punt')}else A.snap(rn()<.4?'run':'pass')}
  else if(G.mode==='live'&&G.play&&G.play.phase==='back'&&G.play.type==='pass'&&G.play.t>1.2){
   let best=null,bd=-1;for(const r of G.recs){let dd=99;for(const d of G.defs)dd=Math.min(dd,Math.hypot(d.x-r.x,d.y-r.y));const sc=dd+(r.x-G.los)*.08;if(sc>bd){bd=sc;best=r}}A.throwTo(best)}
  pp.update(.033)}
 const G=pp.G()||{};const po=$('post');scr.push('F:'+(po?po.textContent:''));if(X.PAIR_KEEP)E.keep={G,cn:pp.coachNote&&pp.coachNote(G,G.me>G.op)};const r={plog:X.PAIR_KEEPW?(w.__PLOG||[]).slice():undefined,keep:E.keep,scr:scr.join('\n'),kind,over:G.mode==='over',me:G.me,op:G.op,qs:JSON.stringify(G.qs),st:JSON.stringify(G.st),ost:JSON.stringify(G.ost),snaps:log.length,log:log.join('|'),draws:cnt.n,errs:errs.length,guard};try{w.close()}catch(e){}return r}
if(require.main===module){const[A,B,sd]=process.argv.slice(2);const seed=+(sd||20261211);let bad=0;
 for(const k of['league','exh','dfo']){const a=one(A,seed,k),b=one(B,seed,k);const diff=['over','me','op','qs','st','ost','snaps','log','draws','scr'].filter(f=>a[f]!==b[f]);
  console.log((diff.length?'DIFF ':'same ')+k+': '+a.me+'-'+a.op+' / '+b.me+'-'+b.op+', snaps '+a.snaps+'/'+b.snaps+', draws '+a.draws+'/'+b.draws+(diff.length?' differs in '+diff.join(','):'')+' screens '+a.scr.split('\n').length+(a.errs||b.errs?' errs '+a.errs+'/'+b.errs:''));if(diff.length||!a.over)bad++}
 console.log(bad?'PAIR FAILED':'PAIR IDENTICAL');process.exit(bad?1:0)}
module.exports=one;
