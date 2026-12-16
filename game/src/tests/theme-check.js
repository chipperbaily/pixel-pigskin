/* #198 THEME CHECK (v5.01): the light theme only sets colour names. Counts the html.lt selectors in the screen CSS that sit OUTSIDE a variable block
   (a variable block is a rule whose declarations are all custom properties, --name:value) and fails if the count is above the baseline.
   Stage 1 (v5.01) leaves the baseline below; stage 2 brings it to 0. usage: node theme-check.js [--list] */
const fs=require('fs'),path=require('path');
const BASE=+(process.env.THEME_BASE||36);   /* the most html.lt selectors allowed outside the variable blocks (v5.01) */
const DIR=path.join(__dirname,'..'),FILES=['css-menus.css','css-game.css','css-light.css','css-later.css','css-kit.css','head.html','head-body.html'];
const LIST=process.argv.includes('--list');let total=0,rules=0;const per={};
for(const f of FILES){const p=path.join(DIR,f);if(!fs.existsSync(p))continue;let s=fs.readFileSync(p,'utf8').replace(/\/\*[\s\S]*?\*\//g,m=>m.replace(/[^\n]/g,' '));
 if(/\.html$/.test(f)){s=(s.match(/<style[^>]*>[\s\S]*?<\/style>/g)||[]).join('\n')}
 let n=0;const walk=(t)=>{let i=0;while(i<t.length){const o=t.indexOf('{',i);if(o<0)break;const sel=t.slice(i,o).trim();let d=1,j=o+1;while(j<t.length&&d){if(t[j]==='{')d++;else if(t[j]==='}')d--;j++}
   const body=t.slice(o+1,j-1);if(/^@/.test(sel)){walk(body)}else if(/html\.lt/.test(sel)){
    const decls=body.split(';').map(x=>x.trim()).filter(Boolean),vars=decls.every(x=>x.startsWith('--'));
    if(!vars){const parts=[];let dd=0,cur='';for(const ch of sel){if(ch==='('||ch==='[')dd++;if(ch===')'||ch===']')dd--;if(ch===','&&!dd){parts.push(cur);cur=''}else cur+=ch}parts.push(cur);
     const k=parts.filter(x=>/html\.lt/.test(x)).length;n+=k;rules++;if(LIST)console.log(f+':'+(s.slice(0,i).split('\n').length)+'  '+k+'  '+sel.replace(/\s+/g,' ').slice(0,140))}}
   i=j}};walk(s);per[f]=n;total+=n}
console.log('theme-check: '+total+' html.lt selectors outside the variable blocks in '+rules+' rules ('+Object.entries(per).filter(e=>e[1]).map(e=>e[0]+' '+e[1]).join(', ')+'); baseline '+BASE);
if(total>BASE){console.log('THEME-CHECK FAIL: '+(total-BASE)+' more than the baseline. The light theme sets colour names only: give the colour a name in css-light.css (:root = dark, html.lt block = light) instead of a new html.lt rule.');process.exit(1)}
console.log('theme-check ok');
