const PPV=require('./ver.js');
/* v2.96 check (Dec 4, 2026): the ONLINE LOG in the problem report. The log keeps the newest 60 lines, is mirrored in the device key pixelPigskin.onlog and survives a reload,
   clears on a NEW room (create / join) but not on leaving or a rejoin, SCORE DIFF appears when two scores disagree (room, link, ping), a refused room write is logged,
   page hidden / visible are logged, the report has ONLINE ROOM: NONE with no room and the full block with a room, stays under 20000 characters, and nothing of the log
   is in any other storage key. No gameplay is touched: the live game flow is checked by olt.js (t2, game). */
const make=require('./glenv.js');const fs=require('fs');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
(async()=>{
 const env=make({}),{w,pp}=env,D=w.document,LSx=w.localStorage;
 const page=fs.readFileSync(process.env.PP_INDEX||'/home/claude/pp/index.html','utf8');
 ok(PPV.ver('2.96').test(page)&&PPV.sw('66').test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'0: version 2.96 or newer, sw.js pp-v66 or newer');
 const rep=()=>pp.buildReport('test');
 /* 1 no room */
 ok(/\nONLINE ROOM: NONE\n?/.test(rep()+'\n')&&!/ONLINE LOG/.test(rep()),'1: no room since the last clear: ONLINE ROOM: NONE and no log');
 ok(rep().split('\n').slice(0,3).join('|')==='PIXEL PIGSKIN PROBLEM REPORT|WHAT HAPPENED: test|VERSION: V'+PPV.cur(),'1: the existing first lines are unchanged');
 /* 2 a room starts */
 const OL=pp.OL;OL.on=true;OL.seat='h';OL.code='12345';OL.fin=false;
 pp.olgStart('12345','h','CREATED');
 let m=pp.olgLoad();
 ok(m&&m.c==='12345'&&m.r==='HOST'&&m.l.length===2&&/ROOM CREATED CODE 12345 HOST/.test(m.l[0])&&/VERSION MINE \d+\.\d+/.test(m.l[1]),'2: a created room logs ROOM CREATED (code, role) and my version: '+JSON.stringify(m&&m.l));
 ok(/^\d\d:\d\d /.test(m.l[0]),'2: every line starts mm:ss since the room opened');
 /* 3 ring buffer of 60, newest kept */
 for(let i=1;i<=100;i++)pp.olLog('TEST','LINE '+i);
 m=pp.olgLoad();
 ok(m.l.length===60&&/LINE 100$/.test(m.l[59])&&/LINE 41$/.test(m.l[0]),'3: only the newest 60 lines are kept (LINE 41 to LINE 100)');
 const raw=LSx.getItem('pixelPigskin.onlog');
 ok(raw&&raw.length<=6000&&JSON.parse(raw).l.length===60,'3: mirrored into pixelPigskin.onlog, at most 6000 characters ('+(raw&&raw.length)+')');
 /* 4 survives a reload */
 {const env2=make({pre:ww=>{ww.localStorage.setItem('pixelPigskin.onlog',raw)}});const m2=env2.pp.olgLoad();
  ok(m2&&m2.c==='12345'&&m2.l.length===60&&/LINE 100$/.test(m2.l[59]),'4: a new page (a reload) reads the same log from the device key');
  ok(/ONLINE ROOM: CODE 12345, ROLE HOST, LINK STATE NOW NOT UP \(ROOM ENDED\)/.test(env2.pp.buildReport('x')),'4: and the report after the reload still shows the room');}
 /* 5 snaps and scores */
 OL.s=0;
 pp.olgSt({s:3,po:'h',h:7,g:3,qh:[7,0,0,0],qg:[3,0,0,0],q:812,l:35,d:2,f:45,hf:0,ot:0,pt:0,fp:'h'},'WRITE','pick');
 m=pp.olgLoad();
 ok(/SNAP 3 WRITE PICK OFFENSE 2 & 10 SCORE 7-3 /.test(m.l[m.l.length-1]),'5: a snap line: number, role, down and distance, score mine-theirs: '+m.l[m.l.length-1]);
 /* 6 SCORE DIFF: room, link, ping */
 const n0=m.sd;
 pp.olgChk({s:3,h:7,g:3},'ROOM');
 ok(pp.olgLoad().sd===n0,'6: the same score from another route is no difference');
 pp.olgChk({s:3,h:7,g:6},'LINK');
 m=pp.olgLoad();
 ok(m.sd===n0+1&&/SCORE DIFF SNAP 3 MINE 7-3 OTHER 7-6 VIA LINK/.test(m.l[m.l.length-1]),'6: a different score for the same snap adds SCORE DIFF with both pairs: '+m.l[m.l.length-1]);
 pp.olgChk({s:3,h:7,g:6},'LINK');
 ok(pp.olgLoad().sd===n0+1,'6: the same difference is not counted twice');
 OL.s=3;w.eval('0');pp.lkRxEv(JSON.stringify({n:'PG',s:3,h:14,g:3}));
 ok(pp.olgLoad().sd===n0+2&&/VIA PING/.test(pp.olgLoad().l.slice(-1)[0]),'6: a ping that carries another score for my snap is a SCORE DIFF too');
 pp.lkRxEv(JSON.stringify({n:'PG',s:3,h:7,g:3}));pp.lkRxEv(JSON.stringify({n:'PG'}));
 ok(pp.olgLoad().sd===n0+2,'6: a ping with the same score, or with none (an older phone), is quiet');
 ok(JSON.stringify(pp.olgPing())==='{"s":3,"h":7,"g":3}','6: my ping carries my state score for my newest snap');
 /* 7 other phone's version over the link */
 pp.lkRxEv(JSON.stringify({n:'HI',v:'2.95'}));
 ok(pp.olgLoad().ov==='2.95'&&/VERSION OTHER 2.95 \(DIFFERENT FROM MINE\)/.test(pp.olgLoad().l.slice(-1)[0]),'7: the other phone\'s version arrives in the link hello and is logged');
 /* 8 a refused write */
 pp.olgWrite(false,{code:'permission-denied'},'PK');
 m=pp.olgLoad();
 ok(m.rf===1&&/WRITE REFUSED PERMISSION-DENIED \(PK\)/.test(m.l[m.l.length-1]),'8: a refused room write is logged with the code and the field: '+m.l[m.l.length-1]);
 pp.olgWrite(false,{code:'permission-denied'},'PK');
 ok(pp.olgLoad().rf===2&&pp.olgLoad().l.filter(x=>/WRITE REFUSED/.test(x)).length===1,'8: the count goes up, the line is written once per streak');
 pp.olgWrite(true);
 ok(/WRITE OK AGAIN/.test(pp.olgLoad().l.slice(-1)[0]),'8: the first good write after a streak is logged');
 /* 9 page lifecycle */
 let hid=true;Object.defineProperty(D,'hidden',{configurable:true,get:()=>hid});
 D.dispatchEvent(new w.Event('visibilitychange'));hid=false;D.dispatchEvent(new w.Event('visibilitychange'));
 w.dispatchEvent(new w.Event('pagehide'));w.dispatchEvent(new w.Event('offline'));w.dispatchEvent(new w.Event('online'));w.dispatchEvent(new w.Event('pageshow'));
 const tail=pp.olgLoad().l.slice(-6).join('|');
 ok(/PAGE HIDDEN.*PAGE VISIBLE.*PAGE PAGEHIDE.*PAGE OFFLINE.*PAGE ONLINE.*PAGE PAGESHOW/.test(tail),'9: hidden, visible, pagehide, offline, online, pageshow are logged: '+tail);
 /* 10 the link going away */
 w.eval('0');pp.OL.on=true;const LK=pp.LK;LK.was=true;pp.lkTagSync();
 ok(/LINK LOST ICE|LINK LOST NO PC/.test(pp.olgLoad().l.slice(-2).join('|')),'10: a link that was up and is gone is logged as LINK LOST with its states: '+pp.olgLoad().l.slice(-2).join(' | '));
 /* 11 the report with a room */
 let r=rep();
 ok(/\nONLINE ROOM: CODE 12345, ROLE HOST, LINK STATE NOW LOST, MY VERSION \d+\.\d+, OTHER VERSION 2.95, SNAPS PLAYED 3, SCORE DIFFS 2, REFUSED WRITES 2, SNAP JUMPS 0\nONLINE LOG: ?\n/.test(r),'11: the report has the ONLINE ROOM line with every count');
 ok(r.indexOf('ERRORS:')<r.indexOf('ONLINE ROOM:')&&r.indexOf('ONLINE ROOM:')<r.indexOf('ONLINE LOG:'),'11: it comes after the existing lines, oldest log line first');
 const lines=r.split('\n'),li=lines.indexOf(lines.find(x=>/^ONLINE LOG:/.test(x)));
 ok(/^\d\d:\d\d /.test(lines[li+1])&&/PAGE PAGESHOW|LINK LOST/.test(lines[lines.length-1]),'11: the log lines follow, oldest first');
 /* 12 size */
 for(let i=0;i<80;i++)pp.olLog('LONGLINE','X'.repeat(200)+i);
 r=rep();
 ok(r.length<20000&&pp.olgLoad().l.length<=60&&LSx.getItem('pixelPigskin.onlog').length<=6000,'12: full log: the report is under 20000 characters ('+r.length+') and the key under 6000');
 /* 13 not in any other key, not in a save */
 pp.olLog('MARKER','ZQXMARKQ');
 const others=[];for(let i=0;i<LSx.length;i++){const k=LSx.key(i);if(k!=='pixelPigskin.onlog'&&String(LSx.getItem(k)).indexOf('ZQXMARKQ')>=0)others.push(k)}
 ok(others.length===0&&LSx.getItem('pixelPigskin.onlog').indexOf('ZQXMARKQ')>=0,'13: the marker is only in pixelPigskin.onlog, in no other key');
 try{pp.startGame();pp.saveNow&&pp.saveNow()}catch(e){}
 const others2=[];for(let i=0;i<LSx.length;i++){const k=LSx.key(i);if(k!=='pixelPigskin.onlog'&&String(LSx.getItem(k)).indexOf('ZQXMARKQ')>=0)others2.push(k)}
 ok(others2.length===0,'13: still no other key (a save, the index, backups) after a game start');
 ok(!/SDP|CANDIDATE|a=|v=0|uid|token/i.test(pp.olgLoad().l.join('\n').replace(/VERSION|SUDDEN/g,'')),'13: no SDP, ICE candidate, id or token text in the log');
 /* 14 rejoin keeps the log, a new room clears it, leaving keeps it */
 const before=pp.olgLoad().l.length;
 pp.olgStart('12345','h','REJOIN');
 ok(pp.olgLoad().c==='12345'&&pp.olgLoad().l.length>=Math.min(60,before)&&/ROOM REJOIN CODE 12345 HOST/.test(pp.olgLoad().l.slice(-2)[0]),'14: a rejoin of the same room keeps the log and adds ROOM REJOIN');
 try{pp.olLeave&&pp.olExit()}catch(e){}
 ok(pp.olgLoad()&&pp.olgLoad().c==='12345'&&/I LEFT/.test(pp.olgLoad().l.join('|')),'14: leaving the room does not clear the log (the report is sent after leaving) and logs I LEFT');
 ok(/ONLINE ROOM: CODE 12345, ROLE HOST, LINK STATE NOW .*\(ROOM ENDED\)/.test(rep()),'14: the report after leaving still shows the room, LINK STATE NOW marked ROOM ENDED');
 pp.OL.on=true;pp.olgStart('54321','g','JOINED');
 m=pp.olgLoad();
 ok(m.c==='54321'&&m.r==='GUEST'&&m.l.length===2&&m.sd===0&&m.rf===0&&m.sn===0&&/ROOM JOINED CODE 54321 GUEST/.test(m.l[0]),'14: joining a NEW room clears the log and the counts');
 /* 15 SEND REPORT opens in a live room without touching it */
 pp.OL.on=true;const room0=JSON.stringify([OL.code,OL.seat,OL.on,OL.fin]);
 pp.rpOpen();
 ok(D.getElementById('rp')&&D.getElementById('rp').classList.contains('on')&&/ONLINE ROOM: CODE 54321/.test(D.getElementById('rpout').value),'15: SEND REPORT opens while a room is live and shows the ONLINE ROOM block');
 ok(JSON.stringify([OL.code,OL.seat,OL.on,OL.fin])===room0,'15: opening it leaves the room state as it was');
 pp.rpClose();
 /* 15b: the in-game MENU > SETTINGS panel carries SEND REPORT only while an online room is live, and the report opens above it */
 {const d0=pp.stdDraft('PROOF 8');pp.stdNew(d0,4)}pp.startGame();pp.G().online=false;pp.OL.on=false;pp.pzSet();
 ok(!D.querySelector('#pzs [data-rp=open]'),'15b: solo game: the in-game SETTINGS panel has no SEND REPORT button (unchanged)');
 pp.G().online=true;pp.OL.on=true;pp.OL.fin=false;pp.pzSet();{const tb=D.querySelector('#pzs [data-setc=acct]');if(tb)tb.click()}   /* v3.37: SEND REPORT is on the ACCOUNT page */
 const rb=D.querySelector('#pzs [data-rp=open]');
 ok(!!rb&&rb.textContent==='SEND REPORT','15b: online room live: the in-game SETTINGS panel has a SEND REPORT button');
 rb.click();
 ok(D.getElementById('rp').classList.contains('on')&&D.getElementById('app').lastElementChild===D.getElementById('rp')&&/ONLINE ROOM: CODE 54321/.test(D.getElementById('rpout').value),'15b: tapping it opens the report on top of the SETTINGS panel with the ONLINE ROOM block');
 ok(pp.OL.on&&pp.OL.code==='12345'&&!pp.OL.fin&&pp.G().online,'15b: the room and the game are untouched by opening it');
 pp.rpClose();
 ok(env.errs.length===0,'16: no page errors'+(env.errs.length?': '+env.errs.slice(0,2).join(' / '):''));
 console.log('\nv296: '+(n-fails)+' passed, '+fails+' failed');process.exit(fails?1:0)
})().catch(e=>{console.log('FAIL crashed: '+(e&&e.stack||e));process.exit(1)});
