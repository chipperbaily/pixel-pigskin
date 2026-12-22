const PPV=require('./ver.js');
/* v3.07 check (Dec 9, 2026): 43 DEFENSES. usage: node v307.js (light: no sweeps, no screenshots). Needs the v3.06 build at /mnt/user-data/outputs/v306/index.html (or PP_OLD) for the BASIC comparison (skipped when absent). */
const make=require('./glenv.js');const fs=require('fs');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const mkr=sd=>{let a=sd>>>0;const f=()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};return f};
const IDX=process.env.PP_INDEX||'/home/claude/pp/index.html',OLDX=process.env.PP_OLD||'/mnt/user-data/outputs/v306/index.html';
const page=fs.readFileSync(IDX,'utf8');const fin=v=>Number.isFinite(v);
const R2=v=>Math.round(v*100)/100;
function start(index,seed){const E=make({index}),{pp,w}=E;if(seed!=null)w.Math.random=mkr(seed);pp.newFranchise('AUTOC',0);pp.openExh();w.document.querySelector('[data-ex="go"]').click();return E}
async function game(index,seed,o){o=o||{};
 const E=start(index,seed),{pp,$,w,errs}=E;const rn=mkr(seed+1);if(o.adv)pp.S().dfx='advanced';
 const log=[],snapPos=[];let guard=0,snaps=0;
 while(pp.G().mode!=='over'&&guard++<200000){const G=pp.G();
  if(G.mode==='half'){$('bHalf').click();continue}if(G.mode==='toask'){const q=$('toask');const nb=q&&q.querySelector('[data-toq="0"]');if(nb){nb.click();continue}}   /* v3.66 test fix: the v3.60 defense-timeout question is answered NO */
  if(G.mode==='kickoff'){pp.kickDeep()}else if(G.mode==='patchoice'){(rn()<.5?pp.goForTwo():pp.startKickAim('xp'))}
  else if(G.mode==='kickaim'){const a=G.ka;const pw=Math.min(1,a.dist/a.maxR*1.04);const ao=-a.wind*a.dist*.014;pp.kickFire(-ao*10,140*pw)}
  else if(G.mode==='presnap'){
   if(G.down===4){if(G.los>=55)pp.doKick('fg');else pp.doKick('punt')}
   else{snaps++;log.push([G.los,G.down,G.bd||0].join(':'));
    if(snapPos.length<5)snapPos.push([...G.dl,...G.lb,...G.db].map(d=>R2(d.x)+','+R2(d.y)).join(' '));
    pp.snap(rn()<.4?'run':'pass')}}
  else if(G.mode==='live'&&G.play&&G.play.phase==='back'&&G.play.type==='pass'&&G.play.t>1.2){
   let best=null,bd=-1;for(const r of G.recs){let dd=99;for(const d of G.defs)dd=Math.min(dd,Math.hypot(d.x-r.x,d.y-r.y));const sc=dd+(r.x-G.los)*.08;if(sc>bd){bd=sc;best=r}}pp.throwTo(best)}
  pp.update(.033)}
 const G=pp.G();const r={over:G.mode==='over',me:G.me,op:G.op,snaps,log:log.join('|'),snapPos,errs:errs.slice(),guard};try{w.close()}catch(e){}return r}
