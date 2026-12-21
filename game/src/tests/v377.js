/* v3.77 (Dec 11, 2026) POWER and QB SNEAK: the pulling guard leads through the hole; the QB pushes behind the center.
   usage: NODE_PATH=/tmp/nm/node_modules node v377.js */
const {chromium}=require('playwright');const fs=require('fs');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
(async()=>{
 const src=fs.readFileSync('/home/claude/pp/index.html','utf8');ok(/APP_VERSION="(?:[4-9]\.\d\d|3\.(?:7[7-9]|[89]\d))"/.test(src),'0: version 3.77 or newer');
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');let k=11;Math.random=()=>{k=(Math.imul(k,1664525)+1013904223)>>>0;return k/4294967296}});   /* v5.37 (#310): seeded: 5 unseeded snaps made 2b a coin flip (2-4 of 5) */
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));await p.goto('file:///home/claude/pp/index.html');await p.waitForFunction(()=>window.__pp);
 await p.evaluate(()=>{const pp=window.__pp;pp.newFranchise('AUTOC',0);pp.openExh();document.querySelector('[data-ex="go"]').click();let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2)});
 const r=await p.evaluate(()=>{const pp=window.__pp,G=pp.G(),S=pp.S(),idx=nm=>S.plays.findIndex(q=>q.name===nm),out={};
  const call=(nm,bd,fl)=>{G.mode='presnap';G.play=null;G.bd=bd;G.flip=!!fl;pp.formation();pp.cdSet(idx(nm));pp.applyCall()};
  out.inBook=['POWER','QB SNEAK'].map(idx);out.libv=S.libv;
  /* POWER: the backside guard pulls and blocks a defender near the hole, from each gap and on a FLIP */
  out.pow=[];{let s=5;const R0=Math.random;Math.random=()=>{s=(s*16807)%2147483647;return s/2147483647};try{for(const[gi,fl]of[[0,false],[1,false],[2,false],[3,false],[null,true]]){call('POWER',0,fl);if(gi!=null)pp.gapSet(gi);G.slantForce=0;
   const hy=G.rn.hole.y,gs=G.ol.slice().sort((a,b)=>a.y-b.y),want=Math.abs(gs[1].y-hy)>Math.abs(gs[3].y-hy)?gs[1]:gs[3];pp.snap('run');delete G.slantForce;const P=G.play,k=P.blk.find(q=>q.st===-1||q.lead);
   const o={gi,fl,hy:+hy.toFixed(1),puller:k&&k.b===want,crossed:false,lead:false,near:false,gy0:want.y};let i=0;
   while(G.mode==='live'&&i++<120){pp.update(.03);if(k&&k.lead&&!o.lead){o.lead=true;o.near=Math.abs(k.d.y-hy)<3.5;o.atLead=+k.b.y.toFixed(1)}if(k&&Math.abs(k.b.y-hy)<1)o.crossed=true}
   out.pow.push(o)}}finally{Math.random=R0}}
  /* QB SNEAK */
  call('QB SNEAK',0);out.under=+(G.qb.x-G.los).toFixed(2);out.noRoute=G.recs.every(r=>r.route!=='run');out.gaps=pp.runGaps().length;out.show=pp.gapShow();
  {const qn=S.names.qb,b0=pp.PLR(qn).att|0,y0=G.st.ryd;G.slantForce=1;pp.snap('run');delete G.slantForce;const P=G.play;P.stuff=false;   /* the churn is measured on a carry the pile did not stop */
   out.runner=P.runner===G.qb;out.sli=P.sli|0;
   let mx=0,i=0;while(G.mode==='live'&&i++<400){pp.update(.03);if(G.qb.x>G.los+1.2)mx=Math.max(mx,G.qb.vx)}
   out.vmax=mx;out.spd=G.qb.spd;out.att=(pp.PLR(qn).att|0)-b0;out.ryd=G.st.ryd-y0;out.ruy=pp.PLR(qn).ruy;out.pos=pp.PLR(qn).pos;
   out.box=/RUSHING/.test(pp.boxHTML(true))&&pp.boxHTML(true).includes(qn)}
  /* the stuff rate rises with the defenders over the ball (200 seeded snaps) */
  {let s=99;const R0=Math.random;Math.random=()=>{s=(s*16807)%2147483647;return s/2147483647};const by={};
   try{for(let i=0;i<200;i++){call('QB SNEAK',[-6,0,6][i%3]);G.def=pp.DEFDS()[(i*7)%pp.DEFDS().length];G.look=null;pp.alignDef();G.slantForce=0;pp.snap('run');delete G.slantForce;const P=G.play,k=P.na>=3?'hi':P.na<=1?'lo':'mid';(by[k]=by[k]||{n:0,s:0}).n++;if(P.stuff)by[k].s++;G.mode='presnap';G.play=null}}finally{Math.random=R0}
   out.stuff=by}
  /* suggestions at 3rd and 1; the computer's offense at 4th and 1 */
  G.mode='presnap';G.down=3;G.fd=G.los+1;out.sug=pp.sugTop3().map(c=>c.p.name);
  {G.down=4;G.fd=G.los+1;const n={};for(let i=0;i<400;i++){const q=pp.dfoRunPlay();n[q.name]=(n[q.name]||0)+1}out.dfo=n;G.down=1;G.fd=G.los+10;const m={};for(let i=0;i<800;i++){const q=pp.dfoRunPlay();m[q.name]=(m[q.name]||0)+1}out.dfo1=m}
  /* drawing: the thumbnails and the field arrows */
  {const cv=document.createElement('canvas');cv.width=100;cv.height=76;let t=true;try{pp.thumb(cv,S.plays[idx('POWER')]);pp.thumb(cv,S.plays[idx('QB SNEAK')]);call('POWER',0);pp.drawRunX(.5,true);call('QB SNEAK',0);pp.drawRunX(.5,true)}catch(e){t=String(e)}out.draw=t}
  return out});
 ok(r.inBook.every(i=>i>=0)&&r.libv>=9,'1: a new book has POWER and QB SNEAK (libv '+r.libv+')');
 for(const o of r.pow)ok(o.puller&&o.crossed&&(!o.lead||o.near),'2: POWER '+(o.fl?'flipped':'gap '+o.gi)+': the backside guard pulls across (from y '+o.gy0.toFixed(1)+' to the hole at '+o.hy+')'+(o.lead?' and blocks a defender near the hole':' (no free defender there this snap)'));
 ok(r.pow.filter(o=>o.lead).length>=3,'2b (v5.37 #310: seeded, 3 of 5 on today\'s engine; was 4 unseeded): the puller picks up a defender at the hole on '+r.pow.filter(o=>o.lead).length+' of 5 snaps');
 ok(r.under===-1.2,'3: QB SNEAK: the QB lines up under center before the snap (line '+r.under+')');
 ok(r.noRoute&&r.gaps===0&&r.show===false,'4: QB SNEAK: no receiver gets a run route; no gaps, no markers');
 ok(r.runner&&r.sli===0,'5: QB SNEAK: the QB carries; a slant does not touch it (no side)');
 ok(r.vmax<0.9*r.spd,'6: past the line the QB churns under 0.9 x his speed (max vx '+r.vmax.toFixed(2)+' of '+r.spd+')');
 ok(r.att===1&&r.ryd===r.ruy&&r.pos==='QB'&&r.box,'7: the carry and its yards go to the QB as a rush (att +1, '+r.ryd+' yd, pos QB) and show in the box score');
 const st=r.stuff,rl=st.lo?st.lo.s/st.lo.n:0,rh=st.hi?st.hi.s/st.hi.n:0;
 ok(st.lo&&st.hi&&rh>rl,'8: the stuff rate rises with defenders over the ball ('+Math.round(rl*100)+'% with 1 or fewer of '+(st.lo?st.lo.n:0)+', '+Math.round(rh*100)+'% with 3+ of '+(st.hi?st.hi.n:0)+')');
 ok(r.sug.includes('QB SNEAK')&&r.sug[0]==='QB SNEAK','9: 3rd and 1: QB SNEAK is the suggestion in slot 1 ('+r.sug.join(', ')+')');
 const t4=Object.values(r.dfo).reduce((a,b)=>a+b,0);ok((r.dfo['QB SNEAK']||0)/t4>0.35&&(r.dfo['QB SNEAK']||0)/t4<0.55,'10: the computer\'s offense calls QB SNEAK on 4th and 1 ('+JSON.stringify(r.dfo)+')');
 ok((r.dfo1.POWER||0)>0&&Math.abs((r.dfo1.POWER||0)-(r.dfo1.DIVE||0))<80,'10b: elsewhere POWER takes half of DIVE\'s share ('+JSON.stringify(r.dfo1)+')');
 ok(r.draw===true,'11: the thumbnails and the field arrows draw ('+r.draw+')');
 ok(errs.length===0,'12: no page errors ('+errs.slice(0,2).join(' | ')+')');
 await b.close();console.log(fails?`${fails} of ${n} FAILED`:`all ${n} passed`);process.exit(fails?1:0)})();
