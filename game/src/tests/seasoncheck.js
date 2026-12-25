/* v5.72 (#430) SEASON CHECK: for adding, changing or restarting a season without a Build job. usage: node seasoncheck.js [seasons dir]   (default ..\..\seasons, i.e. D:\Pigskin\seasons)
   Seconds, no browser. Checks current.json (restart number, ids S01, S02 ... in order, names, dates in order and 3 weeks apart, so no gap) and every art file (10 ranks, sizes, letters, looks only).
   How to add or restart a season: claude/pixel-pigskin-seasons-how-to.md. */
const fs=require('fs'),path=require('path');let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++;return c};
const DIR=path.resolve(process.argv[2]||[path.join(__dirname,'..','seasons'),path.join(__dirname,'..','..','seasons')].find(d=>fs.existsSync(path.join(d,'current.json')))||path.join(__dirname,'..','..','seasons'));
const rd=f=>{try{return JSON.parse(fs.readFileSync(path.join(DIR,f),'utf8'))}catch(e){ok(false,f+': '+e.message);return null}};
const RANKS=10,WK3=21*864e5,cur=rd('current.json');
if(cur){ok(Number.isInteger(cur.restart)&&cur.restart>=1&&cur.restart<=19,'restart number '+cur.restart+' (1 to 19)');
 const L=Array.isArray(cur.seasons)?cur.seasons:[];ok(L.length>0&&L.length<=50,L.length+' seasons (1 to 50)');
 ok(new Set(L.map(s=>s.id)).size===L.length,'ids are unique');ok(!!(L[0]&&L[0].art),'S01 has art');const done={};
 L.forEach((s,i)=>{const id='S'+String(i+1).padStart(2,'0');ok(s.id===id,`entry ${i+1} is ${id}`+(s.id===id?'':', found '+s.id));
  ok(typeof s.name==='string'&&/^[A-Z0-9 '&-]{1,24}$/.test(s.name),`${id} name "${s.name}" (capitals, up to 24)`);
  const t=Date.parse(s.start);ok(isFinite(t)&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(s.start),`${id} starts ${s.start}`);
  if(i)ok(t-Date.parse(L[i-1].start)===WK3,`${id} starts 3 weeks after ${L[i-1].id}`);
  if(!s.art){console.log(`note ${id} has no art: it shows the last season that has it`);return}
  if(!ok(/^s\d\d(-[a-z0-9]{1,8})?\.json$/.test(s.art),`${id} art file name ${s.art}`)||done[s.art])return;done[s.art]=1;
  const a=rd(s.art);if(!a)return;const kb=Math.round(fs.statSync(path.join(DIR,s.art)).size/1024);ok(kb<=150,`${s.art} is ${kb} KB (up to 150)`);
  if(!ok(Array.isArray(a.ranks)&&a.ranks.length===RANKS,`${s.art} has ${RANKS} ranks`))return;
  ok(a.id===s.id&&a.name===s.name,`${s.art} says ${a.id} ${a.name}, as current.json does`);
  ok(/^-?\d+ -?\d+ \d+ \d+$/.test(a.view),`${s.art} view "${a.view}"`);ok(a.outline===null||/^#[0-9a-f]{6}$/.test(a.outline),`${s.art} outline ${a.outline}`);
  const bad=[];a.ranks.forEach((x,k)=>{if(typeof x!=='string'||x.length<200||x.length>=60000)return bad.push(`rank ${k} size`);
   if(/<\s*(script|foreignObject|iframe|image|a)\b|\bon[a-z]+\s*=|javascript:|(href|src)\s*=\s*["'](?!#)|url\((?!["']?#)/i.test(x))bad.push(`rank ${k} has more than shapes`);
   const st=[];for(const m of x.matchAll(/<(\/?)([a-zA-Z]+)[^>]*?(\/?)>/g)){if(m[3])continue;if(m[1]){if(st.pop()!==m[2]){st.push('x');break}}else st.push(m[2])}if(st.length)bad.push(`rank ${k} tags don't close`);
   for(const m of x.matchAll(/<text([^>]*)>([^<]*)</g)){const f=/ f="/.test(m[1])?'R':'U',T=(a.letters||{})[f]||{};for(const c of m[2])if(!T[c])bad.push(`rank ${k} letter "${c}" (${f}) has no outline`)}});
  ok(!bad.length,`${s.art} pictures`+(bad.length?': '+bad.slice(0,5).join('; '):' are whole, shapes only, all letters there'));ok(new Set(a.ranks).size===RANKS,`${s.art}: ten different pictures`)});
 const e=L[L.length-1];if(e){const end=new Date(Date.parse(e.start)+WK3);console.log(`note the list ends ${isFinite(end)?end.toISOString().slice(0,10):'?'}; after that seasons go on numbered, with the last art`)}}
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0);
