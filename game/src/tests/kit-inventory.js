/* v4.78 (#172 pass 1) KIT INVENTORY. usage: node kit-inventory.js [--md out.md] [--json out.json]
   Walks every screen, sheet, menu and dialog (the kit-sweep list plus CALL A PLAY at each level, CHECK, play info, defense pick, designer, training room,
   rating box, halftime, SAVES AND CODES, season end, MY LEAGUES, tutorial, HOW TO PLAY) at 844x390, 375x812 and 1180x820, light and dark (STANDARD),
   plus CASUAL and COACH at 844x390 dark for the words and the levels. On each screen every visible element is sorted into a kind (tabs, buttons, cards,
   headers, panels, sheets, fonts, colors) and named by its kit part, or UNKNOWN with its class signature.
   Static part (no browser): CSS rules that can never match (a class or id no JS or HTML writes), top-level functions nothing calls, settings rows no
   level shows. It reports; it never fails (the kit-sweep is the gate). */
const {chromium}=require('playwright'),fs=require('fs');const PP='/home/claude/pp',IDX=(process.argv.find(a=>/\.html$/.test(a)))||PP+'/index.html';
const arg=k=>{const i=process.argv.indexOf(k);return i>0?process.argv[i+1]:null};
const ENGINE_OWNED=new Set('st sl tn cn pbk brain hp dc gs op p2 p3 ps pd pc ro ors df dfo eng'.split(' ').map(x=>x+'.js'));   /* Gameplay's files: listed, never deleted by Build */
const LEAGUE_OWNED=new Set(['lg-drive.js','lg-std.js','lg-full.js']);
/* ---------- static ---------- */
const order=(fs.readFileSync(PP+'/build.sh','utf8').match(/cat (.*?) > index\.html/)||[,''])[1].split(/\s+/).filter(Boolean);
const cssF=order.filter(f=>f.endsWith('.css')),jsF=order.filter(f=>f.endsWith('.js')),htmlF=order.filter(f=>f.endsWith('.html'));
const src={};for(const f of order)src[f]=fs.readFileSync(PP+'/'+f,'utf8');
const nonCss=jsF.concat(htmlF).map(f=>src[f]).join('\n');
const wordIn=(t,s)=>new RegExp('(^|[^\\w-])'+t.replace(/[$]/g,'\\$')+'($|[^\\w-])').test(s);
const tokCache={};const esc=x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const built=t=>{for(let i=t.length-1;i>=1;i--){const p=t.slice(0,i),rest=t.slice(i);if(!(p.endsWith('-')||/^\d+$/.test(rest)))continue;if(new RegExp('[\'"`(\\s]'+esc(p)+'[\'"`]\\s*\\+|[\'"`(\\s]'+esc(p)+'\\$\\{').test(nonCss))return true}return false};   /* a class made by joining: 'k-'+kind, `u${n}` */
const tokLive=t=>t in tokCache?tokCache[t]:(tokCache[t]=wordIn(t,nonCss)||built(t));
/* CSS rules: walk the text, keep @media nesting (one level, as the files use) */
function cssRules(f,text){const out=[];const s=text.replace(/\/\*[\s\S]*?\*\//g,m=>' '.repeat(m.length));let i=0;
 const parse=(from,to,media)=>{let j=from;while(j<to){const o=s.indexOf('{',j);if(o<0||o>=to)break;const head=s.slice(j,o).trim();let d=1,k=o+1;while(k<to&&d){if(s[k]==='{')d++;else if(s[k]==='}')d--;k++}
  if(head.startsWith('@media')||head.startsWith('@supports'))parse(o+1,k-1,head);else if(!head.startsWith('@'))out.push({f,sel:head,media,bytes:k-j,line:s.slice(0,j).split('\n').length});j=k}};
 parse(0,s.length,null);return out}
const rules=[];for(const f of cssF)rules.push(...cssRules(f,src[f]));
const stripNot=s=>{let r='',d=0;for(let i=0;i<s.length;i++){if(s.startsWith(':not(',i)||s.startsWith(':has(',i)||s.startsWith(':is(',i)||s.startsWith(':where(',i)){d++;i=s.indexOf('(',i);continue}if(d&&s[i]==='(')d++;else if(d&&s[i]===')'){d--;continue}if(!d)r+=s[i]}return r};
const deadSel=sel=>{const t=stripNot(sel.replace(/\[[^\]]*\]/g,''));const toks=[...t.matchAll(/([.#])([A-Za-z_][\w-]*)/g)].map(m=>m[2]);const bad=toks.filter(x=>!tokLive(x));return bad};
const deadRules=[],partRules=[];
for(const r of rules){const parts=r.sel.split(/,(?![^(]*\))/).map(x=>x.trim()).filter(Boolean);const dead=parts.map(p=>({p,bad:deadSel(p)}));const nd=dead.filter(x=>x.bad.length);
 if(nd.length===parts.length)deadRules.push({f:r.f,line:r.line,bytes:r.bytes,sel:r.sel.slice(0,90),why:[...new Set(nd.flatMap(x=>x.bad))].slice(0,4).join(' ')});
 else if(nd.length)partRules.push({f:r.f,line:r.line,sel:nd.map(x=>x.p).join(', ').slice(0,90),why:[...new Set(nd.flatMap(x=>x.bad))].slice(0,4).join(' ')})}
/* top-level functions nothing calls (only the definition mentions the name) */
const deadFns=[];const allJs=jsF.map(f=>src[f]).join('\n');
for(const f of jsF){const re=/^(?:function\s+([A-Za-z_$][\w$]*)\s*\(|const\s+([A-Za-z_$][\w$]*)\s*=\s*(?:\([^)]*\)|[A-Za-z_$][\w$]*)\s*=>|const\s+([A-Za-z_$][\w$]*)\s*=\s*function)/gm;let m;
 while((m=re.exec(src[f]))){const n=m[1]||m[2]||m[3];const c=(allJs.match(new RegExp('(^|\\.\\.\\.|[^\\w$.])'+n.replace(/\$/g,'\\$')+'(?![\\w$])','g'))||[]).length;if(c<=1)deadFns.push({f,n,line:src[f].slice(0,m.index).split('\n').length,owner:ENGINE_OWNED.has(f)?'Gameplay':LEAGUE_OWNED.has(f)?'League':'Build'})}}
/* settings rows no level shows */
const deadSet=[...src['set.js'].matchAll(/\{id:'([\w.]+)'[^\n]*?if:\(\)=>false/g)].map(m=>m[1]);
/* ---------- walk ---------- */
const KIT_TABS='#sub,.setr,.glt[role=tablist],.ofxs,.kt-tabs,:is(.cc,.trnr,.pdwf):has(>button[aria-pressed])';
const recs=[];   /* {ctx, screen, kind, sig, kit} */
const words=new Map(),cssHit=new Set();
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const ctxs=[];for(const theme of['dark','light'])for(const vp of[{width:844,height:390},{width:375,height:812},{width:1180,height:820}])ctxs.push({theme,vp,style:'standard'});
 ctxs.push({theme:'dark',vp:{width:844,height:390},style:'casual'},{theme:'dark',vp:{width:844,height:390},style:'coach'});
 for(const C of ctxs){const tag=C.vp.width+'x'+C.vp.height+' '+C.theme+' '+C.style;
  const c=await b.newContext({viewport:C.vp});await c.addInitScript(o=>{if(!sessionStorage.getItem('clr')){localStorage.clear();sessionStorage.setItem('clr','1')}localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style',o.style);localStorage.setItem('pixelPigskin.theme',JSON.stringify({v:1,t:o.theme}));window.__INST=1},C);
  const p=await c.newPage();await p.goto('file://'+IDX);await p.waitForFunction(()=>window.__pp);
  const sels=[];for(const r of rules)for(const s of r.sel.split(/,(?![^(]*\))/))sels.push(s.trim());
  await p.evaluate(([KT,SELS,cas])=>{
   const clean=s=>s.replace(/::?(before|after|placeholder|marker|selection|-webkit-[\w-]+|-moz-[\w-]+|backdrop|first-letter|first-line)\b/g,'').replace(/:(hover|active|focus-visible|focus-within|focus|visited|link|checked|disabled|enabled|placeholder-shown|indeterminate|target)\b/g,'')||'*';
   window.__SEL=SELS.map(clean);window.__hit=new Set();
   window.__inv=(light)=>{const R=[],W=[];const vis=e=>{if(!e.getClientRects().length)return false;const cs=getComputedStyle(e);return cs.visibility!=='hidden'&&+cs.opacity>0};
    for(let i=0;i<__SEL.length;i++){if(__hit.has(i))continue;try{if(document.querySelector(__SEL[i]))__hit.add(i)}catch(e){__hit.add(i)}}
    const rgb=s=>{const m=String(s).match(/[\d.]+/g);return m?m.map(Number):[0,0,0,0]};const hex=c=>'#'+c.slice(0,3).map(v=>Math.round(v).toString(16).padStart(2,'0')).join('');
    const cls=e=>typeof e.className==='string'&&e.className.trim()?'.'+e.className.trim().split(/\s+/).filter(x=>!/^(on|sel|hide|open|act|cur|dim|l|r)$/.test(x)).slice(0,3).join('.'):'';
    const sig=e=>e.id&&!/^\w{0,2}\d+$/.test(e.id)?'#'+e.id+cls(e):e.tagName.toLowerCase()+cls(e);
    const fk=cs=>/press|start/i.test(cs.fontFamily)?'pixel':/atk/i.test(cs.fontFamily)?'regular':cs.fontFamily.split(',')[0].replace(/["']/g,'');
    const inGame=e=>!!e.closest('#app.gm')&&!e.closest('#pcs,#dcs,#gpl,#gpz,#half,#post,#pbp,.dcip,#ckm,.pdw');
    const kitBgs=['--c-card','--c-panel'].map(v=>{const d=document.createElement('div');d.style.background='var('+v+')';document.getElementById('app').appendChild(d);const c=rgb(getComputedStyle(d).backgroundColor);d.remove();return c}).concat([[251,248,241],[228,220,200]]);
    const seenGroups=new Set();
    for(const e of document.querySelectorAll('body *')){if(!vis(e)||e.closest('canvas,svg')||e.tagName==='CANVAS'||e.tagName==='SVG')continue;const r=e.getBoundingClientRect();if(r.width<2||r.height<2)continue;if(r.bottom<0||r.top>innerHeight*3)continue;
     {const cx=r.left+r.width/2,cy=r.top+r.height/2;if(cx>=0&&cy>=0&&cx<innerWidth&&cy<innerHeight){const t=document.elementFromPoint(cx,cy);if(t&&!e.contains(t)&&!t.contains(e)&&!(t.closest('label')&&t.closest('label')===e.closest('label')))continue}}
     const cs=getComputedStyle(e),game=inGame(e);
     /* TABS: a kit group, a role=tablist, or a row of 2+ sibling buttons with exactly one marked selected */
     const btns=[...e.children].filter(x=>x.tagName==='BUTTON'&&vis(x));
     if(btns.length>=2&&!seenGroups.has(e)){const selN=btns.filter(x=>x.classList.contains('on')||x.classList.contains('sel')||x.getAttribute('aria-selected')==='true'||x.getAttribute('aria-pressed')==='true').length;
      if(e.matches(KT)||e.getAttribute('role')==='tablist'||selN===1){seenGroups.add(e);R.push({k:'tabs',s:sig(e)+' ['+btns.length+']',kit:e.matches(KT),g:game})}}
     /* BUTTONS */
     if(e.tagName==='BUTTON'||e.classList.contains('btn')){const inTabs=e.parentElement&&seenGroups.has(e.parentElement);if(!inTabs){const bg=rgb(cs.backgroundColor),yel=bg[0]>230&&bg[1]>190&&bg[2]<80&&(bg.length<4||bg[3]>.5);
       const part=e.classList.contains('btn')?(e.classList.contains('xs')?'quiet (.btn.xs)':e.classList.contains('alt')?'secondary (.btn.alt)':'primary (.btn)'):null;
       R.push({k:'buttons',s:(part||sig(e))+' | '+fk(cs)+(yel?' | yellow':''),kit:!!part||(fk(cs)==='regular'&&!yel),g:game})}}
     /* HEADERS */
     if(/^H[1-4]$/.test(e.tagName)||e.classList.contains('sth')||e.classList.contains('hd'))R.push({k:'headers',s:sig(e)+' | '+fk(cs)+' '+Math.round(parseFloat(cs.fontSize))+'px',kit:e.classList.contains('sth')||e.tagName==='H1'||(/^H[34]$/.test(e.tagName)&&fk(cs)==='pixel'&&Math.round(parseFloat(cs.fontSize))===12),g:game});
     /* CARDS and PANELS: a box with its own background or outline */
     if(!/^(BUTTON|H1|H2|H3|H4|SPAN|B|I|SMALL|LABEL|INPUT|SELECT|OPTION|SUMMARY|A)$/.test(e.tagName)&&r.width*r.height>4000){const bg=rgb(cs.backgroundColor);const own=(bg.length<4||bg[3]>.5)||(cs.boxShadow!=='none'&&/inset/.test(cs.boxShadow))||parseFloat(cs.borderTopWidth)>0;
      if(own&&!e.matches('#app,#view,#shell,#top,#nav,.screen,#ttl')){const pos=cs.position;const big=r.width*r.height>innerWidth*innerHeight*.45;
       if((pos==='fixed'||pos==='absolute')&&big)R.push({k:'sheets',s:sig(e)+' | '+(light&&(bg.length<4||bg[3]>.5)&&(.2126*bg[0]+.7152*bg[1]+.0722*bg[2])<60?'DARK in light':'ok'),kit:false,g:game});
       else if(!big){const isCard=e.matches('.card,.kt-card,.ofbig,.pcard,[data-pb],[data-go],.hsk,.ssc,.tdc')||e.style.cursor==='pointer'||cs.cursor==='pointer';
        const kitBg=kitBgs.some(k=>k.length>=3&&bg.slice(0,3).every((v,i)=>Math.abs(v-k[i])<3));
        R.push({k:isCard?'cards':'panels',s:sig(e)+' | r'+Math.round(parseFloat(cs.borderTopLeftRadius))+' | '+(bg.length<4||bg[3]>.5?hex(bg):'clear'),kit:kitBg||e.matches('.kt-card,.ofbig,.kti-b,.kt-empty'),g:game})}}}
     /* FONTS and COLORS: elements with their own text */
     const own=[...e.childNodes].filter(n=>n.nodeType===3&&n.textContent.trim().length>1);
     if(own.length&&!game){R.push({k:'fonts',s:fk(cs)+' '+Math.round(parseFloat(cs.fontSize))+'px '+(+cs.fontWeight>=700?'bold':'regular'),kit:/^(pixel|regular)$/.test(fk(cs))});R.push({k:'colors',s:'text '+hex(rgb(cs.color)),kit:true});
      const t=own.map(n=>n.textContent).join(' ').replace(/\s+/g,' ').trim();
      if(/[A-Za-z)] - [A-Za-z0-9(]|[0-9)] - [A-Za-z(]/.test(t.replace(/\b\d+ - \d+\b/g,'#')))W.push('SEPARATOR " - " | '+sig(e)+' | '+t.slice(0,70));
      if(fk(cs)!=='pixel'&&!/^(BUTTON|H1|H2|H3|H4|LABEL|SUMMARY|TH)$/.test(e.tagName)&&!e.closest('button,h1,h2,h3,summary')&&t.split(' ').length>=6&&t===t.toUpperCase()&&/[A-Z]{3}/.test(t))W.push('ALL-CAPS BODY | '+sig(e)+' | '+t.slice(0,70));
      if(cas&&/\b(Cover \d|Tampa ?2|man coverage|zone|HOT|BULLET|CK|nickel|dime|blitz)\b/.test(t))W.push('CASUAL JARGON | '+sig(e)+' | '+t.slice(0,70));
      const nm=t.match(/\b(EXHIBITION|CALL PLAY|ALL PLAYS|STARTER PLAYS?|OPTIONS MENU)\b/);if(nm)W.push('OLD NAME "'+nm[1]+'" | '+sig(e)+' | '+t.slice(0,70))}
     if(!game&&r.width*r.height>4000){const bg=rgb(cs.backgroundColor);if(bg.length<4||bg[3]>.5)R.push({k:'colors',s:'background '+hex(bg),kit:true})}}
    return{R,W}};
   window.__hits=()=>[...__hit];},[KIT_TABS,sels,C.style==='casual']);
  const step=async(name,fn,arg)=>{try{await p.evaluate(fn,arg)}catch(e){recs.push({ctx:tag,scr:name,k:'step',s:'STEP FAILED: '+String(e.message||e).slice(0,80),kit:false});return}await p.waitForTimeout(280);
   const r=await p.evaluate(l=>window.__inv(l),C.theme==='light');for(const x of r.R)recs.push({ctx:tag,scr:name,k:x.k,s:x.s,kit:x.kit,g:x.g});
   for(const w of r.W){const k=w.split(' | ').slice(0,2).join(' | ');if(!words.has(k))words.set(k,{scr:new Set(),ex:w.split(' | ').slice(2).join(' | '),n:0});const o=words.get(k);o.scr.add(name);o.n++}};
  await step('HOME',()=>window.__pp.ttlShow(true));
  for(const k of['lg','pb','help','set'])await step('HOME > '+k.toUpperCase(),k=>{const pp=window.__pp;if(k==='lg'){pp.hmOpen('lg');return}if(k==='pb')pp.hmOpen('help');else pp.ttlShow(true);const b=document.querySelector(k==='pb'?'[data-htp=book]':'#ttl [data-tt="'+k+'"]');if(!b)throw new Error('no '+k);b.click()},k);
  await step('league hub',()=>{const pp=window.__pp;const d=pp.stdDraft('INVENTORY',undefined,false);pp.stdNew(d,1);window.__id=pp.S().id;pp.hmPlay(window.__id)});
  await step('HOME with a league',()=>window.__pp.ttlShow(true));
  const gos=await p.evaluate(()=>{window.__pp.hmPlay(window.__id);return[...document.querySelectorAll('#hub [data-go]')].filter(x=>x.offsetParent).map(x=>x.dataset.go)});
  for(const g of gos){await step('hub > '+g,g=>{const pp=window.__pp;pp.hmPlay(window.__id);const b=[...document.querySelectorAll('#hub [data-go]')].find(x=>x.dataset.go===g);if(!b)throw new Error('no '+g);b.click()},g);
   const subs=await p.evaluate(()=>[...document.querySelectorAll('.screen.on #sub>button,.screen.on .kt-tabs>button')].filter(x=>x.offsetParent&&!x.classList.contains('on')).map((x,i)=>i).slice(0,4));
   for(const i of subs)await step('hub > '+g+' > tab '+(i+2),i=>{const bs=[...document.querySelectorAll('.screen.on #sub>button,.screen.on .kt-tabs>button')].filter(x=>x.offsetParent&&!x.classList.contains('on'));if(bs[i])bs[i].click()},i)}
  await step('MY LEAGUES',()=>window.__pp.openMenu());
  await step('settings',()=>{const pp=window.__pp;pp.hmPlay(window.__id);pp.openSet()});
  await step('SAVES AND CODES',()=>{const pp=window.__pp;pp.saveNow();pp.cgShow('list')});
  await step('how to play',()=>{try{document.getElementById('cg').classList.remove('on')}catch(e){}window.__pp.openHelp()});
  await step('training room',()=>window.__pp.trnOpen());
  await step('play designer',()=>{const pp=window.__pp;try{document.getElementById('trno').remove()}catch(e){}pp.hmPlay(window.__id);pp.openDesigner()});
  await step('playbook',()=>{const pp=window.__pp;try{pp.closeDesigner()}catch(e){}pp.hmPlay(window.__id);pp.openBook()});
  await step('season end',()=>{const pp=window.__pp;pp.hmPlay(window.__id);const S=pp.S();let g=0;while(!S.over&&g++<40)pp.lgSimMine();pp.showSeasonEnd()});
  await step('QUICK PLAY game',async()=>{const pp=window.__pp;pp.ttlShow(true);pp.xhQuick();await new Promise(r=>setTimeout(r,400));const G=pp.G();if(G&&G.mode==='kickoff')pp.kickDeep()});
  await p.waitForTimeout(2000);
  await step('game field (presnap)',async()=>{const pp=window.__pp;for(let i=0;i<40&&pp.G()&&pp.G().mode!=='presnap';i++){if(pp.G().bn)pp.G().bn.left=0;await new Promise(r=>setTimeout(r,120))}});
  for(const lv of['SIMPLE','BASIC','ADVANCED'])await step('CALL A PLAY ('+lv+')',lv=>{const pp=window.__pp;try{pp.closeCalls()}catch(e){}try{pp.ofxLv&&pp.ofxLv(lv)}catch(e){}localStorage.setItem('pixelPigskin.ofx',lv);const S=pp.S&&pp.S();if(S)S.ofx=lv;pp.openCalls()},lv);
  if(C.style!=='casual')await step('play info',()=>{const pp=window.__pp;localStorage.setItem('pixelPigskin.ofx','BASIC');const S=pp.S&&pp.S();if(S)S.ofx='BASIC';try{pp.closeCalls()}catch(e){}try{pp.ofxLv&&pp.ofxLv('BASIC')}catch(e){}pp.openCalls();const b=document.querySelector('#pcs .dci');if(!b)throw new Error('no (i)');b.click()});
  if(C.style!=='casual')await step('CHECK menu',async()=>{document.querySelectorAll('.dcip').forEach(x=>x.remove());const pp=window.__pp;try{pp.closeCalls()}catch(e){}await new Promise(r=>setTimeout(r,300));const c=document.getElementById('bChk');if(!c||c.classList.contains('hide'))throw new Error('no CHECK');c.click()});
  await step('defense pick',()=>{const pp=window.__pp;pp.dcAsk(true)});
  await step('halftime',()=>{const pp=window.__pp;try{document.getElementById('dcs').classList.remove('on')}catch(e){}pp.showHalf()});
  await step('game over + rating box',async()=>{const pp=window.__pp;try{document.getElementById('half').classList.remove('on')}catch(e){}pp.endGame();await new Promise(r=>setTimeout(r,200))});
  await step('tutorial',()=>{const pp=window.__pp;pp.ttlShow(true);pp.tutGo()});
  for(const h of await p.evaluate(()=>window.__hits()))cssHit.add(h);
  await c.close()}
 await b.close();
 /* ---------- report ---------- */
 const md=[];const L=s=>md.push(s);const now=new Date().toISOString().slice(0,10);
 const kinds=['tabs','buttons','cards','headers','panels','sheets','fonts','colors'];
 const sumOf=k=>{const m=new Map();for(const r of recs.filter(r=>r.k===k)){const x=m.get(r.s)||{n:0,scr:new Set(),kit:r.kit,g:false};x.n++;x.scr.add(r.scr);x.g=x.g||r.g;m.set(r.s,x)}return[...m.entries()].sort((a,b)=>b[1].scr.size-a[1].scr.size||b[1].n-a[1].n)};
 const counts={};
 L('# Pixel Pigskin cleanup inventory (#172 pass 1, '+now+', '+ (process.env.PPV||'v4.78') +')');L('');
 L('Made by tests/kit-inventory.js: 6 walks (844x390, 375x812, 1180x820 × dark, light; STANDARD) and 2 more at 844x390 dark (CASUAL, COACH). "Places" = screens where the variant shows; "seen" = times counted over all walks. Kit = it is a kit part (css-kit.css); UNKNOWN = one-off. The game field\'s own controls are listed but marked (game).');L('');
 L('## Counts');L('');L('| Kind | Variants | Kit | UNKNOWN |');L('|---|---|---|---|');
 for(const k of kinds){const s=sumOf(k);const u=s.filter(([,x])=>!x.kit).length;counts[k]={v:s.length,u};L('| '+k+' | '+s.length+' | '+(s.length-u)+' | '+u+' |')}
 L('');L('Static: '+deadRules.length+' CSS rules that can never match ('+(deadRules.reduce((a,r)=>a+r.bytes,0)/1024).toFixed(1)+' KB), '+partRules.length+' rules with a dead selector in a list, '+deadFns.length+' functions nothing calls ('+deadFns.filter(x=>x.owner==='Build').length+' in Build files), '+deadSet.length+' settings rows no level shows, '+words.size+' word-list breakers; CSS selectors never matched on the walk: '+(rules.reduce((a,r)=>a+r.sel.split(/,(?![^(]*\))/).length,0)-cssHit.size)+' of '+rules.reduce((a,r)=>a+r.sel.split(/,(?![^(]*\))/).length,0)+' (candidates only: online, linked leagues, HQ and rare states are not walked).');
 const steps=recs.filter(r=>r.k==='step');if(steps.length){L('');L('Walk steps that failed: '+[...new Set(steps.map(r=>r.ctx+' '+r.scr+': '+r.s))].join('; '))}
 for(const k of kinds){const s=sumOf(k);L('');L('## '+k[0].toUpperCase()+k.slice(1)+' ('+s.length+' variants, '+s.filter(([,x])=>!x.kit).length+' UNKNOWN)');L('');L('| Variant | Part | Places | Seen | Where |');L('|---|---|---|---|---|');
  for(const[sg,x]of s.slice(0,k==='fonts'||k==='colors'?40:120))L('| `'+sg.replace(/\|/g,'/')+'` | '+(x.kit?'kit':'UNKNOWN')+(x.g?' (game)':'')+' | '+x.scr.size+' | '+x.n+' | '+[...x.scr].slice(0,5).join(', ')+(x.scr.size>5?' …':'')+' |');
  if(s.length>120)L('| … '+(s.length-120)+' more | | | | |')}
 L('');L('## Kit-sweep findings');L('');L('See `node tests/kit-sweep.js` (tests/kit-sweep-known.txt holds the known ones).');
 L('');L('## Word-list breakers ('+words.size+')');L('');for(const[w,o]of[...words.entries()].sort())L('- '+w+' | e.g. "'+o.ex+'" (seen '+o.n+', on: '+[...o.scr].slice(0,4).join(', ')+')');
 L('');L('## CSS rules that can never match ('+deadRules.length+')');L('');L('A class or id in the selector is written by no JS or HTML. Safe to delete (pass 3).');L('');L('| File:line | Bytes | Selector | Missing |');L('|---|---|---|---|');
 for(const r of deadRules)L('| '+r.f+':'+r.line+' | '+r.bytes+' | `'+r.sel.replace(/\|/g,'/')+'` | '+r.why+' |');
 L('');L('## Rules with a dead selector inside a list ('+partRules.length+')');L('');for(const r of partRules.slice(0,200))L('- '+r.f+':'+r.line+' `'+r.sel.replace(/\|/g,'/')+'` ('+r.why+')');
 L('');L('## Functions nothing calls ('+deadFns.length+')');L('');L('Only the definition names them. Build deletes its own (pass 3); Gameplay and League files are listed for their owners.');L('');
 for(const o of['Build','Gameplay','League']){const xs=deadFns.filter(x=>x.owner===o);if(xs.length)L('- **'+o+'** ('+xs.length+'): '+xs.map(x=>x.n+' ('+x.f+':'+x.line+')').join(', '))}
 L('');L('## Settings rows no level shows ('+deadSet.length+')');L('');for(const s of deadSet)L('- '+s);
 const out=arg('--md');if(out)fs.writeFileSync(out,md.join('\n')+'\n');
 const js=arg('--json');if(js)fs.writeFileSync(js,JSON.stringify({counts,deadRules,partRules,deadFns,deadSet,words:[...words.keys()],steps:steps.map(r=>r.ctx+' '+r.scr+' '+r.s)},null,1));
 console.log('INVENTORY: '+kinds.map(k=>k+' '+counts[k].v+'/'+counts[k].u+'?').join(', ')+'; dead CSS rules '+deadRules.length+', dead fns '+deadFns.length+' (Build '+deadFns.filter(x=>x.owner==='Build').length+'), dead settings '+deadSet.length+', words '+words.size+', failed steps '+new Set(steps.map(r=>r.scr)).size);
 process.exit(0)})().catch(e=>{console.log('FAIL kit-inventory: '+e.stack);process.exit(1)});
