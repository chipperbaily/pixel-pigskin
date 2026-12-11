const PPV=require('./ver.js');
/* v2.52 suite: team colors. (1) HOME / AWAY / WHITE: AWAY is always the mirror (never the white fallback), WHITE whenever neither color is white-ish, the close-colors warning.
   (2) every random team-color maker gives a PRIMARY and SECONDARY at least 3:1 and delta E 25 in the three visions; typed colors are never changed.
   (3) a seeded league made twice is the same and equals v2.51's (teams, schedule, ratings, seeded results) except the generated colors. Needs the dev server on :8140 and the v2.51 build at /tmp/v251.html (PP_OLD).
   One screenshot (SHOT=path): the LOOK TEAM step for two close blues at 844x390. */
const {chromium}=require('playwright');
const NEW=process.env.PP_NEW||'http://localhost:8140/index.html',OLD=process.env.PP_OLD||'file:///tmp/v251.html';
let fails=0,n=0;const ok=(c,m)=>{n++;console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
const open=async(b,url,seed)=>{const ctx=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:2});const p=await ctx.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(String(e)));
 await p.addInitScript(([seed])=>{window.__PBPOFF=true;window.__SQOFF=true;window.__PARKOFF=true;try{localStorage.setItem('pixelPigskin.upright','{"v":1,"on":1}')}catch(e){}
  if(seed){let a=seed>>>0;const f=()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);f.n++;return((t^t>>>14)>>>0)/4294967296};f.n=0;window.__rn=f;Math.random=f}},[seed||0]);
 await p.goto(url);await p.waitForTimeout(300);return p};
