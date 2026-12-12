/* v3.67 (Dec 11, 2026) BRIGHTER ZONE BOXES: the online pre-snap overlay draws zones in light blue (#7FE6FF, 30% fill, 2.2 px dashed box, 2 px dotted line); man, banjo and rush lines and the cards are unchanged.
   usage: NODE_PATH=/tmp/nm/node_modules node v367.js */
const {chromium}=require('playwright');const fs=require('fs');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
(async()=>{
 const src=fs.readFileSync('/home/claude/pp/index.html','utf8');ok(/APP_VERSION="(?:[4-9]\.\d\d|3\.(?:6[7-9]|[7-9]\d))"/.test(src),'0: version 3.67 or newer');
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1')});
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));await p.goto('file:///home/claude/pp/index.html');await p.waitForFunction(()=>window.__pp);
 const r=await p.evaluate(()=>{const pp=window.__pp;pp.newFranchise('AUTOC',0);pp.openExh();document.querySelector('[data-ex="go"]').click();let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2);
  const G=pp.G(),D=pp.DEFDS(),pr=CanvasRenderingContext2D.prototype;
  const log=[];const W=(k)=>{const o=Object.getOwnPropertyDescriptor(pr,k);Object.defineProperty(pr,k,{configurable:true,get(){return o.get.call(this)},set(v){if(rec)log.push([k,String(v).toLowerCase(),this.lineWidth,this.getLineDash().join(',')]);o.set.call(this,v)}});return o};
  let rec=false;const os=W('strokeStyle'),of=W('fillStyle');
  const out={};for(const id of['c3','c1','c2m']){const d=D.find(x=>x.id===id);for(const bd of[-6,0,6]){G.bd=bd;pp.formation();G.def=d;G.look=null;pp.alignDef();G.dfOv=d;log.length=0;rec=true;pp.drawDefOv();rec=false;out[id+bd]=log.slice()}}
  Object.defineProperty(pr,'strokeStyle',os);Object.defineProperty(pr,'fillStyle',of);
  const card=D.find(x=>x.id==='c3');return{out,svg:pp.dcSpots?null:null}});
 const all=Object.values(r.out).flat();
 ok(r.out['c30'].some(x=>x[1]==='rgba(110,225,255,.30)'),'a Cover 3 zone fills light sky blue (30%)');
 ok(r.out['c30'].some(x=>x[0]==='strokeStyle'&&x[1]==='#7fe6ff'),'zone outlines and lines are #7FE6FF');
 ok(!all.some(x=>x[1]==='#12805f'||x[1]==='rgba(18,128,95,.18)'),'the dark card teal is not used on the field any more');
 ok(['c3-6','c36','c1-6','c16','c2m0'].every(k=>r.out[k]&&r.out[k].length>0),'drawn at the left and right hash, for zone, man and mixed schemes');
 ok(r.out['c10'].some(x=>x[1]==='#c4511f')&&r.out['c10'].some(x=>x[1]==='#c73a3a'),'man lines (coral) and rush arrows (red) unchanged');
 ok(/<rect[^>]*fill="#12805F" fill-opacity=".14"/.test(src)||/fill="\$\{C\.teal\}" fill-opacity="\.14"/.test(src),'the cards keep their teal (cardSvg unchanged)');
 ok(/if\(G\.lvPre&&G\.dfOv\)drawDefOv\(\)/.test(src),'the overlay only draws before the snap (G.lvPre)');
 ok(!errs.length,'no page errors '+errs.slice(0,1));
 await b.close();console.log(fails?'FAILED '+fails+' of '+n:'ALL '+n+' CHECKS PASSED');process.exit(fails?1:0)})().catch(e=>{console.log('CRASH',e&&e.stack||e);process.exit(1)});
