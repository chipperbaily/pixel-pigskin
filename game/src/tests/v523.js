/* v5.23 (#262): one HOME, same place, every screen. The header's HOME is a proper button (44 px, 52 on an iPad) clear of the header's rule; the lobby and
   JOIN GAME have a top-right HOME (the same code as LEAVE ROOM / BACK; 'Leave this game?' only once a friend has joined); SAVES AND CODES has CLOSE at the
   top right and no bottom CLOSE; RANKED and FRIENDS keep their top-right HOME and no bottom HOME. usage: node v523.js [index.html] */
const {chromium}=require('playwright');const URL='file://'+(process.argv[2]||'/home/claude/pp/index.html');let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 for(const vp of[{width:844,height:390},{width:375,height:812},{width:1180,height:820}]){const W=vp.width+'x'+vp.height,ipad=vp.width>=1000;
  const c=await b.newContext({viewport:vp});await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','standard')});
  const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto(URL);await p.waitForFunction(()=>window.__pp);
  const r=await p.evaluate(async()=>{const pp=window.__pp,Wt=ms=>new Promise(r=>setTimeout(r,ms)),o={},q=s=>document.querySelector(s),R=e=>{const b=e.getBoundingClientRect();return{x:b.x,y:b.y,w:b.width,h:b.height,r:b.right,b:b.bottom}};
   pp.openHelp();await Wt(120);const tp=q('#top'),hb=q('#top .hcb[data-shh="home"]');o.hdr=hb?R(hb):null;o.rule=tp?tp.getBoundingClientRect().bottom:0;o.topR=tp?tp.getBoundingClientRect().right:0;
   const OL=pp.OL;OL.seat='h';OL.on=false;OL.code='54321';OL.room={seats:{h:{u:'A',t:1},g:{}},teams:{h:{n:'RIVER KINGS',c:{c:'#1d4ed8',d:'#f2c230'}}},settings:{lv:5,q:90},phase:'lobby'};pp.olLobby();await Wt(60);
   const lb=q('#ol .trb[data-ol="home"]');o.lobby=lb?R(lb):null;o.lobbyN=document.querySelectorAll('#ol [data-ol="home"]').length;
   let left=0;const ol0=pp.olLeave;try{window.__lv=0}catch(e){}
   OL.room.teams.g={n:'BOB',c:{c:'#112233',d:'#445566'}};pp.olLobby();await Wt(30);pp.olHomeTap();await Wt(30);o.ask=/LEAVE THIS GAME\?/i.test(q('#olmsg').textContent)&&!!q('#olmsg [data-ol="homey"]')&&!!q('#olmsg [data-ol="homen"]');
   q('#olmsg [data-ol="homen"]').click();await Wt(30);o.stay=q('#olmsg').textContent.trim()==='';
   OL.room=null;OL.pv={code:'54321',d:{teams:{h:{n:'BOB',c:{c:'#1d4ed8',d:'#f2c230'}}}}};pp.olJoinView();await Wt(60);const jb=q('#ol .trb[data-ol="home"]');o.join=jb?R(jb):null;
   jb.click();await Wt(80);o.joinHome=pp.UI?pp.UI.scr:'';o.pvGone=OL.pv===null;
   pp.cgShow('list');await Wt(80);const cb=q('#cg .trb[data-cg="close"]');o.cg=cb?R(cb):null;o.cgN=document.querySelectorAll('#cg [data-cg="close"]').length;
   return o});
  const near=(a,lim)=>a&&a.r>=vp.width-lim&&a.y<=140;const mn=ipad?52:44;
  ok(r.hdr&&r.hdr.h>=mn-.5&&r.hdr.b<=r.rule-3,W+': header HOME is '+(r.hdr&&Math.round(r.hdr.h))+' px tall (min '+mn+') and clears the rule by '+(r.hdr&&Math.round(r.rule-r.hdr.b))+' px');
  ok(r.lobby&&r.lobby.h>=mn-.5&&near(r.lobby,60)&&r.lobbyN===1,W+': lobby HOME at the top right ('+JSON.stringify(r.lobby)+')');
  ok(r.ask&&r.stay,W+': with a friend joined, HOME asks LEAVE THIS GAME? and STAY clears it');
  ok(r.join&&near(r.join,60),W+': JOIN GAME HOME at the top right');ok(r.pvGone,W+': JOIN GAME HOME = BACK (the preview is dropped)');
  ok(r.cg&&near(r.cg,80)&&r.cgN===1,W+': SAVES AND CODES has one CLOSE, at the top right');
  ok(!errs.length,W+': no page errors '+errs.slice(0,2).join(' | '));await c.close()}
 await b.close();console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})();
