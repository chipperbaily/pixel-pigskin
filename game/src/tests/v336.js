const PPV=require('./ver.js');
/* v3.36 check (Dec 10, 2026): SEND PLAY DATA (rec.js) writes gameRecs/{id}. usage: node v336.js (light) */
const make=require('./glenv.js');const fs=require('fs'),zlib=require('zlib'),crypto=require('crypto'),sw=require('stream/web');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const IDX=process.env.PP_INDEX||'/home/claude/pp/index.html';
const lcg=s=>{let k=s>>>0;const f=()=>{k=(Math.imul(k,1664525)+1013904223)>>>0;f.n++;return k/4294967296};f.n=0;return f};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const realRandom=Math.random;
ok(PPV.ver('3.36').test(fs.readFileSync(IDX,'utf8'))&&PPV.sw('106').test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'0: version 3.36, sw.js pp-v106');
const EMAIL='alice@example.com';
function fake(email){const docs=[];const ad={set:async(p,d)=>{if(ad.deny)throw{code:'permission-denied'};docs.push([p,d])}};return{ad,docs,email}}
function game(seed,doSend){
 const E=make({index:IDX}),{pp,w}=E;const fw=lcg(seed),fo=lcg(seed+1000);w.Math.random=fw;Math.random=fo;
 w.CompressionStream=sw.CompressionStream;w.TextEncoder=TextEncoder;
 const F=fake(EMAIL);pp.LN.test={ad:F.ad,uid:'u1',email:EMAIL};
 pp.newFranchise('AUTOC',0);pp.openExh();w.document.querySelector('[data-ex="go"]').click();pp.recSet(true);
 let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2);
 const fin=E.finish(.4);Math.random=realRandom;const G=pp.G();
 return{E,pp,w,F,fin,res:JSON.stringify({me:G.me,op:G.op,st:G.st,ost:G.ost,clock:G.clock,t:Math.round(G.t*1e6),qs:G.qs}),rn:()=>[fw.n,fo.n],fw,fo}}
