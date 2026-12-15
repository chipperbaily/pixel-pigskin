/* v3.63 (Dec 11, 2026) ONLINE DEFENSE PICTURES: the defense phone's pre-snap overlay (ol.js drawDefOv) uses the defense cards' shapes and colors and the same jobs (dc.js dcJobs).
   usage: NODE_PATH=/tmp/nm/node_modules node v363.js */
const {chromium}=require('playwright');const fs=require('fs');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
(async()=>{
 const src=fs.readFileSync('/home/claude/pp/index.html','utf8');
 ok(/APP_VERSION="(?:[4-9]\.\d\d|3\.(?:6[3-9]|[7-9]\d))"/.test(src),'0: version 3.63 or newer');
 ok(!/function drawDefCard\b/.test(src),'drawDefCard is not in the game');
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1')});
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));await p.goto('file:///home/claude/pp/index.html');await p.waitForFunction(()=>window.__pp);
 const r=await p.evaluate(()=>{const pp=window.__pp;pp.newFranchise('AUTOC',0);pp.openExh();document.querySelector('[data-ex="go"]').click();let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2);
  const G=pp.G(),D=pp.DEFDS();
  /* record every color the overlay strokes or fills */
  const pr=CanvasRenderingContext2D.prototype,used=new Set(),od=Object.getOwnPropertyDescriptor(pr,'strokeStyle'),of=Object.getOwnPropertyDescriptor(pr,'fillStyle');
  let rec=false;
  Object.defineProperty(pr,'strokeStyle',{configurable:true,get(){return od.get.call(this)},set(v){if(rec)used.add(String(v).toLowerCase());od.set.call(this,v)}});
  Object.defineProperty(pr,'fillStyle',{configurable:true,get(){return of.get.call(this)},set(v){if(rec)used.add(String(v).toLowerCase());of.set.call(this,v)}});
  let bad=[],same=0,tot=0;
  for(const d of D){G.dfOv=d;rec=true;try{pp.drawDefOv()}catch(e){bad.push(d.id+': '+e)}rec=false;
   /* at the middle hash with the default offense, the overlay's jobs equal the card's */
   const card=pp.dcSpots(d).rows.map(x=>x[3]);tot++;
   G.bd=0;G.flip=false;pp.formation();G.def=d;G.look=null;try{pp.alignDef()}catch(e){}
   const P=d.p.map((s,i)=>({s,x:G.defs[i]?G.defs[i].x:0,y:G.defs[i]?G.defs[i].y:0}));
   const live=pp.dcJobs(P,pp.defCtx(G.recs,G.los,0,d),G.recs,0);const norm=j=>j[0]==='z'?'z':j;
   if(live.map(norm).join()===card.map(norm).join())same++}
  Object.defineProperty(pr,'strokeStyle',od);Object.defineProperty(pr,'fillStyle',of);
  return{bad,used:[...used],same,tot,n:D.length}});
 ok(r.bad.length===0,'the overlay draws every scheme ('+r.n+') without an error '+r.bad.slice(0,2));
 const card=['#7fe6ff','#c4511f','#c73a3a','#6b5fd0','rgba(110,225,255,.30)','rgba(11,15,26,.55)','rgba(11,15,26,.7)'];   /* v3.67: zones are light blue on the field */
 const other=r.used.filter(x=>!card.includes(x));
 ok(other.length===0,'only the card colors are used (teal zone, coral man, red rush, purple banjo, dark outline) '+JSON.stringify(other));
 ok(r.used.includes('#7fe6ff')&&r.used.includes('#c4511f')&&r.used.includes('#c73a3a'),'zones, man lines and rush arrows all show up');
 ok(r.same===r.tot,'the overlay jobs match the card jobs ('+r.same+' of '+r.tot+' schemes, middle hash, default offense)');
 ok(!errs.length,'no page errors '+errs.slice(0,1));
 await b.close();console.log(fails?'FAILED '+fails+' of '+n:'ALL '+n+' CHECKS PASSED');process.exit(fails?1:0)})().catch(e=>{console.log('CRASH',e&&e.stack||e);process.exit(1)});
