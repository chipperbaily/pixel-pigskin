/* ---------- v4.45 (bulletin #103, stage 2): ONE MOMENTS QUEUE. Every on-screen message goes through moment(kind, text, opts).
   Kinds, their area and their one look:
     BANNER  (top / field band): TOUCHDOWN, FIELD GOAL IS GOOD!, result and OT banners. The game's banner mode (G.mode 'banner', drawn by p4.js); showBanner emits BANNER and
             this file holds it as the top moment while it shows.
     CALLOUT (field): the pop words on the field (JUKE!, INTERCEPTED!, +12). Pixel font 8, rising for 1 s (fx[], drawn by p4.js). Two at once never overlap: a new one takes the
             next row up. None is drawn under a banner.
     COACH   (bottom): a coach line in the game (white on the dark note, 4 s).
     TIP     (top, under the scoreboard): the one-time CASUAL tips (HOT, robber, rotation, tells): a line under the scoreboard (#mqtip, v5.81), 5 s. The engine still sets G.hotMsg / G.tipTxt
             (ors.js, rob.js, tl.js); mqTick turns that into a TIP.
     TOAST   (bottom): system notes (saved, synced, offline, errors): yellow on the dark note, 2.8 s. notice() (p1.js) calls moment('TOAST').
   Priority BANNER > CALLOUT > COACH > TIP > TOAST. One at a time per area. A lower one waits (or is dropped once stale) and is never drawn on top of a higher one; a higher
   one replaces a lower one that is showing. Nothing in the bottom area shows over the CALL A PLAY sheet, the defense pick, a live snap's controls or a kick / try choice;
   a TIP waits while a banner shows. Reduced motion: the note appears without the fade. PRESENTATION QUICK still shortens what it shortened (banners: their own timers).
   Screen-side only (index.html, built after fx-listen.js); engine.js has no moment(), and every caller guards for that. ---------- */
const MQ_PRI={BANNER:5,CALLOUT:4,COACH:3,TIP:2,TOAST:1};
const MQ_AREA={BANNER:'top',CALLOUT:'field',COACH:'bottom',TIP:'top',TOAST:'bottom'};
const MQ_SECS={TIP:5,TOAST:2.8,COACH:4};
const MQ_STALE={TIP:8,TOAST:10,COACH:12};
const MQ={q:{top:[],bottom:[]},cur:{top:null,bottom:null},seen:[],el:null,tm:0,bnY:-1};
const mqNow=()=>{try{return performance.now()/1000}catch(e){return Date.now()/1000}};
function moment(kind,text,o){o=o||{};const m={kind,text:String(text==null?'':text),o,pri:MQ_PRI[kind]||0,t0:mqNow(),at:0};
 try{MQ.seen.push(kind+':'+m.text);if(MQ.seen.length>300)MQ.seen.splice(0,100)}catch(e){quiet('mq:moment',e)}
 if(kind==='CALLOUT'){mqCallout(m);return m}
 if(kind==='BANNER'){const c=MQ.cur.top;if(c&&c.kind!=='BANNER'){c.held=1;MQ.q.top.unshift(c)}m.at=m.t0;MQ.cur.top=m;return m}
 const a=MQ_AREA[kind]||'bottom';
 if(kind==='TOAST'){MQ.q.bottom=MQ.q.bottom.filter(x=>x.kind!=='TOAST');const c=MQ.cur.bottom;if(c&&c.kind==='TOAST'){mqShow('bottom',m);return m}}   /* a newer note replaces the last, as notice() always did */
 MQ.q[a].push(m);MQ.q[a].sort((x,y)=>y.pri-x.pri||x.t0-y.t0);mqPump();return m}
