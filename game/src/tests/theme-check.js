/* #198 THEME CHECK (v5.01): the light theme only sets colour names. Counts the html.lt selectors in the screen CSS that sit OUTSIDE a variable block
   (a variable block is a rule whose declarations are all custom properties, --name:value) and fails if the count is above the baseline.
   Stage 1 (v5.01) leaves the baseline below; stage 2 brings it to 0. usage: node theme-check.js [--list]
   v5.03: also counts the colour literals (#hex, rgb(), rgba()) in the screen CSS and the JS-drawn colour lists; it fails if there are more than COLOUR_BASE: a new colour gets a name. */
const fs=require('fs'),path=require('path');
const BASE=+(process.env.THEME_BASE||0);   /* v5.03 (#198 stage 2): none allowed; the light theme sets colour names (and outlines) only */
const DIR=path.join(__dirname,'..'),FILES=['css-menus.css','css-game.css','css-light.css','css-later.css','css-kit.css','head.html','head-body.html'];
const LIST=process.argv.includes('--list');let total=0,rules=0;const per={};
for(const f of FILES){const p=path.join(DIR,f);if(!fs.existsSync(p))continue;let s=fs.readFileSync(p,'utf8').replace(/\/\*[\s\S]*?\*\//g,m=>m.replace(/[^\n]/g,' '));
 if(/\.html$/.test(f)){s=(s.match(/<style[^>]*>[\s\S]*?<\/style>/g)||[]).join('\n')}
 let n=0;const walk=(t)=>{let i=0;while(i<t.length){const o=t.indexOf('{',i);if(o<0)break;const sel=t.slice(i,o).trim();let d=1,j=o+1;while(j<t.length&&d){if(t[j]==='{')d++;else if(t[j]==='}')d--;j++}
   const body=t.slice(o+1,j-1);if(/^@/.test(sel)){walk(body)}else if(/html\.(lt|rt)/.test(sel)){   /* v5.07: the RETRO theme (html.rt) too */
    const decls=body.split(';').map(x=>x.trim()).filter(Boolean),vars=decls.every(x=>x.startsWith('--')||/^outline(-color|-offset|-width|-style)?\s*:/.test(x));   /* v5.03 (#218): a light-only outline (the button edge and the focus ring; dark has none to name) is allowed next to the variables */
    if(!vars){const parts=[];let dd=0,cur='';for(const ch of sel){if(ch==='('||ch==='[')dd++;if(ch===')'||ch===']')dd--;if(ch===','&&!dd){parts.push(cur);cur=''}else cur+=ch}parts.push(cur);
     const k=parts.filter(x=>/html\.(lt|rt)/.test(x)).length;n+=k;rules++;if(LIST)console.log(f+':'+(s.slice(0,i).split('\n').length)+'  '+k+'  '+sel.replace(/\s+/g,' ').slice(0,140))}}
   i=j}};walk(s);per[f]=n;total+=n}
console.log('theme-check: '+total+' html.lt selectors outside the variable blocks in '+rules+' rules ('+Object.entries(per).filter(e=>e[1]).map(e=>e[0]+' '+e[1]).join(', ')+'); baseline '+BASE);
/* v5.03 (#198 3): no new hard-coded colours in the screen CSS. A colour literal (#hex, rgb(), rgba(), hsl()) that is not a colour name's own value (a --name: declaration) and not a fallback inside var() is counted;
   the count may only go down. A new colour gets a name in css-light.css (:root dark, html.lt light) and the screen rule reads var(--name). */
const COLOUR_BASE=+(process.env.COLOUR_BASE||366);let lit=0;const litPer={};
for(const f of FILES){const p=path.join(DIR,f);if(!fs.existsSync(p))continue;let t=fs.readFileSync(p,'utf8').replace(/\/\*[\s\S]*?\*\//g,'');if(/\.html$/.test(f))t=(t.match(/<style[^>]*>[\s\S]*?<\/style>/g)||[]).join('\n');
 t=t.replace(/--[\w-]+\s*:[^;}]*/g,'');for(let k=0;k<4;k++)t=t.replace(/var\(--[\w-]+\s*,([^()]|\([^()]*\))*\)/g,'');
 const n=(t.match(/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/g)||[]).length;litPer[f]=n;lit+=n}
console.log('theme-check: '+lit+' hard-coded colours in the screen CSS ('+Object.entries(litPer).filter(e=>e[1]).map(e=>e[0]+' '+e[1]).join(', ')+'); baseline '+COLOUR_BASE);
if(lit>COLOUR_BASE){console.log('THEME-CHECK FAIL: '+(lit-COLOUR_BASE)+' new hard-coded colour(s) in the screen CSS: give each a name (css-light.css) and read var(--name).');process.exit(1)}
/* v5.03 (#198 item 5): the field and the play drawings read FPAL (p1.js): the turf, line and route colours are written nowhere else in the game code */
{const FIELD=/#2e7d32|#2a7030|#1c4a24|#4aa3ff|#4df0ff|#9cc8ff|#a8d0ff|#ffb8f0|#dcc4ff|#c792ff|#ff7ad9/i;const bad=[];
 for(const f of fs.readdirSync(DIR).filter(f=>/\.js$/.test(f)&&!/^(engine|snd-data|p1)\.js$/.test(f))){const t=fs.readFileSync(path.join(DIR,f),'utf8').replace(/\/\*[\s\S]*?\*\//g,'');t.split('\n').forEach((l,i)=>{if(FIELD.test(l))bad.push(f+':'+(i+1))})}
 console.log('theme-check: field / route colours outside FPAL: '+(bad.length?bad.join(' '):'none'));if(bad.length){console.log('THEME-CHECK FAIL: read FPAL (p1.js) for the turf, line and route colours.');process.exit(1)}}
if(total>BASE){console.log('THEME-CHECK FAIL: '+(total-BASE)+' more than the baseline. The light theme sets colour names only: give the colour a name in css-light.css (:root = dark, html.lt block = light) instead of a new html.lt rule.');process.exit(1)}
console.log('theme-check ok');
