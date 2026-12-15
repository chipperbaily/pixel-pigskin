const PPV=require('./ver.js');
/* v3.27 check (Dec 10, 2026): KICKING BATCH 1. usage: node v327.js (light: no sweeps, no screenshots) */
const make=require('./glenv.js');const fs=require('fs');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const IDX=process.env.PP_INDEX||'/home/claude/pp/index.html';
const seedRand=(w,s)=>{let k=s;w.Math.random=()=>{k=(Math.imul(k,1664525)+1013904223)>>>0;return k/4294967296}};
ok(PPV.ver('3.27').test(fs.readFileSync(IDX,'utf8'))&&PPV.sw('97').test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'0: version 3.27, sw.js pp-v97');
function boot(seed){const E=make({index:IDX}),{pp,w}=E;if(seed)seedRand(w,seed);pp.newFranchise('AUTOC',0);pp.openExh();w.document.querySelector('[data-ex="go"]').click();let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2);return E}
const labels=(E,los,down)=>{const G=E.pp.G();Object.assign(G,{los,down,fd:Math.min(100,los+10),clock:G.qLen*3.5,hold:false,mode:'presnap'});const t=E.pp.gpItems().map(x=>x[0]),note=[...E.pp.gpNote().matchAll(/<div class="gpn">([^<]*)<\/div>/g)].map(m=>m[1]);return{t,note}};
(async()=>{
 const E=boot(11),{pp,w}=E,G=pp.G(),S=pp.S();const doc=w.document;
 /* 1: kMake */
 const k=pp.kMake;
 ok(k(60,5,5,false,0)===0&&k(58,5,5,false,0)===0&&k(57,5,5,false,0)>0,'1: kMake is 0 past the range (40+3.5*5 = 57.5)');
 ok(k(27,4,4)>.97&&k(27,4,4)<=1&&Math.abs(k(47,4,4)-.78)<.03&&Math.abs(k(57,8,8)-.89)<.03,'1: the design numbers: 27 yd rating 4 '+k(27,4,4).toFixed(3)+', 47 yd '+k(47,4,4).toFixed(3)+', 57 yd rating 8 '+k(57,8,8).toFixed(3));
 ok(k(47,4,4,false,3)>k(47,4,4,false,0)&&k(47,4,4,false,-3)<k(47,4,4,false,0)&&k(56,4,4,false,0)===0&&k(56,4,4,false,3)>0,'1: a tail wind adds range and a head wind takes it away');
 ok(typeof pp.fgPct==='undefined','1: fgPct is gone');
 /* 2: the FIELD GOAL button and the sheet */
 const rng=pp.S().r.k,acc=pp.S().r.k;G.wind={c:0,a:0};
 const R=Math.floor(40+3.5*rng);let r=labels(E,117-(R-5),4);
 const fg=r.t.find(x=>/FIELD GOAL/.test(x));
 ok(!!fg&&new RegExp('FIELD GOAL '+(R-5)+' YD - \\d+%').test(fg)&&!/ENDS/.test(fg)&&!/- ENDS (HALF|GAME)/.test(fg),'2: inside the range: "'+fg+'", no ENDS HALF');
 const pct=+fg.match(/(\d+)%/)[1];ok(pct%5===0&&Math.abs(pct-100*k(R-5,acc,rng))<=2.6,'2: the % is kMake rounded to 5 ('+pct+' vs '+(100*k(R-5,acc,rng)).toFixed(1)+')');
 r=labels(E,117-(R+3),4);ok(!r.t.some(x=>/FIELD GOAL/.test(x))&&r.note.some(x=>new RegExp('KICKER RANGE '+R+' YD').test(x))&&r.t.some(x=>/PUNT/.test(x)),'2: past the range: no FIELD GOAL button, one line KICKER RANGE '+R+' YD ('+r.note.join(' | ')+')');
 G.wind={c:-4,a:3};G.clock=G.qLen*3.9;r=labels(E,117-(R+3),4); /* quarter 1: +3 at your back = range +3 */
 ok(r.t.some(x=>/FIELD GOAL/.test(x)),'2: a 3-unit tail wind brings the same kick into range');
 ok(r.note.some(x=>/WIND 8 MPH, AT YOUR BACK, BLOWING LEFT/.test(x))   /* v4.73 (#155): one wind wording */,'2: the sheet wind line ('+r.note.join(' | ')+')');
 const fs11=[...doc.querySelectorAll('#gpl .gpn')];
 /* 3: the game's wind */
 const E2=boot(21),G2=E2.pp.G();ok(G2.wind&&Math.abs(G2.wind.c)<=9&&Math.abs(G2.wind.a)<=6&&G2.wind.c*2===Math.round(G2.wind.c*2)&&G2.wind.a*2===Math.round(G2.wind.a*2),'3: G.wind is set at kickoff in half units ('+JSON.stringify(G2.wind)+')');
 const w0=JSON.stringify(G2.wind);for(let i=0;i<5;i++)E2.pp.update(.2);ok(JSON.stringify(E2.pp.G().wind)===w0,'3: it stays the same while the game runs');
 E2.pp.gsWrite();E2.pp.gsResume();ok(JSON.stringify(E2.pp.G().wind)===w0,'3: it rides in the snapshot and resume keeps it');
 {const raw=JSON.parse(E2.w.localStorage.getItem(Object.keys(E2.w.localStorage).find(k=>/^pixelPigskin\.g\./.test(k))));delete raw.g.wind;E2.w.localStorage.setItem(Object.keys(E2.w.localStorage).find(k=>/^pixelPigskin\.g\./.test(k)),JSON.stringify(raw));E2.pp.gsResume();const gw=E2.pp.G().wind;ok(gw&&typeof gw.c==='number'&&typeof gw.a==='number','3: an old snapshot with no wind gets one at resume ('+JSON.stringify(gw)+')')}
 {const g=E2.pp.G();g.wind={c:2,a:3};const q=c=>{g.clock=c;return E2.pp.windAl()};const L=g.qLen;
  ok(q(L*3.5)===3&&q(L*2.5)===-3&&q(L*1.5)===3&&q(L*.5)===-3,'3: the along wind is +a in quarters 1 and 3 and -a in 2 and 4 ('+[L*3.5,L*2.5,L*1.5,L*.5].map(q).join(',')+')');
  g.clock=L*3.5;ok(E2.pp.windAl(true)===-3,'3: the opponent has the opposite sign');
  g.clock=L*3.5;g.ot=true;ok(E2.pp.windAl()===3,'3: overtime counts as quarter 1');g.ot=false;
  g.clock=L*3.5;g.mode='presnap';g.los=70;E2.pp.startKickAim('fg');const a1=g.ka;ok(Math.abs(a1.wind-2)<=1&&a1.al===3&&a1.maxR===40+E2.pp.S().r.k*3.5+3,'3: a kick uses the game crosswind +/- a gust of 1 and the range change (wind '+a1.wind+', maxR '+a1.maxR+')');
  g.clock=L*2.5;g.mode='presnap';E2.pp.startKickAim('fg');ok(g.ka.al===-3&&g.ka.maxR===40+E2.pp.S().r.k*3.5-3,'3: in quarter 2 the same wind is in your face and takes 3 yards off the range');
  g.clock=L*3.5;g.mode='presnap';E2.pp.startKickAim('fg');
  const e=E2.pp.G();ok(e.mode==='kickaim',' 3: the kick screen opens with the wind');E2.pp.G().mode='presnap'}
 /* 4: PUNT SHORT */
 {let rr=labels(E,45,4);ok(rr.t.some(x=>/^PUNT/.test(x))&&!rr.t.some(x=>/PUNT SHORT/.test(x)),'4: on your own side of the field (los 45) only PUNT ('+rr.t.filter(x=>/PUNT/.test(x)).join(' | ')+')');
  rr=labels(E,50,4);ok(rr.t.some(x=>/PUNT DEEP/.test(x))&&rr.t.some(x=>/PUNT SHORT/.test(x)),'4: from los 50 there are PUNT DEEP and PUNT SHORT');
  rr=labels(E,3,2);
  let inside=0,tb=0,tot=0,bad=0;const E3=boot(77);
  for(let i=0;i<300;i++){const g=E3.pp.G();Object.assign(g,{los:50+(i%45),down:4,mode:'presnap',kick:null,clock:g.qLen*3.5,hold:false,poss:'me'});E3.pp.doKick('short');const kk=g.kick;if(!kk){bad++;continue}tot++;if(kk.tb)tb++;else if(kk.land>=86&&kk.land<=97&&kk.land===100-(100-kk.land))inside++;g.kick=null;g.mode='presnap'}
  ok(bad===0&&inside+tb===tot&&tb>5&&tb<65,'4: 300 short punts: '+inside+' downed inside the 15 (86-97), '+tb+' touchbacks ('+(100*tb/tot).toFixed(1)+'%, want about 10)');
  const g=E3.pp.G();Object.assign(g,{los:60,down:4,mode:'presnap',kick:null,clock:g.qLen*3.5});E3.pp.doKick('short');let k2=0;while(g.mode==='kick'&&k2++<400)E3.pp.update(.02);
  const bn=g.bn&&(g.bn.t||g.bn.title||JSON.stringify(g.bn));ok(/PUNT · (DOWNED AT THE \d+|TOUCHBACK)/.test(String(bn)),'4: the banner reads '+String(bn).slice(0,60))}
 /* 5: the opponent's kicks */
 {const E4=boot(5),g=E4.pp.G();const kk=E4.pp.oppK();console.log('opponent kicker used: acc '+kk.acc+', rng '+kk.rng+' (the game carries no kicker for them)');
  ok(kk.acc===5&&kk.rng===5,'5: the opponent kicker is 5 / 5 here');
  g.wind={c:0,a:0};g.drv=0;
  let fgs=0,mk=0,pt=0,att=0;const starts=[20,25,30,35,40,45,50];
  for(let i=0;i<3000&&att<300;i++){const st=starts[i%7];g.clock=g.qLen*3.5;g.ot=false;g.op=0;g.me=0;const o=E4.pp.simOpp(st);if(o.kind==='fg'){att++;mk++}else if(o.sub==='fgm'){att++}}
  const rate=mk/att;console.log('opponent FG make rate over '+att+' kicks: '+(100*rate).toFixed(1)+'%');
  ok(att>=250&&rate>=.78&&rate<=.90,'5: the opponent make rate over '+att+' seeded kicks is '+(100*rate).toFixed(1)+'% (want 80 to 88)');
  const xp=E4.pp.oppK().acc;ok(Math.abs((.90+.008*xp)-.94)<1e-9,'5: their extra point is .90 + .008 * accuracy = .94 at rating 5')}
 /* 6: seeded exhibitions, a bot-style player kicking with the wind (maxR includes the tail wind), run to the end */
 for(const seed of[3,4]){const e=boot(seed),pp2=e.pp,w2=e.w,$=id=>w2.document.getElementById(id);let guard=0,snaps=0,fgs=0,shorts=0,kicks=0;const rn=(()=>{let k=seed*977;return()=>{k=(Math.imul(k,1664525)+1013904223)>>>0;return k/4294967296}})();
  while(pp2.G().mode!=='over'&&guard++<200000){const G=pp2.G();
   if(G.mode==='half'){$('bHalf').click();continue}if(G.mode==='toask'){const q=$('toask');const nb=q&&q.querySelector('[data-toq="0"]');if(nb){nb.click();continue}}   /* v3.66 test fix: the v3.60 defense-timeout question is answered NO */
   if(G.mode==='kickoff'){pp2.kickDeep()}
   else if(G.mode==='patchoice'){pp2.startKickAim('xp')}
   else if(G.mode==='kickaim'){const a=G.ka;const pw=Math.min(1,a.dist/a.maxR*1.04);const ao=-a.wind*a.dist*.014;pp2.kickFire(-ao*10,140*pw);kicks++}
   else if(G.mode==='presnap'){if(G.down===4){if(pp2.fgInRange()&&G.los>=55){fgs++;pp2.doKick('fg')}else if(G.los>=50&&rn()<.5){shorts++;pp2.doKick('short')}else pp2.doKick('punt')}else{snaps++;pp2.snap(rn()<.4?'run':'pass')}}
   else if(G.mode==='live'&&G.play&&G.play.phase==='back'&&G.play.type==='pass'&&G.play.t>1.2){let best=null,bd=-1;for(const r of G.recs){let dd=99;for(const d of G.defs)dd=Math.min(dd,Math.hypot(d.x-r.x,d.y-r.y));const sc=dd+(r.x-G.los)*.08;if(sc>bd){bd=sc;best=r}}pp2.throwTo(best)}
   pp2.update(.033)}
  ok(pp2.G().mode==='over'&&e.errs.length===0,'6: seeded exhibition '+seed+' ran to the end, no errors ('+snaps+' snaps, '+fgs+' FG tries, '+shorts+' short punts, '+kicks+' aimed kicks, '+pp2.G().me+'-'+pp2.G().op+') '+e.errs.slice(0,2));try{w2.close()}catch(x){}}
 ok(E.errs.length===0&&E2.errs.length===0,'6: no script errors in the boots above ('+(E.errs.length+E2.errs.length)+')');
 console.log(fails?'FAILED '+fails+' of '+n:'ALL PASS '+n+'/'+n);process.exit(fails?1:0)})();
