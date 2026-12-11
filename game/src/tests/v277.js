const PPV=require('./ver.js');
/* v2.77 suite: a .bak only for the open league. (1) the other leagues' .bak copies are removed when the open league saves; (2) the open league still rotates old->.bak on a change; (3) a league that is not open gets no .bak when written; (4) opening another league moves the .bak: the old one is trimmed on the new one's first save; (5) a corrupt main key of the open league still restores from .bak, and a corrupt unopened league (no .bak) is reported as not loadable without crashing; (6) REPORT cached-copy count falls. */
const make=require('./glenv.js');const fs=require('fs');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const SPEC={teams:8,conferences:2,divisions:2,games:8,playoff:4};
const src=fs.readFileSync('/home/claude/pp/index.html','utf8');
ok(PPV.ver('2.77').test(src),'APP_VERSION 2.77');
ok(PPV.sw('47').test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'sw.js CACHE_VERSION pp-v47');
(async()=>{
 const E=make({}),{w,pp}=E,ls=w.localStorage;
 const KB=id=>'pixelPigskin.s.'+id+'.bak',K=id=>'pixelPigskin.s.'+id;
 pp.stdNew(pp.stdDraft('A',SPEC),0);pp.saveNow();const A=pp.S().id;
 pp.S().credits=(pp.S().credits|0)+1;pp.saveNow();
 ok(ls.getItem(KB(A))!==null,'2: the open league A has a .bak after a change');
 pp.stdNew(pp.stdDraft('B',SPEC),0);pp.saveNow();const B=pp.S().id;
 ok(B!==A&&pp.S().id===B,'setup: B is now the open league');
 ok(ls.getItem(KB(A))===null,'1: A is not open, so its .bak was given back when B saved');
 const bA=ls.getItem(K(A));
 pp.S().credits=(pp.S().credits|0)+1;pp.saveNow();
 ok(ls.getItem(KB(B))!==null,'2: B (open) has its .bak after a change');
 ok(ls.getItem(K(A))===bA&&ls.getItem(KB(A))===null,'3: A is untouched and still has no .bak');
 /* open A again: its .bak comes with its first change, B's goes away */
 pp.hmPlay(A);ok(pp.S().id===A,'4: A is open again');
 pp.S().credits=(pp.S().credits|0)+1;pp.saveNow();
 ok(ls.getItem(KB(A))!==null&&ls.getItem(KB(B))===null,'4: A has a .bak again and B gave its back');
 /* 5: the open league restores from its .bak when the main key is corrupt */
 const good=ls.getItem(KB(A));ls.setItem(K(A),'{bad');
 const d=pp.loadSlot(A);ok(!!d&&d.id===A,'5: a corrupt main key of the open league restores from its .bak');
 ok(ls.getItem(K(A))===good,'5: and the main key is repaired');
 ls.setItem(K(B),'{bad');let r;try{r=pp.loadSlot(B)}catch(e){r='threw'}
 ok(r===null,'5: a corrupt league with no .bak is not loadable and does not throw ('+(r===null?'null':r)+')');
 /* 6 */
 let cp=0;for(let i=0;i<ls.length;i++)if(/\.(bak|next)$/.test(ls.key(i)))cp++;ok(cp<=1,'6: cached copies on the phone: '+cp+' (only the open league)');
 w.close();
 /* 7: a league whose main copy is damaged keeps its .bak when another league saves */
 {const E2=make({}),w2=E2.w,p2=E2.pp,l2=w2.localStorage;p2.stdNew(p2.stdDraft('C',SPEC),0);p2.saveNow();const C=p2.S().id;p2.S().credits=(p2.S().credits|0)+1;p2.saveNow();
  l2.setItem('pixelPigskin.s.'+C,'{bad');const goodBak=l2.getItem('pixelPigskin.s.'+C+'.bak');
  p2.stdNew(p2.stdDraft('D',SPEC),0);
  p2.saveNow();p2.S().credits=(p2.S().credits|0)+1;p2.saveNow();
  ok(goodBak!==null&&l2.getItem('pixelPigskin.s.'+C+'.bak')===goodBak,'7: a damaged unopened league keeps its good .bak');
  ok(!!p2.loadSlot(C),'7: and it still loads from it');w2.close()}
 console.log(fails?fails+' FAILED of '+n:'ALL '+n+' PASSED');process.exit(fails?1:0)})().catch(e=>{console.log('ERR',e&&e.stack||e);process.exit(1)});
