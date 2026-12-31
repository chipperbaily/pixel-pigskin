/* v5.64 (#425), #870, #893 (Gameplay): NO LIST OF ANSWERS. Node only.  node v564ctr.js [engine.js]   (default ../../engine.js)
   1 PLAY_COUNTER and PLAY_COUNTER_NEW are gone; 2 on both engines every pass play is answered by its kind, also those that never had a line; 3 a run and a trick play have no play read;
   4 the kinds' answers: PIXEL deep -> two deep, GRIDIRON deep -> man (TN_COUNTER), both real calls. */
const fs=require('fs'),path=require('path');const F=process.argv[2]||path.join(__dirname,'../../engine.js');let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
const T=fs.readFileSync(F,'utf8').replace('root.PPENGINE={','root.__c={tnGr,tnHasC,tnPlFirst,tnPlType,none:()=>typeof PLAY_COUNTER+typeof PLAY_COUNTER_NEW,DEFD,L:()=>S.plays.filter(p=>!p.run&&p.sit!=="end").map(p=>p.name),fam:id=>{const d=DEFD.find(x=>x.id===id);return d&&(d.fam||DC_FAM[id])}};root.PPENGINE={');
const g={};new Function('Math','console','globalThis',T)(Object.create(Math),{log(){},warn(){},error(){}},g);const C=g.__c,E=g.PPENGINE;
globalThis.PPNEW={ver:1,check:()=>({supported:true}),list:()=>({defs:[]})};
const look=()=>{const L=C.L(),ids=new Set(C.DEFD.map(d=>d.id));return{n:L.length,all:L.every(p=>C.tnHasC(p)&&ids.has(C.tnPlFirst(p))),run:C.tnHasC('DIVE'),mpd:C.tnPlFirst('MAX POST DIG'),t:C.tnPlType('MAX POST DIG')}};
E.newGame({eng:'new'});const nw=C.tnGr(),a=look();E.newGame({});const px=!C.tnGr(),b=look();
ok(C.none()==='undefinedundefined','1 no PLAY_COUNTER, no PLAY_COUNTER_NEW');
ok(nw&&px&&a.all&&b.all&&a.n>40,'2 '+a.n+' pass plays, each answered by its kind on GRIDIRON and on PIXEL');
ok(!a.run&&!b.run,'3 no play read for a run');
ok(b.mpd==='c2'&&C.fam(a.mpd)==='M','4 MAX POST DIG ('+a.t+'): PIXEL '+b.mpd+', GRIDIRON '+a.mpd);
console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0);