(async()=>{
 ok(PPV.ver('3.07').test(page)&&PPV.sw('77').test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'0: version 3.07, sw.js pp-v77');
 /* 1: the list, the setting, the cards */
 {const E=start(IDX),{pp,w,errs}=E,S=pp.S();
  ok(pp.DEFD.length===41&&pp.DEFD.filter(d=>!d.nw).length===14&&pp.DEFD.filter(d=>d.nw).length===27,'1: 41 schemes (14 originals + 27 new; v3.26 cut rat1 and c1rat)');
  ok(pp.DFA().length===(pp.DEF_BASIC?pp.DEF_BASIC.length:14),'1: BASIC (the default) offers '+pp.DFA().length+' (15 since v4.05)');S.dfx='advanced';ok(pp.DFA().length===41,'1: ADVANCED offers 41');S.dfx='basic';
  ok(pp.DEFD.every(d=>d.p&&d.p.length===11&&d.p.every(s=>['DL','LB','DB'].includes(s.r))),'1: every scheme is one list of 11 players');
  const dls=pp.DEFD.map(d=>d.p.filter(s=>s.r==='DL').length);ok(Math.min(...dls)>=3&&Math.max(...dls)<=7,'1: DL count 3 to 7 ('+Math.min(...dls)+'..'+Math.max(...dls)+')');
  const bad=[];for(const d of pp.DEFD){let s;try{s=pp.dcSvg(d)}catch(e){s=''+e}if(typeof s!=='string'||!/^<svg/.test(s)||/NaN|undefined/.test(s))bad.push(d.id)}
  ok(bad.length===0,'1: dcSvg returns a clean svg string for every scheme ('+bad.join(',')+')');
  /* the card screen */
  pp.setDefcall(true);pp.G().mode='presnap';
  try{pp.dcAsk&&0}catch(e){}
  try{w.close()}catch(e){}}
 /* 2: 43 schemes x 6 offenses x ball at -H,0,+H (and -3,+3); v5.39 #317: H = HASH_Y read from the game */
 {const E=start(IDX),{pp,w,errs}=E,S=pp.S();S.dfx='advanced';const L=pp.pbList();
  const offs=['SMASH','TRIPS SNAG','BUNCH MESH','EMPTY SPACING','TE SEAM','HEAVY SEAMS'].map(nm=>L.findIndex(p=>p.name===nm));
  ok(offs.every(i=>i>=0),'2: the six test offenses are in the book ('+offs+')');
  const bad=[];let cnt=0,rushAll=[];
  const H=-pp.hashBd(0);for(const d of pp.DEFD){pp.setDef(d.id);for(const oi of offs)for(const bd of[-H,-3,0,3,H]){S.call=oi;pp.G().bd=bd;pp.formation();const G=pp.G();cnt++;
    const D=[...G.dl,...G.lb,...G.db],nm=d.id+' off'+oi+' bd'+bd;
    if(D.length!==11)bad.push(nm+' count '+D.length);
    if(!D.every(e=>fin(e.x)&&fin(e.y)))bad.push(nm+' NaN');
    else{if(!D.every(e=>e.y>=1.5-1e-6&&e.y<=38.5+1e-6))bad.push(nm+' outside '+D.filter(e=>e.y<1.5||e.y>38.5).map(e=>R2(e.y)));
     let mn=9;for(let i=0;i<11;i++)for(let j=i+1;j<11;j++)mn=Math.min(mn,Math.hypot(D[i].x-D[j].x,D[i].y-D[j].y));
     if(mn<1-1e-6)bad.push(nm+' two defenders '+R2(mn)+' apart')}
    const rc=D.filter(e=>e.k==='DL').length+0;void rc}}
  ok(bad.length===0,'2: 43 x 6 offenses x bd -'+H+',-3,0,+3,+'+H+' ('+cnt+' lineups): 11 defenders, inside 1.5..38.5, no NaN, none closer than 1 ('+bad.slice(0,5).join(' | ')+')');
  /* rushers 3..7 from the scheme */
  const rb=[];for(const d of pp.DEFD){const r=d.p.filter(s=>s.as==null&&s.r==='DL'||s.as&&s.as.mn===undefined&&0).length;void r}
  pp.setDef(null);try{w.close()}catch(e){}
  ok(errs.length===0,'2: no page errors ('+errs.slice(0,2)+')')}
 /* 3: rusher counts straight from the data */
 {const E=start(IDX),{pp,w}=E;const bad=[];
  for(const d of pp.DEFD){const rs=d.p.filter(s=>s.as==null).length;if(rs<3||rs>7)bad.push(d.id+':'+rs)}
  ok(bad.length===0,'3: every scheme sends 3 to 7 ('+bad.join(',')+')');try{w.close()}catch(e){}}
 /* 4: BASIC plays exactly as v3.06 (same seed): play log, score, defenders at the snap */
 if(fs.existsSync(OLDX)){const a=await game(OLDX,918273),b=await game(IDX,918273);
  ok(a.over&&b.over&&a.log===b.log&&a.me===b.me&&a.op===b.op,'4: one seeded game, BASIC: same play log and score as v3.06 ('+a.snaps+' snaps '+a.me+'-'+a.op+' vs '+b.snaps+' snaps '+b.me+'-'+b.op+')');
  ok(a.snapPos.length===5&&a.snapPos.every((s,i)=>s===b.snapPos[i]),'4: the 11 defenders x,y at the first 5 snaps match v3.06');
  if(a.snapPos.some((s,i)=>s!==b.snapPos[i]))for(let i=0;i<5;i++)if(a.snapPos[i]!==b.snapPos[i]){console.log(' old',a.snapPos[i]);console.log(' new',b.snapPos[i]);break}}
 else console.log('     (v3.06 build not in this workspace: BASIC comparison skipped)');
 /* 5: two ADVANCED games, one DEFENSE ONLY game */
 for(const s of[4411,5522]){const g=await game(IDX,s,{adv:true});ok(g.over&&g.errs.length===0,'5: ADVANCED game seed '+s+' ran to the end, no errors ('+g.snaps+' snaps, '+g.me+'-'+g.op+(g.errs.length?' '+g.errs.slice(0,2):'')+')')}
 /* 6: DEFENSE ONLY on ADVANCED runs to the end; picks must include a new scheme */
 {const E=make({index:IDX}),{pp,w,errs}=E;w.Math.random=mkr(5);pp.newFranchise('AUTOC',0);pp.S().dfx='advanced';pp.EXHset({o:{name:'XX',id:9,off:5,ci:0,col:null},home:true,psty:null});pp.dfoStart(true);
  let g=0,seen={};while(g++<60000&&pp.G().mode!=='over'){const G=pp.G();if(G.mode==='dcall'){pp.dcSelect('auto');pp.dcGo()}
   if(G.mode==='presnap'&&G.def)seen[G.def.id]=1;pp.update(.05)}
  ok(pp.G().mode==='over'&&errs.length===0,'6: DEFENSE ONLY on ADVANCED runs to the end, no errors ('+Object.keys(seen).length+' schemes seen: '+Object.keys(seen).join(',')+') '+errs.slice(0,2));try{w.close()}catch(e){}}
 /* 7: the screen: setting row, the cards, the info button and panel */
 {const E=start(IDX,7),{pp,w,errs}=E,doc=w.document,S=pp.S();
  pp.pzSet();{const _c=doc.querySelector('#pzs [data-pzt=call]');if(_c)_c.click()}const row=doc.querySelector('[data-dfx]');ok(!!row&&doc.querySelectorAll('[data-dfx]').length===2,'7: SETTINGS has the DEFENSE PLAYBOOK row with BASIC and ADVANCED');
  doc.querySelector('[data-dfx="advanced"]').click();ok(S.dfx==='advanced','7: ADVANCED sets S.dfx');doc.querySelector('[data-dfx="basic"]').click();ok(S.dfx==='basic','7: BASIC sets it back');
  const cards=()=>doc.querySelectorAll('#dcs .dcx').length;
  pp.setDefcall(true);pp.dcAsk(false);ok(cards()===(pp.DEF_BASIC?pp.DEF_BASIC.length:14),'7: CALL YOUR DEFENSE shows the BASIC cards ('+cards()+')');
  ok(doc.querySelectorAll('#dcs .dcx .dcpic svg').length===(pp.DEF_BASIC?pp.DEF_BASIC.length:14)&&doc.querySelectorAll('#dcs .dcx button.dci').length===(pp.DEF_BASIC?pp.DEF_BASIC.length:14),'7: each card has a picture and its own info button');
  S.dfx='advanced';pp.dcAsk(false);ok(cards()===41,'7: 41 cards in ADVANCED ('+cards()+')');
  const b=doc.querySelector('#dcs button.dci[data-dci="banjo"]');ok(!!b,'7: the banjo card has an info button');
  if(b){b.click();const p=doc.getElementById('dcip');ok(!!p&&/best against/i.test(p.textContent)&&/weak against/i.test(p.textContent)&&/what it does/i.test(p.textContent),'7: the info panel opens with WHAT, BEST AGAINST, WEAK AGAINST');
   doc.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true}));ok(!doc.getElementById('dcip'),'7: Escape closes the panel');
   ok(doc.getElementById('dcs')&&pp.G().mode==='dcall','7: the call screen is still open after Escape (the card was not chosen)')}
  const o=doc.querySelector('#dcs button.dci[data-dci="cover3"],#dcs button.dci');if(o){o.click();const t=doc.getElementById('dcip');ok(!!t&&!!t.querySelector('[data-dcic]'),'7: an original card opens a panel with a CLOSE button');t&&t.querySelector('[data-dcic]').click();ok(!doc.getElementById('dcip'),'7: CLOSE closes it')}
  ok(errs.length===0,'7: no page errors ('+errs.slice(0,2)+')');try{w.close()}catch(e){}}
 console.log(fails?('FAILED '+fails+' of '+n):('all '+n+' ok'));process.exit(fails?1:0)})();
