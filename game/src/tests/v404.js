/* v4.04 (Dec 12, 2026) READ ORDER on the play cards (bulletin #38; ro.js, screen only). usage: node v404.js
   checks: the spot checks (CORNER POST, SAIL, 2TE POSTS, the screens); every library pass play gets an order with each receiver once; a designed play gets one;
   the call sheet card draws the numbers and the strip shows the line; SHOW READ ORDER off hides both; the designer and CASUAL field marks draw with no error;
   the setting is on SETTINGS > GAME; a seeded pair vs v4.03 is identical (screen only). Screenshot: /tmp/v404_calls.png */
const fs=require('fs'),{chromium}=require('playwright'),one=require('./pair.js');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const NEW='/home/claude/pp/index.html',OLD=process.env.OLD||'/mnt/user-data/outputs/v404/bk/index.html';
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:2});await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1')});
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));await p.goto('file://'+NEW);await p.waitForFunction(()=>window.__pp);
 const r0=await p.evaluate(()=>{const pp=window.__pp,o={};const L=n=>{const r=pp.readOrder(pp.NFLC.find(q=>q.name===n));return r&&[r.line,r.blitz]};
  o.cp=L('CORNER POST');o.sail=L('SAIL');o.post=L('2TE POSTS');o.bub=L('BUBBLE SCREEN');o.rbs=L('2TE RB SCREEN');
  o.bad=pp.NFLC.filter(p=>!p.run).filter(p=>{const r=pp.readOrder(p);if(!r)return true;const ids=r.list.map(e=>e.i).concat(r.ck!=null?[r.ck]:[]);const want=p.p.map((s,i)=>i).filter(i=>p.p[i].t!=='block'&&p.p[i].t!=='run');return ids.length!==want.length||new Set(ids).size!==ids.length||r.list.some((e,k)=>e.n!==k+1)}).map(p=>p.name);
  o.runs=pp.NFLC.filter(p=>p.run).every(p=>pp.readOrder(p)===null);
  const my={name:'MY ROCKET',p:[{x:-1,y:5,t:'go',d:25,f:0},{x:-1,y:35,t:'slant',d:5,f:0},{x:-1,y:28,t:'curl',d:10,f:0},{x:-5,y:15.5,t:'block',d:0,f:0},{x:-1,y:11,t:'out',d:5,f:0}]};const m=pp.readOrder(my);o.my=m&&[m.line,m.blitz];
  return o});
 ok(r0.cp&&r0.cp[0]==='1 corner · 2 TE in · 3 hitch · 4 post · CK RB flat'&&r0.cp[1]==='Blitz: throw the hitch now','1: CORNER POST: '+r0.cp);
 ok(r0.sail&&/^1 TE out · 2 go · 3 out · 4 corner · CK RB flat/.test(r0.sail[0])&&/TE out/.test(r0.sail[1]),'2: SAIL: '+r0.sail);
 ok(r0.post&&/^1 post · 2 TE go/.test(r0.post[0]),'3: 2TE POSTS starts with WR1\'s post (the name word), not the TE go: '+r0.post);
 ok(r0.bub&&/^1 flat/.test(r0.bub[0])&&!/CK/.test(r0.bub[0])&&r0.rbs&&/^1 RB flat/.test(r0.rbs[0])&&!/CK/.test(r0.rbs[0]),'4: screens: the screen receiver first, no CK: '+r0.bub[0]+' / '+r0.rbs[0]);
 ok(!r0.bad.length&&r0.runs,'5: every library pass play: each receiver once, numbered 1..n; run plays have none '+r0.bad.join(','));
 ok(r0.my&&/^1 /.test(r0.my[0]),'6: a designed play gets an order: '+r0.my);
 /* the call sheet */
 await p.evaluate(()=>{const pp=window.__pp;pp.newFranchise('READS',0);pp.openExh();document.querySelector('[data-ex="go"]').click();let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2)});
 const cs=async()=>p.evaluate(()=>{const pp=window.__pp,S=pp.S();pp.openCalls();const i=S.plays.findIndex(q=>q.name==='CORNER POST');const tab=[...document.querySelectorAll('#pcs [data-a="tab"]')].find(x=>x.dataset.t==='ALL');if(tab)tab.click();
  const card=document.querySelector('#pcs [data-g][data-p="'+i+'"]');   /* the grid card, not a SUGGESTED one with the same index */if(card)card.click();const cv=document.querySelector('#pcs canvas[data-gi="'+i+'"],#pcs canvas[data-gb="'+i+'"]');   /* v4.47: the big card's canvas is data-gb */
  let px=0;if(cv){const d=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;for(let k=0;k<d.length;k+=4){if(d[k]===0x1b&&d[k+1]===0x2a&&d[k+2]===0x44)px++}}
  const ln=document.querySelector('#pcs .roln');return{i,card:!!card,px,line:ln?ln.textContent:null}});
 const on=await cs();await p.waitForTimeout(200);await p.screenshot({path:'/tmp/v404_calls.png'});
 ok(on.card&&on.px>20,'7: the call sheet: numbers on the card ('+on.px+' px); v4.28: one tap calls, so the selected-play line is gone (the read order is in the i sheet)');
 await p.evaluate(()=>{window.__pp.closeCalls();window.__pp.setRO(false)});   /* the setting, as its OFF button does */
 const off=await cs();await p.evaluate(()=>{window.__pp.closeCalls();window.__pp.setRO(true)});ok(off.card&&off.px===0&&off.line===null,'8: SHOW READ ORDER off: no numbers ('+off.px+' px) and no line');
 const st=await p.evaluate(()=>{const pp=window.__pp;pp.closeCalls();localStorage.setItem('pixelPigskin.readorder',JSON.stringify({v:1,on:1}));return 1});
 await p.reload();await p.waitForFunction(()=>window.__pp);
 const s2=await p.evaluate(()=>{const pp=window.__pp,o={};try{pp.openSettings&&pp.openSettings('game')}catch(e){}o.t=document.body.innerText;return o});
 /* designer and CASUAL field marks */
 const d=await p.evaluate(()=>{const pp=window.__pp,o={e:null};try{pp.newFranchise('READS3',0);localStorage.setItem('pixelPigskin.style','casual');pp.openExh();document.querySelector('[data-ex="go"]').click();let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2);
   const S=pp.S(),i=S.plays.findIndex(q=>q.name==='SAIL');pp.cdSet(i);pp.applyCall();for(let k=0;k<5;k++)pp.render()}catch(e){o.e=String(e)}return o});
 ok(!d.e,'9: CASUAL pre-snap draws the read marks with no error '+(d.e||''));
 ok(!errs.length,'10: no page errors '+errs.slice(0,2).join(' | '));
 await b.close();
 const hs=fs.readFileSync('/home/claude/pp/hs.js','utf8'),hp=fs.readFileSync('/home/claude/pp/hp.js','utf8');const sj=fs.readFileSync('/home/claude/pp/set.js','utf8');ok(/v24Row\('ro'\)/.test(hs+sj)&&/label:'SHOW READ ORDER',cur:1/.test(hp),'11: SETTINGS > GAME has SHOW READ ORDER, ON by default (v4.46: the row is listed in set.js)');
 if(fs.existsSync(OLD)&&(process.env.OLD||process.env.PAIRS)){   /* v4.05 changed BASIC on purpose: this pair holds only for its own build; give OLD= (or PAIRS=1) to pair two builds */let same=true,why='';for(const k of['league','exh','dfo']){const a=one(OLD,4242,k),bb=one(NEW,4242,k);for(const f of['me','op','log','draws','st'])if(a[f]!==bb[f]){same=false;why+=k+'.'+f+' '}}ok(same,'12: a seeded pair vs v4.03 (league, exhibition, DEFENSE ONLY) is identical: screen only '+why)}
 console.log(`\nv404: ${n-fails}/${n} passed`);process.exit(fails?1:0)})().catch(e=>{console.log('ERR',e);process.exit(1)});
