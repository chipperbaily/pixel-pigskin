/* v2.78 reproduction: a linked league's pb (as Firestore hands it back: map keys sorted) is pulled again and again */
const make=require('./glenv.js');
const sortK=o=>Array.isArray(o)?o.map(sortK):(o&&typeof o==='object'?Object.keys(o).sort().reduce((r,k)=>(r[k]=sortK(o[k]),r),{}):o);
(async()=>{const E=make({}),{w,pp}=E;
 const L=pp.pbList();console.log('start',L.length,'plays',JSON.stringify(L).length,'chars');
 const names0=L.map(p=>p.name);
 if(process.argv[2]==='long'){['ABCDEFGHIJKLMN','PLAY ACTION 14'].forEach(n=>{const c=JSON.parse(JSON.stringify(L[0]));c.name=n;L.push(c)});console.log('added two 14-character names')}
 let cloud=null;
 for(let r=1;r<=12;r++){
  /* PUSH: first 40 of the phone's book, Firestore sorts the keys */
  cloud=sortK(JSON.parse(JSON.stringify(pp.pbList().slice(0,40))));
  /* PULL: lnXApply -> pbMerge(x.plays) */
  const n=pp.pbMerge(JSON.parse(JSON.stringify(cloud)));
  console.log('pull',r,'added',n,'-> plays',pp.pbList().length,'chars',JSON.stringify(pp.pbList()).length);
 }
 const dup={};pp.pbList().forEach(p=>dup[p.name]=(dup[p.name]||0)+1);
 console.log('same name more than once:',Object.entries(dup).filter(e=>e[1]>1).slice(0,8).map(e=>e.join(' x')).join(', '));
 w.close()})();
