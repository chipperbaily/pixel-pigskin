/* v4.41 (Dec 14, 2026): bulletin #100 (Gameplay: run blocks on RUN from a pass play, fewer deep picks; their check is v441fix.js) and #101's Build part (the coach's note says the two-deep shell once; "held you to" only below your average). usage: as v417.js */
const {chromium}=require('playwright');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const c=await b.newContext({viewport:{width:844,height:390}});await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','standard')});
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));await p.goto('file:///home/claude/pp/index.html');await p.waitForFunction(()=>window.__pp);
 const r=await p.evaluate(()=>{const pp=window.__pp,o={};const E=(t,f,y,k)=>({s:'o',t,f,y,k:k||'',sits:[],los:25});
  /* the playtest game: a two-deep shell, two picks thrown into it (so it "hurt"), but 7.4 a play there, above the game's average; throws over the middle beat it */
  const L=[];for(let i=0;i<5;i++)L.push(E('MIDDLE','TWO',[9,8,10,8,9][i]));L.push(E('SHORT','TWO',6),E('SHORT','TWO',0,'to'),E('LONG','TWO',0,'to'),E('LONG','TWO',12),E('SHORT','TWO',8));
  for(let i=0;i<8;i++)L.push(E('SHORT','ZONE',[4,3,5,2,4,6,3,4][i]));for(let i=0;i<9;i++)L.push(E('RUN','ZONE',[3,2,4,3,5,3,4,2,3][i]));
  const n1=pp.coachNote({cnL:L},false);o.t=n1?n1.f.map(f=>f.k+': '+f.text).join(' | '):'';
  /* a two-deep shell that really held you below your average */
  const M=[];for(let i=0;i<6;i++)M.push(E('LONG','TWO',[1,0,2,0,1,0][i]));for(let i=0;i<20;i++)M.push(E('SHORT','ZONE',[6,7,5,8,6,7,6,5,7,6][i%10]));
  const n2=pp.coachNote({cnL:M},false);o.t2=n2?n2.f.map(f=>f.k+': '+f.text).join(' | '):'';return o});
 console.log(r.t);console.log(r.t2);
 ok(!/held you/.test(r.t),'1: no "held you to" when the yards there are above your average');
 ok((r.t.match(/two-deep shell/g)||[]).length<=1||!/Keep using them/.test(r.t),'2: the two-deep shell is not named twice in the hurt + work lines');
 ok(/held you to/.test(r.t2),'3: "held you to" stays when it really held you below your average');
 ok(!errs.length,'4: no page errors '+errs.join(' | '));
 console.log(fails?`${fails}/${n} FAILED`:`ALL ${n} PASSED`);await b.close();process.exit(fails?1:0)})();
