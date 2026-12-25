/* v5.62 (#404, owner: 'Who enforces this split' ... 'Build it') THE SPLIT CHECK, in the gate and in run.sh changed (smoke): seconds, no browser.
   1. The game's own source holds nothing the play pack owns: every rule in split-list.txt (FILES, REGEX, WHY) against src/*.js and src/*.css with comments
      stripped (not play3d/, tests/, engine.js, rel/, sprites.js, snd-data.js, the League's lg-*.js / lc-*.js). A hit = red: fix it in the same job.
   2. penew.js and pe.js (the hand-off, Gameplay's) match the last Gameplay hand-off: their sha256 is kept in split-handoff.json at each drop-in.
      A change without a hand-off = red. At a drop-in Build runs: node split-check.js --handoff "<hand-off name, #row>" (and says so in the report).
   3. The check checks itself: a planted pack name and a planted number are caught; a comment that only mentions them is not.
   Usage: node split-check.js [src dir]   |   node split-check.js --handoff "<note>" */
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const SRC=path.resolve(process.argv.find((a,i)=>i>1&&!a.startsWith('--')&&process.argv[i-1]!=='--handoff')||path.join(__dirname,'..'));
const HO=path.join(__dirname,'split-handoff.json'),HFILES=['penew.js','pe.js'];
const sha=f=>crypto.createHash('sha256').update(fs.readFileSync(path.join(SRC,f))).digest('hex');
if(process.argv.includes('--handoff')){const note=process.argv[process.argv.indexOf('--handoff')+1]||'';const o={note,at:new Date().toISOString(),files:{}};for(const f of HFILES)o.files[f]=sha(f);fs.writeFileSync(HO,JSON.stringify(o,null,1)+'\n');console.log('hand-off recorded: '+note+' '+JSON.stringify(o.files));process.exit(0)}
let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
const strip=s=>s.replace(/\/\*[\s\S]*?\*\//g,m=>m.replace(/[^\n]/g,' ')).replace(/(^|[^:'"\\\/])\/\/[^\n]*/g,'$1');
const rules=fs.readFileSync(path.join(__dirname,'split-list.txt'),'utf8').split('\n').filter(l=>l.trim()&&!l.startsWith('#')).map(l=>{const [fl,re,why]=l.split('\t');return{files:fl==='*'?null:fl.split(','),re:new RegExp(re),src:re,why}});
const skip=f=>/^(engine\.js|engine-.*|engb\.js|rel\.js|sprites\.js|snd-data\.js|mksnd.*|lg-.*|lc-.*)$/.test(f);
const scan=(name,text)=>{const hits=[];const L=strip(text).split('\n');for(const r of rules){if(r.files&&!r.files.includes(name))continue;L.forEach((l,i)=>{const m=l.match(r.re);if(m)hits.push(name+':'+(i+1)+' "'+m[0]+'" ('+r.why+')')})}return hits};
/* 3. self-check */
{const a=scan('n3.js','const x=N3_TK.pull;'),b=scan('n3.js','if(d>140)go()'),c=scan('n3.js','/* N3_TK and 140 were removed */ // n3Land too\nconst ok=1;'),d=scan('p3.js','setTimeout(()=>{v.hurry()},300)');
 ok(rules.length>=8&&a.length===1&&b.length===1&&c.length===0&&d.length===1,'the check catches a planted pack name, number and hurry timer, and lets a comment mention them ('+rules.length+' rules)')}
/* 1. the game's source */
const files=fs.readdirSync(SRC).filter(f=>/\.(js|css)$/.test(f)&&!skip(f));let hits=[];for(const f of files)hits=hits.concat(scan(f,fs.readFileSync(path.join(SRC,f),'utf8')));
ok(files.length>50&&hits.length===0,'the game\'s own source ('+files.length+' files) holds nothing the pack owns'+(hits.length?': '+hits.slice(0,8).join(' | '):''));
/* 2. the hand-off */
let H=null;try{H=JSON.parse(fs.readFileSync(HO,'utf8'))}catch(e){}
ok(!!H,'the last Gameplay hand-off is on record ('+(H?H.note:'split-handoff.json missing')+')');
if(H)for(const f of HFILES){const s=sha(f);ok(H.files[f]===s,f+' matches the last Gameplay hand-off'+(H.files[f]===s?'':' (it changed without one: drop in Gameplay\'s files, or put it back)'))}
console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0);
