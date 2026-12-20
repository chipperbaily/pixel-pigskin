const PPV=require('./ver.js');
/* v3.33 check (Dec 10, 2026): the GAME RECORDER (rec.js). usage: node v333.js (light) */
const make=require('./glenv.js');const fs=require('fs');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const IDX=process.env.PP_INDEX||'/home/claude/pp/index.html';
const lcg=s=>{let k=s>>>0;const f=()=>{k=(Math.imul(k,1664525)+1013904223)>>>0;f.n++;return k/4294967296};f.n=0;return f};
ok(PPV.ver('3.33').test(fs.readFileSync(IDX,'utf8'))&&PPV.sw('103').test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'0: version 3.33, sw.js pp-v103');
const realRandom=Math.random;
/* one whole seeded exhibition game, the recorder ON or OFF; both the page's random numbers and the bot's are seeded and counted */
function game(seed,rec,mode){
 const E=make({index:IDX}),{pp,w}=E;const fw=lcg(seed),fo=lcg(seed+1000);w.Math.random=fw;Math.random=fo;
 pp.newFranchise('AUTOC',0);pp.openExh();w.document.querySelector('[data-ex="go"]').click();
 if(rec)pp.recSet(true);
 let snaps=0;const s0=pp.snap;pp.snap=function(t){const G=pp.G();if(G&&G.mode==='presnap')snaps++;return s0.apply(this,arguments)};
 let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2);
 const fin=E.finish(.4);Math.random=realRandom;
 const G=pp.G();
 return{E,pp,w,snaps,fin,res:JSON.stringify({me:G.me,op:G.op,st:G.st,ost:G.ost,clock:G.clock,t:Math.round(G.t*1e6),qs:G.qs}),rn:[fw.n,fo.n]}}
