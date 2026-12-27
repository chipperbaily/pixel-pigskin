const PPV=require('./ver.js');
/* v2.85 suite: LIVE LINK 2 folded in (link first, early offense, defense field view, own call drawn, situation bar and banner, AUTO from the situation). The full link checks are in olt.js (node olserve.js t2 lay aud live offline rejoin solo store link); this file checks what the merge could break without a browser. */
const make=require('./glenv.js');const fs=require('fs');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
(async()=>{
 const page=fs.readFileSync('/home/claude/pp/index.html','utf8').replace(/const SND_DATA=\{[\s\S]*?\};/,'').replace(/<script type="text\/plain" id="snddata">[\s\S]*?<\/script>/,'');   /* v4.18: the embedded sound clips are base64 and can spell PFX by chance */
 ok(PPV.ver('2.85').test(page),'0: APP_VERSION is 2.85');
 ok(PPV.sw('55').test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'0: sw.js is pp-v55');
 ok(!/PFX|TESTCOPY|ppTest\.|LINK TEST COPY|pixel-pigskin-test|PP LINK TEST/.test(page),'1: no test-copy marker came over (storage prefix, title, banner, test URL)');
 ok(/OL_KEY='pixelPigskin\.room'/.test(page)&&/OL_URL='https:\/\/chipperbaily\.github\.io\/pixel-pigskin\/'/.test(page),'1: the real storage key and the real game URL are kept');
 ok(/<title>Pixel Pigskin Football<\/title>/.test(page),'1: the page title is the real one');
 ok(/id="olsb"/.test(page)&&/id="lkst"/.test(page)&&/<button id="lkbtn"[^>]*>PICK FOR THEM \(AUTO\)<\/button>/.test(page),'2: head has the status strip (v2.97), the instruction line and the PICK FOR THEM button');
 ok(/function sfx\(n\)\{try\{if\(OL\.on\)lkSfx\(n\)\}catch\(e\)\{[^}]*\}if\(muted\)return/.test(page),'3: sfx sends the sound over the link first (and still honors SOUND OFF)');
 ok(/function showBanner\(t,sub,secs,fn,col,tc\)/.test(page)&&/if\(bnx\)lkBN\(G\.bn\)/.test(page)&&/tc:!!tc,a:0/.test(page),'3: showBanner keeps the real tc and a fields and adds the link banner');
 ok(/if\(OL\.on&&OL\.wd\)return;/.test(page)&&/G\.sn=1;/.test(page),'3: snap waits while the offense is on the field early; the real G.sn stays');
 ok(/LOCKED/.test(page)&&/kh\('K'\)/.test(page),'3: the snap items say LOCKED and keep the real key hints');
 const E=make({}),{pp}=E;
 for(const k of['dcSel','pickSit','lkTagSync','lkStatus','olRoute','fxl','LK','LV','lkUp','gpItems','OL'])ok(pp[k]!==undefined,'4: __pp.'+k+' is exported');
 ok((()=>{try{pp.sfx('beep');return true}catch(e){return false}})(),'5: sfx works in solo (no link)');
 E.w.close();
 console.log('v285: '+(n-fails)+' passed, '+fails+' failed');process.exit(fails?1:0)})();
