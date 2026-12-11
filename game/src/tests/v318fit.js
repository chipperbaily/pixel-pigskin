const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
for(const [W,H] of [[360,740],[320,640],[740,360]]){
const pg=await b.newPage({viewport:{width:W,height:H}});const errs=[];pg.on('pageerror',e=>errs.push(String(e)));
await pg.goto('file:///home/claude/pp/index.html');await pg.waitForTimeout(500);
const r=await pg.evaluate(async()=>{const pp=window.__pp;pp.newFranchise('AUTOC',0);pp.openExh();document.querySelector('[data-ex="go"]').click();
 let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2);
 pp.openCalls();await new Promise(r=>setTimeout(r,200));
 const out={};const m=(sel)=>{const row=document.querySelector(sel);if(!row)return null;const bs=[...row.querySelectorAll('button')],rr=row.getBoundingClientRect();
  return{n:bs.length,fits:row.scrollWidth<=row.clientWidth+1,inside:bs.every(x=>{const q=x.getBoundingClientRect();return q.left>=rr.left-1&&q.right<=rr.right+1}),sameLine:new Set(bs.map(x=>Math.round(x.getBoundingClientRect().top))).size===1,clipped:bs.filter(x=>x.scrollWidth>x.clientWidth+1).map(x=>x.textContent),w:Math.round(rr.width),h:Math.round(rr.height),minH:Math.round(Math.min(...bs.map(x=>x.getBoundingClientRect().height)))}};
 out.sheetType=m('#pcs .pfc');out.sheetForm=m('#pcs .pff');out.sheetRand=m('#pcs .pcr');
 document.querySelector('#pcs [data-pf="fo"]').click();await new Promise(r=>setTimeout(r,100));out.list=m('#pcs .pfl');
 document.querySelector('#pcs [data-a="close"]').click();pp.openBook();await new Promise(r=>setTimeout(r,200));
 out.bookType=m('#book .pfc');out.bookForm=m('#book .pff');
 const card=document.querySelector('#book .bkw');out.card=card&&{w:Math.round(card.getBoundingClientRect().width),tagOver:document.querySelector('#book .bkt').scrollWidth>document.querySelector('#book .bkt').clientWidth+1};
 return out});
console.log(W+'x'+H,JSON.stringify(r),errs.join());await pg.close()}
await b.close()})();
