/* v3.81 (Dec 11, 2026) READ OPTION: the QB reads the unblocked end at the mesh; a tap on the QB keeps it.
   usage: NODE_PATH=/tmp/nm/node_modules node v381.js */
const {chromium}=require('playwright');const fs=require('fs');const PPV=require('./ver.js');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
(async()=>{
 const src=fs.readFileSync('/home/claude/pp/index.html','utf8');ok(PPV.ver('3.81').test(src)&&PPV.sw('151').test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'0: version 3.81, sw.js pp-v151');
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const page=async(W,H,extra)=>{const c=await b.newContext({viewport:{width:W,height:H},hasTouch:true,isMobile:true});await c.addInitScript(`localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');`+(extra||''));
  const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));await p.goto('file:///home/claude/pp/index.html');await p.waitForFunction(()=>window.__pp);await p.evaluate(()=>__pp.pxAll&&__pp.pxAll());   /* #833: this test is about the plays themselves, also those that are not on PIXEL for now */
 
  await p.evaluate(()=>{const pp=window.__pp;pp.newFranchise('AUTOC',0);pp.openExh();document.querySelector('[data-ex="go"]').click();let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2)});return{p,c,errs}};
 const{p,c,errs}=await page(844,390);
 const r=await p.evaluate(()=>{const pp=window.__pp,G=pp.G(),S=pp.S(),idx=nm=>S.plays.findIndex(q=>q.name===nm),out={},O=pp.OPT();
  const call=(nm,bd,fl)=>{G.mode='presnap';G.play=null;G.bd=bd;G.flip=!!fl;pp.formation();pp.cdSet(idx(nm));pp.applyCall()};
  const seed=k=>{let s=k;Math.random=()=>{s=(s*16807)%2147483647;return s/2147483647}};const R0=Math.random;
  out.inBook=idx('READ OPTION');out.libv=S.libv;out.ds=pp.pcDs(S.plays[idx('READ OPTION')]);
  /* one snap: tap = 'mesh' | 'after' | null; returns what happened */
  const run=(o)=>{call('READ OPTION',o.bd||0,o.fl);G.slantForce=o.sl!=null?o.sl:0;if(o.force!=null)G.optForce=o.force;else delete G.optForce;
   const y0=G.st.ryd;pp.snap('run');delete G.slantForce;delete G.optForce;const P=G.play,res={has:!!P.opt,blk:true,crash:P.opt&&P.opt.crash,tapOk:null,runner:null};if(!P.opt){G.mode='presnap';return res}
   let i=0;while(G.mode==='live'&&i++<500){
    if(o.tap==='mesh'&&P.t>.15&&res.tapOk==null)res.tapOk=pp.optTap();
    pp.update(.03);if(P.blk&&P.blk.some(k=>k.d===P.opt.end))res.blk=false;
    if(P.opt.done&&res.runner==null){res.runner=P.runner===G.qb?'QB':P.runner===G.recs[3]?'RB':'?';if(o.tap==='after')res.tapOk=pp.optTap()}}
   res.gain=G.st.ryd-y0;res.keep=P.opt.keep;G.mode='presnap';return res};
  try{
   seed(11);
   out.give=run({});out.keep=run({tap:'mesh'});out.after=run({tap:'after'});
   /* the QB gets the rushing stats on a keep */
   {const qn=S.names.qb,a0=pp.PLR(qn).att|0;const k=run({tap:'mesh',force:1});out.qbAtt=(pp.PLR(qn).att|0)-a0;out.qbKeep=k.runner}
   /* 100 seeded snaps each way */
   const avg=(o,N)=>{let s=0,blk=true,has=0;const gs=[];for(let i=0;i<N;i++){G.los=25;G.down=1;G.fd=35;const x=run(Object.assign({bd:[-6,0,6][i%3]},o));if(x.has){has++;s+=x.gain;gs.push(x.gain+(x.runner||''));if(!x.blk)blk=false}}return{m:s/Math.max(1,has),blk,has,gs:gs.slice(0,12)}};
   seed(21);out.cK=avg({force:1,tap:'mesh'},100);seed(21);out.cG=avg({force:1},100);
   seed(31);out.hG=avg({force:0},100);seed(31);out.hK=avg({force:0,tap:'mesh'},100);
   /* the slant toward the RB's side (the hole's side) raises the crash rate */
   const crash=sl=>{let c=0,t=0;for(let i=0;i<120;i++){call('READ OPTION',0);const s=Math.sign(G.rn.hole.y-G.qb.y)||1;G.slantForce=sl*s;pp.snap('run');delete G.slantForce;const P=G.play;if(P.opt){t++;if(P.opt.crash)c++}G.mode='presnap'}return c/Math.max(1,t)};
   seed(41);out.crTo=crash(1);seed(41);out.crAway=crash(-1);seed(41);out.cr0=crash(0);
   /* FLIP */
   seed(51);out.flip=run({fl:true,tap:'mesh',force:1});
   /* the computer's QB reads (optStep with DEFENSE ONLY's G.dfo) */
   {const d0=G.dfo,lb0=G.lb;let kc=0,gh=0;G.dfo={sel:null};
    for(let i=0;i<1000;i++){const e={x:0,y:0,vx:0,vy:0,wait:0,blkd:1},cr=i%2===0,P={t:1,opt:{end:e,rb:{},s:1,crash:cr,done:false,ai:(i*0.6180339)%1,kh:{x:0,y:0}},rn:{hole:{x:0,y:0}}};pp.optStep(P,.03);if(cr&&P.opt.keep)kc++;if(!cr&&!P.opt.keep)gh++}
    G.dfo=d0;out.ai={kc:kc/500,gh:gh/500,want:pp.OPT_AI(5),l1:pp.OPT_AI(1),l10:pp.OPT_AI(10)}}
   /* suggestions, the computer's offense mix, recap lines, drawing */
   {const seen=new Set();G.down=1;G.fd=G.los+2;for(let k=0;k<6;k++){G.nrun=k;pp.sugTop3().forEach(c=>seen.add(c.p.name))}out.sugSeen=[...seen];G.down=3;G.fd=G.los+1;G.nrun=4;out.sug1=pp.sugTop3().map(c=>c.p.name);G.down=1;G.fd=G.los+10}
   {const m={};for(let i=0;i<2000;i++){const q=pp.dfoRunPlay();m[q.name]=(m[q.name]||0)+1}out.mix=m}
   out.rc=['KC','GH','GC','KH'].map(k=>pp.rcLines({kind:'run',gain:4,dir:'LEFT',opt:k}));
   {const cv=document.createElement('canvas');cv.width=100;cv.height=76;let t=true;try{pp.thumb(cv,S.plays[idx('READ OPTION')]);call('READ OPTION',0);pp.drawRunX(.5,true)}catch(e){t=String(e)}out.draw=t}
  }finally{Math.random=R0}
  return out});
 ok(r.inBook>=0&&r.libv>=10&&/reads the end/.test(r.ds),'1: the book has READ OPTION (libv '+r.libv+'): "'+r.ds+'"');
 ok(r.give.has&&r.give.runner==='RB'&&r.give.blk,'2: no tap: the RB carries; the read end is not blocked');
 ok(r.keep.tapOk===true&&r.keep.runner==='QB','3: a tap during the mesh: the QB keeps it');
 ok(r.after.runner==='RB'&&r.after.tapOk===false,'4: a tap after the mesh does nothing');
 ok(r.qbAtt===1&&r.qbKeep==='QB','5: the keep is a QB rush in the stats (att +1)');
 ok(r.cK.blk&&r.cG.blk&&r.hG.blk&&r.hK.blk,'6: the read end is never in p.blk (400 snaps)');
 ok(r.cK.m>r.cG.m,'7: end crashes: keep '+r.cK.m.toFixed(2)+' > give '+r.cG.m.toFixed(2)+' yards a carry ('+r.cK.has+' snaps)');
 ok(r.hG.m>r.hK.m,'8: end stays home: give '+r.hG.m.toFixed(2)+' > keep '+r.hK.m.toFixed(2)+' yards a carry ('+r.hG.has+' snaps)');
 ok(r.crTo>r.cr0&&r.cr0>r.crAway,'9: the crash rate: slant toward the RB '+Math.round(r.crTo*100)+'%, none '+Math.round(r.cr0*100)+'%, away '+Math.round(r.crAway*100)+'%');
 ok(r.flip.has&&r.flip.runner==='QB','10: FLIP: the read works mirrored');
 ok(Math.abs(r.ai.kc-r.ai.want)<.05&&Math.abs(r.ai.gh-r.ai.want)<.05&&Math.abs(r.ai.l1-.6)<1e-9&&Math.abs(r.ai.l10-.9)<1e-9,'11: the computer keeps on '+Math.round(r.ai.kc*100)+'% of crashes and gives on '+Math.round(r.ai.gh*100)+'% of stays at level 5 (60% at 1, 90% at 10)');
 ok(r.sugSeen.includes('READ OPTION')&&!r.sug1.includes('READ OPTION'),'12: READ OPTION alternates into the short-yardage slot, never at 1 yard to go ('+r.sug1.join(', ')+')');
 const tot=Object.values(r.mix).reduce((a,b)=>a+b,0);ok((r.mix['READ OPTION']||0)/tot>.04&&(r.mix['READ OPTION']||0)/tot<.13,'13: the computer\'s offense calls READ OPTION on normal downs ('+JSON.stringify(r.mix)+')');
 ok(r.rc.every((L,i)=>L.includes(['QB KEPT IT: THE END CRASHED','HANDED OFF: THE END STAYED HOME','HANDED OFF INTO A CRASHING END','KEPT IT INTO A WAITING END'][i])&&L.length<=3),'14: the recap line for each read');
 ok(r.draw===true,'15: the thumbnail and the field arrows draw ('+r.draw+')');
 /* the mesh tip, screenshots */
 for(const[W,H,ex]of[[844,390,''],[1180,820,'']]){   /* v5.41: UPRIGHT PLAY is gone (v4.69, owner); the second size is now the iPad (1180 x 820). An upright phone only shows TURN YOUR PHONE SIDEWAYS. */const pg=W===844?{p,c,errs}:await page(W,H,ex);
  const t=await pg.p.evaluate(async()=>{const pp=window.__pp,G=pp.G(),S=pp.S();localStorage.removeItem('pixelPigskin.hints');pp.hnReset&&pp.hnReset();localStorage.setItem('pixelPigskin.tut','1');
   G.mode='presnap';G.play=null;G.bd=0;pp.formation();pp.cdSet(S.plays.findIndex(q=>q.name==='READ OPTION'));pp.applyCall();G.slantForce=0;G.optForce=1;pp.snap('run');delete G.slantForce;delete G.optForce;
   for(let i=0;i<8;i++)pp.update(.03);await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));return{mesh:!!(G.play.opt&&!G.play.opt.done),hnb:pp.HNB().opt}});
  await pg.p.screenshot({path:`/tmp/v381_mesh_${W}x${H}.png`});
  ok(t.mesh&&t.hnb,`16: ${W} x ${H}: the mesh shows the QB ring and TAP QB TO KEEP (screenshot /tmp/v381_mesh_${W}x${H}.png)`);
  if(W!==844)await pg.c.close()}
 ok(errs.length===0,'17: no page errors ('+errs.slice(0,2).join(' | ')+')');
 await b.close();console.log(fails?`${fails} of ${n} FAILED`:`all ${n} passed`);process.exit(fails?1:0)})();
