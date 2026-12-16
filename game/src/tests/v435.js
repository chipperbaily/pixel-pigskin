/* v4.35 (Dec 13, 2026; owner's playtest): the playbook screens and the play window, the version bar on HOME, SIGN IN in SETTINGS, the playbook question. usage: as v417.js */
const {chromium}=require('playwright');const fs=require('fs');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
(async()=>{
 const html=fs.readFileSync('/home/claude/pp/index.html','utf8');
 ok(/APP_VERSION="(?:[5-9]\.\d\d|4\.(3[5-9]|[4-9]\d))"/.test(html)&&/pp-v(20[5-9]|2[1-9]\d)/.test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'0: version 4.35 or newer');
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const c=await b.newContext({viewport:{width:1180,height:820}});await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','standard');window.__nvOn=true;window.__TITLE=1;window.__nvFetch=async()=>'9.99'});
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));await p.goto('file:///home/claude/pp/index.html');await p.waitForFunction(()=>window.__pp);await p.waitForTimeout(300);
 const r=await p.evaluate(async()=>{const pp=window.__pp,o={},W=()=>new Promise(r=>setTimeout(r,60)),$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
  pp.newFranchise('PB',0);pp.ttlShow(true);await pp.nvCheck(true);await W();
  o.nvHome=!!$('#ttl #nvbar');pp.ttlShow(true);await W();o.nvHome2=!!$('#ttl #nvbar');
  /* the book */
  pp.openBook();await W();const S=pp.S(),bk=$('#book');
  pp.ofxSet('SIMPLE');pp.boDraw();o.simple={cards:$$('#book .bkc[data-bpi]').length,tabs:$$('#book [data-bal]').length,bar:!!$('#book .bkbar'),bkt:$$('#book .bkt').length,line:$$('#book .bkds').filter(x=>x.textContent.trim()).length,star:$$('#book .bkf').length,open:!!$('#book [data-bk="open"]'),rall:!!$('#book [data-bk="rall"]')};
  /* the i on a card */
  $('#book .bkc[data-bpi]').click();await W();let d=$('#dcip');o.win={pic:!!(d&&d.querySelector('canvas')),txt:d?d.innerText.length:0,btns:d?$$('#dcip .pdwa button').map(x=>x.textContent.trim()):[],x:!!(d&&(d.querySelector('.pdwx')||d.querySelector('.pdwbk')))};
  /* favorite from the window */
  const fi=+$('#book .bkc[data-bpi]').dataset.bpi;$('#dcip [data-pw="fav"]').click();await W();o.favWin=pp.favHas(S.plays[fi].name)&&/FAVORITE/.test($('#dcip [data-pw="fav"]').textContent);pp.dciClose();await W();
  o.starOn=$$('#book .star.on').length>=1;
  /* BASIC: concept cards like the others; formations in the window */
  pp.ofxSet('BASIC');pp.boDraw();o.basic={cards:$$('#book .bkc[data-bpc]').length,strip:$$('#book .ofst,#book [data-ofs]').length,bar:!!$('#book .bkbar')};
  const sl=$$('#book .bkc[data-bpc]').find(x=>x.dataset.bpc==='SLANTS');sl.click();await W();d=$('#dcip');const fb=d?$$('#dcip [data-pwf]'):[];o.forms=fb.map(x=>x.textContent);
  if(fb[1]){fb[1].click();await W()}o.picked=JSON.parse(localStorage.getItem('pixelPigskin.ofxs')||'{}').SLANTS;o.pickedOn=!!$$('#dcip [data-pwf]').find(x=>x.classList.contains('sel')&&x.textContent===o.forms[1]);pp.dciClose();
  /* ADVANCED: MINE plays get an X, tap twice to delete */
  const cp=JSON.parse(JSON.stringify(S.plays[0]));cp.name='MY TEST';cp.p[0].d=11;S.plays.push(cp);pp.ofxSet('ADVANCED');pp.boDraw();await W();
  const n0=S.plays.length;o.xs=$$('#book .bkdel').length;{const mi=S.plays.findIndex(q=>q.name==='MY TEST');$$('#book .bkc[data-bpi]').find(c=>+c.dataset.bpi===mi).click();await W();$('#dcip [data-pw="del"]').click();await W();o.ask=/TAP AGAIN/.test($('#dcip [data-pw="del"]').textContent)&&S.plays.length===n0;$('#dcip [data-pw="del"]').click();await W();o.gone=S.plays.length===n0-1&&!S.plays.some(q=>q.name==='MY TEST')}
  o.adv={bar:!!$('#book .bkbar'),rall:!!$('#book [data-bk="rall"]'),filters:!!$('#book .bkfl .pff [data-pf="cn"]')};
  /* OPEN DESIGNER opens the play you last opened; no play selector */
  pp.pdwPlay(5);await W();pp.dciClose();pp.BOK.fold='bo';pp.boDraw();$('#book [data-bk="open"]').click();await W();o.ds={on:pp.DS().on,i:pp.DS().i,sel:!!$('#pdSel'),copy:!!$('#pdp [data-a="copy"]'),newb:!!$('#pdp [data-a="new"]')};$('#pdp [data-a="back"]').click();await W();
  /* SETTINGS: RESTORE DEFAULT row and SIGN IN */
  o.rdRowH=pp.rdRow();o.rdRow=/DEFAULT PLAYBOOK/i.test(o.rdRowH)&&/data-rdp/.test(o.rdRowH);
  /* the playbook question after a choice on HOME: none; the conflict one in plain words */
  localStorage.setItem('pixelPigskin.playbook.lost',JSON.stringify({v:1,why:'choice',n:1,plays:[S.plays[0]]}));o.choice=pp.pbLostHtml();
  localStorage.setItem('pixelPigskin.playbook.lost',JSON.stringify({v:1,why:'conflict',n:1,plays:[S.plays[0]]}));o.conf=pp.pbLostHtml();localStorage.removeItem('pixelPigskin.playbook.lost');
  return o});
 ok(r.nvHome&&r.nvHome2,'1: the new-version bar shows on HOME, and again after HOME is redrawn');
 ok(r.simple.cards>=8&&!r.simple.tabs&&!r.simple.bar&&!r.simple.bkt&&r.simple.line===r.simple.cards&&r.simple.star===0&&!r.simple.rall,'2: SIMPLE: the starter cards, one line each, no star (v4.40: on the info screen), no STARTER / ALL PLAYS, no bottom bar, no yellow tag, no RESTORE DEFAULT (v4.38: DESIGNER folds out of the OFFENSE top bar) '+JSON.stringify(r.simple));
 ok(r.win.pic&&r.win.x&&r.win.txt>40&&r.win.btns.includes('CLOSE')&&r.win.btns.some(t=>/FAVORITE/.test(t)),'3: a card opens the play\'s full info screen: big diagram, BACK, words, FAVORITE (v4.40) ('+r.win.btns.join(', ')+')');
 ok(r.favWin,'4: ADD TO FAVORITES on the info screen stars the play');
 ok(r.basic.cards>=15&&!r.basic.strip&&!r.basic.bar,'5: BASIC: concept cards in the same layout, no formation strip, no bottom bar '+JSON.stringify(r.basic));
 ok(r.forms.length>=2&&r.picked===r.forms[1]&&r.pickedOn,'6: the formations are buttons in the window; picking one makes it the card\'s play ('+r.forms.join(' / ')+')');
 ok(r.xs===0&&r.ask&&r.gone,'7: a play of your own: DELETE THIS PLAY on its info screen asks, then deletes (v4.40: no X on the card)');
 ok(!r.adv.bar&&!r.adv.rall&&r.adv.filters,'8: ADVANCED keeps the filters; no RESTORE DEFAULT, no bottom bar');
 ok(r.ds.on&&r.ds.i===5&&!r.ds.sel&&r.ds.copy&&!r.ds.newb,'9: OPEN DESIGNER opens the play last opened (5): no play selector, MAKE A COPY, no NEW '+JSON.stringify(r.ds));
 ok(r.rdRow,'10: SETTINGS has the DEFAULT PLAYBOOK row '+String(r.rdRowH).slice(0,200));
 ok(r.choice===''&&/changed on another device/i.test(r.conf)&&/USE MY EARLIER ONE/.test(r.conf)&&/KEEP THIS ONE/.test(r.conf)&&!/restore mine/i.test(r.conf),'11: no playbook question after a choice on HOME; the conflict note in plain words');
 /* SETTINGS: SIGN IN WITH GOOGLE on the account row when signed out */
 const ac=await p.evaluate(()=>{const pp=window.__pp;pp.LNK.test={uid:'u',email:null,ad:{}};const h=document.createElement('div');h.innerHTML=pp.acRow?pp.acRow():'';return h.innerHTML});
 ok(/data-ac="in"/.test(ac)&&/SIGN IN WITH GOOGLE/.test(ac)&&!/Sign in from the HOME/i.test(ac),'12: SETTINGS account row has SIGN IN WITH GOOGLE (signed out)');
 /* CALL A PLAY: the concept i opens the same window */
 const cs=await p.evaluate(async()=>{const pp=window.__pp;pp.ofxSet('BASIC');pp.openExh();document.querySelector('[data-ex="go"]').click();let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2);pp.openCalls();await new Promise(r=>setTimeout(r,80));const i=document.querySelector('#pcs [data-ofi]');if(i)i.click();await new Promise(r=>setTimeout(r,60));const d=document.getElementById('dcip');const o={win:!!(d&&d.classList.contains('pdw')&&d.querySelector('canvas')),ds:!!(d&&d.querySelector('[data-pw="ds"]'))};pp.dciClose();pp.closeCalls();return o});
 ok(cs.win&&!cs.ds,'13: CALL A PLAY: a concept i opens the play window (no designer button in a game)');
 /* defense window */
 const dw=await p.evaluate(()=>{const pp=window.__pp;pp.dciOpen('c2');const d=document.getElementById('dcip');const o={pdw:!!(d&&d.classList.contains('pdw')),svg:!!(d&&d.querySelector('.pdwpic svg')),x:!!(d&&(d.querySelector('.pdwx')||d.querySelector('.pdwbk')))};pp.dciClose();return o});
 ok(dw.pdw&&dw.svg&&dw.x,'14: a defense opens the same window (big picture, close X)');
 ok(!errs.length,'15: no page errors '+errs.slice(0,2).join(' | '));
 await b.close();console.log(fails?'v435: '+fails+' FAIL of '+n:'v435: ALL OK ('+n+')');process.exit(fails?1:0)})().catch(e=>{console.log('FAIL crash '+e.stack);process.exit(1)});
