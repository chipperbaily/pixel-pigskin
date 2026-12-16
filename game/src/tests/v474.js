/* v4.74 (#156 BUILD B: SAVES AND SOUND) check. usage: node v474.js (jsdom). The own-code-on-this-phone flow is in cgt.js section 8. */
const make=require('./glenv.js'),fs=require('fs');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c)fails++;console.log((c?'ok   ':'FAIL ')+m)};
(async()=>{const html=fs.readFileSync('/home/claude/pp/index.html','utf8'),src=f=>fs.readFileSync('/home/claude/pp/'+f,'utf8');
 ok(/APP_VERSION="(?:[5-9]\.\d\d|4\.(7[4-9]|[89]\d))"/.test(html),'0: version 4.74 or later');
 /* 1. the upload that was saved over gets booked again */
 ok(/p\.w=null;else cgAutoSoon\(CGA_GAP\+100\)/.test(src('cg.js'))&&/if\(CGA\.busy\[id\]\)\{again=Math\.max\(again,3000\);continue\}/.test(src('cg.js')),'1: saved again during an upload: another upload is booked (no stuck "Uploading soon")');
 {const E=make({url:'https://chipperbaily.github.io/pixel-pigskin/'}),{w,pp}=E;await new Promise(r=>setTimeout(r,0));const S0=pp.stdDraft('SAVES');pp.stdNew(S0,1);const id=pp.S().id;pp.saveNow();
  pp.cgPut(id,'ABCD-EFGH-JKMN-PQRS',1900000000000);w.localStorage.setItem('pixelPigskin.cloud',JSON.stringify({v:1,m:{[id]:{c:'ABCD-EFGH-JKMN-PQRS',u:1900000000000,w:1}}}));
  pp.CGA.t=0;pp.cgShow('list');ok(!!pp.CGA.t,'1: opening SAVES AND CODES books an upload for a league still waiting');
  const t=w.document.getElementById('cg').textContent;
  ok(/FILE BACKUPS/i.test(t)&&!!w.document.querySelector('#cg .cgfb [data-bk=allfile]')&&!!w.document.querySelector('#cg .cgfb [data-bk=import]')&&/SAVE A BACKUP FILE/i.test(t),'3: FILE BACKUPS has SAVE A BACKUP FILE and OPEN A BACKUP FILE');
  pp.cgShow('code','ABCD-EFGH-JKMN-PQRS');const c=w.document.getElementById('cg').textContent;
  ok(/Write this code down\. It opens this league on any phone\./.test(c)&&/Playing on two phones\? Use the newest one\./.test(c)&&!/GAME OWNER|game owner/.test(c),'6: plain words on the code screen');
  /* 5. the league type, not STANDARD */
  const ix=JSON.parse(w.localStorage.getItem('pixelPigskin.idx')||'[]'),e=ix.find(x=>x.id===id);const inf=pp.hsInfo(e);ok(inf.tag==='8 TEAMS','5: the league list says 8 TEAMS ('+inf.tag+')');
  ok(pp.hsKind({std:{shape:{k:'COLLEGE'},teams:new Array(16)}})==='COLLEGE'&&pp.hsKind({std:{shape:{k:'NFL'},teams:new Array(32)}})==='32 TEAMS','5: COLLEGE and 32 TEAMS');
  E.w.close()}
 /* 4. an old 5-digit code is labelled */
 ok(/'old code ':'code '/.test(src('cg.js')),'4: an old 5-digit link code reads "old code"');
 /* 6. KEEP IT SAFE after the first game, not at START LEAGUE */
 ok(!/setTimeout\(\(\)=>cgOffer\(S&&S\.id\),400\)/.test(src('hm.js'))&&/g<1\)return;/.test(src('bk.js')),'6: START LEAGUE no longer asks; the GAME tab asks after the first game');
 /* 7. the HOME music button */
 {const E=make({pre:w=>{w.localStorage.setItem('pixelPigskin.sound','0')}}),{w,pp}=E;await new Promise(r=>setTimeout(r,0));
  ok(/hsmu off/.test(pp.hsMuHtml())&&/Music is off/.test(pp.hsMuHtml()),'7: SOUND off: the music button shows off');
  const d=w.document.createElement('div');d.innerHTML=pp.hsMuHtml();w.document.body.appendChild(d);d.firstElementChild.click();
  ok(pp.muted()===false&&pp.volGet('music')>0&&!/hsmu off/.test(pp.hsMuHtml()),'7: tapping it turns SOUND on and MUSIC back on (music '+pp.volGet('music')+')');
  w.document.querySelector('[data-hsmu]').click();
  ok(pp.muted()===false&&pp.volGet('music')===0&&/hsmu off/.test(pp.hsMuHtml()),'7: tapping it again turns MUSIC off and leaves SOUND on');
  E.w.close()}
 {const E=make({pre:w=>{w.localStorage.setItem('pixelPigskin.sound','0')}}),{w,pp}=E;await new Promise(r=>setTimeout(r,0));
  ok(/Effects, crowd and music show here when sound is on\./.test(w.eval?'':'')||/Effects, crowd and music show here when sound is on\./.test(src('hp.js')),'7: the SOUND row says where the sliders went');
  ok(pp.volGet('music')===18,'7: the #98 half-volume music default is in (18)');E.w.close()}
 console.log(fails?fails+' of '+n+' FAILED':'ALL '+n+' OK');process.exit(fails?1:0)})().catch(e=>{console.log('FAIL v474: '+e.stack);process.exit(1)});
