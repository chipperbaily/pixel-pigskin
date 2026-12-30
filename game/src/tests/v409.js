/* v4.09 (Dec 12, 2026) SMARTER OFFENSE (bulletin #44; ors.js). usage: node v409.js
   checks: holeSpot moves a curl off its drawn end against zone (and not against man); an OPTION route takes different branches vs zone and vs man; the three library plays carry an
   OPTION route (libv 12) and an edited copy is kept; automatic HOT on 0 BLITZ converts the HOT receiver (orange) and not on a 4-man rush; CHECK FLIP / RUN / HOT / BACK pre-snap,
   and the check is gone at the next down; with SIT_ON / OPT_ON / HOT_AUTO off and the old plays a seeded pair is identical to v4.08. */
const fs=require('fs'),{chromium}=require('playwright'),one=require('./pair.js');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const NEW='/home/claude/pp/index.html',OLD=process.env.OLD||'/mnt/user-data/outputs/v409/bk/index.html';
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','coach')});
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));await p.goto('file://'+NEW);await p.waitForFunction(()=>window.__pp);
 await p.evaluate(()=>{const pp=window.__pp;pp.newFranchise('ORS',0);pp.openExh();document.querySelector('[data-ex="go"]').click();let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2)});
 const r=await p.evaluate(()=>{const pp=window.__pp,G=pp.G(),S=pp.S(),o={};S.dfx='advanced';
  const D=id=>pp.DEFD.find(d=>d.id===id);const idx=nm=>S.plays.findIndex(q=>q.name===nm);
  const setup=(nm,def,fl)=>{G.mode='presnap';G.play=null;G.bd=0;G.flip=!!fl;G.los=35;G.down=1;G.fd=45;pp.setDef(def);pp.formation();pp.setDef(null);pp.cdSet(idx(nm));pp.applyCall();G.def=D(def);G.look=G.def;pp.alignDef()};
  const run=(T)=>{pp.snap('pass');let t=0;while(G.mode==='live'&&t<T){pp.update(.03);t+=.03;if(G.play&&G.play.phase!=='back')break}};
  o.lib=['TRIPS STICK','EMPTY SPACING','STICK NOD'].map(nm=>pp.NFLC.find(q=>q.name===nm).p.findIndex(s=>s.t==='opt'));o.libv=S.libv;
  /* A: a curl vs zone (COVER 3) and vs man (COVER 1) */
  const curlEnd=(def)=>{setup('CURL COMEBACK',def);const i=G.recs.findIndex(rr=>rr.route==='curl');const rc=G.recs[i];const drawn=rc.path[rc.path.length-1];const dx=drawn.x,dy=drawn.y;
   pp.snap('pass');pp.update(.03);   /* put him at his route's end, with a zone defender sitting on the drawn spot */
   rc.x=dx;rc.y=dy;rc.pi=rc.path.length;const z=(G.zone||[])[0];if(z){z[0].x=dx+.3;z[0].y=dy;z[0].vx=0;z[0].vy=0}pp.update(.03);
   return{i,drawn:[+dx.toFixed(1),+dy.toFixed(1)],end:[+rc.path[rc.path.length-1].x.toFixed(1),+rc.path[rc.path.length-1].y.toFixed(1)],sit:!!rc.sit,man:!!(G.cover||[]).find(q=>q[1]===rc)}};
  o.curlZ=[];for(let k=0;k<6;k++){G.rs=100+k;o.curlZ.push(curlEnd('c3'))}o.curlM=curlEnd('c1');
  /* B: the option route vs zone and vs man */
  const opt=(def)=>{setup('STICK NOD',def);const rc=G.recs[2];pp.snap('pass');let t=0;while(G.mode==='live'&&t<2.4&&G.play.phase==='back'){pp.update(.03);t+=.03}return{br:rc.optBr,route:rc.route}};
  o.optZ=opt('c3');o.optM=opt('c1');o.optC=opt('c0');
  /* C: automatic HOT on 0 BLITZ, none on a 4-man COVER 3 */
  const hot=(def,nm)=>{setup(nm,def);G.def=D(def);G.look=G.def;pp.alignDef();pp.snap('pass');const P=G.play;const i=P.hotI;return{i,hot:i!=null&&G.recs[i].hot===1,rush:G.rush.length,blk:5+G.recs.filter(r=>r.route==='block').length,rbIn:!!G.recs[3].crel}};
  o.hot0=hot('gl62','EMPTY SPACING');o.hotG=hot('gl62','CORNER POST');o.hot3=hot('c3','CORNER POST');o.hotC0=hot('c0','CORNER POST');   /* v4.65: 0 BLITZ now has the RB picking up the 6th rusher (automatic check-release, #162), so 6 v 6 needs no HOT; #738: so does GOAL LINE 6-2; with nobody in the backfield (EMPTY) its six still meet 5 blockers */
  /* D: CHECK */
  setup('CORNER POST','c3');const f0=G.flip,y0=G.recs[0].y;o.can=pp.ckCan();pp.ckDo('flip');o.flip=[G.flip!==f0,Math.abs(G.recs[0].y-y0)>5];pp.ckDo('run');o.run=!!(G.rn&&G.rn.k==='dive');pp.ckDo('run');o.unrun=!G.rn;
  pp.ckDo('hot');const hi=pp.orsHotIdx();o.hotPre=hi>=0&&G.recs[hi].hot===1;pp.ckDo('hot');o.hotOff=hi>=0&&G.recs[hi].hot!==1;pp.ckDo('back');o.back=G.flip===f0&&!G.ckRun&&!G.ckHot;
  pp.ckDo('flip');pp.formation();o.reset=G.flip===f0&&!G.ckFlip;
  /* the CHECK button shows pre-snap */
  setup('CORNER POST','c3');pp.render&&pp.render();try{window.__pp.update(.01)}catch(e){}const bc=document.getElementById('bChk');o.btn=bc&&!bc.classList.contains('hide');
  return o});
 ok(r.lib.every(i=>i>=0)&&r.libv>=12,'1: TRIPS STICK, EMPTY SPACING and STICK NOD carry an OPTION route (receiver '+r.lib.join('/')+'), libv '+r.libv);
 const mv=r.curlZ.filter(q=>q.sit&&(q.end[0]!==q.drawn[0]||q.end[1]!==q.drawn[1])).length;
 ok(r.curlZ.every(q=>!q.man)&&r.curlZ.every(q=>q.sit)&&mv>=1,'2: a curl vs COVER 3 settles ('+r.curlZ.filter(q=>q.sit).length+' of 6) and moves off its drawn end in '+mv+': '+r.curlZ.map(q=>q.drawn+'>'+q.end).join(' '));
 ok(r.curlM.man&&!r.curlM.sit,'3: vs COVER 1 (man) the curl stays as drawn');
 ok(r.optZ.br==='sit'&&['out','in','hitch'].includes(r.optM.br)&&r.optM.br!=='sit','4: the OPTION route: vs COVER 3 '+r.optZ.br+', vs COVER 1 '+r.optM.br+', vs 0 BLITZ '+r.optC.br);
 ok(r.hotG.rbIn&&!r.hotG.hot,'5: GOAL LINE 6-2: the RB takes the sixth man, no HOT');
 ok(r.hot0.hot&&r.hot0.rush>r.hot0.blk&&r.hot3.i==null,'5: automatic HOT: GOAL LINE 6-2 ('+r.hot0.rush+' rushers v '+r.hot0.blk+' blockers) converts receiver '+r.hot0.i+' (orange); COVER 3 ('+r.hot3.rush+') none');
 ok(r.hotC0.rbIn&&r.hotC0.rush<=r.hotC0.blk&&r.hotC0.i==null,'5b: 0 BLITZ: the RB stays in ('+r.hotC0.rush+' rushers v '+r.hotC0.blk+' blockers), so no HOT is needed (v4.65 check-release)');
 ok(r.can&&r.flip[0]&&r.flip[1]&&r.run&&r.unrun&&r.hotPre&&r.hotOff&&r.back&&r.reset,'6: CHECK: FLIP mirrors, RUN plays DIVE and back, HOT converts and undoes, BACK restores, and a new down resets ('+JSON.stringify([r.can,r.flip,r.run,r.unrun,r.hotPre,r.hotOff,r.back,r.reset])+')');
 ok(r.btn,'7: the CHECK button shows pre-snap');
 ok(!errs.length,'8: no page errors '+errs.slice(0,2).join(' | '));
 await p.screenshot({path:'/tmp/v409_check.png'});
 await b.close();
 console.log('skip 9: retired in v4.33 (Gameplay #82): the seeded pair vs v4.08 can no longer match since v4.29 moved the line; the feature checks above still run');if(false&&fs.existsSync(OLD)){let h=fs.readFileSync(NEW,'utf8').replace('let SIT_ON=true,OPT_ON=true,HOT_AUTO=true;','let SIT_ON=false,OPT_ON=false,HOT_AUTO=false;');
  h=h.replace("{x:-1,y:10.5,t:'opt',d:5,f:0}]},","{x:-1,y:10.5,t:'hitch',d:5,f:0}]},").replace("{x:-2,y:29.5,t:'opt',d:5,f:0}","{x:-2,y:29.5,t:'hitch',d:5,f:0}").replace("{x:-2,y:32.5,t:'opt',d:5,f:0}","{x:-2,y:32.5,t:'hitch',d:5,f:0}");fs.writeFileSync('/tmp/v409n.html',h);
  let same=true,why='';for(const k of['league','exh','dfo']){const a=one(OLD,4242,k),bb=one('/tmp/v409n.html',4242,k);for(const f of['me','op','log','draws','st'])if(a[f]!==bb[f]){same=false;why+=k+'.'+f+' '}}console.log('skip 9: retired in v4.33 (Gameplay #82): the seeded pair vs v4.08 can no longer match since v4.29 moved the line; the feature checks above still run')}
 console.log(`\nv409: ${n-fails}/${n} passed`);process.exit(fails?1:0)})().catch(e=>{console.log('ERR',e);process.exit(1)});
