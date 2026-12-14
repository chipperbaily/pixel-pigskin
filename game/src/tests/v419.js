/* v4.19 (Dec 12, 2026) the double-moves drop-in (Gameplay #66 / bulletin #69) - Build's parts. usage: node v419.js
   checks: the six new plays sit in OFF_CONCEPTS (SHOT, INSIDE RUN, OUTSIDE RUN, HAIL MARY), none in OTHER; HAIL MARY is hidden on the call sheet (SIMPLE list, BASIC cards,
   ADVANCED groups, suggestions) until the last 0:10 of a half, and shown then; BOOK > OFFENSE always shows it; no page errors. */
const {chromium}=require('playwright');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const c=await b.newContext({viewport:{width:844,height:390}});await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','standard')});
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));await p.goto('file:///home/claude/pp/index.html');await p.waitForFunction(()=>window.__pp);await p.waitForTimeout(300);
 const r=await p.evaluate(async()=>{const pp=window.__pp,o={},W=()=>new Promise(r=>setTimeout(r,60));pp.newFranchise('DM',0);pp.openExh();document.querySelector('[data-ex="go"]').click();let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2);
  const S=pp.S(),G=pp.G(),OC=pp.OFF_CONCEPTS,of=n=>(OC.find(c=>c.plays.includes(n))||{}).k;
  o.where=['SLUGGO','STUTTER GO','OUT AND UP','INSIDE ZONE','STRETCH','HAIL MARY'].map(of);
  o.other=(pp.ofxGroups().find(x=>x[0]==='OTHER')||[0,[]])[1].map(i=>S.plays[i].name);
  const sheet=()=>[...document.querySelectorAll('#pcs [data-p]')].map(b=>S.plays[+b.dataset.p]&&S.plays[+b.dataset.p].name);
  const look=async lv=>{pp.ofxSet(lv);pp.openCalls();await W();const s=sheet();document.querySelector('#pcs [data-a="close"]')&&document.querySelector('#pcs [data-a="close"]').click();await W();return s};
  G.clock=G.qLen*4-30;o.early={S:(await look('SIMPLE')).includes('HAIL MARY'),B:(await look('BASIC')).includes('HAIL MARY'),A:(await look('ADVANCED')).includes('HAIL MARY')};
  const h=G.qLen*2;G.clock=h+8;o.end1={S:(await look('SIMPLE')).includes('HAIL MARY'),B:(await look('BASIC')).includes('HAIL MARY'),A:(await look('ADVANCED')).includes('HAIL MARY')};
  G.half=2;G.clock=6;o.end2=(await look('ADVANCED')).includes('HAIL MARY');G.clock=h+30;o.mid=(await look('ADVANCED')).includes('HAIL MARY');
  pp.ofxSet('BASIC');pp.openBook();await W();o.book=[...document.querySelectorAll('#book .bkc[data-bpc] b')].map(x=>x.textContent).includes('HAIL MARY');return o});
 ok(JSON.stringify(r.where)===JSON.stringify(['SHOT','SHOT','SHOT','INSIDE RUN','OUTSIDE RUN','HAIL MARY']),'the six plays have concepts ('+r.where+')');
 ok(!r.other.some(x=>['SLUGGO','STUTTER GO','OUT AND UP','INSIDE ZONE','STRETCH','HAIL MARY'].includes(x)),'none is under OTHER ('+r.other+')');
 ok(!r.early.S&&!r.early.B&&!r.early.A,'HAIL MARY hidden on the call sheet early in a half (SIMPLE, BASIC, ADVANCED)');
 ok(r.end1.S&&r.end1.B&&r.end1.A,'HAIL MARY shown in the last 0:10 of the 1st half');
 ok(r.end2&&!r.mid,'... and of the 2nd half; not at 0:30 left');
 ok(r.book,'BOOK > OFFENSE (BASIC) shows the HAIL MARY card');
 ok(errs.length===0,'no page errors '+errs.slice(0,2).join(' | '));
 await b.close();console.log(fails?'FAILED '+fails+' of '+n:'all '+n+' passed');process.exit(fails?1:0)})();
