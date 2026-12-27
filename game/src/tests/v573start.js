/* #573, #595: what other files do around a step stands in ONE written list (partList in p2.js), not in functions replaced file after file. Red when a file replaces one of the four again,
   when a name on a list has no file behind it, or when a file adds a name that isn't there. usage: node v573start.js */
const fs=require('fs'),path=require('path'),D=path.join(__dirname,'..');let bad=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)bad++};
const strip=t=>t.replace(/\/\*[\s\S]*?\*\//g,''),list=/&& cat ([\s\S]*?) > index\.html/.exec(fs.readFileSync(path.join(D,'build.sh'),'utf8'))[1].trim().split(/\s+/).filter(f=>f.endsWith('.js'));
const src=Object.fromEntries(list.map(f=>[f,strip(fs.readFileSync(path.join(D,f),'utf8'))]));
for(const[what,home,LIST,add]of[['startGame','p2.js','GSTART','onGameStart'],['rkApply','rk.js','RKRES','onRankedResult'],['fdSync','fd.js','FSYNC','onFdSync'],['endGameShow','scr.js','ENDSHOW','onEndShow']]){
 const m=new RegExp('const '+LIST+'=partList\\(\\[([\\s\\S]*?)\\]\\)').exec(src[home]||''),L=((m||['',''])[1].match(/'(\w+)'/g)||[]).map(x=>x.slice(1,-1));ok(L.length>0,what+': its list is in '+home+': '+L.join(' '));
 const re=list.filter(f=>src[f].replace(what+'='+what+'$;','').match(new RegExp('(^|[^\\w$.])'+what+'(Core)?\\s*=[^=>]')));ok(!re.length,what+': no file replaces it'+(re.length?': '+re.join(' ')+' (use '+add+')':''));
 const parts=[];for(const f of list)for(const x of src[f].matchAll(new RegExp('(^|[^\\w$.])'+add+"\\('(\\w+)'",'g')))parts.push([x[2],f]);
 ok(L.every(n=>parts.filter(p=>p[0]===n).length===1),what+': every name has exactly one file: '+parts.map(p=>p.join('=')).join(' '));ok(parts.every(p=>L.includes(p[0])),what+': no file adds a name that is not on the list');
 ok(parts.every(p=>list.indexOf(p[1])>=list.indexOf(home)),what+': each file loads after '+home)}
console.log(bad?bad+' FAILED':'ALL OK');process.exit(bad?1:0);
