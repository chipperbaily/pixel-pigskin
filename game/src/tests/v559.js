/* v5.59 (#393 step 1) THE PLAYER ART HAS ONE HOME: src/sprites.js (PPSPR).
   1. sprites.js runs on its own (only document.createElement), and has the calls the SPRITES view needs.
   2. NO LEFTOVERS: the built page has the art once (one fgDraw, one figMake, one fgFrontDraw) and CLASSIC draws through PPSPR.
   3. SAME PICTURE (v5.78: against sprites.js run by itself): every side figure (3 skins x stand/ready/p3 + 8 run frames x both facings, with and without the COLOR HELP ring, 2 sizes),
      every front/back figure are pixel-identical; the lean and jump numbers match v5.58's drawP.
   4. A CLASSIC game plays 6 snaps with players on the figure layer and no page errors.
   Usage: node v559.js [index.html] */
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),vm=require('vm');
const NEW=path.resolve(process.argv[2]||path.join(__dirname,'..','index.html'));
let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
/* 1 */
const SRC=fs.readFileSync(path.join(__dirname,'..','sprites.js'),'utf8');
{const mk=()=>{const g=new Proxy({},{get:(t,k)=>k in t?t[k]:(()=>{}),set:(t,k,v)=>(t[k]=v,true)});return{width:0,height:0,getContext:()=>g}};
 const ctx={Math,document:{createElement:mk}};vm.createContext(ctx);let err=null;try{vm.runInContext(SRC,ctx)}catch(e){err=e.message}
 const P=ctx.PPSPR,need='SCALE SK hx6 shK FG_W FG_H FG_AX FG_AY FGSH FRB make frontMake lean jump player ball pal solve draw'.split(' ');
 ok(!err&&P&&need.every(k=>k in P),'sprites.js runs on its own and has '+need.length+' calls'+(err?' ('+err+')':''));
 let e2=null;try{const u={helmet:{shell:'#aa0000',stripe:'#ffffff',mask:'#888888'},jersey:{main:'#aa0000',trim:'#ffffff'},pants:{main:'#eeeeee',stripe:'#aa0000'},socks:{main:'#aa0000',stripe:'#ffffff'},shoes:'#111111'};
  const b=P.make(u,P.SK[0][0],'run',.5,-1,3);P.player(mk().getContext(),10,10,3,{b,ang:.3,ox:1,jump:2});P.ball(mk().getContext(),1,1,1);P.frontMake(u,P.SK[2][0],'ready',0,true,4)}catch(e){e2=e.message}
 ok(!e2,'make / player / ball / frontMake run with no game around them'+(e2?' ('+e2+')':''));
 /* lean and jump against v5.58's drawP formulas */
 const old=(kind,t,d,fs)=>{let ang=0,ox=0;if(kind==='fall'){const u=Math.min(1,t/.35),k=u*u*(3-2*u);ang=fs*d*k*1.52;ox=fs*d*k*3}else if(kind==='dive'){const u=Math.min(1,t/.28),k=u*(2-u);ang=fs*d*k*1.35;ox=fs*d*k*5}
  else if(kind==='miss'){const k=Math.sin(Math.PI*Math.min(1,t/.5));ang=fs*d*k*1.1;ox=fs*d*k*4}else{ang=fs*d*(.17+.05*Math.sin(t));ox=fs*d*1.5}return{ang,ox}};
 let bad=0,n=0;for(const kind of['fall','dive','miss','lock'])for(let t=0;t<=1.2;t+=.013)for(const d of[-1,1])for(const fs2 of[-1,1]){n++;const a=old(kind,t,d,fs2),b=P.lean(kind,t,d,fs2);if(a.ang!==b.ang||a.ox!==b.ox)bad++}
 for(let t=0;t<=.55;t+=.01){n++;if(P.jump(t)!==Math.sin(Math.PI*Math.min(1,t/.5))*9)bad++}
 ok(bad===0,'lean (fall, dive, missed tackle, locked lineman) and the pick jump: '+n+' values identical to v5.58 ('+bad+' differ)')}
