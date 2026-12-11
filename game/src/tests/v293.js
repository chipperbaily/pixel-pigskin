const PPV=require('./ver.js');
/* v2.93 check: DEEP ZONE DBs keep a lock on a go route and keep their cushion; MAN DBs from a disguised look catch up.
   Probe: many pass snaps with the three wide receivers scripted on GO routes (9.3 yd/s from where they line up, nothing is thrown).
   Run with PP_INDEX=<old index.html> to measure the same thing on the v2.92 build. */
const make=require('./glenv.js');const fs=require('fs');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const seeded=(w,seed)=>{let a=seed>>>0;w.Math.random=()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}};
const idx=process.env.PP_INDEX||'/home/claude/pp/index.html',NEW=!process.env.PP_INDEX;
(async()=>{
 const E=make({}),{w,pp,errs}=E;seeded(w,9302);
 if(NEW){const page=fs.readFileSync(idx,'utf8');ok(PPV.ver('2.90').test(page)&&PPV.sw('60').test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'0: APP_VERSION 2.93, sw.js pp-v63');
  ok(/v2\.93: a DEEP zone defender has no back edge/.test(page)&&/v2\.93: a man defender more than 4 yards/.test(page),'0: both fixes are in the build')}
 pp.lgNew(pp.lgMake('D93','NFL'),3);pp.startGame();
 let fr=0,ww=0;const modes={},T=[1.5,2.5,3.4,4.5],deep=[],man=[],kinds={};let snaps=0,guard=0;
 const G=()=>pp.G();
 while(snaps<60&&guard++<400000){const g=G();modes[g.mode]=(modes[g.mode]||0)+1;
  if(g.mode==='half'){const b=E.$('bHalf');if(b)b.click();pp.update(.033);continue}
  if(g.mode==='banner'||g.mode==='park'){pp.update(.033);continue}
  if(g.mode==='kickoff'){pp.kickDeep();pp.update(.033);continue}
  if(g.mode==='patchoice'){pp.startKickAim('xp');pp.update(.033);continue}
  if(g.mode==='kickaim'){const a=g.ka;pp.kickFire(0,140*Math.min(1,a.dist/a.maxR*1.04));pp.update(.033);continue}
  if(g.mode==='presnap'){g.down=1;g.dist=10;g.los=30;pp.snap('pass');
   const p0=G().play;if(!p0||p0.type!=='pass'){pp.update(.033);continue}
   p0.T=9;p0.rs=null;const gg=G(),los=gg.los,rec=gg.recs.slice(0,3).map(r=>({r,x0:r.x,y0:r.y,s:r.spd}));snaps++;
   const kind=(gg.zone||[]).filter(z=>z[1].dep>=15).length+'deep/'+(gg.cover||[]).length+'man';kinds[kind]=(kinds[kind]||0)+1;
   const got={};let t=0,i=0;
   while(G().mode==='live'&&G().play===p0&&t<5.2){const q=G();
    for(const o of rec){o.r.x=los+(o.x0-los>0?o.x0-los:0)+o.s*Math.max(0,t-.25);o.r.y=o.y0;o.r.vx=o.s;o.r.vy=0}
    if(t>=1.2)for(const [d,z] of G().zone)if(z.dep>=15){let b=null;for(const o of rec)if(Math.abs(o.r.y-z.y)<z.w&&(!b||o.r.x>b.r.x))b=o;if(b&&b.r.x>d.x){fr++;if(d.vx<-.5)ww++}}
    pp.update(.033);t=G().play&&G().play.t||t+.033;
    while(i<T.length&&t>=T[i]){const ti=T[i];
     for(const [d,z] of G().zone)if(z.dep>=15){let b=null;for(const o of rec)if(Math.abs(o.r.y-z.y)<z.w&&(!b||o.r.x>b.r.x))b=o;if(b)(got['z'+ti]=got['z'+ti]||[]).push(d.x-b.r.x)}
     for(const [d,r] of G().cover){const o=rec.find(o=>o.r===r);if(o)(got['m'+ti]=got['m'+ti]||[]).push(r.x-d.x)}
     i++}}
   deep.push(got);continue}
  pp.update(.033)}
 const col=(pre,ti)=>deep.flatMap(g=>g[pre+ti]||[]);
 const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:NaN,f=x=>x.toFixed(1);
 const zs=T.map(ti=>col('z',ti)),ms=T.map(ti=>col('m',ti));
 console.log('modes '+JSON.stringify(modes));console.log('snaps '+snaps+' looks '+JSON.stringify(kinds));
 console.log('DEEP ZONE yards over the top at '+T.join('/')+'s: '+zs.map(a=>f(avg(a))+' (n '+a.length+')').join(' | '));
 console.log('  behind the receiver (<0) at 2.5s: '+zs[1].filter(v=>v<0).length+', 3.4s: '+zs[2].filter(v=>v<0).length+', 3.9s: '+zs[3].filter(v=>v<0).length+'; fewer than 1.5 over the top at 3.4s: '+zs[2].filter(v=>v<1.5).length);
 console.log('  frames (t >= 1.2 s) with a go route deeper than the DB: '+fr+', of those the DB was moving back toward the line: '+ww+' ('+(fr?Math.round(100*ww/fr):0)+'%)');
 console.log('MAN yards trailing at '+T.join('/')+'s: '+ms.map(a=>f(avg(a))+' (n '+a.length+')').join(' | ')+'; trailing more than 4 at 3.4s: '+ms[2].filter(v=>v>4).length+' of '+ms[2].length);
 if(NEW){
  ok(zs[0].length>=10&&zs[2].length>=10,'1: deep zone samples collected ('+zs[2].length+')');
  ok(fr>50&&ww<=fr*.02,'1: a deep zone DB whose go route is past him never turns back toward the line (moving back in '+ww+' of '+fr+' frames)');
  ok(ms[2].length>=10&&avg(ms[2])<=4,'2: man defenders trail a go route by under 4 yards on average at 3.4s ('+f(avg(ms[2]))+')');
  ok(ms[2].filter(v=>v>4).length<=ms[2].length*.25,'2: at most a quarter of the man defenders trail more than 4 yards at 3.4s ('+ms[2].filter(v=>v>4).length+' of '+ms[2].length+')')}
 ok(!errs.length,'no page errors '+errs.slice(0,2).join('|'));
 console.log(fails?('FAILED '+fails+' of '+n):('ALL '+n+' CHECKS PASSED'));process.exit(fails?1:0)})();
