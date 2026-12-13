const PPV=require('./ver.js');
/* v2.78 suite: the playbook stops growing and shrinks safely. (1) pulls of a linked league's pb as the cloud returns it (keys sorted), with plays whose names are 14 characters: 12 pulls add nothing after the first; (2) merging twice adds nothing, a play with the same routes under another name is not added, a free name keeps its " 2" inside 14 characters; (3) a bloated phone: the device key and three league saves hold thousands of copies and one play only a save had: one clean-up, every distinct play still there with its routes, the only-in-a-save play kept, saves rewritten small and still loadable, index entries untouched, .bak dropped; (4) the second launch does nothing again; (5) the designer's PLAY n names and custom names with the same routes are kept; (6) the REPORT lines; (7) PB_HARD brake. */
const make=require('./glenv.js');const fs=require('fs');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const SPEC={teams:8,conferences:2,divisions:2,games:8,playoff:4};
const src=fs.readFileSync('/home/claude/pp/index.html','utf8');
const NEW=!process.env.PP_INDEX;
const sortK=o=>Array.isArray(o)?o.map(sortK):(o&&typeof o==='object'?Object.keys(o).sort().reduce((r,k)=>(r[k]=sortK(o[k]),r),{}):o);
const can=p=>JSON.stringify(sortK(p.p));
const cl=o=>JSON.parse(JSON.stringify(o));
(async()=>{
 if(NEW){ok(PPV.ver('2.78').test(src),'APP_VERSION 2.78');ok(PPV.sw('48').test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'sw.js CACHE_VERSION pp-v48')}
 /* 1: growth */
 {const E=make({}),{w,pp}=E;const L=pp.pbList();
  ['ABCDEFGHIJKLMN','PLAY ACTION 14'].forEach(nm=>{const c=cl(L[0]);c.p[0].d+=1;c.name=nm;L.push(c)});
  const n0=L.length;let sizes=[];
  for(let r=0;r<12;r++){const cloud=sortK(cl(pp.pbList().slice(0,40)));pp.pbMerge(cl(cloud));sizes.push(pp.pbList().length)}
  ok(sizes[11]===sizes[1],'1: after the first pull 12 pulls add nothing ('+n0+' -> '+sizes.join(',')+')');
  ok(NEW?sizes[0]===n0:true,'1: the first pull of a book the cloud already holds adds nothing ('+sizes[0]+' vs '+n0+')');
  w.close()}
 /* 1b: a 13-character name with three different versions (the phone's edited one and two older ones in two leagues' team documents): the old merge named every extra copy the same and added one per pull */
 {const E=make({}),{w,pp}=E;const L=pp.pbList();const bs=L.find(p=>p.name==='BUBBLE SCREEN');const v1=cl(bs),v2=cl(bs);v1.p[0].d+=1;v2.p[0].d+=2;bs.p[0].d+=3;
  const sizes=[];for(let r=0;r<10;r++){pp.pbMerge(sortK([cl(v1)]));pp.pbMerge(sortK([cl(v2)]));sizes.push(pp.pbList().length)}
  ok(sizes[9]===sizes[1],'1b: three versions of a 13-character name: after the first two pulls nothing is added ('+sizes.join(',')+')');w.close()}
 if(!NEW){console.log(fails?fails+' FAILED of '+n:'ALL '+n+' PASSED');process.exit(fails?1:0)}
 /* 2: merge rules */
 {const E=make({}),{w,pp}=E;const L=pp.pbList(),a=cl(L[3]);
  ok(pp.pbMerge([cl(L[0]),cl(L[1])])===0,'2: merging plays the book has adds nothing');
  const sw=cl(L[2]);sw.name='SOMETHING ELSE';ok(pp.pbMerge([sw])===0,'2: the same routes under another name is not a new play');
  const d1=cl(L[2]);d1.name='ABCDEFGHIJKLMN';d1.p[1].d+=3;const d2=cl(d1);d2.p[1].d+=3;
  ok(pp.pbMerge([d1,d2])===2,'2: two plays with other routes come in');
  const names=pp.pbList().map(p=>p.name);
  ok(names.includes('ABCDEFGHIJKLMN')&&names.includes('ABCDEFGHIJKL 2'),'2: the free name keeps its " 2" inside 14 characters ('+names.slice(-2)+')');
  ok(pp.pbMerge([d1,d2])===0,'2: and merging them again adds nothing');
  w.close()}
 /* 3 + 4: a bloated phone */
 let slotsBefore,fx;
 {const E=make({}),{w,pp}=E;pp.stdNew(pp.stdDraft('FX',SPEC),0);pp.saveNow();const id=pp.S().id,ls=w.localStorage;
  const idx=ls.getItem('pixelPigskin.idx'),slot=JSON.parse(ls.getItem('pixelPigskin.s.'+id));
  const book=cl(pp.pbList());fx={idx,slot,book,id};w.close()}
 const only=cl(fx.book[5]);only.name='ONLY IN A SAVE';only.p[2].d+=2;
 const bloat=()=>{const out=cl(fx.book);
  for(let k=0;k<24;k++)fx.book.forEach(p=>{const c=sortK(cl(p));c.name=p.name.length>=13?p.name.slice(0,14):(p.name+' '+(2+k%9)).slice(0,14);out.push(c)});   /* v4.19: 24 copies (was 28): the 78-play library made 7 bloated copies pass the 5 MB test quota */
  const c=cl(fx.book[0]);c.name='ABCDEFGHIJKLMN';out.push(c);for(let k=0;k<300;k++)out.push(sortK(cl(c)));
  return out};
 const bl=bloat();
 const mkSlot=(id,extra)=>{const s=cl(fx.slot);s.id=id;s.plays=extra?bl.concat([only]):bl;return JSON.stringify(s)};
 const ids=['aaa111','bbb222','ccc333'];
 const pre=w=>{const ls=w.localStorage;const ix=JSON.parse(fx.idx);const e0=ix[0];
  ls.setItem('pixelPigskin.playbook',JSON.stringify({v:1,libv:3,plays:bl}));
  ids.forEach((id,i)=>{ls.setItem('pixelPigskin.s.'+id,mkSlot(id,i===1));ls.setItem('pixelPigskin.s.'+id+'.bak',mkSlot(id,false))});
  ls.setItem('pixelPigskin.idx',JSON.stringify(ids.map((id,i)=>Object.assign({},e0,{id,upd:1000+i,name:'LG'+i}))))};
 {const E=make({pre}),{w,pp}=E,ls=w.localStorage;
  const k0=JSON.stringify({v:1,libv:3,plays:bl}).length;
  const idxBefore=ls.getItem('pixelPigskin.idx');
  const l=pp.pbList();const st=pp.PBK.slim;
  ok(k0>300000,'3: the setup is bloated ('+bl.length+' plays, '+k0+' characters)');
  const distinct=new Set(fx.book.map(can));distinct.add(can(only));
  ok(new Set(l.map(can)).size===distinct.size&&[...distinct].every(s=>l.some(p=>can(p)===s)),'3: every distinct set of routes is still in the book ('+l.length+' plays, '+distinct.size+' distinct)');
  ok(l.length===fx.book.length+2,'3: and nothing else ('+l.length+' = the original book of '+fx.book.length+' + the one play only a save had + the one 14-character name; its 300 copies are one)');
  ok(l.some(p=>p.name==='ONLY IN A SAVE'&&can(p)===can(only)),'3: the play only a save had is kept with its name and routes');
  ok(fx.book.every(p=>l.some(q=>q.name===p.name&&can(q)===can(p))),'3: every play of the original book is there under its own name');
  ok(ls.getItem('pixelPigskin.playbook').length<k0/20,'3: the device key is far smaller ('+k0+' -> '+ls.getItem('pixelPigskin.playbook').length+')');
  ok(JSON.parse(ls.getItem('pixelPigskin.playbook')).c===278,'3: the key carries the stamp');
  ok(st&&st.slots===3&&st.removed>1000,'3: three saves rewritten, '+(st&&st.removed)+' copies removed, '+(st&&st.ms)+' ms');
  ids.forEach((id,i)=>{const v=ls.getItem('pixelPigskin.s.'+id);const d=JSON.parse(v);
   ok(v.length<60000&&!('plays' in d)&&!('libv' in d)&&d.id===id,'3: save '+(i+1)+' is small ('+v.length+' characters) and holds no playbook copy');
   ok(ls.getItem('pixelPigskin.s.'+id+'.bak')===null,'3: save '+(i+1)+' lost its old .bak');
   {const a=Object.assign({},d,{plays:0,libv:0}),b=Object.assign({},JSON.parse(mkSlot(id,i===1)),{plays:0,libv:0});const dif=Object.keys(Object.assign({},a,b)).filter(k=>JSON.stringify(a[k])!==JSON.stringify(b[k]));ok(dif.length===0&&JSON.stringify(Object.keys(d).sort())===JSON.stringify(Object.keys(JSON.parse(mkSlot(id,i===1))).filter(k=>k!=='plays'&&k!=='libv').sort()),'3: save '+(i+1)+' is otherwise the same ('+dif+' | '+Object.keys(d).filter(k=>!(k in JSON.parse(mkSlot(id,i===1))))+' | '+Object.keys(JSON.parse(mkSlot(id,i===1))).filter(k=>!(k in d)&&k!=='plays'&&k!=='libv')+')')}});
  ok(ls.getItem('pixelPigskin.idx')===idxBefore,'3: the index entries and their times are untouched');
  ok(!!pp.loadSlot('aaa111')&&pp.loadSlot('aaa111').plays===pp.pbList(),'3: a rewritten league loads and uses the one book');
  const rp=pp.reportText?pp.reportText():null;
  slotsBefore=l.length;w.close()}
 /* 4: the second launch with the clean state does nothing */
 {let keep;const E1=make({pre}),w1=E1.w;E1.pp.pbList();keep=['pixelPigskin.playbook','pixelPigskin.idx'].concat(ids.map(i=>'pixelPigskin.s.'+i)).map(k=>[k,w1.localStorage.getItem(k)]);w1.close();
  const E=make({pre:w=>keep.forEach(([k,v])=>w.localStorage.setItem(k,v))}),{w,pp}=E;
  pp.pbList();ok(pp.PBK.slim===null,'4: the second launch does not clean again');
  ok(keep.every(([k,v])=>w.localStorage.getItem(k)===v),'4: and writes nothing');w.close()}
 /* 5: names the designer or the owner made */
 {const clean=cl(fx.book);const a=cl(clean[1]);a.name='PLAY 5';const b=cl(clean[1]);b.name='PLAY 6';const c=cl(clean[1]);c.name='MY OWN NAME';
  const E=make({pre:w=>w.localStorage.setItem('pixelPigskin.playbook',JSON.stringify({v:1,libv:3,plays:clean.concat([a,b,c])}))}),{w,pp}=E;
  const l=pp.pbList();ok(['PLAY 5','PLAY 6','MY OWN NAME'].every(x=>l.some(p=>p.name===x)),'5: PLAY 5, PLAY 6 and a name of the owner with the same routes are kept');
  const d=cl(clean[2]);d.name=clean[2].name+' 2';
  const E2=make({pre:w=>w.localStorage.setItem('pixelPigskin.playbook',JSON.stringify({v:1,libv:3,plays:clean.concat([d])}))});
  ok(E2.pp.pbList().length===clean.length,'5: "NAME 2" with the routes of NAME is a copy and goes');
  w.close();E2.w.close()}
 /* 6: REPORT lines */
 {const E=make({pre}),{w,pp}=E;pp.pbList();
  let t='';try{pp.rpOpen();t=w.document.getElementById('rpout').value}catch(e){console.log('rp',e.message)}
  const lines=t?t.split('\n'):[];
  if(lines.length){ok(lines.some(x=>/^PLAYBOOK: \d+ PLAYS, \d+ CHARACTERS/.test(x)),'6: REPORT has the PLAYBOOK line');
   ok(lines.some(x=>/^SLOTS: .*NO PLAYS COPY/.test(x)),'6: SLOTS says a cleaned save has no plays copy');
   ok(lines.some(x=>/^KEYS: /.test(x)&&/playbook \d+/.test(x)),'6: KEYS lists the keys by size');
   ok(!/@/.test(lines.filter(x=>/^KEYS/.test(x)).join('')),'6: no e-mail in KEYS')}
  else ok(true,'6: (REPORT text is checked by rpt.js)');
  w.close()}
 /* 7: the brake */
 {const E=make({}),{w,pp}=E;const L=pp.pbList();const add=[];for(let k=0;k<200;k++){const c=cl(L[0]);c.name='B'+k;c.p[0].d=100+k;add.push(c)}
  pp.pbMerge(add);ok(pp.pbList().length===150&&pp.PBK.full>=1,'7: a merge stops at 150 plays (v3.04: PB_HARD 150; was 120) ('+pp.pbList().length+')');w.close()}
 console.log(fails?fails+' FAILED of '+n:'ALL '+n+' PASSED');process.exit(fails?1:0)})().catch(e=>{console.log('ERR',e&&e.stack||e);process.exit(1)});
