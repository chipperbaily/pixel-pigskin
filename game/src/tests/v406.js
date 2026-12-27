/* v4.06 (Dec 12, 2026) BASIC variants (bulletin #41, the 2:00 PM additions; df.js DEF_VAR / DEF_VONLY, dc.js DC_ALSO, p3.js reveal). usage: node v406.js
   checks: each card's variants near their weights over a seeded run; names like "COVER 1 (NOSE RAT)"; the rats are no card in BASIC or ADVANCED but play as COVER 1 variants;
   old ids (rats, lurk, okie1, c6hash, mint6, b1drop, c0mug, gap8, bear2) read as their cards in BASIC; BEAR never plays bear2; the cheats run on a variant;
   also-called names on the cards and the reveal; a forced-ADVANCED seeded pair is identical to v4.05. */
const fs=require('fs'),{chromium}=require('playwright'),one=require('./pair.js');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const NEW='/home/claude/pp/index.html',OLD=process.env.OLD||'/mnt/user-data/outputs/v406/bk/index.html';
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1')});
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));await p.goto('file://'+NEW);await p.waitForFunction(()=>window.__pp);
 await p.evaluate(()=>{const pp=window.__pp;pp.newFranchise('B15V',0);pp.openExh();document.querySelector('[data-ex="go"]').click();let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2)});
 const r=await p.evaluate(()=>{const pp=window.__pp,G=pp.G(),S=pp.S(),o={};S.dfx='basic';const D=id=>pp.DEFD.find(d=>d.id===id);G.rs=777;
  o.w={};for(const k of Object.keys(pp.DEF_VAR)){const cnt={};const N=4000;for(let i=0;i<N;i++){const v=pp.dfVar(D(k));cnt[v.id]=(cnt[v.id]||0)+1}const L=pp.DEF_VAR[k],t=L.reduce((a,e)=>a+e[1],0);o.w[k]=L.map(e=>[e[0],+((cnt[e[0]]||0)/N).toFixed(3),e[1]/t])}
  const nm={};for(let i=0;i<400;i++){const v=pp.dfVar(D('c1'));nm[v.name]=1}o.names=Object.keys(nm).sort().join(' | ');
  o.rats=pp.DEF_VONLY.map(d=>d.id).join(',');o.ratCard=pp.DEF_BASIC.some(d=>/rat1|c1rat/.test(d.id))||pp.DEFD.some(d=>/^(rat1|c1rat)$/.test(d.id));
  o.map=['c1rat','rat1','lurk','okie1','c6hash','mint6','b1drop','c0mug','gap8','bear2','t2','six'].map(id=>id+'>'+pp.defId(id)).join(' ');
  let b2=0;for(let i=0;i<500;i++)if(pp.dfVar(D('bear')).id!=='bear')b2++;o.bear2=b2;
  /* a cheat on a variant: force COVER 1 until it plays NOSE RAT, then roll a cheat (L1) */
  S.diff=1;let got=null;for(let i=0;i<400&&!got;i++){const v=pp.dfVar(D('c1'));if(v.id==='rat1'){G.def=v;G.look=v;G.down=1;G.los=40;G.fd=50;G.clock=900;for(let k=0;k<200;k++){pp.chPick();pp.alignDef();if(G.chD){got=G.chk;break}}}}o.cheat=got;
  /* a variant aligns and plays a snap */
  {let v=null;for(let i=0;i<400&&!v;i++){const w=pp.dfVar(D('c1'));if(w.id==='c1rat')v=w}G.mode='presnap';G.play=null;G.def=v;G.look=v;pp.alignDef();pp.snap('pass');let g=0;while(G.mode==='live'&&g++<400)pp.update(.03);o.rev=G.rev&&G.rev.n;o.end=G.mode}
  /* the reveal: a card with no variant uses a coach name about a third of the time */
  {let al=0,N=0;for(let los=20;los<80;los+=1){G.def=D('c4');G.look=G.def;G.los=los;G.down=1;G.clock=600;G.mode='presnap';G.play=null;pp.alignDef();pp.snap('run');let g=0;while(G.mode==='live'&&g++<400)pp.update(.03);N++;if(/QUARTERS/.test((G.rev&&G.rev.n)||''))al++}o.alias=[al,N]}
  return o});
 const wok=Object.values(r.w).every(L=>L.every(([id,got,want])=>Math.abs(got-want)<.04));
 ok(wok,'1: the variants come out near their weights: '+Object.entries(r.w).map(([k,L])=>k+' '+L.map(e=>e[0]+' '+e[1]).join('/')).join('; '));
 ok(/COVER 1 MAN \(NOSE RAT\)/.test(r.names)&&/COVER 1 MAN \(COVER 1 RAT\)/.test(r.names)&&/ROBBER/.test(r.names)&&/OKIE/.test(r.names),'2: COVER 1 names its variant: '+r.names);
 ok(r.rats==='c1rat,rat1'&&!r.ratCard,'3: the two rats are variants only ('+r.rats+'), no card in BASIC or ADVANCED');
 ok(r.map==='c1rat>c1 rat1>c1 lurk>c1 okie1>c1 c6hash>c6 mint6>c6 b1drop>b1 c0mug>c0 gap8>gl62 bear2>bear t2>c2 six>c0','4: old ids in BASIC: '+r.map);
 ok(r.bear2===0,'5: BEAR never plays bear2 (no unbalanced lines): '+r.bear2);
 ok(!!r.cheat,'6: the cheats run on a variant (NOSE RAT got '+r.cheat+')');
 ok(r.rev==='COVER 1 MAN (COVER 1 RAT)'&&r.end!=='live','7: a variant snap plays and the reveal names it: '+r.rev);
 ok(r.alias[0]>=r.alias[1]*.2&&r.alias[0]<=r.alias[1]*.5,'8: COVER 4 is called QUARTERS in the reveal about a third of the time: '+r.alias.join(' of '));
 const u=await p.evaluate(()=>{const pp=window.__pp,o={};try{pp.S().dfx='basic';pp.newFranchise('B15W',0);pp.EXHset({o:{name:'XX',id:9,off:5,ci:0,col:null},home:true,psty:null});pp.dfoStart(true);
   let g=0;while(pp.G().mode!=='dcall'&&g++<4000)pp.update(.05);o.ak=[...document.querySelectorAll('.dcc .dcak')].map(x=>x.textContent);if(!document.querySelector('[data-dci="c1"]'))document.querySelector('[data-dct="1"]').click();const ib=document.querySelector('[data-dci="c1"]');o.shot=1;if(ib)ib.click();const ip=document.getElementById('dcip');o.fl=ip?(ip.querySelector('.dcfl')||{}).textContent:null;o.ia=ip?(ip.querySelector('.dcak')||{}).textContent:null}catch(e){o.e=String(e)}return o});
 ok(/RAT, NOSE RAT, a ROBBER, OKIE/.test(u.fl||'')&&/MAN FREE/.test(u.ia||''),'9: the cards show the coach names ('+u.ak.length+': '+u.ak.join(' / ')+'); COVER 1 info: '+u.fl+' / '+u.ia+(u.e?' ERR '+u.e:''));
 ok(!errs.length,'10: no page errors '+errs.slice(0,2).join(' | '));
 await p.screenshot({path:'/tmp/v406_dc.png'});await b.close();
 console.log('skip 11: retired in v4.33 (Gameplay #82): the seeded pair vs v4.05 can no longer match since v4.29 moved the line; the feature checks above still run');if(false&&fs.existsSync(OLD)){const adv=h=>h.replace("const dfxAdv=()=>{try{return!!S&&S.dfx==='advanced'&&!OL.on}catch(e){return false}};","const dfxAdv=()=>true;");
  fs.writeFileSync('/tmp/v406o.html',adv(fs.readFileSync(OLD,'utf8')));fs.writeFileSync('/tmp/v406n.html',adv(fs.readFileSync(NEW,'utf8')));
  let same=true,why='';for(const k of['league','exh','dfo']){const a=one('/tmp/v406o.html',4242,k),bb=one('/tmp/v406n.html',4242,k);for(const f of['me','op','log','draws','st'])if(a[f]!==bb[f]){same=false;why+=k+'.'+f+' '}}console.log('skip 11: retired in v4.33 (Gameplay #82): the seeded pair vs v4.05 can no longer match since v4.29 moved the line; the feature checks above still run')}
 console.log(`\nv406: ${n-fails}/${n} passed`);process.exit(fails?1:0)})().catch(e=>{console.log('ERR',e);process.exit(1)});
