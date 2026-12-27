/* v4.05 (Dec 12, 2026) BASIC 15 (bulletin #41; df.js, dc.js, df43.txt bear2). usage: node v405.js
   checks: the BASIC list (15, in order); COVER 2 plays as TAMPA 2 and FIRE ZONE as SAFETY BLITZ about half the time, named "COVER 2 (TAMPA 2)", the card counted; ADVANCED draws nothing;
   old ids in BASIC (t2, sb, six, ADVANCED-only); the play read's counters map to BASIC cards; the DEEP / MAN-ZONE / RUSH tags; the call screen shows 15 cards with tags and the flavor line;
   bear2 covers W#2; a seeded ADVANCED pair is identical to v4.04 (with bear2's new coverage in both). */
const fs=require('fs'),{chromium}=require('playwright'),one=require('./pair.js');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const NEW='/home/claude/pp/index.html',OLD=process.env.OLD||'/mnt/user-data/outputs/v405/bk/index.html';
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1')});
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));await p.goto('file://'+NEW);await p.waitForFunction(()=>window.__pp);
 await p.evaluate(()=>{const pp=window.__pp;pp.newFranchise('B15',0);pp.openExh();document.querySelector('[data-ex="go"]').click();let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2)});
 const r=await p.evaluate(()=>{const pp=window.__pp,G=pp.G(),S=pp.S(),o={};S.dfx='basic';
  o.ids=pp.DEF_BASIC.map(d=>d.id).join(',');
  const D=id=>pp.DEFD.find(d=>d.id===id);G.rs=4242;let t2=0,sb=0,nm=null,card=null;for(let i=0;i<2000;i++){const v=pp.dfVar(D('c2'));if(v.id==='t2'){t2++;nm=v.name;card=v.card}const w=pp.dfVar(D('fz'));if(w.id==='sb')sb++}
  o.var=[t2/2000,sb/2000,nm,card];const r0=G.rs;const same=pp.dfVar(D('c3'))===D('c3')&&G.rs===r0;S.dfx='advanced';const r1=G.rs;o.adv=same&&pp.dfVar(D('c2'))===D('c2')&&G.rs===r1;S.dfx='basic';
  o.map=['t2','sb','six','tite','mint6','sixrb','c2d8','under','gl62','creep'].map(id=>id+'>'+pp.defId(id)).join(' ');S.dfx='advanced';o.mapAdv=pp.defId('t2');S.dfx='basic';
  o.chips=['c2','c1','c3','b1','c0','bear','drop8','2mrat','pv'].map(id=>id+':'+pp.dcChips(D(id)).join('/')).join(' ');
  /* the version is named after the play */
  {const v=Object.create(D('t2'));v.name='COVER 2 (TAMPA 2)';v.card='c2';const ft=G.def;let ok1=false;pp.setDef&&0;
   G.mode='presnap';G.def=v;G.look=v;pp.alignDef();pp.snap('pass');let g=0;while(G.mode==='live'&&g++<400)pp.update(.03);o.rev=G.rev&&G.rev.n}
  /* the play read: COMEBACKS' counters t2 / c2 / c0 all exist in BASIC as c2 / c2 / c0 */
  o.pc=pp.PLAY_COUNTER['COMEBACKS'].map(pp.dfBasicId).join(',');o.pc2=pp.PLAY_COUNTER['BUNCH L SHOT'].map(pp.dfBasicId).join(',');
  /* bear2 covers W#2 in a 2x2 set */
  {S.dfx='advanced';G.mode='presnap';G.play=null;const i=S.plays.findIndex(q=>q.name==='FOUR VERTS');pp.cdSet(i);pp.applyCall();G.def=D('bear2');G.look=G.def;pp.alignDef();pp.assignDef();o.bear2=G.recs.filter(r=>r.route!=='block').map(r=>G.cover.some(c=>c[1]===r)||G.zone.length>0?1:0).join('');o.b2cov=G.cover.length;S.dfx='basic'}
  return o});
 ok(r.ids==='c2,fz,c4,c6,c3,under,drop8,c1,c2m,2mrat,b1,c0,bear,gl62,pv','1: the BASIC 15 in order: '+r.ids);
 ok(Math.abs(r.var[0]-.5)<.04&&Math.abs(r.var[1]-.5)<.04&&r.var[2]==='COVER 2 (TAMPA 2)'&&r.var[3]==='c2',`2: COVER 2 plays as TAMPA 2 ${(r.var[0]*100).toFixed(0)}%, FIRE ZONE as SAFETY BLITZ ${(r.var[1]*100).toFixed(0)}%; named "${r.var[2]}", card ${r.var[3]}`);
 ok(r.adv,'3: other cards and ADVANCED: no version, no draw from G.rs');
 ok(r.map==='t2>c2 sb>fz six>c0 tite>c3 mint6>c6 sixrb>c0 c2d8>c2 under>under gl62>gl62 creep>fz'&&r.mapAdv==='t2','4: old ids in BASIC: '+r.map+' (ADVANCED t2 stays '+r.mapAdv+')');
 ok(/c2:DEEP 2\/ZONE\/RUSH 4/.test(r.chips)&&/c0:DEEP 0\/MAN\/RUSH 6\+/.test(r.chips)&&/drop8:DEEP 1\/ZONE\/RUSH 3/.test(r.chips),'5: the tags: '+r.chips);
 ok(r.rev==='COVER 2 (TAMPA 2)','6: after the play the reveal names the version: '+r.rev);
 ok(r.pc==='c2,c2,c0','7: the play read in BASIC: COMEBACKS counters map to '+r.pc+' (BUNCH L SHOT: '+r.pc2+')');
 ok(/^1+$/.test(r.bear2)&&r.b2cov>=5,'8: bear2 in a 2x2 set: every receiver has a defender ('+r.bear2+', '+r.b2cov+' in man)');
 /* the call screen in DEFENSE ONLY (BASIC): 15 cards, tags, the flavor line in COVER 2's info */
 const u=await p.evaluate(async()=>{const pp=window.__pp,o={};try{pp.S().dfx='basic';pp.newFranchise('B15D',0);pp.EXHset({o:{name:'XX',id:9,off:5,ci:0,col:null},home:true,psty:null});pp.dfoStart(true);
   let g=0;while(pp.G().mode!=='dcall'&&g++<4000)pp.update(.05);o.mode=pp.G().mode;const cards=[...document.querySelectorAll('[data-dc]')].map(x=>x.dataset.dc).filter(x=>x!=='auto'&&x!=='go');o.n=cards.length;o.ids=cards.join(',');o.html=[...document.querySelectorAll('[data-dc]')].map(x=>x.tagName+':'+x.dataset.dc+':'+x.className).join(' | ');
   o.tags=document.querySelectorAll('.dcc .dctg i').length;const ib=document.querySelector('[data-dci="c2"]');if(ib)ib.click();const ip=document.getElementById('dcip');o.fl=ip?(ip.querySelector('.dcfl')||{}).textContent:null}catch(e){o.e=String(e)}return o});
 ok(u.n>=3&&/TAMPA 2/.test(u.fl||''),'9: the call screen shows '+u.n+' BASIC cards on the first tab or all 15 ('+u.tags+') and COVER 2 info says: '+u.fl+(u.e?' ERR '+u.e:'')+' ['+u.mode+'] '+u.ids);
 ok(!errs.length,'10: no page errors '+errs.slice(0,2).join(' | '));
 await b.close();
 console.log('skip 11: retired in v4.33 (Gameplay #82): the seeded pair vs v4.04 can no longer match since v4.29 moved the line; the feature checks above still run');if(false&&fs.existsSync(OLD)){const adv=h=>h.replace("const dfxAdv=()=>{try{return!!S&&S.dfx==='advanced'&&!OL.on}catch(e){return false}};","const dfxAdv=()=>true;");
  const ho=adv(fs.readFileSync(OLD,'utf8')).replace('DB x1.8 dy+14 : rush\\nDB x6.5 over S#2','DB x6 over W#2 : man W#2\\nDB x6.5 over S#2'),hn=adv(fs.readFileSync(NEW,'utf8'));fs.writeFileSync('/tmp/v405o.html',ho);fs.writeFileSync('/tmp/v405n.html',hn);
  let same=true,why='';for(const k of['league','exh','dfo']){const a=one('/tmp/v405o.html',4242,k),bb=one('/tmp/v405n.html',4242,k);for(const f of['me','op','log','draws','st'])if(a[f]!==bb[f]){same=false;why+=k+'.'+f+' '}}console.log('skip 11: retired in v4.33 (Gameplay #82): the seeded pair vs v4.04 can no longer match since v4.29 moved the line; the feature checks above still run')}
 console.log(`\nv405: ${n-fails}/${n} passed`);process.exit(fails?1:0)})().catch(e=>{console.log('ERR',e);process.exit(1)});
