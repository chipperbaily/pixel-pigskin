/* v4.10 (Dec 12, 2026) PRIVACY AND DATA (bulletin #45; da.js). usage: node v410.js
   checks: DELETE MY ACCOUNT row only when signed in, two steps, ALSO CLEAR THIS PHONE switch; daDelete against an in-memory cloud: a league I run alone goes whole,
   a league with a friend keeps everything but my slot, a joined league loses my slot, my league copy goes (not a stranger's), playbook / reports / userLinks go,
   my adminReports and gameRecs go (not others'), signed out; a refused step is counted; ALSO CLEAR THIS PHONE removes only the game's keys; the 13+ line on HOME;
   ttlSet adds expires (90 days) and falls back once on a refusal; the write sites use it; privacy page; the rules candidate has the deletes and expires. */
const fs=require('fs'),{chromium}=require('playwright');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const NEW='/home/claude/pp/index.html';
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const c=await b.newContext({viewport:{width:844,height:390}});await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');window.__NORELOAD=1});
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));await p.goto('file://'+NEW);await p.waitForFunction(()=>window.__pp);
 const r=await p.evaluate(async()=>{const o={};const pp=window.__pp,LNK=pp.LNK,DA=pp.DA,daRow=pp.daRow,daClick=pp.daClick,daDelete=pp.daDelete,ttlSet=pp.ttlSet,TTL_DAYS=pp.TTL_DAYS,hsAcctInner=pp.hsAcctInner,IO=pp.DA_IO;
  const U='uidMe',EM='me@example.com',F='uidFriend';
  const mk=()=>{const db={};const err=()=>{const e=new Error('denied');e.code='permission-denied';return e};
   const ad={deny:{},
    get:async q=>({id:q.split('/').pop(),exists:q in db,data:db[q]||null}),
    list:async q=>Object.keys(db).filter(k=>k.startsWith(q+'/')&&!k.slice(q.length+1).includes('/')).map(k=>({id:k.split('/').pop(),data:db[k]})),
    listWhere:async(q,f,v)=>(await ad.list(q)).filter(d=>d.data&&d.data[f]===v),
    set:async(q,d)=>{db[q]=d},del:async q=>{if(ad.deny[q])throw err();delete db[q]}};return{db,ad}};
  const seed=db=>{Object.assign(db,{
   'leagueCodes/11111':{lg:'L1',commish:U},'lgs/L1':{commish:U},'lgs/L1/weeks/1-1':{},'lgs/L1/hist/1':{},'lgs/L1/teams/0':{},'lgs/L1/subs/1-1-0':{},'lgs/L1/slots/0':{uid:U},
   'leagueCodes/22222':{lg:'L2',commish:U},'lgs/L2':{commish:U},'lgs/L2/weeks/1-1':{},'lgs/L2/slots/0':{uid:U},'lgs/L2/slots/1':{uid:F},
   'lgs/L3':{commish:F},'lgs/L3/slots/2':{uid:U},'lgs/L3/slots/3':{uid:F},
   'leagues/AAAA-BBBB-CCCC-DDDD':{owner:U},'leagues/EEEE-FFFF-GGGG-HHHH':{owner:F},
   'users/uidMe/playbook/book':{plays:[]},'users/uidMe/reports/r1':{},'userLinks/uidMe':{code:'x'},'users/uidFriend/playbook/book':{plays:[]},
   'adminReports/ra':{from:EM},'adminReports/rb':{from:'x@y.z'},'gameRecs/ga':{from:EM},'gameRecs/gb':{from:'x@y.z'}})};
  /* the row */
  LNK.test=null;o.rowOut=daRow();
  let m=mk();seed(m.db);LNK.test={ad:m.ad,uid:U,email:EM,name:'ME'};
  o.row0=daRow().includes('data-da="ask"');daClick('ask');o.row1=daRow();daClick('clr');o.row2=daRow();daClick('no');o.row3=daRow();
  /* the phone: one joined linked league (L3) and the cloud-copy map */
  const saves=[{id:'s3',lnk:{lg:'L3',idx:2,code:'33333'}}],loc=[],wr=[];
  const keep=Object.assign({},IO);
  IO.vis=()=>[{id:'s3'}];IO.load=id=>saves.find(s=>s.id===id)||null;IO.local=s=>{loc.push(s.id);delete s.lnk};IO.write=s=>{wr.push(s.id);return true};
  IO.cg=()=>({a:{c:'AAAA-BBBB-CCCC-DDDD'},b:{c:'EEEE-FFFF-GGGG-HHHH'}});const dropped=[];IO.drop=id=>dropped.push(id);
  const res=await daDelete({clear:false});const k=Object.keys(m.db).sort();o.res=res;o.left=k;o.loc=loc;o.wr=wr;o.dropped=dropped;o.signedOut=LNK.test.email===null;o.msg=DA.msg;o.rowAfter=daRow();
  /* a refused step is counted */
  m=mk();seed(m.db);m.ad.deny['users/uidMe/playbook/book']=1;LNK.test={ad:m.ad,uid:U,email:EM,name:'ME'};const r2=await daDelete({clear:false});o.bad=r2.bad;o.msg2=DA.msg;o.pbStill='users/uidMe/playbook/book' in m.db;
  /* offline / not signed in: nothing happens */
  LNK.test={ad:m.ad,uid:U,email:null,name:'ME'};o.notG=await daDelete({});
  /* ALSO CLEAR THIS PHONE */
  m=mk();seed(m.db);LNK.test={ad:m.ad,uid:U,email:EM,name:'ME'};localStorage.setItem('pixelPigskin.zz','1');localStorage.setItem('otherKey','1');IO.vis=()=>[];
  await daDelete({clear:true});o.clrGame=localStorage.getItem('pixelPigskin.zz');o.clrOther=localStorage.getItem('otherKey');o.clrIdx=localStorage.getItem('pixelPigskin.idx');
  Object.assign(IO,keep);
  /* 13+ */
  LNK.test={ad:m.ad,uid:U,email:null,name:'ME'};pp.HS.sin=true;o.h13=hsAcctInner();
  /* ttlSet */
  pp.ttlOff(false);let got=null;await ttlSet(async d=>{got=d},{a:1},TTL_DAYS.rep);o.exp=got.expires instanceof Date?Math.round((got.expires-Date.now())/864e5):null;
  const tries=[];await ttlSet(async d=>{tries.push('expires' in d);if('expires' in d){const e=new Error('x');e.code='permission-denied';throw e}},{a:1},90);o.tries=tries;o.off=pp.ttlOff();
  const tries2=[];await ttlSet(async d=>{tries2.push('expires' in d)},{a:1},90);o.tries2=tries2;
  pp.ttlOff(false);try{await ttlSet(async d=>{const e=new Error('n');e.cgKind='net';throw e},{a:1},90);o.netThrow=false}catch(e){o.netThrow=true}
  o.link=TTL_DAYS.link;
  return o});
 ok(r.rowOut==='','1: signed out, no DELETE MY ACCOUNT row');
 ok(r.row0&&/YES, DELETE MY ACCOUNT/i.test(r.row1)&&/ALSO CLEAR THIS PHONE.*OFF/i.test(r.row1)&&/ALSO CLEAR THIS PHONE.*ON/i.test(r.row2)&&r.row3.includes('data-da="ask"'),'2: two steps, the ALSO CLEAR THIS PHONE switch (off, then on), NO goes back');
 const has=x=>r.left.includes(x);
 ok(!r.left.some(x=>x.startsWith('lgs/L1'))&&!has('leagueCodes/11111'),'3: a league I run alone is deleted whole, with its code');
 ok(has('lgs/L2')&&has('lgs/L2/weeks/1-1')&&has('lgs/L2/slots/1')&&!has('lgs/L2/slots/0')&&!has('leagueCodes/22222'),'4: a league I run with a friend keeps everything but my slot (its code leaves my list)');
 ok(has('lgs/L3')&&has('lgs/L3/slots/3')&&!has('lgs/L3/slots/2')&&r.loc.includes('s3')&&r.wr.includes('s3'),'5: a joined league loses only my slot; the phone copy becomes a local league');
 ok(!has('leagues/AAAA-BBBB-CCCC-DDDD')&&has('leagues/EEEE-FFFF-GGGG-HHHH')&&r.dropped.includes('a'),'6: my league copy with a code goes, a stranger\'s stays');
 ok(!has('users/uidMe/playbook/book')&&!has('users/uidMe/reports/r1')&&!has('userLinks/uidMe')&&has('users/uidFriend/playbook/book'),'7: my playbook, reports and userLinks go, nobody else\'s');
 ok(!has('adminReports/ra')&&has('adminReports/rb')&&!has('gameRecs/ga')&&has('gameRecs/gb'),'8: my reports and play data sent to the admin go, others\' stay');
 ok(r.signedOut&&r.res.bad===0&&/DELETED AND YOU ARE SIGNED OUT/i.test(r.msg)&&r.rowAfter==='','9: signed out, the done line, the row is gone: '+r.msg);
 ok(r.bad===1&&r.pbStill&&/COULD NOT BE DELETED/i.test(r.msg2),'10: a refused step is counted and said: '+r.msg2);
 ok(r.notG===null,'11: without a Google sign-in nothing is deleted');
 ok(r.clrGame===null&&r.clrOther==='1','12: ALSO CLEAR THIS PHONE removes the game\'s keys only');
 ok(/13 or older to sign in/.test(r.h13)&&/SIGN IN WITH GOOGLE/.test(r.h13),'13: the 13+ line under SIGN IN WITH GOOGLE');
 ok(r.exp===90&&r.link===1,'14: ttlSet adds expires 90 days ahead (link: 1 day)');
 ok(r.tries.join()==='true,false'&&r.off&&r.tries2.join()==='false'&&r.netThrow,'15: a refusal sends it again without expires, once a session; a connection error is not retried');
 const src=fs.readFileSync(NEW,'utf8');const sites=(src.match(/ttlSet\(/g)||[]).length;
 ok(sites>=6&&/ttlSet\(d=>cgT\(s\.X\.setDoc\(ref,d\)\)/.test(src),'16: the write sites use ttlSet ('+(sites-1)+' calls: 2 reports, 2 play data, the link)');
 const pv=fs.readFileSync('/home/claude/pp/privacy.html','utf8');
 ok(/13 or older to sign in/.test(pv)&&/DELETE MY ACCOUNT/.test(pv)&&/90 days/.test(pv),'17: the privacy page: 13+, how to delete, 90 days');
 const RC=process.env.RULES||'/home/claude/rules/firestore.rules.privacy-candidate';
 if(fs.existsSync(RC)){const t=fs.readFileSync(RC,'utf8');
  ok((t.match(/allow delete/g)||[]).length>=(fs.readFileSync('/home/claude/rules/base.rules','utf8').match(/allow delete/g)||[]).length+6&&/function mySent/.test(t)&&/function expOK/.test(t)&&/'expires'\]\) && request.resource.data.keys\(\).hasAll\(\['txt'/.test(t),'18: the rules candidate: the new deletes, mySent, expOK')}
 ok(!errs.length,'19: no page errors '+errs.join(' | ').slice(0,200));
 await b.close();console.log(fails?`FAILED ${fails} of ${n}`:`PASS ${n}/${n}`);process.exit(fails?1:0)})();
