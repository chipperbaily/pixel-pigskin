/* v2.00 UI audit (light): node uis.js [screens...]  - opens each menu screen at 4 sizes and reports text under 10 px (12 on iPad), controls under 44 px tall (52 iPad), horizontal page scroll.
   Not part of run.sh. PP_INDEX=/path/index.html to test another build. UIS_SHOTS=dir writes screenshots. */
const {chromium}=require('playwright');   /* v5.34: glpage.js is gone (it was never used here); olt.js loads this file for FONT */
const IDX=process.env.PP_INDEX||'file:///home/claude/pp/index.html',SH=process.env.UIS_SHOTS||'';
const FONT='data:font/woff2;base64,'+require('fs').readFileSync(['/home/claude/pwa/fonts','../../pwa/fonts',__dirname+'/fonts'].map(d=>require('path').resolve(__dirname,d,'press-start-2p-latin-400-normal.woff2')).find(f=>require('fs').existsSync(f))).toString('base64');   /* v5.34: the first font copy that exists */
module.exports.FONT=FONT;
const MEAS=async function(){    await new Promise(r=>setTimeout(r,60));
    const ipad=innerWidth>=800&&innerHeight>=700,minT=ipad?12:10,minB=ipad?52:44;
    const app=document.getElementById('app'),vis=e=>{const r=e.getBoundingClientRect();if(r.width<1||r.height<1)return false;for(let n=e;n&&n!==document.body;n=n.parentElement){const s=getComputedStyle(n);if(s.display==='none'||s.visibility==='hidden')return false}return true};
    const on=[...app.querySelectorAll('.screen.on')].pop();const root=on||app;
    const txt=[],ctl=[];const seen=new Set();
    /* v2.01: while the nav shell is up (#app.sh, not .bare) the nav, header and sub-tabs are audited too, and the nav must not overlap the view */
    const shell=app.classList.contains('sh')&&!app.classList.contains('bare'),extra=shell?['nav','top','sub'].map(i=>document.getElementById(i)).filter(Boolean):[],roots=[root,...extra];
    for(const R of roots){const w=document.createTreeWalker(R,NodeFilter.SHOW_TEXT);let n;
    while(n=w.nextNode()){if(!n.nodeValue.trim())continue;const e=n.parentElement;if(!vis(e))continue;const cs1=getComputedStyle(e),fs=parseFloat(cs1.fontSize),mt=/Atk/i.test(cs1.fontFamily)&&+cs1.fontWeight<=400?13:minT /* v2.08: text in the readable font (Atkinson 400) needs 13 px */;if(fs<mt-.01){const key=e.tagName+'.'+(e.className||'')+'@'+fs.toFixed(1);if(!seen.has(key)){seen.add(key);txt.push(key+' "'+n.nodeValue.trim().slice(0,18)+'"')}}}}
    for(const e of roots.flatMap(R=>[...R.querySelectorAll('button,select,input,textarea,a[href],[role=button],[data-tab],[data-lk],[data-ex],[data-hb],[data-act]')])){if(!vis(e))continue;if(e.tagName==='INPUT'&&e.type==='hidden')continue;const r=e.getBoundingClientRect();if(r.height<minB-.5){const key=e.tagName+'.'+(e.className||'')+' h'+Math.round(r.height);if(!seen.has(key)){seen.add(key);ctl.push(key+' "'+(e.textContent||e.value||'').trim().slice(0,14)+'"')}}}
    const de=document.documentElement,hs=Math.max(de.scrollWidth,document.body.scrollWidth)>innerWidth+1;
    const ar=app.getBoundingClientRect();const wide=[];
    for(const R of roots)for(const e of R.querySelectorAll('*')){if(!vis(e))continue;const r=e.getBoundingClientRect();if(r.right>innerWidth+1||r.left<-1){let sc=false;for(let a=e.parentElement;a;a=a.parentElement){if(a===R)break;const o=getComputedStyle(a).overflowX;if(o==='auto'||o==='scroll'||o==='hidden'){sc=true;break}}if(!sc&&wide.length<4)wide.push(e.tagName+'.'+(e.className||e.id||'')+' '+Math.round(r.left)+'..'+Math.round(r.right))}}
    const rc=e=>{if(!e)return null;const r=e.getBoundingClientRect();return[Math.round(r.left),Math.round(r.top),Math.round(r.right),Math.round(r.bottom)]},nv=shell?rc(document.getElementById('nav')):null,vw=shell?rc(document.getElementById('view')):null,ov=!!(nv&&vw&&nv[0]<vw[2]&&vw[0]<nv[2]&&nv[1]<vw[3]&&vw[1]<nv[3]);
    return{id:on&&on.id,shell,nv,vw,ov,txt,ctl,hs,app:[Math.round(ar.width),Math.round(ar.height)],cs:root.scrollWidth>root.clientWidth+1,wide}};
