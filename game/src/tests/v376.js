/* v3.76 (Dec 11, 2026) DEFENSIVE LINE SLANTS: the line steps toward G.slant at the snap; runs into it are stuffed, runs away from it find room; a slant costs a little against a pass.
   The computer slants toward my habit; DEFENSE ONLY and the online defense phone get a SLANT chip; online the slant rides on the call.
   usage: NODE_PATH=/tmp/nm/node_modules node v376.js */
const {chromium}=require('playwright');const fs=require('fs');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
(async()=>{
 const src=fs.readFileSync('/home/claude/pp/index.html','utf8');ok(/APP_VERSION="(?:[4-9]\.\d\d|3\.(?:7[6-9]|[89]\d))"/.test(src),'0: version 3.76 or newer');
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1')});
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));await p.goto('file:///home/claude/pp/index.html');await p.waitForFunction(()=>window.__pp);
 await p.evaluate(()=>{const pp=window.__pp;pp.newFranchise('AUTOC',0);pp.openExh();document.querySelector('[data-ex="go"]').click();let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2)});
 const r=await p.evaluate(()=>{const pp=window.__pp,G=pp.G(),S=pp.S(),idx=nm=>S.plays.findIndex(q=>q.name===nm),out={},R0=Math.random;
  const call=(nm,bd)=>{G.mode='presnap';G.play=null;G.bd=bd;G.flip=false;pp.formation();pp.cdSet(idx(nm));pp.applyCall()};
  const fixed=f=>{Math.random=()=>.5;try{return f()}finally{Math.random=R0}};
  /* one DIVE to gap gi with a forced slant: the DL blocks' hold, the LB waits, the line's slide, G.slant after the snap */
  const dive=(gi,sl)=>fixed(()=>{call('DIVE',0);pp.gapSet(gi);G.slantForce=sl;const side=Math.sign(G.rn.hole.y-G.qb.y);const y0=G.dl.map(d=>d.y);pp.snap('run');delete G.slantForce;
   const o={side,after:G.slant,lbw:G.lb.map(d=>d.wait),slm:G.dl.map(d=>d.slm),maxStep:0};let prev=G.dl.map(d=>d.y);
   for(let i=0;i<8;i++){pp.update(.05);G.dl.forEach((d,j)=>{o.maxStep=Math.max(o.maxStep,Math.abs(d.y-prev[j]))});prev=G.dl.map(d=>d.y)}
   o.moved=G.dl.map((d,j)=>d.y-y0[j]);
   for(let i=0;i<14;i++)pp.update(.05);
   const P=G.play;o.hold=P&&P.blk?P.blk.filter(k=>G.dl.includes(k.d)&&k.st>=1).map(k=>k.hold):[];return o});
  out.none=dive(1,0);const sd=out.none.side;out.into=dive(1,sd);out.away=dive(1,-sd);
  /* pass: the sack clock */
  const pass=sl=>fixed(()=>{call('CORNER POST',0);G.slantForce=sl;pp.snap('pass');delete G.slantForce;return{T:G.play.T,after:G.slant}});
  out.p0=pass(0);out.p1=pass(1);
  /* the computer's pick: 200 seeded calls, my last 2 runs to the right */
  {let s=7;const rr=()=>{s=(s*16807)%2147483647;return s/2147483647};let sl=0,tw=0;
   for(let i=0;i<200;i++){const v=pp.slantPick({down:1,need:10,los:30,clock:500,qLen:90,half:false,ot:false,me:0,op:0,rsd:[0,1,1],hard:false},rr);if(v){sl++;if(v===1)tw++}}
   out.pick={sl,tw};
   let late=0;for(let i=0;i<50;i++)if(pp.slantPick({down:1,need:10,los:30,clock:100,qLen:90,half:true,ot:false,me:0,op:7,rsd:[1,1],hard:false},rr))late++;out.late=late;
   let rare=0;for(let i=0;i<400;i++)if(pp.slantPick({down:2,need:9,los:30,clock:500,qLen:90,half:false,ot:false,me:0,op:0,rsd:[],hard:false},rr))rare++;out.rare=rare/400;
   let hard=0,hn=0;for(let i=0;i<200;i++){const v=pp.slantPick({down:1,need:10,los:30,clock:500,qLen:90,half:false,ot:false,me:0,op:0,rsd:[1,-1,1],hard:true},rr);if(v){hn++;if(v===1)hard++}}out.hard={hard,hn};
   let easy=0,en=0;for(let i=0;i<200;i++){const v=pp.slantPick({down:1,need:10,los:30,clock:500,qLen:90,half:false,ot:false,me:0,op:0,rsd:[1,-1,1],hard:false},rr);if(v){en++;if(v===1)easy++}}out.easy={easy,en}}
  /* my runs feed PC.rsd */
  fixed(()=>{call('DIVE',0);pp.gapSet(3);pp.snap('run')});out.rsd=(pp.PC.rsd||[]).slice(-1)[0];
  return out});
 const avg=a=>a.reduce((s,x)=>s+x,0)/Math.max(1,a.length);
 const h0=avg(r.none.hold),hi=avg(r.into.hold),ha=avg(r.away.hold);
 ok(r.into.hold.length>0&&hi<h0-0.05&&ha>h0+0.05,'1: a DIVE into the slant has shorter line blocks ('+hi.toFixed(2)+' s) than no slant ('+h0.toFixed(2)+' s), away from it longer ('+ha.toFixed(2)+' s)');
 ok(r.into.slm.every(x=>x===.6)&&r.away.slm.every(x=>x===1.5)&&r.none.slm.every(x=>x===1),'1b: hold factors x0.6 into, x1.5 away, x1 with no slant');
 ok(r.away.lbw.every((w,i)=>Math.abs(w-r.none.lbw[i]-0.3)<1e-9)&&r.into.lbw.every((w,i)=>Math.abs(w-r.none.lbw[i])<1e-9),'2: linebackers wait 0.3 s more only on a run away from the slant');
 ok(Math.abs(r.p1.T-r.p0.T-0.15)<1e-9,'3: a pass with a slant gives 0.15 s more on the sack clock ('+r.p0.T.toFixed(2)+' -> '+r.p1.T.toFixed(2)+')');
 ok(r.into.after===0&&r.away.after===0&&r.p1.after===0,'4: G.slant is back to 0 after the snap');
 const mv=r.into.moved.map(x=>x*r.into.side),mvN=r.none.moved.map(x=>x*r.into.side);
 ok(r.into.maxStep<=1.2&&avg(mv)-avg(mvN)>0.5,'5: the line slides toward the slant (about '+(avg(mv)-avg(mvN)).toFixed(2)+' yd more than with none), never more than 1.2 yd in a frame (max '+r.into.maxStep.toFixed(2)+')');
 const tw=r.pick.tw/r.pick.sl;ok(r.pick.sl>60&&r.pick.sl<125&&tw>0.55&&tw<0.75,'6: the computer slants on '+r.pick.sl+' of 200 likely-run calls (45%), toward my last 2 runs\' side '+Math.round(tw*100)+'% of the time');
 ok(r.late===0,'6b: never in the last 2 minutes of a half when my offense trails');
 ok(r.rare>0.1&&r.rare<0.2,'6c: 15% on other downs ('+Math.round(r.rare*100)+'%)');
 ok(r.hard.hard/r.hard.hn>0.55&&Math.abs(r.easy.easy/r.easy.en-0.5)<0.12,'6d: the top two levels read 2 of my last 3 runs ('+Math.round(r.hard.hard/r.hard.hn*100)+'% toward), lower levels guess ('+Math.round(r.easy.easy/r.easy.en*100)+'%)');
 ok(r.rsd===1||r.rsd===-1,'6e: my runs are remembered by side (PC.rsd)');
 /* the chip: DEFENSE ONLY shows it on the CALL IT row; it resets; a simulated drive has none */
 const ch=await p.evaluate(async()=>{const pp=window.__pp,w=ms=>new Promise(r=>setTimeout(r,ms)),o={},G=pp.G();
  G.dfo={};G.mode='presnap';pp.dcAsk(30);await w(80);const e=document.getElementById('dcs'),go=e.querySelector('.dcbar [data-dc=go]'),chip=e.querySelector('.dcsl');
  o.chip=!!chip;o.btns=chip?[...chip.querySelectorAll('[data-dsl]')].map(x=>x.textContent):[];o.none=chip?chip.querySelector('[data-dsl="0"]').getAttribute('aria-pressed'):null;
  o.row=chip&&go?Math.abs(chip.getBoundingClientRect().top+chip.getBoundingClientRect().height/2-(go.getBoundingClientRect().top+go.getBoundingClientRect().height/2))<4:false;
  o.goB=go.getBoundingClientRect().bottom<=innerHeight+1;
  e.querySelector('[data-dsl="1"]').click();o.set=pp.DC().sl;
  pp.dcAsk(30);await w(50);o.reset=pp.DC().sl;
  delete G.dfo;pp.dcAsk(30);await w(50);o.sim=!!document.querySelector('#dcs .dcsl');pp.DC().on=false;pp.show(null);return o});
 ok(ch.chip&&ch.btns.length===3&&ch.btns[1]==='NONE'&&ch.none==='true','7: DEFENSE ONLY: the SLANT chip ('+ch.btns.join(' · ')+'), NONE by default');
 ok(ch.row&&ch.goB,'7b: the chip sits on the CALL IT row at 844 x 390; CALL IT stays on screen');
 ok(ch.set===1&&ch.reset===0,'7c: a pick sticks for the snap and resets on the next pick screen');
 ok(ch.sim===false,'7d: no chip for a simulated drive (it has no snaps)');
 /* online: the slant rides on the call, as one letter; the offense phone decodes it and shows nothing */
 const on=await p.evaluate(()=>{const pp=window.__pp;return{e:[pp.slEnc('c2',-1),pp.slEnc('t2mint',1),pp.slEnc('c4',0)],d:[pp.slDec('c2L'),pp.slDec('t2mintR'),pp.slDec('c4'),pp.slDec('')]}});
 ok(JSON.stringify(on.e)==='["c2L","t2mintR","c4"]'&&on.d[0].id==='c2'&&on.d[0].sl===-1&&on.d[1].id==='t2mint'&&on.d[1].sl===1&&on.d[2].sl===0&&on.d[3].id==='','8: online the call carries the slant ("c2L", "t2mintR"); it fits the room\'s 8 letters, so no rules change');
 const ol=fs.readFileSync('/home/claude/pp/ol.js','utf8');
 ok(/slDec\(d\.pk&&d\.pk\.s===st\.s/.test(ol)&&/OL\.sl=pd\.sl/.test(ol)&&/d=slEnc\(d0,DC\.sl\|0\)/.test(ol),'8b: the defense phone sends it, the offense phone decodes it into OL.sl (the scheme stays DEFFORCE)');
 const off=await p.evaluate(()=>/SLANT/i.test((document.getElementById('hud')||{}).innerText||'')||!!document.querySelector('#gpz .dcsl'));ok(!off,'8c: the offense screen shows no slant before the snap');
 ok(/sn\.sl=G\.slant\|0/.test(src)&&/SLANTS: CALLED /.test(src),'9: rec.js keeps sn.sl; the USAGE report has SLANTS: CALLED n (MINE m)');
 ok(errs.length===0,'10: no page errors ('+errs.slice(0,2).join(' | ')+')');
 await b.close();console.log(fails?`${fails} of ${n} FAILED`:`all ${n} passed`);process.exit(fails?1:0)})();
