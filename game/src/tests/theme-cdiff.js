/* #198 THEME REFEREE (v5.01): computed colours of every element on the 29 look screens, dark and light, 3 sizes. Stricter than look.js (it names the element).
   node theme-cdiff.js snap <index.html> a.json   (once on the old build, once on the new)   then   node theme-cdiff.js diff a.json b.json  ->  'CDIFF: none changed' */
const fs=require('fs');
if(process.argv[2]==='diff'){const A=JSON.parse(fs.readFileSync(process.argv[3])),B=JSON.parse(fs.readFileSync(process.argv[4]));let n=0;const by={};
 for(const k of Object.keys(A)){const[sc,th,w]=k.split('|');const a=A[k],b=B[k]||{};
  for(const e of Object.keys(a)){if(e==='__n')continue;const x=a[e],y=b[e];if(!y){continue}for(const p of Object.keys(x))if(x[p]!==y[p]){const el=e.replace(/#\d+(::|$)/,'$1').split('>').slice(-2).join('>');const key=th+' '+el+' '+p+': '+x[p]+' -> '+y[p];by[key]=by[key]||{n:0,sc:new Set()};by[key].n++;by[key].sc.add(sc+'@'+w);n++}}}
 const ks=Object.keys(by).sort((p,q)=>by[q].n-by[p].n);for(const k of ks.slice(0,+(process.env.MAX||40)))console.log(by[k].n+'x '+k.slice(0,200)+'  ['+[...by[k].sc].slice(0,3).join(',')+(by[k].sc.size>3?',+'+(by[k].sc.size-3):'')+']');console.log('CDIFF:',n?n+' differences ('+ks.length+' kinds)':'none changed');process.exit(0)}
const {chromium}=require('playwright');
const path=require('path');
/* the look screens, read from look.js so the two never drift */
const _src=fs.readFileSync(path.join(__dirname,'look.js'),'utf8');const SCREENS=new Function(_src.slice(_src.indexOf('const LG='),_src.indexOf('(async()=>{'))+';return SCREENS')();
const IDX=process.argv[3],OUT=process.argv[4];
const PROPS=['color','background-color','background-image','border-top-color','border-right-color','border-bottom-color','border-left-color','border-top-style','border-top-width','box-shadow','outline-color','outline-style','outline-width','outline-offset','text-shadow','fill','stroke','opacity','filter','caret-color','text-decoration-color','accent-color'];
const init=([sty,th])=>{try{localStorage.clear()}catch(e){}localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style',sty);localStorage.setItem('pixelPigskin.theme',JSON.stringify({v:1,t:th}));localStorage.setItem('pixelPigskin.sound','0');
 let k=20261214;Math.random=()=>{k=(Math.imul(k,1664525)+1013904223)>>>0;return k/4294967296};const T=Date.UTC(2026,11,14,23,0,0);let dn=0;const D=Date;
 window.Date=class extends D{constructor(...a){if(a.length)super(...a);else super(T+dn)}static now(){return T+dn}};window.__INST=1;
 document.addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent='*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}';document.head.appendChild(s)})};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--font-render-hinting=none','--disable-gpu']});const R={};
 const one=async(nm,sty,steps,th,w,h)=>{const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,reducedMotion:'reduce'});await c.addInitScript(init,[sty,th]);const p=await c.newPage();
   try{await p.goto('file://'+IDX);await p.waitForFunction(()=>window.__pp,null,{timeout:30000});await p.evaluate(`(async()=>{const pp=window.__pp,W=ms=>new Promise(r=>setTimeout(r,ms));${steps};await W(450)})()`);await p.waitForTimeout(150)}catch(e){}
   R[nm+'|'+th+'|'+w]=await p.evaluate((PROPS)=>{const o={};const all=[...document.querySelectorAll('*')];o.__n=0;all.forEach((el,i)=>{if(el.closest('svg')&&el.tagName!=='svg'&&!/path|rect|circle|line|polygon|text/.test(el.tagName))return;
    let sig='',x=el;for(let d=0;x&&d<4;d++,x=x.parentElement)sig=(x.tagName.toLowerCase()+(x.id?'#'+x.id:'')+(typeof x.className==='string'&&x.className?'.'+x.className.trim().split(/\s+/).slice(0,2).join('.'):''))+(sig?'>'+sig:'');const cnt=(o.__c=o.__c||{});cnt[sig]=(cnt[sig]||0)+1;const nm=sig+'#'+cnt[sig];
    for(const ps of[null,'::before','::after']){const cs=getComputedStyle(el,ps);if(ps&&cs.content==='none')continue;const v={};for(const p of PROPS)v[p]=cs.getPropertyValue(p);for(const sd of['top','right','bottom','left'])if(cs.getPropertyValue('border-'+sd+'-style')==='none'||cs.getPropertyValue('border-'+sd+'-width')==='0px')v['border-'+sd+'-color']='-';if(v['outline-style']==='none'){v['outline-color']='-';v['outline-width']='-';v['outline-offset']='-'};o[nm+(ps||'')]=v}});delete o.__c;return o},PROPS);await c.close()};
 const jobs=[];for(const[nm,sty,,steps]of SCREENS)for(const th of['dark','light'])jobs.push([nm,sty,steps,th]);
 const sizes=(process.env.SIZES||'844x390').split(',').map(s=>s.split('x').map(Number));
 const Q=[];for(const[w,h]of sizes)for(const j of jobs)Q.push([...j,w,h]);let qi=0;
 await Promise.all([0,1,2,3,4,5].map(async()=>{while(qi<Q.length){const j=Q[qi++];await one(...j)}}));
 fs.writeFileSync(OUT,JSON.stringify(R));await b.close();console.log('snap',Object.keys(R).length)})();
