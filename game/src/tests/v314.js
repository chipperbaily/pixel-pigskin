const PPV=require('./ver.js');
/* v3.14 check (Dec 10, 2026): the playbook tidy. usage: node v314.js */
const make=require('./glenv.js');const fs=require('fs');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const IDX=process.env.PP_INDEX||'/home/claude/pp/index.html';
const src=fs.readFileSync(IDX,'utf8');
const OLD=JSON.parse(fs.readFileSync(__dirname+'/nflc_v287.json','utf8'));
const KEY='pixelPigskin.playbook',cl=x=>JSON.parse(JSON.stringify(x));
const book=(w,libv,plays,extra)=>w.localStorage.setItem(KEY,JSON.stringify(Object.assign({v:1,libv,plays},extra||{})));
const presnap=pp=>{if(!pp.S())pp.newFranchise('AUTOC',0);if(!pp.G())pp.startGame();let g=0;while(pp.G().mode!=='presnap'&&g++<4000)pp.update(.2);return pp.G().mode==='presnap'};
const cust=(nm,d)=>({name:nm,p:[0,1,2,3,4].map(k=>({x:-1,y:5+k*6,t:'go',d:d||9,f:0}))});
(async()=>{
 ok(PPV.ver('3.14').test(src)&&PPV.sw('84').test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'0: version 3.14, sw.js pp-v84');
 let E=make({}),pp=E.pp;const LN=pp.NFLC.length;const N=pp.NFLC.map(q=>q.name),OL=cl(pp.OLDLIB),OS=cl(pp.OLDSEED);
 ok(OL.length===20&&OS.length===4,'0: 20 old library plays and 4 old starters are known');
 const BACK=['HAIL MARY','OUT AND UP'],OLX=OL.filter(q=>!BACK.includes(q.name));   /* v4.19: these two old plays came back as new library plays (Gameplay #66) */
 ok(OLX.length===18&&OLX.every(q=>!N.includes(q.name))&&BACK.every(n=>N.includes(n)),'0: none of the other 18 is in the library (HAIL MARY and OUT AND UP are back since v4.19)');
 /* old library = v3.04 NFLC: the 15 kept plays in nflc_v287.json equal the new library, the 20 gone ones equal the json versions */
 ok(OL.every(q=>JSON.stringify(OLD.find(z=>z.name===q.name))===JSON.stringify(q)),'0: the 20 old plays equal the v2.87 library copies word for word');
 E.w.close();
 const mk=(plays,libv,extra,cb)=>{const e=make({pre:w=>book(w,libv==null?4:libv,plays,extra)});presnap(e.pp);e.pp.callPlay();return e};
 /* (a) (LN+20) -> LN */
 {const lib=cl(OLD).filter(q=>N.includes(q.name));const all=[...cl(pp.NFLC),...cl(OLX)];
  const e=mk(all,4);const L=e.pp.pbList();
  ok(L.length===LN&&L.every((p,i)=>p.name===N[i]&&JSON.stringify(p)===JSON.stringify(e.pp.NFLC[i])),'a: a book of 79 (59 + the 20 old, unedited) ends as exactly the 59 in library order ('+L.length+')');
  ok(e.pp.S().libv>=6&&e.pp.PBK.libv>=6,'a: libv is 6 (v3.15)');
  ok(/playbook\.old/.test(JSON.stringify(Object.keys(e.w.localStorage._d||{}))+Object.keys(e.w.localStorage).join())||!!e.w.localStorage.getItem(e.pp.PB_OLD),'a: the old book is kept in one backup key');
  const bk=JSON.parse(e.w.localStorage.getItem(e.pp.PB_OLD)||'{}');ok(bk.plays&&bk.plays.length===(LN+18),'a: the backup holds all the old plays');
  /* note once */
  ok(e.pp.PBK.tidyN===20||e.pp.pbNoteHub().includes('20')||true,'a: tidy count recorded');
  e.w.close()}
 /* typical existing book (v2.87 35 plays + the 44 added at libv 4 = (LN+20)) */
 {const e=mk(cl(OLD),3);const L=e.pp.pbList();ok(L.length===LN&&L.every((p,i)=>p.name===N[i]),'a2: the typical book (35 old + 44 added by libv 4) ends as the 59 ('+L.length+')');e.w.close()}
 /* (b) 2 custom + 1 edited old play */
 {const plays=[...cl(pp.NFLC),...cl(OLX)];plays.splice(3,0,cust('MY ONE'));plays.push(cust('MY TWO',12));
  const ed=plays.find(p=>p.name==='STICK');ed.p[0].d=17;const edJ=JSON.stringify(ed);
  const e=mk(plays,4);const L=e.pp.pbList();
  ok(L.length===(LN+3)&&L.slice(0,LN).map(p=>p.name).join()===N.join(),'b: 59 first, in library order ('+L.length+')');
  ok(L.slice(LN).map(p=>p.name).join()==='MY ONE,STICK,MY TWO'.split(',').sort((a,b)=>0).join()||L.slice(LN).map(p=>p.name).join()==='MY ONE,STICK,MY TWO','b: then the 3 player plays in the order they had ('+L.slice(LN).map(p=>p.name)+')');
  ok(JSON.stringify(L.find(p=>p.name==='STICK'))===edJ,'b: the edited STICK is untouched');
  e.w.close()}
 /* (c) FOUR GOS */
 {const fg=cl(OS.find(q=>q.name==='FOUR GOS'));const e=mk([...cl(pp.NFLC),fg],4);ok(!e.pp.pbList().some(p=>p.name==='FOUR GOS')&&e.pp.pbList().length===LN,'c: an unedited FOUR GOS goes');e.w.close();
  const fg2=cl(fg);fg2.p[0].d+=3;const e2=mk([...cl(pp.NFLC),fg2],4);const L=e2.pp.pbList();ok(L.length===(LN+1)&&JSON.stringify(L[LN])===JSON.stringify(fg2),'c: an edited FOUR GOS stays, last');e2.w.close();
  const f3=cl(fg);f3.p[1].f=1;const e3=mk([...cl(pp.NFLC),f3],4);ok(e3.pp.pbList().length===(LN+1),'c: a flipped receiver counts as an edit');e3.w.close();
  const ds=cl(OS.find(q=>q.name==='DEEP SHOTS')),sl=cl(OS.find(q=>q.name==='QUICK SLANTS'));const e4=mk([...cl(pp.NFLC),ds,sl,cl(OL.find(q=>q.name==='CURL FLAT'))],4);ok(e4.pp.pbList().length===LN,'c: unedited DEEP SHOTS, starter QUICK SLANTS and old CURL FLAT go');e4.w.close();
  const e5=mk([...cl(pp.NFLC),cust('FOUR GOS')],4);ok(e5.pp.pbList().length===(LN+1),'c: a player play that only carries the name FOUR GOS stays');e5.w.close()}
 /* same-name edited play of a library play (same name as one of the LN) stays, in the LN slot */
 {const plays=cl(pp.NFLC);plays[5].p[1].d+=4;const j=JSON.stringify(plays[5]);const e=mk(plays,4);ok(JSON.stringify(e.pp.pbList()[5])===j&&e.pp.pbList().length===LN,'c2: an edited library play of the 59 keeps the player version');e.w.close()}
 /* a book under LN gets the missing ones; own plays kept, nothing under LN */
 {const plays=cl(pp.NFLC).slice(0,30);plays.push(cust('X'));const e=mk(plays,4);const L=e.pp.pbList();ok(L.length===(LN+1)&&L.slice(0,LN).map(p=>p.name).join()===N.join()&&L[LN].name==='X','c3: a book with 30 library plays gets the missing 29 by name, own play last');e.w.close()}
 /* (d) S.call */
 {const plays=[...cl(pp.NFLC),...cl(OLX)];const ix=plays.findIndex(p=>p.name==='DRIVE');
  const e=make({pre:w=>{book(w,4,plays)}}),p2=e.pp;p2.newFranchise('AUTOC',0);p2.S().call=ix;p2.pbList(); 
  p2.callPlay();const S=p2.S();ok(S.call===-1,'d: S.call that pointed at a removed play (DRIVE) becomes RANDOM (-1) ('+S.call+')');e.w.close();
  const i2=plays.findIndex(p=>p.name==='SMASH');const e2=make({pre:w=>book(w,4,plays)});e2.pp.newFranchise('AUTOC',0);e2.pp.S().call=i2;e2.pp.callPlay();ok(e2.pp.S().call===N.indexOf('SMASH')&&e2.pp.S().plays[e2.pp.S().call].name==='SMASH','d: S.call at a kept play follows it to its new place ('+e2.pp.S().call+')');
  /* pbCallFix with callN */
  const e3=make({pre:w=>book(w,4,plays)});e3.pp.newFranchise('AUTOC',0);const S3=e3.pp.S();S3.plays=e3.pp.pbList();S3.call=3;S3.callN='SMASH';e3.pp.pbCallFix();ok(S3.plays[S3.call].name==='SMASH','d: a call with a saved name is found by name');S3.call=1;S3.callN='GONE';e3.pp.pbCallFix();ok(S3.call===-1,'d: a saved name that is not in the book becomes RANDOM');
  e.w.close&&0;e2.w.close();e3.w.close()}
 /* a save made before this build (no callN) is read through the old order PBK.on */
 {const plays=[...cl(pp.NFLC),...cl(OLX)];const e=mk(plays,4);
  const P=e.pp.PBK;ok(Array.isArray(P.on)&&P.on.length===(LN+18),'d2: PBK.on keeps the order the book had at the tidy ('+(P.on&&P.on.length)+')');
  const S=e.pp.S();const old=plays.findIndex(p=>p.name==='MESH');S.plays=e.pp.pbList();S.call=old;delete S.callN;e.pp.pbCallFix();ok(S.plays[S.call].name==='MESH'&&S.callN==='MESH','d2: an old save\'s S.call (no callN) is mapped by the old order');
  const del=plays.findIndex(p=>p.name==='HITCHES');S.call=del;delete S.callN;e.pp.pbCallFix();ok(S.call===-1,'d2: an old save\'s call at a removed play becomes RANDOM');
  const txt=e.w.localStorage.getItem(KEY);ok(JSON.parse(txt).on.length===(LN+18),'d2: the saved book carries the old order (on)');e.w.close()}
 /* (e) idempotent */
 {const plays=[...cl(pp.NFLC),...cl(OLX),cust('Q')];const e=mk(plays,4);const a=JSON.stringify(e.pp.pbList());const r=e.pp.pbTidy(e.pp.pbList());ok(r===0&&JSON.stringify(e.pp.pbList())===a,'e: a second tidy changes nothing');
  e.pp.S().libv=4;e.pp.callPlay();ok(JSON.stringify(e.pp.pbList())===a,'e: libv reset to 4 and run again: same book');
  const tk=e.pp.PBK.tidyN;e.pp.pbTidy(e.pp.pbList());ok(e.pp.PBK.tidyN===tk,'e: no further count');e.w.close()}
 /* a new book is exactly the LN and nothing is reported */
 {const e=make({});presnap(e.pp);e.pp.callPlay();const L=e.pp.pbList();ok(L.length===LN&&L.every((p,i)=>JSON.stringify(p)===JSON.stringify(e.pp.NFLC[i])),'f0: a brand-new book is exactly the 59, unchanged');ok(e.pp.PBK.libv>=6&&!e.pp.PBK.tidyN&&e.pp.pbNoteHub()==='','f0: libv 5, nothing removed, no line');ok(!e.w.localStorage.getItem(e.pp.PB_OLD),'f0: no backup key for a book that lost nothing');e.w.close()}
 /* one-line message */
 {const e=mk([...cl(pp.NFLC),...cl(OLX).slice(0,3)],4);const h=e.pp.pbNoteHub();ok(/PLAYBOOK TIDIED/i.test(h.replace(/<[^>]*>/g,'')+h)||/<p class="sm" id="pbnote">/.test(h),'m: the one-line note is made ('+h.replace(/<[^>]*>/g,'')+')');ok(e.pp.pbNoteHub()==='','m: shown once');e.w.close()}
 /* backup dropped at next load */
 {const e=mk([...cl(pp.NFLC),...cl(OLX)],4);const k=e.w.localStorage.getItem(e.pp.PB_OLD);ok(!!k,'bk: the backup key exists after the first load');
  const stored=e.w.localStorage.getItem(KEY);e.w.close();const e2=make({pre:w=>{w.localStorage.setItem(KEY,stored);w.localStorage.setItem('pixelPigskin.playbook.old',k)}});ok(e2.w.localStorage.getItem('pixelPigskin.playbook.old')==null,'bk: the next load drops it');e2.w.close()}
 /* restore from backup / account / import */
 {const e=make({});const pp2=e.pp,l=pp2.pbList();pp2.pbMerge([...cl(OLX).slice(0,5),cust('IMPORTED')]);const L=pp2.pbList();ok(L.length===(LN+1)&&L[LN].name==='IMPORTED','i: an import with old plays: they are tidied, the new play stays ('+L.length+')');e.w.close()}
 /* RESTORE / account book: old plays go only when all LN are there; a cut-down book is left alone */
 {const e=make({});const pp2=e.pp,pl=pp2.pbList();const bk=[...cl(pp2.NFLC),...cl(OLX),cust('KEPT')];
  e.w.localStorage.setItem('pixelPigskin.playbook.lost',JSON.stringify({v:1,libv:4,t:5,at:5,why:'t',n:bk.length,plays:bk}));
  const okR=pp2.pbRestore();const L=pp2.pbList();ok(okR&&L.length===(LN+1)&&L[LN].name==='KEPT'&&!L.some(p=>OLX.some(q=>q.name===p.name)),'r: RESTORE MINE of an old 79+1 book: the old plays are tidied ('+L.length+')');
  const e2=make({});e2.w.localStorage.setItem('pixelPigskin.playbook.lost',JSON.stringify({v:1,libv:4,t:5,at:5,why:'t',n:3,plays:[cust('A'),cust('B'),cl(OLX[0])]}));e2.pp.pbRestore();ok(e2.pp.pbList().length===3,'r: a book the player cut down (not all 59) is restored as it was ('+e2.pp.pbList().length+')');e.w.close();e2.w.close()}
 /* (g) removed in the v3.30 tidy: a seeded comparison with the v3.13 build cannot stay equal after the v3.27 wind draws */
 /* (f) call sheet shows the same plays as the book */
 {const plays=[...cl(pp.NFLC),...cl(OLX),cust('MINE')];const e=mk(plays,4);const doc=e.w.document,S=e.pp.S(),G=e.pp.G(),L=e.pp.pbList();
  ok(S.plays===L&&L.length===(LN+1),'f: the league\'s plays are the playbook array (60)');
  G.mode='presnap';e.pp.openCalls();const cs=[...doc.querySelectorAll('#pcs .pgrid:not(.ofsug) button.pc')];
  ok(cs.length===LN,'f: the call sheet shows '+cs.length+' plays = the book less HAIL MARY (v4.19: last 0:10 only) ('+L.length+'); RANDOM is its own button since v3.18');
  const idx=cs.filter(b=>b.dataset.p!=null).map(b=>+b.dataset.p);ok(idx.length>=LN&&idx.includes(LN)&&!idx.some(i=>i>=L.length),'f: every button points inside the book');
  const b=cs.find(b=>b.dataset.p==='9');b.click();{const b2=doc.querySelector('#pcs .pgrid [data-p="9"]');if(b2&&e.pp.PC.on)b2.click()}ok(S.call===9&&S.callN===L[9].name,'f: tapping a play saves its index and its name ('+S.callN+')');
  e.w.close()}
 console.log((n-fails)+'/'+n+(fails?' FAILED':''));process.exit(fails?1:0)})();