module.exports.MEAS=MEAS;
const SIZES=[['844x390',844,390],['390x844',390,844],['1180x820',1180,820],['820x1180',820,1180]];
const want=process.argv.slice(2);
const OPEN={
 home:`pp.openMenu()`,
 new:`pp.openMenu();pp.hmOpen('new')`,
 cust:`pp.openMenu();pp.HOME.cz.step='team';pp.openLook()`,
 custw:`pp.openMenu();pp.HOME.cz.step='ward';pp.openLook()`,
 custl:`pp.openMenu();pp.HOME.cz.step='lg';pp.openLook()`,
 custcol:`pp.openMenu();pp.HOME.cz.step='team';pp.openLook();document.querySelector('[data-csw=c]').click()`,
 custteam:`pp.openMenu();pp.HOME.cz.step='team';pp.openLook();document.querySelector('[data-czs=team]').click()`,
 exhtab:`pp.openMenu();pp.hmOpen('ex')`,
 hub:`pp.renderHub()`,
 stand:`pp.lgOpenStand()`,
 book:`pp.openBook()`,
 sheet:`pp.renderHub();document.querySelector('[data-fot="next:0"]').click()`,
 gset:`pp.openSet()`,
 coach:`pp.openCoach()`,
 look:`pp.openLook()`,
 help:`pp.openHelp()`,
 exh:`pp.openExh()`,
 hp:`pp.openMenu();pp.hpOpen(true)`,
 hpg:`pp.startGame();let g=0;while(pp.G().mode!=='presnap'&&g++<4000)pp.update(.2);pp.hpOpen()`,
 rp:`pp.openMenu();pp.rpOpen()`,
 gl:`pp.renderHub();pp.glOpen()`,
 cg:`pp.renderHub();pp.cgOpen('list','')`,
 bk:`pp.openMenu();pp.bkOpenImport()`,
 xp:`pp.startGame();let g=0;while(pp.G().mode!=='presnap'&&g++<4000)pp.update(.2);pp.xpOpen()`,
 gsq:`pp.renderHub();pp.gsAsk(()=>{})`,
 post:`window.__play(.4)`,
 half:`pp.startGame();let g=0;while(pp.G().mode!=='presnap'&&g++<4000)pp.update(.2);const G=pp.G();G.half=false;G.clock=G.qLen*2-1;pp.afterScore()`,
 pcs:`pp.startGame();let g=0;while(pp.G().mode!=='presnap'&&g++<4000)pp.update(.2);pp.openCalls()`,
 dcs:`pp.startGame();let g=0;while(pp.G().mode!=='presnap'&&g++<4000)pp.update(.2);pp.dcAsk(()=>{})`,
};
const GAMEY=['post','half','pcs','dcs','xp','hpg'];
Object.assign(module.exports,{SIZES,OPEN,GAMEY});
if(require.main===module)(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const out={};let bad=0;
 for(const [sn,W,H] of SIZES){
  const ctx=await b.newContext({viewport:{width:1180,height:820},hasTouch:true,isMobile:true,deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(f=>{const st=document.createElement('style');st.textContent="@font-face{font-family:'Press Start 2P';src:url("+f+") format('woff2')}";const add=()=>document.head.appendChild(st);if(document.head)add();else document.addEventListener('DOMContentLoaded',add)},FONT);await p.goto(IDX);await p.waitForTimeout(600);await p.evaluate(PAGE);if(!(await p.evaluate(()=>document.fonts.ready.then(()=>document.fonts.check("12px 'Press Start 2P'")&&[...document.fonts].some(f=>f.family.includes('Press')&&f.status==='loaded')))))console.log('FONT NOT LOADED');
  await p.evaluate(()=>{const pp=window.__pp;pp.lgNew(pp.lgMake('AUDIT LEAGUE','NFL'),3);window.__league(2);});await p.setViewportSize({width:W,height:H});await p.waitForTimeout(200);
  for(const k of Object.keys(OPEN)){ if(want.length&&!want.includes(k))continue;
   if(GAMEY.includes(k)){await p.setViewportSize({width:1180,height:820});await p.waitForTimeout(150)}
   const oe=await p.evaluate(([k,code])=>{const pp=window.__pp;['hp','rp','gl','cg','bk','xp','gsq'].forEach(i=>{const e=document.getElementById(i);if(e)e.classList.remove('on')});try{eval('(function(pp){'+code+'})')(pp)}catch(e){return String(e)}return ''},[k,OPEN[k]]);
   if(GAMEY.includes(k)){await p.setViewportSize({width:W,height:H});await p.waitForTimeout(250)}else await p.waitForTimeout(150);
   if(oe){console.log(sn,k,'OPEN ERR',oe);continue}
   const r=await p.evaluate(MEAS);
   out[sn+' '+k]=r;
   if(r.err){console.log(sn,k,'ERR',r.err);continue}
   const flag=r.txt.length||r.ctl.length||r.hs||r.cs||r.ov;if(flag)bad++;
   console.log((flag?'FLAG ':'ok   ')+sn+' '+k+' ['+r.id+'] app '+r.app.join('x')+' text<min:'+r.txt.length+' ctl<min:'+r.ctl.length+(r.hs?' PAGE-HSCROLL':'')+(r.cs?' SCREEN-HSCROLL':'')+(r.ov?' NAV-OVERLAPS-VIEW':'')+(r.shell?' shell nav '+r.nv.join(','):''));
   if(process.env.V){for(const t of (r.wide||[]))console.log('     W '+t);for(const t of r.txt.slice(0,12))console.log('     T '+t);for(const t of r.ctl.slice(0,12))console.log('     C '+t)}
   if(SH){await p.screenshot({path:SH+'/'+sn+'_'+k+'.png'})}
  }
  if(errs.length)console.log('page errors',errs.slice(0,3));await ctx.close()}
 await b.close();console.log(bad?bad+' flagged':'all clean')})();
