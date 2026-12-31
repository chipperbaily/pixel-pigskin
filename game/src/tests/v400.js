/* v4.00 (Dec 12, 2026) PLAY-LEVEL COUNTERS (bulletin #34, tn.js / df.js / cn.js) and UNDERCUT PICKS (bulletin #36, p2.js). usage: node v400.js
   checks: the tables; the play read (35%+ of 4+ calls); a COMEBACKS caller sees t2/c2/c0 near the cap; a mixed caller's picks are unchanged; levels 1-2 unchanged;
   the coach note names the play, the defense and plays that beat it; the AI check knows a play key; intBehind; a seeded pair with both off is identical to v3.99. */
const fs=require('fs'),{chromium}=require('playwright'),one=require('./pair.js');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const NEW='/home/claude/pp/index.html',OLD=process.env.OLD||'/mnt/user-data/outputs/v400/bk/index.html';
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1')});
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));await p.goto('file://'+NEW);await p.waitForFunction(()=>window.__pp);
 await p.evaluate(()=>{const pp=window.__pp;pp.newFranchise('AUTOC',0);pp.openExh();document.querySelector('[data-ex="go"]').click();let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2)});
 const r=await p.evaluate(()=>{const pp=window.__pp,G=pp.G(),S=pp.S(),o={};
  const seed=k=>{let s=k;Math.random=()=>{s=(s*16807)%2147483647;return s/2147483647};G.rs=k};
  const ids=new Set(pp.DEFD.map(d=>d.id)),names=new Set(pp.NFLC.map(q=>q.name));
  o.tab=pp.PLAY_COUNTER===undefined&&Object.keys(pp.PLAY_HURTS).every(k=>names.has(k)&&pp.PLAY_HURTS[k].length===2&&pp.PLAY_HURTS[k].every(d=>ids.has(d)));o.nt=Object.keys(pp.PLAY_HURTS).length;
  const bk=(list)=>{const B={};for(const nm of list){pp.tnLog(B,['1'],['SHORT']);pp.tnLogP(B,['1'],nm)}return B};
  o.r1=pp.tnReadPlay(bk(['COMEBACKS','COMEBACKS','MESH','COMEBACKS','LEVELS','COMEBACKS']),['1']);
  o.r2=pp.tnReadPlay(bk(['COMEBACKS','MESH','LEVELS','SAIL','SMASH','DAGGER']),['1']);
  o.r3=pp.tnReadPlay(bk(['COMEBACKS','COMEBACKS','COMEBACKS']),['1']);
  o.r4=pp.tnReadPlay(bk(['MY OWN PLAY','MY OWN PLAY','MY OWN PLAY','MY OWN PLAY']),['1']);
  const sit=()=>{G.down=1;G.los=40;G.fd=50;G.clock=900;G.ot=false};
  const mix=(N)=>{const m={},pr=[];for(let i=0;i<N;i++){G.mode='presnap';sit();const d=pp.pickDef();m[d.id]=(m[d.id]||0)+1;pr.push(d.id+(G.tnPP?'*':''))}return{m,pr}};
  const cbk=d=>['c1','c2m','c1rat','rat1','lurk','banjo'].reduce((a,k)=>a+(d.m[k]||0),0);
  S.diff=6;S.dfx='advanced';G.dsty='bal';G.me=G.op=0;   /* one style: the opponent of this game is drawn at random */
  G.tnO={};seed(3);o.base=mix(400);
  G.tnO=bk(Array(8).fill('COMEBACKS'));seed(3);o.cb=mix(400);
  /* a mixed caller: the same type book, with and without play names, gives the same picks */
  const ty=['SHORT','LONG','MIDDLE','SHORT','RUN','SHORT','LONG','SCREEN'],nm=['MESH','FOUR VERTS','DAGGER','SMASH',null,'LEVELS','SAIL','BUBBLE SCREEN'];
  const tb=(withN)=>{const B={};ty.forEach((t,i)=>{pp.tnLog(B,['1'],[t]);if(withN&&nm[i])pp.tnLogP(B,['1'],nm[i])});return B};
  G.tnO=tb(false);seed(5);o.mx0=mix(300).pr.join();G.tnO=tb(true);seed(5);o.mx1=mix(300).pr.join();
  S.diff=1;G.tnO={};seed(7);o.l1a=mix(200).pr.join();G.tnO=bk(Array(8).fill('COMEBACKS'));seed(7);o.l1b=mix(200).pr.join();
  S.diff=10;G.tnO=bk(Array(10).fill('COMEBACKS'));seed(9);o.top=mix(400);
  /* the coach note */
  const snap=(pn,d,y,pr)=>({s:'o',t:'SHORT',f:'ZONE',d,pn,pr:pr?1:0,y,sits:['1'],sc:['Z',2,0,0],los:30,k:''});
  const L=[];for(let i=0;i<8;i++)L.push(snap('COMEBACKS',i<6?'t2':'c3',1,i<6));for(let i=0;i<20;i++)L.push(snap('MESH','c3',6));
  const keep=S.plays;S.plays=[{name:'COMEBACKS'},{name:'MESH'},{name:'2TE POSTS'},{name:'FLOOD'},{name:'SPLIT SEAMS'}];
  o.cn=pp.coachNote({cnL:L},false);o.beats=pp.cnBeats('t2','COMEBACKS');S.plays=keep;
  o.few=pp.cnPlayRead(L.map((e,i)=>Object.assign({},e,{pr:i<2?1:0})));
  o.ai1=pp.cnCheck('They keyed on your COMEBACKS with Tampa 2, so throw 2TE POSTS instead.',o.cn);o.ai2=pp.cnCheck('They had a good day defending your throws today, keep going.',o.cn);
  o.ib=[pp.intBehind({x:40.5},{x:40}),pp.intBehind({x:40.2},{x:40}),pp.intBehind({x:38},{x:40})];pp.setIBF(1);o.ib1=pp.intBehind({x:45},{x:40});pp.setIBF(.35);
  return o});
 ok(r.tab&&r.nt===62,'0: no list of answers (#893); PLAY_HURTS, the coach\'s note only: '+r.nt+' shipped plays, 2 defenses each, every defense real');
 ok(r.r1&&r.r1.play==='COMEBACKS'&&!r.r2&&!r.r3&&!r.r4,'1: the play read: 4 of 6 COMEBACKS reads; a spread caller, 3 calls, or the player\'s own play do not');
 const cb=d=>['c1','c2m','c1rat','rat1','lurk','banjo'].reduce((a,k)=>a+(d.m[k]||0),0)/400,fired=d=>d.pr.filter(x=>x.endsWith('*')).length/400;
 ok(cb(r.cb)>=cb(r.base)+.1&&cb(r.cb)<=.6&&fired(r.cb)>.15,`2: a COMEBACKS caller at level 6 sees man without a blitz (#874: by the play's kind, no list) ${Math.round(cb(r.cb)*100)}% (base ${Math.round(cb(r.base)*100)}%, the read fired ${Math.round(fired(r.cb)*100)}%)`);
 ok(cb(r.top)<=.65&&cb(r.top)>=cb(r.base)+.1,`3: at level 10 near the cap: ${Math.round(cb(r.top)*100)}%`);
 ok(r.mx0===r.mx1,'4: a mixed caller (no play at 35%) gets the very same picks as before');
 ok(r.l1a===r.l1b,'5: levels 1-2 do not read plays');
 ok(r.cn&&r.cn.f[0].k==='read'&&/They sat on your COMEBACKS with TAMPA 2\. 2TE POSTS or FLOOD beat TAMPA 2\./.test(r.cn.f[0].text)&&r.cn.f[0].try==='2TE POSTS OR FLOOD BEAT TAMPA 2','6: the coach note: '+(r.cn&&r.cn.f[0].text)+' / TRY: '+(r.cn&&r.cn.f[0].try));
 ok(r.few===null,'7: under 3 fired reads gives no play finding');
 ok(r.ai1&&!r.ai2,'8: the AI wording must name the play');
 ok(r.ib[0]===.35&&r.ib[1]===1&&r.ib[2]===1&&r.ib1===1,'9: intBehind: from behind (0.5 yd deeper) 0.35, 0.2 yd or in front 1, INT_BEHIND_F=1 gives 1');
 ok(!errs.length,'10: no page errors '+errs.slice(0,2).join(' | '));
 await b.close();
 /* 11: both changes off (INT_BEHIND_F=1, no play read) = v3.99, a seeded pair */
 if(fs.existsSync(OLD)&&(process.env.OLD||process.env.PAIRS)){   /* v4.05 changed BASIC on purpose: this pair holds only for its own build; give OLD= (or PAIRS=1) to pair two builds */const h=fs.readFileSync(NEW,'utf8').replace('let INT_BEHIND_X=.3,INT_BEHIND_F=.35;','let INT_BEHIND_X=.3,INT_BEHIND_F=1;').replace('const TN_P={share:.35','const TN_P={share:9').replace('let CHEAT_K=1;','let CHEAT_K=0;');const T='/tmp/v400off.html';fs.writeFileSync(T,h);
  let same=true,why='';for(const k of['league','exh','dfo']){const a=one(OLD,4242,k),bb=one(T,4242,k);for(const f of['me','op','log','draws','st'])if(a[f]!==bb[f]){same=false;why+=k+'.'+f+' '}}ok(same,'11: with both off, a seeded game pair vs v3.99 (league, exhibition, DEFENSE ONLY) is identical '+why)}
 console.log(`\nv400: ${n-fails}/${n} passed`);process.exit(fails?1:0)})().catch(e=>{console.log('ERR',e);process.exit(1)});
