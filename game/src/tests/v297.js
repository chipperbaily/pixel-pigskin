const PPV=require('./ver.js');
/* v2.97 check (Dec 4, 2026): the ONLINE STATUS STRIP and the ONE instruction line. One strip replaces the old LIVE / LINK LOST tag and the status line.
   Part A (jsdom): each state shows its word and its color class (yellow wait / green live / red problem), CONNECTING turns into NO LIVE LINK after OL_CONN, a closed room
   or a gone room shows FRIEND LEFT, a lost link alone does not, the old tag is gone, each moment has one instruction line, STILL WAITING, the version warning, solo play untouched,
   nothing saved. Part B (real Chrome at six sizes, needs the server of olt.js on port 8140; skipped with a note if it is not up): nothing clipped, no overlap with the banner, text 13 px, taps 44 px.
   The live two-phone flow is checked by olt.js (t2). */
const make=require('./glenv.js');const fs=require('fs');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const PAGE=process.env.PP_INDEX||'/home/claude/pp/index.html',URL=process.env.PP_URL||'http://localhost:8140/index.html';
const lum=h=>{const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4));return .2126*c[0]+.7152*c[1]+.0722*c[2]};
const ratio=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
(async()=>{
 const env=make({}),{w,pp}=env,D=w.document,page=fs.readFileSync(PAGE,'utf8'),css=page;
 const $=id=>D.getElementById(id),OL=pp.OL,LK=pp.LK,LV=pp.LV;
 w.RTCPeerConnection=function(){};
 /* 0 the page */
 ok(PPV.ver('3.00').test(page)&&PPV.sw('70').test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'0: version 3.00, sw.js pp-v70');
 ok(!/id="lvtag"/.test(page)&&!/#lvtag/.test(page)&&D.querySelectorAll('#lvtag').length===0,'1: the old LIVE / LINK LOST tag is gone (no #lvtag in the page or the CSS)');
 ok((page.match(/id="olsb"/g)||[]).length===1&&(page.match(/id="lkst"/g)||[]).length===1,'1: exactly one strip and one instruction line element');
 ok(!/id="olst"|id="olbt"/.test(page),'1: the old notice and button rows of the room frames (olst, olbt) are gone');
 ok(!/sc\(`GAME CODE`\)/.test(page)&&!/WAITING FOR YOUR FRIEND TO JOIN\.\.\./.test(page),'1: the room frame no longer repeats the code or the waiting line (the strip carries them)');
 /* colors: solid fills, 4.5:1 or better */
 const col=(sel)=>{const m=new RegExp(sel.replace(/[.#,]/g,'\\$&')+'\\{background:(#[0-9a-f]{6});color:(#[0-9a-f]{3,6})\\}').exec(page);return m&&[m[1],m[2].length===4?'#'+m[2].slice(1).split('').map(c=>c+c).join(''):m[2]]};
 const cw=col('#app #olsb.k-wait .olsbw,#app #olsb.k-conn .olsbw'),cl=col('#app #olsb.k-live .olsbw'),cr=col('#app #olsb.k-none .olsbw,#app #olsb.k-left .olsbw');
 ok(cw&&cw[0]==='#ffd400'&&ratio(...cw)>=4.5,'2: wait / connecting is solid yellow, contrast '+(cw&&ratio(...cw).toFixed(1)));
 ok(cl&&ratio(...cl)>=4.5&&cl[0]!==cw[0],'2: live is solid green, contrast '+(cl&&ratio(...cl).toFixed(1)));
 ok(cr&&ratio(...cr)>=4.5&&cr[0]!==cl[0]&&cr[0]!==cw[0],'2: no live link / friend left is solid red, contrast '+(cr&&ratio(...cr).toFixed(1)));
 ok(/#app #olsb\{[^}]*font-size:13px/.test(page)&&/#app #olsb \.olsbb button\{[^}]*min-height:max\(44px/.test(page),'2: text 13 px or more, buttons 44 px or more');
 /* state helpers */
 const now=Date.now(),lsKeys=()=>Object.keys(w.localStorage).sort().join(',');
 const keys0=lsKeys();
 const reset=(o)=>{Object.assign(OL,{on:true,seat:'h',code:'12345',fin:false,left:0,gone:0,ov:'',pAt:0,bothAt:0,early:0,wd:false,snap:0,vAt:Date.now(),seen:{t:0,at:Date.now()},room:null,vk:'',n:-1,over:false,rcBusy:false,q:[]},o||{});
  LK.pc=null;LK.st=null;LK.ev=null;LK.was=false;LK.t0=0;LK.code='';LV.on=false;LV.g=null;LV.bn=null;LV.pre=false;w.__ppNoLink=false;w.RTCPeerConnection=function(){}};
 const seats=(g)=>({h:{u:'a',t:1},g:{u:g?'b':'',t:1}});
 const room=(phase,o)=>Object.assign({n:1,phase,seats:seats(true),teams:{h:{n:'DELTA VIPERS',c:{c:'#dda22c',d:'#725213'}},g:{n:'HARBOR HAWKS',c:{c:'#2ca9dd',d:'#135672'}}},st:{s:3,po:'g',h:0,g:0,l:25,d:1,f:35,q:360}},o||{});
 const up=()=>{LK.st={readyState:'open'};LK.ev={readyState:'open'}};
 const S=()=>{pp.olBarSync();const b=$('olsb');return{on:b.classList.contains('on'),k:b.dataset.k,w:($('olsbw').textContent||'').replace(/^[!×]/,'').trim(),code:$('olsbk').textContent,x:$('olsbx').textContent,v:$('olsbv').textContent,ln:$('lkst').textContent,warn:$('lkst').classList.contains('warn'),pk:$('lkbtn').classList.contains('on'),lb:$('olsbl').classList.contains('on'),lbo:$('olsbl').dataset.ol,cls:b.className}};
 pp.olgStart('12345','h','CREATED');
 /* 3 WAITING FOR FRIEND */
 reset({room:room('lobby',{seats:seats(false),st:undefined})});
 let s=S();const l3=pp.olgLoad().l.join('\n');
 ok(s.on&&s.k==='wait'&&/k-wait/.test(s.cls)&&s.w==='WAITING FOR FRIEND'&&s.code.replace(/\D/g,'')==='12345'&&/tell your friend this code/i.test(s.x),'3: the host alone shows WAITING FOR FRIEND (yellow), the 5-digit code and TELL YOUR FRIEND THIS CODE: '+JSON.stringify([s.w,s.code,s.x]));
 /* 4 CONNECTING, then NO LIVE LINK after OL_CONN */
 reset({room:room('lobby',{st:undefined}),bothAt:now-2000});LK.pc={};LK.code='12345';LK.t0=now-2000;
 s=S();ok(s.k==='conn'&&/k-conn/.test(s.cls)&&/FRIEND JOINED\. CONNECTING/.test(s.w),'4: both seats in, link starting: FRIEND JOINED. CONNECTING... (yellow): '+s.w);
 ok(s.ln!=='','4: the lobby has its own instruction line: '+s.ln);
 const CN=pp.OL_CONN;ok(CN>=8000&&CN<=12000,'4: CONNECTING may show about 10 s ('+CN+' ms)');
 LK.t0=now-(CN+500);s=S();ok(s.k==='none'&&/k-none/.test(s.cls)&&s.w==='NO LIVE LINK'&&/you will not see their plays live\. you get each result after the play/i.test(s.x),'4: after the timeout CONNECTING becomes NO LIVE LINK (red) with its one-line reason: '+s.w+' / '+s.x);
 reset({room:room('lobby',{st:undefined}),bothAt:now-(CN+3000)});s=S();ok(s.k==='none','4: both seats in for 10 s and no link attempt at all: NO LIVE LINK, never sits on CONNECTING');
 reset({room:room('lobby',{st:undefined}),bothAt:now-500});w.__ppNoLink=true;s=S();ok(s.k==='none','4: a phone that can never link (no WebRTC / blocked) says NO LIVE LINK at once');
 reset({room:room('lobby',{st:undefined}),bothAt:now-500});delete w.RTCPeerConnection;s=S();ok(s.k==='none','4: no RTCPeerConnection: NO LIVE LINK at once');w.RTCPeerConnection=function(){};
 /* 5 LIVE */
 reset({room:room('pick',{st:{s:3,po:'h',h:0,g:0,l:25,d:1,f:35,q:360}}),bothAt:now-9000});up();
 s=S();ok(s.k==='live'&&/k-live/.test(s.cls)&&s.w==='LIVE. CONNECTED'&&s.x==='','5: link open: LIVE. CONNECTED (green), no reason line');
 /* 6 a lost link alone is NOT FRIEND LEFT */
 LK.st={readyState:'closed'};LK.ev={readyState:'closed'};LK.was=true;
 s=S();ok(s.k==='none'&&s.w==='NO LIVE LINK'&&OL.left===0&&s.lbo!=='exit','6: the link was up and is lost: NO LIVE LINK, not FRIEND LEFT, no exit button');
 /* 7 FRIEND LEFT through the real room signal (phase over + lv = the other seat) */
 reset({seat:'h',room:room('pick'),n:-1});w.localStorage.setItem('pixelPigskin.room','{"c":"12345","s":"h","x":'+(now+3600000)+'}');
 pp.olIn(room('over',{n:9,st:undefined,lv:'g'}));
 s=S();ok(OL.fin&&OL.left===1&&s.k==='left'&&/k-left/.test(s.cls)&&s.w==='FRIEND LEFT'&&/your friend left the room/i.test(s.x),'7: the other seat leaves (phase over, lv = them): FRIEND LEFT (red): '+JSON.stringify([s.w,s.x]));
 ok(s.lb&&s.lbo==='exit'&&D.querySelectorAll('#app [data-ol=exit]').length===1&&!/PLAY ON ALONE/.test(D.body.textContent),'7: one LEAVE ROOM button (the final frame has no second one); PLAY ON ALONE is not offered');
 ok(!OL.on||w.localStorage.getItem('pixelPigskin.room')===null,'7: the saved room key is dropped when the game ends');
 /* 8 the room is gone */
 reset({room:room('pick'),n:-1});pp.olGone();s=S();ok(OL.left===2&&s.k==='left'&&/closed or has expired/i.test(s.x),'8: the room document is gone: FRIEND LEFT with the closed-room reason: '+s.x);
 /* 9 a normal end shows no strip */
 reset({room:room('over',{lv:undefined}),n:-1});pp.olFin();s=S();ok(OL.left===0&&!s.on,'9: a game that ended normally shows no strip (the final screen is the whole story)');
 /* 10 one instruction line per moment */
 const L=(o,rm)=>{reset(o);if(rm)OL.room=rm;up();return S()};
 const st=(po)=>({s:3,po,h:0,g:0,l:25,d:1,f:35,q:360});
 s=L({early:3,wd:true},room('pick',{st:st('h')}));ok(/picking their defense\. you can choose your play now/i.test(s.ln),'10: offense, snap locked: '+s.ln);
 s=L({early:3,wd:false},room('pick',{st:st('h')}));ok(/your ball\. choose a play and snap it/i.test(s.ln),'10: offense, snap open: '+s.ln);
 s=L({},room('pick',{st:st('h')}));ok(/picking their defense\. please wait/i.test(s.ln),'10: offense on the waiting screen: '+s.ln);
 s=L({},room('pick',{st:st('g')}));ok(/they have the ball\. pick your defense/i.test(s.ln),'10: defense pick screen: '+s.ln);
 s=L({snap:3,pAt:Date.now()},room('pick',{st:st('g')}));ok(/defense locked in\. waiting for the snap/i.test(s.ln),'10: defense, picked, waiting: '+s.ln);
 reset({room:room('play',{st:st('g')})});s=S();ok(/no live view\. the result shows when the play ends/i.test(s.ln)&&s.k==='none','10: defense during the play, no live link: '+s.ln);
 s=L({},room('play',{st:st('g')}));ok(/defense locked in\. waiting for the snap/i.test(s.ln),'10: defense during the play, link up, live view not on yet: '+s.ln);
 s=L({},room('pat',{st:st('g')}));ok(/choosing an extra point/i.test(s.ln),'10: they choose an extra point: '+s.ln);
 s=L({},room('half',{st:st('g')}));ok(/halftime/i.test(s.ln),'10: halftime, theirs: '+s.ln);
 s=L({},room('play',{st:st('h')}));ok(s.ln==='','10: my own play running: no line');
 /* PICK FOR THEM */
 s=L({early:3,wd:true,vAt:Date.now()-46000},room('pick',{st:st('h')}));ok(s.pk,'10: after 45 s with the snap locked the PICK FOR THEM (AUTO) button shows');
 s=L({early:3,wd:true},room('pick',{st:st('h')}));ok(!s.pk,'10: not before 45 s');
 s=L({early:3,wd:false,vAt:Date.now()-46000},room('pick',{st:st('h')}));ok(!s.pk,'10: not once the pick has come');
 /* 11 STILL WAITING */
 reset({room:room('play',{st:st('g')})});up();OL.seen.at=Date.now()-(pp.OL_AWAY+1500);s=S();
 ok(/still waiting\. your friend may have left the app/i.test(s.ln)&&s.warn&&pp.olBarModel().x==='leave','11: more than OL_AWAY ('+pp.OL_AWAY+' ms) with nothing heard: STILL WAITING line (yellow) and LEAVE ROOM: '+s.ln);
 reset({room:room('play',{st:st('g')})});up();OL.seen.at=Date.now()-5000;s=S();ok(!/still waiting/i.test(s.ln)&&pp.olBarModel().x==='','11: heard from them 5 s ago: no STILL WAITING');
 reset({room:room('pick',{st:st('g')}),snap:3,pAt:Date.now()-1000});up();OL.seen.at=Date.now()-(pp.OL_AWAY+1500);s=S();ok(!/still waiting/i.test(s.ln),'11: just picked (1 s ago): the quiet time before my pick does not count');
 reset({room:room('pick',{st:st('g')}),snap:3,pAt:Date.now()-(pp.OL_AWAY+1500)});up();OL.seen.at=Date.now()-(pp.OL_AWAY+1500);s=S();ok(/still waiting/i.test(s.ln),'11: picked long ago and nothing heard since: STILL WAITING');
 /* 12 version warning, only when known and different */
 reset({room:room('pick',{st:st('g')}),ov:'2.95'});up();s=S();ok(/friend is on version 2\.95\. close and reopen both apps/i.test(s.v),'12: the other phone is on 2.95: the strip says so: '+s.v);
 reset({room:room('pick',{st:st('g')}),ov:PPV.cur()});up();s=S();ok(s.v==='','12: same version: no warning');
 reset({room:room('pick',{st:st('g')})});up();s=S();ok(s.v==='','12: version not known (an older phone sends no hello): no warning');
 ok(/OL\.ov=v/.test(page),'12: the version comes from the link hello (OL.ov); no room field is added');
 /* 13 solo untouched */
 OL.on=false;s=S();ok(!s.on&&pp.olBarModel()===null,'13: not in an online game: no strip, no model');
 /* 14 logged, nothing saved */
 const lines=pp.olgLoad().l.join('\n');ok(/STRIP WAITING FOR FRIEND/.test(l3)&&/STRIP FRIEND JOINED\. CONNECTING/.test(lines)&&/STRIP NO LIVE LINK/.test(lines)&&/STRIP LIVE\. CONNECTED/.test(lines)&&/STRIP FRIEND LEFT/.test(lines),'14: each strip state is one line in the online log (STRIP ...)');
 const ks=lsKeys().split(',').filter(k=>!/pixelPigskin\.(onlog|room)$/.test(k)).join(',');ok(ks===keys0.split(',').filter(k=>!/pixelPigskin\.(onlog|room)$/.test(k)).join(','),'14: nothing new is saved (the strip adds no device key)');
 ok(env.errs.length===0,'15: no console errors in jsdom '+env.errs.slice(0,2).join('|'));

 /* ---------- Part B: the six sizes in real Chrome ---------- */
 let up8140=false;try{const r=await fetch(URL);up8140=r.ok}catch(e){}
 if(!up8140){console.log('NOTE: Part B (layout at six sizes) skipped: the olt.js server is not up on '+URL+' (start it as for olt.js)')}
 else{
  const {chromium}=require('playwright');const b=await chromium.launch();
  const SIZES=[['390x844',390,844,0],['844x390',844,390,0],['360x640',360,640,0],['640x360',640,360,0],['768x1024 iPad',768,1024,1],['1024x768 iPad',1024,768,1]];
  const long='YOUR BALL. CHOOSE A PLAY AND SNAP IT.';
  for(const [nm,vw,vh,pad] of SIZES){
   const c=await b.newContext({viewport:{width:vw,height:vh},hasTouch:true,isMobile:!pad});
   await c.route('**/*',r=>/^http:\/\/localhost/.test(r.request().url())?r.continue():r.abort());
   await c.addInitScript(()=>{try{localStorage.setItem('pixelPigskin.upright','{"v":1,"on":1}')}catch(e){}});
   const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));
   await p.goto(URL);await p.waitForTimeout(400);
   const bad=[];
   const meas=async(what,fl)=>{const r=await p.evaluate(()=>{const b=document.getElementById('olsb'),cs=getComputedStyle(b);if(cs.display==='none')return null;const q=s=>[...b.querySelectorAll(s)].filter(e=>{const c=getComputedStyle(e);return c.display!=='none'&&e.getBoundingClientRect().width>0});
     const rc=b.getBoundingClientRect(),gh=document.getElementById('gh'),g=gh&&getComputedStyle(gh).display!=='none'?gh.getBoundingClientRect():null,bp=document.getElementById('bPlay'),pp2=bp&&getComputedStyle(bp).display!=='none'?bp.getBoundingClientRect():null;
     const txt=q('.olsbw,.olsbx,.olsbv,#lkst,#olsb .olsbk').map(e=>parseFloat(getComputedStyle(e).fontSize)),btn=q('button').map(e=>({h:e.getBoundingClientRect().height,w:e.getBoundingClientRect().width,t:e.textContent}));
     const scr=b.closest('.screen');const par=scr?{sw:scr.scrollWidth,cw:scr.clientWidth}:null;
     return{l:rc.left,t:rc.top,r:rc.right,bt:rc.bottom,vw:innerWidth,vh:innerHeight,gh:g&&{b:g.bottom,t:g.top,l:g.left,r:g.right},bp:pp2&&{l:pp2.left,r:pp2.right,t:pp2.top,b:pp2.bottom},txt,btn,par,tp:parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--tp'))||44,clipX:[...b.querySelectorAll('*')].filter(e=>e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).display!=='none'&&!/^(I|B)$/.test(e.tagName)&&e.clientWidth>0).map(e=>e.id||e.className)}});
    if(!r){bad.push(what+': strip not shown');return}
    if(r.l<-1||r.r>r.vw+1)bad.push(what+': strip sideways '+Math.round(r.l)+'..'+Math.round(r.r)+' of '+r.vw);
    if(!fl&&(r.t<0||r.bt>r.vh))bad.push(what+': strip off the screen '+Math.round(r.t)+'..'+Math.round(r.bt)+' of '+r.vh);
    if(!fl&&r.gh&&!(r.bt<=r.gh.t+1||r.t>=r.gh.b-1||r.r<=r.gh.l+1||r.l>=r.gh.r-1))bad.push(what+': strip covers the banner');
    if(!fl&&r.bp&&!(r.bt<=r.bp.t||r.r<=r.bp.l||r.l>=r.bp.r))bad.push(what+': strip covers the corner button');
    if(r.par&&r.par.sw>r.par.cw+1)bad.push(what+': sideways scroll in the screen');
    if(r.txt.some(f=>f<13))bad.push(what+': text under 13 px '+r.txt.join(','));
    if(r.btn.some(x=>x.h<Math.min(44,r.tp)-.5||(pad&&x.h<52-.5&&/LEAVE/.test(x.t)&&/FRIEND LEFT/.test(what))))bad.push(what+': a button under the tap size '+JSON.stringify(r.btn));
    if(r.clipX.length)bad.push(what+': clipped text in '+r.clipX.join(','))};
   const inject=(o,ln)=>p.evaluate(([o,ln])=>{const pp=window.__pp,OL=pp.OL,LK=pp.LK;Object.assign(OL,{on:true,seat:'h',code:'12345',fin:false,left:0,gone:0,ov:'',pAt:0,bothAt:Date.now()-20000,early:0,wd:false,snap:0,vAt:Date.now(),seen:{t:0,at:Date.now()},vk:'',n:-1,q:[]},o.ol||{});
    OL.room=o.room;LK.pc=null;LK.st=null;LK.ev=null;LK.was=!!o.was;LK.code='';if(o.up){LK.st={readyState:'open'};LK.ev={readyState:'open'}}
    if(o.scr!=null){const e=document.getElementById('ol');e.innerHTML=o.scr;pp.show('ol')}
    pp.olBarSync()},[o,ln]);
   const seats=g=>({h:{u:'a',t:1},g:{u:g?'b':'',t:1}}),st=po=>({s:3,po,h:0,g:0,l:25,d:1,f:35,q:360});
   const frame='<h1 class="mh">PLAY A FRIEND</h1><div class="sm">Delta Vipers (you)</div><div class="row"><button class="btn">START GAME</button></div><button class="btn xs alt" data-ol="leave">LEAVE ROOM</button>';
   /* the room screen: waiting, with the big code */
   await inject({scr:frame,room:{phase:'lobby',seats:seats(false),n:1}});await meas('room waiting',true);
   const big=await p.evaluate(()=>{const k=document.getElementById('olsbk');return k?{fs:parseFloat(getComputedStyle(k).fontSize),sw:k.scrollWidth,cw:k.clientWidth}:null});
   if(!big||big.fs<24||big.sw>big.cw+1)bad.push('room waiting: the code is not large or does not fit '+JSON.stringify(big));
   await inject({scr:frame,room:{phase:'lobby',seats:seats(true),n:1},ol:{bothAt:Date.now()-2000}});await meas('room connecting',true);
   await inject({scr:frame,room:{phase:'pick',seats:seats(true),st:st('g'),n:1},up:true});await meas('pick screen live',true);
   await inject({scr:frame,room:{phase:'lobby',seats:seats(true),n:1},ol:{seat:'g'},was:true});await meas('room guest, no live link',true);
   await inject({scr:frame,room:{phase:'play',seats:seats(true),st:st('g'),n:1},was:true,ol:{ov:'2.95',seen:{t:0,at:Date.now()-60000}}});await meas('room: NO LIVE LINK + version + STILL WAITING',true);
   await inject({scr:'<h1 class="mh">GAME OVER</h1><div class="sm">Delta Vipers 9 - 3 Harbor Hawks</div>',room:{phase:'over',seats:seats(true),lv:'g',n:2},ol:{fin:true,left:1}});await meas('FRIEND LEFT',true);
   /* the field: start a solo game, then show the worst strip over it */
   await p.evaluate(()=>{const pp=window.__pp;pp.stdNew(pp.stdDraft('PROOF 8'),4);pp.show(null);pp.startGame()});await p.waitForTimeout(500);
   if(!await p.evaluate(()=>document.getElementById('app').classList.contains('gm')))bad.push('the game screen did not open');
   await p.evaluate(()=>{const o=window.__pp.OL;o.on=false});
   await inject({room:{phase:'play',seats:seats(true),st:st('g'),n:1},was:true,ol:{ov:'2.95',seen:{t:0,at:Date.now()-60000}}});await meas('field: NO LIVE LINK + version + STILL WAITING + LEAVE ROOM',false);
   await inject({room:{phase:'pick',seats:seats(true),st:st('h'),n:1},up:true,ol:{early:3,wd:true,vAt:Date.now()-46000}});await meas('field: LIVE + locked snap + PICK FOR THEM',false);
   await p.evaluate(()=>{window.__pp.OL.on=false;window.__pp.olBarSync()});
   ok(bad.length===0,nm+': the strip fits (room, pick, field, friend left): nothing clipped or covered, text 13 px+, taps 44 px+'+(bad.length?' '+JSON.stringify(bad.slice(0,4)):''));
   ok(errs.length===0,nm+': no page errors '+errs.slice(0,2).join('|'));
   await c.close()}
  await b.close()}
 console.log(fails?'\nFAILURES: '+fails+' of '+n:'\nALL PASS ('+n+')');process.exit(fails?1:0)})();
