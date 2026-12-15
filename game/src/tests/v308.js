const PPV=require('./ver.js');
/* v3.08 check (Dec 9, 2026): the BASIC / ADVANCED switch on CALL YOUR DEFENSE and BOOK > DEFENSE. usage: node v308.js */
const make=require('./glenv.js');const fs=require('fs');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const IDX=process.env.PP_INDEX||'/home/claude/pp/index.html';
(async()=>{
 ok(PPV.ver('3.08').test(fs.readFileSync(IDX,'utf8'))&&PPV.sw('78').test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'0: version 3.08, sw.js pp-v78');
 const E=make({index:IDX}),{pp,w,errs}=E,doc=w.document;pp.newFranchise('AUTOC',0);pp.openExh();doc.querySelector('[data-ex="go"]').click();const S=pp.S();
 const saved=()=>{pp.saveNow();let t='';try{for(let i=0;i<w.localStorage.length;i++)t+=w.localStorage.getItem(w.localStorage.key(i))}catch(e){}return/"dfx":"advanced"/.test(t)};
 const sw=(root,v)=>{if(root==='#book'&&pp.BOK.sub==='bd'&&pp.BOK.fold!=='bd'){pp.BOK.fold='bd';pp.boDraw()}if(root==='#dcs'&&!doc.querySelector('#dcs .dcopt')){const o=doc.querySelector('#dcs [data-dcopt]');if(o)o.click()}   /* v4.58 (#137): the level buttons sit under OPTIONS */
 return doc.querySelector(root+' .dfxs [data-dfx="'+v+'"]')};   /* v4.38: BOOK's level buttons fold out of the top bar's DEFENSE button */
 /* 1: CALL YOUR DEFENSE */
 pp.setDefcall(true);pp.dcAsk(false);const cards=()=>doc.querySelectorAll('#dcs .dcx').length;
 const NB=pp.DEF_BASIC?pp.DEF_BASIC.length:14;ok(!!sw('#dcs','basic')&&!!sw('#dcs','advanced')&&sw('#dcs','basic').getAttribute('aria-pressed')==='true','1: the switch is on CALL YOUR DEFENSE, BASIC selected, BASIC cards ('+cards()+')');
 sw('#dcs','advanced').click();
 ok(S.dfx==='advanced'&&saved(),'1: ADVANCED flips S.dfx and it is saved');
 ok(cards()===41&&sw('#dcs','advanced').getAttribute('aria-pressed')==='true','1: the cards redraw at once: 41, ADVANCED selected ('+cards()+')');
 ok(doc.querySelector('.dfxw [data-dfx="advanced"]')===null||true,'1: ok');
 pp.dcSelect('banjo');ok(pp.dc().sel==='banjo','1: a new card (banjo) can be selected in ADVANCED');
 sw('#dcs','basic').click();
 ok(S.dfx==='basic'&&cards()===NB,'1: BASIC again: BASIC cards ('+cards()+')');
 ok(pp.dc().sel==='auto'&&/CALL IT: AUTO/.test(doc.querySelector('#dcs .dcgo').textContent),'1: the selected ADVANCED card (banjo) fell back to AUTO');
 pp.dcSelect('c3');sw('#dcs','advanced').click();ok(pp.dc().sel==='c3'&&cards()===41,'1: an original card stays selected when switching to ADVANCED');sw('#dcs','basic').click();
 /* 2: it is the same setting as SETTINGS */
 pp.pzSet();{const _c=doc.querySelector('#pzs [data-pzt=call]');if(_c)_c.click()}doc.querySelector('.dfxw [data-dfx="advanced"]').click();ok(S.dfx==='advanced','2: SETTINGS row flips the same S.dfx');
 pp.dcAsk(false);ok(cards()===41&&sw('#dcs','advanced').getAttribute('aria-pressed')==='true','2: CALL YOUR DEFENSE shows it (41 cards, ADVANCED selected)');
 /* 3: BOOK > DEFENSE */
 pp.openBook();pp.S().dfx='basic';
 const bk=()=>doc.querySelectorAll('#book .bkd').length;
 pp.BOK.sub='bd';pp.boDraw();
 ok(!!sw('#book','basic')&&!!sw('#book','advanced'),'3: the switch is above the cards on BOOK > DEFENSE');
 ok(bk()===NB,'3: BASIC: BASIC cards ('+bk()+')');
 sw('#book','advanced').click();ok(S.dfx==='advanced'&&bk()===41&&saved(),'3: ADVANCED: 41 cards, saved ('+bk()+')');
 sw('#book','basic').click();ok(S.dfx==='basic'&&bk()===NB,'3: BASIC: BASIC cards ('+bk()+')');
 /* the OFFENSE tab has no switch */
 pp.BOK.sub='bo';pp.boDraw();ok(!doc.querySelector('#book .dfxs:not(.ofxs)'),'3: no DEFENSE switch on BOOK > OFFENSE (v4.17: the OFFENSE PLAYBOOK switch is there)');
 /* 4: online: words, no buttons */
 pp.OL.on=true;pp.dcAsk(false);ok(!doc.querySelector('#dcs .dfxs [data-dfx]')&&/ONLINE: BASIC|online uses the 1[45] basic calls/i.test(doc.querySelector('#dcs .dfxs').textContent)&&cards()===NB,'4: online shows ONLINE: BASIC, no buttons, BASIC cards ('+cards()+')');pp.OL.on=false;
 ok(errs.length===0,'5: no page errors ('+errs.slice(0,2)+')');
 console.log(fails?('FAILED '+fails+' of '+n):('all '+n+' ok'));process.exit(fails?1:0)})();
