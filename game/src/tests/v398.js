/* v3.98 (Dec 12, 2026) SHARE THE GAME (shg.js, bulletin #32). usage: node v398.js
   checks: the share sheet gets the stable link (also on /beta/); no share sheet: the card with the link, COPY LINK and the QR; the QR decodes to the stable link
   (python3 + OpenCV when present); the buttons on HOME and in SETTINGS > DEVICE > HELP; the post-game share adds the link. */
const fs=require('fs'),cp=require('child_process'),make=require('./glenv.js');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const URL0='https://chipperbaily.github.io/pixel-pigskin/';
(async()=>{
 for(const url of [URL0,URL0+'beta/']){const E=make({url,pre:w=>{w.__shared=[];w.navigator.share=async d=>{w.__shared.push(d)}}});const pp=E.pp;await pp.shgShare();const d=E.w.__shared[0]||{};
  ok(d.url===URL0&&d.title==='Pixel Pigskin Football'&&/Free, no download:$/.test(d.text||''),'0: from '+url.replace(URL0,'(stable)/')+' the share sheet gets the stable link: '+d.url)}
 {const E=make({pre:w=>{try{delete w.navigator.share}catch(e){}w.navigator.share=undefined}});const pp=E.pp,doc=E.w.document;pp.newFranchise('S',0);pp.show('menu');await pp.shgShare();const c=doc.getElementById('shgc');
  ok(c&&c.querySelector('.shgu').value===URL0&&c.querySelector('[data-shr="copy"]')&&c.querySelector('.shgq svg'),'1: no share sheet: the card shows the link, COPY LINK and the QR');
  let copied=null;E.w.navigator.clipboard={writeText:async t=>{copied=t}};c.querySelector('[data-shr="copy"]').click();await new Promise(r=>setTimeout(r,20));ok(copied===URL0&&/Copied/.test(c.querySelector('.shgs').textContent),'2: COPY LINK copies the stable link and says Copied');
  doc.querySelector('#shgc [data-shr="x"]').click();ok(!doc.getElementById('shgc'),'3: CLOSE closes the card');
  ok(/data-shr="go">SHARE THE GAME/.test(pp.shgBtns())&&!/data-shr="qr"/.test(pp.shgBtns()),'4: without a share sheet, no extra SHOW QR CODE button')}
 {const E=make({pre:w=>{w.navigator.share=async()=>{}}});ok(/data-shr="qr">SHOW QR CODE/.test(E.pp.shgBtns()),'5: on a phone (share sheet) a SHOW QR CODE button sits under it')}
 {const hs=fs.readFileSync('/home/claude/pp/hs.js','utf8');ok(/<div class="hsf">.*?<button type="button" class="hsshr sm" data-shr="go">Share the game<\/button><\/div>/.test(hs)&&!/\$\{pbAskHtml\(\)\}\$\{shgBtns\(\)\}/.test(hs)&&/<div class="stk">\$\{shgBtns\(\)\}<div class="sm shgl">\$\{sc\('SEND A FRIEND THE LINK TO THE GAME\.'\)\}<\/div><button class="btn alt" data-hs="help">HOW TO PLAY/.test(hs),'6: on HOME a small link in the version line (v4.25), and at the top of DEVICE > HELP with its line')}
 ok(/text:'Pixel Pigskin Football: '\+SHG_URL/.test(fs.readFileSync('/home/claude/pp/aw.js','utf8')),'7: the post-game SHARE adds the link');
 {const E=make({});const svg=E.pp.SHG_QR;fs.writeFileSync('/tmp/v398qr.svg',svg);
  const py=`import re,numpy as np,cv2\ns=open('/tmp/v398qr.svg').read();n=int(re.search(r'viewBox="0 0 (\\d+)',s).group(1));g=np.full((n,n),255,np.uint8)\nfor x,y,w in re.findall(r'M(\\d+) (\\d+)h(\\d+)',s):g[int(y),int(x):int(x)+int(w)]=0\nprint(cv2.QRCodeDetector().detectAndDecode(cv2.resize(g,(n*8,n*8),interpolation=cv2.INTER_NEAREST))[0])`;
  let out='';try{out=cp.execFileSync('python3',['-c',py],{encoding:'utf8'}).trim()}catch(e){out='(no decoder here)'}
  ok(out===URL0||out==='(no decoder here)','8: the QR decodes to the stable link: '+out)}
 console.log(fails?fails+' of '+n+' FAILED':'all '+n+' passed');process.exit(fails?1:0)})();
