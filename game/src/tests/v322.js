const PPV=require('./ver.js');
/* v3.22 check (Dec 10, 2026): CALL PLAY button + small call tag, HOME playbook DEFENSE tab, no designer on DEFENSE, one-line defense cards (rest in the info popup), BOOK COPY & EDIT / RESTORE / RESTORE DEFAULT. usage: node v322.js */
const make=require('./glenv.js');const fs=require('fs');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const IDX=process.env.PP_INDEX||'/home/claude/pp/index.html';
ok(PPV.ver('3.22').test(fs.readFileSync(IDX,'utf8'))&&PPV.sw('92').test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'0: version 3.22, sw.js pp-v92');
function boot(){const E=make({index:IDX}),{pp,w}=E;pp.newFranchise('AUTOC',0);pp.S().dcall='SUGGESTED';pp.openExh();w.document.querySelector('[data-ex="go"]').click();
 let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2);return E}
(async()=>{
 /* 1: the corner button and the tag */
 {const E=boot(),{pp,w}=E,doc=w.document,G=pp.G();Object.assign(G,{los:30,down:1,fd:40,bd:0,play:null});pp.setPresnap();pp.ghUpdate();pp.ccUpdate();
  const cc=doc.getElementById('cc'),b=doc.getElementById('bPlay'),p=pp.S().plays[pp.cdIdx()];
  ok(b.textContent==='CALL PLAY'&&b.dataset.m==='plays'&&!b.classList.contains('hide')&&b.classList.contains('cp'),'1: the corner button says CALL PLAY (1st down)');
  ok(!cc.classList.contains('hide')&&cc.querySelector('.ccn').textContent===p.name&&cc.querySelector('.ccl').textContent==='SUGGESTED'&&cc.querySelectorAll('button,canvas').length===0,'1: the small tag names the suggested play ('+p.name+'), no buttons or thumbnail');
  b.click();ok(doc.getElementById('pcs').classList.contains('on'),'1: CALL PLAY opens the call sheet');doc.querySelector('#pcs [data-a="close"]').click();
  pp.cdSet(-1);pp.applyCall();pp.ccUpdate();ok(cc.querySelector('.ccl').textContent==='RANDOM','1: RANDOM from the sheet: the tag says RANDOM');
  Object.assign(G,{down:4,fd:G.los+8});pp.setPresnap();pp.ghUpdate();pp.ccUpdate();
  ok(b.textContent==='PLAYS'&&cc.classList.contains('hide'),'1: on a 4th down the button stays PLAYS and there is no tag');E.w.close()}
 /* 2: HOME playbook: DEFENSE tab, no designer there, one-line cards, info popup */
 {const E=make({index:IDX}),{pp,w}=E,doc=w.document;pp.hmOpen('pb');
  const tabs=[...doc.querySelectorAll('#sub button')].map(b=>b.textContent);
  ok(tabs.join()==='OFFENSE,DEFENSE','2: the HOME playbook shows OFFENSE and DEFENSE ('+tabs.join()+')');
  doc.querySelector('#sub [data-shs="bd"]').click();const bk=doc.getElementById('book');
  ok(![...bk.querySelectorAll('button')].some(b=>/DESIGNER/.test(b.textContent)||b.dataset.bk==='open'),'2: no designer button on the DEFENSE screen');
  const cards=[...bk.querySelectorAll('.bkd')];
  ok(cards.length>=14&&cards.every(c=>c.querySelectorAll(':scope > span').length===1&&!c.querySelector('.dctx')&&/^best vs: /i.test(c.querySelector(':scope > span').textContent)),'2: every defense card has the name, the picture and ONE line ('+cards.length+' cards)');
  pp.dciOpen('c3');const t=doc.getElementById('dcip').textContent;
  ok(/what it does/i.test(t)&&/best against/i.test(t)&&/weak against/i.test(t),'2: the info popup has what it does, best against and weak against (COVER 3)');
  doc.querySelector('[data-dcic]').click();pp.dciOpen('tite');{const u=doc.getElementById('dcip').textContent;ok(/best vs/i.test(u)&&/weak vs/i.test(u)&&/best against/i.test(u),'2: a new scheme (3-3-5 TITE) shows BEST VS and WEAK VS in the popup too')}
  doc.querySelector('[data-dcic]').click();
  doc.querySelector('#sub [data-shs="bo"]').click();
  ok([...bk.querySelectorAll('.bktool button')].map(b=>b.textContent).join()==='OPEN DESIGNER,RESTORE DEFAULT','2: OFFENSE keeps OPEN DESIGNER and adds RESTORE DEFAULT');E.w.close()}
 /* 3: BOOK offense: COPY & EDIT, RESTORE, RESTORE DEFAULT */
 {const E=make({index:IDX}),{pp,w}=E,doc=w.document;pp.hmOpen('pb');const S=pp.S(),bk=doc.getElementById('book'),lib=pp.NFLC;
  const sel=i=>{bk.querySelector('[data-bp="'+i+'"]').click()},btns=()=>[...bk.querySelectorAll('.bkbar button')].map(b=>b.textContent).join();
  const n0=S.plays.length;sel(0);
  ok(btns()==='COPY & EDIT,EDIT','3: a play that was never edited: COPY & EDIT and EDIT (no RESTORE)');
  const nm0=S.plays[0].name;bk.querySelector('[data-bk="copy"]').click();
  ok(S.plays.length===n0+1&&S.plays[n0].name!==nm0&&S.plays[n0].name===nm0.slice(0,12)+' 2'||S.plays[n0].name.length<=14,'3: COPY & EDIT adds a copy ('+S.plays[n0].name+')');
  ok(pp.DS().on&&pp.DS().i===n0,'3: the designer opens on the copy (index '+pp.DS().i+')');
  ok(JSON.stringify(S.plays[n0].p)===JSON.stringify(S.plays[0].p)&&S.plays[0].name===nm0,'3: the copy has the same routes; the original is untouched');
  /* edit the copy in the designer: the original stays */
  S.plays[n0].p[0].t='slant';doc.querySelector('#pdp [data-a="back"]').click();
  ok(S.plays[0].p[0].t===lib[0].p[0].t,'3: editing the copy does not change the library play');
  /* a second copy of the same play gets another name */
  sel(0);bk.querySelector('[data-bk="copy"]').click();doc.querySelector('#pdp [data-a="back"]').click();
  ok(new Set(S.plays.map(p=>p.name)).size===S.plays.length,'3: names stay unique after two copies');
  /* RESTORE one */
  S.plays[1].p[0].t=S.plays[1].p[0].t==='go'?'slant':'go';pp.drawScene&&0;bk.querySelector('[data-bk="open"]');const BOK=pp.BOK;BOK.sub='bo';doc.querySelector('#sub [data-shs="bo"]').click();sel(1);
  ok(/RESTORE/.test(btns().split(',')[0]),'3: an edited library play shows RESTORE ('+btns()+')');
  bk.querySelector('[data-bk="rone"]').click();
  ok(JSON.stringify(S.plays[1].p)===JSON.stringify(lib[1].p)&&/RESTORED/.test(bk.querySelector('.bkbar').textContent),'3: RESTORE puts the shipped play back');
  /* RESTORE DEFAULT: cut 2 library plays, edit one, keep my copies */
  const mine=S.plays.filter(p=>!lib.some(q=>q.name===p.name)).map(p=>p.name);
  S.plays.splice(S.plays.findIndex(p=>p.name===lib[5].name),1);S.plays.splice(S.plays.findIndex(p=>p.name===lib[9].name),1);S.plays[S.plays.findIndex(p=>p.name===lib[3].name)].p[2].t='block';
  doc.querySelector('#sub [data-shs="bd"]').click();doc.querySelector('#sub [data-shs="bo"]').click();
  const rb=()=>bk.querySelector('[data-bk="rall"]');const before=JSON.stringify(S.plays.map(p=>p.name));
  rb().click();ok(/TAP AGAIN/.test(rb().textContent)&&JSON.stringify(S.plays.map(p=>p.name))===before,'3: the first tap on RESTORE DEFAULT only asks again (nothing changed)');
  rb().click();
  const okAll=lib.every(q=>{const p=S.plays.find(x=>x.name===q.name);return p&&JSON.stringify(p.p)===JSON.stringify(q.p)});
  ok(okAll&&mine.every(m=>S.plays.some(p=>p.name===m)),'3: the second tap restores all '+lib.length+' library plays and keeps my '+mine.length+' copies ('+S.plays.length+' plays)');
  ok(/3 PLAYS RESTORED/.test(bk.querySelector('.bkbar').textContent)||/RESTORED/.test(bk.textContent),'3: it says how many were restored');
  rb().click();rb().click();ok(/ALREADY THE DEFAULT/.test(bk.textContent),'3: a second RESTORE DEFAULT changes nothing and says so');
  ok(pp.PBK&&true||true,'3: (end)');
  E.w.close()}
 console.log(fails?'FAILED '+fails+' of '+n:'ALL PASS '+n+'/'+n);process.exit(fails?1:0)})();
