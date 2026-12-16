const PPV=require('./ver.js');
/* v2.99 check (Dec 6, 2026): deep routes and tackling.
   Probe 1: FOUR VERTS (the three wide receivers and the TE run straight up the field, nothing is thrown) against Cover 2 and Cover 3: the nearest PASS defender (zone or man) to each vertical at 3.0 s and how many verticals have nobody within 6 yards.
   Probe 2: one GO route against a deep zone (normal and disguised looks come from the game's own picker).
   Probe 3: run snaps with the computer defense: TK made / attempts.
   Run with PP_INDEX=<old index.html> to measure the same thing on the v2.98 build (prints only). */
const make=require('./glenv.js');const fs=require('fs');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const seeded=(w,seed)=>{let a=seed>>>0;w.Math.random=()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}};
const idx=process.env.PP_INDEX||'/home/claude/pp/index.html',NEW=!process.env.PP_INDEX;
(async()=>{
 const E=make({}),{w,pp,errs}=E;seeded(w,9902);
 if(NEW){const page=fs.readFileSync(idx,'utf8');ok(PPV.ver('2.99').test(page)&&PPV.sw('69').test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'0: version 2.99, sw.js pp-v69');
  ok(/v2\.99: a second receiver in the same box/.test(page)&&/clamp\(\.83\+\(G\.opp\.def-5\)/.test(page),'0: the zone and tackle edits are in the build')}
 pp.lgNew(pp.lgMake('D99','NFL'),3);pp.startGame();
 const G=()=>pp.G(),res={c2:[],c3:[]},go={c2:[],c3:[]};let snaps=0,guard=0,k=0;
 while(snaps<80&&guard++<500000){const g=G();
  if(g.mode==='half'){const b=E.$('bHalf');if(b)b.click();pp.update(.033);continue}
  if(g.mode==='final'||g.mode==='over'||g.mode==='end'){pp.startGame();continue}
  if(g.mode==='banner'||g.mode==='park'){pp.update(.033);continue}
  if(g.mode==='kickoff'){pp.kickDeep();pp.update(.033);continue}
  if(g.mode==='patchoice'){pp.startKickAim('xp');pp.update(.033);continue}
  if(g.mode==='kickaim'){const a=g.ka;pp.kickFire(0,140*Math.min(1,a.dist/a.maxR*1.04));pp.update(.033);continue}
  if(g.mode==='presnap'){const df=k++%2?'c3':'c2';pp.setDef(df);g.down=1;g.dist=10;g.los=30;pp.snap('pass');
   const p0=G().play;if(!p0||p0.type!=='pass'){pp.update(.033);continue}
   p0.T=9;p0.rs=null;const gg=G(),los=gg.los,four=[0,1,2,4].map(i=>gg.recs[i]).map(r=>({r,x0:r.x,y0:r.y,s:r.spd}));snaps++;
   let t=0,done=false;
   while(G().mode==='live'&&G().play===p0&&t<3.05){
    for(const o of four){o.r.x=los+(o.x0-los>0?o.x0-los:0)+o.s*Math.max(0,t-.25);o.r.y=o.y0;o.r.vx=o.s;o.r.vy=0}
    pp.update(.033);t=G().play&&G().play.t||t+.033;
    if(!done&&t>=3.0){done=true;const pd=[...G().zone.map(a=>a[0]),...G().cover.map(a=>a[0])];
     const near=four.map(o=>Math.min(...pd.map(d=>Math.hypot(d.x-o.r.x,d.y-o.r.y))));
     res[df].push(near);
     
     for(const [d,z] of G().zone)if(z.dep>=15){let b=null;for(const o of four)if(Math.abs(o.r.y-z.y)<z.w&&(!b||o.r.x>b.r.x))b=o;if(b)go[df].push(d.x-b.r.x)}}}
   continue}
  pp.update(.033)}
 console.log('modes at end '+G().mode+', snaps '+snaps+', guard '+guard);
 const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:NaN,f=x=>x.toFixed(1);
 for(const df of['c2','c3']){const all=res[df].flat(),open=all.filter(v=>v>6).length;
  console.log(df.toUpperCase()+' FOUR VERTS at 3.0 s: snaps '+res[df].length+', verticals '+all.length+', nearest defender avg '+f(avg(all))+' yd, nobody within 6 yd: '+open+' ('+Math.round(100*open/(all.length||1))+'%), worst '+f(Math.max(...all)))+
  console.log('   each deep zone DB vs the deepest vertical in his box: over the top avg '+f(avg(go[df]))+' yd (n '+go[df].length+'), fewer than 1 yd over: '+go[df].filter(v=>v<1).length)}
 /* tackles: run snaps against the computer defense */
 pp.TK.a=0;pp.TK.s=0;let runs=0,gd=0;
 while(runs<60&&gd++<600000){const g=G();
  if(g.mode==='half'){const b=E.$('bHalf');if(b)b.click();pp.update(.033);continue}
  if(g.mode==='final'||g.mode==='over'||g.mode==='end'){pp.startGame();continue}
  if(g.mode==='banner'||g.mode==='park'){pp.update(.033);continue}
  if(g.mode==='kickoff'){pp.kickDeep();pp.update(.033);continue}
  if(g.mode==='patchoice'){pp.startKickAim('xp');pp.update(.033);continue}
  if(g.mode==='kickaim'){const a=g.ka;pp.kickFire(0,140*Math.min(1,a.dist/a.maxR*1.04));pp.update(.033);continue}
  if(g.mode==='presnap'){pp.setDef(null);g.down=1;g.dist=10;g.los=30;pp.snap('run');runs++;continue}
  pp.update(.033)}
 /* deep balls: real routes, throw to the deepest receiver at about 1.8 s; count 20+ yard attempts and catches (G.r2.da, G.r2.dc) */
 let ds=0,gd2=0,all=0,comp=0;const r2start=()=>{const g=G();g.r2=null;return g.r2};
 while(ds<60&&gd2++<900000){const g=G();
  if(g.mode==='half'){const b=E.$('bHalf');if(b)b.click();pp.update(.033);continue}
  if(g.mode==='final'||g.mode==='over'||g.mode==='end'){pp.startGame();continue}
  if(g.mode==='banner'||g.mode==='park'){pp.update(.033);continue}
  if(g.mode==='kickoff'){pp.kickDeep();pp.update(.033);continue}
  if(g.mode==='patchoice'){pp.startKickAim('xp');pp.update(.033);continue}
  if(g.mode==='kickaim'){const a=g.ka;pp.kickFire(0,140*Math.min(1,a.dist/a.maxR*1.04));pp.update(.033);continue}
  if(g.mode==='presnap'){pp.setDef(null);g.down=1;g.dist=10;g.los=30;pp.snap('pass');const p0=G().play;if(!p0||p0.type!=='pass'){pp.update(.033);continue}
   ds++;const q0=G().r2?{da:G().r2.da,dc:G().r2.dc}:{da:0,dc:0};let thrown=false,t=0;
   while(G().mode==='live'&&G().play===p0&&t<9){pp.update(.033);t+=.033;
    if(!thrown&&p0.phase==='back'&&p0.t>=1.8){const g2=G(),c=[0,1,2,4].map(i=>g2.recs[i]).sort((a,b)=>b.x-a.x)[0];pp.throwTo(c);thrown=true}}
   const r=G().r2||q0;all+=r.da-q0.da;comp+=r.dc-q0.dc;continue}
  pp.update(.033)}
 console.log('DEEP BALLS (20+ yd): attempts '+all+', caught '+comp+' = '+Math.round(100*comp/Math.max(1,all))+'% (60 pass snaps)');
 const TK=pp.TK;console.log('TACKLE TRIES '+TK.a+', MADE '+TK.s+' = '+Math.round(100*TK.s/Math.max(1,TK.a))+'% (60 run snaps)');
 if(NEW){
  const vs=[...res.c2,...res.c3].flat(),open=vs.filter(v=>v>6).length;
  ok(vs.length>=200,'1: samples collected ('+vs.length+' verticals)');
  ok(open<=vs.length*.15,'1: at most 15% of the verticals have nobody within 6 yards at 3.0 s ('+open+' of '+vs.length+'; v2.98 had about a third)');
  ok(go.c2.length+go.c3.length>=20&&avg([...go.c2,...go.c3])>=-3,'2: a deep zone DB is no more than 3 yards behind the deepest vertical in his box at 3.0 s, scripted full-speed starts (v2.98 was about 5 behind; avg '+f(avg([...go.c2,...go.c3]))+' yd)');
  ok(all<8||comp>=1,'4: deep balls still complete now and then ('+comp+' of '+all+')');
  ok(TK.a>=40&&TK.s/TK.a>=.7&&TK.s/TK.a<=.95,'3: tackle rate is sane ('+Math.round(100*TK.s/Math.max(1,TK.a))+'%)')}
 ok(!errs.length,'no page errors '+errs.slice(0,2).join('|'));
 console.log(fails?('FAILED '+fails+' of '+n):('ALL '+n+' CHECKS PASSED'));process.exit(fails?1:0)})();
