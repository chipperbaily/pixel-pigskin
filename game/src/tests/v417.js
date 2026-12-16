/* v4.17 (Dec 12, 2026) OFFENSE PLAYBOOK BY CONCEPT (bulletin #64; ofx.js). usage: node v417.js
   checks: the level comes from the style until set, then the setting is kept; BASIC shows 16 concept cards (QB SNEAK only in short yardage), a card calls its strip play,
   the strip choice is remembered; ADVANCED groups every play once (concepts, OTHER, MY PLAYS); SIMPLE is the old sheet; the concept window shows the play's own line and WORKS BEST VS (v5.04 #200: from the play, playBeats)
   and a read order; BOOK > OFFENSE shows the cards at BASIC and the same switch flips S.ofx; the library is covered (OTHER listed); no page errors. */
const {chromium}=require('playwright');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const c=await b.newContext({viewport:{width:844,height:390}});await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','standard')});
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));await p.goto('file:///home/claude/pp/index.html');await p.waitForFunction(()=>window.__pp);await p.waitForTimeout(300);
 const r=await p.evaluate(async()=>{const pp=window.__pp,o={};pp.newFranchise('OF',0);pp.openExh();document.querySelector('[data-ex="go"]').click();let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2);
  const S=pp.S(),G=pp.G();const W=()=>new Promise(r=>setTimeout(r,60));
  delete S.ofx;localStorage.setItem('pixelPigskin.style','casual');o.lc=pp.ofxLv();localStorage.setItem('pixelPigskin.style','coach');o.lco=pp.ofxLv();localStorage.setItem('pixelPigskin.style','standard');o.ls=pp.ofxLv();
  pp.ofxSet('BASIC');localStorage.setItem('pixelPigskin.style','coach');o.kept=pp.ofxLv();localStorage.setItem('pixelPigskin.style','standard');
  /* BASIC sheet at 1st & 10 */
  pp.openCalls();await W();const e=document.getElementById('pcs');o.cards=[...e.querySelectorAll('.ofgrid:not(.ofsug) .ofc b')].map(x=>x.textContent);o.sw=!!e.querySelector('[data-ofx="BASIC"].sel');
  const smash=[...e.querySelectorAll('.ofgrid:not(.ofsug) .ofc')].find(x=>x.querySelector('b').textContent==='SMASH');
  for(let k=0;k<8;k++){const cd=[...document.querySelectorAll('#pcs .ofgrid:not(.ofsug) .ofc')].find(x=>x.querySelector('b').textContent==='SMASH');if(/: TRIPS SNAG$/.test(cd.querySelector('.ofb').getAttribute('aria-label')||''))break;cd.querySelector('.ofcy [data-ofs]').click();await W()}   /* v4.66 (#148): one Formation button steps through the formations (was a chip row) */const sm2=[...document.querySelectorAll('#pcs .ofgrid:not(.ofsug) .ofc')].find(x=>x.querySelector('b').textContent==='SMASH');
  o.stripName=(sm2.querySelector('.ofb').getAttribute('aria-label')||'').replace(/^SMASH: /,'');const btn=sm2.querySelector('.ofb');btn.click();await W();   /* v4.28: one tap calls; the play name is on the card's label */
  o.called=S.plays[S.call]&&S.plays[S.call].name;o.remember=JSON.parse(localStorage.getItem('pixelPigskin.ofxs')||'{}').SMASH;o.sug=document.querySelectorAll('.ofsug .ofc').length;
  /* short yardage: QB SNEAK appears */
  G.down=3;G.los=50;G.fd=51;o.sit=pp.ofxCards(true).map(c=>c.k).includes('SITUATIONAL');G.down=1;G.fd=60;
  /* ADVANCED */
  pp.ofxSet('ADVANCED');pp.openCalls();await W();const all=pp.ofxGroups();const idx=all.flatMap(x=>x[1]);o.adv={groups:all.map(x=>x[0]),n:idx.length,uniq:new Set(idx).size,plays:S.plays.length,other:(all.find(x=>x[0]==='OTHER')||[0,[]])[1].map(i=>S.plays[i].name)};
  o.advHd=document.querySelectorAll('#pcs .ofh').length;pp.closeCalls();
  /* SIMPLE */
  pp.ofxSet('SIMPLE');pp.openCalls();await W();o.simple=!document.querySelector('#pcs [data-t="STARTER"]')&&!document.querySelector('#pcs .ofgrid')&&!!document.querySelector('#pcs .pgrid .pcb');pp.closeCalls();
  /* info sheets */
  o.best=[];o.bad=[];for(const cc of pp.OFF_CONCEPTS){pp.pdwConcept(cc.k);const d=document.getElementById('dcip');const t=d?d.innerText:'';const n=pp.ofxCur(cc),p=n?S.plays.find(q=>q&&q.name===n):null;   /* v5.04 (#200): the concept window reads its play's own words */
   if(p){const ln=(d.querySelector('.pdwl')||{}).textContent||'',bv=pp.playBeats(p),has=/WORKS BEST VS/i.test(t);if(ln!==pp.playLine(p)||has!==!!bv||(bv&&!t.toLowerCase().includes(bv.toLowerCase())))o.bad.push(cc.k+': "'+ln+'" / '+bv);if(has)o.best.push(cc.k)}if(cc.k==='SMASH')o.smashInfo=t;d&&d.remove()}
  /* the book */
  pp.ofxSet('BASIC');pp.openBook();await W();const bk=document.getElementById('book');o.bkCards=bk.querySelectorAll('.bkc[data-bpc]').length;bk.querySelector('[data-bkopt]').click();await W();document.getElementById('book').querySelector('[data-ofx="ADVANCED"]').click();await W();o.bkAfter=S.ofx;o.bkHd=document.getElementById('book').querySelectorAll('.ofh').length;
  o.tip=localStorage.getItem('pixelPigskin.offtip');return o});
 ok(r.lc==='SIMPLE'&&r.lco==='ADVANCED'&&r.ls==='BASIC'&&r.kept==='BASIC','1: the level comes from the style (casual SIMPLE, coach ADVANCED, standard BASIC) until set; then the setting is kept');
 ok(r.cards.length===16&&!r.cards.includes('SITUATIONAL')&&r.sw,'2: BASIC: 16 concept cards at 1st & 10 ('+r.cards.join(', ')+')');
 ok(/TRIPS SNAG/.test(r.stripName)&&r.called==='TRIPS SNAG'&&r.remember==='TRIPS SNAG','3: the strip picks the card\'s play (TRIPS SNAG), the card calls it, the choice is remembered');
 ok(r.sit,'4: QB SNEAK (SITUATIONAL) shows on 3rd and 1');
 ok(r.sug>=1,'5: BASIC SUGGESTED shows concept cards ('+r.sug+')');
 ok(r.adv.n===r.adv.plays&&r.adv.uniq===r.adv.plays&&r.advHd>=17,'6: ADVANCED groups every play once ('+r.adv.n+' of '+r.adv.plays+', '+r.adv.groups.length+' groups); OTHER: '+r.adv.other.join(', '));
 ok(r.simple,'7: SIMPLE is the starter list (v4.57: no STARTER / ALL tabs), no concept cards');
 ok(!r.bad.length&&r.best.length>=10&&/READ ORDER/i.test(r.smashInfo)&&!/BUILT TO BEAT/i.test(r.smashInfo),'8 (v5.04 #200): every concept window shows its play\'s own line and WORKS BEST VS = what that play beats ('+r.best.length+' concepts); READ ORDER, no separate BUILT TO BEAT '+r.bad.join(' | '));
 ok(r.bkCards>=16&&r.bkAfter==='ADVANCED'&&r.bkHd>=17&&r.tip==='1','9: BOOK > OFFENSE: concept cards at BASIC, the switch flips S.ofx, ADVANCED shows the headings; the tip shows once');
 ok(!errs.length,'10: no page errors '+errs.join('|').slice(0,200));
 await b.close();console.log(fails?`FAILED ${fails} of ${n}`:`PASS ${n}/${n}`);process.exit(fails?1:0)})();