/* is a banner on screen? (the touchdown push-in counts too) */
const mqBanner=()=>{try{return !!(G&&G.mode==='banner')}catch(e){return false}};
/* the bottom area is busy while the player needs it: the call sheet, the defense pick, a live snap, a kick aim or a try / kick choice, the timeout question */
function mqBottomBusy(){try{if(typeof PC!=='undefined'&&PC.on)return true;if(!G||typeof UI!=='undefined'&&UI.scr&&UI.scr!=='game')return false;
 return /^(live|dcall|kickaim|patchoice|toask)$/.test(G.mode)}catch(e){return false}}
function mqBusy(a){return a==='top'?mqBanner():mqBottomBusy()}
function mqShow(a,m){m.at=mqNow();MQ.cur[a]=m;if(a==='bottom')mqDom(m)}
function mqEnd(a){const c=MQ.cur[a];MQ.cur[a]=null;if(c&&a==='bottom')mqDomHide()}
function mqPump(){const now=mqNow();
 /* v6.75 (#916): THEIR DRIVE has the whole screen: a note that is up, and those that wait, come after it, with the time they had left */
 if(PBP.on){for(const a of['top','bottom']){const c=MQ.cur[a];if(c&&c.kind!=='BANNER'){mqEnd(a);c.held=1;c.o=Object.assign({},c.o,{secs:Math.max(1.5,(c.o.secs||MQ_SECS[c.kind]||3)-(now-c.at))});MQ.q[a].unshift(c)}for(const m of MQ.q[a])m.t0=now}clearTimeout(MQ.tm);MQ.tm=setTimeout(mqPump,200);return}
 for(const a of ['top','bottom']){let c=MQ.cur[a];
  if(c){if(c.kind==='BANNER'){if(!mqBanner()){MQ.cur[a]=null;c=null}}
   else if(now-c.at>=(c.o.secs||MQ_SECS[c.kind]||3)||a==='bottom'&&mqBusy(a)){mqEnd(a);c=null}}
  MQ.q[a]=MQ.q[a].filter(m=>now-m.t0<(m.o.stale||MQ_STALE[m.kind]||10)+(m.held?MQ_SECS[m.kind]||3:0));   /* stale ones are dropped, never shown late */
  const n=MQ.q[a][0];if(!n)continue;
  if(c&&c.pri>=n.pri)continue;   /* one at a time; a lower or equal one waits */
  if(mqBusy(a))continue;
  if(c){mqEnd(a);c.held=1;c.t0=now;c.o=Object.assign({},c.o,{secs:Math.max(.8,(c.o.secs||MQ_SECS[c.kind]||3)-(now-c.at))});MQ.q[a].push(c)}   /* the lower one waits its turn again, with the time it had left */
  MQ.q[a].shift();MQ.q[a].sort((x,y)=>y.pri-x.pri||x.t0-y.t0);mqShow(a,n)}
 clearTimeout(MQ.tm);if(MQ.cur.bottom||MQ.q.bottom.length||MQ.q.top.length&&!(typeof GMD!=='undefined'&&GMD))MQ.tm=setTimeout(mqPump,200)}
/* every frame of a game (p4.js update): the engine's tip line becomes a TIP; the queue moves */
/* v5.81 (#498): the tip is a line of its own under the scoreboard, on a dark back, in both engines (it was small orange pixel text over the players, and STADIUM's 3D field covered it) */
function mqTip(){try{const c=MQ.cur.top,on=!!(c&&c.kind==='TIP'&&!HL.rp&&!mqBanner()&&!sheetOpen()&&GMD&&!(TUT.on&&G.tut));let e=document.getElementById('mqtip');if(on&&!e){e=document.createElement('div');e.id='mqtip';e.setAttribute('role','status');document.getElementById('app').appendChild(e)}
 if(on){if(e.textContent!==c.text)e.textContent=c.text;e.className=n3Game()&&n3Bh(N3.cam)?'':driveL()?'tl':'tr'}   /* v6.73 (#892): on a low screen it stands on the open field, not over the top receiver (css) */
 ctlWant('mqtip',on)}catch(e){quiet('mq:mqTip',e)}}
