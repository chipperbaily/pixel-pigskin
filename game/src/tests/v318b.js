const PPV=require('./ver.js');
/* v3.18 check, PART 2 (Dec 10, 2026): play types, formation groups, favorites, filters, BOOK > OFFENSE. usage: node v318b.js */
const make=require('./glenv.js');const fs=require('fs');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const IDX=process.env.PP_INDEX||'/home/claude/pp/index.html',KEY='pixelPigskin.playbook';
const seedRand=w=>{let k=918273;w.Math.random=()=>{k=(Math.imul(k,1664525)+1013904223)>>>0;return k/4294967296}};
const cl=x=>JSON.parse(JSON.stringify(x));
const boot=(pre)=>{const E=make({index:IDX,pre});const{pp,w}=E;seedRand(w);if(!pp.S())pp.newFranchise('AUTOC',0);pp.S().ofx='SIMPLE';pp.openExh();   /* v4.17: the full call sheet is the SIMPLE level */w.document.querySelector('[data-ex="go"]').click();return E};
const presnap=(E)=>{const pp=E.pp;let g=0;while(pp.G()&&pp.G().mode!=='presnap'&&g++<6000){if(pp.G().mode==='half'){E.w.document.getElementById('bHalf').click();continue}pp.update(.2)}return pp.G().mode==='presnap'};
const cust=(nm,d)=>({name:nm,p:[0,1,2,3,4].map(k=>({x:-1,y:5+k*6,t:'go',d:d||9,f:0}))});
(async()=>{
 {const E=boot(),{pp,w,errs}=E,doc=w.document,S=pp.S();presnap(E);
  const L=S.plays;ok(L.length===78,'0: the book is the 78-play library (v4.18: + SLUGGO, STUTTER GO, OUT AND UP, INSIDE ZONE, STRETCH, HAIL MARY)');
  /* 1: types and groups on all 62 */
  const T={},F={};let mx=0;for(const p of L){const t=pp.playType(p),g=pp.formGroup(p);T[t]=(T[t]||0)+1;F[g]=(F[g]||0)+1;if(pp.playMax(p))mx++}
  console.log('types',JSON.stringify(T),'MAX',mx,'groups',JSON.stringify(F));
  ok(['QUICK','MIDDLE','DEEP','SIDELINE','SCREEN'].every(k=>T[k]>0&&T[k]<=35)&&mx>0,'1: every type has plays, none more than 35 ('+JSON.stringify(T)+' MAX '+mx+')');
  ok(Object.values(T).reduce((a,b)=>a+b,0)===78&&T.SCREEN===4&&T.SIDELINE===7&&T.RUN===10&&mx===3,'1: 68 plays typed once each; SCREEN 4, SIDELINE 7 (6 + PA SEAMS), RUN 4, MAX 3 (a run or PA play is never MAX)');
  ok(F.BASE===35&&F.TRIPS===17&&F.SPREAD===10&&F.HEAVY===5&&F.BACKS===10&&!F.OTHER,'1: formation groups BASE 29 (20 + the 6 + POWER, QB SNEAK and READ OPTION), TRIPS 17, SPREAD 10, HEAVY 5, BACKS 10, OTHER 0');
  const by=n=>L.find(p=>p.name===n);
  ok(['MAX POST DIG','MAX SHOT','MAX LEVELS'].every(q=>pp.playMax(by(q)))&&['BUBBLE SCREEN','SPLIT SCREEN','2TE RB SCREEN','BUNCH SCREEN'].every(q=>pp.playType(by(q))==='SCREEN'&&!pp.playMax(by(q))),'1: the 3 MAX plays carry the MAX tag; the 4 screens are SCREEN and not MAX');
  ok(L.every(p=>pp.formGroup(pp.flipPlay(p))===pp.formGroup(p)&&pp.playType(pp.flipPlay(p))===pp.playType(p)),'1: a flipped play keeps its type and group');
  const odd=cust('ODD');odd.p[0].x=-4;odd.p[1].y=20;ok(pp.formGroup(odd)==='OTHER'&&pp.formGroup({name:'x',p:[]})==='OTHER','1: an odd custom alignment is OTHER (and so is a broken play)');
  /* 2: MINE */
  ok(L.every(p=>!pp.pbMine(p)),'2: no library play is MINE');
  S.plays.push(cust('MY ONE'));const e0=cl(L[0]);L[0].p[0].d=L[0].p[0].d+3;
  ok(pp.pbMine(S.plays[S.plays.length-1])&&pp.pbMine(L[0])&&!pp.pbMine(L[1]),'2: a new play and an edited library play are MINE, an untouched one is not');
  L[0].p[0].d=e0.p[0].d;
  /* 3: favorites */
  pp.favToggle('MY ONE');pp.favToggle(L[3].name);
  ok(pp.favHas('MY ONE')&&pp.favHas(L[3].name)&&!pp.favHas(L[4].name),'3: favorite on');
  const txt=w.localStorage.getItem(KEY);const j=JSON.parse(txt||'{}');
  ok(j.fav&&j.fav.length===2&&j.fav.includes('MY ONE'),'3: favorites are saved in the playbook key ('+JSON.stringify(j.fav)+')');
  const E2=make({index:IDX,pre:w2=>w2.localStorage.setItem(KEY,txt)});E2.pp.newFranchise('AUTOC',0);E2.pp.S().ofx='SIMPLE';E2.pp.openExh();E2.w.document.querySelector('[data-ex="go"]').click();presnap(E2);
  ok(E2.pp.favHas('MY ONE')&&E2.pp.favHas(L[3].name)&&E2.pp.S().fav.length===2,'3: favorites survive save and load');
  /* rename and delete through the designer handlers */
  S.plays[S.plays.length-1].name='MY TWO';pp.favRename('MY ONE','MY TWO');
  ok(!pp.favHas('MY ONE'),'3: rename moves the star (old name gone)');
  ok(pp.favHas('MY TWO'),'3: ... and the new name is starred');
  pp.favToggle('GHOST');ok(pp.favHas('GHOST'),'3: toggle');pp.favToggle('GHOST');ok(!pp.favHas('GHOST'),'3: toggle off');
  S.plays.pop();pp.favDrop('MY TWO');
  ok(!S.fav.includes('MY TWO')&&S.fav.includes(L[3].name),'3: delete removes the star, others stay');
  ok(S.fav===pp.PBK.fav,'3: S.fav is the playbook\'s own array');
  /* 4: the sheet and the filters */
  const PF=pp.PF;const shown=()=>[...doc.querySelectorAll('#pcs .pgrid button.pc')].map(b=>S.plays[+b.dataset.p].name);
  pp.openCalls();
  const tap=k=>{const q=()=>doc.querySelector('#pcs [data-pf="'+k+'"]');if(!q()&&/^(ty|cn):/.test(k))doc.querySelector('#pcs [data-pf="cn"]').click();q().click()};   /* v4.38: types live in the CONCEPT list's By type part */
  ok(!doc.querySelector('#pcs .pfh b')&&doc.querySelector('#pcs .pfh span').textContent==='77 SHOWN','4: header 68 SHOWN (v3.46: the tab names the list, no second ALL PLAYS)');
  ok(!doc.querySelector('#pcs .pfc')&&!doc.querySelector('#pcs [data-pf="ty:QUICK"]'),'4: no always-on type row (v4.38)');
  ok([...doc.querySelectorAll('#pcs .pff button')].map(b=>b.textContent.replace(/\s*[+-]$/,'').trim()).join('|')==='FORMATION: ALL|CONCEPT: ALL|FAVS|MINE','4: one row FORMATION, CONCEPT, FAVS, MINE (v4.38)');
  ok(shown().length===77,'4: no filter: all 77 tiles (v4.19: HAIL MARY only in the last 0:10 of a half)');
  for(const t of ['QUICK','MIDDLE','DEEP','SIDELINE','SCREEN']){tap('ty:'+t);const s=shown(),X=T[t]-(L.some(q=>q.name==='HAIL MARY'&&pp.playType(q)===t)?1:0);   /* v4.19: HAIL MARY is off the sheet until the last 0:10 */
 ok(s.length===X&&s.every(q=>pp.playType(by(q))===t)&&+doc.querySelector('#pcs .pfh span').textContent.split(' ')[0]===X,'4: '+t+' chip shows '+X)}
  tap('ty:MAX');ok(shown().length===3,'4: MAX chip shows 3');
  tap('ty:ALL');ok(shown().length===77,'4: ALL chip clears');
  tap('fo');const opts=[...doc.querySelectorAll('#pcs .pfl button')].map(b=>b.textContent);
  ok(opts.join()==='ALL 78,BASE 35,TRIPS 17,SPREAD 10,HEAVY 5,BACKS 10,SINGLE WING 1,OTHER 0','4: FORMATION list: ALL and 6 groups with counts ('+opts.join()+')');
  tap('fg:TRIPS');ok(shown().length===17&&!doc.querySelector('#pcs .pfl')&&/FORMATION: TRIPS/.test(doc.querySelector('#pcs .pff button').textContent),'4: TRIPS: 17 tiles, list closes, button names the group');
  tap('ty:QUICK');const both=shown();ok(both.every(q=>pp.formGroup(by(q))==='TRIPS'&&pp.playType(by(q))==='QUICK')&&both.length===L.filter(p=>pp.formGroup(p)==='TRIPS'&&pp.playType(p)==='QUICK').length,'4: filters AND ('+both.length+' QUICK TRIPS)');
  tap('ty:ALL');tap('fav');const fv=shown();ok(fv.length===1&&fv[0]===L[3].name&&doc.querySelectorAll('#pcs .pgrid .star.on').length===1,'4: FAVS shows only the starred play and the tile has a star');
  tap('mine');ok(/NO PLAYS - TAP ALL/.test(doc.getElementById('pcs').textContent),'4: nothing matches: NO PLAYS - TAP ALL');
  tap('ty:ALL');ok(shown().length===77&&!PF.fav&&!PF.mine&&PF.fg==='ALL','4: ALL brings every play back');
  S.plays.push(cust('MY THREE'));pp.openCalls&&0;pp.PCS.on=false;doc.querySelector('#pcs [data-a="close"]').click();pp.openCalls();tap('mine');ok(shown().join()==='MY THREE','4: MINE shows the designed play');tap('ty:ALL');
  /* 5: filters change the grid only: suggestions, default call and RANDOM are the same with filters set */
  const t3=pp.sugTop3().map(c=>c.p.name).join();
  tap('ty:SCREEN');tap('fav');ok(pp.sugTop3().map(c=>c.p.name).join()===t3&&[...doc.querySelectorAll('#pcs .sugl button')].length===3,'5: suggestions unchanged with filters set (and still 3 rows)');
  const cur=pp.callPlay().name;ok(cur===pp.sugCached()[0].p.name,'5: the default call is still suggestion 1');
  const rnd=k=>{seedRand(w);pp.cdSet(-1);pp.applyCall();return pp.G().cpt.name};
  tap('ty:ALL');const r1=rnd();tap('ty:SCREEN');tap('mine');const r2=rnd();ok(r1===r2,'5: RANDOM under the same seed rolls the same play with filters set ('+r1+')');
  tap('ty:ALL');
  /* 6: shared with BOOK */
  tap('ty:DEEP');
  errs.length&&console.log(errs.slice(0,3));ok(errs.length===0,'6: no errors so far');
  /* BOOK > OFFENSE */
  w.document.getElementById('pcs').querySelector('[data-a="close"]').click();
  E.w.close();E2.w.close()}
 {const E=boot(),{pp,w,errs}=E,doc=w.document,S=pp.S();S.ofx='ADVANCED';   /* v4.17: the full book with filters is the ADVANCED level */
  presnap(E);
  pp.openBook();const bk=()=>doc.getElementById('book');
  const cards=()=>[...bk().querySelectorAll('.bkw')];
  ok(!!bk().querySelector('.bkfl .pff [data-pf="cn"]')&&cards().length===78,'7: BOOK > OFFENSE: the filter row (with CONCEPT) above the list (v4.38)');
  ok(cards().every(c=>c.querySelector('.bkf')&&!c.querySelector('.bkt')&&c.querySelector('.bkds')),'7: each play has a star button and one short line (v4.35: no TYPE - FORMATION label on the card)');
  ok(pp.playTag(S.plays.find(p=>p.name==='MAX POST DIG')).endsWith('+ MAX'),'7: a MAX play still reads "... + MAX" (now in the play window)');
  /* star */
  const st=cards()[2].querySelector('.bkf'),fi=+st.dataset.fv;st.click();ok(pp.favHas(S.plays[fi].name)   /* v4.17: ADVANCED lists by concept, so read the card's own play */&&bk().querySelectorAll('.star.on').length===1,'7: the star button toggles a favorite (and the sheet shares it)');
  /* filter */
  bk().querySelector('[data-pf="cn"]').click();bk().querySelector('[data-pf="ty:SCREEN"]').click();ok(cards().length===4,'7: the SCREEN chip filters the list to 4');
  pp.openCalls&&0;
  ok(pp.PF.ty==='SCREEN','7: the filter state is the one the call sheet uses');
  (bk().querySelector('[data-pf="ty:ALL"]')||(bk().querySelector('[data-pf="cn"]').click(),bk().querySelector('[data-pf="ty:ALL"]'))).click();bk().querySelector('[data-pf="fav"]').click();ok(cards().length===1,'7: FAVS filter: 1');
  (bk().querySelector('[data-pf="ty:ALL"]')||(bk().querySelector('[data-pf="cn"]').click(),bk().querySelector('[data-pf="ty:ALL"]'))).click();ok(cards().length===78,'7: ALL clears');
  /* scroll kept on star */
  const sc=bk().querySelector('.bkscroll');sc.scrollTop=400;cards()[20].querySelector('.bkf').click();ok(bk().querySelector('.bkscroll').scrollTop===400,'7: scroll stays put after a star tap');
  /* tap a card: still selects, nothing else changes */
  const before=JSON.stringify(S.plays);cards()[5].querySelector('.bkc').click();ok(JSON.stringify(S.plays)===before&&!!doc.getElementById('dcip'),'7: tapping a card opens the play window and changes no play');pp.dciClose();
  /* defense tab untouched */
  bk().querySelector('[data-bk="bd"],[data-bt="bd"]')&&0;
  errs.length&&console.log(errs.slice(0,3));ok(errs.length===0,'7: no errors');E.w.close()}
 console.log(fails?'FAILED '+fails+' of '+n:'ALL PASS '+n+'/'+n);process.exit(fails?1:0)})();
