/* v5.25: #286 close ranked wins worth more (losses unchanged), #281 walk-pack fixes (one name QUICK PLAY, O-LINE on one line, defense-card lines wrap on an upright phone,
   the room link split only before ?room=), and the LEAVE THIS GAME? replay buttons (developer switch). usage: node v525.js [index.html] */
const {chromium}=require('playwright');const fs=require('fs');const IDX=process.argv[2]||'/home/claude/pp/index.html',URL='file://'+IDX;let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
const W=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const mk=async(w,h,dev)=>{const c=await b.newContext({viewport:{width:w,height:h},hasTouch:true});await c.addInitScript(d=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','standard');window.__TITLE=1;window.__TAPHOLDOFF=1;if(d)localStorage.setItem('pp_dev','1')},dev);
  const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.goto(URL);await p.waitForFunction(()=>window.__pp&&window.__pp.rkDelta);return p};
 const toPresnap=p=>p.evaluate(async()=>{const pp=window.__pp;for(let i=0;i<400;i++){const G=pp.G();if(G&&G.mode==='presnap'&&!(pp.BEAT&&pp.BEAT.on))return true;if(G&&G.mode==='kickoff')pp.kickDeep();if(G&&G.bn)G.bn.left=0;if(pp.BEAT)pp.BEAT.on=null;await new Promise(r=>setTimeout(r,50))}return false});
 let p=await mk(844,390,true);
 /* #286 */
 const t=await p.evaluate(()=>{const pp=window.__pp,o={};for(const r of [100,500,800,1000,1300])o[r]=[pp.rkDelta(r,20,0),pp.rkDelta(r,1,0),pp.rkDelta(r,0,1),pp.rkDelta(r,0,20)];o.m=[pp.rkDelta(500,10,0)];return o});
 ok(JSON.stringify([t[100],t[500],t[800],t[1000],t[1300]])==='[[40,20,-5,-20],[31,15,-6,-24],[27,12,-7,-28],[20,6,-7,-30],[20,6,-7,-30]]','#286 the WIN table (100/500/800/1000+), losses unchanged: '+JSON.stringify(t));
 ok(t.m[0]===23,'#286 margins 2-19 go in a straight line (500, win by 10: '+t.m[0]+')');
 const st=await p.evaluate(()=>{const pp=window.__pp,s=pp.rkLoad();s.r=500;pp.rkSave();pp.rkOpen();return document.querySelector('#rk .rkstk')?document.querySelector('#rk .rkstk').textContent:''});
 ok(/Win by 1\s*\+15/.test(st)&&/Win by 20\+\s*\+31/.test(st),'#286 the RANKED stakes line shows the new values: '+st);
 /* #281 4: the room link */
 const lk=await p.evaluate(()=>window.__pp.olLinkHtml('https://chipperbaily.github.io/pixel-pigskin/?room=54321'));
 ok(!/https/.test(lk)&&/<wbr>/.test(lk)&&/\?room=54321/.test(lk),'#281 the room link: no https://, one break point before ?room=');
 /* the LEAVE THIS GAME? replay buttons (a fresh page: RANKED is still open above) */
 await p.context().close();p=await mk(844,390,true);
 await p.evaluate(()=>{const pp=window.__pp;pp.ttlShow(true);pp.xhQuick()});await toPresnap(p);
 await p.evaluate(()=>{const pp=window.__pp,S=pp.S();const i=S.plays.findIndex(q=>q.run);if(i>=0)pp.callPlay(i);pp.INP.snap('run')});await toPresnap(p);
 await p.evaluate(()=>{const pp=window.__pp,S=pp.S();const i=S.plays.findIndex(q=>!q.run&&q.name==='TE SEAM');pp.callPlay(i>=0?i:S.plays.findIndex(q=>!q.run));pp.INP.snap('run')});await toPresnap(p);
 const rn=await p.evaluate(()=>{const g=window.__pp.rpfNow(),h=g&&g.plays[g.plays.length-1].h;return h&&{play:h.play,called:h.called,run:h.run}});
 ok(rn&&rn.run===1&&/^RUN \(from /.test(rn.play)&&rn.called&&rn.play.indexOf(rn.called)>0,'#289 4: a RUN tap on a called pass names the run in the replay ('+JSON.stringify(rn)+')');
 await p.evaluate(async()=>{for(let i=0;i<40&&!document.querySelector('#xp.on, #xp');i++){window.__pp.xpOpenNow();await new Promise(r=>setTimeout(r,100))}});await W(200);
 const lv=await p.evaluate(()=>({s:!!document.querySelector('#xp #bRpuSendX'),v:!!document.querySelector('#xp #bRpuSaveX'),sf:(()=>{const r=window.__pp.recSoFar();return r&&r.plays.length})(),on:window.__pp.RPF.on}));
 ok(lv.s&&lv.v&&lv.sf>=1&&lv.on,'LEAVE THIS GAME? has SEND THIS GAME and SAVE REPLAY, a copy of the plays so far ('+lv.sf+'), the game keeps recording');
 await p.evaluate(()=>document.querySelector('#xp #bRpuSaveX').click());await W(300);
 ok(await p.evaluate(()=>!!window.__pp.RPU.last&&window.__pp.RPU.last.end.left===true),'SAVE REPLAY there keeps the partial replay (end.left)');
 ok(!p.errs.length,'no page errors '+p.errs.slice(0,2).join(' | '));await p.context().close();
 p=await mk(844,390,false);await p.evaluate(()=>{const pp=window.__pp;pp.ttlShow(true);pp.xhQuick()});await toPresnap(p);await p.evaluate(()=>window.__pp.xpOpenNow());await W(200);
 ok(await p.evaluate(()=>!document.querySelector('#xp #bRpuSendX')),'switch off: no replay buttons on LEAVE THIS GAME?');await p.context().close();
 /* #281 3: defense card lines wrap on an upright phone */
 p=await mk(375,812,false);await p.evaluate(()=>{const pp=window.__pp;pp.ttlShow(true);pp.xhQuick()});await toPresnap(p);await p.evaluate(()=>window.__pp.dcAsk(null));await W(500);
 const dc=await p.evaluate(()=>{const a=[...document.querySelectorAll('#dcs .dnc .dnw>span')];return{n:a.length,cut:a.filter(e=>e.scrollHeight>e.clientHeight+1).length,ws:a[0]?getComputedStyle(a[0]).whiteSpace:''}});
 ok(dc.n>=3&&dc.ws==='normal'&&dc.cut<=Math.ceil(dc.n/4),'#281 the line under each defense card wraps at 375x812 ('+JSON.stringify(dc)+')');await p.context().close();
 /* #289 2 and 3: narrow labels wrap instead of being cut off */
 p=await mk(375,812,false);await p.evaluate(()=>window.__pp.trnOpen());await W(400);
 ok(await p.evaluate(()=>[...document.querySelectorAll('small.tbw')].every(e=>e.scrollWidth<=e.clientWidth+1)),'#289 3 TRAINING ROOM at 375: no rating word cut off');await p.context().close();
 p=await mk(844,390,false);await p.evaluate(()=>{localStorage.setItem('pixelPigskin.ranked',JSON.stringify({v:1,r:437,hist:[{me:24,op:10,lv:4.1,d:29,r:437,pl:0,up:1},{me:21,op:20,lv:2,d:null,r:205,pl:1}]}));window.__pp.RKD.st=null;window.__pp.rkOpen()});await W(300);
 ok(await p.evaluate(()=>[...document.querySelectorAll('#rk .rkop')].every(e=>e.scrollWidth<=e.clientWidth+1&&getComputedStyle(e).whiteSpace==='normal')),'#289 2 RANKED at 844: the last games\' level line is not cut off');await p.context().close();
 /* #281 2 and 1 in the source */
 const css=fs.readFileSync(require('path').join(require('path').dirname(IDX),fs.existsSync(require('path').join(require('path').dirname(IDX),'src'))?'src/css-menus.css':'css-menus.css'),'utf8');
 ok(/\.rrp\{[^}]*white-space:nowrap/.test(css),'#281 O-LINE stays on one line (.rrp nowrap)');
 const html=fs.readFileSync(IDX,'utf8');ok(!/data-tt="qp">QUICK GAME/.test(html),'#281 one name: QUICK PLAY (no QUICK GAME button left)');
 await b.close();console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})();
