/* v3.10 harness: a seeded game with the call sheet opened at every snap. node v310g.js proof | node v310g.js bot <from> <to> (light, own bot, level 5; NOT bot13) */
const make=require('./glenv.js');const fs=require('fs');
const mkr=sd=>{let a=sd>>>0;const f=()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};return f};
const IDX=process.env.PP_INDEX||'/home/claude/pp/index.html';
function start(seed){const E=make({index:IDX}),{pp,w}=E;w.Math.random=mkr(seed);pp.newFranchise('AUTOC',0);pp.openExh();w.document.querySelector('[data-ex="go"]').click();return E}
/* arm: 'sugrot' = open the sheet, tap suggestion (k%3); 'grid' = open the sheet, tap picks[k] in the grid, suggestions switched off; 'top1' = tap the first suggestion; 'rand' = RANDOM (no sheet) */
function game(seed,arm,picks){const E=start(seed),{pp,$,w,errs}=E,doc=w.document;const rn=mkr(seed+1);if(arm==='grid')w.__NOSUG=true;
 const log=[],got=[];let guard=0,k=0;
 while(pp.G().mode!=='over'&&guard++<200000){const G=pp.G();
  if(G.mode==='half'){$('bHalf').click();continue}if(G.mode==='toask'){const q=$('toask');const nb=q&&q.querySelector('[data-toq="0"]');if(nb){nb.click();continue}}   /* v3.66 test fix: the v3.60 defense-timeout question is answered NO */
  if(G.mode==='patchoice'){(rn()<.5?pp.goForTwo():pp.startKickAim('xp'))}
  else if(G.mode==='kickaim'){const a=G.ka;const pw=Math.min(1,a.dist/a.maxR*1.04);const ao=-a.wind*a.dist*.014;pp.kickFire(-ao*10,140*pw)}
  else if(G.mode==='presnap'){
   if(G.down===4){if(G.los>=55)pp.doKick('fg');else pp.doKick('punt')}
   else{
    if(arm==='sugrot'||arm==='top1'){pp.openCalls();const rows=doc.querySelectorAll('#pcs .sugl .btn.sg');if(rows.length){const r=rows[arm==='top1'?0:k%3];got.push(+r.dataset.p);r.click()}else{got.push(-9);pp.closeCalls()}}
    else if(arm==='grid'){pp.openCalls();const i=picks[k];const b=doc.querySelector('#pcs .pgrid [data-p="'+i+'"]');if(b){b.click();const b2=doc.querySelector('#pcs .pgrid [data-p="'+i+'"]');if(b2&&pp.PC.on)b2.click()}else pp.closeCalls()}
    else pp.S().call=-1;
    k++;log.push([G.los,G.down,G.bd||0,pp.S().call].join(':'));
    pp.snap(rn()<.4?'run':'pass')}}
  else if(G.mode==='live'&&G.play&&G.play.phase==='back'&&G.play.type==='pass'&&G.play.t>1.2){
   let best=null,bd=-1;for(const r of G.recs){let dd=99;for(const d of G.defs)dd=Math.min(dd,Math.hypot(d.x-r.x,d.y-r.y));const sc=dd+(r.x-G.los)*.08;if(sc>bd){bd=sc;best=r}}pp.throwTo(best)}
  pp.update(.033)}
 const G=pp.G();const o={over:G.mode==='over',me:G.me,op:G.op,snaps:k,log:log.join('|'),got,errs:errs.slice(0,2)};try{w.close()}catch(e){}return o}
module.exports={game};
if(require.main===module){const m=process.argv[2];
 if(m==='proof'){let bad=0;for(const seed of[2201,2202,2203]){const a=game(seed,'sugrot'),b=game(seed,'grid',a.got);const same=a.over&&b.over&&a.log===b.log&&a.me===b.me&&a.op===b.op&&!a.errs.length&&!b.errs.length;if(!same)bad++;
  console.log((same?'ok   ':'FAIL ')+'seed '+seed+': sheet open at every snap, suggestion tapped ('+a.snaps+' snaps, '+a.me+'-'+a.op+') = same plays tapped from the grid, suggestions off ('+b.snaps+' snaps, '+b.me+'-'+b.op+')')}
  console.log(bad?'FAILED':'proof ok');process.exit(bad?1:0)}
 if(m==='bot'){const f=+process.argv[3],t=+process.argv[4],R={top1:[],rand:[]};
  for(let s=f;s<t;s++)for(const arm of['top1','rand']){const g=game(7000+s,arm);if(g.over&&!g.errs.length)R[arm].push([g.me,g.op])}
  console.log(JSON.stringify(R));process.exit(0)}}
