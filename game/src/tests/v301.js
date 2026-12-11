const PPV=require('./ver.js');
/* v3.01 check (Dec 6, 2026): the juke only lowers the tackle chance; DBs bail at the snap.
   Probe 1: one corner 7 yards off in man coverage on a GO and on a CURL (scripted receiver): how far he comes forward and the gap (yards over the top) at .75 / 1.5 / 2.5 s.
   Probe 2: tackle makes / tries on run snaps with and without a juke.  Probe 3: quick throws (1.0 s) against the computer defense, completion rate.
   PP_INDEX=<old index.html> measures the same on the old build (prints only). */
const make=require('./glenv.js');const fs=require('fs');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const seeded=(w,seed)=>{let a=seed>>>0;w.Math.random=()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}};
const idx=process.env.PP_INDEX||'/home/claude/pp/index.html',NEW=!process.env.PP_INDEX;
(async()=>{
 const E=make({}),{w,pp,errs}=E;seeded(w,3101);
 const page=fs.readFileSync(idx,'utf8');
 if(NEW){ok(PPV.ver('3.01').test(page)&&PPV.sw('71').test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'0: version 3.01, sw pp-v71');
  ok(/r\.jk=\.5/.test(page)&&/if\(r\.jk>0\)pt\*=clamp\(\.7-\(RRT\(\)\.rb-5\)\*\.03,\.5,\.8\)/.test(page)&&!/r\.inv=\.4;if\(near\)/.test(page),'0: juke edit is in the build, the untouchable .4 s is gone')}
 pp.lgNew(pp.lgMake('D99','NFL'),3);pp.startGame();
 const G=()=>pp.G();let guard=0;
 const adv=()=>{const g=G();
  if(g.mode==='half'){const b=E.$('bHalf');if(b)b.click();pp.update(.033);return 1}
  if(g.mode==='final'||g.mode==='over'||g.mode==='end'){pp.startGame();return 1}
  if(g.mode==='banner'||g.mode==='park'){pp.update(.033);return 1}
  if(g.mode==='kickoff'){pp.kickDeep();pp.update(.033);return 1}
  if(g.mode==='patchoice'){pp.startKickAim('xp');pp.update(.033);return 1}
  if(g.mode==='kickaim'){const a=g.ka;pp.kickFire(0,140*Math.min(1,a.dist/a.maxR*1.04));pp.update(.033);return 1}
  return 0};
 /* probe 1 */
 const res={go:[],curl:[]};
 for(const kind of['go','curl'])for(let tr=0;tr<12&&guard<400000;){guard++;if(adv())continue;const g=G();
  if(g.mode==='presnap'){pp.setDef(null);g.down=1;g.dist=10;g.los=30;pp.snap('pass');
   const p0=G().play;if(!p0||p0.type!=='pass'){pp.update(.033);continue}
   p0.T=9;p0.rs=null;const gg=G(),los=gg.los,wo=[0,1,2,4].map(i=>gg.recs[i]).sort((a,b)=>Math.abs(b.y-20)-Math.abs(a.y-20)),r=wo[tr%2?0:Math.min(1,wo.length-1)];
   const pool=[...gg.cover.map(a=>a[0]),...gg.zone.map(a=>a[0])];let d=pool.sort((a,b)=>Math.hypot(a.x-r.x,a.y-r.y)-Math.hypot(b.x-r.x,b.y-r.y))[0];
   gg.cover=gg.cover.filter(a=>a[0]!==d&&a[1]!==r);gg.zone=gg.zone.filter(a=>a[0]!==d);gg.rush=gg.rush.filter(a=>a!==d);gg.cover.push([d,r]);
   const x0=r.x;d.x=x0+7;d.y=r.y;d.x0=d.x;d.y0=d.y;const s=r.spd,out={min:0,at:{}};let t=0;
   while(G().mode==='live'&&G().play===p0&&t<2.6){
    const run=Math.max(0,t-.25),x=x0+s*run;
    if(kind==='go'){r.x=x;r.vx=s}else{ if(x<x0+10){r.x=x;r.vx=s}else{r.x=x0+10;r.vx=0}}
    r.y=r.y;pp.update(.033);t=G().play&&G().play.t||t+.033;
    out.min=Math.min(out.min,d.x-(x0+7));
    for(const k of[.75,1.5,2.5])if(out.at[k]==null&&t>=k)out.at[k]=d.x-r.x}
   res[kind].push(out);tr++;continue}
  pp.update(.033)}
 const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:NaN,f=x=>x.toFixed(1);
 for(const kind of['go','curl']){const a=res[kind];console.log(kind.toUpperCase()+' (n '+a.length+'): corner 7 off, most yards he came forward '+f(-avg(a.map(o=>o.min)))+'; gap over the top at .75 s '+f(avg(a.map(o=>o.at[.75])))+', 1.5 s '+f(avg(a.map(o=>o.at[1.5])))+', 2.5 s '+f(avg(a.map(o=>o.at[2.5]))))}
 /* probe 2 */
 const tk={nj:{a:0,s:0,y:0,n:0},j:{a:0,s:0,y:0,n:0}};
 for(const v of['nj','j']){let runs=0,gd=0;pp.TK.a=0;pp.TK.s=0;
  while(runs<60&&gd++<600000){if(adv())continue;const g=G();
   if(g.mode==='presnap'){pp.setDef(null);g.down=1;g.dist=10;g.los=30;pp.snap('run');runs++;let t=0,last=0,jk=0;const p0=G().play;
    while(G().mode==='live'&&G().play===p0&&t<9){pp.update(.033);t+=.033;const r=p0&&p0.runner;if(r){last=r.x-30;
      if(v==='j'&&p0.phase==='run'&&!(r.jcd>0)&&G().defs.some(d=>d.stun<=0&&Math.hypot(d.x-r.x,d.y-r.y)<2.4))pp.juke()}}
    tk[v].y+=last;tk[v].n++;continue}
   pp.update(.033)}
  tk[v].a=pp.TK.a;tk[v].s=pp.TK.s}
 for(const v of['nj','j'])console.log((v==='j'?'WITH':'WITHOUT')+' juke (juking when a defender is within 2.4 yd): tackle tries '+tk[v].a+', made '+tk[v].s+' = '+Math.round(100*tk[v].s/Math.max(1,tk[v].a))+'%, avg run '+f(tk[v].y/Math.max(1,tk[v].n))+' yd (60 run snaps)');
 /* probe 3 */
 let ps=0,comp0=0,att=0,gd3=0;
 while(ps<60&&gd3++<900000){if(adv())continue;const g=G();
  if(g.mode==='presnap'){pp.setDef(null);g.down=1;g.dist=10;g.los=30;pp.snap('pass');const p0=G().play;if(!p0||p0.type!=='pass'){pp.update(.033);continue}
   ps++;let thrown=false,t=0,c0=G().st.comp;
   while(G().mode==='live'&&G().play===p0&&t<9){pp.update(.033);t+=.033;
    if(!thrown&&p0.phase==='back'&&p0.t>=1.0){const g2=G(),c=[0,1,2,3].map(i=>g2.recs[i]).filter(Boolean).sort((a,b)=>a.x-b.x)[0];pp.throwTo(c);thrown=true;att++}}
   if(G().st.comp>c0)comp0++;continue}
  pp.update(.033)}
 console.log('QUICK THROWS at 1.0 s (shortest receiver): '+att+' thrown, '+comp0+' caught = '+Math.round(100*comp0/Math.max(1,att))+'%');
 if(NEW){const go=res.go,cu=res.curl;
  ok(go.length>=10&&avg(go.map(o=>o.at[.75]))>=2,'1: a go route: the corner is over the top by .75 s ('+f(avg(go.map(o=>o.at[.75])))+' yd)');
  ok(avg(go.map(o=>-o.min))<=.5,'1: a go route: he does not come forward at the snap ('+f(-avg(go.map(o=>o.min)))+' yd)');
  ok(cu.length>=10&&-avg(cu.map(o=>o.min))>=0,'1: a curl: he still drives on it (came forward '+f(-avg(cu.map(o=>o.min)))+' yd at most, on average)');
  ok(tk.j.a>=30&&tk.nj.a>=30,'2: enough tackle tries to compare');
  ok(tk.j.s/tk.j.a<=tk.nj.s/tk.nj.a+.02,'2: a juke does not raise the make rate')}
 ok(!errs.length,'no page errors '+errs.slice(0,2).join('|'));
 console.log(fails?('FAILED '+fails+' of '+n):('ALL '+n+' CHECKS PASSED'));process.exit(fails?1:0)})();
