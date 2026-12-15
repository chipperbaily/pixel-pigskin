/* #141 (Dec 14, 2026): makes the save-safety samples from an OLD build. usage: node mksaves.js <old index.html> <out.json>
   One phone (one jsdom storage) with: a franchise (one game played), a CLASSIC NFL league (3 sims), a Standard 8 league (4 sims) with a game in
   progress (mid-game snapshot), a Standard COLLEGE league (2 sims), a Full NFL league in the offseason (draft step), the account playbook with one
   custom play, and a BACK UP ALL code of all of it. The cloud league record and a LEAGUE CODE need the cloud (not made here; see README). */
const make=require('/home/claude/t/glenv.js'),fs=require('fs');
const IDX=process.argv[2],OUT=process.argv[3];
const lcg=s=>{let k=s>>>0;return()=>{k=(Math.imul(k,1664525)+1013904223)>>>0;return k/4294967296}};
(async()=>{
const E=make({index:IDX}),{w,pp}=E;w.Math.random=lcg(4141);
const S=()=>pp.S(),made=[],log=m=>{made.push(m);console.log(m)};
const ver=(fs.readFileSync(IDX,'utf8').match(/APP_VERSION="([0-9.]+)"/)||[])[1];
const try1=(nm,f)=>{try{f();log('made '+nm)}catch(e){console.log('SKIP '+nm+': '+String(e&&e.message||e).slice(0,160))}};
const sims=n=>{for(let i=0;i<n;i++){if(S().over||S().phase!=='reg')break;pp.lgSimMine()}};
const ids={};
try1('franchise',()=>{pp.newFranchise('OLD FRANCHISE',2);E.play(.4);try{pp.saveNow()}catch(e){};ids.franchise=S().id});
try1('classic',()=>{const L=pp.lgMake('OLD CLASSIC','NFL');pp.lgNew(L,0);sims(3);pp.saveNow();ids.classic=S().id});
try1('std8',()=>{pp.HOME.pl='STD';pp.HOME.lk='8';pp.HOME.nm='OLD STD EIGHT';pp.HOME.drafts={};const L=pp.hmDraft();L.name='OLD STD EIGHT';pp.stdNew(L,1);sims(4);pp.saveNow();ids.std8=S().id});
try1('midgame',()=>{if(!ids.std8)throw new Error('no std8');pp.hmPlay(ids.std8);pp.startGame();let snaps=0,g=0;
 while(g++<60000){const G=pp.G();if(G.mode==='over')throw new Error('game ended');
  if(G.mode==='half'){w.document.getElementById('bHalf').click();continue}
  if(G.mode==='kickoff')pp.kickDeep();else if(G.mode==='patchoice')pp.startKickAim('xp');
  else if(G.mode==='kickaim'){const a=G.ka;pp.kickFire(0,140*Math.min(1,a.dist/a.maxR*1.04))}
  else if(G.mode==='presnap'){if(snaps>=6)break;if(G.down===4)pp.doKick('punt');else pp.snap(snaps%2?'pass':'run');snaps++}
  else if(G.mode==='live'&&G.play&&G.play.type==='pass'&&G.play.phase==='back'&&G.play.t>1.2)pp.throwTo(G.recs[0]);
  pp.update(.033)}
 pp.gsWrite();if(!w.localStorage.getItem('pixelPigskin.g.'+ids.std8))throw new Error('no snapshot written')});
try1('college',()=>{pp.HOME.pl='STD';pp.HOME.lk='COL';pp.HOME.nm='OLD COLLEGE';pp.HOME.drafts={};const L=pp.hmDraft();L.name='OLD COLLEGE';pp.stdNew(L,3);sims(2);pp.saveNow();ids.college=S().id});
try1('fullOff',()=>{const d=pp.stdDraft('OLD FULL NFL','NFL',true);pp.stdNew(d,2);let g=0;
 while(S().phase==='reg'&&S().week<S().std.sch.length&&g++<40){const sc=pp.stdSimMy();pp.stdFinishWeek(S().week,sc[0],sc[1],'sim')}
 try{pp.stdEndRegular()}catch(e){}pp.stdSimRestPo();pp.xoStart();if(S().xo)S().xo.st='dr';pp.saveNow();ids.fullOff=S().id});
try1('playbook',()=>{const l=pp.pbList();const p=JSON.parse(JSON.stringify(l.find(x=>x&&Array.isArray(x.p))||l[0]));p.name='MY OLD PLAY';p.ds='My own play.';delete p.id;if(p.p&&p.p[0])p.p[0].d=(p.p[0].d|0)+3;l.push(p);pp.pbFlush();
 if(!/MY OLD PLAY/.test(w.localStorage.getItem('pixelPigskin.playbook')||''))throw new Error('not in the playbook key')});
let backup=null;try{backup=await pp.exportCode('all');log('made backup ('+backup.length+' chars)')}catch(e){console.log('SKIP backup: '+e.message)}
const ls={};for(let i=0;i<w.localStorage.length;i++){const k=w.localStorage.key(i);if(/^pixelPigskin\./.test(k))ls[k]=w.localStorage.getItem(k)}
fs.writeFileSync(OUT,JSON.stringify({build:ver,madeOn:'2026-12-14',made,ids,ls,backup}));
console.log('wrote '+OUT+' ('+Object.keys(ls).length+' keys, '+fs.statSync(OUT).size+' bytes); errors: '+E.errs.length);
process.exit(0)})();
