const PPV=require('./ver.js');
/* v3.26 check (Dec 10, 2026): NOSE RAT (rat1) and COVER 1 RAT (c1rat) are cut from ADVANCED (43 -> 41); 2-MAN RAT stays; BASIC unchanged; a saved id reads as COVER 1. usage: node v326.js */
const make=require('./glenv.js');const fs=require('fs');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const IDX=process.env.PP_INDEX||'/home/claude/pp/index.html',PREV='/mnt/user-data/outputs/v325/index.html';
const seedRand=(w,s)=>{let k=s;w.Math.random=()=>{k=(Math.imul(k,1664525)+1013904223)>>>0;return k/4294967296}};
const CUT=['rat1','c1rat'];
ok(PPV.ver('3.26').test(fs.readFileSync(IDX,'utf8'))&&PPV.sw('96').test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'0: version 3.26, sw.js pp-v96');
function boot(index,seed,adv){const E=make({index}),{pp,w}=E;if(seed)seedRand(w,seed);pp.newFranchise('AUTOC',0);pp.S().dfx=adv?'advanced':'basic';pp.openExh();w.document.querySelector('[data-ex="go"]').click();let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2);return E}
(async()=>{
 const E=boot(IDX,5,true),{pp,w}=E,doc=w.document,S=pp.S(),G=pp.G();
 /* 1: the sets */
 ok(pp.DEFD.length===41&&!pp.DEFD.some(d=>CUT.includes(d.id))&&pp.DEFD.some(d=>d.id==='2mrat'),'1: 41 schemes, rat1 and c1rat gone, 2mrat stays');
 ok(pp.DFA().length===41&&!pp.DFA().some(d=>CUT.includes(d.id)),'1: ADVANCED lists 41, never rat1/c1rat');
 S.dfx='basic';ok(pp.DFA().length===14&&pp.DFA().every(d=>!d.nw),'1: BASIC is the 14 originals');S.dfx='advanced';
 /* 2: cards, book, labels */
 pp.setDefcall(true);pp.dcAsk(false);const cards=[...doc.querySelectorAll('#dcs .dcx')];
 ok(cards.length===41&&!doc.querySelector('#dcs [data-dc="rat1"],#dcs [data-dc="c1rat"]')&&!!doc.querySelector('#dcs [data-dc="2mrat"]'),'2: CALL YOUR DEFENSE shows 41 cards, none of the two, 2-MAN RAT there ('+cards.length+')');
 ok(/ADVANCED/.test(doc.querySelector('#dcs .dfxs').textContent)&&!/ADVANCED \d/.test(doc.querySelector('#dcs .dfxs').textContent),'2: the switch reads ADVANCED (v4.31: no counts on the buttons; they are in the i)');
 pp.dcSelect('rat1');ok(pp.dc().sel!=='rat1','2: a card for rat1 cannot be selected');
 pp.openBook();pp.BOK.sub='bd';pp.boDraw();const bkc=doc.querySelectorAll('#book .bkd').length;
 ok(bkc===41&&!doc.querySelector('#book [data-dc="rat1"],#book [data-dc="c1rat"]')&&!/NOSE RAT|COVER 1 RAT/i.test(doc.getElementById('book').textContent)&&/2-MAN RAT/i.test(doc.getElementById('book').textContent),'2: BOOK > DEFENSE shows 41 cards, neither of the two, 2-MAN RAT there ('+bkc+')');
 /* 3: computer picks */
 let bad=0,tot=0;const seen=new Set();
 for(const[los,down,fd]of[[25,1,35],[60,3,70],[90,3,100],[96,4,100],[10,2,20],[45,3,55]]){Object.assign(G,{los,down,fd,bd:0,hold:false});
  for(let k=0;k<50;k++){for(const f of[()=>pp.pickDef(),()=>pp.pickSit()]){const d=f();tot++;seen.add(d.id);if(CUT.includes(d.id))bad++}}}
 for(let k=0;k<50;k++){const d=pp.pickDef();tot++;seen.add(d.id);if(CUT.includes(d.id))bad++}
 for(const[st,clk]of[[3,100],[35,500],[80,900],[95,60]]){tot++;const id=pp.dcAutoCall(st);if(CUT.includes(id))bad++}
 ok(bad===0&&seen.size>8,'3: '+tot+' computer calls (pickDef, pickSit, dcAutoCall) in 6 spots never name the two ('+seen.size+' different schemes seen)');
 /* 4: a saved value naming a cut scheme reads as COVER 1 */
 ok(pp.dcName('rat1')===pp.dcName('c1')&&pp.dcName('c1rat')===pp.dcName('c1')&&pp.dcName('2mrat')!=='AUTO','4: dcName: rat1 and c1rat read as COVER 1 (c1)');
 G.dcLast='c1rat';pp.dcAsk(false);ok(pp.dc().sel==='c1','4: a saved last call c1rat opens on COVER 1 ('+pp.dc().sel+')');
 try{pp.dciOpen('rat1');ok(!!doc.getElementById('dcip')&&/COVER 1/i.test(doc.getElementById('dcip').textContent),'4: the info popup for rat1 opens COVER 1')}catch(e){ok(false,'4: dciOpen threw '+e.message)}
 ok(E.errs.length===0,'4: no script errors ('+E.errs.length+')');E.w.close();
 /* 5: BASIC play is identical to v3.25: the same natural picks and the same snap, seeded */
 const run=index=>{const e=boot(index,321,false),g=e.pp.G(),ids=[];for(const[los,down,fd]of[[25,1,35],[60,3,70],[90,3,100],[10,2,20]]){Object.assign(g,{los,down,fd,bd:0,hold:false});for(let k=0;k<40;k++)ids.push(e.pp.pickDef().id,e.pp.pickSit().id)}
  g.play=null;e.pp.setPresnap();e.pp.cdSet(0);e.pp.applyCall();e.pp.snap('pass');let k=0;while(g.mode==='live'&&k++<3000)e.pp.update(.02);const r=ids.join(',')+'|'+g.mode+':'+g.los+':'+g.down+':'+(g.def&&g.def.id);e.w.close();return r};
 const a=run(IDX),b=run(PREV);ok(a===b&&a.length>100,'5: a seeded BASIC game (320 computer picks and a snap) is identical to v3.25');
 console.log(fails?'FAILED '+fails+' of '+n:'ALL PASS '+n+'/'+n);process.exit(fails?1:0)})();