const LIB=`const lum=h=>{const n=parseInt(h.slice(1),16),f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f((n>>16)&255)+.7152*f((n>>8)&255)+.0722*f(n&255)};
const cr=(a,c)=>{const x=lum(a),y=lum(c);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
const jc=(a,c)=>window.__pp.jClose?window.__pp.jClose(a,c):null;`;
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 let p=await open(b,NEW);
 ok(await p.evaluate(()=>window.__pp.version)===PPV.cur(),'APP_VERSION is 2.55');
 /* ===== 1. HOME / AWAY / WHITE ===== */
 const rs=await p.evaluate(()=>{const pp=window.__pp,o={};for(const [k,P,S] of [['blues','#2b66ff','#2f6bf5'],['bluewhite','#2b66ff','#ffffff'],['whitered','#ffffff','#e23b4a'],['maroongold','#7f1d1d','#ffd400'],['whitegrey','#ffffff','#f1f1f1']])o[k]=pp.czSet({c:P,d:S}).map(([n,u])=>({n,jm:u.jersey.main,jt:u.jersey.trim,hs:u.helmet.shell,pm:u.pants.main,sm:u.socks.main,num:u.jersey.number,a:u.jersey.a}));return o});
 const nm=k=>rs[k].map(x=>x.n).join();
 ok(nm('blues')==='HOME,AWAY,WHITE','two near-equal blues: HOME, AWAY and WHITE ('+nm('blues')+')');
 const B=rs.blues;ok(B[0].jm==='#2b66ff'&&B[0].jt==='#2f6bf5','near-equal blues: HOME is blue with the secondary trim');
 ok(B[1].jm==='#2f6bf5'&&B[1].hs==='#2f6bf5'&&B[1].pm==='#2f6bf5'&&B[1].sm==='#2f6bf5'&&B[1].jt==='#2b66ff'&&B[1].jm!=='#ffffff','near-equal blues: AWAY is the mirror (secondary base, primary stripes), not white');
 ok(B[2].jm==='#ffffff'&&B[2].jt==='#2b66ff','near-equal blues: WHITE is white with the primary trim');
 ok(nm('bluewhite')==='HOME,AWAY','blue/white gives no WHITE ('+nm('bluewhite')+')');ok(nm('whitered')==='HOME,AWAY','white/red gives no WHITE');ok(nm('maroongold')==='HOME,AWAY,WHITE','maroon/gold: HOME, AWAY, WHITE');
 ok(nm('whitegrey')==='HOME,AWAY','white and light grey (white-ish): no WHITE, AWAY is still the mirror ('+rs.whitegrey[1].jm+')');
 ok(rs.whitegrey[1].jm==='#f1f1f1','AWAY of white/light grey is the grey, the mirror');
 ok(Object.values(rs).every(r=>r.every(x=>x.a===1)),'every built style is marked a:1');
 /* the warning text */
 const wt=await p.evaluate(()=>{const pp=window.__pp;pp.lgNew(pp.lgMake('W252','NFL'),1);const S=pp.S(),L=S.lg,t=L.teams[L.me],o={};
  const go=(c,d)=>{t.wd=null;t.uni=null;t.col={c,d};t.two=true;pp.czWd(t);return pp.czColWarn(t).replace(/<[^>]+>/g,'')};
  o.blues=go('#2b66ff','#2f6bf5');o.faint=go('#2b66ff','#8aa8ff');o.far=go('#2b66ff','#ffd400');o.wg=go('#ffffff','#f1f1f1');
  return o});
 ok(wt.blues==='!These colors are very close. HOME and AWAY will look alike; the WHITE uniform helps.','very close + WHITE: the plain line ('+wt.blues+')');
 ok(wt.wg==='!These colors are very close. HOME and AWAY will look alike.','very close without WHITE: no WHITE part ('+wt.wg+')');
 ok(/faint/i.test(wt.faint)&&!/very close/.test(wt.faint),'between 1.6 and 3:1 the faint-stripes line stays ('+wt.faint+')');ok(wt.far==='','far colors: no warning');
 ok(!/white will be|almost the same/i.test(Object.values(wt).join(' ')),'the old "AWAY WILL BE WHITE" line is gone');
 /* typed colors are never changed */
 const ty=await p.evaluate(()=>{const pp=window.__pp;pp.lgNew(pp.lgMake('T252','NFL'),1);const S=pp.S(),L=S.lg,t=L.teams[L.me];pp.HOME.cz={src:S.id,team:L.me,cat:'jersey',step:'team'};pp.HOME.tab='cz';pp.renderHome();
  pp.czSetColor('c','#2b66ff');pp.czSetColor('d','#2f6bf5');return{c:t.col.c,d:t.col.d,w:t.wd.jersey.map(x=>x.n).join()}});
 ok(ty.c==='#2b66ff'&&ty.d==='#2f6bf5','typed colors are kept exactly, even when close ('+ty.c+' '+ty.d+')');ok(ty.w==='HOME,AWAY,WHITE','and the wardrobe is built by the new rule ('+ty.w+')');
 /* ===== 2. every random maker passes ===== */
 const mk=await p.evaluate(()=>{const pp=window.__pp;const o={pairs:[],bad:[],by:{}};
  const jc=(a,c)=>pp.jClose(a,c),cr=(a,c)=>pp.cRat(a,c),hx=h=>/^#[0-9a-f]{6}$/.test(h);
  const add=(src,c,d)=>{o.by[src]=(o.by[src]||0)+1;if(!hx(c)||!hx(d)||cr(c,d)<3||jc(c,d)<25)o.bad.push(src+' '+c+' '+d+' '+cr(c,d).toFixed(2)+' '+jc(c,d).toFixed(1))};
  for(let i=0;i<2000;i++){const h=Math.random()*360,k=pp.lgCol(h);add('lgCol',k.c,k.d)}                       /* RANDOM COLORS (one team) uses lgCol(rnd(0,360)) */
  for(let i=0;i<20;i++)for(const f of['NFL','COL']){const L=pp.lgMake('M'+i,f);L.teams.forEach(t=>add('lgMake '+f,t.col.c,t.col.d))}   /* NEW RANDOM TEAMS, exhibition drafts, online exhibition team */
  return o});
 ok(mk.bad.length===0,'2000 hues from lgCol + 40 new leagues ('+JSON.stringify(mk.by)+'): all at least 3:1 and delta E 25 in three visions'+(mk.bad.length?' BAD '+mk.bad.slice(0,5).join(' | '):''));
 /* the buttons themselves: RANDOM COLORS (one team) x300, league-wide RANDOM COLORS x20, NEW RANDOM TEAMS */
 const ui=await p.evaluate(()=>{const pp=window.__pp;const o={bad:[],n:0};const jc=(a,c)=>pp.jClose(a,c),cr=(a,c)=>pp.cRat(a,c);
  pp.lgNew(pp.lgMake('U252','NFL'),1);const S=pp.S(),L=S.lg,t=L.teams[L.me];pp.HOME.cz={src:S.id,team:L.me,cat:'jersey',step:'team'};pp.HOME.tab='cz';pp.renderHome();
  const click=s=>{const e=document.querySelector(s);if(!e)throw new Error('no '+s);e.click()};
  const chk=t=>{o.n++;if(cr(t.col.c,t.col.d)<3||jc(t.col.c,t.col.d)<25)o.bad.push(t.col.c+' '+t.col.d)};
  for(let i=0;i<300;i++){click('[data-cz="rcol"]');chk(t)}
  pp.HOME.cz.step='lg';pp.renderHome();
  for(let i=0;i<20;i++){click('[data-cz="allcols"]');L.teams.forEach(chk)}
  o.types=pp.czWd(t).jersey.map(x=>x.n).join();return o});
 ok(ui.bad.length===0&&ui.n>=300+20*32,'the RANDOM COLORS buttons ('+ui.n+' pairs) all pass'+(ui.bad.length?' BAD '+ui.bad.slice(0,3):''));
 ok(await p.evaluate(()=>{const pp=window.__pp;let ok=true;for(let i=0;i<4000;i++){const h=Math.random()*360,a=pp.lgCol(h),c=pp.lgCol(h);if(a.c!==c.c||a.d!==c.d)ok=false}return ok}),'the same hue always gives the same colors (no random numbers used by the retries)');
 /* fallback pairs: a primary with white or near-black always passes */
 ok(await p.evaluate(()=>{const pp=window.__pp;let bad=0;for(let i=0;i<20000;i++){const c='#'+Math.floor(Math.random()*16777216).toString(16).padStart(6,'0');if(!(pp.lgColOk(c,'#ffffff')||pp.lgColOk(c,'#10141f')))bad++}return bad===0}),'the fixed fallback (primary with white or near-black) passes for any primary (20000 random primaries)');
 await p.close();
 /* ===== 3. seeded league: twice the same, and equal to v2.51 except the generated colors ===== */
 const make=async(url,seed)=>{const q=await open(b,url,seed);const r=await q.evaluate(()=>{const pp=window.__pp;const L=pp.lgMake('SEED','NFL');pp.lgNew(L,3);const S=pp.S();const lg=JSON.parse(JSON.stringify(S.lg));const cols=lg.teams.map(t=>t.col);
   lg.teams.forEach(t=>{delete t.col;delete t.wd;delete t.uni;delete t.two});const sim=[];for(let i=0;i<3;i++)sim.push(JSON.stringify(pp.lgSimMy(false)));
   return{lg:JSON.stringify(lg),cols:JSON.stringify(cols),draws:window.__rn.n,sim:sim.join(';')}});await q.close();return r};
 const oldPath=OLD.replace(/^file:\/\//,'');
 if(/^file:/.test(OLD)&&!require('fs').existsSync(oldPath)){console.log('SKIP section 3 (seeded league equals v2.51): baseline build '+oldPath+' is not in this workspace; set PP_OLD to run it (cleanup v2.71)');
  const a1=await make(NEW,4242),a2=await make(NEW,4242);
  ok(a1.lg===a2.lg&&a1.cols===a2.cols&&a1.draws===a2.draws&&a1.sim===a2.sim,'a seeded league made twice is identical: teams, colors, schedule, draws ('+a1.draws+')');
 } else {
 const a1=await make(NEW,4242),a2=await make(NEW,4242),o1=await make(OLD,4242);
 ok(a1.lg===a2.lg&&a1.cols===a2.cols&&a1.draws===a2.draws&&a1.sim===a2.sim,'a seeded league made twice is identical: teams, colors, schedule, draws ('+a1.draws+')');
 ok(a1.lg===o1.lg,'its teams, ratings and schedule equal v2.51 ('+a1.lg.length+' chars)');
 ok(a1.draws===o1.draws,'the same number of Math.random draws as v2.51 ('+a1.draws+' vs '+o1.draws+')');ok(a1.sim===o1.sim,'a seeded sim of my games equals v2.51 ('+a1.sim+')');
 const c1=JSON.parse(a1.cols),c0=JSON.parse(o1.cols);let same=0;c1.forEach((c,i)=>{if(c.c===c0[i].c&&c.d===c0[i].d)same++});
 ok(same>0&&same<c1.length,'colors that already passed are unchanged, failing ones changed ('+same+' of '+c1.length+' teams keep their v2.51 colors)');
 }
 /* ===== the screenshot ===== */
 if(process.env.SHOT){const q=await open(b,NEW);await q.evaluate(()=>{const pp=window.__pp;pp.lgNew(pp.lgMake('SHOT','NFL'),1);const S=pp.S(),L=S.lg,t=L.teams[L.me];t.wd=null;t.uni=null;t.col={c:'#2b66ff',d:'#2f6bf5'};t.two=true;
   pp.HOME.cz={src:S.id,team:L.me,cat:'jersey',step:'team'};pp.HOME.tab='cz';pp.renderHome()});await q.waitForTimeout(500);
  await q.evaluate(()=>{const e=document.querySelector('.czwr');if(e){const c=e.closest('.czs');if(c)c.scrollIntoView({block:'start'})}});await q.waitForTimeout(300);if(process.env.ZOOM||process.env.SHOT){await q.evaluate(z=>{const e=document.querySelector('.czwr'),c=e&&e.closest('.czs');document.body.style.zoom=z;if(c)c.scrollIntoView({block:'start'})},process.env.ZOOM||'.5');await q.waitForTimeout(300)}await q.screenshot({path:process.env.SHOT});await q.close()}
 await b.close();
 console.log(`\n${n-fails}/${n} v252 checks ok`);process.exit(fails?1:0)})().catch(e=>{console.log('CRASH',e);process.exit(1)});