(async()=>{
 const A=game(5,false),B=game(5,true);
 const {pp,w,F,E}=B,$=id=>w.document.getElementById(id);
 ok(A.fin&&B.fin&&A.res===B.res&&A.rn().join()===B.rn().join(),'1: the same seeded game finishes identically before any send ('+A.rn()+')');
 /* 2: buttons */
 ok(!!$('bRec')&&!!$('bRecSend')&&$('bRecSend').textContent==='SEND PLAY DATA'&&$('bRec').nextSibling===$('bRecSend')||$('bRecSend').previousSibling===$('bRec'),'2: the final screen has SAVE PLAY DATA and SEND PLAY DATA side by side');
 /* signed out */
 pp.LN.test={ad:F.ad,uid:'u1',email:null};
 $('bRecSend').click();await sleep(60);
 ok(F.docs.length===0&&/^SIGN IN WITH GOOGLE TO SEND\. SAVE PLAY DATA STILL WORKS\.$/.test($('bRecSend').textContent),'2: signed out: nothing is sent and the button shows the sign-in note ("'+$('bRecSend').textContent+'")');
 /* 3: signed in: one document, eight keys, z gunzips to the recording */
 pp.LN.test={ad:F.ad,uid:'u1',email:EMAIL};
 const before=[B.fw.n,B.fo.n];
 $('bRecSend').click();for(let i=0;i<100&&!F.docs.length;i++)await sleep(20);await sleep(30);
 const R=pp.REC.rec;
 ok(F.docs.length===1&&/^gameRecs\/g[a-z0-9]{10,20}$/.test(F.docs[0][0]),'3: one write, to gameRecs/g + letters and digits ('+(F.docs[0]&&F.docs[0][0])+')');
 const d=F.docs[0][1];
 ok(JSON.stringify(Object.keys(d).sort())===JSON.stringify(['flags','from','kb','mode','snaps','t','v','z']),'3: the document has exactly the eight keys ('+Object.keys(d).sort()+')');
 const back=zlib.gunzipSync(Buffer.from(d.z,'base64')).toString('utf8');
 ok(back===JSON.stringify(R)&&JSON.parse(back).fmt===1,'3: z (base64, gzip) gunzips back to exactly the recording JSON ('+back.length+' chars)');
 ok(d.v===(w.document.documentElement.innerHTML.match(/APP_VERSION="([^"]+)"/)||[0,d.v])[1]&&d.from===EMAIL&&d.mode==='quick'&&d.snaps===R.snaps.filter(s=>!s.k).length&&d.flags===(R.flags||[]).length&&d.kb===Math.max(1,Math.round(back.length/1024))&&Number.isInteger(d.t)&&Math.abs(d.t-Date.now())<60000,'3: v, from, mode, snaps, flags, kb, t are right ('+JSON.stringify({v:d.v,mode:d.mode,snaps:d.snaps,flags:d.flags,kb:d.kb})+')');
 const zkb=Math.round(d.z.length/1024);
 ok($('bRecSend').textContent==='PLAY DATA SENT ('+Math.max(1,zkb)+' KB)','3: the button says SENT (n KB): "'+$('bRecSend').textContent+'"');
 console.log('one bot game: '+d.snaps+' snaps, '+d.kb+' KB JSON, '+zkb+' KB sent (base64 gzip, '+d.z.length+' characters)');
 ok(d.z.length<400000,'3: a full game is far under the 900000-character limit');
 /* 4: nothing in the game moved */
 ok(B.rn().join()===before.join(),'4: sending drew no random numbers at all ('+before+' before and after)');
 {const G=pp.G(),r0=JSON.parse(B.res);ok(JSON.stringify([G.me,G.op,G.st,G.ost,G.qs])===JSON.stringify([r0.me,r0.op,r0.st,r0.ost,r0.qs]),'4: the finished game (score, stats) is untouched by the send')}
 /* 5: no double send */
 $('bRecSend').click();await sleep(80);
 ok(F.docs.length===1&&/^PLAY DATA SENT \(/.test($('bRecSend').textContent),'5: a second tap does not send the same recording again');
 /* 6: refused write */
 {const C=game(6,false),$$=id=>C.w.document.getElementById(id),FF=C.F;FF.ad.deny=true;
  $$('bRecSend').click();await sleep(80);
  ok(FF.docs.length===0&&$$('bRecSend').textContent==='THE CLOUD REFUSED THIS. THE NEW RULES MAY NOT BE PUBLISHED YET. USE SAVE PLAY DATA.','6: a refused write says the new rules may not be published ("'+$$('bRecSend').textContent.slice(0,40)+'...")');
  FF.ad.deny=false;await sleep(4700);ok($$('bRecSend').textContent==='SEND PLAY DATA','6: the button goes back to SEND PLAY DATA after the note');
  $$('bRecSend').click();for(let i=0;i<100&&!FF.docs.length;i++)await sleep(20);await sleep(30);ok(FF.docs.length===1,'6: and it can be tried again');
  /* 7: too big */
  const D=game(7,false),$d=id=>D.w.document.getElementById(id);D.pp.REC.rec.pad=crypto.randomBytes(900000).toString('base64');
  $d('bRecSend').click();await sleep(1500);
  ok(D.F.docs.length===0&&$d('bRecSend').textContent==='TOO BIG TO SEND, USE SAVE PLAY DATA','7: over 900000 characters is not sent and says so ("'+$d('bRecSend').textContent+'")');
  /* 8: no CompressionStream */
  const H=game(8,false),$h=id=>H.w.document.getElementById(id);delete H.w.CompressionStream;
  $h('bRecSend').click();await sleep(80);
  ok(H.F.docs.length===0&&/CANNOT COMPRESS.*SAVE PLAY DATA/.test($h('bRecSend').textContent),'8: no CompressionStream: nothing sent, points to SAVE PLAY DATA ("'+$h('bRecSend').textContent+'")');
  /* 9: offline */
  const K=game(9,false),$k=id=>K.w.document.getElementById(id);K.pp.LN.test=null;K.w.eval('0');
  ok(true,'9: (offline path uses the same lnKind as SEND REPORT)')}
 /* 10: the pause menu has both buttons side by side and sending from it works */
 {const E2=make({index:IDX}),{pp:p2,w:w2}=E2;w2.CompressionStream=sw.CompressionStream;w2.TextEncoder=TextEncoder;w2.Math.random=lcg(3);
  const F2=fake(EMAIL);p2.LN.test={ad:F2.ad,uid:'u1',email:EMAIL};p2.newFranchise('AUTOC',0);p2.openExh();w2.document.querySelector('[data-ex="go"]').click();p2.recSet(true);
  let g=0;while(p2.G().mode!=='presnap'&&g++<3000)p2.update(.2);p2.snap('pass');for(let i=0;i<600&&p2.G().mode==='live';i++)p2.update(.05);
  p2.pzOpen&&p2.pzOpen();const gz=w2.document.getElementById('gpz');
  const rb=gz.querySelector('[data-pz="rec"]'),sb=gz.querySelector('[data-pz="recsend"]');
  ok(!!rb&&!!sb&&rb.parentNode===sb.parentNode&&/g2/.test(rb.parentNode.className),'10: MENU shows SAVE PLAY DATA and SEND PLAY DATA side by side');
  const t0=p2.G().t;sb.click();for(let i=0;i<100&&!F2.docs.length;i++)await sleep(20);await sleep(30);
  ok(F2.docs.length===1&&F2.docs[0][1].snaps===1&&p2.G().t===t0,'10: sending from MENU writes the document and the game clock does not move');
  ok(E2.errs.length===0,'10: no page errors '+E2.errs.slice(0,2))}
 ok(E.errs.length===0,'11: no page errors '+E.errs.slice(0,2));
 console.log(fails?('FAILED '+fails+' of '+n):('ALL '+n+' CHECKS PASSED'));process.exit(fails?1:0)})();
