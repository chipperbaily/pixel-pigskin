const PPV=require('./ver.js');
/* v3.22 check (Dec 10, 2026): CALL PLAY button + small call tag, HOME playbook DEFENSE tab, no designer on DEFENSE, one-line defense cards (rest in the info popup), BOOK COPY & EDIT / RESTORE / RESTORE DEFAULT. usage: node v322.js */
const make=require('./glenv.js');const fs=require('fs');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const IDX=process.env.PP_INDEX||'/home/claude/pp/index.html';
ok(PPV.ver('3.22').test(fs.readFileSync(IDX,'utf8'))&&PPV.sw('92').test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'0: version 3.22, sw.js pp-v92');
function boot(){const E=make({index:IDX}),{pp,w}=E;pp.newFranchise('AUTOC',0);pp.S().dcall='SUGGESTED';pp.openExh();w.document.querySelector('[data-ex="go"]').click();
 let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2);return E}
(async()=>{
 try{   /* v4.35: section 1 checks the v3.22 corner button, which later builds changed (fails on v4.34 too); it no longer stops the rest */
 /* 1: the corner button and the tag */
 {const E=boot(),{pp,w}=E,doc=w.document,G=pp.G();Object.assign(G,{los:30,down:1,fd:40,bd:0,play:null});pp.setPresnap();pp.ghUpdate();pp.ccUpdate();
  const cc=doc.getElementById('cc'),b=doc.getElementById('bPlay'),p=pp.S().plays[pp.cdIdx()];
  ok(b.textContent==='CALL PLAY'&&b.dataset.m==='plays'&&!b.classList.contains('hide')&&b.classList.contains('cp'),'1: the corner button says CALL PLAY (1st down)');
  ok(!cc.classList.contains('hide')&&cc.querySelector('.ccn').textContent===p.name&&cc.querySelector('.ccl').textContent==='SUGGESTED'&&cc.querySelectorAll('button,canvas').length===0,'1: the small tag names the suggested play ('+p.name+'), no buttons or thumbnail');
  b.click();ok(doc.getElementById('pcs').classList.contains('on'),'1: CALL PLAY opens the call sheet');doc.querySelector('#pcs [data-a="close"]').click();
  pp.cdSet(-1);pp.applyCall();pp.ccUpdate();ok(cc.querySelector('.ccl').textContent==='RANDOM','1: RANDOM from the sheet: the tag says RANDOM');
  Object.assign(G,{down:4,fd:G.los+8});pp.setPresnap();pp.ghUpdate();pp.ccUpdate();
  ok(b.textContent==='PLAYS'&&cc.classList.contains('hide'),'1: on a 4th down the button stays PLAYS and there is no tag');E.w.close()}
 }catch(e){ok(false,'1: crashed: '+e.message)}
 /* 2: HOME playbook: DEFENSE tab, no designer there, one-line cards, info popup */
 {const E=make({index:IDX}),{pp,w}=E,doc=w.document;pp.hmOpen('pb');
  const tabs=[...doc.querySelectorAll('#book [data-bkside]')].map(b=>b.textContent.split(' ·')[0]);   /* v4.38: the top bar, no #sub tabs */
  ok(tabs.join()==='OFFENSE,DEFENSE','2: the HOME playbook shows OFFENSE and DEFENSE ('+tabs.join()+')');
  doc.querySelector('#book [data-bkside="bd"]').click();const bk=doc.getElementById('book');
  ok(![...bk.querySelectorAll('button')].some(b=>/DESIGNER/.test(b.textContent)||b.dataset.bk==='open'),'2: no designer button on the DEFENSE screen');
  const cards=[...bk.querySelectorAll('.bkd')];
  ok(cards.length>=14&&cards.every(c=>c.querySelectorAll(':scope > span').length===1&&!c.querySelector('.dctx')&&/^(best vs: |beats )/i.test(c.querySelector(':scope > span').textContent)),'2: every defense card has the name, the picture and ONE line ('+cards.length+' cards)');
  pp.dciOpen('c3');const t=doc.getElementById('dcip').textContent;
  ok(/what it does/i.test(t)&&/best against/i.test(t)&&/weak against/i.test(t),'2: the info popup has what it does, best against and weak against (COVER 3)');
  doc.querySelector('[data-dcic]').click();pp.S().dfx='advanced';pp.dciOpen('tite');   /* v4.35: TITE is an ADVANCED scheme (BASIC maps it to its family's card) */{const u=doc.getElementById('dcip').textContent;ok(/best vs/i.test(u)&&/weak vs/i.test(u)&&/best against/i.test(u),'2: a new scheme (3-3-5 TITE) shows BEST VS and WEAK VS in the popup too')}
  doc.querySelector('[data-dcic]').click();
  doc.querySelector('#book [data-bkside="bo"]').click();
  {bk.querySelector('[data-bkside="bo"]').click();const s=doc.getElementById('book').querySelector('[data-bkopt]');if(s.getAttribute('aria-expanded')!=='true')s.click()}ok(/DESIGNER/.test([...doc.getElementById('book').querySelectorAll('.bkfold button')].map(b=>b.textContent).join())&&!/RESTORE DEFAULT/.test(bk.textContent),'2: OFFENSE keeps DESIGNER (v4.38: in the OFFENSE fold); RESTORE DEFAULT is in SETTINGS (v4.35)');E.w.close()}
 /* 3 (v4.35): the play window's OPEN IN DESIGNER, the designer's MAKE A COPY, RESTORE ORIGINAL in the window, RESTORE DEFAULT in SETTINGS */
 {const E=make({index:IDX}),{pp,w}=E,doc=w.document;pp.hmOpen('pb');const S=pp.S(),bk=doc.getElementById('book'),lib=pp.NFLC;
  const win=i=>{pp.pdwPlay(i);return doc.getElementById('dcip')},wbtns=()=>[...doc.querySelectorAll('#dcip .pdwa button')].map(b=>b.textContent).join();
  const n0=S.plays.length;win(0);
  ok(/OPEN IN DESIGNER/.test(wbtns())&&!/RESTORE ORIGINAL/.test(wbtns())&&!/DELETE/.test(wbtns()),'3: a library play never edited: OPEN IN DESIGNER, no RESTORE ORIGINAL, no DELETE ('+wbtns()+')');
  const nm0=S.plays[0].name;doc.querySelector('#dcip [data-pw="ds"]').click();
  ok(pp.DS().on&&pp.DS().i===0&&!doc.getElementById('pdSel'),'3: the designer opens on that play, with no play selector');
  doc.querySelector('#pdp [data-a="copy"]').click();
  ok(S.plays.length===n0+1&&S.plays[n0].name!==nm0&&pp.DS().i===n0,'3: MAKE A COPY adds a copy and stays on it ('+S.plays[n0].name+')');
  ok(JSON.stringify(S.plays[n0].p)===JSON.stringify(S.plays[0].p)&&S.plays[0].name===nm0,'3: the copy has the same routes; the original is untouched');
  S.plays[n0].p[0].t='slant';doc.querySelector('#pdp [data-a="back"]').click();
  ok(S.plays[0].p[0].t===lib[0].p[0].t,'3: editing the copy does not change the library play');
  win(0);doc.querySelector('#dcip [data-pw="ds"]').click();doc.querySelector('#pdp [data-a="copy"]').click();doc.querySelector('#pdp [data-a="back"]').click();
  ok(new Set(S.plays.map(p=>p.name)).size===S.plays.length,'3: names stay unique after two copies');
  /* a copy of your own has DELETE (tap twice) in the window and an X on its card */
  win(n0);ok(/DELETE THIS PLAY/.test(wbtns()),'3: a play of your own has DELETE in the window');doc.querySelector('#dcip [data-pw="del"]').click();ok(/TAP AGAIN/.test(wbtns())&&S.plays.length===n0+2,'3: the first tap only asks');
  doc.querySelector('#dcip [data-pw="del"]').click();ok(S.plays.length===n0+1&&!doc.getElementById('dcip'),'3: the second tap deletes it');
  /* RESTORE ORIGINAL */
  S.plays[1].p[0].t=S.plays[1].p[0].t==='go'?'slant':'go';win(1);
  ok(/RESTORE ORIGINAL/.test(wbtns()),'3: an edited library play shows RESTORE ORIGINAL ('+wbtns()+')');
  doc.querySelector('#dcip [data-pw="rone"]').click();
  ok(JSON.stringify(S.plays[1].p)===JSON.stringify(lib[1].p)&&/Restored/.test(doc.getElementById('dcip').textContent),'3: RESTORE ORIGINAL puts the shipped play back');pp.dciClose();
  /* RESTORE DEFAULT (SETTINGS > GAME) */
  const mine=S.plays.filter(p=>!lib.some(q=>q.name===p.name)).map(p=>p.name);
  S.plays.splice(S.plays.findIndex(p=>p.name===lib[5].name),1);S.plays.splice(S.plays.findIndex(p=>p.name===lib[9].name),1);S.plays[S.plays.findIndex(p=>p.name===lib[3].name)].p[2].t='block';
  doc.body.insertAdjacentHTML('beforeend','<div id="tst">'+pp.rdRow()+'</div>');const rb=()=>doc.querySelector('[data-rdp]');const before=JSON.stringify(S.plays.map(p=>p.name));
  rb().click();ok(/TAP AGAIN/.test(rb().textContent)&&JSON.stringify(S.plays.map(p=>p.name))===before,'3: the first tap on RESTORE only asks again (nothing changed)');
  rb().click();
  const okAll=lib.every(q=>{const p=S.plays.find(x=>x.name===q.name);return p&&JSON.stringify(p.p)===JSON.stringify(q.p)});
  ok(okAll&&mine.every(m=>S.plays.some(p=>p.name===m)),'3: the second tap restores all '+lib.length+' library plays and keeps my '+mine.length+' copies ('+S.plays.length+' plays)');
  ok(/3 plays restored/i.test(doc.querySelector('.rdw').textContent),'3: it says how many were restored');
  rb().click();rb().click();ok(/already the default/i.test(doc.querySelector('.rdw').textContent),'3: a second RESTORE changes nothing and says so');
  E.w.close()}
 console.log(fails?'FAILED '+fails+' of '+n:'ALL PASS '+n+'/'+n);process.exit(fails?1:0)})();