/* 2 */
const H=fs.readFileSync(NEW,'utf8'),cnt=s=>H.split(s).length-1;
ok(cnt('function fgDraw(')===1&&cnt('function figMake(')===1&&cnt('function fgFrontDraw(')===1&&cnt('var PPSPR=(function(){')===1,'the art is in the page once (fgDraw '+cnt('function fgDraw(')+', figMake '+cnt('function figMake(')+', fgFrontDraw '+cnt('function fgFrontDraw(')+')');
ok(H.includes(SRC.trim().slice(0,400))&&H.includes('PPSPR.player(FX,')&&H.includes('PPSPR.ball(FX,')&&!/FX\.ellipse\(\(X\+ox\*\.6\)/.test(H),'the page builds in sprites.js and CLASSIC draws players and the ball through it (no old drawing left in drawP)');
/* 3, 4 */
(async()=>{const br=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const pics=async file=>{const c=await br.newContext({viewport:{width:844,height:390},deviceScaleFactor:2});const p=await c.newPage();await p.goto('file://'+file);await p.waitForFunction(()=>window.__pp);
  const r=await p.evaluate(()=>{const P=__pp,u={helmet:{shell:'#1d4ed8',stripe:'#ffffff',mask:'#cccccc',logo:'#ffd400'},jersey:{main:'#1d4ed8',trim:'#ffffff',number:'#ffffff',sleeve:'#0b2a8a'},pants:{main:'#eeeeee',stripe:'#1d4ed8'},socks:{main:'#1d4ed8',stripe:'#ffffff'},shoes:'#111111',gloves:'#ffffff'};
   const skins=['#f1c9a0','#c68c5f','#8a5a3b'],o=[];
   for(const R of[2,3])for(const sk of skins)for(const face of[1,-1])for(const mk of[0,1]){for(const pose of['stand','ready','p3'])o.push(P.figMake(u,sk,pose,0,face,R,undefined,mk).c.toDataURL());for(let i=0;i<8;i++)o.push(P.figMake(u,sk,'run',i/8,face,R,undefined,mk).c.toDataURL())}
   for(const t of[0,1,2])for(const pose of['stand','ready','p3','run'])for(const back of[false,true])o.push(P.figFront(u,t,pose,pose==='run'?.375:0,back,4.5).c.toDataURL());
   return o});await c.close();return r};
 /* v5.78 (#463): the baseline is sprites.js itself (it was v5.58's page): the page must draw exactly what the file draws on its own, whatever the art looks like */
 const own=async()=>{const p=await br.newPage();await p.setContent('<body></body>');await p.addScriptTag({content:SRC});const r=await p.evaluate(()=>{const u={helmet:{shell:'#1d4ed8',stripe:'#ffffff',mask:'#cccccc',logo:'#ffd400'},jersey:{main:'#1d4ed8',trim:'#ffffff',number:'#ffffff',sleeve:'#0b2a8a'},pants:{main:'#eeeeee',stripe:'#1d4ed8'},socks:{main:'#1d4ed8',stripe:'#ffffff'},shoes:'#111111',gloves:'#ffffff'},P=PPSPR,o=[];
   for(const R of[2,3])for(const sk of['#f1c9a0','#c68c5f','#8a5a3b'])for(const face of[1,-1])for(const mk of[0,1]){for(const pose of['stand','ready','p3'])o.push(P.make(u,sk,pose,0,face,R,undefined,mk).c.toDataURL());for(let i=0;i<8;i++)o.push(P.make(u,sk,'run',i/8,face,R,undefined,mk).c.toDataURL())}
   for(const t of[0,1,2])for(const pose of['stand','ready','p3','run'])for(const back of[false,true])o.push(P.frontMake(u,P.SK[t][0],pose,pose==='run'?.375:0,back,4.5).c.toDataURL());return o});await p.close();return r};
 const A=await own(),B=await pics(NEW);let d=0;for(let i=0;i<A.length;i++)if(A[i]!==B[i])d++;
 ok(A.length===B.length&&A.length===288&&d===0,'the page draws sprites.js pixel for pixel: '+B.length+' bitmaps, '+d+' differ');
 /* a CLASSIC game */
 const c=await br.newContext({viewport:{width:844,height:390},deviceScaleFactor:2,hasTouch:true,isMobile:true});await c.addInitScript(()=>{localStorage.clear();localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.style','coach')});
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto('file://'+NEW);await p.waitForFunction(()=>window.__pp);
 await p.evaluate(()=>{__pp.newFranchise('OF',0);__pp.startGame()});let snaps=0,lit=0;
 const seen={};for(let i=0;i<1500&&snaps<6;i++){const s=await p.evaluate(()=>{const g=__pp.G();if(!g)return null;if(g.mode==='presnap'){if(g.down===4)g.down=1;try{__pp.snap()}catch(e){}return g.mode==='live'?'snap':'presnap'}
   try{const pp=__pp;if(g.mode==='kickoff')pp.kickDeep();else if(g.mode==='pbp'){pp.pbpSkip();pp.pbpGo()}else if(g.mode==='patchoice')pp.startKickAim('xp');else if(g.mode==='kickaim')pp.kickFire(0,140);else if(g.mode==='half'){const h=document.getElementById('bHalf');if(h)h.click()}else if(g.mode==='banner'&&g.bn)g.bn.left=0}catch(e){}
   if(g.mode==='live'){const cv=document.getElementById('cfg');if(cv){const x=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;let n=0;for(let k=3;k<x.length;k+=64)if(x[k])n++;return 'live:'+n}}return g.mode});
  seen[String(s).split(':')[0]]=1;if(s==='snap')snaps++;else if(s&&s.startsWith('live:')&&+s.slice(5)>50)lit++;await new Promise(r=>setTimeout(r,60))}
 ok(snaps>=6&&lit>0,'a CLASSIC game: '+snaps+' snaps, players drawn on the figure layer in '+lit+' live frames (modes seen: '+Object.keys(seen).join(' ')+')');
 ok(errs.length===0,'no page errors '+errs.slice(0,3).join(' | '));
 await br.close();console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})().catch(e=>{console.log('FAIL '+e.message);process.exit(1)});
