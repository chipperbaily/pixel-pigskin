/* #198 THEME DUMP (v5.01): for every html.lt rule part, on each look screen (844x390, dark + light), the elements it matches, each property's light and dark computed value, and which base rule wins in dark (via CDP).
   Use it to plan stage 2: the dark winner is the rule to point at a colour name. for every html.lt rule part, on each look screen (844x390, dark + light), the elements it matches,
   each property's light and dark computed value, and which base rule wins in dark (via CDP). usage: node dump.js [index.html] [out.json] [w h] */
const {chromium}=require('playwright');
const fs=require('fs'),path=require('path');
/* the look screens, read from look.js so the two never drift */
const _src=fs.readFileSync(path.join(__dirname,'look.js'),'utf8');const SCREENS=new Function(_src.slice(_src.indexOf('const LG='),_src.indexOf('(async()=>{'))+';return SCREENS')();

const IDX=process.argv[2]||'/home/claude/pp/index.html',OUT=process.argv[3]||'/tmp/theme-dump.json';
const VW=+(process.argv[4]||844),VH=+(process.argv[5]||390);
const ONLY=process.env.ONLY?process.env.ONLY.split(','):null;
const init=([sty,th])=>{try{localStorage.clear()}catch(e){}localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style',sty);localStorage.setItem('pixelPigskin.theme',JSON.stringify({v:1,t:th}));localStorage.setItem('pixelPigskin.sound','0');
 let k=20261214;Math.random=()=>{k=(Math.imul(k,1664525)+1013904223)>>>0;return k/4294967296};const T=Date.UTC(2026,11,14,23,0,0);let dn=0;const D=Date;
 window.Date=class extends D{constructor(...a){if(a.length)super(...a);else super(T+dn)}static now(){return T+dn}};window.__INST=1;
 document.addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent='*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}';document.head.appendChild(s)})};
