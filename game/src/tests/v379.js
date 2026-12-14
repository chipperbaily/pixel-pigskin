/* v3.79 (Dec 11, 2026) READING THE RUN: the box count and the tendency tip before a run (they fade, SHOW TIPS AGAIN brings them back), and the slant's result in the recap (always).
   usage: NODE_PATH=/tmp/nm/node_modules node v379.js   (SHOTS=1 saves /tmp/v379-844.png and /tmp/v379-390.png) */
const {chromium}=require('playwright');const fs=require('fs');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
(async()=>{
 const src=fs.readFileSync('/home/claude/pp/index.html','utf8');ok(/APP_VERSION="(?:[4-9]\.\d\d|3\.(?:79|[89]\d))"/.test(src),'0: version 3.79 or newer');
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const mk=async(W,H)=>{const c=await b.newContext({viewport:{width:W,height:H},hasTouch:true,isMobile:true});await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.removeItem('pixelPigskin.hints')});
  const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));await p.goto('file:///home/claude/pp/index.html');await p.waitForFunction(()=>window.__pp);
  await p.evaluate(()=>{const pp=window.__pp;pp.newFranchise('AUTOC',0);pp.openExh();document.querySelector('[data-ex="go"]').click();let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2)});return{c,p,errs}};
 const {c,p,errs}=await mk(844,390);
 const r=await p.evaluate(()=>{const pp=window.__pp,G=pp.G(),S=pp.S(),idx=nm=>S.plays.findIndex(q=>q.name===nm),out={},HNB=pp.HNB();
  const call=(nm,bd,fl)=>{G.mode='presnap';G.play=null;G.bd=bd;G.flip=!!fl;pp.formation();pp.cdSet(idx(nm));pp.applyCall()};
  const D=pp.DEFDS(),byName=n=>D.find(d=>d.name===n);
  /* 1 the counts against COVER 2 and 46 BEAR from each hash (the same box the blocking uses) */
  out.counts=[];for(const dn of['COVER 2','46 BEAR'])for(const bd of[-6,0,6]){call('DIVE',bd);G.def=byName(dn);G.look=null;pp.alignDef();
   const by=G.qb.y,box=G.defs.filter(d=>d.x-G.los<=6&&Math.abs(d.y-by)<=11),b=pp.rbBox(G.defs,G.los,by,pp.FLIPG(),6,11);
   out.counts.push({dn,bd,n:b.n,l:b.l,r:b.r,want:box.length,sum:b.l+b.r+box.filter(d=>Math.abs(d.y-by)<1e-6).length})}
  /* where it draws: only on a run with markers, never on a pass, in DEFENSE ONLY or the guided drive */
  const drawn=()=>{pp.hnx0();HNB.box=false;pp.drawRunRead();return HNB.box};
  call('DIVE',0);out.run=drawn();call('CORNER POST',0);out.pass=drawn();call('DIVE',0);G.dfo={};out.dfo=drawn();delete G.dfo;call('DIVE',0);G.tut=1;out.tut=drawn();delete G.tut;call('QB SNEAK',0);out.sneak=drawn();
  /* fading: full for 6 run snaps, half through 10, then gone; SHOW TIPS AGAIN brings it back */
  const str=[];for(let i=0;i<12;i++){call('DIVE',0);pp.update(0);str.push(pp.hnStrN('box',6,10));pp.hnx0();HNB.box=false;pp.drawRunRead();G.slantForce=0;pp.snap('run');delete G.slantForce;G.mode='presnap';G.play=null}
  out.fade=str;pp.hnReset();out.back=pp.hnStrN('box',6,10);
  /* the tendency line: only after 2 same-side runs */
  const tend=rs=>{pp.PC.rsd=rs;call('DIVE',0);pp.hnx0();HNB.tend=false;pp.drawRunRead();return HNB.tend};
  out.t0=tend([]);out.t1=tend([1,-1]);out.t2=tend([-1,1,1]);out.t3=tend([0,0]);out.side=pp.rsdSide([1,1],false);out.sideF=pp.rsdSide([1,1],true);
  /* the recap line: a forced slant into the run, away from it, none for a SNEAK; and the defense-side words */
  const runRc=(nm,gi,sl,dfo)=>{call(nm,0);if(gi!=null)pp.gapSet(gi);const sd=nm==='QB SNEAK'?0:Math.sign(G.rn.hole.y-G.qb.y);G.slantForce=sl==='into'?sd:sl==='away'?-sd:0;if(dfo)G.dfo={};pp.snap('run');delete G.slantForce;let k=0;while(G.mode==='live'&&k++<3000)pp.update(.03);const L=pp.rcLines(G.recap);if(dfo)delete G.dfo;return L};
  out.into=runRc('DIVE',1,'into');out.away=runRc('DIVE',1,'away');out.none=runRc('DIVE',1,null);out.sneakRc=runRc('QB SNEAK',null,'into');
  out.dInto=pp.rcLines({kind:'run',def:'COVER 2',gain:2,dir:'LEFT',why:'SLANT INTO',dview:1});out.dAway=pp.rcLines({kind:'run',def:'COVER 2',gain:6,dir:'LEFT',why:'SLANT AWAY',dview:1});
  out.three=pp.rcLines({kind:'run',def:'COVER 2',gain:6,dir:'LEFT',by:'LB',why:'SLANT AWAY'});
  call('DIVE',0);return out});
 for(const q of r.counts)ok(q.n===q.want&&q.sum===q.n,'1: '+q.dn+' from hash '+q.bd+': BOX '+q.n+' · LEFT '+q.l+' | RIGHT '+q.r+' (the blocking box holds '+q.want+')');
 ok(r.counts.find(q=>q.dn==='46 BEAR').n>r.counts.find(q=>q.dn==='COVER 2').n,'1b: 46 BEAR shows a bigger box than COVER 2');
 ok(r.run&&!r.pass&&!r.dfo&&!r.tut&&!r.sneak,'2: the box line shows on a run with gap markers; never on a pass, in DEFENSE ONLY, in the guided drive or on a QB SNEAK (no gaps)');
 ok(JSON.stringify(r.fade)==='[1,1,1,1,1,1,0.5,0.5,0.5,0.5,0,0]'&&r.back===1,'3: it fades (full 6 run snaps, half through 10, then gone: '+r.fade.join(',')+') and SHOW TIPS AGAIN brings it back');
 ok(!r.t0&&!r.t1&&r.t2&&!r.t3,'4: the tendency line shows only after 2 same-side runs');
 ok(r.side!==r.sideF,'4b: its LEFT/RIGHT follows the drive direction ('+r.side+' / '+r.sideF+' when driving the other way)');
 ok(r.into.includes('Their line slanted into your run.'),'5: into the slant: '+JSON.stringify(r.into));
 ok(r.away.includes('Their line slanted away. Good call.'),'5b: away from it: '+JSON.stringify(r.away));
 ok(!r.none.some(s=>/SLANT/.test(s))&&!r.sneakRc.some(s=>/SLANT/.test(s)),'5c: no line with no slant, none on a QB SNEAK');
 ok(r.dInto.includes('Your slant guessed right.')&&r.dAway.includes('Your slant guessed wrong.'),'6: the defense side reads YOUR SLANT GUESSED RIGHT / WRONG');
 ok(r.three.length===3&&r.three[2]==='Their line slanted away. Good call.','6b: at most 3 lines; the slant line is the third ('+JSON.stringify(r.three)+')');
 const ol=fs.readFileSync('/home/claude/pp/ol.js','utf8');ok(/c\.dview=1;G\.recap=c/.test(ol),'7: online, the defense phone reads the slant from the recap that already travels (the why field) and words it as the defender');
 if(process.env.SHOTS){await p.evaluate(()=>{const pp=window.__pp;pp.hnReset();pp.PC.rsd=[1,1]});await p.waitForTimeout(400);await p.screenshot({path:'/tmp/v379-844.png'});
  const u=await mk(390,844);await u.p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/PLAY UPRIGHT/.test(x.textContent)&&x.getBoundingClientRect().width);if(b)b.click()});await u.p.waitForTimeout(300);await u.p.evaluate(()=>{window.__pp.PC.rsd=[1,1];const pp=window.__pp,G=pp.G(),S=pp.S();G.mode='presnap';pp.cdSet(S.plays.findIndex(q=>q.name==='DIVE'));pp.applyCall()});await u.p.waitForTimeout(400);await u.p.screenshot({path:'/tmp/v379-390.png'});await u.c.close()}
 ok(errs.length===0,'8: no page errors ('+errs.slice(0,2).join(' | ')+')');
 await b.close();console.log(fails?`${fails} of ${n} FAILED`:`all ${n} passed`);process.exit(fails?1:0)})();
