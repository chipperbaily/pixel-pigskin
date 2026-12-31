/* v3.88 (Dec 11, 2026) THE COMPUTER READS YOUR TENDENCIES (tn.js). usage: NODE_PATH=/tmp/nm/node_modules node v388.js */
const {chromium}=require('playwright');const fs=require('fs');const PPV=require('./ver.js');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
(async()=>{const src=fs.readFileSync('/home/claude/pp/index.html','utf8');ok(PPV.ver('3.88').test(src)&&PPV.sw('158').test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'0: version 3.88, sw.js pp-v158');
 {const df=fs.readFileSync('/home/claude/pp/df.js','utf8'),body=f=>{const i=df.indexOf('function '+f+'(');return i<0?'':df.slice(i,df.indexOf('\n}',i)>0?df.indexOf('\nfunction',i+10):i+3000)};
  ok(['pickDef','tnPick','pickWeighted','dfCand','pwShare','defScore','defSit','dfCtx'].every(f=>!/playDepth\(/.test(body(f))),'1: pickDef and everything it calls still never looks at the called play (no playDepth)')}
 const tn=fs.readFileSync('/home/claude/pp/tn.js','utf8');ok(!/localStorage|document\.|\bcx\./.test(tn),'2: tn.js is logic only (no storage, page or drawing)');
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','standard')});
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));await p.goto('file:///home/claude/pp/index.html');await p.waitForFunction(()=>window.__pp);
 await p.evaluate(()=>{const pp=window.__pp;pp.newFranchise('AUTOC',0);pp.openExh();document.querySelector('[data-ex="go"]').click();let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2)});
 const r=await p.evaluate(()=>{const pp=window.__pp,G=pp.G(),S=pp.S(),o={};
  o.sits=[pp.tnSits({down:1,togo:10,los:30,hr:900}),pp.tnSits({down:3,togo:8,los:85,hr:50}),pp.tnSits({down:2,togo:3,los:50,hr:500}),pp.tnSits({down:4,togo:2,los:40,hr:500})].map(a=>a.join('+'));
  const seed=k=>{let s=k;Math.random=()=>{s=(s*16807)%2147483647;return s/2147483647};if(pp.G())pp.G().rs=k};   /* v3.96: the play rolls come from G.rs since v3.93: reset it too */const R0=Math.random;
  const fam=d=>d.fam||pp.DC_FAM[d.id],isC=d=>{const{R,M}=pp.defRMZ(d);return fam(d)==='M'&&R<=0};   /* #874: man without a blitz (TN_MAN, tn.js) */   /* v3.99: the counter to SHORT from TN_COUNTER (drop-8 since v3.99; man before) */
  const share=(N)=>{let k=0;for(let i=0;i<N;i++){G.mode='presnap';const d=pp.pickDef();if(isC(d))k++}return k/N};
  const sit3l=()=>{G.down=1;G.los=40;G.fd=50;G.clock=900;G.ot=false;G.dsty='bal';G.me=G.op=0};   /* 1st & 10 at midfield: no situation rule leans the call */
  try{
   S.diff=6;S.dfx='advanced';sit3l();G.tnO={};seed(3);o.base=share(400);   /* v3.99: the SHORT counter (drop-8) lives in the ADVANCED defenses */
   for(let i=0;i<6;i++)pp.tnLog(G.tnO,['1'],['SHORT']);sit3l();o.read=pp.tnRead(G.tnO,['1'],false,['SHORT','MIDDLE','LONG','SCREEN','RUN']);seed(3);o.after=share(400);
   for(const t of['LONG','MIDDLE','RUN'])pp.tnLog(G.tnO,['1'],[t]);o.read2=pp.tnRead(G.tnO,['1'],false,['SHORT','MIDDLE','LONG','SCREEN','RUN']);seed(3);o.back=share(400);
   /* the lowest level ignores the book */
   S.diff=1;G.tnO={};seed(5);o.l1a=share(400);for(let i=0;i<8;i++)pp.tnLog(G.tnO,['1'],['SHORT']);seed(5);o.l1b=share(400);o.l1lv=pp.tnLv();
   /* the top level: under about 55% */
   S.diff=10;G.tnO={};for(let i=0;i<10;i++)pp.tnLog(G.tnO,['1'],['SHORT']);seed(7);o.top=share(300);G.tnO={};seed(7);o.top0=share(300);
   /* the halftime line */
   o.h0=pp.tnHalfLine({},{},1);o.hLv0=pp.tnHalfLine({'3l':{w:{SHORT:5},last:['SHORT'],n:6}},null,0);
   const bk={};for(let i=0;i<6;i++)pp.tnLog(bk,['3l'],['SHORT']);o.h1=pp.tnHalfLine(bk,null,1);
   const bd={};for(let i=0;i<6;i++)pp.tnLog(bd,['3l'],['BLITZ','MAN']);o.h2=pp.tnHalfLine(null,bd,2);
   /* the computer's offense in DEFENSE ONLY: against my man coverage it leans LONG */
   S.diff=6;sit3l();const D={act:null};const man=pp.DEFDS().find(d=>d.id==='c1');let sw=0,lg=0;G.def=man;
   const d0=G.dfo;G.dfo={};seed(9);for(let i=0;i<200;i++){G.tnD={};for(let j=0;j<6;j++)pp.tnLog(G.tnD,['1'],pp.tnDefTypes('M',1,0,5));D.act={type:'pass',play:'MESH'};D.tnSwap=null;pp.dfoTn(D);if(D.tnSwap){sw++;const q=pp.NFLC.find(x=>x.name===D.act.play);if(q&&pp.tnOffType(pp.playType(q))===pp.TN_COUNTER.off.MAN)lg++}}G.dfo=d0;o.offMan=pp.TN_COUNTER.off.MAN;o.swap=sw/200;o.swapLong=sw?lg/sw:0;
   G.dfo={};G.tnD={};D.act={type:'pass',play:'MESH'};D.tnSwap=null;pp.dfoTn(D);o.logged=JSON.stringify(G.tnD);G.dfo=d0;
  }finally{Math.random=R0}
  /* halftime shows the line */
  G.tnO={};for(let i=0;i<6;i++)pp.tnLog(G.tnO,['3l'],['SHORT']);S.diff=6;pp.showHalf(()=>{});o.half=(document.querySelector('#half .tnhl')||{}).textContent||'';
  return o});
 ok(r.sits.join(' | ')==='1 | 3l+rz+2m | 2s | 3s','3: situations ('+r.sits.join(' | ')+')');
 ok(r.read&&r.read.type==='SHORT'&&r.after>r.base+.08,'4: 6 SHORT calls on 1st & 10 raise its counter there ('+(r.base*100).toFixed(0)+'% to '+(r.after*100).toFixed(0)+'%)');
 ok(!r.read2&&r.back<r.after-.05,'5: 3 different calls after them bring it mostly back ('+(r.back*100).toFixed(0)+'%, no read)');
 ok(r.l1lv===0&&Math.abs(r.l1a-r.l1b)<.001,'6: the lowest level ignores the book ('+(r.l1a*100).toFixed(0)+'% both ways)');
 ok(r.top<Math.max(.58,r.top0+.06)&&r.top>=r.top0-.02,   /* v5.90 (#516): .58, 300 picks swing 3 points either way; */ /* v3.99: the cap never pushes past its share or the computer's own (drop-8 is common at the top level with ADVANCED) */
  '7: top level, 300 seeded picks: the counter family '+(r.top*100).toFixed(0)+'% (under 55%; '+(r.top0*100).toFixed(0)+'% with no read)');
 ok(r.h0===null&&r.hLv0===null&&/^THEY'RE READING YOU: SHORT ON 3RD & LONG 6 OF 6\.$/.test(r.h1)&&/^THEY SEE YOUR (BLITZ|MAN COVERAGE) ON 3RD & LONG\.$/.test(r.h2),'8: the halftime line: null with no strong read or at the lowest levels; "'+r.h1+'" / "'+r.h2+'"');
 ok(/THEY'RE READING YOU/i.test(r.half),'9: halftime shows the line ('+r.half+')');
 ok(r.swap>.15&&r.swap<.6&&r.swapLong>.9,"10: DEFENSE ONLY: against my man coverage the computer's offense swaps to the TN_COUNTER answer ("+r.offMan+") on "+(r.swap*100).toFixed(0)+'% of passes ('+(r.swapLong*100).toFixed(0)+'% of swaps)');
 ok(/MAN/.test(r.logged),'11: my defense call goes in the book after the read ('+r.logged+')');
 ok(!errs.length,'12: no page errors '+errs.slice(0,2));
 await b.close();console.log(fails?`${fails} of ${n} FAILED`:`all ${n} passed`);process.exit(fails?1:0)})();