function mqTick(){mqTip();try{if(G&&G.hotMsg){const t=G.tipTxt||(typeof HOT_TIP!=='undefined'?HOT_TIP():'');G.hotMsg=0;G.tipTxt=null;if(t)moment('TIP',t)}}catch(e){quiet('mq:mqTick',e)}mqPump()}
/* v4.59 (#137): ONE place that says a sheet or dialog is open (the CSS rule in css-game.css is the same list) */
function sheetOpen(){try{const o=ctlOverlays();return o.includes('sheet')||o.includes('pause')||o.includes('pauseSet')}catch(e){return false}}   /* v4.84 (#196): the same overlay list as the game controls (ctl.js) */
/* CALLOUT: the field word (was pop's fx.push). A new word takes the next row up when it would cover one still rising (4 rows at most) */
function mqCallout(m){const o=m.o,f={t:m.text,x:o.x,y:o.y,c:o.c||'#fff',life:1,dy:0};
 try{const X=sx(f.x),Y=sy(f.y)-14,w=f.t.length*6+8;let row=0;
  for(;row<4;row++){const yy=Y-row*12;if(!fx.some(g=>Math.abs(sx(g.x)-X)<(w+g.t.length*6+8)/2&&Math.abs(sy(g.y)-g.life*14+(g.dy||0)-yy)<12))break}
  f.dy=-row*12}catch(e){quiet('mq:mqCallout',e)}
 fx.push(f)}
/* p4.js: is this field word under the banner on screen? (a banner wins; a word under it isn't drawn, and keeps rising unseen) */
function mqCovered(y){try{if(!mqBanner()||G.bn&&G.bn.pre>0)return false;return MQ.bnY<0||y<MQ.bnY}catch(e){return false}}
/* the bottom note: the look notice() had (one element, #saveNote) */
function mqDom(m){try{const host=document.getElementById('app')||document.body;let e=MQ.el;
 if(!e){e=MQ.el=document.createElement('div');e.id='saveNote';e.setAttribute('role','status');e.setAttribute('aria-live','polite');
  e.style.cssText='position:absolute;left:50%;bottom:.8em;transform:translateX(-50%);z-index:99;pointer-events:none;background:rgba(8,12,24,.92);color:var(--c-acc);border:.15em solid #2e4170;padding:.5em .9em;font-size:.7em;white-space:nowrap;opacity:0;transition:opacity .25s'}
 if(e.parentNode!==host)host.appendChild(e);
 e.style.transition=(typeof RM==='function'&&RM())?'none':'opacity .25s';e.style.color=m.kind==='COACH'?'#fff':'#ffd400';e.dataset.kind=m.kind;
 e.textContent=m.text;e.style.opacity='1';clearTimeout(MQ.hid);MQ.hid=setTimeout(mqPump,(m.o.secs||MQ_SECS[m.kind]||3)*1000+20)}catch(x){quiet('mq:mqDom',x)}}
function mqDomHide(){try{const e=MQ.el;if(!e)return;e.style.opacity='0';clearTimeout(MQ.hid);MQ.hid=setTimeout(()=>{if(!MQ.cur.bottom)e.textContent=''},400)}catch(x){quiet('mq:mqDomHide',x)}}
/* noticeClear() and leaving a screen: drop the bottom note and anything waiting there */
function mqClear(kind){MQ.q.bottom=MQ.q.bottom.filter(m=>kind&&m.kind!==kind);const c=MQ.cur.bottom;if(c&&(!kind||c.kind===kind)){MQ.cur.bottom=null;try{if(MQ.el){MQ.el.style.opacity='0';MQ.el.textContent=''}}catch(e){quiet('mq:mqClear',e)}}}
try{queueMicrotask(()=>{try{if(window.__pp)window.__pp.MQ=MQ}catch(e){quiet('mq:start',e)}})}catch(e){quiet('mq:start',e)}
