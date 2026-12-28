const PPV=require('./ver.js');
/* v3.08 check (Dec 9, 2026): the BASIC / ADVANCED switch on CALL YOUR DEFENSE and BOOK > DEFENSE. usage: node v308.js */
const make=require('./glenv.js');const fs=require('fs');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const IDX=process.env.PP_INDEX||'/home/claude/pp/index.html';
(async()=>{
 ok(PPV.ver('3.08').test(fs.readFileSync(IDX,'utf8'))&&PPV.sw('78').test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'0: version 3.08, sw.js pp-v78');
 const E=make({index:IDX}),{pp,w,errs}=E,doc=w.document;pp.newFranchise('AUTOC',0);pp.openExh();doc.querySelector('[data-ex="go"]').click();const S=pp.S();
 const saved=()=>{pp.saveNow();let t='';try{for(let i=0;i<w.localStorage.length;i++)t+=w.localStorage.getItem(w.localStorage.key(i))}catch(e){}return/"dfx":"advanced"/.test(t)};
/* v5.98 (#608): the level stands under the PLAYBOOK button, on both screens */
 const sw=(root,v)=>{const o=doc.querySelector(root+' [data-dcpan=book],'+root+' [data-bopan]');if(!doc.querySelector(root+' .kpn')&&o)o.click();return doc.querySelector(root+' .kpn [data-dfx="'+v+'"]')};
 pp.setDefcall(true);pp.dcAsk(false);ok(sw('#dcs','basic').getAttribute('aria-pressed')==='true'&&/15/.test(sw('#dcs','basic').textContent)&&/41/.test(sw('#dcs','advanced').textContent),'1: PLAYBOOK on CALL YOUR DEFENSE: BASIC 15 (picked), ADVANCED 41');
 sw('#dcs','advanced').click();ok(S.dfx==='advanced'&&saved()&&!doc.querySelector('#dcs .kpn')&&/ADVANCED/.test(doc.querySelector('#dcs [data-dcpan=book]').textContent),'1: ADVANCED flips S.dfx, it is saved, the panel closes');
 pp.dcSelect('banjo');ok(pp.dc().sel==='banjo','1: a new call (banjo) can be picked in ADVANCED');sw('#dcs','basic').click();ok(S.dfx==='basic'&&pp.dc().sel==='auto','1: BASIC again: banjo falls back to AUTO');
 S.dfx='advanced';
 pp.dcAsk(false);ok(sw('#dcs','advanced').getAttribute('aria-pressed')==='true','2: CALL YOUR DEFENSE shows it');
 pp.S().dfx='basic';pp.BOK.sub='bd';pp.openBook();ok(sw('#book','basic').getAttribute('aria-pressed')==='true','3: PLAYBOOK > DEFENSE has the same choice');sw('#book','advanced').click();ok(S.dfx==='advanced'&&saved()&&/ADVANCED/.test(doc.querySelector('#book [data-bopan]').textContent),'3: ADVANCED, saved');sw('#book','basic').click();
 pp.BOK.sub='bo';pp.boDraw();doc.querySelector('#book [data-bopan]').click();ok(!doc.querySelector('#book .kpn [data-dfx]')&&doc.querySelectorAll('#book .kpn [data-plv]').length===3,'3: on OFFENSE it is SIMPLE, BASIC, ADVANCED');
 pp.OL.on=true;pp.dcAsk(false);ok(!doc.querySelector('#dcs [data-dcpan=book]'),'4: online: BASIC only, no PLAYBOOK button');pp.OL.on=false;
 ok(errs.length===0,'5: no page errors ('+errs.slice(0,2)+')');
 console.log(fails?('FAILED '+fails+' of '+n):('all '+n+' ok'));process.exit(fails?1:0)})();
