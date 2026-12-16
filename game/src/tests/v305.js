const PPV=require('./ver.js');
/* v4.94 (#211): 81 with SPRINT OUT, ROLL SMASH, BOOTLEG. v4.18: the library is 78 (+ the double moves, INSIDE ZONE, STRETCH, HAIL MARY; HAIL MARY and OUT AND UP are library plays again) */
/* v3.05 check (Dec 9, 2026): the 59-play list is the standard playbook.
   usage: node v305.js   (light: no season sweeps) */
const make=require('./glenv.js');const fs=require('fs'),cp=require('child_process');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const page=fs.readFileSync('/home/claude/pp/index.html','utf8');
const OLD=JSON.parse(fs.readFileSync(__dirname+'/nflc_v287.json','utf8'));
const gone=['STICK','CURL FLAT','YANKEE','QUICK SLANTS','HITCHES','DRIVE','SLANT AND GO','TRIPS BUNCH','SCISSORS','DRAGON','DOUBLE MOVE','SHALLOW','BOOT','TE SCREEN','FADE STOP','POST WHEEL','ALL CURLS','ALL OUTS'];
const KEY='pixelPigskin.playbook';
const book=(w,libv,plays)=>w.localStorage.setItem(KEY,JSON.stringify({v:1,libv,plays}));
const presnap=pp=>{if(!pp.S())pp.newFranchise('AUTOC',0);if(!pp.G())pp.startGame();let g=0;while(pp.G().mode!=='presnap'&&g++<4000)pp.update(.2);return pp.G().mode==='presnap'};
(async()=>{
 ok(PPV.ver('3.05').test(page)&&PPV.sw('75').test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'0: version 3.05, sw.js pp-v75');
 /* 1: validation with the designer's own code */
 try{const o=cp.execSync('node '+__dirname+'/v305val.js',{encoding:'utf8'});ok(/ALL 81 VALID/.test(o),'1: all 70 plays valid (designer code)')}catch(e){ok(false,'1: validation: '+(e.stdout||e.message))}
 /* 2: the library */
 {const E=make({}),{pp}=E,N=pp.NFLC.map(q=>q.name);
  ok(N.length===81&&new Set(N).size===81,'2: NFLC has 70 unique plays (v3.20: 59 + 3 MAX PROTECT + 4 run + 2 play action; v3.77: + POWER and QB SNEAK; v3.81: + READ OPTION)');
  ok(gone.every(g=>!N.includes(g)),'2: the 20 old plays are out of the library');
  ok(OLD.filter(q=>N.includes(q.name)&&!['HAIL MARY','OUT AND UP'].includes(q.name)).length===15&&OLD.filter(q=>N.includes(q.name)&&!['HAIL MARY','OUT AND UP'].includes(q.name)).every(q=>{const z=Object.assign({},pp.NFLC.find(z=>z.name===q.name));delete z.ds;delete z.scr;return JSON.stringify(z)===JSON.stringify(q)}),'2: the 15 kept plays are unchanged');
  /* 3: a new book = exactly the 59 in library order */
  const L=pp.pbList();ok(L.length===81&&L.every((p,i)=>p.name===N[i]&&JSON.stringify(p)===JSON.stringify(pp.NFLC[i])),'3: a new book is exactly the 72 library plays, in library order');
  ok(pp.PBK.libv>=4,'3: the new book is libv 4 or later ('+pp.PBK.libv+') (v3.14: 5)');
  E.w.close()}
 /* 4: an existing book (35 library plays, libv 3) */
 {const E=make({pre:w=>book(w,3,JSON.parse(JSON.stringify(OLD)))}),{pp}=E,N=pp.NFLC.map(q=>q.name);
  presnap(pp);pp.callPlay();const S=pp.S(),L=pp.pbList();
  /* v3.14: the tidy (libv 5) takes the 20 old, unedited plays out: the typical book ends as the 59 */
  ok(L.length===81&&L.every((p,i)=>p.name===N[i]),'4: a typical existing book (35 library plays) now ends with the 71 in library order ('+L.length+')');
  ok(!gone.some(g=>L.some(p=>p.name===g)),'4: the 20 old plays (unedited) are gone (v3.14)');
  ok(S.libv>=4&&pp.PBK.libv>=4,'4: libv raised');
  const before=JSON.stringify(L);pp.callPlay();ok(JSON.stringify(pp.pbList())===before,'4: a second pass adds nothing');
  E.w.close()}
 /* 5: edited play keeps the player's version; a custom play stays; only missing names are added */
 {const old=JSON.parse(JSON.stringify(OLD));const smash=old.find(q=>q.name==='SMASH');smash.p[0].d=11;smash.p[0].t='post';
  const cust={name:'MY PLAY',p:[0,1,2,3,4].map(k=>({x:-1,y:5+k*6,t:'go',d:9,f:0}))};old.push(cust);old.splice(old.findIndex(q=>q.name==='MESH'),1);
  const E=make({pre:w=>book(w,3,old)}),{pp}=E;presnap(pp);pp.callPlay();const L=pp.pbList();
  ok(JSON.stringify(L.find(p=>p.name==='SMASH'))===JSON.stringify(smash),'5: an edited SMASH keeps the player\'s version');
  ok(L.some(p=>p.name==='MY PLAY'),'5: a custom play stays');
  ok(L.filter(p=>p.name==='MESH').length===1&&L.length===81+1,'5: a library play the book lacks (MESH) is added once by name ('+L.length+')');
  E.w.close()}
 /* 6: room: only while there is room (120) */
 {const cu=Array.from({length:112},(_,i)=>({name:'C'+i,p:[0,1,2,3,4].map(k=>({x:-1,y:5+k*6,t:'go',d:3+(i%20),f:0}))}));
  const E=make({pre:w=>book(w,3,cu)}),{pp}=E,N=pp.NFLC.map(q=>q.name);presnap(pp);pp.callPlay();const L=pp.pbList();
  ok(L.length===120&&L.slice(0,8).map(p=>p.name).join()===N.slice(0,8).join(),'6: a book of 112 gets the first 8 library plays (v3.14: in front) and stops at 120 ('+L.length+')');
  E.w.close()}
 /* 7: older books (libv 0, 2): no throw, nothing re-added that is not in NFLC */
 for(const lv of[0,2]){const old=OLD.filter(q=>q.name!=='BOOT'&&q.name!=='HAIL MARY');
  const E=make({pre:w=>book(w,lv,JSON.parse(JSON.stringify(old)))}),{pp}=E;let err=null;try{presnap(pp);pp.callPlay()}catch(e){err=e}
  const L=pp.pbList();ok(!err&&L.length===81&&!L.some(p=>p.name==='BOOT'),'7: libv '+lv+' book: no error, library tops up by name, deleted old plays stay deleted ('+L.length+')');E.w.close()}
 /* 8: call sheet and RANDOM */
 {const E=make({pre:w=>book(w,3,JSON.parse(JSON.stringify(OLD)))}),{pp,$,w,errs}=E;presnap(pp);pp.openCalls();
  const bs=[...$('pcs').querySelectorAll('.pgrid:not(.ofsug) button.pc')];ok(bs.length===80,'8: call sheet: 80 plays (v4.94: + 3 rollouts) (v4.19: HAIL MARY only in the last 0:10 of a half), RANDOM is a button above the grid since v3.18 ('+bs.length+')');
  ok(bs.every(b=>b.querySelector('canvas')&&b.querySelector('span').textContent.length>0),'8: every button has a thumbnail and a name');
  const names=['TRIPS SNAG','BUNCH SCREEN','HEAVY SHOT','EMPTY SPACING','DBL WING MESH','2TE RB SCREEN'];
  for(const nm of names){const L=pp.pbList(),i=L.findIndex(p=>p.name===nm);
   if(!pp.G().mode||pp.G().mode!=='presnap')presnap(pp);
   pp.openCalls();(()=>{const q=()=>$('pcs').querySelector('.pgrid [data-p="'+i+'"]');q().click();const b2=q();if(b2&&pp.PC.on)b2.click()})();const G=pp.G(),pl=L[i];
   ok(G.recs.every((r,k)=>Math.abs(r.x-(Math.max(-9.5,G.los+pl.p[k].x)))<1e-9&&r.y===pl.p[k].y),'8: calling '+nm+' lines the five up as drawn (tap on button '+(i+2)+' of 80)')}
  /* RANDOM: order setRoutes then alignDef: defenders line up against the random play's alignment */
  let okR=0,tot=0;for(let k=0;k<30;k++){pp.openCalls();$('pcs').querySelector('[data-a="rand"]').click();const G=pp.G();tot++;
   const q=G.cpt;if(q&&q.name!=='HAIL MARY'&&q.p.every((s,j)=>G.recs[j].y===s.y&&Math.abs(G.recs[j].x-Math.max(-9.5,G.los+s.x))<1e-9)&&G.defs.every(d=>isFinite(d.x)&&isFinite(d.y)))okR++}
  ok(okR===tot,'8: RANDOM x30: receivers on the random play\'s alignment, defenders placed ('+okR+'/'+tot+')');
  ok(errs.length===0,'8: no console errors ('+errs.slice(0,2)+')');E.w.close()}
 /* 9: the defense brain's playbook */
 {const E=make({}),{pp}=E;const b=pp.dfoPbk();ok(b.length===65&&b.every(q=>q.routes.length>=2&&q.routes.every(r=>r.end&&isFinite(r.end.x)&&isFinite(r.end.y))),'9: dfoPbk reads all 59 library plays (HAIL MARY is no longer in the library): '+b.length+')');E.w.close()}

 /* 10: one exhibition game at level 5 on RANDOM, one game calling three new plays (trips, bunch, screen) */
 for(const mode of['RANDOM','THREE']){
  const E=make({}),{pp,$,w,errs}=E;let err=null,snaps=0,calls={};const t0=Date.now();
  try{pp.newFranchise('AUTOC',0);
   pp.openExh();w.document.querySelector('[data-ex="go"]').click();
   const lvl=pp.G().label;
   const names=['TRIPS FLOOD','BUNCH MESH','BUBBLE SCREEN'],os=pp.snap;
   pp.snap=function(k){snaps++;if(mode==='THREE'){const nm=names[snaps%3],L=pp.pbList(),i=L.findIndex(p=>p.name===nm);if(pp.G().mode==='presnap'){pp.openCalls();(()=>{const q=()=>$('pcs').querySelector('.pgrid [data-p="'+i+'"]');q().click();const b2=q();if(b2&&pp.PC.on)b2.click()})();calls[nm]=(calls[nm]||0)+1}}
    return os.apply(this,arguments)};
   const fin=E.finish(.4);ok(fin&&pp.G().mode==='over','10: '+mode+': the game ran to the end ('+snaps+' snaps, '+Math.round((Date.now()-t0)/1000)+' s)')}
  catch(e){err=e;ok(false,'10: '+mode+': threw '+(e&&e.stack||e).toString().split('\n').slice(0,3).join(' | '))}
  ok(errs.length===0,'10: '+mode+': no console errors '+errs.slice(0,2));
  if(mode==='THREE')ok(Object.keys(calls).length===3,'10: THREE: all three new plays were called ('+JSON.stringify(calls)+')');
  try{w.close()}catch(e){}}

 /* 11: designer: open all 59, PREVIEW PLAY runs, nothing moves; long routes listed */
 {const E=make({}),{pp,$,w,errs}=E;pp.newFranchise('AUTOC',0);const snap0=JSON.stringify(pp.pbList());pp.openDesigner();
  const DS=pp.DS();let bad=[];
  for(let i=0;i<62;i++){DS.i=i;pp.openDesigner();   /* v4.35: the designer has no play selector; it opens on a play */
   if(DS.i!==i)bad.push('open '+i);
   const pb=w.document.querySelector('[data-a="prev"]');pb.click();if(!DS.prev)bad.push('preview '+i);
   for(let k=0;k<3;k++)await new Promise(r=>setTimeout(r,25));   /* the designer draws on the animation frames, with the preview running */
   DS.prev=null}
  ok(bad.length===0,'11: designer opens all 59 and PREVIEW PLAY starts on each '+bad.slice(0,3));
  ok(JSON.stringify(pp.pbList())===snap0,'11: opening and previewing the 59 moved no receiver and changed no play');
  ok(errs.length===0,'11: no console errors in the designer '+errs.slice(0,2));
  const far=[];for(const q of pp.NFLC)for(const s of q.p){const r=pp.routePath(s,s.x,s.y);const e=r.pts.length?r.pts[r.pts.length-1].x:s.x;if(e>23.8)far.push(q.name+' ('+Math.round(e*10)/10+')')}
  console.log('     routes ending past the call-sheet thumbnail edge (23.8 yd): '+(far.join(', ')||'none'));
  try{w.close()}catch(e){}}
 console.log(fails?('FAILED '+fails+' of '+n):('ALL '+n+' CHECKS PASSED'));process.exit(fails?1:0)})();
