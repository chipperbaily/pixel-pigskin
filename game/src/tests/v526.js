/* v5.26 (#291): the lobby and JOIN GAME show team names in capitals (they went through the sentence-case call: "River kings (you)", "Host:  marsh yetis");
   the signed-in two-player walk itself is walkpack/online.py (run with walkpack.py --emu, needs local emulators). usage: node v526.js [index.html] */
const {chromium}=require('playwright');const IDX=process.argv[2]||'/home/claude/pp/index.html';let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const c=await b.newContext({viewport:{width:375,height:812}});
 await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1')});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+IDX);await p.waitForFunction(()=>window.__pp);
 const t=await p.evaluate(async()=>{const pp=window.__pp,OL=pp.OL;OL.seat='h';OL.on=true;OL.code='54321';OL.room={seats:{h:{u:'A',t:1},g:{u:'B',t:2}},teams:{h:{n:'RIVER KINGS',c:{c:'#1d4ed8',d:'#f2c230'}},g:{n:'MARSH YETIS',c:{c:'#7a1522',d:'#ffc324'}}},settings:{lv:5,q:90},phase:'lobby'};pp.olLobby();await new Promise(r=>setTimeout(r,200));return document.body.innerText});
 ok(/RIVER KINGS \(you\)/.test(t)&&/MARSH YETIS/.test(t)&&!/River kings|Marsh yetis/.test(t),'lobby: both team names in capitals, "(you)" after yours');
 ok(!/\(You\)|  /.test(t.split('PLAY A FRIEND')[1]||''),'lobby: no double space, "(you)" lowercase');
 ok(!errs.length,'no page errors '+errs.slice(0,2).join(' | '));
 await b.close();console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})();