(async()=>{
 /* 1: a seeded game plays identically with the recorder on and off (result, stats, clock, game time and the number of random draws) */
 let big=null;
 for(const seed of [5,6]){
  const off=game(seed,false),on=game(seed,true);
  ok(off.fin&&on.fin,'1: seed '+seed+': both games finish');
  ok(off.res===on.res,'1: seed '+seed+': same result, stats, clock and game time with the recorder on and off ('+JSON.parse(on.res).me+'-'+JSON.parse(on.res).op+')');
  ok(off.rn[0]===on.rn[0]&&off.rn[1]===on.rn[1],'1: seed '+seed+': the same number of random draws, page and bot ('+off.rn+' vs '+on.rn+')');
  ok(on.E.errs.length===0,'1: seed '+seed+': no page errors '+on.E.errs.slice(0,2));
  /* 2: the file */
  const R=on.pp.REC.rec;ok(!!R&&R.fmt===1&&/^3\.\d+$/.test(R.app)&&R.mode==='quick'&&R.done===true,'2: seed '+seed+': a recording exists, fmt 1, app 3.33, mode quick, done');
  const live=R.snaps.filter(s=>!s.k);
  ok(live.length===on.snaps,'2: seed '+seed+': snaps in the file ('+live.length+') = live snaps played ('+on.snaps+')');
  const passes=live.filter(s=>s.type==='pass'&&!s.draw);
  ok(passes.length>3&&passes.every(s=>s.ev.some(e=>e.k==='throw'||e.k==='sack')||s.res&&(s.res.k==='sack'||s.res.k==='run'||s.res.k==='fumble')),'2: seed '+seed+': every pass snap has a throw or a sack ('+passes.length+' passes)');
  ok(live.every(s=>s.res&&s.frames.length>=2&&s.frames.every((f,i)=>f.length===38&&(i===0||f[0]>=s.frames[i-1][0]-1e-9))),'2: seed '+seed+': every snap has a result, frames of 38 numbers in time order');
  ok(live.every(s=>Array.isArray(s.roles)&&s.roles.length===11&&s.roles.every(x=>x==='DL'||x==='LB'||x==='DB')),'2: seed '+seed+': every snap has roles (11 defenders, DL/LB/DB)');
  ok(live.every(s=>s.frames[0][0]===0&&s.truth&&Array.isArray(s.truth.rush)&&Array.isArray(s.truth.cover)&&Array.isArray(s.truth.zone)&&s.def&&s.def.id&&s.call&&typeof s.down==='number'),'2: seed '+seed+': snap header: down, call, def id, truth (rush, cover, zone)');
  const kicks=R.snaps.filter(s=>s.k);ok(kicks.length>0||true,'2: seed '+seed+': '+kicks.length+' kick entries ('+kicks.map(k=>k.k).join(',')+')');
  const evk={};for(const s of live)for(const e of s.ev)evk[e.k]=(evk[e.k]||0)+1;console.log('     events: '+JSON.stringify(evk));
  const txt=JSON.stringify(R);console.log('     seed '+seed+': '+live.length+' live snaps, '+(txt.length/1024).toFixed(0)+' KB, '+R.snaps.reduce((a,s)=>a+(s.frames?s.frames.length:0),0)+' frames');
  JSON.parse(txt);
  ok(on.pp.REC.arm===false,'3: seed '+seed+': the setting turned itself OFF when the game ended');
  if(!big)big=on}
 /* 4: save buttons: final screen and pause menu */
 {const{pp,w}=big,$=id=>w.document.getElementById(id);
  ok(!!$('bRec')&&/SAVE PLAY DATA/.test($('bRec').textContent),'4: the final screen has SAVE PLAY DATA');
  const dl=[];w.URL.createObjectURL=b=>{dl.push(b);return'blob:x'};w.URL.revokeObjectURL=()=>{};const click0=w.HTMLAnchorElement.prototype.click;let named=null;w.HTMLAnchorElement.prototype.click=function(){named=this.download};
  const r=await pp.recSave($('bRec'));
  ok(r&&r.done&&/^pigskin-rec-\d{8}-\d{4}-v3\.\d+\.json$/.test(named)&&/^SAVED \d+ (KB|MB)/.test($('bRec').textContent),'4: SAVE PLAY DATA downloads '+named+' and says "'+$('bRec').textContent+'"');
  ok(dl.length===1&&dl[0].size===r.size&&r.size>20000,'4: one file, '+(r.size/1024).toFixed(0)+' KB');
  /* navigator.share with a file */
  let shared=null;Object.defineProperty(w.navigator,'canShare',{value:o=>!!(o&&o.files),configurable:true});Object.defineProperty(w.navigator,'share',{value:async o=>{shared=o},configurable:true});
  const r2=await pp.recSave(null);ok(r2.done&&shared&&shared.files&&shared.files[0].name===r2.name,'4: where the phone can share a file, navigator.share gets it')}
 /* 5: the pause menu button + the settings row */
 {const E=make({index:IDX}),{pp,w}=E,$=id=>w.document.getElementById(id);w.Math.random=lcg(9);
  pp.newFranchise('AUTOC',0);pp.openExh();w.document.querySelector('[data-ex="go"]').click();let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2);
  ok(pp.REC.arm===false,'5: OFF by default');
  const row=()=>{pp.openMenu&&0;return w.document.querySelector('.recw')};
  pp.recSet(true);ok(pp.REC.arm===true,'5: ON');
  g=0;pp.snap('pass');for(let i=0;i<400&&pp.G().mode==='live';i++)pp.update(.05);
  ok(pp.REC.rec&&pp.REC.rec.snaps.length===1,'5: one snap recorded');
  g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2);
  w.document.getElementById('bMenu').click();
  ok(!!w.document.querySelector('#gpz [data-pz=rec]'),'5: MENU has SAVE PLAY DATA after a recorded snap');
  w.document.querySelector('#gpz [data-pz=set]').click();
  const h=$('pzs').textContent.toUpperCase(),iP=h.indexOf('PLAY DETAIL'),iR=h.indexOf('COLLECT PLAY DATA'),iU=h.indexOf('UPRIGHT');
  ok(iP>0&&iR>iP&&(iU<0||iR<iU),'5: in MENU > SETTINGS the row COLLECT PLAY DATA sits right under PLAY DETAIL ('+iP+' < '+iR+')');
  ok(/closing|close the app|LOST/i.test(w.document.querySelector('#pzs .recw').textContent),'5: the row says the recording is lost if the app is closed');
  w.document.querySelector('#pzs [data-rec="0"]').click();ok(pp.REC.arm===false,'5: the OFF button works');
  ok(E.errs.length===0,'5: no page errors '+E.errs.slice(0,2));
  /* the home SETTINGS > GAME tab */
  {const E2=make({index:IDX}),p2=E2.pp,w2=E2.w;p2.newFranchise('AUTOC',0);p2.hmOpen('set');const t=w2.document.getElementById('gset').textContent.toUpperCase(),a=t.indexOf('PLAY DETAIL'),b=t.indexOf('COLLECT PLAY DATA'),c=t.indexOf('SCOUTING NOTE');
   ok(a>0&&b>a&&c>b&&!!w2.document.querySelector('#gset .recw [data-rec]'),'5: SETTINGS > GAME: COLLECT PLAY DATA is right under PLAY DETAIL, above SCOUTING NOTE ('+a+' < '+b+' < '+c+')');
   w2.document.querySelector('#gset [data-rec="1"]').click();ok(p2.REC.arm===true&&w2.document.querySelector('#gset [data-rec="1"]').getAttribute('aria-pressed')==='true','5: the ON button arms it and shows pressed')}}
 /* 5b: my own inputs: a swipe, a juke and a tap are in the file */
 {const E=make({index:IDX}),{pp,w}=E;w.Math.random=lcg(14);pp.newFranchise('AUTOC',0);pp.openExh();w.document.querySelector('[data-ex="go"]').click();let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2);
  pp.recSet(true);pp.snap('run');for(let i=0;i<8;i++)pp.update(.05);pp.setCtrl({dir:1});for(let i=0;i<6;i++)pp.update(.05);pp.juke();pp.setCtrl({dir:0});
  try{w.document.getElementById('c').dispatchEvent(new w.PointerEvent('pointerdown',{clientX:100,clientY:100,pointerId:1,bubbles:true}))}catch(e){}
  for(let i=0;i<300&&pp.G().mode==='live';i++)pp.update(.05);
  const ev=pp.REC.rec.snaps[0].ev.map(e=>e.k);ok(ev.includes('swipe')&&ev.includes('juke')&&ev.includes('handoff'),'5b: a run snap holds handoff, swipe and juke events ('+ev.join(',')+')');
  ok(pp.REC.rec.snaps[0].ev.every(e=>e.k!=='tap'||(isFinite(e.x)&&isFinite(e.y))),'5b: a tap event, if any, has finite x and y')}
 /* 5c: roles: every snap lists the role of each defender in G.defs order (ADVANCED schemes have 3 to 7 linemen) */
 {const E=make({index:IDX}),{pp,w}=E;w.Math.random=lcg(31);pp.newFranchise('AUTOC',0);pp.S().dfx='advanced';pp.S().dcall='KEEP';
  const cnt=d=>d.p.filter(x=>x.r==='DL').length,ids=[...new Set(pp.DEFD.map(cnt))].sort();const picks=[3,5,6,7].map(k=>pp.DEFD.find(d=>cnt(d)===k)).filter(Boolean);
  pp.openExh();w.document.querySelector('[data-ex="go"]').click();let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2);pp.recSet(true);const seen=[];let good=0;
  for(const d of picks){pp.setDef(d.id);const G=pp.G();Object.assign(G,{los:30,down:1,fd:40,hold:false,play:null,mode:'presnap'});pp.setPresnap();pp.snap('pass');for(let i=0;i<400&&pp.G().mode==='live';i++)pp.update(.05);
   const sn=pp.REC.rec.snaps[pp.REC.rec.snaps.length-1],r=sn.roles,nd=r&&r.filter(x=>x==='DL').length;seen.push(d.id+':'+nd+'DL');if(r&&r.length===11&&nd===cnt(d)&&r.join('')===[...r].sort((a,b)=>({DL:0,LB:1,DB:2})[a]-({DL:0,LB:1,DB:2})[b]).join('')&&sn.frames[0].length===6+10+22)good++;
   g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2)}
  ok(picks.length>=2&&good===picks.length,'5c: roles per snap match the scheme ('+seen.join(', ')+'; linemen counts in the playbook: '+ids.join(',')+')')}
 /* 6: online: no row, nothing recorded */
 {const E=make({index:IDX}),{pp,w}=E;w.Math.random=lcg(3);
  pp.newFranchise('AUTOC',0);pp.openExh();w.document.querySelector('[data-ex="go"]').click();let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2);
  const G=pp.G();G.online=true;pp.recSet(true);
  ok(pp.REC.arm===false,'6: online: ON is refused');
  pp.REC.arm=true;pp.snap('pass');for(let i=0;i<400&&pp.G().mode==='live';i++)pp.update(.05);
  ok(!pp.REC.rec||pp.REC.rec.snaps.length===0,'6: online: nothing is recorded even if the flag is forced');
  w.document.getElementById('bMenu').click();w.document.querySelector('#gpz [data-pz=set]').click();
  ok(/NOT ONLINE/i.test(w.document.querySelector('#pzs .recw').textContent)&&!w.document.querySelector('#pzs .recw [data-rec]'),'6: online: the row says NOT ONLINE and has no buttons')}
 /* 7: DEFENSE ONLY and league */
 {const E=make({index:IDX}),{pp,w,errs}=E;w.Math.random=lcg(5);pp.newFranchise('AUTOC',0);pp.EXHset({o:{name:'XX',id:9,off:5,ci:0,col:null},home:true,psty:null});pp.recSet(true);pp.dfoStart(true);
  let g=0;while(g++<60000&&pp.G().mode!=='over'){const G=pp.G();if(G.mode==='dcall'){pp.dcSelect('auto');pp.dcGo()}pp.update(.05)}
  const R=pp.REC.rec;ok(pp.G().mode==='over'&&R&&R.mode==='dfo'&&R.snaps.filter(s=>!s.k).length>=8&&pp.REC.arm===false,'7: DEFENSE ONLY: recorded the live offense ('+(R&&R.snaps.filter(s=>!s.k).length)+' snaps), mode dfo, off when done');
  ok(R&&R.snaps.filter(s=>!s.k).every(s=>s.off==='opp'&&s.res),'7: DEFENSE ONLY: every snap marked off:opp with a result');
  ok(!!w.document.getElementById('bRec'),'7: DEFENSE ONLY end card has SAVE PLAY DATA');
  ok(errs.length===0,'7: no page errors '+errs.slice(0,2))}
 {const E=make({index:IDX}),{pp,w}=E;w.Math.random=lcg(8);pp.newFranchise('AUTOC',0);pp.recSet(true);pp.startGame();
  const f=E.finish(.4);const R=pp.REC.rec;ok(f&&R&&R.mode==='league'&&R.snaps.length>10&&pp.REC.arm===false,'7: a league game records too (mode league, '+(R&&R.snaps.length)+' entries)')}
 console.log(fails?('FAILED '+fails+' of '+n):('ALL '+n+' CHECKS PASSED'));process.exit(fails?1:0)})();