/* in the page: list the light rule parts, the matched elements (by index in document.all) and their computed values */
const COLLECT=(theme)=>{const out=[];let ri=0;const all=[...document.querySelectorAll('*')];
 const longs=(st)=>{const r=[];for(let i=0;i<st.length;i++)r.push(st[i]);return r};
 const walk=(rules)=>{for(const r of rules){if(r.cssRules&&!(r instanceof CSSStyleRule)){walk(r.cssRules);continue}
  if(!(r instanceof CSSStyleRule))continue;if(!/html\.lt/.test(r.selectorText))continue;const me=ri++;
  const props=longs(r.style).filter(p=>!p.startsWith('--')),vars=longs(r.style).filter(p=>p.startsWith('--'));
  /* split the selector list at top level commas */
  const parts=[];let d=0,cur='';for(const ch of r.selectorText){if(ch==='('||ch==='[')d++;if(ch===')'||ch===']')d--;if(ch===','&&!d){parts.push(cur.trim());cur=''}else cur+=ch}parts.push(cur.trim());
  const P=[];for(const sel of parts){if(!/html\.lt/.test(sel)){P.push({sel,skip:'no html.lt'});continue}
   let q=theme==='light'?sel:sel.replace(/html\.lt/g,'html'),pseudo=null;const m=q.match(/(::?(before|after|placeholder|-webkit-[a-z-]+|-moz-[a-z-]+))$/);if(m){pseudo=m[1];q=q.slice(0,-m[1].length)}
   /* drop state pseudo-classes we can't see on a still picture */
   if(/:(hover|focus-visible|focus|active)\b/.test(q)){P.push({sel,skip:'state'});continue}
   let els=[];try{els=[...document.querySelectorAll(q)]}catch(e){P.push({sel,skip:'bad: '+e.message});continue}
   const E=els.map(el=>{const cs=getComputedStyle(el,pseudo&&/before|after/.test(pseudo)?pseudo:null),v={};for(const p of props)v[p]=cs.getPropertyValue(p);return{i:all.indexOf(el),tag:el.tagName.toLowerCase()+(el.id?'#'+el.id:'')+(el.className&&typeof el.className==='string'?'.'+el.className.trim().split(/\s+/).join('.'):''),v}});
   P.push({sel,pseudo,els:E})}
  out.push({ri:me,text:r.cssText.slice(0,600),props,vars,parts:P})}};
 for(const s of document.styleSheets){try{walk(s.cssRules)}catch(e){}}return out};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--font-render-hinting=none','--disable-gpu']});
 const RES={};const t0=Date.now();
 for(const[nm,sty,,steps]of SCREENS){if(ONLY&&!ONLY.includes(nm))continue;RES[nm]={};
  for(const th of['dark','light']){const c=await b.newContext({viewport:{width:VW,height:VH},deviceScaleFactor:1,reducedMotion:'reduce'});
   await c.addInitScript(init,[sty,th]);const p=await c.newPage();let err='';
   try{await p.goto('file://'+IDX);await p.waitForFunction(()=>window.__pp,null,{timeout:30000});
    await p.evaluate(`(async()=>{const pp=window.__pp,W=ms=>new Promise(r=>setTimeout(r,ms));${steps};await W(450)})()`);await p.waitForTimeout(250)}catch(e){err=String(e.message).slice(0,120)}
   const rules=await p.evaluate(COLLECT,th);
   if(th==='dark'){/* winners via CDP for each (element, longhand) */
    const s=await c.newCDPSession(p);await s.send('DOM.enable');await s.send('CSS.enable');const doc=await s.send('DOM.getDocument',{depth:-1});
    /* node ids for document.all order */
    const ids=[];const visit=n=>{if(n.nodeType===1){ids.push(n.nodeId)}for(const ch of(n.children||[]))visit(ch);if(n.contentDocument)0};
    /* querySelectorAll('*') order = document order of elements excluding the html? includes html. children walk from root */
    visit(doc.root);const cache={};
    const winner=async(idx,prop,pseudo)=>{const nid=ids[idx];if(nid==null)return null;const key=nid+'|'+(pseudo||'');
     let m=cache[key];if(!m){try{m=await s.send('CSS.getMatchedStylesForNode',{nodeId:nid})}catch(e){return{err:String(e.message)}}cache[key]=m}
     const pick=(rules,inl)=>{let best=null;/* important wins, then later rules */
      for(const imp of[true,false]){if(inl&&imp){const q=inl.cssProperties.filter(x=>x.name===prop&&!!x.important===imp);if(q.length)return{sel:'[inline style]',val:q[q.length-1].value,imp,decl:inl.cssText}}
       for(let i=rules.length-1;i>=0;i--){const r=rules[i].rule;if(r.origin==='user-agent')continue;const q=r.style.cssProperties.filter(x=>x.name===prop&&!!x.important===imp&&x.parsedOk!==false);if(q.length){return{sel:r.selectorList.text,val:q[q.length-1].value,imp,decl:r.style.cssText}}}
       if(inl&&!imp){const q=inl.cssProperties.filter(x=>x.name===prop);if(q.length)return{sel:'[inline style]',val:q[q.length-1].value,decl:inl.cssText}}}
      return null};
     let rules=m.matchedCSSRules||[];if(pseudo){const pe=(m.pseudoElements||[]).find(x=>'::'+x.pseudoType===pseudo.replace(/^:+/,'::'));rules=pe?pe.matches:[]}
     let w=pick(rules,pseudo?null:m.inlineStyle);if(w)return w;
     /* inherited */
     for(let k=0;k<(m.inherited||[]).length;k++){const h=m.inherited[k];const ww=pick(h.matchedCSSRules||[],h.inlineStyle);if(ww){ww.inh=k+1;return ww}}
     return{sel:'(none)'}};
    for(const R of rules)for(const P of R.parts)if(P.els)for(const E of P.els){E.w={};for(const pr of R.props)E.w[pr]=await winner(E.i,pr,P.pseudo&&/before|after/.test(P.pseudo)?P.pseudo:null)}}
   RES[nm][th]={err,rules};await c.close()}
  process.stderr.write(nm+' '+Math.round((Date.now()-t0)/1000)+'s\n')}
 fs.writeFileSync(OUT,JSON.stringify(RES));await b.close()})();
